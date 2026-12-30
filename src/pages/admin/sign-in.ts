import type { APIRoute } from 'astro';
import { signInSettings, startSignIn } from '../../lib/signin.ts';

export const prerender = false;
export const GET: APIRoute = ({ cookies, redirect }) => {
  const settings = signInSettings();
  return redirect(settings ? startSignIn(settings, cookies) : '/admin');
};
