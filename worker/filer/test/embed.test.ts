// npm test (needs a Chromium): the worker's live view framed in Odelia's browser (src/OdeliaBrowser.tsx). A person
// clicks the picture of the agency's page and types with their own keyboard: every key reaches the page, in order, none
// dropped while the one before is on its way; the view's own header gives way to the app's in embed mode; and only
// Placetta's origins may frame it.
import { test, after } from "node:test";
import assert from "node:assert";
import type { AddressInfo } from "node:net";
import { chromium, type Browser } from "playwright-core";
import { LiveViews, ancestorsOf, type LivePage } from "../src/live.ts";
import { startServer, type Health } from "../src/server.ts";

let browser: Browser | null = null;
after(async () => { await browser?.close(); });

test("who may frame a view: Placetta's origins by default, https origins only, never everyone", () => {
  assert.equal(ancestorsOf(undefined), "https://placetta.com https://www.placetta.com");
  assert.equal(ancestorsOf(""), "https://placetta.com https://www.placetta.com");
  assert.equal(ancestorsOf("https://placetta.com, https://preview.placetta.com/"), "https://placetta.com https://preview.placetta.com");
  assert.equal(ancestorsOf("* http://evil.test https://ok.test/path"), "https://placetta.com https://www.placetta.com", "a star, plain http and a path are not origins");
});

test("framed in the app: the person clicks the page's picture and types; each key lands on the agency's page in order", async () => {
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: process.env.CHROMIUM_PATH ? ["--no-sandbox"] : [] });
  // the agency's page: one field over the whole page, so a click anywhere on the picture lands in it
  const agency = await browser.newPage({ viewport: { width: 800, height: 500 } });
  await agency.setContent('<!doctype html><input id="a" aria-label="Business name" style="position:fixed;inset:0;width:100%;height:100%;font-size:32px">');
  const views = new LiveViews("https://filer.test", Date.now, ancestorsOf(undefined));
  const v = views.open(agency as unknown as LivePage, 60_000)!;
  const server = startServer(0, () => ({}) as Health, views);
  await new Promise<void>((r) => server.once("listening", () => r()));
  try {
    const port = (server.address() as AddressInfo).port;
    const person = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    const res = await person.goto(`http://127.0.0.1:${port}/live/${v.token}?embed=1`);
    const csp = res?.headers()["content-security-policy"] ?? "";
    assert.match(csp, /frame-ancestors https:\/\/placetta\.com https:\/\/www\.placetta\.com;/);
    assert.doesNotMatch(csp, /frame-ancestors[^;]*\*/);
    // embed: the app shows the host and Hand back, so the view's own header and note give way
    assert.equal(await person.evaluate(() => getComputedStyle(document.querySelector("header")!).display), "none");
    await person.waitForFunction(() => (document.getElementById("shot") as HTMLImageElement).naturalWidth > 0, null, { timeout: 10_000 });
    await person.click("#shot");
    await person.keyboard.type("Acme Noodles 123", { delay: 15 });
    await person.keyboard.press("Backspace");
    await person.keyboard.type("4");
    await agency.waitForFunction(() => (document.getElementById("a") as HTMLInputElement).value === "Acme Noodles 124", null, { timeout: 10_000 });
    assert.ok(views.touched(v.token) > 0, "the person's hands were on it, so Odelia doesn't take the page back from under them");
  } finally {
    server.close();
  }
});
