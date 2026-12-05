// study_tutorial (src/live.ts): a tutorial video the person sent, watched by Gemini, the model Placetta may use that reads
// video (YouTube links must be public: "You can only upload public videos (not private or unlisted videos)"). The founder, 2026-12-05: "make it super easy for the user to record their screen or send a tutorial and odelia
// learns on the spot ... Odelia can learn from youtube videos". Gemini reads a public YouTube link itself (the API's own
// video understanding: a file_data part whose uri is the link) and a video sent to it (inline up to 18 MB, larger ones
// through its File API, deleted again once watched).
//
// Only with the paid key (GEMINI_PAID=1), the same rule as every other Gemini call (llm.ts vendorOk): Google's free tier
// may use what it is sent to improve its products, and a screen recording can show a customer's own data. Without it
// the answer is "not available", and Odelia asks for the guide's link, screenshots or a run in teach mode instead.
// Pure apart from the fetch it is given, so video_test.ts runs it against a fake Gemini.

/** The model Google's video understanding page uses and recommends for new projects (ai.google.dev, read 2026-12-05:
 *  the 2.5 models stay "only for users who used them recently"). Priced in ai_cost.ts. */
export const VIDEO_MODEL = "gemini-3.8-flash";
const API = "https://generativelanguage.googleapis.com";
/** Inline video is for "shorter videos under 20MB total request size" (the same page), and base64 makes bytes a third
 *  larger: up to 12 MB a video goes inline, above it through the File API. */
export const INLINE_MAX = 12 * 1024 * 1024;
/** What one watch may send: a screen recording of a filing runs a few minutes; 200 MB is far past that. */
export const VIDEO_MAX = 200 * 1024 * 1024;

export type Watched = { available: boolean; text?: string; why?: string; usage?: { input_tokens: number; output_tokens: number } };
type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

/** The instruction the model watches with: the steps, in order, as a person would follow them, and nothing it can't
 *  see. Fees, forms and rules it shows are marked as what the video says, never as fact. */
export const WATCH_PROMPT = (focus: string) =>
  `You are watching a tutorial someone sent to show an assistant how a task is done. Write what the video shows, as numbered steps a person could follow: each page or screen, what is clicked or chosen (by its label as shown), what is typed into each field (by the field's label; describe the kind of value, never copy a personal number, password or account number), which documents are uploaded, and what the page says at the end. Then, under "Facts the video states", list each fee, deadline, form name or rule the video says, each as "The video says: ...". Say where the video is unclear or skips a step. Do not add anything the video doesn't show. Focus: ${focus.slice(0, 300)}`;

function b64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

const textOf = (out: unknown) => {
  const parts = ((out as { candidates?: { content?: { parts?: { text?: string }[] } }[] })?.candidates?.[0]?.content?.parts) ?? [];
  return parts.map((p) => p.text ?? "").join("").trim();
};
const usageOf = (out: unknown) => {
  const u = (out as { usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number } })?.usageMetadata;
  return { input_tokens: u?.promptTokenCount ?? 0, output_tokens: (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0) };
};

/** Watch a video: a YouTube link, or a file's bytes. env reads the function's secrets. */
export async function watchVideo(o: { url?: string; bytes?: Uint8Array; mime?: string; focus: string }, env: (k: string) => string | undefined, f: Fetch = fetch): Promise<Watched> {
  const key = env("GEMINI_API_KEY");
  if (!key || env("GEMINI_PAID") !== "1") return { available: false, why: "Watching videos needs Placetta's paid Gemini key, which isn't set." };
  if (!o.url && !o.bytes) return { available: false, why: "No video was given." };
  if (o.bytes && o.bytes.length > VIDEO_MAX) return { available: false, why: "The video is over 200 MB. Send a shorter recording, or the steps as screenshots." };
  const headers = { "Content-Type": "application/json", "x-goog-api-key": key };
  let part: Record<string, unknown>, uploaded: string | undefined;
  try {
    if (o.url) part = { file_data: { file_uri: o.url } };
    else if (o.bytes!.length <= INLINE_MAX) part = { inline_data: { mime_type: o.mime || "video/mp4", data: b64(o.bytes!) } };
    else {
      // the File API: start a resumable upload, send the bytes, wait until the file is ACTIVE (Gemini processes video first)
      const start = await f(`${API}/upload/v1beta/files`, { method: "POST", headers: { ...headers, "X-Goog-Upload-Protocol": "resumable", "X-Goog-Upload-Command": "start",
        "X-Goog-Upload-Header-Content-Length": String(o.bytes!.length), "X-Goog-Upload-Header-Content-Type": o.mime || "video/mp4" }, body: JSON.stringify({ file: { display_name: "tutorial" } }) });
      const at = start.headers.get("x-goog-upload-url");
      if (!start.ok || !at) return { available: false, why: `Gemini didn't take the video (${start.status}).` };
      const sent = await f(at, { method: "POST", headers: { "X-Goog-Upload-Command": "upload, finalize", "X-Goog-Upload-Offset": "0", "Content-Length": String(o.bytes!.length) }, body: o.bytes as BodyInit });
      const file = (await sent.json().catch(() => ({}))) as { file?: { name?: string; uri?: string; state?: string } };
      if (!sent.ok || !file.file?.uri || !file.file.name) return { available: false, why: `Gemini didn't take the video (${sent.status}).` };
      uploaded = file.file.name;
      let state = file.file.state;
      for (let i = 0; state === "PROCESSING" && i < 40; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        const g = await f(`${API}/v1beta/${uploaded}`, { headers });
        state = ((await g.json().catch(() => ({}))) as { state?: string }).state;
      }
      if (state !== "ACTIVE") return { available: false, why: "Gemini couldn't read the video in time. Try a shorter recording." };
      part = { file_data: { mime_type: o.mime || "video/mp4", file_uri: file.file.uri } };
    }
    const res = await f(`${API}/v1beta/models/${VIDEO_MODEL}:generateContent`, { method: "POST", headers,
      body: JSON.stringify({ contents: [{ role: "user", parts: [part, { text: WATCH_PROMPT(o.focus) }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 6000 } }) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = String((out as { error?: { message?: string } })?.error?.message ?? "");
      return { available: false, why: /private|not.*(found|accessible)|unavailable/i.test(msg) ? "That video isn't public, so it can't be watched. Send a public link, or upload the video." : `Gemini couldn't watch it (${res.status}).` };
    }
    const text = textOf(out);
    return text ? { available: true, text, usage: usageOf(out) } : { available: false, why: "The video came back with nothing to read.", usage: usageOf(out) };
  } finally {
    if (uploaded) await f(`${API}/v1beta/${uploaded}`, { method: "DELETE", headers }).catch(() => undefined);
  }
}
