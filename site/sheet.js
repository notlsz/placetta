// Lays every crew-wall notice out on big sheets, like photographs in an album: each row has one height and fills the width, so everything lines up.
// The shop's picture and the buyer's print file both use this, so what you see is what you print.
import { HEADED } from './rules.js';
export const SHEETS = { big: [36, 48], small: [24, 36] };               // inches
export const EDGE = .55, HEAD = { big: 3.05, small: 2.05 };
const GAP = .28;                                                          // HEADED: two notices that are the sheet's own heading, the restaurant's paydays and its emergency numbers
const LEAST = { 'ca-whistle': 1, 'ca-safety': .75, city: 0 };                    // the state says the whistleblower notice keeps its full size, for its 14-point lettering
export const BOOKLET = new Set(['ca-wo5', 'ca-chem']);                  // hung as a booklet on letter paper: fourteen pages of wage order, and the notice for the cleaning shelf
const LOUD = 'crd-work edd us-mw crd-leave crd-preg us-lie us-userra city us-eeoc crd-trans sf-sick sf-parity'.split(' ');      // the bright ones go on top
const ORDER = ['en', 'es', 'zh', 'hant', 'vi', 'ko', 'tl', 'multi'];
export const onSheet = it => it.place === 'crew' && !BOOKLET.has(it.id) && !HEADED.has(it.id);

// one page: its size in inches and how small it may get before its text drops under `pt`
function pagesOf(items) {
  const out = [];
  for (const it of items) if (onSheet(it)) for (const f of it.files) {
    const g = it.link ? [[8.5, 11, 7, 0, 0]] : f.g, body = Math.min(...g.filter(Boolean).map(p => p[2]));       // a city that only links to its notice gets a full letter-size spot for it
    g.forEach((p, i) => p && out.push({ id: it.id, key: f.key, i, lang: f.as ?? f.lang, link: !!it.link, w: p[0], h: p[1], body, box: p }));
  }
  return out;
}
const need = (p, pt) => Math.max(pt / p.body, LEAST[p.id] ?? 0) * p.h;

// Rows for one block of pages: the shortest arrangement in which every page keeps its text at `pt` or more and every row fits the width.
function rows(pages, pt, W) {
  const s = pages.map((p, n) => ({ p, n, r: need(p, pt) })).sort((x, y) => y.r - x.r || x.n - y.n), best = [{ h: 0 }];
  for (let e = 1; e <= s.length; e++) {
    best[e] = { h: Infinity };
    for (let b = e - 1, sum = 0; b >= 0; b--) {
      sum += s[b].p.w / s[b].p.h; const room = W - GAP * (e - b - 1); if (s[b].r * sum > room) { if (sum * s[e - 1].r > room) break; continue; }
      if (best[b].h + s[b].r + GAP < best[e].h) best[e] = { h: best[b].h + s[b].r + GAP, from: b, least: s[b].r, most: Math.max(s[b].r, Math.min(room / sum, Math.min(...s.slice(b, e).map(x => x.p.h)) * 1.12)) };
    }
  }
  if (best[s.length].h === Infinity) return null;
  const out = []; for (let e = s.length; e > 0; e = best[e].from) out.unshift({ least: best[e].least, most: best[e].most, items: s.slice(best[e].from, e).map(x => x.p) });
  return { h: best[s.length].h - GAP, rows: out };
}
const fit = (blocks, pt, W, H) => { let h = 0; const out = []; for (const b of blocks) { const r = rows(b.pages, pt, W); if (!r) return null; h += r.h + (out.length ? GAP * 2 : 0); out.push(r); } return h <= H ? { h, out } : null; };
// spare height goes to the rows, all growing at the same rate until each fills the width
function grow(rs, room) {
  let lo = 1, hi = 3; const at = c => rs.reduce((q, r) => q + Math.min(r.most, r.least * c), 0);
  if (at(hi) > room) { for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (at(m) <= room) lo = m; else hi = m; } } else lo = hi;
  rs.forEach(r => { r.h = Math.min(r.most, r.least * lo); });
}

export function layout(items, size = 'big', { floor = 6.8, loud = LOUD } = {}) {
  const [sw, sh] = SHEETS[size], W = sw - 2 * EDGE, H = sh - 2 * EDGE - HEAD[size], all = pagesOf(items);
  const langs = ORDER.filter(l => all.some(p => p.lang === l)), blocks = [];
  for (const l of langs) {                                                // a language that is too much for one sheet is cut into as few as will do
    const ps = all.filter(p => p.lang === l); let n = 1, parts;
    for (; ; n++) { parts = split(ps, n); if (parts.every(b => fit([{ pages: b }], floor, W, H)) || n > 9) break; }
    parts.forEach((pages, i) => blocks.push({ lang: l, pages, part: i, of: parts.length }));
  }
  const sheets = [];
  for (const b of blocks) {                                               // two short languages share a sheet when both stay readable
    const s = sheets.find(x => fit([...x, b], floor, W, H)); if (s && blocks.length > 1) s.push(b); else sheets.push([b]);
  }
  return sheets.map((bs, n) => {
    let lo = floor, hi = 14, best = fit(bs, lo, W, H) ?? fit(bs, 0, W, 1e9);
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, f = fit(bs, m, W, H); if (f) { best = f; lo = m; } else hi = m; }
    const score = x => x.items.reduce((q, p) => q + (!p.i && loud.includes(p.id) ? loud.length - loud.indexOf(p.id) : 0), 0) / x.items.length;
    const rank = p => { const k = loud.indexOf(p.id); return k < 0 ? 99 : k; }; best.out.forEach(r => r.rows.forEach(x => x.items.sort((p, q) => rank(p) - rank(q) || (p.key < q.key ? -1 : p.key > q.key ? 1 : p.i - q.i))));      // bright ones first, pages of one notice side by side
    const rs = best.out.flatMap((r, i) => r.rows.map(x => ({ ...x, block: i })).sort((x, y) => score(y) - score(x))), seams = rs.filter((r, k) => k && rs[k - 1].block !== r.block).length;
    grow(rs, H - GAP * (rs.length - 1) - GAP * seams); const tall = rs.reduce((q, r) => q + r.h, 0) + GAP * (rs.length - 1 + seams), extra = rs.length > 1 ? Math.min(.5, (H - tall) / (rs.length - 1)) : 0;
    let y = EDGE + HEAD[size]; const put = [];
    rs.forEach((r, k) => {
      if (k && rs[k - 1].block !== r.block) y += GAP; const wide = r.items.reduce((q, p) => q + r.h * p.w / p.h, 0), n = r.items.length - 1, g = n ? (W - wide) / n : 0; let x = EDGE;
      for (const p of r.items) { const w = r.h * p.w / p.h; put.push({ id: p.id, key: p.key, i: p.i, link: p.link, x, y, w, h: r.h, scale: r.h / p.h, pt: p.body * r.h / p.h, box: p.box }); x += w + g; }
      y += r.h + GAP + extra;
    });
    return { no: n + 1, w: sw, h: sh, edge: EDGE, head: HEAD[size], langs: [...new Set(bs.map(b => b.lang))], part: bs[0].part, of: bs[0].of, pt: Math.min(...put.map(p => p.pt)), used: tall / H, put };
  });
}
// n parts of about the same area, never splitting one notice
function split(ps, n) {
  if (n === 1) return [ps];
  const docs = []; for (const p of ps) { const d = docs.find(x => x.key === p.key); if (d) { d.pages.push(p); d.a += p.w * p.h; } else docs.push({ key: p.key, pages: [p], a: p.w * p.h }); }
  const bins = Array.from({ length: n }, () => ({ a: 0, docs: [] })); [...docs].sort((x, y) => y.a - x.a).forEach(d => { const b = bins.reduce((m, x) => x.a < m.a ? x : m); b.a += d.a; b.docs.push(d); });
  return bins.filter(b => b.docs.length).map(b => docs.filter(d => b.docs.includes(d)).flatMap(d => d.pages));
}
