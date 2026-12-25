/* The small flags the /visas page draws beside a passport and a destination: one for every code in
   site/data/visas.json (its places, its passports and, since 2026-12-24, the 74 places with no checked route: the list of
   destinations showed a broken picture beside 33 of them) and the EU's, for a Schengen visa somebody already has, written to site/img/flags/s/<code>.webp at 120 x 90, which is
   sharp at the 40 px the page draws them on a phone with three device pixels to one.

   They are flag-icons' 4x3 drawings (MIT, the same set and version as site/img/flags/*.svg; site/img/flags/LICENSE),
   painted by Chromium onto a canvas and saved as WebP, because some of the drawings are 100 KB of emblem and the page
   shows a dozen at once. Macau is written MAC in the visa library and mo in the set. No flag is made for Taiwan: the
   page must read the same in mainland China, so that row shows the name alone.

   Run by hand when the data gains a country (the set is not a dependency of this repo):
     npm pack flag-icons@7.2.3 && tar -xzf flag-icons-7.2.3.tgz        (anywhere outside the repo)
     PLAYWRIGHT=<playwright/index.mjs> FLAGS=<package/flags/4x3> node scripts/visa-flags.mjs
   `--new` makes only the ones that have no file yet; `--check` only reports them (exit 1 when there are any). */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const NO_FLAG = new Set(["TW"]);
export const flagFile = (code) => (code === "MAC" ? "mo" : code.toLowerCase());
const data = JSON.parse(readFileSync("site/data/visas.json", "utf8"));
const codes = [...new Set([...data.places.map((p) => p.code), ...data.passports.map((p) => p[0]), ...data.more.map((m) => m[0]), "EU"])].filter((c) => !NO_FLAG.has(c)).sort();
const out = "site/img/flags/s";

if (process.argv.includes("--check")) {
  const missing = codes.filter((c) => !existsSync(join(out, flagFile(c) + ".webp")));
  if (missing.length) { console.log(`no flag yet for ${missing.length}: ${missing.join(" ")}. See scripts/visa-flags.mjs.`); process.exit(1); }
  console.log(`site/img/flags/s: a flag for each of ${codes.length} codes`);
} else {
  const from = process.env.FLAGS;
  if (!from || !process.env.PLAYWRIGHT) { console.log("Set FLAGS to flag-icons' flags/4x3 folder and PLAYWRIGHT to playwright's index.mjs."); process.exit(1); }
  const { chromium } = await import(process.env.PLAYWRIGHT);
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: "chromium" });
  const page = await browser.newPage();
  mkdirSync(out, { recursive: true });
  let made = 0, bytes = 0; const none = [];
  for (const code of codes) {
    if (process.argv.includes("--new") && existsSync(join(out, flagFile(code) + ".webp"))) continue;
    const file = join(from, flagFile(code) + ".svg");
    if (!existsSync(file)) { none.push(code); continue; }
    const b64 = await page.evaluate(async (svg) => {
      const img = new Image();
      img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
      await img.decode();
      const c = document.createElement("canvas"); c.width = 120; c.height = 90;
      const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, 120, 90);
      return c.toDataURL("image/webp", 0.92).split(",")[1];
    }, readFileSync(file, "utf8"));
    const buf = Buffer.from(b64, "base64");
    writeFileSync(join(out, flagFile(code) + ".webp"), buf); made++; bytes += buf.length;
  }
  await browser.close();
  console.log(`${out}: ${made} flags, ${bytes} bytes${none.length ? `; the set has none for ${none.join(" ")}` : ""}`);
}
