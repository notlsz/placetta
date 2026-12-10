// i18n: Placetta's screens in 32 more languages (site/locale.js asks; scripts/i18n-catalog.mjs lists what may be asked).
//   GET  ?lang=es-419            every translation kept for that language, key to text (cached by the browser and CDN)
//   POST {lang, keys: [...]}     translates the keys not kept yet (only keys in this function's catalog), keeps them,
//                                and answers with them
// Public, verify_jwt off: what it translates is Placetta's own screen text, never anything a customer typed (a key that
// isn't in the catalog is refused), so there's nothing private to guard; a translation is made once per template and
// language and kept for everyone (ui_translations), so the whole catalog bounds what it can ever cost. The model is the
// translate role's route (_shared/llm.ts), cheapest first; the text is public, so a free tier may take it (publicOnly).
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { callModel } from "../_shared/llm.ts";
import { messageText, readAnswer, translateRequest, UI_LANGS, batchesOf } from "../_shared/ui_i18n.ts";
import catalog from "./catalog.json" with { type: "json" };

const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const env = (k: string) => Deno.env.get(k);
const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const json = (status: number, body: unknown, cache = "no-store") =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache } });

const SOURCE = new Map((catalog as unknown as { s: [string, string][] }).s);
const MAX_KEYS = 240;


// a few calls a minute from one address: the catalog bounds the total, this keeps one visitor from taking it all at once
const seen = new Map<string, number[]>();
function busy(ip: string): boolean {
  const now = Date.now(), t = (seen.get(ip) ?? []).filter(x => now - x < 60_000);
  t.push(now); seen.set(ip, t);
  if (seen.size > 5000) seen.clear();
  return t.length > 12;
}

async function kept(lang: string, keys?: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (let from = 0; ; from += 1000) {
    let q = admin.from("ui_translations").select("key, text").eq("lang", lang).range(from, from + 999);
    if (keys) q = q.in("key", keys);
    const { data, error } = await q;
    if (error) throw error;
    for (const r of data ?? []) out[r.key as string] = r.text as string;
    if (!data || data.length < 1000 || keys) break;
  }
  return out;
}

async function translate(lang: string, batch: [string, string][], depth = 0): Promise<Record<string, string>> {
  const { system, user } = translateRequest(lang, batch);
  const model = env("AGENT_MODEL_FAST") ?? "claude-haiku-5-5";
  const r = await callModel(env, {
    payload: { model, max_tokens: 16000, system, messages: [{ role: "user", content: user }] },
    role: "translate", research: false, beta: null, publicOnly: true,
  }, model, null, fetch);
  if (!r.ok) { console.error("i18n: model", r.model, r.status); return {}; }
  const got = readAnswer(messageText(r.data), batch, lang);
  // an answer cut off or unreadable: the batch in halves, twice at most, so one long paragraph can't sink the rest
  if (!Object.keys(got).length && batch.length > 1 && depth < 2) {
    const half = Math.ceil(batch.length / 2), more = await Promise.all([translate(lang, batch.slice(0, half), depth + 1), translate(lang, batch.slice(half), depth + 1)]);
    return Object.assign({}, ...more);
  }
  const rows = Object.entries(got).map(([key, text]) => ({ lang, key, src: SOURCE.get(key)!, text, model: r.model }));
  if (rows.length) { const { error } = await admin.from("ui_translations").upsert(rows, { onConflict: "lang,key" }); if (error) console.error("i18n: keep", error.message); }
  return got;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url);
  try {
    if (req.method === "GET") {
      const lang = url.searchParams.get("lang") ?? "";
      if (!UI_LANGS[lang]) return json(400, { error: { code: "lang", message: "Not a language Placetta translates into." } });
      // the browser and the CDN keep it for ten minutes; what's new since comes with the next POST
      return json(200, { lang, t: await kept(lang) }, "public, max-age=600, stale-while-revalidate=86400");
    }
    if (req.method !== "POST") return json(405, { error: { code: "method", message: "GET or POST." } });
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "?";
    if (busy(ip)) return json(429, { error: { code: "busy", message: "Too many requests. Try again in a minute." } });
    const body = await req.json().catch(() => ({})) as { lang?: string; keys?: unknown };
    const lang = String(body.lang ?? "");
    if (!UI_LANGS[lang]) return json(400, { error: { code: "lang", message: "Not a language Placetta translates into." } });
    const keys = [...new Set((Array.isArray(body.keys) ? body.keys : []).filter((k): k is string => typeof k === "string" && SOURCE.has(k)))].slice(0, MAX_KEYS);
    if (!keys.length) return json(200, { lang, t: {} });
    const have = await kept(lang, keys);
    const missing = keys.filter(k => !have[k]).map(k => [k, SOURCE.get(k)!] as [string, string]);
    const made: Record<string, string> = {};
    // batches side by side, so a screen's words come back in one model call's time
    await Promise.all(batchesOf(lang, missing).map(b => translate(lang, b).then(t => Object.assign(made, t))));
    return json(200, { lang, t: { ...have, ...made } });
  } catch (e) {
    console.error("i18n", String(e));
    return json(500, { error: { code: "server", message: "Translations aren't available right now." } });
  }
});
