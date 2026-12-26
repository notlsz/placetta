import { hoodSaid } from "../geo/hoods";
import { placesNamed, townThenCode } from "../geo/gazetteer";
/* Where a US address is, the way the agencies divide it: the city (not the street: "2140 Dallas Pkwy, Plano" is in
   Plano), the state, the county whose health department or business tax applies, and whether the place is
   unincorporated (then the county, not a city, licenses and permits). Pure functions: the registry, the instant plan
   and the agent all read places through here. */

/** A county (or a health district that covers one) whose steps the library has, as the code its forms are filed under. */
export type County = { code: string; en: string; zh: string; state: string; health?: { en: string; zh: string } };

export const COUNTIES: Record<string, County> = {
  LAC: { code: "LAC", en: "Los Angeles County", zh: "洛杉矶县", state: "CA", health: { en: "Los Angeles County Department of Public Health, Environmental Health", zh: "洛杉矶县公共卫生局环境卫生处" } },
  SCC: { code: "SCC", en: "Santa Clara County", zh: "圣克拉拉县", state: "CA", health: { en: "County of Santa Clara Department of Environmental Health", zh: "圣克拉拉县环境卫生局" } },
  ALA: { code: "ALA", en: "Alameda County", zh: "阿拉米达县", state: "CA", health: { en: "Alameda County Environmental Health Department", zh: "阿拉米达县环境卫生局" } },
  SMC: { code: "SMC", en: "San Mateo County", zh: "圣马特奥县", state: "CA", health: { en: "San Mateo County Environmental Health Services", zh: "圣马特奥县环境卫生服务处" } },
  ORC: { code: "ORC", en: "Orange County", zh: "橙县", state: "CA", health: { en: "Orange County Health Care Agency, Environmental Health", zh: "橙县卫生保健局环境卫生处" } },
  SDC: { code: "SDC", en: "San Diego County", zh: "圣地亚哥县", state: "CA", health: { en: "San Diego County Department of Environmental Health and Quality", zh: "圣地亚哥县环境卫生与质量局" } },
  SACC: { code: "SACC", en: "Sacramento County", zh: "萨克拉门托县", state: "CA", health: { en: "Sacramento County Environmental Management Department", zh: "萨克拉门托县环境管理局" } },
  KC: { code: "KC", en: "King County", zh: "金县", state: "WA", health: { en: "Public Health, Seattle and King County", zh: "西雅图与金县公共卫生局" } },
  SNHD: { code: "SNHD", en: "Clark County", zh: "克拉克县", state: "NV", health: { en: "Southern Nevada Health District", zh: "南内华达卫生区" } },
  DEKALB: { code: "DEKALB", en: "DeKalb County", zh: "迪卡尔布县", state: "GA", health: { en: "DeKalb County Board of Health, Environmental Health", zh: "迪卡尔布县卫生委员会环境卫生处" } },
  COBB: { code: "COBB", en: "Cobb County", zh: "科布县", state: "GA" },
  WASHOR: { code: "WASHOR", en: "Washington County", zh: "华盛顿县", state: "OR" },
  CLACK: { code: "CLACK", en: "Clackamas County", zh: "克拉克默斯县", state: "OR" },
  FULC: { code: "FULC", en: "Fulton County", zh: "富尔顿县", state: "GA", health: { en: "Fulton County Board of Health, Environmental Health Services", zh: "富尔顿县卫生委员会环境卫生服务处" } },
  GWIN: { code: "GWIN", en: "Gwinnett County", zh: "格威内特县", state: "GA", health: { en: "Gwinnett County Environmental Health (GNR Public Health)", zh: "格威内特县环境卫生处（GNR 公共卫生）" } },
  MOCO: { code: "MOCO", en: "Montgomery County", zh: "蒙哥马利县", state: "MD", health: { en: "Montgomery County Department of Health and Human Services, Licensure and Regulatory Services", zh: "蒙哥马利县卫生与公众服务局许可与监管服务处" } },
  MARI: { code: "MARI", en: "Maricopa County", zh: "马里科帕县", state: "AZ", health: { en: "Maricopa County Environmental Services", zh: "马里科帕县环境服务局" } },
  MULT: { code: "MULT", en: "Multnomah County", zh: "摩特诺玛县", state: "OR", health: { en: "Multnomah County Environmental Health", zh: "摩特诺玛县环境卫生处" } },
  HILL: { code: "HILL", en: "Hillsborough County", zh: "希尔斯伯勒县", state: "FL" },
  ORFL: { code: "ORFL", en: "Orange County", zh: "奥兰治县", state: "FL" },
  MDC: { code: "MDC", en: "Miami-Dade County", zh: "迈阿密戴德县", state: "FL" },
  // counties the library has no steps for yet: named, so the plan can say whose page Odelia reads
  HARRIS: { code: "HARRIS", en: "Harris County", zh: "哈里斯县", state: "TX" },
  FORTBEND: { code: "FORTBEND", en: "Fort Bend County", zh: "本德堡县", state: "TX" },
  COLLIN: { code: "COLLIN", en: "Collin County", zh: "科林县", state: "TX" },
  DALLASC: { code: "DALLASC", en: "Dallas County", zh: "达拉斯县", state: "TX" },
  BERGEN: { code: "BERGEN", en: "Bergen County", zh: "卑尔根县", state: "NJ" },
  MIDDLESEX: { code: "MIDDLESEX", en: "Middlesex County", zh: "米德尔塞克斯县", state: "NJ" },
  HUDSON: { code: "HUDSON", en: "Hudson County", zh: "哈德逊县", state: "NJ" },
  NORFOLK: { code: "NORFOLK", en: "Norfolk County", zh: "诺福克县", state: "MA" },
  MIDDLESEXMA: { code: "MIDDLESEXMA", en: "Middlesex County", zh: "米德尔塞克斯县", state: "MA" },
  SUFFOLK: { code: "SUFFOLK", en: "Suffolk County", zh: "萨福克县", state: "MA" },
  COOK: { code: "COOK", en: "Cook County", zh: "库克县", state: "IL" },
  PHILA: { code: "PHILA", en: "Philadelphia County", zh: "费城县", state: "PA" },
  // the six other Pennsylvania counties whose own health department licenses food places instead of the Department of
  // Agriculture ("If your county is under a County Health Department Jurisdiction, you should contact them directly for
  // licensing. These counties include Allegheny, Bucks, Chester, Delaware, Erie, Montgomery, and Philadelphia.", PDA's
  // retail food page, read 2026-12-05). Each is named as the county's health department, the page's own words, until its own page is read.
  ALLEGHENY: { code: "ALLEGHENY", en: "Allegheny County", zh: "阿勒格尼县", state: "PA", health: { en: "Allegheny County health department", zh: "阿勒格尼县卫生部门" } },
  BUCKSPA: { code: "BUCKSPA", en: "Bucks County", zh: "巴克斯县", state: "PA", health: { en: "Bucks County health department", zh: "巴克斯县卫生部门" } },
  CHESTERPA: { code: "CHESTERPA", en: "Chester County", zh: "切斯特县", state: "PA", health: { en: "Chester County health department", zh: "切斯特县卫生部门" } },
  DELCOPA: { code: "DELCOPA", en: "Delaware County", zh: "特拉华县", state: "PA", health: { en: "Delaware County health department", zh: "特拉华县卫生部门" } },
  ERIEPA: { code: "ERIEPA", en: "Erie County", zh: "伊利县", state: "PA", health: { en: "Erie County health department", zh: "伊利县卫生部门" } },
  MONTCOPA: { code: "MONTCOPA", en: "Montgomery County", zh: "蒙哥马利县", state: "PA", health: { en: "Montgomery County health department", zh: "蒙哥马利县卫生部门" } },
  SLCO: { code: "SLCO", en: "Salt Lake County", zh: "盐湖县", state: "UT", health: { en: "Salt Lake County Health Department", zh: "盐湖县卫生局" } },
  DENVERC: { code: "DENVERC", en: "Denver County", zh: "丹佛县", state: "CO" },
  RIVERSIDE: { code: "RIVERSIDE", en: "Riverside County", zh: "河滨县", state: "CA", health: { en: "Riverside County Department of Environmental Health", zh: "河滨县环境卫生局" } },
  SBDC: { code: "SBDC", en: "San Bernardino County", zh: "圣贝纳迪诺县", state: "CA", health: { en: "San Bernardino County Environmental Health Services", zh: "圣贝纳迪诺县环境卫生服务处" } },
  CONTRACOSTA: { code: "CONTRACOSTA", en: "Contra Costa County", zh: "康特拉科斯塔县", state: "CA", health: { en: "Contra Costa Environmental Health", zh: "康特拉科斯塔县环境卫生处" } },
  // where the state's food permit doesn't apply (src/forms/states/plains.json, except): New Mexico's Environment
  // Department has no jurisdiction in Bernalillo County; Nebraska forwards a retail food permit in these three counties
  BERNALILLO: { code: "BERNALILLO", en: "Bernalillo County", zh: "伯纳利欧县", state: "NM" },
  DOUGLASNE: { code: "DOUGLASNE", en: "Douglas County", zh: "道格拉斯县", state: "NE" },
  LANCASTERNE: { code: "LANCASTERNE", en: "Lancaster County", zh: "兰开斯特县", state: "NE" },
  HALLNE: { code: "HALLNE", en: "Hall County", zh: "霍尔县", state: "NE" },
};

type CityRow = { county: string; zh?: string; uninc?: boolean; ownHealth?: { en: string; zh: string } };
/** Cities and unincorporated places in the beachhead states, by "city|ST", with their county. */
const CITY: Record<string, CityRow> = {};
const add = (st: string, county: string, names: string, extra: Omit<CityRow, "county"> = {}) => { for (const n of names.split(",")) CITY[`${n.trim()}|${st}`] = { county, ...extra }; };
// California. Long Beach, Pasadena and Vernon run their own health departments; Berkeley too, inside Alameda County.
add("CA", "LAC", "los angeles,arcadia,alhambra,san gabriel,monterey park,torrance,temple city,el monte,south el monte,rosemead,san marino,diamond bar,walnut,west covina,covina,glendale,burbank,santa monica,culver city,beverly hills,west hollywood,inglewood,gardena,carson,redondo beach,manhattan beach,hermosa beach,cerritos,downey,norwalk,whittier,la puente,industry,city of industry,pomona,claremont,la verne,san dimas,glendora,azusa,duarte,monrovia,sierra madre,south pasadena,lakewood,bellflower,compton,lawndale,hawthorne,el segundo,palos verdes estates,rancho palos verdes,lomita,santa clarita,lancaster,palmdale,calabasas,agoura hills,malibu,montebello,pico rivera,commerce,bell,bell gardens,huntington park,maywood,cudahy,south gate,lynwood,paramount,artesia,hawaiian gardens,la mirada,santa fe springs,baldwin park,irwindale,bradbury");
add("CA", "LAC", "long beach", { ownHealth: { en: "City of Long Beach Health Department", zh: "长滩市卫生局" } });
add("CA", "LAC", "pasadena", { ownHealth: { en: "City of Pasadena Public Health Department", zh: "帕萨迪纳市公共卫生局" } });
add("CA", "LAC", "vernon", { ownHealth: { en: "City of Vernon Health and Environmental Control", zh: "弗农市卫生与环境管理局" } });
add("CA", "LAC", "rowland heights,hacienda heights,east los angeles,altadena,valinda,west puente valley,avocado heights,south san jose hills,walnut park,florence-firestone,marina del rey,ladera heights,view park,east pasadena,san pasqual,north whittier,south whittier,west whittier-los nietos,charter oak,citrus,stevenson ranch,valencia,castaic,topanga", { uninc: true });
add("CA", "SCC", "san jose,santa clara,sunnyvale,cupertino,milpitas,palo alto,mountain view,campbell,los gatos,saratoga,gilroy,morgan hill,los altos,los altos hills,monte sereno");
add("CA", "ALA", "oakland,fremont,hayward,san leandro,union city,newark,pleasanton,livermore,dublin,alameda,emeryville,albany,piedmont");
add("CA", "ALA", "castro valley,san lorenzo,ashland,cherryland,fairview,sunol", { uninc: true });
add("CA", "ALA", "berkeley", { ownHealth: { en: "City of Berkeley Environmental Health", zh: "伯克利市环境卫生处" } });
add("CA", "SMC", "daly city,south san francisco,san mateo,redwood city,burlingame,millbrae,san bruno,foster city,belmont,san carlos,menlo park,east palo alto,pacifica,half moon bay,brisbane,colma,hillsborough,atherton,portola valley,woodside");
add("CA", "ORC", "irvine,anaheim,santa ana,costa mesa,fullerton,garden grove,westminster,huntington beach,tustin,orange,newport beach,lake forest,mission viejo,buena park,cypress,fountain valley,la habra,yorba linda,placentia,brea,laguna niguel,aliso viejo,rancho santa margarita,laguna hills,laguna beach,dana point,san clemente,seal beach,los alamitos,stanton,la palma");
add("CA", "SDC", "san diego,chula vista,oceanside,escondido,carlsbad,el cajon,vista,san marcos,encinitas,national city,la mesa,santee,poway");
add("CA", "SACC", "sacramento,elk grove,citrus heights,folsom,rancho cordova,galt,isleton");
add("CA", "RIVERSIDE", "riverside,eastvale,corona,jurupa valley,moreno valley,temecula,murrieta");
add("CA", "SBDC", "chino,chino hills,ontario,rancho cucamonga,upland,montclair,fontana,san bernardino");
add("CA", "CONTRACOSTA", "walnut creek,concord,richmond,san ramon,danville,pleasant hill,el cerrito,antioch");
// Washington, Nevada, Georgia, Maryland, Arizona, Oregon, Florida, Virginia
add("WA", "KC", "seattle,bellevue,redmond,kirkland,renton,kent,federal way,issaquah,shoreline,sammamish,auburn,burien,tukwila,seatac,bothell,mercer island,newcastle,des moines,lake forest park,kenmore,woodinville,covington,maple valley");
add("NV", "SNHD", "las vegas,henderson,north las vegas,boulder city,mesquite");
add("NV", "SNHD", "paradise,spring valley,enterprise,winchester,sunrise manor,whitney,summerlin south", { uninc: true });
add("GA", "FULC", "atlanta,sandy springs,roswell,alpharetta,johns creek,milton,college park,east point,union city,fairburn,palmetto,south fulton,chattahoochee hills,mountain park");
add("GA", "DEKALB", "decatur,chamblee,doraville,dunwoody,brookhaven,tucker,stonecrest,lithonia,stone mountain,clarkston,avondale estates,pine lake");
add("GA", "DEKALB", "north druid hills,north decatur,candler-mcafee,belvedere park,scottdale,redan,panthersville", { uninc: true });
add("GA", "COBB", "marietta,smyrna,kennesaw,acworth,austell,powder springs");
add("GA", "COBB", "vinings,mableton", { uninc: true });
add("GA", "GWIN", "duluth,lawrenceville,suwanee,norcross,lilburn,snellville,buford,peachtree corners,berkeley lake,sugar hill,dacula,grayson,loganville,auburn,braselton,rest haven");
add("MD", "MOCO", "rockville,gaithersburg,takoma park");
add("MD", "MOCO", "bethesda,silver spring,germantown,potomac,wheaton,olney,north bethesda,clarksburg,montgomery village,aspen hill,colesville,burtonsville", { uninc: true });
add("AZ", "MARI", "phoenix,mesa,chandler,tempe,scottsdale,gilbert,glendale,peoria,surprise,goodyear,avondale");
add("OR", "MULT", "portland,gresham,troutdale,fairview,wood village");
add("OR", "WASHOR", "beaverton,hillsboro,tigard,tualatin,sherwood,forest grove");
add("OR", "WASHOR", "cedar mill,bethany,aloha,raleigh hills", { uninc: true });
add("OR", "CLACK", "lake oswego,milwaukie,happy valley,oregon city,west linn,wilsonville");
add("OR", "CLACK", "oak grove,clackamas", { uninc: true });
add("FL", "HILL", "tampa,plant city,temple terrace");
add("FL", "ORFL", "orlando,winter park,apopka,ocoee,winter garden,maitland");
// Miami-Dade County's 34 municipalities, as the county lists them (miamidade.gov/global/management/municipalities.page,
// read 2026-12-09): the county's business tax receipt applies in every one, on top of the city's. Until Dec 9 only nine
// were here, and the ones whose names hold "Miami" took the City of Miami's own steps (src/forms/world.ts, KNOWN_TOWNS).
add("FL", "MDC", "miami,homestead,florida city,miami beach,coral gables,hialeah,north miami,opa-locka,opa locka,miami springs,south miami,golden beach,north miami beach,miami shores,biscayne park,surfside,el portal,indian creek,indian creek village,sweetwater,north bay village,west miami,bay harbor islands,bal harbour,virginia gardens,hialeah gardens,medley,key biscayne,aventura,pinecrest,sunny isles beach,miami lakes,palmetto bay,miami gardens,doral,cutler bay");
// the counties whose cities run most of their own permits: named for the plan's wording
add("TX", "HARRIS", "houston,pasadena,baytown,bellaire,katy,humble");
add("TX", "FORTBEND", "sugar land,missouri city,stafford,richmond,rosenberg,fulshear");
add("TX", "COLLIN", "plano,frisco,mckinney,allen");
add("TX", "DALLASC", "dallas,richardson,garland,irving,carrollton,mesquite");
add("NJ", "BERGEN", "fort lee,palisades park,hackensack,englewood,teaneck,ridgefield,leonia,edgewater,cliffside park,paramus");
add("NJ", "MIDDLESEX", "edison,new brunswick,piscataway,woodbridge,east brunswick,metuchen,south plainfield");
add("NJ", "HUDSON", "jersey city,hoboken,union city,north bergen,bayonne,secaucus,west new york");
add("MA", "NORFOLK", "quincy,brookline,braintree,weymouth,milton,dedham,needham,wellesley");
add("MA", "MIDDLESEXMA", "cambridge,somerville,newton,malden,medford,waltham,lexington,arlington,burlington,woburn");
add("MA", "SUFFOLK", "boston,chelsea,revere,winthrop");
// Naperville isn't in Cook County: it lies in DuPage and Will (naperville.il.us/about-naperville/townships/, read
// 2026-12-09). Until Dec 9 its food steps named "the Naperville or Cook County health department".
add("IL", "COOK", "chicago,evanston,skokie,oak park,schaumburg");
add("PA", "PHILA", "philadelphia");
add("PA", "ALLEGHENY", "pittsburgh,mckeesport,bethel park,mount lebanon,monroeville,penn hills,ross township,wilkinsburg");
add("PA", "BUCKSPA", "doylestown,bensalem,levittown,bristol,newtown,quakertown,warminster,langhorne");
add("PA", "CHESTERPA", "west chester,phoenixville,coatesville,downingtown,exton,kennett square,malvern");
add("PA", "DELCOPA", "media,upper darby,chester,darby,haverford,radnor,ridley park,swarthmore");
add("PA", "ERIEPA", "erie,millcreek,harborcreek,north east,corry");
add("PA", "MONTCOPA", "norristown,king of prussia,lansdale,abington,cheltenham,conshohocken,ambler,pottstown,jenkintown,willow grove");
add("CO", "DENVERC", "denver");
add("NM", "BERNALILLO", "albuquerque,los ranchos de albuquerque,tijeras");
add("NM", "BERNALILLO", "south valley,north valley", { uninc: true });
add("NE", "DOUGLASNE", "omaha,ralston,bennington,valley,waterloo,elkhorn");
add("NE", "LANCASTERNE", "lincoln,hickman,waverly");
add("NE", "HALLNE", "grand island,wood river,cairo,doniphan,alda");
add("UT", "SLCO","salt lake city,west valley city,sandy,west jordan,south jordan,murray,midvale,draper,taylorsville,millcreek,holladay,cottonwood heights,riverton,herriman");

/* ZIP codes whose mailing name is a big city the place isn't in. USPS names a ZIP after its post office, not the city
   or county that licenses the address: "5145 Buford Hwy NE, Atlanta, GA 30341" is in Chamblee, DeKalb County, so the
   City of Atlanta's license and Fulton County's health permits don't apply there. Only ZIPs that lie wholly (or all
   but a sliver) outside the named city are listed; a ZIP split by the city line keeps the city it's mailed as, and the
   form's own instructions name the other county. */
type ZipRow = { postal: string; city?: string; county: string; uninc?: boolean };
const ZIP: Record<string, ZipRow> = {
  // Atlanta's mailing ZIPs outside the City of Atlanta
  "30319": { postal: "atlanta", city: "brookhaven", county: "DEKALB" },
  "30338": { postal: "atlanta", city: "dunwoody", county: "DEKALB" },
  "30340": { postal: "atlanta", city: "doraville", county: "DEKALB" },
  "30341": { postal: "atlanta", city: "chamblee", county: "DEKALB" },
  "30345": { postal: "atlanta", county: "DEKALB", uninc: true },
  "30360": { postal: "atlanta", city: "doraville", county: "DEKALB" },
  "30328": { postal: "atlanta", city: "sandy springs", county: "FULC" },
  "30350": { postal: "atlanta", city: "sandy springs", county: "FULC" },
  "30339": { postal: "atlanta", county: "COBB", uninc: true },
  // Portland's mailing ZIPs in Washington and Clackamas counties
  "97229": { postal: "portland", county: "WASHOR", uninc: true },
  "97223": { postal: "portland", city: "tigard", county: "WASHOR" },
  "97222": { postal: "portland", city: "milwaukie", county: "CLACK" },
  "97267": { postal: "portland", county: "CLACK", uninc: true },
  "97086": { postal: "portland", city: "happy valley", county: "CLACK" },
};
const ZIP_STATE: Record<string, string> = { "30": "GA", "31": "GA", "97": "OR" };

/** Chinese names for the places in the table (and the states they're in), so "加州罗兰岗" reads as Rowland Heights, CA. The
 *  first screen's reader (src/plan/line.ts, zhTown) reads them too: every US city the website offers is here or in
 *  ZH_CITIES (src/geo/zhCities.ts), held by npm run test:places. */
export const ZH_CITY: Record<string, string> = {
  // a town whose Chinese name holds a bigger city's comes first, since the first name found wins (北拉斯维加斯 holds 拉斯维加斯)
  迈阿密海滩: "Miami Beach, FL", 北拉斯维加斯: "North Las Vegas, NV", 南旧金山: "South San Francisco, CA",
  罗兰岗: "Rowland Heights, CA", 哈仙达岗: "Hacienda Heights, CA", 钻石吧: "Diamond Bar, CA", 核桃市: "Walnut, CA", 圣盖博: "San Gabriel, CA", 阿凯迪亚: "Arcadia, CA", 阿卡迪亚: "Arcadia, CA",
  阿罕布拉: "Alhambra, CA", 蒙特利公园: "Monterey Park, CA", 蒙市: "Monterey Park, CA", 柔斯密: "Rosemead, CA", 天普市: "Temple City, CA", 托伦斯: "Torrance, CA", 托伦斯市: "Torrance, CA",
  洛杉矶: "Los Angeles, CA", 尔湾: "Irvine, CA", 圣何塞: "San Jose, CA", 圣荷西: "San Jose, CA", 库比蒂诺: "Cupertino, CA", 苹果城: "Cupertino, CA", 米尔皮塔斯: "Milpitas, CA", 苗必达: "Milpitas, CA",
  弗里蒙特: "Fremont, CA", 费利蒙: "Fremont, CA", 菲利蒙: "Fremont, CA", 奥克兰: "Oakland, CA", 戴利城: "Daly City, CA", 旧金山: "San Francisco, CA", 三藩市: "San Francisco, CA",
  森尼韦尔: "Sunnyvale, CA", 圣克拉拉: "Santa Clara, CA", 帕罗奥图: "Palo Alto, CA", 奇诺岗: "Chino Hills, CA", 东谷: "Eastvale, CA",
  李堡: "Fort Lee, NJ", 爱迪生: "Edison, NJ", 泽西市: "Jersey City, NJ", 普莱诺: "Plano, TX", 糖城: "Sugar Land, TX", 休斯顿: "Houston, TX", 达拉斯: "Dallas, TX",
  德卢斯: "Duluth, GA", 亨德森: "Henderson, NV", 拉斯维加斯: "Las Vegas, NV", 贝尔维尤: "Bellevue, WA", 西雅图: "Seattle, WA", 昆西: "Quincy, MA", 波士顿: "Boston, MA",
  罗克维尔: "Rockville, MD", 洛克维尔: "Rockville, MD", 费尔法克斯: "Fairfax, VA", 安嫩代尔: "Annandale, VA",
  // the rest of the US cities the website has guides for (2026-12-24)
  华盛顿特区: "Washington, DC", 坦帕: "Tampa, FL", 奥兰多: "Orlando, FL", 萨克拉门托: "Sacramento, CA", 沙加缅度: "Sacramento, CA", 帕洛阿尔托: "Palo Alto, CA",
  格伦代尔: "Glendale, CA", 圣马特奥: "San Mateo, CA", 阿灵顿: "Arlington, VA", 明尼阿波利斯: "Minneapolis, MN", 哥伦布: "Columbus, OH", 底特律: "Detroit, MI",
  夏洛特: "Charlotte, NC", 纳什维尔: "Nashville, TN", 盐湖城: "Salt Lake City, UT",
};
export const ZH_STATE: Record<string, string> = { 加州: "CA", 加利福尼亚: "CA", 德州: "TX", 德克萨斯: "TX", 纽约州: "NY", 新泽西: "NJ", 华盛顿州: "WA", 内华达: "NV", 马萨诸塞: "MA", 麻省: "MA", 佐治亚: "GA", 乔治亚: "GA", 伊利诺伊: "IL", 宾夕法尼亚: "PA", 宾州: "PA", 佛罗里达: "FL", 佛州: "FL", 马里兰: "MD", 弗吉尼亚: "VA", 夏威夷: "HI", 犹他: "UT", 亚利桑那: "AZ",
  // last, so each wins over the shorter name inside it: 弗吉尼亚 in 西弗吉尼亚, 加州 in 阿拉斯加州 and 内布拉斯加州 (until
  // 2026-12-09 West Virginia was read as Virginia, and Alaska and Nebraska as California)
  西弗吉尼亚: "WV", 阿拉斯加: "AK", 内布拉斯加: "NE" };
/** Every state's name, and DC's, as its postal code. */
export const US_STATE_NAMES: Record<string, string> = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT", delaware: "DE",
  "district of columbia": "DC", florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA",
  kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD", massachusetts: "MA", michigan: "MI", minnesota: "MN",
  mississippi: "MS", missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ",
  "new mexico": "NM", "new york": "NY", "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR",
  pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT",
  vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY",
};
export const US_STATE_CODES = new Set(Object.values(US_STATE_NAMES));
/** A state's name as the last part of an address, before any ZIP: "…, Springfield, Nebraska", "Jamaica, New York 11432". */
export const STATE_NAME_END = new RegExp(`,\\s*(${Object.keys(US_STATE_NAMES).sort((a, b) => b.length - a.length).join("|")})\\.?\\s*(\\d{5}(-\\d{4})?)?\\s*$`, "i");
const STATE_RX = /,\s*([A-Za-z]{2})\.?(\s+\d{5}(-\d{4})?)?\s*$/;
/** A last part that writes its state and ZIP without a comma: "richardson TX 75083". Capitals and a ZIP only, so "Is that
 *  OK" isn't Oklahoma; and only the state is taken, since free text ("opening a bakery in Houston TX 77002") ends the same way. */
const STATE_NO_COMMA = /^(.*[A-Za-z].*?)\s+([A-Z]{2})\.?\s+\d{5}(-\d{4})?\s*$/;
/** A part that is only a state's code or a ZIP code ("TX 75083", "94110"): not a city. */
const stateOrZip = (s: string) => { const m = /^([A-Za-z]{2})\.?(\s+\d{5}(-\d{4})?)?$/.exec(s); return m ? US_STATE_CODES.has(m[1].toUpperCase()) : /^\d{5}(-\d{4})?$/.test(s); };
const STREET = /^\s*(\d[\dA-Za-z-]*\s|one |po box|p\.o\.)|\b(st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|pkwy|parkway|hwy|highway|ln|lane|way|ct|court|pl|place|tpke|turnpike|pike|sq|square|center|centre|plaza|suite|ste|unit|#)\b\.?\s*\d*\s*$/i;

const STREET_END = /\b(st|street|ave|avenue|blvd|boulevard|rd|road|dr|drive|pkwy|parkway|hwy|highway|ln|lane|way|ct|court|pl|place|tpke|turnpike|pike|sq|square|plaza)\b\.?(\s+[NSEW]{1,2}\b\.?)?\s*$/i;

/** The address without its street line: "2140 Dallas Pkwy, Plano, TX 75093" → "Plano, TX 75093". A one-part place stays. */
export function usLocality(where: string): string {
  const parts = where.split(",").map(s => s.trim()).filter(Boolean);
  while (parts.length > 2 && STREET.test(parts[0])) parts.shift();
  // two parts too, unless what's left is only the state or the ZIP ("2140 Dallas Pkwy, Plano" is Plano; until 2026-12-06
  // it read as Dallas, and "2125 Valencia St, SF" as Spain)
  // A street there ends in its suffix ("Dallas Pkwy", "Belt Line Rd"), so a sentence that starts with a number ("10 years
  // in Seattle, opening a cafe") keeps its place
  if (parts.length === 2 && STREET_END.test(parts[0]) && !STREET.test(parts[1]) && !stateOrZip(parts[1])) parts.shift();
  return parts.join(", ");
}

/** Towns of their own whose county the table doesn't hold: each has its own government (its own business license,
 *  building department or municipal code), read 2026-12-09 at yolocounty.gov (West Sacramento licenses its own
 *  businesses), northchicago.org (its own building department), westchicago.org (its own business registration),
 *  cookcountyil.gov's guide to municipal codes (Chicago Heights and Chicago Ridge have their own) and naperville.il.us. */
const OWN_TOWNS: Record<string, string> = { CA: "west sacramento", IL: "chicago heights,chicago ridge,north chicago,west chicago,naperville" };
/** Every town the table knows, with the names it is read by ("miami beach", "迈阿密海滩"): where one's name holds a listed
 *  city's ("Miami Beach" holds "Miami"), the place is that town, not the city (src/forms/world.ts). */
export const KNOWN_TOWNS: { en: string; state: string; names: string[] }[] = (() => {
  const byKey = new Map<string, { en: string; state: string; names: string[] }>();
  const put = (en: string, state: string, name = en) => { const k = `${en}|${state}`; const t = byKey.get(k) ?? { en, state, names: [] }; if (!t.names.includes(name)) t.names.push(name); byKey.set(k, t); };
  for (const k of Object.keys(CITY)) { const [en, st] = k.split("|"); put(en, st); }
  for (const [st, names] of Object.entries(OWN_TOWNS)) for (const n of names.split(",")) put(n.trim(), st);
  for (const [zh, at] of Object.entries(ZH_CITY)) { const m = /^(.+), ([A-Z]{2})$/.exec(at); if (m) put(m[1].toLowerCase(), m[2], zh); }
  return [...byKey.values()];
})();

/** Neighbourhoods of the City of Los Angeles, as people write them before "LA" ("Hollywood, LA", "Echo Park, LA"). */
const LA_HOODS = new Set(("hollywood,north hollywood,east hollywood,hollywood hills,echo park,silver lake,silverlake,koreatown,k-town," +
  "ktown,los feliz,atwater village,eagle rock,highland park,glassell park,mount washington,cypress park,lincoln heights,el sereno," +
  "boyle heights,chinatown,little tokyo,downtown los angeles,dtla,pico-union,mid-wilshire,hancock park,larchmont,miracle mile," +
  "fairfax,beverly grove,westwood,brentwood,bel air,bel-air,pacific palisades,century city,west los angeles,sawtelle,palms," +
  "mar vista,playa vista,playa del rey,del rey,westchester,san pedro,wilmington,harbor city,harbor gateway,watts,crenshaw," +
  "leimert park,hyde park,baldwin hills,exposition park,university park,jefferson park,west adams,encino,sherman oaks,studio city," +
  "van nuys,reseda,tarzana,woodland hills,canoga park,chatsworth,northridge,granada hills,porter ranch,west hills,winnetka," +
  "lake balboa,north hills,valley village,valley glen,panorama city,arleta,mission hills,sylmar,pacoima,sun valley,sunland," +
  "tujunga,sunland-tujunga,shadow hills,lake view terrace,toluca lake,thai town,little armenia,historic filipinotown," +
  "cheviot hills,rancho park,south los angeles,south la,south central,montecito heights,harvard heights").split(","));
/** Names Louisiana has too, where "LA" stays Louisiana: its municipalities, census places and parishes (read 2026-12-09
 *  on Wikipedia's lists of them: Arcadia, Westlake and Venice; Vernon Parish) and New Orleans's and Baton Rouge's own
 *  neighbourhoods (Mid-City, the Arts District). */
export const LOUISIANA_TOO = new Set(["arcadia", "vernon", "venice", "westlake", "mid-city", "mid city", "arts district"]);
let LA_COUNTY: Set<string> | undefined;
const laCounty = () => LA_COUNTY ??= new Set(Object.entries(CITY).filter(([k, r]) => r.county === "LAC" && k.endsWith("|CA")).map(([k]) => k.split("|")[0]));
/** The places "LA" stands for Los Angeles after: the county's towns and the city's neighbourhoods (property tests). */
export const losAngelesNames = (): string[] => [...laCounty(), ...LA_HOODS].filter(n => !LOUISIANA_TOO.has(n));
/** The city's neighbourhoods alone, for the first box on the site (scripts/where-data.mts). */
export const losAngelesHoods = (): string[] => [...LA_HOODS];
const LA_END = /,\s*(?:la|l\.\s?a\.?)(\s+\d{5}(?:-\d{4})?)?([\s?!.]*)$/i;
const LA_ALONE = /^((?:.*?\b(?:in|at|near)\s+)?)(?:la|l\.\s?a\.?|dtla|downtown (?:la|l\.\s?a\.?|los angeles))([\s?!.]*)$/i;
/** "LA" after a name with no comma ("Santa Monica LA", "New Orleans LA"), with its ZIP or not: in capitals, as a code is
 *  written ("Ooh La La" is a name). */
const LA_SPACE = /^(.*?[A-Za-z\u00c0-\u024f.'])\s+(?:LA|L\.\s?A\.?)(\s+\d{5}(?:-\d{4})?)?([\s?!.]*)$/;
/** The parts of Los Angeles people name with "LA" in them: East LA is its own county town, West and South LA are the
 *  city's, and LA County is the county. */
const LA_PARTS: [RegExp, string][] = [
  [/\beast (?:la|l\.\s?a\.?)(?=[\s?!.]*$)/i, "East Los Angeles, CA"],
  [/\bwest (?:la|l\.\s?a\.?)(?=[\s?!.]*$)/i, "West Los Angeles, Los Angeles, CA"],
  [/\bsouth (?:la|l\.\s?a\.?)(?=[\s?!.]*$)/i, "South Los Angeles, Los Angeles, CA"],
  [/\b(east|west|south) (?:la|l\.\s?a\.?)(?=\s*,\s*(?:ca|calif\.?|california)\b)/i, "$1 Los Angeles"],
  [/\b(?:la|l\.\s?a\.?) county\b(?!\s*,)/i, "Los Angeles County, CA"],
  [/\b(?:la|l\.\s?a\.?) county\b/i, "Los Angeles County"],
];
/** "LA" or "L.A." written as the city before California ("LA, CA", "L.A., California"). */
const LA_THEN_CA = /(^|,\s*|\b(?:in|at|near)\s+)(?:la|l\.\s?a\.?)(?=\s*,\s*(?:ca|calif\.?|california)\b)/i;
/** The name before "LA": its last words that are a Los Angeles name ("Bakery in Santa Monica" is Santa Monica). */
function laNameIn(before: string): string | undefined {
  const words = (/\b(?:in|at|near)\s+(.+)$/i.exec(before)?.[1] ?? before).trim().toLowerCase().replace(/\s+/g, " ").split(" ");
  for (let k = Math.min(4, words.length); k >= 1; k--) {
    const n = words.slice(-k).join(" ");
    if (n === "los angeles" || laCounty().has(n) || LA_HOODS.has(n)) return n;
  }
  return undefined;
}
/** A town and its state's code written without a comma, "Columbus GA" or "Bakery in Paris TX", read with the comma, so
 *  the code is the state's: until 2026-12-14 "Bakery in Columbus GA" was planned in Columbus, Ohio, and "Bakery in
 *  Paris TX" as no place. Only a code in capitals ("in Portland or" is no state) after a town the places database has
 *  in that state; Louisiana's "LA" is read by losAngelesSaid below. */
let TOWN_NAMES: Set<string> | undefined;
const knownTown = (name: string) => (TOWN_NAMES ??= new Set(KNOWN_TOWNS.flatMap(t => t.names.map(n => n.toLowerCase())))).has(name);
function codeAfterTown(text: string): string {
  if (!text || /[,，]\s*[a-z]{2}\.?(\s+\d{5}(-\d{4})?)?\s*$/i.test(text)) return text;
  const t = townThenCode(text);
  if (!t || t.at < 0 || t.state === "LA") return text;
  const end = t.at + t.town.length;
  if (text.slice(end).trim().slice(0, 2) !== t.state) return text;
  return `${text.slice(0, end)},${text.slice(end)}`;
}
/** The City of Los Angeles's neighbourhoods whose own names go on an address ("6400 Van Nuys Blvd, Van Nuys, CA 91401") and
 *  that no other town in California has: Brentwood, Fairfax, Del Rey, Westwood and Mission Hills are elsewhere too. */
const LA_MAIL = new Set(("hollywood,north hollywood,east hollywood,van nuys,sherman oaks,encino,tarzana,reseda,northridge,chatsworth,canoga park," +
  "woodland hills,west hills,winnetka,porter ranch,granada hills,north hills,panorama city,pacoima,arleta,sylmar,sun valley,sunland,tujunga," +
  "studio city,valley village,valley glen,toluca lake,lake view terrace,lake balboa,san pedro,wilmington,harbor city,harbor gateway," +
  "pacific palisades,playa del rey,playa vista,venice,mar vista,eagle rock,echo park,silver lake,los feliz,boyle heights,koreatown,little tokyo").split(","));
/** "Van Nuys, CA" is in the City of Los Angeles, unless its ZIP is somewhere else's. Until 2026-12-25 it was planned as a town
 *  nobody had read, with four rows to be confirmed in place of the city's own steps. */
function hoodInLA(text: string): string {
  const m = /^(.*?)([^,]+?)(\s*,\s*(?:ca|calif\.?|california)\.?)(\s+(\d{5})(?:-\d{4})?)?([\s?!.]*)$/i.exec(text);
  if (!m || (m[5] && !/^9[01]/.test(m[5]))) return text;
  const name = (/\b(?:in|at|near)\s+(.+)$/i.exec(m[2])?.[1] ?? m[2]).trim().toLowerCase().replace(/\s+/g, " ");
  return LA_MAIL.has(name) ? `${m[1]}${m[2]}, Los Angeles${m[3]}${m[4] ?? ""}${m[6]}` : text;
}
/** Los Angeles where people write it as "LA", Louisiana's postal code: "Hollywood, LA" and "Santa Monica, LA" are in
 *  California ("Hollywood, Los Angeles, CA", "Santa Monica, CA"), and so are "Los Angeles, LA", "Bakery in LA", "L.A."
 *  and "DTLA"; a town Louisiana has too ("Arcadia, LA", "Venice, LA") and every other town stays in Louisiana, unless
 *  its ZIP is California's ("Venice, LA 90291"). Until 2026-12-09 every reader planned "Hollywood, LA" in Louisiana.
 *  Written without the comma, a Los Angeles name before "LA" is Los Angeles too ("Santa Monica LA", "Echo Park LA"), and
 *  any other name is no city unless a ZIP says where ("New Orleans LA 70112" is Louisiana): until the 2026-12-09
 *  16:40 bug hunt "Shreveport LA" and "Bakery in New Orleans LA" took the City of Los Angeles's steps, "Santa Monica LA"
 *  the City of Los Angeles's instead of Santa Monica's, and "East LA", "South LA", "LA County" and "L.A., California"
 *  read as no city at all.
 *  The registry, the plan, sign-up and the agent read places through here, so each reads it the same way. */
export function losAngelesSaid(text: string): string {
  text = hoodInLA(codeAfterTown(hoodSaid(text, knownTown)));
  if (!text || !/\bl\.?\s?a\b|dtla/i.test(text)) return text;
  for (const [re, to] of LA_PARTS) if (re.test(text)) return text.replace(re, to);
  if (LA_THEN_CA.test(text)) return text.replace(LA_THEN_CA, "$1Los Angeles");
  const end = LA_END.exec(text);
  if (end) {
    const before = text.slice(0, end.index), zip = end[1] ?? "", z3 = zip ? Number(zip.trim().slice(0, 3)) : 0;
    // a ZIP decides: Louisiana's (700 to 714) or another state's stays as written, California's (900 to 961) is California
    if (zip && !(z3 >= 900 && z3 <= 961)) return text;
    const part = before.split(",").pop() ?? "";
    const name = (/\b(?:in|at|near)\s+(.+)$/i.exec(part)?.[1] ?? part).trim().toLowerCase().replace(/\s+/g, " ");
    const tail = `${zip}${end[2]}`;
    if (!zip && LOUISIANA_TOO.has(name)) return text;
    if (name === "los angeles" || laCounty().has(name)) return `${before}, CA${tail}`;
    if (LA_HOODS.has(name)) return `${before}, Los Angeles, CA${tail}`;
    return zip ? `${before}, CA${tail}` : text;
  }
  // in a line the city's name alone, which every reader knows ("Bakery in Los Angeles"); on its own, the city and state
  const alone = LA_ALONE.exec(text);
  if (alone) return `${alone[1]}Los Angeles${alone[1] ? "" : ", CA"}${alone[2]}`;
  // no comma before "LA": a Los Angeles name or a ZIP of California's makes it California, another ZIP its own state
  const sp = LA_SPACE.exec(text);
  if (sp && !sp[1].includes(",")) {
    const before = sp[1], zip = sp[2] ?? "", z3 = zip ? Number(zip.trim().slice(0, 3)) : 0, tail = `${zip}${sp[3]}`;
    const name = laNameIn(before);
    const ca = zip ? z3 >= 900 && z3 <= 961 : !!name && !LOUISIANA_TOO.has(name);
    if (ca && name && !laCounty().has(name) && name !== "los angeles") return `${before}, Los Angeles, CA${tail}`;
    if (ca) return `${before}, CA${tail}`;
    // any other name is read by its ZIP alone: Louisiana's makes it Louisiana; without one it is no city at all, since a
    // neighbourhood the list lacks ("Fashion District LA") and a Louisiana town ("Shreveport LA") are written alike
    if (zip) return `${before}, LA${tail}`;
  }
  return text;
}

/** The county row for a city the caller already knows ("San Jose", "CA"). */
export function countyFor(city: string, state: string): { county?: County; unincorporated: boolean; ownHealth?: { en: string; zh: string } } {
  const row = CITY[`${city.toLowerCase().replace(/\s+/g, " ").trim()}|${state.toUpperCase()}`];
  return { county: row ? COUNTIES[row.county] : undefined, unincorporated: !!row?.uninc, ownHealth: row?.ownHealth };
}

export type UsPlace = { city?: string; state?: string; county?: County; unincorporated: boolean; ownHealth?: { en: string; zh: string }; locality: string;
  /** The city the address is mailed as when its ZIP lies outside it ("atlanta" for 30341): that city's own steps don't apply. */
  postal?: string; zip?: string };

/** The city, state and county of a US place: "100 W Main St, Alhambra, CA 91801", "Alhambra, CA", "加州阿罕布拉". */
export function usPlace(where: string): UsPlace {
  // "Hollywood, LA" is Los Angeles, not Louisiana (losAngelesSaid above)
  let t = losAngelesSaid(where.trim());
  // a county named in Chinese ("洛杉矶县") is that county, not the city inside its name (until 2026-12-09 it read as the City of Los Angeles)
  // (only a name one county has, and only with no town named beside it: "洛杉矶县阿罕布拉" is still Alhambra)
  const zhCounty = Object.values(COUNTIES).find(c => t.includes(c.zh) && Object.values(COUNTIES).filter(o => o.zh === c.zh).length === 1
    && !Object.keys(ZH_CITY).some(zh => t.replace(c.zh, "").includes(zh)));
  if (zhCounty) t = `${zhCounty.en}, ${zhCounty.state}`;
  else for (const [zh, en] of Object.entries(ZH_CITY)) if (t.includes(zh)) { t = en; break; }
  const locality = usLocality(t);
  const parts = locality.split(",").map(s => s.trim()).filter(Boolean);
  let state: string | undefined, city: string | undefined;
  // a state's postal code: after a comma ("Plano, TX"), or after the city without one ("Richardson TX 75083"). Only a real
  // state's code counts: "SF" isn't one
  const m = STATE_RX.exec(locality), bare = m ? null : STATE_NO_COMMA.exec(parts[parts.length - 1] ?? "");
  if (m && US_STATE_CODES.has(m[1].toUpperCase())) { state = m[1].toUpperCase(); city = parts.length >= 2 ? parts[parts.length - 2] : undefined; }
  else if (bare && US_STATE_CODES.has(bare[2])) state = bare[2];
  else if (!m) {
    for (const [zh, code] of Object.entries(ZH_STATE)) if (t.includes(zh)) state = code;
    // any state written out ("Springfield, Nebraska", "Baton Rouge, Louisiana"); until 2026-12-06 only 16 states were read
    const named = STATE_NAME_END.exec(locality);
    if (named) { state = US_STATE_NAMES[named[1].toLowerCase()]; city = parts.length >= 2 ? parts[parts.length - 2] : undefined; }
  }
  const zip = /\b(\d{5})(-\d{4})?\s*$/.exec(locality)?.[1];
  if (city) city = city.replace(/\d{5}(-\d{4})?/g, "").trim();
  // a sentence before the town is not its name: "opening a bakery in Houston, TX" is in Houston (until 2026-12-14 it took
  // Texas's steps without the City of Houston's); "Lake in the Hills, IL" is a town of its own name
  if (city && state && /\b(?:in|at|near)\s/i.test(city) && !placesNamed(city).some(x => x.country === "US" && x.region === state)) city = city.replace(/^.*\b(?:in|at|near)\s+/i, "").trim() || city;
  if (city && /^\d/.test(city)) city = undefined;
  // the ZIP decides where an address mailed as a big city really is (ZIP above)
  const z = zip ? ZIP[zip] : undefined;
  if (z && (!state || state === ZIP_STATE[zip!.slice(0, 2)]) && (!city || city.toLowerCase() === z.postal)) {
    const cityName = z.city ? z.city.replace(/\b\w/g, ch => ch.toUpperCase()) : undefined;
    return { city: cityName, state: state ?? ZIP_STATE[zip!.slice(0, 2)], county: COUNTIES[z.county], unincorporated: !!z.uninc, locality, postal: z.postal, zip };
  }
  const row = city && state ? CITY[`${city.toLowerCase().replace(/\s+/g, " ")}|${state}`] : undefined;
  // an address that names the county instead of a town ("..., Santa Clara County, CA") is in the county's unincorporated
  // area: the county's steps apply, and no city's
  // ("Unincorporated Los Angeles County, CA" and "LA County, CA" too: until 2026-12-09 both read as no county at all)
  if (!row && city && state && /\bcounty$/i.test(city)) {
    const named = city.toLowerCase().replace(/\s+/g, " ").replace(/^unincorporated /, "").replace(/^la county$/, "los angeles county");
    const county = Object.values(COUNTIES).find(c => c.state === state && c.en.toLowerCase() === named);
    if (county) return { city: undefined, state, county, unincorporated: true, locality };
  }
  return { city, state, county: row ? COUNTIES[row.county] : undefined, unincorporated: !!row?.uninc, ownHealth: row?.ownHealth, locality, ...(zip ? { zip } : {}) };
}
