/* The nightly quality run (.github/workflows/quality.yml; npm run qa -- [--sweep] [--mutate] [--limit N] [--fix]):
     --sweep    re-reads every proof's agency page and every form's own page, and checks the quote is still there, the
                fee still matches and the proof isn't stale (src/qa/sweep.ts)
     --mutate   runs every accuracy fixture's mutations against their invariants (src/qa/mutate.ts)
     --fix      writes the safe fixes (a fee from the form's own cited page) into the registry files, for the workflow
                to open as a draft pull request; nothing is merged or deployed by it
   Findings go to qa-findings.json, and to the staff triage queue (qa_report) when SUPABASE_URL and
   SUPABASE_SERVICE_ROLE_KEY are set. Exits 1 when there is a high finding, so the workflow run shows red. */
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { PROOF } from "../../src/forms/proof";
import { FORMS } from "../../src/forms/registry";
import { applySafeFee, browserSeen, sweepFinding, type Finding, type Proofed } from "../../src/qa/sweep";
import { freshAddress, sweepInLanguages } from "../../src/qa/language";
import { checkFixture } from "../../src/qa/mutate";
import { GUARDRAIL } from "../../src/economics";
import { speedSources } from "../../src/forms/speed";
import { VISA_SOURCES } from "../../src/visas/routes";
import { MAJOR_SOURCES } from "../../src/licenses/major";
import CHECKS from "../../src/forms/proofChecks.json";
import PROOF_LOG from "../eval/proof-log.json";

const arg = (k: string) => process.argv.includes(k);
const num = (k: string, d: number) => { const i = process.argv.indexOf(k); return i >= 0 ? Number(process.argv[i + 1]) || d : d; };
const today = new Date().toISOString().slice(0, 10);
const findings: Finding[] = [];
const all = !arg("--sweep") && !arg("--mutate");

async function page(url: string, lang?: string): Promise<{ status: number; text: string; url?: string }> {
  try {
    const r = await fetch(url, { headers: { "user-agent": "Placetta quality sweep (support@placetta.com)", ...(lang ? { "accept-language": lang } : {}) }, redirect: "follow", signal: AbortSignal.timeout(20000) });
    const type = r.headers.get("content-type") ?? "";
    if (/pdf/i.test(type)) return { status: r.status, text: "%PDF", url: r.url };
    // In the page's own character set: the header's, the page's own declaration, UTF-8 when it is valid UTF-8, and
    // Windows-1252 otherwise. (Response.text() reads everything as UTF-8, so a law page in ISO-8859-1, planalto.gov.br
    // or gesetze-im-internet.de, lost every accented letter and its quote with it.)
    const buf = new Uint8Array(await r.arrayBuffer());
    const named = /charset=["']?([\w-]+)/i.exec(type)?.[1] ?? /charset=["']?([\w-]+)/i.exec(new TextDecoder("latin1").decode(buf.slice(0, 4000)))?.[1];
    let text: string;
    try { text = new TextDecoder(named ?? "utf-8", { fatal: !named }).decode(buf); } catch { text = new TextDecoder("windows-1252").decode(buf); }
    return { status: r.status, text, url: r.url };
  } catch { return { status: 0, text: "" }; }
}
async function pool<T>(items: T[], n: number, f: (x: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await f(items[i++]); }));
}

const SEEN = CHECKS as Record<string, string>;
const lastSeen = (url: string, quote: string) => SEEN[`${url.replace(/^https:\/\//, "")}\n${quote}`] ?? today;
// a sentence the proof log saw only in a browser is judged by that day, never read as changed, and one the re-read's own
// reader found is judged by its day when this reader gets only a page drawn by script (src/qa/sweep.ts)
const byBrowser = browserSeen(PROOF_LOG as Parameters<typeof browserSeen>[0]);

if (all || arg("--sweep")) {
  const limit = num("--limit", 100000);
  // each proof against the page it was read from (PDFs are only checked to be there: their words aren't parsed here)
  // Every proof the library holds, not only the table in src/forms/proof.ts: a form's own proof (the ones written beside
  // the form, and an entity filing's fee line), and every other fact with a source (how long it takes, an expedite
  // tier, a report and its fee, who may be the agent). Until 2026-12-01 only the table was swept, so a fee proved on
  // a fee schedule was compared with whatever amounts the form's own page happened to show.
  const seen = new Set<string>();
  const once = (x: Proofed) => { const k = `${x.url}\n${x.quote}`; if (seen.has(k) || !/^https?:\/\//.test(x.url)) return false; seen.add(k); return true; };
  const proofs: Proofed[] = [
    ...Object.entries(PROOF).map(([id, p]) => ({ id, url: p.read, quote: p.quote, checked: p.checked })),
    ...FORMS.filter(f => f.proof).map(f => ({ id: f.id, url: f.proof!.read, quote: f.proof!.quote, checked: f.proof!.checked })),
    ...speedSources(FORMS).map(x => ({ id: x.id, url: x.read, quote: x.quote, checked: today })),
    // the work visa routes (src/visas/routes.ts): a threshold or fee that moved shows here the night it does
    // checked: the day the proof log last saw the sentence, so a page only a browser can read is flagged before it lapses
    ...VISA_SOURCES.map(x => ({ id: x.id, url: x.read, quote: x.quote, checked: lastSeen(x.read, x.quote) })),
    ...MAJOR_SOURCES.map(x => ({ id: x.id, url: x.read, quote: x.quote, checked: lastSeen(x.read, x.quote) })),
  ].filter(once).map(byBrowser).slice(0, limit);
  // Each form's own page with its published fee, when no quote already states that fee: a fee its own proof or its fee
  // source quotes ("$75;") is checked above, as words on the page they were read from.
  const quoted = (f: (typeof FORMS)[number]) => [f.proof?.quote, f.entity?.feeSource?.quote].some(q => q && new RegExp(`\\$\\s?${String(f.fee).replace(".", "\\.")}(?![\\d])`).test(q.replace(/,/g, "")));
  const fees: Proofed[] = FORMS.filter(f => f.fee != null && f.fee > 0 && /^https:\/\//.test(f.info) && (f.currency ?? "USD") === "USD" && !quoted(f)).map(f => ({ id: f.id, url: f.info, quote: "", checked: today, fee: f.fee, noted: !!f.feeNote || !!f.entity?.feeSource })).slice(0, limit);
  const cache = new Map<string, Promise<{ status: number; text: string; url?: string }>>();
  const get = (u: string, lang = "", fresh = false) => { const k = `${lang}\n${fresh}\n${u}`; if (!cache.has(k)) cache.set(k, page(fresh ? freshAddress(u) : u, lang || undefined)); return cache.get(k)!; };
  await pool([...proofs, ...fees], 6, async p => {
    const pg = await get(p.url);
    // a sentence the first read doesn't find is asked for in the page's own language, then in English, past the site's
    // cache when it has to be, before it is reported as changed (src/qa/language.ts): each reading fetched once per page
    const f = pg.text === "%PDF" ? sweepFinding({ ...p, quote: "" }, { status: pg.status, text: "pdf" }, today, GUARDRAIL.sweepStaleDays)
      : await sweepInLanguages(p, pg, (lang, fresh) => get(p.url, lang, fresh), today, GUARDRAIL.sweepStaleDays);
    if (f) findings.push(f);
  });
  console.log(`sweep: ${proofs.length} proofs and ${fees.length} fees read, ${findings.length} findings`);
}

if (all || arg("--mutate")) {
  let ran = 0;
  for (const d of ["gold", "heldout", "kinds", "furniture"]) {
    const dir = `scripts/eval/${d}`;
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter(x => x.endsWith(".json"))) {
      let j: { id?: string; input?: { what?: string; where?: string } };
      try { j = JSON.parse(readFileSync(`${dir}/${file}`, "utf8")); } catch { continue; }
      if (!j.input?.what || !j.input.where) continue;
      const r = checkFixture({ id: j.id ?? file, what: j.input.what, where: j.input.where });
      ran += r.ran; findings.push(...r.findings);
    }
  }
  console.log(`mutate: ${ran} mutations run`);
}

if (arg("--fix")) {
  // the safe class only, each into the registry file that holds the form
  const files = readdirSync("src/forms").filter(f => f.endsWith(".ts")).map(f => `src/forms/${f}`);
  let made = 0;
  for (const f of findings.filter(x => x.safe)) {
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      const out = applySafeFee(src, f.safe!.form, f.safe!.from, f.safe!.to);
      if (out) { writeFileSync(file, out); made++; console.log(`fix: ${f.safe!.form} fee ${f.safe!.from} to ${f.safe!.to} (${f.safe!.cite}) in ${file}`); break; }
    }
  }
  console.log(`fix: ${made} safe fixes written for review`);
}

writeFileSync("qa-findings.json", JSON.stringify({ date: today, findings }, null, 2) + "\n");
const by = (s: string) => findings.filter(f => f.severity === s).length;
console.log(`findings: ${by("high")} high, ${by("medium")} medium, ${by("low")} low`);
// what to fix, in the log itself: the artifact needs a sign-in, the log doesn't, and a red run nobody can read is a
// run nobody reads (39 nights, docs/LESSONS.md 2026-12-01)
for (const f of findings.filter(x => x.severity !== "low")) console.log(`${f.severity.toUpperCase()} ${f.kind} ${f.subject}: ${f.repro}`);
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (url && key && findings.length) {
  for (let i = 0; i < findings.length; i += 400) {
    const r = await fetch(`${url}/rest/v1/rpc/qa_report`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_findings: findings.slice(i, i + 400) }) });
    console.log(`triage queue: ${r.ok ? `${await r.text()} new` : `refused ${r.status}`}`);
  }
}
if (by("high")) process.exitCode = 1;
