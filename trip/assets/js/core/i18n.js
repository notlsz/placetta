/* ==========================================================================
   i18n.js, the language setting, made real.

   The picker offers Booking.com's 45 languages; this module makes the
   choice DO something: chrome strings translate, dates format in the
   locale, and Arabic/Hebrew flip the page to RTL. Coverage is honest:
   the 14 base languages below translate the high-traffic chrome; the
   rest fall back to English until their dictionaries are added, and a
   variant (es-mx, pt-br, en-gb) reuses its base dictionary.
   ========================================================================== */

/** App language codes -> BCP 47 locales for Intl. */
export const LOCALE_OF = {
  en: 'en-US', 'en-gb': 'en-GB',
  es: 'es-ES', 'es-mx': 'es-MX', 'es-ar': 'es-AR', ca: 'ca-ES',
  fr: 'fr-FR', de: 'de-DE', it: 'it-IT',
  pt: 'pt-PT', 'pt-br': 'pt-BR', nl: 'nl-NL',
  ja: 'ja-JP', 'zh-cn': 'zh-CN', 'zh-tw': 'zh-TW', ko: 'ko-KR',
  ar: 'ar-SA', he: 'he-IL', ru: 'ru-RU', tr: 'tr-TR', hi: 'hi-IN',
  sv: 'sv-SE', no: 'nb-NO', da: 'da-DK', fi: 'fi-FI', is: 'is-IS',
  pl: 'pl-PL', cs: 'cs-CZ', hu: 'hu-HU', ro: 'ro-RO', bg: 'bg-BG',
  el: 'el-GR', uk: 'uk-UA', hr: 'hr-HR', sr: 'sr-RS', sk: 'sk-SK',
  sl: 'sl-SI', lt: 'lt-LT', lv: 'lv-LV', et: 'et-EE',
  th: 'th-TH', vi: 'vi-VN', id: 'id-ID', ms: 'ms-MY', tl: 'fil-PH',
};

const RTL = new Set(['ar', 'he']);

/** Variant -> base dictionary. */
const BASE = { 'en-gb': 'en', 'es-mx': 'es', 'es-ar': 'es', ca: 'es', 'pt-br': 'pt', 'zh-tw': 'zhT' };

/* The high-traffic chrome, translated. Keys are the English strings. */
const K = ['Where to?', 'Dates', 'Travelers', 'Search', 'Sign in', 'Trips',
  'Support', 'List your property', 'Shop travel', 'Hotels', 'Homes',
  'Flights', 'Cars', 'Packages', 'Things to do', 'Airport taxis', 'Cruises',
  'Trains', 'Help', 'From', 'To', 'Depart', 'Passengers', 'Deals', 'Rewards'];

const D = {
  es: ['¿A dónde?', 'Fechas', 'Viajeros', 'Buscar', 'Iniciar sesión', 'Viajes',
    'Ayuda', 'Publica tu alojamiento', 'Reservar viaje', 'Hoteles', 'Casas',
    'Vuelos', 'Coches', 'Paquetes', 'Actividades', 'Taxis al aeropuerto', 'Cruceros',
    'Trenes', 'Ayuda', 'Origen', 'Destino', 'Salida', 'Pasajeros', 'Ofertas', 'Recompensas'],
  fr: ['Où allez-vous ?', 'Dates', 'Voyageurs', 'Rechercher', 'Connexion', 'Voyages',
    'Assistance', 'Proposez votre logement', 'Réserver', 'Hôtels', 'Maisons',
    'Vols', 'Voitures', 'Formules', 'Activités', 'Taxis aéroport', 'Croisières',
    'Trains', 'Aide', 'Départ', 'Arrivée', 'Aller', 'Passagers', 'Offres', 'Récompenses'],
  de: ['Wohin?', 'Reisedaten', 'Reisende', 'Suchen', 'Anmelden', 'Reisen',
    'Hilfe', 'Unterkunft anbieten', 'Reise buchen', 'Hotels', 'Ferienhäuser',
    'Flüge', 'Mietwagen', 'Pakete', 'Aktivitäten', 'Flughafentaxis', 'Kreuzfahrten',
    'Züge', 'Hilfe', 'Von', 'Nach', 'Hinreise', 'Reisende', 'Angebote', 'Prämien'],
  it: ['Dove vai?', 'Date', 'Viaggiatori', 'Cerca', 'Accedi', 'Viaggi',
    'Assistenza', 'Registra la tua struttura', 'Prenota', 'Hotel', 'Case',
    'Voli', 'Auto', 'Pacchetti', 'Attività', 'Taxi aeroportuali', 'Crociere',
    'Treni', 'Aiuto', 'Da', 'A', 'Partenza', 'Passeggeri', 'Offerte', 'Premi'],
  pt: ['Para onde?', 'Datas', 'Viajantes', 'Pesquisar', 'Iniciar sessão', 'Viagens',
    'Apoio', 'Anuncie o seu alojamento', 'Reservar', 'Hotéis', 'Casas',
    'Voos', 'Carros', 'Pacotes', 'Atividades', 'Táxis de aeroporto', 'Cruzeiros',
    'Comboios', 'Ajuda', 'De', 'Para', 'Partida', 'Passageiros', 'Ofertas', 'Recompensas'],
  nl: ['Waarheen?', 'Data', 'Reizigers', 'Zoeken', 'Inloggen', 'Reizen',
    'Hulp', 'Verhuur je woning', 'Reis boeken', 'Hotels', 'Huizen',
    'Vluchten', "Auto's", 'Pakketten', 'Activiteiten', "Luchthaventaxi's", 'Cruises',
    'Treinen', 'Hulp', 'Van', 'Naar', 'Vertrek', 'Passagiers', 'Deals', 'Beloningen'],
  ja: ['行き先は？', '日付', '旅行者', '検索', 'ログイン', '旅程',
    'サポート', '宿泊施設を掲載', '旅行を探す', 'ホテル', '一軒家',
    '航空券', 'レンタカー', 'パッケージ', '現地ツアー', '空港タクシー', 'クルーズ',
    '鉄道', 'ヘルプ', '出発地', '目的地', '出発', '人数', 'セール', '特典'],
  zh: ['去哪里？', '日期', '旅客', '搜索', '登录', '行程',
    '客服', '发布您的房源', '预订旅程', '酒店', '民宿',
    '机票', '租车', '套餐', '当地玩乐', '机场接送', '邮轮',
    '火车', '帮助', '出发地', '目的地', '出发', '乘客', '优惠', '奖励'],
  zhT: ['去哪裡？', '日期', '旅客', '搜尋', '登入', '行程',
    '客服', '刊登您的住宿', '預訂旅程', '飯店', '民宿',
    '機票', '租車', '套裝行程', '當地體驗', '機場接送', '郵輪',
    '火車', '說明', '出發地', '目的地', '出發', '乘客', '優惠', '獎勵'],
  ko: ['어디로 가세요?', '날짜', '여행자', '검색', '로그인', '여행',
    '고객센터', '숙소 등록하기', '여행 예약', '호텔', '주택',
    '항공권', '렌터카', '패키지', '즐길 거리', '공항 택시', '크루즈',
    '기차', '도움말', '출발지', '도착지', '출발', '탑승객', '특가', '리워드'],
  ar: ['إلى أين؟', 'التواريخ', 'المسافرون', 'بحث', 'تسجيل الدخول', 'رحلاتي',
    'الدعم', 'أضف مكان إقامتك', 'احجز رحلة', 'فنادق', 'منازل',
    'رحلات طيران', 'سيارات', 'باقات', 'أنشطة', 'سيارات أجرة المطار', 'رحلات بحرية',
    'قطارات', 'مساعدة', 'من', 'إلى', 'المغادرة', 'الركاب', 'عروض', 'مكافآت'],
  ru: ['Куда едем?', 'Даты', 'Путешественники', 'Поиск', 'Войти', 'Поездки',
    'Поддержка', 'Разместить жильё', 'Забронировать', 'Отели', 'Дома',
    'Авиабилеты', 'Авто', 'Пакеты', 'Развлечения', 'Такси из аэропорта', 'Круизы',
    'Поезда', 'Помощь', 'Откуда', 'Куда', 'Вылет', 'Пассажиры', 'Скидки', 'Награды'],
  tr: ['Nereye?', 'Tarihler', 'Yolcular', 'Ara', 'Giriş yap', 'Seyahatler',
    'Destek', 'Tesisinizi ekleyin', 'Seyahat ayırt', 'Oteller', 'Evler',
    'Uçuşlar', 'Arabalar', 'Paketler', 'Aktiviteler', 'Havalimanı taksileri', 'Gemi turları',
    'Trenler', 'Yardım', 'Nereden', 'Nereye', 'Gidiş', 'Yolcular', 'Fırsatlar', 'Ödüller'],
  hi: ['कहाँ जाना है?', 'तिथियाँ', 'यात्री', 'खोजें', 'साइन इन', 'यात्राएँ',
    'सहायता', 'अपनी प्रॉपर्टी जोड़ें', 'यात्रा बुक करें', 'होटल', 'घर',
    'उड़ानें', 'कारें', 'पैकेज', 'गतिविधियाँ', 'एयरपोर्ट टैक्सी', 'क्रूज़',
    'ट्रेनें', 'मदद', 'कहाँ से', 'कहाँ तक', 'प्रस्थान', 'यात्री', 'ऑफ़र', 'रिवॉर्ड'],
};

/* zh-cn resolves to 'zh'. */
BASE['zh-cn'] = 'zh';

let dict = null;          // active dictionary or null for English
let activeLocale = 'en-US';

export const t = (s) => dict?.[s] ?? s;
/** More of the interface's words for the language in use (the live build brings every one it shows). */
export const addWords = (more) => { dict = { ...(dict || {}), ...more }; };
export const dateLocale = () => activeLocale;

/**
 * Apply a language: dictionary for t(), locale for dates, lang/dir on the
 * document. Call at boot and whenever the setting changes; the app's
 * rerender then repaints every surface through t().
 */
export function applyLanguage(lang) {
  const code = String(lang || 'en').toLowerCase();
  activeLocale = LOCALE_OF[code] || 'en-US';

  const base = BASE[code] || code;
  const rows = D[base];
  dict = rows ? Object.fromEntries(K.map((k, i) => [k, rows[i]])) : null;

  document.documentElement.lang = activeLocale;
  document.documentElement.dir = RTL.has(base) || RTL.has(code) ? 'rtl' : 'ltr';
  return { translated: !!dict, locale: activeLocale };
}
