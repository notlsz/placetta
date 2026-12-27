import { pptx, xlsx } from '../office.js';
import { currencyOf, places } from '../money.js';
import { tongueOf } from './papers.js';
/**
 * The other papers on the desk: a slide for the consultant, a journal for the accountant and a week of shifts for HR. Slide and journal are real
 * files, written here and read again like any file somebody drops. The mistakes in them are the ones people make.
 */
const W = {
  en: 'Sales|Total|Shops|Online|Partners|Source;Entry|Date|Text|Account|Debit|Credit|Entered by|Approved;Early|Late|Night;Olivia|Jack|Amelia|Harry|Grace|Tom|Ruby|Sam',
  de: 'Umsatz|Gesamt|Läden|Online|Partner|Quelle;Beleg|Datum|Text|Konto|Soll|Haben|Erfasst von|Freigabe;Früh|Spät|Nacht;Anna|Lukas|Lena|Jonas|Marie|Paul|Sophie|Ben',
  fr: 'Ventes|Total|Boutiques|En ligne|Partenaires|Source;Pièce|Date|Libellé|Compte|Débit|Crédit|Saisi par|Validé par;Matin|Soir|Nuit;Camille|Hugo|Léa|Louis|Chloé|Jules|Manon|Théo',
  es: 'Ventas|Total|Tiendas|Online|Socios|Fuente;Asiento|Fecha|Concepto|Cuenta|Debe|Haber|Creado por|Aprobado por;Mañana|Tarde|Noche;Lucía|Hugo|Sofía|Mateo|Martina|Pablo|Carmen|Diego',
  it: 'Vendite|Totale|Negozi|Online|Partner|Fonte;Registrazione|Data|Causale|Conto|Dare|Avere|Inserito da|Approvato da;Mattina|Sera|Notte;Giulia|Marco|Sofia|Luca|Chiara|Matteo|Elena|Davide',
  'pt-BR': 'Vendas|Total|Lojas|Online|Parceiros|Fonte;Lançamento|Data|Histórico|Conta|Débito|Crédito|Lançado por|Aprovado por;Manhã|Tarde|Noite;Ana|João|Beatriz|Pedro|Larissa|Lucas|Camila|Rafael',
  nl: 'Omzet|Totaal|Winkels|Online|Partners|Bron;Boekstuk|Datum|Omschrijving|Rekening|Debet|Credit|Geboekt door|Goedgekeurd;Vroeg|Laat|Nacht;Emma|Daan|Sanne|Bram|Lotte|Jesse|Fleur|Thijs',
  pl: 'Sprzedaż|Razem|Sklepy|Online|Partnerzy|Źródło;Dowód|Data|Opis|Konto|Wn|Ma|Wprowadził|Zatwierdził;Rano|Popołudnie|Noc;Zuzanna|Jakub|Maja|Antoni|Kasia|Piotr|Ola|Michał',
  ro: 'Vânzări|Total|Magazine|Online|Parteneri|Sursă;Document|Data|Explicație|Cont|Debit|Credit|Introdus de|Aprobat de;Dimineață|Seară|Noapte;Andreea|Andrei|Ioana|Mihai|Maria|Radu|Elena|Vlad',
  ru: 'Продажи|Итого|Магазины|Онлайн|Партнёры|Источник;Документ|Дата|Описание|Счёт|Дебет|Кредит|Внёс|Утвердил;Утро|Вечер|Ночь;Анна|Иван|Мария|Дмитрий|Ольга|Сергей|Елена|Павел',
  sv: 'Försäljning|Totalt|Butiker|Online|Partner|Källa;Verifikat|Datum|Beskrivning|Konto|Debet|Kredit|Bokförd av|Godkänd av;Morgon|Kväll|Natt;Alice|Oscar|Maja|Erik|Elsa|Gustav|Linnea|Axel',
  nb: 'Salg|Totalt|Butikker|På nett|Partnere|Kilde;Bilag|Dato|Beskrivelse|Konto|Debet|Kredit|Ført av|Godkjent av;Tidlig|Sent|Natt;Nora|Jakob|Ingrid|Magnus|Emma|Henrik|Sofie|Lars',
  da: 'Salg|I alt|Butikker|Online|Partnere|Kilde;Bilag|Dato|Beskrivelse|Konto|Debet|Kredit|Bogført af|Godkendt af;Morgen|Aften|Nat;Freja|Emil|Ida|Oliver|Clara|Mikkel|Laura|Anders',
  tr: 'Satış|Toplam|Mağazalar|İnternet|Ortaklar|Kaynak;Fiş|Tarih|Açıklama|Hesap|Borç|Alacak|Kaydeden|Onaylayan;Sabah|Akşam|Gece;Zeynep|Mehmet|Elif|Emre|Ayşe|Can|Defne|Mert',
  he: 'מכירות|סה״כ|חנויות|אונליין|שותפים|מקור;אסמכתא|תאריך|פרטים|חשבון|חובה|זכות|נרשם על ידי|אושר על ידי;בוקר|ערב|לילה;נועה|דניאל|מאיה|יונתן|תמר|עומר|שירה|איתי',
  ar: 'المبيعات|الإجمالي|المتاجر|الإنترنت|الشركاء|المصدر;القيد|التاريخ|البيان|الحساب|مدين|دائن|أدخله|اعتمده;صباح|مساء|ليل;سارة|محمد|نورة|أحمد|ليلى|خالد|فاطمة|يوسف',
  hi: 'बिक्री|कुल|दुकानें|ऑनलाइन|साझेदार|स्रोत;वाउचर|तारीख|विवरण|खाता|डेबिट|क्रेडिट|दर्ज किया|मंज़ूर किया;सुबह|शाम|रात;प्रिया|राहुल|अनन्या|अमित|नेहा|विकास|पूजा|रोहन',
  bn: 'বিক্রি|মোট|দোকান|অনলাইন|অংশীদার|উৎস;ভাউচার|তারিখ|বিবরণ|হিসাব|ডেবিট|ক্রেডিট|এন্ট্রি|অনুমোদন;সকাল|বিকেল|রাত;নুসরাত|রাকিব|তানিয়া|সাকিব|মিম|আরিফ|ফারিয়া|হাসান',
  th: 'ยอดขาย|รวม|ร้านค้า|ออนไลน์|พันธมิตร|ที่มา;ใบสำคัญ|วันที่|รายการ|บัญชี|เดบิต|เครดิต|ผู้บันทึก|ผู้อนุมัติ;เช้า|บ่าย|ดึก;พลอย|ณัฐ|มุก|ต้น|แพรว|บอส|ฟ้า|เจมส์',
  vi: 'Doanh số|Tổng|Cửa hàng|Trực tuyến|Đối tác|Nguồn;Chứng từ|Ngày|Diễn giải|Tài khoản|Nợ|Có|Người nhập|Người duyệt;Sáng|Chiều|Đêm;Lan|Minh|Hương|Tuấn|Mai|Nam|Thảo|Đức',
  id: 'Penjualan|Total|Toko|Daring|Mitra|Sumber;Bukti|Tanggal|Keterangan|Akun|Debit|Kredit|Dicatat oleh|Disetujui oleh;Pagi|Sore|Malam;Putri|Budi|Sari|Andi|Dewi|Rizky|Ayu|Agus',
  ms: 'Jualan|Jumlah|Kedai|Dalam talian|Rakan kongsi|Sumber;Baucar|Tarikh|Keterangan|Akaun|Debit|Kredit|Direkod oleh|Diluluskan oleh;Pagi|Petang|Malam;Aisyah|Amir|Nurul|Hafiz|Siti|Farid|Mei|Ravi',
  fil: 'Benta|Kabuuan|Mga tindahan|Online|Mga partner|Pinagmulan;Voucher|Petsa|Paliwanag|Account|Debit|Credit|Itinala ni|Inaprubahan ni;Umaga|Hapon|Gabi;Maria|Juan|Angel|Mark|Grace|Paolo|Jasmine|Carlo',
  ja: '売上|合計|店舗|オンライン|パートナー|出典;伝票番号|日付|摘要|勘定科目|借方|貸方|入力者|承認者;早番|遅番|夜勤;佐藤|鈴木|高橋|田中|伊藤|渡辺|山本|中村',
  ko: '매출|합계|매장|온라인|파트너|출처;전표번호|날짜|적요|계정|차변|대변|입력자|승인자;오전|오후|야간;김서연|이민준|박지우|최현우|정하은|강도윤|조수아|윤서준',
  'zh-CN': '销售额|合计|门店|线上|合作伙伴|资料来源;凭证号|日期|摘要|科目|借方|贷方|制单人|审核人;早班|晚班|夜班;王芳|李伟|张敏|刘洋|陈静|杨磊|赵丽|周强',
  'zh-TW': '銷售額|合計|門市|線上|合作夥伴|資料來源;傳票號碼|日期|摘要|科目|借方|貸方|製單人|核准人;早班|晚班|大夜班;陳怡君|林志明|張雅婷|王建宏|李佳穎|黃俊傑|吳淑芬|劉家豪',
  'zh-HK': '銷售額|合計|分店|網上|合作夥伴|資料來源;憑證號碼|日期|摘要|科目|借方|貸方|製單人|批核人;早更|晚更|夜更;陳嘉欣|黃志偉|李詠詩|梁俊傑|何靜雯|張家豪|林曉彤|吳子軒',
};
/** Who works there, where the language alone does not tell. */
const PEOPLE = { US: 'Emily|Mike|Ashley|Chris|Jess|Tyler|Maria|Kevin', CA: 'Emma|Liam|Priya|Noah|Sophie|Ryan|Mei|Ethan', IE: 'Aoife|Conor|Saoirse|Seán|Niamh|Oisín|Ciara|Pádraig', AU: 'Charlotte|Lachie|Matilda|Cooper|Isla|Darcy|Zoe|Angus', ZA: 'Lerato|Sipho|Anika|Pieter|Thandi|Johan|Zanele|Mandla', IN: 'Priya|Rahul|Ananya|Amit|Neha|Vikas|Pooja|Rohan', SG: 'Wei Ling|Kumar|Siti|Jun Jie|Priya|Marcus|Hui Min|Farhan', MY: 'Aisyah|Amir|Mei Ling|Hafiz|Siti|Ravi|Nurul|Jason', PH: 'Maria|Juan|Angel|Mark|Grace|Paolo|Jasmine|Carlo', SA: 'Sara|Mohammed|Noura|Ahmed|Layla|Khalid|Fatima|Yousef', AE: 'Sara|Mohammed|Noura|Ahmed|Layla|Khalid|Priya|Yousef', HK: 'Kelly|Jason|Winnie|Kelvin|Mandy|Ricky|Yan|Tony', MX: 'Ximena|Diego|Fernanda|Santiago|Lupita|Luis|Valeria|Memo', AR: 'Martina|Juan|Sofía|Nico|Camila|Tomás|Lucía|Facu', CO: 'Valentina|Santiago|Daniela|Andrés|Laura|Camilo|Paula|Felipe', CH: 'Lea|Luca|Nina|Noah|Laura|Reto|Mia|Urs', AT: 'Anna|Lukas|Lena|Maxi|Marie|Florian|Resi|Franz', BE: 'Louise|Arthur|Marie|Lucas|Julie|Wout|Elise|Tim' };
const NOUGHTS = { JPY: 100, KRW: 1000, IDR: 10000, VND: 20000, COP: 4000, INR: 80, BDT: 100, PHP: 50, THB: 30, TRY: 40, RUB: 80, ARS: 1000, HKD: 8, TWD: 30, CNY: 7, SEK: 10, NOK: 10, DKK: 7, PLN: 4, RON: 5, ZAR: 20, MXN: 20, BRL: 5, ILS: 4, SAR: 4, AED: 4, MYR: 4 };
/** The words for one version: { slide, book, shift, who } */
export function said(lang, region) { const [slide, book, shift, who] = (W[tongueOf(lang)] ?? W.en).split(';').map(s => s.split('|')), p = PEOPLE[region], other = /^(?:ar|he|hi|bn|th|vi|ms|fil|ja|ko|zh)/.test(lang); return { slide, book, shift, who: p && !other ? p.split('|') : who }; }

/** One slide, as it goes to the client in the morning: 25% that is 15, shares that make 103%, a sum that is not one, a box that slipped. */
export async function slide(lang = 'en', region = 'GB') {
  const [sales, all, shops, online, partners, source] = said(lang, region).slide, pc = n => new Intl.NumberFormat(lang, { style: 'percent' }).format(n / 100), t = (text, x, y, w, h, size, more = {}) => ({ k: 'text', x, y, w, h, size, text: [text], ...more });
  const plan = [{ k: 'title', x: 70, y: 48, w: 860, h: 56, size: 38, text: [`${sales} 2026: +${pc(25)}`] }, { k: 'chart', x: 70, y: 124, w: 470, h: 236, size: 17, kind: 'bars', rows: [['', sales], ['2022', '31'], ['2023', '35'], ['2024', '38'], ['2025', '40'], ['2026', '46']] }, { k: 'chart', x: 590, y: 124, w: 340, h: 236, size: 16, kind: 'pie', rows: [['', sales], [shops, '45%'], [online, '38%'], [partners, '20%']] },
    { k: 'table', x: 70, y: 378, w: 470, h: 92, size: 17, rows: [['2026', 'Q1', 'Q2', 'Q3', 'Q4', all], [sales, '10', '11', '12', '13', '49']] }, ...[[shops, '62'], [online, '31'], [partners, '9']].map(([a, b], i) => t(`${a} **${b}**`, 590 + i * 116, i === 1 ? 398 : 394, 108, 40, 17)), t(`${source}: [●]`, 70, 508, 500, 24, 13, { dim: true })];
  return pptx(`${sales} 2026`, { list: [{ kind: 'body', plan }], tone: ['#2f9bff', '#eaf5ff'] });
}
/** Eight entries of a journal: one does not balance, one is there twice, one was made on a Sunday at three in the morning, one by somebody who let himself pass, and a number is missing. */
export async function journal(lang = 'en', region = 'GB', things = 'Rent|Phone|Power|Internet|Insurance|Cleaning|Repairs|Printing'.split('|')) {
  const s = said(lang, region), k = NOUGHTS[currencyOf(region)] ?? 1, d = Math.min(places(currencyOf(region)), k > 50 ? 0 : 2), n = v => (Math.round(v * k * (k > 1 ? 1 : 100)) / (k > 1 ? 1 : 100)).toFixed(d), [A, B, C, D] = s.who, day = (d, t) => `2026-11-${String(d).padStart(2, '0')} ${t}`;
  const E = [[1001, 2, '09:14', 0, 6100, 2400, A, C], [1002, 5, '10:40', 7, 6800, 318.4, B, C], [1003, 9, '14:05', 4, 6300, 1260, A, C, 1140], [1004, 12, '16:22', 1, 6200, 86.9, B, C], [1005, 15, '03:12', 6, 6500, 4950, D, C], [1007, 18, '10:41', 7, 6800, 318.4, B, C], [1008, 24, '15:30', 5, 6400, 540, A, A], [1009, 30, '11:08', 2, 6250, 212.75, B, C]];
  const rows = [s.book, ...E.flatMap(([no, dd, t, i, acc, sum, by, ok, other]) => [[String(no), day(dd, t), things[i], String(acc), n(sum), '', by, ok], [String(no), day(dd, t), things[i], '1200', '', n(other ?? sum), by, ok]])]; return { rows, file: await xlsx(s.book[0], rows) };
}
/** One week of a small team as somebody made it on a Friday evening. 0 early, 1 late, 2 night: one person works all seven days, one comes in on the day off, one goes home at ten and is back at six, and on Tuesday night nobody is there. */
export function week(lang = 'en', region = 'GB') {
  const s = said(lang, region), rows = ['01.12.1', '0000001', '1.02.0.', '1..0012', '2.11.1.', '.0.0.2.', '.1101.0', '..2.1.0'], off = { 3: [2], 5: [3] }, plan = Array.from({ length: 7 }, () => [[], [], []]); rows.forEach((r, p) => [...r].forEach((c, d) => { if (c !== '.') plan[d][+c].push(p); }));
  return { days: 7, from: 0, shifts: [{ id: 0, name: s.shift[0], start: 6, hours: 8, need: 2 }, { id: 1, name: s.shift[1], start: 14, hours: 8, need: 2 }, { id: 2, name: s.shift[2], start: 22, hours: 8, need: 1, night: true }], people: s.who.map((name, p) => ({ id: p, name, hours: 36, off: off[p] ?? [] })), plan };
}
/** What is wrong with a week, one mark for a place: [{ p, d, k, say }], and shifts where somebody is missing as { s, d }. */
export function flaws(g, broken) {
  const RANK = { off: 1, two: 2, rest: 3, row: 4, week: 5, skill: 6 }, at = new Map(); for (const [p, d, k] of broken) { const id = `${p}.${d}`, was = at.get(id); if (!was || RANK[k] < RANK[was.k]) at.set(id, { p, d, k, w: k === 'week' ? 2 : 3, say: {} }); }
  for (const m of at.values()) { const mine = Array.from({ length: g.days }, (_, d) => g.shifts.findIndex((s, i) => g.plan[d][i].includes(m.p))); if (m.k === 'row') { let n = 0; for (let d = m.d; d >= 0 && mine[d] >= 0; d--) n++; m.say = { n }; } else if (m.k === 'rest') { let e = m.d - 1; while (e >= 0 && mine[e] < 0) e--; const A = g.shifts[mine[e]], B = g.shifts[mine[m.d]]; m.say = { h: (m.d - e) * 24 + B.start - A.start - A.hours }; } else if (m.k === 'week') m.say = { n: mine.reduce((h, s) => h + (s < 0 ? 0 : g.shifts[s].hours), 0) }; }
  const out = [...at.values()]; g.plan.forEach((day, d) => day.forEach((l, s) => { if (!l.length && g.shifts[s].need) out.push({ s, d, k: 'open', w: 3, say: {} }); })); return out.sort((a, b) => (a.p ?? 99) - (b.p ?? 99) || a.d - b.d).map((m, id) => ({ id, ...m }));
}
