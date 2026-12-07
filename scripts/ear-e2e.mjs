/* The device ear end to end, in a real browser (npm run test:ear): the sample app, served with production's
   headers (vercel.json, so the CSP is the one users get), a fake microphone that plays real speech (a FLEURS clip,
   Mandarin, then Cantonese), the offer to download the model, the download (Hugging Face answered from local files),
   a take heard a phrase at a time on the device, and Done: the words must land in the box, close to what was said,
   and Cantonese in Traditional characters (the device ear writes it in Simplified: LESSONS 2026-12-07).

   Needs the model files on disk (the first run downloads them, about 240 MB, into .ear-cache/), a FLEURS clip
   (python3 with numpy and soundfile reads it) and Playwright's Chromium.
   Options: --dir <folder> serve an existing sample build; --shots <folder> save the offer at 375, 768 and 1280. */
import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
// Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core (what CI installs), then a global copy
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/opt/npm-tools/node_modules/playwright/index.mjs"));

// the model and tokens, from the same pinned URLs the app uses (src/ear/models.ts)
const models = readFileSync(join(ROOT, "src/ear/models.ts"), "utf8");
const url = (re) => { const m = models.match(re); if (!m) throw new Error("model URL not found"); return m[1].replace("${HF}", "https://huggingface.co/csukuangfj"); };
const MODEL = url(/sensevoice: \{\s*model: \{ url: `([^`]+)`/), TOKENS = url(/sensevoice: \{[\s\S]*?tokens: \{ url: `([^`]+)`/);
const cache = join(ROOT, ".ear-cache"); mkdirSync(cache, { recursive: true });
const local = (u) => join(cache, u.split("/").slice(-3).join("_"));
// on CI the browser downloads the model from Hugging Face itself, as a user's does; elsewhere (a sandbox whose browser
// can't reach it, or --offline) Hugging Face is answered from files on disk
const offline = !process.env.CI || args.includes("--offline");
if (offline) for (const u of [MODEL, TOKENS]) if (!existsSync(local(u))) {
  console.log("downloading", u.split("/").pop(), "...");
  const r = spawnSync("curl", ["-sfL", "-o", local(u), u], { stdio: "inherit" });
  if (r.status !== 0) { console.error("test:ear: couldn't download the model"); process.exit(1); }
}

// a clip from FLEURS dev, with a second of quiet before and three after, as a 16 kHz WAV for the fake mic: the first in
// the archive for Mandarin, the first without digits for Cantonese (the ear writes 四十 where FLEURS writes 40)
function clip(code, name, noDigits) {
  const speech = join(cache, `fleurs-${name}.wav`), refFile = join(cache, `fleurs-${name}.txt`);
  if (!existsSync(speech)) {
    const py = `
import io, re, sys, tarfile, urllib.request
base = "https://huggingface.co/datasets/google/fleurs/resolve/main/data/" + sys.argv[3]
tsv = urllib.request.urlopen(base + "/dev.tsv").read().decode()
ref = {c[1]: c[2] for c in (l.split("\\t") for l in tsv.split("\\n")) if len(c) > 3}
with urllib.request.urlopen(base + "/audio/dev.tar.gz") as r, tarfile.open(fileobj=r, mode="r|gz") as t:
    for m in t:
        n = m.name.split("/")[-1]
        if n in ref and not (sys.argv[4] == "1" and re.search(r"[0-9]", ref[n])):
            data = t.extractfile(m).read(); break
import numpy as np, soundfile as sf
x, rate = sf.read(io.BytesIO(data), dtype="float32")
x = x if x.ndim == 1 else x.mean(axis=1)
x = np.concatenate([np.zeros(rate, np.float32), x, np.zeros(rate * 3, np.float32)])
sf.write(sys.argv[1], x, rate, subtype="PCM_16")
open(sys.argv[2], "w").write(ref[n])
`;
    const r = spawnSync("python3", ["-c", py, speech, refFile, code, noDigits ? "1" : "0"], { stdio: "inherit" });
    if (r.status !== 0) { console.error(`test:ear: couldn't fetch the FLEURS ${name} clip`); process.exit(1); }
  }
  return { speech, said: readFileSync(refFile, "utf8").trim() };
}
const TAKES = [
  { lang: "zh", name: "Mandarin", ...clip("cmn_hans_cn", "cmn", false) },
  { lang: "yue", name: "Cantonese", ...clip("yue_hant_hk", "yue", true) },
];
// the site's own Simplified-to-Traditional dictionary (the 繁 button's), to find a Simplified character in the box
const { runInNewContext } = await import("node:vm");
const occ = {}; runInNewContext(readFileSync(join(ROOT, "site/vendor/opencc-cn2t.js"), "utf8"), { globalThis: occ, self: occ });
const toTrad = occ.OpenCC.Converter({ from: "cn", to: "t" });

let dir = opt("dir", ""), made = "";
if (!dir) {
  made = dir = mkdtempSync(join(tmpdir(), "placetta-ear-"));
  console.log("Building the sample app ...");
  const b = spawnSync("npx", ["vite", "build", "--mode", "sample", "--outDir", join(dir, "app"), "--emptyOutDir", "--logLevel", "error"], { stdio: "inherit", cwd: ROOT });
  if (b.status !== 0) { console.error("test:ear: the sample build failed"); process.exit(1); }
}

// production's headers for each path (vercel.json "headers"), so the page runs under the CSP users get
const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
const rules = (vercel.headers ?? []).map((h) => ({ re: new RegExp("^" + h.source.replace(/\(\?!/g, "(?!").replace(/\/\(\.\*\)/g, "/(.*)").replace(/\(\.\*\)/g, "(.*)") + "$"), headers: h.headers }));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  for (const r of rules) if (r.re.test(path)) for (const h of r.headers) res.setHeader(h.key, h.value);
  let file = join(dir, path);
  // the site's files the app loads from the root (/hant.js, /vendor/opencc-cn2t.js: Traditional characters)
  if (!existsSync(file) && /^\/(hant\.js$|vendor\/)/.test(path)) file = join(ROOT, "site", path);
  if (!existsSync(file) || statSync(file).isDirectory()) file = path.startsWith("/app") ? join(dir, "app/index.html") : join(dir, path, "index.html");
  if (!existsSync(file)) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const origin = `http://127.0.0.1:${server.address().port}`;

const problems = [], shots = opt("shots", "");
for (const { lang, name, speech, said } of TAKES) {
  console.log(`\n${name}`);
  const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${speech}`, "--autoplay-policy=no-user-gesture-required"] });
  const problem = (p) => problems.push(`${name}: ${p}`);
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, permissions: ["microphone"] });
    // Hugging Face, answered from the files on disk, with the CORS headers it sends (a 240 MB body is too big for some
    // Playwright versions to hand over, so CI downloads for real)
    if (offline) await ctx.route("https://huggingface.co/**", (route) => {
      const u = route.request().url();
      const f = u === MODEL ? local(MODEL) : u === TOKENS ? local(TOKENS) : null;
      if (!f) return route.fulfill({ status: 404, body: "" });
      return route.fulfill({ status: 200, path: f, headers: { "access-control-allow-origin": "*", "content-type": "application/octet-stream" } });
    });
    await ctx.addInitScript((l) => { try { localStorage.setItem("placetta-voice-lang", l); } catch { /* blocked */ } window.__earPhrases = []; }, lang);
    const page = await ctx.newPage();
    page.on("console", (m) => { const t = m.text(); if (/Content Security Policy/i.test(t)) problem(`CSP: ${t.slice(0, 200)}`); });
    page.on("pageerror", (e) => problem(`page error: ${String(e).slice(0, 200)}`));
    await page.goto(`${origin}/app/`);
    await page.waitForSelector("#root > *", { timeout: 20000 });
    await page.waitForTimeout(1200);
    const box = page.getByPlaceholder(/Ask Odelia/).first();
    await box.waitFor({ state: "visible", timeout: 15000 });
    const listen = async () => { await box.click(); await page.keyboard.press("Control+Shift+Space"); await page.locator(".voice").waitFor({ timeout: 15000 }); };
    await listen();
    const offer = page.locator(".vear");
    await offer.waitFor({ timeout: 10000 }).catch(() => problem("the offer to download the model didn't show"));
    if (shots && lang === "zh") {
      mkdirSync(shots, { recursive: true });
      for (const [w, h] of [[375, 812], [768, 1024], [1280, 860]]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300); await page.screenshot({ path: join(shots, `ear-offer-${w}.png`) }); }
      await page.setViewportSize({ width: 1280, height: 860 });
    }
    await page.locator(".vear-get").click();
    const t0 = Date.now();
    await page.waitForFunction(() => !document.querySelector(".vear-get") && !document.querySelector(".vear-bar"), null, { timeout: 300000 });
    console.log(`${offline ? "loaded from disk" : "downloaded from Hugging Face"} and checked in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    // this take was the browser's: drop it, and start one the device hears
    await page.locator(".vclose").click();
    await page.waitForTimeout(500);
    await listen();
    await page.locator(".vear", { hasText: /this device|本机/ }).waitFor({ timeout: 10000 }).catch(() => problem("the take didn't say it's heard on this device"));
    if (shots) await page.screenshot({ path: join(shots, `ear-listening-${lang}-1280.png`) });
    // the clip plays (a second of quiet, the sentence, three of quiet); a phrase shows when it ends
    const t1 = Date.now();
    await page.waitForFunction(() => { const t = document.querySelector(".vtext:not(.hint)"); return !!t && /\p{Script=Han}/u.test(t.textContent ?? ""); }, null, { timeout: 60000 })
      .then(() => console.log(`first phrase on screen ${((Date.now() - t1) / 1000).toFixed(1)} s after the take began`))
      .catch(() => problem("no phrase showed while listening"));
    // Done once the whole clip has played (a person presses it after they stop talking), not at the first phrase
    const clipSeconds = (statSync(speech).size - 44) / 2 / 16000;
    await page.waitForTimeout(Math.max(0, t1 + clipSeconds * 1000 + 500 - Date.now()));
    const done = Date.now();
    await page.locator(".vbtn.primary").click();
    await page.waitForFunction(() => { const t = document.querySelector("textarea"); return !!t && t.value.trim().length > 0; }, null, { timeout: 30000 }).catch(() => problem("nothing landed in the box"));
    // the take ended in quiet, so its last phrase was heard during the pause: Done lands at once (on the live site it
    // waited 3.5 s while the quiet after the last word was heard as a phrase of its own: LESSONS 2026-12-07)
    const after = (Date.now() - done) / 1000;
    if (after > 1.5) problem(`the words landed ${after.toFixed(1)} s after Done; a take that ends in quiet should land at once`);
    const got = await page.locator("textarea").first().inputValue();
    // the microphone read on the audio thread, under production's CSP (a worklet inlined as a data: URL was refused
    // there, and every take fell back to the page's thread: LESSONS 2026-12-07)
    const tap = await page.evaluate(() => window.__earTap);
    if (tap !== "worklet") problem(`the microphone was read by ${tap ?? "nothing"}, not the AudioWorklet`);
    // what the ear was given, phrase by phrase, kept as 16 kHz WAVs for a second listen off the page
    const phrases = await page.evaluate(() => (window.__earPhrases ?? []).map((p) => Array.from(p)));
    phrases.forEach((p, i) => {
      const b = Buffer.alloc(44 + p.length * 2);
      b.write("RIFF", 0); b.writeUInt32LE(36 + p.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
      b.writeUInt32LE(16000, 24); b.writeUInt32LE(32000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(p.length * 2, 40);
      p.forEach((v, k) => b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + k * 2));
      writeFileSync(join(cache, `phrase-${lang}-${i}.wav`), b);
    });
    console.log(`${phrases.length} phrases given to the ear: ${phrases.map((p) => (p.length / 16000).toFixed(1) + " s").join(", ")}`);
    // only speech is heard: never the clip's quiet (a second before, three after), nor the room before the first word
    const heard = phrases.reduce((n, p) => n + p.length / 16000, 0);
    if (heard > clipSeconds - 4) problem(`the ear was given ${heard.toFixed(1)} s of a ${clipSeconds.toFixed(1)} s clip with 4 s of quiet in it`);
    console.log(`in the box ${after.toFixed(1)} s after Done: ${got}`);
    console.log(`said: ${said}`);
    // characters in common, as a rough check (the scorer proper is scripts/eval)
    const units = (s) => [...s.replace(/[^\p{Script=Han}\w]/gu, "")];
    const a = units(said), b = units(got), common = a.filter((c) => b.includes(c)).length;
    if (common / Math.max(1, a.length) < 0.8) problem(`the box holds too little of what was said (${common} of ${a.length} characters)`);
    // Cantonese in Traditional characters, as a Cantonese speaker reads it (SenseVoice writes Simplified)
    if (lang === "yue") {
      const simplified = [...got].filter((c) => /\p{Script=Han}/u.test(c) && toTrad(c) !== c);
      if (simplified.length) problem(`Simplified characters in the box: ${simplified.join("")}`);
    }
  } finally {
    await browser.close();
  }
}
server.close();
if (made) rmSync(made, { recursive: true, force: true });
if (problems.length) { console.error("test:ear: FAIL\n  " + problems.join("\n  ")); process.exit(1); }
console.log("test:ear: the device ear downloaded, heard real Mandarin and Cantonese a phrase at a time, and the words landed in the box, Cantonese in Traditional characters");
