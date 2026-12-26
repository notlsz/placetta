/* The picture of the sign on the homepage, site/img/door/sign.webp, drawn by the maker's own code (src/door), so what a page
   shows and what a shop prints never differ. The code in it is a real one, for the sample shop, with a number that rings
   nowhere (555-0142). The card a friend sees over the link is drawn from /door itself: scripts/seo/og-places.mjs.
   Run after changing sign.ts or its words: PLAYWRIGHT=… node scripts/door-sign.mjs */
import { build } from "esbuild";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright");
const js = (await build({ stdin: { contents: 'import { drawSign, signFonts } from "./src/door/sign"; import { demoDoor } from "./src/door/demo"; window.make = async () => { await signFonts(); const c = document.createElement("canvas"); drawSign(c, demoDoor, { scale: 1 }); return c.toDataURL("image/webp", .86); };', resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "iife", target: "es2020", logLevel: "error" })).outputFiles[0].text;
const O = "http://sign.local", TYPES = { ".css": "text/css", ".woff2": "font/woff2" }, b = await chromium.launch(), p = await b.newPage();
const html = '<!doctype html><meta charset=utf-8><link rel=stylesheet href="/fonts/fonts.css"><link rel=stylesheet href="/fonts/fonts-zh.css"><link rel=stylesheet href="/fonts/fonts-zh-web.css">';
await p.route("**/*", r => { const u = new URL(r.request().url()), f = join("site", u.pathname); if (u.origin === O && u.pathname === "/") return r.fulfill({ contentType: "text/html; charset=utf-8", body: html }); if (u.origin === O && /^\/fonts\//.test(u.pathname) && !u.pathname.includes("..") && existsSync(f) && statSync(f).isFile()) return r.fulfill({ path: f, contentType: TYPES[extname(f)] || "application/octet-stream" }); return r.fulfill({ status: 404, body: "" }); });
mkdirSync("site/img/door", { recursive: true }); await p.goto(O + "/"); await p.evaluate(js);
writeFileSync("site/img/door/sign.webp", Buffer.from((await p.evaluate(() => window.make())).split(",")[1], "base64"));
await b.close(); console.log("site/img/door/sign.webp");
