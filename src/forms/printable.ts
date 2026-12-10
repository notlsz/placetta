/* The letters an agency's PDF can print, in one place for the fill's check (src/forms/readback.ts), the line checks
   (src/validate.ts) and what Odelia puts on a US form (src/plan/prefill.ts, src/live.ts). */

/** Characters an agency's PDF can print: Latin-1, plus the curly quotes and dashes the fill turns into straight ones
 *  (src/forms/fill.ts, src/forms/boxes.ts). The fill leaves anything else out of the box, so "Phở" went onto the SS-4
 *  as "Ph", and the read-back keeps that application from being ready to file. */
export const UNPRINTABLE = /[^\t\n\r\x20-\x7E\xA0-\xFF‘’“”–—]/;

// Latin letters with no marks to take off: Polish ł, Turkish ı, Vietnamese đ, Maltese ħ, and the rest
const BASE: Record<string, string> = { ł: "l", Ł: "L", ı: "i", đ: "d", Đ: "D", ħ: "h", Ħ: "H", ŧ: "t", Ŧ: "T", ŀ: "l", Ŀ: "L",
  ŋ: "n", Ŋ: "N", œ: "oe", Œ: "Oe", ĸ: "k", ſ: "s", ƀ: "b", ƚ: "l", ɨ: "i", ʉ: "u" };

/** The line in letters the form prints, the way English writes these words. A line the form prints stays as it is
 *  ("Café Olé", "Bánh mì shop"). In a line with a letter it can't print every letter loses its marks, so the line
 *  reads one way: "Phở restaurant" is "Pho restaurant", "Nhà hàng Việt" is "Nha hang Viet", "Fırın" is "Firin",
 *  "Pierogarnia Łódź" is "Pierogarnia Lodz". Undefined when something else can't print: another script (Chinese,
 *  Korean, Cyrillic), an emoji, €, ™. */
export function printable(s: string): string | undefined {
  const t = s.normalize("NFC");
  if (!UNPRINTABLE.test(t)) return t;
  const out = [...t].map(c => /\p{M}/u.test(c) ? "" : !/\p{L}/u.test(c) ? c
    : BASE[c] ?? (UNPRINTABLE.test(c) ? c.normalize("NFKD") : c.normalize("NFD")).replace(/\p{M}/gu, "")).join("");
  return UNPRINTABLE.test(out) ? undefined : out;
}

/** The letters in a line the form can't print, once each ("ở, ễ"), for a note that names them. */
export const unprintableIn = (s: string) => [...new Set([...s.normalize("NFC")].filter(c => UNPRINTABLE.test(c)))];
