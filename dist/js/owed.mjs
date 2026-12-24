// Who owes cash for a late, cancelled or overbooked flight, and how much. Pure rules, no page code. Read on December 23, 2026 from the pages in LAW.
export const EU = new Set("AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS NO CH RE GP MQ GF YT MF".split(" "));
export const LAW = {
  EU: { cur: "EUR", name: "Regulation (EC) No 261/2004", t: "European Union, air passenger rights", z: "欧盟航空旅客权利（英文）", u: "https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm", wait: 14, up: 60 },
  UK: { cur: "GBP", name: "UK261", t: "UK Civil Aviation Authority, delays", z: "英国民航局，航班延误（英文）", u: "https://www.caa.co.uk/air-passengers/travel-problems-and-rights/flight-delays-and-cancellations/delays/", wait: 14, up: 56 },
  CA: { cur: "CAD", name: "Air Passenger Protection Regulations", t: "Canada, Air Passenger Protection Regulations", z: "加拿大航空旅客保护条例（英文）", u: "https://laws-lois.justice.gc.ca/eng/regulations/SOR-2019-150/page-3.html", wait: 30, up: 30 },
  US: { cur: "USD", name: "14 CFR Part 250", t: "US Department of Transportation, bumping", z: "美国交通部，超售规定（英文）", u: "https://www.transportation.gov/individuals/aviation-consumer-protection/bumping-oversales", wait: 30, up: 30 },
  USD: { cur: "USD", name: "Airline Cancellation and Delay Dashboard", t: "US Department of Transportation, what airlines promise", z: "美国交通部，各航空公司的承诺（英文）", u: "https://www.transportation.gov/airconsumer/airline-cancellation-delay-dashboard" }
};
// What US airlines promise for delays of their own making, from the Department's table: 2 meals after three hours and a hotel overnight, 1 meals only.
export const PROMISE = { AA: 2, DL: 2, UA: 2, WN: 2, B6: 2, AS: 2, HA: 2, G4: 2, F9: 1 };
export const FEE = { firm: "AirHelp", cut: .35, court: .5, u: "https://airhelp.com/en/price-list/" };
export const WHATS = ["late", "missed", "cancelled", "bumped"], NOTICE = ["d0", "d7", "d14"], WHY = ["broken", "crew", "own", "weather", "tower", "unsaid"];
// How late at the last airport on the ticket, in hours: the lower end of each answer. "none" never flew.
export const LATE = { h0: 0, h2: 2, h3: 3, h4: 4, h6: 6, h9: 9, none: null };
export const lates = what => what === "late" || what === "missed" ? ["u3", "h3", "h4", "h6", "h9", "none"] : ["h0", "h2", "h3", "h4", "h6", "h9", "none"];
// Distance along the ground between two airports (Lambert's formula on the WGS 84 ellipsoid), in km.
export function km(a, b) {
  const R = Math.PI / 180, f = 1 / 298.257223563, B1 = Math.atan((1 - f) * Math.tan(a.lat * R)), B2 = Math.atan((1 - f) * Math.tan(b.lat * R)), dl = (b.lon - a.lon) * R;
  const h = Math.sin((B2 - B1) / 2) ** 2 + Math.cos(B1) * Math.cos(B2) * Math.sin(dl / 2) ** 2, s = 2 * Math.asin(Math.min(1, Math.sqrt(h))); if (s < 1e-9) return 0;
  const P = (B1 + B2) / 2, Q = (B2 - B1) / 2, X = (s - Math.sin(s)) * (Math.sin(P) * Math.cos(Q) / Math.cos(s / 2)) ** 2, Y = (s + Math.sin(s)) * (Math.cos(P) * Math.sin(Q) / Math.sin(s / 2)) ** 2;
  return 6378.137 * (s - f / 2 * (X + Y));
}
// Which rulebook covers the trip. Leaving Europe or the UK: any airline. Coming in: only a European or UK one.
export function law(from, to, air) {
  const h = air?.home || "", e = /[EB]/.test(h), k = /[KB]/.test(h);
  if (EU.has(from.country)) return "EU"; if (from.country === "GB") return "UK";
  if (EU.has(to.country)) { if (e) return "EU"; if (k) return "UK"; }
  if (to.country === "GB" && (e || k)) return "UK";
  if (from.country === "CA" || to.country === "CA") return "CA"; if (from.country === "US") return "US"; return "";
}
// Does the answer hang on the airline? Only when flying into Europe or the UK from somewhere else.
export const needsAirline = (from, to) => !EU.has(from.country) && from.country !== "GB" && (EU.has(to.country) || to.country === "GB");
// Shortest court time limit we found for each country, in years, from five published lists that don't always agree. Germany counts to the end of the year.
export const YEARS = { AT: 3, BE: 1, BG: 1, HR: 2, CY: 6, CZ: 3, DK: 3, EE: 3, FI: 3, FR: 5, DE: 3, GR: 5, HU: 2, IS: 2, IE: 6, IT: 2, LV: 1, LT: 3, LU: 10, MT: 2, NL: 2, NO: 3, PL: 1, PT: 2, RO: 3, SK: 2, SI: 2, ES: 5, SE: 3, CH: 2, GB: 5, CA: 1, RE: 5, GP: 5, MQ: 5, GF: 5, YT: 5, MF: 5 };
export function limit(from, to, L, today) {
  const c = L === "CA" ? ["CA"] : [from.country, to.country].filter(x => YEARS[x] && x !== "CA"), best = c.sort((a, b) => YEARS[b] - YEARS[a])[0]; if (!best) return null;
  const [y, m, d] = today.split("-").map(Number), n = YEARS[best]; return { country: best, years: n, since: best === "DE" ? `${y - n}-01-01` : new Date(Date.UTC(y - n, m - 1, d)).toISOString().slice(0, 10) };
}
/* s: { from, to (airports with country, lat, lon), air (airline or null), what, notice, late, why }
   -> { law, state: yes | maybe | no, note, amt (each), full, half, upto, care, refund, dist } */
export function owed(s) {
  const L = law(s.from, s.to, s.air), dist = km(s.from, s.to), R = { law: L, cur: LAW[L]?.cur || "", state: "no", note: "", amt: 0, full: 0, half: false, upto: false, care: false, refund: false, dist };
  const h = s.late === "u3" ? 0 : LATE[s.late], never = s.late === "none", w = s.what, cancel = w === "cancelled", no = n => (R.note = n, R), pay = (full, half, state) => (R.full = full, R.half = half, R.amt = half ? full / 2 : full, R.state = state, R);
  R.refund = never; if (!L) return no("nolaw");
  if (L === "US") {
    if (w !== "bumped") { R.promise = PROMISE[s.air?.code] || 0; if (never) return no(cancel ? "usfare" : "usgave"); if (!R.promise || h < 3 || s.why === "tower") return no("us"); if (s.why === "weather") { R.state = "maybe"; return R.note = "usweather", R; } if (s.why === "unsaid" || s.why === "own") { R.state = "maybe"; return R.note = "usask", R; } R.state = "costs"; return R.note = "uspromise", R; }
     const dom = s.to.country === "US", big = never || h >= (dom ? 2 : 4); R.upto = true; return pay(big ? 2150 : 1075, false, "yes"); }
  if (L === "CA") {
    if (w === "bumped") return pay(never || h >= 9 ? 2400 : h >= 6 ? 1800 : 900, false, "yes");
    if (cancel && s.notice === "d14") return no("early"); if (!never && h < 3) return no("short");
    const T = s.air?.home === "c" ? [125, 250, 500] : [400, 700, 1000]; pay(never ? T[0] : h >= 9 ? T[2] : h >= 6 ? T[1] : T[0], false, "yes");
    if (/weather|tower|own/.test(s.why)) { R.state = "no"; R.amt = 0; return no(s.why === "own" ? "caown" : "cano"); } if (s.why === "broken") { R.state = "maybe"; R.note = "safety"; } R.care = true; return R;
  }
  // Europe and the UK share one scheme
  const intra = L === "EU" && EU.has(s.from.country) && EU.has(s.to.country), band = dist <= 1500 ? 0 : intra || dist <= 3500 ? 1 : 2, full = (L === "EU" ? [250, 400, 600] : [220, 350, 520])[band];
  R.care = true;
  if (w === "bumped") return pay(full, !never && h < [2, 3, 4][band], "yes");
  if (cancel) {
    if (s.notice === "d14") return no("early"); if (!never && s.notice === "d7" && h < 4) return no("near7"); if (!never && s.notice === "d0" && h < 2) return no("near2");
    pay(full, !never && h < [2, 3, 4][band], "yes");
  } else { if (never) return no("gaveup"); if (h < 3) return no("short"); pay(full, band === 2 && h < 4, "yes"); }
  if (/weather|tower/.test(s.why)) { R.state = "maybe"; R.note = s.why; }
  return R;
}
// The flight in a link, so the next person on it starts with the answer.
export const pack = s => [s.from, s.to, s.air || "", s.what, s.notice || "", s.late, s.why].join(".");
export function unpack(t) { const v = String(t || "").split("."); if (v.length !== 7) return null; const [from, to, air, what, notice, late, why] = v; return /^[A-Z]{3}$/.test(from) && /^[A-Z]{3}$/.test(to) && /^\w{0,2}$/.test(air) && WHATS.includes(what) && (notice === "" || NOTICE.includes(notice)) && (Object.hasOwn(LATE, late) || late === "u3") && WHY.includes(why) ? { from, to, air, what, notice, late, why } : null; }
