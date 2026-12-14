/* The letters an agency's PDF can print, in one place for the fill's check (src/forms/readback.ts), the line checks
   (src/validate.ts) and what Odelia puts on a US form (src/plan/prefill.ts, src/live.ts). */

/** Characters an agency's PDF can print: Latin-1, plus the curly quotes and dashes the fill turns into straight ones
 *  (src/forms/fill.ts, src/forms/boxes.ts). The fill leaves anything else out of the box, so "Phở" went onto the SS-4
 *  as "Ph", and the read-back keeps that application from being ready to file. */
const LATIN1 = /[^\t\n\r\x20-\x7E\xA0-\xFF‘’“”–—]/;

/* What a keyboard types that the form prints another way, written the way the form prints it. A Chinese keyboard's
   full-width digits, letters and punctuation ("１３６-２０ Roosevelt Ave，Flushing", its 　 space, 。 and 、), a phone's
   … and its narrow, thin and zero-width spaces, other hyphens and quotes (‐ ‑ − ‚ „ ′ ″), ™ and ℠ (no part of a
   registered name) and № are each one or more Latin-1 characters. Until 2026-12-10 the check before approval took
   them, the fill left them out ("136-20" printed as "-") and the read-back kept the application from being ready. */
const AS_PRINTED: [RegExp, string | ((c: string) => string)][] = [
  [/，/g, ", "], [/；/g, "; "], [/：/g, ": "], [/[\uFF01-\uFF5E]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)],
  [/[\u2000-\u200A\u202F\u205F\u3000]/g, " "], [/[\u200B-\u200D\u2060\uFEFF]/g, ""],
  [/、/g, ", "], [/。/g, ". "], [/…/g, "..."], [/[‐‑‒―−]/g, "-"], [/[‚‛′]/g, "'"], [/[„‟″]/g, '"'],
  [/[™℠]/g, ""], [/№/g, "No. "],
];
/** The line with what a keyboard types written as the form prints it (above), in composed form: "e" and a separate
 *  accent mark, as a Mac or a pasted file name gives "Café", is "é". Everything else stays as it is. */
export function asPrinted(s: string): string {
  const t = s.normalize("NFC");
  if (!/[\uFF01-\uFF5E\u2000-\u200D\u202F\u205F\u2060\u3000\uFEFF、。…‐‑‒―−‚‛′„‟″™℠№]/.test(t)) return t;
  return AS_PRINTED.reduce((x, [re, to]) => x.replace(re, to as string), t).replace(/ {2,}/g, " ").replace(/ +([,.])/g, "$1").trim();
}

/** Whether a line has a character the form can't print once what a keyboard types is written the form's way. */
export const UNPRINTABLE = { test: (s: string) => LATIN1.test(asPrinted(s)) };

// Latin letters with no marks to take off: Polish ł, Turkish ı, Vietnamese đ, Maltese ħ, and the rest
const BASE: Record<string, string> = { ł: "l", Ł: "L", ı: "i", đ: "d", Đ: "D", ħ: "h", Ħ: "H", ŧ: "t", Ŧ: "T", ŀ: "l", Ŀ: "L",
  ŋ: "n", Ŋ: "N", œ: "oe", Œ: "Oe", ĸ: "k", ſ: "s", ƀ: "b", ƚ: "l", ɨ: "i", ʉ: "u" };

/** The line in letters the form prints, the way English writes these words. A line the form prints stays as it is
 *  ("Café Olé", "Bánh mì shop"). In a line with a letter it can't print every letter loses its marks, so the line
 *  reads one way: "Phở restaurant" is "Pho restaurant", "Nhà hàng Việt" is "Nha hang Viet", "Fırın" is "Firin",
 *  "Pierogarnia Łódź" is "Pierogarnia Lodz". Undefined when something else can't print: another script (Chinese,
 *  Korean, Cyrillic), an emoji, €. */
export function printable(s: string): string | undefined {
  const t = asPrinted(s);
  if (!UNPRINTABLE.test(t)) return t;
  const out = [...t].map(c => /\p{M}/u.test(c) ? "" : !/\p{L}/u.test(c) ? c
    : BASE[c] ?? (UNPRINTABLE.test(c) ? c.normalize("NFKD") : c.normalize("NFD")).replace(/\p{M}/gu, "")).join("");
  return UNPRINTABLE.test(out) ? undefined : out;
}

/** The letters in a line the form can't print, once each ("ở, ễ"), for a note that names them. */
export const unprintableIn = (s: string) => [...new Set([...asPrinted(s)].filter(c => UNPRINTABLE.test(c)))];
