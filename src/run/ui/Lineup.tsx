/* The line-up (lineup.ts), to be read aloud: one thing at a time on the shop's own wall, with the crew standing in front of it. A tap is the next one, the
   brand's stripe rolls out under their feet as it goes, and after the last they turn round and the doors open. Beside it is all of it at once, for the
   crew's chat, the wall by the back door, or Odelia, who can text it. */
import { type Dispatch, type SetStateAction, useEffect, useMemo, useState } from "react";
import { B } from "../../bi";
import { crewUrl } from "../crew";
import type { OneDay } from "../day";
import { asText, type Call, lineup } from "../lineup";
import { around, type Chain, type Shop } from "../sample";
import { T, type Tongue, type Tri } from "../tongue";
import { Animal, Bar, Pic, Pick, play, tell, useSay, type Worn } from "./kit";

const OPEN: Tri = ["Open the doors.", "开门。", "A abrir."], NEXT: Tri = ["Next", "下一句", "Siguiente"], LAST: Tri = ["Open the doors", "开门", "Abrir las puertas"], AGAIN: Tri = ["Once more", "再念一遍", "Otra vez"];
/** The crew: seven of the ten who wait outside our stores. */
const CREW = [5, 1, 8, 3, 6, 0, 4];
const say = (l: Tongue) => (l === "zh" ? "zh-CN" : l);
export function Lineup({ c, s, d, worn, name, shop, gold, beast, paper, send }: { c: Chain; s: Shop; d: OneDay; worn: Worn; /** the store, as the crew calls it */ name: string; /** the brand, where that is another name: it is whose games they play */ shop?: string; gold?: number; beast?: Tri; /** a sheet for the wall, in the app */ paper?: (calls: Call[], l: Tongue) => Promise<boolean>; /** hands the words to Odelia, in the app */ send?: (text: string) => void }) {
  const { lang, b } = useSay(), [l, setL] = useState<Tongue>(lang), calls = useMemo(() => lineup(c, s, d, { gold, beast }), [c, s, d, gold, beast]), [i, setI] = useState(0), [did, setDid] = useState(""), n = calls.length, done = i >= n, at = Math.min(i, n - 1);
  useEffect(() => setL(lang), [lang]); useEffect(() => setI(0), [d.date, s.id, c.trade]);
  const text = () => asText(calls, l, name, d.date, game => crewUrl(c, { name: shop ?? name, wall: worn.look.wall, iso: around(c, s).iso, game }));
  const next = () => { if (done) { setI(0); return; } setI(i + 1); if (i === n - 1) { play(worn.bands); tell("run_lineup"); } }, flash: Dispatch<SetStateAction<string>> = x => { setDid(x); setTimeout(() => setDid(""), 2400); };
  const copy = async () => { try { await navigator.clipboard.writeText(text()); flash("copy"); } catch { flash("no"); } };
  return <div className="rn-call">
    <div className="r-stage"><div className="r-top"><b>{name}</b><span>{new Date(d.date + "T12:00:00").toLocaleDateString(l === "zh" ? "zh-CN" : l === "es" ? "es-US" : "en-US", { weekday: "short", month: "short", day: "numeric" })}</span></div>
      <p className={"r-line" + (done ? " r-open" : "")} key={l + i} lang={say(l)} aria-live="polite">{T(done ? OPEN : calls[at].say, l)}</p>
      <button type="button" className="rn-btn r-ink r-big" onClick={next}>{T(done ? AGAIN : i === n - 1 ? LAST : NEXT, l)}</button>
      <div className="r-them" data-open={done || undefined} data-stack data-backdrop aria-hidden="true">{CREW.map((k, j) => <Animal key={k} who={k} size={118} wave={done} style={{ animationDelay: `${j * 70}ms` }} />)}</div><Bar part={(done ? n : i) / n} /></div>
    <div className="r-all"><Pick of={[{ id: "en", say: "English" }, { id: "es", say: "Español" }, { id: "zh", say: "中文" }]} on={l} set={setL} name={b(B("The language it is read in", "用哪种语言念"))} />
      <ol>{calls.map((x, k) => <li key={x.id}><button type="button" className={!done && k === at ? "r-on" : ""} aria-current={!done && k === at ? "step" : undefined} onClick={() => setI(k)}><Pic name={x.pic} size={40} /><span lang={say(l)}>{T(x.say, l)}</span></button></li>)}</ol>
      <div className="r-do"><button type="button" className="rn-btn r-pale" onClick={() => void copy()}>{did === "copy" ? b(B("Copied", "已复制")) : did === "no" ? b(B("It didn't copy", "没有复制成功")) : b(B("Copy it for the crew's chat", "复制到员工群"))}</button>{paper && <button type="button" className="rn-btn r-pale" disabled={did === "paper"} onClick={() => { setDid("paper"); void paper(calls, l).then(ok => (ok ? setDid("") : flash("not"))); }}>{did === "paper" ? b(B("Making it", "正在制作")) : did === "not" ? b(B("It didn't come out", "没有做出来")) : b(B("Print it for the wall", "打印贴在墙上"))}</button>}{send && <button type="button" className="rn-btn r-pale" onClick={() => send(text())}>{b(B("Have Odelia text it", "让 Odelia 发给员工"))}</button>}</div></div>
  </div>;
}
