// What the filing card shows of an answer: the whole of it, unless its question names a secret (an SSN, an EIN, an
// account, a card, a password, a passport or a driver's license), and then its last four. Held by test:lessons ("filing
// card: an answer is hidden only when its question names a secret").
// "ein", never "e?in": that also read the word "in", so "Do you have employees working in California?" showed "••••"
// The portal worker writes the log the card reads (worker/filer/src/run.ts shown) with this same test: on 2026-12-10 it
// still had its own English-only copy with "e?in", so every "... in ..." answer was stored as "••••", and a passport,
// driver's license or ID number, a "Soc. Sec. No.", an "SS#", an "Acct #" or any label in another language was stored
// whole.
// No lookbehind: this file is in the app's bundle, and Safari before 16.4 can't parse one (docs/LESSONS.md).
const SECRET_WORDS = /\b(ssn|s\.\s?s\.\s?n\.?|ss ?no\b|soc\.? ?sec\.?|social security|itin|ein|fein|tax ?id|taxpayer|tin|employer identification|federal id|account|acct|routing|aba|iban|card|cvv|cvc|password|passcode|passport|passeport|pasaporte|passaporto|passaporte|reisepass\S*|driver'?s? ?licen[cs]e|dl ?(no\b|number)|licen[cs]e ?(no\b|number)|id ?(no\b|number)|identification (no\b|number)|national id|state id|seguro social|n[úu]mero de (cuenta|ruta|tarjeta|identificaci[óo]n|licencia|pasaporte)|cuenta bancaria|licencia de conducir|contrase[ñn]a|tarjeta|s[ée]curit[ée] sociale|num[ée]ro de (compte|carte|passeport|s[ée]curit[ée] sociale)|carte bancaire|permis de conduire|mot de passe|sozialversicherung\S*|kontonummer|f[üu]hrerschein\S*|passwort|steuer-?id|steuernummer|steueridentifikationsnummer|s[ốo] t[àa]i kho[ảa]n|h[ộo] chi[ếe]u|m[ậa]t kh[ẩa]u)\b|\b(ss|dl|licen[cs]e|id|acct|account|card|tin|ein|ssn) ?#/i;
const SECRET_SCRIPT = /SSN|ITIN|社会安全|社會安全|社安号|社安號|身份证|身分證|身份證|护照|護照|旅券|パスポート|驾照|駕照|驾驶执照|駕駛執照|运転免許|運転免許|账号|帳號|賬號|账户号|帳戶號|帐号|银行账户|銀行帳戶|卡号|卡號|密码|密碼|税号|稅號|纳税人识别|納稅人識別|雇主识别|僱主識別|路由号|路由號|マイナンバー|口座番号|パスワード|カード番号|주민등록|여권|계좌|운전면허|비밀번호|카드번호|паспорт|номер сч[её]та|пароль/;
/** True when a form's line asks for a number that identifies a person or an account, in any language the forms use. */
export const secretLabel = (label: string): boolean => SECRET_WORDS.test(label) || SECRET_SCRIPT.test(label);
/** Numbers that identify a person or an account show only their last four, wherever this view shows them. */
export function masked(label: string, value: string): string {
  if (!secretLabel(label) || value.includes("•")) return value;
  const d = value.replace(/\D/g, "");
  return d.length >= 4 ? "•••" + d.slice(-4) : "••••";
}
