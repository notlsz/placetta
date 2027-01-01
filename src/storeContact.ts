// A store's phone and hours, corrected where the owner sees the store (docs/AUTONOMY.md item 77, 2026-12-19). Square,
// Clover, Shopify, Toast and Google Business Profile fill each store's phone and hours (src/connectorFacts.ts
// placeFills), and every open form's phone and hours lines take them. Before, the store's page showed neither, so a
// wrong number from an app went onto filings unseen, and changing it meant asking Odelia and then fixing each form's
// line by hand. Now the page shows both with the app each came from, and the owner's correction is saved on that store
// and carried the same moment to every open application line that holds the old value Placetta put there (from the
// app or from Stores). A line someone typed, a line that says something else, and anything filed or waiting for
// approval are never touched. Pure: the store's page applies it and says what changed.
import { B, type Bi } from "./bi";
import { audit, confirmChange } from "./core";
import { cityName, stateCode } from "./counties";
import { placesOut } from "./geo/storePlace";
import { simpPlace } from "./zhFold";
import { COUNTRIES } from "./forms/world-forms";
import { isCountryName, countryInOtherWords } from "./geo/allCountries";
import { farPlace } from "./plan/line";
import { eastParts } from "./geo/eastLine";
import type { Approval, Store, Workspace } from "./model";
import { HOURS_LINE, hoursFor, MORE_THAN_PLACE, NOT_PLACE, NOT_STORE_HOURS, NOT_STORE_PHONE, OPEN, PHONE_LINE, PLACE_LINE, addrKey, notStoreHoursLine, notStorePhoneLine, keptKey, awayKey, awayLines, samePhone, samePlace, storeLine, tradeName } from "./connectorFacts";
import { premisesValue } from "./premisesLine";
import { addressAs } from "./addressAsked";
import { worldContactWhat, worldNotStore, worldOut } from "./contactWords";

export type ContactWhat = "phone" | "hours";
export type ContactLine = { application: string; name: Bi; line: string };

const WORD: Record<ContactWhat, Bi> = { phone: B("phone", "电话"), hours: B("hours", "营业时间") };

/** What the owner typed, cleaned, or null when it can't be that store's phone or hours. A phone is 7 to 15 digits with
 *  the marks numbers are written with ("+1 (718) 555-0100", "718.555.0100 ext 2"); hours are one line of words, up to
 *  300 characters, as the apps keep them. Empty clears. */
export function contactClean(what: ContactWhat, raw: string): string | null {
  const v = String(raw ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  if (!v) return "";
  if (what === "phone") {
    const digits = v.replace(/\D/g, "").length;
    return v.length <= 40 && /^[+\d\s().\-–]+(\s*(ext\.?|x|#)\s*\d{1,6})?$/i.test(v) && digits >= 7 && digits <= 21 ? v : null;
  }
  return v.length <= 300 ? v : null;
}

/** The same value, as a form line holds it: a phone by its last ten digits, hours as written. */
const sameValue = (what: ContactWhat, a: string, b: string) => (what === "phone" ? samePhone(a, b) : a.trim() === b.trim());

/** The owner's own phone or hours for one store, typed on the store's page or said to Odelia (update_store's phone and
 *  hours, item 78; by "agent", the line she wrote for them): saved on that store alone with no app beside
 *  it, a line in the audit trail ("you"), and each open application line of that store that held the old value from the
 *  app or from Stores changed to the new one (an empty one filled), so no form carries the number they corrected. ok:
 *  false, and nothing changes, for a store that isn't there or a value that can't be a phone or hours. */
export function contactSet(w: Workspace, storeId: string, what: ContactWhat, raw: string, by: "you" | "agent" = "you"): { ws: Workspace; ok: boolean; lines: ContactLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  const v = contactClean(what, raw);
  if (!s || v === null) return { ws: w, ok: false, lines: [] };
  const old = s[what] ?? "", from = what === "phone" ? s.phoneFrom : s.hoursFrom;
  if (v === old.trim()) return { ws: w, ok: true, lines: [] };
  const next: Store = { ...s };
  // the owner's own value answers what an app said differently, too (item 79)
  if (what === "phone") { delete next.phone; delete next.phoneFrom; delete next.phoneApp; } else { delete next.hours; delete next.hoursFrom; delete next.hoursApp; }
  if (v) next[what] = v;
  // the lines Placetta filled with the old value: "From Stores", or the app's own name
  const ours = new Set(["From Stores", ...(from ? [`From ${from}`] : [])]);
  const LINE = what === "phone" ? PHONE_LINE : HOURS_LINE, notLine = what === "phone" ? notStorePhoneLine : notStoreHoursLine;
  const stores = w.stores ?? [];
  const one = stores.length === 1, owned = new Set(stores.flatMap(x => x.apps ?? []));
  const mine = new Set(w.apps.filter(a => (s.apps ?? []).includes(a.id) || (one && !owned.has(a.id))).map(a => a.id));
  const lines: ContactLine[] = [];
  const apps = w.apps.map(a => {
    if (!mine.has(a.id) || !OPEN.has(a.status) || a.yours) return a;
    let changed = false;
    const fields = a.fields.map(f => {
      const label = f.label.en;
      // a premises line that also asks for the phone takes the whole line again, or stays as it was (item 96): never
      // the phone alone in "Establishment name, street address, city + zip, phone"
      if (storeLine(f) && MORE_THAN_PLACE(label)) {
        if (what !== "phone") return f;
        const was = premisesValue(label, { name: tradeName(w), address: s.address, phone: old }), now = premisesValue(label, { name: tradeName(w), address: s.address, phone: v });
        const mineNow = !f.value.trim() || (!!was && f.value.trim() === was && ours.has(f.from?.en ?? ""));
        if (!mineNow || (now ?? "") === f.value.trim()) return f;
        changed = true;
        lines.push({ application: a.id, name: a.name, line: label.replace(/^line [\w.-]+:\s*/i, "") });
        const { quote: _q, from: _f, ...bare } = f;
        return now ? { ...bare, value: now, from: B("From Stores", "来自门店") } : { ...bare, value: "" };
      }
      // the hours in the line's own shape (item 126): what the old hours made there, and what the new ones make, or
      // nothing where they can't be read into it (the line is emptied, to be asked, never left with the old hours)
      if (what === "hours") {
        const was = hoursFor(label, old), now = hoursFor(label, v);
        if (now === undefined) return f;
        const cur = f.value.trim();
        const held = !!cur && !!was && cur === was.trim() && ours.has(f.from?.en ?? "");
        if (!(held && cur !== (now ?? "").trim()) && !(!cur && now)) return f;
        changed = true;
        lines.push({ application: a.id, name: a.name, line: label.replace(/^line [\w.-]+:\s*/i, "") });
        const { quote: _q, from: _f, ...bare } = f;
        return now ? { ...bare, value: now, from: B("From Stores", "来自门店") } : { ...bare, value: "" };
      }
      if (!LINE.test(label) || notLine(label)) return f;
      // ours: the old value Placetta put there; empty: a line that asks for it and nobody filled, as a form made later takes it
      const held = !!old && !!f.value.trim() && sameValue(what, f.value, old) && ours.has(f.from?.en ?? "");
      const empty = !f.value.trim() && !!v;
      if (!held && !empty) return f;
      changed = true;
      lines.push({ application: a.id, name: a.name, line: label.replace(/^line [\w.-]+:\s*/i, "") });
      const { quote: _q, from: _f, ...bare } = f;
      return v ? { ...bare, value: v, from: B("From Stores", "来自门店") } : { ...bare, value: "" };
    });
    return changed ? { ...a, fields } : a;
  });
  const ws: Workspace = { ...w, apps, stores: stores.map(x => (x.id === storeId ? next : x)) };
  const n = new Set(lines.map(l => l.application)).size;
  const on = n ? B(`; changed on ${n === 1 ? "1 application" : `${n} applications`}`, `；已同步到 ${n} 份申请`) : B("", "");
  const action = v ? (old ? B(`Changed the ${WORD[what].en}`, `修改${WORD[what].zh}`) : B(`Set the ${WORD[what].en}`, `设定${WORD[what].zh}`)) : B(`Cleared the ${WORD[what].en}`, `清除${WORD[what].zh}`);
  const detail = v ? B(`${v}${on.en}`, `${v}${on.zh}`) : B(`No ${WORD[what].en} on file${on.en}`, `未登记${WORD[what].zh}${on.zh}`);
  return { ws: audit(by, action, s.name, detail)(ws), ok: true, lines };
}

/** What she says after a correction: which applications now carry it. Empty when none did. */
export function contactSaid(what: ContactWhat, lines: ContactLine[]): Bi | null {
  const names = [...new Map(lines.map(l => [l.application, l.name])).values()];
  if (!names.length) return null;
  const en = names.map(n => n.en), zh = names.map(n => n.zh);
  return B(`The new ${WORD[what].en} is on ${en.length === 1 ? en[0] : `${en.slice(0, -1).join(", ")} and ${en[en.length - 1]}`} too.`, `新的${WORD[what].zh}已同步到${zh.join("、")}。`);
}

/** The owner's one tap on what a connected app says differently from the store's record (item 79): "use" puts the app's
 *  value on the store, with the app beside it, and on every open line that held the old one (contactSet); "keep" leaves
 *  the record as it is and remembers that value, so the same one isn't raised again. Either way the line under the
 *  store's phone or hours goes, with one line in the audit trail. ok: false, and nothing changes, when nothing waits. */
export function contactAnswer(w: Workspace, storeId: string, what: ContactWhat, choice: "use" | "keep"): { ws: Workspace; ok: boolean; lines: ContactLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  const slot = what === "phone" ? "phoneApp" : "hoursApp";
  const p = s?.[slot];
  if (!s || !p) return { ws: w, ok: false, lines: [] };
  if (choice === "use") {
    const r = contactSet(w, storeId, what, p.value);
    if (!r.ok) return r;
    const fromKey = what === "phone" ? "phoneFrom" : "hoursFrom";
    const ws = { ...r.ws, stores: (r.ws.stores ?? []).map(x => { if (x.id !== storeId) return x; const { [slot]: _g, ...rest } = x; return { ...rest, [fromKey]: p.source } as Store; }) };
    return { ws, ok: true, lines: r.lines };
  }
  const key = keptKey(what, p.source, p.value);
  const stores = (w.stores ?? []).map(x => { if (x.id !== storeId) return x; const { [slot]: _g, ...rest } = x; return { ...rest, contactKept: [...(x.contactKept ?? []).filter(k => k !== key), key].slice(-40) } as Store; });
  const detail = B(`${s[what] ?? ""}; ${p.source} says ${p.value}`, `${s[what] ?? ""}；${p.source} 显示为 ${p.value}`);
  return { ws: audit("you", B(`Kept the ${WORD[what].en}`, `保留${WORD[what].zh}`), s.name, detail)({ ...w, stores }), ok: true, lines: [] };
}

/** A label's Chinese read as Simplified: 法拉盛電話, 營業時間. */
const foldLabel = (l: string) => simpPlace(l).replace(/电話/g, "电话").replace(/营业時[間间]/g, "营业时间").replace(/號[碼码]/g, "号码");

/** Which of a store's two lines a business fact names (docs/AUTONOMY.md item 81, 2026-12-20): "Phone", "Business
 *  phone", "Telephone", "电话" the store's phone; "Hours", "Business hours", "Opening hours", "营业时间" its hours. Null
 *  for anything else, an owner's cell, a fax or staff hours among them, the same exclusions the forms' lines use. In
 *  the other languages Placetta speaks too, by src/contactWords.ts: "Teléfono", "전화번호", "Öffnungszeiten". A
 *  label can still name whose it is ("Flushing phone", "Landlord phone"): factStores reads that. */
export function factContactWhat(label: string): ContactWhat | null {
  const l = foldLabel(String(label ?? "")).trim();
  if (!l || l.length > 60 || worldNotStore(l)) return null;
  if (PHONE_LINE.test(l) && !NOT_STORE_PHONE.test(l) && !/\b(number of|carrier|plan|bill)\b/i.test(l)) return "phone";
  if ((HOURS_LINE.test(l) || /\b(hours|opening times?)\b|营业时间/i.test(l)) && !NOT_STORE_HOURS.test(l) && !/\b(number|total)\b/i.test(l)) return "hours";
  // the other languages Placetta speaks: "Teléfono", "전화번호", "Öffnungszeiten" (item 104, src/contactWords.ts)
  return NOT_STORE_PHONE.test(l) || NOT_STORE_HOURS.test(l) ? null : worldContactWhat(String(label ?? ""));
}

/** The words a label uses for any store's phone or hours, which say nothing about whose it is. */
const PLAIN = new Set("phone telephone tel number no hours opening open operating operation times time days business store stores shop restaurant cafe location branch company our the of and for at in is s contact customer customers public general new current regular daily".split(" "));
const PLAIN_ZH = /电话|号码|营业|时间|门店|分店|店铺|商店|餐厅|公司|企业|联系|我们|的|店|新/g;
const WAYS: Record<string, string> = { street: "st", avenue: "ave", av: "ave", road: "rd", boulevard: "blvd", drive: "dr", saint: "st" };
const wordsOf = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u3400-\u9fff]+/g, " ").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(x => WAYS[x] ?? x);

/** Whose phone or hours a label is (docs/AUTONOMY.md item 85, 2026-12-21). names: false, the label says only "phone" or
 *  "business hours". names: true, it says whose, and `stores` are the ones whose name or address holds every word of
 *  it: "Flushing phone" the Flushing store's, "Landlord phone" or "Sign contractor telephone" nobody's here, so a number
 *  that belongs to someone else never lands on a store. A store is also named by a place its address is in and doesn't
 *  spell (item 91): "Queens phone" or 法拉盛电话 for a store recorded as "Flushing, NY 11354"; two there, both fit. In
 *  the other languages Placetta speaks too (item 104): "Teléfono de Queens", "Queens 전화번호". */
export function factStores(w: Workspace, label: string): { names: boolean; stores: Store[] } {
  const zhOf = (t: string) => t.replace(PLAIN_ZH, " ").match(/[\u3400-\u9fff]+/g) ?? [], enOf = (t: string) => wordsOf(t).filter(x => !PLAIN.has(x));
  // "Teléfono de Queens", "Queens 전화": the other languages' words for a phone or hours say no more than "phone" (item 104)
  const said = foldLabel(worldOut(label)), zh = zhOf(said), words = enOf(said);
  // "Main phone" is the business's own; "Main St phone" a street's
  if (!zh.length && (!words.length || (words.length === 1 && words[0] === "main"))) return { names: false, stores: [] };
  const holds = (text: string, rest = said) => { const on = new Set(wordsOf(text)), t = simpPlace(text); return enOf(rest).every(x => on.has(x)) && zhOf(rest).every(x => x.length > 1 && t.includes(x)); };
  const stores = (w.stores ?? []).filter(s => { const text = `${s.name.en} ${s.name.zh} ${s.address}`; return holds(text) || holds(text, placesOut(said, s.address)); });
  // the business's own name says no more than "our": "Lucky Leaf phone"
  if (!stores.length && holds(`${w.business.en} ${w.business.zh}`)) return { names: false, stores: [] };
  return { names: true, stores };
}

/** The words that make a label a store's own address ("Address", "Street address", 地址), taken out to read whose it is. */
const STORE_ADDRESS_WORDS = /\b(street |physical |premises )?address\b|\bpremises\b|\bstorefront\b|地址|经营/gi;
/** Whether a fact's label says whose it is (docs/AUTONOMY.md item 92, 2026-12-22): "Flushing phone", "Landlord phone",
 *  "Mailing address" and "Legal name" do; "Phone", "Business hours", "营业时间", "Address" and "地址" don't, so in a job for
 *  one store (a store's bot, x.child in src/live.ts) they are that store's and nobody is asked which. */
export function labelSaysWhose(w: Workspace, label: string): boolean {
  if (!factStores(w, label).names) return false;
  return !/\baddress\b|\bpremises\b|\bstorefront\b|地址/i.test(label) || factStores(w, label.replace(STORE_ADDRESS_WORDS, " ")).names;
}

export type FactOnStore = { what: ContactWhat | null; store?: Store; stores: Store[]; other?: boolean };
/** Which store a phone or hours remembered as a fact is for: the one its label names or storeId gives, else the only
 *  one. stores: more than one fits, so she asks which. other: the label names somebody who is no store here, so it is
 *  a fact and nothing more, whatever storeId says. */
export function factStore(w: Workspace, label: string, value: string, storeId?: string): FactOnStore {
  const what = factContactWhat(label), all = w.stores ?? [];
  if (!what || !all.length || !contactClean(what, value)) return { what: null, stores: [] };
  const said = factStores(w, label);
  if (said.names && !said.stores.length) return { what: null, stores: [], other: true };
  const fits = said.names ? said.stores : all;
  const store = storeId ? fits.find(s => s.id === storeId) : fits.length === 1 ? fits[0] : undefined;
  return store ? { what, store, stores: [] } : { what, stores: fits };
}

/** A phone or hours saved as a business fact ("remember our phone is ...", remember, or a change card confirmed in the
 *  app) reaches the store too. Before, the fact sat in Context while the store kept the app's old number, and every
 *  form took the store's. The store factStore finds goes through contactSet, the same correction as the store's page;
 *  when more than one fits, no store changes and `stores` holds their names, so Odelia asks which in one question.
 *  Nothing for another fact, a value that can't be a phone or hours, or a business with no store. */
export function factToStore(w: Workspace, label: string, value: string, by: "you" | "agent" = "agent", storeId?: string): { ws: Workspace; what: ContactWhat | null; store?: Store; lines: ContactLine[]; stores: Bi[] } {
  const f = factStore(w, label, value, storeId);
  if (!f.what || !f.store) return { ws: w, what: f.what, lines: [], stores: f.stores.map(s => s.name) };
  const r = contactSet(w, f.store.id, f.what, value, by);
  return r.ok ? { ws: r.ws, what: f.what, store: r.ws.stores?.find(s => s.id === f.store!.id) ?? f.store, lines: r.lines, stores: [] } : { ws: w, what: null, lines: [], stores: [] };
}

/** An owner confirming a business fact asked for from outside the app: the fact, and the store it is for. A card for one
 *  store of several (change.store) changes that store alone, never the business's own fact. */
export function confirmFact(w: Workspace, a: Approval): Workspace {
  const y = confirmChange(a)(w), c = a.change;
  if (c?.op === "move_store") return moved(w, y, c.store);
  if (c?.op !== "set_fact") return y;
  const r = addressFix(y, c.label.en, c.value, "you", c.store);
  return r.ok ? r.ws : factToStore(y, c.label.en, c.value, "you", c.store).ws;
}

/* ------------------------------ the address (item 82) ------------------------------ */

/** The applications that are this store's: its own, and with one store the business's applications that belong to no
 *  store (its company filings), as contactSet reads them. */
function storeApps(w: Workspace, s: Store): Set<string> {
  const stores = w.stores ?? [], one = stores.length === 1, owned = new Set(stores.flatMap(x => x.apps ?? []));
  return new Set(w.apps.filter(a => (s.apps ?? []).includes(a.id) || (one && !owned.has(a.id))).map(a => a.id));
}
/** A line that asks for the store's own premises, not a mailing, home or agent's address. */
const premisesLine = (f: { id: string; label: Bi }) => f.id === "premises" || (PLACE_LINE.test(f.label.en) && !NOT_PLACE.test(f.label.en) && !MORE_THAN_PLACE(f.label.en));
/** Filed, with the agency, or approved: a license that carries the address it was filed with until it is amended. */
const FILED = new Set(["filing", "review", "approved"]);

/** The owner's one tap on the street address a connected app writes differently for the same place (item 82; a "check"
 *  in the same town, src/connectorFacts.ts placeFills). "use": the store takes the app's address, with the app beside
 *  it, and each premises line on its open applications that held the old address (or was empty) takes the new one. A
 *  license already filed, with the agency or approved is never changed: it is named in `amend`, since a license carries
 *  the premises it was filed with and only an amendment changes that; one waiting for approval is named in `held`, to
 *  change before it's approved. "keep": the record stays and that value is remembered, so it isn't raised again. Either
 *  way the line under the address goes, with one line in the audit trail. ok: false, and nothing changes, when nothing
 *  waits. Pure. */
export function addressAnswer(w: Workspace, storeId: string, choice: "use" | "keep"): { ws: Workspace; ok: boolean; lines: ContactLine[]; amend: ContactLine[]; held: ContactLine[] } {
  const s = (w.stores ?? []).find(x => x.id === storeId);
  const p = s?.addressApp;
  if (!s || !p) return { ws: w, ok: false, lines: [], amend: [], held: [] };
  const { addressApp: _gone, ...rest } = s;
  if (choice === "keep") {
    const key = keptKey("address", p.source, p.value);
    const stores = (w.stores ?? []).map(x => (x.id === storeId ? { ...rest, contactKept: [...(x.contactKept ?? []).filter(k => k !== key), key].slice(-40) } as Store : x));
    const detail = B(`${s.address}; ${p.source} says ${p.value}`, `${s.address}；${p.source} 显示为 ${p.value}`);
    return { ws: audit("you", B("Kept the address", "保留地址"), s.name, detail)({ ...w, stores }), ok: true, lines: [], amend: [], held: [] };
  }
  const r = addressCarry(w, s, p.value, B(`From ${p.source}`, `来自 ${p.source}`));
  const stores = (w.stores ?? []).map(x => (x.id === storeId ? { ...rest, address: p.value, addressFrom: p.source } as Store : x));
  return { ws: audit("you", B("Changed the address", "修改地址"), s.name, carryDetail(r, `${p.value} (${p.source}; was ${s.address})`, `${p.value}（${p.source}；原为 ${s.address}）`))({ ...w, apps: r.apps, stores }), ok: true, lines: r.lines, amend: r.amend, held: r.held };
}

type Carried = { apps: Workspace["apps"]; lines: ContactLine[]; amend: ContactLine[]; held: ContactLine[] };
/** A store's applications with its new address: each premises line still being put together that held the old one, or was
 *  empty, takes it; a filed or approved license is only named in `amend`, one waiting for approval in `held`. skip: the
 *  applications a move sets aside, left as they are. */
function addressCarry(w: Workspace, s: Store, v: string, from: Bi, skip: (a: Workspace["apps"][number]) => boolean = () => false): Carried {
  const old = s.address, ours = new Set(["From Stores", ...(s.addressFrom ? [`From ${s.addressFrom}`] : [])]);
  const mine = storeApps(w, s);
  const lines: ContactLine[] = [], amend: ContactLine[] = [], held: ContactLine[] = [];
  const line = (a: Workspace["apps"][number], label: string): ContactLine => ({ application: a.id, name: a.name, line: label.replace(/^line [\w.-]+:\s*/i, "") });
  const apps = w.apps.map(a => {
    if (!mine.has(a.id) || a.yours || skip(a)) return a;
    if (!OPEN.has(a.status)) {
      const f = a.fields.find(x => premisesLine(x) && (addrKey(x.value) === addrKey(old) || (!!x.value.trim() && samePlace(x.value, old) && addrKey(x.value) !== addrKey(v))));
      if (f && FILED.has(a.status)) amend.push(line(a, f.label.en));
      else if (f && a.status === "ready") held.push(line(a, f.label.en));
      return a;
    }
    let changed = false;
    const fields = a.fields.map(f => {
      if (!premisesLine(f)) return f;
      // the old address: the record's own words, whoever wrote them, or the same place as Placetta filled it (from Stores
      // or the app); a line that names another place, or already says the new one, is left alone
      // the new address with every part the line names (item 112); where it lacks one, an empty line stays empty and the
      // old address comes off, for a person to write
      const asked = addressAs(f.label.en, v), oldAsked = addressAs(f.label.en, old);
      const held1 = !!f.value.trim() && addrKey(f.value) !== addrKey(asked ?? v) && (addrKey(f.value) === addrKey(old) || (!!oldAsked && addrKey(f.value) === addrKey(oldAsked)) || (samePlace(f.value, old) && ours.has(f.from?.en ?? "")));
      const empty = !f.value.trim();
      if ((!held1 && !empty) || (empty && !asked)) return f;
      changed = true;
      lines.push(line(a, f.label.en));
      const { quote: _q, from: _f, ...bare } = f;
      return asked ? { ...bare, value: asked, from } : { ...bare, value: "" };
    });
    return changed ? { ...a, fields } : a;
  });
  return { apps, lines, amend, held };
}
const carryDetail = (r: Carried, en: string, zh: string): Bi => {
  const n = new Set(r.lines.map(l => l.application)).size, m = r.amend.length;
  return B(`${en}${n ? `; changed on ${n === 1 ? "1 application" : `${n} applications`}` : ""}${m ? `; ${m === 1 ? "1 filed license needs" : `${m} filed licenses need`} an amendment` : ""}`,
    `${zh}${n ? `；已同步到 ${n} 份申请` : ""}${m ? `；${m} 份已提交的执照需要变更申请` : ""}`);
};

/** What she says after the address changed: the forms that took it, and the licenses that still carry the old one. */
export function addressSaid(r: { lines: ContactLine[]; amend: ContactLine[]; held: ContactLine[] }): Bi | null {
  const list = (names: Bi[], k: "en" | "zh") => { const u = [...new Set(names.map(n => n[k]))]; return k === "zh" ? u.join("、") : u.length === 1 ? u[0] : `${u.slice(0, -1).join(", ")} and ${u[u.length - 1]}`; };
  const parts: Bi[] = [];
  if (r.lines.length) { const n = r.lines.map(l => l.name); parts.push(B(`The new address is on ${list(n, "en")} too.`, `新地址已同步到${list(n, "zh")}。`)); }
  if (r.held.length) { const n = r.held.map(l => l.name); parts.push(B(`${list(n, "en")} ${r.held.length === 1 ? "is" : "are"} waiting for your approval with the old address: change it there before you approve.`, `${list(n, "zh")}仍是旧地址，正在等您批准：批准前请先在申请中修改。`)); }
  if (r.amend.length) { const n = r.amend.map(l => l.name); parts.push(B(`${list(n, "en")} ${r.amend.length === 1 ? "was" : "were"} filed with the old address, so ${r.amend.length === 1 ? "it needs" : "they need"} an amendment; nothing was sent.`, `${list(n, "zh")}是用旧地址提交的，需要办理变更；尚未发送任何内容。`)); }
  return parts.length ? B(parts.map(x => x.en).join(" "), parts.map(x => x.zh).join("")) : null;
}

/** The owner's one tap on a form line that names another place than its store (item 87, awayLines). "use": every line of
 *  that application saying the same place takes the store's address, from Stores; on one waiting for approval too, as the
 *  owner's own edit there does; never on one filed, which only an amendment changes. "keep": the line stays and isn't
 *  raised again for these two addresses. One line in the audit trail. ok: false, and nothing changes, otherwise. Pure. */
export function lineAnswer(w: Workspace, appId: string, fieldId: string, choice: "use" | "keep"): { ws: Workspace; ok: boolean } {
  const l = awayLines(w, appId).find(x => x.field === fieldId), a = w.apps.find(x => x.id === appId);
  if (!l || !a || (choice === "use" && (l.at === "filed" || (!l.whole && !l.as)))) return { ws: w, ok: false };
  if (choice === "keep") {
    const key = awayKey(appId, l.says, l.store.address);
    const stores = (w.stores ?? []).map(x => (x.id === l.store.id ? { ...x, contactKept: [...(x.contactKept ?? []), key].slice(-40) } : x));
    return { ws: audit("you", B("Kept the address on the form", "保留表格上的地址"), a.name, B(`${l.says}; the store's is ${l.store.address}`, `${l.says}；门店地址为 ${l.store.address}`))({ ...w, stores }), ok: true };
  }
  // a line that asks for more than the address takes the whole line from the record, in its own order (item 96): only the
  // one tapped, since another such line saying the same place may ask for other parts
  const fields = a.fields.map(f => {
    if (!storeLine(f) || addrKey(f.value) !== addrKey(l.says) || (MORE_THAN_PLACE(f.label.en) && (f.id !== fieldId || !l.as))) return f;
    const { quote: _q, confirm: _c, ...bare } = f;
    return { ...bare, value: MORE_THAN_PLACE(f.label.en) ? l.as! : addressAs(f.label.en, l.store.address) ?? l.store.address, from: B("From Stores", "来自门店") };
  });
  const now = l.as ?? l.store.address;
  return { ws: audit("you", B("Changed the address on the form", "修改表格上的地址"), a.name, B(`${now} (was ${l.says})`, `${now}（原为 ${l.says}）`))({ ...w, apps: w.apps.map(x => (x.id === appId ? { ...x, fields } : x)) }), ok: true };
}

/* ------------------------------ the address, remembered as a fact (item 86) ------------------------------ */

type UsAddress = { street: string; city: string; state: string; zip: string };
/** "136-20 Roosevelt Ave, Ste 2, Flushing, NY 11354" into its parts; street "" for "Flushing, NY". Null when it doesn't
 *  end in a city and a US state: an address abroad, or a street alone. */
function usRead(t: string): UsAddress | null {
  const parts = String(t ?? "").normalize("NFKC").replace(/\s*\([^)]*\)\s*$/, "").replace(/,\s*(usa|u\.s\.a?\.?|us|united states)\s*$/i, "").split(",").map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  const m = /^(.*?)\s*(\d{5}(?:-\d{4})?)?$/.exec(parts.pop() ?? ""), state = stateCode(m?.[1] ?? ""), city = parts.pop() ?? "";
  return state && city && !/\d/.test(city) ? { street: parts.join(", "), city: cityName(city), state, zip: m?.[2] ?? "" } : null;
}

/** An address abroad: the street (every part before the city), the city as the plan engine reads it, and the country as
 *  update_store and add_store name it (src/forms/world-forms.ts COUNTRIES). */
type FarAddress = { street: string; city: string; country: { en: string; zh: string }; code: string; named: boolean; whole: string };
/** A postal code beside a place ("Tokyo 150-0043", "75001 Paris", "Ottawa, ON K1P 1J1") is the address's, not the place's. */
const unPost = (x: string) => x.replace(/^〒?\s*\d[\d-]{2,}\s+/, "").replace(/\s+〒?\d[\d-]{2,}$/, "").replace(/\s+[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d$/, "").replace(/\s+[A-Za-z]{1,2}\d[A-Za-z\d]?\s?\d[A-Za-z]{2}$/, "").trim();
/** "2-1-1 Dogenzaka, Shibuya, Tokyo, Japan" into its street, city and country (docs/AUTONOMY.md item 94, 2026-12-22): the
 *  fewest last parts the plan engine reads as a city abroad (farPlace), the rest the street. Null for an address in the
 *  United States, a country with no city, or a country update_store can't move a store to. named: the country is written,
 *  not only implied by the city. */
function farRead(t: string): FarAddress | null {
  const raw = String(t ?? "").normalize("NFKC").replace(/\s*\([^)]*\)\s*$/, "").split(/[,，]/).map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  if (!raw.length || usRead(raw.join(", "))) return null;
  // a line in its own script, largest place first ("東京都渋谷区道玄坂2-1-1", item 107): read in the order below, the street
  // written back in the line's own order, and the line kept as typed
  const east = eastParts(raw), parts = east?.parts ?? raw;
  const last = parts[parts.length - 1], named = isCountryName(unPost(last)) || !!countryInOtherWords(unPost(last));
  for (let k = 1; k <= Math.min(3, parts.length); k++) {
    const place = parts.slice(-k).map(unPost).filter(Boolean);
    const far = place.length ? farPlace(place.join(", ")) : null;
    const land = far ? far.state.split(",").pop()!.replace(/\s+SAR$/, "").trim() : "";
    // a country alone ("Japan") is no city yet: one more part is read
    if (!far || !land || far.city.toLowerCase() === land.toLowerCase()) continue;
    const c = COUNTRIES.find(x => x.en.toLowerCase() === land.toLowerCase()) ?? COUNTRIES.find(x => x.names.test(land));
    if (!c || c.code === "US") return null;
    // the whole address as written, postal code and province kept, ending in the country's English name as a store's does
    if (east) {
      const before = parts.slice(0, -k), head = before.slice(0, east.at), tail = before.slice(east.at).map((x, j) => (j ? x.replace(/\s+\d[\d-]{2,}$/, "") : x)).reverse().join(east.east.sep);
      const typed = [...raw.slice(0, east.index), `${east.east.post ? `${east.east.post} ` : ""}${east.east.line}`, ...raw.slice(east.index + 1)];
      const lastRaw = typed[typed.length - 1], landOnly = typed.length > 1 && (isCountryName(unPost(lastRaw)) || !!countryInOtherWords(unPost(lastRaw)));
      return { street: [...head, tail].filter(Boolean).join(", "), city: far.city, country: { en: c.en, zh: c.zh }, code: c.code, named, whole: [...(landOnly ? typed.slice(0, -1) : typed), c.en].join(", ") };
    }
    return { street: parts.slice(0, -k).join(", "), city: far.city, country: { en: c.en, zh: c.zh }, code: c.code, named, whole: [...(named ? parts.slice(0, -1) : parts), c.en].join(", ") };
  }
  return null;
}
/** A street abroad as words to compare, any spelling of its numbers and marks aside. */
const farWords = (s: string) => { const raw = String(s ?? "").normalize("NFKC").split(/[,，]/).map(x => x.trim()).filter(Boolean); return new Set((eastParts(raw)?.parts ?? raw).join(" ").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean)); };

export type AddressFact = { kind: "none" | "other" | "same" | "fix" | "move" | "clash"; store?: Store; value: string; to?: UsAddress; abroad?: { street: string; city: string; country: { en: string; zh: string } } };
/** What an address remembered as a fact ("our address is ...") means for a store (docs/AUTONOMY.md item 86, 2026-12-21).
 *  The label must be the store's own, every word of it accounted for as a phone's is (factStores): a mailing, registered,
 *  home or landlord's address is a fact and nothing more. same: the record already says it. fix: the same place written
 *  more fully (a suite, a ZIP), or the street of a store that had only its city. move: another place, which only a
 *  confirmation changes. other: a store's address by its label, but no one store or place could be read from it. clash:
 *  the label names one store and storeId another. */
export function addressFact(w: Workspace, label: string, value: string, storeId?: string): AddressFact {
  const none: AddressFact = { kind: "none", value }, all = w.stores ?? [];
  if (!all.length || !/\baddress\b|\bpremises\b|\bstorefront\b|地址/i.test(label) || /\be-?mail\b|\bweb\b/i.test(label) || NOT_PLACE.test(label)) return none;
  const said = factStores(w, label.replace(STORE_ADDRESS_WORDS, " "));
  if (said.names && !said.stores.length) return none;
  const to = usRead(value);
  if (!to) return farFact(said.names ? said.stores : all, value, storeId);
  if (!/\d/.test(to.street)) return { kind: "other", value };
  const v = `${to.street}, ${to.city}, ${to.state}${to.zip ? ` ${to.zip}` : ""}`;
  const town = (s: Store) => { const r = usRead(s.address); return !!r && (r.zip && to.zip ? r.zip.slice(0, 5) === to.zip.slice(0, 5) : r.city.toLowerCase() === to.city.toLowerCase()) && r.state === to.state; };
  const here = (s: Store) => town(s) && samePlace(s.address, v);
  const fits = said.names ? said.stores : all;
  if (storeId && !fits.some(s => s.id === storeId)) return { kind: "clash", value: v };
  const at = fits.filter(here), store = storeId ? fits.find(s => s.id === storeId) : fits.length === 1 ? fits[0] : at.length === 1 ? at[0] : undefined;
  if (!store) return { kind: "other", value: v };
  const rec = usRead(store.address);
  // a store abroad moving to the United States is a move, on its card; a record nobody can read is update_store's
  if (!rec) return farRead(store.address) && !storeId && fits.length > 1 ? { kind: "other", value: v } : farRead(store.address) ? { kind: "move", store, value: v, to } : { kind: "other", value: v };
  const on = new Set(addrKey(store.address).split(" "));
  if (here(store)) return { kind: addrKey(v).split(" ").every(x => on.has(x)) ? "same" : "fix", store, value: v, to };
  return { kind: !rec.street && town(store) ? "fix" : "move", store, value: v, to };
}

/** The store's address abroad remembered as a fact (docs/AUTONOMY.md item 94, 2026-12-22), read as addressFact reads one
 *  in the United States: the same city and country with every word of the record kept (a floor, a ward or a postal code
 *  added), or a record with only its city, is a "fix"; the same words "same"; another street, city or country a
 *  "move" with the country, which only a confirmation changes. Only a store abroad takes a city with no country written
 *  ("2-1-1 Dogenzaka, Shibuya, Tokyo"), and only one in that country; a street without a number is no address yet. */
function farFact(fits: Store[], value: string, storeId?: string): AddressFact {
  const to = farRead(value);
  if (!to || !/\d/.test(to.street)) return { kind: "other", value };
  const abroad = { street: to.street, city: to.city, country: to.country };
  const v = to.whole;
  const rec = (s: Store) => farRead(s.address);
  const town = (s: Store) => { const r = rec(s); return !!r && r.code === to.code && r.city.toLowerCase() === to.city.toLowerCase(); };
  const words = (s: Store) => { const r = rec(s)!, a = farWords(r.whole), b = farWords(to.whole); return !r.street || [...a].every(x => b.has(x)); };
  const here = (s: Store) => town(s) && words(s);
  if (storeId && !fits.some(s => s.id === storeId)) return { kind: "clash", value: v };
  const at = fits.filter(here), store = storeId ? fits.find(s => s.id === storeId) : fits.length === 1 ? fits[0] : at.length === 1 ? at[0] : undefined;
  if (!store) return { kind: "other", value: v };
  const r = rec(store);
  // a country left unsaid is the store's own; a store in the United States moves abroad only by a country written
  if (!to.named && (!r || r.code !== to.code)) return { kind: "other", value: v };
  if (!r && !usRead(store.address)) return { kind: "other", value: v };
  if (!here(store)) return { kind: "move", store, value: v, abroad };
  const same = r!.street && [...farWords(to.whole)].every(x => farWords(r!.whole).has(x));
  return { kind: same ? "same" : "fix", store, value: v, abroad };
}

/** The address update_store was given (street, city and state, or the whole address in the street) read as one line for
 *  addressFact (docs/AUTONOMY.md item 93, 2026-12-22): the same place written more fully is a "fix", not a move. A ZIP
 *  left out of the call is taken from the record when the city and state are the record's, so a suite added never drops
 *  the ZIP on file. Null for a move abroad or a call with no street. */
export function updateAddress(w: Workspace, storeId: string, address: string, city: string, state: string, country?: string): AddressFact | null {
  const s = (w.stores ?? []).find(x => x.id === storeId), street = String(address ?? "").trim();
  // abroad (item 94): the street, city and country as one line; a fuller street there is a fix too, and the same one nothing
  if (s && street && city && country && !state) {
    // a street that already names its city after the first part ("1 Rue de Rivoli, 75001 Paris", "100 Queen St W, Toronto,
    // ON M5H 2N2") takes only the country, so the city, its province and postal code aren't written twice (item 108)
    const bits = street.split(/[,，]/).map(x => x.trim()), tail = bits[bits.length - 1];
    const line = COUNTRIES.find(c => c.en === country)?.names.test(tail) ? street : bits.slice(1).some(b => unPost(b).toLowerCase() === city.toLowerCase()) ? `${street}, ${country}` : `${street}, ${city}, ${country}`;
    const f = addressFact(w, "Address", line, storeId);
    return f.abroad ? f : null;
  }
  if (!s || !street || !city || !state) return null;
  const whole = usRead(street), rec = usRead(s.address);
  let v = whole && whole.street && whole.state === state && whole.city.toLowerCase() === cityName(city).toLowerCase() ? street : `${street}, ${cityName(city)}, ${state}`;
  const to = usRead(v);
  if (!to) return null;
  if (!to.zip && rec?.zip && rec.state === to.state && rec.city.toLowerCase() === to.city.toLowerCase()) v = `${to.street}, ${to.city}, ${to.state} ${rec.zip}`;
  return addressFact(w, "Address", v, storeId);
}

/** The address of a "fix" put on its store and that store's open applications. Pure; anything else changes nothing. */
export function addressFix(w: Workspace, label: string, value: string, by: "you" | "agent" = "agent", storeId?: string): Carried & { ws: Workspace; ok: boolean } {
  const f = addressFact(w, label, value, storeId), s = f.store;
  if (f.kind !== "fix" || !s) return { ws: w, ok: false, apps: w.apps, lines: [], amend: [], held: [] };
  const r = addressCarry(w, s, f.value, B("From Stores", "来自门店"));
  const { addressApp: _a, addressFrom: _f, ...rest } = s;
  const stores = (w.stores ?? []).map(x => (x.id === s.id ? { ...rest, address: f.value } as Store : x));
  return { ...r, ok: true, ws: audit(by, B("Changed the address", "修改地址"), s.name, carryDetail(r, `${f.value} (was ${s.address})`, `${f.value}（原为 ${s.address}）`))({ ...w, apps: r.apps, stores }) };
}

/** A move sets the store's local permits aside until the new city's are mapped (applyChange, src/core.ts). */
const setAside = (a: Workspace["apps"][number]) => a.level === "city" || a.level === "county";
/** What a move would leave behind on the store's other licenses, for its card to say before anyone confirms it. */
export const moveLeaves = (w: Workspace, s: Store, to: string): Bi | null => { const r = addressCarry(w, s, to, B("", ""), setAside); return addressSaid({ ...r, lines: [] }); };
/** A confirmed move carried to the store's open state and federal applications, and to a business address in Context that
 *  held the old place, so nothing goes on filling the address the store left. */
function moved(before: Workspace, after: Workspace, storeId: string): Workspace {
  const s = before.stores?.find(x => x.id === storeId), v = after.stores?.find(x => x.id === storeId)?.address;
  if (!s || !v || addrKey(v) === addrKey(s.address)) return after;
  const r = addressCarry({ ...after, stores: before.stores }, s, v, B("From Stores", "来自门店"), setAside);
  const facts = after.facts.map(f => (!f.locked && addressFact(before, f.label.en, f.value.en).store?.id === storeId && samePlace(f.value.en, s.address) ? { ...f, value: B(v, v), source: B("The store's move, confirmed in the app", "门店搬迁，已在应用中确认") } : f));
  const stores = after.stores!.map(x => { if (x.id !== storeId) return x; const { addressApp: _a, addressFrom: _f, ...rest } = x; return rest as Store; });
  return { ...after, apps: r.apps, facts, stores };
}
