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

export type DictLang = "auto" | "en" | "zh" | "yue" | "wuu";
export const dictLang = (v: unknown): DictLang => (v === "en" || v === "zh" || v === "yue" || v === "wuu" ? v : "auto");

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
  const field = lang === "zh" || lang === "wuu" ? "许可证，执照，营业执照，卫生许可，申报，批准。"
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
    "- Numbers as a person types them: dates, times, money, phone numbers, addresses and form numbers in digits (\"March 15\", \"$1,060\", \"136-20 38th Ave\", \"DE 1\", \"I-129\"), unless they're part of a name.",
    "- Chinese, Cantonese and English stay as they were spoken, mixed in one sentence when they mixed them. Cantonese stays Cantonese (係, 唔, 咗, 嘅, 冇), never rewritten as Mandarin." + (lang === "zh" ? " Chinese in simplified characters." : lang === "yue" ? " Cantonese in traditional characters." : ""),
    // Shanghainese has no written form people use for business: Shanghai writes standard Chinese, so that is how it's
    // written down, the way a Shanghai person would type it (not a translation: the same words, written)
    lang === "wuu" ? "- They spoke Shanghainese (上海话). Write it as Shanghai people write a message: standard written Chinese in simplified characters, each Shanghainese word as the word people write for it (阿拉 我们, 侬 你, 伊 他 or 她, 今朝 今天, 明朝 明天, 辰光 时候, 勿 不, 覅 不要, 伐 吗, 交关 很, 拨 给). That is writing it down, not translating: keep every meaning, and names, places and the business's words exactly as said." : "",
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

/** The person's own corrections to earlier dictation (src/speech.ts learnFixes), as the editor sees them: at most
 *  twenty pairs, each side short and plain. */
export function fixesOf(v: unknown): { from: string; to: string }[] {
  const raw = Array.isArray(v) ? v : typeof v === "string" ? (() => { try { return JSON.parse(v); } catch { return []; } })() : [];
  const clean = (x: unknown) => String(x ?? "").replace(/[\u0000-\u001f\u007f<>{}\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  const out: { from: string; to: string }[] = [];
  for (const f of Array.isArray(raw) ? raw : []) {
    const from = clean((f as { from?: unknown })?.from), to = clean((f as { to?: unknown })?.to);
    if (from && to && from !== to && !out.some((o) => o.from === from && o.to === to)) out.push({ from, to });
    if (out.length >= 20) break;
  }
  return out;
}

/** The browser's other guesses, as the editor sees them: at most eight, each different from what was heard, short. */
export function altsOf(v: unknown, heard: string): string[] {
  const raw = Array.isArray(v) ? v.map(String) : [];
  const out: string[] = [];
  for (const a of raw) {
    const t = a.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
    if (t && t !== heard.trim() && !out.includes(t)) out.push(t);
    if (out.length >= 8) break;
  }
  return out;
}

/** Clean one dictation. null when the model can't or answers with something that isn't an edit. alts: the browser's
 *  other guesses for parts of what was said (its n-best), for the editor to take where one fits the business's words or
 *  the sentence better, the way a second ear does. */
export async function polishDictation(model: Model, heard: string, lang: DictLang, words: string[], before = "", alts: string[] = [], more: { asked?: string; alike?: { from: string; to: string }[] } = {}): Promise<{ text: string; tokensIn: number; tokensOut: number } | null> {
  const said = String(heard ?? "").trim().slice(0, 4000);
  if (!said) return null;
  // what they're answering (Odelia's last message) and what's already in the box: context only, never repeated
  const asked = (more.asked ?? "").trim() ? `Odelia's last message, which this is likely a reply to (context only, don't repeat it): ${more.asked!.trim().slice(-400)}\n\n` : "";
  const context = before.trim() ? `Text already in the box before this (context only, don't repeat it): ${before.trim().slice(-400)}\n\n` : "";
  const guesses = alts.length ? `\n\nThe recognizer's other guesses for parts of it (take one only where it fits what was said better, never add one): ${alts.join(" | ")}` : "";
  const alike = (more.alike ?? []).length ? `\n\nThese may be the business's words heard as sound-alikes, or corrections this person made to dictation before (change one only where the sentence means the word on the right): ${more.alike!.map((a) => `${a.from} → ${a.to}`).join("; ")}` : "";
  const out = await model({
    max_tokens: Math.min(2000, 200 + Math.ceil(said.length / 2)),
    system: polishSystem(lang, words),
    messages: [{ role: "user", content: `${asked}${context}What they said:\n${said}${guesses}${alike}` }],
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
    ...(lang === "en" ? { language: ["en"] } : lang === "zh" || lang === "wuu" ? { language: ["zh"] } : { language: ["en", "zh"] }),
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

/* ---------- the server's ears, best first for each language (Dec 6, the founder: "100% accuracy for all 3 languages
   like Wispr Flow"). No ear hears every word, Wispr Flow's included; what can be done is to hear each language with the
   ear that hears it best, then edit it the way Wispr does. On real speech (GigaSpeechBench 2026, Cantonese character
   error rate on WenetSpeech-YUE): Azure 11.8, GPT-4o Transcribe 19.3, Gemini 3 Flash 24.4, ElevenLabs Scribe v2 32.1,
   Whisper large v3 39.8; English and Mandarin are measured on FLEURS by scripts/eval/dictation-ears.ts. An ear is
   listed for a language only where it hears better than a browser does live, so a clip goes to the server only where
   that wins; Whisper stays for mixed speech and for a browser that can't hear at all. ---------- */
export type EarName = "alibaba" | "wispr" | "openai" | "azure" | "whisper";
export const EARS: EarName[] = ["alibaba", "wispr", "openai", "azure", "whisper"];
// Dec 6, the founder: "make each language 9.5 ... the simplest yet highest accuracy". One ear first for every
// language: Alibaba's Fun-ASR, the best measured on all four (GigaSpeechBench, 2026: CER 6.13 on Cantonese, 16.96 on
// Wu, against Azure's 11.77 and 33.70 and GPT-4o Transcribe's 19.29 and 74.59; WER 13.27 on Chinese-accented English,
// against GPT-4o Transcribe's 66.12; the Qwen-Audio-3.1-ASR report: Fun-ASR-Flash 1.93 CER on AISHELL-2 against
// GPT-4o's 4.47, 1.35 and 2.51 WER on LibriSpeech against 1.58 and 3.87), and it hears Mandarin, Cantonese, Wu and
// English mixed in one sentence. The rest follow, so a failure costs the clip nothing. This is the table only when
// paying for hearing is on (VOICE_PAID=1); the free one below is the default.
const PAID_EAR_FOR: Record<DictLang, EarName[]> = {
  en: ["alibaba", "wispr", "openai", "azure"],
  zh: ["alibaba", "wispr", "openai", "azure"],
  // Wispr's API doesn't take Cantonese; Azure's zh-HK hears it next best of these
  yue: ["alibaba", "azure", "openai"],
  // Shanghainese: Fun-ASR and Azure's wuu-CN (Chinese, Wu) hear it; gpt-transcribe, Whisper and Wispr's API take no Wu,
  // and would write it as Mandarin that wasn't said
  wuu: ["alibaba", "azure"],
  auto: ["alibaba", "wispr", "openai", "azure", "whisper"],
};

/* Free unless the founder turns paying on (Dec 6, the founder: "I dont want to pay money for these languages").
   Without VOICE_PAID=1 no ear that only comes paid hears anything, whatever keys are set: Alibaba's Fun-ASR, OpenAI's
   gpt-transcribe and Wispr Flow's API. A key set for something else (OpenAI's for calls, Groq's for models) must never
   start billing voice. What hears then costs nothing:
     the browser  Chrome's, Edge's and Safari's own recognizers: English, Mandarin, Cantonese, and Shanghainese on
                  Apple's (wuu-CN); told the business's words where it can be
     whisper      Groq's free plan (no card; about 2,000 clips and 8 hours of audio a day for Whisper, its rate limits
                  page as read 2026-12-06): Whisper large v3, for Chinese and English mixed in one sentence, which a
                  browser hears one language at a time, and for a browser that can't hear at all (Firefox)
     azure        Azure Speech's free tier (F0, never billed: 5 hours a month, one clip at a time; past them it stops
                  answering until the next month), through the API for short audio, since fast transcription isn't
                  offered on F0: Shanghainese, which no browser but Apple's hears, and a browser that can't hear
   A free ear's hours are spent only where the browser can't do as well: Cantonese stays with the browser (Chrome's
   yue-Hant-HK, Apple's zh-HK) so Azure's five hours last for Shanghainese. An ear that stops answering rests, and the
   browser hears. Free holds while those two accounts stay on their free plans: the code can't see an account's plan. */
const FREE_EAR_FOR: Record<DictLang, EarName[]> = { en: [], zh: [], yue: [], wuu: ["azure"], auto: ["whisper"] };
/** For a browser that can't hear at all, free: Whisper where it hears the language best of the two, Azure for
 *  Cantonese and Shanghainese (Whisper writes Wu as Mandarin that wasn't said; it is the last resort there). */
const FREE_ANY: Record<DictLang, EarName[]> = { en: ["whisper", "azure"], zh: ["whisper", "azure"], yue: ["azure", "whisper"], wuu: ["azure", "whisper"], auto: ["whisper", "azure"] };
/** Ears with no free plan to run on. */
export const PAID_EARS: readonly EarName[] = ["alibaba", "wispr", "openai"];
/** VOICE_PAID=1: the founder has chosen to pay for hearing. Unset, voice costs nothing. */
export const voicePaid = (env: (k: string) => string | undefined): boolean => env("VOICE_PAID") === "1";
/** May this ear hear: the server has it (its key, the data rules), and it has a free plan or paying is on. */
export const usableEar = (e: EarName, has: (e: EarName) => boolean, paid: boolean): boolean => (paid || !PAID_EARS.includes(e)) && has(e);
/** The ears that hear this language better than a browser, best first, of those the server may use. */
export const earsFor = (lang: DictLang, has: (e: EarName) => boolean, paid = false): EarName[] =>
  (paid ? PAID_EAR_FOR : FREE_EAR_FOR)[lang].filter((e) => usableEar(e, has, paid));
/** For a browser that can't hear at all: the ears above, then any other the server may use. */
export const anyEars = (lang: DictLang, has: (e: EarName) => boolean, paid = false): EarName[] =>
  (paid ? [...PAID_EAR_FOR[lang], ...EARS.filter((e) => !PAID_EAR_FOR[lang].includes(e))] : FREE_ANY[lang]).filter((e) => usableEar(e, has, paid));
/** What voice_config tells the app: the best ear for each language (or none: the browser hears it), and the best ear
 *  for a browser that can't hear. */
export function earConfig(has: (e: EarName) => boolean, paid = false): { stt: EarName | "none"; ears: Record<DictLang, EarName | null>; any: EarName | null } {
  const ears = Object.fromEntries((["auto", "en", "zh", "yue", "wuu"] as DictLang[]).map((l) => [l, earsFor(l, has, paid)[0] ?? null])) as Record<DictLang, EarName | null>;
  return { stt: ears.auto ?? ears.en ?? ears.zh ?? ears.yue ?? ears.wuu ?? "none", ears, any: anyEars("auto", has, paid)[0] ?? null };
}

/** A line of context for an ear that takes one, in the language spoken: what kind of talk this is, and what Odelia just
 *  asked when there's a question to answer. */
export function contextFor(lang: DictLang, asked = ""): string {
  const q = asked.replace(/\s+/g, " ").trim().slice(-300);
  return contextLine(lang) + (q ? (lang === "zh" || lang === "yue" || lang === "wuu" ? ` Odelia 刚才说：${q}` : ` Odelia just said: ${q}`) : "");
}
export function contextLine(lang: DictLang): string {
  return lang === "zh" ? "一位店主在对 Odelia 口述消息。Odelia 是帮企业办理营业执照和各类许可证的助手。"
    : lang === "yue" ? "以下係一位老闆用廣東話對 Odelia 講嘅說話。Odelia 係幫公司申請牌照同許可證嘅助手。"
    : lang === "wuu" ? "一位店主在用上海话对 Odelia 口述消息，按标准中文写下来。Odelia 是帮企业办理营业执照和各类许可证的助手。"
    : lang === "en" ? "A business owner dictating a message to Odelia, an assistant that files business licenses and permits."
    : "A business owner dictating a message to Odelia, an assistant that files business licenses and permits. English, Mandarin and Cantonese may be mixed in one sentence. 店主可能中英夾雜。";
}
/** The words an ear is told to listen for: the business's own first, then Odelia's name. */
export const listenFor = (words: string[]): string[] => wordsOf([...words, "Odelia", "Placetta"]).slice(0, 50);

/* OpenAI's gpt-transcribe (developers.openai.com, speech to text, read 2026-12-06): the recommended model for recorded
   speech, $0.0045 a minute; gpt-4o-transcribe and whisper-1 shut down on 2027-02-26. It takes the languages expected as
   hints (several for mixed speech), keywords (literal terms to expect: hints, never forced into the text) and a line of
   context, sent as repeated multipart fields. It answers {text, languages}. */
export const OPENAI_STT_URL = "https://api.openai.com/v1/audio/transcriptions";
export const OPENAI_STT_MODEL = "gpt-transcribe";
/** The languages hinted: one when one was chosen, English and Chinese for mixed speech. Cantonese is hinted as yue. */
export const openaiLanguages = (lang: DictLang): string[] => (lang === "en" ? ["en"] : lang === "zh" || lang === "wuu" ? ["zh"] : lang === "yue" ? ["yue"] : ["en", "zh"]);
export function openaiFields(lang: DictLang, words: string[], model = OPENAI_STT_MODEL, languages = openaiLanguages(lang), asked = ""): [string, string][] {
  const out: [string, string][] = [["model", model]];
  for (const l of languages) out.push(["languages[]", l]);
  out.push(["prompt", contextFor(lang, asked)]);
  for (const k of listenFor(words)) out.push(["keywords[]", k]);
  return out;
}
export const openaiText = (j: unknown): string => String((j as { text?: unknown } | null)?.text ?? "").trim().slice(0, 4000);
/** The same request without its hints, for a second try when the first is refused (400): a language code or a keyword
 *  the model won't take must cost the clip nothing, so it goes again with the model, the context and the audio. */
export const openaiPlainFields = (fields: [string, string][]): [string, string][] => fields.filter(([k]) => k !== "languages[]" && k !== "keywords[]");

/* Azure AI Speech, fast transcription (learn.microsoft.com, fast transcription and LLM speech, read 2026-12-06): the
   same Speech resource that reads replies aloud (AZURE_SPEECH_KEY, AZURE_SPEECH_REGION). Multipart: the audio and a
   JSON definition with the locales expected (several: it identifies which) and a phrase list of the business's words.
   It answers {combinedPhrases: [{text}], phrases}. Cantonese is zh-HK; Shanghainese is wuu-CN, which takes no phrase
   list (Azure lists plain-text customization only for it), so none is sent. */
export const AZURE_STT_VERSION = "2025-10-15";
export const azureSttUrl = (region: string) => `https://${encodeURIComponent(region)}.api.cognitive.microsoft.com/speechtotext/transcriptions:transcribe?api-version=${AZURE_STT_VERSION}`;
const AZURE_LOCALES: Record<DictLang, string[]> = { en: ["en-US"], zh: ["zh-CN"], yue: ["zh-HK"], wuu: ["wuu-CN"], auto: ["zh-CN", "en-US", "zh-HK"] };
export function azureDefinition(lang: DictLang, words: string[]): Record<string, unknown> {
  const phrases = lang === "wuu" ? [] : listenFor(words);
  return { locales: AZURE_LOCALES[lang], ...(phrases.length ? { phraseList: { phrases } } : {}) };
}
/** The same with nothing a region might not take (a phrase list): the second try when the first is refused (400).
 *  Mixed speech has none: one locale would write the other language as nonsense, so the next ear takes the clip. */
export const azurePlainDefinition = (lang: DictLang): Record<string, unknown> | null => (lang === "auto" ? null : { locales: AZURE_LOCALES[lang] });
export function azureText(j: unknown): string {
  const c = (j as { combinedPhrases?: { text?: unknown }[] } | null)?.combinedPhrases;
  return (Array.isArray(c) ? c.map((p) => String(p?.text ?? "").trim()).filter(Boolean).join(" ") : "").slice(0, 4000);
}

/* Azure's free tier (F0) hears only in real time: fast transcription is "Not applicable" to F0 (learn.microsoft.com,
   Speech service quotas and limits, read 2026-12-06), so a free key hears through the REST API for short audio (same
   site, "Speech to text REST API for short audio"): one POST of 16 kHz WAV, 60 seconds at most, one locale, no phrase
   list (the business's words are put back after, snapWords). format=detailed answers its best guesses (NBest): the
   first is the text, the others go to the editor as a browser's do. profanity=raw: what was said, never asterisks.
   wuu-CN and zh-HK are real-time locales (language support, read 2026-12-06). Mixed speech is heard as zh-CN, the last
   resort for a browser that can't hear when Groq isn't set up. */
export const AZURE_SHORT_TYPE = "audio/wav; codecs=audio/pcm; samplerate=16000";
/** Each piece sent, in seconds: under the API's 60, with room for the cut to find a pause (wavPieces). */
export const AZURE_PIECE_SECONDS = 55;
export const azureShortUrl = (region: string, lang: DictLang): string =>
  `https://${encodeURIComponent(region)}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${AZURE_LOCALES[lang][0]}&format=detailed&profanity=raw`;
/** The text heard and the other guesses; nothing for silence, noise or a refusal (RecognitionStatus not Success). */
export function azureShortText(j: unknown): { text: string; alts: string[] } {
  const r = j as { RecognitionStatus?: unknown; DisplayText?: unknown; NBest?: { Display?: unknown }[] } | null;
  if (r?.RecognitionStatus !== "Success") return { text: "", alts: [] };
  const best = (Array.isArray(r.NBest) ? r.NBest : []).map((n) => String(n?.Display ?? "").trim()).filter(Boolean);
  const text = (best[0] ?? String(r.DisplayText ?? "").trim()).slice(0, 4000);
  return { text, alts: [...new Set(best.slice(1))].filter((a) => a !== text).slice(0, 4) };
}

/** Where a WAV's samples start and how many bytes of them there are (its data chunk), or null. */
function wavData(bytes: Uint8Array): { at: number; size: number } | null {
  for (let o = 12; o + 8 <= bytes.length;) {
    const size = (bytes[o + 4] | (bytes[o + 5] << 8) | (bytes[o + 6] << 16) | (bytes[o + 7] << 24)) >>> 0;
    if (String.fromCharCode(...bytes.subarray(o, o + 4)) === "data") return { at: o + 8, size: Math.min(size || bytes.length, bytes.length - o - 8) & ~1 };
    o += 8 + size + (size & 1);
  }
  return null;
}
/** 16 kHz mono 16-bit samples as a WAV of their own. */
function wavOf(pcm: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(44 + pcm.length), v = new DataView(out.buffer);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) out[o + i] = s.charCodeAt(i); };
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length, true);
  out.set(pcm, 44);
  return out;
}
/** A 16 kHz WAV in pieces of at most `max` seconds, for an ear that takes a minute at most: each cut at the quietest
 *  tenth of a second of the piece's last ten, so the cut falls in a pause rather than a word. Every piece is a WAV of
 *  its own; a clip that fits is sent as it is. */
export function wavPieces(bytes: Uint8Array<ArrayBuffer>, max = AZURE_PIECE_SECONDS): Uint8Array<ArrayBuffer>[] {
  const d = wavData(bytes), rate = 16000;
  const total = d ? d.size / 2 : 0, most = Math.max(2, Math.floor(max)) * rate;
  if (!d || total <= most) return [bytes];
  const at = (i: number) => { const x = bytes[d.at + 2 * i] | (bytes[d.at + 2 * i + 1] << 8); return x & 0x8000 ? 0x10000 - x : x; };
  const frame = rate / 10, out: Uint8Array<ArrayBuffer>[] = [];
  let start = 0;
  while (total - start > most) {
    const end = start + most;
    let cut = end, quiet = Infinity;
    for (let f = Math.max(start + rate, end - 10 * rate); f + frame <= end; f += frame / 2) {
      let loud = 0;
      for (let i = f; i < f + frame; i += 4) loud += at(i);
      if (loud < quiet) { quiet = loud; cut = f + frame / 2; }
    }
    out.push(wavOf(bytes.subarray(d.at + 2 * start, d.at + 2 * cut)));
    start = cut;
  }
  out.push(wavOf(bytes.subarray(d.at + 2 * start, d.at + 2 * total)));
  return out;
}
/** The pieces' texts as one: no space between two Chinese pieces, one between any others. */
export const joinPieces = (texts: string[]): string =>
  texts.map((t) => t.trim()).filter(Boolean).reduce((a, t) => a + (!a ? "" : /[\p{Script=Han}，。！？、]$/u.test(a) && /^\p{Script=Han}/u.test(t) ? "" : " ") + t, "").slice(0, 4000);

/* Alibaba Cloud Model Studio, Fun-ASR-Flash (help.aliyun.com, Model Studio, "Non-real-time speech recognition
   (Fun-ASR-Flash) HTTP API", read 2026-12-06). One synchronous POST to the workspace's endpoint (Singapore for
   international accounts): the audio as a base64 WAV data URI in the last user message, and before it up to five
   context turns of 400 characters at most, here the business's words (the user's turn) and what Odelia just asked (hers,
   as the assistant's): context, not a script. One language hint or none: English and Mandarin are hinted; Cantonese,
   Shanghainese and mixed speech are left to it, as it detects them itself. The answer's text is output.text. Off until
   DASHSCOPE_API_KEY and DASHSCOPE_WORKSPACE (the Model Studio workspace ID) are set; DASHSCOPE_REGION and
   DASHSCOPE_STT_MODEL change the region and the model. */
export const ALIBABA_STT_MODEL = "fun-asr-flash-2026-06-15";
export const alibabaSttUrl = (workspace: string, region = "ap-southeast-1") =>
  `https://${encodeURIComponent(workspace)}.${encodeURIComponent(region)}.maas.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation`;
export function alibabaBody(wavBase64: string, lang: DictLang, words: string[], asked = "", model = ALIBABA_STT_MODEL): Record<string, unknown> {
  const own = listenFor(words).join(lang === "en" ? ", " : "，");
  const user = `${contextLine(lang)} ${own}`.replace(/\s+/g, " ").trim().slice(0, 400);
  const odelia = asked.replace(/\s+/g, " ").trim().slice(-400) || (lang === "en" ? "OK." : "好的。");
  return {
    model,
    input: {
      messages: [
        { role: "user", content: [{ type: "input_text", text: user }] },
        { role: "assistant", content: [{ type: "text", text: odelia }] },
        { role: "user", content: [{ type: "input_audio", input_audio: { data: `data:audio/wav;base64,${wavBase64}` } }] },
      ],
    },
    parameters: { format: "wav", sample_rate: "16000", ...(lang === "en" || lang === "zh" ? { language_hints: [lang] } : {}) },
  };
}
export const alibabaText = (j: unknown): string => String((j as { output?: { text?: unknown } } | null)?.output?.text ?? "").trim().slice(0, 4000);

/* What a clip costs, and what counts against the day's voice budget (agent_usage.tts_chars, shared with reading aloud:
   20,000 a workspace a day). A clip heard on the server counts 20 for each second of audio, so the paid ears hear at
   most about 16 minutes a workspace a day (gpt-transcribe at $0.0045 a minute: under $2.25 a month at the cap); past
   it the app hears with the browser's own ear, which costs nothing. The seconds are the longer of what the app says
   and what the clip's size allows. */
export const STT_CHARS_PER_SECOND = 20;
export function clipSeconds(bytes: number, type: string, said: unknown): number {
  const est = /wav/i.test(type) ? Math.max(0, bytes - 44) / 32000 : bytes / 3000;
  const s = Number(said);
  return Math.min(120, Math.max(1, Math.ceil(Math.max(Number.isFinite(s) ? s : 0, est))));
}

// The business's own words put back where they were heard apart or as sound-alikes, before any model: wordsnap.ts,
// shared with the app (which may not load this file: the editor's instructions are here).
export { ALWAYS_WORDS, snapWords } from "./wordsnap.ts";
