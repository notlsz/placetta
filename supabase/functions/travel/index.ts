// travel: hotels that can really be booked from placetta.com/trip/ and from a store's page in the app, and flights once
// Duffel is set up. What it can be asked and the order that keeps money and bookings together: run.ts. Secrets, each
// off until it is set (docs/TRIP.md, "What turns it on"):
//   LITEAPI_KEY         sand_... books nothing real and says so on every screen; prod_... is live
//   DUFFEL_API_KEY      duffel_test_... sells nothing real and says so; duffel_live_... sells once the next two are there:
//   SELLER_OF_TRAVEL    California's registration number, shown at the foot of the page. It also opens the trip desk
//   FLIGHT_FEE_USD      what we add for each traveler, shown on its own line (0 is allowed, leaving it out isn't)
//   STRIPE_SECRET_KEY   the account every other payment here uses: a flight's card is held, then charged once it is ticketed
// Anyone may search: it is limited by address, and the address itself is never kept (a part of its hash is, for an hour).
// Nothing here takes a passport, ID or card number: a fare that wants one before it can be booked isn't shown (flights.ts).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { mailFrom, sendEmail, systemMailReady } from "../_shared/email.ts";
import { answer, type Deps, Refused, type Row, type Store, sweep } from "./run.ts";

const env = (k: string) => Deno.env.get(k), db = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } }), T = "travel_bookings";
const OURS = /^(https:\/\/(www\.)?placetta\.com|https:\/\/[a-z0-9-]+\.placetta\.pages\.dev|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const store: Store = {
  async add(r) { const { error } = await db.from(T).insert(r); if (error) throw new Refused("down", 503, "The booking couldn't be written down, so nothing was charged."); },
  async get(code) { const { data } = await db.from(T).select("*").eq("code", code).maybeSingle(); return data as Row | null; },
  async move(code, from, to) { const { data } = await db.from(T).update(to).eq("code", code).in("state", from).select("code"); return !!data?.length; },
  async left(after) { const ago = (ms: number) => new Date(Date.now() - ms).toISOString(), { data } = await db.from(T).select("*").in("state", ["held", "booking"]).lt("updated_at", ago(after)).gt("created_at", ago(864e5)).or(`note.is.null,and(note.eq.unpaid,created_at.gt.${ago(72e5)})`).order("created_at").limit(10); return (data ?? []) as Row[]; },
  async owed() { const { data } = await db.from(T).select("*").or("note.eq.uncharged,note.like.refund due*").in("state", ["booked", "cancelled"]).order("updated_at").limit(10); return (data ?? []) as Row[]; },
  async ask(r) { const { error } = await db.from("plan_requests").insert({ client_id: crypto.randomUUID(), source: "trip", page_lang: r.lang, contact_method: "email", email: r.email, answers: { kind: r.kind, say: r.say }, page_url: "https://www.placetta.com/trip/" }); if (error) throw new Refused("down", 503, "It couldn't be written down. Try again."); },
  async mine(user) { const { data } = await db.from(T).select("*").eq("user_id", user).order("created_at", { ascending: false }).limit(30); return (data ?? []) as Row[]; },
  async hit(key, limit, seconds) { const { data, error } = await db.rpc("rate_hit", { p_key: key, p_limit: limit, p_window_seconds: seconds }); return !error && data === true; },
};

Deno.serve(async req => {
  const origin = req.headers.get("origin") ?? "", cors: Record<string, string> = { "Access-Control-Allow-Origin": OURS.test(origin) ? origin : "https://www.placetta.com", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Max-Age": "86400", Vary: "Origin" };
  const say = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors }); if (req.method !== "POST") return say({ error: "method" }, 405);
  const raw = await req.text(); if (raw.length > 20_000) return say({ error: "large" }, 413); let body: Record<string, unknown>; try { body = JSON.parse(raw); } catch { return say({ error: "bad" }, 400); } if (!body || typeof body !== "object" || Array.isArray(body)) return say({ error: "bad" }, 400);
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""), deps: Deps = { env, fetch, store, now: Date.now, bytes: n => crypto.getRandomValues(new Uint8Array(n)), ip: (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim(), user: null, mail: systemMailReady(env) ? async (to, subject, text) => (await sendEmail(env, { from: mailFrom(env), to: [to], subject, text })).ok : undefined };
  // the timer's own call: finish what was paid for and left
  if (body.do === "sweep") { const { data: mine } = await db.rpc("monitor_key_ok", { p_key: req.headers.get("x-monitor-key") ?? "" }); return mine === true ? say({ booked: await sweep(deps, 10) }) : say({ error: "no" }, 403); }
  if (jwt && jwt.split(".").length === 3 && ["hold", "fly", "mine", "booking", "finish", "cancel"].includes(String(body.do))) { const { data } = await db.auth.getUser(jwt).catch(() => ({ data: { user: null } })); deps.user = data.user?.id ?? null; }
  try { return say(await answer(body, deps)); } catch (e) { if (e instanceof Refused) return say({ error: e.code, message: e.message }, e.status); console.error("[travel]", String(e).slice(0, 300)); return say({ error: "down", message: "Something went wrong here." }, 500); }
});
