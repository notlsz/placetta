/* A brand's stripe as a tune (look.ts), played when something is finished. No React: the guest's card plays it too. */
import { type Band, tuneOf } from "./look";
let ears: AudioContext | null = null;
/** Only ever after a tap, and never when somebody asked for quiet. */
export function play(b: Band[], sad = false): void {
  try { const A = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!A) return; ears ??= new A(); void ears.resume(); const t0 = ears.currentTime + .02, out = ears.createGain(); out.gain.value = .16; out.connect(ears.destination);
    for (const n of sad ? [{ hz: 330, at: 0, long: .12 }, { hz: 262, at: .11, long: .2 }] : tuneOf(b)) for (const [k, v] of [[1, 1], [2, .28], [3, .1]] as const) { const o = ears.createOscillator(), g = ears.createGain(); o.type = "sine"; o.frequency.value = n.hz * k; g.gain.setValueAtTime(0, t0 + n.at); g.gain.linearRampToValueAtTime(v, t0 + n.at + .008); g.gain.exponentialRampToValueAtTime(.0008, t0 + n.at + n.long + .42 / k); o.connect(g).connect(out); o.start(t0 + n.at); o.stop(t0 + n.at + n.long + .5); } } catch { /* no sound here: the picture says it too */ }
}
