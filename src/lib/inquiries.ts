// What an inquiry is, and the rules for changing and searching them.
// Where they are kept is in store.ts.
import { checkFields, contactDetails, forms, fullName, type Answer, type Field, type FormId } from './forms.ts';

export const STATUSES = ['New', 'Contacted', 'In progress', 'Closed'];

const personal = [...fullName, ...contactDetails];
/** What can be changed on the review page. The visitor's own answers stay as they wrote them. */
export const editable: Field[] = [
  ...personal,
  { name: 'status', label: 'Status', type: 'radio', required: true, options: STATUSES },
  { name: 'notes', label: 'Notes', type: 'textarea' },
];

export type Inquiry = {
  id: string;
  /** ISO dates and times, in UTC. */
  receivedAt: string;
  updatedAt?: string;
  /** Goes up with each change, so two people cannot overwrite each other. */
  version: number;
  form: string;
  /** Name, contact details, status and notes, by field name. */
  details: Record<string, string>;
  /** Everything else the visitor answered, in the order it was asked. */
  answers: { label: string; value: string }[];
};

const byName = (answers: Answer[]) => Object.fromEntries(answers.map(({ name, value }) => [name, value]));

export function newInquiry(form: FormId, answers: Answer[], id: string, now = new Date()): Inquiry {
  const isPersonal = (answer: Answer) => personal.some((field) => field.name === answer.name);
  return {
    id,
    receivedAt: now.toISOString(),
    version: 1,
    form: forms[form].title,
    details: { ...byName(answers.filter(isPersonal)), status: STATUSES[0] },
    answers: answers.filter((a) => !isPersonal(a)).map(({ label, value }) => ({ label, value })),
  };
}

export function editInquiry(inquiry: Inquiry, data: Record<string, unknown>, now = new Date()) {
  const checked = checkFields(editable, data);
  if (!checked.ok) return checked;
  const updated: Inquiry = {
    ...inquiry,
    updatedAt: now.toISOString(),
    version: inquiry.version + 1,
    details: byName(checked.answers),
  };
  return { ok: true as const, inquiry: updated };
}

export const nameOf = ({ details }: Inquiry) => [details.firstName, details.lastName].filter(Boolean).join(' ') || 'No name';

export function addressOf({ details: { street, city, state, zip } }: Inquiry) {
  return [street, city, [state, zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
}

const TIME_ZONE = 'America/Chicago';
/** The calendar day in Texas, as 2027-01-31, which is also what date inputs use. */
const dayOf = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
export const showDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { timeZone: TIME_ZONE, dateStyle: 'medium' });
export const showTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { timeZone: TIME_ZONE, dateStyle: 'medium', timeStyle: 'short' });

export type Filter = { search: string; status: string; from: string; to: string };

export function readFilter(params: URLSearchParams): Filter {
  const get = (name: string) => params.get(name)?.trim() ?? '';
  return { search: get('search'), status: get('status'), from: get('from'), to: get('to') };
}

/** The inquiries that match, newest first. */
export function filterInquiries(all: Inquiry[], { search, status, from, to }: Filter) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return all
    .filter((inquiry) => {
      const day = dayOf(inquiry.receivedAt);
      if ((status && inquiry.details.status !== status) || (from && day < from) || (to && day > to)) return false;
      const text = [...Object.values(inquiry.details), ...inquiry.answers.map((a) => a.value)].join(' ').toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}
