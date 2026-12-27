// npm run forms:links [form ids…]: does every link a customer can press on a filing still open? Each form's own page and its
// PDF, asked for once, one at a time per site. Every Sunday night on GitHub's runner (.github/workflows/quality.yml), and by
// hand. -- --json writes forms-links.json.
//
// Until 2026-12-26 only the PDFs we fill were asked for (forms-fresh.mts). Eleven filings a specialist makes from the agency's
// page opened on a missing one: Illinois had put the year in its file's name, Maryland and West Virginia had moved their
// sites (docs/LESSONS.md). "Gone" is the agency's own 404 or 410, asked twice, or a PDF's address that answers with a page.
// A site that refuses an automated reader, or doesn't answer, is "unread": it says nothing about the link.
import { execFile } from "node:child_process";
import { writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { FORMS } from "../src/forms/registry.ts";

const run = promisify(execFile), only = process.argv.slice(2).filter(x => !x.startsWith("-")), out = process.argv.includes("--json");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
type Link = { url: string; pdf: boolean; ids: string[] };
const links = new Map<string, Link>();
for (const f of FORMS) { if (only.length && !only.includes(f.id)) continue; for (const [u, pdf] of [[f.url, false], [f.pdf, true]] as const) if (u && /^https?:/.test(u)) { const l = links.get(u) ?? { url: u, pdf: false, ids: [] }; l.pdf ||= pdf; if (!l.ids.includes(f.id)) l.ids.push(f.id); links.set(u, l); } }

/** 200 and what came, or why not. The first kilobytes are enough to tell a PDF from a page. */
async function ask(u: string): Promise<{ code: number; type: string; head: string }> {
  try {
    const { stdout } = await run("curl", ["-sL", "--compressed", "-m", "40", "--max-filesize", "40000000", "-A", UA, "-H", "accept-language: en-US,en;q=0.9", "-w", "\n%{http_code} %{url_effective} %{content_type}", u], { encoding: "latin1", maxBuffer: 60_000_000 });
    const i = stdout.lastIndexOf("\n"), [code, at, ...type] = stdout.slice(i + 1).split(" ");
    // sent to a page about robots (the FDA's does it with a 404): the site is refusing us, and says nothing of the link
    if (/abuse|apology|denied|captcha|challenge|robot/i.test(at) && !/abuse|apology|denied|captcha|challenge|robot/i.test(u)) return { code: 403, type: "", head: "" };
    return { code: +code, type: type.join(" "), head: stdout.slice(0, 1200) };
  } catch { return { code: 0, type: "", head: "" }; }
}
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const sites = new Map<string, Link[]>(); for (const l of links.values()) { const h = new URL(l.url).host; sites.set(h, [...(sites.get(h) ?? []), l]); }
const gone: { ids: string[]; url: string; why: string }[] = [], unread: string[] = []; let open = 0;
const queue = [...sites.values()].sort((a, b) => b.length - a.length);
await Promise.all(Array.from({ length: 24 }, async () => {
  for (let s = queue.shift(); s; s = queue.shift()) for (const l of s) {
    let r = await ask(l.url); if (r.code === 404 || r.code === 410) { await wait(4000); r = await ask(l.url); }
    if (r.code === 404 || r.code === 410) gone.push({ ids: l.ids, url: l.url, why: `the agency's site says ${r.code}` });
    else if (r.code >= 200 && r.code < 300) { if (l.pdf && !/%PDF/.test(r.head) && /html/i.test(r.type) && !/captcha|challenge|just a moment|access denied|request rejected/i.test(r.head)) gone.push({ ids: l.ids, url: l.url, why: "a web page answers where the PDF was" }); else open++; }
    else unread.push(l.url);
    await wait(700);
  }
}));
console.log(`${links.size} links on ${new Set([...links.values()].flatMap(l => l.ids)).size} filings: ${open} open, ${gone.length} gone, ${unread.length} on sites that don't answer an automated reader`);
for (const g of gone) console.log(`GONE ${g.ids.join(", ")}: ${g.why}\n     ${g.url}`);
if (out) writeFileSync("forms-links.json", JSON.stringify(gone, null, 1));
process.exit(gone.length ? 1 : 0);
