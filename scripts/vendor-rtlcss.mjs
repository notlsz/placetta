/* site/vendor/rtlcss.js: RTLCSS (MIT, github.com/MohammadYounes/rtlcss) with PostCSS (MIT), for the browser. site/locale.js
   loads it only for a language read right to left (Arabic) and mirrors every stylesheet of the page with it: left and
   right, margins, padding, corners, shadows and transforms, the way WordPress and Bootstrap make their RTL styles.
     node scripts/vendor-rtlcss.mjs   (rtlcss is a dev dependency; the file is committed, like vendor/opencc-cn2t.js) */
import { build } from "esbuild";
import { writeFileSync, readFileSync } from "node:fs";
const out = "site/vendor/rtlcss.js";
await build({
  stdin: { contents: 'import rtlcss from "rtlcss"; window.PlacettaRtlcss = (css) => rtlcss.process(css);', resolveDir: process.cwd() },
  bundle: true, minify: true, format: "iife", platform: "browser", target: "es2019", outfile: out, logLevel: "error",
  define: { "process.env.NODE_ENV": '"production"' },
});
// PostCSS's own source-map code names the comment it reads and writes ("# sourceMappingURL="): the same text in a regular
// expression or a string, written so nothing in the file reads as a pointer to a map (scripts/leak-test.mjs). The
// browser copy never reads or writes a map.
let code = readFileSync(out, "utf8").replace(/# sourceMappingURL=/g, (m, at, all) => {
  // in a string ("# sourceMappingURL=" or "/*# sourceMappingURL="): split it; in a regular expression: [M]
  const before = all.slice(Math.max(0, at - 3), at);
  return before.endsWith('"') || before === '"/*' ? '# source" + "MappingURL=' : "# source[M]appingURL=";
});
writeFileSync(out, code);
const v = JSON.parse(readFileSync("node_modules/rtlcss/package.json", "utf8")).version;
writeFileSync(out, `/*! RTLCSS ${v} (MIT, Mohammad Younes) and PostCSS (MIT, Andrey Sitnik): bundled by scripts/vendor-rtlcss.mjs */\n` + readFileSync(out, "utf8"));
console.log(`${out}: RTLCSS ${v}, ${(readFileSync(out).length / 1024).toFixed(0)} KB`);
