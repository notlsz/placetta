/* The page's own two words on the sign over the shop, made ahead: site/img/sign/en and zh. Each is one picture of two halves, the
   letters as they hang there unlit and, under them, their light, which the sheet lays one over the other (site/landing.css, .sg-y).
   Each is an .avif, a quarter of the bytes with no steps in the long fade of the light, and a smaller .webp for the browsers that can't
   read that; and -m.avif is a phone's. Six files, because the host takes only so many (npm run test:host). The same maker draws them that draws a visitor's name
   on their machine (src/site/lit.ts), so writing a name changes the name and nothing else. Run it after changing lit.ts, the letters in
   sign.ts, the sign's typeface or the street behind it, and commit the six; `npm run test:doors` fails until you do.
   The letters are the site's own files, never this machine's (site/landing.css, --news and --zhserif). It needs Python's Pillow:

     PLAYWRIGHT=<playwright-core/index.mjs> CHROMIUM_PATH=<chrome> npm run lit:pictures */
import { createServer } from "node:http"; import { readFileSync, existsSync, mkdirSync, statSync } from "node:fs"; import { join, extname, dirname } from "node:path"; import { fileURLToPath } from "node:url"; import { execFileSync } from "node:child_process";
const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "site"), OUT = process.argv[2] || join(SITE, "img", "sign"), TYPE = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".webp": "image/webp" };
const server = createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]), f = join(SITE, u); if (u === "/") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end('<!doctype html><link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/fonts/fonts-zh.css"><img class="sg-s" src="/media/street-l.webp"><script src="/sign.js"></script>'); } if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPE[extname(f)] || "application/octet-stream" }); r.end(readFileSync(f)); });
await new Promise(ok => server.listen(0, "127.0.0.1", ok)); mkdirSync(OUT, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright"), b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--force-color-profile=srgb"] }), p = await b.newPage(); await p.goto(`http://127.0.0.1:${server.address().port}/`);
const pack = "import sys, io; from PIL import Image; i = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGBA'); i.save(sys.argv[1], **(dict(quality=50, speed=2) if sys.argv[1].endswith('avif') else dict(quality=74, alpha_quality=100, method=6)))";
for (const [id, name, font] of [["en", "Your brand", '"Newsreader"'], ["zh", "您的品牌", '"Noto Serif SC"']]) for (const [end, k] of [[".avif", 1.6], ["-m.avif", 1], [".webp", 1.1]]) {
  const made = await p.evaluate(async ([name, font, k]) => { const h = await window.PlacettaSign.draw({ name, logo: null, k, font, plain: true }), c = document.createElement("canvas"); c.width = h.on.width; c.height = h.on.height * 2; const g = c.getContext("2d"); g.drawImage(h.off, 0, 0); g.drawImage(h.on, 0, h.on.height); return c.toDataURL(); }, [name, font, k]);
  const f = join(OUT, id + end); execFileSync("python3", ["-I", "-c", pack, f], { input: Buffer.from(made.split(",")[1], "base64") }); console.log(`${id}${end} ${Math.round(statSync(f).size / 102.4) / 10} KB`);
}
await b.close(); server.close();
