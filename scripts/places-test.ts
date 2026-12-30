/* Addresses from every continent, in the ways people write them, read by the place reader every part of the product goes
   through (worldPlaces, src/forms/world.ts) with the open places database loaded (src/geo/gazetteer.ts). Every place bug
   of 2026-12-09 is a row here, and so are the US places that share a name or a code with a place abroad, so a fix for
   one side can't break the other.
   npm run test:places            (PLACETTA_NO_PLACES_DB=1 to see what the lists alone read) */
import { CITIES, placeGuess, placeTypos, worldPlaces } from "../src/forms/world";
import { readFileSync } from "node:fs";
import { codeAbroad, countyStates, gazetteerLoaded, isSubdivision, loadGazetteer, nameKeys, placeKey, placesNamed, regionsNamed } from "../src/geo/gazetteer";
import { warmSlips } from "../src/geo/typos";
import { stateOf } from "../src/plan/preview";
import { countryOf } from "../src/visas/index";
import { placeOfAddress } from "../src/forms/addressCheck";
import { readStart, readPart } from "../src/plan/line";
import { placesOf } from "../src/forms/registry";
import { hoodSaid } from "../src/geo/hoods";

/** [place, country (ISO 3166-1, "US" for the United States), what else must hold] */
type Want = { state?: string; city?: string; notCity?: string; noState?: boolean };
const ROWS: [string, string, Want?][] = [
  // 2026-12-09: a province or state between the city and the country's code, and big cities abroad before a code
  ["Toronto, ON, CA", "CA", { city: "Toronto" }], ["Montréal, QC, CA", "CA"], ["Kingston, ON, CA", "CA"], ["Halifax, NS, CA", "CA"], ["Calgary, AB, CA", "CA"],
  ["Toronto, Ontario, CA", "CA"], ["Berlin, BE, DE", "DE", { city: "Berlin" }], ["Mumbai, IN", "IN"], ["Mumbai, MH, IN", "IN"], ["Bengaluru, KA, IN", "IN"],
  // the database's cities, with only the country's code after them (none of these is on a list typed by hand)
  ["Nagpur, IN", "IN"], ["Jaipur, RJ, IN", "IN"], ["Hyderabad, TS, IN", "IN"], ["Lucknow, UP, IN", "IN"], ["Panaji, GA, IN", "IN"],
  ["Saskatoon, SK, CA", "CA"], ["Kitchener, ON, CA", "CA"], ["Regina, SK, CA", "CA"], ["Stuttgart, BW, DE", "DE"], ["Munich, BY, DE", "DE"], ["Cologne, NW, DE", "DE"],
  ["Haifa, IL", "IL"], ["Casablanca, MA", "MA"], ["Fes, MA", "MA"], ["Bandung, ID", "ID"], ["Medellín, CO", "CO"], ["Cali, CO", "CO"], ["Rosario, AR", "AR"],
  ["Chisinau, MD", "MD"], ["Vientiane, LA", "LA"],
  // ... and the US places with those codes stay in their states
  ["Indianapolis, IN", "US", { state: "IN" }], ["Gary, IN", "US", { state: "IN" }], ["Dover, DE", "US", { state: "DE" }], ["Wilmington, DE 19801", "US", { state: "DE" }],
  ["Springfield, IL", "US", { state: "IL" }], ["Boston, MA", "US", { state: "MA" }], ["Worcester, MA", "US", { state: "MA" }], ["Boise, ID", "US", { state: "ID" }],
  ["Denver, CO", "US", { state: "CO" }], ["Little Rock, AR", "US", { state: "AR" }], ["Baltimore, MD", "US", { state: "MD" }], ["Shreveport, LA", "US", { state: "LA" }],
  ["San Jose, CA", "US", { city: "San Jose" }], ["Fresno, CA 93721", "US"], ["Mission District, SF, CA", "US", { city: "San Francisco" }], ["Hollywood, LA, CA", "US"],
  ["Ontario, CA", "US"], ["Kingston, NY", "US", { state: "NY" }], ["Toronto, OH", "US", { state: "OH" }], ["Berlin, CT", "US", { state: "CT" }], ["Delhi, NY", "US", { state: "NY" }],
  ["Hamburg, NY", "US", { state: "NY" }], ["Cairo, IL", "US", { state: "IL" }], ["Lebanon, PA", "US", { state: "PA" }], ["Athens, GA", "US", { state: "GA" }],
  ["Columbia, MD", "US", { state: "MD" }], ["Panama City, FL", "US", { state: "FL" }], ["Peru, IN", "US", { state: "IN" }], ["Mexico, MO", "US", { state: "MO" }],
  // the town and its state with no comma between (2026-12-09: "Shreveport LA" named no state)
  ["Shreveport LA", "US", { state: "LA" }], ["Metairie LA", "US", { state: "LA" }], ["Baton Rouge LA 70801", "US", { state: "LA" }], ["Bakery in Lafayette LA", "US", { state: "LA" }],
  ["Bakery in Columbus GA", "US", { state: "GA" }], ["Boise ID", "US", { state: "ID" }], ["Bakery in Plano TX", "US", { state: "TX" }],
  // a city abroad alone, or with its own division (2026-12-09: "Busan", "New Delhi" and 新北市 read as US addresses)
  ["Busan", "KR"], ["New Delhi", "IN"], ["新北市", "TW"], ["Ulsan", "KR"], ["Nagpur", "IN"], ["Surat", "IN"], ["Changsha", "CN"], ["Hefei", "CN"], ["Saskatoon, Saskatchewan", "CA"], ["Riga", "LV"], ["Malmo", "SE"],
  // a smaller place abroad named alone (until 2026-12-27 each was planned as the United States), as written there too
  ["Rimini", "IT"], ["a guesthouse in Rimini", "IT"], ["Innsbruck", "AT"], ["Florianópolis", "BR"], ["Oaxaca", "MX"], ["Kumamoto", "JP"], ["Kanazawa", "JP"], ["Hoi An", "VN"], ["Cork", "IE"], ["Tromsø", "NO"], ["Bordeaux", "FR"], ["Ubud", "ID"],
  ["Cairns", "AU"], ["Rotorua", "NZ"], ["Stellenbosch", "ZA"], ["Safed", "IL"], ["Nice", "FR"], ["Brisbane", "AU"], ["Cádiz", "ES"], ["Byron Bay", "AU"], ["Zermatt", "CH"], ["Ghent", "BE"], ["Galway", "IE"], ["Quebec City", "CA"], ["Mykonos", "GR"],
  ["Queenstown", "NZ"], ["Provence", "FR"], ["Tulum", "MX"], ["Hakone", "JP"], ["Boracay", "PH"],
  // and a US town of that name, said with its state or no smaller than the other, stays American
  ["Cadiz, KY", "US"], ["Riga, NY", "US"], ["Nice, CA", "US"], ["Brisbane, CA", "US"], ["Ghent, NY", "US"], ["Galway, NY", "US"], ["Cadiz", "US"], ["Bath", "US"], ["Cornwall", "US"], ["Orange", "US"], ["Reading", "US"],
  ["Ibadan", "NG"], ["Arequipa, Peru", "PE"], ["Ecatepec de Morelos", "MX"], ["Chittagong", "BD"], ["Hai Phong", "VN"], ["Kumamoto, Kumamoto", "JP"], ["Sendai", "JP"],
  ["Bakery in Ulsan", "KR"], ["Tea shop in Hefei", "CN"], ["Restaurant in Nagpur", "IN"],
  ["Pune, Maharashtra", "IN"], ["Chennai, Tamil Nadu", "IN"], ["Shenzhen, Guangdong", "CN"], ["Wuhan, Hubei", "CN"], ["Kingston, Ontario", "CA"], ["Kitchener, Ontario", "CA"],
  ["Guadalajara, Jalisco", "MX"], ["Monterrey, Nuevo León", "MX"], ["Córdoba, Córdoba, Argentina", "AR"], ["Ulsan, South Korea", "KR"],
  // ... and the US places that share a name with a city abroad, alone or with their state, stay in the US
  ["Moscow, ID", "US", { state: "ID" }], ["Lima, OH", "US", { state: "OH" }], ["Paris, TX", "US", { state: "TX" }], ["Dublin, OH", "US", { state: "OH" }],
  ["Florence, AL", "US", { state: "AL" }], ["Rome, GA", "US", { state: "GA" }], ["Birmingham, AL", "US", { state: "AL" }], ["Manchester, NH", "US", { state: "NH" }],
  ["Vienna, VA", "US", { state: "VA" }], ["Naples, FL", "US", { state: "FL" }], ["Jamaica, NY", "US", { state: "NY" }], ["Georgia", "US"], ["Durango, CO", "US", { state: "CO" }],
  // 2026-12-09: a place inside a business's name, and a district of London that is a US city too
  ["Hanoi Pho in Westminster", "US"], ["Hanoi Pho, Westminster, CA", "US", { state: "CA" }], ["Pho shop in Westminster, CO", "US", { state: "CO" }], ["Westminster, London", "GB"],
  ["China Garden, Los Angeles", "US", { notCity: "China" }], ["Chicago pizza shop in Houston", "US", { notCity: "Chicago" }], ["Busan BBQ in Houston, TX", "US", { state: "TX", notCity: "Busan" }],
  // 2026-12-09 23:40 (bug hunt): US towns named for a country, and a place in Korean
  ["Holland, MI 49423", "US", { state: "MI" }], ["Lebanon, PA 17042", "US", { state: "PA" }], ["Mexico, MO", "US", { state: "MO" }], ["Panama City, FL", "US", { state: "FL" }],
  ["Jamaica, New York 11432", "US", { state: "NY" }], ["서울", "KR"], ["서울특별시 강남구", "KR"], ["부산", "KR"],
  ["Shanghai noodle shop in Dayton, OH", "US", { state: "OH" }],
  // 2026-12-09: a town whose name holds a bigger city's, and a store read by its street
  ["South San Francisco, CA", "US", { notCity: "San Francisco" }], ["Miami Beach, FL", "US", { notCity: "Miami" }], ["North Las Vegas, NV", "US", { notCity: "Las Vegas" }],
  ["2140 Dallas Pkwy, Plano, TX", "US", { state: "TX", notCity: "Dallas" }], ["100 E Colorado Blvd, Pasadena, CA", "US", { state: "CA" }],
  // the same places written the way people abroad write them
  ["Toronto, ON M5V 2T6, Canada", "CA"], ["Vancouver, BC V6B 1A1", "CA"], ["Montréal (Québec) H2X 1Y4", "CA"], ["10115 Berlin, Deutschland", "DE"], ["75001 Paris, France", "FR"],
  ["Calle Mayor 1, 28013 Madrid, España", "ES"], ["Shibuya, Tokyo, Japan", "JP"], ["大阪", "JP"], ["釜山", "KR"], ["深圳", "CN"], ["香港", "HK"], ["台北市", "TW"],
  ["São Paulo, SP, Brasil", "BR"], ["Ciudad de México", "MX"], ["Lagos, Nigeria", "NG"], ["Nairobi", "KE"], ["Sydney NSW 2000, Australia", "AU"], ["Auckland, New Zealand", "NZ"],
  // a US store whose street or name names a country or a city abroad stays in the US (bug hunt 20261210-0040)
  ["1660 India St, San Diego, CA 92101", "US", { state: "CA" }], ["Hong Kong Supermarket, 6400 Bellaire Blvd, Houston, TX 77036", "US", { state: "TX" }],
  ["Singapore Ave, Cleveland, OH", "US", { state: "OH" }], ["Macau Street, Los Angeles, CA", "US", { state: "CA" }], ["Macau Street, Los Angeles, CA 90012", "US", { state: "CA" }],
];

const bad: string[] = [];
const say = (p: ReturnType<typeof worldPlaces>) => `${p.country?.code ?? "US"}${p.city ? " " + p.city.en : ""}${p.codes.length ? " [" + p.codes.join(" ") + "]" : ""}`;
for (const [place, cc, want = {}] of ROWS) {
  const p = worldPlaces(place), got = p.country?.code === "MAC" ? "MO" : p.country?.code ?? "US";
  const wrong = got !== cc || (want.city && p.city?.en !== want.city) || (want.notCity && p.city?.en === want.notCity) || (want.state && !p.codes.includes(want.state) && p.state !== want.state);
  if (wrong) bad.push(`${place}: ${say(p)}; want ${cc}${want.state ? " " + want.state : ""}${want.city ? " " + want.city : ""}${want.notCity ? " not " + want.notCity : ""}`);
}
// the reader of a code at the end, alone: each side's reasons
const CODES: [string, string | undefined][] = [["Toronto, ON, CA", "CA"], ["San Jose, CA", undefined], ["Dover, DE", undefined], ["Berlin, BE, DE", "DE"], ["Panaji, GA, IN", "IN"], ["Athens, GA", undefined], ["Mission District, SF, CA", undefined]];
for (const [t, want] of CODES) { const got = codeAbroad(t.toLowerCase().split(",")); if (got !== want) bad.push(`codeAbroad(${t}): ${got ?? "US"}, want ${want ?? "US"}`); }
// the other readers go by the same one: the plan's state, the visa routes' country, a form's address check
const OTHERS: [string, string | undefined, string | undefined, string][] = [
  // [place, stateOf, countryOf, placeOfAddress]
  ["Toronto, ON, CA", undefined, "CA", "abroad"], ["Fes, MA", undefined, "MA", "abroad"], ["Vientiane, LA", undefined, "LA", "abroad"],
  ["Shreveport LA", "LA", "US", "US"], ["San Jose, CA", "CA", "US", "US"], ["Holland, MI 49423", "MI", "US", "US"], ["Lebanon, PA 17042", "PA", "US", "US"],
  ["Mexico, MO", "MO", "US", "US"], ["Jamaica, New York 11432", "NY", "US", "US"], ["서울", undefined, "KR", "abroad"],
  ["1660 India St, San Diego, CA 92101", "CA", "US", "US"], ["Hong Kong Supermarket, 6400 Bellaire Blvd, Houston, TX 77036", "TX", "US", "US"],
  ["Singapore Ave, Cleveland, OH", "OH", "US", "US"], ["Macau Street, Los Angeles, CA", "CA", "US", "US"], ["Macau, MO", undefined, "MAC", "abroad"], ["Panama, PA", undefined, "PA", "abroad"], ["Malta, MT", undefined, "MT", "abroad"],
];
for (const [t, st, cc, addr] of OTHERS) {
  const a = stateOf(t), b = countryOf(t), c = placeOfAddress(t).country;
  if (a !== st || b !== cc || (addr !== "US" && c !== addr) || (addr === "US" && c === "abroad")) bad.push(`readers(${t}): state ${a ?? "-"}, country ${b ?? "-"}, address ${c}; want ${st ?? "-"}, ${cc ?? "-"}, ${addr}`);
}
if (process.env.PLACETTA_NO_PLACES_DB !== "1") {
  if (!gazetteerLoaded()) bad.push("the places database didn't load (public/data/places-v2.json)");
  else if (!placesNamed("Ulsan").some(x => x.country === "KR")) bad.push("the places database has no Ulsan");
  // 2026-12-14: a slip of the finger is read as the place meant, as a phone's keyboard reads a key beside the one meant
  // (src/geo/typos.ts); a part that names something, a street, a number or a town before its state's code is left alone
  const SLIPS: [string, string][] = [
    ["Toronot, ON", "Toronto, ON"], ["Torronto, Canada", "Toronto, Canada"], ["San Fransisco, CA", "San Francisco, CA"], ["Flushng, NY", "Flushing, NY"],
    ["Brooklin, NY", "Brooklyn, NY"], ["Berlin, Germnay", "Berlin, Germany"], ["Mumbia, India", "Mumbai, India"], ["San Jose, Califronia", "San Jose, California"],
    ["Milk tea shop in Torontp", "Milk tea shop in Toronto"], ["Seattel, WA", "Seattle, WA"], ["Hosuton, TX", "Houston, TX"], ["Shenzen, China", "Shenzhen, China"],
    ["Alhambra, CA", "Alhambra, CA"], ["China Garden, Los Angeles", "China Garden, Los Angeles"], ["Room 1203, Tower B, 88 Harbour Road", "Room 1203, Tower B, 88 Harbour Road"],
    ["Bakery in Columbus GA", "Bakery in Columbus GA"], ["Hanoi Pho in Westminster", "Hanoi Pho in Westminster"], ["Frankfurt", "Frankfurt"], ["North Vancouver", "North Vancouver"], ["iraklion", "iraklion"], ["Beverly Grove, LA", "Beverly Grove, LA"], ["Fairfax L.A.", "Fairfax L.A."], ["Mission District, SF, CA", "Mission District, SF, CA"],
    ["38 Main St, Flushing, NY 11354", "38 Main St, Flushing, NY 11354"], ["上海市", "上海市"],
    // a neighbourhood the database doesn't hold, before the city, state or country it is in, is read again only as a name
    // there (2026-12-14: Tribeca as Trinec in Czechia, Gangnam as Gannan in China)
    ["Tribeca, NY", "Tribeca, NY"], ["Nolita, NY", "Nolita, NY"], ["Gangnam, Seoul", "Gangnam, Seoul"], ["Gastown, Vancouver, BC", "Gastown, Vancouver, BC"],
    ["Leslieville, Toronto, ON", "Leslieville, Toronto, ON"], ["Tribeca, New York, USA", "Tribeca, New York, USA"], ["Brooklin, New York, USA", "Brooklyn, New York, USA"],
  ];
  for (const [typed, want] of SLIPS) { const got = placeTypos(typed).text; if (got !== want) bad.push(`readers(${typed}): read as "${got}", want "${want}"`); }
  const READ: [string, string, string?][] = [["Toronot, ON", "CA", "Toronto"], ["Seattel, WA", "US", "Seattle"], ["Shenzen, China", "CN", "Shenzhen"], ["Malta, MT", "MT"]];
  for (const [typed, cc, city] of READ) { const p = worldPlaces(typed); if ((p.country?.code ?? "US") !== cc || (city && p.city?.en !== city)) bad.push(`readers(${typed}): ${say(p)}, want ${cc} ${city ?? ""}`); }
  // what is asked back: nothing when nothing was guessed; one tap for the next likeliest reading when there is one
  const g = placeGuess("Malta, MT"), h = placeGuess("Alhambra, CA"), k = placeGuess("Flushng, NY");
  if (g.sure || g.label !== "Malta" || g.alt?.label !== "Malta, Montana") bad.push(`readers(guess Malta, MT): ${JSON.stringify(g)}`);
  if (!h.sure) bad.push(`readers(guess Alhambra, CA): asked, ${JSON.stringify(h)}`);
  if (k.sure || k.text !== "Flushing, NY") bad.push(`readers(guess Flushng, NY): ${JSON.stringify(k)}`);
  // 2026-12-14: a neighbourhood, a borough, a city or a country, read right to left (src/geo/hoods.ts, hoodSaid): what
  // the parts after a name say comes first, a name alone is read as its city only where nothing else goes by it, and a
  // slip of the finger is read again only when the line as typed names no place. [line, where it starts, a code the
  // plan holds or "" for none, a code it must not hold]
  const WHERE: [string, string, string, string?][] = [
    ["Bakery in Tribeca", "New York, NY", "NYC"], ["Bakery in Tribeca, NY", "New York, NY", "NYC"], ["Bakery in Nolita", "New York, NY", "NYC"],
    ["Bakery in Nolita, NY 10012", "New York, NY", "NYC"], ["Bakery in Bushwick", "New York, NY", "NYC"], ["Bakery in Harlem", "New York, NY", "NYC"],
    ["Bakery in Gangnam", "Seoul, South Korea", "", "US"], ["Bakery in Gangnam, Seoul", "Seoul, South Korea", "", "US"], ["Bakery in Hongdae", "Seoul, South Korea", "", "US"],
    ["Bakery in Gastown", "Vancouver, BC, Canada", "CA-VAN"], ["Bakery in Gastown, Vancouver, BC", "Vancouver, BC, Canada", "CA-VAN"],
    ["Bakery in Leslieville", "Toronto, ON, Canada", "CA-TOR"], ["Bakery in Leslieville, ON", "Toronto, ON, Canada", "CA-TOR"],
    ["Bakery in Shoreditch", "London, United Kingdom", "GB-LON"], ["Bakery in Chinatown, ON", "Toronto, ON, Canada", "CA-TOR"], ["Bakery in Chinatown, IL", "Chicago, IL", "CHI"],
    ["Bakery in Brookyln", "Brooklyn, NY", "NYC"], ["Tea shop in Kowlon", "Hong Kong, Hong Kong SAR", "HK-HKG"],
    ["Bakery in Brooklyn", "Brooklyn, NY", "NYC"], ["Bakery in Queens", "Queens, NY", "NYC"],
    ["Bakery in Paris TX", "Paris, TX", "TX", "FR"], ["Bakery in Paris, TX", "Paris, TX", "TX", "FR"], ["Bakery in Paris, France", "Paris, France", "FR-PAR", "TX"],
    ["Bakery in Columbus GA", "Columbus, GA", "GA", "OH"],
    // what stays as written: a name a town elsewhere goes by, a name several cities' neighbourhoods go by, a neighbourhood
    // with another city's state, and a city a US town shares a name with waits for its country (src/plan/line.ts, BARE_NAMES)
    ["Bakery in Williamsburg, VA", "Williamsburg, VA", "VA", "NYC"], ["Bakery in Chelsea, MA", "Chelsea, MA", "MA", "NYC"], ["Bakery in Kensington, MD", "Kensington, MD", "MD", "GB-LON"],
    ["Bakery in Chinatown, San Francisco, CA", "San Francisco, CA", "SF"], ["Bakery in Soho", "", ""], ["Bakery in Chelsea", "", ""], ["Bakery in Paris", "", "FR-PAR", "TX"],
  ];
  for (const [line, where, has, not] of WHERE) {
    const s = readStart(line), codes = placesOf(line.replace(/^.*?\bin\s+/, ""));
    if ((s?.where ?? "") !== where) bad.push(`readers(${line}): starts in "${s?.where ?? ""}", want "${where}"`);
    if (has && !codes.includes(has)) bad.push(`readers(${line}): plans ${codes.join(",")}, want ${has}`);
    if (not && codes.includes(not)) bad.push(`readers(${line}): plans ${codes.join(",")}, not ${not}`);
  }
  for (const [part, where] of [["Tribeca", "New York, NY"], ["Gangnam", "Seoul, South Korea"], ["Brookyln", "Brooklyn, NY"], ["Paris TX", "Paris, TX"]]) if (readPart(part).where !== where) bad.push(`readers(answer ${part}): ${readPart(part).where}, want ${where}`);
  for (const [said, want] of [["Tribeca", "Tribeca, New York, NY"], ["Gangnam", "Gangnam, Seoul, South Korea"], ["Leslieville, ON", "Leslieville, Toronto, ON"], ["Tribeca, NY 10013", "Tribeca, New York, NY 10013"], ["Le Marais, Paris", "Le Marais, Paris"], ["Astoria", "Astoria"], ["Yorkville", "Yorkville"]]) if (hoodSaid(said) !== want) bad.push(`readers(hood ${said}): "${hoodSaid(said)}", want "${want}"`);
  for (const [typed, want] of [["Tribeka, NY", "Tribeca, NY"], ["Tribeca", "Tribeca"], ["Gangnam", "Gangnam"], ["Kowlon", "Kowloon"], ["Brookyln", "Brooklyn"]]) if (placeTypos(typed).text !== want) bad.push(`readers(${typed}): read as "${placeTypos(typed).text}", want "${want}"`);
  // 2026-12-24: a visitor picks a business and a city on the website, pays, and the app reads that line back to open the
  // workspace. Every US city the site offers, in both languages, as it's picked and as it's typed: 30 of the 55 read no
  // place in Chinese (泽西市, 爱迪生, 李堡), and 在纽约市开奶茶店 named the account 市奶茶店.
  const SOLD = [...CITIES.filter(c => c.country === "US" && (c.guide || c.page) && c.state).map(c => [c.en, c.zh, c.state!]), ["New York City", "纽约市", "NY"], ["Los Angeles", "洛杉矶", "CA"], ["Houston", "休斯顿", "TX"]];
  if (SOLD.length < 55) bad.push(`readers(the site's US cities): ${SOLD.length}, want 55 or more`);
  for (const [en, zh, st] of SOLD) for (const [k, z] of [["Milk tea shop", "奶茶店"], ["Warehouse or 3PL", "仓库或第三方物流"], ["Consumer products brand", "消费品品牌"], ["Restaurant", "餐厅"]])
    for (const [line, what] of [[`${k} in ${en}${en.endsWith(st) ? "" : `, ${st}`}`, k], [`${z}，${zh}`, z], [`在${zh}开${z}`, z], ...(/县$/.test(zh) ? [] : [[`在${zh.replace(/市$/, "")}市开${z}`, z]])]) {
      const s = readStart(line);
      if (!s || s.state !== st || s.what !== what) bad.push(`readers(${line}): ${s ? `"${s.what}" in ${s.where}` : "nothing"}, want "${what}" in ${st}`);
    }
  const TOWNS: [string, string, string][] = [    // an American territory starts a plan (2026-12-26: none did), and a business named for one is where its address says; an address's
    // ZIP is no part of the name ("Coffee shop 78701")
    ["Restaurant in San Juan, Puerto Rico", "San Juan, Puerto Rico", "Restaurant"], ["Coffee shop, San Juan, PR 00901", "San Juan, Puerto Rico", "Coffee shop"], ["Nail salon in Guam", "Guam, Guam", "Nail salon"], ["Nail salon, Tamuning, Guam 96913", "Tamuning, Guam", "Nail salon"],
    ["Restaurant in Saipan, Northern Mariana Islands", "Saipan, Northern Mariana Islands", "Restaurant"], ["波多黎各圣胡安开餐厅", "San Juan, Puerto Rico", "餐厅"], ["在关岛开奶茶店", "Guam, Guam", "奶茶店"], ["Guam Grill, Houston, TX", "Houston, TX", "Guam Grill"], ["波多黎各餐厅，纽约", "New York, NY", "波多黎各餐厅"],
    ["Coffee shop, Austin, TX 78701", "Austin, TX", "Coffee shop"], ["Cafe 94107, San Francisco, CA", "San Francisco, CA", "Cafe 94107"],
["新泽西爱迪生开火锅店", "Edison, NJ", "火锅店"], ["在紐約市開奶茶店", "New York, NY", "奶茶店"], ["纽约市中心奶茶店", "New York, NY", "奶茶店"], ["在洛杉矶市开了一家咖啡店", "Los Angeles, CA", "咖啡店"],
    ["纽约市场推广公司", "New York, NY", "市场推广公司"], ["澤西市奶茶店", "Jersey City, NJ", "奶茶店"], ["昆西小吃店，Houston, TX", "Houston, TX", "昆西小吃店"]];
  for (const [line, where, what] of TOWNS) { const s = readStart(line); if (s?.where !== where || s.what !== what) bad.push(`readers(${line}): ${s ? `"${s.what}" in ${s.where}` : "nothing"}, want "${what}" in ${where}`); }
  // another state's town of the same Chinese name, and a state's name that holds a town's, are not the list's town
  for (const [line, not] of [["德州阿灵顿奶茶店", "Arlington, VA"], ["新泽西市场推广公司", "Jersey City, NJ"], ["在洛杉矶注册品牌", "Los Angeles, CA"]]) { const s = readStart(line); if (s?.where === not) bad.push(`readers(${line}): "${s.what}" in ${s.where}, which it isn't`); }
  // 2026-12-24: the file the readers use (places-v2.json) is places-v1.json filed by name, so nothing has to file it at
  // every server start. Whatever was found the old way, every place, division and county by every name, is found the same.
  {
    const v1 = JSON.parse(readFileSync("public/data/places-v1.json", "utf8")) as { cities: Record<string, string>; regions: Record<string, string>; counties: Record<string, string> };
    const old = { places: new Map<string, unknown[]>(), regions: new Map<string, unknown[]>(), counties: new Map<string, string[]>() }, codes = new Map<string, Set<string>>();
    const push = <T,>(m: Map<string, T[]>, k: string, v: T) => { if (k) m.set(k, [...(m.get(k) ?? []), v]); };
    for (const [country, rows] of Object.entries(v1.cities)) for (const row of rows.split(";")) { const [name, region, pop] = row.split("|"); if (name) push(old.places, placeKey(name), { name, country, region: region ?? "", pop: Number(pop) || 1 }); }
    for (const l of old.places.values()) (l as { pop: number }[]).sort((x, y) => y.pop - x.pop);
    for (const [country, rows] of Object.entries(v1.regions)) for (const row of rows ? rows.split(";") : []) {
      const [code, name, other, zh] = row.split("|"), r = { country, code, name }, whole = placeKey(name);
      codes.set(country, (codes.get(country) ?? new Set()).add(code));
      for (const n of new Set([name, other, zh].filter(Boolean).map(placeKey))) push(old.regions, n, r);
      const bare = whole.replace(/\s+(state|province|region|prefecture|oblast|county|district|governorate|department|territory)$/, "").replace(/^(region|state|province) (of )?/, "");
      if (bare !== whole) push(old.regions, bare, r);
    }
    for (const [state, rows] of Object.entries(v1.counties)) for (const n of rows.split(";")) push(old.counties, placeKey(n), state);
    let wrong = 0, first = "";
    const same = (what: string, a: unknown, b: unknown) => { if (JSON.stringify(a) !== JSON.stringify(b)) { wrong++; first ||= `${what}: ${JSON.stringify(a).slice(0, 160)}, was ${JSON.stringify(b).slice(0, 160)}`; } };
    for (const [k, l] of old.places) same(k, placesNamed(k), l);
    for (const [k, l] of old.regions) same(k, regionsNamed(k).map(({ country, code, name }) => ({ country, code, name })), l);
    for (const [k, l] of old.counties) same(k, countyStates(k), l);
    for (const [c, s] of codes) for (const code of s) if (/^[A-Z]+$/.test(code) && !isSubdivision(c, code)) { wrong++; first ||= `${c}-${code} is not a division`; }
    const keys = new Set(nameKeys()); for (const k of [...old.places.keys(), ...old.regions.keys()]) if (!keys.has(k)) { wrong++; first ||= `no ${k} among the names a slip is read against`; }
    if (wrong || old.places.size < 32_000 || keys.size !== new Set([...old.places.keys(), ...old.regions.keys()]).size) bad.push(`the places filed by name: ${wrong} differ from the database, first ${first}`);
    // and taking it in costs next to nothing: it is parsed, and a shelf opened for the name asked (140 ms until then)
    const file = JSON.parse(readFileSync("public/data/places-v2.json", "utf8")), t0 = performance.now();
    loadGazetteer(file); placesNamed("Houston"); regionsNamed("Texas"); placesNamed("Jersey City");
    if (performance.now() - t0 > 12) bad.push(`the places database took ${(performance.now() - t0).toFixed(0)} ms to take in and find three names, want under 12`);
  }
  // 2026-12-27: the index a slip is read against is built a piece at a time, the page having its turn between two; a slip that
  // comes meanwhile isn't kept waiting for the rest, and the pieces read what the whole did
  {
    const again = () => { loadGazetteer(JSON.parse(readFileSync("public/data/places-v2.json", "utf8"))); };
    let turns = 0; again(); await warmSlips(async () => { turns++; }, 0);
    if (turns * 200 < nameKeys().length) bad.push(`readers(slip index): ${turns} turns for ${nameKeys().length} names, so a phone is held while it is built`);
    for (const [slip, want] of SLIPS) { const got = placeTypos(`${slip} `).text.trim(); if (got !== want) bad.push(`readers(slip index in pieces, ${slip}): read as "${got}", want "${want}"`); }
    turns = 0; again(); let read = ""; await warmSlips(async () => { if (!turns++) read = placeTypos("Toronot,  ON").text.replace(/\s+/g, " "); }, 0);
    if (turns !== 1 || read !== "Toronto, ON") bad.push(`readers(a slip while the index is built): "${read}" after ${turns} turns, want "Toronto, ON" after 1`);
  }
  // and fast: a place read whole, slips and neighbourhoods included, in well under a millisecond on average
  const lines = WHERE.map(x => x[0].replace(/^.*?\bin\s+/, "")), w0 = performance.now();
  for (let r = 0; r < 20; r++) for (const l of lines) worldPlaces(placeTypos(`${l}${" ".repeat(r + 1)}`).text);
  const whole = (performance.now() - w0) / (20 * lines.length);
  if (whole > 3) bad.push(`readers(place speed): ${whole.toFixed(2)} ms a place, want under 3`);
  // near instant: a mistyped place is read in a few milliseconds at most, once the index is built
  const typed = SLIPS.slice(0, 12).map(x => x[0]), t0 = performance.now();
  for (let r = 0; r < 20; r++) for (const t of typed) placeTypos(`${t}${" ".repeat(r + 1)}`);
  const each = (performance.now() - t0) / (20 * typed.length);
  if (each > 5) bad.push(`readers(slip speed): ${each.toFixed(2)} ms a place, want under 5`);
}
console.log(`test:places: ${ROWS.length - bad.filter(b => !b.startsWith("codeAbroad") && !b.startsWith("readers(") && !b.startsWith("the places")).length} of ${ROWS.length} places read right${gazetteerLoaded() ? "" : " (lists alone)"}`);
if (bad.length) { for (const b of bad) console.log("  " + b); process.exit(1); }
