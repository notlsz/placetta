/* Tells Bing, Yandex, Seznam, Naver and the other IndexNow engines which pages changed, right after a deploy, so they are
   recrawled in hours instead of weeks. Run by .github/workflows/indexnow.yml when Vercel reports a production deploy,
   or by hand: node scripts/indexnow.mjs [--base <commit>] [--days 3] [--all] [--dry]

   It sends the URLs whose sitemap entry changed since --base (the last production deploy); with no base, those dated
   today or yesterday (--days N for longer; --all sends everything, for the first run). The key is the 32-character file at site/<key>.txt (or INDEXNOW_KEY), served at
   ORIGIN/<key>.txt. It never fails a deploy: no key, a key file that isn't live on the host, or an engine error each log
   a line and exit 0. */
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { HOST, ORIGIN } from "./seo/config.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ALL = process.argv.includes("--all"), DRY = process.argv.includes("--dry"), DAYS = Number(arg("--days", 3));
const KEY = process.env.INDEXNOW_KEY || (readdirSync("site").find(f => /^[0-9a-f]{32}\.txt$/.test(f) && readFileSync("site/" + f, "utf8").trim() === f.slice(0, 32)) ?? "").slice(0, 32);
if (!KEY) { console.log("indexnow: no key file in site/, nothing sent"); process.exit(0); }

const since = new Date(Date.now() - DAYS * 864e5).toISOString().slice(0, 10);
// Each page is sent once, when it changes (Dec 7: every deploy sent every page dated in the last three days, so one day's
// change to 6,985 pages went out again on each of that day's deploys and the two days after: 20,000 pings a day for
// 7,000 pages, which an engine reads as noise). With --base <commit> (the last production deploy before this one, from
// the workflow) only the sitemap entries that differ from that commit are sent. Without it, or when that commit isn't
// in this checkout, the pages dated today or yesterday are.
const BASE = arg("--base", process.env.INDEXNOW_BASE || "");
/** Sitemaps kept beside their own pages rather than in site/sitemaps (scripts/pull-list-site.mjs). */
const SHOPS = ["pull-list/sitemap.xml"];
/** The URLs whose sitemap entry was added or changed since `base`, or null when git can't say. */
export function changedSince(base, run = execFileSync) {
  if (!/^[0-9a-f]{7,40}$/i.test(base)) return null;
  try {
    const diff = run("git", ["diff", "--unified=0", "--no-color", base, "HEAD", "--", "site/sitemaps", ...SHOPS], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
    return [...new Set([...diff.matchAll(/^\+[^+\n]*?<url><loc>([^<]+)<\/loc>/gm)].map(m => m[1]))];
  } catch { return null; }
}
const urls = [];
const diffed = !ALL && BASE ? changedSince(BASE) : null;
const recent = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
if (diffed) urls.push(...diffed);
else for (const f of [...readdirSync("site/sitemaps").filter(f => f.endsWith(".xml")).map(f => "site/sitemaps/" + f), ...SHOPS])
  for (const m of readFileSync(f, "utf8").matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g))
    if (ALL || !m[2] || m[2] >= (process.argv.includes("--days") ? since : recent)) urls.push(m[1]);
const mine = urls.filter(u => { try { return new URL(u).host === HOST; } catch { return false; } });
console.log(`indexnow: ${mine.length} URL(s) on ${HOST} ${ALL ? "in the sitemaps" : diffed ? `changed since the deploy at ${BASE.slice(0, 9)}` : `dated ${process.argv.includes("--days") ? since : recent} or later`}`);
if (!mine.length || DRY) process.exit(0);

// the engines fetch the key from the host itself; if it isn't served there (or only through a redirect), don't send
const keyLocation = `${ORIGIN}/${KEY}.txt`;
try {
  const r = await fetch(keyLocation, { redirect: "manual" });
  const body = r.ok ? (await r.text()).trim() : "";
  if (body !== KEY) { console.log(`indexnow: ${keyLocation} answered ${r.status}${r.headers.get("location") ? ` -> ${r.headers.get("location")}` : ""}, not the key; nothing sent`); process.exit(0); }
} catch (e) { console.log(`indexnow: couldn't read ${keyLocation} (${e.message}); nothing sent`); process.exit(0); }

for (let i = 0; i < mine.length; i += 10000) {
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation, urlList: mine.slice(i, i + 10000) }) });
    console.log(`indexnow: ${Math.min(i + 10000, mine.length)}/${mine.length} sent, ${res.status}`);
  } catch (e) { console.log(`indexnow: send failed (${e.message})`); }
}
