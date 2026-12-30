/* capture.mjs <out dir> <w> <h> <scale> [acts…]: the film, taken from the page itself a frame at a time; one file per scene. */
import { open } from "./shoot.mjs"; import { spawn } from "node:child_process"; import { mkdirSync, renameSync, existsSync } from "node:fs";
const [, , OUT, W, H, SC, ...only] = process.argv, FPS = 30, NUMS = process.env.NUMS ? process.env.NUMS.split(',').map(Number) : null; mkdirSync(OUT, { recursive: true });
const { pg, errs, end } = await open({ dir: process.env.DIST || (process.env.DEMO_WORK || "/tmp/film") + "/demo/dist-film", w: +W, h: +H, q: "film=auto&s=" + SC, dpr: +SC }); await pg.evaluate(() => window.film.ready); await pg.evaluate(() => { document.querySelector("#st").classList.add("film"); window.film.frames(172, () => window.__wf ?? null); window.film.go("dark", 0); });
const cdp = await pg.context().newCDPSession(pg), take = async () => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 93, optimizeForSpeed: true })).data, "base64");
let act = "", ff = null, done = null, n = 0, t0 = Date.now(), at = 0; const want = (a) => !only.length || only.includes(a);
const close = async () => { if (!ff) return; ff.stdin.end(); const c = await done; if (c) throw new Error("ffmpeg " + c); renameSync(`${OUT}/${act}.part.mp4`, `${OUT}/${act}.mp4`); ff = null; };
for (let i = 0; i < FPS * 140; i++) {
  const t = i / FPS, a0 = await pg.evaluate((t) => { const F = window.film; return [F.act(), F.since("open", t)]; }, t);
  const keep = want(a0[0]); await pg.evaluate(([on]) => { const s = window.film.stage; s.__d ??= s.draw.bind(s); s.draw = on ? s.__d : () => {}; }, [keep || i % 40 === 0]);
  if (a0[1] >= 0 && a0[1] < 6.5 && want("open")) await pg.evaluate(async (k) => { const r = await fetch(`film-way/f${String(k).padStart(3, "0")}.png`); window.__wf?.close?.(); window.__wf = await createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }); }, Math.min(171, Math.max(0, Math.round(a0[1] * 30))));
  const now = await pg.evaluate(([t, i, nums]) => { const s = window.film.show(); if (s && nums) { if (s.sheets.length) s.fillMs = nums[0]; s.manyMs = nums[1]; } window.film.frame(t, i); return [window.film.act(), window.film.since("end", t), window.film.since("fill", t)]; }, [t, i, NUMS]);   // scenes filmed one by one keep what the first of them measured
  if (now[0] !== act) { await close(); act = now[0]; at = i; console.log(act, "from frame", i, `${((Date.now() - t0) / 1000).toFixed(0)}s`); if (act === "fill" || act === "find") { await pg.evaluate(() => window.film.waits()); await pg.evaluate(([t, i]) => window.film.frame(t, i), [t, i]); }
    if (want(act)) { ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-vf", "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", process.env.CRF || "20", "-x264-params", "keyint=60", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", `${OUT}/${act}.part.mp4`], { stdio: ["pipe", "inherit", "inherit"] }); done = new Promise((r) => { const f = ff; f.on("close", r); }); } }
  if (now[2] >= 0 && now[2] < .2) await pg.evaluate(() => window.film.waits());
  if (want(act)) { const b = await take(); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once("drain", r)); n++; }
  if (now[0] === "end" && now[1] > (+process.env.TAIL || 6.4)) break; if (only.length && act === "end" && !want("end")) break;
}
await close(); console.log(n, "frames", ((Date.now() - t0) / 1000).toFixed(0) + "s"); console.log(errs.filter((e) => !/GPU stall|404/.test(e)).join("\n") || "no errors"); await end();
