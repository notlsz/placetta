import { unzip } from '../doc/unpack.js';
import { xlsx } from '../office.js';
import { zip } from '../zip.js';
import { nameOf, markBook, openBook, shown } from './book.js';
import { compare, heavy, undone } from './compare.js';
import { contract } from './contract.js';
import { sheets } from './sheet.js';
import { deck } from './slides.js';
import { markShow, openShow } from './show.js';
import { speech } from './local.js';
import { markWord, openWord } from './word.js';
import { rowsIn } from '../pro/heads.js';
import { ledger } from '../pro/ledger.js';
/**
 * One way in for every kind of paper. It takes the bytes of a file, reads it on the spot, and gives back what is wrong and a way to have the
 * same file again with red ink on it. No model, no network: a contract nobody may see stays where it is.
 *
 * { kind: text | slides | grid, marks: [{ id, k, w, say, fix, ... }], ms, save(say, fixed) }  A place is { p, a, b } in a text, { n, box } on a
 * slide and { s, r, c } in a table.
 */
const clean = s => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), X = s => clean(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
/** A plain Word file from paragraphs, one for one, for text that came out of a PDF or was pasted. */
export async function bare(P) {
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', PK = 'http://schemas.openxmlformats.org/package/2006', body = P.map(p => `<w:p>${p.title ? '<w:pPr><w:spacing w:after="240"/></w:pPr>' : '<w:pPr><w:spacing w:after="140"/></w:pPr>'}<w:r>${p.title ? '<w:rPr><w:b/><w:sz w:val="34"/></w:rPr>' : ''}<w:t xml:space="preserve">${X(p.text)}</w:t></w:r></w:p>`).join('');
  return zip([['[Content_Types].xml', `${HEAD}<Types xmlns="${PK}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`], ['_rels/.rels', `${HEAD}<Relationships xmlns="${PK}/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`], ['word/_rels/document.xml.rels', `${HEAD}<Relationships xmlns="${PK}/relationships"></Relationships>`], ['word/document.xml', `${HEAD}<w:document xmlns:w="${W}"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1300" w:bottom="1300" w:left="1300"/></w:sectPr></w:body></w:document>`]]);
}
const bytes = async b => new Uint8Array(await b.arrayBuffer()), tag = l => l.map((m, id) => ({ id, ...m }));
/** Names for marks where a kind means two things in two places. */
const text = async (d, name, own, ext = 'docx') => { const lang = speech(d.paras.map(p => p.text).join('\n'), own), { marks } = contract(d.paras, { lang }), l = tag(marks); return { kind: 'text', name, ext, paras: d.paras, marks: l, many: d.paras.reduce((n, p) => n + (p.text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0), 0), save: (say, fixed = false) => markWord(d, l.map(m => ({ ...m, text: say(m), fix: fixed ? m.fix : undefined }))) }; };

function slides(d, name, own) { const lang = speech(d.slides.flatMap(s => s.items.flatMap(o => o.paras?.map(p => p.text) ?? [])).join('\n'), own), l = tag(deck(d, { lang })); return { kind: 'slides', name, ext: 'pptx', slides: d.slides, ratio: d.ratio, marks: l, many: d.slides.length, save: (say, fixed = false) => markShow(d, l.map(m => ({ ...m, text: say(m), move: fixed ? m.move : undefined }))) }; }

/** The rows of a sheet the way somebody sees them. */
const rowsOf = (s, old, most = 2e5) => { const out = []; for (let r = 0; r < Math.min(s.height, most); r++) out.push(Array.from({ length: Math.min(s.width, 60) }, (_, c) => shown(s.get(r, c), old))); return out; };
/** What stands out in a journal, on the cells it is about. */
function booked(rows, s, o) {
  const x = ledger(rows, o); if (!x) return null; const at = x.at, first = rows.indexOf(x.head) + 1, line = e => e.l[0].i - 1, cell = (e, k) => { const c = at[k] ?? at.no ?? at.account, mine = e.l.map(x => x.i - 1); return { s, r: mine.find(r => String(rows[r]?.[c] ?? '').trim()) ?? mine[0], c, to: mine.at(-1) }; };
  const PUT = { unbal: ['credit', 3], twice: ['no', 3], day: ['date', 2], night: ['date', 2], self: ['ok', 3], back: ['posted', 2], round: ['debit', 1], under: ['debit', 2], pair: ['account', 2], who: ['user', 2], words: ['text', 2], blank: ['text', 1], swing: ['no', 3] }, out = []; for (const e of x.list) for (const y of e.why) { const [k, w] = PUT[y.k] ?? ['no', 1]; if (y.k === 'night' && e.why.some(z => z.k === 'day')) { const m = out.find(m => m.k === 'day' && m.r === line(e)); if (m) { m.k = 'night'; m.say = { ...m.say, at: y.at }; } continue; } const { k: _, w: _w, ...say } = y; out.push({ also: y.k === 'self' ? at.user : y.k === 'unbal' ? at.debit : undefined, k: y.k === 'twice' ? 'booked' : y.k, w, ...cell(e, k), say }); }
  // a number that is missing is written where it should have been
  const all = rows.map((r, i) => [String(r[at.no] ?? '').trim(), i]); for (const g of x.gaps.slice(0, 12)) { const n = /^(.*?)(\d+)$/.exec(g), next = all.find(([v], i) => i >= first && v > g && v.length === g.length && v.startsWith(n?.[1] ?? '')); const r = next ? Math.max(first, next[1] - 1) : 0; if (next) out.push({ k: 'jump', w: 2, s, r, c: at.no, to: r, say: { n: next[0], miss: g } }); }
  return { marks: out.sort((a, b) => a.r - b.r || a.c - b.c), lines: x.lines, entries: x.entries, at };
}
async function grid(d, name, { region, off, only }) {
  const l = [], extra = []; let many = 0, book = null; d.sheets.forEach((s, i) => { if (s.hidden) return; many += s.cells.size; if (s.width > 60 || s.height > 2e5) return; const rows = rowsOf(s, d.old), x = booked(rows, i, { region, off }); if (x) { book = { ...x, s: i }; extra.push(...x.marks); } }); l.push(...sheets(d), ...extra); if (only) l.splice(0, l.length, ...only); const marks = tag(l.sort((a, b) => a.s - b.s || a.r - b.r || a.c - b.c).map(m => ({ ...m, cell: `${nameOf(m.c)}${m.r + 1}` })));
  return { kind: 'grid', name, ext: 'xlsx', book, sheets: d.sheets.map(s => ({ name: s.name, hidden: s.hidden, height: s.height, width: s.width, get: (r, c) => shown(s.get(r, c), d.old), how: (r, c) => typeof s.get(r, c)?.v === 'number' ? 'n' : '', f: (r, c) => s.get(r, c)?.f })), marks, many, save: (say, fixed = false, words = {}) => markBook(d, marks.map(m => ({ ...m, text: say(m), fix: fixed ? m.fix : undefined })), words) };
}

/** What the other side changed. `before` is what went out, `now` what came back; changes marked in it are taken as said. */
export async function held(before, now, { name = '', lang = 'en' } = {}) {
  const A = await opened(before), B = await opened(now), t0 = performance.now(), told = B.d ? /<(?:\w+:)?(?:ins|del|moveFrom|moveTo)\b[^>]*(?:\w+:)?author=/.test(B.d.xml) : false, was = A.paras.map(p => p.text), is = B.paras.map(p => p.text);
  let quiet; if (told) { const z = { ...B.d.z, text: n => n === B.d.file ? undone(B.d.xml) : B.d.z.text(n) }, base = openWord(z).paras.map(p => p.text); const l = compare(was, base), to = new Map(); base.forEach((t, i) => { const j = is.indexOf(t); if (j >= 0) to.set(i, j); }); quiet = l.map(c => ({ ...c, b: c.b == null ? null : to.get(c.b) ?? null })); } else quiet = compare(was, is);
  const marks = []; let last = -1; for (const c of quiet) { if (c.k === 'gone') { marks.push({ k: 'lost', w: 3, p: Math.max(0, last), a: 0, b: 0, say: { text: was[c.a].slice(0, 70) }, after: true }); continue; } if (c.b == null) continue; last = c.b; if (c.k === 'new') marks.push({ k: 'came', w: 3, p: c.b, a: 0, b: is[c.b].length, say: {} }); else if (c.k === 'moved' && !c.parts.length) marks.push({ k: 'moved', w: 1, p: c.b, a: 0, b: Math.min(is[c.b].length, 24), say: {} }); else for (const x of c.parts) marks.push({ k: 'silent', w: heavy(x), p: c.b, a: x.at, b: x.at + x.now.length, say: { was: x.was.trim(), now: x.now.trim() } }); }
  { let p = -1; const order = new Map(is.map((t, i) => [t, i])), went = new Map(quiet.filter(c => c.a != null && c.b != null).map(c => [c.a, c.b])); let k = 0; for (const c of quiet) if (c.k === 'gone') { p = -1; for (let i = c.a - 1; i >= 0 && p < 0; i--) p = went.get(i) ?? order.get(was[i]) ?? -1; const m = marks.filter(m => m.k === 'lost')[k++]; if (m) m.p = Math.max(0, p); } } const l = tag(marks.sort((a, b) => a.p - b.p || !!a.after - !!b.after || a.a - b.a)), d = B.d ?? openWord(unzip(await bytes(await bare(B.paras))));
  return { kind: 'text', pair: true, told, name, ext: 'docx', paras: B.paras, before: A.paras, marks: l, many: is.join(' ').split(/\s+/).length, ms: performance.now() - t0, save: say => markWord(d, l.map(m => ({ ...m, b: Math.max(m.b, m.a), text: say(m), fix: undefined }))) };
}
const opened = async x => { if (Array.isArray(x)) return { paras: x.map(t => typeof t === 'string' ? { text: t } : t) }; const d = openWord(unzip(x)); return { paras: d.paras, d }; };

/** A file with rows in it that is no workbook, as one. */
const asBook = async (rows, name) => openBook(unzip(await bytes(await xlsx(name || 'Sheet', rows))));
/**
 * @param b the bytes, or { paras }, or { rows }  @param o { name, lang, region, off, read } where `read` takes a PDF apart, if there is one
 */
export async function pen(b, { name = '', lang = 'en', region = 'GB', off, read } = {}) {
  const t0 = performance.now(), end = r => Object.assign(r, { ms: performance.now() - t0 });
  if (b.rows) return end(await grid(await asBook(b.rows, name), name, { region, off })); if (b.paras) { const d = openWord(unzip(await bytes(await bare(b.paras)))); d.paras.forEach((p, i) => { if (b.paras[i]?.title) p.title = true; }); const t = performance.now(), r = await text(d, name, lang); return Object.assign(r, { ms: performance.now() - t }); }
  if (b[0] === 0x50 && b[1] === 0x4b) { const z = unzip(b), kind = of(z); if (kind === 'word') return end(await text(openWord(z), name, lang)); if (kind === 'ppt') return end(slides(openShow(z), name, lang)); if (kind === 'xl') return end(await grid(openBook(z), name, { region, off })); }
  if (/\.(?:csv|tsv|tab)$/i.test(name)) { const rows = rowsIn(new TextDecoder().decode(b).replace(/^\ufeff/, '')); if (rows.length > 1) return end(await grid(await asBook(rows, name), name, { region, off })); }
  const r = await read?.(b, name); if (!r) throw Object.assign(new Error('Nothing to read in this file.'), { none: true }); const tables = (r.tables ?? []).filter(t => t.rows.length > 1); if ((r.kind === 'sheet' || !r.text?.trim()) && tables.length) return end(await grid(await asBook(tables.sort((x, y) => y.rows.length - x.rows.length)[0].rows, name), name, { region, off }));
  const paras = String(r.text ?? '').replace(/\r/g, '').split(/\n\s*\n/).flatMap(s => /^\s*(?:\d+(?:\.\d+)*[.)]?\s|[-•])/m.test(s) && s.split('\n').length > 2 && s.split('\n').every(l => l.length < 60) ? s.split('\n') : [s.replace(/[ \t]*\n[ \t]*/g, ' ')]).map(s => ({ text: s.replace(/[ \t]{2,}/g, ' ').trim() })).filter(p => p.text); if (!paras.length) throw Object.assign(new Error('Nothing to read in this file.'), { none: true }); return end(await text(openWord(unzip(await bytes(await bare(paras)))), name, lang));
}
/** What kind of Office file a zip is, by the part it begins with. */
function of(z) { const has = p => z.names.some(n => n.startsWith(p)); return has('word/') ? 'word' : has('ppt/') ? 'ppt' : has('xl/') ? 'xl' : ''; }
