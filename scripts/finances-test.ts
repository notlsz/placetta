// npm run test:finances: what Finances reads from a linked bank (src/Finances.tsx). Where the money went counts money
// out only, settled, by Plaid's category, largest first; a charge "repeats" only when the same payee took money on two
// or more days at least three weeks apart, so a one-off or two buys in the same week never show as a repeat.
import { recurring, whereItWent } from "../src/Finances";
import type { BankTxn } from "../src/cloud/api";
import { paceRunsOut } from "../src/allowance.ts";

let fails = 0;
const ok = (c: unknown, what: string) => { if (!c) { fails++; console.error("FAIL", what); } };
const t = (id: string, date: string, name: string, amount: number, category: string | null = null, pending = false): BankTxn =>
  ({ id, account: "a", date, name, amount, currency: "USD", pending, category });

const went = whereItWent([
  t("1", "2026-12-01", "Sysco", 800, "GENERAL_MERCHANDISE"), t("2", "2026-12-02", "Sysco", 700, "GENERAL_MERCHANDISE"),
  t("3", "2026-12-03", "PG&E", 486, "RENT_AND_UTILITIES"), t("4", "2026-12-04", "Square payout", -2300, "INCOME"),
  t("5", "2026-12-05", "Mystery", 50, null), t("6", "2026-12-05", "Pending thing", 9999, "TRAVEL", true),
]);
ok(JSON.stringify(went) === JSON.stringify([{ cat: "GENERAL_MERCHANDISE", total: 1500 }, { cat: "RENT_AND_UTILITIES", total: 486 }, { cat: "OTHER", total: 50 }]),
  `where it went: money out only, settled, by category, largest first (${JSON.stringify(went)})`);

const reps = recurring([
  t("r1", "2026-10-03", "North First Properties", 6200), t("r2", "2026-11-02", "North First Properties", 6200), t("r3", "2026-12-02", "NORTH FIRST PROPERTIES", 6200),
  t("o1", "2026-12-01", "Home Depot", 120), t("o2", "2026-12-04", "Home Depot", 80),
  t("x1", "2026-11-10", "Square payout", -2000), t("x2", "2026-12-04", "Square payout", -2100),
  t("s1", "2026-11-20", "Costco", 300),
]);
ok(reps.length === 1 && reps[0].name === "NORTH FIRST PROPERTIES" && reps[0].times === 3 && reps[0].last === "2026-12-02",
  `repeats: the same payee on days three weeks or more apart, money out only, case aside (${JSON.stringify(reps)})`);
ok(recurring([]).length === 0 && whereItWent([]).length === 0, "nothing linked, nothing shown");

// Settings' "At this pace" line (src/allowance.ts), at its extremes: said only when the allowance runs out before it resets
const at = (iso: string) => Date.parse(iso), reset = "2026-12-20T00:00:00Z";   // a monthly period, Nov 20 to Dec 20
const half = paceRunsOut(50, reset, "monthly", at("2026-11-30T00:00:00Z"));    // half used in 10 of 30 days: out Dec 10
ok(half?.toISOString() === "2026-12-10T00:00:00.000Z", `pace: half used a third of the way through runs out at two thirds (${half?.toISOString()})`);
ok(paceRunsOut(30, reset, "monthly", at("2026-12-10T00:00:00Z")) === null, "pace: on track says nothing");
ok(paceRunsOut(4, reset, "monthly", at("2026-11-30T00:00:00Z")) === null && paceRunsOut(100, reset, "monthly", at("2026-11-30T00:00:00Z")) === null, "pace: under 5% or already used up says nothing");
ok(paceRunsOut(60, reset, "monthly", at("2026-11-20T12:00:00Z")) === null, "pace: the first day of a period says nothing");
ok(paceRunsOut(50, null, "monthly") === null && paceRunsOut(50, "not a date", "monthly") === null && paceRunsOut(NaN, reset, "monthly", at("2026-11-30T00:00:00Z")) === null, "pace: no reset date or no number, nothing");
ok(paceRunsOut(90, reset, "monthly", at("2026-12-21T00:00:00Z")) === null, "pace: a reset already past says nothing");
const mar = paceRunsOut(50, "2026-03-31T00:00:00Z", "monthly", at("2026-03-15T00:00:00Z"));   // period starts Feb 28, not Mar 3
ok(mar?.toISOString() === "2026-03-30T00:00:00.000Z", `pace: a period ending on the 31st starts on February's last day, so half used in 15 days runs out on day 30 (${mar?.toISOString()})`);
const entry = paceRunsOut(50, "2026-12-31T00:00:00Z", "entry", at("2026-12-06T00:00:00Z"));   // 30 days from Dec 1: 5 days, half
ok(entry?.toISOString() === "2026-12-11T00:00:00.000Z", `pace: the entry plan's 30 days (${entry?.toISOString()})`);

console.log(fails ? `test:finances: ${fails} failed` : "test:finances: all checks passed");
process.exit(fails ? 1 : 0);
