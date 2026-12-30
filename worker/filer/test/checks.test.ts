// npm test (needs a Chromium): human checks around the world (src/checks.ts). What must hold, a page per family:
//   - she stops at the first look, whatever the check is and whatever language it speaks, and says what the person does
//   - she sees where it is (the phone shows only that) and sees when a person has done it; she never answers one
//   - an ordinary form isn't mistaken for one: words like "code", "verification" and "slide" are on many
//   - a person can slide, and press and hold, from the live view on a phone, not only tap
// The pages carry the marks each widget's own published markup leaves, drawn here by hand: no vendor's script runs, and
// nothing here answers a real check.
import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import type { Browser, Page } from "playwright-core";
import { openBrowser } from "../src/main.ts";
import { CHECK_HOSTS, FAMILIES, typedCheck, type Ask } from "../src/checks.ts";
import { humanCheck, mustStop, staffMay } from "../src/guards.ts";
import { captchaAnswered, pageState, puzzleBox } from "../src/page.ts";
import { navAllowed } from "../src/sandbox.ts";
import { LiveViews, LIVE_JS } from "../src/live.ts";
import { closeAll, fileForm, type Form } from "./gymkit.ts";

type Session = Awaited<ReturnType<typeof openBrowser>>;
let s: Session, page: Page;
before(async () => {
  s = await openBrowser(); page = s.page as Page;
  // seven vendors' frames are named in the pages below, and nothing here reads what is in one: each is answered with an empty page. Until 2026-12-27 they
  // were really asked for, and an evening when one of them took half a minute failed the checks of a change that had nothing to do with them
  await page.route((u) => /^https?:$/.test(u.protocol) && !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), (r) => { HERE.push(r.request().url()); return r.fulfill({ status: 200, contentType: "text/html", body: "" }); });
});
/** What a page here asked of somebody outside, each answered on this machine and never sent. */
const HERE: string[] = [];
after(async () => { await s?.close(); });
const form = `<h1>Business licence</h1><p><label>Legal name <input name="n"></label></p>`, go = `<button>Continue</button>`;
const size = (w: number, h: number) => `style="display:block;width:${w}px;height:${h}px;background:#dde"`;
const show = async (body: string) => { await page.setContent(`<!doctype html><meta charset="utf-8"><form>${form}${body}${go}</form>`); return await pageState(page); };
const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const pic = (attrs: string) => `<img ${attrs} width="120" height="40" alt="">`;

/** Where it's met, the family, what the person does, and the page. */
const WORLD: [region: string, id: string | null, ask: Ask, html: string][] = [
  // everywhere
  ["North America", "recaptcha", "pictures", `<div class="g-recaptcha" ${size(304, 78)}><iframe src="https://www.google.com/recaptcha/api2/anchor?k=x&size=normal" width="304" height="78"></iframe></div><textarea name="g-recaptcha-response" style="display:none"></textarea>`],
  ["North America", "hcaptcha", "pictures", `<div class="h-captcha" ${size(303, 78)}><iframe src="https://newassets.hcaptcha.com/captcha/v1/x/static/hcaptcha.html" width="303" height="78"></iframe></div>`],
  ["Europe", "turnstile", "tick", `<div class="cf-turnstile" ${size(300, 65)}></div><input type="hidden" name="cf-turnstile-response">`],
  ["USA", "arkose", "pictures", `<div id="FunCaptcha" ${size(302, 290)}><iframe src="https://client-api.arkoselabs.com/fc/gc/?token=x" width="302" height="290"></iframe></div>`],
  ["USA", "awswaf", "pictures", `<awswaf-captcha ${size(320, 420)}></awswaf-captcha>`],
  ["Europe", "datadome", "slide", `<iframe src="https://geo.captcha-delivery.com/captcha/?initialCid=x" width="400" height="320"></iframe>`],
  ["USA", "human", "hold", `<div id="px-captcha" ${size(310, 100)}></div>`],
  ["Canada", "mtcaptcha", "type", `<div class="mtcaptcha" ${size(270, 80)}></div><input type="hidden" name="mtcaptcha-verifiedtoken">`],
  // Asia
  ["China", "geetest", "slide", `<div class="geetest_holder geetest_wind" ${size(300, 44)}><div class="geetest_radar_btn">点击按钮进行验证</div></div><input type="hidden" name="geetest_validate">`],
  ["Taiwan", "geetest", "slide", `<div class="geetest_captcha geetest_customTheme" ${size(300, 50)}><div class="geetest_btn_click" ${size(300, 50)}></div></div>`],
  ["China", "tencent", "slide", `<div id="tcaptcha_transform_dy" ${size(360, 360)}><iframe src="https://turing.captcha.gtimg.com/1/template/drag_ele.html" width="360" height="360"></iframe></div>`],
  ["China", "aliyun", "slide", `<div id="nc_1_wrapper" class="nc_wrapper" ${size(300, 34)}><span>请按住滑块，拖动到最右边</span></div>`],
  ["China", "yidun", "slide", `<div class="yidun yidun--light" ${size(320, 200)}><div class="yidun_control"></div></div>`],
  ["China, an agency's own", "slider-asia", "slide", `<div class="verifybox" ${size(330, 220)}><div class="verify-img-panel" ${size(310, 155)}></div><div class="verify-bar-area" ${size(310, 40)}>向右滑动完成验证</div></div>`],
  ["China, an agency's own", "image", "type", `<p><label>验证码 <input name="validateCode"></label>${pic(`src="/validateCode?t=1"`)}</p>`],
  ["Hong Kong", "image", "type", `<p><label>請輸入圖形驗證碼<input name="c1"></label><canvas id="cv" width="120" height="40"></canvas></p>`],
  ["Japan", "image", "type", `<p><label>画像に表示されている文字を入力してください <input name="k"></label></p>`],
  ["South Korea", "image", "type", `<p><label>자동입력 방지문자 <input name="k"></label></p>`],
  ["India", "image", "type", `<p><img src="${png}" id="captchaImage" width="150" height="46" alt="captcha"><label>Captcha Code <input name="txtCaptcha"></label></p>`],
  ["Vietnam", "image", "type", `<p><label>Nhập mã bảo vệ hiển thị trong hình <input name="k"></label></p>`],
  ["Thailand", "image", "type", `<p><label>กรอกตัวอักษรที่เห็นในภาพ <input name="k"></label></p>`],
  ["Indonesia", "image", "type", `<p><label>Masukkan kode captcha <input name="k"></label></p>`],
  // Europe
  ["Russia", "yandex", "tick", `<div class="smart-captcha" ${size(300, 100)}><iframe src="https://smartcaptcha.yandexcloud.net/checkbox.html" width="300" height="100"></iframe></div>`],
  ["Germany", "friendly", "wait", `<div class="frc-captcha" ${size(312, 66)}><input type="hidden" name="frc-captcha-solution" value=".UNSTARTED"></div>`],
  ["Austria", "altcha", "tick", `<altcha-widget ${size(260, 60)}></altcha-widget>`],
  ["Germany", "captchafox", "slide", `<div class="captchafox" ${size(300, 74)}></div>`],
  ["Germany, an agency's own", "image", "type", `<p><label>Bitte geben Sie die Zeichen aus dem Bild ein <input name="k"></label></p>`],
  ["Spain, an agency's own", null, "tick", `<p><label><input type="checkbox" name="r"> No soy un robot</label></p>`],
  ["Poland, an agency's own", "image", "type", `<p><label>Przepisz kod z obrazka <input name="k"></label></p>`],
  ["Turkey", "image", "type", `<p><label>Resimdeki karakterleri giriniz <input name="k"></label></p>`],
  // Africa and the Middle East
  ["Nigeria", "image", "type", `<div class="RadCaptcha" ${size(180, 90)}><img src="Telerik.Web.UI.WebResource.axd?type=rca&guid=1" width="180" height="50"><input name="RadCaptcha1$CaptchaTextBox"></div>`],
  ["Kenya", null, "sum", `<p><label>What is 7 + 4 = ? <input name="human"></label></p>`],
  ["Egypt", "image", "type", `<p><label>أدخل الأحرف الظاهرة في الصورة <input name="k"></label></p>`],
  ["Morocco", "image", "type", `<p><label>Recopiez le code affiché dans l'image <input name="k"></label></p>`],
  ["Tanzania", null, "tick", `<p><label><input type="checkbox"> Mimi si roboti</label></p>`],
  // South America
  ["Brazil", "image", "type", `<p><label>Digite os caracteres da imagem <input name="k"></label></p>`],
  ["Mexico", "image", "type", `<p><label>Escriba las letras de la imagen <input name="k"></label></p>`],
  ["Argentina", "image", "type", `<div class="BDC_CaptchaDiv" ${size(260, 60)}><img src="BotDetectCaptcha.ashx?get=image" width="250" height="50"></div><p><label>Código <input name="CaptchaCode"></label></p>`],
  ["Chile", "keycaptcha", "slide", `<div id="div_for_keycaptcha" ${size(330, 220)}></div>`],
  ["Colombia, an agency's own", null, "slide", `<div ${size(320, 60)}>Deslice para completar el rompecabezas</div>`],
  // Oceania
  ["Australia", "recaptcha", "pictures", `<div class="g-recaptcha" ${size(304, 78)}><iframe src="https://www.recaptcha.net/recaptcha/enterprise/anchor?k=x&size=normal" width="304" height="78"></iframe></div>`],
  ["New Zealand", null, "hold", `<div ${size(320, 60)}>Press &amp; Hold to confirm you are a human (and not a bot).</div>`],
];

test("every check stops her at the first look, in the agency's language, and says what the person does", async () => {
  for (const [region, id, ask, html] of WORLD) {
    const st = await show(html), c = humanCheck(st), stop = mustStop(st);
    assert.deepEqual([c?.family?.id ?? null, c?.ask], [id, ask], `${region}: ${id ?? ask} (${JSON.stringify(st.markers)} ${st.text.slice(0, 80)})`);
    assert.equal(stop?.reason, "captcha", region);
    assert.ok(stop!.en.length > 30 && /[\u4e00-\u9fff]/.test(stop!.zh), region);
    assert.equal(staffMay(st), true, `${region}: a check alone is one the team may take`);
  }
  const regions = new Set(WORLD.map(([r]) => r)); assert.ok(regions.size >= 25, `${regions.size} places`);
  for (const f of FAMILIES) if (!["prosopo", "lemin", "incapsula"].includes(f.id)) assert.ok(WORLD.some(([, id]) => id === f.id), `${f.id} has a page here`);
});

test("she knows where it is, so a phone shows the check and little else", async () => {
  let shown = 0;
  for (const [region, , , html] of WORLD) {
    await show(html); const b = await puzzleBox(page);
    if (!b) { assert.match(html, /robot|roboti|Deslice|Press/, `${region}: only a check that is nothing but words has no box`); continue; }
    shown++; assert.ok(b.w * b.h < 0.55 && b.x >= 0 && b.y >= 0 && b.x + b.w <= 1.001 && b.y + b.h <= 1.001, `${region}: ${JSON.stringify(b)}`);
  }
  assert.ok(shown >= WORLD.length - 5, `${shown} of ${WORLD.length} framed`);
});

test("a page drawn here asks nobody outside: each vendor's address is answered on this machine, in well under a second", async () => {
  const asked = WORLD.filter(([, , , html]) => /src="https:/.test(html)); assert.ok(asked.length >= 7, `${asked.length} pages name a vendor's address`);
  for (const [region, , , html] of asked) {
    const host = new URL(/src="(https:[^"]+)"/.exec(html)![1]).host, n = HERE.length, t = Date.now(); await show(html);
    assert.ok(HERE.slice(n).some((u) => new URL(u).host === host), `${region}: ${host} was answered here (${HERE.slice(n).join(" ") || "nothing was"})`);
    assert.ok(Date.now() - t < 5_000, `${region}: ${Date.now() - t} ms for a page that waits for nobody`);
  }
});

test("an ordinary form is not mistaken for a check", async () => {
  const fine = ["<p><label>ZIP code <input name=zipcode></label></p>", "<p><label>NAICS code <input name=naics_code></label></p>", "<p><label>Promo code <input name=promocode></label></p>", "<p><label>Country code <input name=countrycode></label></p>",
    "<p>Verification of address: attach a utility bill.</p>", "<p>We use a security deposit of $200.</p>", `<p><label>Number of seats <input type=range min=1 max=200></label></p>`, "<p>Slides must be enclosed. Drag and drop files here.</p>",
    "<p><label>Bar code (UPC) <input name=barcode></label></p>", "<p><label>Text on the sign <input name=t></label></p>", `<header><img src="/img?imageCode=logo" width=200 height=60></header><div><div><div><div><div><p>Welcome</p></div></div></div></div></div>`,
    "<p><label>营业执照编号 <input name=lic></label></p>", "<p><label>邮政编码 <input name=postcode></label></p>", "<p><label>Área del local (2 + 1 plantas) <input name=a></label></p>", "<p><label>Units 3 - 5 <input name=u></label></p>",
    `<div class="g-recaptcha" data-size="invisible" style="width:0;height:0"></div>`.replace("g-recaptcha", "grecaptcha-badge")];
  for (const html of fine) { const st = await show(html); assert.equal(humanCheck(st), null, `${html} -> ${JSON.stringify(humanCheck(st))}`); }
});

test("a code sent to the owner is the owner's, never called a picture; and the team never sees that page", async () => {
  for (const html of [`<p><label>短信验证码 <input name="sms"></label></p>`, `<p><label>验证码 <input name="verifyCode"></label><button type="button">获取验证码</button></p>`, `<p><label>Código recibido <input name="c"></label></p>`, `<p><label>인증번호 <input name="c"></label><button type="button">인증번호 발송</button></p>`]) {
    const st = await show(html); assert.equal(mustStop(st)?.reason, "code", html);
  }
  // an account's own code page: the box is called verify_code and the page says where the code went
  for (const html of [`<h1>Check your email</h1><p>We sent a 6-digit code to owner@acme.test.</p><p><label>Verification code <input name="verify_code"></label></p>`, `<h1>验证</h1><p>验证码已发送至 138****0000</p><p><label>验证码 <input name="yzm"></label></p>`, `<p>Hemos enviado un código a su correo</p><p><label>Código <input name="validatecode"></label></p>`]) {
    const st = await show(html); assert.equal(humanCheck(st), null, html.slice(0, 60));
  }
  assert.equal(humanCheck(await show(`<p>We'll email you once it's approved.</p><p><label>Characters in the picture <input name="captchacode"></label></p>`))?.ask, "type", "a promise to write is not a code sent");
  const both = await show(`<div class="g-recaptcha" ${size(304, 78)}></div><p><label>验证码 <input name="verifyCode"></label><button type="button">获取验证码</button></p>`);
  assert.equal(mustStop(both)?.reason, "captcha"); assert.equal(staffMay(both), false);
});

test("she sees a person has done it: the widget's own answer, its own mark, never a score kept in the background", async () => {
  await show(WORLD.find(([, id]) => id === "geetest")![3]);
  assert.equal(await captchaAnswered(page, ["geetest"]), false);
  await page.evaluate(() => { (document.querySelector("[name=geetest_validate]") as HTMLInputElement).value = "x"; });
  assert.equal(await captchaAnswered(page, ["geetest"]), true);
  await show(`<div class="yidun yidun--light" ${size(320, 40)}></div>`); assert.equal(await captchaAnswered(page, ["yidun"]), false);
  await page.evaluate(() => document.querySelector(".yidun")!.classList.add("yidun--success")); assert.equal(await captchaAnswered(page, ["yidun"]), true);
  // a proof of work still computing isn't done; a reCAPTCHA score in the background doesn't answer the picture of letters
  await show(WORLD.find(([, id]) => id === "friendly")![3]); assert.equal(await captchaAnswered(page, ["friendly"]), false, ".UNSTARTED");
  await show(`<textarea name="g-recaptcha-response">score</textarea>` + WORLD.find(([r]) => r === "Brazil")![3]); assert.equal(await captchaAnswered(page, ["image"]), false);
});

test("a check may load inside the agency's page, never as the page; her own box for it is never hers to fill", () => {
  for (const h of ["challenges.cloudflare.com", "geetest.com", "captcha.qq.com", "smartcaptcha.yandexcloud.net", "captcha-delivery.com"]) {
    assert.ok(CHECK_HOSTS.includes(h)); assert.equal(navAllowed(`https://${h}/x`, ["agency.gov"], false), true); assert.equal(navAllowed(`https://${h}/x`, ["agency.gov"], true), false);
  }
  assert.equal(navAllowed("https://evil-geetest.com/x", ["agency.gov"], false), false);
  assert.equal(typedCheck({ type: "text", tag: "input", label: "Enter the characters shown in the image", name: "x", id: "", autocomplete: "" }), "type");
});

// ---------------------------------------------------------------- in a filing
after(closeAll);
const filing = (check: string): Form => ({ pages: [`<h1>Business registration: step 1</h1><form method="post" action="/next/1"><p><label>Legal name <input name="q1"></label></p>${check}<button type="submit">Continue</button></form>`], frames: {}, want: { q1: "Acme & Sons \"Noodle\" LLC" }, labels: ["Legal name"], what: [] });

test("a widget that passes a visitor by itself calls nobody; one that doesn't still goes to a person", { timeout: 120_000 }, async () => {
  const turnstile = (js: string) => `<div class="cf-turnstile" ${size(300, 65)}></div><input type="hidden" name="cf-turnstile-response" id="t"><script>${js}</script>`;
  const f = filing(turnstile(`setTimeout(()=>{document.getElementById("t").value="ok"},900)`)), x = await fileForm(f);
  assert.equal(x.sent.length, 1, JSON.stringify(x.r)); assert.equal(x.sent[0].q1, x.store.f.payload.fields![0].value);
  assert.ok(x.log.some((l) => /passed by itself/.test(l)), "and the log says so"); assert.ok(!x.store.f.agent_log.some((e) => e.kind === "need_person"));
  const y = await fileForm(filing(turnstile("")));
  assert.equal(y.sent.length, 0); assert.equal(y.r?.kind, "needs_you"); assert.ok(y.store.f.agent_log.some((e) => e.kind === "need_person" && e.ref === "captcha"));
});

test("letters in a picture: a person types them, and she goes on by herself once they stand still; she never types them", { timeout: 120_000 }, async () => {
  const f = filing(`<p><label>Enter the characters shown in the image <input name="code"></label></p>`); const there: { page?: Page } = {}; let x0 = { f: { agent_log: [] as { kind: string }[] } };
  const open = (async (...a: Parameters<typeof openBrowser>) => { const o = await openBrowser(...a); there.page = o.page as Page; return o; }) as typeof openBrowser;
  const person = (async () => { for (let i = 0; i < 200; i++) { await new Promise((r) => setTimeout(r, 100)); const pg = there.page; if (!pg) continue; const box = pg.locator("[name=code]"); if (!(await box.count().catch(() => 0))) continue; assert.equal(await box.inputValue(), "", "she left it empty"); if (!x0.f.agent_log.some((e) => e.kind === "need_person")) continue; assert.ok(await pg.locator("[name=q1]").inputValue(), "the rest is filled before anyone is called"); await new Promise((r) => setTimeout(r, 400)); for (const k of "7KQ2M") { await box.press(k); await new Promise((r) => setTimeout(r, 60)); } return; } })();
  const x = await fileForm(f, { open, holdMs: 20_000, seen: (st) => { x0 = st as typeof x0; } }); await person;
  assert.equal(x.sent.length, 1, JSON.stringify(x.r)); assert.equal(x.sent[0].code, "7KQ2M"); assert.equal(x.sent[0].q1, x.store.f.payload.fields![0].value);
  assert.ok(x.store.f.agent_log.some((e) => e.kind === "need_person" && /type the letters in the picture/.test(e.en)));
});

// ---------------------------------------------------------------- a person on a phone, sliding and holding
const servers: Server[] = [];
after(() => { for (const x of servers) { x.closeAllConnections(); x.close(); } });
const AGENCY = `<!doctype html><meta charset="utf-8"><body style="margin:0"><h1>步骤 3</h1><div class="verifybox" style="position:absolute;left:300px;top:160px;width:330px;height:220px;background:#eee">
<div class="verify-img-panel" style="width:310px;height:155px;background:#cde;position:relative"><i id="piece" style="position:absolute;left:0;top:60px;width:44px;height:44px;background:#246"></i><i style="position:absolute;left:200px;top:60px;width:44px;height:44px;border:2px dashed #246;box-sizing:border-box"></i></div>
<div class="verify-bar-area" style="width:310px;height:40px;background:#fff;position:relative">向右滑动完成验证<b id="knob" style="position:absolute;left:0;top:0;width:44px;height:40px;background:#48c"></b></div></div>
<button id="hold" style="position:absolute;left:300px;top:440px;width:330px;height:70px">Press and hold to confirm you are a human</button>
<script>let d=null,x=0;const k=document.getElementById("knob"),p=document.getElementById("piece");window.path=[];
k.onpointerdown=(e)=>{d=e.clientX;k.setPointerCapture(e.pointerId)};k.onpointermove=(e)=>{if(d===null)return;x=Math.max(0,Math.min(266,e.clientX-d));k.style.left=p.style.left=x+"px";path.push(x)};
k.onpointerup=()=>{d=null;window.slid=x;if(Math.abs(x-200)<=6)document.querySelector(".verifybox").innerHTML="<p>验证通过</p>";else k.style.left=p.style.left="0px"};
let t=0;const h=document.getElementById("hold");h.onpointerdown=()=>{t=performance.now()};h.onpointerup=()=>{window.heldFor=performance.now()-t}</script>`;

test("from a phone, a person slides the piece into the gap, and presses and holds", { timeout: 120_000 }, async () => {
  const views = new LiveViews("https://worker.test"), phone = await (page.context().browser() as Browser).newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
  try {
    const srv = createServer(async (q, r) => { let b = ""; for await (const c of q) b += c; const u = new URL(q.url!, "http://x"); if (u.pathname === "/live.js") { r.writeHead(200, { "content-type": "text/javascript" }); return r.end(LIVE_JS); } const a = await views.handle(q.method!, u.pathname, b); r.writeHead(a.status, { "content-type": a.type }); r.end(a.body as string); });
    servers.push(srv); await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    await page.setContent(AGENCY);
    const v = views.open(page as never, 60_000, undefined, undefined, () => puzzleBox(page))!, me = await phone.newPage();
    await me.goto(`http://127.0.0.1:${(srv.address() as { port: number }).port}/live/${v.token}`);
    await me.waitForSelector("#win.near"); await me.waitForTimeout(400);
    // the phone's picture: where the knob is on it, and how far the gap is, in the picture's own pixels
    const at = async (sel: string) => { const b = (await page.locator(sel).boundingBox())!, vp = page.viewportSize()!, i = (await me.locator("#shot").boundingBox())!; return { x: i.x + ((b.x + b.width / 2) / vp.width) * i.width, y: i.y + ((b.y + b.height / 2) / vp.height) * i.height, k: i.width / vp.width }; };
    const knob = await at("#knob"); assert.ok(knob.k * 44 > 40, `the knob is big enough for a thumb: ${Math.round(knob.k * 44)}px`);
    const cdp = await phone.newCDPSession(me), touch = (type: string, x?: number, y?: number) => cdp.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: x === undefined ? [] : [{ x, y: y! }] });
    await touch("touchStart", knob.x, knob.y);
    for (let i = 1; i <= 24; i++) { await touch("touchMove", knob.x + (200 * knob.k * i) / 24, knob.y + Math.sin(i) * 1.5); await me.waitForTimeout(25); }
    await me.waitForTimeout(250); await touch("touchEnd");
    await page.waitForFunction(() => (window as unknown as { slid?: number }).slid !== undefined, undefined, { timeout: 10_000 });
    const r = await page.evaluate(() => ({ slid: (window as unknown as { slid: number }).slid, steps: (window as unknown as { path: number[] }).path.length, said: document.querySelector(".verifybox")!.textContent }));
    assert.ok(Math.abs(r.slid - 200) <= 6, `the piece followed the finger to ${r.slid} of 200`); assert.ok(r.steps >= 8, `${r.steps} steps on the way`); assert.match(r.said!, /验证通过/);
    // press and hold, on the whole page
    await me.locator("#all").click().catch(() => undefined); await me.waitForTimeout(300);
    const h = await at("#hold"); await touch("touchStart", h.x, h.y); await me.waitForTimeout(1800); await touch("touchEnd");
    await page.waitForFunction(() => (window as unknown as { heldFor?: number }).heldFor !== undefined, undefined, { timeout: 10_000 });
    const held = await page.evaluate(() => (window as unknown as { heldFor: number }).heldFor); assert.ok(held > 1000, `held for ${Math.round(held)} ms`);
    // a tap is still a tap
    await page.evaluate(() => { document.body.addEventListener("click", () => { (window as unknown as { taps: number }).taps = ((window as unknown as { taps?: number }).taps ?? 0) + 1; }); });
    await touch("touchStart", h.x, h.y); await touch("touchEnd"); await me.waitForTimeout(700);
    assert.equal(await page.evaluate(() => (window as unknown as { taps?: number }).taps), 1);
  } finally { await phone.close(); }
});
