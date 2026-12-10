/* A firm named for its trade before a name of its own, in French or Portuguese: "Électricité Dupont", "Assurances
   Tremblay et Fils", "Contabilidade Silva", "Guincho Oliveira e Filhos". Each is read as its English twin
   ("Electrician", "Insurance agency", "Accounting firm", "Towing company") wherever the line is read for an account
   (namesBusiness, src/plan/line.ts), a kind (kindOf, src/plan/prefill.ts), its trades (tradesOf, ./trades.ts) and its
   plan (previewPlan, src/plan/preview.ts). Until 2026-12-10, 270 of 408 French and 234 of 378 Portuguese such names
   planned unlike their twin, and nearly all of them started no account (LESSONS 2026-12-10 "Électricité Dupont").

   A row reads the words a firm's name starts with, without accents, and the twin it plans as. What follows them has
   to be a name: capitalized words ("Dupont", "Tremblay et Fils", "Silva & Filhos", "SARL"), so "Sécurité informatique"
   and "Construction Supply Co" stay as they were. A word that also names another business carries what it isn't after
   it ("pressing" isn't "Pressing Matters"). A new language or trade is one row. Words that name another thing as often
   stay out: "Crédit" (a bank), "Pintura" (paint), "Buffet", "Bebidas", and "Garage", a bar, gym or band in English. */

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
].join("|")})$`, "i");
// a name's own words: capitalized ("Dupont", "SARL"), or the few small words between them ("et Fils", "e Filhos")
const JOIN = /^(?:et|e|y|&|and|de|da|do|dos|das|du|des|del|di|van|von|le|la|les)$/i;

const bare = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase().replace(/[’`]/g, "'");

/** The English twin of a firm named for its trade first ("Électricité Dupont" is an "Electrician"), or undefined
 *  when the line isn't one. Where it is, after the name ("à Montréal", ", Paris", "in Newark"), isn't read. */
export function firmTwin(line: string): string | undefined {
  const w = (line || "").normalize("NFC").trim().replace(/\s+/g, " ");
  if (!w || w.length > 80) return undefined;
  const b = bare(w), m = WORDS.exec(b);
  if (!m || b.length !== w.length) return undefined;
  const rest = w.slice(m[0].length), at = rest.search(/\s(?:in|at|near|à|em|en|au|aux|dans)\s|[,，(（;:]/);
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
