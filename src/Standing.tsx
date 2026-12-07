import { useMemo } from "react";
import { useApp } from "./ctx";
import { daysFromNow, fmtDay } from "./time";
import { nextIn, placeLine, standing, STATES, STATE_WORD, type Next, type Place } from "./standing.ts";

/* Where you stand (Stores, above the map): each country and city the business is in, with its stores' states as one
   bar of solid parts and the same in words (src/standing.ts). A place with one store opens it; a place with more takes
   the map there. Nothing here is a score: every part of a bar is a store.

   Under a place that needs the owner, the one thing it needs, and a way to hand it to Odelia (Dec 4, the founder: "make
   it so odelia can use the store tools herself without the customer needing to touch"). It's said once, on the most
   exact place in the list (a city, or a country listed without its cities), not again on every level above it. */

export function Standing({ onOpen }: { onOpen: (id: string) => void }) {
  const { b, ws, lang, ask, go: goTo } = useApp();
  const zh = lang === "zh";
  const today = daysFromNow(0);
  const places = useMemo(() => standing(ws, today), [ws, today]);
  if (!places.length) return null;
  const shown = new Set(STATES.filter(k => places.some(p => p.n[k])));
  // the most exact place: none of the places listed after it is a part of it
  const exact = (p: Place) => !places.some(q => q !== p && q.stores.length < p.stores.length && q.stores.every(id => p.stores.includes(id)));
  const words = (n: Next) => !n.date || !n.what ? b(n.line)
    : zh ? `${n.storeName.zh}：${n.what.zh}${n.late ? "已于" : "将于"}${fmtDay(n.date, lang)}到期`
    : `${n.storeName.en}: ${n.own ? "" : "the "}${n.what.en} ${n.late ? "ran out" : "runs out"} ${fmtDay(n.date, lang)}`;
  const go = (p: Place) => {
    if (p.stores.length === 1) { onOpen(p.stores[0]); return; }
    window.dispatchEvent(new CustomEvent("placetta:map-place", { detail: { cc: p.cc, city: p.city } }));
    document.querySelector(".wm")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <section className="sd" aria-label={zh ? "各地状态" : "Where you stand"}>
      <h2 className="sd-h">{zh ? "各地状态" : "Where you stand"}</h2>
      <ul className="sd-l">
        {places.map(p => {
          const next = exact(p) ? nextIn(ws, p, today) : null;
          // a single store's place that needs the owner says so with the one thing it needs, on the line under it:
          // "Needs you" beside its name as well said it twice (Dec 7)
          const said = next?.state === "needs" && p.stores.length === 1;
          return (
            <li key={p.key} className={"sd-r lv-" + p.level + (p.level === "city" && p.st ? " in-st" : "")}>
              <button type="button" className="sd-b" onClick={() => go(p)}>
                <span className="sd-n">{b(p.name)}</span>
                {/* a bar only when it has parts to show: all in one state it is just a line, and the words already say it */}
                {STATES.filter(k => p.n[k]).length > 1 && <span className="sd-bar" aria-hidden="true">{STATES.filter(k => p.n[k]).map(k => <i key={k} className={"s-" + k} style={{ flexGrow: p.n[k] }} />)}</span>}
                {!said && <span className="sd-c">{placeLine(p, lang)}</span>}
              </button>
              {next?.state === "needs" && (
                <p className="sd-next">
                  <span>{words(next)}</span>
                  {next.approval
                    // an approval is the owner's own tap: it opens where it waits, not a job for Odelia
                    ? <button type="button" className="pill quiet sm sd-hand" onClick={() => goTo("odelia", "updates")}>{zh ? "去批准" : "Review"}</button>
                    : <button type="button" className="pill quiet sm sd-hand" onClick={() => ask(zh ? `请处理这件事：${words(next)}` : `Take care of this: ${words(next)}`)}>{zh ? "交给 Odelia" : "Hand to Odelia"}</button>}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {shown.size > 1 && <p className="sd-key">{STATES.filter(k => shown.has(k)).map(k => <span key={k}><i className={"s-" + k} aria-hidden="true" />{b(STATE_WORD[k])}</span>)}</p>}
    </section>
  );
}
