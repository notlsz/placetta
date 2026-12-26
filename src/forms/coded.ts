import { asPrinted } from "./printable";
import { writeAnswers, type FormMap, type Spot, type Writer } from "./boxes";

/* What a form's own code writes for a set of answers, and where: by its box map (./maps, ./boxes.ts), or by one of the two
   written out here (the SS-4 and CBP 5106). The filed PDF (./fill.ts), the form drawn as it's typed in the app
   (../sheet.ts) and the free plan's page (src/site/desk.ts) all run this, so none of them can say what the others don't.
   Pure: no PDF, no network, and none of the library's other forms along with it. */

type Put = { text: (name: string, v: string) => void; check: (name: string) => void };
const norm = (s: string) => s.trim().toLowerCase();
const yes = (v: string) => /^(y|yes|是|true)$/i.test(v.trim());
const no = (v: string) => /^(n|no|否|false)$/i.test(v.trim());
const SECRET = /\b\d{3}-?\d{2}-?\d{4}\b|\b9\d{2}-?[78]\d-?\d{4}\b/;   // SSN or ITIN shapes

/** A state or territory of the United States, by its name or its two letters. */
const US = /^(?:a[klrsz]|c[aot]|d[ce]|fl|g[au]|hi|i[adln]|k[sy]|la|m[adeinopst]|n[cdehjmvy]|o[hkr]|p[ar]|ri|s[cd]|t[nx]|ut|v[ait]|w[aivy]|alabama|alaska|american samoa|arizona|arkansas|california|colorado|connecticut|delaware|district of columbia|florida|georgia|guam|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new (?:hampshire|jersey|mexico|york)|north (?:carolina|dakota)|northern mariana islands|ohio|oklahoma|oregon|pennsylvania|puerto rico|rhode island|south (?:carolina|dakota)|tennessee|texas|(?:u\.?s\.? )?virgin islands|utah|vermont|(?:west )?virginia|washington(?:,? d\.?c\.?)?|wisconsin|wyoming)$/i;
/** IRS Form SS-4 (Rev. December 2026): every field name checked against the printed line it sits on. Its lines go by the
 *  ids accounts have had since the 2025 form: l7a is the responsible party's name, which the 2026 form has on line 7c, and
 *  l7b their number, now on 7d. Its own lines 7a and 7b are for an applicant who is a minor, and stay empty. */
function ss4(v: Record<string, string>, put: Put) {
  const P = "topmostSubform[0].Page1[0].";
  const T: Record<string, string> = { l1: "f1_2", l2: "f1_3", l5a: "f1_7", l5b: "f1_8", l6: "f1_9", l7a: "f1_11", l8b: "f1_13", l11: "f1_31", l12: "f1_32", l13: "f1_35", l15: "f1_36", l17: "f1_38", sign: "f1_44", phone: "f1_45" };
  for (const [k, f] of Object.entries(T)) if (v[k]) put.text(P + f + "[0]", v[k]);
  if (v.l4a) put.text(P + "Line4ReadOrder[0].f1_5[0]", v.l4a);
  if (v.l4b) put.text(P + "Line4ReadOrder[0].f1_6[0]", v.l4b);
  if (v.l7b && !SECRET.test(v.l7b)) put.text(P + "f1_12[0]", v.l7b);   // "Foreign" or an EIN; never an SSN or ITIN
  if (v.l8a) { if (yes(v.l8a)) put.check(P + "c1_2[0]"); else if (no(v.l8a)) put.check(P + "c1_2[1]"); }
  if (v.l8c) { if (yes(v.l8c)) put.check(P + "c1_3[0]"); else if (no(v.l8c)) put.check(P + "c1_3[1]"); }
  const e = norm(v.l9a ?? "");
  if (e.startsWith("partnership")) put.check(P + "c1_4[2]");
  else if (e.startsWith("corporation")) { put.check(P + "c1_4[4]"); const m = /(\d{4}[a-z-]*)/i.exec(v.l9a); put.text(P + "f1_17[0]", m ? m[1] : "1120"); }
  else if (e.startsWith("sole")) put.check(P + "c1_4[0]");
  else if (e) {
    const what = v.l9a.replace(/^other\s*[:(-]?\s*/i, "").replace(/\)$/, "").trim();
    // the instructions' own words for a company with one owner abroad, who files Form 5472 for it every year
    put.check(P + "c1_4[15]"); put.text(P + "f1_20[0]", /^foreign-owned u\.?s\.? disregarded entity$/i.test(what) ? "Foreign-owned U.S. disregarded entity-Form 5472" : what);
  }
  // 9b has a box for a state and one for a country ("N/A" goes in the first)
  if (v.l9b) put.text(P + (/^n\/?a$/i.test(v.l9b.trim()) || US.test(v.l9b.trim().replace(/^(?:the )?state of /i, "").replace(/,? *(?:u\.?s\.?a?\.?|united states)$/i, "")) ? "f1_22[0]" : "f1_23[0]"), v.l9b);
  // the type goes on the short blank beside the box (about 11 characters at its size, whole words) and runs on to the
  // line below; it used to be cut at 18 characters, which ran past the blank ("Started a new m" showed, "ilk" didn't)
  if (v.l10) {
    put.check(P + "c1_5[0]");
    const words = v.l10.trim().split(/\s+/);
    let first = "";
    while (words.length && (first ? first + " " + words[0] : words[0]).length <= 11) first = first ? first + " " + words.shift() : words.shift()!;
    if (first) put.text(P + "f1_24[0]", first);
    if (words.length) put.text(P + "f1_25[0]", words.join(" "));
  }
  const a = norm(v.l16 ?? "");
  const ACT: [RegExp, number][] = [[/health/, 0], [/agent|broker/, 1], [/construction/, 2], [/rental|leasing/, 3], [/transport|warehous/, 4], [/accommodation|food/, 5], [/wholesale/, 6], [/retail/, 7], [/real estate/, 8], [/manufactur/, 9], [/finance|insurance/, 10]];
  // "Other: ..." is Other, whatever words its activity holds ("Other: Food safety consulting" isn't food service)
  const hit = /^other\b/.test(a) ? undefined : ACT.find(([r]) => r.test(a));
  if (hit) put.check(P + `c1_7[${hit[1]}]`); else if (a) { put.check(P + "c1_7[11]"); put.text(P + "f1_37[0]", v.l16.replace(/^other\s*[:(-]?\s*/i, "")); }
  if (v.l18) { if (yes(v.l18)) put.check(P + "c1_8[0]"); else if (no(v.l18)) put.check(P + "c1_8[1]"); }
}

/** CBP Form 5106 (06/26): blocks 1 to 3, by the form's own field names. */
function cbp5106(v: Record<string, string>, put: Put) {
  const P0 = "topmostSubform[0].#subform[0].", P1 = "topmostSubform[0].#subform[1].";
  put.check(P0 + "ActionType[1]");   // notification of identification number
  if (v.c1a) put.text(P0 + "Importer[0]", v.c1a);
  const t = norm(v.c1b ?? "");
  if (t.includes("request")) put.check(P0 + "CBPReq[0]");
  else if (t.includes("ein") || v.c1bn) { put.check(P0 + "CheckIRS[0]"); if (v.c1bn && /^\d{2}-?\d{7}$/.test(v.c1bn.trim())) put.text(P0 + "IRS[0]", v.c1bn.trim()); }
  if (v.c1d) { put.check(P0 + "ONE_C[0]"); put.text(P0 + "DIVName[0]", v.c1d); }
  const co: Record<string, string> = { corporation: "Company[4]", partnership: "Company[0]", llc: "Company[1]", "sole proprietorship": "Company[2]" };
  const c = co[norm(v.c1g ?? "")]; if (c) put.check(P0 + c);
  const en: Record<string, string> = { "1-4 per year": "Entries[0]", "5-24 per year": "Entries[1]", "25 or more per year": "Entries[2]" };
  const n = en[norm(v.c1h ?? "")]; if (n) put.check(P0 + n);
  if (/importer/i.test(v.c1i ?? "")) put.check(P0 + "Utilized[4]");
  if (/consignee/i.test(v.c1i ?? "")) put.check(P0 + "Utilized[0]");
  const T0: Record<string, string> = { c2a1: "Address[0]", c2acity: "City[0]", c2ast: "State[0]", c2azip: "Zip[0]", c2aiso: "CountryISOCode[0]" };
  for (const [k, f] of Object.entries(T0)) if (v[k]) put.text(P0 + f, k === "c2a1" ? v[k].slice(0, 32) : k === "c2ast" ? v[k].slice(0, 2).toUpperCase() : v[k]);
  const ty: Record<string, string> = { "corporate office": "TypeofResidence[1]", warehouse: "TypeofResidence[2]", "retail location": "TypeofResidence[7]", "office building": "TypeofResidence[3]", "business service center": "TypeofResidence[4]" };
  const r = ty[norm(v.c2atype ?? "")]; if (r) put.check(P0 + r);
  const T1: Record<string, string> = { c2c: "PhoneNumber[0]", c2e: "Email[0]", c2f: "Website[0]", c3a: "BusinessDescription[0]", c3b: "NAICSCode[0]", c3c: "DUNSNumber[0]", c3e: "Year[0]", c3jpos: "CompanyPosition[1]", c3jlast: "Name[6]", c3jfirst: "Name[5]", c3jphone: "DirectPhoneNumber[1]", c3jmail: "DirectEmail[1]" };
  for (const [k, f] of Object.entries(T1)) if (v[k]) put.text(P1 + f, k === "c3b" ? v[k].replace(/\D/g, "").slice(0, 6) : k === "c3e" ? v[k].replace(/\D/g, "").slice(0, 4) : k === "c3jlast" || k === "c3jfirst" ? v[k].slice(0, 25) : v[k]);
}

const FILL = { ss4, cbp5106 };
export type Code = keyof typeof FILL;
/** The lines a code-filled form reads (by field id), and the answers it cuts to fit a box (the rest doesn't show). */
export const CODE_LINES: Record<Code, string[]> = {
  ss4: ["l1", "l2", "l4a", "l4b", "l5a", "l5b", "l6", "l7a", "l7b", "l8a", "l8b", "l8c", "l9a", "l9b", "l10", "l11", "l12", "l13", "l15", "l16", "l17", "l18", "sign", "phone"],
  cbp5106: ["c1a", "c1b", "c1bn", "c1d", "c1g", "c1h", "c1i", "c2a1", "c2acity", "c2ast", "c2azip", "c2aiso", "c2atype", "c2c", "c2e", "c2f", "c3a", "c3b", "c3c", "c3e", "c3jpos", "c3jlast", "c3jfirst", "c3jphone", "c3jmail"],
};
export const CODE_ROOM: Record<string, Record<string, number>> = { cbp5106: { c2a1: 32, c3jlast: 25, c3jfirst: 25 } };

/* ------------------------------ what each line writes ------------------------------ */

/** One thing a fill wrote on the form, with the line (field id) it came from (null: written every time, like the
 *  "new registration" box), and whether the PDF had that box (ok). The read-back checks each one (./readback.ts). */
export type Wrote = (
  | { kind: "text"; name: string; v: string }
  | { kind: "check"; name: string }
  | { kind: "radio"; name: string; v: string }
  | { kind: "choice"; name: string; v: string }
  | { kind: "draw"; at: Spot; v: string }
) & { id: string | null; ok?: boolean };
export type Sink = Required<Pick<Writer, "text" | "check" | "radio" | "choice">> & { draw?: Writer["draw"] };
/** How a form is filled: by its map, or by code. */
export type How = { map?: FormMap; code?: Code };

/** Runs a form's fill (its code, or its box map) into a sink. */
export function runInto(how: How, values: Record<string, string>, s: Sink): void {
  if (how.code) {
    // the PDF's boxes take Latin-1: curly quotes and dashes become straight ones, anything else it can't print is left out
    // (and what a keyboard types that it prints another way first: full-width digits, …, odd spaces: src/forms/printable.ts)
    const latin = (v: string) => asPrinted(v).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
    FILL[how.code](values, { text: (n, v) => { s.text(n, latin(v)); }, check: n => { s.check(n); } });
    return;
  }
  if (how.map) writeAnswers(how.map, values, s);
}
/** A sink that writes nothing (or passes through to the real one) and keeps a list of every write, in order. */
export function recorder(out: Wrote[], inner?: Sink): Sink {
  const rec = (w: Wrote, ok: boolean) => { out.push({ ...w, ok }); return ok; };
  return {
    text: (name, v) => rec({ kind: "text", name, v, id: null }, inner ? inner.text(name, v) : true),
    check: name => rec({ kind: "check", name, id: null }, inner ? inner.check(name) : true),
    radio: (name, v) => rec({ kind: "radio", name, v, id: null }, inner ? inner.radio(name, v) : true),
    choice: (name, v) => rec({ kind: "choice", name, v, id: null }, inner ? inner.choice(name, v) : true),
    draw: (at, v) => rec({ kind: "draw", at, v, id: null }, inner ? !!inner.draw?.(at, v) : true),
  };
}
/** Every write a fill makes, each with the line it came from. Worked out without a PDF: fill once with every answer,
 *  then once without each answer in turn; the writes that go away were that answer's. Works the same for the code
 *  fills (SS-4, CBP 5106) and the box maps, whatever splits or picks a line uses. */
export function traced(how: How, values: Record<string, string>): Wrote[] {
  const dry = (v: Record<string, string>) => { const out: Wrote[] = []; runInto(how, v, recorder(out)); return out; };
  const all = dry(values);
  const key = (x: Wrote) => JSON.stringify({ ...x, id: null, ok: null });
  const owner: (string | null)[] = all.map(() => null);
  for (const id of Object.keys(values)) {
    const rest = { ...values };
    delete rest[id];
    const left = new Map<string, number>();
    for (const x of dry(rest)) left.set(key(x), (left.get(key(x)) ?? 0) + 1);
    all.forEach((x, i) => { const k = key(x), n = left.get(k) ?? 0; if (n) left.set(k, n - 1); else owner[i] ??= id; });
  }
  return all.map((x, i) => ({ ...x, id: owner[i] }));
}
