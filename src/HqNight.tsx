import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Lang } from "./i18n";
import { news, seenOf, tally, type Lamp, type LampState } from "./hq/lamps";
import type { Night } from "./hq/night";
import { fmtDay } from "./time";

/* The first thing headquarters sees: its own stores on the country at night (src/hq/night.ts), and in one line how many are open. What came on since it last
   looked comes on again in front of it. The map is an ornament to the words: with no 3D, or none of the towns known, the card is the words alone. */

const SEEN = "placetta-hq-seen";
const before = (): Record<string, LampState> | null => { try { const x = JSON.parse(localStorage.getItem(SEEN) ?? "null") as unknown; return x && typeof x === "object" && !Array.isArray(x) ? x as Record<string, LampState> : null; } catch { return null; } };
const names = (l: Lamp[], zh: boolean) => { const n = l.slice(0, 2).map(x => x.name), more = l.length - n.length; return n.join(zh ? "、" : more ? "; " : " and ") + (more ? (zh ? `等 ${l.length} 家` : ` and ${more} more`) : ""); };
/** A space between a Latin name and the Chinese beside it. */
const beside = (a: string, b: string) => a + (/[A-Za-z0-9.)]$/.test(a) && /^[\u3400-\u9fff]/.test(b) || /[\u3400-\u9fff]$/.test(a) && /^[A-Za-z0-9(]/.test(b) ? " " : "") + b;
/** What a month of these stores is worth to the brand, to three figures. */
const money = (n: number, zh: boolean) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 2), v = Math.round(n / p) * p; return zh ? (v >= 1e4 ? `${+(v / 1e4).toFixed(2)} 万美元` : `${v} 美元`) : v >= 1e6 ? `$${+(v / 1e6).toFixed(2)} million` : `$${v.toLocaleString("en-US")}`; };

export function HqNight({ lang, brand, lamps, month, ready, ring, done, children }: { lang: Lang; brand: string; lamps: Lamp[]; /** what one open store brings the brand in a month, by its own numbers; 0 when it hasn't said */ month: number;
  /** everything that says where the stores stand has answered */ ready: boolean; /** the store whose link was just made */ ring?: string; /** every link has just been made */ done?: boolean; /** what there is to do here; without it, the card says how it stands */ children?: ReactNode }) {
  const zh = lang === "zh", box = useRef<HTMLDivElement>(null), night = useRef<Night | null>(null), [map, setMap] = useState<"" | "on" | "off">(""), placed = lamps.some(l => l.at), t = useMemo(() => tally(lamps), [lamps]);
  // what it saw last time, read once; what it sees now is kept for the next
  const [was] = useState(before), fresh = useMemo(() => (ready ? news(lamps, was) : []), [ready, lamps, was]);
  useEffect(() => { if (ready && lamps.length) try { localStorage.setItem(SEEN, JSON.stringify(seenOf(lamps))); } catch { /* storage off */ } }, [ready, lamps]);
  const say = useRef({ lamps, brand, zh, was }); say.current = { lamps, brand, zh, was };
  useEffect(() => {
    const el = box.current; if (!el || !placed) return; let over = false;
    void import("./hq/night").then(({ Night }) => {
      if (over) return;
      const n = new Night(el, { calm: matchMedia("(prefers-reduced-motion: reduce)").matches, family: getComputedStyle(el).getPropertyValue("--serif").trim() || "serif", onready: () => setMap("on"), onfail: () => setMap("off"),
        tag: l => { const z = say.current.zh; return [l.name, l.state === "open" ? (z ? "已开业" : "Open") : l.state === "out" ? (z ? "加盟商尚未加入" : "Franchisee hasn't joined") : l.of ? (z ? `许可 ${l.have}/${l.of} 已到手` : `${l.have} of ${l.of} licenses in hand`) : (z ? "已加入" : "Joined")]; } });
      night.current = n; n.set(say.current.lamps, say.current.brand, new Map(Object.entries(say.current.was ?? {}))); if (import.meta.env.DEV) (window as unknown as { __hq?: Night }).__hq = n;
    }).catch(() => setMap("off"));
    return () => { over = true; night.current?.end(); night.current = null; };
  }, [placed]);
  useEffect(() => { night.current?.set(lamps, brand); }, [lamps, brand]);
  useEffect(() => { if (ring) night.current?.ring(ring); }, [ring]);
  useEffect(() => { if (done) night.current?.all(); }, [done]);

  const wait = t.n - t.open, next = t.next && t.next.opens ? t.next : null, shows = placed && map !== "off";
  const head = t.open === t.n ? (t.n === 1 ? (zh ? "门店已开业。" : "Your store is open.") : zh ? `${t.n} 家门店全部开业。` : `All ${t.n} are open.`) : t.open ? (zh ? `${t.n} 家中已有 ${t.open} 家开业。` : `${t.open} of ${t.n} open.`) : t.in ? (t.n === 1 ? (zh ? "加盟商已加入。" : "Its franchisee has joined.") : t.in === t.n ? (zh ? `${t.n} 家门店全部加入。` : `All ${t.n} have joined.`) : zh ? `${t.n} 家中已有 ${t.in} 家加入。` : `${t.in} of ${t.n} ${t.in === 1 ? "has" : "have"} joined.`) : (zh ? `${t.n} 家门店，等加盟商加入。` : t.n === 1 ? "One store, waiting for its franchisee." : `${t.n} stores, waiting for their franchisees.`);
  const lines = [
    fresh.length ? { warm: true, s: (() => { const o = fresh.filter(l => l.state === "open"), j = fresh.filter(l => l.state === "in"); return zh ? `您上次查看之后：${[o.length ? beside(names(o, zh), "开业") : "", j.length ? beside(names(j, zh), "加入") : ""].filter(Boolean).join("，")}。` : `Since you were last here: ${[o.length ? `${names(o, zh)} opened` : "", j.length ? `${names(j, zh)} joined` : ""].filter(Boolean).join(", and ")}.`; })() } : null,
    wait > 0 ? { warm: false, s: [month > 0 ? (zh ? `${t.in || t.open ? `还有 ${wait} 家未开业，` : ""}每月少收特许权使用费 ${money(month * wait, zh)}。` : `${t.in || t.open ? `${wait} ${wait === 1 ? "isn't" : "aren't"} open yet: ` : ""}${money(month * wait, zh)} a month in royalties that isn't arriving.`) : "",
      next ? (zh ? `按各店计划，${beside("下一家是", next.name)}，预计 ${fmtDay(next.opens!, lang, true)}开业。` : `Next, by its own plan: ${next.name}, around ${fmtDay(next.opens!, lang, true)}.`) : !shows ? "" : t.in || t.open ? (zh ? "许可每到手一项，灯就亮一分。" : "Each store lights up as its licenses come in.") : (zh ? "加盟商一加入，门店就在这里亮起。" : "Each one lights up here when its franchisee joins.")].filter(Boolean).join(zh ? "" : " ") } : null,
  ].filter((x): x is { warm: boolean; s: string } => !!x?.s);
  return (
    <section className={"hq-night" + (shows ? " map" : "")} data-map={placed ? map || "wait" : "none"} data-n={t.n} data-out={t.out} data-in={t.in} data-open={t.open} aria-label={zh ? "您的门店" : "Your stores"}>
      {shows && <div className="hq-sky" ref={box} />}
      <div className="hq-night-in">{children ?? <><h2>{head}</h2>{lines.map(l => <p key={l.s} className={l.warm ? "warm" : undefined}>{l.s}</p>)}</>}</div>
    </section>
  );
}
