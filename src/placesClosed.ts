/* A store the business's own app marks closed (docs/AUTONOMY.md item 98, 2026-12-23). Before, Square's INACTIVE
   locations and Shopify's deactivated ones were dropped without a word, and Google's "permanently closed" wasn't read at
   all, so a closed shop was either a row on Stores to answer Not a store, or a store Placetta kept renewing licenses for
   until someone said so. Now a location an app marks closed is never offered as a store (integrations places.ts puts it in
   `closed`), and when it is a store Placetta tracks, its page says so with two taps: Still open, or Remove it (the same
   confirmation card remove_store puts up; nothing changes until the owner confirms). Odelia never closes a store alone.
   Pure; tested in scripts/connector-facts-test.ts. */
import { B } from "./bi";
import { addApproval, audit } from "./core";
import { samePlace, type PlaceRecord } from "./connectorFacts";
import type { Store, Workspace } from "./model";
import { removeStore, staffOffLines } from "./storeStaff";

const line = (a: PlaceRecord["address"]) => [a.line1, a.line2, [a.city, [a.state, a.zip].map(x => x?.trim()).filter(Boolean).join(" ")].filter(Boolean).join(", ")].filter(Boolean).join(", ");
/** What the owner said when they kept a store the app marks closed: that app never raises it again. */
export const closedKey = (source: string) => `closed:${source}`;

/** The stores the apps just read mark closed, each marked on its page once (and one quiet line in the timeline). `read`:
 *  the apps that answered, by name; a store one of them no longer marks closed (reopened there) loses its mark, and an
 *  app that didn't answer keeps what it said. A store the owner said is still open isn't marked by that app again. */
export function closedOnto(w: Workspace, closed: PlaceRecord[], read: string[], day: string): Workspace {
  const stores = w.stores ?? [];
  if (!stores.length) return w;
  const named: Store[] = [];
  const next = stores.map(s => {
    const hit = s.address ? closed.slice(0, 60).find(p => p?.address && typeof p.address.line1 === "string" && !(s.contactKept ?? []).includes(closedKey(p.source)) && samePlace(s.address, line(p.address))) : undefined;
    if (hit) {
      if (s.closedApp?.source === hit.source) return s;
      named.push(s);
      return { ...s, closedApp: { source: hit.source, on: day } };
    }
    if (s.closedApp && read.includes(s.closedApp.source)) { const { closedApp: _gone, ...rest } = s; return rest as Store; }
    return s;
  });
  if (next.every((s, i) => s === stores[i])) return w;
  const ws: Workspace = { ...w, stores: next };
  return named.reduce((acc: Workspace, s) => audit("agent", B(`${s.name.en}: ${next.find(x => x.id === s.id)!.closedApp!.source} marks it closed`, `${s.name.zh}：${next.find(x => x.id === s.id)!.closedApp!.source} 显示已关闭`), s.name,
    B("Nothing was changed. On the store's page: Still open, or Remove it.", "未做任何更改。请在门店页面选择“仍在营业”或“移除”。"))(acc), ws);
}

/** The owner's tap on the store's page. "open": the mark goes, and that app never marks this store closed again. "remove":
 *  the remove_store confirmation card, as Odelia's tool puts it up; the store stays until it's confirmed. */
export function closedAnswer(w: Workspace, storeId: string, choice: "open" | "remove"): { ws: Workspace; ok: boolean; approval?: string } {
  const s = (w.stores ?? []).find(x => x.id === storeId), c = s?.closedApp;
  if (!s || !c) return { ws: w, ok: false };
  if (choice === "open") {
    const { closedApp: _gone, ...rest } = s, key = closedKey(c.source);
    const stores = (w.stores ?? []).map(x => (x.id === storeId ? { ...rest, contactKept: [...(x.contactKept ?? []).filter(k => k !== key), key].slice(-40) } as Store : x));
    return { ws: audit("you", B("Kept the store open", "门店仍在营业"), s.name, B(`${c.source} marks it closed`, `${c.source} 显示已关闭`))({ ...w, stores }), ok: true };
  }
  const twin = w.approvals.find(a => a.kind === "change" && a.change?.op === "remove_store" && a.change.store === storeId);
  if (twin) return { ws: w, ok: true, approval: twin.id };
  const id = `ap-chg-closed-${storeId}`.slice(0, 80);
  const open = (s.apps ?? []).some(a => !["filing", "review", "approved"].includes(w.apps.find(x => x.id === a)?.status ?? ""));
  const ws = addApproval({ id, kind: "change", change: removeStore(w, storeId), title: B(`Remove ${s.name.en}`, `移除${s.name.zh}`), action: B("Confirm removal", "确认移除"),
    does: [B(`Remove ${s.name.en} (${s.address}) from Stores`, `从门店中移除${s.name.zh}（${s.address}）`),
      ...(open ? [B("Remove its applications that aren't filed yet, with their approvals and deadlines. Filed ones stay on record", "移除其尚未提交的申请及相关审批和截止日期，已提交的保留记录")] : []),
      ...staffOffLines(w, storeId)],
    data: [{ id: "why", label: B("Why", "原因"), value: `${c.source} marks this location closed` }] })(w);
  return { ws: audit("you", B("Asked to confirm a change", "请求确认更改"), s.name, B("Remove", "移除"))(ws), ok: true, approval: id };
}
