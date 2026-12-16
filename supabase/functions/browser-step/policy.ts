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
// Both word lists are read in every language the owners' pages come in (2026-12-13 bug hunt): written in English
// only, a "付款", "Pagar", "提交" or "Absenden" button went straight through with no approval, and Odelia was let
// type into "密码", "Contraseña", "验证码", "身份证号码", "Número de Seguro Social", "SS#" or "OwnerSSN1".
import { secretLabel } from "../../../src/fieldMask.ts";

export type El = { i: number; tag: string; type?: string; role?: string; label: string; value?: string; href?: string; autocomplete?: string };
export type Page = { url: string; title: string; text: string; els: El[]; frames?: string[]; markers?: string[] };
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
  | { approve: Action; why: Bi }
  | { stop: Bi; reason: "captcha" | "secret" | "unsafe_url" | "bad_action" };
export type Bi = { en: string; zh: string };

export const MAX_ELS = 200, MAX_TEXT = 8000, MAX_STEPS = 60;
/** the most steps one look at the page may come back with */
export const MAX_RUN = 24;

const CAPTCHA = /recaptcha|hcaptcha|turnstile|captcha|arkoselabs|funcaptcha|geetest/i;
/** the owner types these, never Odelia: passwords, codes, cards, bank and government numbers */
const SECRET_AUTO = /^(current-password|new-password|one-time-code|cc-[a-z-]+)$/i;
const SECRET_LABEL = /\b(password|passcode|pin|one[- ]?time|verification code|security code|otp|card number|credit card|debit card|cvv|cvc|csc|expir|routing|account number|iban|swift|ssn|social security|itin|taxpayer id|passport( number)?|driver'?s? licen[cs]e( number)?)\b/i;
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

const STOP_CAPTCHA: Bi = { en: "This page asks for a CAPTCHA. Solve it yourself, then tap Continue.", zh: "此页面需要验证码。请您亲自完成，然后点击“继续”。" };
const STOP_SECRET: Bi = { en: "This box takes a password, a code, a card or an ID number. Type it yourself, then tap Continue.", zh: "此处需要密码、验证码、银行卡或证件号码。请您亲自填写，然后点击“继续”。" };

/** the one rule set every answer passes through */
export function judge(a: Action, p: Page): Verdict {
  if (captchaOn(p) && a.kind !== "ask" && a.kind !== "done") return { stop: STOP_CAPTCHA, reason: "captcha" };
  if (a.kind === "navigate") return safeUrl(a.url) ? { go: a } : { stop: { en: "That address isn't a web page.", zh: "该地址不是网页。" }, reason: "unsafe_url" };
  if (a.kind === "click" || a.kind === "type" || a.kind === "select") {
    const e = p.els.find((x) => x.i === a.i);
    if (!e) return { stop: { en: "That part of the page is gone. Tap Continue to look again.", zh: "页面已变化，请点击“继续”重新查看。" }, reason: "bad_action" };
    if (a.kind !== "click" && secretEl(e)) return { stop: STOP_SECRET, reason: "secret" };
    if (a.kind === "click" && commitEl(e)) return { approve: a, why: { en: `Odelia wants to click "${e.label.slice(0, 60)}". This may file, pay, send or agree to something.`, zh: `Odelia 想点击“${e.label.slice(0, 60)}”。这可能会提交、付款、发送或同意某项内容。` } };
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
export function judgeRun(actions: Action[], p: Page): RunStep[] {
  const out: RunStep[] = [];
  for (const a of actions.slice(0, MAX_RUN)) {
    const v = judge(a, p);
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
  return `<page url=${JSON.stringify(p.url)} title=${JSON.stringify(p.title.slice(0, 200))}>\n<elements>\n${els.join("\n")}\n</elements>\n<text>\n${p.text.slice(0, MAX_TEXT)}\n</text>\n</page>`;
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
  return { url: p.url.slice(0, 2000), title: String(p.title ?? "").slice(0, 300), text: String(p.text ?? "").slice(0, MAX_TEXT), els, frames: strs(p.frames), markers: strs(p.markers) };
}
