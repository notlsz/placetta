// A store's hours in the shape each form's line asks (docs/AUTONOMY.md item 126, 2027-01-01). A store keeps its hours
// as one line: an app's periods ("MONDAY 11:00-22:00; TUESDAY 11:00-22:00", src/connectorFacts.ts placeFacts) or what
// the owner typed ("Tue-Sun 11am-10pm"). Most forms ask for the hours as one answer and take that line as written, but
// some ask them in a shape of their own: Denver's plan review one day a line from Sunday, Philadelphia's four parts
// (Mon-Thurs; Fri-Sat; Sun; days closed), Boston's food permit seven parts, California ABC-258 and Placer County one line
// a day, Montgomery County one time for every day or "Varies", Fort Worth one "open - close". Before, those lines took
// the one line as written (Denver, Fort Worth) or nothing at all (the rest), and the owner typed each by hand. Now the
// line is read into the week once and written in each line's own shape; a line the hours can't be read into (times
// with no am or pm, two periods where the line has room for one, a day said twice) is held, empty, for the owner, never
// guessed. Pure.

/** Minutes after midnight: open 0 to 1439, close 1 to 1440 (midnight), and a close at or before the open runs past midnight. */
export type Span = { open: number; close: number };
/** Sunday first, as the forms list them: each day's periods, none when closed. */
export type Week = Span[][];

const DAY_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAY_RE = "(sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:s|nesday)?|thu(?:r(?:s(?:day)?)?)?|fri(?:day)?|sat(?:urday)?)";
const dayOf = (t: string) => ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].indexOf(t.slice(0, 3).toLowerCase());

/** One time as it's written, or null: "11am", "11:30 PM", "22:00", "noon", "midnight". `mer` is its am or pm, if said. */
type T = { h: number; m: number; mer?: "a" | "p"; h24?: boolean; word?: "noon" | "midnight" };
const TIME = "(noon|midnight|\\d{1,2}(?::[0-5]\\d)?\\s*(?:a\\.?m\\.?|p\\.?m\\.?|a|p)?)";
function time(s: string): T | null {
  const t = s.trim().toLowerCase();
  if (t === "noon") return { h: 12, m: 0, mer: "p", word: "noon" };
  if (t === "midnight") return { h: 12, m: 0, mer: "a", word: "midnight" };
  const x = /^(\d{1,2})(?::(\d\d))?\s*(a|p)?/.exec(t.replace(/\./g, ""));
  if (!x) return null;
  const h = Number(x[1]), m = Number(x[2] ?? 0);
  if (h > 24 || (h === 24 && m) || m > 59) return null;
  return { h, m, ...(x[3] ? { mer: x[3] as "a" | "p" } : {}), ...(!x[3] && (h > 12 || h === 0 || /^0\d/.test(x[1]) || h === 24) ? { h24: true } : {}) };
}
const at = (t: T, mer: "a" | "p") => ((t.h % 12) + (mer === "p" ? 12 : 0)) * 60 + t.m;
/** Two times read as one period, or null when neither says which half of the day it is ("11 to 10"). One side's am or
 *  pm settles the other's the way people write it: "11-10pm" is 11am to 10pm, "5-9pm" 5pm to 9pm, "11am-2" 11am to 2pm. */
function span(a: T, b: T): Span | null {
  let o: number, c: number;
  if (a.h24 || b.h24) {
    if (a.mer || b.mer) return null;
    o = a.h * 60 + a.m; c = b.h * 60 + b.m;
  } else if (a.mer && b.mer) { o = at(a, a.mer); c = at(b, b.mer); }
  else if (b.mer) {
    const same = at(a, b.mer), other = at(a, b.mer === "a" ? "p" : "a"), end = at(b, b.mer);
    o = same < end ? same : other; c = end;
  } else if (a.mer) {
    o = at(a, a.mer);
    const same = at(b, a.mer), other = at(b, a.mer === "a" ? "p" : "a");
    c = same > o ? same : other;
  } else return null;
  if (o >= 1440) return null;
  if (c === 0 || c === 1440) c = 1440;
  if (b.word === "midnight") c = 1440;
  if (c === o) return null;
  return { open: o, close: c };
}

/** The store's hours read into the week, or null when any part can't be read. Days the line names get its periods,
 *  the ones it says closed none; a day it never names is closed, as the apps leave a closed day out and as "Tue-Sun"
 *  says Monday is. A line with no day at all ("11am-10pm") isn't read: it doesn't say which days. */
export function readWeek(hours: string | undefined): Week | null {
  const raw = String(hours ?? "").trim();
  if (!raw || raw.length > 300) return null;
  // an app's periods, one a day ("MONDAY 11:00-22:00"), where a period that closes the next day names both days
  // ("FRIDAY-SATURDAY 18:00-02:00", Google Business Profile's closeDay): that one is Friday's
  const app = raw.split(/\s*;\s*/);
  if (app.every(p => /^[A-Z]{3,9}(-[A-Z]{3,9})? \d\d:\d\d-\d\d:\d\d$/.test(p))) {
    const week: Week = [[], [], [], [], [], [], []];
    for (const p of app) {
      const [, d1, d2, o, c] = /^([A-Z]+)(?:-([A-Z]+))? (\d\d:\d\d)-(\d\d:\d\d)$/.exec(p)!;
      const i = dayOf(d1), j = d2 ? dayOf(d2) : i;
      const mins = (x: string) => Number(x.slice(0, 2)) * 60 + Number(x.slice(3));
      const s = mins(o) < 1440 && mins(c) <= 1440 && mins(c) !== mins(o) ? { open: mins(o), close: mins(c) || 1440 } : null;
      if (i < 0 || j < 0 || !s || (d2 && (j !== (i + 1) % 7 || s.close > s.open))) return null;
      week[i].push(s);
    }
    return tidy(week);
  }
  let t = raw.toLowerCase().replace(/[–—−]/g, "-").replace(/\b(through|thru|until|till|til)\b/g, "-").replace(/\bto\b/g, "-");
  t = t.replace(/\b(every ?day|daily|7 days( a week)?|all week|seven days( a week)?|mon-sun)\b/g, " sun-sat ");
  const week: (Span[] | null)[] = [null, null, null, null, null, null, null];
  const DAYS = new RegExp(`^\\s*${DAY_RE}\\b(?:\\s*-\\s*${DAY_RE}\\b)?`, "i");
  const SPANS = new RegExp(`^\\s*${TIME}\\s*-\\s*${TIME}`, "i");
  // the hours may come before their days too ("11am-10pm daily", "10am-4pm Sat, Sun"): `lead` holds them for the days after
  let days: number[] = [], spans: Span[] = [], closed = false, lead = false, rest = t;
  const flush = (): boolean => {
    for (const d of days) { if (week[d]) return false; week[d] = closed ? [] : spans; }
    days = []; spans = []; closed = false; lead = false;
    return true;
  };
  while ((rest = rest.replace(/^(?:[\s,;:&/]+|(?:and|open|from|hours|are|is)\b)+/, "")).length) {
    let m: RegExpExecArray | null;
    if ((m = DAYS.exec(rest))) {
      if ((spans.length || closed) && !lead && !flush()) return null;
      const a = dayOf(m[1]), b = m[2] ? dayOf(m[2]) : a;
      for (let d = a; ; d = (d + 1) % 7) { days.push(d); if (d === b) break; }
    } else if ((m = SPANS.exec(rest))) {
      const a = time(m[1]), b = time(m[2]), s = a && b ? span(a, b) : null;
      if (!s || closed) return null;
      if (lead && days.length && !flush()) return null;
      if (!days.length) lead = true;
      spans = [...spans, s];
    } else if ((m = /^closed\b/.exec(rest))) {
      if (!days.length || spans.length) return null;   // "closed Monday" or "9am-5pm closed" isn't read
      closed = true;
    } else return null;
    rest = rest.slice(m[0].length);
  }
  // days with no hours after them ("Mon-Fri"), or hours with no days ("11am-10pm"), say too little
  if (!days.length || (!spans.length && !closed)) { if (days.length || spans.length) return null; }
  else if (!flush()) return null;
  if (week.every(d => d === null)) return null;
  return tidy(week.map(d => d ?? []));
}
const tidy = (w: Week): Week => w.map(d => [...d].sort((a, b) => a.open - b.open));

/** 11am, 11:30pm, 12am for midnight: the short way the forms' own examples write a time ("10am-9pm"). */
const short = (m: number) => { const h = Math.floor(m / 60) % 24, n = m % 60; return `${h % 12 || 12}${n ? `:${String(n).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`; };
/** 11:00 AM, with the hour as the line's own example writes it: "09:00 PM" on ABC-258, "9:00 PM" on Montgomery County's. */
const clock = (m: number, pad: boolean) => { const h = Math.floor(m / 60) % 24, n = m % 60, hh = h % 12 || 12; return `${pad ? String(hh).padStart(2, "0") : hh}:${String(n).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
const same = (a: Span[], b: Span[]) => a.length === b.length && a.every((s, i) => s.open === b[i].open && s.close === b[i].close);
const one = (d: Span[]) => (d.length === 1 ? d[0] : null);

/** The shape a line asks the hours in, read from its label, or null for a line that asks them as one answer (or not at
 *  all). Only the labels the library's forms print, each from that form's own words. */
export type HoursShape =
  | { kind: "week"; sep: string; as: "dash" | "short" }   // Sunday to Saturday, in parts (Denver, Boston)
  | { kind: "phl" }                                     // Mon-Thurs; Fri-Sat; Sun; days closed (Philadelphia)
  | { kind: "day"; day: number; as: "pair" | "short" }   // one day's line (ABC-258 "opens; closes", Placer)
  | { kind: "every" }                                   // the same every day: "opening; closing", or "Varies" (Montgomery County)
  | { kind: "span" };                                   // one "open - close" (Fort Worth)
export function hoursShape(label: string): HoursShape | null {
  const l = label.replace(/^line [\w.-]+:\s*/i, "");
  if (/\b(patio|sidewalk|staff|employee|breakfast|lunch|dinner|delivery|construction)\b/i.test(l)) return null;
  if (/sunday to saturday,? one day (per|a) line/i.test(l)) return { kind: "week", sep: "; ", as: "dash" };
  if (/sunday to saturday,? separated by semicolons/i.test(l)) return { kind: "week", sep: "; ", as: "short" };
  if (/mon-?thurs?;\s*fri-?sat;\s*sun;\s*days closed/i.test(l)) return { kind: "phl" };
  const d = new RegExp(`^\\s*(?:hours on ${DAY_RE}\\s*$|${DAY_RE} operating hours: opens; closes)`, "i").exec(l);
  if (d) return d[1] ? { kind: "day", day: dayOf(d[1]), as: "short" } : { kind: "day", day: dayOf(d[2]), as: "pair" };
  if (/same every day: .opening; closing./i.test(l)) return { kind: "every" };
  if (/^hours of operation: .open - close.\s*$/i.test(l)) return { kind: "span" };
  return null;
}

/** The store's hours written in the line's shape, or null when they can't be (held for the owner). */
export function hoursInShape(shape: HoursShape, hours: string | undefined): string | null {
  const w = readWeek(hours);
  if (!w) return null;
  // a time with minutes can't go on a line the form splits at its " - " and colon (Denver's, Fort Worth's boxes)
  const dash = (d: Span[]) => { if (!d.length) return "Closed"; const s = one(d); return s && s.open % 60 === 0 && s.close % 60 === 0 ? `${short(s.open)} - ${short(s.close)}` : null; };
  const shortDay = (d: Span[]) => (d.length ? (one(d) ? `${short(d[0].open)}-${short(d[0].close)}` : null) : "Closed");
  switch (shape.kind) {
    case "week": {
      const parts = w.map(shape.as === "dash" ? dash : shortDay);
      return parts.every(p => p !== null) ? parts.join(shape.sep) : null;
    }
    case "day": {
      const d = w[shape.day];
      if (!d.length) return "Closed";
      const s = one(d);
      return !s ? null : shape.as === "pair" ? `${clock(s.open, true)}; ${clock(s.close, true)}` : `${short(s.open)}-${short(s.close)}`;
    }
    case "phl": {
      // each part one period for every open day in it, or Closed when all of them are; the last part names the days closed
      const part = (ds: number[]) => {
        const open = ds.filter(i => w[i].length);
        if (!open.length) return "Closed";
        if (open.length !== ds.length || !open.every(i => same(w[i], w[open[0]]))) return null;
        return shortDay(w[open[0]]);
      };
      const parts = [part([1, 2, 3, 4]), part([5, 6]), part([0])];
      const shut = [1, 2, 3, 4, 5, 6, 0].filter(i => !w[i].length).map(i => DAY_EN[i]);
      return parts.every(p => p !== null) ? [...parts, shut.length ? shut.join(", ") : "None"].join("; ") : null;
    }
    case "every": {
      if (w.every(d => d.length === 1 && same(d, w[0]))) return `${clock(w[0][0].open, false)}; ${clock(w[0][0].close, false)}`;
      return "Varies";
    }
    case "span": {
      const open = w.filter(d => d.length);
      return open.length && open.every(d => same(d, open[0])) ? dash(open[0]) : null;
    }
  }
}
