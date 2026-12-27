/* A store's phone or hours follows the app it came from (docs/AUTONOMY.md item 114, 2026-12-27). Before, a number the
   owner changed in Square after Placetta first read it waited on the store's page with Use this and Keep, a question
   on Placetta about what they had already decided in Square. Now, where the store's value came from that same app
   (phoneFrom, hoursFrom) and nobody typed it since (a value typed on the store's page or said to Odelia has none), the
   app's newer value replaces it, as the owner's own correction does (src/storeContact.ts contactSet): the store, and
   each open application line that held the old value from Stores or from that app. A line someone typed, and anything
   filed or waiting for approval, stays as it was. What another app says, a value the owner kept the record over, two
   different values from one app, or a value that isn't a phone or hours stays a question (placeFills). Pure. */
import type { Workspace } from "./model";
import type { Fact, Filled } from "./connectorFacts";
import { contactSet } from "./storeContact";

/** Each "follow" fact put on its store: the workspace after, and what changed, for the caller's one timeline line
 *  ("Filled 2 from Square: San Jose: phone +1 408-555-0177 (was (408) 555-0123), Health permit, Phone"). */
export function placesFollow(w: Workspace, facts: Fact[]): { ws: Workspace; filled: Filled[] } {
  let ws = w;
  const filled: Filled[] = [];
  for (const f of facts) {
    if (f.status !== "follow" || !f.store || (f.kind !== "store_phone" && f.kind !== "store_hours")) continue;
    const what = f.kind === "store_phone" ? "phone" : "hours";
    // one app that says two things for one store (two of its locations matched it) is no answer: it stays asked
    const same = facts.filter(g => g.kind === f.kind && g.store?.id === f.store!.id && g.source === f.source);
    if (new Set(same.map(g => (what === "phone" ? g.value.replace(/\D/g, "").slice(-10) : g.value.trim()))).size > 1) continue;
    const st = (ws.stores ?? []).find(s => s.id === f.store!.id);
    if (!st || (what === "phone" ? st.phoneFrom : st.hoursFrom) !== f.source) continue;
    const was = st[what] ?? "";
    const r = contactSet(ws, st.id, what, f.value, "agent");
    if (!r.ok || r.ws === ws) continue;
    const fromKey = what === "phone" ? "phoneFrom" : "hoursFrom";
    // the store keeps saying where its value came from; contactSet's own audit line is the caller's one line instead
    ws = { ...r.ws, audit: ws.audit, stores: (r.ws.stores ?? []).map(s => (s.id === st.id ? { ...s, [fromKey]: f.source } : s)) };
    const now = (ws.stores ?? []).find(s => s.id === st.id)?.[what] ?? f.value;
    filled.push({ store: st.name.en, what, value: was ? `${now} (was ${was})` : now, source: f.source });
    for (const l of r.lines) filled.push({ store: st.name.en, what: "line", application: l.name.en, line: l.line, value: now, source: f.source });
  }
  return { ws, filled };
}
