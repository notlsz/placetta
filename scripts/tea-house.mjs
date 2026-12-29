#!/usr/bin/env node
/* node scripts/tea-house.mjs   (writes the shop into site/index.html, between its two marks, and where its eight stones are; then npm run seo)
   The tea house on the landing. Until 2026-12-27 it was drawn flat, in lines and colors; the founder: "Make the visual in screenshot 100,000x
   better." It is now a photograph of a model (scripts/art/tea): white porcelain on still water, and each permit makes a part of it the real
   thing. This writes what the page needs of it from scripts/tea-house.json, which scripts/art/tea/pack.py makes with the pictures:
     the open shop, whole, in the page itself, so it is there before any script runs and without one;
     a place for each of the seven parts and eight stones between (.pt p0 to p6, .pt s0 to s7), filled by site/landing.js as the card comes near;
     where the stones, the kettle's steam, the lanterns and the peach in flower are, in percents of the picture: --w… on a wide screen, --t… on a phone. */
import { readFileSync, writeFileSync } from "node:fs";
const J = JSON.parse(readFileSync("scripts/tea-house.json", "utf8")), { w, t } = J, at = (a, b, k = "") => `--w${k}x:${a[0]}%;--w${k}y:${a[1]}%;--t${k}x:${b[0]}%;--t${k}y:${b[1]}%`;
const src = (v, n) => `/img/tea/${v}${n}-${J[v].mark}`, data = Object.fromEntries(["w", "t"].map(v => [v, { m: J[v].mark, w: J[v].s[0], l: J[v].layers, s: J[v].strip, q: J[v].win, a: J[v].at, d: J[v].door }]));
const spans = (c, n) => Array.from({ length: n }, (_, k) => `<span class="pt ${c}${k}"></span>`).join("");
const art = `<div class="tea-art" aria-hidden="true" data-tea='${JSON.stringify(data)}' style="--day:${w.day};--eve:${w.eve}"><span class="t0"></span>${spans("p", 7)}${spans("s", 8)}`
  + `<picture class="pt p7"><source media="(max-width:999px)" srcset="${src("t", 8)}-s.webp ${t.s[0]}w, ${src("t", 8)}.webp ${t.w}w" sizes="(max-width:767px) calc(100vw - 40px), 720px" width="${t.s[0]}" height="${t.s[1]}"><img src="${src("w", 8)}-s.webp" srcset="${src("w", 8)}-s.webp ${w.s[0]}w, ${src("w", 8)}.webp ${w.w}w" sizes="1200px" width="${w.s[0]}" height="${w.s[1]}" loading="lazy" decoding="async" alt=""></picture>`
  + `<span class="th-steam" style="${at(w.kettle, t.kettle)}"><i></i><i></i><i></i></span>${w.lanterns.map((p, i) => `<span class="th-glow" style="${at(p, t.lanterns[i])};--i:${i}"></span>`).join("")}<span class="th-petals">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</span></div>`;
const page = "site/index.html", html = readFileSync(page, "utf8"), [A, Z] = ["<!-- tea-house -->", "<!-- /tea-house -->"], from = html.indexOf(A), to = html.indexOf(Z);
if (from < 0 || to < from) { console.error("tea-house: the two marks aren't in site/index.html"); process.exit(1); }
let k = 0; const out = (html.slice(0, from + A.length) + art + html.slice(to)).replace(/(<ol class="tea-path" id="thPath"[^>]*>)([\s\S]*?)(<\/ol>)/, (_, a, list, z) => a + list.replace(/<li(?: style="[^"]*")?>/g, () => { const i = k++; return `<li style="${at(w.at[i], t.at[i])}">`; }) + z);
if (k !== 8) { console.error("tea-house: the eight stones aren't in site/index.html"); process.exit(1); }
if (process.argv.includes("--check")) { if (out !== html) { console.error("tea-house: the shop in site/index.html isn't the one this script makes; run node scripts/tea-house.mjs"); process.exit(1); } process.exit(0); }
writeFileSync(page, out); console.log(`tea-house: ${art.length} bytes`);
