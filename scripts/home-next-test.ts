/* Home (src/pages.tsx Overview) around one next step: whenever anything waits on the owner, Home shows exactly one
   primary "Do this next" button; when nothing does, the calm state with the next renewal. Rendered as people see it, in
   English and Chinese, and the order Odelia picks in (src/doNext.ts): a date, then blocking the opening, then waiting
   on the owner. npm run test:home: built with Vite (the app's own resolver: src/stores.ts and src/Stores.tsx sit side by
   side, which esbuild's lookup mixes up) for Node, then run. */
import { readFileSync, readdirSync } from "node:fs";
import { nextOpen } from "../src/cloud/MoreStep";
import { intakeQuestions } from "../src/plan/intake";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppCtx } from "../src/ctx";
import { CollabCtx } from "../src/Comments";
import { Overview, Permits } from "../src/pages";
import { ReviewTable } from "../src/ReviewTable";
import { storesOfWorkspace } from "../src/review";
import { ROLES } from "../src/roles";
import { S, fmt, type Lang } from "../src/i18n";
import { SAMPLE_WS } from "../src/sample";
import { doNext, nextRenewal, todos } from "../src/doNext";
import { daysFromNow } from "../src/time";
import type { Workspace } from "../src/model";
import { intakeParseTests } from "./intake-parse-test";
import { firstRunTests } from "./first-run-test";
import { nowTests } from "./now-test";
import { taskBoardTests } from "./task-board-test";
import { feedbackTests } from "./feedback-test";
import { obTests } from "./ob-test";
import { odeliaBriefTests } from "./odelia-brief-test";
import { OdeliaBrief } from "../src/OdeliaBrief";
import { rewardsTests } from "./rewards-test";
import { exitWhenWritten } from "./exit-when-written.mjs";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
const noop = () => undefined;

const team = { me: { id: "me", name: "Me", role: "owner" }, people: [], hqShared: false, comments: [], assignments: [], notices: [], thread: () => [], openCount: () => 0,
  assigneeOf: () => undefined, post: async () => true, resolve: async () => undefined, assign: async () => undefined, mine: false, setMine: noop, isMine: () => false,
  forAgent: async () => [], updates: [], readAll: noop };

function render(ws: Workspace, lang: Lang, page: Parameters<typeof createElement>[0] = Overview): string {
  const ctx = new Proxy({
    lang, ws, busy: false, live: null, mode: "demo", queued: [], updates: [], cloud: null, uploading: null,
    t: (k: keyof typeof S, v?: Record<string, string | number>) => (v ? fmt(S[k][lang], v) : S[k][lang]),
    b: (x: { en: string; zh: string }) => x[lang],
  } as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : noop) });
  return renderToStaticMarkup(createElement(AppCtx.Provider, { value: ctx as never }, createElement(CollabCtx.Provider, { value: team as never }, createElement(page as typeof Overview))));
}
const count = (h: string, re: RegExp) => (h.match(re) ?? []).length;
const PRIMARY = /class="pill ink dtn-go"/g;
const words = (h: string) => h.replace(/<[^>]+>/g, " ");

function homeNextTests(ok: Ok) {
  console.log("\n# Home: one next step, or the calm state");
  const today = daysFromNow(0);

  // the sample has plenty waiting: exactly one primary action, in English and Chinese
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = render(SAMPLE_WS, lang);
    ok(count(h, PRIMARY) === 1, `${lang}: the sample shows exactly one primary "Do this next" button`, count(h, PRIMARY));
    ok(count(h, /data-do-next=/g) === 1 && !h.includes("hm-calm"), `${lang}: one "Do this next" card, no calm state`);
    // the thing itself is the screen (Dec 24, src/Desk.tsx): the text to staff as it goes out, never a card about it
    ok(count(h, /class="dt"/g) === 1 && h.includes("California requires a food handler card") && ["C. Ortiz", "D. Nguyen", "E. Chen", "F. Patel"].every(x => new RegExp(`<li(?: class="wide")?>${x.replace(".", "\\.")}</li>`).test(h)) && h.includes('<li class="slim">+1</li>'), `${lang}: the message is on the desk, word for word, with everyone it goes to`);
    // one thing at a time (Dec 3): no list after it, only how many there are; every form in the plan under it
    ok(!h.includes("hm-needs") && h.includes(lang === "en" ? "5 things need you." : "有 5 件事需要您") && count(h, /data-app="/g) === SAMPLE_WS.apps.length && h.includes("hm-now-b"), `${lang}: one step on screen, the rest counted in one line, every form under it, and what Odelia is on`, count(h, /data-app="/g));
    ok(!h.includes("hm-ideas"), `${lang}: no ideas competing with the one step`);
    ok(!/[·•]/.test(words(h)), `${lang}: no bullet or dot separators`);
    ok(!/(^|[^\d.,:$])0\d/.test(words(h)), `${lang}: no leading zeros`);
  }
  // the sample's first: the text to staff, whose food handler cards are due in 5 days
  const first = doNext(SAMPLE_WS, today);
  ok(first?.kind === "approval" && first.a.id === "a-staff" && first.days === 5, "a date comes first: the staff text, due in 5 days", first?.key);
  const list = todos(SAMPLE_WS, today);
  ok(list[1]?.key === "a:a-docs" && list.slice(1).findIndex(x => !x.blocks) > list.slice(1).findIndex(x => x.blocks), "then what blocks the opening (the plan check's floor plan)", list.map(x => x.key));
  ok(list.at(-1)?.key === "a:a-sign", "then what only waits on the owner (the sign permit)", list.map(x => x.key));
  // one count everywhere (the 2026-10-23 review): Waiting on you counts everything waiting, the card above included, the
  // same number as the Home badge and the greeting
  ok(render(SAMPLE_WS, "en").includes(`${list.length} things need you.`), "the greeting counts everything waiting on the owner, like the badge");

  // only a missing document: still exactly one primary button, the upload
  const docOnly: Workspace = { ...SAMPLE_WS, approvals: [], jobs: [], deadlines: [] };
  const hd = render(docOnly, "en");
  ok(count(hd, PRIMARY) === 1 && /dtn-go"[^>]*><span>Photo or file/.test(hd) && hd.includes("Find it for me"), "a missing document alone: one primary button, Photo or file, with Find it for me", count(hd, PRIMARY));

  // nothing pending, and a store that's open has no sign by its register (Dec 25, src/Door.tsx): that is the one step left
  const quiet: Workspace = { ...SAMPLE_WS, approvals: [], jobs: [], apps: SAMPLE_WS.apps.map(a => ({ ...a, checklist: a.checklist.map(c => ({ ...c, state: c.state === "missing" ? "have" : c.state })) })) as Workspace["apps"] };
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = render(quiet, lang);
    ok(count(h, PRIMARY) === 1 && count(h, /data-do-next="door"/g) === 1 && h.includes(lang === "en" ? "Make it ours" : "做成我的") && h.includes(lang === "en" ? ">Later<" : ">稍后<") && h.includes(lang === "en" ? "You&#x27;re all set." : "都办好了。"), `${lang}: nothing pending, an open store with no sign: the sign, one button, and Later`, count(h, PRIMARY));
  }
  const abroad = render({ ...quiet, stores: quiet.stores!.map(x => ({ ...x, address: "10 Downing St, London, UK" })) }, "en");
  ok(!abroad.includes('data-do-next="door"'), "the sign is never offered to a store abroad: its steps are American agencies'");

  // the sign is up: the calm state, the next renewal, and no primary button
  const calm: Workspace = { ...SAMPLE_WS, stores: SAMPLE_WS.stores!.map(x => ({ ...x, door: { store: "Moonleaf Tea", address: x.address, boss: [], sells: [], spots: {}, missing: [], paint: "blue", printed: today } })), approvals: [], jobs: [], apps: SAMPLE_WS.apps.map(a => ({ ...a, checklist: a.checklist.map(c => ({ ...c, state: c.state === "missing" ? "have" : c.state })) })) as Workspace["apps"] };
  ok(doNext(calm, today) === null, "nothing pending: nothing to do next");
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = render(calm, lang);
    ok(count(h, PRIMARY) === 0 && !h.includes("data-do-next") && count(h, /class="(dt|sv dk-sv)"/g) === 1 && h.includes(lang === "en" ? "You&#x27;re all set." : "都办好了。") && h.includes(lang === "en" ? "Odelia will tell you when something needs you." : "Odelia 会告诉您"), `${lang}: the calm state, with no primary button, on what an agency has now or gave last`);
    ok(h.includes(lang === "en" ? "Next renewal:" : "下次续期"), `${lang}: the calm state names the next renewal`);
  }
  ok(nextRenewal(calm, today)?.id === "dl-marco", "the next renewal is the soonest one from today", nextRenewal(calm, today)?.id);
}

/* Licenses: one list, grouped by whose turn it is (Dec 3). The owner never has to know whether a license is "open" or
   "filed"; their own come first. And Odelia's ready-made jobs each say what waits for a yes. */
function licensesTests(ok: Ok) {
  console.log("\n# Licenses: one list by whose turn it is; Jobs");
  const renderP = (tab: string, lang: Lang) => {
    const ctx = new Proxy({ lang, ws: SAMPLE_WS, busy: false, live: null, mode: "demo", queued: [], updates: [], cloud: null, uploading: null,
      t: (k: keyof typeof S, v?: Record<string, string | number>) => (v ? fmt(S[k][lang], v) : S[k][lang]), b: (x: { en: string; zh: string }) => x[lang],
    } as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : noop) });
    return renderToStaticMarkup(createElement(AppCtx.Provider, { value: ctx as never }, createElement(CollabCtx.Provider, { value: team as never }, createElement(Permits, { tab: tab as never }))));
  };
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = renderP("todo", lang);
    // one overview of every license (Dec 9): its name, status (with when it's due), fee and next step, the owner's own
    // steps first, then what waits, Odelia's, the agencies', the approved; the first row's button is the one dark one
    const lgH = h.slice(h.indexOf('class="lg"'), h.indexOf("pm-foot"));
    const order = ["you", "waiting", "odelia", "agency", "done"], groups = [...lgH.matchAll(/class="lg-row lg-open lg-r-(\w+)/g)].map(m => m[1]);
    ok(groups.length === SAMPLE_WS.apps.length, `${lang}: every license is a row of the overview`, groups.length);
    ok(groups[0] === "you" && groups.every((g, i) => !i || order.indexOf(g) >= order.indexOf(groups[i - 1])), `${lang}: your turn first, then what waits, Odelia, the agency, approved`, groups);
    // the tab bar only: the old Filed tab is gone and its address opens the same overview
    const tl = h.indexOf('role="tablist"'), tabsHtml = tl < 0 ? "" : h.slice(tl, h.indexOf("</nav>", tl));
    ok(tabsHtml.length > 0 && !tabsHtml.includes(S.nav_filed[lang] + "<") && renderP("filed", lang) === h, `${lang}: no Filed tab; its old address opens the same list`);
    ok(count(lgH, /class="pill ink lg-do lg-go"/g) === 1 && /^class="lg-row lg-open lg-r-you lg-lead"/.test(lgH.slice(lgH.indexOf('class="lg-row'))), `${lang}: one dark button, on the first row`, count(lgH, /class="pill ink lg-do lg-go"/g));
    ok([/class="lg-st"/g, /class="lg-fee/g, /class="lg-next"/g, /class="st st-/g].every(re => count(lgH, re) === SAMPLE_WS.apps.length), `${lang}: each row says its status, its fee and its next step`,
      [/class="lg-st"/g, /class="lg-fee/g, /class="lg-next"/g, /class="st st-/g].map(re => count(lgH, re)));
    const dues = [...lgH.matchAll(/class="lg-due[^"]*">([^<]*)</g)].map(m => m[1]);
    const dueRe = lang === "en" ? /^(Due (in \d+ days|today|tomorrow|[A-Z][a-z]{2} \d{1,2}(, \d{4})?)|\d+ days? late|Renew by [A-Z][a-z]{2} \d{1,2}(, \d{4})?)$/ : /^(\d+ 天后到期|今天到期|明天到期|逾期 \d+ 天|.+月.+日(前续期|到期))$/;
    ok(dues.length > 0 && dues.every(d => dueRe.test(d)), `${lang}: when a license is due reads as a time left or a date`, dues);
    ok(["License", "Status", "Fee", "Next step"].every((c, i) => lgH.includes(`role="columnheader">${lang === "en" ? c : ["执照", "状态", "费用", "下一步"][i]}<`)), `${lang}: the four columns are named once: License, Status, Fee, Next step`);
    ok(!h.includes("lf-all") && !h.includes("apps-t"), `${lang}: nothing folded away, no second table`);
    ok(!/[·•—]/.test(h.slice(h.indexOf('class="lg"'), h.indexOf("pm-foot"))), `${lang}: no dot separators or em dashes in the list`);
  }
  /* By store (2026-12-16): with a few stores the table is turned, permits down the side and a column for each store,
     so all of it is on the page. Twelve kinds of permit against two stores used to be a strip two rows tall and three
     screens wide. Headquarters, and a business with more stores than fit across, keep stores as rows. */
  const stores = storesOfWorkspace(SAMPLE_WS);
  // the table asks the browser how wide the screen is; here there is no browser, so it is told "wide" for these renders
  const g = globalThis as { window?: unknown }, noWindow = !("window" in g);
  if (noWindow) g.window = { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = renderP("review", lang), t = h.slice(h.indexOf('class="rv-t'), h.indexOf("</table>"));
    const prows = count(t, /class="rv-prow"/g), cols = count(t, /<th scope="col" class="rv-s /g);
    ok(/class="rv-t rv-turn"/.test(h) && !t.includes("rv-groups") && !t.includes("rv-cols"), `${lang}: By store with ${stores.length} stores is turned: permits are the rows`);
    ok(cols === stores.length && cols >= 2 && cols <= 4, `${lang}: By store has a column for each store`, cols);
    ok(prows >= 6 && count(t, /<th scope="row" class="rv-h /g) === prows && count(t, /class="rv-c s-/g) === prows * cols, `${lang}: each permit is one row, with a cell for every store`, [prows, count(t, /class="rv-c s-/g)]);
    ok(count(t, /class="rv-grow"/g) >= 3 && t.indexOf('class="rv-grow"') < t.indexOf('class="rv-prow"'), `${lang}: the rows are gathered under what kind of permit they are`, count(t, /class="rv-grow"/g));
    ok(new RegExp(`<span>${lang === "en" ? "Permit" : "许可"}</span>`).test(t) && !/[·•—]/.test(t.replace(/<[^>]*>/g, "")), `${lang}: the first column is named, and nothing in the table is set off with a dot or an em dash`);
    const noop2 = () => null;
    const many = [0, 1, 2].flatMap(n => stores.map(st => ({ ...st, key: st.key + "-" + n })));
    const rowsH = renderToStaticMarkup(createElement(ReviewTable, { lang, stores: many, onOpen: noop2, bulk: noop2, csvName: "x" } as never));
    ok(many.length > 4 && /class="rv-t"/.test(rowsH) && rowsH.includes("rv-groups") && !rowsH.includes("rv-turn") && count(rowsH, /class="rv-r w-/g) === many.length, `${lang}: with ${many.length} stores it keeps stores as rows`);
    const hqH = renderToStaticMarkup(createElement(ReviewTable, { lang, stores, hq: true, onOpen: noop2, bulk: noop2, csvName: "x" } as never));
    ok(/class="rv-t"/.test(hqH) && !hqH.includes("rv-turn"), `${lang}: Headquarters keeps stores as rows however few it has`);
  }
  if (noWindow) delete g.window;
  ok(ROLES.length >= 7 && new Set(ROLES.map(r => r.id)).size === ROLES.length, "seven jobs, each its own");
  for (const r of ROLES) for (const lang of ["en", "zh"] as Lang[]) {
    const all = [r.name, r.does, r.back, r.asks, r.prompt].map(x => x[lang]);
    ok(all.every(x => x.trim().length > 3) && !all.some(x => /[·•—]/.test(x)), `${r.id} ${lang}: every line is written, with no dot separators or em dashes`);
    ok(lang === "zh" ? /先问您/.test(r.asks.zh) : /^Asks before/.test(r.asks.en), `${r.id} ${lang}: says what waits for the owner's yes`);
  }
}

/* One class name, one component (Dec 3). The store checks' stylesheet styled a bare `.ck`, the same name the license
   sheet's checklist uses, and pushed every checklist label to the right edge. A stylesheet a component imports may
   not lay out a bare class that styles.css already lays out; it scopes the rule to its own parent. */
function cssNameTests(ok: Ok) {
  console.log("\n# Stylesheets: a component's sheet never re-lays-out a class the base sheet owns");
  const dir = new URL("../src/", import.meta.url);
  const mainSrc = readFileSync(new URL("main.tsx", dir), "utf8");
  const global = [...mainSrc.matchAll(/import "\.\/([\w-]+\.css)"/g)].map(m => m[1]);
  const bare = (f: string) => {
    const css = readFileSync(new URL(f, dir), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""), out = new Map<string, string>();
    for (const m of css.matchAll(/(?<=^|\})\s*\.([\w-]+)\s*\{([^}]*)\}/g)) out.set(m[1], (out.get(m[1]) ?? "") + m[2]);
    return out;
  };
  const base = bare("styles.css"), hits: string[] = [];
  for (const f of readdirSync(dir).filter(x => x.endsWith(".css") && !global.includes(x)))
    for (const [k, v] of bare(f)) if (/display\s*:/.test(v) && /display\s*:/.test(base.get(k) ?? "")) hits.push(`${f} .${k}`);
  ok(global.includes("styles.css") && base.size > 100, "the base sheet was read", base.size);
  ok(hits.length === 0, "no component sheet lays out a bare class styles.css lays out", hits);
  // one name, two things, in one sheet: .sh-note was a caption pinned to a corner and, 450 lines on, a note with margins,
  // so the note took the corner too and printed over the form (2026-12-24)
  const twice = (css: string): string[] => {
    let flat = "", depth = 0; css = css.replace(/\/\*[\s\S]*?\*\//g, "");
    for (let i = 0; i < css.length; i++) {
      if (css[i] === "@" && depth === 0) { const j = css.indexOf("{", i), k = css.indexOf(";", i); if (j < 0 || (k !== -1 && k < j)) { if (k < 0) break; i = k; continue; } let n = 1, e = j + 1; while (n && e < css.length) { if (css[e] === "{") n++; else if (css[e] === "}") n--; e++; } i = e - 1; continue; }
      if (css[i] === "{") depth++; if (css[i] === "}") depth--; flat += css[i];
    }
    const rules = new Map<string, string[]>(); for (const m of flat.matchAll(/(?<=^|\}|\n)\s*\.([\w-]+)\s*\{([^}]*)\}/g)) rules.set(m[1], [...(rules.get(m[1]) ?? []), m[2]]);
    const pinned = (b: string) => /(?:^|;)\s*position\s*:\s*(absolute|fixed)/.test(b), placed = (b: string) => /(?:^|;)\s*(display|margin|padding)\s*:/.test(b) && !/(?:^|;)\s*position\s*:/.test(b);
    return [...rules].filter(([, bs]) => bs.some(pinned) && bs.some(placed)).map(([k]) => `.${k}`);
  };
  ok(twice(".a { position: absolute; right: 10px; }\n@media (max-width: 9px) { .a { margin: 0; } }\n.a { margin: 10px 0 0; padding: 4px; }").join() === ".a" && !twice(".a { position: absolute; }\n@media (max-width: 9px) { .a { margin: 0; } }").length, "a class pinned in one place and laid out in another is caught, and a phone's own rule isn't");
  const both = readdirSync(dir).filter(x => x.endsWith(".css")).flatMap(f => twice(readFileSync(new URL(f, dir), "utf8")).map(k => `${f} ${k}`));
  ok(both.length === 0, "no sheet uses one name for a pinned thing and for one in the flow", both);
}

/* As few steps as the facts allow (2026-12-03). A question is asked only when its answer isn't here yet and can change
   the plan: sign-up's last screen skips what the first screen, a paste or a document already gave; a business that
   sells a service isn't asked about products. docs/STEPS.md has every process and its floor. */
function stepsTests(ok: Ok) {
  console.log("\n# Steps: nothing is asked twice, and nothing is asked that can't change the plan");
  const none = { legal: "", owner: "", address: "" }, three = ["legal", "owner", "address"] as const;
  ok(nextOpen(three, none, 0) === 0, "with nothing known, sign-up's last screen starts at the legal name");
  ok(nextOpen(three, { legal: "Lucky Leaf Tea LLC", owner: "", address: "1 N First St, San Jose, CA" }, 0) === 1, "with the name and the address already given, only the owner is asked", nextOpen(three, { legal: "x", owner: "", address: "y" }, 0));
  ok(nextOpen(three, { legal: "Lucky Leaf Tea LLC", owner: "Mei Chen", address: "" }, 2) === 2 && nextOpen(three, { legal: "a", owner: "b", address: "c" }, 0) === -1, "when every answer is here, none is asked: one press fills the application");
  ok(nextOpen(["owner", "address"], { legal: "", owner: "", address: "" }, 0) === 0, "a company not formed yet is never asked its legal name");
  const keys = (w: string) => intakeQuestions(w).map(q => q.key);
  for (const w of ["nail salon", "barbershop", "gym", "美甲店", "laundromat"]) ok(keys(w).join() === "employees,foreignOwned", `${w}: two questions, none about products`, keys(w));
  ok(keys("hair salon and beauty supply store").includes("imports") && keys("nail salon with its own product line").includes("manufactures"), "a salon that names goods is still asked about them");
  for (const w of ["milk tea shop", "restaurant", "coffee shop", "奶茶店"]) ok(keys(w).length <= 2, `${w}: at most two questions`, keys(w));
  ok(keys("furniture store").includes("upholstered") && keys("furniture store").includes("children"), "a shop that sells goods is still asked what its plan turns on");
  ok(!keys("toy store").includes("children") && keys("toy store").includes("imports"), "what the words already say (a toy store sells to children) isn't asked");
}

let fails = 0;
const ok: Ok = (cond, m, extra) => { if (cond) console.log("ok  ", m); else { console.error("FAIL", m, extra === undefined ? "" : JSON.stringify(extra).slice(0, 400)); fails++; } };
homeNextTests(ok);
licensesTests(ok);
cssNameTests(ok);
stepsTests(ok);
// the Ask box's buttons on Home (2026-12-19): the voice-first rule hides send while the box is empty, and once hid the
// stop button with it, so a reply couldn't be stopped from Home. Every rule that hides .sendb leaves .sendb.stop alone.
{
  const css = readdirSync("src").filter(f => f.endsWith(".css")).map(f => readFileSync(`src/${f}`, "utf8")).join("\n");
  const hiding = [...css.matchAll(/([^{}]*\.sendb[^{}]*)\{[^}]*display:\s*none/g)].map(m => m[1].trim()).filter(sel => !/\.sendb\.stop|here-only/.test(sel));
  ok(hiding.every(sel => /:not\(:has\(\.sendb\.stop\)\)/.test(sel)), "no rule hides the stop button while Odelia is writing", hiding.filter(sel => !/:not\(:has\(\.sendb\.stop\)\)/.test(sel)));
  // Home's box sits in the page under the greeting on a wide screen: Overview draws the slot App.tsx puts it in
  ok(readFileSync("src/pages.tsx", "utf8").includes('<div id="hm-ask" className="hm-ask" />') && /getElementById\("hm-ask"\)/.test(readFileSync("src/App.tsx", "utf8")), "Home has the slot for its Ask box, and App fills it");
}
intakeParseTests(ok);
firstRunTests(ok);
nowTests(ok, render);
taskBoardTests(ok);
rewardsTests(ok);
feedbackTests(ok);
obTests(ok, el => renderToStaticMarkup(el), readFileSync("src/ob.webp"), SAMPLE_WS);
odeliaBriefTests(ok, (ws, lang) => render(ws, lang, OdeliaBrief));
if (fails) console.error(`\n${fails} failed`); else console.log("\nall passed");
exitWhenWritten(fails ? 1 : 0);
