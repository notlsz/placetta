import { assertEquals } from "jsr:@std/assert@1";
import { localHour, squareDays, toastDays } from "./days.ts";

const LA = "America/Los_Angeles";
Deno.test("an hour is the store's own", () => { assertEquals(localHour("2027-01-02T04:30:00Z", LA), 20); assertEquals(localHour("2027-01-02T08:05:00Z", LA), 0); assertEquals(localHour("nope", LA), -1); });
Deno.test("Square: orders on the day and in the hour they closed there, and how many of each thing", async () => {
  const seen: unknown[] = [], pages = [{ orders: [{ closed_at: "2026-12-31T02:10:00Z", line_items: [{ name: " Cheese  roll ", quantity: "12" }, { name: "Gift card", quantity: "1", item_type: "GIFT_CARD" }, { name: "Coffee", quantity: "bad" }] }], cursor: "x" }, { orders: [{ closed_at: "2026-12-30T17:00:00Z", line_items: [{ name: "Cheese roll", quantity: "2" }, { name: "Coffee", quantity: "1" }] }, { closed_at: "2026-12-29T17:00:00Z", line_items: [] }, { closed_at: "2026-12-20T17:00:00Z" }] }];
  const r = await squareDays((_u, i) => { seen.push(JSON.parse(String(i?.body))); return Promise.resolve(new Response(JSON.stringify(pages[seen.length - 1]))); }, "https://x", "2026-01-01", [{ id: "L1", name: "Main", timezone: LA }], "2026-12-29", "2026-12-31");
  assertEquals(r.complete, true); assertEquals(r.rows.map(x => [x.day, x.n, x.unit]), [["2026-12-29", 1, "orders"], ["2026-12-30", 2, "orders"]]); assertEquals(r.rows[1].items, { "Cheese roll": 14, Coffee: 1 }); assertEquals([r.rows[1].hours[18], r.rows[1].hours[9]], [1, 1]); assertEquals((seen[1] as { cursor: string }).cursor, "x"); assertEquals(JSON.stringify(r).includes("money"), false);
});
Deno.test("Square: when time runs out the oldest day it has is half a day, and isn't kept", async () => {
  const r = await squareDays(() => Promise.resolve(new Response(JSON.stringify({ orders: [{ closed_at: "2026-12-31T20:00:00Z" }, { closed_at: "2026-12-30T20:00:00Z" }], cursor: "more" }))), "https://x", "v", [{ id: "L1", timezone: LA }], "2026-12-01", "2026-12-31", { deadline: 1 }); assertEquals(r.complete, false); assertEquals(r.rows.map(x => x.day), ["2026-12-31"]);
});
Deno.test("Toast: business days, guests when nearly every order has them, voided things left out", async () => {
  const day: Record<string, unknown[]> = { "20261230": [{ numberOfGuests: 2, openedDate: "2026-12-30T20:15:00.000+0000", checks: [{ selections: [{ displayName: "Beef noodles", quantity: 2 }, { displayName: "Tea", quantity: 1, voided: true }] }] }, { voided: true, numberOfGuests: 9 }, { numberOfGuests: 3, openedDate: "2026-12-31T02:00:00.000+0000", checks: [{ deleted: true, selections: [{ displayName: "Bao", quantity: 1 }] }] }] }, asked: string[] = [];
  const ctx = { base: "https://t", f: (u: string | URL | Request) => { asked.push(String(u)); return Promise.resolve(new Response(JSON.stringify(day[/businessDate=(\d+)/.exec(String(u))![1]] ?? []))); }, token: () => Promise.resolve("k"), sleep: () => Promise.resolve() } as never;
  const r = await toastDays(ctx, [{ guid: "G", name: "Flushing", tz: "America/New_York" }], "2026-12-29", "2027-01-02", { today: "2026-12-31" }); assertEquals(asked.length, 3); assertEquals(r.rows.length, 1); assertEquals([r.rows[0].n, r.rows[0].unit, r.rows[0].hours[15], r.rows[0].hours[21]], [5, "guests", 1, 1]); assertEquals(r.rows[0].items, { "Beef noodles": 2 });
});
