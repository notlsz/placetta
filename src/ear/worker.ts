/* The device ear's worker: downloads a model once (checked against its size and SHA-256, kept in the browser's cache),
   loads it into onnxruntime-web (WebAssembly, one thread: no cross-origin isolation needed) and hears 16 kHz clips off
   the page's thread. Messages in: status, load, hear, forget. Out: status, progress, ready, heard, error. Nothing here
   sends audio anywhere: the only network use is the model download. */
import * as ort from "onnxruntime-web/wasm";
import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { EAR_MODELS, type EarModel } from "./models";
import { cmvn, fbank, lfr, RATE } from "./fbank";
import { greedy, metaOf, readTokens, spell, type ModelMeta } from "./ctc";
import senseMeta from "./meta/sensevoice.json";
import nanoMeta from "./meta/funasr-nano.json";

ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;
ort.env.wasm.wasmPaths = { wasm: wasmUrl };
ort.env.logLevel = "error";

export type EarIn =
  | { t: "status"; model: EarModel }
  | { t: "load"; model: EarModel }
  | { t: "hear"; id: number; model: EarModel; pcm: Float32Array; lang: string }
  | { t: "forget"; model: EarModel };
export type EarOut =
  | { t: "status"; model: EarModel; cached: boolean }
  | { t: "progress"; model: EarModel; got: number; total: number }
  | { t: "ready"; model: EarModel; ms: number }
  | { t: "heard"; id: number; text: string; lang: string; ms: number }
  | { t: "error"; model?: EarModel; id?: number; why: string };

const CACHE = "placetta-ear-v1";
const META: Record<EarModel, Record<string, string>> = { sensevoice: senseMeta as Record<string, string>, "funasr-nano": nanoMeta as Record<string, string> };
const post = (m: EarOut) => (self as unknown as Worker).postMessage(m);

type Loaded = { session: ort.InferenceSession; meta: ModelMeta; tokens: string[] };
const loaded = new Map<EarModel, Promise<Loaded>>();
let idle: ReturnType<typeof setTimeout> | null = null;

const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

/** A file from the cache, else from the network: read with progress into one buffer of its known size, checked against
 *  its SHA-256, then cached. */
async function file(model: EarModel, which: "model" | "tokens", onBytes: (n: number) => void): Promise<ArrayBuffer> {
  const f = EAR_MODELS[model][which];
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(f.url);
  if (hit) {
    const b = await hit.arrayBuffer();
    if (b.byteLength === f.bytes) { onBytes(f.bytes); return b; }
    await cache?.delete(f.url);
  }
  const res = await fetch(f.url, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  if (!res.ok || !res.body) throw new Error(`download ${res.status}`);
  const buf = new Uint8Array(f.bytes), reader = res.body.getReader();
  let at = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (at + value.length > f.bytes) throw new Error("download larger than expected");
    buf.set(value, at); at += value.length; onBytes(at);
  }
  if (at !== f.bytes) throw new Error("download cut short");
  if (hex(await crypto.subtle.digest("SHA-256", buf)) !== f.sha256) throw new Error("download doesn't match its checksum");
  await cache?.put(f.url, new Response(buf, { headers: { "content-type": "application/octet-stream" } })).catch(() => {});
  return buf.buffer;
}

function load(model: EarModel): Promise<Loaded> {
  let p = loaded.get(model);
  if (p) return p;
  const t0 = performance.now();
  p = (async () => {
    const total = EAR_MODELS[model].model.bytes + EAR_MODELS[model].tokens.bytes;
    let got = { model: 0, tokens: 0 }, last = 0;
    const tick = (which: "model" | "tokens") => (n: number) => {
      got = { ...got, [which]: n };
      const now = performance.now();
      if (now - last > 200 || got.model + got.tokens === total) { last = now; post({ t: "progress", model, got: got.model + got.tokens, total }); }
    };
    const [tok, bytes] = await Promise.all([file(model, "tokens", tick("tokens")), file(model, "model", tick("model"))]);
    const session = await ort.InferenceSession.create(new Uint8Array(bytes), { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
    post({ t: "ready", model, ms: Math.round(performance.now() - t0) });
    return { session, meta: metaOf(META[model]), tokens: readTokens(new TextDecoder().decode(tok)) };
  })();
  p.catch((e) => { loaded.delete(model); post({ t: "error", model, why: String((e as Error)?.message ?? e).slice(0, 200) }); });
  loaded.set(model, p);
  return p;
}

/** A model unused for 15 minutes is let go: some 300 MB of memory back. */
function rest() {
  if (idle) clearTimeout(idle);
  idle = setTimeout(async () => {
    for (const [m, p] of loaded) { loaded.delete(m); (await p.catch(() => null))?.session.release().catch(() => {}); }
  }, 15 * 60_000);
}

async function hear(model: EarModel, pcm: Float32Array, lang: string): Promise<{ text: string; lang: string }> {
  const { session, meta, tokens } = await load(model);
  const f = fbank(pcm), l = lfr(f.feats, f.frames, meta.lfrSize, meta.lfrShift);
  if (!l.frames) return { text: "", lang: "" };
  if (meta.negMean && meta.invStd) cmvn(l.feats, meta.negMean, meta.invStd);
  const feeds: Record<string, ort.Tensor> = { x: new ort.Tensor("float32", l.feats, [1, l.frames, l.feats.length / l.frames]) };
  if (meta.kind === "sense_voice") {
    feeds.x_length = new ort.Tensor("int32", Int32Array.of(l.frames), [1]);
    feeds.language = new ort.Tensor("int32", Int32Array.of(meta.langIds?.[lang] ?? meta.langIds?.auto ?? 0), [1]);
    feeds.text_norm = new ort.Tensor("int32", Int32Array.of(meta.withItn ?? 14), [1]);
  }
  const out = await session.run(feeds);
  const logits = out.logits;
  const ids = greedy(logits.data as Float32Array, logits.dims[1], logits.dims[2], meta.blank);
  for (const t of Object.values(out)) t.dispose?.();
  return spell(ids, tokens, meta.kind);
}

self.onmessage = async (e: MessageEvent<EarIn>) => {
  const m = e.data;
  try {
    if (m.t === "status") {
      const cache = await caches.open(CACHE).catch(() => null);
      const f = EAR_MODELS[m.model];
      const [a, b] = await Promise.all([cache?.match(f.model.url), cache?.match(f.tokens.url)]);
      post({ t: "status", model: m.model, cached: !!a && !!b });
    } else if (m.t === "load") {
      await load(m.model).catch(() => {});
    } else if (m.t === "hear") {
      const t0 = performance.now();
      const r = await hear(m.model, m.pcm, m.lang);
      post({ t: "heard", id: m.id, text: r.text, lang: r.lang, ms: Math.round(performance.now() - t0) });
      rest();
    } else if (m.t === "forget") {
      loaded.delete(m.model);
      const cache = await caches.open(CACHE).catch(() => null);
      await Promise.all([cache?.delete(EAR_MODELS[m.model].model.url), cache?.delete(EAR_MODELS[m.model].tokens.url)]);
      post({ t: "status", model: m.model, cached: false });
    }
  } catch (err) {
    post({ t: "error", model: "model" in m ? m.model : undefined, id: m.t === "hear" ? m.id : undefined, why: String((err as Error)?.message ?? err).slice(0, 200) });
  }
};

export const SAMPLE_RATE = RATE;
