// The live site's pay button, from a customer's phone: fill the form, tap it, and read Stripe's own page. Nothing is paid.
import { chromium } from "playwright-core"; import assert from "node:assert/strict";
const O = process.argv[2] || "https://whopaystonight.placetta.pages.dev", b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], ...(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}) });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, timezoneId: "America/Los_Angeles", ignoreHTTPSErrors: true }), p = await c.newPage(), err = []; p.on("pageerror", e => err.push(e.message));
for (const [lang, path, label] of [["en", "/claim#chase-sapphire-preferred", /Download my claim, \$19/], ["zh", "/claim-zh#chase-sapphire-preferred", /19/]]) {
  await p.goto(O + path, { waitUntil: "load" }); await p.waitForSelector("#who");
  await p.fill("#who", "Test Person"); await p.fill("#last4", "0001"); await p.fill("#airline", "Delta Air Lines"); await p.fill("#flight", "DL 1"); await p.fill("#from", "MSP"); await p.keyboard.press("Enter"); await p.fill("#to", "JFK"); await p.keyboard.press("Enter"); await p.fill("#plan", "2026-12-23T08:00"); await p.fill("[data-c=amount]", "180");
  await p.waitForTimeout(2500); const btn = p.locator("button, a").filter({ hasText: label }).last(); console.log(lang, "button:", (await btn.textContent()).trim(), "| enabled:", await btn.isEnabled());
  await btn.tap(); await p.waitForTimeout(3000);
  if (!/stripe\.com/.test(p.url())) { console.log(lang, "still on:", p.url(), "|", (await p.locator(".miss, .err, [role=alert]").allTextContents()).join(" / ").slice(0, 300)); continue; }
  await p.waitForLoadState("networkidle").catch(() => null); await p.waitForTimeout(4000); const t = (await p.locator("body").innerText()).replace(/\s+/g, " "); console.log(lang, "reached", new URL(p.url()).host, "|", t.slice(0, 260)); assert.match(t, /19\.00/);
}
for (const [lang, path, m] of [["en", "/abroad", /Get my letters, \$19/], ["zh", "/abroad-zh", /\$19/]]) {   // and the airline claim
  await p.goto(O + path + "?m=AMS.JFK.KL.late..h4.broken", { waitUntil: "load" }); await p.locator("#fgoB").tap(); await p.waitForSelector("#flight"); await p.fill("#flight", "KL 641"); await p.fill("#date", "2026-11-20"); await p.fill("#who", "Test Person"); await p.fill("#email", "test@example.com"); const g = p.locator("[data-do=get]"); assert.match(await g.textContent(), m); await g.tap(); await p.waitForURL(/stripe\.com/, { timeout: 30000 }); await p.waitForLoadState("networkidle").catch(() => null); await p.waitForTimeout(3500); const t = (await p.locator("body").innerText()).replace(/\s+/g, " "); console.log(lang, "airline claim reached", new URL(p.url()).host, "|", t.slice(0, 90)); assert.match(t, /19\.00/);
}
console.log("page errors:", err.length ? err : "none"); await b.close();
