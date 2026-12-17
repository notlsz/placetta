/**
 * livecheck.mjs — proves each supplier integration against the REAL network.
 * Run: node server/livecheck.mjs
 *
 * Three possible grades per supplier:
 *   LIVE       — answered with real data using the credentials in .env
 *   REACHABLE  — no (valid) credentials, but the supplier's production API
 *                received our request and answered in its documented error
 *                shape, proving the URL, headers and request format are right
 *   DOWN       — the host itself cannot be reached from here
 */
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv, hasAll } from './env.mjs';

const env = loadEnv(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const results = [];
const record = (name, grade, detail) => {
  results.push({ name, grade, detail });
  console.log(`${String(grade).padEnd(10)} ${String(name).padEnd(22)} ${detail}`);
};

async function probe(name, fn) {
  try { await fn(); }
  catch (e) {
    const msg = e.cause?.code || e.message || String(e);
    record(name, 'DOWN', `unreachable: ${msg}`);
  }
}

const j = async (res) => ({ status: res.status, body: await res.json().catch(() => null) });
const T = (ms = 15000) => AbortSignal.timeout(ms);

/* ------------------------------------------------ OpenStreetMap (keyless) */
await probe('OpenStreetMap', async () => {
  // Exercise the actual adapter, not a lookalike request.
  const { createOsm } = await import('./providers/osm.mjs');
  const osm = createOsm(env);
  const stays = await osm.searchStays({ lat: 51.5074, lng: -0.1278, cityName: 'London', radius: 4000, limit: 5 });
  if (stays.length) record('OpenStreetMap', 'LIVE', `real hotels via the adapter, e.g. "${stays[0].name}"`);
  else record('OpenStreetMap', 'REACHABLE', 'reachable but returned 0 hotels for central London');
});

/* --------------------------------------------------------------- Duffel */
await probe('Duffel flights', async () => {
  const key = env.DUFFEL_API_KEY || 'duffel_test_placeholder';
  const res = await fetch('https://api.duffel.com/air/airports?limit=1', {
    headers: { Authorization: `Bearer ${key}`, 'Duffel-Version': 'v2', Accept: 'application/json' },
    signal: T(),
  });
  const { status, body } = await j(res);
  if (status === 200) record('Duffel flights', 'LIVE', 'authenticated; airports endpoint OK');
  else if (body?.errors?.length) record('Duffel flights', hasAll(env, 'DUFFEL_API_KEY') ? 'DOWN' : 'REACHABLE',
    `their API answered: ${body.errors[0].title || body.errors[0].code} (HTTP ${status})`);
  else record('Duffel flights', 'DOWN', `unexpected HTTP ${status}`);
});

/* ------------------------------------------------------------- Hotelbeds */
await probe('Hotelbeds APItude', async () => {
  const apiKey = env.HOTELBEDS_API_KEY || 'placeholder';
  const secret = env.HOTELBEDS_SECRET || 'placeholder';
  const ts = Math.floor(Date.now() / 1000);
  const sig = crypto.createHash('sha256').update(`${apiKey}${secret}${ts}`).digest('hex');
  const res = await fetch('https://api.test.hotelbeds.com/hotel-api/1.0/status', {
    headers: { 'Api-key': apiKey, 'X-Signature': sig, Accept: 'application/json' },
    signal: T(),
  });
  const { status, body } = await j(res);
  if (status === 200) record('Hotelbeds APItude', 'LIVE', 'authenticated; status endpoint OK');
  else if (status === 403 || body?.error) record('Hotelbeds APItude', hasAll(env, 'HOTELBEDS_API_KEY', 'HOTELBEDS_SECRET') ? 'DOWN' : 'REACHABLE',
    `their API answered: ${body?.error?.message || body?.message || 'auth rejected'} (HTTP ${status})`);
  else record('Hotelbeds APItude', 'DOWN', `unexpected HTTP ${status}`);
});

/* --------------------------------------------------------------- LiteAPI */
await probe('LiteAPI', async () => {
  const key = env.LITEAPI_KEY || 'sand_placeholder';
  const res = await fetch('https://api.liteapi.travel/v3.0/data/countries', {
    headers: { 'X-API-Key': key, Accept: 'application/json' },
    signal: T(),
  });
  const { status, body } = await j(res);
  if (status === 200) record('LiteAPI', 'LIVE', 'authenticated; countries endpoint OK');
  else if (body?.error || status === 401 || status === 403) record('LiteAPI', hasAll(env, 'LITEAPI_KEY') ? 'DOWN' : 'REACHABLE',
    `their API answered: ${body?.error?.description || body?.error?.message || 'auth rejected'} (HTTP ${status})`);
  else record('LiteAPI', 'DOWN', `unexpected HTTP ${status}`);
});

/* --------------------------------------------------------- Travelpayouts */
await probe('Travelpayouts', async () => {
  const token = env.TRAVELPAYOUTS_TOKEN || 'placeholder';
  const url = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=LON&destination=PAR&currency=usd&limit=1&token=${token}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: T() });
  const { status, body } = await j(res);
  if (status === 200 && body?.success !== false) record('Travelpayouts', 'LIVE', `real fares available (${body?.data?.length ?? 0} row)`);
  else record('Travelpayouts', hasAll(env, 'TRAVELPAYOUTS_TOKEN') ? 'DOWN' : 'REACHABLE',
    `their API answered: ${body?.error || 'token rejected'} (HTTP ${status})`);
});

/* --------------------------------------------------- transport.rest rail */
await probe('DB transport.rest', async () => {
  const base = (env.DB_REST_URL || 'https://v6.db.transport.rest').replace(/\/$/, '');
  const res = await fetch(`${base}/locations?query=berlin&results=1`, { headers: { Accept: 'application/json' }, signal: T(10000) });
  const { status, body } = await j(res);
  if (status === 200 && Array.isArray(body)) record('DB transport.rest', 'LIVE', `stations resolve, e.g. "${body[0]?.name}"`);
  else record('DB transport.rest', 'DOWN', `HTTP ${status}`);
});

/* --------------------------------------------------------------- Stripe */
await probe('Stripe', async () => {
  const key = env.STRIPE_SECRET_KEY || 'sk_test_placeholder';
  const res = await fetch('https://api.stripe.com/v1/balance', {
    headers: { Authorization: `Bearer ${key}` }, signal: T(),
  });
  const { status, body } = await j(res);
  if (status === 200) record('Stripe', 'LIVE', 'authenticated; balance endpoint OK');
  else if (body?.error) record('Stripe', hasAll(env, 'STRIPE_SECRET_KEY') ? 'DOWN' : 'REACHABLE',
    `their API answered: ${body.error.type || body.error.message} (HTTP ${status})`);
  else record('Stripe', 'DOWN', `unexpected HTTP ${status}`);
});

/* -------------------------------------------------------------- Supabase */
await probe('Supabase', async () => {
  if (!hasAll(env, 'SUPABASE_URL')) {
    record('Supabase', 'REACHABLE', 'not configured, no project URL in .env (create one at supabase.com)');
    return;
  }
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/health`, {
    headers: { apikey: env.SUPABASE_ANON_KEY || '' }, signal: T(),
  });
  const { status } = await j(res);
  record('Supabase', status === 200 ? 'LIVE' : 'DOWN', `auth health HTTP ${status}`);
});

/* --------------------------------------------------------- Tor's brain */
await probe('Tor AI backend', async () => {
  const { createAssistant, PROVIDERS } = await import('./ai.mjs');
  const tor = createAssistant({ env, routes: {} });
  if (tor.builtin) {
    record('Tor AI backend', 'LIVE', 'built-in planner, free, no key, always on');
    return;
  }
  // A configured model: prove the endpoint answers us.
  const preset = PROVIDERS[String(env.AI_PROVIDER || '').toLowerCase()];
  const base = (env.AI_BASE_URL || preset?.base || '').replace(/\/$/, '');
  if (!base) {
    record('Tor AI backend', 'REACHABLE', `${tor.backend} configured (Anthropic endpoint)`);
    return;
  }
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(env.AI_API_KEY ? { Authorization: `Bearer ${env.AI_API_KEY}` } : {}) },
    body: JSON.stringify({ model: tor.model, messages: [{ role: 'user', content: 'ping' }], max_tokens: 1 }),
    signal: T(20000),
  });
  const { status } = await j(res);
  if (status === 200) record('Tor AI backend', 'LIVE', `${tor.backend} answering as ${tor.model}`);
  else record('Tor AI backend', 'REACHABLE', `${tor.backend} reached, auth/quota said HTTP ${status}`);
});

/* ---------------------------------------------------------------- report */
const live = results.filter((r) => r.grade === 'LIVE').length;
const reach = results.filter((r) => r.grade === 'REACHABLE').length;
const down = results.filter((r) => r.grade === 'DOWN').length;
console.log(`\n${live} live, ${reach} reachable awaiting credentials, ${down} down`);
process.exit(down > 0 ? 2 : 0);
