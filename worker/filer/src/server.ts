// The worker's small web server (Render runs it as a web service so it has a health check and a public address):
//
//   GET  /healthz          is the worker up, are its keys set, did its last heartbeat and nightly check go through
//                          (no secret, no customer data: only yes/no, counts and times); 503 while a key is missing
//   GET  /live/<token>...  the live browser for a hand-back (live.ts); 404 for anything else under /live
//   GET  /live.js          the live view's script
//   GET  /.well-known/http-message-signatures-directory   the public half of the key her requests are signed with
//   POST /wake             the server's wake ping (wake.ts): FILER_SECRET in x-filer-secret, rate-limited; the worker
//                          looks for queued filings now
//   POST /browse           her own browser on any public website, for the chat (web.ts): the same secret, from the
//                          browse function only
//
// Everything else is 404. Nothing here reads or writes a filing.
import { createServer, type Server } from "node:http";
import type { EnvCheck } from "./env.ts";
import { LIVE_JS, type LiveViews } from "./live.ts";
import { DIRECTORY, type Signer } from "./signed.ts";
import { secretOk, Window, type Waker } from "./wake.ts";
import type { Web } from "./web.ts";

export type Health = {
  env: EnvCheck; started: string; version: string; /** the commit it was built from, on Render */ commit?: string | null; playbooks: number; probes: number;
  lastHeartbeat: string | null; lastHeartbeatError: string | null; lastClaim: string | null; lastProbe: string | null; probeDrift: number | null;
  running: number;
};

/** What /healthz says: never a key, a customer or a filing. */
export function healthBody(h: Health, live: LiveViews) {
  return {
    ok: h.env.ok, worker: h.env.ok ? "running" : "missing_keys",
    missing: h.env.missing.map((m) => ({ key: m.key, where: m.where })), warnings: h.env.warnings,
    models_ready: h.env.models.length, browser: h.env.browser, remote_browser: h.env.remote, wake_on_demand: h.env.wake,
    live_view: live.on || h.env.remote || h.env.browser === "browserbase", version: h.version, commit: h.commit ?? null, started: h.started,
    playbooks: h.playbooks, public_pages_checked_nightly: h.probes,
    heartbeat: h.lastHeartbeat, heartbeat_error: h.lastHeartbeatError, last_claim: h.lastClaim, nightly_check: h.lastProbe, nightly_drift: h.probeDrift,
    running: h.running, live_views_open: live.open_count,
  };
}

/** Her browser for the chat: how to reach it (null until the worker is ready) and the secret the browse function sends. */
export type Browse = { web: () => Web | null; secret: string };

export function startServer(port: number, h: () => Health, live: LiveViews, waker?: Waker, signer?: Signer | null, browse?: Browse): Server {
  const wrong = new Window(20, 60_000);
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://worker");
    const send = (status: number, type: string, body: string | Uint8Array, headers: Record<string, string> = {}) => {
      res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options": "nosniff", ...headers });
      res.end(body);
    };
    try {
      if (req.method === "GET" && (url.pathname === "/healthz" || url.pathname === "/")) {
        const b = healthBody(h(), live);
        return send(b.ok ? 200 : 503, "application/json", JSON.stringify(b, null, 2), { "Cache-Control": "no-store" });
      }
      if (req.method === "GET" && url.pathname === "/live.js") return send(200, "text/javascript; charset=utf-8", LIVE_JS, { "Cache-Control": "no-store" });
      if (signer && req.method === "GET" && url.pathname === DIRECTORY) { const d = signer.directory(); return send(200, d.headers["Content-Type"], d.body, d.headers); }
      if (url.pathname === "/wake") {
        // the body is never read: the secret is the header, the request itself is the wake
        req.resume();
        const header = req.headers["x-filer-secret"];
        const r = waker ? waker.handle(req.method ?? "GET", Array.isArray(header) ? header[0] : header) : { status: 503, body: { error: "not_configured" } as Record<string, unknown>, headers: undefined };
        return send(r.status, "application/json", JSON.stringify(r.body), { "Cache-Control": "no-store", ...(r.headers ?? {}) });
      }
      if (url.pathname === "/browse") {
        const said = (status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) => send(status, "application/json", JSON.stringify(body), { "Cache-Control": "no-store", ...headers });
        if (req.method !== "POST") { req.resume(); return said(405, { error: "method" }, { Allow: "POST" }); }
        const got = req.headers["x-filer-secret"];
        if (!browse || browse.secret.length < 32) { req.resume(); return said(503, { error: "not_configured" }); }
        if (!secretOk(browse.secret, Array.isArray(got) ? got[0] : got)) { req.resume(); return wrong.take() ? said(401, { error: "unauthorized" }) : said(429, { error: "rate_limited" }, { "Retry-After": String(wrong.retryAfter()) }); }
        const web = browse.web();
        if (!web) { req.resume(); return said(503, { error: "Her browser isn't ready. Try again in a minute.", starting: true }); }
        let body = "";
        for await (const chunk of req) { body += chunk; if (body.length > 60_000) return said(413, { error: "Too much at once." }); }
        let b: unknown; try { b = JSON.parse(body); } catch { return said(400, { error: "Send JSON." }); }
        const r = await web.handle((b ?? {}) as Record<string, unknown>);
        return said(r.status, r.body);
      }
      if (url.pathname.startsWith("/live/")) {
        let body = "";
        if (req.method === "POST") {
          for await (const chunk of req) { body += chunk; if (body.length > 4000) return send(413, "text/plain", "Too large."); }
        }
        const r = await live.handle(req.method ?? "GET", url.pathname, body);
        return send(r.status, r.type, r.body, r.headers);
      }
      send(404, "text/plain", "Not found.");
    } catch {
      send(500, "text/plain", "Something went wrong.");
    }
  });
  server.listen(port);
  return server;
}
