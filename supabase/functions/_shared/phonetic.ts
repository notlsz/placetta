// How speech sounds alike, so the business's own words can be put back where a recognizer heard them as other words
// (Dec 6, the founder: "study linguistics, vowels, consonants, similar sounds"). One key per language, each keeping what
// listeners and recognizers hold on to and merging what they lose:
//
//   English, Metaphone's skeleton (Lawrence Philips, 1990): a word is its consonants, spelled as they sound (c before
//     e, i, y is s; ph is f; v is f; z is s; dge is j; gh and a w or y before no vowel are silent). Vowels are dropped
//     except a word's first, kept as one class, because vowels are what speech blurs most (seller and cellar are
//     both SLR, page and Paige are both PJ) and a recognizer's sound-alikes keep the consonants and change the vowels.
//   Mandarin, the fuzzy pinyin (模糊音) every Chinese input method offers, for the accents most Mandarin speakers
//     have: z/zh, c/ch, s/sh (Shanghai and the south say the retroflexes as dentals), n/l and r/l (Southwestern
//     Mandarin merges n and l), hu- and f- (Fujian and Hunan), -an/-ang, -en/-eng, -in/-ing (front and back nasals).
//     The readings it's given are already without tones.
//   Cantonese, the lazy sounds (懶音) of Hong Kong speech: n- said as l- (男 as 藍), ng- dropped or added (我 ngo5 as
//     o5), gw- and kw- said as g- and k- before o (國 as 角), -ng as -n (冷 as 懶), -k as -t (北 as 不), syllabic ng as m
//     (吳 as 唔). The key drops the tone too; a tone apart is still close, though less than the same tone.
//
// Sources: Metaphone (en.wikipedia.org/wiki/Metaphone); the fuzzy pinyin pairs of Rime's and Sogou's input methods;
// Zheng, Sproat, Jurafsky et al., "Accent Detection and Speech Recognition for Shanghai-Accented Mandarin" (retroflex to
// dental, en/eng and in/ing); "The Southwestern Mandarin /n/-/l/ Merger" (Frontiers in Communication, 2021); PolyU's
// Chinese Language Centre on Hong Kong initials and endings; en.wikipedia.org/wiki/Proper_Cantonese_pronunciation.
// Pure and small, so the app and the server share it.

const keyed = new Map<string, string>();
/** A word's English sound: Metaphone's consonant skeleton, its first vowel kept as A. Letters only; "" for none. */
export function soundKey(word: string): string {
  const raw = String(word ?? "").toLowerCase().replace(/[^a-z]/g, "");
  const was = keyed.get(raw);
  if (was != null) return was;
  const key = skeleton(raw);
  if (keyed.size > 5000) keyed.clear();
  keyed.set(raw, key);
  return key;
}
function skeleton(raw: string): string {
  let w = raw;
  if (!w) return "";
  w = w.replace(/^(kn|gn|pn|wr)/, (m) => m[1]).replace(/^ae/, "e").replace(/^x/, "s").replace(/^wh/, "w");
  w = w.replace(/([abd-z])\1+/g, "$1").replace(/mb$/, "m");
  const at = (i: number) => w[i] ?? "";
  const isV = (c: string) => c !== "" && "aeiou".includes(c);
  let out = "";
  for (let i = 0; i < w.length; i++) {
    const c = w[i], p = at(i - 1), n = at(i + 1), n2 = at(i + 2);
    switch (c) {
      case "a": case "e": case "i": case "o": case "u": if (i === 0) out += "A"; break;
      case "b": out += "B"; break;
      case "c":
        if (n === "i" && n2 === "a") out += "X";
        else if (n === "h") { out += p === "s" ? "K" : "X"; i++; }
        else if ("iey".includes(n) && n) { if (p !== "s") out += "S"; }
        else if (n === "k") { out += "K"; i++; }
        else out += "K";
        break;
      case "d": if (n === "g" && "iey".includes(n2) && n2) { out += "J"; i++; } else out += "T"; break;
      case "g":
        if (n === "h") { if (i === 0 || isV(n2)) out += "K"; i++; }              // ghost; night, laugh
        else if (n === "n" && (i + 2 === w.length || w.slice(i + 1) === "ned")) { /* silent: sign, signed */ }
        else if ("iey".includes(n) && n) out += "J";
        else out += "K";
        break;
      case "h": if (!isV(p) || isV(n)) out += "H"; break;                          // silent after a vowel, before none
      case "k": out += "K"; break;
      case "p": if (n === "h") { out += "F"; i++; } else out += "P"; break;
      case "q": out += "K"; break;
      case "s":
        if (n === "h") { out += "X"; i++; }
        else if (n === "i" && (n2 === "o" || n2 === "a")) out += "X";
        else out += "S";
        break;
      case "t":
        if (n === "i" && (n2 === "o" || n2 === "a")) out += "X";
        else if (n === "h") { out += "0"; i++; }
        else if (n === "c" && n2 === "h") { /* silent: the t of tch */ }
        else out += "T";
        break;
      case "v": out += "F"; break;
      case "w": if (isV(n)) out += "W"; break;
      case "x": out += "KS"; break;
      case "y": if (isV(n)) out += "Y"; break;
      case "z": out += "S"; break;
      default: out += c.toUpperCase();
    }
  }
  // one sound once: judge's two j's, the t of a double t
  return out.replace(/(.)\1+/g, "$1");
}

// hu- syllables that Fujian and Hunan speakers say as f- (and the other way): 湖 hu as 福 fu, 红 hong as 风 feng
const HU_F: Record<string, string> = { hu: "fu", hua: "fa", huan: "fan", huang: "fang", hui: "fei", hun: "fen", hong: "feng", huo: "fo" };

/** A Mandarin syllable (pinyin without tone) as an accent may say it: the fuzzy pinyin input methods offer. */
export function fuzzyPinyin(p: string): string {
  let s = String(p ?? "").toLowerCase().replace(/[^a-zü:v]/g, "");
  if (!s) return "";
  s = HU_F[s] ?? s;
  s = s.replace(/^zh/, "z").replace(/^ch/, "c").replace(/^sh/, "s").replace(/^[nr]/, "l");
  return s.replace(/ang$/, "an").replace(/eng$/, "en").replace(/ing$/, "in");
}

/** A Cantonese syllable (jyutping, tone or not) as Hong Kong speech often says it: the lazy sounds, without tone. */
export function fuzzyJyutping(j: string): string {
  let s = String(j ?? "").toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return "";
  if (s === "ng") return "m";                                   // 吳 ng4 as 唔 m4
  if (s.startsWith("ng") && s.length > 2) s = s.slice(2);       // 我 ngo5 as o5, 牛 ngau4 as au4
  s = s.replace(/^n/, "l");                                     // 你 nei5 as 李 lei5
  s = s.replace(/^gwo/, "go").replace(/^kwo/, "ko");             // 國 gwok3 as 角 gok3, 鄺 kwong3 as 抗 kong3
  return s.replace(/ng$/, "n").replace(/k$/, "t");               // 冷 laang5 as 懶 laan5, 北 bak1 as 不 bat1
}

/** Little words a recognizer splits a name into on its own ("mark is" is not Marcus): a run holding one is never a
 *  name heard apart. */
export const LITTLE_WORDS = new Set(["a", "an", "the", "is", "are", "was", "were", "be", "been", "am", "to", "of", "in", "on", "at", "it", "its", "us", "we", "me", "my", "our", "and", "or", "for", "as", "by", "so", "if", "no", "not", "do", "does", "did", "i", "you", "he", "she", "they", "them", "this", "that", "with", "from", "up", "out", "all", "any", "can", "will", "would", "has", "have", "had", "but", "his", "her", "their", "there", "what", "when", "who", "how"]);
