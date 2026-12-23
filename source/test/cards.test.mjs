import test from "node:test"; import assert from "node:assert/strict";
import { CARDS, BANKS, SRC, DESK, verdict, most, deadlines, ask, card } from "../site/js/cards.mjs";
const v = (card, wait, why) => verdict({ card, wait, why }), CSP = "chase-sapphire-preferred", CSR = "chase-sapphire-reserve", PLAT = "amex-platinum", GOLD = "amex-gold", VX = "capital-one-venture-x";
test("every card is complete and points at a real source and desk", () => {
  const ids = new Set(); for (const k of CARDS) { assert(!ids.has(k.id)); ids.add(k.id); assert(BANKS.includes(k.bank)); assert(SRC[k.src], k.id); if (k.h) { assert(DESK[k.desk], k.id); assert([6, 12].includes(k.h)); assert([300, 500].includes(k.cap)); assert(["person", "ticket", "trip"].includes(k.per)); } else assert.equal(k.cap, 0); }
  for (const k of CARDS.filter(k => k.seen === "guide")) assert(/^1-8\d\d-\d{3}-\d{4}$/.test(k.tel), k.id);
});
test("Chase: weather overnight pays, even on the 12 hour card", () => { assert.equal(v(CSP, "night", "weather"), "pays"); assert.equal(v(CSR, "night", "broken"), "pays"); assert.equal(v(CSP, "h12", "strike"), "pays"); });
test("Chase Preferred is not there yet at 6 to 12 hours, Reserve is", () => { assert.equal(v(CSP, "h6", "weather"), "soon"); assert.equal(v(CSR, "h6", "weather"), "pays"); assert.equal(v(CSR, "h0", "weather"), "soon"); });
test("air traffic control turns on the airline's wording for Chase and Capital One, and is refused by Amex", () => { assert.equal(v(CSP, "night", "tower"), "word"); assert.equal(v(VX, "night", "tower"), "word"); assert.equal(v(PLAT, "h12", "tower"), "unlisted"); });
test("Amex has no overnight rule: Gold needs 12 hours, Platinum 6", () => { assert.equal(v(GOLD, "night", "broken"), "soon"); assert.equal(v(GOLD, "h12", "broken"), "pays"); assert.equal(v(PLAT, "night", "broken"), "pays"); });
test("a storm that was public before the trip isn't covered by Amex or Capital One, so weather is never a plain yes there", () => { for (const k of [PLAT, VX]) { assert.equal(v(k, "night", "weather"), "known"); assert.equal(v(k, "h0", "weather"), "soon"); } assert.equal(v(GOLD, "h12", "weather"), "known"); for (const k of CARDS.filter(k => k.desk === "chase")) assert.equal(v(k.id, "night", "weather"), "pays"); });
test("strikes are not on Amex's list, crew trouble is on nobody's", () => { assert.equal(v(PLAT, "h12", "strike"), "unlisted"); for (const k of CARDS.filter(k => k.h)) assert.equal(v(k.id, "h12", "crew"), "airline"); });
test("cards without the cover say so whatever happened", () => { for (const k of CARDS.filter(k => !k.h)) for (const w of ["night", "h12"]) assert.equal(v(k.id, w, "weather"), "none"); assert.equal(verdict({ card: "x" }), null); });
test("limits are per person on Chase, per ticket on Venture X, per trip on Amex", () => { assert.equal(most(card(CSP), 3), 1500); assert.equal(most(card(VX), 2), 1000); assert.equal(most(card(PLAT), 4), 500); assert.equal(most(card(GOLD), 4), 300); assert.equal(most(card(CSP), 0), 500); });
test("deadlines count from the delay, across the new year", () => { assert.deepEqual(deadlines(card(CSP), "2026-12-23"), { tell: "2027-02-21", send: "2027-04-02", guess: false }); assert.equal(deadlines(card(VX), "2026-12-23").tell, "2027-01-22"); assert.equal(deadlines(card(PLAT), "2026-12-23").send, "2027-06-21"); });
test("the ask is costs less what the airline paid, capped", () => {
  assert.deepEqual(ask(card(CSP), 1, [{ amount: "289.40" }, { amount: "38.1" }], 12), { spent: 327.5, left: 315.5, cap: 500, ask: 315.5, over: 0 });
  assert.equal(ask(card(CSP), 1, [{ amount: 700 }]).ask, 500); assert.equal(ask(card(CSP), 2, [{ amount: 700 }]).ask, 700); assert.equal(ask(card(CSP), 1, [{ amount: 20 }], 50).ask, 0); assert.equal(ask(card(CSP), 1, [{ amount: 0.1 }, { amount: 0.2 }]).ask, 0.3);
});
