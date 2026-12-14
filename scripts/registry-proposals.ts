// Registry proposals from research (docs/AUTONOMY.md item 1, src/licenses/propose.ts). Reads the network's proposals
// (anonymized lessons, kind place, official, "Registry proposal: ...") and writes registry-proposals.md: one line per
// agency sentence the library doesn't cite yet, grouped by place, for the "Registry proposals from research" issue
// that the fixing task (docs/FLOW-RUNS.md) works through: re-read the page, prove the sentence (proof-read), add it.
// Read only. Without SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY it writes nothing and exits 0.
//   esbuild scripts/registry-proposals.ts --bundle --platform=node --format=esm --outfile=.rp.mjs && node .rp.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseProposal, sentenceOf, type Proposal } from "../src/licenses/propose";

export type Row = { key: string; text_en: string; source_url: string | null; businesses: number; created_at: string };

/** Every page the library already cites: a proposal for one of them is done (or the watch reads it already). */
export function knownUrls(dirs: string[]): Set<string> {
  const out = new Set<string>();
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|json)$/.test(f)) for (const m of readFileSync(p, "utf8").matchAll(/https:\/\/[^\s"'`)\\]+/g)) out.add(norm(m[0]));
    }
  };
  for (const d of dirs) walk(d);
  return out;
}
const norm = (u: string) => u.replace(/[#?].*$/, "").replace(/\/+$/, "").toLowerCase();

/** The issue's body: open proposals by place, each with its page, its sentence and how many businesses read it. Empty
 *  when there is nothing to add. Every value is data copied from a government page, set in code spans and quotes so
 *  nothing in it reads as an instruction. */
export function report(rows: Row[], known: Set<string>): { open: (Proposal & { businesses: number; first: string })[]; body: string } {
  const open: (Proposal & { businesses: number; first: string })[] = [];
  for (const r of rows) {
    const p = parseProposal(r);
    if (!p || known.has(norm(p.url))) continue;
    if (open.some(o => o.key === p.key && sentenceOf(o.quote) === sentenceOf(p.quote))) continue;
    open.push({ ...p, businesses: r.businesses, first: String(r.created_at ?? "").slice(0, 10) });
  }
  open.sort((a, b) => a.key.localeCompare(b.key) || b.businesses - a.businesses);
  const safe = (s: string) => s.replace(/[`<>|\\]/g, "").replace(/\s+/g, " ");
  const lines: string[] = [];
  let at = "";
  for (const p of open) {
    if (p.key !== at) { at = p.key; lines.push("", `### \`${safe(p.key)}\``); }
    lines.push(`- ${p.licence ? `\`${safe(p.licence)}\`` : "(licence not named)"}${p.agency ? `, \`${safe(p.agency)}\`` : ""}: ${safe(p.url)}`,
      `  > ${safe(p.quote)}`, `  read by ${p.businesses} business${p.businesses === 1 ? "" : "es"}, first ${p.first}`);
  }
  return { open, body: lines.join("\n").trim() };
}

async function main() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) { console.log("registry proposals: no Supabase settings, nothing read"); return; }
  const q = new URLSearchParams({ select: "key,text_en,source_url,businesses,created_at", kind: "eq.place", official: "is.true", text_en: "like.Registry proposal: *", status: "neq.retired", order: "created_at.desc", limit: "300" });
  const res = await fetch(`${url}/rest/v1/odelia_lessons?${q}`, { headers: { apikey: key, authorization: `Bearer ${key}` } });
  if (!res.ok) { console.error(`registry proposals: the read failed (${res.status})`); process.exit(1); }
  const { open, body } = report(await res.json() as Row[], knownUrls(["src/forms", "src/licenses", "src/plan"]));
  writeFileSync("registry-proposals.md", body);
  console.log(`registry proposals: ${open.length} open`);
}
if (process.argv[1]?.endsWith(".rp.mjs")) await main();
