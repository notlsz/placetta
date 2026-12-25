/* The visa answers the website's /visas page gives, signed out: every short-visit route in the library whose own
   sentence is current today (src/visas/index.ts visaRoutes, the same rule Odelia answers by), as one small file the
   page reads. Nothing here is typed by hand: a route that goes stale drops out at the next build.
   Beside the routes: `passports`, every country a traveller's passport can be from (the app's own list of countries,
   src/geo/allCountries.ts, so nobody's is missing), and on a place `advise`, the country's own rule when its law
   restricts who may advise on immigration for pay (the page then shows the government's page and prepares nothing).
   npm run site:visas writes site/data/visas.json; `--check` exits 1 when the committed file has a route the library no
   longer vouches for. */
import { build } from "esbuild";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const out = join(mkdtempSync(join(tmpdir(), "visa-site-")), "v.mjs");
await build({ stdin: { contents: `export { visaRoutes, visaCountryName, VISIT_COUNTRIES, adviserRule } from "./src/visas/index.ts"; export { TERRITORIES, VIA, US_FEDERAL } from "./src/visas/territories.ts"; export { VISA_PORTAL_OF, VISA_PORTAL_URL } from "./src/forms/visaPortals.ts"; export { allCountries } from "./src/geo/allCountries.ts"; export { ARRIVAL_CARDS } from "./src/visas/arrival.ts"; export { GOV_SAYS, PASSPORT_AS, PLACE_AS, PERMITS, ETA_PAGE, EEA, HELD_RULES, VISAS_HELD } from "./src/visas/need.ts"; export { visaMarks, NOT_SOLD, visaKind, visaPrice, VISA_PRICES, NGO_OFF } from "./src/visas/sell.ts"; export { EMBARGO } from "./src/geo/world.ts";`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
const { ARRIVAL_CARDS, GOV_SAYS, PASSPORT_AS, PLACE_AS, PERMITS, ETA_PAGE, EEA, HELD_RULES, VISAS_HELD, visaMarks, TERRITORIES, VIA, US_FEDERAL, visaRoutes, visaCountryName, VISIT_COUNTRIES, VISA_PORTAL_OF, VISA_PORTAL_URL, adviserRule, allCountries, NOT_SOLD, visaKind, visaPrice, VISA_PRICES, NGO_OFF, EMBARGO } = await import(pathToFileURL(out).href);
const today = new Date().toISOString().slice(0, 10);
const host = (u) => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return ""; } };
const nameOf = (code) => { const n = visaCountryName(code); return [n.en.replace(/^the /, ""), n.zh]; };
const places = [];
for (const code of VISIT_COUNTRIES) {
  const routes = visaRoutes({ to: code, today, purpose: "visit" }).map(({ route: r, seen, fee }) => ({
    id: r.id, name: [r.name.en, r.name.zh], who: [r.who.en, r.who.zh], stay: [r.employer.en, r.employer.zh], agency: [r.agency.en, r.agency.zh],
    url: r.proof.read || r.url, host: host(r.proof.read || r.url), quote: r.proof.quote, seen,
    ...(fee ? { fee: [fee.amount, fee.currency] } : {}), ...(r.only ? { only: r.only.nationals } : {}), ...(r.notFor ? { notFor: r.notFor } : {}), ...(VISA_PORTAL_OF[r.id] ? { online: 1, portal: VISA_PORTAL_URL[r.id].portal, ...(VISA_PORTAL_URL[r.id].business ? { business: 1 } : {}) } : {}),
  }));
  if (!routes.length) continue;
  // Jersey's and Guernsey's visas are the United Kingdom's, applied for on GOV.UK: its rule on paid advice goes with them
  const law = adviserRule(PLACE_AS[code] === "GB" ? "GB" : code, today), held = NOT_SOLD[code];
  const rule = law ? { text: law.text, url: law.url } : held ? { text: { en: held.en, zh: held.zh }, url: held.url } : null;
  // what Placetta prepares and charges for (src/visas/sell.ts); never where the law reserves paid advice
  // and its price, by the kind of visa (src/visas/sell.ts VISA_PRICES): [Standard, Express], in dollars
  // entry with nothing to apply for, and an authorization asked for even without a visa: the page and the checkout ask both
  for (const r of routes) { Object.assign(r, visaMarks(r, rule ? { advise: 1 } : undefined)); if (r.sell) r.price = [visaPrice(visaKind(r), "standard", code), visaPrice(visaKind(r), "express", code)]; }
  places.push({ code, name: nameOf(code), routes, ...(rule ? { advise: [rule.text.en, rule.text.zh, rule.url] } : {}) });
}
// a place entered only through another (src/visas/territories.ts VIA): that country's routes, at this place's price,
// with the official page that says whose rules apply
for (const [code, v] of Object.entries(VIA)) {
  const host = places.find((p) => p.code === v.code);
  if (!host || places.some((p) => p.code === code)) continue;
  places.push({ code, name: nameOf(code), via: [v.code, ...nameOf(v.code), v.url, v.quote, v.seen, v.by.en, v.by.zh],
    routes: host.routes.map((r) => ({ ...r, ...(r.sell ? { price: [visaPrice(visaKind(r), "standard", code), visaPrice(visaKind(r), "express", code)] } : {}) })),
    ...(host.advise ? { advise: host.advise } : {}) });
}
places.sort((a, b) => a.name[0].localeCompare(b.name[0]));
// every passport: the library writes Macau as MAC (and names it as the mainland's pages do), the country list as MO
const codes = new Set([...allCountries().map((c) => c.code), "US", ...places.map((p) => p.code)]);
if (codes.has("MAC")) codes.delete("MO");
const passports = [...codes].map((code) => [code, ...nameOf(code)]).sort((a, b) => a[1].localeCompare(b[1]));
// every other destination on earth: no route checked yet, so Odelia checks the government's own rule when it's ordered
const checked = new Set(places.map((p) => p.code));
const held = (code) => NOT_SOLD[code] ?? (US_FEDERAL.has(code) ? NOT_SOLD.US : null);
// and the territories no passport list has (Guam, Réunion, Greenland's neighbours, Antarctica): every ISO 3166 place
const more = [...passports, ...TERRITORIES.filter((t) => !codes.has(t.code)).map((t) => [t.code, t.en, t.zh])].filter(([code]) => !checked.has(code))
  .map(([code, en, zh]) => [code, en, zh, ...(held(code) ? [held(code).en, held(code).zh, held(code).url] : [])]).sort((a, b) => a[1].localeCompare(b[1]));
// a whole-country United States embargo, as the OFAC page read today says (src/geo/world.ts): no order from or to it
const blocked = Object.fromEntries(EMBARGO.countries.map((e) => [e.cc, [e.program.en, e.program.zh, e.url]]));
// which passport needs a visa where (src/visas/need.ts): what the page says before it offers anything
const N = JSON.parse(readFileSync("src/visas/need.json", "utf8"));
const need = { read: N.read, days: N.days, pass: N.pass, as: PASSPORT_AS, place: PLACE_AS, eta: ETA_PAGE, gov: Object.fromEntries(Object.entries(GOV_SAYS).map(([k, g]) => [k, [g.say.en, g.say.zh, g.url, g.c]])), eea: EEA, permit: Object.fromEntries(Object.entries(PERMITS).map(([k, v]) => [k, [v.en, v.zh]])),
  // the visas a traveler may already hold: what each is called and the places it is given for; and where one does in place of a visa,
  // by place: the visas it is said of, plain words, that government's sentence and page, the longest stay, the passports it is for, the ones it leaves out
  held: { v: Object.fromEntries(Object.entries(VISAS_HELD).map(([k, v]) => [k, [v.short.en, v.short.zh, v.name.en, v.name.zh, v.own]])),
    by: Object.fromEntries(Object.entries(HELD_RULES).map(([k, rs]) => [k, rs.map((h) => [h.by, h.say.en, h.say.zh, h.quote, h.url, h.days ?? 0, h.only ?? 0, h.not ?? 0])])) }, to: N.to };
const data = { check: VISA_PRICES.check.standard, ngo: NGO_OFF, countries: places.length, online: places.flatMap((p) => p.routes).filter((r) => r.online).length, sell: places.flatMap((p) => p.routes).filter((r) => r.sell).length, places, more, blocked, passports, need,
  // the free form every visitor fills in online before landing (src/visas/arrival.ts)
  cards: Object.fromEntries(Object.entries(ARRIVAL_CARDS).map(([k, c]) => [k, [c.say.en, c.say.zh, c.url, ...(c.except ? [c.except] : [])]])) };
const file = "site/data/visas.json", text = JSON.stringify(data) + "\n";
if (process.argv.includes("--check")) {
  const had = JSON.parse(readFileSync(file, "utf8")), now = new Set(places.flatMap((p) => p.routes.map((r) => r.id)));
  const gone = had.places.flatMap((p) => p.routes.map((r) => r.id)).filter((id) => !now.has(id));
  if (gone.length) { console.log(`site/data/visas.json names ${gone.length} route(s) the library no longer vouches for: ${gone.slice(0, 5).join(", ")}. Run npm run site:visas.`); process.exit(1); }
  // the embargo list moves when OFAC's does: an order is refused by the file the visa function was deployed with
  if (JSON.stringify(Object.keys(had.blocked ?? {}).sort()) !== JSON.stringify(Object.keys(blocked).sort())) { console.log(`site/data/visas.json blocks ${Object.keys(had.blocked ?? {}).join(", ") || "nothing"}; OFAC's list read today is ${Object.keys(blocked).join(", ")}. Run npm run site:visas.`); process.exit(1); }
  console.log(`site/data/visas.json: ${had.countries} countries, every route still current`);
} else {
  // the homepage's visa door (land23): the names alone, 1/20 of the file above, so the first screen asks for nothing big.
  // `pop`: the trips most of its visitors have to apply for (an American's, a Chinese passport's), sold here
  const sold = (c) => places.some((p) => p.code === c && p.routes.some((r) => r.sell)), pop = { en: ["VN", "CN", "IN", "BR", "EG", "KE"].filter(sold), zh: ["JP", "VN", "FR", "IT", "KR", "EG"].filter(sold) };
  const to = [...places.map((p) => [p.code, ...p.name]), ...more.map((m) => m.slice(0, 3))].sort((a, b) => a[1].localeCompare(b[1]));
  // `say`: a government's own sentence for the sheet beside that door (land24), where it says in one line, in English, what
  // a traveller needs; the rest of its page is on /visas. The document, the sentence, the site, the day read, the price here
  const say = {}; for (const c of ["VN", "EG", "KE", "KR", "TR"]) { const r = places.find((p) => p.code === c)?.routes.find((x) => x.sell && x.quote); if (r) say[c] = [r.name[0], r.name[1], r.quote, r.host, r.url, r.seen, Math.min(...r.price)]; }
  writeFileSync("site/data/places.json", JSON.stringify({ from: passports, to, pop, say }) + "\n");
  writeFileSync(file, text); console.log(`${file}: ${data.countries} countries, ${places.reduce((n, p) => n + p.routes.length, 0)} routes, ${data.online} applied for online, ${passports.length} passports, ${text.length} bytes`); }
