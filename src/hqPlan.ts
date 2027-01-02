/* The brand plan: a headquarters rolls Placetta out to every franchise location, the Toast and Gusto pattern where the
   price grows with locations and people. Each new location joins with one invite (hq_invite_create, then
   hq_invite_redeem by the franchisee's owner), and headquarters chooses who pays:
     franchisee  each franchisee pays for its own stores at the published per-location price; headquarters pays
                 nothing extra to see them all (as the landing page says)
     hq          headquarters pays for every location that joined: the per-location price, plus each person on the
                 franchisees' teams past the 3 included per location at $240 a person a year (approved 2026-10-22,
                 billed from STRIPE_PRICE_HQ_PERSON), with the published "from $25,000 a year" as the floor
   Headquarters' own people who only look at the dashboard are never counted. No imports but the price list, so the
   billing function (Deno) prices it with the same code. */
import { APPROVED, PLAN_STORE_YEAR_USD, PUBLISHED, SIMPLE } from "./pricing.ts";

type Bi = { en: string; zh: string };
const B = (en: string, zh: string): Bi => ({ en, zh });

export type BillTo = "hq" | "franchisee";
export type HqPlanIn = { billTo: BillTo; tier: "essentials" | "pro"; locations: number; people: number };
export type HqQuote = {
  billTo: BillTo; locations: number; people: number; includedPeople: number; extraPeople: number;
  locationsUsd: number; peopleUsd: number; floorUsd: number; topUpUsd: number; yearUsd: number; lines: Bi[];
};

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/** What the brand plan costs headquarters a year, line by line. Billed to franchisees, headquarters owes nothing. */
export function hqQuote(x: HqPlanIn): HqQuote {
  const locations = Math.max(0, Math.floor(x.locations)), people = Math.max(0, Math.floor(x.people));
  const includedPeople = locations * APPROVED.includedPeoplePerLocation, extraPeople = Math.max(0, people - includedPeople);
  // a location is the store plan's yearly price, the Stripe price its checkout uses ($1,490, two months free); Pro is quoted by the team
  const per = x.tier === "pro" ? PUBLISHED.proMonth * 12 : PLAN_STORE_YEAR_USD;
  if (x.billTo === "franchisee") {
    return { billTo: x.billTo, locations, people, includedPeople, extraPeople, locationsUsd: 0, peopleUsd: 0, floorUsd: 0, topUpUsd: 0, yearUsd: 0,
      lines: [x.tier === "pro"
        ? B(`Each franchisee pays for its own stores at ${money(per / 12)} a location a month, billed yearly. Headquarters pays nothing to see them all.`, `每位加盟商按每店每月 ${money(per / 12)}（按年计费）为自己的门店付费。总部查看所有门店无需付费。`)
        : B(`Each franchisee pays for its own stores at ${money(SIMPLE.planStoreMonthlyUsd)} a location a month, or ${money(per)} a year. Headquarters pays nothing to see them all.`, `每位加盟商为自己的门店付费：每店每月 ${money(SIMPLE.planStoreMonthlyUsd)}，或每年 ${money(per)}。总部查看所有门店无需付费。`)] };
  }
  const locationsUsd = locations * per, peopleUsd = extraPeople * APPROVED.personYearUsd;
  const floorUsd = PUBLISHED.hqFromYear, sum = locationsUsd + peopleUsd, topUpUsd = locations > 0 ? Math.max(0, floorUsd - sum) : 0;
  const lines = [
    B(`${locations} location${locations === 1 ? "" : "s"} × ${money(per)} a year = ${money(locationsUsd)}`, `${locations} 家门店 × 每年 ${money(per)} = ${money(locationsUsd)}`),
    B(`${people} ${people === 1 ? "person" : "people"} on franchisee teams, ${includedPeople} included (${APPROVED.includedPeoplePerLocation} a location)${extraPeople ? `, ${extraPeople} more × ${money(APPROVED.personYearUsd)} a year = ${money(peopleUsd)}` : ""}`,
      `加盟商团队共 ${people} 人，含 ${includedPeople} 人（每店 ${APPROVED.includedPeoplePerLocation} 人）${extraPeople ? `，另外 ${extraPeople} 人 × 每年 ${money(APPROVED.personYearUsd)} = ${money(peopleUsd)}` : ""}`),
    ...(topUpUsd ? [B(`Headquarters plans start at ${money(floorUsd)} a year: ${money(topUpUsd)} brings it to that`, `总部方案每年 ${money(floorUsd)} 起：补足 ${money(topUpUsd)}`)] : []),
  ];
  return { billTo: x.billTo, locations, people, includedPeople, extraPeople, locationsUsd, peopleUsd, floorUsd, topUpUsd, yearUsd: sum + topUpUsd, lines };
}

/** An invite code as the franchisee types or pastes it: letters and digits only, 16 to 64 of them. */
export function cleanCode(s: unknown): string | null {
  const c = String(s ?? "").trim().replace(/^.*[?&#]hq=/, "").replace(/&.*$/, "").replace(/[^A-Za-z0-9]/g, "");   // the whole link, pasted: its code alone, not the store after it
  return c.length >= 16 && c.length <= 64 ? c : null;
}

/** The link a new location opens to join. line: the store in its own words ("Milk tea shop in Austin, TX"), so its plan is there when it opens. */
export const inviteLink = (origin: string, code: string, line = "") => `${origin.replace(/\/+$/, "")}/app/settings/team?hq=${encodeURIComponent(code)}${line.trim() ? `&line=${encodeURIComponent(line.trim().slice(0, 140))}` : ""}`;
