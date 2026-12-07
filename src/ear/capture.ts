/* The microphone, a phrase at a time, for the device ear: where each phrase begins and ends is src/ear/phrases.ts (only
   speech is heard, and Done waits only for the last phrase). Each phrase is turned into 16 kHz mono by the browser's own
   resampler (OfflineAudioContext), as the models were trained. */

// a file of its own (no-inline): Vite would otherwise inline so small a file as a data: URL, which the app's CSP
// (script-src 'self') refuses, and every take would fall back to the page's thread
import workletUrl from "./capture.worklet.js?url&no-inline";
import { Phraser } from "./phrases";

const TARGET = 16000;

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
  const rate = ctx.sampleRate;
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
  let closed = false;
  let queue = Promise.resolve();
  const hand = (pcm: Float32Array, last: boolean) => {
    queue = queue.then(async () => { onPhrase(pcm.length ? await to16k(pcm, rate) : pcm, last); }).catch(() => { onPhrase(new Float32Array(0), last); });
    return queue;
  };
  const phraser = new Phraser(rate, (pcm) => { void hand(pcm, false); });
  const onSamples = (copy: Float32Array) => { if (!closed) phraser.push(copy); };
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
      // what's left is the last phrase; a take that ended in quiet hands over nothing more, so Done lands at once
      await hand(phraser.end(), true);
    },
    cancel: () => { close(); phraser.reset(); },
  };
}

export { joinPhrases } from "./join";
