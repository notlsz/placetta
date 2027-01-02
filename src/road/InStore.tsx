import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { useApp } from "../ctx";
import { useEvidence } from "../evidence";
import { Guard } from "../SafeBoundary";
import { daysFromNow } from "../time";
import { I } from "../ui";
import { isDark, untilTurn } from "./hour";
import { homeStore, Room } from "./room";
import type { Came } from "./HomeRoom";
import { LineChip, LinePanel, lineNews, useLine } from "../line/OwnerLine";
import { DayPage, pageDue } from "./DayPage";
import "./room.css";

/* Home's page, and the store it stands in when the workspace has one of the photographed kind (room.ts). Without one, or if
   the pictures can't be drawn, Home is the page it was: the words and the thing on the desk never wait for the room. */
const HomeRoom = lazy(() => import("./HomeRoom"));

/** ?hour=night or ?hour=day in the address shows either for the rest of the visit: the tests, and whoever wants to look. */
const asked = (): boolean | null => { try { const q = new URLSearchParams(location.search).get("hour"); if (q) sessionStorage.setItem("placetta-hour", q); const v = q ?? sessionStorage.getItem("placetta-hour"); return v === "night" ? true : v === "day" ? false : null; } catch { return null; } };
const darkNow = () => asked() ?? isDark(new Date());
/** Night falls on a page that is open. */
function useDark(): boolean { const [d, set] = useState(darkNow); useEffect(() => { let t = 0; const wait = () => { t = window.setTimeout(() => { set(darkNow()); wait(); }, untilTurn(new Date())); }; wait(); return () => clearTimeout(t); }, []); return d; }

export function InStore({ at, now, need = 0, children }: { /** the license on the desk */ at?: string; /** there is a line under the desk */ now?: boolean; /** how many things want the owner */ need?: number; children: ReactNode }) {
  const { ws, lang } = useApp(), ev = useEvidence(), today = daysFromNow(0), dark = useDark(), zh = lang === "zh";
  const pick = useMemo(() => homeStore(ws, at, today, ev), [ws, at, today, ev]), [came, setCame] = useState<Came | null>(null);
  useEffect(() => { if (!came) return; const t = setTimeout(() => setCame(null), 9000); return () => clearTimeout(t); }, [came]);
  // today's page hangs on the door until it is torn off (DayPage.tsx), and the walk in waits for that
  const id = pick?.store.id, [page, setPage] = useState<{ last: string } | null>(null); useEffect(() => { if (!id) return; const d = pageDue(id, pick?.road.kind === "opening" && !!pick.road.end); setPage(d?.last ? { last: d.last } : null); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  // the line outside: a count on the store, a panel, and one line of today's page (src/line/OwnerLine.tsx)
  const opening = pick?.road.kind === "opening", o = useLine(opening ? pick?.store : undefined, pick?.road ?? null), [panel, setPanel] = useState(false);
  const room = pick ? <>
    <Guard quiet><Suspense fallback={<div className="dk-room" data-night={dark || undefined} aria-hidden="true" />}><HomeRoom key={pick.store.id} store={pick.store} road={pick.road} at={at} dark={dark} hold={!!page} onCame={setCame} onLine={opening && !o.off && !o.line?.opened ? () => setPanel(true) : undefined} lined={!!o.line && !o.line.shut} beside={opening && o.line ? <LineChip o={o} onOpen={() => setPanel(true)} /> : undefined} /></Suspense></Guard>
    {page && <DayPage store={pick.store} road={pick.road} last={page.last} need={need} more={lineNews(o.line?.since ?? 0)} onGone={() => setPage(null)} />}
    {panel && pick && <LinePanel o={o} store={pick.store} road={pick.road} onClose={() => setPanel(false)} />}
    {came && <p className="rm-came" role="status"><I.check /><span><b>{zh ? "已批准" : "Approved"}</b>{came.name}</span></p>}
  </> : null;
  return <div className={"page home desk-home" + (now ? " has-now" : "") + (room ? " in-store" : "")}><Room.Provider value={room}>{children}</Room.Provider></div>;
}
