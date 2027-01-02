/* placetta.com/run: what moves on it. The page and all its words are in the HTML (scripts/seo/run.mjs); this puts each part into
   its place when it comes near the screen, in whichever language is showing. Built into site/run.js (npm run run:build). */
import { createElement, type ReactNode, useEffect } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Ask, Gear, Waving } from "../run/ui/Ask";
import { Eye } from "../run/ui/Eye";
import { Guests } from "../run/ui/Guests";
import { crewPath, crewUrl } from "../run/crew";
import { at, Lang, styleOf } from "../run/ui/kit";
import { Hold } from "../run/ui/Hold";
import { Lineup } from "../run/ui/Lineup";
import { Cost, Yours } from "../run/ui/Money";
import { Oven } from "../run/ui/Oven";
import { Paste } from "../run/ui/Paste";
import { School } from "../run/ui/School";
import { dressFrom, useShop } from "../run/ui/shop";
import { Stores } from "../run/ui/Stores";
import { Hero } from "../run/ui/Tomorrow";
import { dayAt } from "../run/day";
import { plus } from "../run/forecast";

/** A country's card to begin with: where the clock says they are, when it is one we have looked at. */
const HERE: [RegExp, string][] = [[/London/, "gb"], [/Seoul/, "kr"], [/Tokyo/, "jp"], [/Taipei/, "tw"], [/Shanghai|Urumqi|Chongqing/, "cn"], [/Mexico|Cancun|Monterrey|Tijuana|Merida|Hermosillo/, "mx"], [/Berlin|Busingen/, "de"], [/Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|Calgary|Regina/, "ca"]];
const here = (() => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return HERE.find(h => h[0].test(z))?.[1] ?? "us"; } catch { return "us"; } })();
function Part({ k, lang }: { k: string; lang: "en" | "zh" }): ReactNode {
  const { d, c, name, worn } = useShop(lang);
  // the whole page wears the wall, its plain parts too
  useEffect(() => { const s = styleOf(worn) as Record<string, string>; document.querySelectorAll<HTMLElement>("[data-rn-page]").forEach(el => { for (const [p, v] of Object.entries(s)) el.style.setProperty(p, v); }); }, [worn]);
  switch (k) { case "hero": return <Hero />; case "oven": return <Oven key={c.trade} c={c} s={c.shops[0]} worn={worn} name={name} />; case "lineup": return <Lineup key={c.trade} c={c} s={c.shops[0]} d={dayAt(c, c.shops[0], plus(c.today, 1))!} worn={worn} name={name} gold={12} />; case "school": return <><School key={c.trade} c={c} worn={worn} name={name} /><Hold href={at(crewPath(c, { name, wall: worn.look.wall }))} url={crewUrl(c, { name, wall: worn.look.wall })} title={lang === "zh" ? "员工打开的就是这个" : "This is what your crew opens"} on="run_crew">{lang === "zh" ? "用手机扫一下，或者点这里。不用注册，也不用安装；练了什么，只留在他们自己的手机里。" : "Point your phone here, or press. Nobody signs in and nothing is installed. What they practice stays on their own phone."}</Hold></>; case "stores": return <Stores key={c.trade} c={c} worn={worn} />; case "paste": return <Paste key={c.trade} c={c} worn={worn} name={name} />; case "guests": return <Guests c={c} worn={worn} start={here} hold />; case "eye": return <><Eye worn={worn} /><Gear /></>; case "cost": return <Cost worn={worn} />; case "yours": return <Yours c={c} worn={worn} />; case "ask": return <><Ask name={name} trade={d.trade} /><Waving /></>; default: return null; }
}
dressFrom(location.search);
const on = new WeakSet<Element>(), mount = (el: HTMLElement) => { if (on.has(el)) return; on.add(el); const lang = el.closest("article")?.dataset.block === "zh" ? "zh" : "en"; createRoot(el).render(createElement(Lang.Provider, { value: lang }, <Part k={el.dataset.rn!} lang={lang} />)); };
/** The first screen is there before this is: the painted one is made behind it, and takes its place when it can be seen. */
const first = (el: HTMLElement) => { if (on.has(el)) return; on.add(el); const was = [...el.children], box = document.createElement("div"); box.className = "rn-soon"; el.append(box); const swap = () => { was.forEach(x => x.remove()); box.className = ""; }; box.addEventListener("rn:ready", swap, { once: true }); setTimeout(swap, 6000); const lang = el.closest("article")?.dataset.block === "zh" ? "zh" : "en"; createRoot(box).render(createElement(Lang.Provider, { value: lang }, <Part k="hero" lang={lang} />)); };
const all = [...document.querySelectorAll<HTMLElement>("[data-rn]")];
if (typeof IntersectionObserver === "undefined") all.forEach(el => (el.dataset.rn === "hero" ? first : mount)(el));
else { const see = new IntersectionObserver(e => { for (const x of e) if (x.isIntersecting) { see.unobserve(x.target); const el = x.target as HTMLElement; (el.dataset.rn === "hero" ? first : mount)(el); } }, { rootMargin: "900px 0px" }); all.forEach(el => see.observe(el));
  // the rest follow one at a time while nothing else is going on, so that a link further down lands where it says; who presses one sooner gets them all at once
  const shown = () => all.filter(el => !on.has(el) && !el.closest("article")?.hidden), idle = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 120)), more = () => { const el = shown()[0]; if (!el) return; (el.dataset.rn === "hero" ? first : mount)(el); idle(more); }; addEventListener("load", () => setTimeout(() => idle(more), 700));
  document.addEventListener("click", e => { if ((e.target as Element).closest?.('a[href^="#"]')) flushSync(() => shown().forEach(mount)); }, true); }
