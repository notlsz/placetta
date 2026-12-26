// Reads an agent reply aloud with an Azure neural voice (free tier: 500,000 characters a month).
// Members only, short texts only, and a daily per-workspace character cap so the free tier lasts.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { unpaid } from "../_shared/paid.ts";
import { accessRpc, WORKS } from "../_shared/access.ts";
import { zdrAllows } from "../_shared/zdr.ts";
import { callModel } from "../_shared/llm.ts";
import { outsideWords, writeWu } from "../_shared/dialect.ts";
// types only: nothing loads at boot, but the deploy uploads the file the sound-alike import below loads when needed
import type { Heard as AlikeLang } from "../_shared/soundalike.ts";
import { alibabaBody, alibabaSttUrl, alibabaText, ALIBABA_STT_MODEL, altsOf, fixesOf, anyEars, AZURE_SHORT_TYPE, azureDefinition, azurePlainDefinition, azureShortText, azureShortUrl, azureSttUrl, azureText, clipSeconds, dictLang, EARS, earConfig, earsFor, isWav16k, joinPieces, OPENAI_STT_URL, openaiFields, openaiPlainFields, openaiText, polishDictation, snapWords, STT_CHARS_PER_SECOND, usableEar, voicePaid, wavPieces, whisperLanguage, whisperPrompt, WISPR_URL, wisprBody, wordsOf, type DictLang, type EarName } from "../_shared/dictation.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const fail = (status: number, code: string, message: string) =>
  new Response(JSON.stringify({ error: { code, message } }), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});


/** owner, admin, member, viewer, staff (with two-step), mfa_required, staff_mfa_required, sso_required or none. Same rules as the database. */
async function accessFor(ws: string, user: { id: string; email?: string; email_confirmed_at?: string }, jwt: string): Promise<string> {
  const { data, error } = await accessRpc(admin, ws, user.id, jwt);
  if (!error) return String(data);
  // Fail closed: only a missing function (before the teams migration) falls back, and then every member is an owner.
  if (error.code !== "PGRST202") return "none";
  const { data: m } = await admin.from("workspace_members").select("role").eq("workspace_id", ws).eq("user_id", user.id).maybeSingle();
  if (m) return m.role === "owner" ? "owner" : "member";
  if (!user.email_confirmed_at) return "none";
  const { data: s } = await admin.from("staff_emails").select("email").eq("email", (user.email ?? "").toLowerCase()).maybeSingle();
  return s ? "staff" : "none";
}

// A warm, young woman's voice in each language. The HD voice sounds like a person talking, not reading; when the
// region doesn't offer it, the neural voice of the same speaker answers instead. No pitch or speed tricks: those are
// what make a voice sound like a bot.
const VOICE = { en: Deno.env.get("TTS_VOICE_EN") ?? "en-US-Ava:DragonHDLatestNeural", zh: Deno.env.get("TTS_VOICE_ZH") ?? "zh-CN-Xiaoxiao:DragonHDFlashLatestNeural" };
const FALLBACK = { en: "en-US-AvaMultilingualNeural", zh: "zh-CN-XiaoxiaoNeural" };
const DAILY_CHARS = Number(Deno.env.get("TTS_DAILY_CHARS") ?? "20000");

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/* Speech to text, Wispr Flow's way (_shared/dictation.ts): a recorded clip, sent as multipart (workspace_id, lang,
   words, before, seconds, audio), is heard by the server's best ear for that language that it may use (earsFor).
   Free by default (the founder, Dec 6: "I dont want to pay money for these languages"): only the two ears with a free
   plan hear, and only where the browser can't do as well:
     whisper  Whisper large v3 on Groq's free plan (GROQ_API_KEY): mixed speech, and browsers that can't hear
     azure    Azure AI Speech's free tier, F0 (AZURE_SPEECH_KEY and AZURE_SPEECH_REGION, the same resource that reads
              replies aloud), through the API for short audio: Shanghainese (wuu-CN), and browsers that can't hear
   With VOICE_PAID=1 (the founder's choice to pay) the paid ears hear too, first where they hear best:
     alibaba  Alibaba's Fun-ASR-Flash (DASHSCOPE_API_KEY, DASHSCOPE_WORKSPACE), first for every language: the best measured
              on Cantonese, Shanghainese and Chinese-accented English, the business's words and Odelia's question as context
     wispr    Wispr Flow's own API (WISPR_API_KEY; by approval only), 16 kHz WAV, formats as it hears
     openai   OpenAI's gpt-transcribe (OPENAI_API_KEY), $0.0045 a minute, language hints, the business's words as keywords
     azure    then by fast transcription (not offered on F0), the business's words as a phrase list
     whisper  then the turbo model, $0.04 an hour
   An ear that fails or doesn't answer hands the clip to the next. Then a small, fast model edits it into what they
   meant to write (every ear but Wispr's, whose text is already edited). lang: auto (mixed Chinese and English), en, zh,
   yue (Cantonese) or wuu (Shanghainese, heard by Azure's wuu-CN and written as standard Chinese). words: the business's own names and terms. Members only, two minutes and 4 MB a clip at most, and
   the daily voice budget shared with reading aloud (agent_usage.tts_chars): a clip counts 20 a second (about 16 minutes
   a workspace a day), so one runaway browser can't run up a bill; past it the app hears with the browser. */
const POLISH_CHARS = 100;
const STT_MAX_BYTES = 4 * 1024 * 1024;
const env = (k: string) => Deno.env.get(k);
/** Paying for hearing is the founder's switch, never a key's: unset, only the free ears hear (_shared/dictation.ts). */
const paid = () => voicePaid(env);
/** Free, Groq's most accurate Whisper (the same free limits as turbo); paid, the turbo model at a third of the price. */
const sttModel = () => env("STT_MODEL") || (paid() ? "whisper-large-v3-turbo" : "whisper-large-v3");
const wisprOn = () => !!env("WISPR_API_KEY") && zdrAllows(env, "wispr");
const openaiOn = () => !!env("OPENAI_API_KEY") && zdrAllows(env, "openai");
const azureOn = () => !!env("AZURE_SPEECH_KEY") && !!env("AZURE_SPEECH_REGION") && zdrAllows(env, "azure_speech");
const groqOn = () => !!env("GROQ_API_KEY") && zdrAllows(env, "groq", sttModel());
const alibabaOn = () => !!env("DASHSCOPE_API_KEY") && !!env("DASHSCOPE_WORKSPACE") && zdrAllows(env, "alibaba");
const keyed = (e: EarName) => (e === "alibaba" ? alibabaOn() : e === "wispr" ? wisprOn() : e === "openai" ? openaiOn() : e === "azure" ? azureOn() : groqOn());
/** An ear that refused (a free tier's hours or rate used up, a key refused) rests, so clips go straight to the next ear
 *  or the browser instead of waiting on another refusal: for its Retry-After after a 429 (a minute when it gives none,
 *  ten at most), an hour after a 401 or 403. Per worker: a new one asks again. */
const resting = new Map<EarName, number>();
function rest(ear: EarName, status: number, after: string | null) {
  const ms = status === 429 ? Math.min(600, Math.max(1, Number(after) || 60)) * 1000 : status === 401 || status === 403 ? 3600_000 : 0;
  if (ms) resting.set(ear, Date.now() + ms);
}
const has = (e: EarName) => keyed(e) && (resting.get(e) ?? 0) <= Date.now();
/** Any ear the server may use at all (resting or not): else voice notes aren't set up on the server. */
const EARS_ANY = () => EARS.some((e) => usableEar(e, keyed, paid()));

/** The caller, when they're a member of the workspace; else the refusal to send. */
async function member(req: Request, ws: string): Promise<Response | null> {
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = await admin.auth.getUser(jwt);
  const user = auth?.user;
  if (!user) return fail(401, "unauthorized", "Sign in again.");
  const access = await accessFor(ws, user, jwt);
  if (access === "mfa_required") return fail(401, "mfa_required", "Finish two-step sign-in to continue.");
  if (access === "sso_required") return fail(401, "sso_required", "Your company requires single sign-on. Sign in with SSO to continue.");
  if (access === "age_required") return fail(403, "age_required", "Confirm you are 18 or older to continue. Sign in again to answer.");
  if (!WORKS.has(access)) return fail(403, "forbidden", "This isn't your workspace.");
  // paid customers only: hearing and editing a dictation cost money
  const no = await unpaid(admin, ws);
  return no ? fail(no.status, no.code, no.message) : null;
}
async function budgetLeft(ws: string, need: number): Promise<boolean> {
  const today = new Date().toISOString().slice(0, 10);
  const { data: usage } = await admin.from("agent_usage").select("tts_chars").eq("workspace_id", ws).eq("day", today).maybeSingle();
  return (usage?.tts_chars ?? 0) + need <= DAILY_CHARS;
}

/** The Chinese sound-alike tables (pinyin, jyutping and the script tables: some 80 MB of a worker's memory and a quarter
 *  second to load) load only for a dictation with Chinese in it from a business with Chinese words, once a worker; a
 *  reply read aloud or English never pays for them, and if they can't load the dictation goes on without them. */
type AlikeTables = typeof import("../_shared/soundalike.ts");
let alikeTables: Promise<AlikeTables | null> | null = null;
const soundAlikes = () => (alikeTables ??= import("../_shared/soundalike.ts").catch((e) => { console.warn("tts: Chinese sound-alikes unavailable", String(e)); return null; }));
const HAN = /\p{Script=Han}/u;

/** A dictation made into what was meant: first the business's own words put back where they were heard apart or as
 *  sound-alikes (no model: always, whatever happens next), then Claude's fast model edits it (the extract role, short
 *  and cheap) with what Odelia asked, the box's text, the browser's other guesses and the short sound-alikes. The
 *  edit when the model gives one, else the words with the business's put back. */
async function edit(ws: string, heard: string, lang: DictLang, words: string[], before: string, alts: string[] = [], asked = "", fixes: { from: string; to: string }[] = []): Promise<{ text: string; edited: boolean }> {
  // each language as its people write it (_shared/dialect.ts): Shanghainese's own words in standard Chinese
  const spelled = lang === "wuu" ? writeWu(snapWords(heard, words).text, words) : snapWords(heard, words).text;
  const tables = HAN.test(spelled) && (lang === "yue" || words.some((w) => HAN.test(w))) ? await soundAlikes() : null;
  const alike = tables ? tables.snapSoundAlikes(spelled, words, lang satisfies AlikeLang) : { text: spelled, fixed: [], hints: [] };
  // Cantonese in traditional characters, as Hong Kong writes it, where an ear wrote simplified
  if (tables && lang === "yue") alike.text = outsideWords(alike.text, words, tables.traditional);
  const model = env("AGENT_MODEL_FAST") ?? "claude-haiku-5-5";
  const out = await polishDictation(async (payload) => {
    const r = await callModel(env, { payload: { model, ...payload }, role: "extract", research: false, beta: null }, model, null, fetch);
    return { ok: r.ok, data: r.data };
  }, alike.text, lang, words, before, alts, { asked, alike: [...alike.hints, ...fixes] }).catch(() => null);
  if (!out) return { text: alike.text, edited: false };
  await admin.rpc("track_usage", { ws, p_calls: 1, p_in: out.tokensIn, p_out: out.tokensOut, p_tts: POLISH_CHARS });
  return { text: out.text, edited: true };
}

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });

/** One ear's try at a clip: the words heard (and an ear's other guesses), or null (it failed or heard nothing) for the
 *  next ear to try. An ear that refuses rests (rest). */
async function hear(ear: EarName, bytes: Uint8Array<ArrayBuffer>, type: string, name: string, lang: DictLang, words: string[], before: string, asked = ""): Promise<{ text: string; language?: string | null; alts?: string[] } | null> {
  const file = () => new File([bytes], name, { type });
  const refused = async (res: Response, what: string) => { rest(ear, res.status, res.headers.get("retry-after")); console.error(what, res.status, (await res.text()).slice(0, 200)); return null; };
  try {
    if (ear === "alibaba") {
      // WAV at 16 kHz, as the app sends this ear (src/speech.ts wantsWav); anything else goes to the next ear
      if (!isWav16k(bytes)) return null;
      let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      const res = await fetch(alibabaSttUrl(env("DASHSCOPE_WORKSPACE")!, env("DASHSCOPE_REGION") || undefined), { method: "POST",
        headers: { Authorization: `Bearer ${env("DASHSCOPE_API_KEY")}`, "Content-Type": "application/json", "X-DashScope-SSE": "disable" },
        body: JSON.stringify(alibabaBody(btoa(bin), lang, words, asked, env("DASHSCOPE_STT_MODEL") || ALIBABA_STT_MODEL)), signal: AbortSignal.timeout(45000) });
      if (!res.ok) return await refused(res, "alibaba stt");
      const text = alibabaText(await res.json().catch(() => null));
      return text ? { text } : null;
    }
    if (ear === "wispr") {
      if (lang === "yue" || lang === "wuu" || !isWav16k(bytes)) return null;
      let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      const res = await fetch(WISPR_URL, { method: "POST", headers: { Authorization: `Bearer ${env("WISPR_API_KEY")}`, "Content-Type": "application/json" }, body: JSON.stringify(wisprBody(btoa(bin), lang, words, before)), signal: AbortSignal.timeout(30000) });
      if (!res.ok) return await refused(res, "wispr stt");
      const j = await res.json().catch(() => ({})) as { text?: string; detected_language?: string };
      const text = String(j.text ?? "").trim().slice(0, 4000);
      return text ? { text, language: j.detected_language ?? null } : null;
    }
    if (ear === "openai") {
      const send = async (fields: [string, string][]) => {
        const up = new FormData();
        for (const [k, v] of fields) up.append(k, v);
        up.set("file", file());
        return await fetch(OPENAI_STT_URL, { method: "POST", headers: { Authorization: `Bearer ${env("OPENAI_API_KEY")}` }, body: up, signal: AbortSignal.timeout(45000) });
      };
      const fields = openaiFields(lang, words, undefined, undefined, asked);
      let res = await send(fields);
      // a hint it won't take (a language code, a keyword): once more without the hints
      if (res.status === 400) { console.error("openai stt 400, again without hints", (await res.text()).slice(0, 200)); res = await send(openaiPlainFields(fields)); }
      if (!res.ok) return await refused(res, "openai stt");
      const j = await res.json().catch(() => null) as { languages?: { code?: string }[] } | null;
      const text = openaiText(j);
      return text ? { text, language: j?.languages?.[0]?.code ?? null } : null;
    }
    if (ear === "azure" && !paid()) {
      // the free tier (F0): the API for short audio, 16 kHz WAV as the app sends Azure's clips (src/speech.ts wantsWav),
      // a minute a piece at most, one piece at a time as F0 hears one clip at a time
      if (!isWav16k(bytes)) return null;
      const pieces = wavPieces(bytes), texts: string[] = [];
      let alts: string[] = [];
      for (const piece of pieces) {
        const send = () => fetch(azureShortUrl(env("AZURE_SPEECH_REGION")!, lang), { method: "POST",
          headers: { "Ocp-Apim-Subscription-Key": env("AZURE_SPEECH_KEY")!, "Content-Type": AZURE_SHORT_TYPE, Accept: "application/json" }, body: piece, signal: AbortSignal.timeout(30000) });
        let res = await send();
        // F0 hears one clip at a time: someone else's is being heard, so once more when it's likely done
        if (res.status === 429) { await res.body?.cancel(); await new Promise((r) => setTimeout(r, 1500)); res = await send(); }
        if (!res.ok) return await refused(res, "azure stt (short audio)");
        const got = azureShortText(await res.json().catch(() => null));
        if (got.text) texts.push(got.text);
        if (pieces.length === 1) alts = got.alts;
      }
      const text = joinPieces(texts);
      return text ? { text, alts } : null;
    }
    if (ear === "azure") {
      const send = async (definition: Record<string, unknown>) => {
        const up = new FormData();
        up.set("audio", file());
        up.set("definition", JSON.stringify(definition));
        return await fetch(azureSttUrl(env("AZURE_SPEECH_REGION")!), { method: "POST", headers: { "Ocp-Apim-Subscription-Key": env("AZURE_SPEECH_KEY")! }, body: up, signal: AbortSignal.timeout(45000) });
      };
      let res = await send(azureDefinition(lang, words));
      // a phrase list or a set of locales the region won't take: once more with the language alone
      const plain = azurePlainDefinition(lang);
      if (res.status === 400 && plain) { console.error("azure stt 400, again with the language alone", (await res.text()).slice(0, 200)); res = await send(plain); }
      if (!res.ok) return await refused(res, "azure stt");
      const text = azureText(await res.json().catch(() => null));
      return text ? { text } : null;
    }
    const up = new FormData();
    up.set("model", sttModel()); up.set("response_format", "json"); up.set("temperature", "0");
    const language = whisperLanguage(lang);
    if (language) up.set("language", language);
    // the business's own words first, then the field's: names and permits spelled as the business spells them
    up.set("prompt", whisperPrompt(lang, words));
    up.set("file", file());
    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${env("GROQ_API_KEY")}` }, body: up, signal: AbortSignal.timeout(45000) });
    if (!res.ok) return await refused(res, "groq stt");
    const text = String((await res.json().catch(() => ({})) as { text?: string }).text ?? "").trim().slice(0, 4000);
    return text ? { text } : null;
  } catch (e) {
    console.error(ear, "stt", String(e).slice(0, 160));
    return null;
  }
}

async function transcribe(req: Request): Promise<Response> {
  if (!EARS_ANY()) {
    console.error("not configured: free, set GROQ_API_KEY (Groq's free plan) or AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (Azure Speech's free tier, F0) in the Edge Function secrets; the paid ears (DASHSCOPE_API_KEY, OPENAI_API_KEY, WISPR_API_KEY) hear only with VOICE_PAID=1. List the provider on AI_ZDR_PROVIDERS if zero retention is required");
    return fail(503, "not_configured", "Voice notes aren't set up on the server yet.");
  }
  if (Number(req.headers.get("content-length") ?? "0") > STT_MAX_BYTES + 65536) return fail(413, "too_large", "That clip is too long. Keep it under two minutes.");
  let form: FormData;
  try { form = await req.formData(); } catch { return fail(400, "bad_request", "Send the clip as multipart form data."); }
  const ws = String(form.get("workspace_id") ?? "");
  const lang = dictLang(form.get("lang"));
  const words = wordsOf(form.get("words"));
  const before = String(form.get("before") ?? "").slice(-1000);
  const asked = String(form.get("context") ?? "").replace(/[\u0000-\u0008\u000B-\u001F]/g, " ").slice(-400);
  // what this person corrected after dictating before (src/speech.ts learnFixes): hints for the editor
  const fixes = fixesOf(form.get("fixes"));
  const audio = form.get("audio");
  if (!(audio instanceof File) || !audio.size) return fail(400, "bad_request", "No audio.");
  if (audio.size > STT_MAX_BYTES) return fail(413, "too_large", "That clip is too long. Keep it under two minutes.");
  const type = audio.type || "audio/webm";
  if (!/^audio\/(webm|mp4|ogg|mpeg|wav|x-wav|x-m4a|m4a)/.test(type)) return fail(415, "bad_request", "That isn't an audio clip.");
  const no = await member(req, ws);
  if (no) return no;
  const seconds = clipSeconds(audio.size, type, form.get("seconds"));
  const cost = seconds * STT_CHARS_PER_SECOND;
  if (!(await budgetLeft(ws, cost + POLISH_CHARS))) return fail(429, "rate_limited", "Today's voice limit is reached.");
  const bytes = new Uint8Array(await audio.arrayBuffer());

  // the best ear for this language first; a browser that can't hear at all (live=0) takes any ear the server may use
  const chain = form.get("live") === "0" ? anyEars(lang, has, paid()) : earsFor(lang, has, paid());
  for (const ear of chain.length ? chain : anyEars(lang, has, paid())) {
    const got = await hear(ear, bytes, type, audio.name || "clip.webm", lang, words, before, asked);
    if (!got) continue;
    await admin.rpc("track_usage", { ws, p_calls: 0, p_in: 0, p_out: 0, p_tts: cost });
    if (ear === "wispr") return ok({ text: got.text, raw: got.text, by: ear, language: got.language ?? null });
    const e = await edit(ws, got.text, lang, words, before, got.alts ?? [], asked, fixes).catch(() => ({ text: got.text, edited: false }));
    return ok({ text: e.text, raw: got.text, by: ear, edited: e.edited, language: got.language ?? null });
  }
  return fail(502, "upstream_error", "The voice service didn't answer. Try again.");
}

/** A browser's own speech recognition heard it: the same edit, on the words alone (action: polish). */
async function polish(req: Request, body: Record<string, unknown>): Promise<Response> {
  const ws = String(body.workspace_id ?? "");
  const heard = String(body.text ?? "").replace(/[\u0000-\u0008\u000B-\u001F]/g, " ").trim().slice(0, 4000);
  if (!heard) return fail(400, "bad_request", "Nothing to edit.");
  const no = await member(req, ws);
  if (no) return no;
  if (!(await budgetLeft(ws, POLISH_CHARS))) return fail(429, "rate_limited", "Today's voice limit is reached.");
  const asked = String(body.context ?? "").replace(/[\u0000-\u0008\u000B-\u001F]/g, " ").slice(-400);
  const e = await edit(ws, heard, dictLang(body.lang), wordsOf(body.words), String(body.before ?? ""), altsOf(body.alts, heard), asked, fixesOf(body.fixes)).catch(() => ({ text: heard, edited: false }));
  return new Response(JSON.stringify({ text: e.text, edited: e.edited }), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return fail(405, "bad_request", "Use POST.");
  if (/^multipart\/form-data/i.test(req.headers.get("content-type") ?? "")) return transcribe(req);
  // the edit for a browser's own speech recognition, and which ear the server has (Wispr Flow takes WAV)
  const peek = await req.clone().json().catch(() => null) as Record<string, unknown> | null;
  if (peek?.action === "polish") return polish(req, peek);
  // which ear hears each language (none: the browser does); names only, never a key
  if (peek?.action === "voice_config") return ok(earConfig(has, paid()));
  const key = Deno.env.get("AZURE_SPEECH_KEY"), region = Deno.env.get("AZURE_SPEECH_REGION");
  if (!key || !region) return (console.error("not configured: set the speech key and region in the Edge Function secrets"), fail(503, "not_configured", "Voice isn't set up on the server yet."));
  // the reply text goes to Microsoft's speech service: only when it's on the zero-retention list, if one is required
  if (!zdrAllows((k) => Deno.env.get(k), "azure_speech")) return fail(503, "not_configured", "Reading aloud is off: zero data retention is required and azure_speech isn't on AI_ZDR_PROVIDERS.");

  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = await admin.auth.getUser(jwt);
  const user = auth?.user;
  if (!user) return fail(401, "unauthorized", "Sign in again.");

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail(400, "bad_request", "Send JSON."); }
  const ws = String(body.workspace_id ?? "");
  // en and zh have their own voices; any other language is read by the multilingual voice in that language
  const tag = typeof body.lang === "string" && /^[a-z]{2,3}(-[A-Za-z0-9]{2,4})?$/.test(body.lang) ? body.lang : "en";
  const lang = tag === "zh" || tag.startsWith("zh-") ? "zh" : "en";
  const other = lang === "en" && tag !== "en" && !tag.startsWith("en-") ? tag : null;
  const text = String(body.text ?? "").replace(/[\u0000-\u0008\u000B-\u001F]/g, " ").trim().slice(0, 1500);
  if (!text) return fail(400, "bad_request", "Nothing to read.");

  const access = await accessFor(ws, user, jwt);
  if (access === "mfa_required") return fail(401, "mfa_required", "Finish two-step sign-in to continue.");
  if (access === "sso_required") return fail(401, "sso_required", "Your company requires single sign-on. Sign in with SSO to continue.");
  if (access === "age_required") return fail(403, "age_required", "Confirm you are 18 or older to continue. Sign in again to answer.");
  if (!WORKS.has(access)) return fail(403, "forbidden", "This isn't your workspace.");
  const no = await unpaid(admin, ws);
  if (no) return fail(no.status, no.code, no.message);
  const today = new Date().toISOString().slice(0, 10);
  const { data: usage } = await admin.from("agent_usage").select("tts_chars").eq("workspace_id", ws).eq("day", today).maybeSingle();
  if ((usage?.tts_chars ?? 0) + text.length > DAILY_CHARS) return fail(429, "rate_limited", "Today's voice limit is reached.");

  const ssml = (voice: string) => `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="${lang === "zh" ? "zh-CN" : "en-US"}">` +
    (other ? `<voice name="${voice}"><lang xml:lang="${other}">${xml(text)}</lang></voice>`
      : voice.includes("DragonHD") ? `<voice name="${voice}">${xml(text)}</voice>` : `<voice name="${voice}"><mstts:express-as style="friendly">${xml(text)}</mstts:express-as></voice>`) + `</speak>`;
  const say = (voice: string) => fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
      "User-Agent": "placetta",
    },
    body: ssml(voice),
  });
  let res = await say(other ? FALLBACK.en : VOICE[lang]);
  if (!res.ok && res.status !== 429 && res.status !== 401) res = await say(FALLBACK[lang]);
  if (!res.ok) {
    console.error("azure tts", res.status, (await res.text()).slice(0, 200));
    return fail(res.status === 429 ? 429 : 502, res.status === 429 ? "rate_limited" : "upstream_error", "The voice service didn't answer. Try again.");
  }
  const audio = await res.arrayBuffer();
  await admin.rpc("track_usage", { ws, p_calls: 0, p_in: 0, p_out: 0, p_tts: text.length });
  return new Response(audio, { status: 200, headers: { ...CORS, "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=3600" } });
});
