import { assertEquals } from "jsr:@std/assert@1";
import { dayThere, fromGrid, fromNorway, fromPower, skies, span } from "./sky.ts";

Deno.test("a stretch of hours is read as it is written, and nothing else is", () => {
  assertEquals(span("2027-01-01T16:00:00+00:00/PT13H"), { from: Date.parse("2027-01-01T16:00:00Z"), hours: 13 }); assertEquals(span("2027-01-01T00:00:00+00:00/P1DT6H")?.hours, 30); assertEquals(span("2027-01-01T00:00:00+00:00/PT30M")?.hours, .5);
  for (const bad of ["", "2027-01-01", "x/PT3H", "2027-01-01T00:00:00Z/P0D", null, 7]) assertEquals(span(bad), null);
});
Deno.test("a day is the store's own day, in its zone or by the sun", () => { const t = Date.parse("2027-01-02T04:30:00Z"); assertEquals(dayThere(t, "America/Los_Angeles", -118), "2027-01-01"); assertEquals(dayThere(t, null, -118), "2027-01-01"); assertEquals(dayThere(t, null, 139.7), "2027-01-02"); assertEquals(dayThere(t, "Nowhere/Here", 0), "2027-01-02"); });
Deno.test("the Weather Service's grid: the high on the afternoon's day, rain on the days it falls on", () => {
  const g = { properties: { maxTemperature: { uom: "wmoUnit:degC", values: [{ validTime: "2027-01-01T16:00:00+00:00/PT13H", value: 17.222 }, { validTime: "2027-01-02T16:00:00+00:00/PT13H", value: 12 }, { validTime: "bad", value: 3 }, { validTime: "2027-01-03T16:00:00+00:00/PT13H", value: null }] }, quantitativePrecipitation: { uom: "wmoUnit:mm", values: [{ validTime: "2027-01-02T06:00:00+00:00/PT6H", value: 6 }, { validTime: "2027-01-02T18:00:00+00:00/PT6H", value: 3 }] }, skyCover: { values: [{ validTime: "2027-01-02T12:00:00+00:00/PT12H", value: 80 }] } } };
  const d = fromGrid(g, "America/Los_Angeles", -118.2); assertEquals(Object.keys(d).sort(), ["2027-01-01", "2027-01-02"]); assertEquals(d["2027-01-01"], { hi: 17.2, rain: 2 }); assertEquals(d["2027-01-02"], { hi: 12, rain: 7, cloud: 80 });
  assertEquals(fromGrid({ properties: { maxTemperature: { uom: "wmoUnit:degF", values: [{ validTime: "2027-07-01T16:00:00+00:00/PT13H", value: 86 }] } } }, null, -118)["2027-07-01"].hi, 30); for (const x of [null, {}, { properties: {} }, "no"]) assertEquals(fromGrid(x, null, 0), {});
});
Deno.test("the Norwegian institute's hours and its six hours are never counted twice", () => {
  const step = (h: number, t: number, one?: number, six?: number) => ({ time: new Date(Date.parse("2027-01-01T00:00:00Z") + h * 3_600_000).toISOString(), data: { instant: { details: { air_temperature: t, cloud_area_fraction: 40 } }, ...(one === undefined ? {} : { next_1_hours: { details: { precipitation_amount: one } } }), ...(six === undefined ? {} : { next_6_hours: { details: { precipitation_amount: six, air_temperature_max: t + 2 } } }) } });
  const s = [...Array.from({ length: 24 }, (_, h) => step(h, h === 14 ? 9 : 4, h < 3 ? 1 : 0, 5)), ...[24, 30, 36, 42].map(h => step(h, 6, undefined, 2)), step(48, 5, undefined, 1)], d = fromNorway({ properties: { timeseries: s } }, 0);
  assertEquals(d["2027-01-01"], { hi: 9, rain: 3, cloud: 40 }); assertEquals(d["2027-01-02"], { hi: 8, rain: 8, cloud: 40 }); assertEquals(d["2027-01-03"], undefined); assertEquals(fromNorway({}, 0), {});
});
Deno.test("NASA's record leaves out what it hasn't got yet", () => assertEquals(fromPower({ properties: { parameter: { T2M_MAX: { "20261230": 11.26, "20261231": -999 }, PRECTOTCORR: { "20261230": .04, "20261231": -999 } } } }), { "2026-12-30": { hi: 11.3, rain: 0 } }));
Deno.test("every source that fails is left out, and the address asked never leaves but as a point", async () => {
  const asked: string[] = [], ask = (u: string) => { asked.push(u); return Promise.resolve(/points/.test(u) ? new Response(JSON.stringify({ properties: { forecastGridData: "https://evil.example/gridpoints/LOX/1,2", timeZone: "America/Los_Angeles" } })) : new Response("no", { status: 503 })); };
  const r = await skies({ lat: 34.05223, lon: -118.24368 }, { us: true, now: Date.parse("2027-01-01T12:00:00Z") }, ask); assertEquals(r, { ahead: {}, behind: {}, from: [] }); assertEquals(asked.some(u => /evil/.test(u)), false); assertEquals(asked.every(u => /34\.05(?!\d)|lat=34\.05(?!\d)/.test(u)), true); assertEquals(/start=20241202&end=20261231/.test(asked.find(u => /power/.test(u))!), true);
});
