// How well each ear hears real speech in English, Mandarin and Cantonese (Dec 6, the founder: "make voice 100x more
// accurate, 100% accuracy for all 3 languages like Wispr Flow").
//
// The speech is FLEURS (Google, CC BY 4.0): people reading sentences aloud, with what they read, in en_us, cmn_hans_cn
// and yue_hant_hk. The first clips of each language's dev set are streamed out of its archive (a few megabytes, not the
// whole 200), sent to each ear the keys here allow, and scored (scripts/eval/dictation-score.ts): word error rate for
// English, character error rate for Mandarin and Cantonese, traditional and simplified counted the same. FLEURS's
// Cantonese is written Chinese read aloud in Cantonese, so an ear that writes colloquial Cantonese (嘅 for 的) is marked
// down for it; the number is a floor on what it hears, not its whole story.
//
// The ears, with the requests production sends (supabase/functions/_shared/dictation.ts):
//   gpt-transcribe       OpenAI's recommended model, the language chosen (openaiFields)
//   gpt-transcribe auto  the same, with Auto's hints (English and Chinese), as most people leave it
//   whisper-1            OpenAI's Whisper, the family the server heard with before (Whisper large v3 turbo on Groq)
//   gemini               Google's newest Flash model, told the language
// Azure (AZURE_SPEECH_KEY), Groq (GROQ_API_KEY), Wispr (WISPR_API_KEY) and Alibaba's Fun-ASR (DASHSCOPE_API_KEY and
// DASHSCOPE_WORKSPACE) run when their keys are set. Production hears free unless VOICE_PAID=1 (the founder, Dec 6: "I
// dont want to pay money for these languages"), so the free ways are measured as production sends them: Azure's free
// tier (F0) through the API for short audio, and Whisper large v3 on Groq's free plan.
//
// Run: OPENAI_API_KEY=... GEMINI_API_KEY=... deno run --node-modules-dir=none -A scripts/eval/dictation-ears.ts [--clips 12] [--json out.json]
// CI: .github/workflows/dictation-eval.yml (by hand, and weekly). No key: the clips are fetched and the scoring is
// checked on the references themselves, and nothing is called.
import { alibabaBody, alibabaSttUrl, alibabaText, AZURE_SHORT_TYPE, azureDefinition, azureShortText, azureShortUrl, azureSttUrl, azureText, joinPieces, openaiFields, openaiText, wavPieces, whisperLanguage, whisperPrompt, type DictLang } from "../../supabase/functions/_shared/dictation.ts";
import { errorRate, pct } from "./dictation-score.ts";

const args = Deno.args;
const opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1] ?? d; };
const N = Number(opt("clips", "12"));
const env = (k: string) => Deno.env.get(k) ?? "";

const LANGS: { code: string; lang: DictLang; name: string }[] = [
  { code: "en_us", lang: "en", name: "English" },
  { code: "cmn_hans_cn", lang: "zh", name: "Mandarin" },
  { code: "yue_hant_hk", lang: "yue", name: "Cantonese" },
];
const BASE = "https://huggingface.co/datasets/google/fleurs/resolve/main/data";

type Clip = { file: string; ref: string; wav: Uint8Array<ArrayBuffer> };

/** The first n clips of a language's dev set that have a transcript, read straight out of the streamed archive. */
async function clips(code: string, n: number): Promise<Clip[]> {
  const tsv = await (await fetch(`${BASE}/${code}/dev.tsv`)).text();
  const ref = new Map<string, string>();
  for (const line of tsv.split("\n")) { const c = line.split("\t"); if (c.length > 3 && c[1].endsWith(".wav") && !ref.has(c[1])) ref.set(c[1], c[2]); }
  const res = await fetch(`${BASE}/${code}/audio/dev.tar.gz`);
  if (!res.ok || !res.body) throw new Error(`FLEURS ${code}: ${res.status}`);
  const reader = res.body.pipeThrough(new DecompressionStream("gzip")).getReader();
  let buf = new Uint8Array(0);
  const need = async (k: number) => {
    while (buf.length < k) {
      const { value, done } = await reader.read();
      if (done) return false;
      const next = new Uint8Array(buf.length + value.length); next.set(buf); next.set(value, buf.length); buf = next;
    }
    return true;
  };
  const text = (b: Uint8Array) => new TextDecoder().decode(b).replace(/\0[\s\S]*$/, "").trim();
  const out: Clip[] = [];
  while (out.length < n && (await need(512))) {
    const head = buf.subarray(0, 512);
    if (head.every((x) => x === 0)) break;
    const name = text(head.subarray(0, 100)), size = parseInt(text(head.subarray(124, 136)) || "0", 8);
    const padded = Math.ceil(size / 512) * 512;
    if (!(await need(512 + padded))) break;
    const base = name.split("/").pop() ?? "";
    if (base.endsWith(".wav") && ref.has(base)) {
      const wav = buf.slice(512, 512 + size);
      // a clip that isn't a WAV file means the archive was read wrong: stop rather than score noise
      if (String.fromCharCode(...wav.subarray(0, 4)) !== "RIFF" || String.fromCharCode(...wav.subarray(8, 12)) !== "WAVE") throw new Error(`FLEURS ${code}: ${base} isn't a WAV file`);
      out.push({ file: base, ref: ref.get(base)!, wav });
    }
    buf = buf.slice(512 + padded);
  }
  await reader.cancel().catch(() => {});
  return out;
}

type Ear = { name: string; on: boolean; hear: (c: Clip, lang: DictLang) => Promise<string> };
const wavFile = (c: Clip) => new File([c.wav], c.file, { type: "audio/wav" });
const ok = async (res: Response, who: string) => { if (!res.ok) throw new Error(`${who} ${res.status}: ${(await res.text()).slice(0, 160)}`); return res.json(); };

const openai = (label: string, fields: (lang: DictLang) => [string, string][]): Ear => ({
  name: label, on: !!env("OPENAI_API_KEY"),
  hear: async (c, lang) => {
    const f = new FormData();
    for (const [k, v] of fields(lang)) f.append(k, v);
    f.set("file", wavFile(c));
    return openaiText(await ok(await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${env("OPENAI_API_KEY")}` }, body: f }), label));
  },
});

let geminiModel = "";
async function pickGemini(): Promise<string> {
  if (geminiModel) return geminiModel;
  const j = await ok(await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${env("GEMINI_API_KEY")}`), "gemini models") as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
  const flash = (j.models ?? []).map((m) => ({ id: m.name.replace(/^models\//, ""), gen: (m.supportedGenerationMethods ?? []).includes("generateContent") }))
    .filter((m) => m.gen && /^gemini-\d+(\.\d+)?-flash$/.test(m.id))
    .sort((a, b) => parseFloat(b.id.slice(7)) - parseFloat(a.id.slice(7)));
  geminiModel = flash[0]?.id ?? "gemini-2.5-flash";
  return geminiModel;
}
const SAY: Record<DictLang, string> = { en: "English", zh: "Mandarin Chinese, in simplified characters", yue: "Cantonese, in traditional characters", wuu: "Shanghainese, written as standard Chinese", auto: "whatever language is spoken" };

const EARS: Ear[] = [
  { name: "fun-asr-flash (Alibaba)", on: !!env("DASHSCOPE_API_KEY") && !!env("DASHSCOPE_WORKSPACE"), hear: async (c, lang) => {
    let bin = ""; for (let i = 0; i < c.wav.length; i += 0x8000) bin += String.fromCharCode(...c.wav.subarray(i, i + 0x8000));
    const res = await fetch(alibabaSttUrl(env("DASHSCOPE_WORKSPACE"), env("DASHSCOPE_REGION") || undefined), { method: "POST",
      headers: { Authorization: `Bearer ${env("DASHSCOPE_API_KEY")}`, "Content-Type": "application/json", "X-DashScope-SSE": "disable" }, body: JSON.stringify(alibabaBody(btoa(bin), lang, [])) });
    return alibabaText(await ok(res, "alibaba"));
  } },
  openai("gpt-transcribe", (lang) => openaiFields(lang, [])),
  openai("gpt-transcribe auto", () => openaiFields("auto", [])),
  openai("whisper-1", (lang) => { const l = whisperLanguage(lang); return [["model", "whisper-1"], ["prompt", whisperPrompt(lang, [])], ...(l ? [["language", l] as [string, string]] : [])]; }),
  { name: "gemini", on: !!env("GEMINI_API_KEY"), hear: async (c, lang) => {
    const model = await pickGemini();
    let bin = ""; for (let i = 0; i < c.wav.length; i += 0x8000) bin += String.fromCharCode(...c.wav.subarray(i, i + 0x8000));
    const body = { contents: [{ parts: [{ text: `Transcribe this audio exactly as spoken. The speaker speaks ${SAY[lang]}. Reply with the transcript only.` }, { inline_data: { mime_type: "audio/wav", data: btoa(bin) } }] }], generationConfig: { temperature: 0 } };
    const j = await ok(await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env("GEMINI_API_KEY")}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }), "gemini") as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    return (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  } },
  { name: "azure, free tier (short audio)", on: !!env("AZURE_SPEECH_KEY") && !!env("AZURE_SPEECH_REGION"), hear: async (c, lang) => {
    const texts: string[] = [];
    for (const piece of wavPieces(c.wav)) {
      const send = () => fetch(azureShortUrl(env("AZURE_SPEECH_REGION"), lang), { method: "POST", headers: { "Ocp-Apim-Subscription-Key": env("AZURE_SPEECH_KEY"), "Content-Type": AZURE_SHORT_TYPE, Accept: "application/json" }, body: piece });
      let res = await send();
      // the free tier hears one clip at a time
      if (res.status === 429) { await res.body?.cancel(); await new Promise((r) => setTimeout(r, 1500)); res = await send(); }
      texts.push(azureShortText(await ok(res, "azure short audio")).text);
    }
    return joinPieces(texts);
  } },
  { name: "azure, fast transcription (paid)", on: !!env("AZURE_SPEECH_KEY") && !!env("AZURE_SPEECH_REGION"), hear: async (c, lang) => {
    const f = new FormData(); f.set("audio", wavFile(c)); f.set("definition", JSON.stringify(azureDefinition(lang, [])));
    return azureText(await ok(await fetch(azureSttUrl(env("AZURE_SPEECH_REGION")), { method: "POST", headers: { "Ocp-Apim-Subscription-Key": env("AZURE_SPEECH_KEY") }, body: f }), "azure"));
  } },
  ...(["whisper-large-v3", "whisper-large-v3-turbo"] as const).map((model): Ear => ({ name: `${model} (Groq${model === "whisper-large-v3" ? ", free" : ", paid"})`, on: !!env("GROQ_API_KEY"), hear: async (c, lang) => {
    const f = new FormData(); f.set("model", model); f.set("response_format", "json"); f.set("temperature", "0");
    const l = whisperLanguage(lang); if (l) f.set("language", l);
    f.set("prompt", whisperPrompt(lang, [])); f.set("file", wavFile(c));
    return openaiText(await ok(await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${env("GROQ_API_KEY")}` }, body: f }), "groq"));
  } })),
];

const rows: { ear: string; lang: string; rate: number | null; clips: number; failed: number; note?: string }[] = [];
const samples: Record<string, { ref: string; hyp: string }[]> = {};
for (const L of LANGS) {
  const got = await clips(L.code, N);
  const secs = got.reduce((t, c) => t + Math.max(0, c.wav.length - 44) / 32000, 0);
  console.log(`${L.name}: ${got.length} clips from FLEURS ${L.code} dev, ${secs.toFixed(0)} seconds of speech`);
  // the scoring itself: each reference against itself is perfect
  if (errorRate(got.map((c) => ({ ref: c.ref, hyp: c.ref }))) !== 0) throw new Error("scoring is broken");
  for (const ear of EARS.filter((e) => e.on)) {
    const pairs: { ref: string; hyp: string }[] = [];
    let failed = 0, note = "";
    for (const c of got) {
      try { pairs.push({ ref: c.ref, hyp: await ear.hear(c, L.lang) }); } catch (e) { failed++; note ||= String((e as Error).message).slice(0, 160); }
    }
    const rate = pairs.length ? errorRate(pairs) : null;
    rows.push({ ear: ear.name, lang: L.name, rate, clips: pairs.length, failed, ...(note ? { note } : {}) });
    samples[`${ear.name} ${L.name}`] = pairs.slice(0, 3);
    console.log(`  ${ear.name.padEnd(30)} ${rate == null ? "  n/a" : pct(rate).padStart(6)}  (${pairs.length} heard${failed ? `, ${failed} failed: ${note}` : ""})`);
  }
}
if (geminiModel) console.log(`gemini model: ${geminiModel}`);

const ears = [...new Set(rows.map((r) => r.ear))];
const md = [
  `### Dictation: how well each ear hears real speech (FLEURS dev, ${N} clips a language)`,
  "",
  "Lower is better: word error rate for English, character error rate for Mandarin and Cantonese.",
  "",
  `| Ear | ${LANGS.map((l) => l.name).join(" | ")} |`,
  `|---|${LANGS.map(() => "---").join("|")}|`,
  ...ears.map((e) => `| ${e}${e === "gemini" && geminiModel ? ` (${geminiModel})` : ""} | ${LANGS.map((l) => { const r = rows.find((x) => x.ear === e && x.lang === l.name); return r?.rate == null ? (r?.failed ? `failed (${r.failed})` : "") : pct(r.rate); }).join(" | ")} |`),
].join("\n");
console.log("\n" + md);
const summary = env("GITHUB_STEP_SUMMARY");
if (summary) await Deno.writeTextFile(summary, md + "\n\n", { append: true });
const json = opt("json", "");
if (json) await Deno.writeTextFile(json, JSON.stringify({ at: new Date().toISOString(), clips: N, gemini: geminiModel || null, rows, samples }, null, 1));
