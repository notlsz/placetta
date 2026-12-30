// The shops at night, drawn by the page's own viewer (site/toy.js):
//   node scripts/art/shops/pictures.cjs wall   the wall on /someday: four sheets of twelve, four across and three down, in the order of
//                                              scripts/seo/someday-places.mjs, with each country's usual name on the sign, and the
//                                              street the home page ends on → site/img/shops
//   node scripts/art/shops/pictures.cjs og     what a chat shows over a link to it, 1200x630, with nobody's name on the board → site/media
// ONLY=jp,fr draws those alone (for og). OUT is another folder. CHROMIUM_PATH and PLAYWRIGHT say where a browser and its driver are.
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core"), ROOT = path.resolve(__dirname, "../../../site"), OG = process.argv[2] === "og", OUT = path.resolve(process.env.OUT || path.join(ROOT, OG ? "media" : "img/shops")), W = OG ? 1200 : 640, H = OG ? 630 : 480, ACROSS = 4, DOWN = 3;
(async () => {
  const { SOMEDAY } = await import("../../seo/someday-places.mjs"), { SOMEDAY_GIFTS } = await import("../../seo/someday-page.mjs"), TYPE = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".html": "text/html" };
  const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/wall.html") { r.writeHead(200, { "content-type": "text/html" }); r.end(`<!doctype html><link rel="stylesheet" href="/fonts/fonts.css"><canvas id="c" width="${W}" height="${H}"></canvas><script src="/toy.js"></script><script src="/someday.js"></script>`); return; }
    fs.readFile(path.join(ROOT, path.normalize(u)), (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": TYPE[path.extname(u)] || "application/octet-stream" }); r.end(b); } }); }).listen(0);
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
  await p.goto(`http://127.0.0.1:${sv.address().port}/wall.html`); await p.evaluate(() => { window.toy = plToy.Toy(document.getElementById("c"), { keep: true }); });
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "wall-")), only = (process.env.ONLY || "").split(",").filter(Boolean);
  const list = (OG ? [["", "us", "Yours"], ["-zh", "cn", "你的客栈"], ["-hant", "tw", "雞排"], ...Object.entries(SOMEDAY_GIFTS).filter(([id]) => id !== "tw").map(([id, sign]) => ["-" + id, id, sign])] : SOMEDAY.map(s => ["", s.id, ""])).filter(x => !only.length || only.includes(x[1]));
  for (const [i, [tail, id, sign]] of list.entries()) {
    const png = await p.evaluate(async ([id, W, H, sign]) => {
      const S = window.plSomeday, F = await S.film(id, "", "en", toy), L = F.shop.h, big = W > 1000, a = { on: false, clock: 0 }, st = S.shown(F, a, W, H), c = document.createElement("canvas"), x = c.getContext("2d"); c.width = W; c.height = H;
      if (sign) toy.sign(...S.board({ ...F.p, b: sign }, F.shop, "x"));
      // a card has room for the shop and nothing else: its board fills the picture's width
      const FOV = .36, vis = 2 * Math.tan(FOV / 2), tall = Math.max(3.2, L.hi[2]); st.dist = Math.max(9.5 / vis / (W / H), (tall + (big ? 3.8 : 4.7)) / vis); st.shift = [0, .05]; st.at = [0, 0, tall * .40]; st.yaw = -29 * Math.PI / 180; st.night = .80; if (big) { st.at[2] = tall * .44; st.pitch = 14 * Math.PI / 180; st.yaw = -24 * Math.PI / 180; } toy.draw(st);
      x.fillStyle = "#0C0B0A"; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, H * .56, 0, W / 2, H * .56, big ? W * .52 : H * .55); g.addColorStop(0, "rgba(255,190,120,.16)"); g.addColorStop(1, "rgba(255,190,120,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.drawImage(document.getElementById("c"), 0, 0); return c.toDataURL("image/png").slice(22);
    }, [id, W, H, sign]);
    const f = path.join(tmp, String(i).padStart(2, "0") + ".png"); fs.writeFileSync(f, Buffer.from(png, "base64")); process.stdout.write(id + " ");
    if (OG) execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=84,optimize=True,progressive=True)", f, path.join(OUT, `og-someday${tail}.jpg`)]);
  }
  await b.close(); sv.close(); 
  if (OG) { console.log(); fs.rmSync(tmp, { recursive: true, force: true }); return; }
  console.log("\n" + execFileSync("python3", ["-c", `
import sys,glob,os
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.png')); n=${ACROSS * DOWN}
for k in range(0,len(f),n):
    o=Image.new('RGB',(${W * ACROSS},${H * DOWN}),(12,11,10))
    for i,x in enumerate(f[k:k+n]): o.paste(Image.open(x).convert('RGB'),((i%${ACROSS})*${W},(i//${ACROSS})*${H}))
    p=os.path.join(sys.argv[2],'wall-%d.webp'%(k//n+1)); o.save(p,quality=74,method=6); print(p,os.path.getsize(p)//1024,'KB')
# the street the page ends on: the same forty-four, smaller, eleven across
if len(f)==44:
    o=Image.new('RGB',(4400,1200),(12,11,10))
    for i,x in enumerate(f): o.paste(Image.open(x).convert('RGB').resize((400,300),Image.LANCZOS),((i%11)*400,(i//11)*300))
    p=os.path.join(sys.argv[2],'street.webp'); o.save(p,quality=68,method=6); print(p,os.path.getsize(p)//1024,'KB')
`, tmp, OUT]).toString()); fs.rmSync(tmp, { recursive: true, force: true });
})();
