import { countyStates, placesNamed, preloadGazetteer, regionsNamed } from "../geo/gazetteer.ts";

/* Which country's flag flies over City Hall on /government (the founder, 2026-12-26: "make it display as the country the
   city is in"). The offices on file are American; anything else is a line somebody typed, "Ville de Lyon", "City of Toronto",
   东京都, and is read by the one place reader the plans use (src/forms/world.ts), never by a list kept here. A place that
   isn't known flies no flag: a wrong one over a government's own building is worse than a bare pole. Built by `npm run
   site:check` into site/flag.js and loaded when somebody types a place that isn't on the page's own list. */

/** What offices call themselves around the name of the place they serve. */
const BEFORE = /^(?:the\s+)?(?:(?:royal|metropolitan|greater)\s+)?(?:city and county|city hall|city council|city|town hall|town|township|village|borough|county|municipality|metropolitan municipality|district|state|province|region|prefecture|government|governorate|emirate|commonwealth|republic|kingdom|ministry[^,]*?|department[^,]*?|council|office[^,]*?|london borough|royal borough)\s+of\s+(?:the\s+)?|^(?:ville|mairie|m[ée]tropole|commune|pr[ée]fecture)\s+(?:de\s+la\s+|de\s+|d['’]\s*|du\s+|des\s+)|^(?:ayuntamiento|municipio|municipalidad|intendencia|alcald[ií]a|gobierno|generalitat|concello|ajuntament|prefeitura(?:\s+municipal)?|c[âa]mara\s+municipal|governo|junta)\s+(?:de\s+la\s+|de\s+los\s+|del?\s+|do\s+|da\s+|d['’]\s*)|^(?:comune|citt[àa]|regione|provincia)\s+(?:di\s+|d['’]\s*|del(?:la)?\s+)|^(?:(?:landeshauptstadt|hansestadt|freie\s+und\s+hansestadt|stadtverwaltung|stadt|gemeente|gemeinde|bezirksamt|landkreis|land|kommune|kommun|miasto|urz[ąa]d\s+miasta|(?:hlavn[ií]\s+)?m[ěe]sto|magistr[áa]t(?:\s+m[ěe]sta)?|prim[ăa]ria|ob[čc]ina|grad)\s+)/iu;
const AFTER = /[\s,]+(?:(?:department|dept\.?|bureau|division|office|agency|board|ministry)\s+(?:of|for)\s+.+|permits?|permitting(?:\s+services)?|city hall|city council|city government|city|county council|council|municipal(?:ity)?(?:\s+government)?|metropolitan government|government|permit(?:ting)?(?:\s+(?:cent(?:er|re)|office|department|division))?|building department|planning(?:\s+department)?|development services|food (?:safety|and environmental hygiene) department|authority|kommune|stad|kaupunki|kunta|kommun|belediyesi|b[üu]y[üu]k[şs]ehir belediyesi|v[áa]ros(?:h[áa]za)?|onkorm[áa]nyzata)\.?$/iu;
const CJK_AFTER = /(?:市政府|市政廳|市政厅|區公所|区政府|政府|市役所|都庁|府庁|県庁|区役所|役所|시청|도청|구청|군청)$/u;
/** The names of the largest places as they are written where they are, where the reader's own names are English and Chinese. */
const NATIVE: [RegExp, string][] = [[/香港|九龍|九龙|新界/u, "HK"], [/澳門|澳门/u, "MO"], [/[臺台](?:灣|湾|北|中|南|東)|高雄|新北|桃園|新竹|基隆|嘉義|屏東|宜蘭|花蓮|彰化|苗栗|南投/u, "TW"],
  [/北京|上海|天津|重[庆慶]|[广廣]州|深圳|杭州|南京|[苏蘇]州|成都|武[汉漢]|西安|[青][岛島]|[厦廈][门門]|[宁寧]波|[长長]沙|[郑鄭]州|沈[阳陽]|大[连連]|[济濟]南|福州|合肥|昆明|哈[尔爾][滨濱]|无锡|無錫|佛山|[东東]莞|珠海|三[亚亞]|[温溫]州|石家庄|太原|南昌|[贵貴][阳陽]|[兰蘭]州|(?:浙江|江[苏蘇]|[广廣][东東]|福建|山[东東]|四川|湖北|湖南|河南|河北|[陕陝]西|山西|安徽|江西|[云雲]南|[贵貴]州|[辽遼][宁寧]|吉林|黑[龙龍]江|甘[肃肅]|青海|海南)省?/u, "CN"],
  [/東京|京都|大阪|横浜|名古屋|札幌|神戸|福岡|仙台|広島|川崎|さいたま|千葉|埼玉|愛知|兵庫|北海道|沖縄|[ぁ-んァ-ヶ]/u, "JP"], [/서울|부산|인천|대구|대전|광주|울산|수원|제주|세종|경기|[가-힣]{2,}(?:시|도|군|구)$/u, "KR"], [/กรุงเทพ|เชียงใหม่|ภูเก็ต|[ก-๛]{4,}/u, "TH"],
  [/дубай|دبي|أبو ?ظبي|الشارقة/iu, "AE"], [/الرياض|جدة|مكة|الدمام/u, "SA"], [/القاهرة|الإسكندرية/u, "EG"], [/الدوحة/u, "QA"], [/תל[- ]?אביב|ירושלים|חיפה/u, "IL"], [/αθήνα|αθηνών|θεσσαλονίκη/iu, "GR"], [/київ|львів|одеса|харків/iu, "UA"], [/москва|санкт-петербург|казань/iu, "RU"], [/софия/iu, "BG"], [/दिल्ली|मुंबई|बेंगलुरु/u, "IN"]];

/** The line with what an office calls itself taken off a word at a time, the fullest first: "Ho Chi Minh City" is read before "Ho Chi Minh". */
/** Names a map in English doesn't use, or uses for somewhere smaller: Roma is also a town in Texas, and the largest Geneva is filed as Genève. */
const OWN: Record<string, string> = Object.fromEntries(Object.entries({ it: "roma milano firenze venezia napoli torino genova", ch: "geneva|genève|genf|zürich|zurich|basel|bern", de: "münchen|köln|nürnberg|hannover|düsseldorf", at: "wien", cz: "praha", pl: "warszawa|łódź", se: "stockholms göteborg göteborgs", fi: "helsingin espoon tampereen vantaan turun oulun", dk: "københavn københavns", pt: "lisboa", be: "bruxelles|brussel|antwerpen|gent", nl: "den haag|'s-gravenhage", ro: "bucurești", rs: "beograd", es: "sevilla", gr: "athina", mx: "ciudad de méxico|cdmx", cl: "santiago de chile|" })
  .flatMap(([cc, l]) => l.split(l.includes("|") ? "|" : " ").map(n => [n, cc]))); OWN["westminster city council"] = "gb";
export function placeSaid(text: string): string[] {
  const out = [text.normalize("NFC").replace(/\s+/g, " ").trim()];
  for (let i = 0; i < 6; i++) { const t = out[out.length - 1], u = [t.replace(BEFORE, ""), t.replace(CJK_AFTER, ""), t.replace(AFTER, "")].map(x => x.trim()).find(x => x && x !== t); if (!u) break; out.push(u); }
  return out;
}
const code = (c: string): string => (c === "MAC" ? "mo" : c.toLowerCase());
/** Every country by the names its neighbours call it: the browser has them in every language, so no list of them is kept here. */
const CODES = "ad ae af ag ai al am ao ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bw by bz ca cd cf cg ch ci ck cl cm cn co cr cu cv cw cy cz de dj dk dm do dz ec ee eg er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gt gu gw gy hk hn hr ht hu id ie il im in iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sk sl sm sn so sr ss st sv sx sy sz tc td tg th tj tk tl tm tn to tr tt tv tw tz ua ug uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw".split(" ");
const plain = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f.]/g, "").replace(/^the\s+/i, "").replace(/\s+/g, " ").trim().toLowerCase();
const ALSO: Record<string, string> = { usa: "us", us: "us", america: "us", "united states of america": "us", uk: "gb", britain: "gb", "great britain": "gb", england: "gb", scotland: "gb", wales: "gb", "northern ireland": "gb", uae: "ae", emirates: "ae", korea: "kr", holland: "nl", "czech republic": "cz", turkey: "tr", turkiye: "tr", burma: "mm", "ivory coast": "ci", "hong kong": "hk", macau: "mo", macao: "mo", taiwan: "tw", "中国": "cn", "中國": "cn", "中华人民共和国": "cn", "puerto rico": "us", guam: "us", "american samoa": "us", "northern mariana islands": "us" };
let names: Map<string, string> | null = null;
function countryCalled(t: string): string {
  const k = plain(t); if (ALSO[k]) return ALSO[k];
  if (!names) { names = new Map(); const own = typeof navigator === "undefined" ? [] : [...(navigator.languages ?? [])]; for (const l of new Set(["en", "zh-Hans", "zh-Hant", "es", "fr", "de", "it", "pt", "nl", "ja", "ko", "ar", "tr", "pl", "sv", "da", "nb", "fi", "ru", "uk", "el", "he", "hi", "th", "vi", "id", "cs", "ro", "hu", ...own])) { let d: Intl.DisplayNames; try { d = new Intl.DisplayNames([l], { type: "region", fallback: "none" }); } catch { continue; } for (const c of CODES) { let n: string | undefined; try { n = d.of(c.toUpperCase()); } catch { continue; } const q = n && plain(n); if (q && !names.has(q)) names.set(q, c); } } }
  return names.get(k) ?? "";
}
function read(t: string, near: string): string {
  if (t.length < 2) return ""; if (/\b(?:puerto rico|guam|american samoa|northern mariana islands|u\.?s\.? virgin islands)\b/i.test(t)) return "us"; const own = OWN[t.toLowerCase()]; if (own) return own;
  const div = /^(?:government|state|province|region|land|prefecture|commonwealth)\s+of\s+(?:the\s+)?(.+)$/i.exec(t); if (div) { const [r] = regionsNamed(div[1]); if (r) return code(r.country); }
  const last = t.includes(",") ? t.slice(t.lastIndexOf(",") + 1).trim() : t, named = countryCalled(last); if (named) return named;
  for (const [re, cc] of NATIVE) if (re.test(t)) return cc.toLowerCase();
  // a name by itself: the largest place that goes by it, and one in the reader's own country counts for three times its size
  const big = (n: string): string => { const l = placesNamed(n).map(x => ({ c: x.country, n: x.pop * (x.country === near ? 3 : 1) })).sort((a, b) => b.n - a.n)[0]; return l ? code(l.c) : ""; };
  if (!t.includes(",")) { const l = big(t); if (l) return l; if (countyStates(t).length) return "us"; const r = regionsNamed(t)[0]; return r ? code(r.country) : ""; }
  // "Springfield, Illinois", "Medellín, Antioquia": what stands last names a part of the country, and the town has to be in it
  const r = regionsNamed(last), town = t.slice(0, t.indexOf(",")).trim(), there = placesNamed(town).filter(x => r.some(y => y.country === x.country)).sort((a, b) => b.pop - a.pop)[0];
  return there ? code(there.country) : r.length === 1 ? code(r[0].country) : big(town);
}
/** The country's two letters, small; "" when the place isn't known. near: the reader's own country, for a name two places share. */
export function countryRead(text: string, near = "US"): string { for (const t of placeSaid(text)) { const c = read(t, near); if (c) return c; } return ""; }
(function () {
  if (typeof window === "undefined") return;
  const w = window as unknown as { plCountry?: (t: string) => Promise<string> };
  w.plCountry = async t => { await preloadGazetteer().catch(() => false); return countryRead(t, (navigator.language || "").split("-").pop()!.toUpperCase()); };
})();
