// Dictation the way Wispr Flow does it: what someone says becomes what they meant to write. The words are heard
// (Whisper on Groq, or Wispr Flow's own API when Placetta has access), then cleaned by a small, fast model: filler and
// false starts out, self-corrections kept as the correction only ("Friday, no, Monday" is "Monday"), repeated words
// once, punctuation and capitals in, a spoken list as a list, and the business's own names and terms spelled as the
// business spells them, but only where what was said sounds like one (Wispr's Canto-2 post: context should help the
// model "without overriding" the audio, "Send this to Paige" but never "a new Paige"). Chinese, Cantonese and English
// stay as spoken, mixed in one sentence when they're mixed.
//
// Pure apart from the model call it's handed. Used by the tts function (transcribe, and the polish action for a
// browser's own speech recognition). Off when no model answers: the caller keeps the raw words, cleaned of um and uh.

export type DictLang = "auto" | "en" | "zh" | "yue";
export const dictLang = (v: unknown): DictLang => (v === "en" || v === "zh" || v === "yue" ? v : "auto");

/** The business's words, as the client sends them: trimmed, deduplicated, at most 80 of them and 1,200 characters. */
export function wordsOf(v: unknown): string[] {
  const raw = Array.isArray(v) ? v.map(String) : String(v ?? "").split(/[\n,，、]+/);
  const out: string[] = [];
  let len = 0;
  for (const w of raw) {
    const t = w.replace(/[\u0000-\u001f\u007f<>{}\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (!t || out.some((x) => x.toLowerCase() === t.toLowerCase())) continue;
    if (len + t.length > 1200 || out.length >= 80) break;
    out.push(t); len += t.length + 2;
  }
  return out;
}

/** Whisper's prompt (at most 224 tokens: the business's words come first, then the field's own terms), in the
 *  language spoken, which is how Whisper is told the spelling and the script to write in. */
export function whisperPrompt(lang: DictLang, words: string[]): string {
  const field = lang === "zh" ? "许可证，执照，营业执照，卫生许可，申报，批准。"
    : lang === "yue" ? "以下係廣東話：牌照，衛生牌，申請，批准，搞掂。"
    : "Permits, licenses, health permit, seller's permit, EIN, LLC, filing, approve.";
  const own = words.slice(0, 40).join(", ");
  return (own ? own + ". " : "") + field;
}

/** What Whisper is told the language is: one language when the person chose it; none (it detects) for auto and for
 *  Cantonese, which it writes best when it detects it itself. */
export const whisperLanguage = (lang: DictLang): string | null => (lang === "en" || lang === "zh" ? lang : null);

/** The editor's instructions. */
export function polishSystem(lang: DictLang, words: string[]): string {
  return [
    "You turn what a person said aloud into the text they meant to type, the way Wispr Flow does. The text is usually a request to Odelia, an assistant that handles licenses, permits and the paperwork of running a business.",
    "Rules:",
    "- Keep their meaning, their words and their language. Never answer, explain, add, summarize, translate or change who is speaking. If it is a question, it stays a question.",
    "- Remove filler (um, uh, er, like and you know used as filler, I mean as a hesitation, 嗯, 呃, 额, 那个 and 就是 used as filler, 咁 and 即係 used as filler) and false starts.",
    "- When they correct themselves, keep only the correction: \"at 5, actually 6\" is \"at 6\"; \"not Friday, the following Monday\" is \"Monday\"; \"end of week, sorry, end of day Thursday\" is \"end of day Thursday\"; \"周五，不对，周一\" is \"周一\"; \"唔係，係星期一\" is \"星期一\".",
    "- A word said twice in a row once. Add punctuation, capitals and paragraph breaks. Something they list becomes a numbered list.",
    "- Chinese, Cantonese and English stay as they were spoken, mixed in one sentence when they mixed them. Cantonese stays Cantonese (係, 唔, 咗, 嘅, 冇), never rewritten as Mandarin." + (lang === "zh" ? " Chinese in simplified characters." : lang === "yue" ? " Cantonese in traditional characters." : ""),
    words.length ? `- These are the business's own names and terms. Write one exactly as it is here only where what was said sounds like it; never put one in where it wasn't said: ${words.join("; ")}` : "",
    "Reply with the text only: no quotes, no notes, nothing before or after it.",
  ].filter(Boolean).join("\n");
}

/** The edited text, when it's an edit and not something else: not empty, not much longer than what was said (an
 *  answer or an addition), and without the wrapper a model sometimes puts around it. null means keep the words heard. */
export function acceptPolish(heard: string, out: string): string | null {
  let t = String(out ?? "").trim();
  t = t.replace(/^(?:here(?:'s| is) (?:the )?(?:cleaned|edited|corrected)[^:\n]*:\s*)/i, "").replace(/^["“「](.*)["”」]$/s, "$1").trim();
  if (!t) return null;
  const h = heard.trim();
  if (t.length > h.length * 1.25 + 40) return null;
  if (h.length > 40 && t.length < h.length * 0.2) return null;
  return t.slice(0, 4000);
}

type Model = (payload: Record<string, unknown>) => Promise<{ ok: boolean; data?: Record<string, unknown>; usage?: { input_tokens?: number; output_tokens?: number } }>;

/** Clean one dictation. null when the model can't or answers with something that isn't an edit. */
export async function polishDictation(model: Model, heard: string, lang: DictLang, words: string[], before = ""): Promise<{ text: string; tokensIn: number; tokensOut: number } | null> {
  const said = String(heard ?? "").trim().slice(0, 4000);
  if (!said) return null;
  const context = before.trim() ? `Text already in the box before this (context only, don't repeat it): ${before.trim().slice(-400)}\n\n` : "";
  const out = await model({
    max_tokens: Math.min(2000, 200 + Math.ceil(said.length / 2)),
    system: polishSystem(lang, words),
    messages: [{ role: "user", content: `${context}What they said:\n${said}` }],
  }).catch(() => null);
  if (!out?.ok || !out.data) return null;
  const content = (out.data.content as { type: string; text?: string }[] | undefined) ?? [];
  const text = acceptPolish(said, content.filter((b) => b.type === "text").map((b) => b.text ?? "").join(""));
  if (!text) return null;
  const u = (out.data.usage ?? {}) as { input_tokens?: number; output_tokens?: number };
  return { text, tokensIn: u.input_tokens ?? 0, tokensOut: u.output_tokens ?? 0 };
}

/* ---------- Wispr Flow's own API (api-docs.wisprflow.ai, read 2026-12-05): by approval only ("Flow API is only
   available by exclusive access"), billed by usage. Off until WISPR_API_KEY is set. It takes base64 WAV at 16 kHz,
   the languages expected (ISO 639-1; none detects every language, "less accurate"), and context: the kind of app,
   a dictionary and the text around the cursor. It answers with the text already formatted, so no second edit. ---------- */
export const WISPR_URL = "https://platform-api.wisprflow.ai/api/v1/dash/api";

export function wisprBody(audioBase64: string, lang: DictLang, words: string[], before: string): Record<string, unknown> {
  return {
    audio: audioBase64,
    ...(lang === "en" ? { language: ["en"] } : lang === "zh" ? { language: ["zh"] } : { language: ["en", "zh"] }),
    context: { app: { type: "ai" }, dictionary_context: words.slice(0, 80), textbox_contents: { before_text: before.slice(-1000), selected_text: "", after_text: "" } },
  };
}

/** Is this a WAV file at 16 kHz, one channel, 16-bit, as Wispr asks? Reads the header only. */
export function isWav16k(bytes: Uint8Array): boolean {
  if (bytes.length < 44) return false;
  const s = (o: number, n: number) => String.fromCharCode(...bytes.slice(o, o + n));
  const u32 = (o: number) => bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24);
  const u16 = (o: number) => bytes[o] | (bytes[o + 1] << 8);
  return s(0, 4) === "RIFF" && s(8, 4) === "WAVE" && u16(20) === 1 && u16(22) === 1 && u32(24) === 16000 && u16(34) === 16;
}
