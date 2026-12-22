/* npm run test:visa-e2e: every visa route, end to end, the way a person meets it (founder, 2026-12-04: "make 9.5 test
   end to end for each"). No model is called and nothing leaves this machine.

   For every country with a route, and for each nationality on a panel (Chinese first, then Hong Kong, Macau and
   Taiwan residents, then a spread of others, plus every nationality a route is limited to):
     1. Ask, in English and in Chinese, the way people ask. The instant lane answers from the library alone.
     2. The answer holds exactly the routes the library has for that passport, each with its source and the day its
        sentence was seen, and never tells one passport two things that can't both be true.
     3. Pick each route ("Get a visa"). The application opens on the government's own form where the library holds it,
        filled only from what was said, with the passport number left to the applicant, the fee in the route's own
        currency and the route's own sentence as the source.
     4. Nothing is submitted: a portal form is notReady until a dry run walks it, and every visa case's plan asks for
        approval before anything is filed.
     5. A portal form goes only to the government's own host, the one its source page names.
   Live checks (the portals' start pages and every quote re-read) are scripts/visa-live.mjs, run nightly. */
import { SAMPLE, type Workspace } from "../src/model";
import { isBlank } from "../src/core";
import { BY_HAND } from "../src/guard";
import { instantLane } from "../src/instantLane";
import { sheetCountries, sheetPassports, startVisa, visaChoices, visaForm } from "../src/start";
import { routeOf } from "../src/approvalRoute";
import { VISAS } from "../src/visas/routes";
import { PORTAL_FIELDS, VISA_PORTAL_FORMS, VISA_PORTAL_OF } from "../src/forms/visaPortals";
import { VISA_LINES } from "../src/visas/prepare";
import { visaSellable } from "../src/visas/sell";
import { VISA_COUNTRIES, VISIT_COUNTRIES, caseSteps, handling, visaAnswer, visaCountryName, visaRoutes, type Purpose } from "../src/visas";
import { VISA_DEST } from "../supabase/functions/file/dest/visas";
import LIVE from "./eval/visa-live.json";
import { VISA_PLAYBOOKS } from "../worker/filer/src/visaPlaybooks.ts";
import { existsSync } from "node:fs";

let failed = 0, passed = 0;
const fails: Record<string, number> = {};
const ok = (cond: unknown, area: string, what: string, got?: unknown) => {
  if (cond) { passed++; return; }
  failed++; fails[area] = (fails[area] ?? 0) + 1;
  if (fails[area] <= 12) console.error(`  FAIL [${area}] ${what}`, got === undefined ? "" : JSON.stringify(got)?.slice(0, 300));
};
const TODAY = new Date().toISOString().slice(0, 10);
const ws = (): Workspace => JSON.parse(JSON.stringify(SAMPLE));
const plainEn = (c: string) => visaCountryName(c).en.replace(/^the /, "");
const zhName = (c: string) => visaCountryName(c).zh;

/** Who asks: Chinese citizens first (the beachhead), Hong Kong, Macau and Taiwan residents, then a spread. */
const PANEL = ["CN", "HK", "MAC", "TW", "US", "IN", "GB", "DE", "BR", "NG", "JP", "AU"];
const ASK: Record<string, { en: string; zh: string }> = {
  CN: { en: "I'm a Chinese citizen", zh: "我是中国公民" }, HK: { en: "I'm a Hong Kong permanent resident", zh: "我是香港永久性居民" },
  MAC: { en: "I'm a Macau resident", zh: "我是澳门居民" }, TW: { en: "I'm a Taiwan resident", zh: "我是台湾居民" },
  US: { en: "I'm an American citizen", zh: "我是美国公民" }, IN: { en: "I'm an Indian citizen", zh: "我是印度公民" },
  GB: { en: "I'm a British citizen", zh: "我是英国公民" }, DE: { en: "I'm a German citizen", zh: "我是德国公民" },
  BR: { en: "I'm a Brazilian citizen", zh: "我是巴西公民" }, NG: { en: "I'm a citizen of Nigeria", zh: "我是尼日利亚公民" },
  JP: { en: "I'm a Japanese citizen", zh: "我是日本公民" }, AU: { en: "I'm an Australian citizen", zh: "我是澳大利亚公民" },
};

/* -------------------------------------------------- 1 and 2: ask, and the answer is exactly the library's, for that passport */
console.log("\n1-2. Ask about every country, as each passport on the panel, in English and in Chinese");
const VISIT_ASK = (n: string, c: string) => `${ASK[n].en}. Do I need a visa to visit ${plainEn(c)}?`;
const VISIT_ASK_ZH = (n: string, c: string) => `${ASK[n].zh}，去${zhName(c)}旅游需要签证吗？`;
const WORK_ASK = (n: string, c: string) => `${ASK[n].en}. Which work visa do I need to work in ${plainEn(c)}?`;
const WORK_ASK_ZH = (n: string, c: string) => `${ASK[n].zh}，去${zhName(c)}工作需要办什么工作签证？`;
/** Words that tell a passport it needs nothing (a visa-free route), and words that tell every visitor they need a visa. */
const FREE = /visa[- ]free|no visa|without a visa|visa (is )?not required|exempt/i;
const EVERYONE = /\b(every|all|any) (foreign(er| national)s?|visitors?|travellers?|nationals?)\b|\bmost travellers\b/i;
const CARVED = /not exempt|isn't (visa-)?exempt|who (isn't|aren't|is not)|except|unless|other than|without a visa-exemption|on .{0,40}visa list|whose nationality needs/i;
let asked = 0;
for (const purpose of ["visit", "work"] as Purpose[]) {
  const countries = purpose === "visit" ? VISIT_COUNTRIES : VISA_COUNTRIES;
  for (const c of countries) {
    if (c === "EU") continue;
    const nats = [...new Set([...PANEL, ...VISAS.filter(v => (v.kind === "visit") === (purpose === "visit") && (v.country === c || v.countries?.includes(c))).flatMap(v => v.only?.nationals ?? [])])]
      .filter(n => n !== c && ASK[n]);
    for (const n of nats) {
      const lib = visaRoutes({ to: c, from: n, today: TODAY, purpose }).map(x => x.route.id).sort();
      for (const [lang, q] of [["en", purpose === "visit" ? VISIT_ASK(n, c) : WORK_ASK(n, c)], ["zh", purpose === "visit" ? VISIT_ASK_ZH(n, c) : WORK_ASK_ZH(n, c)]] as const) {
        asked++;
        const a = visaAnswer(q, { home: "San Jose, CA", today: TODAY });
        ok(a && a.country === c, "understood", `${lang} "${q}" is about ${c}`, a?.country);
        if (!a || a.country !== c) continue;
        ok(a.from === n, "nationality", `${lang} "${q}" reads the passport as ${n}`, a.from);
        ok(a.purpose === purpose, "purpose", `${lang} "${q}" is a ${purpose}`, a.purpose);
        // "Georgia" alone is also a US state: the answer gives both, the country first, and the rest are the US's
        const us = c === "GE" ? new Set(visaRoutes({ to: "US", from: n, today: TODAY, purpose }).map(x => x.route.id)) : new Set<string>();
        const got = [...a.routes].filter(id => !us.has(id)).sort();
        ok(JSON.stringify(got) === JSON.stringify(lib), "exact", `${c} as ${n} (${purpose}, ${lang}): the answer names exactly the library's routes for that passport`, { got, lib });
        // a route limited to other passports is never offered; one barred to this passport never is
        for (const id of got) { const v = VISAS.find(x => x.id === id)!; ok(!v.only || v.only.nationals.includes(n), "only", `${id} isn't offered to ${n}`); ok(!v.notFor?.includes(n), "only", `${id} is barred to ${n}`); }
        // every route named carries its source and the day its sentence was seen
        ok(a.covered ? a.sources.length >= got.length && a.sources.every(s => /^https:\/\//.test(s.url) && s.quote && s.read) : !got.length, "sourced", `${c} as ${n}: every route named has its page, its sentence and the day it was seen`);
        // the instant lane answers a plain question from the library, in the language asked
        if (a.covered) {
          const lane = instantLane(q, { home: "San Jose, CA", today: TODAY });
          ok(lane?.kind === "lookup" && lane.sources?.length, "instant", `${lang} "${q}" is answered at once from the library`, lane?.kind);
          const text = lang === "zh" ? a.text.zh : a.text.en;
          ok(lang === "en" ? text.includes(plainEn(c)) : text.includes(zhName(c)), "language", `${c} (${lang}): the answer names the country in the language asked`, text.slice(0, 120));
          if (lang === "zh") {
            // Chinese prose, not English left in: allow names, codes, money and the sources' own short words
            const latin = text.replace(/[A-Z][A-Za-z.'’&-]*(\s+(of|and|the|de|la|du|des|del|da)?\s*[A-Z][A-Za-z.'’&-]*)*/g, "").replace(/\b[A-Za-z]{1,3}\b|[\d$€£¥,.%-]+/g, "").match(/\b[a-z]{4,}(\s+[a-z]{2,}){4,}/g);
            ok(!latin, "language", `${c} as ${n}: the Chinese answer has no English sentence left in it`, latin?.[0]);
          }
        }
        // one passport is never told both that it needs no visa and that everyone needs one
        const opts = visaRoutes({ to: c, from: n, today: TODAY, purpose });
        const free = opts.filter(x => x.route.only?.nationals.includes(n) && FREE.test(`${x.route.short} ${x.route.name.en}`));
        const all = opts.filter(x => !x.route.only && EVERYONE.test(x.route.who.en) && !CARVED.test(x.route.who.en) && !FREE.test(`${x.route.short} ${x.route.name.en}`));
        ok(!(free.length && all.length), "contradiction", `${c} as ${n}: not told both "${free[0]?.route.id}" (no visa) and "${all[0]?.route.id}" (every visitor needs one)`, all.map(x => x.route.who.en.slice(0, 90)));
      }
    }
  }
}
console.log(`   ${asked} questions asked`);

/* -------------------------------------------------- 3 and 4: pick every route; the application opens; nothing is submitted */
console.log("\n3-4. Pick every route: the application opens, filled only from what was said; nothing is submitted");
for (const v of VISAS) {
  const purpose: Purpose = v.kind === "visit" ? "visit" : "work";
  for (const c of (v.countries ?? [v.country]).slice(0, 1)) {
    const opt = visaRoutes({ to: c, from: v.only?.nationals[0], today: TODAY, purpose }).find(x => x.route.id === v.id);
    ok(opt, "current", `${v.id}: its own sentence is current, so it can be offered`);
    if (!opt) continue;
    const r = startVisa(ws(), { country: c, route: v.id, today: TODAY, who: "Wang Lei", purpose });
    ok(r, "start", `${v.id}: picking it opens an application`);
    if (!r) continue;
    const app = r.ws.apps.find(a => a.id === r.app)!, form = visaForm(v.id);
    ok(app.source.url === v.url && app.source.quote === v.proof.quote && app.source.checked === opt.seen, "start", `${v.id}: the application's source is the route's own page and sentence, with the day it was seen`);
    if (opt.fee) ok(app.fees[0].amount === opt.fee.amount && (app.currency ?? "USD") === opt.fee.currency && !app.fees[0].tbd, "fee", `${v.id}: the fee is the route's, in its own currency`, [app.fees[0], app.currency, opt.fee]);
    else ok(app.fees[0].tbd && app.feeNote, "fee", `${v.id}: no fee is made up: it's marked to be confirmed`, app.fees[0]);
    // filled only from what was said: every filled line says where it came from
    ok(app.fields.every(f => isBlank(f.value) || f.from), "filled", `${v.id}: every filled line says where its value came from`, app.fields.filter(f => !isBlank(f.value) && !f.from).map(f => f.id));
    ok(app.fields.some(f => isBlank(f.value)), "filled", `${v.id}: the person's own lines are left for them, not guessed`);
    ok(!app.fields.some(f => /passport (no|number)|护照号/i.test(f.label.en + f.label.zh) && !isBlank(f.value) && !BY_HAND.test(f.value)), "identity", `${v.id}: no passport number is ever typed`);
    ok(!["filed", "approved", "submitted"].includes(app.status), "nothing-sent", `${v.id}: picking it files nothing`, app.status);
    if (form && VISA_PORTAL_OF[v.id]) {
      ok(app.official === form.id && routeOf(app) === "notReady", "portal", `${v.id}: opens on the portal's own form, and the portal isn't switched on before a dry run`, [app.official, routeOf(app)]);
      ok(BY_HAND.test(app.fields.find(f => f.id === "vp_passport")?.value ?? ""), "identity", `${v.id}: the passport number is the applicant's, written on the portal`);
      ok(app.fields.find(f => f.id === "vp_surname")?.value === "Lei" && app.fields.find(f => f.id === "vp_given")?.value === "Wang", "filled", `${v.id}: the name said in chat goes in, marked to confirm`);
    }
    if (purpose === "work") {
      const steps = caseSteps(opt, c, TODAY);
      ok(steps.steps.some(s => /approv/i.test(s)), "approval", `${v.id}: the case's plan asks for approval before anything is filed`, steps.steps.slice(-2));
      ok(steps.handled_by === handling(c, TODAY).by, "approval", `${v.id}: handled by the right party for ${c}`);
    }
    if (VISA_PORTAL_OF[v.id]) {
      const steps = caseSteps(opt, c, TODAY).steps.join("\n");
      ok(/request_filing_approval/.test(steps) && /prepare_application/.test(steps), "approval", `${v.id}: her plan prepares the portal form and asks for approval`, steps.slice(0, 160));
    }
  }
}

/* -------------------------------------------------- 3b: the same pick from Home ("Get a visa"), for every country and passport */
console.log("\n3b. Get a visa from Home: every country with a route can be picked, and the passport decides the routes");
for (const purpose of ["visit", "work"] as Purpose[]) {
  const list = sheetCountries("US", purpose), want = (purpose === "visit" ? VISIT_COUNTRIES : VISA_COUNTRIES).filter(c => c !== "EU");
  ok(want.every(c => list.includes(c)), "home", `every country with a ${purpose} route is in the sheet's list`, want.filter(c => !list.includes(c)));
  ok(new Set(list).size === list.length && list[0] === "US", "home", `the ${purpose} list starts with the business's own country, once each`);
}
const passports = sheetPassports();
ok(passports[0] === "" && passports.slice(1, 5).join() === "CN,HK,MAC,TW" && passports.length > 190, "home", "the passport list: none picked, Chinese citizens and Hong Kong, Macau and Taiwan residents first, then every country", passports.slice(0, 6));
for (const c of VISIT_COUNTRIES) for (const n of ["CN", "HK", "US"]) {
  const sheet = visaChoices(c, TODAY, n, "visit");
  for (const x of sheet) {
    const r = startVisa(ws(), { country: c, route: x.route.id, today: TODAY, who: "Wang Lei", purpose: "visit", from: n });
    ok(r, "home", `${c} as ${n}: ${x.route.id} opens from Home`);
    const app = r?.ws.apps.find(a => a.id === r.app);
    if (app?.official) ok(app.fields.find(f => f.id === "vp_nationality")?.value === visaCountryName(n).en.replace(/^the /, "") && app.fields.find(f => f.id === "vp_nationality")?.confirm, "home", `${x.route.id} as ${n}: the passport picked fills the nationality line, marked to confirm`);
  }
}

/* -------------------------------------------------- 5: a portal form goes only to the government's own host */
console.log("\n5. Each portal form goes only to the host its government page names");
const GOV = /\.(gov|gob|gouv|gub|go|govt|gv|gc|mil|admin|kdmid)(\.[a-z]{2,3})?$|\.gov$|(^|\.)gov\.[a-z]{2}$|(^|\.)(evisa\.(bj|td)|visa2egypt\.gov\.eg|evisa\.gov\.[a-z]{2}|kdmid\.ru|visaburkina\.bf)$/;
/** Hosts that aren't on a government domain but whose own legal notice or source says the government runs them. */
const RUN_BY_GOVERNMENT: Record<string, string> = {
  "evisa.bj": "legal notice: Ministry of the Interior (immigration directorate)", "www.evisa.td": "legal notice: Director of Immigration",
  "applicant.visaburkina.bf": "© Ministry of Security / National Police", "seychelles.govtas.com": "named by Immigration and Civil Status, ics.gov.sc", "evisa.iq": "named by Iraq's foreign ministry, mofa.gov.iq", "evisa.kdmid.ru": "Russia's foreign ministry consular portal (kdmid.ru)",
};
for (const f of VISA_PORTAL_FORMS) {
  const d = VISA_DEST[f.id];
  ok(d, "destination", `${f.id}: has a destination`);
  if (!d) continue;
  const host = new URL(d.portalUrl!).hostname;
  ok(host === d.portal || d.alsoOn?.includes(host), "destination", `${f.id}: the address opened is the portal named`, [host, d.portal]);
  ok(GOV.test(d.portal!) || RUN_BY_GOVERNMENT[d.portal!], "government", `${f.id}: ${d.portal} is the government's own host`, d.portal);
  ok(d.notReady && d.onBehalf === "unstated", "nothing-sent", `${f.id}: not switched on until a dry run walks it`);
  ok(d.account || d.noLogin, "destination", `${f.id}: says whether the portal needs an account`);
  ok(/^https:\/\//.test(d.source ?? ""), "destination", `${f.id}: the page that names the portal is on record`);
  // the live read (scripts/visa-live.mjs, nightly in quality.yml, or a browser read written in its log): seen within 90 days, and a CAPTCHA seen
  // there is on record, so the owner is asked who passes it instead of the worker meeting it
  const live = (LIVE as Record<string, { read?: string; captcha?: boolean; browser?: string }>)[f.id];
  ok(live?.read && (Date.parse(TODAY) - Date.parse(live.read)) / 864e5 <= 90, "live", `${f.id}: its start page was read live within 90 days (the proof window)`, live?.read);
  ok(!live?.captcha || d.captcha, "live", `${f.id}: the CAPTCHA its start page carries is on record`);
  ok(!/I'm not a robot|reCAPTCHA/.test(live?.browser ?? "") || d.captcha, "live", `${f.id}: the bot check seen in a browser is on record`);
  const route = Object.keys(VISA_PORTAL_OF).find(k => VISA_PORTAL_OF[k] === f.id)!;
  ok(VISAS.some(v => v.id === route), "destination", `${f.id}: applies for a route in the library`);
}

/* -------------------------------------------------- 6. the worker files it (worker/filer/src/visaPlaybooks.ts)
   Each visa playbook is the applicant's (Odelia never signs in for them, types the passport number or ticks the
   declaration), opens only the portal its destination names, has a copy of its pages the nightly dry run files end to
   end (worker/filer/test/dryrun.test.ts asserts the receipt and exactly those hand-backs), and says so in notReady,
   which keeps it off until the founder lists its id. */
for (const pb of VISA_PLAYBOOKS) {
  ok(pb.applicant === true, "worker", `${pb.host}: the applicant's own form (sign-in, passport number, declaration stay theirs)`);
  ok(existsSync(`worker/filer/test/mocks/${pb.host}.html`), "worker", `${pb.host}: the dry run has a copy of its pages`);
  for (const id of Object.keys(pb.forms)) {
    const d = VISA_DEST[id];
    ok(d && (d.portal === pb.host || d.alsoOn?.includes(pb.host)), "worker", `${id}: the playbook opens only the portal its destination names`, [pb.host, d?.portal]);
    ok(/dry run/.test(d?.notReady ?? "") && /own id in FILER_AGENCIES/.test(d?.notReady ?? ""), "worker", `${id}: its dry run is on record, and only its own id switches it on`);
    ok(pb.guides.length > 0 && pb.guides.every((g) => /^https:\/\//.test(g)), "worker", `${id}: written from the portal's published guide`);
  }
}

/* -------------------------------------------------- no visa sold to a passport that needs none */
// a visa-free route names the passports that need nothing; every visa to the same place must leave them out (notFor),
// or a traveller who needs no visa is offered one to buy (docs/LESSONS.md, 2026-12-21: the Schengen visas of Germany,
// the Netherlands and Norway, after Annex II went in)
{
  // only where the free entry covers every stay the visa does: Schengen's short-stay visa is for 90 days in any 180,
  // the same as Annex II's exemption. Mozambique's (30 days free, eVisa to 90) and Antigua's (30 days free, a visa
  // beyond) still offer their visa to Chinese passports, for the longer stay.
  const free = VISAS.filter((v) => v.kind === "visit" && v.country === "EU" && v.only && !visaSellable({ id: v.id, name: v.name }) && /visa-free|visa-exempt|free-movement|no-visa/.test(v.id));
  let pairs = 0;
  for (const v of free) for (const to of v.countries ?? [v.country]) for (const from of v.only!.nationals) {
    pairs++;
    const sold = visaRoutes({ to, from, today: TODAY, purpose: "visit" }).filter((o) => visaSellable({ id: o.route.id, name: o.route.name }));
    ok(sold.length === 0, "contradiction", `${from} passport to ${to}: ${v.id} says no visa, and no visa is offered to buy`, sold.map((o) => o.route.id));
  }
  ok(pairs > 1000, "contradiction", "the visa-free routes cover the Schengen pairs", pairs);
}

/* -------------------------------------------------- the score */
// the app's portal forms and /visas's prepared application ask the same lines, in the same order, in the same words
// (src/forms/visaPortals.ts keeps them as data so it packs into the agent; src/visas/prepare.ts VISA_LINES)
ok(JSON.stringify(PORTAL_FIELDS.map((f) => [f.id, f.label.en, f.label.zh, f.options ?? null])) === JSON.stringify(VISA_LINES.map((l) => [l.id, l.en, l.zh, l.options ?? null])),
  "filled", "the app's visa forms and the paid order's prepared application ask the same lines");
const areas = ["home", "understood", "nationality", "purpose", "exact", "only", "sourced", "instant", "language", "contradiction", "current", "start", "fee", "filled", "identity", "nothing-sent", "portal", "approval", "destination", "government", "live", "worker"];
console.log(`\n${passed} passed, ${failed} failed`);
for (const a of areas) if (fails[a]) console.log(`  ${a}: ${fails[a]} failed`);
console.log(`  countries: ${VISIT_COUNTRIES.length} with a visit route, ${VISA_COUNTRIES.length} with a work route; ${VISAS.length} routes; ${VISA_PORTAL_FORMS.length} portal forms`);
if (failed) process.exit(1);
