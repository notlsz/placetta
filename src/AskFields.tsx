import { useRef, useState } from "react";
import { useApp } from "./ctx";
import type { Ask } from "./core";
import { I } from "./ui";

/* What Odelia needs from you, as fields under her answer (Dec 3, the founder's 9.5 bar for "talking with Odelia"):
   she used to write "What I need from you:" and a paragraph of items, and you typed a reply that covered each one.
   Now each item is its own field, the way Stripe Atlas, Mercury and Sierra ask an owner: a text box, Yes and No, a pick,
   a date, a number, or an upload straight onto the application. One button sends every answer at once, as one message
   she reads like any other (so the chat keeps it), and the card shows what you sent. Asked by her ask_owner tool
   (src/live.ts); the demo agent asks the same way. Nothing is required: send what you have, she asks again for the rest. */

const answered = new Map<string, Record<string, string>>();   // per turn, so a card closed and opened again shows what was sent

export function AskFields({ asks, turn }: { asks: Ask[]; turn: number }) {
  const { lang, ask, busy, upload, ws } = useApp();
  const zh = lang === "zh";
  const key = String(turn);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, string> | undefined>(() => answered.get(key));
  const files = useRef<Record<string, HTMLInputElement | null>>({});
  const set = (id: string, v: string) => setVals(x => ({ ...x, [id]: v }));
  const filled = asks.filter(q => (vals[q.id] ?? "").trim());
  const send = () => {
    if (!filled.length || busy) return;
    const lines = filled.map(q => `${q.label}: ${vals[q.id].trim()}`);
    const skipped = asks.length - filled.length;
    ask([zh ? "我的回答：" : "My answers:", ...lines, ...(skipped ? [zh ? `其余 ${skipped} 项稍后再答。` : `The other ${skipped} later.`] : [])].join("\n"));
    const done = Object.fromEntries(filled.map(q => [q.id, vals[q.id].trim()]));
    answered.set(key, done); setSent(done);
  };

  if (sent) return (
    <div className="askf sent" aria-label={zh ? "已发送的回答" : "Answers sent"}>
      {asks.filter(q => sent[q.id]).map(q => (
        <div key={q.id} className="askf-row done"><span className="askf-l">{q.label}</span><span className="askf-v">{sent[q.id]}</span></div>
      ))}
      <p className="askf-note"><I.check />{zh ? "已发给 Odelia" : "Sent to Odelia"}</p>
    </div>
  );

  return (
    <form className="askf" onSubmit={e => { e.preventDefault(); send(); }} aria-label={zh ? "她需要您提供的" : "What she needs from you"}>
      {asks.map(q => {
        const id = `askf-${turn}-${q.id}`, v = vals[q.id] ?? "";
        const app = q.app ? ws.apps.find(a => a.id === q.app) : undefined;
        const item = app && q.item ? app.checklist.find(c => c.id === q.item) : undefined;
        const have = !!item && (item.state === "done" || !!item.doc);
        return (
          <div key={q.id} className={"askf-row k-" + q.kind}>
            <label className="askf-l" id={id + "-l"} htmlFor={id}>{q.label}{q.hint && <small>{q.hint}</small>}</label>
            {q.kind === "yesno" || q.kind === "choice" ? (
              <div className="askf-pick" role="radiogroup" aria-labelledby={id + "-l"} id={id}>
                {(q.kind === "yesno" ? (zh ? ["是", "否"] : ["Yes", "No"]) : q.options ?? []).map(o => (
                  <button key={o} type="button" role="radio" aria-checked={v === o} className="chip" onClick={() => set(q.id, v === o ? "" : o)}>{o}</button>
                ))}
              </div>
            ) : q.kind === "file" ? (
              have ? <span className="askf-have"><I.check />{zh ? "已上传" : "Uploaded"}</span>
                : app && item ? <>
                    <input ref={el => { files.current[q.id] = el; }} id={id} type="file" accept="image/*,.pdf" className="sr" onChange={e => { const f = [...(e.target.files ?? [])]; if (f.length) { upload(app.id, item.id, f); set(q.id, f.map(x => x.name).join(", ")); } }} />
                    <button type="button" className="sbtn line" onClick={() => files.current[q.id]?.click()}><I.upload />{v ? v : zh ? "上传" : "Upload"}</button>
                  </>
                  : <input id={id} value={v} onChange={e => set(q.id, e.target.value)} placeholder={zh ? "写下它在哪里，或在下方附上" : "Say where it is, or attach it below"} />
            ) : (
              <input id={id} value={v} onChange={e => set(q.id, e.target.value)} autoComplete="off"
                type={q.kind === "date" ? "date" : q.kind === "number" ? "number" : "text"} inputMode={q.kind === "number" ? "decimal" : undefined}
                placeholder={q.kind === "text" ? (q.hint && /^(e\.g\.|例如)/i.test(q.hint) ? q.hint : "") : undefined} />
            )}
          </div>
        );
      })}
      <div className="askf-go">
        <small>{zh ? `已填 ${filled.length}/${asks.length}` : `${filled.length} of ${asks.length} answered`}</small>
        <button type="submit" className="sbtn ink" disabled={!filled.length || busy}>{zh ? "发给 Odelia" : "Send to Odelia"}</button>
      </div>
    </form>
  );
}
