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
  return FOR_ANIMALS.test(w) || ANIMAL_FIRST.test(own) || (ANIMAL_FIRST.test(w) && ANIMALS_ONLY.test(before)) || animalsInOtherWords(w);
};

// The same in the other languages owners write in (bug hunt 2026-12-10 18:40): until then only English animal words
// counted, so "Guardería para perros" and 강아지 유치원 still took a child care centre's licence, "Hotel para gatos",
// 宠物酒店, ペットホテル and 애견호텔 a hotel's, and "Hundepension", 狗狗日托, 애견미용 or "Гостиница для собак" started no
// account. No lookbehind: this file ships to browsers that can't parse one (docs/LESSONS.md, Safari before 16.4).
const OTHER_ANIMAL = String.raw`(?:perr(?:o|a)s?|perrit(?:o|a)s?|gat(?:o|a|it[oa])s?|mascotas?|animales|cães|cachorr(?:o|a)s?|animais|bichos|chiens?|chats?|chatons?|chiots?|animaux|hunde?n?|katzen?|haustiere?n?|tiere?n?|pferde?n?|cani|cane|gatti|animali|cuccioli|psów|psa|psy|kotów|kota|koty|zwierząt|zwierzaków|собак|собаки|кошек|котов|животных|питомцев|thú cưng|chó|mèo)`;
/** "para perros", "pour chiens", "für Hunde", "per cani", "dla psów", "для собак", "cho chó", with an article between. */
const OTHER_FOR = new RegExp(String.raw`(?:^|[\s,(])(?:para|pra|pour|für|fuer|per|dla|для|cho)\s+(?:(?:los|las|tus|sus|seus|suas|os|as|o|a|les|vos|nos|des|die|deine|ihre|i|gli|le|il|lo|twoich|ваших|thú)\s+)?${OTHER_ANIMAL}(?![\p{L}])`, "iu");
/** An animal's own adjective ("Peluquería canina", "Toilettage félin") or a German compound ("Hundepension",
 *  "Katzenhotel", "Tierheim"). */
const OTHER_ADJ = new RegExp(String.raw`(?:^|[\s,(])(?:canin[oa]s?|felin[oa]s?|canine?s?|féline?s?|veterinari[oa]s?|vétérinaires?|ветклиник\p{L}*|ветеринар\p{L}*|ветврач\p{L}*|zoológic[oa]s?)(?![\p{L}])|^(?:hunde|katzen|haustier|tier|pferde)(?:pension|hotel|tagesstätte|kita|salon|friseur|schule|betreuung|sitter|sitting|klinik|arzt|ärztin|praxis|heim|pflege|physio\p{L}*|bestattung|friedhof|krematorium|taxi|spa)`, "iu");
/** Pets in Vietnamese, Chinese, Japanese and Korean, but not a hot dog (热狗) or a panda (熊猫). */
const CJK_ANIMAL = /thú cưng|thú y|(?:^|\s)(?:chó|mèo)(?=\s|$)|宠物|寵物|狗狗|猫咪|貓咪|萌宠|萌寵|毛孩|ペット|わんちゃん|ワンちゃん|ねこ|애견|애묘|반려견|반려묘|반려동물|강아지|고양이|犬(?!山)|(?:^|[^热熱])狗(?!不理)|(?:^|[^熊])[猫貓](?!头鹰|頭鷹|眼|空)/;
/** A place for people that lets pets in or names them for their people: "Hotel que admite perros" never reaches the
 *  readers above; these keep "Hotel para perros y sus dueños", 宠物友好酒店, 애견동반 호텔 and ペット可の宿 for people. */
const PEOPLE_TOO = /(?:^|[^\p{L}])(?:dueñ[oa]s|familias|niñ[oa]s|personas|propietari[oa]s|amantes|maîtres|propriétaires|familles|enfants|personnes|amoureux|besitzer\p{L}*|familien|kinder|menschen|herrchen|liebhaber|padroni|famiglie|bambini|persone|amanti|donos|tutores|famílias|crianças|pessoas|właścicieli|dzieci|ludzi|владельцев|хозяев|детей|людей|chủ|trẻ em|người)(?![\p{L}])|友好|友善|可带|可帶|可攜|同行|同伴|主人|家长|家長|儿童|兒童|孩子|亲子|親子|飼い主|フレンドリー|同伴|ペット可|子ども|子供|キッズ|동반|보호자|어린이|키즈|프렌들리|カフェ|咖啡|cafe|café|caf[eé]ter[ií]a|(?:^|[^\p{L}])bar(?![\p{L}])/iu;
const animalsInOtherWords = (w: string): boolean =>
  (OTHER_FOR.test(w) || OTHER_ADJ.test(w) || CJK_ANIMAL.test(w)) && !PEOPLE_TOO.test(w);

// The words for each in the other languages owners write in, read only where servesAnimals already says the line is
// for animals ("Clínica para perros", "Hotel para gatos", 宠物寄养, 애견미용).
const OTHER_MEDICINE = String.raw`cl[ií]nica|hospital|dentista|cirug[ií]a|veterinari|clinique|hôpital|vétérinaire|klinik|tierarzt|tierärzt|praxis|ospedale|ambulatorio|klinika|szpital|weteryn|клиник|ветврач|больниц|ветеринар|phòng khám|bệnh viện|thú y|医院|醫院|诊所|診所|兽医|獸醫|病院|병원|의원|동물병원`;
const OTHER_CARE = String.raw`guarder[ií]a|hotel|hôtel|hostal|pensi[oó]n|residencia|alojamiento|peluquer[ií]a|est[eé]tica|spa|escuela|adiestra|paseador|paseos|cuidado|cuidador|crèche|creche|garderie|toilettage|dressage|éducat|promen|pension|tagesstätte|kita|salon|friseur|schule|betreuung|sitter|heim|pflege|asilo|albergo|pensione|toelettatura|addestra|dog ?sitter|hospedagem|banho e tosa|tosa|adestra|passeador|przedszkole|hotelik|fryzjer|szkoła|гостиниц|отель|передержк|груминг|стрижк|дрессир|садик|khách sạn|chăm sóc|cắt tỉa|huấn luyện|giữ|taxi|酒店|旅馆|旅館|宾馆|賓館|寄养|寄養|日托|托管|托育|幼儿园|幼兒園|美容|洗护|洗護|训练|訓練|学校|學校|护理|護理|看护|看護|ホテル|サロン|トリミング|保育|しつけ|幼稚園|シッター|預かり|호텔|유치원|미용|훈련|돌봄|위탁|놀이방|호텔링`;
const OTHER_REST = String.raw`cementerio|crematorio|funeraria|cimetière|crématorium|pompes funèbres|friedhof|krematorium|bestattung|cimitero|crematorio|cemitério|crematório|cmentarz|kremator|кладбищ|кремат|nghĩa trang|hỏa táng|墓园|墓園|殡葬|殯葬|火化|火葬|霊園|葬儀|장례|화장터|추모`;

/** The care for an animal that only a vet may give: a hospital, a clinic, a dentist, surgery, rehab, acupuncture, a
 *  chiropractor, hospice. */
export const ANIMAL_MEDICINE = new RegExp(String.raw`\b(?:hospitals?|clinics?|dentists?|dental|dentistry|surg(?:ery|eons?|ical)|physical therap(?:y|ists?)|physiotherap(?:y|ists?)|rehab(?:ilitation)?|acupunctur\w*|chiropract\w*|hospices?|urgent care|emergency (?:care|room|vet)|doctors?|medical care)\b|${OTHER_MEDICINE}`, "i");

/** The care for an animal that a person takes too: a daycare, a hotel, a spa, a school, a sitter, a taxi. */
export const ANIMAL_CARE = new RegExp(String.raw`\b(?:day ?cares?|hotels?|motels?|resorts?|inns?|hostels?|bed (?:and|&) breakfasts?|boarding|kennels?|sitt(?:ing|ers?)|walk(?:ing|ers?)|groom\w*|train(?:ing|ers?)|schools?|academ(?:y|ies)|spas?|salons?|barbers?|gyms?|fitness|massage|nursing homes?|assisted living|retirement homes?|home care|care|taxis?|transport\w*|ambulances?|camps?|shelters?|rescues?|sanctuar(?:y|ies)|nann(?:y|ies)|babysit\w*|psycholog\w*|behaviou?r\w*|therap(?:y|ies|ists?)|photograph\w*|services?)\b|${OTHER_CARE}`, "i");

/** A resting place for an animal: a funeral home, a cemetery, a crematory. */
export const ANIMAL_REST = new RegExp(String.raw`\b(?:funeral (?:homes?|services?|parlou?rs?)|cemeter(?:y|ies)|cremat(?:ory|oriums?|ion)|burial)\b|${OTHER_REST}`, "i");

/** The trades whose licence is for the care of people: a child care centre, a care home, home health and hospice, a
 *  hotel, a massage therapist, a clinic, a funeral director, an ambulance, and a taxi or limousine, which carries
 *  people (a "Dog taxi" or "Pet limo" takes no vehicle-for-hire licence). */
export const PEOPLE_TRADES = new Set(["childCare", "careHome", "homeCare", "lodging", "massage", "clinic", "funeral", "ambulance", "forHire"]);

/** Whether a line names a business that cares for animals: "Pet hospital", "Kennel for dogs", "Taxi for pets". */
export const animalBusiness = (what: string): boolean =>
  servesAnimals(what) && (ANIMAL_CARE.test(what) || ANIMAL_MEDICINE.test(what) || ANIMAL_REST.test(what));
