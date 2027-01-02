// street: photographs of the street a store is on, for the view of the store (src/road). POST { address } with the person's
// session. An address is looked up once: which pictures were found (their addresses and who took them, a few
// kilobytes; shots.ts) is kept under the address's fingerprint, with nothing of who asked or whose store it is.
// Answers { place: { v: 3, shots, air } }, or { place: null } when the address has no street or nobody can say where it is.
// POST { address, want: "sky" }: the weather over it instead, ahead and behind (sky.ts), kept three hours the same way.
import { admin, HttpError, json, readBody, requireUser, serve, text } from "./shared.ts";
import { locate, plain } from "./find.ts";
import { airOf, shotsNear } from "./shots.ts";
import { type Skies, skies } from "./sky.ts";

const FRESH = 180 * 86_400_000, AGAIN = 14 * 86_400_000;   // streets change slowly; one the map didn't know is asked about again
const print = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), b => b.toString(16).padStart(2, "0")).join("");
const hit = async (key: string, limit: number, seconds: number) => { const { data, error } = await admin.rpc("rate_hit", { p_key: key, p_limit: limit, p_window_seconds: seconds }); return !error && data === true; };

const THREE_HOURS = 3 * 3_600_000, slow = async () => { for (let i = 0; i < 4; i++) { if (await hit("street:osm", 1, 1)) return true; await new Promise(r => setTimeout(r, 1100)); } return false; };
async function skyOver(address: string, who: string): Promise<Skies | null> {
  const key = await print(`sky ${address.toLowerCase()}`), { data: had } = await admin.from("street_places").select("place, made_at").eq("key", key).maybeSingle(), kept = had?.place as { at?: { lat: number; lon: number } | null; sky?: Skies } | null; if (had && Date.now() - Date.parse(had.made_at) < THREE_HOURS) return kept?.sky ?? null;
  if (!await hit(`street:sky:${who}`, 40, 3600)) return kept?.sky ?? null; const at = kept?.at ?? await locate(address, fetch, slow).catch(() => null), now = Date.now(); if (!at) { await admin.from("street_places").upsert({ key, place: { at: null }, made_at: new Date(now).toISOString() }); return null; }
  const us = at.lat > 17 && at.lat < 72 && (at.lon < -64 || at.lon > 144) && /(?<![\p{L}\d])([A-Z]{2}\s*\d{5}|USA|United States|AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|PR|GU)(?![\p{L}\d])/u.test(address);
  const fresh = await skies(at, { us, now }, fetch), sky: Skies = { ahead: Object.keys(fresh.ahead).length ? fresh.ahead : kept?.sky?.ahead ?? {}, behind: { ...(kept?.sky?.behind ?? {}), ...fresh.behind }, from: fresh.from.length ? fresh.from : kept?.sky?.from ?? [] }; await admin.from("street_places").upsert({ key, place: { at: { lat: at.lat, lon: at.lon }, sky }, made_at: new Date(now).toISOString() }); return sky;
}

serve(async (req) => {
  const { user } = await requireUser(req);
  const body = await readBody(req), address = plain(text(body.address, "address", 3, 400)), key = await print(address.toLowerCase());
  if (body.want === "sky") return json({ sky: await skyOver(address, user.id) }, 200, { "Cache-Control": "private, max-age=3600" });
  const { data: had } = await admin.from("street_places").select("place, made_at").eq("key", key).maybeSingle(), kept = had && (had.place === null || had.place?.v === 3) ? had : null;
  const age = kept ? Date.now() - Date.parse(kept.made_at) : Infinity; if (kept && age < (kept.place?.shots?.length ? FRESH : AGAIN)) return json({ place: kept.place }, 200, { "Cache-Control": "private, max-age=86400" });
  if (!await hit(`street:${user.id}`, 60, 3600)) { if (kept) return json({ place: kept.place }); throw new HttpError("rate_limited", "Too many streets read in the last hour. Try again later.", "过去一小时读取的街道太多，请稍后再试。"); }
  const wait = async () => { for (let i = 0; i < 4; i++) { if (await hit("street:osm", 1, 1)) return true; await new Promise(r => setTimeout(r, 1100)); } return false; };
  const at = await locate(address, fetch, wait).catch(() => null); if (!at) { if (!kept) await admin.from("street_places").upsert({ key, place: null, made_at: new Date().toISOString() }); return json({ place: kept?.place ?? null }); }
  const shots = await shotsNear(at, address, fetch).catch(() => null); if (!shots) return json({ place: kept?.place ?? { v: 3, shots: [], air: airOf(at) } });   // the archive is down: nothing is kept, and it is asked again next time
  const place = { v: 3, shots, air: airOf(at) }; await admin.from("street_places").upsert({ key, place, made_at: new Date().toISOString() });
  return json({ place }, 200, { "Cache-Control": "private, max-age=86400" });
});
