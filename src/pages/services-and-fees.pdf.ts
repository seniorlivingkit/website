import type { APIRoute } from 'astro';
// Kept inside the server code, so the nursing home version has no public address of its own.
import standard from '../assets/guide/services-and-fees.pdf?inline';
import withNursingHomes from '../assets/guide/services-and-fees-with-nursing-homes.pdf?inline';
import { readSettings } from '../lib/settings.ts';

export const prerender = false;

export const GET: APIRoute = async () => {
  const { showNursingHomes } = await readSettings();
  const pdf = showNursingHomes ? withNursingHomes : standard;
  return new Response(Buffer.from(pdf.slice(pdf.indexOf(',') + 1), 'base64'), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Senior Living Kit Services and Fees.pdf"',
      'Cache-Control': 'no-store',
    },
  });
};
