/* The world map's ground truth (src/geo/places.ts, src/geo/world.ts): an address finds its city, then its state, then
   its country, and never a city hiding inside another word; stores in one city share a marker; every world layer names
   its source and the day it was read; the two lists are read from their sources' pages and composed without adding
   anything; only what touches a business is its to see; and the sample's stores and supply chain all land on the map.
   npm run test:map. */
import { readdirSync, readFileSync } from "node:fs";
import { conflictsOn, next, programsOn, wars } from "./world-read.mjs";
import { compose } from "../src/geo/world";
import { NEAR_KM, countryOf, relevantWorld } from "../src/geo/relevant";
import placesFile from "../src/geo/worldPlaces.json";
import type { Store, TradeItem } from "../src/model";
import { BOX, COUNTRIES, cluster, locate } from "../src/geo/places";
import { CONFLICTS, EMBARGO } from "../src/geo/world";
import { SAMPLE } from "../src/model";
import { cityPhoto } from "../src/cityPhoto";

let fails = 0;
const ok = (c: unknown, m: string, d?: unknown) => { if (c) console.log("ok  ", m); else { console.error("FAIL", m, d === undefined ? "" : JSON.stringify(d)); fails++; } };

console.log("# World map: where an address is");
const at = (a: string) => { const p = locate(a); return p ? `${p.city ?? ""}|${p.cc}` : null; };
ok(at("100 N First St, San Jose, CA 95113") === "San Jose|US", "a street address finds its city", at("100 N First St, San Jose, CA 95113"));
ok(at("Main St, Flushing, NY (sample)") === "New York|US", "a neighbourhood finds its city (Flushing is New York)");
ok(at("深圳市南山区科苑南路") === "Shenzhen|CN" && at("香港中環") === "Hong Kong|HK" && at("澳門新馬路") === "Macau|MO", "Chinese addresses, simplified and traditional");
ok(at("12 Elm St, Boise, ID 83702") === "|US" && locate("12 Elm St, Boise, ID 83702")!.lat > 43, "an unknown city falls back to its state's centre");
ok(at("Somewhere in Japan") === "|JP", "only a country: the country's centre");
ok(at("Climate Lab, Yorkshire") === null && at("") === null && at(undefined as never) === null, "a city's name inside another word isn't a match; nothing in, nothing out", at("Climate Lab, Yorkshire"));
ok(at("New York, NY") === "New York|US" && at("York Rd, London") === "London|GB", "the longest name wins");
const two = cluster([{ id: 1, at: locate("Flushing, NY")! }, { id: 2, at: locate("Brooklyn, NY")! }, { id: 3, at: locate("San Jose, CA")! }]);
ok(two.length === 2 && two.find(g => g.items.length === 2), "stores in one city share a marker, with a count");
ok(Object.keys(BOX).every(cc => COUNTRIES[cc]) && Object.values(COUNTRIES).every(c => /^\d{3}$/.test(c.num) && c.name.en && c.name.zh), "every country has its numeric id and both names");

console.log("\n# World map: every layer says where it comes from");
for (const [name, l] of [["embargoes", EMBARGO], ["wars", CONFLICTS]] as const)
  ok(/^https:\/\//.test(l.url) && l.source.length > 5 && /^\d{4}-\d{2}-\d{2}$/.test(l.read), `${name}: a source, its address and the day it was read`);
ok(EMBARGO.countries.every(c => COUNTRIES[c.cc] && c.program.en && c.program.zh), "each embargo names its country and programme");
ok(CONFLICTS.items.every(c => c.name.en && c.name.zh && c.type.en && c.status.en && Math.abs(c.lat) <= 90 && Math.abs(c.lng) <= 180) && new Set(CONFLICTS.items.map(c => c.id)).size === CONFLICTS.items.length, "each war has the tracker's name, type and status, and a place");
const text = JSON.stringify([EMBARGO, CONFLICTS]);
ok(!/[·•—]/.test(text), "no dot separators or em dashes in what the map says");

console.log("\n# World map: the lists are read, not kept by hand");
// the three pages as their sources served them on 2026-12-12, cut down to the markup the parsers read
const fx = (f: string) => readFileSync("scripts/fixtures/world/" + f, "utf8");
const programs = programsOn(fx("ofac.html")), civil = conflictsOn(fx("tracker-civil.html")), inter = conflictsOn(fx("tracker-interstate.html")), listed = wars(civil, inter);
ok(programs.length === 36 && programs.every(p => /^https:\/\/ofac\.treasury\.gov\//.test(p.url) && /^\d{4}-\d{2}-\d{2}$/.test(p.updated)), "OFAC's page: every program with its address and the day it was last updated", programs.length);
ok(["Cuba Sanctions", "Iran Sanctions", "North Korea Sanctions"].every(n => programs.some(p => p.name === n)), "the three whole-country programs are on it by the names the map keeps");
ok(civil.length === 4 && inter.length === 5 && listed.length === 9 && new Set(listed.map(c => c.name)).size === 9, "the tracker's two war pages: four civil wars and five interstate wars, nine in all", [civil.length, inter.length]);
ok(listed.find(c => c.name === "Conflict in Ethiopia")?.status === "Worsening" && listed.find(c => c.name === "Conflict in Yemen and the Red Sea")?.types.join() === "Civil War,Terrorism", "each with the tracker's own types and status, word for word");
// after 2026-12-18 OFAC's page came minified (href=/..., no hreflang, <time class=datetime datetime=...>) and the reader,
// written against the quoted form, saw no row until 2026-12-23: the same table is read in either form
const small = programsOn(fx("ofac-minified.html"));
ok(small.length === 36 && small.every(p => /^https:\/\/ofac\.treasury\.gov\/sanctions-programs-and-country-information\/[a-z0-9-]+$/.test(p.url) && /^\d{4}-\d{2}-\d{2}$/.test(p.updated)), "OFAC's page as served minified on 2026-12-23: the same 36 programs, each address whole and each day read", small.length);
ok(small.map(p => p.name + p.url).join() === programs.map(p => p.name + p.url).join() && small.find(p => p.name === "Cuba Sanctions")?.updated === "2026-12-18", "the same names and addresses in the same order as the quoted page, with the days this page gives");
const requote = (h: string) => h.replace(/ (href|class|datetime|headers)=([^\s"'>]+)/g, ' $1="$2"');
ok(JSON.stringify(programsOn(requote(fx("ofac-minified.html")))) === JSON.stringify(small), "and with its quotes put back it reads the same: the reading does not depend on how the tags are written");
const throws = (f: () => unknown) => { try { f(); return false; } catch { return true; } };
ok(throws(() => programsOn("<html>Access denied</html>")) && throws(() => conflictsOn("<html>Just a moment</html>")), "a page that isn't the page is an error, never an empty world");
ok(throws(() => conflictsOn(fx("tracker-civil.html").replace(">Worsening<", ">Frozen<"))) && throws(() => conflictsOn(fx("tracker-civil.html").replace(/>Type<\/dt>/, ">Kind</dt>"))), "a status the map doesn't know, or an entry with no type, stops the reading");
const reading = { embargo: { read: "2026-12-12", programs }, conflicts: { read: "2026-12-12", listed } };
ok(next(reading, { programs, listed }, "2026-12-12") === null, "the same reading on the same day writes nothing");
ok(next(reading, { programs, listed }, "2026-12-13")?.conflicts.read === "2026-12-13", "the same reading a day later re-dates the file, so the date on the map is true");
ok(next(reading, { programs, listed: listed.slice(1) }, "2026-12-12")?.conflicts.listed.length === 8 && next(null, { programs, listed }, "2026-12-12") !== null, "a changed reading is written the same day");
const places = placesFile as Parameters<typeof compose>[1];
const made = compose(reading, places);
ok(made.items.length === 9 && made.pending.length === 0 && made.countries.length === 3, "every war the tracker lists has a place, and every embargo its program", made.pending);
ok(made.items.every(c => /^https:\/\/www\.cfr\.org\/global-conflict-tracker\/conflict\//.test(c.url)) && made.countries.every(e => /^\d{4}-\d{2}-\d{2}$/.test(e.updated)), "each war links to its own page on the tracker; each embargo carries OFAC's last-updated day");
const dropped = compose({ ...reading, conflicts: { read: "2026-12-12", listed: listed.filter(c => c.name !== "War in Ukraine") } }, places);
ok(dropped.items.length === 8 && !dropped.items.some(c => c.id === "ukraine"), "a war the tracker drops stops being drawn with that reading");
const added = compose({ ...reading, conflicts: { read: "2026-12-12", listed: [...listed, { name: "A War Nobody Placed", url: "https://www.cfr.org/global-conflict-tracker/conflict/x", types: ["Civil War"], status: "Worsening" }] } }, places);
ok(added.items.length === 9 && added.pending.join() === "A War Nobody Placed", "a war the tracker adds is reported as pending, and not drawn until it has a place");
ok(compose({ ...reading, embargo: { read: "2026-12-12", programs: programs.filter(p => p.name !== "Cuba Sanctions") } }, places).countries.map(c => c.cc).join() === "IR,KP", "an embargo whose program leaves OFAC's page stops being drawn");
ok(CONFLICTS.items.length >= 5 && CONFLICTS.pending.length === 0 && EMBARGO.countries.length === 3, "the reading in the repo: wars placed, none pending, three embargoes", CONFLICTS.pending);

console.log("\n# World map: only what touches the business");
const B = (en: string, zh = en) => ({ en, zh });
const shop = (address: string): Store => ({ ...(SAMPLE.stores ?? [])[0], id: "x", name: B("Test shop", "测试店"), address });
const sup = (place: string): TradeItem => ({ id: "s", kind: "supplier", name: B("Test supplier", "测试供应商"), place });
const ship = (place: string, to: string): TradeItem => ({ id: "h", kind: "shipment", name: B("Test load", "测试货物"), place, to });
const touch = (stores: Store[], trade: TradeItem[]) => { const t = relevantWorld(stores, trade, made.items, made.countries); return { wars: t.conflicts.map(x => x.of.id).sort().join(), emb: t.embargoes.map(x => x.of.cc).sort().join(), why: [...t.conflicts, ...t.embargoes].map(x => x.why) }; };
const sample = touch(SAMPLE.stores ?? [], SAMPLE.trade ?? []);
ok(sample.wars === "" && sample.emb === "", "the sample (shops in California and New York, suppliers in China and Taiwan, loads across the Pacific): nothing", sample);
ok(touch([shop("100 N First St, San Jose, CA 95113")], []).wars === "", "a shop in California alone: nothing");
ok(touch([], [sup("Kyiv, Ukraine")]).wars === "ukraine", "a supplier in Ukraine: the war in Ukraine, and only it", touch([], [sup("Kyiv, Ukraine")]));
ok(touch([], [sup("Tehran, Iran")]).wars === "iran" && touch([], [sup("Tehran, Iran")]).emb === "IR", "a supplier in Iran: the war and the embargo", touch([], [sup("Tehran, Iran")]));
ok(touch([], [sup("Lahore, Pakistan")]).wars === "afpak,inpak" && touch([], [sup("Mumbai, India")]).wars === "inpak", "a supplier in Pakistan: both wars the tracker names Pakistan in; one in India: the one with India", touch([], [sup("Lahore, Pakistan")]));
// near: a war 300 km from a city the map knows touches it, with the distance; the same war by a place known only to its country doesn't
const nearby = { ...made.items[0], id: "near", ccs: [], lat: 27.9, lng: 55.27 };
const byCity = relevantWorld([], [sup("Dubai, UAE")], [nearby], []), byCountry = relevantWorld([], [sup("Jeddah, Saudi Arabia")], [{ ...nearby, lat: 24, lng: 45 }], []);
ok(byCity.conflicts.length === 1 && /about 300 km away/.test(byCity.conflicts[0].why.en) && NEAR_KM === 600, "a war within 600 km of a city the map knows: shown, with the distance", byCity.conflicts[0]?.why);
ok(byCountry.conflicts.length === 0, "a place known only to its country has no distance, so none is claimed");
ok(touch([], [ship("Shenzhen, China", "Rotterdam, Netherlands")]).wars === "yemen" && /Red Sea/.test(touch([], [ship("Shenzhen, China", "Rotterdam, Netherlands")]).why[0].en), "a load from Shenzhen to Rotterdam: the Red Sea, by its usual route", touch([], [ship("Shenzhen, China", "Rotterdam, Netherlands")]));
ok(touch([], [ship("Xiamen, China", "Port of Oakland, CA")]).wars === "" && touch([], [ship("Hamburg, Germany", "New York, NY")]).wars === "", "a load across the Pacific or the Atlantic: not the Red Sea");
ok(touch([], [sup("Havana, Cuba")]).emb === "CU" && touch([], [sup("Seoul, South Korea")]).emb === "", "a supplier in Cuba: the embargo; one in South Korea: none");
ok(countryOf("Kyiv, Ukraine") === "UA" && countryOf("Fuzhou, China (sample)") === "CN" && countryOf("100 N First St, San Jose, CA 95113") === "US" && countryOf("") === null && countryOf(undefined) === null, "a written place names its country, or nothing", [countryOf("Kyiv, Ukraine"), countryOf("Fuzhou, China (sample)")]);
const everyWhy = [sup("Kyiv, Ukraine"), sup("Tehran, Iran"), sup("Lahore, Pakistan"), sup("Havana, Cuba"), ship("Shenzhen, China", "Rotterdam, Netherlands")].flatMap(t => touch([], [t]).why);
ok(everyWhy.length >= 6 && everyWhy.every(w => w.en.length > 12 && /[一-鿿]/.test(w.zh) && !/[·•—]/.test(w.en + w.zh) && !/undefined|null/.test(w.en + w.zh)), "every reason is a whole sentence in both languages", everyWhy);

console.log("\n# World map: the sample");
ok((SAMPLE.stores ?? []).length > 0 && (SAMPLE.stores ?? []).every(s => locate(s.address)), "every sample store is on the map", (SAMPLE.stores ?? []).filter(s => !locate(s.address)).map(s => s.address));
ok((SAMPLE.trade ?? []).length > 0 && (SAMPLE.trade ?? []).every(t => locate(t.place) && (!t.to || locate(t.to))), "every sample supplier and shipment is on the map");
ok((SAMPLE.trade ?? []).every(t => /\(sample\)/.test(t.place)), "the sample's supply chain is marked as sample data");

console.log("\n# World map: every state, every province, every city (Dec 19)");
{
  const cities = (JSON.parse(readFileSync("public/data/map-cities-v1.json", "utf8")) as { zones: string[]; cities: [string, string, string, number, number, number, number][] });
  const states = new Set(cities.cities.filter(c => c[1] === "US").map(c => c[2]));
  ok(states.size >= 51 && "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ").every(st => states.has(st)), "the map's cities hold a city in all 50 states and DC", [...states].length);
  ok(cities.cities.every(c => c[6] >= 0 && c[6] < cities.zones.length) && cities.zones.includes("Asia/Shanghai"), "every city has its time zone");
  const us = JSON.parse(readFileSync("public/data/admin1/US.json", "utf8")) as { regions: { code: string; rings: number[][][] }[] };
  const cn = JSON.parse(readFileSync("public/data/admin1/CN.json", "utf8")) as { regions: { en: string; zh: string; rings: number[][][] }[] };
  ok(new Set(us.regions.map(r => r.code)).size === 51 && us.regions.some(r => r.code === "US-TX") && us.regions.some(r => r.code === "US-DC"), "the US outlines: 50 states and DC", us.regions.length);
  ok(cn.regions.some(r => r.en === "Sichuan" && /四川/.test(r.zh)) && cn.regions.length >= 30, "China's provinces, named in both languages", cn.regions.length);
  // every country is where the map looks for it: its own file when the map says so, its first letter's when it doesn't
  { const own = /OWN_REGIONS = "([A-Z ]+)"/.exec(readFileSync("src/WorldMap.tsx", "utf8"))![1].split(" "), at = (f: string) => JSON.parse(readFileSync(`public/data/admin1/${f}`, "utf8")) as { regions?: unknown[]; countries?: Record<string, unknown[]> };
    const files = readdirSync("public/data/admin1"), big = files.filter(f => /^[A-Z]{2}\.json$/.test(f)).map(f => f.slice(0, 2)), small = files.filter(f => /^[a-z]\.json$/.test(f)).flatMap(f => Object.entries(at(f).countries ?? {}).map(([cc, r]) => [cc, f[0], r.length] as const));
    ok(big.join() === own.join() && big.every(cc => at(`${cc}.json`).regions!.length) && small.every(([cc, k, n]) => cc[0].toLowerCase() === k && (n || cc === "UM" || cc === "VA") && !own.includes(cc)) && big.length + small.length === 240 && files.length === big.length + new Set(small.map(x => x[1])).size, "240 countries' outlines, each in the file the map asks for", [big.length, small.length, files.length]); }
  // d3-geo reads an outer ring clockwise; a ring wound the other way fills the whole world instead of the state
  const cw = (r: number[][]) => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a <= 0; };
  ok([...us.regions, ...cn.regions].every(r => r.rings.every(cw)), "every outline is wound the way d3-geo draws it");
  const vercel = readFileSync("vercel.json", "utf8"), appCsp = /"source": "\/app\/\(\.\*\)"[\s\S]*?"Content-Security-Policy",\s*"value": "([^"]+)"/.exec(vercel)?.[1] ?? "";
  ok(/img-src[^;]*https:\/\/thumb\.wikimedia\.org/.test(appCsp) && /connect-src[^;]*https:\/\/en\.wikipedia\.org/.test(appCsp), "the app may ask Wikipedia for a city's photo and show it", appCsp.slice(0, 120));
}

console.log("\n# World map: a city's photo, from Wikipedia's answers as given (src/cityPhoto.ts)");
{
  // Wikipedia's own answers, as read on 2026-12-19: a search (with a decoy, the university, ranked lower), then the file
  const search = (title: string, file: string) => ({ query: { pages: [{ title: "Sichuan University", index: 3, pageimage: "Gate_of_scu.jpg" }, { title, index: 1, pageimage: file, fullurl: `https://en.wikipedia.org/wiki/${title}` }] } });
  const info = (o: { license?: string; repo?: string; mime?: string; cats?: string } = {}) => ({ query: { pages: [{ imagerepository: o.repo ?? "shared", imageinfo: [{
    thumburl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Austin.jpg/960px-Austin.jpg", thumbwidth: 960, thumbheight: 640, mime: o.mime ?? "image/jpeg",
    responsiveUrls: { "1.5": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Austin.jpg/1440px-Austin.jpg", "2": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Austin.jpg/1920px-Austin.jpg" },
    descriptionurl: "https://commons.wikimedia.org/wiki/File:Austin.jpg",
    extmetadata: { Artist: { value: "<a href=\"//commons.wikimedia.org/wiki/User:Someone\">Someone</a>" }, LicenseShortName: { value: o.license ?? "CC0" }, LicenseUrl: { value: "https://creativecommons.org/licenses/by-sa/4.0" }, Categories: { value: o.cats ?? "Skylines of Austin, Texas|Lady Bird Lake" } },
  }] }] } });
  const run = async (city: string, s: unknown, i: unknown) => {
    const real = globalThis.fetch;
    globalThis.fetch = (async (u: string) => ({ ok: true, json: async () => (/generator=search/.test(String(u)) ? s : i) })) as never;
    try { return await cityPhoto(city, "Testland"); } finally { globalThis.fetch = real; }
  };
  const good = await run("Austin", search("Austin, Texas", "Austin.jpg"), info());
  ok(!!good && good.src.startsWith("https://thumb.wikimedia.org/") && /1\.5x/.test(good.srcSet) && /2x$/.test(good.srcSet), "a photo: Wikimedia's standard width, with sharper ones for high-density screens", good);
  ok(good?.license === "CC0" && !!(await run("Boise", search("Boise, Idaho", "Boise.jpg"), info({ license: "Public domain" }))), "a CC0 or public-domain photo is shown: neither asks for a credit, and the card shows none", good);
  ok(await run("Houston", search("Houston", "Houston.jpg"), info({ license: "CC BY-SA 4.0" })) === null && await run("Dallas", search("Dallas", "Dallas.jpg"), info({ license: "CC BY 2.0" })) === null, "a photo whose license asks for its author's name (CC BY, CC BY-SA) isn't shown, since the card carries no credit");
  ok(await run("Chengdu", search("Sichuan University", "Gate_of_scu.jpg"), info()) === null, "an article about something else (the university) brings no photo");
  ok(await run("Lagos", search("Lagos", "Lagos.jpg"), info({ license: "Fair use" })) === null, "a file that isn't freely licensed brings no photo");
  ok(await run("Reykjavik", search("Reykjavík", "Reykjavik.jpg"), info({ repo: "local" })) === null, "a file kept only on English Wikipedia (not Commons) brings no photo");
  ok(await run("Lyon", search("Lyon", "Lyon.svg"), info()) === null && await run("Nice", search("Nice", "Nice.jpg"), info({ cats: "Maps of Nice|Locator maps" })) === null, "a drawing or a map isn't a photo of the city");
  ok((await run("Accra", search("Accra", "Accra.jpg"), info()))?.page === "https://en.wikipedia.org/wiki/Accra", "the article's own page, for whoever wants to read on");
}

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
