// Run: deno test -A supabase/functions/integrations/calendar_test.ts
// Reading a connected calendar: what Google Calendar and Outlook send back, read as the rows Odelia gets.
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { dayBefore, googleEvents, graphEvents, rangeOf, utcMinute, withWords } from "./calendar.ts";

Deno.test("Google: timed events in UTC minutes, all-day ones on their days, cancelled ones left out", () => {
  const rows = googleEvents({ items: [
    { summary: "Health inspection", location: "136-20 Roosevelt Ave", start: { dateTime: "2026-12-08T10:00:00-05:00" }, end: { dateTime: "2026-12-08T11:00:00-05:00" } },
    { summary: "Sign permit hearing", start: { date: "2026-12-10" }, end: { date: "2026-12-11" } },
    { summary: "Trade show", start: { date: "2026-12-14" }, end: { date: "2026-12-17" } },
    { summary: "Old meeting", status: "cancelled", start: { dateTime: "2026-12-09T15:00:00Z" } },
    { summary: "", start: { dateTime: "2026-12-11T09:00:00Z" } },
    { summary: "No start" },
  ] });
  assertEquals(rows, [
    { title: "Health inspection", start: "2026-12-08T15:00Z", end: "2026-12-08T16:00Z", all_day: false, location: "136-20 Roosevelt Ave" },
    { title: "Sign permit hearing", start: "2026-12-10", all_day: true },
    { title: "Trade show", start: "2026-12-14", end: "2026-12-16", all_day: true },
    { title: "(no title)", start: "2026-12-11T09:00Z", all_day: false },
  ]);
});

Deno.test("Outlook: asked for in UTC, read as UTC; an all-day event ends the day before Graph's end", () => {
  const rows = graphEvents({ value: [
    { subject: "Staff meeting", start: { dateTime: "2026-12-08T14:00:00.0000000", timeZone: "UTC" }, end: { dateTime: "2026-12-08T14:30:00.0000000", timeZone: "UTC" }, location: { displayName: "Back office" } },
    { subject: "Closed for the holiday", isAllDay: true, start: { dateTime: "2026-12-25T00:00:00.0000000" }, end: { dateTime: "2026-12-26T00:00:00.0000000" } },
    { subject: "Cancelled call", isCancelled: true, start: { dateTime: "2026-12-09T10:00:00.0000000" } },
  ] });
  assertEquals(rows, [
    { title: "Staff meeting", start: "2026-12-08T14:00Z", end: "2026-12-08T14:30Z", all_day: false, location: "Back office" },
    { title: "Closed for the holiday", start: "2026-12-25", all_day: true },
  ]);
  assertEquals([googleEvents(null), graphEvents(undefined), googleEvents({}), graphEvents({ value: [] })], [[], [], [], []]);
});

Deno.test("the days asked for: real dates, in order, at most 92 days", () => {
  assertEquals(rangeOf("2026-12-07", "2026-12-13"), { from: "2026-12-07", to: "2026-12-13" });
  assertEquals(rangeOf("2026-12-07", undefined), { from: "2026-12-07", to: "2026-12-07" });
  assert(typeof rangeOf("December 7", "2026-12-13") === "string");
  assert(typeof rangeOf("2026-02-30", "2026-03-02") === "string");
  assertEquals(rangeOf("2026-12-13", "2026-12-07"), "to (2026-12-07) is before from (2026-12-13).");
  assertEquals(rangeOf("2026-01-01", "2026-12-31"), "At most 92 days at a time.");
});

Deno.test("words find an event by its title or its place, every word, any case", () => {
  const rows = [{ title: "Health inspection", start: "2026-12-08", all_day: true, location: "Flushing" }, { title: "Staff meeting", start: "2026-12-08", all_day: true }];
  assertEquals(withWords(rows, "INSPECTION flushing").map(e => e.title), ["Health inspection"]);
  assertEquals(withWords(rows, "").length, 2);
  assertEquals(withWords(rows, "inspection staff"), []);
});

Deno.test("times and days: zones read, a bad time is nothing, the day before crosses a month", () => {
  assertEquals([utcMinute("2026-12-08T10:00:00+08:00"), utcMinute("2026-12-08T10:00:00.000Z"), utcMinute("2026-12-08T10:00:00.0000000", true), utcMinute("tomorrow"), utcMinute(undefined)],
    ["2026-12-08T02:00Z", "2026-12-08T10:00Z", "2026-12-08T10:00Z", "", ""]);
  assertEquals([dayBefore("2026-03-01"), dayBefore("2027-01-01")], ["2026-02-28", "2026-12-31"]);
});
