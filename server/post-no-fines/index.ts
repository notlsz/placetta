// Post No Fines on Supabase: core.ts with the real Stripe and email behind it. Run table.sql once, then deploy index.ts, core.ts, rules.js and lock.js (both from site/), JWT checking off.
import { type Deps, type Mail, serve } from "./core.ts";
const env = (k: string) => Deno.env.get(k) || undefined;
const PAGE = env("PNF_PAGE") ?? "https://www.placetta.com/postnofines/", DATA = env("PNF_DATA") ?? "https://post-no-fines.placetta.pages.dev/data.json", REPLY = "support@placetta.com", FILES = new URL("./", DATA).href;

async function stripe(method: "GET" | "POST", path: string, p?: Record<string, string>) {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { method, signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${env("STRIPE_SECRET_KEY") ?? ""}`, "Stripe-Version": "2025-09-30.clover", ...(p ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) }, ...(p ? { body: new URLSearchParams(p) } : {}) });
  const d = await r.json(); if (!r.ok) throw new Error(d?.error?.message ?? `Stripe ${r.status}`); return d;
}
async function rest(method: string, path: string, body?: unknown, prefer = "return=representation") {
  const key = env("SUPABASE_SERVICE_ROLE_KEY") ?? "", r = await fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, { method, signal: AbortSignal.timeout(15000), headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: prefer }, ...(body ? { body: JSON.stringify(body) } : {}) }), t = await r.text();
  if (!r.ok) throw new Error(`db ${r.status} ${t.slice(0, 160)}`); return t ? JSON.parse(t) : [];
}
const via = () => { const has: Record<string, string | undefined> = { resend: env("RESEND_API_KEY"), postmark: env("POSTMARK_SERVER_TOKEN") }, want = (env("EMAIL_PROVIDER") ?? "").trim().toLowerCase(); return want ? (has[want] ? want : null) : has.resend ? "resend" : has.postmark ? "postmark" : null; };
const send = async (url: string, headers: Record<string, string>, body: unknown) => (await fetch(url, { method: "POST", signal: AbortSignal.timeout(20000), headers: { "Content-Type": "application/json", Accept: "application/json", ...headers }, body: JSON.stringify(body) })).ok;
const from = () => { const m = env("MAIL_FROM") ?? ""; return `Post No Fines <${/<([^<>\s]+)>/.exec(m)?.[1] ?? m}>`; };
let held: { at: number; d: unknown } | null = null;
const deps: Deps = {
  now: () => Date.now(), page: PAGE, files: FILES, ready: () => !!env("STRIPE_SECRET_KEY"), mailReady: () => !!(via() && env("MAIL_FROM")),
  stripe: { get: (path) => stripe("GET", path), post: (path, p) => stripe("POST", path, p) },
  data: async () => { if (!held || Date.now() - held.at > 6e5) { const r = await fetch(DATA, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(`data ${r.status}`); held = { at: Date.now(), d: await r.json() }; } return held.d; },
  mail: (m: Mail) => via() === "postmark"
    ? send("https://api.postmarkapp.com/email", { "X-Postmark-Server-Token": env("POSTMARK_SERVER_TOKEN")! }, { From: from(), To: m.to, ReplyTo: REPLY, Subject: m.subject, TextBody: m.text, HtmlBody: m.html, MessageStream: "outbound" })
    : send("https://api.resend.com/emails", { Authorization: `Bearer ${env("RESEND_API_KEY")}` }, { from: from(), to: [m.to], reply_to: REPLY, subject: m.subject, text: m.text, html: m.html }),
  db: {                                                                    // two small tables (table.sql) that only this function can open
    crew: async (code) => (await rest("GET", `pnf_crews?code=eq.${code}&select=code,shop,l,city,a,paid,made`))[0] ?? null,
    open: async (row) => { await rest("POST", "pnf_crews?on_conflict=code", row, "resolution=merge-duplicates,return=minimal"); },
    people: (code) => rest("GET", `pnf_people?code=eq.${code}&select=id,n,who,lang,how,at,what,contact,gone&order=n.asc&limit=1000`),
    add: (rows) => rest("POST", "pnf_people", rows),
    clear: async (before) => { await rest("DELETE", `pnf_crews?paid=is.null&made=lt.${before}`, undefined, "return=minimal"); },
    flood: async (after) => (await rest("GET", `pnf_crews?made=gt.${after}&paid=is.null&select=code&limit=1&offset=1500`)).length > 0 || (await rest("GET", `pnf_people?made=gt.${after}&select=id&limit=1&offset=20000`)).length > 0,
    change: async (code, id, patch) => (await rest("PATCH", `pnf_people?code=eq.${code}&id=eq.${id}`, patch))[0] ?? null,
  },
  // deno-lint-ignore no-explicit-any
  later: (p) => { const w = (globalThis as any).EdgeRuntime?.waitUntil; const q = p.catch((e) => console.error("later", String(e).slice(0, 200))); w ? w.call((globalThis as any).EdgeRuntime, q) : void q; },
};
Deno.serve((req) => serve(req, deps).catch((e) => { console.error("post-no-fines:", String(e).slice(0, 300)); return new Response(JSON.stringify({ error: "ours" }), { status: 500, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } }); }));
