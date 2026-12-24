// Was it really the weather? Reads the airports' own hourly records around the planned departure and arrival.
import * as wx from "./weather.mjs";
export const HOURS = { u3: 3, h0: 2, h2: 3, h3: 4, h4: 6, h6: 9, h9: 14, none: 6 };
export async function sky(a, b, when, late, km, { record = wx.record, wait = ms => new Promise(r => setTimeout(r, ms)), now = new Date() } = {}) {
  const plan = wx.moment(...when.split("T"), a.tz), fly = (km / 850 + .6) * 36e5, d = (typeof late === "number" ? late / 60 : HOURS[late] ?? 4) * 36e5, H = 36e5, out = [];
  for (const [p, from, to] of [[a, +plan - 2 * H, +plan + d], [b, +plan + fly - 3 * H, +plan + fly + d]]) {
    if (out.length) await wait(1200); const o = { code: p.code, city: p.city, tz: p.tz, station: p.station, from: new Date(from), to: new Date(Math.min(to, +now)), rows: null, s: null, on: true };
    if (o.to > o.from) try { o.rows = (await record(p.station, o.from, o.to)).filter(r => +r.at >= from && +r.at <= to); o.s = wx.sum(o.rows); if (!o.s) o.rows = null; } catch {} out.push(o);
  }
  return out;
}
// Calm is calm. A day with some rain or low cloud, but nothing severe, is called mild.
export const grade = l => { const v = verdict(l); return v === "fine" && !l.every(o => /^No rain/.test(o.s.text)) ? "mild" : v; };
export const verdict = l => l.every(o => !o.s) ? "fail" : l.some(o => o.s?.helps) ? "bad" : l.every(o => o.s) ? "fine" : "half";
