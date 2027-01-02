/* The edge case finder: every lesson in docs/LESSONS.md becomes a detector that looks for the same mistake everywhere
   it could happen, not only where it happened once. A bug found on one form is checked on all 1,104; a cron job that
   starved the database is checked against every migration; a build script that sorted files as text is checked
   against every build script.

   Each detector names its lesson, says what it found and, where the fix is mechanical, what to change. Errors fail CI
   (npm run test:edges); warnings go to the nightly report (.github/workflows/edges.yml), where Claude fixes them at the
   cause in a pull request a person reviews.

   Adding a lesson to docs/LESSONS.md? Add its detector here in the same commit: a lesson nothing checks is a mistake
   waiting to happen again. Run: npm run test:edges [-- --json out.json --md out.md] */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, relative, resolve } from "node:path";
import { FORMS, formById } from "../src/forms/registry";
import { LINES } from "../src/forms/lines";
import { labelStart, placeOnForm } from "../src/live";
import { prefill } from "../src/plan/prefill";
import { B } from "../src/model";
import ts from "typescript";
import { deadOverrides } from "./css-order.mjs";
import { deadRules, siteText } from "./dead-rules.mjs";
import { deadBoundaries } from "./dead-boundary.mjs";
import { asciiTails } from "./ascii-tail.mjs";
import { clashes } from "./class-clash.mjs";

type Level = "error" | "warn";
type Finding = { detector: string; lesson: string; level: Level; where: string; what: string; fix?: string };
const found: Finding[] = [];
const add = (detector: string, lesson: string, level: Level, where: string, what: string, fix?: string) => found.push({ detector, lesson, level, where, what, ...(fix ? { fix } : {}) });

const forms = (FORMS as { id: string; level: string; where: string; method: string; url?: string; agency: { en: string } }[]).map(f => ({ ...f, full: formById(f.id)! })).filter(f => f.full);
const lineOf = (off: { fields: { id: string; line: string; label: { en: string } }[] }, label: string) => {
  const k = label.toLowerCase().replace(/^line\s+/, "");
  // the same matching fill_fields uses: an id, the label, "line: label", or the start of one long label
  return off.fields.find(o => o.id === k || o.label.en.toLowerCase() === k || `${o.line}: ${o.label.en}`.toLowerCase() === k) ?? labelStart(off, k);
};

/* 1. Stray lines (LESSONS 2026-10-31 "a label that matched no line became a stray line"). For every line on every
      official form: Odelia's shortened label, and each half of a "phone / email" line, must land on a line the form
      prints or come back to her, never become a line the agency's form doesn't have. */
{
  const L = "2026-10-31: a label that matched no line became a stray line";
  let checked = 0;
  for (const f of forms) {
    const off = f.full; if (!off.fields?.length) continue;
    for (const o of off.fields) {
      const words = o.label.en.replace(/\(.*?\)/g, "").split(/\s+/).filter(Boolean);
      const tries: { label: string; value: string }[][] = [];
      if (words.length > 4) tries.push([{ label: words.slice(0, 3).join(" "), value: "x" }]);
      const halves = o.label.en.split(/\s+\/\s+/);
      if (halves.length === 2 && /phone/i.test(halves[0] + halves[1]) && /e-?mail/i.test(halves[0] + halves[1]))
        tries.push(halves.map((h, i) => ({ label: h.trim(), value: /e-?mail/i.test(h) ? "a@b.com" : "(917) 555-0142" })));
      for (const t of tries) {
        checked++;
        const r = placeOnForm(t.map(x => ({ id: "", label: B(x.label, x.label), value: x.value })) as never, off as never, []);
        const stray = r.fields.filter(x => !lineOf(off, x.label.en) && !off.fields.some(y => y.id === x.label.en));
        if (stray.length) add("stray-line", L, "error", f.id, `"${t.map(x => x.label).join('", "')}" would add ${stray.map(s => `"${s.label.en}"`).join(", ")}, a line ${f.id} doesn't print`, "placeOnForm in src/live.ts must place it or return it as not_on_this_form");
        if (halves.length === 2 && t.length === 2 && !r.fields.some(x => x.value.includes(" / ") || x.label.en.toLowerCase().endsWith(o.label.en.toLowerCase())))
          add("compound-line", L, "warn", f.id, `the halves of "${o.label.en}" didn't join on that line`, "check the twin-line order in fill_fields");
      }
    }
  }
  console.log(`stray-line: ${checked} shortened and split labels tried across ${forms.filter(f => f.full.fields?.length).length} forms`);
}

/* 2. A name line that also asks where (LESSONS 2026-10-31, Fremont's "Business name and business location (number,
      street ...)"): without the street, prefill leaves it for the owner, on every form. */
{
  const L = "2026-10-31: forms library, a name line that also asks for the street waits for it";
  let n = 0;
  for (const f of forms) {
    const lines = (f.full.fields ?? []).filter(o => /name/i.test(o.label.en) && /address|location|street/i.test(o.label.en.replace(/ at this location\b/i, "")));   // Arizona asks the name "at this location", not where
    if (!lines.length) continue;
    const app = { id: "a-" + f.id, official: f.id, name: B(f.id, f.id), agency: B("An agency", "机构"), source: { label: "agency.gov", url: "" }, fields: lines.map(o => ({ id: o.id, label: o.label, value: "" })), checklist: [], fees: [], status: "todo" };
    const out = prefill([app as never], { what: "milk tea shop", where: "San Jose, CA", legal: "Moonleaf Tea LLC" }).apps[0];
    for (const x of out.fields) { n++; if (x.value) add("name-without-street", L, "error", f.id, `"${x.label.en}" was filled with "${x.value}" before the owner gave a street address`, "src/plan/prefill.ts: a business-name line that also asks where takes both or waits"); }
  }
  console.log(`name-without-street: ${n} name-and-address lines checked`);
}

/* 3. Research that didn't reach the library (LESSONS 2026-10-31 "new research was silently overwritten"): a form the
      research mapped line by line must carry at least those lines. */
{
  const L = "2026-10-31: new research was silently overwritten by older batches";
  for (const [id, l] of Object.entries(LINES)) {
    const f = formById(id);
    if (!f && /duplicate/i.test(l.seen)) continue;   // a duplicate entry kept with its research, by design
    // the same research filed under an older id, with the form's own entry carrying it (sf-reg = sf-business-registration)
    if (!f && Object.entries(LINES).some(([k, x]) => k !== id && formById(k) && x.sources[0] === l.sources[0] && x.fields.length >= l.fields.length)) continue;
    if (!f) { add("research-orphan", L, "warn", id, "researched, but no form in the library has this id", "rename the research entry or add the form"); continue; }
    if (l.status === "mapped" && l.fields.length && (f.fields?.length ?? 0) < l.fields.length)
      add("research-lost", L, "error", id, `research mapped ${l.fields.length} lines, the library carries ${f.fields?.length ?? 0}`, "rerun python3 scripts/build-lines.py research/lines and check batch order");
  }
}

/* 4. How a form is filed, research against the library (the 2026-10-31 corrections: Arcadia online, Cupertino by
      email, Chicago's sanitation certificate by email). The research read the agency's own page; the library must agree. */
{
  const L = "2026-10-31: forms library corrections from the research";
  // the research names an email that isn't the filing route (checked 2026-10-31): each says why
  const NOT_THE_ROUTE: Record<string, string> = {
    "lac-plan-check": "the email asks for a SharePoint upload link; plans go through the upload",
    "tx-ap201": "only an owner without an SSN emails the paper AP-201; everyone else files online",
    "aus-co": "the email is for a CO that wasn't issued after the final inspection",
    "alh-building": "the email takes plan revisions only; applications go through the Permit Portal",
    "aus-food-plan-review": "the 2024 form printed an email the city's page no longer lists (destinations.ts, checked 2026-10-18)",
  };
  for (const f of forms) {
    const l = LINES[f.id]; if (!l || NOT_THE_ROUTE[f.id]) continue;
    const s = l.submit;
    if (s.email && !s.portal && ["online", "portal"].includes(f.method)) add("method-drift", L, "warn", f.id, `the agency takes it by email (${s.email}) but the library says ${f.method}`, `set method: "pdf_mail" and check supabase/functions/file/destinations.ts`);
    if (s.portal && f.method === "pdf_mail" && !s.email && !s.mail) add("method-drift", L, "warn", f.id, `the agency takes it in a portal (${s.portal}) but the library says pdf_mail`, `set method: "portal"`);
  }
}

/* 5. A link to another agency's page (Arcadia's and Alhambra's building permits pointed at LA County Public Health). */
{
  const L = "2026-10-31: forms library corrections from the research";
  for (const f of forms) {
    if (f.level !== "city" || !f.url) continue;
    let host = ""; try { host = new URL(f.url).hostname; } catch { add("bad-url", L, "error", f.id, `url isn't a URL: ${f.url}`); continue; }
    if (/county|publichealth\.lacounty/i.test(host) && !/county/i.test(f.agency.en)) add("other-agency-link", L, "warn", f.id, `a city form (${f.agency.en}) links to ${host}`, "link the city's own page");
  }
}

/* 5b. A link that belongs to another city (an edit that read entry boundaries wrong put Arcadia's building links on
       Alhambra's license, and Alhambra's on Torrance's, 2026-10-31): a city form whose link's host is the one most of
       another city's forms use. */
{
  const L = "2026-10-31: an edit put one city's links on another city's form";
  const hostOf = (u?: string) => { try { return u ? new URL(u).hostname.replace(/^www\./, "") : ""; } catch { return ""; } };
  const owner = new Map<string, Map<string, number>>();   // host -> where -> count
  // a host a state or national form also uses is a shared portal (France's service-public.fr, Italy's impresainungiorno)
  const shared = new Set(forms.filter(f => f.level !== "city").map(f => hostOf(f.url)).filter(Boolean));
  for (const f of forms) { if (f.level !== "city") continue; const h = hostOf(f.url); if (shared.has(h)) continue; if (!h || /\.(state|ca)\.gov$|county|ccc\.edu|tylerhost|accela|hdlgov|govaccess|civicplus|seamlessdocs|govpilot/.test(h)) continue; const m = owner.get(h) ?? new Map(); m.set(f.where, (m.get(f.where) ?? 0) + 1); owner.set(h, m); }
  for (const f of forms) {
    if (f.level !== "city") continue;
    if (shared.has(hostOf(f.url))) continue;
    const m = owner.get(hostOf(f.url)); if (!m || m.has(f.where) && m.size === 1) continue;
    const top = [...m.entries()].sort((a, b) => b[1] - a[1])[0];
    const country = (w: string) => w.split("-")[0];
    if (country(top[0]) === country(f.where) && top[0].includes("-") !== f.where.includes("-")) continue;   // a country's portal used by its own cities
    if (top[0] !== f.where && top[1] >= 1 && !m.has(f.where)) add("cross-city-link", L, "error", f.id, `links to ${hostOf(f.url)}, which the library uses for ${top[0]}, not ${f.where}`, "check the entry's url and info against its own city");
    else if (top[0] !== f.where && (m.get(f.where) ?? 0) < top[1]) add("cross-city-link", L, "warn", f.id, `links to ${hostOf(f.url)}, mostly used for ${top[0]}`, "check the entry's url");
  }
}

/* 6. Scheduled jobs (LESSONS 2026-10-31 "the free database ran out of CPU"): anything that runs more than hourly
      goes inside public.tick(), never its own pg_cron job. Replays every migration's schedule and unschedule. */
{
  const L = "2026-10-31: the free database ran out of CPU and every job failed for hours, silently";
  const dir = "supabase/migrations", live = new Map<string, { schedule: string; file: string }>();
  for (const file of readdirSync(dir).filter(x => x.endsWith(".sql")).sort()) {
    const sql = readFileSync(`${dir}/${file}`, "utf8");
    for (const m of sql.matchAll(/jobname\s+(?:=|in)\s*\(?([^);]+)\)?/gi)) for (const n of m[1].matchAll(/'([^']+)'/g)) if (/unschedule/i.test(sql)) live.delete(n[1]);
    for (const m of sql.matchAll(/cron\.unschedule\('([^']+)'\)/g)) live.delete(m[1]);
    for (const m of sql.matchAll(/cron\.schedule\(\s*'([^']+)'\s*,\s*'([^']+)'/g)) live.set(m[1], { schedule: m[2], file });
  }
  for (const [name, j] of live) {
    const minute = j.schedule.trim().split(/\s+/)[0];
    const every = minute === "*" ? 1 : /^\*\/(\d+)$/.test(minute) ? Number(minute.slice(2)) : minute.includes(",") ? 60 / minute.split(",").length : 60;
    if (every < 60 && name !== "placetta-tick") add("sub-hourly-cron", L, "error", `${name} (${j.file})`, `runs every ${every} minute(s) as its own pg_cron job`, "move it into public.tick() and unschedule it");
  }
  console.log(`sub-hourly-cron: ${live.size} scheduled jobs replayed from migrations`);
}

/* 7. Build scripts that read numbered files in text order (b10 before b2), the cause of the overwritten research. */
{
  const L = "2026-10-31: new research was silently overwritten by older batches";
  for (const file of readdirSync("scripts").filter(x => /\.(py|mjs|mts|ts)$/.test(x) && x !== "edge-finder.ts")) {
    const src = readFileSync(`scripts/${file}`, "utf8");
    if (/sorted\(glob\.glob\([^)]*\b[a-z]\*\.json[^)]*\)\)(?!\s*,\s*key)/.test(src) || /readdirSync\([^)]*\)[^;\n]*\.sort\(\)[^;\n]*\bb\d|\/b\\d\+/.test(src))
      add("text-sorted-batches", L, "error", `scripts/${file}`, "reads numbered batch files sorted as text, so b10 comes before b2", "sort by the batch number");
  }
}

/* 8. Dates people read (the Updates tab showed 2026-11-14): a date put straight into a user-facing sentence is the ISO
      form; it goes through fmtDay. An error since 2026-12-04: as a warning it let "Renews 2026-12-23." ship on the
      renewal pick, because a passing run hid it. */
{
  const L = "2026-10-31: UI, Updates showed raw ISO dates";
  for (const file of readdirSync("src").filter(x => /\.(ts|tsx)$/.test(x))) {
    const src = readFileSync(`src/${file}`, "utf8").split("\n");
    src.forEach((line, i) => {
      if (/\bB\(`[^`]*\$\{[a-z.]*\.date\}[^`]*`/.test(line) && !/fmtDay|prompt|ask:|in: |`(Start|Get this|Remind|Ask|This is overdue)/.test(line))
        add("iso-date-shown", L, "error", `src/${file}:${i + 1}`, "a date goes into a sentence people read without fmtDay", "wrap it in fmtDay(date, lang, true)");
    });
  }
}

/* 9. Flags that never reach the program (2026-10-31: the nightly finder's --json/--md went after the script's own
      "exit $s", so no report was written): a workflow or script passing "npm run X -- flags" to a script that runs
      several commands. */
{
  const L = "2026-10-31: the edge case finder, and a lesson nothing checks";
  const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts as Record<string, string>;
  const files = [...readdirSync(".github/workflows").map(f => `.github/workflows/${f}`), ...readdirSync("scripts").filter(f => /\.(sh|mjs|ts|mts)$/.test(f) && f !== "edge-finder.ts").map(f => `scripts/${f}`)];
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/npm run(?: -s)? ([\w:-]+) -- /g)) {
      const cmd = scripts[m[1]] ?? "";
      // flags land on the last command: fine when that is the program itself (cleanup moved to a trap), lost after "exit $s"
      const last = cmd.split(/;|&&/).pop()!.trim();
      if (/;|&&/.test(cmd) && !/^(NODE_\w+=\S+\s+)*(node|deno|python3?|npx)\b/.test(last)) add("lost-flags", L, "error", file, `"npm run ${m[1]} -- ..." appends the flags after "${cmd.slice(-40)}", not to the program`, "run the program directly, or pass \"$@\" in the script");
    }
  }
}

/* 10. A media query's rule written before its base rule (LESSONS 2026-11-01 "a desktop rule that lost to the base rule
      written after it"). In every stylesheet: a declaration inside a width or height query whose selector sets the
      same property again later in the file, outside any query, never applies. */
{
  const L = "2026-11-01: a desktop rule that lost to the base rule written after it";
  const sheets = ["site/landing.css", "scripts/guides.css", ...readdirSync("src").filter(f => f.endsWith(".css")).map(f => `src/${f}`), ...readdirSync("site").filter(f => f.endsWith(".css") && f !== "landing.css").map(f => `site/${f}`)];
  for (const file of sheets) for (const d of deadOverrides(readFileSync(file, "utf8")).dead as { sel: string; prop: string; val: string; media: string; line: number }[])
    add("override-before-base", L, "error", `${file}:${d.line}`, `${d.sel}{${d.prop}:${d.val}} in ${d.media} never applies: the same selector sets ${d.prop} later, outside any query`, "move the query's rule after the base rule, or delete it (node scripts/css-order.mjs)");
}

/* 10b. A rule for something no page has any more (LESSONS 2026-12-26 "four first screens' rules were sent with the fifth").
       The landing's sheet: every class and id a selector asks for is named by a page, a script, the data they draw from, or
       what builds them. */
{
  const L = "2026-12-26: four first screens' rules were sent with the fifth", dead = deadRules(readFileSync("site/landing.css", "utf8"), siteText()) as { sel: string; name: string; line: number }[];
  for (const d of dead) add("dead-rule", L, "error", `site/landing.css:${d.line}`, `${d.sel} asks for "${d.name}", which no page and no script has`, "take the rule out along with what it drew; a name a script builds from two halves goes in BUILT (scripts/dead-rules.mjs)");
  console.log(`dead-rule: ${dead.length} rules of site/landing.css for things no page has`);
}

/* 11. Two functions with one name in one scope (LESSONS 2026-11-01 "two functions named sendLead"). In every script the
       site serves as written: the second declaration silently replaces the first. Read with a parser, so two closures
       may each have their own frame() or paint(). */
{
  const L = "2026-11-01: two functions named sendLead, so every plan request went out twice";
  const scripts = ["scripts/guides.js", ...readdirSync("site").filter(f => f.endsWith(".js") && !/^(beam|stores-check)\.js$/.test(f)).map(f => `site/${f}`), ...readdirSync("site/help").filter(f => f.endsWith(".js")).map(f => `site/help/${f}`)];
  for (const file of scripts) {
    const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const scope = (block: ts.Node) => {
      const seen = new Map<string, number[]>();
      const each = (n: ts.Node) => {
        if (ts.isFunctionDeclaration(n) && n.name) seen.set(n.name.text, [...(seen.get(n.name.text) ?? []), sf.getLineAndCharacterOfPosition(n.getStart()).line + 1]);
        if (ts.isFunctionLike(n) && (n as ts.FunctionLikeDeclaration).body) { scope((n as ts.FunctionLikeDeclaration).body!); return; }
        ts.forEachChild(n, each);
      };
      ts.forEachChild(block, each);
      for (const [name, lines] of seen) if (lines.length > 1) add("twin-function", L, "error", `${file}:${lines.join(",")}`, `function ${name} is declared ${lines.length} times in one scope; the last one replaces the others`, "keep one, and delete the older version in the same edit");
    };
    scope(sf);
  }
}

/* 12. Two migrations with one version (LESSONS 2026-12-04 "two sessions' migrations took the same version"): the
      deploy's scripts/apply-migrations.mjs refuses to run, so every function deploy after it would stop, while CI's
      own database applies both happily. Each version in supabase/migrations is used once. */
{
  const L = "2026-12-04: two sessions' migrations took the same version, which the deploy refuses";
  // the deploy reads only the versions after its baseline (the older ones were applied by hand): the same rule here
  const base = /const BASELINE = "(\d{14})"/.exec(readFileSync("scripts/apply-migrations.mjs", "utf8"))?.[1] ?? "0";
  const by = new Map<string, string[]>();
  for (const file of readdirSync("supabase/migrations").filter(x => /^\d{14}_.+\.sql$/.test(x) && x.slice(0, 14) > base)) by.set(file.slice(0, 14), [...(by.get(file.slice(0, 14)) ?? []), file]);
  for (const [v, files] of by) if (files.length > 1) add("migration-version", L, "error", files.join(", "), `${files.length} migrations share version ${v}: the deploy stops on it`, "give the newer one the next free version");
  console.log(`migration-version: ${by.size} versions after ${base}, each used once unless reported`);
}

/* 13. An import a server function's deploy can't resolve (LESSONS 2026-12-04 "a server function imported the app's
      code without file extensions, and every deploy stopped"). Supabase's bundler resolves only a specifier with its
      extension; Deno here and CI's deno check resolve "../visas/countries" anyway. From each function's index.ts,
      every relative import it reaches, in its own folder, _shared or src/, names its file. */
{
  const L = "2026-12-04: a server function imported the app's code without file extensions, and every deploy stopped";
  const seen = new Set<string>(), bad: string[] = [];
  // type-only imports are erased before bundling, so they don't count
  const IMPORT = /(?:^|\n)\s*(?:import|export)\s(?!type\s)[^"'`;]*?from\s*["']([^"']+)["']|(?:^|\n)\s*import\s*["']([^"']+)["']/g;
  const walk = (file: string) => {
    if (seen.has(file)) return; seen.add(file);
    let src = ""; try { src = readFileSync(file, "utf8"); } catch { return; }
    for (const m of src.matchAll(IMPORT)) {
      const spec = m[1] ?? m[2];
      if (!spec || !spec.startsWith(".")) continue;
      const target = file.replace(/[^/]+$/, "") + spec;
      const norm = target.split("/").reduce<string[]>((a, p) => (p === ".." ? a.slice(0, -1) : p === "." ? a : [...a, p]), []).join("/");
      if (!/\.(ts|tsx|js|mjs|json)$/.test(spec)) { bad.push(`${file}: "${spec}"`); continue; }
      if (/\.(ts|tsx|js|mjs)$/.test(norm)) walk(norm);
    }
  };
  for (const dir of readdirSync("supabase/functions", { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith("_"))) walk(`supabase/functions/${dir.name}/index.ts`);
  for (const b of bad) add("deploy-import", L, "error", b.split(":")[0], `imports ${b.split(": ")[1]} without its file extension: Supabase's bundler can't find it and the whole deploy stops`, "name the file: add .ts (or .js)");
  console.log(`deploy-import: ${seen.size} files reached from the server functions, every relative import named unless reported`);
}

/* 14. "Copied" said without the copy (LESSONS 2026-12-06 "the app said a link was copied when the phone refused the
      copy"): a clipboard write whose failure is swallowed (.catch(() => undefined), or a try holding the write alone),
      followed in the same block by words that say it was copied. An iPhone refuses a write that starts after a network
      wait, so those words were false there. Say it in the write's success, or use copyText (src/clipboard.ts), which
      answers whether it copied. */
{
  const L = "2026-12-06: the app said a link was copied when the phone refused the copy";
  const SAID = /\bcopied\b|已复制/i;
  const list = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? list(`${dir}/${d.name}`) : /\.(ts|tsx)$/.test(d.name) ? [`${dir}/${d.name}`] : []);
  let writes = 0;
  for (const file of list("src")) {
    const text = readFileSync(file, "utf8");
    if (!text.includes("clipboard")) continue;
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const says = (n: ts.Node): boolean => {
      if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) && SAID.test(n.text)) return true;
      return !!ts.forEachChild(n, m => says(m) || undefined);
    };
    const visit = (n: ts.Node) => {
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && /^(writeText|write)$/.test(n.expression.name.text) && /clipboard/.test(n.expression.expression.getText(sf))) {
        writes++;
        // the statement that holds the write, and whether its failure is swallowed there
        let st: ts.Node = n;
        while (st.parent && !ts.isBlock(st.parent) && !ts.isSourceFile(st.parent)) st = st.parent;
        let swallowed = /\.catch\(\s*\(\)\s*=>\s*(undefined|null|void 0|\{\s*\})\s*\)/.test(st.getText(sf)), after: ts.Node = st;
        // try { the write alone } catch { }: what follows the try is said whether it copied or not
        const blk = st.parent, tr = blk?.parent;
        if (blk && ts.isBlock(blk) && tr && ts.isTryStatement(tr) && tr.tryBlock === blk && blk.statements.length === 1 && tr.catchClause && !/\bthrow\b/.test(tr.catchClause.getText(sf))) { swallowed = true; after = tr; }
        const home = after.parent;
        if (swallowed && home && (ts.isBlock(home) || ts.isSourceFile(home))) {
          const sibs = [...home.statements], i = sibs.indexOf(after as ts.Statement);
          const next = sibs.slice(i + 1, i + 7).find(says);
          if (next) add("copied-unchecked", L, "error", `${file}:${sf.getLineAndCharacterOfPosition(next.getStart(sf)).line + 1}`, "says it was copied after a clipboard write whose failure was swallowed: an iPhone refuses a write after a network wait, and the words are false there", "use copyText from src/clipboard.ts and say it only when it answers true");
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  console.log(`copied-unchecked: ${writes} clipboard writes, none followed by a "copied" it didn't wait for unless reported`);
}

/* 15. An effect that moves focus and runs again with a callback (LESSONS 2026-12-06 "a dialog took focus back on every
      key typed into it"): useEffect(() => { box.focus() ... }, [onClose]) runs again whenever a parent passes a new
      function, which is every render, and takes focus from the field being typed in. A window's focus is set up once,
      when it opens (useLayer, src/useLayer.ts). */
{
  const L = "2026-12-06: a dialog took focus back on every key typed into it";
  const list = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? list(`${dir}/${d.name}`) : /\.tsx?$/.test(d.name) ? [`${dir}/${d.name}`] : []);
  const fnLike = (n: ts.Node) => ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n);
  let effects = 0;
  for (const file of list("src")) {
    const text = readFileSync(file, "utf8");
    if (!text.includes(".focus(")) continue;
    const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (n: ts.Node) => {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && /^use(Layout)?Effect$/.test(n.expression.text) && n.arguments.length === 2 && fnLike(n.arguments[0]) && ts.isArrayLiteralExpression(n.arguments[1])) {
        const fn = n.arguments[0], deps = n.arguments[1].elements.map(e => e.getText(sf));
        effects++;
        // a focus() run by the effect itself, not by a handler it sets up
        let moves = false;
        const look = (m: ts.Node) => {
          if (moves) return;
          if (ts.isCallExpression(m) && ts.isPropertyAccessExpression(m.expression) && m.expression.name.text === "focus") {
            let up: ts.Node = m.parent; while (up && !fnLike(up)) up = up.parent;
            if (up === fn) { moves = true; return; }
          }
          ts.forEachChild(m, look);
        };
        look(fn);
        const cb = deps.filter(d => /^on[A-Z]\w*$/.test(d));
        if (moves && cb.length) add("focus-rerun", L, "error", `${file}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`, `an effect that moves focus runs again when ${cb.join(", ")} changes: a parent passing a new function each render takes focus from the field being typed in`, "set it up once: useLayer (src/useLayer.ts), or keep the callback in a ref");
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  console.log(`focus-rerun: ${effects} effects with dependencies read, none moving focus again on a callback unless reported`);
}

/* 16. A nightly fixer with no model key (LESSONS 2026-12-06 "the nightly fixers ran a month without a model key"): every
       job that runs Claude's GitHub action first asks whether the key is set, says so in one line when it isn't, and
       runs the action only when it is, so a missing secret is a warning on the run and never a red night. */
{
  const L = "2026-12-06: the nightly fixers ran a month without a model key";
  let actions = 0;
  for (const f of readdirSync(".github/workflows").filter(f => /\.ya?ml$/.test(f))) {
    const file = `.github/workflows/${f}`, lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      if (!/uses:\s*anthropics\/claude-code-action@/.test(line)) return;
      actions++;
      // the action's own step, up to the next step: gated on the key check
      const step: string[] = [];
      for (let k = i + 1; k < lines.length && !/^\s*- (uses|run|name):/.test(lines[k]); k++) step.push(lines[k]);
      const gated = step.some(l => /if:.*steps\.key\.outputs\.ok/.test(l));
      // the check itself, earlier in the same job: a step with id key that reads the secret
      const before = lines.slice(0, i).join("\n"), job = before.slice(before.search(/\n  [\w-]+:\n(?![\s\S]*\n  [\w-]+:\n)/));
      const checks = /id:\s*key\b/.test(job) && /secrets\.ANTHROPIC_API_KEY/.test(job);
      if (!gated || !checks) add("model-key", L, "error", `${file}:${i + 1}`, "Claude's action runs with no check that a model key is set: without one it fails every night at its first line", "add the \"A model key?\" step (id: key) before it, as in .github/workflows/edges.yml, and give the action if: steps.key.outputs.ok == '1'");
    });
  }
  console.log(`model-key: ${actions} uses of Claude's action, each after a key check unless reported`);
}

/* 16b. A workflow's push to main that the repo's own hook refuses (LESSONS 2026-12-18 "the world watch's reading was
        refused by the repo's own hook"): npm ci or npm install turns on .githooks (package.json postinstall), whose
        pre-push takes main only with PLACETTA_PUSH=checked, so a workflow that installs and then pushes to main without
        saying it is checked fails at its push every time. */
{
  const L = "2026-12-18: the world watch's reading was refused by the repo's own hook";
  let pushes = 0;
  for (const f of readdirSync(".github/workflows").filter(f => /\.ya?ml$/.test(f))) {
    const file = `.github/workflows/${f}`, text = readFileSync(file, "utf8"), lines = text.split("\n");
    if (!/\bnpm (?:ci|install|i)\b/.test(text)) continue;
    lines.forEach((line, i) => {
      if (/^\s*#/.test(line) || !/\bgit push\b[^\n]*\b(?:HEAD:main|HEAD:refs\/heads\/main|origin main)\b/.test(line)) return;
      pushes++;
      if (!/PLACETTA_PUSH=checked/.test(line) && !/--no-verify/.test(line)) add("hook-push", L, "error", `${file}:${i + 1}`, "a push to main after npm installed the repo's hooks, without PLACETTA_PUSH=checked: .githooks/pre-push refuses it every run", "run the checks the push depends on first, then push with PLACETTA_PUSH=checked git push ...");
    });
  }
  console.log(`hook-push: ${pushes} workflow pushes to main after an install, each saying it is checked unless reported`);
}

/* 17. A \b beside a letter outside ASCII (LESSONS 2026-12-06 "a \b beside 身份证号, über or até never matched"): in
       every regular expression the app, the filer and the server functions write as a literal, no alternative starts
       or ends with a letter outside ASCII (中, é, ж) next to a \b, which holds there only beside an ASCII letter. */
{
  const L = "2026-12-06: a \\b beside 身份证号, über or até never matched";
  const roots = ["src", "worker/filer/src", "supabase/functions"];
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === "node_modules" ? [] : walk(`${d}/${e.name}`)) : /\.tsx?$/.test(e.name) && !/_test\.ts$|\.test\.ts$/.test(e.name) ? [`${d}/${e.name}`] : []);
  let patterns = 0;
  for (const file of roots.flatMap(walk)) {
    const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const visit = (n: ts.Node) => {
      if (n.kind === ts.SyntaxKind.RegularExpressionLiteral) {
        patterns++;
        const t = n.getText(sf), dead = deadBoundaries(t.slice(1, t.lastIndexOf("/")));
        if (dead.length) add("dead-boundary", L, "error", `${file}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`, `${dead.map(d => `"${d}"`).join(", ")} sits beside a \\b, which never holds next to a letter outside ASCII, so it never matches`, "put words in Chinese, Japanese or Korean outside the \\b group, and end a word in any other script with (?![\\p{L}\\p{N}]) under the u flag (worker/filer/src/derive.ts W)");
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  console.log(`dead-boundary: ${patterns} regular expressions read, none with a \\b beside a letter outside ASCII unless reported`);
}

/* 18. A \w* or \w+ at a word's end, where words end with (?![\p{L}]) (LESSONS 2026-12-07 "a capitalised "Страна" or
       "Χώρα" was never read as a country box, nor "Nationalité" as a nationality"): \w stops before é, ç or ã, so
       "nationalit\w*" never matches "Nationalité" nor "constitui\w*" "constituição". Every regular expression the app,
       the filer and the server functions write, as a literal or as the text given to new RegExp. */
{
  const L = "2026-12-07: a capitalised \"Страна\" or \"Χώρα\" was never read as a country box, nor \"Nationalité\" as a nationality";
  const roots = ["src", "worker/filer/src", "supabase/functions"];
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === "node_modules" ? [] : walk(`${d}/${e.name}`)) : /\.tsx?$/.test(e.name) && !/_test\.ts$|\.test\.ts$/.test(e.name) ? [`${d}/${e.name}`] : []);
  let patterns = 0;
  for (const file of roots.flatMap(walk)) {
    const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const visit = (n: ts.Node) => {
      const text = n.kind === ts.SyntaxKind.RegularExpressionLiteral ? n.getText(sf)
        : ts.isNewExpression(n) && n.expression.getText(sf) === "RegExp" && n.arguments?.[0] ? n.arguments[0].getText(sf) : null;
      if (text != null) {
        patterns++;
        const tails = asciiTails(text);
        if (tails.length) add("ascii-tail", L, "error", `${file}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`, `${tails.map(d => `"${d}"`).join(", ")} ends a word with \\w, which stops before a letter outside ASCII, so a word that ends in é, ç or ã never matches`, "write \\p{L}* (or \\p{L}+) for the rest of the word under the u flag");
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  console.log(`ascii-tail: ${patterns} regular expressions read, none that ends a word with \\w unless reported`);
}

{
  // a control character in a source file: a "\b" written from a Python string that wasn't raw became a backspace, and
  // the regular expression it sat in lost its word edge without a sound (caught 2026-12-07 before it shipped)
  const L = "2026-12-07: a Python string wrote a backspace into a regular expression";
  // the files git tracks: what the build writes (the agent's bundles, the guides) isn't source
  const tracked = execFileSync("git", ["ls-files", "-z", "src", "scripts", "supabase", "worker", "site", "docs"], { encoding: "utf8", maxBuffer: 64 << 20 })
    .split("\0").filter(f => /\.(ts|tsx|mts|mjs|js|py|sql|css|html|json|md|sh|yml)$/.test(f));
  let files = 0;
  for (const file of tracked) {
    files++;
    const text = readFileSync(file, "utf8");
    const m = /[\u0000-\u0008\u000b\u000e-\u001f\u007f]/.exec(text);
    if (m) add("control-char", L, "error", `${file}:${text.slice(0, m.index).split("\n").length}`, `a control character (U+${m[0].charCodeAt(0).toString(16).padStart(4, "0")}) in the source`, "write it as an escape (\\b, \\u0008), or from a raw string");
  }
  console.log(`control-char: ${files} source files read`);
}

{
  // an element id made of a component's useId() and a suffix: with suffixes of different lengths, one copy's id and
  // "11" is another copy's id and "1" (ids "cs1" and "cs11"), and a cloud drew another cloud's gradient as a black square
  // (caught in a screenshot 2026-12-07 before it shipped). Every suffix is one character.
  const L = "2026-12-07: one cloud drew another cloud's gradient, because two copies' SVG ids met";
  const files = execFileSync("git", ["ls-files", "-z", "src"], { encoding: "utf8", maxBuffer: 64 << 20 }).split("\0").filter(f => f.endsWith(".tsx"));
  let read = 0;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    if (!text.includes("useId(")) continue;
    read++;
    for (const m of text.matchAll(/\bid\s*\+\s*(?:\d{2,}|"[^"]{2,}"|'[^']{2,}'|\(\s*\d+\s*[+*])|\bu\(\s*(?:\d{2,}|"[^"]{2,}")\s*\)/g))
      add("svg-id-suffix", L, "error", `${file}:${text.slice(0, m.index).split("\n").length}`, `an id built from useId() with a suffix longer than one character: ${m[0]}`, "use one character after the id (0 to 9, then letters), so no two copies' ids can meet");
  }
  console.log(`svg-id-suffix: ${read} components with useId() read`);
}

/* 19. A building's own step in a food truck's plan (LESSONS 2026-12-09 "a food truck was told to get a building's
      certificate of occupancy"): every form a restaurant can get whose title names a building, its use, its zoning or
      its lease is either left out of a truck's plan (FIXED_PREMISES, src/forms/registry.ts) or kept here, with why. */
{
  const L = "2026-12-09: a food truck was told to get a building's certificate of occupancy";
  const BUILDING = /certificate of (?:occupancy|use)|occupancy (?:permit|certificate)|\buse (?:permit|approval|certificate)\b|building permit|change[- ]of[- ]use|land use|uso de suelo|zoning|\blease\b|tenancy|premises|business rates|place of assembly|building safety/i;
  // kept in a truck's plan on purpose: the step's own words cover any business at its address, or a vehicle too
  const KEPT: Record<string, string> = {
    "orl-business-tax": "Orlando's business tax receipt: every business inside city limits pays it",
    "oak-zoning": "Oakland: every business gets a zoning clearance for its location before the business tax certificate",
    "dul-zoning": "Duluth: step one of the business licence every business holds",
    "gb-premises": "the Licensing Act's premises include a vehicle (hot food after 11pm, alcohol)",
    "gb-personal-licence": "a person's licence, not a building's",
    "va-abc": "an alcohol licence, asked about only where the truck serves alcohol",
    "fi-hel-food": "Finland's food premises notification covers mobile food premises",
    "pl-waw-sanepid": "the sanitary inspection's register covers mobile food premises",
    "ca-van-food-permit": "British Columbia's food premises include mobile food premises",
  };
  let read = 0;
  for (const f of FORMS as { id: string; title: { en: string }; segments: string[]; needs?: Record<string, boolean>; unless?: string[] }[]) {
    if (!f.segments.includes("restaurant") || f.needs?.buildout || f.needs?.signage || f.needs?.terrace || f.needs?.reference) continue;
    read++;
    if (BUILDING.test(f.title.en) && !f.unless?.includes("mobile") && !KEPT[f.id])
      add("truck-premises", L, "error", `form ${f.id}`, `"${f.title.en}" names a building, its use or its lease, and a food truck's plan would list it`,
        "if its own words tie it to a fixed place, add its id to FIXED_PREMISES in src/forms/registry.ts; if they cover a vehicle too, add it to KEPT here with why");
  }
  console.log(`truck-premises: ${read} restaurant forms read`);
}

/* 20. A file the portal worker imports that its image doesn't carry (LESSONS 2026-12-10 "main's filer check went
      red"): every file outside worker/ that the worker reaches, through any chain of imports, is copied by its
      Dockerfile and listed in render.yaml's buildFilter, the one list its deploy reads too (scripts/filer-deploy.mjs). The
      filer's own test checks both only in its CI job, after a push; this runs with no packages, before one. */
{
  const L = "2026-12-10: main's filer check went red: the worker reached a new file its image didn't copy";
  const seen = new Set<string>(), outside = new Set<string>();
  const walk = (f: string) => {
    if (seen.has(f)) return; seen.add(f);
    for (const m of readFileSync(f, "utf8").matchAll(/(?:import|export)[^"']*?from\s+["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
      const p = m[1] ?? m[2];
      if (!p.startsWith(".")) continue;
      const t = resolve(dirname(f), p), r = relative(process.cwd(), t);
      if (!r.startsWith("worker/")) outside.add(r);
      walk(t);
    }
  };
  for (const f of readdirSync("worker/filer/src")) if (f.endsWith(".ts")) walk(resolve("worker/filer/src", f));
  const docker = readFileSync("worker/filer/Dockerfile", "utf8"), render = readFileSync("render.yaml", "utf8");
  for (const f of outside) {
    const missing = [
      !docker.includes(`COPY ${f} ${f}`) && "worker/filer/Dockerfile (a COPY line)",
      !render.includes(`- ${f}`) && "render.yaml's buildFilter",
    ].filter(Boolean);
    const harm = docker.includes(`COPY ${f} ${f}`) ? "a change to it alone doesn't rebuild the worker" : "the container crashes on start";
    if (missing.length) add("filer-image", L, "error", f, `the portal worker imports it, and ${missing.join(", ")} ${missing.length > 1 ? "leave" : "leaves"} it out: ${harm}`,
      `add ${f} to ${missing.join(" and ")}`);
  }
  console.log(`filer-image: ${seen.size} files the worker imports read, ${outside.size} outside worker/`);
}

/* push-guard: a push to main goes through scripts/push.sh, and the hook that says so stays in place.
   2026-12-16: a bare `git push origin HEAD:main` put the visas page on main with two dead media rules and a dead \b,
   all three caught by this file, which was not run; 2026-12-07 was the same push with a hand-kept list. */
{
  const L = "2026-12-16: a bare push put three edge-finder errors on main; push.sh, which runs them, was not used";
  const read = (f: string) => (existsSync(f) ? readFileSync(f, "utf8") : "");
  const hook = read(".githooks/pre-push"), push = read("scripts/push.sh"), pkg = read("package.json");
  if (!/refs\/heads\/main/.test(hook) || !/PLACETTA_PUSH/.test(hook) || !/exit 1/.test(hook)) add("push-guard", L, "error", ".githooks/pre-push", "the hook no longer refuses a push to main that didn't come from scripts/push.sh", "restore it: a push whose remote ref is refs/heads/main exits 1 unless PLACETTA_PUSH=checked");
  if (!/PLACETTA_PUSH=checked git push/.test(push) || !/test:ci-local/.test(push)) add("push-guard", L, "error", "scripts/push.sh", "push.sh no longer runs test:ci-local, or no longer marks its push for the hook", "it runs npm run test:ci-local on the rebased tree, then pushes with PLACETTA_PUSH=checked");
  if (!/"postinstall":[^\n]*core\.hooksPath \.githooks/.test(pkg)) add("push-guard", L, "error", "package.json", "npm install no longer turns the hooks on (core.hooksPath .githooks)", "postinstall sets git config core.hooksPath .githooks");
  console.log("push-guard: the pre-push hook, push.sh and the install step read");
}

/* class-clash: two components styling two different blocks under one class name (LESSONS 2026-12-23 "two blocks took the
   same class name, twice in a day"). The rule and what counts as a block are in class-clash.mjs. */
{
  const L = "2026-12-23: two blocks took the same class name, twice in a day";
  const css: Record<string, string> = {}, tsx: Record<string, string> = {};
  const walk = (d: string) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (p.endsWith(".css")) css[p] = readFileSync(p, "utf8"); else if (p.endsWith(".tsx")) tsx[p] = readFileSync(p, "utf8"); } };
  walk("src");
  for (const c of clashes(css, tsx)) add("class-clash", L, "error", c.b, `.${c.name} is a block here and another one in ${c.a} (rules in ${c.sheets.join(" and ")}): each wears the other's styles`, "give the newer block a name of its own");
  // the check itself still sees the pair that shipped it
  if (clashes({ a: ".wl { display: flex; } .wl-body { padding: 0 }", b: ".wl { margin: 0 } .wl-view { width: 100% }" }, { x: '<summary className="wl"><div className="wl-body" /></summary>', y: '<section className={"wl" + (n ? " needs" : "")}><button className="wl-view" /></section>' }).length !== 1)
    add("class-clash", L, "error", "scripts/class-clash.mjs", "it no longer finds the clash it was written for", "fix clashes()");
  console.log(`class-clash: ${Object.keys(css).length} stylesheets and ${Object.keys(tsx).length} components read`);
}

/* tick-keeps: every definition of public.tick() after the first runs all that the one before it ran (LESSONS 2026-12-23
   "two sessions each rewrote tick()"). A migration that means to drop one says so: -- tick drops: <name>. */
{
  const L = "2026-12-23: two sessions each rewrote tick(), and the later copy would have dropped the other's line";
  const dir = "supabase/migrations"; let was: { file: string; calls: Set<string> } | null = null, n = 0;
  for (const file of readdirSync(dir).filter(x => x.endsWith(".sql")).sort()) {
    const sql = readFileSync(`${dir}/${file}`, "utf8"), def = /create or replace function public\.tick\(\)[\s\S]*?\nend \$\$;/.exec(sql)?.[0]; if (!def) continue;
    const calls = new Set([...[...def.matchAll(/perform public\.(\w+)\(/g)].map(m => m[1]), ...[...def.matchAll(/base \|\| '([\w-]+)'[\s\S]*?body := '(\{[^']*\})'/g)].map(m => `${m[1]} ${m[2]}`)]); n++;
    if (was) for (const c of was.calls) if (!calls.has(c) && !new RegExp(`-- tick drops:[^\\n]*${c.replace(/[^\w ]+/g, ".*")}`).test(sql)) add("tick-keeps", L, "error", file, `tick() here no longer runs "${c}", which ${was.file} had it run`, "copy the newest tick() in supabase/migrations and add to it, or say -- tick drops: " + c.split(" ")[0]);
    was = { file, calls };
  }
  console.log(`tick-keeps: ${n} definitions of tick() read, the last runs ${was?.calls.size ?? 0} things`);
}

/* idle-deploy: a deploy workflow that can end green having deployed nothing (LESSONS 2026-12-23 "the portal worker ran code
   from before December 3 for three weeks"). A step that runs when its secret is missing has to fail the job. */
{
  const L = "2026-12-23: the portal worker ran code from before December 3 for three weeks behind a green deploy";
  const dir = ".github/workflows"; let n = 0;
  for (const f of readdirSync(dir).filter(x => /^deploy-.*\.ya?ml$/.test(x))) {
    n++;
    for (const step of readFileSync(`${dir}/${f}`, "utf8").split(/\n {6}- (?=name:|uses:|run:|if:)/).slice(1)) if (/\bif:[^\n]*(?:env|secrets)\.\w+ == ''/.test(step) && !/exit 1/.test(step))
      add("idle-deploy", L, "error", `${dir}/${f}`, `the step "${/name: (.*)/.exec(step)?.[1] ?? "?"}" ends green when a secret is missing, so nothing is deployed and nobody is told`, "fail the job there (exit 1), and end it green only when the thing deployed says which commit it runs");
  }
  const run = "scripts/filer-deploy.mjs", how = readFileSync(run, "utf8");
  if (!readFileSync(`${dir}/deploy-filer.yml`, "utf8").includes(`node ${run}`) || !/\/healthz/.test(how) || !/"identical", "ahead"/.test(how)) add("idle-deploy", L, "error", run, "the deploy no longer asks the worker which commit it runs", "read .commit from /healthz and compare it");
  if (!/"\.\.\/render\.yaml"/.test(how)) add("idle-deploy", L, "error", run, "the deploy no longer reads render.yaml's buildFilter for what the worker is built from", "keep one list: filesOf(render.yaml)");
  console.log(`idle-deploy: ${n} deploy workflows read`);
}

/* deploy-starts: a deploy is started by CI passing on main, and never waits for it (LESSONS 2026-12-27 "the filing worker's
   deploy gave up before the checks were done, every time"). A wait has a length somebody guessed; CI's grew from 8 minutes
   to three hours. And only what was pushed here: a pull request's branch can be called main too. */
{
  const L = "2026-12-27: the filing worker's deploy gave up before the checks were done, every time";
  const dir = ".github/workflows"; let n = 0;
  for (const f of readdirSync(dir).filter(x => /^deploy-.*\.ya?ml$/.test(x))) {
    n++;
    const y = readFileSync(`${dir}/${f}`, "utf8").replace(/^\s*#.*$/gm, ""), gate = /\n {2}\w+:\s*\n {4}if: (.+)/.exec(y)?.[1] ?? "";
    if (/^ {2}(push|schedule|pull_request\w*):/m.test(y) || !/^ {2}workflow_run:\s*\n {4}workflows: \[CI\]\s*\n {4}types: \[completed\]\s*\n {4}branches: \[main\]/m.test(y))
      add("deploy-starts", L, "error", `${dir}/${f}`, "this deploy isn't started by CI passing on main", "on: workflow_run, workflows: [CI], types: [completed], branches: [main]");
    if (!/workflow_run\.conclusion == 'success'/.test(gate) || !/workflow_run\.event != 'pull_request'/.test(gate))
      add("deploy-starts", L, "error", `${dir}/${f}`, "its first job doesn't ask that CI passed, on a push to this repository", "if: … (github.event.workflow_run.conclusion == 'success' && github.event.workflow_run.event != 'pull_request')");
  }
  console.log(`deploy-starts: ${n} deploy workflows read`);
}

/* top-lines: a walk that tests a pattern against the first lines of a whole page, counted (LESSONS 2027-01-02 "the store's
   picture on Home put a licence's name where a walk read the workspace's"). Whatever is put at the top of the page next is
   read as the thing the check is about. A check reads its own element; where it must read the top of a page, the line itself
   takes out what isn't its business (`.replace(room, "")`, scripts/abroad-walk.mjs). */
{
  const L = "2027-01-02: the store's picture on Home put a licence's name where a walk read the workspace's";
  const cut = (line: string) => /\.split\("\\n"\)\.slice\(0, ?\d+\)\.join\(/.test(line) && /\.test\(/.test(line) && !/\.replace\(\w+, ""\)\.split/.test(line);
  let n = 0;
  for (const f of readdirSync("scripts").filter(x => /\.(mjs|ts)$/.test(x) && x !== "edge-finder.ts")) {
    const src = readFileSync(`scripts/${f}`, "utf8"); if (!/innerText\(/.test(src)) continue; n++;
    src.split("\n").forEach((line, i) => { if (cut(line)) add("top-lines", L, "error", `scripts/${f}:${i + 1}`, "a pattern is tested against the first lines of a page, counted from the top: the next thing put there is read as what this check is about", "read the element the check is about, or take out of the page's words what isn't (the store's picture: .dk-room)"); });
  }
  // the check itself still sees the line that stopped the nightly walk, and passes the one that replaced it
  if (!cut('if (/x/.test(home.split("\\n").slice(0, 12).join("\\n"))) problems.push("y");') || cut('if (/x/.test(home.replace(room, "").split("\\n").slice(0, 12).join("\\n"))) problems.push("y");'))
    add("top-lines", L, "error", "scripts/edge-finder.ts", "it no longer tells the line that stopped the walk from the one that replaced it", "fix cut()");
  console.log(`top-lines: ${n} scripts that read a page's words`);
}

/* report */
const errors = found.filter(f => f.level === "error"), warns = found.filter(f => f.level === "warn");
const byDet = (xs: Finding[]) => Object.entries(xs.reduce((m, f) => ((m[f.detector] = (m[f.detector] ?? 0) + 1), m), {} as Record<string, number>)).map(([k, v]) => `${k} ${v}`).join(", ");
console.log(`\nedge finder: ${errors.length} errors${errors.length ? ` (${byDet(errors)})` : ""}, ${warns.length} warnings${warns.length ? ` (${byDet(warns)})` : ""}`);
for (const f of [...errors, ...warns].slice(0, 60)) console.log(`${f.level === "error" ? "ERR " : "warn"} ${f.detector.padEnd(20)} ${f.where}: ${f.what}`);
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
if (arg("--json")) writeFileSync(arg("--json")!, JSON.stringify(found, null, 1));
if (arg("--md")) writeFileSync(arg("--md")!, `# Edge finder\n\n${errors.length} errors, ${warns.length} warnings\n\n| Level | Detector | Where | What | Fix | Lesson |\n|---|---|---|---|---|---|\n` + found.map(f => `| ${f.level} | ${f.detector} | ${f.where} | ${f.what.replace(/\|/g, "/")} | ${(f.fix ?? "").replace(/\|/g, "/")} | ${f.lesson} |`).join("\n") + "\n");
process.exit(errors.length ? 1 : 0);
