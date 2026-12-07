// The business's own words, put back where a recognizer heard them apart or as sound-alikes, before any model sees the
// text and whether or not one answers. Shared by the app (src/speech.ts: the browser's take, its guesses) and the
// server (dictation.ts, the tts function), so it holds no instructions, no prompt and no model choice: vite.config.ts
// lets it into the browser build. Pure, so it's tested (dictation_test.ts, scripts/speech-test.ts).
import { LITTLE_WORDS, soundKey } from "./phonetic.ts";

/* ---------- Dec 6, the founder: "100x better accuracy". A recognizer that doesn't know a name writes it as the words it
   sounds like: "moon leaf tea" for Moonleaf Tea, "c d t f a" for CDTFA, "o delia" for Odelia. Where the words heard,
   run together, are exactly one of the business's words, it's put back as the business spells it. Where they only
   sound like it (phonetic.ts soundKey: the consonants as they sound, the vowels let go, as speech blurs vowels most),
   it's put back when the run can't be anything else: a term of several words with one of its words heard as itself
   and the others as sound-alikes ("cellar permit" is the Seller's permit), or a name heard as several words, none of
   them a little word ("moon leave" is Moonleaf, "oh delia" is Odelia, "mark is" stays). One word heard as another
   single word is left to the editor: "flashing" may be what was said, not Flushing. Chinese names heard as
   sound-alikes are _shared/soundalike.ts's (the server's). ---------- */
const compact = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
/** Words every Placetta dictation may hold: Odelia's and Placetta's names, and the letters of filings everyone spells
 *  out (an LLC's EIN, the IRS, a DBA). A business's own spelling of one comes first. */
export const ALWAYS_WORDS = ["Odelia", "Placetta", "LLC", "LLP", "EIN", "FEIN", "ITIN", "DBA", "IRS", "DMV", "SBA", "USPS", "CPA", "FDA", "USDA", "OSHA", "HVAC", "NYC", "CDTFA", "FTB", "EDD", "DCWP"];
const plain = (t: string) => t.toLowerCase().replace(/[’']/g, "");
type Sound = { w: string; raw: string[]; parts: string[]; keys: string[]; key: string };
/** One word the other's plural (licenses and license, permit and permits): the term's own word as said, inflected. */
const inflected = (a: string, b: string) => a !== b && (a === b + "s" || a === b + "es" || b === a + "s" || b === a + "es");
/** Two spellings a third apart at most: the edits to turn one into the other, over the longer's length. */
function near(a: string, b: string): boolean {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length] <= Math.max(a.length, b.length) / 3;
}
/** The business's word a run of heard words sounds like, if the run can't be anything else (above). */
function soundsLike(run: string[], sounds: Sound[]): string | undefined {
  const low = run.map(plain);
  if (low.length < 2) return undefined;
  const joined = soundKey(low.join(""));
  for (const s of sounds) {
    // as many words as the term: each the term's own word or one that sounds like it, one at least its own
    if (s.parts.length === low.length) {
      let same = 0, ok = true;
      for (let k = 0; k < low.length && ok; k++) {
        if (low[k] === s.parts[k]) { same++; continue; }
        const heard = soundKey(low[k]), owner = /['’]s$/.test(s.raw[k]);
        // a possessive the recognizer didn't hear is still the word (seller, or cellar, for seller's)
        if (owner && !LITTLE_WORDS.has(low[k]) && heard === soundKey(s.raw[k].replace(/['’]s$/, ""))) continue;
        // the term's own word in the plural or the singular is what was said (business licenses stays plural)
        ok = !inflected(low[k], s.parts[k]) && !LITTLE_WORDS.has(low[k]) && s.keys[k].length >= 2 && heard === s.keys[k];
      }
      if (ok && same >= 1 && same < low.length) return s.w;
    }
    // a word or term heard as more words that run together to its sound and nearly its letters (a split keeps them:
    // "oh delia", "moon leave"; "et al" and "police said" share Odelia's and Placetta's consonants, not their letters),
    // none of them little, one of the term's kept
    if (joined.length >= 3 && joined === s.key && !low.some((t) => LITTLE_WORDS.has(t))
      && (s.parts.length === 1 ? low.length >= 2 : low.length !== s.parts.length && low.some((t) => s.parts.includes(t)))
      && near(low.join("").replace(/[^a-z]/g, ""), s.parts.join("").replace(/[^a-z]/g, ""))) return s.w;
  }
  return undefined;
}
export function snapWords(text: string, words: string[]): { text: string; fixed: { from: string; to: string }[]; found: string[] } {
  const latin: string[] = [];
  for (const w of [...words, ...ALWAYS_WORDS]) {
    if (!/^[\p{Script=Latin}\p{N}][\p{Script=Latin}\p{N}'’ .&-]*$/u.test(w) || compact(w).length < 3) continue;
    if (!latin.some((x) => compact(x) === compact(w))) latin.push(w);
  }
  if (!/[A-Za-z]/.test(text)) return { text, fixed: [], found: [] };
  const want = new Map(latin.map((w) => [compact(w), w]));
  // the sound of each word that is a word, not letters (an acronym is matched by its letters above)
  const sounds: Sound[] = latin.filter((w) => w !== w.toUpperCase() && compact(w).length >= 5).map((w) => {
    const raw = w.toLowerCase().split(/[\s-]+/).filter(Boolean), parts = raw.map(plain);
    return { w, raw, parts, keys: parts.map(soundKey), key: soundKey(parts.join("")) };
  });
  // the words heard, each with where it sits, so a run of them can be put back as one
  const toks = [...text.matchAll(/[\p{Script=Latin}\p{N}'’]+/gu)].map((m) => ({ t: m[0], at: m.index ?? 0 }));
  const fixed: { from: string; to: string }[] = [], found: string[] = [];
  let out = "", last = 0, i = 0;
  while (i < toks.length) {
    let hit = 0, to = "", word = "";
    // the longest run first (six words at most), then shorter
    for (let n = Math.min(6, toks.length - i); n >= 1 && !hit; n--) {
      const run = toks.slice(i, i + n);
      // a run is words next to each other: only spaces or hyphens between them
      if (run.some((r, k) => k > 0 && !/^[\s-]*$/.test(text.slice(run[k - 1].at + run[k - 1].t.length, r.at)))) continue;
      const w = want.get(compact(run.map((r) => r.t).join(""))) ?? soundsLike(run.map((r) => r.t), sounds);
      if (!w) continue;
      const from = text.slice(run[0].at, run[n - 1].at + run[n - 1].t.length);
      word = w;
      // one word only when its case or letters differ (sellers for Seller's), a run whenever it's split
      if (from === w || (n === 1 && from.toLowerCase() === w.toLowerCase() && w !== w.toUpperCase())) { hit = n; to = from; continue; }
      hit = n; to = w;
    }
    if (!hit) { i++; continue; }
    const first = toks[i], end = toks[i + hit - 1];
    const from = text.slice(first.at, end.at + end.t.length);
    out += text.slice(last, first.at) + to;
    if (to !== from) fixed.push({ from, to });
    if (!found.includes(word)) found.push(word);
    last = end.at + end.t.length;
    i += hit;
  }
  return { text: out + text.slice(last), fixed, found };
}
