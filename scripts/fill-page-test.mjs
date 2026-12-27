/* The button that types a person's answers on an agency's page (src/fillPage.ts, src/fillKit.ts): what it must never do,
   and that it goes on by itself. How much it places, on portals nobody has seen, is scripts/fill-gym.mjs.
   Run: npm run test:fill (after scripts/placetta-fill-test.mjs). */
import { build } from "esbuild"; import { mkdtempSync, readFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { dirname, join } from "node:path"; import { fileURLToPath, pathToFileURL } from "node:url"; import { createServer } from "node:http";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), dir = mkdtempSync(join(tmpdir(), "fillpage-"));
await build({ entryPoints: [join(ROOT, "src/site/fill-page.ts")], bundle: true, minify: true, format: "iife", target: "es2020", outfile: join(dir, "page.js"), logLevel: "error" }); await build({ entryPoints: [join(ROOT, "src/fillKit.ts")], bundle: true, format: "esm", platform: "neutral", outfile: join(dir, "kit.mjs"), logLevel: "error" });
const code = readFileSync(join(dir, "page.js"), "utf8"), { filingKit, visaKit, fillBookmark, FILL_DAYS } = await import(pathToFileURL(join(dir, "kit.mjs")).href);
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
let fails = 0, n = 0; const ok = (c, what, got) => { n++; if (c) console.log("ok   " + what); else { fails++; console.log("FAIL " + what + (got === undefined ? "" : ` (got ${JSON.stringify(got)?.slice(0, 400)})`)); } };
const L = (en, value, id) => ({ id, label: { en, zh: "" }, value });
const biz = [L("Legal business name", "Jade Garden LLC"), L("Trade name", "Jade Garden"), L("Mailing address", "PO Box 12, Columbus, OH 43215"), L("Business location address", "100 Main St, Suite 4, Columbus, OH 43215"), L("Business phone", "(614) 555-0100"), L("Email", "owner@jadegarden.example"), L("EIN", "12-3456789"), L("Owner name", "Mei Chen"), L("Social Security number", "123-45-6789"), L("Bank account number", "000123456789"), L("Number of parking spaces", "14"), L("Type of food facility", "Bakery")];
const trip = [["vp_surname", "CHEN"], ["vp_given", "MEI"], ["vp_sex", "Female"], ["vp_dob", "1990-03-04"], ["vp_nationality", "China"], ["vp_purpose", "Tourism"], ["vp_arrive", "2027-04-02"], ["vp_email", "mei@example.com"], ["vp_passport", ""]].map(([id, value]) => ({ id, value }));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }), sent = []; let html = "";
const server = createServer((q, r) => { if (!/favicon/.test(q.url)) sent.push(`${q.method} ${q.url}`); r.setHeader("content-type", "text/html; charset=utf-8"); r.end(html); }); await new Promise(r => server.listen(0, "127.0.0.1", r)); const at = `http://127.0.0.1:${server.address().port}/`;
const page = await browser.newPage(), asked = []; page.on("request", r => asked.push(r.url()));
const open = async (body, kit) => { html = `<!doctype html><meta charset=utf-8>${body}`; sent.length = 0; await page.goto(at); asked.length = 0; if (kit) await go(kit); };
const go = async kit => { await page.evaluate(b => { location.href = b; }, fillBookmark(code, kit)); await page.waitForFunction(() => document.getElementById("placetta-fill")); };
const val = s => page.$eval(s, e => e.type === "checkbox" || e.type === "radio" ? e.checked : e.value), K = () => filingKit(biz, "en");

const kit = K(), carried = JSON.stringify(kit);
ok(!/123-45-6789|000123456789/.test(carried), "a Social Security number and a bank account never go into the button at all");
ok(kit.by["address|city"] === "Columbus" && kit.by["mailing|street"] === "PO Box 12" && kit.by["owner|first"] === "Mei", "an address and a name are carried in the parts sites ask for", kit.by);

await open(`<form action="/sent"><label>Legal name <input name=legal></label><label>Already typed <input name=phone aria-label="Business phone" value="999"></label><label>Social Security Number <input name=ssn></label><label>EIN <input name=ein></label><label>Card number <input name=card></label><label>Password <input type=password name=pw></label><label><input type=checkbox name=agree> I certify that this is true</label><label>Number of parking spaces <input name=park></label><button>Submit</button></form>`, kit);
ok(await val("[name=legal]") === "Jade Garden LLC" && await val("[name=ein]") === "12-3456789" && await val("[name=park]") === "14", "the business's answers and the line only this form asks are typed");
ok(await val("[name=phone]") === "999", "an answer already there is never written over");
ok(await val("[name=ssn]") === "" && await val("[name=card]") === "" && await val("[name=pw]") === "" && await val("[name=agree]") === false, "a Social Security, card or password box is left alone, and no declaration is ticked");
ok(sent.length === 1 && asked.length === 0, "nothing is submitted, and nothing leaves the page", [sent, asked]);
ok(/Yours to type: Social Security Number, Card number/.test(await page.$eval("#placetta-fill", e => e.innerText)), "what is left to the person is named", await page.$eval("#placetta-fill", e => e.innerText));

await open(`<h3>Mailing address</h3><p><label>Street <input name=ms></label></p><p><label>City <input name=mc></label></p><p><label>State <select name=mst><option value="">Select</option><option value=NY>New York</option><option value=OH>Ohio</option></select></label></p><p><label>ZIP <input name=mz maxlength=5></label></p><h3>Business location</h3><p><label>Street address <input name=ls></label></p><p><label>City <input name=lc></label></p>`, kit);
ok(await val("[name=ms]") === "PO Box 12" && await val("[name=mc]") === "Columbus" && await val("[name=mst]") === "OH" && await val("[name=mz]") === "43215", "City, State and ZIP under a mailing address are the mailing address's", [await val("[name=ms]"), await val("[name=mc]"), await val("[name=mst]")]);
ok(await val("[name=ls]") === "100 Main St, Suite 4", "and the next section's street is the shop's", await val("[name=ls]"));
await open(`<label>Name of the establishment <input name=a></label><label>Trade name <input name=b></label><label>Kind of place <select name=c><option>Select</option><option>Restaurant</option><option>Bakery</option></select></label>`, kit);
ok(await val("[name=a]") === "" && await val("[name=b]") === "Jade Garden" && await val("[name=c]") === "Bakery", "a name that could be the legal or the trade one is left; a list that offers one of the answers word for word is chosen", [await val("[name=a]"), await val("[name=c]")]);
ok(/Legal business name\s*Jade Garden LLC/.test(await page.$eval("#placetta-fill", e => e.innerText)), "what wasn't placed is listed with its answer to copy");

const v = visaKit(trip, "CN", "zh");
ok(!/passport/i.test(JSON.stringify(v)), "a visa's button never carries the passport number");
await open(`<label>Apellidos <input name=s></label><label>Nombres <input name=g></label><label>Número de pasaporte <input name=p></label><label>Nombre del padre <input name=f></label><fieldset><legend>Sexo</legend><label><input type=radio name=x value=1> Masculino</label><label><input type=radio name=x value=2> Femenino</label></fieldset><label>Fecha de nacimiento <input name=d placeholder="dd/mm/aaaa"></label><label>Fecha de llegada <input name=e></label><label>Nacionalidad <select name=n><option value="">-</option><option value=C1>Chile</option><option value=C2>China</option><option value=C3>Chipre</option></select></label>`, v);
ok(await val("[name=s]") === "CHEN" && await val("[name=g]") === "MEI" && await val("[name=x][value='2']") === true && await val("[name=d]") === "04/03/1990" && await val("[name=n]") === "C2", "a page in Spanish: the names, the sex, the date its way round and the country in its list");
ok(await val("[name=p]") === "" && await val("[name=f]") === "", "the passport number and the father's name are left");
ok(await val("[name=e]") === "", "a date box that doesn't say which way round it wants the day is left, never guessed");
const said = await page.$eval("#placetta-fill", e => e.innerText); ok(/已填 5 项/.test(said) && /抵达日期\s*2027-04-02/.test(said), "it speaks the person's language, and lists that date to copy", said);

// words in Russian and Chinese stand on their own, with a star, a bracket or "choose" beside them (LESSONS, 2026-12-26)
await open(`<label>Фамилия* <input name=s></label><label>Имя* <input name=g></label><fieldset><legend>Пол *</legend><label><input type=radio name=x value=1> Мужской</label><label><input type=radio name=x value=2> Женский</label></fieldset><label>姓（英文） <input name=zs></label><label>名（英文） <input name=zg></label><label>性别 <select name=zx><option value="">请选择</option><option value=1>男</option><option value=2>女</option></select></label>`, visaKit(trip, "CN", "zh"));
ok(await val("[name=s]") === "CHEN" && await val("[name=g]") === "MEI" && await val("[name=x][value='2']") === true, "a page in Russian: the family name, the given name and the sex", [await val("[name=s]"), await val("[name=g]"), await val("[name=x][value='2']")]);
ok(await val("[name=zs]") === "CHEN" && await val("[name=zg]") === "MEI" && await val("[name=zx]") === "2", "a page in Chinese: 姓（英文） and 名（英文） are the two names, and 女 is picked from its list", [await val("[name=zs]"), await val("[name=zg]"), await val("[name=zx]")]);

await open(`<div id=app><label>Surname <input name=s></label><button type=button onclick="document.getElementById('app').innerHTML='<label>Given names <input name=g></label>'">Next</button></div>`, visaKit(trip, "CN", "en"));
await page.click("button:has-text('Next')"); await page.waitForTimeout(1100);
ok(await val("[name=g]") === "MEI", "when the site shows its next part by itself, that is filled too, without another press");
await open(`<label>Surname <input name=s></label>`, { ...visaKit(trip, "CN", "en"), until: Date.now() - 1 });
ok(await val("[name=s]") === "" && /run out/.test(await page.$eval("#placetta-fill", e => e.innerText)), `after ${FILL_DAYS} days the button types nothing and says so`);
const bytes = fillBookmark(code, visaKit(trip, "CN", "en")).length; ok(bytes < 65000, `the bookmark is ${Math.round(bytes / 1000)} KB, under what every browser keeps`, bytes);
await browser.close(); server.close(); console.log(fails ? `\n${fails} of ${n} failed` : `\nall ${n} passed`); process.exit(fails ? 1 : 0);
