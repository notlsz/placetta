/* The world map's ground truth (src/geo/places.ts, src/geo/world.ts): an address finds its city, then its state, then
   its country, and never a city hiding inside another word; stores in one city share a marker; every world layer names
   its source and the day it was read; and the sample's stores and supply chain all land on the map. npm run test:map. */
import { BOX, COUNTRIES, cluster, locate } from "../src/geo/places";
import { CONFLICTS, EMBARGO } from "../src/geo/world";
import { SAMPLE } from "../src/model";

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

console.log("\n# World map: the sample");
ok((SAMPLE.stores ?? []).length > 0 && (SAMPLE.stores ?? []).every(s => locate(s.address)), "every sample store is on the map", (SAMPLE.stores ?? []).filter(s => !locate(s.address)).map(s => s.address));
ok((SAMPLE.trade ?? []).length > 0 && (SAMPLE.trade ?? []).every(t => locate(t.place) && (!t.to || locate(t.to))), "every sample supplier and shipment is on the map");
ok((SAMPLE.trade ?? []).every(t => /\(sample\)/.test(t.place)), "the sample's supply chain is marked as sample data");

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
