/* What a CTC speech model's scores say, as sherpa-onnx reads SenseVoice and Fun-ASR: the best token at each frame,
   repeats merged and blanks dropped. SenseVoice's first four tokens are the language, the emotion, the sound event and
   the text style; the words follow. Its tokens are SentencePiece pieces (▁ starts a word); Fun-ASR's are bytes written
   in base64, put together and read as UTF-8. Pure: the worker and the tests share it. */

export type ModelMeta = {
  kind: "sense_voice" | "fun_asr_nano";
  blank: number;
  lfrSize: number;
  lfrShift: number;
  negMean: Float32Array | null;
  invStd: Float32Array | null;
  /** SenseVoice only: the ids it is told the language and the text style with */
  langIds?: Record<string, number>;
  withItn?: number;
  withoutItn?: number;
};

/** The model's own facts, read from its ONNX metadata (custom_metadata_map). */
export function metaOf(m: Record<string, string>): ModelMeta {
  const floats = (s?: string) => (s ? Float32Array.from(s.split(",").map(Number)) : null);
  const n = (k: string, d: number) => (m[k] != null && m[k] !== "" ? Number(m[k]) : d);
  const langIds: Record<string, number> = {};
  for (const [k, v] of Object.entries(m)) if (k.startsWith("lang_")) langIds[k.slice(5)] = Number(v);
  const sense = "with_itn" in m || "lang_auto" in m;
  return {
    kind: sense ? "sense_voice" : "fun_asr_nano",
    blank: n("blank_id", 0),
    lfrSize: n("lfr_window_size", 7),
    lfrShift: n("lfr_window_shift", 6),
    negMean: floats(m.neg_mean),
    invStd: floats(m.inv_stddev),
    ...(sense ? { langIds, withItn: n("with_itn", 14), withoutItn: n("without_itn", 15) } : {}),
  };
}

/** tokens.txt: "<piece> <id>" a line. */
export function readTokens(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split("\n")) {
    const at = line.lastIndexOf(" ");
    if (at <= 0) continue;
    out[Number(line.slice(at + 1))] = line.slice(0, at);
  }
  return out;
}

/** The best token at each frame, repeats merged, blanks dropped. */
export function greedy(logits: Float32Array, frames: number, vocab: number, blank: number): number[] {
  const out: number[] = [];
  let prev = -1;
  for (let t = 0; t < frames; t++) {
    let best = 0, top = -Infinity;
    const row = t * vocab;
    for (let v = 0; v < vocab; v++) { const x = logits[row + v]; if (x > top) { top = x; best = v; } }
    if (best !== blank && best !== prev) out.push(best);
    prev = best;
  }
  return out;
}

const b64 = (s: string): number[] => {
  try { const bin = atob(s); return Array.from(bin, (c) => c.charCodeAt(0)); } catch { return []; }
};
const utf8 = new TextDecoder("utf-8");

/** The text the tokens spell, and for SenseVoice the language it heard (zh, yue, en...). */
export function spell(ids: number[], tokens: string[], kind: ModelMeta["kind"]): { text: string; lang: string } {
  if (kind === "fun_asr_nano") {
    const bytes: number[] = [];
    for (const id of ids) bytes.push(...b64(tokens[id] ?? ""));
    return { text: utf8.decode(new Uint8Array(bytes)).trim(), lang: "" };
  }
  const lang = (tokens[ids[0]] ?? "").replace(/^<\|(.*)\|>$/, "$1");
  let text = "";
  for (const id of ids.slice(4)) text += tokens[id] ?? "";
  return { text: text.replace(/▁/g, " ").replace(/\s+/g, " ").trim(), lang: ids.length >= 4 ? lang : "" };
}
