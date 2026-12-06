// Reads an agent reply aloud with an Azure neural voice (free tier: 500,000 characters a month).
// Members only, short texts only, and a daily per-workspace character cap so the free tier lasts.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { accessRpc, WORKS } from "../_shared/access.ts";
import { zdrAllows } from "../_shared/zdr.ts";
import { callModel } from "../_shared/llm.ts";
import { dictLang, isWav16k, polishDictation, whisperLanguage, whisperPrompt, WISPR_URL, wisprBody, wordsOf, type DictLang } from "../_shared/dictation.ts";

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
   words, before, audio), is heard by Wispr Flow's own API when Placetta has access (WISPR_API_KEY; it takes 16 kHz WAV
   and formats as it hears), else by Whisper large v3 turbo on Groq, about $0.04 an hour of audio (billed at least 10
   seconds a clip): a minute costs $0.0007. Then a small, fast model edits it into what they meant to write (Whisper
   only; Wispr's text is already edited). lang: auto (Whisper detects; mixed Chinese and English), en, zh, or yue
   (Cantonese). words: the business's own names and terms. Members only, two minutes and 4 MB a clip at most, and the
   same daily voice budget as reading aloud (agent_usage.tts_chars), a clip counting as 250 characters: about 80 clips a
   day on their own, so one runaway browser can't run up a bill. */
const STT_MODEL = Deno.env.get("STT_MODEL") ?? "whisper-large-v3-turbo";
const STT_CLIP_CHARS = 250;
const POLISH_CHARS = 100;
const STT_MAX_BYTES = 4 * 1024 * 1024;
const env = (k: string) => Deno.env.get(k);
const wisprOn = () => !!env("WISPR_API_KEY") && zdrAllows(env, "wispr");
const groqOn = () => !!env("GROQ_API_KEY") && zdrAllows(env, "groq", STT_MODEL);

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
  return null;
}
async function budgetLeft(ws: string, need: number): Promise<boolean> {
  const today = new Date().toISOString().slice(0, 10);
  const { data: usage } = await admin.from("agent_usage").select("tts_chars").eq("workspace_id", ws).eq("day", today).maybeSingle();
  return (usage?.tts_chars ?? 0) + need <= DAILY_CHARS;
}

/** The small model that edits a dictation: Claude's fast model (the extract role), short and cheap. */
async function edit(ws: string, heard: string, lang: DictLang, words: string[], before: string): Promise<string | null> {
  const model = env("AGENT_MODEL_FAST") ?? "claude-haiku-5-5";
  const out = await polishDictation(async (payload) => {
    const r = await callModel(env, { payload: { model, ...payload }, role: "extract", research: false, beta: null }, model, null, fetch);
    return { ok: r.ok, data: r.data };
  }, heard, lang, words, before);
  if (!out) return null;
  await admin.rpc("track_usage", { ws, p_calls: 1, p_in: out.tokensIn, p_out: out.tokensOut, p_tts: POLISH_CHARS });
  return out.text;
}

async function transcribe(req: Request): Promise<Response> {
  if (!wisprOn() && !groqOn()) {
    console.error("not configured: set GROQ_API_KEY (or WISPR_API_KEY) in the Edge Function secrets, and list it on AI_ZDR_PROVIDERS if zero retention is required");
    return fail(503, "not_configured", "Voice notes aren't set up on the server yet.");
  }
  if (Number(req.headers.get("content-length") ?? "0") > STT_MAX_BYTES + 65536) return fail(413, "too_large", "That clip is too long. Keep it under two minutes.");
  let form: FormData;
  try { form = await req.formData(); } catch { return fail(400, "bad_request", "Send the clip as multipart form data."); }
  const ws = String(form.get("workspace_id") ?? "");
  const lang = dictLang(form.get("lang"));
  const words = wordsOf(form.get("words"));
  const before = String(form.get("before") ?? "").slice(-1000);
  const audio = form.get("audio");
  if (!(audio instanceof File) || !audio.size) return fail(400, "bad_request", "No audio.");
  if (audio.size > STT_MAX_BYTES) return fail(413, "too_large", "That clip is too long. Keep it under two minutes.");
  if (!/^audio\/(webm|mp4|ogg|mpeg|wav|x-wav|x-m4a|m4a)/.test(audio.type || "audio/webm")) return fail(415, "bad_request", "That isn't an audio clip.");
  const no = await member(req, ws);
  if (no) return no;
  if (!(await budgetLeft(ws, STT_CLIP_CHARS + POLISH_CHARS))) return fail(429, "rate_limited", "Today's voice limit is reached.");
  const bytes = new Uint8Array(await audio.arrayBuffer());

  // Wispr Flow first, for a 16 kHz WAV clip in a language it takes (the client sends WAV when voice_config says so)
  if (wisprOn() && lang !== "yue" && isWav16k(bytes)) {
    let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const res = await fetch(WISPR_URL, { method: "POST", headers: { Authorization: `Bearer ${env("WISPR_API_KEY")}`, "Content-Type": "application/json" }, body: JSON.stringify(wisprBody(btoa(bin), lang, words, before)), signal: AbortSignal.timeout(30000) }).catch(() => null);
    if (res?.ok) {
      const j = await res.json().catch(() => ({})) as { text?: string; detected_language?: string };
      const text = String(j.text ?? "").trim().slice(0, 4000);
      await admin.rpc("track_usage", { ws, p_calls: 0, p_in: 0, p_out: 0, p_tts: STT_CLIP_CHARS });
      return new Response(JSON.stringify({ text, raw: text, by: "wispr", language: j.detected_language ?? null }), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
    }
    console.error("wispr stt", res?.status ?? "no answer", res ? (await res.text()).slice(0, 200) : "");
    if (!groqOn()) return fail(502, "upstream_error", "The voice service didn't answer. Try again.");
  }

  const up = new FormData();
  up.set("model", STT_MODEL); up.set("response_format", "json"); up.set("temperature", "0");
  const language = whisperLanguage(lang);
  if (language) up.set("language", language);
  // the business's own words first, then the field's: names and permits spelled as the business spells them
  up.set("prompt", whisperPrompt(lang, words));
  up.set("file", new File([bytes], audio.name || "clip.webm", { type: audio.type || "audio/webm" }));
  const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${env("GROQ_API_KEY")}` }, body: up });
  if (!res.ok) {
    console.error("groq stt", res.status, (await res.text()).slice(0, 200));
    return fail(res.status === 429 ? 429 : 502, res.status === 429 ? "rate_limited" : "upstream_error", "The voice service didn't answer. Try again.");
  }
  const j = await res.json().catch(() => ({})) as { text?: string };
  const raw = String(j.text ?? "").trim().slice(0, 4000);
  await admin.rpc("track_usage", { ws, p_calls: 0, p_in: 0, p_out: 0, p_tts: STT_CLIP_CHARS });
  const text = raw ? await edit(ws, raw, lang, words, before).catch(() => null) : null;
  return new Response(JSON.stringify({ text: text ?? raw, raw, by: "whisper", edited: !!text }), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
}

/** A browser's own speech recognition heard it: the same edit, on the words alone (action: polish). */
async function polish(req: Request, body: Record<string, unknown>): Promise<Response> {
  const ws = String(body.workspace_id ?? "");
  const heard = String(body.text ?? "").replace(/[\u0000-\u0008\u000B-\u001F]/g, " ").trim().slice(0, 4000);
  if (!heard) return fail(400, "bad_request", "Nothing to edit.");
  const no = await member(req, ws);
  if (no) return no;
  if (!(await budgetLeft(ws, POLISH_CHARS))) return fail(429, "rate_limited", "Today's voice limit is reached.");
  const text = await edit(ws, heard, dictLang(body.lang), wordsOf(body.words), String(body.before ?? "")).catch(() => null);
  return new Response(JSON.stringify({ text: text ?? heard, edited: !!text }), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return fail(405, "bad_request", "Use POST.");
  if (/^multipart\/form-data/i.test(req.headers.get("content-type") ?? "")) return transcribe(req);
  // the edit for a browser's own speech recognition, and which ear the server has (Wispr Flow takes WAV)
  const peek = await req.clone().json().catch(() => null) as Record<string, unknown> | null;
  if (peek?.action === "polish") return polish(req, peek);
  if (peek?.action === "voice_config") return new Response(JSON.stringify({ stt: wisprOn() ? "wispr" : groqOn() ? "whisper" : "none" }), { status: 200, headers: { ...CORS, "Content-Type": "application/json" } });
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
