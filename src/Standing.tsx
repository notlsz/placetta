import { useMemo } from "react";
import { useApp } from "./ctx";
import { daysFromNow } from "./time";
import { placeLine, standing, STATES, STATE_WORD, type Place } from "./standing";

/* Where you stand (Stores, above the map): each country and city the business is in, with its stores' states as one
   bar of solid parts and the same in words (src/standing.ts). A place with one store opens it; a place with more takes
   the map there. Nothing here is a score: every part of a bar is a store. */

export function Standing({ onOpen }: { onOpen: (id: string) => void }) {
  const { b, ws, lang } = useApp();
  const zh = lang === "zh";
  const today = daysFromNow(0);
  const places = useMemo(() => standing(ws, today), [ws, today]);
  if (!places.length) return null;
  const shown = new Set(STATES.filter(k => places.some(p => p.n[k])));
  const go = (p: Place) => {
    if (p.stores.length === 1) { onOpen(p.stores[0]); return; }
    window.dispatchEvent(new CustomEvent("placetta:map-place", { detail: { cc: p.cc, city: p.city } }));
    document.querySelector(".wm")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <section className="sd" aria-label={zh ? "各地状态" : "Where you stand"}>
      <h2 className="sd-h">{zh ? "各地状态" : "Where you stand"}</h2>
      <ul className="sd-l">
        {places.map(p => (
          <li key={p.key} className={"sd-r lv-" + p.level}>
            <button type="button" className="sd-b" onClick={() => go(p)}>
              <span className="sd-n">{b(p.name)}</span>
              <span className="sd-bar" aria-hidden="true">{STATES.filter(k => p.n[k]).map(k => <i key={k} className={"s-" + k} style={{ flexGrow: p.n[k] }} />)}</span>
              <span className="sd-c">{placeLine(p, lang)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="sd-key">{STATES.filter(k => shown.has(k)).map(k => <span key={k}><i className={"s-" + k} aria-hidden="true" />{b(STATE_WORD[k])}</span>)}</p>
    </section>
  );
}
