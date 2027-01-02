// line: the page at placetta.com/line, where whoever passes a store that hasn't opened yet saves a place outside it (run.ts has the
// rules). Open without signing in (supabase/config.toml): it is limited by address, and the address itself is never kept (a part of its
// hash is, for an hour). The owner's side is in the database: door_line_keep and door_lines_mine (20261231233000_door_lines.sql).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { answer, CODE, type Deps, feed, type Line, Refused } from "./run.ts";

const env = (k: string) => Deno.env.get(k), db = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const OURS = /^(https:\/\/(www\.)?placetta\.com|https:\/\/[a-z0-9-]+\.placetta\.pages\.dev|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const line: Deps["line"] = async code => { const { data, error } = await db.from("door_lines").select("code,name,name_zh,place,opens,opened,way,sign,paper,gift,shut,total").eq("code", code).maybeSingle(); if (error) throw error; return data as Line | null; };
const deps = (req: Request): Deps => ({ line, now: Date.now, ip: (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim(),
  async place(code, who) { const { data } = await db.from("door_places").select("n").eq("code", code).eq("who", who).maybeSingle(); if (!data) return null; const { count } = await db.from("door_places").select("n", { count: "exact", head: true }).eq("code", code).eq("brought_by", data.n); return { n: data.n as number, brought: count ?? 0 }; },
  async join(code, who, by) { const { data, error } = await db.rpc("door_line_join", { p_code: code, p_who: who, p_by: by }); if (error) throw error; return data as { n: number; new: boolean } | null; },
  async hit(key, limit, seconds) { const { data, error } = await db.rpc("rate_hit", { p_key: key, p_limit: limit, p_window_seconds: seconds }); return !error && data === true; } });

Deno.serve(async req => {
  const origin = req.headers.get("origin") ?? "", cors: Record<string, string> = { "Access-Control-Allow-Origin": OURS.test(origin) ? origin : "https://www.placetta.com", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, apikey, authorization", Vary: "Origin" };
  const say = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    if (req.method === "GET") {   // a calendar, asking what day it is
      const q = new URL(req.url).searchParams, s = q.get("s") ?? "", n = Number(q.get("n")), l = CODE.test(s) ? await line(s) : null; if (!l) return say({ error: "none" }, 404);
      return new Response(feed(l, Number.isInteger(n) && n > 0 && n <= l.total ? n : null, q.get("lang") ?? "en", Date.now()), { headers: { ...cors, "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": "inline; filename=opening.ics", "Cache-Control": "public, max-age=900" } });
    }
    if (req.method !== "POST") return say({ error: "method" }, 405); const raw = await req.text(); if (raw.length > 2000) return say({ error: "large" }, 413);
    let b: Record<string, unknown>; try { b = JSON.parse(raw); } catch { return say({ error: "bad" }, 400); } if (!b || typeof b !== "object" || Array.isArray(b)) return say({ error: "bad" }, 400);
    return say(await answer(b, deps(req)));
  } catch (e) { if (e instanceof Refused) return say({ error: e.code }, e.status); console.error("[line]", String((e as Error)?.message ?? e).slice(0, 300)); return say({ error: "down" }, 500); }
});
