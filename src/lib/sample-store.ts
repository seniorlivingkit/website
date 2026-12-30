// Made-up inquiries, kept in memory, for `npm run dev` only.
import { newInquiry, type Inquiry } from './inquiries.ts';
import { checkSubmission, type FormId } from './forms.ts';
import type { Store } from './store.ts';

const people: [FormId, string, Record<string, unknown>, Record<string, string>?][] = [
  ['get-started', '2026-12-29T16:12:00Z', { firstName: 'Margaret', lastName: 'Example', email: 'margaret@example.com', phone: '(512) 555-0142', street: '100 Sample Street', city: 'Austin', state: 'TX', zip: '78701', newsletter: 'Sign up for news and updates', subject: 'Assisted living for my mother', message: 'My mother is 84 and lives alone. We are starting to look at assisted living near north Austin and would like some help comparing places.' }],
  ['quiz', '2026-12-28T21:40:00Z', { firstName: 'Robert', lastName: 'Sample', phone: '(512) 555-0117', dailyLiving: 'Yes', mobility: ['Walker', 'Cane'], visited: 'No', interestedInVisiting: 'Yes', meet: 'Yes', meetDate: '2027-01-08' }, { status: 'Contacted', notes: 'Called on Dec 29. Prefers mornings. Meeting set for Jan 8 at 10 AM.' }],
  ['contact', '2026-12-22T15:05:00Z', { firstName: 'Linda', lastName: 'Placeholder', phone: '(512) 555-0163', street: '25 Demo Lane, Unit 4', city: 'Round Rock', state: 'TX', zip: '78664', message: 'Please mail me some information. I do not use email.' }, { status: 'In progress', notes: 'Mailed the brochure on Dec 23.' }],
  ['quiz-consultation', '2026-11-18T18:30:00Z', { firstName: 'James', lastName: 'Testperson', phone: '(737) 555-0128', email: 'james@example.com', message: 'I would like to go over my quiz results.' }, { status: 'Closed' }],
];

const items = new Map<string, Inquiry>();
people.forEach(([form, date, data, changes], index) => {
  const checked = checkSubmission(form, data);
  if (!checked.ok) throw new Error(`Sample ${index} is not valid: ${JSON.stringify(checked.errors)}`);
  const inquiry = newInquiry(form, checked.answers, `sample-${index + 1}`, new Date(date));
  items.set(inquiry.id, { ...inquiry, details: { ...inquiry.details, ...changes } });
});

let settings: Record<string, unknown> = {};

export const sampleStore: Store = {
  async add(inquiry) { items.set(inquiry.id, inquiry); },
  async all() { return [...items.values()]; },
  async get(id) { return items.get(id); },
  async update(inquiry) {
    if (items.get(inquiry.id)?.version !== inquiry.version - 1) return false;
    items.set(inquiry.id, inquiry);
    return true;
  },
  async remove(id) { items.delete(id); },
  async getSettings() { return settings; },
  async saveSettings(changed) { settings = changed; },
};
