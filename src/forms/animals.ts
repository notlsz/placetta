// A business that cares for animals, named with the words a business that cares for people uses: "Daycare for dogs",
// "Hotel for cats", "Dog massage", "Pet hospice", "Nursing home for cats". Until 2026-12-10 each took the licence its
// human twin needs (a child care centre's, a hotel's, a massage therapist's, a home health agency's, a care home's, a
// clinic's, a funeral director's: 176 of 530 such lines in Chicago), and 203 started no account ("Pet hospital",
// "Animal shelter", "Kennel for dogs", "Taxi for pets").
import { SERVES, servedOut } from "./served";

const ANIMAL = String.raw`(?:dogs?|dogg(?:y|ie)s?|pupp(?:y|ies)|cats?|kitt(?:y|ies|ens?)|pets?|canines?|felines?|horses?|equine|pon(?:y|ies)|birds?|reptiles?|animals?)`;
/** Whom it serves, after "for" or "serving": the animals, as the last of the words ("Daycare for dogs", "Hotel for dogs
 *  and cats"), not people named for them ("Hotel for dog lovers", "Cafe for cat people") or beside them ("Spa for pets
 *  and people"). */
const FOR_ANIMALS = new RegExp(String.raw`\b${SERVES}\s+(?:(?:your|their|our|small|large|big|senior|older|young|exotic|rescued?|shelter|furry|four-legged)\s+)*${ANIMAL}(?=\s*(?:$|[,;(]|(?:in|at|near)\b|(?:and|&|or)(?!\s+(?:their\s+)?(?:people|humans?|owners?|families|kids|children|parents|guests|riders|travel+ers|visitors|customers)\b)))`, "i");
/** Or before the service, as its first word ("Dog massage", "Pet hospice", "Cat hotel"), but not a place for people
 *  that lets them in ("Pet friendly hotel"), lessons for riders ("Horse riding school") or therapy with animals for
 *  people ("Pet therapy", "Equine therapy"). */
const ANIMAL_FIRST = new RegExp(String.raw`^${ANIMAL}(?:\s*(?:and|&|,)\s*${ANIMAL})*\s+(?!friendly\b|riding\b|back\b|assisted (?:therap|activit|learn|read)|therap)`, "i");

const ANIMALS_ONLY = new RegExp(String.raw`^${ANIMAL}(?:\s*(?:and|&|,)\s*${ANIMAL})*$`, "i");
/** Whether a line's business serves animals, not people: the animals after "for", or first in the firm's own words. A
 *  firm that names a pet business before its service serves people ("Pet grooming podcast"), and one that names only
 *  the animals serves them ("Cat training", which servedOut reads as a firm and its clients). */
export const servesAnimals = (what: string): boolean => {
  const w = (what || "").trim();
  if (w.length > 160) return false;
  const own = servedOut(w).trim(), before = w.slice(0, Math.max(0, w.toLowerCase().indexOf(own.toLowerCase()))).trim();
  return FOR_ANIMALS.test(w) || ANIMAL_FIRST.test(own) || (ANIMAL_FIRST.test(w) && ANIMALS_ONLY.test(before));
};

/** The care for an animal that only a vet may give: a hospital, a clinic, a dentist, surgery, rehab, acupuncture, a
 *  chiropractor, hospice. */
export const ANIMAL_MEDICINE = /\b(?:hospitals?|clinics?|dentists?|dental|dentistry|surg(?:ery|eons?|ical)|physical therap(?:y|ists?)|physiotherap(?:y|ists?)|rehab(?:ilitation)?|acupunctur\w*|chiropract\w*|hospices?|urgent care|emergency (?:care|room|vet)|doctors?|medical care)\b/i;

/** The care for an animal that a person takes too: a daycare, a hotel, a spa, a school, a sitter, a taxi. */
export const ANIMAL_CARE = /\b(?:day ?cares?|hotels?|motels?|resorts?|inns?|hostels?|bed (?:and|&) breakfasts?|boarding|kennels?|sitt(?:ing|ers?)|walk(?:ing|ers?)|groom\w*|train(?:ing|ers?)|schools?|academ(?:y|ies)|spas?|salons?|barbers?|gyms?|fitness|massage|nursing homes?|assisted living|retirement homes?|home care|care|taxis?|transport\w*|ambulances?|camps?|shelters?|rescues?|sanctuar(?:y|ies)|nann(?:y|ies)|babysit\w*|psycholog\w*|behaviou?r\w*|therap(?:y|ies|ists?)|photograph\w*|services?)\b/i;

/** A resting place for an animal: a funeral home, a cemetery, a crematory. */
export const ANIMAL_REST = /\b(?:funeral (?:homes?|services?|parlou?rs?)|cemeter(?:y|ies)|cremat(?:ory|oriums?|ion)|burial)\b/i;

/** The trades whose licence is for the care of people: a child care centre, a care home, home health and hospice, a
 *  hotel, a massage therapist, a clinic, a funeral director, an ambulance, and a taxi or limousine, which carries
 *  people (a "Dog taxi" or "Pet limo" takes no vehicle-for-hire licence). */
export const PEOPLE_TRADES = new Set(["childCare", "careHome", "homeCare", "lodging", "massage", "clinic", "funeral", "ambulance", "forHire"]);

/** Whether a line names a business that cares for animals: "Pet hospital", "Kennel for dogs", "Taxi for pets". */
export const animalBusiness = (what: string): boolean =>
  servesAnimals(what) && (ANIMAL_CARE.test(what) || ANIMAL_MEDICINE.test(what) || ANIMAL_REST.test(what));
