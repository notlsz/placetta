// Builds the claim as one PDF, on the traveler's own device. Letter, costs, weather record, list of exhibits, then every receipt with its number.
import { ask, card, desk, deadlines, most } from "./cards.mjs";
import * as wx from "./weather.mjs";
const usd = n => "$" + (+n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const long = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }); };
const at = iso => { const [d, t] = iso.split("T"), [h, m] = t.split(":").map(Number); return `${long(d)}, ${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
export const span = ms => { const m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60), r = m % 60; return [h ? `${h} hour${h === 1 ? "" : "s"}` : "", r ? `${r} minute${r === 1 ? "" : "s"}` : ""].filter(Boolean).join(" ") || "0 minutes"; };
const REASON = { weather: "bad weather", broken: "a mechanical problem with the aircraft", strike: "a strike", tower: "air traffic control", crew: "a crew or computer problem", unsaid: "no reason yet" };
const KIND = { hotel: "Hotel", food: "Food", toiletries: "Toiletries", medicine: "Medicine", other: "Other" };
const PROOF = [["ticket", "Itinerary"], ["charge", "Card statement showing the fare"], ["letter", "Airline's written reason for the delay"]];
// Letters the PDF font has. Anything else is dropped so a pasted name can't break the file.
export const clean = s => String(s ?? "").normalize("NFC").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\u0020-\u007e\u00a0-\u017f\u2010-\u2026\u20ac]/g, "").replace(/\s+/g, " ").trim();

// Everything the claim says, worked out once, for the page, the text to paste and the PDF.
export function facts(f, ports) {
  const k = card(f.card), P = c => ports[c] || null, a = P(f.from), b = P(f.to), others = String(f.others || "").split(/[,，;]/).map(clean).filter(Boolean), people = [clean(f.who), ...others].filter(Boolean);
  const plan = f.plan && a ? wx.moment(...f.plan.split("T"), a.tz) : null, real = f.real && a ? wx.moment(...f.real.split("T"), a.tz) : null, late = plan && real ? real - plan : null;
  const night = f.plan && f.real ? f.real.slice(0, 10) > f.plan.slice(0, 10) : false, costs = (f.costs || []).filter(c => +c.amount > 0), sum = k ? ask(k, Math.max(1, people.length), costs, f.airgave) : null;
  const ok = k?.h && late !== null ? late > k.h * 36e5 || (night && !!k.night) : null, d = k?.h && f.plan ? deadlines(k, f.plan.slice(0, 10)) : null;
  // Exhibit numbers follow the order the claims desks list: itinerary, statement, airline's reason, receipts. The weather record closes the letter's case, so it has a number too.
  let n = 0; const ex = []; for (const [id, t] of PROOF) { const files = f.proof?.[id] || []; if (files.length) ex.push({ n: ++n, id, t, files }); }
  costs.forEach((c, i) => { if (c.files?.length) ex.push({ n: ++n, id: "cost" + i, t: `${KIND[c.what] || "Other"} receipt${c.where ? ", " + clean(c.where) : ""}, ${usd(c.amount)}`, files: c.files, cost: i }); });
  const E = id => { const e = ex.find(x => x.id === id); return e ? ` (Exhibit ${e.n})` : ""; };
  return { k, d, a, b, people, plan, real, late, night, costs, sum, ok, ex, E, desk: desk(k), airline: clean(f.airline), flight: clean(f.flight).toUpperCase().replace(/\s+/g, " "), newf: clean(f.newf).toUpperCase(), reason: REASON[f.why] || REASON.unsaid, f };
}
export function story(x, weather = []) {
  const { f, k, a, b } = x, name = `${x.airline ? x.airline + " " : ""}flight ${x.flight}`.trim(), P = [];
  P.push(`I paid for this trip with my ${k?.name || "card"} ending in ${clean(f.last4)}${x.E("charge")}. ${f.plan ? `On ${long(f.plan.slice(0, 10))}, ` : ""}${name} from ${a?.city || ""} (${f.from}) to ${b?.city || ""} (${f.to}) was ${f.how === "cancelled" ? "cancelled" : "delayed"}.${f.plan ? ` It was due to leave at ${at(f.plan).split(", ").pop()}.` : ""}${f.real ? ` ${x.people.length > 1 ? "We" : "I"} left ${f.how === "cancelled" && x.newf ? `on flight ${x.newf} ` : ""}on ${at(f.real)}, ${span(x.late)} later than planned${x.night ? ", after an unplanned night" : ""}.` : ""}`);
  const good = weather.filter(w => w.on && w.s?.helps);
  P.push(`${f.why === "unsaid" ? "I have asked the airline for its reason in writing and will send it when it arrives." : `The airline gave ${x.reason} as the reason${x.E("letter")}.`}${good.length ? ` The official weather observations for ${good.map(w => `${w.city} (${w.code})`).join(" and ")} are on the weather record page of this claim.` : ""}`);
  if (x.sum) P.push(`${x.people.length > 1 ? "We" : "I"} spent ${usd(x.sum.spent)} on ${kinds(x.costs)} while waiting. ${+f.airgave > 0 ? `The airline covered ${usd(f.airgave)}, which I have taken off.` : "The airline has not paid for any of it."} I am asking for ${usd(x.sum.ask)}${x.sum.over > 0 ? `, the most the benefit allows for ${x.k.per === "trip" ? "this trip" : x.people.length === 1 ? "one traveler" : x.people.length + " travelers"}` : ""}.`);
  P.push("Please write to me if you need anything else.");
  return P;
}
const kinds = c => { const u = [...new Set(c.map(x => ({ hotel: "a hotel", food: "meals", toiletries: "toiletries", medicine: "medicine", other: "other necessities" })[x.what] || "necessities"))]; return u.length < 2 ? u[0] || "necessities" : u.slice(0, -1).join(", ") + " and " + u.at(-1); };

export async function build(f, ports, weather, files, lib, fonts, today) {
  const { PDFDocument, rgb } = lib.pdf, doc = await PDFDocument.create(); doc.registerFontkit(lib.fontkit);
  const R = await doc.embedFont(fonts.r, { subset: true }), B = await doc.embedFont(fonts.b, { subset: true }), x = facts(f, ports), W = 612, H = 792, M = 60, ink = rgb(0, 0, 0), soft = rgb(.34, .36, .38);
  let p, y; const who = clean(f.who) || "Cardholder", tag = `${who}, card ending ${clean(f.last4) || "____"}`;
  const page = () => { p = doc.addPage([W, H]); y = H - M; return p; };
  const wrap = (t, font, s, w) => { const out = []; let l = ""; for (const q of clean(t).split(" ")) { const n = l ? l + " " + q : q; if (font.widthOfTextAtSize(n, s) > w && l) { out.push(l); l = q; } else l = n; } out.push(l); return out; };
  const put = (t, o = {}) => { const s = o.s || 10.5, font = o.b ? B : R, w = o.w || W - 2 * M, lh = o.lh || s * 1.45; for (const l of wrap(t, font, s, w)) { if (y - lh < M + 14) page(); y -= lh; p.drawText(l, { x: o.x || M, y, size: s, font, color: o.c || ink }); } return y; };
  const cell = (t, X, s, font, w, right) => { let u = clean(t); while (u && font.widthOfTextAtSize(u, s) > w) u = u.slice(0, -1); if (u !== clean(t) && u.length > 3) u = u.slice(0, -1).trimEnd() + "…"; p.drawText(u, { x: right ? X + w - font.widthOfTextAtSize(u, s) : X, y, size: s, font, color: ink }); };
  // page 1: the letter
  page(); put(who, { b: 1, s: 12 }); put(`${x.k?.name || ""} ending in ${clean(f.last4)}`, { c: soft }); y -= 14; put(long(today)); y -= 6; put(`To: ${x.desk?.guess || !x.desk ? "Trip delay claims, " + (x.k?.name || "") : x.desk.name}`); y -= 18;
  put("Trip delay claim", { b: 1, s: 24, lh: 28 }); y -= 12;
  const rows = [["Travelers", x.people.join(", ")], ["Flight", `${x.airline} ${x.flight}, ${x.a?.city || ""} (${f.from}) to ${x.b?.city || ""} (${f.to})`], ["Due to leave", f.plan ? at(f.plan) : ""], ["Left", f.real ? at(f.real) + (x.newf ? `, on ${x.newf}` : "") : "Not yet"], ["Delay", x.late !== null ? span(x.late) + (x.night ? ", with an overnight stay" : "") : ""], ["Airline's reason", f.why === "unsaid" ? "Asked for in writing" : x.reason[0].toUpperCase() + x.reason.slice(1)], ["Amount requested", x.sum ? usd(x.sum.ask) : ""]].filter(r => r[1]);
  for (const [a, b] of rows) { const top = y; put(b, { x: M + 130, w: W - 2 * M - 130, b: a === "Amount requested" }); const end = y; y = top; put(a, { c: soft, w: 120 }); y = Math.min(end, y) - 3; }
  y -= 14; for (const t of story(x, weather)) { put(t); y -= 8; }
  y -= 8; put("The facts above are true to the best of my knowledge."); y -= 40; p.drawLine({ start: { x: M, y }, end: { x: M + 230, y }, thickness: .8 }); p.drawLine({ start: { x: M + 260, y }, end: { x: M + 400, y }, thickness: .8 }); y -= 2; const sy = y; put("Signature", { s: 9, c: soft }); y = sy; put("Date", { s: 9, c: soft, x: M + 260 });
  // page 2: costs, then the exhibits
  page(); put("What the delay cost", { b: 1, s: 18, lh: 24 }); y -= 30;
  const C = [[M, 66], [M + 74, 78], [M + 160, 196], [M + 362, 50], [M + 418, 74]], head = ["Date", "For", "Where", "Exhibit", "Paid"]; head.forEach((h, i) => cell(h, C[i][0], 9.5, B, C[i][1], i === 4)); y -= 6; p.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1 }); y -= 15;
  x.costs.forEach((c, i) => { if (y < M + 60) { page(); } const e = x.ex.find(q => q.cost === i), v = [c.date ? new Date(c.date + "T00:00Z").toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }) : "", KIND[c.what] || "Other", c.where, e ? String(e.n) : "", usd(c.amount)]; v.forEach((t, j) => cell(t, C[j][0], 10, R, C[j][1], j === 4)); y -= 17; });
  y += 7; p.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1 }); y -= 16;
  if (x.sum) { const T = [["Total spent", usd(x.sum.spent)], ...(+f.airgave > 0 ? [["Less what the airline paid", "-" + usd(f.airgave)]] : []), [`Benefit limit, ${x.k.per === "trip" ? "per trip" : x.people.length > 1 ? `$${x.k.cap} for each of ${x.people.length} travelers` : "per traveler"}`, usd(x.sum.cap)]]; for (const [a, b] of T) { cell(a, M + 160, 10, R, 250); cell(b, C[4][0], 10, R, C[4][1], 1); y -= 17; } cell("Amount requested", M + 160, 12, B, 250); cell(usd(x.sum.ask), C[4][0] - 20, 12, B, C[4][1] + 20, 1); y -= 44; }
  put("What's attached", { b: 1, s: 18, lh: 24 }); y -= 8;
  for (const e of x.ex) put(`Exhibit ${e.n}. ${e.t}`); const on = weather.filter(w => w.on && w.rows?.length); if (on.length) put(`Weather record. Official observations for ${on.map(w => `${w.city} (${w.code})`).join(" and ")}`);
  const miss = PROOF.filter(([id]) => !x.ex.some(e => e.id === id)); if (miss.length) { y -= 8; put("To follow", { b: 1 }); for (const [, t] of miss) put(t); }
  // the weather record
  for (const w of on) {
    page(); put(`Weather record: ${w.city} (${w.code})`, { b: 1, s: 18, lh: 24 }); y -= 4; put(`${wx.clock(w.from, w.tz)} to ${wx.clock(w.to, w.tz)}, local time at the airport`, { c: soft }); y -= 10; put(w.s.text, { b: 1, s: 12.5, lh: 18 }); y -= 26;
    if (w.faa?.length) { for (const g of w.faa) put(g); y -= 10; }
    const V = [[M, 92], [M + 100, 168], [M + 276, 62], [M + 344, 62], [M + 412, 80]]; ["Local time", "Weather", "Visibility", "Cloud base", "Wind"].forEach((h, i) => cell(h, V[i][0], 9.5, B, V[i][1])); y -= 6; p.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1 }); y -= 14;
    const show = wx.choose(w.rows, 24); for (const r of show) { const f1 = wx.bad(r) ? B : R; [wx.clock(r.at, w.tz), ...wx.line(r)].forEach((t, i) => cell(t, V[i][0], 9, f1, V[i][1] + (i === 4 ? 6 : 0))); y -= 13.5; }
    y -= 6; if (w.rows.length > show.length) put(`${show.length} of ${w.rows.length} reports shown. Bold: severe weather, visibility under 1 mile, cloud base under 500 feet, or strong wind.`, { s: 8.5, c: soft }); else put("Bold: severe weather, visibility under 1 mile, cloud base under 500 feet, or strong wind.", { s: 8.5, c: soft });
    y -= 6; put("As transmitted, worst report: " + w.s.worst.raw, { s: 8.5 }); y -= 4; put(`Source: airport weather observations (METAR), station ${w.station}, from the archive of Iowa State University's Iowa Environmental Mesonet. mesonet.agron.iastate.edu`, { s: 8.5, c: soft });
  }
  // the exhibits themselves
  for (const e of x.ex) for (const [i, id] of e.files.entries()) {
    const F = await files(id); if (!F) continue; const t = `Exhibit ${e.n}. ${e.t}${e.files.length > 1 ? ` (${i + 1} of ${e.files.length})` : ""}`;
    if (F.type === "application/pdf") { const src = await PDFDocument.load(F.bytes, { ignoreEncryption: true }), n = Math.min(src.getPageCount(), 12), em = await doc.embedPdf(src, Array.from({ length: n }, (_, j) => j)); for (const [j, g] of em.entries()) { page(); put(t + (n > 1 ? `, page ${j + 1}` : ""), { b: 1, s: 12 }); y -= 12; const bw = W - 2 * M, bh = y - M - 10, s = Math.min(bw / g.width, bh / g.height, 1); p.drawPage(g, { x: M + (bw - g.width * s) / 2, y: y - g.height * s, xScale: s, yScale: s }); } }
    else { const im = F.type === "image/png" ? await doc.embedPng(F.bytes) : await doc.embedJpg(F.bytes); page(); put(t, { b: 1, s: 12 }); y -= 12; const bw = W - 2 * M, bh = y - M - 10, s = Math.min(bw / im.width, bh / im.height, 1.5); p.drawImage(im, { x: M + (bw - im.width * s) / 2, y: y - im.height * s, width: im.width * s, height: im.height * s }); }
  }
  const all = doc.getPages(); all.forEach((q, i) => { const t = `Page ${i + 1} of ${all.length}`; q.drawText(clean(tag), { x: M, y: 34, size: 8.5, font: R, color: soft }); q.drawText(t, { x: W - M - R.widthOfTextAtSize(t, 8.5), y: 34, size: 8.5, font: R, color: soft }); });
  doc.setTitle(`Trip delay claim, ${who}`); doc.setAuthor(who); doc.setCreator("Who Pays Tonight"); doc.setProducer("Who Pays Tonight");
  return { bytes: await doc.save(), pages: all.length, x };
}
