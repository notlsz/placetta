#!/usr/bin/env node
/* npm run fonts: the website's and the app's fonts, served from the site itself (/fonts/), never from Google Fonts, so
   no third party sees each visit and the CSP allows fonts and styles from the site only (vercel.json).

   Writes, from the @fontsource packages in devDependencies:
   - site/fonts/fonts.css       one stylesheet with every @font-face the pages use, font-display: swap, each with its
                                unicode-range, so a browser downloads only the chunks whose characters a page shows
                                (an English page never fetches a Chinese chunk)
   - site/fonts/files/*.woff2   only the weights and subsets used: latin and latin-ext, plus the Chinese chunks of the
                                SC fonts, and Inter's greek for the Greek guides (/guides/el/, 2026-12-18: without it a
                                Greek page drew its accents apart from their letters on a device whose fallback font
                                lacks them). Inter's cyrillic and vietnamese and Newsreader's vietnamese for the Russian and Vietnamese guides (2026-12-18). No woff;
                                a page fetches one of these files only when it shows one of its letters.
   - site/fonts/LICENSES/       each family's SIL Open Font License, as the license asks

   Pages link it with <link rel="stylesheet" href="/fonts/fonts.css">. The family names are the ones the pages' CSS
   already uses (the variable fonts are renamed from "Inter Variable" and "Newsreader Variable").
   `--check` writes nothing and exits 1 when site/fonts is out of date (npm run test:seo runs it). */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Every family and weight a page asks for (the union of what the Google Fonts links asked for). */
export const FAMILIES = [
  { name: "Inter", pkg: "@fontsource-variable/inter", css: ["index.css"], from: "Inter Variable" },                 // 400 to 600, one variable file
  { name: "Newsreader", pkg: "@fontsource-variable/newsreader", css: ["opsz.css", "opsz-italic.css"], from: "Newsreader Variable" }, // opsz 6 to 72, 300 to 500, roman and italic
  { name: "Noto Sans SC", pkg: "@fontsource/noto-sans-sc", css: ["400.css", "500.css", "600.css"], zh: true, as: { 500: 400 } },   // its Medium is drawn with its Regular's chunks, below
  { name: "Noto Serif SC", pkg: "@fontsource/noto-serif-sc", css: ["400.css", "500.css"], zh: true, as: { 500: 400 } },   // and the serif the same way
  { name: "IBM Plex Mono", pkg: "@fontsource/ibm-plex-mono", css: ["400.css", "500.css"] },
];
/** A face is kept when its subset is latin, latin-ext, or one of the numbered Chinese chunks ([0] to [119]), Inter's greek, cyrillic and vietnamese, and Newsreader's vietnamese. */
const KEEP = (subset, family) => subset === "latin" || subset === "latin-ext" || /^\[\d+\]$/.test(subset) || (subset === "greek" && family === "Inter") || ((subset === "cyrillic" || subset === "vietnamese") && family === "Inter") || (subset === "vietnamese" && family === "Newsreader");

const OUT = "site/fonts", FILES = join(OUT, "files"), LIC = join(OUT, "LICENSES");
const CHECK = process.argv.includes("--check");

/* A Chinese face is taken from the device when the device has one (docs/LESSONS.md, 2026-12-10). Noto Sans SC and
   Noto Serif SC are the web builds of Noto Sans CJK SC and Noto Serif CJK SC (Adobe's Source Han Sans and Serif), which
   Android, most Linux desktops and newer Windows machines already carry: the same design, so nothing changes. /zh on
   a phone downloaded 60 font files (2 MB) and re-laid the page out as each arrived (10.7 seconds of layout on a slow
   phone, Lighthouse 27); /zh-hant 182 files (5.6 MB). local() names come first in each face's src, by weight; a device
   without them downloads the chunk as before.
   The sans also takes the system's own Chinese sans, as nearly every Chinese site does: PingFang SC on Apple devices,
   Microsoft YaHei on Windows, WenQuanYi or Droid Sans Fallback on a Linux without Noto. Their Chinese characters are
   one em wide like Noto's, and each face carries Noto's own ascent and descent (METRICS), so a line is the same height
   whichever font draws it. The serif takes only its own design (Noto or Source Han): a heading in Songti or SimSun next
   to a headline in Noto Serif would be two typefaces.
   A missing Medium takes the device's Regular (a shade lighter, not a download); a missing SemiBold or Bold downloads,
   so bold stays bold. A device with no Chinese font at all is given the same: the sans' Medium is its Regular's chunks
   (`as`), and not 99 files more in a site whose host takes 20,000 (2026-12-30, npm run test:host). The serif's Medium
   follows it (2026-12-31): Apple's devices and Windows have neither, a page with both weights on it fetched every chunk
   twice, and the two are a hair apart at the sizes headings are. */
const LOCAL = {
  "Noto Sans SC": {
    400: ["Noto Sans CJK SC Regular", "NotoSansCJKsc-Regular", "Noto Sans CJK SC", "Noto Sans SC Regular", "NotoSansSC-Regular", "Source Han Sans SC Regular", "SourceHanSansSC-Regular", "Source Han Sans CN Regular", "SourceHanSansCN-Regular", "PingFang SC Regular", "PingFangSC-Regular", "Microsoft YaHei", "WenQuanYi Micro Hei", "WenQuanYi Zen Hei", "Droid Sans Fallback"],
    500: ["Noto Sans CJK SC Medium", "NotoSansCJKsc-Medium", "Noto Sans SC Medium", "NotoSansSC-Medium", "Source Han Sans SC Medium", "SourceHanSansSC-Medium", "Source Han Sans CN Medium", "SourceHanSansCN-Medium", "PingFang SC Medium", "PingFangSC-Medium"],
    600: ["Noto Sans SC SemiBold", "NotoSansSC-SemiBold", "Noto Sans CJK SC Bold", "NotoSansCJKsc-Bold", "Source Han Sans SC Bold", "SourceHanSansSC-Bold", "Source Han Sans CN Bold", "SourceHanSansCN-Bold", "PingFang SC Semibold", "PingFangSC-Semibold", "Microsoft YaHei Bold", "MicrosoftYaHei-Bold"],
  },
  "Noto Serif SC": {
    400: ["Noto Serif CJK SC Regular", "NotoSerifCJKsc-Regular", "Noto Serif CJK SC", "Noto Serif SC Regular", "NotoSerifSC-Regular", "Source Han Serif SC Regular", "SourceHanSerifSC-Regular", "Source Han Serif CN Regular", "SourceHanSerifCN-Regular"],
    500: ["Noto Serif CJK SC Medium", "NotoSerifCJKsc-Medium", "Noto Serif SC Medium", "NotoSerifSC-Medium", "Source Han Serif SC Medium", "SourceHanSerifSC-Medium", "Source Han Serif CN Medium", "SourceHanSerifCN-Medium"],
  },
};
/** Each family's own line metrics (hhea ascender and descender over 1000 units per em, read from the files), written
    on its faces so a device font standing in for it sets the same line. For the family's own files they change nothing. */
export const METRICS = { "Noto Sans SC": ["116%", "28.8%"], "Noto Serif SC": ["115.1%", "28.6%"] };
const metrics = (rule, family) => rule.replace(/\s*\}\s*$/, `\n  ascent-override: ${METRICS[family][0]};\n  descent-override: ${METRICS[family][1]};\n  line-gap-override: 0%;\n}`);
/** The names a weight takes from the device: its own, and for a Medium the device lacks, its Regular's. */
const localNames = (family, w) => { const by = LOCAL[family]; if (!by?.[w]) throw new Error(`${family} ${w}: no local names (scripts/fonts.mjs LOCAL)`); return w === 500 ? [...by[500], ...by[400]] : by[w]; };
/* The device's own font as a face of the family, one per weight, with no file behind it (docs/LESSONS.md, 2026-12-10,
   "37 KB of font rules ahead of the first screen"). These five faces are all a Chinese page needs before it draws,
   on a device that has the fonts: fonts-zh.css is them, the serif's stand-in, the headline font and the rule for
   Traditional pages, 3 KB where it was 760. The 496 downloadable slices are fonts-zh-web.css, which site/hant.js adds
   only when one of these faces finds no font on the device, and adds before this sheet, so these stay the family's
   last faces and are the ones drawn where they load. */
const localOnly = (family, w) => metrics(`/* ${family} ${w}: the device's own */\n@font-face {\n  font-family: '${family}';\n  font-style: normal;\n  font-display: swap;\n  font-weight: ${w};\n  src: ${localNames(family, w).map(n => `local('${n}')`).join(", ")};\n}`, family);
function localFirst(rule, family) {
  // a Medium the device lacks takes its Regular; heavier weights download instead
  const names = localNames(family, +(/font-weight:\s*(\d+)/.exec(rule)?.[1] ?? 0));
  return metrics(rule.replace(/src:\s*url\(/, `src: ${names.map(n => `local('${n}')`).join(", ")}, url(`), family);
}

/* Noto Serif SC's stand-in while it loads, on a device without it (docs/LESSONS.md, 2026-12-10). The landing's stacks
   name it right after "Noto Serif SC": the device's own Chinese face, given Noto Serif's ascent and descent, so the
   headline sits on the same line before and after its font arrives. Held back 600 ms on a machine with no Noto, the
   headline moved 5 to 10px without it (0.001 of layout shift) and nothing with it. Chinese characters and the space:
   a line is set by the first face in the stack that holds a space, so a stand-in without one sets no line. */
export const SERIF_STAND_IN = "Noto Serif SC Songti";
const serifStandIn = () => metrics(`/* ${SERIF_STAND_IN}: Noto Serif SC's stand-in while it loads */\n@font-face {\n  font-family: '${SERIF_STAND_IN}';\n  font-display: swap;\n  src: ${["Songti SC", "STSongti-SC-Regular", "STSong", "SimSun", "PingFang SC Regular", "PingFangSC-Regular", "Microsoft YaHei", "WenQuanYi Micro Hei", "WenQuanYi Zen Hei", "Droid Sans Fallback"].map(n => `local('${n}')`).join(", ")};\n  unicode-range: U+20, U+2E80-9FFF, U+F900-FAFF, U+FE30-FE4F, U+FF00-FFEF;\n}`, "Noto Serif SC");

/* A Traditional page keeps the forms it has always been drawn in. The web fonts are Noto's SC builds: one form per
   character, punctuation low and to the left. The device's Noto Sans CJK holds every region's forms and picks by the
   page's language, so on a zh-Hant page it centred every full stop and comma, next to a headline (the web font) that
   didn't (seen in a screenshot of /zh-hant, 2026-12-10). The regional forms are a font feature, locl; it is switched
   off there, on every element and over any other rule: the font shorthand, which nearly every rule here uses, sets
   the features back to normal, so a value inherited from the root never arrived. Fonts with no such feature
   (PingFang, YaHei, the web fonts) are unchanged by it. */
const HANT_FORMS = `:lang(zh-Hant) { font-feature-settings: "locl" 0 !important; }`;

/* The Chinese landing headline's own glyphs in one small file (scripts/hero-font.py; docs/LESSONS.md, 2026-12-10). It is
   the family's last face, so a browser draws those characters from it (the last matching face wins), and /zh and
   /zh-hant preload it alone. No local() names: a preloaded file a device font replaced would be a wasted download. */
const HERO = "site/fonts/hero/hero.json";
export function heroFace() {
  if (!existsSync(HERO)) return null;
  const h = JSON.parse(readFileSync(HERO, "utf8"));
  const range = [...h.chars].map(c => c.codePointAt(0)).sort((a, b) => a - b).map(c => "U+" + c.toString(16)).join(", ");
  return { ...h, text: metrics(`/* ${h.family} ${h.weight}: the Chinese landing headline (${h.chars}) */\n@font-face {\n  font-family: '${h.family}';\n  font-style: normal;\n  font-display: swap;\n  font-weight: ${h.weight};\n  src: url(${h.file}) format('woff2');\n  unicode-range: ${range};\n}`, h.family) };
}

export function build(root = "node_modules") {
  const files = new Map(); // file name -> source path
  const css = [`/* Self-hosted fonts (npm run fonts, from the @fontsource packages). Licenses: /fonts/LICENSES/. The Chinese faces
   are in /fonts/fonts-zh.css. */`];
  // the Chinese faces, about 96% of the faces: their own sheet, linked by the pages that open in Chinese and added by
  // site/hant.js when a page turns to another language, so an English page's render-blocking sheet is 17 KB, not 500
  // (docs/LESSONS.md, 2026-12-10)
  const zh = [`/* Chinese fonts (npm run fonts): the device's own Noto Sans SC and Noto Serif SC, or their twins, one face per weight. The downloadable chunks are in /fonts/fonts-zh-web.css, which site/hant.js adds when the device has none. */`, HANT_FORMS];
  const zhWeb = [`/* Self-hosted Chinese fonts (npm run fonts): Noto Sans SC and Noto Serif SC in about 100 chunks each by character, for a device without them. */`];
  const licenses = new Map();
  for (const f of FAMILIES) {
    const faces = []; // { subset, text }, put in order below
    const dir = join(root, f.pkg);
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    if (pkg.license !== "OFL-1.1") throw new Error(`${f.pkg} is licensed ${pkg.license}, not the SIL Open Font License: check it before shipping`);
    licenses.set(f.name, `${f.name} (${f.pkg} ${pkg.version}, ${pkg.license})\n\n${readFileSync(join(dir, "LICENSE"), "utf8").trim()}\n`);
    for (const sheet of f.css) {
      const src = readFileSync(join(dir, sheet), "utf8");
      const rules = [...src.matchAll(/\/\* ([^*]+?) \*\/\s*(@font-face\s*\{[^}]*\})/g)];
      if (!rules.length) throw new Error(`${f.pkg}/${sheet}: no @font-face rules`);
      let kept = 0;
      for (const [, label, face] of rules) {
        // labels look like "inter-latin-ext-wght-normal" or "noto-sans-sc-[42]-400-normal"
        const m = /-(\[\d+\]|latin-ext|latin|cyrillic-ext|cyrillic|greek-ext|greek|vietnamese|math|symbols)-(?:wght|opsz|standard|\d{3})-/.exec(label);
        if (!m) throw new Error(`${f.pkg}/${sheet}: can't tell the subset of "${label}"`);
        if (!KEEP(m[1], f.name)) continue;
        let rule = face
          .replace(/,\s*url\(\.\/files\/[^)]+\.woff\) format\('woff'\)/g, "")
          .replace(/url\(\.\/files\/([^)]+\.woff2)\)/g, (_x, named) => { const file = named.replace(/-(\d{3})-normal/, (x, w) => (f.as?.[w] ? `-${f.as[w]}-normal` : x)); files.set(file, join(dir, "files", file)); return `url(files/${file})`; });
        if (f.from) rule = rule.replace(`font-family: '${f.from}'`, `font-family: '${f.name}'`);
        if (f.zh) rule = localFirst(rule, f.name);
        if (!rule.includes(`font-family: '${f.name}'`)) throw new Error(`${f.pkg}/${sheet}: "${label}" isn't ${f.name}`);
        if (!/font-display:\s*swap/.test(rule)) throw new Error(`${f.pkg}/${sheet}: "${label}" has no font-display: swap`);
        if (!/unicode-range:/.test(rule)) throw new Error(`${f.pkg}/${sheet}: "${label}" has no unicode-range`);
        faces.push({ subset: m[1], text: `/* ${label} */\n${rule}` });
        kept++;
      }
      if (!kept) throw new Error(`${f.pkg}/${sheet}: no latin or Chinese faces kept`);
    }
    // the same chunk's weights side by side: their unicode-ranges are identical, so gzip (a 32 KB window) finds the
    // repeat and fonts.css compresses about as well under gzip as under brotli. The order doesn't change which face
    // a browser picks.
    const first = new Map(); faces.forEach((x, i) => { if (!first.has(x.subset)) first.set(x.subset, i); });
    faces.sort((a, b) => first.get(a.subset) - first.get(b.subset));
    (f.zh ? zhWeb : css).push(...faces.map(x => x.text));
    if (f.zh) zh.push(...f.css.map(c => localOnly(f.name, +c.replace(".css", ""))));
  }
  css.push(...fallbackFaces(), ...interFallbackFaces());
  zh.push(serifStandIn());
  const hero = heroFace(); if (hero) zh.push(hero.text);
  return { css: css.join("\n") + "\n", zhCss: zh.join("\n") + "\n", zhWebCss: zhWeb.join("\n") + "\n", files, licenses };
}

/* Newsreader's stand-ins while it loads (docs/LESSONS.md, 2026-12-10). With font-display: swap a heading first draws in
   the next font in the stack and moves when Newsreader arrives: the landing's headline moved 8px on a phone and a whole
   line on a desktop (0.006 and 0.020 with the italic late). Each stand-in is a local serif scaled to Newsreader's width
   (size-adjust) and given Newsreader's ascent and descent (0.735 and 0.265 of the em, divided by the scale, since the
   overrides are scaled with it), so its lines are as tall and about as long: the swap changes the glyphs, not the
   layout. This is what next/font does. Widths: Liberation Serif (Times New Roman's metrics) and DejaVu Serif measured
   against Newsreader 300, 400 and 500 in Chromium on the hero's own words at 44 and 76px, averaged; Georgia and Noto Serif scaled
   from Liberation by Capsize's xWidthAvg (Georgia 913/2048, Times 832/2048, Noto Serif 481/1000). The pages list them
   right after "Newsreader", before Iowan Old Style, Georgia and the Chinese serif, so Latin never falls to Noto Serif
   SC's own Latin chunk, a web font that itself swapped in. */
/** Newsreader's width over Liberation Serif's on the hero's words (normal, italic), by weight: Newsreader widens with
 *  weight, the stand-ins have one regular face, so each weight band gets its own scale. */
const NEWSREADER_OVER_TIMES = { 300: [1.029, 0.937], 400: [1.064, 0.983], 500: [1.092, 1.024] };
/** Each stand-in, and its width against Liberation Serif's (Times New Roman's). */
export const NEWSREADER_FALLBACKS = [
  { name: "Newsreader Georgia", normal: ["Georgia"], italic: ["Georgia Italic", "Georgia-Italic"], vsTimes: 0.9113 },
  { name: "Newsreader Times", normal: ["Times New Roman", "TimesNewRomanPSMT", "Liberation Serif", "LiberationSerif"], italic: ["Times New Roman Italic", "TimesNewRomanPS-ItalicMT", "Liberation Serif Italic", "LiberationSerif-Italic"], vsTimes: 1 },
  { name: "Newsreader Noto", normal: ["Noto Serif", "NotoSerif"], italic: ["Noto Serif Italic", "NotoSerif-Italic"], vsTimes: 0.8446 },
  { name: "Newsreader DejaVu", normal: ["DejaVu Serif", "DejaVuSerif"], italic: ["DejaVu Serif Italic", "DejaVuSerif-Italic"], vsTimes: 0.788 },
];
// Newsreader's Latin chunks' range (its latin and latin-ext faces): a stand-in covers what Newsreader covers, and Chinese
// still falls to Noto Serif SC
const LATIN = "U+0000-024F,U+0259,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+1E00-1EFF,U+2000-206F,U+20A0-20CF,U+2113,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const BANDS = [[300, "200 349"], [400, "350 449"], [500, "450 800"]];
const pct = (x) => `${(x * 100).toFixed(2)}%`;
function fallbackFaces() {
  return NEWSREADER_FALLBACKS.flatMap((f) => ["normal", "italic"].flatMap((style, i) => BANDS.map(([w, range]) => {
    const k = NEWSREADER_OVER_TIMES[w][i] * f.vsTimes;
    return `/* ${f.name} ${style} ${w}: Newsreader's stand-in while it loads */\n@font-face {\n  font-family: '${f.name}';\n  font-style: ${style};\n  font-weight: ${range};\n  font-display: swap;\n  src: ${f[style].map((n) => `local('${n}')`).join(", ")};\n  unicode-range: ${LATIN};\n  size-adjust: ${pct(k)};\n  ascent-override: ${pct(0.735 / k)};\n  descent-override: ${pct(0.265 / k)};\n  line-gap-override: 0%;\n}`;
  })));
}

/* Inter's stand-ins while it loads (docs/LESSONS.md, 2026-12-10, "every page moved when Inter arrived"). A device with
   no San Francisco and no Inter of its own (Windows, Android, Linux) drew every page's text in its system sans and
   again when Inter arrived: buttons narrowed by 17px, paragraphs rewrapped, the demo on a phone rose 25px (0.017).
   A preload would hold it still too, but on a slow phone it races the stylesheet (first paint 0.4s later, measured), and
   on an Apple device it fetches a font the page never draws. So, as for Newsreader: a local sans scaled to Inter's
   width, with Inter's ascent and descent (0.96875 and 0.2412 of the em), listed right after "Inter" in every stack.
   Widths measured in Chromium against Inter at 400, 500, 600 and 700 on the landing's own first-screen words: Roboto
   (Android, ChromeOS; from @fontsource/roboto's files), Liberation Sans (Arial's metrics: Windows and most Linux) and
   DejaVu Sans. A stand-in has a regular and a bold face, so 400 and 500 scale the regular and 600 and 700 the bold. */
export const INTER_FALLBACKS = [
  { name: "Inter Roboto", regular: ["Roboto", "Roboto-Regular"], bold: ["Roboto Bold", "Roboto-Bold"], over: { 400: 1.0731, 500: 1.0827, 600: 1.073, 700: 1.0823 } },
  { name: "Inter Arial", regular: ["Arial", "ArialMT", "Liberation Sans", "LiberationSans"], bold: ["Arial Bold", "Arial-BoldMT", "Liberation Sans Bold", "LiberationSans-Bold"], over: { 400: 1.0664, 500: 1.0759, 600: 1.0113, 700: 1.0201 } },
  { name: "Inter DejaVu", regular: ["DejaVu Sans", "DejaVuSans"], bold: ["DejaVu Sans Bold", "DejaVuSans-Bold"], over: { 400: 0.9391, 500: 0.9475, 600: 0.8441, 700: 0.8514 } },
];
/** What a stack lists right after "Inter". */
export const INTER_STACK = INTER_FALLBACKS.map((f) => `"${f.name}"`).join(",");
const INTER_BANDS = [[400, "100 449", "regular"], [500, "450 549", "regular"], [600, "550 649", "bold"], [700, "650 900", "bold"]];
function interFallbackFaces() {
  return INTER_FALLBACKS.flatMap((f) => INTER_BANDS.map(([w, range, face]) => {
    const k = f.over[w];
    return `/* ${f.name} ${w}: Inter's stand-in while it loads */\n@font-face {\n  font-family: '${f.name}';\n  font-style: normal;\n  font-weight: ${range};\n  font-display: swap;\n  src: ${f[face].map((n) => `local('${n}')`).join(", ")};\n  unicode-range: ${LATIN};\n  size-adjust: ${pct(k)};\n  ascent-override: ${pct(0.96875 / k)};\n  descent-override: ${pct(0.2412 / k)};\n  line-gap-override: 0%;\n}`;
  }));
}

const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

if (import.meta.url === `file://${process.argv[1]}`) {
  const { css, zhCss, zhWebCss, files, licenses } = build();
  const want = new Map([[join(OUT, "fonts.css"), Buffer.from(css)], [join(OUT, "fonts-zh.css"), Buffer.from(zhCss)], [join(OUT, "fonts-zh-web.css"), Buffer.from(zhWebCss)]]);
  for (const [file, src] of files) want.set(join(FILES, file), readFileSync(src));
  for (const [name, text] of licenses) want.set(join(LIC, `${slug(name)}.txt`), Buffer.from(text));
  const have = dir => (existsSync(dir) ? readdirSync(dir).map(f => join(dir, f)) : []);
  const stale = [...have(FILES), ...have(LIC)].filter(f => !want.has(f));
  const changed = [...want].filter(([f, b]) => !existsSync(f) || !readFileSync(f).equals(b)).map(([f]) => f);
  if (CHECK) {
    if (changed.length || stale.length) {
      console.error(`fonts: site/fonts is out of date (${changed.length} to write, ${stale.length} to remove, e.g. ${[...changed, ...stale].slice(0, 3).join(", ")}): run npm run fonts`);
      process.exit(1);
    }
    console.log(`fonts: site/fonts up to date (${files.size} woff2 files)`);
  } else {
    mkdirSync(FILES, { recursive: true }); mkdirSync(LIC, { recursive: true });
    for (const f of stale) rmSync(f);
    for (const f of changed) writeFileSync(f, want.get(f));
    const bytes = [...files.keys()].reduce((n, f) => n + want.get(join(FILES, f)).length, 0);
    console.log(`fonts: ${FAMILIES.length} families, ${files.size} woff2 files (${(bytes / 1048576).toFixed(1)} MB), fonts.css ${(css.length / 1024).toFixed(0)} KB, fonts-zh.css ${(zhCss.length / 1024).toFixed(1)} KB, fonts-zh-web.css ${(zhWebCss.length / 1024).toFixed(0)} KB, ${changed.length} written, ${stale.length} removed`);
  }
}
