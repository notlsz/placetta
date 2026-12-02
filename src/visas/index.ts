/* Work visas for employees: which routes a country offers, from src/visas/routes.ts, and Odelia's answer in words.
   Fail closed, like the forms library: a route is named only while its own sentence has been seen on its source page
   within the proof window, a country with no route here is "not verified yet", and nothing is said from memory. */
import { B, type Bi } from "../bi";
import { COUNTRIES, worldPlaces } from "../forms/world";
import { proofCurrent } from "../plan/ask";
import type { Cite } from "../sources";
import { ADVISER_RULES, VISAS, type VisaProof, type VisaRoute } from "./routes";

/** Countries the forms library doesn't name (it has no filings there yet) but a visa route here covers. */
const MORE_COUNTRIES: { code: string; en: string; zh: string; names: RegExp }[] = [
  { code: "BG", en: "Bulgaria", zh: "保加利亚", names: /\bbulgaria\b|保加利亚/i }, { code: "HR", en: "Croatia", zh: "克罗地亚", names: /\bcroatia\b|克罗地亚/i },
  { code: "CY", en: "Cyprus", zh: "塞浦路斯", names: /\bcyprus\b|塞浦路斯/i }, { code: "EE", en: "Estonia", zh: "爱沙尼亚", names: /\bestonia\b|爱沙尼亚/i },
  { code: "LV", en: "Latvia", zh: "拉脱维亚", names: /\blatvia\b|拉脱维亚/i }, { code: "LT", en: "Lithuania", zh: "立陶宛", names: /\blithuania\b|立陶宛/i },
  { code: "LU", en: "Luxembourg", zh: "卢森堡", names: /\bluxembourg\b|卢森堡/i }, { code: "MT", en: "Malta", zh: "马耳他", names: /\bmalta\b|马耳他/i },
  { code: "RO", en: "Romania", zh: "罗马尼亚", names: /\bromania\b|罗马尼亚/i }, { code: "SK", en: "Slovakia", zh: "斯洛伐克", names: /\bslovakia\b|斯洛伐克/i },
  { code: "SI", en: "Slovenia", zh: "斯洛文尼亚", names: /\bslovenia\b|斯洛文尼亚/i },
];
const US_NAMES = /\b(u\.?s\.?a?\.?|united states|america|stateside)\b|美国/i;
export const visaCountryName = (code: string): Bi => {
  if (code === "US") return B("the United States", "美国");
  const c = COUNTRIES.find(x => x.code === code) ?? MORE_COUNTRIES.find(x => x.code === code);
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
  if (p.country) return p.country.code;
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

export type VisaFact = { says: Bi; source: string; quote: string; seen: string };
export type VisaOption = { route: VisaRoute; seen: string; facts: VisaFact[]; fee?: VisaRoute["fee"]; takes?: VisaRoute["takes"] };
const current = (p: VisaProof, today: string) => proofCurrent(p, today);

/** The verified routes for someone who will work in `to` (an ISO code). A route open only to other nationalities is
 *  left out when the nationality is known. National routes first, then the EU-wide one. */
export function visaRoutes(o: { to: string; from?: string; today: string }): VisaOption[] {
  const out: VisaOption[] = [];
  for (const v of VISAS) {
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
/** Every country with at least one route in the library (whether or not its sentence is current today). */
export const VISA_COUNTRIES: string[] = [...new Set(VISAS.flatMap(v => v.countries ?? [v.country]))].sort();

/** A question about bringing someone in to work: a visa, a work permit, sponsorship, or a route by name. */
export const asksVisa = (q: string) => /\b(visas?|work permits?|work authori[sz]ation|sponsor(ship|ing)?|sponsor licen[cs]e|h-?1b|l-?1[ab]?|o-?1|e-?2|tn (visa|status)|blue card|employment pass|skilled worker|work visa|immigration)\b|签证|工作许可|工签|工作准证|就业准证|蓝卡|担保/i.test(q);

const money = (n: number, cur: string) => { try { return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n); } catch { return `${cur} ${n}`; } };
const TAIL = B("I can prepare the documents and track each step, and nothing is filed until you approve it. This is what the official sources say, not legal advice.",
  "我可以准备材料并跟进每一步，未经您批准不会提交任何申请。以上内容来自官方来源，不构成法律意见。");

export type VisaAnswer = { country: string; from?: string; covered: boolean; text: Bi; texts: Bi[]; sources: Cite[]; routes: string[] };
/** Odelia's answer to a work visa question, from the library alone. home: where the business is, used when the
 *  question names no country. covered false: the country has no verified route, and the text says so. */
export function visaAnswer(q: string, o: { home?: string; today?: string } = {}): VisaAnswer | null {
  const today = o.today ?? new Date().toISOString().slice(0, 10);
  const nat = nationalityIn(q);
  const to = countryOf(nat.rest) ?? (o.home ? countryOf(o.home) : undefined);
  if (!to) return null;
  const name = visaCountryName(to), opts = visaRoutes({ to, from: nat.code, today });
  if (!opts.length) {
    const text = B(`I haven't verified ${name.en}'s work visa routes at the government's own source yet, so I won't state one from memory. I can research the official pages for you now.`,
      `我尚未在${name.zh}政府的官方来源核实其工作签证途径，因此不会凭记忆作答。我可以现在为您查阅官方页面。`);
    return { country: to, from: nat.code, covered: false, text, texts: [text], sources: [], routes: [] };
  }
  const n = opts.length;
  const lead = B(`For an employee who will work in ${name.en}, ${n === 1 ? "this is the work visa route" : `these are the ${n} work visa routes`} I have verified at the government's own source.`,
    `员工赴${name.zh}工作，以下是我已在政府官方来源核实的 ${n} 条工作签证途径。`);
  const para = (x: VisaOption): Bi => {
    const v = x.route, fee = x.fee ? B(` Government fee: ${money(x.fee.amount, x.fee.currency)}.${x.fee.note ? " " + x.fee.note.en : ""}`, `政府规费：${money(x.fee.amount, x.fee.currency)}。${x.fee.note?.zh ?? ""}`) : B("", "");
    return B(`${v.short}: ${v.who.en} ${v.employer.en}${fee.en}${x.takes ? " " + x.takes.text.en : ""}${v.only ? " " + v.only.text.en : ""}`,
      `${v.name.zh}：${v.who.zh}${v.employer.zh}${fee.zh}${x.takes?.text.zh ?? ""}${v.only?.text.zh ?? ""}`);
  };
  const adv = adviserRule(to, today);
  const texts = [lead, ...opts.map(para), ...(adv ? [adv.text] : []), TAIL];
  const sources: Cite[] = [...opts.map(x => ({ title: `${x.route.short}: ${x.route.agency.en}`, url: x.route.url, quote: x.route.proof.quote, read: x.seen })),
    ...(adv ? [{ title: "Who may give immigration advice", url: adv.url, quote: adv.proof.quote, read: current(adv.proof, today) }] : [])];
  return { country: to, from: nat.code, covered: true, text: { en: texts.map(t => t.en).join("\n\n"), zh: texts.map(t => t.zh).join("\n\n") }, texts, sources, routes: opts.map(x => x.route.id) };
}
