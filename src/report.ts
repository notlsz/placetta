import { B, type Bi } from "./bi.ts";
import type { Application, Level, Status, Store, Workspace } from "./model.ts";
import { formById, METHOD } from "./forms/registry.ts";
import { cycleOf, nextRenewal } from "./renewal.ts";
import { runway, type RunwayItem } from "./runway.ts";
import { citiesIn } from "./geo/places.ts";
import { KNOWN_TOWNS, usLocality } from "./forms/usplace.ts";
import { TOWNS_ABROAD } from "./forms/world.ts";

/* The license report: one location's licenses and permits as the document incumbents sell, built from the workspace in
   the moment it's asked for.

   Copied, in substance, from what customers pay for today:
   - BizFilings' business license package ($149 for one city, $66 each added location, 5 to 7 business days, by email):
     "an overview of relevant state and local licenses, permits, and tax registrations", "contact information for each
     licensing authority", the applications, and "filing instructions".
   - MyCorporation's package ($149 plus state fees): "a complete list of associated fees and where you need to send them".
   - CT Corporation's CLiC: "View all licenses, including renewal and issue dates, jurisdiction fees and application
     status", and "Run Excel reports" (the spreadsheet export here).
   - Avalara License Guidance: "one clear, actionable report"; and its platform's "Share license status updates with
     external stakeholders" (the report is what an owner sends a landlord, a franchisor or a lender).
   - Harbor Compliance: copies of filings and approved licenses for each license (the proof on file).

   Their gaps, filled: theirs is a kit the owner fills in and files, days later, in English, priced per location, with
   no source for each requirement and (MyCorporation's) no renewal information. This one is ready when asked, in
   English, Chinese or both side by side, included in the store plan, every row with the agency's own page, its words
   and the day Placetta read them, how often it renews and the next date, what's still needed, and where it stands now.

   Fail closed, as the plan does: a row without a current quote from an official page says it isn't confirmed and names
   the agency to ask; a fee the agency sets is "set by the agency", never estimated. */

export type ReportLang = "en" | "zh" | "both";
const LEVELS: Level[] = ["federal", "state", "county", "city"];
export const LEVEL_WORDS: Record<Level, Bi> = { federal: B("Federal", "联邦"), state: B("State", "州"), county: B("County", "县"), city: B("City", "市") };

export const STATE_WORDS: Record<Status | "held", Bi> = {
  approved: B("Approved", "已批准"), held: B("On file", "已持有"), review: B("With the agency", "机构审核中"), filing: B("Being filed", "正在提交"),
  ready: B("Ready for your approval", "待您批准"), needs: B("Needs something from you", "需要您提供资料"), draft: B("Being prepared", "正在准备"),
  waiting: B("Waits on another permit", "等待其他许可"), todo: B("Not started", "未开始"),
};

export type ReportRow = {
  id: string;
  level: Level;
  name: Bi;
  plain?: Bi;
  agency: Bi;
  form?: Bi;
  status: Status | "held";
  fee: Bi;
  feeKnown: number;
  feeOpen: boolean;
  currency: string;
  /** how and where it's filed: the agency's channel and its address */
  how?: Bi;
  fileAt?: string;
  /** who files it */
  who: Bi;
  takes?: Bi;
  renews?: Bi;
  nextRenewal?: string;
  expires?: string;
  missing: Bi[];
  source?: { label: string; url: string; quote?: string; checked?: string };
  /** quoted: the official page's own words and the day read are on the row. linked: the agency's page, not quoted.
   *  open: no official page, or Odelia doesn't claim it (abstain): the row names who to ask. */
  proof: "quoted" | "linked" | "open";
  confirmed: boolean;
  approved?: { on?: string; confirmation?: string; doc?: string };
  critical?: boolean;
  /** not tied to one store: the company's own (an EIN, a state registration) */
  shared?: boolean;
  /** where it belongs: a store's id, the whole company, or no location yet (a city permit no store's city matches) */
  part: string;
  /** what's different for an owner based in China */
  foreign?: Bi;
};

export type ReportSection = { key: string; title: Bi; note?: Bi; rows: ReportRow[]; approved: number };

export type Report = {
  business: Bi;
  /** the report's title: the location's name, or the company's for every location */
  title: Bi;
  /** one location of several, every location of several, or a business with one location (or none) */
  view: "store" | "all" | "one";
  /** how many locations the business has */
  locations: number;
  /** whose company, above the title, when it says more than the title does */
  company?: Bi;
  scope: Bi;
  /** the rows as the paper lists them, each once: a location's levels, what's on file, the company-wide filings */
  sections: ReportSection[];
  /** every location's own count, the company-wide one and the unplaced one: these add up to the whole business */
  parts: { key: string; name: Bi; total: number; approved: number }[];
  address?: string;
  asOf: string;
  rows: ReportRow[];
  counts: { total: number; approved: number; moving: number; toDo: number };
  fees: { known: number; currency: string; open: number; mixed: boolean };
  renewals: RunwayItem[];
  unconfirmed: number;
  /** where the store's opening stands, when it has a date */
  opening?: { planned?: string; projected?: string };
};

const money = (n: number, c = "USD") => {
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency: c, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); }
  catch { return `${c} ${n}`; }
};

function feeOf(a: Application): { fee: Bi; known: number; open: boolean } {
  const known = a.fees.reduce((s, f) => s + (Number.isFinite(f.amount) ? f.amount : 0), 0), open = a.fees.some(f => f.tbd);
  const c = a.currency ?? "USD";
  if (known && open) return { fee: B(`${money(known, c)} plus what the agency sets`, `${money(known, c)}，另加机构核定的部分`), known, open };
  if (known) return { fee: B(money(known, c), money(known, c)), known, open };
  if (open) return { fee: B("Set by the agency", "由机构核定"), known, open };
  return { fee: B("No agency fee", "无机构费用"), known, open };
}

/** A row is confirmed when an official page's own words and the day they were read are on it, and Odelia claims it. */
const proofOf = (a: Application): ReportRow["proof"] => a.abstain || !a.source?.url ? "open" : a.source.quote && a.source.checked ? "quoted" : "linked";

function whoFiles(a: Application, how?: string): Bi {
  if (a.status === "approved") return B("Done", "已完成");
  if (a.specialist) return B(`Only ${a.specialist.en} may file it. Placetta prepares it and hands it over.`, `只能由${a.specialist.zh}提交。快哉准备好后转交。`);
  if (how === "insurer") return B("Your insurer issues it. Placetta asks for it.", "由保险公司出具，快哉代为索取。");
  if (how === "none") return B("Nothing to file", "无需申报");
  return B("Placetta fills and files it after your approval. You pay the agency directly.", "快哉填写并在您批准后提交，机构费用由您直接支付。");
}

function rowOf(a: Application, ws: Pick<Workspace, "deadlines" | "docs">, shared: boolean, part = ""): ReportRow {
  const off = a.official ? formById(a.official) : undefined;
  const f = feeOf(a);
  const renewDl = ws.deadlines.filter(d => d.kind === "renewal" && d.app === a.id).sort((x, y) => x.date.localeCompare(y.date))[0];
  // the next renewal: the reminder on Deadlines, else counted from the approval day by the agency's own cycle
  let next = renewDl?.date;
  const decided = a.filed?.decided?.slice(0, 10);
  if (!next && a.status === "approved" && decided && a.renews) { const c = cycleOf(a.renews); if (c) next = nextRenewal(decided, c); }
  const receipt = a.receipt ?? a.filed?.receipt;
  const doc = receipt ? ws.docs.find(d => d.id === receipt) : undefined;
  return {
    id: a.id, level: a.level, name: a.name, plain: a.plain, agency: a.agency, form: a.form ?? (off ? B(off.form, off.form) : undefined),
    status: a.status, fee: f.fee, feeKnown: f.known, feeOpen: f.open, currency: a.currency ?? "USD",
    how: off ? B(`${METHOD[off.method].en}. ${off.how.en}`, `${METHOD[off.method].zh}。${off.how.zh}`) : undefined,
    fileAt: off?.url, who: whoFiles(a, off?.method), takes: a.est, renews: a.renews ?? off?.renews, nextRenewal: next,
    missing: a.status === "approved" ? [] : [...a.checklist.filter(c => c.state === "missing").map(c => c.label), ...a.fields.filter(x => !x.value).map(x => x.label)],
    source: a.source?.url ? a.source : undefined, proof: proofOf(a), confirmed: proofOf(a) === "quoted",
    approved: a.status === "approved" ? { on: decided, confirmation: a.filed?.confirmation, doc: doc?.name } : undefined,
    critical: a.critical, shared, part, foreign: off?.foreign,
  };
}

/** A store's permits on file (an open store that came to Placetta with them): name and expiry, nothing invented. */
function heldRows(s: Store, taken: Set<string>, today: string): ReportRow[] {
  return (s.permits ?? []).filter(p => !taken.has(p.name.en.toLowerCase())).map((p, i) => ({
    // the level isn't on record for a permit the store came with: the report lists these on their own
    id: `held-${s.id}-${i}`, level: "city" as Level, name: p.name, agency: B(`On file for ${s.name.en}`, `${s.name.zh}已持有`), status: "held" as const, part: s.id,
    fee: B("", ""), feeKnown: 0, feeOpen: false, currency: "USD", who: B("Done", "已完成"), missing: [], proof: "open" as const, confirmed: false,
    // a permit dated ten years or more out is a "does not expire" placeholder
    expires: /^\d{4}-\d{2}-\d{2}$/.test(p.expires) && Date.parse(p.expires) - Date.parse(today) < 3650 * 864e5 ? p.expires : undefined,
  }));
}

export const COMPANY = "company", UNPLACED = "unplaced";
const SECTION_WORDS = {
  company: B("Company-wide", "全公司"),
  companyNote: B("Filed once for the whole company and shared by every location: not counted in a location's total.", "为整个公司办理一次，各门店共用，不计入单个门店的数量。"),
  unplaced: B("Not tied to a location", "尚未对应门店"),
  unplacedNote: B("No location's city matches these. Tell Odelia which location each one is for.", "这些许可的城市与任何门店都不符。请告诉 Odelia 各属于哪家门店。"),
  held: B("On file", "已持有"),
};

/** Where an application belongs when there are several stores: the store that lists it; else the company, for a
 *  federal or state filing; else the one store whose city its agency names (the City of Irvine's permit, the Irvine
 *  store); else no location yet. One store, or none: everything is that store's. */
/** The towns of their own whose name holds a listed city's ("South San Francisco", "Miami Beach", "North Las Vegas",
 *  南旧金山, "North Vancouver"), longest first: each is its own place, never the city it holds (LESSONS 2026-12-09, "the
 *  license report put the City of South San Francisco's permit in no store"). */
let TOWNS_HOLDING: { n: string; key: string }[] | undefined;
const townsHolding = () => TOWNS_HOLDING ??= [
  ...KNOWN_TOWNS.flatMap(t => t.names.map(n => ({ n, key: `${t.en}|${t.state}` }))),
  ...TOWNS_ABROAD.flatMap(t => t.names.map(n => ({ n, key: `${t.en}|${t.country}` }))),
].map(x => ({ n: x.n.toLowerCase().normalize("NFKC"), key: x.key }))
  .filter(x => citiesIn(x.n).length && !citiesIn(x.n).some(c => c.toLowerCase() === x.n)).sort((a, b) => b.n.length - a.n.length);
const latinWord = (t: string, at: number, len: number) => !/\p{L}/u.test(t[at - 1] ?? " ") && !/\p{L}/u.test(t[at + len] ?? " ");
/** The places a text names: the towns above first, each read out so the city inside its name isn't read too, then the
 *  gazetteer's cities. */
export function placesIn(text: string): string[] {
  let t = (text || "").toLowerCase().normalize("NFKC");
  const out: string[] = [];
  for (const { n, key } of townsHolding()) {
    let at = t.indexOf(n);
    while (at >= 0 && !(/[\u0080-\uffff]/.test(n) && !/[a-z]/.test(n) || latinWord(t, at, n.length))) at = t.indexOf(n, at + 1);
    if (at < 0) continue;
    if (!out.includes(key)) out.push(key);
    t = t.slice(0, at) + " ".repeat(n.length) + t.slice(at + n.length);
  }
  return [...out, ...citiesIn(t)];
}

export function partOf(a: Application, stores: Store[]): string {
  if (stores.length <= 1) return stores[0]?.id ?? COMPANY;
  const listed = stores.find(s => s.apps?.includes(a.id));
  if (listed) return listed.id;
  if (a.level === "federal" || a.level === "state") return COMPANY;
  const cities = placesIn(`${a.agency.en} ${a.name.en}`);
  // a store is where its address's town is, not its street ("2250 Las Vegas Blvd N, North Las Vegas", "2140 Dallas Pkwy, Plano")
  const at = stores.filter(s => placesIn(`${usLocality(s.address ?? "")} ${s.name.en}`).some(c => cities.includes(c)));
  return at.length === 1 ? at[0].id : UNPLACED;
}

/** The company's name for the paper: its one legal entity, else what the workspace is called. */
const companyName = (ws: Workspace): Bi => {
  const e = ws.entities?.length === 1 ? ws.entities[0].name : ws.meta?.entity;
  return e ? B(e, e) : ws.business;
};

const count = (rows: ReportRow[]) => ({
  total: rows.length,
  approved: rows.filter(r => r.status === "approved" || r.status === "held").length,
  moving: rows.filter(r => r.status === "review" || r.status === "filing" || r.status === "ready").length,
});
const byLevel = (rows: ReportRow[]) => rows.slice().sort((x, y) => Number(x.status === "held") - Number(y.status === "held") || LEVELS.indexOf(x.level) - LEVELS.indexOf(y.level) || Number(!!y.critical) - Number(!!x.critical) || x.name.en.localeCompare(y.name.en));
const sectionOf = (key: string, title: Bi, rows: ReportRow[], note?: Bi): ReportSection => ({ key, title, rows, approved: count(rows).approved, ...(note ? { note } : {}) });

/** The report for one store or for the whole business. A store's own licenses are its count; the company-wide ones are
 *  listed after them, once, and counted on their own; a permit no store's city matches is in no store's report. So
 *  every location's count, the company-wide one and the unplaced one add up to the whole business's. */
export function buildReport(ws: Workspace, today: string, o: { store?: string } = {}): Report {
  const stores = ws.stores ?? [];
  const store = o.store ? stores.find(s => s.id === o.store) : undefined;
  const many = stores.length > 1;
  const all = ws.apps.map(a => { const part = partOf(a, stores); return rowOf(a, ws, many && part === COMPANY, part); });
  const taken = new Set(all.map(r => r.name.en.toLowerCase()));
  for (const s of stores) all.push(...heldRows(s, taken, today));
  const sorted = byLevel(all);
  // a store's report: its own, then the company's; the whole business: everything
  const own = store ? sorted.filter(r => r.part === store.id || (!many && r.part === COMPANY)) : sorted;
  const company = store && many ? sorted.filter(r => r.part === COMPANY) : [];
  const counted = own;
  const rows = [...own, ...company];

  const levels = (rs: ReportRow[]) => LEVELS.map(l => sectionOf(l, LEVEL_WORDS[l], rs.filter(r => r.level === l && r.status !== "held"))).filter(x => x.rows.length);
  const held = (rs: ReportRow[]) => { const h = rs.filter(r => r.status === "held"); return h.length ? [sectionOf("held", SECTION_WORDS.held, h)] : []; };
  let sections: ReportSection[];
  if (store || !many) sections = [...levels(own), ...held(own), ...(company.length ? [sectionOf(COMPANY, SECTION_WORDS.company, company, SECTION_WORDS.companyNote)] : [])];
  else sections = [
    ...stores.map(s => sectionOf(s.id, s.name, sorted.filter(r => r.part === s.id))).filter(x => x.rows.length),
    ...[[COMPANY, SECTION_WORDS.company, SECTION_WORDS.companyNote], [UNPLACED, SECTION_WORDS.unplaced, SECTION_WORDS.unplacedNote]]
      .map(([k, t, n]) => sectionOf(k as string, t as Bi, sorted.filter(r => r.part === k), n as Bi)).filter(x => x.rows.length),
  ];
  const parts = many ? [
    ...stores.map(s => ({ key: s.id, name: s.name, ...count(sorted.filter(r => r.part === s.id)) })),
    { key: COMPANY, name: SECTION_WORDS.company, ...count(sorted.filter(r => r.part === COMPANY)) },
    { key: UNPLACED, name: SECTION_WORDS.unplaced, ...count(sorted.filter(r => r.part === UNPLACED)) },
  ].filter(x => x.total).map(({ key, name, total, approved }) => ({ key, name, total, approved })) : [];

  const c = count(counted);
  const currencies = new Set(counted.filter(r => r.feeKnown).map(r => r.currency));
  const currency = currencies.size === 1 ? [...currencies][0] : "USD";
  const unpaid = counted.filter(r => r.status !== "approved" && r.status !== "held");
  const co = companyName(ws);
  const title = store ? store.name : co;
  return {
    business: co,
    title,
    view: store && many ? "store" : many ? "all" : "one",
    locations: stores.length,
    ...(store && co.en !== title.en ? { company: co } : {}),
    scope: store ? store.name : many ? B(`All ${stores.length} location${stores.length === 1 ? "" : "s"}`, `全部 ${stores.length} 家门店`) : B("The whole business", "整个企业"),
    sections, parts,
    address: store?.address,
    asOf: today,
    rows,
    counts: { total: c.total, approved: c.approved, moving: c.moving, toDo: c.total - c.approved - c.moving },
    fees: { known: unpaid.filter(r => r.currency === currency).reduce((s, r) => s + r.feeKnown, 0), currency, open: unpaid.filter(r => r.feeOpen).length, mixed: currencies.size > 1 },
    renewals: runway(ws, today, { store: store?.id }),
    unconfirmed: counted.filter(r => r.proof === "open" && r.status !== "held" && r.status !== "approved").length,
    opening: store && store.stage === "opening" ? { planned: store.plannedOpen, projected: store.projectedOpen } : undefined,
  };
}

/** Words in the report's language: one, or English with Chinese after it. */
export const say = (x: Bi | undefined, lang: ReportLang, sep = " / ") => !x ? "" : lang === "both" ? (x.en === x.zh || !x.zh ? x.en : `${x.en}${sep}${x.zh}`) : x[lang] || x.en;

const q = (s: string) => /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;

/** Every row as a spreadsheet (CT Corporation's "Excel reports"), with a byte-order mark so Excel reads Chinese. */
export function reportCsv(r: Report, lang: ReportLang): string {
  const h = (en: string, zh: string) => say(B(en, zh), lang);
  const head = [h("Level", "层级"), h("License or permit", "执照或许可"), h("Agency", "机构"), h("Form", "表格"), h("Status", "状态"), h("Agency fee", "机构费用"),
    h("How it's filed", "办理方式"), h("Where it's filed", "办理地址"), h("Usually takes", "通常需要"), h("Renews", "续期"), h("Next renewal", "下次续期"),
    h("Expires", "到期"), h("Approved on", "批准日期"), h("Confirmation", "确认号"), h("Still needed", "仍需提供"), h("Official page", "官方页面"),
    h("The agency's words", "机构原文"), h("Read on", "核对日期"), h("Confirmed on an official page", "已在官方页面核实")];
  const lines = r.rows.map(x => [x.status === "held" ? h("On file", "已持有") : say(LEVEL_WORDS[x.level], lang), say(x.name, lang), say(x.agency, lang), say(x.form, lang), say(STATE_WORDS[x.status], lang), say(x.fee, lang),
    say(x.how, lang), x.fileAt ?? "", say(x.takes, lang), say(x.renews, lang), x.nextRenewal ?? "", x.expires ?? "", x.approved?.on ?? "", x.approved?.confirmation ?? "",
    x.missing.map(m => say(m, lang)).join("; "), x.source?.url ?? "", x.source?.quote ?? "", x.source?.checked ?? "", x.proof === "quoted" ? h("Yes, quoted", "是，有原文") : x.proof === "linked" ? h("Linked, not quoted", "有链接，无原文") : h("No", "否")]);
  return "﻿" + [head, ...lines].map(l => l.map(q).join(",")).join("\r\n");
}

/** The status in two or three words, so it fits its column on one line, and its color: done, moving, waiting on the
 *  owner, or not started. */
export const STATUS_SHORT: Record<Status | "held", Bi> = {
  approved: B("Approved", "已批准"), held: B("On file", "已持有"), review: B("With the agency", "机构审核中"), filing: B("Being filed", "正在提交"),
  ready: B("Ready to approve", "待您批准"), needs: B("Needs you", "需要您"), draft: B("In progress", "准备中"), waiting: B("Waiting", "等待中"), todo: B("Not started", "未开始"),
};
export type Tone = "ok" | "mv" | "need" | "td";
export const toneOf = (s: Status | "held"): Tone => s === "approved" || s === "held" ? "ok" : s === "review" || s === "filing" || s === "ready" ? "mv" : s === "needs" ? "need" : "td";

/** The report as a workbook (src/xlsx.ts): a summary, every license with every field, and the renewals. Amounts are
 *  numbers, dates are dates, and each official page is a link. */
export function reportSheets(r: Report, lang: ReportLang): import("./xlsx").Sheet[] {
  const h = (en: string, zh: string) => say(B(en, zh), lang);
  const day = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}/.test(d) ? { v: d.slice(0, 10), kind: "date" as const } : d ?? "");
  const feeNote = (x: ReportRow) => x.feeOpen ? (x.feeKnown ? h("Plus what the agency sets", "另加机构核定的部分") : h("Set by the agency", "由机构核定")) : x.status === "held" ? "" : x.feeKnown ? "" : h("No agency fee", "无机构费用");
  // where each row belongs, when there are several locations: the location, the company, or none yet
  const where = (x: ReportRow) => { const p = r.parts.find(q => q.key === x.part); return p ? say(p.name, lang) : ""; };
  const many = r.parts.length > 0;
  const licenses: import("./xlsx").Sheet = {
    name: h("Licenses", "执照与许可"),
    cols: [...(many ? [[h("Location", "门店"), 30]] : []), [h("Level", "层级"), 11], [h("License or permit", "执照或许可"), 38], [h("Agency", "机构"), 36], [h("Form", "表格"), 24], [h("Status", "状态"), 22], [h("Agency fee", "机构费用"), 13],
      [h("Fee note", "费用说明"), 24], [h("Who files it", "由谁办理"), 40], [h("How it's filed", "办理方式"), 40], [h("Where it's filed", "办理地址"), 34], [h("Usually takes", "通常需要"), 18], [h("Renews", "续期"), 22],
      [h("Next renewal", "下次续期"), 14], [h("Expires", "到期"), 14], [h("Approved on", "批准日期"), 14], [h("Confirmation", "确认号"), 18], [h("Still needed", "仍需提供"), 44], [h("Official page", "官方页面"), 34],
      [h("The agency's words", "机构原文"), 60], [h("Read on", "核对日期"), 14], [h("Confirmed on an official page", "已在官方页面核实"), 22]].map(([title, width]) => ({ title: title as string, width: width as number })),
    rows: r.rows.map(x => [...(many ? [where(x)] : []), x.status === "held" ? h("On file", "已持有") : say(LEVEL_WORDS[x.level], lang), { v: say(x.name, lang), kind: "bold" as const }, say(x.agency, lang), say(x.form, lang), say(STATE_WORDS[x.status], lang),
      x.feeKnown ? { v: x.feeKnown, kind: "money" as const } : "", feeNote(x), say(x.who, lang), say(x.how, lang), x.fileAt ? { v: x.fileAt, link: x.fileAt } : "", say(x.takes, lang), say(x.renews, lang),
      day(x.nextRenewal), day(x.expires), day(x.approved?.on), x.approved?.confirmation ?? "", x.missing.map(m => say(m, lang)).join("; "), x.source?.url ? { v: x.source.url, link: x.source.url } : "",
      x.source?.quote ?? "", day(x.source?.checked), x.proof === "quoted" ? h("Yes, quoted", "是，有原文") : x.proof === "linked" ? h("Linked, not quoted", "有链接，无原文") : h("No", "否")]),
  };
  const renewals: import("./xlsx").Sheet = {
    name: h("Renewals", "续期"),
    cols: [[h("Date", "日期"), 14], [h("Days from today", "距今天数"), 14], [h("License or certificate", "执照或证书"), 38], [h("Who holds it", "持有人"), 28], [h("Agency", "机构"), 36], [h("What happens next", "下一步"), 60]]
      .map(([title, width]) => ({ title: title as string, width: width as number })),
    rows: r.renewals.map(x => [day(x.date), x.days, { v: say(x.name, lang), kind: "bold" as const }, say(x.holder, lang), say(x.agency, lang), say(x.next, lang)]),
  };
  const money = (n: number) => ({ v: n, kind: "money" as const });
  const summary: import("./xlsx").Sheet = {
    name: h("Summary", "概要"), plain: true, cols: [{ title: "", width: 34 }, { title: "", width: 46 }],
    rows: [[{ v: say(r.title, lang), kind: "bold" }], ...(r.company ? [[say(r.company, lang)]] : []), [h("License and permit report", "执照与许可报告")], [],
      [h("Location", "门店"), say(r.scope, lang)], ...(r.address ? [[h("Address", "地址"), r.address]] : []), [h("As of", "截至"), day(r.asOf)], [],
      [h("Licenses and permits", "执照与许可"), r.counts.total], [h("Approved or on file", "已批准或已持有"), r.counts.approved], [h("With the agency or ready to file", "已提交或待提交"), r.counts.moving], [h("To do", "待办"), r.counts.toDo], [],
      ...(r.view === "all" ? [...r.parts.map(q => [say(q.name, lang), q.total]), []] : []),
      [h(`Agency fees still to pay (${r.fees.currency})`, `待缴机构费用（${r.fees.currency}）`), money(r.fees.known)], [h("Fees the agency sets", "由机构核定的费用项"), r.fees.open], [h("Renewals in the next 90 days", "未来 90 天的续期"), r.renewals.length],
      [h("Not confirmed on an official page", "尚未在官方页面核实"), r.unconfirmed], [],
      [{ v: h("Placetta isn't a law firm and this isn't legal advice. Requirements come from each agency's published rules, as read on the dates shown.", "快哉不是律师事务所，本报告不构成法律意见。各项要求来自机构公开发布的规定，以所示日期核对为准。"), kind: "wrap" }]],
  };
  return [summary, licenses, renewals];
}

/* Words the screen (src/LicenseReport.tsx) and the PDF (src/reportPdf.ts) both show. */

export function reportDay(iso: string | undefined, lang: ReportLang): string {
  if (!iso) return "";
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  const en = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const zh = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  return lang === "zh" ? zh : lang === "both" ? `${en} / ${zh}` : en;
}

/** The report's words, shared with the screen: the summary sentence about money and renewals. */
/** The four numbers the report leads with, each drawn the same size, on screen and in the PDF. */
export function reportFigures(r: Report): { value: string; label: Bi; tone?: Tone }[] {
  return [
    { value: String(r.counts.approved), label: B("Approved", "已批准"), tone: "ok" },
    { value: String(r.counts.moving), label: B("Filed", "已提交"), tone: "mv" },
    { value: String(r.counts.toDo), label: B("To do", "待办"), tone: "td" },
    { value: money(r.fees.known, r.fees.currency), label: B("Agency fees to pay", "待缴机构费用") },
  ];
}
/** What those four numbers don't say, in a sentence or two: the fees an agency hasn't set yet, and what renews. */
export function reportLede(r: Report): Bi[] {
  const out: Bi[] = [];
  const co = r.sections.find(x => x.key === COMPANY);
  // a location's report: the company's filings are listed after its own and counted on their own
  if (r.view === "store" && co) out.push(B(`Plus ${co.rows.length} company-wide filing${co.rows.length === 1 ? "" : "s"} shared by every location, ${co.approved} approved.`, `另有 ${co.rows.length} 项全公司共用的申报，已批准 ${co.approved} 项。`));
  // every location: where the total comes from is the parts list beside these sentences (reportParts)
  if (r.fees.open) out.push(B(`${r.fees.open} more fee${r.fees.open === 1 ? " is" : "s are"} set by the agency and ${r.fees.open === 1 ? "isn't" : "aren't"} in that total.`, `另有 ${r.fees.open} 项费用由机构核定，未计入上述金额。`));
  out.push(r.renewals.length ? B(`${r.renewals.length} renew${r.renewals.length === 1 ? "s" : ""} in the next 90 days.`, `未来 90 天有 ${r.renewals.length} 项续期。`) : B("Nothing renews in the next 90 days.", "未来 90 天没有续期。"));
  return out;
}
/** Every location's line, then the company's and the unplaced one, each "approved of total": the whole business's
 *  count, taken apart so it can be checked against each location's own report. Only for every location of several. */
export function reportParts(r: Report): { key: string; name: Bi; count: Bi }[] {
  if (r.view !== "all" || r.parts.length < 2) return [];
  return r.parts.map(p => ({ key: p.key, name: p.name, count: B(`${p.approved} of ${p.total} approved`, `${p.total} 项中已批准 ${p.approved} 项`) }));
}

export const REPORT_NOTES: Bi[] = [
  B("Each license links the agency's own page. A quoted line is the agency's words, with the day Placetta read them. The spreadsheet has every field.", "每项执照都附机构官方页面链接。引用的文字为机构原文，并注明快哉核对的日期。表格版包含全部字段。"),
  B("Placetta isn't a law firm and this isn't legal advice: requirements come from each agency's published rules, as read on the dates shown. Agency fees are the amounts the agency publishes and are paid to the agency. Nothing is filed, paid or sent without your approval.",
    "快哉不是律师事务所，本报告不构成法律意见：各项要求来自机构公开发布的规定，以所示日期核对为准。机构费用以机构公布的金额为准，由您直接支付给机构。未经您批准，不会提交、付款或发送任何内容。"),
];

/** The file name: the business, the scope and the day. */
export function reportName(r: Report, ext: "csv" | "pdf" | "xlsx"): string {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return [slug(r.business.en) || "business", slug(r.scope.en), "licenses", r.asOf].filter(Boolean).join("-") + "." + ext;
}
