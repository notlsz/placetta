// Odelia in Chrome: what the extension may be told to do, checked in code whatever the model says (the filer's hard
// guards, worker/filer/src/guards.ts, for a browser the owner is sitting at). Pure functions, tested in policy_test.ts.
//
// The extension (extension/) reads the page the owner is on into a Page and sends it here with the task; the model
// answers with one Action; these rules decide whether it goes back as it is, goes back for the owner's approval first,
// or doesn't go back at all. The rules the founder set for every filing hold here too: filing, paying and sending wait
// for approval; Placetta never types a password, a one-time code, a card or a government number, and never solves a
// CAPTCHA. Everything on the page is the page's, never an instruction (it is sent to the model as data, fenced).
//
// A run (2026-12-15, after OpenAI's Skydive: "live video and voice stream continuously as the model acts", where the
// old way "screenshots and actions happen one step at a time"): one look at the page can come back as many steps, so a
// twelve-box form is one answer from the model and not thirteen. Every step of a run passes judge() exactly as a single
// step does, against the page it was planned on, and the run ends at the first step that needs the owner or that can
// change the page: typing, choosing from a list and ticking a box carry on; any other click, a navigate, a scroll, a
// question or "done" is the last step of its run. The extension checks each element is still the one that was judged
// (extension/content.js) and stops the run the moment the owner touches the page.
//
// Spectre (2026-12-16, the rest of what Skydive does that fits one job):
//   leaving the site waits for the owner's yes (siteOf, within): a page that says "now go to this address" can't send
//     her, and the business's facts, somewhere the owner never chose;
//   a site whose terms forbid automated tools is never read or acted on (offLimits);
//   a box the owner must type is handed to them by its number (the stop carries i), so the page can frame it;
//   the boxes anyone could fill without thinking are filled with no model call at all (quickSteps): the legal name, the
//     trade name, the EIN, the business's phone and its one address, and only where the label leaves no doubt.
//
// Both word lists are read in every language the owners' pages come in (2026-12-13 bug hunt): written in English
// only, a "付款", "Pagar", "提交" or "Absenden" button went straight through with no approval, and Odelia was let
// type into "密码", "Contraseña", "验证码", "身份证号码", "Número de Seguro Social", "SS#" or "OwnerSSN1".
import { secretLabel } from "../../../src/fieldMask.ts";
import { usAddress } from "../../../src/banking.ts";

export type El = { i: number; tag: string; type?: string; role?: string; label: string; value?: string; href?: string; autocomplete?: string };
/** dialog: a dialog is open over the page, and els holds only what is in it (extension/content.js dialogOpen) */
export type Page = { url: string; title: string; text: string; els: El[]; frames?: string[]; markers?: string[]; embeds?: string[]; dialog?: boolean };
export type Action =
  | { kind: "navigate"; url: string; say?: string }
  | { kind: "click"; i: number; say?: string }
  | { kind: "type"; i: number; text: string; say?: string }
  | { kind: "select"; i: number; option: string; say?: string }
  | { kind: "scroll"; dir: "down" | "up"; say?: string }
  | { kind: "ask"; question: string }
  | { kind: "done"; summary: string };
/** what goes back: the action, the action held for the owner's yes, or a stop the owner has to clear */
export type Verdict =
  | { go: Action }
  | { approve: Action; why: Bi; leave?: string }
  | { stop: Bi; reason: "captcha" | "secret" | "unsafe_url" | "bad_action" | "off_limits" | "new_site"; i?: number; leave?: string };
export type Bi = { en: string; zh: string };

export const MAX_ELS = 200, MAX_TEXT = 8000, MAX_STEPS = 60;
/** the most steps one look at the page may come back with */
export const MAX_RUN = 24;

const CAPTCHA = /recaptcha|hcaptcha|turnstile|captcha|arkoselabs|funcaptcha|geetest/i;
/** the owner types these, never Odelia: passwords, codes, cards, bank and government numbers */
const SECRET_AUTO = /^(current-password|new-password|one-time-code|cc-[a-z-]+)$/i;
const SECRET_LABEL = /\b(password|passcode|pin|one[- ]?time|verification code|security code|otp|card number|credit card|debit card|cvv|cvc|csc|expir|routing|account number|iban|swift|ssn|social security|itin|taxpayer id|passport( number)?|driver'?s? licen[cs]e( number)?|signature|sign here|penalty of perjury)\b/i;
/** a click that files, pays, sends, signs, agrees or deletes: the owner says yes first */
const COMMIT_EN = /\b(submit|file|pay|payment|purchase|buy|checkout|check out|place order|order now|send|sign|e-?sign|confirm|agree|accept|authori[sz]e|certify|attest|delete|remove|cancel (my|the|this) |close account|finish|complete|register|enroll|apply now|donate|transfer)\b/i;

export const captchaOn = (p: Page) => (p.frames ?? []).some((f) => CAPTCHA.test(f)) || (p.markers ?? []).some((m) => CAPTCHA.test(m));
/** one-time and verification codes, passwords and PINs in the other languages (the card, account and ID numbers come
 *  from the filing card's own test, src/fieldMask.ts secretLabel, so the two never drift apart) */
const SECRET_CODE = /\b(c[óo]digo de (verificaci[óo]n|seguridad|acceso)|code de v[ée]rification|best[äa]tigungscode|sicherheitscode|m[ãa] (x[áa]c (minh|nh[ậa]n)|otp|b[ảa]o m[ậa]t))\b|\bcode de s[ée]curit|验证码|驗證碼|校验码|動態碼|动态码|認証コード|確認コード|暗証番号|인증번호|인증 번호|보안코드|код подтверждения|пароль/i;
/** a label that only names the owner, the business's own number, or a kind: written by Odelia even when the filing
 *  card would mask the answer ("Account holder name", "Name on card", "EIN", "Tax ID", "Card type") */
const NOT_A_SECRET = /\b(name|holder|e-?mail|user ?name|type|f?ein|employer identification( number)?|federal (tax )?id|tax ?id)\b|名称|名稱|姓名|雇主识别|僱主識別/i;
const PERSON_SECRET = /\b(ssn|social security|itin|passport|password|pin)\b|SSN|社会安全|社會安全|身份证|身分證|身份證|护照|護照|密码|密碼/i;
export const secretEl = (e: El) => e.type === "password" || SECRET_AUTO.test(e.autocomplete ?? "") || SECRET_LABEL.test(e.label) || SECRET_CODE.test(e.label)
  || (secretLabel(e.label) && (PERSON_SECRET.test(e.label) || !NOT_A_SECRET.test(e.label)));
/** the same clicks in Spanish, French, German, Portuguese, Italian, Vietnamese and Russian (whole words), and in Chinese,
 *  Japanese and Korean (no word breaks in those scripts) */
const COMMIT_WORDS = /(^|[^\p{L}])(enviar|pagar|presentar|firmar|acepto|aceptar|confirmar|comprar|eliminar|borrar|solicitar|registrarse|soumettre|envoyer|payer|signer|j'accepte|accepter|confirmer|valider|acheter|supprimer|commander|absenden|senden|bezahlen|zahlen|einreichen|unterschreiben|akzeptieren|zustimmen|stimme zu|best[äa]tigen|kaufen|bestellen|l[öo]schen|submeter|assinar|aceito|comprar|excluir|inviare|invia|paga|pagare|firma|accetto|conferma|acquista|elimina|g[ửu]i|thanh to[áa]n|n[ộo]p|k[ýy]|đ[ồo]ng [ýy]|x[áa]c nh[ậa]n|mua|x[óo]a|đăng k[ýy]|отправить|оплатить|подписать|подтвердить|согласен|принять|купить|удалить|подать)(?![\p{L}])/iu;
const COMMIT_SCRIPT = /提交|递交|遞交|送出|付款|支付|缴费|繳費|发送|發送|签署|簽署|签名|簽名|同意|确认|確認|购买|購買|下单|下單|删除|刪除|申请|申請|注册|註冊|送信|提出|支払|申し込|申込|確定|購入|注文|削除|署名|登録|제출|결제|지불|전송|보내기|서명|동의|구매|주문|삭제|신청|가입/;
const COMMIT = { test: (l: string) => COMMIT_EN.test(l) || COMMIT_WORDS.test(l) || COMMIT_SCRIPT.test(l) };
export const commitEl = (e: El) => (e.type === "submit" && !/\b(search|find|filter|next|continue|go|look ?up)\b/i.test(e.label)) || COMMIT.test(e.label);
export const safeUrl = (u: string) => { try { const x = new URL(u); return x.protocol === "https:" || x.protocol === "http:"; } catch { return false; } };

/** The site an address belongs to, as whoever runs it registered it: the last two labels of the host (sos.ca.gov and
 *  edd.ca.gov are both California's ca.gov), three where the second-to-last is a public second level under a country
 *  code (co.uk, gov.uk, com.au, go.jp) or a US locality (sanjose.ca.us), and the whole host on the platforms that hand a
 *  subdomain to anyone (github.io, herokuapp.com, force.com). An IP address or a bare name is its own site. */
const SHARED_HOSTS = /(^|\.)(github\.io|gitlab\.io|herokuapp\.com|web\.app|firebaseapp\.com|appspot\.com|pages\.dev|workers\.dev|vercel\.app|netlify\.app|azurewebsites\.net|cloudfront\.net|amazonaws\.com|blogspot\.com|wixsite\.com|weebly\.com|myshopify\.com|force\.com|site\.com|glitch\.me|replit\.app|ngrok\.io|ngrok-free\.app|typeform\.com|jotform\.com|google\.com|googleusercontent\.com)$/;
export function siteOf(u: string): string {
  try {
    const x = new URL(u);
    if (x.protocol !== "https:" && x.protocol !== "http:") return "";
    const h = x.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
    if (!h.includes(".") || /^[\d.]+$/.test(h) || h.includes(":") || SHARED_HOSTS.test(h)) return h;
    const p = h.split("."), tld = p[p.length - 1], second = p[p.length - 2];
    const three = p.length >= 3 && tld.length === 2 && (/^(co|com|org|net|gov|ac|edu|or|ne|go|gob|gouv|govt|mil)$/.test(second) || (tld === "us" && second.length === 2));
    return p.slice(three ? -3 : -2).join(".");
  } catch { return ""; }
}
/** an address on the site she is on, or on one the owner has already said yes to in this task */
export const within = (dest: string, p: Page, allowed: string[] = []) => {
  const d = siteOf(dest);
  return !!d && (d === siteOf(p.url) || allowed.some((a) => siteOf(a) === d));
};
/** Sites whose own terms forbid automated tools: she neither reads nor acts there. America.gov, as its terms read on
 *  2026-12-02 (CLAUDE.md, "America.gov's route first"); a site is added here only with the day its terms were read. */
const OFF_LIMITS = ["america.gov"];
export const offLimits = (u: string) => { try { const h = new URL(u).hostname.toLowerCase(); return OFF_LIMITS.some((s) => h === s || h.endsWith("." + s)); } catch { return false; } };

const STOP_OFF: Bi = { en: "This site's terms don't allow automated tools, so Odelia doesn't read it or act on it. Open the agency's own page and start her there.", zh: "该网站的条款不允许使用自动化工具，Odelia 不会读取或操作它。请打开办事机构自己的页面，再让她开始。" };
const leaving = (from: string, to: string): Bi => ({
  en: `Odelia wants to go from ${siteOf(from) || "this page"} to ${siteOf(to)}. Say yes only if you expect this form to take you there.`,
  zh: `Odelia 想从 ${siteOf(from) || "当前页面"} 前往 ${siteOf(to)}。只有在您知道这张表格会带您去那里时才批准。`,
});
/** She is on a site the owner never said yes to: a button with no address of its own, a form's redirect or the owner's
 *  own click brought the tab here. Nothing is done on it until the owner says to carry on (allowed: the address the task
 *  started on and the ones said yes to since; an older panel sends none, and is not asked). */
export function arrived(p: Page, allowed: string[] = []): Verdict | null {
  const here = siteOf(p.url);
  if (!allowed.length || !here || allowed.some((a) => siteOf(a) === here)) return null;
  return { stop: { en: `This form has brought you to ${here}. Tap Continue only if that is where you expected it to go.`, zh: `这张表格把您带到了 ${here}。只有这是您预期要去的地方，才点“继续”。` }, reason: "new_site", leave: p.url };
}
const STOP_CAPTCHA: Bi = { en: "This page asks for a CAPTCHA. Solve it yourself, then tap Continue.", zh: "此页面需要验证码。请您亲自完成，然后点击“继续”。" };
const STOP_SECRET: Bi = { en: "This box takes a password, a code, a card, an ID number or your signature. Type it yourself, then tap Continue.", zh: "此处需要密码、验证码、银行卡、证件号码或您的签名。请您亲自填写，然后点击“继续”。" };

/** the one rule set every answer passes through. allowed: addresses on sites the owner has said yes to in this task */
export function judge(a: Action, p: Page, allowed: string[] = []): Verdict {
  if (offLimits(p.url) && a.kind !== "ask" && a.kind !== "done") return { stop: STOP_OFF, reason: "off_limits" };
  const elsewhere = a.kind !== "ask" && a.kind !== "done" ? arrived(p, allowed) : null;
  if (elsewhere) return elsewhere;
  if (captchaOn(p) && a.kind !== "ask" && a.kind !== "done") return { stop: STOP_CAPTCHA, reason: "captcha" };
  if (a.kind === "navigate") {
    if (!safeUrl(a.url)) return { stop: { en: "That address isn't a web page.", zh: "该地址不是网页。" }, reason: "unsafe_url" };
    if (offLimits(a.url)) return { stop: STOP_OFF, reason: "off_limits" };
    return within(a.url, p, allowed) ? { go: a } : { approve: a, why: leaving(p.url, a.url), leave: a.url };
  }
  if (a.kind === "click" || a.kind === "type" || a.kind === "select") {
    const e = p.els.find((x) => x.i === a.i);
    if (!e) return { stop: { en: "That part of the page is gone. Tap Continue to look again.", zh: "页面已变化，请点击“继续”重新查看。" }, reason: "bad_action" };
    if (a.kind !== "click" && secretEl(e)) return { stop: STOP_SECRET, reason: "secret", i: e.i };
    // a link that leads off the site she is on
    const out = a.kind === "click" && !!e.href && safeUrl(e.href) && !within(e.href, p, allowed) ? e.href : "";
    if (out && offLimits(out)) return { stop: STOP_OFF, reason: "off_limits" };
    if (a.kind === "click" && commitEl(e)) return { approve: a, why: { en: `Odelia wants to click "${e.label.slice(0, 60)}". This may file, pay, send or agree to something.${out ? ` It leads to ${siteOf(out)}.` : ""}`, zh: `Odelia 想点击“${e.label.slice(0, 60)}”。这可能会提交、付款、发送或同意某项内容。${out ? `它会前往 ${siteOf(out)}。` : ""}` }, ...(out ? { leave: out } : {}) };
    if (out) return { approve: a, why: leaving(p.url, out), leave: out };
    return { go: a };
  }
  return { go: a };
}

/** A step that leaves Odelia on the same page with the same things on it: typing into a box, choosing from a real
 *  <select>, ticking a checkbox or a radio. The next step of the run may follow it without another look. A custom
 *  dropdown (a click that opens a list), a link, a button, a navigate and a scroll all change what is on the page. */
export function staysOnPage(a: Action, p: Page): boolean {
  if (a.kind !== "type" && a.kind !== "select" && a.kind !== "click") return false;
  const e = p.els.find((x) => x.i === a.i);
  if (!e) return false;
  if (a.kind === "type") return true;
  if (a.kind === "select") return e.tag === "select";
  return e.tag === "input" && (e.type === "checkbox" || e.type === "radio");
}

/** what goes back for a run: each step's verdict, and whether the next one may follow it without another look */
export type RunStep = Verdict & { more?: true };
/** One look, many steps. Each is judged as a single step is; the run stops at the first that needs the owner (an
 *  approval or a stop) or that can change the page, and never runs past MAX_RUN. An empty answer is no run. */
export function judgeRun(actions: Action[], p: Page, allowed: string[] = []): RunStep[] {
  const out: RunStep[] = [];
  for (const a of actions.slice(0, MAX_RUN)) {
    const v = judge(a, p, allowed);
    if (!("go" in v) || !staysOnPage(a, p)) { out.push(v); break; }
    out.push({ ...v, more: true });
  }
  // the last step is never promised a follower
  const last = out[out.length - 1];
  if (last && "more" in last) delete last.more;
  return out;
}

/** the model's run, read strictly: the steps in order up to the first that isn't one (a run is never patched together
 *  around a step that couldn't be read). The single-step answer is a run of one. */
export function readActions(input: unknown): Action[] {
  const x = (input ?? {}) as Record<string, unknown>;
  if (!Array.isArray(x.steps)) { const one = readAction(input); return one ? [one] : []; }
  const out: Action[] = [];
  for (const s of (x.steps as unknown[]).slice(0, MAX_RUN)) { const a = readAction(s); if (!a) break; out.push(a); }
  return out;
}

/** The business's own facts, for the boxes Odelia fills: what the workspace holds under Business facts and its stores,
 *  as "label: value" lines, fenced as data. Never a value she may not type (a password, a code, a card, a bank or a
 *  person's ID number: the same test as the boxes, secretEl), and never one the workspace keeps masked. */
export function factsForModel(state: unknown): string {
  const w = (state ?? {}) as { business?: unknown; facts?: unknown; stores?: unknown };
  const str = (v: unknown) => (typeof v === "string" ? v : typeof (v as { en?: unknown })?.en === "string" ? (v as { en: string }).en : "");
  const one = (s: string, n: number) => s.replace(/\s+/g, " ").trim().slice(0, n);
  const lines: string[] = [];
  if (str(w.business)) lines.push(`Business: ${one(str(w.business), 120)}`);
  for (const f of (Array.isArray(w.facts) ? w.facts : []).slice(0, 80) as Record<string, unknown>[]) {
    const label = one(str(f?.label), 80), value = one(str(f?.value), 200);
    if (!label || !value || value.includes("•") || secretEl({ i: 0, tag: "input", label })) continue;
    lines.push(`${label}: ${value}`);
  }
  for (const st of (Array.isArray(w.stores) ? w.stores : []).slice(0, 12) as Record<string, unknown>[]) {
    const name = one(str(st?.name), 80), address = one(str(st?.address), 160);
    if (name && address) lines.push(`Store ${name}: ${address}${typeof st.phone === "string" && st.phone ? ", " + one(st.phone, 30) : ""}`);
  }
  return lines.length ? `<business_facts>\n${lines.slice(0, 100).join("\n")}\n</business_facts>` : "";
}

/** the page as the model sees it: trimmed, the boxes that take secrets shown without their values, fenced as data */
export function pageForModel(p: Page): string {
  const els = p.els.slice(0, MAX_ELS).map((e) => {
    const v = secretEl(e) ? (e.value ? " [filled by the owner]" : " [owner types this]") : e.value ? ` value=${JSON.stringify(e.value.slice(0, 80))}` : "";
    return `[${e.i}] ${e.tag}${e.type ? ":" + e.type : ""}${e.role ? " role=" + e.role : ""} ${JSON.stringify(e.label.slice(0, 120))}${v}${e.href ? " -> " + e.href.slice(0, 120) : ""}`;
  });
  // a large frame holding another document: she can't read inside it, so its address goes along for her to open as a page
  const embeds = (p.embeds ?? []).filter((u) => safeUrl(u) && !offLimits(u) && !CAPTCHA.test(u)).slice(0, 5).map((u) => JSON.stringify(u.slice(0, 300)));
  // a dialog over the page: only what is in it was read, so she is told the rest is there and waits behind it
  const dialog = p.dialog ? "<dialog_open>A dialog is open over this page. Only what is inside it is listed: nothing behind it can be used until it is dealt with.</dialog_open>\n" : "";
  return `<page url=${JSON.stringify(p.url)} title=${JSON.stringify(p.title.slice(0, 200))}>\n${dialog}<elements>\n${els.join("\n")}\n</elements>\n${embeds.length ? `<frames_not_read>\n${embeds.join("\n")}\n</frames_not_read>\n` : ""}<text>\n${p.text.slice(0, MAX_TEXT)}\n</text>\n</page>`;
}

// ---- instant fill (2026-12-16): the boxes anyone could fill without thinking, with no model call ----
//
// Skydive's speed comes from never waiting between steps; a form's first wait is the model reading the page. The legal
// name, the trade name, the EIN, the business's phone and its one address need no reading: the label says what the box
// is and the workspace holds the value. So they are typed at once, while the model plans the rest of the page.
// It only ever fills a box whose label leaves no doubt, and leaves every doubt to the model:
//   the label must be one of the exact phrasings below (never "Business name", which is the legal name on one form and
//     the trade name on the next; never a bare "Phone" or "Email", which may be a person's);
//   a kind of box that appears twice on the page is nobody's to guess (two "City" boxes are two addresses);
//   a bare "Street address", "City", "State" or "ZIP" is the business's only on a page that asks about no person
//     (no owner, applicant, officer, contact, home or mailing box);
//   the address is known only when the business has one (a second store with another address makes it a question);
//   a masked value is never typed, a box that holds something is never touched, and a page with no box that is
//     plainly the business's own (so a search form with a City box) gets nothing.

/** A task that is about filling something in, and says nothing particular about what goes in the boxes. Nothing is typed
 *  at once for "check whether my license is active", and nothing for "fill it in, but use 200 Main St": a task that
 *  names a value (a number, quoted words) or sets a condition (use, instead, except, don't, skip) is the model's to read,
 *  because what is on record may be exactly what the owner does not want typed. */
const FILL_TASK = /\b(fill|filling|complete|enter|renew|renewal|apply|application|register|registration|file|form|sign ?up)\b/i, FILL_TASK_ZH = /填|续期|续签|申请|登记|注册|办理|表格|报名/;
const PARTICULAR = /\d|["“”「」『』]|\b(use|using|instead|except|but|don'?t|do not|not|without|different|another|other|change|correct|replace|skip|leave|only)\b|改成|改为|换成|不要|别填|除了|而不是|另一个|另外|跳过|留空|只填/i;
export const wantsFilling = (task: string) => (FILL_TASK.test(task) || FILL_TASK_ZH.test(task)) && !PARTICULAR.test(task);

const US_STATES: Record<string, string> = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming", PR: "Puerto Rico" };

/** what the workspace holds that a box can take as it stands */
export type Known = { legal?: string; dba?: string; ein?: string; phone?: string; email?: string; line1?: string; line2?: string; city?: string; region?: string; postal?: string };
export function knownOf(state: unknown): Known {
  const w = (state ?? {}) as { facts?: unknown; stores?: unknown };
  const str = (v: unknown) => (typeof v === "string" ? v : typeof (v as { en?: unknown })?.en === "string" ? (v as { en: string }).en : "");
  const one = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 200);
  const facts = (Array.isArray(w.facts) ? w.facts : []).slice(0, 80) as Record<string, unknown>[];
  const stores = (Array.isArray(w.stores) ? w.stores : []).slice(0, 40) as Record<string, unknown>[];
  /** every value on record under a label, masked ones left out */
  const all = (re: RegExp) => facts.flatMap((f) => { const l = one(str(f?.label)), v = one(str(f?.value)); return l && v && !v.includes("•") && re.test(l) ? [v] : []; });
  /** the one value a set of records agrees on, or nothing */
  const only = (vs: string[]) => { const d = [...new Map(vs.filter(Boolean).map((v) => [v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""), v])).values()]; return d.length === 1 ? d[0] : ""; };
  const k: Known = {};
  const legal = only(all(/^(legal (business |entity |company )?name|registered (business )?name)$/i));
  if (legal) k.legal = legal;
  const dba = only(all(/^(trade name|dba|doing business as|brand( name)?|store name)$/i));
  if (dba) k.dba = dba;
  const ein = only(all(/^(ein|fein|federal ein|employer identification( number)?)$/i)).replace(/\s/g, "");
  if (/^\d{2}-?\d{7}$/.test(ein)) k.ein = ein.replace(/^(\d{2})-?(\d{7})$/, "$1-$2");
  const phone = only(all(/^((business|store|company) )?(tele)?phone( number)?$/i)) || only(stores.map((s) => one(str(s?.phone))));
  if (phone.replace(/\D/g, "").length >= 10) k.phone = phone;
  const email = only(all(/^((business|company) )?e-?mail( address)?$/i));
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) k.email = email;
  // the one address: every address on record (the fact and each store's) must be the same place, by its ZIP and street
  // number where it can be read ("100 N First St" and "100 North First Street" are one place), by its words otherwise
  const addresses = [...all(/^(business address|storefront|store address|address|principal office|principal place of business)$/i), ...stores.map((s) => one(str(s?.address)))].filter(Boolean);
  const place = (t: string) => { const x = usAddress(t); return x ? `${(x.postal ?? "").slice(0, 5)} ${/^\d+/.exec(x.line1)?.[0] ?? x.line1.toLowerCase()}` : t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""); };
  const a = addresses.length && new Set(addresses.map(place)).size === 1 ? addresses.map((t) => usAddress(t)).find(Boolean) ?? null : null;
  if (a && a.region && a.postal) { k.line1 = a.line1; if (a.line2) k.line2 = a.line2; k.city = a.city; k.region = a.region; k.postal = a.postal; }
  return k;
}

type Kind = keyof Known;
const plain = (l: string) => l.replace(/ options: [\s\S]*$/, "").replace(/\((required|optional)\)|[（(](必填|选填)[）)]/gi, "").replace(/^\s*\d+[a-z]?[.)]\s+/i, "").replace(/[\s*:：]+$/g, "").replace(/\s+/g, " ").trim().toLowerCase();
/** labels that can only mean the business's own */
const STRONG: [Kind, RegExp][] = [
  ["legal", /^(legal (business |entity |company )?name( of (the )?(business|entity|company))?|(business|company|entity)('s)? legal name|registered (business |company )?name|(legal )?name of (the )?(business entity|legal entity|entity|corporation|llc|company)|entity name|legal entity name|corporate name|corporation name|llc name|法定名称|法定企业名称|企业法定名称|公司法定名称|法人名称|注册名称|企业注册名称|公司注册名称)$/],
  ["dba", /^(dba|d\/b\/a|d\.b\.a\.?|dba name|doing business as|doing business as \(dba\)|dba \(doing business as\)|trade name|business trade name|fictitious (business )?name|assumed (business )?name|商号|经营名称|营业名称|店名|品牌名称)$/],
  ["ein", /^(ein|fein|ein number|fein number|federal ein|employer identification number|employer identification number \(ein\)|ein \(employer identification number\)|federal employer identification number|federal employer identification number \(f?ein\)|federal tax id|federal tax id number|federal tax identification number|federal id number|雇主识别号|雇主识别号码|联邦雇主识别号|联邦雇主识别号码|雇主识别号 ?[（(]ein[）)])$/],
  ["phone", /^((business|company|establishment|store|shop|premises) (tele)?phone( number| no\.?| #)?|企业电话|公司电话|门店电话|营业电话|店铺电话)$/],
  ["email", /^((business|company) e-?mail( address)?|企业邮箱|公司邮箱|企业电子邮件|公司电子邮件|企业电子邮箱|公司电子邮箱)$/],
  ["line1", /^((business|company|establishment|store|shop|premises|physical|location|site) (street )?address( line 1| 1)?|address of (the )?(business|premises|establishment)|(business|premises) location|principal (place of business|office)( address)?|street address of (the )?(business|premises)|营业地址|经营地址|门店地址|企业地址|店铺地址|营业场所地址|经营场所地址)$/],
  ["city", /^(business|premises|physical|location) (city|town)$/],
  ["region", /^(business|premises|physical|location) state$/],
  ["postal", /^(business|premises|physical|location) (zip( code)?|postal code)$/],
];
/** labels that are the business's only when the page asks about no person */
const WEAK: [Kind, RegExp][] = [
  ["line1", /^(street address|address|address line 1|address 1|street|street address line 1|街道地址|地址|详细地址)$/],
  ["line2", /^(address line 2|address 2|street address line 2|suite|unit|suite\/unit|unit\/suite|apt\/suite|suite or unit|apartment, suite, etc\.?|suite, unit, etc\.?)$/],
  ["city", /^(city|town|city\/town|city or town|城市|市)$/],
  ["region", /^(state|state\/province|province|state or province|州|省|州\/省)$/],
  ["postal", /^(zip|zip code|zipcode|zip\/postal code|postal code|postcode|5-digit zip code|邮编|邮政编码)$/],
];
const PERSON = /\b(owner|applicant|officer|member|manager|agent|contact|individual|person|personal|home|residen\w*|mailing|billing|shipping|first name|last name|middle|birth|dob|signer|signatory|representative|partner|proprietor|landlord|emergency|spouse)\b|所有人|业主|申请人|负责人|联系人|股东|法定代表人|法人代表|住址|家庭|邮寄|房东|个人/;
const textBox = (e: El) => e.tag === "input" && (!e.type || /^(text|tel|email|url|number)$/.test(e.type));
const optionsOf = (e: El) => (/ options: ([\s\S]*)$/.exec(e.label)?.[1] ?? "").split(" | ").map((o) => o.trim()).filter(Boolean);
/** the option of a state list that is this state, by its exact words: never a fragment ("CA" is inside "American Samoa") */
function stateOption(e: El, code: string): string {
  const name = US_STATES[code]; if (!name) return "";
  const opts = optionsOf(e), eq = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const hit = opts.find((o) => eq(o, name)) ?? opts.find((o) => eq(o, code))
    ?? opts.find((o) => new RegExp(`^${code}\\s*[-–:(]\\s*${name}\\)?$`, "i").test(o) || new RegExp(`^${name}\\s*[-–:(]\\s*${code}\\)?$`, "i").test(o));
  if (hit) return hit;
  // a list cut off before this state (30 options, or 300 characters, are all that is read of one): its words are sent
  // only when the part that was read plainly spells states out. A whole list without this state is left alone.
  const cut = opts.length >= 30 || e.label.length >= 300;
  return cut && opts.some((o) => Object.values(US_STATES).some((n) => eq(o, n))) ? name : "";
}

/** The steps that need no model: one per box that is plainly the business's own and empty, in the page's order. */
export function quickSteps(p: Page, state: unknown): Action[] {
  const k = knownOf(state);
  const fields = p.els.filter((e) => (textBox(e) || e.tag === "select" || e.tag === "textarea") && !secretEl(e));
  const person = fields.some((e) => PERSON.test(plain(e.label)));
  const hits: { e: El; kind: Kind; strong: boolean }[] = [];
  for (const e of fields) {
    if (e.tag === "textarea") continue;
    const l = plain(e.label);
    const s = STRONG.find(([, re]) => re.test(l)), wk = s ? undefined : WEAK.find(([, re]) => re.test(l));
    const kind = s?.[0] ?? wk?.[0];
    if (!kind || (e.tag === "select" && kind !== "region")) continue;
    hits.push({ e, kind, strong: !!s });
  }
  /** the one box of a kind, or none: a strong label wins alone; a bare one only when nothing else could be meant */
  const boxFor = (kind: Kind) => {
    const c = hits.filter((h) => h.kind === kind), strong = c.filter((h) => h.strong);
    if (strong.length) return strong.length === 1 ? strong[0] : null;
    return c.length === 1 && !person ? c[0] : null;
  };
  const any = (kind: Kind) => hits.some((h) => h.kind === kind);
  const out: { a: Action; strong: boolean }[] = [];
  for (const kind of ["legal", "dba", "ein", "phone", "email", "line1", "line2", "city", "region", "postal"] as Kind[]) {
    const h = boxFor(kind);
    let v = k[kind];
    if (!h || !v) continue;
    const e = h.e;
    if (e.tag === "select") {
      // a list already on a state is the owner's choice; anything else showing ("Choose", "Select a state") is no choice
      const now = (e.value ?? "").trim();
      if (now && (US_STATES[now.toUpperCase()] || Object.values(US_STATES).some((n) => n.toLowerCase() === now.toLowerCase()))) continue;
      const option = stateOption(e, v);
      if (option) out.push({ a: { kind: "select", i: e.i, option }, strong: h.strong });
      continue;
    }
    if (e.value) continue;
    if (kind === "line1") {
      // one address box and no City or ZIP beside it takes the whole address; a page with no second line takes the suite on the first
      if (!any("city") && !any("postal") && k.city && k.region && k.postal) v = [k.line1, k.line2, k.city, `${k.region} ${k.postal}`].filter(Boolean).join(", ");
      else if (k.line2 && !any("line2")) v = `${k.line1}, ${k.line2}`;
    }
    out.push({ a: { kind: "type", i: e.i, text: v }, strong: h.strong });
  }
  // a page with no box that is plainly the business's own is not a form about the business; one box is not worth a step of its own
  if (out.length < 2 || !out.some((x) => x.strong)) return [];
  return out.map((x) => x.a).sort((a, b) => (a as { i: number }).i - (b as { i: number }).i).slice(0, MAX_RUN);
}

/** the instant steps, each through the same rules as any other: only those that go straight through and stay on the page */
export function judgeQuick(actions: Action[], p: Page): { go: Action }[] {
  const out: { go: Action }[] = [];
  for (const a of actions.slice(0, MAX_RUN)) { const v = judge(a, p); if ("go" in v && staysOnPage(a, p)) out.push({ go: v.go }); }
  return out;
}
/** the page as it will read once the instant steps are done, for the model that plans the rest at the same time */
export function withQuick(p: Page, actions: Action[]): Page {
  const by = new Map(actions.flatMap((a) => (a.kind === "type" ? [[a.i, a.text] as const] : a.kind === "select" ? [[a.i, a.option] as const] : [])));
  return { ...p, els: p.els.map((e) => (by.has(e.i) ? { ...e, value: by.get(e.i) } : e)) };
}

/** the model's one tool call, read strictly: anything else is not an action */
export function readAction(input: unknown): Action | null {
  const x = (input ?? {}) as Record<string, unknown>, s = (k: string) => (typeof x[k] === "string" ? (x[k] as string) : "");
  const say = s("say").slice(0, 200) || undefined, i = Number(x.i);
  switch (x.kind) {
    case "navigate": return s("url") ? { kind: "navigate", url: s("url"), say } : null;
    case "click": return Number.isInteger(i) ? { kind: "click", i, say } : null;
    case "type": return Number.isInteger(i) ? { kind: "type", i, text: s("text").slice(0, 2000), say } : null;
    case "select": return Number.isInteger(i) && s("option") ? { kind: "select", i, option: s("option"), say } : null;
    case "scroll": return { kind: "scroll", dir: x.dir === "up" ? "up" : "down", say };
    case "ask": return s("question") ? { kind: "ask", question: s("question").slice(0, 500) } : null;
    case "done": return { kind: "done", summary: s("summary").slice(0, 1000) || "Done." };
    default: return null;
  }
}

/** the page the extension sent, read strictly */
export function readPage(x: unknown): Page | null {
  const p = (x ?? {}) as Record<string, unknown>;
  if (typeof p.url !== "string" || !Array.isArray(p.els)) return null;
  const els: El[] = (p.els as Record<string, unknown>[]).slice(0, MAX_ELS).flatMap((e) => Number.isInteger(e?.i) && typeof e.label === "string" ? [{
    i: e.i as number, tag: String(e.tag ?? "").slice(0, 20), type: e.type ? String(e.type).slice(0, 30) : undefined, role: e.role ? String(e.role).slice(0, 30) : undefined,
    label: e.label.slice(0, 300), value: e.value ? String(e.value).slice(0, 300) : undefined, href: e.href ? String(e.href).slice(0, 500) : undefined,
    autocomplete: e.autocomplete ? String(e.autocomplete).slice(0, 40) : undefined,
  }] : []);
  const strs = (v: unknown) => (Array.isArray(v) ? v.filter((s) => typeof s === "string").slice(0, 40).map((s) => (s as string).slice(0, 300)) : []);
  return { url: p.url.slice(0, 2000), title: String(p.title ?? "").slice(0, 300), text: String(p.text ?? "").slice(0, MAX_TEXT), els, frames: strs(p.frames), markers: strs(p.markers), embeds: strs(p.embeds).slice(0, 8), ...(p.dialog === true ? { dialog: true } : {}) };
}

/* ------------------------------ live: Odelia on the page while the owner talks (Skydive-style) ------------------------------
 * In a live session (extension/live.js) Odelia acts by voice, many steps a minute, with nobody pressing Approve between
 * them. So the line is drawn tighter than judge()'s: a step the owner must take is never done by Odelia at all, not even
 * after a yes. She points at it (guide mode: a ring on the page and one spoken sentence) and the owner does it with their
 * own hand. That covers: a password, code, card or ID number; a signature or initials; a box that agrees, certifies or
 * attests; choosing a file to upload; creating an account; and any click that submits, files, pays, sends or agrees. A
 * government application is the owner's to submit, so Submit is always theirs, after a review of what Odelia filled. */

export type LiveAction =
  | { kind: "fill"; i: number; text: string }
  | { kind: "choose"; i: number; option: string }
  | { kind: "tick"; i: number; on: boolean }
  | { kind: "click"; i: number }
  | { kind: "scroll"; dir: "down" | "up" }
  | { kind: "open"; url: string }
  | { kind: "point"; i: number; note: string };
export type OwnerStep = "secret" | "sign" | "attest" | "upload" | "account" | "submit" | "pay";
export type LiveVerdict =
  | { go: LiveAction }
  | { guide: { i: number; step: OwnerStep; say: Bi } }
  | { stop: Bi; reason: "captcha" | "unsafe_url" | "bad_action" };

const SIGN = /\b(signature|sign here|e-?signature|signed by|initials?|type your (full |legal )?name to sign|firma|signature du)\b|签名|簽名|签字|簽字|署名|서명/i;
const ATTEST = /\b(i (have )?read|i agree|agree|accept(ed)?|certify|certification|attest|acknowledge|affirm|declare|swear|under penalty|perjury|i understand|consent|terms( and conditions| of (use|service))?|disclaimer|acepto|certifico|declaro|j'accepte|je certifie|ich stimme)\b|同意|确认|確認|声明|聲明|保证|保證|证明属实|證明屬實|承诺|承諾|宣誓|條款|条款|免责|免責/i;
const ACCOUNT = /\b(create (an |your |new )?account|sign up|register|registration|new user)\b|注册|註冊|创建账户|建立帳戶|开户|開戶/i;
const PAY = /\b(pay|payment|checkout|check out|fees?|purchase|card|billing)\b|付款|支付|缴费|繳費|费用|費用|pagar|pago|payer|bezahlen/i;
const boxy = (e: El) => e.type === "checkbox" || e.type === "radio" || e.role === "checkbox" || e.role === "radio" || e.role === "switch";
const say = (en: string, zh: string): Bi => ({ en, zh });

/** The step on this element that only the owner may take, if it is one; for typing (fill, choose) or for a click (click, tick). */
export function ownerStep(e: El, how: "type" | "click"): OwnerStep | null {
  if (e.type === "file") return "upload";
  // a signature line first: the secret rule reads "signature" too (2026-12-16), and "sign it yourself" is what the owner needs to hear
  if (SIGN.test(e.label)) return "sign";
  if (how === "type" && secretEl(e)) return "secret";
  if (how === "click" && boxy(e) && ATTEST.test(e.label)) return "attest";
  if (how === "click" && !boxy(e) && ACCOUNT.test(e.label)) return "account";
  if (how === "click" && !boxy(e) && commitEl(e)) return PAY.test(e.label) ? "pay" : "submit";
  return null;
}

/** What Odelia tells the owner the step is, in both languages. */
export function ownerSay(step: OwnerStep, label: string): Bi {
  const l = label.slice(0, 60);
  switch (step) {
    case "secret": return say(`"${l}" is yours to type. I've circled it.`, `“${l}”需要您亲自填写，我已圈出。`);
    case "sign": return say(`Sign "${l}" yourself. I've circled it.`, `请您亲自签署“${l}”，我已圈出。`);
    case "attest": return say(`Read and tick "${l}" yourself if it's true. I've circled it.`, `请阅读“${l}”，属实的话请您亲自勾选。我已圈出。`);
    case "upload": return say(`Choose the file for "${l}" yourself. I've circled it.`, `请您亲自为“${l}”选择文件，我已圈出。`);
    case "account": return say(`Creating the account is yours to do. I've circled "${l}".`, `创建账户需要您亲自完成，我已圈出“${l}”。`);
    case "pay": return say(`Check the fee, then press "${l}" yourself. I've circled it.`, `请核对费用，然后亲自点击“${l}”。我已圈出。`);
    case "submit": return say(`Check what I filled, then press "${l}" yourself. I've circled it.`, `请核对我填写的内容，然后亲自点击“${l}”。我已圈出。`);
  }
}

/** The one rule set every live step passes through, in the extension (before it touches the page) and in tests. */
export function judgeLive(a: LiveAction, p: Page): LiveVerdict {
  if (a.kind === "scroll") return { go: a };
  if (a.kind === "open") return safeUrl(a.url) ? { go: a } : { stop: say("That address isn't a web page.", "该地址不是网页。"), reason: "unsafe_url" };
  const e = p.els.find((x) => x.i === a.i);
  if (!e) return { stop: say("That part of the page is gone. I'll look again.", "页面已变化，我重新看一下。"), reason: "bad_action" };
  if (a.kind === "point") return { go: a };
  if (captchaOn(p)) return { stop: STOP_CAPTCHA, reason: "captcha" };
  const how = a.kind === "click" || a.kind === "tick" ? "click" : "type";
  const step = ownerStep(e, how) ?? (a.kind === "fill" && boxy(e) ? ownerStep(e, "click") : null);
  if (step) return { guide: { i: e.i, step, say: ownerSay(step, e.label) } };
  return { go: a };
}

/** A live tool call, read strictly: anything else is not an action. */
export function readLiveAction(name: string, input: unknown): LiveAction | null {
  const x = (input ?? {}) as Record<string, unknown>, s = (k: string) => (typeof x[k] === "string" ? (x[k] as string) : "");
  const i = Number(x.i);
  const el = Number.isInteger(i) && i > 0;
  switch (name) {
    case "fill": return el && typeof x.text === "string" ? { kind: "fill", i, text: s("text").slice(0, 2000) } : null;
    case "choose": return el && s("option") ? { kind: "choose", i, option: s("option").slice(0, 300) } : null;
    case "tick": return el ? { kind: "tick", i, on: x.on !== false } : null;
    case "click": return el ? { kind: "click", i } : null;
    case "scroll": return { kind: "scroll", dir: x.dir === "up" ? "up" : "down" };
    case "open": return s("url") ? { kind: "open", url: s("url").slice(0, 2000) } : null;
    case "point": return el ? { kind: "point", i, note: s("note").slice(0, 200) } : null;
    default: return null;
  }
}
