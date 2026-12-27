/**
 * Unpacks what other programs packed: deflated bytes, and the .zip that a .docx or .xlsx really is. It takes files as they come.
 * One that was cut off, or that has something behind its end, still gives back everything that was in it.
 */
const LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
/** From the lengths of the codes to a table that knows the sign from the next few bits. */
function tree(lens) {
  let max = 0; for (const l of lens) if (l > max) max = l; const t = new Uint32Array(1 << (max || 1)), n = new Uint16Array(17), next = new Uint32Array(17); for (const l of lens) n[l]++; n[0] = 0; for (let b = 1, c = 0; b <= max; b++) next[b] = c = c + n[b - 1] << 1;
  for (let s = 0; s < lens.length; s++) { const l = lens[s]; if (!l) continue; let c = next[l]++, r = 0; for (let i = 0; i < l; i++) { r = r << 1 | c & 1; c >>= 1; } for (; r < t.length; r += 1 << l) t[r] = s << 4 | l; }
  return { t, m: t.length - 1 };
}
let plain;
/** `raw` is without the two bytes in front that PDF and the web put there. Never more than `most` bytes, so a small file cannot fill the memory. */
export function inflate(src, raw = false, most = 2 ** 28) {
  let at = !raw && (src[0] & 15) === 8 && (src[0] << 8 | src[1]) % 31 === 0 ? 2 : 0, hold = 0, bits = 0, out = new Uint8Array(Math.min(most, Math.max(1024, src.length * 4))), n = 0, dry = 0;
  const need = k => { while (bits < k) { if (at < src.length) hold |= src[at++] << bits; else dry++; bits += 8; } }, take = k => { if (!k) return 0; need(k); const v = hold & (1 << k) - 1; hold >>>= k; bits -= k; return v; };
  const gone = () => dry > 0 && bits < dry * 8; // it ran out: what was read last is not in the file
  const sign = h => { need(15); const e = h.t[hold & h.m], l = e & 15; if (!l) return -1; hold >>>= l; bits -= l; return e >>> 4; }, room = k => { if (n + k <= out.length) return true; if (n + k > most) return false; const b = new Uint8Array(Math.min(most, Math.max(out.length * 2, n + k))); b.set(out); out = b; return true; };
  for (let last = 0; !last && !gone();) {
    last = take(1); const kind = take(2);
    if (kind === 0) { hold >>>= bits & 7; bits -= bits & 7; const k = take(16); take(16); at -= bits >> 3; hold = bits = 0; const part = src.subarray(at, at + k); if (!room(part.length)) break; out.set(part, n); n += part.length; at += k; if (part.length < k) break; continue; }
    if (kind === 3) break; let lit, far;
    if (kind === 1) { if (!plain) { const l = new Uint8Array(288).fill(8); l.fill(9, 144, 256); l.fill(7, 256, 280); plain = [tree(l), tree(new Uint8Array(30).fill(5))]; } [lit, far] = plain; }
    else { const a = take(5) + 257, b = take(5) + 1, c = take(4) + 4, l = new Uint8Array(19); for (let i = 0; i < c; i++) l[ORDER[i]] = take(3); const h = tree(l), all = new Uint8Array(a + b); for (let i = 0; i < a + b;) { const s = sign(h); if (s < 0 || gone()) return out.subarray(0, n); if (s < 16) all[i++] = s; else { const v = s === 16 ? all[i - 1] : 0, k = s === 16 ? 3 + take(2) : s === 17 ? 3 + take(3) : 11 + take(7); for (let j = 0; j < k && i < a + b; j++) all[i++] = v; } } lit = tree(all.subarray(0, a)); far = tree(all.subarray(a)); }
    for (;;) {
      const s = sign(lit); if (s < 0 || s > 285 || gone()) return out.subarray(0, n); if (s === 256) break; if (s < 256) { if (n === out.length && !room(1)) return out; out[n++] = s; continue; }
      const k = LEN[s - 257] + take(LX[s - 257]), d = sign(far); if (d < 0 || d > 29) return out.subarray(0, n); need(DX[d]); const back = DIST[d] + take(DX[d]); if (back > n || gone() || !room(k)) return out.subarray(0, n); for (let i = 0; i < k; i++, n++) out[n] = out[n - back];
    }
  }
  return out.subarray(0, n);
}
const utf8 = new TextDecoder(), old = b => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } };
/** The files in a .zip by name, each unpacked when somebody asks for it. */
export function unzip(b, most = 2 ** 28) {
  const v = new DataView(b.buffer, b.byteOffset, b.length); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('This file is damaged: its end is missing.');
  const out = new Map(); let n = v.getUint16(e + 10, true), at = v.getUint32(e + 16, true); for (; n-- > 0 && at + 46 <= b.length && v.getUint32(at, true) === 0x02014b50;) {
    const flags = v.getUint16(at + 8, true), way = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), l = v.getUint16(at + 28, true), from = v.getUint32(at + 42, true), name = old(b.subarray(at + 46, at + 46 + l)).replaceAll('\\', '/').replace(/^\//, ''); at += 46 + l + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    out.set(name, () => { if (flags & 1) throw Object.assign(new Error('This file is locked with a password.'), { locked: true }); const s = from + 30 + v.getUint16(from + 26, true) + v.getUint16(from + 28, true), body = b.subarray(s, s + size); return way === 8 ? inflate(body, true, most) : body; });
  }
  const text = name => { const f = out.get(name); if (!f) return ''; const x = f(); return x[0] === 0xff && x[1] === 0xfe ? new TextDecoder('utf-16le').decode(x) : utf8.decode(x); }; return { has: k => out.has(k), names: [...out.keys()], bytes: k => out.get(k)?.(), text };
}
