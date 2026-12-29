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
// a visitor's plan is drawn before anyone has an account: it must not wait for the workspace behind the account
// (docs/LESSONS.md, 2026-12-24: FirstRun asked Settings for one word, and a phone fetched all of it)
const plan = new Set(), way = ["src/cloud/After.tsx"], from = new Map(); while (way.length) { const f = way.pop(); if (plan.has(f)) continue; plan.add(f); for (const i of I[f]?.imports ?? []) if (i.kind === "import-statement" && !plan.has(i.path)) { from.set(i.path, from.get(i.path) ?? f); way.push(i.path); } }
const behind = [...plan].filter(f => /^src\/(App|pages|Settings|Headquarters|Stores|Partner|Drawer|AgentPanel|live|harness|agent)\.tsx?$/.test(f)), trail = f => { const t = [f]; while (from.has(t[0]) && t.length < 12) t.unshift(from.get(t[0])); return t.map(x => x.replace(/^src\//, "")).join(" > "); };
ok(plan.size > 20 && !behind.length, "a visitor's plan brings nothing of the workspace with it", behind.map(trail).join("; "));
const after = Object.keys(outs).find(k => outs[k].entryPoint === "src/cloud/After.tsx"), got = new Set(), q = [after]; while (q.length) { const k = q.pop(); if (!k || got.has(k)) continue; got.add(k); for (const i of outs[k].imports) if (i.kind === "import-statement" && outs[i.path]) q.push(i.path); }
const extra = Math.round([...got].filter(k => !seen.has(k)).reduce((n, k) => n + outs[k].bytes, 0) / 1024);
ok(extra > 100 && extra <= 6100, `and adds ${extra} KB of code to the page (6,100 at most, most of it the forms library; 5,900 until ten more countries joined it on 2026-12-29)`);
// Settings, the Placetta team's queue and the terms wait behind their own doors: a workspace opens without them (2026-12-27: they were a fifth of its code)
{
  const go = [Object.keys(outs).find(k => outs[k].entryPoint === "src/App.tsx")], got = new Set(), src = new Set(); while (go.length) { const k = go.pop(); if (!k || got.has(k)) continue; got.add(k); for (const f of Object.keys(outs[k].inputs)) src.add(f); for (const i of outs[k].imports) if (i.kind === "import-statement" && outs[i.path]) go.push(i.path); }
  const waits = ["src/Settings.tsx", "src/cloud/Ops.tsx", "src/cloud/OpsMore.tsx", "src/legal.ts"].filter(f => src.has(f));
  ok(src.has("src/pages.tsx") && !waits.length, "a workspace opens without Settings, the team's queue and the terms", waits.join(", "));
}
// and what every start would work out again from the same lists is written into the app by its build (scripts/known.mjs), as it is
// into Odelia's server: on a phone the lists of towns held the screen for a third of a second (docs/LESSONS.md, 2026-12-27)
{
  const { loadConfigFromFile } = await import("vite"), { known } = await import("./known.mjs"), root = new URL("..", import.meta.url).pathname;
  const { config } = await loadConfigFromFile({ command: "build", mode: "production" }, "vite.config.ts", root, "error"), want = await known(root), names = Object.keys(want);
  ok(names.length >= 3 && names.every(n => config.define?.[n] === want[n]), "the lists of countries and towns are worked out by the build, not by every phone", names.filter(n => config.define?.[n] !== want[n]).join(", "));
  // what the forms library shares with the app's first file is in a file of its own (vite.config.ts KEPT), or the library is named
  // anew with every version and everyone downloads it again
  const groups = config.build.rolldownOptions.output.codeSplitting.groups, reach = (from, stop = () => false) => { const s = new Set(), g = [from]; while (g.length) { const f = g.pop(); if (s.has(f) || stop(f)) continue; s.add(f); for (const i of I[f]?.imports ?? []) if (i.kind === "import-statement") g.push(i.path); } return s; };
  const lib = reach("src/forms/registry.ts"), firsts = [...reach("src/main.tsx")].filter(f => lib.has(f) && f.startsWith("src/")), loose = firsts.filter(f => !groups.some(g => g.test.test("/x/" + f)));
  ok(firsts.length > 2 && !loose.length, "and what the forms library shares with the first file has a file of its own, so a new version doesn't send the library again", loose.join(", "));
}
console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
