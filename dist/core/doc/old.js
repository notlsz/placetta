import { meaning, number, trim } from './office.js';
/** Word and Excel files from before 2007. Banks and offices still send them. */
/** The little file system such a file is: names and what is in them. */
export function cabinet(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), u = at => at + 4 <= b.length ? v.getUint32(at, true) : 0xfffffffe, size = 1 << v.getUint16(30, true), small = 1 << v.getUint16(32, true), END = 0xfffffffa, where = s => (s + 1) * size, per = size / 4; if (size > 65536 || small > size) throw new Error('This file is damaged.');
  const list = []; for (let i = 0; i < 109; i++) { const s = u(76 + i * 4); if (s < END) list.push(s); } for (let s = u(68), n = 0; s < END && n++ < 1e4;) { for (let i = 0; i < per - 1; i++) { const x = u(where(s) + i * 4); if (x < END) list.push(x); } s = u(where(s) + (per - 1) * 4); }
  const next = s => { const f = list[s / per | 0]; return f == null ? 0xfffffffe : u(where(f) + s % per * 4); }, chain = (s, most = 1e9) => { const out = []; let n = 0; for (; s < END && n < most && out.length < 5e5; s = next(s), n += size) out.push(b.subarray(where(s), where(s) + size)); const r = new Uint8Array(out.reduce((k, x) => k + x.length, 0)); let at = 0; for (const x of out) { r.set(x, at); at += x.length; } return r; };
  const dir = chain(u(48)), d = new DataView(dir.buffer), files = new Map(); let mini = null; const least = u(56), mfat = chain(u(60)), mf = new DataView(mfat.buffer);
  for (let at = 0; at + 128 <= dir.length; at += 128) { const l = d.getUint16(at + 64, true), type = dir[at + 66]; if (!type || l < 2) continue; const name = new TextDecoder('utf-16le').decode(dir.subarray(at, at + l - 2)), start = d.getUint32(at + 116, true), long = d.getUint32(at + 120, true); if (type === 5) mini = chain(start, long); else if (type === 2 && !files.has(name)) files.set(name, () => { if (long >= least) return chain(start, long).subarray(0, long); const r = new Uint8Array(long); for (let s = start, n = 0; s < END && n < long; s = s * 4 + 4 <= mfat.length ? mf.getUint32(s * 4, true) : END, n += small) r.set(mini.subarray(s * small, s * small + Math.min(small, long - n)), n); return r; }); }
  return files;
}
const wide = new TextDecoder('utf-16le'), PAGE = { 874: 'windows-874', 932: 'shift_jis', 936: 'gb18030', 949: 'euc-kr', 950: 'big5', 1250: 'windows-1250', 1251: 'windows-1251', 1253: 'windows-1253', 1254: 'windows-1254', 1255: 'windows-1255', 1256: 'windows-1256', 1257: 'windows-1257', 1258: 'windows-1258' }, narrow = cp => new TextDecoder(PAGE[cp] ?? 'windows-1252');
const locked = () => Object.assign(new Error('This file is locked with a password.'), { locked: true });

export function xls(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.length), sheets = [], words = [], how = [], forms = new Map(); let old1904 = false, byte = narrow(1252), at = 0, eight = true; const recs = []; while (at + 4 <= b.length) { const t = v.getUint16(at, true), l = v.getUint16(at + 2, true); recs.push([t, at + 4, l]); at += 4 + l; }
  const u8 = p => b[p] ?? 0, u16 = p => p + 2 <= b.length ? v.getUint16(p, true) : 0, u32 = p => p + 4 <= b.length ? v.getUint32(p, true) : 0, f64 = p => p + 8 <= b.length ? v.getFloat64(p, true) : 0;
  const rk = n => { let x; if (n & 2) x = n >> 2; else { const d = new DataView(new ArrayBuffer(8)); d.setUint32(4, n & 0xfffffffc); d.setUint32(0, 0); x = new DataView(d.buffer).getFloat64(0); const e = new DataView(new ArrayBuffer(8)); e.setUint32(0, n & 0xfffffffc); x = e.getFloat64(0); } return n & 1 ? x / 100 : x; };
  /** A string with its length in front: one or two bytes a letter, and sometimes marks for bold parts behind it. */
  const text = (p, wideLen) => { const n = wideLen ? u16(p) : u8(p); p += wideLen ? 2 : 1; if (!eight) return byte.decode(b.subarray(p, p + n)); const f = u8(p++); if (f & 8) p += 2; if (f & 4) p += 4; return f & 1 ? wide.decode(b.subarray(p, p + n * 2)) : latin(p, n); }, latin = (p, n) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(u8(p + i)); return s; };
  let cur = null, last = null; const starts = new Map(), put = (p, x) => { const r = u16(p), c = u16(p + 2); if (cur && x !== '') (cur.rows[r] ??= [])[c] = x; }, num = (x, xf) => number(x, how[xf] ?? '', old1904);
  for (let i = 0; i < recs.length; i++) {
    const [t, p, l] = recs[i];
    if (t === 0x2f) throw locked(); else if (t === 0x809 || t === 0x409 || t === 0x209 || t === 9) { eight = u16(p) >= 0x600 || t !== 0x809 && false; if (t === 0x809) eight = u16(p) === 0x600; cur = starts.get(p - 4) ?? (starts.size ? null : cur); }
    else if (t === 0x42) byte = narrow(u16(p)); else if (t === 0x22) old1904 = !!u16(p); else if (t === 0x85) { const s = { name: eight ? text(p + 6) : byte.decode(b.subarray(p + 7, p + 7 + u8(p + 6))), rows: [], ...(u8(p + 4) & 3 ? { hidden: true } : {}) }; if (u8(p + 5) === 0) { sheets.push(s); starts.set(u32(p), s); } }
    else if (t === 0x41e) forms.set(u16(p), eight ? text(p + 2, true) : byte.decode(b.subarray(p + 3, p + 3 + u8(p + 2)))); else if (t === 0xe0) { const id = u16(p + 2); how.push(meaning(id, forms.get(id))); }
    else if (t === 0xfc) { // every word of the file, spread over as many records as it takes
      const parts = [[p, l]]; while (recs[i + 1]?.[0] === 0x3c) { i++; parts.push([recs[i][1], recs[i][2]]); } let k = 0, q = p + 8, end = p + l; const total = u32(p + 4), more = () => { if (q < end) return true; if (++k >= parts.length) return false; [q, end] = [parts[k][0], parts[k][0] + parts[k][1]]; return true; };
      for (let w = 0; w < total && more(); w++) { let n = u16(q), f = u8(q + 2), runs = 0, ext = 0, s = ''; q += 3; if (f & 8) { runs = u16(q); q += 2; } if (f & 4) { ext = u32(q); q += 4; } while (n > 0) { if (q >= end) { if (!more()) break; f = f & ~1 | u8(q++) & 1; } const step = f & 1 ? 2 : 1, take = Math.min(n, (end - q) / step | 0); if (!take) { q = end; continue; } s += step === 2 ? wide.decode(b.subarray(q, q + take * 2)) : latin(q, take); q += take * step; n -= take; } for (let skip = runs * 4 + ext; skip > 0;) { if (!more()) break; const x = Math.min(skip, end - q); q += x; skip -= x; } words.push(s); }
    }
    else if (!cur) continue; else if (t === 0xfd) put(p, words[u32(p + 6)] ?? ''); else if (t === 0x203) put(p, num(f64(p + 6), u16(p + 4))); else if (t === 0x27e) put(p, num(rk(v.getInt32(p + 6, true)), u16(p + 4))); else if (t === 0xbd) { const r = u16(p), c = u16(p + 2); for (let j = 0; j < (l - 6) / 6; j++) { const q = p + 4 + j * 6; (cur.rows[r] ??= [])[c + j] = num(rk(v.getInt32(q + 2, true)), u16(q)); } }
    else if (t === 0x204 || t === 0xd6) put(p, eight ? text(p + 6, true) : byte.decode(b.subarray(p + 8, p + 8 + u16(p + 6)))); else if (t === 0x205) put(p, u8(p + 7) ? '#ERROR' : u8(p + 6) ? 'TRUE' : 'FALSE');
    else if (t === 6 || t === 0x206 || t === 0x406) { last = null; if (u16(p + 12) !== 0xffff) put(p, num(f64(p + 6), u16(p + 4))); else if (u8(p + 6) === 0) last = p; else if (u8(p + 6) === 1) put(p, u8(p + 8) ? 'TRUE' : 'FALSE'); } else if (t === 0x207 && last != null) { put(last, eight ? text(p, true) : byte.decode(b.subarray(p + 2, p + 2 + u16(p)))); last = null; }
  }
  return { kind: 'sheet', tables: sheets.map(s => ({ ...s, rows: trim(s.rows) })) };
}
/** Word from before 2007 keeps its text in pieces, and a list of where they are. */
export function doc(files) {
  const w = files.get('WordDocument')(), v = new DataView(w.buffer, w.byteOffset, w.length), flags = v.getUint16(10, true); if (flags & 0x100) throw locked(); const t = files.get(flags & 0x200 ? '1Table' : '0Table')?.(); if (!t) throw new Error('This Word file is too old to be read.');
  const d = new DataView(t.buffer, t.byteOffset, t.length), from = v.getUint32(0x1a2, true), size = v.getUint32(0x1a6, true); let p = from; while (p < from + size && t[p] === 1) p += 3 + d.getUint16(p + 1, true); if (t[p] !== 2) throw new Error('This Word file is damaged.');
  const n = (d.getUint32(p + 1, true) - 4) / 12, cps = p + 5, pcd = cps + (n + 1) * 4, long = v.getUint32(0x4c, true); let s = ''; for (let i = 0; i < n; i++) { const a = d.getUint32(cps + i * 4, true), b = Math.min(long, d.getUint32(cps + i * 4 + 4, true)); if (b <= a) continue; const fc = d.getUint32(pcd + i * 8 + 2, true), at = fc & 0x40000000 ? (fc & 0x3fffffff) / 2 : fc; s += fc & 0x40000000 ? new TextDecoder('windows-1252').decode(w.subarray(at, at + b - a)) : wide.decode(w.subarray(at, at + (b - a) * 2)); }
  // 19 to 21 stand around what a field does and what it shows, 7 ends a cell and, a second time, a row
  let out = '', deep = [], hide = 0; for (const c of s) { const k = c.charCodeAt(0); if (k === 19) { deep.push(1); hide++; } else if (k === 20) { if (deep.length && deep.at(-1)) { deep[deep.length - 1] = 0; hide--; } } else if (k === 21) { if (deep.pop()) hide--; } else if (hide) continue; else if (k === 13) out += '\n'; else if (k === 7) out += '\u0007'; else if (k === 11) out += '\n'; else if (k === 12) out += '\n\n'; else if (k === 30) out += '-'; else if (k === 9 || k >= 32 && k !== 0xad) out += c; }
  return { kind: 'doc', text: out.replace(/\u0007\u0007/g, '\n').replace(/\u0007/g, ' | ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() };
}
export function old(b) {
  const f = cabinet(b); if (f.has('EncryptedPackage')) throw locked(); const book = f.get('Workbook') ?? f.get('Book'); if (book) return xls(book()); if (f.has('WordDocument')) return doc(f);
  if (f.has('PowerPoint Document')) {
    // The words stand in an outline, in the shapes of a slide, or in both. The template's own ("Click to edit") are no words of theirs.
    const p = f.get('PowerPoint Document')(), v = new DataView(p.buffer, p.byteOffset, p.length), line = [], shape = []; let until = 0; for (let at = 0; at + 8 <= p.length;) { const ver = v.getUint16(at, true), t = v.getUint16(at + 2, true), l = v.getUint32(at + 4, true); at += 8; if (t === 1016 || t === 4080 && ver >> 4 === 1) { at += l; continue; } if (t === 4080 && ver >> 4 === 0) until = at + l; if ((ver & 15) === 15) continue; if (t === 4000 || t === 4008) { const s = (t === 4000 ? wide : new TextDecoder('windows-1252')).decode(p.subarray(at, at + l)).replace(/[\r\v]/g, '\n').trim(); if (s && s !== '*') (at < until ? line : shape).push(s); } at += l; }
    for (const s of line) { const i = shape.indexOf(s); if (i >= 0) shape.splice(i, 1); } return { kind: 'slides', text: [...line, ...shape].join('\n') };
  }
  throw new Error('This kind of old file cannot be read.');
}
