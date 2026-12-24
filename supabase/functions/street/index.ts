// street: the real street around a store's address, for the view of the store (src/road). POST { address } with the person's
// session. An address is looked up once: the shapes around it are kept under the address's fingerprint, with nothing of
// who asked or whose store it is, so the next person to open that page reads our own copy and no map service is asked.
// Answers { place } or { place: null } when the map has no street there; the page then draws a made-up one and says so.
import { admin, HttpError, json, readBody, requireUser, serve, text } from "./shared.ts";
import { around, locate, plain } from "./find.ts";

const FRESH = 180 * 86_400_000, AGAIN = 14 * 86_400_000;   // streets change slowly; one the map didn't know is asked about again
const print = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), b => b.toString(16).padStart(2, "0")).join("");
const hit = async (key: string, limit: number, seconds: number) => { const { data, error } = await admin.rpc("rate_hit", { p_key: key, p_limit: limit, p_window_seconds: seconds }); return !error && data === true; };

serve(async (req) => {
  const { user } = await requireUser(req);
  const body = await readBody(req), address = plain(text(body.address, "address", 3, 400)), key = await print(address.toLowerCase());
  const { data: had } = await admin.from("street_places").select("place, made_at").eq("key", key).maybeSingle();
  const age = had ? Date.now() - Date.parse(had.made_at) : Infinity; if (had && age < (had.place ? FRESH : AGAIN)) return json({ place: had.place }, 200, { "Cache-Control": "private, max-age=86400" });
  if (!await hit(`street:${user.id}`, 60, 3600)) { if (had) return json({ place: had.place }); throw new HttpError("rate_limited", "Too many streets read in the last hour. Try again later.", "过去一小时读取的街道太多，请稍后再试。"); }
  const wait = async () => { for (let i = 0; i < 4; i++) { if (await hit("street:osm", 1, 1)) return true; await new Promise(r => setTimeout(r, 1100)); } return false; };
  const at = await locate(address, fetch, wait).catch(() => null), place = at ? await around(at, fetch).catch(() => null) : null;
  if (!place && had?.place) return json({ place: had.place });   // the map is down: what we have is better than nothing
  const size = place ? JSON.stringify(place).length : 0; if (size > 900_000) return json({ place: null });
  await admin.from("street_places").upsert({ key, place, made_at: new Date().toISOString() });
  return json({ place }, 200, { "Cache-Control": "private, max-age=86400" });
});
