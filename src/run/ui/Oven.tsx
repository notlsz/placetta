/* The tablet by the oven. It asks one thing, which anybody can answer, and says one thing, which anybody can do. */
import { useMemo, useState } from "react";
import { B } from "../../bi";
import { needOf, traysFor, upTo } from "../bake";
import { dayAt } from "../day";
import { plus } from "../forecast";
import type { Chain, Shop } from "../sample";
import { Bar, clock, n0, Pic, Pick, play, useSay, type Worn } from "./kit";

type Pace = "slow" | "usual" | "busy"; const BY: Record<Pace, number> = { slow: .78, usual: 1, busy: 1.24 };
type Given = { c: Chain; s: Shop; worn: Worn; name: string; date?: string };
/** Nothing to bake, nothing to say: a store too young for a number, or one that bakes before it opens and sells none of it. */
export function Oven(o: Given) { const { b } = useSay(), d = dayAt(o.c, o.s, o.date ?? plus(o.c.today, 1)); return d?.plans.some(p => p.bakes.some(k => k.at >= d.open)) ? <Pad {...o} /> : <p className="rn-lack">{b(B("Nothing is baked to a number on this day.", "这一天没有按数字烤的东西。"))}</p>; }
function Pad({ c, s, worn, name, date }: Given) {
  const { lang, b } = useSay(), on = date ?? plus(c.today, 1), d = useMemo(() => dayAt(c, s, on)!, [c, s, on]), list = useMemo(() => d.plans.flatMap(p => p.bakes.map((k, i) => ({ id: p.id, i, at: k.at }))).filter(x => x.at >= d.open).sort((x, y) => x.at - y.at || d.plans.findIndex(p => p.id === x.id) - d.plans.findIndex(p => p.id === y.id)), [d]);
  const first = Math.max(0, list.findIndex(x => x.i > 0 && x.at >= d.open + 2)), [k, setK] = useState(first), [pace, setPace] = useState<Pace>("usual"), [typed, setTyped] = useState<number | null>(null), [done, setDone] = useState<Record<number, number>>({}), [hot, setHot] = useState(false), job = list[Math.min(k, list.length - 1)], ware = c.wares.find(w => w.id === job.id)!;
  const need = useMemo(() => needOf(ware, d.guess, s.days, d.hours), [ware, d, s]), plan = d.plans.find(p => p.id === job.id)!, before = (to: number, from = 0) => need.asked * need.share.slice(from, to).reduce((a, x) => a + x, 0), thought = Math.round(before(job.at)), sold = Math.round(thought * BY[pace]), prev = plan.bakes[job.i - 1], left = prev ? Math.max(0, Math.round(prev.upTo - before(job.at, prev.at) * BY[pace])) : 0, step = Math.max(1, Math.round(ware.tray / 6)), shelf = typed ?? Math.round(left / step) * step, want = upTo(ware, need, job.i, sold), trays = traysFor(ware, want, shelf), full = done[k] !== undefined, have = full ? shelf + done[k] * ware.tray : shelf, more = sold - thought;
  const move = (i: number) => { setK(Math.max(0, Math.min(list.length - 1, i))); setTyped(null); setHot(false); }, bake = () => { if (full) return move(k + 1); if (!trays) { setDone(x => ({ ...x, [k]: 0 })); play(worn.bands); return; } setHot(true); setTimeout(() => { setHot(false); setDone(x => ({ ...x, [k]: trays })); play(worn.bands); }, 1500); };
  return <div className="rn-pad" style={{ background: worn.look.wall, color: worn.ink }}>
    <div className="r-top"><b>{name}</b><span>{clock(job.at - .25, lang)}</span></div>
    <div className="r-pan">
      <ol className="r-q" aria-label={b(B("What comes out today", "今天要出炉的"))}>{list.map((x, i) => [x, i] as const).filter(([, i]) => i >= k - 2 && i <= k + 4).slice(0, 6).map(([x, i]) => <li key={i} className={i === k ? "r-on" : done[i] !== undefined ? "r-done" : i < k ? "r-past" : ""}><button type="button" onClick={() => move(i)}><Pic name={c.wares.find(w => w.id === x.id)!.pic} size={44} /><span>{clock(x.at, lang)}</span><b>{c.wares.find(w => w.id === x.id)!.many[lang]}</b></button></li>)}</ol>
      <div className="r-job">
        <div className="r-hd"><Pic name={ware.pic} size={148} /><div><p>{b(B(`Out at ${clock(job.at, "en")}`, `${clock(job.at, "zh")} 出炉`))}</p><h3>{ware.many[lang]}</h3></div></div>
        {full ? <p className="r-ask">{b(B(`${n0(have)} on the shelf. That is the whole stripe.`, `货架上 ${n0(have)} 个，条纹满了。`))}</p> : <p className="r-ask">{b(B("How many are on the shelf now?", "现在货架上有几个？"))}</p>}
        <div className="r-cnt"><button type="button" onClick={() => setTyped(Math.max(0, shelf - step))} disabled={full || hot || !shelf} aria-label={b(B("Fewer", "减少"))}>−</button><output>{n0(full ? have : shelf)}</output><button type="button" onClick={() => setTyped(Math.min(want * 2, shelf + step))} disabled={full || hot} aria-label={b(B("More", "增加"))}>+</button></div>
        <Bar part={(hot ? want : have) / Math.max(1, want)} thick label={b(B("How full the shelf is", "货架有多满"))} />
        <div className="r-ends"><span>{full ? b(B("Full", "满了")) : b(B(`Fill it to ${n0(want)}`, `补到 ${n0(want)}`))}</span><span>{b(B(`${ware.tray} on a tray`, `每盘 ${ware.tray} 个`))}</span></div>
        <button type="button" className="rn-btn r-ink r-big" onClick={bake} disabled={hot}>{hot ? b(B("Baking", "正在烤")) : full ? b(B("What's next", "下一样")) : trays ? b(B(`Bake ${trays} tray${trays === 1 ? "" : "s"}`, `烤 ${trays} 盘`)) : b(B("Enough. Skip this one", "够了，这一炉不烤"))}</button>
      </div>
    </div>
    <div className="r-low"><Pick of={[{ id: "slow", say: b(B("Slow", "偏慢")) }, { id: "usual", say: b(B("As we thought", "和预计一样")) }, { id: "busy", say: b(B("Busy", "偏忙")) }]} on={pace} set={p => { setPace(p); setTyped(null); setDone(x => { const y = { ...x }; delete y[k]; return y; }); }} name={b(B("How the morning went", "上午怎么样"))} /><p>{!job.i ? b(B("The first bake. Nothing has sold yet.", "第一炉，还没开始卖。")) : Math.abs(more) < 2 ? b(B(`${n0(sold)} sold by now, as we thought.`, `到现在卖了 ${n0(sold)} 个，和预计一样。`)) : more > 0 ? b(B(`${n0(sold)} sold by now, ${n0(more)} more than we thought. The number went up by itself.`, `到现在卖了 ${n0(sold)} 个，比预计多 ${n0(more)} 个，目标自己调高了。`)) : b(B(`${n0(sold)} sold by now, ${n0(-more)} fewer than we thought. The number came down by itself.`, `到现在卖了 ${n0(sold)} 个，比预计少 ${n0(-more)} 个，目标自己调低了。`))}</p></div>
  </div>;
}
