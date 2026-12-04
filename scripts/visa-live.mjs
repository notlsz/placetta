// The online visa portals, read live (the end-to-end test's live half; scripts/visa-e2e.ts is the rest). For each portal
// form's destination (supabase/functions/file/dest/visas.ts) it opens the start page the way a browser would, follows
// redirects, and records: does it answer, does it stay on the government's host, does its markup carry a CAPTCHA or a
// sign-in, and does that match what the destination says. Nothing is typed, clicked or submitted.
//
//   node scripts/visa-live.mjs            read every portal, print the table, write scripts/eval/visa-live.json
//   node scripts/visa-live.mjs --check    the same, and fail if a portal moved hosts or grew a CAPTCHA the destination doesn't know of
//
// A portal that refuses this reader (403, a bot wall, no answer) is "unread", not broken: its start page is read in a
// browser instead and the day written in the log by hand (docs/FLOW-RUNS.md says how).
import { build } from "esbuild";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const tmp = mkdtempSync(join(tmpdir(), "visa-live-"));
const CAPTCHA = /g-recaptcha|recaptcha\/api|hcaptcha\.com|challenges\.cloudflare\.com\/turnstile|cf-turnstile|captcha/i;
const WALL = /cf-chl|challenge-platform|Just a moment|Attention Required|Access denied|Request unsuccessful|Incapsula|Pardon Our Interruption/i;
const SIGNIN = /type=["']password["']|\b(sign in|log ?in|register|create (an )?account)\b/i;
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
try {
  await build({ entryPoints: [join(root, "supabase/functions/file/dest/visas.ts")], bundle: true, platform: "node", format: "esm", outfile: join(tmp, "d.mjs"), logLevel: "error" });
  const { VISA_DEST } = await import(join(tmp, "d.mjs"));
  const logPath = join(root, "scripts/eval/visa-live.json");
  const last = existsSync(logPath) ? JSON.parse(readFileSync(logPath, "utf8")) : {};
  const today = new Date().toISOString().slice(0, 10), out = {}, bad = [];
  await Promise.all(Object.entries(VISA_DEST).map(async ([id, d]) => {
    const r = { portal: d.portal, url: d.portalUrl, captchaOnRecord: !!d.captcha };
    try {
      const res = await fetch(d.portalUrl, { redirect: "follow", headers: { "user-agent": UA, "accept-language": "en" }, signal: AbortSignal.timeout(25000) });
      const html = (await res.text()).slice(0, 400000), host = new URL(res.url).hostname;
      Object.assign(r, { status: res.status, host, onHost: host === d.portal || (d.alsoOn ?? []).includes(host),
        // Cloudflare's background script (challenge-platform) sits on many open pages: a wall is a challenge with little else
        walled: res.status >= 400 || (WALL.test(html) && html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ").length < 2500), captcha: CAPTCHA.test(html), signIn: SIGNIN.test(html), bytes: html.length });
      r.read = r.status < 400 && !r.walled ? today : last[id]?.read;
    } catch (e) { Object.assign(r, { status: 0, error: String(e.cause?.code ?? e.name), read: last[id]?.read }); }
    if (r.status && r.status < 400 && !r.walled && !r.onHost) bad.push(`${id}: moved from ${d.portal} to ${r.host}`);
    if (r.captcha && !r.captchaOnRecord && !r.walled) bad.push(`${id}: its start page now carries a CAPTCHA the destination doesn't know of`);
    if (last[id]?.browser) r.browser = last[id].browser;
    out[id] = r;
  }));
  const rows = Object.entries(out).sort(([a], [b]) => a.localeCompare(b));
  for (const [id, r] of rows) console.log(`${String(r.status).padEnd(4)} ${r.walled ? "walled " : r.status ? "read   " : "no answer"} ${r.captcha ? "captcha " : "        "}${r.signIn ? "sign-in " : "        "}${id.padEnd(30)} ${r.host ?? r.error ?? ""}`);
  const read = rows.filter(([, r]) => r.read === today).length;
  console.log(`\n${read} of ${rows.length} portals read live today; ${rows.filter(([, r]) => r.read && r.read !== today).length} more read on an earlier day; ${bad.length} problems`);
  for (const b of bad) console.log("  " + b);
  writeFileSync(logPath, JSON.stringify(Object.fromEntries(rows), null, 1) + "\n");
  if (process.argv.includes("--check") && bad.length) process.exit(1);
} finally { rmSync(tmp, { recursive: true, force: true }); }
