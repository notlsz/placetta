/* 繁體中文 pages that search engines can read (2026-12-07). Until now Traditional Chinese existed only in the browser
   (site/hant.js converts the Simplified page after it loads), so Google, Bing and the assistants never saw a Traditional
   page and Hong Kong, Taiwan and overseas readers searching in Traditional characters found nothing. This writes a static
   Traditional copy of every Chinese page, with the same words character for character (OpenCC cn → tw, the same
   dictionary and the same rule hant.js uses: one wording in both scripts, the founder, 2026-12-01).

   - The Chinese landing page: /zh-hant (site/zh-hant.html), written by scripts/seo/build.mjs with hantPage().
   - Every Chinese guide: /guides/zh-hant/… (site/guides/zh-hant/), written by `node scripts/hant.mjs` after the guides
     build, with the sitemap site/sitemaps/guides-zh-hant.xml.

   Each Traditional page names itself canonical, keeps the Simplified, English and Traditional hreflang set its Simplified
   twin carries, links to Traditional pages, and carries data-zh-script="hant": site/hant.js converts nothing on it
   (a second conversion turned 佛羅里達州 into 佛羅裡達州; docs/LESSONS.md, 2026-12-10), so the scripts and data files it
   reads are written in Traditional too (hantScript, hantData); its 简体 switch goes back to the Simplified address. */
import vm from "node:vm";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

let CONV = null;
/** OpenCC reads 天后 (the goddess) and 元后 (an empress) as words, so the search pages said "提交申請 22 天后即可開業" and
 *  "超過 100 美元后" in Simplified 后 (Dec 9, bug hunt). The same rule as site/hant.js after() and src/hantText.ts hantAfter. */
export const hantAfter = s => s.replace(/([0-9\uFF10-\uFF19一二三四五六七八九十百千万萬两兩几幾数數半多今明昨前每那这這当當整聊些个個第期拜]\s*)天后(?![宫宮站庙廟诞誕娘古])/g, "$1天後")
  .replace(/([0-9\uFF10-\uFF19十百千万萬美港欧歐加澳日新台韩韓坡币幣]\s*)元后/g, "$1元後")
  // a visa or a signature (免簽, 落地簽, 要求簽證), never a label or a lot (標籤, 抽籤): OpenCC wrote 免籤 (2026-12-25)
  .replace(/(.?)籤(?=(.?))/g, (m, a, b) => /[標書抽牙竹便價藥木棉搖吊浮掛中靈詩]/.test(a) || (a === "求" && b !== "證") || /[詩筒文條]/.test(b) ? m : a + "簽");
/** Who a Traditional page speaks to (the founder, 2026-12-27: "In chinese version yes. In traditional for hong kong and macau brands"): where the
 *  Simplified one says China's brands, it says Hong Kong's and Macau's. The site's own pages only; the app shows a customer's words as they are. */
export const BRANDS_OF = ["中國品牌", "港澳品牌"];
/** The cn → tw converter from the site's own copy of OpenCC (site/vendor/opencc-cn2t.js). */
export function toHant(s) {
  if (!CONV) {
    const sandbox = { module: { exports: {} } }; sandbox.exports = sandbox.module.exports; sandbox.globalThis = sandbox; sandbox.self = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(readFileSync("site/vendor/opencc-cn2t.js", "utf8"), sandbox);
    const OpenCC = sandbox.OpenCC ?? sandbox.module.exports;
    CONV = OpenCC.Converter({ from: "cn", to: "tw" });
  }
  return hantAfter(CONV(s)).split(BRANDS_OF[0]).join(BRANDS_OF[1]);
}

/** A page's own script in Traditional characters (site/landing.js → site/landing.hant.js, for /zh-hant). The Traditional
 *  page arrived in Traditional, then its script wrote its Simplified words over it and site/hant.js converted them
 *  back with a 1 MB dictionary: every reader saw Simplified first and waited for both (docs/LESSONS.md, 2026-12-10).
 *  With the words already Traditional in the script, nothing is converted while the page loads. The tables it matches
 *  typed names against become Traditional too, and the script reads what is typed in Traditional (its typedZh). */
export const hantScript = js => toHant(js);
/* A page kept out of search has no Traditional file (2026-12-23): its reader opens the Simplified one, and hant.js turns
   it as it loads (#script=hant). 440 near-duplicates of an indexed page were each written a third time for no engine to
   read, and the host refuses a site of 20,000 files: two more answers would have stopped every deploy. */
/** Links to a Traditional page that isn't written, sent to the Simplified one. `none`: the Simplified paths, with or
 *  without .html, that have no Traditional file. */
export const hantOnOpen = (text, none) => (!none?.size ? text : text.replace(/\/guides\/zh-hant(\/[a-z0-9\/-]+?)(\.html)?(#[\w-]*)?(?=["&\\])/g, (m, p, x = "") => (none.has("/guides/zh" + p) || none.has(`/guides/zh${p}.html`) ? `/guides/zh${p}${x}#script=hant` : m)));

/** A data file the Traditional page reads (the plans' index and the wall's rows, site/guides/plan/*.hant.json): its Chinese
 *  in Traditional, its links to the Traditional guides. A city's own file holds both (src/site/planLink.ts, inHant). */
export const hantData = (json, none) => hantOnOpen(toHant(json).replace(/\/guides\/zh(?=[\/"])/g, "/guides/zh-hant"), none);

/** The Traditional address of a Simplified one: /zh → /zh-hant, /guides/zh/… → /guides/zh-hant/…; anything else unchanged. */
export const hantPath = p => p === "/zh" ? "/zh-hant" : p.replace(/^\/guides\/zh(?=\/|$)/, "/guides/zh-hant");

/** The hreflang lines a page adds for its Traditional twin. Hong Kong, Taiwan and Macau readers get it by region too. */
export const hantAlternates = url => ["zh-Hant", "zh-HK", "zh-TW", "zh-MO"].map(c => `<link rel="alternate" hreflang="${c}" href="${url}">`).join("\n");

/** A Simplified page turned Traditional. `zhPath` is its Simplified address, `origin` the site's. */
export function hantPage(html, { zhPath, origin }) {
  const hPath = hantPath(zhPath);
  const keep = [];
  const hold = s => `\u0000${keep.push(s) - 1}\u0000`;
  // what must survive the conversion as it is: the alternates (they name the Simplified, English and Traditional pages
  // already), the Markdown twin's link, and the Simplified switch's label
  let h = html.replace(/<link rel="alternate"[^>]*>/g, hold);
  // the product's screens are taken in Traditional too (scripts/feat-shots.mjs)
  h = h.replace(/(img\/feat\/[a-z0-9-]+)-zh((?:-m)?\.webp)/g, "$1-hant$2");
  h = h.replace(/<a class="lang" href="\?script=hans"[^>]*>[^<]*<\/a><a class="lang" href="\?script=hant"[^>]*>[^<]*<\/a>/,
    () => hold(`<a class="lang" href="${zhPath}?script=hans" hreflang="zh-CN" lang="zh-Hans" data-no-hant>简体</a><a class="lang" href="${hPath}" hreflang="zh-Hant" lang="zh-Hant" aria-current="true" data-no-hant>繁體</a>`));
  h = toHant(h);
  // its own address: canonical, og:url, JSON-LD ids, breadcrumbs and every link to another Chinese guide
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  h = h.replace(new RegExp(`(<link rel="canonical" href="|<meta property="og:url" content="|"@id":"|"url":"|"item":"|href=")(${esc(origin)})?${esc(zhPath)}(?=[#"])`, "g"), `$1$2${hPath}`);
  // every other address of a Chinese guide (links, JSON-LD, the citation snippet), absolute or from the root
  // the pay page is one page in every script: a link from here opens it in Traditional (site/hant.js reads the hash)
  h = h.replace(/href="\/start\?lang=zh"/g, 'href="/start?lang=zh#script=hant"');
  h = h.replace(new RegExp(`(${esc(origin)}|href="|href=&quot;)/guides/zh(?=[/"#?&])`, "g"), "$1/guides/zh-hant");
  // a page of its own has its Traditional twin: what is sold on one (scripts/seo/fda.mjs, scripts/seo/delaware.mjs), and why
  // Placetta (scripts/seo/why.mjs), the sign by the register (scripts/seo/door-page.mjs), the inspector's game (scripts/seo/inspect-page.mjs), a friend's shop (scripts/seo/someday-page.mjs), and the two pages for other readers (scripts/seo/reader-pages.mjs)
  h = h.replace(/href="\/zh\/(fda-renewal|fda-registration|delaware|why|door|inspect|someday|stuck|empty-shop|permission-ontology|franchise)"/g, 'href="/zh-hant/$1"');
  h = h.replace(/href="\/zh\/plan(?=["?#])/g, 'href="/zh-hant/plan');   // the free plan, on the business and city it names
  // a guide's own script, in Traditional (buildGuides writes it)
  h = h.replace(/src="\/guides\/guides\.js"/, 'src="/guides/guides.hant.js"');
  h = h.replace(/data-index="\/guides\/search-zh\.json"/, 'data-index="/guides/search-zh-hant.json"');
  h = h.replace(/<html lang="zh-CN"/, `<html lang="zh-Hant" data-zh-script="hant" data-hans="${zhPath}"`)
    .replace(/<meta property="og:locale" content="zh_CN">/, '<meta property="og:locale" content="zh_TW">')
    .replace(/"inLanguage":"zh-CN"/g, '"inLanguage":"zh-Hant"');
  return h.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}

/* ------------------------------------------------------------ the guides: node scripts/hant.mjs */
function walk(d) { return readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])); }

export async function buildGuides() {
  const { ORIGIN } = await import("./seo/config.mjs");
  const SRC = "site/guides/zh", DST = "site/guides/zh-hant";
  if (!existsSync(SRC)) throw new Error("hant: no Chinese guides; run npm run guides first");
  let n = 0;
  const pages = walk(SRC).filter(f => f.endsWith(".html")).map(f => ({ f, html: readFileSync(f, "utf8"), zhPath: ("/" + f.slice("site".length + 1).replace(/\\/g, "/")).replace(/\/index\.html$/, "/") }));
  const none = new Set(pages.filter(x => /<meta name="robots" content="noindex/.test(x.html)).map(x => x.zhPath));
  for (const { f, html, zhPath } of pages) {
    if (none.has(zhPath)) continue;
    const out = join(DST, f.slice(SRC.length));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, hantOnOpen(hantPage(html, { zhPath, origin: ORIGIN }), none));
    n++;
  }
  writeFileSync("site/guides/guides.hant.js", hantScript(readFileSync("site/guides/guides.js", "utf8")));
  // the hub's search index, in Traditional characters, at the Traditional addresses (scripts/guides.js)
  if (existsSync("site/guides/search-zh.json")) writeFileSync("site/guides/search-zh-hant.json", JSON.stringify(JSON.parse(readFileSync("site/guides/search-zh.json", "utf8"))
    .map(([t, u, k, a]) => [toHant(t), u.startsWith("zh/") ? "zh-hant/" + u.slice(3) : u, k, t + (a ? " " + a : "")]))); // the Simplified heading too, so 纽约 finds 紐約
  // the sitemap: every Simplified guide the sitemaps list, at its Traditional address, with the same date
  const rows = [];
  for (const m of readdirSync("site/sitemaps").filter(f => /^guides-(?!zh-hant).+\.xml$/.test(f)).sort())
    for (const [, loc, mod] of readFileSync(join("site/sitemaps", m), "utf8").matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g))
      if (loc.startsWith(ORIGIN + "/guides/zh/")) rows.push(`<url><loc>${ORIGIN}${hantPath(loc.slice(ORIGIN.length))}</loc><lastmod>${mod}</lastmod></url>`);
  writeFileSync("site/sitemaps/guides-zh-hant.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`);
  console.log(`hant: ${n} Traditional Chinese guide pages, ${rows.length} in sitemaps/guides-zh-hant.xml; ${none.size} kept out of search open in Simplified and are turned by hant.js`);
}

// run directly (not when bundled into the guides build, which imports the helpers above)
if (/[\\/]hant\.mjs$/.test(process.argv[1] ?? "") && import.meta.url === pathToFileURL(process.argv[1]).href) await buildGuides();

/* The 简 / 繁 switch written into the page, the same markup site/hant.js would make a moment after the page drew: the
   header no longer widens by a button once it's on screen (a layout shift of about 0.0001 on every page; docs/LESSONS.md,
   2026-12-10). hant.js finds the pair already there (partner()) and only wires it. Idempotent: a switch already marked
   data-hant-done is left as it is. */
const ZH_BUTTON = /<button((?:(?!data-script|data-hant-done)[^>])*?)\sdata-lang="zh"((?:(?!data-script|data-hant-done)[^>])*)>(中文|简体中文|簡體中文)<\/button>/g;
export function hantSwitches(html) {
  return html.replace(ZH_BUTTON, (m, a1, a2, label, at) => {
    const attrs = `${a1} data-lang="zh"${a2}`;
    const back = html.slice(Math.max(0, at - 600), at);
    const opens = [...back.matchAll(/<(div|span|ul|nav|li)\b[^>]*>/g)];
    const box = opens.length ? opens[opens.length - 1][0] : "";
    const long = label.length > 2 || /role="(menuitem|option)"/.test(attrs) || /mslang|role="(menu|listbox)"/.test(box);
    const b = `<button${attrs} data-hant-done="1" data-no-hant="" lang="zh-Hans">${long ? "简体中文" : "简"}</button>`;
    const tAttrs = attrs.replace(/\sid="[^"]*"/, "").replace(/aria-pressed="true"/, 'aria-pressed="false"');
    const t = `<button${tAttrs} data-hant-done="1" data-no-hant="" data-script="hant" lang="zh-Hant">${long ? "繁體中文" : "繁"}</button>`;
    // in a list item: a list item of its own after it
    const li = /<li\b[^>]*>\s*$/.exec(back);
    if (li && /^\s*<\/li>/.test(html.slice(at + m.length))) return `${b}</li>${li[0].trim()}${t}`;
    // after a "/" between EN and 中文: the same "/" again, then 繁; with no "/" before it (or one already after it), 繁 alone
    const after = html.slice(at + m.length);
    const sepAfter = /^<span\b[^>]*>[^<]*\/[^<]*<\/span>/.test(after);
    const sepBefore = /(<span\b[^>]*>[^<]*\/[^<]*<\/span>)$/.exec(back);
    return sepAfter || !sepBefore ? b + t : b + sepBefore[1] + t;
  });
}
/** The page as it was before hantSwitches, for the hash that dates a page: writing the switch isn't a change of content. */
export function hantUnswitch(html) {
  return html.replace(/<button([^>]*?) data-hant-done="1" data-no-hant="" lang="zh-Hans">(?:简|简体中文)<\/button>(?:<\/li><li\b[^>]*>|<span\b[^>]*>[^<]*\/[^<]*<\/span>)?<button[^>]*data-script="hant"[^>]*>(?:繁|繁體中文)<\/button>/g, (m, a) => `<button${a}>中文</button>`);
}
