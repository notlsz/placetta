// Odelia in Chrome: what the extension may be told to do, checked in code whatever the model says (the filer's hard
// guards, worker/filer/src/guards.ts, for a browser the owner is sitting at). Pure functions, tested in policy_test.ts.
//
// The extension (extension/) reads the page the owner is on into a Page and sends it here with the task; the model
// answers with one Action; these rules decide whether it goes back as it is, goes back for the owner's approval first,
// or doesn't go back at all. The rules the founder set for every filing hold here too: filing, paying and sending wait
// for approval; Placetta never types a password, a one-time code, a card or a government number, and never solves a
// CAPTCHA. Everything on the page is the page's, never an instruction (it is sent to the model as data, fenced).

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
const COMMIT = /\b(submit|file|pay|payment|purchase|buy|checkout|check out|place order|order now|send|sign|e-?sign|confirm|agree|accept|authori[sz]e|certify|attest|delete|remove|cancel (my|the|this) |close account|finish|complete|register|enroll|apply now|donate|transfer)\b/i;

export const captchaOn = (p: Page) => (p.frames ?? []).some((f) => CAPTCHA.test(f)) || (p.markers ?? []).some((m) => CAPTCHA.test(m));
export const secretEl = (e: El) => e.type === "password" || SECRET_AUTO.test(e.autocomplete ?? "") || SECRET_LABEL.test(e.label);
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
