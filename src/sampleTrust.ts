/* Status pages in the sample (no account): every control works, the way it does with one.

   Before (the founder, 2026-12-03, pasting the sheet: "make all these work"): the sample showed the whole sheet, the
   store, who it's for, what shows, how long, a password, and then one grey line, "the sample doesn't make real links".
   Nothing on it did anything.

   Now the sample makes a link and its QR code, and the link opens a real page (/app/trust/sample-<store>.<choices>):
     what shows, how long it lasts and its password travel in the link itself, so it opens on any phone that scans it
     this browser also keeps the link (localStorage), so here it does everything an account's link does: it counts its
       opens, follows a change to what shows at once, takes a password on or off, stops when revoked, and a viewer's
       request for documents lands in the owner's sheet to answer or decline
   What it can't do without a server, said on the page where it matters: a link opened on another device can't learn it
   was revoked or changed here, and it shows the sample store. An account's link has none of those limits.

   The functions take the same arguments and return the same shapes as src/cloud/trustApi.ts, so the sheet and the page
   call one or the other and nothing else differs. Nothing here is a secret: the sample's password is kept as a short
   fingerprint, enough to show how a locked page behaves. */

import { SAMPLE } from "./model";
import { daysFromNow } from "./time";
import { SHOW_DEFAULT, SHOW_KEYS, trustSnapshot, trustView, type TrustShow, type TrustSnapshot } from "./trust";
import type { TrustLink, TrustPage, TrustRequest } from "./cloud/trustApi";

type Kept = TrustLink & { days: number; pw?: string; snapshot?: TrustSnapshot };
type Store = { links: Kept[]; reqs: TrustRequest[] };
const KEY = "placetta.sample.trust.v1";

let mem: Store = { links: [], reqs: [] };   // where there is no localStorage (a private window), this visit still works
const read = (): Store => {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Store | null; if (s && Array.isArray(s.links) && Array.isArray(s.reqs)) mem = s; } catch { /* keep this visit's */ }
  return mem;
};
const write = (s: Store) => { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* this visit only */ } };

const id8 = () => { const a = new Uint8Array(6); try { crypto.getRandomValues(a); } catch { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); } return [...a].map(x => x.toString(16).padStart(2, "0")).join(""); };
/** A short fingerprint of a password (FNV-1a, twice): the sample's stand-in for the hash an account keeps. */
export const fingerprint = (pw: string) => {
  const run = (seed: number) => { let h = seed; for (const ch of pw) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); };
  return run(0x811c9dc5) + run(0x9747b28c);
};
const b64 = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

/** What a link carries in itself: its id, what shows (one bit a choice), how many days, the day it was made, and the
 *  password's fingerprint when it has one. */
type Carried = { i: string; s: number; d: number; c: string; p?: string };
const bits = (show: TrustShow) => SHOW_KEYS.reduce((n, k, i) => n | (show[k] !== false ? 1 << i : 0), 0);
const unbits = (n: number): TrustShow => Object.fromEntries(SHOW_KEYS.map((k, i) => [k, !!(n & (1 << i))])) as TrustShow;
export const sampleToken = (store: string, c: Carried) => `sample-${store}.${b64(JSON.stringify(c))}`;
export function readSampleToken(token: string): { store?: string; carried?: Carried } {
  const m = /^sample(?:-([a-z0-9-]{1,40}))?(?:\.([A-Za-z0-9_-]{1,400}))?$/.exec(token);
  if (!m) return {};
  let carried: Carried | undefined;
  try { const o = m[2] ? JSON.parse(unb64(m[2])) as Carried : undefined; if (o && typeof o.i === "string" && Number.isFinite(o.s) && Number.isFinite(o.d) && /^\d{4}-\d{2}-\d{2}$/.test(o.c)) carried = o; } catch { /* a link someone cut short: the plain sample page */ }
  return { store: m[1], carried };
}
const ends = (made: string, days: number) => (days > 0 ? new Date(Date.parse(made.slice(0, 10) + "T00:00:00Z") + days * 864e5).toISOString() : null);
const pub = ({ pw, days: _d, snapshot: _s, ...l }: Kept): TrustLink => ({ ...l, locked: !!pw, open_requests: read().reqs.filter(r => r.link_id === l.id && r.status === "open").length });

export async function trustList(_ws: string): Promise<TrustLink[]> { return read().links.map(pub); }
export async function trustCreate(_ws: string, store: string, label: string, show: TrustShow, days: number, snapshot: TrustSnapshot, password?: string) {
  if (password && password.length < 6) throw new Error("A password is 6 characters or more.");
  const s = read(), id = id8(), made = new Date().toISOString(), pw = password ? fingerprint(password) : undefined;
  const link: Kept = { id, store_id: store, label: label.slice(0, 80), prefix: id.slice(0, 8), show, snapshot_at: made, created_at: made, expires_at: ends(made, days), revoked_at: null, views: 0, last_viewed_at: null, open_requests: 0, days, pw, snapshot };
  write({ ...s, links: [link, ...s.links].slice(0, 40) });
  return { id, prefix: link.prefix, token: sampleToken(store, { i: id, s: bits(show), d: days, c: made.slice(0, 10), ...(pw ? { p: pw } : {}) }), expires_at: link.expires_at };
}
const change = (id: string, f: (l: Kept) => Kept) => { const s = read(); if (!s.links.some(l => l.id === id)) throw new Error("That link isn't here any more."); write({ ...s, links: s.links.map(l => (l.id === id ? f(l) : l)) }); return true; };
export async function trustUpdate(id: string, show: TrustShow, label?: string) { return change(id, l => ({ ...l, show, ...(label != null ? { label } : {}) })); }
export async function trustPassword(id: string, password: string) {
  if (password && password.length < 6) throw new Error("A password is 6 characters or more.");
  return change(id, l => ({ ...l, pw: password ? fingerprint(password) : undefined }));
}
export async function trustRevoke(id: string) { return change(id, l => ({ ...l, revoked_at: new Date().toISOString() })); }
export async function trustRequests(_ws: string): Promise<TrustRequest[]> { return read().reqs; }
export async function trustRequestClose(id: string, status: "sent" | "declined") { const s = read(); write({ ...s, reqs: s.reqs.map(r => (r.id === id ? { ...r, status } : r)) }); return true; }

/** What a sample link is now: this browser's own record of it when it has one (so a change here shows at once), else
 *  what the link carries. */
function resolve(token: string) {
  const { store, carried } = readSampleToken(token);
  const kept = carried ? read().links.find(l => l.id === carried.i) : undefined;
  const id = kept?.store_id ?? (store && (SAMPLE.stores ?? []).some(s => s.id === store) ? store : (SAMPLE.stores ?? [])[0]?.id ?? "");
  const made = kept?.created_at ?? (carried ? carried.c + "T00:00:00Z" : new Date().toISOString());
  return {
    kept, store: id,
    show: kept?.show ?? (carried ? unbits(carried.s) : SHOW_DEFAULT),
    pw: kept ? kept.pw : carried?.p,
    expires_at: kept ? kept.expires_at : carried ? ends(made, carried.d) : new Date(Date.now() + 90 * 864e5).toISOString(),
    revoked: !!kept?.revoked_at,
    snapshot: kept?.snapshot,
  };
}

/** The public page of a sample link: gone when revoked or past its end, locked until its password, else the store. */
export async function trustPage(token: string, password?: string): Promise<TrustPage> {
  const r = resolve(token), today = daysFromNow(0);
  if (r.revoked || (r.expires_at && Date.parse(r.expires_at) <= Date.now())) return { status: "gone" };
  if (r.pw && (!password || fingerprint(password) !== r.pw)) return { status: "locked", ...(password ? { wrong: true } : {}) };
  if (r.kept) { const s = read(), at = new Date().toISOString(); write({ ...s, links: s.links.map(l => (l.id === r.kept!.id ? { ...l, views: l.views + 1, last_viewed_at: at } : l)) }); }
  const snap = r.snapshot ?? trustSnapshot(SAMPLE, r.store, today) ?? { rows: [] };
  return { status: "ok", snapshot_at: r.kept?.snapshot_at ?? new Date().toISOString(), expires_at: r.expires_at, ...trustView(snap, r.show, today) };
}
/** A viewer asks for documents: it lands in the owner's sheet in this browser, open until answered or declined. */
export async function trustAsk(token: string, f: { name: string; email: string; org: string; note: string }, password?: string): Promise<{ status: "ok" | "gone" | "locked" }> {
  const r = resolve(token);
  if (r.revoked || (r.expires_at && Date.parse(r.expires_at) <= Date.now())) return { status: "gone" };
  if (r.pw && (!password || fingerprint(password) !== r.pw)) return { status: "locked" };
  if (r.kept) {
    const s = read();
    write({ ...s, reqs: [{ id: id8(), link_id: r.kept.id, prefix: r.kept.prefix, label: r.kept.label, name: f.name.slice(0, 120), email: f.email.slice(0, 200), org: f.org.slice(0, 120), note: f.note.slice(0, 1000), status: "open" as const, created_at: new Date().toISOString() }, ...s.reqs].slice(0, 60) });
  }
  return { status: "ok" };
}
