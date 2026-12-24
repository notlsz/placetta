// What a US airline told the government about one flight. The files in rec/ come from the Bureau of Transportation Statistics' own monthly downloads: every domestic flight filed as an hour late or worse, cancelled or diverted. Pure, except load().
import { AIRLINES } from "./airlines.mjs";
export const FIRST = "2025-11-01", LAST = "2026-10-31", FILERS = ["AA", "DL", "UA", "WN", "AS", "B6", "F9", "G4", "HA", "NK"];
// What each airline promises for trouble of its own making, from the Department of Transportation's dashboard: meals after three hours, a hotel overnight and the ride there, travel credit.
export const VOWS = { AA: "mhr", DL: "mhr", UA: "mhr", WN: "mhrc", B6: "mhrc", AS: "mhrc", HA: "mhrc", G4: "mhr", F9: "m", NK: "" };
// "DL 1482", "dl1482", "Delta 1482" -> { al: "DL", no: "1482" }; a number alone gives al: "".
export function flightNo(t) {
  const s = String(t || "").trim().replace(/[#.]/g, " ").replace(/\s+/g, " "), m = s.match(/^([a-z]\d|\d[a-z]|[a-z]{2})\s?(\d{1,4})[a-z]?$/i) || s.match(/^(.*?\D|)\s*(\d{1,4})[a-z]?$/i); if (!m) return null; let a = m[1].trim(); const no = String(+m[2]); if (!+no) return null; if (!a) return { al: "", no };
  if (/^[A-Z0-9]{2}$/i.test(a)) return { al: a.toUpperCase(), no }; const k = a.toLowerCase(), hit = { delta: "DL", american: "AA", united: "UA", southwest: "WN", alaska: "AS", jetblue: "B6", "jet blue": "B6", frontier: "F9", allegiant: "G4", hawaiian: "HA", spirit: "NK", dal: "DL", aal: "AA", ual: "UA", swa: "WN", asa: "AS", jbu: "B6", fft: "F9", aay: "G4" }[k] || AIRLINES.find(x => x.name.toLowerCase() === k || x.zh && x.zh === a)?.code || AIRLINES.find(x => x.zh && a.length > 1 && x.zh.startsWith(a))?.code || AIRLINES.find(x => k.length > 3 && x.name.toLowerCase().startsWith(k))?.code;
  return hit ? { al: hit, no } : { al: "", no, odd: a };
}
const split = a => ({ own: a[0], weather: a[1], system: a[2] + a[3], plane: a[4], security: a[3] });
export const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
/* One line of a file -> { from, to, time, late, gone, code, diverted, filed (as the airline put it), traced (with a late plane followed back), trail, tail, kind }
   also: other flights on the same route, due within three hours of it, that landed less than an hour late: how many, and one of them
   kind: own, weather, system, plane (late plane, trail lost), mixed, security, blank (late, and no cause filed), diverted */
export function open(r) {
  const [from, to, dep, x] = r, o = { from, to, time: hhmm(dep), late: null, gone: false, code: "", diverted: false, filed: null, traced: null, trail: [], tail: "", kind: "", also: null }, near = a => a ? { n: a[0], flight: a[1], time: hhmm(a[2]), late: a[3] } : null;
  if (x === "V") return { ...o, diverted: true, late: r[4] || null, kind: "diverted" };
  if (typeof x === "string") return { ...o, gone: true, code: x, also: near(r[4]), kind: { A: "own", B: "weather", C: "system", D: "security" }[x] };
  o.late = x; o.filed = split(r[4]); o.traced = r[5] ? split(r[5]) : o.filed; o.trail = (r[6] || []).map(q => ({ flight: q[0], from: q[1], to: q[2], back: q[3], late: q[4], filed: split(q[5]) })); o.tail = r[7] || ""; o.also = near(r[8]);
  const t = o.traced, half = x / 2; o.kind = !(t.own + t.weather + t.system + t.plane) ? "blank" : t.own >= half ? "own" : t.weather >= half ? "weather" : t.security >= half ? "security" : t.system >= half ? "system" : t.plane >= half ? "plane" : "mixed"; return o;
}
// Did the airline's own doing cost three hours or more? That's when its promises start.
export const owes = o => o.kind === "own" && (o.gone || o.late >= 180);
export const legs = (file, no) => ((Object.hasOwn(file, no) && file[no]) || []).map(open);
// The last flight on the trail that filed its own trouble: where it began.
export const root = o => { const t = o.trail.at(-1); return t && t.filed.plane < t.late / 2 ? t : null; };
// A month's filings come out around the middle of the second month after it.
export const due = date => { const [y, m] = date.split("-").map(Number), d = new Date(Date.UTC(y, m + 1, 18)); return d.toISOString().slice(0, 10); };
export async function load(al, date, base = "") { const r = await fetch(`${base}rec/${al}/${date}.json`); if (r.status === 404) return {}; if (!r.ok) throw new Error("rec " + r.status); return r.json(); }
export async function usual(al, no, base = "") { try { const r = await fetch(`${base}rec/usual/${al}.json`); return r.ok ? ((await r.json())[no] || []).map(([from, to, m]) => ({ from, to, time: hhmm(m) })) : []; } catch { return []; } }
