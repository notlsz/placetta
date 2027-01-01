import { useEffect, useMemo, useRef, useState } from "react";
import { B } from "../model";
import type { Store } from "../model";
import { useApp } from "../ctx";
import * as api from "../cloud/api";
import type { Road } from "../road/road";
import { SIGNS } from "../site/planLink";
import { siteFile } from "../siteFile";
import { Modal } from "../ui";
import { CELL, kindOf, TALL, tail } from "./crowd";
import { changed, lineUrl, outside, SAMPLE_LINE, type OwnerLine } from "./owner";
import { when } from "./words";
import "./line.css";

/* The line outside a store that hasn't opened: its owner starts one, tapes the code to the papered window, and whoever walks by
   saves a place with a tap (placetta.com/line, src/site/line.ts). Here is the owner's half: how many wait, the sign to print, and
   what the store has for them. The page outside follows the licenses by itself: the month, the day once it is picked, and the paper
   that comes off the glass. It is started only by an owner's own tap. */
export type Outside = { line: OwnerLine | null; /** the server has no such thing yet */ off: boolean; start(o: { gift: string; sign: number }): Promise<boolean>; keep(p: Partial<OwnerLine>): Promise<boolean> };
const SEEN = (id: string) => `placetta-line-seen-${id}`;
export function useLine(store: Store | undefined, road: Road | null): Outside {
  const { ws, cloud } = useApp(), [line, set] = useState<OwnerLine | null>(null), [off, setOff] = useState(false), at = cloud?.wsId, says = store ? outside(store, ws, road) : null, now = useRef(says); now.current = says; const key = says ? JSON.stringify(says) : "";
  useEffect(() => {
    if (!store) { set(null); return; } let on = true;
    if (!at) { set({ ...SAMPLE_LINE, ...now.current!, store_id: store.id }); return; }   // the sample: nobody real is outside, and its page says so
    let since = new Date(Date.now() - 864e5).toISOString(); try { since = localStorage.getItem(SEEN(store.id)) ?? since; localStorage.setItem(SEEN(store.id), new Date().toISOString()); } catch { /* since yesterday, then */ }
    void api.linesMine(at, since).then(all => { if (on) set(all.find(l => l.store_id === store.id) ?? null); }).catch(() => { if (on) setOff(true); }); return () => { on = false; };
  }, [at, store?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // the page outside follows: a license came in, the day was picked, the store opened
  useEffect(() => { if (!line || !now.current) return; const c = changed(line, now.current); if (!c) return; if (!at) { set(l => l && { ...l, ...c }); return; } const t = setTimeout(() => void api.lineKeep(at, line.store_id, c).then(l => { if (l) set(p => ({ ...l, since: p?.since ?? 0 })); }).catch(() => undefined), 1500); return () => clearTimeout(t); }, [key, line?.code, at]); // eslint-disable-line react-hooks/exhaustive-deps
  const keep = async (p: Record<string, unknown>) => { if (!store) return false; if (!at) { set(l => ({ ...(l ?? { ...SAMPLE_LINE, store_id: store.id }), ...now.current!, ...(p as Partial<OwnerLine>), ...(p.open ? { shut: false } : {}) })); return true; } try { const l = await api.lineKeep(at, store.id, p); if (l) set(q => ({ ...l, since: q?.since ?? 0 })); return !!l; } catch { return false; } };
  return { line, off, start: o => keep({ ...now.current!, ...o, open: true }), keep: p => keep(p as Record<string, unknown>) };
}

/** The last three of them, close by. */
export function Heads({ total }: { total: number }) {
  const s = 26 / 190, url = siteFile("/media/plan/line.webp"); return <span className="ol-heads" data-stack="" aria-hidden="true">{Array.from({ length: Math.min(3, total) }, (_, i) => { const k = kindOf(total - i), top = (CELL.high - CELL.drop - TALL[k]) * (CELL.h / CELL.high) + (k === 1 ? 84 : k === 9 ? 24 : 8); return <i key={i} style={{ backgroundImage: `url("${url}")`, backgroundSize: `${CELL.w * 10 * s}px auto`, backgroundPosition: `${-(k * CELL.w + CELL.w / 2 - 95) * s}px ${-(CELL.h + top) * s}px` }} />; })}</span>;
}
export function LineChip({ o, onOpen }: { o: Outside; onOpen: () => void }) {
  const { lang } = useApp(), zh = lang === "zh", l = o.line; if (!l || l.opened || (l.shut && !l.total)) return null;
  return <button type="button" className="rm-line" data-track="home_line" onClick={onOpen}><Heads total={l.total} /><span>{l.total ? (zh ? `${l.total} 位在等` : `${l.total} in line`) : zh ? "还没人排队" : "Nobody in line yet"}</span></button>;
}

export function LinePanel({ o, store, road, onClose }: { o: Outside; store: Store; road: Road | null; onClose: () => void }) {
  const { lang, ws, cloud } = useApp(), zh = lang === "zh", l = o.line, says = useMemo(() => outside(store, ws, road), [store, ws, road]), [gift, setGift] = useState(l?.gift ?? ""), [sign, setSign] = useState(l?.sign ?? 2), [busy, setBusy] = useState(""), [bad, setBad] = useState(""), c = useRef<HTMLCanvasElement>(null), [pic, setPic] = useState(true), [copied, setCopied] = useState(false), total = l && !l.shut ? l.total : 0;
  const name = (zh && says.name_zh) || says.name, wall = when(says.opens, zh ? "zh" : "en");
  useEffect(() => { let on = true; const el = c.current; if (!el) return; void import("./draw").then(d => d.drawFront(el, { name, big: wall.wall, small: says.place, sign, paper: says.paper, opened: false, zh, people: tail(total) }, 1040, 1.16)).then(ok => { if (on) setPic(ok); }).catch(() => { if (on) setPic(false); }); return () => { on = false; }; }, [name, wall.wall, says.place, says.paper, sign, zh, total]);
  const fail = () => setBad(zh ? "没有保存，请再试一次。" : "That didn't save. Try again.");
  const start = async () => { setBusy("start"); setBad(""); const ok = await o.start({ gift: gift.trim(), sign }); setBusy(""); if (!ok) fail(); };
  const keep = async (p: Partial<OwnerLine>) => { setBad(""); if (!(await o.keep(p))) fail(); };
  const url = l ? lineUrl(l.code) : "";
  const print = async () => {
    if (!l) return; setBusy("print"); setBad(""); try {
      const { signPdf } = await import("./print"), both = !!says.name_zh, en = when(says.opens, "en"), cn = when(says.opens, "zh"), letter = /\b(USA?|United States|Canada|[A-Z]{2},? \d{5})\b/.test(store.address ?? "") || !store.address, first = zh || both;
      const o1 = says.opens ? (en.day ? `Opening ${en.wall}` : `Opening in ${en.wall}`) : "Opening soon", o2 = says.opens ? `${cn.wall}开业` : "即将开业", pdf = await signPdf({ url, name: both ? `${says.name_zh} ${says.name}` : says.name, opens: zh ? [o2, o1] : first ? [o1, o2] : [o1], say: zh ? ["扫码占个位", "Save your place in line"] : first ? ["Save your place in line", "扫码占个位"] : ["Save your place in line"], fine: zh ? ["不用留姓名和电话", "No name, no number"] : ["One tap. No name, no number."], letter, zh });
      const a = document.createElement("a"), u = URL.createObjectURL(pdf); a.href = u; a.download = `${says.name.replace(/[^\p{L}\p{N} _.-]+/gu, " ").trim() || "Store"} ${zh ? "门口排队" : "window sign"}.pdf`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60_000);
    } catch (e) { console.error("[placetta] window sign", e); setBad(zh ? "没有做出来，请再试一次。" : "The sign didn't come out. Try again."); } setBusy("");
  };
  const share = async () => { const text = says.opens ? (zh ? `${name} ${wall.says}开业，来占个位` : `${name} opens ${wall.day ? wall.says : "in " + wall.says}. Save your place in line`) : name; try { if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text, url }); return; } } catch { return; } try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2400); } catch { setBad(url); } };
  return <Modal label={zh ? "门口排队" : "The line outside"} onClose={onClose} className="ol"><div className="ol-in">
    <div className="ol-pic" hidden={!pic}><canvas ref={c} aria-label={zh ? `${name}门口` : `The front of ${name}`} role="img" /><small>{zh ? "效果图" : "A rendering"}</small></div>
    <div className="ol-say">
      {l && !l.shut ? <><h2>{l.total === 0 ? (zh ? "门口还没有人" : "Nobody is outside yet") : zh ? `门口有 ${l.total} 位在等` : l.total === 1 ? "One is waiting outside" : `${l.total} are waiting outside`}</h2>
        <p>{l.since > 0 && l.total > 0 ? (zh ? `上次打开之后新来了 ${l.since} 位。` : `${l.since} since you were last here. `) : ""}{zh ? "把二维码贴在窗上，路过的人扫一下就占个位。" : "Tape the code to your window: whoever walks by saves a place with one tap."}</p></>
        : <><h2>{zh ? "还没开门，先让客人排上队" : "Have a line before you have a store"}</h2><p>{zh ? "把二维码贴在窗上，路过的人点一下就占个位，不用留姓名和电话。您随时看到有多少人在等，改了日期，他们的日历也跟着改。" : "Tape a code to your papered window. Whoever walks by saves a place with one tap, no name or number asked. You see how many are waiting, and if the day moves, their calendars move with it."}</p></>}
      <label className="ol-gift"><span>{zh ? "送给排队的人（可不填）" : "Something for whoever waits (optional)"}</span><input value={gift} maxLength={120} placeholder={zh ? "前 50 位免费加一份小料" : "A free topping for the first 50"} onChange={e => setGift(e.target.value)} onBlur={() => { if (l && gift.trim() !== l.gift) void keep({ gift: gift.trim() }); }} /></label>
      <div className="ol-colors"><span>{zh ? "招牌颜色" : "Your sign"}</span><div role="group" aria-label={zh ? "招牌颜色" : "Sign color"}>{SIGNS.map(([hex], i) => <button key={hex} type="button" aria-pressed={sign === i} aria-label={(zh ? ["白", "黑", "蓝", "红", "绿", "黄"] : ["White", "Black", "Blue", "Red", "Green", "Yellow"])[i]} style={{ background: hex }} onClick={() => { setSign(i); if (l) void keep({ sign: i }); }} />)}</div></div>
      <div className="ol-do">{l && !l.shut ? <><button type="button" className="sbtn ink" disabled={busy === "print"} data-track="line_print" onClick={() => void print()}>{busy === "print" ? (zh ? "正在制作" : "Making it") : zh ? "打印窗上的牌子" : "Print the window sign"}</button><button type="button" className="sbtn quiet" data-track="line_share" onClick={() => void share()}>{copied ? (zh ? "链接已复制" : "Link copied") : zh ? "发链接给客人" : "Send the link"}</button><a className="sbtn quiet" href={cloud ? url : "/line?s=sample"} target="_blank" rel="noreferrer">{zh ? "看看客人看到的页面" : "See what they see"}</a></>
        : <button type="button" className="sbtn ink" disabled={busy === "start"} data-track="line_start" onClick={() => void start()}>{busy === "start" ? (zh ? "正在开始" : "Starting") : zh ? "开始排队" : "Start the line"}</button>}</div>
      {bad ? <p className="ol-fine ol-bad" role="alert">{bad}</p> : <p className="ol-fine">{!cloud && l ? (zh ? "这是示例，门口排队的都不是真的。" : "A sample: nobody in this line is real.") : zh ? "拿到二维码的人只看得到店名、城市、开业日期和您写的话。开业日期和窗上的纸会随您的执照自动更新。" : "Whoever has the code sees your store's name, its city, the month it opens and what you wrote. The month and the paper on the glass follow your licenses by themselves."}</p>}
      {l && !l.shut && <button type="button" className="ol-quiet" onClick={() => void keep({ shut: true })}>{zh ? "暂停排队" : "Close the line"}</button>}
    </div>
  </div></Modal>;
}
export const lineNews = (since: number) => (since > 0 ? B(since === 1 ? "One more got in line outside" : `${since} more got in line outside`, `门口又来了 ${since} 位`) : null);
