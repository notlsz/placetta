/* The button that types a filing's answers on the agency's own page (./fillPage.ts), for the owner who sends it: a
   bookmark they drag to their bookmarks bar and press on the agency's site. It never presses submit and never fills a
   Social Security, passport, card or password box. A phone has no bookmarks bar, so there it says where the button is. */
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "./ctx";
import { fillBookmark, filingKit } from "./fillKit";
import type { Application } from "./model";

let code: Promise<string> | null = null;
/** The page's script, built beside the site (npm run site:check). */
const script = () => (code ??= fetch("/fill-page.js").then(r => (r.ok && /javascript/.test(r.headers.get("content-type") ?? "javascript") ? r.text() : Promise.reject(new Error("fill-page.js")))).catch(e => { code = null; throw e; }));

export function FillIt({ app }: { app: Pick<Application, "fields"> }) {
  const { lang, say } = useApp(), zh = lang === "zh", at = useRef<HTMLAnchorElement>(null);
  const kit = useMemo(() => filingKit(app.fields, zh ? "zh" : "en"), [app.fields, zh]), n = kit.visa ? Object.keys(kit.by).length : kit.lines.length;
  const [ready, setReady] = useState(false), desk = typeof matchMedia !== "undefined" && matchMedia("(hover: hover) and (pointer: fine)").matches;
  useEffect(() => { let live = true; if (n && desk) void script().then(js => { if (!live) return; at.current?.setAttribute("href", fillBookmark(js, kit)); setReady(true); }, () => undefined); return () => { live = false; }; }, [kit, n, desk]);
  if (!n) return null;
  if (!desk) return <p className="note">{zh ? `在电脑上打开这里，一个按钮就能把 ${n} 项答案填进机构的网页。` : `Open this on a computer: one button types all ${n} answers into the agency's page.`}</p>;
  return (
    <div className="fill-it" hidden={!ready}>
      <b>{zh ? `一个按钮，填好 ${n} 项答案` : `One button types your ${n} answers`}</b>
      <p>{zh ? "把按钮拖到书签栏，打开机构网站，在那里点一下。请核对后由您提交。" : "Drag it to your bookmarks bar, open the agency's site, and press it there. You read it through and submit."}</p>
      {/* React won't draw a javascript: address, so it is set on the element itself */}
      <a ref={at} className="pill ink sm fill-grab" onClick={e => { e.preventDefault(); say(zh ? "按住它，拖到书签栏。没有书签栏？按 Ctrl+Shift+B，Mac 上按 Command+Shift+B。" : "Hold it and drag it to your bookmarks bar. No bar? Press Ctrl+Shift+B, or Command+Shift+B on a Mac."); }}>{zh ? "填写这份表格" : "Fill this form"}</a>
    </div>
  );
}
