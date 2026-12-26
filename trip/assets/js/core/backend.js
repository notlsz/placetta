/* ==========================================================================
   backend.js, where accounts and payments actually happen.

   Two modes, chosen by what the server reports at /api/config:

     'local'     no backend configured. Accounts and bookings live in
                 localStorage, exactly as before. Nothing breaks.
     'supabase'  real auth (email + Google) and real rows in Postgres.

   Payments are separate: with Stripe configured, checkout redirects to
   Stripe's hosted page. No card number ever passes through this code.
   ========================================================================== */

import { getState, signIn as localSignIn, signOut as localSignOut } from './store.js';

let config = null;
let session = null;                       // { access_token, user } once signed in

const SESSION_KEY = 'tripbytor.session';

/* ---------------------------------------------------------------- config */
export async function backendConfig({ refresh = false } = {}) {
  if (config && !refresh) return config;
  try {
    const res = await fetch('/api/config');
    config = await res.json();
  } catch {
    // Opening the standalone file, or no server running.
    config = { offline: true, auth: { supabase: false, google: false }, payments: { stripe: false } };
  }
  return config;
}

export const hasSupabase = () => !!config?.auth?.supabase;
export const hasStripe = () => !!config?.payments?.stripe;
export const pricingConfig = () => config?.pricing || {};
export const stripeIsLive = () => !!config?.payments?.live;

/* ------------------------------------------------------------------ auth */
function saveSession(s) {
  session = s;
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* private mode */ }
}

export function loadSession() {
  if (session) return session;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    session = raw ? JSON.parse(raw) : null;
  } catch { session = null; }
  return session;
}

export const authToken = () => loadSession()?.access_token || null;

async function gotrue(path, { method = 'POST', body, token } = {}) {
  const { url, anonKey } = config.auth;
  const res = await fetch(`${url}/auth/v1/${path}`, {
    method,
    headers: {
      apikey: anonKey,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error_description || json.msg || json.message || `Auth failed (${res.status})`);
  return json;
}

/** Email + password sign-up. Falls back to the local profile with no backend. */
export async function signUp({ email, password, name }) {
  await backendConfig();
  if (!hasSupabase()) return { user: localSignIn({ email, name }), local: true };

  const out = await gotrue('signup', { body: { email, password, data: { full_name: name || '' } } });
  if (out.access_token) {
    saveSession({ access_token: out.access_token, refresh_token: out.refresh_token, user: out.user });
    localSignIn({ email: out.user.email, name: name || out.user.user_metadata?.full_name });
    return { user: out.user };
  }
  // Projects with email confirmation on return no session until the link is used.
  return { pendingConfirmation: true, email };
}

export async function signInWithPassword({ email, password }) {
  await backendConfig();
  if (!hasSupabase()) return { user: localSignIn({ email }), local: true };

  const out = await gotrue('token?grant_type=password', { body: { email, password } });
  saveSession({ access_token: out.access_token, refresh_token: out.refresh_token, user: out.user });
  localSignIn({ email: out.user.email, name: out.user.user_metadata?.full_name });
  return { user: out.user };
}

/**
 * Google sign-in. Supabase runs the OAuth dance, so there is no client secret
 * here and no redirect URI to register with Google beyond the Supabase one.
 */
export function signInWithGoogle({ next = '/' } = {}) {
  if (!hasSupabase()) throw new Error('Google sign-in needs Supabase configured on the server.');
  const { url, anonKey } = config.auth;
  const redirect = `${location.origin}${location.pathname}#/auth/callback?next=${encodeURIComponent(next)}`;
  const authorize = `${url}/auth/v1/authorize?provider=google`
    + `&redirect_to=${encodeURIComponent(redirect)}`
    + `&apikey=${encodeURIComponent(anonKey)}`;
  location.href = authorize;
}

/**
 * Supabase returns tokens in the URL fragment after an OAuth redirect. Our own
 * router also lives in the fragment, so read the tokens, store them, then strip
 * them out of the address bar before anyone can copy a URL containing a token.
 */
export async function completeOAuthRedirect() {
  const hash = location.hash || '';
  if (!hash.includes('access_token=')) return null;

  const frag = hash.slice(hash.indexOf('access_token=')).replace(/^#/, '');
  const params = new URLSearchParams(frag);
  const access_token = params.get('access_token');
  if (!access_token) return null;

  await backendConfig();
  let user = null;
  try { user = await gotrue('user', { method: 'GET', token: access_token }); } catch { /* ignore */ }

  saveSession({ access_token, refresh_token: params.get('refresh_token'), user });
  if (user) localSignIn({ email: user.email, name: user.user_metadata?.full_name || user.user_metadata?.name });

  history.replaceState(null, '', `${location.pathname}#/`);
  return user;
}

export async function signOutEverywhere() {
  try {
    if (hasSupabase() && authToken()) {
      await gotrue('logout', { token: authToken() }).catch(() => {});
    }
  } finally {
    saveSession(null);
    localSignOut();
  }
}

/* -------------------------------------------------------------- payments */

/**
 * Hand the cart to the server, which prices it and creates a Checkout Session,
 * then send the browser to Stripe. Returns { redirected } or { unavailable }.
 */
export async function startStripeCheckout({ items, currency, email, bookingRef, kind, booking, fulfillment }) {
  await backendConfig();
  if (!hasStripe()) return { unavailable: true, reason: 'Stripe is not configured on the server.' };

  const res = await fetch('/api/checkout/session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken() ? { Authorization: `Bearer ${authToken()}` } : {}),
    },
    body: JSON.stringify({ items, currency, email, bookingRef, kind, booking, fulfillment }),
  });
  const json = await res.json();
  if (json.error || !json.url) return { unavailable: true, reason: json.message || 'Could not start checkout.' };

  location.href = json.url;
  return { redirected: true };
}

/** After Stripe sends the traveller back, confirm server-side. */
export async function checkoutStatus(sessionId) {
  try {
    const res = await fetch(`/api/checkout/status?id=${encodeURIComponent(sessionId)}`);
    return await res.json();
  } catch {
    return { error: 'offline' };
  }
}
