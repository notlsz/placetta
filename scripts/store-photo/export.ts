/* The store (shop.ts) written out for its photographs (photo.py) and their marks (marks.py): every corner of it, what it's
   made of and which license it stands for; its glass; the drawing of each part; its lamps. Turned and bent three times
   finer than it was drawn: a picture is taken once, so it can cost what it likes. */
import { writeFileSync } from "node:fs";
import { Kit, S } from "./kit.ts";
import { P, ROOM, SHEET, shopOf } from "./shop.ts";

const rough = shopOf().kit;   // the drawing keeps the few lines a pen would leave
const K = Kit.prototype as unknown as Record<string, (...a: never[]) => unknown>, finer = (name: string, change: (a: unknown[]) => void) => { const was = K[name]; K[name] = function (this: Kit, ...a: never[]) { const b = [...a] as unknown[]; change(b); return was.apply(this, b as never[]); }; };
finer("turned", a => { a[4] = Math.min(96, (a[4] as number) * 3); }); finer("tube", a => { a[2] = Math.min(36, (a[2] as number) * 3); }); finer("bowl", a => { a[4] = Math.min(96, (a[4] as number) * 3); }); finer("sheet", a => { a[1] = (a[1] as number) * 3; a[2] = (a[2] as number) * 3; }); finer("soft", a => { const o = { ...(a[10] as object ?? {}) } as { fine?: number }; o.fine = (o.fine ?? 6) * 3; a[10] = o; });

const out = process.argv[2], { kit, lamps } = shopOf(), pos: number[] = [], nor: number[] = [], uv: number[] = [], mat: number[] = [], part: number[] = [], s8 = (x: number) => (x << 24 >> 24) / 127;
type M = { n: number; f: Float32Array; u: Uint32Array };
const take = (mesh: M, id: (k: number) => number) => { for (let i = 0; i < mesh.n; i++) { const f = mesh.f, u = mesh.u, q = i * 9, n = u[q + 3]; pos.push(f[q], f[q + 1], f[q + 2]); nor.push(s8(n), s8(n >> 8), s8(n >> 16)); uv.push(f[q + 4], f[q + 5]); if (i % 3 === 0) { const k = u[q + 6]; mat.push(k & 255, k >>> 16 & 255, k >>> 24, u[q + 7] & 255, u[q + 7] >>> 8 & 255, u[q + 7] >>> 16 & 255); part.push(id(k)); } } };
for (const [id, { mesh }] of [...kit.parts].sort((a, b) => a[0] - b[0])) take(mesh as unknown as M, () => id);
const solid = part.length; take(kit.clear as unknown as M, k => k >>> 8 & 255);
const put = (name: string, a: Float32Array | Uint8Array) => writeFileSync(`${out}/${name}.bin`, new Uint8Array(a.buffer, a.byteOffset, a.byteLength)); put("pos", Float32Array.from(pos)); put("nor", Float32Array.from(nor)); put("uv", Float32Array.from(uv)); put("mat", Uint8Array.from(mat)); put("part", Uint8Array.from(part));
writeFileSync(`${out}/store.json`, JSON.stringify({ of: rough.mark(), room: ROOM, materials: S, parts: P, sheet: { ...SHEET, frame: undefined, menu: undefined, binder: undefined }, lamps, solid, total: part.length, lines: Object.fromEntries([...rough.lines].map(([k, v]) => [k, v.map(x => Math.round(x * 1e4) / 1e4)])) }));
console.log(`${solid} triangles and ${part.length - solid} of glass, ${[...rough.lines.values()].reduce((a, v) => a + v.length / 6, 0)} lines, ${lamps.length} lamps`);
