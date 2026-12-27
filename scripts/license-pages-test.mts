// Every other license, as its government lists it (src/licenses/pages.ts, site/data/licenses): each on an official page, none
// twice, every one with a way to its end, and the ones people ask for by their everyday names found first.
//   npm run test:licenses            fails on a bad entry, or when fewer of the questions below are answered right
//   npm run test:licenses -- --show  prints what each question finds
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { findPages, pageById, pageForm, pageOf, scoreAmong, scorePages, shardOfId, shardsFor, type PageShard } from "../src/licenses/pages.ts";
import HAVE from "../src/licenses/pageShards.json";
import { kindLines } from "../src/forms/asks.ts";
import { FORMS, placeInfo, placesOf, searchForms } from "../src/forms/registry.ts";
import { usPlace } from "../src/forms/usplace.ts";

const DIR = "site/data/licenses", show = process.argv.includes("--show"); let n = 0, bad = 0;
const ok = (c: unknown, what: string, x?: unknown) => { n++; if (c) return console.log("ok  ", what); bad++; console.log("FAIL", what, x === undefined ? "" : JSON.stringify(x).slice(0, 900)); };
const files = readdirSync(DIR).filter(f => f.endsWith(".json")), shards = new Map(files.map(f => [f.slice(0, -5), JSON.parse(readFileSync(`${DIR}/${f}`, "utf8")) as PageShard]));
const total = [...shards.values()].reduce((s, x) => s + x.rows.length, 0);
ok(files.length === Object.keys(HAVE).length && [...shards].every(([k, s]) => (HAVE as Record<string, number>)[k] === s.rows.length && s.shard === k), `${total.toLocaleString("en-US")} licenses in ${files.length} files, as the index says`);

/* --------------------------- every entry --------------------------- */
// the governments' own sites: a .gov or its like, and the ones whose agencies keep another address (scripts/licenses/sites-*.txt)
const LISTED = new Set([...readFileSync("scripts/licenses/sites-us.txt", "utf8").split("\n"), ...readFileSync("scripts/licenses/sites-world.txt", "utf8").split("\n"), ...readFileSync("scripts/licenses/federal.txt", "utf8").split("\n"), ...readFileSync("scripts/licenses/asked-most.txt", "utf8").split("\n")].filter(l => l && !l.startsWith("#")).map(l => { try { return new URL(l.split("|").find(x => x.startsWith("https://"))!).hostname.replace(/^www\d?\./, ""); } catch { return ""; } }).concat(readFileSync("scripts/licenses/boards.txt", "utf8").split("\n").filter(l => l && !l.startsWith("#")).flatMap(l => l.split(" "))));
const official = (h: string) => /(^|\.)(gov|mil|state\.[a-z]{2}\.us|sunbiz\.org|gob\.[a-z]{2}|gouv\.fr|gov\.[a-z]{2}|govt\.nz|go\.[a-z]{2}|gc\.ca|gov\.bc\.ca|overheid\.nl|admin\.ch|gv\.at|hub\.brussels|denvergov\.org)$/.test(h) || [...LISTED].some(l => l && (h === l || h.endsWith(`.${l}`)));
const odd: string[] = [], ids = new Set<string>(); let twice = 0, said = 0, noWay = 0; const ms: number[] = [];
for (const [k, s] of shards) for (const r of s.rows) {
  const p = pageOf(s, r), h = (() => { try { return new URL(p.url).hostname.replace(/^www\d?\./, ""); } catch { return ""; } })();
  if (!p.url.startsWith("https://") || !official(h)) odd.push(`${k} ${p.name}: ${p.url}`);
  if (p.name.length < 4 || p.name.length > 330 || /<|&#|&amp;|\bundefined\b|cookie/i.test(p.name + (p.says ?? ""))) odd.push(`${k} name ${p.name}`);
  if (p.says) { said++; if (p.says.split(/\s+/).length > 62) odd.push(`${k} ${p.name}: ${p.says.length} characters quoted`); }
  if (ids.has(p.id)) twice++; ids.add(p.id);
  if (shardOfId(p.id) !== k) odd.push(`id ${p.id}`);
  // the way to its end: a page to file on and answers to put there, asked by its kind
  const f = pageForm(p); if (!f.title.en || f.fields.length) noWay++;
}
ok(!odd.length, "each has a name, and an https page on a government's own site", odd.slice(0, 12));
ok(!twice, "no two share an id", twice);
// Japan's survey counts handling fees and leaves out the registration tax a license can carry (LESSONS.md, 2026-12-26)
{ const free = (shards.get("JP")?.rows ?? []).filter(r => /no fee|free/i.test(r[5] ?? "")); ok(!free.length, "nothing is called free that its government's list doesn't call free", free.slice(0, 3).map(r => r[0])); }
ok(!noWay && total > 30000, `each can be prepared, filled and sent from its page; ${said.toLocaleString("en-US")} carry their agency's own sentence`);
const big = [...shards.values()].sort((a, b) => b.rows.length - a.rows.length)[0]; ok(pageById(big, pageOf(big, big.rows[big.rows.length - 1]).id)?.name === big.rows[big.rows.length - 1][0], "an id opens its own license, in the biggest file too");
const kb = files.map(f => statSync(`${DIR}/${f}`).size / 1024); ok(Math.max(...kb) < 1400 && kb.reduce((a, b) => a + b, 0) < 9000, `${Math.round(kb.reduce((a, b) => a + b, 0) / 1024 * 10) / 10} MB in all, ${Math.round(Math.max(...kb))} KB the biggest`);

/* --------------------------- what people ask for --------------------------- */
const Q: [string, string, RegExp][] = [
// what governments' own registers added on 2026-12-26: the kinds most given in New York, Chicago, Texas and more
  ["restaurant liquor license", "New York, NY", /^restaurant liquor/i], ["restaurant permit", "New York, NY", /^food service establishment permit/i], ["food truck", "New York, NY", /mobile food/i], ["barber shop", "New York, NY", /barber shop/i], ["tobacco license", "New York, NY", /tobacco retail dealer/i],
  ["thrift store", "New York, NY", /secondhand|pawn/i], ["day care", "New York, NY", /child care|day care/i], ["home improvement contractor", "New York, NY", /home improvement/i], ["pet shop", "New York, NY", /pet shop/i], ["hotel license", "New York, NY", /^hotel license/i],
  ["restaurant license", "Chicago, IL", /retail food establishment/i], ["day care", "Chicago, IL", /children's services/i], ["nail technician license", "Chicago, IL", /nail technician/i], ["bakery license", "Hartford, CT", /bakery/i], ["home improvement contractor", "New Haven, CT", /home improvement contractor/i],
  ["mixed beverage permit", "Austin, TX", /mixed beverage permit/i], ["hvac license", "Dallas, TX", /a\/c/i], ["electrician license", "Dallas, TX", /electrician/i], ["restaurant business license", "Wilmington, DE", /restaurant/i], ["airbnb", "Denver, CO", /short.term rental/i], ["plumber license", "Denver, CO", /plumber/i], ["barber license", "Pittsburgh, PA", /barber/i], ["notary", "Seattle, WA", /notary/i],
  ["tanning salon permit", "Boston, MA", /tanning/i], ["food truck permit", "San Diego, CA", /mobile food|food truck/i], ["valet parking license", "Boise, ID", /valet/i], ["taxi company license", "Boise, ID", /taxi/i], ["burglar alarm permit", "Austin, TX", /alarm/i],
  ["boarding house license", "Austin, TX", /boarding house/i], ["trash hauler license", "Baltimore, MD", /waste hauler/i], ["tobacco store permit", "Boston, MA", /tobacco/i], ["sidewalk cafe permit", "Saint Paul, MN", /sidewalk caf/i], ["massage business license", "Boise, ID", /massage/i],
  ["asbestos removal permit", "Boston, MA", /asbestos/i], ["street vendor permit", "New Orleans, LA", /vend/i], ["demolition permit", "Baltimore, MD", /demolition|razing/i], ["sign permit", "Austin, TX", /sign/i], ["mobile food vendor license", "Mesa, AZ", /mobile food/i],
  ["home inspector certification", "Portland, OR", /home inspector/i], ["DBA registration", "Salem, OR", /assumed business name/i], ["consumer lender license", "Oregon", /consumer finance|lend/i], ["landscaping contractor license", "Oregon", /landscap/i], ["pesticide applicator license", "Delaware", /pesticide/i],
  ["electrician license", "Delaware", /electric/i], ["USDOT number", "Dallas, TX", /USDOT/], ["MC number", "Reno, NV", /MC number/], ["NPI number", "Miami, FL", /NPI/], ["PTIN", "Chicago, IL", /PTIN/], ["ITIN", "San Jose, CA", /ITIN/], ["SAM registration", "Denver, CO", /SAM\.gov/], ["drone pilot license", "Seattle, WA", /remote pilot/i],
  ["accept food stamps SNAP", "Oakland, CA", /SNAP/], ["passport renewal", "Texas", /passport renewal/i], ["liquor label approval COLA", "Napa, CA", /Label Approval/], ["DEA registration", "Ohio", /DEA/], ["global entry", "New York, NY", /Global Entry/], ["customs broker license", "Los Angeles, CA", /customs broker/i],
  ["vineyard registration", "Adelaide, South Australia", /vineyard/i], ["outdoor dining permit", "Melbourne, Victoria, Australia", /outdoor dining/i], ["food business registration", "Sydney, NSW, Australia", /food/i], ["kennel licence", "Perth, Western Australia", /kennel/i], ["busking permit", "Brisbane, Queensland, Australia", /busk/i],
  ["fumigation permit", "Singapore", /fumigation/i], ["taxi driver licence", "Singapore", /taxi driver/i], ["fireworks licence", "Singapore", /firework/i], ["import eggs licence", "Singapore", /egg/i],
  ["street trading licence", "London, UK", /street trading/i], ["temporary events notice", "Manchester, UK", /temporary events? notice/i], ["pavement licence", "London, UK", /pavement/i], ["scrap metal dealer licence", "Leeds, UK", /scrap metal/i], ["child minder registration", "Bristol, UK", /child/i], ["explosives storage licence", "UK", /explosives/i],
  ["licence débit de boissons", "Paris, France", /débit de boissons/i], ["déclaration restaurant", "Lyon, France", /restaurant/i], ["débit de tabac", "France", /tabac/i],
  ["marktvergunning", "Rotterdam, Netherlands", /marktvergunning/i], ["skjenkebevilling", "Oslo, Norway", /skjenke|bevilling/i], ["Erlaubnis Pfandleiher", "Stuttgart, Germany", /pfandleiher/i], ["patio permit", "Calgary, AB, Canada", /patio|sidewalk|outdoor/i],
  // in the country's own language, and in English against names that aren't
  ["飲食店 営業許可", "Tokyo, Japan", /飲食店|食品営業/], ["restaurant permit", "Tokyo, Japan", /飲食店/], ["酒類販売業免許", "Osaka, Japan", /酒類の販売業免許/], ["liquor sales license", "Tokyo, Japan", /酒類の販売業免許/], ["古物商許可", "Tokyo, Japan", /古物商/], ["民泊 届出", "Kyoto, Japan", /住宅宿泊事業/], ["有料職業紹介", "Tokyo, Japan", /有料職業紹介/], ["建設業の許可", "Nagoya, Japan", /建設業の許可/], ["drone registration", "Tokyo, Japan", /無人航空機の登録/], ["qualified invoice issuer", "Tokyo, Japan", /適格請求書/],
  ["食品经营许可", "Shanghai, China", /食品经营许可/], ["food business license", "Beijing, China", /食品经营许可/], ["营业执照 企业登记", "Beijing, China", /企业登记注册/], ["劳务派遣", "Shenzhen, China", /劳务派遣/], ["化妆品生产许可", "Guangzhou, China", /化妆品生产/], ["ICP license", "Beijing, China", /电信业务|互联网信息服务/], ["courier license", "Hangzhou, China", /快递/], ["烟草零售许可证", "Chengdu, China", /烟草专卖零售/],
  ["酒類輸入", "Taipei, Taiwan", /酒類輸入業/], ["alcohol importation", "Taipei, Taiwan", /酒類輸入業/], ["旅行業", "Taichung, Taiwan", /旅行業/],
  ["통신판매업 신고", "Seoul, South Korea", /통신판매업/], ["online sales business", "Seoul, South Korea", /통신판매업/], ["일반음식점 영업신고", "Busan, South Korea", /일반음식점/], ["화장품책임판매업", "Seoul, South Korea", /화장품/], ["trademark", "Seoul, South Korea", /상표/],
  ["aviso de funcionamiento", "Mexico City, Mexico", /aviso de funcionamiento/i], ["permiso sanitario de importación", "Guadalajara, Mexico", /permiso sanitario de importaci/i], ["registro de produto cosmético", "São Paulo, Brazil", /registr|cosm/i], ["autorização de funcionamento", "São Paulo, Brazil", /autoriza..o de funcionamento/i], ["cosmetics warehouse license", "Riyadh, Saudi Arabia", /cosmetic.*warehouse/i], ["importer exporter code IEC", "Mumbai, India", /importer-exporter/i], ["halal certification", "Kuala Lumpur, Malaysia", /halal/i]
];
const at = (place: string) => { const c = placeInfo(place).country, st = c === "US" ? usPlace(place).state ?? placesOf(place).find((x, k) => k > 0 && /^[A-Z]{2}$/.test(x)) : undefined; return shardsFor(c, st, place, Object.keys(HAVE)).map(k => shards.get(k)!).filter(Boolean); };
let first = 0, three = 0; const missed: string[] = [], second: string[] = [];
for (const [q, place, want] of Q) {
  const t = performance.now(), got = findPages(at(place), q, place, 5); ms.push(performance.now() - t);
  if (want.test(got[0]?.name ?? "")) first++; else second.push(`${q} in ${place}: ${got.slice(0, 2).map(p => p.name).join(" | ")}`); if (got.slice(0, 3).some(p => want.test(p.name))) three++; else missed.push(`${q} in ${place}: ${got.slice(0, 3).map(p => p.name).join(" | ") || "nothing"}`);
  if (show) console.log(`  ${q} (${place}) -> ${got.slice(0, 3).map(p => `${p.name}${p.place ? `, ${p.place}` : ""}`).join(" | ") || "nothing"}`);
}
ok(first / Q.length >= .9 && three / Q.length >= .95, `asked for in everyday words, ${first} of ${Q.length} come first and ${three} in the first three`, missed); if (show) console.log("not first:", second, "not in three:", missed);
// the same words mean one license for a restaurant and another for a shop
const FOR: [string, string, string, RegExp][] = [["beer and wine license", "Los Angeles, CA", "restaurant", /Type 41/], ["beer and wine license", "Los Angeles, CA", "grocery-store", /Type 20/], ["beer and wine license", "Las Vegas, NV", "a noodle restaurant", /on.premise/i], ["beer and wine license", "Las Vegas, NV", "a convenience store", /off.premise/i],
  ["liquor license", "Los Angeles, CA", "restaurant", /Type 47/], ["liquor license", "Los Angeles, CA", "a cocktail bar", /Type 48/], ["liquor license", "Miami, FL", "restaurant", /restaurant/i], ["liquor license", "Miami, FL", "grocery-store", /package store/i], ["liquor license", "Hartford, CT", "hot-pot-restaurant", /restaurant/i], ["liquor license", "Hartford, CT", "a grocery store", /package store/i], ["liquor license", "Chicago, IL", "restaurant", /consumption on premises/i], ["beer and wine license", "Houston, TX", "grocery-store", /off.premise/i]];
{ const wrong = FOR.map(([q, place, doing, want]) => [q, place, doing, findPages(at(place), q, place, 3, doing)[0]?.name ?? "", want] as const).filter(x => !x[4].test(x[3])); ok(!wrong.length, `a restaurant's license comes first for a restaurant and a shop's for a shop, ${FOR.length} times`, wrong.map(x => x.slice(0, 4))); }
/* --------------------------- the most wanted, in every state --------------------------- */
// The kinds of license people ask for most, asked in each state's biggest city (and DC) of the forms library and of these
// lists, as Odelia asks them. The very first answer of one of the two has to be that license: until this evening the test
// took any of the library's first four, and "restaurant food permit" passed in Florida on the food factory's permit. The
// first thirty stood at 479 of 1,530 on 2026-12-26, with 42,563 licenses on file: the total said nothing about what a
// restaurant in Atlanta or a salon in Phoenix would find.
// What is left is mostly no gap: cannabis, and trades and massage where the state gives no license and its cities do.
const CITY: Record<string, string> = {AL:"Birmingham",AK:"Anchorage",AZ:"Phoenix",AR:"Little Rock",CA:"Los Angeles",CO:"Denver",CT:"Hartford",DE:"Wilmington",DC:"Washington",FL:"Miami",GA:"Atlanta",HI:"Honolulu",ID:"Boise",IL:"Chicago",IN:"Indianapolis",IA:"Des Moines",KS:"Wichita",KY:"Louisville",LA:"New Orleans",ME:"Portland",MD:"Baltimore",MA:"Boston",MI:"Detroit",MN:"Minneapolis",MS:"Jackson",MO:"Kansas City",MT:"Billings",NE:"Omaha",NV:"Las Vegas",NH:"Manchester",NJ:"Newark",NM:"Albuquerque",NY:"New York",NC:"Charlotte",ND:"Fargo",OH:"Columbus",OK:"Oklahoma City",OR:"Portland",PA:"Philadelphia",RI:"Providence",SC:"Charleston",SD:"Sioux Falls",TN:"Nashville",TX:"Houston",UT:"Salt Lake City",VT:"Burlington",VA:"Richmond",WA:"Seattle",WV:"Charleston",WI:"Milwaukee",WY:"Cheyenne"};
const WANTED:[string,string,RegExp][]=[
 ["liquor","liquor license",/liquor|alcohol|on.sale|on.premise|consumption|mixed beverage|retail.*(beer|wine)|tavern|\bABC\b|intoxicating/i],
 ["beer+wine","beer and wine license",/beer|wine|malt/i],
 ["restaurant","restaurant food permit",/^(?!.*(process|warehouse|manufactur|canning|handler|manager|wholesale|cottage|liquor|alcohol|wine|beer|FDA|Facility Registration|SNAP|vending|temporary|grocery|caterer|plan (review|check)|protection)).*(food (service|establishment|facilit|permit|license|dealer|business|enterprise|preparation|or pool)|restaurant|retail food|eating)/i],
 ["food truck","food truck permit",/mobile (food|unit|vend)|food truck|itinerant|mobile/i],
 ["business license","business license",/business (licen[cs]e|tax|regist|cert|privilege|income|personal)|commercial activity|occupation(al)? (tax|licen)|gross receipts|doing business/i],
 ["sales tax","sales tax permit",/sales.*tax|seller|tax (permit|registration|account|license)|use tax|gross receipts|excise|business (tax|registration)/i],
 ["LLC","form an LLC",/^(?!.*(professional|out-of-state|foreign|questionnaire|partnership|tax \())(.*LLC formation|articles of organization|certificate of (formation|organization)|business formation)/i],
 ["DBA","DBA registration",/assumed|fictitious|trade name|doing business|DBA|business name/i],
 ["contractor","general contractor license",/contractor|builder|construction/i],
 ["electrician","electrician license",/electric/i],["plumber","plumber license",/plumb/i],["hvac","hvac license",/hvac|mechanical|heating|refriger|air condition|A\/C/i],
 ["barber/salon","hair salon license",/cosmetolog|salon|barber|beauty|appearance|hair/i],["nail","nail salon license",/nail|manicur|cosmetolog|salon|appearance|beauty|esthetic/i],["massage","massage license",/massage|bodywork/i],
 ["daycare","daycare license",/child|day ?care|family (home|day)/i],["tobacco","tobacco license",/tobacco|cigarette|vap|nicotine|smok/i],["airbnb","airbnb permit",/short.term|vacation|rental|lodging|transient|tourist|bed and breakfast/i],
 ["real estate","real estate license",/real estate/i],["security","security guard license",/security|guard|private (investigat|protective|patrol)/i],["pharmacy","pharmacy license",/pharmac/i],
 ["insurance","insurance agent license",/insurance|producer|lines agent|life agent/i],["home food","cottage food permit",/cottage|home.?(based|bake|food|process)|homestead/i],["car dealer","car dealer license",/dealer/i],["notary","notary",/notar/i],
 ["sign","sign permit",/\bsigns?\b/i],["cosmetics/tattoo","tattoo shop license",/tattoo|body art|piercing/i],["pesticide","pest control license",/pest/i],["home health","home health agency license",/home (health|care)|health care|personal care/i],["trucking","trucking authority",/motor carrier|USDOT|MC number|truck|IFTA|intrastate/i],["cannabis","cannabis dispensary license",/cannabis|marijuana|dispensar|hemp/i]];
const comesFirst = (q: string, place: string, want: RegExp) => { const page = findPages(at(place), q, place, 1, "restaurant")[0]?.name ?? "", form = searchForms({ text: q, where: place, doing: "restaurant" })[0]?.title.en ?? ""; return want.test(form) || (want.test(page) && !/COLA|Label Approval|Importer's Basic|Dealer Registration|drug/i.test(page)); };
{ let good = 0, all = 0; const none: Record<string, string[]> = {};
  for (const [st, c] of Object.entries(CITY)) for (const [kind, q, want] of WANTED) { all++; if (comesFirst(q, `${c}, ${st}`, want)) good++; else (none[kind] ??= []).push(st); }
  ok(good >= 1355, `the thirty-one most-wanted kinds in 50 states and DC: ${good} of ${all} have their own answer first`, Object.entries(none).map(([k, l]) => `${k}: ${l.join(" ")}`)); if (show) for (const [k, l] of Object.entries(none)) console.log(`  no answer yet for ${k}: ${l.join(" ")}`); }
// The same kinds, the way people ask for them in Chinese: 52% had their answer first the evening they were first asked, for
// "餐馆", "药店" and "开公司" were words the lists had never been taught.
const ZH_ASKED: Record<string, string[]> = { liquor: ["酒牌", "卖酒执照", "賣酒執照"], "beer+wine": ["啤酒葡萄酒执照"], restaurant: ["餐馆许可证", "餐厅执照", "卫生许可证", "饭店牌照", "開餐廳", "奶茶店执照"], "food truck": ["餐车执照"], "business license": ["营业执照", "商业执照"], "sales tax": ["销售税许可", "销售税号"], LLC: ["注册公司", "成立LLC", "开公司"], DBA: ["DBA", "注册商号"], contractor: ["承包商执照", "装修执照"], electrician: ["电工执照"], plumber: ["水管工执照"], hvac: ["空调执照"], "barber/salon": ["理发店执照", "美發店執照"], nail: ["美甲店执照"], massage: ["按摩店执照", "足疗店执照"], daycare: ["托儿所执照", "日托中心"], tobacco: ["香烟执照", "烟牌"], airbnb: ["民宿执照", "短租许可"], "real estate": ["地产经纪执照"], security: ["保安执照"], pharmacy: ["药房执照", "药店"], insurance: ["保险经纪执照"], "home food": ["家庭厨房许可", "家庭烘焙"], "car dealer": ["车行执照"], notary: ["公证员"], sign: ["招牌许可"], "cosmetics/tattoo": ["纹身店执照"], pesticide: ["灭虫执照"], "home health": ["家庭护理执照"], trucking: ["货运执照"], cannabis: ["大麻店执照"] };
{ let good = 0, all = 0; const none: Record<string, number> = {}; for (const [kind, , want] of WANTED) for (const q of ZH_ASKED[kind]) for (const [st, c] of Object.entries(CITY)) { all++; if (comesFirst(q, `${c}, ${st}`, want)) good++; else none[q] = (none[q] ?? 0) + 1; }
  ok(good >= all * .87, `and asked in Chinese, ${good} of ${all}`, none); }
// Odelia's library holds the restaurant's own permit in every US city with a free plan: 46 of the 55 showed something else first
if (existsSync("site/guides/plan/index.json")) { const { placeOf } = await import("../src/site/anyPlace.ts"), held = JSON.parse(readFileSync("site/guides/plan/library.json", "utf8")) as { p: Record<string, string[]>; f: string[][] }, cities = (JSON.parse(readFileSync("site/guides/plan/index.json", "utf8")).cities as string[][]).filter(c => c[5] === "United States"), own = WANTED.find(w => w[0] === "restaurant")![2];
  const off = cities.flatMap(([slug, city, , , , country, , state]) => ["restaurant food permit", "health permit", "coffee shop license", "bubble tea shop license", "bakery license", "餐馆许可证", "卫生许可证", "奶茶店执照", "面包店执照"].flatMap(q => { const p = placeOf({ slug, city, country, state }), codes = held.p[slug], top = [...scoreAmong(held.f.filter(f => codes.includes(f[0])), f => ({ en: f[1], zh: f[2], also: f[3], own: f[0] !== codes[0] }), q, 1, "restaurant", p.place).map(({ x, k }) => ({ n: x[1], k: k + .35 })), ...scorePages(p.files.map(f => shards.get(f)!).filter(Boolean), q, p.place, 1, "restaurant").map(({ x, k }) => ({ n: x.name, k }))].sort((a, b) => b.k - a.k)[0]?.n ?? "nothing"; return own.test(top) || /health permit|bakery/i.test(top) ? [] : [`${slug}, ${q}: ${top}`]; }));
  // "CA" is California and Canada, "DE" Delaware and Germany: a form is a place's by more than its code (src/forms/registry.ts appliesAt)
  const abroad = JSON.parse(readFileSync("site/guides/plan/library-world.json", "utf8")) as typeof held, dollars = new Set(FORMS.filter(f => !f.currency || f.currency === "USD").map(f => f.title.en)), others = new Set(FORMS.filter(f => f.currency && f.currency !== "USD").map(f => f.title.en));
  const mixed = [...held.f.filter(f => others.has(f[1]) && !dollars.has(f[1])).map(f => `US: ${f[0]} ${f[1]}`), ...abroad.f.filter(f => dollars.has(f[1]) && !others.has(f[1])).map(f => `abroad: ${f[0]} ${f[1]}`)]; ok(held.f.length > 500 && abroad.f.length > 300 && !mixed.length, `no country's forms are offered in another's box: ${held.f.length} American ones and ${abroad.f.length} others`, mixed);
  ok(cities.length > 50 && !off.length, `a restaurant's own permit comes first in the box of all ${cities.length} US cities with a free plan, for a cafe, a tea shop and a bakery too, asked in English or Chinese`, off); }
ms.sort((a, b) => a - b); ok(ms[Math.floor(ms.length * .95)] < 250, `found in ${Math.round(ms[Math.floor(ms.length / 2)])} ms, ${Math.round(ms[Math.floor(ms.length * .95)])} ms at the slow end`);
/* --------------------------- from the plan page into the app --------------------------- */
{ const kept = new Map<string, string>(); (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  const { takeWant } = await import("../src/cloud/handoff.ts");
  kept.set("placetta-want", JSON.stringify([{ n: "Tanning Facility Permit", by: "City of Boston" }, { n: "x".repeat(900), by: 7 }, { n: "" }, "no", null])); const first = takeWant(), again = takeWant();
  kept.set("placetta-want", "{not json"); const broken = takeWant();
  ok(first[0] === "Tanning Facility Permit (City of Boston)" && first.length === 2 && first[1].length <= 161 && !again.length && !broken.length, "what was asked for on the plan page is said to Odelia once, and nothing odd gets through", [first.map(x => x.slice(0, 60)), again, broken]); }
if (existsSync("site/guides/plan/index.json")) { const { counted } = await import("./licenses/count.mts"), MORE = JSON.parse(readFileSync("src/licenses/cityCounts.json", "utf8")), now = counted(); ok(JSON.stringify(now) === JSON.stringify(MORE), `what the plan page says each city has is what can be looked up there: ${Object.keys(now).length} cities (after a rebuild: npx tsx scripts/licenses/count.mts)`); }
const kinds: Record<string, number> = {}; let asked = 0; for (const s of shards.values()) for (const r of s.rows) { const k = kindLines(pageForm(pageOf(s, r)) as never)?.kind; if (k) { asked++; kinds[k] = (kinds[k] ?? 0) + 1; } }
ok(asked / total > .5, `${Math.round(100 * asked / total)}% are asked what their kind asks; the rest, the ten lines every agency wants`, kinds);
console.log(bad ? `\n${bad} of ${n} failed` : `\nall ${n} passed`); process.exit(bad ? 1 : 0);
