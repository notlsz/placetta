// npm run test:ontology: /permission-ontology says only what the product and its files say, and its figure works.
//   1. every plan of every American city stands on its own governments: each point on the plate of the one that gives it, on the figure,
//      apart from the others, and the plates' names apart from each other and off the nation; the city is in its county and its state;
//   2. every number on the page is its file's, in three scripts, and the agent's answer is the server's own;
//   3. no claim that can't be checked, no other company, no price, and a person authorizes;
//   4. in a real browser: a pick answers with that plan, the points and the steps walk it, every permission on file is drawn, nothing
//      runs off a phone, what a visitor picks leaves the page only with the briefing form, and the form sends what was typed.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { call } from "./ontology-call.mts";

let bad = 0, good = 0, plans = 0;
const ok = (x: unknown, what: string, more = "") => { if (x) good++; else { bad++; console.log(`FAIL ${what}${more ? `: ${more}` : ""}`); } };
type P = [number, number]; type Plate = { ring: P[][]; z: number };
type Kit = { R: number; W: number; H: number; YAW: number; plates(us: unknown, st: unknown, slug: string): Plate[]; seats(p: Plate, n: number): P[]; has(p: P, r: P[]): boolean; edge(p: P, r: P[]): number; scene(p: Plate[], l: number[], o: object): { svg: string; at: P[]; tags: P[] };
  rows(c: unknown, k: string, s: unknown, l: number): { name: string; agency: string; level: number; quote: string }[]; names(us: unknown, slug: string, st: string, c: string, r: unknown[], w: unknown, zh?: string): string[] };
const read = (f: string) => readFileSync(f, "utf8"), JS = read("site/ontology.js"), a = JS.indexOf("/* kit */"), b = JS.indexOf("/* /kit */");
const KIT = new Function(JS.slice(a, b) + "; return KIT")() as Kit, PLAN = (f: string) => JSON.parse(read(`site/guides/plan/${f}.json`));
type Ix = { cities: [string, string, string, string[], number[], string][]; kinds: string[][] };
const ix = PLAN("index") as Ix, us = ix.cities.filter((c) => c[5] === "United States"), said = PLAN("evidence") as Record<string, [number, string?, string?, string?]>;

// 1. every plan there is, and the extremes of plans there could be
const GEO = (f: string) => JSON.parse(read(`site/data/jurisdictions/${f}.json`)), geo = GEO("us") as { in: Record<string, { state: number[][]; counties: Record<string, number[][]> }>; nation: number[][]; states: Record<string, number[][]>; cities: Record<string, [string, string, string, number, number, number, number]> };
const pairs = (r: number[]) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i], r[2 * i + 1]] as P), on = (p: P, rs: number[][], slack: number) => rs.some((r) => KIT.has(p, pairs(r)) || KIT.edge(p, pairs(r)) <= slack);
const laid = new Set<string>();
const check = (plates: Plate[], levels: number[], name: string, yaw = KIT.YAW, open = 1) => {
  const s = KIT.scene(plates, levels, { yaw, open, on: 1 }), far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  ok(s.at.length === levels.length && !/NaN|Infinity|undefined/.test(s.svg), `${name}: every permission has its point, and every line its numbers`);
  ok(s.at.every((p) => p[0] >= KIT.R && p[0] <= KIT.W - KIT.R && p[1] >= KIT.R && p[1] <= KIT.H - KIT.R), `${name}: every point is on the figure`);
  if (open < 1) return;
  let near = 999; s.at.forEach((p, i) => s.at.forEach((q, j) => { if (j > i && levels[i] === levels[j]) near = Math.min(near, far(p, q)); })); ok(near >= 2 * KIT.R + 2, `${name}: the points stand apart`, near.toFixed(1));
  let over = 999; s.at.forEach((p, i) => s.at.forEach((q, j) => { if (j > i) over = Math.min(over, far(p, q)); })); ok(over >= KIT.R, `${name}: no point hides another's number`, over.toFixed(1));
  ok(s.tags[1][1] - s.tags[0][1] >= 63.9 && s.tags[2][1] - s.tags[1][1] >= 40, `${name}: the plates' names stand apart`, s.tags.map((t) => Math.round(t[1])).join(" "));
};
for (const c of us) {
  const slug = c[0], at = geo.cities[slug]; ok(at, `${slug} has its outlines`); if (!at) continue; const st = geo.in[at[0]] as { state: number[][]; counties: Record<string, number[][]> }, here: P = [at[3], at[4]];
  ok(at[0] === (c as unknown as string[])[7], `${slug} is in ${at[0]}`, String((c as unknown as string[])[7])); ok(on(here, st.counties[at[1]], 12) && on(here, st.state, 12) && on(here, geo.states[at[0]], 14) && on(here, geo.nation, 20), `${slug} stands in its county, its state and the nation`);
  const plates = KIT.plates(geo, st, slug), j = PLAN(slug); ok(plates.length === 4 && plates.every((p) => p.ring.length > 0 && p.ring[0].length >= 4 && p.ring.flat(2).every(Number.isFinite)), `${slug}: four plates, each with an outline`);
  for (const k of Object.keys(j.g)) {
    const rows = KIT.rows(j, k, said, 0), lv = rows.map((r) => r.level); plans++; ok(rows.every((r) => r.name && r.agency && r.level >= 0 && r.level <= 3), `${k} in ${slug}: every permission has a name, an authority and a level`);
    if (laid.has(slug + lv)) continue; laid.add(slug + lv); check(plates, lv, `${k} in ${slug}`);
    for (const l of [0, 1, 2, 3]) { const n = lv.filter((x) => x === l).length, seats = KIT.seats(plates[l], n); ok(seats.length === n && seats.every((p) => plates[l].ring.some((r) => KIT.has(p, r)) || KIT.edge(p, plates[l].ring[0]) <= 16), `${k} in ${slug}: each point is on the plate of the government that gives it`); }
  }
}
ok(plans > 1000, "every American plan was laid out", String(plans));
{ const plates = () => KIT.plates(geo, geo.in.NY, "new-york-city"); for (const l of [[], [0], [3, 3], Array(8).fill(0), Array(16).fill(2), Array.from({ length: 24 }, (_, i) => i % 4)]) check(plates(), l, `${l.length} points`); for (const [yaw, open] of [[9, 1], [-9, 0], [NaN, NaN], [-0.3, 0.5]]) check(plates(), [0, 1, 2, 3], `turned ${yaw}, open ${open}`, yaw, Number.isNaN(open) ? 0 : open); }

// 2 and 3. what the pages say
const wall = PLAN("wall"), named = readdirSync("site/data/licenses").filter((f) => f.endsWith(".json")).reduce((n, f) => n + JSON.parse(read(`site/data/licenses/${f}`)).rows.length, 0) + wall.forms;
const molds = JSON.parse(read("docs/eval-molds.json")), third = molds.same_form.third_business, n = (x: number) => x.toLocaleString("en-US");
const PAGES = [["site/permission-ontology.html", "en"], ["site/zh/permission-ontology.html", "zh"], ["site/zh-hant/permission-ontology.html", "hant"]];
const now = JSON.parse(JSON.stringify(call())); ok(JSON.stringify(now) === JSON.stringify(JSON.parse(read("scripts/seo/ontology-call.json"))), "the agent's answer on the page is the server's own", "npm run ontology:call, then npm run seo");
for (const [f, l] of PAGES) {
  const h = read(f), art = h.slice(h.indexOf("<article"), h.lastIndexOf("</article>")), txt = art.replace(/<select[\s\S]*?<\/select>/g, " ").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
  for (const [k, v] of Object.entries({ authorities: wall.agencies, permissions: named, evidence: wall.n, filings: wall.forms })) ok(txt.includes(n(v as number)), `${f}: the ${k} are counted`, n(v as number));
  for (const v of [third.with_molds.on_file_done_pct, third.today.on_file_done_pct, third.with_molds.written_right_pct]) ok(txt.includes(`${v}%`), `${f}: ${v}% is docs/eval-molds.json's`);
  ok(txt.includes(String(molds.forms)) && /sample businesses|样例企业|樣例企業/.test(txt), `${f}: says what the memory was measured on`);
  ok(txt.includes(now.permit.source.quote) && txt.includes(now.permit.agency), `${f}: prints the server's answer`);
  ok(!/palantir|foundry|harvey|vanta|bloomberg|norm ai/i.test(art), `${f}: names no other company`);
  ok(!/\b(leading|best|only|first)\b[^.]{0,20}\b(in the world|platform|company)|world's|100,?000x|\d+x\b|revolutionary|unmatched|领先|全球第一|唯一|颠覆/i.test(txt), `${f}: claims no rank and no multiple`);
  ok(!/\$\s?\d[\d,]*\s*(a|per)\s*(month|year|store)|起价|报价单/.test(txt), `${f}: puts no price of ours on the program`);
  ok(/until the owner says yes|点头之前|點頭之前/.test(txt), `${f}: a person authorizes, and the page says so`);
  ok(!/ [·•] |—/.test(txt), `${f}: no dot or long dash between words`);
  ok((h.match(/<h1[\s>]/g) || []).length === 1 && /rel="canonical"/.test(h) && (h.match(/hreflang=/g) || []).length >= 4, `${f}: one heading, its address, and the other scripts`);
  const pre = l === "en" ? "" : l === "zh" ? "/zh" : "/zh-hant"; ok(art.includes(`href="${pre || "/"}#wall"`) && art.includes(`href="${pre}/plan?kind=restaurant&amp;city=london"`) && txt.includes(String(ix.cities.length - us.length)), `${f}: any sentence can be checked, and the cities abroad are counted and one press away`);
  if (l !== "en") ok(!/The Permission Ontology|Authority<|Resolved in/.test(art), `${f}: is in Chinese`);
}
for (const [f, to] of [["site/index.html", "/permission-ontology"], ["site/zh.html", "/zh/permission-ontology"], ["site/zh-hant.html", "/zh-hant/permission-ontology"], ["site/pricing.html", "/permission-ontology"], ["site/zh/pricing.html", "/zh/permission-ontology"], ["site/zh-hant/pricing.html", "/zh-hant/permission-ontology"]]) ok(read(f).includes(`href="${to}"`), `${f} leads to it`);
for (const [f, l] of PAGES) { const img = `site/media/og-ontology${l === "en" ? "" : "-" + l}.jpg`, b = readFileSync(img); let i = 2; while (i < b.length && !(b[i] === 0xff && b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2)) i += 2 + b.readUInt16BE(i + 2); ok(read(f).includes(`property="og:image" content="https://www.placetta.com/${img.slice(5)}"`) && b.readUInt16BE(i + 7) === 1200 && b.readUInt16BE(i + 5) === 630 && b.length < 2e5, `${f}: a link to it shows its own picture, 1200 by 630`); }
ok(["", "/zh", "/zh-hant"].every((p) => read("site/sitemaps/pages.xml").includes(`https://www.placetta.com${p}/permission-ontology<`)), "all three are in the sitemap");
// the whole country at once: every number in it counted again here, from each city's own plan
type All = { kinds: Record<string, [number, number, number, number, number, string]>; at: P[]; names: string[] };
const whole = (f: string) => { const h = read(f), i = h.indexOf("data-all-data>"); return JSON.parse(h.slice(i + 14, h.indexOf("</script>", i))) as All; }, ALL = whole(PAGES[0][0]), byName = [...us].sort((x, y) => x[1].localeCompare(y[1]));
const COUNT = Object.fromEntries(ix.kinds.map(([k]) => { const here = byName.filter((c) => PLAN(c[0]).g[k]), rows = here.flatMap((c) => { const j = PLAN(c[0]); return (j.g[k].f as number[]).map((i) => j.f[i] as [string, string, string, string, string, string, { i: string }]); }); return [k, [rows.length, new Set(rows.map((r) => r[6].i)).size, here.length, new Set(here.map((c) => (c as unknown as string[])[7])).size, new Set(rows.map((r) => r[2])).size]]; })) as Record<string, number[]>;
{ const off = Object.keys(COUNT).filter((k) => ALL.kinds[k]?.slice(0, 5).join() !== COUNT[k].join()); ok(Object.keys(COUNT).length === Object.keys(ALL.kinds).length && !off.length, "the country's permissions, filings, cities, states and agencies are counted from the plans, for every business", off.map((k) => `${k}: says ${ALL.kinds[k]?.slice(0, 5)}, is ${COUNT[k]}`).slice(0, 4).join(" | ")); }
{ const bad = Object.entries(ALL.kinds).filter(([k, v]) => v[5].length !== us.length * 4 || byName.some((c, i) => { const g = PLAN(c[0]).g[k], n = v[5].slice(i * 4, i * 4 + 4); return g ? [...n].reduce((s, x) => s + parseInt(x, 36), 0) !== g.f.length : n !== "...."; })); ok(!bad.length, "and each city's column is as tall as its list is long", bad.map((x) => x[0]).slice(0, 5).join()); }
ok(ALL.at.length === us.length && ALL.at.every((p) => p.every(Number.isFinite)) && ALL.names.join() === byName.map((c) => c[1]).join(), "every American city on file stands on the map, under its own name");
for (const [f] of PAGES) { const h = read(f), n0 = /data-all-k>([\d,]+)</.exec(h)?.[1], four = [...h.matchAll(/data-all-n="\d">([\d,]+)</g)].map((m) => m[1]).join("|"), r = COUNT.restaurant; ok(n0 === n(r[4]) && four === r.slice(0, 4).map(n).join("|"), `${f}: the restaurant's numbers are there with no script`, `${n0} ${four}`); }

// 4. in a browser
const HERE = join(process.cwd(), "worker/filer/node_modules/playwright-core/index.mjs"), any = (x: string) => import(x) as Promise<any>;
const pw = await any(process.env.PLAYWRIGHT || "playwright").catch(() => any(HERE)).then((m) => (m.chromium ? m : m.default));   // no browser is a failure, never a skip
{
  const TYPE: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp" };
  const sv = createServer((q, s) => { const u = decodeURIComponent(new URL(q.url!, "http://x").pathname); let f = join("site", u); if (!f.startsWith("site")) { s.writeHead(403); return void s.end(); } if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html"); if (!existsSync(f)) f += ".html"; if (!existsSync(f)) { s.writeHead(404); return void s.end(); } s.writeHead(200, { "content-type": TYPE[extname(f)] ?? "application/octet-stream" }); s.end(readFileSync(f)); });
  await new Promise<void>((r) => sv.listen(0, "127.0.0.1", () => r())); const base = `http://127.0.0.1:${(sv.address() as { port: number }).port}`;
  const br = await pw.chromium.launch({ args: ["--font-render-hinting=none"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const open = async (path: string, w: number, h: number) => { const p = await br.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" }), out: string[] = [], err: string[] = []; p.on("pageerror", (e: Error) => err.push(e.message)); await p.route((u: URL) => !u.href.startsWith(base), (r: { request(): { url(): string; postData(): string | null }; abort(): void }) => { out.push(r.request().url() + " " + (r.request().postData() ?? "")); r.abort(); }); await p.goto(base + path, { waitUntil: "load" }); return { p, out, err }; };
  const ready = (p: any, c: string, k: string) => p.waitForFunction(([c, k]: string[]) => { const h = document.querySelector<HTMLAnchorElement>("[data-plan-link]")!.href; return h.includes(`city=${c}`) && h.includes(`kind=${k}`) && /ms|毫秒/.test(document.querySelector("[data-sum]")!.textContent!) && document.querySelectorAll("[data-fig] .nd").length > 0; }, [c, k]);
  for (const [path, lang] of [["/permission-ontology", 0], ["/zh/permission-ontology", 1], ["/zh-hant/permission-ontology", 2]] as const) {
    const { p, err } = await open(path, 1280, 800), t = (s: string) => p.innerText(s) as Promise<string>;
    const first = await t("[data-card] h2"); ok(/4/.test(first) && (await p.locator("[data-fig] .nd").count()) === 13, `${path}: the example is there with no press`, first);
    await p.click("[data-next]"); await p.waitForFunction(() => document.querySelector("[data-card] h2 i")!.textContent === "5"); ok((await p.getAttribute('[data-seq] [data-i="4"]', "aria-pressed")) === "true" && (await p.locator('[data-fig] .nd.on[data-i="4"]').count()) === 1, `${path}: Next walks the filing order, on the figure and in the row`);
    await p.click('[data-fig] .nd[data-i="8"] circle'); ok(/9/.test(await t("[data-card] h2 i")), `${path}: a point on the figure opens its permission`);
    await p.selectOption("select[data-city]", "seattle"); await ready(p, "seattle", "restaurant");
    const j = PLAN("seattle"), rows = KIT.rows(j, "restaurant", said, lang); ok((await p.locator("[data-fig] .nd").count()) === rows.length && (await p.locator("[data-seq] button").count()) === rows.length, `${path}: Seattle's plan has its own points`, String(rows.length));
    ok((await t("[data-card] h2 span")).trim() === rows[0].name, `${path}: and opens on its first permission`, `${await t("[data-card] h2 span")} / ${rows[0].name}`);
    ok((await t("[data-sum]")).includes(String(j.g.restaurant.k)), `${path}: and counts its authorities`); ok(/city=seattle/.test(await p.getAttribute("[data-plan-link]", "href") ?? ""), `${path}: and leads to its full plan`);
    const tags = await p.evaluate(() => [...document.querySelectorAll("[data-tag] span")].map((e) => e.textContent)) as string[]; ok(tags.length === 4 && (lang ? tags.every((x) => /[\u4e00-\u9fff]/.test(x) && !/[a-z]/i.test(x)) : tags.join("|") === "Seattle|King County|Washington|United States"), `${path}: the plates are the city, its county, its state and the nation`, tags.join("|"));
    await p.focus('[data-seq] [data-i="0"]'); await p.keyboard.press("ArrowRight"); await p.waitForFunction(() => document.activeElement?.getAttribute("data-i") === "1"); ok(true, `${path}: the arrows walk it too`);
    ok(await p.evaluate(() => getComputedStyle(document.querySelector("[data-card] h2")!).fontSize) === "20px", `${path}: a permission's name is set small`);
    // every permission on file is a dot, and the counts under them follow the pick
    await p.evaluate(() => document.querySelector("[data-dots] canvas")!.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior })); await p.waitForFunction(() => document.querySelectorAll("[data-c].on").length === 3);
    const dots = await p.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>("[data-dots] canvas")!, d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data; let ink = 0, white = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 20) ink++; if (d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250 && d[i + 3] > 250) white++; } return { ink: ink / (c.width * c.height), white, n: [...document.querySelectorAll("[data-c] b")].map((e) => e.textContent) }; });
    ok(dots.ink > 0.35 && dots.white > 900, `${path}: the plate of permissions is drawn, with the required ones on it`, JSON.stringify(dots)); ok(dots.n[0] === n(named) && dots.n[2] === String(rows.length), `${path}: its counts are this plan's`, dots.n.join(" "));
    ok(await p.evaluate(() => [...document.querySelectorAll(".on-log li")].every((e) => e.querySelector("b")!.getBoundingClientRect().left - e.getBoundingClientRect().left >= 24)), `${path}: the audit trail's marks stand beside its words, not on them`);
    // the country: a business picked changes every number, every city has its column, and the button takes it to the briefing
    await p.evaluate(() => document.querySelector("[data-all]")!.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior })); await p.selectOption("[data-all-biz]", "furniture-importer"); const want = COUNT["furniture-importer"], four = () => p.evaluate(() => [document.querySelector("[data-all-k]")!, ...document.querySelectorAll("[data-all-n]")].map((e) => e.textContent).join("|")) as Promise<string>;
    await p.waitForFunction((k: string) => document.querySelector("[data-all-k]")!.textContent === k, n(want[4]), { timeout: 9000 }).catch(() => { /* said below */ }); ok((await four()) === [want[4], ...want.slice(0, 4)].map(n).join("|"), `${path}: another business counts the whole country again`, await four());
    ok(await p.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>("[data-all] canvas")!, d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) ink++; return ink > 4000; }), `${path}: and its columns are drawn`);
    await p.evaluate(() => (document.querySelector("[data-all-go]") as HTMLElement).click()); ok(/55/.test(await p.inputValue("[data-brief] [name=next]")), `${path}: "bring your footprint" writes it in the briefing form`, await p.inputValue("[data-brief] [name=next]"));
    ok(!err.length, `${path}: no error`, err.join(" | ")); await p.close();
  }
  // the words of the first screen, the plates' names and the steps: on the screen, off each other, at every width
  const crowd = (p: any) => p.evaluate(() => {
    const inks = (e: Element) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].filter((r) => r.width > 1); }, box = (e: Element) => e.getBoundingClientRect(), hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
    const tags = [...document.querySelectorAll("[data-tag]")].map((e) => inks(e)), nd = [...document.querySelectorAll("[data-fig] .nd circle")].map(box), words = [...document.querySelectorAll(".on-say h1,.on-say .gv-lead,.on-say .gv-eye,.on-ctas a,.on-pick select,.on-pick p")].flatMap(inks), W = document.documentElement.clientWidth, bad: string[] = [];
    tags.forEach((a, i) => { a.forEach((r) => { if (r.left < 0 || r.right > W) bad.push(`name ${i} off the screen`); if (nd.some((c) => hit(r, c))) bad.push(`a point on name ${i}`); if (words.some((x) => hit(r, x as DOMRect))) bad.push(`name ${i} on the words`); }); tags.slice(i + 1).forEach((b) => { if (a.some((r) => b.some((q) => hit(r, q)))) bad.push(`name ${i} on another`); }); });
    if (nd.some((c) => c.left < 0 || c.right > W || words.some((x) => hit(c, x as DOMRect)))) bad.push("a point off the screen or on the words"); const over = document.documentElement.scrollWidth - W; if (over > 0) bad.push(`${over} px over`); return [...new Set(bad)].join(", ");
  });
  for (const w of [320, 375, 768, 1024, 1180, 1280, 1600]) for (const path of ["/permission-ontology", "/zh/permission-ontology"]) { const { p } = await open(path, w, 800), c = await crowd(p); ok(!c, `${path} at ${w} px: nothing runs off or into anything`, c); await p.close(); }
  // the longest names and the fullest plans, on the smallest phone, a phone and a laptop
  for (const w of [320, 390, 1280]) { const { p, err } = await open("/permission-ontology", w, 760); for (const [c, k] of [["washington-dc", "milk-tea-shop"], ["miami", "milk-tea-shop"], ["new-york-city", "consumer-products-brand"], ["arlington", "restaurant"], ["las-vegas", "restaurant"], ["los-angeles", "furniture-importer"], ["nashville", "restaurant"]]) { if (!PLAN(c).g[k]) { ok(false, `there is a plan for ${k} in ${c}`); continue; } await p.selectOption("select[data-city]", c); await p.selectOption("select[data-biz]", k); await ready(p, c, k); const x = await crowd(p); ok(!x, `${k} in ${c} at ${w} px: nothing runs off or into anything`, x); } ok(!err.length, `${w} px: no error`, err.join(" | ")); await p.close(); }
  { const { p, out } = await open("/permission-ontology", 1280, 800); await p.selectOption("select[data-biz]", "nail-salon"); await p.waitForTimeout(600); ok(!out.some((x) => /nail-salon/.test(x)), "what a visitor picks is sent nowhere", out.filter((x) => /nail/.test(x)).join(" ").slice(0, 200)); await p.close(); }
  // the briefing: nothing is sent without an address and a company; with them, one row holds what was typed and the team is told once
  for (const path of ["/permission-ontology", "/zh/permission-ontology"]) {
    const { p, err } = await open(path, 1280, 800), rows: Record<string, unknown>[] = [], told: string[] = []; let down = true;
    await p.route(/supabase\.co/, (r: any) => { const q = r.request(); if (q.method() !== "POST") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } }); if (/plan_requests/.test(q.url())) { if (down) return r.fulfill({ status: 500, body: "" }); rows.push(JSON.parse(q.postData())); } else if (/intent/.test(q.url())) told.push(q.postData()); return r.fulfill({ status: 201, headers: { "access-control-allow-origin": "*" }, body: "" }); });
    const f = "[data-brief]", say = () => p.innerText(`${f} [data-say]`) as Promise<string>; const tall = await p.evaluate(() => Math.max(...[...document.querySelectorAll("[data-brief] label")].map((e) => e.getBoundingClientRect().height))) as number; ok(tall > 40 && tall < 100, `${path}: every box of the form is a label and a box, with nothing between`, String(tall)); await p.click(`${f} button`); ok((await say()).length > 8 && !rows.length && (await p.getAttribute(`${f} [name=email]`, "aria-invalid")) === "true", `${path}: an empty form says what is missing and sends nothing`, await say());
    await p.fill(`${f} [name=email]`, "ops@example.com"); await p.fill(`${f} [name=company]`, "Example Foods"); await p.fill(`${f} [name=next]`, "Chicago"); await p.selectOption(`${f} [name=scale]`, { index: 3 }); await p.click(`${f} button`); await p.waitForFunction(() => /support@/.test(document.querySelector("[data-brief] [data-say]")!.textContent!)); ok((await p.isVisible(`${f} [name=email]`)) && (await p.inputValue(`${f} [name=company]`)) === "Example Foods", `${path}: when it can't be sent, it says where to write and keeps what was typed`);
    down = false; await p.click(`${f} button`); await p.waitForSelector(`${f}.sent [data-done]`); const r = rows[0] as any; ok(rows.length === 1 && r.source === "ontology" && r.email === "ops@example.com" && r.company === "Example Foods" && r.market === "Chicago" && /26/.test(r.locations), `${path}: the request holds what was typed`, JSON.stringify(rows).slice(0, 300));
    ok((await p.innerText(`${f} [data-done]`)).includes("ops@example.com"), `${path}: and the page says who will be written to`); await p.waitForTimeout(150); ok(told.length === 1 && told[0].includes(r.client_id), `${path}: the team is told once`, told.join(" ")); ok(!err.length, `${path}: no error`, err.join(" | ")); await p.close();
  }
  // with no script the example, its numbers and its order are all there
  { const cx = await br.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } }), p = await cx.newPage(); await p.goto(`${base}/permission-ontology`); ok((await p.locator("[data-fig] .nd").count()) === 13 && /Seller's permit/.test(await p.innerText("[data-card]")) && (await p.locator("[data-c]").count()) === 3, "with no script the page still answers"); await cx.close(); }
  await br.close(); sv.close();
}
console.log(`test:ontology: ${good} checks passed, ${bad} failed, ${plans} plans laid out`); process.exit(bad ? 1 : 0);
