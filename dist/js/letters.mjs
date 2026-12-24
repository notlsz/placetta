// The three letters for a cash claim, and the PDFs, made on the traveler's own device. Every rule and ruling named here is on the pages listed in owed.mjs or in the European Commission's summary of rulings.
import { owed, LAW, LATE, EU } from "./owed.mjs"; import { airline } from "./airlines.mjs"; import { clean, span } from "./packet.mjs"; import * as wx from "./weather.mjs";
const long = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }); };
const SIGN = { EUR: "€", GBP: "£", CAD: "CA$", USD: "$" };
export const cash = (n, cur) => (SIGN[cur] || "") + (+n || 0).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
// Who takes the complaint. The Commission's list, read December 23, 2026.
const FR = "Direction générale de l'aviation civile (DGAC)";
export const BODY = { AT: "Agency for Passenger Rights (apf)", BE: "Federal Public Service Mobility and Transport", BG: "Civil Aviation Administration", HR: "Croatian Civil Aviation Agency (CCAA)", CY: "Department of Civil Aviation", CZ: "Civil Aviation Authority", DK: "Danish Civil Aviation and Railway Authority (Trafikstyrelsen)", EE: "Consumer Protection and Technical Regulatory Authority (TTJA)", FI: "Consumer Disputes Board", FR, RE: FR, GP: FR, MQ: FR, GF: FR, YT: FR, MF: FR, DE: "Luftfahrt-Bundesamt (LBA)", GR: "Hellenic Civil Aviation Authority (HCAA)", HU: "Government Office of the Capital City Budapest, Consumer Protection Department", IE: "Irish Aviation Authority (IAA)", IT: "ENAC", LV: "Consumer Rights Protection Centre (PTAC)", LT: "Lithuanian Transport Safety Administration (LTSA)", LU: "Direction de la Protection des consommateurs", MT: "Malta Competition and Consumer Affairs Authority (MCCAA)", NL: "Inspectie Leefomgeving en Transport (ILT)", PL: "Passengers' Rights Ombudsman", PT: "Autoridade Nacional da Aviação Civil (ANAC)", RO: "National Authority for Consumer Protection (ANPC)", SK: "Slovak Trade Inspection (SOI)", SI: "Civil Aviation Agency", ES: "Agencia Estatal de Seguridad Aérea (AESA)", SE: "Swedish Consumer Agency (Konsumentverket)", IS: "Icelandic Transport Authority (Samgöngustofa)", NO: "Transportklagenemnda, the dispute board for transport", CH: "Federal Office of Civil Aviation (FOCA)", GB: "Civil Aviation Authority (CAA)", CA: "Canadian Transportation Agency (CTA)" };
const NUM = { 2: "two", 3: "three", 4: "four", 6: "six", 9: "nine" };
// "4:35", "4h35", "4 h 35 min" or "4.5" -> minutes
export const minutes = t => { const s = String(t || "").trim(); if (!s) return null; let m = s.match(/^(\d{1,3})\s*(?::|h|hours?|小时)\s*(\d{1,2})?/i); if (m) return +m[1] * 60 + Math.min(59, +(m[2] || 0)); m = s.match(/^(\d{1,3})(?:[.,](\d+))?$/); return m ? Math.round(parseFloat(m[1] + "." + (m[2] || 0)) * 60) : null; };
export const band = (min, what) => { const h = min / 60, late = what === "late" || what === "missed"; return h >= 9 ? "h9" : h >= 6 ? "h6" : h >= 4 ? "h4" : h >= 3 ? "h3" : late ? "u3" : h >= 2 ? "h2" : "h0"; };

export function facts(f, ports) {
  const a = ports[f.from], b = ports[f.to], air = airline(f.air) || null, ex = minutes(f.exact), late = ex !== null && f.late !== "none" ? band(ex, f.what) : f.late;
  const people = [clean(f.who), ...String(f.others || "").split(/[,，;]/).map(clean)].filter(Boolean), n = Math.max(1, people.length), r = a && b && f.what && late && f.why ? owed({ from: a, to: b, air, what: f.what, notice: f.notice, late, why: f.why }) : null;
  const costs = (f.costs || []).filter(c => +c.amount > 0), spent = costs.reduce((s, c) => s + +c.amount, 0), law = r?.law || "", where = law === "CA" ? "CA" : law === "UK" ? "GB" : a && (EU.has(a.country) ? a.country : b?.country);
  const name = clean(f.airname) || air?.name || "the airline", flight = clean(f.flight).toUpperCase();
  return { f, a, b, air, name, flight, people, n, r, law, L: LAW[law], late, ex, costs, spent, cost: spent ? (SIGN[f.ccy] || "") + spent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "", body: BODY[where] || "", each: r ? cash(r.amt, r.cur) : "", total: r ? cash(r.amt * n, r.cur) : "", I: n > 1 ? "We" : "I", me: n > 1 ? "us" : "me", my: n > 1 ? "our" : "my", am: n > 1 ? "were" : "was", date: f.date ? long(f.date.slice(0, 10)) : "" };
}
const howlate = x => x.ex !== null ? span(x.ex * 6e4) + " late" : x.late === "h2" || x.late === "h3" || x.late === "h4" || x.late === "h6" || x.late === "h9" ? `more than ${NUM[LATE[x.late]]} hours late` : "less than two hours late";
const REG = x => x.law === "UK" ? "Regulation (EC) No 261/2004 as it applies in UK law (UK261)" : "Regulation (EC) No 261/2004";
// What the airline blamed, and the answer to it.
export function answer(x, sky = [], again = false) {
  const { f, law } = x, uk = law === "UK", p = again ? "You blamed" : "You gave", as = again ? "" : " as the reason";
  if (f.what === "bumped") return law === "CA" ? "" : "Refusing a passenger a seat has no defense of extraordinary circumstances (Finnair, C-22/11).";
  if (law === "CA") return f.why === "crew" ? `${p} crew, computers or a late aircraft${as}. Those are within your control.` : f.why === "broken" ? `${p} a technical fault${as}. If you say it was a safety matter, please show that it was found outside scheduled maintenance and give me the record.` : `You have not told ${x.me} why. If you say the cause was outside your control, please give me the evidence.`;
  const prove = "Article 5(3) puts the burden of proof on you.", fine = sky.filter(w => w.on && w.s && !w.s.helps);
  if (f.why === "broken") return `${p} a technical fault${as}. A fault like that is part of running an airline, not an extraordinary circumstance: Wallentin-Hermann (C-549/07) and van der Lans (C-257/14)${uk ? ", and in the Court of Appeal, Jet2.com v Huzar [2014] EWCA Civ 791" : ""}.`;
  if (f.why === "crew") return `${p} crew, computers or a late aircraft${as}. Those are part of running an airline. ${uk ? "The Supreme Court has said so even for a pilot who fell ill: Lipton v BA Cityflyer [2024] UKSC 24." : "The Court of Justice has said so even for a pilot's sudden death: TAP Portugal (C-156/22 to C-158/22)."}`;
  if (f.why === "own") return `${p} a strike by your own staff${as}. The Court of Justice does not treat that as extraordinary: ${uk ? "Krüsemann v TUIfly (C-195/17)." : "Krüsemann (C-195/17) and Airhelp v SAS (C-28/20)."}`;
  if (f.why === "weather") return `${p} the weather${as}. ${fine.length ? `The official readings at the airport${fine.length > 1 ? "s" : ""}, attached, say otherwise. ${fine.map(w => `${w.city} (${w.code}): ${w.s.text}`).join(" ")} ` : ""}Please send the evidence that weather stopped this flight, and what you did to avoid the delay. ${prove}`;
  if (f.why === "tower") return `${p} air traffic control or the airport${as}. Please send the restriction that applied to this flight, and what you did to avoid the delay. ${prove}`;
  return `You have not told ${x.me} why. ${prove}`;
}
const kinds = c => { const u = [...new Set(c.map(x => ({ hotel: "a hotel", food: "meals", ride: "transport", other: "other necessities" })[x.what] || "necessities"))]; return u.length < 2 ? u[0] || "necessities" : u.slice(0, -1).join(", ") + " and " + u.at(-1); };
const route = x => `flight ${x.flight} from ${x.a?.city || ""} (${x.f.from}) to ${x.b?.city || ""} (${x.f.to}) on ${x.date}`;
function happened(x) {
  const { f, I, am, late } = x, none = late === "none", there = x.b?.city || "";
  const got = none ? ` ${I} did not travel.` : ` ${I} reached ${there} ${howlate(x)}${f.what === "cancelled" ? " on the flight you offered instead" : ""}.`;
  if (f.what === "cancelled") return `${I} ${am} booked on ${route(x)}. You cancelled it${f.notice === "d7" ? " and told " + x.me + " less than 14 days before" : f.notice === "d0" ? " and told " + x.me + " less than seven days before" : ""}.${got}`;
  if (f.what === "bumped") return `${I} ${am} booked on ${route(x)} and ready to board. You refused ${x.me} a seat, and ${x.n > 1 ? "we" : "I"} did not volunteer to give it up.${got}`;
  if (f.what === "missed") return `${I} ${am} booked to ${there} on one ticket, on ${route(x)}. A delay on that booking made ${x.me} miss the connection.${got}`;
  return `${I} ${am} booked on ${route(x)}.${got}`;
}
function rule(x) {
  const { f, r, law } = x, d = `${Math.round(r.dist).toLocaleString("en-US")} km`, tot = x.n > 1 ? ` For ${x.n} passengers that is ${x.total}.` : "", half = r.half ? ` The amount is half of ${cash(r.full, r.cur)}, because ${f.what === "late" || f.what === "missed" ? "the delay was under four hours" : "the replacement flight arrived within the time the Article allows"}.` : "";
  if (law === "CA") return f.what === "bumped" ? `Section 20 of the Air Passenger Protection Regulations (SOR/2019-150) sets the compensation at ${x.each} for each passenger.${tot}` : `Section 19 of the Air Passenger Protection Regulations (SOR/2019-150) sets the compensation at ${x.each} for each passenger${x.late === "none" ? " whose ticket is refunded" : " for a delay of this length"}.${tot}`;
  if (f.what === "bumped") return `Article 4(3) of ${REG(x)} gives immediate compensation to passengers refused boarding against their will. For ${d}, Article 7 sets it at ${x.each} for each passenger.${half}${tot}`;
  if (f.what === "cancelled") return `Article 5(1)(c) of ${REG(x)} gives compensation when a flight is cancelled at less than two weeks' notice. For ${d}, Article 7 sets it at ${x.each} for each passenger.${half}${tot}`;
  return `${REG(x)} gives compensation to passengers who arrive three hours late or more: Sturgeon (C-402/07 and C-432/07)${f.what === "missed" ? ", and Folkerts (C-11/11) for connections on one booking" : ""}. For ${d}, Article 7 sets it at ${x.each} for each passenger.${half}${tot}`;
}
const care = x => !x.spent ? "" : x.law === "CA" ? `While waiting, ${x.n > 1 ? "we" : "I"} spent ${x.cost} on ${kinds(x.costs)}. Section 14 makes food and a hotel your responsibility. The receipts are attached.` : `While waiting, ${x.n > 1 ? "we" : "I"} spent ${x.cost} on ${kinds(x.costs)}. Article 9 makes meals and a hotel your responsibility whatever the cause: McDonagh v Ryanair (C-12/11). The receipts are attached.`;
const fare = x => x.late !== "none" ? "" : x.law === "CA" ? "Please also refund the unused fare." : "Please also refund the unused fare within seven days, under Article 8(1)(a).";
const owe = x => x.total + (x.spent ? ` and the ${x.cost} ${x.n > 1 ? "we" : "I"} spent` : "");
export function claim(x, sky = []) {
  if (!x.r?.amt) return [];
  return [happened(x), rule(x), answer(x, sky), care(x), fare(x), `Please pay ${owe(x)} within ${x.L.wait} days. ${clean(x.f.email) ? `Write to me at ${clean(x.f.email)} and I will send the bank details.` : "Write to me and I will send the bank details."}${x.law === "CA" ? " I want money, not vouchers." : " Article 7(3) means money, not vouchers, unless I agree in writing."}`, `If you refuse, please give the exact cause in writing${x.f.what === "bumped" ? "" : ", with the evidence"}. I will then take this to the ${x.body}${x.law === "CA" ? "" : " or to court"}.`].filter(Boolean);
}
export function reply(x, sky = []) {
  if (!x.r?.amt) return []; const eu = x.law !== "CA";
  return [`You have refused my claim, or not answered it: ${owe(x)} for ${route(x)}. I don't accept that.`, answer(x, sky, true), x.f.what === "bumped" ? "" : eu ? "A general statement is not evidence. Please send the records for this flight: the technical log, the crew report, or the air traffic control message." : "Section 19 asks you to pay or explain within 30 days. A general statement is not an explanation. Please send the records for this flight.",
    x.f.what === "bumped" || !eu ? "" : "Even a real extraordinary circumstance is not enough by itself. You must also show that you took every reasonable measure, such as time in reserve (Eglitis and Ratnieks, C-294/10) or seats on another airline's earlier flight (TAP, C-74/19).", eu ? "Meals, refreshments and a hotel are owed whatever the cause: McDonagh v Ryanair (C-12/11)." : "", `Please pay ${owe(x)} within 14 days of this letter. After that I will take it to the ${x.body}${eu ? " or to court" : ""}.`].filter(Boolean);
}
export function complaint(x, sky = []) {
  if (!x.r?.amt) return []; const third = t => t.replace(/\bYou gave\b/g, "It gave").replace(/\bYou blamed\b/g, "It blamed").replace(/\bYou have not told\b/g, "It has not told").replace(/\bYou cancelled\b/g, `${x.name} cancelled`).replace(/\bYou refused\b/g, `${x.name} refused`).replace(/you offered/g, "it offered").replace(/your own staff/g, "its own staff").replace(/within your control/g, "within its control").replace(/puts the burden of proof on you/g, "puts the burden of proof on the airline").replace(/what you did/g, "what it did").replace(/If you say/g, "If it says").replace(/please show that it was found outside scheduled maintenance and give me the record/, "it should show that it was found outside scheduled maintenance").replace(/, please give me the evidence/, ", it should give the evidence").replace(/Please send/g, "It should send");
  return [`I am complaining about ${x.name}.`, third(happened(x)), rule(x), third(answer(x, sky)), `I wrote to ${x.name} on ____________ and again on ____________. It has ${x.f.what === "bumped" ? "not paid" : "not paid, or refused without evidence"}. My letters and its answers are attached.`, `Please look into this and ask ${x.name} to pay ${owe(x)}.`].filter(Boolean);
}
export const KIND = { claim: ["Compensation claim", claim], reply: ["Reply to your refusal", reply], complaint: ["Passenger complaint", complaint] };

export async function build(kind, f, ports, sky, files, lib, fonts, today) {
  const { PDFDocument, rgb } = lib.pdf, doc = await PDFDocument.create(); doc.registerFontkit(lib.fontkit);
  const R = await doc.embedFont(fonts.r, { subset: true }), B = await doc.embedFont(fonts.b, { subset: true }), x = facts(f, ports), W = 612, H = 792, M = 64, ink = rgb(0, 0, 0), soft = rgb(.34, .36, .38), [title, text] = KIND[kind];
  let p, y; const page = () => { p = doc.addPage([W, H]); y = H - M; };
  const wrap = (t, font, s, w) => { const out = []; let l = ""; for (const q of clean(t).split(" ")) { const n = l ? l + " " + q : q; if (font.widthOfTextAtSize(n, s) > w && l) { out.push(l); l = q; } else l = n; } out.push(l); return out; };
  const put = (t, o = {}) => { const s = o.s || 11, font = o.b ? B : R, w = o.w || W - 2 * M, lh = o.lh || s * 1.46; for (const l of wrap(t, font, s, w)) { if (y - lh < M + 10) page(); y -= lh; p.drawText(l, { x: o.x || M, y, size: s, font, color: o.c || ink }); } };
  const cell = (t, X, s, font, w, right) => { let u = clean(t); while (u && font.widthOfTextAtSize(u, s) > w) u = u.slice(0, -1); if (u !== clean(t) && u.length > 3) u = u.slice(0, -1).trimEnd() + "…"; p.drawText(u, { x: right ? X + w - font.widthOfTextAtSize(u, s) : X, y, size: s, font, color: ink }); };
  page(); const who = x.people[0] || "Passenger", on = kind === "complaint" ? [] : sky.filter(w => w.on && w.rows?.length && !w.s.helps);
  put(who, { b: 1, s: 12.5 }); if (clean(f.email)) put(clean(f.email), { c: soft }); y -= 14; put(long(today)); put(kind === "complaint" ? x.body : `${x.name}, customer relations`); y -= 20;
  put(title, { b: 1, s: 25, lh: 29 }); y -= 12;
  const rows = [["Flight", `${x.name} ${x.flight}, ${x.date}`], ["Route", `${x.a?.city || ""} (${f.from}) to ${x.b?.city || ""} (${f.to})`], ["Booking", clean(f.ref).toUpperCase()], [x.n > 1 ? "Passengers" : "Passenger", x.people.join(", ")], ["Claim", `${x.total}${x.n > 1 ? `, ${x.each} each` : ""}${x.spent ? `, plus ${x.cost} in costs` : ""}`]].filter(r => r[1]);
  for (const [a, b] of rows) { const top = y; put(b, { x: M + 100, w: W - 2 * M - 100, b: a === "Claim" }); const end = y; y = top; put(a, { c: soft, w: 96 }); y = Math.min(end, y) - 2; }
  y -= 14; for (const t of text(x, sky)) { put(t); y -= 8; }
  y -= 4; if (y < M + 90) page(); put("Yours sincerely,"); y -= 38; p.drawLine({ start: { x: M, y }, end: { x: M + 230, y }, thickness: .8 }); y -= 2; put(who, { s: 10, c: soft });
  if (x.n > 1) { y -= 8; put(`I write for everyone named above, with their agreement.`, { s: 10, c: soft }); }
  if (kind === "claim" && x.costs.length) {
    page(); put("What the wait cost", { b: 1, s: 18, lh: 24 }); y -= 28; const C = [[M, 100], [M + 110, 90], [M + 206, 186], [M + 400, 84]]; ["Date", "For", "Where", "Paid"].forEach((h, i) => cell(h, C[i][0], 10, B, C[i][1], i === 3)); y -= 7; p.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1 }); y -= 17;
    for (const c of x.costs) { if (y < M + 40) page(); [c.date ? long(c.date) : "", { hotel: "Hotel", food: "Meals", ride: "Transport" }[c.what] || "Other", c.where, (SIGN[f.ccy] || "") + (+c.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })].forEach((t, i) => cell(t, C[i][0], 10.5, R, C[i][1], i === 3)); y -= 18; }
    y += 7; p.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1 }); y -= 18; cell("Total", M + 206, 12, B, 180); cell(x.cost, C[3][0] - 20, 12, B, C[3][1] + 20, 1); y -= 20;
  }
  for (const w of on) {
    page(); put(`Weather record: ${w.city} (${w.code})`, { b: 1, s: 18, lh: 24 }); y -= 4; put(`${wx.clock(w.from, w.tz)} to ${wx.clock(w.to, w.tz)}, local time at the airport`, { c: soft }); y -= 10; put(w.s.text, { b: 1, s: 12.5, lh: 18 }); y -= 26;
    const V = [[M, 92], [M + 100, 160], [M + 268, 62], [M + 336, 62], [M + 404, 80]]; ["Local time", "Weather", "Visibility", "Cloud base", "Wind"].forEach((h, i) => cell(h, V[i][0], 9.5, B, V[i][1])); y -= 6; p.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1 }); y -= 14;
    const show = wx.choose(w.rows, 26); for (const r of show) { [wx.clock(r.at, w.tz), ...wx.line(r)].forEach((t, i) => cell(t, V[i][0], 9, R, V[i][1])); y -= 13.5; }
    y -= 8; if (w.rows.length > show.length) put(`${show.length} of ${w.rows.length} reports shown.`, { s: 8.5, c: soft }); put(`Source: airport weather observations (METAR), station ${w.station}, from the archive of Iowa State University's Iowa Environmental Mesonet. mesonet.agron.iastate.edu`, { s: 8.5, c: soft });
  }
  if (kind === "claim") for (const [t, ids] of [["Booking or boarding pass", f.docs?.pass || []], ["What the airline told me", f.docs?.told || []], ...x.costs.map(c => [`Receipt${c.where ? ", " + clean(c.where) : ""}`, c.files || []])]) for (const id of ids) {
    const F = await files(id); if (!F) continue;
    if (F.type === "application/pdf") { const src = await PDFDocument.load(F.bytes, { ignoreEncryption: true }), em = await doc.embedPdf(src, Array.from({ length: Math.min(src.getPageCount(), 12) }, (_, j) => j)); for (const g of em) { page(); put(t, { b: 1, s: 12 }); y -= 12; const bw = W - 2 * M, bh = y - M - 10, s = Math.min(bw / g.width, bh / g.height, 1); p.drawPage(g, { x: M + (bw - g.width * s) / 2, y: y - g.height * s, xScale: s, yScale: s }); } }
    else { const im = F.type === "image/png" ? await doc.embedPng(F.bytes) : await doc.embedJpg(F.bytes); page(); put(t, { b: 1, s: 12 }); y -= 12; const bw = W - 2 * M, bh = y - M - 10, s = Math.min(bw / im.width, bh / im.height, 1.5); p.drawImage(im, { x: M + (bw - im.width * s) / 2, y: y - im.height * s, width: im.width * s, height: im.height * s }); }
  }
  const all = doc.getPages(); if (all.length > 1) all.forEach((q, i) => { const t = `Page ${i + 1} of ${all.length}`; q.drawText(clean(`${who}, ${x.flight}, ${x.date}`), { x: M, y: 34, size: 8.5, font: R, color: soft }); q.drawText(t, { x: W - M - R.widthOfTextAtSize(t, 8.5), y: 34, size: 8.5, font: R, color: soft }); });
  doc.setTitle(`${title}, ${x.flight}, ${who}`); doc.setAuthor(who); doc.setCreator("Who Pays Tonight"); doc.setProducer("Who Pays Tonight");
  return { bytes: await doc.save(), pages: all.length, x };
}
