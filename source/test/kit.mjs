import { readFileSync } from "node:fs"; import { createRequire } from "node:module"; const q = createRequire(import.meta.url);
export const lib = { pdf: q("../site/vendor/pdf-lib.min.js"), fontkit: q("../site/vendor/fontkit.min.js") };
const S = new URL("../site/", import.meta.url), rd = p => new Uint8Array(readFileSync(new URL(p, S)));
export const fonts = { r: rd("fonts/overpass-400.ttf"), b: rd("fonts/overpass-700.ttf") };
export const ports = Object.fromEntries(JSON.parse(readFileSync(new URL("js/airports.json", S), "utf8")).map(a => [a[0], { code: a[0], city: a[1].split(/[,(]/)[0].trim(), name: a[2], country: a[3], tz: a[4], station: a[5] }]));
export const files = async id => ["hotel", "dinner", "morning"].includes(id) ? { type: "image/jpeg", bytes: rd(`sample/${id}.jpg`) } : null;
export async function sea(on = true, f = { plan: "2026-12-20T16:10", real: "2026-12-21T13:35" }) { const wx = await import("../site/js/weather.mjs"), p = ports.SEA, [a, b] = wx.span(wx.moment(...f.plan.split("T"), p.tz), wx.moment(...f.real.split("T"), p.tz)), rows = wx.parse(readFileSync(new URL("sample/sea.csv", S), "utf8")).filter(r => r.at >= a && r.at <= b); return { code: "SEA", city: p.city, tz: p.tz, station: p.station, from: a, to: b, rows, s: wx.sum(rows), on }; }
