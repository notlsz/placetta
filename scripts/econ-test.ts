/* The margin guardrails agree between the app and the database (src/economics.ts and migration
   20261025090000_margin_guard.sql), and the $50 store ceiling holds. Run from scripts/agent-test.ts. */
import { readFileSync } from "node:fs";
import { aiCostAlert, ASSUME, collectUsd, formVolumeFor10000x, LICENSE_10000X_USD, licenseLadder, MODEL_PRICE, PROD_RUN, runUsd, GUARDRAIL, MAX_COST_PER_STORE_MONTH_USD, runningCostPerStoreMonth, SOFT_COST_PER_STORE_MONTH_USD, storeAiBudget, stripeFee, teamOverBudget } from "../src/economics";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;

export function econTests(ok: Ok, eq: Eq) {
  console.log("\n# Unit economics: the $50 store ceiling and the margin guardrails");
  const sql = readFileSync("supabase/migrations/20261025090000_margin_guard.sql", "utf8");
  const num = (key: string) => Number(new RegExp(`'${key}',\\s*([0-9.]+)`).exec(sql)?.[1]);
  eq([MAX_COST_PER_STORE_MONTH_USD, SOFT_COST_PER_STORE_MONTH_USD], [50, 35], "the founder's ceiling: $50 a store a month, saver from about $35");
  const run = runningCostPerStoreMonth();
  ok(run > 5 && run < 7, "a store's running cost that isn't AI is about $5.50 a month (Stripe, texts, its own renewals)", run);
  eq(storeAiBudget(), { hard: num("store_plan_month"), soft: num("store_plan_soft") }, "the database's store plan allowance is the ceiling less running cost: $44 hard, $29 soft");
  ok(storeAiBudget().hard + run <= MAX_COST_PER_STORE_MONTH_USD && storeAiBudget().soft + run <= SOFT_COST_PER_STORE_MONTH_USD, "AI at the hard line plus running cost stays at or under $50; the soft line under $35");
  eq([num("ai_share_alert"), num("ai_no_revenue_alert_usd"), num("team_over_budget_factor")], [GUARDRAIL.aiShareOfRevenueAlert, GUARDRAIL.aiNoRevenueAlertUsd, GUARDRAIL.teamOverBudgetFactor], "the margin watch's lines are the same in the app and the database");
  ok(new RegExp(`'complex', ${ASSUME.teamMinutes.complex}`).test(sql) && new RegExp(`'renewal', ${ASSUME.teamMinutes.renewalTeam}`).test(sql), "team-minute budgets agree: complex 300, renewal 30");
  ok(aiCostAlert(15.5, 149) && !aiCostAlert(14, 149) && aiCostAlert(5.01, 0) && !aiCostAlert(4.99, 0), "alert past 10% of revenue, or past $5 with none");
  ok(teamOverBudget(68, "team") && !teamOverBudget(67, "team") && !teamOverBudget(449, "complex") && teamOverBudget(451, "complex"), "team time alerts past 1.5x the budget");
  eq([stripeFee(299), stripeFee(1788, "subscription_card"), stripeFee(1788, "subscription_ach")], [8.97, 64.67, 17.52], "Stripe: a $299 card charge, a yearly plan by card and by ACH");
  ok((sql.match(/FOUNDER TO CONFIRM/g) ?? []).length >= 5, "every guardrail number in the database is marked for the founder");

  // The floor per license (docs/UNIT-ECONOMICS.md, "First principles"): the arithmetic, and that it stays honest.
  const ladder = licenseLadder();
  ok(Math.abs(runUsd(PROD_RUN, MODEL_PRICE.sonnet) - 0.169) < 0.01, "a filing run from production's tokens prices at about the $0.169 measured", runUsd(PROD_RUN, MODEL_PRICE.sonnet));
  ok(ladder.every((s, i) => i === 0 || s.total < ladder[i - 1].total), "every lever on the ladder lowers the cost per license", ladder.map((s) => s.total));
  ok(ladder[0].total > 15 && ladder[0].total < 73, "today's estimate (the corrected route mix: ink signatures are the owner's, a professional's filings aren't the team's) sits under the founder's $73 and above $15", ladder[0].total);
  ok(Math.abs(ladder[1].parts.review - ladder[0].parts.review * 0.3) < 0.01, "Placetta's check ending at a form's third clean check cuts that line by 70%", [ladder[0].parts.review, ladder[1].parts.review]);
  ok(ladder[2].total < ladder[1].total / 3, "taking the person off a routine license is the biggest single lever", [ladder[1].total, ladder[2].total]);
  const floor = ladder.at(-1)!;
  ok(floor.total < 0.01 && floor.total > LICENSE_10000X_USD, "the floor is under a cent, and short of 10,000x until a form carries enough licenses", floor.total);
  ok(formVolumeFor10000x() > 1_500 && formVolumeFor10000x() < 2_500, "10,000x ($0.0073) needs about 2,000 licenses a form a year", formVolumeFor10000x());
  eq([+collectUsd(149, "card").toFixed(2), +collectUsd(149, "ach").toFixed(2), +collectUsd(149, "invoice_ach", 5_000).toFixed(2)], [4.62, 1.19, 0.74], "collecting $149: by card, by ACH, as a share of a $5,000 monthly ACH invoice");
}
