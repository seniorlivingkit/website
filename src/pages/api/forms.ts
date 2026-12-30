import type { APIRoute } from 'astro';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { checkSubmission, forms, HONEYPOT, isFormId } from '../../lib/forms.ts';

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

  const { FORMS_TO, FORMS_FROM, SES_REGION, AWS_REGION } = process.env;
  if (!FORMS_TO || !FORMS_FROM) {
    console.error('Form not sent: FORMS_TO and FORMS_FROM must be set.');
    return reply(503, { error: 'The form is not available right now.' });
  }

  const title = forms[data.form].title;
  try {
    ses ??= new SESv2Client({ region: SES_REGION || AWS_REGION });
    await ses.send(
      new SendEmailCommand({
        FromEmailAddress: FORMS_FROM,
        Destination: { ToAddresses: [FORMS_TO] },
        ReplyToAddresses: checked.replyTo ? [checked.replyTo] : undefined,
        Content: {
          Simple: {
            Subject: { Data: `${title}${checked.name ? `: ${checked.name.replace(/\s+/g, ' ')}` : ''}` },
            Body: {
              Text: {
                Data: checked.answers.map(({ label, value }) => `${label}\n${value}`).join('\n\n'),
              },
            },
          },
        },
      }),
    );
  } catch (error) {
    // Log the reason only. Submissions hold personal details, so they stay out of the logs.
    console.error('Form not sent:', error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error');
    return reply(502, { error: 'The form could not be sent.' });
  }
  return reply(200, { ok: true });
};
