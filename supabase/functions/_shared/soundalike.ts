// The business's Chinese names and terms, put back where a recognizer heard them as sound-alikes (Dec 6, the founder:
// voice "100x better accuracy"; "study linguistics, vowels, consonants, similar sounds"). A recognizer that doesn't know
// 月叶茶 writes 月夜茶; one that doesn't know 陈品村 writes 陈频村, or 陈平村 when the speaker's accent says pin as ping;
// Cantonese heard as 食環處 is 食環署 (both cyu5), and 藍記 is 南記 said the Hong Kong way, n as l.
//
// Each character has its readings, every reading it can have, in Mandarin (pinyin without tones) and in Cantonese
// (jyutping with its tone), and each reading its accent key (phonetic.ts: Mandarin's fuzzy pinyin, Cantonese's lazy
// sounds). Two characters are the same (0), sound the same (1: a reading in common), or sound alike in an accent (2: a
// key in common, Mandarin's for Mandarin, Cantonese's for Cantonese). A span of the text is the business's word heard
// as a sound-alike when every character is one of those, it isn't the word already, at most one character in three is
// only alike in an accent, and the span is no further from the word than one point a character (three characters: two
// homophones, or one accent's sound beside a homophone and the same character). Words of three characters or more are
// put back, in the text's own script (traditional where the text is, as Cantonese is written); two-character ones go
// to the editor as a hint, since a short span sounds like too much. Server-only (tts): the reading and script tables
// are a megabyte the app doesn't load.
import { pinyin } from "npm:pinyin-pro@3.29.3";
import * as OpenCC from "npm:opencc-js@1.0.5";
import ToJyutping from "npm:to-jyutping@3.1.1";
import { fuzzyJyutping, fuzzyPinyin } from "./phonetic.ts";

const toCn = OpenCC.Converter({ from: "hk", to: "cn" });
const toHk = OpenCC.Converter({ from: "cn", to: "hk" });
const HAN = /^\p{Script=Han}$/u;

type Sounds = { exact: Set<string>; mandarin: Set<string>; cantonese: Set<string> };
const seen = new Map<string, Sounds>();
/** A character's sounds: its readings (pinyin without tones, m:; jyutping with tones, c:) and their accent keys. A
 *  character that isn't Chinese sounds like itself only. */
function sounds(c: string): Sounds {
  let r = seen.get(c);
  if (!r) {
    if (!HAN.test(c)) r = { exact: new Set([c.toLowerCase()]), mandarin: new Set(), cantonese: new Set() };
    else {
      const m = pinyin(c, { toneType: "none", type: "array", multiple: true }) as string[];
      const y = (ToJyutping.getJyutpingCandidates(c)?.[0]?.[1] ?? []) as string[];
      r = {
        exact: new Set([...m.map((x) => `m:${x}`), ...y.map((x) => `c:${x}`)]),
        mandarin: new Set(m.map(fuzzyPinyin).filter(Boolean)),
        cantonese: new Set(y.map(fuzzyJyutping).filter(Boolean)),
      };
    }
    seen.set(c, r);
  }
  return r;
}
const meet = (a: Set<string>, b: Set<string>) => { for (const x of a) if (b.has(x)) return true; return false; };

/** The language the text was heard in decides which accents count: Mandarin's (Shanghainese is written as standard
 *  Chinese, and Shanghai's accent is the fuzzy pinyin's z/zh and en/eng), Cantonese's, or both. */
export type Heard = "en" | "zh" | "yue" | "wuu" | "auto";

/** How far one character heard is from the word's: 0 the same (in either script), 1 the same sound, 2 alike in an
 *  accent, Infinity otherwise. */
export function apart(a: string, b: string, lang: Heard = "auto"): number {
  if (a === b || toCn(a) === toCn(b)) return 0;
  const x = sounds(a), y = sounds(b);
  if (meet(x.exact, y.exact)) return 1;
  if (lang !== "yue" && meet(x.mandarin, y.mandarin)) return 2;
  if (lang !== "zh" && lang !== "wuu" && meet(x.cantonese, y.cantonese)) return 2;
  return Infinity;
}

export type Alike = { from: string; to: string };

/** Cantonese as Hong Kong writes it: traditional characters, where an ear wrote it in simplified ones (text that is
 *  traditional already, even in part, is left as it is). */
export const traditional = (text: string): string => (toCn(text) !== text ? text : toHk(text));

/** The business's Chinese words heard as sound-alikes: the text with the long ones put back, what was put back, and
 *  the short ones for the editor to judge. */
export function snapSoundAlikes(text: string, words: string[], lang: Heard = "auto"): { text: string; fixed: Alike[]; hints: Alike[] } {
  const han = [...new Set(words.map((w) => w.trim()).filter((w) => /^\p{Script=Han}{2,8}$/u.test(w)))];
  if (!han.length || !/\p{Script=Han}/u.test(text)) return { text, fixed: [], hints: [] };
  // the text's own script: traditional where converting it to simplified changes it
  const trad = toCn(text) !== text;
  const chars = [...text];
  const fixed: Alike[] = [], hints: Alike[] = [];
  // longest words first, so 月叶茶奶茶店 wins over 月叶茶
  for (const w of han.sort((a, b) => b.length - a.length)) {
    const wc = [...toCn(w)], n = wc.length;
    for (let i = 0; i + n <= chars.length; i++) {
      const span = chars.slice(i, i + n);
      if (!span.every((c) => HAN.test(c))) continue;
      const simple = [...toCn(span.join(""))];
      if (simple.join("") === wc.join("")) continue;           // the word itself, in either script
      const d = simple.map((c, k) => apart(c, wc[k], lang));
      const total = d.reduce((s, x) => s + x, 0), accent = d.filter((x) => x === 2).length;
      if (!Number.isFinite(total) || total > n || accent > Math.max(1, Math.floor(n / 3))) continue;
      // the business's own spelling when it's in the text's script (南記粉麵 stays 麵: 面 back to traditional could be 面)
      const from = span.join(""), to = trad ? (toCn(w) !== w ? w : toHk(w)) : wc.join("");
      if (n >= 3) {
        chars.splice(i, n, ...[...to]);
        fixed.push({ from, to });
      } else if (!hints.some((h) => h.from === from)) hints.push({ from, to });
    }
  }
  return { text: chars.join(""), fixed, hints };
}
