import { useCallback, useEffect, useRef, useState } from "react";
import { getAudioContext } from "voice-glow";
import { joinHeard, readResults, type Heard } from "./speech";

/**
 * A stand-in voice for when there's no microphone (an embedded preview, a denied prompt):
 * a per-frame level shaped like speech — syllables riding on phrase swells — for VoiceBeam's `level` getter.
 */
export function useSimulatedVoice() {
  const [on, setOn] = useState(false);
  const t0 = useRef(0);
  const level = useCallback(() => {
    if (!on) return 0;
    const t = (performance.now() - t0.current) / 1000;
    const phrase = Math.max(0, Math.sin(t * 1.35) * 0.6 + 0.45);
    const syll = 0.55 + 0.45 * Math.abs(Math.sin(t * 9.3 + Math.sin(t * 2.1) * 2));
    const fadeIn = Math.min(1, t / 0.35);
    return Math.min(1, phrase * syll * 0.95 * fadeIn);
  }, [on]);
  const start = useCallback(() => { t0.current = performance.now(); setOn(true); }, []);
  const stop = useCallback(() => setOn(false), []);
  return { on, level, start, stop };
}

/** Browser speech-to-text where it exists (Chrome, Edge, Safari). */
type SRAlt = { transcript: string };
type SRRes = ArrayLike<SRAlt> & { isFinal: boolean };
type SR = { lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number; phrases?: unknown; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<SRRes> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error?: string }) => void) | null };
/** Errors that won't pass by starting again: no microphone, not allowed, the language not offered. */
const FATAL = new Set(["not-allowed", "service-not-allowed", "audio-capture", "language-not-supported", "bad-grammar"]);
/** Chrome 140 and later can be told the words to expect (the Web Speech API's contextual biasing: SpeechRecognitionPhrase,
 *  a boost from 0 to 10). Where its recognizer can't take them it says phrases-not-supported as it starts; the take then
 *  goes on without them, and so does every take after it this visit. */
type Phrase = new (phrase: string, boost?: number) => unknown;
let phrasesOff = false;
const PHRASE_BOOST = 3;

/**
 * The browser's own ear, kept whole (Dec 6, the founder: voice "100x more accurate"):
 *   every phrase it settles is kept, with its other guesses (three alternatives a phrase) for the editor to choose from;
 *   when the browser stops on its own mid-dictation (Chrome ends a session after a pause or a network blip) it starts
 *     again in the same language and keeps what it had, up to six times a take;
 *   Done waits for the last phrase to settle (stop() answers once the recognizer has ended, 1.5 seconds at most),
 *     instead of taking the half-heard guess shown live, which is where the last words went wrong;
 *   Cantonese that Chrome won't take as yue-Hant-HK is heard as zh-HK, Shanghainese that Apple's won't take as wuu-CN
 *     as Mandarin (onError says "wuu-mandarin", and the take goes on); an error that won't pass ends the take and says
 *     which (onError);
 *   the business's words go with the take: Chrome 140+ is told to expect them (phrases), and of a settled phrase's
 *     guesses the one holding the most of them is taken (src/speech.ts pickHeard).
 */
export function useSpeechToText(onText: (text: string) => void, onError?: (code: string) => void) {
  const rec = useRef<SR | null>(null);
  type Take = { lang: string; words: string[]; before: string; final: string; interim: string; alts: string[]; restarts: number; free: boolean; stopping: boolean; fatal: boolean; done: ((h: Heard) => void) | null };
  const take = useRef<Take | null>(null);
  const Ctor = typeof window !== "undefined" ? ((window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }).SpeechRecognition
    ?? (window as unknown as { webkitSpeechRecognition?: new () => SR }).webkitSpeechRecognition) : undefined;
  const heardOf = (t: Take): Heard => ({ text: joinHeard(t.before, t.final + t.interim), alts: t.alts.slice(0, 8) });
  // the next session of a take, started from the last one's end
  const reopen = useRef<(t: Take) => boolean>(() => false);
  const open = useCallback((t: Take) => {
    if (!Ctor) return false;
    const r = new Ctor(); r.lang = t.lang; r.interimResults = true; r.continuous = true; r.maxAlternatives = 3;
    // the business's words, for the recognizer to expect where it can (Chrome 140+)
    const P = (window as unknown as { SpeechRecognitionPhrase?: Phrase }).SpeechRecognitionPhrase;
    if (!phrasesOff && t.words.length && typeof P === "function") {
      try { r.phrases = t.words.filter(w => w.length <= 50).slice(0, 50).map(w => new P(w, PHRASE_BOOST)); } catch { /* an older shape: none */ }
    }
    r.onresult = e => {
      if (take.current !== t) return;
      const got = readResults(Array.from(e.results, res => ({ isFinal: res.isFinal, alts: Array.from(res, a => a.transcript) })), t.words);
      t.final = got.final; t.interim = got.interim;
      for (const a of got.alts) if (!t.alts.includes(a)) t.alts.push(a);
      onText(heardOf(t).text);
    };
    r.onerror = e => {
      if (take.current !== t) return;
      const code = e?.error ?? "";
      if (code === "language-not-supported" && t.lang === "yue-Hant-HK") { t.lang = "zh-HK"; return; }
      // Shanghainese where Apple's recognizer turns it down after all: Mandarin, and the app says so (not an error)
      if (code === "language-not-supported" && t.lang === "wuu-CN") { t.lang = "zh-CN"; onError?.("wuu-mandarin"); return; }
      // the words to expect weren't taken: again without them, not counted as a restart
      if (code === "phrases-not-supported") { phrasesOff = true; t.free = true; return; }
      if (FATAL.has(code)) { t.fatal = true; onError?.(code); }
    };
    r.onend = () => {
      if (take.current !== t) return;
      // what this session heard stays; the next session starts after it
      t.before = joinHeard(t.before, t.final + t.interim); t.final = ""; t.interim = "";
      if (t.stopping || t.fatal || t.restarts >= 6) {
        const h = heardOf(t); take.current = null; rec.current = null; t.done?.(h); return;
      }
      if (t.free) t.free = false; else t.restarts++;
      if (!reopen.current(t)) { take.current = null; rec.current = null; }
    };
    try { r.start(); rec.current = r; return true; } catch { return false; }
  }, [Ctor, onText, onError]);
  useEffect(() => { reopen.current = open; }, [open]);
  /** Starts a take in a language, expecting the business's words where the browser can be told them. */
  const start = useCallback((lang: string, words: string[] = []) => {
    if (!Ctor) return false;
    try { rec.current?.abort(); } catch { /* none */ }
    const t: Take = { lang, words, before: "", final: "", interim: "", alts: [], restarts: 0, free: false, stopping: false, fatal: false, done: null };
    take.current = t;
    if (open(t)) return true;
    take.current = null;
    return false;
  }, [Ctor, open]);
  /** Ends the take and answers with all of it once the last phrase has settled. */
  const stop = useCallback((): Promise<Heard> => {
    const t = take.current, r = rec.current;
    if (!t || !r) return Promise.resolve({ text: "", alts: [] });
    return new Promise<Heard>(resolve => {
      let settled = false;
      const finish = (h: Heard) => { if (settled) return; settled = true; resolve(h); };
      t.stopping = true; t.done = finish;
      setTimeout(() => { if (settled) return; take.current = null; try { r.abort(); } catch { /* ended */ } rec.current = null; finish(heardOf(t)); }, 1500);
      try { r.stop(); } catch { take.current = null; rec.current = null; finish(heardOf(t)); }
    });
  }, []);
  /** Drops the take: nothing more is heard or kept. */
  const cancel = useCallback(() => { take.current = null; try { rec.current?.abort(); } catch { /* ended */ } rec.current = null; }, []);
  useEffect(() => () => { take.current = null; try { rec.current?.abort(); } catch { /* noop */ } }, []);
  return { supported: !!Ctor, start, stop, cancel };
}

/** True below the given width. */
export function useNarrow(px = 1024) {
  const q = `(max-width: ${px - 1}px)`;
  const [n, setN] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const mq = window.matchMedia(q); const on = () => setN(mq.matches); mq.addEventListener("change", on); return () => mq.removeEventListener("change", on); }, [q]);
  return n;
}

/** FNV-1a over the reply text; the same function names the recorded clips in scripts/make-voices.py. */
export const fnv = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, "0"); };

/** Start (or resume) the shared audio context from a click, so replies can play when they arrive. */
export const unlockAudio = () => { try { getAudioContext(); } catch { /* no Web Audio */ } };

// Young, natural-sounding female voices the browser may have, best first; used for live replies, which have no recording.
// Edge ships Microsoft's neural voices (Emma and Ava read young); Safari and Chrome on a Mac have Samantha, Ava and Google's.
const FEMALE: Record<string, RegExp[]> = {
  en: [/Ava.*(Natural|Online|Premium|Enhanced)/i, /Emma.*(Natural|Online)/i, /Jenny.*(Natural|Online)/i, /Aria.*(Natural|Online)/i, /Michelle.*Natural/i, /Zoe.*(Premium|Enhanced)/i, /Samantha.*(Premium|Enhanced)/i, /Allison.*(Premium|Enhanced)/i, /^Ava\b/i, /^Zoe\b/i, /^Google US English$/i, /Allison/i, /Samantha/i, /Susan/i, /Karen/i, /female/i],
  zh: [/Xiaoyi.*(Natural|Online)/i, /Xiaoxiao.*(Natural|Online)/i, /Xiaohan.*Natural/i, /Xiaomo.*Natural/i, /Google\s*普通话/, /普通话/, /Ting-?Ting/i, /Lili/i, /Meijia/i, /female/i],
};
if (typeof window !== "undefined" && "speechSynthesis" in window) { try { window.speechSynthesis.getVoices(); } catch { /* voices load later */ } }
function pickVoice(lang: string) {
  const all = window.speechSynthesis.getVoices(), two = lang.slice(0, 2).toLowerCase();
  const mine = all.filter(v => v.lang.toLowerCase().startsWith(two));
  for (const re of FEMALE[two] ?? []) { const v = mine.find(x => re.test(x.name)); if (v) return v; }
  return mine[0];
}

// The recorded clips are large, so they load after the page is up, not with it.
type Clips = Record<string, string>;
let clipsP: Promise<Clips> | null = null;
export const loadClips = () => (clipsP ??= import("./voices.generated").then(m => m.CLIPS).catch(() => ({} as Clips)));
/* The recorded clips are the demo's scripted replies. The signed-in app speaks live replies with the server voice, so it never downloads them. */
const DEMO = !(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_KEY);
if (DEMO && typeof window !== "undefined") (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1500)))(() => void loadClips());

const toBytes = (dataUrl: string) => { const b64 = dataUrl.slice(dataUrl.indexOf(",") + 1), bin = atob(b64), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out.buffer; };

/**
 * Speak a reply in a natural young female voice, best source first:
 *   1. the recorded clip for a scripted reply (Kokoro, recorded ahead of time),
 *   2. the account's server voice (Azure neural) for anything else,
 *   3. the browser's best female voice.
 * Audio is decoded straight into Web Audio, so it plays inside embedded previews whose security policy
 * blocks media URLs, and the glow follows the real audio through an analyser.
 */
export function useSpeak(remote?: (text: string, lang: string) => Promise<ArrayBuffer | null>) {
  const supported = typeof window !== "undefined" && ("speechSynthesis" in window || "AudioContext" in window);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const last = useRef(0);
  const src = useRef<AudioBufferSourceNode | null>(null);
  const el = useRef<HTMLAudioElement | null>(null);
  const an = useRef<AnalyserNode | null>(null);
  const buf = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const token = useRef(0);
  const stop = useCallback(() => {
    token.current++;
    try { src.current?.stop(); } catch { /* already stopped */ }
    src.current = null;
    if (el.current) { el.current.pause(); el.current = null; }
    an.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(null);
  }, []);

  const playBytes = useCallback(async (bytes: ArrayBuffer, text: string, my: number) => {
    const ctx = getAudioContext();
    if (!ctx) throw new Error("no audio");
    if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);
    const audio = await ctx.decodeAudioData(bytes.slice(0));
    if (token.current !== my) return;
    const s = ctx.createBufferSource(), x = ctx.createAnalyser();
    s.buffer = audio; x.fftSize = 1024; s.connect(x); x.connect(ctx.destination);
    src.current = s; an.current = x; buf.current = new Uint8Array(x.fftSize);
    s.onended = () => { if (src.current === s) { src.current = null; an.current = null; setSpeaking(null); } };
    setSpeaking(text); s.start();
  }, []);

  const browserVoice = useCallback((text: string, lang: string) => {
    if (!("speechSynthesis" in window)) return;
    const ss = window.speechSynthesis;
    // the voice's own pace and pitch: nudging them is what makes a browser voice sound robotic
    const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 1; u.pitch = 1;
    const v = pickVoice(lang); if (v) u.voice = v;
    u.onstart = () => { last.current = performance.now(); setSpeaking(text); };
    u.onboundary = () => { last.current = performance.now(); };
    u.onend = () => setSpeaking(null);
    u.onerror = () => setSpeaking(null);
    ss.speak(u);
  }, []);

  const speak = useCallback((text: string, lang: string) => {
    if (!text) return;
    stop();
    const my = token.current;
    try { const ctx = getAudioContext(); if (ctx?.state === "suspended") void ctx.resume(); } catch { /* no Web Audio */ }   // inside the click
    void (async () => {
      const clip = remote ? undefined : (await loadClips())[(lang.startsWith("zh") ? "zh" : "en") + ":" + fnv(text)];
      if (token.current !== my) return;
      if (clip) {
        try { await playBytes(toBytes(clip), text, my); return; } catch { /* try an element next */ }
        try {
          const a = new Audio(clip); el.current = a;
          a.onplay = () => setSpeaking(text);
          a.onended = a.onerror = () => { if (el.current === a) { el.current = null; setSpeaking(null); } };
          await a.play(); return;
        } catch { el.current = null; }
      }
      if (remote) {
        try { const bytes = await remote(text, lang); if (token.current !== my) return; if (bytes) { await playBytes(bytes, text, my); return; } } catch { /* fall back */ }
      }
      if (token.current === my) browserVoice(text, lang);
    })();
  }, [stop, playBytes, browserVoice, remote]);

  const level = useCallback(() => {
    if (!speaking) return 0;
    const x = an.current, b = buf.current;
    if (x && b) {
      x.getByteTimeDomainData(b); let sum = 0;
      for (let i = 0; i < b.length; i++) { const d = (b[i] - 128) / 128; sum += d * d; }
      return Math.min(1, Math.sqrt(sum / b.length) * 4.2);
    }
    const now = performance.now(), kick = Math.exp(-((now - last.current) / 1000) * 4.5);
    return Math.min(1, Math.max(kick * 0.85, 0.28 + 0.18 * Math.abs(Math.sin(now / 1000 * 6.3))));
  }, [speaking]);
  useEffect(() => () => stop(), [stop]);
  return { supported, speaking, speak, stop, level };
}
export type Speaker = ReturnType<typeof useSpeak>;

/* ------------------------------- appearance ------------------------------- */

export type Theme = "light" | "dark" | "system";
const THEME_KEY = "placetta-theme";
export const readTheme = (): Theme => { try { const v = localStorage.getItem(THEME_KEY); if (v === "light" || v === "dark" || v === "system") return v; } catch { /* storage blocked */ } return "light"; };
const systemDark = () => { try { return matchMedia("(prefers-color-scheme: dark)").matches; } catch { return false; } };
/** Put the theme on the page: Light, Dark, or whatever the device uses. */
export function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t === "system" ? (systemDark() ? "dark" : "light") : t;
  // the phone's status bar and Safari's toolbar take the page's own color (--bg), never a band of white over the dark page
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", document.documentElement.dataset.theme === "dark" ? "#0E1116" : "#FAF9F5");
  const a = readAccent(); if (a) applyAccent(a);
}
export function saveTheme(t: Theme) { try { localStorage.setItem(THEME_KEY, t); } catch { /* storage blocked */ } applyTheme(t); window.dispatchEvent(new Event("placetta-theme")); }
/** The appearance setting, kept in this browser and followed live when it's "system". */
export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, set] = useState<Theme>(readTheme);
  useEffect(() => { const on = () => set(readTheme()); window.addEventListener("placetta-theme", on); return () => window.removeEventListener("placetta-theme", on); }, []);
  useEffect(() => {
    applyTheme(theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked */ }
    if (theme !== "system") return;
    let mq: MediaQueryList | null = null;
    try { mq = matchMedia("(prefers-color-scheme: dark)"); } catch { return; }
    const on = () => applyTheme("system");
    mq.addEventListener("change", on);
    return () => mq?.removeEventListener("change", on);
  }, [theme]);
  return [theme, set];
}

/* -------------------------------- accent color -------------------------------- */

const ACCENT_KEY = "placetta-accent";
export const ACCENTS = ["#4D73A3", "#2F7D6D", "#7A5AB8", "#C25B7A", "#C7772B", "#3A3F47"];
const hexOk = (v: string) => /^#[0-9a-f]{6}$/i.test(v);
const mix = (hex: string, to: number, t: number) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(x => Math.round(x + (to - x) * t)); return "#" + c.map(x => x.toString(16).padStart(2, "0")).join(""); };
export const readAccent = () => { try { const v = localStorage.getItem(ACCENT_KEY) ?? ""; return hexOk(v) ? v : ""; } catch { return ""; } };
/** Your own color for buttons, links, highlights and the agent's glow; "" puts back Placetta blue. */
export function applyAccent(hex: string) {
  const r = document.documentElement.style;
  if (!hexOk(hex)) { for (const k of ["--blue", "--blue-ink", "--blue-deep", "--sky", "--sky-wash", "--hover-sky"]) r.removeProperty(k); try { localStorage.removeItem(ACCENT_KEY); } catch { /* storage blocked */ } return ""; }
  const dark = document.documentElement.dataset.theme === "dark";
  r.setProperty("--blue", dark ? mix(hex, 255, .25) : mix(hex, 255, .2));
  r.setProperty("--blue-ink", dark ? mix(hex, 255, .4) : hex);
  r.setProperty("--blue-deep", dark ? mix(hex, 255, .55) : mix(hex, 0, .2));
  r.setProperty("--sky", dark ? mix(hex, 14, .72) : mix(hex, 255, .82));
  r.setProperty("--sky-wash", dark ? mix(hex, 14, .84) : mix(hex, 255, .92));
  r.setProperty("--hover-sky", dark ? mix(hex, 14, .62) : mix(hex, 255, .74));
  try { localStorage.setItem(ACCENT_KEY, hex); } catch { /* storage blocked */ }
  return hex;
}
