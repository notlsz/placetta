/**
 * supabase.mjs — server-side Supabase access.
 *
 * Talks to Supabase over plain REST (GoTrue for auth, PostgREST for data), so
 * there is no npm dependency to install. The service-role key never leaves the
 * server: it bypasses Row Level Security and is used only to settle payments
 * and write confirmed bookings.
 *
 * The browser uses the anon key and the signed-in user's own JWT, so RLS
 * decides what it can read and write.
 *
 * Env:
 *   SUPABASE_URL               https://<project>.supabase.co
 *   SUPABASE_ANON_KEY          safe to expose to the browser
 *   SUPABASE_SERVICE_ROLE_KEY  server only, never sent to the client
 */
import { hasAll } from './env.mjs';

export function createSupabase(env) {
  const url = (env.SUPABASE_URL || '').replace(/\/$/, '');
  const anon = env.SUPABASE_ANON_KEY || '';
  const service = env.SUPABASE_SERVICE_ROLE_KEY || '';
  const configured = hasAll(env, 'SUPABASE_URL', 'SUPABASE_ANON_KEY');

  async function rest(path, { method = 'GET', body, token, prefer } = {}) {
    if (!configured) throw new Error('Supabase is not configured.');
    const key = token ? anon : (service || anon);
    const res = await fetch(`${url}/rest/v1/${path}`, {
      method,
      headers: {
        apikey: key,
        Authorization: `Bearer ${token || service || anon}`,
        'Content-Type': 'application/json',
        ...(prefer ? { Prefer: prefer } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) throw new Error(`Supabase ${path}: ${json?.message || res.status}`);
    return json;
  }

  /** Who this JWT belongs to — used to attribute a booking to a real user. */
  async function userFromToken(token) {
    if (!configured || !token) return null;
    const res = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anon, Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    return res.json();
  }

  /** Written with the service role so a confirmed payment is always recorded. */
  const insertBooking = (row) =>
    rest('bookings', { method: 'POST', body: row, prefer: 'return=representation' });

  const markBookingPaid = (ref, payment) =>
    rest(`bookings?ref=eq.${encodeURIComponent(ref)}`, {
      method: 'PATCH',
      body: { status: 'confirmed', paid: true, payment },
      prefer: 'return=representation',
    });

  const listBookings = (token) =>
    rest('bookings?select=*&order=created_at.desc', { token });

  return {
    key: 'supabase',
    configured,
    url,
    anonKey: anon,
    hasServiceRole: !!service,
    rest,
    userFromToken,
    insertBooking,
    markBookingPaid,
    listBookings,
  };
}
