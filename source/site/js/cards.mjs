// What each card's flight delay cover says, and how to read it. No page code in here, so it can be tested alone.
// seen "guide": read in the bank's own guide to benefits. seen "report": from published card guides, not the bank's own page.
export const DESK = {
  chase: { name: "Chase Card Benefits", url: "https://chasecardbenefits.com", tell: 60, send: 100, strike: 1, crew: 0, tower: "word", who: "family" },
  capone: { name: "Card Benefit Services", url: "https://www.eclaimsline.com", tell: 30, send: 90, strike: 1, crew: 0, tower: "word", who: "kids", known: 1 },
  amex: { name: "American Express claims (AIG)", url: "https://aig.claimnotify.com", tell: 60, send: 180, strike: 0, crew: 0, tower: "no", who: "party", known: 1 },
  bilt: { name: "Sedgwick, for Bilt", url: "", tell: 60, send: 180, strike: 0, crew: 0, tower: "word", who: "" },
  back: { name: "the number on the back of your card", url: "", tell: 30, send: 90, strike: null, crew: 0, tower: "word", who: "", guess: 1 }
};
const G = "https://static.chasecdn.com/content/services/structured-document/document.en.pdf/card/benefits-center/product-benefits-guide-pdf/";
export const SRC = {
  csp: { t: "Chase Sapphire Preferred Guide to Benefits, in effect 10/01/24", u: G + "BGC11387_v2.pdf" },
  csr: { t: "Chase Sapphire Reserve Guide to Benefits, in effect 06/11/26", u: G + "508_BGC11559_SAPPHIRE_RESERVE-1.pdf" },
  csrb: { t: "Chase Sapphire Reserve for Business Guide to Benefits, in effect 06/11/26", u: G + "BGC11585.pdf" },
  uc: { t: "United Club Card Guide to Benefits, effective 06/11/2026", u: G + "BGC11581.pdf" },
  ucb: { t: "United Club Business Card Guide to Benefits, effective 06/11/2026", u: G + "BGC11584.pdf" },
  vx: { t: "Capital One Venture X Visa Infinite guide, printed 2021", u: "https://ecm.capitalone.com/WCM/card/benefits-guide/20211109-venture-x/jb34520_build-it_dm_final_eng-proof_v1.pdf" },
  amex: { t: "NerdWallet's guide to AmEx trip delay insurance", u: "https://www.nerdwallet.com/travel/learn/amex-trip-delay-insurance" },
  ts: { t: "TravelSummary's card comparison, updated December 2026", u: "https://www.travelsummary.com/credit-card-travel-benefits/" },
  fc: { t: "FlightCancellations.com, guides read 15 November 2026", u: "https://flightcancellations.com/credit-card-trip-delay-insurance/" }
};
const c = (id, bank, name, h, night, cap, per, fare, desk, tel, seen, src, x = {}) => ({ id, bank, name, h, night, cap, per, fare, desk, tel, seen, src, ...x });
export const BANKS = ["Chase", "American Express", "Capital One", "Citi", "Bank of America", "Bilt and others"];
export const CARDS = [
  c("chase-sapphire-preferred", "Chase", "Chase Sapphire Preferred", 12, 1, 500, "person", "part", "chase", "1-800-350-1362", "guide", "csp", { nick: "CSP" }),
  c("chase-sapphire-reserve", "Chase", "Chase Sapphire Reserve", 6, 1, 500, "person", "part", "chase", "1-800-350-1697", "guide", "csr", { nick: "CSR" }),
  c("chase-sapphire-reserve-business", "Chase", "Sapphire Reserve for Business", 6, 1, 500, "person", "part", "chase", "1-800-352-2173", "guide", "csrb"),
  c("united-explorer", "Chase", "United Explorer", 12, 1, 500, "person", "part", "chase", "", "report", "ts"),
  c("united-quest", "Chase", "United Quest", 12, 1, 500, "person", "part", "chase", "", "report", "ts"),
  c("united-club", "Chase", "United Club", 12, 1, 500, "person", "part", "chase", "1-800-350-2919", "guide", "uc"),
  c("united-club-business", "Chase", "United Club Business", 12, 1, 500, "person", "part", "chase", "1-800-350-2919", "guide", "ucb"),
  c("chase-aeroplan", "Chase", "Aeroplan Card", 12, 1, 500, "person", "part", "chase", "", "report", "ts"),
  c("chase-southwest", "Chase", "Southwest cards", 0, 0, 0, "", "", "", "", "report", "ts"),
  c("amex-platinum", "American Express", "Amex Platinum", 6, 0, 500, "trip", "round", "amex", "1-844-933-0648", "report", "amex", { nick: "白金卡" }),
  c("amex-gold", "American Express", "Amex Gold", 12, 0, 300, "trip", "round", "amex", "1-844-933-0648", "report", "amex", { nick: "金卡" }),
  c("amex-green", "American Express", "Amex Green", 12, 0, 300, "trip", "round", "amex", "1-844-933-0648", "report", "amex"),
  c("amex-business-platinum", "American Express", "Amex Business Platinum", 6, 0, 500, "trip", "round", "amex", "1-844-933-0648", "report", "amex"),
  c("amex-business-gold", "American Express", "Amex Business Gold", 12, 0, 300, "trip", "round", "amex", "1-844-933-0648", "report", "amex"),
  c("delta-reserve", "American Express", "Delta SkyMiles Reserve", 6, 0, 500, "trip", "round", "amex", "1-844-933-0648", "report", "ts"),
  c("delta-platinum", "American Express", "Delta SkyMiles Platinum", 12, 0, 300, "trip", "round", "amex", "1-844-933-0648", "report", "ts"),
  c("hilton-aspire", "American Express", "Hilton Honors Aspire", 6, 0, 500, "trip", "round", "amex", "1-844-933-0648", "report", "ts"),
  c("marriott-brilliant", "American Express", "Marriott Bonvoy Brilliant", 6, 0, 500, "trip", "round", "amex", "1-844-933-0648", "report", "ts"),
  c("capital-one-venture-x", "Capital One", "Capital One Venture X", 6, 1, 500, "ticket", "part", "capone", "1-800-825-4062", "guide", "vx", { nick: "C1VX" }),
  c("capital-one-venture", "Capital One", "Capital One Venture", 0, 0, 0, "", "", "", "", "report", "ts"),
  c("citi-strata-premier", "Citi", "Citi Strata Premier", 6, 0, 500, "trip", "round", "back", "", "report", "ts"),
  c("citi-strata-elite", "Citi", "Citi Strata Elite", 6, 0, 500, "trip", "round", "back", "", "report", "ts"),
  c("citi-aadvantage-executive", "Citi", "Citi AAdvantage Executive", 6, 0, 500, "person", "part", "back", "", "report", "ts"),
  c("bofa-premium-rewards", "Bank of America", "BofA Premium Rewards", 12, 0, 500, "ticket", "", "back", "", "report", "ts"),
  c("bofa-premium-rewards-elite", "Bank of America", "BofA Premium Rewards Elite", 6, 0, 500, "ticket", "", "back", "", "report", "ts"),
  c("atmos-summit", "Bank of America", "Atmos Rewards Summit", 6, 1, 500, "trip", "part", "back", "", "report", "ts"),
  c("bilt-palladium", "Bilt and others", "Bilt Palladium", 6, 0, 300, "trip", "round", "bilt", "", "report", "fc"),
  c("us-bank-altitude-reserve", "Bilt and others", "U.S. Bank Altitude Reserve", 6, 1, 500, "ticket", "", "back", "", "report", "fc"),
  c("wells-fargo-autograph-journey", "Bilt and others", "Wells Fargo Autograph Journey", 0, 0, 0, "", "", "", "", "report", "ts")
];
export const card = id => CARDS.find(x => x.id === id);
export const desk = k => DESK[k?.desk];
export const WAITS = ["night", "h12", "h6", "h0"];                      // overnight, over 12 hours, 6 to 12, under 6
export const WHYS = ["weather", "broken", "strike", "tower", "crew", "unsaid"];
const HOURS = { night: 9, h12: 12.1, h6: 6.1, h0: 0 };                  // the fewest hours each answer stands for

// known: true where the guide leaves out a storm that was public before the trip began (Amex and Capital One do, Chase doesn't).
// pays: go get a room. known: it turns on when they left home. word: it turns on what the airline writes. soon: not long enough yet. airline: not on the card's list, the airline's fault. unlisted: not on the list, not the airline's fault. none: no such cover.
export function verdict({ card: id, wait, why }) {
  const k = card(id); if (!k) return null;
  if (!k.h) return "none";
  const d = desk(k), late = (wait === "night" && k.night) || HOURS[wait] > k.h;
  if (why === "crew") return "airline";
  if (why === "strike" && d.strike === 0) return "unlisted";
  if (why === "tower" && d.tower === "no") return "unlisted";
  if (!late) return "soon";
  if (why === "tower" || why === "unsaid" || (why === "strike" && d.strike === null)) return "word";
  return why === "weather" && d.known ? "known" : "pays";
}
// The most the card can pay for this many people.
export const most = (k, n) => k.h ? (k.per === "trip" ? k.cap : k.cap * Math.max(1, n | 0)) : 0;
export const addDays = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
export const deadlines = (k, iso) => { const d = desk(k); return d ? { tell: addDays(iso, d.tell), send: addDays(iso, d.send), guess: !!d.guess } : null; };
// What to ask for: costs, less what the airline already covered, never more than the card allows.
export function ask(k, people, costs, airline = 0) {
  const cents = x => Math.round((+x || 0) * 100), sum = costs.reduce((a, r) => a + cents(r.amount ?? r), 0), left = Math.max(0, sum - cents(airline)), cap = most(k, people) * 100;
  return { spent: sum / 100, left: left / 100, cap: cap / 100, ask: Math.min(left, cap) / 100, over: Math.max(0, left - cap) / 100 };
}
