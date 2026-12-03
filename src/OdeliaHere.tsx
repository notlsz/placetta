import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "./ctx";
import type { FeedItem, Turn } from "./feed";
import { TurnView } from "./AgentPanel";
import { LiveBot } from "./Bot";
import { taskVerb } from "./tasks";
import { elapsed } from "./cloud/runFeed";
import { I } from "./ui";

/* Odelia, where you asked (Dec 3, founder: "make the talking and convos with Odelia not always take place in the
   chatbox, it's shit UX").

   Before: every button that handed her work ("Have Odelia fill it", "Find it for me", "Verify and fill", a renewal)
   opened the chat, on a phone by leaving the page. You lost the page you were on to read one answer.

   Now (the way Claude Duet, Apple's Spotlight and Grok Bot answer over what you're doing, and Linear and Notion keep an
   agent's work beside the thing it's about): she answers on the page, in a card over its composer.
     working:   one line, the step she's on and the time, so the page stays usable; tap it for every step
     answered:  her answer, with what needs you (approve, upload, the filled form) inside it; the page's own composer
                right under it carries the conversation on here (a page with no composer gets a reply line in the card)
   The chat still holds the whole history, one tap away ("Open in chat"). It opens only when you open it.
   Shown: the newest turn asked from a page, until you close it; a new ask brings it back. */

export function OdeliaHere({ feed, onOpenChat, reply = false }: { feed: FeedItem[]; onOpenChat: () => void; reply?: boolean }) {
  const { b, lang, busy, ask } = useApp();
  const zh = lang === "zh";
  const at = useMemo(() => {
    for (let i = feed.length - 1; i >= 0; i--) { const m = feed[i]; if (m.kind === "turn" && m.here) return i; }
    return -1;
  }, [feed]);
  const turn = at >= 0 ? (feed[at] as Turn) : undefined;
  const asked = at > 0 && feed[at - 1].kind === "user" ? (feed[at - 1] as { text: string }).text : "";
  const [closed, setClosed] = useState<number | null>(null);
  const [steps, setSteps] = useState(false);
  const [draft, setDraft] = useState("");
  const box = useRef<HTMLDivElement>(null);
  // a new turn opens folded to its one line again
  useEffect(() => { setSteps(false); }, [turn?.id]);
  // while she works the timer ticks
  const live = !!turn && !turn.reply;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!live) return; const t = window.setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [live]);
  // the answer arrives: bring its first line into view inside the card
  useEffect(() => { if (turn?.reply) box.current?.scrollTo({ top: 0 }); }, [turn?.reply]);
  if (!turn || closed === turn.id) return null;

  const cur = live ? turn.steps[turn.active] : undefined;
  const t0 = Date.parse(turn.at);
  const since = live && Number.isFinite(t0) && now >= t0 ? elapsed(now - t0, zh) : "";
  const send = () => { const q = draft.trim(); if (!q || busy) return; setDraft(""); ask(q); };
  const close = () => setClosed(turn.id);
  const chatLabel = zh ? "在对话中打开" : "Open in chat";

  if (live) return (
    <div className="here here-live" role="status" aria-live="polite">
      <div className="here-line">
        <button type="button" className="here-tap" onClick={() => setSteps(s => !s)} aria-expanded={steps} aria-label={zh ? "她的步骤" : "Her steps"}>
          <span className="here-bot"><LiveBot size={26} task={cur?.state} busy label="Odelia" solo /></span>
          <span className="here-now"><b>{cur ? `${b(taskVerb(cur.state))}…` : zh ? "处理中…" : "Working…"}</b>{cur && <small>{b(cur.label)}</small>}</span>
          {since && <span className="here-time">{since}</span>}
          <span className={"here-chev" + (steps ? " up" : "")} aria-hidden="true"><I.chev /></span>
        </button>
        <button type="button" className="lnk" onClick={onOpenChat}>{chatLabel}</button>
        <button type="button" className="icbtn" onClick={close} aria-label={zh ? "收起，她继续工作" : "Hide, she keeps working"} title={zh ? "收起" : "Hide"}><I.x /></button>
      </div>
      {steps && turn.steps.length > 0 && (
        <ol className="here-steps">
          {/* a check for what's done, a turning ring for the step she's on, nothing for what's next: no dots (the founder's rule) */}
          {turn.steps.map((s, i) => { const st = i < turn.active ? "done" : i === turn.active ? "now" : "next"; return <li key={i} className={st}><span className="hs-mark" aria-hidden="true">{st === "done" ? <I.check /> : null}</span><span>{b(s.label)}</span></li>; })}
        </ol>
      )}
    </div>
  );

  return (
    <section className="here here-done" aria-label={zh ? "Odelia 的回答" : "Odelia's answer"}>
      <header className="here-h">
        {asked && <p className="here-asked" title={asked}>{asked}</p>}
        <button type="button" className="lnk" onClick={onOpenChat}>{chatLabel}</button>
        <button type="button" className="icbtn" onClick={close} aria-label={zh ? "关闭" : "Close"} title={zh ? "关闭" : "Close"}><I.x /></button>
      </header>
      <div className="here-body" ref={box}>
        <TurnView m={turn} last latest={!busy} speaking={null} onSay={() => undefined} asked={asked} onAskPerson={onOpenChat} />
      </div>
      {reply && <form className="here-reply" onSubmit={e => { e.preventDefault(); send(); }}>
        <label htmlFor="here-reply" className="sr">{zh ? "回复 Odelia" : "Reply to Odelia"}</label>
        <input id="here-reply" value={draft} onChange={e => setDraft(e.target.value)} placeholder={zh ? "回复 Odelia" : "Reply to Odelia"} autoComplete="off" enterKeyHint="send" />
        <button type="submit" className="here-send" disabled={!draft.trim() || busy} aria-label={zh ? "发送" : "Send"}><I.arrow /></button>
      </form>}
    </section>
  );
}
