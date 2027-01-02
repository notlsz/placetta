/* site/data/ask/moonleaf.json: the forty stores /franchise plays until somebody brings their own, each with its own permissions, agencies, times and
   order from the plan engine (src/hq/example.ts). Part of `npm run site:check`, so it says what the library says that day, and never in the repo. */
import { buildSync } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
const code = buildSync({ entryPoints: ["src/hq/example.ts"], bundle: true, write: false, format: "esm", platform: "neutral", target: "es2022", loader: { ".bin": "base64" }, external: ["*.pdf?inline"], logLevel: "error" }).outputFiles[0].text;
const { example } = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64")), d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, x = example(process.env.ROLLOUT_DAY ?? day);
const n = Object.values(x.plans).reduce((a, l) => a + l.length, 0); if (x.stores.length !== 40 || n < 300 || Object.values(x.plans).some(l => l.length < 5)) throw new Error(`moonleaf.json: ${x.stores.length} stores, ${n} permissions`);
mkdirSync("site/data/ask", { recursive: true }); writeFileSync("site/data/ask/moonleaf.json", JSON.stringify(x)); console.log(`moonleaf.json: ${x.stores.length} stores, ${n} permissions, ${(JSON.stringify(x).length / 1024).toFixed(0)} KB`);
