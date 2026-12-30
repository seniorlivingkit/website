import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSubmission } from '../src/lib/forms.ts';
import { addressOf, editInquiry, filterInquiries, nameOf, newInquiry, readFilter } from '../src/lib/inquiries.ts';

const make = (id: string, date: string, extra: Record<string, unknown> = {}) => {
  const checked = checkSubmission('contact', { firstName: 'Pat', lastName: 'Lee', email: 'pat@example.com', message: 'Hello', ...extra });
  assert.ok(checked.ok);
  return newInquiry('contact', checked.answers, id, new Date(date));
};
const find = (all: ReturnType<typeof make>[], query: string) =>
  filterInquiries(all, readFilter(new URLSearchParams(query))).map((i) => i.id);

test('a new inquiry separates who they are from what they wrote', () => {
  const i = make('a', '2027-01-05T12:00:00Z', { street: '1 Main St', city: 'Austin', state: 'TX', zip: '78701' });
  assert.equal(nameOf(i), 'Pat Lee');
  assert.equal(addressOf(i), '1 Main St, Austin, TX 78701');
  assert.equal(i.details.status, 'New');
  assert.deepEqual(i.answers, [{ label: 'How Can We Help You?', value: 'Hello' }]);
});

test('an edit changes details, clears emptied ones and keeps what they wrote', () => {
  const before = make('a', '2027-01-05T12:00:00Z');
  const r = editInquiry(before, { ...before.details, email: '', phone: '512-555-0100', status: 'Contacted', notes: 'Called' });
  assert.ok(r.ok);
  assert.equal(r.inquiry.version, 2);
  assert.ok(!('email' in r.inquiry.details));
  assert.equal(r.inquiry.details.notes, 'Called');
  assert.deepEqual(r.inquiry.answers, before.answers);
});

test('an edit cannot remove every way to reach the person or invent a status', () => {
  const { details, ...rest } = make('a', '2027-01-05T12:00:00Z');
  const edit = (data: object) => editInquiry({ details, ...rest }, { ...details, ...data });
  const none = edit({ email: '' });
  assert.ok(!none.ok && none.errors.reach);
  assert.ok(!edit({ status: 'Lost' }).ok);
});

test('search, status and dates narrow the list, newest first', () => {
  const all = [
    make('old', '2027-01-01T18:00:00Z'),
    make('new', '2027-01-09T18:00:00Z', { firstName: 'Sam', phone: '512-555-0199' }),
    // 11 PM on January 5 in Texas, but already January 6 in UTC
    make('late', '2027-01-06T05:00:00Z', { message: 'Memory care' }),
  ];
  assert.deepEqual(find(all, ''), ['new', 'late', 'old']);
  assert.deepEqual(find(all, 'search=sam 0199'), ['new']);
  assert.deepEqual(find(all, 'search=MEMORY'), ['late']);
  assert.deepEqual(find(all, 'from=2027-01-05&to=2027-01-05'), ['late']);
  assert.deepEqual(find(all, 'status=Closed'), []);
});
