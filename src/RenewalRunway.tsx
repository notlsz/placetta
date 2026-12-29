import { useMemo } from "react";
import { useApp } from "./ctx";
import { B } from "./bi";
import { LANES, runway } from "./runway";
import { daysFromNow, fmtIn, sevOf } from "./time";
import "./corrections.css";

/* The renewal runway (src/runway.ts) on the Deadlines tab: what renews in 30, 60 and 90 days, licenses and people's
   certificates alike, and who does what next. A license opens its application; one with no application hands the
   renewal to Odelia.

   Its rows are the month list's own rows below it (Deadlines in pages.tsx): a date tile, what it is and who holds it,
   how far off it is and the one thing to do (Dec 7: the page showed one date two ways). The tile says the month where
   the list's tiles say the weekday, since the runway runs across months under one heading. The lanes are said to a
   screen reader; on screen every renewal is a dated row, so the lane is the date itself. */

export function RenewalRunway() {
  const { ws, lang, b, openApp, ask, busy } = useApp();
  const items = useMemo(() => runway(ws, daysFromNow(0)).slice().sort((p, q) => p.days - q.days), [ws]);
  const zh = lang === "zh";
  if (!items.length) return null;
  const lane = (l: (typeof LANES)[number]["lane"]) => LANES.find(x => x.lane === l);
  return (
    <section className="sec tl-m rw" aria-labelledby="rw-h">
      <div className="sec-h"><h2 id="rw-h">{zh ? "未来 90 天的续期" : "Renewals in the next 90 days"}<em>{items.length}</em></h2></div>
      <p className="rw-lede">{zh ? "执照提前 60 天由 Odelia 开始续办，等您批准；员工证书由本人续期，Odelia 用对方看得懂的语言提醒。" : "Odelia starts each license's renewal 60 days out and puts it up for your approval. A person's certificate is theirs to renew, and Odelia reminds them in the language they read."}</p>
      <ol className="tray">
        {items.map(x => {
          const day = new Date(x.date + "T12:00:00"), ln = lane(x.lane);
          return (
            <li key={x.id} className={"row tl k-renewal" + sevOf(x.days)}>
              <span className="tl-date"><b>{day.getDate()}</b><small>{day.toLocaleDateString(zh ? "zh-CN" : "en-US", { month: "short" })}</small></span>
              <span className="tl-body">
                {ln && <span className="vh">{b(ln.label)}: </span>}
                <b>{b(x.name)}</b>
                {(x.holder || x.agency) && <span>{x.holder && <em>{b(x.holder)}</em>}{x.agency && <em>{b(x.agency)}</em>}</span>}
                <small className="tl-next">{b(x.next)}</small>
              </span>
              <span className="tl-act">
                <em className={"in" + (x.days <= 7 ? " hot" : "")}>{x.days < 0 ? (zh ? `已过期 ${-x.days} 天` : `${-x.days} day${x.days === -1 ? "" : "s"} ago`) : fmtIn(x.days, lang)}</em>
                {x.app ? <button type="button" className="pill quiet sm" onClick={() => openApp(x.app!)}>{zh ? "打开" : "Open"}</button>
                  : x.kind === "license" && x.days <= 60 && !x.held ? <button type="button" className="pill quiet sm" disabled={busy} onClick={() => ask(b(B(`Start the renewal of the ${x.name.en}${x.holder ? ` for ${x.holder.en}` : ""}, which expires ${x.date}.`, `开始续办${x.holder ? x.holder.zh + "的" : ""}${x.name.zh}，${x.date} 到期。`)))}>{zh ? "开始续办" : "Start it"}</button> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
