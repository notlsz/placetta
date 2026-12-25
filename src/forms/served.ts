// Who a service firm serves, when its line names them beside the service: "Pharmacy consulting", "Restaurant accounting",
// "Hotel cleaning service", "Bar law firm", "Daycare bookkeeping", 药房咨询, 餐厅代账, and, in the languages that put the
// service first, "Consultoría para restaurantes", "Nettoyage d'hôtels", "Beratung für Apotheken", "Apothekenberatung".
// Those words name its clients, not its own trade: a consultancy for pharmacies needs no pharmacy licence and an
// accountant for restaurants no food manager. Until 2026-12-09 the plan read them as the firm's own (1,422 of 1,872 such
// lines about a licensed trade took that trade's licence, and 141 of 238 about a food or drink business took its food or
// liquor steps), since only "X for Y" and a few words before "consulting" were read as clients (CLIENTS,
// src/forms/registry.ts). A line that joins two businesses keeps both: "Pharmacy and consulting", "Pharmacy with
// consulting services", "Hotel, event planning". One import, which has none: the trades, the sectors and the segment all
// read through it.
import { late } from "../lateWords";

/** The services whose clients a line can name before them (English, and the German words that read the same way). */
const HEAD = String.raw`(?:consult(?:ing|ancy|ancies|ants?)|accounting|accountants?|bookkeep(?:ing|ers?)|billing|payroll|tax (?:preparation|preparers?|prep|services|advis[eo]rs?)|cpas?|law (?:firms?|offices?|practices?|group)|lawyers?|attorneys?|legal (?:services|counsel)|insurance|(?<!\b(?:dental|teeth|tooth|ear|facial|skin|colon|deep|dry)\s)cleaning|janitorial|web(?:site)? (?:design|development)|(?:it|tech|technology|computer) (?:services|support|solutions)|(?:software|app) development|marketing|advertising|seo|branding|public relations|pr (?:firms?|agency|agencies)|copywriting|social media(?: management)?|photograph(?:y|ers?)|videograph(?:y|ers?)|video production|graphic design|interior design|design (?:studios?|agency|agencies|firms?)|training|coaching|tutoring|recruit(?:ing|ment|ers?)|staffing|headhunt\w*|translation|interpret(?:ing|ers?)|compliance|licensing|audit(?:ing|ors?|s)?|apprais(?:als?|ers?|ing)|podcasts?|newsletters?|(?<!\b(?:gun|guns|firearms?|rifles?|pistols?|handguns?|ammo)\s)magazines?|zines?|blogs?|vlogs?|(?:youtube|tiktok|instagram|facebook|twitch) (?:channels?|accounts?|pages?)|websites?|review (?:sites?|websites?|apps?|blogs?)|(?:radio|tv|television|web) (?:shows?|series)|guides?|guidebooks?|director(?:y|ies)|associations?|guilds?|federations?|chambers? of commerce|business brok(?:ers?|erage)|real estate(?: (?:brok(?:ers?|erage)|agents?|agency|agencies|investors?|investments?|developers?|development))?|realtors?|(?:investment|private equity|venture capital|vc) (?:funds?|firms?|groups?|companies)|investors?|(?:permit|license|licensing|code) expedit(?:ers?|ing|ors?)|expedit(?:ers?|ors?)|pest (?:control|management)|exterminat(?:ors?|ing|ion)|grease (?:traps?|trap (?:cleaning|pumping)|collection|recycling)|linens?(?: (?:suppl(?:y|ies)|rentals?))?|laundry(?=\s+services?\b)|signage|signs?|sign (?:makers?|shops?|painters?)|uniforms?(?: suppl(?:y|iers?))?|loyalty(?: (?:programs?|apps?|platforms?|cards?))?|gift cards?|pos (?:systems?|resellers?)|software|apps?|saas|beratung|buchhaltung|reinigung|schulung(?:en)?|versicherung(?:en)?|werbung|fotografie|kanzlei)`;
/** What may follow the service and still be its name: "firm", "services", "agency", "LLC". */
const TAIL = String.raw`(?:\s+(?:firms?|services?|company|companies|co\.?|agency|agencies|group|solutions|studios?|partners|associates|practice|office|center|centre|llc|l\.l\.c\.|inc\.?|ltd\.?|business|specialists?|experts?|professionals?|team|network|consultants?|programs?|academy|school|courses?|brok(?:ers?|erage)|agents?|publishing))*`;
const BEFORE = late(String.raw`^(.+?)\s+(${HEAD}${TAIL})[\s.,;:!]*$`, "i");
/** The service, then whom it serves: "Consulting for breweries", "Staffing agency for nursing homes", "Software for
 *  bars", "Pest control serving restaurants". */
/** The words that come between a service and whom it serves. One list, read the same way here, in the kind and in the
 *  business test (until 2026-12-10 the kind's own copy left out "that serves", so "Podcast that serves gyms" was a
 *  gym). */
export const SERVES = String.raw`(?:for|serving|helping|that (?:serves?|helps?)|who (?:serves?|helps?))`;
/** A trade, a maker or a supplier that names whom it serves after it: "Plumber for restaurants", "Notary for real
 *  estate", "Equipment for restaurants", "Brewery serving restaurants". Read only before "for" and the words like it,
 *  where the firm's own words come first: before a trade ("Master plumber", "Home inspector") a word is the trade's. */
const FIRM = String.raw`(?:plumb(?:ers?|ing)|electricians?|electrical|contractors?|locksmiths?|notar(?:y|ies)(?: publics?)?|roof(?:ers?|ing)|hvac|surveyors?|investigators?|security(?: guards?)?|guards?|movers?|moving|inspectors?|brokers?|agen(?:ts?|cy|cies)|designers?|trainers?|djs?|planners?|painters?|landscap(?:ers?|ing)|handym[ae]n|tutors?|translators?|couriers?|architects?|architecture|engineers?|engineering|deliver(?:y|ies)|drivers?|equipment|suppl(?:y|ies|iers?)|distributors?|wholesal(?:e|ers?)|vendors?|caterers?|catering|printers?|printing|repair(?:s|men)?|technicians?|mechanics?|installers?|installation|maintenance|brew(?:er(?:y|ies|s)?|ing)|winer(?:y|ies)|cider(?:y|ies)|meader(?:y|ies)|distiller(?:y|ies|s)?|roaster(?:y|ies|s)?|manufactur(?:ers?|ing)|makers?|producers?)`;
const FOR = late(String.raw`^((?:.*?\s)?(?:${HEAD}|${FIRM})${TAIL})\s+${SERVES}\s+\S`, "i");
/** The businesses whose own licence a trade's line can name before the trade, as its clients: "Restaurant plumber",
 *  "Bar POS installer", "Pharmacy electrical contractor", "Brewery locksmith". Only these, at the start of the line:
 *  before a trade any other word is the trade's own ("Master plumber", "Home inspector", "Auto mechanic"). */
const CLIENT = String.raw`(?:restaurants?|bars?|pubs?|taverns?|liquor stores?|pharmac(?:y|ies)|day ?cares?(?: cent(?:er|re)s?)?|child ?care(?: cent(?:er|re)s?)?|nursing homes?|hotels?|motels?|baker(?:y|ies)|coffee shops?|caf[eé]s?|brewer(?:y|ies)|winer(?:y|ies)|distiller(?:y|ies)|food trucks?|grocer(?:y|ies)(?: stores?)?|supermarkets?|convenience stores?|(?:hair |nail |beauty )?salons?|barber ?shops?|spas?|(?:dental|medical) (?:offices?|practices?|clinics?)|clinics?|gyms?|fitness (?:cent(?:er|re)s?|studios?)|(?:cannabis )?dispensar(?:y|ies)|hospitals?)`;
/** The trades and suppliers that such a line names after its clients, the firm's own name for itself: "Restaurant
 *  plumber", "Bar supplies", "Hotel landscaping", "Coffee shop web designer". */
const TRADE = String.raw`(?:plumb(?:ers?|ing)|electricians?|electrical(?: contractors?)?|(?:general )?contractors?|locksmiths?|roof(?:ers?|ing)|hvac|refrigeration|flooring|painters?|painting|landscap(?:ers?|ing)|handym[ae]n|carpent(?:ers?|ry)|builders?|remodelers?|architects?|architecture|engineering|designers?|djs?|couriers?|movers|mechanics?|installers?|repairm[ae]n|suppl(?:y|ies|iers?)|haulers?|security(?: guards)?|(?:food|produce|meat|seafood|dairy) distributors?)`;
/** And the work such a firm does, which names the firm only with a word for one after it ("Restaurant construction
 *  company", "Hotel maintenance company"): alone ("Restaurant construction") it can be the client's own work. A
 *  delivery service stays the business it names ("Pharmacy delivery service"), which may deliver its own goods. */
const WORK = String.raw`(?:construction|remodel(?:l?ing)|renovations?|maintenance|installations?|repairs?|equipment|moving|hauling|inspections?)`;
/** Or after the thing it works on: "Restaurant equipment repair", "Bar HVAC repair", "Coffee shop espresso machine
 *  repair". */
const WORKS_ON = String.raw`(?:${TRADE}|equipment|appliances?|hoods?|pos|ice machines?|coolers?|freezers?|ovens?|fryers?|(?:espresso|coffee) machines?)\s+(?:repairs?|rentals?|installations?|maintenance)`;
const CLIENTS_FIRST = late(String.raw`^${CLIENT}\s+((?:.*?\s)?(?:${TRADE}${TAIL}|${WORKS_ON}${TAIL}|${WORK}${TAIL.replace(/\*$/, "+")}))[\s.,;:!]*$`, "i");
/** Whether a line starts with one of those businesses: "Restaurant" in "Restaurant construction". */
const CLIENT_START = new RegExp(String.raw`^${CLIENT}\s`, "i");
export const startsWithClient = (line: string): boolean => CLIENT_START.test((line || "").trim());
/** The same in Chinese, where the service ends the line with no space: 药房咨询, 餐厅代账, 酒店保洁公司, 美甲培训. */
const BEFORE_ZH = /^(.+?)(管理咨询(?:公司)?|咨询(?:公司|服务|顾问|机构)?|顾问(?:公司)?|会计(?:师事务所|事务所|公司|服务)?|代账(?:公司)?|代理记账(?:公司)?|记账(?:公司)?|财税(?:公司|服务)?|律师(?:事务所)?|律所|法律服务|保险(?:代理|经纪)?(?:公司)?|保洁(?:公司|服务)?|清洁(?:公司|服务)|营销(?:公司|策划)?|广告(?:公司)?|摄影(?:工作室)?|网站(?:设计|建设|开发)(?:公司)?|软件开发(?:公司)?|培训(?:机构|中心|学校|班)?|猎头(?:公司)?|翻译(?:公司)?)[\s。.]*$/;
/** A German compound that ends on the service: "Apothekenberatung", "Hotelreinigung", "Gastronomieberatung". */
const COMPOUND = /^(\p{L}{3,}?)(beratung|buchhaltung|reinigung|schulung|versicherung|werbung|fotografie)$/iu;
/** The languages that name the service first and its clients after a word for "for" or "of": "Consultoría para
 *  restaurantes", "Limpieza de hoteles", "Nettoyage d'hôtels", "Consulenza per ristoranti", "Beratung für Apotheken". */
const AFTER = late(/^((?:consultor[ií]a|consultores|asesor[ií]a|asesores|contabilidad|contadores|limpieza|formaci[oó]n|capacitaci[oó]n|seguros|abogados?|marketing|publicidad|fotograf[ií]a|conseil|cabinet (?:de conseil|comptable|d'avocats)|comptabilit[eé]|expert-comptable|nettoyage|formation|assurances?|avocats?|publicit[eé]|consulenza|consulenti|contabilit[aà]|pulizi[ae]|formazione|assicurazioni|avvocat[oi]|studio legale|consultoria|contabilidade|limpeza|forma[cç][aã]o|advogados?|beratung|buchhaltung|reinigung|schulung(?:en)?|versicherung(?:en)?|werbung)(?:\s+[\p{L}-]+)?)\s+(?:para|de|del|de la|de los|de las|pour|des|du|d'|en|per|dei|delle|degli|da|dos|das|em|f[uü]r|von)\s*\S.*$/iu);
/** A trade or a supplier in the languages that name it first and its clients after a word for "for": "Fontanero para
 *  restaurantes", "Plombier pour bars", "Klempner für Apotheken", "Elettricista per hotel", "Cerrajero para bares".
 *  Only after a word for "for": "de", "des" and "von" can name its goods ("Proveedor de vinos"). A distributor stays
 *  out, as it can carry the drink its clients pour. */
const TRADE_ABROAD = String.raw`(?:constructoras?|contratistas?|plomer(?:o|os|a|as|[ií]a)|fontaner(?:o|os|a|as|[ií]a)|electricistas?|alba[ñn]il(?:es)?|plombiers?|plomberie|[ée]lectriciens?|chauffagistes?|couvreurs?|ma[çc]ons?|klempner\p{L}*|elektriker\p{L}*|elektroinstallat\p{L}*|sanit[äa]r\p{L}*|installateur(?:e|en|s)?|dachdecker\p{L}*|bauunternehm\p{L}*|idraulic[oi]|elettricist[ai]|impres[ae] edil[ei]|encanador(?:es)?|canalizador(?:es)?|eletricistas?|empreiteir[oa]s?|cerrajer(?:o|os|a|as|[ií]a)|serruriers?|serrurerie|schl[üu]sseldienst\p{L}*|schlosser\p{L}*|fabbr[oi]|chaveir[oa]s?|serralheir[oa]s?|mudanzas?|d[ée]m[ée]nage(?:ment|ments|urs?)|umzug\p{L}*|traslochi|mudan[çc]as|seguridad|vigilantes?|s[ée]curit[ée]|gardiennage|sicherheitsdienst\p{L}*|wachdienst\p{L}*|vigilanza|sicurezza|seguran[çc]a|proveedor(?:es)?|fournisseurs?|lieferant(?:en)?|fornitor[ei]|fornecedor(?:es)?|instalador(?:es)?|installat(?:eurs?|or[ei])|pintor(?:es)?|peintres?|maler(?:betrieb)?|pittor[ei]|carpinter(?:o|os|[ií]a)|menuisiers?|tischler\p{L}*|falegnam[ei]|mec[áa]nicos?|m[ée]caniciens?|mechaniker|meccanic[oi])`;
const FOR_ABROAD = late(String.raw`^((?:.*?\s)?${TRADE_ABROAD}(?:\s+[\p{L}-]+)?)\s+(?:para|pour|per|f(?:ü|ue?)r)\s+\S.*$`, "iu");
/** Clients named with "my" or "our", in any of these languages, are the writer's own business, not a firm's clients:
 *  "Plombier pour mon bar", "Elettricista per il mio ristorante", "Fornecedor para o meu restaurante" and "Plumber for
 *  my restaurant" ask for a trade for a bar or a restaurant. Until 2026-12-10 the first three, read as a plumber, an
 *  electrician and a supplier (tradeFirst), lost the bar's and the restaurant's own steps. */
const MINE = String.raw`(?:my|our|mi|mis|nuestr[oa]s?|mon|ma|mes|notre|nos|mein(?:e|en|em|er|es)?|unser(?:e|en|em|er|es)?|(?:(?:il|la|i|le|lo|gli)\s+)?(?:mio|mia|miei|mie|nostr[oaie])|(?:(?:o|a|os|as)\s+)?(?:meu|minha|meus|minhas|noss[oa]s?))`;
const OWN_CLIENTS = late(String.raw`(?:^|\s)(?:${SERVES}|para|pour|per|f(?:ü|ue?)r|de|del|des|du|dei|delle|degli|da|dos|das|em|von)\s+${MINE}(?=\s|$)`, "iu");
/** A line that asks for a trade rather than names one, in the languages tradeFirst reads: "Busco fontanero para ...",
 *  "Je cherche un plombier pour ...", "Ich suche einen Elektriker für ...", "Cerco un idraulico per ...", "Preciso de um
 *  encanador para ...", "Contratar electricista para ..." (the English ones are SEEKING and ASKING_FOR, src/plan/line.ts). */
const SEEKS_ABROAD = late(/^(?:(?:yo|je|j'|nous|ich|wir|io|eu|n[oó]s)\s*)?(?:busc(?:o|amos|ando)|necesit(?:o|amos|ando)|contrat(?:ar|o|amos|ando)|quiero|queremos|cherch(?:e|ons|ant)|recherch(?:e|ons|ant)|ai besoin|avons besoin|besoin|such(?:e|en)|brauch(?:e|en)|cerc(?:o|hiamo|asi)|ho bisogno|abbiamo bisogno|serve|prec(?:iso|isamos|isa-se)|procur(?:o|amos|a-se)|contrata-se|se busca|se necesita|on cherche)(?=\s|$)/iu);

/** Words that join two businesses, so that both are the firm's own. */
const JOIN = /\b(?:and|with|plus|also|or|as well as|und|et|avec|mit|con|y)\b|[&+\/,;|]|和|及|与|兼|并|、|，|；/i;

/** A trade's own words, where its line names first the business it serves ("plumber" in "Liquor store plumber"); null
 *  where it names none so. */
export function clientsFirst(line: string): string | null {
  const c = CLIENTS_FIRST.exec(line);
  return c && !JOIN.test(c[1]) ? c[1] : null;
}

/** The service alone when the line names who it serves beside it; the line as it is otherwise. A business line is short:
 *  a longer text (a question, a description) is left as it is, which also keeps the patterns' work small. */
export function servedOut(what: string): string {
  const w = (what || "").trim().replace(/\s+/g, " ");
  if (w.length > 120 || /[?？]/.test(w)) return what;
  // clients that are the writer's own ("pour mon bar", "for my restaurant") name the business itself
  if (OWN_CLIENTS.test(w)) return what;
  // where it is, after the business ("in Houston, TX", ", Miami"), stays as it is
  const at = w.search(/\s(?:in|at|near)\s|[,，(（]/i), core = at > 0 ? w.slice(0, at) : w, rest = at > 0 ? w.slice(at) : "";
  // and whom it serves after it: until 2026-12-10 "Consulting for breweries" needed a brewer's permit and a "Staffing
  // agency for nursing homes" a care home's licence (378 of 612 such lines in Chicago took their clients' steps)
  const f = FOR.exec(core);
  if (f && !JOIN.test(f[1])) { const n = BEFORE.exec(f[1]); return (n && !JOIN.test(n[1]) ? n[2] : f[1]) + rest; }
  const m = BEFORE.exec(core) ?? BEFORE_ZH.exec(core) ?? COMPOUND.exec(core);
  if (m && !JOIN.test(m[1])) return m[2] + core.slice(core.trimEnd().length) + rest;
  // and a trade named after the business it serves: until 2026-12-10 a "Restaurant plumber" needed a food licence, a
  // "Bar POS installer" a liquor licence and a "Pharmacy electrical contractor" a DEA registration (335 of 1,088 such
  // lines in Chicago took their clients' kind), though "Plumber for restaurants" read as a plumber
  const c = m ? null : clientsFirst(core);
  if (c) return c + rest;
  const a = AFTER.exec(w);
  if (a) return a[1];
  // and a trade there: until 2026-12-10 a "Fontanero para restaurantes" in Madrid needed the EU's food hygiene
  // registration, a "Plombier pour bars" in Paris a licence to sell drink and a "Klempner für Apotheken" a pharmacy
  // licence (33 of 34 such lines), though "Plumber for restaurants" read as a plumber
  return tradeFirst(w) ?? what;
}

/** A trade or a supplier named in Spanish, French, Italian, Portuguese or German before its clients, after a word for
 *  "for": "Fontanero" in "Fontanero para restaurantes", "Plombier" in "Plombier pour bars"; null for any other line. */
export function tradeFirst(line: string): string | null {
  const l = (line || "").trim().replace(/\s+/g, " ");
  if (OWN_CLIENTS.test(l) || SEEKS_ABROAD.test(l)) return null;
  const t = FOR_ABROAD.exec(l);
  return t && !JOIN.test(t[1]) ? t[1] : null;
}
