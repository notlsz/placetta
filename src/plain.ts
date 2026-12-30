/* The lines of a form only its owner can answer, each as a person would ask it (src/Desk.tsx asks them beside the form).
   The EIN application's, and the papers that form an LLC in California and New York: what sign-up can't settle and Odelia
   can't look up. A line not here is asked in the form's own words. Answers go on as the agency's instructions say to
   write them. Pure. */
import { B, type Bi } from "./bi";
import { isBlank } from "./core";
import { BY_HAND } from "./guard";
import type { Application, Workspace } from "./model";
import { homeOf, SECRET_LINE } from "./plan/prefill";
import { formById } from "./forms/registry";

export type Pick = { v: string; l: Bi };
/** lead: how many of many picks are answered with one tap; the rest are in a list under them (`other` names it). */
export type Asked = { id: string; q: Bi; hint?: Bi; picks?: Pick[]; lead?: number; other?: Bi; as: "text" | "date" | "number" | "tel" | "pick"; auto?: string; /** an answer in the words the form takes */ put?: (v: string) => string };
type Values = Record<string, string>;
/** What the business already told us, offered as an answer in one tap: the owner, the store's address and its state, their email. */
export type Near = { owner?: string; address?: string; state?: string; email?: string };
type Plain = Omit<Asked, "id"> & { when?: (v: Values) => boolean; near?: (n: Near) => Pick | false | undefined | "" };
export const nearOf = (ws: Workspace | undefined, email?: string): Near => { const f = (id: string) => ws?.facts.find(x => x.id === id)?.value.en || undefined; return { owner: f("f-owner"), address: f("f-addr"), state: homeOf(f("f-formed-in")) ?? homeOf(/,\s*([A-Z]{2})(?:\s+\d{5}(?:-\d{4})?)?\s*$/.exec(f("f-addr") ?? "")?.[1]), email }; };

const YES: Pick = { v: "Yes", l: B("Yes", "是") }, NO: Pick = { v: "No", l: B("No", "否") };
const llc = (v: Values) => /^yes/i.test(v.l8a ?? "");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const STORE = B("At the store", "就在门店"), ST = B("100 Main St, Los Angeles, CA 90012", "100 Main St, Los Angeles, CA 90012");
/* a registered agent company goes on its own line of California's form, by the word in front of it (src/forms/maps/ca-llc-1.json) */
const FIRM = /\b(inc|incorporated|llc|l\.l\.c|corp|corporation|company|co|ltd|limited|services|agents?|lp|llp)\b/i;
const PLAIN: Record<string, Record<string, Plain>> = {
  "ca-llc-1": {
    designated_office_ca: { q: B("Where is the company's main office?", "公司的主要办公室在哪里？"), hint: B("A street address, not a P.O. box.", "街道地址，不能用邮政信箱。"), as: "text", other: ST, auto: "street-address", near: n => n.address && { v: n.address, l: STORE } },
    initial_mailing_address: { q: B("Where should the company's mail go?", "公司的信件寄到哪里？"), as: "text", other: B("Another address", "其他地址"), auto: "street-address", picks: [{ v: "Same", l: B("To the main office", "寄到主要办公室") }] },
    agent_for_service: { q: B("Who accepts legal papers for the company?", "由谁代表公司接收法律文书？"), hint: B("A person who lives in California, or a registered agent company.", "住在加州的个人，或注册代理公司。"), as: "text", other: B("Someone else", "其他人"), near: n => n.owner && { v: n.owner, l: B(n.owner, n.owner) }, put: v => (FIRM.test(v) && !/^corporation\s*:/i.test(v) ? `Corporation: ${v}` : v) },
    agent_address: { q: B("What's their street address in California?", "他们在加州的街道地址是什么？"), hint: B("Where the papers can be handed over. Not a P.O. box.", "可以当面交付文书的地址，不能用邮政信箱。"), as: "text", other: ST, near: n => n.address && { v: n.address, l: STORE }, when: v => !/^corporation\s*:/i.test(v.agent_for_service ?? "") },
    management_structure: { q: B("Who will run the company?", "公司由谁管理？"), as: "pick", picks: [{ v: "One Manager", l: B("One manager", "一位经理") }, { v: "More than One Manager", l: B("Several managers", "多位经理") }, { v: "All LLC Member(s)", l: B("All its owners", "全体所有人") }] },
    contact_phone: { q: B("What number can the state call?", "州政府可以拨打哪个电话？"), as: "tel", auto: "tel" },
    contact_email: { q: B("What email can the state write to?", "州政府可以发邮件到哪个邮箱？"), as: "text", auto: "email", near: n => n.email && { v: n.email, l: B(n.email, n.email) } },
  },
  "ny-dos-1336": {
    process: { q: B("Where should the state mail the company's legal papers?", "州政府应把公司的法律文书寄到哪里？"), hint: B("The state receives them and mails you a copy.", "由州政府代收，并把副本寄给您。"), as: "text", other: B("Another address", "其他地址"), auto: "street-address", near: n => n.address && { v: n.address, l: B("To the store", "寄到门店") } },
    agent: { q: B("Will you name a registered agent too?", "还要另外指定注册代理人吗？"), hint: B("Optional. Type a name and address if you have one.", "可不填。如果有，请填写姓名和地址。"), as: "text", other: B("Name and address", "姓名和地址"), picks: [{ v: "None", l: B("No", "不指定") }] },
  },
  "irs-ss4": {
    l2: { q: B("Is there a different name on the sign?", "招牌上用的是另一个名称吗？"), hint: B("The trade name, or DBA, if you use one.", "如果另有经营名称（DBA），请填写。"), as: "text", other: B("Moonleaf Tea", "Moonleaf Tea"), picks: [{ v: "N/A", l: B("No, the same name", "没有，用同一个名称") }] },
    l8b: { q: B("How many owners does the LLC have?", "这家 LLC 有几位所有人？"), hint: B("The form calls them members.", "表格上称为成员。"), as: "number", other: B("More", "更多"), picks: ["1", "2", "3"].map(v => ({ v, l: B(v, v) })), when: llc },
    l8c: { q: B("Was the LLC formed in the United States?", "这家 LLC 是在美国成立的吗？"), as: "pick", picks: [YES, NO], when: llc },
    l9b: { q: B("Which state was the company formed in?", "公司是在哪个州成立的？"), hint: B("If it was formed abroad, the country.", "在境外成立的，请填国家。"), as: "text", other: B("Another state", "其他州"), near: n => n.state && { v: n.state, l: B(n.state, n.state) }, when: v => !/^sole/i.test(v.l9a ?? "") },
    l11: { q: B("When does the business start?", "业务从哪天开始？"), hint: B("The day it opened, or the day it will.", "已开业的填开业日期，还没开业的填计划日期。"), as: "date" },
    l12: { q: B("Which month does your accounting year end?", "会计年度在哪个月结束？"), hint: B("December, if you go by the calendar year.", "按日历年计算的，就是 12 月。"), as: "pick", lead: 1, other: B("Another month", "其他月份"), picks: ["December", ...MONTHS.slice(0, 11)].map(m => ({ v: m, l: B(m, `${MONTHS.indexOf(m) + 1} 月`) })) },
    l13: { q: B("How many employees in the next 12 months?", "未来 12 个月会有多少名员工？"), hint: B("The most you expect at once. 0 if none.", "同一时间最多的人数。没有就填 0。"), as: "number" },
    l15: { q: B("When will you first pay wages?", "第一次发工资是哪天？"), as: "date", when: v => !/^0+$/.test((v.l13 ?? "").trim()) },
    l18: { q: B("Has this company ever had an EIN?", "这家公司以前有过 EIN 吗？"), as: "pick", picks: [NO, YES] },
    phone: { q: B("What number can the IRS call?", "国税局可以拨打哪个电话？"), as: "tel" },
  },
};

/** What an answer settles beside itself, by the IRS's instructions for Form SS-4 (Rev. December 2026): a US LLC with one
 *  member is a disregarded entity unless it chooses otherwise ("check the Other box on line 9a and write 'disregarded
 *  entity'"), one with two or more a partnership; a line that doesn't apply takes N/A. Only onto a line nobody answered. */
export function follows(official: string | undefined, v: Values, ws?: Workspace): Values {
  const open = (id: string) => isBlank(v[id]) || BY_HAND.test(v[id]), out: Values = {};
  if (official === "ca-llc-1") {
    // who signs as organizer is who the state asks about the filing; the purpose is printed on the form and never altered;
    // a registered agent company goes by its name alone ("Do not complete Item 3a or 3b")
    if (open("contact") && v.organizer) out.contact = v.organizer;
    if (open("purpose_statement")) out.purpose_statement = "As printed on the form";
    if (open("agent_address") && /^corporation\s*:/i.test(v.agent_for_service ?? "")) out.agent_address = "None";
    return out;
  }
  if (official !== "irs-ss4") return {};
  const n = parseInt(v.l8b ?? "", 10);
  if (open("l9a") && llc(v) && /^yes/i.test(v.l8c ?? "") && n > 0) {
    const abroad = /^yes/i.test(ws?.facts.find(f => f.id === "f-foreign-owned")?.value.en ?? "");
    out.l9a = n > 1 ? "Partnership" : abroad ? "Other: Foreign-owned U.S. disregarded entity" : "Other: Disregarded entity";
  }
  // line 9b asks every kind of company where it was formed (the 2026 revision), and nobody who has none
  if (open("l9b")) { const at = homeOf(ws?.facts.find(f => f.id === "f-formed-in")?.value.en); if (/^sole/i.test(out.l9a ?? v.l9a ?? "")) out.l9b = "N/A"; else if (at) out.l9b = at; }
  if (open("l15") && /^0+$/.test((v.l13 ?? "").trim())) out.l15 = "N/A";
  return out;
}

/** The lines still open on this application that its owner can answer here, in the order they're asked above (a cover
 *  sheet's phone number last, not first): never a Social Security
 *  number (written by hand when they sign), and never a line this file has no words for. */
export function ownersLines(a: Application, near: Near = {}): Asked[] {
  const words = PLAIN[a.official ?? ""]; if (!words) return [];
  const v = Object.fromEntries(a.fields.map(f => [f.id, f.value])), form = formById(a.official!), turn = Object.keys(words);
  return a.fields.filter(f => (isBlank(f.value) || BY_HAND.test(f.value)) && words[f.id] && !SECRET_LINE.test(form?.fields.find(x => x.id === f.id)?.label.en ?? "") && (words[f.id].when?.(v) ?? true))
    .sort((x, y) => turn.indexOf(x.id) - turn.indexOf(y.id)).map(f => said(f.id, words[f.id], near));
}
/** Whether those answers are the last of it: with them, and what follows from them, no line of the form is still open. */
export function finishes(a: Application, rest: readonly Asked[], ws?: Workspace): boolean {
  const v: Values = Object.fromEntries(a.fields.map(f => [f.id, f.value]));
  for (const r of rest) v[r.id] = r.picks?.[0]?.v ?? "1";
  const all = { ...v, ...follows(a.official, v, ws) };
  return rest.length > 0 && a.fields.every(f => !isBlank(all[f.id]));
}
/** A line's question, with what is already known offered first. */
function said(id: string, p: Plain, near: Near): Asked {
  const { when: _, near: from, ...rest } = p, one = from?.(near);
  return { id, ...rest, ...(one ? { picks: [one, ...(rest.picks ?? [])] } : {}) };
}

/* what a form shouts, said at a normal volume: the capitals come down, names and short forms keep theirs */
const SHORT = /^(DBA|FEIN|EIN|SSN|ITIN|IRSN|LLC|LLP|LP|NAICS|SEIN|BEAN|CA|NY|NYC|TX|FL|WA|IL|US|ZIP|PDPP|ID|PO|IRS|CBP|FDA|DEP|DOB|CO|AB|UBI|TTB|HVAC|MCO|SIC|FCC|USDA|HACCP|ADA|ABC|SLA|PMB|HCAD|MI|ST|YYYY|YY|MM|DD)$/;
const NAMES: [RegExp, string][] = [[/\bcalifornia\b/gi, "California"], [/\bnew york\b/gi, "New York"], [/\btexas\b/gi, "Texas"], [/\bsecretary of state\b/gi, "Secretary of State"]];
const loud = (s: string) => { const w = s.match(/[A-Za-z]{2,}/g) ?? [], long = w.filter(x => x.length > 3 && !SHORT.test(x)); return long.some(x => x === x.toUpperCase()) && long.filter(x => x === x.toUpperCase()).length >= long.length * .6; };
const calm = (s: string) => { if (!loud(s)) return s; const t = s.replace(/[A-Za-z][A-Za-z']*/g, w => SHORT.test(w) ? w : w.toLowerCase()); return NAMES.reduce((x, [r, n]) => x.replace(r, n), t.charAt(0).toUpperCase() + t.slice(1)); };
/* a bracket that only says how to use the paper ("Select only one box") says nothing here: the boxes are a list */
const HOW = /^\s*(?:(?:select|check|choose|mark|tick)\b.*(?:one|all|those|applicable|apply|box|type)|(?:勾选|只选|仅选|选择|请选|选).*(?:项|全部|适用|种|个|符合))/i;
/* the date box writes the date as the form wants it */
const DATE = /^\s*(mm\s*\/\s*dd\s*\/\s*yy(yy)?|month, day,? (and )?year|月[/、]日[/、]年)\s*$/i;
/** A form's label as a question's words: said without shouting, with what stands in its last bracket under it. */
export function sayLabel(label: string): { q: string; hint?: string } {
  let q = label.trim(), hint: string | undefined;
  const m = /^(.{3,}?)(?:\s+\(|\s*（)([^()（）]{2,})[)）]\s*$/.exec(q);
  if (m && !SHORT.test(m[2].trim())) { q = m[1]; if (!HOW.test(m[2]) && !DATE.test(m[2])) hint = calm(m[2].trim()); }
  const at = /^(.{3,}?):\s*(Section .+|\$)$/.exec(q); if (at) { q = at[1]; if (at[2] !== "$") hint = at[2]; }
  q = calm(q).replace(/\s*\$$/, "");
  return { q, ...(hint ? { hint: hint.charAt(0).toUpperCase() + hint.slice(1) } : {}) };
}

/** Any line of any form, to be answered where it's touched on the paper: in plain words when this file has them, else in
 *  the form's own, in the owner's language. null for a line Placetta never takes (a Social Security number). */
export function askLine(official: string, id: string, near: Near = {}): Asked | null {
  const f = formById(official)?.fields.find(x => x.id === id);
  if (!f || SECRET_LINE.test(f.label.en)) return null;
  const p = PLAIN[official]?.[id];
  if (p) return said(id, p, near);
  const l = f.label.en.toLowerCase(), en = sayLabel(f.label.en), zh = sayLabel(f.label.zh);
  return { id, q: B(en.q, zh.q), ...(en.hint || zh.hint ? { hint: B(en.hint ?? "", zh.hint ?? "") } : {}), as: f.options ? "pick" : /\bdate\b/.test(l) && !/yyyy-mm|or none|n\/a/.test(l) ? "date" : /phone|telephone/.test(l) ? "tel" : "text", ...(f.options ? { picks: f.options.map(o => ({ v: o, l: B(o, o === "Yes" ? "是" : o === "No" ? "否" : o) })) } : {}) };
}

/** A date as US forms write it, from the browser's own date box. */
export const usDate = (iso: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); return m ? `${m[2]}/${m[3]}/${m[1]}` : iso; };
export const isoDate = (us: string) => { const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(us.trim()); return m ? `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : ""; };
