import { unent } from '../pages.js';
import { unzip } from './unpack.js';
/** What is in the files an office sends around: Word, Excel, PowerPoint and OpenDocument, as text and tables. */
const TAG = /<(\/?)(?:[\w.-]+:)?([\w.-]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[?!][^>]*>|([^<]+)/g;
/** Walks through XML and tells what opens, what closes and what stands in between. Names come without what is in front of the colon. */
/** Set when a file holds more than anybody reads. Such files are made to stop whoever opens them, or by a machine that forgot to stop. */
let cut = false; const ROWS = 2e5, COLS = 2e3, CELLS = 4e6;
export function sax(x, on) { const re = new RegExp(TAG); let n = 0; for (let m; (m = re.exec(x));) { if (on.stop || ++n > 3e7) { cut = true; return; } if (m[6] != null) on.text?.(unent(m[6])); else if (m[5] != null) on.text?.(m[5]); else if (m[2]) { if (m[1]) on.close?.(m[2]); else { on.open?.(m[2], m[3]); if (m[4]) on.close?.(m[2], true); } } } }
const SEEN = new Map(); export const attr = (s, k) => { let re = SEEN.get(k); if (!re) SEEN.set(k, re = new RegExp(`(?:^|\\s)(?:[\\w.-]+:)?${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)); const m = re.exec(s); return m ? unent(m[1] ?? m[2]) : undefined; };
export const links = (z, file) => { const i = file.lastIndexOf('/'), dir = file.slice(0, i + 1), out = new Map(); for (const m of z.text(`${dir}_rels/${file.slice(i + 1)}.rels`).matchAll(/<(?:\w+:)?Relationship\s([^>]*)>/g)) { const t = attr(m[1], 'Target') ?? '', p = []; for (const s of (t[0] === '/' ? t.slice(1) : dir + t).split('/')) s === '..' ? p.pop() : s !== '.' && p.push(s); out.set(attr(m[1], 'Id'), { to: p.join('/'), type: (attr(m[1], 'Type') ?? '').split('/').pop(), url: attr(m[1], 'TargetMode') === 'External' ? t : null }); } return out; };
/** The part a file starts with. It has another name in files that did not come from Microsoft. */
export const main = (z, guess) => z.has(guess) ? guess : [...links({ text: () => z.text('_rels/.rels') }, 'x').values()].find(r => r.type === 'officeDocument')?.to ?? guess;
const tidy = s => s.replace(/[ \t\u00a0]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

// ───────────── numbers
const DAY = 864e5, pad = n => String(n).padStart(2, '0');
/** A day counted from the start of 1900 or 1904, the way a person writes it down. */
export function dated(n, from1904 = false) { if (!(n > -1 && n < 2958466)) return String(n); if (n < 1) { const s = Math.round(n * 86400); return `${pad(s / 3600 | 0)}:${pad((s / 60 | 0) % 60)}${s % 60 ? `:${pad(s % 60)}` : ''}`; } const day = Math.floor(n), s = Math.round((n - day) * 86400), d = new Date((day + (from1904 ? 1462 : 0) - (!from1904 && day < 60 ? 25568 : 25569)) * DAY + s * 1000), iso = d.toISOString(); return s ? `${iso.slice(0, 10)} ${iso.slice(11, s % 60 ? 19 : 16)}` : iso.slice(0, 10); }
/** Whether a way of writing numbers means a date, a share of a hundred, or neither. */
export function meaning(id, code) { if (id >= 14 && id <= 22 || id >= 27 && id <= 36 || id >= 45 && id <= 47 || id >= 50 && id <= 58) return 'date'; if (id === 9 || id === 10) return 'share'; if (!code) return ''; const s = code.split(';')[0].replace(/"[^"]*"|\\.|_.|\*.|\[(?!h|m|s)[^\]]*\]/gi, ''); return /[ymdhs年月日]/i.test(s) && !/^general$/i.test(s.trim()) && !/[#0?]/.test(s.replace(/[ymdhs]+[^#?]*/gi, '')) ? 'date' : s.includes('%') ? 'share' : ''; }
export const number = (v, how, from1904) => { const n = +v; if (v === '' || !Number.isFinite(n)) return String(v); if (how === 'date') return dated(n, from1904); if (how === 'share') return `${+(n * 100).toPrecision(12)}%`; return String(+n.toPrecision(15)); };
const column = r => { let n = 0; for (const c of r) { const k = c.charCodeAt(0); if (k < 65 || k > 90) break; n = n * 26 + k - 64; } return n - 1; };
/** Empty rows at the end and empty columns on the right are not part of a table. */
export const trim = rows => { while (rows.length && !rows.at(-1)?.some(c => c !== '' && c != null)) rows.pop(); const w = rows.reduce((m, r) => { let k = r?.length ?? 0; while (k && (r[k - 1] === '' || r[k - 1] == null)) k--; return Math.max(m, k); }, 0); const all = rows.length * w <= CELLS; if (!all) cut = true; return Array.from(rows, r => Array.from({ length: all ? w : Math.min(w, r?.length ?? 0) }, (_, i) => r?.[i] ?? '')); };

export function xlsx(z) {
  const book = main(z, 'xl/workbook.xml'), wb = z.text(book), to = links(z, book), of = type => [...to.values()].find(r => r.type === type)?.to, old = /<(?:\w+:)?workbookPr\s[^>]*date1904\s*=\s*["'](?:1|true)/.test(wb), words = [], forms = new Map(), styles = [];
  { let cur = null, on = false, sound = 0; sax(z.text(of('sharedStrings') ?? 'xl/sharedStrings.xml'), { open: n => { if (n === 'si') cur = ''; else if (n === 't') on = !sound; else if (n === 'rPh') sound++; }, close: n => { if (n === 'si') { words.push(cur); cur = null; } else if (n === 't') on = false; else if (n === 'rPh') sound--; }, text: s => { if (on && cur != null) cur += s; } }); }
  { let on = false; sax(z.text(of('styles') ?? 'xl/styles.xml'), { open: (n, a) => { if (n === 'numFmt') forms.set(+attr(a, 'numFmtId'), attr(a, 'formatCode')); else if (n === 'cellXfs') on = true; else if (n === 'xf' && on) { const id = +(attr(a, 'numFmtId') ?? 0); styles.push(meaning(id, forms.get(id))); } }, close: n => { if (n === 'cellXfs') on = false; } }); }
  const tables = []; for (const m of wb.matchAll(/<(?:\w+:)?sheet\s([^>]*)>/g)) {
    const file = to.get(attr(m[1], 'id'))?.to, rows = []; if (!file || !z.has(file)) continue; let r = -1, c = -1, how = '', kind = '', v = '', f = '', on = false, sum = false, sound = 0;
    const this_ = {}; sax(z.text(file), Object.assign(this_, {
      open: (n, a) => { if (n === 'row') { r = attr(a, 'r') ? +attr(a, 'r') - 1 : r + 1; c = -1; if (r >= ROWS) this_.stop = true; } else if (n === 'c') { const at = attr(a, 'r'); c = at ? column(at) : c + 1; kind = attr(a, 't') ?? 'n'; how = styles[+(attr(a, 's') ?? 0)] ?? ''; v = f = ''; } else if (n === 'f') sum = true; else if (n === 'v' || n === 't') on = !sound; else if (n === 'rPh') sound++; },
      close: n => { if (n === 'v' || n === 't') on = false; else if (n === 'f') sum = false; else if (n === 'rPh') sound--; else if (n === 'c' && (v !== '' || f) && r >= 0) if (r >= ROWS || c >= COLS) cut = true; else (rows[r] ??= [])[c] = v === '' ? `=${f}` : kind === 's' ? words[+v] ?? '' : kind === 'b' ? v === '1' ? 'TRUE' : 'FALSE' : kind === 'n' ? number(v, how, old) : v; }, text: s => { if (on) v += s; else if (sum) f += s; },
    }));
    tables.push({ name: attr(m[1], 'name') ?? '', rows: trim(rows), ...(/hidden/i.test(attr(m[1], 'state') ?? '') ? { hidden: true } : {}) });
  }
  return { kind: 'sheet', tables };
}

// ───────────── words
const ROMAN = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']], roman = n => { let s = ''; for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; } return s; }, letter = n => { let s = ''; for (; n > 0; n = (n - 1) / 26 | 0) s = String.fromCharCode(97 + (n - 1) % 26) + s; return s; };
const counted = (n, f) => ({ lowerLetter: letter, upperLetter: k => letter(k).toUpperCase(), lowerRoman: roman, upperRoman: k => roman(k).toUpperCase(), decimalZero: k => pad(k), none: () => '' }[f] ?? String)(n);
/** The numbers in front of paragraphs are nowhere in the text of a Word file, only the rules for them. In a contract they matter. */
function numbers(z, file) {
  const kinds = new Map(), of = new Map(), at = new Map(); let k = null, l = null, num = null; sax(z.text(file), { open: (n, a) => { if (n === 'abstractNum') kinds.set(attr(a, 'abstractNumId'), k = []); else if (n === 'num') of.set(num = attr(a, 'numId'), { by: null, from: {} }); else if (n === 'abstractNumId' && num && !of.get(num).by) of.get(num).by = attr(a, 'val'); else if (n === 'lvl' && k && !num) k[+attr(a, 'ilvl')] = l = { start: 1, form: 'decimal', text: '' }; else if (n === 'lvlOverride' && num) l = { at: +attr(a, 'ilvl') }; else if (n === 'startOverride' && num) of.get(num).from[l?.at ?? 0] = +attr(a, 'val'); else if (l && n === 'start') l.start = +attr(a, 'val'); else if (l && n === 'numFmt') l.form = attr(a, 'val'); else if (l && n === 'lvlText') l.text = attr(a, 'val') ?? ''; }, close: n => { if (n === 'abstractNum') k = null; if (n === 'num') num = null; if (n === 'lvl') l = null; } });
  return (id, level) => { const o = of.get(id), list = o && kinds.get(o.by), x = list?.[level]; if (!x) return ''; if (x.form === 'bullet') return `${'  '.repeat(level)}- `; const key = o.by, c = at.get(key) ?? []; at.set(key, c); if (o.from[level] != null && !o.used?.[level]) { (o.used ??= {})[level] = true; c[level] = o.from[level] - 1; } c[level] = (c[level] ?? x.start - 1) + 1; c.length = level + 1; const s = x.text.replace(/%(\d)/g, (_, d) => counted(c[d - 1] ??= list[d - 1]?.start ?? 1, list[d - 1]?.form)); return s ? `${s} ` : ''; };
}
/** A table as lines, one for each row, with a bar between the cells. */
const grid = rows => { const w = Math.max(0, ...rows.map(r => r.length)); return w === 1 ? rows.map(r => r[0]).filter(Boolean).join('\n') : rows.map(r => r.map(c => c.replace(/\s*\n\s*/g, ' / ')).join(' | ')).join('\n'); };
function body(xml, { style = new Map(), count = () => '', notes = null } = {}) {
  const out = [], stack = [out]; let p = null, on = false, lvl = -1, num = null, skip = 0, inP = false, gone = 0; const put = s => stack.at(-1).push(s), tables = [];
  sax(xml.replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, ''), {
    open: (n, a) => {
      if (n === 'moveFrom') gone++; if (gone) return; if (n === 'p') { if (p != null && p.trim()) put(p); p = ''; lvl = -1; num = null; inP = true; } else if (n === 'pPr') skip++; else if (n === 't') on = true; else if (n === 'tab' && !skip) p = (p ?? '') + '\t'; else if ((n === 'br' || n === 'cr') && !skip) p = (p ?? '') + '\n'; else if (n === 'noBreakHyphen') p += '-'; else if (n === 'sym') p += '•';
      else if (n === 'pStyle') { const s = style.get(attr(a, 'val')); if (s) { if (s.level != null) lvl = s.level; if (s.num) num ??= { ...s.num }; } } else if (n === 'outlineLvl') lvl = +attr(a, 'val'); else if (n === 'ilvl') num = { ...num, level: +attr(a, 'val') }; else if (n === 'numId') num = { ...num, id: attr(a, 'val') };
      else if (n === 'footnoteReference' || n === 'endnoteReference') { if (notes) p += `[${n[0] === 'e' ? 'e' : ''}${attr(a, 'id')}]`; }
      else if (n === 'tbl') { if (p?.trim()) { put(p); p = ''; } tables.push([]); } else if (n === 'tr') tables.at(-1)?.push([]); else if (n === 'tc') stack.push([]);
    },
    close: n => {
      if (n === 'moveFrom') { gone--; return; } if (gone) return; if (n === 't') on = false; else if (n === 'pPr') skip--;
      else if (n === 'p') { if (p != null && p.trim()) put(`${num?.id && num.id !== '0' ? count(num.id, num.level ?? 0) : ''}${lvl >= 0 && lvl < 9 && !tables.length ? `${'#'.repeat(Math.min(6, lvl + 1))} ` : ''}${p.replace(/^\n+|\s+$/g, '')}`); else if (inP) put(''); p = null; inP = false; }
      else if (n === 'tc') { const c = stack.pop(); tables.at(-1)?.at(-1)?.push(c.filter(x => x !== '').join('\n').trim()); } else if (n === 'tbl') { const g = grid(tables.pop()); if (g) put(`\n${g}\n`); }
    }, text: s => { if (on) p = (p ?? '') + s; },
  });
  return out.join('\n');
}
/** What a Word file says about its paragraphs before the first of them: which are headings, and how they are counted. */
export function wordy(z) {
  const file = main(z, 'word/document.xml'), to = [...links(z, file).values()], of = type => to.filter(r => r.type === type && z.has(r.to)).map(r => r.to), style = new Map(); let id = null;
  sax(z.text(of('styles')[0] ?? 'word/styles.xml'), { open: (n, a) => { if (n === 'style') style.set(id = attr(a, 'styleId'), {}); else if (id) { const s = style.get(id); if (n === 'name') { const m = /^heading (\d)|^(title)$/i.exec(attr(a, 'val') ?? ''); if (m) s.level = m[2] ? 0 : +m[1] - 1; } else if (n === 'numId') s.num = { ...s.num, id: attr(a, 'val') }; else if (n === 'ilvl') s.num = { ...s.num, level: +attr(a, 'val') }; else if (n === 'basedOn') s.on = attr(a, 'val'); } }, close: n => { if (n === 'style') id = null; } });
  for (const s of style.values()) for (let b = style.get(s.on), i = 0; b && i < 8; b = style.get(b.on), i++) { s.level ??= b.level; s.num ??= b.num; }
  return { file, of, style, count: numbers(z, of('numbering')[0] ?? 'word/numbering.xml') };
}
export function docx(z) {
  const { file, of, style, count } = wordy(z), o = { style, count, notes: true }, text = body(z.text(file), o), once = l => [...new Set(l.map(f => tidy(body(z.text(f)))).filter(s => /\p{L}/u.test(s)))].join('\n'), top = once(of('header')), foot = once(of('footer')), more = [];
  for (const [type, tag, e] of [['footnotes', 'footnote', ''], ['endnotes', 'endnote', 'e']]) for (const f of of(type)) for (const m of z.text(f).matchAll(new RegExp(`<(?:\\w+:)?${tag}\\s([^>]*)>([\\s\\S]*?)</(?:\\w+:)?${tag}>`, 'g'))) { const s = tidy(body(m[2])); if (s && !attr(m[1], 'type')) more.push(`[${e}${attr(m[1], 'id')}] ${s}`); }
  const said = of('comments').flatMap(f => [...z.text(f).matchAll(/<(?:\w+:)?comment\s([^>]*)>([\s\S]*?)<\/(?:\w+:)?comment>/g)].map(m => `- ${attr(m[1], 'author') ?? ''}: ${tidy(body(m[2])).replace(/\n+/g, ' ')}`));
  return { kind: 'doc', text: tidy([top && `(At the top of every page: ${top.replace(/\n+/g, ' / ')})\n`, text, more.length && `\nNotes\n${more.join('\n')}`, said.length && `\nComments in the margin\n${said.join('\n')}`, foot && `\n(At the bottom of every page: ${foot.replace(/\n+/g, ' / ')})`].filter(Boolean).join('\n')) };
}
export function pptx(z) {
  const file = main(z, 'ppt/presentation.xml'), to = links(z, file), order = [...z.text(file).matchAll(/<(?:\w+:)?sldId\s([^>]*)>/g)].map(m => to.get(/r:id\s*=\s*["']([^"']+)/.exec(m[1])?.[1] ?? '')?.to).filter(f => f && z.has(f)), slides = order.length ? order : z.names.filter(n => /slides\/slide\d+\.xml$/.test(n)).sort((a, b) => +/(\d+)\.xml/.exec(a)[1] - +/(\d+)\.xml/.exec(b)[1]);
  const text = slides.map((f, i) => { const said = [...links(z, f).values()].find(r => r.type === 'notesSlide')?.to, notes = said && z.has(said) ? tidy(body(z.text(said).replace(/<a:fld[\s\S]*?<\/a:fld>/g, ''))) : ''; return `Slide ${i + 1}\n${tidy(body(z.text(f)))}${notes ? `\n(Notes for the speaker: ${notes})` : ''}`; }); return { kind: 'slides', pages: slides.length, text: text.join('\n\n') };
}

// ───────────── OpenDocument, from LibreOffice and others
export function odf(z) {
  const x = z.text('content.xml'), kind = z.text('mimetype'), show = /presentation/.test(kind), counts = new Map(), tables = [], out = [], said = [], lists = []; let p = null, held = null, note = null, t = null, row = null, cell = null, mute = 0, slide = 0, fresh = false, look = null;
  for (const y of [z.text('styles.xml'), x.slice(0, Math.max(0, x.indexOf('<office:body')))]) sax(y, { open: (n, a) => { if (n === 'list-style') counts.set(attr(a, 'name'), look = []); else if (n === 'list-level-style-number' && look) look[+attr(a, 'level')] = attr(a, 'num-format') || '1'; }, close: n => { if (n === 'list-style') look = null; } });
  const add = s => (note?.l ?? (cell ? cell.said : out)).push(s), mark = () => { if (!lists.length || !fresh) return lists.length ? '  '.repeat(lists.length) : ''; fresh = false; const l = lists.at(-1), f = counts.get(l.name)?.[lists.length]; return `${'  '.repeat(lists.length - 1)}${f ? `${counted(l.n, { a: 'lowerLetter', A: 'upperLetter', i: 'lowerRoman', I: 'upperRoman' }[f])}. ` : '- '}`; };
  let room = CELLS; const way = {}; sax(x, Object.assign(way, {
    open: (n, a) => {
      if (n === 'p' || n === 'h') p = n === 'h' ? '#'.repeat(Math.min(6, +(attr(a, 'outline-level') ?? 1))) + ' ' : show && !note ? '' : mark(); else if (n === 'tab') p = (p ?? '') + '\t'; else if (n === 's') p = (p ?? '') + ' '.repeat(+(attr(a, 'c') ?? 1)); else if (n === 'line-break') p = (p ?? '') + '\n'; else if (n === 'tracked-changes' || n === 'page-number' || n === 'creator' || n === 'date' && note) mute++;
      else if (n === 'annotation' || n === 'notes' || n === 'note-body') { held = { p, note, held }; p = null; note = { l: [], kind: n }; } else if (n === 'list') lists.push({ name: attr(a, 'style-name') ?? lists.at(-1)?.name, n: 0 }); else if (n === 'list-item') { lists.at(-1).n++; fresh = true; } else if (n === 'page' && show) out.push(`\nSlide ${++slide}`);
      else if (n === 'table' && !note) t = { name: attr(a, 'name') ?? '', rows: [] }; else if (n === 'table-row' && t) row = { cells: [], more: Math.min(1000, +(attr(a, 'number-rows-repeated') ?? 1)) };
      else if ((n === 'table-cell' || n === 'covered-table-cell') && row) { const ty = attr(a, 'value-type'), v = attr(a, 'value'); cell = { said: [], more: Math.min(1000, +(attr(a, 'number-columns-repeated') ?? 1)), v: ty === 'date' ? attr(a, 'date-value')?.replace(/T00:00:00.*$/, '').replace(/T(\d\d:\d\d)(:00)?/, ' $1') : ty === 'percentage' ? number(v, 'share') : ty === 'float' || ty === 'currency' ? number(v, '') : null }; }
    },
    close: n => {
      if ((n === 'p' || n === 'h') && p != null) { add(p.replace(/\s+$/, '')); p = null; } else if (n === 'tracked-changes' || n === 'page-number' || n === 'creator' || n === 'date' && note) mute--; else if (n === 'list') lists.pop();
      else if (n === 'annotation' || n === 'notes' || n === 'note-body') { const s = note.l.join(' ').trim(), k = note.kind; ({ p, note, held } = held); if (s && k === 'annotation') said.push(`- ${s}`); else if (s && k === 'notes') add(`(Notes for the speaker: ${s})`); else if (s) p = `${p ?? ''} (${s})`; }
      else if ((n === 'table-cell' || n === 'covered-table-cell') && cell) { const s = cell.v ?? cell.said.join('\n').trim(); for (let i = 0; i < (s === '' && cell.more > 60 ? 1 : cell.more); i++) row.cells.push(s); cell = null; }
      else if (n === 'table-row' && row) { const empty = row.cells.every(c => c === ''); if ((room -= Math.max(1, row.cells.length) * (empty && row.more > 60 ? 1 : row.more)) < 0) { way.stop = true; return; } for (let i = 0; i < (empty && row.more > 60 ? 1 : row.more); i++) t.rows.push([...row.cells]); row = null; }
      else if (n === 'table' && t) { const rows = trim(t.rows); if (/spreadsheet/.test(kind)) tables.push({ name: t.name, rows }); else if (rows.length) out.push(`\n${grid(rows)}\n`); t = null; }
    }, text: s => { if (p != null && !mute) p += s.replace(/\s+/g, ' '); },
  }));
  if (t?.rows.length && /spreadsheet/.test(kind)) tables.push({ name: t.name, rows: trim(t.rows) });
  if (tables.length || /spreadsheet/.test(kind)) return { kind: 'sheet', tables };
  const ends = tag => tidy([...new Set([...z.text('styles.xml').matchAll(new RegExp(`<style:${tag}[ >]([\\s\\S]*?)</style:${tag}>`, 'g'))].map(m => { let s = ''; sax(m[1].replace(/^[^<]*>/, ''), { text: x => { s += x; } }); return s.trim(); }))].filter(s => /\p{L}/u.test(s)).join(' / ')), top = show ? '' : ends('header'), foot = show ? '' : ends('footer');
  return { kind: slide ? 'slides' : 'doc', text: tidy([top && `(At the top of every page: ${top})\n`, out.join('\n'), said.length && `\nComments in the margin\n${said.join('\n')}`, foot && `\n(At the bottom of every page: ${foot})`].filter(Boolean).join('\n')), ...(slide ? { pages: slide } : {}) };
}
export function office(bytes) { cut = false; const r = inside(bytes); return cut ? { ...r, note: `This file is longer than anybody reads. ${r.kind === 'sheet' ? 'At most the first 200,000 rows and 2,000 columns are here.' : 'Only its first part is here.'}` } : r; }
function inside(bytes) {
  const z = unzip(bytes); if (z.has('content.xml') && z.has('mimetype')) { if (/<(?:\w+:)?encryption-data/.test(z.text('META-INF/manifest.xml'))) throw Object.assign(new Error('This file is locked with a password.'), { locked: true }); return odf(z); }
  const start = [...links({ text: () => z.text('_rels/.rels') }, 'x').values()].find(r => r.type === 'officeDocument')?.to ?? ''; if (/^xl\/|sheet|workbook/i.test(start) || z.has('xl/workbook.xml')) return xlsx(z); if (/^word\/|document/i.test(start) || z.has('word/document.xml')) return docx(z); if (/^ppt\/|presentation/i.test(start)) return pptx(z);
  // Pages, Numbers and Keynote keep what is in them to themselves, but not the picture of the first page.
  const look = z.names.find(n => /^(preview|QuickLook\/(Thumbnail|Preview))\.(jpe?g|png)$/i.test(n)); if (look) return { kind: 'picture', text: '', pictures: [{ mime: /png$/i.test(look) ? 'image/png' : 'image/jpeg', data: z.bytes(look) }], note: 'Only a picture of the first page can be seen in this kind of file. Exported as PDF, Word or Excel all of it can be read.' };
  return { kind: 'zip', text: `A .zip with ${z.names.length} files:\n${z.names.slice(0, 200).join('\n')}`, names: z.names };
}
