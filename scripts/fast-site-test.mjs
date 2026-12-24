// npm run test:fast: what scripts/fast-site.mjs does to the built pages (docs/LESSONS.md, 2026-12-22).
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path";
import { AHEAD, appShell, couldMatch, fastSite, firstScreen, namesIn, photos, picturesNamed, splitLanding, warm } from "./fast-site.mjs";
let bad = 0; const ok = (c, name, got) => { console.log(`${c ? "ok  " : "FAIL"} ${name}`); if (!c) { bad++; if (got !== undefined) console.log("     ", String(got).slice(0, 600)); } };
const names = namesIn('<html class="hv"><section class="hero l10" id="top"><h1>x</h1></section>');
ok(["html.hv", ".hero h1", "#top>.l10:hover", "[data-x] h1::before", ":root", "*", ".hero:not(.gone)", "h1:is(.a,.b)"].every((s) => couldMatch(s, names)), "a selector that could match the first screen is kept, whatever its states and attributes");
ok([".foot", ".hero .foot", "footer", "#plans h1"].every((s) => !couldMatch(s, names)), "one that needs something the first screen doesn't have is left out");
const css = firstScreen(".hero,.foot{color:red}.foot{x:y}@media (min-width:9px){.foot{x:y}.hero{a:b}}@media print{.foot{x:y}}@keyframes in{to{opacity:1}}@keyframes out{to{opacity:0}}.hero{animation:in 1s}", names);
ok(css.includes(".hero{color:red}") && !css.includes("foot") && !css.includes("print") && css.includes("@keyframes in") && !css.includes("@keyframes out"), "the first screen's rules: no other section's, no empty @media, only the animations it uses", css);
const page = '<html class="hv"><head><link rel="expect" href="#does" blocking="render"><link rel="stylesheet" href="/landing.css"><style id="k">.hero{a:b}.foot{c:d}</style></head><body><main><section class="hero"></section>\n<div class="hw">h</div>\n<!-- a -->\n<!-- b -->\n<section class="foot"></section></main></body></html>';
const cut = splitLanding(page, '<link rel="stylesheet" href="/landing.css">', "<LINK>", ".hero{e:f}.foot{g:h}");
ok(/href="#fsEnd" blocking="render"/.test(cut) && cut.includes('<div class="hw">h<i id="fsEnd" hidden></i><LINK><style>.hero{a:b}.foot{c:d}</style></div>'), "the whole sheet, then the page's own styles in full, stand at the end of the first screen, inside what's there (a .a + .b rule still holds)", cut);
ok(!cut.slice(0, cut.indexOf("</head>")).includes("foot"), "the head carries the first screen's rules only", cut);
ok(splitLanding("<html><head></head><body></body></html>", "x", "y", "") === "<html><head></head><body></body></html>", "a page without two sections is left as it was");
const ph = photos('<html><head><title>t</title><style>.fr>img{a:b}</style></head><img src="/media/a.jpg" fetchpriority="high"><img src="/media/b.jpg"><picture><img src="/media/a.jpg"></picture>', (f) => f === "/media/a.avif");
ok((ph.match(/<source type="image\/avif" srcset="\/media\/a\.avif">/g) ?? []).length === 1 && ph.includes('<img src="/media/b.jpg">') && ph.includes('rel="preload" as="image" type="image/avif" href="/media/a.avif"') && /\.fr>img,\s*\.fr>picture>img/.test(ph), "a photo with an AVIF beside it offers it, one without is untouched, and its frame's rule still finds it", ph);
const shell = appShell('<head><link rel="stylesheet" href="/fonts/f.css" /><link rel="stylesheet" crossorigin href="/app/assets/a.css"></head><body><div id="root"></div><div id="boot"></div></body>', (h) => (h.endsWith("f.css") ? "@font-face{src:url(files/x.woff2)}" : ".gate{a:b}.pipeline{c:d}"), new Set([".gate"]));
ok(shell.includes('<style data-from="sign-in">.gate{a:b}</style>') && shell.includes("url(/fonts/files/x.woff2)") && /<div id="boot"><\/div><link crossorigin href="\/app\/assets\/a\.css" data-app-css><\/body>/.test(shell) && !/<link/.test(shell.slice(0, shell.indexOf("</head>"))), "the app's page holds sign-in's rules; the whole sheet is named behind it, not yet asked for", shell);
new Function(warm(["/app/assets/x.js"])); ok(JSON.parse(AHEAD.replace(/<[^>]+>/g, "")).prerender[0].where.and.some((w) => w.not?.href_matches === "/app/*"), "pages are built ahead of a click, never the app's");
// on disk
const D = mkdtempSync(join(tmpdir(), "fast-")); mkdirSync(join(D, "guides")); mkdirSync(join(D, "app"));
writeFileSync(join(D, "nav.css"), ".n{background:url(img/x.png)}"); writeFileSync(join(D, "nav.js"), "1"); writeFileSync(join(D, "app", "index.html"), '<head><script src="/app/assets/i-1.js"></script></head><body><div id="boot"></div></body>');
const P = '<html><head><link rel="stylesheet" href="/nav.css"><link rel="stylesheet" href="/fonts/fonts-zh.css"><script src="/nav.js" defer></script><script defer src="/_vercel/insights/script.js"></script></head><body></body></html>';
writeFileSync(join(D, "p.html"), P); writeFileSync(join(D, "guides", "g.html"), P); fastSite(D);
const p = readFileSync(join(D, "p.html"), "utf8"), g = readFileSync(join(D, "guides", "g.html"), "utf8");
ok(p.includes('<style data-from="/nav.css">.n{background:url(/img/x.png)}</style>') && p.includes("/fonts/fonts-zh.css") && /src="\/nav\.js\?v=[0-9a-f]{10}"/.test(p) && !p.includes("_vercel") && p.includes(AHEAD) && /\/warm\.js\?v=/.test(p), "a page holds its small sheets, names its scripts by content, and asks for nothing the host doesn't have", p);
ok(/href="\/nav\.css\?v=/.test(g) && !g.includes("data-from"), "a guide keeps its shared sheet linked", g);
// a picture changed in place is a new address (docs/LESSONS.md, 2026-12-20 and 2026-12-23)
const pics = (html) => { mkdirSync(join(D, "img", "a"), { recursive: true }); mkdirSync(join(D, "logos"), { recursive: true }); writeFileSync(join(D, "nav.css"), ".n{background:url(img/x.png)}"); writeFileSync(join(D, "landing.css"), ".l{background:url('/img/x.png')}"); writeFileSync(join(D, "guides", "g.html"), html); fastSite(D); return readFileSync(join(D, "guides", "g.html"), "utf8"); };
const Q = '<html><head><link rel="stylesheet" href="/nav.css"><link rel="preload" as="image" href="/img/x.png" imagesrcset="/img/x.png 1x, /img/a/y.webp 2x"><style>.q{background:url("../img/x.png")}</style><script type="application/ld+json">{"image":"/img/x.png"}</script></head><body><picture><source srcset="/img/a/y.webp 600w, /img/x.png 1200w"><img src="../img/x.png" alt="/img/x.png"></picture><img src="/img/gone.png"><img src="https://x.org/img/x.png"><a href="/img/x.png">x</a><div style="background:url(/logos/l.svg)"></div></body></html>';
mkdirSync(join(D, "img", "a"), { recursive: true }); mkdirSync(join(D, "logos")); writeFileSync(join(D, "img", "x.png"), Buffer.from([1, 2, 255])); writeFileSync(join(D, "img", "a", "y.webp"), "y"); writeFileSync(join(D, "logos", "l.svg"), "<svg/>");
const one = pics(Q), sheet = readFileSync(join(D, "nav.css"), "utf8"), v = /\/img\/x\.png\?v=([0-9a-f]{10})/.exec(one)?.[1];
ok(!!v && one.split(`/img/x.png?v=${v}`).length === 6 && (one.match(/\/img\/a\/y\.webp\?v=[0-9a-f]{10}/g) ?? []).length === 2 && /url\(\/logos\/l\.svg\?v=[0-9a-f]{10}\)/.test(one) && sheet.includes(`/img/x.png?v=${v}`), "every picture a page or a sheet names is asked for by its bytes: src, srcset, preload, a style, a sheet", one);
ok(one.includes('{"image":"/img/x.png"}') && one.includes('src="/img/gone.png"') && one.includes('src="https://x.org/img/x.png"') && one.includes('<a href="/img/x.png">') && one.includes('alt="/img/x.png"'), "a script's data, a picture that isn't there, another site's, a link to one and a caption are left as written", one);
writeFileSync(join(D, "img", "x.png"), Buffer.from([1, 2, 254])); const two = pics(Q), sheets = [one, two].map((h) => /\/nav\.css\?v=(\w+)/.exec(h)?.[1]);
ok(!two.includes(`?v=${v}`) && /\/img\/x\.png\?v=[0-9a-f]{10}/.test(two) && sheets[0] && sheets[1] && sheets[0] !== sheets[1], "one changed in place is a new address everywhere, and so is the sheet that names it", two);
ok(picturesNamed("<img src=\"/img/x.png?v=old\">", () => "/img/x.png?v=new") === "<img src=\"/img/x.png?v=new\">" && picturesNamed("a{b:url(data:image/png;base64,AA)}", () => null) === "a{b:url(data:image/png;base64,AA)}", "a version written by hand is replaced, a picture inside the sheet is left");
rmSync(D, { recursive: true });
// what is counted waits for a real visit
const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
ok(/^\(function start\(\) \{[\s\S]{0,260}document\.prerendering[\s\S]{0,120}prerenderingchange", start/m.test(read("site/track.js")), "track.js counts a page built ahead only once it's opened");
ok(/opened\(\)\.then\(\(\) => fetch\(STATS/.test(read("scripts/guides.js")), "a guide's view is counted only once it's opened");
ok(!/<link[^>]*fonts-zh/.test(read("index.html")) && read("index.html").includes('id="boot"') && read("src/main.tsx").includes("afterLoad(zhSheets)"), "the app's first paint waits for no Chinese font sheet");
console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
