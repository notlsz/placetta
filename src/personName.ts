/* A person's name as an agency's form splits it: given names in one box, the surname in another. One reader for the free plan's
   forms (src/once/facts.ts), the boxes of a PDF (src/forms/boxes.ts), an importer's officer (src/plan/prefill.ts) and a visa
   (src/visas/prepare.ts, src/start.ts). Until 2026-12-26 each took the last word: "John Smith Jr." was Mr. Jr., "Chen, Mei" was Mei, and
   "Maria de la Cruz" was Cruz. The founder, 2026-12-26: a surname like "de la Cruz" stays whole. Pure. What a name alone can't say (two
   Spanish surnames, a family name written first with no comma) is left as it was: the last word. */

const SUFFIX = /^(?:jr|sr|ii|iii|iv)\.?$/i, TITLED = /^(?:mr|mrs|ms|mx|miss|dr)\.?$/i;
/** What follows a name after a comma and is no name: what they are, or their degree. */
const AFTER = /^(?:m\.?d|ph\.?d|cpa|esq|esquire|dds|co-?owner|owner|organi[sz]er|president|(?:managing )?(?:member|partner|director)|general partner|(?:general )?manager|officer|secretary|treasurer|ceo|cfo|coo|founder|agent)\.?\b/i;
const DEGREE = /^(?:M\.?D|Ph\.?D|CPA|Esq|DDS)\.?$/;
const FIRM = /\b(?:l\.?l\.?c|l\.?l\.?p|inc|incorporated|corp|corporation|co|company|ltd|limited)\.?$/i;
/** The small words a surname begins with: "de la Cruz", "van der Berg", "bin Laden". In small letters beside a capital they can be nothing else. */
const SMALL = new Set("de del dela della dello dei degli dal dalla di da das do dos du des la las le les lo los van von vom zu zum zur der den dem het ten ter te af av bin bint binti ibn ben abu al el ap mac mc st. san santa santo o' 't".split(" "));
/** The ones that begin a surname in capitals too ("Oscar De La Hoya", "Robert De Niro", "OMAR AL SAUD"). "La", "Le", "Do", "Du", "Bin" and "Ben" in
 *  capitals are names of their own as often, so they only follow one of these. */
const BIG = new Set("de del dela della di da das dos van von al el mc st. o'".split(" "));
/** Surnames after which a "Van", "De" or "Di" is half of a Vietnamese or Chinese given name: Minh Van Nguyen is Mr. Nguyen, Wei De Chen Mr. Chen. */
const ASIAN = new Set(("nguyen tran le pham hoang huynh phan vu vo dang bui do ngo duong ly truong dinh mai trinh dao doan luong luu lam ha ho cao thai chau quach ta to tang vuong kieu lai " +
  "wang li zhang liu chen yang huang zhao wu zhou xu sun ma zhu hu guo he gao lin luo zheng liang xie song tang han feng deng peng zeng xiao tian dong yuan pan cai jiang yu ye cheng wei su lu ding shen yao tan fan jin shi jia xia fu fang bai meng qin qiu yan lei tao gu qian dai mo kong " +
  "chan wong cheung lau leung ng tsang yeung kwok chow tse mak fung yip kwan choi siu lui chiu tsui poon hui tsai hsu").split(" "));
const plainly = (w: string) => w.normalize("NFD").replace(/\p{M}/gu, "").replace(/\u0111/gi, "d").replace(/\u2019/g, "'").toLowerCase();
/** Where the surname begins: at the last word, or at the small words before it. "y" joins two surnames when it's written small: Ortega y Gasset. */
function surnameAt(w: string[], from = 1): number {
  let at = w.length - 1; if (ASIAN.has(plainly(w[at]))) return at;
  // small letters say something only where the surname itself has a capital: "maria de la cruz" and "MARIA DE LA CRUZ" are read as "Maria De La Cruz" is
  const small = (x: string) => /^\p{Lu}/u.test(w[w.length - 1].replace(/^\p{Ll}['\u2019]/u, "")) && /^\p{Ll}/u.test(x);
  for (;;) {
    let i = at; while (i > from && SMALL.has(plainly(w[i - 1]))) i--;
    while (i < at && !small(w[i]) && !BIG.has(plainly(w[i]))) i++;
    if (i - 2 >= from && w[i - 1] === "y") { at = i - 2; continue; }
    return i;
  }
}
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
  if (turned) {
    // "Beethoven, Ludwig van": a list puts the small words last
    let i = w.length; while (i > 1 && /^\p{Ll}/u.test(w[i - 1]) && SMALL.has(plainly(w[i - 1]))) i--;
    return { given: w.slice(0, i).join(" "), family: end([...w.slice(i), turned].join(" ")) };
  }
  // "de la Cruz" by itself is a surname with no given name; "De Hua Li" and "Van Morrison" are whole names
  const all = surnameAt(w, 0), at = all === 0 && (w.length > 2 || /^\p{Ll}/u.test(w[0])) && w.slice(0, -1).every((x) => SMALL.has(plainly(x))) && !/^\p{Ll}/u.test(w[w.length - 1]) ? 0 : surnameAt(w);
  return { given: w.slice(0, at).join(" "), family: end(w.slice(at).join(" ")) };
}
