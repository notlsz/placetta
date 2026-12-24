// Reads a Flighty export and finds every late flight that still owes its passenger cash. Pure: no page code.
import { owed, law, limit } from "./owed.mjs"; import { airline, AIRLINES } from "./airlines.mjs";
// The export names airlines by their three-letter code. Sister companies that fly under the same name count as it.
const T = `KLM KL KLC KL AFR AF HOP AF DLH LH CLH LH LHX LH SWR LX AUA OS BEL SN IBE IB VLG VY AEA UX FIN AY SAS SK SZS SK NAX DY NOZ DY NSZ DY IBK DY TAP TP ITY AZ AZA AZ AEE A3 EIN EI RYR FR RUK FR MAY FR RYS FR LDA FR LDM FR WZZ W6 WMT W6 WUK W6 EZY U2 EJU U2 EZS U2 LOT LO BAW BA CFE BA EFW BA SHT BA VIR VS EXS LS TOM BY EWG EW EWE EW CFG DE OCN 4Y TRA HV TVF HV VOE V7 ICE FI NBT N0 UBD N0 FBU BF CRL SS FWI TX EDW WK JAF TB TFL TB TUI TB BTI BT ROT RO LZB FB CTN OU CSA OK TVS QS LGL LG KMM KM AMC KM CYP CY SEH GQ OAL OA IBB NT RZO S4 NOS NO WIF WF DTR DX LOG LM ASL JU
ACA AC ROU AC JZA AC WJA WS WEN WS TSC TS POE PD PTR PD FLE F8 AKT 5T MPE 5T ANT 4N PVL PB PSC P6 AAL AA ENY AA PDT AA JIA AA DAL DL EDV DL UAL UA SWA WN JBU B6 ASA AS QXE AS HAL HA FFT F9 NKS NK AAY G4 SCX SY MXY MX VXP XP
CCA CA CES MU CSN CZ CHH HU CXA MF CSC 3U DKH HO CSZ ZH CBJ JD GCR GS CPA CX CRK HX EVA BR CAL CI SJX JX ANA NH JAL JL KAL KE AAR OZ SIA SQ TGW TR MAS MH THA TG HVN VN PAL PR GIA GA AIC AI IGO 6E ALK UL
UAE EK QTR QR ETD EY SVA SV GFA GF OMA WY KAC KU RJA RJ MEA ME ELY LY THY TK PGT PC SXS XQ MSR MS RAM AT TAR TU DAH AH ETH ET KQA KQ SAA SA LAN LA LPE LA TAM LA AVA AV CMP CM AMX AM SLI AM VOI Y4 VIV VB GLO G3 AZU AD QFA QF JST JQ VOZ VA ANZ NZ KZR KC`.split(/\s+/);
export const ICAO = new Map(); for (let i = 0; i < T.length; i += 2) ICAO.set(T[i], T[i + 1]);
// "KLM", "KL" and "Air France" all find their airline.
const NAMES = new Map(AIRLINES.map(a => [a.name.toLowerCase(), a.code])), codeOf = t => ICAO.get(t.toUpperCase()) || (/^\w{2}$/.test(t) ? t.toUpperCase() : NAMES.get(t.toLowerCase()) || "");
// The day it left: as the export writes it, or from the departure time when a spreadsheet has rewritten the date.
const dayOf = r => { const iso = t => (String(t || "").match(/^\d{4}-\d\d-\d\d/) || [""])[0], d = iso(r.Date) || iso(r["Gate Departure (Scheduled)"]) || iso(r["Take off (Scheduled)"]); if (d) return d; const m = String(r.Date || "").match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/); if (!m) return ""; const [a, b] = +m[1] > 12 ? [m[2], m[1]] : [m[1], m[2]]; return +a > 12 ? "" : `${m[3]}-${a.padStart(2, "0")}-${b.padStart(2, "0")}`; };
// Comma-separated text, with quotes, commas and line breaks inside them.
export function rows(text) {
  const s = String(text).replace(/^\uFEFF/, ""), out = []; let row = [], cell = "", q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; } else if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; row.push(cell); if (row.some(Boolean)) out.push(row); row = []; cell = ""; } else cell += c; }
  row.push(cell); if (row.some(Boolean)) out.push(row); return out;
}
// Minutes between two clock times at the same airport.
const at = t => { const m = String(t || "").match(/^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)/); return m ? Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5]) / 6e4 : null; };
export function lateBy(r) {
  // At the gate if both times are there, on the runway if not. Runway time against gate time only makes a flight look less late, never more.
  for (const [plan, real] of [["Gate Arrival (Scheduled)", "Gate Arrival (Actual)"], ["Landing (Scheduled)", "Landing (Actual)"], ["Gate Arrival (Scheduled)", "Landing (Actual)"]]) { const a = at(r[plan]), b = at(r[real]); if (a !== null && b !== null) return b - a; } return null;
}
// How late it left, for flights whose landing time is missing.
export const leftBy = r => { for (const [p, q] of [["Gate Departure (Scheduled)", "Gate Departure (Actual)"], ["Take off (Scheduled)", "Take off (Actual)"]]) { const a = at(r[p]), b = at(r[q]); if (a !== null && b !== null) return b - a; } return null; };
export const band = m => m >= 540 ? "h9" : m >= 360 ? "h6" : m >= 240 ? "h4" : m >= 180 ? "h3" : "u3";
export const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
// The last day a flight still counts, by the shortest court time limit we list for the country.
export function until(date, from, to, L, today) { const k = limit(from, to, L, today); if (!k) return ""; const y = +date.slice(0, 4) + k.years; return k.country === "DE" ? `${y}-12-31` : `${y}${date.slice(4) === "-02-29" ? "-02-28" : date.slice(4)}`; }
/* -> null when it isn't a Flighty export, or { n: flights read, lost: minutes, owed: [], cancelled: [], old: how many were late enough but too long ago, look: diverted, or left very late with no landing time, blank: how many others have no landing time, card: late ones a credit card may cover, sums: { EUR: 600 } } */
export function check(text, P, today) {
  const all = rows(text), head = (all.shift() || []).map(h => h.trim()); if (!["Date", "Airline", "Flight", "From", "To"].every(h => head.includes(h)) || !head.some(h => /^(Gate Arrival|Landing) \(Actual\)$/.test(h))) return null;
  const R = { n: 0, lost: 0, owed: [], cancelled: [], old: 0, look: [], blank: 0, card: [], sums: {} }, seen = new Set();
  for (const cells of all) {
    const r = Object.fromEntries(head.map((h, i) => [h, (cells[i] || "").trim()])), date = dayOf(r), id = [date, r.Airline, r.Flight, r.From, r.To].join(); if (!/^\d{4}-\d\d-\d\d$/.test(date) || date > today || seen.has(id)) continue; seen.add(id); R.n++;
    const gone = /^(true|1|yes)$/i.test(r.Canceled), late = gone ? null : lateBy(r); if (late > 0) R.lost += late;
    const from = P[r.From], to = P[r.To], code = codeOf(r.Airline), air = airline(code), div = !gone && r["Diverted To"], left = gone ? null : leftBy(r); if (!from || !to) continue;
    const L = law(from, to, air), leave = r["Gate Departure (Scheduled)"] || r["Take off (Scheduled)"], f = { date, when: /T\d\d:\d\d/.test(leave) ? leave.slice(0, 16) : "", from: r.From, to: r.To, air: air ? code : "", name: air?.name || "", label: `${code || r.Airline} ${r.Flight}`.trim(), ref: r.PNR || "", late };
    // Diverted, or no landing time: the file can't say how late you got in. Listed when it's likely, counted when it isn't.
    if (!gone && (div || late === null)) { if (/EU|UK|CA/.test(L)) { const u = until(date, from, to, L, today); if (!u || u >= today) { if (div || left >= 180) R.look.push(Object.assign(f, { div: div || "", late0: left })); else R.blank++; } } continue; }
    if (gone ? !/EU|UK|CA/.test(L) : !(late >= 180)) continue;
    if (/EU|UK|CA/.test(L)) {
      const s = { from, to, air, what: gone ? "cancelled" : "late", notice: gone ? "d0" : "", late: gone ? "h9" : band(late), why: "unsaid" }, o = owed(s); if (!o.amt) continue; f.last = until(date, from, to, L, today); if (f.last && f.last < today) { R.old++; continue; }
      Object.assign(f, { law: L, amt: o.amt, cur: o.cur, km: Math.round(o.dist), left: f.last ? days(today, f.last) : null }); (gone ? R.cancelled : R.owed).push(f); if (!gone) R.sums[o.cur] = (R.sums[o.cur] || 0) + o.amt;
    } else if (late >= 360 && days(date, today) <= 60) R.card.push(f);
  }
  R.owed.sort((a, b) => b.amt - a.amt || b.date.localeCompare(a.date)); R.cancelled.sort((a, b) => b.date.localeCompare(a.date)); R.look.sort((a, b) => b.date.localeCompare(a.date)); return R;
}
