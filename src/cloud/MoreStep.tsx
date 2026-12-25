import { useMemo, useRef, useState } from "react";
import { B, type Bi } from "../model";
import type { Lang } from "../i18n";
import { I } from "../ui";
import { merge, readPasted, type Read } from "../intakeParse";
import type { Application, Workspace } from "../model";
import { openQuestions, paperApp, type AnswerKey, type Answers } from "../firstAnswers";
import { DeskFrame, onDesk, readyLine, Shelf, useDeskAsk, valuesOn } from "../Desk";

/* Onboarding's last screen: the details that fill the first application, without a form to type.
   Copied from what works:
     Stripe Atlas and Mercury: prefill from what you already have. Paste anything (an email signature, the website, the
       EIN letter's text) or drop a document (articles of organization, the IRS CP 575 letter, a lease, a business
       license): a PDF is read right here, and every file goes to Documents once the workspace exists, for Odelia to
       read with its quotes (review_documents).
     One question at a time (Typeform, Duolingo), with progress ("2 of 3"): a value found shows as a chip to confirm with
       one tap, not an empty box; "Find it for me" leaves it to Odelia, who looks it up from public records and connected
       apps; "Skip" moves on. Nothing here is required, and every answer saves as it's given (the onboarding draft). */

export type More = { legal: string; notFormed: boolean; planned?: string; owner: string; address: string };
type Key = "legal" | "owner" | "address";
const Q: Record<Key, { q: Bi; hint: Bi; ph: string; auto: string; id: string }> = {
  legal: { q: B("What's the company's legal name?", "公司的法定名称是什么？"), hint: B("As the state has it, with LLC or Inc.", "与州政府登记的一致，包括 LLC 或 Inc。"), ph: "Lucky Leaf Tea LLC", auto: "organization", id: "onb-legal" },
  owner: { q: B("Who owns it?", "所有人是谁？"), hint: B("Full name as on their ID.", "与证件一致的全名。"), ph: "Mei Chen", auto: "name", id: "onb-owner" },
  address: { q: B("Where is the store?", "门店地址在哪里？"), hint: B("Street, city, state and ZIP code.", "街道、城市、州和邮编。"), ph: "", auto: "street-address", id: "onb-address" },
};

/** The next question from `from` on whose answer isn't here yet, or -1 when every answer is. */
export function nextOpen(keys: readonly ("legal" | "owner" | "address")[], more: { legal: string; owner: string; address: string }, from: number): number {
  for (let n = Math.max(0, from); n < keys.length; n++) if (!more[keys[n]].trim()) return n;
  return -1;
}

type Props = {
  lang: Lang; more: More; setMore: (m: More) => void; found: Read; setFound: (r: Read) => void; files: File[]; setFiles: (f: File[]) => void;
  /** the plan with the answers so far on it: when its first application has a page of its own, the questions are asked on it */
  ws?: Workspace;
  busy: boolean; err: string; email: string; placeholder: string; onBack: () => void; onSkip: () => void; /** with the answers as they stand */ onDone: (m?: More) => void;
};
export function MoreStep(p: Props) {
  const paper = useMemo(() => (p.ws ? paperApp(p.ws) : undefined), [p.ws]);
  return p.ws && paper && (onDesk(paper) || openQuestions(p.ws).length > 0) ? <MoreDesk {...p} ws={p.ws} first={paper} /> : <MoreCard {...p} />;
}

/** What someone pasted or dropped, read right here: a PDF's words, a text's; a scan waits for Odelia. */
async function readFiles(fs: File[]): Promise<Read> {
  let r: Read = {};
  for (const f of fs) {
    if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
      try { const { pdfText } = await import("../forms/render"); r = merge(r, readPasted(await pdfText(new Uint8Array(await f.arrayBuffer())))); } catch { /* a scan with no words: Odelia reads it later */ }
    } else if (/^text\//.test(f.type)) r = merge(r, readPasted(await f.text()));
  }
  return r;
}
const keep = (zh: boolean, n: number) => (zh ? `已保存 ${n} 份文件。工作区建好后 Odelia 会读取它们。` : `Saved ${n} file${n === 1 ? "" : "s"}. Odelia reads ${n === 1 ? "it" : "them"} once your workspace opens.`);

const BOX: Record<AnswerKey, string> = { legal: "onb-legal", planned: "onb-planned", owner: "onb-owner", address: "onb-address" };
/** The three answers asked on the desk (src/Desk.tsx), before the workspace exists: one question beside the agency's own
 *  form, its answer landing in its box as it's typed and on every other form that asks. A document dropped anywhere on
 *  the page, or pasted, answers what it can. The last answer opens the workspace. */
function MoreDesk({ lang, more, setMore, found, setFound, files, setFiles, ws, first, busy, err, email, onBack, onSkip, onDone }: Props & { ws: Workspace; first: Application }) {
  const zh = lang === "zh", [reading, setReading] = useState(""), [paste, setPaste] = useState<string | null>(null), [over, setOver] = useState(false), pick = useRef<HTMLInputElement>(null);
  const [kept, hold] = useState(first.id), paper = ws.apps.find(a => a.id === kept) ?? first;
  const merged = (a: Answers): More => ({ ...more, ...(a.legal ? { legal: a.legal, notFormed: false, planned: "" } : {}), ...(a.notFormed ? { notFormed: true, legal: "" } : {}), ...(a.planned ? { planned: a.planned } : {}), ...(a.owner ? { owner: a.owner } : {}), ...(a.address ? { address: a.address } : {}) });
  const any = (m: More) => !!(m.legal || m.planned || m.owner || m.address || m.notFormed);
  const d = useDeskAsk({ ws, lang, paper, busy, box: k => BOX[k], save: a => { setMore(merged(a)); if (a.notFormed) hold(""); }, onEnd: a => { const m = a ? merged(a) : more; if (any(m)) onDone(m); else onSkip(); } });
  const take = (r: Read) => {
    const all = merge(found, r), n = (["legal", "owner", "address", "ein", "website", "phone"] as const).filter(x => r[x]).length;
    setFound(all);
    setMore({ ...more, legal: more.legal || (more.notFormed ? "" : all.legal?.value ?? ""), owner: more.owner || all.owner?.value || "", address: more.address || all.address?.value || "" });
    return n;
  };
  const say = (n: number) => (n ? (zh ? `读到 ${n} 项，已写到表格上。` : `Found ${n} and wrote ${n === 1 ? "it" : "them"} on your forms.`) : zh ? "没读到可用的信息。可以直接回答。" : "Nothing to use in that. Answer here instead.");
  const drop = async (fs: File[]) => { if (!fs.length) return; setFiles([...files, ...fs]); setReading(zh ? "正在读取…" : "Reading…"); const r = await readFiles(fs); setReading(Object.keys(r).length ? say(take(r)) : keep(zh, fs.length)); };
  return (
    <div className={"gate-card wide dk-sign" + (over ? " is-over" : "")} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }} onDrop={e => { e.preventDefault(); setOver(false); void drop([...e.dataTransfer.files]); }}>
      <DeskFrame lang={lang} app={paper} values={d.ask ? d.values : valuesOn(paper)} focus={d.ask ? d.line : null} how={d.ask && d.line ? "close" : "whole"} data="signup"
        left={<>
          {d.ask ? <><p className="dk-step onb-count">{zh ? `第 ${d.no} 题，共 ${d.of} 题` : `${d.no} of ${d.of}`}</p>{d.ask}</> : (
            <div className="dk-ready"><h2 id="dk-q">{busy ? (zh ? "正在打开您的工作区…" : "Opening your workspace…") : ws.approvals.some(x => x.app === paper.id) ? readyLine(paper)[lang] : zh ? "您的回答已写到表格上。" : "Your answers are on the forms."}</h2>{!busy && <div className="dk-act"><button type="button" className="pill ink dtn-go" onClick={() => onDone(more)}><span>{zh ? "继续" : "Continue"}</span></button></div>}</div>
          )}
          {err && <p className="gate-err" role="alert">{err}</p>}
          {!busy && <div className="dk-paste">
            {paste === null ? <p><I.clip /><span>{zh ? "手边有章程、EIN 函或租约？" : "Have the articles, the EIN letter or a lease?"}{" "}<button type="button" className="lnk" onClick={() => pick.current?.click()}>{zh ? "上传文件" : "Add the file"}</button>{zh ? "或" : " or "}<button type="button" className="lnk" onClick={() => setPaste("")}>{zh ? "粘贴文字" : "paste the text"}</button></span></p>
              : <><textarea id="onb-paste" rows={3} autoFocus value={paste} onChange={e => setPaste(e.target.value)} aria-label={zh ? "粘贴资料" : "Paste anything"} placeholder={zh ? "粘贴邮件签名、网站或 EIN 函内容" : "Paste an email signature, website or EIN letter"} />
                <div className="dk-act"><button type="button" className="pill ink sm" disabled={!paste.trim()} onClick={() => { setReading(say(take(readPasted(paste)))); setPaste(null); }}>{zh ? "读取" : "Read it"}</button><button type="button" className="lnk quiet" onClick={() => setPaste(null)}>{zh ? "取消" : "Cancel"}</button></div></>}
            <input ref={pick} type="file" hidden multiple accept="application/pdf,image/*,text/plain" onChange={e => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; void drop(fs); }} />
            {(reading || files.length > 0) && <p className="dk-read" aria-live="polite"><I.check /><span>{reading || files.map(f => f.name).join(", ")}</span></p>}
          </div>}
        </>}
        shelf={<Shelf apps={d.shown} lang={lang} at={paper.id} reach={d.reach} writing={d.typing}>
          <button type="button" className="lnk quiet" disabled={busy} onClick={onBack}>{zh ? "返回" : "Back"}</button>{" "}<button type="button" className="lnk quiet onb-skipall" disabled={busy} onClick={onSkip}>{zh ? "全部跳过，先看计划" : "Skip all, show my plan"}</button>
        </Shelf>} />
      <p className="onb-who">{zh ? `已登录 ${email}` : `Signed in as ${email}`}</p>
    </div>
  );
}

/** The same three, one at a time on a card, for a plan whose first form has no page to show (a country whose agencies
 *  take everything on their own sites). */
function MoreCard({ lang, more, setMore, found, setFound, files, setFiles, busy, err, email, placeholder, onBack, onSkip, onDone }: Props) {
  const L = (x: Bi) => x[lang];
  const zh = lang === "zh";
  const keys: Key[] = more.notFormed ? ["owner", "address"] : ["legal", "owner", "address"];
  // first principles (2026-12-03): a question is asked only when its answer isn't here yet. What the first screen
  // already had (the company's name, a street in the line) or a paste or a document supplied is shown, not asked again.
  const [i, setI] = useState(() => Math.max(0, nextOpen(keys, more, 0)));
  const [left, setLeft] = useState<Partial<Record<Key, "find" | "skip">>>({});
  const [editing, setEditing] = useState(false);
  const [paste, setPaste] = useState("");
  const [reading, setReading] = useState("");
  const pick = useRef<HTMLInputElement>(null);
  const k = keys[Math.min(i, keys.length - 1)];
  const value = more[k];
  // a value read from a paste or a document, not yet typed in: offered as a chip
  const offer = !value && found[k]?.value ? found[k]!.value : "";
  /** What was read, into the answers that are still empty (nothing typed is ever overwritten). */
  const take = (r: Read) => {
    const all = merge(found, r);
    setFound(all);
    setMore({ ...more, legal: more.legal || (more.notFormed ? "" : all.legal?.value ?? ""), owner: more.owner || all.owner?.value || "", address: more.address || all.address?.value || "" });
    const n = (["legal", "owner", "address", "ein", "website", "phone"] as const).filter(x => r[x]).length;
    setReading(n ? (zh ? `读到 ${n} 项，已填在下面，点按可改。` : `Found ${n} and filled them in below. Tap one to change it.`) : (zh ? "没读到可用的信息。可以直接回答下面的问题。" : "Nothing to use in that. Answer below instead."));
  };
  const drop = async (fs: File[]) => {
    if (!fs.length) return;
    setFiles([...files, ...fs]);
    setReading(zh ? "正在读取…" : "Reading…");
    const r = await readFiles(fs);
    take(r);
    if (!Object.keys(r).length) setReading(keep(zh, fs.length));
  };
  const next = (how?: "find" | "skip") => {
    setLeft(l => { const n = { ...l }; if (how) n[k] = how; else delete n[k]; return n; });
    setEditing(false);
    const to = nextOpen(keys, more, i + 1);
    if (to >= 0) setI(to); else onDone();
  };
  /** Answers already here that this screen isn't asking for: shown, each a tap away from changing. */
  const have = keys.map((x, n) => ({ x, n })).filter(({ x, n }) => n !== Math.min(i, keys.length - 1) && more[x].trim());
  const last = nextOpen(keys, more, i + 1) < 0;
  const filled = keys.filter(x => more[x].trim() || left[x]).length;
  return (
    <div className="gate-card wide onb-more">
      <p className="gate-sub onb-count">{zh ? `第 ${Math.min(i, keys.length - 1) + 1} 题，共 ${keys.length} 题` : `${Math.min(i, keys.length - 1) + 1} of ${keys.length}`}</p>
      <div className="onb-bar" aria-hidden="true"><i style={{ width: `${(filled / keys.length) * 100}%` }} /></div>

      <div className="onb-import">
        <p>{zh ? "有现成的资料？粘贴或拖进来，Odelia 帮您填。" : "Have it somewhere? Paste or drop it and Odelia fills this in."}</p>
        <div className="onb-paste">
          <textarea id="onb-paste" rows={2} value={paste} onChange={e => setPaste(e.target.value)} placeholder={zh ? "粘贴邮件签名、网站或 EIN 函内容" : "Paste an email signature, website or EIN letter"} aria-label={zh ? "粘贴资料" : "Paste anything"} />
          <div className="onb-paste-act">
            <button type="button" className="sbtn line" disabled={!paste.trim()} onClick={() => { take(readPasted(paste)); setPaste(""); }}>{zh ? "读取" : "Read it"}</button>
            <button type="button" className="sbtn quiet" onClick={() => pick.current?.click()}><I.upload />{zh ? "上传文件" : "Add a file"}</button>
            <input ref={pick} type="file" hidden multiple accept="application/pdf,image/*,text/plain" onChange={e => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; void drop(fs); }} />
          </div>
        </div>
        <small className="onb-hint">{zh ? "公司章程、EIN 函（CP 575）、租约或营业执照都可以。" : "Articles of organization, the IRS EIN letter (CP 575), a lease or a business license."}</small>
        {(reading || files.length > 0) && <p className="onb-read" aria-live="polite">{reading && <span>{reading}</span>}{files.map(f => <span key={f.name}><I.check />{f.name}</span>)}</p>}
      </div>

      <form className="onb" onSubmit={e => { e.preventDefault(); next(); }}>
        <div className="q onb-one">
          <h1 id="onb-one-q">{L(Q[k].q)}</h1>
          {value && !editing ? (
            <div className="onb-confirm">
              <button type="button" role="checkbox" aria-checked="true" className="chip on" onClick={() => setEditing(true)} aria-label={zh ? `已填：${value}，点按修改` : `${value}, tap to change`}><I.check />{value}</button>
              {found[k]?.value === value && <small className="onb-hint">{zh ? `来自：“${found[k]!.quote}”` : `From: "${found[k]!.quote}"`}</small>}
            </div>
          ) : offer && !editing ? (
            <div className="onb-confirm">
              <button type="button" className="chip" onClick={() => setMore({ ...more, [k]: offer })}><I.plus />{offer}</button>
              <small className="onb-hint">{zh ? `来自：“${found[k]!.quote}”` : `From: "${found[k]!.quote}"`}</small>
            </div>
          ) : (
            <div className="onb-pair">
              <input id={Q[k].id} aria-labelledby="onb-one-q" value={value} onChange={e => setMore({ ...more, [k]: e.target.value })} placeholder={Q[k].ph || placeholder} autoComplete={Q[k].auto} autoFocus />
              {k === "legal" && <button type="button" role="checkbox" aria-checked={more.notFormed} className="chip" onClick={() => { setMore({ ...more, notFormed: !more.notFormed, legal: "" }); setI(0); }}>{zh ? "还没注册公司" : "Not formed yet"}</button>}
            </div>
          )}
          <small className="onb-hint">{L(Q[k].hint)}</small>
          {have.length > 0 && (
            <p className="onb-have">
              <span>{zh ? "已有：" : "Already have:"}</span>
              {have.map(({ x, n }) => <button key={x} type="button" className="chip on" onClick={() => { setI(n); setEditing(true); }} aria-label={zh ? `${more[x]}，点按修改` : `${more[x]}, tap to change`}><I.check />{more[x]}</button>)}
            </p>
          )}
        </div>
        <div className="onb-act onb-act3">
          <button type="button" className="sbtn quiet" disabled={busy} onClick={() => (i > 0 ? (setI(i - 1), setEditing(false)) : onBack())}>{zh ? "返回" : "Back"}</button>
          <button type="button" className="sbtn line" disabled={busy} onClick={() => next("find")}>{zh ? "帮我找" : "Find it for me"}</button>
          <button type="button" className="sbtn line onb-skip" disabled={busy} onClick={() => next("skip")}>{zh ? "跳过" : "Skip"}</button>
          <button type="submit" className="sbtn ink big" disabled={busy}>{busy ? "…" : !last ? (zh ? "下一题" : "Next") : (zh ? "填好申请" : "Fill my application")}</button>
        </div>
        <button type="button" className="lnk more onb-skipall" disabled={busy} onClick={onSkip}>{zh ? "全部跳过，先看计划" : "Skip all, show my plan"}</button>
      </form>
      {err && <p className="gate-err" role="alert">{err}</p>}
      <p className="onb-who">{zh ? `已登录 ${email}` : `Signed in as ${email}`}</p>
    </div>
  );
}
