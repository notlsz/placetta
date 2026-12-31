/* capture.mjs <dist folder> <out dir | stills/> [scenes…]: the story film, taken from the page itself, 60 frames a second. plan.json says which second of
   each scene is on the screen at which sixteenth of the music, so every frame is drawn where it belongs and none is made up between two others.
   The folder is the page with its files beside it (README.md); film-way/ in it holds the way out, a picture a frame. S=2 films it in 4K. A name that ends
   in / keeps every EVERYth frame as a picture. PLAYWRIGHT=<playwright's index.js> CHROMIUM_PATH=<chromium> */
import { open } from "./shoot.mjs"; import { spawn } from "node:child_process"; import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
const [, , DIR, OUT, ...only] = process.argv, still = /\/$/.test(OUT), EVERY = +(process.env.EVERY ?? 20), S = +(process.env.S ?? 1), PLAN = JSON.parse(readFileSync(new URL("./plan.json", import.meta.url), "utf8")), NUMS = (process.env.NUMS ?? "").split(",").filter(Boolean).map(Number); mkdirSync(OUT, { recursive: true });
const { pg, errs, end } = await open({ dir: DIR, w: 1920, h: 1080, q: `film=auto&s=${S}${process.env.ROOM ? `&room=${process.env.ROOM}` : ""}`, dpr: S }); await pg.evaluate(() => window.film.ready);
await pg.evaluate(() => { document.querySelector("#st").classList.add("film"); window.film.frames(172, () => window.__wf ?? null); window.film.go("dark", 0); const s = window.film.stage, d = s.draw.bind(s); window.__on = false; s.draw = (...a) => { if (window.__on) d(...a); }; });
const cdp = await pg.context().newCDPSession(pg), take = async () => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 94, optimizeForSpeed: true, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: S } })).data, "base64"), t0 = Date.now();
let clock = 0, n = 0, seed = 0;
/** How many pixels across a JPEG is, read from the picture itself: the first film "in 4K" was saved at half that, and nothing said so. */
const across = (b) => { let i = 2; while (b[i + 1] < 0xc0 || b[i + 1] > 0xc3) i += 2 + b.readUInt16BE(i + 2); return b.readUInt16BE(i + 7); };
/** The page at this moment of its own clock. `on`: drawn, too. */
const step = (t, on) => pg.evaluate(([t, i, on, nums]) => { const F = window.film, s = F.show(); if (s && nums.length) { if (s.sheets.length) s.fillMs = nums[0]; s.manyMs = nums[1]; } window.__on = on; F.frame(t, i); return [F.act(), F.since(F.act(), t)]; }, [t, seed++, on, NUMS]);
/** On to this second of this scene, by way of everything that starts before it. */
async function reach(act, x) { for (let i = 0; i < 30 * 200; i++) { const [a, at] = await step(clock, false); if (a === "fill" && at < .1 || a === "find" && at < .1) await pg.evaluate(() => window.film.waits()); if (a === act && at >= x - 1e-6) return; clock += a === act ? Math.min(1 / 30, x - at) : 1 / 30; } throw new Error(`${act} never came`); }
for (const [act, K] of PLAN.scenes) {
  const want = !only.length || only.includes(act), x0 = K[0][1], x1 = K[K.length - 1][1], N = Math.round((x1 - x0) * 5), local = (s) => { let i = 0; while (i < K.length - 2 && s > K[i + 1][1]) i++; const [a, sa] = K[i], [b, sb] = K[i + 1]; return a + ((s - sa) / (sb - sa)) * (b - a); };
  await reach(act, K[0][0]); const base = clock - (await step(clock, false))[1]; if (!want) { clock = base + K[K.length - 1][0]; continue; } let ff, done; if (!still) { ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "60", "-c:v", "mjpeg", "-i", "-", "-r", "60", "-c:v", "libx264", "-preset", "veryfast", "-crf", process.env.CRF ?? "16", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p", "-video_track_timescale", "15360", `${OUT}/${act}.part.mp4`], { stdio: ["pipe", "inherit", "inherit"] }); done = new Promise((r, j) => ff.on("close", (x) => (x ? j(new Error("ffmpeg " + x)) : r()))); }
  for (let f = 0; f < N; f++) {
    const x = local(x0 + f / 5); clock = base + x; if (still && (Math.round(x0 * 5) + f) % EVERY) { continue; }
    if (act === "open" && x < 6.5) await pg.evaluate(async (k) => { const r = await fetch(`film-way/f${String(k).padStart(3, "0")}.png`); window.__wf?.close?.(); window.__wf = await createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }); }, Math.min(171, Math.max(0, Math.round(x * 30))));
    const [a] = await step(clock, true); if (a !== act) throw new Error(`${act} was over at ${x.toFixed(2)}`); const shot = await take(); if (!n++ && across(shot) !== 1920 * S) throw new Error(`a picture ${across(shot)} across, and ${1920 * S} were asked for`); if (still) writeFileSync(`${OUT}${String(Math.round(x0 * 5) + f).padStart(4, "0")}.jpg`, shot); else if (!ff.stdin.write(shot)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  if (ff) { ff.stdin.end(); await done; renameSync(`${OUT}/${act}.part.mp4`, `${OUT}/${act}.mp4`); } console.log(act, N, "frames", ((Date.now() - t0) / 1000).toFixed(0), "s");
}
console.log(n, "frames"); console.log(errs.filter((e) => !/GPU stall|404/.test(e)).join("\n") || "no errors"); await end();
