/* Talking to Odelia, the way Wispr Flow and ChatGPT dictation do it: what you say appears as you say it, the filler is
   taken out, and it lands in the message box for a look before it's sent.

   Two ways in, most accurate first:
     the server's best ear for the language (supabase/functions/tts, _shared/dictation.ts earsFor): OpenAI's
       gpt-transcribe, Azure's Speech for Cantonese, Wispr Flow's API when Placetta has access; a recorded clip, heard,
       edited, in the box
     the browser's own speech recognition (Chrome, Edge, Safari) where the server has no ear for the language: free and
       live, one language at a time, kept whole (src/hooks.ts useSpeechToText) and edited the same way */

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

/** What hearing on the server costs, for docs/UNIT-ECONOMICS.md and the test that keeps it honest: the ear the server picks
 *  first for most speech, OpenAI's gpt-transcribe, is $0.0045 a minute ($0.27 an hour; Whisper on Groq is $0.04). The day's
 *  voice budget (supabase/functions/tts: 20,000 a workspace, 20 a second of audio) caps one workspace at 1,000 seconds
 *  of server hearing a day; past it the browser hears, for nothing. */
export const STT_USD_PER_HOUR = 0.27;
export const STT_MIN_SECONDS = 1;
export const STT_DAILY_SECONDS = 20000 / 20;
export const sttCost = (seconds: number) => (Math.max(STT_MIN_SECONDS, seconds) / 3600) * STT_USD_PER_HOUR;

import { snapWords } from "../supabase/functions/_shared/wordsnap.ts";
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
export type Ear = "wispr" | "openai" | "azure" | "whisper" | "none";
/** The server's ear for each language, listed only where it hears that language better than a browser does live, and
 *  the ear for a browser that can't hear at all. */
export type Ears = { ears: Partial<Record<VoiceLang, Ear | null>>; any: Ear | null };
export const NO_EARS: Ears = { ears: {}, any: null };
const hears = (e?: Ear | null) => !!e && e !== "none";
/** Where one dictation is heard. The server whenever it has an ear for that language (it hears it better than any
 *  browser: scripts/eval/dictation-ears.ts); else the browser's own ear, live; else, for a browser that can't hear,
 *  any ear the server has; "none" when nothing here can hear. An ear not yet known counts as none. */
export function dictationRoute(o: { server: boolean; ear: Ear | null; any?: Ear | null; lang: VoiceLang; live: boolean }): "server" | "browser" | "none" {
  if (o.server && hears(o.ear)) return "server";
  if (o.live) return "browser";
  return o.server && hears(o.any ?? o.ear) ? "server" : "none";
}
/** The ears to send a clip to WAV for: Wispr Flow's API takes only 16 kHz WAV, and Azure takes WAV from every browser
 *  (Safari records MP4). */
export const wantsWav = (e: Ear | null | undefined): boolean => e === "wispr" || e === "azure";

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
  if (!add.length) return;
  const all = [...add, ...learnedWords().filter(w => !add.includes(w))].slice(0, 100);
  try { localStorage.setItem(LW_KEY, JSON.stringify(all)); } catch { /* learned for the visit */ }
}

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
