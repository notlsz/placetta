import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../i18n";
import type { Workspace } from "../model";
import { daysFromNow } from "../time";
import { track } from "../track";
import { layoutOf } from "./parts";
import { roadOf } from "./road";
import { stage, type Scene, type Stage } from "./stage";
import type { Box } from "./look";
import "./road.css";

/* The store somebody is planning, over its list of licenses (src/cloud/PlanBuild.tsx), before they have an account. While
   Odelia finds the licenses it is a drawing on a bare shop; when the list is whole it is the day it opens. They type its
   name and it goes up over the door. The photographs are the store view's own (stage.ts), the same two files whoever asks,
   and it is shown only for a store of the kind they are of (ahead.ts). If they can't load, the plan is the plan without it. */

/** The sign, the door and what is behind the glass: what has to be in sight on a wide screen and a narrow one. */
const FRONT: Box = [.05, .1, .95, .8];
const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Ahead({ ws, lang, done, brand, onBrand }: { ws: Workspace; lang: Lang; done: boolean; brand: string; onBrand: (name: string) => void }) {
  const zh = lang === "zh", host = useRef<HTMLDivElement>(null), st = useRef<Stage | null>(null), [name, setName] = useState(brand), [off, setOff] = useState(false), told = useRef(false);
  const parts = useMemo(() => { const s = ws.stores?.[0], r = s ? roadOf(s, ws, daysFromNow(0)) : null; return r ? layoutOf(r).parts : null; }, [ws]);
  const over = name.trim() || (zh ? "您的店名" : "Your store"), now = useRef(over); now.current = over;   // eslint-disable-line react-hooks/refs
  useEffect(() => {
    const el = host.current; if (!el || off) return; const s = st.current = stage(el, still), ro = new ResizeObserver(() => { s.size(); }); ro.observe(el);
    return () => { ro.disconnect(); s.free(); if (st.current === s) st.current = null; };
  }, [off]);
  useEffect(() => {
    const s = st.current; if (!s || !parts) return;
    const scene: Scene = { view: "front", box: FRONT, most: 1.02, day: { parts, all: done || still(), outline: false }, words: { name: now.current, papers: [] } };
    s.go(scene, "cut").then(() => { s.name(now.current); }).catch(e => { console.error("[placetta] store ahead", e); setOff(true); });
  }, [done, parts]);
  useEffect(() => { st.current?.name(over); }, [over]);
  if (off || !parts) return null;
  const typed = (v: string) => { setName(v); onBrand(v); if (!told.current && v.trim().length > 1) { told.current = true; track("store_named"); } };
  return (
    <div className="rd-stage rd-ahead">
      <div className="rd-host" ref={host} aria-hidden="true" />
      <input className="rd-name" value={name} maxLength={40} autoComplete="organization" enterKeyHint="done" aria-label={zh ? "店名" : "Store name"} placeholder={zh ? "给店起个名字" : "Name your store"}
        onChange={e => typed(e.target.value)} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />
      <span className="rd-from"><span>{zh ? "效果图" : "A rendering"}</span></span>
    </div>
  );
}
