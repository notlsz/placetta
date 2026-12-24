/* The store (src/road/shop.ts) written out for the light simulator: every corner, where it faces, where it stands on the
   light picture, what it's made of; and the lamps. node runs it bundled: npm run store:light says how. */
import { writeFileSync } from "node:fs";
import { S } from "../../src/road/kit.ts";
import { ROOM, shopOf } from "../../src/road/shop.ts";

const out = process.argv[2] ?? "/tmp/store-light", { kit, lamps } = shopOf(), pos: number[] = [], nor: number[] = [], uv: number[] = [], mat: number[] = [], part: number[] = [];
for (const [id, { mesh }] of [...kit.parts].sort((a, b) => a[0] - b[0])) for (let i = 0; i < mesh.n; i++) { const f = mesh.f, u = mesh.u, q = i * 9, n = u[q + 3], s8 = (x: number) => (x << 24 >> 24) / 127; pos.push(f[q], f[q + 1], f[q + 2]); nor.push(s8(n), s8(n >> 8), s8(n >> 16)); uv.push((u[q + 8] & 65535) / 16 / kit.size[0], 1 - (u[q + 8] >>> 16) / 16 / kit.size[1]); if (i % 3 === 0) { mat.push(u[q + 6] & 255, u[q + 6] >>> 16 & 255, u[q + 6] >>> 24, u[q + 7] & 255, u[q + 7] >>> 8 & 255, u[q + 7] >>> 16 & 255); part.push(id); } }
const put = (name: string, a: Float32Array | Uint8Array) => writeFileSync(`${out}/${name}.bin`, new Uint8Array(a.buffer, a.byteOffset, a.byteLength)); put("pos", Float32Array.from(pos)); put("nor", Float32Array.from(nor)); put("uv", Float32Array.from(uv)); put("mat", Uint8Array.from(mat)); put("part", Uint8Array.from(part));
writeFileSync(`${out}/store.json`, JSON.stringify({ of: kit.mark(), size: kit.size, patches: kit.charts.map(c => [c.x, c.y, c.w, c.h]), room: ROOM, materials: S, lamps, triangles: pos.length / 9 })); console.log(`${pos.length / 9} triangles, light picture ${kit.size.join(" by ")}, ${kit.charts.length} patches, ${lamps.length} lamps`);
