/* A mistyped email address, caught while the person is still there (docs/LESSONS.md, 2026-12-24). One of the first five
   people who asked for a plan, and one of the first 21 accounts, was typed "...@gmail.con": every word we ever sent them
   bounced, and nobody could tell them. The same few slips make almost all of these, so they're read here, once, for the
   app's boxes (src/cloud/EmailFix.tsx) and the website's (src/site/email-check.ts).

   tidyEmail   what a keyboard put there and can't be part of an address: a Chinese keyboard's ＠ 。 and ，, spaces, a dot or
               comma left at the end. Safe to change without asking.
   fixEmail    the address they most likely meant, or null when it reads right. Never changed without asking. sure: the
               one typed can't exist (".con" is no ending, "jane@gmail" has none), so nothing is sent to it.

   No regex lookbehind here: the website's old browsers read this too (docs/LESSONS.md, 2026-12-10). */

/** Where most people's mail is, here and at home for the owners who come from China, Taiwan, Korea and Japan. */
export const PROVIDERS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "aol.com", "live.com", "msn.com", "me.com", "comcast.net", "verizon.net", "att.net", "sbcglobal.net",
  "protonmail.com", "proton.me", "qq.com", "163.com", "126.com", "foxmail.com", "sina.com", "sohu.com", "aliyun.com", "naver.com", "hanmail.net", "googlemail.com"];
/** Long enough that one wrong letter still says which one was meant; the short ones ("qq", "163", "me") are only matched whole. */
const LONG = PROVIDERS.filter(d => d.length >= 9);
/** Real places one letter away from those: a mail service or a company of their own, never "corrected". */
export const REAL = new Set(["mail.com", "ymail.com", "email.com", "gmx.com", "gmx.net", "gmx.de", "cloud.com", "rocketmail.com", "hotmail.co.uk", "hotmail.co", "yahoo.co", "fastmail.com", "hushmail.com", "zohomail.com", "inmail.com", "sina.cn", "yahoo.cn"]);
/** Endings that don't exist and are always one of these typed fast. */
const ENDINGS: Record<string, string> = { con: "com", cmo: "com", ocm: "com", vom: "com", xom: "com", cpm: "com", cim: "com", clm: "com", coom: "com", comm: "com", comn: "com", conm: "com", cok: "com", c0m: "com", com1: "com", nte: "net", ner: "net", nett: "net", ogr: "org", orgg: "org", rog: "org" };

export type EmailFix = { to: string; sure: boolean };

export function tidyEmail(raw: string): string {
  let s = String(raw ?? "").normalize("NFKC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/[。｡]/g, ".").replace(/[，、]/g, ",").trim();
  s = s.replace(/^<|>$/g, "").replace(/^mailto:/i, "");
  const at = s.lastIndexOf("@");
  if (at < 1) return s.replace(/[.,;:]+$/, "");
  const domain = s.slice(at + 1).replace(/\s+/g, "").replace(/,/g, ".").replace(/[.;:]+$/, "").replace(/\.{2,}/g, ".").toLowerCase();
  return s.slice(0, at).replace(/\s+/g, "") + "@" + domain;
}

/** One slip apart: a letter wrong, missing, doubled, or two swapped. */
function oneSlip(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let x = a.length, y = b.length; while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
  const p = a.slice(i, x), q = b.slice(i, y);
  return (p.length <= 1 && q.length <= 1) || (p.length === 2 && q.length === 2 && p[0] === q[1] && p[1] === q[0]);
}

export function fixEmail(raw: string): EmailFix | null {
  const s = tidyEmail(raw);
  const at = s.lastIndexOf("@");
  if (at < 0) {
    // "janegmail.com", "jane.gmail.com": the @ never made it in
    const low = s.toLowerCase(), d = PROVIDERS.find(p => p.length >= 7 && low.endsWith(p) && low.length - p.length >= 3);
    if (!d) return null;
    const who = s.slice(0, s.length - d.length).replace(/[.\-_]+$/, "");
    return who.length >= 2 && !/\s/.test(who) ? { to: `${who}@${d}`, sure: true } : null;
  }
  const who = s.slice(0, at), typed = s.slice(at + 1);
  if (!who || !typed || who.includes("@")) return null;
  let domain = typed, sure = false;
  if (!domain.includes(".")) {
    // "jane@gmail", "jane@gmailcom"
    const d = PROVIDERS.find(p => p.slice(0, p.lastIndexOf(".")) === domain || p.replace(".", "") === domain);
    if (!d) return null;
    return { to: `${who}@${d}`, sure: true };
  }
  const dot = domain.lastIndexOf("."), end = domain.slice(dot + 1);
  if (ENDINGS[end]) { domain = domain.slice(0, dot + 1) + ENDINGS[end]; sure = true; }
  if (!PROVIDERS.includes(domain) && !REAL.has(domain)) {
    // "gmail.co", "qq.cm", "hotmail.om": their own name with an ending they don't use
    const name = domain.slice(0, domain.lastIndexOf(".")), last = domain.slice(domain.lastIndexOf(".") + 1);
    const whole = /^(co|cm|om|c|cn|comcom)$/.test(last) ? PROVIDERS.find(p => p === `${name}.com`) : undefined;
    const near = whole ?? LONG.find(p => oneSlip(domain, p));
    if (near) domain = near;
  }
  return domain === typed ? null : { to: `${who}@${domain}`, sure };
}

/** A whole address that could take mail: what every box checks before it sends. */
export const okEmail = (s: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(s) && !fixEmail(s)?.sure;
