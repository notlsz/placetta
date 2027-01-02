/* A store, copied and pasted. What made the first one good goes along; what the new city asks for is counted from the same
   registry the app files from; what only the owner can do is left for the owner. */
import { nOf } from "../../count";
import { useMemo, useState } from "react";
import { B, type Bi } from "../../bi";
import cities from "../cities.json";
import { dayAt } from "../day";
import { plus } from "../forecast";
import type { Chain } from "../sample";
import { STANDARDS } from "../school";
import { Front } from "./Front";
import { Bar, Pick, play, useSay, type Worn } from "./kit";
import { stockAt } from "./Tomorrow";

const fee = (f: number | null, cur: string) => (f === null ? B("Not published", "未公布") : f === 0 ? B("Free", "免费") : B(`${cur === "USD" ? "$" : cur + " "}${f.toLocaleString("en-US")}`, `${cur === "USD" ? "$" : cur + " "}${f.toLocaleString("en-US")}`));
/** What the agencies take. Where none of them publishes a time it is our own count, and says so. */
const theirs = (d: Bi): Bi => { const n = /\d+/.exec(d.en)?.[0]; return /no published/.test(d.en) ? B(`The agencies' own time: about ${n} days by our count. They publish none.`, `机构要的时间：我们估计约 ${n} 天，机构没有公布时限。`) : B(`The agencies' own time: ${d.en}.`, `机构要的时间：${d.zh}。`); };
export function Paste({ c, worn, name }: { c: Chain; worn: Worn; name: string }) {
  const { lang, b } = useSay(), [to, setTo] = useState(cities[1].place), [at, setAt] = useState(0), [copied, setCopied] = useState(false), t = cities.find(x => x.place === to)!, s = c.shops[0], d = useMemo(() => dayAt(c, s, plus(c.today, 1))!, [c, s]), hour = d.open + 4, stock = useMemo(() => stockAt(c, d, hour), [c, d, hour]), flow = useMemo(() => ({ come: .55, serve: 1.2 }), []), none = useMemo(() => ({ come: 0, serve: 1 }), []), empty = useMemo(() => c.wares.map(() => 0), [c]), done = at >= 8, city = t.name[lang].split(",")[0].split("（")[0];
  const GOES: Bi[] = [B(`The wall, the stripe and the sign`, "墙、条纹和招牌"), B(`${c.wares.length} things it sells, and how each is made`, `${c.wares.length} 样产品和做法`), B(`${STANDARDS.length} things everybody does the same way`, `${STANDARDS.length} 条人人一样的做法`), B("The oven's plan, hour by hour", "每小时的出炉计划"), B("Who stands where, and when", "谁在什么时候站哪里"), B("The scarf your guests already have", "客人已经有的那条围巾"), B(`${nOf(t.keeps, "registration")} the company already holds`, `公司已有的 ${t.keeps} 项登记`), B(`${nOf(t.asks, "license")} ${city} asks for, filled in from this store`, `${city}要的 ${t.asks} 项执照，用这家店的资料填好`)];
  const paste = () => { if (!copied) { setCopied(true); return; } setAt(0); let k = 0; const more = () => { setAt(++k); if (k < 8) setTimeout(more, 260); else play(worn.bands); }; setTimeout(more, 200); };
  return <div className="rn-paste"><div className="r-two">
      <figure className={copied && !at ? "r-lift" : ""}><div className="r-pv"><Front name={name} worn={worn} wares={c.wares} stock={stock} hour={hour} flow={flow} /></div><figcaption>{b(s.name)}</figcaption></figure>
      <figure className={at ? "r-came" : "r-gone"}><div className="r-pv">{at > 0 ? <Front name={at > 0 ? name : ""} worn={worn} wares={c.wares} stock={at >= 2 ? stock : empty} hour={hour} flow={done ? flow : none} /> : <span className="r-lot">{b(B(`An empty corner in ${city}`, `${city}的一个空铺位`))}</span>}</div><figcaption>{t.name[lang]}</figcaption></figure></div>
    <div className="r-ctl"><Pick of={cities.map(x => ({ id: x.place, say: x.name[lang].split(",")[0].split("（")[0] }))} on={to} set={x => { setTo(x); setAt(0); }} name={b(B("The city it goes to", "要去的城市"))} /><button type="button" className="rn-btn r-ink r-big" onClick={paste} disabled={at > 0 && !done}>{!copied ? b(B("Copy this store", "复制这家店")) : done ? b(B("Paste it again", "再粘贴一次")) : at ? b(B("Pasting", "正在粘贴")) : b(B(`Paste it in ${t.name.en.split(",")[0]}`, `粘贴到${city}`))}</button></div>
    <Bar part={at / 8} thick label={b(B("How much of the store has gone across", "已经搬过去多少"))} />
    <div className="r-cols"><div><h3>{b(B("Goes with it", "跟着一起去"))}</h3><ul>{GOES.map((g, i) => <li key={i} className={i < at ? "r-on" : ""}>{b(g)}</li>)}</ul></div>
      <div><h3>{b(B(`New in ${t.name.en.split(",")[0]}`, `在${city}是新的`))}</h3><ul className="r-fe">{t.first.map(f => <li key={f.en} className={done ? "r-on" : ""}><span>{f[lang]}</span><b>{b(fee(f.fee, f.cur))}</b></li>)}{t.asks > t.first.length && <li className={done ? "r-on" : ""}><span>{b(B(`And ${t.asks - t.first.length} more`, `还有 ${t.asks - t.first.length} 项`))}</span><b /></li>}</ul></div>
      <div><h3>{b(B("Waits for you", "等您来"))}</h3><ul>{[B("Your signature on each one. Nothing is filed without it.", "每一项都要您签字，没有签字不会提交。"), B("The lease, and the keys.", "租约和钥匙。"), B("Who runs it. Somebody who opened the last one is ready.", "谁来管。上一家店开业的人已经准备好了。"), theirs(t.days)].map((x, i) => <li key={i} className={done ? "r-on" : ""}>{b(x)}</li>)}</ul></div></div></div>;
}
