// intent: placetta.com tells us when someone reads pricing, runs a calculator or starts a plan (site/landing.js,
// "Website intent"). Hot visitors (score 70 or more) alert the founder at once with a drafted first touch and a
// reply-by time 24 hours out; one alert per company, email or session a day. Rules and scoring: _shared/intent.ts.
//   INTENT_ALERT_TO   who gets the alerts (default jim.lau@placetta.com); MAIL_FROM and an email provider must be set
//   IPINFO_TOKEN      optional: names the company behind a visit (ipinfo.io); without it only known emails alert
//   INTENT_SLACK_WEBHOOK  optional: the same alert in a Slack channel
// Visitors who send Global Privacy Control or Do Not Track are never sent here (the page checks before it calls).
// A page that has just saved a request also calls with that row's id ({lead}): the team is emailed the request itself,
// once, with a drafted reply (2026-12-23). That is not a visit being followed: it is someone asking to be written to.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { alertFor, companyOf, freshLead, HOT, type Lead, leadAlert, leadId, parseBody, score } from "../_shared/intent.ts";
import { sendEmail, systemMailReady } from "../_shared/email.ts";

const env = (k: string) => Deno.env.get(k);
const CORS: Record<string, string> = { "Access-Control-Allow-Origin": "https://www.placetta.com", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin" };
const ok = (s = 204) => new Response(null, { status: s, headers: CORS });

Deno.serve(async (req) => {
  const o0 = req.headers.get("origin") ?? "";
  if (/^https:\/\/(www\.)?placetta\.com$/.test(o0)) CORS["Access-Control-Allow-Origin"] = o0;
  if (req.method === "OPTIONS") return ok();
  if (req.method !== "POST") return ok(405);
  const origin = req.headers.get("origin") ?? "";
  if (origin && !/^https:\/\/(www\.)?placetta\.com$/.test(origin)) return ok(403);
  if (origin) CORS["Access-Control-Allow-Origin"] = origin;
  const raw = await req.text();
  if (raw.length > 2000) return ok(413);
  let body: unknown; try { body = JSON.parse(raw); } catch { return ok(400); }
  const v = parseBody(body), lead = leadId(body);
  if (!v && !lead) return ok(400);
  const db = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const day = new Date(Date.now() - 864e5).toISOString();

  // a saved request: read the row, tell the team once. At most 60 a day, whatever is sent here
  if (lead) {
    const { data: r } = await db.from("plan_requests").select("client_id,created_at,source,page_lang,market,email,wechat,company,answers,utm,page_url,referrer").eq("client_id", lead).maybeSingle();
    if (r && freshLead(r, new Date())) {
      const { count: today } = await db.from("intent_alerts").select("key", { count: "exact", head: true }).like("key", "lead:%").gte("at", day);
      const { data: told } = await db.from("intent_alerts").select("at").eq("key", "lead:" + lead).maybeSingle();
      if (!told && (today ?? 0) < 60) {
        const a = leadAlert(r as Lead), at = new Date().toISOString();
        await db.from("intent_alerts").upsert([{ key: "lead:" + lead, at, score: 200, draft: a.draft }, ...(r.email ? [{ key: String(r.email).toLowerCase(), at, score: 200, draft: a.draft }] : [])]);
        if (systemMailReady(env)) await sendEmail(env, { from: env("MAIL_FROM")!, to: [env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: a.subject, text: a.text, ...(a.replyTo ? { replyTo: a.replyTo } : {}) });
        const hook = env("INTENT_SLACK_WEBHOOK");
        if (hook) { try { await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: a.subject + "\n" + a.text }) }); } catch { /* email still went */ } }
      }
    }
    if (v) await db.from("intent_signals").insert({ session: v.s, sig: v.sig, path: v.path, ref: v.ref || null, company: null, domain: null, country: null, email: v.email });
    return ok();
  }
  if (!v) return ok(400);
  const { count } = await db.from("intent_signals").select("id", { count: "exact", head: true }).eq("session", v.s).gte("at", day);
  if ((count ?? 0) >= 30) return ok(429);

  // the company behind the address, when a lookup is set up; the address itself is never stored
  let company: { name: string; domain: string } | null = null, country: string | null = null;
  const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const tok = env("IPINFO_TOKEN");
  if (ip && tok) {
    try {
      const r = await fetch(`https://ipinfo.io/${encodeURIComponent(ip)}?token=${tok}`, { signal: AbortSignal.timeout(2500) });
      if (r.ok) { const j = await r.json(); company = companyOf(j); country = typeof j.country === "string" ? j.country.slice(0, 2) : null; }
    } catch { /* no company then */ }
  }
  await db.from("intent_signals").insert({ session: v.s, sig: v.sig, path: v.path, ref: v.ref || null, company: company?.name ?? null, domain: company?.domain ?? null, country, email: v.email });

  // everything this visitor (or their company) did this week
  const week = new Date(Date.now() - 7 * 864e5).toISOString();
  const key = company?.domain || v.email || v.s;
  const col = company ? "domain" : v.email ? "email" : "session";
  const { data: rows } = await db.from("intent_signals").select("sig,path,at,session,email").eq(col, key).gte("at", week).limit(200);
  const sigs = rows ?? [];
  const email = v.email || sigs.find((r) => r.email)?.email || null;
  const n = score(sigs, { sessions: new Set(sigs.map((r) => r.session)).size, email, company: company?.name });
  if (n < HOT) return ok();
  const { data: seen } = await db.from("intent_alerts").select("at").eq("key", key).maybeSingle();
  if (seen && Date.now() - new Date(seen.at).getTime() < 864e5) return ok();
  const a = alertFor({ company: company?.name, domain: company?.domain, email, country, score: n, sigs, now: new Date() });
  await db.from("intent_alerts").upsert({ key, at: new Date().toISOString(), score: n, draft: a.draft });
  if (systemMailReady(env)) await sendEmail(env, { from: env("MAIL_FROM")!, to: [env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: a.subject, text: a.text });
  const hook = env("INTENT_SLACK_WEBHOOK");
  if (hook) { try { await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: a.subject + "\n" + a.text }) }); } catch { /* email still went */ } }
  return ok();
});
