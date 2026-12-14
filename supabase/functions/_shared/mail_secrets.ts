// One-time codes, password-reset links and sign-in links never reach Odelia (2026-12-06, the founder: "clone Muse's
// approach exactly"). Muse's email connector filters these out because a mailbox is the key to every other account:
// whoever reads the code or clicks the reset link can be the person anywhere on the web. So a model that reads mail, or
// someone who talks a model into repeating what it read, must never see them.
//
// Two layers, both deterministic (no model, so they hold whatever a model does):
//
//   sign-in email   a message whose purpose is a code, a reset, a magic link or confirming an address (in English,
//                   Chinese, Spanish, French, German, Japanese, Korean, Portuguese or Italian) is withheld whole: the
//                   model learns who sent it and that it was one, never its words.
//   inline          in any other message, a code next to a code word ("verification code: 482913", "验证码 482913",
//                   "482913 is your code") and a link that carries a sign-in or reset token lose the secret and keep a
//                   marker. A filing's confirmation number ("Confirmation number: SR-20391") is not a secret and stays.
//
// Where it runs: in the mail connector (supabase/functions/integrations, around mail_search and mail_read, before the
// mail leaves for the agent) and again where any email enters a model's context (src/security/ingest.ts). The
// business's own inbox at Placetta keeps only an agency's links and codes and hands them to the portal worker, never
// to a model (agent_inbox.ts): that path needs the code and is untouched.
//
// Pure and dependency-free: Deno functions and the app's TypeScript both import it.

export type MailSecretKind = "sign-in email" | "code" | "sign-in link" | "reset link" | "recovery codes";
export type MailFiltered = { subject: string; text: string; auth: boolean; hidden: MailSecretKind[] };

export const WITHHELD_AUTH = {
  en: "[Withheld by Placetta: this is a sign-in, password-reset or verification email. Odelia never reads one-time codes or sign-in links; the person opens it in their own mailbox.]",
  zh: "[快哉已隐藏：这是一封登录、重置密码或验证邮件。Odelia 从不读取一次性验证码或登录链接，请本人在自己的邮箱中打开。]",
};
export const CODE_MARK = "[code hidden]";
export const LINK_MARK = "[sign-in link hidden]";
export const RESET_MARK = "[password-reset link hidden]";

/* ---------------------------------------------------------------- what a sign-in email says it is */

/** The code words in the other languages Placetta speaks: Vietnamese, Thai, Arabic, Persian, Hebrew, Hindi, Ukrainian and
 *  Russian, Turkish, Indonesian and Malay, Dutch, Greek, the Nordic languages, and Japanese and Chinese words the first
 *  lists missed. Until 2026-12-10 "Mã xác minh của bạn là 482913", "รหัสยืนยันของคุณคือ 482913", "رمز التحقق الخاص بك هو
 *  482913", "Doğrulama kodunuz: 482913", "Kode verifikasi Anda adalah 482913", "Uw verificatiecode is 482913" and
 *  "認証番号：482913" reached Odelia whole. A confirmation word (bevestigingscode, bekräftelsekod) is left out: like
 *  English "confirmation", it names a filing's receipt as often as a code. */
const CODE_WORD_ABROAD = String.raw`m[ãa]\s+(?:x[áa]c\s+(?:minh|th[ựu]c|nh[ậa]n)|b[ảa]o\s+m[ậa]t|đăng\s+nh[ậa]p|truy\s+c[ậa]p)|รหัส\s?(?:ยืนยัน|OTP|ผ่านครั้งเดียว|ความปลอดภัย|เข้าสู่ระบบ)|(?:رمز|كود)\s+(?:ال)?(?:تحقق|تأكيد|تاكيد|أمان|امان|تفعيل|دخول)|کد\s+(?:تأیید|تایید|امنیتی|ورود|یک\s?بار\s?مصرف)|رمز\s+یک\s?بار\s?مصرف|קוד\s+(?:ה)?(?:אימות|אבטחה|כניסה)|(?:सत्यापन|ओटीपी|सुरक्षा|लॉगिन)\s+कोड|код\s+(?:підтвердження|перевірки|безпеки|доступу)|одноразов\S*\s+(?:пароль|код)|(?:doğrulama|dogrulama|güvenlik|guvenlik|giriş|giris)\s+kod(?:u|unuz|un)?|tek\s+kullan[ıi]ml[ıi]k\s+(?:şifre|sifre|kod)|kode\s+(?:verifikasi|keamanan|akses|masuk)|kod\s+(?:pengesahan|keselamatan)|verificatiecode|beveiligingscode|inlogcode|eenmalige\s+code|κωδικ[όο]ς?\s+(?:επαλ[ήη]θευσ[ήη]ς|ασφαλε[ίι]ας|πρ[όο]σβασης|σ[ύυ]νδεσης)|verifieringskod|säkerhetskod|engångskod|verifiseringskode|sikkerhetskode|engangskode|verifikationskode|認証番号|ワンタイムコード|確認用コード|验证代码|驗證代碼|认证码|認證碼|一次性代码|一次性代碼`;

/** Words that make a message's purpose a code, a reset, a magic link or confirming an address. Checked on the subject
 *  and on the first part of the body. Each is narrow on purpose: "Sign in to see your offers" is marketing, "Your
 *  sign-in code" is not. */
const AUTH_WORDS: RegExp[] = [
  // English
  /\b(verification|security|authentication|access|log[- ]?in|sign[- ]?in|one[- ]time|2fa|two[- ]factor|2[- ]step|two[- ]step|otp)\s+(code|passcode|pin)\b/i,
  /\bone[- ]time\s+(pass(word|code)|code|pin|link)\b/i,
  /\b(your|the)\s+(code|passcode|otp)\s+(is|:)\s*(?=[A-Z0-9-]*\d)[A-Z0-9-]{4,12}\b/i,
  /\b(reset|recover|change|set|create)\s+(your\s+|a\s+new\s+)?password\b/i,
  /\bpassword\s+(reset|recovery|change\s+request|assistance)\b/i,
  /\bforgot\s+(your\s+)?password\b/i,
  /\bmagic\s+link\b/i,
  /\b(sign|log)[- ]?in\s+(link|code|request|attempt)\b/i,
  /\b(verify|confirm|validate)\s+(your\s+)?(e-?mail(\s+address)?|identity|sign[- ]?in|log[- ]?in|device|phone\s+number)\b/i,
  /\bactivate\s+your\s+account\b/i,
  /\b(recovery|backup)\s+codes?\b/i,
  /\baccount\s+recovery\b/i,
  // Chinese, simplified and traditional
  /(验证码|驗證碼|校验码|校驗碼|动态码|動態碼|动态密码|動態密碼|一次性(密码|密碼|验证码|驗證碼)|安全码|安全碼|登录码|登入碼|登录链接|登入連結|登录验证|登入驗證|重置密码|重設密碼|密码重置|密碼重設|找回密码|找回密碼|修改密码链接|激活(您的)?(账号|账户|帳號|帳戶)|启用(您的)?帐户|验证(您的)?(邮箱|电子邮件)|驗證(您的)?(信箱|電子郵件)|确认(您的)?(邮箱|电子邮件)|身份验证码)/,
  // Spanish
  /\bc[oó]digo\s+de\s+(verificaci[oó]n|seguridad|acceso)\b/i,
  /\brestablec\w*\s+(tu|su)\s+contrase[nñ]a\b/i,
  /\benlace\s+(de\s+)?(inicio\s+de\s+sesi[oó]n|acceso)\b/i,
  /\bverifica\s+tu\s+(correo|cuenta)\b/i,
  // French
  /\bcode\s+de\s+(v[ée]rification|s[ée]curit[ée]|connexion)(?![\p{L}\p{N}])/iu,
  /\br[ée]initialis\w*\s+(votre|ton)\s+mot\s+de\s+passe\b/i,
  /\blien\s+de\s+connexion\b/i,
  /\bv[ée]rifiez\s+votre\s+(adresse|e-?mail|compte)\b/i,
  // German
  /\b(best[äa]tigungscode|sicherheitscode|verifizierungscode|anmeldecode|einmalcode|einmalpasswort)\b/i,
  /\bpasswort\s+zur[üu]cksetzen\b/i,
  /\banmeldelink\b/i,
  // Japanese
  /(認証コード|確認コード|ワンタイムパスワード|セキュリティコード|パスワード(の)?再設定|ログインリンク|メールアドレス(の)?確認)/,
  // Korean
  /(인증\s?(코드|번호)|확인\s?코드|보안\s?코드|일회용\s?비밀번호|비밀번호\s?재설정|로그인\s?링크|이메일\s?인증)/,
  // Portuguese
  /\bc[oó]digo\s+de\s+(verifica[cç][aã]o|seguran[cç]a|acesso)\b/i,
  /\bredefin\w*\s+(sua|a)\s+senha\b/i,
  /\blink\s+de\s+(login|acesso)\b/i,
  /\bverifique\s+seu\s+e-?mail\b/i,
  // Italian
  /\bcodice\s+di\s+(verifica|sicurezza|accesso)\b/i,
  /\breimposta(re)?\s+la\s+password\b/i,
  /\blink\s+di\s+accesso\b/i,
  // Russian and Polish (their code words were read in the body only), and the other languages Placetta speaks
  /код\s+(?:подтверждения|проверки|безопасности|доступа)|\bkod\s+(?:weryfikacyjny|bezpiecze[nń]stwa|jednorazowy)/i,
  new RegExp(CODE_WORD_ABROAD, "i"),
];

/** Does the message say it is for signing in, resetting or verifying? The subject alone can say so. The body has to
 *  say so and carry what it's about: a code next to a code word, or a link with a sign-in or reset token (a footer's
 *  "change your password in Settings" alone doesn't make an agency's letter a sign-in email). */
export function isAuthMail(subject: string, text: string): boolean {
  const s = String(subject ?? "");
  if (AUTH_WORDS.some((re) => re.test(s))) return true;
  // the body's opening, past a greeting: a lease forwarded with a code in its postscript is the lease (it loses the
  // code inline), "Your verification code is 482913" is a sign-in email
  const opening = String(text ?? "").slice(0, 2000).split(/(?<=[.!?。！？])\s+|\n+/).map((x) => x.trim())
    // a greeting that already says what the mail is for ("亲爱的用户，您的验证码为 482913") is its opening, not a greeting
    .filter((x) => x.length >= 4 && (!GREETING.test(x) || AUTH_WORDS.some((re) => re.test(x)))).slice(0, 1).join(" ");
  if (!AUTH_WORDS.some((re) => re.test(opening))) return false;
  const probe: MailSecretKind[] = [];
  maskMailSecrets(opening, probe);
  return probe.length > 0;
}
// a word in a spaced script ends where no letter follows ((?![\p{L}\p{N}]) under u: \b never holds beside é or á);
// Chinese, Japanese and Korean greetings need no end, as nothing spaces them from the name
const GREETING = /^(?:(?:hi|hello|hey|dear|greetings|good (?:morning|afternoon|evening)|hola|estimad[oa]|bonjour|cher|ch[èe]re|hallo|sehr geehrte|guten tag|ol[áa]|prezado|ciao|gentile)(?![\p{L}\p{N}])|您好|你好|尊敬的|亲爱的|親愛的|こんにちは|안녕하세요)[^.!?。！？]{0,40}[,，:：!！、]?$/iu;

/* ---------------------------------------------------------------- codes */

// a code word, in each language, then what sits between it and the code: "is", a colon, "为", "は" and the like
const CODE_WORD = String.raw`(?:verification|security|authentication|access|log[- ]?in|sign[- ]?in|one[- ]time|2fa|two[- ]factor|otp|backup|recovery)\s+(?:code|passcode|pin)|passcode|\botp\b|one[- ]time\s+(?:password|passcode|code|pin)|c[oó]digo\s+de\s+(?:verificaci[oó]n|seguridad|acceso|verifica[cç][aã]o|seguran[cç]a)|code\s+de\s+(?:v[ée]rification|s[ée]curit[ée]|connexion)|best[äa]tigungscode|sicherheitscode|verifizierungscode|einmalcode|验证码|驗證碼|校验码|校驗碼|动态码|動態碼|动态密码|動態密碼|安全码|安全碼|登录码|登入碼|認証コード|確認コード|ワンタイムパスワード|セキュリティコード|인증\s?(?:코드|번호)|확인\s?코드|보안\s?코드|codice\s+di\s+(?:verifica|sicurezza|accesso)|kod\s+(?:weryfikacyjny|bezpiecze[nń]stwa|dost[eę]pu|jednorazowy)|код\s+(?:подтверждения|проверки|безопасности|доступа)|\byour\s+(?:code|passcode)\b|\b(?:tu|su|seu)\s+c[oó]digo|\bvotre\s+code\b|\bihr\s+code\b|\bil\s+tuo\s+codice\b|\btw[oó]j\s+kod\b|ваш\s+код(?![а-яё])|${CODE_WORD_ABROAD}`;
// "is" in each language the code words are in: "est" (French), "es" (Spanish), "ist" or "lautet" (German), "è"
// (Italian), "é" (Portuguese), "to" (Polish), "son" (Spanish plural), "sind" (German plural), "sont" (French plural),
// "는", "은" or "가" (Korean); the longer word first, so "ist" isn't read as "is" and a stray "t"
const BETWEEN = String.raw`[^\S\n]*(?:(?:ist|is|was|est|es|lautet|lauten|sind|sont|son|to|è|é|của\s+bạn|của\s+quý\s+khách|là|ของคุณ|ของท่าน|คือ|الخاص(?:ة)?\s+بك(?:م)?|هو|هي|adalah|ialah|anda|kamu|σας|είναι|שלך|הוא|היא|شما|است|är|er|:|：|=|-|为|為|是|は|이|는|은|가)[^\S\n]*){0,2}(?:["'“”「『\[(*_<{\x60]{0,3})`;
// the code itself: 4 to 10 digits, however they are spaced out ("482 913", "4829-13", "4 8 2 9 1 3", "482.913",
// "482·913": one separator at most between two digits), or 5 to 10 letters and digits with at least one digit, or
// Google's "G-482913", or the digits said as words ("four eight two nine one three", "四八二九一三")
const SEP = String.raw`[    .·•‧∙-]`;
const DIGIT_WORDS = "zero|oh|one|two|three|four|five|six|seven|eight|nine";
const SPELLED = String.raw`(?:${DIGIT_WORDS})(?:[\s,-]+(?:${DIGIT_WORDS})){3,9}|[零〇一二三四五六七八九]{4,10}`;
const CODE = String.raw`(?:[A-Z]-)?(?:\d(?:${SEP}?\d){3,9}|(?=[A-Z0-9]*\d)[A-Z0-9]{5,10}|${SPELLED})`;
// what a mail wraps a code in: quotes, brackets, bold or code marks, at most three
const WRAP = String.raw`["'“”「『\[(*_<{\x60]{0,3}`;
const UNWRAP = String.raw`["'“”」』\])*_>}\x60]{0,3}`;
const CODE_AFTER = new RegExp(String.raw`(${CODE_WORD})(${BETWEEN})(${CODE})(?![A-Za-z0-9])`, "gi");
// the code on a line of its own under the words that name it: "One-time passcode:\n\n482913"
const CODE_BELOW = new RegExp(String.raw`(${CODE_WORD})([^\n]{0,40}\n{1,3}[ \t]*${WRAP})(${CODE})(?=${UNWRAP}[ \t]*(?:\n|$))`, "gi");
// the words, then what the code is for, then the code after a colon: "Enter this code to confirm your email address:
// 482913". Only the sign-in sense of "code" ("enter this code", "use the code"), never a bare "code": an agency's
// "NAICS code: 722513", "building code: 1003.2" and "ZIP code: 95112" are not secrets.
const CODE_FAR = new RegExp(String.raw`((?:${CODE_WORD}|\b(?:enter|use|type|input|provide|submit)\s+(?:this|the|the\s+following|your)\s+code\b(?=[^\n.!?:：]{0,70}\b(?:sign|log|verif|confirm|authenticat|access|identity|account|e-?mail|password|secur)))[^\n.!?:：]{0,70}[:：][ \t]*${WRAP})(${CODE})(?![A-Za-z0-9])`, "gi");
// the code inside the instruction: "Use 482913 to finish signing in", "Enter 482913 when asked to verify"
const CODE_VERB = new RegExp(String.raw`(\b(?:use|enter|type|input|submit|provide)\s+(?:the\s+code\s+|code\s+|this\s+code\s+)?${WRAP})(${CODE})(?=${UNWRAP}[.,]?\s+(?:to|on|in|into|when|at|as|for)\b[^\n]{0,60}(?:sign|log|verif|confirm|authenticat|access|complet|finish|continu|secur|identity))`, "gi");
// "482913 is your verification code", "482913 是您的验证码", "482913 es tu código"
const CODE_BEFORE = new RegExp(String.raw`(?<![A-Za-z0-9])(${CODE})(${UNWRAP}\s*(?:is\s+your|is\s+the|est\s+votre|es\s+tu|es\s+su|ist\s+ihr|é\s+o\s+seu|是您的|為您的|为您的|是你的|が|은|는)[^\n]{0,24}?(?:${CODE_WORD}|code))`, "gi");
// a line of backup or recovery codes: "Backup codes: 1234 5678, 9012 3456"
const RECOVERY_LIST = /\b(backup|recovery)\s+codes?\s*[:：]?\s*((?:[A-Z0-9]{4,10}[\s,;-]*){2,})/gi;

/** Words that make the number after "is your" something else: a ZIP, an order, a filing's confirmation. */
const NOT_SECRET = /\b(zip|postal|promo|discount|coupon|area|country|tracking|confirmation|order|reference|case|permit|licen[cs]e|account|invoice|booking|reservation|member|customer)\b|邮编|订单|确认号|案件|许可/i;
/** Is this match really a code, or a ZIP, a phone, a year, an amount? */
function codeLike(s: string): boolean {
  if (new RegExp(`^(?:${SPELLED})$`, "i").test(s.trim())) return true;   // the digits said as words
  const t = s.replace(/[ \u00A0\u2009\u202F.\u00B7\u2022\u2027\u2219-]/g, "");
  if (/^\d+\.\d{1,2}$/.test(s.trim()) && !/^\d{3}\.\d{3}$/.test(s.trim())) return false;   // an amount or a section ("250.00", "1003.2"), not "482.913"
  if (/^(19|20)\d{2}$/.test(t)) return false;           // a year
  if (/^\d{5}$/.test(t) && /\b(zip|postal)\b/i.test(s)) return false;
  return /\d/.test(t) && t.length >= 4;
}

/* ---------------------------------------------------------------- links */

// a link, also written the way people defang one ("hxxps://", "https[:]//"): a model can put it back together
const URL_RE = /\bh(?:tt|xx)ps?(?::|\[:\])\/\/[^\s<>"'`)\]}]+/gi;
const refang = (u: string) => u.replace(/^h(?:tt|xx)p(s?)(?::|\[:\])\/\//i, "http$1://");
// a path that names the act itself: any link that goes past the word (a token in the path, a query) is the secret
const ACT_PATH = /(^|[\/._-])(magic|magic-?link|one-?time(-?login)?|passwordless|reset|recover|recovery|forgot|verify|verification|verify-?email|confirm|confirmation|activate|activation|invite|accept|unlock)([\/._-]|$)/i;
// of those, the words that only ever name the act itself; "verify", "confirm", "invite" and "accept" alone also name
// an agency's lookup, receipt and notice pages
const ACT_STRONG = /(^|[\/._-])(magic|magic-?link|one-?time(-?login)?|passwordless|reset|recover|recovery|forgot|activate|activation|unlock|(verify|verification|confirm|confirmation)-?(e-?mail|account|sign-?up|sign-?in|log-?in|device|identity|registration))([\/._-]|$)/i;
// what the words beside a link say it is: said right before it on its line, or in a bracket right after
const LINK_LEAD = /\b((re)?set|recover|change|create|choose)\s+(your\s+|a\s+new\s+|the\s+)?password|\bforgot\s+(your\s+)?password|\b(finish|complete|continue)\s+(signing|logging)\s+in|\b(sign|log)\s+in\s+(with|using|by)\s+(this|the)\s+link|\bmagic\s+link|\b(verify|confirm|validate|activate)\s+(your\s+)?(account|e-?mail(\s+address)?|identity|sign[- ]?in|log[- ]?in|device)|\bone[- ]time\s+(link|log[- ]?in)|(重置|重設|找回)(密码|密碼)|(登录|登入)(链接|連結)|(验证|驗證|确认|確認|激活|啟用)(您的|你的)?(邮箱|郵箱|账户|帳戶|账号|帳號)/i;
// what a sign-in, reset or verification link's path says it is
const AUTH_PATH = /(reset|recover|forgot|password|passwd|pwd|magic|login|log-in|signin|sign-in|sign_in|auth|authorize|verify|verification|confirm|activate|activation|validate|otp|onetime|one-time|passwordless|emaillink|email-link|loginlink|token|session|sso|invite|accept)/i;
// a query key that carries a bearer secret on its own, whatever the path
const STRONG_KEYS = /^(oobcode|reset_?password_?token|password_?reset_?token|confirmation_?token|magic(_?link)?_?token|login_?token|signin_?token|access_?token|id_?token|refresh_?token|auth_?token|otp|one_?time_?token|verification_?token|token_hash|ticket)$/i;
// a key that carries one when the path is an auth path
const WEAK_KEYS = /^(token|t|tk|code|key|k|auth|sig|signature|hash|nonce|secret|s|session|sid|state|magic|link|uid|u|e|email|confirm|c|verify|v|id)$/i;
/** A value long and random enough to be a bearer secret. */
const tokenish = (v: string) => {
  const t = decodeURIComponent(v.replace(/\+/g, " ")).replace(/\s/g, "");
  return t.length >= 16 && /^[A-Za-z0-9._~%=:\/+-]+$/.test(t) && /\d/.test(t) && /[A-Za-z]/.test(t);
};
// hosts that are only ever a sign-in: any link to them with a query or a token in its path is one
const AUTH_HOSTS = /(^|\.)(accounts\.google\.com|login\.microsoftonline\.com|login\.live\.com|account\.live\.com|appleid\.apple\.com|auth0\.com|okta\.com|oktapreview\.com|onelogin\.com|magic\.link|clerk\.(accounts\.dev|com)|stytch\.com|workos\.com|login\.gov|id\.me)$/i;

/** What a link is, when it carries a sign-in or reset secret: "reset", "signin", or null for an ordinary link. */
export function authLink(url: string): "reset" | "signin" | null {
  let u: URL;
  try { u = new URL(refang(url).replace(/[.,;:!?)\]]+$/, "")); } catch { return null; }
  let path = u.pathname;
  try { path = decodeURIComponent(u.pathname); } catch { /* a stray percent sign: read it as written */ }
  // Firebase and others say it in a value: ?mode=resetPassword, ?type=recovery
  const reset = /(reset|recover|forgot|passwd|password)/i.test(path)
    || [...u.searchParams.entries()].some(([k, v]) => /reset|password/i.test(k) || (/^(mode|type|action|purpose|flow)$/i.test(k) && /reset|recover|password/i.test(v)));
  const params = [...u.searchParams.entries()];
  const strong = params.some(([k, v]) => STRONG_KEYS.test(k) && v.length >= 6);
  const authPath = AUTH_PATH.test(path);
  // on a sign-in path a short value is already the secret ("?t=eyJhbGciOi"): the digit a longer one needed elsewhere
  // is what kept "?page=2" and "?id=2291" ordinary, and those aren't on sign-in paths
  const weak = params.some(([k, v]) => (WEAK_KEYS.test(k) && v.length >= 6 && (authPath || /\d/.test(v))) || tokenish(v));
  const opaque = (s: string, n: number) => s.length >= n && /^[A-Za-z0-9_.~=-]+$/.test(s) && /\d/.test(s) && /[A-Za-z]/.test(s);
  const parts = path.split("/").filter(Boolean);
  // a token reads as one: letters and digits mixed again and again ("Zx81kQ9pL2mN"), or a long hex; a record's own name
  // of words and a year ("hearing-notice-2026", "permit-SR-20391") isn't one, though a sign-in word stands before it
  const tokenSeg = (s: string) => opaque(s, 8) && (s.match(/[A-Za-z]+|\d+/g) ?? []).length >= 5 || /^[0-9a-f]{16,}$/i.test(s);
  const segment = parts.some((s) => opaque(s, 24) || (authPath && opaque(s, 12) && tokenSeg(s)));
  // past the word that names the act: "/verify-email/9f8e7d6c5b4a", "/one-time-login/77/1700000000/hash", "/magic?t=..."
  const at = parts.findIndex((s) => ACT_PATH.test("/" + s + "/"));
  // "verify", "confirm", "invite" and "accept" also name an agency's own pages: a licence lookup ("/verify?licenseNumber=
  // 12345", "/license-verification/details/ABC1234"), a filing's receipt ("/permits/confirmation/2026-001234", "?id=
  // 98765"), a hearing notice ("/invite/hearing-notice-2026"). After those words only a token is the secret: a value
  // under a key that carries one ("?c=998877", "?code=XYZ987"), or a segment of mixed letters and digits like a hash.
  // The words that only ever name the act ("magic", "reset", "activate", "verify-email") keep any value past them.
  const strongAct = at >= 0 && ACT_STRONG.test("/" + parts[at] + "/");
  const pastAct = at >= 0 && (strongAct
    ? (parts.slice(at + 1).some((s) => s.length >= 6) || params.some(([, v]) => v.length >= 4))
    : (parts.slice(at + 1).some(tokenSeg) || params.some(([k, v]) => STRONG_KEYS.test(k) || tokenish(v) || (WEAK_KEYS.test(k) && !/^(id|uid|u|e|email)$/i.test(k) && v.length >= 4))));
  const fragment = u.hash.length > 1 && (tokenish(u.hash.slice(1)) || /(access_token|id_token|token)=/i.test(u.hash));
  const authHost = AUTH_HOSTS.test(u.hostname);
  if (strong || fragment) return reset ? "reset" : "signin";
  if ((authPath || authHost) && (weak || segment)) return reset ? "reset" : "signin";
  if (pastAct) return reset ? "reset" : "signin";
  if (authHost && (u.search.length > 1 || segment)) return "signin";
  return null;
}

/* ---------------------------------------------------------------- the filter */

/** Codes and sign-in links out of one piece of text; what was hidden is added to `hidden`. */
/** A digit of any script as 0 to 9: fullwidth "４", Arabic-Indic "٤", Devanagari "४". Every script's digits sit
 *  ten in a row from its zero, so the digit's place in its row is its value. */
function asciiDigit(c: string): string {
  const cp = c.codePointAt(0)!;
  if (cp < 128) return c;
  // the mathematical digits stand five rows in a row (bold, double-struck, sans-serif, sans-serif bold, monospace), so
  // the place in the whole run, not the distance to the first non-digit before it, gives the value: "𝟱𝟬" is 50, not 99
  let start = cp;
  while (start > 0 && /\p{Nd}/u.test(String.fromCodePoint(start - 1))) start--;
  return /\p{Nd}/u.test(c) ? String((cp - start) % 10) : c;
}
/** The text as its secrets are looked for: characters nobody sees taken out (a zero-width space between two digits
 *  kept "482913" from matching), fullwidth letters and any script's digits as plain ones. A published bug-bounty
 *  report on another agent's mail filter was exactly this: "certain types of formatting could bypass these filters". */
export function plainForSecrets(text: string): string {
  return String(text ?? "")
    .replace(/&(?:#8203|#x200b|#8204|#x200c|#8205|#x200d|#8288|#x2060|#65279|#xfeff|#173|#xad|zwnj|zwj|shy);/gi, "")
    .replace(/([\p{Nd}A-Za-zＡ-Ｚａ-ｚ])[​-‍⁠﻿­᠎͏؜⁡-⁤]+(?=[\p{Nd}A-Za-zＡ-Ｚａ-ｚ])/gu, "$1")
    .replace(/[​‌‍⁠﻿­᠎͏؜⁡-⁤]+(?=\p{Nd})|(?<=\p{Nd})[​‌‍⁠﻿­᠎͏؜⁡-⁤]+/gu, "")
    .replace(/[​⁠﻿­᠎͏⁡-⁤]/g, "")
    .replace(/[Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/\p{Nd}/gu, asciiDigit);
}

/** Codes and sign-in links out of one piece of text; what was hidden is added to `hidden`. */
export function maskMailSecrets(text: string, hidden: MailSecretKind[] = []): string {
  // secrets are looked for in the plain form, but a letter with none comes back as it was written: a Persian word's
  // joiner, an emoji's, an Arabic letter's own digits are the sender's words, not a disguise
  const before = hidden.length;
  const original = String(text ?? "");
  let t = plainForSecrets(text);
  t = t.replace(RECOVERY_LIST, (_m, kind: string) => { hidden.push("recovery codes"); return `${kind} codes: ${CODE_MARK}`; });
  t = t.replace(URL_RE, (u, at: number) => {
    // what the words beside it say: on its own line before it (or the line above, when the link starts its line), or
    // in the bracket after it ("https://x.example/r/abc (reset your password)")
    const lineStart = t.lastIndexOf("\n", at - 1) + 1;
    let lead = t.slice(Math.max(lineStart, at - 120), at);
    if (!lead.trim()) lead = t.slice(Math.max(0, t.lastIndexOf("\n", lineStart - 2) + 1), lineStart);
    const after = /^[ \t]*[(\[（【][^)\]）】\n]{0,50}/.exec(t.slice(at + u.length, at + u.length + 60))?.[0] ?? "";
    lead = lead.split(/(?<=[.!?。！？])\s+/).pop() ?? "";   // only the sentence the link sits in
    let carries = false;
    try { const x = new URL(refang(u).replace(/[.,;:!?)\]]+$/, "")); carries = x.search.length > 1 || x.hash.length > 1 || x.pathname.split("/").some((s) => s.length >= 8); } catch { /* not a link */ }
    const said = carries && (LINK_LEAD.test(lead) || LINK_LEAD.test(after)) ? (/password|密码|密碼/i.test(LINK_LEAD.exec(lead)?.[0] ?? LINK_LEAD.exec(after)?.[0] ?? "") ? "reset" : "signin") : null;
    const k = authLink(u) ?? said;
    if (!k) return u;
    hidden.push(k === "reset" ? "reset link" : "sign-in link");
    const tail = /[.,;:!?)\]]+$/.exec(u)?.[0] ?? "";
    return (k === "reset" ? RESET_MARK : LINK_MARK) + tail;
  });
  t = t.replace(CODE_AFTER, (m, word: string, between: string, code: string) => {
    if (!codeLike(code)) return m;
    hidden.push("code");
    return `${word}${between}${CODE_MARK}`;
  });
  t = t.replace(CODE_BELOW, (m, word: string, between: string, code: string) => {
    if (!codeLike(code) || NOT_SECRET.test(word + between)) return m;
    hidden.push("code");
    return `${word}${between}${CODE_MARK}`;
  });
  t = t.replace(CODE_FAR, (m, lead: string, code: string) => {
    if (!codeLike(code) || NOT_SECRET.test(lead)) return m;
    hidden.push("code");
    return `${lead}${CODE_MARK}`;
  });
  t = t.replace(CODE_VERB, (m, lead: string, code: string) => {
    if (!codeLike(code) || NOT_SECRET.test(lead)) return m;
    hidden.push("code");
    return `${lead}${CODE_MARK}`;
  });
  t = t.replace(CODE_BEFORE, (m, code: string, rest: string) => {
    if (!codeLike(code) || NOT_SECRET.test(rest)) return m;
    hidden.push("code");
    return `${CODE_MARK}${rest}`;
  });
  return hidden.length === before ? original : t;
}

/** An email on its way to a model: a sign-in email is withheld whole, anything else loses its codes and sign-in links.
 *  The subject keeps its words but loses any code in it. lang: which withheld line to use. */
export function filterMailSecrets(subject: string, text: string, o: { lang?: "en" | "zh" } = {}): MailFiltered {
  const hidden: MailSecretKind[] = [];
  const s = maskMailSecrets(String(subject ?? ""), hidden);
  if (isAuthMail(String(subject ?? ""), String(text ?? ""))) {
    hidden.push("sign-in email");
    return { subject: s, text: o.lang === "zh" ? WITHHELD_AUTH.zh : WITHHELD_AUTH.en, auth: true, hidden: [...new Set(hidden)] };
  }
  const t = maskMailSecrets(String(text ?? ""), hidden);
  return { subject: s, text: t, auth: false, hidden: [...new Set(hidden)] };
}
