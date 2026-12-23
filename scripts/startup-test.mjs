// npm run test:startup: sign-in is its own small download (docs/LESSONS.md, 2026-12-23). Reads the app's module graph the way
// the build does and fails when the form would wait for more than it draws with, or a stylesheet left the one list.
import { build } from "esbuild";
import { readFileSync } from "node:fs";
let bad = 0; const ok = (c, name, got) => { console.log(`${c ? "ok  " : "FAIL"} ${name}`); if (!c) { bad++; if (got) console.log("     ", String(got).slice(0, 900)); } };
const query = { name: "query", setup(b) { b.onResolve({ filter: /\?(inline|url|raw|worker)/ }, a => ({ path: a.path, namespace: "q" })); b.onLoad({ filter: /.*/, namespace: "q" }, () => ({ contents: "export default 0", loader: "js" })); } };
const r = await build({ entryPoints: ["src/main.tsx"], bundle: true, write: false, metafile: true, minify: true, format: "esm", splitting: true, outdir: "/tmp/placetta-startup", jsx: "automatic", platform: "browser", logLevel: "silent", plugins: [query],
  loader: { ".css": "empty", ".pdf": "empty", ".webp": "file", ".svg": "file", ".png": "file", ".woff2": "file", ".wasm": "file", ".mp3": "file" }, define: { "import.meta.env": "{}", __LOCAL_AGENT__: "false" } });
const outs = r.metafile.outputs, first = Object.keys(outs).find(k => outs[k].entryPoint === "src/main.tsx"), seen = new Set(), todo = [first];
while (todo.length) { const k = todo.pop(); if (seen.has(k)) continue; seen.add(k); for (const i of outs[k].imports) if (i.kind === "import-statement" && outs[i.path]) todo.push(i.path); }
const size = new Map(); for (const k of seen) for (const [f, v] of Object.entries(outs[k].inputs)) size.set(f, (size.get(f) ?? 0) + v.bytesInOutput);
const total = Math.round([...size.values()].reduce((a, b) => a + b, 0) / 1024), top = [...size].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, n]) => `${Math.round(n / 1024)} KB ${f}`).join(", ");
ok(total <= 820, `sign-in loads ${total} KB of code (820 at most; it was 9,335 with the whole app)`, top);
const heavy = [...size.keys()].filter(f => /^src\/(plan|forms|licenses|visas|appeals)\/|^src\/(App|ui|sources|legal|trust|Settings|agent|suggestions)\.tsx?$/.test(f));
ok(!heavy.length, "nothing of the filing engine, the workspace or the legal texts comes with it", heavy.join(", "));
// styles: every sheet a component brings is in the one list, so parts arriving later never change what wins
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), list = [...read("src/main.tsx").replace(/^import "\.\/appStyles";.*$/m, () => read("src/appStyles.ts")).matchAll(/^import "\.\/([^"]+\.css)"/gm)].map(m => "src/" + m[1]);
const I = r.metafile.inputs, stat = new Set(), go = [ "src/main.tsx", "src/App.tsx", "src/cloud/After.tsx", "src/TrustPage.tsx", "src/Proof.tsx" ]; while (go.length) { const f = go.pop(); if (stat.has(f)) continue; stat.add(f); for (const i of I[f]?.imports ?? []) if (i.kind === "import-statement") go.push(i.path); }
const loose = [...stat].filter(f => /^src\/.*\.css$/.test(f) && !list.includes(f));
ok(list.length > 30 && !loose.length, "every component's stylesheet is named in src/appStyles.ts or src/main.tsx, in order", loose.join(", "));
ok(list.indexOf("src/severity.css") > list.indexOf("src/settings.css") && list.indexOf("src/polish95.css") > list.indexOf("src/leads.css"), "the passes that decide come after the components' own styles");
const later = read("src/cloud/later.ts"), root = read("src/cloud/Root.tsx");
ok(/withStyles\(\(\) => import\("\.\/After"\)\)/.test(later) && /withStyles\(\(\) => import\("\.\.\/App"\)\)/.test(later) && !/import\("\.\.\/App"\)|import\("\.\/After"\)/.test(root), "no screen past sign-in draws before the whole stylesheet is here");
console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
