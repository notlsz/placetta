#!/usr/bin/env node
/* The logo the emails show (scripts/auth-emails.mjs, supabase/functions/_shared/mail_look.js): Placetta's lockups from
   src/Logo.tsx, drawn as PNG because most mail apps don't show SVG. Writes site/email/placetta.png (English) and
   site/email/kuaizai.png (快哉), at three times the size they're shown, in the site's ink. Run it again whenever the
   logo changes: node scripts/email-logos.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core, then a global copy (as scripts/crash-smoke.mjs)
const ROOT = resolve(new URL("..", import.meta.url).pathname);
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

const src = readFileSync(new URL("../src/Logo.tsx", import.meta.url), "utf8");
const lit = name => { const m = new RegExp(`const ${name} = "([^"]+)"`).exec(src); if (!m) throw new Error(`${name} not found in src/Logo.tsx`); return m[1]; };
const MARK = lit("MARK_EN"), WORD_EN = lit("WORD_EN"), WORD_ZH = lit("WORD_ZH");
export const INK = "#0F0E0D";
/** Shown 20px tall; the brush strokes of 快哉 reach past the mark, so its box is taller. */
const LOCKUPS = [
  { file: "placetta.png", path: MARK + WORD_EN, box: [43, 51, 2463, 406] },
  { file: "kuaizai.png", path: MARK + WORD_ZH, box: [43, 11, 1601, 486] },
];
const SCALE = 3, SHOWN = 20;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: SCALE });
for (const l of LOCKUPS) {
  const [x, y, w, h] = l.box, hpx = Math.round(SHOWN * h / 406), wpx = Math.round(hpx * w / h);
  await page.setViewportSize({ width: wpx, height: hpx });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${wpx}" height="${hpx}" style="display:block"><path fill="${INK}" fill-rule="evenodd" d="${l.path}"/></svg></body></html>`);
  const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: wpx, height: hpx } });
  writeFileSync(new URL(`../site/email/${l.file}`, import.meta.url), png);
  console.log(`site/email/${l.file}: ${wpx}x${hpx} shown, ${wpx * SCALE}x${hpx * SCALE} drawn, ${png.length} bytes`);
}
await browser.close();
