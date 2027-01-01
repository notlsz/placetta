/* npm run demo:build: demo/site/ again from demo/src/, with the pictures and the plans already packed in it.
   DEMO_NEW=<folder> takes newer ones from there first (room/, way/, forms/, data/, as set/ makes them). */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"; import { gunzipSync, gzipSync } from "node:zlib"; import { buildSync } from "esbuild"; import { fileURLToPath } from "node:url";
const H = fileURLToPath(new URL(".", import.meta.url)), S = H + "site/", NEW = process.env.DEMO_NEW, have = new Map();
// what's packed now
if (existsSync(S + "app.js")) { const at = JSON.parse(/^window\.__PACKS__=(.*);$/m.exec(readFileSync(S + "app.js", "utf8"))[1]), bins = {}; for (const [n, [f, a, l, z]] of Object.entries(at)) { bins[f] ??= readFileSync(S + f); const b = bins[f].subarray(a, a + l); have.set(n, z ? gunzipSync(b) : b); } }
if (NEW) for (const d of ["room", "way", "forms", "data"]) if (existsSync(`${NEW}/${d}`)) { if (d === "room" || d === "way") for (const n of [...have.keys()]) if (n.startsWith(d + "/")) have.delete(n);   // these two are made whole, so nothing of the old set stays behind
  for (const f of readdirSync(`${NEW}/${d}`)) if (/\.(webp|json|mp4)$/.test(f) && f !== "towns.json") have.set(`${d}/${f}`, readFileSync(`${NEW}/${d}/${f}`)); }
have.delete("data/play.mp3"); const music = H + "../site/media/ask/play.mp3"; if (existsSync(music)) have.set("data/play.mp3", readFileSync(music));   // the music is /ask's own, when it has any
const RANK = (n) => (/^room/.test(n) ? 0 : /^data\/(?!lib)/.test(n) ? 1 : /^forms/.test(n) ? 2 : /^way/.test(n) ? 3 : 4);   // in the order the scenes ask for them
const at = {}, parts = {}; for (const [n, b] of [...have].sort(([a], [b]) => RANK(a) - RANK(b) || (a < b ? -1 : 1))) { const f = "demo.bin", z = /\.json$/.test(n), c = z ? gzipSync(b, { level: 9 }) : b, l = (parts[f] ??= []); at[n] = [f, l.reduce((a, x) => a + x.length, 0), c.length, ...(z ? [1] : [])]; l.push(c); }
mkdirSync(S, { recursive: true }); for (const [f, l] of Object.entries(parts)) writeFileSync(S + f, Buffer.concat(l));
const mark = readFileSync(H + "mark.svg", "utf8").replace(/^<svg[^>]*>|<\/svg>$/g, "").replace(/\s*\n\s*/g, " ").replace(/"/g, "'");
const js = buildSync({ entryPoints: [H + "src/main.ts"], bundle: true, minify: true, format: "esm", target: "es2022", write: false, logLevel: "warning", define: { __DEAF__: "false", __MAIL__: JSON.stringify("support@placetta.com"), __NET__: JSON.stringify(readFileSync(H + "ear-net.json", "utf8")), __SITE__: JSON.stringify("https://www.placetta.com/demo") } }).outputFiles[0].text.replace("__MARK__", () => mark.replace(/\\/g, "\\\\"));
writeFileSync(S + "app.js", `window.__PACKS__=${JSON.stringify(at)};\n${js}`);
const page = readFileSync(H + "index.src.html", "utf8").replace("__SERIF__", "/fonts/files/newsreader-latin-opsz-normal.woff2").replace("__SANS__", "/fonts/files/inter-latin-wght-normal.woff2").replace(/<script>window\.__FILES__[\s\S]*<\/script>/, '<script type="module" src="app.js"></script>').replace(/<meta name="claude:search"[^>]*>/, readFileSync(H + "site-head.html", "utf8").trim()).replace('<link rel="icon" href="data:,">', '<link rel="icon" href="/favicon.svg">');
writeFileSync(S + "index.html", page); console.log(readdirSync(S).join("  "));
