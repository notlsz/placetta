/* A person's name as an agency's form splits it: given names in one box, the surname in another. One reader for the free plan's
   forms (src/once/facts.ts), the boxes of a PDF (src/forms/boxes.ts) and a visa (src/visas/prepare.ts, src/start.ts). Until 2026-12-26
   each took the last word: "John Smith Jr." was Mr. Jr., and "Chen, Mei" was Mei. Pure. What a name alone can't say (two Spanish
   surnames, a family name written first with no comma) is left as it was: the last word. So is "de la Cruz", which scripts/once-test.ts
   holds to "Cruz": whether it should be whole is the founder's to say (docs/BUG-HUNT.md, 2026-12-26 20:40). */

const SUFFIX = /^(?:jr|sr|ii|iii|iv)\.?$/i, TITLED = /^(?:mr|mrs|ms|mx|miss|dr)\.?$/i;
/** What follows a name after a comma and is no name: what they are, or their degree. */
const AFTER = /^(?:m\.?d|ph\.?d|cpa|esq|esquire|dds|co-?owner|owner|organi[sz]er|president|(?:managing )?(?:member|partner|director)|general partner|(?:general )?manager|officer|secretary|treasurer|ceo|cfo|coo|founder|agent)\.?\b/i;
const DEGREE = /^(?:M\.?D|Ph\.?D|CPA|Esq|DDS)\.?$/;
const FIRM = /\b(?:l\.?l\.?c|l\.?l\.?p|inc|incorporated|corp|corporation|co|company|ltd|limited)\.?$/i;
/** "John Smith Jr." is John, Smith Jr. A name of one word is all surname; a company's isn't split into people's. */
export function personName(name: string): { given: string; family: string } {
  let s = name.normalize("NFC").replace(/，/g, ",").replace(/\s+/g, " ").trim(), tail = "";
  const old = (): { given: string; family: string } => { const w = s.split(" "); return { given: w.slice(0, -1).join(" "), family: w[w.length - 1] }; };
  if (FIRM.test(s)) return old();
  const parts = s.split(",").map((x) => x.trim()).filter(Boolean); let turned = "";
  if (parts.length > 1) {
    const rest = parts.slice(1).filter((x) => !AFTER.test(x) && (SUFFIX.test(x) ? ((tail = x), false) : true));
    // "Chen, Mei": the surname, then the rest
    if (rest.length === 1) turned = parts[0]; else if (rest.length > 1) return old();
    s = rest[0] ?? parts[0];
  }
  let w = s.split(" "); while (w.length > 1 && TITLED.test(w[0])) w = w.slice(1);
  if (w.length > 2 && DEGREE.test(w[w.length - 1])) w = w.slice(0, -1);
  if (w.length > 1 && SUFFIX.test(w[w.length - 1])) tail = w.pop()!;
  const end = (family: string) => (tail ? `${family} ${tail}` : family);
  if (turned) return { given: w.join(" "), family: end(turned) };
  return { given: w.slice(0, -1).join(" "), family: end(w[w.length - 1]) };
}
