/* The county a US city's permits run through (health, plan check, county business tax). Used for a store's place line
   ("Travis County, TX") and so the agent knows which county agency to look for. Cities not listed show the state. */

/** Each county's own cities. The state goes with it: there's a Pasadena in Texas and a Portland in Maine, and until
 *  2026-12-25 a store in either was told it stood in Los Angeles County and Multnomah County. */
const COUNTIES: [state: string, county: string, zh: string, cities: string][] = [
  ["AZ", "Maricopa County", "马里科帕县", "phoenix"],
  ["CA", "Alameda County", "阿拉米达县", "fremont, oakland, berkeley"],
  ["CA", "Los Angeles County", "洛杉矶县", "los angeles, arcadia, alhambra, san gabriel, monterey park, pasadena, torrance, long beach, rowland heights, glendale"],
  ["CA", "Orange County", "橙县", "irvine"],
  ["CA", "Sacramento County", "萨克拉门托县", "sacramento"],
  ["CA", "San Diego County", "圣地亚哥县", "san diego"],
  ["CA", "San Francisco County", "旧金山县", "san francisco"],
  ["CA", "San Mateo County", "圣马特奥县", "san mateo, daly city"],
  ["CA", "Santa Clara County", "圣克拉拉县", "san jose, sunnyvale, cupertino, milpitas, palo alto, mountain view, santa clara"],
  ["CO", "Denver County", "丹佛县", "denver"],
  ["FL", "Hillsborough County", "希尔斯伯勒县", "tampa"],
  ["FL", "Miami-Dade County", "迈阿密戴德县", "miami"],
  ["FL", "Orange County", "奥兰治县", "orlando"],
  ["GA", "Fulton County", "富尔顿县", "atlanta"],
  ["GA", "Gwinnett County", "格威内特县", "duluth"],
  ["IL", "Cook County", "库克县", "chicago"],
  ["MA", "Norfolk County", "诺福克县", "quincy"],
  ["MA", "Suffolk County", "萨福克县", "boston"],
  ["MD", "Montgomery County", "蒙哥马利县", "rockville"],
  ["MI", "Wayne County", "韦恩县", "detroit"],
  ["MN", "Hennepin County", "亨内平县", "minneapolis"],
  ["NC", "Mecklenburg County", "梅克伦堡县", "charlotte"],
  ["NJ", "Bergen County", "伯根县", "fort lee"],
  ["NJ", "Hudson County", "哈德逊县", "jersey city"],
  ["NJ", "Middlesex County", "米德尔塞克斯县", "edison"],
  ["NV", "Clark County", "克拉克县", "las vegas, henderson"],
  ["NY", "Bronx County", "布朗克斯县", "bronx, the bronx"],
  ["NY", "Kings County", "国王县", "brooklyn"],
  ["NY", "New York County", "纽约县", "new york, manhattan"],
  ["NY", "Queens County", "皇后县", "queens, flushing, astoria, long island city, elmhurst"],
  ["NY", "Richmond County", "里士满县", "staten island"],
  ["OH", "Franklin County", "富兰克林县", "columbus"],
  ["OR", "Multnomah County", "摩特诺玛县", "portland"],
  ["PA", "Philadelphia County", "费城县", "philadelphia"],
  ["TN", "Davidson County", "戴维森县", "nashville"],
  ["TX", "Bexar County", "贝克萨尔县", "san antonio"],
  ["TX", "Collin County", "科林县", "plano"],
  ["TX", "Dallas County", "达拉斯县", "dallas"],
  ["TX", "Fort Bend County", "本德堡县", "sugar land"],
  ["TX", "Harris County", "哈里斯县", "houston"],
  ["TX", "Tarrant County", "塔兰特县", "fort worth"],
  ["TX", "Travis County", "特拉维斯县", "austin"],
  ["UT", "Salt Lake County", "盐湖县", "salt lake city"],
  ["VA", "Arlington County", "阿灵顿县", "arlington"],
  ["VA", "Fairfax County", "费尔法克斯县", "fairfax county"],
  ["WA", "King County", "金县", "seattle, bellevue"],
];
const COUNTY = new Map(COUNTIES.flatMap(([st, en, zh, cities]) => cities.split(", ").map((c): [string, [string, string]] => [`${c}|${st}`, [en, zh]])));
/** "Travis County, TX" for Austin, TX; the state alone when the city isn't listed. */
export function countyOf(city: string, state: string): { en: string; zh: string } {
  const st = state.toUpperCase(), hit = COUNTY.get(`${city.trim().toLowerCase().replace(/\s+/g, " ")}|${st}`);
  if (st === "DC") return { en: "District of Columbia", zh: "哥伦比亚特区" };
  return hit ? { en: `${hit[0]}, ${st}`, zh: `${hit[1]}，${st}` } : { en: st, zh: st };
}

/** Cities whose stores stand in more than one county, and the ZIP codes that say another than the city's own: parts of the city, and the
 *  towns around it that mail calls by its name ("Atlanta, GA 30340" is Doraville, in DeKalb). "" is a ZIP code with stores on both sides
 *  of a line. Each code's county from an open list of all of them (zipcodes, PyPI, read 2026-12-25). */
const ACROSS: Record<string, [zips: string, county: string][]> = {
  "atlanta|GA": [["30317 30319 30322 30329 30338 30340 30341 30345 30346 30360", "DeKalb County"], ["30339", "Cobb County"], ["30307 30316", ""]],
  "austin|TX": [["78717 78729", "Williamson County"], ["78737", "Hays County"]],
  "columbus|OH": [["43240", "Delaware County"]],
  "dallas|TX": [["75252 75287", ""]],
  "denver|CO": [["80221 80229 80233 80260", "Adams County"], ["80214 80215 80226 80228 80232", "Jefferson County"], ["80227 80234 80235 80247", ""]],
  "duluth|GA": [["30097", ""]],
  "houston|TX": [["77053", ""]],
  "minneapolis|MN": [["55421 55432 55433 55434 55448 55449", "Anoka County"]],
  "palo alto|CA": [["94303", ""]],
  "philadelphia|PA": [["19113", ""]],
  "portland|OR": [["97222 97267", "Clackamas County"], ["97223 97224 97225 97229", "Washington County"]],
  "san antonio|TX": [["78266", ""]],
};
/** New York City is five counties, and its ZIP codes say which, whatever the owner calls the city: "New York, NY 11354" is Flushing, in
 *  Queens. 10463 and 11001 cross a line. */
const NYC: [RegExp, string][] = [[/^(10463|11001)/, ""], [/^10[0-2]/, "New York County"], [/^103/, "Richmond County"], [/^104/, "Bronx County"], [/^112/, "Kings County"], [/^(11[134]|116|1100[245])/, "Queens County"]];
/** The county a store is in, as a form writes it ("Queens County"); "" when what's known doesn't settle it: a city in several counties
 *  before its ZIP code is there, a ZIP code in two, a town not on file. */
export function countyAt(city: string, state: string, zip = ""): string {
  const st = state.trim().toUpperCase(), c = city.trim().toLowerCase().replace(/\s+/g, " ").replace(/^(new york city|nyc)$/, "new york"), z = /^\d{5}/.exec(zip.trim())?.[0] ?? "";
  if (st === "NY") { const hit = NYC.find(([re]) => re.test(z)); if (hit) return hit[1]; if (c === "new york") return ""; }
  const split = ACROSS[`${c}|${st}`]; if (split) { if (!z) return ""; const hit = split.find(([zs]) => zs.includes(z)); if (hit) return hit[1]; }
  const own = countyOf(c, st).en; return /County|District/.test(own) ? own.replace(/,\s*[A-Z]{2}$/, "") : "";
}
/** Whether a city's county waits for its ZIP code. */
export const countyByZip = (city: string, state: string): boolean => /^(new york|new york city|nyc)$/i.test(city.trim()) && state.trim().toUpperCase() === "NY" || `${city.trim().toLowerCase().replace(/\s+/g, " ")}|${state.trim().toUpperCase()}` in ACROSS;

const STATE_NAMES: Record<string, string> = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT", delaware: "DE", florida: "FL", georgia: "GA",
  hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD",
  massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ",
  "new mexico": "NM", "new york": "NY", "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC",
  "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY",
  "district of columbia": "DC", "washington dc": "DC", "washington, dc": "DC", "d.c.": "DC", dc: "DC",
  加州: "CA", 加利福尼亚: "CA", 德州: "TX", 德克萨斯: "TX", 纽约州: "NY", 纽约: "NY", 佛罗里达: "FL", 华盛顿州: "WA", 伊利诺伊: "IL", 新泽西: "NJ", 马萨诸塞: "MA",
};
const CODES = new Set(Object.values(STATE_NAMES));
/* Which state a ZIP code is in, by its first three digits: each run starts where it says and goes on to the next (the 2026-12 list of
   ZIP codes, all 42,000 of them). "--" is nobody's state: Puerto Rico, the islands, an army post office. A prefix with one
   town of the state next door names it after them. */
const ZIPS = "005NY 006-- 010MA 028RI 030NH 039ME 050VT 055MA 056VT 060CT 070NJ 090-- 100NY 150PA 197DE 200DC 201VA 202DC 206MD 220VA 247WV 270NC 290SC 300GA 320FL 340-- 341FL 350AL 370TN 386MS 398GA 400KY 430OH 460IN 480MI 500IA 530WI 550MN 569DC 570SD 580ND 590MT 600IL 630MO 660KS 680NE 700LA 716AR 730OK 733TX 734OK 750TX 800CO 820WY 832ID 840UT 850AZ 870NM 885TX 888DC 889NV 900CA 962-- 967HI 969-- 970OR 980WA 995AK".split(" ").map((x) => [x.slice(0, 3), x.slice(3)] as const);
const NEXT_DOOR: Record<string, string> = { "06390": "NY", "72643": "--", "73960": "TX", "83414": "WY", "96799": "--" };
/** "95112" is in "CA"; "" for what isn't five digits, or isn't in a state. */
export function stateByZip(zip: string): string { if (!/^\d{5}$/.test(zip)) return ""; const at = NEXT_DOOR[zip] ?? ZIPS.reduce((was, [from, st]) => (zip.slice(0, 3) >= from ? st : was), "--"); return at === "--" ? "" : at; }
/** "Texas", "tx", " TX ", "德州" → "TX"; "" when it isn't a US state. */
export function stateCode(v: string): string {
  const t = v.trim().replace(/\.$/, "");
  if (/^[A-Za-z]{2}$/.test(t) && CODES.has(t.toUpperCase())) return t.toUpperCase();
  return STATE_NAMES[t.toLowerCase().replace(/\s+/g, " ")] ?? STATE_NAMES[t] ?? "";
}
/** The US states a piece of text names: a state's whole name ("Maine", "New York", "加州"), or its code after a comma
 *  (", ME"). A bare lowercase code ("or", "in", "me") is a word, not a state, and a city named for a state ("Kansas
 *  City", "Virginia Beach") names no state. Longer names first, so "West Virginia" isn't Virginia too. */
export function statesNamedIn(text: string): Set<string> {
  let t = ` ${String(text ?? "").toLowerCase().normalize("NFKC").replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ").trim()} `;
  const out = new Set<string>();
  t = t.replace(/ (kansas|oklahoma|iowa|nevada|carson|jefferson|texas|indiana|michigan|washington|virginia|delaware) (city|beach|water|township) /g, " ");
  for (const [name, code] of Object.entries(STATE_NAMES).sort((a, b) => b[0].length - a[0].length)) {
    const n = /[\u4e00-\u9fff]/.test(name) ? name : ` ${name.replace(/[^a-z0-9]+/g, " ").trim()} `;
    if ((!/[\u4e00-\u9fff]/.test(n) && n.trim().length <= 2) || !t.includes(n)) continue;
    out.add(code);
    t = t.split(n).join(" ");
  }
  for (const m of String(text ?? "").matchAll(/[,，]\s*([A-Z]{2})(?![A-Za-z])/g)) if (CODES.has(m[1])) out.add(m[1]);
  return out;
}
/** "  austin " → "Austin"; names already capitalized ("McAllen", "LaGrange") and non-Latin names stay as written. */
export const cityName = (v: string) => { const t = v.trim().replace(/\s+/g, " "); return /[A-Z]/.test(t) || !/[a-z]/.test(t) ? t : t.replace(/(^|[\s-])([a-z])/g, (_, s: string, c: string) => s + c.toUpperCase()); };
