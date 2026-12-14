// Renders one scene to a transparent PNG: node render.mjs "<scene.html?query>" <out.png> <w> <h>, with this folder
// served on port 4940 and three@0.170.0 in node_modules beside the scenes (README.md).
const { chromium } = await import(process.env.PLAYWRIGHT);
const [, , page, out, w = "1600", h = "1600"] = process.argv;
const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = []; p.on("pageerror", e => errs.push(String(e))); p.on("console", m => m.type() === "error" && errs.push(m.text()));
await p.goto(`http://localhost:4940/${page}`);
await p.waitForFunction(() => window.done === true, null, { timeout: 120000 }).catch(e => errs.push("timeout " + e.message));
const data = await p.evaluate(() => document.querySelector("canvas")?.toDataURL("image/png"));
if (data) (await import("node:fs")).writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
console.log(out, data ? "ok" : "no canvas", JSON.stringify(await p.evaluate(() => window.probe || null)), errs.slice(0, 3).join(" | "));
await b.close();
