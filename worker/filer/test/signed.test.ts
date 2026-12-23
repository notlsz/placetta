// npm test: who Odelia says she is (src/signed.ts), and the puzzle shown big on a phone (page.ts puzzleBox, live.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createPublicKey, generateKeyPairSync, verify } from "node:crypto";
import { createServer } from "node:http";
import { chromium } from "playwright-core";
import { LIVE_JS, LiveViews } from "../src/live.ts";
import { openBrowser } from "../src/main.ts";
import { puzzleBox } from "../src/page.ts";
import { signerFrom } from "../src/signed.ts";

const pem = () => generateKeyPairSync("ed25519").privateKey.export({ type: "pkcs8", format: "pem" }) as string;
const good = (s: string, base: string, x: string) => verify(null, Buffer.from(base), createPublicKey({ key: { kty: "OKP", crv: "Ed25519", x }, format: "jwk" }), Buffer.from(/^sig1=:(.+):$/.exec(s)![1], "base64"));

test("signed requests: a site can check them with the published key, and they carry no path or value", () => {
  const s = signerFrom({ FILER_SIGNING_KEY: pem() }, "https://filer.example.com")!, now = Date.parse("2026-12-23T00:00:00Z");
  const d = s.directory(now), keys = JSON.parse(d.body).keys;
  assert.deepEqual(Object.keys(keys[0]).sort(), ["crv", "kty", "x"], "the public half only");
  const h = s.headers("https://Portal.agency.gov/apply?ein=12-3456789", now), params = h["signature-input"].slice(5);
  assert.ok(good(h.signature, `"@authority": portal.agency.gov\n"signature-agent": "https://filer.example.com"\n"@signature-params": ${params}`, keys[0].x));
  assert.ok(!good(h.signature, `"@authority": other.gov\n"signature-agent": "https://filer.example.com"\n"@signature-params": ${params}`, keys[0].x), "good for that site only");
  assert.match(params, /tag="web-bot-auth"/); assert.match(params, new RegExp(`expires=${now / 1000 + 60};`));
  assert.ok(!JSON.stringify(h).includes("3456789") && !JSON.stringify(h).includes("apply"));
  assert.ok(good(d.headers.Signature, `"@authority";req: filer.example.com\n"@signature-params": ${d.headers["Signature-Input"].slice(5)}`, keys[0].x));
});
test("no key, a wrong key or no public address: nothing is signed", () => {
  assert.equal(signerFrom({}, "https://a.com"), null); assert.equal(signerFrom({ FILER_SIGNING_KEY: "nonsense" }, "https://a.com"), null); assert.equal(signerFrom({ FILER_SIGNING_KEY: pem() }, null), null);
  assert.equal(signerFrom({ FILER_SIGNING_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }) as string }, "https://a.com"), null);
});
test("the puzzle fills a phone's screen, and a tap lands where it looks like it does", { timeout: 60_000 }, async () => {
  const s = await openBrowser(), page = s.page;
  await page.setContent(`<h1>Apply</h1><p style="height:200px">Words</p><div class="g-recaptcha" style="position:absolute;left:480px;top:300px;width:304px;height:78px;background:#ddd" onclick="this.id='hit'">I'm not a robot</div>`);
  const box = (await puzzleBox(page))!;
  assert.ok(box && box.w < 0.4 && box.x > 0.2, JSON.stringify(box));
  const views = new LiveViews("https://filer.example.com"), v = views.open(page as never, 60_000, undefined, "Tick the box.", () => puzzleBox(page))!, at = new URL(v.url).pathname;
  const srv = createServer(async (q, r) => {
    if (q.url === "/live.js") { r.setHeader("content-type", "text/javascript"); r.end(LIVE_JS); return; }
    let b = ""; for await (const c of q) b += c;
    const a = await views.handle(q.method!, q.url!.split("?")[0], b); r.writeHead(a.status, { "content-type": a.type }); r.end(a.body);
  });
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const b = await chromium.launch({ executablePath: process.env.FILER_CHROMIUM || undefined }), phone = await b.newPage({ viewport: { width: 390, height: 800 } });
  try {
    await phone.goto(`http://127.0.0.1:${(srv.address() as { port: number }).port}${at}`);
    await phone.waitForSelector("#win.near", { timeout: 10_000 }); await phone.waitForTimeout(900);
    if (process.env.SHOT) await phone.screenshot({ path: process.env.SHOT });
    const w = (await phone.locator("#win").boundingBox())!;
    assert.ok(w.width / (box.w * 1280) > 0.9, "about as big as on a computer");
    await phone.mouse.click(w.x + w.width / 2, w.y + w.height / 2);
    await page.waitForSelector("#hit", { timeout: 5000 });
    await phone.click("#all"); assert.equal(await phone.locator("#win.near").count(), 0, "the whole page is one tap away");
  } finally { await b.close(); srv.closeAllConnections(); srv.close(); await s.close(); }
});
