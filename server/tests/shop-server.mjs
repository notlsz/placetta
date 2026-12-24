// The whole shop on this machine: the real pages, the real checkout code, a pretend Stripe and mailbox. PORT=8794 node server/tests/shop-server.mjs
import http from "node:http"; import { readFileSync, existsSync, statSync } from "node:fs"; import { extname, join, normalize } from "node:path";
import { serve } from "../post-no-fines/core.ts"; import { fakedb } from "./fakedb.mjs";
const ROOT = new URL("../../site/", import.meta.url).pathname, PORT = Number(process.env.PORT ?? 8794), PAGE = process.env.PNF_PAGE ?? `http://127.0.0.1:${PORT}/`;
const TYPE = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml" };
const S = new Map(), P = new Map(), mail = []; let shift = 0;
const full = (s) => ({ ...s, payment_intent: s.payment_intent ? P.get(s.payment_intent) : null });
const d = { now: () => Date.now() + shift, page: PAGE, ready: () => true, mailReady: () => true, mail: async (m) => { mail.push(m); return true; }, data: async () => JSON.parse(readFileSync(join(ROOT, "data.json"))), later: (p) => void p, db: fakedb(),
  stripe: { post: async (path, p) => { if (path === "checkout/sessions") { const id = "cs_test_" + String(S.size + 1).padStart(12, "b"); S.set(id, { id, status: "open", payment_status: "unpaid", created: d.now() / 1000, metadata: Object.fromEntries(Object.entries(p).filter(([k]) => k.startsWith("metadata[")).map(([k, v]) => [k.slice(9, -1), v])), payment_intent: null, form: p }); return { url: "https://checkout.stripe.com/c/pay/" + id }; } const pi = P.get(path.split("/")[1]); for (const [k, v] of Object.entries(p)) pi.metadata[k.slice(9, -1)] = v; return pi; },
    get: async (path) => { const [p, q] = path.split("?"), m = /sessions\/(.+)$/.exec(p); if (m) { if (!S.has(m[1])) throw new Error("No such checkout.session"); return full(S.get(m[1])); } const e = new URLSearchParams(q).get("customer_details[email]"); return { data: [...S.values()].filter((s) => s.status === "complete" && (!e || s.customer_details.email === e)).map(full), has_more: false }; } } };
http.createServer(async (q, r) => {
  const u = new URL(q.url, PAGE), body = await new Promise((k) => { const c = []; q.on("data", (x) => c.push(x)); q.on("end", () => k(Buffer.concat(c))); });
  if (u.pathname.endsWith("/go")) { const x = await serve(new Request(u, { method: q.method, body: ["GET", "HEAD"].includes(q.method) ? undefined : body }), d).catch((e) => new Response(String(e), { status: 500 })); r.writeHead(x.status, Object.fromEntries(x.headers)); return r.end(Buffer.from(await x.arrayBuffer())); }
  if (u.pathname === "/_pay") { const s = S.get(u.searchParams.get("id")), pi = "pi_" + s.id; P.set(pi, { id: pi, metadata: {}, latest_charge: { refunded: false } }); Object.assign(s, { status: "complete", payment_status: "paid", payment_intent: pi, customer_details: { email: "owner@example.com" } }); r.end(JSON.stringify(s.form)); return; }
  if (u.pathname === "/_mail") return r.end(JSON.stringify(mail));
  let f = normalize(join(ROOT, decodeURIComponent(u.pathname))); if (!f.startsWith(ROOT)) f = ROOT; if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { r.writeHead(404); return r.end("no"); }
  r.writeHead(200, { "Content-Type": TYPE[extname(f)] ?? "application/octet-stream", "Content-Security-Policy": process.env.CSP ?? "" }); r.end(readFileSync(f));
}).listen(PORT, "127.0.0.1", () => console.log("ready"));
