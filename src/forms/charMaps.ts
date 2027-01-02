/* The character maps a Chinese, Japanese or Korean PDF may name (vite.config.ts, NAMED), in four files and not sixty-five: the host takes
   20,000 files in all (docs/LESSONS.md, 2027-01-01). One file a set of characters, so that a Chinese PDF never brings Japan's. A file is the length of
   its list in four bytes, the list (each map's name, where it begins, how long it is), then the maps one after another. No pdf.js in here: the build and
   the tests read it too. */
export const PACKS = ["gb1", "cns1", "japan1", "korea1"] as const;
export const packOf = (map: string): typeof PACKS[number] => (/^(Uni)?GB|-GB1-/.test(map) ? "gb1" : /^(B5pc|HKscs|ETen|CNS|UniCNS)|-CNS1-/.test(map) ? "cns1" : /^(KSC|UniKS)|-Korea1-/.test(map) ? "korea1" : "japan1");
export function pack(maps: [string, Uint8Array][]): Uint8Array {
  let at = 0; const list = new TextEncoder().encode(JSON.stringify(Object.fromEntries(maps.map(([name, b]) => { const from = at; at += b.length; return [name, [from, b.length]]; }))));
  const out = new Uint8Array(4 + list.length + at); new DataView(out.buffer).setUint32(0, list.length, true); out.set(list, 4);
  let to = 4 + list.length; for (const [, b] of maps) { out.set(b, to); to += b.length; }
  return out;
}
/** One map out of its file, as bytes of its own (what is handed to the worker takes everything around it along). Null when it isn't there, or this is no such file. */
export function unpack(file: Uint8Array, map: string): Uint8Array | null {
  try {
    const n = new DataView(file.buffer, file.byteOffset, file.byteLength).getUint32(0, true); if (!n || n > file.length - 4) return null;
    const at = (JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + n))) as Record<string, [number, number]>)[map]; return at ? file.slice(4 + n + at[0], 4 + n + at[0] + at[1]) : null;
  } catch { return null; }
}

type Folders = { cMapUrl?: string | null; standardFontDataUrl?: string | null; wasmUrl?: string | null };
const read = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} for ${url}`); return new Uint8Array(await r.arrayBuffer()); }, had = new Map<string, Promise<Uint8Array>>();
/** How pdf.js gets its maps, fonts and image decoders (its BinaryDataFactory): each from its folder, a map out of the file it is packed in. */
export class Beside {
  private at: Folders;
  constructor(at: Folders) { this.at = at; }
  async fetch({ kind, filename }: { kind: keyof Folders; filename: string }): Promise<Uint8Array> {
    const folder = this.at[kind]; if (!folder) throw new Error(`no ${kind}`);
    if (kind !== "cMapUrl") return read(folder + filename);
    const name = filename.replace(/\.bcmap$/, ""), url = `${folder}${packOf(name)}.maps`; let file = had.get(url);
    if (!file) { file = read(url); had.set(url, file); file.catch(() => had.delete(url)); }   // one that failed is asked for again
    const map = unpack(await file, name); if (!map) throw new Error(`no map called ${name}`); return map;
  }
}
