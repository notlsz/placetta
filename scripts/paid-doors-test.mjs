#!/usr/bin/env node
/* npm run test:paid: every edge function that calls a paid service asks whether the workspace pays, before it does
   (docs/LESSONS.md, 2026-12-23: browser-step and tts asked only for a member under a daily cap). */
import { readdirSync, readFileSync, existsSync } from "node:fs";
const DIR = new URL("../supabase/functions/", import.meta.url).pathname;
const COSTS = /\bcallModel\(|api\.openai\.com|speech\.microsoft\.com|realtime\/client_secrets/;
const ASKS = /\bai_gate\b|ai_gate\.ts|voice_gate|\bunpaid\(|mayUseAgent\(/;
// no workspace in it: the website's words, each translated once for everyone
const PUBLIC = new Set(["i18n"]);
let bad = 0, n = 0;
for (const f of readdirSync(DIR)) {
  const p = `${DIR}${f}/index.ts`; if (f.startsWith("_") || !existsSync(p)) continue;
  const code = readFileSync(p, "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  if (!COSTS.test(code) || PUBLIC.has(f)) continue;
  n++; if (!ASKS.test(code)) { bad++; console.log(`FAIL  ${f} calls a paid service and never asks if the workspace pays (_shared/paid.ts)`); } else console.log(`ok    ${f} asks first`);
}
const tts = readFileSync(`${DIR}tts/index.ts`, "utf8"), doors = (tts.match(/await unpaid\(/g) ?? []).length;
if (doors < 2) { bad++; console.log("FAIL  tts: both ways in (hearing and reading aloud) ask"); }
if (n < 5) { bad++; console.log(`FAIL  only ${n} paid functions found: the pattern no longer reads them`); }
const api = readFileSync(new URL("../src/cloud/api.ts", import.meta.url), "utf8"), pay = api.slice(api.indexOf("export async function paywallStatus")).split("\n}\n")[0];
if (/paid: true/.test(pay)) { bad++; console.log("FAIL  the app opens a workspace when the paywall can't be asked"); }
console.log(bad ? `${bad} failed` : `${n} functions that cost money, each behind the plan`); process.exit(bad ? 1 : 0);
