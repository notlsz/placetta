// Which licensed trades a business line names (a pharmacy, a gun shop, a daycare and the rest). The trades and their
// federal licences are data in tradeData.ts, kept apart so Odelia's server copy carries them packed (LESSONS
// 2026-12-09 "the seven bug-hunt fixes put Odelia's server function over its size line").
import { FIRM_NAMED, TRADES, type TradeKey } from "./tradeData";
import { clientsFirst, servedOut, startsWithClient } from "./served";
import { firmTwin } from "./twins";
import { ANIMAL_MEDICINE, PEOPLE_TRADES, servesAnimals } from "./animals";
import { simp } from "../zhFold";
export { TRADE_KEYS, TRADES, TRADE_FORMS, type Trade, type TradeKey } from "./tradeData";

/** The text of a pattern that matches a firm named for its trade after a name of its own ("Smith Yoga", "Smith
 *  Events"): the trade's words, then its legal form or "Group" or not, at the end of the line (FIRM_NAMED in
 *  tradeData.ts). */
export const firmNamed = (words: string) => FIRM_NAMED.replace("{words}", () => words);
/** A law firm named for the law after a name of its own ("Smith Law", "Garcia Family Law", "Smith Law PLLC"), and not a
 *  law that names no firm ("Martial law", "Murphy's law", "Brother in law"): the words for firmNamed. */
export const LAW_FIRM_NAMED = String.raw`(?<!\b(?:martial|case|common|natural|murphy'?s|moore'?s|newton'?s|sod'?s|parkinson'?s|sharia|canon|in|by|the|of|and|&)\s)law`;

/** A maker, a brand, a supplier, a wholesaler, a school, a software firm or a marketing agency for a trade is not the trade. */
const NOT_TRADE = /(?<!\b(?:nursery|after|driving|cdl) |\b(?:pre|after)-)\bschools?\b|\b(?:manufactur\w*|factor(?:y|ies)|makers?|brands?|suppl(?:y|ies)|equipment|kits?|box(?:es)?|subscriptions?|wholesal\w*|distribut\w*|importers?|exporters?|apps?|software|saas|platform|marketing|advertising|seo|photograph\w*|videograph\w*|recruit\w* for|consult\w* for|repairs? for|cleaning for|janitorial|accounting for|insurance for|law firm for|staffing for|school of|academy|academies|courses?|classes|training (?:center|school|program|academy)|bootcamp|podcast|magazine|blog|youtube|tiktok)\b|工厂|批发|经销|软件|培训/i;

/** The same mistake in other languages: a maker, wholesaler, school or software firm for a trade. */
const NOT_TRADE_ABROAD = /\b(?:fabric(?:a|as|ante|antes)|fabrique|usines?|fabrik\w*|hersteller\w*|gro(?:ss|ß)handel\w*|mayoristas?|grossistes?|ingrosso|atacad\w*|distribuidor\w*|distributeurs?|escuelas?(?! infantil)|ecoles?(?! maternelle)|schulen?|scuola|escola|cursos?|formation|ausbildung|software|logiciels?|okul\w*|kurs\w*|sekolah|kursus|pelatihan|paaralan|shule|skoler?|skola|koulu\w*|opleiding\w*|truong day|khoa hoc)\b|工場|工场|卸売|卸卖|専門学校|学校|공장|도매|학원|학교|(?<![а-я])(?:школ|курс|академи|обучени)|مدرسة|معهد|أكاديمية|دورات|(?<![ऀ-ൿ])(?:स्कूल|अकादमी|प्रशिक्षण)(?![ऀ-ൿ])|โรงเรียน|หลักสูตร/;

/** Each trade in Spanish, Portuguese, French, Italian, German, Japanese and Korean (and a massage or tattoo parlour in
 *  every language Placetta speaks: until 2026-12-10 a Массажный салон, a Masaj salonu, a Tattoostudio, a Тату-салон, a
 *  Dövme stüdyosu or a ร้านนวด got no state licence for it), read with accents off and
 *  Traditional Chinese folded to Simplified (the trades' own words are English and Simplified Chinese only, so until
 *  2026-12-09 a 藥房 in Hong Kong, a farmacia in Madrid and a 약국 in Seoul got no pharmacy licence). */
const ABROAD: Partial<Record<TradeKey, RegExp>> = {
  pharmacy: /\b(?:farmacias?|pharmacies?|apothekes?|apotheken|drogaria)\b|薬局|药局|ドラッグストア|약국/,
  firearms: /\b(?:armerias?|armureries?|armeria|waffen(?:laden|geschaft|handler|handel)|loja de armas)\b|銃砲店|銃砲|총포/,
  pawn: /\b(?:casas? de empeno|montes? de piedad|pfandhaus|pfandleih\w*|preteurs? sur gages|casas? de penhores?|monte dei pegni|banco dei pegni)\b|質屋|전당포/,
  carDealer: /\b(?:concesionarios? (?:de )?(?:autos|coches|carros|automoviles|vehiculos|motos)|agencias? de (?:autos|coches|carros)|autohaus|autohandler|autohandel|gebrauchtwagen\w*|concessionnaires? (?:automobiles?|autos?)|concessionari[oa]? (?:auto|d'auto)|concessionarias? de veiculos)\b|中古車販売|중고차|자동차 판매/,
  childCare: /\b(?:guarderias?|escuelas? infantil(?:es)?|ecoles? maternelles?|estancias? infantil(?:es)?|jardin(?:es)? (?:de ninos|infantil(?:es)?)|creches?|garderies?|asil[oi] nido|kinderkrippen?|kindertagesst\w*|kinderg(?:a|ae)rten)\b|保育園|保育所|幼稚園|託児所|어린이집|유치원/,
  massage: /\b(?:masajes?|massages|massag(?:en|epraxis|estudio|estudio|esalon|esalong|eklinik|einstitut|epraktijk|ist(?:a|as|in|en|e)?)|massaggi|massagens?|centro de masajes|massasje\w*|hieron\w*|hieroja\w*|masaj\w*|mat[- ]?xa|(?:panti |rumah |spa )?pijat|masahe|hilot|masaji|tausa)\b|マッサージ|指圧|마사지|(?<![а-я])массаж|مساج|تدليك|(?<![ऀ-ൿ])(?:मसाज|मालिश|মাসাজ|ম্যাসাজ|મસાજ|માલિશ|மசாஜ்|మసాజ్|ಮಸಾಜ್|മസാജ്)(?![ऀ-ൿ])|ร้านนวด|นวดแผนไทย|นวดไทย|นวดเท้า|นวดน้ำมัน|นวดสปา|สปานวด|ማሳጅ/,
  tattoo: /\b(?:tatuajes?|tatouages?|tatoueurs?|tatuaggi|tatuagens?|tatuadores?|tattoo(?:studio|stube|studios|salon|salong|shop|butik)|tatowier\w*|tatoe\w*|tatover\w*|tatovor\w*|tatuer\w*|tatuoi\w*|dovme\w*|xam hinh|tiem xam|(?:studio|toko|jasa|salon) tato|tato (?:studio|shop))\b|タトゥー|彫り[師师]|타투|문신|(?<![а-я])тату|وشم|تاتو|(?<![ऀ-ൿ])(?:टैटू|टॅटू|ট্যাটু|ટેટૂ|ટેટુ|டாட்டூ|టాటూ|ಟ್ಯಾಟೂ|ടാറ്റൂ)(?![ऀ-ൿ])|ร้านสัก|สักลาย|แทททู|แทตทู|ንቅሳት/,
  contractor: /\b(?:constructoras?|contratistas?|plomer(?:o|os|ia)|fontaner(?:o|os|ia)|electricistas?|plombiers?|plomberie|electriciens?|klempner\w*|elektriker\w*|bauunternehm\w*|idraulic[oi]|elettricist[ai]|impresa edile|encanador(?:es)?|eletricistas?|empreiteiras?)\b|工務店|建設会社|건설회사|인테리어 시공|^(?:electricidad|construcciones|remodelaciones|pintores|techos|techados|cercas|concretos?(?! premezclado)|soldaduras?|carpinteria|aire acondicionado|calefaccion y aire|aire y calefaccion)\b|\bservicios? de (?:pintura|remodelacion|construccion|techado|soldadura|electricidad|aire acondicionado)\b/,
  realEstate: /\b(?:inmobiliarias?|bienes raices|agences? immobilieres?|agents? immobiliers?|immobilienmakler\w*|maklerburo|immobilienburo|agenzi[ae] immobiliar[ei]|imobiliarias?|corretor(?:a|es)? de imoveis)\b|不動産|부동산|공인중개사/,
  funeral: /\b(?:funerari(?:a|as|o)|pompes funebres|bestatt(?:ung\w*|er)|onoranze funebri|agenzia funebre)\b|葬儀社|葬儀場|장례식장/,
  mover: /\b(?:mudanzas?|demenage(?:ment|ments|urs?)|umzug(?:sfirma|sunternehmen|sservice)?|traslochi|mudancas)\b|引越し|引っ越し|이삿짐|포장이사/,
  security: /\b(?:seguridad privada|empresa de seguridad|agences? de securite|societes? de securite|sicherheitsdienst\w*|wachdienst\w*|vigilanza privata|istituto di vigilanza|seguranca privada)\b|警備会社|경비업체/,
  homeCare: /\b(?:atencion domiciliaria|cuidados? a domicilio|aide a domicile|soins a domicile|ambulante[rn]? pflegedienst|pflegedienst\w*|assistenza domiciliare|cuidados? domiciliar(?:es)?)\b|訪問介護|방문요양/,
  careHome: /\b(?:residencias? (?:de ancianos|geriatricas?|de mayores)|asilos? de ancianos|maisons? de retraite|ehpad|pflegeheim\w*|altenheim\w*|seniorenheim\w*|cas[ae] di riposo|lar(?:es)? de idosos|casas? de repouso)\b|老人ホーム|介護施設|요양원/,
  vet: /\b(?:veterinari[ao]s?|clinicas? veterinarias?|cliniques? veterinaires?|veterinaires?|tierarzt\w*|tierklinik\w*|tierarztpraxis)\b|動物病院|동물병원/,
  clinic: /\b(?:clinicas? (?:dental(?:es)?|medicas?)|consultorios? (?:medicos?|dental(?:es)?)|dentistas?|cabinets? (?:medicaux|medical|dentaire)|dentistes?|arztpraxis|zahnarzt\w*|studio (?:medico|dentistico)|clinica dentale|clinica medica)\b|(?<!ペット|動物)クリニック|歯科(?!技工)|诊疗所|치과|(?<!국회)의원/,
  lodging: /\b(?:hoteles|hosterias?|pousadas?|posadas?|auberges?|chambres? d'hotes|gasthaus|gasthof|albergo|alberghi|ostell[oi]|hospedaje|hostal(?:es)?)\b|ホテル|旅館|ゲストハウス|호텔|모텔|게스트하우스|펜션/,
  travelAgency: /\b(?:agencias? de viajes?|agences? de voyages?|reiseburo\w*|reiseagentur\w*|agenzi[ae] (?:di )?viaggi|agencias? de viagens?)\b|旅行代理店|旅行会社|여행사|^viajes\b|\b(?:tours y viajes|viajes y tours)\b/,
  // and the Spanish firms named for their trade before a name of their own ("Seguros García", "Préstamos López",
  // "Grúas Hernández", "Óptica Ruiz", "Servicios de Impuestos"), read at the start of the line: until 2026-12-10 each
  // got no licence step, where its English twin got one ("Seguros" alone is insurance only first: "Viajes Seguros" is
  // a travel agency, a préstamo de libros a library's loan, a grúa industrial a crane)
  insurance: /^seguros\b|\bagencias? de seguros\b|\baseguranzas?\b|\bseguros (?:de (?:autos?|vida|salud|casa|negocios)|comerciales)\b/,
  lending: /^prestamos\b(?! de (?:libros|herramientas|juguetes|ropa|equipo))|\bprestamistas?\b|\bprestamos (?:hipotecarios|personales|de dinero)\b|^hipotecas\b/,
  towing: /^gruas\b(?! (?:industriales|torre|de construccion|para))|\bservicios? de gruas?\b|\bgruas y arrastres?\b/,
  optician: /^opticas?\b(?! (?:industrial|de precision|cuantica|fisica))/,
  taxPreparer: /\b(?:servicios? de impuestos|preparacion de impuestos|preparadores? de impuestos|declaraciones de impuestos)\b|^impuestos\b(?! (?:sobre|a la|al|de ventas?|a las ventas))/,
  // and a carrier or a taxi firm (2026-12-11): "Transportes García" and "Fletes López" are trucking firms, as
  // "Transportes Silva" is in Portuguese, though public transport (transportes públicos), a school or tour bus
  // (transportes escolares, turísticos) and a mover (fletes y mudanzas) aren't
  motorCarrier: /^(?:transportes(?! (?:publicos|escolares|turisticos|de pasajeros|de personal))|fletes(?! y mudanzas))\s+\S|\btransportes? de (?:carga|mercancias)\b|\btransport(?:eur)?s? routiers?\b|\bautotrasport\w*|\btrasporto merci\b|\bfuhrunternehm\w*|\blkw[- ]transport\w*|運送会社|トラック運送|화물운송|운송회사/,
  forHire: /\b(?:servicios? de|empresa de|compania de|linea de|sitio de|cooperativa de|servico de|compagnies? de|societes? de|entreprises? de) taxis?\b|\b(?:servicios? de|renta de|alquiler de) limusinas?\b|\btaxiunternehm\w*|\btaxibetrieb\w*|\btaxizentrale\b|\bnoleggio con conducente\b|タクシー会社|ハイヤー|택시회사/,
  // and a secondhand or gold buyer, and a scrap metal dealer or wrecking yard (2026-12-11): a Goldankauf, compro oro,
  // brocante, dépôt-vente, An- und Verkauf, 古物商 or リサイクルショップ (Japan's secondhand shops need the police's 古物商
  // permit), and a chatarrería, deshuesadero, yonke, desguace, ferrailleur, Schrotthandel, rottamaio, ferro-velho,
  // スクラップ or 고물상
  secondhand: /\b(?:compro (?:oro|ouro)|compra(?:mos)? (?:oro|ouro)|compraventa de (?:oro|joyas|articulos usados)|tiendas? de segunda mano|goldankauf\w*|edelmetallankauf\w*|gebrauchtwaren(?:handel|handler|laden|geschaft)\w*|an- und verkauf|achat (?:d'|de l')or|rachat d'or|brocante(?:s|urs?)?|depots?-ventes?|antiquaires?|mercatino dell'usato|negozio dell'usato|lojas? de usados)\b|古物商|リサイクルショップ|[買买]取(?:専門|专门)?店|金[買买]取|중고(?:품|매장|가게|상점)|금 ?매입/,
  scrapMetal: /\b(?:chatarrer(?:ia|ias|o|os)|deshuesaderos?|yonkes?|desguaces?|ferrailleurs?|casses? auto(?:mobiles?)?|recuperation de metaux|schrott(?:handel|handler|platz|hof|ankauf|verwertung)\w*|autoverwertung\w*|rottamai?[oa]?|autodemolizion[ei]|ferros?-velhos?|sucateiros?)\b|スクラップ(?:業|買取|ヤード)?|金属くず|解体屋|고물상|폐차장|고철/,
  employmentAgency: /\b(?:agencias? de (?:empleo|colocacion|trabajo|emprego)|agences? (?:d'emploi|de placement|d'interim)|personalvermittlung\w*|arbeitsvermittlung\w*|zeitarbeit\w*|agenzi[ae] (?:per il lavoro|interinal[ei]))\b|人材紹介|人材派遣|職業紹介|직업소개소|인력사무소/,
};

/** A line read for matching: lower case, accents off, Traditional Chinese folded to Simplified. Never shown. */
const fold = (w: string) => simp(w.toLowerCase()).normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");

/** A place to eat or drink named on the line, in English and Spanish with accents off ("Techos Bar & Grill", "Viajes
 *  Café", "Seguros Tacos", "Grúas Mariscos", "Concreto Cocina"), and not the eateries a firm works for ("Seguros para
 *  restaurantes", "Remodelaciones de restaurantes") or a kitchen it builds ("Remodelaciones Cocinas y Baños", "Cocinas
 *  integrales", "Kitchen & Bath"). Until 2026-12-11 a Spanish trade word at the start of such a line (70d38a77d) gave the
 *  café a contractor's, travel agency's, insurance agent's, lender's or tax preparer's licence step, and "Concreto
 *  Cocina" or "Grúas Mariscos" lost every food permit. */
const EATS = /(?<!\b(?:para|de|del|de los|de las|for|to|a|y equipo de|equipo para)\s)\b(?:restaurant(?:e|es)?s?|cafes?|cafeterias?|coffee|taquerias?|tacos|mariscos|antojitos|pupuserias?|panaderias?|pastelerias?|paleterias?|neverias?|heladerias?|birrierias?|pizzerias?|pizzas?|burgers?|hamburguesas|grill|bar|bares|cantinas?|bistros?|food trucks?|bakery|bakeries|loncherias?|fondas?|comedor|tortas|tamales|raspados|jugos|juguerias?|cevicherias?|churros|sushi|bbq|barbacoa|carnitas|diner|deli|eatery|cocina(?! (?:y banos?|integral(?:es)?))|kitchen(?! (?:&|and|y) bath| cabinets?| remodel))\b/;

/** The licensed trades a business line names, in any of the languages above (ABROAD) and in Traditional Chinese. */
/** A place to eat or drink named last on a line, after a trade's word that is only its name ("The Plumbers Arms",
 *  "Bricklayers Arms pub", "Handyman Burger", "Trucking Café", "Gold Buyers Bar", "Locksmith Tavern"): until 2026-12-11
 *  each got the trade's licence step. Not after for or to ("Plumbing for bars"), nor a café run with the trade ("Pharmacy &
 *  café" keeps its pharmacy), and a hotel's or
 *  a gun range's own trade stays (a hotel's bar, a range's café): EATS_LAST_KEEPS. */
const EATS_LAST = /(?<!\b(?:for|to|serving|servicing|in|at|of|para|pour|fur|für|per)\s(?:\S+\s)?)(?<!(?:&|\+|\/|\band|\bwith|\bplus)\s)\b(?:restaurants?|caf[eé]s?|coffee(?: (?:shop|house|bar|co\.?|company|roasters?))?|tea ?house|diner|bistro|cantina|eatery|deli|burgers?|pizza|pizzeria|bbq|smokehouse|bar(?: (?:&|and) grill(?:e)?)?|pub|tavern|saloon|taproom|brew ?pub|brewery|brewing(?: co\.?| company)?|wine bar|beer garden|\w+s'? arms(?: pub| inn)?)(?:,?\s+(?:llc|l\.l\.c\.?|inc\.?|co\.?|ltd\.?))?\.?$/i;
const EATS_LAST_KEEPS = new Set<TradeKey>(["lodging", "firearms"]);
/** Whether a line names a place to eat or drink last, after at least one other word. */
const eatsLast = (raw: string): boolean => /\S\s+\S/.test(raw) && EATS_LAST.test(raw.trim())
  && !/\b(?:for|to|who|that|which|help\w*|serves|serving|servicing|served|cater\w*|suppl\w*|work\w*|specializ\w*|para|pour|für|per)\b/i.test(raw);

export function tradesOf(what: string): TradeKey[] {
  const raw = (what || "").trim();
  if (!raw) return [];
  // a firm named for its trade first, in French or Portuguese, has its English twin's trades ("Remorquage Dupont")
  const twin = firmTwin(raw);
  if (twin) return tradesOf(twin);
  // the raw line keeps its Japanese kanji (職業紹介, 動物病院); the folded one reads Traditional and accents
  const strip = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  const fr = fold(raw), lr = strip(raw);
  if (NOT_TRADE.test(raw) || NOT_TRADE.test(fr) || NOT_TRADE_ABROAD.test(fr) || NOT_TRADE_ABROAD.test(lr)) return [];
  // the trade a firm serves isn't its own: "Pharmacy consulting", "Hotel cleaning service" (servedOut)
  const w = servedOut(raw), f = fold(w), lower = strip(w);
  // and a firm named for its trade after a name of its own, read on the whole line, where servedOut takes the name for
  // a client ("Smith Insurance", "Bay Area Staffing"), or after the business it serves where servedOut reads the line
  // so ("Restaurant electrical", "Hotel security"; not "Restaurant construction", the client's own work: namedTrades)
  const byNames = namedTrades(raw), byName = (t: (typeof TRADES)[number]) => byNames.includes(t.key);
  // the Spanish trade words read at the start of the line ("Seguros García", "Techos López") name a café's or a taquería's
  // own name when the line names a place to eat or drink (EATS): read them there one space in, where ^ no longer holds
  const eats = EATS.test(lower), af = eats ? ` ${f}` : f, al = eats ? ` ${lower}` : lower;
  const names = (t: (typeof TRADES)[number]) => t.re.test(w) || t.re.test(f) || !!ABROAD[t.key]?.test(af) || !!ABROAD[t.key]?.test(al) || byName(t);
  // a trade's own not reads the whole line, the words servedOut took off included: "Jewelry appraisal" is no real estate
  // appraiser, "Payroll tax services" no tax preparer, though "jewelry" and "payroll" name whom a firm serves
  // (but not the business a trade names first as its client: the "store" in "Liquor store plumber" names no plumbing
  // supply store, and the "home" in "Nursing home security company" no home security systems)
  const whole = w.trim() === clientsFirst(raw) ? w : raw, wf = whole === raw ? fr : f;
  const not = (t: (typeof TRADES)[number]) => !!t.not && (t.not.test(w) || t.not.test(f) || t.not.test(whole) || t.not.test(wf));
  const found = TRADES.filter(t => names(t) && !not(t)).map(t => t.key);
  // an animal's daycare, hotel, hospice, massage or funeral home takes none of the licences for the care of people, and
  // its doctor, dentist or chiropractor is a vet: until 2026-12-10 "Daycare for dogs" took a child care centre's
  // licence, "Hotel for cats" a hotel's, "Nursing home for cats" a care home's and "Dentist for pets" a clinic's
  // (src/forms/animals.ts)
  const pets = servesAnimals(raw), keys = pets ? found.filter(k => !PEOPLE_TRADES.has(k)) : found;
  if (pets && ANIMAL_MEDICINE.test(raw) && !keys.includes("vet") && !keys.includes("pharmacy")) keys.push("vet");
  // a vet's clinic is the vet's (獸醫診所, 兽医诊所), as "veterinary clinic" is (the clinic row's own not), and a
  // brokerage that manages property too holds the broker's licence that managing it asks for, and a firm that manages
  // vacation rentals for their owners is a property manager, not a hotel ("Vacation rental management")
  const vetOwn = keys.includes("vet") ? keys.filter(k => k !== "clinic") : keys;
  // a pub, café or grill named for a trade takes none of its licences ("The Plumbers Arms", "Handyman Burger")
  const own = eatsLast(raw) ? vetOwn.filter(k => EATS_LAST_KEEPS.has(k)) : vetOwn;
  return own.includes("realEstate") ? own.filter(k => k !== "propertyManager")
    : own.includes("propertyManager") ? own.filter(k => k !== "lodging") : own;
}

/** The trades a firm's own name ends in ("Smith Insurance", "Bay Area Staffing", "Lone Star Dental, PLLC"), or the
 *  business it serves before the trade's word ("Restaurant electrical", "Hotel security"), read on the whole line. */
export function namedTrades(what: string): TradeKey[] {
  const raw = (what || "").trim(), fr = fold(raw);
  if (!raw) return [];
  // after a business the firm could serve, its word names the firm only where servedOut reads the line as that service
  // for those clients ("Restaurant electrical", "Hotel security", "Restaurant insurance", "Bar staffing"), not where
  // the words can be the client's own work ("Restaurant construction", "Hotel remodeling")
  const own = servedOut(raw).trim();
  if (startsWithClient(raw) && (own === raw || !raw.toLowerCase().endsWith(` ${own.toLowerCase()}`))) return [];
  return TRADES.filter(t => !!t.named && (t.named.test(raw) || t.named.test(fr))).map(t => t.key);
}

/** The needs a line's trades set: one each (src/forms/registry.ts Needs). */
export function tradeNeeds(what: string): Partial<Record<TradeKey, boolean>> {
  return Object.fromEntries(tradesOf(what).map(k => [k, true]));
}
