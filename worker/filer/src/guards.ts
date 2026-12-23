// Hard guards, enforced in code whatever the model says. Pure functions over the page state, so they're tested
// without a browser.
import type { Payload } from "./types.ts";
import { addressBox, addressParts, derivedFor, exactFits, othersPart, partsCover, shownOnPage, siteCountry, STATES, type Derived, type FieldText } from "./derive.ts";

export type Control = {
  selector: string; tag: string; type: string; label: string; name: string; id: string;
  autocomplete: string; value: string; options?: string[]; checked?: boolean;
  /** The choice a dropdown shows, when its value is only the site's code for it. */
  shown?: string;
  /** the field's own hint, placeholder or title when it isn't the label ("dd.mm.yyyy"); the most characters it takes */
  hint?: string; max?: number;
  /** can't be worked right now; the form won't go on without it; made of plain elements, not a real form control */
  off?: boolean; required?: boolean; drawn?: boolean;
  /** the question a radio or checkbox answers (its fieldset's legend, its group's name): "Yes" alone says nothing */
  group?: string;
};
/** What a control holds, as a person reads it: a dropdown's shown choice, not the site's code for it. Empty when nothing is
 *  chosen, by its value ("Choose one" has none) or by its words (Angular's empty line has the value "0: null"). */
export const heldBy = (c: Pick<Control, "value" | "shown">) => (c.shown === undefined ? c.value : c.value && c.shown ? c.shown : "");
export type PageState = {
  url: string; title: string; headings: string[]; controls: Control[];
  buttons: { selector: string; text: string; off?: boolean; row?: string }[]; links: { selector: string; text: string; href: string }[];
  text: string; frames: string[]; markers: string[];
  /** Text on the page a person wouldn't see (tiny, transparent, same colour as its background, off-screen). */
  hidden?: string[];
};

export type Stop = { reason: "captcha" | "identity" | "payment" | "secret_number" | "code" | "account" | "declaration"; en: string; zh: string };

/** A page that makes a new account on the agency's site: a password typed twice, or a registration heading with a
 *  password box. Such a page goes to the owner, except while the worker makes the business's own account under its agent
 *  authority (account.ts, run.ts makeAccount); Placetta never makes a person's own identity account (ID.me, Login.gov). */
const REGISTER = /\b(create (an |your )?account|register (an |for an )?account|new (user|account) registration|sign ?up)\b/i;
export function makesAccount(s: PageState): boolean {
  const pw = s.controls.filter((c) => c.type === "password").length;
  const confirm = s.controls.some((c) => /confirm|re-?enter|repeat|verify/i.test(describeControl(c)) && c.type === "password");
  const heads = [s.title, ...s.headings].join(" ");
  // a sign-in page that also offers "Sign up" is a sign-in page
  return pw >= 2 || confirm || (pw >= 1 && REGISTER.test(heads) && !/\b(sign ?in|log ?in)\b/i.test(heads));
}

const CAPTCHA_FRAME = /recaptcha|hcaptcha|challenges\.cloudflare\.com|turnstile|arkoselabs|funcaptcha/i;
const CAPTCHA_MARK = /g-recaptcha|h-captcha|cf-turnstile|captcha/i;
const ID_HOST = /(^|\.)(id\.me|login\.gov)$/i;
const CARD = /\b(card|cvv|cvc|csc|security code|expir|routing|account number|acct|iban|bank account)\b|^cc-/i;
// a passport number in the languages the visa portals use (src/visaPlaybooks.ts: Benin's and Chad's pages are French).
// \b is ASCII-only, so Cyrillic stands outside it; German compounds ("Kinderreisepass", "Reisepassnummer", "Passnummer")
// have no boundary, so they stand outside it too (2026-12-06: "Номер паспорта", "Número do passaporte" and
// "Reisepassnummer" slipped past).
const SECRET = /\b(ssn|social security|itin|taxpayer identification|passport|passeport|pasaporte|passaporto|passaporte|pa(ss|ß)[- ]?nr)\b|reisepa(ss|ß)|pa(ss|ß)-?nummer|паспорт|护照号|護照號|旅券番号/i;
/** A date or number that belongs to a passport or another document, not to a card: "Passport expiry date" and
 *  "Date d'expiration de votre passeport" are never the fee (2026-12-04, the visa portals). */
const DOCUMENT = /passport|passeport|pasaporte|passaporto|passaporte|reisepa(ss|ß)|pa(ss|ß)-?nummer|паспорт|护照|travel document|document de voyage|visa\b|permit|licen[cs]e|id card|identity/i;
const CODE = /one-time|verification code|security code sent|sms code|text message code|enter the code/i;

const describeControl = (c: Control) => `${c.label} ${c.name} ${c.id}`.trim();

/** An invisible reCAPTCHA (the Texas Comptroller's sign-in carries one) asks nothing of anyone: it's a score the page
 *  checks in the background, with no box to tick and no picture to pick. Its anchor frame says size=invisible and its
 *  marks are the badge and the hidden response field. Nothing is solved or touched either way; if the page then shows a
 *  real challenge (a visible anchor, a challenge frame, a widget), that is a CAPTCHA and goes to the person. */
const INVISIBLE_ANCHOR = /recaptcha\/(enterprise|api2)\/anchor\?[^#]*\bsize=invisible\b/i;
const INVISIBLE_MARK = /^(grecaptcha-badge|grecaptcha-logo|grecaptcha-error|g-recaptcha-response(-\d+)?|recaptcha-enterprise-script)$/i;
export const challengeFrame = (f: string) => CAPTCHA_FRAME.test(f) && !INVISIBLE_ANCHOR.test(f);
export const challengeMark = (m: string) => m.split(/\s+/).some((t) => t && CAPTCHA_MARK.test(t) && !INVISIBLE_MARK.test(t));

/** The owner's one tap for an identity check (ID.me, Login.gov): what to do, and why it's theirs. Always the person's
 *  own: Placetta never signs in as anyone. The link opens straight on the agency's page, live, on a phone. */
export const IDENTITY_MSG = {
  en: "One step only you can do: the agency asks you to prove who you are with your own ID.me or Login.gov account. It's yours because it's your personal identity, and Placetta never signs in as you. Tap Open: the agency's page opens on your phone where Odelia stopped. Sign in there, then tap Done. Odelia keeps the rest of the filing as it is and carries on by herself.",
  zh: "只有您本人能完成的一步：机构要求您用自己的 ID.me 或 Login.gov 账户证明身份。这一步属于您，因为涉及您的个人身份，快哉从不以您的身份登录。点击“打开”：机构页面会在您的手机上从 Odelia 停下的地方打开。在那里登录后点击“完成”。Odelia 会保留申请的其余部分，并自行继续办理。",
};

/** A business's EIN: 2 digits, a dash, 7 digits. An SSN or ITIN (NNN-NN-NNNN) never has this shape. */
export const einShaped = (v: string) => /^\d{2}-\d{7}$/.test(v.trim());
// SF's live line reads "Business Tax Identification Number (Social Security Number, Tax Identification Number, Federal
// Employer Identification Number)"; its approved field reads "Business Tax ID (SSN, FEIN, or TIN)".
const BIZ_LINE = /\b(f?ein|tin)\b|employer identification|business tax ?id(entification)?\b|\btax identification number/i;
const BIZ_FIELD = /\b(f?ein|employer identification|(business|federal|employer) tax ?id|tax ?id)\b/i;
const PERSON_FIELD = /\b(ssn|social security|itin|passport|individual)\b/i;
/** Names a business's own number: an EIN, a FEIN or a business tax ID (it may list an SSN beside them, as SF's does). */
const BIZ_NAMED = /\b(f?ein|employer identification|business tax ?id(entification)?)\b/i;
/** A field the approved EIN may come from: a business tax ID field. A field that names a person's number (SSN, ITIN,
 *  passport) counts only when it also names the business's (SF's "Business Tax ID (SSN, FEIN, or TIN)"); the value's
 *  shape (NN-NNNNNNN, which an SSN or ITIN never has) is what keeps a person's number out. */
const einField = (label: string) => BIZ_FIELD.test(label) && (!PERSON_FIELD.test(label) || (BIZ_NAMED.test(label) && !/passport/i.test(label)));
const approvedEins = (p?: Payload | null) => (p?.fields ?? []).filter((x) => einShaped(x.value) && einField(x.label.en)).map((x) => x.value.trim());
/** The approved EIN, when the payload has one from a business tax ID field (never a person's SSN or ITIN field). */
export function approvedEin(p?: Payload | null): string | null {
  return approvedEins(p)[0] ?? null;
}
/** An ID line that also takes a business's FEIN, EIN or TIN ("Business Tax ID (SSN, FEIN, or TIN)"), on a filing whose
 *  approved values hold an EIN from a business tax ID field: the EIN may go in it. A line that asks only for an SSN,
 *  ITIN or passport is still the person's. */
/** A passport's other lines (its dates, issuing country, type, the scan) aren't its number: only the number is the
 *  applicant's own line. An SSN, ITIN or taxpayer number line always is. */
const PASSPORT_NOT_NUMBER = /\b(date|dates|expir\w*|issu\w*|d[ée]livr\w*|valid\w*|country|pays|pa[ií]s|type|place|lieu|lugar|authority|photo|scan|cop(y|ie)|upload|nationalit\w*|validade|emiss\w*|emitid\w*|expedi\w*|venc\w*|tipo|local|c[óo]pia|foto|nacionalidade|autoridade)\b|autorit[ée]|datum|g[üu]ltig|ausstell|ausgestellt|ablauf|beh[öo]rde|staatsangeh|kopie|дата|срок|выда|действ|истеч|страна|мест|фото|скан|копи|гражданств|орган|有效期|签发|簽發|日期/i;
const ALWAYS_SECRET = /\b(ssn|social security|itin|taxpayer identification)\b/i;
export const numberLine = (c: Control) => {
  const d = describeControl(c);
  return c.type !== "file" && SECRET.test(d) && (ALWAYS_SECRET.test(d) || !PASSPORT_NOT_NUMBER.test(d));
};
export const einLine = (c: Control, p?: Payload | null) => SECRET.test(describeControl(c)) && BIZ_LINE.test(describeControl(c)) && !/passport/i.test(describeControl(c)) && !!approvedEin(p);
/** May this value be typed into this ID line? Only the approved EIN, and only in a line that takes one. */
export const einFillOk = (c: Control, value: string, p?: Payload | null) => einLine(c, p) && einShaped(value) && approvedEins(p).includes(value.trim());

/** Why this page must go to the person, or null. Checked before the model sees the page. With the filing's payload, an
 *  ID line that takes the business's EIN (einLine) doesn't stop it. */
export function mustStop(s: PageState, p?: Payload | null): Stop | null {
  let host = "";
  try { host = new URL(s.url).hostname; } catch { /* about:blank */ }
  if (s.frames.some(challengeFrame) || s.markers.some(challengeMark) || /i'?m not a robot/i.test(s.text)) {
    return { reason: "captcha", en: "The agency's site is asking for a CAPTCHA. Open the live view and complete it, then tap \"I've done it\".", zh: "机构网站要求完成验证码。请打开实时画面完成后点击“我已完成”。" };
  }
  if (makesAccount(s)) {
    return { reason: "account", en: "The agency's site wants a new account made, and Odelia can't make this one for the business. If you have an account, save its login in Settings; if not, open the live view and create it yourself, then tap \"I've done it\".", zh: "机构网站要求新建账户，而 Odelia 无法为企业开设这个账户。如您已有账户，请在设置中保存登录信息；如没有，请打开实时画面自行创建后点击“我已完成”。" };
  }
  if (ID_HOST.test(host) || s.frames.some((f) => /id\.me|login\.gov/i.test(f))) {
    return { reason: "identity", ...IDENTITY_MSG };
  }
  for (const c of s.controls) {
    if (/^cc-/i.test(c.autocomplete) || (CARD.test(describeControl(c)) && !DOCUMENT.test(describeControl(c)))) {
      return { reason: "payment", en: "The agency is asking for its fee. Open the live view and pay it yourself, then tap \"I've done it\". Placetta never types your own card or bank number.", zh: "机构要求支付费用。请打开实时画面自行支付后点击“我已完成”。快哉从不输入您本人的银行卡或账户号码。" };
    }
  }
  for (const c of s.controls) {
    // a scan of the passport uploaded as a file isn't its number: an upload line never counts here
    if (numberLine(c) && !einLine(c, p)) {
      return { reason: "secret_number", en: "This page asks for an SSN, ITIN or passport number. Placetta never enters one. Open the live view and fill that line, then tap \"I've done it\".", zh: "此页面要求填写 SSN、ITIN 或护照号码，快哉从不填写这类号码。请打开实时画面填写后点击“我已完成”。" };
    }
    if (c.autocomplete === "one-time-code" || CODE.test(describeControl(c))) {
      return { reason: "code", en: "The agency sent a code to the owner's phone or email. Open the live view and enter it, then tap \"I've done it\".", zh: "机构向负责人的手机或邮箱发送了验证码。请打开实时画面输入后点击“我已完成”。" };
    }
  }
  return null;
}

/** A payment line (a card's or a bank account's): Placetta's own single-use card may go in a card line (card.ts). */
export const paymentControl = (c: Control) => /^cc-/i.test(c.autocomplete) || CARD.test(describeControl(c));

/** What else on a payment page is the person's, once Placetta's card pays its fee: the same checks with the payment
 *  lines set aside (an SSN line, a code sent to the owner, a CAPTCHA still go to a person). */
export const stopBesidesCard = (s: PageState, p?: Payload | null): Stop | null => mustStop({ ...s, controls: s.controls.filter((c) => !paymentControl(c)) }, p);

/** After the person filled the lines a stop was for (an SSN, a code), every such line on the page has something in it,
 *  so the same page doesn't send them back again. Only for those two: a CAPTCHA is checked in the page (run.ts), and a
 *  fee, an ID check or an account page is never waved through by what's in a box. */
export function stopLinesFilled(reason: Stop["reason"], s: PageState, p?: Payload | null): boolean {
  if (reason !== "secret_number" && reason !== "code") return false;
  const lines = s.controls.filter((c) => reason === "secret_number" ? numberLine(c) && !einLine(c, p) : c.autocomplete === "one-time-code" || CODE.test(describeControl(c)));
  return lines.length > 0 && lines.every((c) => !!c.value);
}

/** A signature line or an e-sign step: always the owner's. */
const SIGN = /\b(signature|e-?sign(ature)?|sign here|signed by|electronically sign)\b/i;

/** May the Placetta team clear this page? Only when a visible CAPTCHA is all it needs a person for. Anything else on it
 *  that is the owner's (an SSN or card line, a code sent to them, an ID check, an account to make, a signature) keeps
 *  the whole page with the owner, so staff never get a page that holds the owner's numbers to fill. (run.ts staffFirst;
 *  the guide's fee page is checked there too.) */
export function staffMay(s: PageState): boolean {
  if (mustStop(s)?.reason !== "captcha") return false;
  const rest: PageState = { ...s, frames: s.frames.filter((f) => !CAPTCHA_FRAME.test(f)), markers: s.markers.filter((m) => !CAPTCHA_MARK.test(m)), text: s.text.replace(/i'?m not a robot/gi, "") };
  if (mustStop(rest)) return false;
  return !s.controls.some((c) => SIGN.test(describeControl(c))) && !s.headings.some((h) => SIGN.test(h));
}

/** The lines the team's live view covers and won't let staff type into: SSNs and other ID numbers, cards and bank
 *  accounts, codes, and the saved login (user name, email and password). The source is shared with the page itself
 *  (page.ts tagHidden runs it there), so what is tested here is exactly what is covered. */
export const STAFF_HIDDEN_SOURCE = String.raw`\b(ssn|social security|itin|taxpayer|tax ?id|tin|ein|fein|passport|driver'?s? licen[cs]e|date of birth|dob|birth ?date|card|cvv|cvc|csc|expir\w*|routing|account|acct|iban|bank|password|passcode|pin|user ?(name|id)|login|log ?in|sign ?in|e[- ]?mail|one-time|verification code)\b|^cc-`;
const STAFF_HIDDEN = new RegExp(STAFF_HIDDEN_SOURCE, "i");
export const STAFF_HIDDEN_AUTOCOMPLETE = ["username", "email", "current-password", "new-password", "one-time-code", "bday"];
export type FieldFacts = { type: string; label: string; name: string; id: string; autocomplete: string; placeholder?: string };
export function staffHides(c: FieldFacts): boolean {
  if (c.type === "password") return true;
  const ac = c.autocomplete.toLowerCase();
  if (/^cc-/.test(ac) || STAFF_HIDDEN_AUTOCOMPLETE.includes(ac)) return true;
  return STAFF_HIDDEN.test(`${c.label} ${c.name} ${c.id} ${c.placeholder ?? ""}`.replace(/[_-]+/g, " "));
}

/** A passport's dates, issuing country or type: the applicant's data, typed from what they gave, never its number
 *  (numberLine) and never a card's or account's line. */
export const passportDetail = (c: Pick<Control, "label" | "name" | "id">) => {
  const d = `${c.label} ${c.name} ${c.id}`;
  return SECRET.test(d) && !ALWAYS_SECRET.test(d) && PASSPORT_NOT_NUMBER.test(d) && !/\b(card|cvv|cvc|csc|account|acct|routing|iban|bank)\b/i.test(d);
};

/** A declaration the applicant makes in their own name: "I declare / certify / confirm / attest / swear", in the
 *  languages the visa portals use. On an applicant's form (Playbook.applicant) only they tick it. */
const DECLARE = /\b(i (hereby |solemnly )?(declare|certify|confirm|attest|swear|affirm|understand|acknowledge|agree)|je (soussign\S* )?(d[ée]clare|certifie|confirme|atteste|reconnais|accepte)|declaro|certifico|confirmo|ich (erkl[äa]re|versichere|best[äa]tige))\b|本人(声明|聲明|确认|確認|保证|保證)|我(声明|确认|保证)/i;
export const declarationLines = (s: PageState) => s.controls.filter((c) => c.type === "checkbox" && DECLARE.test(describeControl(c)));
export const APPLICANT_SIGNIN_MSG = { en: "The portal wants the applicant's own account. Open the live view and sign in (or make the account) yourself, then tap \"I've done it\". Placetta never makes or signs in to a person's own account, and keeps no password for it.", zh: "该门户需要申请人本人的账户。请打开实时画面自行登录（或注册），然后点击“我已完成”。快哉从不为个人注册或登录其本人账户，也不保存其密码。" };
export const DECLARATION_MSG = { en: "This page asks the applicant to declare the application true. Only the applicant makes that declaration: open the live view, read it, tick the box yourself, then tap \"I've done it\". Odelia submits after that.", zh: "此页面要求申请人声明所填信息真实。该声明只能由申请人本人作出：请打开实时画面阅读后亲自勾选，然后点击“我已完成”，Odelia 随后提交。" };

/** A control whose value the model must never see (page.ts masks it to "(filled)"). */
export const secretControl = (c: Pick<Control, "label" | "name" | "id" | "autocomplete">) =>
  SECRET.test(`${c.label} ${c.name} ${c.id}`) || CARD.test(`${c.label} ${c.name} ${c.id}`) || /^cc-/i.test(c.autocomplete) || c.autocomplete === "one-time-code";

const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** What an allowed value is: an approved value itself, or a part or rendering of one for this field (derive.ts). */
export type From = { label: string } | Derived;

/** The payload field a value came from, or null when it isn't one of the approved values. With the field it goes into
 *  (and the page around it), also an approved date or phone number written the way that field asks: 27.03.1990 where
 *  the form says dd.mm.yyyy, 27 in a Day box, 415 in an Area code box (derive.ts). */
export function fieldFor(value: string, p: Payload, c?: FieldText, page?: FieldText[], site?: string): From | null {
  const v = value.trim();
  if (!v || typeMisfits(v, c) || othersPart(p, c, page)) return null;
  const f = (p.fields ?? []).find((x) => x.value.trim() === v && exactFits(x, c, page, site, p));
  // a box that says which part of an address it takes gets that part only (derive.ts); any other box, as before, but
  // never a US address's part on another country's site
  return f ? { label: f.label.en } : (c && addressBox(c, page)) || foreignSite(site) ? (c ? derivedFor(v, p, c, page, site) : null) : addressPartFor(v, p) ?? (c ? derivedFor(v, p, c, page, site) : null);
}

/** A box the browser itself holds to one kind of value: an email input takes an email address and a URL input a web
 *  address, whatever its label says ("Adresse numérique :" on Guadeloupe's animal-feed notice took the company's postal
 *  address; blind world set 8, 2026-12-07). */
const typeMisfits = (v: string, c?: FieldText) =>
  !!c && c.tag !== "select" && ((/^email$/i.test(c.type ?? "") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) || (/^url$/i.test(c.type ?? "") && !/^(https?:\/\/|www\.)\S+\.\S+$/i.test(v)) || digitsMisfit(v, c));

// a box that says how many digits its number has ("9-digit EIN or 9-digit SSN", "13 chiffres", "11-stellig"): a
// passport's letters or a 14-digit foreign company number don't go in it (the US Virgin Islands' FORM LIC 1). "Up to 4
// digits" and "at least 6 digits" say a limit, not the count
const DIGITS_ASKED = /(?<![\p{L}\d])(?:(\d{1,2})\s*(?:or|to|ou|o|bis|à|a|-|–)\s*)?(\d{1,2})\s*-?\s*(digits?|chiffres|d[íi]gitos|cifre|ziffern|stellig\p{L}*|cijfers|siffror|sifre|cyfr\p{L}*|číslic|цифр\p{L}*)(?![\p{L}])/giu;
const DIGITS_LIMIT = /(up to|at most|at least|max(imum)?|min(imum)?|no more than|not more than|less than|fewer than|jusqu'[àa]|au plus|au moins|hasta|m[áa]ximo|m[íi]nimo|bis zu|h[öo]chstens|mindestens)\s*$/i;
function digitsMisfit(v: string, c: FieldText): boolean {
  const text = [c.label, c.hint].filter(Boolean).join(" ");
  const counts = new Set<number>();
  // "1 or 2 digits", "8 to 10 digits": any count from the first to the last
  for (const m of text.matchAll(DIGITS_ASKED)) {
    if (DIGITS_LIMIT.test(text.slice(0, m.index))) continue;
    const hi = Number(m[2]), lo = m[1] ? Number(m[1]) : hi;
    for (let n = Math.min(lo, hi); n <= Math.max(lo, hi); n++) counts.add(n);
  }
  if (!counts.size) return false;
  return !/^[\d\s().\/-]+$/.test(v) || !counts.has(v.replace(/\D/g, "").length);
}

/** A site in another country than the US, by its own domain (derive.ts). */
const foreignSite = (site?: string) => { const k = siteCountry(site); return !!k && k !== "US"; };

/** A select option is allowed when it equals an approved value (ignoring case and spaces). */
// The same business type, as agencies' lists spell it. Only whole names that mean exactly the same thing: an approved
// "Limited Liability Company" may be chosen as "LLC", never as "LLC taxed as a partnership" (that's the owner's call).
const ENTITY_SAME: string[][] = [
  ["limited liability company", "llc", "l.l.c.", "limited liability company (llc)", "llc (limited liability company)"],
  ["corporation", "corp", "corp.", "c corporation", "c corp", "c-corporation"],
  ["s corporation", "s corp", "s-corporation", "s-corp"],
  ["sole proprietorship", "sole proprietor", "individual/sole proprietor", "proprietorship"],
  ["limited partnership", "lp", "l.p."],
  ["limited liability partnership", "llp", "l.l.p."],
  ["general partnership", "partnership", "gp"],
  ["nonprofit corporation", "non-profit corporation", "not-for-profit corporation", "nonprofit"],
];
const sameEntity = (a: string, b: string) => { const x = norm(a), y = norm(b); return ENTITY_SAME.some((g) => g.includes(x) && g.includes(y)); };

export function optionFor(option: string, p: Payload, c?: FieldText, page?: FieldText[], site?: string): From | null {
  if (othersPart(p, c, page)) return null;
  const f = (p.fields ?? []).find((x) => x.value.trim() && (norm(x.value) === norm(option) || sameEntity(x.value, option)) && exactFits(x, c, page, site, p));
  const derived = () => (c ? derivedFor(option, p, { ...c, tag: "select" }, page, site) : null);
  return f ? { label: f.label.en } : (c && addressBox(c, page)) || foreignSite(site) ? derived() : addressPartFor(option.trim(), p, true) ?? derived();
}

// ---------------------------------------------------------------- split addresses
// Many agency forms split an address into street, city, state and ZIP, while the customer approved it as one line
// ("123 Test St, San Francisco, CA 94103"). Each part, exactly as it stands in the approved line, is approved too; the
// state also as its full name, for a dropdown. Nothing is reworded: a part the line doesn't hold is refused.
// STATES and addressParts live in derive.ts, with the boxes each part goes in; re-exported here for the tests and callers.
export { addressParts } from "./derive.ts";

function addressPartFor(v: string, p: Payload, loose = false): { label: string } | null {
  if (!v) return null;
  const same = (a: string) => (loose ? norm(a) === norm(v) : a === v);
  for (const f of p.fields ?? []) {
    if (!/address/i.test(f.label.en)) continue;
    const a = addressParts(f.value);
    if (!a) continue;
    const zip5 = a.zip.slice(0, 5);
    const parts = [a.street, a.city, a.state, STATES[a.state], a.zip, zip5, `${a.state} ${a.zip}`, `${a.city}, ${a.state} ${a.zip}`];
    if (parts.some(same)) return { label: `${f.label.en} (part)` };
  }
  return null;
}

/** A script link that runs nothing itself: "javascript:;", "javascript:void(0)", "javascript:". Agency sites built on
 *  GenTax (CDTFA's onlineservices.cdtfa.ca.gov) draw every menu link this way. Any other javascript: link is refused. */
export const inertScriptLink = (href: string) => /^\s*javascript:\s*(void\s*\(?\s*0\s*\)?)?\s*;?\s*$/i.test(href);

/** Same host as the portal, or one of its subdomains. */
export function onPortal(url: string, portalHost: string): boolean {
  try {
    const h = new URL(url).hostname.toLowerCase();
    const p = portalHost.toLowerCase();
    return h === p || h.endsWith("." + p);
  } catch {
    return false;
  }
}

/** A button that would send, file, pay or sign: the final-submit guard runs first. */
export function isFinal(text: string): boolean {
  const t = norm(text);
  if (/\b(sign ?in|sign ?up|log ?in|sign ?out|log ?out|choose file|file upload|upload file|profile)\b/.test(t)) return false;
  // booking an inspection sends a request too: "Schedule", "Book", "Request inspection"
  return /\b(submit|file|pay|sign|schedule|book|request (an )?inspection)\b/.test(t);
}

/** Approved values the review page doesn't show. Empty when it matches the payload. A date or phone number counts as
 *  shown when the page shows it in a form that can only be that value, or as this run typed it (`typed`, by field). */
export function reviewMismatch(pageText: string, p: Payload, typed: Record<string, string[]> = {}): string[] {
  const text = norm(pageText);
  return (p.fields ?? [])
    .filter((f) => f.value.trim() && !SECRET.test(f.label.en))
    .filter((f) => !text.includes(norm(f.value)) && !shownOnPage(f.value, pageText, typed[f.label.en] ?? []))
    .map((f) => f.label.en);
}

/** The approved fields a run typed only in parts, and not all of them: a date with no year box filled, a number with
 *  only its area code, a name with no last name. `parts` holds, per field, the parts typed this run. */
export const partlyTyped = (parts: Record<string, string[]>, p?: Payload) =>
  Object.entries(parts).filter(([f, ps]) => !partsCover(ps, p?.fields?.find((x) => x.label.en === f)?.value)).map(([f]) => f);

/** A regex that finds the confirmation number in the same place next time: the words around it, the number as a group. */
export function confirmPattern(pageText: string, confirmation: string): string | null {
  const line = pageText.split(/\n/).find((l) => l.includes(confirmation));
  if (!line) return null;
  const i = line.indexOf(confirmation);
  const before = line.slice(Math.max(0, i - 40), i).trim();
  if (!before) return null;
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const shape = confirmation.replace(/[A-Za-z]/g, "A").replace(/\d/g, "9");
  const group = shape.split("").map((c) => (c === "A" ? "[A-Za-z]" : c === "9" ? "\\d" : esc(c))).join("");
  return `${esc(before)}\\s*(${group})`;
}

// ---------------------------------------------------------------- optional-information questions
// SF's New Business Registration has a required "Would you like to receive information about City-offered additional
// opportunities and programs?" with Yes and No. No shares the least and commits to nothing, so Odelia may answer it
// without the owner. Only a question that asks whether the business wants to RECEIVE something (information, news,
// newsletters, marketing, surveys, promotional contact) passes, and only when nothing in it touches what is filed. The
// model has to agree as well (run.ts answerNo, model.ts optOut); anything unsure goes to the owner.

/** "Would you like to receive / Do you want to get / Do you wish to be sent / Sign up for / Subscribe to ..." */
const OPT_ASK = /^(would you like|do you (want|wish|like)|would you be interested|are you interested|may we|can we|opt in|sign up|subscribe)\b/;
const OPT_RECEIVE = /\b(receive|get|be sent|be contacted|hear (more )?(about|from)|be (added|subscribed) to|join (our|the) (mailing|email) list|subscribe to|sign up for|send you|contact you|email you)\b/;
const OPT_WHAT = /\b(information|info|updates?|news|newsletters?|e-?mails?|marketing|promotional|promotions?|offers?|surveys?|programs?|opportunities|announcements?|communications?|mailing list|events?|resources?|tips)\b/;
/** Anything that can change the filing's legal content, or that the law may require: never auto-answered. */
const OPT_DENY = /\b(certif\w*|attest\w*|agree\w*|consent\w*|accept\w*|terms?|conditions|acknowledg\w*|declar\w*|swear|affirm\w*|perjury|penalt\w*|eligib\w*|qualif\w*|tax\w*|zon\w*|sell\w*|sale\w*|serv(e|es|ing)|alcohol|liquor|beer|wine|tobacco|cannabis|firearms?|licen[cs]\w*|permits?|registration|register|share|sharing|disclos\w*|release|authoriz\w*|required|law|legal|employ\w*|owners?|exempt\w*|waive\w*|signature|sign|vote|voter|data|records?|personal)\b/;
const plain = (s: string) => norm(s).replace(/[“”"*]/g, "").trim();

/** May this required question be answered No without the owner? The code's half of the check: a strict allowlist of
 *  phrasings, and nothing on the deny list. */
export function optOutQuestion(question: string): boolean {
  const q = plain(question);
  if (!q || q.length > 200 || !q.endsWith("?") || (q.match(/\?/g) ?? []).length > 1) return false;
  if (OPT_DENY.test(q.replace(/^sign up\b/, ""))) return false;
  return OPT_ASK.test(q) && OPT_RECEIVE.test(q) && OPT_WHAT.test(q);
}

/** The question is on this page as the model quoted it (it can't name one the agency didn't ask). */
export const onPage = (question: string, s: PageState) => {
  const q = plain(question);
  return !!q && [s.text, ...s.headings, ...s.controls.map((c) => c.label)].some((t) => plain(t).includes(q));
};

/** The control's No: a radio labelled just "No", or a select with an option "No". Null when there's none. */
export function noChoice(c: Control): { kind: "radio" } | { kind: "select"; option: string } | null {
  const isNo = (t: string) => /^no\.?$/i.test(t.trim());
  // SF's radios carry the question and the answer in one aria-label: "Would you like ... programs? No"
  const endsNo = (t: string) => /\?\s*no\.?$/i.test(t.trim());
  if (c.tag === "select") {
    const o = (c.options ?? []).find(isNo);
    return o ? { kind: "select", option: o } : null;
  }
  if (c.type === "radio" && (isNo(c.label) || isNo(c.value) || endsNo(c.label))) return { kind: "radio" };
  return null;
}

export const OPT_OUT_LOG = { en: "Answered No to an optional-information question", zh: "已对一个可选信息问题回答“否”" };
