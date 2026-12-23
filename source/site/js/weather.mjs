// The official airport observations (METAR), from the public archive Iowa State University keeps. Turned into plain words, nothing added.
export const SOURCE = "https://mesonet.agron.iastate.edu/request/download.phtml";
const API = "https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py";
export const url = (station, from, to) => `${API}?station=${station}&data=metar,vsby,sknt,gust,wxcodes,skyc1,skyc2,skyc3,skyc4,skyl1,skyl2,skyl3,skyl4&sts=${from.toISOString().slice(0, 16)}Z&ets=${to.toISOString().slice(0, 16)}Z&tz=Etc/UTC&format=onlycomma&latlon=no&missing=empty&trace=0.0001&report_type=3&report_type=4`;

// Local clock time at an airport to a real moment, daylight time included.
export function moment(date, time, tz) {
  const want = Date.parse(`${date}T${time}:00Z`); let t = want;
  for (let i = 0; i < 3; i++) t += want - Date.parse(local(new Date(t), tz).replace(" ", "T") + ":00Z");
  return new Date(t);
}
export function local(d, tz) { const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`; }
export const clock = (d, tz) => new Intl.DateTimeFormat("en-US", { timeZone: tz, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d).replace(",", "").replace("\u202f", " ");

const WORD = [[/FZRA|FZDZ/, "freezing rain"], [/PL|IC\b/, "ice pellets"], [/BLSN|DRSN/, "blowing snow"], [/SN|SG/, "snow"], [/TS/, "thunderstorm"], [/GR|GS/, "hail"], [/SQ|FC/, "squall"], [/RA|DZ|UP/, "rain"], [/FZFG/, "freezing fog"], [/FG/, "fog"], [/VA/, "volcanic ash"], [/DS|SS|DU|SA/, "dust"], [/FU|HZ/, "haze"], [/BR/, "mist"]];
export function sky(codes) {
  const out = []; for (const c of codes.split(/\s+/).filter(x => x && !x.startsWith("VC"))) { const w = WORD.find(([r]) => r.test(c)); if (!w) continue; let t = w[1]; if (/^\+/.test(c) && !/fog|mist|haze/.test(t)) t = "heavy " + t; else if (/^-/.test(c) && /snow|rain/.test(t) && !/freezing/.test(t)) t = "light " + t; if (/RASN|SNRA/.test(c)) t = (c[0] === "-" ? "light " : c[0] === "+" ? "heavy " : "") + "rain and snow"; if (/TS/.test(c) && /RA/.test(c)) t = (c[0] === "+" ? "heavy " : "") + "thunderstorm with rain"; if (!out.includes(t)) out.push(t); }
  return out;
}
export function parse(csv) {
  const [h, ...L] = csv.trim().split("\n"), K = h.split(","); if (!K.includes("metar")) throw new Error("not a weather record");
  const num = x => x === "" || x === undefined ? null : +x;
  return L.map(l => { const v = l.split(","), r = Object.fromEntries(K.map((k, i) => [k, v[i]])); let ceil = null;
    for (let i = 1; i < 5; i++) if (/BKN|OVC|VV/.test(r["skyc" + i] || "") && r["skyl" + i] !== "") { const f = +r["skyl" + i]; if (ceil === null || f < ceil) ceil = f; }
    return { at: new Date(r.valid.replace(" ", "T") + "Z"), vis: num(r.vsby), wind: num(r.sknt), gust: num(r.gust), sky: sky(r.wxcodes || ""), codes: r.wxcodes || "", ceil, raw: (r.metar || "").replace(/ \$$/, "") }; }).filter(r => r.raw && !isNaN(r.at)).sort((a, b) => a.at - b.at);
}
const FR = [[.0625, "1/16"], [.125, "1/8"], [.1875, "3/16"], [.25, "1/4"], [.3125, "5/16"], [.375, "3/8"], [.5, "1/2"], [.625, "5/8"], [.75, "3/4"], [.875, "7/8"]];
export const miles = v => { if (v === null) return ""; const n = Math.floor(v), f = v - n, x = FR.find(a => Math.abs(a[0] - f) < .032); if (v < .06) return "0 miles"; const s = x ? (n && v < 4 ? `${n} ${x[1]}` : n ? String(Math.round(v)) : x[1]) : String(Math.round(v)); return s + (v <= 1 ? " mile" : " miles"); };
const mph = k => Math.round(k * 1.15078);
const HARD = /snow|freezing|ice|thunder|hail|squall|heavy|volcanic|dust/;
export const bad = r => r.sky.some(s => HARD.test(s)) || (r.vis !== null && r.vis < 1) || (r.ceil !== null && r.ceil < 500) || (r.gust ?? 0) >= 35 || (r.wind ?? 0) >= 27;
// Counts and extremes only. If the window was calm it says so.
export function sum(rows) {
  const n = rows.length; if (!n) return null;
  const has = re => rows.filter(r => r.sky.some(s => re.test(s))).length, out = [], pick = [[/snow/, "Snow"], [/freezing rain|ice pellets/, "Freezing rain or ice"], [/thunder/, "Thunderstorms"], [/hail/, "Hail"], [/fog/, "Fog"], [/rain/, "Rain"], [/dust|haze|volcanic/, "Dust or haze"]];
  for (const [re, t] of pick) { const c = has(re); if (c && out.length < 3 && !(t === "Rain" && out.length > 1)) out.push(`${t} in ${c} of ${n} reports`); }
  const vis = Math.min(...rows.map(r => r.vis ?? 99)), ceil = Math.min(...rows.map(r => r.ceil ?? 1e6)), gust = Math.max(...rows.map(r => r.gust ?? 0)), wind = Math.max(...rows.map(r => r.wind ?? 0));
  if (vis < 3) out.push(`visibility down to ${miles(vis)}`);
  if (ceil < 1000) out.push(`cloud base as low as ${Math.round(ceil).toLocaleString("en-US")} feet`);
  if (gust >= 25) out.push(`gusts to ${mph(gust)} mph`); else if (wind >= 22) out.push(`winds to ${mph(wind)} mph`);
  const b = rows.filter(bad).length, s = out.length ? out.map((x, i) => i ? x[0].toLowerCase() + x.slice(1) : x).join(", ") + "." : `No rain, snow, fog or strong wind in ${n} reports.`;
  return { n, bad: b, helps: b > 0, text: s[0].toUpperCase() + s.slice(1), worst: [...rows].sort((a, c) => score(c) - score(a))[0] };
}
const score = r => (r.sky.some(s => HARD.test(s)) ? 4 : 0) + (r.vis !== null ? Math.max(0, 3 - r.vis) : 0) + (r.ceil !== null && r.ceil < 1000 ? (1000 - r.ceil) / 500 : 0) + Math.max(0, (r.gust ?? 0) - 20) / 10;
export const line = r => [r.sky.length ? r.sky.join(", ") : "", r.vis !== null ? miles(r.vis) : "", r.ceil !== null ? Math.round(r.ceil).toLocaleString("en-US") + " ft" : "", r.wind !== null ? mph(r.wind) + (r.gust ? " mph, gusts " + mph(r.gust) : " mph") : ""];
// From two hours before the planned departure until the plane really left, at most 72 hours, on the hour plus the specials that mattered.
export const span = (plan, real) => { const a = new Date(plan.getTime() - 2 * 36e5), end = real || new Date(); return [a, new Date(Math.min(Math.max(end.getTime(), plan.getTime() + 36e5), a.getTime() + 72 * 36e5))]; };
// The archive answers one question at a time, so a busy signal is waited out, never hammered.
export async function record(station, from, to, get = fetch, wait = ms => new Promise(r => setTimeout(r, ms))) {
  let r; for (let i = 0; i < 4; i++) { if (i) await wait(1500 * i); r = await get(url(station, from, to)); if (r.status !== 429 && r.status !== 503) break; } if (!r.ok) throw new Error("weather " + r.status); return parse(await r.text());
}
// At most `max` lines for the page: the bad ones first, then spread evenly, always in time order.
export function choose(rows, max) { if (rows.length <= max) return rows; const b = rows.filter(bad), rest = rows.filter(r => !bad(r)), take = (a, n) => a.length <= n ? a : Array.from({ length: n }, (_, i) => a[Math.round(i * (a.length - 1) / (n - 1 || 1))]); const x = take(b, Math.min(b.length, Math.ceil(max * .8))); return [...new Set([...x, ...take(rest, max - x.length)])].sort((p, q) => p.at - q.at); }
