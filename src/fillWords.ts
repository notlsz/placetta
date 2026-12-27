/* The words government sites use for a traveler's questions, in the languages of the portals Placetta prepares visas for
   (src/forms/visaPortals.ts), for the button that fills them (./fillPage.ts). Each is matched against a box's own words,
   in small letters without accents; the first that fits wins, so the narrower comes first. */

/** Never typed for anybody, whatever the page: whose hands these come from matters more than the time they take. */
export const NEVER_TYPE = /passport (no\b|num|#|id)|(number|no) of (the )?passport|^passport$|numero (de |du |do )?(pasaporte|passeport|passaporte)|pasaport (no|numarasi)|номер паспорта|so ho chieu|nomor paspor|护照(号|號)|رقم (الجواز|جواز)|social security|\bssn\b|\bitin\b|account (number|no)\b|routing|card (number|no)\b|\bcvv\b|\bcvc\b|password|\bpin\b|security code|captcha|verification code|社[会會]安全|[账賬帳][号號]|卡号|密码|密碼|验证码/;

const LINES: [string, RegExp][] = [
  // whose it is comes first: an employer's, a host's, a parent's or a spouse's line is never the traveler's
  ["", /father|mother|spouse|husband|wife|emergency|next of kin|sponsor|inviting|invitation|\bhost\b|guarantor|\breference|\bpadre|\bmadre|conyuge|\bpere\b|\bmere\b|conjoint|urgence|emergencia|\bpai\b|\bmae\b|conjuge|\bvaters?\b|\bmutter\b|\banne adi|\bbaba adi|отец|отц|матер|мать|супруг|\bcha\b|\bme\b|vo chong|\bayah\b|\bibu\b|父|母|配偶|紧急|緊急|الاب|الأب|الام |الأم /],
  ["vp_email", /e ?-?mail|correo|courriel|e ?posta|электронн|thu dien tu|surel|邮箱|郵箱|电子邮件|電子郵件|電郵|البريد/],
  ["vp_pob", /(place|city|town|province) of birth|birth ?place|lugar de nacimiento|lieu de naissance|local de nascimento|naturalidade|geburtsort|dogum yeri|место рождения|noi sinh|tempat lahir|出生地|مكان (الميلاد|الولادة)/],
  ["", /country of birth|pais de nacimiento|pays de naissance|country of (issue|residence)|issuing (country|authority)|place of issue/],
  ["vp_dob", /date of birth|birth ?date|birth ?day|\bdob\b|fecha de nacimiento|date de naissance|data de nascimento|geburtsdatum|dogum tarihi|дата рождения|ngay (thang nam )?sinh|tanggal lahir|出生日期|生年月日|تاريخ الميلاد/],
  ["vp_issued", /(date of issue|issue date|issued on|issuing date|date issued)|fecha de (expedicion|emision)|date (de delivrance|d emission)|data de emissao|ausstellungsdatum|verilis tarihi|(duzenleme|veris) tarihi|дата выдачи|ngay cap|tanggal (terbit|pengeluaran|dikeluarkan)|签发日期|تاريخ (الاصدار|الإصدار)/],
  ["vp_expires", /expir|valid (until|to|thru)|fecha de (vencimiento|caducidad)|data de validade|gultig bis|gecerlilik|bitis tarihi|срок действия|действителен|ngay het han|gia tri den|co gia tri|kadaluarsa|habis berlaku|berlaku hingga|有效期|失效|تاريخ (الانتهاء|انتهاء)/],
  ["vp_nationality", /nationality|citizenship|nacionalidad|nationalite|nacionalidade|staatsangehorigkeit|uyru|vatandaslik|гражданство|quoc tich|kewarganegaraan|国籍|國籍|الجنسية/],
  ["vp_sex", /\bsex\b|\bgender\b|\bsexo\b|\bsexe\b|\bgenero\b|\bgenre\b|geschlecht|cinsiyet|(?:^|[^\p{L}])пол(?!\p{L})|gioi tinh|jenis kelamin|性别|性別|^الجنس$|النوع/u],
  ["vp_purpose", /purpose|reason (for|of)|motivo|motif|proposito|objetivo|objet du|finalidade|reisezweck|(seyahat|ziyaret) (amac|neden)|цель|muc dich|tujuan|目的|事由|الغرض|سبب/],
  ["vp_entry", /(port|point|place|airport|checkpoint|border) of (entry|arrival)|(entry|arrival) (point|port|airport|checkpoint|border)|(enter|entry) through|checkpoint|puerto de (entrada|ingreso)|lugar de (entrada|ingreso)|(point|lieu|poste) d ?(entree|arrivee)|(ponto|local|posto) de entrada|giris (noktasi|kapisi|yeri)|пункт|cua khau|pintu masuk|tempat masuk|入境口岸|منفذ|ميناء/],
  ["vp_leave", /departure|date of exit|exit date|leaving|date you leave|fecha de salida|(date de|du) (depart|sortie)|data de (saida|partida)|abreise|ausreise|(cikis|donus) tarihi|дата (выезда|отъезда)|ngay (xuat canh|di\b|ve\b)|tanggal (keberangkatan|pulang|keluar)|[离離](开|開|境)|出境日期|تاريخ (المغادرة|الخروج)/],
  ["vp_arrive", /date of (arrival|entry|travel|visit)|(arrival|entry|travel) date|date you (will )?arrive|fecha (prevista )?de (llegada|entrada|ingreso|arribo|viaje)|date d ?(arrivee|entree)|data de (chegada|entrada|viagem)|(anreise|einreise)datum|(varis|giris|gelis) tarihi|дата (въезда|прибытия)|ngay (nhap canh|den)|tanggal (kedatangan|tiba|masuk)|(抵达|抵達|入境|到达|到達)(日期|时间|時間)|تاريخ (الوصول|الدخول)/],
  ["vp_home", /(home|permanent|own country|postal)( residential| residence)? address|permanent residence|постоянного|thuong tru|tempat tinggal/],
  ["vp_stay", /(residential|temporary|hotel|accommodation|local|destination).{0,30}address|address.{0,34}(stay|hotel|accommodation|destination|country|while|during)|where (will you|you will|you ll|are you)? ?.{0,12}stay|hotel|direccion (en|durante|del hotel)|adresse (en|au|pendant|de sejour|de l ?hotel|sur place)|endereco (no|em|durante|do hotel)|konaklama|адрес (пребывания|проживания|гостиницы)|dia chi (tam tru|luu tru|khach san)|alamat (di|selama|hotel)|(停留|酒店|住宿).{0,4}(地址|地点)|عنوان (الإقامة|الاقامة|الفندق)/],
  ["vp_home", /(home|permanent|residence|residential|current|postal|your) address|^address$|domicil|direccion (de residencia|permanente|actual|particular)|adresse (permanente|personnelle|actuelle|postale)|endereco (residencial|permanente|atual)|ikamet|ev adresi|адрес (постоянного|места жительства|регистрации)|dia chi (thuong tru|lien he|nha)|alamat (rumah|tetap|tinggal|asal)|(家庭|居住|现|現)(住)?址|住址|العنوان الدائم/],
  ["vp_job", /occupation|profession|job|ocupacion|profesion|emploi|ocupacao|profissao|beruf|mesle|род занятий|професси|должность|nghe nghiep|pekerjaan|职业|職業|职位|المهنة/],
  ["vp_phone", /phone|mobile|\bcell|telefon|celular|movil|telemovel|телефон|dien thoai|telepon|ponsel|电话|電話|手机|手機|الهاتف|الجوال/],
  ["full", /full name|name in full|complete name|nombre completo|nombres? y apellidos?|nom complet|nom et prenom|nome completo|(adi|ad) (ve )?soyad|ho (va )?ten|nama lengkap|фио|фамилия имя|姓名|الاسم الكامل/],
  ["vp_surname", /sur ?name|family name|last name|apellido|nom de famille|^nom$|sobrenome|apelido|cognome|nachname|familienname|soyad|soyisim|фамили|^姓(?!\p{L})|^ho$|nama (keluarga|belakang)|اللقب|اسم العائلة/u],
  ["vp_given", /given ?name|first ?name|fore ?name|middle and given|^nombres?$|^prenoms?|primeiro nome|nomes? proprios?|^nome$|vorname|^ad(i)?$|^isim$|^имя|имена|^名(?!\p{L})|chu dem va ten|^ten$|nama depan|الاسم (الاول|الأول)/u],
  ["full", /name as (in|on|it|shown|per)|^(your )?name$/],
];
/** Which of the traveler's lines a box asks for: its id, "full" for a whole name, null when it is none of them. */
export function travelLine(words: string, raw: string): string | null {
  raw = raw.toLowerCase();
  for (const [id, re] of LINES) if (re.test(words) || re.test(raw)) return id || null;
  return null;
}
/** The languages a list may name a country or a month in: English first, then the portals' own. */
export const COUNTRY_LANGS = ["en", "es", "fr", "pt", "de", "it", "tr", "ru", "vi", "id", "ar", "zh-Hans", "zh-Hant", "ja", "ko", "th"];
/** The ways a list writes the same answer. */
export const OPTION_WORDS: string[][] = [
  ["Male", "M", "Man", "Masculino", "Hombre", "Masculin", "Homme", "Männlich", "Erkek", "Мужской", "М", "Муж", "Nam", "Laki-laki", "Pria", "男", "男性", "ذكر"],
  ["Female", "F", "Woman", "Femenino", "Mujer", "Feminino", "Féminin", "Femme", "Weiblich", "Kadın", "Женский", "Ж", "Жен", "Nữ", "Perempuan", "Wanita", "女", "女性", "أنثى"],
  ["Tourism", "Tourist", "Tourist visit", "Tourism and leisure", "Holiday", "Leisure", "Vacation", "Sightseeing", "Turismo", "Tourisme", "Turizm", "Tourismus", "Туризм", "Du lịch", "Wisata", "Pariwisata", "旅游", "旅遊", "觀光", "观光", "سياحة"],
  ["Business", "Business meeting", "Business meetings", "Business visit", "Negocios", "Affaires", "Negócios", "Geschäftlich", "Geschäftsreise", "İş", "Ticari", "Деловая", "Бизнес", "Thương mại", "Công tác", "Bisnis", "商务", "商務", "أعمال", "تجارة"],
  ["Visiting family or friends", "Visiting family", "Family visit", "Visit family", "Visit relatives", "Visiting relatives", "Visiting friends and relatives", "Relatives", "Family", "Visita familiar", "Visite familiale", "Visita a familiares", "Aile ziyareti", "Familienbesuch", "Гостевая", "Thăm thân", "Kunjungan keluarga", "探亲", "探親", "探亲访友", "زيارة عائلية"],
  ["Transit", "Durchreise", "Tránsito", "Trânsito", "Transito", "Транзит", "Quá cảnh", "过境", "過境", "عبور"],
  ["Conference or event", "Conference", "Event", "Meeting or conference", "Conferencia", "Conférence", "Hội nghị", "Konferensi", "会议"],
  ["Study", "Education", "Student", "Estudios", "Études", "Estudo", "Eğitim", "Учеба", "Học tập", "Belajar", "学习"],
  ["Yes", "Y", "Sí", "Oui", "Sim", "Ja", "Evet", "Да", "Có", "Ya", "是", "نعم"], ["No", "N", "Non", "Não", "Nein", "Hayır", "Нет", "Không", "Tidak", "否", "لا"],
  ["LLC", "Limited liability company", "Limited Liability Company (LLC)", "L.L.C."], ["Corporation", "Corp", "C corporation", "Inc"], ["Sole proprietorship", "Sole proprietor", "Individual"],
  ...("Alabama AL,Alaska AK,Arizona AZ,Arkansas AR,California CA,Colorado CO,Connecticut CT,Delaware DE,Florida FL,Georgia GA,Hawaii HI,Idaho ID,Illinois IL,Indiana IN,Iowa IA,Kansas KS,Kentucky KY,Louisiana LA,Maine ME,Maryland MD,Massachusetts MA,Michigan MI,Minnesota MN,Mississippi MS,Missouri MO,Montana MT,Nebraska NE,Nevada NV,New Hampshire NH,New Jersey NJ,New Mexico NM,New York NY,North Carolina NC,North Dakota ND,Ohio OH,Oklahoma OK,Oregon OR,Pennsylvania PA,Rhode Island RI,South Carolina SC,South Dakota SD,Tennessee TN,Texas TX,Utah UT,Vermont VT,Virginia VA,Washington WA,West Virginia WV,Wisconsin WI,Wyoming WY,District of Columbia DC".split(",").map(s => [s.slice(0, -3), s.slice(-2)])),
];
/** Words agencies use for the same thing, for matching a site's question to a line Placetta has. */
export const SAME_WORD: Record<string, string> = { telephone: "phone", tel: "phone", mobile: "phone", cell: "phone", cellphone: "phone", postal: "zip", postcode: "zip", zipcode: "zip", fein: "ein", tin: "ein", town: "city", province: "state", footage: "feet", sq: "square", ft: "feet", staff: "employee", worker: "employee", dba: "trade", company: "business", firm: "business", organisation: "organization", licence: "license", commence: "start", begin: "start", began: "start", supply: "source", ownership: "entity", structure: "entity" };
