/* Where the device ear's phrases begin and end (src/ear/capture.ts feeds it the microphone; scripts/speech-test.ts
   feeds it made-up sound). The take is cut at each pause (half a second or more of quiet after speech), so each phrase
   is heard while the next is spoken and Done waits only for the last. A phrase never runs past 25 seconds: a long one
   is cut at its quietest moment.
   Only speech is heard (Dec 7): a sound counts once it lasts 60 ms (a click or the room's hiss is shorter), a phrase
   starts 0.4 s before its first sound, and what's left at Done goes to the ear only if someone spoke in it, ending
   0.4 s after the last word. Before this the quiet after the last word was heard as a phrase of its own, so Done
   waited for it (3.5 s on the live site, for nothing), and the quiet before the first word was heard with it (half of
   the first phrase in the live check). */

export const FRAME_S = 0.02;   // the loudness is judged every 20 ms
const PAUSE_FRAMES = 25;       // half a second of quiet ends a phrase
const MIN_FRAMES = 75;         // a phrase is at least 1.5 seconds
const MAX_S = 25;              // and never over 25
const SOUND_FRAMES = 3;        // a sound lasts 60 ms or more; shorter is a click or the room
const EDGE_FRAMES = 20;        // kept before a phrase's first sound and after the take's last: 0.4 s
const SPOKEN_FRAMES = 10;      // a phrase holds at least 0.2 s of sound

/** Cuts a take into phrases as its samples come in (any rate): push the samples, and each phrase is handed over as
 *  it ends; end() gives what's left at Done, empty when no one spoke in it. */
export class Phraser {
  readonly frame: number;
  private parts: Float32Array[] = [];
  private len = 0;                        // samples in the phrase so far
  private loud: number[] = [];            // its frames' loudness, dB
  private sound: boolean[] = [];          // which of them are sound (60 ms or more above the room)
  private carry = new Float32Array(0);    // samples not yet a whole frame
  private floor = Infinity;               // the room's quiet, the floor speech rises from
  private run = 0;                        // frames above the floor in a row
  private spoken = 0;                     // sound frames in the phrase so far
  private quiet = 0;                      // frames since the last sound
  private readonly onPhrase: (pcm: Float32Array) => void;

  constructor(rate: number, onPhrase: (pcm: Float32Array) => void) {
    this.frame = Math.max(1, Math.round(rate * FRAME_S));
    this.onPhrase = onPhrase;
  }

  push(samples: Float32Array): void {
    this.parts.push(samples); this.len += samples.length;
    const f = this.frame;
    const joined = new Float32Array(this.carry.length + samples.length);
    joined.set(this.carry); joined.set(samples, this.carry.length);
    let i = 0;
    for (; i + f <= joined.length; i += f) {
      let e2 = 0; for (let k = i; k < i + f; k++) e2 += joined[k] * joined[k];
      const db = 10 * Math.log10(e2 / f + 1e-10);
      this.loud.push(db); this.sound.push(false);
      this.floor = Math.min(db, this.floor + 0.05);
      this.run = db > Math.max(this.floor + 10, -55) ? this.run + 1 : 0;
      if (this.run >= SOUND_FRAMES) {
        // a sound: this frame, and the ones before it in the run
        for (let k = Math.max(0, this.sound.length - Math.min(this.run, SOUND_FRAMES)); k < this.sound.length; k++) {
          if (!this.sound[k]) { this.sound[k] = true; this.spoken++; }
        }
        this.quiet = 0;
      } else this.quiet++;
      if (this.spoken >= SPOKEN_FRAMES && this.quiet >= PAUSE_FRAMES && this.loud.length >= MIN_FRAMES) {
        // a pause after speech ends the phrase, cut in the middle of the pause
        this.cut(this.loud.length - Math.floor(this.quiet / 2));
      } else if (this.loud.length * FRAME_S >= MAX_S) {
        // too long without a pause: cut at the quietest moment of the last five seconds
        const from = Math.max(0, this.loud.length - Math.round(5 / FRAME_S));
        let best = this.loud.length - 1;
        for (let k = from; k < this.loud.length; k++) if (this.loud[k] < this.loud[best]) best = k;
        this.cut(best + 1);
      }
    }
    this.carry = joined.slice(i);
  }

  /** What's left at the take's end: from 0.4 s before its first sound to 0.4 s after its last; empty if no one spoke. */
  end(): Float32Array {
    const first = this.sound.indexOf(true), last = this.sound.lastIndexOf(true);
    if (first < 0) { this.reset(); return new Float32Array(0); }
    const all = this.joinAll();
    const out = all.slice(Math.max(0, first - EDGE_FRAMES) * this.frame, Math.min(all.length, (last + 1 + EDGE_FRAMES) * this.frame));
    this.reset();
    return out;
  }

  reset(): void {
    this.parts = []; this.len = 0; this.loud = []; this.sound = []; this.carry = new Float32Array(0);
    this.run = 0; this.spoken = 0; this.quiet = 0;
  }

  private joinAll(): Float32Array {
    const all = new Float32Array(this.len);
    let at = 0; for (const p of this.parts) { all.set(p, at); at += p.length; }
    return all;
  }

  /** Ends the phrase at frame n: frames before it are handed over (from 0.4 s before their first sound) if they hold
   *  any sound, and dropped if they don't; the rest begins the next phrase. */
  private cut(n: number): void {
    const all = this.joinAll(), upTo = Math.min(all.length, n * this.frame);
    const first = this.sound.slice(0, n).indexOf(true);
    if (first >= 0) this.onPhrase(all.slice(Math.max(0, first - EDGE_FRAMES) * this.frame, upTo));
    const rest = all.slice(upTo);
    this.parts = rest.length ? [rest] : []; this.len = rest.length;
    this.loud = this.loud.slice(n); this.sound = this.sound.slice(n);
    this.spoken = this.sound.filter(Boolean).length;
    const lastSound = this.sound.lastIndexOf(true);
    this.quiet = lastSound < 0 ? this.sound.length : this.sound.length - 1 - lastSound;
  }
}
