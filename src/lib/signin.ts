// Sign-in for the review pages, through Amazon Cognito's own sign-in page.
// The user pool lets nobody register themselves, so anyone who can sign in was added by Kit.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { CognitoJwtVerifier } from 'aws-jwt-verify';

const SESSION = '__Host-session';
const PENDING = '__Host-signin';
const cookie = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } as const;

function readSettings() {
  const { ADMIN_URL, COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID, COGNITO_DOMAIN } = process.env;
  if (!ADMIN_URL || !COGNITO_USER_POOL_ID || !COGNITO_CLIENT_ID || !COGNITO_DOMAIN) return;
  return {
    origin: new URL(ADMIN_URL).origin,
    pool: COGNITO_USER_POOL_ID,
    client: COGNITO_CLIENT_ID,
    domain: `https://${COGNITO_DOMAIN}`,
  };
}
type Settings = NonNullable<ReturnType<typeof readSettings>>;
export const signInSettings = readSettings;

const callback = (s: Settings) => `${s.origin}/admin/signed-in`;

const makeVerifier = (s: Settings) => CognitoJwtVerifier.create({ userPoolId: s.pool, clientId: s.client, tokenUse: 'id' });
let verifier: ReturnType<typeof makeVerifier> | undefined;
/** The signed-in person's email, or undefined if the token is not valid. */
async function check(s: Settings, token: string) {
  try {
    const { email, exp } = await (verifier ??= makeVerifier(s)).verify(token);
    return { email: String(email ?? 'signed in'), exp };
  } catch {
    return undefined;
  }
}

export async function currentUser(s: Settings, cookies: AstroCookies) {
  const token = cookies.get(SESSION)?.value;
  return token ? (await check(s, token))?.email : undefined;
}

const random = () => randomBytes(32).toString('base64url');

/** Remembers this attempt in a cookie, and returns the sign-in page's address. */
export function startSignIn(s: Settings, cookies: AstroCookies) {
  const state = random();
  const secret = random();
  cookies.set(PENDING, `${state}.${secret}`, { ...cookie, maxAge: 600 });
  return `${s.domain}/oauth2/authorize?${new URLSearchParams({
    response_type: 'code',
    client_id: s.client,
    redirect_uri: callback(s),
    scope: 'openid email',
    state,
    code_challenge_method: 'S256',
    code_challenge: createHash('sha256').update(secret).digest('base64url'),
  })}`;
}

/** Swaps the code Cognito sent back for a session. False if anything does not match. */
export async function finishSignIn(s: Settings, cookies: AstroCookies, params: URLSearchParams) {
  const [state = '', secret = ''] = cookies.get(PENDING)?.value.split('.') ?? [];
  cookies.delete(PENDING, cookie);
  const code = params.get('code');
  const returned = Buffer.from(params.get('state') ?? '');
  const expected = Buffer.from(state);
  if (!code || !state || returned.length !== expected.length || !timingSafeEqual(returned, expected)) return false;

  const response = await fetch(`${s.domain}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: s.client,
      redirect_uri: callback(s),
      code,
      code_verifier: secret,
    }),
  });
  if (!response.ok) return false;
  const { id_token: token } = await response.json();
  const user = typeof token === 'string' ? await check(s, token) : undefined;
  if (!user) return false;
  cookies.set(SESSION, token, { ...cookie, expires: new Date(user.exp * 1000) });
  return true;
}

/** Ends the session here, and returns the address that ends it at Cognito too. */
export function signOut(s: Settings, cookies: AstroCookies) {
  cookies.delete(SESSION, cookie);
  return `${s.domain}/logout?${new URLSearchParams({ client_id: s.client, logout_uri: `${s.origin}/` })}`;
}
