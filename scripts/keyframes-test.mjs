/* Key frames in a real browser (src/keyframes.ts): a screen share becomes a picture of each step, one PDF page each, and
   a video someone sends does too. Teach Odelia's "Show her once" (src/Playbooks.tsx) rests on it, so it is held here:
     - a new page is a step, typing is a step once some time has passed, a cursor moving is not
     - the PDF has a page per step, captioned, under the size a document may have
     - a video recorded by a browser (its length unknown until sought, the Chrome WebM case) gives its steps too
   Run: npm run test:keyframes. Playwright as scripts/crash-smoke.mjs finds it. */
import { build } from "esbuild";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

const out = await build({ entryPoints: [join(ROOT, "src/keyframes.ts")], bundle: true, format: "iife", globalName: "KF", write: false, platform: "browser", logLevel: "error" });
const code = out.outputFiles[0].text;

let pass = 0, fail = 0;
const ok = (c, what, got) => { if (c) { pass++; console.log("ok  ", what); } else { fail++; console.log("FAIL", what, got === undefined ? "" : JSON.stringify(got).slice(0, 300)); } };

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent("<!doctype html><title>keyframes</title><body></body>");
  await page.addScriptTag({ content: code });

  // 1. a live share: a form page, a new page, typing, then only a cursor moving
  const live = await page.evaluate(async () => {
    const c = Object.assign(document.createElement("canvas"), { width: 1280, height: 720 });
    document.body.append(c);
    const x = c.getContext("2d");
    const pageA = () => { x.fillStyle = "#fff"; x.fillRect(0, 0, 1280, 720); x.fillStyle = "#1d3557"; x.fillRect(0, 0, 1280, 90); x.fillStyle = "#e9ecef"; for (let i = 0; i < 5; i++) x.fillRect(80, 140 + i * 100, 700, 44); };
    const pageB = () => { x.fillStyle = "#f8f9fa"; x.fillRect(0, 0, 1280, 720); x.fillStyle = "#2a9d8f"; x.fillRect(0, 0, 1280, 140); x.fillStyle = "#264653"; x.fillRect(900, 200, 300, 400); };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    pageA();
    const s = await KF.fromStream(c.captureStream(10), { every: 120, slow: 700 });
    // keep the canvas painting so the stream has frames
    let paint = pageA; const keepAlive = setInterval(() => paint(), 60);
    await wait(500);
    paint = pageB; await wait(500);
    // typing into a field: a line of dark text, a few hundred pixels wide
    const typed = () => { pageB(); x.fillStyle = "#111"; x.font = "28px sans-serif"; x.fillText("Lucky Leaf Tea LLC, 136-20 Roosevelt Ave", 80, 300); };
    paint = typed; await wait(900);
    // only a cursor moving about
    let k = 0; paint = () => { typed(); x.fillStyle = "#000"; x.fillRect(400 + (k++ % 5) * 3, 420, 2, 18); }; await wait(1600);
    clearInterval(keepAlive);
    const frames = await s.stop();
    const pdf = await KF.toPdf(frames, "Screen recording test");
    const bytes = new Uint8Array(await pdf.arrayBuffer());
    let txt = ""; for (let i = 0; i < bytes.length; i += 0x8000) txt += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return { n: frames.length, ats: frames.map(f => Math.round(f.at)), sizes: frames.map(f => f.jpeg.size), dims: frames.map(f => [f.w, f.h]), pdf: { head: txt.slice(0, 5), pages: (txt.match(/\/Type\s*\/Page(?![s\w])/g) || []).length, size: bytes.length, captioned: /Step 1 of/.test(txt) || txt.includes("Step") } };
  });
  ok(live.n === 3, "a share of a form page, a new page and typing gives three steps, and the cursor moving adds none", live);
  ok(live.ats.every((t, i) => i === 0 || t > live.ats[i - 1]) && live.sizes.every(b => b > 1000) && live.dims.every(([w, h]) => w === 1280 && h === 720), "each step is a picture in order, at the screen's size up to 1280 wide", live);
  ok(live.pdf.head === "%PDF-" && live.pdf.pages === live.n, "the steps are one PDF, a page each", live.pdf);
  ok(live.pdf.size < 4_200_000, "under the size one document may have", live.pdf.size);

  // 2. a video recorded by a browser: three screens, its length unknown until it is sought to the end
  const vid = await page.evaluate(async () => {
    const c = Object.assign(document.createElement("canvas"), { width: 640, height: 400 });
    const x = c.getContext("2d");
    const colors = ["#e63946", "#457b9d", "#2a9d8f"];
    const stream = c.captureStream(15);
    const type = ["video/webm;codecs=vp8", "video/webm"].find(t => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(stream, { mimeType: type });
    const parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
    let col = colors[0]; const t = setInterval(() => { x.fillStyle = col; x.fillRect(0, 0, 640, 400); x.fillStyle = "#fff"; x.fillRect(40, 40, 200, 30); }, 40);
    rec.start(200);
    for (const cl of colors) { col = cl; await new Promise(r => setTimeout(r, 1100)); }
    await new Promise(r => { rec.onstop = r; rec.stop(); });
    clearInterval(t);
    const blob = new Blob(parts, { type: "video/webm" });
    const frames = await KF.fromFile(blob, { every: 250 });
    return { n: frames.length, size: blob.size, dims: frames.map(f => [f.w, f.h]) };
  });
  ok(vid.n >= 3 && vid.n <= 4, "a browser's own WebM recording of three screens gives its three steps", vid);

  // 3. a file this browser can't play: it throws, and the page sends the video itself instead
  const bad = await page.evaluate(async () => { try { await KF.fromFile(new Blob([new Uint8Array(4096).fill(7)], { type: "video/mp4" })); return "no error"; } catch (e) { return String(e.message || e); } });
  ok(bad !== "no error", "a file that won't play says so, so the page sends the video itself", bad);

  // 4. the rule itself: a new page, typing after a while, and a cursor
  const rule = await page.evaluate(() => [KF.keep(0.3, 100), KF.keep(0.005, 9000), KF.keep(0.005, 2000), KF.keep(0.0005, 60000), KF.changed([0, 0, 0, 0], [0, 30, 0, 0]), KF.changed([1, 2], [1]), KF.changed([110, 110, 110, 9, 9, 9], [110, 160, 110, 9, 9, 9], 3)]);
  ok(JSON.stringify(rule) === JSON.stringify([true, true, false, false, 0.25, 1, 0.5]), "a new page is a step at once, typing after eight seconds, a cursor never; thumbnails of different sizes count as changed, and a colour of the same brightness is a change", rule);
} finally {
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
