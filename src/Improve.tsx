import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "./ctx";
import { I } from "./ui";
import { fmtDay, nowIso } from "./time";
import { ABOUTS, WEIGHTS, aboutOf, exact, send, stateOf, storyParts, wheres, type FbAbout, type FbWeight, type FbWhere, type Feedback, type Verdict } from "./feedback";
import "./improve.css";

/* Settings > Improve Odelia: the one place a person tells her what to make better (src/feedback.ts has the rules).
   One page, one sentence with blanks, like a child's workbook (the founder, 2026-12-16). Six pictures choose what it
   is about; the sentence for it is already on the page, holding one of the person's own filings, stores or screens.
   Two blanks are typed, in the sentence itself; two are picked. The Send button waits until the typed blanks name
   something she can look up, and the line under the page says what to add. Her answer comes at once: whether it is
   part of her job, what happens next, and from then on where it stands. The least a person does: two blanks, Send. */

/** A blank typed in the sentence itself: it wraps with the words around it, as a line written on a page does. */
function Blank({ value, set, ph, label, first }: { value: string; set: (v: string) => void; ph: string; label: string; first?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  // the page writes into it only when it is cleared from outside (sent, or another sentence chosen): never while typing
  useEffect(() => { const el = ref.current; if (el && (el.textContent ?? "") !== value) el.textContent = value; }, [value]);
  return <span ref={ref} className="imp-blank" data-empty={value.trim() ? undefined : ""} role="textbox" aria-label={label} aria-multiline="false" tabIndex={0}
    contentEditable="plaintext-only" suppressContentEditableWarning spellCheck data-ph={ph} data-first={first ? "" : undefined}
    onInput={e => set(e.currentTarget.textContent ?? "")}
    onKeyDown={e => { if (e.key === "Enter") e.preventDefault(); }}
    onPaste={e => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain").replace(/\s+/g, " ")); }} />;
}

/** A blank picked from a list: the chosen words sit in the sentence and wrap with it; the browser's own menu opens
 *  over them, so a phone gets its wheel and a keyboard its arrows. */
function Pick({ value, set, options, label, tone }: { value: number; set: (i: number) => void; options: string[]; label: string; tone: "where" | "weight" }) {
  // the arrow stays on the line with the last word (the last two characters, where a language has no spaces)
  const text = options[value] ?? "", cut = text.includes(" ") ? text.lastIndexOf(" ") + 1 : Math.max(0, text.length - 2);
  return <span className={"imp-pick " + tone}><span aria-hidden="true">{text.slice(0, cut)}<span className="imp-last">{text.slice(cut)}<I.chev /></span></span>
    <select aria-label={label} value={value} onChange={e => set(Number(e.target.value))}>{options.map((o, i) => <option key={i} value={i}>{o}</option>)}</select></span>;
}

const ELSE = { en: "another conversation", zh: "另一次对话" };

export function ImproveBody() {
  const { b, lang, ws, editWs, me } = useApp();
  const zh = lang === "zh", L = zh ? "zh" : "en";
  const [about, setAbout] = useState<FbAbout>("wrong");
  const [wi, setWi] = useState(0);
  const [place, setPlace] = useState("");
  const [was, setWas] = useState("");
  const [want, setWant] = useState("");
  const [weight, setWeight] = useState<FbWeight>("cost");
  const [done, setDone] = useState<{ item: Feedback; verdict: Verdict; again: boolean } | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const def = aboutOf(about);
  // where it can have happened: their own filings, stores or screens, then "another conversation"
  const places = useMemo<FbWhere[]>(() => {
    const own = wheres(ws, about, L).map(x => x.w);
    return def.where.includes("screen") || def.where.includes("place") || !def.where.length ? own : [...own, { kind: "none" }];
  }, [ws, about, L, def]);
  const where: FbWhere = def.where.includes("place") ? { kind: "place", label: place.trim().slice(0, 80) } : !def.where.length ? { kind: "none" } : places[Math.min(wi, places.length - 1)] ?? { kind: "none" };
  const ex = exact(about, was, want), placed = where.kind !== "place" || where.label.length >= 2, ready = ex.ok && placed;
  const sent = [...(ws.feedback ?? [])].reverse();

  const choose = (a: FbAbout) => { setAbout(a); setWi(0); setPlace(""); setWas(""); setWant(""); requestAnimationFrame(() => page.current?.querySelector<HTMLElement>("[data-first]")?.focus({ preventScroll: true })); };
  const post = () => {
    if (!ready) return;
    const r = send(ws, { about, where, was, want, weight, by: me || undefined, at: nowIso() });
    editWs(() => r.ws); setDone({ item: r.item, verdict: r.verdict, again: r.again });
  };
  const again = () => { setDone(null); setWas(""); setWant(""); setPlace(""); };
  const hint = !placed && ex.ok ? (zh ? "再填上城市或地区。" : "Now the city or place.") : ex.ok ? (zh ? "够具体了，她可以照着去做。" : "Exact enough for her to act on.") : ex.hint ? b(ex.hint) : (zh ? "填上两个空，就可以发给她。" : "Fill the two blanks and it is ready to send.");

  return (
    <div className="imp">
      {done ? (
        <div className={"imp-card imp-verdict" + (done.verdict.core ? " yes" : " no")} role="status">
          <p className="imp-seal"><span className="imp-tick" aria-hidden="true">{done.verdict.core ? <I.check /> : <I.pause />}</span><b>{done.again ? (zh ? "这件事已在她的清单上，分量已加重" : "Already on her list. Yours adds weight to it") : done.verdict.core ? (zh ? "已列入她的清单" : "On her list") : (zh ? "已保留，不会实现" : "Kept, not built")}</b></p>
          <p className="imp-why">{b(done.verdict.why)}</p>
          <p className="imp-next">{b(done.verdict.next)}</p>
          {done.verdict.core && <ol className="imp-track" aria-label={zh ? "接下来" : "What happens next"}>
            <li className="done">{zh ? "已核对" : "Checked"}</li><li className="now">{zh ? "在她的清单上" : "On her list"}</li><li>{zh ? "已上线" : "Shipped"}</li>
          </ol>}
          <div className="imp-act"><button type="button" className="sbtn line" onClick={again}>{zh ? "再告诉她一件" : "Tell her another"}</button></div>
        </div>
      ) : (
        <div className="imp-card imp-book" ref={page}>
          <div className="imp-kinds" role="group" aria-label={zh ? "这件事是关于什么的" : "What it is about"}>
            {ABOUTS.map(a => (
              <button key={a.id} type="button" className={"imp-kind" + (a.id === about ? " on" : "")} aria-pressed={a.id === about} onClick={() => choose(a.id)}>
                <i className={"imp-emo imp-emo-" + a.id} aria-hidden="true" /><span>{b(a.title)}</span>
              </button>
            ))}
          </div>
          <p className="imp-story">
            {storyParts(about, L).map((p, i) => "text" in p ? <span key={i}>{p.text}</span>
              : p.blank === "where" ? (def.where.includes("place")
                ? <Blank key={about + i} value={place} set={setPlace} ph={zh ? "泽西市，新泽西州" : "Jersey City, New Jersey"} label={zh ? "城市或地区" : "City or place"} first />
                : <Pick key={i} tone="where" value={Math.min(wi, places.length - 1)} set={setWi} label={zh ? "发生在哪里" : "Where it happened"} options={places.map(x => ("label" in x ? x.label : ELSE[L]))} />)
              : p.blank === "was" ? <Blank key={about + i} value={was} set={setWas} ph={b(def.was)} label={b(def.wasLabel)} first={!def.where.includes("place")} />
              : p.blank === "want" ? <Blank key={about + i} value={want} set={setWant} ph={b(def.want)} label={b(def.wantLabel)} />
              : <Pick key={i} tone="weight" value={WEIGHTS.findIndex(w => w.id === weight)} set={n => setWeight(WEIGHTS[n].id)} label={zh ? "这件事有多要紧" : "How much it mattered"} options={WEIGHTS.map(w => b(w.title))} />)}
          </p>
          <div className="imp-foot">
            <div className="imp-meter" data-score={ready ? 3 : Math.min(ex.score, 2)}>
              <span className="imp-gauge" aria-hidden="true"><i /><i /><i /></span>
              <p role="status">{hint}</p>
            </div>
            <button type="button" className="sbtn ink" disabled={!ready} onClick={post}>{zh ? "发给 Odelia" : "Send to Odelia"}</button>
          </div>
        </div>
      )}

      {sent.length > 0 && (
        <div className="sg-sub imp-sent">
          <h3>{zh ? "您告诉过她的" : "What you've told her"}</h3>
          <ul className="sg-list">
            {sent.map(f => { const s = stateOf(f); return (
              <li key={f.id} className="sg-row">
                <span className="sg-tx"><b>{f.was}</b><small>{b(aboutOf(f.about).title)}{"label" in f.where && f.where.label ? (zh ? "，" : ", ") + f.where.label : ""}{zh ? "，" : ", "}{fmtDay(f.at, lang)}{s.shipped ? (zh ? "。" : ". ") + b(s.shipped.note) : ""}</small></span>
                <span className="sg-r"><span className={"imp-chip " + s.state}>{s.state === "shipped" ? (zh ? `${fmtDay(s.shipped!.on, lang)} 已上线` : `Shipped ${fmtDay(s.shipped!.on, lang)}`) : s.state === "queued" ? (zh ? "在她的清单上" : "On her list") : (zh ? "已保留" : "Kept")}</span></span>
              </li>
            ); })}
          </ul>
        </div>
      )}
    </div>
  );
}
