// What the browser walks share (scripts/signin-walk.mjs, scripts/pay-walk.mjs): Supabase's own auth server, the local stack
// (scripts/e2e/signin.ts: every migration, the functions), a build of the app made for it, and the website and the app on
// one address, as they are live. Needs deno, openssl and Postgres 15 or later.
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

export const ROOT = resolve(new URL("../..", import.meta.url).pathname), API = "http://127.0.0.1:24321";
const GOTRUE = "v2.188.1", LIVE = "https://esquxzcfsylffuijvzec.supabase.co";

/** The auth server, from Supabase's image on ghcr.io, kept in node_modules/.cache; or the folder given. */
export async function authServer(given = "") {
  if (given) return given;
  const dir = join(ROOT, "node_modules/.cache/placetta-e2e", `gotrue-${GOTRUE}`);
  if (existsSync(join(dir, "bin/auth"))) return dir;
  const get = async (u, h) => { const r = await fetch(u, { headers: h }); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; };
  const { token } = await (await get("https://ghcr.io/token?scope=repository:supabase/gotrue:pull")).json();
  const H = { Authorization: `Bearer ${token}`, Accept: "application/vnd.oci.image.index.v1+json,application/vnd.oci.image.manifest.v1+json" }, B = "https://ghcr.io/v2/supabase/gotrue/";
  let m = await (await get(`${B}manifests/${GOTRUE}`, H)).json();
  if (m.manifests) m = await (await get(`${B}manifests/${m.manifests.find(x => x.platform.architecture === (process.arch === "arm64" ? "arm64" : "amd64")).digest}`, H)).json();
  mkdirSync(dir, { recursive: true });
  for (const l of m.layers) {
    const b = Buffer.from(await (await get(`${B}blobs/${l.digest}`, H)).arrayBuffer());
    try { execFileSync("tar", ["-xzf", "-", "-C", dir, "--strip-components=2", "usr/local/bin/auth"], { input: b, stdio: ["pipe", "ignore", "ignore"], maxBuffer: 1 << 28 }); } catch { /* not in this layer */ }
    try { execFileSync("tar", ["-xzf", "-", "-C", dir, "--strip-components=2", "usr/local/etc/auth/migrations"], { input: b, stdio: ["pipe", "ignore", "ignore"], maxBuffer: 1 << 28 }); } catch { /* not in this layer */ }
  }
  if (!existsSync(join(dir, "bin/auth"))) throw new Error("the auth server wasn't in its image");
  return dir;
}

/** The stack, running: its ports and keys, its database, and what Stripe's stand-in is told (mode "pay"). */
export async function startStack({ auth, work, mode = "" }) {
  const p = spawn("deno", ["run", "-A", "--no-check", "--no-lock", "--node-modules-dir=none", join(ROOT, "scripts/e2e/signin.ts"), auth, work, ...(mode ? [mode] : [])], { stdio: ["pipe", "pipe", "pipe"] });
  let log = ""; p.stderr.on("data", d => (log += d));
  const env = await new Promise((yes, no) => { let b = ""; p.stdout.on("data", d => { b += d; const m = /READY (\{.*\})/.exec(b); if (m) yes(JSON.parse(m[1])); }); p.on("exit", () => no(new Error("the stack didn't start:\n" + log.slice(-3000)))); });
  const at = `http://127.0.0.1:${env.control}`;
  return {
    env, log: () => log,
    db: async q => { const r = await (await fetch(`${at}/sql`, { method: "POST", body: q })).json(); if (r.error) throw new Error(r.error); return r; },
    ask: async (path, b) => (await fetch(at + path, b === undefined ? {} : { method: "POST", body: JSON.stringify(b) })).json(),
    stop: async () => { p.stdin.end(); await new Promise(r => { p.on("exit", r); setTimeout(() => { p.kill("SIGTERM"); r(); }, 9000); }); },
  };
}

/** The app built for the stack, into <out>. */
export function buildApp(out) {
  execFileSync("npx", ["vite", "build", "--outDir", out, "--emptyOutDir", "--logLevel", "error"], { cwd: ROOT, stdio: "inherit", env: { ...process.env, VITE_SUPABASE_URL: API, VITE_SUPABASE_KEY: "e2e-anon", VITE_TURNSTILE_SITE_KEY: "" } });
  return out;
}

const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".wasm": "application/wasm" };
/** The website and the app on one address, with the live project's address swapped for the stack's. */
export function serveBoth({ env, app, site = join(ROOT, "site") }) {
  const page = u => { const f = join(site, u); return existsSync(f + ".html") ? f + ".html" : existsSync(f) && statSync(f).isDirectory() ? join(f, "index.html") : f; };
  const s = createServer((q, r) => {
    let u = "/"; try { u = decodeURIComponent(q.url.split("?")[0]); } catch { /* not an address */ }
    let f = u.startsWith("/app") ? join(app, u.slice(4)) : page(u);
    if (u.startsWith("/app") && (!existsSync(f) || statSync(f).isDirectory())) f = /\.\w+$/.test(u) ? "" : join(app, "index.html");
    if (!f || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let b = readFileSync(f);
    if (/\.(js|html)$/.test(f)) b = Buffer.from(b.toString().replaceAll("e2e-anon", env.anon).replaceAll(LIVE, API));
    r.writeHead(200, { "content-type": TYPE[extname(f)] ?? "application/octet-stream" }); r.end(b);
  }).listen(env.app, "127.0.0.1");
  return { base: `http://127.0.0.1:${env.app}`, close: () => s.close() };
}
