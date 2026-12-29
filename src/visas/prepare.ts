/* A visa application, prepared the moment the traveler's trip details are in, with no account (the founder,
   2026-12-20: "make filing visas work without even logging in"). Pure: the visa function runs it on the thank-you
   page's details and sends the result back to the page and to the traveler's inbox; the app's portal forms
   (src/forms/visaPortals.ts) take their lines from VISA_LINES, so the two can't ask different questions.

   What it gives: the government's own form to open, every line of it answered from what the traveler told us, in the
   order the form asks, and what stays the traveler's own: the passport number (typed on the government's page, never
   here), the declaration (theirs to read and accept), the fee (paid to the government) and a CAPTCHA if the portal has
   one. A line we have no answer for is said plainly, never guessed. Nothing is submitted: Placetta never presses send
   on a government form for a traveler.

   No imports but a type, so the Deno function and the app's bundle read the same file. */
import type { Checked } from "./checked.ts";
import { personName } from "../personName.ts";

export type Pair = [string, string];
/** The lines an online visa application asks, the same on every portal Placetta prepares for, in the order they ask. */
export const VISA_LINES: { id: string; en: string; zh: string; options?: string[]; hint?: Pair }[] = [
  { id: "vp_surname", en: "Surname, as in the passport", zh: "姓（与护照一致）" },
  { id: "vp_given", en: "Given names, as in the passport", zh: "名（与护照一致）" },
  { id: "vp_sex", en: "Sex", zh: "性别", options: ["Male", "Female"] },
  { id: "vp_dob", en: "Date of birth (YYYY-MM-DD)", zh: "出生日期（年-月-日）" },
  { id: "vp_pob", en: "Place of birth", zh: "出生地" },
  { id: "vp_nationality", en: "Nationality (as in the passport)", zh: "国籍（与护照一致）" },
  { id: "vp_passport", en: "Passport number", zh: "护照号码", hint: ["Written by the applicant on the portal's own page, never typed here.", "由申请人在官方网站页面上亲自填写，不在此处输入。"] },
  { id: "vp_issued", en: "Passport issue date (YYYY-MM-DD)", zh: "护照签发日期（年-月-日）" },
  { id: "vp_expires", en: "Passport expiry date (YYYY-MM-DD)", zh: "护照有效期至（年-月-日）" },
  { id: "vp_purpose", en: "Purpose of the trip", zh: "出行目的", options: ["Tourism", "Business", "Visiting family or friends", "Conference or event", "Transit"] },
  { id: "vp_arrive", en: "Intended arrival date (YYYY-MM-DD)", zh: "计划抵达日期（年-月-日）" },
  { id: "vp_leave", en: "Intended departure date (YYYY-MM-DD)", zh: "计划离开日期（年-月-日）" },
  { id: "vp_entry", en: "Port of entry (airport, land or sea crossing)", zh: "入境口岸（机场、陆路或海路口岸）" },
  { id: "vp_stay", en: "Address during the stay (hotel or host)", zh: "停留期间地址（酒店或接待方）" },
  { id: "vp_job", en: "Occupation and employer", zh: "职业及工作单位" },
  { id: "vp_home", en: "Home address", zh: "家庭住址" },
  { id: "vp_email", en: "Email address", zh: "电子邮箱" },
  { id: "vp_phone", en: "Phone number", zh: "电话号码" },
];

/** What the thank-you page asks, checked by the visa function (supabase/functions/visa/order.ts tripDetails). */
export type Trip = {
  name: string; born: string; arrive: string; leave?: string; purpose: string; stay: string; phone: string; note?: string;
  surname?: string; given?: string; sex?: string; pob?: string; issued?: string; expires?: string; job?: string; home?: string; entry?: string;
};
export type Prepared = {
  /** where it goes in: the government's online form when Placetta has it, or the page that says how to apply */
  where: { url: string; online: boolean; agency: Pair };
  /** every line of the form, answered, in the form's order; `yours` marks a line the traveler writes themselves */
  lines: { id: string; label: Pair; value: string; yours?: Pair }[];
  /** what the government's own pages say for this passport, when the trip was one Odelia read first (src/visas/checked.ts) */
  rule?: { say: Pair; quote: string; url: string; /** found in a search engine's copy of the page */ via?: "search" }[];
  /** what to have at hand while filling it in */
  attach: Pair[];
  /** the steps, in order, ending where Placetta stops: the traveler submits and pays on the government's page. A third
   *  value is the address the step opens. */
  steps: (Pair | [string, string, string])[];
  /** something to know or fix before applying (a passport that runs out too soon) */
  warn: Pair[];
  /** what has to be settled before it can be sent, and by whom: `purpose` (this visa isn't known to cover why they're
   *  going) and `passport` (it ends before the trip does) are the traveler's, on the order's own page; `rule` (no page
   *  says yet whether this passport needs a visa) settles by the order's day, or the fee goes back by itself */
  blocks: ("purpose" | "passport" | "rule")[];
  /** a cover letter in the traveler's name, for a visa applied for on paper or at a counter: theirs to read and sign */
  letter?: string;
  /** how many lines Odelia answered, of the lines that aren't the traveler's by design */
  filled: number; of: number;
  /** nothing left to settle: the order is ready the moment it is prepared. A line nobody gave is said beside it and can
   *  be added on the page; it holds nothing up, and no order waits for a person (docs/VISAS.md, "From paid to decided") */
  ready: boolean;
};

const PURPOSE: Record<string, Pair> = {
  tourism: ["Tourism", "旅游"], business: ["Business", "商务"], family: ["Visiting family or friends", "探亲访友"],
  transit: ["Transit", "过境"], study: ["Study", "学习"], other: ["Other", "其他"],
};
const SEX: Record<string, Pair> = { male: ["Male", "男"], female: ["Female", "女"] };
/** A name as the passport's machine-readable line writes it, the way every visa portal asks for it: Latin capitals,
 *  accents dropped (José → JOSE), spaces, hyphens and apostrophes kept. */
export const passportLetters = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "SS").replace(/[ØøÆæŒœŁł]/g, (c) => ({ Ø: "O", ø: "O", Æ: "AE", æ: "AE", Œ: "OE", œ: "OE", Ł: "L", ł: "L" } as Record<string, string>)[c]).toUpperCase().replace(/\s+/g, " ").trim();
const months = (from: string, to: string) => {
  const a = new Date(from + "T00:00:00Z"), b = new Date(to + "T00:00:00Z");
  return (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()) - (b.getUTCDate() < a.getUTCDate() ? 1 : 0);
};
/** "Mei Chen" as given and surname when the page sent only the whole name: the surname as src/personName.ts
 *  reads it ("Smith Jr." whole), and the traveler sees both and can correct them. */
const split = (t: Trip): [string, string] => {
  if (t.surname && t.given) return [t.surname, t.given];
  const n = personName(t.name);
  return n.given ? [n.family, n.given] : [t.name, ""];
};

export function prepareVisa(o: {
  route: { name: Pair | string[]; url: string; agency: Pair | string[]; portal?: string; business?: boolean };
  passport: Pair | string[]; email: string | null; trip: Trip;
  /** the free form that government asks of every visitor before landing (src/visas/arrival.ts arrivalCard) */
  card?: { say: { en: string; zh: string }; url: string } | null;
  /** what Odelia read for this passport on that government's own pages */
  checked?: Checked | null;
  /** a trip she reads the rule for first, and hasn't finished: the answers are kept, and nobody is told to apply yet */
  unread?: boolean;
}): Prepared {
  const t = o.trip, [s0, g0] = split(t), surname = passportLetters(s0), given = passportLetters(g0), online = !!o.route.portal;
  const NONE: Pair = ["Not given yet: write it on the form", "尚未提供：请在表格上填写"];
  const value: Record<string, string> = {
    vp_surname: surname, vp_given: given, vp_sex: t.sex ? (SEX[t.sex]?.[0] ?? "") : "", vp_dob: t.born, vp_pob: t.pob ?? "",
    vp_nationality: o.passport[0], vp_issued: t.issued ?? "", vp_expires: t.expires ?? "",
    vp_purpose: PURPOSE[t.purpose]?.[0] ?? "", vp_arrive: t.arrive, vp_leave: t.leave ?? "", vp_entry: t.entry ?? "",
    vp_stay: t.stay, vp_job: t.job ?? "", vp_home: t.home ?? "", vp_email: o.email ?? "", vp_phone: t.phone,
  };
  const lines: Prepared["lines"] = VISA_LINES.map((l) => {
    if (l.id === "vp_passport") return { id: l.id, label: [l.en, l.zh], value: "", yours: ["You type this on the government's page. Placetta never asks for it.", "由你在政府网站页面上填写，快哉从不索取。"] };
    const v = value[l.id] ?? "";
    return v ? { id: l.id, label: [l.en, l.zh], value: v } : { id: l.id, label: [l.en, l.zh], value: "", yours: NONE };
  });
  const by = lines.filter((l) => l.id !== "vp_passport");
  const warn: Pair[] = [], blocks: Prepared["blocks"] = [];
  const covers = (word: RegExp) => word.test(`${o.route.name[0]} ${o.route.name[1] ?? ""}`);
  if (t.expires) {
    const end = t.leave || t.arrive;
    if (t.expires <= end) blocks.push("passport"), warn.push(["Your passport runs out before the trip ends. Renew it before applying: no visa is issued on it.", "护照在行程结束前到期。请先换发护照再申请：过期护照无法签发签证。"]);
    else if (months(end, t.expires) < 6) warn.push(["Your passport runs out less than six months after the trip. Many countries refuse entry on that: check the government's page, or renew first.", "护照在行程结束后不足六个月到期。许多国家会因此拒绝入境：请查看政府官方页面，或先换发护照。"]);
  }
  // she read that government's pages and none of them says whether this passport needs a visa: not ready until one does
  if (o.checked && !o.checked.facts.some((f) => f.answers)) blocks.push("rule"), warn.push(["Those pages don't say whether your passport needs a visa, so don't apply yet. If it isn't confirmed by the day your order is due, your fee comes back in full by itself.", "这些页面没有写明你的护照是否需要签证，请先不要申请。如果到备好日期仍无法确认，服务费会自动全额退还。"]);
  if (o.unread) blocks.push("rule");
  // let in without a visa, for fewer days than this trip: said with the number, since the page beside it says "no visa"
  const days = o.checked?.way && "days" in o.checked.way ? o.checked.way.days : undefined, stay = t.leave ? Math.round((Date.parse(t.leave) - Date.parse(t.arrive)) / 864e5) + 1 : 0;
  if (days && stay > days) warn.push([`Your passport goes in without a visa for up to ${days} days, and your trip is ${stay}. Apply for the longer stay, or shorten the trip.`, `你的护照免签停留最多 ${days} 天，而你的行程是 ${stay} 天。请申请更长的停留，或缩短行程。`]);
  // what the visa is for, checked against why they're going. A trip the route doesn't say it covers is the traveler's to
  // settle, at once, on the page: another reason for going, or the fee back
  if (t.purpose === "business" && !o.route.business && !covers(/business|商务/i))
    blocks.push("purpose"), warn.push(["Odelia couldn't confirm this visa covers a business trip.", "Odelia 无法确认此签证是否涵盖商务出行。"]);
  if (t.purpose === "study") blocks.push("purpose"), warn.push(["A visitor visa covers a short course at most, and Odelia couldn't confirm it covers yours.", "访客签证最多只涵盖短期课程，Odelia 无法确认是否涵盖你的课程。"]);
  if (t.purpose === "transit" && !covers(/transit|过境/i)) blocks.push("purpose"), warn.push(["Many countries have a transit visa of their own, or none for a short connection. Odelia couldn't confirm this one covers yours.", "许多国家有单独的过境签证，短暂转机则可能免签。Odelia 无法确认此签证是否涵盖你的中转。"]);
  const attach: Pair[] = [["Your passport's photo page, a clear scan", "护照资料页，清晰扫描件"], ["A recent passport-style photo", "近期证件照"]];
  if (o.route.business || t.purpose === "business") attach.push(["For business: the invitation letter from the company you're visiting", "商务出行：所拜访公司出具的邀请函"]);
  if (t.purpose === "family") attach.push(["For a family visit: your host's name, address and phone", "探亲访友：接待人的姓名、地址和电话"]);
  // an embassy's or consulate's file: what they ask for beyond the form, said as what it is, since each names its own list
  if (!online) attach.push(["The cover letter below, signed by you", "下方的说明信，由你本人签名"], ["Whatever else the government's page lists. Many ask for bookings, bank statements or travel insurance", "政府官方页面列出的其他材料。许多国家会要求提供预订单、银行流水或旅行保险"]);
  const steps: Prepared["steps"] = online ? [
    ["Open the government's form, above.", "打开上方的政府官方表格。"],
    ["Press your button on the form, or copy each answer into the line with the same name.", "在表格页面点一下你的按钮，或将每一项答案复制到名称相同的栏目中。"],
    ["Type your passport number yourself, and attach the passport page and photo.", "亲自填写护照号码，并上传护照资料页和照片。"],
    ["Read the declaration, accept it if it's true, and pay the government's fee on its page.", "阅读声明，如属实则确认，并在政府页面支付官方费用。"],
    ["Come back here and press \"I've sent it\". Odelia keeps the date and the application number, and what to do next.", "回到本页，点“我已提交”。Odelia 会记下日期和申请编号，并告诉你接下来做什么。"],
  ] : [
    ...(o.route.url ? [["Read the government's page, above: it says where this visa is applied for.", "先阅读上方的政府官方页面：页面说明在哪里申请此签证。"] as Pair] : []),
    ["Use these answers on its form, line for line.", "按栏目逐项使用这些答案填写其表格。"],
    ["Write your passport number yourself, and bring or attach the passport page and photo.", "亲自填写护照号码，并携带或上传护照资料页和照片。"],
    ["Sign the declaration if it's true, and pay the government's fee where it says.", "如声明属实请签署，并按页面说明支付官方费用。"],
    ["Come back here and press \"I've sent it\". Odelia keeps the date and what to do next.", "回到本页，点“我已提交”。Odelia 会记下日期，并告诉你接下来做什么。"],
  ];
  // the visa isn't the last thing asked: a traveler with an approved one still fills this in before landing
  if (o.card) steps.push([`Before landing: ${o.card.say.en}`, `落地前：${o.card.say.zh}`, o.card.url]);
  return {
    where: { url: o.route.portal || o.route.url, online, agency: [o.route.agency[0], o.route.agency[1] ?? o.route.agency[0]] },
    ...(o.checked ? { rule: o.checked.facts.map((f) => ({ say: [f.say_en, f.say_zh] as Pair, quote: f.quote, url: f.url, ...(f.via ? { via: f.via } : {}) })) } : {}),
    lines, attach, steps, warn, filled: by.filter((l) => l.value).length, of: by.length,
    blocks: [...new Set(blocks)], ...(online ? {} : { letter: coverLetter(t, `${given} ${surname}`.trim(), o.passport[0], o.route.name[0], o.email) }),
    ready: !blocks.length,
  };
}

/** The letter an embassy or consulate reads first: who, why, when, where. Only what the traveler said; what only they can
 *  vouch for (the passport number, who pays) is left as a blank for them, and they sign it. In English; the page says
 *  to put it in another language where that government asks for one. */
function coverLetter(t: Trip, name: string, passport: string, visa: string, email: string | null): string {
  const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  const why = { tourism: "as a tourist", business: "for business meetings", family: "to visit family or friends", transit: "in transit", study: "for a short course", other: "for a short visit" }[t.purpose] ?? "for a short visit";
  const dates = t.leave ? `I plan to arrive on ${day(t.arrive)} and leave on ${day(t.leave)}.` : `I plan to arrive on ${day(t.arrive)}.`;
  return ["To the visa officer,", `I am applying for this visa: ${visa}. I am travelling ${why}, on a passport of this country: ${passport}. My passport number is ____________.`,
    `${dates} I will stay at: ${t.stay}.${t.job ? ` My occupation: ${t.job}.` : ""}`, "My trip is paid for by ____________.", "The documents your page asks for are with this letter. Thank you for considering my application.",
    ["Yours faithfully,", "", "____________ (signature)", name, ...(t.home ? [t.home] : []), t.phone, ...(email ? [email] : [])].join("\n")].join("\n\n");
}

/** The prepared application as plain text, for the traveler's email. */
/** page: the order's own page, where on a computer one button types these answers into the government's form
 *  (src/fillPage.ts). */
export function preparedText(p: Prepared, l: 0 | 1, place: string, ref: string, page?: string): string {
  const head = l ? `你的${place}签证申请已由 Odelia 准备好（订单 ${ref}）。` : `Odelia has prepared your ${place} visa application (order ${ref}).`;
  const where = !p.where.url ? "" : l ? `${p.where.online ? "政府在线表格" : "政府官方页面"}：${p.where.url}` : `${p.where.online ? "The government's online form" : "The government's page"}: ${p.where.url}`;
  const typed = page && p.where.online && p.where.url ? (l ? `在电脑上不用逐项复制：打开 ${page} ，一个按钮就会把这些答案填进政府的表格。` : `On a computer you don't have to copy anything: open ${page} and one button types these answers into the government's form.`) : "";
  // what that government says for this passport, each sentence with the page it is on
  const rule = p.rule?.length ? `${l ? "政府官方页面的规定：" : "What the government's own pages say:"}\n${p.rule.map((r) => `- ${r.say[l]} ${r.url}${r.via ? (l ? "（来自搜索结果，请打开原文确认）" : " (found in a search: open it to confirm)") : ""}`).join("\n")}` : "";
  const rows = p.lines.map((x) => `${x.label[l]}${l ? "：" : ": "}${x.value || x.yours![l]}`).join("\n");
  const steps = p.steps.map((s, i) => `${i + 1}. ${s[l]}${s[2] ? ` ${s[2]}` : ""}`).join("\n");
  const warn = p.warn.map((w) => w[l]).join("\n");
  const have = (l ? "准备好：\n" : "Have at hand:\n") + p.attach.map((a) => `- ${a[l]}`).join("\n");
  const letter = p.letter ? `${l ? "说明信（英文，请填写空白处并签名）：" : "Your cover letter (fill in the blanks and sign it):"}\n\n${p.letter}` : "";
  const end = l ? "政府收费直接付给政府。快哉从不代你提交，也从不索取护照号码。直接回复本邮件即可联系我们。" : "The government's fee is paid to the government. Placetta never submits for you and never asks for your passport number. Reply to this email to reach us.";
  return [head, warn, where, typed, rule, `${l ? "你的答案：" : "Your answers:"}\n${rows}`, have, `${l ? "步骤：" : "Steps:"}\n${steps}`, letter, end].filter(Boolean).join("\n\n");
}
