/* /visas and /together, walked in WebKit: the engine under Safari, every browser on an iPhone, and WeChat on one. Chromium hid three
   things from us for a day that this showed in an hour (docs/LESSONS.md, 2026-12-25).

     apt-get install --no-install-recommends webkit2gtk-driver xvfb
     npm run walk:webkit [folder for the pictures]

   It is WebKitGTK, not a phone: no touch, a desktop's fonts, and it draws slowly, which is a test of its own. Looks at site/ as it
   is on disk, with nothing of ours to answer it. Not in CI: the pictures are for a person. Exit 1 when something didn't hold. */
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const BIN = ["/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser", "/usr/lib/aarch64-linux-gnu/webkit2gtk-4.1/MiniBrowser"].find(existsSync);
if (!BIN || spawnSync("which", ["WebKitWebDriver"]).status !== 0) { console.log("no WebKit here: apt-get install --no-install-recommends webkit2gtk-driver xvfb"); process.exit(0); }
if (!process.env.DISPLAY) { const r = spawnSync("xvfb-run", ["-a", "-s", "-screen 0 1500x1400x24", process.execPath, ...process.argv.slice(1)], { stdio: "inherit" }); process.exit(r.status ?? 1); }
const OUT = resolve(process.argv[2] || "/tmp/webkit-walk"); mkdirSync(OUT, { recursive: true });

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png" };
let BASE = "";
const server = createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (/^\/(rest|functions)\//.test(u)) { r.writeHead(200, { "content-type": "application/json" }); return r.end(/visa_group$/.test(u) ? '{"people":[]}' : /visa_ways$/.test(u) ? "{}" : "null"); }
  let f = join("site", u); if (existsSync(f + ".html")) f += ".html"; if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  const x = extname(f); r.writeHead(200, { "content-type": TYPES[x] || "application/octet-stream" });
  // our server's address is turned to this one: a page here never reaches the live database
  r.end(x === ".js" || x === ".html" ? readFileSync(f, "utf8").replace(/https:\/\/[a-z]+\.supabase\.co/g, BASE) : readFileSync(f));
});
await new Promise(f => server.listen(0, "127.0.0.1", f)); BASE = `http://127.0.0.1:${server.address().port}`;

const PORT = 4500 + Math.floor(Math.random() * 400), env = { ...process.env, LIBGL_ALWAYS_SOFTWARE: "1", NO_AT_BRIDGE: "1" }; for (const k of ["http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY"]) delete env[k];
const driver = spawn("WebKitWebDriver", [`--port=${PORT}`], { env, stdio: "ignore" }); process.on("exit", () => driver.kill());
const nap = ms => new Promise(f => setTimeout(f, ms)); await nap(900);
const call = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${PORT}${p}`, { method: m, headers: { "content-type": "application/json" }, body: m === "POST" ? JSON.stringify(b || {}) : undefined }), j = await r.json(); if (j.value?.error) throw new Error(`${j.value.error}: ${String(j.value.message).slice(0, 200)}`); return j.value; };
const s = await call("POST", "/session", { capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary: BIN, args: ["--automation"] } } } }), at = `/session/${s.sessionId}`;
await call("POST", `${at}/window/rect`, { width: 447, height: 900 }).catch(() => {});
const js = (f, ...a) => call("POST", `${at}/execute/sync`, { script: `return (${f}).apply(null, arguments)`, args: a });
const until = async (f, ms = 20000) => { for (const end = Date.now() + ms; Date.now() < end; await nap(120)) { const v = await js(f).catch(() => null); if (v) return v; } return null; };
const shot = async n => { const f = join(OUT, n + ".png"); writeFileSync(f, Buffer.from(await call("GET", `${at}/screenshot`), "base64")); return f; };
const key = v => call("POST", `${at}/actions`, { actions: [{ type: "key", id: "k", actions: [{ type: "keyDown", value: v }, { type: "keyUp", value: v }] }] });
const go = async p => { await call("POST", `${at}/url`, { url: BASE + p }); await js(() => { window.__errs = []; addEventListener("error", e => __errs.push(String(e.message))); addEventListener("unhandledrejection", e => __errs.push("promise " + (e.reason && e.reason.message))); }); };
let bad = 0; const ok = (y, w, d) => { console.log(`${y ? "ok  " : "FAIL"} ${w}${y ? "" : "  -> " + JSON.stringify(d)}`); if (!y) bad++; };
const num = () => js(() => +document.querySelector("#world-en [data-n]").dataset.v);
console.log(`WebKitGTK ${s.capabilities.browserVersion}, pictures in ${OUT}`);

await go("/together"); await js(() => { localStorage.clear(); localStorage.setItem("pl-passport", "CN"); }); await go("/together"); await nap(2500); await shot("together");
ok(await js(() => !!document.querySelector("#world-en")) && await until(() => document.querySelector("#world-en.wd-on") && true), "the globe starts");
// the top left corner of the page is the page: nothing from far down it is painted there
const corner = f => { try { return execFileSync("python3", ["-I", "-c", "import sys\nfrom PIL import Image\nim = Image.open(sys.argv[1]).convert('RGB')\nprint(min(im.getpixel((x, y))[0] for x in range(0, 14) for y in range(0, 14)))", f]).toString().trim(); } catch { return "no Pillow"; } };
await js(() => scrollTo(0, 0)); await nap(500); const c1 = corner(await shot("together-top")); ok(c1 === "no Pillow" || +c1 > 244, "nothing is painted in the corner of /together", c1);
await js(() => document.querySelector("#world-en").scrollIntoView({ block: "start", behavior: "instant" })); await nap(1200);
const alone = await num(); await js(() => document.querySelector("#world-en [data-has-of]").click()); await nap(400); await js(() => document.querySelector('dialog [data-v="SCH"]').click()); await nap(1600); await shot("visas-held");
const list = await js(() => { const d = document.querySelector("dialog"), b = d.getBoundingClientRect(); return [...d.querySelectorAll("[data-v]")].every(x => { const r = x.getBoundingClientRect(); return r.height > 30 && r.top >= b.top && r.bottom <= b.bottom; }); });
await js(() => document.querySelector("dialog .gv-btn").click()); await nap(500); ok(list && (await num()) > alone + 30, "the list of visas is all in sight, and a Schengen visa opens more than thirty places", [alone, await num()]);
await js(() => document.querySelector("#world-en [data-add]").click()); await nap(300); await js(() => { const i = document.activeElement; i.value = "India"; i.dispatchEvent(new Event("input", { bubbles: true })); }); await nap(200); await key("\uE007"); await nap(900);
ok((await js(() => document.querySelectorAll("#world-en .wd-p .wd-cc:not(:empty)").length)) === 2, "a friend's passport is added");
await js(() => document.querySelector("#world-en [data-rail] [data-at]").click()); await nap(900); const card = () => js(() => !document.querySelector("#world-en [data-card]").hidden); const open = await card(); await shot("a-place"); await key("\uE00C"); await nap(200); ok(open && !(await card()), "a place opens, and Escape puts it away");
await js(() => document.querySelector("#world-en [data-pic]").click()); const pic = await until(() => { const i = document.querySelector("dialog [data-shot] img"); return i && i.naturalWidth ? [i.naturalWidth, i.naturalHeight] : null; }); await nap(400); await shot("the-picture"); ok(pic && pic.join() === "1080,1440", "the picture to send is drawn", pic);
ok(/#[a-z2-9]{10}\.CN-SCH\.IN$/.test(await js(() => document.querySelector("dialog .wd-url").textContent.trim())), "and the link carries everyone"); const e1 = await js(() => window.__errs); ok(!e1.length, "no error on /together", e1);

await js(() => { localStorage.clear(); localStorage.setItem("pl-passport", "CN"); }); await go("/visas"); await until(() => window.vzVisa && window.vzVisa.data() && true); await nap(1200); const c2 = corner(await shot("visas")); ok(c2 === "no Pillow" || +c2 > 244, "nothing is painted in the corner of /visas", c2);
await js(() => window.vzVisa.open("MX", "test")); await nap(900); await js(() => document.querySelector("#check-en .vz-have").scrollIntoView({ block: "center", behavior: "instant" })); await nap(500); await shot("mexico");
await js(() => document.querySelector('#check-en [data-have="SCH"]').click()); await nap(900); await shot("mexico-held"); const said = await js(() => document.querySelector("#check-en [data-out]").innerText); ok(/You don.t need another visa/.test(said) && !/Pay \$/.test(said), "a Schengen visa takes the price off Mexico", said.slice(0, 200));
const e2 = await js(() => window.__errs); ok(!e2.length, "no error on /visas", e2);
await call("DELETE", at).catch(() => {}); server.close(); console.log(bad ? `\n${bad} didn't hold` : "\nall held"); process.exit(bad ? 1 : 0);
