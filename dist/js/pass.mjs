// What a boarding pass says. The square or striped code on every pass is the same short text (IATA's bar coded boarding pass), so one reader does for all airlines. Pure: no page code.
const T = s => s.trim(), cap = s => s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
export function person(raw) {
  let [last, first = ""] = T(raw).split("/").map(T); first = first.replace(/\s+(MR|MRS|MS|MISS|MSTR|DR|CHD|INF|MX)$/i, "").replace(/(?<=\w{2})(MR|MRS|MSTR|MISS)$/i, "");
  return cap([first, last].filter(Boolean).join(" "));
}
const iso = (y, n) => new Date(Date.UTC(y, 0, n)).toISOString().slice(0, 10);
// The pass has the day of the year and, usually, the last digit of the year it was issued. Otherwise it's the latest such day that isn't still ahead.
export function when(day, issued, today) {
  const Y = +today.slice(0, 4), soon = new Date(Date.parse(today) + 3 * 864e5).toISOString().slice(0, 10), ok = y => { const d = iso(y, day); return +d.slice(0, 4) === y && d <= soon; };
  if (/^\d{4}$/.test(issued)) { let y = Y; while (y % 10 !== +issued[0]) y--; if (day < +issued.slice(1) - 180) y++; if (ok(y)) return iso(y, day); }
  for (let y = Y + 1; y > Y - 5; y--) if (ok(y)) return iso(y, day); return "";
}
export function parse(text, today) {
  const s = String(text || "").replace(/^\]\w\d/, ""); if (!/^[MS][1-4]/.test(s) || s.length < 58) return null; const legs = [], n = +s[1], name = person(s.slice(2, 22)); let at = 23, issued = "";
  for (let i = 0; i < n; i++) {
    const g = s.slice(at, at + 37); if (g.length < 35) break; const from = g.slice(7, 10), to = g.slice(10, 13), air = T(g.slice(13, 16)), num = T(g.slice(16, 21)).replace(/^0+/, ""), day = +g.slice(21, 24), size = parseInt(g.slice(35, 37), 16) || 0;
    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || !(day >= 1 && day <= 366) || !/^[A-Z0-9]{2,3}$/.test(air)) break;
    if (!i) { const more = s.slice(at + 37, at + 37 + size), k = more.indexOf(">"); if (k > -1) issued = more.slice(k + 7, k + 11); }
    legs.push({ ref: T(g.slice(0, 7)), from, to, air: air.slice(0, 2), flight: `${air} ${num}`, day }); at += 37 + size;
  }
  if (!legs.length) return null; for (const l of legs) { l.date = when(l.day, issued, today); delete l.day; } return { name, legs };
}
// Several passes, one trip: everyone's name, and the way from the first airport to the last.
export function trip(passes) {
  const all = passes.filter(Boolean); if (!all.length) return null; const names = [...new Set(all.map(p => p.name).filter(Boolean))], legs = [];
  for (const l of all.flatMap(p => p.legs)) if (!legs.some(q => q.from === l.from && q.to === l.to && q.date === l.date)) legs.push(l); legs.sort((a, b) => a.date.localeCompare(b.date));
  let first = legs.find(l => !legs.some(q => q !== l && q.to === l.from && q.date <= l.date)) || legs[0], last = first; const seen = new Set([first]);
  for (let l; (l = legs.find(q => !seen.has(q) && q.from === last.to && Date.parse(q.date) - Date.parse(last.date) <= 864e5 * 1.5)) && l.to !== first.from; last = l) seen.add(l);
  return { names, ref: first.ref, from: first.from, to: last.to, via: last !== first, air: first.air, flight: first.flight, date: first.date };
}
