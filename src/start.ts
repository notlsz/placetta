/* Start something without a conversation (founder, 2026-12-03: "nobody wants to talk to another chatgpt people are
   using you because you act"). The four things on Home (renew, a new license, a visa, a trademark) each begin with a
   pick, not a chat: the person chooses, and the application is there, on the agency's own document, with every line the
   business's records already answer filled in and only the rest left to give.

   No model is called. The same rules as Odelia's own prepare_application (src/live.ts): the form's lines come from the
   library, a value comes only from a fact on record (with where it came from), nothing is guessed without being marked
   to confirm, and an identity number (a Social Security number, an A-Number, a passport number) is never typed: the
   person writes it on the signed copy. Pure: each start returns the new workspace and the application to open. */
import { B, same, type Bi } from "./bi";
import { fmtDay } from "./time";
import { addApp, audit, calledByLine, isBlank, uid } from "./core";
import { formById, type OfficialForm } from "./forms/registry";
import { I129_BY_HAND, I129_ID } from "./forms/visa";
import { VISA_PORTAL_OF } from "./forms/visaPortals";
import { domainOf } from "./agentCore";
import type { Application, CheckItem, Field, Status, Workspace } from "./model";
import { carryForward, renewalName } from "./renewCarry";
import { runway, type RunwayItem } from "./runway";
import { VISA_COUNTRIES, VISIT_COUNTRIES, countryOf, handling, visaCountryName, visaRoutes, visitNeed, type Purpose, type VisaOption, type VisitNeed } from "./visas";
import { visaFree } from "./visas/sell";
import { FROM_SIGNUP, parseAddress, prefill, type Signup } from "./plan/prefill";
import { personName } from "./personName";
import { proofCurrent } from "./plan/ask";
import { WORLD_COUNTRIES } from "./visas/countries";

export type Started = { ws: Workspace; app: string; filled: number; open: number; documents: number };

const HAND = "By hand";
const FROM_FACTS: Bi = B("From your business facts", "来自您的企业资料");
const FROM_PICK: Bi = B("From what you picked", "来自您的选择");
const FROM_SIGNER: Bi = B("You write it on the signed copy", "您在签字件上手写");
const NOT_APPLICABLE = "N/A";

const fact = (w: Workspace, re: RegExp) => w.facts.find(f => re.test(f.label.en) && !isBlank(f.value.en) && !/^•|•/.test(f.value.en));
const label = (o: OfficialForm["fields"][number]): Bi => (o.line ? B(`${o.line}: ${o.label.en}`, `${o.line.replace(/^Part (\d+), /, "第 $1 部分，")}：${o.label.zh}`) : o.label);
const freshId = (w: Workspace, base: string) => { const used = new Set(w.apps.map(a => a.id)); let n = 1, id = `${base}-${n}`; while (used.has(id)) id = `${base}-${++n}`; return id; };
const statusOf = (fields: Field[], checklist: CheckItem[]): Status => (checklist.some(c => c.state === "missing") ? "needs" : fields.some(f => isBlank(f.value)) ? "draft" : "ready");
const counts = (a: Application) => ({ filled: a.fields.filter(f => !isBlank(f.value)).length, open: a.fields.filter(f => isBlank(f.value)).length, documents: a.checklist.filter(c => c.state === "missing").length });

/* The lines every agency asks, from the records: the same lines, ids and words as Odelia's own (coreFields and factFor
   in src/live.ts, which is server-only and never ships to the browser; scripts/start-test.ts holds the two to each
   other). A value comes only from a fact on record; an owner written as "You" isn't a name. */
const secret = (label: string, value: string) => /\b(ssn|social security|itin)\b/i.test(label) || /^\d{3}-?\d{2}-?\d{4}$/.test(value.trim());
const named = (w: Workspace, re: RegExp) => w.facts.find(f => re.test(f.label.en) && !isBlank(f.value.en) && !secret(f.label.en, f.value.en));
const LEGAL_NAME = /^legal (business )?name$|^company name$/i, PHONE = /^(business |contact )?(phone|telephone)/i, EMAIL = /^(business |contact )?e-?mail/i, EIN = /^ein$|federal tax id/i;
export function coreLines(w: Workspace, abroad = false): Field[] {
  const one = (w.stores ?? []).length <= 1;
  const row = (id: string, en: string, zh: string, f?: { value: Bi; source?: Bi } | string, from?: Bi): Field => {
    const value = typeof f === "string" ? f : f?.value.en ?? "";
    return { id, label: B(en, zh), value, from: value ? (typeof f === "string" ? from : f?.source) ?? B("From Context", "来自资料") : undefined };
  };
  const any = (re: RegExp) => w.facts.find(f => re.test(f.label.en) && !isBlank(f.value.en));
  const owner = w.facts.find(f => /^owner|responsible|^contact name/i.test(f.label.en) && !isBlank(f.value.en) && !/^you\b/i.test(f.value.en));
  return [
    row("core-legal-name", "Legal business name", "法定企业名称", any(LEGAL_NAME)),
    row("core-entity", abroad ? "Entity type and where formed" : "Entity type and state formed", abroad ? "实体类型及注册地" : "实体类型及注册州", any(/^entity/i)),
    abroad ? row("core-local-tax", "Local tax or registration number (if issued)", "当地税号或登记号（如已取得）", any(/local tax|registration number|uscc|统一社会信用代码|vat|trn/i))
      : row("core-ein", "Federal tax ID (EIN)", "联邦税号（EIN）", any(EIN)),
    row("core-owner", "Owner or responsible person", "负责人", owner),
    row("core-address", "Business location address", "经营地址", (w.stores ?? []).length === 1 ? w.stores![0].address : one ? any(/storefront|^address|location/i) : undefined, (w.stores ?? []).length === 1 ? B("From Stores", "来自门店") : undefined),
    row("core-phone", "Business phone", "企业电话", any(/phone/i)),
    row("core-email", "Contact email", "联系邮箱", any(/e-?mail/i)),
    row("core-activity", "What the business does there", "经营内容", any(/what you sell|activity|business type|products/i)),
  ].map(f => (/•/.test(f.value) ? { ...f, value: "", from: undefined } : f));
}

/** The business's own address for a form: the mailing address on record, else the one store's. */
const addressOf = (w: Workspace) => fact(w, /^(mailing |business |registered )?address$|^principal office/i)?.value.en ?? ((w.stores ?? []).length === 1 ? w.stores![0].address : fact(w, /storefront|location/i)?.value.en) ?? "";
/** How many people work there, when the record says a number. */
const headcount = (w: Workspace) => { const m = /\d+/.exec(fact(w, /^(staff|employees|headcount)/i)?.value.en ?? ""); return m ? Number(m[0]) : null; };

/* ------------------------------------------------------------------ visas */

/** Where the person is now: it settles a dozen lines of the petition at once. */
export type VisaWhere = "abroad" | "inside";
/** The countries the library holds a current work route for, the business's own first. */
/** The routes for a country: to work (the default), or a short trip (Dec 3: travel visas too, founder's ask). */
export function visaChoices(country: string, today: string, from?: string, purpose: Purpose = "work"): VisaOption[] {
  return visaRoutes({ to: country, from, today, purpose });
}
/** A trip on a known passport, answered before a route is offered (src/visas/need.ts, the same rule as /visas): what to
 *  say first, the routes there is something to start for, and whether that answer is the whole of it (no visa needed, one
 *  given at the border, a permit), so nothing is offered. */
export function tripFor(country: string, from: string, today: string): { need: VisitNeed; routes: VisaOption[]; settled: boolean } {
  const need = visitNeed(country, from, today), routes = need.named.filter(x => !visaFree({ id: x.route.id, name: [x.route.name.en] }));
  return { need, routes, settled: !routes.length && !["need", "changed"].includes(need.answer.st ?? "") };
}
/** The countries the "Get a visa" sheet offers: the business's own first, then every country with a current route for
 *  that purpose (2026-12-04: the list was kept for work only, so 65 countries with a travel route couldn't be picked). */
export function sheetCountries(home: string, purpose: Purpose): string[] {
  const rest = (purpose === "visit" ? VISIT_COUNTRIES : VISA_COUNTRIES).filter(c => c !== home && c !== "EU")
    .sort((a, b) => visaCountryName(a).en.replace(/^the /, "").localeCompare(visaCountryName(b).en.replace(/^the /, "")));
  return [home, ...rest];
}
/** The passports the sheet offers: none picked, Chinese citizens and Hong Kong, Macau and Taiwan residents first, then every
 *  country. A route limited to some passports is shown only to them once one is picked. */
export function sheetPassports(): string[] {
  const first = ["CN", "HK", "MAC", "TW"];
  return ["", ...first, ...WORLD_COUNTRIES.map(c => c.code).filter(c => !first.includes(c) && c !== "MO")
    .sort((a, b) => visaCountryName(a).en.replace(/^the /, "").localeCompare(visaCountryName(b).en.replace(/^the /, "")))];
}
/** The exact document a route is filed on, when the library holds it line by line. */
export const visaForm = (routeId: string): OfficialForm | undefined =>
  (/^us-(h1b|l1|o1)$/.test(routeId) ? formById(I129_ID) : VISA_PORTAL_OF[routeId] ? formById(VISA_PORTAL_OF[routeId]) : undefined);
/** The classification symbol the petition asks for, when the route names one. L-1 and O-1 each have two (A and B):
 *  that is the person's own case, so it is left to them. */
const symbolOf = (routeId: string) => (routeId === "us-h1b" ? "H-1B" : "");

/** What the business's records answer on Form I-129, line by line. */
function i129Fields(w: Workspace, form: OfficialForm, routeId: string, where: VisaWhere): Field[] {
  const company = named(w, LEGAL_NAME), n = headcount(w), entity = fact(w, /^entity/i)?.value.en ?? "";
  const set = new Map<string, { value: string; from: Bi; confirm?: boolean }>();
  // a number the records hold only masked (••-•••4471) isn't an answer: the line stays open
  const put = (id: string, value: string | undefined, from: Bi, confirm = false) => { if (value && !isBlank(value) && !/•/.test(value)) set.set(id, { value, from, ...(confirm ? { confirm } : {}) }); };
  // Part 1: the employer
  put("p1_2", company?.value.en, company?.source ?? FROM_FACTS);
  if (company) put("p1_1", NOT_APPLICABLE, B("The employer is a company", "雇主是公司"));
  put("p1_3", addressOf(w), FROM_FACTS);
  put("p1_4a", named(w, PHONE)?.value.en, FROM_FACTS);
  put("p1_4b", named(w, EMAIL)?.value.en, FROM_FACTS);
  put("p1_5", named(w, EIN)?.value.en, FROM_FACTS);
  if (/\b(llc|limited liability|corporation|inc\.?|corp\.?)\b/i.test(entity) && !/non-?profit|501\(c\)/i.test(entity)) put("p1_6", "No", B(`Your records say: ${entity}`, `您的资料显示：${entity}`), true);
  // Part 2: the petition
  put("p2_1", symbolOf(routeId), FROM_PICK);
  put("p2_5", "1", B("One person, one petition", "一人一份申请"));
  put("p3_1", "Named", B("One named person", "一名具名人员"));
  put("p3_2", NOT_APPLICABLE, B("Not an entertainment group", "非演出团体"));
  put("p4_10", NOT_APPLICABLE, B("Not an entertainment group", "非演出团体"));
  if (where === "abroad") {
    // the person is outside the United States: nothing in "if the beneficiary is in the United States" applies
    for (const id of ["p3_6a", "p3_6d", "p3_6e", "p3_6f", "p3_6g", "p3_6h", "p3_6i", "p3_6b", "p3_6c", "p3_6j", "p3_6k"]) put(id, NOT_APPLICABLE, B("You said the person is outside the United States", "您说明此人目前在美国境外"));
    put("p2_4", form.fields.find(f => f.id === "p2_4")!.options![0], B("You said the person is outside the United States", "您说明此人目前在美国境外"));
    put("p4_1a", "Consulate", B("You said the person is outside the United States", "您说明此人目前在美国境外"), true);
    put("p4_4", "No", B("No I-94 to replace for someone outside the United States", "此人在美国境外，无 I-94 可补发"));
    // someone hired from abroad is new employment with no earlier receipt: the usual case, marked to confirm
    const usual = B("The usual answer for a first hire from abroad", "首次从境外聘用的通常答案");
    put("p2_2", "New employment.", usual, true);
    put("p2_3", "None", usual, true);
    put("p4_8", "Yes", B("Follows from new employment in Part 2", "由第 2 部分的“新聘用”得出"), true);
  }
  // the job is at the employer's own address unless the person says otherwise
  const here = B("The job is at your own address unless you say otherwise", "除非您另有说明，工作地点即您的地址");
  put("p5_3", NOT_APPLICABLE, here, true); put("p5_4", "No", here, true); put("p5_5", "No", here, true);
  // Part 5: the employer's own numbers
  put("p5_12", fact(w, /what you sell|activity|business type|products|industry/i)?.value.en, FROM_FACTS);
  put("p5_13", /\b(19|20)\d{2}\b/.exec(fact(w, /^(year established|founded|formed|established)/i)?.value.en ?? "")?.[0], FROM_FACTS);
  if (n !== null) { put("p5_14", String(n), FROM_FACTS); put("p5_15", n <= 25 ? "Yes" : "No", B(`Your records say ${n} staff`, `您的资料显示 ${n} 名员工`), true); }
  put("p5_6", "No", B("Your business isn't in the Northern Mariana Islands", "您的企业不在北马里亚纳群岛"), true);
  return form.fields.map(o => {
    const v = set.get(o.id);
    // identity numbers stay off the record: the signer writes them on the copy they sign
    if (I129_BY_HAND.includes(o.id) && !(v && v.value === NOT_APPLICABLE)) return { id: o.id, label: label(o), value: HAND, from: FROM_SIGNER };
    return v ? { id: o.id, label: label(o), value: v.value, from: v.from, ...(v.confirm ? { confirm: true } : {}) } : { id: o.id, label: label(o), value: "" };
  });
}

/** Start a visa: the application for the route picked, on the agency's own document when the library holds it, filled
 *  from the business's records. For a route whose document isn't in the library line by line, the application holds
 *  the lines every employer is asked, the route's official page, and what the source says the employer must do. */
/** An online visa application's lines (src/forms/visaPortals.ts): the passport number is written by the applicant on the
 *  portal's own page, and the name told in chat goes in as given. */
function portalFields(form: OfficialForm, who: string, visit: boolean, from?: string): Field[] {
  const told = B("You told me", "您告诉我的"), { given, family } = personName(who);
  return form.fields.map(f => {
    if (f.id === "vp_nationality" && from) return { id: f.id, label: f.label, value: visaCountryName(from).en.replace(/^the /, ""), from: FROM_PICK, confirm: true };
    if (f.id === "vp_passport") return { id: f.id, label: f.label, value: "By hand", from: B("The applicant writes it on the portal", "由申请人在官方网站上填写") };
    if (f.id === "vp_given" && given) return { id: f.id, label: f.label, value: given, from: told, confirm: true };
    if (f.id === "vp_surname" && family) return { id: f.id, label: f.label, value: family, from: told, confirm: true };
    if (f.id === "vp_purpose" && !visit) return { id: f.id, label: f.label, value: "Business", from: B("A work trip", "因公出行"), confirm: true };
    return { id: f.id, label: f.label, value: "" };
  });
}

/** A visa case as a person would call it. A class that is only a name takes the word ("H-1B visa, United States"); a
 *  document that says what it is keeps its own ("Employment Pass, Singapore"; "Electronic visa, Antigua and Barbuda").
 *  Until 2026-12-27 every one had "visa" put after it, and a list read "Visa (electronic) visa" (docs/LESSONS.md).
 *  Chinese has the document's full name, which says 签证, 许可 or 准证 as each one is, after its country. */
const SAYS_ITSELF = /\b(e-?visas?|visas?|visa-free|permits?|pass|cards?|residen(?:ts?|ce)|authori[sz]ation|permission|scheme|policy|stay|status|e?TAs?|entry|exemption|waiver|certificate|letter|registration)\b/i;
export function visaCaseName(v: { short: string; name: Bi }, place: Bi, who = ""): Bi {
  const at = place.en.replace(/^the /i, ""), gap = (l: string, r: string) => l + (/^[A-Za-z0-9]/.test(r) || /[A-Za-z0-9]$/.test(l) ? " " : "") + r;
  // "Schengen visa (Germany), Germany": the country once
  const short = v.short.replace(new RegExp(`\\s*\\((?:the )?${at.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\)$`, "i"), "");
  const en = SAYS_ITSELF.test(short) ? short : `${short} visa`, zh = v.name.zh;
  if (who) return B(`${en} for ${who}`, gap(`${who} 的`, zh));
  return B(short.toLowerCase().includes(at.toLowerCase()) ? en : `${en}, ${at}`, zh.includes(place.zh) ? zh : gap(place.zh, zh));
}

export function startVisa(w: Workspace, o: { country: string; route: string; where?: VisaWhere; today: string; who?: string; purpose?: Purpose; from?: string }): Started | null {
  const visit = o.purpose === "visit";
  const opt = visaChoices(o.country, o.today, o.from, o.purpose ?? "work").find(x => x.route.id === o.route);
  if (!opt) return null;
  const v = opt.route, form = visaForm(v.id), h = handling(o.country, o.today), place = visaCountryName(o.country);
  const who = (o.who ?? "").trim().slice(0, 80);
  const fields: Field[] = form?.id === I129_ID ? i129Fields(w, form, v.id, o.where ?? "abroad")
    : form ? portalFields(form, who, visit, o.from)
    : [...coreLines(w, o.country !== "US"),
      { id: "visa-who", label: B("The person's full name, as in the passport", "此人的全名（与护照一致）"), value: who, ...(who ? { from: B("You told me", "您告诉我的") } : {}) },
      { id: "visa-nationality", label: B("Their nationality", "国籍"), value: "" },
      // a trip asks what the trip is; a job asks what the job is
      ...(visit ? [{ id: "visa-purpose", label: B("What the trip is for (meetings, a trade show, tourism)", "出行目的（会议、展会、旅游）"), value: "" },
        { id: "visa-arrive", label: B("Arrival date", "抵达日期"), value: "" }, { id: "visa-leave", label: B("Departure date", "离开日期"), value: "" }]
        : [{ id: "visa-job", label: B("Job title", "职位名称"), value: "" },
        { id: "visa-pay", label: B("Pay offered (amount and period)", "薪酬（金额与周期）"), value: "" }, { id: "visa-start", label: B("Intended start date", "计划入职日期"), value: "" }])];
  if (form?.id === I129_ID && who) { const k = fields.findIndex(f => f.id === "p3_3"); if (k >= 0) fields[k] = { ...fields[k], value: who, from: B("You told me", "您告诉我的") }; }
  // what the route's own source says is needed, then the papers every case needs
  // the papers the case needs from the person; the classification's own supplement is Placetta's to prepare
  const docs: Bi[] = form?.attach ?? (visit
    ? [B("The person's passport biographic page", "此人的护照资料页"), B("The invitation letter or trip itinerary", "邀请函或行程单")]
    : [B("The person's passport biographic page", "此人的护照资料页"), B("The job offer or employment agreement", "录用通知或雇佣协议")]);
  const checklist: CheckItem[] = docs.map((d, k) => ({ id: "c" + k, label: d, state: /supplement/i.test(d.en) ? "auto" as const : "missing" as const }));
  const id = freshId(w, "x-visa-" + v.id);
  const name = visaCaseName(v, place, who);
  const app: Application = {
    id, name, agency: v.agency, level: "federal", status: statusOf(fields, checklist),
    next: h.by === "partner" ? B("A licensed immigration firm advises and files there; I prepare the packet for it.", "当地须由持牌移民机构提供咨询并递交；我为其准备材料。")
      : visit ? B("Upload the passport page and the invitation or itinerary: I read them and fill the person's lines.", "上传护照资料页和邀请函或行程单，我会读取并填好此人的各项信息。")
      : B("Upload the passport page and the job offer: I read them and fill the person's lines.", "上传护照资料页和录用通知，我会读取并填好此人的各项信息。"),
    fees: [{ label: B("Government fee", "政府规费"), amount: opt.fee?.amount ?? 0, ...(opt.fee ? {} : { tbd: true }) }],
    ...(opt.fee && opt.fee.currency !== "USD" ? { currency: opt.fee.currency } : {}),
    feeNote: opt.fee?.note ?? (opt.fee ? undefined : B("The agency sets it. Confirmed before you pay.", "由机构核定，付款前确认。")),
    est: opt.takes?.text ?? B("To be confirmed", "待确认"),
    source: { label: domainOf(v.url), url: v.url, quote: v.proof.quote, checked: opt.seen },
    form: form ? same(form.form) : v.name, ...(form ? { official: form.id, plain: form.plain } : { plain: v.who }),
    fields, checklist,
  };
  const c = counts(app);
  return { ws: audit("agent", B("Prepared application", "准备申请"), app.name, same(`${c.filled}/${fields.length}`))(addApp(app)(w)), app: id, ...c };
}

/* ------------------------------------------------------------------ trademarks */

/** Start a US trademark application: the mark and what it's used on, with the owner's lines from the records. The
 *  USPTO takes it online and its form asks more than this (the class, the filing basis, a specimen): those are the
 *  lines left open, and a foreign-domiciled owner needs a US attorney (the library's own note, from the USPTO's page). */
/** The name to offer as the mark: the brand the business trades under, never a description of it. A workspace made
 *  from one line at sign-up is named for what it is ("Hot pot restaurant in Irvine"), and that once filled the mark's
 *  box as if it were a brand. A trade name on record first, then the legal name without its company ending, then the
 *  workspace's name when it isn't that description; otherwise nothing, and the owner types the mark. */
export function markGuess(w: Workspace): string {
  const fact = (re: RegExp) => w.facts.find(f => re.test(f.label.en))?.value.en.trim() ?? "";
  const trade = fact(/^(trade name|dba|doing business as|brand( name)?|store name)$/i);
  if (trade) return trade;
  const legal = (fact(/^legal name$|^entity name$/i) || w.entities?.[0]?.name || "").replace(/[,\s]+(l\.?l\.?c\.?|inc\.?|incorporated|corp\.?|corporation|co\.?|ltd\.?|limited|l\.?p\.?|llp)\s*$/i, "").trim();
  if (legal) return legal;
  const biz = w.business.en.trim(), what = (w.meta?.what ?? w.firstPlan?.what ?? "").trim().toLowerCase();
  // whatever the kind ("Axe throwing in Boise", 尔湾火锅店): the line they typed is still what the workspace is called
  const described = calledByLine(w) || (!!what && biz.toLowerCase().startsWith(what)) || /\S\s+in\s+\p{Lu}[\p{L}.' -]*(?:,\s*\p{L}+)?$/u.test(biz);
  return described ? "" : biz;
}

export function startTrademark(w: Workspace, o: { mark: string; kind: "words" | "logo"; goods: string }): Started | null {
  const form = formById("uspto-tm"), mark = o.mark.trim().slice(0, 120), goods = o.goods.trim().slice(0, 300);
  if (!form || !mark) return null;
  const told = B("You told me", "您告诉我的");
  const fields: Field[] = [
    { id: "tm-mark", label: B("The mark", "商标"), value: mark, from: told },
    { id: "tm-kind", label: B("Mark type", "商标类型"), value: o.kind === "logo" ? "Design (a logo, with or without words)" : "Standard characters (the words alone)", from: told },
    { id: "tm-goods", label: B("Goods or services it's used on", "使用该商标的商品或服务"), value: goods, ...(goods ? { from: told } : {}) },
    ...coreLines(w).filter(f => /core-(legal-name|entity|address|email|phone)/.test(f.id)).map(f => (f.id === "core-address" ? { ...f, label: B("Owner's domicile address", "所有人住所地址"), value: f.value || addressOf(w), from: f.from ?? (addressOf(w) ? FROM_FACTS : undefined) } : f)),
    { id: "tm-class", label: B("International class of the goods or services", "商品或服务的国际分类"), value: "" },
    { id: "tm-basis", label: B("Filing basis (already in use in US commerce, or intent to use)", "申请依据（已在美国商业中使用，或意图使用）"), value: "" },
    { id: "tm-first-use", label: B("Date first used in US commerce (if already in use)", "首次在美国商业中使用的日期（如已使用）"), value: "" },
  ];
  const checklist: CheckItem[] = [
    ...(o.kind === "logo" ? [{ id: "c0", label: B("The logo as an image file", "商标图样文件"), state: "missing" as const }] : []),
    { id: "c1", label: B("A specimen showing the mark in use (a label, packaging, or the page where it's sold), if already in use", "使用证据（标签、包装或销售页面，如已使用）"), state: "missing" as const },
  ];
  const id = freshId(w, "x-trademark");
  // who files is the law's (the founder, 2026-12-09: the owner files when the law lets them; a partner attorney only when
  // nothing else is allowed): an owner based in the US files in their own USPTO account; one based abroad must be
  // represented by a US attorney (37 CFR 2.11), so the packet goes to theirs or to one the team introduces
  const domicile = fields.find(f => f.id === "core-address")?.value ?? "";
  // an address read as no country (a Korean one, or none given) isn't taken for the US: until 2026-12-09 "서울시 강남구"
  // was told to file it in their own USPTO account. Either way is said, for the owner to say which
  const home = domicile ? countryOf(domicile) : undefined, abroad = !!home && home !== "US";
  const app: Application = {
    id, name: B(`Trademark: ${mark}`, `商标：${mark}`), agency: form.agency, level: "federal", status: statusOf(fields, checklist),
    next: abroad ? TM_ATTORNEY : home ? TM_OWNER : TM_EITHER, fees: [{ label: B("Government fee", "政府规费"), amount: 0, tbd: true }], feeNote: form.feeNote, est: form.takes ?? B("To be confirmed", "待确认"),
    source: { label: domainOf(form.info), url: form.info }, form: same(form.form), official: form.id, plain: form.plain, fields, checklist,
    ...(abroad ? { specialist: TM_ATTORNEY } : {}),
  };
  const c = counts(app);
  return { ws: audit("agent", B("Prepared application", "准备申请"), app.name, same(`${c.filled}/${fields.length}`))(addApp(app)(w)), app: id, ...c };
}

/** Whether the business is in the United States, where the EIN, the ITIN and the USPTO's trademark and patent
 *  applications are filed: any place on record there, or no place on record at all (the app's default). A business
 *  whose every place is abroad (a tea shop in Macau, a restaurant in Shanghai) is offered none of them: they are US
 *  filings, and a plan abroad names none (scripts/abroad-walk.mjs; main, 2026-12-09: "hold every license answer to the
 *  place's country"). */
export function usBusiness(w: Workspace): boolean {
  const places = [...w.facts.filter(f => /storefront|address|location/i.test(f.label.en)).map(f => f.value.en), ...(w.stores ?? []).map(s => s.address)]
    .map(p => (p ?? "").trim()).filter(p => p && !/•/.test(p));
  return !places.length || places.some(p => (countryOf(p) ?? "US") === "US");
}

const US_CODE = /^(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)$/i;
/** What a trademark's application says comes next, by where the owner is based (37 CFR 2.11). */
export const TM_OWNER: Bi = B("You file it in your own USPTO account once it's ready.", "准备好后，由您用自己的 USPTO 账户提交。");
export const TM_ATTORNEY: Bi = B("A US attorney must file it for an owner based outside the US: once you approve, it goes to your own attorney or one our team introduces.", "住所在美国境外的所有人，须由美国律师代为提交：经您批准后，交给您自己的律师或我们团队介绍的律师。");

export const TM_EITHER: Bi = B("Who files it depends on where you're based: in the US, you file it in your own USPTO account; outside the US, a US attorney must file it, your own or one our team introduces.", "由谁提交取决于您的住所：在美国，由您用自己的 USPTO 账户提交；在美国境外，须由美国律师代为提交（您自己的律师或我们团队介绍的律师）。");

/* ------------------------------------------------------------------ EIN, ITIN and patents
   The founder, 2026-12-09: "licenses, permits, trademarks, patents, ein, itin we can all do". Each is a pick on Home,
   like a trademark: the agency's own form opens filled from the records, with only the rest to give. Who files is the
   law's and the route data's (src/approvalRoute.ts): the owner signs the EIN application and Odelia sends it; the
   person signs the ITIN application and mails it with their passport; the inventor files a patent application in their
   own name, and Placetta never writes its description or claims (35 U.S.C. 33). */

/** A form's section words in Chinese, so a Chinese page says no English ("Inventor" on the USPTO's cover sheet, "Sign
 *  Here" on Form W-7); a box letter ("a, f") stays as the form prints it. */
const LINE_ZH: Record<string, string> = { Inventor: "发明人", Title: "发明名称", Correspondence: "通信地址", "Enclosed parts": "随附文件", Fees: "规费", "Government interest": "政府权益", Signature: "签字", "Sign Here": "签字处", "Application type": "申请类型", Reason: "原因" };
const lineZh = (line: string, label: string) => { const w = /^\d/.test(line) ? `第 ${line} 行` : LINE_ZH[line] ?? line; return label.startsWith(w) ? label : `${w}：${label}`; };
/** A form's own lines, empty, each with the line the form prints ("Line 1: Legal name of entity"). */
const blankLines = (form: OfficialForm): Field[] => form.fields.map(o => ({
  id: o.id, value: "",
  label: o.line ? B(`${/^\d/.test(o.line) ? "Line " : ""}${o.line}: ${o.label.en}`, lineZh(o.line, o.label.zh)) : o.label,
}));
/** A new application on a library form: its agency, fee, time and source, and the lines given. */
function newApp(w: Workspace, form: OfficialForm, base: string, today: string, a: Pick<Application, "fields" | "checklist"> & Partial<Application>): Application {
  const seen = form.proof ? proofCurrent(form.proof, today) : undefined;
  return {
    id: freshId(w, base), name: form.title, agency: form.agency, level: form.level, status: statusOf(a.fields, a.checklist),
    fees: [{ label: B("Government fee", "政府规费"), amount: form.fee ?? 0, ...(form.fee == null ? { tbd: true } : {}) }], feeNote: form.feeNote,
    est: form.takes ?? B("To be confirmed", "待确认"),
    source: { label: domainOf(form.info || form.url), url: form.info || form.url, ...(form.proof && seen ? { quote: form.proof.quote, checked: seen } : {}) },
    form: same(form.form), official: form.id, plain: form.plain ?? form.how, ...a,
  };
}
const added = (w: Workspace, app: Application): Started => {
  const c = counts(app);
  return { ws: audit("agent", B("Prepared application", "准备申请"), app.name, same(`${c.filled}/${app.fields.length}`))(addApp(app)(w)), app: app.id, ...c };
};
/** The sign-up the plan's prefill reads (src/plan/prefill.ts), from the business's records. */
function signupOf(w: Workspace, today: string): Signup {
  const address = addressOf(w), m = /,\s*([^,]+?),\s*([A-Z]{2})\b/.exec(address);
  const owner = w.facts.find(f => /^owner|responsible|^contact name/i.test(f.label.en) && !isBlank(f.value.en) && !/^you\b/i.test(f.value.en) && !/•/.test(f.value.en));
  return {
    what: fact(w, /what you sell|activity|business type|products/i)?.value.en ?? "", where: m ? `${m[1]}, ${m[2]}` : "",
    legal: named(w, LEGAL_NAME)?.value.en, owner: owner?.value.en, address: address || undefined, brand: w.business?.en, today, formedIn: w.facts.find(f => f.id === "f-formed-in")?.value.en,
  };
}

/** An EIN: the SS-4 the plan already holds (most plans start with it), or a new one, its lines filled the way a new
 *  plan's are and never with a Social Security number. `existing` when there was one: it opens as it is. */
export function startEin(w: Workspace, today: string): (Started & { existing?: boolean }) | null {
  // by its form, or by its name when the plan named it before the form was linked (the sample's, an older plan's)
  const had = w.apps.find(a => a.official === "irs-ss4" || /employer identification number|\(ein\)|^ein\b/i.test(a.name.en));
  if (had) return { ws: w, app: had.id, existing: true, ...counts(had) };
  const form = formById("irs-ss4");
  if (!form) return null;
  const blank = newApp(w, form, "x-ein", today, { fields: blankLines(form), checklist: [], fees: [{ label: B("Government fee", "政府规费"), amount: 0 }] });
  const fields = prefill([blank], signupOf(w, today)).apps[0].fields.map(f => (f.from === FROM_SIGNUP ? { ...f, from: FROM_FACTS } : f));
  const left = fields.some(f => isBlank(f.value));
  return added(w, { ...blank, fields, status: statusOf(fields, []), next: left ? B("Give the lines left, then approve it.", "补全剩余各行后批准。") : B("Ready to file. Waiting for your approval", "可以提交，等待您批准") });
}

/** An ITIN: Form W-7 for one person, new or a renewal. A name in Latin letters fills the name lines, marked to confirm
 *  against the passport; a document number is written by hand, never typed. */
export function startItin(w: Workspace, o: { who?: string; renew?: boolean }, today: string): Started | null {
  const form = formById("irs-w7");
  if (!form) return null;
  const who = (o.who ?? "").trim().replace(/\s+/g, " ").slice(0, 80), told = B("You told me", "您告诉我的");
  const fields = blankLines(form);
  const put = (id: string, value: string, from: Bi, confirm = false) => { const f = fields.find(x => x.id === id); if (f && value) Object.assign(f, { value, from, ...(confirm ? { confirm } : {}) }); };
  put("app_type", o.renew ? "Renew an existing ITIN" : "Apply for a new ITIN", FROM_PICK);
  const parts = /^[A-Za-z][A-Za-z.'-]*( [A-Za-z][A-Za-z.'-]*)+$/.test(who) ? personName(who) : null, firsts = parts?.given.split(" ") ?? [];
  if (parts?.given) { put("first_name", firsts[0], told, true); put("last_name", parts.family, told, true); if (firsts.length > 1) put("middle_name", firsts.slice(1).join(" "), told, true); }
  put("id_number", HAND, FROM_SIGNER);
  if (o.renew) { put("prev_itin", "Yes", FROM_PICK); put("prev_number", HAND, FROM_SIGNER); }
  const checklist: CheckItem[] = [
    { id: "c0", label: B("The passport, original or a copy certified by the agency that issued it", "护照原件，或由签发机构认证的副本"), state: "missing" },
    { id: "c1", label: B("The US federal tax return it goes with, unless an exception applies", "随附的美国联邦报税表（符合例外情形的除外）"), state: "missing" },
  ];
  return added(w, newApp(w, form, "x-itin", today, {
    name: who ? B(`ITIN: ${who}`, `ITIN：${who}`) : B("ITIN application (Form W-7)", "ITIN 申请（W-7 表）"), fields, checklist,
    next: B("They sign it, then mail it to the IRS with the passport or a certified copy, or take it to an IRS Taxpayer Assistance Center or a Certifying Acceptance Agent.", "由本人签字后，连同护照或认证副本寄给 IRS，或前往 IRS 纳税人援助中心或认证受理代理人办理。"),
  }));
}

/** A patent's first filing, the provisional application, by entity size: the fee row the USPTO's schedule prints for
 *  37 CFR 1.16(d) (src/licenses/major.ts, us-patent, quotes it; scripts/start-test.ts holds the two together). */
export const PATENT_FEES = { none: 325, small: 130, micro: 65 } as const;
export type PatentEntity = keyof typeof PATENT_FEES;
const ENTITY_LINE: Record<PatentEntity, string> = { small: "Small entity (37 CFR 1.27)", micro: "Micro entity (37 CFR 1.29)", none: "Neither (undiscounted fee)" };
/** The cover sheet of a provisional application, filled with the title, the inventors and the business's address for
 *  correspondence. The inventor writes the description and files it in their own name: Placetta writes no part of the
 *  invention (35 U.S.C. 33). */
export function startPatent(w: Workspace, o: { title: string; inventors?: string; entity: PatentEntity }, today: string): Started | null {
  const form = formById("uspto-provisional"), title = o.title.trim().replace(/\s+/g, " ").slice(0, 500);
  if (!form || !title) return null;
  const told = B("You told me", "您告诉我的");
  const names = (o.inventors ?? "").split(/[,;\n、，；]+|\band\b/).map(x => x.trim().replace(/\s+/g, " ")).filter(Boolean).slice(0, 20);
  const fields = blankLines(form);
  const put = (id: string, value: string | undefined, from: Bi, confirm = false) => { const f = fields.find(x => x.id === id); if (f && value && !isBlank(value) && !/•/.test(value)) Object.assign(f, { value, from, ...(confirm ? { confirm } : {}) }); };
  put("title", title, told);
  const first = names[0] ?? "", latin = /^[A-Za-z][A-Za-z.'-]*( [A-Za-z][A-Za-z.'-]*)+$/.test(first);
  if (latin) { const p = first.split(" "); put("inv_given", p.slice(0, -1).join(" "), told, true); put("inv_family", p[p.length - 1], told, true); }
  if (names.length > 1) put("inv_more", `Named on the attached sheet: ${names.slice(1).join(", ")}`, told);
  put("signer", first, told);
  // correspondence: the business, at its own address, until the inventor names another
  const addr = parseAddress(addressOf(w), signupOf(w, today).where);
  put("corr_name", named(w, LEGAL_NAME)?.value.en ?? w.business?.en, FROM_FACTS);
  if (addr?.street) { put("corr_address", addr.street, FROM_FACTS); put("corr_city", [addr.city, [addr.state, addr.zip].filter(Boolean).join(" ")].filter(Boolean).join(", "), FROM_FACTS); }
  // the US only when the address reads as the US, or names a US state and reads as no other country: an address read as
  // no country ("서울시 강남구 테헤란로 1") isn't written as the United States
  const corrHome = countryOf(addressOf(w));
  if (addr && (corrHome === "US" || (!corrHome && !!addr.state && US_CODE.test(addr.state)))) put("corr_country", "United States", FROM_FACTS);
  put("corr_phone", named(w, PHONE)?.value.en, FROM_FACTS);
  put("corr_email", named(w, EMAIL)?.value.en, FROM_FACTS);
  put("entity", ENTITY_LINE[o.entity], FROM_PICK);
  const checklist: CheckItem[] = [
    ...(form.attach ?? []).map((label, k) => ({ id: "c" + k, label, state: "missing" as const })),
    ...(o.entity === "micro" ? [{ id: "c-micro", label: B("The micro entity certification, form PTO/SB/15A or B", "微实体认证，PTO/SB/15A 或 B 表"), state: "missing" as const }] : []),
  ];
  return added(w, newApp(w, form, "x-patent", today, {
    name: B(`Provisional patent: ${title}`, `临时专利：${title}`), fields, checklist,
    fees: [{ label: B("USPTO filing fee", "USPTO 申请费"), amount: PATENT_FEES[o.entity] }],
    next: B("The inventor files it in their own name on Patent Center, with the description and any drawings. The nonprovisional application is due within 12 months.", "由发明人以本人名义在 Patent Center 提交，附上说明和附图（如有）。正式（非临时）申请须在 12 个月内提交。"),
  }));
}

/* ------------------------------------------------------------------ renewals */

/** What can be renewed now: licenses on the runway (the next 90 days, and anything lapsed) that aren't already being
 *  renewed. A person's certificate is theirs to renew, so it isn't here. */
export function renewable(w: Workspace, today: string): RunwayItem[] {
  return runway(w, today).filter(x => x.kind === "license" && x.app && !w.apps.some(a => a.renewalOf === x.app && !["approved"].includes(a.status)));
}
/** Start renewals: for each license picked, a new application on the same form with last time's answers carried over,
 *  so the only thing left is to check what changed and approve. */
export function startRenewals(w: Workspace, ids: string[], today: string): { ws: Workspace; apps: string[] } {
  let ws = w; const made: string[] = [];
  for (const x of renewable(w, today).filter(r => ids.includes(r.id))) {
    const old = ws.apps.find(a => a.id === x.app);
    if (!old) continue;
    // last time's answers, the form's own "renewal" choice, and nothing that belongs to last time's filing (src/renewCarry.ts)
    const c = carryForward(old, old.fields.map(f => ({ id: f.id, label: f.label, value: "" })), { official: old.official });
    const fields: Field[] = c.fields.map(f => (isBlank(f.value) && c.store.has(f.id) ? c.store.get(f.id)! : f));
    const checklist: CheckItem[] = [];
    const id = freshId(ws, `${old.id.replace(/(-renewal-\d+)+$/, "")}-renewal`);
    const app: Application = {
      id, name: renewalName(old.name), agency: old.agency, level: old.level, status: statusOf(fields, checklist),
      next: B(`Renews ${fmtDay(x.date, "en", true)}. Check what changed since last time, then approve.`, `${fmtDay(x.date, "zh", true)}续期。请核对自上次以来的变化，然后批准。`),
      fees: old.fees.map(f => ({ ...f })), ...(old.currency ? { currency: old.currency } : {}), feeNote: old.feeNote, est: old.est, source: old.source, form: old.form,
      ...(old.official ? { official: old.official } : {}), ...(old.plain ? { plain: old.plain } : {}), renews: old.renews, fields, checklist, renewalOf: old.id,
    };
    ws = audit("agent", B("Prepared renewal", "准备续期"), app.name, same(x.date))(addApp(app)(ws));
    // under the same store as the license it renews
    ws = { ...ws, stores: (ws.stores ?? []).map(s => ((s.apps ?? []).includes(old.id) ? { ...s, apps: [...new Set([...(s.apps ?? []), id])] } : s)) };
    made.push(id);
  }
  return { ws, apps: made };
}

export const startId = () => uid("s");

/** A typed request that says exactly what a pick on Home says takes the same path: the application is made here, with
 *  no model call. Production, 2026-12-04: a task's first words arrived at 13.8 seconds, because the first model round
 *  is tool calls; the same pick on Home is instant. Only the plainest requests qualify: one line that names a US work
 *  visa by its type, or a renewal of exactly one licence the workspace can renew. A question, a condition, a second
 *  request, or anything the sheet would have asked about goes to Odelia (null), so accuracy never rides on a guess. */
export type TypedStart = { kind: "visa" | "renew" | "tm"; ws: Workspace; apps: string[]; filled?: number; open?: number; documents?: number };
const TYPED_NUANCE = /[?？]|\b(if|but|why|how|what|which|when|who|can|could|should|would|cost|costs|fee|fees|long|eligib\w*|denied|refus\w*|transfer\w*|exten\w*|change of status|already|spouse|wife|husband|child\w*|family|dependents?|and|then|also|instead|not|don't|cancel|stop|status|green card)\b|如果|但是|为什么|為什麼|怎么|怎麼|多少|多久|能不能|可以吗|可以嗎|已经|已經|转|轉|延期|配偶|孩子|取消|进度|進度|和|以及/i;
const TYPED_WANT = /\b(i|we)\s+(want|need|would like)\b|\b(get|apply for|start|file|prepare|sponsor|renew)\b|我要|我想|想要|需要|申请|申請|办理|辦理|续期|續期|续办|續辦/i;
/* A typed trademark request (2026-12-04): "Trademark Moonleaf Tea", "I want to trademark our name", "为月叶茶注册商标".
   The same start as the Home pick (USPTO, the words alone, goods left for the owner), and only when the mark is plain:
   quoted, capitalized, or the business's own name. "A trademark for coffee", a logo, another country's office or a
   mark with a word like "search" in it is Odelia's, so she asks. */
const TM_WORD = /trademark|商标|商標/i;
const TM_ABROAD = /\b(eu|euipo|europe\w*|china|chinese|cnipa|uk|ukipo|brit\w*|japan\w*|jpo|canad\w*|mexic\w*|wipo|madrid|international\w*|worldwide|global\w*|hong kong|taiwan\w*|korea\w*|australia\w*|india\w*|brazil\w*|france|french|germany|german|italy|italian|spain|spanish|argentin\w*|chile\w*)\b|中国|中國|欧盟|歐盟|日本|香港|澳门|澳門|台湾|台灣|韩国|韓國|国际|國際|马德里|馬德里/i;
const TM_ODD = /\b(application|registration|renewal|search|office|filing|class(es)?|logo|design|image|symbol|status|number|attorney|lawyer|it|this|that)\b|图形|圖形|标志|標誌|图案|圖案|logo/i;
const TM_LEAD = String.raw`(?:(?:i|we)\s+(?:want|need|would\s+like)(?:\s+to)?\s+|please\s+|let'?s\s+)?`;
const TM_DET = String.raw`(?:(?:a|an|the|our|my)\s+)?(?:(?:us|u\.s\.|federal)\s+)?`;
const TM_EN = [
  new RegExp(`^${TM_LEAD}(?:(?:register|file|get|start|apply\\s+for|open)\\s+)?${TM_DET}trademark(?:\\s+(?:for|on|of))?\\s+(.+?)[.!]?$`, "i"),
  new RegExp(`^${TM_LEAD}(?:register|file)\\s+(.+?)\\s+as\\s+${TM_DET}trademark[.!]?$`, "i"),
];
const TM_ZH = [
  /^(?:我要|我想|我们要|我們要|请|請|帮我|幫我)?(?:注册|註冊|申请|申請)(?:一个|一個)?(?:商标|商標)[：:\s]*(.+?)[。！]?$/,
  /^(?:我要|我想|我们要|我們要|请|請|帮我|幫我)?(?:为|為|给|給)(.+?)(?:注册|註冊|申请|申請)(?:商标|商標)[。！]?$/,
  /^(?:我要|我想|我们要|我們要|请|請|帮我|幫我)?把(.+?)(?:注册|註冊)(?:成|为|為)?(?:商标|商標)[。！]?$/,
];
const OUR_NAME = /^(?:(?:our|my|the)\s+(?:business\s+|company\s+|brand\s+|store\s+|shop\s+)?name|our\s+brand|my\s+brand)$|^(?:我们|我們|我)的?(?:品牌|名字|店名|公司名|店)$|^(?:店名|品牌名?)$/i;
/** undefined: not a trademark request. null: one, but not plain enough to start without asking. Else the mark. */
function typedMark(q: string, w: Workspace): string | null | undefined {
  if (!TM_WORD.test(q)) return undefined;
  if (TM_ABROAD.test(q)) return null;
  const zh = /[\u3400-\u9fff]/.test(q) && /商标|商標/.test(q);
  const hit = (zh ? TM_ZH : TM_EN).map(r => r.exec(q)).find(Boolean);
  let raw = hit?.[1]?.replace(/[\s,，]+(?:please|pls|thanks|thank you|谢谢|謝謝)$/i, "").trim() ?? "";
  if (!raw) return null;
  const quoted = /^["“「'‘].+["”」'’]$/.test(raw);
  raw = raw.replace(/^["“「'‘]+|["”」'’]+$/g, "").trim();
  const names = [w.business, ...(w.stores ?? []).map(s => s.name)].flatMap(n => [n?.en, n?.zh]).filter((n): n is string => !!n && n.trim().length > 1);
  if (OUR_NAME.test(raw)) return w.business?.en?.trim() || w.business?.zh?.trim() || null;
  if (!raw || raw.length > 60 || TM_ODD.test(raw) || /^(?:a|an|the|my|our|for|to)\b/i.test(raw)) return null;
  const known = names.find(n => n.toLowerCase() === raw.toLowerCase());
  return known ?? (quoted || zh || /^[A-Z0-9]/.test(raw) ? raw : null);
}

export function typedStart(text: string, w: Workspace, today: string): TypedStart | null {
  const q = (text ?? "").trim();
  if (!q || q.length > 90 || /\n/.test(q) || TYPED_NUANCE.test(q)) return null;
  const mark = typedMark(q, w);
  if (mark !== undefined) {
    const r = mark ? startTrademark(w, { mark, kind: "words", goods: "" }) : null;
    return r ? { kind: "tm", ws: r.ws, apps: [r.app], filled: r.filled, open: r.open, documents: r.documents } : null;
  }
  if (!TYPED_WANT.test(q)) return null;
  const renew = /\brenew\w*\b|续期|續期|续办|續辦/i.test(q);
  const route = /\bh-?\s?1\s?b\b/i.test(q) ? "us-h1b" : /\bl-?\s?1[ab]?\b/i.test(q) ? "us-l1" : /\bo-?\s?1[ab]?\b/i.test(q) ? "us-o1" : "";
  if (route && !renew && !/trademark|商标|商標/i.test(q)) {
    const r = startVisa(w, { country: "US", route, where: "abroad", today });
    return r ? { kind: "visa", ws: r.ws, apps: [r.app], filled: r.filled, open: r.open, documents: r.documents } : null;
  }
  if (renew && !route) {
    const low = q.toLowerCase(), named = renewable(w, today).filter(x => [x.name.en, x.name.zh].some(n => !!n && n.length > 3 && low.includes(n.toLowerCase())));
    if (named.length !== 1) return null;
    const r = startRenewals(w, [named[0].id], today);
    return r.apps.length === 1 ? { kind: "renew", ws: r.ws, apps: r.apps } : null;
  }
  return null;
}
