import { assert, assertEquals } from "jsr:@std/assert@1";
import { INLINE_MAX, VIDEO_MODEL, watchVideo } from "./video.ts";

type Call = { url: string; init?: RequestInit };
const env = (o: Record<string, string>) => (k: string) => o[k];
const PAID = env({ GEMINI_API_KEY: "k", GEMINI_PAID: "1" });
const ok = (body: unknown, headers: Record<string, string> = {}) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json", ...headers } });
const ANSWER = { candidates: [{ content: { parts: [{ text: "1. Open the CDTFA site.\n2. Choose Register." }] } }], usageMetadata: { promptTokenCount: 1200, candidatesTokenCount: 80 } };

Deno.test("no paid Gemini key: nothing is sent anywhere, and it says why", async () => {
  const calls: Call[] = [];
  for (const e of [env({}), env({ GEMINI_API_KEY: "k" }), env({ GEMINI_API_KEY: "k", GEMINI_PAID: "0" })]) {
    const r = await watchVideo({ url: "https://www.youtube.com/watch?v=abcdefgh", focus: "steps" }, e, async (url, init) => { calls.push({ url, init }); return ok({}); });
    assertEquals(r.available, false);
    assert(/paid Gemini key/.test(r.why ?? ""));
  }
  assertEquals(calls.length, 0);
});

Deno.test("a YouTube link is watched by Gemini itself, with the steps prompt, and its use is counted", async () => {
  const calls: Call[] = [];
  const r = await watchVideo({ url: "https://youtu.be/abcdefgh", focus: "the seller's permit" }, PAID, async (url, init) => { calls.push({ url, init }); return ok(ANSWER); });
  assertEquals(r.available, true);
  assert(r.text?.startsWith("1. Open the CDTFA site."));
  assertEquals(r.usage, { input_tokens: 1200, output_tokens: 80 });
  assertEquals(calls.length, 1);
  assert(calls[0].url.endsWith(`/models/${VIDEO_MODEL}:generateContent`));
  const body = JSON.parse(String(calls[0].init?.body));
  assertEquals(body.contents[0].parts[0].file_data.file_uri, "https://youtu.be/abcdefgh");
  assert(/numbered steps/.test(body.contents[0].parts[1].text) && /the seller's permit/.test(body.contents[0].parts[1].text));
  assertEquals((calls[0].init?.headers as Record<string, string>)["x-goog-api-key"], "k");
});

Deno.test("a short recording goes inline; a long one through the File API, which is deleted afterwards", async () => {
  const small = new Uint8Array(1000).fill(7);
  let calls: Call[] = [];
  let r = await watchVideo({ bytes: small, mime: "video/webm", focus: "x" }, PAID, async (url, init) => { calls.push({ url, init }); return ok(ANSWER); });
  assertEquals(r.available, true);
  assertEquals(JSON.parse(String(calls[0].init?.body)).contents[0].parts[0].inline_data.mime_type, "video/webm");

  calls = [];
  const big = new Uint8Array(INLINE_MAX + 1);
  r = await watchVideo({ bytes: big, mime: "video/mp4", focus: "x" }, PAID, async (url, init) => {
    calls.push({ url, init });
    if (url.includes("/upload/v1beta/files")) return ok({}, { "x-goog-upload-url": "https://upload.example/session" });
    if (url === "https://upload.example/session") return ok({ file: { name: "files/abc", uri: "https://generativelanguage.googleapis.com/v1beta/files/abc", state: "ACTIVE" } });
    if (init?.method === "DELETE") return ok({});
    return ok(ANSWER);
  });
  assertEquals(r.available, true);
  const gen = calls.find((c) => c.url.includes(":generateContent"))!;
  assertEquals(JSON.parse(String(gen.init?.body)).contents[0].parts[0].file_data.file_uri, "https://generativelanguage.googleapis.com/v1beta/files/abc");
  assert(calls.some((c) => c.init?.method === "DELETE" && c.url.endsWith("/v1beta/files/abc")), "the uploaded video is deleted once watched");
});

Deno.test("a private or missing video, an over-size file and an empty answer each say why, never a guess", async () => {
  let r = await watchVideo({ url: "https://youtu.be/abcdefgh", focus: "x" }, PAID, async () => new Response(JSON.stringify({ error: { message: "Video is private" } }), { status: 400 }));
  assertEquals(r.available, false); assert(/isn't public/.test(r.why ?? ""));
  r = await watchVideo({ bytes: new Uint8Array(201 * 1024 * 1024), focus: "x" }, PAID, async () => ok(ANSWER));
  assertEquals(r.available, false); assert(/over 200 MB/.test(r.why ?? ""));
  r = await watchVideo({ url: "https://youtu.be/abcdefgh", focus: "x" }, PAID, async () => ok({ candidates: [] }));
  assertEquals(r.available, false); assert(/nothing to read/.test(r.why ?? ""));
});
