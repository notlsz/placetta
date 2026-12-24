/* Every country, so a place is never read as the United States only because the registry holds no forms there.

   Until 2026-12-03 the plan engine knew the 76 countries it had forms for, and anywhere else fell through to the default:
   a restaurant in Reykjavik was planned with an IRS employer number and a state unemployment account (151 countries),
   and a visa question about 138 countries came back "couldn't tell which country". This is the list those readers now
   share. It claims nothing about any country's rules: only its name, as people write it, and its currency.

   Names come from the runtime's own country names (Intl.DisplayNames, the Unicode CLDR: English, Simplified and
   Traditional Chinese), so nothing is typed twice, plus the everyday names CLDR doesn't use ("Ivory Coast",
   "Czech Republic", "DR Congo"). Currency codes are ISO 4217. */

import { WORLD_COUNTRIES } from "../visas/countries.ts";
import { late } from "../lateWords.ts";

export type AnyCountry = { code: string; en: string; zh: string; currency: string; names: RegExp };

/** ISO 3166-1 alpha-2, with its ISO 4217 currency. The United States is not here: it is the reader's own default.
 *  The last line is the territories with their own registries, courts and taxes (Jersey, Guernsey, the Isle of Man,
 *  Gibraltar, the British Virgin Islands, the Faroes, Greenland ...): until 2026-12-09 "St Helier, Jersey" and "Road
 *  Town, BVI" were planned as the United States. The United States' own territories (Puerto Rico, Guam) are its places;
 *  France's overseas departments are France, with their own tax rates, and wait for their own reading; St. Martin,
 *  St. Helena and Montserrat are left out while their names are also places elsewhere (Saint-Martin-d'Hères, St. Helena
 *  in Napa, Montserrat by Barcelona). */
const LIST = `AD:EUR AE:AED AF:AFN AG:XCD AI:XCD AL:ALL AM:AMD AO:AOA AR:ARS AT:EUR AU:AUD AW:AWG AZ:AZN BA:BAM BB:BBD BD:BDT BE:EUR BF:XOF BG:EUR BH:BHD BI:BIF BJ:XOF BM:BMD BN:BND BO:BOB BR:BRL BS:BSD BT:BTN BW:BWP BY:BYN BZ:BZD
CA:CAD CD:CDF CF:XAF CG:XAF CH:CHF CI:XOF CL:CLP CM:XAF CN:CNY CO:COP CR:CRC CU:CUP CV:CVE CW:XCG CY:EUR CZ:CZK DE:EUR DJ:DJF DK:DKK DM:XCD DO:DOP DZ:DZD EC:USD EE:EUR EG:EGP ER:ERN ES:EUR ET:ETB FI:EUR FJ:FJD FM:USD FR:EUR
GA:XAF GB:GBP GD:XCD GE:GEL GH:GHS GM:GMD GN:GNF GQ:XAF GR:EUR GT:GTQ GW:XOF GY:GYD HK:HKD HN:HNL HR:EUR HT:HTG HU:HUF ID:IDR IE:EUR IL:ILS IN:INR IQ:IQD IR:IRR IS:ISK IT:EUR JM:JMD JO:JOD JP:JPY KE:KES KG:KGS KH:KHR KI:AUD
KM:KMF KN:XCD KP:KPW KR:KRW KW:KWD KY:KYD KZ:KZT LA:LAK LB:LBP LC:XCD LI:CHF LK:LKR LR:LRD LS:LSL LT:EUR LU:EUR LV:EUR LY:LYD MA:MAD MC:EUR MD:MDL ME:EUR MG:MGA MH:USD MK:MKD ML:XOF MM:MMK MN:MNT MO:MOP MR:MRU MT:EUR MU:MUR
MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN NA:NAD NE:XOF NG:NGN NI:NIO NL:EUR NO:NOK NP:NPR NR:AUD NZ:NZD OM:OMR PA:PAB PE:PEN PG:PGK PH:PHP PK:PKR PL:PLN PS:ILS PT:EUR PW:USD PY:PYG QA:QAR RO:RON RS:RSD RU:RUB RW:RWF SA:SAR
SB:SBD SC:SCR SD:SDG SE:SEK SG:SGD SI:EUR SK:EUR SL:SLE SM:EUR SN:XOF SO:SOS SR:SRD SS:SSP ST:STN SV:USD SY:SYP SZ:SZL TD:XAF TG:XOF TH:THB TJ:TJS TL:USD TM:TMT TN:TND TO:TOP TR:TRY TT:TTD TV:AUD TW:TWD TZ:TZS UA:UAH
UG:UGX UY:UYU UZ:UZS VA:EUR VC:XCD VE:VES VN:VND VU:VUV WS:WST XK:EUR YE:YER ZA:ZAR ZM:ZMW ZW:ZWG
BQ:USD FK:FKP FO:DKK GG:GBP GI:GIP GL:DKK IM:GBP JE:GBP NC:XPF PF:XPF SX:XCG TC:USD VG:USD`.split(/\s+/).map(x => x.split(":") as [string, string]);

/** The name shown where CLDR's is not the everyday one, and the other names people type. */
const SHOWN: Record<string, string> = { HK: "Hong Kong", MO: "Macau", CD: "DR Congo", CG: "Republic of the Congo", MM: "Myanmar", BA: "Bosnia and Herzegovina", TT: "Trinidad and Tobago", AG: "Antigua and Barbuda",
  XK: "Kosovo", KN: "Saint Kitts and Nevis", LC: "Saint Lucia", VC: "Saint Vincent and the Grenadines", ST: "São Tomé and Príncipe", PS: "Palestine", CI: "Côte d'Ivoire", TR: "Turkey" };
const ALSO: Record<string, string[]> = {
  CD: ["democratic republic of the congo", "democratic republic of congo", "dr congo", "drc", "congo-kinshasa", "kinshasa", "刚果民主共和国", "民主刚果"], CG: ["republic of the congo", "congo-brazzaville", "brazzaville", "刚果共和国"],
  CI: ["ivory coast", "cote d'ivoire", "cote divoire", "科特迪瓦", "象牙海岸"], CZ: ["czech republic", "czechia", "捷克"], TR: ["turkey", "turkiye", "土耳其"], MM: ["myanmar", "burma", "缅甸"], MK: ["north macedonia", "macedonia", "北马其顿", "马其顿"],
  SZ: ["eswatini", "swaziland", "斯威士兰"], CV: ["cape verde", "cabo verde", "佛得角"], TL: ["timor-leste", "east timor", "东帝汶"], PS: ["palestine", "palestinian territories", "west bank", "巴勒斯坦"], VA: ["vatican city", "vatican", "holy see", "梵蒂冈"],
  GB: ["united kingdom", "uk", "u.k.", "great britain", "britain", "england", "scotland", "wales", "northern ireland", "英国"], AE: ["united arab emirates", "uae", "u.a.e.", "dubai", "abu dhabi", "阿联酋", "迪拜"], KR: ["south korea", "republic of korea", "韩国", "南韩"],
  KP: ["north korea", "朝鲜"], RU: ["russia", "russian federation", "俄罗斯"], LA: ["laos", "lao pdr", "老挝"], SY: ["syria", "叙利亚"], IR: ["iran", "伊朗"], BO: ["bolivia", "玻利维亚"], VE: ["venezuela", "委内瑞拉"], TZ: ["tanzania", "坦桑尼亚"],
  MD: ["moldova", "摩尔多瓦"], BN: ["brunei", "文莱"], VN: ["vietnam", "viet nam", "越南"], BA: ["bosnia and herzegovina", "bosnia & herzegovina", "bosnia", "波黑", "波斯尼亚"], TT: ["trinidad and tobago", "trinidad & tobago", "trinidad"],
  AG: ["antigua and barbuda", "antigua & barbuda", "antigua"], KN: ["saint kitts and nevis", "st. kitts and nevis", "st kitts and nevis", "st kitts", "saint kitts"], LC: ["saint lucia", "st. lucia", "st lucia"],
  VC: ["saint vincent and the grenadines", "st. vincent and the grenadines", "st vincent", "saint vincent"], ST: ["sao tome and principe", "sao tome"], FM: ["micronesia", "密克罗尼西亚"], GM: ["gambia", "the gambia", "冈比亚"], BS: ["bahamas", "the bahamas", "巴哈马"],
  VG: ["british virgin islands", "bvi", "b.v.i.", "tortola"], TC: ["turks and caicos", "turks & caicos"], SX: ["sint maarten", "st maarten", "st. maarten", "saint maarten"], PF: ["french polynesia", "tahiti", "大溪地"],
  BQ: ["caribbean netherlands", "bonaire", "sint eustatius"], FO: ["faroe islands", "faroes", "faroe"], FK: ["falkland islands", "falklands"], JE: ["jersey", "bailiwick of jersey"], GG: ["guernsey", "bailiwick of guernsey"],
  HK: ["hong kong", "香港", "kowloon", "九龙", "九龍"], MO: ["macau", "macao", "澳门", "澳門"], TW: ["taiwan", "台湾", "臺灣", "台灣", "taipei", "台北"], CN: ["china", "mainland china", "prc", "中国", "中國", "大陆", "内地"], XK: ["kosovo", "科索沃"],
  // Georgia is also a US state: the country only by its cities, its Chinese name, or said outright
  GE: ["tbilisi", "batumi", "kutaisi", "republic of georgia", "georgia (country)", "格鲁吉亚", "第比利斯"], JO: ["jordan", "amman", "约旦"], LB: ["lebanon", "beirut", "黎巴嫩"], NL: ["netherlands", "the netherlands", "holland", "荷兰"],
  PH: ["philippines", "the philippines", "菲律宾"], DO: ["dominican republic", "多米尼加共和国", "多米尼加"], DM: ["dominica", "多米尼克"], SD: ["sudan", "苏丹"], SS: ["south sudan", "南苏丹"], GN: ["guinea", "几内亚"], GW: ["guinea-bissau", "guinea bissau", "几内亚比绍"],
  GQ: ["equatorial guinea", "赤道几内亚"], PG: ["papua new guinea", "巴布亚新几内亚"], NE: ["niger", "尼日尔"], NG: ["nigeria", "尼日利亚"], IE: ["ireland", "republic of ireland", "爱尔兰"], IN: ["india", "印度"], ID: ["indonesia", "印度尼西亚", "印尼"],
  MX: ["mexico", "墨西哥"], SA: ["saudi arabia", "saudi", "ksa", "沙特阿拉伯", "沙特"], ZA: ["south africa", "南非"], NZ: ["new zealand", "新西兰", "纽西兰"], AU: ["australia", "澳大利亚", "澳洲"], JP: ["japan", "日本"], SG: ["singapore", "新加坡"], MY: ["malaysia", "马来西亚"],
};
/** Big cities abroad that the registry's list of cities (src/forms/world.ts) doesn't hold, by country: each places a
 *  text in its country and is its city, as the names in CITY_ALIASES below do. Until 2026-12-09 "Osaka", "Busan", "New
 *  Delhi", 新北市, "Medellín" and "Accra" were read as US addresses (the federal steps, an IRS EIN), and "Porto Alegre" as
 *  Porto, Portugal; until that afternoon "Brno", "Sarajevo", "Tirana", "Mombasa" and 13 more were too. Until Dec 10 so
 *  were 130 capitals and big cities in 85 more countries ("Reykjavik", "Ulaanbaatar", "Phnom Penh", "Bamako", "Jaipur",
 *  "Nuuk"), and "Port of Spain" was Spain. Only names no town in the United States goes by: a bare
 *  "Moscow" may be Idaho, "Lima" Ohio, "Delhi" New York, "Riga" New York,
 *  "Palermo" Maine, "Odessa" Texas, "Calcutta" Ohio, "Bombay" New York, "Madras" Oregon, "Belgrade" Montana,
 *  "Montevideo" Minnesota, "Brisbane" California, "Malmö" Nebraska, "Ghent" New York and "Málaga" New Jersey, so those
 *  wait for their country, as "Dresden", "Genoa", "Venice", "Leeds", "Belfast" and "Wellington" do. Nor a name that is
 *  also a dish, a drink or a word ("Kobe", "Kiev", "Bologna", "Bordeaux", "Sapporo", "Cali", "Sofia"), nor one that two
 *  countries share (Hyderabad, Cartagena, Córdoba, La Paz, Lagos, Perth). So "Havana", "Kingston", "Nassau", "Panama
 *  City", "San José", "Freetown", "Monrovia", "Victoria", "Moroni", "Roseau" and "Algiers" (a New Orleans neighbourhood)
 *  wait too, and "Shiraz", "Bursa", "Kazan", "Praia" and "Male" are words. In Chinese, a name that sits inside everyday
 *  words is left out: 台中 (平台中), 京都 (北京都), 桃园, 里加, 塔林, 金边 (金边眼镜), 万象 (包罗万象); and so is one that holds its
 *  country's name and a suffix the reader would keep as the city (危地马拉城 would be 城). */
export const ABROAD_CITIES: Record<string, Record<string, string>> = {
  JP: { osaka: "Osaka", "大阪": "Osaka", kyoto: "Kyoto", yokohama: "Yokohama", "横滨": "Yokohama", "横浜": "Yokohama", nagoya: "Nagoya", "名古屋": "Nagoya", fukuoka: "Fukuoka", "福冈": "Fukuoka" },
  KR: { busan: "Busan", "釜山": "Busan", incheon: "Incheon", "仁川": "Incheon", daegu: "Daegu", "大邱": "Daegu",
    // in Korean: until 2026-12-09 (bug hunt) 서울 alone was read as no country, and so as a US filer
    "서울": "Seoul", "서울특별시": "Seoul", "서울시": "Seoul", "부산": "Busan", "부산광역시": "Busan", "인천": "Incheon", "대구": "Daegu", "대전": "Daejeon", "광주": "Gwangju", "울산": "Ulsan" },
  IN: { "new delhi": "New Delhi", "新德里": "New Delhi", mumbai: "Mumbai", "孟买": "Mumbai", bengaluru: "Bengaluru", bangalore: "Bengaluru", "班加罗尔": "Bengaluru", chennai: "Chennai", "金奈": "Chennai",
    kolkata: "Kolkata", "加尔各答": "Kolkata", pune: "Pune", ahmedabad: "Ahmedabad", gurugram: "Gurugram", gurgaon: "Gurugram", noida: "Noida", jaipur: "Jaipur", "斋浦尔": "Jaipur", lucknow: "Lucknow", "勒克瑙": "Lucknow", chandigarh: "Chandigarh", "昌迪加尔": "Chandigarh", indore: "Indore", "印多尔": "Indore", surat: "Surat", nagpur: "Nagpur", "那格浦尔": "Nagpur" },
  PK: { karachi: "Karachi", "卡拉奇": "Karachi", lahore: "Lahore", "拉合尔": "Lahore", islamabad: "Islamabad", "伊斯兰堡": "Islamabad", peshawar: "Peshawar", "白沙瓦": "Peshawar", faisalabad: "Faisalabad", "费萨拉巴德": "Faisalabad", rawalpindi: "Rawalpindi", "拉瓦尔品第": "Rawalpindi", multan: "Multan", "木尔坦": "Multan" },
  BD: { dhaka: "Dhaka", "达卡": "Dhaka", chittagong: "Chattogram", chattogram: "Chattogram", "吉大港": "Chattogram" }, NP: { kathmandu: "Kathmandu", "加德满都": "Kathmandu" }, LK: { colombo: "Colombo", "科伦坡": "Colombo" },
  VN: { hanoi: "Hanoi", "ha noi": "Hanoi", "河内": "Hanoi", "da nang": "Da Nang", "岘港": "Da Nang" },
  TH: { "chiang mai": "Chiang Mai", "清迈": "Chiang Mai", phuket: "Phuket", "普吉": "Phuket", pattaya: "Pattaya", "芭提雅": "Pattaya" },
  ID: { surabaya: "Surabaya", bandung: "Bandung", denpasar: "Denpasar", yogyakarta: "Yogyakarta", "日惹": "Yogyakarta", medan: "Medan", "棉兰": "Medan" }, PH: { cebu: "Cebu", "宿务": "Cebu", "quezon city": "Quezon City", davao: "Davao" },
  MY: { "johor bahru": "Johor Bahru", penang: "Penang", "槟城": "Penang", "kota kinabalu": "Kota Kinabalu", "亚庇": "Kota Kinabalu", kuching: "Kuching", "古晋": "Kuching", ipoh: "Ipoh", "怡保": "Ipoh" },
  TW: { taichung: "Taichung", "台中市": "Taichung", tainan: "Tainan", "台南市": "Tainan", hsinchu: "Hsinchu", "新竹": "Hsinchu", taoyuan: "Taoyuan", "new taipei": "New Taipei", "新北市": "New Taipei" },
  IR: { tehran: "Tehran", "德黑兰": "Tehran", isfahan: "Isfahan", esfahan: "Isfahan", "伊斯法罕": "Isfahan", "设拉子": "Shiraz", mashhad: "Mashhad", "马什哈德": "Mashhad", tabriz: "Tabriz", "大不里士": "Tabriz" }, IQ: { baghdad: "Baghdad", "巴格达": "Baghdad", erbil: "Erbil", basra: "Basra", mosul: "Mosul", "摩苏尔": "Mosul" }, AF: { kabul: "Kabul", "喀布尔": "Kabul", herat: "Herat", "赫拉特": "Herat" }, SY: { "大马士革": "Damascus" },
  GH: { accra: "Accra", "阿克拉": "Accra", kumasi: "Kumasi", "库马西": "Kumasi" }, ET: { "addis ababa": "Addis Ababa", "亚的斯亚贝巴": "Addis Ababa" }, TZ: { "dar es salaam": "Dar es Salaam", "达累斯萨拉姆": "Dar es Salaam" },
  UG: { kampala: "Kampala", "坎帕拉": "Kampala" }, RW: { kigali: "Kigali", "基加利": "Kigali" }, NG: { abuja: "Abuja", "阿布贾": "Abuja", "port harcourt": "Port Harcourt", "哈科特港": "Port Harcourt", ibadan: "Ibadan", "伊巴丹": "Ibadan", kano: "Kano" }, SN: { dakar: "Dakar", "达喀尔": "Dakar" }, AO: { luanda: "Luanda", "罗安达": "Luanda" },
  ZA: { "cape town": "Cape Town", "开普敦": "Cape Town", durban: "Durban", "德班": "Durban", pretoria: "Pretoria", "比勒陀利亚": "Pretoria" }, TN: { tunis: "Tunis" }, SD: { khartoum: "Khartoum", "喀土穆": "Khartoum" },
  ZW: { harare: "Harare", "哈拉雷": "Harare" }, ZM: { lusaka: "Lusaka", "卢萨卡": "Lusaka" }, CI: { abidjan: "Abidjan", "阿比让": "Abidjan" },
  MA: { marrakech: "Marrakech", marrakesh: "Marrakech", "马拉喀什": "Marrakech", rabat: "Rabat", "拉巴特": "Rabat" },
  CO: { medellin: "Medellín", "麦德林": "Medellín", barranquilla: "Barranquilla" }, EC: { quito: "Quito", "基多": "Quito", guayaquil: "Guayaquil", "瓜亚基尔": "Guayaquil" }, VE: { caracas: "Caracas", "加拉加斯": "Caracas", maracaibo: "Maracaibo", "马拉开波": "Maracaibo" },
  PY: { asuncion: "Asunción", "亚松森": "Asunción" },
  BR: { "rio de janeiro": "Rio de Janeiro", "里约热内卢": "Rio de Janeiro", brasilia: "Brasília", "巴西利亚": "Brasília", "belo horizonte": "Belo Horizonte", recife: "Recife", "porto alegre": "Porto Alegre",
    curitiba: "Curitiba", fortaleza: "Fortaleza", manaus: "Manaus" },
  HN: { tegucigalpa: "Tegucigalpa" }, NI: { managua: "Managua" }, HT: { "port-au-prince": "Port-au-Prince" },
  // in Chinese only, where the name in Latin letters is also a US town's (Ottawa, Illinois; Brisbane, California)
  CA: { calgary: "Calgary", "卡尔加里": "Calgary", winnipeg: "Winnipeg", "温尼伯": "Winnipeg", mississauga: "Mississauga", "密西沙加": "Mississauga", "渥太华": "Ottawa", "埃德蒙顿": "Edmonton",
    "本拿比": "Burnaby", "万锦": "Markham" },
  AU: { canberra: "Canberra", "堪培拉": "Canberra", "布里斯班": "Brisbane", "阿德莱德": "Adelaide" },
  PL: { gdansk: "Gdańsk", "格但斯克": "Gdańsk", wroclaw: "Wrocław", poznan: "Poznań", lodz: "Łódź", katowice: "Katowice", "卡托维兹": "Katowice" }, GR: { thessaloniki: "Thessaloniki", "塞萨洛尼基": "Thessaloniki", heraklion: "Heraklion", iraklion: "Heraklion", patras: "Patras", "帕特雷": "Patras" },
  ES: { bilbao: "Bilbao", "毕尔巴鄂": "Bilbao", zaragoza: "Zaragoza" }, FR: { toulouse: "Toulouse", "图卢兹": "Toulouse", lille: "Lille", strasbourg: "Strasbourg", "斯特拉斯堡": "Strasbourg", nantes: "Nantes" },
  // 2026-12-23: Linz, Salzburg and Basel, each checked against the Census Bureau's 2025 Gazetteer (every place and every
  // county subdivision, www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer): no US town goes by any of the
  // three. Left out by the same list: Lausanne (a township in Pennsylvania), Adelaide (a township in North Dakota) and
  // Puebla (La Puebla, New Mexico); and Cork, which is a word.
  AT: { linz: "Linz", "林茨": "Linz", salzburg: "Salzburg", "萨尔茨堡": "Salzburg" }, CH: { basel: "Basel", "巴塞尔": "Basel" },
  DE: { leipzig: "Leipzig", "莱比锡": "Leipzig" }, NL: { eindhoven: "Eindhoven", "埃因霍温": "Eindhoven" }, RO: { bucharest: "Bucharest", "布加勒斯特": "Bucharest", cluj: "Cluj-Napoca", "克卢日-纳波卡": "Cluj-Napoca", timisoara: "Timișoara", "蒂米什瓦拉": "Timișoara" }, HR: { zagreb: "Zagreb", "萨格勒布": "Zagreb", dubrovnik: "Dubrovnik", "杜布罗夫尼克": "Dubrovnik" }, SI: { ljubljana: "Ljubljana" },
  SK: { bratislava: "Bratislava", "布拉迪斯拉发": "Bratislava", kosice: "Košice", "科希策": "Košice" }, EE: { tallinn: "Tallinn", tartu: "Tartu", "塔尔图": "Tartu" }, LT: { vilnius: "Vilnius", "维尔纽斯": "Vilnius", kaunas: "Kaunas", "考纳斯": "Kaunas" }, BY: { minsk: "Minsk", "明斯克": "Minsk" },
  UA: { kyiv: "Kyiv", "基辅": "Kyiv", kharkiv: "Kharkiv", lviv: "Lviv", odesa: "Odesa", dnipro: "Dnipro" }, AM: { yerevan: "Yerevan", "埃里温": "Yerevan" }, AZ: { baku: "Baku", "巴库": "Baku" },
  KZ: { almaty: "Almaty", "阿拉木图": "Almaty", astana: "Astana", "阿斯塔纳": "Astana" }, UZ: { tashkent: "Tashkent", "塔什干": "Tashkent", samarkand: "Samarkand", samarqand: "Samarkand", "撒马尔罕": "Samarkand", bukhara: "Bukhara", "布哈拉": "Bukhara" }, RU: { novosibirsk: "Novosibirsk", yekaterinburg: "Yekaterinburg", "莫斯科": "Moscow", sochi: "Sochi", "索契": "Sochi", vladivostok: "Vladivostok", "符拉迪沃斯托克": "Vladivostok", "海参崴": "Vladivostok" },
  CZ: { brno: "Brno", "布尔诺": "Brno", ostrava: "Ostrava", "俄斯特拉发": "Ostrava" }, HU: { debrecen: "Debrecen", "德布勒森": "Debrecen" },
  RS: { "novi sad": "Novi Sad", "诺维萨德": "Novi Sad" },
  BA: { sarajevo: "Sarajevo", "萨拉热窝": "Sarajevo", mostar: "Mostar", "莫斯塔尔": "Mostar" }, MK: { skopje: "Skopje", "斯科普里": "Skopje" }, AL: { tirana: "Tirana", tirane: "Tirana", "地拉那": "Tirana" },
  MD: { chisinau: "Chișinău", "基希讷乌": "Chișinău" }, FI: { tampere: "Tampere", "坦佩雷": "Tampere" }, KE: { mombasa: "Mombasa", "蒙巴萨": "Mombasa" },
  IS: { reykjavik: "Reykjavik", "雷克雅未克": "Reykjavik" }, MN: { ulaanbaatar: "Ulaanbaatar", "ulan bator": "Ulaanbaatar", "乌兰巴托": "Ulaanbaatar" },
  KH: { "phnom penh": "Phnom Penh", "siem reap": "Siem Reap", "暹粒": "Siem Reap" }, LA: { vientiane: "Vientiane" }, MM: { yangon: "Yangon", "仰光": "Yangon" },
  BT: { thimphu: "Thimphu", "廷布": "Thimphu" }, KG: { bishkek: "Bishkek", "比什凯克": "Bishkek" }, TJ: { dushanbe: "Dushanbe", "杜尚别": "Dushanbe" }, TM: { ashgabat: "Ashgabat", "阿什哈巴德": "Ashgabat" },
  MT: { valletta: "Valletta", "瓦莱塔": "Valletta" }, CY: { nicosia: "Nicosia", "尼科西亚": "Nicosia", limassol: "Limassol" }, LI: { vaduz: "Vaduz" }, ME: { podgorica: "Podgorica", "波德戈里察": "Podgorica" },
  BG: { plovdiv: "Plovdiv", "普罗夫迪夫": "Plovdiv" }, TR: { adana: "Adana", gaziantep: "Gaziantep", bodrum: "Bodrum", "博德鲁姆": "Bodrum" }, LY: { benghazi: "Benghazi", "班加西": "Benghazi" },
  SO: { mogadishu: "Mogadishu", "摩加迪沙": "Mogadishu" }, ER: { asmara: "Asmara", "阿斯马拉": "Asmara" }, BI: { bujumbura: "Bujumbura" }, CD: { lubumbashi: "Lubumbashi" },
  GA: { libreville: "Libreville", "利伯维尔": "Libreville" }, CM: { yaounde: "Yaoundé", "雅温得": "Yaoundé", douala: "Douala", "杜阿拉": "Douala" }, CF: { bangui: "Bangui" },
  TD: { "n'djamena": "N'Djamena", ndjamena: "N'Djamena", "恩贾梅纳": "N'Djamena" }, NE: { niamey: "Niamey", "尼亚美": "Niamey" }, BF: { ouagadougou: "Ouagadougou", "瓦加杜古": "Ouagadougou" },
  ML: { bamako: "Bamako", "巴马科": "Bamako" }, MR: { nouakchott: "Nouakchott", "努瓦克肖特": "Nouakchott" }, GN: { conakry: "Conakry", "科纳克里": "Conakry" }, TG: { lome: "Lomé" },
  BJ: { cotonou: "Cotonou", "科托努": "Cotonou" }, MZ: { maputo: "Maputo", "马普托": "Maputo" }, MW: { lilongwe: "Lilongwe", "利隆圭": "Lilongwe" }, BW: { gaborone: "Gaborone", "哈博罗内": "Gaborone" },
  NA: { windhoek: "Windhoek", "温得和克": "Windhoek" }, LS: { maseru: "Maseru", "马塞卢": "Maseru" }, SZ: { mbabane: "Mbabane", "姆巴巴内": "Mbabane" },
  MG: { antananarivo: "Antananarivo", "塔那那利佛": "Antananarivo" }, GW: { bissau: "Bissau" }, GM: { banjul: "Banjul", "班珠尔": "Banjul" }, GQ: { malabo: "Malabo", "马拉博": "Malabo" },
  TT: { "port of spain": "Port of Spain" }, GT: { "guatemala city": "Guatemala City", "ciudad de guatemala": "Guatemala City" },
  BZ: { "belize city": "Belize City" }, SR: { paramaribo: "Paramaribo", "帕拉马里博": "Paramaribo" },
  PE: { arequipa: "Arequipa", "阿雷基帕": "Arequipa", cusco: "Cusco", "库斯科": "Cusco" }, BO: { "santa cruz de la sierra": "Santa Cruz de la Sierra" }, FJ: { suva: "Suva", "苏瓦": "Suva" },
  PG: { "port moresby": "Port Moresby", "莫尔兹比港": "Port Moresby" }, WS: { apia: "Apia", "阿皮亚": "Apia" }, TO: { "nuku'alofa": "Nuku'alofa", nukualofa: "Nuku'alofa", "努库阿洛法": "Nuku'alofa" },
  VU: { "port vila": "Port Vila", "维拉港": "Port Vila" }, SB: { honiara: "Honiara", "霍尼亚拉": "Honiara" }, OM: { salalah: "Salalah", "塞拉莱": "Salalah" }, YE: { "sana'a": "Sana'a", sanaa: "Sana'a" },
  XK: { pristina: "Pristina", prishtina: "Pristina", "普里什蒂纳": "Pristina" },
  BN: { "bandar seri begawan": "Bandar Seri Begawan", "斯里巴加湾": "Bandar Seri Begawan" }, TL: { dili: "Dili", "帝力": "Dili" }, KP: { pyongyang: "Pyongyang", "平壤": "Pyongyang" }, SS: { juba: "Juba" },
  PS: { ramallah: "Ramallah", "拉姆安拉": "Ramallah" }, GL: { nuuk: "Nuuk", "努克": "Nuuk" }, FO: { torshavn: "Tórshavn" }, NC: { noumea: "Nouméa", "努美阿": "Nouméa" },
  PF: { papeete: "Papeete", "帕皮提": "Papeete" }, JE: { "st helier": "St Helier", "st. helier": "St Helier", "saint helier": "St Helier" }, GG: { "st peter port": "St Peter Port", "st. peter port": "St Peter Port", "saint peter port": "St Peter Port" },
  AW: { oranjestad: "Oranjestad" }, CW: { willemstad: "Willemstad" }, BQ: { kralendijk: "Kralendijk" }, LC: { castries: "Castries" }, KN: { basseterre: "Basseterre" },
  AD: { "andorra la vella": "Andorra la Vella" }, UY: { "punta del este": "Punta del Este" }, CU: { "la habana": "Havana" }, JM: { "montego bay": "Montego Bay" }, DO: { "punta cana": "Punta Cana" },
  MH: { majuro: "Majuro" }, FM: { palikir: "Palikir" }, TV: { funafuti: "Funafuti" }, DJ: { "djibouti city": "Djibouti City" },
  PW: { ngerulmud: "Ngerulmud" }, NR: { yaren: "Yaren" }, TC: { "cockburn town": "Cockburn Town" }, VG: { "road town": "Road Town" },
};
/** The names above that are a city, not the country: they place a text in the country, and they are its city. */
const CITY_ALIASES: Record<string, string> = { tbilisi: "Tbilisi", batumi: "Batumi", kutaisi: "Kutaisi", dubai: "Dubai", "abu dhabi": "Abu Dhabi", kinshasa: "Kinshasa", brazzaville: "Brazzaville", taipei: "Taipei", amman: "Amman",
  beirut: "Beirut", kowloon: "Kowloon", "台北": "Taipei", "迪拜": "Dubai", "第比利斯": "Tbilisi", "九龙": "Kowloon", "九龍": "Kowloon",
  // the cities the visa library's list names a country by (src/visas/countries.ts)
  seoul: "Seoul", "首尔": "Seoul", kaohsiung: "Kaohsiung", "高雄": "Kaohsiung", "阿布扎比": "Abu Dhabi",
  ...Object.assign({}, ...Object.values(ABROAD_CITIES)) };
/** First-level regions people write in place of the country: they place a text in the country and are not its name
 *  (isCountryName stays false for them). Dec 5, the jurisdiction sweep: "London, Ontario" was read as England and
 *  "Hamilton, ON" as a US address, and "Newcastle, New South Wales" took England's "wales". Victoria is left out: it is
 *  also a city in British Columbia and the Seychelles. Each carries the code the registry gives it ("CA-ON", "AU-NSW":
 *  src/forms/world.ts), for its own steps. */
const REGION_LIST: [code: string, names: string[]][] = [
  ["CA-ON", ["ontario", "安大略"]], ["CA-QC", ["quebec", "魁北克"]], ["CA-BC", ["british columbia", "不列颠哥伦比亚", "卑诗"]], ["CA-AB", ["alberta", "阿尔伯塔"]],
  ["CA-MB", ["manitoba", "曼尼托巴"]], ["CA-SK", ["saskatchewan", "萨斯喀彻温"]], ["CA-NS", ["nova scotia", "新斯科舍"]], ["CA-NB", ["new brunswick", "新不伦瑞克"]],
  ["CA-NL", ["newfoundland", "newfoundland and labrador", "纽芬兰"]], ["CA-PE", ["prince edward island", "爱德华王子岛"]], ["CA-YT", ["yukon", "育空"]],
  ["CA-NT", ["northwest territories"]], ["CA-NU", ["nunavut", "努纳武特"]],
  ["AU-NSW", ["new south wales", "新南威尔士"]], ["AU-QLD", ["queensland", "昆士兰"]], ["AU-TAS", ["tasmania", "塔斯马尼亚"]], ["AU-WA", ["western australia"]],
  ["AU-SA", ["south australia"]], ["AU-NT", ["northern territory"]], ["AU-ACT", ["australian capital territory"]],
];
const REGIONS: Record<string, string[]> = {};
for (const [code, names] of REGION_LIST) (REGIONS[code.slice(0, 2)] ??= []).push(...names);
/** A Canadian province's postal code, as the last part of an address ("Hamilton, ON", "Victoria, BC V8W 1P6"). NL, PE
 *  and NT are left out: they are also the Netherlands', Peru's and Australia's Northern Territory's. */
const PROVINCE_CODE = /^(on|bc|qc|ab|mb|sk|ns|nb|yt|nu)\.?(\s+[a-z]\d[a-z]\s?\d[a-z]\d)?$/i;
/** An Australian state's own short name, as the last part of an address, with its postcode or without ("Newcastle,
 *  NSW", "Geelong, VIC 3220"). WA, SA, NT and ACT are left out: they are also Washington's, South Africa's or Saudi
 *  Arabia's, the Northwest Territories' and a word. */
const STATE_CODE_AU = /^(nsw|qld|vic|tas)\.?(\s+\d{4})?$/i;
/** The codes left out above, read only where the address names its country: "Perth, WA, Australia", "Darwin, NT,
 *  Australia", "St. John's, NL, Canada", "Charlottetown, PE, Canada". */
const NAMED_CODE: Record<string, RegExp> = { AU: /^(wa|sa|nt|act)\.?(\s+\d{4})?$/i, CA: /^(nl|pe|nt)\.?(\s+[a-z]\d[a-z]\s?\d[a-z]\d)?$/i };
/** The region a part of an address names, by the code the registry gives it: "Ontario", "ON" and "ON K1P 1J1" are
 *  "CA-ON", "NSW" and 新南威尔士 "AU-NSW". With the country the address names ("AU", "CA"), its other codes too ("WA" is
 *  "AU-WA" beside "Australia"). undefined for any other part. */
export function provinceOf(part: string, country?: string): string | undefined {
  const t = plain(part ?? "").trim(), ca = PROVINCE_CODE.exec(t)?.[1], au = STATE_CODE_AU.exec(t)?.[1], more = country ? NAMED_CODE[country]?.exec(t)?.[1] : undefined;
  if (ca) return `CA-${ca.toUpperCase()}`;
  if (au) return `AU-${au.toUpperCase()}`;
  if (more) return `${country}-${more.toUpperCase()}`;
  return REGION_LIST.find(([, names]) => names.includes(t))?.[0];
}
/** The country a part of an address is a region of, by its name or its postal code: "Ontario", "BC", "NSW", 昆士兰. */
export function regionOf(part: string): AnyCountry | undefined {
  const code = provinceOf(part);
  return code ? anyCountry(code.slice(0, 2)) : undefined;
}
/** A city's Chinese name here, by its country and its English name ("CA", "Calgary": 卡尔加里); undefined where it has none. */
export const cityZh = (country: string, en: string): string | undefined =>
  Object.entries(ABROAD_CITIES[country] ?? {}).find(([n, c]) => c === en && /[^\x00-\x7f]/.test(n))?.[0] ?? Object.entries(WHOLE_ZH[country] ?? {}).find(([, c]) => c === en)?.[0];
/** Chinese names of cities abroad read only as the whole place a line gives, never inside other words, so they name no
 *  country inside a line: 京都 sits in 北京都, 台中 in 平台中, 南特 in 江南特色, 水原 in 污水原料 and 卡诺 in 卡诺拉油, and 汉堡
 *  is a burger, 札幌 a beer, 神户 a beef, 惠灵顿 a steak, 哈瓦那 a cigar, 阿达纳 a kebab, 黄金海岸 and 达尔文 a coast and a man.
 *  Until 2026-12-10 none of these started an account (在札幌开奶茶店), while 东京 and 大阪 did. Names two places share are
 *  left to ask: 奥克兰 (Auckland and Oakland), 珀斯 (Perth in Australia and in Scotland), 圣彼得堡 (and Florida's), 敖德萨
 *  (and Texas's), 哈利法克斯 (and England's), 维多利亚, and 泗水 and 万隆 (and towns in China). */
const WHOLE_ZH: Record<string, Record<string, string>> = {
  JP: { "札幌": "Sapporo", "神户": "Kobe", "神戶": "Kobe", "广岛": "Hiroshima", "廣島": "Hiroshima", "仙台": "Sendai", "那霸": "Naha", "奈良": "Nara", "京都": "Kyoto" },
  KR: { "济州": "Jeju", "濟州": "Jeju", "水原": "Suwon" },
  TW: { "台中": "Taichung", "臺中": "Taichung", "台南": "Tainan", "臺南": "Tainan", "基隆": "Keelung", "嘉义": "Chiayi", "嘉義": "Chiayi", "花莲": "Hualien", "花蓮": "Hualien" },
  ID: { "登巴萨": "Denpasar", "登巴薩": "Denpasar" }, MY: { "新山": "Johor Bahru" }, PH: { "达沃": "Davao", "達沃": "Davao", "奎松城": "Quezon City", "奎松": "Quezon City" },
  IN: { "浦那": "Pune" }, FR: { "里尔": "Lille", "里爾": "Lille", "南特": "Nantes" }, DE: { "汉堡": "Hamburg", "漢堡": "Hamburg" }, ES: { "萨拉戈萨": "Zaragoza", "薩拉戈薩": "Zaragoza" },
  PL: { "弗罗茨瓦夫": "Wrocław", "波兹南": "Poznań", "波茲南": "Poznań" }, RU: { "新西伯利亚": "Novosibirsk", "叶卡捷琳堡": "Yekaterinburg", "葉卡捷琳堡": "Yekaterinburg" },
  UA: { "哈尔科夫": "Kharkiv", "哈爾科夫": "Kharkiv", "利沃夫": "Lviv" }, CO: { "巴兰基亚": "Barranquilla", "巴蘭基亞": "Barranquilla" },
  BR: { "贝洛奥里藏特": "Belo Horizonte", "累西腓": "Recife", "阿雷格里港": "Porto Alegre", "愉港": "Porto Alegre", "库里蒂巴": "Curitiba", "库里提巴": "Curitiba", "福塔莱萨": "Fortaleza", "福塔雷萨": "Fortaleza", "马瑙斯": "Manaus", "瑪瑙斯": "Manaus" },
  CU: { "哈瓦那": "Havana" }, AU: { "霍巴特": "Hobart", "荷伯特": "Hobart", "黄金海岸": "Gold Coast", "黃金海岸": "Gold Coast", "达尔文": "Darwin", "達爾文": "Darwin" },
  NZ: { "惠灵顿": "Wellington", "威灵顿": "Wellington", "威靈頓": "Wellington", "基督城": "Christchurch", "皇后镇": "Queenstown", "皇后鎮": "Queenstown" },
  IQ: { "埃尔比勒": "Erbil", "巴士拉": "Basra" }, NG: { "卡诺": "Kano" }, CY: { "利马索尔": "Limassol" }, TR: { "阿达纳": "Adana", "加济安泰普": "Gaziantep" },
};
/** The city abroad a place written in Chinese is, where the whole place is one of the names above, alone, with 市 after
 *  it, or after its own country's name (札幌, 札幌市, 日本札幌): its country's code, its English name and its name as
 *  written. undefined for any other place, and for one after another country's name (日本汉堡). */
export function cityWhole(place: string): { code: string; en: string; said: string } | undefined {
  const all = (place ?? "").replace(/\s+/g, ""), city = /市$/.test(all), t = city ? all.slice(0, -1) : all;
  for (const [code, names] of Object.entries(WHOLE_ZH)) for (const [n, en] of Object.entries(names)) {
    if (!t.endsWith(n)) continue;
    const before = t.slice(0, -n.length);
    if (!before || (isCountryName(before) && countryNamed(before)?.code === code)) return { code, en, said: city ? `${n}市` : n };
  }
  return undefined;
}
/** A province's or state's Chinese name here, by its English name ("Ontario": 安大略省, "Queensland": 昆士兰州). */
export const regionZh = (en: string): string | undefined => {
  const r = REGION_LIST.find(([, names]) => names.includes(plain(en ?? "").trim())), zh = r?.[1].find(n => /[^\x00-\x7f]/.test(n));
  return zh ? zh + (/^CA-(YT|NT|NU)$/.test(r![0]) ? "" : r![0].startsWith("AU-") ? "州" : "省") : undefined;
};
/** A province or state named in Chinese inside a place written with no commas, the way an address there runs from the
 *  largest place down ("安大略省多伦多", "昆士兰州布里斯班"): its code, the name as written with 省 or 州 after it, and its
 *  English name ("Ontario"). The longest name wins, so 不列颠哥伦比亚 is British Columbia, not Colombia (哥伦比亚). */
export function regionWritten(s: string): { code: string; said: string; en: string } | undefined {
  let best: { code: string; said: string; en: string } | undefined, size = 0;
  for (const [code, names] of REGION_LIST) for (const n of names) if (/[^\x00-\x7f]/.test(n) && n.length > size && (s ?? "").includes(n)) {
    size = n.length; best = { code, said: new RegExp(`${n}[省州]?`).exec(s)![0], en: names[0].replace(/\b[a-z]/g, c => c.toUpperCase()) };
  }
  return best;
}
/** The city a name stands for when it is one of a country's city names here ("Tbilisi", 台北); undefined otherwise. */
export const cityAlias = (name: string): string | undefined => CITY_ALIASES[plain(name ?? "").trim()];
/** The city name in a text and the city it stands for, longest name first (for a Chinese place written without spaces:
 *  台湾台北, 日本大阪). */
export const cityAliasAt = (text: string): [name: string, city: string] | undefined => { const t = plain(text ?? ""); const k = Object.keys(CITY_ALIASES).sort((a, b) => b.length - a.length).find(n => /[a-z]/.test(n) ? new RegExp(`(?<![a-z])${esc(n)}(?![a-z])`).test(t) : t.includes(n)); return k ? [k, CITY_ALIASES[k]] : undefined; };
/** The city a text names by one of the names here, or undefined. */
export const cityAliasIn = (text: string): string | undefined => cityAliasAt(text)?.[1];
/** A text that is a country's name and nothing else ("Iceland", "the Netherlands", "Côte d'Ivoire", 冰岛). */
export const isCountryName = (text: string): boolean => { const t = plain(text ?? "").replace(/&/g, "and").replace(/\s*\(.*\)\s*$/, "").replace(/^the\s+/, "").trim(); const b = build(); return !!t && !CITY_ALIASES[t] && !b.regions.has(t) && b.names.some(([n]) => n === t || n === "the " + t); };
/** The languages Placetta speaks that are written in Latin letters (site/locale.js), besides English. */
const OTHER_LATIN = ["da", "nl", "fil", "fi", "fr", "de", "ha", "id", "it", "nb", "pt", "sw", "sv", "es", "tr", "vi"];
/** A first name that is also a country's French name (Maurice, Mauritius): read as the person, never as the country. */
const NOT_OTHER = new Set(["maurice"]);
let other: Map<string, AnyCountry> | null = null;
/** A country as written in another language Placetta speaks, or in its own: "España", "Deutschland", "Italia",
 *  "Österreich", "Nederland", "Pilipinas", "Việt Nam", "Alemania", "Allemagne", "Inggris". Read only as a whole part
 *  of a place, after its city ("Madrid, España"). Until 2026-12-10 those read as no place at all, so "Restaurante en
 *  Madrid, España" got no plan. Latin letters only; a name two countries share, one of four letters or fewer, and one
 *  that is the English name of another place (Georgia) are left out. */
export function countryInOtherWords(part: string): AnyCountry | undefined {
  if (!other) {
    const seen = new Map<string, Set<AnyCountry>>();
    for (const c of build().all) {
      if (!/^[A-Z]{2}$/.test(c.code) || c.code === "XK") continue;
      let own = ""; try { own = new Intl.Locale(`und-${c.code}`).maximize().language; } catch { /* no likely language */ }
      for (const l of [...OTHER_LATIN, own]) {
        let n = ""; try { n = new Intl.DisplayNames([l], { type: "region" }).of(c.code) ?? ""; } catch { continue; }
        const t = plain(n.replace(/\s*\(.*\)\s*$/, "")).trim();
        if (t.length <= 4 || !/^[a-z' .-]+$/.test(t) || NOT_BARE.has(t) || NOT_OTHER.has(t) || CITY_ALIASES[t] || build().regions.has(t)) continue;
        if (!seen.has(t)) seen.set(t, new Set()); seen.get(t)!.add(c);
      }
    }
    other = new Map([...seen].filter(([t, cs]) => cs.size === 1 && !build().names.some(([n, k]) => n === t && k !== [...cs][0])).map(([t, cs]) => [t, [...cs][0]]));
  }
  return other.get(plain(part ?? "").replace(/^the\s+/, "").trim());
}
/** Names that are only ever the country when said with these: a bare "Georgia" is the US state. */
const NOT_BARE = new Set(["georgia"]);

// NFC at the end puts Korean letters back together: NFD splits 서울 into its jamo, so until 2026-12-09 no name in Korean matched
// (a name in plain English letters has nothing to fold: most have none, and eight patterns over each of 5,000 took 12 ms)
const ENGLISH = /^[\x00-\x7f]*$/;
const plain = (s: string) => ENGLISH.test(s) ? s.toLowerCase() : s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[łŁ]/g, "l").replace(/[’‘]/g, "'").toLowerCase().normalize("NFC");
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const dn = (locale: string) => { try { return new Intl.DisplayNames([locale], { type: "region" }); } catch { return null; } };
/** Each country's name in English, Simplified and Traditional Chinese, as the Unicode CLDR has it. The server's build works
 *  them out and writes them in (scripts/build-agent.mjs, "code|English|简体|繁體;"): asking the runtime for three languages'
 *  names took 10 ms of every start. Anywhere else they are asked for here. */
declare const __COUNTRY_NAMES__: string | undefined;
export const countryNames = (): string => {
  const say = [dn("en"), dn("zh-Hans"), dn("zh-Hant")], of = (d: Intl.DisplayNames | null, code: string) => { try { return (code !== "XK" && d?.of(code)) || ""; } catch { return ""; } };
  return LIST.map(([code]) => [code, ...say.map(d => of(d, code))].join("|")).join(";");
};

const OWN_ZH = new Map<string, string[]>();
let built: { all: AnyCountry[]; names: [string, AnyCountry][]; regions: Set<string>; extra: [AnyCountry, string][]; extras: RegExp } | null = null;
/** Whether a text holds a name: a Latin one as a whole word, any other anywhere. */
const holds = (t: string, n: string) => {
  if (!/[a-z]/.test(n)) return t.includes(n);
  const letter = (c: string) => c >= "a" && c <= "z";   // a text is read in small letters, its accents off (plain)
  for (let i = t.indexOf(n); i >= 0; i = t.indexOf(n, i + 1)) if (!(i > 0 && letter(t[i - 1])) && !(i + n.length < t.length && letter(t[i + n.length]))) return true;
  return false;
};
function build() {
  if (built) return built;
  const said = new Map((typeof __COUNTRY_NAMES__ === "string" ? __COUNTRY_NAMES__ : countryNames()).split(";").map(r => { const [code, ...n] = r.split("|"); return [code, n]; }));
  const all: AnyCountry[] = [], names: [string, AnyCountry][] = [];
  const extra: [AnyCountry, string][] = [];
  for (const [code, currency] of LIST) {
    const [e, zs, zt] = said.get(code) ?? ["", "", ""];
    // "Hong Kong SAR China" and "中国香港特别行政区" are the region's formal names: the everyday one is shown
    const shown = SHOWN[code] ?? (e.replace(/\s*\(.*\)$/, "").replace(/ & /g, " and ").replace(/^St\. /, "Saint ") || code);
    const zh = (ALSO[code] ?? []).find(a => /[㐀-鿿]/.test(a)) ?? (zs || shown);
    const set = new Set<string>([shown, e, e.replace(/\s*\(.*\)$/, ""), e.replace(/ & /g, " and "), zs, zt, ...(ALSO[code] ?? []), ...Object.keys(ABROAD_CITIES[code] ?? {})].map(plain).filter(x => x && x !== plain(code) && !NOT_BARE.has(x)));
    const latin = [...set].filter(x => /[a-z]/.test(x)).sort((a, b) => b.length - a.length), cjk = [...set].filter(x => !/[a-z]/.test(x)).sort((a, b) => b.length - a.length);
    // the visa library's own way of writing this country (src/visas/countries.ts, typed by hand the same afternoon:
    // "Seoul", 刚果金, and what a name must not sit inside, 印度洋, 阿曼达): taken in whole, so the two never disagree
    const theirs = WORLD_COUNTRIES.find(x => x.code === code || (code === "MO" && x.code === "MAC"))?.names.source;
    // its regions place a text in it, read longest first with the names: "new south wales" before England's "wales"
    const regions = (REGIONS[code] ?? []).map(plain), rl = regions.filter(x => /[a-z]/.test(x)).sort((a, b) => b.length - a.length), rc = regions.filter(x => !/[a-z]/.test(x));
    // its pattern is made when it is asked for: most readings name one country, and making all 216 took 3 ms of every start
    let made: RegExp | undefined;
    const c: AnyCountry = { code, en: shown, zh, currency,
      get names() { return made ??= new RegExp([theirs ?? "", latin.length || rl.length ? `(?<![a-z])(?:${[...latin, ...rl].sort((a, b) => b.length - a.length).map(esc).join("|")})(?![a-z])` : "", ...[...cjk, ...rc].map(esc)].filter(Boolean).join("|") || "(?!)", "i"); } };
    all.push(c);
    OWN_ZH.set(code, [...new Set([zs, zt, ...(ALSO[code] ?? [])].map(plain))].filter(x => /[㐀-鿿]/.test(x)).sort((a, b) => b.length - a.length));
    for (const n of [...set, ...regions]) names.push([n, c]);
    if (theirs) extra.push([c, theirs]);
  }
  // the longest name first: "papua new guinea" before "guinea", "south sudan" before "sudan", 多米尼加共和国 before 多米尼加
  names.sort((a, b) => b[0].length - a[0].length);
  return (built = { all, names, regions: new Set(Object.values(REGIONS).flat().map(plain)), extra, extras: late(extra.map(([, x]) => x).join("|"), "i") });
}

/** Every country but the United States. */
export const allCountries = (): AnyCountry[] => build().all;
/** A country's own names in Chinese, in both scripts and as Taiwan and Hong Kong write them (CLDR's zh-Hans and
 *  zh-Hant, and the ones added by hand), the longest first: never a region's or a city's name, which its names pattern
 *  holds too. */
export const countryZhNames = (code: string): string[] => (build(), OWN_ZH.get(code) ?? []);
export const anyCountry = (code: string): AnyCountry | undefined => build().all.find(c => c.code === code);
/** Names that hold a country's and are somewhere else: New Mexico is a US state, Inner Mongolia a region of China, the
 *  Indian Ocean an ocean, American Samoa a US territory (not Samoa), and New Jersey's own names hold Jersey's (Jersey
 *  City, the Jersey Shore, North and South Jersey). Taken out before a text is read for a country, here and by the visa
 *  reader (src/visas/index.ts). */
export const HOLDS_A_COUNTRY = /new mexico|新墨西哥|inner mongolia|内蒙古|indian ocean|印度洋|american samoa|美属萨摩亚|new jersey|jersey (city|shore|village)|(north|south|central) jersey/gi;
/** The country a text names, by the longest name in it ("Papua New Guinea" is not Guinea; 印度尼西亚 is not 印度).
 *  A Latin name is a whole word; a text is read with its accents off. undefined when it names none. */
export function countryNamed(text: string): AnyCountry | undefined {
  const t = plain(text ?? "").replace(HOLDS_A_COUNTRY, " ");
  if (!t.trim()) return undefined;
  const b = build();
  // the longest name wins; a name only the visa library's pattern knows ("Seoul") comes after
  for (const [n, c] of b.names) if (holds(t, n)) {
    // 中国香港, "Macau, China": the region named beside the country is the place
    if (c.code === "CN") { const region = b.all.find(x => (x.code === "HK" || x.code === "MO" || x.code === "TW") && x.names.test(t)); if (region) return region; }
    return c;
  }
  // (one test for all of them first: a US address names none, and pays for one)
  if (b.extras.test(t)) for (const [c, x] of b.extra) if (new RegExp(x, "i").test(t)) return c;
  return undefined;
}
