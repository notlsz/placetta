// The weather over a store: the days ahead and the days behind, for its forecast (src/run/forecast.ts). Public sources only, no
// key and no fee, each asked once every few hours for a place and never with a word about whose store it is:
//   ahead, in the US: the National Weather Service's own grid (api.weather.gov), in the store's time zone
//   ahead, elsewhere: the Norwegian Meteorological Institute (api.met.no), credited where it is shown (CC BY 4.0)
//   behind, anywhere: NASA POWER's daily record (power.larc.nasa.gov), a few days late, which is why both are asked
// A day is its high in Celsius and its rain and snow in millimeters. Kept free of the database and of Deno so it can be tested.
export type Ask = (url: string, init?: RequestInit) => Promise<Response>;
export type Sky = { hi: number; rain: number; /** how much of the sky is covered, 0 to 100, for the days ahead */ cloud?: number };
export type Skies = { ahead: Record<string, Sky>; behind: Record<string, Sky>; from: string[] };
const AGENT = "Placetta/1.0 (https://www.placetta.com; support@placetta.com)", round = (n: number) => Math.round(n * 10) / 10, num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const get = async (ask: Ask, url: string): Promise<unknown> => { const r = await ask(url, { headers: { "User-Agent": AGENT, Accept: "application/json" }, signal: AbortSignal.timeout(12000) }); if (!r.ok) { await r.body?.cancel(); return null; } return await r.json().catch(() => null); };
/** The date a moment falls on there. Without a zone, by the sun: fifteen degrees to the hour. */
export const dayThere = (t: number, zone: string | null, lon: number): string => { if (zone) try { return new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(t); } catch { /* not a zone we know */ } return new Date(t + Math.round(lon / 15) * 3_600_000).toISOString().slice(0, 10); };
/** "2027-01-01T12:00:00+00:00/PT13H" */
export function span(s: unknown): { from: number; hours: number } | null { const m = /^([^/]+)\/P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(String(s ?? "")), from = m ? Date.parse(m[1]) : NaN; if (!m || !Number.isFinite(from)) return null; const hours = (+(m[2] ?? 0)) * 24 + +(m[3] ?? 0) + (+(m[4] ?? 0)) / 60; return hours > 0 && hours <= 240 ? { from, hours } : null; }

type Layer = { uom?: string; values?: { validTime?: string; value?: unknown }[] } | undefined;
/** The National Weather Service's grid: what each layer says for each stretch of hours, put on the days it covers. */
export function fromGrid(g: unknown, zone: string | null, lon: number): Record<string, Sky> {
  const p = (g as { properties?: Record<string, Layer> } | null)?.properties; if (!p) return {}; const out: Record<string, Sky & { n?: number }> = {}, at = (d: string) => (out[d] ??= { hi: NaN, rain: 0 }), hot = p.maxTemperature, wet = p.quantitativePrecipitation, sky = p.skyCover, f = /degF/.test(hot?.uom ?? "");
  for (const v of hot?.values ?? []) { const s = span(v.validTime), n = num(v.value); if (s && n !== null) at(dayThere(s.from + s.hours * 1_800_000, zone, lon)).hi = round(f ? (n - 32) / 1.8 : n); }
  for (const v of wet?.values ?? []) { const s = span(v.validTime), n = num(v.value); if (!s || !n) continue; for (let h = 0; h < s.hours; h++) { const d = dayThere(s.from + (h + .5) * 3_600_000, zone, lon); if (out[d]) out[d].rain += n / s.hours; } }
  const c: Record<string, [number, number]> = {}; for (const v of sky?.values ?? []) { const s = span(v.validTime), n = num(v.value); if (!s || n === null) continue; for (let h = 0; h < s.hours; h++) { const d = dayThere(s.from + (h + .5) * 3_600_000, zone, lon); (c[d] ??= [0, 0])[0] += n; c[d][1]++; } }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => Number.isFinite(v.hi)).map(([d, v]) => [d, { hi: v.hi, rain: round(v.rain), ...(c[d]?.[1] >= 6 ? { cloud: Math.round(c[d][0] / c[d][1]) } : {}) }]));
}
/** The Norwegian institute's: an hour at a time for two days, then six. A day with less than half of it there is left out. */
export function fromNorway(j: unknown, lon: number): Record<string, Sky> {
  type Step = { time?: string; data?: { instant?: { details?: { air_temperature?: number; cloud_area_fraction?: number } }; next_1_hours?: { details?: { precipitation_amount?: number } }; next_6_hours?: { details?: { precipitation_amount?: number; air_temperature_max?: number } } } };
  const t = (j as { properties?: { timeseries?: Step[] } } | null)?.properties?.timeseries; if (!Array.isArray(t)) return {}; const by: Record<string, { hi: number; rain: number; cloud: number; n: number; hours: number }> = {}; let wetUntil = 0;
  t.forEach((s, i) => { const at = Date.parse(s.time ?? ""), d = Number.isFinite(at) ? dayThere(at, null, lon) : "", v = s.data?.instant?.details; if (!d || !v) return; const o = (by[d] ??= { hi: -99, rain: 0, cloud: 0, n: 0, hours: 0 }), one = num(s.data?.next_1_hours?.details?.precipitation_amount), six = num(s.data?.next_6_hours?.details?.precipitation_amount), next = Date.parse(t[i + 1]?.time ?? ""); o.hi = Math.max(o.hi, num(v.air_temperature) ?? -99, one === null ? num(s.data?.next_6_hours?.details?.air_temperature_max) ?? -99 : -99); o.cloud += num(v.cloud_area_fraction) ?? 50; o.n++; o.hours += Number.isFinite(next) ? Math.min(6, (next - at) / 3_600_000) : 1;
    if (one !== null) o.rain += one; else if (six !== null && at >= wetUntil) { o.rain += six; wetUntil = at + 6 * 3_600_000; } });
  return Object.fromEntries(Object.entries(by).filter(([, o]) => o.hours >= 12 && o.hi > -99).map(([d, o]) => [d, { hi: round(o.hi), rain: round(o.rain), cloud: Math.round(o.cloud / o.n) }]));
}
/** NASA's record: the day's high and its rain, with -999 where there is nothing yet. */
export function fromPower(j: unknown): Record<string, Sky> { const p = (j as { properties?: { parameter?: Record<string, Record<string, unknown>> } } | null)?.properties?.parameter, hi = p?.T2M_MAX, wet = p?.PRECTOTCORR, out: Record<string, Sky> = {}; for (const [k, v] of Object.entries(hi ?? {})) { const a = num(v), b = num(wet?.[k]); if (/^\d{8}$/.test(k) && a !== null && a > -90 && b !== null && b >= 0) out[`${k.slice(0, 4)}-${k.slice(4, 6)}-${k.slice(6)}`] = { hi: round(a), rain: round(b) }; } return out; }

/** Both, for one place. Anything that doesn't answer is left out, and the forecast goes on without it. */
export async function skies(at: { lat: number; lon: number }, o: { us: boolean; now: number; back?: number }, ask: Ask): Promise<Skies> {
  // two places are about a kilometer: enough for weather, and too little to say which door
  const la = at.lat.toFixed(2).replace(/\.?0+$/, ""), lo = at.lon.toFixed(2).replace(/\.?0+$/, ""), from: string[] = [], ymd = (t: number) => new Date(t).toISOString().slice(0, 10).replace(/-/g, "");
  const ahead = (async () => {
    if (o.us) { const p = await get(ask, `https://api.weather.gov/points/${la},${lo}`).catch(() => null) as { properties?: { forecastGridData?: string; timeZone?: string } } | null, u = p?.properties?.forecastGridData; if (u && /^https:\/\/api\.weather\.gov\/gridpoints\/[A-Z]{3}\/\d+,\d+$/.test(u)) { const g = fromGrid(await get(ask, u).catch(() => null), p?.properties?.timeZone ?? null, at.lon); if (Object.keys(g).length > 2) { from.push("National Weather Service"); return g; } } }
    const n = fromNorway(await get(ask, `https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=${la}&lon=${lo}`).catch(() => null), at.lon); if (Object.keys(n).length) from.push("MET Norway"); return n;
  })();
  const behind = get(ask, `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M_MAX,PRECTOTCORR&community=AG&longitude=${lo}&latitude=${la}&start=${ymd(o.now - (o.back ?? 760) * 86_400_000)}&end=${ymd(o.now - 86_400_000)}&format=JSON`).then(fromPower).catch(() => ({}) as Record<string, Sky>).then(b => { if (Object.keys(b).length) from.push("NASA POWER"); return b; });
  const [a, b] = await Promise.all([ahead, behind]); return { ahead: a, behind: b, from };
}
