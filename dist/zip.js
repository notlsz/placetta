// A zip writer and reader small enough to live inside a page. Files go in as they are, uncompressed.
const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = (u) => { let c = ~0; for (const b of u) c = T[(c ^ b) & 255] ^ (c >>> 8); return ~c >>> 0; };
/** files: {path: Uint8Array | string} */
export function zip(files) {
  const enc = new TextEncoder(), out = [], dir = []; let at = 0, n = 0; const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), day = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const head = (sig, more) => { const b = new DataView(new ArrayBuffer(more.reduce((a, [w]) => a + w, 4))); b.setUint32(0, sig, true); let o = 4; for (const [w, v] of more) { w === 2 ? b.setUint16(o, v, true) : b.setUint32(o, v, true); o += w; } return new Uint8Array(b.buffer); };
  for (const [name, x] of Object.entries(files)) { const u = typeof x === "string" ? enc.encode(x) : x, nm = enc.encode(name), c = crc(u), both = [[2, 0x800], [2, 0], [2, time], [2, day], [4, c], [4, u.length], [4, u.length], [2, nm.length], [2, 0]], a = head(0x04034b50, [[2, 20], ...both]); out.push(a, nm, u); dir.push(head(0x02014b50, [[2, 20], [2, 20], ...both, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), nm); at += a.length + nm.length + u.length; n++; }
  const size = dir.reduce((a, b) => a + b.length, 0); return new Blob([...out, ...dir, head(0x06054b50, [[2, 0], [2, 0], [2, n], [2, n], [4, size], [4, at], [2, 0]])], { type: "application/zip" });
}
/** Every file in a zip, as [path, a function that unpacks it]. */
export function list(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf), out = []; let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("not a zip");
  for (let i = 0, p = v.getUint32(e + 16, true); i < v.getUint16(e + 10, true); i++) { const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)), at = v.getUint32(p + 42, true); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (!name.endsWith("/")) out.push([name, async () => { const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = u.subarray(s, s + size); return how ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : raw; }]); }
  return out;
}
/** One file out of a zip, by the end of its path. */
export async function pull(buf, end) { const f = list(buf).find(([n]) => n.endsWith(end)); if (!f) throw new Error("missing " + end); return f[1](); }
