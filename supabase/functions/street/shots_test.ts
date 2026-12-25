import { assert, assertEquals } from "jsr:@std/assert@1";
import { airOf, best, shotsNear, streetWords, worth } from "./shots.ts";
import { whereFrom } from "../../../src/road/where.ts";
import type { Ask } from "./find.ts";

const AT = { lat: 40.76138, lon: -73.83089 }, slug = (t: string) => encodeURIComponent(t.replace(/ /g, "_"));
type Over = { by?: string; license?: string; when?: string; cats?: string; w?: number; h?: number; mime?: string; lat?: number; lon?: number; about?: string };
const file = (title: string, o: Over = {}) => ({ title: `File:${title}`, coordinates: [{ lat: o.lat ?? 40.761587, lon: o.lon ?? -73.831264 }], imageinfo: [{ thumburl: `https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/${slug(title)}/1280px-${slug(title)}`, thumbwidth: 1280, thumbheight: Math.round(1280 * (o.h ?? 3648) / (o.w ?? 5472)), width: o.w ?? 5472, height: o.h ?? 3648, mime: o.mime ?? "image/jpeg", descriptionurl: `https://commons.wikimedia.org/wiki/File:${slug(title)}`,
  extmetadata: { Artist: { value: o.by ?? '<a href="//commons.wikimedia.org/wiki/User:Tdorante10" title="User:Tdorante10">Tdorante10</a>' }, LicenseShortName: { value: o.license ?? "CC BY-SA 4.0" }, DateTimeOriginal: { value: o.when ?? "Taken on 23 April 2018, 18:31:49" }, Categories: { value: o.cats ?? "Main Street (Queens)|Buses in Flushing" }, ImageDescription: { value: o.about ?? "" } } }] });

Deno.test("the street's own picture wins: it names the street, near and lately", () => {
  const all = [file("St George Church interior.jpg"), file("Flushing Armory west tower sun jeh.jpg", { license: "CC0", cats: "Flushing Armory" }), file("2012 C40LF 336 on the Jamaica-bound Q25.jpg", { license: "CC0", cats: "Buses" }), file("Main St 37th Av 14.jpg"), file("Main Street, Flushing -- 1903.jpg", { when: "1903", license: "Public domain" }), file("Main St far.jpg", { lat: 40.768 })], got = best(all, AT, "39-01 Main St, Flushing, NY 11354");
  assertEquals(got[0].link, "https://commons.wikimedia.org/wiki/File:Main_St_37th_Av_14.jpg"); assertEquals([got[0].by, got[0].license], ["Tdorante10", "CC BY-SA 4.0"]); assert(/\/250px-/.test(got[0].thumb!) && /\/960px-/.test(got[0].mid!) && /\/1280px-/.test(got[0].src), "and small for the corner of the page"); assert(!got.some(s => /1903|interior|far/.test(s.link)));
});
Deno.test("a picture that can't be credited, or isn't free, or isn't a photograph of a street, isn't used", () => {
  const no = (o: Over, title = "Main St corner.jpg") => assertEquals(worth(file(title, o), AT, ["main", "st"]), null);
  no({ by: "" }); no({ license: "CC BY-NC 4.0" }); no({ license: "" }); no({ license: "Fair use" }); no({ mime: "image/png" }); no({ w: 900, h: 600 }); no({ w: 3000, h: 4000 }); no({ w: 9000, h: 1500 }); no({ when: "June 1998" }); no({ lat: 41 }); no({ cats: "Interiors of shops" });
  for (const t of ["Main St plaque.jpg", "Main St station platform.jpg", "Statue on Main St.jpg", "Map of Main St.jpg", "Main St mural.jpg", "Main St postcard.jpg", "Protest on Main St.jpg"]) no({}, t); assert(worth(file("Main St corner.jpg", { license: "CC0", by: "" }), AT, ["main", "st"]), "one free of copyright needs no name");
});
Deno.test("a street is known by any of its spellings", () => {
  assertEquals(streetWords("41-28 North Main Street, Flushing"), ["main", "st"]); assertEquals(streetWords("Suite 5, 200 First Ave"), ["1st", "ave"]); assertEquals(streetWords("12 Rue de Rivoli, Paris"), ["rue", "de", "rivoli"]); assertEquals(streetWords("南京西路 1266 号，上海")[0], "南京西路");
  const a = worth(file("North 1st Street at St John.jpg"), AT, streetWords("100 N First St, San Jose"))!, b = worth(file("Somewhere else entirely.jpg", { cats: "" }), AT, streetWords("100 N First St, San Jose")); assert(a && !b);
});
Deno.test("nothing that says it is this street: nothing is shown as it", () => { assertEquals(best([file("Q44 bus.jpg", { cats: "Buses", when: "" }), file("A nice day.jpg", { cats: "", lat: 40.7635 })], AT, "39-01 Main St, Flushing"), []); assertEquals(best([], AT, "39-01 Main St"), []); });
// real answers for real addresses, read one by one on December 24: the first two of these were shown as the customer's street
Deno.test("a side street round the corner is as near, and isn't theirs", () => {
  const paris = streetWords("36 Rue de Rivoli, 75004 Paris, France"), rivoli = file("Intersection Rue de Rivoli et Rue Vieille-du-Temple (juillet 2025).JPG", { cats: "Rue de Rivoli (Paris)|Paris photographs", when: "2025-07-12 14:00:00", about: "Sight of Rue de Rivoli" }), side = file("Rue Cloche Perce - Paris IV (FR75) - 2021-06-05 - 1.jpg", { cats: "Rue Cloche-Perce (Paris)", when: "2021-06-05", about: "Rue Cloche-Perce, Paris." }), station = file("Japantown Ayer VTA 1628 02.jpg", { cats: "Japantown (VTA)", when: "2016-01-01", license: "CC0" });
  assertEquals(best([side, rivoli, station], AT, "36 Rue de Rivoli, 75004 Paris, France").map(x => x.link), [rivoli.imageinfo[0].descriptionurl]); assertEquals(worth(side, AT, paris), null); assertEquals(worth(station, AT, streetWords("600 N 1st St, San Jose, CA 95112")), null);
});
Deno.test("a view along the street first, then a building on it, then whatever stood or drove there", () => {
  const o = { cats: "Wentworth Avenue (Chicago)|Main Street (Queens)", when: "2025-08-31" }, order = (names: [string, string][]) => best(names.map(([t, about]) => file(t, { ...o, about })), AT, "2215 S Wentworth Ave, Chicago, IL").map(x => decodeURIComponent(x.link.split("File:")[1]).replace(/_/g, " "));
  assertEquals(order([["Chicago Fire Department Station 8, Cermak Road and Wentworth Avenue.jpg", "Built in 1936"], ["Wentworth Avenue from Archer Avenue, Chinatown.jpg", ""]])[0], "Wentworth Avenue from Archer Avenue, Chinatown.jpg");
  for (const about of ["Bicycle racks at Wentworth Avenue", "A Q58 local bus entering service on Wentworth Avenue", "An NYPD SkyWatch tower on Wentworth Avenue"]) assertEquals(order([["Wentworth Av 41st Rd 03.jpg", about], ["Wentworth Avenue, October 2025.jpg", "People crossing Wentworth Avenue"]])[0], "Wentworth Avenue, October 2025.jpg", about);
});
Deno.test("turned away for a second, it is asked again; turned away for a minute, it isn't", async () => {
  const no = (s: string) => new Response("too many", { status: 429, headers: { "retry-after": s } }), yes = () => new Response(JSON.stringify({ query: { pages: [file("Main St 37th Av 14.jpg")] } })); let n = 0; const waits: number[] = [], rest = (ms: number) => { waits.push(ms); return Promise.resolve(); };
  assertEquals((await shotsNear(AT, "39-01 Main St", () => Promise.resolve(++n < 3 ? no("1") : yes()), rest)).length, 1); assertEquals([n, waits], [3, [1700, 1700]]);
  for (const [s, asked] of [["45", 1], ["", 1], ["1", 3]] as const) { n = 0; let threw = false; await shotsNear(AT, "39-01 Main St", () => { n++; return Promise.resolve(no(s)); }, rest).catch(() => { threw = true; }); assertEquals([threw, n], [true, asked], `retry-after ${s}`); }
});
Deno.test("one question, to the archive alone, and what it answers is what the page takes", async () => {
  const urls: string[] = [], ask: Ask = (u, i) => { urls.push(u); assert(/Placetta\/1\.0 \(https/.test(new Headers(i?.headers).get("user-agent") ?? "")); return Promise.resolve(new Response(JSON.stringify({ query: { pages: [file("Main St 37th Av 14.jpg")] } }))); }, shots = await shotsNear(AT, "39-01 Main St, Flushing, NY", ask);
  assertEquals(urls.length, 1); const u = new URL(urls[0]); assertEquals([u.host, u.searchParams.get("ggscoord"), u.searchParams.get("ggslimit")], ["commons.wikimedia.org", "40.76138|-73.83089", "50"]); assert(!/39-01|Main/.test(decodeURIComponent(urls[0])), "the address itself never leaves");
  assertEquals(whereFrom({ v: 3, shots, air: airOf(AT) })?.shots, shots); assertEquals(whereFrom({ v: 3, shots, air: airOf(AT) })?.air?.by, "USGS");
  assertEquals(await shotsNear(AT, "39-01 Main St", () => Promise.resolve(new Response("not json"))), []); let threw = false; await shotsNear(AT, "39-01 Main St", () => Promise.resolve(new Response("", { status: 503 }))).catch(() => { threw = true; }); assert(threw, "an archive that is down is not a street with no pictures");
});
Deno.test("from the air only where it was photographed, and the right 420 metres of it", () => {
  assertEquals([airOf({ lat: 48.85, lon: 2.35 }), airOf({ lat: 31.23, lon: 121.47 }), airOf({ lat: 19.43, lon: -99.13 })], [null, null, null]); const a = airOf(AT)!, box = /bbox=([-\d.,]+)/.exec(a.src)![1].split(",").map(Number); assert(Math.abs((box[2] - box[0]) * Math.cos(AT.lat * Math.PI / 180) - 420) < 1); assert(Math.abs((box[0] + box[2]) / 2 + 8218817.1) < 2 && Math.abs((box[1] + box[3]) / 2 - 4977208.7) < 2);
});
