import { FILE, SAID } from "./said";

/* What the phone says to the inspector, in a natural voice. Until 2026-12-27 it was the phone's own speech, and the founder heard it for what
   it was: "not a robot. Natural." Every line that never changes is recorded (a made voice, nobody's: scripts/voice), all of them in one file: which line is
   played is then known to nobody but the phone, and the page can keep the file for a kitchen with no signal (site/door-sw.js). A street
   address, or a phone that can't get the file, is said in the phone's own voice, the best one it has. */

const OWN = [/\bAva\b.*(Premium|Natural|Enhanced)/i, /\bZoe\b.*(Premium|Enhanced)/i, /\b(Jenny|Aria|Emma)\b.*Natural/i, /\bSamantha\b.*Enhanced/i, /Natural|Neural|Premium/i, /Google US English/i, /\bSamantha\b/i];
/** The most natural American voice among the phone's own. */
export const bestOwn = <V extends { name: string; lang: string }>(all: V[]): V | null => { const us = all.filter(v => /^en[-_]US/i.test(v.lang)); for (const r of OWN) { const v = us.find(x => r.test(x.name)); if (v) return v; } return us[0] ?? null; };

type Span = readonly [number, number];
/** Where the recording has a line: the line itself, or each of its sentences. Nothing, if any piece of it isn't there. */
export function spans(text: string): Span[] {
  if (SAID[text]) return [SAID[text]];
  const parts = (text.match(/[^.?!]+[.?!]+/g) ?? []).map(s => SAID[s.trim()]);
  return parts.length > 1 && parts.every(Boolean) ? parts : [];
}

const canOwn = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
let file: Promise<string | null> | null = null, url = "";
/** Fetches the recording, once. The phone asks when a hand first touches it, a moment before anything is said. */
export const warm = () => (file ??= fetch(FILE).then(r => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status))))).then(b => (url = URL.createObjectURL(b))).catch(() => { file = null; return null; }));

/** Half a second of nothing: played inside the press, so that a phone which only sounds when it is touched lets the line follow. */
const quiet = () => { const n = 4000, b = new DataView(new ArrayBuffer(44 + n)), w = (o: number, s: string) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); w(0, "RIFF"); b.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, "data"); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); return URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" })); };

export function speaker() {
  let turn = 0, a: HTMLAudioElement | null = null, tick = 0, still = "";
  const hush = () => { turn++; clearInterval(tick); try { a?.pause(); } catch { /* none */ } try { window.speechSynthesis?.cancel(); } catch { /* none */ } };
  /** `done` once, when it has been said, or can't be. */
  function say(text: string, done: () => void) {
    hush(); const mine = turn, end = () => { if (turn === mine) { turn++; clearInterval(tick); done(); } };
    const own = () => {
      if (turn !== mine) return; if (!canOwn()) return end();
      const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = .95; u.voice = bestOwn(window.speechSynthesis.getVoices()); u.onend = u.onerror = end; window.speechSynthesis.speak(u);
    };
    const list = spans(text); if (!list.length || typeof Audio !== "function") return own();
    const el = (a ??= new Audio()), go = async (n: number): Promise<void> => {
      const [from, to] = list[n]; el.currentTime = from; await el.play(); if (turn !== mine) return el.pause();
      clearInterval(tick); tick = window.setInterval(() => {
        if (turn !== mine) return clearInterval(tick);
        if (el.currentTime < to && !el.ended) return;
        clearInterval(tick); el.pause(); if (n + 1 < list.length) go(n + 1).catch(own); else end();
      }, 30);
    };
    const ready = async () => { if (el.src !== url) { el.src = url; el.load(); if (el.readyState < 1) await new Promise<void>((ok, no) => { el.onloadedmetadata = () => ok(); el.onerror = () => no(new Error("sound")); }); } return go(0); };
    if (url) { ready().catch(own); return; }
    try { el.src = still ||= quiet(); void el.play()?.catch(() => { /* not yet */ }); } catch { /* the phone's own, then */ }
    let late = false; const t = window.setTimeout(() => { late = true; own(); }, 2500);
    void warm().then(u => { clearTimeout(t); if (late || turn !== mine) return; if (u) ready().catch(own); else own(); });
  }
  return { say, hush, can: (text: string) => canOwn() || spans(text).length > 0 };
}
