import { cleanPlaceName } from "./appWords";
import type { Bi } from "./bi";
import type { FoundPlace, Workspace } from "./model";
import { premisesValue } from "./premisesLine";
import { addressAs } from "./addressAsked";
import { hasLineRead, readLineValue } from "./forms/lineReads";
import { hoursInShape, hoursShape } from "./hoursShape";

/* What a connected app's record means for licenses. A generic connector (Claude's, ChatGPT's, Zapier's) hands the model a
   location or a company record and leaves it there; it doesn't know that a store's address is the address on its health
   permit, its sign permit and its sales tax registration, or that a legal name that differs from the entity on file
   stops a filing. This maps each record the business's own apps keep (Google Business Profile, Clover, Shopify, Square,
   Xero) onto Placetta's records, with the app's own words quoted:
     a location     matched to a store by its street address (number, street, ZIP); then its address, phone and hours
                    against the store record and against every address line on that store's applications. A location
                    that matches no store is a store to add.
     a company      its legal name against the legal entities on file.
   Each fact says what to do: nothing (it matches), fill (Placetta's record is empty there), or check (the app and the
   record disagree, and which application lines carry the other value). What fills an empty place is put there without a
   question (placeFills: the store's phone and hours, and the empty phone, hours and address lines on its open
   applications, each marked with the app it came from); a record that disagrees is never overwritten on the app's say-so,
   and a location that matches no store is offered, not added (add_store). Pure: the server's connected_locations tool,
   the app's read when a location app connects (src/placesOnConnect.ts) and the tests share it. */

export type PlaceRecord = { source: string; id?: string; name: string; address: { line1: string; line2?: string; city: string; state: string; zip: string; country?: string }; phone?: string; hours?: string[];
  /** the app lists live music for the place (Google Business Profile's "has_live_music"): the city's entertainment permit (src/plan/showsStep.ts) */
  live_music?: boolean };
export type CompanyRecord = { source: string; name: string; legal_name?: string; addresses?: { kind: string; line1: string; city: string; state: string; zip: string }[] };

export type Fact = {
  /** what the fact is about */
  kind: "store_address" | "store_phone" | "store_hours" | "store_shows" | "new_store" | "legal_name";
  /** the store it was matched to, if one */
  store?: { id: string; name: string };
  /** the app's value, and its own words (the record as the app returned it, quoted) */
  value: string;
  quote: string;
  source: string;
  /** matches: the record already says it; fill: the record is empty there; check: they disagree; follow: they
   *  disagree, and the record's phone or hours came from this same app with nobody typing it, so the app's newer value
   *  replaces it (src/placesFollow.ts, docs/AUTONOMY.md item 114) */
  status: "matches" | "fill" | "check" | "follow";
  /** what Placetta's record says, when it differs */
  record?: string;
  /** applications whose address lines say something else (each with the line's own words) */
  affects?: { application: string; name: string; line: string; says: string }[];
  /** a store_address the record writes differently: the app's town (its city or ZIP) is the store's, so settling it on
   *  the store's page corrects the record, never moves the store (item 82) */
  town?: boolean;
  /** the change to propose, for a person to confirm in the app */
  propose?: { tool: "add_store" | "edit_workspace" | "remember"; input: Record<string, unknown> };
  /** a new_store the app keeps with a town and no street, so it can't be a store's address as it is */
  noStreet?: boolean;
};

/* ------------------------------ addresses ------------------------------ */

const ABBR: [RegExp, string][] = [
  [/\bstreet\b/g, "st"], [/\bavenue\b/g, "ave"], [/\broad\b/g, "rd"], [/\bboulevard\b/g, "blvd"], [/\bdrive\b/g, "dr"], [/\blane\b/g, "ln"],
  [/\bplace\b/g, "pl"], [/\bcourt\b/g, "ct"], [/\bparkway\b/g, "pkwy"], [/\bhighway\b/g, "hwy"], [/\bsuite\b|\bste\b|#/g, "ste"],
  [/\bnorth\b/g, "n"], [/\bsouth\b/g, "s"], [/\beast\b/g, "e"], [/\bwest\b/g, "w"], [/\bfirst\b/g, "1st"], [/\bsecond\b/g, "2nd"], [/\bthird\b/g, "3rd"],
];
/** An address as words to compare: lower case, the usual abbreviations, no punctuation. */
export function addrKey(s: string): string {
  let t = ` ${String(s ?? "").toLowerCase().replace(/[.,]/g, " ")} `;
  for (const [re, to] of ABBR) t = t.replace(re, to);
  return t.replace(/[^a-z0-9- ]+/g, " ").replace(/\s+/g, " ").trim();
}
/** The parts that decide whether two addresses are the same place: the street number, the street's first word, the ZIP. */
function addrCore(s: string): { num: string; street: string; zip: string } {
  const k = addrKey(s);
  const num = /(?:^| )(\d+(?:-\d+)?[a-z]?)(?= )/.exec(` ${k} `)?.[1] ?? "";
  const after = num ? k.slice(k.indexOf(num) + num.length).trim().split(" ") : [];
  const street = after.find(w => !/^(n|s|e|w)$/.test(w)) ?? "";
  const zip = /\b(\d{5})(?:-\d{4})?\b(?!.*\b\d{5}\b)/.exec(k)?.[1] ?? "";
  return { num, street, zip };
}
const oneLine = (a: PlaceRecord["address"]) => [a.line1, a.line2, [a.city, [a.state, a.zip].map(x => x?.trim()).filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean).join(", ");
/** Same place: the same street number and street, and the same ZIP when both have one. */
export function samePlace(a: string, b: string): boolean {
  const x = addrCore(a), y = addrCore(b);
  return !!x.num && x.num === y.num && !!x.street && x.street === y.street && (!x.zip || !y.zip || x.zip === y.zip);
}
/** Whether a store's phone or hours follows what an app now says (docs/AUTONOMY.md item 114, 2026-12-27): the value on
 *  the store came from that same app (phoneFrom, hoursFrom: a value the owner typed or Odelia wrote from their words has
 *  none), and the owner never kept the record over this very value. Anything else that differs stays a question. */
export function follows(st: { phoneFrom?: string; hoursFrom?: string; contactKept?: string[] }, what: "phone" | "hours", source: string, value: string): boolean {
  const from = what === "phone" ? st.phoneFrom : st.hoursFrom;
  return !!from && from === source && !(st.contactKept ?? []).includes(keptKey(what, source, value));
}
/** The same place, or the same address letter for letter where neither has a US street number ("上海市南京西路1266号"). */
export function sameSpot(a: string, b: string): boolean {
  const k = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return samePlace(a, b) || (!!k(a) && k(a) === k(b));
}
/** The locations a connected app has that wait on Stores for the owner's tap (src/placesFound.ts, docs/AUTONOMY.md item
 *  89): not one that is a store now, nor one the owner said isn't a store. */
export function placesWaiting(w: Pick<Workspace, "stores" | "meta">): FoundPlace[] {
  const gone = [...(w.stores ?? []).map(s => s.address), ...(w.meta?.placesNot ?? [])];
  return (w.meta?.placesFound ?? []).filter(p => !gone.some(a => sameSpot(a, p.address)));
}
const ADDRESS_LINE = /\b(address|street|location|premises)\b|地址/i;

/* ------------------------------ locations ------------------------------ */

/** Each location the business's apps keep, as facts about its stores and their applications. */
export function placeFacts(w: Pick<Workspace, "stores" | "apps">, places: PlaceRecord[]): Fact[] {
  const stores = w.stores ?? [];
  const out: Fact[] = [];
  for (const p of places.slice(0, 60)) {
    const full = oneLine(p.address);
    // the name as the app keeps it, checked as a place's name (src/appWords.ts); the street when it isn't one
    const name = cleanPlaceName(p.name) || p.address.line1.trim().slice(0, 80);
    const quote = `${p.source}: ${name}, ${full}${p.phone ? `, ${p.phone}` : ""}`.slice(0, 300);
    const st = stores.find(s => s.address && samePlace(s.address, full));
    if (!st) {
      // the app's own phone and hours go with the proposal, and the app beside them (docs/AUTONOMY.md item 83): the store
      // holds them from its first moment, "From Square" on its page, not as the owner's words, and no second read waits
      const abroad = !!p.address.country && !/^(us|usa|united states)$/i.test(p.address.country.trim());
      const phone = p.phone?.trim().slice(0, 40), hours = p.hours?.length ? p.hours.join("; ").slice(0, 300) : "";
      out.push({ kind: "new_store", value: full, quote, source: p.source, status: "fill", ...(p.address.line1.trim() ? {} : { noStreet: true }), propose: { tool: "add_store", input: { name, address: full,
        ...(p.address.city?.trim() ? { city: p.address.city.trim() } : {}), ...(abroad ? { country: p.address.country!.trim() } : p.address.state?.trim() ? { state: p.address.state.trim() } : {}),
        ...(phone ? { phone } : {}), ...(hours ? { hours } : {}), ...(phone || hours ? { from: p.source } : {}) } } });
      continue;
    }
    const store = { id: st.id, name: st.name.en };
    // the address: the store record, then each address line on its applications
    const affects = (w.apps ?? []).filter(a => (st.apps ?? []).includes(a.id)).flatMap(a => (a.fields ?? [])
      .filter(f => (ADDRESS_LINE.test(f.label.en) || ADDRESS_LINE.test(f.id)) && !NOT_PLACE.test(f.label.en) && !NOT_THIS_STORE.test(f.label.en) && /\d/.test(f.value) && samePlace(f.value, full) === false && !!addrCore(f.value).num)
      .map(f => ({ application: a.id, name: a.name.en, line: f.label.en, says: f.value.slice(0, 160) })));
    // the same town: the app's ZIP is the record's, or (with no ZIP on one side) the record names the app's city and state
    const recZip = addrCore(st.address).zip, rk = ` ${addrKey(st.address)} `;
    const town = recZip && p.address.zip ? recZip === addrCore(p.address.zip).zip : rk.includes(` ${addrKey(p.address.city)} `) && rk.includes(` ${addrKey(p.address.state)} `);
    // the same street and suite in another town (no ZIP on the record to tell them apart) is not the same record
    const recordSame = addrKey(st.address) === addrKey(full) || (sameSuite(st.address, full) && town);
    out.push({ kind: "store_address", store, value: full, quote, source: p.source, status: recordSame && !affects.length ? "matches" : "check",
      ...(recordSame ? {} : { record: st.address, town }), ...(affects.length ? { affects } : {}) });
    // the phone and hours go on the store record (placeFills); one that says something else is a question, never overwritten
    if (p.phone) {
      const phone = p.phone.trim().slice(0, 40);
      out.push({ kind: "store_phone", store, value: phone, quote, source: p.source, ...(!st.phone ? { status: "fill" as const } : samePhone(st.phone, phone) ? { status: "matches" as const } : { status: follows(st, "phone", p.source, phone) ? "follow" as const : "check" as const, record: st.phone }) });
    }
    if (p.hours?.length) {
      const hours = p.hours.join("; ").slice(0, 300);
      out.push({ kind: "store_hours", store, value: hours, quote: `${p.source}: ${hours}`.slice(0, 300), source: p.source, ...(!st.hours ? { status: "fill" as const } : st.hours.trim() === hours.trim() ? { status: "matches" as const } : { status: follows(st, "hours", p.source, hours) ? "follow" as const : "check" as const, record: st.hours }) });
    }
    // live music the app lists for the place goes on the store (placeFills), the step it brings follows (src/plan/showsStep.ts);
    // only a yes is carried: an app that says nothing, or no, takes nothing away
    if (p.live_music === true) out.push({ kind: "store_shows", store, value: "Live music", quote: `${p.source}: Live music`, source: p.source, status: st.liveMusic ? "matches" : "fill" });
  }
  return out;
}
/** The same street address with only the suite written differently ("Suite 3" and "#3"). */
function sameSuite(a: string, b: string): boolean {
  if (!samePlace(a, b)) return false;
  const ste = (s: string) => /\bste (\w+)/.exec(addrKey(s))?.[1] ?? "";
  return ste(a) === ste(b);
}

/** The same number written two ways ("(718) 555-0100" and "+1 718-555-0100"): the last ten digits. */
export function samePhone(a: string, b: string): boolean {
  const d = (s: string) => s.replace(/\D/g, "").slice(-10);
  return d(a).length >= 7 && d(a) === d(b);
}

/* --------------------------- filled, no question --------------------------- */

/** A form line that asks for the store's own phone: not a person's (an owner's, a home, cell or emergency number), not a fax. */
export const PHONE_LINE = /\b(phone|telephone|tel)\b|电话/i;
export const NOT_STORE_PHONE = /\b(owner|officer|member|partner|applicant|contact person|manager|agent|preparer|home|personal|residen\w*|cell|mobile|fax|emergency|after.?hours|24.?hour)\b|传真|手机|紧急/i;
/** A form's line that asks another person's or firm's phone, or a name beside it, so the store's number never goes
 *  there (item 102, 2026-12-24: "Contractor: Name, ..., Phone Number", "Bookkeeper/accountant address and phone",
 *  "Signer's phone" took the store's number). A remembered fact's label keeps NOT_STORE_PHONE: factStores says whose. */
export const NOT_FORM_PHONE = /\b(contact|contractor|architect|engineer|design\w*|bookkeeper|accountant|signer|signing|submitting|landlord|tenant|inspector|books|lender|attorney|insurance|name)\b/i;
export const notStorePhoneLine = (label: string) => NOT_STORE_PHONE.test(label) || NOT_FORM_PHONE.test(label);
/** A line that asks when the store is open: not staff, delivery or construction hours. */
export const HOURS_LINE = /hours of operation|operating hours|business hours|opening hours|hours open|days and hours|hours of business|营业时间/i;
export const NOT_STORE_HOURS = /\b(employee|staff|work(ing)? hours|delivery|construction|loading)\b/i;
/** A form's line that asks more than the week's hours, or one day's, or one time of it (item 102: "describe your
 *  operations (include business hours)", "Hours of Operation: Open: Opening time", "Patio hours of operation"). */
export const NOT_FORM_HOURS = /\b(describ\w*|patio|sidewalk|menu|present|change of|(opening|closing) time|(mon|tues|wednes|thurs|fri|satur|sun)day operating hours|mon\w*thurs)\b|:\s*(open|closed?|to)\s*$/i;
export const notStoreHoursLine = (label: string) => NOT_STORE_HOURS.test(label) || NOT_FORM_HOURS.test(label);
/** What a line that asks for the store's hours takes (docs/AUTONOMY.md item 126): the hours in the line's own shape
 *  (Denver's one day a line, Philadelphia's four parts, ABC-258's Monday line, src/hoursShape.ts), the one line as
 *  written where the line asks them as one answer, or null to hold it when the hours can't be read into its shape (or
 *  there are none). Undefined for a line that doesn't ask the store's hours. */
export function hoursFor(label: string, hours: string | undefined): string | null | undefined {
  const shape = hoursShape(label);
  if (shape) return NOT_STORE_HOURS.test(label) ? undefined : hoursInShape(shape, hours);
  if (!HOURS_LINE.test(label) || notStoreHoursLine(label)) return undefined;
  return hours?.trim() ? hours : null;
}
/** A line that asks for the store's hours, in one answer or in a shape of its own. */
export const asksStoreHours = (label: string) => hoursFor(label, undefined) !== undefined;
/** A line that asks where the store is (the business's own premises), not a mailing, home or agent's address. */
export const PLACE_LINE = /\b(business|physical|street|premises|location|store|site|establishment|facility)\b.*\baddress\b|\baddress\b.*\b(business|physical|premises|location|store|site|establishment|facility)\b|^(line [\w.-]+:\s*)?address$|经营地址|营业地址/i;
export const NOT_PLACE = new RegExp("mailing|agent|registered office|home|residen|books|records|owner|billing|previous|prior"
  // people, banks and other places the agencies' forms ask about ("Managers, one per line: 'name, business address'"), a
  // question about an address, and an email, web or phone line (2026-12-21, read across the library's own lines)
  + "|attorney|\\bmanagers?\\b|\\bpersons?\\b|\\bbank\\b|transferor|assessor|secondary|one per line|\\beach\\b|\\bother\\b|\\bproof\\b|floor plan|\\?|^[^,;]*\\b(e-?mail|web ?site|phone)\\b", "i");
/** A premises line that asks for more than the address (a name, a phone, a legal description beside it): the address
 *  alone would leave the rest out, so it's never put there for the owner. "Street number and name" is only an address. */
export const MORE_THAN_PLACE = (label: string) => /\bname\b|phone|e-?mail|signed|legal description/i.test(label.replace(/\bnumbers? (and|&) (street )?name\b/gi, ""));
/** Applications still being put together: a line is filled there, never on one filed, approved or waiting for approval. */
export const OPEN = new Set(["draft", "needs", "todo", "waiting"]);

/** A premises line that names an office, a kitchen or a plant of its own, which needn't be the store's. */
const NOT_THIS_STORE = /principal|\boffice\b|head ?quarters?|corporate|commissary|warehouse|storage|supplier|manufactur|landlord|contractor/i;
/** A line that asks where this store is, and nothing else's place. */
export const storeLine = (f: { id: string; label: { en: string } }) => (f.id === "premises" || PLACE_LINE.test(f.label.en)) && !NOT_PLACE.test(f.label.en) && !NOT_THIS_STORE.test(f.label.en);
export type AwayLine = { application: string; field: string; line: string; says: string; store: { id: string; name: Bi; address: string };
  /** the line asks for the address and nothing more, so the store's can take its place in one tap */
  whole: boolean;
  /** a line that asks for more than the address: the whole line from the record (name, address, phone in its order),
   *  when every part is on file, for the same one tap (item 96) */
  as?: string;
  /** open: still being put together; ready: waiting for the owner's approval; filed: with the agency, or approved */
  at: "open" | "ready" | "filed" };
/** The key of a form line the owner kept as it is: this application, the place it says, against this store address, so a
 *  new address on either side is raised again. */
export const awayKey = (app: string, says: string, address: string) => `line:${app}:${addrKey(says).slice(0, 80)}:${addrKey(address).slice(0, 80)}`;
/** Each line of a store's application that asks where the store is and names another place than the store's record
 *  (docs/AUTONOMY.md item 87, 2026-12-21), one per place. Only a full reading counts: a street number and a street on
 *  both sides, and the store's own number and street nowhere in the line; "4128 Main St" for "41-28 Main St",
 *  or a suite written first, is the same place. A mailing, home, landlord's or head office line is never one. Pure. */
export function awayLines(w: Pick<Workspace, "stores" | "apps"> & Partial<Pick<Workspace, "facts" | "business">>, only?: string): AwayLine[] {
  const out: AwayLine[] = [];
  let asIs: string | null = null;
  for (const s of w.stores ?? []) {
    const home = addrCore(s.address), flat = (t: string) => t.replace(/-/g, "");
    if (!home.num || !home.street) continue;
    for (const a of w.apps ?? []) {
      if (a.yours || (only && a.id !== only) || !(s.apps ?? []).includes(a.id)) continue;
      const seen = new Set<string>();
      for (const f of a.fields ?? []) {
        const label = f.label.en, v = f.value ?? "", c = addrCore(v), key = awayKey(a.id, v, s.address);
        if (!storeLine(f) || !c.num || !/[a-z]{2}|^[a-z]$/.test(c.street)) continue;   // "718 555 0100" is a phone
        const here = new RegExp(`(^| )${flat(home.num)} ([nsew] )?${flat(home.street)}( |$)`).test(flat(addrKey(v))) && (!home.zip || !c.zip || home.zip === c.zip);
        if (here || seen.has(key) || (s.addressApp && samePlace(v, s.addressApp.value)) || (s.contactKept ?? []).includes(key)) continue;
        seen.add(key);
        out.push({ application: a.id, field: f.id, line: label.replace(/^line [\w.-]+:\s*/i, ""), says: v, store: { id: s.id, name: s.name, address: s.address }, whole: !MORE_THAN_PLACE(label), ...(MORE_THAN_PLACE(label) && (asIs = wholeLine(w, a, f, s)) ? { as: asIs } : {}), at: OPEN.has(a.status) ? "open" : a.status === "ready" ? "ready" : "filed" });
      }
    }
  }
  return out;
}

export type Filled = { store: string; what: "phone" | "hours" | "live music" | "line"; application?: string; line?: string; value: string; source: string };

/** What the business's own app says about each store, put where it belongs without a question (Square, Clover, Shopify and
 *  Google Business Profile keep the store's phone and hours, and Placetta's record had nowhere for them): the store's empty
 *  phone and hours, then each empty line on that store's open applications that asks for its phone, its hours or its
 *  address, each with where it came from. Only what fills an empty place: a value that disagrees with the record stays a
 *  question (factLines), a line someone filled is never touched, and nothing on an application that's filed or waiting for
 *  approval changes. A location that matches no store is left as a question too: a warehouse or a closed shop in the
 *  point of sale isn't a store that needs licenses. With one store, the business's applications that belong to no store
 *  (its company filings) are that store's too. Pure. */
export function placeFills(w: Workspace, facts: Fact[]): { ws: Workspace; filled: Filled[]; shown: Shown[] } {
  const filled: Filled[] = [];
  const shown: Shown[] = [];
  const stores = (w.stores ?? []).map(st0 => {
    // what the app says differently is put beside the store's own value, for the owner to settle on the store's page
    // (item 79); what now matches, or is no longer said, takes it away
    let st = st0;
    for (const what of ["phone", "hours", "address"] as const) {
      const k = what === "phone" ? "store_phone" : what === "hours" ? "store_hours" : "store_address", slot = what === "phone" ? "phoneApp" : what === "hours" ? "hoursApp" : "addressApp";
      // a "follow" the caller didn't apply (placesFollow), or couldn't (a value that isn't a phone), waits as a check
      const said = facts.filter(f => f.kind === k && f.store?.id === st.id).map(f => (f.status === "follow" && !sameAs(what, st0, f.value) ? { ...f, status: "check" as const } : f));
      // an address waits on the page only where the store's own record says it differently in the same town (item 82);
      // form lines that disagree with both, or another town, stay a question
      const chk = said.find(f => f.status === "check" && (what !== "address" || (!!f.record && f.town === true)) && !(st.contactKept ?? []).includes(keptKey(what, f.source, f.value)));
      const cur = st[slot];
      if (chk) {
        if (!cur || cur.value !== chk.value || cur.source !== chk.source) { st = { ...st, [slot]: { value: chk.value, source: chk.source } }; shown.push({ store: st.name.en, what, value: chk.value, source: chk.source }); }
      } else if (cur && said.some(f => f.source === cur.source)) {
        const { [slot]: _gone, ...rest } = st; st = rest as typeof st;
      }
    }
    const ph = facts.find(f => f.kind === "store_phone" && f.store?.id === st.id && f.status === "fill");
    const hr = facts.find(f => f.kind === "store_hours" && f.store?.id === st.id && f.status === "fill");
    if (ph) filled.push({ store: st.name.en, what: "phone", value: ph.value, source: ph.source });
    const sh = facts.find(f => f.kind === "store_shows" && f.store?.id === st.id && f.status === "fill");
    if (hr) filled.push({ store: st.name.en, what: "hours", value: hr.value, source: hr.source });
    if (sh) filled.push({ store: st.name.en, what: "live music", value: "listed", source: sh.source });
    return ph || hr || sh ? { ...st, ...(ph ? { phone: ph.value, phoneFrom: ph.source } : {}), ...(hr ? { hours: hr.value, hoursFrom: hr.source } : {}), ...(sh ? { liveMusic: sh.source } : {}) } : st;
  });
  const next = storeLines({ ...w, stores: w.stores ? stores : w.stores }, undefined, facts, true);
  return { ws: next.ws, filled: [...filled, ...next.filled], shown };
}

/** The store holds this value already: a phone by its digits, hours as written. */
function sameAs(what: "phone" | "hours" | "address", st: { phone?: string; hours?: string }, v: string): boolean {
  return what === "phone" ? !!st.phone && samePhone(st.phone, v) : what === "hours" ? (st.hours ?? "").trim() === v.trim() : false;
}
/** A phone or hours an app says differently, now shown on the store's page for the owner to settle (item 79). */
export type Shown = { store: string; what: "phone" | "hours" | "address"; value: string; source: string };
/** The key of an app value the owner kept the record over: the same number written two ways is one key. */
export function keptKey(what: "phone" | "hours" | "address", source: string, value: string): string {
  return `${what}:${source}:${what === "phone" ? value.replace(/\D/g, "").slice(-10) : what === "address" ? addrKey(value).slice(0, 120) : value.trim().slice(0, 120)}`;
}

/** Each empty line on an open application that asks for its store's phone, hours or address, filled from the store
 *  record: with the app's name and words when `facts` says the app gave it, "From Stores" otherwise. `only`: just these
 *  applications (one prepare_application made). An address the app disputes (a "check" fact) fills nothing; `appOnly`:
 *  only what the app said fills a line. Pure. */
export function storeLines(w: Workspace, only?: Set<string>, facts: Fact[] = [], appOnly = false, today = new Date().toISOString().slice(0, 10)): { ws: Workspace; filled: Filled[] } {
  const filled: Filled[] = [];
  const stores = w.stores ?? [];
  const one = stores.length === 1, owned = new Set(stores.flatMap(s => s.apps ?? []));
  const apps = w.apps.map(a => {
    if (!OPEN.has(a.status) || (only && !only.has(a.id)) || a.yours) return a;
    const st = stores.find(s => (s.apps ?? []).includes(a.id)) ?? (one && !owned.has(a.id) ? stores[0] : undefined);
    if (!st) return a;
    const said = (k: Fact["kind"]) => facts.find(f => f.store?.id === st.id && f.kind === k);
    let changed = false;
    const fields = a.fields.map(f => {
      if (f.value.trim()) return f;
      const label = f.label.en;
      const take = (k: Fact["kind"], v: string | undefined) => {
        const fact = said(k);
        // a "follow" not applied yet is still a disagreement: the record's value doesn't go out under the app's name
        const unfollowed = fact?.status === "follow" && !sameAs(k === "store_phone" ? "phone" : k === "store_hours" ? "hours" : "address", st, fact.value);
        if (!v || fact?.status === "check" || unfollowed || (appOnly && !fact)) return null;
        changed = true;
        filled.push({ store: st.name.en, what: "line", application: a.name.en, line: label, value: v, source: fact?.source ?? "Stores" });
        return fact ? { ...f, value: v, from: { en: `From ${fact.source}`, zh: `来自 ${fact.source}` }, quote: fact.quote } : { ...f, value: v, from: { en: "From Stores", zh: "来自门店" } };
      };
      // a premises line that asks for more than the address (item 96): every part from the record in its order, or none,
      // before the phone rule, which would put the phone alone in "Establishment name, street address, city + zip, phone"
      if (storeLine(f) && MORE_THAN_PLACE(label)) {
        const ad = said("store_address"), ph = said("store_phone");
        // a line the agency's own instructions read part by part (item 111) is all Context's: never on an app's say-so alone
        if (hasLineRead(a.official, f.id) && appOnly) return f;
        const v = wholeLine(w, a, f, st, today);
        const fact = [ad, ph].find(x => x && x.status !== "check");
        if (!v || ad?.status === "check" || ph?.status === "check" || (ph?.status === "follow" && !sameAs("phone", st, ph.value)) || (appOnly && !fact)) return f;
        changed = true;
        filled.push({ store: st.name.en, what: "line", application: a.name.en, line: label, value: v, source: fact?.source ?? "Stores" });
        return { ...f, value: v, from: fact ? { en: `From ${fact.source}`, zh: `来自 ${fact.source}` } : hasLineRead(a.official, f.id) ? { en: "From Stores and Context", zh: "来自门店和资料" } : { en: "From Stores", zh: "来自门店" } };
      }
      if (PHONE_LINE.test(label) && !notStorePhoneLine(label)) return take("store_phone", st.phone) ?? f;
      const hv = hoursFor(label, st.hours);
      if (hv !== undefined) return take("store_hours", hv ?? undefined) ?? f;
      // with every part the line names ("Location Address, City, State, Zip"), or held when the address lacks one (item 112)
      if (PLACE_LINE.test(label) && !NOT_PLACE.test(label) && !MORE_THAN_PLACE(label)) return take("store_address", addressAs(label, st.address) ?? undefined) ?? f;
      return f;
    });
    return changed ? { ...a, fields } : a;
  });
  return { ws: { ...w, apps }, filled };
}

/** A premises line that asks for more than the address, whole from the record in its own order, or null (item 96). A line
 *  whose agency's instructions say what each of its parts is (src/forms/lineReads.ts, item 111) is read by them: the
 *  store's address and county, the legal name on file, the DBA and the business email, or nothing. */
export function wholeLine(w: Partial<Pick<Workspace, "facts" | "business" | "entities">>, a: { official?: string }, f: { id: string; label: { en: string } }, st: { address: string; phone?: string }, today = new Date().toISOString().slice(0, 10)): string | null {
  if (hasLineRead(a.official, f.id)) {
    const fact = (re: RegExp) => String((w.facts ?? []).find(x => re.test(x.label.en) && String(x.value.en ?? "").trim())?.value.en ?? "").trim();
    const ents = w.entities ?? [];
    const legal = fact(/^legal (business )?name$|^company name$/i) || (ents.length === 1 ? String(ents[0].name ?? "").trim() : "");
    return readLineValue(a.official, f.id, { address: st.address, legal, dba: fact(/^(dba|trade name|assumed name)\b/i), email: fact(/^(business |contact )?e-?mail/i) }, today);
  }
  return premisesValue(f.label.en, { name: tradeName(w), address: st.address, phone: st.phone });
}

/** The name the store trades under, as Context keeps it (a DBA, trade name or brand fact), else the business's name:
 *  what coreFields puts on "Name the store trades under (DBA)" (src/live.ts). */
export function tradeName(w: Partial<Pick<Workspace, "facts" | "business">>): string {
  const f = (w.facts ?? []).find(x => /^(dba|trade name|brand)/i.test(x.label.en) && String(x.value.en ?? "").trim());
  return String(f?.value.en ?? w.business?.en ?? "").trim();
}

/** What was filled, in one line for the timeline and for Odelia: "Flushing: phone (718) 555-0100, hours MONDAY 10:00-22:00;
 *  Health permit, Business phone". */
export function fillWords(filled: Filled[]): string {
  const by = new Map<string, string[]>();
  for (const f of filled) {
    const k = f.what === "line" ? `${f.application}` : f.store;
    by.set(k, [...(by.get(k) ?? []), f.what === "line" ? `${String(f.line).replace(/^line [\w.-]+:\s*/i, "")}` : `${f.what} ${f.value}`]);
  }
  return [...by].map(([k, v]) => `${k}: ${v.join(", ")}`).join("; ").slice(0, 300);
}

/* ------------------------------ the company ------------------------------ */

const nameKey = (s: string) => String(s ?? "").toLowerCase().replace(/[.,]/g, " ").replace(/\b(limited liability company|l l c)\b/g, "llc").replace(/\b(incorporated|corporation)\b/g, "inc").replace(/\s+/g, " ").trim();
/** The company's record against the legal entities on file: the legal name an application files under must match. */
export function companyFacts(w: Pick<Workspace, "entities">, c: CompanyRecord): Fact[] {
  const legal = c.legal_name || c.name;
  if (!legal) return [];
  const quote = `${c.source}: ${c.legal_name ? `legal name ${c.legal_name}` : `name ${c.name}`}`.slice(0, 300);
  const ents = w.entities ?? [];
  if (!ents.length) return [{ kind: "legal_name", value: legal, quote, source: c.source, status: "fill", propose: { tool: "edit_workspace", input: { entity_name: legal } } }];
  const hit = ents.find(e => nameKey(e.name) === nameKey(legal));
  if (hit) return [{ kind: "legal_name", value: legal, quote, source: c.source, status: "matches" }];
  return [{ kind: "legal_name", value: legal, quote, source: c.source, status: "check", record: ents.map(e => e.name).join("; ").slice(0, 200) }];
}

/** One line for Odelia per fact that needs a person: what the app says, what the record says, with the quote. Given the
 *  workspace, a phone or hours already on the store's page with Use this and Keep (placeFills, item 79) is said once as
 *  there, not asked, and one the owner kept the record over is left out. */
export function factLines(facts: Fact[], w?: Pick<Workspace, "stores"> & Partial<Pick<Workspace, "apps" | "meta">>): string[] {
  // a form line that names another place is on the form itself, with Use the store's address and Keep (awayLines, item
  // 87): said once as there, never asked. That one reading decides, so one kept, or the same place, isn't said at all
  const away = w?.apps ? awayLines({ stores: w.stores, apps: w.apps }) : [];
  // a phone or hours that followed its app (item 114) is the record now, said as filled, never asked; one that didn't is a question
  facts = facts.map(f => {
    if (f.status !== "follow") return f;
    const st = (w?.stores ?? []).find(s => s.id === f.store?.id), what = f.kind === "store_phone" ? "phone" : "hours";
    return st && sameAs(what, st, f.value) ? { ...f, status: "matches" as const } : { ...f, status: "check" as const };
  });
  if (w?.apps) facts = facts.map(f => {
    if (f.kind !== "store_address" || !f.affects?.length) return f;
    const { affects, ...rest } = f, left = affects.filter(x => !storeLine({ id: "", label: { en: x.line } }));
    return left.length ? { ...rest, affects: left } : f.record ? rest : { ...rest, status: "matches" as const };
  });
  const read = new Set(facts.map(f => f.store?.id)), named = (id: string) => w?.apps?.find(a => a.id === id)?.name.en ?? id;
  const onForm = away.filter(l => read.has(l.store.id)).map(l => `${named(l.application)}, "${l.line}": ${l.says.slice(0, 160)}`);
  const storeOf = (f: Fact) => (w?.stores ?? []).find(s => s.id === f.store?.id);
  const what = (f: Fact) => (f.kind === "store_phone" ? "phone" : f.kind === "store_hours" ? "hours" : f.kind === "store_address" ? "address" : null);
  // an address the owner kept the record over is left out only when no form line says a third thing (those stay asked)
  const kept = (f: Fact) => !!what(f) && f.status === "check" && !!storeOf(f)?.contactKept?.includes(keptKey(what(f)!, f.source, f.value));
  // an address kept over the app's, with form lines that say a third thing: only those lines are asked about
  facts = facts.flatMap(f => (f.kind === "store_address" && f.affects?.length && kept(f) ? [{ ...f, keptRecord: true } as Fact & { keptRecord?: boolean }] : [f]));
  const onPage = (f: Fact) => { const p = f.kind === "store_phone" ? storeOf(f)?.phoneApp : f.kind === "store_hours" ? storeOf(f)?.hoursApp : f.kind === "store_address" ? storeOf(f)?.addressApp : undefined; return !!p && p.value === f.value && p.source === f.source; };
  // a location the owner said isn't a store is never asked about again; one on Stores is said once as there (item 89)
  const waiting = w ? placesWaiting(w) : [], notStore = w?.meta?.placesNot ?? [];
  facts = facts.filter(f => ((f as { keptRecord?: boolean }).keptRecord || !kept(f)) && !(f.kind === "new_store" && notStore.some(a => sameSpot(a, f.value))));
  // a phone or hours the record had no place for is filled by placeFills, not asked
  const tail = onForm.length ? [`These application lines name another place than their store: ${onForm.slice(0, 10).join("; ")}. Each is already marked on its form, with the store's address and Keep: don't ask in the chat. Say once, in a short clause, that it's waiting there. If they answer you anyway and want the store's, put it on with fill_fields; if the form is right, they tap Keep there.`] : [];
  return [...facts.filter(f => f.status !== "matches" && !(f.status === "fill" && (f.kind === "store_phone" || f.kind === "store_hours" || f.kind === "store_shows"))).slice(0, 20).map(f => {
    const where = f.store ? ` (${f.store.name})` : "";
    if (f.status === "check" && (f.kind === "store_phone" || f.kind === "store_hours") && onPage(f)) return `${f.source}${where} has the ${f.kind === "store_phone" ? "phone" : "hours"} as ${f.value}; the store record says ${f.record}. Quote: "${f.quote}". This is already on the store's page under its ${f.kind === "store_phone" ? "phone" : "hours"}, with Use this and Keep: don't ask in the chat. Say once, in a short clause, that it's waiting there; if they answer you anyway, set the one they choose with update_store's ${f.kind === "store_phone" ? "phone" : "hours"}.`;
    if (f.status === "check" && (f.kind === "store_phone" || f.kind === "store_hours")) return `${f.source}${where} has the ${f.kind === "store_phone" ? "phone" : "hours"} as ${f.value}; the store record says ${f.record}. Quote: "${f.quote}". Ask which is right; the record stays as it is until they say, then set the one they choose with update_store's ${f.kind === "store_phone" ? "phone" : "hours"} (it reaches every open form's line too).`;
    if ((f as { keptRecord?: boolean }).keptRecord) return `These application lines for ${f.store?.name ?? "a store"} say a different address from the store record (${f.record ?? f.store?.name}), which the owner kept: ${(f.affects ?? []).map(a => `${a.name}, "${a.line}": ${a.says}`).join("; ")}. Ask which is right before anything is filed; a license must carry the store's real address.`;
    if (f.status === "check" && f.kind === "store_address" && onPage(f)) return `${f.source} lists ${f.store?.name ?? "a store"} at ${f.value}; the store record says ${f.record}. Quote: "${f.quote}". This is already on the store's page under its address, with Use this and Keep: don't ask in the chat. Say once, in a short clause, that it's waiting there; if they answer you anyway, call update_store with app_address 'use' or 'keep' (use changes the store and its open forms' premises lines, and names any filed license that needs an amendment).${f.affects?.length ? ` Separately, these application lines say something else again, so ask about them before anything is filed: ${f.affects.map(a => `${a.name}, "${a.line}": ${a.says}`).join("; ")}.` : ""}`;
    if (f.kind === "new_store" && waiting.some(p => sameSpot(p.address, f.value))) return `${f.source} has a location Placetta doesn't: ${f.value}. Quote: "${f.quote}". It's already on Stores, with It's open, Opening soon and Not a store: don't ask in the chat. Say once, in a short clause, that it's waiting there. If they asked you to add it, or answer you anyway, call add_store with the proposal's input as it is, and stage "open" when they say it's open.`;
    if (f.kind === "new_store") return `${f.source} has a location Placetta doesn't: ${f.value}. Quote: "${f.quote}". Offer to add it as a store.${f.propose?.input.from ? ` If they say yes, call add_store with the proposal's input as it is: its phone and hours come with "from", so the store shows them as ${f.source}'s, not theirs.` : ""}`;
    if (f.status === "check" && f.kind === "store_address") return `${f.source} lists ${f.store?.name ?? "a store"} at ${f.value}${f.record ? `, the store record says ${f.record}` : ""}${f.affects?.length ? `; these application lines say something else: ${f.affects.map(a => `${a.name}, "${a.line}": ${a.says}`).join("; ")}` : ""}. Quote: "${f.quote}". Ask which is right before anything is filed; a license must carry the store's real address.`;
    if (f.status === "check" && f.kind === "legal_name") return `${f.source} names the company ${f.value}; the entity on file is ${f.record}. Quote: "${f.quote}". Ask which is the legal name on the formation documents before filing under either.`;
    return `${f.source}${where}: ${f.kind.replace("store_", "")} ${f.value} isn't in Placetta's record yet. Quote: "${f.quote}". Offer to add it.`;
  }), ...tail];
}
