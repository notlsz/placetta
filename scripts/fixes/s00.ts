/* Fixed bugs from 2026-10-04 to 2026-10-12 of the git history, each as a property: the rule the fix made, checked on generated inputs. Catalog: docs/FIXES-TESTS.md. */
import { forAll, int, pick, digits, type R } from "./prop";
import { placesOf } from "../../src/forms/registry";
import { worldPlaces } from "../../src/forms/world";
import { publishedDays } from "../../src/plan";
import { applySubscription, type Db } from "../../supabase/functions/_shared/stripe_apply.ts";
import { planCheckoutParams } from "../../supabase/functions/billing/logic.ts";

const B = (en: string) => ({ en, zh: "" });
const street = (r: R, names: readonly string[]) => `${int(r, 1, 9999)} ${pick(r, names)}`;

// 2026-10-07 11b334a1c: an address that said "SF" wasn't San Francisco: it got neither California's forms nor the city's own
await forAll("place: an address that says SF is San Francisco, in California", r => {
  const sf = pick(r, ["SF", "sf", "Sf", "SF."]), zip = `941${digits(r, 2)}`;
  const st = street(r, ["Howard St", "Market St", "Clement St", "Geary Blvd", "Mission St", "Grant Ave", "Irving St", "Stockton St"]);
  return pick(r, [sf, ` ${sf} `, `${st}, ${sf}`, `${st}, ${sf} ${zip}`, `${st} ${sf} ${zip}`, `${st}, ${sf}, CA ${zip}`, `${st} ${sf} CA ${zip}`, `${pick(r, ["Clement St", "Chinatown", "Sunset"])}, ${sf}`]);
}, a => {
  const p = placesOf(a), city = worldPlaces(a).city?.code;
  return (p.includes("CA") && p.includes("SF") && city === "SF") || `places ${p.join(",")}, city ${city ?? "none"}`;
});

// 2026-10-09 0aae877b0: a per-location plan was written in the audit trail by its key ("locations"), not by its name
{
  const year = planCheckoutParams({ ws: "w", back: "https://placetta.com/app/", price: "price_x", qty: 1, interval: "year", consentAt: "2026-10-09" })["metadata[plan]"];
  const month = planCheckoutParams({ ws: "w", back: "https://placetta.com/app/", price: "price_x", qty: 1, interval: "month", consentAt: "2026-10-09" })["metadata[plan]"];
  // every plan a workspace's checkout has put on a subscription: today's store plan, by the year or the month, and the earlier plans
  const PLANS = [year, month, "entry", "starter", "growth", "scale", "locations"];
  await forAll("stripe: a plan started or ended is named in the audit trail in both languages, never by its key", r => ({
    plan: pick(r, PLANS),
    type: pick(r, ["customer.subscription.created", "customer.subscription.created", "customer.subscription.deleted", "customer.subscription.updated"]),
    status: pick(r, ["active", "trialing", "past_due", "canceled", "incomplete"]),
    items: Array.from({ length: int(r, 0, 2) }, () => ({ price: { id: "price_" + digits(r, 6), lookup_key: pick(r, [null, "unknown_" + digits(r, 3)]) }, quantity: int(r, 0, 40) })),
  }), async ({ plan, type, status, items }) => {
    const logged: { en: string; zh: string }[] = [];
    const db: Db = {
      rpc: async () => ({ data: true, error: null }),
      insert: async (table, row) => { if (table === "audit_log") logged.push(row.object as { en: string; zh: string }); },
      billing: async () => ({ subscription_id: null, subscription_status: null, auto_renew: true }),
      wsOfSubscription: async () => "w",
    };
    await applySubscription(db, { id: "sub_1", status, metadata: { workspace_id: "w", plan }, items: { data: items } }, type, "2026-10-09T12:00:00Z", () => undefined);
    const bad = logged.filter(o => !o?.en || !o?.zh || o.en === plan || o.zh === plan || !/[\u4e00-\u9fff]/.test(o.zh));
    return bad.length === 0 || `${plan} logged as ${JSON.stringify(bad)}`;
  });
}

// 2026-10-09 b80a0ca9c: a form whose agency publishes a time only for paid expedited service got a file-by deadline from that time
await forAll("plan: a time published only for paid expedited service sets no deadline, and a standard time still does", r => {
  const n = int(r, 1, 30), m = n + int(r, 0, 20), unit = pick(r, ["business days", "days", "weeks", "months", "day", "week"]);
  const span = pick(r, [`${n} ${unit}`, `${n} to ${m} ${unit}`, `${n}-${m} ${unit}`, `${pick(r, ["one", "two", "three", "five", "ten"])} ${unit}`]);
  const expedited = r() < 0.6;
  const text = expedited
    ? `${pick(r, ["No standard time published", "No standard time is published", "NO STANDARD TIME PUBLISHED", "No standard time"])}${pick(r, ["; ", ". ", ", "])}${pick(r, ["paid expedited service typically takes", "expedited processing:", "rush service, for a fee, in", "the expedite option takes about"])} ${span}.`
    : `${pick(r, ["About", "Usually", "Processing takes", "Allow", "Typically"])} ${span}${pick(r, [".", " after a complete application.", " by mail."])}`;
  return { text, expedited };
}, ({ text, expedited }) => {
  const d = publishedDays(B(text));
  return expedited ? d === null || `${d} days from an expedited-only time` : (typeof d === "number" && d >= 1) || `a standard time read as ${d}`;
});

// 2026-10-09 b80a0ca9c: a permit the agency issues the same day was read as having no published time at all
await forAll("plan: a permit issued the same day takes one day", r => {
  const how = pick(r, ["issued the same day", "the same day", "same day", "issued instantly", "instantly online", "immediately", "on screen as soon as you submit", "issued on the call"]);
  return `${pick(r, ["", "Often ", "Usually ", "Most applications are ", "In person: "])}${how}${pick(r, [".", "", " if the application is complete.", " when paid by card."])}`;
}, t => publishedDays(B(t)) === 1 || `read as ${publishedDays(B(t))}`);

// 2026-10-10 dbf62b4e2: a Plano or Richardson address was read as Dallas and given the City of Dallas's certificate of occupancy
await forAll("place: Plano and Richardson, Texas are their own cities, never Dallas", r => {
  const plano = r() < 0.5, town = plano ? pick(r, ["Plano", "plano", "PLANO"]) : pick(r, ["Richardson", "richardson", "RICHARDSON"]);
  const zip = plano ? `750${pick(r, ["23", "24", "25", "74", "75", "93", "94"])}` : `750${pick(r, ["80", "81", "82", "83"])}`;
  const st = street(r, ["Main St", "Legacy Dr", "Alma Dr", "Campbell Rd", "Spring Creek Pkwy", "Preston Rd", "Coit Rd", "Belt Line Rd"]);
  return pick(r, [`${st}, ${town}, TX ${zip}`, `${st}, ${town}, TX`, `${town}, TX`, `${town}, Texas`, `${st}, ${town} TX ${zip}`, `${st}, ${town}, Texas ${zip}`]);
}, a => {
  const p = placesOf(a), city = worldPlaces(a).city?.code;
  return (!p.includes("DAL") && city !== "DAL") || `places ${p.join(",")}, city ${city ?? "none"}`;
});
