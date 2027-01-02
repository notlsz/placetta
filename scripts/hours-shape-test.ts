/* The store's hours in the shape each form's line asks (src/hoursShape.ts, docs/AUTONOMY.md item 126): read into the
   week once, written as Denver's one day a line, Philadelphia's four parts, Boston's seven, ABC-258's and Placer's one
   line a day, Montgomery County's one time or "Varies" and Fort Worth's "open - close", and held where they can't be.
   Run from scripts/connector-facts-test.ts. */
import { B } from "../src/bi";
import { readWeek, hoursShape, hoursInShape } from "../src/hoursShape";
import { hoursFor, placeFacts, placeFills, storeLines } from "../src/connectorFacts";
import { contactSet } from "../src/storeContact";
import { pick } from "../src/forms/boxes";
import { contactLines } from "../src/replicate";
import type { Workspace } from "../src/model";
import den from "../src/forms/maps/den-plan-review.json";
import phl from "../src/forms/maps/phl-plan-review.json";
import abc from "../src/forms/maps/ca-abc-258.json";
import bos from "../src/forms/maps/bos-food-permit.json";
import pla from "../src/forms/maps/pla-food-permit.json";
import moco from "../src/forms/maps/moco-food-license.json";
import ftw from "../src/forms/maps/ftw-co.json";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;
type MapJson = { lines: { id: string; en: string }[]; boxes?: Record<string, { pick?: string }[]> };
const line = (m: unknown, id: string) => (m as MapJson).lines.find(l => l.id === id)!.en;
const picks = (m: unknown, id: string) => ((m as MapJson).boxes?.[id] ?? []).map(b => b.pick).filter((p): p is string => !!p);

export function hoursShapeTests(ok: Ok, eq: Eq) {
  console.log("\n# The store's hours in each line's own shape");
  const wk = (h: string) => readWeek(h)?.map(d => d.map(s => `${s.open}-${s.close}`).join("+"));
  const SQ = "MONDAY 11:00-22:00; TUESDAY 11:00-22:00; WEDNESDAY 11:00-22:00; THURSDAY 11:00-22:00; FRIDAY 11:00-23:00; SATURDAY 11:00-23:00";
  eq(wk(SQ), ["", "660-1320", "660-1320", "660-1320", "660-1320", "660-1380", "660-1380"], "an app's periods, Sunday first, and the day it leaves out is closed");
  eq(wk("Tue-Sun 11am-10pm"), ["660-1320", "", "660-1320", "660-1320", "660-1320", "660-1320", "660-1320"], "a range of days the owner typed, and the day it leaves out closed");
  eq(wk("Mon to Fri 9am to 5pm, Sat 10am-4pm, Sun closed"), ["", "540-1020", "540-1020", "540-1020", "540-1020", "540-1020", "600-960"], "words between the days and the times, and a day said closed");
  eq([wk("11am-10pm daily"), wk("Daily 11:00 AM - 10:00 PM")].map(x => x?.[0]), ["660-1320", "660-1320"], "every day, before or after the times");
  eq(wk("Mon-Thu 11-10pm, Fri-Sat 11am-midnight"), ["", "660-1320", "660-1320", "660-1320", "660-1320", "660-1440", "660-1440"], "one side's pm settles the other's, and midnight closes the day");
  eq(wk("FRIDAY-SATURDAY 18:00-02:00"), ["", "", "", "", "", "1080-120", ""], "a period that closes the next morning is the day it opens");
  eq(wk("Mon-Fri 11am-2pm, 5pm-10pm; Sat-Sun 10am-10pm")?.[1], "660-840+1020-1320", "two periods in one day");
  eq([wk("Tue to Sun 11 to 10"), wk("11am-10pm"), wk("Mon-Fri"), wk("Mon-Sun 11am-10pm, Fri 11am-11pm"), wk("open late"), wk("周二至周日 11:00-22:00"), wk("")],
    [undefined, undefined, undefined, undefined, undefined, undefined, undefined], "never guessed: times with no am or pm, hours with no days, days with no hours, a day said twice, words, a script it doesn't read, nothing");

  // each form's own line, as the library holds it, is read as its shape
  const L = { den: line(den, "hours"), phl: line(phl, "hours"), bos: line(bos, "hours"), abc: line(abc, "monday"), abcSun: line(abc, "sunday"), pla: line(pla, "hours_friday"), moco: line(moco, "hours"), ftw: line(ftw, "hours") };
  eq(Object.fromEntries(Object.entries(L).map(([k, l]) => [k, hoursShape(l)?.kind ?? null])), { den: "week", phl: "phl", bos: "week", abc: "day", abcSun: "day", pla: "day", moco: "every", ftw: "span" }, "each of the seven forms' hours lines is read as its own shape");
  eq([hoursShape(line(abc, "lunch_hours")), hoursShape("Patio: hours of operation"), hoursShape("Days and hours of operation"), hoursShape("Staff hours on Monday")], [null, null, null, null], "a meal's hours, a patio's, one answer for the week and staff hours have no shape of their own");
  const as = (l: string, h: string) => hoursInShape(hoursShape(l)!, h);
  eq(as(L.den, SQ), "Closed; 11am - 10pm; 11am - 10pm; 11am - 10pm; 11am - 10pm; 11am - 11pm; 11am - 11pm", "Denver: Sunday to Saturday, \"open - close\" or \"Closed\"");
  eq(as(L.bos, SQ), "Closed; 11am-10pm; 11am-10pm; 11am-10pm; 11am-10pm; 11am-11pm; 11am-11pm", "Boston: seven parts as its hint writes them");
  eq(as(L.phl, SQ), "11am-10pm; 11am-11pm; Closed; Sunday", "Philadelphia: Mon-Thurs; Fri-Sat; Sun; the days closed");
  eq(as(L.phl, "Daily 10am-9pm"), "10am-9pm; 10am-9pm; 10am-9pm; None", "and None when no day is");
  eq([as(L.abc, SQ), as(L.abcSun, SQ), as(L.pla, SQ)], ["11:00 AM; 10:00 PM", "Closed", "11am-11pm"], "ABC-258's day lines as its example writes them, and Placer's Friday");
  eq([as(L.moco, "Daily 11am-9pm"), as(L.moco, SQ)], ["11:00 AM; 9:00 PM", "Varies"], "Montgomery County: one time when every day is the same, else Varies");
  eq([as(L.ftw, "Tue-Sun 7am-3pm"), as(L.ftw, SQ)], ["7am - 3pm", null], "Fort Worth: one \"open - close\" when every open day has it, else held");
  eq([as(L.phl, "Mon-Wed 11am-10pm, Thu-Sat 11am-11pm"), as(L.den, "Mon-Sun 11:30am-10pm"), as(L.abc, "Mon-Fri 11am-2pm, 5pm-10pm; Sat-Sun 10am-10pm"), as(L.den, "Tue to Sun 11 to 10")],
    [null, null, null, null], "held when a part's days differ, a time has minutes its boxes would cut at the colon, a day has two periods, or the hours can't be read");

  // what is written is what the form's own boxes take
  const d = as(L.den, SQ)!;
  eq(picks(den, "hours").slice(0, 4).map(p => pick(d, p)), ["Closed", "", "11am", "10pm"], "Denver's Sun and Mon boxes take each day's open and close");
  const p = as(L.phl, SQ)!;
  eq(picks(phl, "hours").map(x => pick(p, x)), ["11am-10pm", "11am-11pm", "Closed", "Sunday"], "Philadelphia's four boxes take their four parts");
  eq(picks(abc, "monday").map(x => pick(as(L.abc, SQ)!, x)), ["11:00 AM", "10:00 PM"], "ABC-258's From and To boxes");
  eq(picks(moco, "hours").map(x => pick(as(L.moco, "Daily 11am-9pm")!, x)), ["11:00 AM", "9:00 PM"], "Montgomery County's From and To");

  // the store's lines on its forms
  eq([hoursFor("Line 7: Hours of operation", "Tue-Sun 11am-10pm"), hoursFor(L.abc, "Tue-Sun 11am-10pm"), hoursFor(L.abc, "Mon 11 to 10"), hoursFor("Staff work hours", "x"), hoursFor("Business phone", "x")],
    ["Tue-Sun 11am-10pm", "Closed", null, undefined, undefined], "one answer takes the line as written, a shape its own, held or not the store's hours at all");
  const f = (id: string, en: string, value = "") => ({ id, label: B(en, en), value });
  const store = { id: "den", name: B("Denver", "丹佛"), address: "1600 Blake St, Denver, CO 80202", stage: "open", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: ["plan", "abc", "phl"] };
  const w = { stores: [store], apps: [
    { id: "plan", name: B("Plan review", "平面审查"), status: "draft", checklist: [], fields: [f("hours", L.den), f("one", "Days and hours of operation")] },
    { id: "abc", name: B("ABC-258", "ABC-258"), status: "draft", checklist: [], fields: [f("sunday", L.abcSun), f("monday", L.abc), f("lunch", line(abc, "lunch_hours"))] },
    { id: "phl", name: B("Plan review", "平面审查"), status: "draft", checklist: [], fields: [f("hours", L.phl)] },
  ], audit: [], meta: {} } as unknown as Workspace;
  const facts = placeFacts(w, [{ source: "Square", name: "Moonleaf Denver", address: { line1: "1600 Blake St", city: "Denver", state: "CO", zip: "80202" }, hours: SQ.split("; ") }]);
  const { ws } = placeFills(w, facts);
  const v = (x: Workspace, a: string, id: string) => x.apps.find(y => y.id === a)!.fields.find(y => y.id === id)!;
  eq([v(ws, "plan", "hours").value, v(ws, "plan", "hours").from?.en], [as(L.den, SQ), "From Square"], "Square's hours go on Denver's line one day a line, with Square beside them");
  eq([v(ws, "abc", "sunday").value, v(ws, "abc", "monday").value, v(ws, "abc", "lunch").value], ["Closed", "11:00 AM; 10:00 PM", ""], "ABC-258's Sunday and Monday lines fill, its lunch hours don't");
  eq([v(ws, "phl", "hours").value, v(ws, "plan", "one").value], ["11am-10pm; 11am-11pm; Closed; Sunday", SQ], "Philadelphia's four parts; a line that asks one answer takes the hours as written");
  const held = storeLines({ ...w, stores: [{ ...store, hours: "Tue to Sun 11 to 10" }] } as unknown as Workspace).ws;
  eq([v(held, "plan", "hours").value, v(held, "abc", "monday").value, v(held, "plan", "one").value], ["", "", "Tue to Sun 11 to 10"], "hours with no am or pm hold the shaped lines empty for the owner, and still fill the one-answer line");

  // the owner's new hours reach every shaped line the old ones filled, and clear the ones they can't be read into
  const moved = contactSet(ws, "den", "hours", "Daily 10am-9pm");
  eq([v(moved.ws, "plan", "hours").value, v(moved.ws, "abc", "sunday").value, v(moved.ws, "phl", "hours").value, v(moved.ws, "plan", "hours").from?.en], ["10am - 9pm; 10am - 9pm; 10am - 9pm; 10am - 9pm; 10am - 9pm; 10am - 9pm; 10am - 9pm", "10:00 AM; 09:00 PM", "10am-9pm; 10am-9pm; 10am-9pm; None", "From Stores"], "the owner's hours on the store's page change each shaped line in its own shape");
  const vague = contactSet(ws, "den", "hours", "Mon-Sun 11 to 10");
  eq([v(vague.ws, "plan", "hours").value, v(vague.ws, "abc", "monday").value, v(vague.ws, "plan", "one").value], ["", "", "Mon-Sun 11 to 10"], "hours that can't be read empty the shaped lines the old ones filled, never leave the old ones there");
  const typed = { ...ws, apps: ws.apps.map(a => a.id === "abc" ? { ...a, fields: a.fields.map(x => x.id === "monday" ? { ...x, value: "08:00 AM; 02:00 PM", from: undefined } : x) } : a) } as Workspace;
  eq(v(contactSet(typed, "den", "hours", "Daily 10am-9pm").ws, "abc", "monday").value, "08:00 AM; 02:00 PM", "a day line someone typed stays");

  // a copy's sheet asks the hours where its only hours lines are shaped ones (item 125's asksContact)
  const only = (en: string) => contactLines([{ id: "x", name: B("x", "x"), status: "draft", checklist: [], fields: [f("h", en)] }] as unknown as Workspace["apps"]);
  eq([only(L.abc), only(L.phl), only(L.bos), only(line(abc, "lunch_hours"))], [["hours"], ["hours"], ["hours"], []], "a new place's sheet asks its hours where ABC-258's, Philadelphia's or Boston's lines ask them, not for a meal's hours");
}
