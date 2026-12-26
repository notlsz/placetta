/* The door's words in Traditional characters (src/door/hant.json): the same wording as the Simplified, character for
   character, by the site's own converter (scripts/hant.mjs). `node scripts/door-hant.mjs` writes it; `--check` fails when
   it is out of step with src/door/data.ts (npm run test:door). */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { build } from "esbuild";
import { toHant } from "./hant.mjs";
const out = await build({ entryPoints: ["src/door/data.ts"], bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" });
const mod = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].contents).toString("base64"));
const words = new Set(), walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") { if (typeof v.zh === "string") words.add(v.zh); Object.values(v).forEach(walk); } };
[mod.KINDS, mod.PAPERS, mod.NYC_MANAGER, mod.SPOTS, mod.SPOTS_SHORT, mod.UI, mod.HELP911, ...(mod.SIGN ? [mod.SIGN] : []), ...(mod.MAKER ? [mod.MAKER] : [])].forEach(walk);
const map = Object.fromEntries([...words].map(w => [w, toHant(w)]).filter(([a, b]) => a !== b));
const text = JSON.stringify(map, null, 1) + "\n", file = "src/door/hant.json";
if (process.argv.includes("--check")) { if (!existsSync(file) || readFileSync(file, "utf8") !== text) { console.error("src/door/hant.json is out of step with src/door/data.ts: node scripts/door-hant.mjs"); process.exit(1); } console.log(`ok   ${words.size} lines in Traditional characters match`); }
else { writeFileSync(file, text); console.log(`${words.size} lines, ${Object.keys(map).length} differ in Traditional`); }
