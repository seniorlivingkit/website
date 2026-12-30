import type { APIRoute } from 'astro';
import { finishSignIn, signInSettings } from '../../lib/signin.ts';

export const prerender = false;
export const GET: APIRoute = async ({ cookies, redirect, url }) => {
  const settings = signInSettings();
  if (settings && (await finishSignIn(settings, cookies, url.searchParams))) return redirect('/admin');
  return new Response('<p>Sign-in did not finish. <a href="/admin">Try again</a>.</p>', {
    status: 400,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
};
