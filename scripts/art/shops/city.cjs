// The shops as a city sees them (site/city.js): each one alone at night on nothing, from one far camera, so that any number of them stand side by side
// on one grid of streets. No name is on a board: the page writes the visitor's own there, so each board's four corners go with the picture.
//   node scripts/art/shops/city.cjs            → site/img/shops/city.webp, and the corners for site/city.js on the screen
//   NEAR=1 node scripts/art/shops/city.cjs     → site/img/shops/city-near.webp, the four nearest the first store, larger
// OUT is another folder. CHROMIUM_PATH and PLAYWRIGHT say where a browser and its driver are.
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core"), ROOT = path.resolve(__dirname, "../../../site"), OUT = path.resolve(process.env.OUT || path.join(ROOT, "img/shops"));
// sixteen that read as different places from far away; the first is the one a single store is
const LIST = (process.env.ONLY || (process.env.NEAR ? "us gb nl hk" : "us fr jp mx gb cn it be kr sg nl es hk au se br")).split(" ");
// NEAR=1: the four that stand nearest the first store, more than twice as large, for looking at closely → city-near.webp
const NEAR = !!process.env.NEAR, K = NEAR ? 100 : 44, X0 = -5.8, X1 = 5.8, Y0 = -2.9, Y1 = 5.7, UP = NEAR ? 2 : 3, W = Math.round((X1 - X0) * K), H = Math.round((Y1 - Y0) * K), YAW = -29 * Math.PI / 180, PITCH = 30 * Math.PI / 180, R = 220, FOV = 2 * Math.atan((Y1 - Y0) / 2 / R);
(async () => {
  const TYPE = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2" };
  const sv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/c.html") { r.writeHead(200, { "content-type": "text/html" }); r.end(`<!doctype html><canvas id="c" width="${W * UP}" height="${H * UP}"></canvas><script src="/toy.js"></script>`); return; }
    fs.readFile(path.join(ROOT, path.normalize(u)), (e, b) => { if (e) { r.writeHead(404); r.end(); return; } if (u === "/toy.js") b = Buffer.from(b.toString().replace("w / h, 1, 80)", "w / h, 120, 320)")); r.writeHead(200, { "content-type": TYPE[path.extname(u)] || "application/octet-stream" }); r.end(b); }); }).listen(0);
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
  await p.goto(`http://127.0.0.1:${sv.address().port}/c.html`); await p.evaluate(() => { window.toy = plToy.Toy(document.getElementById("c"), { keep: true }); });
  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "city-")), signs = [];
  for (const [i, id] of LIST.entries()) {
    const [png, sign] = await p.evaluate(async ([id, YAW, PITCH, R, FOV, cx, cy]) => {
      const shop = await plToy.read(await (await fetch(`/img/shops/${id}.shop`)).arrayBuffer()); toy.show(shop); toy.sign(null, null);
      // the middle of the picture: right along the screen, up the screen
      const c = Math.cos(YAW), s = Math.sin(YAW), sp = Math.sin(PITCH), cp = Math.cos(PITCH), at = [c * cx - sp * s * cy, s * cx + sp * c * cy, cp * cy];
      toy.draw({ yaw: YAW, pitch: PITCH, dist: R, at, fov: FOV, paint: 1, night: .84, lit: 1, glow: .30, sign: 0, open: 1, time: 0 });
      return [document.getElementById("c").toDataURL("image/png").slice(22), shop.h.marks.sign];
    }, [id, YAW, PITCH, R, FOV, (X0 + X1) / 2, (Y0 + Y1) / 2]);
    fs.writeFileSync(path.join(tmp, String(i).padStart(2, "0") + ".png"), Buffer.from(png, "base64"));
    const c = Math.cos(YAW), s = Math.sin(YAW), sp = Math.sin(PITCH), cp = Math.cos(PITCH), q = ([x, y, z]) => [(c * x + s * y - X0), Y1 - (-sp * s * x + sp * c * y + cp * z)]; signs.push([sign[0], sign[1], sign[3]].flatMap(v => q(v).map(n => +n.toFixed(3)))); process.stdout.write(id + " ");
  }
  await b.close(); sv.close();
  console.log("\n" + execFileSync("python3", ["-c", `
import sys,glob,os
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.png')); n=${NEAR ? 2 : 4}; W,H=${W},${H}
o=Image.new('RGBA',(W*n,H*-(-len(f)//n)),(12,11,10,0))
for i,x in enumerate(f):
    a=Image.open(x).convert('RGBA'); o.paste(a.resize((W,H),Image.LANCZOS),((i%n)*W,(i//n)*H))
p=os.path.join(sys.argv[2],'${NEAR ? "city-near" : "city"}.webp'); o.save(p,quality=66,alpha_quality=70,method=6); print(p,o.size,os.path.getsize(p)//1024,'KB')
`, tmp, OUT]).toString().trim()); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`size ${W}x${H}, ${K} dots a unit; boards (top left, top right, bottom left, in units from the picture's corner):\n${JSON.stringify(signs)}`);
})();
