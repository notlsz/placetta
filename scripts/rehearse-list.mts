// The rehearsal fleet's list (worker/filer/src/rehearse.ts): one line per filing in the library and per online visa portal,
// each with the agency's own page to start from, the hosts its form may be on, and the country whose made-up business fills
// it. Nothing here is a real person, company, number or address; every phone is in a range kept for fiction or unassigned
// where the country has one, and nothing typed ever leaves the browser.
//   npm run rehearse:list -- out.json
import { writeFileSync } from "node:fs";
import { FORMS } from "../src/forms/registry";
import { DEST } from "../supabase/functions/file/destinations";

type P = [legal: string, form: string, trade: string, address: string, phone: string, country: string, taxLabel: string, tax: string, owner: string, revenue: string];
/** A made-up tea house in each country the library files in, its address and phone written as that country writes them. */
export const PEOPLE: Record<string, P> = {
  US: ["Lotus Tea House LLC", "Limited liability company", "Lotus Tea", "845 Clay St, Unit 2, San Francisco, CA 94108", "(415) 555-0134", "United States", "EIN", "12-3456789", "Jordan Rivera", "$250,000"],
  GB: ["Lotus Tea House Limited", "Private limited company", "Lotus Tea", "24 Marlow Street, Leeds, LS1 4DT", "0113 496 0134", "United Kingdom", "Company number", "09876543", "Jordan Rivera", "£250,000"],
  IE: ["Lotus Tea House Limited", "Private limited company", "Lotus Tea", "12 Dame Street, Dublin 2, D02 XY45", "+353 1 555 0134", "Ireland", "Company number", "612345", "Jordan Rivera", "€250,000"],
  IT: ["Casa del Tè Loto S.r.l.", "Società a responsabilità limitata", "Casa Loto", "Via Garibaldi 24, 20121 Milano MI, Italia", "+39 02 5550 0134", "Italy", "Partita IVA", "12345678903", "Giulia Conti", "€250.000"],
  GR: ["Lotus Tea House IKE", "Private capital company", "Lotus Tea", "Ερμού 24, 105 63 Αθήνα, Ελλάδα", "+30 210 555 0134", "Greece", "ΑΦΜ", "123456783", "Eleni Pappas", "€250.000"],
  FR: ["Maison du Thé Lotus SARL", "Société à responsabilité limitée", "Maison Lotus", "24 rue de Rivoli, 75004 Paris, France", "+33 1 55 50 01 34", "France", "SIREN", "732 829 320", "Camille Laurent", "250 000 €"],
  DE: ["Lotus Teehaus GmbH", "Gesellschaft mit beschränkter Haftung", "Lotus Teehaus", "Torstraße 24, 10119 Berlin, Deutschland", "+49 30 5550134", "Germany", "Handelsregisternummer", "HRB 123456", "Lena Fischer", "250.000 €"],
  ES: ["Casa de Té Loto S.L.", "Sociedad limitada", "Casa Loto", "Calle Mayor 24, 28013 Madrid, España", "+34 915 550 134", "Spain", "NIF", "B12345674", "Lucía Romero", "250.000 €"],
  PT: ["Casa de Chá Lótus Lda.", "Sociedade por quotas", "Casa Lótus", "Rua Augusta 24, 1100-053 Lisboa, Portugal", "+351 215 550 134", "Portugal", "NIF", "501234560", "Inês Carvalho", "250.000 €"],
  NL: ["Lotus Theehuis B.V.", "Besloten vennootschap", "Lotus Theehuis", "Damrak 24, 1012 LG Amsterdam, Nederland", "+31 20 555 0134", "Netherlands", "KVK-nummer", "12345678", "Sanne de Vries", "€ 250.000"],
  BE: ["Lotus Tea House SRL", "Société à responsabilité limitée", "Lotus Tea", "Rue Neuve 24, 1000 Bruxelles, Belgique", "+32 2 555 01 34", "Belgium", "Numéro d'entreprise", "0123.456.749", "Camille Laurent", "250.000 €"],
  AT: ["Lotus Teehaus GmbH", "Gesellschaft mit beschränkter Haftung", "Lotus Teehaus", "Mariahilfer Straße 24, 1070 Wien, Österreich", "+43 1 5550134", "Austria", "Firmenbuchnummer", "FN 123456 a", "Lena Fischer", "250.000 €"],
  CH: ["Lotus Teehaus GmbH", "Gesellschaft mit beschränkter Haftung", "Lotus Teehaus", "Bahnhofstrasse 24, 8001 Zürich, Schweiz", "+41 44 555 01 34", "Switzerland", "UID", "CHE-123.456.788", "Lena Fischer", "CHF 250'000"],
  SE: ["Lotus Tehus AB", "Aktiebolag", "Lotus Tehus", "Drottninggatan 24, 111 51 Stockholm, Sverige", "+46 8 555 013 40", "Sweden", "Organisationsnummer", "556123-4567", "Elsa Lindberg", "250 000 kr"],
  NO: ["Lotus Tehus AS", "Aksjeselskap", "Lotus Tehus", "Karl Johans gate 24, 0159 Oslo, Norge", "+47 22 55 01 34", "Norway", "Organisasjonsnummer", "912 345 678", "Ingrid Berg", "250 000 kr"],
  DK: ["Lotus Tehus ApS", "Anpartsselskab", "Lotus Tehus", "Strøget 24, 1160 København K, Danmark", "+45 33 55 01 34", "Denmark", "CVR-nummer", "12345674", "Freja Holm", "250.000 kr"],
  FI: ["Lotus Teehuone Oy", "Osakeyhtiö", "Lotus Teehuone", "Aleksanterinkatu 24, 00100 Helsinki, Suomi", "+358 9 555 0134", "Finland", "Y-tunnus", "1234567-1", "Aino Virtanen", "250 000 €"],
  PL: ["Herbaciarnia Lotos sp. z o.o.", "Spółka z ograniczoną odpowiedzialnością", "Lotos", "ul. Nowy Świat 24, 00-373 Warszawa, Polska", "+48 22 555 01 34", "Poland", "NIP", "1234563218", "Zofia Nowak", "250 000 zł"],
  CZ: ["Lotosová čajovna s.r.o.", "Společnost s ručením omezeným", "Lotosová čajovna", "Národní 24, 110 00 Praha 1, Česko", "+420 225 550 134", "Czechia", "IČO", "12345679", "Tereza Nováková", "250 000 Kč"],
  RO: ["Ceainăria Lotus S.R.L.", "Societate cu răspundere limitată", "Ceainăria Lotus", "Calea Victoriei 24, 010065 București, România", "+40 21 555 0134", "Romania", "CUI", "RO12345678", "Ioana Popescu", "250.000 lei"],
  TR: ["Lotus Çay Evi Ltd. Şti.", "Limited şirket", "Lotus Çay Evi", "İstiklal Caddesi 24, 34430 Beyoğlu/İstanbul, Türkiye", "+90 212 555 01 34", "Turkey", "Vergi numarası", "1234567890", "Elif Yılmaz", "250.000 TL"],
  CA: ["Lotus Tea House Inc.", "Corporation", "Lotus Tea", "24 Queen St W, Toronto, ON M5H 3X4, Canada", "(416) 555-0134", "Canada", "Business number", "123456782", "Jordan Rivera", "$250,000"],
  MX: ["Casa de Té Loto S. de R.L. de C.V.", "Sociedad de responsabilidad limitada", "Casa Loto", "Calle Madero 24, Centro, 06000 Ciudad de México, CDMX, México", "+52 55 5555 0134", "Mexico", "RFC", "CTL260205AB1", "Lucía Romero", "$250,000 MXN"],
  BR: ["Casa de Chá Lótus Ltda.", "Sociedade limitada", "Casa Lótus", "Rua Augusta 240, Consolação, 01305-000 São Paulo, SP, Brasil", "+55 11 5555 0134", "Brazil", "CNPJ", "12.345.678/0001-95", "Ana Carvalho", "R$ 250.000"],
  AR: ["Casa de Té Loto S.R.L.", "Sociedad de responsabilidad limitada", "Casa Loto", "Av. Corrientes 2400, C1046 Buenos Aires, Argentina", "+54 11 5555 0134", "Argentina", "CUIT", "30-12345678-1", "Lucía Romero", "$250.000"],
  CO: ["Casa de Té Loto S.A.S.", "Sociedad por acciones simplificada", "Casa Loto", "Carrera 7 # 24-10, Bogotá D.C., Colombia", "+57 601 555 0134", "Colombia", "NIT", "900.123.456-8", "Lucía Romero", "$250.000.000 COP"],
  CL: ["Casa de Té Loto SpA", "Sociedad por acciones", "Casa Loto", "Av. Providencia 240, Santiago, Chile", "+56 2 2555 0134", "Chile", "RUT", "76.123.456-0", "Lucía Romero", "$250.000.000 CLP"],
  PE: ["Casa de Té Loto S.A.C.", "Sociedad anónima cerrada", "Casa Loto", "Av. Larco 240, Miraflores, Lima, Perú", "+51 1 555 0134", "Peru", "RUC", "20123456786", "Lucía Romero", "S/ 250,000"],
  AU: ["Lotus Tea House Pty Ltd", "Proprietary limited company", "Lotus Tea", "24 George Street, Sydney NSW 2000, Australia", "(02) 5550 0134", "Australia", "ABN", "51 824 753 556", "Jordan Rivera", "$250,000"],
  NZ: ["Lotus Tea House Limited", "Limited company", "Lotus Tea", "24 Queen Street, Auckland 1010, New Zealand", "+64 9 555 0134", "New Zealand", "NZBN", "9429041234567", "Jordan Rivera", "$250,000"],
  JP: ["合同会社ロータス茶館", "合同会社", "ロータス茶館", "〒150-0001 東京都渋谷区神宮前2-4-10", "+81 3-5550-0134", "Japan", "法人番号", "1234567890123", "佐藤 葵", "¥25,000,000"],
  KR: ["주식회사 로터스티하우스", "주식회사", "로터스 티하우스", "서울특별시 종로구 인사동길 24, 03162", "+82 2-555-0134", "South Korea", "사업자등록번호", "123-45-67891", "김서연", "₩250,000,000"],
  TW: ["蓮花茶館有限公司", "有限公司", "蓮花茶館", "台北市大安區永康街24號, 106", "+886 2 5550 0134", "Taiwan", "統一編號", "12345675", "林雅婷", "NT$2,500,000"],
  HK: ["Lotus Tea House Limited", "Private company limited by shares", "Lotus Tea", "Flat B, 12/F, 24 Queen's Road Central, Hong Kong", "+852 5550 0134", "Hong Kong", "Business registration number", "12345678", "Chan Mei Ling", "HK$2,500,000"],
  MO: ["蓮花茶館一人有限公司", "一人有限公司", "蓮花茶館", "澳門新馬路24號", "+853 2855 0134", "Macao", "Business registration number", "12345678", "Chan Mei Ling", "MOP 2,500,000"],
  CN: ["上海荷叶茶馆有限公司", "有限责任公司", "荷叶茶馆", "上海市黄浦区南京东路240号, 200001", "+86 21 5550 0134", "China", "统一社会信用代码", "91310101MA1FPA1234", "陈美", "¥2,500,000"],
  SG: ["Lotus Tea House Pte. Ltd.", "Private company limited by shares", "Lotus Tea", "24 Temple Street, #02-10, Singapore 058568", "+65 6555 0134", "Singapore", "UEN", "202612345K", "Tan Mei Ling", "S$250,000"],
  MY: ["Lotus Tea House Sdn. Bhd.", "Private limited company", "Lotus Tea", "24 Jalan Petaling, 50000 Kuala Lumpur, Malaysia", "+60 3-5550 0134", "Malaysia", "Company number", "202601012345", "Tan Mei Ling", "RM 250,000"],
  TH: ["Lotus Tea House Co., Ltd.", "Limited company", "Lotus Tea", "24 Sukhumvit Road, Khlong Toei, Bangkok 10110, Thailand", "+66 2 555 0134", "Thailand", "Tax ID", "0105566012345", "Somchai Suksan", "฿2,500,000"],
  VN: ["Công ty TNHH Trà Quán Sen", "Công ty trách nhiệm hữu hạn", "Trà Quán Sen", "24 Lê Lợi, Quận 1, Thành phố Hồ Chí Minh, Việt Nam", "+84 28 5550 0134", "Vietnam", "Mã số thuế", "0312345678", "Nguyễn Thu Hà", "2.500.000.000 VND"],
  PH: ["Lotus Tea House Inc.", "Corporation", "Lotus Tea", "24 Ayala Avenue, Makati City, Metro Manila 1226, Philippines", "+63 2 8555 0134", "Philippines", "TIN", "123-456-789-000", "Maria Santos", "₱2,500,000"],
  ID: ["PT Rumah Teh Lotus", "Perseroan terbatas", "Rumah Teh Lotus", "Jl. M.H. Thamrin No. 24, Jakarta Pusat 10350, Indonesia", "+62 21 5550 0134", "Indonesia", "NPWP", "01.234.567.8-091.000", "Siti Rahma", "Rp2.500.000.000"],
  IN: ["Lotus Tea House Private Limited", "Private limited company", "Lotus Tea", "24 MG Road, Bengaluru, Karnataka 560001, India", "+91 80 5550 0134", "India", "PAN", "AABCL1234C", "Priya Sharma", "₹25,00,000"],
  PK: ["Lotus Tea House (Private) Limited", "Private limited company", "Lotus Tea", "24 Mall Road, Lahore 54000, Pakistan", "+92 42 3555 0134", "Pakistan", "NTN", "1234567-8", "Ayesha Khan", "PKR 2,500,000"],
  BD: ["Lotus Tea House Limited", "Private limited company", "Lotus Tea", "24 Gulshan Avenue, Dhaka 1212, Bangladesh", "+880 2 5555 0134", "Bangladesh", "TIN", "123456789012", "Nusrat Jahan", "BDT 2,500,000"],
  AE: ["Lotus Tea House LLC", "Limited liability company", "Lotus Tea", "Office 24, Al Fahidi Street, Bur Dubai, Dubai, United Arab Emirates", "+971 4 555 0134", "United Arab Emirates", "Trade licence number", "123456", "Layla Hassan", "AED 250,000"],
  SA: ["Lotus Tea House LLC", "Limited liability company", "Lotus Tea", "24 King Fahd Road, Riyadh 12211, Saudi Arabia", "+966 11 555 0134", "Saudi Arabia", "Commercial registration number", "1010123456", "Layla Hassan", "SAR 250,000"],
  IL: ["Lotus Tea House Ltd.", "Private limited company", "Lotus Tea", "24 Rothschild Boulevard, Tel Aviv 6688119, Israel", "+972 3 555 0134", "Israel", "Company number", "512345678", "Noa Levi", "₪250,000"],
  EG: ["Lotus Tea House LLC", "Limited liability company", "Lotus Tea", "24 Tahrir Street, Dokki, Giza, Egypt", "+20 2 5555 0134", "Egypt", "Tax registration number", "123-456-789", "Layla Hassan", "EGP 2,500,000"],
  NG: ["Lotus Tea House Limited", "Private limited company", "Lotus Tea", "24 Broad Street, Lagos Island, Lagos, Nigeria", "+234 1 555 0134", "Nigeria", "TIN", "12345678-0001", "Amara Okafor", "₦25,000,000"],
  ZA: ["Lotus Tea House (Pty) Ltd", "Private company", "Lotus Tea", "24 Long Street, Cape Town 8001, South Africa", "+27 21 555 0134", "South Africa", "Registration number", "2026/123456/07", "Lerato Dlamini", "R2,500,000"],
  KE: ["Lotus Tea House Limited", "Private limited company", "Lotus Tea", "24 Kenyatta Avenue, 00100 Nairobi, Kenya", "+254 20 555 0134", "Kenya", "KRA PIN", "P051234567X", "Wanjiru Kamau", "KES 2,500,000"],
};
const line = (en: string, value: string) => ({ label: { en, zh: "" }, value });
// what a business that opened with Placetta has on file: every answer the reader knows by meaning (src/forms/meaning.ts
// CONCEPTS), so a box left empty is one she couldn't read, not one the made-up owner forgot to answer
const payload = ([legal, form, trade, address, phone, country, taxLabel, tax, owner, revenue]: P) => { const us = country === "United States"; return { fields: [
  line("Legal business name", legal), line("Trade name (DBA)", trade), line("Type of entity", form), line("Owner's full name", owner), line("Owner's title", "Managing Director"), line("Owner's date of birth", "1988-07-23"),
  line("Opening date", "2026-02-05"), line("Date of formation", "2025-11-03"), line("First payroll date", "2026-02-20"), line("Fiscal year end", "2026-12-31"), line("Business phone", phone), line("Business email", "hello@lotustea.example"), line("Business address", address),
  line(taxLabel, tax), line("Number of employees", "4"), line("Expected annual revenue", revenue), line(us ? "State of formation" : "Country of formation", us ? "CA" : country), line("Website", "https://lotustea.example"), line("Business activity", "Tea house serving tea, pastries and light meals"),
  line("Number of seats", "36"), line("Square footage", "1450"), line("Hours of operation", "Daily, 10:00 AM to 9:00 PM"), line("Contact person", owner), line("Contact email", "owner@lotustea.example"), line("Owner's email", "owner@lotustea.example"),
  ...(us ? [line("Mailing address", "PO Box 2210, San Francisco, CA 94126"), line("County", "San Francisco"), line("NAICS code", "722515"), line("Contact phone", "(415) 555-0171"), line("Owner's phone", "(415) 555-0171"), line("Owner's address", "1200 Lombard St, Apt 4, San Francisco, CA 94109"),
    line("Registered agent", "Harbor Agents Inc"), line("Registered agent address", "500 Capitol Mall, Suite 210, Sacramento, CA 95814"), line("Fax number", "(415) 555-0188")] : [line("Mailing address", address), line("Contact phone", phone), line("Owner's phone", phone), line("Owner's address", address)]),
  line("Will the business sell alcohol?", "No"), line("Will the business sell tobacco?", "No"),
] }; };

/** The country a filing is in: a US state's code (CO, ID, IN) is a country's too, so the two letters count only on a
 *  nation's own filing or one priced in another money; else the site's own ending says, and else it is the US. */
const TLD: Record<string, string> = { uk: "GB" };
const countryOf = (f: (typeof FORMS)[number], host: string): string => {
  const cc = f.where.split("-")[0], end = host.split(".").at(-1)!, site = TLD[end] ?? end.toUpperCase();
  if (/\.(gov|us)$/.test(host)) return "US";
  if ((f.level === "federal" || (f.currency && f.currency !== "USD")) && PEOPLE[cc]) return cc;
  return PEOPLE[site] && !["CO", "ID"].includes(site) ? site : "US";
};
export const targets = FORMS.flatMap((f) => {
  const d = DEST[f.id], url = d?.portalUrl ?? f.url;
  if (!/^https?:\/\//.test(url)) return [];
  let host = ""; try { host = new URL(url).hostname; } catch { return []; }
  const hosts = [...new Set([d?.portal, ...(d?.alsoOn ?? [])].filter((x): x is string => !!x))];
  return [{ id: f.id, url, hosts, title: `${f.title.en} ${f.form}`.slice(0, 200), country: countryOf(f, host), ...(f.pdf ? { pdf: f.pdf } : {}) }];
});

const out = process.argv[2];
if (out && !out.startsWith("-")) {
  writeFileSync(out, JSON.stringify({ made: new Date().toISOString().slice(0, 10), people: Object.fromEntries(Object.entries(PEOPLE).map(([k, p]) => [k, payload(p)])), targets }));
  const by: Record<string, number> = {}; for (const t of targets) by[t.country] = (by[t.country] ?? 0) + 1;
  console.log(`${targets.length} filings to rehearse, on ${new Set(targets.map((t) => new URL(t.url).hostname)).size} sites:`, JSON.stringify(by));
}
