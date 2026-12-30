import { randomUUID } from 'node:crypto';
import type { APIRoute } from 'astro';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { checkSubmission, HONEYPOT, isFormId, type Answer, type FormId } from '../../lib/forms.ts';
import { newInquiry, type Inquiry } from '../../lib/inquiries.ts';
import { openStore } from '../../lib/store.ts';

export const prerender = false;

const MAX_BODY = 20_000;
const reply = (status: number, body: object) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

let ses: SESv2Client | undefined;

export const POST: APIRoute = async ({ request }) => {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return reply(403, { error: 'Not allowed.' });

  let data: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply(413, { error: 'That message is too long.' });
    data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('not an object');
  } catch {
    return reply(400, { error: 'The form could not be read.' });
  }

  if (!isFormId(data.form)) return reply(400, { error: 'Unknown form.' });
  // Tell bots it worked, so they do not try again.
  if (data[HONEYPOT]) return reply(200, { ok: true });

  const checked = checkSubmission(data.form, data);
  if (!checked.ok) return reply(422, { errors: checked.errors });

  const { form } = data as { form: FormId };
  const inquiry = newInquiry(form, checked.answers, randomUUID());
  const saved = await attempt('saved', async () => {
    const store = await openStore();
    await store?.add(inquiry);
    return Boolean(store);
  });
  const sent = await attempt('emailed', () => notify(inquiry, checked.answers, saved));

  // Either one is enough for Kit to have it, so the visitor need not try again.
  if (saved || sent) return reply(200, { ok: true });
  console.error('Form lost: set INQUIRIES_TABLE, or FORMS_TO and FORMS_FROM, and check the errors above.');
  return reply(503, { error: 'The form could not be sent.' });
};

/** Runs one step. Logs the reason only: submissions hold personal details, so they stay out of the logs. */
async function attempt(done: string, step: () => Promise<boolean>) {
  try {
    return await step();
  } catch (error) {
    console.error(`Form not ${done}:`, error instanceof Error ? error.name : 'unknown error');
    return false;
  }
}

/** Emails the submission. False if email is not set up. */
async function notify(inquiry: Inquiry, answers: Answer[], saved: boolean) {
  const { FORMS_TO, FORMS_FROM, SES_REGION, AWS_REGION, ADMIN_URL } = process.env;
  if (!FORMS_TO || !FORMS_FROM) return false;

  const { firstName, lastName, email } = inquiry.details;
  const name = [firstName, lastName].filter(Boolean).join(' ').replace(/\s+/g, ' ');
  const lines = answers.map(({ label, value }) => `${label}\n${value}`);
  if (saved && ADMIN_URL) lines.push(`Review or update it: ${new URL(`/admin/${inquiry.id}`, ADMIN_URL)}`);
  if (!saved && process.env.INQUIRIES_TABLE)
    lines.push('This inquiry could NOT be saved to your inquiry list. Please keep this email.');

  ses ??= new SESv2Client({ region: SES_REGION || AWS_REGION });
  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: FORMS_FROM,
      Destination: { ToAddresses: [FORMS_TO] },
      ReplyToAddresses: email ? [email] : undefined,
      Content: {
        Simple: {
          Subject: { Data: `${inquiry.form}${name && `: ${name}`}` },
          Body: { Text: { Data: lines.join('\n\n') } },
        },
      },
    }),
  );
  return true;
}
