/* Each place's two photographs, finished and bare, in one file: node scripts/store-photo/two.mjs [folder of AVIFs = src/road/photos]
   They are shown together, one laid over the other (src/road/stage.ts), and the host counts files, not bytes (docs/LESSONS.md,
   2026-12-25). Nothing is encoded again: four bytes that say how long the first is, the first as it is, the second as it is.
   --open takes them apart again beside where they lie. make.sh runs it last; around night-pack.py it is run by hand (the note there). */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"; import { join } from "node:path";
const args = process.argv.slice(2), dir = args.find(a => !a.startsWith("--")) ?? new URL("../../src/road/photos", import.meta.url).pathname; let n = 0;
if (args.includes("--open")) for (const f of readdirSync(dir).filter(f => f.endsWith(".two"))) { const b = readFileSync(join(dir, f)), k = b.readUInt32BE(0), [, name, m = ""] = /^(.*?)(-m)?\.two$/.exec(f); writeFileSync(join(dir, `${name}${m}.avif`), b.subarray(4, 4 + k)); writeFileSync(join(dir, `${name}-bare${m}.avif`), b.subarray(4 + k)); rmSync(join(dir, f)); n++; }
else for (const f of readdirSync(dir).filter(f => /-bare(-m)?\.avif$/.test(f))) { const done = f.replace("-bare", ""), a = join(dir, done), b = join(dir, f); if (!existsSync(a)) continue; const A = readFileSync(a), B = readFileSync(b), k = Buffer.alloc(4); k.writeUInt32BE(A.length); writeFileSync(join(dir, done.replace(/\.avif$/, ".two")), Buffer.concat([k, A, B])); rmSync(a); rmSync(b); n++; }
console.log(`${n} places ${args.includes("--open") ? "taken apart" : "put together"}`);
