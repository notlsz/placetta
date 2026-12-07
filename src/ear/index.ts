/* The device ear, from the page's side (src/ear/worker.ts does the work): whether a model is on this device, its
   download, and a clip heard. One worker for the whole app, made the first time it's needed; React reads the state
   with useEar. */
import { useSyncExternalStore } from "react";
import { EAR_MODELS, type EarModel } from "./models";
import type { EarIn, EarOut } from "./worker";

export type EarPhase = "unknown" | "none" | "downloading" | "ready" | "error";
export type EarState = { phase: EarPhase; got: number; total: number; why?: string };

const blank = (m: EarModel): EarState => ({ phase: "unknown", got: 0, total: EAR_MODELS[m].model.bytes + EAR_MODELS[m].tokens.bytes });
const states: Record<EarModel, EarState> = { sensevoice: blank("sensevoice"), "funasr-nano": blank("funasr-nano") };
const listeners = new Set<() => void>();
const set = (m: EarModel, s: Partial<EarState>) => { states[m] = { ...states[m], ...s }; listeners.forEach((f) => f()); };

/** Can this browser run the device ear at all: a worker, WebAssembly, the cache and a secure page. */
export const earSupported = (): boolean =>
  typeof window !== "undefined" && typeof Worker !== "undefined" && typeof WebAssembly === "object" && typeof caches !== "undefined" && window.isSecureContext !== false;

let worker: Worker | null = null;
let nextId = 1;
const waiting = new Map<number, { ok: (r: { text: string; lang: string; ms: number }) => void; no: (e: Error) => void }>();

function w(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (e: MessageEvent<EarOut>) => {
    const m = e.data;
    if (m.t === "status") { if (states[m.model].phase !== "downloading") set(m.model, { phase: m.cached ? "ready" : "none" }); }
    else if (m.t === "progress") set(m.model, { phase: m.got >= m.total ? "ready" : "downloading", got: m.got, total: m.total });
    else if (m.t === "ready") set(m.model, { phase: "ready", got: states[m.model].total });
    else if (m.t === "heard") { waiting.get(m.id)?.ok({ text: m.text, lang: m.lang, ms: m.ms }); waiting.delete(m.id); }
    else if (m.t === "error") {
      if (m.id != null) { waiting.get(m.id)?.no(new Error(m.why)); waiting.delete(m.id); }
      if (m.model && states[m.model].phase === "downloading") set(m.model, { phase: "error", why: m.why });
    }
  };
  worker.onerror = () => {
    for (const [, p] of waiting) p.no(new Error("the device ear stopped"));
    waiting.clear(); worker = null;
    for (const m of Object.keys(states) as EarModel[]) if (states[m].phase === "downloading") set(m, { phase: "error", why: "stopped" });
  };
  return worker;
}
const send = (m: EarIn, transfer: Transferable[] = []) => w().postMessage(m, transfer);

/** Is the model already on this device? Asked once a visit, without loading it. */
export function checkEar(m: EarModel): void {
  if (!earSupported() || states[m].phase !== "unknown") return;
  // the cache answers on the page too, without starting the worker
  void caches.open("placetta-ear-v1").then(async (c) => {
    const f = EAR_MODELS[m];
    const [a, b] = await Promise.all([c.match(f.model.url), c.match(f.tokens.url)]);
    if (states[m].phase === "unknown") set(m, { phase: a && b ? "ready" : "none" });
  }).catch(() => set(m, { phase: "none" }));
}

/** Download the model (or load it, when it's here): progress through useEar. Asks the browser to keep it. */
export function getEar(m: EarModel): void {
  if (!earSupported()) return;
  if (states[m].phase !== "ready") set(m, { phase: "downloading", why: undefined });
  send({ t: "load", model: m });
  void navigator.storage?.persist?.().catch(() => false);
}

/** Load a model that's here, so the first clip doesn't wait (the take is spoken meanwhile). */
export const warmEar = (m: EarModel) => { if (states[m].phase === "ready") send({ t: "load", model: m }); };

/** Remove the model from this device. */
export function dropEar(m: EarModel): void { send({ t: "forget", model: m }); set(m, { phase: "none", got: 0 }); }

/** One clip heard on the device: 16 kHz mono samples, the language (zh, yue, en, or auto). */
export function hearOnDevice(m: EarModel, pcm: Float32Array, lang: string): Promise<{ text: string; lang: string; ms: number }> {
  const id = nextId++;
  return new Promise((ok, no) => {
    waiting.set(id, { ok, no });
    send({ t: "hear", id, model: m, pcm, lang }, [pcm.buffer]);
  });
}

export const earState = (m: EarModel): EarState => states[m];
const subscribe = (f: () => void) => { listeners.add(f); return () => listeners.delete(f); };
/** The model's state, for the screen: unknown, none, downloading (got of total bytes), ready, error. */
export function useEar(m: EarModel): EarState {
  return useSyncExternalStore(subscribe, () => states[m], () => states[m]);
}
