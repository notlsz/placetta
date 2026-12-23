/* Every country a person can name (2026-12-03). Until now the visa library knew only the countries the forms library
   files in, plus twelve more; a question about any other ("a work visa for Kazakhstan", "hire in Taiwan") found no
   place in its words, fell back to where the business is, and was answered with that country's routes. A wrong
   country's routes is the worst answer there is, so every country is named here: a question about one is understood
   as that country, and where the library holds no verified route for it the answer says so (src/visas/index.ts).

   Order matters where one name sits inside another: the longer name comes first ("South Sudan" before "Sudan",
   "Papua New Guinea" before "Guinea"). `more` is extra ways people write it. Chinese names are Simplified; the app
   converts for Traditional. Codes are ISO 3166-1 alpha-2, except the forms library's own "MAC" for Macau. */
export type WorldCountry = { code: string; en: string; zh: string; names: RegExp };

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const C = (code: string, en: string, zh: string, more?: string): WorldCountry =>
  ({ code, en, zh, names: new RegExp(`\\b${esc(en)}\\b|${zh}${more ? "|" + more : ""}`, "i") });

export const WORLD_COUNTRIES: WorldCountry[] = [
  // names that contain another country's name, first
  C("KP", "North Korea", "朝鲜", "\\bdprk\\b|北韩"), C("SS", "South Sudan", "南苏丹"), C("PG", "Papua New Guinea", "巴布亚新几内亚"),
  C("GQ", "Equatorial Guinea", "赤道几内亚"), C("GW", "Guinea-Bissau", "几内亚比绍", "\\bguinea bissau\\b"),
  C("CD", "Democratic Republic of the Congo", "刚果民主共和国", "\\bdr congo\\b|\\bdrc\\b|\\bcongo[- ]kinshasa\\b|刚果（金）|刚果\\(金\\)|刚果金"),
  C("DO", "Dominican Republic", "多米尼加"), C("BY", "Belarus", "白俄罗斯"), C("SO", "Somalia", "索马里"), C("NE", "Niger", "尼日尔"),
  C("TL", "Timor-Leste", "东帝汶", "\\beast timor\\b"), C("TN", "Tunisia", "突尼斯"),   // 突尼斯 holds 尼斯 (Nice)
  C("MK", "North Macedonia", "北马其顿", "\\bmacedonia\\b|马其顿"),
  // territories with their own entry rules, checked 2026-12-21: "Caribbean Netherlands" holds "Netherlands", and a bare
  // "Jersey" is never New Jersey
  C("BQ", "Caribbean Netherlands", "荷属加勒比区", "\\bbonaire\\b|\\bsaba\\b|\\bsint eustatius\\b|博奈尔"),
  { code: "JE", en: "Jersey", zh: "泽西岛", names: /(?<!new )\bjersey\b(?! city)|泽西岛/i },
  C("AW", "Aruba", "阿鲁巴"), C("CW", "Curaçao", "库拉索", "\\bcuracao\\b"), C("SX", "Sint Maarten", "荷属圣马丁"),
  C("GG", "Guernsey", "根西岛"), C("FO", "Faroe Islands", "法罗群岛", "\\bfaroes?\\b"), C("GL", "Greenland", "格陵兰"),
  C("PF", "French Polynesia", "法属波利尼西亚", "\\btahiti\\b|大溪地"), C("NC", "New Caledonia", "新喀里多尼亚"),
  C("KY", "Cayman Islands", "开曼群岛"), C("BM", "Bermuda", "百慕大"),
  C("GI", "Gibraltar", "直布罗陀"), C("TC", "Turks and Caicos Islands", "特克斯和凯科斯群岛", "\\bturks (and|&) caicos\\b"),
  // Asia
  C("TW", "Taiwan", "台湾", "臺灣|\\btaipei\\b|台北|\\bkaohsiung\\b|高雄"), C("KR", "South Korea", "韩国", "\\bkorea\\b|\\bseoul\\b|首尔"),
  C("JP", "Japan", "日本"), C("MN", "Mongolia", "(?<!内)蒙古国?"), C("VN", "Vietnam", "越南", "\\bviet nam\\b"), C("TH", "Thailand", "泰国"),
  C("KH", "Cambodia", "柬埔寨"), C("LA", "Laos", "老挝", "\\blao pdr\\b"), C("MM", "Myanmar", "缅甸", "\\bburma\\b"), C("MY", "Malaysia", "马来西亚"),
  C("SG", "Singapore", "新加坡"), C("ID", "Indonesia", "印度尼西亚", "印尼"), C("PH", "Philippines", "菲律宾"), C("BN", "Brunei", "文莱"),
  C("IN", "India", "印度(?!尼西亚|洋)"), C("PK", "Pakistan", "巴基斯坦"), C("BD", "Bangladesh", "孟加拉国?"), C("LK", "Sri Lanka", "斯里兰卡"),
  C("NP", "Nepal", "尼泊尔"), C("BT", "Bhutan", "不丹"), C("MV", "Maldives", "马尔代夫"), C("AF", "Afghanistan", "阿富汗"),
  C("KZ", "Kazakhstan", "哈萨克斯坦"), C("UZ", "Uzbekistan", "乌兹别克斯坦"), C("KG", "Kyrgyzstan", "吉尔吉斯斯坦"), C("TJ", "Tajikistan", "塔吉克斯坦"),
  C("TM", "Turkmenistan", "土库曼斯坦"), C("AZ", "Azerbaijan", "阿塞拜疆"), C("AM", "Armenia", "亚美尼亚"),
  // Georgia the country only when it is plainly the country: the US state is the commoner meaning for these customers
  { code: "GE", en: "Georgia", zh: "格鲁吉亚", names: /\btbilisi\b|\b(republic|country) of georgia\b|\bgeorgia \(country\)|格鲁吉亚/i },
  // the Middle East
  C("AE", "United Arab Emirates", "阿联酋", "\\buae\\b|\\bdubai\\b|\\babu dhabi\\b|阿拉伯联合酋长国|迪拜|阿布扎比"), C("SA", "Saudi Arabia", "沙特阿拉伯", "沙特|\\bksa\\b"),
  C("QA", "Qatar", "卡塔尔"), C("KW", "Kuwait", "科威特"), C("BH", "Bahrain", "巴林"), C("OM", "Oman", "阿曼(?!达)"), C("YE", "Yemen", "也门"),
  C("IL", "Israel", "以色列"), C("PS", "Palestine", "巴勒斯坦"), C("JO", "Jordan", "约旦"), C("LB", "Lebanon", "黎巴嫩"), C("SY", "Syria", "叙利亚"),
  C("IQ", "Iraq", "伊拉克"), C("IR", "Iran", "伊朗"), C("TR", "Türkiye", "土耳其", "\\bturkey\\b|\\bturkiye\\b"),
  // Europe
  C("GB", "United Kingdom", "英国", "\\buk\\b|\\bbritain\\b|\\bengland\\b|\\bscotland\\b|\\bwales\\b|\\bnorthern ireland\\b|北爱尔兰"),
  C("IE", "Ireland", "爱尔兰"), C("FR", "France", "法国"), C("DE", "Germany", "德国"), C("IT", "Italy", "意大利"), C("ES", "Spain", "西班牙"),
  C("PT", "Portugal", "葡萄牙"), C("NL", "Netherlands", "荷兰", "\\bholland\\b"), C("BE", "Belgium", "比利时"), C("LU", "Luxembourg", "卢森堡"),
  C("CH", "Switzerland", "瑞士"), C("AT", "Austria", "奥地利"), C("DK", "Denmark", "丹麦"), C("SE", "Sweden", "瑞典"), C("NO", "Norway", "挪威"),
  C("FI", "Finland", "芬兰"), C("IS", "Iceland", "冰岛"), C("PL", "Poland", "波兰"), C("CZ", "Czechia", "捷克", "\\bczech republic\\b"),
  C("SK", "Slovakia", "斯洛伐克"), C("HU", "Hungary", "匈牙利"), C("RO", "Romania", "罗马尼亚"), C("BG", "Bulgaria", "保加利亚"), C("GR", "Greece", "希腊"),
  C("HR", "Croatia", "克罗地亚"), C("SI", "Slovenia", "斯洛文尼亚"), C("RS", "Serbia", "塞尔维亚"), C("ME", "Montenegro", "黑山"),
  C("BA", "Bosnia and Herzegovina", "波斯尼亚和黑塞哥维那", "\\bbosnia\\b|波黑|波斯尼亚"), C("AL", "Albania", "阿尔巴尼亚"), C("XK", "Kosovo", "科索沃"),
  C("EE", "Estonia", "爱沙尼亚"), C("LV", "Latvia", "拉脱维亚"), C("LT", "Lithuania", "立陶宛"), C("UA", "Ukraine", "乌克兰"), C("MD", "Moldova", "摩尔多瓦"),
  C("RU", "Russia", "俄罗斯", "\\brussian federation\\b"), C("CY", "Cyprus", "塞浦路斯"), C("MT", "Malta", "马耳他"), C("LI", "Liechtenstein", "列支敦士登"),
  C("MC", "Monaco", "摩纳哥"), C("AD", "Andorra", "安道尔"), C("SM", "San Marino", "圣马力诺"), C("VA", "Vatican City", "梵蒂冈", "\\bholy see\\b"),
  // Africa
  C("ZA", "South Africa", "南非"), C("NG", "Nigeria", "尼日利亚"), C("EG", "Egypt", "埃及"), C("KE", "Kenya", "肯尼亚"), C("ET", "Ethiopia", "埃塞俄比亚"),
  C("GH", "Ghana", "加纳"), C("TZ", "Tanzania", "坦桑尼亚"), C("UG", "Uganda", "乌干达"), C("RW", "Rwanda", "卢旺达"), C("MA", "Morocco", "摩洛哥"),
  C("DZ", "Algeria", "阿尔及利亚"), C("LY", "Libya", "利比亚"), C("SD", "Sudan", "苏丹"), C("SN", "Senegal", "塞内加尔"),
  C("CI", "Côte d'Ivoire", "科特迪瓦", "\\bcote d'?ivoire\\b|\\bivory coast\\b|象牙海岸"), C("CM", "Cameroon", "喀麦隆"), C("AO", "Angola", "安哥拉"),
  C("MZ", "Mozambique", "莫桑比克"), C("ZM", "Zambia", "赞比亚"), C("ZW", "Zimbabwe", "津巴布韦"), C("BW", "Botswana", "博茨瓦纳"), C("NA", "Namibia", "纳米比亚"),
  C("MU", "Mauritius", "毛里求斯"), C("MG", "Madagascar", "马达加斯加"), C("SC", "Seychelles", "塞舌尔"), C("CG", "Republic of the Congo", "刚果共和国", "\\bcongo\\b|刚果"),
  C("GA", "Gabon", "加蓬"), C("GN", "Guinea", "几内亚"), C("ML", "Mali", "(?<!索)马里(?!亚|兰)"), C("BF", "Burkina Faso", "布基纳法索"), C("TD", "Chad", "乍得"),
  C("MR", "Mauritania", "毛里塔尼亚"), C("BJ", "Benin", "贝宁"), C("TG", "Togo", "多哥"), C("SL", "Sierra Leone", "塞拉利昂"), C("LR", "Liberia", "利比里亚"),
  C("GM", "Gambia", "冈比亚"), C("CV", "Cabo Verde", "佛得角", "\\bcape verde\\b"), C("ST", "São Tomé and Príncipe", "圣多美和普林西比", "\\bsao tome\\b"),
  C("CF", "Central African Republic", "中非共和国"), C("ER", "Eritrea", "厄立特里亚"), C("DJ", "Djibouti", "吉布提"), C("BI", "Burundi", "布隆迪"),
  C("MW", "Malawi", "马拉维"), C("LS", "Lesotho", "莱索托"), C("SZ", "Eswatini", "斯威士兰", "\\bswaziland\\b"), C("KM", "Comoros", "科摩罗"),
  // the Americas
  C("US", "United States", "美国", "\\bu\\.?s\\.?a?\\b|\\bamerica\\b"), C("CA", "Canada", "加拿大"), C("MX", "Mexico", "墨西哥"), C("BR", "Brazil", "巴西"),
  C("AR", "Argentina", "阿根廷"), C("CL", "Chile", "智利"), C("CO", "Colombia", "哥伦比亚"), C("PE", "Peru", "秘鲁"), C("EC", "Ecuador", "厄瓜多尔"),
  C("VE", "Venezuela", "委内瑞拉"), C("BO", "Bolivia", "玻利维亚"), C("PY", "Paraguay", "巴拉圭"), C("UY", "Uruguay", "乌拉圭"), C("GY", "Guyana", "圭亚那"),
  C("SR", "Suriname", "苏里南"), C("PA", "Panama", "巴拿马"), C("CR", "Costa Rica", "哥斯达黎加"), C("NI", "Nicaragua", "尼加拉瓜"), C("HN", "Honduras", "洪都拉斯"),
  C("SV", "El Salvador", "萨尔瓦多"), C("GT", "Guatemala", "危地马拉"), C("BZ", "Belize", "伯利兹"), C("CU", "Cuba", "古巴"), C("HT", "Haiti", "海地"),
  C("JM", "Jamaica", "牙买加"), C("BS", "Bahamas", "巴哈马"), C("BB", "Barbados", "巴巴多斯"), C("TT", "Trinidad and Tobago", "特立尼达和多巴哥", "\\btrinidad\\b"),
  C("DM", "Dominica", "多米尼克"), C("GD", "Grenada", "格林纳达"), C("LC", "Saint Lucia", "圣卢西亚", "\\bst\\.? lucia\\b"),
  C("VC", "Saint Vincent and the Grenadines", "圣文森特和格林纳丁斯", "\\bst\\.? vincent\\b"), C("AG", "Antigua and Barbuda", "安提瓜和巴布达", "\\bantigua\\b"),
  C("KN", "Saint Kitts and Nevis", "圣基茨和尼维斯", "\\bst\\.? kitts\\b"),
  // Oceania
  C("AU", "Australia", "澳大利亚", "澳洲"), C("NZ", "New Zealand", "新西兰"), C("FJ", "Fiji", "斐济"), C("WS", "Samoa", "萨摩亚"), C("TO", "Tonga", "汤加"),
  C("VU", "Vanuatu", "瓦努阿图"), C("SB", "Solomon Islands", "所罗门群岛"), C("KI", "Kiribati", "基里巴斯"), C("FM", "Micronesia", "密克罗尼西亚"),
  C("MH", "Marshall Islands", "马绍尔群岛"), C("PW", "Palau", "帕劳"), C("NR", "Nauru", "瑙鲁"), C("TV", "Tuvalu", "图瓦卢"),
  // China and its two regions, last: "China" also sits inside longer phrases the entries above already took
  C("HK", "Hong Kong", "香港"), C("MAC", "Macau", "澳门", "\\bmacao\\b|澳門"), C("CN", "China", "中国", "\\bprc\\b|\\bmainland\\b|内地|大陆"),
];

/** The country a piece of text names, by this list alone. */
export const worldCountry = (text: string): WorldCountry | undefined => WORLD_COUNTRIES.find(c => c.names.test(text));
