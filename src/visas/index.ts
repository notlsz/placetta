/* Work visas for employees: which routes a country offers, from src/visas/routes.ts, and Odelia's answer in words.
   Fail closed, like the forms library: a route is named only while its own sentence has been seen on its source page
   within the proof window, a country with no route here is "not verified yet", and nothing is said from memory. */
import { B, type Bi } from "../bi";
import { COUNTRIES, worldPlaces } from "../forms/world";
import { proofCurrent } from "../plan/ask";
import type { Cite } from "../sources";
import { ADVISER_RULES, VISAS, type VisaProof, type VisaRoute } from "./routes";
import { anyCountry } from "../geo/allCountries";

/** Countries the forms library doesn't name (it has no filings there yet) but a visa route here covers. */
const MORE_COUNTRIES: { code: string; en: string; zh: string; names: RegExp }[] = [
  { code: "BG", en: "Bulgaria", zh: "保加利亚", names: /\bbulgaria\b|保加利亚/i }, { code: "HR", en: "Croatia", zh: "克罗地亚", names: /\bcroatia\b|克罗地亚/i },
  { code: "CY", en: "Cyprus", zh: "塞浦路斯", names: /\bcyprus\b|塞浦路斯/i }, { code: "EE", en: "Estonia", zh: "爱沙尼亚", names: /\bestonia\b|爱沙尼亚/i },
  { code: "LV", en: "Latvia", zh: "拉脱维亚", names: /\blatvia\b|拉脱维亚/i }, { code: "LT", en: "Lithuania", zh: "立陶宛", names: /\blithuania\b|立陶宛/i },
  { code: "LU", en: "Luxembourg", zh: "卢森堡", names: /\bluxembourg\b|卢森堡/i }, { code: "MT", en: "Malta", zh: "马耳他", names: /\bmalta\b|马耳他/i },
  { code: "RO", en: "Romania", zh: "罗马尼亚", names: /\bromania\b|罗马尼亚/i }, { code: "SK", en: "Slovakia", zh: "斯洛伐克", names: /\bslovakia\b|斯洛伐克/i },
  { code: "SI", en: "Slovenia", zh: "斯洛文尼亚", names: /\bslovenia\b|斯洛文尼亚/i },
  { code: "IN", en: "India", zh: "印度", names: /\bindia\b|印度(?!尼西亚)/i },
];
const US_NAMES = /\b(u\.?s\.?a?\.?|united states|america|stateside)\b|美国/i;
export const visaCountryName = (code: string): Bi => {
  if (code === "US") return B("the United States", "美国");
  const c = COUNTRIES.find(x => x.code === code) ?? MORE_COUNTRIES.find(x => x.code === code) ?? anyCountry(code);
  if (!c) return B(code, code);
  return B(/^(United Kingdom|Netherlands|Philippines|United Arab Emirates)$/.test(c.en) ? `the ${c.en}` : c.en, c.zh);
};

/** The country a place is in: a country's name, one of the library's cities, or a US address. */
export function countryOf(place: string): string | undefined {
  const t = (place ?? "").trim();
  if (!t) return undefined;
  const extra = MORE_COUNTRIES.find(c => c.names.test(t));
  if (extra) return extra.code;
  const p = worldPlaces(t);
  // Macau is MAC in the forms registry (MO is Missouri there); a visa is asked about by its ISO code
  if (p.country) return p.country.code === "MAC" ? "MO" : p.country.code;
  if (p.city) return p.city.country;
  if (US_NAMES.test(t) || p.codes.length) return "US";   // a US state's name or postal code is a US place
  return undefined;
}

/** A nationality as people write it: "Chinese", "from China", "中国籍". */
const DEMONYMS: [RegExp, string][] = [
  [/\bchinese\b|中国(籍|公民|人|员工)/i, "CN"], [/\bindian\b|印度(籍|公民|人)/i, "IN"], [/\bcanadian\b|加拿大(籍|公民|人)/i, "CA"], [/\bmexican\b|墨西哥(籍|公民|人)/i, "MX"],
  [/\baustralian\b|澳大利亚(籍|公民|人)|澳洲(籍|公民|人)/i, "AU"], [/\bbritish\b|英国(籍|公民|人)/i, "GB"], [/\bjapanese\b|日本(籍|公民|人)/i, "JP"], [/\bkorean\b|韩国(籍|公民|人)/i, "KR"],
  [/\bsingaporean\b|新加坡(籍|公民|人)/i, "SG"], [/\bgerman\b|德国(籍|公民|人)/i, "DE"], [/\bfrench\b|法国(籍|公民|人)/i, "FR"], [/\bamerican\b|美国(籍|公民|人)/i, "US"],
  [/\bbrazilian\b|巴西(籍|公民|人)/i, "BR"], [/\bfilipin[oa]\b|菲律宾(籍|公民|人)/i, "PH"], [/\bvietnamese\b|越南(籍|公民|人)/i, "VN"], [/\bmalaysian\b|马来西亚(籍|公民|人)/i, "MY"],
];
/** The nationality a question names, and the question with those words taken out (what's left names where they'll work). */
export function nationalityIn(text: string): { code?: string; rest: string } {
  for (const [re, code] of DEMONYMS) if (re.test(text)) return { code, rest: text.replace(re, " ") };
  const m = /\b(?:from|citizens? of|nationals? of|passport from)\s+([A-Za-z][A-Za-z .'-]{2,30}?)(?=\s+(?:to|who|and|for|in|at|working|work)\b|[,.?!]|$)/i.exec(text) ?? /来自([一-鿿]{2,6}?)(?:的|，|,|$)/.exec(text);
  if (m) { const code = countryOf(m[1]); if (code) return { code, rest: text.replace(m[0], " ") }; }
  return { rest: text };
}

/** work: bringing someone in to work. visit: a short trip (meetings, a trade show, tourism). */
export type Purpose = "work" | "visit";
/** A question about a short trip, not about working there. */
export const purposeOf = (q: string): Purpose => /\b(travel(l?ing)?|trips?|visit(s|ing|ors?)?|tourists?|tourism|business (trip|visit|meetings?|travel)|conferences?|trade (show|fair)s?|short stay|schengen|b-?1|b-?2)\b|出差|旅行|旅游|访问|探亲|参展|考察|商务签|旅游签/i.test(q)
  && !/\b(work permits?|work visas?|hire|hiring|employ(ee|ment)?|sponsor\w*|relocat\w*|transfer\w*)\b|工作签|工作许可|聘用|雇用|派驻|调动/i.test(q) ? "visit" : "work";
export type VisaFact = { says: Bi; source: string; quote: string; seen: string };
export type VisaOption = { route: VisaRoute; seen: string; facts: VisaFact[]; fee?: VisaRoute["fee"]; takes?: VisaRoute["takes"] };
const current = (p: VisaProof, today: string) => proofCurrent(p, today);

/** The verified routes for someone who will work in `to` (an ISO code). A route open only to other nationalities is
 *  left out when the nationality is known. National routes first, then the EU-wide one. */
export function visaRoutes(o: { to: string; from?: string; today: string; purpose?: Purpose }): VisaOption[] {
  const out: VisaOption[] = [], visit = o.purpose === "visit";
  for (const v of VISAS) {
    if ((v.kind === "visit") !== visit) continue;
    if (v.country !== o.to && !v.countries?.includes(o.to)) continue;
    if (v.only && o.from && !v.only.nationals.includes(o.from)) continue;
    const seen = current(v.proof, o.today);
    if (!seen) continue;                                            // its own sentence isn't current: say nothing of it
    const facts = (v.more ?? []).flatMap(m => { const d = current(m.proof, o.today); return d ? [{ says: m.text, source: m.proof.read, quote: m.proof.quote, seen: d }] : []; });
    out.push({ route: v, seen, facts, fee: v.fee && current(v.fee.proof, o.today) ? v.fee : undefined, takes: v.takes && current(v.takes.proof, o.today) ? v.takes : undefined });
  }
  return out.sort((a, b) => Number(!!a.route.countries) - Number(!!b.route.countries));
}
/** Who may advise on immigration for pay there, when the country restricts it and the rule's sentence is current. */
export const adviserRule = (country: string, today: string) => { const a = ADVISER_RULES.find(x => x.country === country); return a && current(a.proof, today) ? a : undefined; };
/** Who handles a work visa in a country (the founder, 2026-12-01: "licensed immigration partner for those, maybe a law
 *  firm"). partner: the country's law restricts who may advise on immigration for pay (a sourced rule in ADVISER_RULES),
 *  so a licensed immigration firm advises and files, and Odelia prepares the packet for it. prepare: Odelia prepares
 *  and tracks, and the employer or the worker files after approving. No firm is named until one is signed. */
export const IMMIGRATION_PARTNER = "[Placetta's licensed immigration partner: the team introduces one; no firm named yet]";
export type Handling = { by: "partner" | "prepare"; text: Bi };
export function handling(country: string, today: string): Handling {
  const name = visaCountryName(country);
  return adviserRule(country, today)
    ? { by: "partner", text: B(`So in ${name.en} a licensed immigration firm advises and files, and I prepare the packet for it. No firm is named yet: our team introduces one.`, `因此在${name.zh}，由持牌移民机构提供咨询并递交申请，我负责为其准备材料。目前尚未指定合作机构，将由我们的团队为您引荐。`) }
    : { by: "prepare", text: B("I prepare the documents and track each step; the employer or the worker files once you approve.", "我负责准备材料并跟进每一步；经您批准后，由雇主或员工本人递交。") };
}
/** A country whose routes Placetta hasn't verified: the case as a job all the same, so it isn't left at "not covered".
 *  Its first steps are the reading itself, on the government's own pages, and nothing is stated before it is read. The
 *  library holds 48 countries' work routes; a person can be hired in any of the rest too (docs/WORLD.md). */
export function researchCase(to: string, purpose: Purpose): { steps: string[]; done: string[]; handled_by: "prepare"; rules: string[] } {
  const name = visaCountryName(to).en, visit = purpose === "visit";
  return {
    steps: [
      `Find ${name}'s own immigration authority (its ministry or department for immigration, interior, labour or foreign affairs) and open its official page for ${visit ? "visitor or business visas" : "work visas and work permits"}. A government site only: not a law firm's, an agent's or a visa service's page`,
      visit ? "Read which visitor route fits the trip and the traveller's nationality, and whether that passport needs a visa at all; copy the sentence that says so, with the page's address and today's date"
        : "Read which work route fits the job and the employee's nationality, and what the employer must do first (a sponsor licence, a labour market test, a quota); copy the sentence that says so, with the page's address and today's date",
      "Read on the same site who may apply and file (the employer, the worker, or only a licensed adviser or lawyer), the government fee and the stated processing time; quote each or say the page doesn't state it",
      "Tell the person what the pages say, each point with its sentence and link, and what they don't say; state nothing the pages don't",
      "Save what was read with skill_save (kind license, place: the country, name starting \"Visa\", each source with its sentence) so the next case starts from it",
      "Collect the documents the page lists from the company and the employee; passport and ID numbers are written by the person, never typed into chat",
      visit ? "Put the application up for the person's approval; the traveller files it" : "Put the application up for the person's approval; the employer or the worker files it, or a licensed adviser where the page says only one may",
      "Record the receipt, then the decision, and put the permit's or visa's end date on Deadlines",
    ],
    done: ["The route is quoted from the government's own page, with its address and the day it was read", "Who may file is quoted, or said to be unstated", "Every document on the page's list is on file", "The person approved the application", "The decision and the end date are recorded"],
    handled_by: "prepare",
    rules: ["Nothing about this country's visas is stated from memory: a route, a fee, a quota or a time is said only with the sentence read today", "If the government's site can't be read (a wall, no page in a language you can quote), say so and stop: never fall back on another site", "You are not a lawyer; when the choice turns on the person's own case, say so"],
  };
}

/** The steps of one employee's case on a route, for a job's plan: only what the route's own source supports, plus
 *  the approval and the handoff. */
export function caseSteps(x: VisaOption, to: string, today: string): { steps: string[]; done: string[]; handled_by: Handling["by"]; partner?: string } {
  const v = x.route, h = handling(to, today);
  const steps = [`Confirm the route fits: ${v.who.en}`, `Employer's part: ${v.employer.en}`, ...x.facts.map(f => `Check: ${f.says.en}`),
    `Collect the documents the source lists (${v.url}) from the company and the employee; passport and ID numbers are written by the person, never typed into chat`,
    ...(h.by === "partner" ? ["Send the packet to the licensed immigration partner for advice and filing (after the person approves the handoff)"] : ["Put the application up for the person's approval; the employer or the worker files it"]),
    "Record the receipt, then the decision, and put the permit's end date on Deadlines"];
  return { steps, done: ["The route is confirmed against its source", "Every document on the source's list is on file", h.by === "partner" ? "The partner has the packet" : "The person approved the application", "The decision and the end date are recorded"], handled_by: h.by, ...(h.by === "partner" ? { partner: IMMIGRATION_PARTNER } : {}) };
}

/** Every country with at least one work route in the library (whether or not its sentence is current today). */
export const VISA_COUNTRIES: string[] = [...new Set(VISAS.filter(v => v.kind !== "visit").flatMap(v => v.countries ?? [v.country]))].sort();
/** Every country with a short-visit route in the library. */
export const VISIT_COUNTRIES: string[] = [...new Set(VISAS.filter(v => v.kind === "visit").flatMap(v => v.countries ?? [v.country]))].sort();

/** A question about bringing someone in to work: a visa, a work permit, sponsorship, or a route by name. */
export const asksVisa = (q: string) => /\b(visas?|visitor (status|permits?)|work permits?|work authori[sz]ation|sponsor(ship|ing)?|sponsor licen[cs]e|h-?1b|l-?1[ab]?|o-?1|e-?2|tn (visa|status)|blue card|employment pass|skilled worker|work visa|immigration)\b|签证|工作许可|工签|工作准证|就业准证|蓝卡|担保/i.test(q);

const money = (n: number, cur: string) => { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n); } catch { return `${cur} ${n}`; } };
const TAIL_VISIT = B("A visitor route does not allow working there, and whether a given passport needs the visa at all depends on the nationality: the source's own list decides. This is what the official sources say, not legal advice.",
  "访客途径不允许在当地工作；某一护照是否需要签证取决于国籍，以官方来源的名单为准。以上内容来自官方来源，不构成法律意见。");
const TAIL_PARTNER = B("Nothing goes to the partner or the agency until you approve it. This is what the official sources say, not legal advice.", "未经您批准，不会向合作机构或主管部门递交任何材料。以上内容来自官方来源，不构成法律意见。");
const TAIL = B("I can prepare the documents and track each step, and nothing is filed until you approve it. This is what the official sources say, not legal advice.",
  "我可以准备材料并跟进每一步，未经您批准不会提交任何申请。以上内容来自官方来源，不构成法律意见。");

export type VisaAnswer = { country: string; from?: string; purpose: Purpose; covered: boolean; text: Bi; texts: Bi[]; sources: Cite[]; routes: string[] };
/** Odelia's answer to a work visa question, from the library alone. home: where the business is, used when the
 *  question names no country. covered false: the country has no verified route, and the text says so. */
export function visaAnswer(q: string, o: { home?: string; today?: string } = {}): VisaAnswer | null {
  const today = o.today ?? new Date().toISOString().slice(0, 10);
  const nat = nationalityIn(q);
  const to = countryOf(nat.rest) ?? (o.home ? countryOf(o.home) : undefined);
  if (!to) return null;
  const purpose = purposeOf(q), visit = purpose === "visit";
  const name = visaCountryName(to), opts = visaRoutes({ to, from: nat.code, today, purpose });
  if (!opts.length) {
    const text = visit
      ? B(`${name.en}'s visitor visa isn't in Placetta's verified library yet, so I won't state one from memory. I can take it as a job: I read ${name.en}'s own immigration pages, quote what they say about the visa, who may apply, the fee and the time, then prepare the application for your approval.`, `${name.zh}的访客签证尚未收入快哉已核实的资料库，因此我不会凭记忆作答。我可以把它作为一项任务来办：查阅${name.zh}移民主管部门的官方页面，逐条引用其关于签证、申请人、费用和时间的原文，再准备申请材料供您批准。`)
      : B(`${name.en}'s work visa routes aren't in Placetta's verified library yet, so I won't state one from memory. I can take it as a job: I read ${name.en}'s own immigration pages, quote what they say about the route, who may file, the fee and the time, then prepare the application for your approval.`, `${name.zh}的工作签证途径尚未收入快哉已核实的资料库，因此我不会凭记忆作答。我可以把它作为一项任务来办：查阅${name.zh}移民主管部门的官方页面，逐条引用其关于途径、递交人、费用和时间的原文，再准备申请材料供您批准。`);
    return { country: to, from: nat.code, purpose, covered: false, text, texts: [text], sources: [], routes: [] };
  }
  const n = opts.length;
  const lead = visit
    ? B(`For a short visit to ${name.en} (meetings, a trade show, travel), ${n === 1 ? "this is the visitor route" : `these are the ${n} visitor routes`} I have verified at the government's own source.`, `短期访问${name.zh}（会议、展会、旅行），以下是我已在政府官方来源核实的 ${n} 条访客途径。`)
    : B(`For an employee who will work in ${name.en}, ${n === 1 ? "this is the work visa route" : `these are the ${n} work visa routes`} I have verified at the government's own source.`, `员工赴${name.zh}工作，以下是我已在政府官方来源核实的 ${n} 条工作签证途径。`);
  const para = (x: VisaOption): Bi => {
    const v = x.route, fee = x.fee ? B(` Government fee: ${money(x.fee.amount, x.fee.currency)}.${x.fee.note ? " " + x.fee.note.en : ""}`, `政府规费：${money(x.fee.amount, x.fee.currency)}。${x.fee.note?.zh ?? ""}`) : B("", "");
    return B(`${v.short}: ${v.who.en} ${v.employer.en}${fee.en}${x.takes ? " " + x.takes.text.en : ""}${v.only ? " " + v.only.text.en : ""}`,
      `${v.name.zh}：${v.who.zh}${v.employer.zh}${fee.zh}${x.takes?.text.zh ?? ""}${v.only?.text.zh ?? ""}`);
  };
  const adv = visit ? undefined : adviserRule(to, today);
  const texts = [lead, ...opts.map(para), ...(adv ? [B(`${adv.text.en} ${handling(to, today).text.en}`, `${adv.text.zh}${handling(to, today).text.zh}`)] : []), visit ? TAIL_VISIT : adv ? TAIL_PARTNER : TAIL];
  const sources: Cite[] = [...opts.map(x => ({ title: `${x.route.short}: ${x.route.agency.en}`, url: x.route.url, quote: x.route.proof.quote, read: x.seen })),
    ...(adv ? [{ title: "Who may give immigration advice", url: adv.url, quote: adv.proof.quote, read: current(adv.proof, today) }] : [])];
  return { country: to, from: nat.code, purpose, covered: true, text: { en: texts.map(t => t.en).join("\n\n"), zh: texts.map(t => t.zh).join("\n\n") }, texts, sources, routes: opts.map(x => x.route.id) };
}
