/* A word whose end \w* or \w+ is meant to match, in a pattern that closes words with (?![\p{L}]) (LESSONS 2026-12-07
   "a capitalised "Страна" or "Χώρα" was never read as a country box, nor "Nationalité" as a nationality"). \w is
   [A-Za-z0-9_] even under the u flag, so "nationalit\w*" stops before the é of "Nationalité", and the lookahead after
   it then fails: the word never matches. asciiTails(source) lists each \w* or \w+ that ends an alternative in one
   regular expression's source (or a template's text, with its backslashes doubled) that ends words with (?![\p{L}. */
export function asciiTails(src) {
  if (!/\(\?!\[\\{1,2}p\{L/.test(src)) return [];
  const out = [];
  for (const m of src.matchAll(/([\p{L}\]\)?]{1,24})\\{1,2}w[*+](?=[|)"'`])/gu)) out.push(m[0]);
  return out;
}
