/* Talking to Odelia, the way Wispr Flow and ChatGPT dictation do it: what you say appears as you say it, the filler is
   taken out, and it lands in the message box for a look before it's sent.

   Two ways in, free unless the founder turns paying on (VOICE_PAID=1; Dec 6: "I dont want to pay money for these
   languages"):
     the server's ear for the language, where it hears better than the browser (supabase/functions/tts,
       _shared/dictation.ts earsFor): free, Whisper on Groq's free plan for Chinese and English mixed, Azure Speech's free
       tier for Shanghainese; paid, Fun-ASR, gpt-transcribe or Wispr Flow's API first. A recorded clip, heard, edited,
       in the box
     the browser's own speech recognition (Chrome, Edge, Safari) for the rest: free and live, one language at a time,
       kept whole (src/hooks.ts useSpeechToText) and edited the same way. When the server's ear doesn't answer, the
       browser hears the rest of the visit */

/** English and Mandarin filler, as people say it into a microphone: um, uh, er, hmm; 嗯, 呃, 额. Only sounds, never words
 *  that can carry meaning ("like", "so", "那个", "就是" stay). */
const FILLER_EN = /\b(?:u+m+|u+h+m*|e+r+m*|h+m+|a+h+)\b[,.]?\s*/gi;
const FILLER_ZH = /(?:^|(?<=[，。！？\s]))[嗯呃额]+[，,。\s]*/g;

/** Contractions a recognizer can write without their apostrophe, where the word without one is no other word ("its",
 *  "were", "well", "ill", "lets" and "shed" are words, so they stay as heard). */
const CONTRACTED: Record<string, string> = {
  whats: "what's", thats: "that's", theres: "there's", heres: "here's", wheres: "where's", whos: "who's", hows: "how's",
  dont: "don't", doesnt: "doesn't", didnt: "didn't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't",
  cant: "can't", wont: "won't", couldnt: "couldn't", shouldnt: "shouldn't", wouldnt: "wouldn't", havent: "haven't",
  hasnt: "hasn't", hadnt: "hadn't", youre: "you're", theyre: "they're", youve: "you've", weve: "we've", theyve: "they've",
  ive: "I've", im: "I'm", youll: "you'll", theyll: "they'll", itll: "it'll", shes: "she's", hes: "he's",
};

/** Cleans a transcript: drops filler sounds and words said twice in a row ("the the"), tidies spaces and punctuation,
 *  puts back an apostrophe a contraction lost, and starts English with a capital. Leaves everything else exactly as
 *  said: letters spelled out ("l l c") and digits ("5 5 5 1 2 1 2") are never a word said twice. */
export function cleanSpeech(text: string, lang: "en" | "zh"): string {
  let s = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!s) return "";
  s = s.replace(FILLER_ZH, "");
  s = s.replace(FILLER_EN, "");
  // a word said twice in a row, a slip of the tongue (but not "that that" across a comma, a letter spelled out, a digit)
  s = s.replace(/(?<![\p{L}\p{N}'’])(\p{L}[\p{L}'’]*)(?:\s+\1)+(?![\p{L}\p{N}'’])/giu, (m, w: string) => (/^(had|that)$/i.test(w) || (w.length === 1 && !/^[ai]$/i.test(w)) ? m : w));
  s = s.replace(/\s+([,.?!，。？！])/g, "$1").replace(/([,，])\1+/g, "$1").replace(/^[,，.。\s]+/, "").replace(/\s{2,}/g, " ").trim();
  if (lang === "en") s = s.replace(/\b[A-Za-z]+\b/g, (w) => {
    const c = CONTRACTED[w.toLowerCase()];
    // as heard in lowercase or with a capital; never an acronym (IM)
    if (!c || (w !== w.toLowerCase() && w.slice(1) !== w.slice(1).toLowerCase())) return w;
    return w[0] === w[0].toUpperCase() ? c[0].toUpperCase() + c.slice(1) : c;
  });
  if (lang === "en" && /^[a-z]/.test(s)) s = s[0].toUpperCase() + s.slice(1);
  if (lang === "en") s = s.replace(/\bi\b/g, "I");
  return s;
}

/** The recorder for the server path: the microphone stream as a compressed clip (Opus in WebM or MP4, whatever the
 *  browser makes), capped at two minutes. */
export function recordClip(stream: MediaStream, maxMs = 120_000): { stop(): Promise<Blob | null>; cancel(): void } | null {
  if (typeof MediaRecorder === "undefined") return null;
  const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } });
  let rec: MediaRecorder;
  try { rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 24_000 } : undefined); } catch { return null; }
  const parts: Blob[] = [];
  rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
  rec.start(1000);
  const cap = setTimeout(() => { if (rec.state === "recording") rec.stop(); }, maxMs);
  return {
    stop: () => new Promise(done => {
      clearTimeout(cap);
      const finish = () => done(parts.length ? new Blob(parts, { type: rec.mimeType || type || "audio/webm" }) : null);
      if (rec.state === "inactive") finish(); else { rec.onstop = finish; rec.stop(); }
    }),
    cancel: () => { clearTimeout(cap); try { rec.stop(); } catch { /* already stopped */ } parts.length = 0; },
  };
}

/** What hearing on the server costs, for docs/UNIT-ECONOMICS.md and the test that keeps it honest. Nothing by default:
 *  the browser, Groq's free plan and Azure's free tier (supabase/functions/_shared/dictation.ts). With VOICE_PAID=1 the
 *  dearest ear that may hear first, OpenAI's gpt-transcribe, is $0.0045 a minute ($0.27 an hour; Fun-ASR is $0.126,
 *  Whisper turbo on Groq $0.04): the numbers below are that ceiling. The day's voice budget (supabase/functions/tts:
 *  20,000 a workspace, 20 a second of audio) caps one workspace at 1,000 seconds of server hearing a day; past it the
 *  browser hears, for nothing. */
export const STT_USD_PER_HOUR = 0.27;
export const STT_MIN_SECONDS = 1;
export const STT_DAILY_SECONDS = 20000 / 20;
export const sttCost = (seconds: number) => (Math.max(STT_MIN_SECONDS, seconds) / 3600) * STT_USD_PER_HOUR;

import { snapWords } from "../supabase/functions/_shared/wordsnap.ts";
import { soundKey } from "../supabase/functions/_shared/phonetic.ts";
import { simp } from "./zhFold";
export { snapWords };

/* ---------- Wispr Flow's way (supabase/functions/_shared/dictation.ts): the language spoken, the business's own words,
   words learned from the person's own edits, and the clip as Wispr's API wants it ---------- */

/** The language heard: auto (the server detects; Chinese and English mixed in one sentence), or one language.
 *  Shanghainese (wuu) is written down as standard Chinese, as Shanghai writes it (_shared/dictation.ts polishSystem). */
export type VoiceLang = "auto" | "en" | "zh" | "yue" | "wuu";
const VL_KEY = "placetta-voice-lang";
/** native: the language's own name, shown beside it when the page is in another language (粵語 as Cantonese writes it,
 *  上海闲话 as Shanghai says it). */
export const VOICE_LANGS: { k: VoiceLang; en: string; zh: string; native?: string }[] = [
  { k: "auto", en: "Auto", zh: "自动" }, { k: "en", en: "English", zh: "英语", native: "English" }, { k: "zh", en: "Mandarin", zh: "普通话", native: "普通话" }, { k: "yue", en: "Cantonese", zh: "粤语", native: "粵語" },
  { k: "wuu", en: "Shanghainese", zh: "上海话", native: "上海闲话" },
];
export function readVoiceLang(): VoiceLang {
  try { const v = localStorage.getItem(VL_KEY); if (v === "auto" || v === "en" || v === "zh" || v === "yue" || v === "wuu") return v; } catch { /* storage blocked */ }
  return "auto";
}
export const saveVoiceLang = (v: VoiceLang) => { try { localStorage.setItem(VL_KEY, v); } catch { /* the choice lasts the visit */ } };
/** Is the browser's recognizer Apple's? Safari, and every browser on an iPhone or iPad (all WebKit there), say so in
 *  navigator.vendor; Chrome and Edge say Google. */
export const appleEar = (vendor = typeof navigator !== "undefined" ? navigator.vendor : ""): boolean => /^Apple/.test(vendor ?? "");
/** The browser's own recognizer, in the language chosen (auto: the page's). Cantonese is yue-Hant-HK to Chrome and
 *  Edge, and zh-HK (Cantonese, Hong Kong) to Apple's. Shanghainese is wuu-CN, which only Apple's recognizer lists
 *  (SFSpeechRecognizer); Chrome's has no Wu, so there it listens for Mandarin and the app says so (hearsHere). */
export const recognizerTag = (v: VoiceLang, ui: "en" | "zh", apple = appleEar()): string =>
  v === "en" ? "en-US" : v === "zh" ? "zh-CN" : v === "yue" ? (apple ? "zh-HK" : "yue-Hant-HK") : v === "wuu" ? (apple ? "wuu-CN" : "zh-CN") : ui === "zh" ? "zh-CN" : "en-US";
/** Which Traditional characters dictated Chinese lands in (Dec 7), or null to leave it as heard. Cantonese in Hong
 *  Kong's (這裏, 麪包), the way Chrome's yue-Hant-HK writes it: the device ear (SenseVoice) writes Cantonese in
 *  Simplified, and a Cantonese speaker in Hong Kong or Flushing reads Traditional. Any Chinese in the forms the app
 *  shows someone who reads it in 繁 (src/hant.tsx). spoken: the language chosen, or the one the ear heard. */
export const hantFor = (spoken: string, hant: boolean): "hk" | "tw" | null => (spoken === "yue" ? "hk" : hant ? "tw" : null);
/** Text in the script chosen (conv: Simplified to Traditional), with the business's own words and the person's
 *  corrections kept exactly as they typed them: a converter writes 麵 as Hong Kong's 麪, or leaves 面 as 面 where it
 *  could be either, and "南記粉麵" is a name. */
export function inScript(text: string, conv: (s: string) => string, words: string[]): string {
  let out = conv(text);
  for (const w of words) {
    // a name of two characters or more: one alone (麵) would change every 面 in 面试
    if (!/\p{Script=Han}/u.test(w) || [...w].length < 2) continue;
    // the word converted as it was typed (裡 to Hong Kong's 裏)
    const c = conv(w);
    if (c !== w && out.includes(c)) out = out.split(c).join(w);
    // the word heard in another form of one of its characters (面 for 麵): found with both folded (src/zhFold.ts,
    // one character for one, so the places line up)
    const key = simp(w);
    for (let at = simp(out).indexOf(key); at >= 0; at = simp(out).indexOf(key, at + w.length)) out = out.slice(0, at) + w + out.slice(at + key.length);
  }
  return out;
}
/** Can this browser's own recognizer hear the language at all? Every one but Shanghainese, which only Apple's lists. */
export const hearsHere = (v: VoiceLang, apple = appleEar()): boolean => v !== "wuu" || apple;

/* ---------- the browser's own ear, kept whole (src/hooks.ts useSpeechToText) ---------- */

/** What a browser heard in one take: the text, and its other guesses for the phrases it settled. */
export type Heard = { text: string; alts: string[] };

/** One result of a browser recognition session: settled or still being heard, and its guesses, best first. */
export type SRResult = { isFinal: boolean; alts: string[] };
/** A session's results read the way the editor needs them: the settled text, what's still being heard, and the other
 *  guesses for the settled phrases (the n-best), each different from the one taken. A settled phrase is taken as the
 *  guess that holds the most of the business's words (pickHeard), the browser's first otherwise. Pure, so it's tested. */
export function readResults(results: SRResult[], words: string[] = []): { final: string; interim: string; alts: string[] } {
  let final = "", interim = "";
  const alts: string[] = [];
  for (const r of results) {
    let list = r.alts;
    if (r.isFinal && list.length > 1 && words.length) {
      const k = pickHeard(list, words);
      if (k > 0) list = [list[k], ...list.filter((_, j) => j !== k)];
    }
    const top = list[0] ?? "";
    if (r.isFinal) {
      final += top;
      for (const a of list.slice(1)) { const t = a.trim(); if (t && t !== top.trim() && !alts.includes(t)) alts.push(t); }
    } else interim += top;
  }
  return { final, interim, alts: alts.slice(0, 8) };
}

/** Of a settled phrase's guesses, the one holding the most of the business's words: a word heard as itself counts two,
 *  one only heard as a sound-alike (snapWords would put it back) one. Chrome's first guess often spells a name as the
 *  common words it sounds like and its second gets the name; the first is kept unless another holds more. Pure. */
const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
let pickFor: string[] | null = null;
const picked = new Map<string, number>();
export function pickHeard(guesses: string[], words: string[]): number {
  if (guesses.length < 2 || !words.length) return 0;
  // a settled phrase is asked again on every result after it: once is enough
  if (pickFor !== words) { pickFor = words; picked.clear(); }
  const memo = guesses.join("\n");
  const was = picked.get(memo);
  if (was != null) return was;
  const han = words.filter(w => /^\p{Script=Han}{2,8}$/u.test(w));
  const score = (g: string) => {
    const r = snapWords(g, words);
    return 2 * r.found.length - r.fixed.filter(f => squash(f.from) !== squash(f.to)).length + 2 * han.filter(w => g.includes(w)).length;
  };
  let best = 0, top = score(guesses[0]);
  for (let k = 1; k < guesses.length; k++) { const s = score(guesses[k]); if (s > top) { top = s; best = k; } }
  if (picked.size > 500) picked.clear();
  picked.set(memo, best);
  return best;
}
/** Two stretches of what was heard, put together: a space between Latin words, none between Chinese characters. */
export function joinHeard(a: string, b: string): string {
  const x = a.trimEnd(), y = b.trimStart();
  if (!x) return y;
  if (!y) return x;
  return /[A-Za-z0-9.,!?]$/.test(x) && /^[A-Za-z0-9]/.test(y) ? `${x} ${y}` : x + y;
}

/** What the server hears with (the tts function's voice_config, supabase/functions/_shared/dictation.ts earConfig):
 *  Wispr Flow's API, OpenAI's gpt-transcribe, Azure's Speech, Whisper on Groq, or nothing. */
export type Ear = "alibaba" | "wispr" | "openai" | "azure" | "whisper" | "none";
/** Every ear the server can name in voice_config, for the app to take its word for. An ear added to Ear and missing here
 *  is a type error (an ear the app didn't know would be read as none, and its language heard by the browser). */
export const SERVER_EARS = ["alibaba", "wispr", "openai", "azure", "whisper"] as const;
const everyEar: Exclude<Ear, "none"> extends (typeof SERVER_EARS)[number] ? true : never = true;
void everyEar;
/** The server's ear for each language, listed only where it hears that language better than a browser does live, and
 *  the ear for a browser that can't hear at all. */
export type Ears = { ears: Partial<Record<VoiceLang, Ear | null>>; any: Ear | null };
export const NO_EARS: Ears = { ears: {}, any: null };
const hears = (e?: Ear | null) => !!e && e !== "none";
/** The server's ears that bill (on only with the founder's VOICE_PAID=1): each hears its languages better than the
 *  device ear, so it goes first; the free ones (Azure's free tier, Groq's Whisper) come after the device ear. */
export const PAID_EARS: readonly Ear[] = ["alibaba", "wispr", "openai"];
/** Where one dictation is heard, best first: a paid server ear for that language; the device ear (src/ear: SenseVoice
 *  or Fun-ASR on this device, once downloaded; English only where the browser can't hear, since Chrome and Safari hear
 *  English as well, live); a free server ear for the language; the browser's own ear, live; for a browser that can't
 *  hear, any ear the server has; "none" when nothing here can hear. An ear not yet known counts as none. */
export function dictationRoute(o: { server: boolean; ear: Ear | null; any?: Ear | null; lang: VoiceLang; live: boolean; device?: boolean }): "server" | "device" | "browser" | "none" {
  if (o.server && hears(o.ear) && PAID_EARS.includes(o.ear!)) return "server";
  if (o.device && (o.lang !== "en" || !o.live)) return "device";
  if (o.server && hears(o.ear)) return "server";
  if (o.live) return "browser";
  return o.server && hears(o.any ?? o.ear) ? "server" : "none";
}
/** The ears to send a clip to WAV for: Wispr Flow's API and Alibaba's Fun-ASR take 16 kHz WAV, and Azure takes WAV
 *  from every browser (Safari records MP4). */
export const wantsWav = (e: Ear | null | undefined): boolean => e === "alibaba" || e === "wispr" || e === "azure";

/** Auto, heard by the browser (one language at a time): the language the person writes to Odelia in, from their last
 *  few messages (Cantonese when they write it: 係, 唔, 咗, 嘅...), else the page's. Chrome hearing Chinese as English
 *  writes nonsense, so the page's language alone was the wrong guess for anyone who writes the other one. */
const CANTO = /[係唔咗嘅冇啲喺佢嘢乜睇揾搵咁啱嚟]|點解|而家|邊度/g;
export function autoLang(asked: string[], ui: "en" | "zh"): "en" | "zh" | "yue" {
  const recent = asked.slice(-6).join(" ");
  const han = (recent.match(/\p{Script=Han}/gu) ?? []).length, latin = (recent.match(/[A-Za-z]/g) ?? []).length;
  if (han + latin < 6) return ui;
  if (han * 2 >= latin) return (recent.match(CANTO) ?? []).length >= 2 ? "yue" : "zh";
  return "en";
}

/** Words learned from what the person changed after dictating (Wispr Flow "learns your unique words automatically"). */
const LW_KEY = "placetta-voice-words";
export function learnedWords(): string[] {
  try { const v = JSON.parse(localStorage.getItem(LW_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 100) : []; } catch { return []; }
}
/** The names and terms someone typed in place of what was heard: a capitalized word, a code like I-129 or 1-B, or a
 *  Chinese name of two to six characters that wasn't there before. Pure, so it's tested. */
export function newTerms(heard: string, sent: string): string[] {
  const had = new Set((heard.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) ?? []).map(w => w.toLowerCase()));
  const out: string[] = [];
  // a code (I-129, DBA-1, 1099) or a capitalized name in English
  for (const w of sent.match(/\b[A-Z]{1,4}-?\d+[A-Z\d-]*\b|[A-Z][\p{L}'’]+(?:\s+[A-Z][\p{L}'’]+)*/gu) ?? []) {
    const t = w.trim();
    if (t.length < 2 || out.includes(t)) continue;
    if (t.split(/\s+/).every(x => had.has(x.toLowerCase()))) continue;
    if (/^(I'm|I'll|I've|OK|The|An|And|But|So|Can|Could|Please|Hi|Hello|Thanks|Yes|No|File|Send|Open)$/i.test(t)) continue;
    out.push(t);
  }
  // in Chinese, the one stretch they retyped, when it's a name's length (旧金山 typed over as 三藩市)
  let a = 0, b = 0;
  while (a < heard.length && a < sent.length && heard[a] === sent[a]) a++;
  while (b < heard.length - a && b < sent.length - a && heard[heard.length - 1 - b] === sent[sent.length - 1 - b]) b++;
  const span = sent.slice(a, sent.length - b).replace(/^[\s，。、,.]+|[\s，。、,.]+$/g, "");
  if (/^\p{Script=Han}{2,8}$/u.test(span) && !heard.includes(span) && !out.includes(span)) out.push(span);
  return out.slice(0, 5);
}
export function learnWords(heard: string, sent: string) {
  const add = newTerms(heard, sent);
  if (add.length) {
    const all = [...add, ...learnedWords().filter(w => !add.includes(w))].slice(0, 100);
    try { localStorage.setItem(LW_KEY, JSON.stringify(all)); } catch { /* learned for the visit */ }
  }
  learnFixes(heard, sent);
}

/* ---------- every correction makes the next dictation right (Dec 6, the founder: "build a general intelligence that
   improves each language's accuracy"). What someone changes in the box after dictating is what the ear got wrong for
   them: the same language-free loop for all four, kept on this device. A change seen twice is made on its own the next
   time the same thing is heard, before any model; seen once, it goes to the editor as a hint and its words to the ear.
   Only corrections are kept: a message mostly rewritten teaches nothing, an addition or a deletion isn't a mishearing,
   a change of case, spacing or punctuation is the editor's, and a little word alone (a, the, 的) is grammar. ---------- */
export type Fix = { from: string; to: string; n: number; at: number };
const FX_KEY = "placetta-voice-fixes";
export function readFixes(): Fix[] {
  try {
    const v = JSON.parse(localStorage.getItem(FX_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is Fix => !!x && typeof x.from === "string" && typeof x.to === "string" && typeof x.n === "number").slice(0, 200) : [];
  } catch { return []; }
}
/** The units a correction is found in, where each sits: Latin words and numbers, and Chinese characters one by one. */
function unitsAt(s: string): { u: string; a: number; b: number }[] {
  return [...s.matchAll(/\p{Script=Han}|[\p{Script=Latin}\p{N}][\p{Script=Latin}\p{N}'’]*/gu)].map(m => ({ u: m[0].toLowerCase().replace(/[’']/g, ""), a: m.index ?? 0, b: (m.index ?? 0) + m[0].length }));
}
const HAN1 = /^\p{Script=Han}$/u;
const NUMBERISH = /[\p{N}零〇一二三四五六七八九十百千万亿两]|^(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|first|second|third|fourth|fifth)$|teen$/u;
/** Two spellings that sound alike: their consonant skeletons (phonetic.ts soundKey) at most half apart. */
function soundsNear(a: string, b: string): boolean {
  const x = soundKey(a), y = soundKey(b);
  if (!x || !y) return false;
  let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length] <= Math.max(1, Math.floor(Math.max(x.length, y.length) / 2));
}
/** A day or a time: changing one is a change of plan, never a mishearing to learn (明天 to 后天, Monday to Sunday, 周日
 *  to 周末, tonight to tomorrow), however often it repeats. Words, not single characters, so a name with 月 or 日 in it
 *  is still learned. */
const WHEN_ZH = /[今明后昨前大听聽琴尋寻][天日朝晚早]|[今明昨]夜|周[一二三四五六七日天末]|星期[一二三四五六七日天]|礼拜[一二三四五六七日天]|禮拜[一二三四五六七日天]|[上中下]午|早上|晚上|傍晚|凌晨|半夜|夜里|夜裡|朝早|晏昼|晏晝|夜晚|下个?[月周礼禮]|上个?[月周礼禮]|[今明去]年|周末|週末|週[一二三四五六日]/gu;
const WHEN_EN = new Set(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "mon", "tue", "tues", "wed", "thu", "thur", "thurs", "fri", "sat", "sun",
  "today", "tomorrow", "tonight", "yesterday", "morning", "afternoon", "evening", "noon", "midnight", "am", "pm", "weekend", "week", "weeks", "month", "months", "year", "years",
  "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december",
  "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec"]);
const whenIn = (s: string): string[] => [...(s.match(WHEN_ZH) ?? []), ...(s.toLowerCase().match(/[a-z]+/g) ?? []).filter(w => WHEN_EN.has(w))];
/** True when a correction changes a day or a time: what it says of when differs between what was heard and what was sent. */
export function changesWhen(from: string, to: string): boolean {
  const a = whenIn(from), b = whenIn(to);
  return (a.length > 0 || b.length > 0) && a.join("|") !== b.join("|");
}
const LITTLE = new Set(["a", "an", "the", "to", "of", "in", "on", "at", "and", "or", "is", "it", "for", "的", "了", "地", "得", "个", "嘅", "咗"]);
/** What was corrected between what was heard and what was sent: each span that differs, short, with something heard
 *  and something standing for it, in a message mostly kept. Chinese spans keep a character of context on each side, so
 *  one character of a name (频 for 品) is learned as the name (陈频村 to 陈品村). Pure, so it's tested. */
export function corrections(heard: string, sent: string): { from: string; to: string }[] {
  const h = unitsAt(heard), t = unitsAt(sent);
  if (!h.length || !t.length || h.length > 400 || t.length > 400) return [];
  // the longest common run of units, by dynamic programming over both
  const L = Array.from({ length: h.length + 1 }, () => new Array<number>(t.length + 1).fill(0));
  for (let i = h.length - 1; i >= 0; i--) for (let j = t.length - 1; j >= 0; j--) L[i][j] = h[i].u === t[j].u ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  // a message mostly rewritten teaches nothing: at least half of the shorter is kept (a name heard as three words and
  // typed as one shortens the message, so the shorter is the measure)
  if (L[0][0] < Math.max(1, 0.5 * Math.min(h.length, t.length))) return [];
  const out: { from: string; to: string }[] = [];
  let i = 0, j = 0;
  while (i < h.length || j < t.length) {
    if (i < h.length && j < t.length && h[i].u === t[j].u) { i++; j++; continue; }
    const i0 = i, j0 = j;
    while ((i < h.length || j < t.length) && !(i < h.length && j < t.length && h[i].u === t[j].u)) {
      if (i < h.length && (j >= t.length || L[i + 1][j] >= L[i][j + 1])) i++; else j++;
    }
    if (i === i0 || j === j0) continue;                                    // an addition or a deletion
    // a little word for another (a for the, 的 for 得) is grammar, not a mishearing
    const coreF = h.slice(i0, i).map(x => x.u), coreT = t.slice(j0, j).map(x => x.u);
    if (coreF.every(x => LITTLE.has(x)) && coreT.every(x => LITTLE.has(x))) continue;
    // a number or a date changed is a change of mind, never made again on its own (周五 to 周一, fifteen to fifty)
    if ([...coreF, ...coreT].some(x => NUMBERISH.test(x))) continue;
    // in English a mishearing sounds like what was meant (cellar, seller's); "health" changed to "sign" is a new word
    if (!HAN1.test(coreF[0]) && !soundsNear(coreF.join(""), coreT.join(""))) continue;
    let a0 = i0, a1 = i, b0 = j0, b1 = j;
    // a Chinese change keeps a character of context each side: the name it sits in
    const han = HAN1.test(h[a0].u) && HAN1.test(t[b0].u);
    if (han && a1 - a0 < 3) {
      if (a0 > 0 && b0 > 0 && HAN1.test(h[a0 - 1].u)) { a0--; b0--; }
      if (a1 < h.length && b1 < t.length && HAN1.test(h[a1].u)) { a1++; b1++; }
    }
    const from = heard.slice(h[a0].a, h[a1 - 1].b), to = sent.slice(t[b0].a, t[b1 - 1].b);
    const fu = h.slice(a0, a1).map(x => x.u), tu = t.slice(b0, b1).map(x => x.u);
    if (fu.length > (han ? 8 : 4) || tu.length > (han ? 8 : 4)) continue;  // a rewrite of a part, not a mishearing
    if (fu.join("") === tu.join("")) continue;                              // case, spacing or punctuation
    if (han && (fu.length < 2 || tu.length < 2)) continue;
    // a day or a time changed (明天 to 后天, Monday to Sunday) is a change of plan, never learned
    if (changesWhen(from, to)) continue;
    if (!out.some(o => o.from === from)) out.push({ from, to });
  }
  return out.slice(0, 6);
}
/** Keeps what was corrected, counted: the same correction again counts twice. */
export function learnFixes(heard: string, sent: string, now = Date.now()) {
  const add = corrections(heard, sent);
  if (!add.length) return;
  const all = readFixes();
  for (const c of add) {
    const was = all.find(f => f.from.toLowerCase() === c.from.toLowerCase() && f.to === c.to);
    if (was) { was.n++; was.at = now; } else all.push({ ...c, n: 1, at: now });
  }
  all.sort((x, y) => y.at - x.at);
  try { localStorage.setItem(FX_KEY, JSON.stringify(all.slice(0, 200))); } catch { /* learned for the visit */ }
}
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The corrections seen twice, made again where the same was heard: Latin as whole words, whatever their case; Chinese
 *  where the same characters are. One English word heard as another ("page" for Paige) is only a hint: the same word
 *  can be meant elsewhere ("the next page"), so the editor judges it; words run together or apart ("chen pin soon" for
 *  Chenpincun) and Chinese names are made again. Pure, so it's tested. */
export function applyFixes(text: string, fixes: Fix[]): { text: string; applied: { from: string; to: string }[] } {
  let s = String(text ?? "");
  const applied: { from: string; to: string }[] = [];
  const oneWord = (f: Fix) => !/\p{Script=Han}/u.test(f.from) && !/\s/.test(f.from.trim()) && !/\s/.test(f.to.trim());
  for (const f of [...fixes].filter(x => x.n >= 2 && !oneWord(x) && !changesWhen(x.from, x.to)).sort((a, b) => b.from.length - a.from.length)) {
    const re = /\p{Script=Han}/u.test(f.from) ? new RegExp(escapeRe(f.from), "gu") : new RegExp(`(?<![\\p{L}\\p{N}'’])${escapeRe(f.from)}(?![\\p{L}\\p{N}'’])`, "giu");
    const next = s.replace(re, f.to);
    if (next !== s) { applied.push({ from: f.from, to: f.to }); s = next; }
  }
  return { text: s, applied };
}
/** The corrections for the ear and the editor: what each was corrected to, as words to expect, and the pairs as hints
 *  (the editor makes one only where the sentence means it). */
export const fixWords = (fixes: Fix[]): string[] => [...new Set(fixes.filter(f => !changesWhen(f.from, f.to)).map(f => f.to))].slice(0, 30);
export const fixHints = (fixes: Fix[]): { from: string; to: string }[] => fixes.filter(f => !changesWhen(f.from, f.to)).slice(0, 20).map(f => ({ from: f.from, to: f.to }));

/** Names and codes the person typed to Odelia themselves (Wispr Flow learns from what you write as well as from your
 *  edits): a capitalized name or run of them, a code like I-129, DE 1 or 1099, a Chinese name of two to six characters
 *  between punctuation. Pure, so it's tested. */
export function typedTerms(texts: string[]): string[] {
  const out: string[] = [];
  const add = (t: string) => { const x = t.trim(); if (x.length >= 2 && x.length <= 40 && !out.some(o => o.toLowerCase() === x.toLowerCase())) out.push(x); };
  for (const text of texts.slice(-20)) {
    // a name in the middle of a sentence (a capital after a lowercase word), never the sentence's first word alone
    for (const m of text.matchAll(/(?<=[a-z,]\s)[A-Z][\p{L}'’&]+(?:\s+(?:[A-Z][\p{L}'’&]+|LLC|Inc\.?|Co\.?))*/gu)) add(m[0]);
    for (const m of text.matchAll(/\b(?:[A-Z]{2,6}(?:[- ]?\d+[A-Z]?)?|[A-Z]{1,4}-\d+[A-Z\d-]*|\d{3,4}-[A-Z]{1,4})\b/g)) if (!/^(I|A|OK|AM|PM)$/.test(m[0])) add(m[0]);
  }
  return out.slice(0, 40);
}

/** The business's own names and terms, for the ear and the editor: its name, Odelia's, its legal entities, its stores (their
 *  names, cities and street lines), each permit's short name, form numbers and agency, the business facts that are
 *  names (the legal name, a DBA, the owner), the names and codes the person has typed, and the words learned from their
 *  edits. Pure apart from the learned words, so it's tested. */
type WordsWs = { business?: { en: string; zh?: string }; stores?: { name: { en: string; zh?: string }; address?: string }[]; apps?: { name: { en: string; zh?: string }; agency: { en: string; zh?: string } }[];
  entities?: { name: string }[]; facts?: { label: { en: string }; value: { en: string; zh?: string } }[] };
export function dictationWords(ws: WordsWs, typed: string[] = []): string[] {
  const out: string[] = [];
  const add = (s?: string) => { const t = (s ?? "").replace(/\s*\([^)]*\)\s*/g, " ").trim(); if (t && t.length <= 60 && !out.some(x => x.toLowerCase() === t.toLowerCase())) out.push(t); };
  add(ws.business?.en); add(ws.business?.zh);
  // the name said most: hers
  add("Odelia");
  for (const e of ws.entities ?? []) add(e.name);
  for (const w of learnedWords()) add(w);
  for (const s of ws.stores ?? []) {
    add(s.name.en); add(s.name.zh);
    const parts = (s.address ?? "").split(",").map(x => x.trim());
    add(/,\s*([^,]+),\s*[A-Z]{2}\b/.exec(s.address ?? "")?.[1]); add(parts.length > 1 && parts[0].length <= 40 ? parts[0] : undefined);
  }
  for (const f of ws.facts ?? []) if (/legal name|business name|dba|doing business|owner|trade name|entity/i.test(f.label.en) && f.value.en.length <= 50 && !/\d{5}|@/.test(f.value.en)) { add(f.value.en); add(f.value.zh); }
  for (const t of typed) add(t);
  for (const a of ws.apps ?? []) {
    for (const code of `${a.name.en}`.match(/\b(?:Form\s+)?[A-Z]{1,4}-\d+[A-Z]?\b|\bI-\d{2,3}\b/g) ?? []) add(code.replace(/^Form\s+/, ""));
    add(a.agency.en.match(/\(([A-Z]{2,8})\)/)?.[1]); add(a.name.en.length <= 40 ? a.name.en : undefined); add(a.name.zh && a.name.zh.length <= 12 ? a.name.zh : undefined); add(a.agency.zh && a.agency.zh.length <= 16 ? a.agency.zh : undefined);
  }
  return out.slice(0, 80);
}

/** What Odelia said last, for the ear and the editor: a reply is usually the answer to her question ("Yes, Moonleaf Tea
 *  LLC" after "What's the legal name?"), and the question tells which words to expect. */
export function lastReply(feed: { kind: string; reply?: { text: { en: string; zh: string }[] } }[], zh: boolean): string {
  for (let i = feed.length - 1; i >= 0; i--) {
    const r = feed[i].reply;
    if (feed[i].kind === "turn" && r?.text?.length) return r.text.map(x => (zh ? x.zh || x.en : x.en)).join(" ").replace(/\s+/g, " ").trim().slice(-400);
  }
  return "";
}

/** A 16-bit PCM WAV file of one channel of samples. Pure, so it's tested. */
export function wavBytes(pcm: Float32Array, rate: number): ArrayBuffer {
  const buf = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) { const x = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true); }
  return buf;
}
/** The recorded clip as Wispr Flow's API takes it: 16 kHz, one channel, WAV. null where the browser can't decode it. */
export async function toWav16k(clip: Blob): Promise<Blob | null> {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC || typeof OfflineAudioContext === "undefined") return null;
    const ctx = new AC();
    const audio = await ctx.decodeAudioData(await clip.arrayBuffer());
    void ctx.close();
    const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(audio.duration * 16000)), 16000);
    const src = off.createBufferSource(); src.buffer = audio; src.connect(off.destination); src.start();
    const out = await off.startRendering();
    return new Blob([wavBytes(out.getChannelData(0), 16000)], { type: "audio/wav" });
  } catch { return null; }
}
