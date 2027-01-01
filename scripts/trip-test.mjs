#!/usr/bin/env node
/* npm run test:trip: Trip by Tor as placetta.com/trip/ serves it (scripts/trip-site.mjs, docs/TRIP.md).

   The page is a travel agency's whole front: hotels, flights, prices, reviews, a checkout. Until suppliers and payments
   are live every one of those is a sample, so what this guards is that a stranger can never mistake it: the build is the
   preview build, the site's Content-Security-Policy lets it run and lets it reach nothing, it is kept out of search, and
   the vendored repository's own checks (its preview door, its surface rules, the nine icons the founder fixed) pass.
   No browser: everything here is read from the built files. */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const root = new URL("..", import.meta.url).pathname;
let pass = 0, fail = 0;
const check = (name, ok, why = "") => { if (ok) pass++; else { fail++; console.log(`FAIL ${name}${why ? `: ${why}` : ""}`); } };
const read = (...p) => readFileSync(join(root, ...p), "utf8");

// 1. the vendored repository is whole, and its own preview suite passes
for (const f of ["CLAUDE.md", "DESIGN.md", "README.md", "build-standalone.mjs", "server.js", "assets/js/main.js", "assets/js/core/preview.js", "assets/js/core/icons.js", "server/preview.test.mjs"])
  check(`trip/${f} is here`, existsSync(join(root, "trip", f)));
try { execFileSync(process.execPath, [join(root, "trip", "server", "preview.test.mjs")], { stdio: "pipe" }); check("trip's own preview suite passes", true); }
catch (e) { check("trip's own preview suite passes", false, String(e.stdout || e.message).split("\n").filter(l => /FAIL/.test(l)).slice(0, 4).join(" | ")); }

// 2. the build this site ships
const out = mkdtempSync(join(tmpdir(), "trip-site-"));
execFileSync(process.execPath, [join(root, "scripts", "trip-site.mjs"), out], { stdio: "pipe" });
const html = readFileSync(join(out, "index.html"), "utf8"), js = readFileSync(join(out, "app.js"), "utf8"), css = readFileSync(join(out, "app.css"), "utf8");
check("it is the preview build", /^<!DOCTYPE html>\n<html [^>]*\bdata-preview\b/.test(html));
check("the strip links back to Placetta", html.includes('data-host-name="Placetta"') && html.includes('data-host-href="/"'));
check("search engines are asked not to index samples", /<meta name="robots" content="noindex"/.test(html));
check("the title says what it is", /<title>[^<]*\(preview\)<\/title>/.test(html));

// 3. the site's Content-Security-Policy (vercel.json, every page outside /app/): the page runs under it and reaches nothing
const csp = JSON.parse(read("vercel.json")).headers.find(h => h.source === "/((?!app/).*)")?.headers.find(k => k.key === "Content-Security-Policy")?.value ?? "";
// a named host (Google Analytics' googletagmanager.com, 2026-12-18) is not inline script; 'unsafe-inline' or a nonce would be
// 'inline-speculation-rules' lets the browser read the page's link-prefetch rules (JSON, never run), not inline script
check("the site's policy still refuses inline script", /script-src 'self'( 'inline-speculation-rules')?( 'wasm-unsafe-eval')?( https:\/\/[^\s;']+)*(;|$)/.test(csp) && !/'unsafe-inline'/.test(csp.split(";").find(d => d.trim().startsWith("script-src")) ?? ""), csp.slice(0, 80));
check("no inline script on the page", !/<script(?![^>]*\bsrc=)[^>]*>/.test(html));
check("no inline event handlers in the page or the bundle's markup", !/\son(click|input|change|error|load|submit|keydown)=["']/.test(html + js));
check("no eval", !/\beval\(|new Function\(/.test(js));
const outside = [...(html + css).matchAll(/(?:src|href)="(https?:\/\/[^"]+)"|url\((https?:\/\/[^)]+)\)|@import\s+["'](https?:[^"']+)/g)].map(m => m[1] || m[2] || m[3]);
check("the page and its styles load nothing from another origin", outside.length === 0, outside.slice(0, 3).join(", "));
check("the type is this site's, from /fonts/fonts.css", html.includes('<link rel="stylesheet" href="/fonts/fonts.css" />') && /--serif: "Newsreader"/.test(css) && /--font: "Inter"/.test(css) && existsSync(join(root, "site/fonts/fonts.css")));
let parses = true; try { new vm.Script(js); } catch { parses = false; }
check("app.js parses", parses);

// 4. what a stranger must not meet
const door = js.slice(js.indexOf("function renderPreviewGate"), js.indexOf("function renderPreviewGate") + 1800);
check("checkout is a door with no input", door.length > 500 && !/<input|<select|<textarea/.test(door));
check("checkout routes to the door", /route\('\/checkout', isPreview\(\) \? renderPreviewGate : renderCheckout\)/.test(js));
check("the network is sealed", js.includes("sealNetwork();") && js.includes("This is a preview: there is no server behind it."));
check("every page carries the strip", js.includes("Sample listings, prices and reviews. Nothing can be booked yet."));

// 5. the build chain makes it, and nothing built is committed
const pkg = JSON.parse(read("package.json"));
check("npm run build ends by building it", /node scripts\/agent-ready\.mjs && npm run site:trip$/.test(pkg.scripts.build) && pkg.scripts["site:trip"] === "node scripts/trip-site.mjs");
check("no built copy in the repository", !existsSync(join(root, "site", "trip")));
check("the footer links to it in English and Chinese", ["site/index.html", "site/zh.html", "site/zh-hant.html"].every(f => /<a href="\/trip\/" data-i18n="foot\.trip">/.test(read(f))));

rmSync(out, { recursive: true, force: true });
console.log(`\ntest:trip: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
