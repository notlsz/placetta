#!/usr/bin/env node
/* The logo the emails show (scripts/auth-emails.mjs, supabase/functions/_shared/mail_look.js): Placetta's lockups from
   src/Logo.tsx, drawn as PNG because most mail apps don't show SVG. Writes site/email/placetta.png (English) and
   site/email/kuaizai.png (快哉), at three times the size they're shown, in the app's navy (src/styles.css .brand) on
   white: a mail app that darkens an email for dark mode (Gmail's apps) leaves images alone, and a dark logo on a
   transparent ground would vanish there; on white it stays a white tile. Run it again whenever the logo changes:
   node scripts/email-logos.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// Playwright: $PLAYWRIGHT, then the project's, then the filer's playwright-core, then a global copy (as scripts/crash-smoke.mjs)
const ROOT = resolve(new URL("..", import.meta.url).pathname);
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright")
  .catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")))
  .catch(() => import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

const src = readFileSync(new URL("../src/lockup.ts", import.meta.url), "utf8");
const lit = name => { const m = new RegExp(`const ${name} = "([^"]+)"`).exec(src); if (!m) throw new Error(`${name} not found in src/lockup.ts`); return m[1]; };
const MARK = lit("MARK_EN"), WORD_EN = lit("WORD_EN"), WORD_ZH = lit("WORD_ZH");
export const INK = "#192F47";
/** The lockups' boxes as src/Logo.tsx draws them; its "p" (and 快哉's brush strokes) hang below the box there, where the
 *  SVG lets them overflow. A PNG can't, so each is drawn to its own outline (getBBox), at the scale that makes the box
 *  20px tall (Dec 4: the first logos cut the "p"'s descender off). */
const LOCKUPS = [
  { file: "placetta.png", path: MARK + WORD_EN, boxH: 406 },
  { file: "kuaizai.png", path: MARK + WORD_ZH, boxH: 406 },
];
const SCALE = 3, SHOWN = 20, PAD = 4;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: SCALE });
for (const l of LOCKUPS) {
  await page.setContent(`<!doctype html><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><path id="p" d="${l.path}"/></svg>`);
  const bb = await page.evaluate(() => { const b = document.getElementById("p").getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
  const k = SHOWN / l.boxH, x = bb.x - PAD, y = bb.y - PAD, w = bb.w + PAD * 2, h = bb.h + PAD * 2;
  const wpx = Math.round(w * k), hpx = Math.round(h * k);
  await page.setViewportSize({ width: wpx, height: hpx });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#FFFFFF">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${wpx}" height="${hpx}" style="display:block"><path fill="${INK}" fill-rule="evenodd" d="${l.path}"/></svg></body></html>`);
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: wpx, height: hpx } });
  writeFileSync(new URL(`../site/email/${l.file}`, import.meta.url), png);
  console.log(`site/email/${l.file}: ${wpx}x${hpx} shown, ${wpx * SCALE}x${hpx * SCALE} drawn, ${png.length} bytes (LOGO in mail_look.js takes ${wpx}x${hpx})`);
}
await browser.close();
