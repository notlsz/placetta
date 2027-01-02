import { useEffect, useRef, useState } from "react";
import { useApp } from "../ctx";
import type { Bi, Store } from "../model";
import { daysFromNow, daysUntil, fmtDay } from "../time";
import { I } from "../ui";
import { lunarSay, officer } from "./days";
import type { Road } from "./road";
import { opensOn } from "./room";

/* One page a day. The first time the store is opened on a day there is a calendar on its door: how many days are left, what
   has happened since they were last here, and how many things want them. Torn off, by hand or with the button, the camera
   walks in. Never on a first visit, never twice on a day, and never in the way of somebody who came for one thing: a tap
   anywhere on it is enough. In Chinese it is the page such calendars have, with the old date on it. */

const KEY = (id: string) => `placetta-day-${id}`;
/** Should today's page hang there? Answers the day they were last here, and writes down that they are here now. */
export function pageDue(store: string, opening: boolean): { last: string | null } | null {
  try {
    const forced = new URLSearchParams(location.search).get("page"), today = daysFromNow(0), last = localStorage.getItem(KEY(store)); localStorage.setItem(KEY(store), today);
    if (forced === "0") return null; if (forced === "1") return { last: last && last < today ? last : daysFromNow(-2) }; return opening && last && last < today ? { last } : null;
  } catch { return null; }
}
const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DayPage({ store, road, last, need, more, onGone }: { store: Store; road: Road; last: string; /** how many things want the owner today */ need: number; /** one more line of news, before the rest */ more?: Bi | null; onGone: () => void }) {
  const { b, lang, ws, updates } = useApp(), zh = lang === "zh", sheet = useRef<HTMLDivElement>(null), from = useRef<{ x: number; y: number; id: number } | null>(null), gone = useRef(false), [off, setOff] = useState(false), today = daysFromNow(0);
  const end = opensOn(store, road), left = end ? Math.max(0, daysUntil(end)) : 0, name = b(ws.business) || b(store.name);
  // what Odelia and the agencies did since, in the words it was told in; the same thing once
  const news = [...new Map(updates.filter(u => u.at.slice(0, 10) >= last && !u.undo).map(u => [b(u.title), u] as const)).entries()].slice(0, 3), date = new Date(), day = date.toLocaleDateString(zh ? "zh-CN" : "en-US", { weekday: "long", month: "long", day: "numeric" });
  const tear = (dx = 46, turn = 9) => {
    if (gone.current) return; gone.current = true; setOff(true); const el = sheet.current, over = () => onGone(); if (!el || still()) { over(); return; }
    const now = getComputedStyle(el).transform, at = now === "none" ? "translate(0px, 0px)" : now; el.animate([{ transform: at, opacity: 1 }, { transform: `translate(${dx * .3}px, 34px) rotate(${turn * .35}deg)`, opacity: 1, offset: .28, easing: "cubic-bezier(.5,0,.9,.5)" }, { transform: `translate(${dx * 2.4}px, 105vh) rotate(${turn * 2.6}deg)`, opacity: 1 }], { duration: 760, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }); setTimeout(over, 520);
  };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") tear(); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // held and pulled, it comes with the hand; let go near where it hung, it falls back
  const down = (e: React.PointerEvent<HTMLDivElement>) => { if ((e.target as HTMLElement).closest("button") || gone.current) return; from.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: React.PointerEvent<HTMLDivElement>) => { const f = from.current, el = sheet.current; if (!f || f.id !== e.pointerId || !el || gone.current) return; const dx = Math.max(-160, Math.min(160, e.clientX - f.x)), dy = Math.max(0, Math.min(260, e.clientY - f.y)); el.style.transform = `translate(${dx * .5}px, ${dy * .7}px) rotate(${(dx * .05).toFixed(2)}deg)`; if (dy > 78 || Math.abs(dx) > 110) { from.current = null; tear(dx || 46, dx < 0 ? -9 : 9); } };
  const up = (e: React.PointerEvent<HTMLDivElement>) => { const f = from.current, el = sheet.current; from.current = null; if (!f || !el || gone.current) return; if (Math.hypot(e.clientX - f.x, e.clientY - f.y) < 6) { tear(); return; } el.animate([{ transform: el.style.transform }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }); el.style.transform = ""; };
  const count = left === 0 ? (zh ? "就是今天" : "It's today") : zh ? `天后，${name}开业` : `day${left === 1 ? "" : "s"} until ${name} opens`;
  return (
    <div className="dp-hang" data-off={off || undefined} role="dialog" aria-label={zh ? "今天这一页" : "Today's page"}>
      <div className="dp-cal">
        <i className="dp-bind" aria-hidden="true"><i /><i /></i>
        <div className="dp-next" aria-hidden="true"><b>{Math.max(0, left - 1)}</b></div>
        <div className="dp-page" ref={sheet} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <p className="dp-date">{day}{zh && <small>{lunarSay(today)}，{officer(today)}日</small>}</p>
          <p className="dp-no">{left}</p>
          <p className="dp-say">{count}</p>
          {news.length > 0 || more ? <ul aria-label={zh ? "上次打开之后" : "Since you were last here"}>{more && <li><I.user /><span>{b(more)}</span></li>}{news.slice(0, more ? 2 : 3).map(([n, u]) => <li key={n}>{/^(deadline|renewal|mention)$/.test(u.kind) ? <I.clock /> : <I.check />}<span>{n}</span></li>)}</ul> : <p className="dp-none">{zh ? `${fmtDay(last, lang)}以来没有新变化` : `Nothing has changed since ${fmtDay(last, lang)}`}</p>}
          <button type="button" className="sbtn ink" onClick={() => tear()}>{zh ? "撕下今天" : "Tear off today"}</button>
          <p className="dp-need">{need ? (zh ? `里面有 ${need} 件事等您` : `${need} thing${need === 1 ? "" : "s"} inside need${need === 1 ? "s" : ""} you`) : zh ? "今天没有需要您处理的事" : "Nothing inside needs you today"}</p>
        </div>
      </div>
    </div>
  );
}
