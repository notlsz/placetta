// Odelia reads the web (Dec 23, the founder: "better, faster, more accurate. Capable of visiting real websites any
// website"). Any public page, in any language, for the chat and for her work in the background:
//   read     up to ten pages at once: each page's own lines about what was asked, with their headings
//   follow   from a site's page to the pages on it about the question, a dozen in one go, and the best lines of all
//   check    is this sentence on that page: read now, compared by code, with a link that opens the page at the sentence
//   use      a page in her own real browser, for what has to be clicked through (worker/filer/src/web.ts), watched live
//   take, back  the person takes that page in the app, and gives it back
//   warm     the chat was opened: wake her browser now, so it is up by the time a page needs it
// POST {action, workspace_id, ...} (logic.ts asked). No model is called and nothing of the workspace's is sent to a site.
// A member of a workspace that pays, or Odelia's own server (agent-run, the monitor key). Kept to CALLS an hour.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { accessRpc, WORKS } from "../_shared/access.ts";
import { unpaid } from "../_shared/paid.ts";
import { asked, handle, type Deps, type Rendered } from "./logic.ts";
import { serverNet } from "./net.ts";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const fail = (status: number, code: string, message: string, message_zh?: string) => json(status, { error: { code, message, ...(message_zh ? { message_zh } : {}) } });
const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const CALLS = Math.max(1, Number(env("BROWSE_PER_HOUR") ?? "300") || 300);

/** Her browser's address (FILER_URL, the portal worker) and the secret it answers to, when both are set. */
function worker(): { url: string; secret: string } | null {
  const secret = (env("FILER_SECRET") ?? "").trim();
  let u: URL; try { u = new URL((env("FILER_URL") ?? "").trim()); } catch { return null; }
  return secret.length >= 32 && u.protocol === "https:" ? { url: `${u.origin}${u.pathname.replace(/\/+$/, "").replace(/\/wake$/, "")}/browse`, secret } : null;
}
function browser(): Deps["browser"] {
  const w = worker();
  if (!w) return null;
  const ask = async (body: unknown, ms: number) => {
    const res = await fetch(w.url, { method: "POST", redirect: "error", headers: { "Content-Type": "application/json", "x-filer-secret": w.secret }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
    return { ok: res.ok, body: await res.json().catch(() => ({})) as Record<string, unknown> };
  };
  // a worker that doesn't know this door yet, or is being replaced, answers with no words of its own: said, never passed on
  // as an empty page
  const answered = (r: { ok: boolean; body: Record<string, unknown> }) => r.ok || r.body.error ? r.body : { error: "Her browser can't open pages right now. Read the page with read_web, or offer the person their own Chrome (Odelia in Chrome)." };
  return {
    async read(urls, lang, ms) { const r = await ask({ do: "read", urls, lang }, ms); return r.ok && Array.isArray(r.body.pages) ? r.body.pages as Rendered[] : null; },
    async use(q, ws) {
      try { const r = await ask({ do: "use", ws, session: q.session, url: q.url, steps: q.steps, find: q.find, lang: q.lang, yes: q.yes }, 110_000); return answered(r); }
      catch { return { error: "Her browser is starting. It takes about a minute the first time: try once more, or read the page with read_web meanwhile.", starting: true }; }
    },
    // any request wakes a sleeping worker; nobody waits for the answer
    wake() { const p = fetch(new URL("/healthz", w.url), { signal: AbortSignal.timeout(70_000) }).then((r) => r.body?.cancel(), () => undefined); (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(p); },
    async close(session, ws) { await ask({ do: "close", ws, session }, 10_000); },
    async hands(q, ws) { try { return answered(await ask({ do: q.action, ws, session: q.session, ...(q.agreed ? { agreed: true } : {}) }, 15_000)); } catch { return { error: "Her browser didn't answer. Try again." }; } },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return fail(405, "bad_request", "Use POST.");
  if (Number(req.headers.get("content-length") ?? 0) > 60_000) return fail(413, "too_large", "That's too much at once.");
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return fail(400, "bad_request", "Send JSON."); }
  const ws = String(body?.workspace_id ?? "");
  const key = req.headers.get("x-monitor-key");
  if (key) {
    const { data } = await admin.rpc("monitor_key_ok", { p_key: key });
    if (data !== true) return fail(401, "unauthorized", "Bad key.");
  } else {
    const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: auth } = await admin.auth.getUser(jwt);
    if (!auth?.user) return fail(401, "unauthorized", "Sign in again.", "请重新登录。");
    const [{ data: access }, no] = await Promise.all([accessRpc(admin, ws, auth.user.id, jwt), unpaid(admin, ws)]);
    if (!WORKS.has(String(access))) return fail(403, "forbidden", "This isn't your workspace.", "这不是您的工作区。");
    if (no) return fail(no.status, no.code, no.message);
  }
  if (!/^[0-9a-f-]{36}$/i.test(ws)) return fail(400, "bad_request", "Which workspace?");
  const { data: may, error } = await admin.rpc("rate_hit", { p_key: `browse:${ws}`, p_limit: CALLS, p_window_seconds: 3600 });
  if (error) { console.error("browse rate", error.code ?? ""); return fail(503, "unavailable", "Try again in a moment."); }
  if (may !== true) return fail(429, "rate_limited", "Odelia has read a lot of pages this hour. She can read more soon.", "Odelia 这一小时已阅读很多网页，请稍后再试。");
  const q = asked(body);
  if (!q) return fail(400, "bad_request", "Say what to read.");
  // her page changes hands only when a person asks in the app, never for her own server
  if (key && (q.action === "take" || q.action === "back")) return fail(403, "forbidden", "Only a person takes the page.");
  try { return json(200, await handle(q, { net: serverNet(), browser: browser() }, ws)); }
  catch (e) { console.error("browse", e instanceof Error ? e.message.slice(0, 200) : "error"); return fail(500, "internal", "Something went wrong. Try again."); }
});
