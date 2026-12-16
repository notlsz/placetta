// Odelia in Chrome: what the extension may be told to do, checked in code whatever the model says (the filer's hard
// guards, worker/filer/src/guards.ts, for a browser the owner is sitting at). Pure functions, tested in policy_test.ts.
//
// The extension (extension/) reads the page the owner is on into a Page and sends it here with the task; the model
// answers with one Action; these rules decide whether it goes back as it is, goes back for the owner's approval first,
// or doesn't go back at all. The rules the founder set for every filing hold here too: filing, paying and sending wait
// for approval; Placetta never types a password, a one-time code, a card or a government number, and never solves a
// CAPTCHA. Everything on the page is the page's, never an instruction (it is sent to the model as data, fenced).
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

// ---------------------------------------------------------------- Saudade (extension/src/plan.ts), 2026-12-16
// The panel fills a whole page at once. Where neither a kept map nor the rules can tell which approved field a box
// takes, it asks here once for the whole page ("map"): the model gets the boxes' labels and the approved fields'
// NAMES, never a value, and answers box to field. The panel turns the field into the value in the owner's own browser,
// through the filer's gate. "log" puts what Saudade did in the workspace's audit trail: which fields, how many boxes,
// how long; never a value.
export type MapBox = { k: string; label: string; name?: string; id?: string; type?: string; tag?: string; hint?: string; options?: string[] };
export const MAX_BOXES = 300, MAX_FIELDS = 120;

/** the boxes the panel sent, read strictly */
export function readBoxes(x: unknown): MapBox[] {
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  return (Array.isArray(x) ? x : []).slice(0, MAX_BOXES).flatMap((b: Record<string, unknown>) => {
    const k = s(b?.k, 160);
    if (!k) return [];
    const options = Array.isArray(b.options) ? b.options.filter((o) => typeof o === "string").slice(0, 60).map((o) => (o as string).slice(0, 80)) : undefined;
    return [{ k, label: s(b.label, 300), name: s(b.name, 80), id: s(b.id, 80), type: s(b.type, 30), tag: s(b.tag, 20), hint: s(b.hint, 200), ...(options?.length ? { options } : {}) }];
  });
}
/** the approved fields' names the panel sent: names only, read strictly */
export const readFields = (x: unknown): string[] => [...new Set((Array.isArray(x) ? x : []).filter((f) => typeof f === "string" && f.trim()).map((f) => (f as string).trim().slice(0, 120)))].slice(0, MAX_FIELDS);

const isSecretBox = (b: MapBox) => secretEl({ i: 0, tag: b.tag || "input", type: b.type, label: [b.label, b.name, b.id].filter(Boolean).join(" ") });

/** the page as the model sees it for a map: each box by its key, the field names, fenced as data; no secret box */
export function mapForModel(url: string, title: string, boxes: MapBox[], fields: string[]): string {
  const rows = boxes.filter((b) => !isSecretBox(b)).map((b) => `${JSON.stringify(b.k)}: ${JSON.stringify(b.label.slice(0, 160))}${b.name ? ` name=${JSON.stringify(b.name)}` : ""}${b.hint ? ` hint=${JSON.stringify(b.hint.slice(0, 100))}` : ""}${b.type ? ` type=${b.type}` : ""}${b.options?.length ? ` options=${JSON.stringify(b.options.slice(0, 20))}` : ""}`);
  return `<page url=${JSON.stringify(url.slice(0, 500))} title=${JSON.stringify(title.slice(0, 200))}>\n<boxes>\n${rows.join("\n")}\n</boxes>\n</page>\n<approved_fields>\n${fields.map((f) => JSON.stringify(f)).join("\n")}\n</approved_fields>`;
}

/** the model's map, read strictly: a key that is a box sent, a field that is approved, never a secret box */
export function readPairs(input: unknown, boxes: MapBox[], fields: string[]): { k: string; field: string }[] {
  const x = (input ?? {}) as { pairs?: unknown };
  const byKey = new Map(boxes.map((b) => [b.k, b])), ok = new Set(fields), seen = new Set<string>();
  return (Array.isArray(x.pairs) ? x.pairs : []).flatMap((p: Record<string, unknown>) => {
    const k = typeof p?.k === "string" ? p.k : "", field = typeof p?.field === "string" ? p.field : "";
    const b = byKey.get(k);
    if (!b || !ok.has(field) || seen.has(k) || isSecretBox(b)) return [];
    seen.add(k);
    return [{ k, field }];
  });
}

/** whether the workspace's owner turned Odelia in Chrome off, everywhere or on this site (workspaces.state) */
export function chromeOff(state: unknown, url: string): Bi | null {
  const s = (state ?? {}) as { chromeOff?: unknown; chromeSites?: unknown };
  if (s.chromeOff === true) return { en: "Odelia in Chrome is off for this workspace. An owner can turn it on in Settings.", zh: "此工作区已关闭浏览器中的 Odelia。所有者可以在设置中开启。" };
  let host = "";
  try { host = new URL(url).hostname.toLowerCase(); } catch { /* no page */ }
  const sites = Array.isArray(s.chromeSites) ? s.chromeSites.filter((x) => typeof x === "string").map((x) => (x as string).toLowerCase()) : [];
  if (host && sites.some((x) => host === x || host.endsWith("." + x))) return { en: `Odelia in Chrome is off on ${host} for this workspace.`, zh: `此工作区已在 ${host} 上关闭浏览器中的 Odelia。` };
  return null;
}

export type LogKind = "fill" | "map" | "undo" | "next" | "submit" | "takeover" | "stop";
/** one line of the audit trail for what Saudade did: the site, the fields' names and counts, never a value */
export function logRow(kind: LogKind, url: string, fields: string[], boxes: number, ms: number, calls: number): { action: Bi; object: Bi; detail: Record<string, unknown> } {
  let host = "";
  try { host = new URL(url).hostname; } catch { /* no page */ }
  const A: Record<LogKind, Bi> = {
    fill: { en: `Odelia filled ${boxes} boxes in Chrome`, zh: `Odelia 在浏览器中填写了 ${boxes} 个栏目` },
    map: { en: "Odelia read a new form in Chrome", zh: "Odelia 在浏览器中读取了一份新表格" },
    undo: { en: `Odelia's last fill in Chrome was undone (${boxes} boxes)`, zh: `已撤销 Odelia 在浏览器中的上一次填写（${boxes} 个栏目）` },
    next: { en: "Odelia went to the form's next page in Chrome", zh: "Odelia 在浏览器中进入了表格的下一页" },
    submit: { en: "You approved submitting a form in Chrome", zh: "您批准了在浏览器中提交表格" },
    takeover: { en: "You took over from Odelia in Chrome", zh: "您在浏览器中接手了 Odelia 的操作" },
    stop: { en: "You stopped Odelia in Chrome", zh: "您在浏览器中停止了 Odelia" },
  };
  return { action: A[kind], object: { en: host || "a page", zh: host || "网页" }, detail: { host, fields: fields.slice(0, 60).map((f) => f.slice(0, 80)), boxes, ms: Math.round(ms * 10) / 10, model_calls: calls } };
}
