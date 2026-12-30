#!/usr/bin/env node
/* npm run test:paid: every edge function that calls a paid service asks whether the workspace pays, before it does
   (docs/LESSONS.md, 2026-12-23: browser-step and tts asked only for a member under a daily cap). */
import { readdirSync, readFileSync, existsSync } from "node:fs";
const DIR = new URL("../supabase/functions/", import.meta.url).pathname;
const COSTS = /\bcallModel\(|api\.openai\.com|speech\.microsoft\.com|realtime\/client_secrets/;
const ASKS = /\bai_gate\b|ai_gate\.ts|voice_gate|\bunpaid\(|mayUseAgent\(/;
// no workspace in it: the website's words, each translated once for everyone; the world researcher, which reads public
// pages for every plan (its own ceiling is checked below); and the proposal room, which is Placetta's own team and no
// customer's workspace (who gets in, and its day's limit, are checked below)
const PUBLIC = new Set(["i18n", "research", "rfp"]);
let bad = 0, n = 0;
for (const f of readdirSync(DIR)) {
  const p = `${DIR}${f}/index.ts`; if (f.startsWith("_") || !existsSync(p)) continue;
  const code = readFileSync(p, "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  if (!COSTS.test(code) || PUBLIC.has(f)) continue;
  n++; if (!ASKS.test(code)) { bad++; console.log(`FAIL  ${f} calls a paid service and never asks if the workspace pays (_shared/paid.ts)`); } else console.log(`ok    ${f} asks first`);
}
/* The researcher asks no workspace: only pg_cron's key starts it, and it takes no country once the day's budget is spent. */
const world = readFileSync(`${DIR}research/index.ts`, "utf8");
if (!/monitor_key_ok/.test(world) || world.indexOf("monitor_key_ok") > world.indexOf('rpc("world_next"') || !/p_cap: cap\(\)/.test(world)) { bad++; console.log("FAIL  research: only the monitor's key, and a day's budget, let it spend"); } else console.log("ok    research spends only on the monitor's word, under its day's budget");
/* The proposal room: its standing is asked before any action runs, and each way it spends (a step, a scanned page, a document
   of facts) looks at the day's limit first. */
const room = readFileSync(`${DIR}rfp/index.ts`, "utf8"), part = (from, to) => { const i = room.indexOf(from); return i < 0 ? "" : room.slice(i, room.indexOf(to, i + 1)); };
const first = (code, a, b) => code.includes(a) && code.includes(b) && code.indexOf(a) < code.indexOf(b);
if (!first(room.slice(room.indexOf("Deno.serve")), 'rpc("rfp_standing"', "ACTIONS[action]")) { bad++; console.log("FAIL  rfp: an action runs before it asks who this is"); }
if (!first(part("async function work(", "\n}"), "await spentUp()", "await step(") || !first(part("async see(b)", "\n  },"), "await within()", "callModel(") || !first(part("async read_facts(b)", "\n"), "await within()", "readFacts(")) { bad++; console.log("FAIL  rfp: something spends without looking at the day's limit"); } else console.log("ok    rfp: only the team, and a day's limit before everything that spends");
if ((room.match(/callModel\(/g) ?? []).length !== 2 || (room.match(/\bio\(/g) ?? []).length !== 2) { bad++; console.log("FAIL  rfp: a new way to spend, which this doesn't check yet"); }
const tts = readFileSync(`${DIR}tts/index.ts`, "utf8"), doors = (tts.match(/await unpaid\(/g) ?? []).length;
if (doors < 2) { bad++; console.log("FAIL  tts: both ways in (hearing and reading aloud) ask"); }
if (n < 5) { bad++; console.log(`FAIL  only ${n} paid functions found: the pattern no longer reads them`); }
const api = readFileSync(new URL("../src/cloud/api.ts", import.meta.url), "utf8"), pay = api.slice(api.indexOf("export async function paywallStatus")).split("\n}\n")[0];
if (/paid: true/.test(pay)) { bad++; console.log("FAIL  the app opens a workspace when the paywall can't be asked"); }
/* A function that calls another one goes through Supabase's gateway, which turns away a request with no key unless that
   function's config says it checks for itself (config.toml verify_jwt = false). agent-run asked forms with the monitor's
   key alone, so a form Placetta never mapped was never worked out on the server, and nothing said so (docs/LESSONS.md,
   2026-12-23). */
const config = readFileSync(new URL("../supabase/config.toml", import.meta.url), "utf8"), own = new Set([...config.matchAll(/\[functions\.([\w-]+)\]\s*(?:#[^\n]*\n\s*)*verify_jwt = false/g)].map(m => m[1]));
/* A function named in config.toml with nothing under its name takes the default, which turns every visitor away. A merge
   left the checkout's name that way once, with git saying nothing (2026-12-23, caught before it shipped): the $99 button
   would have refused every buyer. */
const empty = [...config.matchAll(/^\[functions\.([\w-]+)\]([^[]*)/gm)].filter(m => !/^\s*\w+\s*=/m.test(m[2])).map(m => m[1]), shops = ["service", "visa", "gift", "stripe-webhook"].filter(f => !own.has(f));
if (empty.length) { bad++; console.log(`FAIL  config.toml names ${empty.join(", ")} and says nothing about it: a merge dropped its setting`); }
if (shops.length) { bad++; console.log(`FAIL  ${shops.join(", ")}: a buyer has no account, and this function would refuse them (verify_jwt = false)`); } else console.log("ok    every checkout answers a buyer who has no account");
let inside = 0;
for (const f of readdirSync(DIR)) for (const file of f === "_shared" || existsSync(`${DIR}${f}/index.ts`) ? readdirSync(`${DIR}${f}`).filter(x => /\.ts$/.test(x) && !/_test\.ts$|\.test\.ts$/.test(x)) : []) {
  const code = readFileSync(`${DIR}${f}/${file}`, "utf8");
  for (const m of code.matchAll(/fetch\([^\n]*\/functions\/v1\/([\w-]+)/g)) {
    inside++; if (own.has(m[1])) continue;
    if (!/Authorization/.test(code.slice(m.index, m.index + 700))) { bad++; console.log(`FAIL  ${f}/${file} calls ${m[1]} without the key its gateway asks for`); }
  }
}
if (inside < 4) { bad++; console.log(`FAIL  only ${inside} calls between functions found: the pattern no longer reads them`); } else console.log(`ok    ${inside} calls between functions, each with the key its gateway asks for`);
/* A wallet pays in a window of its own (Google Pay outside Chrome, Link), and a page sent with Cross-Origin-Opener-Policy:
   same-origin can't hear back from it: the visas page was, until 2026-12-24 (developers.google.com/pay/api/web/support/
   troubleshooting; docs.stripe.com/payments/link/card-element-link). The website lets its own windows answer; the app,
   which opens agencies' pages, doesn't. Read the way each host does: the last rule that matches wins. */
const rules = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")).headers;
const header = (path, key) => rules.filter(h => new RegExp(`^${h.source}$`).test(path)).flatMap(h => h.headers).filter(x => x.key === key).at(-1)?.value;
for (const [path, want] of [["/start", "same-origin-allow-popups"], ["/visas", "same-origin-allow-popups"], ["/app/", "same-origin"]]) { const got = header(path, "Cross-Origin-Opener-Policy"); if (got !== want) { bad++; console.log(`FAIL  ${path} is sent with Cross-Origin-Opener-Policy: ${got}, not ${want}`); } }
for (const path of ["/start", "/visas"]) if (!/script-src[^;]*https:\/\/js\.stripe\.com/.test(header(path, "Content-Security-Policy") ?? "") || !/payment=\(self "https:\/\/js\.stripe\.com"\)/.test(header(path, "Permissions-Policy") ?? "")) { bad++; console.log(`FAIL  ${path} can't load Stripe, or may not ask a wallet to pay`); }
// and the file the live host's function reads says the same (scripts/cloudflare-pages.mjs writes it on every build)
const made = await import("../functions/_generated.js");
if (made.COMMON_HEADERS["Cross-Origin-Opener-Policy"] !== header("/start", "Cross-Origin-Opener-Policy") || made.APP_HEADERS?.["Cross-Origin-Opener-Policy"] !== "same-origin" || made.APP_HEADERS["Content-Security-Policy"] !== header("/app/", "Content-Security-Policy")) { bad++; console.log("FAIL  functions/_generated.js is behind vercel.json: node scripts/cloudflare-pages.mjs"); }
/* The same door, for the database: a job that calls a function (net.http_post) has the monitor's key and no person, so the
   gateway must let it in or it must send a key of its own, and the function must read the monitor's key before it asks who
   is signed in. billing did neither: the job that charges an approved license was refused every time it could have run
   (docs/LESSONS.md, 2026-12-24). Only a function's or a job's last definition runs, so only that one is read. */
const MIG = new URL("../supabase/migrations/", import.meta.url).pathname, last = new Map();
for (const f of readdirSync(MIG).filter(x => x.endsWith(".sql")).sort()) {
  const sql = readFileSync(MIG + f, "utf8").replace(/^\s*--.*$/gm, "");
  for (const m of sql.matchAll(/create (?:or replace )?function (public\.\w+)[\s\S]*?\$(\w*)\$([\s\S]*?)\$\2\$/gi)) last.set(m[1], { f, code: m[3] });
  for (const m of sql.matchAll(/cron\.schedule\(\s*'([\w-]+)'\s*,\s*'[^']*'\s*,\s*\$(\w*)\$([\s\S]*?)\$\2\$/gi)) last.set("cron " + m[1], { f, code: m[3] });
}
let jobs = 0;
for (const [name, { f, code }] of last) for (const m of code.matchAll(/net\.http_post\(([\s\S]*?)\)\s*;/g)) {
  const to = /functions\/v1\/([\w-]+)|base \|\| '([\w-]+)'/.exec(m[1]), fn = to && (to[1] ?? to[2]); if (!fn) continue;
  jobs++;
  if (!own.has(fn) && !/Authorization/.test(m[1])) { bad++; console.log(`FAIL  ${name} (${f}) calls ${fn}, whose gateway turns away a call with no key: verify_jwt = false in supabase/config.toml`); }
}
if (jobs < 8) { bad++; console.log(`FAIL  only ${jobs} of the database's own calls found: the pattern no longer reads them`); } else console.log(`ok    ${jobs} calls the database makes on its own, each let in`);
const bill = readFileSync(`${DIR}billing/index.ts`, "utf8"), serve = bill.slice(bill.indexOf("Deno.serve("));
if (!(serve.indexOf("monitor_key_ok") > 0 && serve.indexOf("monitor_key_ok") < serve.indexOf("auth.getUser("))) { bad++; console.log("FAIL  billing asks who is signed in before it reads the monitor's key: its own job has nobody signed in"); }
console.log(bad ? `${bad} failed` : `${n} functions that cost money, each behind the plan`); process.exit(bad ? 1 : 0);
