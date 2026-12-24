import { assert, assertEquals } from "jsr:@std/assert@1";
import { around, locate, plain, type Ask } from "./find.ts";

const say = (body: unknown, status = 200) => new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
const always = () => Promise.resolve(true);
const spy = (answer: (url: string) => Response) => { const urls: string[] = []; const ask: Ask = url => { urls.push(url); return Promise.resolve(answer(url)); }; return { ask, urls }; };

Deno.test("an American address is found by the Census, and nobody else is asked", async () => {
  const { ask, urls } = spy(() => say({ result: { addressMatches: [{ coordinates: { x: -73.8291, y: 40.7574 } }] } }));
  assertEquals(await locate("41-28 Main St, Flushing, NY 11355", ask, always), { lat: 40.7574, lon: -73.8291, from: "census" }); assertEquals(urls.length, 1); assert(urls[0].startsWith("https://geocoding.geo.census.gov/"));
});
Deno.test("one the Census doesn't know goes to OpenStreetMap, once it may be asked", async () => {
  const { ask, urls } = spy(u => (u.includes("census") ? say({ result: { addressMatches: [] } }) : say([{ lat: "48.8566", lon: "2.3522", category: "building", addresstype: "building" }])));
  assertEquals((await locate("12 Rue de Rivoli, Paris", ask, always))?.from, "osm"); assertEquals(urls.length, 1); assertEquals((await locate("9 Nowhere St, Reno, NV", ask, always))?.from, "osm"); assertEquals(urls.length, 3);
  assertEquals(await locate("12 Rue de Rivoli, Paris", ask, () => Promise.resolve(false)), null);
});
Deno.test("a city, a ZIP or a park is never someone's street", async () => {
  const { ask, urls } = spy(() => say([{ lat: "37.3", lon: "-121.9", category: "boundary", addresstype: "city" }]));
  assertEquals(await locate("San Jose, CA", ask, always), null); assertEquals(await locate("95113", ask, always), null); assertEquals(urls.length, 0);
  assertEquals(await locate("1 San Jose Road", ask, always), null);
});
Deno.test("an answer that isn't a place on Earth is no answer", async () => {
  for (const bad of [{}, [], [{ lat: "x", lon: "y" }], [{ lat: 95, lon: 1 }], "not json"]) assertEquals(await locate("1 Rue X, Paris", spy(() => say(bad)).ask, always), null);
  assertEquals(await locate("1 Rue X, Paris", () => Promise.reject(new Error("down")), always), null);
});
Deno.test("the map's squares are asked for only from its own address, and a missing one draws nothing", async () => {
  assertEquals(await around({ lat: 40.76, lon: -73.83 }, spy(() => say({ tiles: ["https://evil.example/{z}/{x}/{y}.pbf"] })).ask), null);
  const s = spy(u => (u.endsWith("/planet") ? say({ tiles: ["https://tiles.openfreemap.org/planet/1/{z}/{x}/{y}.pbf"] }) : say("", 404))); assertEquals(await around({ lat: 40.76, lon: -73.83 }, s.ask), null); assert(s.urls.slice(1).every(u => u.startsWith("https://tiles.openfreemap.org/planet/1/14/")));
});
Deno.test("an address is written one way", () => { assertEquals(plain("  41-28   Main St,\nFlushing (sample) "), "41-28 Main St, Flushing"); });
