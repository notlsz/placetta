// events: what visitors do on placetta.com, page by page (site/track.js), kept in site_events so the funnel can be read
// from Placetta's own database: where they click, how far they read, which step they leave at. No IP address and no form
// contents are kept; the country comes from the edge's header. Pages with Global Privacy Control or Do Not Track never
// call this. Read by the service role only; kept 180 days (the migration's daily job).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { parseBatch } from "./parse.ts";

const SITE = /^https:\/\/(www\.)?placetta\.com$/;
const headers = (origin: string): Record<string, string> => ({ "Access-Control-Allow-Origin": SITE.test(origin) ? origin : "https://www.placetta.com", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin" });

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const h = headers(origin), done = (s: number) => new Response(null, { status: s, headers: h });
  if (req.method === "OPTIONS") return done(204);
  if (req.method !== "POST") return done(405);
  if (origin && !SITE.test(origin)) return done(403);
  const b = parseBatch(await req.text());
  if (!b) return done(400);
  const country = (req.headers.get("cf-ipcountry") || "").slice(0, 2).toUpperCase() || null;
  const ua = req.headers.get("user-agent") || "";
  const device = /iPad|Tablet/i.test(ua) ? "tablet" : /Mobi|Android|iPhone/i.test(ua) ? "phone" : "desktop";
  if (/bot|crawl|spider|headless|lighthouse|preview/i.test(ua)) return done(204);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  // one tab's session keeps at most 2,000 events a day: a script replaying the beacon fills nothing
  const day = new Date(Date.now() - 864e5).toISOString();
  const { count } = await db.from("site_events").select("id", { count: "exact", head: true }).eq("session", b.session).gte("at", day);
  if ((count ?? 0) >= 2000) return done(429);
  await db.from("site_events").insert(b.events.map((e) => ({ session: b.session, visitor: b.visitor, first_source: b.first, path: b.path, name: e.name, label: e.label, ms: e.ms, data: e.data, country, device })));
  return done(204);
});
