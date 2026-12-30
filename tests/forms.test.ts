import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSubmission, isFormId } from '../src/lib/forms.ts';

const contact = { firstName: 'Pat', lastName: 'Lee', email: 'pat@example.com', message: 'Hello' };

test('accepts a complete contact form and replies to the visitor', () => {
  const r = checkSubmission('contact', contact);
  assert.ok(r.ok);
  assert.equal(r.replyTo, 'pat@example.com');
  assert.equal(r.name, 'Pat Lee');
  assert.ok(!r.answers.some((a) => a.label === 'Phone'));
});

test('reports missing required fields', () => {
  const r = checkSubmission('contact', { firstName: '  ' });
  assert.ok(!r.ok);
  assert.deepEqual(Object.keys(r.errors), ['firstName', 'lastName', 'email', 'message']);
});

test('rejects malformed or multiple email addresses', () => {
  for (const email of ['nope', 'a@b', 'a@example.com, b@example.com', 'a@example.com\nBcc: b@example.com'])
    assert.ok(!checkSubmission('contact', { ...contact, email }).ok, email);
});

test('quiz accepts several mobility answers but not made-up ones', () => {
  assert.ok(checkSubmission('quiz', { dailyLiving: 'Yes', mobility: ['Walker', 'Cane'] }).ok);
  assert.ok(!checkSubmission('quiz', { dailyLiving: 'Yes', mobility: ['Rocket'] }).ok);
});

test('quiz follow-ups count only when their question was shown', () => {
  const base = { dailyLiving: 'No', mobility: 'Independent', meetDate: '2027-01-05', phoneChat: 'Mornings' };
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
  assert.deepEqual(r.answers.find((a) => a.label.startsWith('Sign up')), { label: 'Sign up for news and updates', value: 'Yes' });
});

test('only known form names are accepted', () => {
  assert.ok(isFormId('quiz'));
  assert.ok(!isFormId('toString'));
  assert.ok(!isFormId(undefined));
});
