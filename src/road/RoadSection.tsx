import { lazy, Suspense, useMemo, useState } from "react";
import { useApp } from "../ctx";
import { useEvidence } from "../evidence";
import { Guard } from "../SafeBoundary";
import { daysFromNow } from "../time";
import type { Store } from "../model";
import { firstRoad, roadOf } from "./road";
import "./road.css";

/* Step inside: the store as it will open, on the Stores page (the one that opens next, with the others one tap away) and
   at the top of a store's own page. It loads only where there is a license to show, inside a quiet boundary: if it can't draw, the page is
   the page without it (docs/LESSONS.md, every visual that isn't ours to break sits in one). */
const RoadView = lazy(() => import("./RoadView"));

export function RoadSection({ store }: { store?: Store }) {
  const { b, ws, lang, openApp, ask } = useApp(), ev = useEvidence(), today = daysFromNow(0), zh = lang === "zh";
  const roads = useMemo(() => (store ? [store] : ws.stores ?? []).map(s => ({ s, road: roadOf(s, ws, today, ev) })).filter(x => !!x.road), [store, ws, today, ev]);
  const [on, setOn] = useState<string | null>(null);
  const first = store ? roads[0]?.s.id : firstRoad(ws, today, ev)?.store.id, now = roads.find(x => x.s.id === on) ?? roads.find(x => x.s.id === first) ?? roads[0];
  if (!now?.road) return null;
  return (
    <section className="rd-sec" aria-label={zh ? "走进店里" : "Step inside"}>
      {!store && <div className="rd-head">
        <h2 className="sd-h">{zh ? "走进店里" : "Step inside"}</h2>
        {roads.length > 1 && <div className="rd-stores">{roads.slice(0, 6).map(x => <button key={x.s.id} type="button" aria-pressed={x.s.id === now.s.id} onClick={() => setOn(x.s.id)}>{b(x.s.name)}</button>)}</div>}
      </div>}
      <Guard quiet><Suspense fallback={<div className="rd-wait" aria-hidden="true" />}><RoadView key={now.s.id} store={now.s} road={now.road} onOpen={id => openApp(id)} onAsk={say => ask(say)} /></Suspense></Guard>
    </section>
  );
}
