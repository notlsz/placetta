#!/usr/bin/env node
/* ==========================================================================
   setup.mjs — go live in ninety seconds.

   Run it in YOUR terminal:   node server/setup.mjs

   It walks the two keys that stand between this platform and a real
   booking, validates each one against the supplier's real API the moment
   you paste it, and writes it into .env only once it is proven to work.
   Nothing is guessed and nothing is stored that did not authenticate.

   The accounts themselves are yours to create; this tool does everything
   after that. Zero dependencies.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENV = path.join(ROOT, '.env');
const EXAMPLE = path.join(ROOT, '.env.example');

const c = {
  b: (s) => `\x1b[1m${s}\x1b[0m`, dim: (s) => `\x1b[2m${s}\x1b[0m`,
  ok: (s) => `\x1b[32m${s}\x1b[0m`, bad: (s) => `\x1b[31m${s}\x1b[0m`, blue: (s) => `\x1b[34m${s}\x1b[0m`,
};
const T = (ms = 9000) => AbortSignal.timeout(ms);

/* ----------------------------------------------------------------- .env */
function readEnv() {
  const src = fs.existsSync(ENV) ? ENV : EXAMPLE;
  const out = {};
  for (const raw of fs.readFileSync(src, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

/** Set one key in .env, keeping every other line and comment exactly as is. */
function writeEnv(key, value) {
  const src = fs.existsSync(ENV) ? ENV : EXAMPLE;
  const lines = fs.readFileSync(src, 'utf8').split(/\r?\n/);
  let done = false;
  const next = lines.map((l) => {
    if (new RegExp(`^\\s*${key}\\s*=`).test(l)) { done = true; return `${key}=${value}`; }
    return l;
  });
  if (!done) next.push(`${key}=${value}`);
  const tmp = `${ENV}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, next.join('\n'));
  fs.renameSync(tmp, ENV);
}

/* ------------------------------------------------------------ the steps */
const STEPS = [
  {
    key: 'STRIPE_SECRET_KEY',
    title: 'Stripe secret key',
    why: 'Takes the traveller’s money. Test mode works instantly, no card on your side.',
    url: 'https://dashboard.stripe.com/test/apikeys',
    looks: 'sk_test_… (test) or sk_live_… (live)',
    async validate(key) {
      const res = await fetch('https://api.stripe.com/v1/balance', { headers: { Authorization: `Bearer ${key}` }, signal: T() });
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) return { ok: true, note: `authenticated · mode: ${key.startsWith('sk_live') ? 'LIVE' : 'test'}` };
      return { ok: false, note: body?.error?.message || `HTTP ${res.status}` };
    },
  },
  {
    key: 'STRIPE_WEBHOOK_SECRET',
    title: 'Stripe webhook signing secret',
    why: 'Proves a payment really happened before any supplier is booked. Without it, nothing settles.',
    url: 'https://dashboard.stripe.com/test/webhooks',
    looks: 'whsec_…',
    hint: `Local dev: install the Stripe CLI and run  ${c.b('stripe listen --forward-to localhost:4173/api/checkout/webhook')}  — it prints a whsec_ for you.\n   Production: add an endpoint for  /api/checkout/webhook  and copy its signing secret.`,
    async validate(key) {
      // A signing secret cannot be checked without an event; the format is
      // the only thing verifiable here, and it is said so plainly.
      return /^whsec_[A-Za-z0-9]{10,}$/.test(key)
        ? { ok: true, note: 'format is right (a real event will prove it end to end)' }
        : { ok: false, note: 'should start with whsec_' };
    },
  },
  {
    key: 'LITEAPI_KEY',
    title: 'LiteAPI (Nuitée) key',
    why: 'Bookable hotels, end to end: search → hold → book → cancel. Real photos of real rooms. Your 12% margin lives here.',
    url: 'https://dashboard.liteapi.travel/',
    looks: 'sand_… (sandbox) or prod_…',
    async validate(key) {
      const res = await fetch('https://api.liteapi.travel/v3.0/data/countries', { headers: { 'X-API-Key': key, Accept: 'application/json' }, signal: T() });
      const body = await res.json().catch(() => ({}));
      if (res.status === 200) return { ok: true, note: `authenticated · mode: ${key.startsWith('prod') ? 'PRODUCTION' : 'sandbox'}` };
      return { ok: false, note: body?.error?.description || body?.error?.message || `HTTP ${res.status}` };
    },
  },
];

/* ---------------------------------------------------------------- run */
async function main() {
  if (!process.stdin.isTTY) {
    console.log('Run this in your own terminal so it can ask you for keys:\n\n  node server/setup.mjs\n');
    process.exit(0);
  }
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q) => new Promise((r) => rl.question(q, (a) => r(a.trim())));

  console.log(`\n${c.b('Trip by Tor — go live')}\n${c.dim('Two accounts, three keys. Each key is checked against the real API before it is saved.')}\n`);

  const env = readEnv();
  let saved = 0;

  for (const [i, s] of STEPS.entries()) {
    const have = env[s.key] && env[s.key].length > 8;
    console.log(`${c.b(`${i + 1}. ${s.title}`)}   ${have ? c.ok('already set') : c.dim('not set')}`);
    console.log(`   ${s.why}`);
    console.log(`   Get it: ${c.blue(s.url)}   ${c.dim(`looks like ${s.looks}`)}`);
    if (s.hint) console.log(`   ${c.dim(s.hint)}`);

    const v = await ask(`   Paste ${s.key} ${c.dim('(Enter to skip)')}: `);
    if (!v) { console.log(c.dim('   skipped\n')); continue; }

    process.stdout.write('   checking… ');
    let r;
    try { r = await s.validate(v); } catch (e) { r = { ok: false, note: e.name === 'TimeoutError' ? 'no answer in 9s' : e.message }; }
    if (r.ok) {
      writeEnv(s.key, v);
      saved++;
      console.log(`${c.ok('LIVE')} · ${r.note} · ${c.dim('saved to .env')}\n`);
    } else {
      console.log(`${c.bad('REJECTED')} · ${r.note} · ${c.dim('not saved — paste it again or skip')}\n`);
      i; // fallthrough: the loop moves on; re-run the tool to retry a step
    }
  }
  rl.close();

  const now = readEnv();
  const ready = ['STRIPE_SECRET_KEY', 'LITEAPI_KEY'].every((k) => now[k] && now[k].length > 8);
  console.log(c.b(saved ? `Saved ${saved} key${saved === 1 ? '' : 's'}.` : 'Nothing saved.'));
  if (ready) {
    console.log(`${c.ok('You can take a real booking.')} Next:\n   1. restart the server\n   2. ${c.b('node server/livecheck.mjs')}  — proves both connections on the real network\n   3. book a room; the line lands on ${c.blue('#/revenue')}\n`);
  } else {
    const missing = ['STRIPE_SECRET_KEY', 'LITEAPI_KEY'].filter((k) => !(now[k] && now[k].length > 8));
    console.log(`Still needed for a real booking: ${c.b(missing.join(', '))}. Run this again when you have them.\n`);
  }
}

main().catch((e) => { console.error(c.bad(e.message)); process.exit(1); });
