/* The first thing anybody sees: their own shop, and how many people walk into it tomorrow. Pull the day along and the street,
   the window, the oven and the crew go with it; take somebody off the counter and watch what happens to the line. */
import { useEffect, useMemo, useRef, useState } from "react";
import { B, type Bi } from "../../bi";
import { atWork, dayAt, lineWith, nextBake, type OneDay } from "../day";
import { plus } from "../forecast";
import { shelfAt } from "../front";
import { WALLS } from "../look";
import { label } from "../tell";
import { around, type Chain, type Shop, type Trade } from "../sample";
import { amount, noun } from "../unit";
import { clock, dayLine, n0, Pic, Pick, pct, Roll, still, styleOf, useSay, type Worn, tell } from "./kit";
import { Front } from "./Front";
import { addressOf, dress, type Dress, useShop } from "./shop";

export { label };
const SKY = { sun: "run/sun", cloudy: "run/cloudy", rain: "run/rain" } as const;
export const PLACES: Record<string, Bi> = { counter: B("at the counter", "在收银台"), box: B("boxing", "在打包"), drinks: B("on drinks", "在做饮品"), oven: B("at the oven", "在烤炉") };
const mins = (s: number, lang: "en" | "zh") => { const m = Math.max(1, Math.round(s / 60)); return lang === "zh" ? `${m} 分钟` : `${m} minute${m === 1 ? "" : "s"}`; };

/** What the window holds at an hour: what is made ahead goes down as it sells, what is made to order is always there. */
export const stockAt = (c: Chain, d: OneDay, hour: number) => c.wares.map(w => { if (!w.shelf) return hour < d.open - .5 || hour > d.close + .2 ? .34 : 1; const p = d.plans.find(x => x.id === w.id); return p ? shelfAt(p, d.sells[w.id] ?? [], hour) : 0; });

/** The day as its hours, in the brand's own stripe, and the hand that moves along it. */
function Hours({ d, hour, set, live }: { d: OneDay; hour: number; set: (h: number) => void; live: boolean }) {
  const { lang } = useSay(), box = useRef<HTMLDivElement>(null), n = d.close - d.open, to = (x: number) => { const r = box.current!.getBoundingClientRect(); set(d.open + Math.max(0, Math.min(.9999, (x - r.left) / r.width)) * n); };
  const clip = `polygon(${Array.from({ length: n }, (_, i) => { const v = d.hours[d.open + i] / d.peak, a = i / n * 100, b = (i + 1) / n * 100, g = 9 / n, y = 100 - Math.max(7, v * 100); return `${(a + g).toFixed(2)}% 100%, ${(a + g).toFixed(2)}% ${y.toFixed(2)}%, ${(b - g).toFixed(2)}% ${y.toFixed(2)}%, ${(b - g).toFixed(2)}% 100%`; }).join(", ")})`, at = (hour - d.open) / n * 100;
  return <div className="rn-hours" data-live={live || undefined}>
    <div className="r-bars" ref={box} role="slider" tabIndex={0} aria-label={lang === "zh" ? "一天中的时间" : "The hour of the day"} aria-valuemin={d.open} aria-valuemax={d.close} aria-valuenow={Math.round(hour)} aria-valuetext={clock(Math.floor(hour), lang)}
      onPointerDown={e => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); to(e.clientX); }} onPointerMove={e => { if (e.buttons) to(e.clientX); }} onKeyDown={e => { const k = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (k) { e.preventDefault(); set(Math.max(d.open, Math.min(d.close - .01, Math.floor(hour) + k + .01))); } }}>
      <i className="r-off" style={{ clipPath: clip }} /><i className="r-on" style={{ clipPath: clip, WebkitMaskImage: `linear-gradient(90deg,#000 ${at.toFixed(2)}%,transparent ${at.toFixed(2)}%)`, maskImage: `linear-gradient(90deg,#000 ${at.toFixed(2)}%,transparent ${at.toFixed(2)}%)` }} /><b style={{ left: `${at}%` }} />
    </div>
    <div className="r-says" aria-hidden="true">{Array.from({ length: Math.floor((n - 1) / 3) + 1 }, (_, i) => d.open + i * 3).map(h => <span key={h} style={{ left: `${(h - d.open) / n * 100}%` }}>{clock(h, lang)}</span>)}</div>
  </div>;
}

/** The days ahead, and how many each of them brings. */
function Week({ c, s, on, set }: { c: Chain; s: Shop; on: string; set: (d: string) => void }) { const { lang } = useSay(), days = useMemo(() => Array.from({ length: 7 }, (_, i) => dayAt(c, s, plus(c.today, i + 1))).filter((x): x is OneDay => !!x), [c, s]), { code } = around(c, s); return <div className="rn-week" role="radiogroup" aria-label={lang === "zh" ? "未来七天" : "The next seven days"}>{days.map(d => <button key={d.date} type="button" role="radio" aria-checked={d.date === on} className={d.date === on ? "r-on" : ""} onClick={() => set(d.date)}><span>{dayLine(d.date, lang, { weekday: "short" })}</span>{code(d.date) !== "none" && <Pic name={SKY[code(d.date) as keyof typeof SKY]} size={34} />}<b>{amount(d.guess.n, s.unit, s.cur, { short: true, lang })}</b></button>)}</div>; }

export type Told = { date: string; day: OneDay; hour: number };
/** The scene and everything that moves it, for the page and for the app. `s`: which store. */
export function useDay(c: Chain, s: Shop, slow = false) {
  const [date, setDate] = useState(() => plus(c.today, 1)), day = useMemo(() => dayAt(c, s, date) ?? dayAt(c, s, plus(c.today, 1))!, [c, s, date]), [hour, setHour] = useState(() => day.open + 2.4), [live, setLive] = useState(!still() && !slow), [more, setMore] = useState(0), held = useRef(false);
  useEffect(() => { setHour(h => Math.max(day.open, Math.min(day.close - .01, h))); }, [day.open, day.close]);
  // a day goes by in about a minute and a half, until somebody takes hold of it
  useEffect(() => { if (!live) return; let id = 0, was = performance.now(); const run = (t: number) => { const dt = Math.min(.1, (t - was) / 1000); was = t; if (!document.hidden) setHour(h => { const n = h + dt / 6.4; return n >= day.close - .02 ? day.open : n; }); id = requestAnimationFrame(run); }; id = requestAnimationFrame(run); return () => cancelAnimationFrame(id); }, [live, day]);
  const h = Math.floor(hour), guests = day.hours[h] ?? 0, heads = day.crew.length ? guests : 0, counter = c.stations[0], line = useMemo(() => lineWith(heads, counter, more), [heads, counter, more]), stock = useMemo(() => stockAt(c, day, Math.floor(hour * 12) / 12), [c, day, Math.floor(hour * 12)]), flow = useMemo(() => { const come = guests ? .22 + .95 * guests / day.peak : 0; return { come, serve: come * (line.through < 1 ? line.through * .8 : 1.7) }; }, [guests, day, line.through]);
  return { date, setDate: (d: string) => { setDate(d); }, day, hour, setHour: (v: number) => { held.current = true; setLive(false); setHour(v); }, live, setLive, more, setMore, h, guests, line, stock, flow };
}

const PlayI = ({ on }: { on: boolean }) => <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">{on ? <path d="M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z" fill="currentColor" /> : <path d="M4 2.2v11.6c0 .6.6.9 1.1.6l8.8-5.8c.4-.3.4-.9 0-1.2L5.1 1.6C4.6 1.3 4 1.6 4 2.2Z" fill="currentColor" />}</svg>;

/** Under the street: the week, the hours, and what this hour needs. */
export function DayPanel({ c, s, t }: { c: Chain; s: Shop; t: ReturnType<typeof useDay> }) {
  const { lang, b } = useSay(), { day, hour, h, guests, line, more } = t, bake = nextBake(day, hour), ware = bake && c.wares.find(w => w.id === bake.plan.id), crew = day.crew[h] ?? {}, short = line.through < 1, total = atWork(crew) + line.have - line.need;
  // a file of daily totals says nothing about its hours, and money says nothing about hands: neither is made up
  if (!day.timed) return <div className="rn-day"><Week c={c} s={s} on={t.date} set={t.setDate} /><p className="rn-lack">{b(B("These days have no hours in them. An export with the time of each sale shows the busiest hour too, and how many hands it needs.", "这些数据里没有时间。带有每笔销售时间的导出文件，还能看出最忙的是几点、需要几个人。"))}</p></div>;
  return <div className="rn-day">
    <Week c={c} s={s} on={t.date} set={t.setDate} />
    <div className="rn-run"><button type="button" className="rn-play" onClick={() => t.setLive(!t.live)} aria-label={t.live ? (lang === "zh" ? "暂停" : "Pause the day") : lang === "zh" ? "播放这一天" : "Play the day"}><PlayI on={t.live} /></button><Hours d={day} hour={hour} set={t.setHour} live={t.live} /></div>
    <div className="rn-now">
      <div><span>{clock(h, lang)}</span><b>{s.unit === "sales" ? amount(guests, s.unit, s.cur) : b(B(`${n0(guests)} ${noun(s.unit).en}`, `${n0(guests)} ${noun(s.unit).zh}`))}</b><p>{h === day.hours.indexOf(day.peak) ? b(B("The busiest hour of the day.", "一天里最忙的一小时。")) : s.unit === "sales" ? b(B("Sold in this hour.", "这一小时的销售额。")) : b(B(`One every ${guests ? Math.max(1, Math.round(3600 / guests)) : 0} seconds.`, `每 ${guests ? Math.max(1, Math.round(3600 / guests)) : 0} 秒一位。`))}</p></div>
      {!day.crew.length ? <div><span>{b(B("At work", "在岗"))}</span><b>—</b><p>{b(B("These days are counted in money. An export with orders or guests in it says how many hands an hour needs.", "这些数据只有金额。带有订单数或客数的导出文件，能算出每小时要几个人。"))}</p></div> : <div className={short ? "r-bad" : ""}><span>{b(B("At work", "在岗"))}</span><b className="r-stp"><button type="button" onClick={() => t.setMore(Math.max(-3, more - 1))} disabled={line.have <= 1 || more <= -3} aria-label={b(B("One fewer at the counter", "收银台少一人"))}>−</button><em>{total}</em><button type="button" onClick={() => t.setMore(Math.min(3, more + 1))} disabled={more >= 3} aria-label={b(B("One more at the counter", "收银台多一人"))}>+</button></b><p>{short ? b(B(`In half an hour ${line.line} people stand in line, and the last one waits ${mins(line.wait, "en")}.`, `半小时后有 ${line.line} 人排队，最后一位要等 ${mins(line.wait, "zh")}。`)) : line.wait > 75 ? b(B(`The next guest waits about ${mins(line.wait, "en")}.`, `下一位约等 ${mins(line.wait, "zh")}。`)) : b(B(`${line.have} ${PLACES.counter.en}. Nobody waits two minutes.`, `${line.have} 人${PLACES.counter.zh}，没有人等超过两分钟。`))}</p></div>}
      <div>{bake && ware ? <><span>{b(B(`At ${clock(bake.at, "en")}`, `${clock(bake.at, "zh")}`))}</span><b className="r-wr"><Pic name={ware.pic} size={44} />{b(B(`${bake.trays} tray${bake.trays === 1 ? "" : "s"}`, `${bake.trays} 盘`))}</b><p>{b(B(`${ware.many.en}. Fill the shelf to ${n0(bake.upTo)}.`, `${ware.name.zh}，把货架补到 ${n0(bake.upTo)}。`))}</p></> : <><span>{b(B("Ovens off", "烤炉关了"))}</span><b>{b(B("Nothing more to bake", "今天不再烤"))}</b><p>{b(B("What is on the shelf is what sells.", "货架上的就是今天要卖完的。"))}</p></>}</div>
    </div>
  </div>;
}

const TRADE: { id: Trade; say: Bi }[] = [{ id: "bakery", say: B("Bakery", "面包店") }, { id: "tea", say: B("Tea shop", "茶饮店") }, { id: "noodles", say: B("Noodles", "面馆") }];
/** Put your own name over the door. */
export function Dresser({ d, name }: { d: Dress; name: string }) {
  const { lang, b } = useSay(), [sent, setSent] = useState(false), send = async () => { const url = new URL(addressOf(d), location.href).href; tell("run_send"); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ url, title: name }); return; } await navigator.clipboard.writeText(url); setSent(true); setTimeout(() => setSent(false), 2400); } catch { /* they changed their mind */ } };
  return <div className="rn-dress"><label><span>{b(B("The name over the door", "门头上的名字"))}</span><input value={d.name} onChange={e => dress({ name: e.target.value.slice(0, 28) })} placeholder={nameOfTrade(d.trade, lang)} maxLength={28} autoComplete="off" spellCheck={false} enterKeyHint="done" /></label>
    <div className="r-wl" role="radiogroup" aria-label={b(B("The color of the wall", "墙的颜色"))}>{WALLS.map(w => <button key={w} type="button" role="radio" aria-checked={w === d.wall} aria-label={w} className={w === d.wall ? "r-on" : ""} style={{ background: w }} onClick={() => dress({ wall: w })} />)}</div>
    <div className="r-tr"><Pick of={TRADE.map(t => ({ id: t.id, say: b(t.say) }))} on={d.trade} set={t => dress({ trade: t })} name={b(B("What you sell", "您卖什么"))} /><button type="button" className="rn-send" onClick={() => void send()}>{sent ? b(B("Link copied", "链接已复制")) : b(B("Send this shop to somebody", "把这家店发给别人"))}</button></div></div>;
}
const nameOfTrade = (t: Trade, lang: "en" | "zh") => ({ bakery: B("Your Bakery", "您的面包店"), tea: B("Your Tea Shop", "您的茶饮店"), noodles: B("Your Noodle Shop", "您的面馆") })[t][lang];

/** The top of placetta.com/run. */
export function Hero() {
  const { lang, b } = useSay(), { d, c, name, worn } = useShop(lang), s = c.shops[0], t = useDay(c, s), g = t.day.guess, first = t.date === plus(c.today, 1), why = g.reasons.filter(r => Math.abs(r.by) >= .02).slice(0, 3);
  return <div className="rn-hero" style={styleOf(worn)}>
    <div className="rn-scene"><Front name={name} worn={worn} wares={c.wares} stock={t.stock} hour={t.hour} flow={t.flow} />
      <div className="rn-say"><h1>{lang === "zh" ? <>{first ? "明天" : dayLine(t.date, "zh", { weekday: "long" })}，<br />有 <span className="r-num"><Roll n={g.n} /></span> 人进店。</> : <>{first ? "Tomorrow" : dayLine(t.date, "en", { weekday: "long" })}, <span className="r-num"><Roll n={g.n} /></span> people walk in.</>}</h1>
        <p className="rn-rng">{b(B(`Between ${n0(g.low)} and ${n0(g.high)}, four days in five. You know it tonight, so the dough, the crew and the boxes are ready.`, `五天里有四天落在 ${n0(g.low)} 到 ${n0(g.high)} 之间。今晚就知道，面团、人手和盒子都备得刚好。`))}</p>
        <ul className="rn-why">{why.map(r => <li key={r.why + r.name}>{label(r, t.date, lang)} <b>{pct(r.by, true)}</b></li>)}</ul>
        <div className="rn-go"><a className="rn-btn" href={lang === "zh" ? "#yours-zh" : "#yours"}>{b(B("Try it on your own sales", "用您自己的销售试试"))}</a><a className="rn-btn r-two" href={lang === "zh" ? "#ask-zh" : "#ask"}>{b(B("Get it in your stores", "装进您的门店"))}</a></div></div></div>
    <div className="rn-under"><DayPanel c={c} s={s} t={t} /><Dresser d={d} name={name} /><p className="rn-made">{b(B("A made-up shop with made-up days. The arithmetic is the real one.", "店和数字都是编的，算法是真的。"))}</p></div>
  </div>;
}
export type { Worn };
