import { useEffect, useRef } from "react";
import { XMAS } from "./season";
import { siteFile } from "./siteFile";

/* The website's holiday snow (site/snow.js, the same file) on the app's Home: it falls past the page and settles on the
   one thing Home asks of you, the Ask box or the task, and slides off the moment you use it. Only on Home, only in
   season, one canvas that takes no pointer, and no sled: Home is where people work. Its snowflake turns it off; off where less motion is asked for, and off here when it was turned off on
   the website (the choice is kept under one key). The script is fetched once Home is drawn. If it isn't there (the
   sample build has no website beside it) or fails, Home is as it always was. */
type Snow = { stop(): void; on: boolean };
type Api = { start(o: { fixed: true; light: boolean; z: number; target: string; ledges: { el: string; cap: number; inset: number }[] }): Snow | null; button(s: Snow, cls: string): HTMLButtonElement };
const api = () => (window as unknown as { placettaSnow?: Api }).placettaSnow;
let load: Promise<void> | null = null;
const get = () => (load ??= new Promise<void>((ok, no) => {
  if (api()) return ok();
  const s = document.createElement("script"); s.src = siteFile("/snow.js"); s.async = true; s.onload = () => ok(); s.onerror = () => { load = null; no(new Error("snow")); };
  document.head.appendChild(s);
}));
/** What it lies on: the desk (src/Desk.tsx), else the Ask box when Home has it, else the task's card. The desk has its
 *  own name right over it, so the drift there is never deeper than the space between them. */
const LEDGES = [".desk-home .dk-r > :is(.sv, .dt)", ".hm-ask .composer", ".simple-home > .dtn"];

export function HomeSnow() {
  const at = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!XMAS) return;
    const host = at.current;
    let snow: Snow | null = null, gone = false;
    const t = window.setTimeout(() => { get().then(() => {
      const el = LEDGES.find(q => document.querySelector(q));
      if (gone || !el) return;
      snow = api()?.start({ fixed: true, light: !/dark/.test(document.documentElement.className + (document.documentElement.dataset.theme ?? "")), z: 4, target: `${el} textarea, .composer textarea`, ledges: [{ el, cap: el === LEDGES[0] ? 8 : 16, inset: 18 }] }) ?? null;
      if (snow && host) host.replaceChildren(api()!.button(snow, "hm-snow-b"));
    }).catch(() => undefined); }, 900);
    return () => { gone = true; clearTimeout(t); snow?.stop(); host?.replaceChildren(); };
  }, []);
  return <span ref={at} className="hm-snow" />;
}
