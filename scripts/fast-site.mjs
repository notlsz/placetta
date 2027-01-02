import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import postcss from "postcss";

/** The last step on the built website (vite.config.ts, on dist/ only; site/ stays as written): every page draws from its
 *  first response. Measured 2026-12-22 on a slow phone (docs/LESSONS.md): the landing waited for 78 KB of stylesheet to
 *  draw a first screen that uses an eighth of it, /more.html the same, every other page for two to five small sheets.
 *    1. A page's own small stylesheets go inside it, in the same place, so nothing is asked for before the first paint.
 *    2. The landing and /more.html carry the rules their first screen can use (firstScreen below) and link the whole of
 *       landing.css right after that screen. A stylesheet there holds back only what follows it, so the first screen
 *       paints at once and nothing below it is ever seen undressed. The page's own <style> follows it, in the order it
 *       had, so the cascade ends the same.
 *    3. Every script and stylesheet a page names, the app's page included, carries its content's hash (?v=), so vercel.json can keep it for good. So
 *       does every picture a page or a sheet names (site/img, logos, media): the edge keeps a picture for a day and serves
 *       it stale for a week, so one changed in place is asked for at a new address and nobody is shown the old one
 *       (docs/LESSONS.md, 2026-12-20 and 2026-12-23). A picture named only by a script is not: it still gets a new name.
 *       A script that another script loads (`x.src = "/snow.js"`) is asked for by its content's hash too, so what was shipped
 *       is what a returning visitor sees: the snow was kept for four hours, the language button's code for a day.
 *    4. A photo with an AVIF copy beside it (a third to a fifth of the JPEG) is offered as that copy; the one a page opens
 *       with is asked for from the head.
 *    5. The page a visitor points at is built ahead, whole, in the background (speculation rules, "prerender"), so the
 *       click shows it at once; analytics and view counts wait until it's opened (site/track.js, scripts/guides.js). The
 *       app's code is fetched the same way: when someone points at, touches or focuses what leads there (warm.js).
 *    6. Vercel's insights script, which only Vercel serves, is left out: it was a 404 on every page.
 *  Guides keep their linked sheet: thousands of pages share it, and inside each it would add 200 MB to the build. */
const LINK = /<link\b[^>]*\brel="stylesheet"[^>]*>/gi;
const hrefOf = (tag) => /\bhref="([^"]*)"/i.exec(tag)?.[1] ?? "";
const NOT_APP = '{"not":{"href_matches":"/app/*"}},{"not":{"href_matches":"/app"}},{"not":{"href_matches":"/api/*"}},{"not":{"selector_matches":"[download],[target=_blank]"}}';
const RULE = `[{"where":{"and":[{"href_matches":"/*"},${NOT_APP}]},"eagerness":"moderate"}]`;
export const AHEAD = `<script type="speculationrules">{"prerender":${RULE},"prefetch":${RULE}}</script>`;
/** The website's scripts and pictures the app asks for by itself (src/siteFile.ts); test:fast holds the list to what its code names. */
export const BY_APP = ["/hant.js", "/locale.js", "/media/plan/line.webp", "/media/plan/shop-cafe.avif", "/media/plan/shop-cafe.jpg", "/media/plan/shop-shut.avif", "/media/plan/shop-shut.jpg", "/snow.js"];
/** The app's first files, fetched when a visitor shows they're about to open it. Not on a metered or very slow line. */
export const warm = (files) => `(function(){var F=${JSON.stringify(files)},on=0,E=["pointerover","touchstart","focusin"];function go(e){var t=e.target;if(on||!t||!t.closest||!t.closest('a[href^="/app"],form.starter,form.sg-f,[data-open]'))return;on=1;E.forEach(function(k){removeEventListener(k,go,true)});var c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType||"")))return;F.forEach(function(u){var l=document.createElement("link");l.rel="prefetch";l.href=u;document.head.appendChild(l)})}E.forEach(function(k){addEventListener(k,go,{capture:true,passive:true})})})();`;
const INLINE_MAX = 130_000;

/** The names a piece of page uses: its tags, classes and ids, and every word of its inline scripts (they add classes). */
export function namesIn(html) {
  const names = new Set(["html", "head", "body", "fl", "#root"]);
  for (const m of html.matchAll(/<([a-z][\w-]*)/gi)) names.add(m[1].toLowerCase());
  for (const m of html.matchAll(/\bclass="([^"]*)"/gi)) for (const c of m[1].split(/\s+/)) if (c) names.add("." + c);
  for (const m of html.matchAll(/\bid="([^"]*)"/gi)) names.add("#" + m[1]);
  return names;
}
/** Whether a selector could match in a piece of page with these names. It never says no to one that does: attributes,
 *  states and anything inside :not(), :is(), :has() or :where() are taken as matching. */
export function couldMatch(selector, names) {
  let s = selector.replace(/\[[^\]]*\]/g, "").replace(/\\./g, "_");
  for (let was = ""; was !== s;) { was = s; s = s.replace(/:[\w-]+\([^()]*\)/g, ""); }
  s = s.replace(/::?[\w-]+/g, "");
  for (const m of s.matchAll(/([.#]?)([a-z_][\w-]*)/gi)) if (!names.has(m[1] ? m[1] + m[2] : m[2].toLowerCase())) return false;
  return true;
}
/** The rules of a stylesheet that a piece of page can use, in their order. */
export function firstScreen(css, names) {
  const root = postcss.parse(css);
  root.walkRules((r) => {
    if (r.parent.type === "atrule" && /keyframes$/i.test(r.parent.name)) return;
    const keep = r.selectors.filter((x) => couldMatch(x, names));
    if (!keep.length) r.remove(); else if (keep.length < r.selectors.length) r.selectors = keep;
  });
  const used = root.toString();
  root.walkAtRules(/keyframes$/i, (a) => { if (!new RegExp(`animation[^;}]*[\\s:,]${a.params.replace(/[^\w-]/g, "")}\\b`).test(used)) a.remove(); });
  for (let gone = true; gone;) { gone = false; root.walkAtRules((a) => { if (a.nodes && !a.nodes.length) { a.remove(); gone = true; } }); }
  return root.toString();
}
/** Addresses inside a sheet are relative to the sheet; inside a page they'd be relative to the page. */
const absolute = (css, sheet) => css.replace(/url\(\s*(['"]?)(?!data:|https?:|\/|#)([^'")]+)\1\s*\)/g, (_, q, u) => `url(${q}${posix.join(posix.dirname(sheet), u)}${q})`);

// a film is a picture too (docs/LESSONS.md, 2026-12-26)
const PICTURE = /^\/(?:img|logos|media)\/[^?#]+\.(?:webp|avif|png|jpe?g|svg|gif|mp4|webm)$/i;
/** A piece of page or a sheet with every picture it names asked for by `name(address)`, which answers with the address to
 *  use, or null to leave it as it stands. Scripts are left alone: what they hold is data. */
export function picturesNamed(text, name) {
  const one = (u) => name(u.trim()) ?? u, set = (v) => v.split(",").map((x) => x.replace(/^(\s*)(\S+)/, (_, sp, u) => sp + one(u))).join(",");
  const kept = [], t = text.replace(/<script\b[\s\S]*?<\/script>/gi, (m) => { kept.push(m); return `\u0000${kept.length - 1}\u0000`; });
  return t.replace(/<(?:img|source|image|link|video|input)\b[^>]*>/gi, (tag) => tag.replace(/(\s(?:src|href|poster)=")([^"]+)(")/gi, (_, a, u, z) => a + one(u) + z).replace(/(\s(?:image)?srcset=")([^"]+)(")/gi, (_, a, v, z) => a + set(v) + z))
    // one drawing out of a file of many (<use href="/logos/companies.svg#sap">, or data-href until the wall is near): the file is what is named
    .replace(/(<use\b[^>]*\bhref=")([^"#]+)(#[^"]*")/gi, (_, a, u, z) => a + one(u) + z)
    .replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => { const to = name(u.trim()); return to ? `url(${q}${to}${q})` : m; })
    .replace(/\u0000(\d+)\u0000/g, (_, i) => kept[i]);
}

export function fastSite(root) {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => { const p = join(dir, d.name); return d.isDirectory() ? (p === join(root, "app") || p === join(root, "trip") ? [] : walk(p)) : p.endsWith(".html") ? [p] : []; });
  const files = new Map(), guides = join(root, "guides") + "/", stats = { pages: 0, inlined: 0, split: 0, first: 0, told: 0 };
  const load = (abs) => { if (!files.has(abs)) { const f = join(root, abs); files.set(abs, existsSync(f) && statSync(f).isFile() ? readFileSync(f, "utf8") : null); } return files.get(abs); };
  const hash = new Map(), versioned = (abs) => { if (!hash.has(abs)) { const c = load(abs); hash.set(abs, c === null ? "" : createHash("sha256").update(c).digest("hex").slice(0, 10)); } return hash.get(abs) ? `${abs}?v=${hash.get(abs)}` : abs; };
  // a picture's address with its bytes' hash; null for what isn't one of the site's own pictures, or isn't there
  const bytes = new Map(), picture = (at) => (u) => {
    if (/^(?:[a-z][\w+.-]*:|\/\/|#)/i.test(u)) return null;
    const abs = at(u.replace(/\?v=[\w.]*$/, "")); if (!abs || !PICTURE.test(abs)) return null;
    if (!bytes.has(abs)) { let f = join(root, abs); try { f = join(root, decodeURI(abs)); } catch { /* as written */ } bytes.set(abs, existsSync(f) && statSync(f).isFile() ? createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 10) : ""); }
    return bytes.get(abs) ? `${abs}?v=${bytes.get(abs)}` : null;
  };
  for (const d of readdirSync(root, { withFileTypes: true })) if (d.isFile() && d.name.endsWith(".css")) {
    const css = load("/" + d.name), named = picturesNamed(css, picture((u) => (u.startsWith("/") ? u : "/" + posix.join("", u))));
    if (named !== css) { files.set("/" + d.name, named); writeFileSync(join(root, d.name), named); }
  }
  // what a script loads (another script, or the list it reads: get("/where.txt")) is named before the script itself is, so a
  // change in the one is a new address for both
  const told = new Set(), names = (abs) => {
    if (told.has(abs)) return; told.add(abs); const js = load(abs); if (js === null) return;
    const out = js.replace(/(\.src\s*=\s*|\bget\()(["'`])(\/[\w-]+(?:\.[\w-]+)*\.(?:js|txt))\2/g, (m, a, q, u) => { if (u === abs || load(u) === null) return m; if (u.endsWith(".js")) names(u); stats.told++; return `${a}${q}${versioned(u)}${q}`; });
    if (out !== js) { files.set(abs, out); writeFileSync(join(root, abs), out); }
  };
  for (const d of readdirSync(root, { withFileTypes: true })) if (d.isFile() && d.name.endsWith(".js")) names("/" + d.name);
  const shell = join(root, "app", "index.html"), ahead = existsSync(shell) ? [...readFileSync(shell, "utf8").matchAll(/(?:src|href)="(\/app\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]) : [];
  if (ahead.length) { files.set("/warm.js", warm(ahead)); writeFileSync(join(root, "warm.js"), warm(ahead)); }
  // every script and sheet a page names, by its content's name. The app's own files have theirs already (/app/assets/)
  const byContent = (html, at) => html.replace(/(<(?:script|link)\b[^>]*\b(?:src|href)=")([^"]+\.(?:js|css)(?:\?v=[\w.]*)?)(")/gi, (m, a, href, z) => { const abs = at(href); return !abs || /^\/(?:js\/inline|app)\//.test(abs) || load(abs) === null ? m : a + versioned(abs) + z; });
  // the app's page too: it is never kept, but the small scripts in its head are, for a day (docs/LESSONS.md, 2026-12-27). The
  // ones the app asks for by itself are said there as well (data-site, read by src/siteFile.ts)
  const byApp = Object.fromEntries(BY_APP.filter((u) => load(u) !== null).map((u) => [u, versioned(u).split("?v=")[1]]));
  const parts = existsSync(shell) ? partsOf(join(root, "app", "assets"), readFileSync(shell, "utf8")) : [];
  if (existsSync(shell)) writeFileSync(shell, byContent(appShell(readFileSync(shell, "utf8"), load, signInNames((f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"))), (href) => (/^\/(?!\/)/.test(href) ? href.split(/[?#]/)[0] : "")).replace(/(<script\b[^>]*\bsrc="\/app-boot\.js[^"]*")/, (m) => m + (Object.keys(byApp).length ? ` data-site='${JSON.stringify(byApp)}'` : "") + (parts.length ? ` data-parts="${parts.join(" ")}"` : "")));
  for (const file of walk(root)) {
    const src = readFileSync(file, "utf8"); let html = src;
    const at = (href) => { const p = href.split(/[?#]/)[0]; return /^(https?:)?\/\//.test(p) ? "" : p.startsWith("/") ? p : "/" + posix.join(dirname(file).slice(root.length).replace(/\\/g, "/").replace(/^\//, ""), p); };
    html = html.replace(/[ \t]*<script\b[^>]*src="\/_vercel\/insights\/script\.js"[^>]*><\/script>\n?/g, "");
    if (!file.startsWith(guides)) {
      const sheets = [...html.matchAll(LINK)].map((m) => ({ tag: m[0], abs: at(hrefOf(m[0])) })).filter((s) => s.abs && !/\bmedia="/.test(s.tag) && !/fonts-zh/.test(s.abs) && load(s.abs) !== null);
      const small = sheets.filter((s) => s.abs !== "/landing.css");
      if (small.reduce((n, s) => n + load(s.abs).length, 0) <= INLINE_MAX) for (const s of small) { html = html.replace(s.tag, () => `<style data-from="${s.abs}">${absolute(load(s.abs), s.abs).trim()}</style>`); stats.inlined++; }
      const big = sheets.find((s) => s.abs === "/landing.css");
      if (big) html = splitLanding(html, big.tag, `<link rel="stylesheet" href="${versioned(big.abs)}" fetchpriority="low">`, load(big.abs), stats);
    }
    html = picturesNamed(photos(html, (abs) => load(abs) !== null), picture(at));
    html = byContent(html, at);   // what's left is asked for by its content's name
    // a message isn't a page, and the pages a printed code opens (/d, /line, /card, /shift) lead nowhere and asks for nothing it doesn't use
    const alone = file.startsWith(join(root, "email") + "/") || file === join(root, "d.html") || file === join(root, "line.html") || file === join(root, "card.html") || file === join(root, "shift.html");
    if (alone) { /* as it is */ } else if (html.includes('<script type="speculationrules">')) html = html.replace(/<script type="speculationrules">[\s\S]*?<\/script>/, () => AHEAD); else html = html.replace("</head>", () => AHEAD + "</head>");
    if (ahead.length && !alone) html = html.replace("</head>", () => `<script defer src="${versioned("/warm.js")}"></script></head>`);
    if (html !== src) { writeFileSync(file, html); stats.pages++; }
  }
  console.log(`fast: ${stats.pages} pages, ${stats.inlined} small sheets inside their pages, ${stats.split} pages draw their first screen from ${Math.round(stats.first / 1024 / (stats.split || 1))} KB of rules, ${stats.told} scripts loaded by another asked for by their content`);
  return stats;
}
/** What the sign-in screens are drawn by: every word in these files counts as a class they could use. */
export const SIGN_IN = ["src/cloud/Root.tsx", "src/cloud/TwoStep.tsx", "src/cloud/AgeGate.tsx", "src/cloud/GateBot.tsx", "src/cloud/ApacGlobe.tsx", "src/uiBase.tsx", "src/Picker.tsx", "src/Logo.tsx", "src/lockup.ts", "src/hant.tsx", "src/locale.ts", "src/Bot.tsx", "src/CloudSvg.tsx", "src/OdeliaProps.tsx", "src/SafeBoundary.tsx", "src/tasks.ts"];
export function signInNames(read) {
  const names = namesIn(""); for (const t of ["div", "span", "p", "h1", "h2", "a", "button", "input", "label", "form", "select", "option", "ul", "li", "b", "i", "small", "main", "header", "footer", "svg", "path", "img", "canvas", "code", "strong", "em", "nav", "section", "circle", "rect", "g"]) names.add(t);
  for (const f of SIGN_IN) for (const w of read(f).matchAll(/[A-Za-z_][\w-]*/g)) { names.add("." + w[0]); names.add("#" + w[0]); }
  return names;
}
/** The app's page draws from its first response: Placetta's mark (#boot, index.html), then sign-in, whose rules are inside
 *  the page. The whole sheet is only named here; src/cloud/later.ts asks for it with the first screen past sign-in, and
 *  holds that screen until it has come. */
/** What a workspace opens with: src/App.tsx, src/cloud/After.tsx and every file those can't do without, as the build named them.
 *  The page says them to a browser that is signed in here (data-parts, site/app-boot.js), which asks for them at once and not
 *  when our first file has come, run and asked (docs/LESSONS.md, 2026-12-27). */
export function partsOf(dir, said = "", first = /^(?:App|After)-[\w-]{8}\.js$/) {
  const all = new Set(existsSync(dir) ? readdirSync(dir) : []), seen = new Set(), go = [...all].filter((f) => first.test(f));
  while (go.length) { const f = go.pop(); if (seen.has(f) || !all.has(f)) continue; seen.add(f); for (const m of readFileSync(join(dir, f), "utf8").matchAll(/(?:\bfrom|\bimport)\s*["']\.\/([\w.-]+\.js)["']/g)) go.push(m[1]); }
  return [...seen].filter((f) => !said.includes(f)).sort((a, b) => statSync(join(dir, b)).size - statSync(join(dir, a)).size);
}
export function appShell(html, sheet, names) {
  if (!html.includes('id="boot"')) return html;
  let out = html, tail = "";
  for (const [l] of [...html.slice(0, html.indexOf("</head>")).matchAll(LINK)]) {
    const css = sheet(hrefOf(l)); if (css === null) continue;
    if (/\/assets\//.test(l)) { out = out.replace(l, () => `<style data-from="sign-in">${firstScreen(css, names)}</style>`); tail += l.replace(/\s*\brel="stylesheet"/, "").replace(/\s*\/?>$/, " data-app-css>"); }
    else out = out.replace(l, () => `<style data-from="${hrefOf(l)}">${absolute(css, hrefOf(l)).trim()}</style>`);
  }
  return out.replace("</body>", () => tail + "</body>");
}
/** <img src="/media/x.jpg"> becomes a <picture> that offers /media/x.avif first, when that file is there. */
export function photos(html, has) {
  let lead = "";
  const kept = []; let s = html.replace(/<picture\b[\s\S]*?<\/picture>|<(script|style|template)\b[\s\S]*?<\/\1>/gi, (m) => { kept.push(m); return `\u0000${kept.length - 1}\u0000`; });
  s = s.replace(/<img\b[^>]*\bsrc="(\/media\/[\w-]+)\.jpg"[^>]*>/gi, (m, abs) => {
    if (/\bsrcset=/.test(m) || !has(abs + ".avif")) return m;
    if (!lead && /fetchpriority="high"/.test(m)) lead = abs + ".avif";
    return `<picture style="display:contents"><source type="image/avif" srcset="${abs}.avif">${m}</picture>`;
  }).replace(/\u0000(\d+)\u0000/g, (_, i) => kept[i]);
  // a rule written for a photo right inside its frame (.fr>img) still finds it inside the <picture>
  if (s !== html) s = s.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, o, css, z) => {
    if (!/>\s*img\b/.test(css)) return m;
    const root = postcss.parse(css); root.walkRules((r) => { if (r.selectors.some((x) => />\s*img\b/.test(x))) r.selectors = r.selectors.flatMap((x) => (/>\s*img\b/.test(x) ? [x, x.replace(/>\s*img\b/g, ">picture>img")] : [x])); });
    return o + root.toString() + z;
  });
  if (lead && !s.includes(`href="${lead}"`)) s = s.replace(/<\/title>/i, (m) => `${m}<link rel="preload" as="image" type="image/avif" href="${lead}" fetchpriority="high">`);
  return s;
}
/** The landing's head keeps the rules its first screen can use; the whole sheet, then the page's own styles, come at the
 *  end of what stands before the second section. A page without two sections, or whose head doesn't end where expected, is left as it was. */
export function splitLanding(html, tag, link, css, stats = { split: 0, first: 0 }) {
  const head = html.indexOf("</head>"), one = html.indexOf("<section", head), next = html.indexOf("<section", one + 1);
  // inside the end of what stands before it, so "the section right after this one" rules (.a + .b) still hold
let two = next;
  // (a note, or a sheet or a script of the next section's own, stands before it and holds nothing: the last thing on the first screen is before those too)
  for (let was = -1; two > 0 && was !== two;) { was = two; two = html.slice(0, two).trimEnd().length; const till = html.slice(0, two), own = /<\/(style|script|noscript)>$/i.exec(till), link = /<link\b[^>]*>$/i.exec(till);
    if (till.endsWith("-->")) two = html.lastIndexOf("<!--", two - 1); else if (own) two = till.toLowerCase().lastIndexOf("<" + own[1].toLowerCase(), two - 1); else if (link) two = link.index; }
  two = html[two - 1] === ">" && html.startsWith("</", html.lastIndexOf("<", two - 1)) ? html.lastIndexOf("<", two - 1) : html.slice(0, next).lastIndexOf("</section>");
  if (head < 0 || one < 0 || two < one || html.indexOf(tag) > head) return html;
  const names = namesIn(html.slice(html.search(/<html\b/i), html.indexOf("<head", 0) + 5) + html.slice(head, two)), own = [], from = html.indexOf(tag) + tag.length;
  const rest = html.slice(from, head).replace(/<noscript>[\s\S]*?<\/noscript>|<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (m, attrs, body) => {
    if (body === undefined) { own.push(m); return m; }
    own.push(`<style>${body}</style>`); return `<style${attrs}>${firstScreen(body, names)}</style>`;
  });
  const first = firstScreen(css, names); stats.split++; stats.first += first.length;
  // the head tells the browser to paint once its first screen is read (rel="expect", docs/LESSONS.md): that is here now
  const top = html.slice(0, from - tag.length).replace(/(<link rel="expect" href=")#[\w-]+(" blocking="render">)/, "$1#fsEnd$2");
  // a sheet named inside another's rules is words, not a sheet: the page would come undressed (docs/LESSONS.md, 2026-12-27)
  const open = html.slice(0, two), inside = ["style", "script", "noscript", "template", "textarea"].find((t) => open.toLowerCase().lastIndexOf("<" + t) > open.toLowerCase().lastIndexOf("</" + t)); if (inside || open.lastIndexOf("<!--") > open.lastIndexOf("-->")) throw new Error(`fast-site: the whole sheet would stand inside a ${inside ? `<${inside}>` : "comment"}, where nobody asks for it`);
  return top + `<style data-from="first-screen">${first}</style>` + rest + html.slice(head, two) + `<i id="fsEnd" hidden></i>` + link + own.join("") + html.slice(two);
}
