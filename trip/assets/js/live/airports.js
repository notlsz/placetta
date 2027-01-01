/* ==========================================================================
   airports.js, the world's larger airports: code, city, airport, country and
   the city's Chinese name. data/geo.js holds the few the catalogue draws
   from; a real search has to know the one somebody is standing in.
   ========================================================================== */

const RAW = `
LAX|Los Angeles|Los Angeles Intl.|United States|洛杉矶
SFO|San Francisco|San Francisco Intl.|United States|旧金山
SJC|San Jose|San Jose Mineta Intl.|United States|圣何塞
OAK|Oakland|Oakland Intl.|United States|奥克兰
SMF|Sacramento|Sacramento Intl.|United States|萨克拉门托
SAN|San Diego|San Diego Intl.|United States|圣迭戈
ONT|Ontario|Ontario Intl.|United States|安大略（加州）
SNA|Santa Ana|John Wayne|United States|圣安娜
BUR|Burbank|Hollywood Burbank|United States|伯班克
LGB|Long Beach|Long Beach|United States|长滩
PSP|Palm Springs|Palm Springs Intl.|United States|棕榈泉
FAT|Fresno|Fresno Yosemite Intl.|United States|弗雷斯诺
LAS|Las Vegas|Harry Reid Intl.|United States|拉斯维加斯
RNO|Reno|Reno-Tahoe Intl.|United States|里诺
PHX|Phoenix|Sky Harbor Intl.|United States|凤凰城
TUS|Tucson|Tucson Intl.|United States|图森
DEN|Denver|Denver Intl.|United States|丹佛
SLC|Salt Lake City|Salt Lake City Intl.|United States|盐湖城
SEA|Seattle|Seattle-Tacoma Intl.|United States|西雅图
PDX|Portland|Portland Intl.|United States|波特兰
BOI|Boise|Boise Airport|United States|博伊西
ANC|Anchorage|Ted Stevens Intl.|United States|安克雷奇
HNL|Honolulu|Daniel K. Inouye Intl.|United States|檀香山
OGG|Maui|Kahului|United States|毛伊岛
ABQ|Albuquerque|Albuquerque Sunport|United States|阿尔伯克基
DFW|Dallas|Dallas/Fort Worth Intl.|United States|达拉斯
DAL|Dallas|Love Field|United States|达拉斯
IAH|Houston|George Bush Intercontinental|United States|休斯敦
HOU|Houston|William P. Hobby|United States|休斯敦
AUS|Austin|Austin-Bergstrom Intl.|United States|奥斯汀
SAT|San Antonio|San Antonio Intl.|United States|圣安东尼奥
OKC|Oklahoma City|Will Rogers Intl.|United States|俄克拉何马城
MCI|Kansas City|Kansas City Intl.|United States|堪萨斯城
STL|St. Louis|Lambert Intl.|United States|圣路易斯
MSP|Minneapolis|Minneapolis-St. Paul Intl.|United States|明尼阿波利斯
MKE|Milwaukee|Mitchell Intl.|United States|密尔沃基
ORD|Chicago|O'Hare Intl.|United States|芝加哥
MDW|Chicago|Midway Intl.|United States|芝加哥
DTW|Detroit|Detroit Metro|United States|底特律
CLE|Cleveland|Cleveland Hopkins Intl.|United States|克利夫兰
CMH|Columbus|John Glenn Intl.|United States|哥伦布
CVG|Cincinnati|Cincinnati/Northern Kentucky Intl.|United States|辛辛那提
IND|Indianapolis|Indianapolis Intl.|United States|印第安纳波利斯
PIT|Pittsburgh|Pittsburgh Intl.|United States|匹兹堡
SDF|Louisville|Muhammad Ali Intl.|United States|路易斯维尔
BNA|Nashville|Nashville Intl.|United States|纳什维尔
MEM|Memphis|Memphis Intl.|United States|孟菲斯
MSY|New Orleans|Louis Armstrong Intl.|United States|新奥尔良
ATL|Atlanta|Hartsfield-Jackson Intl.|United States|亚特兰大
CLT|Charlotte|Charlotte Douglas Intl.|United States|夏洛特
RDU|Raleigh|Raleigh-Durham Intl.|United States|罗利
CHS|Charleston|Charleston Intl.|United States|查尔斯顿
JAX|Jacksonville|Jacksonville Intl.|United States|杰克逊维尔
MCO|Orlando|Orlando Intl.|United States|奥兰多
TPA|Tampa|Tampa Intl.|United States|坦帕
FLL|Fort Lauderdale|Fort Lauderdale-Hollywood Intl.|United States|劳德代尔堡
MIA|Miami|Miami Intl.|United States|迈阿密
RSW|Fort Myers|Southwest Florida Intl.|United States|迈尔斯堡
JFK|New York|John F. Kennedy Intl.|United States|纽约
LGA|New York|LaGuardia|United States|纽约
EWR|Newark|Newark Liberty Intl.|United States|纽瓦克
ISP|Islip|Long Island MacArthur|United States|长岛
HPN|White Plains|Westchester County|United States|怀特普莱恩斯
BOS|Boston|Logan Intl.|United States|波士顿
PVD|Providence|T. F. Green Intl.|United States|普罗维登斯
BDL|Hartford|Bradley Intl.|United States|哈特福德
BUF|Buffalo|Buffalo Niagara Intl.|United States|布法罗
PHL|Philadelphia|Philadelphia Intl.|United States|费城
BWI|Baltimore|Baltimore/Washington Intl.|United States|巴尔的摩
DCA|Washington|Reagan National|United States|华盛顿
IAD|Washington|Dulles Intl.|United States|华盛顿
RIC|Richmond|Richmond Intl.|United States|里士满
SJU|San Juan|Luis Muñoz Marín Intl.|Puerto Rico|圣胡安
GUM|Guam|Antonio B. Won Pat Intl.|Guam|关岛
YYZ|Toronto|Pearson Intl.|Canada|多伦多
YVR|Vancouver|Vancouver Intl.|Canada|温哥华
YUL|Montreal|Trudeau Intl.|Canada|蒙特利尔
YYC|Calgary|Calgary Intl.|Canada|卡尔加里
YEG|Edmonton|Edmonton Intl.|Canada|埃德蒙顿
YOW|Ottawa|Ottawa Intl.|Canada|渥太华
YHZ|Halifax|Halifax Stanfield Intl.|Canada|哈利法克斯
MEX|Mexico City|Benito Juárez Intl.|Mexico|墨西哥城
GDL|Guadalajara|Guadalajara Intl.|Mexico|瓜达拉哈拉
MTY|Monterrey|Monterrey Intl.|Mexico|蒙特雷
CUN|Cancún|Cancún Intl.|Mexico|坎昆
SJD|Los Cabos|Los Cabos Intl.|Mexico|洛斯卡沃斯
PTY|Panama City|Tocumen Intl.|Panama|巴拿马城
SJO|San José|Juan Santamaría Intl.|Costa Rica|圣何塞（哥斯达黎加）
BOG|Bogotá|El Dorado Intl.|Colombia|波哥大
LIM|Lima|Jorge Chávez Intl.|Peru|利马
SCL|Santiago|Arturo Merino Benítez Intl.|Chile|圣地亚哥
EZE|Buenos Aires|Ezeiza Intl.|Argentina|布宜诺斯艾利斯
GRU|São Paulo|Guarulhos Intl.|Brazil|圣保罗
GIG|Rio de Janeiro|Galeão Intl.|Brazil|里约热内卢
BSB|Brasília|Brasília Intl.|Brazil|巴西利亚
PEK|Beijing|Capital Intl.|China|北京
PKX|Beijing|Daxing Intl.|China|北京
PVG|Shanghai|Pudong Intl.|China|上海
SHA|Shanghai|Hongqiao Intl.|China|上海
CAN|Guangzhou|Baiyun Intl.|China|广州
SZX|Shenzhen|Bao'an Intl.|China|深圳
CTU|Chengdu|Shuangliu Intl.|China|成都
TFU|Chengdu|Tianfu Intl.|China|成都
CKG|Chongqing|Jiangbei Intl.|China|重庆
HGH|Hangzhou|Xiaoshan Intl.|China|杭州
NKG|Nanjing|Lukou Intl.|China|南京
XIY|Xi'an|Xianyang Intl.|China|西安
WUH|Wuhan|Tianhe Intl.|China|武汉
CSX|Changsha|Huanghua Intl.|China|长沙
XMN|Xiamen|Gaoqi Intl.|China|厦门
FOC|Fuzhou|Changle Intl.|China|福州
TAO|Qingdao|Jiaodong Intl.|China|青岛
TNA|Jinan|Yaoqiang Intl.|China|济南
TSN|Tianjin|Binhai Intl.|China|天津
DLC|Dalian|Zhoushuizi Intl.|China|大连
SHE|Shenyang|Taoxian Intl.|China|沈阳
HRB|Harbin|Taiping Intl.|China|哈尔滨
CGO|Zhengzhou|Xinzheng Intl.|China|郑州
HFE|Hefei|Xinqiao Intl.|China|合肥
NGB|Ningbo|Lishe Intl.|China|宁波
WNZ|Wenzhou|Longwan Intl.|China|温州
KMG|Kunming|Changshui Intl.|China|昆明
NNG|Nanning|Wuxu Intl.|China|南宁
HAK|Haikou|Meilan Intl.|China|海口
SYX|Sanya|Phoenix Intl.|China|三亚
URC|Urumqi|Diwopu Intl.|China|乌鲁木齐
HKG|Hong Kong|Hong Kong Intl.|Hong Kong|香港
MFM|Macau|Macau Intl.|Macau|澳门
TPE|Taipei|Taoyuan Intl.|Taiwan|台北
TSA|Taipei|Songshan|Taiwan|台北
KHH|Kaohsiung|Kaohsiung Intl.|Taiwan|高雄
RMQ|Taichung|Taichung Intl.|Taiwan|台中
HND|Tokyo|Haneda|Japan|东京
NRT|Tokyo|Narita Intl.|Japan|东京
KIX|Osaka|Kansai Intl.|Japan|大阪
ITM|Osaka|Itami|Japan|大阪
NGO|Nagoya|Chubu Centrair Intl.|Japan|名古屋
FUK|Fukuoka|Fukuoka Airport|Japan|福冈
CTS|Sapporo|New Chitose|Japan|札幌
OKA|Okinawa|Naha|Japan|冲绳
ICN|Seoul|Incheon Intl.|South Korea|首尔
GMP|Seoul|Gimpo Intl.|South Korea|首尔
PUS|Busan|Gimhae Intl.|South Korea|釜山
CJU|Jeju|Jeju Intl.|South Korea|济州
SIN|Singapore|Changi|Singapore|新加坡
KUL|Kuala Lumpur|Kuala Lumpur Intl.|Malaysia|吉隆坡
PEN|Penang|Penang Intl.|Malaysia|槟城
BKK|Bangkok|Suvarnabhumi|Thailand|曼谷
DMK|Bangkok|Don Mueang Intl.|Thailand|曼谷
HKT|Phuket|Phuket Intl.|Thailand|普吉
CNX|Chiang Mai|Chiang Mai Intl.|Thailand|清迈
SGN|Ho Chi Minh City|Tan Son Nhat Intl.|Vietnam|胡志明市
HAN|Hanoi|Noi Bai Intl.|Vietnam|河内
DAD|Da Nang|Da Nang Intl.|Vietnam|岘港
CGK|Jakarta|Soekarno-Hatta Intl.|Indonesia|雅加达
DPS|Bali|Ngurah Rai Intl.|Indonesia|巴厘岛
MNL|Manila|Ninoy Aquino Intl.|Philippines|马尼拉
CEB|Cebu|Mactan-Cebu Intl.|Philippines|宿务
PNH|Phnom Penh|Techo Intl.|Cambodia|金边
RGN|Yangon|Yangon Intl.|Myanmar|仰光
DEL|Delhi|Indira Gandhi Intl.|India|德里
BOM|Mumbai|Chhatrapati Shivaji Intl.|India|孟买
BLR|Bengaluru|Kempegowda Intl.|India|班加罗尔
HYD|Hyderabad|Rajiv Gandhi Intl.|India|海得拉巴
MAA|Chennai|Chennai Intl.|India|金奈
CMB|Colombo|Bandaranaike Intl.|Sri Lanka|科伦坡
KTM|Kathmandu|Tribhuvan Intl.|Nepal|加德满都
DXB|Dubai|Dubai Intl.|United Arab Emirates|迪拜
AUH|Abu Dhabi|Zayed Intl.|United Arab Emirates|阿布扎比
DOH|Doha|Hamad Intl.|Qatar|多哈
RUH|Riyadh|King Khalid Intl.|Saudi Arabia|利雅得
JED|Jeddah|King Abdulaziz Intl.|Saudi Arabia|吉达
KWI|Kuwait City|Kuwait Intl.|Kuwait|科威特城
TLV|Tel Aviv|Ben Gurion|Israel|特拉维夫
IST|Istanbul|Istanbul Airport|Türkiye|伊斯坦布尔
CAI|Cairo|Cairo Intl.|Egypt|开罗
CMN|Casablanca|Mohammed V Intl.|Morocco|卡萨布兰卡
LOS|Lagos|Murtala Muhammed Intl.|Nigeria|拉各斯
NBO|Nairobi|Jomo Kenyatta Intl.|Kenya|内罗毕
ADD|Addis Ababa|Bole Intl.|Ethiopia|亚的斯亚贝巴
JNB|Johannesburg|O. R. Tambo Intl.|South Africa|约翰内斯堡
CPT|Cape Town|Cape Town Intl.|South Africa|开普敦
LHR|London|Heathrow|United Kingdom|伦敦
LGW|London|Gatwick|United Kingdom|伦敦
STN|London|Stansted|United Kingdom|伦敦
MAN|Manchester|Manchester Airport|United Kingdom|曼彻斯特
EDI|Edinburgh|Edinburgh Airport|United Kingdom|爱丁堡
DUB|Dublin|Dublin Airport|Ireland|都柏林
CDG|Paris|Charles de Gaulle|France|巴黎
ORY|Paris|Orly|France|巴黎
NCE|Nice|Côte d'Azur|France|尼斯
LYS|Lyon|Saint-Exupéry|France|里昂
AMS|Amsterdam|Schiphol|Netherlands|阿姆斯特丹
BRU|Brussels|Brussels Airport|Belgium|布鲁塞尔
FRA|Frankfurt|Frankfurt Airport|Germany|法兰克福
MUC|Munich|Munich Airport|Germany|慕尼黑
BER|Berlin|Brandenburg|Germany|柏林
DUS|Düsseldorf|Düsseldorf Airport|Germany|杜塞尔多夫
HAM|Hamburg|Hamburg Airport|Germany|汉堡
ZRH|Zurich|Zurich Airport|Switzerland|苏黎世
GVA|Geneva|Geneva Airport|Switzerland|日内瓦
VIE|Vienna|Vienna Intl.|Austria|维也纳
MAD|Madrid|Barajas|Spain|马德里
BCN|Barcelona|El Prat|Spain|巴塞罗那
AGP|Málaga|Costa del Sol|Spain|马拉加
LIS|Lisbon|Humberto Delgado|Portugal|里斯本
OPO|Porto|Francisco Sá Carneiro|Portugal|波尔图
FCO|Rome|Fiumicino|Italy|罗马
MXP|Milan|Malpensa|Italy|米兰
LIN|Milan|Linate|Italy|米兰
VCE|Venice|Marco Polo|Italy|威尼斯
NAP|Naples|Naples Intl.|Italy|那不勒斯
ATH|Athens|Athens Intl.|Greece|雅典
CPH|Copenhagen|Copenhagen Airport|Denmark|哥本哈根
ARN|Stockholm|Arlanda|Sweden|斯德哥尔摩
OSL|Oslo|Gardermoen|Norway|奥斯陆
HEL|Helsinki|Helsinki Airport|Finland|赫尔辛基
KEF|Reykjavík|Keflavík Intl.|Iceland|雷克雅未克
WAW|Warsaw|Chopin|Poland|华沙
PRG|Prague|Václav Havel|Czechia|布拉格
BUD|Budapest|Ferenc Liszt Intl.|Hungary|布达佩斯
OTP|Bucharest|Henri Coandă Intl.|Romania|布加勒斯特
SYD|Sydney|Kingsford Smith|Australia|悉尼
MEL|Melbourne|Tullamarine|Australia|墨尔本
BNE|Brisbane|Brisbane Airport|Australia|布里斯班
PER|Perth|Perth Airport|Australia|珀斯
ADL|Adelaide|Adelaide Airport|Australia|阿德莱德
AKL|Auckland|Auckland Airport|New Zealand|奥克兰（新西兰）
CHC|Christchurch|Christchurch Airport|New Zealand|基督城
ZQN|Queenstown|Queenstown Airport|New Zealand|皇后镇
`;

export const AIRFIELDS = RAW.trim().split('\n').map((l) => {
  const [code, city, name, country, zh] = l.split('|');
  return { code, city, name, country, zh };
});
/** The country's two letters, as a supplier asks for them. */
const ISO = { 'United States': 'US', 'Puerto Rico': 'PR', Guam: 'GU', Canada: 'CA', Mexico: 'MX', Panama: 'PA', 'Costa Rica': 'CR', Colombia: 'CO', Peru: 'PE', Chile: 'CL', Argentina: 'AR', Brazil: 'BR', China: 'CN', 'Hong Kong': 'HK', Macau: 'MO', Taiwan: 'TW', Japan: 'JP', 'South Korea': 'KR', Singapore: 'SG', Malaysia: 'MY', Thailand: 'TH', Vietnam: 'VN', Indonesia: 'ID', Philippines: 'PH', Cambodia: 'KH', Myanmar: 'MM', India: 'IN', 'Sri Lanka': 'LK', Nepal: 'NP', 'United Arab Emirates': 'AE', Qatar: 'QA', 'Saudi Arabia': 'SA', Kuwait: 'KW', Israel: 'IL', 'Türkiye': 'TR', Egypt: 'EG', Morocco: 'MA', Nigeria: 'NG', Kenya: 'KE', Ethiopia: 'ET', 'South Africa': 'ZA', 'United Kingdom': 'GB', Ireland: 'IE', France: 'FR', Netherlands: 'NL', Belgium: 'BE', Germany: 'DE', Switzerland: 'CH', Austria: 'AT', Spain: 'ES', Portugal: 'PT', Italy: 'IT', Greece: 'GR', Denmark: 'DK', Sweden: 'SE', Norway: 'NO', Finland: 'FI', Iceland: 'IS', Poland: 'PL', Czechia: 'CZ', Hungary: 'HU', Romania: 'RO', Australia: 'AU', 'New Zealand': 'NZ' };
export const isoOf = (country) => ISO[country] || '';

const BY = new Map(AIRFIELDS.map((a) => [a.code, a]));
export const airfield = (code) => BY.get(String(code || '').toUpperCase()) || null;
export const airfieldLabel = (a, zh = false) => `${zh ? a.zh : a.city} (${a.code})`;

const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** What somebody is typing: a code, a city in English or Chinese, an airport, a country. Best first. */
export function findAirfields(q, limit = 7) {
  const t = plain(q).trim();
  if (!t) return AIRFIELDS.filter((a) => ['LAX', 'SFO', 'SJC', 'JFK', 'PVG', 'PEK', 'CAN'].includes(a.code)).slice(0, limit);
  const rank = (a) => (a.code.toLowerCase() === t ? 0 : plain(a.city).startsWith(t) || a.zh.startsWith(t) ? 1
    : a.code.toLowerCase().startsWith(t) ? 2 : plain(a.name).includes(t) || a.zh.includes(t) ? 3 : plain(a.country).startsWith(t) ? 4 : 9);
  return AIRFIELDS.map((a, i) => [rank(a), i, a]).filter((x) => x[0] < 9)
    .sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, limit).map((x) => x[2]);
}

/** The airport a label names: "San Jose (SJC)", "SJC", or the city typed in full. A code nobody listed is still a code. */
export function airfieldOf(text) {
  const s = String(text || '').trim();
  const code = (s.match(/\(([A-Za-z]{3})\)\s*$/) || s.match(/^([A-Za-z]{3})$/) || [])[1];
  if (code && (airfield(code) || /\(/.test(s) || s === s.toUpperCase())) return airfield(code) || { code: code.toUpperCase(), city: code.toUpperCase(), name: '', country: '', zh: code.toUpperCase() };
  return findAirfields(s, 1)[0] || null;
}
