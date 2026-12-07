import { useEffect, useRef, useState } from "react";
import { useApp } from "./ctx";
import { AgentBot } from "./Bot";
import { I } from "./ui";
import { fmtAgo } from "./time";
import { NOW_WORD, type Now, type NowItem } from "./now";

/* Home's first line: Odelia's greeting, and beside it what she is doing right now (src/now.ts).

   Copied: Grok Bot puts a Bot's state on its avatar and shows its current action on hover; Muse's avatar types while
   it works (docs/COMPARE-ALL.md, Dec 3). Here the cloud is dressed for the thing she is on, looks up at you when she
   has stopped for your yes, and waits calmly when the agency has it. The words beside her name the state and the
   thing. When she is on several, the line moves to the next every few seconds and her outfit with it. Pointing at it,
   tabbing to it or tapping it opens everything she has open, each with its step and when it last moved.

   Nothing is said that the records don't hold; with nothing open the line is only the greeting. The moving line is
   not a live region (it would read out every few seconds); the list it opens has every item. */
const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const hovers = () => typeof matchMedia === "function" && matchMedia("(hover: hover) and (pointer: fine)").matches;
const SHOWN = 6;

/* `part` splits the line in two for the simple Home (Dec 3): "hi" is her face and the greeting, the page's headline;
   "now" is what she is doing, a quiet line under the one step. Without it the two sit on one line, as before. */
export function HomeNow({ hi, now, part }: { hi: string; now: Now; part?: "hi" | "now" }) {
  const { b, lang, go, openApp } = useApp();
  const zh = lang === "zh";
  const [open, setOpen] = useState<false | "hover" | "pin">(false);
  const [turn, setTurn] = useState(0);
  const [, tick] = useState(0);
  const box = useRef<HTMLDivElement>(null), timer = useRef(0);
  const n = now.working.length;
  // she is on several things: the line moves on, unless you are reading the list, the tab is hidden, or motion is off
  useEffect(() => {
    if (n < 2 || open || still()) return;
    const t = window.setInterval(() => { if (!document.hidden) setTurn(x => x + 1); }, 4800);
    return () => clearInterval(t);
  }, [n, open]);
  // "5 min ago" stays true while the list is open
  useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => tick(x => x + 1), 30_000);
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", key);
    return () => { clearInterval(t); document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", key); };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const cur: NowItem | null = n ? now.working[turn % n] : now.head;
  const enter = () => { if (!hovers()) return; clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(o => o || "hover"), 140); };
  const leave = () => { clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(o => (o === "hover" ? false : o)), 220); };
  const openItem = (it: NowItem) => { setOpen(false); if (it.app) openApp(it.app, "progress"); else go("odelia", "work"); };
  const shown = now.items.slice(0, SHOWN), more = now.items.length - shown.length;

  if (part === "now" && !cur) return null;
  return (
    <div className={"hm-hi hm-now s-" + (cur?.state ?? "idle") + (part ? " part-" + part : "")} ref={box} onMouseEnter={part === "hi" ? undefined : enter} onMouseLeave={part === "hi" ? undefined : leave}>
      {part !== "now" && <span className="hm-hi-bot" aria-hidden="true">
        <AgentBot size={part === "hi" ? 36 : 32} busy={cur?.state === "working"} task={cur?.state === "working" ? cur.task : undefined}
          wait={cur?.state === "you" ? "you" : cur?.state === "agency" ? "agency" : undefined} gaze={[0, 2.4]} interactive={false} />
      </span>}
      <span className="hm-hi-tx">
        {part !== "now" && <span className="hm-hi-hello">{hi}</span>}
        {part !== "hi" && cur && (
          <button type="button" className="hm-now-b" aria-expanded={!!open} aria-controls="hm-now-list"
            aria-label={`${b(NOW_WORD[cur.state])}: ${b(cur.line)}`} onClick={() => setOpen(o => (o === "pin" ? false : "pin"))}>
            <b>{b(NOW_WORD[cur.state])}</b>
            <span key={cur.key} className="hm-now-line">{b(cur.line)}</span>
            {now.items.length > 1 && <i aria-hidden="true">+{now.items.length - 1}</i>}
          </button>
        )}
      </span>
      {part !== "hi" && open && cur && (
        <div id="hm-now-list" className="hm-now-pop" role="group" aria-label={zh ? "Odelia 正在做的事" : "What Odelia is doing now"}>
          <ul>
            {shown.map((it, i) => (
              <li key={it.key}>
                <button type="button" onClick={() => openItem(it)}>
                  {/* the state is said once, on the first of its rows */}
                  <b className={"w-" + it.state}>{i === 0 || shown[i - 1].state !== it.state ? b(NOW_WORD[it.state]) : ""}</b>
                  <span className="hm-now-what"><span>{b(it.line)}</span>{it.detail && <em>{b(it.detail)}</em>}</span>
                  <time>{it.at ? fmtAgo(it.at, lang) : ""}</time>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="lnk more" onClick={() => { setOpen(false); go("odelia", "work"); }}>
            {more > 0 ? (zh ? `还有 ${more} 项，查看她的全部工作` : `${more} more in her work`) : zh ? "查看她的工作" : "See her work"}<I.chevR />
          </button>
        </div>
      )}
    </div>
  );
}
