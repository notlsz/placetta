// deno test -A supabase/functions/browse/
// What the browse function hands back (logic.ts): the pages' own lines, a plain reason for a page it couldn't read, and a
// quote proven or not. A made-up web, no network.
import { deepStrictEqual as eq, ok } from "node:assert";
import { asked, handle, type Deps } from "./logic.ts";
import { serverNet } from "./net.ts";

const LONG = "This page explains what the office does and when it is open to the public. ".repeat(6);
const PAGES: Record<string, { status?: number; body: string }> = {
  "https://a.gov/fees": { body: `<html lang="en"><title>Fees</title><main><h1>Fees</h1><p>The filing fee is $70.</p><p>${LONG}</p><a href="/apply">How to apply</a></main></html>` },
  "https://a.gov/apply": { body: `<html><title>Apply</title><main><p>Apply online. It takes 10 business days.</p><p>${LONG}</p></main></html>` },
  "https://a.gov/app": { body: `<html><div id="root"></div><script src="/a.js"></script></html>` },
  "https://b.gov/x": { status: 403, body: "no" },
};
const net: Deps["net"] = { guard: async () => "ok", fetch: (async (u: string | URL | Request) => { const p = PAGES[String(u)]; return new Response(p?.body ?? "", { status: p ? p.status ?? 200 : 404, headers: { "content-type": "text/html" } }); }) as typeof fetch };
const WS = "00000000-0000-4000-8000-000000000001";
const run = (b: Record<string, unknown>, browser: Deps["browser"] = null) => handle(asked(b)!, { net, browser }, WS) as Promise<Record<string, any>>;

Deno.test("the PDFs of one call share a number of pages: read one after another, each takes what is left", async () => {
  const got: number[] = []; let open = 0, most = 0;
  const net = serverNet(fetch, 50, async (b, n) => { open++; most = Math.max(most, open); got.push(n!); await new Promise((r) => setTimeout(r, 2)); open--; return { text: "x", pages: b[0] }; });
  const all = await Promise.all([30, 90, 5].map((n) => net.pdf!(new Uint8Array([n])))); eq(got, [50, 20], "the second reads the 20 pages left"); eq([all[0]?.pages, all[1]?.pages, all[2], most], [30, 90, null, 1], "with none left, a file that can't be read here; never two at once");
});

Deno.test("read: each page's lines about the question, and a plain reason for the one that refused", async () => {
  const r = await run({ action: "read", urls: ["https://a.gov/fees", "https://b.gov/x"], find: ["fee"] });
  eq(r.pages[0].status, "ok"); ok(r.pages[0].lines.some((l: { text: string }) => l.text === "The filing fee is $70.")); eq(r.pages[0].links ?? [], []); eq([r.pages[1].status, /own Chrome/.test(r.pages[1].why)], ["refused", true]);
});

Deno.test("read in full gives the page's words; several pages share the room", async () => {
  ok((await run({ action: "read", urls: ["https://a.gov/fees"], full: true })).pages[0].text.includes("open to the public")); ok((await run({ action: "read", urls: ["https://a.gov/fees", "https://a.gov/apply"] })).pages.every((p: { text: string }) => p.text.length > 100));
});

Deno.test("follow: the best lines of the site, each with a link that opens the page at that sentence", async () => {
  const r = await run({ action: "follow", urls: ["a.gov/fees"], find: ["fee", "how long", "apply"] });
  const fee = r.best.find((b: { text: string }) => b.text.includes("$70")); ok(fee && fee.link === "https://a.gov/fees#:~:text=The%20filing%20fee%20is%20%2470.", JSON.stringify(fee)); ok(r.best.some((b: { text: string }) => /10 business days/.test(b.text))); eq(r.read.length, 2);
});

Deno.test("check: a sentence is on the page, isn't, or the page couldn't be read, and never a guess", async () => {
  const r = await run({ action: "check", quotes: [{ url: "https://a.gov/fees", quote: "the filing fee is $70" }, { url: "https://a.gov/fees", quote: "The filing fee is $75." }, { url: "https://b.gov/x", quote: "The filing fee is $70." }] });
  eq(r.quotes.map((q: { on_page: boolean | null }) => q.on_page), [true, false, null]); eq(r.quotes[0].quote, "The filing fee is $70.");
});

Deno.test("a page that draws itself is read in her real browser when there is one; without one it says so", async () => {
  eq((await run({ action: "read", urls: ["https://a.gov/app"], find: ["fee"] })).pages[0].status, "needs_browser");
  const seen: string[][] = [], b: Deps["browser"] = { read: async (u) => { seen.push(u); return u.map((url) => ({ url, status: "ok" as const, ms: 5, doc: { url, title: "App", lang: "en", text: "The fee is $12.", folded: "", links: [], frames: [], needsBrowser: false } })); }, use: async () => ({}), close: async () => {}, wake: () => {}, hands: async (q) => ({ did: q.action }) };
  const r = await run({ action: "read", urls: ["https://a.gov/fees", "https://a.gov/app"], find: ["fee"] }, b); eq(seen, [["https://a.gov/app"]]); eq(r.pages[1].lines[0].text, "The fee is $12."); eq(r.pages[1].status, "ok");
  const down: Deps["browser"] = { ...b!, read: async () => { throw new Error("asleep"); } }; eq((await run({ action: "read", urls: ["https://a.gov/app"], find: ["fee"] }, down)).pages[0].status, "needs_browser");
});

Deno.test("only what it knows how to do gets through", () => {
  for (const bad of [{}, { action: "read" }, { action: "read", urls: [] }, { action: "follow", urls: ["https://a.gov"] }, { action: "check", quotes: [{ url: "x" }] }, { action: "close", session: "../x" }, { action: "use" }, { action: "drop table" }]) eq(asked(bad as Record<string, unknown>), null, JSON.stringify(bad));
  const u = asked({ action: "use", url: "https://a.gov", steps: [{ do: "click", on: "c3" }, { do: "eval", text: "1" }, { do: "type", on: "c4", text: "x".repeat(5000) }], lang: "<b>" })!; ok(u.action === "use" && u.steps.length === 2 && u.steps[1].text!.length === 1000 && u.lang === "en");
  eq(asked({ action: "take", session: "a".repeat(24), agreed: true }), { action: "take", session: "a".repeat(24), agreed: true }); eq(asked({ action: "back", session: "short" }), null);
  const many = asked({ action: "read", urls: Array.from({ length: 40 }, (_, i) => `https://a.gov/${i}`) })!; ok(many.action === "read" && many.urls.length === 10);
});

Deno.test("warm: opening the chat wakes her browser and waits for nothing; without one it is still fine", async () => {
  let woke = 0; const b = { wake: () => { woke++; } } as unknown as Deps["browser"];
  eq(await run({ action: "warm" }, b), { ok: true }); eq(woke, 1); eq(await run({ action: "warm" }), { ok: true });
});
