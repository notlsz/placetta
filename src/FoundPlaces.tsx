import { useState } from "react";
import { useApp } from "./ctx";
import { B, type Bi, type FoundPlace } from "./model";
import { placesWaiting } from "./connectorFacts";
import { addFound, notAStore } from "./placesFound";
import "./found.css";

/** The locations a connected app has that aren't stores here yet (docs/AUTONOMY.md item 89, src/placesFound.ts), each
 *  settled in one tap: It's open, Opening soon, or Not a store. The app's own address, phone and hours come with it, so
 *  nothing is typed. When the last one is settled, Odelia maps the permits of the ones opening, in one job (their names are kept by the page,
 *  since the list moves under the stores the moment there is one). */
export function FoundPlaces({ opening, setOpening }: { opening: string[]; setOpening: (names: string[]) => void }) {
  const { b, lang, ws, editWs, say, busy, ask, cloud } = useApp();
  const zh = lang === "zh", [all, setAll] = useState(false);
  const list = placesWaiting(ws);
  if (!list.length || cloud?.viewer) return null;
  const apps = [...new Set(list.map(p => p.source))], from = apps.length === 1 ? apps[0] : zh ? "您的应用" : "Your apps";
  // one job for every store opening, once nothing here waits: a job started at the first tap would hold the other taps
  const settled = (names: string[], said: Bi, last: boolean) => {
    setOpening(names); say(b(said));
    if (!last || !names.length || (cloud && cloud.plan === "none")) return;
    setOpening([]);
    setTimeout(() => ask(zh ? `为${names.join("、")}梳理开业所需的许可` : `Map the permits ${names.join(" and ")} ${names.length === 1 ? "needs" : "need"} to open`), 0);
  };
  const add = (p: FoundPlace, stage: "open" | "opening") => {
    const r = addFound(ws, p, stage);
    if (!r) return;
    editWs(() => r.ws);
    settled(stage === "opening" ? [...opening, p.name] : opening, B(`Added ${p.name}.`, `已添加${p.name}。`), !placesWaiting(r.ws).length);
  };
  const no = (p: FoundPlace) => { const next = notAStore(ws, p); editWs(() => next); settled(opening, B("Left out. Tell Odelia if that changes.", "已排除。如有变化，告诉 Odelia 即可。"), !placesWaiting(next).length); };
  const shown = all ? list : list.slice(0, 5);
  return (
    <section className="found" aria-labelledby="found-h">
      <h2 className="sd-h" id="found-h">{zh ? `${from}中有 ${list.length} 个地点尚未添加` : `${from} ${apps.length === 1 ? "has" : "have"} ${list.length === 1 ? "a location" : `${list.length} locations`} you haven't added`}</h2>
      <ul>
        {shown.map(p => (
          <li key={p.source + p.address} className="found-row">
            <span className="found-tx"><b>{p.name}</b><small>{p.address}{apps.length > 1 ? (zh ? `（${p.source}）` : `, from ${p.source}`) : ""}</small></span>
            <span className="found-act" role="group" aria-label={p.name}>
              <button type="button" className="pill quiet sm" disabled={busy} onClick={() => add(p, "open")}>{zh ? "已开业" : "It's open"}</button>
              <button type="button" className="pill quiet sm" disabled={busy} onClick={() => add(p, "opening")}>{zh ? "即将开业" : "Opening soon"}</button>
              <button type="button" className="lnk quiet found-no" disabled={busy} onClick={() => no(p)}>{zh ? "不是门店" : "Not a store"}</button>
            </span>
          </li>
        ))}
      </ul>
      {list.length > shown.length && <button type="button" className="lnk found-all" onClick={() => setAll(true)}>{zh ? `查看全部 ${list.length} 个` : `See all ${list.length}`}</button>}
    </section>
  );
}
