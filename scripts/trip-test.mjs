#!/usr/bin/env node
/* npm run test:trip: Trip by Tor as placetta.com/trip/ serves it (scripts/trip-site.mjs, docs/TRIP.md).

   Until 2026-12-31 the page was a preview of made-up hotels. Now it really books (the founder: "make the bookings work
   hotels and flights function"), so what this guards is that nothing made up can come back: the build is the live build,
   its file holds none of the sample hotels, prices, reviews or the pretend payment, the site's Content-Security-Policy lets
   /trip/ load the supplier's payment form and nothing else of anyone's, and the vendored repository's own checks (its
   preview door, its surface rules, the nine icons the founder fixed, the links to real sellers) pass. No browser here:
   scripts/trip-live-test.mjs walks it. */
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

try { execFileSync(process.execPath, [join(root, "trip", "server", "live.test.mjs")], { stdio: "pipe" }); check("the live build's links, airports and words pass theirs", true); }
catch (e) { check("the live build's links, airports and words pass theirs", false, String(e.stdout || e.message).split("\n").filter(l => /FAIL/.test(l)).slice(0, 4).join(" | ")); }
try { execFileSync(process.execPath, [join(root, "scripts", "trip-words.mjs"), "--check"], { stdio: "pipe" }); check("its Traditional words are made from its Simplified ones", true); } catch (e) { check("its Traditional words are made from its Simplified ones", false, String(e.stdout)); }

// 2. the build this site ships
const out = mkdtempSync(join(tmpdir(), "trip-site-"));
execFileSync(process.execPath, [join(root, "scripts", "trip-site.mjs"), out], { stdio: "pipe" });
const html = readFileSync(join(out, "index.html"), "utf8"), js = readFileSync(join(out, "app.js"), "utf8"), css = readFileSync(join(out, "app.css"), "utf8");
check("it is the live build, with Placetta's own server behind it", /^<!DOCTYPE html>\n<html [^>]*\bdata-live="https:\/\/esquxzcfsylffuijvzec\.supabase\.co\/functions\/v1\/travel"/.test(html) && !/data-preview/.test(html));
check("the title says what it is", /<title>Hotels and flights \| Trip by Tor on Placetta<\/title>/.test(html));
check("its clicks are counted like every page's", html.includes('<script src="/track.js" defer></script>'));

// 3. the site's Content-Security-Policy for /trip/ (vercel.json): the payment form may run here, and only here
const rules = JSON.parse(read("vercel.json")).headers, of = src => rules.find(h => h.source === src)?.headers.find(k => k.key === "Content-Security-Policy")?.value ?? "", csp = of("/trip/(.*)"), part = (c, d) => c.split(";").find(x => x.trim().startsWith(d))?.trim() ?? "";
check("its policy still refuses inline script", csp && !/'unsafe-inline'|'unsafe-eval'/.test(part(csp, "script-src")), part(csp, "script-src"));
check("it lets the supplier's payment form and the card company's fields run", ["https://payment-wrapper.liteapi.travel", "https://js.stripe.com"].every(h => part(csp, "script-src").includes(h)) && part(csp, "frame-src").includes("https://js.stripe.com") && part(csp, "connect-src").includes("supabase.co"));
check("no other page lets the hotel supplier's script run", rules.filter(h => h.source !== "/trip/(.*)").every(h => !h.headers.some(k => /liteapi/.test(k.value))));
check("no page may be framed or post a form elsewhere", part(csp, "frame-ancestors") === "frame-ancestors 'none'" && /^form-action 'self' https:\/\/hooks\.stripe\.com$/.test(part(csp, "form-action")));
check("no inline script on the page", !/<script(?![^>]*\bsrc=)[^>]*>/.test(html));
check("no inline event handlers in the page or the bundle's markup", !/\son(click|input|change|error|load|submit|keydown)=["']/.test(html + js));
check("no eval", !/\beval\(|new Function\(/.test(js));
const outside = [...(html + css).matchAll(/(?:src|href)="(https?:\/\/[^"]+)"|url\((https?:\/\/[^)]+)\)|@import\s+["'](https?:[^"']+)/g)].map(m => m[1] || m[2] || m[3]);
check("the page and its styles load nothing from another origin by themselves", outside.length === 0, outside.slice(0, 3).join(", "));
check("the type is this site's, from /fonts/fonts.css", html.includes('<link rel="stylesheet" href="/fonts/fonts.css" />') && /--serif: "Newsreader"/.test(css) && /--font: "Inter"/.test(css) && existsSync(join(root, "site/fonts/fonts.css")));
let parses = true; try { new vm.Script(js); } catch { parses = false; }
check("app.js parses", parses);

// 4. what a stranger must not meet
for (const [what, re] of [["sample hotels", /Grandview Suites|Harborview/], ["member prices", /Member Price/], ["made-up ships", /Meridian Ocean Line/], ["a pretend payment", /simulat/i], ["made-up deals", /30% or more off/], ["the sample catalogue", /__def\("data\/(hotels|brands|providers|cars|activities|flights|cruises)\.js"/], ["the sample build's checkout", /renderCheckout|renderPreviewGate/]]) check(`no ${what} in the file`, !re.test(js));
check("no card field of ours", !/autocomplete="cc-|name="(card|cvc|cvv)/i.test(js));
check("it says when prices are only test prices", js.includes("no booking here is real"));

// 5. the build chain makes it, and nothing built is committed
const pkg = JSON.parse(read("package.json"));
check("npm run build ends by building it", /node scripts\/agent-ready\.mjs && npm run site:trip$/.test(pkg.scripts.build) && pkg.scripts["site:trip"] === "node scripts/trip-site.mjs");
check("no built copy in the repository", !existsSync(join(root, "site", "trip")));
check("the footer links to it in English and Chinese", ["site/index.html", "site/zh.html", "site/zh-hant.html"].every(f => /<a href="\/trip\/" data-i18n="foot\.trip">/.test(read(f))));

rmSync(out, { recursive: true, force: true });
console.log(`\ntest:trip: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
