// The live form bench: real agencies' public form pages (bench/forms.json), read and never typed into. For each page:
// did it open, does it stop for a person (a CAPTCHA, a sign-in, a code), how many boxes it shows, and which of a made-up
// business's approved values (bench/mock.json) Odelia's rules alone would put in each box, without a model (derive.ts
// readingsFor). The boxes no rule reads are listed: they are the queue the next held-out set is drawn from, so what the
// rules can't yet read on brand-new sites is found each night rather than on a customer's filing.
//
// Read-only, like probe.ts: each page opens in its own locked-down context (sandbox.ts), and nothing is typed, pressed,
// submitted or signed into. A page that asks to prove it's human is counted as walled and left as it is, and a page the
// site's robots.txt closes to robots is never opened at all (robotsAllows), the way America.gov is never read.
//
//   node --experimental-strip-types src/formbench.ts [--out dir]   read every page, write bench.json and bench.md
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { readingsFor, type Part } from "./derive.ts";
import { mustStop, type Control, type PageState } from "./guards.ts";
import { launchLocal, readPublic, type Launch } from "./probe.ts";
import type { Payload } from "./types.ts";

export type BenchForm = { url: string; country: string; agency: string; what: string; lang: string; verified: string };
export type BoxReading = { box: string; field: string; part: Part; value: string };
export type BenchPage = {
  url: string; country: string; agency: string; status: "read" | "stopped" | "error" | "skipped"; stop?: string; error?: string;
  boxes: number; read: number; ambiguous: number; readings: BoxReading[];
  /** What the page showed, so a page with no box can be told apart (a wall, a frame, a page drawn later): its title,
   *  first heading, how many frames it holds, and the start of its text. */
  look?: { title: string; heading: string; frames: number; text: string };
  unknown: { label: string; name: string; id: string; hint: string; type: string; options?: string[] }[];
};

const NOT_A_BOX = new Set(["hidden", "submit", "button", "reset", "image", "password", "file"]);
/** The boxes a person fills: not buttons, hidden fields, passwords (a sign-in) or uploads. */
export const boxesOf = (s: PageState): Control[] => s.controls.filter((c) => !NOT_A_BOX.has((c.type || "").toLowerCase()));

/** What the rules read on one page, for one approved payload. */
export function benchPage(form: BenchForm, s: PageState, p: Payload): BenchPage {
  const stop = mustStop(s, p);
  const boxes = boxesOf(s);
  const readings: BoxReading[] = [];
  const unknown: BenchPage["unknown"] = [];
  let read = 0, ambiguous = 0;
  for (const c of boxes) {
    const r = readingsFor(p, c, boxes, form.url);
    if (r.length) {
      read++;
      if (new Set(r.map((x) => x.value)).size > 1) ambiguous++;
      for (const x of r) readings.push({ box: [c.label, c.name, c.id].filter(Boolean).join(" ").slice(0, 120), ...x });
    } else {
      unknown.push({ label: c.label, name: c.name, id: c.id, hint: c.hint ?? "", type: c.type, ...(c.options ? { options: c.options.slice(0, 8) } : {}) });
    }
  }
  const look = { title: s.title.slice(0, 100), heading: (s.headings[0] ?? "").slice(0, 100), frames: s.frames.length, text: s.text.replace(/\s+/g, " ").slice(0, 200) };
  return { url: form.url, country: form.country, agency: form.agency, status: stop ? "stopped" : "read", ...(stop ? { stop: stop.reason } : {}), boxes: boxes.length, read, ambiguous, readings, unknown, look };
}

export type BenchTotals = { pages: number; opened: number; stopped: number; errors: number; skipped: number; boxes: number; read: number; ambiguous: number; countries: number };
export function totalsOf(pages: BenchPage[]): BenchTotals {
  const opened = pages.filter((x) => x.status === "read" || x.status === "stopped");
  return {
    pages: pages.length, opened: opened.length, stopped: pages.filter((x) => x.status === "stopped").length, errors: pages.filter((x) => x.status === "error").length,
    skipped: pages.filter((x) => x.status === "skipped").length,
    boxes: opened.reduce((n, x) => n + x.boxes, 0), read: opened.reduce((n, x) => n + x.read, 0), ambiguous: opened.reduce((n, x) => n + x.ambiguous, 0),
    countries: new Set(opened.map((x) => x.country)).size,
  };
}

/** The detail behind the summary, for the run's log: what the rules read in each box, the boxes they couldn't, and
 *  what a page with no box showed. Labels only: the made-up business's values are in bench/mock.json. */
export function detailOf(pages: BenchPage[]): string {
  const out: string[] = [];
  for (const x of pages) {
    if (x.status === "error" || x.status === "skipped") continue;
    out.push(`## ${x.country} ${x.agency}: ${x.boxes} boxes`);
    if (!x.boxes && x.look) out.push(`  no box. title "${x.look.title}", heading "${x.look.heading}", ${x.look.frames} frames, text "${x.look.text}"`);
    for (const r of x.readings) out.push(`  read  "${r.box}" <- ${r.field} (${r.part})`);
    for (const u of x.unknown) out.push(`  queue "${[u.label, u.name, u.id].filter(Boolean).join(" | ").slice(0, 100)}" ${u.type}${u.hint ? ` hint "${u.hint.slice(0, 60)}"` : ""}${u.options ? ` options ${u.options.slice(0, 5).join(" / ").slice(0, 100)}` : ""}`);
  }
  return out.join("\n");
}

/** The run's summary, for the workflow's page: the totals, then a line per page. */
export function markdownOf(pages: BenchPage[]): string {
  const t = totalsOf(pages);
  const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : "-");
  const rows = pages.map((x) => `| ${x.country} | ${x.agency.replace(/\|/g, "/")} | ${x.status === "error" ? `didn't open (${(x.error ?? "").replace(/\|/g, "/").slice(0, 60)})` : x.status === "skipped" ? "closed to robots, not opened" : x.status === "stopped" ? `stops for a person: ${x.stop}` : "read"} | ${x.boxes} | ${x.read} | ${x.ambiguous} |`);
  return [
    `**${t.opened} of ${t.pages} real agency pages opened** (${t.countries} countries), ${t.stopped} stopping for a person${t.skipped ? `, ${t.skipped} closed to robots and left unopened` : ""}. Of their ${t.boxes} boxes, the rules alone read ${t.read} (${pct(t.read, t.boxes)}) from the made-up business's values; ${t.ambiguous} of those fit more than one value, so the model still chooses. Read-only: nothing was typed, pressed or sent.`,
    "", "| Country | Agency | Page | Boxes | Read by rules | More than one fits |", "|---|---|---|---|---|---|", ...rows,
  ].join("\n");
}

/** Whether a site's robots.txt lets any robot ("*") read a path: the longest matching Allow or Disallow wins, an Allow
 * on a tie (RFC 9309). "*" in a rule matches anything and "$" ends it. An empty or missing file closes nothing. */
export function robotsAllows(txt: string, path: string): boolean {
  const rules: { allow: boolean; pat: string }[] = [];
  let agents: string[] = [], inRules = false, mine = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = m[2].trim();
    if (key === "user-agent") {
      if (inRules) { agents = []; inRules = false; }
      agents.push(val.toLowerCase());
      mine = agents.includes("*");
    } else if (key === "allow" || key === "disallow") {
      inRules = true;
      if (mine && val) rules.push({ allow: key === "allow", pat: val });
    }
  }
  let best: { allow: boolean; len: number } | null = null;
  for (const r of rules) {
    const end = r.pat.endsWith("$"), body = end ? r.pat.slice(0, -1) : r.pat;
    const re = new RegExp("^" + body.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + (end ? "$" : ""));
    if (!re.test(path)) continue;
    const len = r.pat.replace(/[*$]/g, "").length;
    if (!best || len > best.len || (len === best.len && r.allow)) best = { allow: r.allow, len };
  }
  return best ? best.allow : true;
}

/** The site's robots.txt, or "" when it has none or doesn't answer (which closes nothing). */
async function robotsOf(url: string): Promise<string> {
  try {
    const r = await fetch(new URL("/robots.txt", url), { redirect: "follow", signal: AbortSignal.timeout(15_000) });
    return r.ok ? await r.text() : "";
  } catch {
    return "";
  }
}

export async function runBench(forms: BenchForm[], p: Payload, launch: Launch = launchLocal): Promise<BenchPage[]> {
  const browser = await launch();
  const out: BenchPage[] = [];
  try {
    for (const form of forms) {
      const u = new URL(form.url);
      if (!robotsAllows(await robotsOf(form.url), u.pathname + u.search)) {
        out.push({ url: form.url, country: form.country, agency: form.agency, status: "skipped", boxes: 0, read: 0, ambiguous: 0, readings: [], unknown: [] });
        continue;
      }
      try {
        const st = await readPublic(browser, form.url, [new URL(form.url).hostname]);
        out.push(benchPage(form, st, p));
      } catch (e) {
        out.push({ url: form.url, country: form.country, agency: form.agency, status: "error", error: e instanceof Error ? e.message.split("\n")[0].slice(0, 200) : "error", boxes: 0, read: 0, ambiguous: 0, readings: [], unknown: [] });
      }
    }
  } finally {
    await browser.close().catch(() => undefined);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const at = process.argv.indexOf("--out");
  const dir = at > 0 ? process.argv[at + 1] : "bench-out";
  const forms: BenchForm[] = JSON.parse(readFileSync(new URL("../bench/forms.json", import.meta.url), "utf8")).forms;
  const mock: Payload = JSON.parse(readFileSync(new URL("../bench/mock.json", import.meta.url), "utf8"));
  const pages = await runBench(forms, mock);
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/bench.json`, JSON.stringify({ when: new Date().toISOString(), totals: totalsOf(pages), pages }, null, 2));
  writeFileSync(`${dir}/bench.md`, markdownOf(pages) + "\n");
  console.log(markdownOf(pages));
  console.log("\n" + detailOf(pages));
}
