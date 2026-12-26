/* A store's phone and hours in the other languages Placetta speaks (site/locale.js; docs/AUTONOMY.md item 104,
   2026-12-24). A fact remembered as "Teléfono de Queens", "Queens 전화", "Öffnungszeiten" or "เวลาทำการ" names the
   store's phone or hours the way "Queens phone" and 营业时间 already do (src/storeContact.ts factContactWhat), so the
   number lands on the store and its open forms instead of sitting in Context while the forms keep the old one.
   English and Chinese stay where they were (connectorFacts.ts PHONE_LINE, HOURS_LINE); Japanese 電話 folds to 电话 there.
   A mobile, a fax, an owner's or staff's line or hours in these languages is nobody's store, the same exclusions. */

/** Lower case, with Latin and Greek accents taken off and every other script left whole (Hangul recomposed). */
export const foldWorld = (t: string) => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase();

/** Words in a script with spaces between them: matched whole. */
const whole = (words: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${words})(?![\\p{L}\\p{N}])`, "gu");
/** Words in a script whose words join (Thai, Korean, Arabic's al-, the Indic scripts' endings): matched inside. */
const inside = (words: string) => new RegExp(`(?:${words})`, "gu");

const PHONE_WHOLE = whole([
  "telefono", "telefonos", "telefone", "telephone", "telefon", "telefonnummer", "telefoon", "telefoonnummer", "puhelin", "puhelinnumero", "telepono",
  "telepon", "simu", "lambar waya", "waya", "(?:so )?(?:đien|dien) thoai", "τηλεφωνο", "τηλεφωνου", "телефон", "телефона",
].join("|"));
const PHONE_INSIDE = inside(["هاتف", "फ\u093C?ोन", "दूरभाष", "ফোন", "ફોન", "தொலைபேசி", "ఫోన్", "ಫೋನ್", "ഫോൺ", "ഫോണ്", "โทรศัพท์", "เบอร์โทร", "전화", "ስልክ"].join("|"));

const HOURS_WHOLE = whole([
  "horario", "horarios", "horaire", "horaires", "heures d'ouverture", "offnungszeiten", "geschaftszeiten", "orari", "orario",
  "openingstijden", "openingsuren", "abningstider", "apningstider", "oppettider", "aukioloajat", "aukioloaika",
  "oras ng operasyon", "oras ng negosyo", "jam buka", "jam operasional", "saa za kufungua", "saa za biashara",
  "cal[ıi]sma saatleri", "ac[ıi]l[ıi]s saatleri", "gio mo cua", "gio lam viec", "часы работы", "режим работы",
  "время работы", "ωρες λειτουργιας", "ωραριο",
].join("|"));
const HOURS_INSIDE = inside(["ساعات العمل", "مواعيد العمل", "खुलने का समय", "খোলার সময়", "திறக்கும் நேரம்", "เวลาทำการ", "เวลาเปิด", "영업 ?시간", "営業時間"].join("|"));

/** Whose it is when it is no store's: a mobile, a fax, an owner, staff, an emergency line, work hours. */
const NOT_STORE = new RegExp(`(?<![\\p{L}\\p{N}])(?:${[
  "movil", "celular", "cellulare", "portable", "handy", "mobil", "mobiel", "matkapuhelin", "fax", "faks", "privat", "privado",
  "personal", "personale", "personnel", "empleados?", "trabajadores", "funcionarios", "mitarbeiter", "employes", "dueno",
  "propietario", "proprietario", "proprietaire", "inhaber", "emergencia", "urgence", "notfall", "trabajo", "travail",
  "arbeit", "lavoro", "trabalho", "di (?:đong|dong)", "nhan vien", "мобильн\\p{L}*", "факс", "сотрудник\\p{L}*",
].join("|")})(?![\\p{L}\\p{N}])|휴대|팩스|직원|携帯|従業員|ファックス`, "u");

/** A label in one of these languages that names someone else's line or hours: "Teléfono del propietario", "휴대폰". */
export const worldNotStore = (label: string) => NOT_STORE.test(foldWorld(label));

/** The store's phone or hours a label in another language names, or null. */
export function worldContactWhat(label: string): "phone" | "hours" | null {
  const l = foldWorld(label);
  if (!l || l.length > 60 || NOT_STORE.test(l)) return null;
  const has = (re: RegExp) => { re.lastIndex = 0; return re.test(l); };
  if (has(PHONE_WHOLE) || has(PHONE_INSIDE)) return "phone";
  if (has(HOURS_WHOLE) || has(HOURS_INSIDE)) return "hours";
  return null;
}

/** The small words around "phone" in these languages, which say nothing about whose it is: "de", "del", "número",
 *  "tienda", 매장, "của". Taken out only from a label that named a phone or hours in one of them. */
const WORLD_PLAIN = new Set(("de del la el los las d du des le les di della dello da do dos das der die den van het for fra i pa av ng sa ya za wa " +
  "cua tai numero nomor nummer nr no nº номер apertura funcionamento atencion atendimento comercial ouverture contacto contato tienda negocio loja magasin geschaft laden negozio winkel butik kauppa tindahan toko duka " +
  "magaza hang restaurante ristorante restaurant sucursal filial filiale succursale local nostro nuestro nuestra notre unser vores vart var").split(" "));
const WORLD_PLAIN_JOINED = /매장|지점|가게|번호|의|の|ร้าน|สาขา|ของ|الرقم|رقم|المتجر|متجر/gu;

/** A label with the other languages' phone and hours words taken out, so what is left says whose it is: "Teléfono de
 *  Queens" leaves "queens", "Queens 매장 전화번호" leaves "queens". The label as it was when it names none of them. */
export function worldOut(label: string): string {
  // Japanese joins with の: "Queensの電話", "法拉盛店の営業時間"
  if (!worldContactWhat(label) && !/[\u3040-\u30ff]/.test(label)) return label;
  let t = foldWorld(label);
  for (const re of [PHONE_WHOLE, PHONE_INSIDE, HOURS_WHOLE, HOURS_INSIDE, WORLD_PLAIN_JOINED]) t = t.replace(re, " ");
  return t.split(/(\s+)/).map(x => (WORLD_PLAIN.has(x.replace(/[.,:;'’]+$/, "")) ? " " : x)).join("").replace(/\s+/g, " ").trim();
}
