import type { APIRoute } from 'astro';
import { signInSettings, signOut } from '../../lib/signin.ts';

export const prerender = false;
export const POST: APIRoute = ({ cookies, redirect }) => {
  const settings = signInSettings();
  return redirect(settings ? signOut(settings, cookies) : '/', 303);
};
