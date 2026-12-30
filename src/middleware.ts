// Keeps everything under /admin behind the sign-in.
import { defineMiddleware } from 'astro:middleware';
import { currentUser, signInSettings } from './lib/signin.ts';

const open = ['/admin/sign-in', '/admin/signed-in'];

export const onRequest = defineMiddleware(async (context, next) => {
  if (!context.routePattern.startsWith('/admin')) return next();

  const response = await guard();
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'same-origin');
  return response;

  async function guard() {
    // `npm run dev` shows made-up inquiries without a sign-in. This is left out of the real build.
    if (import.meta.env.DEV && !process.env.INQUIRIES_TABLE) {
      context.locals.user = 'preview';
      return next();
    }
    const settings = signInSettings();
    if (!settings) return new Response('The inquiry pages are not set up yet. See the README.', { status: 503 });
    if (open.includes(context.routePattern)) return next();

    // A change must come from a page on this site, not from a link or form elsewhere.
    const { method, headers } = context.request;
    if (method !== 'GET' && method !== 'HEAD' && headers.get('origin') !== settings.origin)
      return new Response('Not allowed.', { status: 403 });

    context.locals.user = await currentUser(settings, context.cookies);
    return context.locals.user ? next() : context.redirect('/admin/sign-in');
  }
});
