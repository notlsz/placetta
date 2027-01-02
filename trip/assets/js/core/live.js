/* ==========================================================================
   live.js, a build that really books.

   A build marked <html data-live="https://...">  (node build-standalone.mjs
   out.html --live=URL) has a server behind it at that address, and nothing
   made up in front of it: no generated hotels, prices, reviews or deals are
   even in the bundle (live/main.js is its entry). What can be booked here is
   whatever the server says is on sale (`ready`); everything else opens a
   real seller with the search filled in (live/sellers.js).
   ========================================================================== */

const el = () => document.documentElement;
export const liveApi = () => el().getAttribute('data-live') || '';
export const isLive = () => !!liveApi();

/** One question to the server. Throws an Error with a `code` the page has words for. */
export async function call(what, body = {}, { ms = 30000 } = {}) {
  const fail = (code) => Object.assign(new Error(code), { code });
  let res;
  try {
    res = await fetch(liveApi(), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ do: what, ...body }), signal: AbortSignal.timeout(ms),
    });
  } catch { throw fail('offline'); }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw fail(json.error || 'down');
  return json;
}

let asked = null;
/** What is on sale here: { hotels: 'live' | 'test' | null, flights, seller }. Nothing, when nobody answers. */
export function onSale() {
  asked ||= call('ready', {}, { ms: 6000 }).catch(() => ({ hotels: null, flights: null, seller: null }));
  return asked;
}

/* Bookings made in this browser: the code, and the token that proves it. The
   booking itself is on the server; this is only how to ask for it again. */
const KEY = 'tripbytor.booked';
export function kept() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
export function keep(entry) {
  const list = [{ ...entry, at: Date.now() }, ...kept().filter((k) => k.code !== entry.code)].slice(0, 40);
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode: the code is on the screen */ }
}
export const keptOf = (code) => kept().find((k) => k.code === code) || null;
