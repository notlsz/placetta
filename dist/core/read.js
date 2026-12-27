import { toText } from './pages.js';
/**
 * What is in a file, whoever made it: PDF, Word, Excel, PowerPoint, OpenDocument, their old versions from before 2007, plain text in
 * the letters of any country. It goes by what is in the file and not by its name, because a bank's ".xls" is often something else.
 * Everything happens right here. Nothing is sent anywhere to be read.
 */
const latin = (b, n) => { let s = ''; for (let i = 0; i < Math.min(n, b.length); i++) s += String.fromCharCode(b[i]); return s; };
const HOME = { ja: ['shift_jis', 'euc-jp'], ko: ['euc-kr'], 'zh-CN': ['gb18030'], 'zh-TW': ['big5'], 'zh-HK': ['big5'], ru: ['windows-1251'], uk: ['windows-1251'], bg: ['windows-1251'], pl: ['windows-1250'], cs: ['windows-1250'], hu: ['windows-1250'], ro: ['windows-1250'], el: ['windows-1253'], tr: ['windows-1254'], he: ['windows-1255'], ar: ['windows-1256'], vi: ['windows-1258'], th: ['windows-874'] };
/** Two bytes for every letter, with or without a sign in front that says so. */
function wide(b) { if (b[0] === 0xff && b[1] === 0xfe) return 'utf-16le'; if (b[0] === 0xfe && b[1] === 0xff) return 'utf-16be'; const n = Math.min(b.length, 4000) & ~1; let even = 0, odd = 0; for (let i = 0; i < n; i += 2) { if (!b[i]) even++; if (!b[i + 1]) odd++; } return n > 20 && odd > n * .35 && !even ? 'utf-16le' : n > 20 && even > n * .35 && !odd ? 'utf-16be' : null; }
/** Text in whatever letters it was saved. Older programs do not say which ones, so the language of the reader decides. */
export function decode(b, lang = 'en') {
  const w = wide(b); if (w) return new TextDecoder(w).decode(b); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { /* something older */ }
  for (const c of [...(HOME[lang] ?? HOME[lang.split('-')[0]] ?? []), 'windows-1252']) try { const s = new TextDecoder(c, { fatal: true }).decode(b); return s; } catch { /* the next one */ } return new TextDecoder('windows-1252').decode(b);
}
function rtf(b, lang) {
  const s = latin(b, b.length), cp = /\\ansicpg(\d+)/.exec(s)?.[1], NAMES = { 932: 'shift_jis', 936: 'gb18030', 949: 'euc-kr', 950: 'big5', 874: 'windows-874' }, dec = new TextDecoder(NAMES[cp] ?? (cp >= 1250 && cp <= 1258 ? `windows-${cp}` : HOME[lang]?.[0] ?? 'windows-1252')), stack = []; let out = '', quiet = false, uc = 1, skip = 0, raw = []; const flush = () => { if (raw.length) { out += dec.decode(Uint8Array.from(raw)); raw = []; } };
  for (const m of s.matchAll(/\\([a-z]+)(-?\d+)? ?|\\'([\da-f]{2})|\\([^a-z])|([{}])|[\r\n]+|([^\\{}\r\n]+)/gi)) {
    if (m[3]) { if (skip) skip--; else if (!quiet) raw.push(parseInt(m[3], 16)); continue; } flush(); if (m[5] === '{') stack.push([quiet, uc]); else if (m[5] === '}') { if (stack.length) [quiet, uc] = stack.pop(); }
    else if (m[4]) { if (m[4] === '*') quiet = true; else if (!quiet) out += m[4] === '~' ? ' ' : m[4] === '_' ? '-' : /[\\{}]/.test(m[4]) ? m[4] : ''; } else if (m[1]) { const w = m[1]; if (/^(fonttbl|colortbl|stylesheet|info|pict|object|listtable|listoverridetable|themedata|datastore|generator|xmlnstbl|rsidtbl|header[lrf]?|footer[lrf]?)$/.test(w)) quiet = true; else if (w === 'uc') uc = +m[2]; else if (w === 'u' && !quiet) { out += String.fromCharCode((+m[2] + 65536) % 65536); skip = uc; } else if (!quiet) out += /^(par|line|sect|page|row)$/.test(w) ? '\n' : w === 'tab' ? '\t' : w === 'cell' ? ' | ' : w === 'bullet' ? '• ' : { emdash: '—', endash: '–', lquote: '‘', rquote: '’', ldblquote: '“', rdblquote: '”' }[w] ?? ''; }
    else if (m[6] && !quiet) { let t = m[6]; if (skip) { t = t.slice(skip); skip = 0; } out += t; }
  } flush(); return out.replace(/ \| \n/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
/** Whether it is plain text, which needs no reading. */
export const isText = b => { const h = latin(b, 1100); return !(/%PDF-/.test(h) || /^(PK\x03\x04|\xd0\xcf\x11\xe0|\s*\{\\rtf)/.test(h) || PICTURE.some(p => p[0].test(h)) || h.includes('\0') && !wide(b)); };
/** Pictures by their first bytes. */
const PICTURE = [[/^\xff\xd8\xff/, 'image/jpeg'], [/^\x89PNG/, 'image/png'], [/^GIF8/, 'image/gif'], [/^RIFF[^]{4}WEBP/, 'image/webp']];
/** Gives { kind, text, tables: [{ name, rows, hidden }], pages, pictures: [{ mime, data, page }], note }. Throws in plain words when nothing can be read. */
export async function read(bytes, name = '', o = {}) { try { return await inside(bytes, name, o); } catch (e) { throw e instanceof RangeError ? new Error('This file is damaged, or made to choke whoever opens it.') : e; } }
async function inside(bytes, name, { lang = 'en', password }) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), head = latin(b, 1100); if (!b.length) throw new Error('This file is empty.');
  if (/%PDF-/.test(head)) return (await import('./doc/pdf.js')).pdf(b, { password }); if (/^PK\x03\x04/.test(head)) return (await import('./doc/office.js')).office(b); if (/^\xd0\xcf\x11\xe0/.test(head)) return (await import('./doc/old.js')).old(b);
  const pic = PICTURE.find(p => p[0].test(head)); if (pic) return { kind: 'picture', text: '', pictures: [{ mime: pic[1], data: b }] }; if (/^\s*\{\\rtf/.test(head)) return { kind: 'doc', text: rtf(b, lang).replace(/[\uf0a7\uf0b7]/g, '•') };
  if (!wide(b) && b.subarray(0, 4000).includes(0)) return { kind: 'other', text: '', note: 'This kind of file cannot be read.' };
  const s = decode(b, lang).replace(/^\ufeff/, ''), web = /^\s*(<!doctype html|<html|<\?xml[^>]*>\s*<html|<table)/i.test(s); if (web || /^\s*(MIME-Version|Content-Type: multipart)/i.test(s) && /<html/i.test(s)) { const { rows, text } = page(s, toText); return rows.length ? { kind: 'sheet', tables: rows.map((r, i) => ({ name: rows.length > 1 ? `Table ${i + 1}` : '', rows: r })), text } : { kind: 'web', text }; }
  return { kind: /\.(csv|tsv|tab)$/i.test(name) ? 'table' : 'text', text: s };
}
/** The tables of a page, for the spreadsheets that are really a web page. */
function page(s, plain) { const rows = [...s.matchAll(/<table[\s\S]*?<\/table>/gi)].map(m => [...m[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)].map(r => [...r[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c => plain(c[1]).text.replace(/\s+/g, ' ').trim()))).map(r => r.filter(x => x.some(Boolean))).filter(r => r.length > 2 && r[0].length > 1); return { rows, text: plain(s).text }; }

const cell = c => { const s = String(c ?? ''); return /[",\n\r]|^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
/** A table the way every program can read it. */
export const csv = rows => rows.map(r => r.map(cell).join(',')).join('\n');
/** All of it as text for a model. One table comes as it is, so that it can be handed on to a tool. */
export function plain(r) { const l = (r.tables ?? []).filter(t => t.rows.length); if (!l.length) return [r.text, r.note && `(${r.note})`].filter(Boolean).join('\n\n'); if (l.length === 1) return csv(l[0].rows); return l.map(t => `[Sheet "${t.name}", ${t.rows.length} rows${t.hidden ? ', hidden' : ''}]\n${csv(t.rows)}`).join('\n\n'); }
/** In a few words, what kind of thing it is. */
export const about = r => r.kind === 'pdf' ? `PDF, ${r.pages} ${r.pages === 1 ? 'page' : 'pages'}` : r.kind === 'sheet' ? `spreadsheet, ${r.tables.map(t => `"${t.name}" with ${t.rows.length} rows`).slice(0, 12).join(', ')}` : r.kind === 'slides' ? r.pages ? `${r.pages} ${r.pages === 1 ? 'slide' : 'slides'}` : 'slides' : r.kind === 'doc' ? 'document' : r.kind === 'picture' ? 'picture' : r.kind === 'table' ? `table, ${r.text.trim().split('\n').length} rows` : r.kind;
/** The table in a page of text, for work with numbers: every line with columns, a few lines above the first one, where the period stands, and the short lines in between. */
function grid(text) {
  const cols = s => s.includes('\t') ? s.split('\t') : / \| /.test(s) ? s.split(' | ') : [s], L = text.split('\n').map(cols), wide = L.flatMap((r, i) => r.filter(c => c.trim()).length > 1 ? [i] : []); if (wide.filter(i => L[i].length > 2).length < 2 && wide.length < 4) return null;
  return csv([...L.slice(0, wide[0]).filter(r => r.join('').trim()).slice(-14), ...L.slice(wide[0], wide.at(-1) + 3).map(r => r.join('').trim() ? r : ['[gap]'])]);
}
/** Larger pictures than this no model takes. */
const small = p => p.data.length < 3.7e6, b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8190) s += btoa(String.fromCharCode.apply(null, u.subarray(i, i + 8190))); return s; };
/** "bank.xlsx#November" means one sheet of it. */
export const sheetIn = path => { const m = /^(.+\.(?:xlsx|xlsm|xltx|xls|ods|fods))#(.+)$/i.exec(path); return m ? [m[1], m[2]] : [path, null]; };
/** A file the way a teammate gets it: { text, about, main, images, note }. `main` is the largest table, for work with numbers. */
export async function opened(bytes, path, { lang, sheet } = {}) {
  const r = await read(bytes, path, { lang }), l = (r.tables ?? []).filter(t => t.rows.length), names = l.map(t => `"${t.name}"`).join(', '); if (sheet) { const t = l.find(t => t.name.toLowerCase() === sheet.toLowerCase()); if (!t) throw new Error(`There is no sheet "${sheet}" in it. There is ${names}.`); const s = csv(t.rows); return { text: s, main: s, about: `sheet "${t.name}", ${t.rows.length} rows` }; }
  const big = l.toSorted((a, b) => b.rows.length - a.rows.length)[0], text = plain(r) || (r.kind === 'picture' ? '(This is a picture.)' : ''); return { text: l.length > 1 ? `${text}\n\n(One sheet alone: ${path}#${l[0].name})` : text, about: about(r), ...(big ? { main: csv(big.rows) } : ['pdf', 'doc', 'web', 'slides'].includes(r.kind) && grid(r.text) ? { main: grid(r.text) } : {}), ...(r.note && text !== `(${r.note})` ? { note: r.note } : {}), ...(r.pictures?.some(small) ? { images: r.pictures.filter(small).slice(0, 8).map(p => ({ mime: p.mime, data: b64(p.data) })) } : {}) };
}
