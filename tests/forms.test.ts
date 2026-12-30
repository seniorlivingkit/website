import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSubmission, forms, isFormId, type FormId } from '../src/lib/forms.ts';

const contact = { firstName: 'Pat', lastName: 'Lee', email: 'pat@example.com', message: 'Hello' };

test('accepts a complete contact form', () => {
  const r = checkSubmission('contact', contact);
  assert.ok(r.ok);
  assert.equal(r.answers.find((a) => a.name === 'email')?.value, 'pat@example.com');
  assert.ok(!r.answers.some((a) => a.label === 'Phone'));
});

test('reports missing required fields', () => {
  const r = checkSubmission('contact', { firstName: '  ' });
  assert.ok(!r.ok);
  assert.deepEqual(Object.keys(r.errors), ['firstName', 'lastName', 'message', 'reach']);
});

test('rejects malformed or multiple email addresses', () => {
  for (const email of ['nope', 'a@b', 'a@example.com, b@example.com', 'a@example.com\nBcc: b@example.com'])
    assert.ok(!checkSubmission('contact', { ...contact, email }).ok, email);
});

test('every form needs one way to reach the person, and any one is enough', () => {
  const reach = [
    { email: 'pat@example.com' },
    { phone: '512-555-0100' },
    { street: '1 Main St', zip: '78701' },
    { street: '1 Main St', city: 'Austin', state: 'TX' },
  ];
  const rest = { firstName: 'Pat', lastName: 'Lee', message: 'Hello', subject: 'Hi', dailyLiving: 'No', mobility: 'Cane' };
  for (const id of Object.keys(forms) as FormId[]) {
    for (const way of reach) assert.ok(checkSubmission(id, { ...rest, ...way }).ok, `${id} ${JSON.stringify(way)}`);
    for (const none of [{}, { street: '1 Main St' }, { city: 'Austin', state: 'TX', zip: '78701' }]) {
      const r = checkSubmission(id, { ...rest, ...none });
      assert.ok(!r.ok && r.errors.reach, `${id} ${JSON.stringify(none)}`);
    }
  }
});

test('a ZIP code must look like one', () => {
  assert.ok(checkSubmission('contact', { ...contact, zip: '78701-1234' }).ok);
  assert.ok(!checkSubmission('contact', { ...contact, zip: '787' }).ok);
});

const quizPerson = { firstName: 'Pat', lastName: 'Lee', phone: '512-555-0100' };

test('quiz accepts several mobility answers but not made-up ones', () => {
  assert.ok(checkSubmission('quiz', { ...quizPerson, dailyLiving: 'Yes', mobility: ['Walker', 'Cane'] }).ok);
  assert.ok(!checkSubmission('quiz', { ...quizPerson, dailyLiving: 'Yes', mobility: ['Rocket'] }).ok);
});

test('quiz follow-ups count only when their question was shown', () => {
  const base = { ...quizPerson, dailyLiving: 'No', mobility: 'Independent', meetDate: '2027-01-05', phoneChat: 'Mornings' };
  const labels = (meet: string) => {
    const r = checkSubmission('quiz', { ...base, meet });
    assert.ok(r.ok);
    return r.answers.map((a) => a.label);
  };
  assert.ok(labels('Yes').includes('Date') && !labels('Yes').some((l) => l.startsWith('If no,')));
  assert.ok(!labels('No').includes('Date') && labels('No').some((l) => l.startsWith('If no,')));
});

test('newsletter sign-up reads clearly in the email', () => {
  const r = checkSubmission('get-started', {
    ...contact, subject: 'Hi', phone: '512-555-0100', newsletter: 'Sign up for news and updates',
  });
  assert.ok(r.ok);
  assert.deepEqual(r.answers.find((a) => a.label.startsWith('Sign up')), { name: 'newsletter', label: 'Sign up for news and updates', value: 'Yes' });
});

test('only known form names are accepted', () => {
  assert.ok(isFormId('quiz'));
  assert.ok(!isFormId('toString'));
  assert.ok(!isFormId(undefined));
});
