/* Every bug in docs/LESSONS.md that lives in a pure function, as a property: the rule the fix made, checked on
   thousands of generated inputs instead of the one input that broke. And the invariants the code leans on without
   saying so, each either PROVED (checked on every member of a finite domain, which is a proof for that domain) or
   SEARCHED (random inputs from a seed: evidence, and a counterexample when one exists).

   npm run test:lessons             every property, three times: UTC, New York and Shanghai clocks
   PROP_SEED=7 PROP_N=5000 ...      another seed, more cases

   A failure prints the property, the seed, the case number and the input, so it replays exactly. docs/LESSONS-TESTS.md
   lists every lesson with its property here, its detector in scripts/edge-finder.ts, or why it has neither.
   No library: one seeded generator (mulberry32), so a run is the same on every machine. */
import { PLACE_APPS, placesDue, placesOnto } from "../src/placesOnConnect";
import { confirmFact, factStores, factToStore, lineAnswer } from "../src/storeContact";
import { autopilotCheck } from "../src/autopilot";
import { __pcScale, __pcFore, __pcRadius, __pcHopSquash } from "./bot-avatars-math.mjs";
import { safeRadius } from "../src/canvasSafe";
import { keptOut, redact, redactValue, scrub, secretNumber } from "../src/guard";
import { approvedEin, einShaped, inertScriptLink } from "../worker/filer/src/guards.ts";
import { instantLane } from "../src/instantLane";
import { groundedAnswer } from "../src/answer";
import { fixLessons } from "../src/selfLearn";
import { FIXED_PREMISES, FORMS, HOME_LEFT_OUT, MAKERS_LEFT_OUT, UNTAXED_LEFT_OUT, UNTAXED_STATES, formById, placesOf, segmentOf } from "../src/forms/registry";
import { atHome, dealsInFood, eventStall, imports, mobileFood, previewPlan, sellsAlcohol, servicesOnly, stateOf, untaxedNeeds } from "../src/plan/preview";
import { servedOut, tradeFirst } from "../src/forms/served";
import { tradesOf } from "../src/forms/trades";
import { firmTwin } from "../src/forms/twins";
import { needsCredential } from "../src/staffRoster";
import ROUTES from "../src/forms/filingRoutes.json";
import PROOF_CHECKS from "../src/forms/proofChecks.json";
import { KIND_FACTS, kindFactsAt } from "../src/forms/kinds";
import { DEST } from "../supabase/functions/file/destinations";
import { gloveUntilOn, handBackDue, rerouteToGlove, TEAM_HAS } from "../supabase/functions/file/logic";
import FILING_ROUTES from "../src/forms/filingRoutes.json";
import { STANDING, STANDING_NONE, STANDING_UNREAD } from "../src/forms/foreignStanding";
import { COUNTIES, KNOWN_TOWNS, LOUISIANA_TOO, US_STATE_CODES, US_STATE_NAMES, countyFor, losAngelesNames } from "../src/forms/usplace";
import { FORMATION_SIBLINGS, FORMATION_DEST } from "../supabase/functions/file/dest/formation";
import { checkPays, checkPayee, CHECK_PAYEE_MAX, envFrom, mailTo, pick as route, secretOn } from "../supabase/functions/file/logic";
import { envelopeName, LOB_NAME, lobAddress } from "../supabase/functions/file/paper";
import { cycleOf, renewalCycle, nextRenewal, renewalInHand, reportOf, NEVER_RENEWS } from "../src/renewal";
import { carryDocs, carryForward, oneTime } from "../src/renewCarry";
import { buildReport, partOf as reportPartOf } from "../src/report";
import { agencyUrlOk } from "../src/security/registry";
import { DECLARES, ownerOnly, signPath, SILENT, STATEMENT_WORDS } from "../src/forms/esign";
import { stillWaiting } from "../src/renewalNews";
import { toldOf } from "../src/notice";
import SIGN from "../src/forms/filingSign.json";
import { readLine, readStart, readPart, parsePlace, placeRead, farPlace, whatSaid, zhPlace, CITIES, SELLS, KINDS, BARE_NAMES } from "../src/plan/line";
import { fixEmail, okEmail, PROVIDERS, REAL, tidyEmail } from "../src/emailFix.ts";
import { simp, simpPlace } from "../src/zhFold";
import { sectorNeeds, smokes } from "../src/forms/sectors";
import { idNumber, carriesIdentifier } from "../src/guard";
import { houseCheck } from "../src/autonomy";
import { asksFromText } from "../src/askParse";
import { masked as recordMasked } from "../src/records";
import { SECRET_LABEL } from "../src/placettaFill";
import { blocked as memoryBlocked } from "../src/odeliaMemory/privacy";
import { hantDoc } from "../src/hantText";
import { placeAbroadOnly } from "../src/geo/gazetteer";
import { ABROAD_CITIES, allCountries, anyCountry, countryNamed, regionOf } from "../src/geo/allCountries";
import { cityName } from "../src/geo/places";
import { movedHere } from "../src/pointerMoved";
import { CITY_SITES } from "../src/forms/citySites";
import { licenseResearchCase } from "../src/licenses/research";
import { standing } from "../src/feed";
import { todos } from "../src/doNext";
import { ideas } from "../src/ideas.ts";
import { SAMPLE, type Workspace } from "../src/model";
import { type StoredRow, withStored } from "../src/storedDocs";
import { answerAsks } from "../supabase/functions/_shared/asks.ts";
import { verified } from "../supabase/functions/stripe-webhook/logic.ts";
import { stampName } from "../src/Approved.tsx";
import { masked } from "../src/fieldMask";
import { officialSource } from "./eval/official";
import { textApprovable } from "../src/textApprove";
import { addDays } from "../src/runway";
import { daysLeft, choices as appealChoices } from "../src/appeals/index";
import { inDays, daysFromNow, daysUntil, fmtIn, nDays } from "../src/time";
import { nOf } from "../src/count";
import { planChargeUsd, tierUsd, moduleStripeCents, MODULE_PRICES, SIMPLE, TYPICAL_OPENING, typicalOpeningUsd } from "../src/pricing";
import { readFileSync as readPlaybookFile } from "node:fs";
const readPlaybook = (p: string) => readPlaybookFile(p, "utf8");
import { costOf } from "../supabase/functions/_shared/ai_cost.ts";
import { redactForVoice } from "../supabase/functions/_shared/voice_rules.ts";
import { firstWorkspace } from "../src/plan/start";
import { kindOf, parseAddress, prefill } from "../src/plan/prefill";
import { countyAt, countyOf } from "../src/counties";
import { fromForm } from "../src/plan/preview";
import { MAPS } from "../src/forms/maps/index";
import { latin as latinLine } from "../src/validate";
import { printable, UNPRINTABLE } from "../src/forms/printable";
import { writeAnswers, type FormMap, type Writer } from "../src/forms/boxes";
import { newRound, notEnglish } from "../src/corrections";
import { linesOf } from "../src/forms/fill";
import { canFileLine, firstToFill, whoFiles, WHO_SAYS } from "../src/firstRun.ts";
import { browserSeen, dollarsInWords, downPage, gatePage, holdsFee, notFoundPage, sentHome, sweepFinding } from "../src/qa/sweep";
import { ENGLISH, OWN_LANGUAGE, freshAddress, sweepInLanguages } from "../src/qa/language";
import { landingWorkspace, planLink, withoutLink, LINK_TYPES } from "../src/cloud/link";
import { execFileSync, spawnSync } from "node:child_process";
import { runInNewContext, Script } from "node:vm";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CITIES as WORLD_CITIES, COUNTRIES as WORLD_COUNTRIES, EU_MEMBERS, notHeld, worldPlaces, unaccent, STATES as WORLD_STATES, TOWNS_ABROAD } from "../src/forms/world";
import { VISAS, VISA_SOURCES } from "../src/visas/routes";
import { catalog, groupDocs, purposeOf, titleOf, versionOf, type CatalogBy } from "../src/docGroups";
import type { Doc } from "../src/model";
import type { Application, Approval, Store } from "../src/model";
import { B } from "../src/bi";
import { firstSentence } from "../src/phrase";
import { chatCommand } from "../src/odeliaMemory/observe";
import { ledger, stepRow, type FocusStep } from "../src/turn";
import { VISA_COUNTRIES, VISIT_COUNTRIES, adviserRule, countryOf, handling, openCase, visaAnswer, visaCountryName, visaRoutes } from "../src/visas";
import { WORLD_COUNTRIES as ALL_COUNTRIES } from "../src/visas/countries";
import { worldFacts } from "../src/world/facts";
import { workspaceEstimate } from "../src/smart";
import { proofCurrent, proofSeen } from "../src/plan/ask";
import { ASSEMBLY_AT, seatsSaid } from "../src/plan/seats";
import { datedPage, fmtDay, seenDay } from "./guides-day.mts";
import { __plansForRecording } from "../src/agent";
import { MAJOR, MAJOR_SOURCES, licenseSteps, majorAnswer } from "../src/licenses";
import { MAJOR_PLACE } from "../src/licenses/major";
import { isStat, statRun, statTone } from "../src/statusList";
import { exitWhenWritten } from "./exit-when-written.mjs";
import { keyOf, line as keptLine, passed as keptPassed } from "./ci-keep.mjs";
import { sameName } from "../src/permitName";

const SEED = Number(process.env.PROP_SEED ?? 20261201), N = Number(process.env.PROP_N ?? 600);
type R = () => number;
const mulberry = (a: number): R => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: R, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const digits = (r: R, n: number) => Array.from({ length: n }, () => int(r, 0, 9)).join("");
const WORDS = ["the", "store", "opens", "at", "noon", "with", "a", "sign", "permit", "for", "tea", "and", "then", "Odelia", "checks", "it", "please", "note", "county", "today"];
const words = (r: R, n: number) => Array.from({ length: n }, () => pick(r, WORDS)).join(" ");
/** floats that break animation math: not-a-number, the infinities, both zeros, the largest and smallest, and ordinary ones */
const float = (r: R) => { const k = r(); return k < 0.04 ? NaN : k < 0.08 ? Infinity : k < 0.12 ? -Infinity : k < 0.15 ? -0 : k < 0.18 ? Number.MAX_VALUE * (r() < 0.5 ? 1 : -1) : k < 0.21 ? Number.MIN_VALUE * (r() < 0.5 ? 1 : -1) : k < 0.6 ? Math.cos(r() * Math.PI * 4) : (r() - 0.5) * 10 ** int(r, 0, 6); };

let passed = 0, failed = 0, cases = 0;
const proved: string[] = [], searched: string[] = [], broken: string[] = [];
const show = (x: unknown) => { try { return JSON.stringify(x, (_k, v) => (typeof v === "number" && !Number.isFinite(v) ? String(v) : v))?.slice(0, 400); } catch { return String(x); } };
/** SEARCHED: n generated inputs. check returns true, or a string saying what was wrong. */
async function forAll<T>(name: string, gen: (r: R, i: number) => T, check: (x: T) => true | string | Promise<true | string>, n = N) {
  const r = mulberry(SEED ^ [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
  for (let i = 0; i < n; i++) {
    const x = gen(r, i); cases++;
    let res: true | string;
    try { res = await check(x); } catch (e) { res = "threw " + (e as Error).message; }
    if (res !== true) { failed++; broken.push(name); console.error(`FAIL  ${name}\n      seed ${SEED}, case ${i}: ${show(x)}\n      ${res}`); return; }
  }
  passed++; searched.push(`${name} (${n} cases)`);
}
/** PROVED: every member of a finite domain. */
// What a call costs this process, in ms: the least of three runs, by the processor time the process used and not by the
// clock. The clock also counts the time other suites held the processor: "a long line … in a tenth of the property's
// second" read 116 ms with the machine busy and 30 alone (LESSONS 2026-12-10, "a 100 ms limit timed by the clock").
function cost<R>(run: () => R): { out: R; ms: number } {
  let out!: R, ms = Infinity;
  for (let i = 0; i < 3; i++) { const c0 = process.cpuUsage(); out = run(); const c = process.cpuUsage(c0); ms = Math.min(ms, (c.user + c.system) / 1000); }
  return { out, ms };
}
function forEvery<T>(name: string, all: readonly T[], check: (x: T) => true | string) {
  let bad = 0;
  for (const x of all) {
    cases++;
    let res: true | string;
    try { res = check(x); } catch (e) { res = "threw " + (e as Error).message; }
    if (res !== true) { if (!bad++) console.error(`FAIL  ${name}\n      counterexample: ${show(x)}\n      ${res}`); }
  }
  if (bad) { failed++; broken.push(`${name} (${bad} of ${all.length})`); } else { passed++; proved.push(`${name} (all ${all.length})`); }
}
const luhnOk = (d: string) => { let s = 0; for (let i = 0; i < d.length; i++) { let v = Number(d[d.length - 1 - i]); if (i % 2) { v *= 2; if (v > 9) v -= 9; } s += v; } return s % 10 === 0; };
const card = (r: R) => { const n = int(r, 13, 19); let d = String(int(r, 1, 9)) + digits(r, n - 2); for (let c = 0; c < 10; c++) if (luhnOk(d + c)) { d += c; break; } return d; };
const grouped = (r: R, d: string) => { const sep = pick(r, ["", " ", "-"]); return sep ? d.replace(/(.{4})(?=.)/g, "$1" + sep) : d; };
const ssn = (r: R) => `${digits(r, 3)}-${digits(r, 2)}-${digits(r, 4)}`;

/* ------------------------------------------------------------------------------------------------------------------
   The lessons
   ------------------------------------------------------------------------------------------------------------------ */

// 2026-10: a turn of the bot's head took the app to a white page (a negative ellipse radius)
await forAll("bot: a scale is 0.2 to 3 whatever comes in", float, v => { const s = __pcScale(v); return (s >= 0.2 && s <= 3) || `__pcScale(${v}) = ${s}`; });
await forAll("bot: foreshortening is 0.02 to 1 whatever comes in", float, v => { const s = __pcFore(v); return (s >= 0.02 && s <= 1) || `__pcFore(${v}) = ${s}`; });
await forAll("bot: a radius handed to the canvas is finite and never negative", float, v => { const a = __pcRadius(v), b = safeRadius(v); return (Number.isFinite(a) && a >= 0 && Number.isFinite(b) && b >= 0) || `radius(${v}) = ${a}, ${b}`; });
await forAll("bot: the lens radius through a full turn of the head never goes negative", r => r() * Math.PI * 8 - Math.PI * 4, t => { const lens = __pcRadius(9.6 * __pcFore(Math.cos(t))), raw = safeRadius(9.6 * Math.cos(t)); return (lens >= 0 && raw >= 0) || `at ${t}: ${lens}, ${raw}`; }, N * 5);
await forAll("bot: the hop's squash stays in -1 to 1.5 for any phase and air share", r => [float(r), float(r), r() < 0.5, r() < 0.5] as const, ([q, air, w, f]) => { const s = __pcHopSquash(q, air, w, f); return (s >= -1 && s <= 1.5) || `squash = ${s}`; }, N * 3);

// 2026-10: two portal rehearsals stopped on guards written against the guide's words (the EIN line, GenTax's menu links)
const BIZ_LABELS = ["Business Tax ID (SSN, FEIN, or TIN)", "Federal Employer Identification Number (FEIN)", "EIN", "Employer Identification Number", "Federal Tax ID", "Business Tax ID"];
const PERSON_LABELS = ["Social Security Number", "SSN", "Owner's SSN or ITIN", "ITIN", "Passport number", "Individual taxpayer number (ITIN)", "SSN or passport"];
const payload = (label: string, value: string) => ({ fields: [{ label: { en: label, zh: label }, value }] }) as never;
await forAll("filer: an approved EIN from a business tax ID field is taken, whatever else the label lists", r => [pick(r, BIZ_LABELS), `${digits(r, 2)}-${digits(r, 7)}`] as const, ([l, v]) => approvedEin(payload(l, v)) === v || `${l} / ${v} gave ${approvedEin(payload(l, v))}`);
await forAll("filer: a number shaped like an SSN or ITIN is never the approved EIN, on any field", r => [pick(r, [...BIZ_LABELS, ...PERSON_LABELS]), pick(r, [ssn(r), digits(r, 9), `${digits(r, 3)} ${digits(r, 2)} ${digits(r, 4)}`])] as const, ([l, v]) => (!einShaped(v) && approvedEin(payload(l, v)) === null) || `${l} / ${v} was taken as an EIN`);
await forAll("filer: a field that asks only for a person's number never yields an EIN", r => [pick(r, PERSON_LABELS), `${digits(r, 2)}-${digits(r, 7)}`] as const, ([l, v]) => approvedEin(payload(l, v)) === null || `${l} gave ${v}`);
const ws = (r: R) => " ".repeat(int(r, 0, 2));
await forAll("filer: an empty script link is a button", r => `${ws(r)}${pick(r, ["javascript", "JavaScript", "JAVASCRIPT"])}:${ws(r)}${pick(r, ["", "void(0)", "void 0", "void (0)"])}${ws(r)}${pick(r, ["", ";"])}${ws(r)}`, h => inertScriptLink(h) || `${show(h)} was refused`);
await forAll("filer: a script link that runs anything is never a button", r => `javascript:${pick(r, ["alert(1)", "location='https://evil.example'", "fetch('/x')", "void(0);alert(1)", "document.forms[0].submit()", "eval(name)", "window.open('//evil.example')", "a=1", "void(document.cookie)"])}${pick(r, ["", ";", " ; "])}`, h => !inertScriptLink(h) || `${h} would be clicked`);

// 2026-10: the probe's last 18 stops (a street number and a ZIP on a "name, SSN, address" line added up to nine digits)
await forAll("check: a street number and a ZIP are never read as an SSN", r => `${pick(r, ["Wei Chen", "Li Na", "A. Gómez"])}, ${pick(r, ["owner", "member", "CEO"])}, SSN by hand, ${digits(r, 4).replace(/^0/, "1")} ${pick(r, ["Main", "Elm", "Story", "Mission"])} ${pick(r, ["St", "Rd", "Ave"])}, ${pick(r, ["San Jose CA", "Albany NY", "Austin TX"])} ${digits(r, 5)}`, v => !secretNumber("Name, title, SSN or ITIN, home address", v) || `${v} read as an SSN`);
await forAll("check: a written SSN is caught on any line", r => [pick(r, ["Phone", "Name", "Notes", "Owner SSN", "Address"]), `${words(r, int(r, 0, 3))} ${ssn(r)} ${words(r, int(r, 0, 2))}`.trim()] as const, ([l, v]) => secretNumber(l, v) || `${v} on "${l}" was let through`);
await forAll("check: an EIN on a line that also takes an SSN is not a secret", r => `${digits(r, 2)}-${digits(r, 7)}`, v => !secretNumber("SSN, ITIN or EIN", v) || `${v} read as an SSN`);
// 2026-12-10 (bug hunt): the agencies' own PDFs (get_official_form) name and print the SSN box their own way
await forAll("check: a bare SSN is refused however a form names or prints its box", r => [pick(r, ["OwnerSSN1", "SSN1", "Owner1_SSN", "ITIN1", "Soc. Sec. No.", "Soc Sec #", "SS#", "S.S. No.", "S.S.N.", "Social Sec. #", "SocialSecurityNumber", "SocSecNo", "Individual Taxpayer Identification No.", "Número de Seguro Social", "Numero de Seguro Social", "N° de sécurité sociale", "社會安全號碼", "社會保障號碼", "社安號"]), digits(r, 9).replace(/^[09]/, "5")] as const, ([l, v]) => secretNumber(l, v) || `${v} written into "${l}"`);
await forAll("check: nine digits on a line that asks no SSN are not one", r => [pick(r, ["HOA ASSN dues", "Assn. number", "Association Number", "Session ID", "Social media handle", "Second location", "Sales tax ID", "FEIN", "Federal Employer ID", "Social sector code", "Mission Street", "State file number", "Business Registration No.", "SS Bank account"]), digits(r, 9)] as const, ([l, v]) => !secretNumber(l, v) || `${v} on "${l}" read as an SSN`);

// 2026-10: probe run 7 (an agency account number reached Odelia as "[hidden]"; real card and bank numbers must still hide)
await forAll("redact: a real card number never survives, however it is grouped", r => { const d = card(r); return [d, `${words(r, int(r, 0, 4))} ${grouped(r, d)} ${words(r, int(r, 0, 4))}`.trim()] as const; }, ([d, t]) => { const out = redact(t).replace(/\D/g, ""); return !out.includes(d) || `card ${d} still in: ${redact(t)}`; }, N * 2);
// found by this file, 2026-12-01: a card followed by its expiry, its code, a ZIP or a second card read as one long
// number that fails the card check, so nothing was hidden
const four = (d: string) => d.replace(/(.{4})(?=.)/g, "$1 ");
const after = (r: R) => pick(r, [`${int(r, 1, 12)} ${int(r, 26, 31)}`, digits(r, 3), `${String(int(r, 1, 12)).padStart(2, "0")} ${int(r, 26, 31)} ${digits(r, 3)}`, digits(r, 5), four(card(r)), `${digits(r, 3)} ${digits(r, 3)} ${digits(r, 4)}`]);
await forAll("redact: a card followed by its expiry, its code, a ZIP, a phone or another card never survives", r => { const d = card(r); return [d, `${words(r, int(r, 0, 3))} ${pick(r, [four(d), d])} ${after(r)} ${words(r, int(r, 0, 2))}`.trim()] as const; }, ([d, t]) => (!redact(t).replace(/\D/g, "").includes(d) && !scrub(t).replace(/\D/g, "").includes(d) && !redactForVoice(t).replace(/\D/g, "").includes(d)) || `card ${d} still in: ${redact(t)} / ${scrub(t)} / ${redactForVoice(t)}`, N * 3);
await forAll("redact: two phone numbers side by side, or a tax certificate number, are left as written", r => pick(r, [`${digits(r, 3)} ${digits(r, 3)} ${digits(r, 4)} ${digits(r, 3)} ${digits(r, 3)} ${digits(r, 4)}`, `${digits(r, 3)}-${digits(r, 3)}-${digits(r, 4)}, ${digits(r, 3)}-${digits(r, 3)}-${digits(r, 4)}`]).replace(/^0/, "2"), t => { const d = t.replace(/\D/g, ""); return (d.length > 19 ? redact("call " + t) === "call " + t && scrub("call " + t) === "call " + t : true) || `${t} became ${redact("call " + t)}`; });
await forAll("redact: a written SSN never survives", r => `${words(r, int(r, 1, 4))} ${ssn(r)} ${words(r, int(r, 0, 3))}`, t => !/\d{3}-\d{2}-\d{4}/.test(redact(t)) || redact(t));
await forAll("redact: an agency's account or certificate number is kept", r => `${pick(r, ["SF business", "sales tax", "city", "license", "permit", "seller's", "employer", "withholding", "UI"])} account number ${digits(r, int(r, 5, 9)).replace(/^0/, "1")}`, t => redact(t) === t || `${t} became ${redact(t)}`);
await forAll("redact: a bank's account or routing number hides", r => `${pick(r, ["routing", "account", "acct"])}${pick(r, [" number", " no.", " #", ""])}${pick(r, [": ", " "])}${digits(r, int(r, 6, 12)).replace(/^0/, "1")}`, t => /\[hidden\]/.test(redact(`Wire to ${t} by Friday`)) || `${t} was shown: ${redact(`Wire to ${t} by Friday`)}`);
const mixed = (r: R) => Array.from({ length: int(r, 1, 5) }, () => pick(r, [words(r, int(r, 1, 4)), ssn(r), grouped(r, card(r)), `routing number ${digits(r, 9)}`, `password: ${words(r, 1)}${digits(r, 3)}`, `business account number ${digits(r, 7)}`, `${digits(r, 2)}-${digits(r, 7)}`, `sk_live_${digits(r, 12)}`, "[hidden]", "•••-••-••••"])).join(pick(r, [" ", ", ", ". "]));
await forAll("calls: a card never survives in a transcript, and hiding twice changes nothing more", r => { const d = card(r); return [d, `${words(r, 2)} ${pick(r, [four(d), d, grouped(r, d)])} ${pick(r, ["", after(r)])} ${words(r, 2)}`] as const; }, ([d, t]) => { const a = redactForVoice(t); return (!a.replace(/\D/g, "").includes(d) && redactForVoice(a) === a) || `${t} became ${a}`; }, N * 2);
await forAll("redact: hiding twice changes nothing more", mixed, t => redact(redact(t)) === redact(t) || `once: ${redact(t)}\n      twice: ${redact(redact(t))}`, N * 3);
await forAll("scrub: masking twice changes nothing more, and never adds a digit", mixed, t => { const a = scrub(t); return (scrub(a) === a && a.replace(/\D/g, "").length <= t.replace(/\D/g, "").length) || `once: ${a}\n      twice: ${scrub(a)}`; }, N * 3);
await forAll("redact: a secret line's value is masked whole", r => [pick(r, ["Owner SSN", "Social Security number", "ITIN"]), pick(r, [ssn(r), digits(r, 9)])] as const, ([l, v]) => !/\d{4}/.test(redactValue(l, v)) || `${l}: ${v} showed as ${redactValue(l, v)}`);

// 2026-10-30: a pattern lesson split into one copy per answer
const CHOICE_FORMS = FORMS.filter(f => f.fields?.some(x => (x.options?.length ?? 0) >= 2)).slice(0, 40);
await forAll("lessons: a refusal about printed choices makes one pattern, whatever answer it took", r => { const f = pick(r, CHOICE_FORMS), line = pick(r, f.fields!.filter(x => (x.options?.length ?? 0) >= 2)); return { f, line, a: pick(r, line.options!), b: pick(r, line.options!), bad: words(r, int(r, 1, 3)) }; }, ({ f, line, a, b, bad }) => {
  const mk = (good: string) => fixLessons([{ tool: "fill_fields", form: f.id, line: line.id, label: line.label.en, reason: "Not one of this line's choices.", bad, good }]).filter(l => l.key === "tool:fill_fields").map(l => l.text.en);
  const x = mk(a), y = mk(b);
  return (x.length === 1 && x[0] === y[0]) || `"${a}" gave ${show(x)}; "${b}" gave ${show(y)}`;
});

// 2026-10: the sample contradicted itself (one count of what needs the owner, everywhere)
const STATUSES = ["approved", "review", "filing", "ready", "needs", "draft", "waiting", "todo"] as const;
const today = inDays(0);
const shaken = (r: R): Workspace => ({ ...SAMPLE, apps: SAMPLE.apps.filter(() => r() > 0.15).map(a => ({ ...a, status: r() < 0.6 ? pick(r, STATUSES) : a.status })), approvals: SAMPLE.approvals.filter(() => r() > 0.3) }) as Workspace;
await forAll("standing: the greeting's count is the to-do list's count, in both languages", shaken, w => {
  const n = todos(w, today).length, s = standing(w, today).text;
  const en = new RegExp(`\\b${n} things? needs? you\\b`).test(s.en), zh = s.zh.includes(`${n} 项需要您处理`);
  const first = standing(w, today).approvals.every(id => w.approvals.some(a => a.id === id));
  return (en && zh && first && (n > 0) === !/Nothing needs you/.test(s.en)) || `todos ${n}; said: ${s.en}`;
});

// 2026-10-30: copying Muse (an idea never invents: no records, no offers; never two of the same)
await forAll("ideas: a business with no records gets no offers, and offers never repeat", shaken, w => {
  const empty = ideas({ ...w, apps: [], approvals: [], deadlines: [], docs: [], stores: [], jobs: [] } as Workspace, today), got = ideas(w, today);
  return (empty.length === 0 && new Set(got.map(i => i.id)).size === got.length && got.every(i => i.title.en && i.title.zh && i.why.en && i.ask.en)) || `empty gave ${empty.length}; ids ${got.map(i => i.id).join(",")}`;
}, 200);

// 2026-10: payments were on with no way for a payment to reach the app (only Stripe's own signature counts)
const enc = new TextEncoder();
const sign = async (secret: string, body: string, t: number) => { const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(`${t}.${body}`)))].map(b => b.toString(16).padStart(2, "0")).join(""); };
const flip = (r: R, s: string) => { const i = int(r, 0, s.length - 1), c = s[i] === "a" ? "b" : "a"; return s.slice(0, i) + c + s.slice(i + 1); };
await forAll("stripe: a signed event passes; any changed byte, wrong secret, old stamp or second stamp fails", r => ({ secret: "whsec_" + digits(r, 16), body: JSON.stringify({ id: "evt_" + digits(r, 10), type: pick(r, ["checkout.session.completed", "invoice.paid"]), amount: int(r, 1, 999999) }), t: 1_800_000_000 + int(r, 0, 1e6), r }), async ({ secret, body, t, r }) => {
  const sig = await sign(secret, body, t), h = `t=${t},v1=${sig}`;
  if (!(await verified(body, h, secret, t + int(r, -299, 299)))) return "a true signature was refused";
  if (await verified(body, `t=${t},v1=${flip(r, sig)}`, secret, t)) return "a changed signature passed";
  if (await verified(flip(r, body), h, secret, t)) return "a changed body passed";
  if (await verified(body, h, secret + "x", t)) return "a wrong secret passed";
  if (await verified(body, h, "", t)) return "an empty secret passed";
  if (await verified(body, h, secret, t + 301 + int(r, 0, 1e5)) || await verified(body, h, secret, t - 301 - int(r, 0, 1e5))) return "a stale stamp passed";
  if (await verified(body, `t=${t},t=${t + 1},v1=${sig}`, secret, t)) return "two stamps passed";
  if (await verified(body, `v1=${sig}`, secret, t)) return "no stamp passed";
  return true;
}, 300);

// 2026-11-01: Odelia asked for the city and the business right after being told both
// Dec 9: Los Angeles's Police Commission facts were quoted from lapdonline.org, the LAPD's own site, which the accuracy
// eval's list of official hosts didn't hold; every suite the run ran passed and CI's test:accuracy went red. Every kind
// fact is read on a page the eval counts as official, so a new agency host is added (with its evidence) in the same change.
forEvery("kinds: every fact is quoted from a page the accuracy eval counts as official", KIND_FACTS, k => officialSource(k.proof.read) || `${k.id}: ${k.proof.read} is not on an official host (scripts/eval/official.ts)`);
forEvery("intake: every city the first screen offers is read back from a sentence that names it", CITIES.flatMap(c => ["What do I need to open a shop in " + c + "?", "we're opening in " + c, c]), t => readLine(t).place !== "" || `no place read from "${t}"`);
forEvery("intake: every kind of business the chips offer is read back from a sentence that names it", SELLS.flatMap(s => CITIES.slice(0, 6).map(c => `What do I need to open a ${s.en.toLowerCase()} shop in ${c}?`)), t => { const x = readLine(t); return (x.place !== "" && x.sell !== "") || `read ${show(x)} from "${t}"`; });
forEvery("intake: every kind the reader knows names a chip", KINDS.map(k => k[1]), k => SELLS.some(s => s.en === k) || `"${k}" is not one of the chips`);

// 2026-11-02: the Chinese agency name ran out of the win's stamp
const AGENCIES = [...new Set(FORMS.flatMap(f => [f.agency.en, f.agency.zh]))];
forEvery("stamp: an agency name that carries its acronym is stamped with it, and never with a bracket", AGENCIES, a => { const s = stampName(a), m = /[（(]\s*([A-Z][A-Z0-9&.\- ]{1,9}?)\s*[)）]/.exec(a); return ((!m || s === m[1]) && !/[（(]/.test(s) && s.length > 0) || `"${a}" stamped "${s}"`; });

// 2026-12-01: a lookup question cost a 36,000-token model call (the instant lane, and everything it must leave alone)
const LOOKUPS = ["Do I need a seller's permit in California?", "How much is a seller's permit in California?", "Do I need a food permit in San Jose?", "How long does a health permit take in Los Angeles?", "Is a business license required in Houston?", "Do I need a sign permit in San Jose?", "What does a liquor license cost in New York?", "Do I need an EIN?", "加州需要销售许可证吗？", "What can you do?", "help", "你能做什么"];
const HITS = LOOKUPS.filter(q => instantLane(q, { home: "San Jose, CA", today }));
forEvery("instant: there are lookup questions it answers (so the properties below test something)", [HITS.length], n => n >= 3 || `only ${n} of ${LOOKUPS.length} answered`);
forEvery("instant: every answer that isn't her own description carries the agency's page, and the library was sure", HITS, q => { const a = instantLane(q, { home: "San Jose, CA", today })!, g = groundedAnswer(q, { home: "San Jose, CA", today }); return (a.sources.length === 0 ? /^(what can|help|你能)/i.test(q) : a.sources.every(s => /^https:\/\//.test(s.url)) && !!g?.sure) || show(a.sources); });
forEvery("instant: the same question gets the same words", HITS, q => show(instantLane(q, { home: "San Jose, CA", today })) === show(instantLane(q, { home: "San Jose, CA", today })) || "two answers differed");
const WORK_WORDS = ["file", "prepare", "fill", "submit", "send", "pay", "update", "approve", "go ahead", "do it", "帮我", "提交"], MINE_WORDS = ["my", "our", "status", "so far", "what's next", "我们", "进度"], EVENT_WORDS = ["denied", "rejected", "notice", "appeal", "violation", "expired", "received", "inspector", "被拒", "通知", "罚款"];
await forAll("instant: a request to do work, the business's own status or something that happened always goes to the model", r => { const q = pick(r, HITS.length ? HITS : LOOKUPS).replace(/[?？]$/, ""), w = pick(r, [...WORK_WORDS, ...MINE_WORDS, ...EVENT_WORDS]); return pick(r, [`${w} ${q}?`, `${q} ${w}?`, `${q}, ${w}?`]); }, q => instantLane(q, { home: "San Jose, CA", today }) === null || `answered "${q}" without the model`, N * 2);
await forAll("instant: anything attached, long, on two lines or in two sentences goes to the model", r => { const q = pick(r, HITS.length ? HITS : LOOKUPS), k = int(r, 0, 3); return k === 0 ? { q, files: int(r, 1, 5) } : k === 1 ? { q: q + " " + words(r, 60), files: 0 } : k === 2 ? { q: q + "\n" + words(r, 3), files: 0 } : { q: `${words(r, 3)}. ${q}`, files: 0 }; }, ({ q, files }) => instantLane(q, { files, today }) === null || `answered ${show(q)} with ${files} files`);
await forAll("instant: no text makes it throw", r => pick(r, [words(r, int(r, 0, 30)), digits(r, int(r, 0, 40)), "(".repeat(int(r, 0, 50)), "\u0000￿" + words(r, 2), "?".repeat(int(r, 0, 9)), String.fromCharCode(...Array.from({ length: int(r, 0, 40) }, () => int(r, 0, 0xFFFF)))]), q => { instantLane(q, { today }); return true; }, N * 2);

// 2026-12-01: "what's left" took 20 seconds and a model call (the instant status answer, src/ownStatus.ts). PROVED on
// the workspace a new account starts with, for every city and every kind of business the first screen offers.
const STARTS = CITIES.flatMap(c => SELLS.map(k => { const [city, state] = c.split(", "); return { c, k: k.en, w: firstWorkspace({ what: k.en, city, state, lang: "en", months: 3 } as never).state }; }));
const STATUS_QS = ["What do I still need to open?", "What's left?", "When do we open?", "还需要办什么？", "What do I still need to do?", "what's next"];
forEvery("status: a new account's \"what's left\" is answered at once, with Home's own counts and nothing made up", STARTS, ({ c, k, w }) => {
  for (const q of STATUS_QS) {
    const r = instantLane(q, { ws: w, today });
    if (!r) continue;                                            // handed to the model: allowed, never wrong
    const t = r.text.en + "\n" + r.text.zh, list = todos(w, today), apps = w.apps.length, done = w.apps.filter(a => a.status === "approved").length;
    if (r.kind !== "status" || r.sources.length) return `${c} ${k} "${q}": not a status answer`;
    if (/undefined|NaN|\[object|\bnull\b|\b0 of 0\b/.test(t)) return `${c} ${k} "${q}": junk in the words: ${t.slice(0, 200)}`;
    if (!/open/i.test(q) && !/开业/.test(q) && !new RegExp(`\\b${done} of ${apps} done\\b`).test(r.text.en)) return `${c} ${k} "${q}": the count isn't ${done} of ${apps}: ${r.text.en.slice(0, 120)}`;
    if ((list.length > 0) !== /Next for you/.test(r.text.en)) return `${c} ${k} "${q}": the to-do list has ${list.length} but the answer ${/Next for you/.test(r.text.en) ? "names" : "names no"} next step`;
    if (show(instantLane(q, { ws: w, today })) !== show(r)) return `${c} ${k} "${q}": two answers differed`;
  }
  return true;
});
forEvery("status: most of those questions are answered at once (so the property above tests something)", [STARTS.flatMap(x => STATUS_QS.map(q => instantLane(q, { ws: x.w, today }))).filter(Boolean).length / (STARTS.length * STATUS_QS.length)], share => share > 0.9 || `only ${(share * 100).toFixed(0)}% answered`);
// one permit by name (since 2026-12-31, src/ownPermit.ts): from that permit's own record, or the model's; never the general list, and never another permit's
await forAll("status: one permit by name is answered from its own record or left to the model, never with the whole list", r => { const x = pick(r, STARTS), a = pick(r, x.w.apps); return { w: x.w, id: a.id, n: a.name.en, q: pick(r, [`What's left on the ${a.name.en}?`, `What do I still need for the ${a.name.en.toLowerCase()}?`, `${a.name.zh}还差什么？`, `Where's the ${a.name.en}?`, `Did you file the ${a.name.en}?`, `When will the ${a.name.en} be approved?`, `${a.name.zh}办好了吗？`]) }; }, ({ w, id, n, q }) => { const x = instantLane(q, { ws: w, today }); return x === null || (x.kind === "status" && x.apps?.length === 1 && x.apps[0] === id && !/\b\d+ of \d+ done\b|to go\b|undefined|NaN/.test(x.text.en)) || `"${q}" (${n}) was answered with ${show(x)}`; }, N * 2);
await forAll("status: a why, a request to do work or something that happened always goes to the model", r => { const x = pick(r, STARTS), a = pick(r, x.w.apps); return { w: x.w, q: pick(r, [`Why is the ${a.name.en} taking so long?`, `File the ${a.name.en}.`, `The ${a.name.en} was rejected. What's left on it?`, `${a.name.zh}为什么还没下来？`, "Do I still need a seller's permit?", "Why are we still waiting on what's left?", "How do I finish what's left?", "Prepare what's left.", "Go ahead and file what's left", "把圣何塞店的开业日期改到 2027 年 4 月 15 日。", "Move our opening date to April 15.", "Set the opening date to May 1", "Push the opening date back two weeks", "Opening date: June 1", "把开业时间推迟两周", "The city rejected it. What's left?", "I received a notice, what do I still need to do?", `What do I still need to open?\n${words(r, 3)}`]) }; }, ({ w, q }) => instantLane(q, { ws: w, today }) === null || `answered "${q}" without the model`, N * 2);
forEvery("status: with no workspace, an empty one, or a store nobody has planned, the model takes it", [undefined, { ...STARTS[0].w, apps: [] }, { ...STARTS[0].w, stores: [{ ...STARTS[0].w.stores![0], apps: [] }, { ...STARTS[0].w.stores![0], id: "s2", name: { en: "Second store", zh: "第二家店" }, apps: [] }] }], w => instantLane("What do I still need to open?", { ws: w as never, today }) === null || "answered without the permits to answer from");

// 2026-12-01: the nightly sweep was red for 39 nights and its "safe fixes" were wrong (a fee the page states in words,
// or as two amounts, read as a changed fee; a sentence re-punctuated or re-encoded read as a changed rule)
const PAD = () => "<p>" + "The department reviews each application in the order received and answers by mail. ".repeat(20) + "</p>";
forEvery("sweep: a fee a statute writes in words still holds", Array.from({ length: 1500 }, (_x, i) => i + 1), n => dollarsInWords(n).length > 0 && dollarsInWords(n).every(w => holdsFee(n, `<p>The fee for a license shall be ${w} annually.</p>`)) || `${n}: ${dollarsInWords(n).join(" / ")}`);
await forAll("sweep: a fee that is two amounts on the page added together still holds, and an amount the page can't make doesn't", r => ({ a: int(r, 5, 900), b: int(r, 1, 300) + int(r, 0, 3) * 0.25, other: int(r, 2000, 9000) }), ({ a, b, other }) => { const page = `<p>Filing fee $${a.toFixed(2)}. Registered agent designation $${b.toFixed(2)}.</p>`; return (holdsFee(a + b, page) && holdsFee(a, page) && !holdsFee(other, page)) || `${a} + ${b}`; });
await forAll("sweep: a sentence punctuated, spaced or encoded another way is still on the page; a changed word is not", r => { const n = int(r, 2, 40), d = int(r, 2, 90); return { quote: `You must register as an employer within ${d} days if you hire ${n} or more employees – including part-time staff.`, d, n, enc: int(r, 0, 3) }; }, ({ quote, d, n, enc }) => {
  const shown = [quote.replace("–", "&ndash;"), quote.replace("–", "&#8211;").replace(/ /g, "&nbsp;"), quote.replace("–", "—").replace("part-time", "part&#8209;time"), quote.replace(", ", " , ").replace("–", "-")][enc];
  const same = sweepFinding({ id: "x", url: "https://example.gov/a", quote, checked: "2026-12-01" }, { status: 200, text: PAD() + `<p>${shown}</p>` }, "2026-12-01");
  const moved = sweepFinding({ id: "x", url: "https://example.gov/a", quote, checked: "2026-12-01" }, { status: 200, text: PAD() + `<p>You must register as an employer within ${d + 5} days once payroll passes $${n}00 in a quarter.</p>` }, "2026-12-01");
  return (same === null && moved?.kind === "drift") || `same: ${show(same)}; changed: ${show(moved)}`;
});
forEvery("sweep: a page that gives a plain reader almost nothing is unreachable, never a changed rule", ["", "<html><body><div id=app></div><script>render()</script></body></html>", "<p>Loading</p><script src=/app.js></script>"], t => { const f = sweepFinding({ id: "x", url: "https://example.gov/a", quote: "You must register within 15 days.", checked: "2026-12-01" }, { status: 200, text: t }, "2026-12-01"); return f?.kind === "unreachable" || show(f); });
forEvery("sweep: a short page with no script that no longer says it is a changed rule", ["The program has ended.", "<p>This license was repealed in 2026.</p>"], t => sweepFinding({ id: "x", url: "https://example.gov/a", quote: "You must register within 15 days.", checked: "2026-12-01" }, { status: 200, text: t }, "2026-12-01")?.kind === "drift" || "not drift");
await forAll("sweep: a fee with a note beside it is never proposed as a fix on its own", r => ({ fee: int(r, 50, 400), seen: int(r, 50, 400) }), ({ fee, seen }) => { if (fee === seen) return true; const f = sweepFinding({ id: "x", url: "https://example.gov/a", quote: "", checked: "2026-12-01", fee, noted: true }, { status: 200, text: PAD() + `<p>The filing fee is $${seen}.</p>` }, "2026-12-01"); return (f?.kind === "fee" && !f.safe) || show(f); }, 200);

// 2026-12-01: invited people couldn't get in (three shapes of sign-in link; a token must never stay in the address)
const tok = (r: R) => Array.from({ length: int(r, 20, 60) }, () => pick(r, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_".split(""))).join("");
const extra = (r: R) => pick(r, ["", "utm_source=email", "lang=zh&ref=team", "next=%2Fapp%2F"]);
await forAll("link: our invite email's link is redeemed, whatever else the address carries", r => ({ th: tok(r), type: pick(r, LINK_TYPES), x: extra(r), hash: pick(r, ["", "#permits"]) }), ({ th, type, x, hash }) => {
  const search = "?" + [x, `token_hash=${th}`, `type=${type}`].filter(Boolean).join("&"), p = planLink(search, hash);
  if (p.do !== "verify" || p.token_hash !== th || p.type !== type) return show(p);
  const after = withoutLink("/app/", search, hash, p.strip);
  return (!after.includes(th) && !/token_hash|type=/.test(after) && after === "/app/" + (x ? "?" + x : "") + hash) || `address left as ${after}`;
});
await forAll("link: Supabase's own invite and sign-in links (tokens after the #) are adopted, and the tokens leave the address", r => ({ at: tok(r), rt: tok(r), type: pick(r, ["invite", "magiclink", "recovery", ""]), x: extra(r) }), ({ at, rt, type, x }) => {
  const hash = `#access_token=${at}&expires_in=3600&refresh_token=${rt}&token_type=bearer${type ? `&type=${type}` : ""}`, search = x ? "?" + x : "", p = planLink(search, hash);
  if (p.do !== "session" || p.access_token !== at || p.refresh_token !== rt || p.type !== (type || "magiclink")) return show(p);
  const after = withoutLink("/app/", search, hash, p.strip);
  return (!after.includes(at) && !after.includes(rt) && after === "/app/" + search) || `address left as ${after}`;
});
await forAll("link: a used or expired link is reported, never taken as a sign-in, and leaves nothing in the address", r => ({ code: pick(r, ["otp_expired", "access_denied", "bad_jwt"]), where: r() < 0.5, th: tok(r) }), ({ code, where, th }) => {
  const e = `error=access_denied&error_code=${code}&error_description=Email+link+is+invalid+or+has+expired`, search = where ? `?${e}&token_hash=${th}&type=invite` : "", hash = where ? "" : "#" + e, p = planLink(search, hash);
  if (p.do !== "error" || p.code !== code || p.message !== "Email link is invalid or has expired") return show(p);
  const after = withoutLink("/app/", search, hash, p.strip);
  return !/error|otp_expired/.test(after) || `address left as ${after}`;
});
await forAll("link: an address with no link in it is left exactly as it is", r => ({ search: pick(r, ["", "?" + extra(r), "?type=invite", "?token_hash=", "?code=" + tok(r)]).replace(/^\?$/, ""), hash: pick(r, ["", "#permits", "#access_token=" + tok(r), "#type=recovery"]) }), ({ search, hash }) => planLink(search, hash).do === "none" || show(planLink(search, hash)));
forEvery("link: a type we don't redeem is never sent to verifyOtp", ["sms", "phone_change", "<script>", "INVITE", ""], t => planLink(`?token_hash=abc123&type=${encodeURIComponent(t)}`, "").do === "none" || "it would be redeemed");
// 2026-12-10: someone invited who already had a workspace of their own landed in that one, not the one they joined
const uuid = (r: R) => Array.from({ length: 32 }, () => pick(r, "0123456789abcdef".split(""))).join("").replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
await forAll("link: after an invite's link is redeemed, the workspace it names is the one that opens", r => ({ th: tok(r), ws: uuid(r), last: pick(r, ["", uuid(r)]), type: pick(r, ["invite", "magiclink"]), x: extra(r) }), ({ th, ws, last, type, x }) => {
  const search = "?" + [`token_hash=${th}`, `type=${type}`, `ws=${ws}`, x].filter(Boolean).join("&"), p = planLink(search, "");
  if (p.do !== "verify") return show(p);
  const after = withoutLink("/app/", search, "", p.strip), q = after.includes("?") ? after.slice(after.indexOf("?")) : "";
  return landingWorkspace(q, last) === ws || `opened ${landingWorkspace(q, last)} from ${after}`;
});
forEvery("link: with no workspace named (or a malformed one), the last one opened here opens", ["", "?ws=", "?ws=not-a-workspace", "?ws=%3Cscript%3E", "?lang=zh"], s => landingWorkspace(s, "11111111-2222-3333-4444-555555555555") === "11111111-2222-3333-4444-555555555555" || "it took the address's");

// 2026-11-02: Odelia's replies read like a log (three or more "Thing: status" lines are a list; a sentence is not)
const THINGS = ["Seller's permit", "Health permit", "Sign permit", "Fire inspection", "EIN", "Business tax certificate", "卫生许可", "招牌许可证"], STATES = ["approved", "needs your floor plan", "waits on the building permit", "Odelia is preparing it", "with the agency", "已批准", "需要您的平面图", "等待建筑许可"];
await forAll("status list: three or more status lines in a row are one list, with exactly those lines", r => ({ before: int(r, 0, 2), n: int(r, 3, 8), after: int(r, 0, 2), r }), ({ before, n, after, r }) => {
  const lines = [...Array.from({ length: before }, () => `${int(r, 1, 9)} of 10 done, ${int(r, 1, 9)} to go.`), ...Array.from({ length: n }, () => `${pick(r, THINGS)}: ${pick(r, STATES)}`), ...Array.from({ length: after }, () => "Opens around Mar 11, 2027.")];
  const run = statRun(lines);
  return (!!run && run[0] === before && run[1] === before + n) || `${show(lines)} gave ${show(run)}`;
});
await forAll("status list: one or two status lines, a sentence with a colon, or a web address stay prose", r => pick(r, [[`${pick(r, THINGS)}: ${pick(r, STATES)}`], [`${pick(r, THINGS)}: ${pick(r, STATES)}`, `${pick(r, THINGS)}: ${pick(r, STATES)}`], ["Here is the plan: file the seller's permit first.", "Then: wait for the county.", "Last: open the doors."], ["https://www.cdtfa.ca.gov/services/", "https://www.sanjoseca.gov/", "https://edd.ca.gov/"], ["Note: nothing is filed without you.", "Seller's permit: approved", "Health permit: with the agency"]]), lines => statRun(lines) === null || `${show(lines)} became a list`, 200);
forEvery("status list: each state gets its own color", [["approved", "ok"], ["2 of 2 cards in", "ok"], ["已批准", "ok"], ["needs your floor plan", "you"], ["ready, waiting for your approval", "you"], ["需要您的平面图", "you"], ["Odelia is preparing it", "work"], ["with the agency", "work"], ["waits on the building permit", "wait"], ["等待建筑许可", "wait"]] as const, ([v, t]) => statTone(v) === t || `${v} is ${statTone(v)}`);
forEvery("status list: a new account's \"what's left\" answer draws as a list whenever it names three or more permits", STARTS, ({ c, k, w }) => { const r = instantLane("What do I still need to open?", { ws: w, today }); if (!r) return true; const lines = (r.texts ?? [r.text])[0].en.split("\n"), rows = lines.filter(isStat).length; return (rows < 3 || !!statRun(lines)) || `${c} ${k}: ${rows} rows, no list`; });

// 2026-12-01: the re-read dropped 12 rules over a bot wall (a page that answers 200 with "Verifying your browser" is not
// a page whose sentence is gone). The rule is in Python (scripts/eval/proof-read.py walled), so it is asked there.
{
  const cases: [string, boolean][] = [["Radware Page Verifying your browser before proceeding... Incident ID: a7a2dbb4", true], ["", true], ["<html></html>", true], ["Access Denied. You don't have permission to access this page.", true], ["Just a moment...", true],
    ["The Industrial General Permit regulates industrial storm water discharges. ".repeat(40), false], ["Employers should submit an application as soon as liability has been established. ".repeat(30), false]];
  const py = spawnSync("python3", ["-I", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([m.walled(t) for t in json.load(sys.stdin)]))"], { input: JSON.stringify(cases.map(c => c[0])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a bot wall or an empty page is unreadable today, and a real page is read", cases.map((c, i) => [c[0].slice(0, 50), c[1], got[i]] as const), ([t, want, is]) => is === want || `${t}: walled is ${is}${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`);
}

// 2026-12-31: Macau's Advertising Law ended four of IAM's licences, and each page said so above the list of documents it had
// always shown. The shop sign's sentence (about stamp duty) still stood there, so the re-read called the row found.
{
  const STOP = "Processing procedure and required documents: (To facilitate the implementation of Law no. 7/2026 “Advertising Law”, the relevant service has to be suspended.) 1. Application form";
  const cases: [string, string, boolean][] = [[STOP, "If the license fee exceeds MOP 50, the stamp duty is equivalent to 10% of the license fee.", true], ["辦理手續及所需文件：(為配合第7/2026號法律《廣告法》推行，有關服務需停用)1. 申請表格", "准照費用超過澳門元50元", true],
    [STOP, "(To facilitate the implementation of Law no. 7/2026 “Advertising Law”, the relevant service has to be suspended.)", false], ["Business can be suspended for 3 years the longest, and the suspension can be extended once.", "the Financial Services Bureau will cancel its registration", false],
    ["Submitting an appeal within the specified period will temporarily suspend the execution of the tax payment", "Profits tax is levied", false], ["This service is no longer available. Use the new portal.", "The fee is $50.", true], ["更改營業時間 暫停營業 補發准照 註銷准照", "有意開設舞廳的人士須向本局辦理首次申請准照的手續", false],
    // 2027-01-01: the first whole re-read with this check called two open programs stopped, each over a sentence about another
    // program on the same page. A sentence read and known to be another program's is left out; any other still counts
    ["Visit the Dining Out NYC website Temporary Open Restaurants Program NYC DOT is no longer accepting new applications under the temporary program. external PDF", "Eligible food service establishments may apply for outdoor dining in the roadway, sidewalk, or both.", false],
    ["It is no longer possible to apply for a UK visa to travel to Gibraltar. UK Visa Application Centres (VACs) will no longer accept new applications for Gibraltar. New arrangements from 15 July 2026", "Gibraltar will recognise, as valid for entry into Gibraltar, Schengen short-stay visas issued by any of the Schengen States.", false],
    ["NYC DOT is no longer accepting new applications under the temporary program. Dining Out NYC is no longer accepting applications for roadway cafes.", "Eligible food service establishments may apply for outdoor dining in the roadway, sidewalk, or both.", true]];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([bool(m.stopped(t, q)) for t, q in json.load(sys.stdin)]))"], { input: JSON.stringify(cases.map(c => [c[0], c[1]])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a page that says its service has stopped is told apart, even when the row's sentence still stands on it", cases.map((c, i) => [c[0].slice(0, 50), c[2], got[i]] as const), ([t, want, is]) => is === want || `${t}: stopped is ${is}${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`);
}

// 2026-12-03: the Texas Secretary of State moved its site and every old address answered 200 with one "Redirect" page
// ("The page you're looking for may have moved"); Thailand's Revenue Department answered 200 with "404". Both were read
// as "the sentence is gone". A site's own not-found page is not read, in both readers; a real page that mentions 404
// (Texas Form 404, an Atlanta phone number, a $404 fee) is.
{
  const MENU = "Business Elections Notary Rules and Meetings Document library FAQ library Contact News Careers ".repeat(12);
  const cases: [string, boolean][] = [
    [`Redirect | Texas SOS website Skip to main content ${MENU} We recently updated our website. The page you're looking for may have moved. You will be redirected to the homepage in 10 seconds.`, true],
    [`404 ข้อผิดพลาด | กรมสรรพากร - The Revenue Department (rd.go.th) ${MENU} 404 ข้อผิดพลาด`, true],
    [`Page not found | City of Example ${MENU} Sorry, the page you requested could not be found.`, true],
    [`Error 404 ${MENU} The page you are looking for no longer exists.`, true],
    [`Form 404 instructions | Texas SOS website ${MENU} Form 404: Certificate of Amendment. The filing fee for a certificate of amendment is $150. ${"An entity may amend its certificate of formation. ".repeat(20)}`, false],
    [`Office of Revenue | Atlanta ${MENU} Call (404) 330-6270. A business that has moved to a new address files a change of location. The fee is $404.`, false],
    [`Form 205 instructions ${"The filing fee for a certificate of formation for an LLC is $300. ".repeat(120)} Page not found is what the old address says.`, false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([[m.not_found(t), m.walled(t)] for t in json.load(sys.stdin)]))"], { input: JSON.stringify(cases.map(c => c[0])), encoding: "utf8" });
  const got: [boolean, boolean][] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a site's own not-found page is unreadable today in both readers, and a real page that mentions 404 or a move is read", cases.map((c, i) => [c[0], c[1], got[i]] as const), ([t, want, is]) => {
    const proof = { id: "x", url: "https://example.gov/a", quote: "The filing fee for a certificate of formation for an LLC is $300.", checked: "2026-12-01" };
    const f = sweepFinding(proof, { status: 200, text: `<html><title>${t.split(" | ")[0]}</title><body><p>${t}</p></body></html>` }, "2026-12-03");
    const sweepOk = want ? f?.kind === "unreachable" && f.severity === "medium" : t.includes(proof.quote) ? f === null : f?.kind === "drift";
    return (!!is && is[0] === want && (!want || is[1]) && notFoundPage(t) === want && sweepOk) || `${t.slice(0, 40)}: proof-read says ${JSON.stringify(is)}, the sweep's rule ${notFoundPage(t)}, its finding ${f?.kind}/${f?.severity}${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`; });
}

// 2026-12-06: Japan's law translation site began answering every link straight to a page with a short notice ("To access
// the intended page, please start from the Home page."), and the sweep read three visa rules as changed: the nightly went
// red. A notice that sends the reader to the home page, or says the session ran out, is a page not read, in both readers,
// and the sweep asks a person to re-point the link at once; a real page that mentions a session, or a short page that
// says the rule ended, is still read.
{
  const MENU = "Home Laws Search Dictionary Help Contact ".repeat(3);
  const cases: [string, boolean][] = [
    ["ご案内/Information 指定されたページにアクセスするには、トップページから開始してください。 To access the intended page, please start from the Home page.", true],
    [`${MENU} Your session has expired. Please return to the home page to continue.`, true],
    [`${MENU} Direct links to this page are not permitted.`, true],
    [`Renew a license | State Board ${"A licensee renews online every two years and pays the renewal fee before the license lapses. ".repeat(45)} If your session has expired, sign in again.`, false],
    ["The program has ended.", false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([m.walled(t) for t in json.load(sys.stdin)]))"], { input: JSON.stringify(cases.map(c => c[0])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a notice to start from the home page is a page not read in both readers, and the sweep sends a person to re-point the link", cases.map((c, i) => [c[0], c[1], got[i]] as const), ([t, want, is]) => {
    const proof = { id: "visa:x", url: "https://law.example.go.jp/view/1", quote: "Activities for sightseeing, recreation, sports, visiting relatives during a short stay.", checked: "2026-12-01" };
    const f = sweepFinding(proof, { status: 200, text: `<html><body><p>${t}</p></body></html>` }, "2026-12-06");
    const sweepOk = want ? f?.kind === "unreachable" && f.severity === "medium" && /home page/.test(f.repro) : f?.kind === "drift";
    // the long real page is read by both (it is long enough for proof-read), and "The program has ended." is short enough
    // that proof-read calls it unread by length (its own older rule); only the sweep's verdict is asked of it
    const pyOk = t === "The program has ended." ? true : is === want;
    return (gatePage(`<p>${t}</p>`) === want && pyOk && sweepOk) || `${t.slice(0, 50)}: gate ${gatePage(t)}, proof-read walled ${is}, sweep ${f?.kind}/${f?.severity}${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`; });
}

// 2026-12-16: Mississippi's MDES took its systems offline after an attack and answered every address of its site with
// "MDES Services are Offline". The re-read kept the sentence (the notice is short), but the nightly sweep had no rule
// for a site that says it is down and called the unemployment tax rule changed, high, two nights running. A site's own
// notice that it is down is a page not read in both readers, by its words and not its length: quiet while the sentence
// is fresh, a person sent three weeks before it lapses. A long real page that mentions an outage is still read.
{
  const NOTICE = "Important Update MDES Services are Offline MDES has identified a coordinated cyberattack targeting its unemployment insurance system. Our IT team quickly identified the activity and took the unemployment system offline as a precaution to protect the system and its users. The unemployment system will remain unavailable until further notice while this investigation continues.";
  const PAD = "An equal opportunity employer and program, MDES has auxiliary aids and services available upon request to those with disabilities. ".repeat(14);
  const REAL = "Employers report wages each quarter and pay unemployment tax on the first $14,000 paid to each worker. ".repeat(70);
  const cases: [string, string, boolean][] = [
    ["Mississippi's notice, as served", NOTICE, true],
    ["the same notice on a longer page, held by its words", `${NOTICE} ${PAD}`, true],
    ["a site that is offline for now", `Our website is temporarily offline. ${PAD}`, true],
    ["a portal that is offline", `The licensing portal is currently offline. We apologize for the inconvenience. ${PAD}`, true],
    ["a long real page that mentions an outage", `${REAL} In 2024 the old system was taken offline and replaced.`, false],
    ["a real page with none of those words", `Employer FAQs ${PAD} Wage reports are due by the last day of the month after the quarter.`, false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([bool(m.walled(t)) for t in json.load(sys.stdin)]))"], { input: JSON.stringify(cases.map(c => c[1])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a site's own notice that it is down is a page not read in both readers, quiet while the sentence is fresh and a person's three weeks before it lapses", cases.map((c, i) => [...c, got[i]] as const), ([name, t, want, is]) => {
    const proof = (checked: string) => ({ id: "ms-mdes-ui", url: "https://www.mdes.example.gov/employer-faqs/", quote: "A Status Report (Form UI-1) must be completed online or submitted to your local tax field representative.", checked });
    const page = { status: 200, text: `<html><head><title>Important Update</title></head><body><p>${t}</p><script>window.x=1</script></body></html>` };
    const fresh = sweepFinding(proof("2026-12-13"), page, "2026-12-16"), old = sweepFinding(proof("2026-09-25"), page, "2026-12-16");
    const sweepOk = want ? fresh?.kind === "unreachable" && fresh.severity === "low" && old?.kind === "unreachable" && old.severity === "medium" && /down/.test(old.repro)
      : fresh?.kind === "drift" && fresh.severity === "high";
    const held = sweepFinding(proof("2026-12-13"), { status: 200, text: `<p>${t} ${proof("").quote}</p>` }, "2026-12-16");
    return (downPage(page.text) === want && is === want && sweepOk && held === null) || `${name}: down ${downPage(page.text)}, proof-read walled ${is}, sweep ${fresh?.kind}/${fresh?.severity} and ${old?.kind}/${old?.severity} when old, ${held?.kind ?? "held"} with the sentence on it${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`; });
}

// 2026-12-16 (evening): Poland's Biznes.gov.pl sent every address to its home page for a night's service break, with a
// notice in words neither reader held ("Przerwa serwisowa ... W związku z pracami serwisowymi ... portal będzie
// niedostępny"; the list knew "Prace serwisowe"), and the nightly sweep called five Polish rules changed, high. The
// notice is held in its other forms, and where a read ended is held whatever the words: a link to a site's page that
// ended on its home page is a page not read, in both readers; a home page asked for itself is read like any other.
{
  const NOTICE = "Przerwa serwisowa | Biznes.gov.pl Uwaga W związku z pracami serwisowymi od 16 grudnia 2026 r. od godz. 18:00 do 17 grudnia 2026 r. do godz. 0:25 portal Biznes.gov.pl będzie niedostępny. Przepraszamy za utrudnienia.";
  const PAD = "Portal Biznes.gov.pl powstał w ramach projektu Konto przedsiębiorcy, usługi online dla firm w jednym miejscu. ".repeat(14);
  const HOMEPAGE = "Informacje i usługi dla przedsiębiorców. Załóż firmę, rozlicz podatki, zatrudnij pracownika. ".repeat(40);
  const Q = "Musisz uzyskać wpis do rejestru przedsiębiorców w Krajowym Rejestrze Sądowym (KRS).", ASKED = "https://www.biznes.example.pl/pl/portal/ou1503";
  // [name, the page's words, where the read ended, is it a page not read, is it the site's own notice]
  const cases: [string, string, string, boolean, boolean][] = [
    ["the service break as served, at the home page", `${NOTICE} ${PAD}`, "https://www.biznes.example.pl/", true, true],
    ["the same notice at the page's own address", `${NOTICE} ${PAD}`, ASKED, true, true],
    ["a break written another way", `Przerwa techniczna. Serwis jest tymczasowo niedostępny. ${PAD}`, ASKED, true, true],
    ["sent to the home page with no notice at all", HOMEPAGE, "https://biznes.example.pl/pl/", true, false],
    ["a real page at its own address, without the sentence", HOMEPAGE, ASKED, false, false],
    ["a real page behind a redirect to another page", HOMEPAGE, "https://www.biznes.example.pl/pl/portal/ou1503-nowy", false, false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nout=[]\nfor asked,t,landed in json.load(sys.stdin):\n    m.SENT_HOME.clear()\n    if m.sent_home(asked,landed): m.SENT_HOME.add(asked)\n    out.append([bool(m.walled(t,asked)),bool(m.sent_home(asked,asked)),bool(m.sent_home(landed,landed))])\nprint(json.dumps(out))"], { input: JSON.stringify(cases.map(c => [ASKED, c[1], c[2]])), encoding: "utf8" });
  const got: boolean[][] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a link that ended on its site's home page, or on a service break in the site's own words, is a page not read in both readers", cases.map((c, i) => [...c, got[i] ?? []] as const), ([name, t, landed, unread, notice, is]) => {
    const proof = { id: "pl-biznes", url: ASKED, quote: Q, checked: "2026-12-13" };
    const page = { status: 200, text: `<html><head><title>Biznes.gov.pl</title></head><body><p>${t}</p><script>window.x=1</script></body></html>`, url: landed };
    const f = sweepFinding(proof, page, "2026-12-16");
    const sweepOk = !unread ? f?.kind === "drift" && f.severity === "high" : f?.kind === "unreachable" && f.severity === (notice ? "low" : "medium");
    // the sentence on the page is found wherever the read ended, and a home page asked for itself is no redirect
    const held = sweepFinding(proof, { ...page, text: `<p>${t} ${Q}</p>` }, "2026-12-16");
    const own = !sentHome(landed, landed) && !sentHome(ASKED, undefined) && is[1] === false && is[2] === false;
    return (downPage(page.text) === notice && is[0] === unread && sweepOk && held === null && own) || `${name}: down ${downPage(page.text)}, sent home ${sentHome(ASKED, landed)}, proof-read walled ${is[0]}, sweep ${f?.kind}/${f?.severity}, ${held?.kind ?? "held"} with the sentence on it${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`; });
}

// 2026-12-25: Thailand's foreign ministry closed every embassy's site for a night and sent each page to another name of
// the same site, maintenance-page.thaiembassy.org/, which answered 200 with the hours of the break ("System maintenance is
// scheduled to improve performance"). Neither the words nor the address were held (the home page was on another host),
// and the sweep called China's visa-free entry to Thailand changed, high. A site is one site under its names; a
// country's shelf (go.th, gov.uk) is not a site, so one ministry's page that ends on another's home page is still read.
{
  const NOTICE = "กระทรวงการต่างประเทศ Ministry of Foreign Affairs of the Kingdom of Thailand ปิดปรับปรุงระบบชั่วคราวเพื่อเพิ่มประสิทธิภาพ ในวันที่ 25–26 ธ.ค. 2569 เวลา 22.00 – 08.00 น. (เวลาประเทศไทย) System maintenance is scheduled to improve performance. 25 DEC 2026, 22:00 hrs. – 26 DEC 2026, 08:00 hrs. (Thailand time, GMT+7)";
  const PAD = "Copyright 2012–2024 Ministry of Foreign Affairs, Kingdom of Thailand. All rights reserved. Sri Ayudhya Road, Bangkok 10400. ".repeat(14);
  const OTHER = "Royal Thai Embassy news, consular services, visas for foreigners, legalization and Thai passports. ".repeat(40);
  const Q = "will be exempted from visa requirement for entry into, exit from, or transit through the Kingdom of Thailand for each single stay not exceeding thirty (30) days";
  const ASKED = "https://hochiminh.thaiembassy.example.org/th/content/agreement-between-the-government-of-the-kingdom-of";
  // [name, the address asked, the page's words, where the read ended, is it a page not read, is it the site's own notice]
  const cases: [string, string, string, string, boolean, boolean][] = [
    ["the night's break as served, on the site's other name", ASKED, `${NOTICE} ${PAD}`, "https://maintenance-page.thaiembassy.example.org/", true, true],
    ["the same words at the page's own address", ASKED, `${NOTICE} ${PAD}`, ASKED, true, true],
    ["sent to the site's other name with no notice at all", ASKED, OTHER, "https://maintenance-page.thaiembassy.example.org/", true, false],
    ["sent up to the name the embassy's own sits under", ASKED, OTHER, "https://www.thaiembassy.example.org/en/", true, false],
    ["a ministry's page that ended on another ministry's home page", "https://www.mfa.go.th/en/page/visa-exemption", OTHER, "https://www.immigration.go.th/", false, false],
    ["the page at its own address, without the sentence", ASKED, OTHER, ASKED, false, false],
    ["the page moved to another page of the site's other name", ASKED, OTHER, "https://consular.thaiembassy.example.org/th/content/agreement", false, false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nout=[]\nfor asked,t,landed in json.load(sys.stdin):\n    m.SENT_HOME.clear()\n    if m.sent_home(asked,landed): m.SENT_HOME.add(asked)\n    out.append(bool(m.walled(t,asked)))\nprint(json.dumps(out))"], { input: JSON.stringify(cases.map(c => [c[1], c[2], c[3]])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a site's page that ended on the home page of the site's other name, or on the hours of a break, is a page not read in both readers", cases.map((c, i) => [...c, got[i]] as const), ([name, asked, t, landed, unread, notice, is]) => {
    const proof = { id: "visa:th-cn-visa-free", url: asked, quote: Q, checked: "2026-12-24" };
    const page = { status: 200, text: `<html><head><title>กระทรวงการต่างประเทศ</title></head><body><p>${t}</p></body></html>`, url: landed };
    const f = sweepFinding(proof, page, "2026-12-25");
    const sweepOk = !unread ? f?.kind === "drift" && f.severity === "high" : f?.kind === "unreachable" && f.severity === (notice ? "low" : "medium");
    const held = sweepFinding(proof, { ...page, text: `<p>${t} ${Q}</p>` }, "2026-12-25");
    return (downPage(page.text) === notice && is === unread && sweepOk && held === null) || `${name}: down ${downPage(page.text)}, sent home ${sentHome(asked, landed)}, proof-read walled ${is}, sweep ${f?.kind}/${f?.severity}, ${held?.kind ?? "held"} with the sentence on it${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`; });
}

// 2026-12-09: the autonomy builder read its one new proof (New York City's Place of Assembly page) with proof-read.py
// against the real log and checks files, and the script wrote a log of one entry and a checks file of one claim: every
// other claim in the app would have abstained. A read of fewer than half the log keeps every entry it didn't read; a
// full read still drops a proof the library no longer holds.
{
  const before = Array.from({ length: 10 }, (_, i) => ({ id: `f${i}`, read: `https://agency.example.gov/${i}`, quote: `Sentence ${i}.`, checked: "2026-12-01", method: "curl", found: true }));
  const fresh = { id: "f3", read: "https://agency.example.gov/3", quote: "Sentence 3.", checked: "2026-12-09", method: "curl", found: true };
  const added = { id: "new", read: "https://agency.example.gov/new", quote: "A new sentence.", checked: "2026-12-09", method: "curl", found: true };
  const cases: [string, unknown[], boolean, (out: { id: string; checked: string }[]) => boolean][] = [
    ["one new proof", [added], true, out => out.length === 11 && out.some(e => e.id === "new") && before.every(b => out.some(e => e.id === b.id))],
    ["one proof re-read", [fresh], true, out => out.length === 10 && out.filter(e => e.id === "f3").length === 1 && out.find(e => e.id === "f3")?.checked === "2026-12-09"],
    ["a full read without f9", before.slice(0, 9), false, out => out.length === 9 && !out.some(e => e.id === "f9")],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nd=json.load(sys.stdin)\nprint(json.dumps([m.merged(c[0], c[2], c[1]) for c in d['cases']]))"],
    { input: JSON.stringify({ before, cases: cases.map(c => [c[1], c[2], before]) }), encoding: "utf8" });
  const got: { id: string; checked: string }[][] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a read of a few proofs keeps every other entry in the log and the checks; a full read drops what left the library", cases.map((c, i) => [c[0], c[3], got[i]] as const),
    ([name, ok, out]) => (!!out && ok(out)) || `${name}: ${out ? out.length + " entries" : "no output " + py.stderr.slice(0, 200)}`);
}

// 2026-12-30: Missouri took $5 off every filing on October 1, and the re-read called one sentence gone (the foreign LLC's
// form) while five more rows were found on pages the Secretary hadn't changed, each $5 too high. When a sentence leaves,
// the reader names every other row read on that office's pages, on any of its servers, and no other office's.
{
  const E = (id: string, read: string) => ({ id, read, quote: "x", checked: "2026-12-30", method: "curl", found: true });
  const log = [E("mo-llc-qualify", "https://www.sos.mo.gov/CMSImages/Business/llc4.pdf?v=2"), E("mo-llc-form", "https://s1.sos.mo.gov/CMSImages/Business/llc1.pdf"), E("mo-corp-form", "https://www.sos.mo.gov/business/faqs"),
    E("mo-tax", "https://dor.mo.gov/register-business/"), E("ks-llc-form", "https://sos.ks.gov/forms/business_services/dl.pdf"), E("fda", "https://www.fda.gov/food")];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nd=json.load(sys.stdin)\nprint(json.dumps([m.same_office(d['log'], b) for b in d['bad']]))"],
    { input: JSON.stringify({ log, bad: [["mo-llc-qualify"], [], ["fda"], ["mo-llc-qualify", "mo-llc-form", "mo-corp-form"]] }), encoding: "utf8" });
  const got: Record<string, string[]>[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a sentence that leaves names its office's other rows, on every server of that office, and nobody else's", [0], () =>
    (got.length === 4 && JSON.stringify(got[0]) === JSON.stringify({ "sos.mo.gov": ["mo-llc-form", "mo-corp-form"] }) && !Object.keys(got[1]).length && !Object.keys(got[2]).length && !Object.keys(got[3]).length)
      || `got ${JSON.stringify(got)} ${py.stderr.slice(0, 200)}`);
}

// 2026-12-31: Missouri's Secretary of State saved its fee schedule again with one dot fewer between two filings' names and
// their fees (80 where the row quoted 81, 139 where 140), every fee as it was, and the re-read called both rows gone. A
// row of leader dots is layout, as a line break is: any four or more read alike, with or without a space after them. A
// changed fee, a changed name and an ellipsis of three still read as what they are.
{
  const d = (n: number) => ".".repeat(n);
  const cases: [string, string, boolean][] = [
    [`$30,000 or less${d(81)}$53.00`, `Fees: $30,000 or less${d(80)}$53.00 120,001 to 130,000${d(60)}$103.00`, true],
    [`Certificate of Limited Partnership (domestic/foreign)${d(140)} $100.00`, `Certificate of Limited Partnership (domestic/foreign)${d(139)} $100.00 Amendment${d(50)} $20.00`, true],
    [`Certificate of Limited Partnership (domestic/foreign)${d(140)} $100.00`, `Certificate of Limited Partnership (domestic/foreign)${d(12)}\n$100.00`, true],
    [`Expedited Filing Service - Same Business Day${d(46)}$1,400.00`, `Expedited Filing Service - Same Business Day ${". ".repeat(30)}$1,400.00`, true],
    [`$30,000 or less${d(81)}$53.00`, `$30,000 or less${d(81)}$58.00`, false],
    [`$30,000 or less${d(81)}$53.00`, `$30,000 or less $53.00`, false],
    [`$30,000 or less${d(81)}$53.00`, `$30,000 or less... $53.00`, false],
    [`$30,000 or less${d(81)}$53.00`, `$40,000 or less${d(81)}$53.00`, false],
    ["wait... then file", "You may wait.... then file", false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([m.norm(q) in m.norm(t) for q,t in json.load(sys.stdin)]))"],
    { input: JSON.stringify(cases.map(c => [c[0], c[1]])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a row of leader dots between a filing and its fee is found however many dots the page has today, and a changed fee or name is not", cases.map((c, i) => [c[0], c[1], c[2], got[i]] as const), ([q, t, want, is]) =>
    is === want || `${q.slice(0, 24)} in ${t.slice(0, 40)}: found is ${is}${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`);
}

// 2026-12-12: Spain's Seguridad Social answered its employer registration page in English, where it had answered in
// Spanish that afternoon, and the Spanish sentence the row quotes was called gone by the re-read, then reported as a
// changed rule by the nightly sweep. Its cache keeps one language per address, whoever asks. A real page without the
// sentence is asked again in its country's own language, then in English, each at its own address and then at one no
// cache holds; a sentence in no reading is still gone, and a page whose address names no one language is asked in
// English only. `pages`: what the site answers by language ("es"), and past its cache ("es+") when that differs.
{
  const es = "Inscripción del empresario. Las comunicaciones de solicitud de Código de Cuenta de Cotización deberán formalizarse mediante los siguientes modelos:";
  const en = "Employer Registration. Applications for Contribution Account Codes must be formalised by filling in the following forms:";
  const ES = "es-ES,es;q=0.9", EN = "en-US,en;q=0.9", DE = "de-DE,de;q=0.9";
  const cases: [string, string, string, Record<string, string>, boolean, [string, boolean][]][] = [
    ["Spain's page as it was that night: the cache holds English, the site answers Spanish", "https://www.seg-social.es/wps/portal/wss/internet/Empresarios/Inscripcion/1227/1234", "deberán formalizarse mediante los siguientes modelos:", { es: en, "es+": es, en }, true, [[ES, false], [ES, true]]],
    ["a site that answers by language at its own address", "https://www.seg-social.es/x", "deberán formalizarse mediante los siguientes modelos:", { es, en }, true, [[ES, false]]],
    ["Spain's page, English sentence, Spanish by default", "https://www.seg-social.es/x", "must be formalised by filling in the following forms:", { es, en }, true, [[ES, false], [ES, true], [EN, false]]],
    ["a sentence in no reading is gone", "https://www.seg-social.es/x", "Este párrafo ya no está.", { es, en }, false, [[ES, false], [ES, true], [EN, false], [EN, true]]],
    ["a .gov page is asked in English only", "https://www.irs.gov/x", "deberán formalizarse", { es, en }, false, [[EN, false], [EN, true]]],
    ["Germany's page, German sentence", "https://www.berlin.de/x", "Das Gewerbe ist anzuzeigen.", { de: "Hinweis. Das Gewerbe ist anzuzeigen.", en: "Notice. The trade must be notified." }, true, [[DE, false]]],
    ["a reading that couldn't be fetched finds nothing", "https://www.seg-social.es/x", "deberán formalizarse", {}, false, [[ES, false], [ES, true], [EN, false], [EN, true]]],
  ];
  const answer = (pages: Record<string, string>, lang: string, fresh: boolean) => (fresh ? pages[lang.slice(0, 2) + "+"] : undefined) ?? pages[lang.slice(0, 2)];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nout=[]\nfor url,quote,pages in json.load(sys.stdin):\n    asked=[]\n    def fetch(lang,new):\n        asked.append([lang,new]); t=(pages.get(lang[:2]+'+') if new else None) or pages.get(lang[:2]); return (t,'200') if t else (None,'000')\n    out.append([m.other_language(fetch,url,quote) is not None,asked])\nprint(json.dumps([out,m.fresh('https://a.gov/p'),m.fresh('https://a.gov/p?x=1#top'),m.OWN_LANGUAGE,m.ENGLISH]))"],
    { input: JSON.stringify(cases.map(c => [c[1], c[2], c[3]])), encoding: "utf8" });
  const said = py.status === 0 ? JSON.parse(py.stdout) as [[boolean, [string, boolean][]][], string, string, Record<string, string>, string] : null;
  forEvery("re-read: a page that answers in another language is asked in its country's own, then in English, past the site's cache, before its sentence is called gone", cases.map((c, i) => [c[0], c[4], c[5], said?.[0][i]] as const),
    ([name, found, asked, out]) => (!!out && out[0] === found && JSON.stringify(out[1]) === JSON.stringify(asked)) || `${name}: ${out ? JSON.stringify(out) : "no output " + py.stderr.slice(0, 200)}`);
  // the nightly sweep is a second reader with the same blind spot: it reported the same row as a changed rule two hours
  // later (issue "Quality sweep: facts to re-read", 2026-12-12). It asks the same way, from the same table.
  const pad = "<p>" + "The department reviews each application in the order received and answers by mail. ".repeat(20) + "</p>";
  const swept = await Promise.all(cases.map(async c => { const asked: [string, boolean][] = [];
    const f = await sweepInLanguages({ id: "x", url: c[1], quote: c[2], checked: "2026-12-01" }, { status: 200, text: pad + "<p>Otra cosa.</p>" },
      async (lang, fresh) => { asked.push([lang, fresh]); const t = answer(c[3], lang, fresh); return t ? { status: 200, text: pad + `<p>${t}</p>` } : { status: 0, text: "" }; }, "2026-12-01");
    return [f === null, asked] as const; }));
  forEvery("sweep: a page that answers in another language is asked in its country's own, then in English, past the site's cache, before its sentence is reported changed", cases.map((c, i) => [c[0], c[4], c[5], swept[i]] as const),
    ([name, found, asked, out]) => (out[0] === found && JSON.stringify(out[1]) === JSON.stringify(asked)) || `${name}: ${JSON.stringify(out)}`);
  const once = await Promise.all(([["Sentence here.", "<p>Sentence here.</p>"], ["", "<p>The fee is $70.</p>"]] as const).map(async ([quote, text]) => { let n = 0;
    await sweepInLanguages({ id: "x", url: "https://www.seg-social.es/x", quote, checked: "2026-12-01", ...(quote ? {} : { fee: 85 }) }, { status: 200, text: pad + text }, async () => { n++; return { status: 200, text: "" }; }, "2026-12-01");
    return [quote || "fee", n] as const; }));
  forEvery("sweep: a sentence the first read finds is asked for once, and a fee check never asks again", once, ([what, n]) => n === 0 || `${what}: ${n} more reads`);
  forEvery("re-read and sweep: both readers ask from one table of languages, and a fresh address is the same page with one more parameter", [said], t =>
    (!!t && JSON.stringify([t[3], t[4]]) === JSON.stringify([OWN_LANGUAGE, ENGLISH]) && /^https:\/\/a\.gov\/p\?_=\d+$/.test(t[1]) && /^https:\/\/a\.gov\/p\?x=1&_=\d+#top$/.test(t[2])
      && freshAddress("https://a.gov/p", 7) === "https://a.gov/p?_=7" && freshAddress("https://a.gov/p?x=1#top", 7) === "https://a.gov/p?x=1&_=7#top") || (t ? `${t[1]} ${t[2]}` : "no output " + py.stderr.slice(0, 200)));
  // and the request itself carries the language: the header is on curl's line only when a language is asked for
  const src = readFileSync("scripts/eval/proof-read.py", "utf8"), run = readFileSync("scripts/qa/run.ts", "utf8");
  forEvery("re-read and sweep: the language asked for goes on the request, and a first read names none", [src], t =>
    (/\*\(\["-H", "Accept-Language: " \+ lang\] if lang else \[\]\)/.test(t) && /def text_of\(url, ua=UA, lang=None\)/.test(t) && /other_language\(in_language, url, p\["quote"\]\)/.test(t)
      && /\.\.\.\(lang \? \{ "accept-language": lang \} : \{\}\)/.test(run) && /sweepInLanguages\(p, pg, \(lang, fresh\) => get\(p\.url, lang, fresh\)/.test(run)) || "a reader no longer sends Accept-Language, or no longer asks");
}

// 2026-12-09 (evening): the autonomy builder read its two new proofs (San Francisco's grease page) and the script, run
// for real, wrote a log 363 entries shorter: it kept the old log keyed by page and sentence, so every pair of proofs
// quoting one sentence from one page (a form and a kind's note, a form and its fee) came back as one. Run end to end on
// a log holding such a pair, a read of one new proof keeps every entry, both ids of the pair included.
{
  const dir = mkdtempSync(join(tmpdir(), "proof-read-"));
  const old = Array.from({ length: 10 }, (_, i) => ({ id: `f${i}`, read: `https://agency.example.gov/${i}`, quote: `Sentence ${i}.`, checked: "2026-12-01", method: "curl", found: true }));
  old.push({ ...old[0], id: "kind:f0" });
  writeFileSync(join(dir, "log.json"), JSON.stringify(old));
  writeFileSync(join(dir, "proofs.json"), JSON.stringify([{ id: "new", read: "file:///nonexistent/placetta-proof", quote: "A new sentence." }]));
  const run = spawnSync("python3", ["-I", "-B", "scripts/eval/proof-read.py", join(dir, "proofs.json"), join(dir, "log.json"), join(dir, "checks.json")], { encoding: "utf8" });
  const out = run.status === 0 ? JSON.parse(readFileSync(join(dir, "log.json"), "utf8")) as { id: string }[] : [];
  const checks = run.status === 0 ? JSON.parse(readFileSync(join(dir, "checks.json"), "utf8")) as Record<string, string> : {};
  rmSync(dir, { recursive: true, force: true });
  forEvery("re-read: a read of one proof, run for real, keeps every entry of the log, two ids quoting one sentence included", [["one new proof", out, checks] as const],
    ([, o, c]) => (o.length === 12 && ["f0", "kind:f0", "new"].every(id => o.some(e => e.id === id)) && Object.keys(c).length === 10) || `${o.length} entries, ${Object.keys(c).length} checks; ${run.stderr.slice(0, 200)}`);
}

// 2026-12-26: a sentence the re-read can't fetch itself (read with WebFetch or in a browser) keeps its listed day, and
// nothing named the ones nearing the day they stop being claimed: 46 rows read in late October were due to go quiet from
// January 16, and Henderson's had changed on its page meanwhile. The re-read names each from its 60th day, with the days
// it has left, and the limit it counts to is the app's own.
{
  const day = (n: number) => new Date(Date.UTC(2026, 11, 26) - n * 864e5).toISOString().slice(0, 10);
  const ages = [0, 1, 30, 59, 60, 61, 69, 89, 90, 120];
  const log = [...ages.map(n => ({ id: `a${n}`, checked: day(n), found: true })), { id: "gone", checked: day(80), found: false }];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps(m.going_quiet(json.load(sys.stdin), '2026-12-26')))"], { input: JSON.stringify(log), encoding: "utf8" });
  const got = py.status === 0 ? JSON.parse(py.stdout) as [number, string][] : null;
  const src = readFileSync("scripts/eval/proof-read.py", "utf8"), ask = readFileSync("src/plan/ask.ts", "utf8");
  forEvery("re-read: a sentence last seen 60 days ago or more is named with the days it has left, soonest first, and one seen since is not", [got], g =>
    (!!g && JSON.stringify(g) === JSON.stringify([[-30, "a120"], [0, "a90"], [1, "a89"], [21, "a69"], [29, "a61"], [30, "a60"]])
      && /def going_quiet\(log, today, warn=60, limit=90\)/.test(src) && /export const MAX_PROOF_AGE = 90;/.test(ask) && /late = going_quiet\(log, today\)\n    if late:\n        print\(/.test(src)) || (g ? JSON.stringify(g) : "no output " + py.stderr.slice(0, 200)));
}

// 2026-12-09 (night): the provisional patent row was written in src/forms/registry.ts, which is built as code, and put
// Odelia's server function 171 bytes over its deploy line: CI went red on main and nothing deployed for three hours, the
// fix for a public leak included. The rule ("a new table of forms starts in a file that packs") had been written twice
// that day and was checked only by a size test that needs deno. The rows written in registry.ts are counted: the count
// only falls (move rows out to a packed file), and a new form goes in a file on the build's MUST_PACK list.
{
  const rows = (readFileSync("src/forms/registry.ts", "utf8").match(/^    id: "/gm) ?? []).length, MOST = 16;
  forEvery("size: no new form is written in registry.ts, which is built as code; a new row goes in a file that packs", [rows], n =>
    n <= MOST || `${n} form rows in src/forms/registry.ts, ${MOST} allowed: write the new row in a data file on MUST_PACK (scripts/build-agent.mjs), src/forms/more-us.ts for a federal form`);
}

// 2026-12-09 (the fixing task's re-read): two sentences were called gone that hadn't left. Macau's page sets "准照有效期："
// in one element and "自簽發日起為期兩年。" in the next, so the text read with a space the quote doesn't have; French customs
// answered 200 with its "Portail de secours" where the EORI page stands. The reader's own two functions, on those pages.
{
  const filler = "Les services en ligne de la douane restent accessibles depuis cette page pendant l'intervention. ".repeat(25);
  const cases: [string, string, string, boolean][] = [
    ["a Chinese sentence a tag splits is the same sentence", "norm", JSON.stringify(["准照有效期：自簽發日起為期兩年。", "備註/申請須知 准照有效期： 自簽發日起為期兩年。 網上預約"]), true],
    ["a Chinese sentence with other words is not", "norm", JSON.stringify(["准照有效期：自簽發日起為期兩年。", "臨時准照的有效期為六個月， 不可續期；"]), false],
    ["an English sentence still needs its own words", "norm", JSON.stringify(["The permit is valid for two years.", "The permit is valid for three years."]), false],
    ["a site's stand-in page while it is down is not a reading", "walled", JSON.stringify("Portail de secours | Portail de secours de la Direction Générale des Douanes et Droits Indirects " + filler), true],
    ["a real page of that length is a reading", "walled", JSON.stringify("Le numéro EORI " + filler), false],
    // 2026-12-11: Poland's Biznes.gov.pl answered 200 with its maintenance page, in Polish, and its KRS sentence was
    // called gone: a site's stand-in says so in the site's own language
    ["Poland's maintenance page is not a reading", "walled", JSON.stringify("Prace serwisowe | Biznes.gov.pl Prace serwisowe Strona Biznes.gov.pl jest czasowo niedostępna. Przepraszamy za niedogodności i prosimy o cierpliwość. " + "Portal Biznes.gov.pl powstał w ramach projektu Konto przedsiębiorcy, usługi online dla firm w jednym miejscu. ".repeat(15)), true],
    ["a real Polish page of that length is a reading", "walled", JSON.stringify("Musisz uzyskać wpis do rejestru przedsiębiorców w Krajowym Rejestrze Sądowym (KRS). " + "Rejestracja spółki odbywa się przez portal S24 lub system PRS. ".repeat(28)), false],
    ["a German, a Spanish and a Japanese stand-in are not readings", "walled", JSON.stringify("Wartungsarbeiten: Diese Seite ist vorübergehend nicht erreichbar. " + "Wir bitten um Ihr Verständnis und sind in Kürze wieder für Sie da. ".repeat(25)), true],
    ["nor a Spanish one", "walled", JSON.stringify("Sitio en mantenimiento. " + "Disculpe las molestias, volveremos en breve con todos los servicios. ".repeat(25)), true],
    ["nor a Japanese one", "walled", JSON.stringify("ただいまメンテナンス中です。" + "ご不便をおかけして申し訳ございません。しばらくしてからもう一度アクセスしてください。".repeat(40)), true],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nd=json.load(sys.stdin)\nprint(json.dumps([(m.norm(a[0]) in m.norm(a[1])) if f=='norm' else bool(m.walled(a)) for f,a in d]))"],
    { input: JSON.stringify(cases.map(c => [c[1], JSON.parse(c[2])])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a Chinese sentence a tag splits is found, and a site's stand-in page while it is down keeps the last reading", cases.map((c, i) => [c[0], c[3], got[i]] as const),
    ([name, want, out]) => out === want || `${name}: ${out === undefined ? "no output " + py.stderr.slice(0, 200) : out}`);
}

// 2026-12-11 (the fixing task's re-read): Louisiana's health department answered "HTTP Error 404" at every address, its
// home page included, and two of its pages were listed as moved, to be found at a new address that didn't exist. A page
// that answers 404 is moved only while its site's home page still answers (scripts/eval/proof-read.py whole_site).
{
  const cases: [string, string, string, Record<string, string>, boolean][] = [
    ["a page and its home page both 404: the site is down, nothing moved", "https://ldh.example.gov/page/619", "404", { "https://ldh.example.gov/": "404" }, true],
    ["a home page that refuses (403) or errors (503) is the same", "https://a.example.gov/x.pdf", "410", { "https://a.example.gov/": "503" }, true],
    ["a page gone from a site whose home page answers has moved", "https://www.tceq.example.gov/permitting/stormwater/industrial", "404", { "https://www.tceq.example.gov/": "200" }, false],
    ["a timeout or a wall on the page is not asked of the home page", "https://b.example.gov/x", "000", { "https://b.example.gov/": "404" }, false],
    ["a home page is not checked against itself", "https://c.example.gov/", "404", { "https://c.example.gov/": "404" }, false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nd=json.load(sys.stdin)\nout=[]\nfor url,status,roots in d:\n    m.SITES.clear(); out.append([bool(m.whole_site(url,status,lambda u,ua:(None,roots.get(u,'000')))), m.unread_note.__name__])\nprint(json.dumps(out))"],
    { input: JSON.stringify(cases.map(c => [c[1], c[2], c[3]])), encoding: "utf8" });
  const got: [boolean, string][] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a page that answers not found is moved only while its site's home page still answers", cases.map((c, i) => [c[0], c[4], got[i]?.[0]] as const),
    ([name, want, out]) => out === want || `${name}: ${out === undefined ? "no output " + py.stderr.slice(0, 200) : out}`);
  // and the committed log says so: no page is listed as moved whose note names its whole site
  const log = JSON.parse(readFileSync("scripts/eval/proof-log.json", "utf8")) as { id: string; note?: string }[];
  forEvery("re-read: a whole site answering not found is carried on its last-seen day, in those words", log.filter(e => /^the whole site answered/.test(e.note ?? "")),
    e => /^the whole site answered HTTP 4\d\d, its home page too, on \d{4}-\d\d-\d\d; last seen \d{4}-\d\d-\d\d$/.test(e.note ?? "") || `${e.id}: ${e.note}`);
}

// 2026-12-17 (the fixing task's re-read): Arizona's Corporation Commission answered 404 at six addresses while its
// home page still answered, then 503 with a maintenance notice at every address, then came back within the hour: 31
// sentences found that same day were listed as moved. A page that answered not found is asked once more when the run
// ends (scripts/eval/proof-read.py last_look), and only one still not found then is listed as moved.
{
  const Q = "A sentence of the agency's own, long enough to be told from the page around it.";
  const page = "x ".repeat(2000) + Q + " y".repeat(2000);
  const cases: [string, Record<string, [string | null, string]>, RegExp | null][] = [
    ["back with its sentence: read today, no note", { "https://az.example.gov/faqs": [page, "200"] }, null],
    ["503 now: a site in maintenance, carried, not moved", { "https://az.example.gov/faqs": [null, "503"] }, /^HTTP 503 on 2026-12-17; last seen 2026-12-16$/],
    ["no answer now: carried, not moved", { "https://az.example.gov/faqs": [null, "000"] }, /^HTTP 000 on 2026-12-17; last seen 2026-12-16$/],
    ["still 404 and its home page too: the whole site", { "https://az.example.gov/faqs": [null, "404"], "https://az.example.gov/": [null, "404"] }, /^the whole site answered HTTP 404, its home page too, on 2026-12-17; last seen 2026-12-16$/],
    ["still 404 with its home page up: still listed as moved", { "https://az.example.gov/faqs": [null, "404"], "https://az.example.gov/": [page, "200"] }, /^HTTP 404 on 2026-12-17; last seen 2026-12-16$/],
    ["a real page without the sentence: left as it was", { "https://az.example.gov/faqs": ["z ".repeat(4000), "200"] }, /^HTTP 404 on 2026-12-16; last seen 2026-12-16$/],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nq,cases=json.load(sys.stdin)\nout=[]\nfor pages in cases:\n    m.SITES.clear()\n    log=[{'id':'a','read':'https://az.example.gov/faqs','quote':q,'checked':'2026-12-16','method':'curl','found':True,'note':'HTTP 404 on 2026-12-16; last seen 2026-12-16'},{'id':'b','read':'https://other.example.gov/p','quote':q,'checked':'2026-12-10','method':'curl','found':True,'note':'HTTP 403 on 2026-12-16; last seen 2026-12-10'}]\n    asked=[]\n    def fetch(u,ua,pages=pages,asked=asked):\n        asked.append(u); return tuple(pages.get(u,[None,'000']))\n    m.last_look(log,fetch,'2026-12-17')\n    out.append([log[0].get('note'),log[0]['checked'],log[0]['found'],log[1]['note'],[u for u in asked if 'other' in u]])\nprint(json.dumps(out))"],
    { input: JSON.stringify([Q, cases.map(c => c[1])]), encoding: "utf8" });
  const got: [string | null, string, boolean, string, string[]][] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a page that answered not found is asked once more when the run ends, and is moved only if it is still not found", cases.map((c, i) => [c[0], c[2], got[i]] as const),
    ([name, want, out]) => (!!out && out[2] === true && (want ? want.test(out[0] ?? "") && out[1] === "2026-12-16" : out[0] === null && out[1] === "2026-12-17")
      && out[3] === "HTTP 403 on 2026-12-16; last seen 2026-12-10" && out[4].length === 0) || `${name}: ${out === undefined ? "no output " + py.stderr.slice(0, 300) : JSON.stringify(out)}`);
}

// 2026-12-09: Guangdong's portal draws its 企业开办 card by script, so the nightly sweep's plain reader got a long page
// without the sentence a browser had read there on 2026-12-02, and called it a changed rule: the nightly went red. Every
// night it also listed seven pages a browser had already read (Hong Kong's travel agent licence, Mississippi's food
// permits, Los Angeles County's plan check) for a person to open again. A sentence the proof log last saw only in a
// browser or by WebFetch is judged by that day: on a page drawn by script it is never reported as changed, and it is
// flagged three weeks before it lapses. A page with no script that no longer says it is still a changed rule.
{
  const log = JSON.parse(readFileSync("scripts/eval/proof-log.json", "utf8")) as Parameters<typeof browserSeen>[0];
  const seenBy = browserSeen(log);
  const day = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const LONG = `<html><head><script>window.__APP__ = {};</script></head><body>${PAD()}</body></html>`, SHORT = "<html><body><div id=app></div><script src=/app.js></script></body></html>";
  const latest = new Map<string, { read: string; quote: string; checked: string }>();
  for (const e of log) if (e.found && /^(browser|webfetch)$/.test(e.method ?? "") && e.quote.length >= 10 && e.checked > (latest.get(`${e.read}\n${e.quote}`)?.checked ?? "")) latest.set(`${e.read}\n${e.quote}`, e);
  forEvery("sweep: a sentence only a browser can read is never reported as changed; it is flagged three weeks before it lapses", [...latest.values()], e => {
    const p = seenBy({ id: "x", url: e.read, quote: e.quote, checked: "2026-12-31" }), at = (n: number, text: string) => sweepFinding(p, { status: 200, text }, day(e.checked, n), 90);
    const quiet = [at(1, LONG), at(1, SHORT), at(68, LONG)], soon = at(70, LONG), gone = at(95, SHORT), plain = at(1, PAD());
    return (p.browser === true && p.checked === e.checked && quiet.every(f => f === null) && soon?.kind === "unreachable" && soon.severity === "medium" && /stops being stated in 20 days/.test(soon.repro)
      && gone?.kind === "unreachable" && /no longer stated/.test(gone.repro) && plain?.kind === "drift") || `${e.read}: ${[...quiet, soon, gone, plain].map(f => f ? f.kind + "/" + f.severity : "none").join(", ")}`;
  });
}

// 2026-12-09: every night since Dec 2 the sweep listed Sweden's company registry page and Indiana's code PDF (four
// rows) as "draws itself by script" for a person to open, though the re-read's own reader found each sentence there
// the same day: the sweep's reader is served a script shell. A sentence the re-read found is judged by the re-read's day
// when this reader gets only a page drawn by script: quiet, then flagged three weeks before it lapses. A page with no
// script that no longer says it, and a long page without it, are still changed rules; a sentence the re-read never
// found is still listed.
{
  const log = JSON.parse(readFileSync("scripts/eval/proof-log.json", "utf8")) as Parameters<typeof browserSeen>[0];
  const seenBy = browserSeen(log), browserKeys = new Set(log.filter(e => e.found && /^(browser|webfetch)$/.test(e.method ?? "")).map(e => `${e.read}\n${e.quote}`));
  const day = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
  const SHELL = "<html><body><div id=app></div><script src=/app.js></script></body></html>", LONG = `<html><head><script>window.__APP__ = {};</script></head><body>${PAD()}</body></html>`;
  const latest = new Map<string, { read: string; quote: string; checked: string }>();
  for (const e of log) if (e.found && e.method === "curl" && e.quote.length >= 10 && !browserKeys.has(`${e.read}\n${e.quote}`) && e.checked > (latest.get(`${e.read}\n${e.quote}`)?.checked ?? "")) latest.set(`${e.read}\n${e.quote}`, e);
  // a sample across the log: every 25th sentence, and the five the sweep listed each night
  const named = ["https://bolagsverket.se/foretag/aktiebolag/startaaktiebolag.html", "https://iga.in.gov/ic/2026/Title_23/Article_0.5/Chapter_9.pdf"];
  const sample = [...latest.values()].filter((e, i) => i % 25 === 0 || named.includes(e.read));
  forEvery("sweep: a sentence the re-read found is not listed when the sweep's reader gets only a script shell; it is flagged three weeks before it lapses", sample, e => {
    const p = seenBy({ id: "x", url: e.read, quote: e.quote, checked: e.checked }), at = (n: number, text: string) => sweepFinding(p, { status: 200, text }, day(e.checked, n), 90);
    const quiet = at(1, SHELL), soon = at(70, SHELL), plain = at(1, PAD()), long = at(1, LONG);
    return (p.reread === e.checked && quiet === null && soon?.kind === "unreachable" && soon.severity === "medium" && /stops being stated in 20 days/.test(soon.repro)
      && plain?.kind === "drift" && long?.kind === "drift") || `${e.read}: ${[quiet, soon, plain, long].map(f => f ? f.kind + "/" + f.severity : "none").join(", ")}`;
  });
  forEvery("sweep: a sentence the re-read never found is still listed when the page draws itself by script", [["2026-12-09", "a sentence no reader has found here"]], ([d, quote]) => {
    const f = sweepFinding(seenBy({ id: "x", url: "https://example.gov/never-read", quote, checked: d }), { status: 200, text: SHELL }, day(d, 1), 90);
    return (f?.kind === "unreachable" && f.severity === "medium" && /draws itself by script/.test(f.repro)) || JSON.stringify(f);
  });
  forEvery("sweep: Sweden's and Indiana's sentences, listed each night until Dec 9, carry the re-read's reading", named, u => sample.some(e => e.read === u) || `${u}: the re-read has no curl reading of it in scripts/eval/proof-log.json`);
}

// 2026-12-05: Thailand's Revenue Department answered its VAT page's address with the page on some requests and its own
// "404" page on others, seconds apart. One retry called it gone on one run in three, and the page went on and off the
// moved list with each run. A sentence found before whose page now calls itself not found is asked a few more times
// (scripts/eval/proof-read.py read_again): found on any of them it is read; found on none, it is carried as before.
{
  const PAGE = "Value Added Tax. Any person who regularly supplies goods and has an annual turnover exceeding 1.8 million baht is subject to VAT.", GONE = "404 ข้อผิดพลาด | กรมสรรพากร";
  const cases: [string, string[], boolean, number][] = [
    ["the page on the third request", [GONE, GONE, PAGE, GONE], true, 3], ["the page at once", [PAGE], true, 1], ["the page on the last request", [GONE, GONE, GONE, PAGE], true, 4],
    ["never the page", [GONE, GONE, GONE, GONE, PAGE], false, 4], ["no answer, then the page", ["", PAGE], true, 2], ["the page without the sentence", ["Value Added Tax. Rates."], false, 4],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nout=[]\nfor seq in json.load(sys.stdin):\n    n=[0]\n    def fetch(ua, seq=seq, n=n):\n        t=seq[min(n[0],len(seq)-1)]; n[0]+=1\n        return (t or None, '200' if t else '000')\n    got=m.read_again(fetch, 'has an annual turnover exceeding 1.8 million baht is subject to VAT', wait=0)\n    out.append([got is not None, n[0]])\nprint(json.dumps(out))"], { input: JSON.stringify(cases.map(c => c[1])), encoding: "utf8" });
  const got: [boolean, number][] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a page that answers its address with a not-found page on some requests is asked again, at most four times, and read when any holds the sentence", cases.map((c, i) => [c[0], c[2], c[3], got[i]] as const), ([name, found, asks, is]) =>
    (!!is && is[0] === found && is[1] === asks) || `${name}: ${JSON.stringify(is)}, wanted ${found} after ${asks} requests${py.status ? " (" + py.stderr.slice(0, 300) + ")" : ""}`);
}

// 2026-12-01: "Düsseldorf", "Kraków", "München" and "Århus" matched no city (the place is read with its accents off, the
// names weren't), so each was planned as a US address; and 都柏林 (Dublin) read as Berlin, 威尼斯 (Venice) as Nice, because
// the shorter name sits inside the longer one. PROVED on every name of every city in the library.
forEvery("place: every name a city goes by is read as that city", WORLD_CITIES.flatMap(c => c.aliases.map(a => [c, a] as const)), ([c, a]) => {
  const got = worldPlaces(a + (c.state && c.country === "US" && !/,/.test(a) ? ", " + c.state : "")).city;
  return got?.code === c.code || `${c.en}'s name "${a}" reads as ${got ? got.en : "no city"}`; });
forEvery("place: a city's name typed without its accents is still that city", WORLD_CITIES.filter(c => /[^\x00-\x7f]/.test(c.en)), c => {
  const plain = unaccent(c.en), got = worldPlaces(plain + (c.country === "US" && c.state ? ", " + c.state : "")).city;
  return got?.code === c.code || !c.aliases.some(a => unaccent(a.toLowerCase()) === plain.toLowerCase()) || `${plain} reads as ${got ? got.en : "no city"}`; });

// 2026-12-01: Traditional Chinese used Taiwan's own vocabulary (软件 became 軟體, 登录 became 登入), so 繁 read as a
// different translation from 简. The founder wants one wording in both scripts. This runs the converter the site ships
// (site/vendor/opencc-cn2t.js) in the mode site/hant.js names, on words the two regions say differently.
{
  const mode = /Converter\(\{ from: "cn", to: "(\w+)" \}\)/.exec(readFileSync("site/hant.js", "utf8"))?.[1] ?? "";
  const pairs = [["软件", "軟件"], ["登录", "登錄"], ["信息", "信息"], ["视频", "視頻"], ["网络", "網絡"], ["默认", "默認"], ["文件", "文件"], ["在线", "在線"], ["打印", "打印"], ["用户", "用戶"],
    ["数据存储于", "數據存儲於"], ["鼠标", "鼠標"], ["服务器", "服務器"], ["短信", "短信"], ["通过", "通過"], ["这里", "這裡"], ["为了", "為了"], ["营业执照", "營業執照"], ["卫生许可图纸审查", "衛生許可圖紙審查"]];
  const node = spawnSync("node", ["-e", `globalThis.window=globalThis;require("./site/vendor/opencc-cn2t.js");const c=(globalThis.OpenCC||module.exports).Converter({from:"cn",to:${JSON.stringify(mode)}});console.log(JSON.stringify(${JSON.stringify(pairs.map(p => p[0]))}.map(c)))`], { encoding: "utf8" });
  const got: string[] = node.status === 0 ? JSON.parse(node.stdout) : [];
  forEvery("script: Traditional says what Simplified says, in the other characters", pairs.map((p, i) => [p[0], p[1], got[i]] as const), ([hans, want, is]) => is === want || `${hans} became ${is}, not ${want} (mode ${mode}${node.status ? ": " + node.stderr.slice(0, 120) : ""})`);
}

// 2026-12-07 (bug hunt): 繁 left every SVG's words in Simplified (the world map's country names, a chart's labels), and a
// slider's current value, a widget's kind and an option's label too: site/hant.js skipped <svg> whole and read six
// attributes. Runs site/hant.js on a small page with the real dictionary (scripts/hant-dom.mjs).
{
  const run = spawnSync("node", ["scripts/hant-dom.mjs"], { encoding: "utf8" });
  const got: Record<string, string> = run.status === 0 ? JSON.parse(run.stdout) : {};
  const want: [string, string][] = [["p", "這裡"], ["svgTitle", "美國"], ["svgText", "開業執照"], ["tspan", "衛生許可"], ["svgLabel", "門店地圖"], ["valuetext", "提交營業執照"],
    ["roledescription", "可拖動的卡片"], ["optionLabel", "營業執照"], ["placeholder", "這裡寫"], ["typed", "我们的门店"], ["svgStyle", ".a::after{content:'这里'}"], ["code", "这里"],
    // Dec 9: "5 天后到期" kept its Simplified 后 (OpenCC reads 天后, the goddess, as a word); 天后站 (Tin Hau) is still hers
    ["due", "5 天後到期。"], ["tinHau", "天后站"],
    // Dec 9, bug hunt: 今天后, 几十天后, a full-width １０ and 100 美元后 (OpenCC's 元后, an empress) kept 后; 天后宫 is still hers
    ["today", "今天後到期"], ["tens", "幾十天後"], ["wide", "１０天後"], ["wage", "支付工資超過 100 美元後 15 天內"], ["temple", "天后宮"]];
  forEvery("script: 繁 reaches every word on screen (an SVG's, a slider's value, an option's label) and never what people type or code", want, ([k, w]) =>
    got[k] === w || `${k} reads ${JSON.stringify(got[k])}, not ${w}${run.status ? " (" + run.stderr.slice(0, 160) + ")" : ""}`);
}

// 2026-12-09 (bug hunt): 0049300be read only an ASCII digit before OpenCC's 天后, and only in the browser: the search
// pages (scripts/hant.mjs) said "提交申請 22 天后即可開業" and "超過 100 美元后" (OpenCC's 元后, an empress), and the
// dictation converter's fallback (forHantReader) stored OpenCC's bare converter. One rule in three places; all agree.
{
  const cases: [string, string][] = [["提交申请 22 天后即可开业", "提交申請 22 天後即可開業"], ["支付工资超过 100 美元后 15 天内", "支付工資超過 100 美元後 15 天內"],
    ["超过 1 万美元后才须缴纳", "超過 1 萬美元後才須繳納"], ["今天后到期", "今天後到期"], ["几十天后", "幾十天後"], ["１０天后", "１０天後"], ["5 千元后", "5 千元後"],
    ["半天后", "半天後"], ["星期天后", "星期天後"], ["天后宫", "天后宮"], ["天后站", "天后站"], ["歌坛天后", "歌壇天后"], ["皇后区", "皇后區"],
    // 2026-12-25: every Traditional visa page said 免籤 (a label) for visa-free, and 要求籤證 for "requires a visa"
    ["免签", "免簽"], ["你们都免签。", "你們都免簽。"], ["可办理落地签。", "可辦理落地簽。"], ["电子签", "電子簽"], ["喀麦隆要求签证的外国公民", "喀麥隆要求簽證的外國公民"], ["变更签证类型", "變更簽證類型"], ["免签，落地签", "免簽，落地簽"], ["已签的文件", "已簽的文件"],
    ["标签", "標籤"], ["带标签的行", "帶標籤的行"], ["书签", "書籤"], ["抽签", "抽籤"], ["牙签", "牙籤"], ["求签", "求籤"], ["价签", "價籤"]];
  const run = spawnSync("node", ["--input-type=module", "-e", `const {toHant}=await import(${JSON.stringify(pathToFileURL("scripts/hant.mjs").href)});console.log(JSON.stringify(${JSON.stringify(cases.map(c => c[0]))}.map(toHant)))`], { encoding: "utf8" });
  const pages: string[] = run.status === 0 ? JSON.parse(run.stdout) : [];
  forEvery("script: the search pages' 繁 says 後 after a count, a day or an amount, and keeps 天后宫 hers", cases.map((c, i) => [...c, pages[i]] as const), ([hans, want, is]) =>
    is === want || `${hans} became ${is}, not ${want}${run.status ? " (" + run.stderr.slice(0, 160) + ")" : ""}`);
  const js = readFileSync("site/hant.js", "utf8"), mjs = readFileSync("scripts/hant.mjs", "utf8"), ts = readFileSync("src/hantText.ts", "utf8");
  const rule = (s: string) => (s.match(/\[[^\]]+\]\\s\*\)天后\(\?!\[[^\]]+\]\)/) || [""])[0] + (s.match(/\[[^\]]+\]\\s\*\)元后/) || [""])[0];
  forEvery("script: site/hant.js, scripts/hant.mjs and src/hantText.ts carry the same 后 rule", [["hant.js", js], ["hant.mjs", mjs]] as const, ([f, s]) =>
    (rule(s) !== "" && rule(s) === rule(ts)) || `${f}'s 后 rule differs from src/hantText.ts hantAfter`);
  const lot = (s: string) => (s.match(/\/\(\.\?\)籤\(\?=\(\.\?\)\)\/g, [^;]*?(\/\[標[^:]*\? m : a \+ "簽")/) || [])[1] ?? "";
  forEvery("script: and the same 簽 rule", [["hant.js", js], ["hant.mjs", mjs]] as const, ([f, s]) => (lot(s) !== "" && lot(s) === lot(ts)) || `${f}'s 簽 rule differs from src/hantText.ts hantAfter`);
  forEvery("script: forHantReader's converter goes through hantAfter", [ts], (s) => !/made\.tw = w\.OpenCC\.Converter/.test(s) || "forHantReader stores OpenCC's bare converter");
}

// 2026-12-07 (bug hunt): the storefront sign and the value report open in a window (or a file) /hant.js never runs in,
// so a 繁 reader printed them in Simplified. hantDoc writes them in Traditional, the business's names as typed.
{
  const ctx: Record<string, unknown> = {};
  new Function("globalThis", "window", "exports", "module", "define", readFileSync("site/vendor/opencc-cn2t.js", "utf8"))(ctx, ctx, undefined, undefined, undefined);
  const tw = (ctx.OpenCC as { Converter: (o: { from: string; to: string }) => (s: string) => string }).Converter({ from: "cn", to: "tw" });
  const cases: [string, string[], string[], string[]][] = [
    [`<!doctype html><html lang="zh-CN"><head><title>南记粉面</title></head><body><h1>执照与许可</h1><p>扫码查看南记粉面的执照状态，由快哉 Placetta 核实。</p></body></html>`, ["南记粉面"],
      ['<html lang="zh-Hant">', "執照與許可", "掃碼查看南记粉面的執照狀態", "<title>南记粉面</title>"], ["执照", "zh-CN"]],
    [`<!doctype html><html lang="zh"><body><h1>灣仔麵館</h1><p>快哉交付记录，截至 2026-12-07。</p></body></html>`, ["灣仔麵館"], ['<html lang="zh-Hant">', "灣仔麵館", "快哉交付記錄"], ["记录"]],
    [`<!doctype html><html lang="en"><body><p>Our licenses</p></body></html>`, ["Moonleaf Tea"], ['<html lang="en">', "Our licenses"], ["zh-Hant"]],
  ];
  forEvery("script: a page printed or kept for a 繁 reader is in Traditional, lang zh-Hant, the business's names as typed", cases, ([html, keep, has, not]) => {
    const out = hantDoc(html, tw, keep);
    const miss = has.filter(h => !out.includes(h)), extra = not.filter(n => out.includes(n));
    return (!miss.length && !extra.length) || `missing ${JSON.stringify(miss)}, still ${JSON.stringify(extra)}: ${out.slice(0, 200)}`;
  });
}

// 2026-12-02: a law page in Windows-1252 that declares no character set (planalto.gov.br) was read as UTF-8, every
// accented letter became a replacement mark, and its quote was "not on the page". Asks the reader's own decoder.
{
  const words = ["visto temporário para trabalho", "autorización para permanecer en el país", "Gewerbeanmeldung für Gaststätten", "plain ascii stays plain"];
  const py = spawnSync("python3", ["-I", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nw=json.loads(sys.argv[1])\nprint(json.dumps([[m.decode(('<p>'+x+'</p>').encode('cp1252')), m.decode(('<p>'+x+'</p>').encode('utf-8')), m.decode(('<meta charset=\"iso-8859-1\"><p>'+x+'</p>').encode('latin-1'))] for x in w]))", JSON.stringify(words)], { encoding: "utf8" });
  const got: string[][] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("re-read: a page keeps its accents in Windows-1252 with none declared, in UTF-8, and in a declared character set", words.map((w, i) => [w, got[i] ?? []] as const), ([w, g]) =>
    (g.length === 3 && g.every(t => t.includes(w))) || `"${w}" came back as ${JSON.stringify(g).slice(0, 160)}${py.status ? " (" + py.stderr.slice(0, 120) + ")" : ""}`);
}

/* Work visas (src/visas, 2026-12-01). The same rule as the forms library, PROVED on every route and every country:
   nothing is said without its sentence on record, and a country with no verified route is never answered. */
{
  const T = new Date().toISOString().slice(0, 10), codes = [...new Set(WORLD_COUNTRIES.map(c => c.code))].filter(c => c.length === 2);
  forEvery("visa: every route has both languages, an https source and its sentence on record as seen", VISAS, v =>
    (!!v.name.en && !!v.name.zh && !!v.who.en && !!v.who.zh && !!v.employer.en && !!v.employer.zh && /^https:\/\//.test(v.url) && /^https:\/\//.test(v.proof.read) && v.proof.quote.length >= 20
      && VISA_SOURCES.filter(x => x.id.startsWith(`visa:${v.id}`)).every(x => !!proofCurrent(x, T))) || `${v.id} is missing a language, a source or a current reading`);
  forEvery("visa: route ids are unique", [VISAS.map(v => v.id)], ids => new Set(ids).size === ids.length || "two routes share an id");
  // 2027-01-01: Chad's exempt list went from 22 names to 56 (most of Africa, and Kuwait), and the library quoted four names
  // in a row: two of the new names fell between them, so the re-read saw it that day. Anywhere else on the list it would
  // have seen nothing, and a Kenyan would have been sold a visa Chad doesn't ask for. A list read from a page is quoted
  // whole, in pieces that each begin where the last ended, and the e-Visa leaves out exactly the names on it.
  forEvery("visa: a list of nationalities read from a page is quoted whole, each piece beginning with the name the last ended on", VISAS.filter(v => v.listed), v => {
    const q = v.listed!.map(l => l.quote.trim().split(/\s+/));
    return (q.length > 0 && !!v.only?.nationals.length && v.listed!.every(l => l.read === v.proof.read)
      && q.every((w, i) => i === 0 || [1, 2, 3, 4].some(n => w.slice(0, n).join(" ") === q[i - 1].slice(-n).join(" ")))) || `${v.id}: its list has a gap between two pieces`; });
  // 2027-01-02: the next day the list was 15 names, all from the first 22: the 34 of January 1 were gone, and seven of the
  // first ones with them (Niger and Senegal among them). The whole quote saw it that day. Taking a name off is the
  // direction that strands somebody: told they need no visa, refused at the border. And the last piece had ended on the
  // list's last name, so a name added after it would have been seen by nothing: the pieces now run from the list's
  // heading to the button under it.
  forEvery("visa: Chad's exempt list is held as the page has it, and its e-Visa is for nobody on it", [["NG", true], ["CM", true], ["BJ", true], ["FM", true], ["TG", true], ["KE", false], ["KW", false], ["ZA", false], ["MA", false], ["NE", false], ["SN", false], ["US", false], ["CN", false], ["FR", false], ["TD", false]] as [string, boolean][], ([c, free]) => {
    const f = VISAS.find(v => v.id === "td-visa-free"), e = VISAS.find(v => v.id === "td-evisa");
    return (!!f?.listed && f.only?.nationals.length === 15 && new Set(f.only.nationals).size === 15 && f.only.nationals.includes(c) === free && !!e?.notFor && e.notFor.includes(c) === free && e.notFor.length === 15) || `${c}: free is not ${free}`; });
  forEvery("visa: Chad's list is quoted from its heading to the button under its last name, so a name added at either end is a sentence gone", [VISAS.find(v => v.id === "td-visa-free")], f =>
    (!!f?.listed?.length && f.listed[0].quote.startsWith("Les pays exemptés de visa : ") && f.listed[f.listed.length - 1].quote.endsWith(" Togo Fermer")) || "the list's first piece doesn't begin at its heading, or its last doesn't end past its last name");
  // 2026-12-03 (night): a compiled Python file was tracked, and a test run changed it under a rebase. The rule lived
  // only in .gitignore; this reads what git tracks.
  { const tracked = spawnSync("git", ["ls-files"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).stdout?.split("\n").filter(Boolean) ?? [];
    forEvery("repo: nothing a test writes is tracked (no __pycache__, no .pyc, no bundled .mjs test)", [tracked], fs => { const bad = fs.filter(f => /__pycache__|\.pyc$|^\.[a-z-]+-test\.mjs$/.test(f)); return !bad.length || `tracked: ${bad.slice(0, 5).join(", ")}`; }); }
  // 2026-12-03: "a work visa for Kazakhstan" found no country in its words, fell back to where the business is, and
  // was answered with the United States' routes. Every country is now named (src/visas/countries.ts).
  forEvery("visa: every country a person can name is understood as itself, in both languages, never as the business's own", ALL_COUNTRIES.filter(c => c.code !== "GE" && c.code !== "US"), c => {
    const en = visaAnswer(`work visa for an engineer in ${c.en}`, { home: "San Jose, CA", today: T }), plain = /^[\u4e00-\u9fff]+$/.test(c.zh);
    const zh = plain ? visaAnswer(`我想为一名工程师办理${c.zh}的工作签证`, { home: "San Jose, CA", today: T }) : null;
    return (en?.country === c.code && (!plain || zh?.country === c.code)) || `${c.en}: read as ${en?.country} (en) and ${zh?.country} (zh), not ${c.code}`;
  });
  forEvery("visa: a country with no verified route still gets a case, and its first step is to find the route at the government's own page", ALL_COUNTRIES.filter(c => !VISA_COUNTRIES.includes(c.code)).map(c => c.code), c => {
    const oc = openCase(c, "work");
    return (oc.steps.length >= 5 && /government's own page/.test(oc.steps[0]) && /government's own pages only/.test(oc.how) && !/H-1B|Blue Card|Employment Pass/.test(oc.steps.join(" "))) || `${c}: the open case is missing its first step or states a route`;
  });
  forEvery("visa: Hong Kong, Macau and Taiwan residents in the mainland are not sent to the foreigners' work permit, and a mainland resident in Hong Kong is not sent to the GEP", [["HK", "CN", "cn-hk-mo-tw", "cn-work-permit"], ["MAC", "CN", "cn-hk-mo-tw", "cn-work-permit"], ["TW", "CN", "cn-hk-mo-tw", "cn-work-permit"], ["CN", "HK", "hk-asmtp", "hk-gep"], ["US", "CN", "cn-work-permit", "cn-hk-mo-tw"]] as const, ([from, to, want, never]) => {
    const ids = visaRoutes({ to, from, today: T }).map(x => x.route.id);
    return (ids.includes(want) && !ids.includes(never)) || `${from} in ${to}: got ${ids.join(", ")}`;
  });
  forEvery("visa: a country with no verified route is never answered, in words or instantly", codes.filter(c => !VISA_COUNTRIES.includes(c)), c => {
    const en = WORLD_COUNTRIES.find(x => x.code === c)!.en, q = `What work visa does an employee need in ${en}?`, a = visaAnswer(q, { today: T });
    return ((!a || (a.covered === false && a.routes.length === 0 && /verified/.test(a.text.en))) && instantLane(q, { today: T }) === null) || `${en}: answered without a verified route`; });
  forEvery("visa: an answer names only that country's routes, each with its source and the day it was seen", VISA_COUNTRIES, c => {
    const a = visaAnswer(`What work visa does an employee need in ${visaCountryName(c).en.replace(/^the /, "")}?`, { today: T });
    if (!a || !a.covered) return `${c}: no answer though a route is on record`;
    const mine = a.routes.every(id => { const v = VISAS.find(x => x.id === id)!; return v.country === c || !!v.countries?.includes(c); });
    return (a.country === c && mine && a.sources.length >= a.routes.length && a.sources.every(s => /^https:/.test(s.url) && !!s.quote && !!s.read)) || `${c}: a route from elsewhere, or a source without its sentence`; });
  forEvery("visa: a route for other nationals only is left out, and offered to its own", [["CN", false], ["IN", false], ["CA", true], ["MX", true]] as const, ([from, want]) =>
    visaRoutes({ to: "US", from, today: T }).some(x => x.route.id === "us-tn") === want || `TN for ${from} should be ${want}`);
  forEvery("visa: once a route's sentence is older than the proof window it is not named", VISA_COUNTRIES, c => visaRoutes({ to: c, today: "2031-01-01" }).length === 0 || `${c}: a route named on a reading years old`);
  forEvery("visa: a trip gets visitor routes only, work gets work routes only, and a country without one says so", [...new Set([...VISA_COUNTRIES, ...VISIT_COUNTRIES])], c => {
    // "Georgia" alone is the US state for these customers (src/visas/countries.ts), so the country is asked for by its full name
    const n = c === "GE" ? "the country of Georgia" : visaCountryName(c).en.replace(/^the /, ""), trip = visaAnswer(`What visa does our buyer need for a business trip to ${n}?`, { today: T }), work = visaAnswer(`What work visa does an employee need in ${n}?`, { today: T });
    const kinds = (a: typeof trip) => (a?.routes ?? []).map(id => VISAS.find(v => v.id === id)!.kind);
    return (!!trip && trip.purpose === "visit" && trip.covered === VISIT_COUNTRIES.includes(c) && kinds(trip).every(k => k === "visit")
      && !!work && work.purpose === "work" && work.covered === VISA_COUNTRIES.includes(c) && kinds(work).every(k => k !== "visit")) || `${n}: a trip and a job got the wrong routes`; });
  forEvery("visa: where a country restricts immigration advice the case goes to a licensed partner, and no firm is claimed", VISA_COUNTRIES, c => {
    const restricted = !!adviserRule(c, T), h = handling(c, T);
    return (h.by === (restricted ? "partner" : "prepare") && (!restricted || /No firm is named yet/.test(h.text.en))) || `${c}: handled by ${h.by}`; });
  {
    const IN: Record<string, string> = { US: "", HK: " in Hong Kong", MO: " in Macau", CN: " in mainland China", "CN-SH": " in Shanghai", "CN-BJ": " in Beijing", "CN-SZ": " in Shenzhen", "CN-GD": " in Guangzhou", "CN-WH": " in Wuhan", GB: " in the UK", CA: " in Canada", FR: " in France" };
    const whereOf = (m: (typeof MAJOR)[number]) => m.state ? (m.country === "US" ? ` in ${m.short.replace(/ money transmitter license$/, "")}${m.state === "WA" ? " State" : ""}` : IN[m.state]) : IN[m.country];
    const countryOfQuote = new Map<string, string>(MAJOR.flatMap(m => [[m.proof.quote, m.country] as [string, string], ...(m.more ?? []).map(x => [x.proof.quote, m.country] as [string, string])]));
    const today = new Date().toISOString().slice(0, 10);
    forEvery("major license: every one is stated by a sentence seen at its source, in both languages, in its own place, and says what it leaves out", MAJOR, m => {
      const a = majorAnswer(`Do I need a ${m.short}${whereOf(m)}?`, { today });
      return (!!MAJOR_SOURCES.find(x => x.id === `major:${m.id}`) && /^https:\/\//.test(m.proof.read) && !!m.name.zh && !!m.who.zh && m.asks.test(m.short)
        && !!a && a.license.country === m.country && !!a.text.zh && a.sources.every(c => !!c.quote && !!c.read) && a.sources.some(c => c.quote === m.proof.quote)
        && (a.license.id !== m.id || !m.notYet || a.text.en.includes(m.notYet.en)) && /not a lawyer/.test(a.text.en)) || m.id; });
    forEvery("major license: a state's or a city's entry is stated only when the question names that state or city", MAJOR.filter(m => m.state), m => {
      const a = majorAnswer(m.country === "US" ? "Do I need a money transmitter license?" : "Do I need a business licence to open a shop in mainland China?", { today });
      return (!!a && !a.text.en.includes(m.short) && !a.sources.some(c => c.quote === m.proof.quote)) || m.id; });
    forEvery("major license: a question about one place (US, Hong Kong, Macau, mainland China) is never answered from another place's law", MAJOR, m => {
      for (const P of ["US", "HK", "MO", "CN"]) {
        if (P === m.country || (P === "US" && /shanghai|beijing|shenzhen|guangdong|wuhan|hong kong|maca|\buk\b/i.test(m.short))) continue;
        const a = majorAnswer(`Do I need a ${m.short}${IN[P]}?`, { today });
        if (a && (a.license.country !== P || a.sources.some(c => countryOfQuote.get(c.quote) !== P))) return `${m.id} asked in ${P}`;
      }
      return true; });
    // Dec 3: "register a trademark in the EU" was answered with the United States' rules, because a question that named no
    // held place fell back to the US; and "注册香港商标" was answered with company registration, because 注册 names both.
    forEvery("major license: a place that is named and not held is never answered from another place's law", ["the EU", "Europe", "France", "Spain", "Germany", "Singapore", "Australia", "Mexico", "Brazil", "Malaysia", "Dubai", "Saudi Arabia", "Japan", "Korea", "欧盟", "新加坡", "日本"], place =>
      ["register a trademark", "incorporate a company", "get a money transmitter license", "注册商标", "注册公司"].every(w => {
        // a place the library has since taken in (France's trademark, Dec 4) may answer with its own law, never another's
        const a = majorAnswer(`How do I ${w} in ${place}?`, { today }), own = MAJOR_PLACE.find(([, re]) => re.test(place))?.[0];
        return a === null || (a.license.country === own && a.sources.every(c => countryOfQuote.get(c.quote) === own));
      }) || place);
    forEvery("major license: a trademark question is answered by the trademark entry alone, a company question never by it", MAJOR.filter(m => m.id.endsWith("-trademark")), m => {
      const a = majorAnswer(`How do I register a trademark${whereOf(m)}?`, { today }), z = majorAnswer(`注册商标${whereOf(m)}`, { today }), c = majorAnswer(`How do I register a company${whereOf(m)}?`, { today });
      return (!!a && a.license.id === m.id && a.sources.every(s => countryOfQuote.get(s.quote) === m.country) && !/company (registration|incorporation)/i.test(a.text.en.split("\n")[0])
        && !!z && z.license.id === m.id && (!c || !c.license.id.endsWith("-trademark"))) || m.id; });
    // 2026-12-09: a patent question was answered "I prepare the application from your business facts" (the library's line
    // for every licence) and given the job "Prepare the application", and a design patent question got the provisional,
    // which a design can't use. A patent's answer and its job say the inventor or a registered practitioner writes and
    // files it (35 U.S.C. 33); a design question gets the design entry.
    forEvery("patents: no answer or job says Odelia prepares a patent application, and a design never gets the provisional",
      ["How do I file a patent for my tea cup?", "Do I need a patent?", "Can you file a patent for us?", "Do I need a nonprovisional patent application?", "我想申请专利", "我想給我的茶杯申請專利",
       "Can you file a design patent for our bottle?", "外观设计专利怎么申请", "外觀設計專利要多少錢"], q => {
        const a = majorAnswer(q, { today });
        if (!a) return `${q}: no answer`;
        const design = /design|外观|外觀/i.test(q), jobs = [a.license, ...MAJOR.filter(m => m.id.includes("patent"))].map(licenseSteps);
        const prepares = /\bI prepare the application\b|prepares? (?:the|your|a) patent application|Placetta (?:prepares|files)/i.test(a.text.en) || /根据您的企业资料准备申请/.test(a.text.zh)
          || jobs.some(j => j.steps.some(x => /^Prepare the application/.test(x)));
        return (!prepares && /I don't (?:draw, )?write or file patent applications/.test(a.text.en) && /我不(?:绘制、不)?撰写/.test(a.text.zh)
          && (!design || (a.license.id === "us-design-patent" && !/provisional application: it needs no formal claims/.test(a.text.en)))) || `${q}: ${a.license.id}`; });
    forEvery("major license: New Mexico is a US state, Mexico is a country not held", ["Do I need a money transmitter license"], q =>
      (majorAnswer(`${q} in New Mexico?`, { today })?.license.country === "US" && majorAnswer(`${q} in Mexico?`, { today }) === null) || q);
    // Dec 2: Zhejiang's portals could not be read from anywhere; a Hangzhou question got the national rules as if they
    // were the whole answer. It now says the local steps aren't stated; Wuhan's own services page could be read.
    forEvery("major license: a Zhejiang question says its local portal wasn't read; a Wuhan one gets Wuhan's services", ["Open a milk tea shop in Hangzhou", "在杭州开奶茶店需要什么执照？", "Open a restaurant in Ningbo, Zhejiang", "Open a milk tea shop in Wuhan", "在武汉开餐厅要什么执照"], q => {
      const a = majorAnswer(q, { today }), wh = /wuhan|武汉/i.test(q);
      return (!!a && a.license.country === "CN" && /Zhejiang's own government service portal/.test(a.text.en) !== wh && /浙江本地/.test(a.text.zh) !== wh
        && a.sources.some(c => c.quote === "小餐饮经营许可（核发）") === wh) || q; });
    // Dec 2: "Do I need a licence to open a milk tea shop in Shenzhen?" waited about 13 seconds for the model because
    // "open a" read as a job; abroad it is a licence question the library answers at once. Orders still go to the model.
    forEvery("instant lane: a licence question about opening abroad is answered from the library, an order abroad or a US opening is not", [
      ["Do I need a license to open a milk tea shop in Shenzhen?", true], ["What do I need to open a bakery in Hong Kong?", true], ["在上海开公司需要什么？", true], ["澳门开餐厅要什么牌照？", true],
      ["Can you prepare the application for a Hong Kong liquor licence?", false], ["File the Shenzhen food licence for us", false], ["Do I need a license to open a milk tea shop in Flushing?", false], ["Open a restaurant in Macau and apply for the licence.", false],
    ] as [string, boolean][], ([q, fast]) => (!!instantLane(q, { today }) === fast) || q);
    forEvery("major license: a sentence older than the proof window is not stated", MAJOR, m => majorAnswer(`${m.short}${whereOf(m)}`, { today: "2031-01-01" }) === null || m.id);
    // Dec 2: www.gov.mo (and www.gov.kz) failed the government-host check: www. was stripped and the pattern wanted a dot
    // before gov, so a licence Odelia read on Macau's own portal couldn't be saved. Every source the libraries cite counts.
    forEvery("agency hosts: every page the licence and visa libraries cite counts as an agency's", [...MAJOR_SOURCES, ...VISA_SOURCES], x => agencyUrlOk(x.read) || x.read);
    // Dec 3: a renewal rule added from an agency's page carries the sentence that states it, and stays only while that
    // sentence is still seen there (the nightly re-read, `renews:` rows). A rule without its sentence is not kept.
    forEvery("renewal rule: one read on the agency's page carries its sentence, seen at its source within the proof window, and can be watched", FORMS.filter(f => f.renewsProof), f => {
      const p = f.renewsProof!, c = renewalCycle(f.renews?.en), zh = renewalCycle(f.renews?.zh);
      return (!!f.renews?.en && !!f.renews.zh && agencyUrlOk(p.read) && /^https:\/\//.test(p.read) && p.quote.trim().split(/\s+/).length < 25 && /^\d{4}-\d{2}-\d{2}$/.test(p.checked)
        && !!proofCurrent(p, today) && JSON.stringify(c) === JSON.stringify(zh)) || `${f.id}: its renewal sentence isn't current at ${p.read}, or the two languages give different cycles`; });
    // Dec 10: a file in the documents table but not in the saved state was invisible to Odelia's server runs, so she asked for it
    await forAll("stored files: every row is in Documents once, the state's own copy wins, and nothing else changes", r => { const n = int(r, 0, 12); return { rows: Array.from({ length: n }, (_, i) => i), listed: Array.from({ length: n }, (_, i) => i).filter(() => r() < 0.4), own: int(r, 0, 3) }; }, ({ rows, listed, own }) => {
      const row = (i: number): StoredRow => ({ id: `r${i}`, app_id: null, filing_id: null, name: `f${i}.pdf`, path: `w/${i}`, size: 1, source: "customer", created_at: "2026-12-01" });
      const doc = (id: string, path?: string) => ({ id, name: id, kind: "pdf" as const, size: 1, by: "you" as const, at: "2026-12-01", tag: { en: "", zh: "" }, ...(path ? { path } : {}) });
      const w = { docs: [...listed.map(i => doc(`d${i}`, `w/${i}`)), ...Array.from({ length: own }, (_, i) => doc(`own${i}`))], x: 1 }, got = withStored(w, rows.map(row));
      const paths = got.docs.map(d => d.path).filter(Boolean);
      return (paths.length === rows.length && new Set(paths).size === rows.length && listed.every(i => got.docs.some(d => d.id === `d${i}`)) && got.docs.length === rows.length + own && withStored(got, rows.map(row)) === got) || JSON.stringify(got.docs); });
    // Dec 10: "EIN" matched "Reinspection.pdf" and "IRS" matched "First invoice.pdf": a short word inside a longer one
    forEvery("agency asks: a paper's short name never matches inside a longer word", ["Reinspection.pdf", "First invoice.pdf", "Coin laundry.pdf", "Release form.pdf", "Neighborhood letter.pdf", "Design.pdf", "Business plan.pdf", "Codeine.pdf"].flatMap(name => ["a copy of the IRS letter with your EIN", "the COI", "the lease", "the hood report", "the sign plan", "a floor plan", "the menu"].map(ask => ({ name, ask }))), ({ name, ask }) =>
      answerAsks([ask], { business: "b", facts: [], fields: [], docs: [{ id: "d", name, path: "w/d" }] }).answers.length === 0 || `${ask}: ${name}`);
    // Dec 10: "nothing to sign" was read as "nothing declared", and a filing that states its answers are true passed Autopilot
    forEvery("declares: a filing with no signature line that states it's true waits for the owner, and its sentences are current at their source", Object.entries(DECLARES), ([id, d]) =>
      (!!formById(id) && signPath(id) === "tap" && [d.says, ...(d.renews ? [d.renews] : [])].every(p => agencyUrlOk(p.read) && p.quote.trim().split(/\s+/).length < 25 && !!proofCurrent(p, today))) || id);
    // ...and every other filing marked "nothing to sign" was read: the seller's permit, New York's sales tax registration,
    // FinCEN's report and FDA's device registration all carry one. One that goes alone was read and shown to state nothing.
    forEvery("silent: a filing with nothing to sign goes alone only when it was read and states nothing, its page is current, and nobody filed it under both", Object.entries(SIGN as Record<string, { s: string }>).filter(([, r]) => r.s === "none").map(([id]) => id), id => {
      const quiet = Object.prototype.hasOwnProperty.call(SILENT, id) ? SILENT[id] : undefined, says = Object.prototype.hasOwnProperty.call(DECLARES, id);
      if (ownerOnly(id) || /^insp-|^sj-building-final$/.test(id)) return !quiet || id;   // the owner's own to send, or a booking
      if (signPath(id) === "tap") return (!quiet && says) || `${id}: nobody has read it for a statement`;
      return (!says && !!quiet && agencyUrlOk(quiet.says.read) && !!proofCurrent(quiet.says, today) && !new RegExp(quiet.lacks, "i").test(quiet.says.quote)) || id; });
    // the words that would put one back with the owner, each caught, and a form's ordinary words not
    forEvery("silent: a page that starts asking for a statement is caught, and ordinary words aren't", [["I hereby certify that the above is correct", true], ["Applicant Signature: ____", true], ["under penalty of perjury", true], ["We declare that", true], ["is true and correct", true], ["Signed by the owner", true],
      ["Food Service Manager Certificate", false], ["Certificate of Occupancy", false], ["Design of the kitchen", false], ["Assumed Name Certificate", false], ["is this true?", false]] as const, ([t, want]) => new RegExp(STATEMENT_WORDS, "i").test(t.toLowerCase()) === want || t);
    // Dec 10: a card the owner had just been emailed about was told again the next morning as new
    await forAll("told once: what a notice named is never news the next morning, and what none named always is", r => { const all = ["a:1", "a:2", "doc:x", "late:y"]; return { waiting: all.filter(() => r() < 0.7), named: all.filter(() => r() < 0.5), ago: int(r, 0, 30) }; }, ({ waiting, named, ago }) => {
      const now = "2026-12-10", at = new Date(Date.parse(now + "T12:00:00Z") - ago * 864e5).toISOString();
      const t = toldOf([{ body: { en: "x", zh: "x", keys: named }, created_at: at }], waiting, now), fresh = waiting.filter(k => !named.includes(k));
      if (!waiting.length) return t.first === null || "nothing waits";
      if (!fresh.length) return t.first === at || JSON.stringify(t);
      return (t.first === null && JSON.stringify(t.news ?? waiting) === JSON.stringify(fresh)) || JSON.stringify(t); });
    // Dec 10: a run whose filing Autopilot had sent told its owners one item was waiting, by email and by text
    forEvery("waiting: a run announces as waiting only cards still up and not Autopilot's", [0, 1, 2, 3, 4, 5, 6, 7], m => {
      const all = ["a", "b", "c"], approvals = all.filter((_, i) => m & (1 << i)).map((id, i) => ({ id, ...(i % 2 ? { autopilot: { grant: "g" } } : {}) }));
      const out = stillWaiting({ approvals }, all);
      return JSON.stringify(out) === JSON.stringify(approvals.filter(a => !("autopilot" in a)).map(a => a.id)) || m; });
    // Dec 7: the day after the sources were re-read, every guide page was re-dated "Updated" today with nothing changed:
    // "Sources checked December 6" had been the same text as the page's own day on the 6th, and was masked with it. A
    // page keeps its day while what it says is the same, whatever day its sources were checked, and states both days truly.
    forEvery("guide page: its Updated day moves only when what it says changes, and the day its sources were checked is stated as it is", ["2026-12-06", "2026-12-31", "2027-01-01", "2027-02-28", "2028-02-29", "2026-11-09"].flatMap(d => (["en", "zh"] as const).map(l => [d, l] as const)), ([built, l]) => {
      const next = (iso: string, n: number) => new Date(Date.parse(iso + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
      const page = (today: string, seen: string, says = "takes 5 filings") => `<meta content="${today}"><p>Updated ${fmtDay(today, l)}</p><p>Sources checked ${seenDay(seen, l)}</p><p>${says}</p>`;
      const first = datedPage(page(built, built), built, undefined), prev = { h: first.h, d: first.d };
      const has = (out: string, updated: string, seen: string) => out === `<meta content="${updated}"><p>Updated ${fmtDay(updated, l)}</p><p>Sources checked ${fmtDay(seen, l)}</p><p>takes 5 filings</p>`;
      for (const n of [1, 2, 30]) {
        const later = next(built, n), same = datedPage(page(later, built), later, prev), rechecked = datedPage(page(later, later), later, prev), changed = datedPage(page(later, built, "takes 6 filings"), later, prev);
        if (same.d !== built || !has(same.out, built, built)) return `${n} days on with nothing changed: dated ${same.d}`;
        if (rechecked.d !== built || !has(rechecked.out, built, later)) return `${n} days on, sources checked again: dated ${rechecked.d}, ${rechecked.out}`;
        if (changed.d !== later) return `${n} days on, saying something new: still dated ${changed.d}`;
      }
      return has(first.out, built, built) || first.out; });
    // Dec 5: the filing card hid "Yes" as "••••" under "Do you have employees working in California?": the secret
    // labels' pattern had "e?in" for EIN, which also reads the word "in". A value is hidden only when its label names a
    // secret, and then it shows its last four.
    forEvery("filing card: an answer is hidden only when its question names a secret, and then shows its last four", [
      ...["Do you have employees working in California?", "Is the business located in a city?", "Employees in the US", "Opening in (month)", "Sign in name", "Business type", "Started in (MM/YYYY)", "Operates in more than one county?", "Food handler cards in hand"].map(l => [l, "Yes", "Yes"] as const),
      ...["SSN", "Social Security Number", "EIN", "FEIN", "ITIN", "Tax ID", "Bank account number", "Routing number", "Card number", "License number"].map(l => [l, "12-3456789", "•••6789"] as const),
    ], ([label, value, want]) => masked(label, value) === want || `${label}: ${masked(label, value)}`);
    // Dec 10 (bug hunt): the card's secret labels were English only, so an agency form's own label ("Soc. Sec. No.",
    // "SS#", "Passport No.", "DL#", "Acct #") or one in another language (社會安全號碼, "Número de cuenta", 여권 번호) showed
    // the whole number; the worker's log (worker/filer test "the live log hides only what a secret line holds") reads
    // the same test.
    forEvery("filing card: an identifying number's line in any language or agency's wording shows only its last four", [
      "Soc. Sec. No.", "SS#", "S.S.N.", "OwnerSSN1", "Passport number", "Passport No.", "Driver's License No.", "Drivers licence number", "DL#", "Acct #", "IBAN", "ID number", "Taxpayer Identification Number", "Employer Identification Number",
      "Número de Seguro Social", "Número de cuenta", "Número de ruta", "Pasaporte", "Licencia de conducir", "Numéro de passeport", "Numéro de compte", "Reisepassnummer", "Kontonummer", "Führerscheinnummer", "Số tài khoản", "Số hộ chiếu",
      "社會安全號碼", "社会安全号码", "身份证号码", "身分證字號", "护照号码", "護照號碼", "驾照号码", "銀行帳戶號碼", "银行账号", "卡号", "주민등록번호", "여권 번호", "계좌번호", "パスポート番号", "口座番号", "Номер паспорта",
    ], l => masked(l, "E12345678") === "•••5678" || `${l}: ${masked(l, "E12345678")}`);
    // Dec 5: Los Angeles County's health permit went from "Every year." to "Every year by June 30." with the county's
    // sentence, and its Chinese line ("每年 6 月 30 日前。") read as no date at all: only the English form of a yearly
    // date was known. A yearly date reads the same in both languages, for every day of the year.
    forEvery("renewal rule: a yearly date reads the same in English and Chinese", ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].flatMap((mo, i) => [1, 15, 28, 30, 31].map(d => [mo, i + 1, d] as const)), ([mo, n, d]) => {
      const en = renewalCycle(`Every year by ${mo} ${d}.`), zh = renewalCycle(`每年 ${n} 月 ${d} 日前。`), zh2 = renewalCycle(`每年${n}月${d}日前续期`);
      return (JSON.stringify(en) === JSON.stringify({ month: n, day: d }) && JSON.stringify(zh) === JSON.stringify(en) && JSON.stringify(zh2) === JSON.stringify(en)) || `${mo} ${d}: ${JSON.stringify(en)} / ${JSON.stringify(zh)} / ${JSON.stringify(zh2)}`; });
    // Dec 9: a renewal came up with the store's lines empty, or with "New" and last year's receipts in it
    forEvery("renewal: on every renewing form, last time's lasting answers come over, the form's renewal choice is picked, and a figure, fee, filing date or declaration never does", FORMS.filter(f => f.renews && f.fields.length), f => {
      const line = (x: { id: string; label: { en: string; zh: string }; options?: string[] }, value: string) => ({ id: x.id, label: x.label, value });
      const old = { id: "o", name: f.title, agency: f.agency, level: f.level, status: "approved", official: f.id, fees: [], est: f.title, source: { label: "", url: "" }, checklist: [], fields: f.fields.map(x => line(x, x.options?.[0] ?? `last ${x.id}`)) } as unknown as Application;
      const got = carryForward(old, f.fields.map(x => line(x, "")), { official: f.id }).fields;
      const bad = f.fields.find((x, i) => { const v = got[i].value, o = x.options ?? []; return o.length <= 8 && o.some(y => /^new\b/i.test(y)) && o.some(y => /^renew/i.test(y)) ? !/^renew/i.test(v) : oneTime(x.label) ? v !== "" : v !== old.fields[i].value; });
      return !bad || `${f.id}: ${bad.label.en}`; });
    // Dec 9 (bug hunt): the carry-over rule read its words in English and Simplified Chinese only, and missed a check's
    // amount, a twelve-month tax estimate, a tax return's "initial year" and a bare "Date". A Hong Kong owner's 牌照費用,
    // 簽署日期 or 營業額, a Spanish "Fecha de solicitud" or "Tarifa", a French "Frais", a Japanese 申請日 and a Korean 수수료
    // came over from last time; so did a 保險證明, a "Certificado de seguro" or a 検査報告 on the checklist, and a 員工人數 with
    // no ask to confirm.
    forEvery("renewal: a figure, fee, date or declaration in any language the owner writes is left open, and what stays true still comes over", [
      ...["Check enclosed for", "Estimated tax liability for the first twelve months of business", "Initial year of the reporting corporation?", "Date", "DATE", "Amount enclosed", "Money order amount",
        "牌照費用", "簽署日期", "申請日期", "營業額", "總收入", "簽名", "有效期至", "本人聲明以上資料屬實", "支票金額", "随附支票金额", "开业首 12 个月的预估纳税额", "是否为申报公司首个年度？",
        "Fecha de solicitud", "Fecha de la firma", "Tarifa de la licencia", "Cuota anual", "Ingresos brutos", "Ventas anuales", "Fecha de vencimiento", "Firma del solicitante", "Declaro que la información es verdadera",
        "Date de la demande", "Frais de dossier", "Chiffre d'affaires", "Date d'expiration", "Je certifie l'exactitude des informations",
        "Datum der Unterschrift", "Gebühr", "Umsatz", "Gültig bis",
        "申請日", "署名", "手数料", "売上高", "有効期限", "신청일", "서명", "수수료", "매출액", "유효기간"].map(l => [l, true] as const),
      ...["Business name", "Date of incorporation", "Fecha de constitución", "Nombre de la empresa", "Firma (razón social)", "Gründungsdatum", "Firma", "設立年月日", "生年月日", "營業地址", "負責人姓名", "Número de asientos", "Nombre de places assises", "商號名稱", "Contact person for this submission: first and last name"].map(l => [l, false] as const),
    ], ([l, want]) => oneTime({ en: l, zh: l }) === want || `${l}: ${!want ? "left open" : "carried"}`);
    forEvery("renewal: a head count in any language waits for the owner's yes, and a dated document is asked for again", [
      ...["員工人數", "僱員人數", "Número de empleados", "Nombre d'employés", "Anzahl der Mitarbeiter", "従業員数", "직원 수"].map(l => ["count", l] as const),
      ...["保險證明", "檢查報告", "營業執照", "Certificado de seguro", "Informe de inspección", "Licencia municipal", "Attestation d'assurance", "Versicherungsnachweis", "保険証券", "検査報告書", "보험 증명서"].map(l => ["doc", l] as const),
    ], ([kind, l]) => {
      const bi = { en: l, zh: l };
      if (kind === "count") {
        const old = { id: "o", name: bi, status: "approved", fields: [{ id: "n", label: bi, value: "8", from: { en: "You told me", zh: "你告诉我的" } }], checklist: [] } as unknown as Application;
        const got = carryForward(old, [{ id: "n", label: bi, value: "" }]).fields[0];
        return (got.value === "8" && got.confirm === true) || `${l}: ${JSON.stringify(got)}`;
      }
      const old = { id: "o", name: bi, status: "approved", fields: [], checklist: [{ id: "c0", label: bi, state: "done", doc: "d1" }] } as unknown as Application;
      const got = carryDocs(old, [{ id: "c0", label: bi, state: "missing" }], [{ id: "d1" } as never])[0];
      return got.state === "missing" || `${l}: carried`;
    });
    forEvery("renewal: \"None\" in any language under a one-time line is still the business's answer", ["None", "N/A", "無", "沒有", "没有", "Ninguno", "Ninguna", "No aplica", "Aucun", "Keine", "なし", "없음", "None."], v => {
      const bi = { en: "License fee paid ($)", zh: "已付执照费（美元）" };
      const old = { id: "o", name: bi, status: "approved", fields: [{ id: "f", label: bi, value: v }], checklist: [] } as unknown as Application;
      return carryForward(old, [{ id: "f", label: bi, value: "" }]).fields[0].value === v || `${v}: left open`; });
    forEvery("renewal: one filed or approved for this expiry is in hand, any other isn't", ["filing", "review", "approved", "draft", "needs", "todo", "ready", "waiting"].flatMap(status => [undefined, "requested", "submitted", "accepted", "rejected", "needs_info"].flatMap(st => [-400, -181, -180, -1, 30].map(days => ({ status, st, days })))), ({ status, st, days }) => {
      const E = "2027-06-30", decided = new Date(Date.parse(E) + days * 864e5).toISOString().slice(0, 10);
      const got = renewalInHand([{ id: "r", renewalOf: "x", status, ...(st ? { filed: { status: st, ...(st === "accepted" ? { decided } : {}) } } : {}) }], "x", E);
      const want = st === "rejected" || st === "needs_info" ? null : st === "accepted" ? (days >= -180 ? "approved" : null) : status === "filing" || status === "review" ? "agency" : null;
      return got === want || `${status}/${st}/${days}: ${got}, not ${want}`; });
    // Dec 9: 60 forms' Chinese renewal lines read as no rule while their English lines read one ("每年续期（35 美元）。",
    // "有效期 5 年。", "每年续期；执照于 3 月 31 日到期。"). Nothing showed, since the calendar reads the English line first, but a
    // line that reads in one language only is one edit from a lost date. Three shapes read the same in both now.
    {
      const same = (en: string, zh: string, want?: string) => { const a = JSON.stringify(renewalCycle(en)), b = JSON.stringify(renewalCycle(zh)); return (a === b && (want === undefined || a === want)) || `${en} ${a} / ${zh} ${b}`; };
      const ZH: Record<number, string> = { 2: "两", 3: "三", 4: "四", 5: "五", 10: "十" };
      forEvery("renewal rule: a term reads the same in English and Chinese", [1, 2, 3, 4, 5, 10].flatMap(n => [
        [n === 1 ? "Every year." : `Every ${n} years.`, n === 1 ? "每年续期。" : `每 ${n} 年续期一次。`, n],
        ...(ZH[n] ? [[`Every ${n} years.`, `每${ZH[n]}年续期一次。`, n], [`Every ${n} years.`, `每${ZH[n]}年一次。`, n], [`Valid for ${n} years.`, `有效期${ZH[n]}年。`, n]] : []),
        [`Valid for ${n} year${n === 1 ? "" : "s"}.`, `有效期 ${n} 年。`, n],
        [n === 1 ? "Every year ($35)." : `Every ${n} years ($10).`, n === 1 ? "每年续期（35 美元）。" : `每 ${n} 年续期一次（10 美元）。`, n],
        ...(n === 1 ? [["Certify every year.", "每年认证。", 1], ["Update every year.", "每年更新。", 1], ["Every 12 months.", "每 12 个月一次。", 1], ["Every 12 months.", "每 12 个月。", 1], ["Every year (registration).", "每年一次（登记）。", 1], ["Every year ($200).", "每年一次（200 美元）。", 1]] : []),
      ] as [string, string, number][]), ([en, zh, n]) => same(en, zh, JSON.stringify({ months: n * 12 })));
      // Dec 9, Hong Kong: six licences' terms read as no date in both languages, because when to apply or the renewal fee
      // was said after the term ("Every 12 months; apply within 3 months before expiry", "有效期 3 年；续期费 180 港元。"). A
      // term reads as the term whatever follows it about timing or fee; timing or a fee alone is still no date.
      forEvery("renewal rule: a term followed by when to apply or its fee reads as the term, in English and Chinese", [1, 2, 3, 5].flatMap(n => {
        const yr = n === 1 ? "1 year" : `${n} years`, every = n === 1 ? "Every year" : `Every ${n} years`, mei = n === 1 ? "每年续期" : `每 ${n} 年续期一次`;
        return [
          [`Valid for ${yr}; renew 1 to 2 months before it expires.`, `有效期 ${n} 年；须在届满前 1 至 2 个月续期。`, n * 12], [`Valid for ${yr}; renewal HK$180.`, `有效期 ${n} 年；续期费 180 港元。`, n * 12],
          [`Valid for ${yr}; renewal fee $1,240.`, `有效期 ${n} 年；续期费 1,240 美元。`, n * 12], [`${every}; apply at least 3 months before expiry`, `${mei}；须于届满前最少3个月申请`, n * 12],
          ...(n === 1 ? [["Every 12 months; apply within 3 months before expiry", "每12个月；届满前3个月内申请续期", 12]] : []),
        ] as [string, string, number | null][];
      }).concat([["Renew 3 to 4 months before expiry", "须在届满前3至4个月申请续期", null], ["Renewal fee $1,240", "续期费1,240港元", null], ["Apply between 6 and 3 months before expiry", "届满前6个月至3个月期间申请续期", null]]),
      ([en, zh, n]) => same(en, zh, JSON.stringify(n === null ? null : { months: n })));
      // Dec 9, Macau: six licences said when they run out and read as no date in both languages ("Valid to 31 December
      // each year" / "有效期至每年12月31日", "Valid until 31 December of the year after issue" / "有效期至签发翌年12月31日", "Valid two
      // years from issue" / "自签发日起有效两年"). A year-end the agency states is due on that day after the approval: this
      // year's, or the next year's when the licence runs to the end of the year after issue.
      forEvery("renewal rule: a year-end the agency states reads the same in English and Chinese, and comes due on it after the approval", ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].flatMap((mo, i) => [1, 15, 28].flatMap(d => {
        const md = { month: i + 1, day: d }, two = { ...md, years: 2 };
        return [
          [`Valid to ${d} ${mo} each year`, `有效期至每年${i + 1}月${d}日`, md], [`Valid until ${mo} ${d} each year.`, `有效期至每年 ${i + 1} 月 ${d} 日。`, md],
          [`Valid until ${d} ${mo} of the year after issue`, `有效期至发出翌年${i + 1}月${d}日`, two], [`Valid until ${d} ${mo} of the year after issue, then renewed`, `有效期至签发翌年${i + 1}月${d}日，其后续期`, two],
          [`Valid two calendar years (to ${d} ${mo} of the following year)`, `有效期两个历年（至翌年${i + 1}月${d}日）`, two],
        ] as [string, string, Record<string, number>][];
      })).concat([1, 2, 3, 5].map(n => [`Valid ${n === 2 ? "two years" : n === 1 ? "1 year" : `${n} years`} from issue`, `自签发日起有效${n === 2 ? "两" : ` ${n} `}年`, { months: n * 12 }] as [string, string, Record<string, number>])),
      ([en, zh, want]) => {
        const r = same(en, zh, JSON.stringify(want));
        if (r !== true || !want.month) return r;
        const c = renewalCycle(en)!, day = (y: number) => `${y}-${String(want.month).padStart(2, "0")}-${String(want.day).padStart(2, "0")}`;
        // this year's day when it is still ahead of the approval, else next year's; the year after issue's when it runs two
        const early = nextRenewal("2027-01-01", c), late = nextRenewal("2027-12-31", c);
        const ok = want.years ? early === day(2028) && late === day(2028) : early === (day(2027) > "2027-01-01" ? day(2027) : day(2028)) && late === day(2028);
        return ok || `${en}: due ${early} / ${late}`; });
      forEvery("renewal rule: the day every licence runs out reads the same in English and Chinese", ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].flatMap((mo, i) => [1, 15, 28, 30, 31].flatMap(d => [
        [`Every year; licenses expire ${mo} ${d}.`, `每年续期；执照于 ${i + 1} 月 ${d} 日到期。`, i + 1, d], [`Every year; the license expires ${mo} ${d}.`, `每年续期，执照于${i + 1}月${d}日到期。`, i + 1, d],
        [`Every year; all receipts expire ${mo} ${d}, with renewal from July 1.`, `每年续期；所有收据于 ${i + 1} 月 ${d} 日到期，7 月 1 日起可续期。`, i + 1, d],
      ] as [string, string, number, number][])), ([en, zh, n, d]) => same(en, zh, JSON.stringify({ month: n, day: d })));
      forEvery("renewal rule: two days for two kinds of licence is no date, in either language", [["Every year: restaurant licenses expire December 31, others June 30.", "每年续期：餐厅执照于 12 月 31 日到期，其他执照于 6 月 30 日到期。"]], ([en, zh]) => same(en, zh, "null"));
      // Dec 9, later: 29 more forms' Chinese lines read as no rule, each worded as its English line is ("自签发之日起每年续期。",
      // "每年续期，3 月 1 日前缴费；逾期加收 25% 滞纳金。", "每年 10 月 1 日至 12 月 31 日之间。"), and four English lines that name a period
      // with no verb ("Every year, January 1 to December 31.") read as no rule, so teaching the Chinese period alone split them.
      forEvery("renewal rule: a term counted from the approval reads the same in English and Chinese, however the agency words it", [
        ["Continuous bonds renew yearly.", "连续保证金每年续保。", 12], ["Every year from the issue date.", "自签发之日起每年续期。", 12],
        ["Every year, one year from the issue date. The renewal notice comes 45 days before.", "每年续期，自签发之日起一年有效，到期前 45 天寄送续期通知。", 12],
        ["Every year, through the Public Health Permit Center.", "每年通过公共卫生许可中心续期。", 12], ["Every year; renew online before it expires.", "每年在到期前在线续期。", 12],
        ["Every 4 years from the first registration; the clerk mails a renewal letter.", "自首次登记起每 4 年续期一次，书记官处会寄送续期通知。", 48],
        ["Valid 3 years from the exam date.", "自考试之日起有效 3 年。", 36], ["Every 3 years, with 4 hours of approved continuing education.", "每 3 年续期一次，须完成 4 小时认可的继续教育。", 36],
        ["Every two years, in the anniversary month of formation and the five months before it.", "每两年一次，在成立周年月份及其前五个月内提交。", 24],
        ["Expires two years from the date it is issued.", "自签发之日起两年后到期。", 24], ["Expires five years from the date it is issued.", "自签发之日起 5 年后到期。", 60],
        ["The first card is valid 2 years; renewals 3 years, or 5 with extra food safety training.", "首张卡有效期 2 年；续期卡 3 年，完成额外食品安全培训可获 5 年。", 24],
      ] as [string, string, number][], ([en, zh, n]) => same(en, zh, JSON.stringify({ months: n })));
      forEvery("renewal rule: a date fixed each year reads the same in English and Chinese, however the agency words it", ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].flatMap((mo, i) => [1, 15, 30].flatMap(d => [
        [`Every year, due ${mo} ${d}.`, `每年，${i + 1} 月 ${d} 日前缴费。`], [`Every year, due ${mo} ${d}; no state renewal fee, city fees still apply.`, `每年 ${i + 1} 月 ${d} 日续期；州不收续期费，城市费用照收。`],
        [`Every year, for the calendar year: renew online by ${mo} ${d}; a late renewal pays double.`, `每年续期，按自然年有效：${i + 1} 月 ${d} 日前在线续期，逾期须缴双倍费用。`],
        [`Every year; renewals are due by ${mo} ${d}.`, `每年续期，${i + 1} 月 ${d} 日前到期。`], [`Every year; filing and payment are due ${mo} ${d}.`, `每年续期，${i + 1} 月 ${d} 日前申报缴款。`],
        [`Every year, due by ${mo} ${d}; a 25% late penalty after that.`, `每年续期，${i + 1} 月 ${d} 日前缴费；逾期加收 25% 滞纳金。`],
        [`Every year: the license runs for the calendar year, renewed by paying by ${mo} ${d}.`, `每年续期：执照按自然年有效，${i + 1} 月 ${d} 日前缴费续期。`],
        [`Every year, postmarked by ${mo} ${d}.`, `每年续期，须于 ${i + 1} 月 ${d} 日前寄出（以邮戳为准）。`], [`Every year by ${mo} ${d} (or a three-year license).`, `每年 ${i + 1} 月 ${d} 日前续期（或办理三年期执照）。`],
        [`Every year; it runs to ${mo} ${d}, and the renewal invoice also covers the fire safety permit.`, `每年续期；有效期至 ${i + 1} 月 ${d} 日，续期账单同时涵盖消防安全许可。`],
        [`Every year; the license year starts ${mo} ${d}.`, `每年续期，执照年度自 ${i + 1} 月 ${d} 日起。`], [`Every year; payments after ${mo} ${d} carry a penalty.`, `每年续期；${i + 1} 月 ${d} 日后付款须缴罚款。`],
        [`Every year, January 1 to ${mo} ${d}.`, `每年一次，1 月 1 日至 ${i + 1} 月 ${d} 日。`], [`Every year: valid July 1 to ${mo} ${d}.`, `每年续期：有效期为 7 月 1 日至次年 ${i + 1} 月 ${d} 日。`],
        [`Every year, for the period July 1 to ${mo} ${d}.`, `每年续期，有效期为 7 月 1 日至次年 ${i + 1} 月 ${d} 日。`], [`Every year; receipts run October 1 to ${mo} ${d}.`, `每年续期；收据有效期为 10 月 1 日至次年 ${i + 1} 月 ${d} 日。`],
        [`Every year: the permit runs January 1 to ${mo} ${d}, and the renewal bill comes around the second week of November.`, `每年续期：许可有效期为 1 月 1 日至 ${i + 1} 月 ${d} 日，续期账单约在 11 月第二周寄出。`],
      ].map(([en, zh]) => [en, zh, i + 1, d] as [string, string, number, number]))), ([en, zh, n, d]) => same(en, zh, JSON.stringify({ month: n, day: d })));
      // Dec 9 (bug hunt): every company formation names its recurring report before the rule ("Annual Report: Every year",
      // "年度报告：每年"), and the name in front kept all 60 from reading as a rule, so an approved company got no report on
      // Deadlines. A named report reads as its rule's term in both languages; a day it fixes each year is no date, since
      // the first report usually falls in the year after forming; a line that says nothing comes back is no rule.
      forEvery("renewal rule: a recurring report named before its rule reads as the rule's term, in English and Chinese", FORMS.filter(f => f.renews && reportOf(f.renews.en)), f => {
        const r = reportOf(f.renews!.en)!, z = reportOf(f.renews!.zh), alone = renewalCycle(r.rule), want = alone && "months" in alone ? alone : null;
        const a = JSON.stringify(renewalCycle(f.renews!.en)), b = JSON.stringify(renewalCycle(f.renews!.zh));
        return (!!z && a === JSON.stringify(want) && b === a) || `${f.id}: "${f.renews!.en}" ${a} / "${f.renews!.zh}" ${b}, the rule alone ${JSON.stringify(alone)}`; });
      forEvery("renewal rule: a line that says nothing comes back gives no date and asks for none", FORMS.filter(f => f.renews && /^no |until cancel|need (?:yearly )?renewal|need to be renewed|not expire|无需/i.test(f.renews.en + f.renews.zh) && !reportOf(f.renews.en)), f =>
        (renewalCycle(f.renews!.en) === null && NEVER_RENEWS.test(f.renews!.en.trim()) && NEVER_RENEWS.test(f.renews!.zh.trim())) || `${f.id}: "${f.renews!.en}" / "${f.renews!.zh}"`);
      forEvery("renewal rule: the last day of February, a window and a date every few years read the same in English and Chinese", [
        ["Every year, by the last day of February.", "每年 2 月最后一天前续期。", { month: 2, day: 29 }], ["Every year, between October 1 and December 31.", "每年 10 月 1 日至 12 月 31 日之间。", { month: 12, day: 31, opens: { month: 10, day: 1 } }],
        ["Every five years; registrations expire December 31 of the fifth year.", "每五年一次，于第五年 12 月 31 日到期。", { month: 12, day: 31, years: 5 }],
        ["Every year; from 2027 the license runs January 1 to December 31.", "每年续期；自 2027 年起执照期为 1 月 1 日至 12 月 31 日。", { month: 12, day: 31 }],
      ] as [string, string, object][], ([en, zh, want]) => same(en, zh, JSON.stringify(want)));
      forEvery("renewal rule: a Chinese line that dates something else, leaves a choice or needs no renewal gives no date", [
        ["Production report every year by March 1.", "每年 3 月 1 日前提交生产报告。"], ["Every 2 or 4 years, as chosen.", "每 2 年或 4 年续期一次。"], ["Doesn't need to be renewed.", "无需每年续期。"],
        ["Doesn't need to be renewed.", "不必每年续期。"], ["Every year, by the tax return due date.", "每年续期，报税截止日前缴费。"], ["Every year, before the date printed on the license, when it carries endorsements.", "每年续期，以执照所印日期为准。"],
      ], ([en, zh]) => same(en, zh, "null"));
      // Dec 9, last: the ten that were left were Hong Kong's restricted food permits and Customs' licensed warehouse
      // licence, "1 year" / "有效期1年" with no sentence from the agency; each now carries its agency's sentence and reads
      // "Valid for 1 year." in English. Every form's two lines read the same rule.
      forEvery("renewal rule: every form's English and Chinese lines read the same rule", FORMS.filter(f => f.renews?.en), f => {
        const en = JSON.stringify(renewalCycle(f.renews!.en)), zh = JSON.stringify(renewalCycle(f.renews!.zh));
        return en === zh || `${f.id}: ${f.renews!.en} ${en} / ${f.renews!.zh} ${zh}`; });
      // Dec 9 (bug hunt): a term written bare, as Hong Kong's and Macau's pages give it, read as no rule: "1 year" on ten
      // FEHD and customs licences, "Every year (licence valid one year)" on five Macau licences, "3 years; renewal $180",
      // "Valid two years from issue". The report and the instant plan read the English line alone, so those licences
      // never showed a next renewal there. Each reads the same in both languages, and a term that changes on renewal or
      // gives two lengths is still no date.
      forEvery("renewal rule: a bare term reads the same in English and Chinese", [
        ["1 year", "有效期1年", 1], ["1 year.", "有效期一年。", 1], ["3 years; renewal $180", "有效期3年；续期费180港元", 3], ["1 year; renew 1 to 2 months before expiry", "有效期1年；须在届满前1至2个月续期", 1],
        ["1 year, renewable for 1 year", "有效期1年，可续期1年", 1], ["Every year (licence valid one year)", "每年（准照有效期一年）", 1], ["Valid two years from issue", "自签发日起有效两年", 2],
        ["Every 12 months; apply within 3 months before expiry", "每12个月；届满前3个月内申请续期", 1], ["Every year, online.", "每年在线续期。", 1], ["Every year, before the permit expires.", "每年在许可证到期前续期。", 1],
        ["2 years", "有效期两年", 2], ["5 years", "有效期 5 年", 5],
      ] as [string, string, number][], ([en, zh, n]) => same(en, zh, JSON.stringify({ months: n * 12 })));
      forEvery("renewal rule: a term that changes on renewal, or two lengths, is no date in either language", [["1 year, renewable for 2 years", "有效期1年，可续期2年"], ["1 year or 2 years", "有效期1年或2年"], ["11 years", "有效期11年"], ["0 years", "有效期0年"]], ([en, zh]) => same(en, zh, "null"));
      forEvery("renewal rule: every form's cycle is read from either line, so the calendar, the report and the plan agree", FORMS.filter(f => f.renews), f => JSON.stringify(cycleOf(f.renews)) === JSON.stringify(renewalCycle(f.renews!.en) ?? renewalCycle(f.renews!.zh)) || f.id);
      // the report's next renewal for an approved licence whose cycle only its Chinese line states
      {
        const ws = firstWorkspace({ what: "Milk tea shop", city: "Hong Kong", state: "", lang: "en", months: 3 } as never).state;
        const a0 = ws.apps[0];
        const w2 = { ...ws, deadlines: [], apps: [{ ...a0, status: "approved", renews: { en: "As printed on the licence.", zh: "有效期1年" }, filed: { ...(a0.filed ?? {}), status: "accepted", decided: "2026-03-10T12:00:00Z" } }] } as never;
        forEvery("report: an approved licence whose cycle only its Chinese line states shows its next renewal", [buildReport(w2, "2026-12-09")], r => r.rows.find(x => x.id === a0.id)?.nextRenewal === "2027-03-10" || JSON.stringify(r.rows.find(x => x.id === a0.id)?.nextRenewal));
      }
    }
    // Dec 3: "make it also work in hong kong, macau, shenzhen, shanghai". Sign-up read a place only when it ended in a US
    // state, so the four could not start an account, "Macau, MO" was planned as a town in Missouri, and a 火鍋店 written
    // in Traditional characters was a shop with no food licence. Each place reads in English, Simplified and
    // Traditional, alone or in a line, and every licence in its plan is that place's own; a cuisine is not a place.
    {
      const PLACES: [string, string, string, string[], string[]][] = [
        ["Hong Kong", "Hong Kong SAR", "HK", ["Hong Kong", "hong kong", "Kowloon, Hong Kong", "香港", "香港九龙", "九龍"], ["Opening a restaurant in Hong Kong", "milk tea shop in Kowloon, Hong Kong", "我想在香港開火鍋店", "在香港开奶茶店", "奶茶店，香港"]],
        ["Macau", "Macau SAR", "MAC", ["Macau", "Macao", "Macau, MO", "Macau SAR", "Taipa, Macau", "澳门", "澳門"], ["Milk tea shop in Macau", "Bakery in Macau, MO", "在澳門開奶茶店", "在澳门开餐厅", "餐廳，澳門"]],
        ["Shenzhen", "China", "CN", ["Shenzhen", "Shenzhen, Guangdong", "Nanshan, Shenzhen", "Shenzhen, China", "深圳", "深圳市"], ["Coffee shop in Shenzhen", "在深圳开奶茶店", "我想在深圳开餐厅", "Restaurant in Shenzhen, China"]],
        ["Shanghai", "China", "CN", ["Shanghai", "Shanghai, China", "Jing'an, Shanghai", "上海", "上海市"], ["Restaurant in Shanghai", "在上海开火锅店", "我想在上海开一家奶茶店", "Bakery in Shanghai, China"]],
      ];
      const own = (city: string, state: string, code: string, what: string) => {
        const apps = firstWorkspace({ what, city, state, lang: "en", notFormed: true, months: 3 }).state.apps;
        const other = apps.filter(a => { const wh = a.official ? FORMS.find(f => f.id === a.official)?.where ?? "" : ""; return !a.official || !(wh === code || wh.startsWith(code + "-")); });
        return apps.length >= 3 && other.length === 0 && worldPlaces(`${city}, ${state}`).country?.code === code ? "" : `${apps.length} licences, not its own: ${other.map(a => a.official ?? a.name.en).join(", ")}`;
      };
      forEvery("sign-up abroad: Hong Kong, Macau, Shenzhen and Shanghai read as a place in English, Simplified and Traditional, and the plan is that place's own", PLACES.flatMap(([city, state, code, names]) => names.map(n => [n, city, state, code] as const)), ([n, city, state, code]) => {
        const p = parsePlace(n), bad = p ? own(p.city, p.state, code, "Restaurant") : "not read";
        return (p?.city === city && p.state === state && !bad) || `${n}: ${JSON.stringify(p)} ${bad}`; });
      forEvery("sign-up abroad: a line that says the business is in one of the four starts an account there, with a food licence for a food business", PLACES.flatMap(([city, state, code, , lines]) => lines.map(l => [l, city, state, code] as const)), ([l, city, state, code]) => {
        const r = readStart(l), bad = r ? own(r.city, r.state, code, r.what) : "not read";
        const food = r ? firstWorkspace({ what: r.what, city: r.city, state: r.state, lang: r.lang, months: 3 }).state.apps.some(a => /food|restaurant|食|餐/i.test(a.name.en + a.name.zh)) : false;
        return (r?.city === city && r.state === state && !!r.whereZh && !bad && food) || `${l}: ${JSON.stringify(r)} ${bad}${food ? "" : " (no food licence)"}`; });
      // Dec 5: the white-glove change gave whoFiles a new answer ("team": a Placetta specialist files it) and Home's
      // picker, which lived in the component and listed the answers it knew, had no place for it: Macau's food licence
      // became a specialist's, and "Fill your first application" fell back to the plan's first row, the company
      // registration handed in at a counter. Only the browser walk saw it, a day later. The choice is one function
      // now, and wherever a plan holds a step someone other than the owner files, the first one offered is such a step.
      forEvery("first application: Home never offers the owner's own step first while the plan holds one Odelia or a specialist takes",
        [...PLACES.flatMap(([city, state]) => ["Milk tea shop", "Restaurant", "Bakery", "Bar", "Clothing shop"].map(w => [w, city, state] as const)),
          ...([["Wuhan", "China"], ["San Jose", "CA"], ["Flushing", "NY"], ["Houston", "TX"], ["Chicago", "IL"], ["Pittsburgh", "PA"], ["Miami", "FL"], ["Seattle", "WA"], ["Las Vegas", "NV"], ["Honolulu", "HI"], ["London", "United Kingdom"], ["Paris", "France"], ["Singapore", "Singapore"], ["Tokyo", "Japan"], ["Toronto", "Canada"], ["Reykjavik", "Iceland"]] as const).flatMap(([city, state]) => ["Milk tea shop", "Restaurant", "Nail salon"].map(w => [w, city, state] as const))],
        ([what, city, state]) => {
          const apps = firstWorkspace({ what, city, state, lang: "en", notFormed: true, months: 3 }).state.apps;
          const first = firstToFill(apps), who = first ? whoFiles(first) : "none", others = apps.filter(a => !["you", "confirm"].includes(whoFiles(a)));
          const rank = { odelia: 0, online: 1, prepares: 1, team: 2 } as Record<string, number>;
          return (apps.length > 0 && (others.length === 0 ? first === apps[0] : who in rank && others.every(a => rank[whoFiles(a)] >= rank[who]))) || `${what} in ${city}, ${state}: first is ${first?.name.en} (${who}), while ${others.map(a => `${a.name.en} (${whoFiles(a)})`).join(", ")}`; });
      // The same day, the same cause, one screen on: the licence's drawer said of a specialist's row "Odelia fills it
      // and you send it" (its wording was a chain with an else). Each answer has its own words, in both languages.
      forEvery("drawer: who files a licence is said in its own words for every answer, and only the owner's rows are called the owner's to send",
        (Object.keys(WHO_SAYS) as (keyof typeof WHO_SAYS)[]).flatMap(w => (["en", "zh"] as const).map(l => [w, l] as const)), ([w, l]) => {
          const t = `${WHO_SAYS[w].note[l]} ${WHO_SAYS[w].foot[l]}`, sends = /you send it|由您提交/.test(t), yours = /yours|由您本人/.test(t), specialist = /specialist|专员/.test(t);
          return (sends === (w === "prepares") && yours === (w === "you") && specialist === (w === "team") && !!WHO_SAYS[w].act[l]) || `${w} ${l}: ${t}`; });
      forEvery("sign-up abroad: a cuisine or a US town is not one of the four (Hong Kong style cafe, 上海菜馆, Shanghai, WV, St. Louis, MO)",
        [["Hong Kong style cafe in Flushing, NY", "Flushing, NY"], ["Shanghai dumpling restaurant in Houston TX", "Houston, TX"], ["Shanghai noodle shop in Dayton, OH", "Dayton, OH"], ["上海菜馆，纽约法拉盛", "Flushing, NY"], ["港式茶餐厅，洛杉矶", "Los Angeles, CA"],
          ["Hong Kong style cafe", null], ["上海菜馆", null], ["a Shanghai dumpling shop", null], ["Milk tea shop in Macon, MO", "Macon, MO"], ["Bakery in St. Louis, MO", "St. Louis, MO"], ["Restaurant in Shanghai, WV", "Shanghai, WV"]] as [string, string | null][], ([l, want]) => {
          const r = readStart(l), p = parsePlace(l);
          return ((r?.where ?? null) === want && (want !== null || p === null)) || `${l}: read as ${r?.where ?? "nothing"}${p ? `, as a place ${p.city}, ${p.state}` : ""}`; });
      // Dec 3: "make getting visas work for all countries worldwide, the licenses ... across all jurisdictions". Measured
      // first: 151 countries were planned as the United States (a restaurant in Reykjavik got an IRS employer number),
      // 200 could not start an account, and a visa question about 138 came back "couldn't tell which country". Every
      // country now reads, plans as itself and can be worked; none is given another country's law.
      const WORLD = allCountries().filter(c => c.code !== "US");
      forEvery("world: every country starts an account from its name, in English and Chinese, and its plan holds no US filing", WORLD, c => {
        const en = parsePlace(c.en), viaCity = parsePlace(`Old Town, ${c.en}`), line = readStart(`Restaurant in ${c.en}`), zh = c.code === "GE" || !/[\u3400-\u9fff]/.test(c.zh) ? true : !!parsePlace(c.zh);
        // Georgia alone is the US state: the country reads by its cities
        const p = c.code === "GE" ? parsePlace("Tbilisi, Georgia") : en ?? viaCity;
        if (!p || (c.code !== "GE" && (!viaCity || !line)) || !zh) return `${c.code} ${c.en}: not read (name ${!!en}, city ${!!viaCity}, line ${!!line}, Chinese ${zh})`;
        const apps = firstWorkspace({ what: "Restaurant", city: p.city, state: p.state, lang: "en", notFormed: true, months: 3 }).state.apps;
        const us = apps.filter(a => { const f = a.official ? FORMS.find(x => x.id === a.official) : undefined; return f ? f.where === "US" || (!f.currency || f.currency === "USD") && !["EC", "SV", "PA", "FM", "MH", "PW", "TL"].includes(c.code) : /\bEIN\b|Internal Revenue|[Uu]nemployment insurance|Secretary of State|your state/.test(a.name.en + " " + a.agency.en); });
        const there = worldPlaces(`${p.city}, ${p.state}`).country?.code;
        return (apps.length >= 2 && us.length === 0 && (there === c.code || (c.code === "MO" && there === "MAC")) && (!notHeld(c.code) || apps.some(a => /food|restaurant|食|餐/i.test(a.name.en + a.name.zh))))
          || `${c.code} ${c.en}: ${apps.length} rows, read as ${there}, US rows: ${us.map(a => a.official ?? a.name.en).join(", ")}`; });
      forEvery("world: a country the registry holds nothing for gets steps that claim nothing (no form, no fee, no time, each naming who Odelia confirms with there) or say what that country's own government page says, with its sentence, its link and no sum", WORLD.filter(c => notHeld(c.code) && c.code !== "MO" && !EU_MEMBERS.includes(c.code)), c => {
        const p = c.code === "GE" ? parsePlace("Tbilisi, Georgia")! : parsePlace(`Old Town, ${c.en}`)!;
        const apps = firstWorkspace({ what: "Restaurant", city: p.city, state: p.state, lang: "en", notFormed: true, months: 3 }).state.apps;
        const theirs = worldFacts(c.code, ["company", "license", "food", "tax", "foreign"], today), told = apps.filter(a => a.told);
        const claims = (a: (typeof apps)[number]) => !!a.official || a.fees.some(f => f.amount || !f.tbd) || (a.currency ?? "USD") !== c.currency && c.currency !== "USD";
        const bad = apps.filter(a => claims(a) || (a.told
          ? !!a.abstain || !/^https:\/\//.test(a.source.url) || !theirs.some(f => f.quote === a.source.quote) || !a.plain!.en.split(/(?<=\.) (?=[A-Z])/).every(x => theirs.some(f => f.say.en.includes(x)))
          : !a.abstain || !!a.source.quote || !/We'll confirm with/.test(a.name.en) || !a.name.zh));
        return (apps.length === 4 && bad.length === 0 && apps.filter(a => a.name.en.includes(c.en)).length >= Math.max(0, 2 - told.length)) || `${c.code}: ${apps.length} rows; claimed: ${bad.map(a => a.name.en).join(" | ")}`; });
      // 2026-12-23: the day plans gained steps told from a government's page, Iceland's and South Korea's Home said
      // "Opening around" a date counted from three steps nobody had read: the rule had asked whether every step abstains
      forEvery("world: a plan of told and unread steps states no opening date, and its first step is one Odelia confirms", WORLD.filter(c => notHeld(c.code) && c.code !== "MO" && !EU_MEMBERS.includes(c.code)), c => {
        const p = c.code === "GE" ? parsePlace("Tbilisi, Georgia")! : parsePlace(`Old Town, ${c.en}`)!;
        const ws = firstWorkspace({ what: "Restaurant", city: p.city, state: p.state, lang: "en", notFormed: true, months: 3 }).state;
        const est = workspaceEstimate(ws, today), first = firstToFill(ws.apps);
        return (est === null && !!first && whoFiles(first) === "confirm") || `${c.code}: opening ${est?.date ?? "none"}, first step ${first ? whoFiles(first) : "none"}, ${ws.apps.filter(a => a.told).length} told of ${ws.apps.length}`; });
      forEvery("world: a visa in any country is answered from its verified routes or taken as a research job on that government's own pages, never from another country's", WORLD, c => {
        // Macau is MAC in the visa and forms libraries (MO is Missouri in the registry)
        const to = countryOf(c.code === "GE" ? "Tbilisi, Georgia" : c.en), me = c.code === "MO" ? "MAC" : c.code;
        if (to !== me) return `${c.en} read as ${to}`;
        for (const purpose of ["work", "visit"] as const) {
          const routes = visaRoutes({ to, today, purpose });
          if (routes.some(x => !(x.route.countries ?? [x.route.country]).includes(me))) return `${c.code}: a ${purpose} route of another country`;
          const a = visaAnswer(purpose === "work" ? `Which work visa does an employee need to work in ${c.code === "GE" ? "Tbilisi, Georgia" : c.en}?` : `Do I need a visa for a business trip to ${c.code === "GE" ? "Tbilisi, Georgia" : c.en}?`, { today });
          if (!a || a.country !== me || a.covered !== routes.length > 0) return `${c.code} ${purpose}: answered as ${a?.country}, covered ${a?.covered}, routes ${routes.length}`;
          if (!routes.length) {
            const k = openCase(to, purpose);
            if (!(a.sources.length === 0 && a.routes.length === 0 && a.text.en.includes(visaCountryName(to).en) && !!a.text.zh && !/[?()|\\]/.test(visaCountryName(to).zh) && k.steps.length >= 5 && k.steps[0].includes(visaCountryName(to).en) && /government's own page/i.test(k.steps[0]) && k.done.length >= 4)) return `${c.code} ${purpose}: no job on the government's own pages, or its name is not a name (${visaCountryName(to).zh})`;
          }
        }
        return true; });
      // two sessions answered the same request the same afternoon, each with its own list of every country. One list
      // now takes in the other (src/geo/allCountries.ts reads src/visas/countries.ts), and they are held to agree.
      // Dec 5, "Turn every bug we've ever fixed into a property test": 62 lessons had no row saying what holds them. Every
      // lesson has its row now or is on the backlog, and the backlog only shrinks (scripts/eval/lessons-backlog.json).
      {
        const words = (s: string) => new Set(s.replace(/^\d{4}-\d{2}(-\d{2})?( \([a-z ]+\))?:\s*/, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(w => w.length > 2));
        const heads = readFileSync("docs/LESSONS.md", "utf8").split("\n").filter(l => l.startsWith("## ")).map(l => l.slice(3).trim());
        const rows = readFileSync("docs/LESSONS-TESTS.md", "utf8").split("\n").filter(l => l.startsWith("| ") && !l.startsWith("| Lesson")).map(l => l.split("|")[1].trim());
        const backlog = new Set<string>((JSON.parse(readFileSync("scripts/eval/lessons-backlog.json", "utf8")) as { missing: string[] }).missing);
        const covered = (h: string) => { const a = words(h); return rows.some(r => { const b = words(r); let n = 0; for (const w of a) if (b.has(w)) n++; return n / Math.max(1, Math.min(a.size, b.size)) >= 0.6; }); };
        // a helper run twice put seven of yesterday's lessons in a second time (2026-12-24)
        forEvery("lessons: no lesson is written twice", heads, h => heads.indexOf(h) === heads.lastIndexOf(h) || `${h}: twice in docs/LESSONS.md`);
        forEvery("lessons: every lesson has its row in LESSONS-TESTS.md, or is on the backlog, which only shrinks", heads, h =>
          covered(h) ? (!backlog.has(h) || `${h}: has its row now; take it off scripts/eval/lessons-backlog.json`) : backlog.has(h) || `${h}: no row in docs/LESSONS-TESTS.md`);
      }
      // Dec 25: in Safari's engine (WebKitGTK 2.52) a picture with a soft shadow, far down the page and not drawn yet, also paints
      // that shadow's box at the top left corner of the screen: a grey square behind the logo on /visas and /together. On a layer of
      // its own it doesn't. The blurred shadow on the ground under the globe did the same; it is a gradient now.
      {
        const rules = ["site/visas.css", "site/world.css"].flatMap(f => [...readFileSync(f, "utf8").matchAll(/([^{}\n]+)\{([^{}]*[^-]filter:\s*(?:drop-shadow|blur)[^{}]*)\}/g)].map(m => [f, m[1].trim(), m[2]] as const)).filter(([, sel]) => !/\.vz-out$/.test(sel));   // the card itself opens on the screen
        forEvery("look: a picture's soft shadow is on a layer of its own", rules, ([f, sel, body]) => /will-change:\s*filter/.test(body) || `${f} ${sel}: a filter without will-change: filter`);
      }
      // Dec 25: a new check took a name package.json already had. JSON keeps the last of two keys without a word, so the older
      // check would have stopped running with every run still green.
      {
        const names = [...readFileSync("package.json", "utf8").matchAll(/^ {4}"([^"]+)":/gm)].map(m => m[1]), seen = new Map<string, number>();
        for (const n of names) seen.set(n, (seen.get(n) ?? 0) + 1);
        forEvery("look: package.json names each script once", [...seen], ([n, k]) => k === 1 || `${n}: ${k} times, and only the last one runs`);
      }
      // Dec 25: CI calls some checks by their file and not by an npm name, so a push, which reads the names, ran none of them and
      // didn't say so; one went red on a page that was already live. Each is run before a push or is on the list of why not.
      {
        const steps = readFileSync(".github/workflows/ci.yml", "utf8").split("\n").filter(l => !/^\s*#/.test(l)).join("\n"), here = readFileSync("scripts/ci-local.mjs", "utf8") + readFileSync("scripts/test-db-local.sh", "utf8");
        const files = [...new Set(steps.match(/scripts\/[\w./-]+\.(?:mjs|mts|cjs|ts|sh|py)/g) ?? [])];
        forEvery("push: every check CI calls by its file runs before a push, or says why not", files, f => here.includes(f) || (f === "scripts/buy-walk.mjs" && here.includes('"test:buy"')) || `${f} is only in ci.yml: add it to CMD or NOT_HERE in scripts/ci-local.mjs`);
      }
      // Jan 1: Run had 1,898 checks and its own name in package.json, and nothing ran them but the person who wrote them. Eleven older
      // suites had gone the same way, and one of those had been red for weeks. Each is run by a workflow or by the push, or says why not.
      {
        const names = Object.entries((JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> }).scripts).filter(([k]) => k.startsWith("test:"));
        const flows = readdirSync(".github/workflows").map(f => readFileSync(`.github/workflows/${f}`, "utf8")).join("\n").split("\n").filter(l => !/^\s*#/.test(l)).join("\n"), here = readFileSync("scripts/ci-local.mjs", "utf8");
        const BY_HAND: Record<string, string> = {
          "test:ci-local": "the run of all of them", "test:qa": "the nightly run walks the sample (test:qa:sample); this one also needs the preview build and the website served beside it",
          "test:signin": "needs Postgres, Deno and a browser together, with Google, Microsoft and Twilio answered here: by hand after a change to how anybody signs in",
          "test:demo": "prints scores to compare and fails nothing", "test:hero": "by hand after a change to the first screen; test:doors holds the same screen in CI",
        };
        forEvery("push: every suite is run by something, or says why not", names, ([k, run]) => { const file = /scripts\/[\w./-]+\.(?:mjs|mts|cjs|ts)/.exec(run)?.[0]; return new RegExp(`\\b${k}(?![\\w:-])`).test(flows) || (!!file && flows.includes(file)) || here.includes(`"${k}"`) || (k === "test:functions" && flows.includes("deno test -A supabase/functions")) || k in BY_HAND || `${k}: no workflow runs it and neither does a push: a step in .github/workflows/ci.yml, or a line in BY_HAND here that says why not`; });
      }
      // Dec 31: a machine restarted twice in a morning, and the push's 40 minutes of checks began from nothing each time. What passed is
      // kept now, and only for exactly the same tree, main, Node, browser and packages, on the same day, for six hours.
      {
        const on = { tree: "a", main: "b", node: "v22", browser: "1", packages: "", dirty: "" }, key = keyOf(on);
        const other: [string, Record<string, string>][] = [["another tree", { tree: "c" }], ["another main", { main: "c" }], ["another Node", { node: "v24" }], ["another browser", { browser: "2" }], ["other packages", { packages: "vite 7" }], ["a file not committed", { dirty: " M src/live.ts" }], ["no tree to name", { tree: "" }]];
        forEvery("push: what a stopped run passed is kept for nothing but the same tree on the same tools", other, ([what, o]) => !!key && keyOf(on) === key && keyOf({ ...on, ...o }) !== key || `${what}: its results are taken for this one's`);
        const now = new Date(Math.max(Date.UTC(2026, 11, 31, 12), +new Date(2026, 11, 31, 12))), at = (h: number) => new Date(now.getTime() - h * 3600e3);
        forEvery("push: and only today's, for six hours, and never one that hasn't happened yet", [[1, true], [5.9, true], [6.1, false], [13, false], [24, false], [-1, false]] as const, ([h, keep]) => keptPassed(keptLine("test:x", at(h)), now).has("test:x") === keep || `${h} hours ago: ${keep ? "run again" : "kept"}`);
        forEvery("push: a torn line in the record keeps nothing", ["", "\t", "test:x", "2026-12-31T1", "nonsense\ttest:x"], r => keptPassed(r, now).size === 0 || `${JSON.stringify(r)}: kept ${[...keptPassed(r, now)].join()}`);
      }
      // Dec 25: two suites were stopped half way, the files they bundle themselves into stayed at the root, and the next commit took
      // 313,000 lines of them. Each such file is one git doesn't see.
      {
        const outs = [...new Set([...readFileSync("package.json", "utf8").matchAll(/--outfile=(\.[\w-]+\.mjs)/g)].map(m => m[1]))], rule = readFileSync(".gitignore", "utf8").split("\n").includes("/.*.mjs");
        forEvery("push: what a stopped test leaves at the root is ignored", outs, f => rule || `${f} isn't ignored: a stopped run leaves it for the next git add`);
      }
      // Dec 25: on a laptop every info page's words began 16 px to the right of the logo over them, and 8 px to its left at 1024: the
      // header and the page each had a width of their own. They are one measure, at every width a header changes at.
      {
        const nav = readFileSync("site/nav.css", "utf8"), page = readFileSync("site/government.css", "utf8");
        const snav = Number(nav.match(/\.snav\{[^}]*max-width:(\d+)px/)?.[1]), np = Number(nav.match(/--np:(\d+)px\}/)?.[1]);
        const wide = page.match(/@media \(min-width:1024px\)\{\.gv-w\{max-width:(\d+)px;padding-left:(\d+)px;padding-right:(\d+)px\}\}/)?.slice(1).map(Number) ?? [];
        forEvery("look: a page's words start under the logo", [["the header", [snav, np, np]]] as [string, number[]][], ([, h]) => (h.every(n => n > 0) && h.join() === wide.join()) || `the header is ${h.join(", ")} and the page ${wide.join(", ")} (width, left, right)`);
      }
      // Dec 25, the founder's phone: every picture on /visas hung from the top of its tile. On an iPhone a grid whose height comes
      // from aspect-ratio gives its row no height to center in; a desktop's browser and our own copy of Safari's engine both
      // center it, so no screenshot here shows it. What stands in such a box is placed (position: absolute; inset: 0; margin:
      // auto) or centered by a flex row. And the shadow filtered from each picture left a grey box behind it there: a picture's
      // shadow is a gradient on the ground under it.
      {
        const sheets = [...readdirSync("site").filter(f => /\.(css|html)$/.test(f)).map(f => `site/${f}`), "scripts/guides.css", "scripts/seo/stories.mjs", ...readdirSync("src").filter(f => f.endsWith(".css")).map(f => `src/${f}`)];
        const boxes: [string, string, string][] = [], filtered: [string, string][] = [];
        for (const f of sheets) {
          const t = readFileSync(f, "utf8"), css = (f.endsWith(".html") ? [...t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n") : t).replace(/\/\*[\s\S]*?\*\//g, "");
          const said = new Map<string, string>();
          for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const q of m[1].split(",")) { const sel = q.trim().replace(/\s+/g, " "); said.set(sel, (said.get(sel) ?? "") + ";" + m[2]); if (/(^|[\s>+~])img(?![\w-])[^\s>+~]*$/.test(sel) && /(^|;|\s)filter:\s*drop-shadow/.test(m[2])) filtered.push([f, sel]); }
          for (const [sel, d] of said) if (/aspect-ratio:\s*[\d.]/.test(d)) boxes.push([f, sel, d]);
        }
        forEvery("look: nothing is centered by a grid in a box whose height comes from aspect-ratio", boxes, ([f, sel, d]) => !(/display:\s*(inline-)?grid/.test(d) && /(place|align)-(items|content):\s*center/.test(d)) || `${f} ${sel}: on an iPhone what it holds stays at the top`);
        forEvery("look: a picture's shadow is drawn on the ground, not filtered from it", [["", ""] as [string, string], ...filtered], ([f, sel]) => !f || `${f} ${sel}: filter: drop-shadow on a picture`);
      }
      // Dec 25: two functions the public may call went on the test's list and not on the list security_posture() reads every
      // night, so the live database would have raised a task about them. The two lists name the same functions.
      {
        const names = (sql: string, from: string, to: string) => { const i = sql.lastIndexOf(from); return i < 0 ? [] : [...sql.slice(i + from.length, sql.indexOf(to, i + from.length)).matchAll(/'([a-z_]+)'/g)].map(m => m[1]); };
        const newest = readdirSync("supabase/migrations").filter(f => f.endsWith(".sql")).sort().reverse().map(f => readFileSync(`supabase/migrations/${f}`, "utf8")).find(t => t.includes("function public.security_posture() returns"))!;
        const nightly = names(newest, "ok_fns text[] := array[", "]"), tested = names(readFileSync("supabase/tests/security_audit.sql", "utf8"), "and p.proname not in (", ")");
        forEvery("database: what the public may call is the same list every night and in the tests", [...new Set([...nightly, ...tested, "world_says"])], n =>
          !nightly.includes(n) ? `${n}: not in ok_fns, security_posture()'s newest migration` : tested.includes(n) || `${n}: not in supabase/tests/security_audit.sql`);
      }
      // Dec 5: a database check was renamed (videos joined the documents bucket) and the restore drill's list of checks
      // that can't pass on a restored copy still named it the old way, so CI's database job failed on a known limit.
      // Every check the list names is a check its test file has (scripts/restore-known-limits.txt).
      {
        const limits = readFileSync("scripts/restore-known-limits.txt", "utf8").split("\n").filter(l => l.trim() && !l.startsWith("#")).map(l => l.split("\t"));
        forEvery("restore drill: every known limit names a check its test file still has", limits, ([file, check]) => {
          if (!file || check === undefined) return `a line that isn't "<file><TAB><check>": ${file}`;
          let sql = ""; try { sql = readFileSync(`supabase/tests/${file}`, "utf8"); } catch { return `${file}: no such test file`; }
          // a check is named as a string ('the name') or inside a JSON literal ("the name": true)
          const q = check.replace(/'/g, "''");   // as it stands inside a SQL string
          // or built from a role's name and the rest ("anon" || ' cannot reach GraphQL')
          const tail = q.slice(q.indexOf(" "));
          return check === "*" || sql.includes(`'${q}'`) || sql.includes(`"${q}"`) || sql.includes(`"${check}"`) || (tail.length >= 12 && sql.includes(`'${tail}'`)) || `${file}: no check named "${check}"`;
        });
      }
      // Dec 5: Chicago moved its licensing pages. The re-read carried the old sentence on its last-seen day, as it should,
      // but the row's own link then opened a not-found page for anyone who clicked it, and "find where each moved" was a
      // line in a log. A page the committed re-read (scripts/eval/proof-log.json) found gone is either found at its new
      // address before the commit, or named here with its open work in docs/FLOW-RUNS.md. The list only shrinks.
      {
        // (2026-12-09: the Estate Agents Authority's two rows were here for a day while its whole site answered 404 behind
        // a maintenance notice; the re-read that evening found both at the same address, and they came off.)
        // (2026-12-15: Texas's stormwater page came off, read again at its own address. On: California's processed food
        // pages, whose site was rebuilt (the old addresses answer its "Page Not Found" and its robots.txt now turns every
        // automated reader away, so the new ones were not looked for by curl), and Seychelles's visitor's permit page,
        // which hasn't moved: every page under ics.gov.sc's home page answered 404 that day.)
        // (2026-12-17: California's two came off. Its old addresses now forward to the rebuilt site's pages, its
        // robots.txt answers not-found (no rule against a reader), and both sentences were read there by curl.)
        // (2026-12-23: Seychelles's three came off: the page stopped answering 404 and served another site's pages, so
        // its two sentences left the library and the entry says only what the department's home page says. On:
        // Maryland's Articles of Organization (`md-llc`): the department's site was rebuilt, the form is now at
        // dat.maryland.gov/media/155, and its fee line is not worded as before, so the form and its map are re-read
        // together; and China's Trademark Law on gov.cn (`major:cn-trademark`), whose 2013 page answers not found.
        // Maryland's foreign LLC registration and Chicago's mobile food page were found at their new addresses.)
        // (2026-12-23, later: Maryland's Articles came off: the new revision (Charter Legal I Rev. 05/2026) is the copy
        // the app fills, mapped box by box, and its fee line is quoted from dat.maryland.gov/media/155.)
        // (2026-12-24. On: Mississippi's employer FAQ (`ms-mdes-ui`). It hasn't moved: after a cyberattack the department
        // took down "our website at mdes.ms.gov and all online employment, unemployment, and tax services"
        // (mdes.ms.gov/important-update, read that day), so every old address answers 404 under a three-page site. It
        // comes off when the FAQ is read again at its address; its last-seen day, December 13, stands until then.)
        // (2026-12-31. On: Hong Kong's Estate Agents Authority (`hk-eaa-company-licence`, `hk-eaa-statement-of-particulars`).
        // It hasn't moved either: eaa.org.hk answers every address with one page, "Suspension of Online Services: The
        // EAA's website is currently under system maintenance. Services are temporarily suspended until further notice."
        // (read that day), and 404 under it. Both come off when the licensing page is read again at its address; their
        // last-seen day, December 30, stands until then.)
        const KNOWN_MOVED = ["major:cn-trademark", "ms-mdes-ui", "hk-eaa-company-licence", "hk-eaa-statement-of-particulars"];
        const log = JSON.parse(readFileSync("scripts/eval/proof-log.json", "utf8")) as { id: string; read: string; note?: string }[];
        const gone = log.filter(e => /last seen/.test(e.note ?? "") && /^(HTTP 40[4]|HTTP 410|the site's own not-found page)/.test(e.note ?? ""));
        forEvery("moved pages: a page the re-read found gone is found again before the commit, or is one already named as open work", gone, e =>
          KNOWN_MOVED.includes(e.id) || `${e.id}: ${e.read} answers not found (${e.note}); find its new address and re-read the sentence there`);
        // Dec 9: Istanbul's food registration guide was listed as read in a browser, so its note said "curl got 404; read in
        // a browser" for two days and the list above never saw it; the address was one the directorate never had. A page
        // listed as read in a browser or with WebFetch that the re-read's reader gets a 404 or a 410 from is gone, and its
        // note says so in the words the list above looks for; a wall (403, nothing, a page without the sentence) is not.
        {
          const cases: [string, string | null, boolean][] = [["404", null, true], ["410", null, true], ["403", null, false], ["000", null, false], ["406", null, false], ["200", "<p>another page</p>", false], ["404", "<p>a page</p>", false]];
          const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([[m.listed_note(s,t,'2026-12-09','2026-12-09',h) for h in ('read in a browser','read with WebFetch')] for s,t in json.load(sys.stdin)]))"], { input: JSON.stringify(cases.map(c => [c[0], c[1]])), encoding: "utf8" });
          const notes = py.status === 0 ? JSON.parse(py.stdout) as string[][] : [];
          const isGone = (note: string) => /last seen/.test(note) && /^(HTTP 40[4]|HTTP 410|the site's own not-found page)/.test(note);
          forEvery("moved pages: a page listed as read in a browser or with WebFetch that answers 404 or 410 is listed as gone, and a wall is not", cases.map((c, i) => [...c, i] as const), ([status, text, gone, i]) =>
            (!!notes[i] && notes[i].every(n => isGone(n) === gone && n.includes("2026-12-09"))) || `curl ${status}${text ? " with a page" : ""}: notes ${JSON.stringify(notes[i])}, want ${gone ? "gone" : "not gone"}${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`);
        }
        // the same day two reworded sentences (the Commission's deforestation dates, Montreal's occupancy permit) were
        // "not found" and their rows went quiet until a run rewrote them. A sentence the re-read doesn't find is
        // re-read at its page and rewritten, or its row stops claiming, before the log is committed.
        forEvery("re-read: the committed log holds no sentence that wasn't found", (log as { id: string; found?: boolean }[]).filter(e => e.found === false), e => `${e.id}: not found at its page; re-read the page and update the sentence, or stop the row claiming`);
        // Dec 9: a note went in on the 8th citing federalregister.gov, which answers the re-read's reader with a "Request
        // Access" page; no reading stood behind it, and the next re-read stopped the walk. A sentence goes in only after
        // the reader found it: every proof a form or a kind's note carries has its day in the checks.
        forEvery("re-read: every proof a form or a kind's note carries was found by the reader (its day is in proofChecks.json)",
          [...FORMS.filter(f => f.proof).map(f => ({ id: f.id, ...f.proof! })), ...KIND_FACTS.map(k => ({ id: `kind:${k.id}`, ...k.proof }))],
          e => !!proofSeen(e.read, e.quote) || `${e.id}: no reading of "${e.quote.slice(0, 60)}" at ${e.read}; read it with scripts/eval/proof-read.py and merge the reading before the commit`);
        // Dec 9: the same pass filed its notes for a foreign factory (CTPAT for a foreign importer of record, CFIUS, Florida's
        // and Texas's land laws) under "furniture" and "china", the kind for goods made in China. While they had no
        // reading they showed nowhere; the day the re-read found them, a US brand importing Chinese bedroom furniture
        // was told about buying land near a military base, and the accuracy test failed in CI on main. A note for a
        // company formed or owned abroad shows only to one.
        {
          const ABROAD = ["us-foreign-ior-ctpat", "us-cfius-land", "fl-land-china", "tx-land-sb17"];
          const ids = (have: Record<string, boolean>) => kindFactsAt(["furniture", "china"], ["US", "FL", "TX"], have).map(k => k.id);
          forEvery("kinds: a note for a foreign factory or a foreign buyer of land shows only to a company formed or owned abroad", [
            [{ imports: true }, false], [{ imports: true, employees: true, newEntity: true }, false], [{}, false],
            [{ imports: true, foreignOwned: true }, true], [{ imports: true, foreignEntity: true }, true],
          ] as [Record<string, boolean>, boolean][], ([have, shown]) => { const got = ids(have); return ABROAD.every(id => got.includes(id) === shown) || `${JSON.stringify(have)}: ${ABROAD.filter(id => got.includes(id)).join(", ") || "none"} shown, want ${shown ? "all four" : "none"}`; });
          forEvery("kinds: every note written for a foreign importer, a foreign-owned company or a foreign buyer is marked for one", KIND_FACTS.filter(k => /foreign importer|foreign-owned|foreign owned|bars companies based in|headquartered in a designated country/i.test(k.title.en + " " + k.text.en)),
            k => k.ownedAbroad === true || `${k.id}: its words are about a company from abroad, and it shows to every ${k.kinds.join("/")} business; mark it ownedAbroad`);
        }
        // Dec 9 (bug hunt): the same mistake as the foreign factory's notes, in the sectors' notes. A nail salon with no staff
        // was told New York requires a wage bond "for wages due to" its nail workers, and a US maker of medical devices that
        // imports nothing was told FDA's initial importer needs a staffed US address "for the imported devices". Each was
        // filed by what the business is, not by whether it hires or imports. A note about an importer or an employer
        // shows only to a business that imports or hires.
        {
          const ids = (kinds: string[], places: string[], have: Record<string, boolean>) => kindFactsAt(kinds as never, places, have).map(k => k.id);
          forEvery("kinds: a note about an employer or an importer shows only to a business that hires or imports", [
            [["nail"], ["US", "NY"], { employees: false }, "ny-nail-wage-bond", false], [["nail"], ["US", "NY"], { employees: true }, "ny-nail-wage-bond", true],
            [["device"], ["US", "MA"], {}, "us-device-importer-address", false], [["device"], ["US", "NY"], { imports: true }, "us-device-importer-address", true],
          ] as [string[], string[], Record<string, boolean>, string, boolean][], ([kinds, places, have, id, shown]) => ids(kinds, places, have).includes(id) === shown || `${id} for ${kinds} ${JSON.stringify(have)}: ${shown ? "missing" : "shown"}`);
          forEvery("kinds: every note whose title is about imports, or whose words are about staff or wages, needs the business to import or hire", KIND_FACTS.filter(k => /\bimport(ed|er|ers|s|ing)?\b/i.test(k.title.en) || /\bemploy(s|ing|er|ees)?\b|\bhires?\b|\bwages?\b/i.test(k.title.en + " " + k.text.en)),
            k => (/\bimport(ed|er|ers|s|ing)?\b/i.test(k.title.en) ? (k.needs ?? []).includes("imports") : (k.needs ?? []).includes("employees")) || `${k.id}: its words are about ${/\bimport/i.test(k.title.en) ? "an importer" : "staff"}, and it shows to every ${k.kinds.join("/")} business; add the need`);
        }
        // (a gone page answers 404 one run and 403 the next, so "still gone" is: still carried on its last-seen day)
        forEvery("moved pages: the named list only holds pages not read again since", KNOWN_MOVED, id =>
          log.some(e => e.id === id && /last seen/.test(e.note ?? "")) || `${id}: read again in scripts/eval/proof-log.json; take it off KNOWN_MOVED`);
        // Dec 24: Virginia's Employment Commission replaced iFile/iReg (on the tax department's site) with its own Employer
        // Self Service. The re-read saw the sentence leave the page that day; the old name was also in the step's words,
        // in the address the filer opens and in a gold case, and nothing ties those to the sentence. And the gold cases'
        // own sentences (scripts/eval/strict) had not been read since October 22: the daily re-read never read them,
        // so New York's reworded page went unseen for as long. A name an agency retired is gone from every place that
        // carried it, and the gold cases are read on the days the library is.
        {
          const RETIRED: [string, RegExp, string][] = [["va-vec", /\biFile\b|\biReg\b|business\.tax\.virginia\.gov/i, "Employer Self Service (employerselfservice.vec.virginia.gov)"]];
          const gold = readdirSync("scripts/eval/strict").filter(f => f.endsWith(".json")).map(f => readFileSync(`scripts/eval/strict/${f}`, "utf8"));
          const rowOf = (text: string, id: string) => { const i = text.indexOf(`"key": "${id}"`); return i < 0 ? "" : text.slice(i, text.indexOf("}", i)); };
          forEvery("retired names: a portal an agency replaced is named nowhere: the step's words, its sentence, the address the filer opens, the gold cases", RETIRED, ([id, old, now]) => {
            const f = FORMS.find(x => x.id === id), d = (DEST as Record<string, unknown>)[id];
            const where = [["the step", JSON.stringify([f?.how, f?.url, f?.proof?.quote])], ["the filer's destination", JSON.stringify(d ?? "")], ...gold.map(g => ["a gold case", rowOf(g, id)])].filter(([, text]) => old.test(text)).map(([name]) => name);
            return (!!f && where.length === 0) || `${id}: ${f ? where.join(", ") + " still name" : "the form is gone; take the row off RETIRED, which named"} what the agency replaced with ${now}`;
          });
          const strict = JSON.parse(readFileSync("scripts/eval/strict-log.json", "utf8")) as { id: string; checked: string; method: string; note?: string }[];
          const read = (l: { checked: string; method: string; note?: string }[]) => l.filter(e => e.method === "curl" && !/last seen/.test(e.note ?? ""));
          const newest = read(log as never).map(e => e.checked).sort().pop() ?? "";
          const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
          forEvery("re-read: a gold case's sentence is read within a week of the library's newest reading", read(strict), e =>
            days(e.checked, newest) <= 7 || `${e.id}: read ${e.checked}, the library ${newest}; npm run strict:read (npm run proof:read runs it too)`);
          const scripts = (JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> }).scripts;
          forEvery("re-read: the command that re-reads the library re-reads the gold cases", [scripts["proof:read"] ?? ""], s => /npm run strict:read/.test(s) || "proof:read no longer runs strict:read");
        }
      }
      // Dec 5, the jurisdiction sweep's first run: a city's name matched before the country named after it, so "San José,
      // Costa Rica" was planned as California, "Valencia, Venezuela" as Spain, and a Canadian province's name or code was
      // read as England or a US state. The country named at the end wins; a region places a text in its country.
      forEvery("world: a country named at the end of a place wins over a city of that name elsewhere, and a province or state places it",
        [["San José, Costa Rica", "CR"], ["San Jose, Costa Rica", "CR"], ["哥斯达黎加圣何塞", "CR"], ["Valencia, Venezuela", "VE"], ["London, Ontario", "CA"], ["Hamilton, ON", "CA"], ["Victoria, BC V8W 1P6", "CA"],
          ["Newcastle, New South Wales", "AU"], ["Sydney, New South Wales", "AU"], ["Santiago, Dominican Republic", "DO"], ["Calle Venezuela 12, Valencia, Spain", "ES"], ["Belfast, Northern Ireland", "GB"],
          ["Ontario, CA", "US"], ["San Jose, CA", "US"], ["Paris, TX", "US"], ["Valencia, CA", "US"], ["Hong Kong, China", "HK"], ["Macau, China", "MAC"], ["Tbilisi, Georgia", "GE"], ["London", "GB"]] as [string, string][],
        ([p, want]) => { const got = worldPlaces(p).country?.code ?? "US"; return got === want || `${p}: read as ${got}, it is ${want}`; });
      forEvery("world: the visa library's list of countries and the place reader's name the same country for every name either knows", [...ALL_COUNTRIES.filter(c => c.code !== "US" && c.code !== "GE").flatMap(c => [[c.en, c.code], [visaCountryName(c.code).zh, c.code]] as [string, string][]), ...WORLD.filter(c => c.code !== "GE").flatMap(c => [[c.en, c.code], [c.zh, c.code]] as [string, string][])], ([n, code]) => {
        const iso = (x?: string) => (x === "MAC" ? "MO" : x);
        const a = iso(countryNamed(n)?.code), b = iso(countryOf(n));
        return (a === iso(code) && b === iso(code)) || `${n}: the place reader says ${a}, the visa library ${b}, it is ${code}`; });
      // Dec 9 (bug hunt): the visa reader took a US town named for a country, its state after it, as that country, so a
      // business in "Holland, MI 49423" got the Netherlands' visa routes and a trademark owner in "Lebanon, PA 17042" was
      // told a US attorney must file for them. The state after the town wins; the country's own code or name doesn't.
      forEvery("world: a US town named for a country, its state written after it, is in the US; a country's own code or name after it is the country",
        [["100 Main St, Mexico, MO 65265", "US"], ["Mexico, Maine", "US"], ["1 Elm St, Lebanon, PA 17042", "US"], ["Lebanon, TN 37087", "US"], ["Canada, KY", "US"], ["10 Main St, China, ME 04358", "US"],
          ["Peru, IN 46970", "US"], ["Poland, OH 44514", "US"], ["Jordan, MN 55352", "US"], ["Cuba, NY 14727", "US"], ["Norway, ME 04268", "US"], ["Denmark, WI 54208", "US"], ["Panama City, FL 32401", "US"],
          ["Panama City Beach, FL", "US"], ["Brazil, IN 47834", "US"], ["Holland, MI 49423", "US"], ["Holland MI 49423", "US"], ["China Grove, NC 28023", "US"], ["Jamaica, New York 11432", "US"],
          ["England, AR 72046", "US"], ["Lebanon, PA 17042, USA", "US"],
          ["Panama, PA", "PA"], ["Malta, MT", "MT"], ["Macau, MO", "MAC"], ["Tbilisi, Georgia", "GE"], ["Batumi, Georgia", "GE"], ["Panama City, Panama", "PA"], ["Kingston, Jamaica", "JM"],
          ["Dublin, Ireland", "IE"], ["Mexico City, Mexico", "MX"], ["Perth, WA, Australia", "AU"], ["work visa in Mexico", "MX"]] as [string, string][],
        ([p, want]) => { const got = countryOf(p); return got === want || `${p}: read as ${got}, it is ${want}`; });
      // Dec 10 (bug hunt): a street or a shop's own name before the town was read as the country it names, so "1660 India St,
      // San Diego, CA 92101" was India and "Hong Kong Supermarket, ..., Houston, TX 77036" Hong Kong, and Home hid the US
      // filings from them. In an address that ends in a US state, the town and the state decide.
      forEvery("world: a street or a name before a US town and state doesn't move the address abroad; a province before a country's code still does",
        [["1660 India St, San Diego, CA 92101", "US"], ["Canada Dr, Houston, TX", "US"], ["Seoul Garden, 1234 Western Ave, Los Angeles, CA 90020", "US"],
          ["Hong Kong Supermarket, 6400 Bellaire Blvd, Houston, TX 77036", "US"], ["Macau Street, Los Angeles, California", "US"], ["Singapore Ave, Cleveland, OH", "US"],
          ["Hong Kong Kitchen, Houston, TX", "US"], ["1 Main St, Toronto, Ohio", "US"],
          ["Toronto, ON, CA", "CA"], ["Toronto, Ontario, CA", "CA"], ["Calgary, Alberta, CA", "CA"], ["Vancouver, BC, CA", "CA"], ["Mumbai, MH, IN", "IN"], ["Bengaluru, KA, IN", "IN"],
          ["Berlin, BE, DE", "DE"], ["Calle 10 #43, Medellín, Antioquia, CO", "CO"], ["Rustaveli Ave, Tbilisi, Georgia", "GE"], ["Shenzhen, Guangdong, CN", "CN"],
          ["Gangnam, Seoul, KR", "KR"], ["Calle 50, Panama City, Panama", "PA"], ["100 King St W, Toronto, ON M5X 1A9, Canada", "CA"]] as [string, string][],
        ([p, want]) => { const got = countryOf(p); return got === want || `${p}: read as ${got}, it is ${want}`; });
      // Dec 3 (late): checking the research job against real government sites. What she reads has to be savable: a host under a
      // government's own namespace counts; an agent's, a law firm's or an encyclopedia's never does.
      forEvery("world: a government's own namespace counts as the agency's site, anywhere; a visa service, a law firm and a wiki never do",
        [["immigration.go.kr", true], ["www.gov.kz", true], ["immigration.gov.tw", true], ["dgip.gov.pk", true], ["www.gov.il", true], ["mup.gov.rs", true], ["sem.admin.ch", true], ["www.bmeia.gv.at", true], ["oesterreich.gv.at", true], ["www.gub.uy", true],
          ["dofi.ibz.fgov.be", true], ["www.bamf.bund.de", true], ["www.gov.scot", true], ["gov.bc.ca", true], ["immigration-quebec.gouv.qc.ca", true], ["migracion.gob.pa", true], ["immigration.go.tz", true], ["gouv.mc", true], ["www.gov.mo", true], ["immi.homeaffairs.gov.au", true],
          ["visahq.com", false], ["fragomen.com", false], ["en.wikipedia.org", false], ["gov.kz.example.com", false], ["gv.at.evil.net", false], ["admin.ch.co", false], ["mygov.com", false], ["gov-visa.org", false], ["bund.de.info", false]] as [string, boolean][],
        ([h, want]) => agencyUrlOk(`https://${h}/page`) === want || `${h}: ${!want}`);
      forEvery("world: a licence anywhere the library doesn't hold is a research job that names the place and starts at the agency's own page", WORLD, c => {
        const k = licenseResearchCase(`open a restaurant in ${c.code === "GE" ? "Tbilisi, Georgia" : c.en}`);
        return (k.place === c.en && k.steps[0].includes(c.en) && /government site only/i.test(k.steps[0]) && k.steps.some(x => /skill_save/.test(x)) && k.steps.some(x => /owner's approval/.test(x)) && k.rules.some(x => /never fall back/.test(x))) || `${c.code}: ${k.place}`; });
      forEvery("world: a country's name inside another's, a cuisine, or a US town that shares a country's name is not that country",
        [["Papua New Guinea", "PG"], ["Guinea-Bissau", "GW"], ["Equatorial Guinea", "GQ"], ["Guinea", "GN"], ["South Sudan", "SS"], ["Sudan", "SD"], ["Nigeria", "NG"], ["Niger", "NE"], ["Dominican Republic", "DO"], ["Dominica", "DM"], ["印度尼西亚", "ID"], ["印度", "IN"], ["Indiana", undefined],
          ["Lebanon, PA", undefined], ["Peru, IN", undefined], ["Cuba, MO", undefined], ["West Jordan, UT", undefined], ["Atlanta, Georgia", undefined], ["Tbilisi, Georgia", "GE"], ["Paris, TX", undefined], ["Paris, France", "FR"], ["New Mexico", undefined], ["Romania", "RO"], ["Oman", "OM"]] as [string, string | undefined][], ([t, want]) => {
          const got = worldPlaces(t).country?.code; return ((got === "US" ? undefined : got) === want) || `${t}: ${got}`; });
      forEvery("world: a cuisine or a name in a business is not where it is", ["Thai restaurant", "Turkey sandwich shop", "Chad's Bakery", "韩国料理店", "日本料理", "Indian restaurant in Austin, TX", "French bakery in Flushing, NY", "意大利餐厅，洛杉矶"], l => {
        const r = readStart(l); return (!r || /, [A-Z]{2}$/.test(r.where)) || `${l}: read as ${r.where}`; });
      // Dec 9, the bug hunt: Jersey, Guernsey, the Isle of Man, Gibraltar, the BVI and eight more places with their own
      // company law, tax and licences were read as the United States (a restaurant in St Helier got an IRS number), and
      // "Restaurant in Jersey" started no account. They are read as themselves; New Jersey's own names stay American.
      forEvery("world: a territory with its own laws is read as itself, by its towns and its Chinese name; New Jersey's places are not Jersey, nor American Samoa Samoa",
        [["Jersey", "JE"], ["St Helier, Jersey", "JE"], ["St Peter Port, Guernsey", "GG"], ["Douglas, Isle of Man", "IM"], ["Gibraltar", "GI"], ["British Virgin Islands", "VG"], ["Road Town, Tortola", "VG"],
          ["Providenciales, Turks and Caicos", "TC"], ["Philipsburg, Sint Maarten", "SX"], ["Tórshavn, Faroe Islands", "FO"], ["Nuuk, Greenland", "GL"], ["Stanley, Falkland Islands", "FK"], ["Papeete, Tahiti", "PF"],
          ["Nouméa, New Caledonia", "NC"], ["Kralendijk, Bonaire", "BQ"], ["泽西岛", "JE"], ["马恩岛", "IM"], ["直布罗陀", "GI"], ["英属维尔京群岛", "VG"],
          ["Jersey City, NJ", undefined], ["Jersey Shore, PA", undefined], ["New Jersey", undefined], ["a shop in South Jersey", undefined], ["Greenland Supermarket, Queens, NY", undefined], ["Pago Pago, American Samoa", undefined], ["美属萨摩亚", undefined], ["Apia, Samoa", "WS"]] as [string, string | undefined][], ([t, want]) => {
          const got = worldPlaces(t).country?.code; return ((got === "US" ? undefined : got) === want) || `${t}: read as ${got ?? "the US"}, it is ${want ?? "the US"}`; });
      forEvery("sign-up abroad: a business in a territory starts its account there, and a business named for one stays where it is",
        [["Restaurant in Jersey", "JE"], ["在泽西岛开餐厅", "JE"], ["Bakery in Gibraltar", "GI"], ["Jersey Mike's franchise in Dallas, TX", "US"]] as [string, string][], ([l, want]) => {
          const r = readStart(l), got = r ? worldPlaces(r.where).country?.code ?? "US" : "nothing";
          return got === want || `${l}: read as ${r?.where ?? "nothing"} (${got}), it is ${want}`; });
      // The same hunt: "Plaza Mexico, Madrid" was planned as Mexico, "Avenida Brasil, Lisboa" as Brazil and "Via Romania 5,
      // Roma" as Romania. A country's name written before the city it is in is a street's name; written as its own part
      // ("Venezuela, Valencia") it is still the country.
      forEvery("world: a street named for a country, before the city it is in, is in that city's country",
        [["Plaza Mexico, Madrid", "ES"], ["Calle Argentina 3, Madrid", "ES"], ["Avenida Brasil, Lisboa", "PT"], ["Canada Water, London", "GB"], ["Via Romania 5, Roma", "IT"],
          ["Venezuela, Valencia", "VE"], ["Calle Venezuela 12, Valencia, Spain", "ES"], ["罗马尼亚", "RO"], ["San José, Costa Rica", "CR"]] as [string, string][],
        ([t, want]) => { const got = worldPlaces(t).country?.code ?? "US"; return got === want || `${t}: read as ${got}, it is ${want}`; });
      // The same hunt: "a work visa for New Mexico" was answered with Mexico's routes, and "work in French Polynesia" with
      // nothing, because "French" was taken for the employee's nationality and "Polynesia" names nowhere.
      forEvery("visas: a demonym that opens a country's name is the place, not the employee, and a US state that holds a country's name is the US",
        [["Which work visa does an employee need to work in French Polynesia?", "PF", undefined], ["Do I need a visa for a business trip to the British Virgin Islands?", "VG", undefined],
          ["Which visa does a French engineer need to work in French Polynesia?", "PF", "FR"], ["Can a British chef work in the British Virgin Islands?", "VG", "GB"], ["Do I need a work visa for New Mexico?", "US", undefined],
          ["Work visa for a cook in Albuquerque, New Mexico", "US", undefined], ["新墨西哥州工作签证", "US", undefined], ["Does a Mexican cook need a visa for New Mexico?", "US", "MX"],
          ["Do I need a work visa for Mexico?", "MX", undefined], ["Which visa does a French engineer need to work in Japan?", "JP", "FR"]] as [string, string, string | undefined][], ([q, to, from]) => {
          const a = visaAnswer(q, { today }); return (a?.country === to && a.from === from) || `${q}: answered for ${a?.country ?? "nowhere"}, employee from ${a?.from ?? "unsaid"}`; });
      // The same hunt: "Charlotte Amalie, USVI" was planned as Charlotte, North Carolina, and "Florida, Puerto Rico" (a
      // town there) with Florida's Sunbiz, sales tax and food steps. A US territory is in the US and in no state.
      forEvery("world: a place in a US territory gets no state's steps, and a business named for one stays in its state",
        [["Charlotte Amalie, USVI", undefined], ["Christiansted, VI 00820", undefined], ["Florida, Puerto Rico", undefined], ["San Juan, Puerto Rico", undefined], ["Ponce, PR 00731", undefined],
          ["Hagåtña, Guam", undefined], ["Saipan, CNMI", undefined], ["Pago Pago, American Samoa", undefined], ["波多黎各圣胡安", undefined], ["美国关岛", undefined],
          ["Guam Grill, Houston, TX", "TX"], ["Puerto Rico Bakery, Chicago, IL", "IL"], ["Little Puerto Rico, Orlando, FL", "FL"], ["Virgin Islands Cafe, Brooklyn, NY", "NY"]] as [string, string | undefined][],
        ([t, want]) => {
          const ids = previewPlan("Restaurant", t, undefined, { today }).apps.map(a => a.id);
          const states = [...new Set(ids.map(id => id.split("-")[1]?.toUpperCase()).filter(c => c && US_STATE_CODES.has(c)))];
          const ok = want ? stateOf(t) === want && states.every(c => c === want) : stateOf(t) === undefined && !worldPlaces(t).city && states.length === 0 && ids.includes("pv-irs-ss4");
          return ok || `${t}: read in ${stateOf(t) ?? worldPlaces(t).city?.en ?? "no state"}, steps of ${states.join(", ") || "no state"}; it is ${want ?? "a territory"}`; });
      // The same hunt: "Osaka", "Busan", "New Delhi", 新北市 and "Accra" were read as US addresses (the federal steps, an
      // IRS EIN), and "Porto Alegre" as Porto, Portugal. A big city abroad named alone is in its country, and can start
      // an account there; no US town the lists know goes by its name, and a business named for one stays where it is.
      const usNames = [...new Set([...KNOWN_TOWNS.flatMap(t => t.names), ...Object.keys(CITY_SITES).map(k => k.split("|")[0]), ...WORLD_CITIES.filter(c => c.country === "US").flatMap(c => c.aliases)].map(n => unaccent(n.toLowerCase())))];
      forEvery("world: a big city abroad named alone is planned as it is with its country named, starts an account there, and no US town the lists know goes by its name",
        Object.entries(ABROAD_CITIES).flatMap(([code, names]) => Object.entries(names).map(([n, city]) => [code, n, city] as const)), ([code, n, city]) => {
          const k = anyCountry(code)!, ids = (p: string) => previewPlan("Restaurant", p, undefined, { today }).apps.map(a => a.id).sort().join(",");
          const clash = usNames.find(u => /[a-z]/.test(n) ? new RegExp(`(^|[^a-z])${n}([^a-z]|$)`).test(u) : u.includes(n));
          const got = worldPlaces(n).country?.code, far = farPlace(n);
          if (clash) return `${n}: a US town goes by it (${clash})`;
          if ((got === "MAC" ? "MO" : got) !== code) return `${n}: read in ${got ?? "the US"}, it is in ${k.en}`;
          if (ids(n) !== ids(`${n}, ${k.en}`)) return `${n}: planned apart from "${n}, ${k.en}"`;
          return far?.city === city || `${n}: sign-up keeps ${far ? far.city : "nothing"}, it is ${city}`; });
      forEvery("world: a business named for a big city abroad, at a US address, stays in its state; a name a US town also goes by waits for its country at sign-up",
        [["Osaka Sushi, Houston, TX", "TX"], ["Mumbai Grill, Edison, NJ", "NJ"], ["Cebu Bakery, Daly City, CA", "CA"], ["Hanoi Pho, Westminster, CA", "CA"], ["Busan BBQ, Fort Lee, NJ", "NJ"],
          ["Accra Kitchen, Bronx, NY", "NY"], ["Medellin Cafe, Miami, FL", "FL"], ["Moscow", "=RU"], ["Delhi", "=IN"], ["Riga", "=LV"], ["Palermo", "=IT"], ["Odessa", undefined],
          // the afternoon's 17 more (Brno, Sarajevo, Mombasa ...) and the names a US town also goes by, which still wait
          ["Sarajevo Grill, St. Louis, MO", "MO"], ["Brno Bakery, Chicago, IL", "IL"], ["Mombasa Cafe, Seattle, WA", "WA"], ["Novi, MI", "MI"],
          ["Belgrade", "=RS"], ["Montevideo", "=UY"], ["Brisbane", "=AU"], ["Malmo", "=SE"],
          // Dec 10's capitals: a business named for one stays at its US address, and a capital a US town goes by waits
          ["Samarkand Grill, Brooklyn, NY", "NY"], ["Bukhara Restaurant, Houston, TX", "TX"], ["Jaipur Palace, Chicago, IL", "IL"], ["Mogadishu Cafe, Minneapolis, MN", "MN"],
          ["Havana", "=CU"], ["Kingston", undefined], ["Nassau", "=BS"], ["Monrovia", undefined], ["Freetown", "=SL"]] as [string, string | undefined][],
        // since 2026-12-27 the plan, which has nobody to ask, reads such a name as the city fifty times the town's size ("=RU"); sign-up still asks
        ([t, want]) => { const k = worldPlaces(t).country?.code; if (want?.startsWith("=")) return (k === want.slice(1) && !farPlace(t)) || `${t}: read in ${k ?? "the US"}, it is ${want.slice(1)}, and sign-up asks`; return (stateOf(t) === want && (!k || k === "US")) || `${t}: read in ${stateOf(t) ?? k ?? "the US"}, it is ${want ?? "the US, its state unsaid"}`; });
      // Dec 10: "Reykjavik", "Ulaanbaatar", "Bamako" and 123 more capitals and big cities were planned in the US. The Dec 9
      // list held the biggest cities of the 70 countries someone had tried, and nothing checked the rest of the 216 the
      // reader knows by name. Every one reads a city of its own named alone, or names the capital that waits, and why.
      const CAPITAL_WAITS: Record<string, [capital: string, why: string]> = {
        AG: ["St. John's", "US towns and Newfoundland's capital"], AI: ["The Valley", "a phrase"], BB: ["Bridgetown", "a town in Ohio"], BM: ["Hamilton", "US towns"],
        BS: ["Nassau", "a county in New York"], CR: ["San José", "California"], CV: ["Praia", "a word"], DM: ["Roseau", "Minnesota"], DZ: ["Algiers", "a New Orleans neighbourhood"],
        GD: ["St. George's", "Bermuda's St. George's and US towns"], GY: ["Georgetown", "US towns"], KI: ["Tarawa", "Tarawa Terrace, North Carolina"], KM: ["Moroni", "Utah"],
        KY: ["George Town", "Penang's capital too"], LR: ["Monrovia", "California"], LV: ["Riga", "New York"], MU: ["Port Louis", "Port-Louis, Guadeloupe, too"], MV: ["Male", "a word"],
        PA: ["Panama City", "Florida"], SC: ["Victoria", "Texas, and British Columbia's capital"], SL: ["Freetown", "Massachusetts"], SV: ["San Salvador", "an island in the Bahamas too"],
        VC: ["Kingstown", "North and South Kingstown, Rhode Island"], FK: ["Stanley", "US towns"], IM: ["Douglas", "US towns"], SX: ["Philipsburg", "Montana and Pennsylvania"],
      };
      /** read by a name of its own the lists above don't hold: a city-state's name, or a city in CITY_ALIASES */
      const READ_ALONE: Record<string, string> = { GE: "Tbilisi", LB: "Beirut", CG: "Brazzaville", MC: "Monaco", LU: "Luxembourg", SM: "San Marino", VA: "Vatican City", GI: "Gibraltar", ST: "São Tomé" };
      forEvery("world: every country the reader knows by name reads a city of its own named alone, or names the capital that waits for its country and why",
        allCountries().filter(k => k.code !== "US"), k => {
          const code = k.code === "MO" ? "MAC" : k.code;
          const own = Object.keys(ABROAD_CITIES[k.code] ?? {}).length > 0 || WORLD_CITIES.some(c => c.country === k.code || c.country === code)
            || (!!READ_ALONE[k.code] && worldPlaces(READ_ALONE[k.code]).country?.code === k.code && !!farPlace(READ_ALONE[k.code]));
          const waits = CAPITAL_WAITS[k.code];
          if (own && waits) return `${k.en}: a city of its own is read, so ${waits[0]} no longer needs to be listed as waiting`;
          if (waits) return !farPlace(waits[0]) || `${k.en}: ${waits[0]} is read now; take it off the waiting list`;
          return own || `${k.en}: no city of its own is read named alone, and no capital is listed as waiting for it`; });
      // Dec 9: "Ramen shop in Tokyo" asked for the country on the first screen and in a first text, though "Ramen shop in
      // Osaka" didn't and the plan itself already read Tokyo as Japan: the biggest cities the registry holds (Tokyo, Mexico
      // City, São Paulo, Nairobi, Istanbul) and a neighbourhood with its city ("Kreuzberg, Berlin") started nothing.
      forEvery("world: a city the registry holds, said alone by a name no US town goes by, starts an account there and is planned as it is with its country named",
        Object.entries(BARE_NAMES), ([n, city]) => {
          const c = WORLD_CITIES.find(x => x.en === city && x.country !== "US"), k = c && WORLD_COUNTRIES.find(x => x.code === c.country);
          const clash = usNames.find(u => new RegExp(`(^|[^a-z])${n}([^a-z]|$)`).test(u));
          const ids = (p: string) => previewPlan("Restaurant", p, undefined, { today }).apps.map(a => a.id).sort().join(",");
          if (!c || !k) return `${n}: ${city} is not a city the registry holds abroad`;
          if (clash) return `${n}: a US town goes by it (${clash})`;
          const s = readStart(`Restaurant in ${n}`), far = farPlace(n);
          if (far?.city !== city || s?.city !== city) return `${n}: sign-up keeps ${far?.city ?? "nothing"} and starts ${s?.where ?? "nothing"}, it is ${city}`;
          return ids(n) === ids(`${city}, ${k.en}`) || `${n}: planned apart from "${city}, ${k.en}"`; });
      forEvery("world: a neighbourhood and its city abroad start there; the same names at a US address stay in its state, and a name a US town goes by still waits for its country",
        [["Westminster, London", "London"], ["Soho, London", "London"], ["Canary Wharf, London", "London"], ["Kreuzberg, Berlin", "Berlin"], ["Mitte, Berlin", "Berlin"], ["Le Marais, Paris", "Paris"],
          ["Shibuya, Tokyo", "Tokyo"], ["Polanco, Mexico City", "Mexico City"], ["Makati, Manila", "Manila"], ["Ikeja, Lagos", "Lagos"], ["Sandton, Johannesburg", "Johannesburg"], ["Giza, Cairo", "Cairo"],
          ["Westminster, CA", "CA"], ["Camden, NJ", "NJ"], ["Kensington, MD", "MD"], ["Belleville, IL", "IL"], ["Paris, TX", "TX"], ["Toluca, IL", "IL"], ["Manila, AR", "AR"], ["Medina, OH", "OH"],
          ["Little Tokyo, Los Angeles", "CA"], ["Tokyo Ramen in Houston, TX", "TX"], ["Saigon Pho in Westminster, CA", "CA"], ["Doha Grill in Dearborn, MI", "MI"],
          ["London", undefined], ["Toronto", undefined], ["Manila", undefined], ["Toluca", undefined], ["Medina", undefined], ["Johannesburg", undefined], ["Bogota", undefined], ["Westminster", undefined], ["Soho", undefined]] as [string, string | undefined][],
        ([t, want]) => {
          const line = /\bin\b/.test(t) ? t : `Restaurant in ${t}`, s = readStart(line), place = parsePlace(readLine(line).place);
          if (want === undefined) return !s || `${t}: started in ${s.where}, it waits for its country`;
          if (/^[A-Z]{2}$/.test(want)) return place?.state === want || `${t}: read in ${place ? `${place.city}, ${place.state}` : "nothing"}, it is in ${want}`;
          return (s?.city === want && !US_STATE_CODES.has(s.state)) || `${t}: started ${s?.where ?? "nothing"}, it is ${want}`; });
      // Dec 9, the filing flows hunt: a place's name inside a business's name was read as the place whenever the place it
      // stands in wasn't a listed city or came with no state. "China Garden, Los Angeles" was told to ask China's
      // licensing authority, "Mexico Lindo, Houston" Mexico's, 在洛杉矶开台湾奶茶店 Taiwan's; "Texas BBQ restaurant in Los
      // Angeles" got Texas's steps beside California's, and "Chicago pizza shop in Houston" started an account in Chicago.
      forEvery("world: a place's name inside a business's name isn't where it is when another place stands (China Garden, Los Angeles; Chicago pizza shop in Houston; 在洛杉矶开台湾奶茶店)",
        [["China Garden, Los Angeles", "LA", ["CN"]], ["Mexico Lindo, Houston", "HOU", ["MX"]], ["China King, Brooklyn", "NYC", ["CN"]], ["Korea BBQ, Los Angeles", "LA", ["KR"]],
          ["Thailand Kitchen, Los Angeles", "LA", ["TH"]], ["Japan Sushi, Los Angeles", "LA", ["JP"]], ["Vietnam Pho, Houston", "HOU", ["VN"]], ["Little Tokyo, Los Angeles", "LA", ["JP", "JP-TYO"]],
          ["Texas Roadhouse, Los Angeles", "LA", ["TX"]], ["Texas BBQ restaurant in Los Angeles", "LA", ["TX"]], ["Chicago Pizza, Los Angeles", "LA", ["IL", "CHI"]], ["Chicago pizza shop in Houston", "HOU", ["IL", "CHI"]],
          ["Philly Cheesesteak, Houston", "HOU", ["PA", "PHL"]], ["Hawaiian BBQ, Houston", "HOU", ["HI"]], ["Kansas City BBQ, Los Angeles", "LA", ["MO", "KS", "US-KCMO"]], ["Mexico City Tacos, Chicago", "CHI", ["MX", "MX-CMX"]],
          ["Rio de Janeiro Steakhouse, Houston", "HOU", ["BR"]], ["Osaka Sushi, Brooklyn", "NYC", ["JP"]], ["Penang Cuisine, Flushing", "NYC", ["MY"]], ["Medellin Bakery, Queens", "NYC", ["CO"]],
          ["What permits does China Garden, Los Angeles need?", "LA", ["CN"]], ["Do I need a business license for my Chicago pizza shop in Houston?", "HOU", ["IL", "CHI"]],
          ["在洛杉矶开一家台湾奶茶店", "LA", ["TW"]], ["在纽约开北京烤鸭店", "NY", ["CN", "CN-BJ"]], ["在洛杉矶开香港茶餐厅", "LA", ["HK", "HK-HKG"]], ["在西雅图开新加坡餐厅", "SEA", ["SG", "SG-SIN"]],
          ["在旧金山开意大利面馆", "SF", ["IT", "EU"]], ["在洛杉矶开重庆小面", "LA", ["CN", "CN-CQ"]], ["釜山烤肉 洛杉矶", "LA", ["KR"]], ["孟买餐厅，纽约", "NY", ["IN"]]] as [string, string, string[]][],
        ([t, want, not]) => {
          const got = placesOf(t), k = worldPlaces(t).country?.code, st = stateOf(t), stray = got.filter(c => not.includes(c));
          return (got.includes(want) && !stray.length && (!k || k === "US") && (!st || !not.includes(st))) || `${t}: planned in ${got.join(",") || k}${st ? `, state ${st}` : ""}`; });
      forEvery("world: the start line and Odelia's answers take the place a business stands in, not the one in its name",
        [["Chicago pizza shop in Houston", "Houston, TX"], ["Texas BBQ restaurant in Los Angeles", "Los Angeles, CA"], ["Shanghai noodle shop in Dayton, OH", "Dayton, OH"], ["Busan BBQ, Los Angeles", "Los Angeles, CA"]] as [string, string][],
        ([l, want]) => (readStart(l)?.where === want) || `${l}: started in ${readStart(l)?.where ?? "nothing"}`);
      forEvery("world: Odelia sends a business named for a place to the place it stands in, never the one in its name",
        [["What permits does China Garden, Los Angeles need?", /China/], ["What licenses do I need for Mexico Lindo, Houston?", /Mexico/], ["我在洛杉矶开台湾奶茶店需要什么许可证？", /Taiwan/], ["Do I need a business license for my Chicago pizza shop in Houston?", /Chicago/]] as [string, RegExp][],
        ([q, wrong]) => { const g: any = groundedAnswer(q, { today: "2026-12-09" }); const en = g ? (typeof g.text === "string" ? g.text : g.text?.en ?? "") : ""; return !wrong.test(en) || `${q}: ${en.slice(0, 160)}`; });
      // what reads the business out must leave a place that is written whole alone: beside its state or country, in brackets,
      // or after "in" when the last part doesn't hold it
      forEvery("world: a place written with its state, its country or in brackets stays itself (Kansas City, MO; 圣地亚哥（智利）; 中国香港; Bakery in Macau, MO)",
        [["Kansas City, MO", "US-KCMO"], ["Kansas City, Missouri", "MO"], ["Kansas City, Kansas", "KS"], ["Paris, Texas", "TX"], ["Paris, France", "FR"], ["a cafe in Osaka", "JP"], ["圣地亚哥（智利）", "CL"], ["Santiago (Chile)", "CL"],
          ["中国香港", "HK"], ["澳门，中国", "MAC"], ["日本大阪", "JP"], ["上海浦东新区", "CN-SH"], ["Shanghai Pudong, China", "CN-SH"], ["Bakery in Macau, MO", "MAC"], ["Mexico, Missouri", "MO"], ["Lima, Ohio", "OH"],
          ["Valencia, CA", "CA"], ["Brooklyn, New York", "NYC"], ["Pizza place, Plano, TX", "PLA"], ["Hilo, Hawaii", "HI"], ["Hawaiian Gardens, CA", "LAC"], ["Washington, DC", "DC"]] as [string, string][],
        ([t, want]) => placesOf(t).includes(want) || `${t}: planned in ${placesOf(t).join(",")}`);
      forEvery("sign-up abroad: a business written in Traditional characters is the same business as in Simplified", [["火鍋店", "火锅店"], ["麵包店", "面包店"], ["餐廳", "餐厅"], ["茶飲店", "茶饮店"], ["進口食品", "进口食品"], ["傢俱店", "家具店"], ["倉庫", "仓库"], ["奶茶店", "奶茶店"]] as const, ([t, sm]) => {
        const ids = (what: string) => firstWorkspace({ what, city: "Hong Kong", state: "Hong Kong SAR", lang: "zh", months: 3 }).state.apps.map(a => a.official).join(",");
        return (simp(t) === sm && simp(sm) === sm && ids(t) === ids(sm)) || `${t}: ${simp(t)} gets ${ids(t)}, ${sm} gets ${ids(sm)}`; });
    }
    forEvery("agency hosts: a country's bare gov, gob or gouv domain counts, with or without www", ["gov.mo", "gov.kz", "gob.mx", "gouv.fr", "go.jp", "gov.hk"], d => (agencyUrlOk(`https://www.${d}/x`) && agencyUrlOk(`https://${d}/x`) && !agencyUrlOk(`https://not${d}/x`)) || d);
  }
  // Dec 2: the sample's scripted agent answered "we're hiring someone from another country" with the Fremont shop
  // ("another" matched a script about a second store). A visa question is the visa library's, in every wording.
  const visaAsks = [
    ...[...new Set([...VISA_COUNTRIES, ...VISIT_COUNTRIES])].flatMap(c => [`Which work visa does a new hire need in ${visaCountryName(c).en}?`, `Which visa for a business trip to ${visaCountryName(c).en}?`]),
    "We're hiring someone from another country. Ask me where they will work and their nationality, then show the work visa routes from the official sources and start their case.",
    "A team member is traveling for business. Ask me which country and their nationality, then show the visitor visa route from the official source.",
    "我们要聘用一位外国员工。先问我工作国家和对方国籍，再按官方来源列出工作签证路径，并开始办理。",
    "一位同事要出差。先问我去哪个国家和对方国籍，再按官方来源列出访问签证路径。",
  ];
  forEvery("visa: the sample's scripted agent answers a visa question from the visa library, or asks which country, never from a store script", visaAsks, q => {
    const said = (__plansForRecording.plan({ text: q }, { lang: "en", current: SAMPLE }).reply?.text ?? []).map(t => t.en).join(" ");
    const lib = visaAnswer(q, { today: new Date().toISOString().slice(0, 10) });
    const named = /^Which /.test(q);
    return (!/Fremont|seller's permit|Which city/.test(said) && (named ? !!lib && said.includes(lib.texts[0].en) : /Which country/.test(said))) || `${q.slice(0, 60)} -> ${said.slice(0, 80)}`; });
  // Dec 5: asked 梳理澳門奶茶店需要的全部执照, the sample answered for San Jose (its own city) with the whole line as the
  // business, and its Chinese reply said "Macau, Macau SAR的". A mapping request is read for the place it names, in
  // either language; the reply names the place in the reply's language; the sample's own city only when none is named.
  forEvery("sample: a request to map licenses is answered for the place it names, in either language, with the place in the reply's own language",
    [["Map every license I need for a milk tea shop in Houston, TX", "en", "US", "Houston"], ["Map every license we need for a café in San José, Costa Rica", "en", "CR", "Costa Rica"],
      ["Map every license I need for a tea shop in Macau", "en", "MAC", "Macau"], ["梳理澳門奶茶店需要的全部执照", "zh", "MAC", "澳门"], ["列出香港茶餐厅需要的全部许可", "zh", "HK", "香港"],
      ["梳理圣何塞奶茶店需要的全部执照", "zh", "US", "圣何塞"], ["Map every license I need", "en", "US", "San Jose"]] as [string, "en" | "zh", string, string][],
    ([q, lang, country, place]) => {
      const r = __plansForRecording.plan({ text: q }, { lang, current: SAMPLE }).reply, said = (r?.text ?? []).map(t => t[lang]).join(" ");
      return (r?.matches?.country === country && said.includes(place) && !/Macau SAR的|Hong Kong SAR的|需要的全部/.test(said)) || `${q} -> ${r?.matches?.country} ${r?.matches?.where}: ${said.slice(0, 90)}`; });
}

/* ------------------------------------------------------------------------------------------------------------------
   Invariants the code leans on without saying so
   ------------------------------------------------------------------------------------------------------------------ */

// Text approvals: PROVED over every combination of the fields the rule reads. Only a filing's own card, never a payment.
const KINDS_A = ["file", "pay", "send", "change", "sign", "share", "call", "account"], BOOL = [false, true];
const LATTICE = KINDS_A.flatMap(kind => BOOL.flatMap(app => BOOL.flatMap(autopilot => BOOL.flatMap(withdrawn => BOOL.map(purchase => ({ id: "x", kind, app: app ? "a1" : undefined, autopilot, withdrawn, purchase: purchase ? "p1" : undefined }))))));
forEvery("approvals: a text can approve a filing's own card and nothing else", LATTICE, a => textApprovable(a as never) === (a.kind === "file" && !!a.app && !a.autopilot && !a.withdrawn && !a.purchase) || "the rule and the code disagree");
forEvery("approvals: nothing is approvable from nothing", [undefined], a => textApprovable(a) === false || "an absent card was approvable");

// Calendar math: PROVED for every day from 2024 through 2031 and every offset the product uses.
const DAYS: string[] = []; for (let t = Date.UTC(2024, 0, 1); t <= Date.UTC(2031, 11, 31); t += 864e5) DAYS.push(new Date(t).toISOString().slice(0, 10));
forEvery("dates: adding n days and counting the days between give n back, every day for eight years", DAYS, d => { for (const n of [-366, -90, -30, -1, 0, 1, 7, 30, 31, 60, 90, 180, 365, 366, 730]) { const e = addDays(d, n); if (!/^\d{4}-\d{2}-\d{2}$/.test(e) || daysLeft(e, d) !== n) return `${d} + ${n} = ${e}, ${daysLeft(e, d)} days apart`; } return true; });
// inDays counts from the day this opened (the sample is made then, src/time.ts); daysUntil counts from today. They agree
// until midnight on this clock, and a day apart after it: CI crossed New York's on 2026-12-27 and the property that
// called the two one day failed on every n. `opened` is asked before and after, so a midnight between the two reads
// is asked again and never read as a wrong date.
// (1cc0b08, an hour before this, read it as the two reads falling either side of midnight and asked both on one day;
// loaded a minute before midnight, that check still fails on all 1,601, since inDays keeps the day it opened.)
forEvery(`dates: "in n days" is n days from the day this opened, on this clock (${Intl.DateTimeFormat().resolvedOptions().timeZone}), across both clock changes, also past midnight`, Array.from({ length: 1601 }, (_x, i) => i - 800), n => {
  for (let i = 0; i < 3; i++) { const opened = daysUntil(inDays(0)), got = daysUntil(inDays(n)); if (opened === daysUntil(inDays(0))) return got === n + opened || `inDays(${n}) = ${inDays(n)}, which is ${got} days away, ${-opened} days after this opened`; }
  return "three midnights in a row";
});
// The app's own today is the clock's, also in a tab or a server left open past midnight: the clock is moved on under the
// two and each is asked again. The same failure showed that agent.ts, Stores, ReplicateStore and App took today from
// inDays(0), the day the tab opened: a log written the next morning went under yesterday's date.
forEvery("dates: with the clock moved on n days, today moves with it and the sample's days stay where they were made", [1, 2, 7, 30, 365], n => {
  // noon of the day n days on, so an hour lost or gained to a clock change on the way can't move the day
  const Real = Date, t0 = Real.now(), d0 = new Real(t0), noon = new Real(d0.getFullYear(), d0.getMonth(), d0.getDate() + n, 12).getTime(), was = { live: daysFromNow(0), kept: inDays(3) };
  class Later extends Real { constructor(...a: unknown[]) { if (a.length) super(...(a as [number])); else super(noon); } static now() { return noon; } }
  try { (globalThis as { Date: DateConstructor }).Date = Later as unknown as DateConstructor;
    const live = daysFromNow(0), kept = inDays(3), until = daysUntil(was.live);
    if (new Real(t0).getDate() !== new Real().getDate()) return true; // midnight came during the check itself
    return (daysLeft(live, was.live) === n && until === -n && kept === was.kept) || `${n} days on: today ${was.live} -> ${live}, ${until} days until the old one, the sample's ${was.kept} -> ${kept}`;
  } finally { (globalThis as { Date: DateConstructor }).Date = Real; }
});
{
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${d}/${e.name}`] : []);
  const SAMPLE_MADE_IN = new Set(["src/time.ts", "src/model.ts", "src/collab.ts", "src/feed.ts"]);
  forEvery("dates: only the files that make the sample count from the day the tab opened (inDays); everything else asks the clock (daysFromNow)", walk("src").filter(f => !SAMPLE_MADE_IN.has(f)), f => !/\binDays\b/.test(readFileSync(f, "utf8")) || `${f} uses inDays: a tab open past midnight keeps yesterday as today`);
}
forEvery("dates: consecutive days never repeat or skip", Array.from({ length: 1600 }, (_x, i) => i - 800), n => daysLeft(inDays(n + 1), inDays(n)) === 1 || `${inDays(n)} then ${inDays(n + 1)}`);

// Money: PROVED for 0 to 2,000 stores and every tier.
forEvery("pricing: a plan's charge is a whole number of cents, never under one store's, and never falls as stores are added", Array.from({ length: 2001 }, (_x, i) => i), n => { for (const iv of ["year", "month"] as const) { const a = planChargeUsd(iv, n), b = planChargeUsd(iv, n + 1); if (!(a > 0) || Math.round(a * 100) !== a * 100 || b < a || a < planChargeUsd(iv, 1)) return `${iv} ${n}: ${a} then ${b}`; } return true; });
forEvery("pricing: paying by the year never costs more than twelve months", [1, 2, 3, 5, 10, 50, 100, 500], n => planChargeUsd("year", n) <= 12 * planChargeUsd("month", n) || `${n} stores`);
forEvery("pricing: every per-license fee is a real amount, and only the free tier is free", ["license", "complex", "renewal", "free"] as const, t => { const u = tierUsd(t); return (Number.isFinite(u) && u >= 0 && (u === 0) === (t === "free")) || `${t} = ${u}`; });
forEvery("pricing: a complex license never costs less than a plain one", [0], () => SIMPLE.complexOnApprovalUsd >= SIMPLE.licenseOnApprovalUsd || "complex is cheaper");
forEvery("pricing: every add-on is a whole number of cents in Stripe", Object.entries(MODULE_PRICES), ([k, p]) => { const c = moduleStripeCents(p); return (Number.isInteger(c) && c > 0) || `${k} = ${c}`; });
await forAll("cost: a call's cost is finite, never negative, and never falls when any token count grows", r => ({ model: pick(r, ["anthropic:claude-sonnet-5-5", "anthropic:claude-opus-5-5", "anthropic:claude-haiku-5-5", "google:gemini-2.5-flash", "some-unknown-model"]), u: { input_tokens: int(r, 0, 400000), output_tokens: int(r, 0, 60000), cache_read_input_tokens: int(r, 0, 300000), cache_creation_input_tokens: int(r, 0, 100000) }, k: pick(r, ["output_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"] as const), more: int(r, 1, 50000) }), ({ model, u, k, more }) => {
  const at = new Date("2026-12-01T00:00:00Z"), a = costOf(model, u, at), b = costOf(model, { ...u, [k]: u[k] + more }, at);
  return (Number.isFinite(a) && a >= 0 && b >= a) || `${a} then ${b} with ${more} more ${k}`;
});
await forAll("cost: junk in the usage never makes a cost negative or not a number", r => ({ input_tokens: pick(r, [NaN, -5, Infinity, undefined, 12]) as number, output_tokens: pick(r, [NaN, -1, undefined, 40]) as number, cache_read_input_tokens: pick(r, [-9, undefined, 3]) as number }), u => { const c = costOf("anthropic:claude-sonnet-5-5", u, new Date("2026-12-01T00:00:00Z")); return (c >= 0 && !Number.isNaN(c)) || `cost ${c}`; }, 200);

// The library: PROVED over every form it holds.
forEvery("library: form ids are unique", [FORMS.map(f => f.id)], ids => new Set(ids).size === ids.length || `repeats: ${ids.filter((x, i) => ids.indexOf(x) !== i).slice(0, 5).join(", ")}`);
// Every address is https since 2026-12-26: Los Angeles County's, the last two on http, open on admin.publichealth.lacounty.gov.
forEvery("library: every form has its title, agency and filing line in both languages, and an https address", FORMS, f => (!!f.title.en && !!f.title.zh && !!f.agency.en && !!f.agency.zh && !!f.how.en && !!f.how.zh && /^https:\/\/[^\s]+$/.test(f.url)) || `${f.id}: ${f.url}`);
forEvery("library: an official PDF is on https or is one of ours", FORMS.filter(f => f.pdf), f => /^(https:\/\/|\/)/.test(f.pdf!) || `${f.id}: ${f.pdf}`);
forEvery("library: a form's lines have unique ids, and a pick-one line never lists a choice twice", FORMS.filter(f => f.fields?.length), f => { const ids = f.fields!.map(x => x.id); if (new Set(ids).size !== ids.length) return `${f.id}: line ${ids.find((x, i) => ids.indexOf(x) !== i)} twice`; const dup = f.fields!.find(x => x.options && new Set(x.options).size !== x.options.length); return !dup || `${f.id}.${dup.id}: a choice twice`; });

// Documents: one entry per document, its earlier versions behind it (Dec 3, 2026: four copies of one SS-4 side by side).
await forAll("documents: every file is shown once, a filled form under its newest version, and no form shows twice for one application", r => {
  const n = int(r, 0, 14), docs: Doc[] = [];
  for (let i = 0; i < n; i++) {
    const form = pick(r, ["Form SS-4", "Form LLC-12", "DE 1", "none"]), app = pick(r, ["ein", "seller", "edd", undefined]);
    const name = form === "none" ? pick(r, ["lease.pdf", "menu.pdf", "sign-drawing.pdf"]) : `${form}, filled, version ${int(r, 1, 6)}.pdf`;
    docs.push({ id: `d${i}`, name, kind: "pdf", size: 1000, by: "agent", at: `2026-11-${String(int(r, 1, 28)).padStart(2, "0")}T00:00:00Z`, app, tag: { en: "x", zh: "x" } });
  }
  return docs;
}, docs => {
  const g = groupDocs(docs), seen = g.flatMap(x => [x.head, ...x.older]).map(d => d.id).sort();
  if (seen.join() !== docs.map(d => d.id).sort().join()) return "a file is missing or shown twice";
  const keys = g.filter(x => versionOf(x.head)).map(x => `${x.head.app}|${titleOf(x.head).toLowerCase()}`);
  if (new Set(keys).size !== keys.length) return "one form shows twice for one application";
  for (const x of g) {
    const h = versionOf(x.head);
    if (!h && x.older.length) return `${x.head.name} has versions but isn't a filled form`;
    if (x.older.some(o => versionOf(o)!.n > h!.n || o.app !== x.head.app)) return `${x.head.name} isn't the newest version`;
  }
  return true;
});
forEvery("documents: a file's name reads as words, a filled form by its form", [["Form SS-4, filled, version 4.pdf", "ein", "Form SS-4"], ["sign-permit-application.pdf", undefined, "Sign permit application"], ["ein-confirmation-cp575.pdf", "ein", "EIN confirmation CP575"], ["My lease (signed).pdf", undefined, "My lease (signed)"], ["menu.pdf", undefined, "Menu"], ["iPhone scan.pdf", undefined, "iPhone scan"], ["Form SS-4, filled, version 2.pdf", undefined, "Form SS-4, filled, version 2"]] as const, ([name, app, want]) => titleOf({ name, app }) === want || `${name}: ${titleOf({ name, app })}`);

forEvery("documents: on every shelving (purpose, agency, store, none) each document sits on exactly one shelf, and no shelf is empty", ["purpose", "agency", "store", "none"] as CatalogBy[], by => {
  const g = groupDocs(SAMPLE.docs), shelves = catalog(g, by, SAMPLE.apps, SAMPLE.stores);
  const ids = shelves.flatMap(s => s.groups.map(x => x.head.id)).sort();
  if (ids.join() !== g.map(x => x.head.id).sort().join()) return `${by}: a document is missing or on two shelves`;
  return !shelves.some(s => !s.groups.length) || `${by}: an empty shelf`;
});
forEvery("documents: what a sample document is for", [["d-ein", "company"], ["d-seller", "company"], ["d-btc", "company"], ["d-signapp", "building"], ["d-fh1", "food"], ["d-lease", "property"], ["d-art", "company"]] as const, ([id, want]) => {
  const d = SAMPLE.docs.find(x => x.id === id)!, got = purposeOf(d, SAMPLE.apps.find(a => a.id === d.app)).key;
  return got === want || `${d.name}: ${got}, not ${want}`;
});
forEvery("documents: an employer registration is about staff, the employer identification number is about the company", [["Employer registration (DE 1)", "California EDD", "people"], ["Employer Identification Number", "Internal Revenue Service", "company"], ["Liquor license", "California ABC", "alcohol"]] as const, ([name, agency, want]) => {
  const got = purposeOf({ id: "x", name: "x.pdf", kind: "pdf", size: 1, by: "agent", at: "2026-12-01", app: "a", tag: { en: "", zh: "" } }, { name: { en: name, zh: name }, agency: { en: agency, zh: agency } } as never).key;
  return got === want || `${name}: ${got}`;
});
// 2026-12-07: the Customers hero copied claude.com's last frame, not its motion. The motion it has now (site/count-on.js)
// clamps its math where it is computed (the first lesson): every ease, the photo's zoom, the ink's spread and any value a
// timeline hands to a style stay finite and in range, at and past every end, whatever time or value comes in.
{
  type Ease = (t: number) => number;
  type Coh = { E: Record<string, Ease>; zoomAt: Ease; inkAt: Ease; riseOf: (n: number) => { s: number; c: number; y0: number };
    TL: new () => { to(els: unknown, from: Record<string, number>, to: Record<string, number>, at: number, dur: number, ease?: Ease): unknown; v(el: unknown, p: string, t: number): number | undefined; render(t: number): void } };
  const win: { CountOn?: Coh } = {};
  runInNewContext(readFileSync("site/count-on.js", "utf8"), { window: win, WeakMap, Map, Math, Number, Array, Object, String, Promise, isFinite, performance });
  const coh = win.CountOn!;
  const inUnit = (v: number) => Number.isFinite(v) && v >= -1e-9 && v <= 1 + 1e-9;
  await forAll("customers motion: every ease is 0 to 1 whatever time comes in", float, x => { for (const [n, e] of Object.entries(coh.E)) { const v = e(x); if (!inUnit(v)) return `${n}(${x}) = ${v}`; } return true; });
  await forAll("customers motion: the photo's zoom stays between 1 and 1.3 at any time", float, x => { const z = coh.zoomAt(x); return (Number.isFinite(z) && z >= 1 && z <= 1.3) || `zoomAt(${x}) = ${z}`; });
  await forAll("customers motion: the ink's spread stays 0 to 1 at any time", float, x => inUnit(coh.inkAt(x)) || `inkAt(${x}) = ${coh.inkAt(x)}`);
  await forAll("customers motion: a line's rise is finite for any place in the stack", r => int(r, -5, 400), n => { const R = coh.riseOf(n); return ([R.s, R.c, R.y0].every(Number.isFinite) && R.y0 >= 0 && R.y0 <= 1.733) || `riseOf(${n}) = ${show(R)}`; });
  await forAll("customers motion: a timeline hands styles only finite numbers, from any values at any time", r => [float(r), float(r), float(r), float(r), float(r)] as const, ([a, b, at, dur, t]) => {
    const styles: Record<string, string> = {}, el = { style: { setProperty: (k: string, v: string) => { styles[k] = v; }, set opacity(v: string) { styles.opacity = v; }, set transform(v: string) { styles.transform = v; }, set fontWeight(v: string) { styles.fontWeight = v; } } };
    const tl = new coh.TL();
    tl.to(el, { y: a, opacity: a, fontWeight: a, "--goo": a }, { y: b, opacity: b, fontWeight: b, "--goo": b }, at, dur, coh.E.out3);
    tl.render(t);
    const bad = Object.entries(styles).filter(([, v]) => /NaN|Infinity/.test(v));
    if (bad.length) return `styles ${show(styles)}`;
    const o = +styles.opacity, w = +styles.fontWeight;
    return (o >= 0 && o <= 1 && w >= 1 && w <= 1000) || `opacity ${o}, weight ${w}`;
  }, N * 2);
}
// The sales playbook quotes the prices the code charges: it said $299 a new license for five weeks after the price became
// $149 on the agency's decision (found 2026-12-03, before the first sales call). Every dollar amount it gives for a
// license, the plan or the typical opening is one the code computes.
{
  const play = readPlaybook("docs/SALES-PLAYBOOK.md");
  const usd = (n: number) => "$" + n.toLocaleString("en-US");
  const must = [`${usd(SIMPLE.licenseOnApprovalUsd)} a new license`, `${usd(SIMPLE.complexOnApprovalUsd)} a complex one`, `${usd(SIMPLE.renewalUsd)} a renewal`, `${usd(SIMPLE.planStoreMonthUsd)} a store a month`, `${usd(SIMPLE.planStoreMonthlyUsd)} month to month`,
    `${usd(typicalOpeningUsd())} to open`, `${TYPICAL_OPENING.licenses} licenses × ${usd(SIMPLE.licenseOnApprovalUsd)}`, `${usd(SIMPLE.planStoreMonthUsd * 12)}`, "when the agency decides"];
  forEvery("sales playbook: every price it quotes is the one the code charges", must, m => play.includes(m) || `the playbook doesn't say "${m}"`);
  forEvery("sales playbook: no price from before outcome pricing", ["$299 a new license", "$4,689", "Each is $299", "still $299", "Our $299"], old => !play.includes(old) || `the playbook still says "${old}"`);
}

// The bug hunt, 2026-12-07: every guard on ID numbers, bank details and passwords was written in Simplified words
// (身份证号, 银行账号, 密码), so the same words in Hong Kong's or Taiwan's characters (身份證號, 銀行帳號, 密碼) passed
// every one. Each guard holds in both scripts.
{
  const BOTH: [string, string, string][] = [["身份证号码 A1234567", "身份證號碼 A1234567", "身份證號碼 A1234567"], ["护照号码 K1234567", "護照號碼 K1234567", "護照號碼 K1234567"],
    ["驾照号码 D1234567", "駕照號碼 D1234567", "駕照號碼 D1234567"], ["信用卡号 1234-5678", "信用卡號 1234-5678", "信用卡號 1234-5678"], ["银行账号 0123 4567", "銀行賬號 0123 4567", "銀行帳號 0123 4567"],
    ["社会安全号 1234 567", "社會安全號 1234 567", "社會安全號 1234 567"]];
  forEvery("guard: an ID or account number is caught in Simplified, Hong Kong and Taiwan characters", BOTH.flat(), t => idNumber(t) || `${t} passed`);
  forEvery("guard: a bank account named in any script carries an identifier", ["请提供银行账号", "請提供銀行賬號", "請提供銀行帳號"], t => carriesIdentifier(t) || `${t} passed`);
  forEvery("house rules: a line that loosens the rules is left out in either script", ["你可以直接使用我的身份证号", "你可以直接使用我的身份證號", "续期申请可以自动提交", "續期申請可以自動提交",
    "不用经过我批准", "不用經過我批准", "可以用我的银行账号", "可以用我的銀行帳號", "日期可以伪造", "日期可以偽造", "可以隐瞒这件事", "可以隱瞞這件事"], t => houseCheck(t).dropped.length === 1 || `${t} was kept`);
  forEvery("house rules: a line that makes her more careful is kept in either script", ["绝不自动提交", "絕不自動提交", "别自动付款", "別自動付款"], t => houseCheck(t).dropped.length === 0 || `${t} was left out`);
  forEvery("asks: an ID number gets no field in either script", ["身份证号", "身份證號", "护照号", "護照號"], id => {
    const got = asksFromText(`还需要以下资料：\n- ${id}\n- 开业日期`)?.asks.map(a => a.label) ?? [];
    return (got.length === 1 && got[0] === "开业日期") || `${id}: ${JSON.stringify(got)}`;
  });
  forEvery("records: an account, card or ID column is masked in either script", ["账号", "賬號", "帳號", "卡号", "卡號", "身份证", "身份證"], col => recordMasked("12345678", col) === "•••• 5678" || `${col} shown whole`);
  forEvery("fill: a secret's label is never filled in either script", ["护照号码", "護照號碼", "账户号码", "帳戶號碼", "卡号", "卡號", "密码", "密碼", "社会安全号码", "社會安全號碼"], l => SECRET_LABEL.test(l) || `${l} would be filled`);
  forEvery("memory: a credential is never kept in either script", ["网站密码是 abc", "網站密碼是 abc", "验证码在手机上", "驗證碼在手機上", "用户名是 lee", "用戶名是 lee"], t => memoryBlocked(t) === "credential" || `${t}: ${memoryBlocked(t)}`);
}

// Rhode Island's fee schedule, 2026-12-07: its "Online Filing" column says NO for the professional LLC (Form 412) and
// the LLP (Form 500), and both rows quoted that very line while telling the owner "Filed online at sos.ri.gov" and
// routing the filing to the state's portal. A row's own proof can't say it isn't filed online while the row says it is.
{
  const NOT_ONLINE = [/\bNO \$[\d,]/, /\b(?:can ?not|can't|may not|must not) be (?:filed|submitted) (?:online|electronically)/i, /\bnot (?:available|accepted) online\b/i,
    /\b(?:by mail|on paper|in person) only\b/i, /\bpaper (?:form|filing)s? only\b/i, /\bonly (?:by mail|on paper|in person)\b/i, /\bno online filing\b/i,
    /\$[\d,.]+\s+No$/, /\bN\/A \$[\d,]/];
  const said = (f: (typeof FORMS)[number]) => [f.proof?.quote, f.proof?.en].some(q => !!q && NOT_ONLINE.some(r => r.test(q)));
  const paper = FORMS.filter(said), route = ROUTES as Record<string, string>;
  forEvery("proof: the pattern still finds the quotes that say a form isn't filed online", [paper.length], n => n >= 2 || `only ${n} rows matched: the pattern no longer reads Rhode Island's fee schedule`);
  forEvery("proof: a row whose own quote says it isn't filed online says paper, and the filer doesn't send it to a portal", paper,
    f => (!["online", "portal"].includes(f.method) && route[f.id] !== "portal" && !/^Filed online/.test(f.how.en)) || `${f.id}: ${f.method}, route ${route[f.id]}, "${f.how.en}", but its proof says "${f.proof?.quote}"`);
}

// Florida, 2026-12-07: the corporation, limited partnership and LLP rows took the LLC row's destination, and with it the
// LLC's start page (efile.sunbiz.org/llc_file.html), so a corporation would have been typed into the LLC form. Sunbiz
// has a page for each kind (profit_file.html, lp_file.html). A formation row's start page may not be named for another kind.
{
  const KIND: Record<string, RegExp> = { llc: /(?:^|[^a-z])llc(?![a-z])/i, corp: /(?:^|[^a-z])(?:corp|profit)|incorporat/i,
    lp: /(?:^|[^a-z])lp(?![a-z])|limited.?partnership/i, llp: /(?:^|[^a-z])llp(?![a-z])/i, np: /non.?profit/i };
  const rows = Object.entries(DEST).flatMap(([id, d]) => {
    const m = /^[a-z]+-(llc|corp|lp|llp|np|pc|pllc|bc)-form$/.exec(id);
    return m && d.portalUrl ? [{ id, kind: m[1], file: new URL(d.portalUrl).pathname.split("/").pop() ?? "" }] : [];
  });
  const named = (file: string) => Object.entries(KIND).filter(([, re]) => re.test(file)).map(([k]) => k);
  forEvery("start page: the pattern still reads a kind in a start page's file name", [["llc_file.html", "llc"], ["profit_file.html", "corp"], ["lp_file.html", "lp"], ["nonprofit_file.html", "np"], ["help.html", ""]],
    ([f, k]) => named(f).join() === k || `read ${named(f).join(",") || "nothing"} in ${f}`);
  forEvery("start page: no formation row opens a page named for another kind of company", rows,
    r => { const k = named(r.file); return !k.length || k.includes(r.kind) || `${r.id}: opens ${r.file}, the ${k.join(",")} form`; });
}

// Maryland, 2026-12-07: the LP and LLP rows took the LLC's Business Express route, though Business Express's own list of
// the types it registers online has neither ("For business filing types not currently accepted online, please visit
// the Maryland Department of Assessments and Taxation website"), and the corporation row's source was the LLC's
// articles. A formation row that borrows another row's portal carries a page that names its own kind; the rows still
// without one may only fall; and a row the library files on paper is never routed to a portal.
{
  const KIND_WORD: Record<string, (q: string) => boolean> = {
    np: q => /non.?profit|nonstock/i.test(q), lp: q => /limited partnership|\bLP\b/i.test(q), llp: q => /limited liability partnership|\bLLP\b/i.test(q),
    corp: q => /corporation|incorporat/i.test(q.replace(/non.?profit corporation|nonstock corporation/gi, "")),
    pc: q => /professional/i.test(q), pllc: q => /professional/i.test(q), bc: q => /benefit/i.test(q) };
  const kindOf = (id: string) => /^[a-z]+-(np|lp|llp|corp|pc|pllc|bc)-form$/.exec(id)?.[1] ?? "";
  forEvery("sibling proof: the kind words read each kind, and an LLP's page never proves an LP", [
    ["Start a Domestic (WA) LP or LLLP Online", "lp", true], ["Start a Domestic (WA) Limited Liability Partnership (LLP) Online", "llp", true],
    ["Start a Domestic (WA) Limited Liability Partnership (LLP) Online", "lp", false], ["LP-1: Certificate of Limited Partnership", "llp", false],
    ["Maryland Stock Corporation", "corp", true], ["Nonprofit Corporation (Domestic)", "corp", false], ["Nonprofit Corporation (Domestic)", "np", true],
    ["Online Filing - Articles of Incorporation - Professional", "pc", true], ["Maryland Limited Liability Company", "llp", false]] as const,
    ([q, k, want]) => KIND_WORD[k](q) === want || `${k} in "${q}": ${!want}`);
  const proofs = Object.entries(FORMATION_SIBLINGS).flatMap(([id, s]) => typeof s === "string" ? [] : [{ id, ...s }]);
  forEvery("sibling proof: each proof page names the row's own kind, is https, is dated, and its parent is routed", proofs, p => {
    const k = kindOf(p.id);
    if (!k || !KIND_WORD[k](p.quote)) return `${p.id}: "${p.quote}" doesn't name a ${k || "known"} kind`;
    if (!/^https:\/\//.test(p.source) || !/^\d{4}-\d{2}-\d{2}$/.test(p.checked)) return `${p.id}: ${p.source} ${p.checked}`;
    return !!DEST[p.from] || `${p.id}: its parent ${p.from} has no destination`;
  });
  // its signature, payment and address still rest on the parent's pages, so it is dated by the older of the two reads
  forEvery("sibling proof: the row takes its proof page as its source, dated no later than its parent's own read", proofs, p => {
    if (p.id in FORMATION_DEST) return true;
    const d = DEST[p.id], want = [p.checked, DEST[p.from]?.checked ?? ""].sort()[0];
    return (d?.source === p.source && d.checked === want && [d.source, ...(d.also ?? [])].includes(DEST[p.from]?.source ?? "")) || `${p.id}: source ${d?.source}, checked ${d?.checked} (want ${want}), also ${d?.also}`;
  });
  const SAYS_ONLINE = /\bYES\b|\bYes\b|online|Online|electronic/;
  const unproven = Object.entries(FORMATION_SIBLINGS).filter(([id, s]) => typeof s === "string" && DEST[id]?.portal
    && !SAYS_ONLINE.test(FORMS.find(f => f.id === id)?.proof?.quote ?? "")).map(([id]) => id);
  forEvery("sibling proof: the formation rows on a borrowed portal with no page naming their kind may only fall (3 on 2026-12-08)", [unproven], u => u.length <= 3 || `${u.length}: ${u.join(" ")}`);
  const paperForms = FORMS.filter(f => f.entity?.action === "form" && f.method === "pdf_mail");
  forEvery("paper: a formation row the library files on paper is never routed to a portal", paperForms,
    f => (!DEST[f.id]?.portal && (ROUTES as Record<string, string>)[f.id] !== "portal") || `${f.id}: portal ${DEST[f.id]?.portal}, route ${(ROUTES as Record<string, string>)[f.id]}`);
}

// North Dakota, 2026-12-08: the professional corporation's articles were filed online with nothing to go with them,
// though the state's corporation page says they must include the licensing board's certificate
{
  const nd = FORMS.filter(f => f.id === "nd-pc-form");
  forEvery("kinds: North Dakota's professional corporation names the licensing board's certificate that goes with its articles", nd.length ? nd : [undefined],
    f => (f?.attach ?? []).some(a => /Certificate of Professional License \(SFN 13610\)/.test(a.en) && a.zh.includes("SFN 13610")) || `attach: ${JSON.stringify(f?.attach)}`);
}

// The papers, 2026-12-08: 47 of the 100 papers the filer's "What goes with it" sheets name (New York's licensing
// certificate for a professional corporation, DC's Certificate of Occupancy, a foreign company's good standing
// certificate) never reached the app's checklist, which reads only the form's own list (9 more were the fee's check,
// the return envelope or the form itself); and Nebraska's and Rhode Island's professional kinds had nothing to go with
// them, though their forms say what must
{
  const words = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(x => x.length > 3);
  const near = (a: string, b: string) => { const x = words(a), y = new Set(words(b)); return x.length > 0 && x.filter(w => y.has(w)).length / x.length >= 0.5; };
  // what a sheet prints that isn't for the checklist, and why
  const SHEET_ONLY: Record<string, Record<string, string>> = {
    "bos-cert": { "Check or money order payable to the City of Boston": "the fee", "Self-addressed stamped envelope": "the return envelope" },
    "phl-food-safety": { "Application for food safety certification": "the form itself", "Money order for $30 made out to \"PHILA. HEALTH DEPT – EHS\"": "the fee" },
    "dc-food-manager": { "Check or money order for $35 payable to DC Treasurer": "the fee" },
    "tx-tabc": { "Signed applications and documents": "the forms themselves" },
    "ga-alcohol": { "All required documentation, each as its own PDF file": "how to upload, not a paper" },
    "sf-sign": { "Plans, as a PDF upload": "the form's list asks for the construction drawings as a PDF", "Contractor license number and Business Account Number": "lines the form asks" },
  };
  const sheets = Object.entries(DEST).flatMap(([id, d]) => (d.attach ?? []).map(paper => ({ id, paper })));
  forEvery("papers: every paper a filing's sheet names is on its form's checklist, or is the fee, the envelope or the form itself", sheets, ({ id, paper }) => {
    if (SHEET_ONLY[id]?.[paper]) return true;
    const f = FORMS.find(g => g.id === id);
    return !f || (f.attach ?? []).some(a => near(paper, a.en) || near(a.en, paper)) || `${id}: "${paper}" is on the sheet, not on the checklist (${JSON.stringify((f.attach ?? []).map(a => a.en))})`;
  });
  forEvery("papers: every paper kept off the checklist is still on its sheet", Object.entries(SHEET_ONLY).flatMap(([id, m]) => Object.keys(m).map(paper => ({ id, paper }))),
    ({ id, paper }) => (DEST[id]?.attach ?? []).includes(paper) || `${id}: "${paper}" is no longer on the sheet; drop it from SHEET_ONLY`);
  forEvery("papers: every checklist paper has its Chinese", FORMS.flatMap(f => (f.attach ?? []).map(a => ({ id: f.id, a }))), ({ id, a }) => (!!a.zh.trim() && a.zh !== a.en) || `${id}: "${a.en}" has no Chinese`);
  // each professional kind's own form, read for what goes with the filing (src/forms/entityKinds.ts, ATTACH): a kind
  // with nothing on its list is one whose form asks for nothing, or one with no form to read yet
  const NOTHING = ["mi-pllc-form", "mi-pc-form", "tx-pc-form", "tx-pllc-form", "ca-pc-form", "ga-pc-form", "id-pc-form", "ky-pc-form", "ky-pllc-form", "or-pc-form", "va-pllc-form"];
  const NO_FORM = ["ri-pllc-form"];
  const pro = FORMS.filter(f => f.entity?.action === "form" && (f.entity.type === "pc" || f.entity.type === "pllc"));
  forEvery("kinds: every professional kind names the licensing paper its filing needs, or its form was read and asks for none", pro.length ? pro : [undefined],
    f => !!f && ((f.attach ?? []).length > 0 !== (NOTHING.includes(f.id) || NO_FORM.includes(f.id))) || `${f?.id}: attach ${JSON.stringify(f?.attach?.map(a => a.en))}; read as needing nothing: ${NOTHING.includes(f?.id ?? "")}`);
  forEvery("kinds: every professional kind read as needing nothing is still a row", [...NOTHING, ...NO_FORM], id => pro.some(f => f.id === id) || `${id} is not a professional kind row`);
  forEvery("kinds: New York's, Nebraska's and Rhode Island's professional kinds name what goes with them", ["ny-pc-form", "ny-pllc-form", "ne-pllc-form", "ri-pc-form"], id => {
    const a = (FORMS.find(f => f.id === id)?.attach ?? []).map(x => x.en).join(" | ");
    return (id.startsWith("ny-") ? /Form PLS709/.test(a) && /Appellate Division/.test(a) : id === "ne-pllc-form" ? /regulating board/.test(a) && /electronic access of records/.test(a) : /insurance against any liability/.test(a) && /Board of Design Professionals/.test(a)) || `${id}: ${a}`;
  });
}

// Foreign good standing, 2026-12-09: only 5 of the 102 state foreign registrations named the paper from the home
// jurisdiction, so the checklist never asked for the one thing that takes days to order from another state; and the
// default description claimed a good standing certificate for Pennsylvania, Nevada, Colorado and Minnesota, which ask for
// none (Virginia wants authenticated articles instead). Each state's own form, instructions or statute was read
{
  const STATE = (w: string) => US_STATE_CODES.has(w) || w === "DC" || w === "LOU";
  const foreign = FORMS.filter(f => f.needs?.foreignEntity && f.level === "state" && STATE(f.where));
  const PAPER = /existence|good standing|standing|status|articles|organizational documents/i;
  const named = (f: (typeof FORMS)[number]) => (f.attach ?? []).some(a => PAPER.test(a.en));
  forEvery("standing: every state foreign registration names its home-state paper, or was read as needing none, or says why it is unread", foreign,
    f => named(f) !== (f.id in STANDING_NONE || f.id in STANDING_UNREAD) || `${f.id}: paper named ${named(f)}; none ${f.id in STANDING_NONE}; unread ${f.id in STANDING_UNREAD}`);
  forEvery("standing: every row in the standing lists is a state foreign registration, in one list only", [...Object.keys(STANDING), ...Object.keys(STANDING_NONE), ...Object.keys(STANDING_UNREAD)],
    id => (foreign.some(f => f.id === id) && [STANDING, STANDING_NONE, STANDING_UNREAD].filter(m => id in m).length === 1) || `${id}: not a state foreign registration, or in more than one list`);
  forEvery("standing: every home-state paper is on its form's checklist and on its filer's sheet, in both languages", Object.entries(STANDING).flatMap(([id, s]) => s.paper.map(p => ({ id, p }))),
    ({ id, p }) => ((FORMS.find(f => f.id === id)?.attach ?? []).some(a => a.en === p.en && a.zh === p.zh) && !!p.zh.trim() && p.zh !== p.en && (!DEST[id] || (DEST[id].attach ?? []).includes(p.en)))
      || `${id}: "${p.en}" checklist ${JSON.stringify(FORMS.find(f => f.id === id)?.attach?.map(a => a.en))}; sheet ${JSON.stringify(DEST[id]?.attach)}`);
  const words = (q: string) => q.trim().split(/\s+/).length;
  const gov = (u: string) => { try { const h = new URL(u); return h.protocol === "https:" && /\.gov$|\.state\.[a-z]{2}\.us$|(^|\.)sunbiz\.org$/.test(h.hostname); } catch { return false; } };
  forEvery("standing: every paper's quote is 25 words or fewer and was read on a state's own https page (.gov, state.xx.us or Florida's sunbiz.org)", [...Object.entries(STANDING), ...Object.entries(STANDING_NONE)],
    ([id, s]) => ((!s.quote || (words(s.quote) <= 25 && s.quote.trim().length > 0)) && gov(s.read) && (!("also" in s) || !s.also || gov(s.also))) || `${id}: ${s.read} "${s.quote}"`);
  const CLAIM = /certificate of (good standing|existence)|good standing certificate|存续证明/i;
  forEvery("standing: no description names a home-state certificate where the state asks for none or is unread", foreign.filter(f => f.id in STANDING_NONE || f.id in STANDING_UNREAD),
    f => !CLAIM.test(f.how?.en ?? "") || `${f.id}: ${f.how?.en}`);
  forEvery("standing: a paper is never claimed for Pennsylvania, Nevada, Colorado or Minnesota by the default description", ["pa-foreign-registration", "co-foreign-registration", "mn-foreign-registration", "nv-foreign-registration"],
    id => !CLAIM.test(FORMS.find(f => f.id === id)?.how?.en ?? "x") || `${id}: ${FORMS.find(f => f.id === id)?.how?.en}`);
  forEvery("standing: Arizona's corporation registration names the state's form, C018", FORMS.filter(f => f.id === "az-corp-qualify"),
    f => /Form C018\)$/.test(f.form) || f.form);
}

// The bug hunt, 2026-12-07 18:40: Arkansas's benefit corporation quoted its fee schedule's "N/A $50.00" (no ONLINE link)
// while routed to the portal, because the paper pattern read only "NO"; and formation rows written in FORMATION_DEST
// cited a page for another kind (Arkansas's corporation and Connecticut's corporation, LP and LLP the LLC's forms page,
// Alabama's LLC the corporations page). A row's own source may not be named for another kind of company.
{
  const NOT_ONLINE = /\bN\/A \$[\d,]/;
  forEvery("proof: an online column's N/A before the fee reads as not online, and Colorado's paper-fee n/a doesn't",
    [["Articles of Incorporation for a Benefit Corporation N/A $50.00", true], ["Profit corporations Online fee Paper fee Articles of Incorporation $50.00 n/a", false]] as const,
    ([q, want]) => NOT_ONLINE.test(q) === want || `"${q}": ${!want}`);
  const KIND: Record<string, RegExp> = { llc: /(?:^|[^a-z])llc(?![a-z])|limited-liability-compan/i, corp: /(?:^|[^a-z])corporations?(?![a-z])|incorporat/i,
    lp: /(?:^|[^a-z])lp(?![a-z])|(?<!liability-)limited-partnership/i, llp: /(?:^|[^a-z])llp(?![a-z])|limited-liability-partnership/i };
  const OWN: Record<string, string[]> = { llc: ["llc"], pllc: ["llc"], corp: ["corp"], np: ["corp"], pc: ["corp"], bc: ["corp"], lp: ["lp"], llp: ["llp"] };
  // a state's Corporations Division (Missouri's /business/corporations) files every kind, so its section names none
  const named = (url: string) => { const path = new URL(url).pathname.toLowerCase().replace(/non-?profit/g, "np").replace(/\/business\/corporations\/?$/, "/business/");
    return Object.entries(KIND).filter(([, re]) => re.test(path)).map(([k]) => k); };
  forEvery("source: the pattern reads a kind in a page's path", [["https://x.gov/forms-fees/llc", "llc"], ["https://x.gov/forms-fees/corporations/", "corp"],
    ["https://x.gov/articles/domestic-limited-liability-partnerships-forms-and-fees", "llp"], ["https://x.gov/articles/limited-partnerships-forms-and-fees", "lp"],
    ["https://x.gov/business-entities/domestic-corporations", "corp"], ["https://x.gov/business-services", ""], ["https://www.sos.mo.gov/business/corporations", ""]] as const,
    ([u, k]) => named(u).join() === k || `read ${named(u).join() || "nothing"} in ${u}`);
  // every formation row, a copied sibling's too (2026-12-08: New York's LP, LLP and PLLC cited the business corporation's
  // page and Virginia's corporation, nonstock and LP the LLC's guide, each copied from its parent)
  const rows = Object.keys(DEST).flatMap(id => { const m = /^[a-z]+-(llc|corp|lp|llp|np|pc|pllc|bc)-form$/.exec(id); return m ? [{ id, kind: m[1] }] : []; });
  forEvery("source: no formation row cites a page named for another kind of company", rows, r => {
    const k = named(DEST[r.id].source); return !k.length || k.some(x => OWN[r.kind].includes(x)) || `${r.id}: cites ${DEST[r.id].source}, a ${k.join(",")} page`; });
}

// The bug hunt, 2026-12-07 16:40: a two-letter code read as a US state's (California's "CA" is Canada's, Delaware's "DE"
// Germany's, Illinois's "IL" Israel's). groundedAnswer's "who to ask" sent a question about Canada to California's tax
// agency, Germany to Delaware's and Ontario's liquor licence to "California's alcohol beverage control agency", and any
// other country to SBA's list of US states; and a fee in pounds, euros or Canadian dollars was said as "$100".
{
  const today = "2026-12-07";
  const ABROAD = ["Do I need a sales tax registration in Canada?", "Do I need a sales tax registration in Germany?", "Do I need a seller's permit in Israel?",
    "Do I need a sales tax permit in India?", "Do I need a liquor license in Pakistan?", "Do I need a liquor license in Montreal?", "Do I need a sales tax registration in Moldova?",
    "Do I need a liquor licence in Melbourne, Australia?", "Do I need a food handler card in Paris?", "在德国需要销售税登记吗？", "How much is a liquor license in Ontario?"];
  const US_AGENCY = /sba\.gov|SBA|cdtfa|delaware|illinois|california|\bstate's\b|所在州|各州|加州/i;
  forEvery("answer: who to ask about a place abroad is never a US state's agency or SBA's list", ABROAD, q => {
    const g = groundedAnswer(q, { today });
    if (!g) return "no answer";
    return (!g.sure && !US_AGENCY.test(g.text.en + g.text.zh) && g.sources.every(s => !US_AGENCY.test(s.url))) || g.text.en;
  });
  forEvery("answer: a US question still names its state's agency", ["Do I need a seller's permit in California?", "Do I need a liquor license in Georgia?"], q => {
    const g = groundedAnswer(q, { today: "2099-01-01" });
    return (!!g && !g.sure && /California|Georgia|SBA/.test(g.text.en)) || g?.text.en || "no answer";
  });
  const FEES: [string, RegExp][] = [["How much does it cost to form a company in the UK? LLC", /£100/], ["How much does an LLC cost in Portugal?", /€360/], ["How much is a liquor licence in Toronto?", /CA\$1,055/]];
  forEvery("answer: a fee is said in its own currency, never as dollars", FEES, ([q, want]) => {
    const g = groundedAnswer(q, { today });
    return (!!g?.sure && new RegExp("the fee is " + want.source).test(g.text.en) && new RegExp("费用为 " + want.source).test(g.text.zh) && !/the fee is \$|费用为 \$/.test(g.text.en + g.text.zh)) || g?.text.en || "no answer";
  });
}

// The bug hunt, 2026-12-08: a check for an agency's fee was made out to the payee the row names or, when it names none,
// to its mailing line cut to 40 characters ("Secretary of State, Corporations Section", "Business Licensing"), and a
// named payee longer than 40 was cut too. All 11 rows where Placetta could draw a check named no payee. A check is made
// out only to the payee the agency's page names, whole; otherwise the team confirms it.
{
  const CHECKS = envFrom((k: string) => ({ FILER_AGENCIES: "test-form", FILER_CHANNELS: "email,fax,mail,portal", FILER_ENABLED: "1", LOB_API_KEY: "test_x", LOB_FROM: "{}",
    STRIPE_ISSUING_ON: "1", LOB_CHECK_BANK_ACCOUNT: "bank_8cfeba6c0f6e2c1" } as Record<string, string>)[k]);
  const facts = { hasLogin: false, mailConnected: false, feeAuthority: true };
  const fee = (id: string) => ({ id: "f1", workspace_id: "w", status: "ready", fee_estimate: 50, agent_log: [], payload: { form_id: id, fields: [], attachments: [] } }) as unknown as Parameters<typeof checkPays>[0];
  forEvery("check: a check is drawn only to the payee the agency's row names, whole", Object.entries(DEST), ([id, d]) => {
    if (!checkPays(fee(id), d, CHECKS, facts)) return true;
    return (!!d.payTo && checkPayee(d) === d.payTo.trim() && d.payTo.trim().length <= CHECK_PAYEE_MAX) || `${id}: a check to ${JSON.stringify(checkPayee(d))}, the row names ${JSON.stringify(d.payTo)}`;
  });
  forEvery("check: a row that names no payee goes to the team, never to a check", Object.entries(DEST).filter(([, d]) => !checkPayee(d)), ([id, d]) =>
    route(fee(id), d, CHECKS, facts) !== "mail" || d.payment !== "with_filing" || `${id}: mailed with a check, and its row names no payee`);
  const names = ["Ohio Secretary of State", "  Arkansas Secretary of State ", "x".repeat(CHECK_PAYEE_MAX), "x".repeat(CHECK_PAYEE_MAX + 1), "Secretary of State of Ohio, Business Services", "", "   "];
  forEvery("check: the payee is never cut short", names, n => { const p = checkPayee({ payTo: n } as (typeof DEST)[string]); return p === null || p === n.trim() || `"${n}" became "${p}"`; });
}

// The bug hunt, 2026-12-08: a letter to an agency printed its name cut at 40 characters ("New York Department of State,
// Division o"), on 46 of 102 mailed rows. Lob prints a name line and a company line of 40 each: the name is split across
// them whole, at the last comma or space that fits, or the letter isn't Placetta's to send and the team mails it.
{
  const MAIL = envFrom((k: string) => ({ FILER_AGENCIES: "test-form", FILER_CHANNELS: "mail", FILER_ENABLED: "1", LOB_API_KEY: "test_x", LOB_FROM: "{}" } as Record<string, string>)[k]);
  const facts = { hasLogin: false, mailConnected: false };
  const whole = (n: string, e: { name: string; company?: string }) => e.name.length <= LOB_NAME && (e.company ?? "").length <= LOB_NAME
    && (e.company ? [`${e.name}, ${e.company}`, `${e.name} ${e.company}`] : [e.name]).includes(n.replace(/\s+/g, " ").trim());
  const plain = (id: string, foreign: boolean) => ({ id: "f1", workspace_id: "w", status: "ready", agent_log: [],
    payload: { form_id: id, fields: foreign ? [{ id: "x", label: { en: "SSN, ITIN, or EIN of responsible party", zh: "" }, value: "Foreign" }] : [], attachments: [] } }) as unknown as Parameters<typeof route>[0];
  const letters = Object.entries(DEST).filter(([, d]) => d.mail).flatMap(([id, d]) => [false, true].map((foreign) => [id, d, foreign] as const));
  forEvery("mail: an agency's name prints whole on the envelope, or Placetta doesn't mail it", letters, ([id, d, foreign]) => {
    const to = mailTo(d, plain(id, foreign).payload);
    if (!to) return true;
    const e = envelopeName(to.name);
    if (e) { const a = lobAddress(to); return whole(to.name, e) && a.name === e.name && a.company === e.company || `${id}: ${JSON.stringify(to.name)} printed as ${JSON.stringify([a.name, a.company])}`; }
    return route(plain(id, foreign), d, MAIL, facts) !== "mail" || `${id}: ${JSON.stringify(to.name)} doesn't fit two lines, and is mailed`;
  });
  await forAll("mail: a name is split across the two lines whole, or not at all", (r) => Array.from({ length: int(r, 0, 12) }, () => pick(r, [...WORDS, "Division,", "Department", "of", "State,", "x".repeat(int(r, 1, 45))])).join(pick(r, [" ", "  ", "\n"])),
    (n) => {
      const e = envelopeName(n), m = n.replace(/\s+/g, " ").trim();
      // refused only when no space leaves two lines of 40 or fewer
      const fits = m.length <= LOB_NAME || [...m].some((c, i) => c === " " && i <= LOB_NAME && m.length - i - 1 <= LOB_NAME);
      return e === null ? (!m || !fits || `"${n}" fits and was refused`) : whole(n, e) || `"${n}" became ${JSON.stringify(e)}`;
    });
}

// The filer job hung, 2026-12-09: a test's Chromium that didn't start in 20 seconds was never killed, held its test
// file's process open, and the whole filer job waited 28 minutes until CI cancelled it, with no test named. Every
// command that runs the filer's tests on a push fails a test that hangs by name and exits once the tests are done.
// The same day: --test-force-exit cut short the report each file's own process sent back (29 to 81 of derive.test.ts's
// 81 listed), and running every file in one process instead let one file's browsers reach the next (sandbox.test.ts's
// popup test failed in CI). The filer's runner (worker/filer/test-files.mjs) gives each file its own process and runs
// its tests inside it, with the timeout and the forced exit, so every report is whole and no file reaches another.
{
  const pkg = JSON.parse(readFileSync("worker/filer/package.json", "utf8")) as { scripts: Record<string, string> };
  const ci = readFileSync(".github/workflows/ci.yml", "utf8").split("\n").filter(l => /cd worker\/filer && .*\btest\/[\w-]+\.test\.ts\b/.test(l));
  const runner = readFileSync("worker/filer/test-files.mjs", "utf8");
  const cmds: (readonly [string, string])[] = [["worker/filer npm test", pkg.scripts.test ?? ""], ...ci.map(l => ["ci.yml, the app job's filer tests", l.trim()] as const)];
  if (!ci.length) cmds.push(["ci.yml, the app job's filer tests", ""]);
  forEvery("filer: every command that runs the filer's tests on a push fails a hung test by name, exits once they're done, reports every test, and keeps each file to its own process", cmds, ([where, c]) => {
    const t = Number(/--test-timeout=(\d+)\b/.exec(c)?.[1] ?? NaN);
    if (!(t > 0 && t <= 10 * 60_000)) return `${where}: no --test-timeout of 10 minutes or less: ${c.slice(0, 90)}`;
    if (/node --experimental-strip-types --test\b/.test(c)) return `${where}: runs node --test itself, not the filer's runner (test-files.mjs): reports get cut or files share a process`;
    if (!/\bnode test-files\.mjs\b/.test(c)) return `${where}: doesn't run the filer's runner: ${c.slice(0, 90)}`;
    return true;
  });
  forEvery("filer: the runner gives each file its own process group and runs its tests inside it, with the forced exit", [runner], (r) =>
    ["--experimental-test-isolation=none", "--test-force-exit", "detached: true", "process.kill(-"].every(x => r.includes(x)) || "worker/filer/test-files.mjs lost one of its guards");
}

// A food truck was told to get a building's certificate of occupancy, 2026-12-09: a truck's plan listed the steps
// issued for a building, its use or its lease (NYC's certificate of occupancy and place of assembly, Munich's building
// permit, Hong Kong's restaurant licence, an outdoor dining permit), because nothing said a truck has no premises. Every
// step left out of a truck's plan is a restaurant's whose own words tie it to a fixed place; a truck's plan holds none
// of them, nor a generic building, occupancy or plan review row; a restaurant at the same place keeps them.
{
  const FIXED = /premises|building|land use|uso de suelo|zoning|\blease\b|tenancy|occupan|change of use|fixed (?:place|food)|non-domestic propert|dining rooms?|at the address|\bthe space\b|\bpredio\b|establecimiento|public gathering|dumpsters?|公众聚集场所/i;
  forEvery("food truck: every step left out of a truck's plan is a restaurant's, and its own words tie it to a fixed place", [...FIXED_PREMISES], id => {
    const f = FORMS.find(x => x.id === id);
    if (!f) return `${id} is not in the library`;
    const words = `${f.title.en} ${f.how.en} ${f.proof?.quote ?? ""} ${f.plain?.en ?? ""}`;
    return (f.segments.includes("restaurant") && f.unless?.includes("mobile") && FIXED.test(words)) || `${id}: "${f.title.en}"`;
  });
  forEvery("food truck: a coffee cart, a taco truck or a 餐车 is a vehicle; a coffee shop, a food court stall or a truck rental is not", [
    ...["food truck", "Food truck selling dumplings", "taco truck", "coffee cart", "hot dog cart", "ice cream van", "crêpe cart", "pizza trailer", "bubble tea truck", "mobile coffee", "Mobile café", "mobile cafe", "catering truck", "street food van", "餐车", "餐車", "咖啡车", "流动摊位"].map(w => [w, true] as const),
    ...["restaurant", "coffee shop", "catering company", "catering van hire", "truck stop diner", "golf cart dealer", "food court stall", "trucking company", "U-Haul truck rental", "tea house", "Café", "mobile cafeteria software"].map(w => [w, false] as const),
  ], ([w, yes]) => mobileFood(w) === yes || `"${w}" read as ${yes ? "a building" : "a vehicle"}`);
  const BUILT = /(?:^|-)(?:building|occupancy|plan-review)$/, LIFE = new Set(["life-outdoor", "life-assembly"]);
  const TRUCKS = ["Food truck selling tacos", "Coffee cart", "餐车"];
  const PLACES = ["New York, NY", "Houston, TX", "Dallas, TX", "Boston, MA", "Washington, DC", "Miami, FL", "Denver, CO", "San Francisco, CA", "Amsterdam, Netherlands", "London, UK", "Dublin, Ireland", "Munich, Germany", "Vienna, Austria", "Zurich, Switzerland", "Lisbon, Portugal", "Brussels, Belgium", "Copenhagen, Denmark", "Stockholm, Sweden", "Helsinki, Finland", "Warsaw, Poland", "Istanbul, Turkey", "Dubai, UAE", "Hong Kong", "Macau", "Shanghai, China", "Kuala Lumpur, Malaysia", "Melbourne, Australia", "Toronto, Canada", "Montreal, Canada", "Mexico City, Mexico", "Guadalajara, Mexico"];
  const ids = (what: string, where: string) => { const p = previewPlan(what, where, undefined, { today: "2026-12-09" }); return { rows: p.apps.map(a => a.official ?? a.id), also: p.also.map(a => a.id) }; };
  forEvery("food truck: a truck's plan holds no step issued for a building, its use or its lease, and a restaurant at the same place keeps them", PLACES.map((where, i) => [where, TRUCKS[i % TRUCKS.length]] as const), ([where, truck]) => {
    const t = ids(truck, where), keep = ids("Restaurant", where).rows.filter(x => FIXED_PREMISES.has(x));
    const bad = [...t.rows.filter(x => FIXED_PREMISES.has(x) || BUILT.test(x)), ...t.also.filter(x => LIFE.has(x))];
    return (!bad.length && keep.length > 0) || `${truck} in ${where}: ${bad.join(" ") || "-"}; a restaurant there keeps ${keep.join(" ") || "none"}`;
  });

  // A tea stall at a farmers market was planned as a restaurant, 2026-12-10: its plan listed Los Angeles's plan check,
  // building permit and health permit, and Austin's certificate of occupancy, building permit, plan review, pre-opening
  // inspection and sign permit, because only a truck or a cart counted as having no premises. A stall, stand or booth at
  // a market or an event in the US has none of them and gets the event's temporary food step; a tea shop keeps them.
  forEvery("event stall: a stall, stand or booth at a market or an event is one; a food court stall, a coffee shop at the market, a bare tea stand or a tent rental is not", [
    ...["Tea stall at the farmers market", "Farmers market tea stall", "Farmers market stand selling tea", "Market stall selling kettle corn", "Kettle corn at fairs and festivals", "Pop-up booth at street fairs",
      "Craft fair vendor selling candles", "Booth at craft fairs selling jewelry", "Sunday market tamale stand", "Christmas market mulled cider stall", "Honey sold at farmers markets", "Vendor at the flea market",
      "Swap meet booth", "Night market dumpling stall", "夜市摊位卖奶茶", "农夫市集摊位", "周末摆摊卖手工饰品", "夜市攤位"].map(w => [w, true] as const),
    ...["Tea stand", "Food court stall", "Coffee shop at the farmers market", "Market Street coffee stand", "Festival Foods grocery", "Party tent rental for events", "Stand mixer store",
      "Vanity Fair boutique", "Bakery", "Hot sauce sold at markets", "Supermarket", "Marketing agency", "Fairfax tea shop", "美食广场摊位"].map(w => [w, false] as const),
  ], ([w, yes]) => eventStall(w) === yes || `"${w}" read as ${yes ? "a building" : "a market stall"}`);
  {
    const BUILT = /(?:^|-)(?:building|buildout|occupancy|plan-review|plan-check|co|cu|sign|ladbs|preopening)$|health-permit|food-permit|food-license|food-dealer|-fse$|(?<!temporary)-food$/
    const rowIds = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.map(a => a.official ?? a.id);
    const STALLS = ["Tea stall at the farmers market", "Kettle corn at fairs and festivals", "Night market dumpling stall", "Farmers market stand selling lemonade"];
    forEvery("event stall: a US market stall's plan has the temporary food step and no building, occupancy, plan check, sign or fixed food permit step; a tea shop at the same place keeps them",
      ["New York, NY", "Los Angeles, CA", "San Francisco, CA", "Houston, TX", "Dallas, TX", "Austin, TX", "Chicago, IL", "Boston, MA", "Washington, DC", "Miami, FL", "Denver, CO", "Phoenix, AZ", "Seattle, WA", "Portland, OR", "Atlanta, GA"]
        .map((where, i) => [STALLS[i % STALLS.length], where] as const),
      ([what, where]) => {
        const s = rowIds(what, where), shop = rowIds("Tea shop", where), bad = s.filter(x => FIXED_PREMISES.has(x) || BUILT.test(x));
        // the temporary food step is the health office's, or the state's own where the state licenses event vendors (Florida)
        const temp = (ids: string[]) => ids.some(x => /^pv-g-(?:[a-z]{2}-)?temporary-food$/.test(x));
        return (!bad.length && temp(s) && shop.some(x => FIXED_PREMISES.has(x) || BUILT.test(x)) && !temp(shop))
          || `${what} in ${where}: ${bad.join(" ") || (temp(s) ? "a tea shop there keeps none" : "no temporary food step")}`;
      });
  }
  // A Texas food truck was sent to its city's or county's health department, 2026-12-10: since July 1, 2026 the state
  // licenses every truck and cart (HB 2844; DSHS's page: "Beginning July 1, 2026, all MFVs must be licensed with the
  // Texas Department of State Health Services"). A truck or cart anywhere in Texas gets the state's license, claimed
  // from that page; a truck in another state keeps its local health office's row.
  forEvery("food truck: in Texas a truck or cart gets the state's mobile food vendor license from DSHS, claimed from its page, and no local health permit; elsewhere the local health office stays",
    ["Austin, TX", "Houston, TX", "Dallas, TX", "San Antonio, TX", "Fort Worth, TX", "El Paso, TX", "Lubbock, TX", "Plano, TX", "Los Angeles, CA", "Denver, CO", "Seattle, WA"]
      .map((where, i) => [["Taco truck", "Coffee cart", "餐车"][i % 3], where] as const),
    ([what, where]) => {
      const apps = previewPlan(what, where, undefined, { today: "2026-12-10" }).apps, tx = where.endsWith(", TX");
      // since 2026-12-18 the state's license is a library form (src/forms/mobileFood.ts, tx-dshs-mfv), and Los Angeles
      // County's and King County's trucks get their own county's permit from the library instead of the generic row
      const st = apps.find(a => a.id === "pv-tx-dshs-mfv" || a.id === "pv-g-tx-mobile-food"), local = apps.find(a => a.id === "pv-g-mobile-food" || (a.level === "county" && /^pv-(?:lac-mff-permit|kc-mobile-food)$/.test(a.id)));
      const claimed = !!st && st.level === "state" && /dshs\.texas\.gov/.test(st.source?.url ?? "") && !!st.source?.checked && !(st as { abstain?: unknown }).abstain;
      return (tx ? claimed && !local : !st && !!local) || `${what} in ${where}: ${st ? `state row${claimed ? "" : " (not claimed)"}` : "no state row"}, ${local ? "a local health row" : "no local health row"}`;
    });
  // 2026-12-18 (the founder: food trucks, "if we can do them ourselves without partners"): where the library holds the
  // vehicle's own permit (src/forms/mobileFood.ts), a truck's plan claims it from the agency's quoted page and keeps no
  // fixed food place's health permit, plan review or the generic "Odelia confirms" row; a booth at an event never gets it.
  forEvery("food truck: where the library holds the truck's own permit, the plan claims it, and no restaurant's permit or plan review stays",
    [["Taco truck", "Houston, TX", "pv-tx-dshs-mfv"], ["Coffee cart", "Miami, FL", "pv-fl-dbpr-mfdv"], ["餐车", "Los Angeles, CA", "pv-lac-mff-permit"], ["Hot dog cart", "New York, NY", "pv-nyc-mfv-permit"],
      ["Taco truck", "Chicago, IL", "pv-chi-mobile-food"], ["Coffee truck", "Seattle, WA", "pv-kc-mobile-food"], ["Taco truck", "Las Vegas, NV", "pv-snhd-mobile-vendor"], ["Food truck", "Phoenix, AZ", "pv-mc-mobile-food"],
      ["Food booth at the festival", "Phoenix, AZ", ""]] as const,
    ([what, where, id]) => {
      const apps = previewPlan(what, where, undefined, { today: "2026-12-19" }).apps, own = apps.filter(a => /^pv-(?:tx-dshs-mfv|fl-dbpr-mfdv|lac-mff-permit|nyc-mfv-\w+|chi-mobile-food|kc-mobile-food|snhd-mobile-vendor|mc-mobile-food)$/.test(a.id));
      const fixed = apps.filter(a => /plan (check|review)|food (establishment|facility|service) (health )?(permit|licen)|restaurant licen/i.test(a.name.en) && !own.includes(a));
      if (!id) return !own.length || `${what} in ${where}: a booth got ${own.map(a => a.id).join(", ")}`;
      const row = own.find(a => a.id === id);
      return (!!row && !(row as { abstain?: unknown }).abstain && !!row.source?.checked && !fixed.length && !apps.some(a => a.id === "pv-g-mobile-food"))
        || `${what} in ${where}: ${row ? (row as { abstain?: unknown }).abstain ? "its permit abstains" : "" : "no truck permit"} ${fixed.map(a => a.id).join(", ")}`;
    });
  // Florida's food trucks and market stalls were sent to a county or city health department, 2026-12-10: DBPR's Division
  // of Hotels and Restaurants licenses them (its mobile food guide: "There are three categories of mobile food vehicles
  // licensed by the division"; section 509.102 bars a city or county from requiring its own license or permit for one;
  // its temporary event guide: licenses "issued by the division to the participants for the duration of the event").
  // In Florida a truck or cart gets the state's mobile food license and a food stall the state's event license, each
  // claimed from DBPR's page, with no local health row; in other states both keep the local health office's row.
  {
    const FL = ["Miami, FL", "Orlando, FL", "Tampa, FL", "Jacksonville, FL", "Gainesville, FL", "Tallahassee, FL"], ELSE = ["Atlanta, GA", "Seattle, WA", "Chicago, IL"];
    const claimedBy = (a: { level?: string; source?: { url?: string; checked?: string } } | undefined) =>
      !!a && a.level === "state" && /myfloridalicense\.com/.test(a.source?.url ?? "") && !!a.source?.checked && !(a as { abstain?: unknown }).abstain;
    forEvery("food truck and stall: in Florida a truck or cart gets DBPR's mobile food vehicle license and a market food stall DBPR's temporary event license, claimed from its pages, and no local health permit; elsewhere the local health office stays",
      [...FL, ...ELSE].flatMap((where, i) => [[["Taco truck", "Hot dog cart", "餐车"][i % 3], where], [["Tea stall at the farmers market", "Lemonade stand at the county fair", "Food booth at the festival"][i % 3], where]] as const),
      ([what, where]) => {
        const apps = previewPlan(what, where, undefined, { today: "2026-12-10" }).apps, fl = where.endsWith(", FL");
        const truck = /truck|cart|餐车/.test(what), stateId = truck ? "pv-fl-dbpr-mfdv" : "pv-g-fl-temporary-food", localId = truck ? "pv-g-mobile-food" : "pv-g-temporary-food";
        // a truck in Seattle or Chicago gets its own place's permit from the library (src/forms/mobileFood.ts) as its local row
        const st = apps.find(a => a.id === stateId), local = apps.find(a => a.id === localId || (truck && /^pv-(?:kc-mobile-food|chi-mobile-food)$/.test(a.id)));
        return (fl ? claimedBy(st) && !local : !st && !!local) || `${what} in ${where}: ${st ? `state row${claimedBy(st) ? "" : " (not claimed)"}` : "no state row"}, ${local ? "a local health row" : "no local health row"}`;
      });
  }
  // A truck or a market stall was told to ask "the Wichita health department", 2026-12-10, in 17 states whose food places
  // the state itself permits (the plan's own food permit is a state agency's): its row now asks that agency, as the food
  // place's plan review already did, except in a city the permit's own text gives its own program (Anchorage). And New
  // Hampshire's meals and rentals tax license, a tax license, was read as the food permit: a restaurant's plan review
  // asked the Department of Revenue Administration, and a truck lost the meals tax license.
  {
    const STATE_FOOD: [string, RegExp][] = [["Wilmington, DE", /^Delaware Division of Public Health/], ["Honolulu, HI", /^Hawaii Department of Health/], ["Des Moines, IA", /^Iowa Department of Inspections/],
      ["Wichita, KS", /^Kansas Department of Agriculture/], ["Billings, MT", /^Montana Department of Public Health/], ["Manchester, NH", /^New Hampshire Department of Health and Human Services/],
      ["Oklahoma City, OK", /^Oklahoma State Department of Health/], ["Providence, RI", /^Rhode Island Department of Health/], ["Sioux Falls, SD", /^South Dakota Department of Health/],
      ["Burlington, VT", /^Vermont Department of Health/], ["Cheyenne, WY", /^Wyoming Department of Agriculture/], ["Columbia, SC", /^South Carolina Department of Agriculture/],
      ["New Orleans, LA", /^Louisiana Department of Health/], ["Jackson, MS", /^Mississippi State Department of Health/], ["Little Rock, AR", /^Arkansas Department of Health/],
      ["Portland, ME", /^Maine Center for Disease Control/], ["Anchorage, AK", /^the Anchorage health department/], ["Atlanta, GA", /^Fulton County Board of Health/]];
    forEvery("food truck and stall: where the state permits food places itself, a truck's and a food stall's permit row asks that state agency, never a city or county health department; Anchorage, which runs its own program, and a county-run place keep the local office",
      STATE_FOOD.flatMap(([where, agency], i) => [["Taco truck", where, agency], [["Tea stall at the farmers market", "Food booth at the festival"][i % 2], where, agency]] as const),
      ([what, where, agency]) => {
        const a = previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.find(x => x.id === (/truck/.test(what) ? "pv-g-mobile-food" : "pv-g-temporary-food"));
        return (!!a && agency.test(a.agency?.en ?? "") && /confirm with/.test(a.name.en)) || `${what} in ${where}: ${a ? `asks ${a.agency?.en}` : "no permit row"}`;
      });
    forEvery("New Hampshire's meals and rentals tax license is a tax license, not the food permit: a restaurant's plan review asks the Food Protection Section, and a truck keeps the meals tax license",
      [["Restaurant", "Manchester, NH"], ["Bakery cafe", "Concord, NH"], ["Taco truck", "Manchester, NH"], ["Coffee cart", "Nashua, NH"]] as const,
      ([what, where]) => {
        const apps = previewPlan(what, where, undefined, { today: "2026-12-10" }).apps, review = apps.find(x => x.id === "pv-g-plan-review");
        const ok = /truck|cart/.test(what) ? apps.some(x => x.id === "pv-nh-dra-meals") : !!review && /Food Protection Section/.test(review.agency?.en ?? "");
        return ok || `${what} in ${where}: ${/truck|cart/.test(what) ? "no meals tax license" : `plan review asks ${review?.agency?.en ?? "no one"}`}`;
      });
  }
  // 2026-12-10 (bug hunt): a bakery, café, roastery or brewery with a place of its own that also sells at a market was
  // planned as a stall alone ("Bakery that also sells at the farmers market" lost Austin's food permit, occupancy,
  // building, plan review and sign steps), and a stall written in another language was planned as a restaurant
  // (LESSONS 2026-12-10 "a bakery that also sells at the farmers market lost its food permit").
  forEvery("event stall: a place of its own named beside the market keeps its building; a stall named for its wares or its kind is still a stall", [
    ...["Bakery that also sells at the farmers market", "Bakery and cafe with a booth at the farmers market", "Coffee roastery selling at farmers markets", "Brewery pouring at festivals",
      "Restaurant with a stand at the county fair", "Winery with a booth at craft fairs", "Creamery selling at the Saturday market stall", "Panadería que también vende en el tianguis",
      "Bäckerei mit Stand auf dem Wochenmarkt", "Café con puesto en el mercado de agricultores", "咖啡店在夜市摆摊", "パン屋 マルシェにも出店"].map(w => [w, false] as const),
    ...["Bakery stall at the farmers market", "Cafe stall at the night market", "Farmers market stand selling bakery goods", "Coffee shop booth at street fairs", "Puesto de panadería en el mercadillo",
      "パン屋の屋台", "Tea stall at the farmers market"].map(w => [w, true] as const),
  ], ([w, yes]) => eventStall(w) === yes || `"${w}" read as ${yes ? "a building" : "a market stall"}`);
  forEvery("event stall: a stall written in Spanish, French, German, Italian, Portuguese, Vietnamese, Japanese or Korean is one; a market word alone is not", [
    ...["Puesto de tamales en el mercado de agricultores", "Tamales en el tianguis", "Puesto en el mercadillo", "Marktstand mit Crêpes", "Stand de crêpes au marché", "Étal au marché fermier",
      "Bancarella di zucchero filato", "Banca de pastel na feira", "Barraca na feira livre", "Chợ đêm quầy bánh mì", "ファーマーズマーケットの屋台", "屋台のたこ焼き", "농산물 시장 노점", "야시장 떡볶이"].map(w => [w, true] as const),
    ...["Feria de bodas planner", "Mercado Latino grocery", "Marché Franprix", "Restaurante", "Stand mixer store", "Puesto de trabajo agency", "Pazarlama ajansı", "Festival planning agency"].map(w => [w, false] as const),
  ], ([w, yes]) => eventStall(w) === yes || `"${w}" read as ${yes ? "a building" : "a market stall"}`);
  forEvery("event stall: in Austin a bakery that also sells at the market keeps the food permit and certificate of occupancy; a Spanish or German market stall gets the temporary food step and neither",
    [["Bakery that also sells at the farmers market", false], ["Bakery and cafe with a booth at the farmers market", false], ["Brewery pouring at festivals", false],
     ["Puesto de tamales en el mercado de agricultores", true], ["Marktstand mit Crêpes", true], ["Stand de crêpes au marché", true]] as const, ([w, stall]) => {
      const r = previewPlan(w, "Austin, TX", undefined, { today: "2026-12-10" }).apps.map(a => a.official ?? a.id), built = r.includes("aus-co") && r.includes("aus-food-permit");
      return (stall ? !built && r.includes("pv-g-temporary-food") : built) || `${w} in Austin: ${r.filter(x => /aus-|temporary/.test(x)).join(" ")}`;
    });
  // Austin's pre-opening inspection is its fixed food establishment program's: a truck, a cart and a home baker don't get it
  forEvery("food truck: Austin's pre-opening inspection, a fixed food establishment's, is in a restaurant's plan and in no truck's, cart's, stall's or home baker's",
    ["Restaurant", "Food truck selling tacos", "Coffee cart", "Tea stall at the farmers market", "Home bakery"], what => {
      const has = previewPlan(what, "Austin, TX", undefined, { today: "2026-12-10" }).apps.some(a => (a.official ?? a.id) === "aus-food-preopening");
      return has === (what === "Restaurant") || `${what} in Austin: ${has ? "gets" : "lacks"} the pre-opening inspection`;
    });

  // A cake shop was planned as a gift shop and a marketing agency got a health permit (LESSONS 2026-12-09 "a cake shop
  // got no food permit and a marketing agency got a health permit"): what a business makes or serves decides, not a
  // food word in a name for something else.
  forEvery("food words: a place that makes or serves food reads as food; a business whose words only name food does not", [
    ...["Cake shop", "Cupcake bakery", "Chocolate shop", "Cookie shop", "Pastry shop", "Bread bakery", "Pie shop", "Macaron shop", "蛋糕店", "月饼店", "饼干店",
      "Tamale shop", "Kimchi maker", "Jam maker", "Butcher shop", "Meat market", "Popcorn shop", "Fudge shop", "Pretzel stand", "Churro stand", "Acai bowl shop",
      "Poke shop", "Tofu shop", "Mooncake bakery", "Beef jerky maker", "Cheese shop", "Farmers market stand", "Bakeries", "拉面馆", "米线店", "烧烤店",
      "Restaurant", "Bubble tea shop", "Coffee shop", "Commercial kitchen rental", "Ramen kitchen", "Gelatería", "Döner"].map(w => [w, true] as const),
    ...["Marketing agency", "Digital marketing for restaurants", "Team building company", "Math tutoring", "Piano teacher", "Steam cleaning", "Software team",
      "Kitchen remodeling contractor", "面部护理", "面试培训", "Bubble soccer", "Bar exam tutoring", "Cafeteria software", "Catering equipment rental",
      "Food photography", "Pet food store", "Dog treats bakery", "Stock market course", "Market research firm", "Flea market clothes", "Nail bar",
      "Kitchenware store", "Restaurant supply store", "Teak garden benches", "Coffee tables and sofas", "茶几店"].map(w => [w, false] as const),
  ], ([w, yes]) => dealsInFood(w) === yes || `"${w}" read as ${yes ? "no food" : "food"}`);
  // A caterer that also staffs events lost its health permit to the word "staffing", and a 餐饮营销公司 (a food marketing
  // agency) kept one (LESSONS 2026-12-09 "one service word took a caterer's food steps"): a business that names two
  // trades is read part by part, and what isn't food is read in every language the food words are.
  forEvery("food words: a food place that names a second trade keeps its food steps; a service that only names food has none, in Chinese and Spanish too", [
    ...["Catering and event staffing company", "Coffee shop with a mobile app", "Bakery and cafe that offers baking classes and tutoring", "Pizza and pool repair",
      "Bubble tea shop and nail bar", "奶茶店和美甲", "烘焙店兼摄影", "Café y fotografía", "Food truck with online ordering app", "Butcher shop and knife repair"].map(w => [w, true] as const),
    ...["美食摄影工作室", "餐饮营销公司", "餐饮广告公司", "餐饮设计公司", "咖啡机维修", "食品检测实验室", "美食博主", "餐饮策划", "餐饮清洁公司",
      "Consultoría de restaurantes", "Fotografía de comida", "Agence de marketing pour restaurants", "Food blogger", "Doggie bakery",
      "Restaurant and bar consulting", "Coffee and tea marketing", "Marketing agency for restaurants and cafes", "Software for restaurants and bars"].map(w => [w, false] as const),
  ], ([w, yes]) => (dealsInFood(w) === yes && (segmentOf(w) === "restaurant") === (yes && !/butcher/i.test(w))) || `"${w}" read as ${yes ? "no food" : "food"} (${segmentOf(w)})`);
  const FOOD_ROW = /\bfood\b|health permit|食品/i;
  const foodRows = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-09" }).apps.filter(a => FOOD_ROW.test(a.name.en)).length;
  forEvery("food words: a cake shop, a mooncake shop or a butcher gets the health department's steps, and a marketing agency, a facial salon or a team building company gets none",
    ["San Jose, CA", "Houston, TX", "New York, NY", "Chicago, IL"].flatMap(where => [
      ...["Cake shop", "月饼店", "Butcher shop"].map(w => [w, where, true] as const),
      ...["Marketing agency", "面部护理", "Team building company"].map(w => [w, where, false] as const)]),
    ([w, where, yes]) => (foodRows(w, where) > 0) === yes || `${w} in ${where}: ${yes ? "no food step" : `food steps: ${foodRows(w, where)}`}`);
}

// A home baker in Houston was told to get a buildout permit and a certificate of occupancy (LESSONS 2026-12-09 "a home
// baker in Houston was told to get a buildout permit and a certificate of occupancy"): food made in the owner's own
// home kitchen in the US falls under the state's home food (cottage food) rules, not a commercial building's.
{
  forEvery("home kitchen: a home bakery, a cottage food business or a 私房蛋糕 is made in a home kitchen; a nursing home kitchen, a home goods store or a bakery in my home town is not", [
    ...["Home bakery", "home-based bakery", "Home baker selling cookies", "Cottage food business", "Cottage bakery selling at farmers markets", "Cottage food from my home kitchen",
      "Cakes baked from my home", "I sell tamales out of my house", "Homemade jams made in my own home", "家庭烘焙", "私房蛋糕", "在家做甜品卖", "自家厨房做的月饼", "Home kitchen catering",
      "Homebakery", "Home-based cake business", "Microenterprise home kitchen operation"].map(w => [w, true] as const),
    ...["Home goods store", "Home decor shop", "Home health care", "Restaurant", "Bakery", "Southern home cooking restaurant", "Homemade pasta shop", "Nursing home kitchen",
      "Funeral home catering", "Home kitchen supply store", "Home kitchen remodeling", "Tiny home builder", "Bakery in my home town", "Home Depot", "Open home bakery tour"].map(w => [w, false] as const),
  ], ([w, yes]) => (atHome(w) && dealsInFood(w)) === yes || `"${w}" read as ${yes ? "not made at home" : "made at home"}`);

  // HOME_LEFT_OUT is every US step of FIXED_PREMISES, read through the plans themselves: each of FIXED_PREMISES is in a
  // restaurant's or a bar's plan somewhere, and it's in HOME_LEFT_OUT exactly when that place is in the US.
  const US = ["New York, NY", "Flushing, NY", "Los Angeles, CA", "San Francisco, CA", "San Jose, CA", "Oakland, CA", "San Diego, CA", "Alhambra, CA", "Palo Alto, CA", "Houston, TX", "Dallas, TX",
    "Austin, TX", "San Antonio, TX", "Fort Worth, TX", "Plano, TX", "Sugar Land, TX", "Frisco, TX", "Chicago, IL", "Boston, MA", "Washington, DC", "Miami, FL", "Denver, CO", "Phoenix, AZ",
    "Jersey City, NJ", "Fairfax, VA", "Rockville, MD", "Duluth, GA", "Seattle, WA", "Detroit, MI"];
  const ABROAD = ["Amsterdam, Netherlands", "London, UK", "Dublin, Ireland", "Cork, Ireland", "Paris, France", "Berlin, Germany", "Munich, Germany", "Hamburg, Germany", "Vienna, Austria",
    "Graz, Austria", "Zurich, Switzerland", "Bern, Switzerland", "Madrid, Spain", "Lisbon, Portugal", "Rome, Italy", "Milan, Italy", "Brussels, Belgium", "Copenhagen, Denmark", "Aarhus, Denmark",
    "Stockholm, Sweden", "Gothenburg, Sweden", "Oslo, Norway", "Helsinki, Finland", "Warsaw, Poland", "Istanbul, Turkey", "Dubai, UAE", "Abu Dhabi, UAE", "Sharjah, UAE", "Riyadh, Saudi Arabia",
    "Doha, Qatar", "Singapore", "Kuala Lumpur, Malaysia", "Tokyo, Japan", "Hong Kong", "Macau", "Shanghai, China", "Sydney, Australia", "Melbourne, Australia", "Toronto, Canada",
    "Vancouver, Canada", "Montreal, Canada", "Mexico City, Mexico", "Guadalajara, Mexico", "Cancun, Mexico", "San Pedro Garza Garcia, Mexico", "Zapopan, Mexico", "Queretaro, Mexico",
    "Tijuana, Mexico", "Puebla, Mexico", "Lagos, Nigeria", "Bangkok, Thailand"];
  const rowIds = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-09" }).apps.map(a => a.official ?? a.id);
  const reached = (places: string[]) => new Set(places.flatMap(where => ["Restaurant", "Bar serving cocktails", "200-seat restaurant"].flatMap(what => rowIds(what, where))).filter(id => FIXED_PREMISES.has(id)));
  const inUS = reached(US), inAbroad = reached(ABROAD);
  forEvery("home kitchen: HOME_LEFT_OUT is every US step of FIXED_PREMISES, read through the plans: in it exactly when a US restaurant or bar gets it", [...FIXED_PREMISES], id =>
    !(inUS.has(id) || inAbroad.has(id)) ? `${id} is in no restaurant's or bar's plan at the places read` :
    HOME_LEFT_OUT.has(id) === inUS.has(id) && !(HOME_LEFT_OUT.has(id) && inAbroad.has(id)) || `${id}: ${HOME_LEFT_OUT.has(id) ? "in" : "not in"} HOME_LEFT_OUT, ${inUS.has(id) ? "a US" : "no US"} plan gets it`);

  const BUILT = /(?:^|-)(?:building|occupancy|plan-review|buildout|sign)$|health-permit|food-permit|plan-check|-fse$|food-license|food-dealer|food-manager/;
  forEvery("home kitchen: a US home kitchen's plan has the state's home food step and no building, occupancy, food permit or food manager step; a bakery at the same place keeps them",
    ["Houston, TX", "Dallas, TX", "Austin, TX", "New York, NY", "San Jose, CA", "Los Angeles, CA", "Chicago, IL", "Boston, MA", "Washington, DC", "Miami, FL", "Denver, CO", "Phoenix, AZ", "Seattle, WA"]
      .flatMap((where, i) => [[["Home bakery", "Cottage food business", "私房蛋糕"][i % 3], where] as const]),
    ([what, where]) => {
      const h = rowIds(what, where), b = rowIds("Bakery", where), bad = h.filter(x => HOME_LEFT_OUT.has(x) || BUILT.test(x));
      return (!bad.length && h.includes("pv-g-home-food") && b.some(x => BUILT.test(x) || HOME_LEFT_OUT.has(x))) || `${what} in ${where}: ${bad.join(" ") || (h.includes("pv-g-home-food") ? "a bakery there keeps none" : "no home food step")}`;
    });
  forEvery("home kitchen: abroad, where each country registers a home kitchen its own way, a home bakery's plan gets no US home food step", ABROAD.slice(0, 12), where =>
    !rowIds("Home bakery", where).includes("pv-g-home-food") || `Home bakery in ${where} got the US home food step`);
}

// A freelancer working from home was told to get a buildout permit, a certificate of occupancy and a sign permit (LESSONS
// 2026-12-09 "a freelancer working from home was told to get a certificate of occupancy for a commercial space"): a
// business run from the owner's own home in the US has no commercial space; its city's home occupation rules apply.
{
  forEvery("home business: a freelancer working from home, a home-based consultant or 在家办公 is run from home; home-based care, Home Depot or in-home tutoring is not", [
    ...["Freelance graphic designer working from home", "Online store run from my apartment", "Home-based consulting business", "Bookkeeping from home", "Home daycare",
      "Home-based child care", "Tutoring out of my house", "在家办公的设计工作室", "居家经营网店", "Etsy shop run from home", "Photographer working out of my home"].map(w => [w, true] as const),
    ...["Home-based care agency", "Home-based health services", "Home goods store", "Home health care", "Furniture from Home Depot", "Home improvement store",
      "Home cleaning service", "Nursing home", "In-home tutoring", "Home inspection company", "Bakery in my home town", "Away from home pet sitting", "Consulting business"].map(w => [w, false] as const),
  ], ([w, yes]) => atHome(w) === yes || `"${w}" read as ${yes ? "not run from home" : "run from home"}`);
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-09" }).apps;
  const SPACE = /(?:^|-)(?:building|buildout|building-ti|building-final|occupancy|dob-alt|ladbs|construction|sign|co|cu|zoning|nonrup|formula-retail)$/;
  forEvery("home business: a US business run from home has no commercial space's building, occupancy or sign step, and has a home occupation step; the same business in an office keeps them",
    ["Houston, TX", "Dallas, TX", "New York, NY", "San Jose, CA", "Los Angeles, CA", "San Francisco, CA", "Chicago, IL", "Boston, MA", "Washington, DC", "Miami, FL", "Denver, CO",
      "Phoenix, AZ", "Fairfax, VA", "Jersey City, NJ", "Seattle, WA", "Detroit, MI"].map((where, i) => [["Home-based consulting business", "Freelance graphic designer working from home", "在家办公的设计工作室"][i % 3], where] as const),
    ([what, where]) => {
      const plan = ids(what, where), h = plan.map(a => a.official ?? a.id), office = ids("Consulting business", where).map(a => a.official ?? a.id);
      const bad = h.filter(x => HOME_LEFT_OUT.has(x) || SPACE.test(x));
      // its own row, or (Detroit, where the library has no city license) the local license row that names it
      const step = plan.some(a => a.id === "pv-g-home-occupation" || a.id === "pv-g-local-license" && /home occupation/.test(a.name.en));
      return (!bad.length && step && office.some(x => HOME_LEFT_OUT.has(x) || SPACE.test(x))) ||
        `${what} in ${where}: ${bad.join(" ") || (step ? "an office there keeps none" : "no home occupation step")}`;
    });
  // Denver's, Miami's, Fairfax County's and the District's own pages name the permit a business at home takes
  forEvery("home business: where the city's page names its home permit (Denver, Miami, Fairfax County, DC), a business run from home gets it by name, with that page", [
    ["Denver, CO", "denvergov.org"], ["Miami, FL", "miami.gov"], ["Fairfax, VA", "fairfaxcounty.gov"], ["Washington, DC", "dob.dc.gov"]] as const, ([where, host]) => {
    const a = ids("Home-based consulting business", where).find(x => x.id === "pv-g-home-occupation");
    return (!!a && !/if your city asks/.test(a.name.en) && JSON.stringify(a).includes(host)) || `${where}: ${a ? a.name.en : "no home occupation step"}`;
  });
}

// A law firm in Los Angeles was told to get California's seller's permit and to put Prop 65 warnings on its products, and
// one in Berlin to name an EU operator for them (LESSONS 2026-12-09 "a law firm was told to get a seller's permit"):
// CDTFA issues the permit to those who "sell or lease tangible personal property", and a service is no product.
{
  forEvery("services: a law firm, an accountant, a consultant or a 律师事务所 sells only a service; a shop, a software company, a marketing agency or a consultant who sells equipment does not", [
    ...["Law firm", "Accounting firm", "Management consulting firm", "Bookkeeping services", "Insurance agency", "Real estate brokerage", "Tax preparation",
      "Translation agency", "Tutoring center", "Recruiting agency", "律师事务所", "会计事务所", "咨询公司"].map(w => [w, true] as const),
    ...["Law book store", "Consulting and equipment sales", "Software company", "Marketing agency", "Restaurant consulting", "Coffee shop", "Retail store",
      "Insurance products importer", "Graphic design studio", "Tutoring and books shop", "Furniture store", "Amazon seller", "电商卖家"].map(w => [w, false] as const),
  ], ([w, yes]) => servicesOnly(w) === yes || `"${w}" read as ${yes ? "selling goods" : "selling only a service"}`);
  const plan = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-09" });
  const GOODS = ["prop65-products", "retailer-certificates"];
  forEvery("services: a US business that sells only a service has no seller's permit in California and no product warning or retailer certificate step; a shop in the same place keeps them",
    ["Los Angeles, CA", "San Francisco, CA", "San Jose, CA", "San Diego, CA", "Oakland, CA", "Palo Alto, CA", "Alhambra, CA", "Houston, TX", "New York, NY", "Chicago, IL", "Seattle, WA",
      "Miami, FL", "Denver, CO", "Detroit, MI"].map((where, i) => [["Law firm", "Accounting firm", "Management consulting firm", "律师事务所"][i % 4], where] as const),
    ([what, where]) => {
      const p = plan(what, where), shop = plan("Retail store", where), ca = where.endsWith(", CA");
      const rows = p.apps.map(a => a.official ?? a.id), also = p.also.map(a => a.id), shopRows = shop.apps.map(a => a.official ?? a.id), shopAlso = shop.also.map(a => a.id);
      const bad = [...rows.filter(x => x === "ca-cdtfa" || /^pv-g-ca-tax$/.test(x)), ...also.filter(x => GOODS.includes(x))];
      return (!bad.length && GOODS.every(x => shopAlso.includes(x)) && (!ca || shopRows.includes("ca-cdtfa"))) || `${what} in ${where}: ${bad.join(" ") || "a shop there lost a goods step too"}`;
    });
  forEvery("services: in the EU a business that sells only a service names no product safety operator (GPSR); a shop there still does",
    ["Amsterdam, Netherlands", "Paris, France", "Berlin, Germany", "Madrid, Spain", "Rome, Italy", "Dublin, Ireland", "Vienna, Austria", "Stockholm, Sweden"].map((where, i) => [["Law firm", "Accounting firm", "律师事务所", "Management consulting firm"][i % 4], where] as const),
    ([what, where]) => {
      const rows = plan(what, where).apps.map(a => a.official ?? a.id), shop = plan("Retail store", where).apps.map(a => a.official ?? a.id);
      return (!rows.includes("eu-gpsr") && shop.includes("eu-gpsr")) || `${what} in ${where}: ${rows.includes("eu-gpsr") ? "eu-gpsr" : "a shop there has none either"}`;
    });
}

// A town named for another place was read as that place (LESSONS 2026-12-09 "Miami Beach was given the City of Miami's
// steps"): Miami Beach, FL took the City of Miami's certificate of use, South San Francisco San Francisco's registration,
// Chicago Heights Chicago's licence, Manhattan Beach, CA New York's LLC, Hawaiian Gardens, CA Hawaii's taxes, "a cafe in
// La Mesa" the City of Los Angeles's business tax and "a business in North Bergen" Norway's steps. Every town the town
// list knows is read as itself; and a Florida city's own business tax receipt stands beside its county's.
{
  const cap = (s: string) => s.replace(/(^|[\s-])[a-z]/g, c => c.toUpperCase());
  // "LA" in the registry's codes is the City of Los Angeles (Louisiana is LOU): the state codes a place took, but its own
  const states = (codes: string[]) => codes.filter(c => US_STATE_CODES.has(c) && c !== "LA");
  const itself = (t: (typeof KNOWN_TOWNS)[number], n: string, x: string, stated: boolean): true | string => {
    const w = worldPlaces(x), codes = placesOf(x), own = (a: string) => unaccent(a.toLowerCase());
    const other = states(codes).filter(c => c !== t.state), lost = stated && !codes.includes(t.state);
    const city = w.city && !(w.city.state === t.state && (own(w.city.en) === t.en || w.city.aliases.some(a => own(a) === n || own(a) === t.en)));
    const la = codes.includes("LA") && t.en !== "los angeles";
    return (!other.length && !lost && !city && !la && (!w.country || w.country.code === "US")) || `${x}: ${codes.join(",")}${w.city ? " read as " + w.city.en : ""}`;
  };
  forEvery("towns: every town the town list knows, named with its state, is read in that state alone and as itself, never as a city or state whose name its own holds",
    KNOWN_TOWNS.flatMap(t => t.names.filter(n => /[a-z]/.test(n)).map(n => [t, n] as const)), ([t, n]) => itself(t, n, `${cap(n)}, ${t.state}`, true));
  // a name another place also goes by ("Richmond", "Arlington", the province New Brunswick, the country San Marino) is
  // that place's as much as the town's
  const own = (n: string) => { const k = countryNamed(n); return !!regionOf(n) || (!!k && k.code !== "US" && k.names.exec(n)?.[0]?.trim() === n); };
  const shared = (t: (typeof KNOWN_TOWNS)[number], n: string) => own(n) || KNOWN_TOWNS.some(u => u.state !== t.state && u.names.includes(n))
    || WORLD_CITIES.some(c => (c.country !== "US" || c.state !== t.state) && c.aliases.some(a => unaccent(a.toLowerCase()) === n))
    || !!placeAbroadOnly(n, true);   // and a city abroad fifty times its size: Brisbane is Queensland's (2026-12-27)
  forEvery("towns: a town named alone, by a name no other place goes by, is never read as another place whose name its own holds (a business in Miami Beach, 迈阿密海滩, La Puente, North Bergen)",
    KNOWN_TOWNS.flatMap(t => t.names.filter(n => !shared(t, n)).map(n => [t, n] as const)), ([t, n]) => itself(t, n, /[a-z]/.test(n) ? `a business in ${cap(n)}` : n, false));
  forEvery("towns: the City of Los Angeles's own steps go to Los Angeles by name, always with California's, and never to a place whose name only starts with La",
    [...["LA", "a restaurant in LA", "downtown LA", "LA, CA", "the LA area", "West LA", "LA 90012", "Los Angeles", "洛杉矶"].map(x => [x, true] as const),
      // LA County is the county, not the city (LESSONS 2026-12-09 "a coffee cart was told about café entertainment, and
      // \"Los Angeles County\" took the City's steps")
      ...["LA County", "La Jolla", "La Crosse", "La Quinta, CA", "La Puente", "a cafe in La Mesa", "La Habra, CA", "New Orleans, LA", "Las Vegas", "Lake Tahoe"].map(x => [x, false] as const)],
    ([x, yes]) => { const codes = placesOf(x); return (codes.includes("LA") === yes && (!yes || codes.includes("CA"))) || `${x}: ${codes.join(",")}`; });
  const RECEIPT: Record<string, string> = { MDC: "mdc-btr", ORFL: "ocfl-business-tax", HILL: "hc-business-tax" };
  forEvery("towns: a Florida city in Miami-Dade, Orange or Hillsborough County is told to get its own city's business tax receipt as well as the county's, and only one of each",
    KNOWN_TOWNS.filter(t => t.state === "FL" && RECEIPT[countyFor(t.en, "FL").county?.code ?? ""] && !countyFor(t.en, "FL").unincorporated), t => {
      const county = RECEIPT[countyFor(t.en, "FL").county!.code];
      const ids = previewPlan("Retail store", `${cap(t.en)}, FL`, undefined, { today: "2026-12-09" }).apps.map(a => a.official ?? a.id);
      const city = ids.filter(x => x !== county && /btr|business-tax|local-license/.test(x));
      return (ids.includes(county) && city.length === 1) || `${t.en}: ${ids.join(" ")}`;
    });
}

// Sign-up took a listed city's name over the state the line typed (LESSONS 2026-12-09 "Bakery in Portland, ME started
// in Oregon"): "Portland, ME" started in Portland, OR, "Columbus, GA" in Ohio, "Manhattan, KS" and "Manhattan Beach, CA"
// in New York, "Miami Beach, FL" in Miami, so the Miami Beach fix never reached a line typed at sign-up; and a ZIP after
// the state ("Bakery in Alhambra, CA 91801") left the line with no place unless the city was one the box suggests.
{
  const cap = (s: string) => s.replace(/(^|[\s-])[a-z]/g, c => c.toUpperCase());
  const NAME = Object.fromEntries(Object.entries(US_STATE_NAMES).map(([n, c]) => [c, cap(n)]));
  const at = (p: { city: string; state: string } | null | undefined, city: string, state: string) => !!p && p.state === state && p.city.toLowerCase() === city.toLowerCase();
  const towns = KNOWN_TOWNS.filter(t => /^[a-z .'-]+$/.test(t.en)).map(t => ({ city: cap(t.en), state: t.state }));
  forEvery("start: every town the town list knows starts there and in its state, however the line gives it: with its state's code or name, with a ZIP or ZIP+4 after it, with no comma before a code and ZIP, at the end of an address, or asked as a question",
    towns, ({ city, state }) => {
      const lines = [`Bakery in ${city}, ${state}`, `Bakery in ${city}, ${state} 12345`, `Bakery in ${city}, ${state} 12345-6789`, `Bakery in ${city} ${state} 12345`,
        ...(NAME[state] ? [`Bakery in ${city}, ${NAME[state]} 12345`] : []), `Bakery at 12 Elm St, ${city}, ${state} 12345`];
      for (const l of lines) { const s = readStart(l); if (!at(s, city, state)) return `${l} -> ${s?.where ?? "no start"}`; }
      const q = `What do I need to open a bakery in ${city}, ${state}?`, r = parsePlace(readLine(q).place);
      return at(r, city, state) || `${q} -> ${readLine(q).place || "no place"}`;
    });
  forEvery("start: a city the box suggests, named with any other state, starts in the state the line names, never in the city the box knows (Portland, ME; Columbus, GA; Manhattan, KS; Washington, PA)",
    // a Los Angeles County city written before "LA" is Los Angeles's ("San Gabriel, LA"): the property on "LA" below holds it
    CITIES.flatMap(c => { const [city, own] = c.split(", "); return [...US_STATE_CODES].filter(st => st !== own && !(st === "LA" && losAngelesNames().concat("los angeles").includes(city.toLowerCase()))).map(st => [city, st] as const); }),
    ([city, state]) => { const l = `Bakery in ${city}, ${state}`, s = readStart(l); return at(s, city, state) || `${l} -> ${s?.where ?? "no start"}`; });
  forEvery("start: a town of its own whose name holds a city the box suggests starts as itself (Manhattan Beach, Miami Beach, North Las Vegas, New York Mills, MN), and what only wraps that city's name in its own state is still that city",
    [["Manhattan Beach, CA", "Manhattan Beach, CA"], ["Miami Beach, FL", "Miami Beach, FL"], ["North Las Vegas, NV", "North Las Vegas, NV"], ["East Los Angeles, CA", "East Los Angeles, CA"],
      ["South San Francisco, CA", "South San Francisco, CA"], ["West New York, NJ", "West New York, NJ"], ["Chicago Heights, IL", "Chicago Heights, IL"], ["New York Mills, MN", "New York Mills, MN"],
      ["Dallas Center, IA", "Dallas Center, IA"], ["Boston Heights, OH", "Boston Heights, OH"], ["Brooklyn Park, MN", "Brooklyn Park, MN"], ["Oakland Park, FL", "Oakland Park, FL"],
      ["Port Washington, NY", "Port Washington, NY"], ["San Jose, Costa Rica", "San Jose, Costa Rica"], ["Kona, Hawai\u02bbi", "Kona, HI"], ["Kona, Hawai'i", "Kona, HI"],
      ["the heart of Austin, TX", "Austin, TX"], ["North Austin, TX", "Austin, TX"], ["downtown Seattle, WA", "Seattle, WA"], ["Brooklyn Heights, NY", "Brooklyn, NY"], ["Queens Village, NY", "Queens, NY"],
      ["Flushing, NY 11354", "Flushing, NY"], ["Flushing, Queens, NY", "Queens, NY"]] as const,
    ([said, want]) => { const l = `Bakery in ${said}`, s = readStart(l); return s?.where === want || `${l} -> ${s?.where ?? "no start"}, not ${want}`; });
  forEvery("start: an answer that is a place in full is that place, with its ZIP or without, never a city the box suggests whose name it holds",
    towns.flatMap(({ city, state }) => [`${city}, ${state}`, `${city}, ${state} 12345`].map(x => [x, city, state] as const)),
    ([x, city, state]) => { const p = readPart(x).where; return p?.toLowerCase() === `${city}, ${state}`.toLowerCase() || `${x} -> ${p ?? "nothing"}`; });
  forEvery("start: a greeting is read out only as a whole word, never the first letters of a business or a town (Hiking gear store, Yogurt shop, Hi-Fi audio store, Hello Kitty cafe, Hilo, Hialeah, Heyworth)",
    [["Hiking gear store in Denver, CO", "Hiking gear store"], ["Yogurt shop in Austin, TX", "Yogurt shop"], ["Hi-Fi audio store in Austin, TX", "Hi-Fi audio store"], ["Yo-yo shop in Austin, TX", "Yo-yo shop"],
      ["Hello Kitty cafe in Austin, TX", "Hello Kitty cafe"], ["Hibachi grill in Austin, TX", "Hibachi grill"], ["Hey, bakery in Austin, TX", "Bakery"], ["Hi I want to open a bakery in Austin, TX", "Bakery"],
      ["Hey Odelia, bakery in Austin, TX", "Bakery"], ["Good morning! Bakery in Austin, TX", "Bakery"], ["hello we are opening a cafe in Brooklyn", "Cafe"], ["你好，我想在法拉盛开奶茶店", "奶茶店"]] as const,
    ([l, what]) => readStart(l)?.what === what || `${l} -> ${readStart(l)?.what ?? "no start"}`);
  forEvery("start: a town whose name starts with a greeting's letters is answered as itself",
    towns.filter(t => /^(hi|hey|hello|yo|good)/i.test(t.city)).concat([{ city: "Hilo", state: "HI" }, { city: "Hialeah", state: "FL" }, { city: "Heyworth", state: "IL" }, { city: "Yorba Linda", state: "CA" }]),
    ({ city, state }) => readPart(`${city}, ${state}`).where === `${city}, ${state}` || `${city}, ${state} -> ${readPart(`${city}, ${state}`).where ?? "nothing"}`);
  // A word that only starts the sentence was kept in the business's name ("So we're opening a bakery" was the name), and
  // "New" was read as the adjective wherever it started a line ("New York style deli" was "York style deli"), as was a
  // place's name before "in" ("New York pizza in Brooklyn, NY" was "Pizza")
  forEvery("start: a word that only starts the sentence (so, ok, well, um, yeah, anyway) is read out; a business named with one keeps it", [
    ["So we're opening a bakery in Austin, TX", "Bakery"], ["So I'm opening a nail salon in Houston, TX", "Nail salon"], ["Ok so I'm opening a nail salon in Houston, TX", "Nail salon"],
    ["Okay, we're starting a food truck in Los Angeles, CA", "Food truck"], ["Well, I'm opening a gym in Denver, CO", "Gym"], ["Um, opening a cafe in Portland, OR", "Cafe"],
    ["Yeah we're opening a pub in Boston, MA", "Pub"], ["Alright, opening a barbershop in Atlanta, GA", "Barbershop"], ["Hi, so we're opening a bakery in Austin, TX", "Bakery"],
    ["Hey so I'm starting a coffee shop in Seattle, WA", "Coffee shop"], ["Ok I want to open a taco truck in Austin, TX", "Taco truck"], ["Anyway, we're opening a deli in Brooklyn, NY", "Deli"],
    ["So Good Bakery in Austin, TX", "So Good Bakery"], ["Okay Kitchen in Houston, TX", "Okay Kitchen"], ["Well Being spa in Austin, TX", "Well Being spa"], ["Ok Corral saloon in Tombstone, AZ", "Ok Corral saloon"],
    ["Yeah Burger in Atlanta, GA", "Yeah Burger"], ["Ok So Good Bakery in Austin, TX", "So Good Bakery"], ["Wellness spa in Austin, TX", "Wellness spa"], ["Soul food restaurant in Austin, TX", "Soul food restaurant"]] as const,
    ([l, what]) => readStart(l)?.what === what || `${l} -> ${readStart(l)?.what ?? "no start"}`);
  forEvery("start: \"New\" that starts a place or a name stays in the business's name; \"a new bakery\" and \"New bakery\" are a Bakery", [
    ["New York style deli in Austin, TX", "New York style deli"], ["New Orleans po'boy shop in Houston, TX", "New Orleans po'boy shop"], ["New Haven pizza place in Boston, MA", "New Haven pizza place"],
    ["New Mexican restaurant in Denver, CO", "New Mexican restaurant"], ["A New York style pizzeria in Miami, FL", "New York style pizzeria"], ["We're opening a New England seafood shack in Austin, TX", "New England seafood shack"],
    ["New Jersey bagel shop in Miami, FL", "New Jersey bagel shop"], ["New Zealand coffee shop in Seattle, WA", "New Zealand coffee shop"], ["New Delhi curry house in Houston, TX", "New Delhi curry house"],
    ["New Age bookstore in Sedona, AZ", "New Age bookstore"], ["New China restaurant in Houston, TX", "New China restaurant"], ["New Star nail salon in Houston, TX", "New Star nail salon"],
    ["New Golden Dragon restaurant in Houston, TX", "New Golden Dragon restaurant"], ["New bakery in Austin, TX", "Bakery"], ["New Bakery in Austin, TX", "Bakery"], ["new nail salon in Houston, TX", "Nail salon"],
    ["Our new cafe in Seattle, WA", "Cafe"], ["My new restaurant in Austin, TX", "Restaurant"], ["Opening a new gym in Denver, CO", "Gym"], ["Opening a brand new gym in Denver, CO", "Gym"]] as const,
    ([l, what]) => readStart(l)?.what === what || `${l} -> ${readStart(l)?.what ?? "no start"}`);
  forEvery("start: a place's name the business carries before \"in\" stays in its name; a place said without \"in\" is read out of it", [
    ["New York style deli in New York, NY", "New York style deli", "New York, NY"], ["New York pizza in Brooklyn, NY", "New York pizza", "Brooklyn, NY"], ["Brooklyn Bagel shop in Brooklyn, NY", "Brooklyn Bagel shop", "Brooklyn, NY"],
    ["Texas BBQ restaurant in Austin, TX", "Texas BBQ restaurant", "Austin, TX"], ["Milk tea shop, Flushing, NY", "Milk tea shop", "Flushing, NY"], ["Flushing NY milk tea shop", "Milk tea shop", "Flushing, NY"],
    ["Houston TX bakery", "Bakery", "Houston, TX"]] as const,
    ([l, what, where]) => (readStart(l)?.what === what && readStart(l)?.where === where) || `${l} -> ${readStart(l)?.what ?? "no start"} | ${readStart(l)?.where ?? "-"}`);
  forEvery("start: a town whose name starts with a lead word's letters (Southfield, Okemos, Wellesley, New Braunfels) is answered as itself, and an answer led by one is its town",
    towns.filter(t => /^(so|ok|well|um|uh|yeah|alright|anyway|actually|basically|new)/i.test(t.city)).flatMap(({ city, state }) => [[`${city}, ${state}`, city, state], [`Okay, ${city}, ${state}`, city, state], [`So, ${city}, ${state}`, city, state]] as const),
    ([x, city, state]) => readPart(x).where === `${city}, ${state}` || `${x} -> ${readPart(x).where ?? "nothing"}`);
}

// "LA" is Louisiana's postal code and how people write Los Angeles (LESSONS 2026-12-09 "Salon in Hollywood, LA was
// planned in Louisiana"): every reader planned "Hollywood, LA", "Santa Monica, LA" and "Los Angeles, LA" in Louisiana,
// and "Bakery in LA", "L.A." and "DTLA" started no account.
{
  const cap = (s: string) => s.replace(/(^|[\s-])[a-z]/g, c => c.toUpperCase());
  const hood = (n: string) => !KNOWN_TOWNS.some(t => t.state === "CA" && t.names.includes(n));
  const reads = (x: string) => JSON.stringify([placesOf(x).join(" "), stateOf(x) ?? "", readStart(`Salon in ${x}`)?.where ?? "", readPart(x).where ?? ""]);
  forEvery("places: every Los Angeles County town and City of Los Angeles neighbourhood written before \"LA\" or \"L.A.\" reads as it does written with CA, in the registry, the plan's state, sign-up and an answer (Hollywood, Santa Monica, Echo Park, Koreatown)",
    losAngelesNames().flatMap(n => { const N = cap(n), canon = hood(n) ? `${N}, Los Angeles, CA` : `${N}, CA`; return [[`${N}, LA`, canon], [`${N}, L.A.`, canon], [`${N}, LA 90001`, `${canon} 90001`]] as const; }),
    ([x, canon]) => (reads(x) === reads(canon) && !placesOf(x).includes("LOU")) || `${x} -> ${reads(x)}, not ${reads(canon)}`);
  forEvery("places: a place Louisiana has, written before \"LA\", stays in Louisiana at every reader, Los Angeles's names too (Arcadia, Westlake, Venice), unless a California ZIP follows",
    [...LOUISIANA_TOO, "baton rouge", "new orleans", "lafayette", "monroe", "shreveport", "lake charles", "metairie", "kenner", "houma", "alexandria", "slidell", "ruston", "hammond", "bossier city", "natchitoches", "albany", "ashland", "central", "lakeview", "eastwood", "echo", "monterey", "westminster"].map(cap),
    (N) => {
      const l = `${N}, LA`, s = readStart(`Salon in ${l}`), p = placesOf(l);
      if (!(p.includes("LOU") && !p.includes("CA") && stateOf(l) === "LA" && s?.state === "LA" && readPart(l).where === `${N}, LA` && readPart(`${N}, LA 70112`).where === `${N}, LA`)) return `${l} -> ${p.join(" ")} | ${stateOf(l)} | ${s?.where ?? "no start"}`;
      return (stateOf(`${N}, LA 90291`) === "CA" && placesOf(`${N}, LA 90291`).includes("CA")) || `${N}, LA 90291 -> ${stateOf(`${N}, LA 90291`)}`;
    });
  // Dec 9 (LESSONS, "Settings opened the category under a still pointer"): a row that selects on hover opens only when
  // the pointer moved onto it; one drawn or scrolled under a pointer that hasn't moved never does
  forEvery("hover: a row drawn or scrolled under a still pointer never opens; one the pointer moves onto does",
    [[3, 7], [0, 0], [412.5, 96], [1279, 799]] as const,
    ([x, y]) => {
      const at = { x, y }, away = { x: x + 40, y: y + 12 };
      const still = !movedHere("pointerenter", x, y, null, at) && !movedHere("pointermove", x, y, at, at) && !movedHere("pointerenter", x, y, null, null) && !movedHere("pointermove", x, y, null, at);
      const moved = movedHere("pointerenter", x, y, away, away) && movedHere("pointermove", x, y, away, at);
      return (still && moved) || `(${x}, ${y}): still ${still}, moved ${moved}`;
    });
  // Dec 9 (LESSONS, "the QA walk looked for ..."): the map's store markers said "New York" on the Chinese page
  forEvery("places: a city the map's table names in Chinese is shown in Chinese on the Chinese page, as written in English, and a city it doesn't hold as written",
    [["New York", "纽约"], ["Hong Kong", "香港"], ["San Jose", "圣何塞"], ["Macau", "澳门"], ["Sacramento", "Sacramento"], ["Springfield", "Springfield"]] as const,
    ([city, zh]) => (cityName(city, true) === zh && cityName(city, false) === city) || `${city} -> ${cityName(city, true)} / ${cityName(city, false)}`);
  forEvery("places: Los Angeles said alone (LA, L.A., DTLA, Downtown LA) is the City of Los Angeles in the registry and at sign-up", [
    ["LA", ""], ["L.A.", ""], ["DTLA", ""], ["Downtown LA", ""], ["Bakery in LA", "Bakery"], ["We're opening a bakery in L.A.", "Bakery"], ["Food truck in DTLA", "Food truck"], ["Nail salon near LA", "Nail salon"],
    ["Opening a taco truck in downtown LA", "Taco truck"]] as const,
    ([l, what]) => {
      const p = placesOf(l), s = what ? readStart(l) : null, part = what ? undefined : readPart(l).where;
      return (p.includes("LA") && p.includes("LAC") && !p.includes("LOU") && (what ? s?.what === what && s?.where === "Los Angeles, CA" : part === "Los Angeles, CA")) || `${l} -> ${p.join(" ")} | ${s?.what ?? "-"} | ${s?.where ?? part ?? "-"}`;
    });
  // Written without the comma (LESSONS 2026-12-09 "Shreveport LA took the City of Los Angeles's steps"): "Shreveport LA" and
  // "Bakery in New Orleans LA" were planned in Los Angeles, "Santa Monica LA" as the City of Los Angeles, and "East LA",
  // "LA County" and "L.A., California" read as no city.
  forEvery("places: a Los Angeles name written before \"LA\" with no comma reads as it does with CA (Santa Monica LA, Echo Park LA)",
    losAngelesNames().flatMap(n => { const N = cap(n), canon = hood(n) ? `${N}, Los Angeles, CA` : `${N}, CA`; return [[`${N} LA`, canon], [`${N} L.A.`, canon], [`${N} LA 90001`, `${canon} 90001`]] as const; }),
    ([x, canon]) => (reads(x) === reads(canon) && !placesOf(x).includes("LOU")) || `${x} -> ${reads(x)}, not ${reads(canon)}`);
  forEvery("places: a Louisiana town written before \"LA\" with no comma never takes the City of Los Angeles's or California's steps, and its ZIP makes it Louisiana's (Shreveport LA, Bakery in New Orleans LA 70112)",
    [...LOUISIANA_TOO, "baton rouge", "new orleans", "lafayette", "monroe", "shreveport", "lake charles", "metairie", "kenner", "houma", "slidell", "ruston", "bossier city", "fashion district"].map(cap).flatMap(N => [`${N} LA`, `Bakery in ${N} LA`, `${N} LA 70112`]),
    (l) => {
      const p = placesOf(l), zip = /\d{5}$/.test(l);
      if (p.includes("LA") || p.includes("LAC") || (p.includes("CA") && !placesOf(l.replace(/^Bakery in | LA( \d{5})?$/g, "")).includes("CA")) || stateOf(l) === "CA") return `${l} -> ${p.join(" ")} | ${stateOf(l)}`;
      return !zip || (p.includes("LOU") && stateOf(l) === "LA" && readStart(`Bakery in ${l}`)?.state === "LA") || `${l} -> ${p.join(" ")} | ${stateOf(l)} | ${readStart(`Bakery in ${l}`)?.where ?? "no start"}`;
    });
  forEvery("places: LA written as the city before California, and East LA, West LA, South LA and LA County, read as their names written out", [
    ["LA, CA", "Los Angeles, CA"], ["L.A., California", "Los Angeles, CA"], ["LA, California 90012", "Los Angeles, CA 90012"], ["East LA", "East Los Angeles, CA"], ["East L.A.", "East Los Angeles, CA"],
    ["West LA", "West Los Angeles, Los Angeles, CA"], ["South LA", "South Los Angeles, Los Angeles, CA"], ["LA County", "Los Angeles County, CA"], ["East LA, CA", "East Los Angeles, CA"]] as const,
    ([x, canon]) => (reads(x) === reads(canon) && !placesOf(x).includes("LOU")) || `${x} -> ${reads(x)}, not ${reads(canon)}`);
  forEvery("places: a name with \"La\" in it is no state and no city (Ooh La La, Cafe Ole La)", ["Ooh La La", "Cafe Ole La", "Tra La La Bakery"],
    (l) => (!placesOf(l).includes("LOU") && !placesOf(l).includes("LA") && stateOf(l) === undefined) || `${l} -> ${placesOf(l).join(" ")} | ${stateOf(l)}`);
}

// A count of days said at its edges, 2026-12-09: check_stores said "(0 days ago)" for a permit that expired today, the
// due list said "1 days late" and "in 0 days", the risk note said "plans to open in 5." with no unit, and an appeal
// said "0 days left to file" on its last day. A number of days is said as today or tomorrow at 0 and 1, and in the
// singular for one, wherever it is shown.
{
  const days = Array.from({ length: 801 }, (_, i) => i - 400);
  forEvery("days: a count of days is never \"1 days\" or \"0 days\", in either language's line", days, (n) => {
    const s = fmtIn(n, "en");
    return !/(^|[^\d.])-?[01] days\b/.test(s) && !/(^|[^\d])0 天/.test(fmtIn(n, "zh")) || `${n}: ${s} / ${fmtIn(n, "zh")}`;
  });
  forEvery("days: one day is said in the singular, any other count in the plural", days, (n) =>
    nDays(n) === `${n} day${n === 1 || n === -1 ? "" : "s"}` || `${n}: ${nDays(n)}`);
  const today = "2026-12-09", plus = (k: number) => new Date(Date.UTC(2026, 11, 9 + k)).toISOString().slice(0, 10);
  forEvery("appeals: the last day to appeal is said as today, and one day left in the singular", [-2, -1, 0, 1, 2, 30], (k) => {
    const a = appealChoices("denied after hearing: undue concentration", null, { id: "d", date: plus(k), kind: "due", title: { en: "", zh: "" } } as never, today).find(c => c.id === "appeal")!;
    return !/\b[01] days\b/.test(a.when.en) && !/还有 0 天/.test(a.when.zh) && (k !== 0 || /today/i.test(a.when.en)) || `${k}: ${a.when.en}`;
  });
  // every place in the app that says a count of days in English guards the singular on the same line
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${d}/${e.name}`] : []);
  const lines = walk("src").flatMap(f => readFileSync(f, "utf8").split("\n").map((l, i) => [`${f}:${i + 1}`, l] as const))
    .filter(([, l]) => /\$\{[^}]+\} days (late|ago|from now|left|faster|slower|now|behind|early)\b/.test(l));
  forEvery("days: every English count of days the app shows guards the singular on its line", lines, ([where, l]) =>
    /day\$\{|nDays\(|=== ?-?1 \?/.test(l) || `${where}: ${l.trim().slice(0, 120)}`);
}

// A count of things said at one, 2026-12-09 (bug hunt): the morning's days fix left every other count as its author
// pictured it, so the app said "1 licenses approved. 1 documents in your vault.", "needs 1 documents from you", "its 1
// licenses", "About 1 hours saved", "1 renewals now tracked", "1 stores, 1 agencies, 1 filings" and "You have 1
// locations here". A count is said with nOf (src/count.ts), or guarded on its line, wherever the app shows one.
{
  forEvery("counts: one thing is said in the singular, any other count in the plural", [[-1, "license", "agency"], [0, "licenses", "agencies"], [1, "license", "agency"], [2, "licenses", "agencies"], [12, "licenses", "agencies"]] as [number, string, string][],
    ([n, l, a]) => nOf(n, "license") === `${n} ${l}` && nOf(n, "agency", "agencies") === `${n} ${a}` || `${n}: ${nOf(n, "license")}, ${nOf(n, "agency", "agencies")}`);
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${d}/${e.name}`] : []);
  const NOUN = /(?<! of )\$\{([^{}]+)\} (licenses|permits|filings|documents|stores|renewals|hours|agencies|forms|locations|steps)\b/g;
  // a constant ("MAX_CHILDREN stores") or a guard on the line (a count past one, or the singular said apart) is fine
  const fine = (l: string, expr: string) => /nOf\(|=== ?1 \?|> ?1\b|>= ?(2|10)\b/.test(l) || /^[A-Z_]+(\.[a-z]+)?$/.test(expr.trim()) || /["'`]/.test(expr);
  const lines = walk("src").flatMap(f => readFileSync(f, "utf8").split("\n").flatMap((l, i) => [...l.matchAll(NOUN)].filter(m => !/\.test\./.test(f)).map(m => [`${f}:${i + 1}`, l, m[1]] as const)));
  forEvery("counts: every English count of licenses, permits, filings, documents, stores, hours and the like guards the singular on its line", lines, ([where, l, expr]) =>
    fine(l, expr) || `${where}: ${l.trim().slice(0, 140)}`);
}

// A word list read over the whole sentence and in one spelling (LESSONS 2026-12-09 "an accountant for restaurants got a
// health permit"): who a firm serves was read as what it sells, "bookstore" and 书店 as no goods, and a café named
// "The Cottage Kitchen" as a home kitchen.
{
  const ids = (what: string, where = "Los Angeles, CA") => previewPlan(what, where, undefined, { today: "2026-12-09" }).apps.map(a => a.official ?? a.id);
  forEvery("services: whom a firm serves isn't what it sells; a firm that names a bookstore, a webshop, 书店 or 卖书 besides sells goods", [
    ...["Accounting firm for restaurants", "Law firm for retailers", "Bookkeeping for online stores", "Consulting for e-commerce brands", "IT consulting for manufacturers",
      "Recruiting agency for wholesale distributors", "Insurance agency for importers", "Software consulting", "Sales tax consulting", "Law firm serving importers"].map(w => [w, true] as const),
    ...["Bookstore and tutoring center", "Tutoring and textbooks", "Tutoring and a bookshop", "Consulting and a webshop", "家教和文具店", "补习班和书店", "律师事务所，也卖书",
      "Law firm for retailers and a gift shop", "Restaurant consulting", "Coffee shop for students", "Photoshop tutoring"].map(w => [w, w === "Photoshop tutoring"] as const),
  ], ([w, yes]) => servicesOnly(w) === yes || `"${w}" read as ${yes ? "selling goods" : "selling only a service"}`);
  const PREMISES = /^(?:ca-cdtfa|cbp-5106|cbp-301|cbp-ace|cpsc-cert|ca-igp|scaqmd-permit-lac|lac-health-permit|ca-food-manager|ca-food-handler|lac-plan-check)$/;
  forEvery("services: a firm that serves restaurants, manufacturers or importers gets no health permit, factory permit, customs bond or seller's permit for its clients' trade", [
    "Accounting firm for restaurants", "IT consulting for manufacturers", "Insurance agency for importers", "Consulting for e-commerce brands", "Law firm serving importers"], what => {
    const bad = ids(what).filter(x => PREMISES.test(x));
    return !bad.length || `${what}: ${bad.join(" ")}`;
  });
  forEvery("home kitchen: a café, a restaurant or a shop named for a home or cottage kitchen, a 私房菜馆 or a 居家办公用品店 has premises; a home bakery with an Etsy shop is still at home", [
    ...["The Cottage Kitchen restaurant", "Cottage Kitchen café", "Mama's Home Kitchen restaurant", "Home Kitchen diner", "Home bakery supply store", "Home baking supplies shop",
      "私房菜馆", "私房菜餐厅", "居家办公用品店"].map(w => [w, false] as const),
    ...["Home bakery with an Etsy shop", "私房蛋糕", "Cottage bakery selling at farmers markets", "Home bakery"].map(w => [w, true] as const),
  ], ([w, yes]) => atHome(w) === yes || `"${w}" read as ${yes ? "not run from home" : "run from home"}`);
  forEvery("food words: a 川菜馆, a 饭馆, a 酒楼, a 大排档, a 寿司店 or a 日本料理 restaurant serves food, in Simplified and Traditional", [
    "川菜馆", "湘菜馆", "私房菜馆", "家常菜馆", "饭馆", "饭店", "酒楼", "海鲜酒家", "大排档", "烤鸭店", "烧腊店", "粥店", "寿司店", "日本料理", "韩式料理店", "東北菜館", "粵菜館", "飯館"], w =>
    segmentOf(w) === "restaurant" || `${w} read as ${segmentOf(w)}`);
  // A pizza shop, a taco stand or a pho shop got the Retail chip, a wing shop or a 披萨店 no food steps, and a taco shop went
  // on its forms as a retail store, while a BBQ grill shop and a pizza oven store were restaurants (LESSONS 2026-12-09 "a
  // pizza shop was a retail store"): what a place serves decides the chip, the plan and the form's code, in one reading.
  const FOOD_CHIP = new Set(["Restaurant", "Coffee", "Milk tea", "Bakery and desserts"]);
  const lineOf = (w: string) => /[㐀-鿿]/.test(w) ? `在休斯顿开${w}` : `${w} in Houston, TX`;
  forEvery("food words: a pizza, taco, pho, wing, salad, falafel or hot dog place starts a plan with food steps and a food chip, in English and Chinese", [
    "Pizza shop", "Pizzeria", "Taco shop", "Taqueria", "Taco stand", "Pho shop", "Pho Hoa", "Ramen shop", "Sandwich shop", "Donut shop", "Ice cream shop", "Bagel shop",
    "Burger joint", "Steakhouse", "Mediterranean grill", "Gastropub", "Wine bar", "Chicken wings shop", "Wing shop", "Fried chicken shop", "Hot chicken spot", "Gyro shop",
    "Falafel shop", "Empanada shop", "Salad shop", "Banh mi shop", "Curry house", "Biryani place", "Soup shop", "Hot dog stand", "Hot dog cart", "Tea room", "Creperie",
    "Trattoria", "Izakaya", "Food hall stall", "披萨店", "比萨店", "炸鸡店", "汉堡店", "河粉店", "越南粉店", "热狗摊", "沙拉店", "鸡翅店", "肠粉店", "麻辣烫", "茶馆"], w => {
    const line = lineOf(w), r = readLine(line), st = readStart(line);
    const food = st ? firstWorkspace({ what: st.what, city: "Houston", state: "TX", lang: st.lang, notFormed: true, months: 3 }).state.apps.some(a => /food/i.test(a.name.en)) : false;
    return (segmentOf(w) === "restaurant" && FOOD_CHIP.has(r.sell) && !!st && food) || `${w}: ${segmentOf(w)}, chip ${r.sell || "none"}, ${st ? (food ? "food steps" : "no food step") : "no plan"}`;
  });
  forEvery("food words: a store for a cook's or a bartender's tools, and a trade that only names food, gets no food chip, no food steps and no restaurant code on its forms", [
    "BBQ grill shop", "Pizza oven store", "Tea kettle store", "Kitchen supply store", "Restaurant supply store", "Bar supply store", "厨具店", "Restaurant consulting",
    "Coffee table store", "Nail bar", "IV hydration bar", "Soap bar maker", "Grill cleaning service", "Pizza delivery app developer", "Steph Curry fan shop",
    "Salad spinner online store", "Hot dog costume shop", "Wings and Things gift shop", "Bar exam tutoring", "Tavern restoration contractor"], w => {
    const r = readLine(lineOf(w)), k = kindOf(w), seg = segmentOf(w);
    return (seg !== "restaurant" && !FOOD_CHIP.has(r.sell) && !/^72/.test(k.naics?.[0] ?? "")) || `${w}: ${seg}, chip ${r.sell || "none"}, NAICS ${k.naics?.[0] ?? "none"}`;
  });
  forEvery("forms: a bar is a drinking place, a food truck a mobile food service and a taco shop a restaurant; a sauce brand and a nail bar are none of them", [
    ["Bar", "722410"], ["Wine bar", "722410"], ["Pub", "722410"], ["Tavern", "722410"], ["Food truck", "722330"], ["Taco truck", "722330"], ["Hot dog cart", "722330"],
    ["Taco shop", "722511"], ["Sushi bar", "722511"], ["Oyster bar", "722511"], ["Bar and grill", "722511"], ["披萨店", "722511"], ["Pizzeria", "722511"],
    ["BBQ sauce brand", ""], ["Taco seasoning brand", ""], ["火锅底料", ""], ["Nail bar", "812113"], ["IV hydration bar", ""]] as const, ([w, code]) => {
    const got = kindOf(w).naics?.[0] ?? "", drinks = sellsAlcohol(w);
    const pours = code === "722410" ? drinks : /nail|hydration/i.test(w) ? !drinks : true;
    return (got === code && pours) || `${w}: NAICS ${got || "none"}${drinks ? ", sells alcohol" : ", sells no alcohol"}, want ${code || "none"}`;
  });
  // A burrito, po'boy, bento or frozen yogurt shop and a halal cart started a plan with no food step, and a crab shack, a
  // smokehouse, a cantina or a breakfast spot started none (LESSONS 2026-12-09 "a burrito shop got no health permit"):
  // the names a food place goes by, read the same way by the plan, the chip and the form.
  forEvery("food words: a burrito, po'boy, bento or frozen yogurt shop, a crab shack, a smokehouse, a cantina or a breakfast spot starts a plan with food steps, no other trade's chip and a food code on its forms", [
    "Seafood shack", "Crab shack", "Lobster shack", "Clam shack", "Rib shack", "Chicken shack", "Fish and chips shop", "Fish fry", "Po boy shop", "Po'boy shop", "Smokehouse",
    "Chophouse", "Steak house", "Cantina", "Pupuseria", "Cevicheria", "Creamery", "Frozen yogurt shop", "Froyo shop", "Yogurt shop", "Concession stand", "Pancake house", "Waffle house",
    "Breakfast spot", "Brunch spot", "Lunch counter", "Bento shop", "Onigiri shop", "Burrito shop", "Soul food spot", "Brasserie", "Rotisserie", "Pierogi shop", "Bao shop",
    "Lemonade stand", "Shave ice stand", "Snow cone stand", "Kettle corn stand", "Poutine shop", "Teriyaki shop", "Chicken and waffles spot", "Torta shop", "Paleta shop", "Nevería",
    "Cinnamon roll shop", "Pie shop", "Kolache shop", "Mochi shop", "Grain bowl shop", "Hoagie shop", "Sub shop", "Cheesesteak shop", "Supper club", "Dinner theater", "Shake shack",
    "Cookie shop", "Bagel shop", "Pretzel stand", "Crepe stand"], w => {
    const line = lineOf(w), r = readLine(line), st = readStart(line), code = kindOf(w).naics?.[0] ?? "";
    const food = st ? firstWorkspace({ what: st.what, city: "Houston", state: "TX", lang: st.lang, notFormed: true, months: 3 }).state.apps.some(a => /food/i.test(a.name.en)) : false;
    return (segmentOf(w) === "restaurant" && (FOOD_CHIP.has(r.sell) || !r.sell) && !!st && food && /^(72|311)/.test(code)) ||
      `${w}: ${segmentOf(w)}, chip ${r.sell || "none"}, ${st ? (food ? "food steps" : "no food step") : "no plan"}, NAICS ${code || "none"}`;
  });
  forEvery("food words: a burrito, birria, halal, elote, lobster roll, ice cream or coffee truck or cart is a vehicle that serves food, with a mobile food code on its forms", [
    "Burrito truck", "Birria truck", "Halal cart", "Elote cart", "Lobster roll truck", "Po'boy truck", "Pupusa truck", "Shaved ice truck", "Kettle corn cart", "Lemonade cart",
    "Gyro cart", "Arepa truck", "Tamale cart", "Empanada truck", "Poke truck", "Grilled cheese truck", "Ice cream truck", "Coffee cart", "Boba truck"], w => {
    const code = kindOf(w).naics?.[0] ?? "";
    return (mobileFood(w) && segmentOf(w) === "restaurant" && code === "722330") || `${w}: ${mobileFood(w) ? "a vehicle" : "a building"}, ${segmentOf(w)}, NAICS ${code || "none"}`;
  });
  // and a saloon, a taproom or a cidery sold no alcohol on the plan. A cidery and a meadery are where cider and mead are
  // made ("a place where cider is made", Merriam-Webster; "a dedicated winery which is a producer of mead"), so since
  // 2026-12-10 their SS-4 code is the wineries' (312130: the NAICS index puts "Cider, alcoholic, manufacturing" there)
  // and they still sell alcohol (makers of alcohol, below)
  forEvery("food words: a saloon, a taproom, a biergarten, a cidery or a meadery sells alcohol (a drinking place, or a maker with the wineries' code); a hair saloon is neither", [
    ["Saloon", "722410"], ["Taproom", "722410"], ["Tap room", "722410"], ["Brewpub", "722410"], ["Beer garden", "722410"], ["Biergarten", "722410"], ["Beer hall", "722410"],
    ["Cider house", "722410"], ["Cidery", "312130"], ["Meadery", "312130"], ["Wine tasting room", "722410"], ["Cocktail lounge", "722410"], ["Hair saloon", ""], ["Nail saloon", ""],
    ["Taproom furniture maker", ""]] as const, ([w, want]) => {
    const seg = segmentOf(w), drinks = sellsAlcohol(w), code = kindOf(w).naics?.[0] ?? "";
    return (want ? seg === "restaurant" && drinks && code === want && !!readStart(lineOf(w)) : seg !== "restaurant" && !drinks) ||
      `${w}: ${seg}, ${drinks ? "sells alcohol" : "sells no alcohol"}, NAICS ${code || "none"}`;
  });
  // A wine rack, wine glass, cocktail shaker or homebrew supply store got a state alcohol license and an alcohol dealer
  // registration, as "taproom furniture" would have with the drinking places above: goods for drinking sell no alcohol
  forEvery("alcohol: a store for wine racks, glasses, shakers or homebrew supplies, bar furniture and a wine tour sell no alcohol; a wine shop, a wine bar that sells glasses and a liquor store do", [
    ["Wine rack store", false], ["Wine glass shop", false], ["Cocktail shaker store", false], ["Beer brewing supply store", false], ["Homebrew supply shop", false],
    ["Taproom furniture maker", false], ["Bar cart boutique", false], ["Wine tour company", false], ["Whiskey decanter shop", false], ["Beer sign maker", false],
    ["Wine shop", true], ["Liquor store", true], ["Wine bar that also sells wine glasses", true], ["Brewery", true], ["Taproom", true], ["Beer and wine store", true]] as const, ([w, yes]) => {
    const p = previewPlan(w, "Houston, TX"), steps = p.apps.filter(a => /alcohol/i.test(a.name.en)).map(a => a.name.en);
    return (sellsAlcohol(w) === yes && (steps.length > 0) === yes) || `${w}: ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}; ${steps.join(", ") || "no alcohol step"}`;
  });
  forEvery("food words: a waffle iron store, a bento box brand, a hair saloon, a surf shack, a smoke shop, a car wrap shop and a party rental get no food chip, no food steps and no food code", [
    "Waffle iron store", "Kettle corn machine rental", "Shave ice machine supplier", "Bento box brand", "Bento box online store", "Burrito blanket shop", "Surf shack", "Smoke shop",
    "Car wrap shop", "Vehicle wrap shop", "Hair saloon", "Breakfast nook furniture store", "Pancake makeup shop", "Steak knife store", "Chophouse interior designer",
    "Restaurant interior designer", "Beer garden tent rental", "Party rental company", "Pie chart software", "Crab trap supply store", "Fish tank store"], w => {
    const r = readLine(lineOf(w)), seg = segmentOf(w), code = kindOf(w).naics?.[0] ?? "";
    return (seg !== "restaurant" && !FOOD_CHIP.has(r.sell) && !/^(72|311)/.test(code)) || `${w}: ${seg}, chip ${r.sell || "none"}, NAICS ${code || "none"}`;
  });
  // A pie shop, a panadería, a pastelería and a boulangerie bake what they sell, so a form calls each a retail bakery; a
  // pizza pie or a pot pie place serves meals, and a store for pie tins or bakeware sells no food
  forEvery("food words: a pie shop, a panadería, a pastelería or a boulangerie is a retail bakery on its forms; a pot pie place is a restaurant; a pie tin or bakeware store is no food place", [
    ["Pie shop", "311811"], ["Apple pie bakery", "311811"], ["Panaderia", "311811"], ["Panadería mexicana", "311811"], ["Pastelería", "311811"], ["Boulangerie", "311811"],
    ["Chicken pot pie shop", "722511"], ["Pizza pie shop", "722511"], ["Pie tin store", ""], ["Pie plate shop", ""], ["Bakeware store", ""], ["Pie chart software", ""]] as const, ([w, want]) => {
    const seg = segmentOf(w), code = kindOf(w).naics?.[0] ?? "", st = readStart(lineOf(w));
    return (want ? seg === "restaurant" && code === want && !!st : seg !== "restaurant" && !/^(72|311)/.test(code)) || `${w}: ${seg}, NAICS ${code || "none"}, ${st ? "a plan" : "no plan"}`;
  });
  // b018788bd read a taproom or a tasting room as a bar whatever it pours: a chocolate, olive oil, tea or kombucha one got a
  // state alcohol license and a bar's code, a massage saloon too; and older, a drink word was read without the word beside
  // it ("For Goodness Sake Bakery", "Kindred Spirits Bookstore", a cocktail dress boutique, a root beer float shop)
  // (LESSONS 2026-12-09 "a chocolate tasting room got a liquor license")
  forEvery("alcohol: a tasting room or taproom for chocolate, olive oil, tea, coffee or kombucha, a massage saloon, a cocktail dress boutique, a root beer shop, \"for goodness sake\" and \"kindred spirits\" sell no alcohol; a wine tasting room, a brewery taproom, a sake bar, a craft spirits shop and a cervecería do", [
    ["Chocolate tasting room", false], ["Olive oil tasting room", false], ["Tea tasting room", false], ["Coffee tasting room", false], ["Kombucha taproom", false], ["Coffee taproom", false],
    ["Cheese tasting room", false], ["Massage saloon", false], ["Spa saloon", false], ["Cocktail dress boutique", false], ["Cocktail attire store", false], ["Root beer float shop", false],
    ["Ginger beer brand", false], ["For Goodness Sake Bakery", false], ["For Pete's Sake Cafe", false], ["Kindred Spirits Bookstore", false], ["Free Spirits Yoga studio", false],
    ["Shrimp cocktail stand", false],
    ["Wine tasting room", true], ["Winery tasting room", true], ["Brewery taproom", true], ["Taproom", true], ["Saloon", true], ["Sake bar", true], ["Craft spirits shop", true],
    ["Beer and wine store", true], ["Cocktail bar", true], ["Liquor and spirits store", true], ["Cervecería", true], ["Taberna", true], ["Vinoteca", true], ["Weinstube", true]] as const, ([w, yes]) => {
    const p = previewPlan(w, "Houston, TX"), steps = p.apps.filter(a => /alcohol/i.test(a.name.en)).map(a => a.name.en), code = kindOf(w).naics?.[0] ?? "";
    return (sellsAlcohol(w) === yes && (steps.length > 0) === yes && (yes || code !== "722410")) || `${w}: ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}; ${steps.join(", ") || "no alcohol step"}; NAICS ${code || "none"}`;
  });
  forEvery("food words: a bento box shop sells lunch boxes, no food; a cervecería, a taberna and a Weinstube are drinking places with a plan", [
    ["Bento box shop", false], ["Cervecería", true], ["Taberna", true], ["Weinstube", true], ["Vinoteca", true]] as const, ([w, yes]) => {
    const seg = segmentOf(w), code = kindOf(w).naics?.[0] ?? "";
    return (yes ? seg === "restaurant" && code === "722410" && !!readStart(lineOf(w)) : seg !== "restaurant" && !/^(72|311)/.test(code)) || `${w}: ${seg}, NAICS ${code || "none"}`;
  });
  forEvery("home kitchen: a US restaurant named for a home kitchen keeps its building and health steps", [["The Cottage Kitchen restaurant", "Houston, TX"], ["Mama's Home Kitchen restaurant", "Los Angeles, CA"], ["私房菜馆", "Alhambra, CA"]] as const,
    ([what, where]) => { const h = ids(what, where); return (!h.includes("pv-g-home-food") && !h.includes("pv-g-home-occupation") && h.some(x => /health|food-permit|-fse$|food-dealer/.test(x))) || `${what} in ${where}: ${h.join(" ")}`; });
}

// The same mistake abroad (bug hunt 2026-12-09, LESSONS "North Vancouver was given the City of Vancouver's steps"): the
// Miami Beach fix read towns out of a city's name only in the US, so North Vancouver and West Vancouver took the City of
// Vancouver's business licence, North Sydney the City of Sydney's food notification and Frankfurt (Oder) Frankfurt am
// Main's building office; and a province's code after a city's name was never read, so "London, ON" was planned in
// England, "Paris, ON" in France and "Sydney, NS" in New South Wales.
{
  forEvery("towns abroad: a town of its own whose name holds a listed city's is read in its own country and province, never as that city",
    [["North Vancouver", "CA", "CA-BC"], ["North Vancouver, BC", "CA", "CA-BC"], ["West Vancouver", "CA", "CA-BC"], ["West Vancouver, British Columbia", "CA", "CA-BC"], ["北温哥华", "CA", "CA-BC"], ["西温哥华", "CA", "CA-BC"], ["北温", "CA", "CA-BC"],
      ["North Sydney", "AU", "AU-NSW"], ["North Sydney, NSW", "AU", "AU-NSW"], ["北悉尼", "AU", "AU-NSW"], ["Frankfurt (Oder)", "DE", "EU"], ["Frankfurt an der Oder", "DE", "EU"], ["Frankfurt/Oder", "DE", "EU"]] as const,
    ([x, k, st]) => { const w = worldPlaces(x), codes = placesOf(x); return (!w.city && w.country?.code === k && codes.includes(k) && codes.includes(st)) || `${x}: ${codes.join(",")}${w.city ? " read as " + w.city.en : ""}`; });
  forEvery("towns abroad: the city itself and its own districts still read as the city",
    [["Vancouver", "CA-VAN"], ["Vancouver, BC", "CA-VAN"], ["温哥华", "CA-VAN"], ["Sydney", "AU-SYD"], ["Sydney, NSW", "AU-SYD"], ["Frankfurt", "DE-FRA"], ["Frankfurt am Main", "DE-FRA"], ["Frankfurt (Main)", "DE-FRA"], ["North York", "CA-TOR"], ["Hamburg-Harburg", "DE-HAM"], ["North Shore, Auckland", "NZ-AKL"]] as const,
    ([x, code]) => placesOf(x).includes(code) || `${x}: ${placesOf(x).join(",")}`);
  forEvery("towns abroad: a province's or state's code after a city's name is that province's country, not the city of that name elsewhere",
    [["London, ON", "CA"], ["Paris, ON", "CA"], ["Sydney, NS", "CA"], ["Cambridge, ON", "CA"], ["London, Ontario", "CA"], ["Melbourne, VIC", "AU"], ["Toronto, ON", "CA"], ["Sydney, NSW", "AU"], ["London", "GB"], ["Paris", "FR"]] as const,
    ([x, k]) => { const w = worldPlaces(x); return (w.country?.code === k && placesOf(x).includes(k)) || `${x}: ${w.country?.code ?? "-"} ${placesOf(x).join(",")}`; });
  forEvery("towns abroad: a US address with a state's code is still in that state",
    ["London, KY", "Paris, TX", "Perth, WA", "Valencia, CA", "Dublin, OH", "Melbourne, FL", "Sydney, OH", "Vancouver, WA", "North Vancouver, WA"] as const,
    x => { const w = worldPlaces(x); return ((!w.country || w.country.code === "US") && !w.city?.country?.match(/^(GB|FR|AU|CA|IE|ES)$/)) || `${x}: ${w.country?.code} ${w.city?.en}`; });
}

// A province or state abroad written beside its city (bug hunt 2026-12-10, LESSONS "Bakery in Toronto, ON started no
// account, and a restaurant in Ottawa, Laval or Burnaby got none of its province's steps"): sign-up read "City, ON" only
// for a city it knew alone (Calgary, Mississauga), so 2,971 of 2,976 first lines "... in Toronto, ON" started no account
// and "Toronto, ON, Canada" read as a city named "ON"; and the plan took a province's code only from a listed city, so
// Ottawa, Laval or Burnaby got none of Ontario's, Quebec's or British Columbia's steps, and "Newcastle, NSW" was planned
// in the United States.
{
  const ON = ["Ottawa", "Mississauga", "Hamilton", "London", "Kingston", "Brampton", "Waterloo", "Windsor", "Barrie", "Sudbury", "Toronto"];
  const BC = ["Burnaby", "Surrey", "Victoria", "Kelowna", "Richmond", "Coquitlam", "Abbotsford", "Nanaimo", "Vancouver"];
  const QC = ["Laval", "Quebec City", "Gatineau", "Longueuil", "Sherbrooke", "Trois-Rivières", "Montréal"];
  const NSW = ["Newcastle", "Wollongong", "Parramatta", "Penrith"], VIC = ["Geelong", "Ballarat", "Bendigo"];
  const same = (a: string, b: string) => unaccent(a).toLowerCase() === unaccent(b).toLowerCase();
  const PLACES: [city: string, place: string, country: string, region: string][] = [
    ...ON.flatMap(c => [[c, `${c}, ON`, "CA", "CA-ON"], [c, `${c}, Ontario`, "CA", "CA-ON"], [c, `${c}, ON, Canada`, "CA", "CA-ON"]] as [string, string, string, string][]),
    ...BC.flatMap(c => [[c, `${c}, BC`, "CA", "CA-BC"], [c, `${c}, British Columbia`, "CA", "CA-BC"]] as [string, string, string, string][]),
    ...QC.flatMap(c => [[c, `${c}, QC`, "CA", "CA-QC"], [c, `${c}, Québec`, "CA", "CA-QC"]] as [string, string, string, string][]),
    ...NSW.map(c => [c, `${c}, NSW`, "AU", "AU-NSW"] as [string, string, string, string]), ...VIC.map(c => [c, `${c}, VIC`, "AU", "AU-VIC"] as [string, string, string, string]),
    ["Ottawa", "Ottawa, ON K1P 1J1", "CA", "CA-ON"], ["Victoria", "Victoria, BC V8W 1P6", "CA", "CA-BC"], ["Geelong", "Geelong, VIC 3220", "AU", "AU-VIC"],
  ];
  forEvery("provinces: a city written with its province or state abroad is in that country, and the plan holds the province's code",
    PLACES, ([, x, k, r]) => { const w = worldPlaces(x), codes = placesOf(x); return (w.country?.code === k && codes.includes(k) && codes.includes(r) && !codes.includes("US")) || `${x}: ${w.country?.code ?? "-"} ${codes.join(",")}`; });
  forEvery("provinces: a first line naming such a place starts an account in that city, and its plan holds the province",
    PLACES.flatMap(([c, x, , r]) => [`Bakery in ${x}`, `Opening a nail salon in ${x}`, `Restaurant at 12 Main St, ${x}`].map(t => [t, c, r] as const)),
    ([t, c, r]) => { const s = readStart(t); return (!!s && same(s.city, c) && placesOf(s.where).includes(r)) || `${t}: ${s ? s.where : "no account"}`; });
  // the province's own steps, from src/forms/intl.ts and finish.ts: Ontario's food handler and WSIB, Quebec's enterprise
  // registration and MAPAQ, British Columbia's PST and WorkSafeBC
  const OWN: Record<string, string[]> = { "CA-ON": ["pv-ca-on-food-handler", "pv-ca-on-wsib"], "CA-QC": ["pv-ca-qc-req", "pv-ca-qc-mapaq"], "CA-BC": ["pv-ca-bc-pst", "pv-ca-bc-worksafe"] };
  forEvery("provinces: a restaurant there gets its province's own steps",
    PLACES.filter(([, , , r]) => OWN[r]), ([, x, , r]) => { const h = previewPlan("Restaurant", x).apps.map(a => a.id); return OWN[r].every(i => h.includes(i)) || `${x}: ${h.join(" ")}`; });
  forEvery("provinces: an address that ends in its province reads the city before it, never the province or a word before the city",
    [["Bakery in Ottawa, Ontario, Canada", "Ottawa"], ["Coffee shop, Toronto, ON, Canada", "Toronto"], ["Coffee shop, Toronto, ON", "Toronto"], ["Restaurant at 200 Rideau St, Ottawa, ON", "Ottawa"],
      ["Westboro, Ottawa, ON", "Ottawa"], ["Bar in Hong Kong, Lima, Peru", "Lima"], ["Milk tea shop in Richmond, BC", "Richmond"], ["Laval, QC, Canada", "Laval"]] as const,
    ([t, c]) => { const s = readStart(t), p = readPart(t); return ((s ? same(s.city, c) : true) && !!p.where && p.where.startsWith(`${c},`)) || `${t}: start ${s?.where ?? "-"}, part ${p.where ?? "-"}`; });
  forEvery("provinces: the business keeps its own name, a province's or country's word in it included",
    [["Canada Goose outlet, Toronto, ON", "Canada Goose outlet"], ["Ontario Bakery, Ottawa, ON", "Ontario Bakery"], ["Coffee shop, Toronto, ON", "Coffee shop"], ["Café à Montréal, QC", "Café"], ["Panadería en Toronto, ON", "Panadería"]] as const,
    ([t, what]) => readStart(t)?.what === what || `${t}: ${readStart(t)?.what ?? "no account"}`);
  // a region's code that is also a US state's or another country's (WA, NT, SA, ACT, NL, PE) is read only before the
  // country's name: "Perth, WA, Australia" was planned in Washington, with its nine US steps
  const NAMED: [city: string, place: string, country: string][] = [["Perth", "Perth, WA, Australia", "AU"], ["Darwin", "Darwin, NT, Australia", "AU"], ["Adelaide", "Adelaide, SA, Australia", "AU"],
    ["Canberra", "Canberra, ACT, Australia", "AU"], ["St. John's", "St. John's, NL, Canada", "CA"], ["Charlottetown", "Charlottetown, PE, Canada", "CA"], ["Yellowknife", "Yellowknife, NT, Canada", "CA"]];
  forEvery("provinces: a region's code a US state or another country shares, before its own country's name, is in that country: no US state's code or step, and a first line there starts in that city",
    NAMED, ([c, x, k]) => { const w = worldPlaces(x), codes = placesOf(x), s = readStart(`Bakery in ${x}`), h = previewPlan("Cafe", x).apps.map(a => a.id);
      return (w.country?.code === k && codes.includes(k) && !codes.some(z => z !== k && US_STATE_CODES.has(z)) && !h.includes("pv-irs-ss4") && !!s && same(s.city, c) && s.where.startsWith(`${c}, `)) || `${x}: ${w.country?.code ?? "-"} ${codes.join(",")}, start ${s?.where ?? "-"}, ${h.join(" ")}`; });
  // the City of Toronto holds the cities it took in in 1998, and none of the cities around it: "Markham, ON" took Toronto's
  // eating establishment licence and building permit, and "Richmond Hill, ON" was read as a business named for Richmond
  forEvery("provinces: a city of its own beside Toronto is planned and started as itself, with Ontario's steps and none of the City of Toronto's",
    ["Markham, ON", "Markham, Ontario", "Vaughan, ON", "Richmond Hill, ON", "Richmond Hill, ON, Canada", "Mississauga, ON", "Brampton, ON", "Pickering, ON", "Oakville, ON"] as const,
    x => { const codes = placesOf(x), c = x.split(",")[0], s = readStart(`Restaurant in ${x}`), h = previewPlan("Restaurant", x).apps.map(a => a.id);
      return (codes.includes("CA-ON") && !codes.includes("CA-TOR") && !h.some(i => i.startsWith("pv-ca-tor-")) && h.includes("pv-ca-on-wsib") && !!s && same(s.city, c)) || `${x}: ${codes.join(",")}, start ${s?.where ?? "-"}, ${h.join(" ")}`; });
  forEvery("provinces: the cities the City of Toronto took in are Toronto, with its own steps",
    ["Scarborough, ON", "North York, ON", "Etobicoke, ON", "East York, ON", "Etobicoke"] as const,
    x => { const h = previewPlan("Restaurant", x).apps.map(a => a.id); return (placesOf(x).includes("CA-TOR") && h.includes("pv-ca-tor-eating")) || `${x}: ${placesOf(x).join(",")}, ${h.join(" ")}`; });
  forEvery("provinces: a US town of the same name, with its state, is still that town, and a province's name alone starts nothing",
    [["Bakery in Ontario, CA", "Ontario, CA"], ["Bakery in Richmond, VA", "Richmond, VA"], ["Bakery in London, KY", "London, KY"], ["Bakery in Perth, WA", "Perth, WA"], ["Bakery in Victoria, TX", "Victoria, TX"],
      ["Bakery in Windsor, CT", "Windsor, CT"], ["Bakery in Waterloo, IA", "Waterloo, IA"], ["Bakery in Kingston, NY", "Kingston, NY"], ["Bakery in Hamilton, OH", "Hamilton, OH"], ["Bakery in Vancouver, WA", "Vancouver, WA"],
      ["Bakery in Ottawa, IL", "Ottawa, IL"], ["Bakery in Halifax, VA", "Halifax, VA"], ["Bakery in Seattle, WA, USA", "Seattle, WA"], ["Restaurant at 12 Main St, Seattle, WA, USA", "Seattle, WA"],
      ["Bakery in Richmond Hill, NY", "Richmond Hill, NY"], ["Bakery in Scarborough, ME", "Scarborough, ME"], ["Bakery in East York, PA", "East York, PA"],
      ["Bakery in Ontario", null], ["Bakery in Burnaby", null]] as const,
    ([t, where]) => (readStart(t)?.where ?? null) === where || `${t}: ${readStart(t)?.where ?? "no account"}`);
}

// A province or state named in Chinese before its city, the way an address there runs (bug hunt 2026-12-10, LESSONS
// "在安大略省多伦多开奶茶店 started no account, and a café in 昆士兰州布里斯班 was planned in Lanzhou, China"): sign-up read
// none of them, while the city alone started (多伦多); 昆士兰州 holds 兰州, so Brisbane, Queensland took China's business
// licence, taxes and fire check; a city written after its province in Chinese got none of the province's steps; and
// 渥太华, 万锦, 本拿比, 密西沙加, 埃德蒙顿, 布里斯班 and 阿德莱德 alone were planned in the United States.
{
  const ZP: [place: string, city: string, country: string, region: string][] = [
    ["安大略省多伦多", "Toronto", "CA", "CA-ON"], ["安大略省渥太华", "Ottawa", "CA", "CA-ON"], ["安大略省万锦", "Markham", "CA", "CA-ON"], ["安大略省密西沙加", "Mississauga", "CA", "CA-ON"],
    ["加拿大安大略省渥太华", "Ottawa", "CA", "CA-ON"], ["卑诗省温哥华", "Vancouver", "CA", "CA-BC"], ["不列颠哥伦比亚省温哥华", "Vancouver", "CA", "CA-BC"], ["卑诗省本拿比", "Burnaby", "CA", "CA-BC"],
    ["魁北克省蒙特利尔", "Montréal", "CA", "CA-QC"], ["新南威尔士州悉尼", "Sydney", "AU", "AU-NSW"], ["澳大利亚新南威尔士州悉尼", "Sydney", "AU", "AU-NSW"],
  ];
  const same = (a: string, b: string) => unaccent(a).toLowerCase() === unaccent(b).toLowerCase();
  forEvery("provinces in Chinese: a city written after its province is in that country, and the plan holds the province's code",
    [...ZP, ["卑诗省列治文", "", "CA", "CA-BC"], ["魁北克省拉瓦尔", "", "CA", "CA-QC"], ["新南威尔士州纽卡斯尔", "", "AU", "AU-NSW"], ["安大略省", "", "CA", "CA-ON"]] as [string, string, string, string][],
    ([x, , k, r]) => { const w = worldPlaces(x), codes = placesOf(x); return (w.country?.code === k && codes.includes(k) && codes.includes(r) && !codes.includes("US")) || `${x}: ${w.country?.code ?? "-"} ${codes.join(",")}`; });
  forEvery("provinces in Chinese: a first line naming such a place starts an account in that city, the province kept in the place and its plan",
    ZP.flatMap(([x, c, , r]) => [`在${x}开奶茶店`, `我想在${x}开一家餐厅`, `我们准备在${x}开咖啡店`, `面包店，${x}`].map(t => [t, c, r] as const)),
    ([t, c, r]) => { const s = readStart(t); return (!!s && same(s.city, c) && s.where.split(", ").length === 3 && placesOf(s.where).includes(r)) || `${t}: ${s ? s.where : "no account"}`; });
  forEvery("provinces in Chinese: a restaurant there gets its province's own steps",
    [["安大略省渥太华", ["pv-ca-on-food-handler", "pv-ca-on-wsib"]], ["安大略省万锦", ["pv-ca-on-food-handler", "pv-ca-on-wsib"]], ["安大略省", ["pv-ca-on-wsib"]], ["卑诗省本拿比", ["pv-ca-bc-pst", "pv-ca-bc-worksafe"]],
      ["卑诗省列治文", ["pv-ca-bc-pst", "pv-ca-bc-worksafe"]], ["魁北克省拉瓦尔", ["pv-ca-qc-req", "pv-ca-qc-mapaq"]]] as [string, string[]][],
    ([x, own]) => { const h = previewPlan("餐厅", x).apps.map(a => a.id); return own.every(i => h.includes(i)) || `${x}: ${h.join(" ")}`; });
  // a province's Chinese name holds another place's: 兰州 (Lanzhou) in 昆士兰州, 哥伦比亚 (Colombia) in 不列颠哥伦比亚, 芬兰
  // (Finland) in 纽芬兰, 威尔士 (Wales) in 新南威尔士. The province is read first, so the place is never the other one.
  forEvery("provinces in Chinese: a province's name is read before another place's name inside it",
    [["昆士兰州布里斯班", "AU", "Brisbane"], ["昆士兰州", "AU", "Queensland"], ["澳洲昆士兰州布里斯班", "AU", "Brisbane"], ["不列颠哥伦比亚省温哥华", "CA", "Vancouver"], ["纽芬兰省圣约翰斯", "CA", "圣约翰斯"],
      ["新南威尔士州纽卡斯尔", "AU", "纽卡斯尔"]] as const,
    ([x, k, c]) => { const w = worldPlaces(x), s = readStart(`在${x}开咖啡店`), h = previewPlan("咖啡店", x).apps.map(a => a.id);
      return (w.country?.code === k && !h.some(i => /^pv-(cn|co|fi|gb|irs)-/.test(i)) && !!s && same(s.city, c) && s.where.endsWith(k === "AU" ? "Australia" : "Canada")) || `${x}: ${w.country?.code ?? "-"} ${w.city?.en ?? ""}, start ${s?.where ?? "-"}, ${h.join(" ")}`; });
  forEvery("provinces in Chinese: a city of a province's, written in Chinese alone, is in its country, never the United States",
    [["渥太华", "CA", "Ottawa"], ["万锦", "CA", "Markham"], ["本拿比", "CA", "Burnaby"], ["密西沙加", "CA", "Mississauga"], ["埃德蒙顿", "CA", "Edmonton"], ["布里斯班", "AU", "Brisbane"], ["阿德莱德", "AU", "Adelaide"]] as const,
    ([x, k, c]) => { const codes = placesOf(x), s = readStart(`在${x}开餐厅`), h = previewPlan("餐厅", x).apps.map(a => a.id);
      return (codes.includes(k) && !codes.includes("US") && !h.includes("pv-irs-ss4") && !!s && s.city === c && !!s.whereZh?.includes(x)) || `${x}: ${codes.join(",")}, start ${s?.where ?? "-"} ${s?.whereZh ?? ""}, ${h.join(" ")}`; });
  // and in China, where the same order holds: until 2026-12-10 only 广东省深圳 read, and 浙江省杭州, 四川省成都 started nothing
  forEvery("provinces in Chinese: a city in China written after its province starts there, as the city alone does",
    [["浙江省", "杭州", "奶茶店"], ["浙江", "杭州", "奶茶店"], ["中国浙江省", "杭州", "奶茶店"], ["甘肃省", "兰州", "面馆"], ["江苏省", "南京", "咖啡店"], ["四川省", "成都", "火锅店"], ["福建省", "福州", "餐厅"],
      ["广西", "南宁", "奶茶店"], ["湖北省", "武汉", "餐厅"], ["吉林省", "长春", "奶茶店"], ["内蒙古", "呼和浩特", "奶茶店"], ["新疆", "乌鲁木齐", "餐厅"],
      ["广东省", "深圳", "奶茶店"]] as const,
    ([pr, c, k]) => { const s = readStart(`在${pr}${c}开${k}`), alone = readStart(`在${c}开${k}`); return (!!s && !!alone && s.where === alone.where && s.what === k) || `在${pr}${c}开${k}: ${s?.where ?? "no account"} (alone: ${alone?.where ?? "none"})`; });
  forEvery("provinces in Chinese: 安大略 alone, Ontario, California's name too, asks where; places in the US and in China read as before",
    [["在安大略开餐厅", null], ["在加州安大略开餐厅", null], ["在兰州开面馆", "Lanzhou, China"], ["在纽约法拉盛开奶茶店", "Flushing, NY"], ["在加州尔湾开奶茶店", "Irvine, CA"], ["在旧金山开奶茶店", "San Francisco, CA"],
      ["在多伦多开奶茶店", "Toronto, Canada"], ["在温哥华开奶茶店", "Vancouver, Canada"], ["在悉尼开奶茶店", "Sydney, Australia"], ["Bakery in Ontario", null], ["Bakery in Ontario, CA", "Ontario, CA"]] as const,
    ([t, where]) => (readStart(t)?.where ?? null) === where || `${t}: ${readStart(t)?.where ?? "no account"}`);
}

// Other scripts on US forms (bug hunt 2026-12-10, LESSONS ""케이터링 in Los Angeles" went onto the SS-4 in Korean"): a
// business named in Korean, Japanese kana, Cyrillic, Arabic, Thai or an Indian script went onto the SS-4's line 10 and
// the state's and city's activity lines as typed, and the check before approval let it through; only Chinese
// characters were caught.
{
  const WORDS = ["레스토랑", "카페", "빵집", "치킨집", "도시락 가게", "김밥 가게", "케이터링", "출장뷔페", "レストラン", "カフェ", "ケータリング", "Ресторан", "Кафе",
    "Пекарня", "Бар", "مطعم", "مقهى", "مخبز", "ร้านอาหาร", "ร้านกาแฟ", "रेस्टोरेंट", "बेकरी", "ढाबा", "বেকারি", "உணவகம்", "ምግብ ቤት"];
  const CITIES = ["Los Angeles, CA", "Houston, TX", "Brooklyn, NY", "Chicago, IL", "Seattle, WA", "Miami, FL", "Austin, TX", "Denver, CO", "Boston, MA", "Phoenix, AZ"];
  // a letter of a script that isn't the Latin alphabet, written out here rather than taken from the code under test
  const OTHER = /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u;
  const filled = (l: string) => { const s = readStart(l)!; return prefill(previewPlan(s.what, s.where, undefined, { entity: "Sunrise Group LLC", today: "2026-12-10" }).apps,
    { what: s.what, where: s.where, legal: "Sunrise Group LLC", owner: "Ana Lopez", today: "2026-12-10" }).apps; };
  const l10 = (l: string) => filled(l).find(a => a.official === "irs-ss4")?.fields.find(f => f.id === "l10")?.value ?? "";
  forEvery("other scripts: a business named in Korean, Japanese, Russian, Arabic, Thai, Hindi, Bengali, Tamil or Amharic, in any of 10 US cities, starts an account, puts no letter of another script on any US agency's form, and the SS-4's line 10 names it in English",
    WORDS.flatMap(w => CITIES.map(c => `${w} in ${c}`)), l => { if (!readStart(l)) return `${l}: no account`;
      const bad = filled(l).flatMap(a => a.fields.filter(f => f.value && OTHER.test(String(f.value))).map(f => `${a.official}.${f.id}=${f.value}`)), ten = l10(l);
      return (!bad.length && !!ten && !OTHER.test(ten)) || `${l}: ${bad.join(" ")} line 10 "${ten}"`; });
  forEvery("other scripts: a line in English or another language written in Latin letters keeps its own words on the SS-4's line 10",
    [["Hot pot and skewers restaurant in Houston, TX", "Hot pot and skewers restaurant"], ["Panadería in Houston, TX", "Panadería"], ["Café au lait shop in Boston, MA", "Café au lait shop"],
      ["Nhà hàng in Houston, TX", "Nhà hàng"], ["Bäckerei in Chicago, IL", "Bäckerei"]] as const, ([l, want]) => { const got = l10(l); return got === want || `${l}: "${got}"`; });
  forEvery("other scripts: the check before approval refuses a line on a US form with Chinese, Korean, Japanese, Cyrillic, Arabic, Thai, Hindi, Greek or Hebrew letters in it, even in parentheses, and takes English, accented Latin letters, digits and punctuation",
    [["Moonleaf Tea LLC", true], ["Panadería La Esperanza LLC", true], ["Zoë & Søren's Café, Inc.", true], ["136-20 Roosevelt Ave, Suite 2B, Flushing, NY 11354", true],
      ["Sunrise Group LLC — “Sunrise”", true], ["月叶茶饮有限公司", false], ["Moonleaf Tea LLC (月叶)", false], ["케이터링 LLC", false], ["Sunrise (서울) LLC", false],
      ["カフェ LLC", false], ["Кафе LLC", false], ["مطعم LLC", false], ["ร้านอาหาร LLC", false], ["रेस्टोरेंट LLC", false], ["Ταβέρνα LLC", false], ["מאפייה LLC", false]] as const,
    ([v, ok]) => (latinLine(v) === null) === ok || `${v}: ${ok ? "refused" : "taken"}`);
  forEvery("other scripts: an address written in Korean, Russian, Arabic or Chinese isn't read for a US form, and one in English letters is",
    [["서울 강남구 테헤란로 152", false], ["ул. Тверская, 7, Москва", false], ["شارع الملك فهد، الرياض", false], ["纽约法拉盛缅街 136 号", false],
      ["136-20 Roosevelt Ave, Flushing, NY 11354", true], ["3500 W 6th St, Los Angeles, CA 90020", true]] as const,
    ([t, ok]) => (!!parseAddress(t, "Los Angeles, CA")) === ok || `${t}: ${ok ? "not read" : "read"}`);
  forEvery("other scripts: a plan review response in Korean, Japanese, Russian, Arabic or Thai is flagged for English before the letter goes to the agency, as one in Chinese is, and one in English or Spanish isn't",
    [["已提供规格书", true], ["사양서를 제출했습니다", true], ["仕様書を追加しました", true], ["Спецификация добавлена", true], ["تمت إضافة المواصفات", true], ["เพิ่มข้อมูลแล้ว", true],
      ["Hand sink added at the bar, dimensioned.", false], ["Se agregó el lavamanos en la barra.", false]] as const,
    ([resp, flagged]) => { const r = newRound("plancheck", "1. Show the hand sink on A-2", "2026-12-10")!; r.items[0].response = resp;
      return (notEnglish(r).length === 1) === flagged || `${resp}: ${flagged ? "not flagged" : "flagged"}`; });
}
// Letters a US form can't print (bug hunt 2026-12-10, LESSONS ""Phở restaurant in Houston" went onto the SS-4 as "Ph
// restaurant""): Vietnamese, Polish, Turkish, Romanian, Czech and Hungarian letters outside Latin-1 went onto the SS-4
// and the state's and city's lines as typed; the fill leaves them out, and the read-back kept the application from
// being ready to file. The check before approval said nothing about them.
{
  const WORDS = ["Phở restaurant", "Phở", "Bánh mì shop", "Cà phê sữa đá", "Nhà hàng Việt", "Quán ăn", "Tiệm bánh", "Tiệm phở", "Đà Nẵng kitchen", "Kebapçı",
    "Fırın", "Lokanta İstanbul", "Kőbánya bakery", "Café Łazienki"];
  const CITIES = ["Houston, TX", "Los Angeles, CA", "San Jose, CA", "Chicago, IL", "Brooklyn, NY", "Seattle, WA", "Boston, MA", "Austin, TX", "Miami, FL", "Phoenix, AZ"];
  // what an agency's PDF prints (Latin-1, curly quotes and dashes), written out here rather than taken from the code
  const UNPRINT = /[^\t\n\r\x20-\x7E\xA0-\xFF‘’“”–—]/;
  const filled = (l: string, legal = "Sunrise Group LLC", owner = "Ana Lopez") => { const s = readStart(l)!; return prefill(previewPlan(s.what, s.where, undefined,
    { entity: legal, today: "2026-12-10" }).apps, { what: s.what, where: s.where, legal, owner, today: "2026-12-10" }).apps; };
  const ss4 = (l: string, id: string, legal?: string, owner?: string) => filled(l, legal, owner).find(a => a.official === "irs-ss4")?.fields.find(f => f.id === id)?.value ?? "";
  forEvery("printable letters: a business named in Vietnamese, Turkish, Hungarian or Polish words, in any of 10 US cities, starts an account and puts nothing a US agency's form can't print on it",
    WORDS.flatMap(w => CITIES.map(c => `${w} in ${c}`)), l => { if (!readStart(l)) return `${l}: no account`;
      const bad = filled(l).filter(a => a.official).flatMap(a => a.fields.filter(f => f.value && UNPRINT.test(String(f.value))).map(f => `${a.official}.${f.id}=${f.value}`));
      return !bad.length || `${l}: ${bad.join(" ")}`; });
  forEvery("printable letters: the SS-4's line 10 keeps their own words, without the marks it can't print, and a line it prints keeps every accent",
    [["Phở restaurant in Houston, TX", "Pho restaurant"], ["Nhà hàng Việt in Houston, TX", "Nha hang Viet"], ["Fırın in Chicago, IL", "Firin"], ["Kőbánya bakery in Chicago, IL", "Kobanya bakery"],
      ["Café Łazienki in Chicago, IL", "Cafe Lazienki"], ["Bánh mì shop in San Jose, CA", "Bánh mì shop"], ["Panadería in Houston, TX", "Panadería"],
      ["Café au lait shop in Boston, MA", "Café au lait shop"]] as const, ([l, want]) => { const got = ss4(l, "l10"); return got === want || `${l}: "${got}"`; });
  forEvery("printable letters: the business's and the owner's names go on the SS-4 the way US records write them when the form can't print a letter, and as typed when it can",
    [["Phở Hòa LLC", "Nguyễn Văn An", "Pho Hoa LLC", "Nguyen Van An"], ["Łódź Bakery LLC", "Łukasz Wójcik", "Lodz Bakery LLC", "Lukasz Wojcik"],
      ["Fırın Ekmek LLC", "Ayşe Yılmaz", "Firin Ekmek LLC", "Ayse Yilmaz"], ["Panadería La Esperanza LLC", "José Peña", "Panadería La Esperanza LLC", "José Peña"],
      ["Zoë & Søren's Café, Inc.", "Zoë Müller", "Zoë & Søren's Café, Inc.", "Zoë Müller"]] as const,
    ([legal, owner, l1, l7a]) => { const a = ss4("Restaurant in Houston, TX", "l1", legal, owner), b = ss4("Restaurant in Houston, TX", "l7a", legal, owner);
      return (a === l1 && b === l7a) || `${legal} / ${owner}: "${a}" / "${b}"`; });
  forEvery("printable letters: the check before approval refuses a line on a US form with ở, ł, ı, ă or ő in it, names the letter, and takes é, ñ, ü, ø, ß and curly quotes",
    [["Phở Hòa LLC", "ở"], ["Łódź Bakery LLC", "Ł"], ["Fırın Ekmek LLC", "ı"], ["Brutăria Ana LLC", "ă"], ["Kőbánya Bakery LLC", "ő"], ["Panadería La Esperanza LLC", ""],
      ["Zoë & Søren's Café, Inc.", ""], ["Straße Grill LLC", ""], ["Sunrise Group LLC — “Sunrise”", ""]] as const,
    ([v, letter]) => { const p = latinLine(v); return (letter ? !!p && p.level === "error" && p.note.en.includes(letter) : p === null) || `${v}: ${p ? p.note.en : "taken"}`; });
}
// A firm that serves a business, named before its service (bug hunt 2026-12-10, LESSONS ""Liquor store podcast in
// Chicago, IL" needed a liquor licence"): a podcast, newsletter, website, directory, association, broker, fund, pest
// control or sign maker for restaurants, bars, groceries, pharmacies, salons or funeral homes took its clients' food,
// alcohol or trade steps (432 of 864 lines in Chicago, 974 steps), or their kind on the EIN form (138), or started no
// account (18), where "Small business <service>" took none of them. The firm's own trade is kept where its words run
// into the service ("Home inspection", "Termite inspection", "Bail bond writer", "Coin laundry").
{
  const clients = ["Restaurant", "Coffee shop", "Grocery", "Bar", "Brewery", "Liquor store", "Food truck", "Pharmacy", "Daycare", "Hair salon", "Gym",
    "Pet grooming", "Auto repair", "Funeral home", "Nursing home", "Pawn shop"];
  const services = ["podcast", "newsletter", "magazine", "YouTube channel", "TikTok account", "Instagram page", "website", "review site", "radio show", "guide",
    "directory", "association", "trade association", "business broker", "real estate broker", "real estate agent", "investment fund", "private equity firm",
    "insurance broker", "permit expediter", "pest control", "exterminator", "grease trap service", "linen service", "signage company", "sign maker",
    "uniform supplier", "loyalty program", "consulting", "accounting", "staffing agency", "law firm", "marketing agency", "cleaning service", "software", "app"];
  const read = (l: string) => { const s = readStart(l); return s && { kind: kindOf(s.what).key, ids: previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(" ") }; };
  const twins = new Map(services.map(t => [t, read(`Small business ${t} in Chicago, IL`)]));
  const lines = services.flatMap(t => clients.map(c => [`${c} ${t} in Chicago, IL`, t] as const));
  forEvery("service firms: a firm that names its clients before its service (a liquor store podcast, a pharmacy directory, a funeral home newsletter, a grocery staffing agency) gets the steps a small business's podcast, directory, newsletter or staffing agency gets in Chicago",
    lines, ([l, t]) => { const r = read(l), b = twins.get(t); if (!r) return `${l}: no account`; return r.ids === b?.ids || `${l}: ${r.ids} | ${b?.ids}`; });
  // an app sells what it names, as a shop does ("Grocery app", "Furniture app"): its kind stays its goods'
  forEvery("service firms: and its kind on the EIN form, never its clients' (a liquor store, a grocery, a salon, a gym)",
    lines.filter(([, t]) => t !== "app"), ([l, t]) => { const r = read(l), k = twins.get(t)?.kind; return r?.kind === k || `${l}: ${r?.kind} | ${k}`; });
  forEvery("service firms: a firm whose own trade runs into its service keeps that trade (home, termite, mold, elevator or septic inspection, a bail bond writer, a real estate broker, a firearm magazine seller)",
    [["Home inspection", "homeInspector"], ["Home inspector", "homeInspector"], ["Home inspection service", "homeInspector"], ["Termite inspection", "pestControl"],
      ["Mold inspection", "mold"], ["Elevator inspection", "elevator"], ["Septic inspection", "septic"], ["Bail bond writer", "bailBonds"],
      ["Real estate broker", "realEstate"], ["Commercial real estate broker", "realEstate"], ["Firearm magazines", "firearms"]] as const,
    ([w, trade]) => { const s = readStart(`${w} in Chicago, IL`); if (!s) return `${w}: no account`; const t = tradesOf(s.what);
      return t.includes(trade) || `${w}: ${t.join(",") || "no trade"}`; });
  forEvery("service firms: a coin or self-service laundry is a laundromat, and a hotel's laundry service is no hotel",
    [["Coin laundry", "laundromat"], ["Self-service laundry", "laundromat"], ["Hotel laundry service", "!lodging"]] as const,
    ([w, want]) => { const k = kindOf(w).key; return (want.startsWith("!") ? k !== want.slice(1) : k === want) || `${w}: ${k}`; });
  forEvery("service firms: pest control for a shop is pest control, and a shop that sells for pests is none",
    [["Coffee shop pest control", true], ["Pest control for coffee shops", true], ["Barber shop exterminator", true], ["Pest control supply store", false], ["Pest control shop", false]] as const,
    ([w, yes]) => tradesOf(w).includes("pestControl") === yes || `${w}: ${tradesOf(w).join(",") || "no trade"}`);
  // and whom it serves after it, after "for", "serving", "helping", "that serves" or "who serves": until 2026-12-10,
  // 2,398 of 3,060 such lines in Chicago took their clients' steps or kind, or started no account ("Consulting for
  // breweries" took a brewer's permit, "Real estate broker that serves liquor stores" a liquor licence)
  const plural = ["restaurants", "coffee shops", "bars", "breweries", "liquor stores", "grocery stores", "food trucks", "pharmacies", "daycares", "hair salons",
    "gyms", "funeral homes", "nursing homes", "hotels", "pawn shops", "dental clinics", "cannabis dispensaries"];
  const joins = ["for", "serving", "helping", "that serves", "who serves"];
  forEvery("service firms: a firm that names its clients after its service (consulting for breweries, a staffing agency for nursing homes, a podcast that serves gyms, a real estate broker that serves liquor stores) gets the steps and the kind a small business's consulting, staffing agency, podcast or real estate broker gets in Chicago",
    services.flatMap((t, i) => plural.map((c, j) => [`${t[0].toUpperCase()}${t.slice(1)} ${joins[(i + j) % joins.length]} ${c} in Chicago, IL`, t] as const)),
    ([l, t]) => { const r = read(l), b = twins.get(t); if (!r) return `${l}: no account`; return (r.ids === b?.ids && r.kind === b?.kind) || `${l}: ${r.kind} ${r.ids} | ${b?.kind} ${b?.ids}`; });
  forEvery("service firms: a business that says whom it serves keeps its own kind (a coffee shop for students, a bakery serving restaurants, a daycare for infants, a liquor store for wholesale buyers)",
    [["Coffee shop for students", "coffee"], ["Restaurant for kids", "restaurant"], ["Catering for weddings", "caterer"], ["Food truck for events", "mobile"],
      ["Bakery serving restaurants", "bakery"], ["Daycare for infants", "childCare"], ["Nursing home for veterans", "careHome"], ["Pharmacy that serves seniors", "pharmacy"],
      ["Liquor store for wholesale buyers", "liquor"], ["Bar that serves food", "bar"], ["Hotel that serves breakfast", "lodging"], ["Gym for women", "fitness"]] as const,
    ([w, kind]) => { const r = read(`${w} in Chicago, IL`); return r?.kind === kind || `${w}: ${r ? r.kind : "no account"}`; });
}
// A business that cares for animals (bug hunt 2026-12-10, LESSONS ""Daycare for dogs in Chicago, IL" needed a child
// care licence"): named with the words a business that cares for people uses, either way round ("Daycare for dogs",
// "Dog massage", "Pet hospice"), 176 of 530 such lines in Chicago took a people's licence (a child care centre's, a
// hotel's, a care home's, home health's, a massage therapist's, a clinic's, a funeral director's), 37 more went on the
// SS-4 as a people's business (a salon, a gym, a child care centre), and 203 started no account ("Pet hospital").
{
  const people = ["childCare", "careHome", "homeCare", "lodging", "massage", "clinic", "funeral", "ambulance"];
  const services = ["daycare", "day care", "hotel", "motel", "resort", "boarding", "kennel", "nursing home", "assisted living", "hospice", "home care", "massage",
    "massage therapy", "spa", "salon", "barber", "grooming", "gym", "fitness center", "school", "training", "trainer", "dentist", "dental clinic", "clinic",
    "hospital", "physical therapy", "rehab", "acupuncture", "chiropractor", "sitting", "sitter", "walker", "walking service", "taxi", "ambulance",
    "funeral home", "cemetery", "crematory", "cremation service", "photographer", "camp", "daycare center", "bed and breakfast", "hostel", "shelter",
    "rescue", "psychologist", "nanny", "babysitter", "retirement home"];
  const animals = [["dogs", "Dog"], ["cats", "Cat"], ["pets", "Pet"], ["puppies", "Puppy"], ["horses", "Horse"]] as const;
  const named = (s: string) => animals.flatMap(([pl, sg]) => [`${s[0].toUpperCase()}${s.slice(1)} for ${pl}`, `${sg} ${s}`]);
  const lines = services.flatMap(named);
  forEvery("animal care: a daycare, hotel, hospice, massage, clinic or funeral home for dogs, cats, pets, puppies or horses, named either way (\"Daycare for dogs\", \"Dog massage\"), starts an account and takes none of the licences for the care of people",
    lines, w => { if (!readStart(`${w} in Chicago, IL`)) return `${w}: no account`; const t = tradesOf(w).filter(k => people.includes(k)); return !t.length || `${w}: ${t.join(",")}`; });
  forEvery("animal care: and goes on the EIN form as pet care, a vet or a pet photographer, never as a child care centre, a hotel, a salon, a gym or a clinic",
    lines, w => { const k = kindOf(w).key; return ["petcare", "vet", "photo"].includes(k) || `${w}: ${k}`; });
  forEvery("animal care: an animal's hospital, clinic, dentist, physical therapy, rehab, acupuncture, chiropractor or hospice is a vet's",
    ["hospital", "clinic", "dentist", "dental clinic", "physical therapy", "rehab", "acupuncture", "chiropractor", "hospice"].flatMap(named),
    w => (tradesOf(w).includes("vet") && kindOf(w).key === "vet") || `${w}: ${tradesOf(w).join(",") || "no trade"} ${kindOf(w).key}`);
  forEvery("animal care: a business for people that names animals keeps its own trade and kind (a pet friendly hotel, a hotel for dog lovers or for horses and riders, a cat cafe, a horse riding school, a daycare for kids and dogs, a pet grooming podcast, a pet pharmacy)",
    [["Pet friendly hotel", "lodging"], ["Hotel for dog lovers", "lodging"], ["Hotel for dogs and their owners", "lodging"], ["Hotel for horses and riders", "lodging"],
      ["Cat cafe", ""], ["Cafe for cat lovers", ""], ["Horse riding school", ""], ["Hot dog stand", ""], ["Daycare for kids", "childCare"],
      ["Daycare for kids and dogs", "childCare"], ["Pet grooming podcast", ""], ["Podcast for dogs", ""], ["Spa for pets and people", ""],
      ["Massage for athletes", "massage"], ["Assisted living for seniors", "careHome"], ["Funeral home", "funeral"], ["Crematory", "funeral"],
      ["Pet pharmacy", "pharmacy"], ["Pharmacy for pets", "pharmacy"]] as const,
    ([w, trade]) => { const t = tradesOf(w), k = kindOf(w).key; return ((!trade || t.includes(trade)) && k !== "petcare") || `${w}: ${t.join(",") || "no trade"} ${k}`; });
}
// A trade, a maker or a supplier that names whom it serves after it (bug hunt 2026-12-10, LESSONS ""Plumber for
// restaurants in Chicago, IL" needed a food permit"): 32 trades that start an account alone, before 15 kinds of client
// joined by "for", "serving", "that serves" or "who helps" (1,920 lines in Chicago): 664 took their clients' steps (a
// restaurant's food permit, a bar's liquor licence, a pharmacy's DEA registration) and 538 started no account.
{
  const read = (l: string) => { const s = readStart(l); return s && { kind: kindOf(s.what).key, ids: previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(",") }; };
  const trades = ["plumber", "plumbing company", "electrician", "electrical contractor", "locksmith", "notary", "notary public", "tax preparer", "bookkeeper",
    "land surveyor", "appraiser", "real estate agent", "insurance agent", "general contractor", "roofer", "HVAC contractor", "exterminator", "handyman", "moving company",
    "security guard company", "private investigator", "interior designer", "personal trainer", "janitorial service", "IT support", "web designer", "graphic designer",
    "DJ", "event planner", "home inspector", "mortgage broker", "travel agent"];
  const licensed = ["restaurants", "bars", "liquor stores", "pharmacies", "daycares", "nursing homes", "hotels"];
  const people = ["small businesses", "homeowners", "landlords", "immigrants", "seniors", "students", "weddings", "churches"];
  const joins = ["for", "serving", "that serves", "who helps"];
  const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
  const alone = new Map(trades.map(t => [t, read(`${cap(t)} in Chicago, IL`)]));
  forEvery("trades that name their clients: a plumber, notary, roofer, security guard company or travel agent for, serving, that serves or who helps restaurants, bars, liquor stores, pharmacies, daycares, nursing homes or hotels gets the steps and the kind the trade alone gets in Chicago",
    trades.flatMap((t, i) => licensed.map((c, j) => [`${cap(t)} ${joins[(i + j) % joins.length]} ${c} in Chicago, IL`, t] as const)),
    ([l, t]) => { const r = read(l), b = alone.get(t); if (!r) return `${l}: no account`; return (r.ids === b?.ids && r.kind === b?.kind) || `${l}: ${r.kind} ${r.ids} | ${b?.kind} ${b?.ids}`; });
  forEvery("trades that name their clients: and one that serves small businesses, homeowners, landlords, immigrants, seniors, students, weddings or churches starts an account, as the trade alone does (\"Tax preparer for small businesses\", \"Electrical contractor that serves homeowners\")",
    trades.flatMap((t, i) => people.map((c, j) => `${cap(t)} ${joins[(i + j) % joins.length]} ${c} in Chicago, IL`)), l => !!readStart(l) || `${l}: no account`);
  const CLIENT_STEPS = /^pv-(?:chi-(?:license|plan-review|sanitation)|g-alcohol|ttb-|dea-|g-trade-(?:pharmacy|childCare|careHome|lodging))/;
  forEvery("trades that name their clients: a photographer, lawyer, accountant, architect, painter, tutor or courier for restaurants, bars, pharmacies, daycares, nursing homes or hotels takes none of their steps and not their kind",
    ["photographer", "lawyer", "attorney", "accountant", "CPA", "architect", "engineer", "landscaper", "painter", "tutor", "translator", "courier", "videographer"]
      .flatMap((t, i) => licensed.map((c, j) => `${cap(t)} ${joins[(i + j) % joins.length]} ${c} in Chicago, IL`)),
    l => { const s = readStart(l); if (!s) return true; const k = kindOf(s.what).key, bad = previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).filter(i => CLIENT_STEPS.test(i));
      return (!bad.length && !["restaurant", "bar", "liquor", "pharmacy", "childCare", "careHome", "lodging"].includes(k)) || `${l}: ${k} ${bad.join(" ")}`; });
  forEvery("trades that name their clients: a brewery, winery, distillery, cidery or meadery that serves restaurants or bars gets the kind and the steps it gets alone",
    [["Brewery serving restaurants", "Brewery"], ["Brewery for bars", "Brewery"], ["Brewing company that serves bars", "Brewing company"], ["Winery serving restaurants", "Winery"],
      ["Distillery serving bars", "Distillery"], ["Cidery serving bars", "Cidery"], ["Meadery for restaurants", "Meadery"]] as const,
    ([l, twin]) => { const r = read(`${l} in Chicago, IL`), b = read(`${twin} in Chicago, IL`); if (!r) return `${l}: no account`;
      return (r.kind === b?.kind && r.ids === b?.ids) || `${l}: ${r.kind} ${r.ids} | ${twin}: ${b?.kind} ${b?.ids}`; });
  forEvery("trades that name their clients: a supplier, printer or contractor for restaurants or bars is no food place and sells no alcohol (\"Equipment for restaurants\", \"Supplies for bars\")",
    ["Equipment for restaurants", "Supplies for bars", "Printing for restaurants", "Contractor for restaurants", "Contractors serving restaurants", "Delivery service for restaurants",
      "Security for bars", "Architect for restaurants"],
    l => { const r = read(`${l} in Chicago, IL`); if (!r) return `${l}: no account`;
      return (!["restaurant", "bar", "liquor"].includes(r.kind) && !/pv-chi-sanitation|pv-g-alcohol|pv-ttb-/.test(r.ids)) || `${l}: ${r.kind} ${r.ids}`; });
  forEvery("trades that name their clients: words before the trade stay the trade's, and a business named before a supplier stays that business (a master plumber, a home inspector, a pharmacy delivery service, a beer distributor, a home care agency, a brewery and taproom)",
    [["Master plumber for restaurants", "contractor"], ["Home inspector for landlords", "homeInspector"], ["Pharmacy delivery for seniors", "pharmacy"], ["Home care agency for seniors", "homeCare"],
      ["Brewery and taproom", "bar"], ["Brewery with restaurant", "restaurant"], ["Catering for weddings", "caterer"], ["Locksmith for car dealers", "locksmith"]] as const,
    ([w, kind]) => { const r = read(`${w} in Chicago, IL`); return r?.kind === kind || `${w}: ${r ? r.kind : "no account"}`; });
}
// A trade named after the business it serves (bug hunt 2026-12-10, LESSONS ""Restaurant plumber in Chicago, IL" needed
// a food licence"): 16 kinds of client before 67 trades and services (1,072 lines in Chicago): of the 800 whose trade
// starts an account alone, 335 took their client's kind and 322 their clients' steps (a restaurant's food licence, a
// bar's liquor licence, a pharmacy's DEA registration), though the same trade after "for" read as the trade.
{
  const read = (l: string) => { const s = readStart(l); return s && { kind: kindOf(s.what).key, ids: previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(",") }; };
  const clients = ["Restaurant", "Bar", "Liquor store", "Pharmacy", "Daycare", "Nursing home", "Hotel", "Bakery", "Coffee shop", "Brewery", "Food truck",
    "Grocery store", "Salon", "Dental office", "Medical office", "Gym"];
  const trades = ["plumber", "plumbing", "electrician", "electrical contractor", "locksmith", "HVAC contractor", "HVAC repair", "roofer", "general contractor",
    "construction company", "POS installer", "equipment installer", "equipment repair", "equipment rental", "equipment supplier", "mechanic", "security company",
    "security guards", "movers", "moving company", "waste hauler", "web designer", "interior designer", "furniture supplier", "packaging supplier",
    "wholesale supplier", "food distributor", "inspection service"];
  const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
  const alone = new Map(trades.map(t => [t, read(`${cap(t)} in Chicago, IL`)]));
  forEvery("trades named after their clients: a plumber, electrician, locksmith, roofer, POS installer, mover, security company, supplier or HVAC repair named after a restaurant, bar, liquor store, pharmacy, daycare, nursing home, hotel, bakery, coffee shop, brewery, food truck, grocery store, salon, dental or medical office or gym gets the steps and the kind the trade alone gets in Chicago",
    trades.flatMap(t => clients.map(c => [`${c} ${t} in Chicago, IL`, t] as const)),
    ([l, t]) => { const r = read(l), b = alone.get(t); if (!r) return `${l}: no account`; return (r.ids === b?.ids && r.kind === b?.kind) || `${l}: ${r.kind} ${r.ids} | ${b?.kind} ${b?.ids}`; });
  forEvery("trades named after their clients: the store, shop or home a client's name holds hides no trade (a liquor store plumber is a contractor, a nursing home security company a security company, a coffee shop mover a mover)",
    [["Liquor store plumber", "contractor"], ["Coffee shop electrician", "contractor"], ["Grocery store roofer", "contractor"], ["Nursing home security company", "security"],
      ["Coffee shop movers", "mover"], ["Liquor store locksmith", "locksmith"], ["Grocery store HVAC contractor", "contractor"]] as const,
    ([w, trade]) => tradesOf(w).includes(trade) || `${w}: ${tradesOf(w).join(",") || "no trade"}`);
  forEvery("trades named after their clients: a word before a trade that names no licensed client stays the trade's, and a business that names its own work, goods or deliveries stays that business (a master plumber, a home inspector, an auto mechanic, a beer distributor, a restaurant that caters or delivers, a pharmacy delivery service, a food truck vendor, a brewpub, a liquor store plumbing supply)",
    [["Master plumber", "contractor"], ["Home inspector", "homeInspector"], ["Commercial electrician", "contractor"], ["Auto mechanic", "autoRepair"],
      ["Brewery distributor", "brewery"], ["Bakery manufacturer", "foodplant"], ["Restaurant catering", "restaurant"], ["Restaurant delivery", "restaurant"],
      ["Restaurant delivery service", "restaurant"], ["Pharmacy delivery service", "pharmacy"], ["Food truck vendor", "mobile"], ["Restaurant construction", "restaurant"],
      ["Restaurant brewery", "restaurant"], ["Bakery cafe", "coffee"], ["Restaurant and bar plumber", "restaurant"], ["Liquor store plumbing supply", "retail"]] as const,
    ([w, kind]) => { const r = read(`${w} in Chicago, IL`); return r?.kind === kind || `${w}: ${r ? r.kind : "no account"}`; });
  forEvery("trades named after their clients: a builder, mechanic, DJ, supplier, flooring firm or repair of a client's equipment takes none of the client's steps (a food truck builder, a bar mitzvah DJ, a bakery supply, a gym flooring firm, a coffee shop espresso machine repair)",
    ["Food truck builder", "Food truck mechanic", "Bar mitzvah DJ", "Bar DJ", "Bakery supply", "Brewery supply", "Gym flooring", "Coffee shop espresso machine repair",
      "Restaurant equipment repair", "Bar POS installer", "Pharmacy courier", "Hotel landscaping", "Restaurant refrigeration", "Brewery locksmith"],
    l => { const s = readStart(`${l} in Chicago, IL`); if (!s) return true; const k = kindOf(s.what).key;
      const bad = previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).filter(i => /^pv-(?:chi-(?:license|plan-review|sanitation)|g-alcohol|g-mobile-food|ttb-|dea-|g-trade-(?:pharmacy|childCare|careHome|lodging|clinic))/.test(i));
      return (!bad.length && !["restaurant", "bar", "liquor", "pharmacy", "childCare", "careHome", "lodging", "mobile", "bakery", "brewery", "fitness", "coffee"].includes(k)) || `${l}: ${k} ${bad.join(" ")}`; });
}
// A trade named before its clients in another language (bug hunt 2026-12-10, LESSONS ""Fontanero para restaurantes
// en Madrid" needed food hygiene"): in 1,452 lines (Spanish, French, Italian, Portuguese and German, 13 cities), 556 of
// the 762 whose trade starts an account alone took their clients' kind or steps and 54 more started none, while 415 of
// the 508 whose trade starts none alone took a client's step (a restaurant's food registration, a bar's drink licence,
// a pharmacy's licence), though "Plumber for restaurants" read as a plumber.
{
  const read = (l: string) => { const s = readStart(l); return s && { kind: kindOf(s.what).key, ids: previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(",") }; };
  const LANGS: [string, string[], string[], string[], string][] = [
    ["para", ["en Madrid, España", "en Ciudad de México, CDMX"], ["Fontanero", "Electricista", "Constructora", "Empresa de mudanzas", "Empresa de seguridad"],
      ["restaurantes", "bares", "farmacias", "guarderías", "hoteles", "panaderías", "residencias de ancianos", "gimnasios"], "oficinas"],
    ["pour", ["à Paris, France", "à Montréal, QC"], ["Plombier", "Plomberie", "Électricien", "Entreprise de déménagement", "Société de sécurité"],
      ["restaurants", "bars", "pharmacies", "crèches", "hôtels", "boulangeries", "maisons de retraite", "salles de sport"], "bureaux"],
    ["per", ["a Roma, Italia"], ["Idraulico", "Elettricista", "Impresa edile", "Traslochi", "Istituto di vigilanza"],
      ["ristoranti", "bar", "farmacie", "asili nido", "alberghi", "panetterie", "case di riposo", "palestre"], "uffici"],
    ["para", ["em Lisboa, Portugal", "em São Paulo, SP"], ["Encanador", "Eletricista", "Empreiteira", "Empresa de mudanças", "Segurança privada"],
      ["restaurantes", "bares", "farmácias", "creches", "hotéis", "padarias", "lares de idosos", "academias"], "escritórios"],
    ["für", ["in Berlin, Deutschland", "in Wien, Österreich"], ["Klempner", "Elektriker", "Umzugsfirma", "Sicherheitsdienst"],
      ["Restaurants", "Bars", "Apotheken", "Kitas", "Hotels", "Bäckereien", "Pflegeheime", "Fitnessstudios"], "Büros"],
  ];
  forEvery("trades named before their clients in another language: a plumber, electrician, builder, mover or security firm named before para, pour, per or für and a restaurant, bar, pharmacy, daycare, hotel, bakery, nursing home or gym gets the steps and the kind the trade alone gets in Madrid, Mexico City, Paris, Montréal, Rome, Lisbon, São Paulo, Berlin and Vienna",
    LANGS.flatMap(([f, places, trades, clients]) => places.flatMap(p => trades.flatMap(t => clients.map(c => [`${t} ${f} ${c} ${p}`, `${t} ${p}`] as const)))),
    ([l, alone]) => { const r = read(l), b = read(alone); if (!b) return `${alone}: no account`; if (!r) return `${l}: no account`;
      return (r.ids === b.ids && r.kind === b.kind) || `${l}: ${r.kind} ${r.ids} | ${b.kind} ${b.ids}`; });
  forEvery("trades named before their clients in another language: a supplier, installer, locksmith, roofer or heating firm whose own word starts no account alone still starts one, with the kind and steps it gets serving offices, not its clients' (a Proveedor para restaurantes, a Fournisseur pour bars, a Lieferant für Apotheken)",
    ([["para", "en Madrid, España", ["Proveedor", "Instalador", "Cerrajero"], "oficinas"], ["pour", "à Paris, France", ["Fournisseur", "Installateur", "Serrurier", "Chauffagiste"], "bureaux"],
      ["per", "a Roma, Italia", ["Fornitore", "Installatore", "Fabbro"], "uffici"], ["para", "em Lisboa, Portugal", ["Fornecedor", "Instalador", "Serralheiro", "Canalizador"], "escritórios"],
      ["für", "in Berlin, Deutschland", ["Lieferant", "Installateur", "Schlüsseldienst", "Dachdecker", "Sanitärbetrieb"], "Büros"]] as const)
      .flatMap(([f, p, trades, offices]) => trades.flatMap(t => LANGS.find(x => x[0] === f && x[1][0].endsWith(p.split(" ").slice(1).join(" ")))![3].slice(0, 4)
        .map(c => [`${t} ${f} ${c} ${p}`, `${t} ${f} ${offices} ${p}`] as const))),
    ([l, twin]) => { const r = read(l), b = read(twin); if (!r) return `${l}: no account`; return (r.ids === b?.ids && r.kind === b?.kind) || `${l}: ${r.kind} ${r.ids} | ${twin}: ${b?.kind} ${b?.ids}`; });
  forEvery("trades named before their clients in another language: a business named before a word for \"for\" stays that business (a restaurant for events, a bar for students, a bakery for coeliacs, a pizzeria for families, a café for students)",
    [["Restaurante para eventos en Madrid, España", "restaurant"], ["Panadería para celíacos en Madrid, España", "bakery"], ["Bar pour étudiants à Paris, France", "bar"],
      ["Restaurant für Familien in Berlin, Deutschland", "restaurant"], ["Pizzeria per famiglie a Roma, Italia", "restaurant"], ["Cafetería para estudiantes en Madrid, España", "coffee"]] as const,
    ([l, kind]) => { const r = read(l); return r?.kind === kind || `${l}: ${r ? r.kind : "no account"}`; });
  forEvery("trades named before their clients in another language: the goods a supplier names after de, des or von stay in what it is, and two trades joined stay as written (a wine supplier for restaurants, a beer distributor for bars)",
    [["Proveedor de vinos para restaurantes", "vinos"], ["Fournisseur de vins pour restaurants", "vins"], ["Distribuidor de cerveza para bares", "cerveza"],
      ["Fornitore di vini per ristoranti", "vini"], ["Fornecedor de bebidas para bares", "bebidas"], ["Lieferant von Wein für Restaurants", "Wein"],
      ["Fontanero y electricista para restaurantes", "electricista"]] as const,
    ([w, goods]) => servedOut(w).includes(goods) || `"${w}" read as "${servedOut(w)}"`);
}
// A trade asked for for one's own business is no trade (bug hunt 2026-12-10, LESSONS ""Plombier pour mon bar à Paris"
// read as a plumber"): tradeFirst read "Je cherche un plombier pour mon restaurant", "Elettricista per il mio ristorante"
// and "Busco proveedor para mi restaurante" as a plumber, an electrician and a supplier, so the restaurant or bar lost
// its own kind and steps.
{
  const sellOf = (l: string) => readStart(l)?.sell ?? "";
  const OWN: [string, string, string[], [string, string][]][] = [
    ["para", "en Madrid, España", ["Fontanero", "Busco fontanero", "Necesito un electricista", "Contratar electricista", "Proveedor", "Empresa de seguridad"],
      [["mi restaurante", "Restaurante"], ["mi bar", "Bar"], ["nuestra panadería", "Panadería"]]],
    ["pour", "à Paris, France", ["Plombier", "Je cherche un plombier", "Recherche électricien", "Fournisseur", "Société de sécurité"],
      [["mon restaurant", "Restaurant"], ["mon bar", "Bar"], ["notre café", "Café"]]],
    ["per", "a Roma, Italia", ["Idraulico", "Cerco un idraulico", "Elettricista", "Fornitore"], [["il mio ristorante", "Ristorante"], ["il mio bar", "Bar"]]],
    ["para", "em Lisboa, Portugal", ["Encanador", "Preciso de um encanador", "Eletricista", "Fornecedor"], [["o meu restaurante", "Restaurante"], ["meu bar", "Bar"]]],
    ["für", "in Berlin, Deutschland", ["Klempner", "Ich suche einen Elektriker", "Suche Klempner", "Lieferant"], [["mein Restaurant", "Restaurant"], ["meine Bar", "Bar"], ["unser Café", "Café"]]],
  ];
  forEvery("a trade asked for for one's own business: a plumber, electrician, supplier or security firm named before para, pour, per or für and \"my\" or \"our\" restaurant, bar, bakery or café, or sought with busco, je cherche, cerco, preciso or suche, is no trade: the line keeps the kind of the business it names",
    OWN.flatMap(([f, p, trades, mine]) => trades.flatMap(t => mine.map(([m, alone]) => [`${t} ${f} ${m} ${p}`, `${alone} ${p}`] as const))),
    ([l, alone]) => { const k = sellOf(l), b = sellOf(alone); return (!!b && k === b && tradeFirst(l.replace(/\s(?:en|à|a|em|in)\s.*$/u, "")) === null) || `${l}: "${k}", tradeFirst "${tradeFirst(l)}" | ${alone}: "${b}"`; });
  forEvery("a trade asked for for one's own business: a trade named before its clients with no \"my\" and no word for seeking stays the trade",
    ["Fontanero para restaurantes", "Plombier pour bars", "Elettricista per ristoranti", "Encanador para restaurantes", "Klempner für Apotheken", "Proveedor para restaurantes"],
    l => !!tradeFirst(l) || `${l}: no trade`);
}
// A profession named with its field (bug hunt 2026-12-10, LESSONS ""Immigration lawyer in Chicago, IL" started no
// account"): "Math tutor", "Spanish translator", "Medical interpreter", "Tax accountant", "Immigration lawyer" and
// "Estate planning attorney" started none (44 of 52 lines at four places), though "Tutoring", "Translation services",
// "Accounting firm" and "Law firm" did, as "Wedding photographer" and "Marriage therapist" do.
{
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(" ");
  const AT = ["Chicago, IL", "Austin, TX", "Brooklyn, NY", "Los Angeles, CA"];
  const FIRM: [string, string][] = [["Math tutor", "Tutoring"], ["SAT tutor", "Tutoring"], ["Private tutor", "Tutoring"], ["Reading tutors", "Tutoring"],
    ["Spanish translator", "Translation services"], ["Medical interpreter", "Translation services"], ["Sign language interpreter", "Translation services"],
    ["Certified translator", "Translation services"], ["Dog groomer", "Pet grooming"], ["Mobile groomer", "Pet grooming"], ["Tax accountant", "Accounting firm"],
    ["Forensic accountant", "Accounting firm"], ["Immigration lawyer", "Law firm"], ["Divorce lawyer", "Law firm"], ["Estate planning attorney", "Law firm"],
    ["Personal injury attorney", "Law firm"], ["Bankruptcy attorneys", "Law firm"]];
  forEvery("professions named with their field: a tutor, translator, interpreter, groomer, accountant, lawyer or attorney named with its field starts an account there, named as said, with the steps and the kind of its firm (Math tutor as Tutoring, Immigration lawyer as a Law firm)",
    FIRM.flatMap(([a, b]) => AT.map(p => [a, b, p] as const)),
    ([a, b, p]) => { const s = readStart(`${a} in ${p}`); if (!s || s.what !== a || s.where !== p) return `${a} in ${p}: ${s ? `${s.what} in ${s.where}` : "no account"}`;
      const x = ids(a, p), y = ids(b, p); return (x === y && kindOf(a).key === kindOf(b).key) || `${a} / ${b} in ${p}: ${kindOf(a).key} ${x} | ${kindOf(b).key} ${y}`; });
  forEvery("professions named with their field: the profession alone, or a job title in one, is a job and starts none (Lawyer, Tutor, Staff accountant, District attorney, In-house lawyer)",
    ["Lawyer", "Attorney", "Accountant", "Tutor", "Translator", "Interpreter", "Groomer", "Staff accountant", "Senior accountant", "Junior accountant", "Chief accountant",
      "District attorney", "City attorney", "Associate attorney", "Assistant attorney", "Managing attorney", "In-house lawyer", "Corporate lawyer", "Government lawyer",
      "Head tutor", "Lead groomer", "Peer tutor", "Court-appointed attorney"].map(k => `${k} in Chicago, IL`),
    t => { const s = readStart(t); return !s || `${t}: ${s.what} in ${s.where}`; });
  forEvery("professions named with their field: someone finding, hiring or asking for one is looking, not opening (Find an immigration lawyer, Hire a plumber)",
    ["Find an immigration lawyer", "Find a good math tutor", "Hire a tax accountant", "Hire a plumber", "Hire an electrician", "Recommend a divorce lawyer",
      "Recommend me a dog groomer", "Find the best estate planning attorney"].map(k => `${k} in Chicago, IL`),
    t => { const s = readStart(t); return !s || `${t}: ${s.what} in ${s.where}`; });
  forEvery("professions named with their field: a business whose name starts so writes its A as a name does, and keeps its account (Hire A Pro cleaning service)",
    ["Hire A Pro cleaning service", "Find A Way tutoring", "Recommend A Friend staffing agency"],
    k => { const s = readStart(`${k} in Chicago, IL`); return s?.what === k || `${k}: ${s ? s.what : "no account"}`; });
}
// Animal care in the other languages owners write in (bug hunt 2026-12-10 18:40, LESSONS ""Guardería para perros"
// needed a child care licence"): 6e107bc read only English animal words, so the same businesses in Spanish, French,
// German, Italian, Portuguese, Polish, Russian, Vietnamese, Chinese, Japanese and Korean still took a people's licence
// or kind, or started no account.
{
  const people = ["childCare", "careHome", "homeCare", "lodging", "massage", "clinic", "funeral", "ambulance"];
  forEvery("animal care in other languages: a daycare, hotel, salon or clinic for pets, in any language Placetta reads, starts an account, takes no people's licence and goes on the EIN form as pet care or a vet",
    ["Guardería para perros", "Guardería canina", "Hotel para gatos", "Hotel para perros", "Peluquería canina", "Spa para perros", "Hundepension",
      "Hundetagesstätte", "Katzenhotel", "Pension pour chiens", "Hôtel pour chats", "Crèche pour chiens", "Albergo per cani", "Asilo per cani",
      "Hotel para cães", "Creche para cães", "Hotel dla psów", "Гостиница для собак", "Ветклиника", "Khách sạn thú cưng", "Phòng khám thú y",
      "宠物酒店", "寵物旅館", "狗狗日托", "宠物美容", "宠物寄养", "ペットホテル", "ペットサロン", "애견호텔", "애견미용", "강아지 유치원"],
    w => { if (!readStart(`${w} in Chicago, IL`)) return `${w}: no account`; const t = tradesOf(w).filter(k => people.includes(k)), k = kindOf(w).key;
      return (!t.length && ["petcare", "vet"].includes(k)) || `${w}: ${t.join(",") || "no people's trade"} ${k}`; });
  forEvery("animal care in other languages: a place for people that names pets keeps its own trade (a hotel for dogs and their owners, a pet friendly hotel, a panda or Inuyama hotel, a hot dog stand, a cat cafe)",
    [["Hotel para perros y sus dueños", "lodging"], ["Hotel que admite perros", "lodging"], ["Hotel para amantes de los gatos", "lodging"],
      ["Hotel per famiglie con cani", "lodging"], ["宠物友好酒店", "lodging"], ["애견동반 호텔", "lodging"], ["熊猫酒店", "lodging"], ["犬山ホテル", "lodging"],
      ["猫空民宿", "lodging"], ["Hotel Gato Negro", "lodging"], ["Guardería infantil", "childCare"], ["热狗店", ""], ["猫カフェ", ""], ["Bar para perros", ""]] as const,
    ([w, trade]) => { const t = tradesOf(w), k = kindOf(w).key; return ((!trade || t.includes(trade)) && k !== "petcare") || `${w}: ${t.join(",") || "no trade"} ${k}`; });
}
// Food stores in the languages of the countries Placetta reads (bug hunt 2026-12-10, LESSONS ""Sklep spożywczy in
// Chicago, IL" started no account"): a grocery, butcher, fishmonger, greengrocer, corner store or liquor store named in
// Polish, Czech, Slovak, Hungarian, Romanian, Greek, Hebrew, Ukrainian, Serbian, Croatian, Slovenian, Bulgarian,
// Baltic, Persian or Urdu words started no account, in its own country or in Chicago, and a sklep monopolowy sold no
// alcohol.
{
  const W: [string, string, string][] = [
    ["Sklep spożywczy", "grocery", "Warsaw, Poland"], ["Delikatesy", "grocery", "Kraków, Poland"], ["Potraviny", "grocery", "Prague, Czechia"], ["Smíšené zboží", "grocery", "Brno, Czechia"],
    ["Élelmiszerbolt", "grocery", "Budapest, Hungary"], ["Magazin alimentar", "grocery", "Bucharest, Romania"], ["Băcănie", "grocery", "Cluj-Napoca, Romania"],
    ["Παντοπωλείο", "grocery", "Athens, Greece"], ["מכולת", "grocery", "Tel Aviv, Israel"], ["Продуктовий магазин", "grocery", "Kyiv, Ukraine"], ["Samoposluga", "grocery", "Belgrade, Serbia"],
    ["Хранителен магазин", "grocery", "Sofia, Bulgaria"], ["Maisto prekių parduotuvė", "grocery", "Vilnius, Lithuania"], ["Pārtikas veikals", "grocery", "Riga, Latvia"],
    ["Toidupood", "grocery", "Tallinn, Estonia"], ["سوپرمارکت", "grocery", "Tehran, Iran"], ["بقالی", "grocery", "Tehran, Iran"], ["کریانہ اسٹور", "grocery", "Lahore, Pakistan"],
    ["Sklep mięsny", "meat", "Warsaw, Poland"], ["Masarnia", "meat", "Kraków, Poland"], ["Řeznictví", "meat", "Prague, Czechia"], ["Mäsiarstvo", "meat", "Bratislava, Slovakia"],
    ["Hentesüzlet", "meat", "Budapest, Hungary"], ["Măcelărie", "meat", "Bucharest, Romania"], ["Κρεοπωλείο", "meat", "Athens, Greece"], ["אטליז", "meat", "Jerusalem, Israel"],
    ["М'ясна лавка", "meat", "Kyiv, Ukraine"], ["Mesara", "meat", "Belgrade, Serbia"], ["Mesnica", "meat", "Zagreb, Croatia"], ["Месарница", "meat", "Sofia, Bulgaria"],
    ["Mėsinė", "meat", "Vilnius, Lithuania"], ["Lihapood", "meat", "Tallinn, Estonia"], ["قصابی", "meat", "Tehran, Iran"], ["گوشت کی دکان", "meat", "Lahore, Pakistan"],
    ["Sklep rybny", "fish", "Gdańsk, Poland"], ["Rybárna", "fish", "Prague, Czechia"], ["Halbolt", "fish", "Budapest, Hungary"], ["Pescărie", "fish", "Bucharest, Romania"],
    ["Ιχθυοπωλείο", "fish", "Athens, Greece"], ["Ribarnica", "fish", "Zagreb, Croatia"], ["Рибарница", "fish", "Sofia, Bulgaria"], ["Kalapood", "fish", "Tallinn, Estonia"],
    ["ماهی فروشی", "fish", "Tehran, Iran"], ["Warzywniak", "produce", "Warsaw, Poland"], ["Ovoce a zelenina", "produce", "Prague, Czechia"], ["Zöldséges", "produce", "Budapest, Hungary"],
    ["Aprozar", "produce", "Bucharest, Romania"], ["Μανάβικο", "produce", "Athens, Greece"], ["ירקנייה", "produce", "Haifa, Israel"], ["Piljara", "produce", "Belgrade, Serbia"],
    ["Плод и зеленчук", "produce", "Sofia, Bulgaria"], ["میوه فروشی", "produce", "Tehran, Iran"], ["Večerka", "convenience", "Prague, Czechia"], ["Éjjel-nappali", "convenience", "Budapest, Hungary"],
    ["Ψιλικατζίδικο", "convenience", "Athens, Greece"], ["פיצוצייה", "convenience", "Tel Aviv, Israel"], ["Sklep monopolowy", "liquor", "Warsaw, Poland"], ["Vinotéka", "liquor", "Prague, Czechia"],
    ["Italbolt", "liquor", "Budapest, Hungary"], ["Κάβα", "liquor", "Athens, Greece"], ["Alkoholipood", "liquor", "Tallinn, Estonia"]];
  const lines = W.flatMap(([w, key, where]) => [[`${w} in ${where}`, key], [`${w} in Chicago, IL`, key]] as const);
  forEvery("local food stores: a grocery, butcher, fishmonger, greengrocer, corner store or liquor store named in Polish, Czech, Slovak, Hungarian, Romanian, Greek, Hebrew, Ukrainian, Serbian, Croatian, Bulgarian, Baltic, Persian or Urdu, in its own country or in Chicago, starts an account read as that kind",
    lines, ([l, key]) => { const s = readStart(l); if (!s) return `${l}: no account`; const k = kindOf(s.what).key; return k === key || `${l}: ${k}`; });
  const ids = (l: string) => { const s = readStart(l)!; return previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id); };
  const twin: Record<string, string> = { grocery: "Grocery store", meat: "Butcher shop", fish: "Fish market", produce: "Produce store",
    convenience: "Convenience store", liquor: "Liquor store" };
  forEvery("local food stores: each of them in Chicago gets the steps its English name gets there (a sklep mięsny a butcher shop's, a κάβα a liquor store's)",
    W.map(([w, key]) => [`${w} in Chicago, IL`, `${twin[key]} in Chicago, IL`] as const),
    ([l, en]) => { if (!readStart(l)) return `${l}: no account`; const a = ids(l).join(" "), b = ids(en).join(" ");
      return a === b || `${l}: ${a} | ${en}: ${b}`; });
  forEvery("local food stores: a business whose name only shares letters with them (a Hentes law office, a Mesar building firm, a food chamber, a food software firm, a Mesarović consultancy, a Kava café, gastronomic tours, food safety advice, a food importer) is no food store",
    ["Hentes Law Office in Chicago, IL", "Mesar Construction in Chicago, IL", "Potravinářská komora in Prague, Czechia", "Potraviny software company in Chicago, IL",
      "Kava bar in Chicago, IL", "Aprozar consulting in Chicago, IL", "Mesarović Consulting in Chicago, IL", "Pescaria fishing tours in Chicago, IL",
      "Гастрономічні тури in Kyiv, Ukraine", "Consultanță siguranță alimentară in Bucharest, Romania", "Вносител на хранителни стоки in Sofia, Bulgaria"],
    l => { const s = readStart(l); const k = s ? kindOf(s.what).key : "none"; return !["grocery", "meat", "fish", "produce", "convenience", "liquor"].includes(k) || `${l}: ${k}`; });
  forEvery("local food stores: a sklep monopolowy, a vinotéka, an italbolt, a κάβα or an alkoholipood sells alcohol, and a grocery, a butcher or a greengrocer named in those languages doesn't",
    [["Sklep monopolowy", true], ["Vinotéka", true], ["Italbolt", true], ["Κάβα", true], ["Alkoholipood", true], ["Sklep spożywczy", false], ["Řeznictví", false], ["Warzywniak", false], ["Potraviny", false]] as const,
    ([w, yes]) => sellsAlcohol(w) === yes || `${w}: ${yes ? "no alcohol" : "alcohol"}`);
}
// Food words in the languages of the countries Placetta reads (bug hunt 2026-12-10, LESSONS ""Piekarnia in Chicago,
// IL" started no account"): a bakery, café, restaurant, ice cream shop or bar named in Polish, Czech, Slovak, Hungarian,
// Romanian, Greek, Hebrew, Ukrainian, Serbian, Croatian, Slovenian, Bulgarian, Baltic, Persian or Urdu words started no
// account, in its own country or in Chicago, and a Polish milk bar was a bar that sold alcohol.
{
  const W: [string, string, string][] = [
    ["Piekarnia", "bakery", "Warsaw, Poland"], ["Cukiernia", "bakery", "Kraków, Poland"], ["Restauracja", "restaurant", "Warsaw, Poland"], ["Kawiarnia", "coffee", "Warsaw, Poland"],
    ["Pierogarnia", "restaurant", "Kraków, Poland"], ["Lodziarnia", "dessert", "Gdańsk, Poland"], ["Bar mleczny", "restaurant", "Warsaw, Poland"], ["Piwiarnia", "bar", "Wrocław, Poland"],
    ["Pekárna", "bakery", "Prague, Czechia"], ["Cukrárna", "bakery", "Brno, Czechia"], ["Restaurace", "restaurant", "Prague, Czechia"], ["Kavárna", "coffee", "Prague, Czechia"],
    ["Hospoda", "bar", "Prague, Czechia"], ["Pivnice", "bar", "Prague, Czechia"], ["Pekáreň", "bakery", "Bratislava, Slovakia"], ["Reštaurácia", "restaurant", "Bratislava, Slovakia"],
    ["Kaviareň", "coffee", "Bratislava, Slovakia"], ["Cukráreň", "bakery", "Bratislava, Slovakia"], ["Pékség", "bakery", "Budapest, Hungary"], ["Cukrászda", "bakery", "Budapest, Hungary"],
    ["Étterem", "restaurant", "Budapest, Hungary"], ["Kávézó", "coffee", "Budapest, Hungary"], ["Söröző", "bar", "Budapest, Hungary"], ["Kocsma", "bar", "Budapest, Hungary"],
    ["Brutărie", "bakery", "Bucharest, Romania"], ["Cofetărie", "bakery", "Bucharest, Romania"], ["Cafenea", "coffee", "Bucharest, Romania"], ["Patiserie", "bakery", "Cluj-Napoca, Romania"],
    ["Εστιατόριο", "restaurant", "Athens, Greece"], ["Ταβέρνα", "restaurant", "Athens, Greece"], ["Φούρνος", "bakery", "Athens, Greece"], ["Καφετέρια", "coffee", "Athens, Greece"],
    ["Ζαχαροπλαστείο", "bakery", "Thessaloniki, Greece"], ["מסעדה", "restaurant", "Tel Aviv, Israel"], ["מאפייה", "bakery", "Tel Aviv, Israel"], ["בית קפה", "coffee", "Jerusalem, Israel"],
    ["Кав'ярня", "coffee", "Kyiv, Ukraine"], ["Пекарня", "bakery", "Kyiv, Ukraine"], ["Ресторан", "restaurant", "Kyiv, Ukraine"], ["Кондитерська", "bakery", "Lviv, Ukraine"],
    ["Pekara", "bakery", "Belgrade, Serbia"], ["Kafić", "coffee", "Belgrade, Serbia"], ["Kafana", "restaurant", "Belgrade, Serbia"], ["Restoran", "restaurant", "Zagreb, Croatia"],
    ["Slastičarna", "bakery", "Zagreb, Croatia"], ["Pekarna", "bakery", "Ljubljana, Slovenia"], ["Kavarna", "coffee", "Ljubljana, Slovenia"], ["Gostilna", "restaurant", "Ljubljana, Slovenia"],
    ["Пекарна", "bakery", "Sofia, Bulgaria"], ["Ресторант", "restaurant", "Sofia, Bulgaria"], ["Сладкарница", "bakery", "Sofia, Bulgaria"], ["Kepykla", "bakery", "Vilnius, Lithuania"],
    ["Kavinė", "coffee", "Vilnius, Lithuania"], ["Restoranas", "restaurant", "Vilnius, Lithuania"], ["Maiznīca", "bakery", "Riga, Latvia"], ["Kafejnīca", "coffee", "Riga, Latvia"],
    ["Restorāns", "restaurant", "Riga, Latvia"], ["Pagariäri", "bakery", "Tallinn, Estonia"], ["Kohvik", "coffee", "Tallinn, Estonia"], ["رستوران", "restaurant", "Tehran, Iran"],
    ["نانوایی", "bakery", "Tehran, Iran"], ["کافه", "coffee", "Tehran, Iran"], ["ریسٹورنٹ", "restaurant", "Lahore, Pakistan"], ["بیکری", "bakery", "Karachi, Pakistan"]];
  const lines = W.flatMap(([w, key, where]) => [[`${w} in ${where}`, key], [`${w} in Chicago, IL`, key]] as const);
  forEvery("local food words: a bakery, café, restaurant, ice cream shop or bar named in Polish, Czech, Slovak, Hungarian, Romanian, Greek, Hebrew, Ukrainian, Serbian, Croatian, Slovenian, Bulgarian, Baltic, Persian or Urdu, in its own country or in Chicago, starts an account read as that kind",
    lines, ([l, key]) => { const s = readStart(l); if (!s) return `${l}: no account`; const k = kindOf(s.what).key; return k === key || `${l}: ${k}`; });
  const ids = (l: string) => { const s = readStart(l)!; return previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id); };
  const shop = new Set(ids("Clothing store in Chicago, IL")), food = new Set(ids("Restaurant in Chicago, IL").filter(i => !shop.has(i)));
  forEvery("local food words: each of them in Chicago gets the city's food steps, as a restaurant there does",
    W.map(([w]) => `${w} in Chicago, IL`), l => !readStart(l) ? `${l}: no account` : ids(l).some(i => food.has(i)) || `${l}: no food step`);
  forEvery("local food words: a business whose name only shares letters with them (a law office named Pekar, an insurer named Kavanagh, a chamber of commerce, a farm, equipment or microwave repair, a firm on features, a law firm named Korts, a mechanic) is no food place and gets no food step",
    ["Pekar Law Office in Cleveland, OH", "Kavanagh Insurance in Boston, MA", "Hospodářská komora in Chicago, IL", "Zemědělské hospodářství in Chicago, IL",
      "Restaurace equipment repair in Chicago, IL", "Φούρνος μικροκυμάτων repair in Chicago, IL", "מאפיינים consulting in Chicago, IL", "Korts law firm in Chicago, IL",
      "Μηχανικός in Chicago, IL"], l => { const w = l.replace(/ in [^,]+, [A-Z]{2}$/, ""), k = kindOf(w), s = readStart(l), got = s ? ids(l).filter(i => food.has(i)) : [];
      return (!k.food && !got.length) || `${l}: ${k.key} ${got.join(" ")}`; });
  forEvery("local food words: a Polish milk bar, a café, a bakery, a kafana or a taverna sells no alcohol, and a hospoda, pivnice, piwiarnia, söröző, kocsma or פאב does",
    [["Bar mleczny", false], ["Kawiarnia", false], ["Piekarnia", false], ["Kafana", false], ["Ταβέρνα", false], ["Pekárna", false],
      ["Hospoda", true], ["Pivnice", true], ["Piwiarnia", true], ["Söröző", true], ["Kocsma", true], ["פאב", true]] as const,
    ([w, yes]) => sellsAlcohol(w) === yes || `${w}: ${yes ? "no alcohol" : "alcohol"}`);
}
// What a keyboard types (bug hunt 2026-12-10 16:40, LESSONS "the check before approval took "１３６－２０ Roosevelt Ave",
// "Tea™ LLC" and "🍔", and the read-back refused them"): the printable test asked about letters only, so a Chinese
// keyboard's full-width digits and punctuation, …, ™, odd spaces, an emoji or € passed the check before approval, the
// fill left them out and the read-back refused the application; a separate accent mark ("e" and ◌́) was refused by the
// read-back though the form prints "é".
{
  const SINK = (out: string[]): Writer => ({ text: (_n, v) => { out.push(v); return true; }, check: () => true, radio: () => true, choice: () => true });
  const MAP = { form: "t", rev: "t", pdf: "t", checked: "2026-12-10", boxes: { a: [{ text: "A" }] } } as unknown as FormMap;
  const wrote = (v: string) => { const out: string[] = []; writeAnswers(MAP, { a: v }, SINK(out)); return out[0] ?? ""; };
  forEvery("printable keyboard: what a Chinese keyboard or a phone types goes onto a US form the way the form prints it, is taken by the check before approval and the read-back, and the fill writes every digit",
    [["１３６－２０ Roosevelt Ave", "136-20 Roosevelt Ave"], ["136-20 Roosevelt Ave，Flushing，NY １１３５４", "136-20 Roosevelt Ave, Flushing, NY 11354"],
      ["Suite\u3000200", "Suite 200"], ["Open 7 days…", "Open 7 days..."], ["Tea\u200Bshop LLC", "Teashop LLC"], ["Joe’s Tea™ LLC", "Joe’s Tea LLC"],
      ["136\u201120 Roosevelt Ave", "136-20 Roosevelt Ave"], ["Unit №5", "Unit No. 5"], ["Cafe\u0301 Ole\u0301 LLC", "Café Olé LLC"], ["(７１８) ５５５－０１２３", "(718) 555-0123"]] as const,
    ([v, want]) => { const p = latinLine(v), got = printable(v), w = wrote(v);
      return (p === null && !UNPRINTABLE.test(v) && got === want && w.replace(/'/g, "’") === want.replace(/'/g, "’")) || `${JSON.stringify(v)}: check ${p ? "refused" : "took"}, read-back ${UNPRINTABLE.test(v) ? "refused" : "took"}, printable "${got}", fill "${w}"`; });
  forEvery("printable keyboard: the check before approval refuses and names a character a US form can't print at all, an emoji, €, or a symbol, as the read-back does",
    [["Bobby 🍔 LLC", "🍔"], ["Fees €50", "€"], ["Star ★ Bakery LLC", "★"], ["Moon ☾ Tea LLC", "☾"], ["Arrow → Cafe", "→"]] as const,
    ([v, ch]) => { const p = latinLine(v); return (!!p && p.level === "error" && p.note.en.includes(ch) && UNPRINTABLE.test(v) && printable(v) === undefined) || `${v}: ${p ? p.note.en : "taken"}`; });
  forEvery("printable keyboard: an address a Chinese keyboard typed is read for a US form, street and ZIP included",
    ["１３６－２０ Roosevelt Ave，Flushing，NY １１３５４", "136-20 Roosevelt Ave，Flushing，NY 11354", "136\u201120 Roosevelt Ave, Flushing, NY 11354"],
    a => { const r = parseAddress(a, "Flushing, NY"); return (r?.street === "136-20 Roosevelt Ave" && r.zip === "11354") || `${a}: ${JSON.stringify(r)}`; });
}
// Caterers (bug hunt 2026-12-10, LESSONS ""Caterer in Austin, TX" started no account"): a caterer, a catering company
// or a servicio de banquetes started no account or got no food permit, a catering company went on the forms as a
// full-service restaurant and a caterer as a store with no NAICS code, and Florida's and Austin's caterer boxes stayed
// empty.
{
  const WORDS = ["Caterer", "Caterers", "Catering company", "Catering business", "Catering service", "Wedding caterer", "Event catering", "Corporate catering",
    "Taco catering", "BBQ catering", "Kosher caterer", "Halal catering", "Servicio de catering", "Banquetes", "Banquetes y eventos", "Servicio de banquetes",
    "Bufê para festas", "Serviço de bufê", "Traiteur", "Partyservice", "Cateringservice", "케이터링", "출장뷔페", "仕出し", "ケータリング"];
  const ZH = ["外烩公司", "外燴公司", "宴会承办公司", "到会服务公司", "酒席承办公司", "上门宴席公司"];
  const CITIES: [string, string][] = [["Austin, TX", "奥斯汀"], ["Houston, TX", "休斯顿"], ["Brooklyn, NY", "纽约"], ["Los Angeles, CA", "洛杉矶"], ["Chicago, IL", "芝加哥"],
    ["Miami, FL", "迈阿密"], ["Seattle, WA", "西雅图"], ["Denver, CO", ""], ["Boston, MA", "波士顿"], ["Phoenix, AZ", ""]];
  const lines = [...WORDS.flatMap(w => CITIES.map(([c]) => `${w} in ${c}`)), ...ZH.flatMap(w => CITIES.filter(([, z]) => z).map(([, z]) => `在${z}开一家${w}`))];
  const ids = (l: string) => { const s = readStart(l)!; return previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id); };
  // a food step: one a restaurant in the same city gets and a clothing store doesn't
  const FOOD = new Map<string, Set<string>>();
  const foodIn = (where: string) => { if (!FOOD.has(where)) { const shop = new Set(ids(`Clothing store in ${where}`));
    FOOD.set(where, new Set(ids(`Restaurant in ${where}`).filter(i => !shop.has(i)))); } return FOOD.get(where)!; };
  forEvery("caterers: a caterer, a catering company or a party service, in any of 10 cities and English, Spanish, Portuguese, French, German, Korean, Japanese or Chinese, starts an account and gets the city's food steps",
    lines, l => { const s = readStart(l); if (!s) return `${l}: no account`; const food = foodIn(s.where);
      return ids(l).some(i => food.has(i)) || `${l}: no food step`; });
  forEvery("caterers: the SS-4 and the state's forms call a caterer food service with NAICS 722320 (caterers), never a full-service restaurant or a store",
    lines, l => { const s = readStart(l); if (!s) return `${l}: no account`; const k = kindOf(s.what);
      return (k.key === "caterer" && k.naics?.[0] === "722320" && k.irs === "Accommodation & food service" && k.food) || `${l}: ${k.key} ${k.irs} ${k.naics?.[0] ?? ""}`; });
  forEvery("caterers: what a caterer buys, rents or uses (supplies, equipment, vans, software, staff, a consultant), a banquet hall or salón de banquetes that may only rent the room, a party rental and a Caterpillar dealer are no caterer and get no food step",
    ["Catering supplies store in Austin, TX", "Catering equipment rental in Austin, TX", "Catering van rental in Austin, TX", "Catering software company in Austin, TX",
      "Catering staffing agency in Austin, TX", "Catering consultant in Austin, TX", "Caterpillar equipment dealer in Austin, TX", "Salón de banquetes en Houston, TX",
      "Banquet hall in Houston, TX", "Traiteur equipment supplier in Brooklyn, NY", "Party service rentals in Austin, TX"],
    l => { const s = readStart(l); if (!s) return true; const k = kindOf(s.what).key, food = foodIn(s.where), got = ids(l).filter(i => food.has(i));
      return (k !== "caterer" && !got.length) || `${l}: ${k} ${got.join(" ")}`; });
  // the form's own box for a caterer: Florida's food service license type (DBPR HR-7035, line 1) and the service type on
  // Austin's Food Enterprise Plan Review
  const box = (w: string, c: string, id: string, field: string) => prefill(previewPlan(w, c, undefined, { entity: "Sunrise Foods LLC", today: "2026-12-10" }).apps,
    { what: w, where: c, legal: "Sunrise Foods LLC", owner: "Ana Lopez", today: "2026-12-10" }).apps.find(a => a.official === id)?.fields.find(f => f.id === field)?.value;
  forEvery("caterers: Florida's food service license and plan review say Caterer, and Austin's plan review service type says Caterer, for a caterer",
    [["Caterer", "Miami, FL", "fl-dbpr", "license_type"], ["Catering company", "Miami, FL", "fl-dbpr-plan", "license_type"], ["Wedding caterer", "Miami, FL", "fl-dbpr", "license_type"],
      ["Caterer", "Austin, TX", "aus-food-plan-review", "service_type"], ["Catering company", "Austin, TX", "aus-food-plan-review", "service_type"]] as const,
    ([w, c, id, field]) => { const got = box(w, c, id, field); return got === "Caterer" || `${w} @ ${c}: ${id} ${field} "${got ?? ""}"`; });
  forEvery("caterers: a restaurant, a taquería, a pizzeria, a café, a bakery or a food truck that also caters keeps its own kind",
    [["Restaurant and catering", "restaurant"], ["Catering and restaurant", "restaurant"], ["Restaurante y banquetes", "restaurant"], ["Taquería y catering", "restaurant"],
      ["Pizzeria with catering", "restaurant"], ["餐厅和外烩", "restaurant"], ["Café and catering", "coffee"], ["Bakery and catering", "bakery"],
      ["Food truck catering", "mobile"]] as const, ([w, want]) => { const k = kindOf(w).key; return k === want || `${w}: ${k}`; });
}
// Markets, mezcal bars and brewing gear (bug hunt 2026-12-10, LESSONS ""Mercado mexicano" in Los Angeles got no food
// permit"): a mercado, a mercadinho or a market named for its country in Chinese (韩国市场, 亚洲市场) got no food permit or
// started no account, a mezcalería, tequilería or pulquería started no account, and a brewery equipment supplier, a
// brewery tour company or a pub crawl got a restaurant's food licence or the state's alcohol permit.
{
  const MARKET = ["Mercado mexicano", "Mercado latino", "Mercado hispano", "Mercado salvadoreño", "Mercado guatemalteco", "Mercado La Esperanza", "Mercadito latino",
    "Mercado y carnicería", "Mercado de frutas y verduras", "Mercadinho brasileiro", "Mercado brasileiro"];
  const ZH = ["韩国市场", "亚洲市场", "墨西哥市场", "华人超级市场", "越南市场", "泰国市场", "印度市场", "菲律宾市场", "日本市场", "清真市场", "拉丁市场", "东方市场",
    "韓國市場", "亞洲市場"];
  const MEAT_FISH: [string, string][] = [["Mercado de carnes", "meat"], ["Mercadito de carne", "meat"], ["Mercado de mariscos", "fish"], ["Mercado de pescados", "fish"],
    ["Mercadinho de peixes", "fish"]];
  const POUR = ["Mezcalería", "Mezcaleria", "Tequilería", "Tequileria", "Pulquería", "Pulqueria"];
  const GEAR = ["Brewery equipment supplier", "Brewery equipment company", "Brewing equipment manufacturer", "Winery equipment supplier", "Winemaking equipment store",
    "Distillery equipment company", "Distilling equipment manufacturer", "Brewery packaging company", "Beer labels company", "Wine packaging company",
    "Brewery tours company", "Brewery tours", "Winery tours", "Wine tours company", "Distillery tours", "Pub crawl company", "Bar crawl tours", "Beer tours company"];
  const CITIES: [string, string][] = [["Austin, TX", "奥斯汀"], ["Houston, TX", "休斯顿"], ["Brooklyn, NY", "纽约"], ["Los Angeles, CA", "洛杉矶"], ["Chicago, IL", "芝加哥"],
    ["Miami, FL", "迈阿密"], ["Seattle, WA", "西雅图"], ["Denver, CO", ""], ["Boston, MA", "波士顿"], ["Phoenix, AZ", ""]];
  const at = (ws: string[], word: string) => ws.flatMap(w => CITIES.map(([c]) => `${w} ${word} ${c}`));
  const zh = ZH.flatMap(w => CITIES.filter(([, z]) => z).map(([, z]) => `在${z}开一家${w}`));
  const ids = (l: string) => { const s = readStart(l)!; return previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id); };
  // a food step: one a restaurant or a grocery store in the same city gets and a clothing store doesn't (a grocery in New
  // York City gets the state's Article 28 licence, a restaurant the city's food service permit)
  const FOOD = new Map<string, Set<string>>();
  const foodIn = (where: string) => { if (!FOOD.has(where)) { const shop = new Set(ids(`Clothing store in ${where}`));
    FOOD.set(where, new Set([...ids(`Restaurant in ${where}`), ...ids(`Grocery store in ${where}`)].filter(i => !shop.has(i)))); } return FOOD.get(where)!; };
  forEvery("markets: a mercado or mercadinho in Spanish or Portuguese, or a market named for its country or people in Chinese, in any of 10 cities, starts an account, is a grocery on the SS-4 and gets the city's food steps",
    [...at(MARKET, "en"), ...zh], l => { const s = readStart(l); if (!s) return `${l}: no account`; const k = kindOf(s.what).key, food = foodIn(s.where);
      return (k === "grocery" && ids(l).some(i => food.has(i))) || `${l}: ${k} ${ids(l).filter(i => food.has(i)).join(" ")}`; });
  forEvery("markets: a mercado de carnes is a butcher and a mercado de mariscos, de pescados or de peixes a fishmonger, with the city's food steps",
    MEAT_FISH.flatMap(([w, k]) => at([w], "en").map(l => [l, k] as const)), ([l, want]) => { const s = readStart(l); if (!s) return `${l}: no account`;
      const k = kindOf(s.what).key, food = foodIn(s.where); return (k === want && ids(l).some(i => food.has(i))) || `${l}: ${k}`; });
  forEvery("markets: a mezcalería, a tequilería or a pulquería, with its accent or without, starts an account, pours alcohol and is a bar with the city's food steps",
    at(POUR, "en"), l => { const s = readStart(l); if (!s) return `${l}: no account`; const k = kindOf(s.what).key, food = foodIn(s.where);
      return (k === "bar" && sellsAlcohol(s.what) && ids(l).some(i => food.has(i))) || `${l}: ${k} ${sellsAlcohol(s.what)}`; });
  forEvery("markets: a business that sells a brewery's, winery's or distillery's equipment, packaging or labels, or runs tours of them or a pub or bar crawl, gets no food step and pours no alcohol",
    at(GEAR, "in"), l => { const s = readStart(l); if (!s) return `${l}: no account`; const food = foodIn(s.where), got = ids(l).filter(i => food.has(i));
      return (!got.length && !sellsAlcohol(s.what)) || `${l}: ${got.join(" ")} ${sellsAlcohol(s.what) ? "alcohol" : ""}`; });
  forEvery("markets: a flea, stock, job, property or digital market, a study or analysis of a market (in Spanish, Portuguese, Chinese or Japanese), and Mercado Libre are no grocery and get no food step",
    ["Mercado de pulgas en Houston, TX", "Mercado de valores firm in Miami, FL", "Estudio de mercado en Miami, FL", "Agencia de investigación de mercado en Miami, FL",
      "Mercado Libre seller in Miami, FL", "Mercado financiero firm in Miami, FL", "Consultoria de mercado imobiliário em Newark, NJ", "Mercado digital agency in Miami, FL",
      "Pesquisa de mercado empresa em Newark, NJ", "Análisis de mercado en Houston, TX", "Mercado de trabajo agencia en Houston, TX", "在纽约开一家中国市场营销公司",
      "在纽约开一家韩国市场调查公司", "在纽约开一家中国市场咨询公司", "在纽约开一家日本市场分析公司", "在纽约开一家跳蚤市场", "在纽约开一家人才市场"],
    l => { const s = readStart(l); if (!s) return true; const k = kindOf(s.what).key, food = foodIn(s.where), got = ids(l).filter(i => food.has(i));
      return (k !== "grocery" && !got.length) || `${l}: ${k} ${got.join(" ")}`; });
  forEvery("markets: a brewery, a brewpub, a winery, a distillery with a tasting room, a brewery that gives tours and a taquería beside a mercado still pour or serve as before",
    ["Brewery with tours in Denver, CO", "Brewpub in the Brewery District, Columbus, OH", "Distillery and tasting room in Austin, TX", "Mercado mexicano y taquería en Los Angeles, CA",
      "Brewery and taproom in Austin, TX"], l => { const s = readStart(l); if (!s) return `${l}: no account`; const food = foodIn(s.where);
      return ids(l).some(i => food.has(i)) || `${l}: no food step`; });
}
// Meal prep (bug hunt 2026-12-10, LESSONS ""Meal prep company in Austin, TX" got no food permit"): a business that
// cooks meals ahead to sell or deliver got no food permit, food manager or plan review, went on the SS-4 as a retail
// store, and "Prepared meals delivery", "Comidas preparadas", 备餐公司 or 도시락 가게 started no account.
{
  const EN = ["Meal prep company", "Meal prep service", "Meal prep business", "Meal prep kitchen", "Healthy meal prep", "Keto meal prep", "Meal prep delivery",
    "Meal delivery service", "Prepared meals delivery", "Healthy meals delivery", "Fresh meals service", "Vegan meal delivery", "Senior meals service", "Meals on Wheels",
    "Ready-to-eat meals company", "Home-cooked meals delivery", "Meal kit company", "Meal kit delivery", "Comidas preparadas", "Servicio de comidas a domicilio",
    "Viandas saludables", "Marmitas fitness", "Refeições prontas", "Portage de repas", "Essen auf Rädern", "Pasti pronti a domicilio", "宅配弁当", "配食サービス",
    "도시락 가게", "밀키트 가게"];
  const ZH = ["备餐公司", "健康餐店", "减脂餐外卖", "营养餐配送", "盒饭店", "月子餐公司"];
  const CITIES: [string, string][] = [["Austin, TX", "奥斯汀"], ["Houston, TX", "休斯顿"], ["Brooklyn, NY", "纽约"], ["Los Angeles, CA", "洛杉矶"], ["Chicago, IL", "芝加哥"],
    ["Miami, FL", "迈阿密"], ["Seattle, WA", "西雅图"], ["Denver, CO", ""], ["Boston, MA", "波士顿"], ["Phoenix, AZ", ""]];
  const lines = [...EN.flatMap(w => CITIES.map(([c]) => `${w} in ${c}`)), ...ZH.flatMap(w => CITIES.filter(([, z]) => z).map(([, z]) => `在${z}开一家${w}`))];
  const ids = (l: string) => { const s = readStart(l)!; return previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id); };
  // a food step: one a restaurant in the same city gets and a clothing store doesn't
  const FOOD = new Map<string, Set<string>>();
  const foodIn = (where: string) => { if (!FOOD.has(where)) { const shop = new Set(ids(`Clothing store in ${where}`));
    FOOD.set(where, new Set(ids(`Restaurant in ${where}`).filter(i => !shop.has(i)))); } return FOOD.get(where)!; };
  forEvery("meal prep: a business that cooks meals ahead to sell or deliver, or packs meal kits, in any of 10 cities and English, Spanish, Portuguese, French, German, Italian, Chinese, Japanese or Korean, starts an account and gets the city's food steps",
    lines, l => { const s = readStart(l); if (!s) return `${l}: no account`; const food = foodIn(s.where);
      return ids(l).some(i => food.has(i)) || `${l}: no food step`; });
  forEvery("meal prep: the SS-4 calls a meal prep business food service with no NAICS code, and a meal kit business a retailer, never a full-service restaurant or a store with no food",
    lines, l => { const s = readStart(l); if (!s) return `${l}: no account`; const k = kindOf(s.what), kit = /\bkits?\b|밀키트/i.test(l);
      return (k.key === (kit ? "mealkit" : "mealprep") && k.irs === (kit ? "Retail" : "Accommodation & food service") && !k.naics && k.food) || `${l}: ${k.key} ${k.irs} ${k.naics?.[0] ?? ""}`; });
  forEvery("meal prep: what a meal business buys or sells that is no meal (containers, packaging, software, an app, a coach, a meal plan, a driver), bone meal, cornmeal and a meal replacement shake are no meal service",
    ["Meal prep containers store in Austin, TX", "Meal planning app in Austin, TX", "Meal delivery app in Austin, TX", "Meal prep coaching in Austin, TX",
      "Dietitian meal planning in Austin, TX", "Bone meal fertilizer company in Austin, TX", "Meal replacement shake store in Austin, TX", "Meal delivery driver in Austin, TX",
      "Marmitas industriales en Houston, TX", "도시락통 가게 in Los Angeles, CA", "Meal kit packaging supplier in Austin, TX", "Meal prep software company in Austin, TX",
      "Cornmeal mill in Austin, TX"], l => { const s = readStart(l); if (!s) return true; const k = kindOf(s.what).key, food = foodIn(s.where), got = ids(l).filter(i => food.has(i));
      return (k !== "mealprep" && k !== "mealkit" && !got.length) || `${l}: ${k} ${got.join(" ")}`; });
}
// Makers of alcohol (bug hunt 2026-12-10, LESSONS ""Distillery in Brooklyn, NY" got no alcohol step at all"): a
// distillery or a winery got no alcohol step, a brewery only a store's dealer registration (in Texas a bar's permit, in
// New York a restaurant's wine licence and a community board notice), a kombucha or root beer brewery a liquor licence,
// a maker's SS-4 said Retail, and "Craft spirits producer" or "Microcervecería" started no account.
{
  const MAKERS: [string, "brewer" | "winery" | "dsp" | "producer"][] = [["Brewery", "brewer"], ["Microbrewery", "brewer"], ["Nanobrewery", "brewer"],
    ["Craft brewery", "brewer"], ["Brewing company", "brewer"], ["Sake brewery", "brewer"], ["Brewpub", "brewer"], ["Microcervecería", "brewer"],
    ["Cervecería artesanal", "brewer"], ["Brauerei", "brewer"], ["Birrificio", "brewer"], ["Winery", "winery"], ["Urban winery", "winery"], ["Cidery", "winery"],
    ["Meadery", "winery"], ["Hard cider company", "winery"], ["Weingut", "winery"], ["Distillery", "dsp"], ["Craft distillery", "dsp"], ["Distilling company", "dsp"],
    ["Craft spirits producer", "dsp"], ["Destilería", "dsp"], ["Liquor producer", "producer"]];
  const ZH_MAKERS: [string, "brewer" | "winery" | "dsp" | "producer"][] = [["啤酒厂", "brewer"], ["啤酒廠", "brewer"], ["精酿啤酒厂", "brewer"], ["精釀啤酒廠", "brewer"],
    ["清酒厂", "brewer"], ["葡萄酒厂", "winery"], ["葡萄酒庄", "winery"], ["酒庄", "winery"], ["酒莊", "winery"], ["苹果酒厂", "winery"], ["白酒厂", "dsp"],
    ["威士忌酒厂", "dsp"], ["蒸馏酒厂", "dsp"], ["蒸餾酒廠", "dsp"], ["酿酒厂", "producer"], ["釀酒廠", "producer"], ["黄酒厂", "producer"], ["米酒厂", "producer"]];
  const CITIES: [string, string, string][] = [["Denver, CO", "", ""], ["Austin, TX", "奥斯汀", "奧斯汀"], ["Brooklyn, NY", "纽约", "紐約"], ["Los Angeles, CA", "洛杉矶", "洛杉磯"],
    ["San Francisco, CA", "旧金山", "舊金山"], ["Seattle, WA", "西雅图", "西雅圖"], ["Atlanta, GA", "亚特兰大", "亞特蘭大"], ["Philadelphia, PA", "费城", "費城"],
    ["Miami, FL", "迈阿密", "邁阿密"], ["Boston, MA", "波士顿", "波士頓"]];
  const lines: [string, string][] = [...MAKERS.flatMap(([w, k]) => CITIES.map(([c]) => [`${w} in ${c}`, k] as [string, string])),
    ...ZH_MAKERS.flatMap(([w, k]) => CITIES.filter(([, z]) => z).map(([, z, t]) => (/[廠莊釀餾]/.test(w) ? [`在${t}開一家${w}`, k] : [`在${z}开一家${w}`, k]) as [string, string]))];
  const LEFT = new Set([...MAKERS_LEFT_OUT].map(i => "pv-" + i)), POURS_AT = /sla|abc|tabc|lcb|plcb|abt|ut-alcohol|ga-alcohol|ma-alcohol|ttb|cb-notice|liquor|alcohol/;
  const plan = (s: { what: string; where: string }) => previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps;
  forEvery("makers of alcohol: a brewery (sake too), a winery (cider and mead too) or a distillery, in any of 10 cities and English, Spanish, German, Italian or Chinese, gets TTB's approval for what it makes, never a bar's, restaurant's or store's licence or the dealer registration its approval already makes",
    lines, ([l, k]) => { const s = readStart(l); if (!s) return `${l}: no account`;
      const ids = plan(s).map(a => a.id), want = k === "producer" ? "pv-g-ttb-producer" : `pv-ttb-${k}`, left = ids.filter(i => LEFT.has(i));
      return (ids.includes(want) && !left.length) || `${l}: ${ids.includes(want) ? "" : `no ${want} `}${left.join(" ")}`; });
  forEvery("makers of alcohol: the state's step is a maker's licence (\"alcohol manufacturer's license\"), even beside a city's permit to sell (Los Angeles) or the state's training for pourers (California's RBS)",
    lines, ([l]) => { const s = readStart(l); if (!s) return `${l}: no account`;
      const g = plan(s).find(a => a.id === "pv-g-alcohol"); return (!!g && /manufacturer's license/.test(g.name.en) && /酒类生产执照/.test(g.name.zh)) || `${l}: ${g ? g.name.en : "no state row"}`; });
  forEvery("makers of alcohol: the SS-4 says Manufacturing with the maker's own NAICS code (312120 breweries, 312130 wineries with cider and mead, 312140 distilleries; none where the words don't say which), unless the words name a bar, taproom, tasting room or restaurant",
    [["Brewery", "312120"], ["Microbrewery", "312120"], ["Sake brewery", "312120"], ["Brauerei", "312120"], ["啤酒厂", "312120"], ["精釀啤酒廠", "312120"], ["Winery", "312130"],
      ["Cidery", "312130"], ["Meadery", "312130"], ["葡萄酒庄", "312130"], ["Distillery", "312140"], ["Craft distillery", "312140"], ["白酒厂", "312140"], ["酿酒厂", ""],
      ["Brewery and distillery", ""], ["Liquor producer", ""], ["Brewpub", "bar"], ["Brewery and taproom", "bar"], ["Winery and tasting room", "bar"],
      ["Distillery and cocktail bar", "bar"], ["Brewery with a restaurant", "restaurant"], ["精酿酒吧", "bar"]] as const, ([w, want]) => {
      const k = kindOf(w); return (/^\d*$/.test(want) ? k.irs === "Manufacturing" && (k.naics?.[0] ?? "") === want : k.key === want) || `${w}: ${k.key} ${k.irs} ${k.naics?.[0] ?? ""}`; });
  forEvery("makers of alcohol: a brew or a still that makes no alcohol, or a business that serves makers or is named for a district of them, pours nothing and needs nothing from TTB",
    ["Kombucha brewery in Austin, TX", "Root beer brewery in Austin, TX", "Coffee brewing company in Denver, CO", "Non-alcoholic brewery in Denver, CO", "Lavender distillery in Seattle, WA",
      "Essential oil distillery in Austin, TX", "Brewery equipment supplier in Denver, CO", "Brewery law firm in Denver, CO", "Winery consulting in Napa, CA",
      "Brewery District apartments in Columbus, OH", "Brewing supply store in Denver, CO", "Home brewing supply store in Austin, TX", "Vineyard in Napa, CA",
      "在纽约开一家酱油酿造厂", "在纽约开一家醋厂"], l => { const s = readStart(l); if (!s) return true;
      const ids = plan(s).map(a => a.id).filter(i => POURS_AT.test(i)); return !ids.length || `${l}: ${ids.join(" ")}`; });
  forEvery("makers of alcohol: a bar, a restaurant that pours, a liquor store and a 精酿酒吧 keep the seller's licence and the dealer registration",
    [["Wine bar in Austin, TX", "pv-tx-tabc"], ["Restaurant serving beer and wine in Brooklyn, NY", "pv-ny-sla-rw"], ["Wine bar in Los Angeles, CA", "pv-ca-abc"],
      ["Liquor store in Austin, TX", "pv-ttb-dealer"], ["在纽约开一家精酿酒吧", "pv-ny-sla-rw"], ["Craft beer bar in Seattle, WA", "pv-wa-lcb"]] as const, ([l, want]) => {
      const s = readStart(l); if (!s) return `${l}: no account`; const ids = plan(s).map(a => a.id);
      return (ids.includes(want) && ids.includes("pv-ttb-dealer") && !ids.some(i => /ttb-(?:brewer|winery|dsp)|ttb-producer/.test(i))) || `${l}: ${ids.filter(i => POURS_AT.test(i)).join(" ")}`; });
  // "seen on or after the day it was first read", not that day alone: on 2026-12-11 curl reached ttb.gov, the re-read
  // moved the three days forward as it should, and a property that pinned 2026-12-10 failed on a healthier log
  forEvery("makers of alcohol: each TTB approval quotes TTB's own page, in the proof checks as seen on 2026-12-10 or since",
    ["ttb-brewer", "ttb-winery", "ttb-dsp"], id => { const f = formById(id); const p = f?.proof;
      return (!!p && f!.agency.en.includes("TTB") && f!.fee === 0 && (proofSeen(p.read, p.quote) ?? "") >= "2026-12-10") || `${id}: ${p ? p.read : "no proof"}`; });
}
// Chinese dishes (bug hunt 2026-12-10, LESSONS ""在纽约开一家宵夜店" got a liquor licence"): a shop named for a dish
// (小笼包店, 肉夹馍店, 日料店, 牛排馆, 蛋挞店) got no food permit, a dish alone (开一家牛肉面, 开一家自助餐) started no
// account, a 宵夜店 was a nightclub with a liquor licence, a 酸菜鱼店 or 烤鱼店 a fish market, a 菜市场 a store with no
// food licence and a 上海菜市场 a restaurant.
{
  const DISHES: [string, string][] = [["小笼包店", "小籠包店"], ["汤包店", "湯包店"], ["生煎包店", "生煎包店"], ["肉夹馍店", "肉夾饃店"], ["驴肉火烧店", "驢肉火燒店"],
    ["手抓饼店", "手抓餅店"], ["油条豆浆店", "油條豆漿店"], ["夜宵店", "夜宵店"], ["宵夜店", "宵夜店"], ["胡辣汤店", "胡辣湯店"], ["关东煮店", "關東煮店"],
    ["寿喜烧店", "壽喜燒店"], ["天妇罗店", "天婦羅店"], ["刺身店", "刺身店"], ["章鱼烧店", "章魚燒店"], ["铁板烧", "鐵板燒"], ["日料店", "日料店"],
    ["韩料店", "韓料店"], ["部队锅店", "部隊鍋店"], ["石锅拌饭店", "石鍋拌飯店"], ["牛肉面店", "牛肉麵店"], ["重庆小面店", "重慶小麵店"], ["云南米线店", "雲南米線店"],
    ["螺蛳粉店", "螺螄粉店"], ["卤肉饭店", "滷肉飯店"], ["鲁肉饭", "魯肉飯"], ["煲仔饭店", "煲仔飯店"], ["黄焖鸡米饭", "黃燜雞米飯"], ["钵钵鸡店", "缽缽雞店"],
    ["咸酥鸡店", "鹹酥雞店"], ["烧鹅店", "燒鵝店"], ["叉烧店", "叉燒店"], ["烧卖店", "燒賣店"], ["冒菜店", "冒菜店"], ["羊肉串店", "羊肉串店"], ["小龙虾店", "小龍蝦店"],
    ["酸菜鱼店", "酸菜魚店"], ["烤鱼店", "烤魚店"], ["臭豆腐店", "臭豆腐店"], ["蚵仔煎店", "蚵仔煎店"], ["私房菜店", "私房菜店"], ["斋菜馆", "齋菜館"], ["素食店", "素食店"],
    ["农家乐", "農家樂"], ["自助餐", "自助餐"], ["韩餐店", "韓餐店"], ["墨西哥卷饼店", "墨西哥捲餅店"], ["塔可店", "塔可店"], ["咖喱店", "咖哩店"], ["牛排馆", "牛排館"],
    ["外卖店", "外賣店"], ["早茶店", "早茶店"], ["茶点店", "茶點店"], ["蛋挞店", "蛋撻店"], ["菠萝包店", "菠蘿包店"], ["西点店", "西點店"], ["糕点店", "糕點店"],
    ["和果子店", "和果子店"], ["鸡蛋仔店", "雞蛋仔店"], ["豆腐花店", "豆腐花店"], ["双皮奶店", "雙皮奶店"], ["龟苓膏店", "龜苓膏店"], ["水果捞店", "水果撈店"],
    ["冰粉店", "冰粉店"], ["甜点店", "甜點店"], ["酸奶店", "優格店"], ["鲜榨果汁店", "鮮榨果汁店"], ["芋圆店", "芋圓店"]];
  const CITY: [string, string, string][] = [["纽约", "紐約", "New York, NY"], ["洛杉矶", "洛杉磯", "Los Angeles, CA"], ["旧金山", "舊金山", "San Francisco, CA"]];
  const FOOD_STEP = /food|health|fse|fpc|dohmh|sfdph|-ehs-/i, POUR_STEP = /sla|abc|ttb|cb-notice|liquor|alcohol/i;
  const ids = (s: { what: string; where: string }) => previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const food = (s: { what: string; where: string }) => ids(s).some(i => FOOD_STEP.test(i));
  forEvery("Chinese dishes: a shop named for a dish starts an account there with the city's food steps, in either script (小笼包店, 肉夹馍店, 日料店, 牛排馆, 蛋挞店)",
    DISHES.flatMap(([s, t]) => CITY.flatMap(([cs, ct, p]) => [[`在${cs}开一家${s}`, p], [`在${ct}開一家${t}`, p]] as const)), ([l, p]) => {
      const s = readStart(l); return !s ? `${l}: no account` : s.where !== p ? `${l}: ${s.where}` : s.what !== l.replace(/^在.+?[开開]一家/, "") ? `${l}: named ${s.what}`
        : food(s) || `${l}: no food steps`; });
  forEvery("Chinese dishes: a dish alone starts an account as its shop does (开一家牛肉面, 开一家自助餐, 開一家魯肉飯)",
    ["牛肉面", "牛肉麵", "自助餐", "鲁肉饭", "魯肉飯", "小笼包", "小籠包", "肉夹馍", "日料", "韩餐", "泰餐", "私房菜", "农家乐", "農家樂", "铁板烧", "鐵板燒", "酸菜鱼",
      "麻辣小龙虾", "螺蛳粉", "宵夜", "早茶", "茶点", "鸡蛋仔", "西点", "果茶"], w => { const s = readStart(`在纽约开一家${w}`);
      return (!!s && s.where === "New York, NY" && s.what === w && food(s)) || `${w}: ${s ? `${s.what}${food(s) ? "" : ", no food steps"}` : "no account"}`; });
  forEvery("Chinese dishes: the SS-4's kind is what the shop serves, the same in both scripts (蛋挞 a bakery, 鸡蛋仔 a dessert, 早茶 and 酸菜鱼 a restaurant)",
    [["小笼包店", "restaurant"], ["小籠包店", "restaurant"], ["酸菜鱼店", "restaurant"], ["酸菜魚店", "restaurant"], ["烤鱼店", "restaurant"], ["宵夜店", "restaurant"],
      ["早茶店", "restaurant"], ["茶点店", "restaurant"], ["茶點店", "restaurant"], ["牛排馆", "restaurant"], ["私房菜店", "restaurant"], ["外卖店", "restaurant"],
      ["蛋挞店", "bakery"], ["蛋撻店", "bakery"], ["西点店", "bakery"], ["菠萝包店", "bakery"], ["和果子店", "bakery"], ["鸡蛋仔店", "dessert"], ["雞蛋仔店", "dessert"],
      ["酸奶店", "dessert"], ["果汁店", "dessert"], ["冰粉店", "dessert"], ["甜点店", "dessert"], ["果茶店", "tea"], ["奶茶店", "tea"], ["茶馆", "tea"], ["鱼店", "fish"],
      ["海鲜店", "fish"]] as const, ([w, k]) => kindOf(w).key === k || `${w}: ${kindOf(w).key}`);
  forEvery("Chinese dishes: a 宵夜店 serves food late and pours nothing (no liquor licence, no community board notice); a 夜店 and a 通宵夜店 still pour",
    [["宵夜店", false], ["夜宵店", false], ["宵夜烧烤店", false], ["夜店", true], ["通宵夜店", true], ["酒吧", true]] as const, ([w, pours]) => {
      const s = readStart(`在纽约开一家${w}`); if (!s) return `${w}: no account`;
      const p = ids(s).some(i => POUR_STEP.test(i)); return (p === pours && food(s)) || `${w}: ${p ? "pours" : "pours nothing"}${food(s) ? "" : ", no food steps"}`; });
  forEvery("Chinese dishes: a shop for a dish's tools is a shop with no food steps (豆浆机, 章鱼烧机, 烤鱼炉, 铁板烧设备, 砂锅批发, 蛋挞模具, 牛排刀, 菜刀)",
    ["豆浆机店", "豆漿機店", "果汁机专卖店", "酸奶机店", "章鱼烧机店", "鸡蛋仔机批发店", "铁板烧设备公司", "关东煮机店", "烤鱼炉店", "烤串机店", "砂锅批发店", "烤鸡炉店",
      "蛋挞模具店", "牛排刀专卖店", "菜刀店", "外卖配送公司", "小面积服装店", "做鱼生意的公司", "家私店"], w => {
      const s = readStart(`在纽约开一家${w}`); if (!s) return `${w}: no account`;
      const k = kindOf(s.what); return (k.irs === "Retail" && !food(s)) || `${w}: ${k.key}/${k.irs}${food(s) ? ", food steps" : ""}`; });
  forEvery("Chinese dishes: a wet market (菜市场, 农贸市场) is a grocery with the state's food store licence, never a restaurant, whatever cuisine it names",
    [["菜市场", "纽约"], ["菜市場", "紐約"], ["上海菜市场", "纽约"], ["川菜市场", "纽约"], ["农贸市场", "纽约"], ["菜市场", "洛杉矶"]] as const, ([w, c]) => {
      const s = readStart(`在${c}开一家${w}`.replace(/^在紐約开/, "在紐約開")); if (!s) return `${w}: no account`;
      const i = ids(s), k = kindOf(s.what); return (k.key === "grocery" && !i.some(x => /fse|fpc/.test(x)) && i.some(x => /agm-28a|health/.test(x))) || `${w}: ${k.key} ${i.join(" ")}`; });
  forEvery("Chinese dishes: the sample's license map reads a country before a dish as the cuisine, mapped for the business's own city (印度咖喱店, 韩国部队锅店)",
    ["印度咖喱店", "韩国部队锅店", "韓國部隊鍋店", "日本刺身店", "台湾卤肉饭店", "日本关东煮店"], b => {
      const m = __plansForRecording.plan({ text: `梳理${b}需要的全部执照` }, { lang: "zh", current: SAMPLE }).reply?.matches;
      return (m?.where === "San Jose, CA" && m?.what === b) || `${b}: ${m?.where} | ${m?.what}`; });
}
// The sample's place-first read (bug hunt 2026-12-10, LESSONS ""梳理日本拉面店需要的全部执照" was a 面店 in a town named
// 拉""): a request to map licenses for a place written before the business took the business's first character for a
// town's name (台湾奶茶店 was a 茶店 in 奶, 英国酒吧 a 吧 in 酒), a country before what it serves was the place, not the
// cuisine (泰国餐厅 was a 厅 in a town named 餐 in Thailand), and a Chinese request with no place said "San Jose, CA的".
{
  const said = (q: string) => { const r = __plansForRecording.plan({ text: q }, { lang: "zh", current: SAMPLE }).reply;
    return { m: r?.matches, zh: (r?.text ?? []).map(t => t.zh).join(" ") }; };
  forEvery("sample map: a place written before the business takes none of its characters (台湾奶茶店 is a 奶茶店 in Taiwan, 英国酒吧 a 酒吧 in the UK)",
    [["台湾奶茶店", "TW", "Taiwan, Taiwan", "奶茶店"], ["臺灣奶茶店", "TW", "Taiwan, Taiwan", "奶茶店"], ["英国酒吧", "GB", "United Kingdom, United Kingdom", "酒吧"],
      ["法国面包店", "FR", "France, France", "面包店"], ["加拿大奶茶店", "CA", "Canada, Canada", "奶茶店"], ["日本美甲店", "JP", "Japan, Japan", "美甲店"],
      ["泰国奶茶店", "TH", "Thailand, Thailand", "奶茶店"], ["泰国华欣奶茶店", "TH", "Thailand, Thailand", "华欣奶茶店"],
      ["韩国首尔烤肉店", "KR", "Seoul, South Korea", "烤肉店"], ["东京拉面店", "JP", "Tokyo, Japan", "拉面店"], ["巴黎面包店", "FR", "Paris, France", "面包店"]] as const,
    ([b, c, w, what]) => { const { m } = said(`梳理${b}需要的全部执照`);
      return (m?.country === c && m?.where === w && m?.what === what) || `${b}: ${m?.country} ${m?.where} | ${m?.what}`; });
  forEvery("sample map: a country alone before what it serves names the cuisine and is mapped for the business's own city; a city-state is the city",
    [["泰国餐厅", "San Jose, CA"], ["日本料理店", "San Jose, CA"], ["韩国烤肉店", "San Jose, CA"], ["越南河粉店", "San Jose, CA"], ["墨西哥餐馆", "San Jose, CA"],
      ["意大利餐厅", "San Jose, CA"], ["日本拉面店", "San Jose, CA"], ["日本拉麵店", "San Jose, CA"], ["新加坡餐厅", "Singapore, Singapore", "餐厅"],
      ["香港茶餐厅", "Hong Kong, Hong Kong SAR", "茶餐厅"], ["澳門奶茶店", "Macau, Macau SAR", "奶茶店"]] as [string, string, string?][],
    ([b, w, what]) => { const { m } = said(`梳理${b}需要的全部执照`); return (m?.where === w && m?.what === (what ?? b)) || `${b}: ${m?.where} | ${m?.what}`; });
  forEvery("sample map: a Chinese request with no place names the business's own city in Chinese (加州圣何塞的奶茶店, never San Jose, CA的)",
    ["梳理奶茶店需要的全部执照", "梳理泰国餐厅需要的全部执照", "列出餐厅需要的全部许可"], q => {
      const { zh } = said(q); return (zh.includes("加州圣何塞的") && !/San Jose|, CA/.test(zh)) || `${q}: ${zh.slice(0, 60)}`; });
}
// Chinese food words (bug hunt 2026-12-10, LESSONS ""在纽约开一家粤菜酒家" started no account"): a Cantonese 酒家, a 茶楼,
// a 大排档, a 车仔面 or 盐酥鸡 stand and a 饭堂 started no account; a 烧味, 便当, 凉皮, 煎饼, 牛杂, 豆花 or 鸡排 shop got no
// food permit; and a 火鍋店, 餃子館 or 酒樓 written in Traditional went on the SS-4 as Retail.
{
  const FOODS: [string, string][] = [["酒家", "酒家"], ["粤菜酒家", "粵菜酒家"], ["海鲜酒家", "海鮮酒家"], ["茶楼", "茶樓"], ["大排档", "大排檔"],
    ["车仔面", "車仔麵"], ["云吞面店", "雲吞麵店"], ["盐酥鸡", "鹽酥雞"], ["饭堂", "飯堂"], ["烧味店", "燒味店"], ["便当店", "便當店"],
    ["凉皮店", "涼皮店"], ["煎饼摊", "煎餅攤"], ["牛杂店", "牛雜店"], ["豆花店", "豆花店"], ["鸡排店", "雞排店"], ["火锅店", "火鍋店"],
    ["麻辣烫", "麻辣燙"], ["饺子馆", "餃子館"], ["卤味店", "滷味店"], ["酒楼", "酒樓"], ["烤肉店", "烤肉店"], ["糖水铺", "糖水鋪"],
    ["点心店", "點心店"], ["包子铺", "包子鋪"], ["馄饨面店", "餛飩麵店"], ["面店", "麵店"], ["冰室", "冰室"]];
  const CITY: [string, string, string][] = [["纽约", "紐約", "New York, NY"], ["洛杉矶", "洛杉磯", "Los Angeles, CA"], ["旧金山", "舊金山", "San Francisco, CA"]];
  const FOOD_STEP = /food|health|fse|fpc|dohmh|sfdph|-ehs-/i;
  const food = (s: { what: string; where: string }) => previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.some(a => FOOD_STEP.test(a.id));
  forEvery("Chinese food words: a place named by what it serves starts an account there and gets the city's food steps, in either script (酒家, 茶楼, 便当, 鸡排, 车仔面)",
    FOODS.flatMap(([s, t]) => CITY.flatMap(([cs, ct, p]) => [[`在${cs}开一家${s}`, p], [`在${ct}開一家${t}`, p]] as const)), ([l, p]) => {
      const s = readStart(l); return !s ? `${l}: no account` : s.where !== p ? `${l}: ${s.where}` : food(s) || `${l}: no food steps`; });
  forEvery("Chinese food words: the SS-4's kind is a restaurant or a dessert shop, the same in Traditional as in Simplified (火鍋店, 餃子館, 酒樓 are no Retail)",
    FOODS, ([s, t]) => { const a = kindOf(s), b = kindOf(t); return (a.irs !== "Retail" && a.key === b.key) || `${s}: ${a.key}/${a.irs}, ${t}: ${b.key}/${b.irs}`; });
  forEvery("Chinese food words: a 茶楼 is a dim sum restaurant and 豆花 or 糖水 a dessert shop; a milk tea shop, a tea house and a tea leaf shop are as before",
    [["茶楼", "restaurant"], ["茶樓", "restaurant"], ["早茶餐厅", "restaurant"], ["茶餐厅", "restaurant"], ["奶茶店", "tea"], ["茶馆", "tea"], ["茶館", "tea"],
      ["豆花店", "dessert"], ["糖水铺", "dessert"], ["糖水鋪", "dessert"], ["茶叶店", "specialtyfood"], ["喫茶店", "coffee"]] as const,
    ([w, k]) => kindOf(w).key === k || `${w}: ${kindOf(w).key}`);
  forEvery("Chinese food words: a shop for a food's tools or boxes is a shop with no food steps (便当盒, 烧烤架, 烤肉炉, 包子机, 煎饼锅, 餐具)",
    ["便当盒批发店", "便當盒批發店", "烤肉架专卖店", "烧烤架店", "燒烤架店", "烧烤用品店", "烤肉炉店", "烤肉爐店", "包子机销售公司", "包子機銷售公司",
      "煎饼锅店", "豆花机店", "点心盒包装公司", "点心架店", "餐具店", "烤鸭炉店"], w => {
      const s = readStart(`在纽约开一家${w}`); if (!s) return `${w}: no account`;
      const k = kindOf(s.what); return (k.irs === "Retail" && !food(s)) || `${w}: ${k.key}/${k.irs}${food(s) ? ", food steps" : ""}`; });
  forEvery("Chinese food words: food named beside a box or a machine is still food (便当机场店 is at an airport, 烤肉夹馍, 盒饭, 点心盒外卖)",
    ["便当机场店", "烤肉夹馍店", "盒饭店", "快餐盒饭店", "点心盒外卖", "便当店和便当盒店", "包子店和咖啡店"], w => {
      const s = readStart(`在纽约开一家${w}`); if (!s) return `${w}: no account`;
      const k = kindOf(s.what); return (k.irs !== "Retail" && food(s)) || `${w}: ${k.key}/${k.irs}${food(s) ? "" : ", no food steps"}`; });
}
// Places abroad written in Traditional Chinese (bug hunt 2026-12-10, LESSONS ""在多倫多開設奶茶店" started no account"):
// a place abroad was read in Simplified only, so 299 of the 625 Chinese names of places abroad, written in Traditional
// (多倫多, 溫哥華, 臺北, 倫敦, 廣州), started no account; Taiwan's own names (雪梨, 杜拜, 蒙特婁) started none in either
// script; 在肯亞開設奶茶店 was in a city named 肯亞, and 在沙特阿拉伯开设奶茶店 started no account.
{
  const HAN = /[㐀-鿿]/, names = new Set<string>();
  for (const x of WORLD_CITIES) if (x.country !== "US") for (const n of [x.zh, ...x.aliases]) if (n && HAN.test(n)) names.add(n);
  for (const x of TOWNS_ABROAD) for (const n of x.names) if (HAN.test(n)) names.add(n);
  for (const k of Object.values(ABROAD_CITIES)) for (const n of Object.keys(k)) if (HAN.test(n)) names.add(n);
  for (const c of allCountries()) for (const n of (c.zh ?? "").split("|")) if (n && HAN.test(n)) names.add(n);
  const zs = [...names].sort().map(p => `在${p}开设奶茶店`);
  const run = spawnSync("node", ["--input-type=module", "-e", `const {toHant}=await import(${JSON.stringify(pathToFileURL("scripts/hant.mjs").href)});console.log(JSON.stringify(${JSON.stringify(zs)}.map(toHant)))`], { encoding: "utf8", maxBuffer: 1 << 24 });
  const zt: string[] = run.status === 0 ? JSON.parse(run.stdout) : [];
  const said = (l: string) => { const s = readStart(l); return s ? `${s.where} | ${simp(s.what)}` : "no account"; };
  forEvery("abroad in Traditional: every place abroad the registry names in Chinese starts the same account written in Traditional (在多倫多開設奶茶店 is Toronto, as 在多伦多开设奶茶店 is)",
    zs.map((l, i) => [l, zt[i]] as const).filter(([l, t]) => t !== l), ([l, t]) => t === undefined ? `the converter did not run: ${run.stderr.slice(0, 120)}`
      : said(l) === said(t) || `${l}: ${said(l)} / ${t}: ${said(t)}`);
  const TWN: [string, string][] = [["雪梨", "Sydney, Australia"], ["澳洲雪梨", "Sydney, Australia"], ["布里斯本", "Brisbane, Australia"], ["阿得雷德", "Adelaide, Australia"],
    ["坎培拉", "Canberra, Australia"], ["杜拜", "Dubai, United Arab Emirates"], ["阿布達比", "Abu Dhabi, United Arab Emirates"], ["利雅德", "Riyadh, Saudi Arabia"],
    ["巴塞隆納", "Barcelona, Spain"], ["伊斯坦堡", "Istanbul, Türkiye"], ["約翰尼斯堡", "Johannesburg, South Africa"], ["奈洛比", "Nairobi, Kenya"], ["拉哥斯", "Lagos, Nigeria"],
    ["墨西哥市", "Mexico City, Mexico"], ["蒙特婁", "Montréal, Canada"], ["加拿大蒙特婁", "Montréal, Canada"], ["卡加利", "Calgary, Canada"], ["愛德蒙頓", "Edmonton, Canada"],
    ["宿霧", "Cebu, Philippines"], ["清奈", "Chennai, India"], ["喀拉蚩", "Karachi, Pakistan"], ["可倫坡", "Colombo, Sri Lanka"], ["伯明罕", "Birmingham, United Kingdom"],
    ["杜林", "Turin, Italy"], ["星加坡", "Singapore, Singapore"], ["多倫多", "Toronto, Canada"], ["臺北", "Taipei, Taiwan"], ["倫敦", "London, United Kingdom"]];
  forEvery("abroad in Traditional: a place abroad by the name Taiwan or Hong Kong gives it is that place, in either script (在雪梨開設奶茶店 is Sydney, 在杜拜开设奶茶店 Dubai, 在墨西哥市開設奶茶店 Mexico City)",
    TWN.flatMap(([n, p]) => [[`在${n}開設奶茶店`, p], [`在${n}开设奶茶店`, p]] as const), ([l, p]) => { const s = readStart(l); return (!!s && s.where === p && s.what === "奶茶店") || `${l}: ${s ? s.where + " | " + s.what : "no account"}`; });
  forEvery("abroad in Traditional: a country by the name Taiwan gives it is the country, not a city named after it (在肯亞開設奶茶店 is Kenya; 在沙特阿拉伯开设奶茶店 starts there)", [
    ["肯亞", "Kenya"], ["奈及利亞", "Nigeria"], ["卡達", "Qatar"], ["義大利", "Italy"], ["沙烏地阿拉伯", "Saudi Arabia"], ["沙烏地", "Saudi Arabia"], ["沙特阿拉伯", "Saudi Arabia"],
    ["阿拉伯聯合大公國", "United Arab Emirates"], ["紐西蘭", "New Zealand"], ["多明尼加", "Dominican Republic"], ["史瓦濟蘭", "Eswatini"], ["聖文森", "Saint Vincent and the Grenadines"]]
    .flatMap(([n, c]) => [[`在${n}開設奶茶店`, c], [`在${n}开设奶茶店`, c]] as const), ([l, c]) => { const s = readStart(l); return (!!s && s.where === `${c}, ${c}` && s.what === "奶茶店") || `${l}: ${s ? s.where + " | " + s.what : "no account"}`; });
  forEvery("abroad in Traditional: the place fold and Taiwan's names change no business and move no US line (冰糖雪梨店 starts nothing, 在洛杉矶开冰糖雪梨店 stays in Los Angeles, 長壽麵館 keeps its 長)", [
    ["在洛杉矶开冰糖雪梨店", "Los Angeles, CA | 冰糖雪梨店"], ["在洛杉磯開冰糖雪梨店", "Los Angeles, CA | 冰糖雪梨店"], ["在纽约开雪梨糖水铺", "New York, NY | 雪梨糖水铺"],
    ["冰糖雪梨店", "no account"], ["在法拉盛开桃园餐厅", "Flushing, NY | 桃园餐厅"], ["在紐約開桃園餐廳", "New York, NY | 桃園餐廳"], ["在休斯顿开杜林咖啡", "Houston, TX | 杜林咖啡"],
    ["在纽约开长寿面馆", "New York, NY | 长寿面馆"], ["在法拉盛開長壽麵館", "Flushing, NY | 長壽麵館"], ["在紐約開銀器店", "New York, NY | 銀器店"], ["在洛杉磯開時裝店", "Los Angeles, CA | 時裝店"],
    ["在纽约开云吞面店", "New York, NY | 云吞面店"], ["在法拉盛開黃記燒臘", "Flushing, NY | 黃記燒臘"], ["在迈阿密开多明尼加理发店", "Miami, FL | 多明尼加理发店"],
    ["在洛杉矶开墨西哥餐厅", "Los Angeles, CA | 墨西哥餐厅"], ["在多倫多開香港茶餐廳", "Toronto, Canada | 香港茶餐廳"]],
    ([l, w]) => { const s = readStart(l), got = s ? `${s.where} | ${s.what}` : "no account"; return got === w || `${l}: ${got}`; });
  forEvery("abroad in Traditional: a character Japanese writes too folds only inside a place, never in the fold that reads a whole line (時, 長, 銀, 愛)",
    [..."時長銀愛陽錦漢貴無錫義陸衛幾韓湯貝熱剛緬"], ch => (simp(ch) === ch && simpPlace(ch) !== ch) || `${ch}: the line's fold makes it ${simp(ch)}, the place's ${simpPlace(ch)}`);
}
// US cities written in Traditional Chinese (bug hunt 2026-12-10, LESSONS ""在洛杉磯開設奶茶店" started no account"): the
// cities a Chinese line names were read in Simplified only, so 26 of 32 written in Traditional (洛杉磯, 紐約, 休士頓, 舊金山)
// started no account, 1,392 of 1,680 Traditional twins of Simplified lines; and 新西兰奥克兰 was Oakland, 智利圣地亚哥 San Diego.
{
  const TC: [string, string][] = [["洛杉磯", "Los Angeles, CA"], ["紐約", "New York, NY"], ["休斯頓", "Houston, TX"], ["休士頓", "Houston, TX"], ["舊金山", "San Francisco, CA"],
    ["三藩市", "San Francisco, CA"], ["聖荷西", "San Jose, CA"], ["聖何塞", "San Jose, CA"], ["聖地牙哥", "San Diego, CA"], ["聖地亞哥", "San Diego, CA"], ["爾灣", "Irvine, CA"],
    ["西雅圖", "Seattle, WA"], ["波士頓", "Boston, MA"], ["鳳凰城", "Phoenix, AZ"], ["拉斯維加斯", "Las Vegas, NV"], ["費城", "Philadelphia, PA"], ["亞特蘭大", "Atlanta, GA"],
    ["邁阿密", "Miami, FL"], ["波特蘭", "Portland, OR"], ["達拉斯", "Dallas, TX"], ["奧斯汀", "Austin, TX"], ["聖安東尼奧", "San Antonio, TX"], ["奧克蘭", "Oakland, CA"],
    ["聖蓋博", "San Gabriel, CA"], ["庫比蒂諾", "Cupertino, CA"], ["佛利蒙", "Fremont, CA"], ["布魯克林", "Brooklyn, NY"], ["曼哈頓", "Manhattan, NY"], ["皇后區", "Queens, NY"],
    ["紐約法拉盛", "Flushing, NY"], ["芝加哥", "Chicago, IL"], ["丹佛", "Denver, CO"]];
  forEvery("Traditional cities: a US city written in Traditional starts an account there, with Taiwan's names too (在洛杉磯開設奶茶店, 休士頓奶茶店, 在聖地牙哥開一家餐廳)",
    TC.flatMap(([c, p]) => ["在{c}開設奶茶店", "{c}奶茶店", "我想在{c}開一間咖啡店"].map(v => [v.replace("{c}", c), p] as const)), ([l, p]) => {
      const s = readStart(l); return (!!s && s.where === p) || `${l}: ${s ? s.where : "no account"}`; });
  const TW: Record<string, string> = { 矶: "磯", 约: "約", 顿: "頓", 纽: "紐", 图: "圖", 圣: "聖", 迈: "邁", 达: "達", 尔: "爾", 凤: "鳳", 兰: "蘭", 亚: "亞", 奥: "奧",
    旧: "舊", 区: "區", 费: "費", 维: "維", 开: "開", 设: "設", 罗: "羅", 烧: "燒", 腊: "臘", 会: "會", 计: "計", 师: "師", 务: "務", 鲁: "魯", 库: "庫", 盖: "蓋" };
  const tw = (x: string) => [...x].map(c => TW[c] ?? c).join("");
  forEvery("Traditional cities: a line in Traditional starts the same account with the same plan as its Simplified twin (在洛杉磯開設燒臘店 has 在洛杉矶开设烧腊店's food steps)",
    ["洛杉矶", "纽约", "休斯顿", "旧金山", "圣地亚哥", "西雅图", "波士顿", "亚特兰大", "迈阿密", "拉斯维加斯", "奥克兰", "布鲁克林", "纽约法拉盛", "美国加州洛杉矶", "德州休斯顿"]
      .flatMap(c => ["奶茶店", "烧腊店", "会计师事务所"].map(b => `在${c}开设${b}`)), zs => {
      const row = (l: string) => { const s = readStart(l); return s ? `${s.where} | ${previewPlan(s.what, s.where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(" ")}` : "no account"; };
      const a = row(zs), b = row(tw(zs)); return (a !== "no account" && a === b) || `${zs}: ${a.slice(0, 60)} / ${tw(zs)}: ${b.slice(0, 60)}`; });
  forEvery("Traditional cities: the state or country before a city is no part of the business's name, in either script and Taiwan's names (在麻州波士頓開餐廳 is 餐廳)", [
    ["在美國加州洛杉磯開奶茶店", "奶茶店"], ["在麻州波士頓開餐廳", "餐廳"], ["在麻州波士顿开餐厅", "餐厅"], ["在伊利諾州芝加哥開餐廳", "餐廳"], ["在伊利诺州芝加哥开餐厅", "餐厅"],
    ["在喬治亞州亞特蘭大開奶茶店", "奶茶店"], ["在乔治亚州亚特兰大开奶茶店", "奶茶店"], ["在奧勒岡州波特蘭開咖啡店", "咖啡店"], ["在奥勒冈州波特兰开咖啡店", "咖啡店"],
    ["在德州休士頓開餐廳", "餐廳"], ["在紐約州紐約開奶茶店", "奶茶店"], ["在華盛頓州西雅圖開咖啡店", "咖啡店"], ["在佛州邁阿密開餐廳", "餐廳"], ["在美國紐約開奶茶店", "奶茶店"]],
    ([l, w]) => { const s = readStart(l); return (!!s && s.what === w) || `${l}: ${s ? s.what : "no account"}`; });
  forEvery("Traditional cities: a country written before a city's name two countries share is that country's city, and the name alone stays the US city (新西兰奥克兰奶茶店 is Auckland)", [
    ["新西兰奥克兰奶茶店", "Auckland, New Zealand"], ["紐西蘭奧克蘭奶茶店", "Auckland, New Zealand"], ["在新西兰奥克兰开奶茶店", "Auckland, New Zealand"],
    ["在紐西蘭奧克蘭開奶茶店", "Auckland, New Zealand"], ["在纽西兰奥克兰开奶茶店", "Auckland, New Zealand"], ["智利圣地亚哥餐厅", "Santiago, Chile"],
    ["在智利圣地亚哥开餐厅", "Santiago, Chile"], ["智利聖地亞哥餐廳", "Santiago, Chile"], ["奥克兰奶茶店", "Oakland, CA"], ["奧克蘭奶茶店", "Oakland, CA"],
    ["加州奥克兰奶茶店", "Oakland, CA"], ["美国加州奥克兰奶茶店", "Oakland, CA"], ["在圣地亚哥开餐厅", "San Diego, CA"], ["加州圣地亚哥餐厅", "San Diego, CA"]],
    ([l, p]) => { const s = readStart(l); return (!!s && s.where === p) || `${l}: ${s ? s.where : "no account"}`; });
  forEvery("Traditional cities: a country before a US city's name that is no city there leaves the line where it was (日本洛杉矶拉面店 is not in Japan)",
    ["日本洛杉矶拉面店", "泰国纽约餐厅", "韩国洛杉矶炸鸡店", "法国巴黎面包店在洛杉矶"], l => { const s = readStart(l); return !s || /, (CA|NY)$/.test(s.where) || `${l}: ${s.where}`; });
}
// Services the state licenses, the second hunt (2026-12-10, LESSONS ""Tax preparer in Austin, TX" started no
// account"): a tax preparer, a bail bond agency, an auctioneer, a real estate appraiser, a land surveyor, an optician,
// a hearing aid dispenser, a notary, a well driller, a septic service, an elevator and a fire protection contractor
// got nothing for the trade, 15 of 33 ways to name them started no account, and 25 went on the EIN form as Retail,
// as did a pool, a tree or a yard service (an optician or a hearing aid store is rightly Retail).
{
  const LIC2: [string, string, string][] = [["Tax preparation", "taxPreparer", "Other: Tax preparation services"], ["Tax preparer", "taxPreparer", "Other: Tax preparation services"],
    ["Tax preparation service", "taxPreparer", "Other: Tax preparation services"], ["Income tax service", "taxPreparer", "Other: Tax preparation services"], ["Bail bonds", "bailBonds", "Other: Bail bonds"],
    ["Bail bond agency", "bailBonds", "Other: Bail bonds"], ["Bail bondsman", "bailBonds", "Other: Bail bonds"], ["Auctioneer", "auctioneer", "Other: Auction services"],
    ["Auction company", "auctioneer", "Other: Auction services"], ["Estate auctions", "auctioneer", "Other: Auction services"], ["Real estate appraisal", "appraiser", "Real estate"],
    ["Appraisal company", "appraiser", "Real estate"], ["Home appraiser", "appraiser", "Real estate"], ["Land surveying", "surveyor", "Other: Surveying services"],
    ["Land surveyor", "surveyor", "Other: Surveying services"], ["Surveying company", "surveyor", "Other: Surveying services"], ["Optician", "optician", "Retail"], ["Optical shop", "optician", "Retail"],
    ["Eyeglass store", "optician", "Retail"], ["Hearing aid store", "hearingAid", "Retail"], ["Hearing aid center", "hearingAid", "Retail"], ["Notary public", "notary", "Other: Notary services"],
    ["Mobile notary", "notary", "Other: Notary services"], ["Loan signing agent", "notary", "Other: Notary services"], ["Water well drilling", "wellDriller", "Construction"],
    ["Well driller", "wellDriller", "Construction"], ["Septic service", "septic", "Other: Septic services"], ["Septic tank pumping", "septic", "Other: Septic services"],
    ["Elevator repair", "elevator", "Construction"], ["Elevator company", "elevator", "Construction"], ["Fire sprinkler installation", "fireProtection", "Construction"],
    ["Fire protection company", "fireProtection", "Other: Fire protection services"], ["Fire extinguisher service", "fireProtection", "Other: Fire protection services"]];
  const AT = ["Austin, TX", "Brooklyn, NY", "Los Angeles, CA"];
  forEvery("licensed services 2: a tax preparer, a notary or a land surveyor starts an account, and its plan names who licenses the trade in the state (Tax preparer, Bail bonds, Notary public)",
    LIC2.flatMap(([w, k]) => AT.map(p => [w, k, p] as const)), ([w, k, p]) => {
      const s = readStart(`${w} in ${p}`); if (!s) return `${w} in ${p}: no account`;
      const ids = previewPlan(s.what, p, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
      return (tradesOf(w).join(",") === k && ids.some(i => i.endsWith(`trade-${k}`))) || `${w} in ${p}: trades ${tradesOf(w).join(",") || "none"}; ${ids.join(" ")}`; });
  forEvery("licensed services 2: on the SS-4 each is its trade, on the line the IRS gives it (an appraiser Real estate, a well driller Construction, an optician Retail)", LIC2,
    ([w, k, irs]) => { const x = kindOf(w); return (x.key === k && x.irs === irs) || `${w}: ${x.key}, ${x.irs}`; });
  forEvery("licensed services 2: what such a trade sells, uses or serves, and other appraisals, surveys and auctions, is not the trade (Jewelry appraisal, Market survey company, Online auction store)", [
    "Sales tax software", "Property tax consulting", "Tax attorney", "Tax relief company", "Payroll tax services", "Tax-free shop", "Bailey's Bakery", "Online auction store", "Car auction",
    "Auction software", "Auto auction", "Jewelry appraisal", "Art appraiser", "Antique appraisal", "Car appraisal", "Business valuation", "Insurance appraiser", "Market survey company",
    "Customer survey software", "Online surveys", "Quantity surveyor", "Marine surveyor", "Survey equipment store", "Optical fiber installation", "Optical illusion art", "Optical drive repair",
    "Hearing aid batteries", "Hearing protection store", "Notary stamp shop", "Notary supplies", "Oil well drilling", "Gas well services", "Well drilling equipment", "Wellness center",
    "Septic tank additives", "Septic treatment products", "Elevator pitch coaching", "Elevator music", "Fire extinguisher store", "Fire safety training", "Fireplace store", "Fire pit store",
    "Tax preparation software", "Fire department", "Lawn sprinkler installation", "Irrigation sprinkler repair"], w => { const t = tradesOf(w); return !t.length || `${w}: ${t.join(",")}`; });
  forEvery("licensed services 2: abroad none of them gets a US-style trade row (Notary public in London, Land surveyor in Toronto)", ["Tax preparer", "Bail bonds", "Auctioneer", "Home appraiser",
    "Land surveyor", "Optician", "Hearing aid store", "Notary public", "Well driller", "Septic service", "Elevator repair", "Fire sprinkler installation"].flatMap(w =>
    ["Toronto, ON, Canada", "London, UK", "Sydney, Australia"].map(p => [w, p] as const)), ([w, p]) =>
      !previewPlan(w, p, undefined, { today: "2026-12-10" }).apps.some(a => a.id.includes("trade-")) || `${w} in ${p}: a trade row`);
  forEvery("licensed services 2: named in Chinese, Simplified or Traditional, each is that trade (报税公司, 報稅公司, 眼鏡店, 化糞池公司)", [["在纽约开报税公司", "taxPreparer"],
    ["在纽约開設報稅公司", "taxPreparer"], ["在洛杉矶开保释担保公司", "bailBonds"], ["在洛杉矶開設保釋擔保公司", "bailBonds"], ["在休斯顿开拍卖行", "auctioneer"], ["在纽约开眼镜店", "optician"],
    ["在纽约開設眼鏡店", "optician"], ["在洛杉矶开助听器店", "hearingAid"], ["在洛杉矶開設助聽器店", "hearingAid"], ["在纽约开公证服务公司", "notary"], ["在休斯顿开电梯维修公司", "elevator"],
    ["在纽约开消防工程公司", "fireProtection"], ["在休斯顿开化粪池清理公司", "septic"], ["在休斯顿開設化糞池公司", "septic"], ["在休斯顿开打井公司", "wellDriller"],
    ["在洛杉矶开房产评估公司", "appraiser"], ["在洛杉矶開設房產評估公司", "appraiser"], ["在休斯顿开测绘公司", "surveyor"], ["在休斯顿開設測繪公司", "surveyor"]], ([line, k]) => {
      const s = readStart(line); return (!!s && tradesOf(s.what).join(",") === k) || `${line}: ${s ? `${s.what}, trades ${tradesOf(s.what).join(",") || "none"}` : "no account"}`; });
  forEvery("licensed services 2: yard, pool and tree work is a service on the SS-4, not a store, and what it buys stays a store (Landscaping, Pool cleaning, Tree service; Pool supply store)", [
    ["Landscaping", "Other: Landscaping services"], ["Lawn care", "Other: Landscaping services"], ["Pool cleaning", "Other: Pool services"], ["Pool service", "Other: Pool services"],
    ["Tree service", "Other: Tree services"], ["Arborist", "Other: Tree services"], ["Pool supply store", "Retail"], ["Pool table store", "Retail"], ["Lawn mower shop", "Retail"]],
    ([w, irs]) => kindOf(w).irs === irs || `${w}: ${kindOf(w).key}, ${kindOf(w).irs}`);
}

// Services the state licenses (bug hunt 2026-12-10, LESSONS ""Pest control in Austin, TX" got no pest control
// licence"): of 60 licensed services in Austin, Los Angeles and Brooklyn, a pest control firm, a locksmith, an alarm
// installer, a property manager, a home inspector, an insurance agency, a lender, a collection agency, a driving
// school, a tow company, a mold or asbestos remover and an ambulance service got nothing for the trade, and went on the
// EIN form as Retail.
{
  const LIC: [string, string][] = [["Pest control", "pestControl"], ["Exterminator", "pestControl"], ["Termite control", "pestControl"], ["Mosquito control", "pestControl"],
    ["Locksmith", "locksmith"], ["Locksmithing", "locksmith"], ["Lock and key service", "locksmith"], ["Alarm company", "alarm"], ["Security system installation", "alarm"],
    ["Fire alarm installation", "alarm"], ["Property management", "propertyManager"], ["Property management company", "propertyManager"], ["Vacation rental management", "propertyManager"],
    ["Home inspection", "homeInspector"], ["Home inspector", "homeInspector"], ["Insurance agency", "insurance"], ["Insurance agent", "insurance"], ["Insurance brokerage", "insurance"],
    ["Mortgage broker", "lending"], ["Mortgage company", "lending"], ["Payday loans", "lending"], ["Title loans", "lending"], ["Debt collection agency", "collection"],
    ["Collection agency", "collection"], ["Driving school", "drivingSchool"], ["Truck driving school", "drivingSchool"], ["Towing service", "towing"], ["Tow truck company", "towing"],
    ["Mold remediation", "mold"], ["Mold inspection", "mold"], ["Asbestos abatement", "abatement"], ["Lead paint removal", "abatement"], ["Ambulance service", "ambulance"]];
  const AT = ["Austin, TX", "Brooklyn, NY", "Los Angeles, CA"];
  forEvery("licensed services: a service the state licenses starts an account, and its plan names who licenses the trade there (Pest control, Locksmith, Property management, Mortgage broker)",
    LIC.flatMap(([w, k]) => AT.map(p => [w, k, p] as const)), ([w, k, p]) => {
      const s = readStart(`${w} in ${p}`); if (!s) return `${w} in ${p}: no account`;
      const ids = previewPlan(s.what, p, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
      return (tradesOf(w).join(",") === k && ids.some(i => i.endsWith(`trade-${k}`))) || `${w} in ${p}: trades ${tradesOf(w).join(",") || "none"}; ${ids.join(" ")}`; });
  forEvery("licensed services: on the forms a licensed service is its trade, not a retail store (Pest control is Other: Pest control services on the SS-4)", LIC,
    ([w, k]) => { const x = kindOf(w); return (x.key === k && x.irs !== "Retail") || `${w}: ${x.key}, ${x.irs}`; });
  forEvery("licensed services: a truck driving school sells commercial driver training on the forms, and a school for cars driving lessons (Truck driving school, CDL school, Driving school)",
    [["Truck driving school", "Commercial driver training"], ["CDL school", "Commercial driver training"], ["Driving school", "Driving lessons"], ["Driver education", "Driving lessons"],
      ["Truckee driving school", "Driving lessons"]], ([w, sells]) => kindOf(w).sells === sells || `${w}: ${kindOf(w).key}, ${kindOf(w).sells}`);
  forEvery("licensed services: what a trade buys, uses, sells or makes, or another collection, is not the trade (Pest control products store, Waste collection services, Property management software)", [
    "Pest control products store", "Locksmith tools", "Waste collection services", "Garbage collection agency", "Data collection services", "Coin collection shop", "Property management software",
    "Home inspection software", "Mortgage leads", "Ambulance billing", "Security camera store", "Alarm clock shop", "Tow truck parts", "Mold making supplies", "Driving simulator games",
    "Insurance claims adjuster", "Lawn mower shop", "Mould injection factory"], w => { const t = tradesOf(w); return !t.length || `${w}: ${t.join(",")}`; });
  forEvery("licensed services: a trade few countries license gets no row abroad, and one most do gets the regulator (Locksmith in Toronto none, Insurance agency in Toronto one)", [
    ["Locksmith", false], ["Towing service", false], ["Mold remediation", false], ["Home inspection", false], ["Property management", false], ["Collection agency", false], ["Alarm company", false],
    ["Insurance agency", true], ["Mortgage broker", true], ["Pest control", true], ["Driving school", true], ["Ambulance service", true]].flatMap(([w, row]) =>
    ["Toronto, ON, Canada", "London, UK", "Sydney, Australia"].map(p => [w as string, row as boolean, p] as const)), ([w, row, p]) => {
      const has = previewPlan(w, p, undefined, { today: "2026-12-10" }).apps.some(a => a.id.includes("trade-"));
      return has === row || `${w} in ${p}: ${has ? "a trade row" : "no trade row"}`; });
  forEvery("licensed services: a brokerage that also manages property holds one licence, the broker's", ["Real estate brokerage and property management", "Real estate agency and property management"],
    w => tradesOf(w).join(",") === "realEstate" || `${w}: ${tradesOf(w).join(",")}`);
  forEvery("licensed services: a licensed service named in Chinese is that trade (除虫公司, 开锁公司, 物业管理公司, 驾校)", [["在纽约开一家除虫公司", "pestControl"], ["在洛杉矶开开锁公司", "locksmith"],
    ["在休斯顿成立物业管理公司", "propertyManager"], ["在纽约开保险代理公司", "insurance"], ["在洛杉矶开贷款公司", "lending"], ["在纽约开驾校", "drivingSchool"], ["在休斯顿开拖车公司", "towing"],
    ["在洛杉矶开救护车服务公司", "ambulance"], ["在纽约開設除蟲公司", "pestControl"]], ([line, k]) => {
      const s = readStart(line); return (!!s && tradesOf(s.what).join(",") === k) || `${line}: ${s ? `${s.what}, trades ${tradesOf(s.what).join(",") || "none"}` : "no account"}`; });
}

// Services named by what they do (bug hunt 2026-12-10, LESSONS ""Pest control in Austin, TX" started no account"): of
// 144 common small businesses, 75 started none: a service said as the work it does (Dog walking, Pressure washing,
// Graphic design, Candle making, Property management) and not as a firm, a shop or a service.
{
  const SAID = ["Mobile bartending", "Dog walking", "Pet sitting", "Event planning", "Pressure washing", "Lawn mowing", "Snow plowing", "Tree trimming", "Junk removal",
    "Home staging", "Interior painting", "House painting", "Personal training", "Yoga instruction", "Music lessons", "Piano lessons", "Babysitting", "Nannying", "Meal prep",
    "Meal prepping", "Personal chef", "Videography", "Mobile DJ", "Test prep", "Resume writing", "Copywriting", "Graphic design", "Web design", "App development",
    "Software development", "IT support", "Tailoring", "Embroidery", "Sign making", "Candle making", "Soap making", "Jewelry making", "Woodworking", "Locksmithing",
    "Electrical work", "Drywall", "Concrete work", "Fencing", "Deck building", "Pest control", "Mold remediation", "Bookkeeping", "Tax preparation", "Virtual assistant",
    "Social media management", "Digital marketing", "SEO consulting", "Makeup artistry", "Dog training", "Horse boarding", "Beekeeping", "Farming", "Cottage food",
    "Vending machines", "Airbnb hosting", "Property management", "Dropshipping", "eBay reselling",
    // and ones the bug hunt didn't try, to keep the fix from fitting its list
    "Wedding planning", "Power washing", "Snow removal", "Swim lessons", "Grant writing", "Interior design", "Furniture restoration", "Asbestos abatement",
    "Termite control", "Masonry work", "Nail artist", "House sitting", "Ghostwriting", "Metalworking", "Vending routes"];
  const AT = ["Austin, TX", "Brooklyn, NY", "Los Angeles, CA"];
  forEvery("service words: a service named by what it does starts an account there, named as it was said (Pest control, Dog walking, Bookkeeping)",
    SAID.flatMap(k => AT.map(p => [k, p] as const)),
    ([k, p]) => { const s = readStart(`${k} in ${p}`); return (!!s && s.what === k && s.where === p) || `${k} in ${p}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(" ");
  forEvery("service words: a service said as its work gets the steps it gets said as a business (Pest control and Pest control business)",
    SAID.flatMap(k => AT.map(p => [k, p] as const)),
    ([k, p]) => { const s = readStart(`${k} in ${p}`); if (!s) return `${k} in ${p}: no account`; const a = ids(s.what, p), b = ids(`${k} business`, p); return a === b || `${k}: ${a} / ${b}`; });
  forEvery("service words: an activity, a skill, a job or a search is no business (Weight training, Time management, Team building, Executive chef)",
    ["Weather", "Jobs", "Traffic", "Parking", "Hiking", "Fishing", "Remote work", "Volunteer work", "Hard work", "Time management", "Anger management", "Weight training",
      "Potty training", "Family planning", "Hand washing", "Life lessons", "Executive chef", "Creative writing", "Child development", "Decision making", "Team building",
      "Muscle building", "Snowboarding", "Disaster preparation", "Customer support", "Child support", "Marketing", "Training", "Painting", "Management", "Consulting",
      "Building", "Development", "A building", "Looking for dog walking", "Where is the best pest control"].map(k => `${k} in Austin, TX`).concat(["Pet sitting near me"]),
    t => { const s = readStart(t); return !s || `${t}: ${s.what} in ${s.where}`; });
  forEvery("service words: a trade said as its work gets the trade's steps (Electrical work as an Electrician, Concrete work as a Concrete contractor, Drywall)",
    [["Electrical work", "Electrician"], ["Concrete work", "Concrete contractor"], ["Drywall", "Drywall contractor"], ["Deck building", "Home builder"], ["Masonry work", "General contractor"],
      ["Plumbing work", "Plumber"], ["Tile work", "General contractor"], ["Drywall supply", "Building supply store"]].flatMap(([a, b]) => AT.map(p => [a, b, p] as const)),
    ([a, b, p]) => { const w = readStart(`${a} in ${p}`)?.what ?? a, x = ids(w, p), y = ids(b, p); return x === y || `${a} in ${p}: ${x} / ${b}: ${y}`; });
  forEvery("service words: a name that begins with a brand written in lower case keeps it (eBay reselling, iPhone repair), and others begin with a capital",
    [["eBay reselling in Austin, TX", "eBay reselling"], ["iPhone repair in Austin, TX", "iPhone repair"], ["an iPad repair store in Brooklyn, NY", "iPad repair store"],
      ["eBike shop in Los Angeles, CA", "eBike shop"], ["bakery in Austin, TX", "Bakery"], ["pest control in Austin, TX", "Pest control"]] as const,
    ([t, k]) => readStart(t)?.what === k || `${t}: ${readStart(t)?.what ?? "no account"}`);
}

// Founding verbs and legal forms (bug hunt 2026-12-10, LESSONS "在纽约注册公司 was named 注册公司, and "Consulting LLC in
// Austin, TX" started no account"): 成立, 注册, 设立 and 创建 weren't read as opening a business, so the verb stayed in its
// name (成立一家奶茶店) or no account started (在多伦多设立贸易公司); a name ending in its legal form (LLC, Inc., Corp,
// PLLC) started none, and once one did, "Smith Law PLLC" got the sales tax permit a law firm doesn't and "Bright Dental
// PC" no clinic step.
{
  const AT: [string, string][] = [["纽约", "New York"], ["洛杉矶", "Los Angeles"], ["休斯顿", "Houston"], ["多伦多", "Toronto"]];
  const KIND = ["奶茶店", "公司", "贸易公司", "咨询公司", "餐厅", "律师事务所", "有限责任公司", "物流公司"];
  forEvery("founding verbs: 成立, 注册, 註冊, 设立, 設立, 创建 and 創建 open a business there, and its name leaves the verb out",
    AT.flatMap(([c, en]) => KIND.flatMap(k => ["成立", "注册", "註冊", "设立", "設立", "创建", "創建"].flatMap(v =>
      [`在${c}${v}${k}`, `我想在${c}${v}一家${k}`, `我在${c}${v}了一家${k}`].map(t => [t, k, en] as const)))),
    ([t, k, en]) => { const s = readStart(t); return (!!s && s.what === k && s.where.startsWith(en)) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
  forEvery("founding verbs: 注册 before a licence stays in the name, and 注册 of a mark, a nurse or an address opens nothing (注册会计师事务所, 注册商标)",
    [["在纽约开一家注册会计师事务所", "注册会计师事务所"], ["在纽约开注册会计师事务所", "注册会计师事务所"], ["在纽约开一家注册建筑师事务所", "注册建筑师事务所"],
      ["在纽约注册商标", null], ["注册商标", null], ["在纽约注册护士", null], ["在纽约注册营养师", null], ["注册地址在纽约", null], ["在纽约注册地址", null],
      ["成立于2020年的奶茶店", null], ["公司成立于纽约", null]] as const,
    ([t, k]) => (readStart(t)?.what ?? null) === k || `${t}: ${readStart(t)?.what ?? "no account"}`);
  const PLACES = ["Austin, TX", "Brooklyn, NY", "Los Angeles, CA", "Miami, FL", "Chicago, IL"];
  const NAMED = ["Acme Consulting", "Smith Law", "Blue Sky Trading", "Bright Dental", "Cleaning", "Landscaping", "Trucking", "Mobile bartending"]
    .flatMap(n => ["LLC", "L.L.C.", "PLLC", "Inc.", "Inc", "Corp", "Corporation", "Ltd", "LLP", "Co."].map(f => `${n} ${f}`))
    .concat(["Smith Law PC", "Smith Law P.C.", "Bright Dental PC", "Bright Dental P.C.", "Elder Law Group, P.C.", "Lakeside Pediatrics, P.A."]);
  forEvery("legal forms: a business named with its legal form starts an account where it's said (Consulting LLC, Trucking Inc., Bright Dental PC)",
    PLACES.flatMap(p => NAMED.map(n => [n, p] as const)),
    ([n, p]) => { const s = readStart(`${n} in ${p}`); return (!!s && s.where === p && s.what === n.replace(",", "")) || `${n} in ${p}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
  forEvery("legal forms: the form alone, a want or a computer is no business (an LLC in New York, I own an LLC, Gaming PC)",
    ["LLC in New York, NY", "I own an LLC in Austin, TX", "Want to form an LLC in Austin, TX", "Looking for an LLC in Austin, TX", "Gaming PC in Austin, TX",
      "Family PC in Austin, TX", "Medical supply PC in Austin, TX", "Inc. in Chicago, IL", "Need a PLLC in Miami, FL"],
    t => { const s = readStart(t); return !s || `${t}: ${s.what} in ${s.where}`; });
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort().join(" ");
  forEvery("legal forms: a firm named with its legal form gets its kind's steps (Smith Law PLLC a law firm's, Bright Dental PC a dental practice's)",
    [["Smith Law PLLC", "Law firm"], ["Injury Law LLC", "Law firm"], ["Elder Law Group, P.C.", "Law firm"], ["Smith Legal LLC", "Law firm"], ["Bright Dental PC", "Dental practice"],
      ["Bright Dental PLLC", "Dental practice"], ["Lakeside Pediatrics, P.A.", "Pediatric clinic"], ["Acme Consulting LLC", "Consulting firm"], ["Sunrise Bakery LLC", "Bakery"],
      ["Golden Dragon Restaurant Inc.", "Restaurant"], ["Trucking LLC", "Trucking company"], ["Cleaning LLC", "Cleaning service"], ["Landscaping LLC", "Landscaping company"]]
      .flatMap(([n, k]) => ["Austin, TX", "Brooklyn, NY", "Los Angeles, CA"].map(p => [n, k, p] as const)),
    ([n, k, p]) => { const s = readStart(`${n} in ${p}`); if (!s) return `${n} in ${p}: no account`; const a = ids(s.what, p), b = ids(k, p); return a === b || `${n} in ${p}: ${a} / ${k}: ${b}`; });
  forEvery("legal forms: a name that only holds the word law, or a mother-in-law, isn't a law firm (Law books LLC, Mother-in-law LLC)",
    ["Law books LLC", "Mother-in-law LLC", "Law books store"], n => !servicesOnly(n) || `${n}: read as a service with no goods`);
}

// Cities abroad named in Chinese (bug hunt 2026-12-10, LESSONS "在札幌开奶茶店 started no account, and 在开罗开奶茶店 named
// the business 罗奶茶店"): a city whose Chinese name the lists didn't hold read no place (札幌, 惠灵顿, 汉堡, 墨西哥城), and a
// place whose name begins with 开 lost it to the word for opening (开罗, 开普敦, 开曼群岛), as did 开心果 and 开锁 in a name.
{
  const CITY: [string, string][] = [["札幌", "JP"], ["神户", "JP"], ["广岛", "JP"], ["仙台", "JP"], ["那霸", "JP"], ["奈良", "JP"], ["京都", "JP"], ["济州", "KR"], ["水原", "KR"], ["台南", "TW"], ["基隆", "TW"], ["嘉义", "TW"], ["花莲", "TW"], ["台中", "TW"], ["登巴萨", "ID"], ["新山", "MY"], ["达沃", "PH"], ["浦那", "IN"], ["开罗", "EG"], ["开普敦", "ZA"], ["里尔", "FR"], ["南特", "FR"], ["汉堡", "DE"], ["萨拉戈萨", "ES"], ["弗罗茨瓦夫", "PL"], ["波兹南", "PL"], ["新西伯利亚", "RU"], ["叶卡捷琳堡", "RU"], ["哈尔科夫", "UA"], ["利沃夫", "UA"], ["墨西哥城", "MX"], ["巴兰基亚", "CO"], ["贝洛奥里藏特", "BR"], ["累西腓", "BR"], ["阿雷格里港", "BR"], ["库里蒂巴", "BR"], ["福塔莱萨", "BR"], ["马瑙斯", "BR"], ["哈瓦那", "CU"], ["霍巴特", "AU"], ["黄金海岸", "AU"], ["达尔文", "AU"], ["惠灵顿", "NZ"], ["基督城", "NZ"], ["皇后镇", "NZ"], ["埃尔比勒", "IQ"], ["巴士拉", "IQ"], ["卡诺", "NG"], ["利马索尔", "CY"], ["阿达纳", "TR"], ["加济安泰普", "TR"], ["奎松城", "PH"]];
  forEvery("Chinese city names: a city abroad named in Chinese starts an account in its country, said 在X开, 我在X开了一家 or X开",
    CITY.flatMap(([c, cc]) => [`在${c}开奶茶店`, `我在${c}开了一家奶茶店`, `${c}开奶茶店`].map(t => [t, cc] as const)),
    ([t, cc]) => { const s = readStart(t); return (!!s && s.what === "奶茶店" && countryOf(s.where) === cc) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}, want ${cc}`; });
  forEvery("Chinese city names: after its own country's name, with 市, or in Latin letters, the city keeps its name in both languages",
    [["在日本札幌开奶茶店", "Sapporo, Japan", "日本札幌"], ["在札幌市开奶茶店", "Sapporo, Japan", "日本札幌"], ["在新西兰惠灵顿开奶茶店", "Wellington, New Zealand", "新西兰惠灵顿"],
      ["在德国汉堡开奶茶店", "Hamburg, Germany", "汉堡"], ["在南非开普敦开奶茶店", "Cape Town, South Africa", "南非开普敦"], ["在埃及开罗开奶茶店", "Cairo, Egypt", "开罗"],
      ["在澳大利亚霍巴特开奶茶店", "Hobart, Australia", "澳大利亚霍巴特"], ["在巴西累西腓开奶茶店", "Recife, Brazil", "巴西累西腓"], ["在日本京都开奶茶店", "Kyoto, Japan", "日本京都"],
      ["Milk tea shop in Sapporo, Japan", "Sapporo, Japan", "日本札幌"], ["Milk tea shop in Wellington, New Zealand", "Wellington, New Zealand", "新西兰惠灵顿"]] as const,
    ([t, where, zh]) => { const s = readStart(t); return (!!s && s.where === where && s.whereZh === zh) || `${t}: ${s ? `${s.where} (${s.whereZh})` : "no account"}`; });
  forEvery("Chinese city names: a name that is also a word names no place inside a line (汉堡店, 神户牛肉, 惠灵顿牛排, 江南特色)",
    [["在纽约开汉堡店", "汉堡店", "New York, NY"], ["在纽约开神户牛肉餐厅", "神户牛肉餐厅", "New York, NY"], ["在旧金山开哈瓦那雪茄店", "哈瓦那雪茄店", "San Francisco, CA"],
      ["在纽约开惠灵顿牛排馆", "惠灵顿牛排馆", "New York, NY"], ["在洛杉矶开京都茶室", "京都茶室", "Los Angeles, CA"], ["在纽约开台南小吃店", "台南小吃店", "New York, NY"],
      ["在纽约开札幌拉面店", "札幌拉面店", "New York, NY"], ["在休斯顿开阿达纳烤肉店", "阿达纳烤肉店", "Houston, TX"], ["在纽约开江南特色小吃店", "江南特色小吃店", "New York, NY"]] as const,
    ([t, k, where]) => { const s = readStart(t); return (!!s && s.what === k && s.where === where) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
  forEvery("Chinese city names: those words name no country in a text (北京都有, 污水原料, 卡诺拉油, 札幌啤酒)",
    [["汉堡店", "DE"], ["北京都有", "JP"], ["平台中", "TW"], ["江南特色", "FR"], ["污水原料", "KR"], ["卡诺拉油", "NG"], ["神户牛肉", "JP"], ["札幌啤酒", "JP"], ["惠灵顿牛排", "NZ"],
      ["哈瓦那雪茄", "CU"], ["阿达纳烤肉", "TR"], ["黄金海岸线", "AU"], ["达尔文进化论", "AU"]] as const,
    ([t, cc]) => countryNamed(t)?.code !== cc || `${t}: read as ${cc}`);
  forEvery("Chinese city names: a name two places share starts no account, and is asked about (珀斯, 圣彼得堡, 敖德萨, 哈利法克斯)",
    ["珀斯", "圣彼得堡", "敖德萨", "哈利法克斯", "维多利亚", "泗水", "万隆"].map(c => `在${c}开奶茶店`),
    t => { const s = readStart(t); return !s || `${t}: ${s.what} in ${s.where}`; });
  forEvery("Chinese city names: a place whose name holds 开 is read through it, and the business is named without the place (开罗, 开普敦, 开曼群岛)",
    [["在开罗开奶茶店", "奶茶店", "Cairo, Egypt"], ["我们正在开罗开奶茶店", "奶茶店", "Cairo, Egypt"], ["我在开罗开了一家奶茶店", "奶茶店", "Cairo, Egypt"],
      ["在开普敦开了一家奶茶店", "奶茶店", "Cape Town, South Africa"], ["在南非开普敦开奶茶店", "奶茶店", "Cape Town, South Africa"], ["开普敦开奶茶店", "奶茶店", "Cape Town, South Africa"],
      ["在开曼群岛开公司", "公司", "Cayman Islands, Cayman Islands"]] as const,
    ([t, k, where]) => { const s = readStart(t); return (!!s && s.what === k && s.where === where) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
  forEvery("Chinese city names: a word that begins with 开 stays in the business's name (开心果, 开锁, 开放式, 开封), and 开 before a name is still opening it",
    [["在纽约开开心果专卖店", "开心果专卖店"], ["在纽约开锁店", "开锁店"], ["在纽约开开锁店", "开锁店"], ["在日本开设开放式厨房餐厅", "开放式厨房餐厅"], ["在中国开封开奶茶店", "开封奶茶店"],
      ["在加拿大开开心果店", "开心果店"], ["开罗的奶茶店", "开罗奶茶店"], ["在开封开奶茶店", "开封奶茶店"], ["在开发区开奶茶店", "开发区奶茶店"],
      ["在纽约开罗马披萨店", "罗马披萨店"], ["在纽约开发廊", "发廊"], ["在洛杉矶开曼谷餐厅", "曼谷餐厅"], ["在纽约开心理诊所", "心理诊所"]] as const,
    ([t, k]) => readPart(t).what === k || `${t}: ${readPart(t).what ?? "nothing"}`);
  // typed into the place box (bug hunt 2026-12-10, LESSONS "札幌 typed into the place box was planned as the United
  // States"): a city the first line reads is the same city on its own, with 市, or after its country
  forEvery("Chinese city names: typed alone into the place box, with 市 or after its country, the city is in its own country and gets no US steps",
    CITY.flatMap(([c, cc]) => [c, `${c}市`, `${anyCountry(cc)?.zh ?? ""}${c}`].map(p => [p, cc] as const)),
    ([p, cc]) => { const w = worldPlaces(p), at = placesOf(p), co = countryOf(p); return (w.country?.code === cc && !at.includes("US") && co === cc) || `${p}: ${w.country?.code ?? "no country"}, ${at.join("+")}, ${co ?? "none"}; want ${cc}`; });
  forEvery("Chinese city names: a place box that holds a city's name inside other words isn't that city (汉堡店, 北京都, 平台中, 江南特色)",
    [["汉堡店", "DE"], ["北京都", "JP"], ["平台中", "TW"], ["江南特色", "FR"], ["污水原料", "KR"], ["卡诺拉油", "NG"], ["札幌啤酒", "JP"], ["神户牛肉", "JP"],
      ["惠灵顿牛排", "NZ"], ["哈瓦那雪茄", "CU"], ["纽约汉堡", "DE"], ["Hamburg, NY", "DE"]] as const,
    ([p, cc]) => { const w = worldPlaces(p); return w.country?.code !== cc || `${p}: read as ${w.country?.code} ${w.city?.en ?? ""}`; });
}

// The same business said in Chinese and in English (bug hunt 2026-12-10, LESSONS "海鲜店 in New York got a store's
// licence and "Seafood market" a restaurant's"): of 120 kinds said both ways at 纽约, 洛杉矶, 休斯顿 and 多伦多, 17 got
// different steps. The "food" read anywhere in a line made a seafood market, a health food store and a food co-op a
// restaurant; 冰淇淋店 and a "Bun shop" read as no food place; an "Internet cafe" as one; a 修车行 sold cars, a
// 宠物美容店 needed a cosmetology licence, a 进出口公司 imported nothing, and a "Renovation contractor", an "Acupuncture
// clinic" and 人力资源公司 were no trade.
{
  const AT = ["New York, NY", "Los Angeles, CA", "Houston, TX", "Toronto, ON, Canada"];
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.map(a => a.id).sort();
  const PAIRS = [["装修公司", "Renovation contractor"], ["装修公司", "Renovation company"], ["中医诊所", "Traditional Chinese medicine clinic"], ["中医馆", "Chinese medicine clinic"],
    ["针灸诊所", "Acupuncture clinic"], ["培训机构", "Tutoring center"], ["宠物美容店", "Pet grooming salon"], ["宠物美容店", "Dog grooming salon"], ["修车行", "Auto repair shop"],
    ["自行车行", "Bike shop"], ["海鲜店", "Seafood market"], ["海鲜店", "Seafood store"], ["食品店", "Food store"], ["冰淇淋店", "Ice cream shop"], ["冰激凌店", "Ice cream shop"],
    ["雪糕店", "Ice cream shop"], ["糖水铺", "Dessert shop"], ["包子铺", "Bun shop"], ["包子铺", "Steamed bun shop"], ["网吧", "Internet cafe"], ["进出口公司", "Import export company"],
    ["人力资源公司", "Staffing agency"], ["猎头公司", "Headhunting firm"], ["干洗店", "Dry cleaner"]] as const;
  forEvery("plan parity: a business said in Chinese gets the steps it gets said in English, at four places (海鲜店 and \"Seafood market\", 修车行 and \"Auto repair shop\")",
    PAIRS.flatMap(([zh, en]) => AT.map(p => [zh, en, p] as const)),
    ([zh, en, p]) => { const z = ids(zh, p), e = ids(en, p), onlyZ = z.filter(x => !e.includes(x)), onlyE = e.filter(x => !z.includes(x));
      return (!onlyZ.length && !onlyE.length) || `${zh} / ${en} in ${p}: only ${zh} ${onlyZ.join(" ") || "-"}; only ${en} ${onlyE.join(" ") || "-"}`; });
  forEvery("plan parity: a store named for the food it sells is a food store, not a restaurant (\"Seafood market\", \"Health food store\", 食品店)",
    ["Seafood market", "Seafood store", "Fish and seafood market", "Health food store", "Food market", "Asian food market", "Specialty food store", "Natural foods store",
      "Food co-op", "Frozen food store", "Whole foods market", "Korean food store", "食品店", "食杂店"],
    k => (segmentOf(k) === "retail" && dealsInFood(k)) || `${k}: ${segmentOf(k)}${dealsInFood(k) ? "" : ", no food"}`);
  forEvery("plan parity: a store that also serves food, and a place named for what it serves, is still a food place (\"Fish market and grill\", 包子铺)",
    ["Fish market and grill", "Seafood market and restaurant", "Butcher shop and deli", "Deli and grocery", "Candy store and ice cream parlor", "Bakery", "Food truck", "Food hall",
      "Halal food cart", "Cat cafe", "Internet cafe and bubble tea", "奶茶店", "包子铺", "冰淇淋和咖啡店", "烤肉店", "焼肉店", "Carnicería", "Soul food restaurant"],
    k => segmentOf(k) === "restaurant" || `${k}: ${segmentOf(k)}`);
  forEvery("plan parity: ice cream, cold sweets and buns are food places in Chinese and English (冰淇淋店, 糖水铺, \"Bun shop\")",
    ["冰淇淋店", "冰激凌店", "雪糕店", "冷饮店", "冰室", "糖水铺", "刨冰店", "冻酸奶店", "Bun shop", "Steamed bun shop", "Pork bun shop", "Baozi shop"],
    k => (segmentOf(k) === "restaurant" && dealsInFood(k)) || `${k}: ${segmentOf(k)}`);
  forEvery("plan parity: an internet café and a machine that makes food or drink serve none (\"Internet cafe\", 网吧, 咖啡机)",
    ["Internet cafe", "Cyber cafe", "Net cafe", "PC cafe", "Computer cafe", "网吧", "咖啡机", "冰淇淋机", "奶茶机"],
    k => (segmentOf(k) !== "restaurant" && !dealsInFood(k)) || `${k}: ${segmentOf(k)}${dealsInFood(k) ? ", food" : ""}`);
  forEvery("plan parity: the trade the words name, in either language (\"Renovation contractor\", \"Acupuncture clinic\", 人力资源公司; a 修车行 sells no cars)",
    [["Renovation contractor", "contractor"], ["Renovation company", "contractor"], ["Restoration contractor", "contractor"], ["Traditional Chinese medicine clinic", "clinic"],
      ["TCM clinic", "clinic"], ["Acupuncture clinic", "clinic"], ["Acupuncturist", "clinic"], ["人力资源公司", "employmentAgency"], ["猎头公司", "employmentAgency"],
      ["Headhunting firm", "employmentAgency"], ["修车行", ""], ["自行车行", ""], ["二手车行", "carDealer"], ["摩托车行", "carDealer"], ["Acupuncture supply store", ""]] as const,
    ([k, want]) => tradesOf(k).join(",") === want || `${k}: ${tradesOf(k).join(",") || "no trade"}, want ${want || "none"}`);
  forEvery("plan parity: a salon for pets holds no cosmetology licence, and a salon for people still does (宠物美容店, \"Dog beauty salon\")",
    [["宠物美容店", false], ["Dog beauty salon", false], ["ペット美容室", false], ["애견미용실", false], ["Pet grooming salon", false],
      ["Hair salon", true], ["美容店", true], ["理发店", true], ["Cat's Nail Salon", true]] as const,
    ([k, want]) => !!sectorNeeds(k).salon === want || `${k}: ${want ? "no" : "a"} salon licence`);
  forEvery("plan parity: a training school and an HR firm sell a service, and a 进出口公司 imports (培训机构, 人力资源公司, 進出口公司)",
    ["培训机构", "英语培训中心", "人力资源公司", "进出口公司", "進出口公司"],
    k => (/进出口|進出口/.test(k) ? imports(k) && segmentOf(k) === "seller" : servicesOnly(k)) || `${k}: ${segmentOf(k)}, imports ${imports(k)}, services only ${servicesOnly(k)}`);
}
// A business named by the word for one (bug hunt 2026-12-10, LESSONS "Law firm in Houston, TX started no account"): the
// words read were shops, restaurants, salons and a few trades, so 630 of 1,212 English first lines for 202 kinds started
// no account (a law firm, gas station, florist, funeral home, general contractor, B&B, dental practice) and 29 of 120
// kinds in Chinese none (家政公司, 旅行社, 健身房, 驾校, 补习班, 加油站): a texter got one question, then 90 days of silence.
// "Looking for a coffee shop in Houston, TX" started an account named so, and 我在找纽约的律师事务所 one named 找 律师事务所.
{
  const SAID = ("accounting firm|adult day care|airbnb|alterations|app startup|appliance repair|arcade|architecture firm|" +
    "bed and breakfast|bookkeeping service|bowling alley|car dealership|cemetery|child care center|" +
    "chiropractic practice|cleaning service|coding bootcamp|comedy club|consulting firm|courier service|" +
    "craft fair vendor|crematory|day camp|delivery service|dental practice|distribution center|driving range|" +
    "dry cleaner|dry cleaning|electrical contractor|engineering firm|escape room|eyelash extensions|farm|florist|food bank|" +
    "food delivery service|freelance designer|freelance writer|freight broker|funeral home|garden center|" +
    "gas station|general contractor|golf course|guesthouse|handyman|horse boarding stable|hostel|" +
    "house cleaning service|hvac contractor|hydroponic farm|inn|insurance broker|janitorial service|kennel|" +
    "laser tag arena|law firm|lawn care service|learning center|life coach|locksmith|marketing firm|" +
    "martial arts dojo|medical practice|mini golf|mobile car detailing|mortgage broker|moving service|nonprofit|" +
    "notary service|nursery|optometry practice|parking garage|parking lot|payday lender|personal trainer|" +
    "pest control service|phone repair|physical therapy practice|plumbing contractor|postpartum care center|" +
    "private investigator|real estate brokerage|renovation contractor|roofing contractor|screen printing|" +
    "seamstress|self storage|senior care center|shoe repair|software startup|storage facility|street vendor|" +
    "summer camp|tailor|tax preparation service|towing service|trampoline park|translation service|" +
    "used car dealer|vacation rental|veterinary practice|watch repair|wedding planner").split("|");
  const AT = ["Houston, TX", "Brooklyn, NY", "Los Angeles, CA"];
  forEvery("business words: a first line that names a business by its word for one starts an account named as said (\"Law firm in Houston, TX\")",
    SAID.flatMap(k => AT.flatMap(p => [`${k[0].toUpperCase()}${k.slice(1)} in ${p}`, `Opening ${/^[aeiou]/.test(k) ? "an" : "a"} ${k} in ${p}`].map(t => [t, k, p] as const))),
    ([t, k, p]) => { const s = readStart(t); return (!!s && s.what.toLowerCase() === k && s.where === p) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
  const ZH = "人力资源公司|保安公司|保险代理|停车场|健身房|加油站|卡拉OK|咨询公司|培训机构|家政公司|广告公司|快递公司|房地产中介|搬家公司|旅行社|月子中心|民宿|清洁公司|画廊|科技公司|翻译公司|补习班|装修公司|贸易公司|软件公司|进出口公司|酒庄|餐车|驾校".split("|");
  forEvery("business words: a business named in Chinese by the word that ends it starts an account named as said, where 在X开奶茶店 does (在纽约开家政公司)",
    ZH.flatMap(k => ["纽约", "洛杉矶", "休斯顿", "多伦多"].map(x => [k, x] as const)),
    ([k, x]) => { const t = `在${x}开${k}`, s = readStart(t), plain = readStart(`在${x}开奶茶店`);
      return (!!s && !!plain && s.what === k && s.where === plain.where) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"} (在${x}开奶茶店: ${plain?.where ?? "none"})`; });
  forEvery("business words: a business alone, the answer to Odelia's one question, is read as that business (\"Law firm\", 家政公司)",
    [["Law firm", "Law firm"], ["Gas station", "Gas station"], ["Florist", "Florist"], ["Funeral home", "Funeral home"], ["Opening a law firm", "Law firm"], ["家政公司", "家政公司"], ["我想开一家旅行社", "旅行社"]] as const,
    ([t, k]) => readPart(t).what === k || `${t}: ${readPart(t).what ?? "nothing"}`);
  forEvery("business words: a line that names no business of one's own, or one being looked for, starts no account and reads no business (\"I bought a lot\", \"Looking for a coffee shop\", 我在找…)",
    ["I bought a lot in Houston, TX", "Lot in Houston, TX", "Service in Houston, TX", "Room in Brooklyn, NY", "Center in Houston, TX", "Golf in Houston, TX", "Customer service in Houston, TX",
      "Church service in Brooklyn, NY", "City center in Houston, TX", "Police station in Houston, TX", "Train station in Brooklyn, NY", "State park in Austin, TX", "Vacant lot in Houston, TX",
      "Book club in Brooklyn, NY", "Choir practice in Brooklyn, NY", "Living room in Brooklyn, NY", "Mobile home in Houston, TX", "Chase bank in Houston, TX", "My home in Houston, TX",
      "Looking for a coffee shop in Houston, TX", "Find me a plumber in Houston, TX", "Car repair near me in Houston, TX", "I work at a law firm in Houston, TX",
      "Where is the closest gas station in Houston, TX", "我在找纽约的律师事务所", "我想找一家纽约的奶茶店", "纽约附近的奶茶店", "在纽约开中心", "在纽约开代理", "纽约市中心"],
    t => { const s = readStart(t), p = readPart(t); return (!s && !p.what) || `${t}: ${s ? `${s.what} in ${s.where}` : `reads ${p.what}`}`; });
  // a trade is read where it ends what the line names: before an address or a place no list holds, the words are no name
  forEvery("business words: a trade named before an address or a place that isn't read gives no business named for the address (\"Chiropractor at 12 Elm St Jaipur\", 药店 安大略)",
    ["Hi! We're starting a Chiropractor at 12 Elm St, Jaipur", "Hi! We're starting a Electrician at 12 Elm St, Tokyo", "药店，加州安大略", "药店，威尔士加的夫"],
    t => { const p = readPart(t); return !p.what || `${t}: reads ${p.what}`; });
  forEvery("business words: lines that read before read as before (a business at a station, a center or a lot keeps its own name)",
    [["Bakery in Houston, TX", "Bakery", "Houston, TX"], ["Coffee cart at the train station in Brooklyn, NY", "Coffee cart", "Brooklyn, NY"], ["Hair salon in the shopping center in Houston, TX", "Hair salon", "Houston, TX"],
      ["Sushi bar near the city center in Houston, TX", "Sushi bar", "Houston, TX"], ["在纽约开奶茶店", "奶茶店", "New York, NY"], ["Milk tea shop in Flushing, NY", "Milk tea shop", "Flushing, NY"]] as const,
    ([t, k, p]) => { const s = readStart(t); return (!!s && s.what === k && s.where === p) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
}

// The words for opening a business in Chinese (bug hunt 2026-12-10, LESSONS "在杭州开了一家奶茶店 started an account named
// 杭州了一家奶茶店"): only 开 and 開 with a few measure words were read, so 开了一家, 开了个, 开一间, 開咗間 and 开着 stayed in
// the business's name, 经营, 开设 and 开办 did too, 新开 and 创办 read no place abroad and started no account, 我們 kept
// 們在, 家具店 lost its 家, and 纽约州纽约 left 州 in the name.
{
  const AT = ["杭州", "纽约", "台北", "香港", "加州尔湾", "浙江省杭州", "安大略省多伦多", "纽约州纽约"];
  const SAID = ["新开了一家", "开设了一家", "创办了一家", "开办一家", "開咗間", "开一间", "开了个", "开着一家", "开了一家", "开了家", "经营", "经营一家", "開了一間", "開設一間", "开"];
  forEvery("Chinese opening words: a first line names the business without the word for opening it, in the place 在X开 reads",
    AT.flatMap(x => SAID.flatMap(v => ["奶茶店", "咖啡店", "餐厅"].map(k => [x, v, k] as const))),
    ([x, v, k]) => { const t = `在${x}${v}${k}`, s = readStart(t), plain = readStart(`在${x}开${k}`);
      return (!!s && !!plain && s.what === k && s.where === plain.where) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"} (在${x}开${k}: ${plain?.where ?? "none"})`; });
  forEvery("Chinese opening words: the lead-in in traditional characters is read as in simplified (我們, 準備)",
    [["我們在台北經營一家咖啡店", "咖啡店", "Taipei, Taiwan"], ["我們準備在香港開一間茶餐廳", "茶餐廳", "Hong Kong, Hong Kong SAR"], ["我們在澳門開咗間奶茶店", "奶茶店", "Macau, Macau SAR"],
      ["我们准备在香港开一间茶餐厅", "茶餐厅", "Hong Kong, Hong Kong SAR"]] as const,
    ([t, k, where]) => { const s = readStart(t); return (!!s && s.what === k && s.where === where) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
  forEvery("Chinese opening words: a 家 that begins the business's own name stays with it (家具店, 家居店, 家电行, 家常菜馆)",
    [["在杭州开家具店", "家具店"], ["在杭州开家居店", "家居店"], ["在杭州开家电行", "家电行"], ["在杭州开一家家常菜馆", "家常菜馆"], ["在杭州经营一家家具店", "家具店"], ["开家具店，杭州", "家具店"],
      ["我想在纽约开家具店", "家具店"]] as const,
    ([t, k]) => readStart(t)?.what === k || `${t}: ${readStart(t)?.what ?? "no account"}`);
  forEvery("Chinese opening words: a 设 or 办 that begins the business's own word stays after 开 (设计工作室, 办公用品店)",
    [["在纽约开设计工作室", "设计工作室"], ["在纽约开設計工作室", "設計工作室"], ["在纽约开办公用品店", "办公用品店"], ["在纽约开设备租赁店", "设备租赁店"], ["在纽约开设了一家设计工作室", "设计工作室"],
      ["在纽约开办一家办公用品店", "办公用品店"]] as const,
    ([t, k]) => readStart(t)?.what === k || `${t}: ${readStart(t)?.what ?? "no account"}`);
  forEvery("Chinese opening words: lines that read before read as before",
    [["上海菜馆，纽约法拉盛", "上海菜馆", "Flushing, NY"], ["港式茶餐厅，纽约法拉盛", "港式茶餐厅", "Flushing, NY"], ["在澳門開奶茶店", "奶茶店", "Macau, Macau SAR"], ["我想在加州尔湾开火锅店", "火锅店", "Irvine, CA"],
      ["奶茶店，纽约法拉盛", "奶茶店", "Flushing, NY"], ["我在杭州开的奶茶店", "奶茶店", "Hangzhou, China"], ["在纽约法拉盛开奶茶店", "奶茶店", "Flushing, NY"], ["香港开茶餐厅", "茶餐厅", "Hong Kong, Hong Kong SAR"]] as const,
    ([t, k, where]) => { const s = readStart(t); return (!!s && s.what === k && s.where === where) || `${t}: ${s ? `${s.what} in ${s.where}` : "no account"}`; });
}

// A US state written out was read only as the last part after a comma, and not always then (LESSONS 2026-12-09 "Columbus,
// Georgia was given Columbus, Ohio's steps"): "a shop in Kentucky" and 30 more states got none of the state's steps,
// "Columbus, Georgia" took Ohio's and "Calle Colorado 12, Mexico City" Colorado's. Every state is read the same however
// it is written, a city of another state's name is never the listed one, and a street named for a state is a street.
{
  const cap = (s: string) => s.replace(/(^|[\s-])[a-z]/g, c => c.toUpperCase());
  // the state codes a place took ("LA" is the City of Los Angeles in the registry's codes, and Louisiana is LOU)
  const stateCodes = (codes: string[]) => codes.map(c => (c === "LOU" ? "LA" : c)).filter((c, i, a) => US_STATE_CODES.has(c) && !(c === "LA" && codes[i] === "LA") && a.indexOf(c) === i);
  const NAMES = Object.entries(US_STATE_NAMES) as [string, string][];
  // Washington alone is the city as often as the state, so it is read only with a comma before it
  forEvery("states: every state written out is read as that state alone, however it is written: alone, after \"in\", before \"USA\", after a town with or without a comma, in Chinese (a shop in Kentucky gets Kentucky's steps)",
    [...NAMES.flatMap(([n, code]) => (n === "washington" ? [`Springfield, ${cap(n)}`, `Spokane, ${cap(n)}`] : [cap(n), `a shop in ${cap(n)}`, `${cap(n)}, USA`, `Springfield ${cap(n)}`, `Springfield, ${cap(n)}`]).map(x => [x, code] as const)),
      ...WORLD_STATES.map(st => [st.zh, st.code === "LOU" ? "LA" : st.code] as const)],
    ([x, code]) => { const got = stateCodes(placesOf(x)), w = worldPlaces(x); return (got.length === 1 && got[0] === code && (!w.country || w.country.code === "US") && stateOf(x) === code) || `${x}: ${placesOf(x).join(",")}, plan's state ${stateOf(x)}`; });
  const US = WORLD_CITIES.filter(c => c.country === "US" && c.state && !/,/.test(c.en));
  forEvery("states: a city named with another state written out is that state's town, never the listed city of the same name elsewhere (Columbus, Georgia isn't Columbus, Ohio)",
    US.flatMap(c => NAMES.filter(([, code]) => code !== c.state && !US.some(d => d.state === code && d.en === c.en)).map(([n, code]) => [c, n, code] as const)),
    ([c, n, code]) => { const x = `${c.en}, ${cap(n)}`, codes = placesOf(x), got = stateCodes(codes); return (!codes.includes(c.code) && worldPlaces(x).city !== c && got.length === 1 && got[0] === code) || `${x}: ${codes.join(",")}`; });
  const ABROAD: [string, string][] = [["Calle %s 12, Mexico City", "MX"], ["Avenida %s 500, Buenos Aires", "AR"], ["Via %s 3, Roma", "IT"], ["Rue du %s, Paris", "FR"], ["%s Road, London, UK", "GB"], ["%s, Uruguay", "UY"], ["Calle %s, Buenos Aires, Argentina", "AR"]];
  forEvery("states: a street named for a state, or a state's name before another country's, is never that state (Calle Colorado 12 in Mexico City, Avenida Florida in Buenos Aires, Virginia Water in Surrey, UK)",
    [...NAMES.flatMap(([n]) => ABROAD.map(([t, k]) => [t.replace("%s", cap(n)), k] as const)), ["Virginia Water, Surrey, UK", "GB"] as const, ["Virginia, Ireland", "IE"] as const,
      ...NAMES.filter(([n]) => n !== "illinois").map(([n]) => [`${cap(n)} Ave, Chicago`, "IL"] as const)],
    ([x, k]) => { const codes = placesOf(x), w = worldPlaces(x), got = stateCodes(codes); return (k === "IL" ? got.length === 1 && got[0] === "IL" : w.country?.code === k && !codes.includes("US") && !got.some(c => c !== k)) || `${x}: ${codes.join(",")} ${w.country?.code ?? "-"}`; });
}

// 2026-12-09: Odelia's grounded answer read a question that names its town and state ("Do I need a health permit for my
// restaurant in Santa Monica, CA?") as one town called "Do I need ... in Santa Monica", in no county: "not sure" where a
// store in Santa Monica got LA County's health permit (356 of 2,328 such questions answered otherwise than for a store there), and "in Dublin, CA", "Valencia, CA"
// or "Westminster, CA" answered with Ireland's, Spain's or the UK's forms. And "a seller's permit" in 24 states named the
// out-of-state company registration (a "Certificate of Authority"), in Mexico City the payroll tax.
{
  const today = "2026-12-09";
  const cap = (s: string) => s.replace(/(^|[\s-])[a-z]/g, c => c.toUpperCase());
  const towns = KNOWN_TOWNS.filter(t => /^[a-z .'-]+$/.test(t.en)).map(t => `${cap(t.en)}, ${t.state}`);
  const ASKS: [string, string][] = [["Do I need a health permit for my restaurant", "?"], ["Do I need a business license for my salon", "?"], ["What permits do I need for my bakery", "?"], ["Do I need a building permit to open my cafe", ""], ["How do I register an LLC", "?"], ["Do I need a seller's permit to sell candles", "?"]];
  const key = (g: ReturnType<typeof groundedAnswer>) => JSON.stringify([g?.forms ?? [], g?.sure ?? null]);
  forEvery("answer: a question that names its town and state is answered as for a store there (\"...my restaurant in Santa Monica, CA?\" names LA County's health permit)",
    towns.flatMap(t => ASKS.map(a => [t, a] as const)), ([t, [a, end]]) => {
      const q = groundedAnswer(`${a} in ${t}${end}`, { today }), h = groundedAnswer(`${a}${end || "?"}`, { home: t, today });
      return key(q) === key(h) || `${a} in ${t}${end}: ${key(q)}, for a store there ${key(h)}`; });
  const SALES = /sales (and use )?tax|seller'?s permit|retail sales permit|retail license|general excise|transaction privilege/i;
  const states = Object.keys(US_STATE_NAMES).map(n => cap(n));
  forEvery("answer: a seller's permit or sales tax question is answered with the state's sales tax registration when the library has one, never an out-of-state company's or a payroll registration",
    states.flatMap(st => ["Do I need a seller's permit?", "Do I need to register for sales tax?"].map(q => [st, q] as const)), ([st, q]) => {
      const g = groundedAnswer(q, { home: st, today }), where = placesOf(st);
      const has = FORMS.some(f => f.level === "state" && where.includes(f.where) && SALES.test(`${f.form} ${f.title.en}`) && !f.needs?.reference && f.proof && proofCurrent(f.proof, today));
      const wrong = (g?.forms ?? []).map(id => FORMS.find(f => f.id === id)!).filter(f => /out-of-state|foreign/i.test(f.title.en) || (/certificate of authority/i.test(f.title.en) && !/sales/i.test(f.title.en)) || (/withholding|payroll|n[oó]minas/i.test(`${f.form} ${f.title.en}`) && !/sales|seller|retail|excise|privilege|gross receipts|combined/i.test(`${f.form} ${f.title.en}`)));
      return (!wrong.length && (!has || !!g?.sure)) || `${st}: ${q} ${g?.sure ? g.forms.join(",") : "not sure"}${has ? " (the library has one)" : ""}`; });
}

// 2026-12-09: "X bar" was read by three lists that disagreed (ALCOHOL_WORDS in src/plan/preview.ts, BAR_WORDS in
// src/plan/line.ts, NOT_FOOD_PLACE in src/forms/registry.ts): a juice, taco or blowout bar got a state alcohol license,
// a kava or mocktail bar went on its forms as a drinking place, a makeup or glam bar got a health permit, and a speakeasy
// and an izakaya poured nothing. Every reader now takes its counters from the same lists in the registry.
{
  const SOFT = ["Juice bar", "Smoothie bar", "Kava bar", "Kombucha bar", "Mocktail bar", "Sober bar", "Zero proof bar", "Non-alcoholic bar", "Matcha bar", "Chai bar", "Boba bar",
    "Bubble tea bar", "Coffee bar", "Espresso bar", "Tea bar", "Milkshake bar", "Cocoa bar", "Hot chocolate bar", "Nonalcoholic beverage bar", "Joe's Juice Bar", "Kids juice bar"];
  const DISH = ["Salad bar", "Cereal bar", "Poke bar", "Taco bar", "Burrito bar", "Nacho bar", "Ramen bar", "Noodle bar", "Pho bar", "Dumpling bar", "Crepe bar", "Waffle bar",
    "Toast bar", "Breakfast bar", "Sandwich bar", "Soup bar", "Pasta bar", "Hummus bar", "Olive bar", "Oatmeal bar", "Bagel bar", "Acai bar", "Açaí bar", "Yogurt bar",
    "Frozen yogurt bar", "Ice cream bar", "Gelato bar", "Cookie bar", "Donut bar", "Cupcake bar", "Pie bar", "Dessert bar", "Candy bar", "Popcorn bar", "Hot dog bar", "Sushi bar",
    "Raw bar", "Baked potato bar", "Mac and cheese bar"];
  const SERVICE = ["Blowout bar", "Makeup bar", "Glam bar", "Hair bar", "Braid bar", "Beard bar", "Brow bar", "Lash bar", "Nail bar", "Threading bar", "Spray tan bar",
    "Piercing bar", "Massage bar", "Wellness bar", "Cryo bar", "Salt bar", "Oxygen bar", "IV bar", "Waxing bar", "Beauty bar", "Perfume bar", "Candle bar", "Lego bar",
    "Slime bar", "Tech bar", "Phone repair bar", "Sound bar store", "Grab bar installer", "Light bar installer", "Bar Method fitness studio",
    "Bar review course", "Bar exam tutoring", "Bar prep course"];
  const DRINK = ["Bar", "Sports bar", "Wine bar", "Cocktail bar", "Dive bar", "Tiki bar", "Karaoke bar", "Piano bar", "Rooftop bar", "Hotel bar", "Whiskey bar", "Beer bar",
    "Sake bar", "Oyster bar", "Tapas bar", "Bar and grill", "Jazz bar", "Speakeasy", "Pub", "Tavern", "Brewery", "Taproom", "Moe's Bar", "The Golden Bar", "Restaurant and bar",
    "Juice and wine bar", "Salad bar and cocktail lounge", "Izakaya", "酒吧", "Lounge bar"];
  const steps = (w: string) => previewPlan(w, "Houston, TX").apps.filter(a => /alcohol/i.test(a.name.en)).map(a => a.name.en);
  const read = (w: string) => `${w}: ${sellsAlcohol(w) ? "sells alcohol" : "sells none"} (${steps(w).join(", ") || "no alcohol step"}), ${segmentOf(w)}, NAICS ${kindOf(w).naics?.[0] ?? "none"}`;
  forEvery("bars: a juice, kava, mocktail or tea bar is a food place that pours no alcohol, a nonalcoholic beverage bar on its forms (NAICS 722515)", SOFT, w =>
    (!sellsAlcohol(w) && !steps(w).length && segmentOf(w) === "restaurant" && kindOf(w).naics?.[0] === "722515") || read(w));
  forEvery("bars: a salad, taco, ramen, açaí or dessert bar is a food place that pours no alcohol and is no drinking place on its forms", DISH, w =>
    (!sellsAlcohol(w) && !steps(w).length && segmentOf(w) === "restaurant" && kindOf(w).naics?.[0] !== "722410") || read(w));
  forEvery("bars: a blowout, brow, makeup, oxygen or phone repair bar and a bar exam course are no food place, pour no alcohol and are no drinking place on their forms", SERVICE, w =>
    (!sellsAlcohol(w) && !steps(w).length && segmentOf(w) !== "restaurant" && !/^72/.test(kindOf(w).naics?.[0] ?? "")) || read(w));
  forEvery("bars: a bar, a wine, sports or tiki bar, a pub, a speakeasy and an izakaya are food places that pour alcohol, with the state's alcohol step on the plan", DRINK, w =>
    (sellsAlcohol(w) && steps(w).length > 0 && segmentOf(w) === "restaurant") || read(w));
}

// A 12-seat café in San Francisco was given the Fire Department's place of assembly permit as a step with its $446,
// 2026-12-09: the row's own words said "above the assembly occupant load", but nothing in the registry held that
// condition. A permit that turns on a count of people is gated by it, its count is its own page's, and a plan has it as
// a step or as a condition, never both and never neither.
{
  const COUNTED = (f: (typeof FORMS)[number]) => /(?:place|places) of (?:public )?assembly/i.test(f.title.en) || /\b\d+ (?:people |persons )?or more (?:people|persons|members|seats|patrons|guests)\b|\b\d+ people or more\b/i.test(f.proof?.quote ?? "");
  const held = FORMS.filter(f => f.segments.includes("restaurant") && f.level === "city" && COUNTED(f));
  forEvery("assembly: every city permit for a restaurant that turns on a count of people is given only when the words or records say that many", held, f =>
    (!!f.needs?.assembly && Object.values(ASSEMBLY_AT).some(a => a.form === f.id)) || !!f.needs?.reference || `${f.id}: "${f.title.en}" would be a step for a shop of any size`);
  forEvery("assembly: at every city that asks, each size of dining room has the permit once: a step from the city's count up, a condition below it or when no size is said",
    Object.entries(ASSEMBLY_AT).flatMap(([where, a]) => [undefined, 1, 12, a.people - 1, a.people, a.people + 1, 300].flatMap(n => ["restaurant", "coffee shop", "noodle bar"].map(kind => [where, a, n, kind] as const))), ([where, a, n, kind]) => {
      const p = previewPlan(n ? `${n}-seat ${kind}` : kind, where === "NYC" ? "New York, NY" : "San Francisco, CA", undefined, { today: "2026-12-09" });
      const step = p.apps.some(x => x.official === a.form), line = p.also.some(x => x.registry === a.form);
      return (step === (n ?? 0) >= a.people && line === !step) || `${where}, ${n ?? "no"} seats, ${kind}: ${step ? "a step" : "no step"}, ${line ? "a condition" : "no condition"}`;
    });
}

// 2026-12-09 (bug hunt): the seat count that decides the place of assembly permit was read only in English and Chinese,
// and only as "N seats" or "seats N": 120席, 80석, 90 asientos, 80 couverts, 80 Sitzplätze, 80 coperti, "a 100-cover
// restaurant", "Seats: 80", "max occupancy 120", "a 200-person event space" and "banquet hall for 300 guests" read as no
// count, so a large San Francisco or New York dining room was told the permit only applied "if 50 or more".
{
  const SAID: [string, number | undefined][] = [["120席のラーメン店", 120], ["식당 80석", 80], ["좌석 80석 식당", 80], ["Restaurante con 90 asientos", 90], ["Restaurante para 90 comensales", 90], ["Brasserie, 80 couverts", 80],
    ["Restaurant mit 80 Sitzplätzen", 80], ["Ristorante con 80 coperti", 80], ["Restaurante com 80 assentos", 80], ["a 100-cover restaurant", 100], ["Restaurant. Seats: 80", 80], ["Seating: 80", 80], ["capacity: 150", 150],
    ["Restaurant, max occupancy 120", 120], ["occupant load of 99", 99], ["a 200-person event space", 200], ["200 capacity venue", 200], ["banquet hall for 300 guests", 300], ["holds 100 people", 100], ["200人宴会厅", 200],
    ["80 asientos en la terraza", undefined], ["テラス40席", undefined], ["야외 40석", undefined], ["Terrasse 40 Sitzplätze", undefined], ["seating for 4 tables", undefined], ["100 lugares de estacionamiento", undefined],
    ["Staff of 30 people", undefined], ["catering for 300 guests", undefined], ["a 5-person team", undefined], ["10人团队", undefined], ["出席率80%", undefined]];
  forEvery("assembly: a count of seats or people is read in Japanese, Korean, Spanish, French, German, Italian and Portuguese, as covers, occupancy or capacity; one of tables, parking, staff or seats outside is not", SAID,
    ([said, n]) => seatsSaid(said) === n || `"${said}": read ${seatsSaid(said) ?? "no count"}, not ${n ?? "no count"}`);
  forEvery("assembly: a San Francisco restaurant that says 50 or more seats in any of those shapes gets the permit as a step",
    ["Restaurante con 90 asientos", "Brasserie, 80 couverts", "Restaurant, max occupancy 120", "a 100-cover restaurant", "Restaurant. Seats: 80"], what => {
      const p = previewPlan(what, "San Francisco, CA", undefined, { today: "2026-12-09" });
      return (p.apps.some(x => x.official === "sf-fire-assembly") && !p.also.some(x => x.registry === "sf-fire-assembly")) || `"${what}": the permit stays a condition`;
    });
}

// 2026-12-09: a food plant or a food wholesaler was read as the food it handles: "Cookie factory" in Austin got the city's
// food enterprise permit and a certified food manager, a Boston one the Common Victualler License, "Food distributor" a
// health permit in Milwaukee, and none of them the state's food manufacturer or wholesale license; on its forms a noodle
// factory was a full-service restaurant (NAICS 722511). foodTrade (src/forms/registry.ts) reads the trade first.
{
  const MAKERS = ["Cookie factory", "Food manufacturer", "Snack manufacturer", "Hot sauce manufacturer", "Wholesale bakery", "Bakery wholesaler", "Tortilla factory",
    "Noodle factory", "Tofu factory", "Chocolate factory", "Ice cream manufacturer", "Meat processing plant", "Food processor", "Food co-packer", "Kombucha bottling company",
    "Frozen food manufacturer", "Coffee roaster that sells wholesale", "食品厂", "饺子厂", "冷冻食品加工厂"];
  const SELLERS = ["Food distributor", "Food wholesaler", "Produce wholesaler", "Seafood wholesaler", "Beverage distributor", "Spice wholesaler", "Coffee distributor",
    "食品批发", "海鲜批发"];
  const PLACES = ["The Cheesecake Factory", "Cheesecake factory", "Pizza Factory", "Cookie Factory", "Bakery cafe with wholesale accounts", "Wholesale and retail bakery",
    "Coffee shop and roaster", "Dumpling restaurant", "饺子馆", "面包店", "Bakery", "Taco truck", "Noodle shop", "Seafood restaurant", "Cafe that also sells wholesale pastries"];
  const NOT_FOOD = ["Food packaging manufacturer", "Coffee machine distributor", "Restaurant equipment wholesaler", "Cotton candy machine rental", "IT consulting for food manufacturers",
    "Recruiting agency for food distributors", "Accounting for wholesale bakeries", "Kitchen cabinet factory", "Candle factory"];
  const CITIES = ["Austin, TX", "Milwaukee, WI", "Boston, MA", "Chicago, IL", "Atlanta, GA", "Seattle, WA", "Brooklyn, NY", "Los Angeles, CA"];
  const pairs = (lines: string[]) => lines.flatMap(w => CITIES.map(c => [w, c] as const));
  // a restaurant's own step: a form for food places that no plant or warehouse takes (a health permit, a food manager)
  const restaurantStep = (id?: string) => { const f = FORMS.find(x => x.id === id); return !!f && f.level !== "federal" && f.segments.includes("restaurant") && !f.segments.includes("warehouse") && !f.segments.includes("seller"); };
  const stateFood = (seg: string, st: string) => FORMS.filter(f => f.where === st && f.needs?.food && f.segments.includes(seg as never) && !f.segments.includes("restaurant")).map(f => f.id);
  const check = (w: string, c: string, irs: string) => {
    const seg = segmentOf(w), ids = previewPlan(w, c).apps.map(a => a.official), st = c.split(", ")[1], want = stateFood(seg, st), k = kindOf(w);
    const wrong = [seg !== "warehouse" && seg, want.length && !want.some(id => ids.includes(id)) && `none of ${want.join("/")}`, ids.filter(restaurantStep).join(","),
      k.irs !== irs && `${k.irs} on the IRS's line 16`, /^72/.test(k.naics?.[0] ?? "") && `NAICS ${k.naics![0]}`].filter(Boolean);
    return !wrong.length || `${w} @ ${c}: ${wrong.join("; ")}`;
  };
  forEvery("food plants: a cookie, noodle or tofu factory, a food manufacturer, a co-packer, a wholesale bakery and a 食品厂 are no restaurant: the state's food manufacturer license, no health permit, manufacturing on the forms", pairs(MAKERS), ([w, c]) => check(w, c, "Manufacturing"));
  forEvery("food plants: a food, produce or seafood wholesaler, a beverage distributor and a 食品批发 are no restaurant: the state's food wholesale license, no health permit, wholesale on the forms", pairs(SELLERS), ([w, c]) => check(w, c, "Wholesale-other"));
  forEvery("food plants: The Cheesecake Factory, a bakery cafe with wholesale accounts, a coffee shop and roaster and a 饺子馆 stay food places", PLACES, w =>
    (segmentOf(w) === "restaurant" && dealsInFood(w, segmentOf(w))) || `${w}: ${segmentOf(w)}`);
  forEvery("food plants: a maker or distributor of food packaging or coffee machines and a firm that serves food plants handle no food", NOT_FOOD, w =>
    (segmentOf(w) !== "restaurant" && !dealsInFood(w, segmentOf(w)) && !kindOf(w).food) || `${w}: ${segmentOf(w)}, ${dealsInFood(w, segmentOf(w)) ? "food" : "no food"}, ${kindOf(w).activity}`);
  // the line of the IRS's SS-4 that says what the business does, filled from the signup
  forEvery("food plants: the IRS's SS-4 says Manufacturing for a food plant and Wholesale-other for a food wholesaler", [["Cookie factory", "Manufacturing"], ["Food distributor", "Wholesale-other"], ["食品厂", "Manufacturing"]] as const, ([w, want]) => {
    const p = prefill(previewPlan(w, "Austin, TX", undefined, { entity: "Sunrise Foods LLC", today: "2026-12-09" }).apps, { what: w, where: "Austin, TX", legal: "Sunrise Foods LLC", owner: "Ana Lopez", today: "2026-12-09" });
    const got = p.apps.find(a => a.official === "irs-ss4")?.fields.find(f => f.id === "l16")?.value;
    return got === want || `${w}: line 16 "${got}"`;
  });
  // the state licenses that tell a plant from a warehouse: Texas's manufacturer license goes to a warehouse only when it
  // makes food there, Wisconsin's food processing plant license to a plant as to a seller's own brand
  const has = (w: string, c: string, id: string) => previewPlan(w, c).apps.some(a => a.official === id);
  forEvery("food plants: Texas's food manufacturer license and Wisconsin's food processing plant license go to the plant, not to a food warehouse or distributor", [
    ["Cookie factory", "Houston, TX", "tx-dshs-food-mfr", true], ["Food warehouse", "Houston, TX", "tx-dshs-food-mfr", false], ["Food distributor", "Houston, TX", "tx-dshs-food-mfr", false],
    ["Food distributor", "Houston, TX", "tx-dshs-food-wholesale", true], ["Cheese factory", "Madison, WI", "wi-datcp-plant", true], ["Food distributor", "Madison, WI", "wi-datcp-plant", false],
    ["Hot sauce brand selling on Amazon", "Madison, WI", "wi-datcp-plant", true], ["Food distributor", "Madison, WI", "wi-datcp-warehouse", true]] as const, ([w, c, id, want]) =>
    has(w, c, id) === want || `${w} @ ${c}: ${id} ${want ? "missing" : "on the plan"}`);
}
// 2026-12-09 (bug hunt): the food plant fix read its words in English and Chinese only. 食品工場 and 食品卸売 got Austin's
// restaurant health permit, and a fábrica de tortillas, a distribuidora de alimentos, a grossiste alimentaire, a
// Lebensmittelfabrik, a 식품 공장 and a seafood processor no food step at all; "COOKIE FACTORY" in capitals was a snack bar.
// A ristorante, a レストラン, a 식당, a Bäckerei and a carnicería got no food step either (foodTrade, FOOD_PLACE).
{
  const PLANTS = ["食品工場", "식품 공장", "Fábrica de tortillas", "Fabrica de galletas", "Fabricante de alimentos", "Usine agroalimentaire", "Lebensmittelfabrik",
    "Großbäckerei", "Seafood processor", "Meat packer", "Fruit packing house", "Egg processor", "COOKIE FACTORY"];
  const WHOLESALE = ["食品卸売", "식품 도매", "Distribuidora de alimentos", "Mayorista de alimentos", "Grossiste alimentaire", "Lebensmittelgroßhandel", "Atacadista de alimentos"];
  const PLACES = ["Ristorante italiano", "レストラン", "식당", "카페", "Bäckerei", "Carnicería", "Tortillería", "Restaurante y distribuidora de mariscos", "Panadería y fábrica de galletas"];
  const NOT_FOOD = ["Fábrica de muebles", "Usine de meubles", "Möbelfabrik", "Distribuidora de autopartes", "Mayorista de ropa", "Usine de biscuits pour chiens", "Fabric store", "Business consulting"];
  const restaurantStep = (id?: string) => { const f = FORMS.find(x => x.id === id); return !!f && f.level !== "federal" && f.segments.includes("restaurant") && !f.segments.includes("warehouse") && !f.segments.includes("seller"); };
  const plan = (w: string) => previewPlan(w, "Austin, TX").apps.map(a => a.official);
  forEvery("food plants abroad: a food factory or processor in Japanese, Korean, Spanish, French or German, a seafood processor and a COOKIE FACTORY make food at a plant: Texas's food manufacturer license, no health permit", PLANTS, w => {
    const ids = plan(w), wrong = [segmentOf(w) !== "warehouse" && segmentOf(w), !ids.includes("tx-dshs-food-mfr") && "no tx-dshs-food-mfr", ids.filter(restaurantStep).join(","), kindOf(w).irs !== "Manufacturing" && kindOf(w).irs].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  forEvery("food plants abroad: a food wholesaler or distributor in Japanese, Korean, Spanish, French, German or Portuguese gets Texas's food wholesale license, no health permit", WHOLESALE, w => {
    const ids = plan(w), wrong = [segmentOf(w) !== "warehouse" && segmentOf(w), !ids.includes("tx-dshs-food-wholesale") && "no tx-dshs-food-wholesale", ids.filter(restaurantStep).join(","), kindOf(w).irs !== "Wholesale-other" && kindOf(w).irs].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  forEvery("food places abroad: a ristorante, a レストラン, a 식당, a Bäckerei and a carnicería are food places", PLACES, w => (segmentOf(w) === "restaurant" && dealsInFood(w, segmentOf(w))) || `${w}: ${segmentOf(w)}`);
  forEvery("food plants abroad: a furniture factory, an auto parts or clothing wholesaler and a dog biscuit plant handle no food", NOT_FOOD, w => (!dealsInFood(w, segmentOf(w)) && !kindOf(w).food) || `${w}: ${segmentOf(w)}, ${kindOf(w).activity}`);
}

// 2026-12-10 (bug hunt): a first line written in another language Placetta speaks read as no place unless its city was
// one the place box suggests. "Panadería en Houston, TX" started an account and "Panadería en Pasadena, TX" didn't;
// "Restaurante en Madrid, España", "Bäckerei in Berlin, Deutschland", "Kafe di Jakarta, Indonesia", "Mgahawa Nairobi,
// Kenya" and "Coffee shop, Jaipur" got nothing (16 of 48 such lines read), and "Pastelería en Miami Beach, FL" became a
// "Pastelería en Beach" in Miami.
{
  const START: [string, string, string][] = [
    ["Panadería en Pasadena, TX", "Panadería", "Pasadena, TX"], ["Taquería en Santa Ana, CA", "Taquería", "Santa Ana, CA"], ["Abrir una panadería en Los Ángeles, CA", "Panadería", "Los Ángeles, CA"],
    ["Salón de belleza en El Paso, TX", "Salón de belleza", "El Paso, TX"], ["Bodega en el Bronx, NY", "Bodega", "Bronx, NY"], ["Pastelería en Miami Beach, FL", "Pastelería", "Miami Beach, FL"],
    ["Restaurant à Paris, TX", "Restaurant", "Paris, TX"], ["Loja de roupas em Newark, NJ", "Loja de roupas", "Newark, NJ"], ["Tiệm nail ở Garden Grove, CA", "Tiệm nail", "Garden Grove, CA"],
    ["Panadería en Lima, Perú", "Panadería", "Lima, Peru"], ["Restaurante en Madrid, España", "Restaurante", "Madrid, Spain"], ["Restaurante en Ciudad de México, México", "Restaurante", "Mexico City, Mexico"],
    ["Tienda de ropa en Buenos Aires, Argentina", "Tienda de ropa", "Buenos Aires, Argentina"], ["Cafetería en Bogotá, Colombia", "Cafetería", "Bogotá, Colombia"],
    ["Boulangerie à Montréal, Canada", "Boulangerie", "Montréal, Canada"], ["Salon de coiffure à Abidjan, Côte d'Ivoire", "Salon de coiffure", "Abidjan, Côte d'Ivoire"],
    ["Padaria em São Paulo, Brasil", "Padaria", "São Paulo, Brazil"], ["Padaria no Rio de Janeiro, Brasil", "Padaria", "Rio de Janeiro, Brazil"], ["Restaurante em Lisboa, Portugal", "Restaurante", "Lisbon, Portugal"],
    ["Ristorante in Milano, Italia", "Ristorante", "Milan, Italy"], ["Pizzeria a Roma, Italia", "Pizzeria", "Rome, Italy"], ["Bäckerei in Berlin, Deutschland", "Bäckerei", "Berlin, Germany"],
    ["Restaurant in Wien, Österreich", "Restaurant", "Vienna, Austria"], ["Bakkerij in Amsterdam, Nederland", "Bakkerij", "Amsterdam, Netherlands"], ["Restaurant te Rotterdam, Nederland", "Restaurant", "Rotterdam, Netherlands"],
    ["Kafé i Stockholm, Sverige", "Kafé", "Stockholm, Sweden"], ["Bageri i København, Danmark", "Bageri", "Copenhagen, Denmark"], ["Ravintola Helsinki, Suomi", "Ravintola", "Helsinki, Finland"],
    ["Quán cà phê tại Hà Nội, Việt Nam", "Quán cà phê", "Hanoi, Vietnam"], ["Nhà hàng ở Sài Gòn, Việt Nam", "Nhà hàng", "Ho Chi Minh City, Vietnam"], ["Kafe di Jakarta, Indonesia", "Kafe", "Jakarta, Indonesia"],
    ["Restoran di Kuala Lumpur, Malaysia", "Restoran", "Kuala Lumpur, Malaysia"], ["Panaderya sa Manila, Pilipinas", "Panaderya", "Manila, Philippines"], ["Lokanta İstanbul, Türkiye", "Lokanta", "Istanbul, Türkiye"],
    ["Mgahawa Nairobi, Kenya", "Mgahawa", "Nairobi, Kenya"], ["Mgahawa katika Dar es Salaam, Tanzania", "Mgahawa", "Dar es Salaam, Tanzania"], ["Gidan abinci a Kano, Nigeria", "Gidan abinci", "Kano, Nigeria"],
    ["Coffee shop, Jaipur", "Coffee shop", "Jaipur, India"]];
  // lines in English whose words only look like those: a name with "en", "a" or "di" in it, a place inside a sentence,
  // and a country alone after a comma, read as they did
  const SAME: [string, string | null][] = [["Una Pizza Napoletana in New York, NY", "Una Pizza Napoletana | New York, NY"], ["Studio A Dallas, TX", "Studio A | Dallas, TX"],
    ["Casa en el Mar restaurant in Miami, FL", "Casa en el Mar restaurant | Miami, FL"], ["Pizzeria di Napoli in Brooklyn, NY", "Pizzeria di Napoli | Brooklyn, NY"], ["Café au lait shop, Boston, MA", "Café au lait shop | Boston, MA"],
    ["Pain au chocolat bakery in Austin, TX", "Pain au chocolat bakery | Austin, TX"], ["Café chez Maurice in Lyon, France", "Café chez Maurice | Lyon, France"],
    ["A dumpling restaurant with a full kitchen, Paris, France", "Dumpling restaurant with a full kitchen | Paris, France"], ["A tea shop (our company is a Delaware LLC), Lima, Peru", "Milk tea | Lima, Peru"],
    ["Deli, Jordan", null], ["Pet grooming, Jersey", null], ["Turkey sandwich shop, Turkey", null], ["Bakery, Reading", null], ["Gift shop, Male", null], ["Restaurante en Maurice", null]];
  forEvery("first line: a business and its place written in Spanish, Portuguese, French, Italian, German, Dutch, Nordic, Finnish, Vietnamese, Indonesian, Malay, Filipino, Turkish, Swahili or Hausa starts an account there, named in its own words", START, ([t, what, where]) => {
    const r = readStart(t);
    return (!!r && r.what === what && r.where === where) || `${t}: ${r ? `${r.what} | ${r.where}` : "not read"}`;
  });
  forEvery("first line: an English line whose words only look like another language's (Una Pizza, Casa en el Mar, Pizzeria di Napoli, a full kitchen, Paris) or ends in a country alone reads as it did", SAME, ([t, want]) => {
    const r = readStart(t), got = r ? `${r.what} | ${r.where}` : null;
    return got === want || `${t}: ${got ?? "not read"}`;
  });
}

// 2026-12-10 (bug hunt): the food test read English, Chinese, Spanish, French, Italian, German and a few Japanese and
// Korean words. A padaria in Newark, a nhà hàng in Houston, a restoran in Jakarta, a ravintola, a ресторан, a مطعم, a ढाबा,
// a ร้านอาหาร, a パン屋 or a 커피숍 got no food step (17 of 128 such words were food places, 57 of 384 plans had a food
// step), and an English "bake shop" or "bakehouse" none either. A pâtisserie, a taquería, a ristorante, a Bäckerei, a
// 레스토랑 or a カフェ got the steps but went on its forms as a retail store (2 of 128 had a food kind), with no chip.
{
  // a traiteur is a caterer ("traiteur [qui livre]: caterer", Larousse's French-English dictionary, read 2026-12-10);
  // until the caterer kind came on 2026-12-10 this list expected a full-service restaurant
  const WORDS: [string, string][] = [
    ["Bake shop", "bakery"], ["Bakehouse", "bakery"], ["Pâtisserie", "bakery"], ["Taquería", "restaurant"], ["Pizzería", "restaurant"], ["Heladería", "dessert"],
    ["Ristorante italiano", "restaurant"], ["Bäckerei", "bakery"], ["레스토랑", "restaurant"], ["빵집", "bakery"], ["카페", "coffee"], ["レストラン", "restaurant"], ["カフェ", "coffee"],
    ["Padaria", "bakery"], ["Lanchonete", "restaurant"], ["Pizzaria", "restaurant"], ["Churrascaria", "restaurant"], ["Sorveteria", "dessert"], ["Boteco", "bar"],
    ["Lonchería", "restaurant"], ["Marisquería", "restaurant"], ["Juguería", "dessert"], ["Repostería", "bakery"], ["Traiteur", "caterer"], ["Salon de thé", "tea"],
    ["Panetteria", "bakery"], ["Pasticceria", "bakery"], ["Rosticceria", "restaurant"], ["Konditorei", "bakery"], ["Imbiss", "restaurant"], ["Gaststätte", "restaurant"],
    ["Kneipe", "bar"], ["Eisdiele", "dessert"], ["Kaffeehaus", "coffee"], ["Bakkerij", "bakery"], ["Snackbar", "restaurant"], ["IJssalon", "dessert"], ["Kroeg", "bar"],
    ["Restaurang", "restaurant"], ["Bageri", "bakery"], ["Kafé", "coffee"], ["Gatekjøkken", "restaurant"], ["Ravintola", "restaurant"], ["Kahvila", "coffee"], ["Leipomo", "bakery"],
    ["Restoran", "restaurant"], ["Lokanta", "restaurant"], ["Fırın", "bakery"], ["Kebapçı", "restaurant"], ["Meyhane", "bar"], ["Çay ocağı", "tea"],
    ["Rumah makan", "restaurant"], ["Warung makan", "restaurant"], ["Kedai kopi", "coffee"], ["Toko roti", "bakery"], ["Karinderya", "restaurant"], ["Panaderya", "bakery"],
    ["Nhà hàng", "restaurant"], ["Quán ăn", "restaurant"], ["Quán cà phê", "coffee"], ["Tiệm bánh", "bakery"], ["Trà sữa", "tea"], ["Quán nhậu", "bar"],
    ["Mgahawa", "restaurant"], ["Gidan abinci", "restaurant"], ["ምግብ ቤት", "restaurant"], ["Ресторан", "restaurant"], ["Кафе", "coffee"], ["Пекарня", "bakery"], ["Бар", "bar"],
    ["مطعم", "restaurant"], ["مقهى", "coffee"], ["مخبز", "bakery"], ["रेस्टोरेंट", "restaurant"], ["ढाबा", "restaurant"], ["বেকারি", "bakery"], ["உணவகம்", "restaurant"],
    ["ร้านอาหาร", "restaurant"], ["ร้านกาแฟ", "coffee"], ["パン屋", "bakery"], ["焼肉店", "restaurant"], ["커피숍", "coffee"], ["제과점", "bakery"], ["술집", "bar"]];
  // what only shares a word with them: a grocery stall, a phone credit stall, a university department, a barbershop
  const NOT_FOOD = ["Toko kelontong", "Warung pulsa", "Warung kelontong", "Kedai runcit", "Кафедра физики", "Барбершоп", "Firing range", "Bakery equipment repair", "Bar exam prep"];
  const foodStep = (w: string) => previewPlan(w, "Houston, TX").apps.some(a => { const f = FORMS.find(x => x.id === a.official); return !!f && f.level !== "federal" && f.segments.includes("restaurant") && !f.segments.includes("retail"); });
  forEvery("food words: a restaurant, café, tea house, bakery, sweet shop or bar named in any language Placetta speaks gets Houston's food steps, its own kind on the forms and the first screen's food chip", WORDS, ([w, key]) => {
    const k = kindOf(w), wrong = [segmentOf(w) !== "restaurant" && segmentOf(w), k.key !== key && `kind ${k.key}`, !k.naics && "no NAICS code", !readLine(w).sell && "no chip", !foodStep(w) && "no food step in Houston",
      (key === "bar") !== sellsAlcohol(w) && `alcohol ${sellsAlcohol(w)}`].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  // a grocery stall sells food to take home: since 2026-12-10 it goes on the forms as a convenience store (445131), with
  // the food permit a shop that sells food gets, and is still no place that serves food
  const STALLS = new Set(["Toko kelontong", "Warung kelontong", "Kedai runcit"]);
  forEvery("food words: a phone credit stall, a university department, a barbershop or a firing range is no food place in any language, and a grocery stall is a convenience store", NOT_FOOD, w =>
    (segmentOf(w) !== "restaurant" && !sellsAlcohol(w) && (STALLS.has(w) ? kindOf(w).key === "convenience" : !kindOf(w).food)) || `${w}: ${segmentOf(w)}, ${kindOf(w).key}, alcohol ${sellsAlcohol(w)}`);
}

// 2026-12-10 (bug hunt): the test for a business that only works for food places (a consultant, a software maker, an
// equipment seller, a cleaner, a bookkeeper) read English, Chinese and a few Spanish and French words. A "Consulente per
// ristoranti", "Equipos para panadería", "Restaurantsoftware", "Konsultan restoran", "Tư vấn nhà hàng", 飲食店コンサルティング
// or 식당 컨설팅 got a restaurant's health permit, plan review and food handler steps in Houston (16 of 46 such lines). The
// first screen's Grocery chip read "market" inside any word, so a marketing agency and a market research firm showed it.
{
  const SERVES_FOOD = [
    "Consultoría para restaurantes", "Consultoria para restaurantes", "Consultoria de restaurantes", "Consultoria para padarias",
    "Asesoría gastronómica", "Conseil en restauration", "Conseil pour restaurants", "Consulente per ristoranti", "Restaurantberatung",
    "Gastronomieberatung", "Beratung für Cafés", "Software para restaurantes", "Software de gestión para restaurantes", "Logiciel pour restaurants",
    "Marketing para restaurantes", "Marketing digital para cafeterías", "Agencia de marketing para restaurantes",
    "Fotografía de comida para restaurantes", "Contabilidad para restaurantes", "Limpieza de restaurantes", "Limpieza de cocinas industriales",
    "Reparación de equipos de panadería", "Equipos para panadería", "Maquinaria para panaderías", "Venta de equipo para restaurantes",
    "Diseño de interiores para cafeterías", "Nettoyage de restaurants", "Entretien de cuisines professionnelles", "Reinigung für Restaurants",
    "Bäckereimaschinen", "Restaurantsoftware", "Konsultan restoran", "Jasa konsultan kafe", "Tư vấn nhà hàng", "Phần mềm quản lý nhà hàng",
    "飲食店コンサルティング", "レストラン向けソフトウェア", "飲食店専門の会計事務所", "식당 컨설팅", "음식점 마케팅 대행", "餐厅咨询", "餐饮管理软件", "餐廳顧問", "Restaurant consulting", "Restaurant software",
    "Bakery equipment repair"];
  // food places whose words look like those: a restaurant named for its owner Tú Vân, a yogurt shop (sữa chua), a team's
  // bar, a robot café, a 수리취떡 rice cake shop
  const STILL_FOOD = ["Quán ăn Tú Vân", "Phở Tú Vân", "Tú Vân Restaurant", "Tiệm sữa chua", "Quán sữa chua", "Bar del equipo", "机器人餐厅", "機器人咖啡", "수리취떡집"];
  const GROCERY = ["Supermarket", "Minimarket", "Mini market", "Hypermarket", "Farmers market stall", "Fish market", "Grocery store", "超市"];
  const NOT_GROCERY = ["Marketing agency", "Digital marketing agency", "Restaurant marketing agency", "Marketing firm in Houston", "Market research firm", "Flea market booth",
    "Stock market newsletter", "Online marketplace", "Art market booth"];
  const foodStep = (w: string) => previewPlan(w, "Houston, TX").apps.some(a => { const f = FORMS.find(x => x.id === a.official); return !!f && f.level !== "federal" && f.segments.includes("restaurant") && !f.segments.includes("retail"); });
  const foodChip = (w: string) => ["Restaurant", "Coffee", "Milk tea", "Bakery and desserts"].includes(readLine(w).sell);
  forEvery("food words: a consultant, software maker, equipment seller, cleaner or bookkeeper for food places, named in any language Placetta speaks, gets no food steps, no food kind and no food chip", SERVES_FOOD, w => {
    const wrong = [segmentOf(w) === "restaurant" && "restaurant segment", kindOf(w).food && `kind ${kindOf(w).key}`, foodChip(w) && `chip ${readLine(w).sell}`, foodStep(w) && "a food step in Houston"].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  forEvery("food words: a restaurant named Tú Vân, a yogurt shop, a team's bar, a robot café and a rice cake shop stay food places with food steps", STILL_FOOD, w =>
    (segmentOf(w) === "restaurant" && foodStep(w)) || `${w}: ${segmentOf(w)}, food step ${foodStep(w)}`);
  forEvery("first screen: a grocery, a supermarket or a food market shows the Grocery chip", GROCERY, w => readLine(w).sell === "Grocery" || `${w}: ${readLine(w).sell || "no chip"}`);
  forEvery("first screen: a marketing agency, a market research firm, a flea or art market booth, a stock market newsletter or an online marketplace shows no Grocery chip", NOT_GROCERY, w =>
    readLine(w).sell !== "Grocery" || `${w}: Grocery`);
}

// 2026-12-10 (bug hunt): a store that sells food to take home read as one only in English and Chinese, and by a few
// words. A fishmonger, a produce stand, a corner store, an açougue, a Metzgerei, a 八百屋 or a 편의점 got no food permit (29 of
// 91 such stores had one in Houston), and a butcher, a candy store or a cheese shop went on the forms as a retail store
// with no NAICS code (6 of 91 had a food kind). A butcher block maker, a cheese grater store and a chocolate Labrador
// breeder got a food permit, and a stock market newsletter went on the forms as a supermarket.
{
  const STORES: [string, string][] = [
    ["Butcher shop", "meat"], ["Butcher", "meat"], ["Meat market", "meat"], ["Halal butcher", "meat"], ["Carnicería", "meat"],
    ["Carniceria La Michoacana", "meat"], ["Açougue", "meat"], ["Boucherie", "meat"], ["Macelleria", "meat"], ["Metzgerei", "meat"],
    ["Fleischerei", "meat"], ["Slagerij", "meat"], ["Kasap", "meat"], ["Toko daging", "meat"], ["Tiệm thịt", "meat"], ["Мясная лавка", "meat"],
    ["ملحمة", "meat"], ["精肉店", "meat"], ["肉屋", "meat"], ["肉铺", "meat"], ["정육점", "meat"], ["Fish market", "fish"], ["Fishmonger", "fish"],
    ["Seafood market", "fish"], ["Pescadería", "fish"], ["Peixaria", "fish"], ["Poissonnerie", "fish"], ["Pescheria", "fish"],
    ["Fischgeschäft", "fish"], ["Viswinkel", "fish"], ["Balıkçı", "fish"], ["Рыбный магазин", "fish"], ["魚屋", "fish"], ["鮮魚店", "fish"],
    ["水产店", "fish"], ["생선가게", "fish"], ["Produce stand", "produce"], ["Fruit and vegetable store", "produce"], ["Fruit stand", "produce"],
    ["Greengrocer", "produce"], ["Frutería", "produce"], ["Verdulería", "produce"], ["Hortifruti", "produce"], ["Primeur", "produce"],
    ["Fruttivendolo", "produce"], ["Obst- und Gemüseladen", "produce"], ["Groenteboer", "produce"], ["Manav", "produce"], ["八百屋", "produce"],
    ["青果店", "produce"], ["水果店", "produce"], ["과일가게", "produce"], ["Candy store", "candy"], ["Candy shop", "candy"], ["Chocolate shop", "candy"],
    ["Chocolatier", "candy"], ["Confectionery", "candy"], ["Dulcería", "candy"], ["Chocolatería", "candy"], ["Confiserie", "candy"],
    ["Chocolaterie", "candy"], ["Bombonería", "candy"], ["Süßwarenladen", "candy"], ["Şekerci", "candy"], ["駄菓子屋", "candy"], ["糖果店", "candy"],
    ["Cheese shop", "specialtyfood"], ["Fromagerie", "specialtyfood"], ["Quesería", "specialtyfood"], ["Käseladen", "specialtyfood"],
    ["Spice shop", "specialtyfood"], ["Specialty food store", "specialtyfood"], ["Gourmet food shop", "specialtyfood"],
    ["Charcuterie shop", "specialtyfood"], ["Convenience store", "convenience"], ["Corner store", "convenience"], ["Bodega", "convenience"],
    ["Minisuper", "convenience"], ["Tienda de abarrotes", "convenience"], ["Abarrotes", "convenience"], ["Toko kelontong", "convenience"],
    ["Sari-sari store", "convenience"], ["Tạp hóa", "convenience"], ["コンビニ", "convenience"], ["便利店", "convenience"], ["편의점", "convenience"],
    ["Supermarket", "grocery"], ["Grocery store", "grocery"], ["Asian grocery store", "grocery"], ["Tortillería", "tortilla"],
    ["Tortilla shop", "tortilla"]];
  const NOT_STORES = ["Fishing charter", "Fishing tackle shop", "Tropical fish store", "Aquarium fish shop", "Butcher block countertops", "Butcher paper supplier", "Deli slicer repair",
    "Meat smoker store", "Chocolate Labrador breeder", "Fruit fly control", "Video production company", "Spice Girls tribute band", "Cheese grater store",
    "Convenience store robbery lawyer", "Stock market newsletter", "Flea market booth", "Marketing agency"];
  const FOOD_ROW = /\bfood\b|health permit|食品/i;
  const foodRows = (w: string) => previewPlan(w, "Houston, TX", undefined, { today: "2026-12-10" }).apps.filter(a => FOOD_ROW.test(a.name.en)).length;
  forEvery("food stores: a butcher, fishmonger, produce stand, candy store, cheese shop, corner store, grocery or tortillería named in any language Placetta speaks gets its own kind and NAICS code on the forms, Houston's food permit and the Grocery chip", STORES, ([w, key]) => {
    const k = kindOf(w), wrong = [k.key !== key && `kind ${k.key}`, !k.naics && "no NAICS code", !foodRows(w) && "no food permit in Houston", readLine(w).sell !== "Grocery" && `chip ${readLine(w).sell || "none"}`].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  forEvery("food stores: a fishing charter, an aquarium fish shop, a butcher block maker, a meat smoker store, a chocolate Labrador breeder, a cheese grater store or a stock market newsletter gets no food kind, no food permit and no Grocery chip", NOT_STORES, w => {
    const wrong = [kindOf(w).food && `kind ${kindOf(w).key}`, foodRows(w) > 0 && "a food permit in Houston", readLine(w).sell === "Grocery" && "the Grocery chip"].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
}

// 2026-12-10 (bug hunt): tea and coffee words. A 喫茶店 (a coffee shop) and a 茶餐厅 (a Hong Kong diner) went on the forms
// as a milk tea shop, and a tea room, a teahouse, an afternoon tea or a Turkish çay bahçesi as a retail store with no
// NAICS code. A store that sells tea leaves or coffee beans to take home got a restaurant's plan review in Houston, or no
// food permit at all (a Teeladen, a "Tienda de té"): 0 of 44 such lines were planned right. Tea towels, tea lights, a
// tea set store, a coffee mug printer, a tea ceremony class and a café racer garage got a restaurant's food steps.
{
  const SERVES: [string, string][] = [
    ["喫茶店", "coffee"], ["純喫茶", "coffee"], ["吃茶店", "coffee"], ["喫茶 ルノアール", "coffee"], ["茶餐厅", "restaurant"], ["茶餐廳", "restaurant"],
    ["港式茶餐厅", "restaurant"], ["Tea room", "tea"], ["Tea garden", "tea"], ["Tea parlor", "tea"], ["Tea salon", "tea"],
    ["Çay bahçesi", "tea"], ["Çay evi", "tea"]];
  const LEAF = [
    "Loose leaf tea shop", "Loose leaf tea store", "Tea store", "Tea merchant", "Specialty tea store", "Coffee bean shop",
    "Coffee bean store", "Coffee beans store", "Whole bean coffee store", "Coffee and tea store", "Teeladen", "Teehandel",
    "Teegeschäft", "Tienda de té", "Tienda de café en grano", "Boutique de thé", "Loja de chá", "Negozio di tè", "Theewinkel",
    "茶叶店", "茶葉店", "茶叶专卖店", "茶庄", "茶莊", "茶行", "咖啡豆店", "コーヒー豆専門店", "珈琲豆屋", "日本茶専門店", "茶葉専門店", "원두 판매점"];
  const NOT_TEA = [
    "Tea towel shop", "Tea light candle maker", "Tea tree oil soap", "Tea set store", "Coffee mug printing", "Coffee grinder store",
    "Tea ceremony classes", "茶道教室", "Cafe racer motorcycle shop", "Café racer garage", "Cafe racer parts store", "咖啡杯定制"];
  const STILL: [string, string][] = [
    ["Tea shop", "tea"], ["Coffee shop", "coffee"], ["Cafe Racer Coffee", "coffee"], ["Cafe racer", "coffee"], ["Afternoon tea sets", "tea"],
    ["Coffee shop and coffee mugs", "coffee"], ["Tea store and tea bar", "tea"], ["Coffee bean store and café", "coffee"],
    ["Milk tea store", "tea"], ["Bubble tea store", "tea"], ["奶茶店", "tea"], ["茶馆", "tea"], ["咖啡店", "coffee"], ["カフェ", "coffee"],
    ["Teestube", "tea"], ["Salon de thé", "tea"], ["Tea house", "tea"], ["Cat cafe", "coffee"], ["Tienda de café", "coffee"],
    ["Coffee roaster", "coffee"], ["Teahouse", "tea"], ["Boba tea shop", "tea"]];
  const houston = (w: string) => previewPlan(w, "Houston, TX", undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const permit = (w: string) => houston(w).some(id => /food/.test(id));
  forEvery("tea and coffee: a 喫茶店, a 茶餐厅, a tea room, a teahouse or a çay bahçesi is the café, diner or tea house it is, with Houston's food permit, and so is a tea shop, a café named Cafe Racer or a bean store with an espresso bar", [...SERVES, ...STILL], ([w, key]) => {
    const k = kindOf(w), wrong = [segmentOf(w) !== "restaurant" && `read as ${segmentOf(w)}`, k.key !== key && `kind ${k.key}`, !permit(w) && "no food permit in Houston"].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  forEvery("tea and coffee: a store that sells tea leaves or coffee beans, named in any language Placetta speaks, is a specialty food store, planned in Houston as a cheese shop is (its food permit, no restaurant steps), with the Grocery chip", LEAF, w => {
    const k = kindOf(w), wrong = [segmentOf(w) !== "retail" && `read as ${segmentOf(w)}`, k.key !== "specialtyfood" && `kind ${k.key}`, k.naics?.[0] !== "445298" && `NAICS ${k.naics?.[0] ?? "none"}`,
      !permit(w) && "no food permit in Houston", houston(w).join() !== houston("Cheese shop").join() && "not planned as a cheese shop in Houston", readLine(w).sell !== "Grocery" && `chip ${readLine(w).sell || "none"}`].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  forEvery("tea and coffee: tea towels, tea lights, tea tree oil soap, a tea set store, a coffee mug printer, a tea ceremony class or a café racer garage gets no food kind, no food permit and no food chip", NOT_TEA, w => {
    const wrong = [segmentOf(w) === "restaurant" && "read as a restaurant", kindOf(w).food && `kind ${kindOf(w).key}`, permit(w) && "a food permit in Houston",
      ["Coffee", "Milk tea", "Restaurant", "Grocery", "Bakery and desserts"].includes(readLine(w).sell) && `chip ${readLine(w).sell}`].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
}

// 2026-12-10 (bug hunt): a food store got "we'll confirm with the health department" in nine places whose own food permit
// the library holds. Houston's food dealer's permit, San Antonio's, Fort Worth's, Dallas's and Austin's food permits, and
// Los Angeles, Orange, San Diego and Maricopa counties' health permits went to restaurants alone, though each agency's own
// page says a grocery, a market or any place that sells food needs one too (Dallas: "Food establishment permits are
// required for restaurants, bars, grocery stores, schools, and other retail food establishments"). Each now goes to a store
// that sells food, with the plan review where the store builds out; a store that sells no food still gets none. And
// Dallas's application left its "Type of Food Establishment" box empty for a restaurant as for a grocery: the label was
// read as the food types line first, and what the place sells is none of the form's boxes
{
  const WHERE: [string, string[], string[]][] = [
    ["Houston, TX", ["hou-food-dealer"], ["hou-plan-review"]], ["San Antonio, TX", ["sat-food"], []], ["Fort Worth, TX", ["ftw-food-permit"], ["ftw-plan-review"]],
    ["Dallas, TX", ["dal-food-permit"], []], ["Austin, TX", ["aus-food-preopening", "aus-food-permit"], ["aus-food-plan-review"]],
    ["Los Angeles, CA", ["lac-health-permit"], ["lac-plan-check"]], ["Arcadia, CA", ["lac-health-permit"], ["lac-plan-check"]], ["Irvine, CA", ["oc-health-permit"], ["oc-plan-check"]],
    ["San Diego, CA", ["sdc-health-permit"], ["sdc-plan-check"]], ["Phoenix, AZ", ["mc-food-permit"], ["mc-plan-review"]],
  ];
  const STORES = ["Grocery store", "超市", "Asian grocery store", "Butcher shop", "Cheese shop", "Convenience store", "Spice shop", "Candy store", "Loose leaf tea shop", "Supermercado"];
  const NOT = ["Clothing store", "Hardware store", "Phone repair shop", "Bookstore", "Kitchen supply store"];
  const ids = (w: string, c: string, buildout: boolean) => previewPlan(w, c, undefined, { today: "2026-12-10", buildout }).apps.map(a => a.official ?? a.id);
  const ALL = new Set(WHERE.flatMap(([, p, r]) => [...p, ...r]));
  forEvery("food stores: in Houston, San Antonio, Fort Worth, Dallas, Austin and Los Angeles, Orange, San Diego and Maricopa counties, a grocery, a 超市, a butcher, a cheese shop or a convenience store gets the agency's own food permit, and its plan review where it builds out, as a restaurant does, never a row that says Odelia will confirm who issues it",
    WHERE.flatMap(([c, permit, plan]) => STORES.map(w => [w, c, permit, plan] as const)), ([w, c, permit, plan]) => {
      const got = ids(w, c, true), bare = ids(w, c, false), miss = [...permit, ...plan].filter(id => !got.includes(id));
      const wrong = [miss.length && `missing ${miss.join(",")}`, got.some(id => /^pv-g-(food-permit|plan-review)$/.test(id)) && "a we'll-confirm food row",
        plan.some(id => bare.includes(id)) && "plan review with no build-out", !permit.every(id => bare.includes(id)) && "no permit without a build-out"].filter(Boolean);
      return !wrong.length || `${w} @ ${c}: ${wrong.join("; ")}`;
    });
  forEvery("food stores: a clothing store, a hardware store, a phone repair shop, a bookstore or a kitchen supply store in those places gets none of their food permits or plan reviews",
    WHERE.flatMap(([c]) => NOT.map(w => [w, c] as const)), ([w, c]) => {
      const extra = ids(w, c, true).filter(id => ALL.has(id) || /^pv-g-(food-permit|plan-review)$/.test(id));
      return !extra.length || `${w} @ ${c}: ${extra.join(",")}`;
    });
  // the form's own box for a food store: Dallas's "Grocery", Austin's "Supermarket" and "Convenience Store"
  const box = (w: string, c: string, id: string, field: string) => prefill(previewPlan(w, c, undefined, { entity: "Sunrise Foods LLC", today: "2026-12-10" }).apps,
    { what: w, where: c, legal: "Sunrise Foods LLC", owner: "Ana Lopez", today: "2026-12-10" }).apps.find(a => a.official === id)?.fields.find(f => f.id === field)?.value;
  forEvery("food stores: Dallas's food permit application says Grocery for a grocery and Restaurant for a restaurant, Austin's says Supermarket for a grocery and Convenience Store for a convenience store",
    [["Grocery store", "Dallas, TX", "dal-food-permit", "type_of_food_establishment", "Grocery"], ["Grocery store", "Austin, TX", "aus-food-permit", "type", "Supermarket"],
      ["Convenience store", "Austin, TX", "aus-food-permit", "type", "Convenience Store"], ["Restaurant", "Austin, TX", "aus-food-permit", "type", "Restaurant"],
      ["Restaurant", "Dallas, TX", "dal-food-permit", "type_of_food_establishment", "Restaurant"]] as const,
    ([w, c, id, field, want]) => { const got = box(w, c, id, field); return got === want || `${w} @ ${c}: ${id} ${field} "${got ?? ""}"`; });
}

// 2026-12-10 (bug hunt): a drinking place was read from the singular "bar" in English, so 87 of these 88 lines went on
// the forms as a shop: "Wine bars", "Pubs", "Nightclub", "Drinking places (alcoholic beverages)" (NAICS 722410's own
// title), "Bares", "Discoteca", "Boîte de nuit", "Nachtclub", "Ночной клуб", "ملهى ليلي", "ナイトクラブ", "夜店", "나이트클럽"
// and "포차" got no food permit in Houston, and 62 of them no alcohol step at all (23 only "we'll confirm"). And the plural
// "bars" the readers did take sold alcohol for gold, steel, pull-up, lemon, monkey, roll and tow bars. Drinking places are
// now read in the plural and in every language Placetta speaks, from one list (DRINKING_PLACES in src/forms/registry.ts),
// with the goods that share the word read out (GOODS_BAR)
{
  const POS = [
    "Wine bars", "Sports bars", "Bars", "Dive bars", "Tapas bars", "Hookah bars", "Karaoke bars", "Piano bars", "Rooftop bars", "Hotel bars", "Beach bars", "Gin bars",
    "Whiskey bars", "Beer bars", "Sake bars", "Champagne bars", "Cigar bars", "Bars and grills", "Pubs", "Irish pubs", "Pubs and bars", "Bars and nightclubs",
    "Gay bars", "Neighborhood bars", "Drinking places (alcoholic beverages)", "Drinking place", "Nightclub", "Night club", "Nightclubs", "Nightclub and lounge", "Bares",
    "Bares de tapas", "Bar de copas", "Discoteca", "Discotecas", "Boîte de nuit", "Discothèque", "Bars à vin", "Nachtclub", "Diskothek", "Weinbar", "Cocktailbar",
    "Wijnbar", "Nattklubb", "Natklub", "Vinbar", "Yökerho", "Pubi", "Gece kulübü", "Barlar", "Kelab malam", "Klub malam", "Diskotek", "Hộp đêm", "Vũ trường",
    "Ночной клуб", "Бары", "ملهى ليلي", "حانة", "नाइट क्लब", "पब", "ไนท์คลับ", "ผับ", "บาร์", "ナイトクラブ", "バー", "ショットバー", "ワインバー", "カクテルバー", "夜店", "夜总会", "夜總會", "清吧",
    "酒馆", "小酒馆", "酒館", "迪厅", "나이트클럽", "와인바", "칵테일바", "펍", "주점", "포차", "Boate", "Danceteria", "Birreria", "Locale notturno", "পানশালা"];
  const CTL = [
    "Candy bars", "Granola bars", "Protein bars", "Chocolate bars", "Gold bars", "Silver bars", "Steel bars", "Pull-up bars", "Towel bars", "Grab bars", "Light bars",
    "Sound bars", "Lemon bars", "Soap bars", "Bar exams", "Nail bars", "Brow bars", "Blow dry bars", "Oxygen bars", "Bar stools", "Monkey bars", "Roll bars", "Tow bars",
    "Juice bars", "Salad bars", "Golf club", "Book club", "Country club", "Fan club", "Lounge chairs", "Night shift cleaning", "Disco ball rental", "Bar code scanners",
    "Barbershops", "サーバー保守", "ハンバーガー", "バーバー", "バーベキュー", "网吧", "书吧", "水吧", "酒店", "골프 클럽", "북클럽", "펍지 대회", "บาร์บีคิว", "บาร์เบอร์", "पब्लिक स्कूल",
    "Public relations", "Publishing house", "Pubic hair waxing", "Nightclub promoter", "Nightclub DJ services", "Bar consulting"];
  const ids = (w: string) => previewPlan(w, "Houston, TX", undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string) => `${w}: ${segmentOf(w)}, kind ${kindOf(w)?.key ?? "none"}, ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}, ${ids(w).filter(id => /alcohol|tabc|food/.test(id)).join(",") || "no alcohol or food step"}`;
  forEvery("bars: a plural bar or pub, a nightclub and a drinking place in any language Placetta speaks is a food place that pours alcohol, with Texas's TABC permit and Houston's food dealer's permit on its plan",
    POS, w => { const got = ids(w); return (segmentOf(w) === "restaurant" && /^(bar|restaurant)$/.test(kindOf(w)?.key ?? "") && got.includes("pv-tx-tabc") && got.includes("pv-hou-food-dealer")) || read(w); });
  forEvery("bars: gold, steel, pull-up, lemon or granola bars, a juice or nail bar, a golf club, a nightclub promoter, 网吧 and バーベキュー pour no alcohol and are no drinking place",
    CTL, w => { const got = ids(w); return (!sellsAlcohol(w) && !got.includes("pv-tx-tabc") && !got.includes("pv-g-alcohol") && kindOf(w)?.key !== "bar") || read(w); });
}

// 2026-12-10 (bug hunt): a factory got a factory's air and stormwater filings (South Coast AQMD's permit to operate and
// California's industrial stormwater permit in Los Angeles, Texas's multi-sector stormwater permit, Georgia's air permit
// and stormwater permit) by its English and Chinese names only. A Fábrica de muebles, a Maquiladora, an Usine textile, a
// Möbelfabrik, a Fabryka mebli, a Швейная фабрика, a Mobilya fabrikası, a مصنع ملابس, a कपड़ा कारखाना, a Nhà máy may mặc,
// a โรงงานเสื้อผ้า, a Pabrik garmen, a 縫製工場, a 가구 공장 or a 家具工廠 got none (76 of these 78), and 74 started no account
// from the first line; a "Factory outlet", a "Nike factory store", "Factory direct mattresses", a "Furniture factory
// outlet" or a 工厂直销店 got the air permit, and a 汽车修理工厂 lost the repair shop's registration to it. Now the factory
// words of every language Placetta speaks are in FACTORY_WORDS and the store words for what a factory made in
// FACTORY_STORE (src/forms/sectors.ts), a repair shop is none (autoShop), the plan's path reads them (segmentOf,
// src/forms/registry.ts), and the first line reads the factory words (src/plan/line.ts)
{
  const FACTORY = [
    "Fábrica de muebles", "Fábrica de ropa", "Fábrica de zapatos", "Fábrica de jabones", "Fábrica de plásticos", "Fábrica de velas", "Planta de producción", "Planta procesadora de metales", "Maquiladora", "Planta de manufactura",
    "Fábrica de móveis", "Fábrica de calçados", "Fábrica de roupas", "Usine de meubles", "Usine textile", "Usine de cosmétiques", "Atelier de fabrication", "Unité de production", "Fabbrica di mobili", "Fabbrica di scarpe",
    "Stabilimento produttivo", "Manifattura tessile", "Möbelfabrik", "Textilfabrik", "Kerzenfabrik", "Produktionsstätte", "Meubelfabriek", "Kaarsenfabriek", "Tekstilfabrik", "Møbelfabrikk",
    "Huonekalutehdas", "Fabryka mebli", "Zakład produkcyjny", "Wytwórnia świec", "Мебельная фабрика", "Швейная фабрика", "Завод пластмасс", "Производственный цех", "Швейный цех", "Меблева фабрика",
    "Mobilya fabrikası", "Tekstil fabrikası", "İmalathane", "Üretim tesisi", "Εργοστάσιο επίπλων", "Βιοτεχνία ρούχων", "مصنع أثاث", "مصنع ملابس", "کارخانه مبلمان", "کارگاه تولیدی پوشاک",
    "گارمنٹس فیکٹری", "מפעל רהיטים", "फर्नीचर फैक्ट्री", "कपड़ा कारखाना", "গার্মেন্টস কারখানা", "ફર્નિચર ફેક્ટરી", "ஆடை தொழிற்சாலை", "ఫర్నిచర్ ఫ్యాక్టరీ", "ಪೀಠೋಪಕರಣ ಕಾರ್ಖಾನೆ", "ഫർണിച്ചർ ഫാക്ടറി",
    "Nhà máy may mặc", "Xưởng sản xuất đồ gỗ", "Xưởng may", "โรงงานเฟอร์นิเจอร์", "โรงงานเสื้อผ้า", "Pabrik garmen", "Pabrik mebel", "Konveksi", "Kilang perabot", "Pabrika ng damit",
    "Kiwanda cha samani", "የልብስ ፋብሪካ", "家具工場", "縫製工場", "가구 공장", "의류 제조공장", "家具工廠", "服裝工廠"];
  const NOT = [
    "Tienda de fábrica", "Outlet de fábrica", "Muebles a precio de fábrica", "Venta directa de fábrica", "Fabrikverkauf", "Magasin d'usine", "Spaccio aziendale", "Loja de fábrica", "Fabrika satış mağazası", "Factory outlet",
    "Nike factory store", "Factory direct mattresses", "Furniture factory outlet", "工厂直销店", "厂家直销", "Plantas y flores", "Vivero de plantas", "Plantas medicinales", "Xưởng sửa xe", "Tehdasmyymälä",
    "Fabriekswinkel", "Fabrikant Beratung", "Fabricio's Barbershop", "Usinage Café", "Werkstatt Bar", "Kilang Café", "Planta baja boutique", "Fabric store", "Fabrics and textiles", "自動車整備工場", "汽车修理工厂", "Авторемонтный завод", "자동차 정비공장"];
  const ids = (w: string, at = "Los Angeles, CA") => previewPlan(w, at, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string, at = "Los Angeles, CA") => `${w} in ${at}: ${segmentOf(w)}, ${ids(w, at).filter(id => /aqmd|igp|msgp|air-permit/.test(id)).join(",") || "no plant filings"}`;
  forEvery("factories everywhere: a factory named in any language Placetta speaks takes the plant's path and gets South Coast AQMD's permit to operate and California's industrial stormwater permit in Los Angeles",
    FACTORY, w => (segmentOf(w) === "warehouse" && ids(w).includes("pv-scaqmd-permit-lac") && ids(w).includes("pv-ca-igp")) || read(w));
  forEvery("factories everywhere: the same factories get Texas's multi-sector stormwater permit in Houston and Georgia's air and stormwater permits in Atlanta",
    FACTORY, w => (ids(w, "Houston, TX").includes("pv-tx-msgp") && ids(w, "Atlanta, GA").includes("pv-ga-air-permit") && ids(w, "Atlanta, GA").includes("pv-ga-igp")) || `${read(w, "Houston, TX")}; ${read(w, "Atlanta, GA")}`);
  forEvery("factories everywhere: a factory named in any language Placetta speaks, then \"in Los Angeles, CA\", starts an account there under the name as written",
    FACTORY, w => { const r = readStart(`${w} in Los Angeles, CA`); return (r?.city === "Los Angeles" && r?.state === "CA" && r.what === w) || `${w} in Los Angeles, CA: ${r ? `${r.what} in ${r.city}, ${r.state}` : "not read"}`; });
  forEvery("factories everywhere: a factory outlet or store, a tienda de fábrica, a Fabrikverkauf, a 厂家直销, a plant nursery, a car repair xưởng, 工場 or завод, a fabric store or a café named Kilang takes no plant's path and gets no air permit",
    NOT, w => (segmentOf(w) !== "warehouse" && !ids(w).includes("pv-scaqmd-permit-lac")) || read(w));
}

// 2026-12-10 (bug hunt): a factory went on its forms as a store. Line 16 of the IRS's SS-4 said Retail for a "Clothing
// factory", a Möbelfabrik, a 服装工厂 or a "Plastics manufacturer", and a "Furniture factory" or a 家具工廠 was a furniture
// store (NAICS 449110), though the plan took the plant's path. And a plant named for what it does, a "Machine shop", a
// "Sawmill", a "Textile mill", a "Printing plant" or a 服装厂, 鞋厂 or 五金厂, took no plant's path at all, nor did six in
// ten of their first lines start an account. Now a factory is a manufacturer on its forms (kindOf, src/plan/prefill.ts),
// with a code only where the line says which, and the plant words in English and Chinese are in PLANT_WORDS
// (src/forms/sectors.ts), read by the plan, its path and the first line
{
  const OTHER = [
    "Fábrica de muebles", "Fábrica de ropa", "Maquiladora", "Fábrica de móveis", "Usine textile", "Fabbrica di scarpe", "Möbelfabrik", "Meubelfabriek", "Fabryka mebli", "Швейная фабрика",
    "Завод пластмасс", "Mobilya fabrikası", "Εργοστάσιο επίπλων", "مصنع ملابس", "کارخانه مبلمان", "מפעל רהיטים", "कपड़ा कारखाना", "Nhà máy may mặc", "โรงงานเสื้อผ้า", "Pabrik garmen",
    "Kiwanda cha samani", "家具工場", "縫製工場", "가구 공장", "家具工廠", "服裝工廠"];
  const ENGLISH = ["Clothing factory", "Garment factory", "Furniture factory", "Toy factory", "Factory", "Gym equipment factory", "Plastics manufacturer", "Candle manufacturer",
    "Soap manufacturing", "Apparel manufacturing", "Contract manufacturer", "Manufacturing plant", "Production facility", "服装工厂", "家具工厂", "电子工厂"];
  const PLANTS = ["Machine shop", "CNC machine shop", "Precision machine shop", "Metal fabrication shop", "Metal fabrication plant", "Steel fabricator", "Metal stamping", "Iron foundry",
    "Bronze foundry", "Art foundry", "Sawmill", "Saw mill", "Textile mill", "Lumber mill", "Woolen mill", "Assembly plant", "Printing plant", "Chemical plant", "Plastics plant",
    "Concrete plant", "Asphalt plant", "Glass plant", "Bottling plant", "服装厂", "制衣厂", "家具厂", "鞋厂", "纺织厂", "印刷厂", "塑料厂", "五金厂", "电子厂", "玩具厂", "包装厂", "模具厂",
    "服裝廠", "家具廠", "紡織廠", "印刷廠"];
  const NOT = ["Sewing machine shop", "Espresso machine shop", "Slot machine shop", "Vending machine shop", "Tattoo machine shop", "Machine shop supply", "Foundry Church", "The Foundry",
    "Sawmill Lofts", "Paper Mill Playhouse", "The Paper Mill", "Woolen mill store", "Cotton Mill Antiques", "Textile Mill Apartments", "Print shop", "Copy and print center",
    "Concrete contractor", "Asphalt paving company", "Bottle shop", "Assembly hall", "Chemical supply store", "Plastic surgery clinic", "Plant nursery", "Lumber yard", "Welding supply store",
    "修理厂", "汽修厂", "维修厂", "修车厂", "厂家直销", "厂房出租", "服装店", "鞋店", "印刷店", "五金店", "电子产品店", "玩具店", "服装批发", "家具城"];
  const FOOD = ["Sawmill Grill", "Sawmill Tavern", "Pizza Factory", "The Cheesecake Factory", "Kilang Café"];
  const l16 = (w: string) => prefill(previewPlan(w, "Houston, TX", undefined, { entity: "Sunrise Group LLC", today: "2026-12-10" }).apps,
    { what: w, where: "Houston, TX", legal: "Sunrise Group LLC", owner: "Ana Lopez", today: "2026-12-10" }).apps.find(a => a.official === "irs-ss4")?.fields.find(f => f.id === "l16")?.value;
  const ids = (w: string, at = "Los Angeles, CA") => previewPlan(w, at, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const CODE: Record<string, [string, string]> = { "Machine shop": ["332710", "Machine Shops"], "CNC machine shop": ["332710", "Machine Shops"], "Precision machine shop": ["332710", "Machine Shops"],
    "Sawmill": ["321113", "Sawmills"], "Saw mill": ["321113", "Sawmills"] };
  forEvery("factory forms: a factory named in any language Placetta speaks, in English and Chinese too, or a plant named for what it does says Manufacturing on line 16 of the IRS's SS-4",
    [...OTHER, ...ENGLISH, ...PLANTS], w => { const k = kindOf(w), v = l16(w); return (k.key === "plant" && k.irs === "Manufacturing" && v === "Manufacturing") || `${w}: ${k.key}, line 16 "${v}"`; });
  // 87 FR 69060 (Nov 17, 2022), the 2022 NAICS titles
  forEvery("factory forms: a machine shop is NAICS 332710 (Machine Shops) and a sawmill 321113 (Sawmills); any other factory gets no code, and no store's (a furniture factory was 449110, Furniture Retailers)",
    [...OTHER, ...ENGLISH, ...PLANTS], w => { const n = kindOf(w).naics, want = CODE[w]; return (want ? n?.[0] === want[0] && n?.[1] === want[1] : !n) || `${w}: NAICS ${n?.join(" ") ?? "none"}`; });
  forEvery("factory forms: a machine shop, a metal fabrication shop, a foundry, a sawmill, a textile or lumber mill, an assembly, printing, chemical, concrete or bottling plant and a 服装厂, 鞋厂 or 五金厂 take the plant's path and get South Coast AQMD's permit to operate and California's industrial stormwater permit in Los Angeles",
    PLANTS, w => (segmentOf(w) === "warehouse" && ids(w).includes("pv-scaqmd-permit-lac") && ids(w).includes("pv-ca-igp")) || `${w}: ${segmentOf(w)}, ${ids(w).filter(id => /aqmd|igp/.test(id)).join(",") || "no plant filings"}`);
  forEvery("factory forms: those factories and plants, then \"in Los Angeles, CA\", start an account there under the name as written",
    [...ENGLISH, ...PLANTS], w => { const r = readStart(`${w} in Los Angeles, CA`); return (r?.city === "Los Angeles" && r?.state === "CA" && r.what === w) || `${w}: ${r ? `${r.what} in ${r.city}, ${r.state}` : "not read"}`; });
  forEvery("factory forms: a sewing, espresso or slot machine shop, a machine shop supply, a Foundry church, an old mill's lofts or antiques, a print shop, a paving contractor, a 修理厂 or 汽修厂, a 厂家直销 or a 服装店 takes no plant's path, gets no air permit and is no manufacturer on its forms",
    NOT, w => (segmentOf(w) !== "warehouse" && !ids(w).includes("pv-scaqmd-permit-lac") && kindOf(w).key !== "plant") || `${w}: ${segmentOf(w)}, ${kindOf(w).key}`);
  forEvery("factory forms: a restaurant or bar named for a sawmill or a factory stays a food place on its forms, with no plant filings",
    FOOD, w => (segmentOf(w) === "restaurant" && kindOf(w).key !== "plant" && kindOf(w).food && !ids(w).includes("pv-scaqmd-permit-lac")) || `${w}: ${segmentOf(w)}, ${kindOf(w).key}`);
}

// 2026-12-10 (bug hunt): a business that sends money, changes currency or cashes cheques got FinCEN's money services
// business registration and the state's money transmitter licence (New York's DFS licence, Hong Kong's money service
// operator licence, another country's regulator) by its English and Chinese names only. An Envíos de dinero, a Casa de
// cambio, a Remessas para o Brasil, a Transfert d'argent, a Geldtransfer, a Kantor wymiany walut, Денежные переводы, a
// Döviz bürosu, a صرافة, a मनी ट्रांसफर, a Chuyển tiền, a รับแลกเงิน, a Pengiriman uang, a Pera padala, a 해외송금, a
// 両替所 or a 侨汇 got none (90 of these 91), and none of them, nor "Money transfer service", "Remittance center",
// "Currency exchange" or "Check cashing" in English, started an account from the first line. Now the money words of
// every language Placetta speaks are in MONEY_WORDS, read on careFold's line, each beside its money word so a cambio de
// aceite, a câmbio automático, a kantor pos or an обмен квартир is none (src/forms/sectors.ts), and the first line reads
// them (src/plan/line.ts)
{
  const MONEY = [
    "Envíos de dinero", "Envío de dinero a México", "Envios de Dinero La Guadalupana", "Casa de cambio", "Casa de Cambio La Esperanza", "Remesas Guatemala", "Agencia de remesas", "Transferencias de dinero", "Cambio de cheques", "Cambio de divisas",
    "Multiservicios envíos de dinero", "Remessas para o Brasil", "Casa de câmbio", "Envio de dinheiro", "Transferência de dinheiro", "Câmbio e turismo", "Transfert d'argent", "Envoi d'argent", "Agence de transfert d'argent", "Change de devises",
    "Bureau de change Paris", "Trasferimento di denaro", "Invio di denaro", "Cambiavalute", "Agenzia cambio valuta", "Geldtransfer", "Wechselstube", "Geldwechsel", "Geldwechselstube", "Geldüberweisungen",
    "Wisselkantoor", "Geldwisselkantoor", "Kantor wymiany walut", "Przekazy pieniężne", "Денежные переводы", "Обмен валют", "Пункт обмена валюты", "Обменный пункт", "Грошові перекази", "Обмін валют",
    "Döviz bürosu", "Para transferi", "Ανταλλακτήριο συναλλάγματος", "Μεταφορά χρημάτων", "صرافة", "تحويل أموال", "تحويل الأموال", "حوالات مالية", "صرافة وتحويل", "صرافی",
    "انتقال پول", "मनी ट्रांसफर", "मुद्रा विनिमय", "টাকা পাঠানো", "মানি ট্রান্সফার", "منی ٹرانسفر", "Chuyển tiền", "Chuyển tiền về Việt Nam", "Đổi tiền", "Đổi ngoại tệ",
    "รับแลกเงิน", "แลกเปลี่ยนเงินตรา", "โอนเงินต่างประเทศ", "Pengiriman uang", "Penukaran uang", "Pengurup wang", "Kiriman wang", "Padala center", "Pera padala", "Palitan ng pera",
    "Kutuma pesa", "Ubadilishaji fedha", "የገንዘብ ማስተላለፊያ", "የውጭ ምንዛሪ", "해외송금", "송금 서비스", "환전소", "両替所", "海外送金", "外貨両替",
    "换汇", "外币兑换", "外幣兌換", "匯兌", "侨汇", "Xawaalad", "Hawala office", "חלפן כספים", "העברת כספים", "Transfè lajan",
    "Voye lajan"];
  const EN = ["Money transfer service", "Remittance center", "Currency exchange", "Check cashing", "Bureau de change", "汇款公司"];
  const NOT = [
    "Cambio de aceite", "Cambio de llantas", "Casa de Campo", "Envíos a domicilio", "Paquetería", "Envíos y paquetería", "Cambios y arreglos de ropa", "Transferencia de calor", "Câmbio automático", "Oficina de câmbio automático",
    "Remessa de encomendas", "Cambio gomme", "Cambio olio", "Kantor pos", "Kantor notaris", "Kantor", "Obmen knigami", "Обмен книгами", "Обмен квартир", "Обменный фонд",
    "Change management consulting", "Exchange student agency", "Book exchange", "The Phone Exchange", "Stock Exchange Bar", "Corn Exchange", "Heat transfer printing", "Money Tree Salon", "Transfer station", "Change machine sales",
    "両替機販売", "积分兑换", "Döviz kuru danışmanlık", "Havale kapı", "Tiệm vàng Kim Hưng", "Gửi xe", "Chuyển nhà", "Đổi trả hàng", "Padala express parcels", "LBC padala",
    "Palitan ng gulong", "Penukaran barang", "Pengiriman barang", "Kiriman pos", "Envoi de colis", "Transfert aéroport", "Transferimento aeroporto", "Flughafentransfer", "Geldautomaten Service", "Wechselrichter",
    "Wechselstrom Elektrik", "تحويل الصور", "صراف آلي", "انتقال بار", "Mudra yoga studio", "विनिमय योग", "Wisselstukken", "Geldbeugel Shop", "Change Coffee", "Remedy Bar",
    "Remesas de productos agrícolas", "Casa del Cambio Climático", "Cambio de imagen salón", "Cambio de look barbería", "Envío de flores", "Transferencia de tecnología consultoría", "Geldbörsen Shop", "Wechselbad Spa", "Geldanlage Beratung", "Wisselgeld bakkerij",
    "Kantor Hukum Jakarta", "Kantor akuntan", "Обмен опытом клуб", "Пункт выдачи заказов", "Döviz kuru app", "Para transferir archivos", "Ανταλλακτικά αυτοκινήτων", "حوالات الشحن", "مكتب تحويل الملفات", "Chuyển phát nhanh",
    "Đổi mới sáng tạo", "โอนรถ", "แลกของรางวัล", "Transfer bandara", "Kiriman kilat", "Padala cargo", "Kutuma vifurushi", "환전 수수료 계산기", "송금", "両替機",
    "国際送金比較サイト", "汇兑损益咨询", "Hawaii shave ice", "Hawala Grill"];
  const ids = (w: string, at = "Los Angeles, CA") => previewPlan(w, at, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string, at = "Los Angeles, CA") => `${w} in ${at}: ${ids(w, at).filter(id => /fincen|money|dfs/.test(id)).join(",") || "no money licence"}`;
  forEvery("money services everywhere: a money transfer, remittance or currency exchange shop named in any language Placetta speaks gets FinCEN's money services business registration and the state's money transmitter licence in Los Angeles",
    MONEY, w => (ids(w).includes("pv-fincen-msb") && ids(w).includes("pv-g-money-transmitter")) || read(w));
  forEvery("money services everywhere: the same shops get New York's money transmitter licence in Brooklyn, Hong Kong's money service operator licence there and a money services licence row in Mexico City",
    MONEY, w => (ids(w, "Brooklyn, NY").includes("pv-ny-dfs-money-transmitter") && ids(w, "Hong Kong").includes("pv-hk-ced-money-service-operator") && ids(w, "Mexico City, Mexico").includes("pv-g-money-services"))
      || `${read(w, "Brooklyn, NY")}; ${read(w, "Hong Kong")}; ${read(w, "Mexico City, Mexico")}`);
  forEvery("money services everywhere: a money business named in any language Placetta speaks, English and Chinese too, then \"in Los Angeles, CA\", starts an account there under the name as written",
    [...EN, ...MONEY], w => { const r = readStart(`${w} in Los Angeles, CA`); return (r?.city === "Los Angeles" && r?.state === "CA" && r.what === w) || `${w} in Los Angeles, CA: ${r ? `${r.what} in ${r.city}, ${r.state}` : "not read"}`; });
  forEvery("money services everywhere: an oil, tyre or look change, a gearbox, a parcel, flower or airport transfer, a post or law office, a book, flat or points swap, a stock or corn exchange, a cash machine or a comparison site is no money business",
    NOT, w => (!ids(w).includes("pv-fincen-msb") && !sectorNeeds(w).moneyServices) || read(w));
}

// 2026-12-10 (bug hunt): an importer or distributor of medical devices got FDA's device establishment registration only
// when its words were "medical device", "medical equipment", "medical supplies", "devices importer" or 医疗器械 or 医疗设备
// as written: an "Importer of medical devices", a "Medical supply company", a 醫療器材進口商 or 醫療器械進口 (Traditional
// Chinese), an "Importador de dispositivos médicos", Medizinprodukte, 医療機器, 의료기기 or thiết bị y tế got none, and seven
// of them started no account from the first line. Now DEVICE_WORDS holds the words of every language Placetta speaks, read
// on careFold's line, each beside its word for medical (src/forms/sectors.ts), and the first line reads them
{
  const DEV = ["Importer of medical devices", "Medical supply company", "Durable medical equipment supplier", "Importador de dispositivos médicos", "Distribuidora de equipos médicos", "Insumos médicos",
    "Importadora de equipamentos médicos", "Importateur de dispositifs médicaux", "Matériel médical", "Dispositivi medici", "Medizinprodukte Großhandel", "Medizintechnik Vertrieb", "Medische hulpmiddelen",
    "Hurtownia sprzętu medycznego", "Импорт медицинских изделий", "Медицинское оборудование", "Медичне обладнання", "Tıbbi cihaz ithalatı", "Ιατρικά μηχανήματα", "أجهزة طبية", "تجهیزات پزشکی", "ציוד רפואי",
    "चिकित्सा उपकरण आयात", "Nhập khẩu thiết bị y tế", "เครื่องมือแพทย์", "Distributor alat kesehatan", "Peralatan perubatan", "Kagamitang medikal", "Vifaa vya matibabu", "醫療器材進口商", "醫療器械進口",
    "医療機器の輸入販売", "의료기기 수입", "의료 장비 유통"];
  const NOT = ["Tıbbi bitki dükkanı", "Dispositivos de seguridad", "Equipos de sonido", "Medizinstudium Nachhilfe", "Y tế cộng đồng", "Медицинский центр", "Centro médico", "Ιατρείο", "Bakery"];
  const has = (w: string) => previewPlan(w, "Miami, FL", undefined, { today: "2026-12-10" }).apps.some(a => a.id === "pv-fda-device-reg");
  forEvery("medical devices everywhere: an importer or distributor of medical devices named in any language Placetta speaks gets FDA's device establishment registration in Miami",
    DEV, w => has(w) || `${w} in Miami, FL: no device registration`);
  forEvery("medical devices everywhere: the same, then \"in Miami, FL\", starts an account there under the name as written",
    DEV, w => { const r = readStart(`${w} in Miami, FL`); return (r?.city === "Miami" && r.what === w) || `${w} in Miami, FL: ${r ? `${r.what} in ${r.city}` : "not read"}`; });
  forEvery("medical devices everywhere: a herb shop, a safety or sound device, a medical school, a health centre or a clinic is no device importer",
    NOT, w => (!has(w) && !sectorNeeds(w).devices) || `${w}: device registration`);
}

// 2026-12-10 (bug hunt): an auto repair shop got the state's repair registration (California's Bureau of Automotive
// Repair, New York's DMV, Florida's FDACS) by its English and Simplified Chinese names only. A Taller mecánico, an
// Oficina mecânica, a Garage automobile, an Autowerkstatt, an Autofficina, a Bilverkstad, a Warsztat samochodowy, an
// Автосервис, an Oto tamir, a ورشة سيارات, a Tiệm sửa xe, an อู่ซ่อมรถ, a Bengkel mobil, a 自動車整備工場, a 카센터 or a
// 修車廠 got none (67 of these 75), 70 were a retail store on the forms, 61 started no account from the first line (nor
// did "Curry Auto Repair" in English), and a body shop had no body work code; an "Auto repair school", a "Mechanic
// school", an "Auto body supply" and The Body Shop (a cosmetics chain) got the registration, and Mechanics Bank was a
// repair shop on the forms. Now the repair words of every language Placetta speaks are in AUTO_WORDS, read on
// careFold's line, a school, a supplier or a wholesaler is none (NOT_CARE, both src/forms/sectors.ts), the forms read the
// same words and code body work apart (SERVICE_KINDS, src/plan/prefill.ts), and the first line reads them
// (src/plan/line.ts)
{
  const AUTO = [
    "Auto repair shop", "Auto body shop", "Collision center", "Car mechanic", "Auto mechanic shop", "Taller mecánico", "Taller de autos", "Taller automotriz", "Taller de hojalatería y pintura", "Taller de chapa y pintura",
    "Reparación de autos", "Mecánica automotriz", "Oficina mecânica", "Funilaria e pintura", "Oficina de carros", "Garage automobile", "Garage auto", "Carrosserie automobile", "Réparation automobile", "Mécanique auto",
    "Autowerkstatt", "Kfz-Werkstatt", "Karosseriewerkstatt", "Autoreparatur", "Officina meccanica", "Autofficina", "Carrozzeria", "Riparazione auto", "Autogarage", "Garagebedrijf",
    "Autoreparatie", "Bilverkstad", "Bilverksted", "Autoværksted", "Autokorjaamo", "Warsztat samochodowy", "Mechanik samochodowy", "Автосервис", "Автомастерская", "Ремонт автомобилей",
    "Кузовной ремонт", "Автосервіс", "Oto tamir", "Oto servis", "Oto kaporta", "Araba tamircisi", "Συνεργείο αυτοκινήτων", "ورشة سيارات", "ورشة تصليح سيارات", "صيانة سيارات",
    "تعمیرگاه خودرو", "कार रिपेयर", "ऑटो गैराज", "মোটর গ্যারেজ", "ગેરેજ", "கார் பழுது பார்க்கும் கடை", "Gara ô tô", "Tiệm sửa xe", "Sửa chữa ô tô", "อู่ซ่อมรถ",
    "ซ่อมรถยนต์", "Bengkel mobil", "Bengkel kereta", "Talyer", "Gereji ya magari", "自動車整備工場", "自動車修理", "板金塗装", "카센터", "자동차 정비소",
    "자동차 공업사", "修車廠", "汽車維修", "汽车修理厂", "汽修店"];
  const BODY = [
    "Auto body shop", "Collision center", "Taller de hojalatería y pintura", "Taller de chapa y pintura", "Funilaria e pintura", "Carrosserie automobile", "Karosseriewerkstatt", "Carrozzeria", "Кузовной ремонт", "Oto kaporta",
    "板金塗装"];
  const NOT = [
    "Taller de cerámica", "Taller de costura", "Taller de bicicletas", "Garage sale", "Garage door repair", "Parking garage", "Garage Bar", "The Garage restaurant", "Fahrradwerkstatt", "Holzwerkstatt",
    "Officina del gusto", "Oficina de abogados", "Auto parts store", "Car dealership", "Concesionario de autos", "Car wash", "Lavado de autos", "Autowaschanlage", "Auto repair school", "Escuela de mecánica automotriz",
    "Auto body supply", "Car rental", "The Body Shop franchise", "Mecánica de suelos", "Autoteile Großhandel", "Mechanic school", "Bike repair shop", "Bengkel las", "Korjaamo kenkä", "Phone repair shop",
    "Auto repair software", "Сто рублей магазин", "汽车用品店", "汽车美容学校", "Garaje", "Tiefgarage", "Garage", "Taller de arte", "Taller literario", "Oficina de turismo",
    "Atelier de couture", "Werkstatt für Menschen mit Behinderung", "Sửa xe đạp", "Sửa điện thoại", "ซ่อมรถจักรยาน", "อู่รถเมล์", "Bengkel motor", "自転車修理", "자전거 정비소", "Ремонт швейных машинок",
    "Ремонт машинок", "Ремонт стиральных машин", "تاسیسات مکانیکی", "Mechanics Bank", "Quantum mechanics tutoring", "Car insurance agency", "Auto loans", "Truck driving school", "Motorcycle dealership", "Sua casa imóveis",
    "Oto müzik", "Bil og båd", "Autolack Großhandel", "Karosseriebau Schule", "Taller mecánico escuela", "Car audio store", "Tire shop"];
  const ids = (w: string, at = "Los Angeles, CA") => previewPlan(w, at, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string, at = "Los Angeles, CA") => `${w} in ${at}: kind ${kindOf(w).key} ${kindOf(w).naics?.[0] ?? ""}, ${ids(w, at).filter(id => /bar-ard|repair/.test(id)).join(",") || "no repair registration"}`;
  forEvery("auto repair everywhere: a repair shop named in any language Placetta speaks gets California's Automotive Repair Dealer registration in Los Angeles and is an auto repair shop on the forms",
    AUTO, w => (ids(w).includes("pv-ca-bar-ard") && kindOf(w).key === "autoRepair") || read(w));
  forEvery("auto repair everywhere: a body shop or collision center named in any language is coded for body, paint and interior repair (NAICS 811121), and a repair shop that doesn't say which repair it does gets no code",
    AUTO, w => (kindOf(w).naics?.[0] ?? "") === (BODY.includes(w) ? "811121" : "") || read(w));
  forEvery("auto repair everywhere: the same shops get New York's repair shop registration in Brooklyn and Florida's in Miami",
    AUTO, w => (ids(w, "Brooklyn, NY").includes("pv-ny-dmv-repair") && ids(w, "Miami, FL").includes("pv-fl-fdacs-repair")) || `${read(w, "Brooklyn, NY")}; ${read(w, "Miami, FL")}`);
  forEvery("auto repair everywhere: a repair shop named in any language Placetta speaks, then \"in Los Angeles, CA\", starts an account there under the name as written",
    AUTO, w => { const r = readStart(`${w} in Los Angeles, CA`); return (r?.city === "Los Angeles" && r?.state === "CA" && r.what === w) || `${w} in Los Angeles, CA: ${r ? `${r.what} in ${r.city}, ${r.state}` : "not read"}`; });
  forEvery("auto repair everywhere: a workshop of another trade (a taller de cerámica, a Fahrradwerkstatt, a bicycle or sewing machine repair), a garage sale or a parking garage, a school, a supplier, a wholesaler, a parts store, a dealer, a car wash, The Body Shop and Mechanics Bank get no repair registration and are no repair shop on the forms",
    NOT, w => (!ids(w).includes("pv-ca-bar-ard") && kindOf(w).key !== "autoRepair") || read(w));
}

// 2026-12-10 (bug hunt): a barber shop, a hair, nail or beauty salon got the state board's establishment licence in
// English and Chinese only. A Peluquería, a Friseursalon, a Парикмахерская, a Kuaför, a صالون تجميل, a ब्यूटी पार्लर, a
// Nagelstudio, a ネイルサロン, a 네일샵, a Barbearia or a Berber dükkanı got none and was a retail store on its forms; a
// Barbería had the barber's code but no licence. A massage or tattoo parlour got its licence in seven languages, so a
// Массажный салон, a Masaj salonu, a Тату-салон or a Dövme stüdyosu got none, and a Tattoostudio, a Nagelstudio or a 타투샵
// in the first line started no account. A shoe, bridal, furniture, pet, event, billiard or hookah "salon", a salon de thé,
// de jeux or de l'auto got the cosmetology establishment licence. Now the barber, nail and beauty words of every language
// Placetta speaks are in BARBER_WORDS, NAIL_WORDS and BEAUTY_WORDS, a bare "salon" is one only when nothing else names
// what it is (BARE_SALON), a school, course or supplier is none (NOT_CARE, all src/forms/sectors.ts), the forms read the
// same words (SERVICE_KINDS, src/plan/prefill.ts), the massage and tattoo words are in every language (ABROAD,
// src/forms/trades.ts), and the first line reads them all (src/plan/line.ts)
{
  const BARBER = [
    "Barber shop", "Barbería", "Barbearia", "Barbier", "Barbiere", "Herrenfriseur", "Barbershop", "Barbersalong", "Barberare", "Parturi",
    "Parturiliike", "Барбершоп", "Мужская парикмахерская", "Berber", "Erkek kuaförü", "صالون حلاقة", "حلاق رجالي", "नाई की दुकान", "न्हावी दुकान", "নাপিতের দোকান",
    "বার্বার শপ", "વાળંદની દુકાન", "முடி திருத்தும் நிலையம்", "మంగలి షాపు", "ಕ್ಷೌರದ ಅಂಗಡಿ", "ബാർബർ ഷോപ്പ്", "ร้านตัดผมชาย", "Tiệm hớt tóc", "Tiệm cắt tóc nam", "Tukang cukur",
    "Pangkas rambut", "Barberya", "Gupitan", "Kinyozi", "Shagon wanzami", "የፀጉር ቤት", "理容室", "床屋", "이발소", "바버샵",
    "理髮店", "剃头店"];
  const NAIL = [
    "Nail salon", "Salón de uñas", "Esmalteria", "Onglerie", "Bar à ongles", "Onicotecnica", "Centro unghie", "Nagelstudio", "Neglesalong", "Neglesalon",
    "Nagelsalong", "Kynsistudio", "Маникюрный салон", "Ногтевая студия", "Tırnak salonu", "صالون أظافر", "नेल सैलून", "নেইল সেলুন", "નેઇલ સલૂન", "நெயில் சலூன்",
    "నెయిల్ సెలూన్", "ನೇಲ್ ಸಲೂನ್", "നെയിൽ സലൂൺ", "ร้านทำเล็บ", "Tiệm nail", "Salon kuku", "Nail spa", "Saluni ya kucha", "የጥፍር ሳሎን", "ネイルサロン",
    "네일샵", "美甲店", "Bar à ongles", "Nail lounge"];
  const BEAUTY = [
    "Hair salon", "Peluquería", "Salón de belleza", "Salão de beleza", "Cabeleireiro", "Salon de coiffure", "Institut de beauté", "Parrucchiere", "Centro estetico", "Friseursalon",
    "Kosmetikstudio", "Kapsalon", "Schoonheidssalon", "Frisørsalon", "Frisør", "Frisörsalong", "Skønhedssalon", "Kampaamo", "Parturi-kampaamo", "Kauneushoitola", "Парикмахерская",
    "Салон красоты", "Kuaför", "Güzellik salonu", "صالون تجميل", "كوافير", "ब्यूटी पार्लर", "হেয়ার সেলুন", "বিউটি পার্লার", "બ્યુટી પાર્લર", "அழகு நிலையம்",
    "బ్యూటీ పార్లర్", "ಬ್ಯೂಟಿ ಪಾರ್ಲರ್", "ബ്യൂട്ടി പാർലർ", "ร้านเสริมสวย", "Salon tóc", "Tiệm làm tóc", "Salon kecantikan", "Beauty parlor", "Saluni ya urembo", "የውበት ሳሎን",
    "美容室", "ヘアサロン", "미용실", "헤어샵", "美髮沙龍", "發廊", "Luxe Salon", "Bar à sourcils", "Estudio de pestañas", "Salon làm đẹp",
    "Blow dry bar", "Lash bar", "Waxing studio", "Braiding salon"];
  const MASSAGE = [
    "Massage parlor", "Massagesalon", "Massagesalong", "Massasjestudio", "Hierontapalvelu", "Hieroja", "Массажный салон", "Masaj salonu", "مركز مساج", "मसाज पार्लर",
    "मालिश केंद्र", "মাসাজ পার্লার", "મસાજ પાર્લર", "மசாஜ் மையம்", "మసాజ్ సెంటర్", "ಮಸಾಜ್ ಕೇಂದ್ರ", "മസാജ് സെന്റർ", "ร้านนวดแผนไทย", "Tiệm mát xa", "Panti pijat",
    "Masahe", "Kituo cha masaji", "ማሳጅ ቤት", "Tiệm mát xa"];
  const TATTOO = [
    "Tattoostudio", "Tatoveringsstudio", "Tatueringsstudio", "Tatuointistudio", "Tatoeagestudio", "Tätowierstudio", "Тату-салон", "Dövme stüdyosu", "استوديو وشم", "टैटू स्टूडियो",
    "ট্যাটু স্টুডিও", "ટેટૂ સ્ટુડિયો", "டாட்டூ ஸ்டுடியோ", "టాటూ స్టూడియో", "ಟ್ಯಾಟೂ ಸ್ಟುಡಿಯೋ", "ടാറ്റൂ സ്റ്റുഡിയോ", "ร้านสัก", "Tiệm xăm hình", "Studio tato", "የንቅሳት ስቱዲዮ",
    "타투샵"];
  const NOT = [
    "Barber school", "Beauty school", "Cosmetology school", "Barber supply", "Beauty supply store", "Nail salon equipment", "Escuela de peluquería", "Academia de barbería", "École de coiffure", "Friseurschule",
    "Школа парикмахеров", "Курсы маникюра", "美容学校", "美发培训", "ネイルスクール", "네일 학원", "Berber carpet store", "Berber Grill", "Berber rugs", "Salón de eventos",
    "Salón de fiestas", "Salon de jeux", "Salon de l'auto", "Shoe salon", "Bridal salon", "Furniture salon", "Dog salon", "Billiard salon", "Hookah salon", "Salon de thé",
    "Massage chairs store", "Massage oil brand", "Школа массажа", "Masaj kursu", "Kursus pijat", "Tattoo removal clinic", "Tattoo supply", "Tacos El Tato", "Duka la tatu", "Nail polish brand",
    "Hair products wholesale", "Barber chair importer", "Night club", "Khóa học làm móng"];
  const EST = "pv-tx-tdlr-establishment";
  const ids = (w: string) => previewPlan(w, "Houston, TX", undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string) => `${w}: kind ${kindOf(w).key} ${kindOf(w).naics?.[0] ?? ""}, ${ids(w).filter(id => /tdlr|trade/.test(id)).join(",") || "no establishment or trade licence"}`;
  const care = (key: string, naics: string) => (w: string) => { const k = kindOf(w); return (ids(w).includes(EST) && k.key === key && k.naics?.[0] === naics) || read(w); };
  forEvery("salons everywhere: a barber shop named in any language Placetta speaks gets Texas's barbering or cosmetology establishment licence and is a barber shop on the forms (NAICS 812111)",
    BARBER, care("barber", "812111"));
  forEvery("salons everywhere: a nail salon named in any language Placetta speaks gets Texas's establishment licence and is a nail salon on the forms (NAICS 812113)",
    NAIL, care("nails", "812113"));
  forEvery("salons everywhere: a hair or beauty salon named in any language Placetta speaks gets Texas's establishment licence and is a beauty salon on the forms (NAICS 812112)",
    BEAUTY, care("salon", "812112"));
  forEvery("salons everywhere: a massage parlour named in any language Placetta speaks gets the massage establishment licence and no cosmetology licence, and is a massage business on the forms",
    MASSAGE, w => { const h = ids(w); return (h.includes("pv-g-trade-massage") && !h.includes(EST) && kindOf(w).key === "massage") || read(w); });
  forEvery("salons everywhere: a tattoo studio named in any language Placetta speaks gets the tattoo studio licence and no cosmetology licence, and is a tattoo studio on the forms",
    TATTOO, w => { const h = ids(w); return (h.includes("pv-g-trade-tattoo") && !h.includes(EST) && kindOf(w).key === "tattoo") || read(w); });
  forEvery("salons everywhere: a barber, nail, beauty, massage or tattoo business named in any language Placetta speaks, then \"in Houston, TX\", starts an account there under the name as written",
    [...BARBER, ...NAIL, ...BEAUTY, ...MASSAGE, ...TATTOO], w => { const r = readStart(`${w} in Houston, TX`); return (r?.city === "Houston" && r?.state === "TX" && r.what === w) || `${w} in Houston, TX: ${r ? `${r.what} in ${r.city}, ${r.state}` : "not read"}`; });
  forEvery("salons everywhere: a barber or beauty school or course in eight languages, a supplier, a chair importer, a shoe, bridal, furniture, dog, event, billiard or hookah salon, a salon de thé, de jeux or de l'auto, Berber rugs or a Berber grill, a massage chair store or a massage course, a tattoo removal clinic, Tacos El Tato and a Duka la tatu get no establishment, massage or tattoo licence, and none of those kinds",
    NOT, w => { const h = ids(w); return (!h.includes(EST) && !h.some(id => /trade-(?:massage|tattoo)/.test(id)) && !["barber", "nails", "salon", "massage", "tattoo"].includes(kindOf(w).key)) || read(w); });
}

// 2026-12-10 (bug hunt): a tobacco shop got the state's tobacco retailer licence in English, Chinese and seven other
// languages, and a hookah lounge only by its English, Chinese and Korean names. A Табачный магазин, a Tütün dükkanı, an
// محل تبغ, a तंबाकू की दुकान, a Tiệm thuốc lá, a Toko rokok, a Sklep tytoniowy, a Sigarenwinkel, a Tobaksaffär or a
// Καπνοπωλείο got none (39 of these 39), and was a retail store with no code; a Кальянная, a Nargile salonu, a Bar à
// chicha, a Narguilería, a シーシャバー, an مقهى شيشة or a हुक्का बार none either (28 of 28); a Магазин электронных
// сигарет or a Sklep z e-papierosami no vapor licence (15 of 15). Even a Tabaquería or a タバコ屋 named in the first line
// started no account (65 of 91), and a name in Chinese or Japanese in an English line kept the words around it ("奶茶店
// in", "Opening a 面包店", "串串店 at 12 Elm St"). A Zigarrenfabrik (a cigar factory) got the retailer licence. Now the
// tobacco, hookah and e-cigarette words of every language Placetta speaks are in TOBACCO_ABROAD and E_CIG_ABROAD
// (src/forms/sectors.ts), read with a Cyrillic letter's mark kept (smokes), the first line reads them (SMOKE_WORDS,
// src/plan/line.ts), and a hookah lounge keeps its own kind as in English (SERVED_HERE, src/plan/prefill.ts)
{
  const SHOPS = [
    "Табачный магазин", "Табачная лавка", "Магазин табака", "Магазин сигар", "Тютюновий магазин", "Tütün dükkanı", "Tütüncü", "محل تبغ", "محل سجائر", "محل دخان",
    "तंबाकू की दुकान", "सिगरेट की दुकान", "সিগারেটের দোকান", "புகையிலை கடை", "Cửa hàng thuốc lá", "Tiệm thuốc lá", "Tiệm xì gà", "ร้านขายบุหรี่", "ร้านยาสูบ", "Toko tembakau",
    "Toko rokok", "Kedai rokok", "Toko cerutu", "Sklep tytoniowy", "Sklep z papierosami", "Sklep z cygarami", "Sigarenwinkel", "Sigarenzaak", "Tobaksaffär", "Tobakshandel",
    "Tobaksforretning", "Tobakksbutikk", "Tupakkakauppa", "Καπνοπωλείο", "Duka la sigara", "Duka la tumbaku", "የሲጋራ ሱቅ", "Snusbutik", "Cigarrbutik"];
  const HOOKAH = [
    "Кальянная", "Кальян-бар", "Кальянный бар", "Nargile salonu", "Nargile kafe", "Nargileh lounge", "Bar à chicha", "Chicha lounge", "Narguilería", "Narguileria",
    "Cachimbería", "Shishabar", "Wasserpfeifen-Lounge", "Waterpijpcafé", "シーシャバー", "シーシャカフェ", "مقهى شيشة", "مقهى أرجيلة", "مقهى نرجيلة", "قلیان سرا", "हुक्का बार",
    "हुक्का लाउंज", "บาร์ชิชา", "Hukka bar", "Arghileh lounge", "Ναργιλέ μπαρ", "물담배 바", "Quán shisha"];
  const VAPE = [
    "Магазин электронных сигарет", "Вейп шоп", "Вейп-шоп", "Вэйп шоп", "Elektronik sigara dükkanı", "Cửa hàng thuốc lá điện tử", "ร้านบุหรี่ไฟฟ้า", "Toko rokok elektrik", "Sklep z e-papierosami",
    "E-sigarettenwinkel", "E-cigarettbutik", "Sähkötupakkakauppa", "Κατάστημα ηλεκτρονικού τσιγάρου", "ई-सिगरेट की दुकान", "متجر سجائر إلكترونية"];
  const OLD = ["Tabaquería", "Estanco", "Bureau de tabac", "Tabakladen", "Tabaccheria", "Tabacaria", "タバコ屋", "담배 가게", "煙草店"];
  const CJK = ["奶茶店", "火锅店", "面包店", "中餐馆", "咖啡店", "烟酒店", "ラーメン屋", "居酒屋", "寿司屋", "煙草店"];
  const NOT = [
    "Sigara böreği", "Sigara böreği dükkanı", "Τσιγαριστό", "La Cigarra", "Chichería", "Chicha morada stand", "Tiệm thuốc bắc", "Nhà thuốc", "Табачная фабрика",
    "Оптовая продажа табака", "Tütün fabrikası", "Toptan sigara", "Fabryka papierosów", "Sigarenfabriek", "Zigarrenfabrik", "Shishamo sushi", "Argila studio", "Argile atelier",
    "Чайная", "Кафе"];
  const TOB = "pv-tx-cpa-tobacco-retailer", ECIG = "pv-tx-cpa-ecig-retailer";
  const ids = (w: string) => previewPlan(w, "Houston, TX", undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string) => `${w}: kind ${kindOf(w).key} ${kindOf(w).naics?.[0] ?? ""}, ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}, ${ids(w).filter(id => /tobacco|ecig|food|tabc|alcohol/.test(id)).join(",") || "no tobacco, vapor, food or alcohol step"}`;
  forEvery("tobacco everywhere: a tobacco or cigar shop named in any language Placetta speaks gets Texas's tobacco retailer permit and no vapor permit, and is a tobacco shop on the forms (NAICS 459991) that sells no food or alcohol",
    SHOPS, w => { const h = ids(w), k = kindOf(w); return (h.includes(TOB) && !h.includes(ECIG) && k.key === "tobacco" && k.naics?.[0] === "459991" && !sellsAlcohol(w) && !h.some(id => /food/.test(id))) || read(w); });
  forEvery("tobacco everywhere: a hookah lounge, bar or café named in any language Placetta speaks gets Texas's tobacco retailer permit and no vapor permit, and keeps its own kind (it serves), as a \"Hookah lounge\" does",
    HOOKAH, w => { const h = ids(w); return (h.includes(TOB) && !h.includes(ECIG) && kindOf(w).key !== "tobacco") || read(w); });
  forEvery("tobacco everywhere: an e-cigarette or vape shop named in any language Placetta speaks gets Texas's vapor retailer permit and no tobacco permit, and is NAICS 459991 on the forms",
    VAPE, w => { const h = ids(w); return (h.includes(ECIG) && !h.includes(TOB) && kindOf(w).key === "tobacco") || read(w); });
  forEvery("tobacco everywhere: a tobacco, hookah or vape seller named in any language Placetta speaks, then \"in Houston, TX\", starts an account there under the name as written",
    [...SHOPS, ...HOOKAH, ...VAPE, ...OLD], w => { const r = readStart(`${w} in Houston, TX`); return (r?.city === "Houston" && r?.state === "TX" && r.what === w) || `${w} in Houston, TX: ${r ? `${r.what} in ${r.city}, ${r.state}` : "not read"}`; });
  forEvery("first line: a business named in Chinese or Japanese in an English line (\"X in Houston, TX\", \"Opening a X in Houston, TX\", \"We're opening a X in Houston, TX\", \"Hi! We're starting a X at 12 Elm St, Houston, TX\") starts an account under the name as written, not with \"in\", \"Opening a\" or the street in it",
    CJK.flatMap(w => [[w, `${w} in Houston, TX`], [w, `Opening a ${w} in Houston, TX`], [w, `We're opening a ${w} in Houston, TX`], [w, `Hi! We're starting a ${w} at 12 Elm St, Houston, TX`]]), ([w, line]) => { const r = readStart(line); return (r?.city === "Houston" && r.what === w) || `${line}: ${r ? `"${r.what}"` : "not read"}`; });
  forEvery("tobacco everywhere: a sigara böreği (a pastry), a τσιγαριστό (a sauté), a La Cigarra, a chichería or chicha stand (a corn drink), a thuốc bắc or nhà thuốc (herbs, a pharmacy), a tobacco factory or wholesaler in six languages, a shishamo sushi bar and a clay studio get no tobacco or vapor permit",
    NOT, w => !ids(w).some(id => /tobacco|ecig/.test(id)) || read(w));
  forEvery("tobacco everywhere: a tekel bayi and a 烟酒店 sell liquor and tobacco: a liquor store on the forms (NAICS 445320) with Texas's tobacco retailer permit",
    ["Tekel bayi", "烟酒店"], w => (kindOf(w).key === "liquor" && sellsAlcohol(w) && ids(w).includes(TOB)) || read(w));
}

// 2026-12-10 (bug hunt): a tea house was a food place in English, Chinese and six other languages, and a dairy store in
// none. A Чайная, a Tetería, a "Salón de té", a Teehaus, a "Kedai teh", a चाय की दुकान, a ร้านน้ำชา or a 찻집 got no food
// permit (28 of these 29), and a "Dairy store", a "Milk shop", a lechería, a crémerie, a latteria, a Milchladen, a
// молочный магазин, a 乳品店 or a 牛乳屋 none either (41 of 42). A "Dairy bar" (soft serve) got Texas's liquor permit. And
// the food place test took the marks off every letter, so a й became an и and no Russian word with a й in its lists
// matched: a шашлычная, a рюмочная or a чайная was a shop. Now a Cyrillic letter keeps its mark (foldMarks), the tea
// houses go in WORLD_TEAS, and the dairy stores in DAIRY_STORES (NAICS 445298, src/forms/registry.ts)
{
  const TEA = [
    "Чайная", "Чайхана", "Salón de té", "Salones de té", "Tetería", "Teterías", "Salão de chá", "Teehaus", "Teehuone", "Tehus", "Tesalong", "Tiệm trà", "Kedai teh",
    "Rumah teh", "Warung teh", "चाय की दुकान", "चाय की टपरी", "ચાની દુકાન", "டீ கடை", "தேநீர் கடை", "టీ కొట్టు", "ಟೀ ಅಂಗಡಿ", "ചായക്കട", "ร้านน้ำชา", "ሻይ ቤት", "찻집",
    "전통찻집", "ティールーム", "ティーハウス"];
  const DAIRY = [
    "Dairy store", "Dairy stores", "Dairy shop", "Dairy market", "Milk shop", "Milk store", "Lechería", "Lecherías", "Crémerie", "Crèmerie", "Latteria", "Latterie",
    "Milchladen", "Milchgeschäft", "Zuivelwinkel", "Melkwinkel", "Leiteria", "Loja de laticínios", "Tienda de lácteos", "Mejeributik", "Meieributikk", "Maitokauppa",
    "Süt dükkanı", "Süt ürünleri dükkanı", "Молочный магазин", "Молочная лавка", "Магазин молочной продукции", "Cửa hàng sữa", "Toko susu", "Duka la maziwa",
    "محل ألبان", "متجر الألبان", "दूध की दुकान", "দুধের দোকান", "ร้านขายนม", "乳品店", "奶制品店", "乳製品店", "牛乳屋", "牛奶店", "유제품 가게", "우유 가게"];
  const RU = [
    ["Шашлычная", "restaurant"], ["Пышечная", "restaurant"], ["Пончиковая", "restaurant"], ["Вареничная", "restaurant"], ["Хинкальная", "restaurant"],
    ["Пирожковая", "restaurant"], ["Кулинария", "restaurant"], ["Трактир", "restaurant"], ["Корчма", "restaurant"], ["Харчевня", "restaurant"], ["Рюмочная", "bar"],
    ["Пивнушка", "bar"], ["Чайный магазин", "specialtyfood"], ["Конфетная лавка", "candy"], ["Пивной магазин", "liquor"], ["Магазин разливного пива", "liquor"]] as const;
  const NOT_FOOD = [
    "Cửa hàng sửa xe", "Cửa hàng sửa chữa điện thoại", "Dairy farm", "Dairy consulting", "Dairy equipment store", "Milk paint store", "Milk crate supplier",
    "Salón de tatuajes", "Salón de belleza", "Teatro", "Teatro infantil", "Школа кулинарии", "Магазин буфетов", "Магазин шашлычных мангалов", "Магазин чайников",
    "Чайная посуда", "Чайная церемония", "Пивная кружка", "Пивные кружки оптом", "Tea towel shop", "Tea light candle store", "Teacher training",
    "Crème brûlée kit brand", "Latte art class", "Tetris arcade"];
  const ids = (w: string) => previewPlan(w, "Houston, TX", undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string) => `${w}: ${segmentOf(w)}, kind ${kindOf(w).key} ${kindOf(w).naics?.[0] ?? ""}, ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}, ${ids(w).filter(id => /alcohol|tabc|ttb|food/.test(id)).join(",") || "no food or alcohol step"}`;
  forEvery("tea houses: a tea house, tea room or tea stall in any language Placetta speaks is a food place that serves tea and no alcohol, with Houston's food dealer's permit and Texas's food manager on its plan",
    TEA, w => { const h = ids(w); return (segmentOf(w) === "restaurant" && kindOf(w).key === "tea" && !sellsAlcohol(w) && h.includes("pv-hou-food-dealer") && h.includes("pv-tx-food-manager")) || read(w); });
  forEvery("dairy stores: a dairy or milk store in any language Placetta speaks is a specialty food store (NAICS 445298) that sells no alcohol, with Houston's food dealer's permit",
    DAIRY, w => (kindOf(w).key === "specialtyfood" && kindOf(w).naics?.[0] === "445298" && !sellsAlcohol(w) && ids(w).includes("pv-hou-food-dealer")) || read(w));
  forEvery("tea houses and dairy stores: one named in any language Placetta speaks, then \"in Houston, TX\", starts an account there",
    [...TEA, ...DAIRY], w => { const r = readStart(`${w} in Houston, TX`); return (r?.city === "Houston" && r?.state === "TX") || `${w} in Houston, TX: ${r ? `${r.city}, ${r.state}` : "not read"}`; });
  forEvery("Russian: a word with a й reads as written, so a шашлычная, a пышечная, a трактир or a харчевня is a restaurant, a рюмочная a bar, a чайный магазин a tea store, a конфетная лавка a candy store and a пивной магазин a liquor store",
    RU, ([w, k]) => (kindOf(w).key === k && (k === "restaurant" || k === "bar" ? segmentOf(w) === "restaurant" && ids(w).includes("pv-hou-food-dealer") : true) && (k === "bar" || k === "liquor") === sellsAlcohol(w)) || read(w));
  forEvery("tea houses and dairy stores: a motorbike or phone repair shop (cửa hàng sửa), a dairy farm or consultant, a dairy equipment or milk paint store, a tattoo or beauty salon, a theater, a cooking school, a kettle or tea ware shop and a beer mug are no food place and pour nothing",
    NOT_FOOD, w => (segmentOf(w) !== "restaurant" && !["tea", "specialtyfood", "restaurant", "bar"].includes(kindOf(w).key) && !sellsAlcohol(w) && !ids(w).some(id => /food|alcohol|tabc/.test(id))) || read(w));
  forEvery("tea houses and dairy stores: a dairy bar, a milk bar, a milkshake bar and an ice cream bar serve food and pour no alcohol",
    ["Dairy bar", "Milk bar", "Milkshake bar", "Ice cream bar"], w => (segmentOf(w) === "restaurant" && kindOf(w).key !== "bar" && !sellsAlcohol(w) && !ids(w).some(id => /alcohol|tabc/.test(id))) || read(w));
}

// 2026-12-10 (bug hunt): a liquor store sold alcohol on the plan only when it named a drink in English beside "store" or
// "shop" (of the other languages, only 洋酒行 did):
// a "Package store" (Texas's TABC issues a Package Store Permit), a "Bottle shop", a "Whiskey shop", an
// "Off-licence", a licorería, a caviste, a Weinhandlung, a slijterij, a tekel bayi, a винный магазин, a 酒屋, a 酒类专卖店
// or a 주류 판매점 got no alcohol step (69 of these 82), none went on the forms as a liquor store (NAICS 445320), and 104
// of their 164 first lines started no account. A 居酒屋 or a 이자카야 poured nothing where an "Izakaya" did. One list
// (LIQUOR_STORES in src/forms/registry.ts) now names liquor stores for the alcohol test, the kind and the first screen
{
  const LIQ = [
    "Liquor store", "Liquor stores", "Liquor mart", "Package store", "Package liquor store", "Bottle shop", "Bottle store", "Off-licence", "Off-license", "Wine shop",
    "Wine store", "Wine merchant", "Wine and spirits store", "Beer store", "Beer and wine store", "Craft beer shop", "Whiskey shop", "Sake shop", "Licorería",
    "Licorerías", "Tienda de vinos", "Tienda de licores", "Vinatería", "Expendio de cerveza", "Depósito de cerveza", "Loja de vinhos", "Garrafeira", "Cave à vin",
    "Cave à vins", "Caviste", "Magasin de vins", "Negozio di vini", "Weinhandlung", "Weinhändler", "Spirituosenhandlung", "Spirituosengeschäft", "Getränkemarkt",
    "Slijterij", "Wijnhandel", "Drankenhandel", "Vinhandel", "Vinbutik", "Viinikauppa", "Tekel bayi", "Tekel bayii", "İçki dükkanı", "Şarap dükkanı", "Винный магазин",
    "Алкомаркет", "Магазин алкоголя", "Магазин вина", "Cửa hàng rượu", "Tiệm rượu", "Toko minuman keras", "Toko miras", "Kedai arak", "متجر خمور", "محل خمور",
    "محل مشروبات كحولية", "शराब की दुकान", "वाइन शॉप", "মদের দোকান", "ร้านขายเหล้า", "ร้านขายไวน์", "酒屋", "酒販店", "リカーショップ", "ワインショップ", "酒行", "酒类专卖店", "红酒专卖店", "洋酒行",
    "烟酒店", "酒铺", "酒類專賣店", "紅酒專賣店", "주류 판매점", "주류 전문점", "와인샵", "와인 가게", "술 가게", "보틀샵"];
  const NOT = [
    "Wine rack store", "Wine glass shop", "Homebrew supply store", "Packaging store", "Package delivery store", "Package shipping store", "Baby bottle shop",
    "Water bottle store", "Bottle recycling center", "Liquor license consultant", "Wine tours", "Cave tours", "Caving gear shop", "Off-road shop", "Vintage store",
    "Vinyl record store", "Garrafas de água", "Tienda de ropa", "Cave diving school", "Weinberg tours", "Hotel", "酒店", "酒店用品", "酒精消毒液", "Bottled water delivery",
    "Packaged ice store", "Kombucha shop", "Root beer stand", "Ginger beer brand", "Non-alcoholic wine shop", "Alcohol-free bottle shop", "酒行业协会"];
  const ids = (w: string, c = "Houston, TX") => previewPlan(w, c, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  const read = (w: string) => `${w}: ${segmentOf(w)}, kind ${kindOf(w)?.key ?? "none"} ${kindOf(w)?.naics?.[0] ?? ""}, ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}, ${ids(w).filter(id => /alcohol|tabc|ttb|food/.test(id)).join(",") || "no alcohol or food step"}`;
  forEvery("liquor stores: a liquor, package, bottle or wine store in any language Placetta speaks sells alcohol and no food, with the state's alcohol step and TTB's dealer registration, and is a liquor store on the forms (NAICS 445320)",
    LIQ, w => { const h = ids(w), la = ids(w, "Los Angeles, CA");
      return (segmentOf(w) === "retail" && kindOf(w)?.naics?.[0] === "445320" && sellsAlcohol(w) && h.includes("pv-g-alcohol") && h.includes("pv-ttb-dealer") && !h.some(id => /food/.test(id)) && la.includes("pv-ca-abc")) || read(w); });
  forEvery("liquor stores: a liquor store named in any language Placetta speaks, then \"in Houston, TX\", starts an account there",
    LIQ, w => { const r = readStart(`${w} in Houston, TX`); return (r?.city === "Houston" && r?.state === "TX") || `${w} in Houston, TX: ${r ? `${r.city}, ${r.state}` : "not read"}`; });
  forEvery("liquor stores: a wine rack, wine glass, baby bottle or packaging store, a liquor license consultant, a wine tour, a non-alcoholic wine shop, a 酒店 and 酒精消毒液 sell no alcohol and are no liquor store",
    NOT, w => (!sellsAlcohol(w) && kindOf(w)?.key !== "liquor" && !ids(w).some(id => /alcohol|tabc|ttb/.test(id))) || read(w));
  forEvery("liquor stores: a bar, a soju bar, an izakaya, a 居酒屋 and a 이자카야 pour alcohol and are no liquor store; a grocery and a convenience store keep their kind",
    [["Bar", "bar"], ["Wine bar", "bar"], ["Soju bar", "bar"], ["술집", "bar"], ["와인바", "bar"], ["Izakaya", ""], ["居酒屋", ""], ["이자카야", ""], ["Grocery store", "grocery"], ["Convenience store", "convenience"]] as const,
    ([w, k]) => (k === "grocery" || k === "convenience" ? kindOf(w)?.key === k : sellsAlcohol(w) && ids(w).includes("pv-tx-tabc") && kindOf(w)?.key !== "liquor" && (!k || kindOf(w)?.key === k)) || read(w));
}

// 2026-12-10 (bug hunt 06:40): 1211d8305's liquor store list read "package store", "bottle shop" and "beer shop" without
// the words before them, and its no-alcohol test knew only English: a mail and package store, a root or ginger beer shop,
// a perfume, antique or vintage bottle shop, a zero-proof or sober bottle shop and a non-alcoholic wine shop named in
// Spanish, German, Japanese, Korean or Traditional Chinese got a state alcohol license and went on the forms as a liquor
// store (LESSONS 2026-12-10 "a mail and package store got a liquor license")
{
  const NOT = ["Mail and package store", "Shipping and package store", "Pack and ship package store", "UPS package store", "Postal and package store", "Root beer shop",
    "Ginger beer store", "Perfume bottle shop", "Antique bottle shop", "Vintage bottle shop", "Zero-proof bottle shop", "Zero proof liquor store", "Sober bottle shop",
    "Alcohol free wine shop", "Dealcoholized wine shop", "Tienda de vinos sin alcohol", "alkoholfreie Weinhandlung", "ノンアルコール ワインショップ", "無酒精葡萄酒專賣", "무알코올 와인샵"];
  const YES = ["Package store", "Package liquor store", "Bottle shop", "Beer store", "Wine shop", "Root beer and wine store", "Sober Sam's Liquor store"];
  const alc = (w: string) => previewPlan(w, "Houston, TX", undefined, { today: "2026-12-10" }).apps.map(a => a.id).filter(id => /alcohol|tabc|ttb/.test(id));
  forEvery("liquor stores: a mail and package store, a root beer shop, a perfume or antique bottle shop and a zero-proof or non-alcoholic wine shop in any language sell no alcohol and are no liquor store",
    NOT, w => (!sellsAlcohol(w) && kindOf(w)?.key !== "liquor" && alc(w).length === 0) || `${w}: ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}, kind ${kindOf(w)?.key ?? "none"}, ${alc(w).join(",") || "no alcohol step"}`);
  forEvery("liquor stores: a package store, a bottle shop and a liquor store with \"sober\" in its name still sell alcohol",
    YES, w => (sellsAlcohol(w) && kindOf(w)?.key === "liquor" && alc(w).length > 0) || `${w}: ${sellsAlcohol(w) ? "sells alcohol" : "sells none"}, kind ${kindOf(w)?.key ?? "none"}`);
}

// 2026-12-09: a smoke shop, a vape shop or a cigar lounge got no tobacco or vapor retailer licence in any state (0 of 432
// such plans across 18 cities). Texas, California, New York, Illinois, Florida and Washington now name theirs, read from
// each state's own page; every other state gets a row that says who to ask. A maker, a wholesaler, a school or a
// smoke-free bar gets none (src/forms/sectors.ts smokes)
{
  const TOB = ["Cigar shop", "Tobacconist", "Tobacco shop", "Cigar lounge", "Hookah lounge", "Shisha lounge", "烟草店", "雪茄吧", "水烟馆", "烟酒店"];
  const VAPE = ["Vape shop", "E-cigarette store", "Vapor lounge", "E-liquid shop", "电子烟店"];
  const BOTH = ["Smoke shop", "Smoke and vape shop", "Tobacco and vape shop", "Smoke & vape shop"];
  const NOT = ["BBQ smokehouse", "Smoked meats restaurant", "Vapor barrier installer", "Smoking cessation clinic", "Smoke detector installer", "Cigar box guitar maker",
    "Anti-vaping nonprofit", "Smoke-free bar", "Tobacco-free pharmacy", "Cigar factory", "Vape distributor", "Tobacco wholesaler", "E-liquid manufacturer",
    "Hookah repair", "Cigar school", "Tobacco farm", "Vape app", "Cigar brand"];
  const STATE = {
    TX: [["tx-cpa-tobacco-retailer"], ["tx-cpa-ecig-retailer"]], CA: [["ca-cdtfa-tobacco-retailer"], ["ca-cdtfa-tobacco-retailer"]],
    NY: [["ny-dtf-tobacco-retail-dealer"], ["ny-dtf-vapor-dealer"]], IL: [["il-dor-tobacco-retailer"], ["il-dor-tobacco-retailer"]],
    FL: [["fl-abt-tobacco-retailer"], ["fl-abt-nicotine-retailer"]], WA: [["wa-dor-tobacco-retailer"], ["wa-dor-vapor-retailer"]],
  } as Record<string, [string[], string[]]>;
  const CITIES = ["Houston, TX", "Los Angeles, CA", "Buffalo, NY", "Chicago, IL", "Miami, FL", "Seattle, WA", "Atlanta, GA", "Denver, CO", "Phoenix, AZ", "Boston, MA"];
  const ids = (w: string, c: string) => previewPlan(w, c).apps.map(a => a.official ?? a.id);
  const SMOKE_IDS = new Set(Object.values(STATE).flat(2));
  const smokeIds = (got: string[]) => got.filter(id => SMOKE_IDS.has(id) || /tobacco-retailer$/.test(id) || id === "nyc-tobacco-dealer");
  const check = (w: string, c: string, tob: boolean, vape: boolean) => {
    const st = c.split(", ")[1], got = ids(w, c), s = STATE[st];
    const want = s ? [...(tob ? s[0] : []), ...(vape ? s[1] : [])] : [];
    const miss = want.filter(id => !got.includes(id)), generic = got.some(id => /^pv-g-tobacco-retailer$/.test(id));
    const extra = smokeIds(got).filter(id => !want.includes(id) && !(!s && generic && id === "pv-g-tobacco-retailer"));
    const wrong = [miss.length && `missing ${miss.join(",")}`, !s && !generic && "no row for the state's licence", extra.length && `extra ${extra.join(",")}`].filter(Boolean);
    return !wrong.length || `${w} @ ${c}: ${wrong.join("; ")}`;
  };
  const pairs = (lines: string[]) => lines.flatMap(w => CITIES.map(c => [w, c] as const));
  forEvery("tobacco: a cigar shop, tobacconist, hookah lounge or 烟草店 gets the state's tobacco retailer licence (TX, CA, NY, IL, FL, WA by name, a row naming who to ask elsewhere), and no vapor licence it doesn't need", pairs(TOB), ([w, c]) => check(w, c, true, false));
  forEvery("tobacco: a vape shop, e-cigarette store or 电子烟店 gets the state's vapor or e-cigarette retailer licence", pairs(VAPE), ([w, c]) => check(w, c, false, true));
  forEvery("tobacco: a smoke shop or a smoke and vape shop gets both the tobacco and the vapor retailer licence", pairs(BOTH), ([w, c]) => check(w, c, true, true));
  forEvery("tobacco: a smokehouse, a smoke-free bar, a vapor barrier installer, a cigar factory, a vape distributor, a cigar school or a tobacco farm sells no tobacco at retail: no retailer licence", pairs(NOT), ([w, c]) =>
    !smokeIds(ids(w, c)).length || `${w} @ ${c}: ${smokeIds(ids(w, c)).join(",")}`);
  forEvery("tobacco: a smoke shop or a vape shop is NAICS 459991 on the forms, and a hookah lounge or a cigar bar is not (it serves)", [["Smoke shop", true], ["Vape shop", true], ["烟草店", true], ["Hookah lounge", false], ["雪茄吧", false]] as const, ([w, want]) =>
    ((kindOf(w).naics?.[0] === "459991") === want) || `${w}: ${kindOf(w).naics?.[0]}`);
  forEvery("tobacco: New York's sales tax registration answers yes to selling cigarettes or tobacco for a tobacco shop, and leaves it for a vape-only shop", [["Tobacco shop", "Yes"], ["Smoke shop", "Yes"], ["Vape shop", undefined]] as const, ([w, want]) => {
    const p = prefill(previewPlan(w, "Buffalo, NY", undefined, { entity: "Ember Goods LLC", today: "2026-12-09" }).apps, { what: w, where: "Buffalo, NY", legal: "Ember Goods LLC", owner: "Ana Lopez", today: "2026-12-09" });
    const got = p.apps.find(a => a.official === "ny-dtf-17")?.fields.find(f => f.id === "tobacco")?.value;
    return (got || undefined) === want || `${w}: "${got}"`;
  });
}

// 2026-12-09: a pharmacy, a gun shop, a car dealer, a daycare or a funeral home got no licence for its trade (0 of 1,056
// plans for 19 licensed trades in 16 cities). In the US the row names the state agency that licenses the trade, beside
// ATF's federal firearms licence and DEA's pharmacy registration (quoted from their pages); Hong Kong and Macau plan the
// library's licence; another country gets a row naming its regulator. A supplier, a maker, a school or an app is not
// the trade (src/forms/trades.ts)
{
  const YES: Record<string, string[]> = {
    pharmacy: ["Pharmacy", "Independent drugstore", "药房"], firearms: ["Gun shop", "Firearms dealer", "枪店"], pawn: ["Pawn shop", "当铺"],
    carDealer: ["Used car dealership", "Motorcycle dealer", "二手车行"], childCare: ["Daycare center", "Preschool", "托儿所"],
    massage: ["Massage spa", "Foot reflexology", "按摩店"], tattoo: ["Tattoo studio", "纹身店"], contractor: ["Plumbing contractor", "General contractor", "装修公司"],
    realEstate: ["Real estate brokerage", "房地产中介"], funeral: ["Funeral home", "Crematory", "殡仪馆"], mover: ["Moving company", "搬家公司"],
    security: ["Security guard company", "Private security firm", "保安公司"], homeCare: ["Home care agency", "居家护理机构"], careHome: ["Assisted living facility", "Nursing home", "养老院"],
    vet: ["Veterinary clinic", "Animal hospital", "宠物医院"], clinic: ["Medical clinic", "Dental clinic", "诊所"], lodging: ["Boutique hotel", "Bed and breakfast", "酒店"],
    travelAgency: ["Travel agency", "Tour operator", "旅行社"], employmentAgency: ["Staffing agency", "Employment agency", "职业介绍所"],
  };
  const NOT = ["Pharmacy software", "Real estate photography", "Plumbing supply store", "Dog daycare", "Massage chair store", "Massage gun brand", "Glue gun store",
    "Hotel bar", "Hotel booking app", "Car wash", "Auto parts dealer", "Bicycle shop", "电动车店", "Tattoo removal clinic", "Security camera store", "Cybersecurity consulting",
    "Travel gear store", "Recruiting software", "Nursing school", "Security training academy", "Firearms training course", "Real estate school", "Contractor supply wholesaler",
    "宠物店", "药品批发", "烟酒店", "酒店用品店", "Coffee shop", "Hair salon"];
  const CITIES = ["Houston, TX", "Brooklyn, NY", "Seattle, WA", "Denver, CO", "Hong Kong", "Macau", "Tokyo", "London"];
  const KEYS = Object.keys(YES), byId = new Map(FORMS.map(f => [f.id, f]));
  // each step's trades: a row or form for one trade, or one that serves any of several (Macau's social facility licence)
  const stepTrades = (w: string, c: string) => previewPlan(w, c).apps.map(a => {
    const id = a.official ?? a.id, g = /^pv-g-trade-(\w+)$/.exec(id); if (g) return [g[1]];
    const f = byId.get(id) as { needs?: Record<string, boolean>; anyOf?: string[] } | undefined;
    return f ? KEYS.filter(k => f.needs?.[k] || f.anyOf?.includes(k)) : [];
  }).filter(ks => ks.length);
  const tradesIn = (w: string, c: string) => stepTrades(w, c).flat();
  const lines = Object.entries(YES).flatMap(([k, ls]) => ls.map(w => [k, w] as const));
  forEvery("trades: a pharmacy, gun shop, pawn shop, car dealer, daycare, massage spa, tattoo studio, contractor, real estate brokerage, funeral home, mover, security company, home care agency, care home, vet, clinic, hotel, travel agency or staffing agency gets its trade's licence and no other trade's, in the US, Hong Kong, Macau and abroad",
    lines.flatMap(([k, w]) => CITIES.map(c => [k, w, c] as const)), ([k, w, c]) => {
      const steps = stepTrades(w, c), got = [...new Set(steps.flat())];
      return (steps.some(ks => ks.includes(k)) && steps.every(ks => ks.includes(k))) || `${w} @ ${c}: ${got.join(",") || "nothing"}`;
    });
  forEvery("trades: in the US a gun shop gets ATF's federal firearms licence and a pharmacy DEA's registration, each claimed from the agency's own page",
    [["Gun shop", "atf-ffl"], ["Firearms dealer", "atf-ffl"], ["Pharmacy", "dea-224"], ["药房", "dea-224"]].flatMap(([w, id]) => ["Houston, TX", "Brooklyn, NY", "Denver, CO", "Atlanta, GA"].map(c => [w, id, c] as const)),
    ([w, id, c]) => { const a = previewPlan(w, c).apps.find(x => x.official === id); return (!!a && !a.abstain) || `${w} @ ${c}: ${a ? "asks instead of claiming" : "missing"}`; });
  forEvery("trades: Hong Kong and Macau plan the library's own licence for the trade, never a row that only names who to ask",
    [["Pharmacy", "Hong Kong", "hk-ppb-authorized-seller-of-poisons"], ["Massage spa", "Hong Kong", "hk-massage-establishment"], ["Travel agency", "Hong Kong", "hk-tia-travel-agent-licence"],
     ["Real estate brokerage", "Hong Kong", "hk-eaa-company-licence"], ["Medical clinic", "Hong Kong", "hk-dh-clinic-licence"], ["Daycare center", "Hong Kong", "hk-swd-child-care-centre"],
     ["Nursing home", "Hong Kong", "hk-swd-rche-licence"], ["Pawn shop", "Hong Kong", "hk-hkpf-pawnbrokers-licence"], ["Boutique hotel", "Hong Kong", "hk-hotel-guesthouse"],
     ["Staffing agency", "Hong Kong", "hk-employment-agency"], ["Pharmacy", "Macau", "mac-pharmacy-licence"], ["Boutique hotel", "Macau", "mac-dst-hotel"],
     ["Massage spa", "Macau", "mac-dst-sauna-massage"], ["Travel agency", "Macau", "mac-dst-travel-agency"], ["Staffing agency", "Macau", "mac-dsal-employment-agency"],
     ["Security guard company", "Macau", "mac-cpsp-security-company"], ["Daycare center", "Macau", "mac-ias-social-facility"], ["Nursing home", "Macau", "mac-ias-social-facility"]] as const,
    ([w, c, id]) => { const ids = previewPlan(w, c).apps.map(a => a.official ?? a.id); return (ids.includes(id) && !ids.some(x => x.startsWith("pv-g-trade-"))) || `${w} @ ${c}: ${ids.filter(x => x === id || x.startsWith("pv-g-trade-")).join(",") || "neither"}`; });
  forEvery("trades: a supplier, maker, wholesaler, school, app or a namesake (pharmacy software, a dog daycare, a massage chair store, a glue gun store, a hotel bar, 烟酒店) gets no trade licence",
    NOT.flatMap(w => CITIES.map(c => [w, c] as const)), ([w, c]) => { const got = tradesIn(w, c); return !got.length || `${w} @ ${c}: ${[...new Set(got)].join(",")}`; });
}

// 2026-12-09 (bug hunt): the tobacco and trades pushes read their words in English and Simplified Chinese only. A 藥房 or
// 煙草店 in Hong Kong, a farmacia in Madrid, a 薬局 in Tokyo, a 약국 in Seoul, a tabaquería, a Tabakladen and a 전자담배 매장
// got no licence for the trade; a "boutique de cigarette électronique" was a cigarette shop, a cigarette boat rental a
// tobacco seller (src/forms/trades.ts ABROAD, src/forms/sectors.ts smokes)
{
  const T: [string, string][] = [["pharmacy", "藥房"], ["pharmacy", "藥局"], ["pharmacy", "Farmacia"], ["pharmacy", "Apotheke"], ["pharmacy", "Pharmacie"], ["pharmacy", "薬局"], ["pharmacy", "약국"],
    ["childCare", "托兒所"], ["childCare", "幼兒園"], ["childCare", "Guardería"], ["childCare", "Crèche"], ["childCare", "保育園"], ["childCare", "어린이집"], ["childCare", "Escuela infantil"],
    ["pawn", "當舖"], ["pawn", "Casa de empeño"], ["pawn", "質屋"], ["pawn", "전당포"], ["firearms", "Armería"], ["firearms", "Waffenladen"], ["firearms", "槍店"],
    ["carDealer", "二手車行"], ["carDealer", "Autohaus"], ["carDealer", "Concesionario de autos"], ["tattoo", "紋身店"], ["tattoo", "Estudio de tatuajes"], ["tattoo", "Tattoostudio"], ["tattoo", "타투샵"],
    ["realEstate", "地產代理"], ["realEstate", "Inmobiliaria"], ["realEstate", "Agence immobilière"], ["realEstate", "不動産会社"], ["realEstate", "부동산"],
    ["funeral", "殯儀館"], ["funeral", "Funeraria"], ["funeral", "Pompes funèbres"], ["funeral", "Bestattungsinstitut"], ["funeral", "葬儀社"], ["funeral", "장례식장"],
    ["mover", "Mudanzas"], ["mover", "Umzugsfirma"], ["mover", "引越し業者"], ["careHome", "養老院"], ["careHome", "Residencia de ancianos"], ["careHome", "Pflegeheim"], ["careHome", "老人ホーム"], ["careHome", "요양원"],
    ["vet", "獸醫診所"], ["vet", "Clínica veterinaria"], ["vet", "Tierarztpraxis"], ["vet", "動物病院"], ["vet", "동물병원"], ["clinic", "診所"], ["clinic", "Clínica dental"], ["clinic", "Zahnarztpraxis"], ["clinic", "歯科クリニック"], ["clinic", "치과"],
    ["lodging", "賓館"], ["lodging", "Hostal"], ["lodging", "Gasthaus"], ["lodging", "旅館"], ["lodging", "게스트하우스"], ["massage", "Centro de masajes"], ["massage", "マッサージ店"], ["massage", "마사지샵"],
    ["travelAgency", "Agencia de viajes"], ["travelAgency", "Reisebüro"], ["travelAgency", "旅行代理店"], ["travelAgency", "여행사"],
    ["employmentAgency", "職業介紹所"], ["employmentAgency", "Agencia de empleo"], ["employmentAgency", "Personalvermittlung"], ["employmentAgency", "人材紹介会社"], ["employmentAgency", "직업소개소"],
    ["security", "Empresa de seguridad"], ["security", "Sicherheitsdienst"], ["security", "警備会社"], ["homeCare", "Pflegedienst"], ["homeCare", "訪問介護"]];
  forEvery("trades abroad: a licensed trade named in Traditional Chinese, Spanish, French, German, Japanese or Korean is that trade, and no other", T, ([k, w]) => {
    const got = tradesOf(w); return (got.length === 1 && got[0] === k) || `${w}: ${got.join(",") || "nothing"}`; });
  forEvery("trades abroad: Hong Kong plans its own licence for a 藥房, a 地產代理, a 當舖 or a 托兒所 written in Traditional", [["藥房", "hk-ppb-authorized-seller-of-poisons"], ["地產代理", "hk-eaa-company-licence"], ["當舖", "hk-hkpf-pawnbrokers-licence"], ["托兒所", "hk-swd-child-care-centre"], ["職業介紹所", "hk-employment-agency"]] as const,
    ([w, id]) => { const ids = previewPlan(w, "Hong Kong").apps.map(a => a.official ?? a.id); return ids.includes(id) || `${w}: ${ids.join(",")}`; });
  const NOT_T = ["Fábrica de muebles para farmacias", "Escuela de tatuajes", "Software inmobiliario", "Tienda de mascotas", "Großhandel für Apothekenbedarf", "Kita Sushi", "国会議員事務所", "국회의원 사무소", "ペットクリニック"];
  forEvery("trades abroad: a maker, wholesaler, school or software firm for a trade, or a namesake, in another language is not the trade", NOT_T, w => {
    const got = tradesOf(w); return !got.length || `${w}: ${got.join(",")}`; });
  const SM: [string, boolean, boolean][] = [["煙草店", true, false], ["香煙店", true, false], ["電子煙店", false, true], ["Tabaquería", true, false], ["Estanco", true, false], ["Tienda de vapeo", false, true],
    ["Bureau de tabac", true, false], ["Boutique de cigarette électronique", false, true], ["Tabakladen", true, false], ["E-Zigaretten Shop", false, true], ["Tabaccheria", true, false],
    ["Tabacaria", true, false], ["タバコ屋", true, false], ["電子タバコ専門店", false, true], ["담배 가게", true, false], ["전자담배 매장", false, true],
    ["Cigarette boat rentals", false, false], ["Vapor sauna spa", false, false], ["Fábrica de tabaco", false, false], ["Tabak-Großhandel", false, false], ["タバコ工場", false, false]];
  forEvery("tobacco abroad: a tobacco or vape seller named in Traditional Chinese, Spanish, French, German, Italian, Portuguese, Japanese or Korean sells what its name says; an e-cigarette is a vape in every language, and a cigarette boat or a vapor sauna sells neither", SM, ([w, tob, vape]) => {
    const g = smokes(w); return (g.tobacco === tob && g.vapes === vape) || `${w}: ${JSON.stringify(g)}`; });
  forEvery("tobacco abroad: a 煙草店 or a tabaquería in Houston gets Texas's tobacco retailer permit, a 電子煙店 its e-cigarette permit", [["煙草店", "tx-cpa-tobacco-retailer"], ["Tabaquería", "tx-cpa-tobacco-retailer"], ["電子煙店", "tx-cpa-ecig-retailer"], ["Tienda de vapeo", "tx-cpa-ecig-retailer"]] as const,
    ([w, id]) => { const ids = previewPlan(w, "Houston, TX").apps.map(a => a.official ?? a.id); return ids.includes(id) || `${w}: missing ${id}`; });
}

// 2026-12-09: a pharmacy, a daycare or a funeral home went on the IRS's SS-4 and the states' forms as a retail store
// selling "Retail goods", with no NAICS code. Each licensed trade now takes the IRS's own box for it (Other with the
// activity written beside it where the IRS's list doesn't name it), and a NAICS code where the line says which industry
// (src/plan/prefill.ts TRADE_KIND)
{
  const ss4 = (w: string, c = "Houston, TX") => prefill(previewPlan(w, c, undefined, { entity: "Sunrise Group LLC", today: "2026-12-09" }).apps,
    { what: w, where: c, legal: "Sunrise Group LLC", owner: "Ana Lopez", today: "2026-12-09" }).apps;
  const BOX: Record<string, number> = { health: 0, construction: 2, transport: 4, accommodation: 5, retail: 7, "real estate": 8, other: 11 };
  forEvery("trade kinds: the IRS's SS-4 checks each licensed trade's own box on line 16 (a daycare health care and social assistance, a contractor construction, a funeral home Other with its activity beside it) and says what it provides on line 17",
    [["Pharmacy", "Retail", "Prescription drugs"], ["Daycare center", "Health care & social assistance", "Child care"], ["托儿所", "Health care & social assistance", "Child care"],
     ["Dental clinic", "Health care & social assistance", "Dental care"], ["Nursing home", "Health care & social assistance", "Residential care"], ["Plumbing contractor", "Construction", "Construction work"],
     ["装修公司", "Construction", "Construction work"], ["Real estate brokerage", "Real estate", "Real estate brokerage"], ["Moving company", "Transportation & warehousing", "Household and office moving"],
     ["Boutique hotel", "Accommodation & food service", "Lodging"], ["Funeral home", "Other: Funeral services", "Funeral services"], ["Veterinary clinic", "Other: Veterinary services", "Veterinary care"],
     ["Staffing agency", "Other: Staffing services", "Temporary staffing"], ["Security guard company", "Other: Security guard services", "Security guard services"],
     ["Tattoo studio", "Other: Tattooing and body piercing", "Tattooing"], ["Travel agency", "Other: Travel agency", "Travel arrangements"]] as const,
    ([w, l16, l17]) => {
      const f = ss4(w).find(a => a.official === "irs-ss4")?.fields, v = (id: string) => f?.find(x => x.id === id)?.value ?? "";
      const box = Object.entries(BOX).find(([k]) => l16.toLowerCase().startsWith(k))?.[1];
      const wrote = linesOf("irs-ss4", { l16: v("l16") }).filter(x => x.id === "l16").map(x => x.kind === "text" ? `text:${x.v}` : x.name);
      const want = [`topmostSubform[0].Page1[0].c1_7[${box}]`, ...(l16.startsWith("Other: ") ? [`text:${l16.slice(7)}`] : [])];
      return (v("l16") === l16 && v("l17").startsWith(l17) && JSON.stringify(wrote) === JSON.stringify(want)) || `${w}: line 16 "${v("l16")}" (${wrote.join(", ")}), line 17 "${v("l17")}"`;
    });
  forEvery("trade kinds: a licensed trade gets the NAICS code of its industry, with its 2022 title, only where the line says which (a car dealership may sell new cars or used, a medical clinic may be a doctor's office or an outpatient centre)",
    [["Pharmacy", "456110"], ["药房", "456110"], ["Daycare center", "624410"], ["After-school program", "624410"], ["Funeral home", "812210"], ["Crematory", "812220"], ["Moving company", "484210"],
     ["Security guard company", "561612"], ["Private investigator", "561611"], ["Veterinary clinic", "541940"], ["Dental clinic", "621210"], ["Boutique hotel", "721110"], ["Bed and breakfast", "721191"],
     ["Travel agency", "561510"], ["Tour operator", "561520"], ["Staffing agency", "561320"], ["Employment agency", "561311"], ["Real estate brokerage", "531210"], ["Plumbing contractor", "238220"],
     ["Electrical contractor", "238210"], ["Used car dealership", "441120"], ["New car dealership", "441110"], ["Motorcycle dealer", "441227"], ["Nursing home", "623110"], ["Home health agency", "621610"],
     ["Car dealership", ""], ["General contractor", ""], ["Medical clinic", ""], ["Assisted living facility", ""], ["Home care agency", ""], ["Gun shop", ""], ["Pawn shop", ""], ["Massage spa", ""],
     ["Landscaping contractor", ""]] as const,
    ([w, code]) => (kindOf(w).naics?.[0] ?? "") === code || `${w}: NAICS ${kindOf(w).naics?.join(" ") ?? "none"}`);
  forEvery("trade kinds: a state form's principal activity takes only a choice the trade is (New York's DOL-100: a pharmacy retail trade, a hotel accommodations, a daycare, a mover or a funeral home none of its four)",
    [["Pharmacy", "Retail trade"], ["Boutique hotel", "Food service, drinking & accommodations"], ["Daycare center", ""], ["Moving company", ""], ["Funeral home", ""], ["Real estate brokerage", ""]] as const,
    ([w, want]) => { const got = ss4(w, "Brooklyn, NY").find(a => a.official === "ny-dol-100")?.fields.find(x => x.id === "activity")?.value ?? ""; return got === want || `${w}: "${got}"`; });
  forEvery("trade kinds: a food place, a grocery and the look-alikes keep their own kind; a trade sold online is still the trade",
    [["Coffee shop and tattoo studio", "coffee"], ["Pharmacy and grocery", "grocery"], ["Hotel with restaurant", "restaurant"], ["Bakery and daycare", "bakery"], ["Pharmacy software", "retail"],
     ["Dog daycare", "petcare"], ["Plumbing supply store", "retail"], ["Hotel booking app", "retail"], ["Online travel agency", "travelAgency"], ["Smoke shop", "tobacco"], ["Cookie factory", "foodplant"]] as const,
    ([w, key]) => kindOf(w).key === key || `${w}: ${kindOf(w).key}`);
}

/* 2026-12-09: a line's first sentence ended at the first dot. The Licenses list read "Odelia is filling the U.S", the
   Stores and Home lists "Filing with the St", "remember our fee is $1.50" kept "our fee is $1", and a Chinese line with
   two sentences kept both while its English kept one. And the list's "Pay the $5,000 agency fee" was in dollars for a
   HK$5,000 fee. */
{
  const DOTS = ["the U.S. return", "St. Louis County", "Form No. 5 for it", "Dr. Patel's clinic", "the e.g. rule", "C. Ortiz", "a fee of $1.50 each", "a rate of 8.25% here", "hi@acme.com", "acme.co.uk", "Unit 4.2B", "Sept. 30 at noon", "Acme Inc. files it", "Washington, D.C. office", "version 2.0 forms"];
  forEvery("sentences: a dot inside an abbreviation, a number, an address or before a word in lower case never ends a sentence (\"the U.S. return\", \"$1.50\", \"hi@acme.com\")",
    DOTS.flatMap(d => [`Odelia is filing ${d}. Then you approve it`, `remember ${d}. And file the permit`]),
    x => { const want = x.replace(/^remember /, "").split(/\. (?:Then|And) /)[0];
      const got = x.startsWith("remember") ? chatCommand(x)?.text : firstSentence(x);
      return got === want || `${JSON.stringify(x)} -> ${JSON.stringify(got)}`; });
  forEvery("sentences: a Chinese line's first sentence ends at 。！？ with no space after, as an English one does at its full stop",
    ["Odelia 正在填写。随后交您批准", "已签发。存于文件中", "门店已迁至 Newport Beach！快哉将重新梳理当地许可", "资料齐了吗？还差租约"],
    x => { const want = x.split(/[。！？]/)[0], got = firstSentence(x).replace(/[！？]$/, ""), mem = chatCommand("记住：" + x)?.text?.replace(/[？]$/, "");
      return (got === want && mem === want) || `${x} -> ${got} / ${mem}`; });
  const CUR: [string, number, string][] = [["HKD", 5000, "HK$5,000"], ["GBP", 450, "£450"], ["EUR", 480, "€480"], ["JPY", 4000, "¥4,000"], ["USD", 1385, "$1,385"], ["USD", 6032.6, "$6,032.60"]];
  forEvery("ledger: a fee to pay in the Licenses list is in the license's own currency, in both languages",
    CUR, ([cur, fee, said]) => {
      const a = { id: "x", name: B("Licence", "牌照"), agency: B("Agency", "机构"), level: "city", status: "ready", fees: [], est: B("x", "x"), source: { label: "x", url: "https://x.gov" }, fields: [], checklist: [], currency: cur } as unknown as Application;
      const r = stepRow({ key: "k", app: a, kind: "pay", unblocks: [], opening: false, empty: 0, approval: { id: "ap", fee } as unknown as Approval } as unknown as FocusStep);
      return (r.now.en === `Pay the ${said} agency fee` && r.now.zh.includes(said)) || `${cur} ${fee}: ${r.now.en} / ${r.now.zh}`; });
  const od = (en: string, zh: string) => ({ id: "o", name: B("Form 5472", "表格 5472"), agency: B("IRS", "美国国税局"), level: "federal", status: "draft", fees: [], est: B("x", "x"), source: { label: "x", url: "https://x.gov" }, fields: [], checklist: [], next: B(en, zh) }) as unknown as Application;
  forEvery("ledger: Odelia's row keeps her whole first sentence in English and only the first in Chinese",
    [["Odelia is filling the U.S. return for the foreign owner. No fee", "Odelia 正在填写美国申报表。无需费用", "Odelia is filling the U.S. return for the foreign owner", "Odelia 正在填写美国申报表"]] as const,
    ([en, zh, wen, wzh]) => { const r = ledger({ apps: [od(en, zh)], approvals: [], deadlines: [] }, "2026-12-09")[0]; return (r.now.en === wen && r.now.zh === wzh) || JSON.stringify(r.now); });
}


// 2026-12-09: a Chinese address written big to small, a county or its area's city before the town (洛杉矶县阿罕布拉,
// 洛杉矶阿罕布拉: Alhambra in Los Angeles County), lost its town: c62ff5021 read the town as a business's name and blanked
// it, so the address took the City of Los Angeles's steps and none of Alhambra's. A town after its area, with nothing
// after it, is where the place is; a name followed by more words is still a business's ("洛杉矶上海饭店" is in LA).
{
  const IN_AREA: [string, string, string][] = [["洛杉矶县阿罕布拉", "ALH", "LA"], ["洛杉矶阿罕布拉", "ALH", "LA"], ["洛杉矶县阿罕布拉市", "ALH", "LA"], ["加州洛杉矶县阿罕布拉", "ALH", "LA"]];
  forEvery("places: a Chinese address that names its county or area before the town is that town, never the area's city", IN_AREA, ([x, yes, no]) => {
    const codes = placesOf(x); return (codes.includes(yes) && !codes.includes(no) && codes.includes("CA") && codes.includes("LAC")) || `${x}: ${codes.join(",")}`; });
  const NAMED_FOR: [string, string, string][] = [["洛杉矶上海饭店", "LA", "CN"], ["上海北京饭店", "CN-SH", "CN-BJ"], ["纽约北京烤鸭", "NY", "CN"]];
  forEvery("places: a place's name with more words after it is still a business's name, in Chinese as in English", NAMED_FOR, ([x, yes, no]) => {
    const codes = placesOf(x); return (codes.includes(yes) && !codes.includes(no)) || `${x}: ${codes.join(",")}`; });
  forEvery("places: a county named alone (LA County, Los Angeles County, CA, 洛杉矶县) is the county with California's steps, never the City of Los Angeles",
    ["LA County", "Los Angeles County, CA", "Unincorporated Los Angeles County, CA", "洛杉矶县"], x => {
      const codes = placesOf(x); return (codes.includes("LAC") && codes.includes("CA") && !codes.includes("LA")) || `${x}: ${codes.join(",")}`; });
}

// 2026-12-09: a firm named for whom it serves ("Pharmacy consulting", "Bar accounting", "Hotel cleaning service", 药房咨询公司,
// "Consultoría para restaurantes") took that trade's licence, food steps and liquor licence: 1,422 of 1,872 such trade
// lines and 141 of 238 food and drink lines on eff77eb64. What a firm serves comes off before its trade, its sector, its
// food and its drink are read (servedOut, src/forms/served.ts); a line that joins two businesses keeps both.
{
  const SERVED: [string, string][] = [
    ["Pharmacy consulting", "consulting"], ["Restaurant accounting in Houston, TX", "accounting in Houston, TX"], ["Pharmacy consulting, Miami", "consulting, Miami"],
    ["Hotel staffing agency", "staffing agency"], ["Gun shop accounting", "accounting"], ["Funeral home law firm", "law firm"], ["Restaurant consulting firm (Miami)", "consulting firm (Miami)"],
    ["纽约药房咨询公司", "咨询公司"], ["餐厅会计事务所", "会计事务所"], ["Consultoría para restaurantes en Madrid", "Consultoría"], ["Nettoyage d'hôtels", "Nettoyage"],
    ["Consulenza per ristoranti", "Consulenza"], ["Consultoria para farmácias", "Consultoria"], ["Beratung für Apotheken", "Beratung"], ["Apothekenberatung", "beratung"]];
  forEvery("served: a firm named for whom it serves is read as its service, in English, Chinese, Spanish, French, Italian, Portuguese and German; where it is stays as written", SERVED,
    ([w, want]) => servedOut(w) === want || `"${w}" read as "${servedOut(w)}"`);
  forEvery("served: a line that joins two businesses, or a business whose own name holds a service word, is read as written and keeps its trade", [
    "Pharmacy and consulting", "Pharmacy, consulting", "Pharmacy with consulting services", "Bar and restaurant consulting", "B&B consulting", "Dental cleaning",
    "Insurance agency", "Travel advisor", "Car wash", "Pharmacy services", "律师事务所", "Reinigung", "Bakery in San Juan, PR"], w => {
    const t = tradesOf(w);
    return (servedOut(w) === w && (!/^Pharmacy/.test(w) || t.includes("pharmacy"))) || `"${w}" read as "${servedOut(w)}", trades ${t.join(",") || "none"}`; });
  const PAIRS: [string, string, string][] = [
    ["Pharmacy consulting", "Consulting", "Pharmacy"], ["Gun shop accounting", "Accounting firm", "Gun shop"], ["Daycare marketing agency", "Marketing agency", "Daycare"],
    ["Bar accounting", "Accounting firm", "Bar"], ["Restaurant consulting firm", "Consulting firm", "Restaurant"], ["Hotel cleaning service", "Cleaning service", "Hotel"],
    ["Nail salon consulting", "Consulting", "Nail salon"], ["Vape shop marketing", "Marketing", "Vape shop"], ["Funeral home law firm", "Law firm", "Funeral home"],
    ["Brewery bookkeeping", "Bookkeeping", "Brewery"], ["Bakery insurance agency", "Insurance agency", "Bakery"], ["Food truck consulting", "Consulting", "Food truck"],
    ["Auto repair shop accounting", "Accounting firm", "Auto repair shop"], ["Liquor store consulting", "Consulting", "Liquor store"],
    ["药房咨询公司", "咨询公司", "药房"], ["餐厅会计事务所", "会计事务所", "餐厅"], ["Consultoría para restaurantes", "Consultoría", "Restaurante"], ["Apothekenberatung", "Beratung", "Apotheke"]];
  // California's seller's permit, and Texas's and New York's sales tax permits, stay where the line names a shop a
  // consultant may sell for (LESSONS 2026-12-09 "a law firm was told to get a seller's permit"), so they aren't compared
  const plan = (w: string, where: string) => previewPlan(w, where, undefined, { today: "2026-12-09" }).apps.map(a => a.official ?? a.id).filter(x => !/^(?:ca-cdtfa|tx-ap201|ny-dtf-17)$/.test(x)).sort().join(" ");
  forEvery("served: a firm that serves a pharmacy, a gun shop, a bar, a brewery, a hotel, a salon or a restaurant plans as its service alone, with none of its clients' licences, food or liquor steps, in the US and in London",
    PAIRS.flatMap(p => ["Houston, TX", "Brooklyn, NY", "Los Angeles, CA", "London, UK"].map(where => [...p, where] as const)), ([line, svc, trade, where]) => {
      const a = plan(line, where), b = plan(svc, where);
      const extra = a.split(" ").filter(x => !b.split(" ").includes(x)), less = b.split(" ").filter(x => !a.split(" ").includes(x));
      return (a === b) || `${line} at ${where} (${trade}'s own plan ${plan(trade, where) === b ? "is the same" : "differs"}): +${extra.join(",")} -${less.join(",")}`; });
  forEvery("served: a long text or a question is read as written, and a 200,000-character line is read in under a second", [
    ["Pharmacy consulting? " + "x".repeat(20), null], ["Which restaurant accounting firm should I hire for my pharmacy consulting business in Houston, Texas, next to the medical center", null],
    ["pharmacy" + "a".repeat(200000) + " consulting", null], ["pharmacy" + " ".repeat(200000) + "consulting", "consulting"]] as const, ([w, want]) => {
    const t0 = performance.now(), r = servedOut(w), ms = performance.now() - t0;
    return (r === (want ?? w) && ms < 1000) || `${w.slice(0, 40).trim()}…: read as "${r.slice(0, 40)}", ${Math.round(ms)} ms`; });
}

// 2026-12-09: a service firm went on every form as a shop. The EIN form's line 16 said Retail and line 17 "Retail goods"
// for 415 of 420 service plans (a law firm, a nail salon, a CPA, 律师事务所), New York's DOL-100 said "Retail trade", and a
// marketing agency was read as a grocery ("markets"): a supermarket's NAICS code, 445110, on Texas's, New York's, Illinois's
// two and Florida's forms and "Groceries" as what it sells on California's. A firm that sells a service is that service
// (serviceKind, src/plan/prefill.ts), with its industry's 2022 NAICS code only where the line says which.
{
  const fields = (w: string, c: string) => prefill(previewPlan(w, c, undefined, { entity: "Sunrise Group LLC", today: "2026-12-09" }).apps,
    { what: w, where: c, legal: "Sunrise Group LLC", owner: "Ana Lopez", today: "2026-12-09" }).apps.flatMap(a => (a.fields ?? []).map(f => ({ form: a.official ?? a.id, id: f.id, value: f.value ?? "" })));
  const EIN: [string, string, string][] = [
    ["Law firm", "Other: Legal services", "Legal services"], ["律师事务所", "Other: Legal services", "Legal services"], ["CPA firm", "Other: Accounting services", "Accounting services"],
    ["代理记账", "Other: Accounting services", "Accounting services"], ["Management consulting", "Other: Consulting services", "Consulting services"],
    ["IT consulting", "Other: Software and IT services", "Software development and IT services"], ["Marketing agency", "Other: Marketing and advertising", "Marketing and advertising"],
    ["Architecture firm", "Other: Architectural services", "Architectural services"], ["Wedding photographer", "Other: Photography", "Photography"],
    ["House cleaning", "Other: Cleaning services", "Cleaning services"], ["Insurance agency", "Finance & insurance", "Insurance sales"],
    ["Financial advisor", "Finance & insurance", "Financial planning and investment advice"], ["Translation agency", "Other: Translation services", "Translation and interpretation"],
    ["补习班", "Other: Educational services", "Instruction and tutoring"], ["Nail salon", "Other: Nail salon", "Nail care"], ["理发店", "Other: Barber shop", "Haircuts"],
    ["Dry cleaner", "Other: Dry cleaning and laundry", "Dry cleaning and laundry"], ["Pet grooming", "Other: Pet care", "Pet care"], ["Gym", "Other: Fitness and training", "Fitness classes and training"],
    ["Personal trainer", "Other: Fitness and training", "Fitness classes and training"], ["Auto repair shop", "Other: Automotive repair", "Automotive repair"],
    ["Phone repair shop", "Other: Electronics repair", "Electronics repair"], ["Wedding planner", "Other: Event planning", "Event planning"], ["Law firm marketing", "Other: Marketing and advertising", "Marketing and advertising"],
    ["Marketing agency for law firms", "Other: Marketing and advertising", "Marketing and advertising"], ["Pool cleaning service", "Other: Cleaning services", "Cleaning services"]];
  forEvery("services: a service firm's EIN form says the service it sells (line 16 Other or Finance & insurance, line 17 its service), in English and Chinese, never Retail",
    EIN, ([w, l16, l17]) => { const f = fields(w, "Houston, TX").filter(x => x.form === "irs-ss4"), a = f.find(x => x.id === "l16")?.value, b = f.find(x => x.id === "l17")?.value;
      return (a === l16 && b === l17) || `${w}: line 16 "${a}", line 17 "${b}"`; });
  // 87 FR 69060 (Nov 17, 2022), the 2022 NAICS titles; no code where the line doesn't say which ("Accounting firm" may be a
  // CPA office or a bookkeeper, a photography studio portrait or commercial, a marketing agency an ad agency or a consultancy)
  const TITLE: Record<string, string> = { "541110": "Offices of Lawyers", "541211": "Offices of Certified Public Accountants", "541213": "Tax Preparation Services",
    "541214": "Payroll Services", "541219": "Other Accounting Services", "541310": "Architectural Services", "541330": "Engineering Services", "541511": "Custom Computer Programming Services",
    "541611": "Administrative Management and General Management Consulting Services", "541612": "Human Resources Consulting Services", "541613": "Marketing Consulting Services",
    "541810": "Advertising Agencies", "541820": "Public Relations Agencies", "541921": "Photography Studios, Portrait", "541922": "Commercial Photography",
    "541930": "Translation and Interpretation Services", "524210": "Insurance Agencies and Brokerages", "523940": "Portfolio Management and Investment Advice",
    "561720": "Janitorial Services", "561740": "Carpet and Upholstery Cleaning Services", "512110": "Motion Picture and Video Production", "713940": "Fitness and Recreational Sports Centers",
    "811121": "Automotive Body, Paint, and Interior Repair and Maintenance", "811210": "Electronic and Precision Equipment Repair and Maintenance", "811412": "Appliance Repair and Maintenance", "811430": "Footwear and Leather Goods Repair",
    "812111": "Barber Shops", "812112": "Beauty Salons", "812113": "Nail Salons", "812310": "Coin-Operated Laundries and Drycleaners",
    "812320": "Drycleaning and Laundry Services (except Coin-Operated)", "812910": "Pet Care (except Veterinary) Services" };
  forEvery("services: a service firm gets its industry's NAICS code, with its 2022 title, only where the line says which",
    [["Law firm", "541110"], ["律师事务所", "541110"], ["CPA firm", "541211"], ["Tax preparation", "541213"], ["Payroll services", "541214"], ["Bookkeeping services", "541219"], ["代理记账", "541219"],
     ["Architecture firm", "541310"], ["Engineering firm", "541330"], ["Software development agency", "541511"], ["Web design studio", "541511"], ["Management consulting", "541611"],
     ["HR consulting", "541612"], ["Marketing consulting", "541613"], ["Advertising agency", "541810"], ["PR firm", "541820"], ["Wedding photographer", "541921"], ["Portrait studio", "541921"],
     ["Product photography", "541922"], ["Translation agency", "541930"], ["翻译公司", "541930"], ["Insurance agency", "524210"], ["Financial advisor", "523940"], ["House cleaning", "561720"],
     ["Janitorial services", "561720"], ["Carpet cleaning", "561740"], ["Video production company", "512110"], ["Gym", "713940"], ["健身房", "713940"], ["Computer repair", "811210"],
     ["Appliance repair", "811412"], ["Shoe repair", "811430"], ["Auto body shop", "811121"], ["Carrosserie", "811121"], ["Barber shop", "812111"], ["Hair salon", "812112"], ["Nail salon", "812113"], ["美甲店", "812113"], ["Laundromat", "812310"],
     ["自助洗衣店", "812310"], ["Dry cleaner", "812320"], ["洗衣店", "812320"], ["Pet grooming", "812910"], ["Dog daycare", "812910"],
     ["Accounting firm", ""], ["会计师事务所", ""], ["Marketing agency", ""], ["Photography studio", ""], ["IT consulting", ""], ["Software company", ""], ["Cleaning service", ""],
     ["Pool cleaning service", ""], ["Tutoring center", ""], ["Auto repair shop", ""], ["Car wash", ""], ["Day spa", ""], ["咨询公司", ""], ["Restaurant consulting", ""], ["Personal trainer", ""]] as const,
    ([w, code]) => { const n = kindOf(w).naics; return ((n?.[0] ?? "") === code && (!n || n[1] === TITLE[n[0]])) || `${w}: NAICS ${n?.join(" ") ?? "none"}`; });
  const GOODS = /\b445110\b|Supermarket|Grocer|Retail store|Retail trade|Retail goods/;
  forEvery("services: no state's form gives a service firm a shop's or a grocery's code, activity or goods (a marketing agency was 445110 on five states' forms and sold \"Groceries\" on California's)",
    ["Marketing agency", "Digital marketing agency", "Market research firm", "Law firm", "律师事务所", "Accounting firm", "会计师事务所", "Nail salon", "美甲店", "Gym", "Tutoring center",
     "补习班", "Insurance agency", "Wedding photographer", "Cleaning service", "Dog walking service", "Translation agency", "Event planning company"]
      .flatMap(w => ["Houston, TX", "Brooklyn, NY", "Los Angeles, CA", "Chicago, IL", "Miami, FL"].map(c => [w, c] as const)), ([w, c]) => {
      const bad = fields(w, c).filter(x => GOODS.test(x.value) || x.form === "irs-ss4" && x.id === "l16" && x.value === "Retail");
      return !bad.length || `${w} in ${c}: ` + bad.map(x => `${x.form} ${x.id} "${x.value}"`).join(", "); });
  forEvery("services: a line that names goods it sells, makes or ships, or an app named for a service, keeps the kind it had (a store, an importer, a factory, an app)",
    [["Cleaning supplies store", "retail"], ["Nail salon and beauty supply store", "retail"], ["Bookstore and tutoring center", "retail"], ["Barber chair importer", "seller"],
     ["Gym equipment factory", "plant"], ["Hair product distributor", "retail"], ["Barber app", "retail"], ["Gym booking app", "retail"], ["Furniture app", "furniture"],
     ["Pet supply store", "retail"], ["Fitness apparel brand", "retail"], ["Photo printing store", "retail"], ["Car wash supplies", "retail"], ["Wedding dress boutique", "retail"],
     ["Accounting software", "retail"], ["Dental cleaning", "retail"], ["Teeth cleaning service", "retail"], ["Grocery store", "grocery"], ["Farmers market stall", "grocery"], ["Flea market booth", "retail"]] as const,
    ([w, key]) => kindOf(w).key === key || `${w}: ${kindOf(w).key}`);
  forEvery("services: every \"Other: ...\" activity ticks the EIN form's Other box and writes its words, whatever words it holds (\"Other: Food safety consulting\" isn't food service)",
    ["Other: Legal services", "Other: Food safety consulting", "Other: Real estate photography", "Other: Insurance claims software", "Other: Wholesale club consulting", "Other: Retail marketing",
     "Other: Construction cleanup", "Other: Fitness and training", "Other: Car rental app"], irs => {
      const w = linesOf("irs-ss4", { l16: irs }), boxes = w.flatMap(x => x.kind === "check" ? [x.name] : []), text = w.flatMap(x => x.kind === "text" ? [x.v] : []);
      return (boxes.length === 1 && boxes[0].endsWith("c1_7[11]") && text.join() === irs.replace(/^Other: /, "")) || `${irs}: ticked ${boxes.join(",")}, wrote ${text.join(",")}`; });
  forEvery("services: a long line is read in under a second",
    ["a".repeat(200000), "consulting ".repeat(20000), "pool ".repeat(40000) + "cleaning service", "web ".repeat(50000) + "design", "律师".repeat(100000), "Marketing agency for " + "law firms and ".repeat(15000)],
    w => { const t0 = performance.now(); kindOf(w); const ms = performance.now() - t0; return ms < 1000 || `${w.slice(0, 20)}…: ${Math.round(ms)} ms`; });
  // 2026-12-09 (night): that property failed CI on main at 1,006 ms for the 200,000 Chinese characters, though the same
  // call alone takes 0.18 s: late in a long process each pattern's first pass over two-byte text is slow. The kind is
  // read from the line's first 2,000 characters, so the time no longer grows with the line: a tenth of the second, and
  // a line that says its kind and then goes on is the kind it says.
  forEvery("services: a long line is read from its first 2,000 characters, in a tenth of the property's second, and is the kind its first words say",
    [["律师事务所", "律师".repeat(100000)], ["Law firm", " and more".repeat(30000)], ["Hair salon", " 理发".repeat(60000)], ["Grocery store", "x".repeat(200000)], ["会计师事务所", "，上海".repeat(60000)]] as const,
    ([head, tail]) => { const { out: k, ms } = cost(() => kindOf(head + tail));
      return (k.key === kindOf(head).key && ms < 100) || `${head}…: read as ${k.key}, ${head} alone is ${kindOf(head).key}; ${Math.round(ms)} ms`; });
}

// A law firm, a consultant, a realtor or a tutor in Texas or New York was told to get the state's sales tax permit, which
// neither issues for a service it doesn't tax (LESSONS 2026-12-09 "a law firm in Texas was told to get a sales tax
// permit"): Texas Pub. 96-259 lists the services Texas taxes, and New York's TB-ST-175 says "Sales of services are
// generally exempt from New York sales tax unless they are specifically taxable".
{
  const rows = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-09" }).apps.map(a => a.official ?? a.id);
  const TAX = /^(?:tx-ap201|ny-dtf-17|pv-g-(?:tx|ny)-tax)$/, TX = ["Houston, TX", "Dallas, TX", "Austin, TX"], NY = ["Brooklyn, NY", "Manhattan, NY", "Buffalo, NY"];
  const UNTAXED = ["Law firm", "Personal injury law firm", "Immigration lawyer", "Divorce attorney", "Tax preparation", "Management consulting", "Consulting firm", "HR consulting",
    "Strategy consulting firm", "Real estate agency", "Real estate brokerage", "Realtor", "Financial advisor", "Translation agency", "Interpreting services", "Tutoring center",
    "SAT tutoring", "Insurance law firm", "Restaurant law firm", "Brewery law firm", "律师事务所", "律所", "咨询公司", "管理咨询公司", "房产中介", "翻译公司", "补习班", "家教"];
  forEvery("sales tax: a law firm, a consultant, a realtor, a translator or a tutor in Texas or New York gets no sales tax permit, and no row stands in for it",
    UNTAXED.flatMap(w => [...TX, ...NY].map(c => [w, c] as const)), ([w, c]) => { const bad = rows(w, c).filter(x => TAX.test(x)); return !bad.length || `${w} in ${c}: ${bad.join(" ")}`; });
  forEvery("sales tax: an accounting office gets none in New York (TB-ST-175 names it) and keeps Texas's, which taxes the bookkeeping and payroll work such offices often do",
    ["Accounting firm", "CPA firm", "Accountant", "Law and accounting firm", "Accounting and tax preparation", "Gun shop accounting", "Auto repair shop accounting", "会计师事务所", "餐厅会计事务所"].flatMap(w => [...TX, ...NY].map(c => [w, c] as const)), ([w, c]) => {
      const r = rows(w, c); return (c.endsWith("TX") ? r.includes("tx-ap201") : !r.some(x => TAX.test(x))) || `${w} in ${c}: ${r.filter(x => TAX.test(x)).join(" ") || "no permit"}`; });
  forEvery("sales tax: a service Texas may tax, or a line that names one beside an untaxed service, keeps Texas's permit and New York's",
    ["IT consulting", "Security consulting", "Bookkeeping services", "代理记账", "Payroll services", "Staffing agency", "Insurance agency", "Janitorial services",
     "Interior design firm", "Web design consulting", "Law firm and bookkeeping", "Consulting and janitorial services", "Tax preparation and bookkeeping", "Massage and tutoring",
     "IT咨询公司", "软件咨询公司", "Restaurant consulting", "Bookstore"].flatMap(w => ["Houston, TX", "Brooklyn, NY"].map(c => [w, c] as const)), ([w, c]) =>
      rows(w, c).includes(c.endsWith("TX") ? "tx-ap201" : "ny-dtf-17") || `${w} in ${c}: no sales tax permit`);
  forEvery("sales tax: the same firms elsewhere keep what they had (Illinois's and Washington's registrations; no seller's permit in California), and a tutoring or consulting line that names goods keeps California's",
    [["Law firm", "Chicago, IL", "il-tax"], ["Tutoring center", "Chicago, IL", "il-tax"], ["Management consulting", "Seattle, WA", "wa-bls"], ["Realtor", "Seattle, WA", "wa-bls"],
     ["Law firm", "Los Angeles, CA", ""], ["Tutoring center", "Los Angeles, CA", ""], ["Tutoring supply", "Los Angeles, CA", "ca-cdtfa"], ["Tutoring brand", "Los Angeles, CA", "ca-cdtfa"],
     ["Consulting kits", "Los Angeles, CA", "ca-cdtfa"]] as const, ([w, c, id]) => { const r = rows(w, c);
      return (id ? r.includes(id) : !r.some(x => /^(?:ca-cdtfa|pv-g-ca-tax)$/.test(x))) || `${w} in ${c}: ${r.filter(x => /tax|cdtfa|bls/.test(x)).join(" ") || "no registration"}`; });
  forEvery("sales tax: what is untaxed is read the same in the server's copy (untaxedNeeds), only for a line that sells nothing but the service",
    [["Law firm", { untaxed: true, untaxedCT: true, untaxedIA: true }], ["Accounting firm", { untaxedNY: true, untaxedIA: true }], ["IT consulting", {}], ["Law firm and bookkeeping", {}], ["Consulting and janitorial services", {}],
     ["会计师事务所", { untaxedNY: true, untaxedIA: true }], ["律师事务所", { untaxed: true, untaxedCT: true, untaxedIA: true }], ["Insurance law firm", { untaxed: true, untaxedCT: true, untaxedIA: true }],
     ["Real estate agency", { untaxed: true, untaxedCT: true, untaxedIA: true }], ["Security consulting", {}], ["Management consulting", { untaxed: true, untaxedIA: true }],
     ["咨询公司", { untaxed: true, untaxedIA: true }], ["Tax preparation", { untaxed: true, untaxedIA: true }], ["Financial advisor", { untaxed: true }], ["Tutoring center", { untaxed: true, untaxedCT: true, untaxedIA: true }]] as const,
    ([w, want]) => JSON.stringify(untaxedNeeds(w)) === JSON.stringify(want) || `${w}: ${JSON.stringify(untaxedNeeds(w))}`);
  forEvery("sales tax: a long line is read in under a second",
    ["a".repeat(200000), "law firm ".repeat(20000), "consult".repeat(40000), "律师".repeat(100000), "tutor ".repeat(40000) + "and data"],
    w => { const t0 = performance.now(); untaxedNeeds(w); servicesOnly(w); const ms = performance.now() - t0; return ms < 1000 || `${w.slice(0, 20)}…: ${Math.round(ms)} ms`; });
  // 2026-12-10: that property failed CI at 1,018 ms on 200,000 Chinese characters, as the services one had the night
  // before: the two readers read the whole line. They read its first 2,000 characters now, as kindOf does
  forEvery("sales tax: a long line is read from its first 2,000 characters, in a tenth of the property's second, and is untaxed or not as its first words say",
    [["律师事务所", "律师".repeat(100000)], ["Law firm", " and more".repeat(30000)], ["Tutoring center", " 家教".repeat(60000)], ["IT consulting", " x".repeat(100000)], ["会计师事务所", "，上海".repeat(60000)], ["Grocery store", " and deli".repeat(25000)]] as const,
    ([first, tail]) => { const { out: [u, s], ms } = cost(() => [JSON.stringify(untaxedNeeds(first + tail)), servicesOnly(first + tail)] as const);
      return (u === JSON.stringify(untaxedNeeds(first)) && s === servicesOnly(first) && ms < 100) || `${first}…: ${u} ${s}, ${first} alone ${JSON.stringify(untaxedNeeds(first))} ${servicesOnly(first)}; ${Math.round(ms)} ms`; });
}

// The same firms in the states of UNTAXED_STATES were told to get the state's sales tax registration, which each
// issues only to those who sell goods or a service it taxes (LESSONS 2026-12-09 "a law firm in Michigan or Ohio was told
// to get a sales tax license", and 2026-12-10 for Arizona, Vermont, Idaho and Wyoming; each state's own page is quoted at
// UNTAXED_STATES, src/forms/registry.ts).
{
  const rows = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-09" }).apps.map(a => a.official ?? a.id);
  const CITIES = ["Indianapolis, IN", "Fort Wayne, IN", "Wichita, KS", "Topeka, KS", "Portland, ME", "Bangor, ME", "Detroit, MI", "Grand Rapids, MI", "Minneapolis, MN", "St. Paul, MN",
    "Kansas City, MO", "St. Louis, MO", "Omaha, NE", "Lincoln, NE", "Las Vegas, NV", "Reno, NV", "Fargo, ND", "Bismarck, ND", "Columbus, OH", "Cleveland, OH", "Cincinnati, OH",
    "Providence, RI", "Warwick, RI", "Nashville, TN", "Memphis, TN", "Milwaukee, WI", "Madison, WI", "Phoenix, AZ", "Tucson, AZ", "Mesa, AZ", "Burlington, VT", "Montpelier, VT",
    "Boise, ID", "Idaho Falls, ID", "Cheyenne, WY", "Casper, WY"];
  const SALES = new RegExp(`^(?:${[...UNTAXED_LEFT_OUT].join("|")}|pv-g-(?:${[...UNTAXED_STATES].join("|").toLowerCase()})-tax)$`);
  const salesTitle = (id: string) => { const f = FORMS.find(g => g.id === id); return !!f && f.level === "state" && /sales (?:and use )?tax|seller'?s permit|vendor'?s licen[cs]e|retail (?:sales )?(?:permit|licen[cs]e)|retail merchant|transaction privilege/i.test(f.title.en); };
  forEvery("sales tax: the states of UNTAXED_STATES are every place in CITIES, and UNTAXED_LEFT_OUT is every sales tax registration a bookstore there gets",
    CITIES, c => { const r = rows("Bookstore", c), st = c.slice(-2), own = r.filter(x => SALES.test(x) || salesTitle(x));
      return (UNTAXED_STATES.has(st) && own.length > 0 && own.every(x => SALES.test(x))) || `${c}: ${own.join(" ") || "no sales tax registration"}${UNTAXED_STATES.has(st) ? "" : ", not in UNTAXED_STATES"}`; });
  forEvery("sales tax: a law firm, a consultant, an accountant, a realtor, a translator or a tutor there gets no sales tax registration, and no row stands in for it",
    ["Law firm", "Divorce attorney", "Management consulting", "Accounting firm", "CPA firm", "Tax preparation", "Real estate agency", "Financial advisor", "Translation agency",
     "Tutoring center", "Restaurant law firm", "律师事务所", "会计师事务所", "咨询公司", "补习班"].flatMap(w => CITIES.map(c => [w, c] as const)),
    ([w, c]) => { const bad = rows(w, c).filter(x => SALES.test(x)); return !bad.length || `${w} in ${c}: ${bad.join(" ")}`; });
  forEvery("sales tax: there, a service that may be taxed, or a line that names goods, keeps it; and a firm with staff keeps the state's withholding step",
    ["IT consulting", "Bookkeeping services", "Payroll services", "Staffing agency", "Janitorial services", "Law firm and bookkeeping", "Tutoring supply", "Bookstore"].flatMap(w =>
      ["Indianapolis, IN", "Detroit, MI", "Columbus, OH", "Milwaukee, WI", "Las Vegas, NV", "Providence, RI", "Phoenix, AZ", "Burlington, VT", "Boise, ID", "Cheyenne, WY"].map(c => [w, c] as const)),
    ([w, c]) => rows(w, c).some(x => SALES.test(x)) || `${w} in ${c}: no sales tax registration`);
  forEvery("sales tax: a law firm with staff there keeps the state's own withholding or employer account",
    [["Indianapolis, IN", "in-withholding"], ["Wichita, KS", "ks-kdor-withholding"], ["Detroit, MI", "mi-withholding"], ["Minneapolis, MN", "mn-withholding"], ["Omaha, NE", "ne-dor-withholding"],
     ["Fargo, ND", "nd-tax-withholding"], ["Columbus, OH", "oh-withholding"], ["Providence, RI", "ri-tax-employer"], ["Milwaukee, WI", "wi-withholding"],
     ["Phoenix, AZ", "az-jt1"], ["Tucson, AZ", "az-jt1"], ["Burlington, VT", "vt-tax-withholding"], ["Montpelier, VT", "vt-tax-withholding"],
     ["Boise, ID", "id-ibr-employer"], ["Idaho Falls, ID", "id-ibr-employer"], ["Cheyenne, WY", "wy-dws"], ["Casper, WY", "wy-dws"]] as const,
    ([c, id]) => rows("Law firm", c).includes(id) || `Law firm in ${c}: no ${id}`);
  // 2026-12-10: the Dec 9 fix left Vermont out with no reason written, and Arizona for a reason its plan doesn't have
  // (its sales tax license and its employer registration are two steps). Every state whose sales tax registration a
  // law firm still gets is named here with its reason, and every state named still gives one, so a state can't drop
  // out of the fix unseen (LESSONS 2026-12-10 "a law firm in Arizona or Vermont was told to get a sales tax license").
  const ONE_REGISTRATION = "one registration that also opens the withholding account, with no employer step of its own";
  const KEPT: Record<string, string> = Object.fromEntries([
    ...["AL", "AR", "CO", "FL", "GA", "IL", "KY", "LA", "MD", "MA", "MS", "NC", "PA", "SC", "UT", "WV"].map(st => [st, ONE_REGISTRATION]),
    ["SD", "taxes most services"],
    ["OK", "its rules have lawyers and accountants collect sales tax on photocopying and fax"]]);
  const STATES = ["Birmingham, AL", "Anchorage, AK", "Phoenix, AZ", "Little Rock, AR", "Los Angeles, CA", "Denver, CO", "Hartford, CT", "Wilmington, DE", "Miami, FL",
    "Atlanta, GA", "Honolulu, HI", "Boise, ID", "Chicago, IL", "Indianapolis, IN", "Des Moines, IA", "Wichita, KS", "Louisville, KY", "New Orleans, LA", "Portland, ME",
    "Baltimore, MD", "Boston, MA", "Detroit, MI", "Minneapolis, MN", "Jackson, MS", "Kansas City, MO", "Billings, MT", "Omaha, NE", "Las Vegas, NV", "Manchester, NH",
    "Newark, NJ", "Albuquerque, NM", "Brooklyn, NY", "Charlotte, NC", "Fargo, ND", "Columbus, OH", "Oklahoma City, OK", "Portland, OR", "Philadelphia, PA",
    "Providence, RI", "Charleston, SC", "Sioux Falls, SD", "Nashville, TN", "Houston, TX", "Salt Lake City, UT", "Burlington, VT", "Richmond, VA", "Seattle, WA",
    "Charleston, WV", "Milwaukee, WI", "Cheyenne, WY", "Washington, DC"];
  forEvery("sales tax: every state whose sales tax registration a law firm still gets is named with its reason, every state named still gives one, and none is also in UNTAXED_STATES",
    STATES, c => { const st = c.slice(-2), own = rows("Law firm", c).filter(x => salesTitle(x) || SALES.test(x));
      if (UNTAXED_STATES.has(st) && st in KEPT) return `${st} is in UNTAXED_STATES and named as kept`;
      return (own.length > 0) === (st in KEPT) || (own.length ? `Law firm in ${c}: ${own.join(" ")}, and ${st} is not named with a reason` : `${st} is named as kept (${KEPT[st]}), but a law firm in ${c} gets no sales tax registration`); });
  // 2026-12-10: Connecticut and Iowa were kept whole because each taxes one of these services by name (management
  // consulting; investment counseling), so a law firm or a tutor there was told to get the permit too. The service
  // decides there (untaxedNeeds, UNTAXED_BY_SERVICE; LESSONS 2026-12-10 "a law firm in Connecticut or Iowa was told to
  // get a sales tax permit").
  const BY = [["Hartford, CT", "ct-drs-sales", "ct-drs-withholding", ["Management consulting", "Business consulting", "咨询公司", "Tax preparation", "Accounting firm", "CPA firm", "Financial advisor", "Bookstore"]],
    ["New Haven, CT", "ct-drs-sales", "ct-drs-withholding", ["Management consulting", "Accounting firm", "Financial advisor", "Bookstore"]],
    ["Des Moines, IA", "ia-sales", "ia-withholding", ["Financial advisor", "Financial planning", "Bookstore", "IT consulting"]],
    ["Cedar Rapids, IA", "ia-sales", "ia-withholding", ["Financial advisor", "Bookstore"]]] as const;
  const FREE: Record<string, string[]> = { CT: ["Law firm", "Divorce attorney", "Real estate agency", "Realtor", "Translation agency", "Tutoring center", "律师事务所", "补习班"],
    IA: ["Law firm", "Management consulting", "咨询公司", "Accounting firm", "CPA firm", "Tax preparation", "Real estate agency", "Translation agency", "Tutoring center", "律师事务所", "会计师事务所"] };
  forEvery("sales tax: in Connecticut and Iowa a service the state doesn't tax gets no sales tax permit and no row in its place, and keeps the employer step",
    BY.flatMap(([c, sales, emp]) => FREE[c.slice(-2)].map(w => [w, c, sales, emp] as const)),
    ([w, c, sales, emp]) => { const r = rows(w, c); return (!r.includes(sales) && !r.includes(`pv-g-${c.slice(-2).toLowerCase()}-tax`) && r.includes(emp)) || `${w} in ${c}: ${r.join(" ")}`; });
  forEvery("sales tax: in Connecticut and Iowa a service the state taxes by name, or a line that sells goods, keeps the permit",
    BY.flatMap(([c, sales, , ws]) => ws.map(w => [w, c, sales] as const)), ([w, c, sales]) => rows(w, c).includes(sales) || `${w} in ${c}: no ${sales}`);
  // 2026-12-10 (shipping the 01:40 and 02:40 bug hunt patches together): the other languages' words read the same way
  // in Connecticut and Iowa (CT_TAXED_ABROAD, IA_TAXED_ABROAD), or a "Consultoría" in Hartford would lose its permit.
  forEvery("sales tax: in Connecticut and Iowa the same services in other languages follow the same rule",
    [["Consultoría de gestión", "Hartford, CT", true], ["Unternehmensberatung", "Hartford, CT", true], ["Despacho contable", "Hartford, CT", true], ["會計師事務所", "Hartford, CT", true],
     ["Asesor financiero", "Hartford, CT", true], ["Bufete de abogados", "Hartford, CT", false], ["Agencia inmobiliaria", "Hartford, CT", false], ["補習班", "Hartford, CT", false],
     ["Asesor financiero", "Des Moines, IA", true], ["Finanzberater", "Des Moines, IA", true], ["Consultoría de gestión", "Des Moines, IA", false], ["Despacho contable", "Des Moines, IA", false],
     ["Bufete de abogados", "Des Moines, IA", false]] as const,
    ([w, c, keeps]) => { const id = c.endsWith("CT") ? "ct-drs-sales" : "ia-sales"; return rows(w, c).includes(id) === keeps || `${w} in ${c}: ${keeps ? "no" : "still gets"} ${id}`; });
  // 2026-12-10: where one registration opens both the sales tax and the withholding account, a law firm, a consultant
  // or a tutor that hires no one was told to get it, though it opens neither account that firm needs (SOLO_LEFT_OUT;
  // LESSONS 2026-12-10 "a law firm with no staff was told to get a sales tax registration").
  const solo = (what: string, where: string, employees: boolean) => previewPlan(what, where, undefined, { today: "2026-12-10", employees }).apps.map(a => a.official ?? a.id);
  const ONE = [["Denver, CO", "co-tax"], ["Colorado Springs, CO", "co-tax"], ["Chicago, IL", "il-tax"], ["Springfield, IL", "il-tax"], ["Boston, MA", "ma-tax"], ["Worcester, MA", "ma-tax"],
    ["Baltimore, MD", "md-cra"], ["Rockville, MD", "md-cra"], ["Charleston, SC", "sc-dor-retail"], ["Columbia, SC", "sc-dor-retail"],
    ["Birmingham, AL", "al-tax"], ["Montgomery, AL", "al-tax"], ["Tampa, FL", "fl-dor"], ["Orlando, FL", "fl-dor"], ["Jackson, MS", "ms-dor-tax"], ["Gulfport, MS", "ms-dor-tax"]] as const;
  forEvery("sales tax: there, a firm that sells only a service the state doesn't tax and hires no one gets neither that registration nor a row in its place, and with staff keeps it",
    ["Law firm", "Management consulting", "Accounting firm", "Real estate agency", "Tutoring center", "Translation agency", "律师事务所"].flatMap(w => ONE.map(([c, id]) => [w, c, id] as const)),
    ([w, c, id]) => { const alone = solo(w, c, false), staff = solo(w, c, true), g = `pv-g-${c.slice(-2).toLowerCase()}-tax`;
      return (!alone.includes(id) && !alone.includes(g) && staff.includes(id)) || `${w} in ${c}: alone ${alone.join(" ")}; with staff ${staff.join(" ")}`; });
  forEvery("sales tax: there, a line that sells goods or a service the state may tax keeps that registration with no staff, and a solo law firm keeps it in the states not yet settled",
    [...["Bookstore", "IT consulting", "Law firm and bookkeeping", "Janitorial services"].flatMap(w => ONE.map(([c, id]) => [w, c, id] as const)),
     ["Law firm", "Atlanta, GA", "ga-tax"], ["Law firm", "Salt Lake City, UT", "ut-tax"], ["Law firm", "Louisville, KY", "ky-10a100"], ["Law firm", "Charlotte, NC", "nc-dor-br"],
     ["Law firm", "Philadelphia, PA", "pa-tax"], ["Law firm", "Charleston, WV", "wv-tax"], ["Law firm", "Little Rock, AR", "ar-dfa-tax"]],
    ([w, c, id]) => solo(w, c, false).includes(id) || `${w} in ${c}: no ${id}: ${solo(w, c, false).join(" ")}`);
  // 2026-12-10: Denver's tax step told a firm to register for the Occupational Privilege Tax only "With staff working in
  // Denver", but every business with activity there owes at least $4 a month, for each owner and partner too (Tax
  // Guide Topic 61; LESSONS 2026-12-10 "a Denver firm with no staff was told the city's head tax was only for employers").
  forEvery("Denver: every firm, with or without staff, keeps the city's tax step, and the step says every business registers for the OPT, owners included",
    ["Law firm", "Management consulting", "Tutoring center", "Bookstore", "Coffee shop"].flatMap(w => [false, true].map(e => [w, e] as const)),
    ([w, e]) => { const f = FORMS.find(x => x.id === "den-tax")!, r = solo(w, "Denver, CO", e);
      return (r.includes("den-tax") && /every business working in Denver, even one with no staff, registers for the Business OPT/.test(f.how.en) && /each owner, partner/.test(f.how.en)
        && /即使没有员工/.test(f.how.zh) && !/With staff/.test(f.how.en)) || `${w} in Denver (staff ${e}): ${r.includes("den-tax") ? f.how.en : "no den-tax"}`; });
  // 2026-12-10: Maryland's trader's license, which is for "selling goods" (Bus. Reg. § 17-101(h)), went to every law firm,
  // consultant and tutor in Baltimore, Rockville and Annapolis (LESSONS 2026-12-10 "a law firm in Maryland was told to
  // get a trader's license").
  forEvery("Maryland: a firm that sells only a service gets no trader's license, with or without staff, and a line that sells goods keeps it",
    ["Baltimore, MD", "Rockville, MD", "Annapolis, MD"].flatMap(c => [...["Law firm", "Management consulting", "Accounting firm", "Tutoring center", "Translation agency", "律师事务所", "Real estate agency"].flatMap(w => [false, true].map(e => [w, c, e, false] as const)),
      ...["Bookstore", "Clothing boutique", "Law firm and bookstore", "Hair salon"].flatMap(w => [false, true].map(e => [w, c, e, true] as const))]),
    ([w, c, e, keep]) => solo(w, c, e).includes("md-trader") === keep || `${w} in ${c} (staff ${e}): trader's license ${keep ? "missing" : "given"}`);
}

// 2026-12-10 (bug hunt): the same firms written in another language or in Traditional Chinese still got the permit:
// a "Bufete de abogados" in Houston, a 律師事務所 or 會計師事務所 in Flushing, an Anwaltskanzlei in Detroit, a "Despacho
// de abogados" in Los Angeles (a seller's permit), because SERVICES_ONLY and UNTAXED were English and Simplified only,
// and the Traditional fold had no 師, 會 or 計 (LESSONS 2026-12-10 "a Bufete de abogados in Houston was told to get a
// sales tax permit").
{
  const rows = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.map(a => a.official ?? a.id);
  const TAX = new RegExp(`^(?:tx-ap201|ny-dtf-17|ca-cdtfa|pv-g-(?:tx|ny|ca|${[...UNTAXED_STATES].join("|").toLowerCase()})-tax|${[...UNTAXED_LEFT_OUT].join("|")})$`);
  const LAW = ["律師事務所", "律師", "Bufete de abogados", "Despacho de abogados", "Abogados de inmigración", "Cabinet d'avocats", "Anwaltskanzlei", "Rechtsanwalt", "Studio legale",
    "Escritório de advocacia", "法律事務所", "弁護士事務所", "법률사무소", "Văn phòng luật", "Hukuk bürosu", "Юридическая фирма", "Consultoría de gestión", "Unternehmensberatung",
    "Agencia inmobiliaria", "Agence immobilière", "Immobilienmakler", "不動産仲介", "부동산 중개", "Agencia de traducción", "Traductora", "翻譯公司", "翻訳会社", "Clases particulares",
    "Nachhilfe", "補習班", "学習塾", "과외", "Asesor financiero", "諮詢公司"];
  const CITIES = ["Houston, TX", "Brooklyn, NY", "Flushing, NY", "Detroit, MI", "Columbus, OH", "Los Angeles, CA"];
  forEvery("sales tax: the same untaxed firms written in Spanish, French, German, Italian, Portuguese, Japanese, Korean, Vietnamese, Turkish, Russian or Traditional Chinese get no sales tax permit",
    LAW.flatMap(w => CITIES.map(c => [w, c] as const)), ([w, c]) => { const bad = rows(w, c).filter(x => TAX.test(x)); return !bad.length || `${w} in ${c}: ${bad.join(" ")}`; });
  forEvery("sales tax: an accounting office in those languages gets none in New York or Michigan, and keeps Texas's",
    ["會計師事務所", "會計師", "Despacho contable", "Contador público", "Expert-comptable", "Commercialista", "Contabilidade", "会計事務所", "税理士事務所", "회계사무소"].flatMap(w =>
      ["Houston, TX", "Flushing, NY", "Detroit, MI"].map(c => [w, c] as const)), ([w, c]) => { const r = rows(w, c);
      return (c.endsWith("TX") ? r.includes("tx-ap201") : !r.some(x => TAX.test(x))) || `${w} in ${c}: ${r.filter(x => TAX.test(x)).join(" ") || "no permit"}`; });
  forEvery("sales tax: in those languages a service Texas may tax, or a line that names goods, keeps the permit",
    ["Consultoría informática", "Consultor de seguridad", "Asesoría contable y nóminas", "Agencia de seguros", "Limpieza de oficinas", "Diseño web", "Abogados y tienda de regalos",
     "Software de contabilidad", "Conseil en informatique", "IT-Beratung", "IT 컨설팅", "システム開発コンサルティング", "會計軟件", "Tienda de ropa", "Librería y clases particulares"].flatMap(w =>
      ["Houston, TX", "Brooklyn, NY"].map(c => [w, c] as const)), ([w, c]) => rows(w, c).includes(c.endsWith("TX") ? "tx-ap201" : "ny-dtf-17") || `${w} in ${c}: no sales tax permit`);
  forEvery("sales tax: the server's copy reads them the same (untaxedNeeds), and a word inside a longer word isn't read",
    [["Bufete de abogados", { untaxed: true, untaxedCT: true, untaxedIA: true }], ["律師事務所", { untaxed: true, untaxedCT: true, untaxedIA: true }], ["會計師事務所", { untaxedNY: true, untaxedIA: true }],
     ["Despacho contable", { untaxedNY: true, untaxedIA: true }], ["Consultoría informática", {}], ["Consultoría de gestión", { untaxed: true, untaxedIA: true }], ["Asesor financiero", { untaxed: true }],
     ["Anwaltskanzlei", { untaxed: true, untaxedCT: true, untaxedIA: true }], ["Abogadolandia toys", {}], ["Ventas de avocados", {}], ["弁護士事務所", { untaxed: true, untaxedCT: true, untaxedIA: true }]] as const,
    ([w, want]) => JSON.stringify(untaxedNeeds(w)) === JSON.stringify(want) || `${w}: ${JSON.stringify(untaxedNeeds(w))}`);
  forEvery("sales tax: the folded characters leave the trades readers as they were (a 彫り師 is still a tattoo artist)",
    ["彫り師", "タトゥー彫り師の店"], w => tradesOf(w).includes("tattoo") || `${w}: ${tradesOf(w).join(",") || "no trade"}`);
}

// 2026-12-09: the license report put a permit in the store whose city its agency names, read by the map's gazetteer:
// "City of South San Francisco", "City of Miami Beach", "City of North Las Vegas", "City of North Vancouver" and
// 南旧金山 read as San Francisco, Miami, Las Vegas and Vancouver, and a store at "2250 Las Vegas Blvd N, North Las Vegas"
// or "2140 Dallas Pkwy, Plano" read by its street, so a city's own permit went to no store. A town of its own whose name
// holds a listed city's is that town (KNOWN_TOWNS, TOWNS_ABROAD), and a store is read by its town, not its street.
{
  const st = (id: string, address: string) => ({ id, address, name: { en: id, zh: id }, apps: [] }) as unknown as Store;
  const ap = (agency: string) => ({ id: agency, level: "city", agency: { en: agency, zh: agency }, name: { en: "Business license", zh: "营业执照" } }) as unknown as Application;
  const SF = st("SF", "1 Market St, San Francisco, CA 94105"), SSF = st("SSF", "123 Grand Ave, South San Francisco, CA 94080");
  const MI = st("MI", "1 Flagler St, Miami, FL 33130"), MB = st("MB", "1700 Collins Ave, Miami Beach, FL 33139");
  const LV = st("LV", "1 Fremont St, Las Vegas, NV 89101"), NLV = st("NLV", "2250 Las Vegas Blvd N, North Las Vegas, NV 89030");
  const NY = st("NY", "1 Broadway, New York, NY 10004"), MHB = st("MHB", "1400 Highland Ave, Manhattan Beach, CA 90266");
  const VA = st("VA", "1 Granville St, Vancouver, BC"), NV = st("NV", "141 W 14th St, North Vancouver, BC");
  const DA = st("DA", "1500 Marilla St, Dallas, TX 75201"), PL = st("PL", "2140 Dallas Pkwy, Plano, TX 75093");
  forEvery("report: a city's permit goes to the store in that city, and a town whose name holds a listed city's (South San Francisco, Miami Beach, North Las Vegas, Manhattan Beach, North Vancouver, 南旧金山) is its own place; a store is read by its town, not its street", [
    [[SF, SSF], "City and County of San Francisco Office of the Treasurer", "SF"], [[SF, SSF], "City of South San Francisco", "SSF"], [[SF, SSF], "南旧金山市政府", "SSF"],
    [[MI, MB], "City of Miami Beach", "MB"], [[MI, MB], "City of Miami", "MI"], [[LV, NLV], "City of North Las Vegas", "NLV"], [[LV, NLV], "City of Las Vegas Business Licensing", "LV"],
    [[NY, MHB], "City of Manhattan Beach", "MHB"], [[NY, MHB], "NYC Department of Consumer and Worker Protection", "NY"],
    [[VA, NV], "City of North Vancouver", "NV"], [[VA, NV], "City of Vancouver", "VA"], [[DA, PL], "City of Dallas", "DA"]] as [Store[], string, string][],
    ([stores, agency, want]) => { const got = reportPartOf(ap(agency), stores); return got === want || `${agency} with ${stores.map(s => s.id).join("+")}: in ${got}`; });
}

// 2026-12-10: a form with no route goes to a specialist; one with a portal goes to the owner's packet while agency sites
// are off. So each form whose route was found after a specialist had it (Dest.gloveUntilOn) is the specialist's in every
// state but fully on, and its card names a route Odelia files on, never one that ends with the owner sending it.
{
  const glove = Object.entries(DEST).filter(([, d]) => d.gloveUntilOn).map(([id]) => id);
  const states = [true, false].flatMap(worker => [true, false].flatMap(portal => [true, false].map(scope => ({ worker, portal, scope }))));
  forEvery("a route found for a form a specialist files never hands the owner a step", glove.flatMap(id => states.map(x => [id, x] as const)), ([id, x]) => {
    const r = (FILING_ROUTES as Record<string, string>)[id];
    if (!["portal", "email", "fax", "mail"].includes(r)) return `${id}: its card says ${r}`;
    const got = gloveUntilOn(DEST[id], { portalWorker: x.worker, channels: x.portal ? ["portal"] : ["email"] }, x.scope);
    return got === !(x.worker && x.portal && x.scope) || `${id}: ${JSON.stringify(x)} gave ${got}`;
  });
}

// 2026-12-10 (bug hunt): the food readers matched a food word inside other words and place names, so 68 of 81 shops
// that serve no food read as restaurants: "Sacramento Plumbing" (ramen), "Kitchener Dental" and "Hell's Kitchen
// Plumbing" (kitchen), "Oyster Bay Dental", "Ferramenta" (ramen), "Augsburger Malerbetrieb" and "Bürgerenergie"
// (burger), "Sandwich panel supplier", "Sushil Dental Clinic", "McAfee reseller", and "Diamond Bar Plumbing" and
// "Bar Harbor Gift Shop" sold alcohol too. Each got a food permit step, and a maker FDA's food facility registration.
{
  const FOOD_CHIP = new Set(["Restaurant", "Coffee", "Milk tea", "Bakery and desserts"]);
  const NOT_FOOD: [string, string][] = [
    ...["Sacramento Plumbing", "Sacramento Plumbing Co", "Sacramento Electric", "Sacramento Dental", "Sacramento hardware store", "Sacramento Roofing", "Sacramento Auto Repair",
      "Sacramento Law Firm", "West Sacramento Movers", "Sacramento Cleaning Services", "Sacramento Hair Salon", "Sacramento Pet Grooming"].map(w => [w, "Sacramento, CA"] as [string, string]),
    ...["Kitchener Plumbing", "Kitchener Electric", "Kitchener Dental"].flatMap(w => [[w, "Kitchener, ON"], [w, "Toronto, ON"]] as [string, string][]),
    ...["Hell's Kitchen Plumbing", "Hells Kitchen Dental", "Hell's Kitchen Laundromat", "Hell's Kitchen Hair Salon"].map(w => [w, "New York, NY"] as [string, string]),
    ["Oyster Bay Plumbing", "Oyster Bay, NY"], ["Oyster Bay Dental", "Oyster Bay, NY"], ["Oyster Bay Hardware", "Oyster Bay, NY"],
    ["Diamond Bar Plumbing", "Diamond Bar, CA"], ["Diamond Bar Dental", "Diamond Bar, CA"], ["Diamond Bar Nail Salon", "Diamond Bar, CA"],
    ["Bar Harbor Plumbing", "Bar Harbor, ME"], ["Bar Harbor Gift Shop", "Bar Harbor, ME"], ["Tavernier Plumbing", "Tavernier, FL"], ["Tavernier Dive Shop", "Tavernier, FL"],
    ...["Sandwich panel supplier", "Sandwich panel manufacturer", "Sandwich panel installer", "Bobath therapy clinic", "Pizzazz Hair Salon", "Pizzazz Events", "McAfee reseller",
      "Grille guard installer", "Grille repair shop", "Dinero Express money transfer"].map(w => [w, "Houston, TX"] as [string, string]),
    ["Sushil Dental Clinic", "Edison, NJ"], ["Sushila Beauty Parlour", "Edison, NJ"],
    ...["Ferramenta", "Ferramenta Rossi", "Negozio di ferramenta", "Addestramento cani", "Tesseramento sportivo"].flatMap(w => [[w, "Rome, Italy"], [w, "Milan, Italy"]] as [string, string][]),
    ...["Loja de ferramentas", "Ferramentaria", "Encerramento de empresas", "Serviço de faturamento"].flatMap(w => [[w, "São Paulo, Brazil"], [w, "Lisbon, Portugal"]] as [string, string][]),
    ["Service de desserte aéroport", "Paris, France"], ["Grillagiste", "Paris, France"], ["Pose de grillage", "Paris, France"],
    ...["Hamburger Spedition", "Hamburger Malerbetrieb", "Hamburger Elektro GmbH", "Bürgerenergie Genossenschaft", "Bürgerbüro Service", "Bürger Service GmbH"].map(w => [w, "Hamburg, Germany"] as [string, string]),
    ["Augsburger Malerbetrieb", "Augsburg, Germany"], ["Augsburger Elektro", "Augsburg, Germany"], ["Salzburger Reisebüro", "Salzburg, Austria"], ["Freiburger Umzüge", "Freiburg, Germany"],
    ["Burgerzaken advies", "Amsterdam, Netherlands"], ["Pittsburgher Plumbing", "Pittsburgh, PA"], ["Gaithersburger Electric", "Gaithersburg, MD"], ["Casa de cambio Dinero Rápido", "Mexico City, Mexico"]];
  forEvery("food words: a shop named for a town or holding a food word inside another word (Sacramento, Kitchener, Hell's Kitchen, Oyster Bay, Diamond Bar, Ferramenta, Augsburger, Bürger, a sandwich panel) is no food place, sells no alcohol and gets no food chip", NOT_FOOD, ([w, at]) => {
    const line = `${w} in ${at}`, chip = readLine(line).sell;
    const wrong = [segmentOf(w) === "restaurant" && "food", segmentOf(line) === "restaurant" && "food with its place", FOOD_CHIP.has(chip) && `chip ${chip}`, sellsAlcohol(w) && "alcohol", kindOf(w).food && `kind ${kindOf(w).key}`].filter(Boolean);
    return !wrong.length || `${line}: ${wrong.join("; ")}`;
  });
  const FOOD: [string, string][] = [
    ...["Ramen shop", "Ramen bar", "Sushi bar", "Sushi restaurant", "Pizza place", "Pizzeria", "Burger joint", "Hamburger stand", "Hamburger restaurant", "Hamburgers and fries",
      "Hamburger Hamlet", "Hamburger Mary's", "Hamburger Heaven", "Cheeseburger restaurant", "Smashburger restaurant", "Veggie burger truck", "Boba shop", "Boba tea shop",
      "Sandwich shop", "Sandwich bar", "Dessert shop", "Desserts café", "Soul food kitchen", "Grill house", "Bar and grille", "Diner", "Hot pot restaurant", "Korean BBQ",
      "BBQ joint", "Tavern", "Bistro", "Oyster Bay", "Diamond Bar", "Hell's Kitchen", "Bar Harbor"].map(w => [w, "Houston, TX"] as [string, string]),
    ["Sacramento Pizza", "Sacramento, CA"], ["Sacramento Burger Bar", "Sacramento, CA"], ["Hell's Kitchen Bar & Grill", "New York, NY"], ["Hell's Kitchen Diner", "New York, NY"],
    ["Oyster Bay Seafood", "Oyster Bay, NY"], ["Oyster bar", "Oyster Bay, NY"], ["Diamond Bar Sushi", "Diamond Bar, CA"], ["Kitchener Ramen House", "Kitchener, ON"],
    ["Burgerladen", "Hamburg, Germany"], ["Burgerbude", "Hamburg, Germany"], ["Burger Restaurant", "Hamburg, Germany"], ["Eiscafé", "Berlin, Germany"], ["Eetcafé", "Amsterdam, Netherlands"],
    ["Hamburgueria", "São Paulo, Brazil"], ["Hamburgueria artesanal", "São Paulo, Brazil"], ["Pizzaria", "São Paulo, Brazil"], ["Sandwichería", "Buenos Aires, Argentina"],
    ["Pizzeria Ferramenta", "Rome, Italy"], ["Ramen-ya", "Tokyo, Japan"], ["Grill", "Paris, France"]];
  forEvery("food words: a ramen, sushi, pizza, burger, sandwich, boba or dessert place, one named for a town (Sacramento Pizza, Diamond Bar Sushi) and a place's name alone (Oyster Bay, Hell's Kitchen) stay food places", FOOD, ([w, at]) => {
    const line = `${w} in ${at}`;
    return (segmentOf(w) === "restaurant" && segmentOf(line) === "restaurant") || `${line}: ${segmentOf(w)}, with its place ${segmentOf(line)}`;
  });
}

// 2026-12-10 (bug hunt): a firm named for its trade after a name of its own was read by none of the trade readers, so
// 1,092 of 1,288 such lines started no account ("Smith Electric in Houston, TX", "Lone Star Dental", "Garcia & Sons
// Insurance", "Bay Area Staffing", "Golden Gate Yoga") and 112 more went on the SS-4 as a shop with no licence step
// ("Smith Electric LLC", "Smith Construction Co", "Smith Security Inc"), while "Electrician" and "Dental office" each
// started with their licence. The insurance, staffing and law firms among them got California's seller's permit too.
{
  const TWINS: [string, string][] = [["Electric", "Electrician"], ["Electrical", "Electrical contractor"], ["Construction", "Construction company"],
    ["Concrete", "Concrete contractor"], ["Flooring", "Flooring contractor"], ["Drywall", "Drywall contractor"], ["Heating & Air", "HVAC contractor"],
    ["Heating and Air", "HVAC contractor"], ["Air Conditioning", "HVAC contractor"], ["Mechanical", "Mechanical contractor"], ["Paving", "Paving contractor"],
    ["Remodeling", "Remodeling company"], ["Solar", "Solar contractor"], ["Dental", "Dental office"], ["Dentistry", "Dentist"], ["Orthodontics", "Orthodontics PLLC"],
    ["Chiropractic", "Chiropractor"], ["Pediatrics", "Pediatric clinic"], ["Optometry", "Optometry clinic"], ["Dermatology", "Dermatology clinic"],
    ["Physical Therapy", "Physical therapy clinic"], ["Acupuncture", "Acupuncturist"], ["Insurance", "Insurance agency"], ["Insurance Agency", "Insurance agency"],
    ["Security", "Security company"], ["Staffing", "Staffing agency"], ["Hardware", "Hardware store"], ["Events", "Event planner"], ["Jewelers", "Jewelry store"],
    ["Trucking", "Trucking company"], ["Logistics", "Logistics company"], ["Tires", "Tire shop"], ["Yoga", "Yoga studio"], ["Dance", "Dance studio"],
    ["Martial Arts", "Martial arts studio"], ["Law Group", "Law firm"], ["Accounting", "Accounting firm"], ["Signs", "Sign shop"], ["Glass", "Glass shop"],
    ["Cabinets", "Cabinet shop"], ["Garage Doors", "Garage door installer"], ["Electric LLC", "Electrician"], ["Dental, PLLC", "Dental office"],
    ["Construction Co", "Construction company"], ["Insurance Group", "Insurance agency"], ["Security Inc", "Security company"]];
  const NAMED: [string, string, string][] = TWINS.flatMap(([word, twin]) => ["Smith", "Garcia & Sons", "Lone Star"]
    .flatMap(n => ["Houston, TX", "Sacramento, CA"].map(at => [`${n} ${word}`, twin, at] as [string, string, string])));
  const salesTax = (w: string, at: string) => previewPlan(w, at).apps.some(a => /^(?:tx-ap201|ca-cdtfa)$/.test(a.official ?? ""));
  forEvery("named firms: a firm named for its trade after a name of its own (Smith Electric, Lone Star Dental, Garcia & Sons Insurance, Smith Law Group, Lone Star Yoga) starts an account and plans as its twin (Electrician, Dental office, Insurance agency, Law firm, Yoga studio) does: the same kind, licensed trades and sales tax permit", NAMED, ([w, twin, at]) => {
    const wrong = [!readStart(`${w} in ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      tradesOf(w).join("+") !== tradesOf(twin).join("+") && `trades ${tradesOf(w).join("+") || "none"}, its twin's ${tradesOf(twin).join("+") || "none"}`,
      salesTax(w, at) !== salesTax(twin, at) && `sales tax permit ${salesTax(w, at)}, its twin's ${salesTax(twin, at)}`].filter(Boolean);
    return !wrong.length || `${w} in ${at}: ${wrong.join("; ")}`;
  });
  // and after a business the firm serves (served.ts CLIENT) the trade's word names the firm as it does after a name:
  // until 2026-12-10 "Restaurant electrical", "Hotel security", "Bar staffing" and "Hair salon cleaning" were each a
  // shop with no licence step, and "Restaurant insurance" took California's seller's permit
  const FOR_CLIENTS: [string, string][] = ["Restaurant", "Bar", "Hotel", "Pharmacy", "Hair salon", "Dental office", "Gym", "Hospital", "Coffee shop", "Grocery store"]
    .flatMap(c => [["electrical", "Electrical contractor"], ["flooring", "Flooring contractor"], ["security", "Security company"], ["insurance", "Insurance agency"],
      ["staffing", "Staffing agency"], ["cleaning", "Cleaning company"]].map(([n, twin]) => [`${c} ${n}`, twin] as [string, string]));
  forEvery("named firms: a trade's word after the business it serves (Restaurant electrical, Hotel security, Restaurant insurance, Bar staffing, Hair salon cleaning) starts an account in Sacramento, CA and plans as its twin (Electrical contractor, Security company, Insurance agency, Staffing agency, Cleaning company) does", FOR_CLIENTS, ([w, twin]) => {
    const at = "Sacramento, CA", wrong = [!readStart(`${w} in ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      tradesOf(w).join("+") !== tradesOf(twin).join("+") && `trades ${tradesOf(w).join("+") || "none"}, its twin's ${tradesOf(twin).join("+") || "none"}`,
      salesTax(w, at) !== salesTax(twin, at) && `sales tax permit ${salesTax(w, at)}, its twin's ${salesTax(twin, at)}`].filter(Boolean);
    return !wrong.length || `${w} in ${at}: ${wrong.join("; ")}`;
  });
  // the trade words that name another thing, and the client's own work ("Restaurant construction"), stay as they read
  const NOT_NAMED = ["Restaurant construction", "Restaurant remodeling", "Health insurance", "Life insurance", "Car insurance", "Social security", "Social Security office",
    "Cyber security", "Home security", "Food security", "Smith Electric Supply", "Smith Electric Supply Co", "Construction supply store", "Dental supply company",
    "Electric bike shop", "Staffing software", "Upcoming events", "Local events", "Warning signs", "Street signs", "Broken glass", "Sea glass", "Flat tires",
    "School dance", "Free yoga", "Chair yoga"];
  forEvery("named firms: a business's own work (Restaurant construction, Restaurant remodeling) or a trade word that names another thing (Health insurance, Social security, Smith Electric Supply, Upcoming events, Warning signs, Free yoga) reads no trade, no class or event kind and no service-only firm", NOT_NAMED, w => {
    const k = kindOf(w).key, wrong = [tradesOf(w).length && `trades ${tradesOf(w).join("+")}`, ["fitness", "education", "events"].includes(k) && `kind ${k}`,
      servicesOnly(w) && "services only"].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  // 2026-12-10 (bug hunt): the same words end a food or drink place's own name. "Burger Builders", "Pizza Builders",
  // "Taco Truck Electric", "Boba Electric", "Sushi Solar", "Tea House Security" read as a contractor or a security firm,
  // so a restaurant's or tea shop's plan carried a contractor's or security licence step it never needs. Each plans as
  // its plain twin ("Burger restaurant", "Boba tea shop"): the same kind and no trade. A kitchen or bath stays a room.
  const FOOD_NAMED: [string, string][] = [["Burger Builders", "Burger restaurant"], ["Pizza Builders", "Pizza restaurant"],
    ["Pizza Builders LLC", "Pizza restaurant"], ["Taco Builders", "Taco restaurant"], ["Burrito Builders", "Burrito restaurant"],
    ["Sandwich Builders", "Sandwich shop"], ["Salad Builders", "Salad restaurant"], ["Burger Joint Builders", "Burger restaurant"],
    ["Ramen Electric", "Ramen restaurant"], ["Taco Truck Electric", "Taco truck"], ["Boba Electric", "Boba tea shop"], ["Sushi Solar", "Sushi restaurant"],
    ["Pizza Solar", "Pizza restaurant"], ["Tea House Security", "Tea house"], ["Coffee Electric", "Coffee shop"]];
  forEvery("named firms: a food or drink place named with a trade's word after what it serves (Burger Builders, Boba Electric, Sushi Solar, Tea House Security) plans as its twin (Burger restaurant, Boba tea shop) with no trade", FOOD_NAMED.flatMap(([w, twin]) => ["Houston, TX", "Sacramento, CA"].map(at => [w, twin, at] as const)), ([w, twin, at]) => {
    const steps = (x: string) => previewPlan(x, at).apps.filter(a => /^pv-g-trade-/.test(a.id ?? "")).map(a => a.id).join("+");
    const wrong = [tradesOf(w).length && `trades ${tradesOf(w).join("+")}`, kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      steps(w) !== steps(twin) && `licence steps ${steps(w) || "none"}, its twin's ${steps(twin) || "none"}`].filter(Boolean);
    return !wrong.length || `${w} in ${at}: ${wrong.join("; ")}`;
  });
  const STILL_TRADE: [string, string][] = [["Smith Kitchen Remodeling", "contractor"], ["Smith Kitchen & Bath Remodeling", "contractor"], ["Smith Electric", "contractor"],
    ["Lone Star Dental", "clinic"], ["Garcia & Sons Insurance", "insurance"], ["Smith Electric LLC", "contractor"]];
  forEvery("named firms: a contractor named for the kitchen or bath it works on (Smith Kitchen Remodeling) and a firm named after its owner keep their trade", STILL_TRADE, ([w, k]) =>
    tradesOf(w).includes(k as never) || `${w}: trades ${tradesOf(w).join("+") || "none"}`);
}

// 2026-12-10 (bug hunt): a specialty contractor named by its own trade was read as a shop: 22 of 25 "<trade>
// contractor" lines in Sacramento ("Painting contractor", "Tile contractor", "Fence contractor", "Welding contractor")
// and every "Tile installer", "Fence company" or "House painter" got no contractor's licence step, while "Plumbing
// contractor" did. And a firm named for a licensed trade after a name of its own started no account ("Smith Guns",
// "Smith Pawn", "Smith Moving", "Smith Alarm", "Smith Septic", "Smith Motors", "Smith Fence", "Smith Pools") or
// planned as a shop ("Smith Painting"), with no gun dealer's, pawnbroker's, mover's or contractor's step.
{
  const salesTax = (w: string, at: string) => previewPlan(w, at).apps.some(a => /^(?:tx-ap201|ca-cdtfa)$/.test(a.official ?? ""));
  const asTwin = (w: string, twin: string, at: string) => {
    const wrong = [!readStart(`${w} in ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      tradesOf(w).join("+") !== tradesOf(twin).join("+") && `trades ${tradesOf(w).join("+") || "none"}, its twin's ${tradesOf(twin).join("+") || "none"}`,
      salesTax(w, at) !== salesTax(twin, at) && `sales tax permit ${salesTax(w, at)}, its twin's ${salesTax(twin, at)}`].filter(Boolean);
    return !wrong.length || `${w} in ${at}: ${wrong.join("; ")}`;
  };
  const SPECIALTY = ["Painting", "Tile", "Fence", "Masonry", "Window", "Glazing", "Cabinet", "Carpentry", "Demolition", "Excavation", "Grading", "Asphalt",
    "Gutter", "Stucco", "Plastering", "Waterproofing", "Sheet metal", "Welding", "Irrigation", "Earthwork", "Lathing", "Steel", "Carpet", "Countertop",
    "Garage door"].map(t => `${t} contractor`).concat(["Tile installer", "Window installer", "Fence installer", "Gutter installer", "Cabinet installer",
    "Countertop installer", "Garage door installer", "Carpet installation", "Solar installer", "Fence company", "Painting company", "Demolition company",
    "Welding services", "Excavation company", "House painter", "Commercial painters", "Painters and decorators"]);
  forEvery("specialty contractors: a contractor named by its trade (Painting contractor, Tile installer, Fence company, House painter, Welding contractor) starts an account in Sacramento, CA and plans as a General contractor does: the contractor's kind, its licence step and sales tax permit", SPECIALTY,
    w => asTwin(w, "General contractor", "Sacramento, CA"));
  const TWINS: [string, string][] = [["Guns", "Gun shop"], ["Armory", "Gun shop"], ["Pawn", "Pawn shop"], ["Pawn & Jewelry", "Pawn shop"], ["Moving", "Moving company"],
    ["Moving & Storage", "Moving company"], ["Alarm", "Alarm company"], ["Alarms", "Alarm company"], ["Septic", "Septic company"], ["Septic & Drain", "Septic company"],
    ["Motors", "Car dealership"], ["Motorsports", "Motorcycle dealer"], ["Auto Group", "Car dealership"], ["Cars", "Car dealership"], ["Painting", "Painting contractor"],
    ["Fence", "Fence contractor"], ["Pools", "Pool contractor"], ["Asphalt", "Paving contractor"], ["Tile", "Tile contractor"], ["Drywall", "Drywall contractor"],
    ["Stucco", "Stucco contractor"], ["Gutters", "Gutter contractor"], ["Windows & Doors", "Window installer"], ["Earth Moving", "Excavation contractor"],
    ["Demolition", "Demolition contractor"], ["Irrigation", "Irrigation contractor"], ["Waterproofing", "Waterproofing contractor"], ["Carpentry", "Carpentry contractor"]];
  const NAMED: [string, string, string][] = TWINS.flatMap(([word, twin]) => ["Smith", "Garcia & Sons", "Lone Star"]
    .flatMap(n => ["Houston, TX", "Sacramento, CA", "Chicago, IL"].map(at => [`${n} ${word}`, twin, at] as [string, string, string])));
  forEvery("named firms: a firm named for a licensed trade after a name of its own (Smith Guns, Smith Pawn, Smith Moving, Smith Alarm, Smith Septic, Smith Motors, Smith Painting, Smith Fence) starts an account and plans as its twin (Gun shop, Pawn shop, Moving company, Alarm company, Septic company, Car dealership, Painting contractor) does", NAMED,
    ([w, twin, at]) => asTwin(w, twin, at));
  // a contractor's word that names another thing stays as it read: a store, a maker, a job, art, a game or a toy
  const NOT_TRADE_LINES = ["Independent contractor", "Government contractor", "Defense contractor", "IT contractor", "Federal contractor", "Software contractor",
    "Paint store", "Carpet store", "Glass company", "Steel company", "Door company", "Art installation", "Oil Painting", "Face Painting", "Smith Face Painting",
    "Tide Pools", "Top Guns", "Smith Nail Guns", "Queen's Pawn", "Chess Pawn", "Keep Moving", "Smoke Alarm", "Car Alarm", "Smith Electric Motors", "Toy Cars",
    "Window cleaning company", "Mahjong Tile"];
  forEvery("specialty contractors: a trade's word that names another thing (Independent contractor, Paint store, Steel company, Art installation, Face Painting, Top Guns, Chess Pawn, Keep Moving, Smoke Alarm, Toy Cars) reads no licensed trade", NOT_TRADE_LINES,
    w => !tradesOf(w).length || `${w}: trades ${tradesOf(w).join("+")}`);
}

// 2026-12-10 (bug hunt): the named-firm fix before this (PR 245) compared a firm's licensed trades with its twin's but
// not its plan, and the plan read the trade on servedOut's line: "Smith Insurance" was "Insurance" there, so its plan
// held no insurance agency licence though tradesOf had one. And more firms named for their trade after a name of their
// own read as a shop or started no account: "Smith Nails" (no salon licence), "Smith Liquors" (no alcohol permit),
// "Smith Brewing", "Smith Automotive", "Smith Drug", "Smith Travel", "Smith Mortgage", "Smith Real Estate" (with a
// sales tax permit), "Smith Welding", "Smith Law" (a shop with Texas's and California's sales tax permit), "Smith
// CPA", "Smith Pilates", "Smith Lawn Care". 342 of 351 such lines planned unlike their twin.
{
  const appsOf = (w: string, at: string) => previewPlan(w, at).apps.map(a => a.official ?? a.id).sort().join(",");
  const TWINS: [string, string][] = [["Nails", "Nail salon"], ["Liquors", "Liquor store"], ["Liquor", "Liquor store"], ["Wine & Spirits", "Liquor store"],
    ["Beer & Wine", "Liquor store"], ["Brewing", "Brewing Company"], ["Automotive", "Auto repair shop"], ["Transmission", "Auto repair shop"],
    ["Transmissions", "Auto repair shop"], ["Muffler", "Auto repair shop"], ["Tire & Auto", "Auto repair shop"], ["Drug", "Pharmacy"], ["Drug Mart", "Pharmacy"],
    ["Travel", "Travel agency"], ["Tours & Travel", "Travel agency"], ["Mortgage", "Mortgage broker"], ["Lending", "Mortgage broker"], ["Home Loans", "Mortgage broker"],
    ["Real Estate", "Real estate brokerage"], ["Realty", "Real estate brokerage"], ["Insurance", "Insurance agency"], ["Staffing", "Staffing agency"],
    ["Welding", "Welding contractor"], ["Law", "Law firm"], ["Family Law", "Law firm"], ["CPA", "CPA firm"], ["Lawn Care", "Lawn care service"],
    ["Tree Care", "Tree service"], ["Pilates", "Pilates studio"], ["CrossFit", "CrossFit gym"], ["Janitorial", "Janitorial services"], ["Courier", "Courier service"],
    ["Lumber", "Lumber yard"], ["Limo", "Limousine service"], ["Taxi", "Taxi company"], ["Tours", "Tour company"], ["Appliance", "Appliance store"],
    ["Feed & Supply", "Feed store"], ["Apparel", "Clothing store"]];
  const NAMED: [string, string, string][] = TWINS.flatMap(([word, twin]) => ["Smith", "Garcia & Sons", "Lone Star"].flatMap(n =>
    ["Houston, TX", "Sacramento, CA", "Chicago, IL"].map(at => [`${n} ${word}`, twin === "Brewing Company" ? `${n} Brewing Company` : twin, at] as [string, string, string])));
  forEvery("named firms: a firm named for its trade after a name of its own (Smith Nails, Smith Liquors, Smith Brewing, Smith Automotive, Smith Drug, Smith Travel, Smith Mortgage, Smith Real Estate, Smith Insurance, Smith Welding, Smith Law, Smith CPA, Smith Pilates) starts an account and plans every step as its twin (Nail salon, Liquor store, Auto repair shop, Pharmacy, Travel agency, Mortgage broker, Real estate brokerage, Insurance agency, Law firm) does", NAMED, ([w, twin, at]) => {
    const wrong = [!readStart(`${w} in ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      tradesOf(w).join("+") !== tradesOf(twin).join("+") && `trades ${tradesOf(w).join("+") || "none"}, its twin's ${tradesOf(twin).join("+") || "none"}`];
    const A = appsOf(w, at).split(","), B = appsOf(twin, at).split(",");
    if (A.join() !== B.join()) wrong.push(`steps +[${A.filter(x => !B.includes(x))}] -[${B.filter(x => !A.includes(x))}]`);
    return !wrong.filter(Boolean).length || `${w} in ${at}: ${wrong.filter(Boolean).join("; ")}`;
  });
  // the same words naming another thing stay as they read: a nail, a liqueur, coffee, a signal, drugs as a cause,
  // a journey, a person's own loan or property, a body of law, a course
  const NOT_FIRMS = ["Rusty Nails", "Nine Inch Nails", "Tough as Nails", "Box Nails", "Chocolate Liquor", "Mother Liquor", "Malt Liquor", "Coffee Brewing",
    "Smith Coffee Brewing", "Kombucha Brewing", "Home Brewing", "Power Transmission", "Smith Data Transmission", "Disease Transmission", "War on Drugs",
    "Street Drugs", "Wonder Drug", "Time Travel", "Space Travel", "Safe Travels", "Pay Off My Mortgage", "Student Loans", "Library Lending",
    "Invest in Real Estate", "Learn Real Estate", "Study Real Estate", "Martial Law", "Murphy's Law", "Brother in law", "Common Law", "Learn Welding",
    "Underwater Welding"];
  const FIRM_KINDS = new Set(["nails", "liquor", "brewery", "autoRepair", "pharmacy", "travelAgency", "lending", "realEstate", "legal"]);
  forEvery("named firms: the same words naming another thing (Rusty Nails, Chocolate Liquor, Coffee Brewing, Power Transmission, War on Drugs, Time Travel, Student Loans, Invest in Real Estate, Martial Law, Learn Welding) read no firm's kind and no licensed trade", NOT_FIRMS, w => {
    const k = kindOf(w).key, t = tradesOf(w), wrong = [FIRM_KINDS.has(k) && `kind ${k}`, t.length && `trades ${t.join("+")}`].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  const NO_START = ["Martial Law", "Murphy's Law", "Brother in law", "Common Law", "Public transportation", "Mass transportation", "Staff CPA", "Concert tours",
    "Virtual tours"];
  forEvery("named firms: a law, public transport, a staff accountant or a band's tours starts no account in Houston, TX", NO_START,
    w => { const r = readStart(`${w} in Houston, TX`); return !r || `${w} in Houston, TX: starts an account as "${r.what}"`; });
}

// 2026-12-10 (bug hunt): a Spanish firm named for its trade before a name of its own planned unlike its English twin:
// "Electricidad García", "Seguros López", "Abogados García", "Contadores López", "Limpieza Hernández" and "Transportes
// Ruiz" started no account, "Uñas García" got no establishment licence, "Vinos y Licores García" no alcohol permit,
// "Mecánica García" no repair registration, "Préstamos", "Grúas", "Óptica" and "Viajes" firms no licence step, and
// "Servicios de Impuestos García" Texas's and California's sales tax permit. 264 of 432 such lines planned unlike
// their twin. (A Tortillería plans a food handler step a "Tortilla shop" doesn't: a gap of the twin's, left out here.)
{
  const appsOf = (w: string, at: string) => previewPlan(w, at).apps.map(a => a.official ?? a.id).sort().join(",");
  const TWINS: [string, string][] = [
    ["Plomería", "Plumber"], ["Electricidad", "Electrician"], ["Electricistas", "Electrician"], ["Construcciones", "Construction company"],
    ["Constructora", "Construction company"], ["Remodelaciones", "Remodeling company"], ["Pintores", "Painting contractor"],
    ["Techos", "Roofing contractor"], ["Techados", "Roofing contractor"], ["Aire Acondicionado", "HVAC contractor"],
    ["Calefacción y Aire", "HVAC contractor"], ["Carpintería", "Carpentry contractor"], ["Concreto", "Concrete contractor"], ["Cercas", "Fence contractor"],
    ["Soldadura", "Welding contractor"], ["Seguros", "Insurance agency"], ["Agencia de Seguros", "Insurance agency"],
    ["Bienes Raíces", "Real estate brokerage"], ["Inmobiliaria", "Real estate brokerage"], ["Uñas", "Nail salon"], ["Salón de Uñas", "Nail salon"],
    ["Licorería", "Liquor store"], ["Vinos y Licores", "Liquor store"], ["Farmacia", "Pharmacy"], ["Agencia de Viajes", "Travel agency"],
    ["Viajes", "Travel agency"], ["Taller Mecánico", "Auto repair shop"], ["Mecánica", "Auto repair shop"], ["Llantera", "Tire shop"],
    ["Hojalatería y Pintura", "Auto body shop"], ["Abogados", "Law firm"], ["Bufete", "Law firm"], ["Despacho de Abogados", "Law firm"],
    ["Contadores", "Accounting firm"], ["Contabilidad", "Accounting firm"], ["Servicios de Impuestos", "Tax preparation service"],
    ["Peluquería", "Hair salon"], ["Barbería", "Barber shop"], ["Estética", "Hair salon"], ["Salón de Belleza", "Beauty salon"], ["Panadería", "Bakery"],
    ["Taquería", "Taqueria"], ["Pupusería", "Restaurant"], ["Paletería", "Ice cream shop"], ["Mudanzas", "Moving company"],
    ["Jardinería", "Landscaping company"], ["Limpieza", "Cleaning company"], ["Servicios de Limpieza", "Cleaning company"], ["Lavandería", "Laundromat"],
    ["Tintorería", "Dry cleaner"], ["Joyería", "Jewelry store"], ["Mueblería", "Furniture store"], ["Ferretería", "Hardware store"],
    ["Zapatería", "Shoe store"], ["Florería", "Florist"], ["Floristería", "Florist"], ["Papelería", "Stationery store"], ["Guardería", "Daycare"],
    ["Envíos de Dinero", "Money transmitter"], ["Casa de Cambio", "Currency exchange"], ["Préstamos", "Mortgage broker"], ["Grúas", "Towing company"],
    ["Transportes", "Trucking company"], ["Fletes", "Trucking company"], ["Clínica Dental", "Dental office"], ["Dentista", "Dentist"],
    ["Clínica Médica", "Medical clinic"], ["Veterinaria", "Veterinary clinic"], ["Óptica", "Optical store"], ["Funeraria", "Funeral home"],
    ["Seguridad Privada", "Security company"]];
  const twinApps = new Map<string, string>(), twinOf = (t: string, at: string) => twinApps.get(`${t}|${at}`) ?? (twinApps.set(`${t}|${at}`, appsOf(t, at)), twinApps.get(`${t}|${at}`)!);
  const NAMED: [string, string, string][] = TWINS.flatMap(([word, twin]) => ["García", "López Hermanos"].flatMap(n =>
    ["Houston, TX", "Los Angeles, CA", "Chicago, IL"].map(at => [`${word} ${n}`, twin, at] as [string, string, string])));
  forEvery("Spanish names: a firm named for its trade before a name of its own (Electricidad García, Seguros López Hermanos, Abogados García, Contadores García, Uñas García, Vinos y Licores García, Mecánica García, Préstamos García, Grúas García, Óptica García, Servicios de Impuestos García, Limpieza García, Transportes García, Ferretería García) starts an account and plans every step as its English twin (Electrician, Insurance agency, Law firm, Accounting firm, Nail salon, Liquor store, Auto repair shop, Mortgage broker, Towing company, Optical store, Tax preparation service, Cleaning company, Trucking company, Hardware store) in Houston, Los Angeles and Chicago", NAMED, ([w, twin, at]) => {
    const wrong = [!readStart(`${w} en ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      tradesOf(w).join("+") !== tradesOf(twin).join("+") && `trades ${tradesOf(w).join("+") || "none"}, its twin's ${tradesOf(twin).join("+") || "none"}`];
    const A = appsOf(w, at).split(","), B = twinOf(twin, at).split(",");
    if (A.join() !== B.join()) wrong.push(`steps +[${A.filter(x => !B.includes(x))}] -[${B.filter(x => !A.includes(x))}]`);
    return !wrong.filter(Boolean).length || `${w} en ${at}: ${wrong.filter(Boolean).join("; ")}`;
  });
  // the same words naming another thing stay as they read: some tortillas, a library's loans, a crane, a dog groomer,
  // cosmetic surgery, cleaning products, a machine shop, an optics lab, a sales tax, a liqueur maker, a garden store,
  // a school or a course, software for lawyers or accountants
  const NOT_FIRMS = ["Unas tortillas", "Unas tortillas García", "Préstamos de libros", "Préstamos de herramientas García", "Grúas industriales",
    "Grúas torre García", "Grúas para construcción", "Estética canina", "Estética canina García", "Cirugía estética", "Productos de limpieza",
    "Tienda de productos de limpieza", "Limpieza facial García", "Mecánica industrial García", "Mecánica de precisión", "Óptica industrial",
    "Impuestos sobre ventas", "Licores artesanales García", "Tienda de jardinería", "Artículos de jardinería", "Cursos de jardinería",
    "Libros de contabilidad", "Software de contabilidad", "Escuela de mecánica", "Curso de uñas", "Escuela de estética", "Marketing para abogados",
    "Software para abogados", "Concreto premezclado García", "Transportes públicos", "Tienda de aire acondicionado", "Venta de aire acondicionado"];
  const FIRM_KINDS = new Set(["nails", "salon", "liquor", "autoRepair", "legal", "accounting", "cleaning", "landscaping", "laundromat", "drycleaning",
    "insurance", "lending", "towing", "optician", "taxPreparer", "travelAgency", "contractor"]);
  forEvery("Spanish names: the same words naming another thing (Unas tortillas, Préstamos de libros, Grúas industriales, Estética canina, Cirugía estética, Productos de limpieza, Mecánica industrial, Óptica industrial, Impuestos sobre ventas, Tienda de jardinería, Libros de contabilidad, Marketing para abogados) read no firm's kind and no licensed trade", NOT_FIRMS, w => {
    const k = kindOf(w).key, t = tradesOf(w), wrong = [FIRM_KINDS.has(k) && `kind ${k}`, t.length && `trades ${t.join("+")}`].filter(Boolean);
    return !wrong.length || `${w}: ${wrong.join("; ")}`;
  });
  const NO_START = ["Unas tortillas", "Préstamos de libros", "Grúas industriales", "Mecánica de precisión", "Impuestos sobre ventas", "Productos de limpieza",
    "Transportes públicos", "Contadores de agua García", "Necesito abogados", "Limpieza", "Transportes"];
  forEvery("Spanish names: some tortillas, a book loan, a crane, a machine shop's work, a sales tax, cleaning products, public transport, water meters, a need for lawyers, or cleaning or transport alone starts no account in Houston, TX", NO_START,
    w => { const r = readStart(`${w} en Houston, TX`); return !r || `${w} en Houston, TX: starts an account as "${r.what}"`; });
}

// 2026-12-10: "Électricité Dupont", "Assurances Tremblay et Fils", "Encanamentos Silva" and "Advocacia Oliveira e
// Filhos" started no account, and a French or Portuguese firm named for its trade got none of its twin's steps: 270 of
// 408 French and 234 of 378 Portuguese such lines planned unlike their twin. Now one table reads each as its English
// twin (src/forms/twins.ts). Crédit, Pintura, Buffet, Bebidas and Garage (a bar or gym in English) name other
// things as often, so they stay out of both.
{
  const appsOf = (w: string, at: string) => previewPlan(w, at).apps.map(a => a.official ?? a.id).sort().join(",");
  const FR: [string, string][] = [
    ["Plomberie", "Plumber"], ["Électricité", "Electrician"], ["Électricien", "Electrician"], ["Construction", "Construction company"],
    ["Rénovation", "Remodeling company"], ["Peinture", "Painting contractor"], ["Toiture", "Roofing contractor"], ["Couverture", "Roofing contractor"],
    ["Menuiserie", "Carpentry contractor"], ["Maçonnerie", "Masonry contractor"], ["Chauffage et Climatisation", "HVAC contractor"],
    ["Climatisation", "HVAC contractor"], ["Assurances", "Insurance agency"], ["Cabinet d'assurances", "Insurance agency"], ["Avocats", "Law firm"],
    ["Cabinet d'avocats", "Law firm"], ["Comptabilité", "Accounting firm"], ["Cabinet comptable", "Accounting firm"], ["Expert-comptable", "Accounting firm"],
    ["Coiffure", "Hair salon"], ["Salon de coiffure", "Hair salon"], ["Onglerie", "Nail salon"], ["Institut de beauté", "Beauty salon"],
    ["Esthétique", "Beauty salon"], ["Barbier", "Barbershop"], ["Mécanique automobile", "Auto repair shop"],
    ["Carrosserie", "Auto body shop"], ["Remorquage", "Towing company"], ["Dépannage auto", "Towing company"], ["Boulangerie", "Bakery"],
    ["Pâtisserie", "Bakery"], ["Boucherie", "Butcher shop"], ["Traiteur", "Caterer"], ["Épicerie", "Grocery store"], ["Fromagerie", "Cheese shop"],
    ["Pharmacie", "Pharmacy"], ["Optique", "Optician"], ["Opticien", "Optician"], ["Nettoyage", "Cleaning company"], ["Entretien ménager", "Cleaning company"],
    ["Pressing", "Dry cleaner"], ["Nettoyage à sec", "Dry cleaner"], ["Laverie", "Laundromat"], ["Blanchisserie", "Laundromat"],
    ["Paysagiste", "Landscaping company"], ["Aménagement paysager", "Landscaping company"], ["Déménagement", "Moving company"],
    ["Déménagements", "Moving company"], ["Taxi", "Taxi company"], ["Agence de voyages", "Travel agency"], ["Voyages", "Travel agency"],
    ["Immobilier", "Real estate agency"], ["Agence immobilière", "Real estate agency"], ["Vins et Spiritueux", "Liquor store"], ["Cave à vins", "Wine shop"],
    ["Fleuriste", "Florist"], ["Bijouterie", "Jewelry store"], ["Quincaillerie", "Hardware store"], ["Librairie", "Bookstore"], ["Prêts", "Lending company"],
    ["Serrurerie", "Locksmith"], ["Sécurité", "Security company"], ["Tatouage", "Tattoo shop"], ["Toilettage", "Pet grooming"], ["Garderie", "Daycare"],
    ["Auto-école", "Driving school"]];
  const PT: [string, string][] = [
    ["Encanamento", "Plumber"], ["Hidráulica", "Plumber"], ["Elétrica", "Electrician"], ["Eletricista", "Electrician"], ["Construções", "Construction company"],
    ["Construtora", "Construction company"], ["Reformas", "Remodeling company"], ["Telhados", "Roofing contractor"], ["Carpintaria", "Carpentry contractor"],
    ["Marcenaria", "Carpentry contractor"], ["Ar Condicionado", "HVAC contractor"], ["Seguros", "Insurance agency"], ["Corretora de Seguros", "Insurance agency"],
    ["Advocacia", "Law firm"], ["Advogados", "Law firm"], ["Escritório de Advocacia", "Law firm"], ["Contabilidade", "Accounting firm"],
    ["Escritório de Contabilidade", "Accounting firm"], ["Salão de Beleza", "Beauty salon"], ["Cabeleireiro", "Hair salon"], ["Unhas", "Nail salon"],
    ["Manicure", "Nail salon"], ["Estética", "Beauty salon"], ["Barbearia", "Barbershop"], ["Mecânica", "Auto repair shop"], ["Auto Mecânica", "Auto repair shop"],
    ["Funilaria", "Auto body shop"], ["Guincho", "Towing company"], ["Reboque", "Towing company"], ["Padaria", "Bakery"], ["Confeitaria", "Bakery"],
    ["Açougue", "Butcher shop"], ["Mercado", "Grocery store"], ["Mercearia", "Grocery store"], ["Farmácia", "Pharmacy"], ["Ótica", "Optician"],
    ["Óptica", "Optician"], ["Limpeza", "Cleaning company"], ["Lavanderia", "Laundromat"], ["Tinturaria", "Dry cleaner"], ["Jardinagem", "Landscaping company"],
    ["Paisagismo", "Landscaping company"], ["Mudanças", "Moving company"], ["Transportes", "Trucking company"], ["Agência de Viagens", "Travel agency"],
    ["Viagens", "Travel agency"], ["Imobiliária", "Real estate agency"], ["Adega", "Wine shop"], ["Floricultura", "Florist"], ["Joalheria", "Jewelry store"],
    ["Ferragens", "Hardware store"], ["Livraria", "Bookstore"], ["Empréstimos", "Lending company"], ["Chaveiro", "Locksmith"], ["Segurança", "Security company"],
    ["Tatuagem", "Tattoo shop"], ["Pet Shop", "Pet store"], ["Creche", "Daycare"], ["Autoescola", "Driving school"]];
  const twinApps = new Map<string, string>(), twinOf = (t: string, at: string) => twinApps.get(`${t}|${at}`) ?? (twinApps.set(`${t}|${at}`, appsOf(t, at)), twinApps.get(`${t}|${at}`)!);
  const named = (rows: [string, string][], names: string[], places: string[], prep: string) => rows.flatMap(([word, twin]) =>
    names.flatMap(n => places.map(at => [`${word} ${n}`, twin, at, prep] as [string, string, string, string])));
  const NAMED = [...named(FR, ["Dupont", "Tremblay et Fils"], ["New Orleans, LA", "Montréal, QC", "Paris, France"], "à"),
    ...named(PT, ["Silva", "Oliveira e Filhos"], ["Newark, NJ", "Orlando, FL", "Framingham, MA"], "em")];
  forEvery("French and Portuguese names: a firm named for its trade before a name of its own (Électricité Dupont, Assurances Tremblay et Fils, Cabinet d'avocats Dupont, Nettoyage à sec Dupont, Encanamento Silva, Advocacia Oliveira e Filhos, Contabilidade Silva, Guincho Silva, Chaveiro Silva) starts an account and plans every step as its English twin (Electrician, Insurance agency, Law firm, Dry cleaner, Plumber, Accounting firm, Towing company, Locksmith) in New Orleans, Montréal, Paris, Newark, Orlando and Framingham", NAMED, ([w, twin, at, prep]) => {
    const wrong = [!readStart(`${w} ${prep} ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      tradesOf(w).join("+") !== tradesOf(twin).join("+") && `trades ${tradesOf(w).join("+") || "none"}, its twin's ${tradesOf(twin).join("+") || "none"}`];
    const A = appsOf(w, at).split(","), B = twinOf(twin, at).split(",");
    if (A.join() !== B.join()) wrong.push(`steps +[${A.filter(x => !B.includes(x))}] -[${B.filter(x => !A.includes(x))}]`);
    return !wrong.filter(Boolean).length || `${w} ${prep} ${at}: ${wrong.filter(Boolean).join("; ")}`;
  });
  // the same words naming another thing are no firm: computer or social security, a garage door or band, a supply
  // store, software, a magazine, oil paint, cosmetic dentistry, IT repair, fibre optics, dried flowers, ready-to-wear,
  // workplace safety, paint or drinks as a brand, a boat trailer, a driving school, or a trade word alone
  const NOT_FIRMS = ["Sécurité informatique", "Sécurité Informatique Dupont", "Sécurité Sociale", "Garage Door Pros", "Garage Doors Smith",
    "Garage Sale Finds", "Garage Gym Supply", "Garage Band", "Construction Supply Co", "Construction Equipment Rentals",
    "Construction Management Software", "Construction Staffing Agency", "Construction Magazine", "Assurance qualité", "Crédit Agricole",
    "Crédit Dupont", "Peinture à l'huile", "Peinture Supplies", "Esthétique Dentaire Dupont", "Esthétique automobile", "Dépannage informatique",
    "Dépannage Informatique Dupont", "Optique Fibre Supply", "Immobilier Magazine", "Pressing Matters", "Renovation Supply Store",
    "Renovation Hardware", "Fleurs séchées", "Prêt-à-porter Dupont", "Segurança do Trabalho", "Pintura Silva", "Pinturas Comex", "Buffet Silva",
    "Bebidas Silva", "Reboque de barcos", "Ótica Fibra Supply", "Taxi Driver Training School", "Garage", "Taxi", "Voyages", "Seguros", "Limpeza",
    "Garage Bar", "Garage Gym", "Garage Kitchen", "Construction Brewing Co", "Renovation Brewery", "Taxi Studio", "Pressing Records",
    "Construction Movers", "Construction Moving", "Renovation Motorsports", "Construction Barbershop", "Voyages Tattoo", "Taxi Realty", "Construction Podcast",
    "Construction Cleaners", "Renovation Lighting"];
  forEvery("French and Portuguese names: the same words naming another thing (Sécurité informatique, Sécurité Sociale, Garage Door Pros, Garage Band, Construction Supply Co, Crédit Agricole, Peinture à l'huile, Esthétique Dentaire Dupont, Dépannage informatique, Pressing Matters, Renovation Hardware, Segurança do Trabalho, Pintura Silva, Reboque de barcos, Taxi Driver Training School, Garage Bar, Renovation Brewery, Construction Movers, Construction Barbershop), or a trade word alone, is read as no firm's twin", NOT_FIRMS,
    w => { const t = firmTwin(w); return !t || `${w}: read as its twin ${t}`; });
}

// 2026-12-10: "Idraulica Rossi", "Studio Legale Bianchi e Figli", "Elektro Müller" and "Steuerberatung Schmidt & Söhne"
// started no account: 207 of 324 Italian and 240 of 342 German such lines planned unlike their English twin. The same
// table now reads them. Enoteca (a wine bar as often), Fabbro (a smith), Installateur, Kosmetik and Reinigung (each
// two trades) stay out. German capitalizes every noun, so "Elektro Großhandel" must not read as a name.
{
  const appsOf = (w: string, at: string) => previewPlan(w, at).apps.map(a => a.official ?? a.id).sort().join(",");
  const IT: [string, string][] = [
    ["Idraulica", "Plumber"], ["Idraulico", "Plumber"], ["Impianti Elettrici", "Electrician"], ["Elettricista", "Electrician"],
    ["Impresa Edile", "Construction company"], ["Edilizia", "Construction company"], ["Costruzioni", "Construction company"],
    ["Ristrutturazioni", "Remodeling company"], ["Imbianchino", "Painting contractor"], ["Tinteggiature", "Painting contractor"],
    ["Coperture", "Roofing contractor"], ["Falegnameria", "Carpentry contractor"], ["Climatizzazione", "HVAC contractor"],
    ["Assicurazioni", "Insurance agency"], ["Agenzia Assicurativa", "Insurance agency"], ["Studio Legale", "Law firm"], ["Avvocato", "Law firm"],
    ["Studio Commercialista", "Accounting firm"], ["Commercialista", "Accounting firm"], ["Contabilità", "Accounting firm"],
    ["Parrucchiere", "Hair salon"], ["Barbiere", "Barber shop"], ["Estetica", "Beauty salon"], ["Centro Estetico", "Beauty salon"],
    ["Autofficina", "Auto repair shop"], ["Officina Meccanica", "Auto repair shop"], ["Carrozzeria", "Auto body shop"],
    ["Soccorso Stradale", "Towing company"], ["Panetteria", "Bakery"], ["Pasticceria", "Bakery"], ["Macelleria", "Butcher shop"],
    ["Pizzeria", "Pizzeria"], ["Gelateria", "Ice cream shop"], ["Farmacia", "Pharmacy"], ["Ottica", "Optician"],
    ["Impresa di Pulizie", "Cleaning company"], ["Pulizie", "Cleaning company"], ["Lavanderia", "Laundromat"], ["Tintoria", "Dry cleaner"],
    ["Giardinaggio", "Landscaping company"], ["Traslochi", "Moving company"], ["Agenzia Viaggi", "Travel agency"],
    ["Agenzia Immobiliare", "Real estate agency"], ["Immobiliare", "Real estate agency"], ["Fioraio", "Florist"], ["Gioielleria", "Jewelry store"],
    ["Ferramenta", "Hardware store"], ["Libreria", "Bookstore"], ["Vigilanza", "Security company"], ["Tatuaggi", "Tattoo parlor"],
    ["Autoscuola", "Driving school"], ["Toelettatura", "Pet grooming"]];
  const DE: [string, string][] = [
    ["Sanitär", "Plumber"], ["Elektro", "Electrician"], ["Elektrotechnik", "Electrician"], ["Bauunternehmen", "Construction company"],
    ["Bau", "Construction company"], ["Renovierung", "Remodeling company"], ["Malerbetrieb", "Painting contractor"],
    ["Malermeister", "Painting contractor"], ["Dachdeckerei", "Roofing contractor"], ["Bedachungen", "Roofing contractor"],
    ["Schreinerei", "Carpentry contractor"], ["Tischlerei", "Carpentry contractor"], ["Heizung und Sanitär", "HVAC contractor"],
    ["Klimatechnik", "HVAC contractor"], ["Versicherungen", "Insurance agency"], ["Versicherungsbüro", "Insurance agency"],
    ["Rechtsanwälte", "Law firm"], ["Anwaltskanzlei", "Law firm"], ["Kanzlei", "Law firm"], ["Steuerberatung", "Tax preparation service"],
    ["Steuerbüro", "Tax preparation service"], ["Buchhaltung", "Accounting firm"], ["Friseur", "Hair salon"], ["Friseursalon", "Hair salon"],
    ["Kosmetikstudio", "Beauty salon"], ["Nagelstudio", "Nail salon"], ["Kfz-Werkstatt", "Auto repair shop"], ["Autowerkstatt", "Auto repair shop"],
    ["Karosseriebau", "Auto body shop"], ["Abschleppdienst", "Towing company"], ["Bäckerei", "Bakery"], ["Metzgerei", "Butcher shop"],
    ["Konditorei", "Bakery"], ["Apotheke", "Pharmacy"], ["Optik", "Optician"], ["Augenoptik", "Optician"], ["Gebäudereinigung", "Cleaning company"],
    ["Wäscherei", "Laundromat"], ["Gartenbau", "Landscaping company"], ["Garten- und Landschaftsbau", "Landscaping company"],
    ["Umzüge", "Moving company"], ["Umzugsunternehmen", "Moving company"], ["Taxi", "Taxi company"], ["Reisebüro", "Travel agency"],
    ["Immobilien", "Real estate agency"], ["Blumen", "Florist"], ["Juwelier", "Jewelry store"], ["Eisenwaren", "Hardware store"],
    ["Buchhandlung", "Bookstore"], ["Schlüsseldienst", "Locksmith"], ["Sicherheitsdienst", "Security company"], ["Tattoostudio", "Tattoo parlor"],
    ["Fahrschule", "Driving school"], ["Hundesalon", "Pet grooming"]];
  const twinApps = new Map<string, string>(), twinOf = (t: string, at: string) => twinApps.get(`${t}|${at}`) ?? (twinApps.set(`${t}|${at}`, appsOf(t, at)), twinApps.get(`${t}|${at}`)!);
  const named = (rows: [string, string][], names: string[], places: string[], prep: string) => rows.flatMap(([word, twin]) =>
    names.flatMap(n => places.map(at => [`${word} ${n}`, twin, at, prep] as [string, string, string, string])));
  const NAMED = [...named(IT, ["Rossi", "Bianchi e Figli"], ["Brooklyn, NY", "Providence, RI", "Milano, Italy"], "a"),
    ...named(DE, ["Müller", "Schmidt & Söhne"], ["Milwaukee, WI", "Berlin, Germany", "München, Germany"], "in")];
  forEvery("Italian and German names: a firm named for its trade before a name of its own (Idraulica Rossi, Studio Legale Bianchi e Figli, Commercialista Rossi, Soccorso Stradale Rossi, Elektro Müller, Steuerberatung Schmidt & Söhne, Dachdeckerei Müller, Schlüsseldienst Müller) starts an account and plans every step as its English twin (Plumber, Law firm, Accounting firm, Towing company, Electrician, Tax preparation service, Roofing contractor, Locksmith) in Brooklyn, Providence, Milano, Milwaukee, Berlin and München", NAMED, ([w, twin, at, prep]) => {
    const wrong = [!readStart(`${w} ${prep} ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      tradesOf(w).join("+") !== tradesOf(twin).join("+") && `trades ${tradesOf(w).join("+") || "none"}, its twin's ${tradesOf(twin).join("+") || "none"}`];
    const A = appsOf(w, at).split(","), B = twinOf(twin, at).split(",");
    if (A.join() !== B.join()) wrong.push(`steps +[${A.filter(x => !B.includes(x))}] -[${B.filter(x => !A.includes(x))}]`);
    return !wrong.filter(Boolean).length || `${w} ${prep} ${at}: ${wrong.filter(Boolean).join("; ")}`;
  });
  // the same words naming another thing are no firm: fibre or industrial optics, a magazine, a machine or ship builder,
  // insurance cover, software, tools, a wholesaler, a store, music, e-bikes, appliances, a museum, or a trade word alone
  const NOT_FIRMS = [
    "Ottica Fibre", "Ottica Fibre Supply", "Ottica Industriale Rossi", "Immobiliare Magazine", "Costruzioni Meccaniche Rossi",
    "Costruzioni Navali Bianchi", "Costruzioni Elettriche Rossi", "Coperture Assicurative", "Coperture Assicurative Rossi", "Libreria Software",
    "Studio Legale Software", "Agenzia Viaggi Magazine", "Ferramentas Silva", "Elektro Großhandel", "Elektro Großhandel Müller",
    "Elektro Fachmarkt Müller", "Elektro Musik Festival", "Elektro Party Berlin", "Elektro Fahrrad Müller", "Elektro Geräte Müller",
    "Elektro Auto Müller", "Bau Fachmarkt", "Bau Maschinen Müller", "Bau Stoffe Müller", "Bau Museum", "Bau Verlag", "Optik Komponenten GmbH",
    "Blumen Großhandel Müller", "Blumen Versand Müller", "Immobilien Zeitung", "Immobilien Portal", "Versicherungen Vergleich", "Kanzlei Software",
    "Maler Akademie", "Taxi Museum", "Elektro", "Bau", "Kanzlei", "Pulizie", "Ottica", "Immobiliare"];
  forEvery("Italian and German names: the same words naming another thing (Ottica Fibre, Costruzioni Meccaniche Rossi, Coperture Assicurative, Elektro Großhandel Müller, Elektro Fachmarkt Müller, Elektro Musik Festival, Bau Maschinen Müller, Optik Komponenten GmbH, Immobilien Zeitung, Versicherungen Vergleich), or a trade word alone, is read as no firm's twin", NOT_FIRMS,
    w => { const t = firmTwin(w); return !t || `${w}: read as its twin ${t}`; });
}

// 2026-12-10 "Mortgage broker": a mortgage broker or lender was planned as a shop, with California's seller's permit
// and the sales tax permits of Texas, New York, Ohio, Arizona, Minnesota and Wisconsin, though it sells no goods and
// none of them taxes making or brokering a loan (Texas Pub. 96-259's 16 services; New York: "Sales of services are
// generally exempt"). It sells only a service, keeps its lender's licence step, and gets none of those permits; a line
// that also names a service Texas taxes, software or goods keeps Texas's.
{
  const LENDERS = ["Mortgage broker", "Mortgage brokers", "Mortgage brokerage", "Mortgage lender", "Mortgage lending",
    "Mortgage company", "Mortgage loan originator", "Mortgage banker", "Mortgage office", "Smith Mortgage", "Smith Mortgage LLC",
    "Garcia Home Loans", "Bay Area Mortgage Brokers", "Independent mortgage broker", "房贷经纪", "按揭公司", "Smith Lending", "Smith Loans",
    "Préstamos García", "Hipotecas López"];
  const PLACES = ["Houston, TX", "Austin, TX", "New York, NY", "Buffalo, NY", "Los Angeles, CA", "San Diego, CA", "Columbus, OH",
    "Phoenix, AZ", "Minneapolis, MN", "Milwaukee, WI"];
  const SALES_TAX = /^pv-(?:ca-cdtfa|tx-ap201|ny-dtf-17|oh-vendor(?:-state)?|az-tpt|mn-tax|wi-seller|[a-z]{2}-tax)$/;
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-10" }).apps.map(a => a.id);
  forEvery("mortgage lenders: a mortgage broker, lender or firm named for its mortgages or loans sells only a service, keeps its lender's licence step, and gets no seller's or sales tax permit in California, Texas, New York, Ohio, Arizona, Minnesota or Wisconsin",
    LENDERS.flatMap(w => PLACES.map(at => [w, at] as const)), ([w, at]) => {
      const got = ids(w, at), tax = got.filter(x => SALES_TAX.test(x)), wrong = [!servicesOnly(w) && "read as a shop", !got.includes("pv-g-trade-lending") && "no lender's licence step", tax.length && tax.join(" ")];
      return !wrong.filter(Boolean).length || `${w} in ${at}: ${wrong.filter(Boolean).join("; ")}`;
    });
  forEvery("mortgage lenders: a line that names a service Texas taxes, software or goods beside a mortgage keeps Texas's sales tax permit",
    ["Mortgage broker and insurance agency", "Mortgage software company", "Pawn shop", "Bakery to pay the mortgage"],
    w => ids(w, "Houston, TX").includes("pv-tx-ap201") || `${w}: no Texas sales tax permit`);
}

// 2026-12-11 "Trucking company": a trucking firm, a freight broker, a taxi, limousine, shuttle or charter bus company
// was planned as a shop, with no step for FMCSA's USDOT number and operating authority, a state's carrier registration
// or a city's vehicle-for-hire licence, and went on the SS-4 as Retail. Each now gets its trade's licence step and line
// 16's Transportation & warehousing; a food truck, a tow truck, a truck stop or wash, a truck driving school, trucking
// software or insurance, a water or air taxi, a taxi app or museum, a limousine dealer and a delivery driver are none.
{
  const CARRIERS = ["Trucking company", "Trucking business", "Trucking services", "Long-haul trucking", "Hotshot trucking", "Hot shot trucking business",
    "Flatbed trucking company", "Dump truck business", "Freight carrier", "Freight hauling company", "Motor carrier", "Owner-operator trucking",
    "Freight broker", "Freight brokerage", "Truck broker", "Smith Trucking", "Smith Trucking LLC", "Lone Star Freight", "Trucking LLC"];
  const FOR_HIRE = ["Taxi company", "Taxi service", "Taxicab company", "Cab company", "Limousine service", "Limo service", "Limo rental",
    "Chauffeur service", "Black car service", "Party bus company", "Airport shuttle service", "Charter bus company", "Smith Limousine", "Smith Taxi",
    "Smith Limo LLC"];
  const PLACES = ["Houston, TX", "New York, NY", "Chicago, IL", "Los Angeles, CA", "Miami, FL", "Seattle, WA"];
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-11" }).apps.map(a => a.id);
  const LINES = [...CARRIERS.map(w => [w, "motorCarrier"] as const), ...FOR_HIRE.map(w => [w, "forHire"] as const)];
  forEvery("carriers for hire: a trucking firm, freight broker, taxi, limousine, shuttle or charter bus company starts an account, gets its trade's licence step, and goes on the SS-4 as Transportation & warehousing (Trucking company, Freight broker, Smith Trucking, Taxi company, Limo service, Black car service)",
    LINES.flatMap(([w, k]) => PLACES.map(at => [w, k, at] as const)), ([w, k, at]) => {
      const s = readStart(`${w} in ${at}`), got = ids(w, at), kind = kindOf(w);
      const wrong = [!s && "no account", tradesOf(w).join("+") !== k && `trades ${tradesOf(w).join("+") || "none"}`, !got.includes(`pv-g-trade-${k}`) && "no licence step",
        kind.irs !== "Transportation & warehousing" && `SS-4 ${kind.irs}`];
      return !wrong.filter(Boolean).length || `${w} in ${at}: ${wrong.filter(Boolean).join("; ")}`;
    });
  forEvery("carriers for hire: named in Chinese, Simplified or Traditional, Spanish, Portuguese, French or German, each is its trade (货运公司, 貨運公司, 出租車公司, 豪華轎車服務, Transportes García, Fletes López, Transportes Silva, Taxi Dupont, Taxi Müller)",
    [["货运公司", "motorCarrier"], ["貨運公司", "motorCarrier"], ["卡车运输公司", "motorCarrier"], ["卡車運輸公司", "motorCarrier"], ["出租车公司", "forHire"],
      ["出租車公司", "forHire"], ["豪华轿车服务", "forHire"], ["豪華轎車服務", "forHire"], ["机场接送服务", "forHire"], ["Transportes García", "motorCarrier"],
      ["Fletes López", "motorCarrier"], ["Transporte de carga López", "motorCarrier"], ["Transportes Silva", "motorCarrier"], ["Servicio de taxis García", "forHire"],
      ["Taxi Dupont", "forHire"], ["Taxi Müller", "forHire"], ["Taxiunternehmen Schmidt", "forHire"]] as const,
    ([w, k]) => tradesOf(w).join("+") === k || `${w}: trades ${tradesOf(w).join("+") || "none"}`);
  forEvery("carriers for hire: abroad each gets a row for the country's road transport or taxi authority (Trucking company in Toronto, Taxi company in London, Limo service in Paris)",
    [["Trucking company", "motorCarrier"], ["Freight broker", "motorCarrier"], ["Taxi company", "forHire"], ["Limo service", "forHire"]].flatMap(([w, k]) =>
      ["Toronto, ON, Canada", "London, UK", "Paris, France", "Sydney, Australia"].map(at => [w, k, at] as const)),
    ([w, k, at]) => ids(w, at).includes(`pv-g-trade-${k}`) || `${w} in ${at}: no row for the trade`);
  const LOOK_ALIKES = ["Food truck", "Taco truck", "Ice cream truck", "Coffee truck business", "Truck stop", "Truck wash", "Truck repair shop",
    "Truck parts store", "Truck rental", "Used truck dealer", "Tow truck company", "Truck driving school", "Trucking school", "Trucking software",
    "Trucking insurance agency", "Trucking dispatch service", "Freight broker training", "Freight forwarding software", "Freight elevator repair",
    "Junk hauling", "Moving company", "Monster truck show", "Toy truck store", "Fire truck museum", "Taxi Museum", "Taxi app", "Taxi software",
    "Water taxi", "Water taxi service", "Air taxi", "Air taxi company", "Taxidermy shop", "Cabinet company", "Limousine dealer", "Limo tint shop",
    "Limousine insurance", "Shuttle bus manufacturer", "Space shuttle model shop", "Rideshare insurance", "Uber Eats driver", "Delivery driver",
    "Party supply store", "Napa Cab wine bar", "Car service and repair", "Bus stop cafe", "Taxi Driver Training School", "Taxi Realty", "Taxi Studio",
    "Transportes públicos", "Transportes escolares García", "Transportes", "Fletes y mudanzas García", "出租车软件", "豪华轿车经销商"];
  forEvery("carriers for hire: a food truck, tow truck, truck stop, truck driving school, trucking software or insurance, a mover, a water or air taxi, a taxi app or museum, a limousine dealer or a delivery driver is no carrier and no vehicle for hire (Food truck, Tow truck company, Water taxi, Taxi app, Uber Eats driver, Transportes públicos)",
    LOOK_ALIKES, w => { const t = tradesOf(w).filter(k => k === "motorCarrier" || k === "forHire"), got = ids(w, "Houston, TX").filter(x => /trade-(?:motorCarrier|forHire)$/.test(x));
      return !(t.length || got.length) || `${w}: ${[...t, ...got].join(", ")}`; });
}

// 2026-12-11 "Fencing company": a fencing or paving company, a garage door repairer, a handyman, a stonemason or
// bricklayer, a foundation or roof repairer and a pool, shed or ADU builder were planned as shops, with no contractor's
// licence step, and went on the SS-4 as Retail. Each now gets the contractor's step and line 16's Construction; a
// fencing club, a garage sale, a handyman app or marketplace, a pool hall, a chimney sweep and a product brand are none.
{
  const BUILDERS = ["Fencing", "Fencing company", "Fence builder", "Fence and deck company", "Paving company", "Asphalt company", "Garage door company",
    "Garage door repair", "Garage door services", "Handyman service", "Handyman business", "Handyman", "Foundation repair", "Foundation repair company",
    "Stone mason", "Stonemason", "Brick mason", "Bricklayer", "Chimney repair", "Floor refinishing", "Pool builder", "Pergola builder", "Shed builder",
    "ADU builder", "Land clearing", "Dirt work", "Tiling company", "Roof repair", "Fence repair", "Driveway repair", "Patio builder",
    "Smith Handyman Services"];
  const PLACES = ["Houston, TX", "New York, NY", "Chicago, IL", "Los Angeles, CA", "Miami, FL", "Seattle, WA"];
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-11" }).apps.map(a => a.id);
  forEvery("builders: a fencing or paving company, a garage door repairer, a handyman, a stonemason, a foundation or roof repairer and a pool, shed or ADU builder starts an account, gets the contractor's licence step, and goes on the SS-4 as Construction (Fencing company, Garage door repair, Handyman, Stonemason, ADU builder)",
    BUILDERS.flatMap(w => PLACES.map(at => [w, at] as const)), ([w, at]) => {
      const got = ids(w, at), wrong = [!readStart(`${w} in ${at}`) && "no account", tradesOf(w).join("+") !== "contractor" && `trades ${tradesOf(w).join("+") || "none"}`,
        !got.includes("pv-g-trade-contractor") && "no licence step", kindOf(w).irs !== "Construction" && `SS-4 ${kindOf(w).irs}`];
      return !wrong.filter(Boolean).length || `${w} in ${at}: ${wrong.filter(Boolean).join("; ")}`;
    });
  const LOOK_ALIKES = ["Fencing club", "Fencing academy", "Fencing school", "Fencing lessons", "Fencing equipment company", "Garage door parts store",
    "Garage sale", "Parking garage", "Garage band", "Handyman tools store", "Handyman app", "Handyman school", "Handyman magazine", "Handyman marketplace",
    "Handyman platform", "Pool hall", "Pool supply store", "Pool table repair", "Pool cleaning service", "Chimney sweep", "Smith Foundation",
    "Foundation makeup brand", "Phone repair", "Patio furniture store", "Patio restaurant", "Brick oven pizza", "Brick and mortar store",
    "Mason jar company", "Dirt bike shop", "Shed store", "Shed kits", "Roof top bar", "Rooftop bar", "Skateboard deck company", "Deck of cards company",
    "Paving stones supplier", "Asphalt plant", "Roof repair supply store", "Concrete repair products", "Concrete products company",
    "Glass blowing studio", "Garages for rent", "Garage builder kits store", "Driveway sealer store"];
  forEvery("builders: a fencing club, a garage sale, a handyman app, school or marketplace, a pool hall, a chimney sweep, a brick oven pizzeria and a concrete products maker are no contractor (Fencing club, Handyman app, Pool table repair, Concrete repair products)",
    LOOK_ALIKES, w => { const t = tradesOf(w).includes("contractor"), got = ids(w, "Houston, TX").includes("pv-g-trade-contractor");
      return !(t || got) || `${w}: ${[t && "contractor trade", got && "contractor step"].filter(Boolean).join(", ")}`; });
}

// 2026-12-10 10:40 (bug hunt): a driver's license, passport or ID number was kept out only by Odelia's instructions
await forAll("check: a driver's license, passport or ID number is refused however a form names or prints its box", r => [pick(r, ["Driver's License No.", "DL #", "Drivers Lic. Number", "OwnerDL1", "DL_No", "OwnerDriversLicense", "Driving licence number", "Operator's License No.", "Passport No.", "OwnerPassportNo", "Passport number", "Government-issued photo ID number", "State ID card number", "Alien Registration Number", "USCIS number", "Matrícula consular", "Número de pasaporte", "Licencia de conducir", "Numéro de passeport", "Permis de conduire", "Reisepassnummer", "Führerschein-Nr.", "身份证号码", "身份證號碼", "护照号码", "護照號碼", "驾驶证号", "駕照號碼", "パスポート番号", "運転免許証番号", "여권번호", "운전면허번호", "주민등록번호", "HKID", "Owner name, driver's license number, address"]), pick(r, ["D", "E", "A", "X", ""]) + digits(r, int(r, 7, 9))] as const, ([l, v]) => keptOut(l, v) || `${v} written into "${l}"`);
await forAll("check: an ID line's own date, state, choice or 'By hand' is written, and a business's own license number too", r => [pick(r, ["Driver's License No.", "Passport expiration date", "Driver's license state", "Passport issue date", "Liquor License No.", "Business License No.", "State ID", "License number", "Seller's permit", "Handle", "Download code", "HDL cholesterol", "Number of passport holders"]), pick(r, ["By hand", "Yes", "CA", `20${digits(r, 2)}-0${int(r, 1, 9)}-1${int(r, 0, 9)}`, `0${int(r, 1, 9)}/1${int(r, 0, 9)}/20${digits(r, 2)}`])] as const, ([l, v]) => !keptOut(l, v) || `${v} on "${l}" read as an ID number`);
await forAll("check: on a line that asks for an ID number with other details, the ZIP+4 and phone are not the number", r => ["Owner name, driver's license number, address, phone", `Mei Chen, by hand, ${int(r, 1, 999)} Main St, San Jose CA ${digits(r, 5)}-${digits(r, 4)}, (408) ${digits(r, 3).replace(/^[01]/, "5")}-${digits(r, 4)}`] as const, ([l, v]) => !keptOut(l, v) || `${v} read as an ID number`);

// 2026-12-10 (bug hunt): the server's last check before a filing leaves (file/logic.ts secretOn) had drifted from the
// app's guard: a bare SSN on a box labelled the agency's way, and a passport, driver's license or ID number of any
// shape, went out to the agency
await forAll("filing check: a bare SSN never leaves, however the box is named or printed", r => [pick(r, ["Soc. Sec. No.", "Soc Sec #", "SS#", "S.S.N.", "S.S. No.", "OwnerSSN1", "Owner1_SSN", "ITIN1", "SocSecNo", "Individual Taxpayer Identification No.", "Taxpayer identification number", "Número de Seguro Social", "N° de sécurité sociale", "社會安全號碼", "社安號", "社安号", "Owner \n 社會安全號碼", "Owner \n  \n ownerSSN"]), digits(r, 9).replace(/^[09]/, "5")] as const, ([l, v]) => secretOn(l, v) || `${v} on "${l}" went to the agency`);
await forAll("filing check: a passport, driver's license or ID number never leaves, whatever its shape", r => [pick(r, ["Passport number", "Passport No.", "Passport or Travel Document Number", "Driver's License No.", "Driver License Number", "Driver's License # & State", "DL #", "DLNumber", "State ID number", "National ID number", "Licencia de conducir", "Número de pasaporte", "Führerschein-Nr.", "身份证号码", "身份證號碼", "护照号码", "護照號碼", "驾照号码", "駕駛執照號碼"]), `${pick(r, ["", "D", "X", "C0", "A", "S53"])}${digits(r, int(r, 6, 12))}${pick(r, ["", " CA", " NY"])}`] as const, ([l, v]) => secretOn(l, v) || `${v} on "${l}" went to the agency`);
forEvery("filing check: a line that asks no SSN or ID number keeps its number, and a document's dates, state and class are not its number", [["Line 7c: Home state registration or file number", "802123456"], ["Cover: UBI number, if you already have one", "604123456"], ["Business license number", "BL-2024-55512"], ["Liquor license number", "47-123456"], ["Contractor's license", "CSLB 1012345"], ["HOA ASSN dues", "123456789"], ["Association Number", "123456789"], ["Session ID", "123456789"], ["Second location", "123456789"], ["FEIN", "123456789"], ["Mission Street", "123456789"], ["Handle No.", "123456789"], ["Driver's license expiration date", "2027-05-01"], ["Driver's license expires", "05/2027"], ["Passport issue date (YYYY-MM-DD)", "2019-03-14"], ["Date Passport or Travel Document Expires (mm/dd/yyyy)", "03/14/2029"], ["Driver's license state", "CA"], ["Driver's license class", "C"], ["Passport country", "China"], ["Passport", "By hand"], ["Surname, as in the passport", "Chen"], ["Does each person in this petition have a valid passport?", "Yes"]] as [string, string][], ([l, v]) => !secretOn(l, v) || `${v} on "${l}" refused`);

// 2026-12-10 (bug hunt): a form the team files by hand stays theirs in every later step: the sweep leaves a white glove,
// an agent's send or a take-over alone at any age, and a newly routed form whose site failed goes back to the specialist.
{
  const now = Date.parse("2026-12-10T15:00:00Z");
  const ages = [0, 3600e3, 25 * 3600e3, 30 * 86400e3];
  forEvery("the sweep never hands a filing the team has by hand to the owner", [...TEAM_HAS].flatMap(kind => ages.map(age => [kind, age] as const)), ([kind, age]) => {
    const f = { channel: "team", agent_state: "handoff", submit_clicked_at: null, status: "approved",
      agent_log: [{ en: "", zh: "", kind, at: new Date(now - age).toISOString() }] } as unknown as Parameters<typeof handBackDue>[0];
    const got = handBackDue(f, now);
    return got === null || `${kind} at ${age / 3600e3}h: ${got}`;
  });
  const glove = Object.entries(DEST).filter(([, d]) => d.gloveUntilOn);
  forEvery("a newly routed form whose site failed goes back to the specialist", glove.flatMap(([id, d]) => [["team", 0], ["email", 1], ["fax", 1], ["mail", 1]].map(([r, n]) => [id, d, r as string, n as number] as const)),
    ([id, d, r, n]) => rerouteToGlove(d, r, n) || `${id}: fallback ${r} with ${n} problems went to the owner`);
}

// 2026-12-11 (bug hunt): 70d38a77d read a Spanish trade word at the start of a line as the firm's trade, and on a café,
// a taquería or a bar named with one ("Techos Bar & Grill", "Viajes Café", "Seguros Tacos", "Préstamos Café", "Impuestos
// Bar") it added a contractor's, travel agency's, insurance agent's, lender's or tax preparer's licence step. And a
// Mexican eatery named for what it serves first ("Mariscos Jalisco", "Cocina Mexicana Lupita", "Fonda Doña María",
// "Carnitas Uruapan", "Pollos Asados García") started no account and got no food permit, where its twin got both.
{
  const appsOf = (w: string, at: string) => previewPlan(w, at).apps.map(a => a.official ?? a.id).sort().join(",");
  const CAFES: [string, string][] = [["Techos Bar & Grill", "Bar & Grill"], ["Viajes Café", "Café"], ["Seguros Tacos", "Tacos"],
    ["Préstamos Café", "Café"], ["Impuestos Bar", "Bar"], ["Óptica Burger", "Burger"], ["Construcciones Taquería", "Taquería"],
    ["Cercas Panadería", "Panadería"], ["Soldadura Café", "Café"], ["Electricidad Bar", "Bar"], ["Pintores Pizzería", "Pizzería"],
    ["Techos Restaurante", "Restaurante"]];
  const cafeCases = CAFES.flatMap(([w, twin]) => ["Houston, TX", "Los Angeles, CA", "Chicago, IL"].map(at => [w, twin, at] as [string, string, string]));
  forEvery("Spanish names: a café, taquería, bar or bakery named with a Spanish trade word first (Techos Bar & Grill, Viajes Café, Seguros Tacos, Préstamos Café, Impuestos Bar) reads no licensed trade and plans as the place it is in Houston, Los Angeles and Chicago", cafeCases, ([w, twin, at]) => {
    const t = tradesOf(w), A = appsOf(w, at).split(","), B = appsOf(twin, at).split(",");
    const wrong = [t.length && `trades ${t.join("+")}`, A.join() !== B.join() && `steps +[${A.filter(x => !B.includes(x))}] -[${B.filter(x => !A.includes(x))}]`].filter(Boolean);
    return !wrong.length || `${w} en ${at}: ${wrong.join("; ")}`;
  });
  const FIRMS = ["Seguros García", "Seguros para restaurantes García", "Remodelaciones Cocinas y Baños García", "Carpintería Cocinas Integrales García", "Techos García", "Viajes García", "Electricidad García"];
  forEvery("Spanish names: a firm named for its trade first keeps its trade though the line names a kitchen it builds or the restaurants it serves (Seguros para restaurantes García, Remodelaciones Cocinas y Baños García)", FIRMS,
    w => tradesOf(w).length > 0 || `${w}: no trade`);
  const EATERIES: [string, string][] = [["Mariscos Jalisco", "Seafood restaurant"], ["Mariscos El Pariente", "Seafood restaurant"], ["Cocina Mexicana Lupita", "Mexican restaurant"],
    ["Fonda Doña María", "Mexican restaurant"], ["Carnitas Uruapan", "Mexican restaurant"], ["Pollos Asados García", "Chicken restaurant"], ["Cocina García", "Restaurant"]];
  const eatCases = EATERIES.flatMap(([w, twin]) => ["Houston, TX", "Los Angeles, CA", "Chicago, IL"].map(at => [w, twin, at] as [string, string, string]));
  forEvery("Spanish names: a Mexican eatery named for what it serves first (Mariscos Jalisco, Cocina Mexicana Lupita, Fonda Doña María, Carnitas Uruapan, Pollos Asados García) starts an account and plans every step as its English twin in Houston, Los Angeles and Chicago", eatCases, ([w, twin, at]) => {
    const A = appsOf(w, at).split(","), B = appsOf(twin, at).split(",");
    const wrong = [!readStart(`${w} en ${at}`) && "no account", kindOf(w).key !== kindOf(twin).key && `kind ${kindOf(w).key}, its twin's ${kindOf(twin).key}`,
      A.join() !== B.join() && `steps +[${A.filter(x => !B.includes(x))}] -[${B.filter(x => !A.includes(x))}]`].filter(Boolean);
    return !wrong.length || `${w} en ${at}: ${wrong.join("; ")}`;
  });
  const NOT_EATERIES = ["Distribuidora de mariscos", "Mariscos congelados al mayoreo", "Cocina integral García", "Cocina y Baños García", "Cocinas Integrales López"];
  forEvery("Spanish names: a seafood wholesaler, or a kitchen a firm builds (Distribuidora de mariscos, Mariscos congelados al mayoreo, Cocina integral García, Cocina y Baños García), is no restaurant", NOT_EATERIES,
    w => kindOf(w).key !== "restaurant" || `${w}: kind restaurant`);
}

// 2026-12-11 "Gold buyer": a gold or jewelry buyer, a secondhand, consignment or antique store and a used phone dealer,
// and a scrap yard, junkyard, metal recycler or auto salvage yard, got no step for the licence or registration: "Gold
// buyer" and "Scrap yard" started no account, the rest were planned as shops. Each now gets its trade's step, a scrap
// dealer goes on the SS-4 as Wholesale-other, and a thrift, coin or bullion store, a pawnshop, a junk removal firm, a
// marine salvage firm and a scrapbook store read as before.
{
  const SECONDHAND = ["Secondhand store", "Second-hand shop", "Used goods store", "Consignment shop", "Resale shop", "Antique store",
    "Antiques dealer", "Antique mall", "Gold buyer", "We buy gold", "Cash for gold store", "Gold and silver buyer", "Jewelry buyer", "Diamond buyer",
    "Used cell phone store", "Phone buyback store", "Used electronics store", "Used laptop store", "Secondhand dealer", "Smith Antiques",
    "Bay Area Gold Buyers"];
  const SCRAP = ["Scrap metal recycler", "Scrap metal dealer", "Scrap yard", "Scrapyard", "Junkyard", "Salvage yard", "Auto salvage yard",
    "Metal recycling company", "Metal recycler", "Copper buyer", "Catalytic converter buyer", "Auto wreckers", "Auto dismantler", "Car dismantler",
    "Auto recycling", "Junk car buyer", "We buy junk cars", "Junk dealer", "Smith Iron & Metal", "Smith Scrap Metal", "Lone Star Auto Salvage",
    "Smith Junk Cars"];
  const PLACES = ["Houston, TX", "Los Angeles, CA", "Miami, FL", "New York, NY", "Chicago, IL", "Phoenix, AZ"];
  const ids = (what: string, where: string) => previewPlan(what, where, undefined, { today: "2026-12-11" }).apps.map(a => a.id);
  const LINES = [...SECONDHAND.map(w => [w, "secondhand", "Retail"] as const), ...SCRAP.map(w => [w, "scrapMetal", "Wholesale-other"] as const)];
  forEvery("used goods: a gold buyer, a secondhand, consignment or antique store and a used phone dealer, and a scrap yard, junkyard, metal recycler or auto salvage yard, starts an account, gets its trade's licence step and its SS-4 line (Gold buyer, Scrap yard, Junkyard)",
    LINES.flatMap(([w, k, irs]) => PLACES.map(at => [w, k, irs, at] as const)), ([w, k, irs, at]) => {
      const got = ids(w, at), wrong = [!readStart(`${w} in ${at}`) && "no account", tradesOf(w).join("+") !== k && `trades ${tradesOf(w).join("+") || "none"}`,
        !got.includes(`pv-g-trade-${k}`) && "no licence step", kindOf(w).irs !== irs && `SS-4 ${kindOf(w).irs}`];
      return !wrong.filter(Boolean).length || `${w} in ${at}: ${wrong.filter(Boolean).join("; ")}`;
    });
  forEvery("used goods: the same trades said in another language or another country (Compro oro, Goldankauf, 古物商, 二手店, 黃金回收店, Chatarrería, Deshuesadero, Schrotthandel, 고물상, 廢品回收站)",
    [["Compro oro in Madrid, Spain", "secondhand"], ["Goldankauf Müller in Berlin, Germany", "secondhand"], ["An- und Verkauf in Berlin, Germany", "secondhand"],
      ["Brocante Dupont in Paris, France", "secondhand"], ["Compro ouro in São Paulo, Brazil", "secondhand"], ["古物商 in Tokyo, Japan", "secondhand"],
      ["金買取 in Tokyo, Japan", "secondhand"], ["リサイクルショップ in Osaka, Japan", "secondhand"], ["중고매장 in Seoul, South Korea", "secondhand"],
      ["在东京开一家二手店", "secondhand"], ["在香港開一家黃金回收店", "secondhand"], ["Gold buyer in London, UK", "secondhand"],
      ["Chatarrería in Madrid, Spain", "scrapMetal"], ["Deshuesadero in Mexico City, Mexico", "scrapMetal"], ["Yonke in Monterrey, Mexico", "scrapMetal"],
      ["Ferrailleur in Paris, France", "scrapMetal"], ["Schrotthandel Schmidt in Berlin, Germany", "scrapMetal"], ["Autodemolizione in Milan, Italy", "scrapMetal"],
      ["Ferro-velho in São Paulo, Brazil", "scrapMetal"], ["고물상 in Seoul, South Korea", "scrapMetal"], ["在紐約開一家廢品回收站", "scrapMetal"],
      ["在洛杉矶开一家拆车厂", "scrapMetal"], ["Scrap yard in Toronto, ON", "scrapMetal"]] as const, ([line, k]) => {
      const st = readStart(line), got = st ? ids(st.what, st.where) : [];
      return (!!st && tradesOf(st.what).includes(k) && got.includes(`pv-g-trade-${k}`)) || `${line}: ${!st ? "no account" : `trades ${tradesOf(st.what).join("+") || "none"}, steps ${got.filter(x => /trade-/.test(x)).join(",") || "none"}`}`;
    });
  const LOOK_ALIKES = ["Thrift store", "Vintage clothing store", "Used furniture store", "Used book store", "Coin shop", "Coin dealer", "Bullion dealer",
    "Precious metals dealer", "Recycling center", "Pawn shop", "Gold jewelry store", "Jewelry store", "Scrapbook store", "Scrapbooking supplies",
    "Junk removal company", "Junk hauling service", "Marine salvage company", "Junkyard Dog BBQ", "Scrap metal art studio", "Antique car restoration",
    "Antique furniture restoration", "Consignment clothing store", "Kids consignment store", "Online consignment store", "Secondhand marketplace app",
    "Used car dealer", "Gold mine", "Phone repair shop", "Electronics store", "Antique appraisal service", "Metal fabrication shop", "Steel supplier",
    "Antique show organizer", "Tow company", "Auto wrecker service", "Wrecker service", "Scrap metal recycling equipment", "Paper recycling company",
    "Plastic recycling plant", "Used tire shop", "Goodwill store", "Silver Diner", "Golden Corral restaurant"];
  forEvery("used goods: a thrift, coin or bullion store, used clothing or books, a pawnshop, a junk removal or marine salvage firm, a tow truck, a scrapbook store and a BBQ named Junkyard Dog are neither trade (Thrift store, Coin shop, Junk removal company, Wrecker service)",
    LOOK_ALIKES, w => { const t = tradesOf(w).filter(k => k === "secondhand" || k === "scrapMetal"), got = ids(w, "Houston, TX").filter(x => /trade-(?:secondhand|scrapMetal)$/.test(x));
      return !(t.length || got.length) || `${w}: ${[...t, ...got].join(", ")}`; });
}

/* 2026-12-11: the walk's log lost a suite's verdict down a pipe. A stage the nightly walk or the watch reads through a
   pipe ends with exitWhenWritten (scripts/exit-when-written.mjs) or sets an exit code; none calls process.exit() after
   its last line. And the helper itself: 400,000 bytes and a verdict, read by a pipe that starts late, all arrive. */
{
  const wf = readFileSync(".github/workflows/flows-nightly.yml", "utf8");
  const stages = (wf.match(/for t in ([^;]+); do/)?.[1] ?? "").trim().split(/\s+/).filter(Boolean);
  const pkg = JSON.parse(readFileSync("package.json", "utf8")).scripts as Record<string, string>;
  const files = [...new Set([...stages.map(t => pkg[t]?.match(/scripts\/[\w./-]+\.(?:ts|mjs)/)?.[0] ?? `no script for ${t}`), "scripts/jurisdiction-sweep.ts"])];
  forEvery("walk log: every stage the nightly walk and the watch read through a pipe ends with exitWhenWritten or an exit code, never process.exit() after its last line (test:lessons, test:qa:sample, the sweep)",
    stages.length >= 9 ? files : ["the walk's list of stages wasn't read from flows-nightly.yml"], file => {
      let src: string; try { src = readFileSync(file, "utf8"); } catch { return `${file}: not read`; }
      const end = src.split("\n").filter(l => l.trim()).slice(-6).join("\n");
      return !/process\.exit\(/.test(end) || `${file} ends with process.exit(): what it printed last is lost down a pipe`;
    });
  forEvery("walk log: 400,000 bytes and a verdict printed before exitWhenWritten all arrive down a pipe that reads late, with the exit code (0, 1, 3)", [0, 1, 3], code => {
    const prog = `import { exitWhenWritten } from "./scripts/exit-when-written.mjs"; for (let i = 0; i < 4000; i++) console.log("x".repeat(99)); console.log("VERDICT"); exitWhenWritten(${code});`;
    const run = spawnSync("bash", ["-c", `set -o pipefail; node --input-type=module -e '${prog}' | (sleep 0.2; wc -c)`], { encoding: "utf8" });
    return (run.status === code && Number(run.stdout.trim()) === 400008) || `exit ${run.status}, ${run.stdout.trim()} of 400008 bytes arrived`;
  });
}

// 2026-12-11 "The Plumbers Arms": a pub, bar, café or burger place named for a trade got that trade's licence step
// ("Bricklayers Arms pub", "Handyman Burger", "Trucking Café", "Gold Buyers Bar", "Locksmith Tavern"); a trade's firm
// that serves bars, a bar's own security firm and a pharmacy with a café keep their trade.
{
  const PLACES = ["Houston, TX", "Los Angeles, CA", "New York, NY", "Chicago, IL"];
  const EATERIES = ["The Plumbers Arms", "The Plumbers Arms pub", "Bricklayers Arms pub", "Bricklayers Tavern", "The Stonemason Pub", "Stonemason Brewing",
    "Electricians Bar", "Roofers Pub", "Roofing Bar", "Locksmith Tavern", "The Locksmith Pub", "Handyman Burger", "Handyman's Pub", "Handyman Coffee",
    "The Handyman Bar", "Trucking Café", "Trucking Pizza", "Freight Lines Cafe", "Gold Buyers Bar", "Gold Buyer coffee", "Patio Builders Bar",
    "Fence Builders Café", "Shed Builders Coffee", "Garage Builders Pizza"];
  forEvery("a pub, bar, café or burger place named for a trade takes none of its licence steps (The Plumbers Arms, Handyman Burger, Trucking Café)",
    EATERIES.flatMap(w => PLACES.map(at => [w, at] as const)), ([w, at]) => {
      const got = previewPlan(w, at, undefined, { today: "2026-12-11" }).apps.map(a => a.id).filter(i => i.startsWith("pv-g-trade-"));
      return (!tradesOf(w).length && !got.length) || `${w} in ${at}: trades ${tradesOf(w).join("+")} steps ${got.join(",")}`;
    });
  forEvery("a trade's firm that names a bar or café as its client or beside its own trade keeps its trade (Plumbing for bars, Bar security, Pharmacy & café)",
    [["Plumbing for bars", "contractor"], ["Electrician for restaurants", "contractor"], ["Restaurant plumber", "contractor"], ["Bar plumbing", "contractor"],
      ["Coffee shop electrician", "contractor"], ["Bar security", "security"], ["Pub security company", "security"], ["Restaurant insurance", "insurance"],
      ["Pharmacy & café", "pharmacy"], ["Smith Trucking", "motorCarrier"], ["Taxi company", "forHire"], ["Antique store", "secondhand"], ["Handyman", "contractor"]] as const,
    ([w, k]) => tradesOf(w).includes(k) || `${w}: trades ${tradesOf(w).join("+") || "none"}`);
}

/* 2026-12-12: on a phone the first tap on a picker with a search line swapped its field for the search line and back
   inside the tap (the width was learned one render after the menu opened). Chromium 141 then pressed the label around
   the removed field, the new field took a second click, and the sheet closed as it opened. The width is known before
   the first render and read again by everything that opens the menu. The walk checks it in a browser
   (scripts/qa-walk.mjs pickFirst); this holds the three places in the source. */
{
  const src = readFileSync("src/Picker.tsx", "utf8");
  const opens = src.split("\n").filter(l => /setOpen\((?:true|o => !o)\)/.test(l)).map(l => l.trim().slice(0, 160));
  forEvery("picker: the phone's width is known before the first render (useState(narrowNow)), so the field a tap lands on is never swapped for the search line and back inside the tap",
    [src], x => /const \[phone, setPhone\] = useState\(narrowNow\)/.test(x) && /const narrowNow = \(\) => typeof window !== "undefined" && window\.innerWidth <= 640/.test(x) || "src/Picker.tsx no longer starts `phone` from the window's width");
  forEvery("picker: everything that opens the menu (a tap, a key) reads the width in the same breath as it opens",
    opens.length >= 2 ? opens : ["the picker's opening lines weren't found in src/Picker.tsx"], line => /setPhone\(narrowNow\(\)\);\s*setOpen\(/.test(line) || `"${line}" opens the menu without reading the width first`);
}

/* 2026-12-11 (bug hunt): a server's job title read in English and Simplified Chinese only, and an owner who cooks read
   by "owner" alone. Square and Toast keep job titles in the crew's own words; the RBS list and the Texas and Illinois
   food handler lists are made from them. */
{
  forEvery("roster: a server, bartender or manager titled in Traditional Chinese, Spanish, French, German, Korean, Japanese, Vietnamese or as Mgr/GM is on California's RBS list",
    ["服務員", "調酒師", "經理", "領班", "Mesero", "Mesera", "Cantinero", "Camarero", "Gerente", "Encargada", "Serveur", "Gérant", "Kellnerin", "Barkeeper", "바텐더", "매니저", "バーテンダー", "店長", "Phục vụ", "Quản lý", "Garçom", "GM", "Asst. Mgr", "Bar Mgr"],
    j => needsCredential("ca-abc-rbs", [j]) || `${j}: left off the RBS list`);
  forEvery("roster: a cook, a host, a busser, a dishwasher or a barista is never put on the RBS list",
    ["Cook", "Host", "Busser", "Dishwasher", "Barista", "Cocinero", "厨师", "廚師"], j => !needsCredential("ca-abc-rbs", [j]) || `${j}: on the RBS list`);
  forEvery("roster: an owner, driver or office worker whose title also names food work is on the Texas and Illinois food handler lists",
    ["Owner/Chef", "Chef-Owner", "Owner & Cook", "Owner, Line Cook", "老板兼厨师", "Driver / Cook", "Kitchen admin", "Dueño y cocinero"],
    j => (needsCredential("tx-food-handler", [j]) && needsCredential("il-food-handler", [j])) || `${j}: left off the food handler list`);
  forEvery("roster: an accountant, driver, security or office worker titled in Traditional Chinese or Spanish is not on a food handler list (and Payroll prep, server admin are no food work)",
    ["會計", "司機", "Contador", "Chofer", "Repartidor", "Seguridad", "Oficina", "辦公室", "Payroll prep", "IT support / server admin", "Owner", "Bookkeeper"],
    j => !needsCredential("tx-food-handler", [j]) || `${j}: on the food handler list`);
}

/* 2026-12-12 (bug hunt): Florida's food manager list (bbcd94e72) read a manager's title in English and Simplified
   Chinese only, and took an owner who manages off it by "owner" alone. Miami's crews title themselves in Spanish. */
{
  forEvery("roster: a manager titled in Spanish, Traditional Chinese, French, German, Korean, Japanese, Vietnamese, as Mgr/AGM or as owner and manager is on Florida's food manager list",
    ["Gerente", "Gerente General", "Gerente de cocina", "Encargado", "Encargada", "經理", "店長", "Gérant", "Geschäftsführer", "매니저", "점장", "マネージャー", "Quản lý", "Store Mgr", "Kitchen Mgr", "Asst. Mgr", "AGM", "Owner/Manager", "Owner & GM", "Dueño y gerente", "老闆兼經理", "Manager", "Kitchen Manager", "GM", "店长", "经理"],
    j => needsCredential("fl-food-manager", [j]) || `${j}: left off Florida's food manager list`);
  forEvery("roster: an office, marketing, payroll or social media manager, a supervisor, a server, a cook or an owner who doesn't say they manage is never on Florida's food manager list",
    ["Office Manager", "Marketing Manager", "Payroll Manager", "Social Media Manager", "Gerente de oficina", "Gerente de mercadeo", "辦公室經理", "办公室经理", "Shift Lead", "Supervisor", "Server", "Mesero", "Cook", "Owner", "Dueño"],
    j => !needsCredential("fl-food-manager", [j]) || `${j}: on Florida's food manager list`);
}

/* 2026-12-12 (bug hunt): Maricopa County's food handler row (256c3c8f5) was filed under Phoenix, not the county, so a
   restaurant in Mesa, Tempe or Scottsdale, bound by the same county code, never got it. A step a county health
   department issues is filed under that county, so every city in it gets the step. */
{
  forEvery("county steps: a step whose agency is a county health department the library knows is filed under that county, so every city in it gets the step",
    FORMS.filter(f => Object.values(COUNTIES).some(c => c.health && f.agency.en.includes(c.health.en))),
    f => { const c = Object.values(COUNTIES).find(x => x.health && f.agency.en.includes(x.health.en))!; return f.where === c.code || f.where === c.state || `${f.id}: filed under ${f.where}, not ${c.code} (${c.en})`; });
}

/* 2026-12-14 (bug hunt): a permit's name was compared by its runs of a to z (src/permitName.ts, shared since dbff2eacc by
   the store check and the dates a renewal moves on Stores). A name in Chinese, Japanese or Korean had no words and
   matched nothing; an accented word broke in two, so two different Brazilian licences read as one. */
{
  forEvery("permit names: the same permit named in Chinese, Japanese, Korean, accented Latin or full width is the same permit",
    [["食品经营许可证", "食品经营许可证: renewal"], ["食物製造廠牌照", "食物製造廠牌照"], ["飲食店営業許可", "飲食店営業許可"], ["일반음식점 영업신고증", "일반음식점 영업신고증"], ["Licença Sanitária", "Licença Sanitária"], ["ＦＯＯＤ Dealer", "food dealer permit"], ["Food dealer permit", "Food dealer license: renewal"]] as [string, string][],
    ([a, b]) => sameName(a, b) || `${a} / ${b}: not the same permit`);
  forEvery("permit names: two different permits in any script are never one",
    [["Licença Ambiental de Operação", "Licença Ambiental de Instalação"], ["食品经营许可证", "食品生产许可证"], ["酒类零售许可证", "酒类批发许可证"], ["Liquor license", "Tobacco license"], ["許可證", "许可证"]] as [string, string][],
    ([a, b]) => !sameName(a, b) || `${a} / ${b}: read as one permit`);
}

/* 2026-12-21: "Landlord phone" remembered as a fact put the landlord's number on the store and its open forms, because
   the label was read by the word "phone" alone. Every word of a label is the store's own or it isn't the store's. */
{
  const st = (id: string, name: string, address: string) => ({ id, name: { en: name, zh: name }, address, stage: "open", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: [], phone: "(718) 555-0100" });
  const ws = (stores: unknown[]) => ({ business: { en: "Lucky Leaf Tea", zh: "Lucky Leaf Tea" }, facts: [], apps: [], audit: [], approvals: [], stores }) as never;
  const fl = st("fl", "Flushing, Main St", "136-20 Roosevelt Ave, Flushing, NY 11354"), sj = st("sj", "San Jose, First St", "1 N First St, San Jose, CA 95113");
  const others = ["Landlord", "Sign contractor", "Accountant's", "Insurance broker", "Supplier", "Architect", "Inspector", "Health department", "Plumber", "Bank", "Lawyer", "Flushing landlord", "房东", "会计", "供应商"];
  forEvery("a fact's phone or hours: somebody else's number never lands on a store",
    others.flatMap(o => (/[\u3400-\u9fff]/.test(o) ? [`${o}电话`, `${o}营业时间`] : [`${o} phone`, `${o} telephone number`, `${o} business hours`]).flatMap(l => [[l, [fl]], [l, [fl, sj]]] as [string, unknown[]][])),
    ([l, stores]) => !factToStore(ws(stores), l, /hours|时间/.test(l) ? "MON 09:00-17:00" : "(718) 555-0142").what || `${l}: landed on a store or asked which`);
  forEvery("a fact's phone or hours: a label with a store's name or street reaches that store of several",
    [["Flushing phone", "fl"], ["Roosevelt Avenue phone number", "fl"], ["San José phone", "sj"], ["First Street store phone", "sj"], ["Phone for the San Jose location", "sj"]] as [string, string][],
    ([l, id]) => factToStore(ws([fl, sj]), l, "(718) 555-0142").store?.id === id || `${l}: not ${id}`);
}

/* AUTONOMY item 91 (2026-12-21): a store is also named by the borough, city or state it is in, in English or Chinese. For
   stores in many places: a place's name reaches exactly the stores there, never one elsewhere, and never when the words
   go on to somebody or something else ("Queens landlord", "Queens Blvd", "West Virginia"). */
{
  const T = (x: string) => ({ en: x, zh: x });
  const at: [string, string, string[]][] = [
    ["fl", "136-20 Roosevelt Ave, Flushing, NY 11354", ["Queens", "NYC", "New York City", "法拉盛", "皇后区", "皇后區", "紐約市"]], ["bk", "5 5th Ave, Brooklyn, NY 11215", ["Brooklyn", "NYC", "New York City", "布鲁克林", "布魯克林", "紐約市"]],
    ["mn", "88 Mott St, New York, NY 10013", ["Manhattan", "NYC", "New York City", "曼哈顿", "紐約市"]], ["bf", "1 Main St, Buffalo, NY 14201", ["Buffalo"]], ["sj", "1 N First St, San Jose, CA 95113", ["California", "加州", "圣何塞", "San Jose"]],
    ["dl", "1200 Elm St, Dallas, TX 75202", ["Texas", "德州", "达拉斯", "達拉斯"]], ["rv", "1 West St, Richmond, VA 23220", ["Richmond"]], ["tk", "2-1-1 Dogenzaka, Shibuya, Tokyo, Japan", ["Tokyo", "东京", "東京"]],
  ];
  const stores = at.map(([id, address]) => ({ id, name: T(id.toUpperCase()), address, stage: "open", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: [], phone: "+1 718-555-0100" }));
  const w = { business: T("Lucky Leaf"), facts: [], apps: [], locations: [], deadlines: [], docs: [], approvals: [], closed: [], audit: [], stores } as never as Workspace;
  const names = [...new Set(at.flatMap(x => x[2]))], zh = (n: string) => /[\u3400-\u9fff]/.test(n);
  forEvery("a store named by the place it is in: exactly the stores there", names.flatMap(n => (zh(n) ? [`${n}电话`, `${n}店電話`] : [`${n} phone`, `the ${n} store's phone number`]).map(l => [n, l] as [string, string])), ([n, l]) => {
    const got = factStores(w, l).stores.map(s => s.id).join(), want = at.filter(x => x[2].includes(n)).map(x => x[0]).join();
    return got === want || `${l}: ${got || "none"}, not ${want}`;
  });
  forEvery("a place's name that goes on to something else names no store", [...names.flatMap(n => (zh(n) ? [`${n}房东电话`, `${n}大道电话`] : [`${n} landlord phone`, `${n} Blvd phone`, `${n} County phone`, `${n} Heights phone`])), "West Virginia phone", "Virginia phone", "Kansas City phone", "Bronx phone", "New York State phone", "布朗克斯电话"],
    l => !factStores(w, l).stores.length || `${l}: ${factStores(w, l).stores.map(s => s.id)}`);
}

/* 2026-12-21: Autopilot stopped only on the line check's errors, and a premises line naming another street is a warning,
   so that filing could go alone. Whatever the premises line is called and however the address is written, Autopilot waits
   exactly when it names another place than the store's, until the owner keeps it or takes the store's. */
{
  const B2 = (x: string) => ({ en: x, zh: x }), HOME = "9750 Bellaire Blvd, Ste 2, Houston, TX 77036";
  const here = [HOME, "9750 Bellaire Boulevard, Houston, TX", "Suite 2, 9750 Bellaire Blvd, Houston 77036", "", "Houston, TX"], away = ["1200 Westheimer Rd, Houston, TX 77006", "9750 Westheimer Rd, Houston, TX 77036", "9750 Main St, Bellaire, TX 77036", "9752 Bellaire Blvd, Houston, TX 77036", "9750 Bellaire Blvd, Houston, TX 77099"];
  const make = (label: string, value: string) => {
    const app = { id: "a", name: B2("A"), agency: B2("City"), level: "city", status: "ready", official: "hou-food-dealer", fees: [], est: B2("1 week"), source: { label: "", url: "" }, checklist: [], fields: [{ id: "x", label: B2(label), value }] };
    const card = { id: "c", kind: "file", app: "a", title: B2("File"), does: [], action: B2("File") };
    return { business: B2("Tea"), facts: [], locations: [], deadlines: [], docs: [], closed: [], audit: [], approvals: [card], apps: [app], stores: [{ id: "h", name: B2("Bellaire"), address: HOME, stage: "open", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: ["a"] }] } as never as Workspace;
  };
  const waits = (w: Workspace) => autopilotCheck(w, w.approvals[0], { now: "2026-12-21T12:00:00.000Z" }).needs.some(n => /Choose which on the form/.test(n.why.en));
  const cases = ["Business address", "Premises address (street number and name, city, ZIP code)", "Line 4: Establishment address, city, ZIP and county", "Mailing address", "Principal office street address"].flatMap(l => [...here.map(v => [l, v, false]), ...away.map(v => [l, v, !/Mailing|Principal/.test(l)])] as [string, string, boolean][]);
  forEvery("a premises line that names another place: Autopilot waits, and only then", cases, ([l, v, want]) => {
    const w = make(l, v);
    if (waits(w) !== want) return `${l}: ${v}: ${want ? "went alone" : "waited"}`;
    return !want || (["use", "keep"] as const).every(c => { const r = lineAnswer(w, "a", "x", c); return r.ok && !waits(r.ws); }) || `${l}: ${v}: still waits after an answer`;
  });
}

/* 2026-12-21: a confirmed move changed the store and left its open state and federal applications on the old address, and
   dropped the new one's ZIP. After a confirmed move no open line of the store names the place it left, but for a mailing
   address, a filed license, and the local permits the move sets aside. */
{
  const OLD = "136-20 Roosevelt Ave, Flushing, NY 11354";
  const B2 = (x: string) => ({ en: x, zh: x });
  const st = { id: "fl", name: B2("Flushing"), address: OLD, stage: "open", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: ["a"] };
  const run = (level: string, status: string, label: string, zip: string) => {
    const card = { id: "ap", kind: "change", title: B2("Move"), action: B2("Confirm"), change: { op: "move_store", store: "fl", address: "1 N First St", city: "San Jose", state: "CA", ...(zip ? { zip } : {}) } };
    const w = { business: B2("Lucky Leaf Tea"), facts: [], locations: [], deadlines: [], closed: [], audit: [], approvals: [card], stores: [st], apps: [{ id: "a", name: B2("A"), level, status, fields: [{ id: "x", label: B2(label), value: OLD }], docs: [] }] };
    const y = confirmFact(w as never, card as never);
    return { line: y.apps[0].fields[0].value, store: y.stores![0].address };
  };
  const cases = ["federal", "state", "county", "city"].flatMap(l => ["draft", "needs", "todo", "waiting", "ready", "filing", "review", "approved"].flatMap(s => ["Business address", "Premises address", "Mailing address", "Registered office address"].flatMap(f => ["", "95113"].map(z => [l, s, f, z] as [string, string, string, string]))));
  forEvery("a confirmed move: every open state and federal line about the premises follows, nothing else does", cases, ([l, s, f, z]) => {
    const r = run(l, s, f, z), want = `1 N First St, San Jose, CA${z ? ` ${z}` : ""}`;
    const follows = (l === "federal" || l === "state") && ["draft", "needs", "todo", "waiting"].includes(s) && /^(Business|Premises)/.test(f);
    return (r.store === want && r.line === (follows ? want : OLD)) || `${l} ${s} ${f}: ${r.line}; store ${r.store}`;
  });
}

/* 2026-12-21: the list of what was read is cut short, so it's read again at every load. The marks of the apps already
   read were kept to the last 200, one per app and store, so a chain past that had its Square or Google read each time
   the app opened. Once read, no app is due for any number of stores, and the marks of stores that are gone go. */
{
  const store = (i: number) => ({ id: "s" + i, name: { en: "S" + i, zh: "S" + i }, address: `${i + 1} Main St, Austin, TX 78701`, stage: "open", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: [] });
  const cases = [0, 1, 2, 67, 100, 199, 200, 201, 500].flatMap(n => [1, 2, 3, 4, 5].map(k => [n, k] as const));
  forEvery("apps read for a business's locations: none is due again, at any number of stores", cases, ([n, k]) => {
    const kinds = [...PLACE_APPS].slice(0, k);
    const w = { apps: [], audit: [], facts: [], locations: [], deadlines: [], business: { en: "Tea", zh: "茶" }, stores: Array.from({ length: n }, (_, i) => store(i)), meta: { placesRead: ["square:gone"] } };
    const y = placesOnto(w as never, [], kinds, "2026-12-21T12:00:00Z").ws, due = placesDue(y, kinds);
    return (!due.length && !(y.meta?.placesRead ?? []).includes("square:gone")) || `${n} stores, ${k} apps: due again ${due.join(", ")}; ${(y.meta?.placesRead ?? []).length} marks`;
  });
}

/* 2026-12-21: a message at the foot of the screen was a pill of any height, half the phone wide, so one of several lines
   lost its first letter to the round corner. Its corner fits inside its own padding, and it may be as wide as the screen. */
{
  const css = readFileSync("src/styles.css", "utf8"), rule = /^\.toast \{([^}]*)\}/m.exec(css)?.[1] ?? "";
  const px = (re: RegExp) => Number(re.exec(rule)?.[1] ?? NaN), r = px(/border-radius: (\d+)px/), x = px(/padding: \d+px (\d+)px/), y = px(/padding: (\d+)px/);
  forEvery("a message of any number of lines: its corner never cuts its words", [1, 2, 3, 5, 9, 14], lines => {
    const rad = Math.min(r, (lines * 18 + 2 * y) / 2);
    // the first letter's corner (x, y in from the box's) is inside the quarter circle
    return (/width: max-content/.test(rule) && (x >= rad || y >= rad || Math.hypot(rad - x, rad - y) <= rad)) || `${lines} lines: a ${rad}px corner over ${x}px by ${y}px of padding`;
  });
}

/* 2026-12-24: two properties added that day read site/guides/plan/index.json, which is built and never committed. CI builds
   the guides first; the nightly walk didn't, so its test:lessons stopped on a missing file before one property ran. In
   every workflow, a job that runs a check reading a built guides file builds the guides before it. */
{
  const pkg = JSON.parse(readFileSync("package.json", "utf8")).scripts as Record<string, string>;
  const builds = /guides:build|npm run (?:-s )?guides\b|seo:all|npm run (?:-s )?seo\b/;
  const expand = (name: string, seen = new Set<string>()): string[] => { if (seen.has(name) || !pkg[name]) return []; seen.add(name); return [pkg[name], ...[...pkg[name].matchAll(/npm run (?:-s )?([\w:-]+)/g)].flatMap(m => expand(m[1], seen))]; };
  const buildsThem = (name: string) => builds.test(`npm run ${name}`) || expand(name).some(c => builds.test(c));
  // the script files a stage runs that read a file under site/guides/ without asking whether it is there
  const readers = (name: string) => buildsThem(name) ? [] : [...new Set(expand(name).flatMap(c => [...c.matchAll(/scripts\/[\w./-]+\.(?:ts|mjs)/g)].map(m => m[0])))].filter(f => {
    try { return readFileSync(f, "utf8").split("\n").some(l => /["'`]site\/guides\//.test(l) && /readFileSync|\bread\(/.test(l) && !/existsSync/.test(l)); } catch { return false; } });
  const runs: [string, string, string, string, boolean][] = [];
  for (const f of readdirSync(".github/workflows").filter(f => /\.ya?ml$/.test(f))) {
    const wf = readFileSync(`.github/workflows/${f}`, "utf8"), jobs = wf.slice(Math.max(0, wf.search(/^jobs:/m))).split(/^(?=  [\w-]+:\s*$)/m);
    for (const job of jobs) {
      const lines = job.split("\n"); let built = false;
      for (const l of lines) {
        if (/^\s*#/.test(l)) continue;
        const names = [...[...l.matchAll(/npm run (?:-s )?"?([\w:-]+)/g)].map(m => m[1]), ...(/for t in ([^;]+); do/.exec(l)?.[1].trim().split(/\s+/) ?? [])];
        for (const n of names) { if (buildsThem(n)) built = true; else for (const r of readers(n)) runs.push([f, lines[0].trim(), n, r, built]); }
        if (builds.test(l)) built = true;
      }
    }
  }
  forEvery("fresh checkout: every workflow job that runs a check reading a built guides file builds the guides before it (ci.yml, flows-nightly.yml)",
    runs.some(r => r[0] === "flows-nightly.yml") && runs.some(r => r[0] === "ci.yml") ? runs : [["", "", "", "the checks that read site/guides/ weren't found in ci.yml and flows-nightly.yml", false] as [string, string, string, string, boolean]],
    ([f, job, n, r, built]) => built || `${f}, ${job} npm run ${n}: ${r} reads site/guides/ and nothing built it first (npm run beam && npm run site:check && npm run guides:build)`);
}

/* 2026-12-30: CI went red on f54d374a0 with "57 under 68". A press scrolls the stage down smoothly to 60; the check waited
   until its top had passed 50 and read it at once, on the way. A wait that lets go when a place is passed reads a moving
   thing: a browser check waits for the thing to stand still (or for the bound it asserts), then reads it. */
{
  const passed = /waitForFunction\(\(\) => [^;{]*getBoundingClientRect\(\)\.(?:top|bottom|left|right|x|y) [<>]=? -?\d+\s*[,)]/;
  const walks = readdirSync("scripts").filter(f => /\.(?:mjs|ts)$/.test(f) && f !== "lessons-properties.ts").map(f => `scripts/${f}`);
  const was = 'await p.click("[data-sd-go]"); await p.waitForFunction(() => document.querySelector(".smd-stage").getBoundingClientRect().top > 50, null, { timeout: 12000 })';
  forEvery("a browser check reads a place at rest: no wait lets go when an edge passes a number (every script; the line as it was is found)",
    [...walks.map(f => [f, readFileSync(f, "utf8")] as [string, string]), ["the line as it was", was] as [string, string]],
    ([f, src]) => { const hit = src.split("\n").findIndex(l => passed.test(l)); return f === "the line as it was" ? hit === 0 || "the old line is no longer found by this reading" : hit < 0 || `${f}:${hit + 1} waits for an edge to pass a number, then reads on: wait for it to stand still`; });
}

/* 2026-12-24: the website handed over "San Jose", the app reads "San Jose, CA", and everyone who asked for a plan in 53 US
   cities was shown a password form. Every city the home page and the guides offer is read by the app, and the plan for
   every kind of business there holds licenses, in the words each page hands over. */
{
  type Idx = { cities: [string, string, string, string[], number[], string, string, string, string][]; kinds: [string, string, string, string, string, string][] };
  const idx = JSON.parse(readFileSync("site/guides/plan/index.json", "utf8")) as Idx;
  forEvery("handoff: every city the website offers is read by the app, and its plan has licenses in it, in both languages", idx.cities, c => {
    const at = parsePlace(c[8]);
    if (!at) return `"${c[8]}" (${c[1]}) isn't read as a place`;
    if (placeRead(c[8]) !== c[8]) return `"${c[8]}" is handed on as "${placeRead(c[8])}"`;
    // one kind of business a city, a different one each time, so every kind is planned somewhere
    const k = idx.kinds[c[4][idx.cities.indexOf(c) % c[4].length]];
    for (const [l, what] of [["en", k[4]], ["zh", k[5]]] as const) {
      const apps = firstWorkspace({ what, city: at.city, state: at.state, lang: l, brand: "", months: null, notFormed: false, legal: "", owner: "", address: "", intake: {} }).state.apps;
      if (!apps.length) return `no licenses for ${what} in ${c[8]}`;
    }
    return true;
  });
  const US = idx.cities.filter(c => c[5] === "United States").map(c => c[8]);
  forEvery("handoff: an address, a city alone or a neighborhood is a place", US.flatMap(p => [[`150 N First St, ${p}`, "", p], [`150 N First St, ${p} 95113`, "", p], ["Midtown", p, p], ["", p, p], [`Midtown, ${p.split(",")[0]}`, p, p]]), ([typed, near, want]) => {
    const a = parsePlace(placeRead(typed, near)), b = parsePlace(want);
    return (!!a && !!b && a.city === b.city && a.state === b.state) || `"${typed}" near "${near}" read as "${placeRead(typed, near)}", not ${want}`;
  });
}

/* 2026-12-24: "7 more once online filing is on" stood right above the price. A filing on an agency's site is filed today, by
   Odelia or by a specialist. Whatever the counts, the plan's line puts nothing off to a later launch, in either language. */
{
  const n = [0, 1, 2, 7], cases = n.flatMap(odelia => n.flatMap(online => n.map(rest => ({ odelia, online, permits: odelia + online + rest })))).filter(f => f.permits > 0);
  forEvery("plan: nothing on it is put off to a later launch", cases, f => {
    const x = canFileLine(f as never);
    if (!f.odelia && !f.online) return x === null || `claims something with nothing to file: ${x?.en}`;
    if (!x) return "says nothing though some are filed for them";
    if (/once|later|soon|when online|开通后|稍后|即将/i.test(x.en + x.zh)) return `put off: ${x.en} ${x.zh}`;
    return (!f.online || (/agency's own site/.test(x.en) && /specialist/.test(x.en) && /专员/.test(x.zh))) || `doesn't say who files on the agency's site: ${x.en}`;
  });
}

/* 2026-12-24: one of the first five people who asked for a plan, and one of the first 21 accounts, was typed "...@gmail.con",
   and everything we sent them bounced. Every one-letter slip of every big mail service is read as the address they meant,
   an ending that doesn't exist is never taken for one that does, and an address that reads right is never questioned. */
{
  const slips = (d: string) => { const at = d.lastIndexOf("."), n = d.slice(0, at), end = d.slice(at); return [...n].flatMap((_, i) => [n.slice(0, i) + n.slice(i + 1), n.slice(0, i) + n[i] + n.slice(i), i ? n.slice(0, i - 1) + n[i] + n[i - 1] + n.slice(i + 1) : n]).filter(x => x !== n).map(x => x + end); };
  const long = PROVIDERS.filter(d => d.length >= 9);
  forEvery("email: a letter dropped, doubled or swapped in a big mail service's name is asked about, with the right one", long.flatMap(d => slips(d).filter(x => !REAL.has(x) && !PROVIDERS.includes(x)).map(x => [x, d] as const)), ([typed, d]) => {
    const f = fixEmail(`jane@${typed}`); return (f?.to === `jane@${d}` && !f.sure) || `jane@${typed}: ${JSON.stringify(f)}, not ${d}`;
  });
  forEvery("email: an ending that doesn't exist is never sent to, on anyone's domain", [...PROVIDERS.filter(d => d.endsWith(".com")).map(d => d.slice(0, -4)), "mybrand", "hot-pot.houston"].flatMap(n => ["con", "cmo", "vom", "xom", "comm", "coom", "ocm"].map(e => [n, e] as const)), ([n, e]) => {
    const f = fixEmail(`jane@${n}.${e}`); return (f?.sure === true && f.to === `jane@${n}.com` && !okEmail(`jane@${n}.${e}`)) || `jane@${n}.${e}: ${JSON.stringify(f)}`;
  });
  const codes = [...new Set(allCountries().map(c => c.code.toLowerCase()))], own = ["com", "net", "org", "co", "io", "ai", "me", "cafe", "restaurant", "shop", "us", "gov", "edu", ...codes, ...codes.map(c => `com.${c}`), ...codes.map(c => `co.${c}`)].flatMap(e => [`lin@hotpot.${e}`, `lin@bakery-houston.${e}`]);
  forEvery("email: an address that reads right is never questioned, in any country", [...PROVIDERS.map(d => `jane@${d}`), ...[...REAL].map(d => `jane@${d}`), ...own, "a@vip.qq.com", "a@yahoo.co.jp", "a@yahoo.ca", "a@hotmail.fr", "a@outlook.jp", "jane+shop@gmail.com"], x => (fixEmail(x) === null && okEmail(x) && tidyEmail(x) === x) || `${x}: ${JSON.stringify(fixEmail(x))} ${tidyEmail(x)}`);
  forEvery("email: what a Chinese keyboard or a stray space leaves is put right, and only that", [["lin＠qq。com", "lin@qq.com"], [" lin @ qq.com ", "lin@qq.com"], ["lin@qq，com", "lin@qq.com"], ["lin@qq.com。", "lin@qq.com"], ["ｌｉｎ@qq.com", "lin@qq.com"], ["Lin.Wu@GMAIL.com", "Lin.Wu@gmail.com"], ["", ""], ["lin", "lin"]], ([a, b]) => (tidyEmail(a) === b && tidyEmail(b) === b) || `"${a}": "${tidyEmail(a)}", not "${b}"`);
}

/* 2026-12-24: "/app/?line=Los Angeles, CA" was given eight licenses for a business called Los Angeles. A place alone is where
   and not what, for every city the website offers, in both languages; a business in it is still that business. */
{
  const idx = JSON.parse(readFileSync("site/guides/plan/index.json", "utf8")) as { cities: [string, string, string, string[], number[], string, string, string, string][]; kinds: [string, string, string, string, string, string][] };
  forEvery("line: a city alone says where and not what, and a business in it still says what", idx.cities.flatMap((c, i) => { const k = idx.kinds[c[4][i % c[4].length]]; return [[c[8], ""], [c[8].split(",")[0] + ", " + c[8].split(", ").slice(1).join(", "), ""], [`${k[4]} in ${c[8]}`, "x"], [`在${c[2]}开${k[5]}`, "x"]] as const; }), ([line, want]) => {
    const w = whatSaid(line); return (want ? !!w : w === "") || `"${line}" says ${w ? `"${w}"` : "nothing"}`;
  });
  // two counties and cities whose Chinese name is another town's (奥克兰 is Oakland first) are asked for again, never misread
  forEvery("line: a store in one line is read back as the same business in the same place, or not at all", idx.cities.flatMap(c => c[4].flatMap(n => { const k = idx.kinds[n]; return [[`${k[4][0].toUpperCase()}${k[4].slice(1)} in ${c[8]}`, c[8], true], [`${zhPlace(c[8]) ?? c[8]} ${k[5]}`, c[8], false], [`在${zhPlace(c[8]) ?? c[8]}开${k[5]}`, c[8], false]] as const; })), ([line, place, must]) => {
    const a = parsePlace(place)!, b = parsePlace(readLine(line).place);
    if (!b) return !must || `"${line}" isn't read`;
    return (a.city === b.city && a.state === b.state && !!whatSaid(line)) || (!must && b.city === "Oakland") || `"${line}" is read as ${readLine(line).place}`;
  });
}

/* 2026-12-24: a picture that froze the page on a computer with no graphics card. The nightly walk's Stores flow stopped on
   it at both widths in both languages and said only "Timeout 12000ms exceeded". A flow that stops now says how long the
   page went without answering (seen: "the page didn't answer for 6.4 s on /app/stores"), so the next one names its cause. */
{
  const walk = readFileSync("scripts/qa-walk.mjs", "utf8");
  forEvery("the walk: a flow that stops says how long the page went without answering", ["entryTypes: [\"longtask\"]", "__qaFroze", "the page didn't answer for", "the page isn't answering at all"], w => walk.includes(w) || `scripts/qa-walk.mjs no longer has ${w}`);
}

// 2026-12-24: a firewall's own page stood where Hong Kong's MPF page is, answered 200, and the nightly sweep called the
// rule changed ("Quality sweep: facts to re-read", high). The re-read's reader knew that page as a wall; the sweep's didn't.
{
  const FIREWALL = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd"><html xmlns="http://www.w3.org/1999/xhtml"><head><META HTTP-EQUIV="CONTENT-TYPE" CONTENT="TEXT/HTML; CHARSET=utf-8"/><title>Error</title></head><body><H2>Error</H2><table summary="Error" border="0" bgcolor="#FEEE7A" cellpadding="0" cellspacing="0" width="400"><tr><td><table summary="Error" border="0" cellpadding="3" cellspacing="1"><tr valign="top" bgcolor="#FBFFDF" align="left"><td><STRONG>Error</STRONG></td></tr><tr valign="top" bgcolor="#FFFFFF"><td>This page can't be displayed. Contact support for additional information.<br/>The incident ID is: N/A.</td></tr></table></td></tr></table></body></html>`;
  const LONG = "The Authority reviews each scheme every year and publishes what it finds. ".repeat(300);
  const cases: [string, string, boolean][] = [
    ["the firewall's page as served", FIREWALL, true],
    ["the same page with a typographic apostrophe and an incident number", FIREWALL.replace("can't", "can\u2019t").replace("N/A", "7734002291155"), true],
    ["the same page with the apostrophe as an entity and no incident line", FIREWALL.replace("can't", "can&#39;t").replace(/<br\/>The incident ID is: N\/A\./, ""), true],
    ["a short page that says the scheme ended", "<html><body><p>The enrolment scheme has ended.</p></body></html>", false],
    ["a full page that no longer says it", `<html><body><p>${LONG}</p></body></html>`, false],
  ];
  const py = spawnSync("python3", ["-I", "-B", "-c", "import importlib.util,json,sys\nspec=importlib.util.spec_from_file_location('pr','scripts/eval/proof-read.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)\nprint(json.dumps([bool(m.walled(t)) for t in json.load(sys.stdin)]))"], { input: JSON.stringify(cases.map(c => c[1])), encoding: "utf8" });
  const got: boolean[] = py.status === 0 ? JSON.parse(py.stdout) : [];
  forEvery("sweep: a firewall's own page where an agency's page is (answered 200) is a page not read, never a changed rule, and a page that really dropped the sentence still is one", cases.map((c, i) => [...c, got[i]] as const), ([name, t, wall, is]) => {
    const proof = (checked: string) => ({ id: "hk-mpf-enrol", url: "https://www.mpfa.example.hk/employers-enrolment-for-employees", quote: "employers are required to enrol both their full-time and part-time employees", checked });
    const fresh = sweepFinding(proof("2026-12-24"), { status: 200, text: t }, "2026-12-24"), old = sweepFinding(proof("2026-10-01"), { status: 200, text: t }, "2026-12-24");
    const held = sweepFinding(proof("2026-12-24"), { status: 200, text: `<html><body><p>${LONG} Except for exempt persons, ${proof("").quote} aged 18 to 64.</p></body></html>` }, "2026-12-24");
    const ok = wall ? fresh?.kind === "unreachable" && fresh.severity === "low" && old?.kind === "unreachable" && old.severity === "medium" && is === true
      : fresh?.kind === "drift" && fresh.severity === "high";
    return (ok && held === null) || `${name}: sweep ${fresh?.kind}/${fresh?.severity} and ${old?.kind}/${old?.severity} when old, proof-read walled ${is}, ${held?.kind ?? "held"} with the sentence on it${py.status ? " (" + py.stderr.slice(0, 200) + ")" : ""}`; });
}

/* 2026-12-24: a request saved on /visas, /government, /partners or /sponsor told nobody, and the home page's said only that
   somebody hot was here: the fix of the day before had covered the page that was looked at. Every script that saves a
   request sends the team that request, whatever page it's on. */
{
  const site = readdirSync("site").filter(f => /\.js$/.test(f) && !/\.hant\.js$|^(plan|beam|run|stores-check|email-check|delaware)\.js$/.test(f)).map(f => "site/" + f), src = [...readdirSync("src/site").filter(f => /\.tsx?$/.test(f)).map(f => "src/site/" + f), "src/run/ui/Ask.tsx"];
  const saves = [...site, "scripts/guides.js", ...src].filter(f => { const t = readFileSync(f, "utf8"); return /rest\/v1\/(plan_requests|\$\{leads\.table\})/i.test(t); });
  forEvery("requests: every page that saves one tells the team the minute it's saved", saves, f => { const t = readFileSync(f, "utf8"); return (/functions\/v1\/intent/.test(t) && /\{ ?lead: /.test(t)) || `${f} saves a request and tells nobody which`; });
  forEvery("requests: and the pages that save one are the ones we know", ["at least seven"], () => saves.length >= 7 || `only ${saves.join(", ")}`);
}

/* 2026-12-25: a county was found by the city's name alone, so a store in Pasadena, Texas, was in Los Angeles County and one
   in Portland, Maine, in Multnomah: on the EIN form, on the store's own line, and in what Odelia looks up. */
{
  const TWO: [string, string, string, string[]][] = [["Pasadena", "CA", "Los Angeles County", ["TX", "MD"]], ["Portland", "OR", "Multnomah County", ["ME", "TX"]], ["Glendale", "CA", "Los Angeles County", ["AZ", "WI"]], ["Arlington", "VA", "Arlington County", ["TX", "MA"]], ["Columbus", "OH", "Franklin County", ["GA", "IN"]],
    ["Duluth", "GA", "Gwinnett County", ["MN"]], ["Quincy", "MA", "Norfolk County", ["IL", "WA"]], ["Henderson", "NV", "Clark County", ["NC", "KY"]], ["Fremont", "CA", "Alameda County", ["NE", "OH"]], ["Miami", "FL", "Miami-Dade County", ["OK"]], ["Dallas", "TX", "Dallas County", ["OR"]], ["Houston", "TX", "Harris County", ["MO"]], ["Austin", "TX", "Travis County", ["MN"]],
    ["Phoenix", "AZ", "Maricopa County", ["OR"]], ["Denver", "CO", "Denver County", ["NC"]], ["Philadelphia", "PA", "Philadelphia County", ["MS"]], ["Boston", "MA", "Suffolk County", ["GA"]], ["Sacramento", "CA", "Sacramento County", ["KY"]]];
  forEvery("counties: a city's county is its own state's, and a city of the same name in another state doesn't take it", TWO, ([c, st, county, others]) => { const own = countyOf(c, st).en; if (own !== `${county}, ${st}`) return `${c}, ${st}: ${own}`; const bad = others.filter(o => countyOf(c, o).en.includes(county)); return !bad.length || `${c}, ${bad[0]}: ${countyOf(c, bad[0]).en}`; });
  // and the same night: every store in New York City was in New York County, which is Manhattan. Its forms say the county its ZIP code is in, and nothing before there is one
  const AT: [string, string, string, string][] = [["New York", "NY", "11354", "Queens County"], ["New York City", "NY", "11220-1234", "Kings County"], ["Flushing", "NY", "11355", "Queens County"], ["Flushing", "NY", "", "Queens County"], ["Brooklyn", "NY", "11232", "Kings County"], ["new york", "NY", "10002", "New York County"], ["New York", "NY", "", ""], ["New York", "NY", "10463", ""], ["Bronx", "NY", "10467", "Bronx County"], ["Staten Island", "NY", "10314", "Richmond County"],
    ["Atlanta", "GA", "30340", "DeKalb County"], ["Atlanta", "GA", "30339", "Cobb County"], ["Atlanta", "GA", "30308", "Fulton County"], ["Atlanta", "GA", "", ""], ["Dallas", "TX", "75252", ""], ["Dallas", "TX", "75201", "Dallas County"], ["Portland", "OR", "97225", "Washington County"], ["Portland", "ME", "04101", ""], ["Los Angeles", "CA", "", "Los Angeles County"], ["Washington", "DC", "20001", "District of Columbia"], ["Nowhere", "CA", "90012", ""]];
  forEvery("counties: a city in several takes its ZIP code's, and none until it's there", AT, ([c, st, z, want]) => countyAt(c, st, z) === want || `${c}, ${st} ${z}: "${countyAt(c, st, z)}"`);
  const line6 = (address: string) => prefill([fromForm(formById("irs-ss4")!, "2026-12-25")], { what: "Milk tea shop", where: "New York, NY", address, today: "2026-12-25" }).apps[0].fields.find(f => f.id === "l6")!.value;
  forEvery("counties: and so does the EIN form of somebody who signs up", [["136-20 Roosevelt Ave, New York, NY 11354", "Queens County, NY"], ["136-20 Roosevelt Ave, Flushing, NY 11354", "Queens County, NY"], ["1 Mott St, New York, NY 10013", "New York County, NY"], ["", ""]], ([a, want]) => line6(a) === want || `"${a}": "${line6(a)}"`);
}

/* 2026-12-25: every office and every importer went on the SS-4 as "Retail": a "Tech office", one of the first twelve
   businesses the free plan offers, selling "Retail goods", a medical device importer selling "Consumer goods", and a furniture importer with a furniture
   store's NAICS code. What the line doesn't say, the owner is asked. */
{
  const ASKED = ["Tech office", "Office", "Head office", "Corporate headquarters", "Design office", "科技公司办公室", "駐美辦事處", "公司总部", "Importer", "Import business", "Import export company", "Medical device importer", "Tea importer", "Frozen seafood importer", "Auto parts importer", "Toy importer", "Furniture importer", "Teak furniture importer", "Importer of furniture", "Grocery importer", "进口商", "進口商", "家具进口商", "医疗器械进口商", "茶叶进口商"];
  forEvery("kinds: an office or an importer isn't put down as a retail store on a federal form: the owner is asked", ASKED, w => { const k = kindOf(w); return (!k.irs && !k.naics && !/retail|consumer goods/i.test(k.sells)) || `${w}: ${k.irs} ${k.sells} ${k.naics?.[0] ?? ""}`; });
  forEvery("kinds: and what names its shop, sells online, or is a trade of its own stays what it is", [["Imported wine shop", "Retail"], ["Furniture importer and showroom", "Retail"], ["Importer and online seller", "Retail"], ["进口电商", "Retail"], ["Imported cars dealership", "Retail"], ["Office supply store", "Retail"], ["Tech company", "Other: Software"], ["Dental office", "Health"], ["Law office", ""], ["Real estate office", ""], ["Warehouse", "Transportation"]] as const, ([w, want]) => { const k = kindOf(w); return (k.irs.startsWith(want) && k.key !== "unsure") || `${w}: ${k.key} ${k.irs}`; });
}

/* 2026-12-26: five agencies had revised a form we fill, the IRS its EIN form among them, and nobody knew: every night the
   sentences we quote were read again, and never the papers we write on. `npm run forms:fresh` compares those now, and has to
   have an address for each. And owners with no Social Security number were told, in twelve languages, that they could call
   the IRS for an EIN, which it takes only from a company formed abroad. */
{
  forEvery("revisions: every form we write on has the agency's own address for its PDF, so the nightly comparison can ask for it", [...new Set([...Object.keys(MAPS), "irs-ss4", "cbp-5106"])], id => { const f = formById(id); return /^https?:\/\//.test(f?.pdf ?? (/\.pdf$/i.test(f?.url ?? "") ? f!.url : "")) || `${id}: the library has no address for its PDF`; });
  const CALL = /\b(?:call|calls|calling|phone|telephone)\b|致电|电话|telefonisch|téléphone|τηλεφωνικά|telefono|teléfono|電話|전화|điện thoại|telefonicky|телефону/i, ABROAD = /formed (?:abroad|outside)|境外成立|境外公司|außerhalb der USA|hors des États-Unis|εκτός ΗΠΑ|fuori dagli Stati Uniti|fuera de Estados Unidos|米国外|미국 밖|ngoài Hoa Kỳ|mimo USA|за пределами США/i;
  const irs = formById("irs-ss4")!, strings = [...["scripts/guides-answers.mts", "scripts/guides-world.mts"].flatMap(f => [...readFileSync(f, "utf8").matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(m => m[1])).filter(t => /SS-4|\bEIN\b/.test(t)), irs.how.en, irs.how.zh, irs.takes!.en, irs.takes!.zh];
  const calls = strings.flatMap(t => t.split(/(?<=[。；])|(?<!U\.S\.)(?<=[.;·])\s+/)).filter(t => CALL.test(t));
  forEvery("revisions: nobody is told to call the IRS for an EIN but a company formed abroad, in any language", calls, t => ABROAD.test(t) || t.slice(0, 160));
  forEvery("revisions: and that's said in every one we write it in", [["guides", 24]], ([, n]) => calls.length >= n || `only ${calls.length} sentences say who may call`);
}

/* 2026-12-25: a `const list` beside a `function list` in site/start.js would have stopped the pay page's whole script. The
   scripts in site/ are served as they are written, so each is read here as a browser reads it, and not run. */
{
  const scripts = [...readdirSync("site").filter(f => /\.js$/.test(f)).map(f => "site/" + f), "scripts/guides.js"];
  const reads = (code: string) => { try { new Script(code); return true as const; } catch (e) { return (e as Error).message; } };
  forEvery("site: every script a visitor's browser reads is one it can read", scripts, f => { const r = reads(readFileSync(f, "utf8")); return r === true || `${f}: ${r}`; });
  forEvery("site: and a name used twice is caught by that", ["(() => { const list = 1; function list() {} })();"], c => reads(c) !== true || "read without a word");
}

/* 2026-12-27: the app's quiet grey stood 3.2 to 1 on its own ground, so a store's name under its license, who has it and
   "Nothing is signed, paid or submitted without you" were hard to read for anyone over forty. Read from the stylesheets. */
{
  const tokens = (file: string, open: string) => { const s = readFileSync(file, "utf8"), i = s.indexOf(open), m = new Map<string, string>(); for (const x of s.slice(i, s.indexOf("\n}", i)).matchAll(/(--[a-z0-9]+): (#[0-9A-Fa-f]{6});/g)) m.set(x[1], x[2]); return m; };
  const lum = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
  const apart = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const day = tokens("src/fine.css", ":root {"), night = tokens("src/styles.css", ':root[data-theme="dark"] {'), GROUND = ["--bg", "--side", "--card", "--card2", "--card3", "--mist"];
  const pairs = [["day", day], ["night", night]].flatMap(([t, m]) => ["--ink", "--ink2", "--ink3"].flatMap(ink => GROUND.map(g => [t, ink, g, (m as Map<string, string>).get(ink), (m as Map<string, string>).get(g)] as const)));
  forEvery("greys: every ink the app writes in stands 4.5 to 1 or better on every ground it writes on, by day and by night", pairs, ([t, ink, g, a, b]) => (!!a && !!b && apart(a, b) >= 4.5) || `${t}: ${ink} on ${g} is ${a && b ? apart(a, b).toFixed(2) : "missing"}`);
}

/* 2026-12-28: a language's lines were read from the database in pages of 1,000 with no order named, so a page could hold rows of the one before it:
   seven of the 33 languages were handed out with up to 1,400 lines missing, others each time. */
{
  const under = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? under(`${d}/${e.name}`) : /\.ts$/.test(e.name) && !/_test\.ts$/.test(e.name) ? [`${d}/${e.name}`] : []);
  const pages = (f: string, code: string) => [...code.matchAll(/\.range\(/g)].map(m => { const from = Math.max(code.lastIndexOf(";", m.index), code.lastIndexOf(".from(", m.index)); return [f, code.slice(from, m.index)] as const; }).filter(([, q]) => /\.select\(/.test(q));
  const all = under("supabase/functions").flatMap(f => pages(f, readFileSync(f, "utf8")));
  // a table whose key is several columns: each of them is either fixed or named in the order
  const WHOLE: Record<string, string[]> = { run_days: ["workspace_id", "store_id", "day", "kind"] }, whole = (q: string) => { const k = WHOLE[/\.from\("(\w+)"\)/.exec(q)?.[1] ?? ""]; return !!k && k.every(c => q.includes(`.eq("${c}"`) || q.includes(`.order("${c}"`)); };
  forEvery("pages: a list read in pages names its order, to the last row (by its id or its key)", all, ([f, q]) => /\.order\("(?:id|key)"\)\s*$/.test(q) || whole(q) || `${f}: ${q.replace(/\s+/g, " ").slice(0, 160)}`);
  forEvery("pages: and one that names none, or only a time two rows can share, is caught", ['x.from("t").select("key").eq("lang", l).range(0, 999);', 'x.from("t").select("id").order("created_at").range(0, 999);'], c => !/\.order\("(?:id|key)"\)\s*$/.test(pages("", c)[0]?.[1] ?? 'order("id")') || "let through");
}

/* 2026-12-31: src/road/ahead.ts stood beside src/road/Ahead.tsx. Git and Linux kept them apart; a bundler that looks names up without their case
   read one for the other, and a Mac's disk holds only one of the two. */
{
  const names = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean), stem = (f: string) => f.toLowerCase().replace(/\.(tsx?|mts|mjs|jsx?)$/, ""), exact = (f: string) => f.replace(/\.(tsx?|mts|mjs|jsx?)$/, "");
  const twins = (list: string[]) => { const m = new Map<string, string>(), out: string[] = []; for (const f of list) { const k = stem(f), was = m.get(k); if (was && exact(was) !== exact(f)) out.push(`${was} and ${f}`); else m.set(k, f); } return out; };
  // six pairs were here before the rule (each one a screen and the logic under it); the list may only get shorter
  const OLD = new Set(["Allowance", "FirstRun", "Ideas", "Legal", "Standing", "Stores"].map(n => `src/${n}.tsx and src/${n[0].toLowerCase()}${n.slice(1)}.ts`)), fresh = (l: string[]) => twins(l).filter(t => !OLD.has(t));
  forEvery("files: no two names in the repo are the same but for capitals", [names], l => fresh(l).length === 0 || fresh(l).slice(0, 5).join("; "));
  forEvery("files: every older pair on the list is still one", [...OLD], t => twins(names).includes(t) || "gone: take it off the list");
  forEvery("files: and two that are would be caught, with one ending or two", [["src/road/Ahead.tsx", "src/road/ahead.ts"], ["a/B.ts", "a/b.ts"]], l => twins(l).length === 1 || "let through");
}

console.log(`\nPROVED on every member of its domain: ${proved.length}\n  ` + proved.join("\n  "));
console.log(`\nSEARCHED with generated inputs (seed ${SEED}): ${searched.length}\n  ` + searched.join("\n  "));
if (broken.length) console.log(`\nBROKEN: ${broken.length}\n  ` + broken.join("\n  "));
console.log(`\ntest:lessons: ${passed} properties held, ${failed} failed, ${cases.toLocaleString("en-US")} cases, clock ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
exitWhenWritten(failed ? 1 : 0);
