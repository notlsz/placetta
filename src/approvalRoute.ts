import { B, type Bi } from "./bi";
import type { Application, Approval } from "./model";
import { BY_HAND, SECRET_LINE } from "./guard";
import { money } from "./time";
import { formById } from "./forms/registry";
import { expediteOptions } from "./forms/expedite";
import { fasterLine } from "./forms/speed";
import ROUTES from "./forms/filingRoutes.json";
import STEPS from "./forms/filingSteps.json";

/* Who files it and how long the agency takes, on every approval card: from data Placetta already keeps, never a guess.
   Who: the form's first-try route (src/forms/filingRoutes.json, written with docs/FILING_COVERAGE.md by
   scripts/filing-coverage.mjs from supabase/functions/file/destinations.ts). A form with no route of its own, or one the
   registry doesn't have, Odelia prepares with a packet and the business sends, and the card says so; a form whose
   route is "specialist" a Placetta specialist files by hand.
   How long: the agency's own published processing time from the registry (src/forms), else the application's estimate
   when it states one. With neither, the card says nothing about time. Pure: NeedRow and the approval sheet render it,
   scripts/review-fixes-test.ts tests it. */

/* notReady: the agency's site is known, but automatic filing isn't switched on for the form (its sign-off or on-behalf
   rule isn't confirmed, supabase/functions/file/destinations.ts notReady). The card says the person submits it, never
   that Odelia files it. A form with no entry, or an entry this file doesn't know, is "team": prepared, the business sends. */
/* faxSigned, emailSigned: the agency needs ink but takes a copy; the owner signs the page (Placetta mails it to them
   with one tap) and uploads a photo, and Odelia faxes or emails it. kitReturn: the agency wants the original by mail;
   Placetta mails the owner the page with a return envelope addressed to the agency, and the owner signs and posts it. */
/* specialist: no route Odelia may use on her own (a state whose pages refuse automated reading, a country's registry):
   a Placetta specialist files it by hand, white glove (supabase/functions/file/logic.ts whiteGlove). */
export type RouteKind = "portal" | "email" | "fax" | "mail" | "owner" | "faxSigned" | "emailSigned" | "kitReturn" | "ownerSigns" | "notReady" | "specialist" | "team";
const KINDS = new Set<RouteKind>(["portal", "email", "fax", "mail", "owner", "faxSigned", "emailSigned", "kitReturn", "ownerSigns", "notReady", "specialist", "team"]);
const BY_ID = ROUTES as Record<string, string>;
/** The steps that stay the person's on a route Placetta sends (scripts/filing-coverage.mjs): "pay", the agency's fee on
 *  its own site, which the portal worker always hands back. */
const STEPS_BY_ID = STEPS as Record<string, string[]>;

const WHO: Record<RouteKind, Bi> = {
  portal: B("Odelia files online", "Odelia 在线提交"),
  email: B("Odelia files online", "Odelia 在线提交"),
  fax: B("Odelia faxes it", "Odelia 传真提交"),
  mail: B("Odelia mails it", "Odelia 邮寄提交"),
  faxSigned: B("You sign it, then Odelia faxes it", "您签字后，Odelia 传真提交"),
  emailSigned: B("You sign it, then Odelia emails it", "您签字后，Odelia 通过邮件提交"),
  kitReturn: B("Odelia mails you the page and a return envelope; you sign and post it", "Odelia 把表格和回邮信封寄给您，您签字后寄出"),
  owner: B("Odelia prepares it and you send it", "Odelia 准备好，由您寄出"),
  ownerSigns: B("Odelia prepares it, you sign and send it", "Odelia 准备好，由您签字寄出"),
  notReady: B("Odelia prepares it and you submit it on the agency's site", "Odelia 准备好，由您在机构网站上提交"),
  specialist: B("A Placetta specialist files it for you", "由快哉专员为您提交"),
  team: B("Odelia prepares it and you send it", "Odelia 准备好，由您提交"),
};

/** What else the card says: the person's own step on a route Odelia sends, or why Odelia doesn't send it. */
const STEP: Record<string, Bi> = {
  pay: B("You pay the agency's fee on its site", "您在机构网站上自行支付规费"),
  notReady: B("Automatic filing isn't switched on for this form yet", "这份表格尚未开通自动提交"),
};

/** The route kind for an application's form: only a kind this file knows, else "team". */
export const routeOf = (app?: Pick<Application, "official">): RouteKind => {
  const k = app?.official && Object.prototype.hasOwnProperty.call(BY_ID, app.official) ? BY_ID[app.official] : undefined;
  return k && KINDS.has(k as RouteKind) ? (k as RouteKind) : "team";
};

/** The person's own steps on this form's route (only on a route Odelia sends; a known step only). */
export function personSteps(app?: Pick<Application, "official">): Bi[] {
  const k = routeOf(app);
  if (k === "notReady") return [STEP.notReady];
  if (k !== "portal" || !app?.official) return [];
  const steps = Object.prototype.hasOwnProperty.call(STEPS_BY_ID, app.official) ? STEPS_BY_ID[app.official] : [];
  return (Array.isArray(steps) ? steps : []).filter((s) => s === "pay").map((s) => STEP[s]);
}

/** Who does what between the yes and the agency, by this form's own route (src/approvalRoute.ts): the card says how this
 *  one is filed, never a list of the ways a form can be. */
const BY_ROUTE: Record<RouteKind, (site: string) => Bi[]> = {
  portal: site => [B(`Odelia files it on ${site} and saves the confirmation`, `Odelia 在 ${site} 上提交，并保存回执`), B("If the site asks for a CAPTCHA, an identity check or a payment, you're asked to do that one step", "如网站要求验证码、身份验证或付款，会请您完成这一步")],
  email: () => [B("Odelia emails it to the agency and saves the confirmation", "Odelia 通过邮件提交给机构，并保存回执")],
  fax: () => [B("Odelia faxes it to the agency and saves the confirmation", "Odelia 传真给机构，并保存回执")],
  mail: () => [B("Odelia sends it to the agency by certified mail and saves the tracking", "Odelia 用挂号信寄给机构，并保存寄件记录")],
  faxSigned: () => [B("You sign the page by hand and send back a photo of it", "您在表格上手写签字，并拍照传回"), B("Odelia faxes it to the agency and saves the confirmation", "Odelia 传真给机构，并保存回执")],
  emailSigned: () => [B("You sign the page by hand and send back a photo of it", "您在表格上手写签字，并拍照传回"), B("Odelia emails it to the agency and saves the confirmation", "Odelia 通过邮件提交给机构，并保存回执")],
  kitReturn: () => [B("Odelia mails you the page with a return envelope", "Odelia 把表格和回邮信封寄给您"), B("You sign it and post it to the agency", "您签字后寄给机构")],
  owner: () => [B("Odelia prepares it, ready to send, and you send it to the agency", "Odelia 准备好，由您寄给机构")],
  ownerSigns: () => [B("Odelia prepares it, ready to sign, and you sign it and send it to the agency", "Odelia 准备好，由您签字后寄给机构")],
  notReady: site => [B(`Odelia prepares it, and you submit it on ${site}`, `Odelia 准备好，由您在 ${site} 上提交`)],
  specialist: () => [B("A Placetta specialist files it for you and saves the confirmation", "由快哉专员为您提交，并保存回执")],
  team: () => [B("Odelia prepares it, ready to send, and you send it to the agency", "Odelia 准备好，由您提交给机构")],
};
/** What happens on approval, as the form stands now: said again when an answer leaves less for the pen (`readied`). */
export function doesFor(a: Application): Bi[] {
  const fee = a.fees.reduce((t, f) => t + f.amount, 0), site = a.source.label || a.agency.en, hand = a.fields.filter(f => BY_HAND.test(f.value)), kind = routeOf(a), way = BY_ROUTE[kind](site);
  // what the pen is for is said before the page leaves, never after it
  const leaves = /^(email|fax|mail|faxSigned|emailSigned|kitReturn)$/.test(kind) ? way.length - 1 : way.length;
  return [
    B("Placetta checks it against the agency's current requirements", "快哉对照机构现行要求逐项核对"),
    ...way.slice(0, leaves),
    ...(hand.length === 1 && SECRET_LINE.test(hand[0].label.en) ? [B("When you sign, you write in the Social Security number yourself. Placetta never stores it", "签字时由您本人手写社会安全号。快哉从不保存")]
      : hand.length ? [B(`When you sign, you write the ${hand.length} line${hand.length === 1 ? "" : "s"} left to your pen${hand.some(f => SECRET_LINE.test(f.label.en)) ? ", such as the Social Security number" : ""}`, `签字时，您手写留给您的 ${hand.length} 栏${hand.some(f => SECRET_LINE.test(f.label.en)) ? "，例如社会安全号" : ""}`)] : []),
    ...way.slice(leaves),
    ...(fee ? [B(`The agency's fee (about ${money(fee, a.currency)}) is paid by you directly to the agency, through the payment link we send`, `机构费用（约 ${money(fee, a.currency)}）由您通过我们发送的付款链接直接支付给机构`)] : []),
    B("The receipt and every status change appear here", "收据和每次状态变化都会显示在这里"),
  ];
}

/** What the plan's open items are, by who acts (M6, the plan card): only from the route data above, never a guess.
 *  sends: a route Odelia submits on (portal, email, fax, mail; a fax after the owner signs counts too).
 *  staff: no route Odelia may use on her own, so a Placetta specialist files it by hand (white glove).
 *  yours: Odelia prepares it and the business (or its notary or lawyer) submits it, including a form whose automatic
 *  filing isn't switched on. unsure: Odelia doesn't claim the step at all yet (abstain): ask the office it names.
 *  A step the owner does alone (a certificate, insurance) isn't counted. */
export function planSplit(apps: Pick<Application, "official" | "status" | "abstain" | "yours" | "specialist">[]): { sends: number; staff: number; yours: number; unsure: number } {
  const open = apps.filter((a) => a.status !== "approved" && !a.yours);
  const out = { sends: 0, staff: 0, yours: 0, unsure: 0 };
  for (const a of open) {
    if (a.abstain) { out.unsure++; continue; }
    const k = routeOf(a);
    if (!a.specialist && (k === "portal" || k === "email" || k === "fax" || k === "mail" || k === "faxSigned" || k === "emailSigned")) out.sends++;
    else if (!a.specialist && k === "specialist") out.staff++;
    else out.yours++;
  }
  return out;
}

/** The plan card's line for that split, in plain words; null when nothing is open. */
export function planSplitLine(s: { sends: number; staff?: number; yours: number; unsure: number }): Bi | null {
  const staff = s.staff ?? 0;
  if (!s.sends && !staff && !s.yours && !s.unsure) return null;
  const en: string[] = [], zh: string[] = [];
  if (s.sends) { en.push(`Odelia can submit ${s.sends} for you once you approve`); zh.push(`${s.sends} 项经您批准后可由 Odelia 提交`); }
  if (staff) { en.push(`a Placetta specialist files ${staff} for you by hand`); zh.push(`${staff} 项由快哉专员为您人工提交`); }
  if (s.yours) { en.push(`${s.yours} she prepares for you to send`); zh.push(`${s.yours} 项由她准备、由您提交`); }
  if (s.unsure) { en.push(`${s.unsure} she can't confirm yet, so she names who to ask`); zh.push(`${s.unsure} 项尚无法确认，她会告诉您该问哪个机构`); }
  return B(`${en.join("; ")}.`.replace(/^./, (c) => c.toUpperCase()), `${zh.join("；")}。`);
}

/** An estimate that states no time is no estimate ("To be confirmed", "The agency doesn't publish a processing time"). */
const SAYS_NO_TIME = /^(to be confirmed|待确认)$|doesn'?t publish|未公布|no published/i;

/** The agency's time for an application: the registry's published one, else its own estimate; undefined when neither
 *  states a time. */
export function expectedTime(app?: RouteApp): Bi | undefined {
  // the expedite the owner chose, in the agency's words
  const x = app?.expedite ? expediteOptions(app.official).find(o => o.id === app.expedite) : undefined;
  if (x) return B(`${x.label.en}: ${x.turnaround.en}`, `${x.label.zh}：${x.turnaround.zh}`);
  const f = app?.official ? formById(app.official) : undefined;
  if (f?.takes && !SAYS_NO_TIME.test(f.takes.en)) return f.takes;
  if (app?.est && app.est.en.trim() && !SAYS_NO_TIME.test(app.est.en)) return app.est;
  return undefined;
}

/** The agency's time as a line of its own: "Usually takes about 3 weeks" for a length of time, the agency's own sentence as
 *  it is otherwise. Until 2026-12-24 the licence's steps read "Usually takes Often issued the same day." */
export function takesSaid(est: Bi): Bi {
  const en = est.en.trim(), zh = est.zh.trim();
  return B(/^(about|around|up to|a few|average|\d)/i.test(en) ? `Usually takes ${en.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}` : en,
    /^(约|大约|最长|最多|数|\d)/.test(zh) ? `通常需要${zh.replace(/^(\d)/, " $1")}` : zh);
}

/** What an approval card says under its title about who acts and how long it takes. null: a card with no filing (an
 *  upload is the owner's own step). */
/** What the route line reads from a step: its form, the agency's time and the owner's expedite. A step saved before the
 *  time was recorded (or a test's bare form id) has no est, and gets no time line rather than an invented one. */
export type RouteApp = Pick<Application, "official"> & { est?: Application["est"]; expedite?: string };
export function approvalRoute(a: Pick<Approval, "kind">, app?: RouteApp, today = new Date().toISOString().slice(0, 10)): { who: Bi; time?: Bi; steps?: Bi[]; faster?: Bi } | null {
  if (a.kind === "file") {
    const steps = personSteps(app);
    // the agency's paid expedite tiers, when its own page states them and the quote is current (src/forms/speed.ts)
    const faster = fasterLine(app?.official ? formById(app.official) : undefined, today);
    return { who: WHO[routeOf(app)], time: expectedTime(app), ...(steps.length ? { steps } : {}), ...(faster ? { faster } : {}) };
  }
  if (a.kind === "send") return { who: B("Odelia sends it once you approve", "您批准后由 Odelia 发送") };
  if (a.kind === "pay") return { who: B("You pay the agency on its own page", "您在机构官网直接付款") };
  return null;
}
