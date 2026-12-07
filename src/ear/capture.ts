/* The microphone, a phrase at a time, for the device ear: the take is cut at each pause (half a second or more of
   quiet after speech), so each phrase is heard while the next one is spoken and Done waits only for the last. Each
   phrase is turned into 16 kHz mono by the browser's own resampler (OfflineAudioContext), as the models were trained.
   A phrase never runs past 25 seconds: a long one is cut at its quietest moment. */

// a file of its own (no-inline): Vite would otherwise inline so small a file as a data: URL, which the app's CSP
// (script-src 'self') refuses, and every take would fall back to the page's thread
import workletUrl from "./capture.worklet.js?url&no-inline";

const TARGET = 16000;
const FRAME_S = 0.02;          // the loudness is judged every 20 ms
const PAUSE_FRAMES = 25;       // half a second of quiet ends a phrase
const MIN_FRAMES = 75;         // a phrase is at least 1.5 seconds
const MAX_S = 25;              // and never over 25

/** Samples at the context's rate turned into 16 kHz, by the browser. */
async function to16k(x: Float32Array, rate: number): Promise<Float32Array> {
  if (rate === TARGET) return x;
  const n = Math.max(1, Math.ceil((x.length * TARGET) / rate));
  const OAC = window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const off = new OAC(1, n, TARGET);
  const b = off.createBuffer(1, x.length, rate);
  b.getChannelData(0).set(x);
  const s = off.createBufferSource(); s.buffer = b; s.connect(off.destination); s.start();
  return (await off.startRendering()).getChannelData(0).slice();
}

export type LiveClip = { stop: () => Promise<void>; cancel: () => void };

/** Listen to a stream, handing each phrase over as it ends (last: the take's end). null where the browser can't.
 *  The samples come from an AudioWorklet on the audio thread (capture.worklet.js), so a busy page drops none; a
 *  browser without one gets a ScriptProcessor. */
export async function capturePhrases(stream: MediaStream, onPhrase: (pcm: Float32Array, last: boolean) => void): Promise<LiveClip | null> {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  let ctx: AudioContext;
  try { ctx = new AC(); } catch { return null; }
  const rate = ctx.sampleRate, frame = Math.round(rate * FRAME_S);
  const src = ctx.createMediaStreamSource(stream);
  let tap: AudioWorkletNode | ScriptProcessorNode;
  try {
    await ctx.audioWorklet.addModule(workletUrl);
    tap = new AudioWorkletNode(ctx, "placetta-tap", { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 1 });
  } catch (e) {
    console.warn("device ear: no AudioWorklet, the page's thread reads the microphone", e);
    tap = ctx.createScriptProcessor(4096, 1, 1);
  }
  // which one reads the microphone, for the browser check (scripts/ear-e2e.mjs)
  (window as unknown as { __earTap?: string }).__earTap = tap instanceof AudioWorkletNode ? "worklet" : "script";
  let parts: Float32Array[] = [], len = 0;     // the phrase so far
  let loud: number[] = [];                      // its frames' loudness, dB
  let carry = new Float32Array(0);              // samples not yet a whole frame
  let floor = Infinity, spoken = 0, quiet = 0, closed = false;
  let queue = Promise.resolve();

  const take = (upTo: number): Float32Array => {
    const all = new Float32Array(len);
    let at = 0; for (const p of parts) { all.set(p, at); at += p.length; }
    const head = all.slice(0, upTo), rest = all.slice(upTo);
    parts = rest.length ? [rest] : []; len = rest.length;
    loud = loud.slice(Math.floor(upTo / frame));
    return head;
  };
  const hand = (pcm: Float32Array, last: boolean) => {
    queue = queue.then(async () => { onPhrase(pcm.length ? await to16k(pcm, rate) : pcm, last); }).catch(() => { onPhrase(new Float32Array(0), last); });
    return queue;
  };

  const onSamples = (copy: Float32Array) => {
    if (closed) return;
    parts.push(copy); len += copy.length;
    // loudness a frame at a time, and the room's quiet as the floor it rises from
    const joined = new Float32Array(carry.length + copy.length); joined.set(carry); joined.set(copy, carry.length);
    let i = 0;
    for (; i + frame <= joined.length; i += frame) {
      let e2 = 0; for (let k = i; k < i + frame; k++) e2 += joined[k] * joined[k];
      const db = 10 * Math.log10(e2 / frame + 1e-10);
      loud.push(db);
      floor = Math.min(db, floor + 0.05);
      if (db > Math.max(floor + 10, -55)) { spoken++; quiet = 0; } else quiet++;
      // a pause after speech ends the phrase, cut in the middle of the pause
      if (spoken >= 10 && quiet >= PAUSE_FRAMES && loud.length >= MIN_FRAMES) {
        const cut = (loud.length - Math.floor(quiet / 2)) * frame;
        void hand(take(Math.min(cut, len)), false);
        spoken = 0; quiet = Math.floor(quiet / 2);
      } else if (loud.length * FRAME_S >= MAX_S) {
        // too long without a pause: cut at the quietest moment of the last five seconds
        const from = Math.max(0, loud.length - Math.round(5 / FRAME_S));
        let best = loud.length - 1; for (let k = from; k < loud.length; k++) if (loud[k] < loud[best]) best = k;
        void hand(take(Math.min((best + 1) * frame, len)), false);
        spoken = 0; quiet = 0;
      }
    }
    carry = joined.slice(i);
  };
  if (tap instanceof AudioWorkletNode) {
    tap.port.onmessage = (e: MessageEvent<Float32Array>) => onSamples(e.data);
    src.connect(tap);
  } else {
    tap.onaudioprocess = (e) => onSamples(new Float32Array(e.inputBuffer.getChannelData(0)));
    src.connect(tap); tap.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => {});

  const close = () => { closed = true; try { src.disconnect(); tap.disconnect(); } catch { /* gone */ } void ctx.close().catch(() => {}); };
  return {
    stop: async () => {
      if (closed) return queue;
      close();
      // what's left is the last phrase; a take that ended in quiet hands over nothing more
      const rest = take(len);
      await hand(spoken > 0 || loud.some((d) => d > Math.max(floor + 10, -55)) ? rest : new Float32Array(0), true);
    },
    cancel: () => { close(); parts = []; len = 0; },
  };
}

export { joinPhrases } from "./join";
