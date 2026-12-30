// The site's forms, defined once. The pages render from these definitions and
// the server checks submissions against them.

export type Field = {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'date' | 'radio' | 'checkbox';
  required?: boolean;
  hint?: string;
  options?: string[];
  autocomplete?: string;
  /** Show side by side under this shared heading. */
  group?: string;
  /** How much of a row to take inside a group. Half, unless set. */
  width?: 'full' | 'quarter';
  /** Only ask when another field has this answer. */
  showWhen?: { field: string; is: string };
};

export type FormDefinition = { title: string; submit: string; fields: Field[] };

export const fullName: Field[] = [
  { name: 'firstName', label: 'First Name', type: 'text', required: true, autocomplete: 'given-name', group: 'Name' },
  { name: 'lastName', label: 'Last Name', type: 'text', required: true, autocomplete: 'family-name', group: 'Name' },
];
const reach = 'How can we reach you?';
/** Every form asks for these, and accepts any one complete way to reach the person. */
export const contactDetails: Field[] = [
  { name: 'email', label: 'Email', type: 'email', autocomplete: 'email', group: reach },
  { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel', group: reach },
  { name: 'street', label: 'Street Address', type: 'text', autocomplete: 'address-line1', group: reach, width: 'full' },
  { name: 'city', label: 'City', type: 'text', autocomplete: 'address-level2', group: reach },
  { name: 'state', label: 'State', type: 'text', autocomplete: 'address-level1', group: reach, width: 'quarter' },
  { name: 'zip', label: 'ZIP Code', type: 'text', autocomplete: 'postal-code', group: reach, width: 'quarter' },
];

/** The error for the whole "how can we reach you" group, and the note above it. */
export const REACH = {
  group: reach,
  error: 'reach',
  hint: 'Please give us at least one: an email, a phone number or a street address. All three is best.',
  missing: 'Please give us an email, a phone number or a full street address.',
};

const message: Field = { name: 'message', label: 'Message', type: 'textarea', required: true };

export const forms = {
  contact: {
    title: 'Contact form',
    submit: 'Send',
    fields: [...fullName, ...contactDetails, { ...message, label: 'How Can We Help You?' }],
  },
  'get-started': {
    title: 'Get started form',
    submit: 'Submit',
    fields: [
      ...fullName,
      ...contactDetails,
      { name: 'newsletter', label: '', type: 'checkbox', options: ['Sign up for news and updates'] },
      {
        name: 'service',
        label: 'What can we help you with?',
        type: 'radio',
        options: ['Finding a senior living community', 'A care assessment', 'Consulting', 'I’m not sure yet'],
      },
      { name: 'subject', label: 'Subject', type: 'text', required: true },
      message,
    ],
  },
  quiz: {
    title: 'Senior living quiz',
    submit: 'Submit',
    fields: [
      {
        name: 'dailyLiving',
        label: 'Do you or your loved one need help with activities of daily living?',
        type: 'checkbox',
        required: true,
        options: ['Yes', 'No'],
      },
      {
        name: 'mobility',
        label: 'How is your loved ones mobility?',
        type: 'checkbox',
        required: true,
        options: ['Walker', 'Cane', 'Wheelchair', 'Independent'],
      },
      {
        name: 'visited',
        label: 'Have you or your loved one visited a Senior Living Community?',
        hint: 'Please tell us where you visited.',
        type: 'text',
      },
      {
        name: 'interestedInVisiting',
        label: 'If not, would you be interested in visiting a senior living community?',
        type: 'radio',
        options: ['Yes', 'No'],
      },
      {
        name: 'meet',
        label: 'Would you like to meet to discuss senior care options, both at home and senior communities?',
        type: 'radio',
        options: ['Yes', 'No'],
      },
      {
        name: 'meetDate',
        label: 'Date',
        hint: 'Let us know when we can meet!',
        type: 'date',
        showWhen: { field: 'meet', is: 'Yes' },
      },
      {
        name: 'phoneChat',
        label: 'If no, maybe we can chat on the phone!',
        type: 'text',
        showWhen: { field: 'meet', is: 'No' },
      },
      ...fullName,
      ...contactDetails,
    ],
  },
  'quiz-consultation': {
    title: 'Quiz consultation request',
    submit: 'Submit',
    fields: [...fullName, ...contactDetails, message],
  },
} satisfies Record<string, FormDefinition>;

export type FormId = keyof typeof forms;

/** A hidden field people never see. Anything in it means a bot filled in the form. */
export const HONEYPOT = 'website';

const MAX_LENGTH = { textarea: 5000, other: 300 };

export type Answer = { name: string; label: string; value: string };
export type Checked = { ok: true; answers: Answer[] } | { ok: false; errors: Record<string, string> };

export function isFormId(id: unknown): id is FormId {
  return typeof id === 'string' && Object.hasOwn(forms, id);
}

export function checkSubmission(id: FormId, data: Record<string, unknown>): Checked {
  const { fields }: FormDefinition = forms[id];
  return checkFields(fields, data);
}

export function checkFields(fields: Field[], data: Record<string, unknown>): Checked {
  const errors: Record<string, string> = {};
  const answers: Answer[] = [];
  const read = (name: string) => {
    const raw = data[name];
    return (Array.isArray(raw) ? raw : [raw])
      .filter((v): v is string => typeof v === 'string')
      .map((v) => v.trim())
      .filter(Boolean);
  };

  for (const field of fields) {
    if (field.showWhen && !read(field.showWhen.field).includes(field.showWhen.is)) continue;
    const values = read(field.name);
    const value = values.join(', ');
    const limit = field.type === 'textarea' ? MAX_LENGTH.textarea : MAX_LENGTH.other;

    if (!value) {
      if (field.required) errors[field.name] = 'Please fill in this field.';
      continue;
    }
    if (value.length > limit) errors[field.name] = `Please use ${limit} characters or fewer.`;
    else if (field.options && !values.every((v) => field.options!.includes(v)))
      errors[field.name] = 'Please choose one of the options.';
    else if (field.type === 'email' && !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(value))
      errors[field.name] = 'Please enter a valid email address.';
    else if (field.type === 'tel' && value.replace(/\D/g, '').length < 7)
      errors[field.name] = 'Please enter a valid phone number.';
    else if (field.name === 'zip' && !/^\d{5}(-\d{4})?$/.test(value))
      errors[field.name] = 'Please enter a 5-digit ZIP code.';
    answers.push({ name: field.name, label: field.label || value, value: field.label ? value : 'Yes' });
  }

  const has = (name: string) => read(name).length > 0;
  // An address is enough on its own only if a letter would reach it.
  const address = has('street') && (has('zip') || (has('city') && has('state')));
  if (!has('email') && !has('phone') && !address) errors[REACH.error] = REACH.missing;

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, answers };
}
