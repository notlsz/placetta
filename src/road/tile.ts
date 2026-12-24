/* Reads one square of the open map (OpenStreetMap's data in OpenMapTiles' layers, Mapbox Vector Tile bytes) into plain
   lists. A hundred lines instead of a map library: the street needs the shapes, never a map (place.ts). Pure, and the
   same file runs in the browser's tests, in scripts and on the server. Bytes that aren't a tile give empty layers. */
export type Shape = { kind: 1 | 2 | 3; tags: Record<string, string | number | boolean>; /** rings or lines, x and y in turn, in the tile's own units */ parts: number[][] };
export type Layers = Record<string, { extent: number; shapes: Shape[] }>;

class Bytes {
  p = 0; b: Uint8Array; end: number; constructor(b: Uint8Array, from = 0, end = b.length) { this.b = b; this.p = from; this.end = Math.min(end, b.length); }
  get more() { return this.p < this.end; }
  int(): number { let r = 0, k = 1, x = 0, n = 0; do { if (this.p >= this.end || n++ > 9) { this.p = this.end; return r; } x = this.b[this.p++]; r += (x & 127) * k; k *= 128; } while (x & 128); return r; }
  part(): Bytes { const n = this.int(), at = this.p; this.p = Math.min(this.end, at + n); return new Bytes(this.b, at, this.p); }
  text(): string { const x = this.part(); return new TextDecoder().decode(x.b.subarray(x.p, x.end)); }
  skip(wire: number) { if (wire === 0) this.int(); else if (wire === 1) this.p += 8; else if (wire === 2) this.part(); else if (wire === 5) this.p += 4; else this.p = this.end; }
  num(size: 4 | 8): number { const at = this.p; this.p += size; if (this.p > this.end) return 0; const v = new DataView(this.b.buffer, this.b.byteOffset + at, size); return size === 4 ? v.getFloat32(0, true) : v.getFloat64(0, true); }
}
const zig = (n: number) => (n % 2 ? -(n + 1) / 2 : n / 2);

function geometry(b: Bytes, kind: number): number[][] {
  const out: number[][] = []; let x = 0, y = 0, now: number[] | null = null;
  while (b.more) {
    const c = b.int(), cmd = c & 7, n = Math.min(c >> 3, 100_000);
    if (cmd === 7) { now = null; continue; }
    if (cmd !== 1 && cmd !== 2) break;
    for (let i = 0; i < n && b.more; i++) { x += zig(b.int()); y += zig(b.int()); if (cmd === 1 && (kind !== 1 || !now)) out.push(now = []); now?.push(x, y); }
  }
  return out;
}

/** The layers asked for, by name. */
export function layers(bytes: Uint8Array, want: readonly string[]): Layers {
  const out: Layers = {}, t = new Bytes(bytes);
  while (t.more) {
    const k = t.int(); if (k >> 3 !== 3 || (k & 7) !== 2) { t.skip(k & 7); continue; }
    const l = t.part(), feats: Bytes[] = [], keys: string[] = [], vals: (string | number | boolean)[] = []; let name = "", extent = 4096;
    while (l.more) {
      const f = l.int(), id = f >> 3, w = f & 7;
      if (id === 1 && w === 2) name = l.text(); else if (id === 2 && w === 2) feats.push(l.part()); else if (id === 3 && w === 2) keys.push(l.text()); else if (id === 5 && w === 0) extent = l.int() || 4096;
      else if (id === 4 && w === 2) { const v = l.part(); let x: string | number | boolean = ""; while (v.more) { const g = v.int(), i = g >> 3; if (i === 1) x = v.text(); else if (i === 2) x = v.num(4); else if (i === 3) x = v.num(8); else if (i === 4 || i === 5) x = v.int(); else if (i === 6) x = zig(v.int()); else if (i === 7) x = v.int() !== 0; else v.skip(g & 7); } vals.push(x); }
      else l.skip(w);
    }
    if (!want.includes(name)) continue;
    const shapes: Shape[] = [];
    for (const f of feats) {
      let kind = 0, geo: Bytes | null = null; const tags: Shape["tags"] = {};
      while (f.more) { const g = f.int(), i = g >> 3, w = g & 7; if (i === 2 && w === 2) { const q = f.part(); while (q.more) { const a = keys[q.int()], v = vals[q.int()]; if (a !== undefined && v !== undefined) tags[a] = v; } } else if (i === 3 && w === 0) kind = f.int(); else if (i === 4 && w === 2) geo = f.part(); else f.skip(w); }
      if (geo && (kind === 1 || kind === 2 || kind === 3)) shapes.push({ kind, tags, parts: geometry(geo, kind) });
    }
    (out[name] ??= { extent, shapes: [] }).shapes.push(...shapes);
  }
  return out;
}
