/* Films film.html: the page is asked for one frame of its own clock at a time, in every language at once, and each goes into its own ffmpeg with
   the sound the page makes for it.
     node scripts/art/shops/film.mjs wide|tall <out folder> [en,zh]          → someday-<shape>-<lang>.mp4
     node scripts/art/shops/film.mjs wide|tall <out folder> en 1.5,3,8       → stills at those seconds
   PLAYWRIGHT and CHROMIUM_PATH say where a browser and its driver are; W a narrower picture; FROM and TO part of it; CRF how well it is kept (20);
   WAV=1 makes the sound alone, TIME=2,20 says how long those moments take to draw. */
import { createServer } from "node:http"; import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"; import { extname, join } from "node:path"; import { spawn } from "node:child_process";
const HERE = import.meta.dirname, SITE = join(HERE, "../../../site"), driver = await import(process.env.PLAYWRIGHT ? process.env.PLAYWRIGHT + "/index.js" : "playwright"), chromium = (driver.chromium ? driver : driver.default).chromium, FPS = 30, [shape = "wide", out = ".", langs = "en", stills] = process.argv.slice(2), tall = shape === "tall", W = +(process.env.W || (tall ? 1080 : 1920)), H = tall ? Math.round(W * 16 / 9) : Math.round(W * 9 / 16);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, "http://x").pathname), f = u.startsWith("/film/") ? join(HERE, u.slice(6)) : join(SITE, u); if (u.includes("..") || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(r => server.listen(0, "127.0.0.1", r)); const BASE = `http://127.0.0.1:${server.address().port}`, L = langs.split(",");
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: W, height: H } }); p.on("pageerror", e => { console.error("page:", e.message, (e.stack || "").split("\n")[1] || ""); process.exitCode = 1; });
await p.goto(BASE + "/film/film.html"); const info = await p.evaluate(async ([w, h, ls]) => { const r = await film.load(w, h, ls), i = new Image(); i.src = "/film/mark.svg"; await i.decode(); film.mark = i; return r; }, [W, H, L]); console.log(JSON.stringify(info)); mkdirSync(out, { recursive: true });
const frame = async t => (await p.evaluate(t => film.jpg(t), t)).map(x => Buffer.from(x.split(",")[1], "base64"));
if (process.env.TIME) console.log(await p.evaluate(ts => ts.map(t => { film.draw(t - .1); const a = performance.now(); for (let i = 0; i < 4; i++) film.draw(t + i / 30); const b = performance.now(); film.jpg(t + .2); return [t, Math.round((b - a) / 4), Math.round(performance.now() - b)]; }), process.env.TIME.split(",").map(Number)));
else if (stills) { for (const t of stills.split(",")) { for (let q = Math.max(0, +t - .6); q < +t - .001; q += .1) await p.evaluate(t => film.draw(t), q); (await frame(+t)).forEach((j, i) => writeFileSync(join(out, `${shape}-${L[i]}-${t}.jpg`), j)); } }
else {
  const wav = join(out, `someday-${shape}.wav`); writeFileSync(wav, Buffer.from(await p.evaluate(() => film.sound()), "base64"));
  if (process.env.WAV) { await b.close(); server.close(); process.exit(0); }
  const from = +(process.env.FROM || 0), to = Math.min(info.seconds, +(process.env.TO || 1e9)), n = Math.round((to - from) * FPS), ff = L.map(l => spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-ss", String(from), "-t", String(to - from), "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", process.env.CRF || "20", "-pix_fmt", "yuv420p", "-profile:v", "high", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", join(out, `someday-${shape}-${l}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] })), t0 = Date.now();
  for (let i = 0; i < n; i++) { const js = await frame(from + i / FPS); for (const [k, j] of js.entries()) if (!ff[k].stdin.write(j)) await new Promise(r => ff[k].stdin.once("drain", r)); if (i % 90 === 0) console.log(i, "of", n, Math.round((Date.now() - t0) / 1000) + "s"); }
  await Promise.all(ff.map(f => { f.stdin.end(); return new Promise(r => f.on("close", r)); })); console.log("done", Math.round((Date.now() - t0) / 1000) + "s");
}
await b.close(); server.close();
