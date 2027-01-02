/* Where a chain loses the most money in a year, worked out from its own size. Three things: people who leave, food that is thrown
   away or runs out, and stores that open late. Every rate is either the owner's own number or one somebody published, with who
   and when beside it; the sums are written out so anybody can check them on paper. What we take off each is only ever what we
   have measured ourselves, and where we have measured nothing it says nothing. Pure (scripts/run-test.ts). */
import { B, type Bi } from "../bi";

export type Chain = { stores: number; /** guests a day in one store */ guests: number; /** dollars each of them spends */ ticket: number; /** people on one store's crew */ crew: number; /** how many of every hundred leave in a year */ leave: number; /** stores to open in the next year */ opening: number; /** weeks one of them opens late */ late: number };
export const LIKE: Chain = { stores: 6, guests: 4000, ticket: 14, crew: 200, leave: 64, opening: 2, late: 8 };
export type Source = { who: string; say: Bi; url: string; read: string };
const read = "2026-12-31";
export const SAID: Record<"replace" | "leave" | "waste" | "food", Source & { value: number }> = {
  replace: { value: 2706, who: "Black Box Intelligence", say: B("$2,706 in hard costs to replace one hourly person in a restaurant", "餐厅每更换一名小时工，硬成本 2,706 美元"), url: "https://blackboxintelligence.com/blog/state-of-the-restaurant-workforce-employee-turnover/", read },
  leave: { value: 64, who: "QSR Magazine, from the Bureau of Labor Statistics", say: B("about 64 in 100 left US restaurants in 2024", "2024 年美国餐饮业每 100 人约有 64 人离职"), url: "https://www.qsrmagazine.com/growth/fast-casual/7-ways-for-qsrs-to-reduce-labor-costs/", read },
  waste: { value: .042, who: "ReFED", say: B("4.2% of what a limited-service kitchen buys never reaches a guest", "快餐类厨房采购的食材有 4.2% 到不了顾客手里"), url: "https://docs.refed.org/methodologies/food_waste_monitor/foodservice.html", read },
  food: { value: .33, who: "National Restaurant Association", say: B("food is about 33 cents of every dollar sold", "每卖出一美元，约有 33 美分是食材"), url: "https://www.restaurant.org/research-and-media/research/restaurant-economic-insights/analysis-commentary/elevated-costs-continue-to-pressure-restaurant-profitability/", read },
};
/** What was measured here, on a real bakery's tickets replayed day by day (docs/RUN.md): this much less lost to the bin and to
 *  empty shelves together, against baking what the same day last week sold and a tenth more. */
export const MEASURED = { bake: .27, /** lost to an empty shelf for every dollar in the bin */ gone: .66, from: B("360 days of a real bakery's tickets, replayed", "用一家真实面包店 360 天的小票逐日重演") } as const;

export type Loss = { id: "people" | "food" | "late"; usd: number; /** the sum, as it would be written on paper */ sum: Bi; /** what we have shown we can take off it; null when we haven't shown anything */ less: number | null };
const $ = (n: number) => "$" + Math.round(n).toLocaleString("en-US"), n0 = (n: number) => Math.round(n).toLocaleString("en-US");
export const salesOf = (c: Chain) => c.stores * c.guests * c.ticket * 360;
/** The three, largest first. */
export function losses(c: Chain): Loss[] {
  const sales = salesOf(c), gone = c.stores * c.crew * c.leave / 100, people = gone * SAID.replace.value, bin = sales * SAID.food.value * SAID.waste.value, week = c.guests * c.ticket * 7, late = c.opening * c.late * week;
  // for every dollar in the bin, two thirds of another are lost to an empty shelf: what the same replay says of baking by habit
  const out: Loss[] = [
    { id: "people", usd: people, less: null, sum: B(`${n0(gone)} people leave × ${$(SAID.replace.value)} to replace each`, `${n0(gone)} 人离职 × 每人更换成本 ${$(SAID.replace.value)}`) },
    { id: "food", usd: bin * (1 + MEASURED.gone), less: MEASURED.bake, sum: B(`${$(sales * SAID.food.value)} of food × 4.2% thrown away, and two thirds as much again in empty shelves`, `${$(sales * SAID.food.value)} 食材 × 4.2% 被扔掉，卖断货再损失约三分之二`) },
    { id: "late", usd: late, less: null, sum: B(`${c.opening} store${c.opening === 1 ? "" : "s"} × ${c.late} week${c.late === 1 ? "" : "s"} × ${$(week)} a week ${c.opening === 1 ? "it doesn't" : "they don't"} sell`, `${c.opening} 家店 × ${c.late} 周 × 每周少卖 ${$(week)}`) },
  ]; return out.sort((a, b) => b.usd - a.usd);
}
