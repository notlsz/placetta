/* npm run test:late: a pattern cut to its text (src/lateWords.ts) answers exactly as the whole pattern does.

   Three proofs: letters equal in both cases are equal to it too, for all of Unicode; 60,000 patterns made at random,
   each against texts made of its own words; and every pattern the product uses it for, against the red team's attacks,
   ordinary mail, the forms library's own words and texts put together from the pattern's own alternatives. */
import { late, LateRegExp, plainCase } from "../src/lateWords";
import { RULES } from "../supabase/functions/_shared/injection.ts";
import * as registry from "../src/forms/registry";
import * as served from "../src/forms/served";
import { FORMS } from "../src/forms/registry";
import { BENIGN } from "./redteam/benign";

let bad = 0, n = 0;
const ok = (what: string, pass: boolean, why = "") => { n++; if (!pass) { bad++; console.log(`FAIL  ${what}${why ? `: ${why}` : ""}`); } else console.log(`ok    ${what}`); };
let seed = 20261224;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const of = <T,>(xs: readonly T[]): T => xs[Math.floor(rnd() * xs.length)];
/** The same answer: where, what, and every group. */
const same = (a: RegExpExecArray | null, b: RegExpExecArray | null) => (!a && !b) || (!!a && !!b && a.index === b.index && a.length === b.length && a.every((x, i) => x === b[i]));

{ // every letter that a case-blind pattern takes for another is the same letter here
  const cased: string[] = [], all: string[] = [];
  for (let c = 1; c < 0x20000; c++) { if (c >= 0xd800 && c <= 0xdfff) continue; const s = String.fromCodePoint(c); all.push(s); if (s.toLowerCase() !== s || s.toUpperCase() !== s) cased.push(s); }
  const text = all.join(""), bmp = all.filter(s => s.length === 1).join(""); let wrong = "";
  for (const c of cased) for (const [flags, t] of [["gi", bmp], ["giu", text]] as const) {
    if (flags === "gi" && c.length > 1) continue;
    for (const m of t.match(new RegExp(c, flags)) ?? []) if (plainCase(m) !== plainCase(c)) wrong ||= `${c} and ${m} (${flags})`;
  }
  ok(`${cased.length} letters with another case: equal to a pattern, equal here`, !wrong, wrong);
}

{ // patterns made at random, from the pieces real ones are made of
  let named = 0;
  const letters = ["a", "b", "c", "ab", "bc", "abc", "tea", "shop", "é", "ß", "茶", "店", "🧋", "s", "-", " ", "}", "]"];
  const seq = (d: number): string => { let s = ""; for (let k = 1 + Math.floor(rnd() * 4); k > 0; k--) s += part(d); return s; };
  const alt = (d: number): string => { const o = []; for (let k = 1 + Math.floor(rnd() * 3); k > 0; k--) o.push(seq(d)); return o.join("|"); };
  const part = (d: number): string => {
    const q = () => of(["", "", "", "", "?", "*", "+", "{2}", "{0,1}", "{1,2}", "??", "+?"]);
    const r = rnd();
    if (d <= 0 || r < 0.55) { const l = of(letters); return l.length > 1 ? l : l + q(); }
    if (r < 0.62) return of(["\\b", "^", "$", "(?!\\s)", "(?<!a)"]);
    if (r < 0.7) return of(["[ab]", "[^a]", ".", "\\s", "\\w", "[\\w-]", "[)|(]", "\\.", "\\-", "\\u0061", "\\x62", "\\p{L}", "\\u{1f9cb}", "\\1", "[\\]a]", "{", "\\cA"]) + q();
    if (r < 0.71) return `(?=${alt(d - 1)})${of(["", "?"])}`;
    if (r < 0.92) return `(?:${alt(d - 1)})${q()}`;
    if (r < 0.95) return `(${of(["", "", `?<g${++named}>`])}${alt(d - 1)})${q()}`;
    return `(?${of(["=", "!", "<=", "<!"])}${alt(d - 1)})`;
  };
  let wrong = "", tried = 0, cut = 0, hits = 0;
  for (let k = 0; k < 60_000 && !wrong; k++) {
    const src = alt(3), flags = of(["", "i", "iu", "u", "gi", "g"]); let whole: RegExp, l: LateRegExp;
    try { whole = new RegExp(src, flags); l = late(src, flags) as LateRegExp; } catch { continue; }
    for (let j = 0; j < 4; j++) {
      let t = ""; for (let m = Math.floor(rnd() * 7); m > 0; m--) t += of([...letters, "A", "TEA", "Shop", "É", ".", "x"]);
      tried++; whole.lastIndex = l.lastIndex = 0;
      const a = whole.exec(t), b = l.exec(t); if (a) hits++; const c = l.for(t); if (!c || c.source !== whole.source) cut++;
      if (!same(a, b) || whole.lastIndex !== l.lastIndex) wrong = `/${src}/${flags} on ${JSON.stringify(t)}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`;
      else if (t.replace(whole, "_") !== t.replace(l, "_")) wrong = `replace with /${src}/${flags} on ${JSON.stringify(t)}`;
    }
  }
  ok(`patterns made at random: ${tried} texts, ${hits} matched, ${cut} answered on a shorter pattern`, !wrong && hits > 20_000 && cut > 50_000, wrong);
}

{ // the patterns the product uses it for, on texts of every kind
  const texts = new Set<string>(["", " ", "Pearl River Tea LLC", "milk tea shop in Tampa", "sklep spożywczy w Warszawie", "a burrito shop that sells software", "панаде́рия", "5000 Westheimer Rd, Houston, TX 77056"]);
  for (const b of BENIGN) texts.add(b.text);
  for (const f of FORMS) { texts.add(f.title.en); texts.add(f.title.zh); texts.add(f.agency.en); }
  const used: [string, RegExp][] = [...Object.entries({ ...registry, ...served }).filter((e): e is [string, RegExp] => e[1] instanceof LateRegExp), ...RULES.map((r): [string, RegExp] => [r.why, r.re])];
  // texts put together from the pattern's own words, so each of its sides is there to be found
  const words = [...new Set(used.flatMap(([, re]) => re.source.split(/[|()\\[\]{}?*+^$.:=!<>]+/).filter(w => /[\p{L}\p{N}]{2}/u.test(w))))];
  for (let k = 0; k < 6000; k++) { let t = ""; for (let m = 1 + Math.floor(rnd() * 6); m > 0; m--) t += of(words) + of([" ", " ", ", ", "", "-"]); texts.add(rnd() < 0.3 ? t.toUpperCase() : t); }
  let wrong = "", tried = 0, hits = 0;
  for (const [name, re] of used) {
    const whole = new RegExp(re.source, re.flags), l = late(re.source, re.flags);
    for (const t of texts) { tried++; whole.lastIndex = l.lastIndex = 0; const a = whole.exec(t); if (a) hits++; if (!same(a, l.exec(t))) { wrong ||= `${name} on ${JSON.stringify(t.slice(0, 120))}`; } }
  }
  ok(`${used.length} patterns in use on ${texts.size} texts: ${tried} answers, ${hits} matches, all the same`, !wrong && hits > 1000, wrong);
}
console.log(bad ? `\ntest:late FAILED (${bad} of ${n})` : `\ntest:late: ${n} proofs hold`);
process.exit(bad ? 1 : 0);
