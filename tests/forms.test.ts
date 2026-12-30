import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSubmission, forms, isFormId, type FormDefinition, type FormId } from '../src/lib/forms.ts';
import { formatPhone } from '../src/lib/phone.ts';

const contact = { firstName: 'Pat', lastName: 'Lee', phone: '512-555-0100', email: 'pat@example.com', message: 'Hello' };

test('accepts a complete contact form', () => {
  const r = checkSubmission('contact', contact);
  assert.ok(r.ok);
  assert.equal(r.answers.find((a) => a.name === 'email')?.value, 'pat@example.com');
  assert.ok(!r.answers.some((a) => a.label === 'City'));
});

test('reports missing required fields', () => {
  const r = checkSubmission('contact', { firstName: '  ' });
  assert.ok(!r.ok);
  assert.deepEqual(Object.keys(r.errors), ['firstName', 'lastName', 'phone', 'message']);
});

test('rejects malformed or multiple email addresses', () => {
  for (const email of ['nope', 'a@b', 'a@example.com, b@example.com', 'a@example.com\nBcc: b@example.com'])
    assert.ok(!checkSubmission('contact', { ...contact, email }).ok, email);
});

test('every form needs a phone number, and only encourages an email and address', () => {
  const rest = { firstName: 'Pat', lastName: 'Lee', message: 'Hello', subject: 'Hi', dailyLiving: 'No', mobility: 'Cane' };
  for (const id of Object.keys(forms) as FormId[]) {
    assert.ok(checkSubmission(id, { ...rest, phone: '512-555-0100' }).ok, id);
    for (const phone of [undefined, '', '555-0100']) {
      const r = checkSubmission(id, { ...rest, email: 'pat@example.com', street: '1 Main St', zip: '78701', phone });
      assert.deepEqual(!r.ok && Object.keys(r.errors), ['phone'], `${id} ${phone}`);
    }
  }
});

test('phone numbers must be complete and possible, and are saved one way', () => {
  for (const typed of ['5125550142', '512-555-0142', '512.555.0142', '(512) 555-0142', '+1 512 555 0142', '1-512-555-0142'])
    assert.equal(formatPhone(typed), '(512) 555-0142', typed);
  assert.equal(formatPhone('512-555-0142 x12'), '(512) 555-0142 ext. 12');
  assert.equal(formatPhone('+44 20 7946 0958'), '+442079460958');
  for (const wrong of ['', 'call me', '555-0142', '512-555-014', '512-555-01422', '012-555-0142', '512-155-0142', '911-555-0142', '512-911-0142', '2222222222', '512-555-0142 mornings', '+44 12'])
    assert.equal(formatPhone(wrong), undefined, wrong);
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
  const base = { ...quizPerson, dailyLiving: 'No', mobility: 'Independent', meetDate: '2027-01-05', phoneChat: 'Yes' };
  const labels = (meet: string) => {
    const r = checkSubmission('quiz', { ...base, meet });
    assert.ok(r.ok);
    return r.answers.map((a) => a.label);
  };
  assert.ok(labels('Yes').some((l) => l.startsWith('What day')) && !labels('Yes').some((l) => l.includes('on the phone')));
  assert.ok(!labels('No').some((l) => l.startsWith('What day')) && labels('No').some((l) => l.includes('on the phone')));
});

test('newsletter sign-up reads clearly in the email', () => {
  const r = checkSubmission('get-started', {
    ...contact, subject: 'Hi', phone: '512-555-0100', newsletter: 'Sign up for news and updates',
  });
  assert.ok(r.ok);
  assert.deepEqual(r.answers.find((a) => a.label.startsWith('Sign up')), { name: 'newsletter', label: 'Sign up for news and updates', value: 'Yes' });
});

test('several services can be chosen, and are saved together', () => {
  const services = ['A care assessment', 'Consulting'];
  const r = checkSubmission('get-started', { ...contact, subject: 'Hi', service: services });
  assert.ok(r.ok);
  assert.equal(r.answers.find((a) => a.name === 'service')?.value, 'A care assessment, Consulting');
});

test('only known form names are accepted', () => {
  assert.ok(isFormId('quiz'));
  assert.ok(!isFormId('toString'));
  assert.ok(!isFormId(undefined));
});

test('questions with only Yes and No take one answer', () => {
  for (const [id, { fields }] of Object.entries(forms) as [string, FormDefinition][])
    for (const field of fields)
      if (field.options?.join() === 'Yes,No') assert.equal(field.type, 'radio', `${id} ${field.name}`);
});
