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
import type { Approval, Store, Workspace } from "./model";
import { HOURS_LINE, NOT_PLACE, NOT_STORE_HOURS, NOT_STORE_PHONE, OPEN, PHONE_LINE, PLACE_LINE, addrKey, keptKey, samePhone, samePlace } from "./connectorFacts";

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
  const LINE = what === "phone" ? PHONE_LINE : HOURS_LINE, NOT = what === "phone" ? NOT_STORE_PHONE : NOT_STORE_HOURS;
  const stores = w.stores ?? [];
  const one = stores.length === 1, owned = new Set(stores.flatMap(x => x.apps ?? []));
  const mine = new Set(w.apps.filter(a => (s.apps ?? []).includes(a.id) || (one && !owned.has(a.id))).map(a => a.id));
  const lines: ContactLine[] = [];
  const apps = w.apps.map(a => {
    if (!mine.has(a.id) || !OPEN.has(a.status) || a.yours) return a;
    let changed = false;
    const fields = a.fields.map(f => {
      const label = f.label.en;
      if (!LINE.test(label) || NOT.test(label)) return f;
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

/** Which of a store's two lines a business fact names (docs/AUTONOMY.md item 81, 2026-12-20): "Phone", "Business
 *  phone", "Telephone", "电话" the store's phone; "Hours", "Business hours", "Opening hours", "营业时间" its hours. Null
 *  for anything else, an owner's cell, a fax or staff hours among them, the same exclusions the forms' lines use. A
 *  label can still name whose it is ("Flushing phone", "Landlord phone"): factStores reads that. */
export function factContactWhat(label: string): ContactWhat | null {
  const l = String(label ?? "").trim();
  if (!l || l.length > 60) return null;
  if (PHONE_LINE.test(l) && !NOT_STORE_PHONE.test(l) && !/\b(number of|carrier|plan|bill)\b/i.test(l)) return "phone";
  if ((HOURS_LINE.test(l) || /\b(hours|opening times?)\b|营业时间/i.test(l)) && !NOT_STORE_HOURS.test(l) && !/\b(number|total)\b/i.test(l)) return "hours";
  return null;
}

/** The words a label uses for any store's phone or hours, which say nothing about whose it is. */
const PLAIN = new Set("phone telephone tel number no hours opening open operating operation times time days business store stores shop restaurant cafe location branch company our the of and for at in is s contact customer customers public general new current regular daily".split(" "));
const PLAIN_ZH = /电话|号码|营业|时间|门店|分店|店铺|商店|餐厅|公司|企业|联系|我们|的|店|新/g;
const WAYS: Record<string, string> = { street: "st", avenue: "ave", av: "ave", road: "rd", boulevard: "blvd", drive: "dr", saint: "st" };
const wordsOf = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u3400-\u9fff]+/g, " ").split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(x => WAYS[x] ?? x);

/** Whose phone or hours a label is (docs/AUTONOMY.md item 85, 2026-12-21). names: false, the label says only "phone" or
 *  "business hours". names: true, it says whose, and `stores` are the ones whose name or address holds every word of
 *  it: "Flushing phone" the Flushing store's, "Landlord phone" or "Sign contractor telephone" nobody's here, so a number
 *  that belongs to someone else never lands on a store. */
export function factStores(w: Workspace, label: string): { names: boolean; stores: Store[] } {
  const zh = label.replace(PLAIN_ZH, " ").match(/[\u3400-\u9fff]+/g) ?? [];
  const words = wordsOf(label).filter(x => !PLAIN.has(x));
  // "Main phone" is the business's own; "Main St phone" a street's
  if (!zh.length && (!words.length || (words.length === 1 && words[0] === "main"))) return { names: false, stores: [] };
  const holds = (text: string) => { const on = new Set(wordsOf(text)); return words.every(x => on.has(x)) && zh.every(x => x.length > 1 && text.includes(x)); };
  const stores = (w.stores ?? []).filter(s => holds(`${s.name.en} ${s.name.zh} ${s.address}`));
  // the business's own name says no more than "our": "Lucky Leaf phone"
  if (!stores.length && holds(`${w.business.en} ${w.business.zh}`)) return { names: false, stores: [] };
  return { names: true, stores };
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
  return c?.op === "set_fact" ? factToStore(y, c.label.en, c.value, "you", c.store).ws : y;
}

/* ------------------------------ the address (item 82) ------------------------------ */

/** The applications that are this store's: its own, and with one store the business's applications that belong to no
 *  store (its company filings), as contactSet reads them. */
function storeApps(w: Workspace, s: Store): Set<string> {
  const stores = w.stores ?? [], one = stores.length === 1, owned = new Set(stores.flatMap(x => x.apps ?? []));
  return new Set(w.apps.filter(a => (s.apps ?? []).includes(a.id) || (one && !owned.has(a.id))).map(a => a.id));
}
/** A line that asks for the store's own premises, not a mailing, home or agent's address. */
const premisesLine = (f: { id: string; label: Bi }) => f.id === "premises" || (PLACE_LINE.test(f.label.en) && !NOT_PLACE.test(f.label.en));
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
  const old = s.address, v = p.value, from = s.addressFrom;
  const ours = new Set(["From Stores", ...(from ? [`From ${from}`] : [])]);
  const mine = storeApps(w, s);
  const lines: ContactLine[] = [], amend: ContactLine[] = [], held: ContactLine[] = [];
  const line = (a: Workspace["apps"][number], label: string): ContactLine => ({ application: a.id, name: a.name, line: label.replace(/^line [\w.-]+:\s*/i, "") });
  const apps = w.apps.map(a => {
    if (!mine.has(a.id) || a.yours) return a;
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
      const held1 = !!f.value.trim() && addrKey(f.value) !== addrKey(v) && (addrKey(f.value) === addrKey(old) || (samePlace(f.value, old) && ours.has(f.from?.en ?? "")));
      const empty = !f.value.trim();
      if (!held1 && !empty) return f;
      changed = true;
      lines.push(line(a, f.label.en));
      const { quote: _q, from: _f, ...bare } = f;
      return { ...bare, value: v, from: B(`From ${p.source}`, `来自 ${p.source}`) };
    });
    return changed ? { ...a, fields } : a;
  });
  const stores = (w.stores ?? []).map(x => (x.id === storeId ? { ...rest, address: v, addressFrom: p.source } as Store : x));
  const n = new Set(lines.map(l => l.application)).size;
  const detail = B(`${v} (${p.source}; was ${old})${n ? `; changed on ${n === 1 ? "1 application" : `${n} applications`}` : ""}${amend.length ? `; ${amend.length === 1 ? "1 filed license needs" : `${amend.length} filed licenses need`} an amendment` : ""}`,
    `${v}（${p.source}；原为 ${old}）${n ? `；已同步到 ${n} 份申请` : ""}${amend.length ? `；${amend.length} 份已提交的执照需要变更申请` : ""}`);
  return { ws: audit("you", B("Changed the address", "修改地址"), s.name, detail)({ ...w, apps, stores }), ok: true, lines, amend, held };
}

/** What she says after the address changed: the forms that took it, and the licenses that still carry the old one. */
export function addressSaid(r: { lines: ContactLine[]; amend: ContactLine[]; held: ContactLine[] }): Bi | null {
  const list = (names: Bi[], k: "en" | "zh") => { const u = [...new Set(names.map(n => n[k]))]; return k === "zh" ? u.join("、") : u.length === 1 ? u[0] : `${u.slice(0, -1).join(", ")} and ${u[u.length - 1]}`; };
  const parts: Bi[] = [];
  if (r.lines.length) { const n = r.lines.map(l => l.name); parts.push(B(`The new address is on ${list(n, "en")} too.`, `新地址已同步到${list(n, "zh")}。`)); }
  if (r.held.length) { const n = r.held.map(l => l.name); parts.push(B(`${list(n, "en")} ${r.held.length === 1 ? "is" : "are"} waiting for your approval with the old address: change it there before you approve.`, `${list(n, "zh")}仍是旧地址，正在等您批准：批准前请先在申请中修改。`)); }
  if (r.amend.length) { const n = r.amend.map(l => l.name); parts.push(B(`${list(n, "en")} ${r.amend.length === 1 ? "was" : "were"} filed with the old address, so ${r.amend.length === 1 ? "it needs" : "they need"} an amendment; nothing was sent.`, `${list(n, "zh")}是用旧地址提交的，需要办理变更；尚未发送任何内容。`)); }
  return parts.length ? B(parts.map(x => x.en).join(" "), parts.map(x => x.zh).join("")) : null;
}
