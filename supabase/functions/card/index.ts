// card: the page at placetta.com/card, where a guest's scarf grows a line a visit (run.ts has the rules, docs/CARDS.md the why). Open
// without signing in (supabase/config.toml): it is limited by address, and the address itself is never kept (a part of its hash is, for
// an hour). The owner's side is in the database: card_keep and card_mine (20270101120000_guest_cards.sql).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { answer, type Deps, hash, Refused, type Seen } from "./run.ts";

const env = (k: string) => Deno.env.get(k), db = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const OURS = /^(https:\/\/(www\.)?placetta\.com|https:\/\/[a-z0-9-]+\.placetta\.pages\.dev|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
// a phone's word is mixed with the brand before it is looked up, so the same phone is nobody in particular from one brand to the next
const brands = new Map<string, string>(), own = async (code: string, who: string) => { let ws = brands.get(code); if (!ws) { const { data } = await db.from("card_shops").select("workspace_id").eq("code", code).maybeSingle(); if (!data) return who; ws = data.workspace_id as string; if (brands.size > 5000) brands.clear(); brands.set(code, ws); } return await hash(`${ws}:${who}`); };
const rpc = async <T>(f: string, p: Record<string, unknown>): Promise<T> => { const { data, error } = await db.rpc(f, p); if (error) throw error; return data as T; };
const deps = (req: Request): Deps => ({ ip: (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim(),
  see: async (code, who) => await rpc<Seen | null>("card_see", { p_code: code, p_who: who ? await own(code, who) : null }),
  knit: async (code, who, ware, by) => await rpc<string>("card_knit", { p_code: code, p_who: await own(code, who), p_ware: ware, p_by: by }),
  give: async (code, who, key, animal) => await rpc<string>("card_give", { p_code: code, p_who: await own(code, who), p_key: key, p_animal: animal }),
  forget: async (code, who) => await rpc<boolean>("card_forget", { p_code: code, p_who: await own(code, who) }),
  async hit(key, limit, seconds) { const { data, error } = await db.rpc("rate_hit", { p_key: key, p_limit: limit, p_window_seconds: seconds }); return !error && data === true; } });

Deno.serve(async req => {
  const origin = req.headers.get("origin") ?? "", cors: Record<string, string> = { "Access-Control-Allow-Origin": OURS.test(origin) ? origin : "https://www.placetta.com", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "content-type, apikey, authorization", Vary: "Origin" };
  const say = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors }); if (req.method !== "POST") return say({ error: "method" }, 405);
  try {
    const raw = await req.text(); if (raw.length > 2000) return say({ error: "large" }, 413);
    let b: Record<string, unknown>; try { b = JSON.parse(raw); } catch { return say({ error: "bad" }, 400); } if (!b || typeof b !== "object" || Array.isArray(b)) return say({ error: "bad" }, 400);
    return say(await answer(b, deps(req)));
  } catch (e) { if (e instanceof Refused) return say({ error: e.code }, e.status); console.error("[card]", String((e as Error)?.message ?? e).slice(0, 300)); return say({ error: "down" }, 500); }
});
