// The site's forms, defined once. The pages render from these definitions and
// the server checks submissions against them.

import { formatPhone } from './phone.ts';

export type Field = {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'date' | 'radio' | 'checkbox';
  required?: boolean;
  /** What to say, kindly, when a required answer is missing. */
  missing?: string;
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
  { name: 'firstName', label: 'First Name', type: 'text', required: true, missing: 'Please tell us your first name.', autocomplete: 'given-name', group: 'Name' },
  { name: 'lastName', label: 'Last Name', type: 'text', required: true, missing: 'Please tell us your last name.', autocomplete: 'family-name', group: 'Name' },
];
const reach = 'How can we reach you?';
/** Every form asks for these, and none can be sent without a phone number. */
export const contactDetails: Field[] = [
  { name: 'phone', label: 'Phone', type: 'tel', required: true, missing: 'Please add your phone number, so we can call you back.', autocomplete: 'tel', group: reach },
  { name: 'email', label: 'Email', type: 'email', autocomplete: 'email', group: reach },
  { name: 'street', label: 'Street Address', type: 'text', autocomplete: 'address-line1', group: reach, width: 'full' },
  { name: 'city', label: 'City', type: 'text', autocomplete: 'address-level2', group: reach },
  { name: 'state', label: 'State', type: 'text', autocomplete: 'address-level1', group: reach, width: 'quarter' },
  { name: 'zip', label: 'ZIP Code', type: 'text', autocomplete: 'postal-code', group: reach, width: 'quarter' },
];

/** The note under that heading. */
export const REACH = {
  group: reach,
  hint: 'We need a phone number. Your email and address help too, so we have more than one way to reach you.',
};

const message: Field = {
  name: 'message', label: 'Message', type: 'textarea', required: true, missing: 'Please write a short message about how we can help.',
};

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
      {
        name: 'service',
        label: 'What can we help you with?',
        hint: 'Choose as many as you like.',
        type: 'checkbox',
        options: ['Finding a senior living community', 'A care assessment', 'Consulting', 'I’m not sure yet'],
      },
      { name: 'subject', label: 'Subject', type: 'text', required: true, missing: 'Please add a subject. A few words are plenty.' },
      message,
      { name: 'newsletter', label: '', type: 'checkbox', options: ['Sign up for news and updates'] },
    ],
  },
  quiz: {
    title: 'Senior living quiz',
    submit: 'Submit',
    fields: [
      {
        name: 'dailyLiving',
        label: 'Do you or your loved one need help with activities of daily living?',
        type: 'radio',
        required: true,
        missing: 'Please tell us if help is needed with daily living. Choose Yes or No.',
        options: ['Yes', 'No'],
      },
      {
        name: 'mobility',
        label: 'How does your loved one get around?',
        hint: 'Choose any that fit.',
        type: 'checkbox',
        required: true,
        missing: 'Please tell us how your loved one gets around. Choose any that fit.',
        options: ['Walker', 'Cane', 'Wheelchair', 'Independent'],
      },
      {
        name: 'visited',
        label: 'Have you or your loved one visited a senior living community?',
        type: 'radio',
        options: ['Yes', 'No'],
      },
      {
        name: 'visitedWhere',
        label: 'Where did you visit?',
        type: 'text',
        showWhen: { field: 'visited', is: 'Yes' },
      },
      {
        name: 'interestedInVisiting',
        label: 'Would you be interested in visiting a senior living community?',
        type: 'radio',
        options: ['Yes', 'No'],
        showWhen: { field: 'visited', is: 'No' },
      },
      {
        name: 'meet',
        label: 'Would you like to meet to discuss senior care options, both at home and senior communities?',
        type: 'radio',
        options: ['Yes', 'No'],
      },
      {
        name: 'meetDate',
        label: 'What day would you like to meet?',
        type: 'date',
        showWhen: { field: 'meet', is: 'Yes' },
      },
      {
        name: 'phoneChat',
        label: 'Would you like to chat on the phone instead?',
        type: 'radio',
        options: ['Yes', 'No'],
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
    let value = values.join(', ');
    const limit = field.type === 'textarea' ? MAX_LENGTH.textarea : MAX_LENGTH.other;

    if (!value) {
      if (field.required) errors[field.name] = field.missing ?? 'Please fill in this field.';
      continue;
    }
    if (value.length > limit) errors[field.name] = `Please use ${limit} characters or fewer.`;
    else if (field.options && !values.every((v) => field.options!.includes(v)))
      errors[field.name] = 'Please choose one of the options.';
    else if (field.type === 'email' && !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(value))
      errors[field.name] = 'That email address doesn’t look complete. It should look like name@example.com.';
    else if (field.type === 'tel') {
      const phone = formatPhone(value);
      if (phone) value = phone;
      else errors[field.name] = 'That phone number doesn’t look complete. Please include the area code, like (512) 555-0142.';
    } else if (field.name === 'zip' && !/^\d{5}(-\d{4})?$/.test(value))
      errors[field.name] = 'That ZIP code doesn’t look right. It should have 5 numbers, like 78701.';
    answers.push({ name: field.name, label: field.label || value, value: field.label ? value : 'Yes' });
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, answers };
}
