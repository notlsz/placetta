// What the words of a business say about the sector filings (a salon, an auto repair shop, a medical device importer, a
// factory, an office, money services, tobacco and vapes). The filings themselves are data in sectorForms.ts, kept apart
// so Odelia's server copy carries them packed (LESSONS 2026-12-09 "the seven bug-hunt fixes put Odelia's server function
// over its size line").
import type { Needs } from "./registry";
import { FURNITURE } from "./furniture";
import { simp } from "../zhFold";
import { firmNamed, tradeNeeds, type TradeKey } from "./trades";
import { servedOut } from "./served";
export { SECTOR_FORMS, NY_AEB_APPLY, WA_FEES, FDA_DEVICE, FDA_DEVICE_WHO } from "./sectorForms";

// What the words of a business say about the sector filings (the intake and the agent's tool can say it outright too).

/** A line read for the salon words below: lower case, the marks off every letter but a Cyrillic one, ı ø ł ß æ as
 *  plain letters (as unaccent does, src/forms/world.ts) and a Vietnamese đ as d, Traditional Chinese as Simplified. Never
 *  shown. */
export const careFold = (s: string): string => simp((s || "").toLowerCase()).normalize("NFD").replace(/(?<![\u0400-\u04ff])[\u0300-\u036f]+/g, "").normalize("NFC")
  .replace(/ı/g, "i").replace(/ø/g, "o").replace(/ł/g, "l").replace(/ß/g, "ss").replace(/æ/g, "ae").replace(/đ/g, "d");
// a word in an Indian script starts a word, and a short one ends one: नाई (a barber) is not the start of नाईट (night),
// though নাপিতের and વાળંદની (a barber's, in Bengali and Gujarati) read as the word they start with
const IN = String.raw`(?<![\u0900-\u0d7f])`, OUT = String.raw`(?![\u0900-\u0d7f])`;
/** A barber shop, in every language Placetta speaks (read on careFold): a barbería, a barbearia, a barbier, a
 *  Herrenfriseur, a parturi, a барбершоп, a berber, a حلاق, a नाई, a ร้านตัดผม, a tiệm hớt tóc, a tukang cukur, a
 *  kinyozi, a wanzami, a ፀጉር ቤት, a 理容室 or 床屋, a 이발소, a 理发店 (理发 alone, a haircut, is any hair salon's, BEAUTY_WORDS).
 *  Until 2026-12-10 only English and Chinese. */
export const BARBER_WORDS = new RegExp([
  String.raw`\bbarber(?:s|shops?| shops?|ias?|ya|iya|er|eren|are|aren|arna|salong?)?\b|\bbarbearias?\b|\bbarbiers?\b|\bbarbier[ei]\b|\bherrenfriseur\w*|\bparturi\w*`,
  String.raw`|(?<![а-яё])барбер|мужская парикмахерская|\bberber\b(?! (?:carpets?|rugs?|tents?|jewel\w*|crafts?|cuisine|restaurants?|food|kitchen|grill|bistro|bakery|spices?|argan|oils?|imports?|arts?|house|cafes?|markets?|music|language|tea|villages?|tours?|camps?|pottery|style))|\berkek kuaforu\b|حلاق`,
  String.raw`|${IN}(?:नाई|नाइ)${OUT}|${IN}(?:हजाम|न्हावी|बार्बर|নাপিত|বার্বার|વાળંદ|હજામ|மயிர் ?திருத்த|முடி ?திருத்த|మంగలి|బార్బర్|ಕ್ಷೌರ|ಬಾರ್ಬರ್|ബാർബർ|ക്ഷുരക)`,
  String.raw`|ร้านตัดผม|ตัดผมชาย|บาร์เบอร์|\btiem (?:cat|hot) toc\b|\bhot toc\b|\bcat toc nam\b|\btukang cukur\b|\bpangkas rambut\b|\bgunting rambut\b|\b(?:pa)?gupitan\b|\bkinyozi\b|\bwanzami\b`,
  String.raw`|[ፀጸ]ጉር ቤት|理容|理髪|床屋|バーバー|이발|바버|理[发髮](?:店|馆|館|铺|舖|厅|廳|室)|剃[头頭]`,
].join(""), "i");
/** A nail salon, in every language Placetta speaks (read on careFold): a salón de uñas, an esmalteria, an onglerie, an
 *  onicotecnica, a Nagelstudio, a neglesalon, a kynsistudio, a маникюрный салон, a tırnak salonu, a صالون أظافر, a नेल
 *  सैलून (the nail and the salon together, so the salon alone is not the beauty salon named last), a ร้านทำเล็บ, a tiệm nail, a
 *  salon kuku, a ネイルサロン, a 네일샵, a 美甲店. Until 2026-12-10 only English and Chinese. */
export const NAIL_WORDS = new RegExp([
  String.raw`\bnail (?:salon|spa|studio|bar|parlou?r|lounge|art|care|tech)s?\b|\bnails? ?(?:&|and) ?spas?\b|\bmani[ck]ur\w*|\bmanucur\w*|\bmanikyur\w*|\bpedi[ck]ur(?:e|es|ist\w*)\b|\bpedikyur\w*`,
  String.raw`|\b(?:salon(?:es)?|estudios?|spa) de unas\b|\bunas (?:acrilicas|de gel)\b|\bunhas\b|\besmalteri\w*|\bongleri\w*|\bbar a ongles\b|\bprothesistes? ongulaires?\b|\bongles\b|\bonicotecnic\w*|\bunghie\b`,
  String.raw`|\bnagel(?:studio|salon|salong|design)\w*|\bnegle(?:salong?|studio|design)\b|\bkynsi\w*|маникюр|педикюр|ногтев|(?<![а-яё])нейл|\btirnak\w*|أظافر|اظافر|مانيكير|مناكير`,
  String.raw`|${IN}(?:नेल|নেইল|নেল|નેઇલ|નેલ|நெயில்|నెయిల్|ನೇಲ್|ನೈಲ್|നെയിൽ)${OUT}(?: ?(?:सैलून|सलून|स्टूडियो|पार्लर|সেলুন|পার্লার|સલૂન|સ્ટુડિયો|சலூன்|ஸ்டுடியோ|సెలూన్|స్టూడియో|ಸಲೂನ್|ಸ್ಟುಡಿಯೋ|സലൂൺ|സ്റ്റുഡിയോ))?`,
  String.raw`|ทำเล็บ|ร้านเล็บ|ต่อเล็บ|เพ้นท์เล็บ|สปาเล็บ|\btiem nail\b|\blam mong\b|\bmong tay\b|\bsalon kuku\b|\bmeni[kc]ur\w*|\bsaluni ya kucha\b|ጥፍር|ネイル|(?<![가-힣])네일|美甲`,
  // and a salon named for its nails after a name of its own ("Lucky Nails", "Smith Nails"), and not the nails a
  // hardware store, a roofer or a band sells or names: until 2026-12-10 "Smith Nails" got no establishment licence
  "|" + firmNamed(String.raw`(?<!\b(?:rusty|tough as|hard as|bed of|coffin|roofing|finishing|framing|common|box|masonry|concrete|drywall|horseshoe|tenpenny|penny|steel|iron|copper|brass|galvanized|stainless|cut|wire|brad|panel|siding|deck|decking|screws (?:&|and)|press[- ]on|fake|toe|inch|hammer (?:&|and))\s)nails`),
].join(""), "i");
/** A hair or beauty salon, in every language Placetta speaks (read on careFold): a peluquería, a salón de belleza, a
 *  cabeleireiro, a salon de coiffure, an institut de beauté, a parrucchiere, a Friseur, a kapper, a frisør, a kampaamo,
 *  a парикмахерская, a салон красоты, a kuaför, a صالون تجميل, a ब्यूटी पार्लर, a ร้านเสริมสวย, a salon tóc, a salon
 *  kecantikan, a saluni, a የውበት ሳሎን, a 美容室, a 미용실, a 发廊. Until 2026-12-10 only English and Chinese. */
/** A nail salon named "Uñas" before a name of its own ("Uñas García", "Uñas y Spa Lupita"), read on the line as
 *  written, with its tilde: careFold reads it as "unas", Spanish for "some" ("Unas tortillas"). Until 2026-12-10 "Uñas
 *  García" got no establishment licence, where "Nail salon" got one. */
export const UNAS = /^\s*uñas(?![\p{L}\p{N}])/iu;
export const BEAUTY_WORDS = new RegExp([
  String.raw`\b(?:hair|beauty) (?:salon|studio|parlou?r|bar|lounge)s?\b|\bhair ?stylists?\b|\bhairdress\w*|\besthetician\w*|\bblow ?dry bars?\b|\bhair braiding\b|\bbraiding (?:salon|shop|studio)s?\b|\b(?:lash|brow|waxing) (?:studio|bar|salon|lounge|center)s?\b`,
  String.raw`|\bpeluquerias?\b|\bsalon(?:es)? de belleza\b|\b(?:centros?|salon(?:es)?) de estetica\b|^esteticas?\b(?! (?:dental|medica|automotriz|de autos|canina|felina|de mascotas|veterinaria))|\bestilistas?\b|\bsalao de beleza\b|\bsaloes de beleza\b|\bcabeleireir\w*|\bsalons? de coiffure\b|\bcoiffeu(?:r|rs|se|ses)\b|\bcoiffure\b|\binstituts? de beaute\b|\bsalons? de beaute\b|\bestheticienne\w*|\bbars? a (?:sourcils|cils)\b|\bextensions? de cils\b|\b(?:estudios?|salon(?:es)?|studios?|centros?) de (?:cejas|pestanas|sobrancelhas|cilios)\b`,
  String.raw`|\bparrucchier[eia]\b|\bsaloni? di bellezza\b|\bcentr[oi] estetic[oi]\b|\bestetista\b|\bfriseur\w*|\bkosmetik(?:studio|salon)\w*|\bschonheitssalon\w*|\bhaarstudio\w*|\bkapper\w*|\bkapsalon\w*|\bschoonheidssalon\w*`,
  String.raw`|\bfrisor\w*|\bskonhedssalon\w*|\bskjonnhetssalong\w*|\bskonhetssalong\w*|\bharsalong\w*|\bkampaamo\w*|\bkauneushoitola\w*|\bkauneussalon\w*`,
  String.raw`|парикмахер|салона? красоты|бьюти|(?<![а-яё])косметолог|\bkuafor\w*|\bguzellik (?:salonu|merkezi)\b|صالون تجميل|صالون (?:ال)?شعر|مركز تجميل|كوافير|صالون (?:نسائي|سيدات)`,
  String.raw`|ब्यूटी पार्लर|ब्युटी पार्लर|ब्यूटी सैलून|हेयर सैलून|${IN}(?:सैलून|सलून|সেলুন|સલૂન|சலூன்|సెలూన్|ಸಲೂನ್|സലൂൺ)|বিউটি পার্লার|બ્યુટી પાર્લર|બ્યૂટી પાર્લર|அழகு நிலைய|பியூட்டி பார்லர்|బ్యూటీ పార్లర్|ಬ್ಯೂಟಿ ಪಾರ್ಲರ್|ബ്യൂട്ടി പാർലർ`,
  String.raw`|ร้านเสริมสวย|ร้านทำผม|ซาลอน|\bsalon toc\b|\btiem (?:lam )?toc\b|\blam toc\b|\b(?:salon|tiem|cua hang) lam dep\b|\btham my vien\b|\bsalon (?:kecantikan|rambut)\b|\bsaluni\b|የውበት ሳሎን|ውበት ሳሎን|የ[ፀጸ]ጉር ሳሎን`,
  String.raw`|美容室|美容院|ヘアサロン|美容サロン|エステサロン|미용실|헤어샵|헤어 ?살롱|뷰티샵|피부관리|美[发髮]|[发髮]廊|美容店|理[发髮]`,
].join(""), "i");
/** "Salon" alone, as a hair salon names itself ("Luxe Salon"), and not a shoe, bridal, furniture, pet, event, billiard,
 *  hookah, tea, auto, tanning, massage or tattoo salon, or a salon de thé, de jeux or de l'auto: until 2026-12-10 each
 *  of those got the state's cosmetology establishment licence. Read on the line in lower case, accents kept, so a
 *  Spanish "salón" (a hall) is not one. */
export const BARE_SALON = /(?<!\b(?:shoe|bridal|wedding|gown|dress|prom|furniture|kitchen|piano|art|pet|dog|cat|grooming|events?|party|banquet|reception|billiard|pool|games?|gaming|hookah|shisha|cigar|tea|wine|auto|car|motor|tanning|massage|tattoo|card|poker|dance|music|literary)s? )\bsalons?\b(?! (?:de |d'|du |des |di |of |for )(?!coiffure|beaut|belleza|beleza|bellezza|estetica|estética|esthetique|esthétique|unas|uñas|unhas|manucure|ongles))/i;
/** A school, a course, a supplier, a maker or a chair for barbers and salons is not one: a "Barber school", "Beauty
 *  school", "Barber supply", "Nail salon equipment", "Escuela de peluquería", a Friseurschule, Курсы маникюра or ネイル教室
 *  holds no establishment licence. */
export const NOT_CARE = /\b(?:academ(?:y|ies)|colleges?|institutes? of|training|courses?|classes|supply|supplies|equipment|chairs?|furniture|products?|wholesal\w*|grosshandel\w*|groothandel\w*|ingrosso|atacad\w*|toptan\w*|hurtowni\w*|engros\w*|grosir|distribut\w*|manufactur\w*|apps?|software|brands?|escuelas?|academias?|escolas?|ecoles?|scuola|akademie|cursos?|formations?|suministros?|fornitur\w*|bedarf|grossistes?|mayoristas?|kurs\w*|okul\w*|sekolah|pelatihan|paaralan|shule|opleiding\w*|truong day|khoa hoc|dao tao)\b|(?:schools?|schulen?|skoler?|skola|koulu)\b|школ|учебн|(?<![а-яё])(?:курс|академи|обучени)|مدرسة|معهد|أكاديمية|دورة|دورات|(?<![\u0900-\u0d7f])(?:स्कूल|अकादमी|प्रशिक्षण|कोर्स)|โรงเรียน|หลักสูตร|学校|学院|培训|用品|供应|批发|スクール|専門学校|教室|講座|학원|아카데미|교육|용품/i;
/** A barber shop, a hair, nail or beauty salon, in any language Placetta speaks: the state board's establishment licence
 *  (`salon`, src/forms/sectorForms.ts). */
/** A salon for pets: a pet grooming salon, a dog beauty salon, a 宠物美容店, a ペット美容室, an 애견미용실. A groomer holds
 *  no cosmetology establishment licence: until 2026-12-10 a 宠物美容店 got one in New York, California and Texas (美容店),
 *  where "Pet grooming salon" got none. */
const FOR_PETS = /\b(?:pets?|dogs?|doggy|doggie|pupp(?:y|ies)|canine|feline|animals?|mascotas?|perros?|chiens?|animaux|haustier\w*|hunde\w*)\b|宠物|寵物|狗|猫咪|犬|ペット|トリミング|애견|반려/;
export const careSalon = (what: string): boolean => {
  const f = careFold(what);
  if (NOT_CARE.test(f) || FOR_PETS.test(f)) return false;
  return BARBER_WORDS.test(f) || NAIL_WORDS.test(f) || UNAS.test(what || "") || BEAUTY_WORDS.test(f) || BARE_SALON.test((what || "").toLowerCase());
};
/** A shop paid to repair, service or paint other people's cars, in any language Placetta speaks: the state's repair
 *  dealer or shop registration (`autoRepair`, src/forms/sectorForms.ts). Read on careFold's line, so a Kfz-Werkstätte,
 *  a Réparation automobile, a 修車廠 and a 自動車整備工場 read as kfz-werkstatte, reparation automobile, 修车厂 and
 *  自动车整备工场. Until 2026-12-10 the words were English and Simplified Chinese only, so a Taller mecánico in Los
 *  Angeles, a Tiệm sửa xe in San Jose, an Автосервис in Brooklyn or a 카센터 in Miami got no repair registration. A
 *  workshop of another trade is not one: a taller de cerámica, a Fahrradwerkstatt, a garage sale, a parking garage, The
 *  Body Shop (a cosmetics chain). */
export const AUTO_WORDS = new RegExp([
  // English
  String.raw`\b(?:auto|car|truck|vehicle)(?:motive)? (?:repair|body|mechanics?)\b|\bautomotive (?:repair|service|body)\b|\bauto service\b|(?<!\bthe )\bbody shops?\b|\bmechanic\b|\bcollision\b`,
  // a shop for one part of the car ("Transmission repair", "Brake shop", "Muffler shop"), and a shop named for its
  // work after a name of its own ("Smith Automotive", "Smith Transmission", "Smith Tire & Auto"): until 2026-12-10
  // none of them got California's repair dealer registration, which each needs to repair cars for pay
  String.raw`|\b(?:transmission|brakes?|mufflers?|exhaust|radiator|wheel alignment|alignment|smog) (?:repair|shops?|service|specialists?|centers?)\b`,
  "|" + firmNamed(String.raw`automotive|auto ?(?:care|clinic|works|tech)|(?<!\b(?:power|electric|electrical|data|signal|radio|disease|wireless|fiber|fibre|heat|sound)\s)transmissions?|mufflers?|brakes? (?:&|and) (?:mufflers?|alignment|tires?)|mufflers? (?:&|and) brakes?|tires? (?:&|and) (?:auto(?:motive)?|brakes?|service)`),
  // Spanish and Portuguese
  String.raw`|\btaller(?:es)? (?:mecanicos?|automotri(?:z|ces)|de (?:autos|coches|carros|automoviles|vehiculos|mecanica|hojalateria|chapa|carroceria|enderezado|reparacion de (?:autos|coches|carros|automoviles|vehiculos)))\b|\breparacion(?:es)? de (?:autos|coches|carros|automoviles|vehiculos)\b|\bmecanica (?:automotriz|automotora|de (?:autos|coches|carros|automoviles))\b|\bmecanicos? (?:automotri(?:z|ces)|de (?:autos|coches|carros))\b|\bhojalateria y pintura\b|\bchapa y pintura\b|\bservicio automotriz\b`,
  // and a shop named "Mecánica" or "Mecánico" before a name of its own ("Mecánica García"), as "Mechanic" names one in
  // English: until 2026-12-10 it got no repair registration; a mecánica industrial or de precisión repairs no cars
  String.raw`|^mecanic[oa]s?\b(?! (?:industrial(?:es)?|de precision|cuantica|clasica|de suelos|de fluidos|de bicicletas|de motos|dental))`,
  String.raw`|\boficinas? (?:mecanicas?|automotivas?|de (?:carros|automoveis|veiculos|funilaria|lanternagem))\b|\bfunilaria\w*|\blanternagem\b|\bmecanica (?:automotiva|de automoveis)\b|\breparacao (?:automovel|auto|de automoveis)\b`,
  // French, Italian, German and Dutch
  String.raw`|\bgarages? (?:automobiles?|autos?|mecaniques?)\b|\bgaragistes?\b|\bcarrosser(?:ie|ies|ier|iers)\b|\breparations? (?:automobiles?|autos?|de voitures?)\b|\bmecanique (?:automobiles?|autos?)\b`,
  String.raw`|\b(?:auto)?officin[ae] (?:meccanic[ah]e?|auto)\b|\bautofficin[ae]\b|\bcarrozzeri[ae]\b|\bcarrozzier[ei]\b|\briparazion[ei] auto\w*|\bmeccanico auto\b|\belettrauto\b`,
  String.raw`|\b(?:auto|kfz|pkw|lkw)[- ]?(?:werkstatt|werkstatten|werkstaette\w*|reparatur\w*|meisterbetrieb\w*|technik)\b|\bkarosserie(?:bau|werkstatt|betrieb|fachbetrieb|- und lack\w*)?\b|\bauto ?garage\w*|\bgaragebedrijf\w*|\bauto(?:reparatie|werkplaats|schadeherstel)\w*|\bschadeherstel\w*|\bcarrosseriebedrijf\w*`,
  // the Nordic languages, Finnish, Polish
  String.raw`|\b(?:bil|auto)(?:verkstad|verksted|vaerksted|reparation|reparasjon|mekaniker|plat|lack|skade)\w*|\bauto(?:korjaamo|huolto|maalaamo)\w*|\bpeltikorjaamo\w*`,
  String.raw`|\bwarsztat\w* samochodow\w*|\bmechani(?:k|ka) samochodow\w*|\bserwis\w* samochodow\w*|\bnaprawa samochodow\b|\bautoserwis\w*|\bblachar(?:nia|stwo)\w*`,
  // Russian and Ukrainian, Turkish, Greek
  String.raw`|(?<![а-яёіїє])(?:автосерв[иі]с|автомастерск|авторемонт|автомеханик|автосто|кузовн\S* (?:ремонт|цех)|ремонт (?:авто|машин(?:а|ы|у|ам|ами)?(?![а-яё]))|техобслуживани\S* (?:авто|машин(?:а|ы|у|ам|ами)?(?![а-яё]))|станци\S* техническ\S* обслуживани)`,
  String.raw`|\boto (?:tamir|servis|kaporta|bakim|sanayi|elektrik|boya)\w*|\boto ?tamir\w*|\b(?:araba|arac) (?:tamir|servis|bakim)\w*|\bkaporta\w*|συνεργει\S* (?:αυτοκινητ|οχηματ)|φανοποιει|επισκευ\S* αυτοκινητ`,
  // Arabic and Persian, the languages of India
  String.raw`|ورش[ةه] (?:ال)?(?:سيارات|تصليح|اصلاح|إصلاح|صيان[ةه])|(?:تصليح|اصلاح|إصلاح|صيان[ةه]) (?:ال)?سيارات|ميكانيك(?:ي)? (?:ال)?سيارات|سمكر[ةه]|تعمیرگاه (?:خودرو|ماشین|اتومبیل)|تعمیر (?:خودرو|ماشین|اتومبیل)|مکانیکی (?:خودرو|ماشین|اتومبیل)|صافکاری`,
  String.raw`|${IN}(?:गैराज|गेराज|गॅरेज|कार रिपेयर|ऑटो रिपेयर|मोटर मैकेनिक|গ্যারেজ|গ্যারাজ|ગેરેજ|கேரேஜ்|கார் பழுது|గ్యారేజ్|గ్యారేజీ|ಗ್ಯಾರೇಜ್|ഗാരേജ്)`,
  // Vietnamese, Thai, Indonesian and Malay, Filipino, Swahili, Amharic
  String.raw`|\bgara(?:ge)? (?:o ?to|oto|xe)\b|\b(?:tiem )?sua (?:chua )?(?:xe(?! dap| dien)|o ?to|oto)\b|\bxuong (?:sua chua )?(?:o ?to|oto)\b|อู่ซ่อมรถ|อู่สีรถ|ซ่อมรถยนต์|ศูนย์บริการรถยนต์|ซ่อมรถ(?!จักรยาน)`,
  String.raw`|\bbengkel (?:mobil|kereta|otomotif|kenderaan)\b|\b(?:servis|mekanik) (?:mobil|kereta)\b|\btalyer\b|\bgereji\b|\bkarakana ya magari\b|\bfundi (?:wa )?magari\b|\bmatengenezo ya magari\b|ጋራዥ|ጋራጅ|የመኪና ጥገና`,
  // Japanese, Korean, Chinese
  String.raw`|自动车(?:整备|修理|板金)|整备工场|板金塗装|车検|카센터|자동차 ?(?:정비|수리|공업사|판금)|(?<!자전거 ?)정비소|정비공장|汽修|修车|汽车(?:维修|修理|保养|钣金)|钣金喷漆`,
].join(""), "i");
/** A school, supplier or software firm for repair shops is not one (NOT_CARE): an "Auto repair school", "Auto body
 *  supply", "Escuela de mecánica automotriz". The same Cyrillic СТО (a service station) is read in capitals, since in
 *  lower case it is сто, a hundred. */
const STO = /(?<![А-ЯЁІЇЄа-яёіїє])СТО(?![А-ЯЁІЇЄа-яёіїє])/;
export const autoShop = (what: string): boolean => {
  const f = careFold(what);
  return !NOT_CARE.test(f) && (AUTO_WORDS.test(f) || STO.test(what || ""));
};
const DEVICES = /\bmedical (devices?|equipment|suppl(?:y|ies))\b|\bdevices? (importer|distributor)s?\b|\bdurable medical equipment\b|医疗器械|医疗设备/i;
/** Medical devices, equipment or supplies, in the other languages Placetta speaks (read on careFold, so 醫療器材 reads
 *  医疗器材 and 医療機器 reads 医疗机器): dispositivos médicos, equipos or insumos médicos, equipamentos médicos or
 *  hospitalares, dispositifs médicaux, matériel médical, dispositivi medici, Medizinprodukte or Medizintechnik, medische
 *  hulpmiddelen, wyroby or sprzęt medyczny, медицинские изделия or медицинское оборудование, медичні вироби, tıbbi cihaz,
 *  ιατρικά μηχανήματα, أجهزة طبية, تجهیزات پزشکی, ציוד רפואי, चिकित्सा उपकरण, thiết bị y tế, เครื่องมือแพทย์, alat
 *  kesehatan, peralatan perubatan, kagamitang medikal, vifaa vya matibabu, 医療機器, 의료기기. Each needs its word for medical
 *  beside it: a tıbbi bitki is a herb, a dispositivo de seguridad a safety device, a y tế alone any health business.
 *  Until 2026-12-10 only English and Simplified Chinese, read unfolded: an "Importer of medical devices", a
 *  "Medical supply company", a 醫療器材進口商 or an "Importador de dispositivos médicos" got no FDA registration. */
export const DEVICE_WORDS = new RegExp([
  String.raw`\b(?:dispositivos?|equipos?|equipamientos?|insumos|suministros|instrumental|aparatos?) (?:medicos|medico-quirurgicos|hospitalarios)\b|\bequipamentos? (?:medicos|hospitalares|medico-hospitalares)\b|\bprodutos? (?:medicos|medico-hospitalares)\b|\bmateria(?:l|is) (?:medico|hospitalar)\b`,
  String.raw`|\bdispositifs? medicaux\b|\bmateriel medical\b|\bequipements? medicaux\b|\bdispositivi medici\b|\bapparecchiature (?:medicali|elettromedicali)\b|\bforniture (?:medicali|ospedaliere)\b`,
  String.raw`|\bmedizinprodukt\w*|\bmedizintechnik\w*|\bmedische (?:hulpmiddelen|apparatuur)\b|\bwyrob\w* medyczn\w*|\bsprzet\w* medyczn\w*`,
  String.raw`|медицинск\S* (?:издели|оборудовани|техник|приборы)|медичн\S* (?:вироб|обладнан|технік)|\btibbi (?:cihaz|malzeme|ekipman|urun)\w*|ιατρικ\S* (?:μηχανηματ|συσκευ|εξοπλισμ|προιον|αναλωσιμ)`,
  String.raw`|(?:أجهزة|اجهزة|معدات|مستلزمات) طبية|تجهیزات پزشکی|لوازم پزشکی|ציוד רפואי|${IN}(?:चिकित्सा उपकरण|मेडिकल उपकरण|चिकित्सीय उपकरण)`,
  String.raw`|\b(?:trang )?thiet bi y te\b|\bvat tu y te\b|เครื่องมือแพทย์|อุปกรณ์การแพทย์|\balat(?:-alat)? kesehatan\b|\bperalatan (?:medis|perubatan)\b|\bperanti perubatan\b|\bkagamitang? medikal\b|\bvifaa vya (?:matibabu|hospitali)\b`,
  String.raw`|医疗(?:器械|器材|设备|机器|器具|用品)|医材|의료 ?(?:기기|장비|기구|용품)`,
].join(""), "i");
/** Imports, distributes or sells medical devices, named in any language Placetta speaks. */
// what the words name may be a thing for that trade rather than the trade: a "Medical supply PC" is a computer
const DEVICE_THING = /\b(?:pcs?|computers?|laptops?|software|apps?|blogs?|websites?|calculators?|magazines?|journals?|podcasts?)\s*$/i;
export const deviceTrade = (what: string): boolean => !DEVICE_THING.test(what || "") && (DEVICES.test(what || "") || DEVICE_WORDS.test(careFold(what)));
const MANUFACTURES = /\bmanufactur(er|ers|ing)\b|\bfactory\b|\bproduction facility\b|工厂|制造|生产基地/i;
/** A plant, not a brand: "furniture manufacturer" is often a brand that contracts its production, a "furniture factory"
    has spray booths and a finishing line (until Dec 8 it got none of a factory's air or stormwater filings). */
export const PLANT = /\bfactory\b|\bfactories\b|\bproduction facility\b|\bmanufacturing (plant|facility|site)\b|\bplant\b|\bmill\b|工厂|生产基地|生产工厂/i;
/** A factory or production plant, in the other languages Placetta speaks (read folded, careFold's line or segmentOf's): a
 *  fábrica, a planta de producción, a maquiladora, an usine, a fabbrica, a Möbelfabrik, a fabriek, a tehdas, a fabryka, a
 *  фабрика or завод, a fabrika or imalathane, an εργοστάσιο, a مصنع, a کارخانه, a מפעל, a कारखाना or फैक्ट्री, a nhà máy or
 *  xưởng may, a โรงงาน, a pabrik or kilang, a kiwanda, a ፋብሪካ, a 工場, a 공장. A planta alone is a plant that grows, a
 *  xưởng alone any workshop (a xưởng sửa xe repairs cars), a цех a bakery's kitchen as often as a plant's floor, and a
 *  自動車整備工場 or a 정비공장 repairs cars (autoShop). Until
 *  2026-12-10 only English and Chinese, so a Fábrica de muebles in Los Angeles got none of a factory's air and stormwater
 *  filings. */
export const FACTORY_WORDS = new RegExp([
  String.raw`\bfabricas?\b|\bplantas? (?:de (?:produccion|procesamiento|fabricacion|manufactura|ensamblaje|ensamble)|industrial\w*|manufacturera\w*|procesadora\w*)\b|\bmaquiladoras?\b`,
  String.raw`|\busines?\b|\batelier de fabrication\b|\bunites? de production\b|\bsites? de production\b|\bfabbrich?[ae]\b|\bstabiliment[oi] (?:produttiv[oi]|industrial[ei])\b|\bmanifattur[ae]\b`,
  String.raw`|fabrik(?:en)?\b|fabriek(?:en)?\b|fabrikk(?:en)?\b|tehdas\b|\bproduktionsstatt\w*|\bproduktionswerk\w*|\bfertigungs(?:betrieb|werk|statt)\w*|\bfabry[kc]\w*|\bzak[lł]ad\w* produkcyjn\w*|\bwytworni\w*`,
  String.raw`|\bfabrika|\bimalathane\w*|\bimalat (?:atolye|fabrika|tesis)\S*|\buretim tesis\S*`,
  String.raw`|фабрик|завод(?:а|ы|ов|ом)?(?![а-яёіїє])|производственн\S* (?:цех|площадк|предприяти|комплекс)|(?:швейн|мебельн|столярн)\S* (?:цех|производств)|виробнич\S* (?:цех|підприємств)|εργοστασι|βιοτεχνι`,
  String.raw`|مصنع|مصانع|کارخانه|کارخانہ|کارگاه تولیدی|فیکٹری|מפעל`,
  String.raw`|${IN}(?:कारखाना|कारखाने|फैक्ट्री|फ़ैक्टरी|फैक्टरी|কারখানা|ফ্যাক্টরি|કારખાનું|કારખાના|ફેક્ટરી|தொழிற்சாலை|ஃபேக்டரி|కర్మాగారం|ఫ్యాక్టరీ|ಕಾರ್ಖಾನೆ|ಫ್ಯಾಕ್ಟರಿ|ഫാക്ടറി)`,
  String.raw`|\bnha may\b|\bxuong (?:san xuat|may|det|go|che bien)\b|โรงงาน|\bpabri(?:k|ka)\b|\bkilang\b|\bkonveksi\b|\bkiwanda\b|\bviwanda\b|ፋብሪካ`,
  String.raw`|(?<!整[备備]|修理|[维維]修)工[场場厂廠]|制造(?:所|厂|业|商)|(?<!정비 ?)공장|제조 ?(?:업체|회사|공장|시설)`,
].join(""), "i");
/** A store that sells what a factory made, which is no factory: a factory outlet or store, "factory direct" prices, a
 *  tienda or outlet de fábrica, a Fabrikverkauf, a magasin d'usine, a spaccio aziendale, a fabrika satış mağazası, a 工厂店
 *  or 厂家直销. Until 2026-12-10 "Nike factory store" and "Factory outlet" in Los Angeles got South Coast AQMD's permit to
 *  operate, an air permit for the machines that make things. */
export const FACTORY_STORE = /\bfactory (?:outlets?|stores?|shops?|direct|prices?|seconds|surplus)\b|\boutlets? (?:de|d['’]) ?(?:fabrica|usine)\b|\b(?:tiendas?|outlets?|precios?|ventas?|venta directa|saldos|lojas?|precos?) de fabrica\b|\b(?:directo|direto) de fabrica\b|\ba precio de fabrica\b|fabrikverkauf\w*|fabrieksverkoop|fabriekswinkel\w*|\bmagasins? d['’]usine\b|\bprix d['’]usine\b|\bspacci[oi] (?:aziendal[ei]|di fabbrica)\b|\bprezzi di fabbrica\b|\bfabrika sat\S*|\bfabrika (?:fiyat|outlet|magaza)\S*|(?:магазин|аутлет)\S* фабрик|фабричн\S* магазин|工厂(?:店|直销|直营)|厂家直销|アウトレット|팩토리 ?아울렛/i;
/** A plant named for what it does, in English and Chinese (read folded): a machine shop, a metal fabrication shop, an iron
 *  or art foundry, a sawmill, a textile or lumber mill, an assembly, printing, chemical, plastics, cement, concrete,
 *  asphalt, glass or bottling plant, a 服装厂, 家具厂, 鞋厂, 印刷厂, 塑料厂, 五金厂, 电子厂 or 玩具厂 (and 廠). A machine shop that
 *  sells sewing, espresso or slot machines is a store, a Foundry alone a church, a bar or a coworking space as often as a
 *  plant, a paper mill a stationery store's name, a Cotton Mill Antiques or Sawmill Lofts an old mill's new use, a 修理厂
 *  a repair shop (autoShop). Until 2026-12-10 none of these took a
 *  factory's path: a "Machine shop", a "Sawmill" or a 服装厂 in Los Angeles got no air or stormwater filing. */
export const PLANT_WORDS = new RegExp([
  String.raw`(?<!\b(?:sewing|espresso|coffee|slot|vending|pinball|arcade|gaming|game|washing|laundry|time|ice|tattoo|claw|gumball|karaoke|fog|bubble|popcorn|candy|lottery|fax|copy|copier|massage|exercise|gym|fitness) )\bmachine shops?\b(?! (?:suppl\w*|tools?|equipment|furniture|software|consult\w*))`,
  String.raw`|\bmetal (?:fabricat\w*|stamping|works)\b|\b(?:steel|metal|sheet metal|aluminum|aluminium) fabricators?\b|\bfabrication (?:plants?|shops?|facility|facilities)\b`,
  String.raw`|\b(?:iron|steel|metal|brass|bronze|aluminum|aluminium|casting|art|bell|type) foundr(?:y|ies)\b|(?:\bsaw ?|\b(?:textile|steel|lumber|woolen|woollen|cotton|knitting|rolling|planing) )mills?\b(?! (?:stores?|outlets?|shops?|ends|antiques?|lofts?|apartments?|markets?|marketplace|mall|galler(?:y|ies)|square|village|studios?|creek|road|lane|park))`,
  String.raw`|\b(?:assembly|printing|chemical|plastics?|cement|concrete|asphalt|glass|bottling) plants?\b`,
  String.raw`|(?:服装|制衣|成衣|家具|家私|家俬|鞋|制鞋|纺织|紡織|针织|針織|毛织|毛織|印染|印刷|塑料|塑胶|塑膠|五金|电子|機械|机械|玩具|包装|紙箱|纸箱|纸品|紙品|箱包|皮革|皮具|模具|灯具|燈具|陶瓷|玻璃|木器|铸造|鑄造|注塑|化工|钢铁|鋼鐵|钢材|鋼材|铝材|鋁材|水泥|电器|電器|服饰|服飾)厂`,
].join(""), "i");
/** A factory named in any language Placetta speaks, and not a store that sells what one made. */
export const factorySite = (what: string): boolean => { const f = careFold(what); return (FACTORY_WORDS.test(f) || PLANT_WORDS.test(f)) && !FACTORY_STORE.test(f) && !autoShop(what); };
// "office" is no office in an office supply store or a post office box shop: those sell goods over a counter, and
// Planning's affidavit names "Retail Sales and Service, General" among the uses it controls (read 2026-12-18)
const OFFICE = /(?<!\bpost )\b(office(?! (?:suppl\w*|products?|equipment|furniture|machines?|box(?:es)?)\b)|startup|software|saas|tech(nology)? (company|office|startup)|game studio|gaming studio|video games?|r ?& ?d center|ai (company|lab))\b|科技公司|初创公司|初创企业|人工智能|软件|游戏工作室|办公室|研发中心/i;
/** A professional office by its trade: an accountant, a consultant, an architect, an engineering or marketing firm. San
 *  Francisco Planning's Formula Retail affidavit lists the "Businesses subject to the formula retail establishment
 *  controls" (read 2026-12-18): eating and drinking, groceries, shops, gyms, financial, instructional and personal
 *  services, and no professional service or office. Until 2026-12-18 "Law office" was read as an office by its word and
 *  "Accounting firm" or "Consulting business" as a shop, so theirs filed the chain store affidavit (docs/LESSONS.md). Not
 *  when the words also name a counter that sells: "Architecture bookstore", "Design shop". */
const PRO_OFFICE = /\b(?:accounting|accountants?|cpas?(?: firm)?|bookkeep(?:ing|ers?)|(?:management |business |strategy |it |hr |engineering |tech(?:nology)? )?consult(?:ing|ancy|ancies|ants?)|architect(?:s|ure|ural)?(?: (?:firm|studio|office|practice)s?)?|(?:civil |structural |mechanical |electrical )?engineering (?:firm|office|consultants?)s?|(?:marketing|advertising|ad|branding|creative|digital|pr|public relations|design) (?:agency|agencies|firm|studio)s?|law (?:firm|practice|group)s?|attorneys?(?: at law)?|lawyers?|legal services|recruit(?:ing|ment) (?:agency|firm)|staffing (?:agency|firm))\b|会计事务所|会计师事务所|代理记账|咨询公司|管理咨询|建筑事务所|建筑设计事务所|设计事务所|工程咨询|广告公司|营销公司|律师事务所|律所|猎头公司/i;
const COUNTER = /\b(?:shops?|stores?|boutiques?|outlets?|markets?|showrooms?|supply|supplies|bookstores?|bookshops?|gallery|galleries|caf[eé]s?|bars?|restaurants?)\b|店|铺|舖|超市|商场/i;
/** An office: a tech company or studio by its words, or a professional office whose words name no counter that sells. */
export const officeUse = (w: string): boolean => OFFICE.test(w) || (PRO_OFFICE.test(w) && !COUNTER.test(w));
/** Sends money, changes currency or cashes cheques: a remittance shop, a money transfer service, a currency exchange. */
export const MONEY = /\bmoney (transfer|transmi(t|tt?er|ssion)|services?|exchange|changer|remittance)s?\b|\bremittance\b|\bcurrency exchange\b|\bforeign exchange (bureau|office|shop)\b|\bbureau de change\b|\bche(ck|que) cashing\b|汇款|匯款|货币兑换|貨幣兌換|找换|找換|兑换店|兌換店|金钱服务|金錢服務/i;
/** The same, in the other languages Placetta speaks (read on careFold): an envío de dinero or casa de cambio, a remessa,
 *  a transfert d'argent, a cambiavalute, a Geldtransfer or Wechselstube, a wisselkantoor, a kantor wymiany walut, денежные
 *  переводы or обмен валют, a döviz bürosu, an ανταλλακτήριο, a صرافة or تحويل أموال, a صرافی, a मनी ट्रांसफर, a dịch vụ
 *  chuyển tiền, a รับแลกเงิน, a pengiriman uang, a pera padala, a kutuma pesa, a የገንዘብ ማስተላለፊያ, a 해외송금 or 환전소, a
 *  両替所, a 侨汇, a xawaalad or hawala office, a חלפן. Each needs the money word beside it: a cambio de aceite is an oil change,
 *  a câmbio automático a gearbox, a kantor pos a post office, an обмен квартир a flat swap, a صراف آلي a cash machine.
 *  Until 2026-12-10 only English and Chinese, so none of 90 such shops got FinCEN's registration or a state's licence. */
export const MONEY_WORDS = new RegExp([
  // Spanish and Portuguese
  String.raw`\benvios? de (?:dinero|dinheiro|remesas)\b|\bremesas\b(?! de (?!dinero|dolares))|\bremessas? (?:de dinheiro|internaciona\w*|para o)\b|\bcasas? de cambio\b|\bagencias? de cambio\b|\bcambio (?:de (?:divisas|monedas?|moedas?|dolares|cheques)|e turismo)\b|\btransferencias? de (?:dinero|dinheiro)\b|\bgiros? de dinero\b`,
  // French, Italian, German, Dutch, Polish
  String.raw`|\btransferts? d['’]argent\b|\benvois? d['’]argent\b|\bchange de devises\b|\b(?:agences?|comptoirs?) de change\b|\btrasferiment[oi] di denaro\b|\binvio (?:di )?denaro\b|\bcambiavalute\b|\bcambio valut[ae]\b`,
  String.raw`|\bgeld(?:transfers?|wechsel\w*|uberweisung\w*|wissel\w*)\b|\bwechselstuben?\b|\bwisselkanto(?:or|ren)\b|\bkantor\w* (?:wymiany|walut)\w*|\bwymiana walut\b|\bprzekaz\w* pienie\w*`,
  // Russian, Ukrainian, Turkish, Greek
  String.raw`|денежн\S* перевод|обмен\S* валют|обменн\S* пункт|пункт\S* обмена валют|грошов\S* переказ|обмін\S* валют|обмінн\S* пункт|\bdoviz (?:burosu|ofisi|alim|bozdurma)\w*|\bpara (?:transferi|gonderme|gonderimi)\b|ανταλλακτηρι\S*(?: συναλλαγματ\S*)?|μεταφορ\S* χρηματ|εμβασματ`,
  // Arabic, Persian, Urdu, Hebrew, Indian scripts
  String.raw`|صراف[ةه]|صرافی|تحويل (?:ال)?(?:أموال|اموال|نقود|عملات)|حوالات (?:مالية|نقدية)|حوالة مالية|انتقال (?:پول|ارز|وجه)|حواله (?:ارزی|پول)|منی ٹرانسفر|کرنسی ایکسچینج|חלפן|חלפנות|העברת כספים|המרת (?:מטבע|מט"ח)`,
  String.raw`|${IN}(?:मनी ट्रांसफर|मनी एक्सचेंज|मुद्रा विनिमय|पैसे भेजने|মানি ট্রান্সফার|টাকা পাঠানো|মুদ্রা বিনিময়)`,
  // Vietnamese, Thai, Indonesian and Malay, Filipino, Swahili, Amharic, Somali, Haitian Creole
  String.raw`|\bchuyen tien\b|\bdoi (?:tien|ngoai te)\b|\bgui tien ve\b|แลกเงิน|แลกเปลี่ยนเงินตรา|โอนเงิน|\b(?:pengiriman|transfer|kiriman) (?:uang|wang)\b|\bpenukaran (?:uang|wang|valuta asing|valas)\b|\bpengurup wang\b|\bvaluta asing\b`,
  String.raw`|\bpera padala\b|\bpadala (?:center|centre)s?\b|\bpalitan ng (?:pera|dolyar)\b|\bkutuma (?:pesa|fedha)\b|\b(?:ubadilishaji|kubadilisha) (?:fedha|pesa)\b|የገንዘብ ማስተላለፊያ|የውጭ ምንዛሪ|\bxawaala\w*|\bxawilaad\w*|\bhawala (?:services?|offices?|agents?|transfers?)\b|\bhawaladars?\b|\btransfe lajan\b|\bvoye lajan\b`,
  // Korean, Japanese, Chinese (folded: 匯兌 reads 汇兑, 外幣兌換 reads 外币兑換)
  String.raw`|환전(?:소|센터|업| ?서비스)|해외 ?송금|국제 ?송금|송금 ?(?:서비스|센터|대행)|両替(?:所|商)|外[货貨]両替|(?:海外|国[际際])送金(?!比[较較])|送金サービス|换汇|外币兑[换換]|汇兑|侨汇`,
].join(""), "i");
/** Sends money, changes currency or cashes cheques, named in any language Placetta speaks. */
export const moneyShop = (what: string): boolean => MONEY.test(what || "") || MONEY_WORDS.test(careFold(what));

/** Sells e-cigarettes, vapes or e-liquid: a vape shop, a vapor lounge, an e-cigarette store, a smoke shop (which sells both).
 *  Not a vapor barrier, vapor blasting or a vapor recovery system. */
export const VAPES = /\bvap(?:e|es|ing|or|our)\b(?! (?:barriers?|blast\w*|deposition|recovery|retarders?|degreas\w*|honing|lock|intrusion|mitigation))|\be-?cig(?:arette)?s?\b|\belectronic cigarettes?\b|\be-?liquids?\b|\be-?juices?\b|\bsmoke(?: (?:and|&|n'?) vape)? ?shops?\b|电子烟|雾化烟/i;
/** Sells cigarettes, cigars, pipe or hookah tobacco: a tobacconist, a cigar shop or lounge, a hookah lounge, a smoke shop,
 *  a 烟酒店. An e-cigarette is a vape, not a cigarette (VAPES). */
export const TOBACCO = /\btobacco(?:nists?)?\b|\bcigars?\b|\bcigarettes?\b|\bsmoke(?: (?:and|&|n'?) vape)? ?shops?\b|\bhookahs?\b|\bshisha\b|\bnarghil(?:e|eh)s?\b|\bsnuff\b|烟草|香烟|卷烟|雪茄|水烟|烟酒|烟店|烟行|烟具/i;
/** Names a smoking word without selling it: a smoke-free bar, a quit-smoking clinic, a cigar box guitar maker. */
const NOT_SMOKES = /\b(?:tobacco|smoke|smoking|vape|vaping|nicotine|cigarette)[- ]free\b|\bno[- ](?:smoking|vaping|tobacco)\b|\banti[- ](?:smoking|vaping|tobacco)\b|\b(?:quit[- ](?:smoking|vaping)|(?:smoking|tobacco|vaping) cessation)\b|\bcigar[- ]box\b|\bcigar city\b|\btobacco road\b|\bcandy cigarettes?\b|\bcigarette (?:pants|jeans|trousers|skirts?|boats?|racing|racers?)\b|\bvapou?r (?:saunas?|steam|baths?|rooms?|spas?|wake)\b/gi;
const E_CIG = /\be-?cig(?:arette)?s?\b|\belectronic cigarettes?\b|电子烟|雾化烟/gi;
/** Makes, wholesales or works on them rather than selling to smokers: a cigar factory, a vape distributor, a hookah
 *  repair shop, a cigar school or tour, a vape app. Its licences are another kind (TTB's manufacturer permit, a state's
 *  distributor or wholesaler licence), not the store's. */
const NOT_RETAIL = /\b(?:makers?|manufactur\w*|factor(?:y|ies)|plants?|farms?|growers?|distribut\w*|wholesal\w*|importers?|exporters?|brands?|repairs?|schools?|class(?:es)?|lessons|academ(?:y|ies)|tours?|apps?|software|consult\w*|marketing|agenc(?:y|ies)|photograph\w*|packaging|labels?|testing|labs?|laborator(?:y|ies)|law|lawyers?|attorneys?)\b|工厂|厂|批发|经销|分销|进口|出口|品牌|维修|培训|学校/i;
/** E-cigarettes in Spanish, Portuguese, French, Italian, German, Japanese and Korean: a vape, never a cigarette. */
const E_CIG_ABROAD = /\bcigarr(?:illo|o)s? electronicos?\b|\bcigarettes? electroniques?\b|\bsigarett[ae] elettronic[ah]e\b|\bcigarros? eletronicos?\b|\be-?zigarette?n?\b|\be-?zigis?\b|電子タバコ|电子タバコ|전자 ?담배|(?<![а-яёіє])электронн\S* сигарет\S*|\belektronik sigara\w*|(?:سجائر|سيجار[ةه]?|سيجارات) (?:ال)?[إا]لكتروني[ةه]?|\bthuoc la (?:đ|d)ien tu\b|บุหรี่ไฟฟ้า|\brokok elektrik\b|\be-?papieros\w*|\be-?sigaret\w*|\be-?cigarett?\w*|\be-?sigarett\w*|\bsahkotupak\w*|ηλεκτρονικ\S* τσιγαρ\S*|ई-? ?सिगरेट|इलेक्ट्रॉनिक सिगरेट/g;
const VAPES_ABROAD = new RegExp(E_CIG_ABROAD.source + String.raw`|\bvapeo\b|\bvapers?\b|\bvapot\w*|\bdampfer ?(?:shops?|laden)\b|ベイプ|베이프|(?<![а-яёіє])в[еэ][йи]п`);
/** Tobacco in the same languages: a tabaquería or estanco, a bureau de tabac, a Tabakladen, a tabaccheria, a tabacaria,
 *  a タバコ屋, a 담배 가게. Folded first, so 煙草 reads as 烟草 (TOBACCO), and a й is an и (табачныи). And in the other
 *  languages Placetta speaks, with a hookah by its names there (until 2026-12-10 a Табачный магазин, a Tütün dükkanı, an
 *  محل تبغ, a तंबाकू की दुकान, a Tiệm thuốc lá, a Toko rokok, a Sklep tytoniowy, a Sigarenwinkel, a Tobaksaffär, a
 *  Καπνοπωλείο, a Кальянная, a Nargile salonu, a Narguilería, a シーシャバー or a tekel bayi got no retailer licence): not a sigara
 *  böreği (a pastry), a La Cigarra (a cicada), a τσιγαριστό (a sauté), a Peruvian chicha or chichería (a corn drink) or a thuốc bắc (herbs). */
const TOBACCO_ABROAD = new RegExp([
  String.raw`\btabaquerias?\b|\bestancos?\b|\btabacos?\b|\bcigarr(?:os|erias?)\b|\bbureaux? de tabac\b|\btabacs?\b|\btabak\w*|\bzigarr\w*|\bzigarette?n?\b|\btabacch\w*|\btabaccai\b|\btabacarias?\b|\bcharutarias?\b|たばこ|タバコ|葉巻|담배`,
  // a hookah: nargile, narguilé, narguilería, cachimba, a French bar à chicha, a Wasserpfeife, a waterpijp, a シーシャ
  String.raw`\bnarg(?:h|u)?il\w*|\bcachimb\w*|\b(?:bars?|salons?) a chicha\b|\bchicha lounges?\b|\blounge chicha\b|\bshisha(?!mo)\w*|\bhukkah?\b|\barg(?:h|u)ileh\b|\bwasserpfeif\w*|\bwaterpijp\w*|\bvesipiip\w*|シーシャ|시샤`,
  // Russian and Ukrainian, Turkish and Swahili, Polish, Dutch, the Nordic languages, Finnish, Greek
  String.raw`(?<![а-яёіє])(?:табак|табачн|тютюн|сигар|папирос|кальян|махорк)|\btutun\w*|\btumbaku\b|\btyton\w*|\bpapieros\w*|\bcygar\w*|\bfajk[ai] wodn\w*|\bsigar(?!a bor)\w*|\btobak\w*|\bcigarr(?!as?\b)\w*|\bcigaret\w*|\bsnus\w*|\btupak\w*|\bsikari\w*|καπνοπωλ|τσιγαρ(?!ιστ|ιζ|ισμ)|ναργιλ`,
  // Arabic and Persian, the languages of India, Vietnamese, Thai, Indonesian and Malay, Amharic
  String.raw`تبغ|سجائر|سيجار|شيش[ةه]|[أاإ]رجيل[ةه]|نرجيل[ةه]|[أا]ركيل[ةه]|محل(?:ات)? (?:ال)?دخان|قلیان|قليان|تنباکو|تنباكو|سیگار|तंबाकू|तम्बाकू|तंबाखू|तम्बाखू|सिगरेट|सिगार|हुक्का|তামাক|সিগারেট|হুক্কা|તમાકુ|સિગારેટ|હુક્કા|புகையிலை|சிகரெட்|ஹுக்கா|పొగాకు|సిగరెట్|హుక్కా|ತಂಬಾಕು|ಸಿಗರೇಟ್|ಹುಕ್ಕಾ|പുകയില|സിഗരറ്റ്|ഹുക്ക|\bthuoc lao?\b|\bxi ga\b|บุหรี่|ยาสูบ|บารากู่|ชิชา|ซิการ์|\btembakau\b|\brokok\b|\bcerutu\b|\bsyisya\b|ሲጋራ|ትምባሆ|\btekel\b`,
].join("|"));
/** All of them, for the first line's chips (src/plan/line.ts): a tobacco or vape shop named in any language. */
export const SMOKE_WORDS = (): RegExp => new RegExp(`${TOBACCO.source}|${VAPES.source}|${TOBACCO_ABROAD.source}|${VAPES_ABROAD.source}`, "i");
/** NOT_RETAIL in the same languages: a fábrica, a Großhandel, a 工場, a 도매. */
const NOT_RETAIL_ABROAD = /\b(?:fabric(?:a|as|ante|antes)|fabrique|usines?|fabrik\w*|hersteller\w*|gro(?:ss|ß)handel\w*|mayoristas?|grossistes?|ingrosso|atacad\w*|distribuidor\w*|distributeurs?|escuelas?|ecoles?|schulen?|fabrika\w*|toptan\w*|fabryk\w*|hurtowni\w*|fabriek\w*|groothandel\w*|grossist\w*|engros\w*|tehdas\w*|pabrik\w*|grosir\w*|nha may|ban buon|ban si)\b|\Bfabri(?:k|ek)\w*|工場|工场|卸売|卸卖|공장|도매|(?<![а-яёіє])(?:фабрик|завод|оптов|дистриб|производ)|مصنع|مصانع|بالجملة|कारखाना|फैक्ट्री|थोक|โรงงาน|ขายส่ง|εργοστασ|χονδρ/;
/** What a business says it sells to smokers of tobacco and vapes: a smoke shop both, a vape shop vapes, a cigar lounge
 *  tobacco; a maker, a wholesaler or a service neither (NOT_RETAIL). */
export function smokes(what: string): { tobacco: boolean; vapes: boolean } {
  // read with accents off and Traditional Chinese folded to Simplified (煙草 is 烟草, 電子煙 电子烟): until 2026-12-09
  // a 煙草店 or 電子煙店 in Hong Kong, a tabaquería, a bureau de tabac, a Tabakladen, a タバコ屋 and a 전자담배 매장 got no
  // retailer licence, and a "boutique de cigarette électronique" was read as a cigarette shop; and a firm that serves a
  // smoke shop sells nothing to smokers itself (servedOut); a Cyrillic letter keeps its mark, as in foldMarks
  // (src/forms/registry.ts), so the й of "табачный" and "вейп" stays a й
  const t = simp(servedOut(what || "").toLowerCase()).normalize("NFD").replace(/(?<![\u0400-\u04ff])[\u0300-\u036f]+/g, "").normalize("NFC").replace(/ё/g, "е").replace(/ї/g, "і").replace(NOT_SMOKES, " ");
  if (NOT_RETAIL.test(t) || NOT_RETAIL_ABROAD.test(t)) return { tobacco: false, vapes: false };
  const noVapes = t.replace(E_CIG, " ").replace(E_CIG_ABROAD, " ");
  return { tobacco: TOBACCO.test(noVapes) || TOBACCO_ABROAD.test(noVapes), vapes: VAPES.test(t) || VAPES_ABROAD.test(t) };
}

/** A maker of alcohol, by what it makes, read on careFold: TTB's producer approval is a Brewer's Notice for beer, a bonded
 *  winery for wine, a distilled spirits plant for spirits (src/forms/us-gaps.ts). Beer includes saké (27 CFR 25.11:
 *  "other similar fermented beverages (including saké and similar products)"), so a sake brewery, a 酒蔵 or a 清酒厂
 *  brews; cider and mead are wine (TTB's cider FAQ: "you must first establish winery premises"; its mead fact sheet:
 *  "mead is regulated as wine and must be made at a qualified wine premises"), so a cidery and a meadery make wine. A
 *  maker whose words don't say which (酿酒厂, 酒厂, 양조장, "liquor producer") makes alcohol all the same. Until
 *  2026-12-10 a distillery or a winery got no alcohol step at all and a brewery only a store's dealer registration. */
const BREWS = new RegExp([
  String.raw`(?:\b|micro|nano)brewer(?:y|ies)\b|\bbrew ?pubs?\b|\bbrewing (?:co\b|company|companies|works|project)|\bbeer (?:makers?|producers?)\b`,
  String.raw`|\bsake (?:makers?|producers?|kura)\b|\bmicro-?cervecer(?:ia|ias)\b|\bcervecer(?:ia|ias) artesanal(?:es)?\b|\bmicrobrasseries?\b|\bbrauerei(?:en)?\b|\bbirrifici?o?\b`,
  String.raw`|\bbrouwerij(?:en)?\b|\bbryggeri(?:er|et)?\b|\bpanimo\w*|\bbrowar\w*|\bcervejaria artesanal\b|\bmicrocervejarias?\b`,
  String.raw`|啤酒[厂廠坊]|精[酿釀](?:啤酒)?(?:[厂廠坊]|工坊)|清酒[厂廠坊]|酒蔵|蔵元|ビール(?:工房|醸造所|工場)|ブル[ワュ]ワリー|地ビール|브루어리|맥주 ?양조장`,
  // and a brewery named for its brewing after a name of its own ("Smith Brewing", as "Sierra Nevada Brewing" is), and
  // not coffee's, tea's or a home brewer's: until 2026-12-10 "Smith Brewing" got no Brewer's Notice and started no account
  "|" + firmNamed(String.raw`(?<!\b(?:coffee|tea|kombucha|cold|home|kava|chai|espresso|matcha|java|beans?|soda|root beer|ginger beer)\s)brewing`),
].join(""));
const MAKES_WINE = new RegExp([
  String.raw`\bwiner(?:y|ies)\b|\bwine ?makers?\b|\bwinemaking\b(?! (?:kits?|suppl\w*|equipment|classes?|courses?|lessons?))|\bvintners?\b|\bcider(?:y|ies)\b|\bmeader(?:y|ies)\b`,
  String.raw`|\b(?:hard cider|mead|fruit wine) (?:makers?|producers?|compan(?:y|ies))\b|\bvinicolas?\b|\bweingut\w*|\bweinguter\b|\bwinzer\w*|\bkellerei(?:en)?\b|\bdomaine viticole\b`,
  String.raw`|\bazienda vinicola\b|\bcidrer(?:ie|ia)s?\b|\bwijnmakerij(?:en)?\b`,
  String.raw`|葡萄酒[厂廠庄莊坊]|酒[庄莊]|果酒[厂廠坊]|苹果酒[厂廠坊]|蜂蜜酒[厂廠坊]|ワイナリー|와이너리`,
].join(""));
const DISTILLS = new RegExp([
  String.raw`\bdistiller(?:y|ies|s)\b|\bdistilling (?:co\b|company|companies|works)|\b(?:craft )?spirits (?:makers?|producers?|manufactur\w*)\b|\bmoonshine (?:makers?|producers?)\b`,
  String.raw`|\bdestiler(?:ia|ias)\b|\bdistilleri[ae]\b|\bdestilarias?\b|\bbrennerei(?:en)?\b|\bdestillerie(?:n)?\b|\bdestilleri(?:er|et)?\b`,
  String.raw`|白酒[厂廠坊]|蒸[馏餾](?:酒)?[厂廠]|烧酒[厂廠坊]|燒酒[厂廠坊]|威士忌(?:酒)?[厂廠]|金酒[厂廠]|朗姆酒[厂廠]|伏特加(?:酒)?[厂廠]|蒸留所|焼酎(?:蔵|工場)|증류소`,
].join(""));
const MAKES_ALCOHOL = /\b(?:liquor|alcohol|alcoholic beverages?|beverage alcohol) (?:makers?|producers?|manufactur\w*)\b|[酿釀]酒(?:[厂廠坊]|作坊|工坊|公司)|酒[厂廠]|[黄黃]酒[厂廠坊]|米酒[厂廠坊]|양조장/;
/** Words that name a maker without being one: what it makes is no alcohol (kombucha, root beer, coffee, distilled water,
 *  lavender oil, soy sauce), it serves a maker (its equipment, supplies, tours, insurance), or it is a place named for
 *  one (Toronto's Distillery District, Columbus's Brewery District, brewery lofts). Read out before the maker words. */
const NOT_A_MAKER = new RegExp([
  String.raw`\b(?:kombucha|root beer|ginger beer|birch beer|coffee|cold[- ]?brew|tea|soda|sodas|kvass|non-?alcoholic|alcohol-free|zero-proof|na|n\/a|0\.0%?) (?:micro|nano)?(?:brewer(?:y|ies)|brewing(?: co(?:mpany)?)?|brew ?pubs?)\b`,
  String.raw`|\b(?:water|essential oils?|oils?|lavender|rose ?water|perfumes?|herbal|aromatics?|botanical oils?) distiller(?:y|ies)\b`,
  String.raw`|\b(?:brewer(?:y|ies)|winer(?:y|ies)|distiller(?:y|ies)|cider(?:y|ies)|meader(?:y|ies)) (?:and (?:winery|brewery|distillery) )?(?:equipment|suppl(?:y|ies)|tools|tours?|consult\w*|services?|design|construction|software|cleaning|parts|tanks?|kits?|merch\w*|apparel|insurance|marketing|accounting|bookkeeping|law|district|row|lofts?|apartments?|blocks?|village|arts? district)\b`,
  String.raw`|\b(?:home ?brew\w*|beer|wine|cider|mead)[- ]?(?:making|brewing) (?:kits?|suppl(?:y|ies)|equipment|shops?|stores?|classes?)\b`,
  String.raw`|[酱醬]油|醋|味噌|醤油|酢`,
].join(""), "g");
/** What alcohol the words say a business makes: `brews`, `makesWine`, `distills`, and `makesAlcohol` with any of them or
 *  when they don't say which. A firm that serves a maker ("Brewery law firm", servedOut) makes nothing itself. */
export function alcoholMaker(what: string): Pick<Needs, "makesAlcohol" | "brews" | "makesWine" | "distills"> {
  const t = careFold(servedOut(what || "")).replace(NOT_A_MAKER, " ");
  const brews = BREWS.test(t), wine = MAKES_WINE.test(t), distills = DISTILLS.test(t);
  if (!brews && !wine && !distills && !MAKES_ALCOHOL.test(t)) return {};
  return { makesAlcohol: true, ...(brews ? { brews: true } : {}), ...(wine ? { makesWine: true } : {}), ...(distills ? { distills: true } : {}) };
}
/** A maker's words with what makes it no maker read out, for sellsAlcohol (src/plan/preview.ts): a kombucha or root beer
 *  brewery pours no alcohol (until 2026-12-10 each got Texas's alcohol permit and TTB's dealer registration). */
export const notAMaker = (text: string): string => text.replace(NOT_A_MAKER, " ");

/** The sector needs the words of a business name: a nail salon is `salon`, an auto body shop `autoRepair`, a medical
    device importer `devices`, a factory `manufactures`, a tech office or game studio `office`. */
export function sectorNeeds(what: string): Pick<Needs, "salon" | "autoRepair" | "devices" | "manufactures" | "office" | "moneyServices" | "tobacco" | "vapes" | "makesAlcohol" | "brews" | "makesWine" | "distills" | TradeKey> {
  // the sector a firm serves isn't its own: "Nail salon consulting", "Auto repair shop accounting" (servedOut)
  // (a trade's own words are read on the whole line, which tradesOf reads through servedOut itself: on servedOut's
  // line "Smith Insurance" was "Insurance", and until 2026-12-10 its plan held no insurance agency licence)
  const w = servedOut(what || ""), sm = smokes(w);
  return { ...tradeNeeds(what || ""), ...alcoholMaker(w), ...(sm.tobacco ? { tobacco: true } : {}), ...(sm.vapes ? { vapes: true } : {}), ...(careSalon(w) ? { salon: true } : {}), ...(autoShop(w) ? { autoRepair: true } : {}), ...(deviceTrade(w) ? { devices: true } : {}), ...(moneyShop(w) ? { moneyServices: true } : {}),
    ...(((MANUFACTURES.test(w) && (!FURNITURE.test(w) || PLANT.test(w))) || factorySite(w)) && !FACTORY_STORE.test(careFold(w)) && !autoShop(w) ? { manufactures: true } : {}), ...(officeUse(w) && !careSalon(w) && !FURNITURE.test(w) ? { office: true } : {}) };
}
