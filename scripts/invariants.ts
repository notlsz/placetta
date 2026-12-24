/* Implicit invariants, checked over their whole finite domain: every tool Odelia has, every role, every taint state and
 * every run budget. Each one either holds for every case (a proof by exhaustion over that domain) or prints its
 * counterexamples. Over infinite domains (amounts) the boundaries are checked exactly and a random search runs around
 * them. npm run test:invariants. */
import { readFileSync } from "node:fs";
import { AMOUNT_CAP, READS_UNLESS, ROLE_SCOPES, RUN_AMOUNT_CAP, RUN_BUDGET, TOOL_SCOPES, decideCall, newRunPolicy, roleMay, scopeOf, type Role, type RunPolicy, type Scope } from "../src/security/policy";
import { READ_ONLY } from "../src/live";
import { ACTIONS } from "../src/autonomy";
import { LOAD_TOOLS } from "../src/toolIntent";
import { MAJOR_SOURCES } from "../src/licenses/major";
import { VISA_SOURCES } from "../src/visas/routes";
import { proofCurrent } from "../src/plan/ask";
import { FORMS, formsFor, placesOf } from "../src/forms/registry";
import { CITIES, COUNTRIES } from "../src/forms/world";
import { VISAS } from "../src/visas/routes";
import { WORLD_COUNTRIES as ALL_COUNTRIES } from "../src/visas/countries";

const src = (p: string) => readFileSync(p, "utf8");   // run from the repo root
/** Odelia's tools, as live.ts and her memory declare them (the model sees exactly these names). */
const TOOLS = [...new Set([...["src/live.ts", "src/odeliaMemory/context.ts", "src/webTools.ts"].flatMap(f => [...src(f).matchAll(/^\s{4,8}name: "([a-z_]+)",$/gm)].map(m => m[1])), LOAD_TOOLS])];
const ROLES = Object.keys(ROLE_SCOPES) as Role[];
const SIDE: Scope[] = ["pay", "file", "delete", "settings", "app_write"];
let failed = 0, cases = 0;
function holds(name: string, domain: number, bad: string[]) {
  cases += domain;
  if (bad.length) { failed++; console.log(`FAIL  ${name}\n      ${bad.length} of ${domain} cases: ${bad.slice(0, 8).join("; ")}`); }
  else console.log(`ok    ${name} (all ${domain} cases)`);
}
const policy = (role: Role, o: Partial<RunPolicy> = {}): RunPolicy => ({ ...newRunPolicy({ id: "u1", role }, { ws: "w1" }), ...o });

if (TOOLS.length < 40) { console.log(`FAIL  found only ${TOOLS.length} tools in src/live.ts: the pattern no longer matches`); process.exit(1); }

holds("every tool Odelia has declares a permission scope", TOOLS.length, TOOLS.filter(t => !scopeOf(t)));
holds("every declared scope belongs to a tool Odelia has (no stale grants)", Object.keys(TOOL_SCOPES).length,
  Object.keys(TOOL_SCOPES).filter(t => !TOOLS.includes(t) && !["web_search", "web_fetch"].includes(t)));
holds("a tool marked read-only never has a scope that changes anything", READ_ONLY.size,
  [...READ_ONLY].filter(t => !["read", "plan", "app_read"].includes(scopeOf(t) ?? "")).map(t => `${t}: ${scopeOf(t)}`));
holds("every tool an owner can allow or block in Settings exists", Object.values(ACTIONS).flatMap(a => a.tools).length,
  Object.values(ACTIONS).flatMap(a => a.tools).filter(t => !TOOLS.includes(t)));
for (const [file, re] of [["src/replay.ts", /^ {2}([a-z_]+): B\(/gm], ["src/serverRun.ts", /^ {2}([a-z_]+): "[A-Z]/gm]] as const) {
  const names = [...src(file).matchAll(re)].map(m => m[1]);
  holds(`every tool ${file} names exists`, names.length, names.filter(t => !TOOLS.includes(t) && !["web_search", "web_fetch"].includes(t)));
}

// Dec 4: a tool that reads unless the call asks it to change something (plan_stores' add, check_stores' plan, a save)
// is read without the flag and its declared scope with it, never read when it changes something
holds("a call that adds, plans or saves takes its tool's scope, and only one that does none of them reads", Object.keys(READS_UNLESS).length,
  Object.entries(READS_UNLESS).flatMap(([t, flags]) => [
    ...(scopeOf(t, false, {}) === "read" ? [] : [`${t} without a flag: ${scopeOf(t, false, {})}`]),
    ...flags.filter(k => scopeOf(t, false, { [k]: true }) !== TOOL_SCOPES[t] || TOOL_SCOPES[t] === "read").map(k => `${t} with ${k}: ${scopeOf(t, false, { [k]: true })}`),
  ]));

// decideCall over every tool x role x taint x budget state, and each flag that turns a reading call into a change
{
  const bad: string[] = []; let n = 0;
  const inputsFor = (t: string): Record<string, unknown>[] => [{}, ...(READS_UNLESS[t] ?? []).map(k => ({ [k]: true }))];
  for (const tool of TOOLS) for (const role of ROLES) for (const taint of ["none", "flagged", "quarantined"] as const) for (const full of [false, true]) for (const input of inputsFor(tool)) {
    const s = scopeOf(tool, false, input); if (!s) continue;
    const used: Partial<Record<Scope, number>> = full ? { [s]: RUN_BUDGET[s] ?? 0 } : {};
    const d = decideCall(policy(role, { taint, used } as Partial<RunPolicy>), tool, s === "pay" ? { amount: 10, ...input } : input);
    n++;
    if (d.allow && !roleMay(role, s)) bad.push(`${role} ran ${tool} (${s})`);
    if (d.allow && taint !== "none" && SIDE.includes(s)) bad.push(`${tool} (${s}) ran in a ${taint} run as ${role}`);
    if (d.allow && full && RUN_BUDGET[s] !== undefined) bad.push(`${tool} ran past the ${s} budget as ${role}`);
    if (d.allow && role === "viewer" && s !== "read" && s !== "app_read") bad.push(`viewer ran ${tool} (${s})`);
  }
  holds("no call runs without its role's permission, past its budget, or with side effects after injected content", n, bad);
}

// every sentence the licence and visa libraries hold is stated today: one the re-read can't vouch for is silently left
// out of every answer, which looks like a gap in the law rather than a gap in Placetta
{
  const today = new Date().toISOString().slice(0, 10), all = [...MAJOR_SOURCES, ...VISA_SOURCES];
  // a warning, not a failure: a lapsed page must not hold back an unrelated deploy (the nightly sweep asks for it first)
  const lapsed = all.filter(x => !proofCurrent({ read: x.read, quote: x.quote }, today)).map(x => x.id);
  cases += all.length;
  console.log(lapsed.length ? `WARN  ${lapsed.length} library sentences are past their re-read and not stated: ${lapsed.join("; ")}` : `ok    every sentence in the licence and visa libraries is current today (all ${all.length} cases)`);
}

// Dec 1: one failed download turned CI red and held back the server. Every download the end-to-end setup makes retries.
{
  const calls = [...src("scripts/e2e/infra.ts").matchAll(/run\("curl", \[([^\]]*)\]/g)].map(m => m[1]).filter(a => /"-o"|"-O"/.test(a));
  holds("every download the end-to-end setup makes retries on any error", calls.length, calls.filter(a => !/"--retry"/.test(a) || !/"--retry-all-errors"/.test(a)).map(a => a.slice(0, 80)));
}

// Dec 3: the server copy stopped being committed, and the two-account job, which loads every server function, had no
// build step: CI went red. Every job that runs the server functions or loads them builds the server copy first.
{
  const jobs = src(".github/workflows/ci.yml").split(/\n  (?=[a-z][\w-]*:\n)/).slice(1);
  const loads = jobs.filter(j => /deno (test|check|run)[^\n]*(supabase\/functions|scripts\/(tenancy|e2e))|for f in supabase\/functions/.test(j));
  holds("every CI job that runs the server functions builds their server copy first", loads.length,
    loads.filter(j => { const b = j.indexOf("npm run build:agent"), d = j.search(/deno (test|check|run)|for f in supabase\/functions/); return b < 0 || b > d; }).map(j => j.split(":")[0]));
}
// A run of CI on main is what triggers the server deploy: cancelling it for a newer push skips a release (2026-12-02).
{
  const ci = src(".github/workflows/ci.yml"), deploy = src(".github/workflows/deploy-functions.yml");
  const rule = /\ncancel-in-progress:|\n  cancel-in-progress: ([^\n]+)/.exec(ci)?.[1] ?? "";
  holds("CI never cancels a run on the branch that deploys", 1,
    /workflow_run/.test(deploy) && /github\.ref != 'refs\/heads\/main'/.test(rule) ? [] : [`cancel-in-progress: ${rule || "(not set per branch)"}`]);
}

// payments: exact boundaries, then a random search around them
{
  const owner = () => policy("owner");
  const pay = TOOLS.find(t => scopeOf(t) === "pay")!;
  const amounts = [-1, 0, 0.001, 1, AMOUNT_CAP - 0.01, AMOUNT_CAP, AMOUNT_CAP + 0.01, Infinity, NaN, ...Array.from({ length: 4000 }, () => Math.round(Math.random() * AMOUNT_CAP * 2 * 100) / 100)];
  const bad = amounts.filter(a => { const d = decideCall(owner(), pay, { amount: a }); return d.allow !== (a > 0 && Number.isFinite(a) && a <= AMOUNT_CAP); }).map(a => `$${a}`);
  holds(`${pay}: a purchase runs exactly when 0 < amount <= $${AMOUNT_CAP}`, amounts.length, bad);
  const spent = [0, RUN_AMOUNT_CAP - 10, RUN_AMOUNT_CAP - 9.99, RUN_AMOUNT_CAP, ...Array.from({ length: 2000 }, () => Math.round(Math.random() * RUN_AMOUNT_CAP * 100) / 100)];
  const bad2 = spent.filter(sp => { const d = decideCall(policy("owner", { spent: sp } as Partial<RunPolicy>), pay, { amount: 10 }); return d.allow !== (sp + 10 <= RUN_AMOUNT_CAP); }).map(sp => `spent $${sp}`);
  holds(`${pay}: a run's purchases never pass $${RUN_AMOUNT_CAP}`, spent.length, bad2);
}


/* ---- The library itself (2026-12-03). Each of these was assumed and never written down; each is now checked over
   every form, every city and every visa route. Two were false when first run: three proofs ran to 25, 26 and 27
   words while the site says "under 25", and two filing addresses were http where the agency serves https. ---- */
{
  const words = (q: string) => q.trim().split(/\s+/).length, latin = (q: string) => !/[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(q);
  const today = new Date().toISOString().slice(0, 10), proved = FORMS.filter(f => f.proof);
  const ids = FORMS.map(f => f.id);
  holds("every form has its own id", ids.length, ids.filter((x, i) => ids.indexOf(x) !== i));
  holds("every form has a title and an agency in both languages", FORMS.length, FORMS.filter(f => !f.title.en || !f.title.zh || !f.agency.en || !f.agency.zh).map(f => f.id));
  // Los Angeles County's public health site answers on http only (https sends the reader back to http): the one host excused
  const HTTP_ONLY = /^http:\/\/publichealth\.lacounty\.gov\//;
  holds("every filing address and every source is https, unless the agency serves none", FORMS.length, FORMS.filter(f => (!/^https:\/\//.test(f.url) && !HTTP_ONLY.test(f.url)) || (f.proof && !/^https:\/\//.test(f.proof.read))).map(f => f.id));
  holds("a proof in a language written in words is under 25 of them, as the site says", proved.filter(f => latin(f.proof!.quote)).length, proved.filter(f => latin(f.proof!.quote) && words(f.proof!.quote) >= 25).map(f => `${f.id} (${words(f.proof!.quote)})`));
  // found 2026-12-03: two city building permits quoted Los Angeles County's page and linked the city's own
  holds("a form cites the page its sentence was read on", proved.length, proved.filter(f => f.info && f.info !== f.proof!.read).map(f => f.id));
  holds("a fee is unknown (null) or zero or more", FORMS.length, FORMS.filter(f => f.fee !== null && !(typeof f.fee === "number" && f.fee >= 0)).map(f => f.id));
  holds("every proof was read on a real day, none in the future", proved.length, proved.filter(f => !/^\d{4}-\d\d-\d\d$/.test(f.proof!.checked ?? "") || f.proof!.checked! > today).map(f => `${f.id} ${f.proof!.checked}`));
  holds("every city belongs to a country the library names", CITIES.length, CITIES.filter(c => !COUNTRIES.some(k => k.code === c.country)).map(c => c.en));
  const codes = CITIES.map(c => c.code);
  holds("every city has its own code", codes.length, codes.filter((x, i) => codes.indexOf(x) !== i));
  const addr = (c: typeof CITIES[number]) => c.country === "US" ? `${c.en.replace(/,.*$/, "")}, ${c.state}` : `${c.en}, ${COUNTRIES.find(k => k.code === c.country)!.en}`;
  holds("a city's name and country lead to that city", CITIES.length, CITIES.filter(c => !placesOf(addr(c)).includes(c.code)).map(c => c.en));
  // Illinois and Israel are both "IL", California and Canada both "CA": the codes collide and the plans must not
  const NEEDS = { food: true, employees: true, buildout: true, signage: true, newEntity: true, alcohol: true };
  holds("no city's plan holds a form priced in another country's currency", CITIES.length, CITIES.filter(c => {
    const want = c.country === "US" ? "USD" : COUNTRIES.find(k => k.code === c.country)!.currency;
    return formsFor({ segment: "restaurant", where: addr(c), needs: NEEDS }).some(f => (f.currency ?? "USD") !== want && !(c.country !== "US" && f.currency === "EUR"));
  }).map(c => c.en));
  // one name, two cities: 奥克兰 is both Auckland and Oakland, and reads as Auckland. Known; a second pair fails here.
  const names = new Map<string, Set<string>>();
  for (const c of CITIES) for (const n of [c.en, c.zh, ...c.aliases]) names.set(n.toLowerCase(), (names.get(n.toLowerCase()) ?? new Set()).add(c.code));
  holds("no two cities answer to one name, but for 奥克兰", names.size, [...names].filter(([n, v]) => v.size > 1 && n !== "奥克兰").map(([n, v]) => `${n}: ${[...v].join("/")}`));
  holds("every visa route is for a country a person can name", VISAS.length, VISAS.filter(v => v.country !== "EU" && !ALL_COUNTRIES.some(c => c.code === v.country)).map(v => `${v.id} ${v.country}`));
  const vids = VISAS.map(v => v.id);
  holds("a route open only to some people names them, and is never also closed to them", VISAS.length, VISAS.filter(v => (v.only && !v.only.nationals.length) || (v.only && v.notFor && v.only.nationals.some(n => v.notFor!.includes(n)))).map(v => v.id).concat(vids.filter((x, i) => vids.indexOf(x) !== i)));
}

// Dec 4: src/storeAgent.ts imported "./standing" beside src/Standing.tsx, and esbuild (the server copy and every test)
// matches a name case-blind: it took "standing.tsx" to exist and failed to read it, while vite built fine. Two files
// whose names differ only in case are both kept, so every import of either one names its extension.
{
  const { readdirSync, statSync } = await import("node:fs");
  const walk = (d: string): string[] => readdirSync(d).flatMap(n => { const p = `${d}/${n}`; return statSync(p).isDirectory() ? (n === "node_modules" ? [] : walk(p)) : /\.(ts|tsx)$/.test(n) ? [p] : []; });
  const files = [...walk("src"), ...readdirSync("scripts").filter(n => /\.(ts|mts)$/.test(n)).map(n => `scripts/${n}`)];
  const bad: string[] = []; let n = 0;
  for (const f of files) {
    const dir = f.slice(0, f.lastIndexOf("/"));
    for (const m of src(f).matchAll(/\bfrom\s+["'](\.{1,2}\/[^"']+)["']/g)) {
      const spec = m[1]; if (/\.(ts|tsx|js|mjs|json|css)$/.test(spec)) continue;
      const full = `${dir}/${spec}`.split("/").reduce<string[]>((a, x) => (x === ".." ? a.slice(0, -1) : x === "." ? a : [...a, x]), []).join("/");
      const at = full.slice(0, full.lastIndexOf("/")), base = full.slice(full.lastIndexOf("/") + 1);
      let names: string[]; try { names = readdirSync(at); } catch { continue; }
      n++;
      // esbuild tries name.tsx before name.ts: when no name.tsx exists but one in another case does, it takes that one
      // for it and fails to read it, though name.ts is right there
      const twin = names.find(x => x !== `${base}.tsx` && x.toLowerCase() === `${base}.tsx`.toLowerCase());
      if (names.includes(`${base}.ts`) && !names.includes(`${base}.tsx`) && twin) bad.push(`${f}: "${spec}" beside ${twin}`);
    }
  }
  holds("an import of a file whose name differs from a sibling's only in case names its extension", n, bad);
}

// Dec 4: normalizeState keeps a list of a workspace's fields, and leads, corrections, trade and shareLearning weren't on
// it, so each vanished the next time the workspace loaded (and "Learn with other businesses" turned off read as on).
// Every field of the Workspace type, with a value, survives a save and a load: stripState, JSON, normalizeState. The
// fields come from the type itself (src/model.ts), so a new one is checked the day it's added.
{
  const { normalizeState, stripState } = await import("../src/core");
  const body = /export type Workspace = \{([\s\S]*?)\n\};/.exec(src("src/model.ts"))?.[1] ?? "";
  const typed = [...body.matchAll(/^\s{2}([a-zA-Z_]+)\??:\s*([^;\n]+)/gm)].filter(m => m[1] !== "audit");   // the audit trail has its own table
  const fields = typed.map(m => m[1]);
  // a true/false setting is probed with the value that isn't its default (Dec 16: improveOdelia, off unless turned on)
  const flag = new Set(typed.filter(m => m[2].trim() === "boolean").map(m => m[1]));
  const sample = (k: string): unknown => (k === "shareLearning" ? false : flag.has(k) ? true : k === "business" || k === "goal" ? { en: `x-${k}`, zh: `x-${k}` } : [{ id: `x-${k}` }]);
  const w = normalizeState("Probe", {}) as unknown as Record<string, unknown>;
  for (const k of fields) w[k] = sample(k);
  const back = normalizeState("Probe", JSON.parse(JSON.stringify(stripState(w as never)))) as unknown as Record<string, unknown>;
  const lost = fields.filter(k => JSON.stringify(back[k]) !== JSON.stringify(w[k]) && !(k === "apps" && Array.isArray(back[k])));
  holds("every field a workspace saves comes back when it loads", fields.length, lost);
}

console.log(`\ninvariants: ${failed ? `${failed} failed` : "all held"}, ${cases.toLocaleString("en-US")} cases`);
process.exit(failed ? 1 : 0);
