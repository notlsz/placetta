/* A firm named for its trade before a name of its own, in French, Portuguese, Italian or German: "Électricité Dupont",
   "Assurances Tremblay et Fils", "Contabilidade Silva", "Studio Legale Rossi", "Elektro Müller". Each is read as its
   English twin ("Electrician", "Insurance agency", "Accounting firm", "Towing company") wherever the line is read for
   an account (namesBusiness, src/plan/line.ts), a kind (kindOf, src/plan/prefill.ts), its trades (tradesOf,
   ./trades.ts) and its plan (previewPlan, src/plan/preview.ts). Until 2026-12-10, 270 of 408 French and 234 of 378
   Portuguese such names planned unlike their twin, and nearly all of them started no account (LESSONS 2026-12-10
   "Électricité Dupont"), as did 207 of 324 Italian and 240 of 342 German (LESSONS 2026-12-10 "Elektro Müller").

   A row reads the words a firm's name starts with, without accents, and the twin it plans as. What follows them has to
   be a name: capitalized words ("Dupont", "Tremblay et Fils", "Silva & Filhos", "SARL"), so "Sécurité informatique" and
   "Construction Supply Co" stay as they were. A word that also names another business carries what it isn't after it
   ("pressing" isn't "Pressing Matters"). A new language or trade is one row. Words that name another thing as often
   stay out: "Crédit" (a bank), "Pintura" (paint), "Buffet", "Bebidas", and "Garage", a bar, gym or band in English;
   "Enoteca" (a wine bar as often), "Fabbro" (a smith), and "Installateur", "Kosmetik" and "Reinigung", each two
   trades. */

import { TRADES } from "./tradeData";

const ROWS: [string, string][] = [
  // French
  ["electricite(?: generale)?", "Electrician"],
  ["constructions?|batiment", "Construction company"],
  ["renovations?", "Remodeling company"],
  ["peinture(?: et decoration| decoration)?", "Painting contractor"],
  ["toiture|couverture|zinguerie", "Roofing contractor"],
  ["menuiserie|ebenisterie|charpente", "Carpentry contractor"],
  ["maconnerie", "Masonry contractor"],
  ["(?:chauffage et )?climatisation|chauffage", "HVAC contractor"],
  ["assurances|(?:cabinet|agence) d'assurances?", "Insurance agency"],
  ["avocats(?: associes)?|cabinet d'avocats?|cabinet juridique", "Law firm"],
  ["comptabilite|cabinet comptable|(?:cabinet d')?expert(?:ise)?[- ]comptables?", "Accounting firm"],
  ["esthetique|institut d'esthetique", "Beauty salon"],
  ["remorquage|depannage(?: auto(?:mobile)?| remorquage)?", "Towing company"],
  ["optique|opticiens?", "Optician"],
  ["nettoyage a sec|pressing(?! (?:matters|issues|news))", "Dry cleaner"],
  ["nettoyage|entretien menager", "Cleaning company"],
  ["laverie|blanchisserie", "Laundromat"],
  ["paysagiste|amenagement paysager|espaces verts", "Landscaping company"],
  ["taxis?", "Taxi company"],
  ["voyages", "Travel agency"],
  ["immobilier|immobiliere", "Real estate agency"],
  ["(?:vins et )?spiritueux", "Liquor store"],
  ["fleuriste|fleurs", "Florist"],
  ["bijouterie(?:[- ]joaillerie)?|joaillerie", "Jewelry store"],
  ["quincaillerie", "Hardware store"],
  ["librairie", "Bookstore"],
  ["prets", "Lending company"],
  ["serrurerie|serrurier", "Locksmith"],
  ["securite", "Security company"],
  ["toilettage(?: canin)?", "Pet grooming"],
  ["auto[- ]ecole", "Driving school"],
  // Portuguese
  ["encanamentos?|hidraulica", "Plumber"],
  ["eletrica", "Electrician"],
  ["construcoes|construtora|construcao", "Construction company"],
  ["reformas", "Remodeling company"],
  ["telhados", "Roofing contractor"],
  ["carpintaria|marcenaria", "Carpentry contractor"],
  ["(?:refrigeracao e )?ar condicionado|climatizacao", "HVAC contractor"],
  ["corretora de seguros|seguradora", "Insurance agency"],
  ["advocacia|advogados(?: associados)?|escritorio de advocacia", "Law firm"],
  ["contabilidade|escritorio de contabilidade|escritorio contabil", "Accounting firm"],
  ["auto ?mecanica|oficina mecanica", "Auto repair shop"],
  ["guincho|reboques?", "Towing company"],
  ["otica", "Optician"],
  ["limpeza", "Cleaning company"],
  ["tinturaria", "Dry cleaner"],
  ["jardinagem|paisagismo", "Landscaping company"],
  ["viagens(?: e turismo)?", "Travel agency"],
  ["floricultura", "Florist"],
  ["joalheria", "Jewelry store"],
  ["ferragens", "Hardware store"],
  ["livraria", "Bookstore"],
  ["emprestimos", "Lending company"],
  ["chaveiro", "Locksmith"],
  ["seguranca", "Security company"],
  ["tatuagem", "Tattoo shop"],
  ["auto ?escola", "Driving school"],
  ["adega", "Wine shop"],
  // Italian
  ["idraulic[ao]|termoidraulica|impianti idraulici", "Plumber"],
  ["elettricista|impianti elettrici", "Electrician"],
  ["impresa edile|impresa di costruzioni|edilizia|costruzioni", "Construction company"],
  ["ristrutturazioni", "Remodeling company"],
  ["imbianchino|tinteggiature", "Painting contractor"],
  ["coperture", "Roofing contractor"],
  ["falegnameria", "Carpentry contractor"],
  ["climatizzazione|condizionatori", "HVAC contractor"],
  ["assicurazioni|agenzia (?:di )?assicurazioni|agenzia assicurativa", "Insurance agency"],
  ["studio legale(?: associato)?|avvocat[oi]", "Law firm"],
  ["(?:studio )?commercialista|studio contabile|contabilita", "Accounting firm"],
  ["soccorso stradale|carro attrezzi", "Towing company"],
  ["ottica|ottico", "Optician"],
  ["impresa di pulizie|pulizie", "Cleaning company"],
  ["tintoria|lavasecco", "Dry cleaner"],
  ["giardinaggio", "Landscaping company"],
  ["agenzia (?:di )?viaggi", "Travel agency"],
  ["agenzia immobiliare|immobiliare", "Real estate agency"],
  ["fioraio|fioreria", "Florist"],
  ["gioielleria", "Jewelry store"],
  ["ferramenta", "Hardware store"],
  ["libreria", "Bookstore"],
  ["istituto di vigilanza|vigilanza", "Security company"],
  ["autoscuola", "Driving school"],
  ["toelettatura", "Pet grooming"],
  // German, without umlauts (Sanitär is "sanitar")
  ["sanitar(?:technik)?", "Plumber"],
  ["heizung(?: und sanitar)?|heizungsbau|klimatechnik", "HVAC contractor"],
  ["elektro(?:technik|installation(?:en)?)?", "Electrician"],
  ["bauunternehmen|bau", "Construction company"],
  ["renovierung(?:en)?|sanierung(?:en)?", "Remodeling company"],
  ["malerbetrieb|malermeister|maler", "Painting contractor"],
  ["dachdeckerei|dachdecker|bedachungen", "Roofing contractor"],
  ["schreinerei|tischlerei|zimmerei", "Carpentry contractor"],
  ["versicherungen|versicherungsburo|versicherungsagentur", "Insurance agency"],
  ["rechtsanwalte|rechtsanwaltskanzlei|anwaltskanzlei|kanzlei", "Law firm"],
  ["steuerberatung|steuerburo|steuerkanzlei", "Tax preparation service"],
  ["buchhaltung(?:sburo)?", "Accounting firm"],
  ["kosmetikstudio|kosmetikinstitut", "Beauty salon"],
  ["abschleppdienst", "Towing company"],
  ["augenoptik|optik|optiker", "Optician"],
  ["gebaudereinigung", "Cleaning company"],
  ["textilreinigung|chemische reinigung", "Dry cleaner"],
  ["wascherei", "Laundromat"],
  ["garten- und landschaftsbau|landschaftsbau|gartenbau|galabau", "Landscaping company"],
  ["umzuge|umzugsunternehmen|umzugsservice", "Moving company"],
  ["immobilien", "Real estate agency"],
  ["blumenhaus|blumen", "Florist"],
  ["juwelier|goldschmiede?", "Jewelry store"],
  ["eisenwaren", "Hardware store"],
  ["buchhandlung", "Bookstore"],
  ["schlusseldienst", "Locksmith"],
  ["sicherheitsdienst", "Security company"],
  ["hundesalon|hundefriseur", "Pet grooming"],
  ["fahrschule", "Driving school"],
];

// the rows in order: a dry cleaner's "nettoyage a sec" is read before a cleaner's "nettoyage"
const WORDS = new RegExp(`^(?:${ROWS.map(([w]) => w).join("|")})(?= )`, "i");
const TWIN = ROWS.map(([w, twin]) => [new RegExp(`^(?:${w})$`, "i"), twin] as const);
// what makes the words before it another business, or a field rather than a firm ("Sécurité informatique" is IT work,
// "Garage Door Pros" hangs doors, "Construction Supply" sells materials, "Garage Bar" pours drinks, "Construction
// Cleaners" clean up after builders, "Renovation Lighting" sells lamps): read as written
const NOT_A_NAME = new RegExp(`^(?:${[
  "doors?|floors?|flooring|storage|cabinets?|organi[sz]ers?|gyms?|bands?|sales?|parking|supply|supplies",
  "equipment|rentals?|materials?|stores?|shops?|software|consulting|consultants?|schools?|academy|training",
  "magazine|news|staffing|tools?|parts|products?|hardware|wholesale|depot|outlet|market|warehouse|marketing",
  "media|informatique|sociale|routiere|incendie|dentaire|medicale|automobile|canine|eletronica",
  "bars?|pubs?|taverns?|lounges?|grills?|grille|kitchens?|cafes?|coffee|pizza|pizzeria|burgers?|tacos?|diners?",
  "bistros?|brews?|brewing|brewer(?:y|ies)|brewpub|distiller(?:y|ies)|winer(?:y|ies)|cellars?|wines?|beers?|spirits",
  "restaurants?|eatery|eats|deli|baker(?:y|ies)|bbq|barbecue|fitness|studios?|salons?|spas?|galler(?:y|ies)",
  "theat(?:er|re)s?|cinemas?|clubs?|hotels?|motels?|inns?|hostels?|clinics?|church(?:es)?|records|music|games?",
  "gaming|labs?|ventures?|apparel|clothing|boutiques?|pets?|dogs?|detailing|wash(?:es)?|rock|sounds?|films?",
  "productions?|events?|kids|barbers?|barbershops?|hair|nails?|beauty|lash(?:es)?|brows?|yoga|pilates|dance|karate",
  "boxing|photos?|photography|furniture|tutoring|lessons|preschool|toys?|books|bikes?|cycles?|motors?|autos?|tires?",
  "apartments?|apps?|arcades?|arts|bowling|cabs?|capital|climbing|collective|comedy|couriers?|delivery|escape|express",
  "farms?|foundation|freight|gardens?|golf|graphics|hauling|holdings|housing|laundry|limos?|limousines?|living|lofts?",
  "logistics|mahal|martial|ministr(?:y|ies)|nursery|plants|podcasts?|press|printing|prints|radio|rideshare|signs",
  "suites|tech|theory|tv|videos?|bookstores?|cleaners?|cleaning|janitorial|maids?|lighting|lights|lamps?",
  // German capitalizes every noun, so a field or a shop after the trade word looks like a name: "Elektro Großhandel"
  "großhandel|grosshandel|fachhandel|handel|fachmarkt|markt|versand|zubehor|bedarf|komponenten|ersatzteile|museum",
  "verein|messe|magazin|zeitung|verlag|verband|akademie|schule|festival|party|musik|klub|kultur|vergleich|portal",
  "fahrrad|fahrrader|roller|maschinen|gerate|stoffe|baustoffe",
  // and an Italian firm's other words: "Costruzioni Meccaniche" builds machines, "Coperture Assicurative" is insurance
  "meccaniche|meccanica|navali|elettriche|elettroniche|metalliche|ferroviarie|aeronautiche|assicurative",
  "industrial[ei]?|fibre|fibra|fiber",
].join("|")})$`, "i");
// a name's own words: capitalized ("Dupont", "SARL"), or the few small words between them ("et Fils", "e Filhos")
const JOIN = /^(?:et|e|y|&|and|und|de|da|do|dos|das|du|des|del|di|van|von|le|la|les)$/i;

const bare = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/[’`]/g, "'");

/** The English twin of a firm named for its trade first ("Électricité Dupont" is an "Electrician"), or undefined
 *  when the line isn't one. Where it is, after the name ("à Montréal", ", Paris", "in Newark"), isn't read. */
export function firmTwin(line: string): string | undefined {
  const w = (line || "").normalize("NFC").trim().replace(/\s+/g, " ");
  if (!w || w.length > 80) return undefined;
  const b = bare(w), m = WORDS.exec(b);
  if (!m || b.length !== w.length) return undefined;
  const rest = w.slice(m[0].length), at = rest.search(/\s(?:in|at|near|à|a|em|en|au|aux|dans|bei)\s|[,，(（;:]/);
  const name = (at >= 0 ? rest.slice(0, at) : rest).trim().split(" ");
  if (!name.length || name.length > 5 || !/^\p{Lu}/u.test(name[0])) return undefined;
  for (const t of name) {
    const join = JOIN.test(t);
    if ((NOT_A_NAME.test(bare(t).replace(/[.,]$/, "")) && !join) || !(/^\p{Lu}/u.test(t) || join)) return undefined;
  }
  if (NOT_A_NAME.test(bare(name[0]))) return undefined;
  // a name that names a licensed trade of its own ("Construction Movers", "Taxi Realty", "Renovation Motorsports") is
  // read as written, by the readers that know that trade
  const said = name.join(" ");
  if (TRADES.some(t => (t.re.test(said) && !t.not?.test(said)) || t.named?.test(w))) return undefined;
  return TWIN.find(([re]) => re.test(m[0]))?.[1];
}
