// A store's phone and hours, corrected where the owner sees the store (docs/AUTONOMY.md item 77, 2026-12-19). Square,
// Clover, Shopify, Toast and Google Business Profile fill each store's phone and hours (src/connectorFacts.ts
// placeFills), and every open form's phone and hours lines take them. Before, the store's page showed neither, so a
// wrong number from an app went onto filings unseen, and changing it meant asking Odelia and then fixing each form's
// line by hand. Now the page shows both with the app each came from, and the owner's correction is saved on that store
// and carried the same moment to every open application line that holds the old value Placetta put there (from the
// app or from Stores). A line someone typed, a line that says something else, and anything filed or waiting for
// approval are never touched. Pure: the store's page applies it and says what changed.
import { B, type Bi } from "./bi";
import { audit } from "./core";
import type { Store, Workspace } from "./model";
import { HOURS_LINE, NOT_STORE_HOURS, NOT_STORE_PHONE, OPEN, PHONE_LINE, keptKey, samePhone } from "./connectorFacts";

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
 *  for anything else, an owner's cell, a fax or staff hours among them, the same exclusions the forms' lines use. */
export function factContactWhat(label: string): ContactWhat | null {
  const l = String(label ?? "").trim();
  if (!l || l.length > 60) return null;
  if (PHONE_LINE.test(l) && !NOT_STORE_PHONE.test(l) && !/\b(number of|carrier|plan|bill)\b/i.test(l)) return "phone";
  if ((HOURS_LINE.test(l) || /^((store|shop|restaurant|our|business) )?(hours|opening times?|open hours)$/i.test(l)) && !NOT_STORE_HOURS.test(l)) return "hours";
  return null;
}

/** A phone or hours saved as a business fact ("remember our phone is ...", remember, or a change card confirmed in the
 *  app) reaches the store too. Before, the fact sat in Context while the store kept the app's old number, and every
 *  form took the store's. With one store it goes through contactSet, the same correction as the store's page; with
 *  several, no store changes and `stores` holds their names, so Odelia asks which in one question. Nothing for another
 *  fact, a value that can't be a phone or hours, or a business with no store. */
export function factToStore(w: Workspace, label: string, value: string, by: "you" | "agent" = "agent"): { ws: Workspace; what: ContactWhat | null; store?: Store; lines: ContactLine[]; stores: Bi[] } {
  const what = factContactWhat(label), stores = w.stores ?? [];
  if (!what || !stores.length || contactClean(what, value) === null || !contactClean(what, value)) return { ws: w, what: null, lines: [], stores: [] };
  if (stores.length > 1) return { ws: w, what, lines: [], stores: stores.map(s => s.name) };
  const r = contactSet(w, stores[0].id, what, value, by);
  return r.ok ? { ws: r.ws, what, store: r.ws.stores?.[0] ?? stores[0], lines: r.lines, stores: [] } : { ws: w, what: null, lines: [], stores: [] };
}
