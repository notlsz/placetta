import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import "./room.css";
import { Logo } from "../Logo";
import { Modal } from "../ui";
import { saveFile } from "../files";
import { act, bids as loadBids, facts as loadFacts, pageText, whole, type Bid, type Whole } from "./api";
import { clean, daysTo, FACT, factsIn, MOVING, NEED, needs, PAGE_WORDS, squash, type Fact, type Item, type Part } from "./kit";
import { read, see, TAKES, type Read } from "./read";

/* The proposal room (/app/rfp): a buyer's request goes in, and out come whether to bid, everything it asks for with the page it
   asks it on, and a draft that says only what is on file, with a gap where nothing is. For Placetta's own team, in English;
   who gets in is the database's to say (rfp_standing), and this page is only drawn after it has said so. */

const BASE = import.meta.env.BASE_URL + "rfp";
type At = { page: "list" } | { page: "facts" } | { page: "bid"; id: string; tab: "decision" | "checklist" | "draft" };
const TABS = ["decision", "checklist", "draft"] as const;
const readAt = (): At => { const [a, b] = location.pathname.slice(BASE.length).split("/").filter(Boolean); return a === "facts" ? { page: "facts" } : a && /^[0-9a-f-]{36}$/.test(a) ? { page: "bid", id: a, tab: TABS.find(t => t === b) ?? "decision" } : { page: "list" }; };
const hrefAt = (a: At) => BASE + (a.page === "facts" ? "/facts" : a.page === "bid" ? `/${a.id}${a.tab === "decision" ? "" : "/" + a.tab}` : "");

const day = (iso: string | null | undefined, time = false) => (iso ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", ...(new Date(iso).getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }), ...(time ? { hour: "numeric", minute: "2-digit", timeZoneName: "short" } : {}) }) : "");
const left = (iso: string | null | undefined) => { const d = daysTo(iso); return d == null ? "" : d < 0 ? "Closed" : d === 0 ? "Due today" : d === 1 ? "1 day left" : `${d} days left`; };
const inquiry = (b: Bid) => b.brief?.nature === "inquiry";
const VERDICT = { go: ["Bid on this one", "Worth answering"], go_if: ["Bid, once these are settled", "Worth answering, once these are settled"], no_go: ["Don't bid", "Not worth answering"] };
const verdict = (b: Bid) => (b.call ? VERDICT[b.call.verdict][inquiry(b) ? 1 : 0] : "");
function doing(b: Bid, parts?: Part[]): string {
  const at = (s: string) => `${Math.min(parts!.length, parts!.filter(p => p.state !== s).length + 1)} of ${parts!.length}`;
  switch (b.stage) {
    case "fetch": return "Opening the files"; case "read": return "Reading every page"; case "settle": return "Working out what it asks for"; case "decide": return "Deciding whether to bid"; case "plan": return "Laying out the answer";
    case "write": return parts?.length ? `Writing section ${at("planned")}` : "Writing"; case "check": return parts?.length ? `Marking section ${at("written")}` : "Marking the draft"; case "fix": return parts?.length ? `Improving section ${at("checked")}` : "Improving the draft"; case "close": return "Scoring the whole draft";
    case "new": return "Not started"; case "stopped": return "Stopped"; case "failed": return "Needs a look"; case "held": return b.call?.late ? "Past its deadline" : verdict(b) || "Waiting"; case "ready": return "Draft ready";
  }
  return "";
}
const score = (b: Bid) => (b.review?.now != null && b.review.of ? `${Math.round(b.review.now)} of ${b.review.of}` : "");

function useSay() { const [m, set] = useState(""); const t = useRef(0); const say = useCallback((s: string) => { set(s); window.clearTimeout(t.current); t.current = window.setTimeout(() => set(""), 6000); }, []); return [m, say] as const; }

export default function Room({ email, standing, onLeave }: { email: string; standing: "in" | "prove"; onLeave: () => void }) {
  const [inside, setInside] = useState(standing === "in"), [at, setAt] = useState<At>(readAt), [msg, say] = useSay();
  const go = useCallback((a: At, replace = false) => { history[replace ? "replaceState" : "pushState"](null, "", hrefAt(a)); setAt(a); if (!replace) window.scrollTo(0, 0); }, []);
  useEffect(() => { const on = () => setAt(readAt()); addEventListener("popstate", on); const was = document.title; document.title = "Proposals, Placetta"; return () => { removeEventListener("popstate", on); document.title = was; }; }, []);
  const link = (a: At, label: string, on: boolean) => <a href={hrefAt(a)} aria-current={on ? "page" : undefined} onClick={e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(a); }}>{label}</a>;
  return (
    <div className="rfp" translate="no">
      <header className="rfp-top">
        <button type="button" className="rfp-logo" onClick={onLeave} aria-label="Placetta, back to your workspace"><Logo lang="en" height={18} /></button>
        {inside && <nav aria-label="Proposals">{link({ page: "list" }, "Requests", at.page !== "facts")}{link({ page: "facts" }, "What we can say", at.page === "facts")}</nav>}
        <span className="rfp-me">{email}</span>
      </header>
      <main>
        {!inside ? <Prove email={email} onIn={() => setInside(true)} onLeave={onLeave} /> : at.page === "facts" ? <Facts say={say} /> : at.page === "bid" ? <BidPage key={at.id} id={at.id} tab={at.tab} go={go} say={say} /> : <List go={go} />}
      </main>
      <div className="rfp-say" role="status">{msg && <p>{msg}</p>}</div>
    </div>
  );
}

/** Somebody with a placetta.com address on their account, who hasn't shown that they get its mail. */
function Prove({ email, onIn, onLeave }: { email: string; onIn: () => void; onLeave: () => void }) {
  const [sent, setSent] = useState(false), [code, setCode] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const send = async () => { setBusy(true); setErr(""); try { await act("code"); setSent(true); } catch (e) { setErr((e as Error).message); } setBusy(false); };
  const enter = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setErr(""); try { await act("enter", { code }); onIn(); } catch (x) { setErr((x as Error).message); } setBusy(false); };
  return (
    <section className="rfp-prove">
      <h1>Show that this address is yours</h1>
      <p>This page is for the Placetta team. We'll email a code to {email}, and it opens once you type it here.</p>
      {sent ? <form onSubmit={enter}><label htmlFor="rfp-code">The six digits we emailed</label><input id="rfp-code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code} onChange={e => setCode(e.target.value)} autoFocus /><div className="rfp-act"><button className="sbtn ink" disabled={busy || code.replace(/\D/g, "").length < 6}>Open the page</button><button type="button" className="sbtn quiet" disabled={busy} onClick={() => void send()}>Send another</button></div></form>
        : <div className="rfp-act"><button type="button" className="sbtn ink" disabled={busy} onClick={() => void send()}>Email me a code</button><button type="button" className="sbtn quiet" onClick={onLeave}>Back to Placetta</button></div>}
      {err && <p className="rfp-err" role="alert">{err}</p>}
    </section>
  );
}

/* ------------------------------ the requests ------------------------------ */

function List({ go }: { go: (a: At) => void }) {
  const [rows, setRows] = useState<Bid[] | null>(null), [err, setErr] = useState(""), [adding, setAdding] = useState(false);
  const load = useCallback(() => loadBids().then(r => { setRows(r); setErr(""); }, e => setErr((e as Error).message)), []);
  const moving = rows?.some(r => MOVING.has(r.stage));
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!moving) return; const t = setInterval(() => void load(), 5000); return () => clearInterval(t); }, [moving, load]);
  if (adding || rows?.length === 0) return <Add go={go} onBack={rows?.length ? () => setAdding(false) : undefined} />;
  return (
    <>
      <div className="rfp-h"><h1>Requests</h1><button type="button" className="sbtn ink" onClick={() => setAdding(true)}>New request</button></div>
      {err && <p className="rfp-err" role="alert">{err}</p>}
      {!rows ? !err && <p className="rfp-dim">Loading…</p> : (
        <ul className="rfp-rows">{rows.map(b => (
          <li key={b.id}><button type="button" onClick={() => go({ page: "bid", id: b.id, tab: b.stage === "ready" ? "draft" : "decision" })}>
            <span className="rfp-t"><b>{b.title}</b><small>{b.buyer ?? `Added ${day(b.made_at)}`}</small></span>
            <span className={"rfp-due" + ((daysTo(b.due_at) ?? 99) < 7 ? " soon" : "")}>{left(b.due_at)}</span>
            <span className="rfp-st">{doing(b)}</span>
            <span className="rfp-n">{score(b)}</span>
          </button></li>))}
        </ul>)}
    </>
  );
}

function Add({ go, onBack }: { go: (a: At) => void; onBack?: () => void }) {
  const [files, setFiles] = useState<Read[]>([]), [url, setUrl] = useState(""), [late, setLate] = useState(false), [note, setNote] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [over, setOver] = useState(false), pick = useRef<HTMLInputElement>(null);
  const take = async (list: FileList | null) => {
    if (!list?.length || busy) return;
    setBusy(true); setErr("");
    for (const f of [...list]) { setNote(`Opening ${f.name}`); try { const r = await read(f, (n, of) => setNote(`${f.name}: page ${n} of ${of}`)); setFiles(x => [...x.filter(y => y.name !== r.name), r]); } catch (e) { setErr((e as Error).message); } }
    setNote(""); setBusy(false); if (pick.current) pick.current.value = "";
  };
  const start = async () => {
    setBusy(true); setErr("");
    try {
      const { bid } = await act<{ bid: string }>("create", { title: files[0]?.name.replace(/\.\w+$/, "") ?? "", ...(files.length ? {} : { url: url.trim() }), test: late });
      let unread = 0;
      for (const f of files) { setNote(`Sending ${f.name}`); const { doc } = await act<{ doc: number }>("add", { bid, name: f.name, pages: f.pages }); if (f.blank.length) unread += await see(bid, doc, f, (n, of) => setNote(`${f.name}: reading scanned page ${n} of ${of}`)); else f.close?.(); }
      await act("start", { bid });
      if (unread) sessionStorage.setItem("rfp-unread-" + bid, String(unread));
      go({ page: "bid", id: bid, tab: "decision" });
    } catch (e) { setErr((e as Error).message); setNote(""); setBusy(false); }
  };
  return (
    <>
      <div className="rfp-h"><h1>New request</h1>{onBack && <button type="button" className="sbtn quiet" onClick={onBack} disabled={busy}>Cancel</button>}</div>
      <p className="rfp-lead">Add the request and everything that came with it: attachments, price sheets, answers to questions. You'll get whether to bid, a checklist of what it asks for, and a first draft.</p>
      <label className={"rfp-drop" + (over ? " over" : "")} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files); }}>
        <input ref={pick} type="file" multiple accept={TAKES} disabled={busy} onChange={e => void take(e.target.files)} />
        <b>Drop files here, or choose them</b><small>PDF, Word or Excel</small>
      </label>
      {files.length > 0 && <ul className="rfp-files">{files.map(f => <li key={f.name}><span>{f.name}</span><small>{f.pages.length} {f.pages.length === 1 ? "page" : "pages"}{f.blank.length && f.jpeg ? `, ${f.blank.length} scanned` : ""}</small><button type="button" className="rfp-link" disabled={busy} onClick={() => { f.close?.(); setFiles(x => x.filter(y => y !== f)); }}>Remove</button></li>)}</ul>}
      {!files.length && <div className="rfp-f"><label htmlFor="rfp-url">Or paste a link to the document</label><input id="rfp-url" type="url" value={url} disabled={busy} onChange={e => setUrl(e.target.value)} placeholder="https://" /></div>}
      <label className="rfp-tick"><input type="checkbox" checked={late} disabled={busy} onChange={e => setLate(e.target.checked)} /><span>This is for practice. Draft it even if its deadline has passed.</span></label>
      <div className="rfp-act"><button type="button" className="sbtn ink" disabled={busy || (!files.length && !/^https:\/\/\S+\.\S+/.test(url.trim()))} onClick={() => void start()}>Start reading</button>{note && <span className="rfp-dim" role="status">{note}</span>}</div>
      {err && <p className="rfp-err" role="alert">{err}</p>}
    </>
  );
}

/* ------------------------------ one request ------------------------------ */

function BidPage({ id, tab, go, say }: { id: string; tab: "decision" | "checklist" | "draft"; go: (a: At, replace?: boolean) => void; say: (s: string) => void }) {
  const [w, setW] = useState<Whole | null | undefined>(undefined), [facts, setFacts] = useState<Fact[]>([]), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [gone, setGone] = useState(false), [page, setPage] = useState<Item | null>(null);
  const load = useCallback(() => whole(id).then(x => { setW(x); setErr(""); }, e => setErr((e as Error).message)), [id]);
  const moving = !!w && MOVING.has(w.bid.stage), unread = Number(sessionStorage.getItem("rfp-unread-" + id) ?? 0);
  useEffect(() => { void load(); void loadFacts().then(setFacts, () => undefined); }, [load]);
  useEffect(() => { if (!moving) return; let n = 0; const t = setInterval(() => { void load(); if (++n % 12 === 0) void act("nudge", { bid: id }).catch(() => undefined); }, 3500); return () => clearInterval(t); }, [moving, load, id]);
  const run = useCallback(async (action: string, body: Record<string, unknown> = {}) => { setBusy(true); try { await act(action, { bid: id, ...body }); await load(); if (action === "fill") void loadFacts().then(setFacts, () => undefined); return true; } catch (e) { say((e as Error).message); return false; } finally { setBusy(false); } }, [id, load, say]);
  if (w === undefined) return err ? <p className="rfp-err" role="alert">{err}</p> : <p className="rfp-dim">Loading…</p>;
  if (!w) return <><p>That request isn't here any more.</p><div className="rfp-act"><button type="button" className="sbtn quiet" onClick={() => go({ page: "list" })}>All requests</button></div></>;
  const { bid, parts, items } = w, brief = bid.brief, has = { decision: true, checklist: items.some(x => x.n), draft: parts.some(p => p.body) };
  return (
    <>
      <button type="button" className="rfp-back" onClick={() => go({ page: "list" })}>All requests</button>
      <div className="rfp-h">
        <div><h1>{bid.title}</h1><p className="rfp-sub">{[bid.buyer, brief?.number].filter(Boolean).join(", ")}</p></div>
        {bid.due_at && <p className={"rfp-when" + ((daysTo(bid.due_at) ?? 99) < 7 ? " soon" : "")}><b>{left(bid.due_at)}</b><span>{day(bid.due_at, true)}</span></p>}
      </div>
      {moving && <div className="rfp-now" role="status"><span className="rfp-spin" aria-hidden="true" /><p><b>{doing(bid, parts)}</b><span>You can close this page. It carries on without you.</span></p><button type="button" className="sbtn quiet" disabled={busy || bid.note === "stopping"} onClick={() => void run("stop")}>{bid.note === "stopping" ? "Stopping" : "Stop"}</button></div>}
      {!moving && bid.note && bid.stage !== "held" && <div className="rfp-now"><p><b>{doing(bid)}</b><span>{bid.note}</span></p>{bid.resume && <button type="button" className="sbtn ink" disabled={busy} onClick={() => void run("go")}>Try again</button>}</div>}
      {bid.stage === "stopped" && <div className="rfp-now"><p><b>Stopped</b><span>Everything so far is kept.</span></p><button type="button" className="sbtn ink" disabled={busy} onClick={() => void run("go")}>Go on</button></div>}
      {unread > 0 && <p className="rfp-warn">{unread} scanned {unread === 1 ? "page" : "pages"} couldn't be read. Look at {unread === 1 ? "it" : "them"} yourself, or add a clearer copy as a new request.</p>}
      <div className="rfp-tabs" role="tablist" aria-label="This request">{TABS.map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} disabled={!has[t]} onClick={() => go({ page: "bid", id, tab: t }, true)}>{{ decision: "Decision", checklist: "Checklist", draft: "Draft" }[t]}</button>)}</div>
      {tab === "decision" || !has[tab] ? <Decision w={w} busy={busy || moving} run={run} show={setPage} onDelete={() => setGone(true)} /> : tab === "checklist" ? <Checklist w={w} show={setPage} /> : <Draft w={w} facts={facts} busy={busy || moving} run={run} say={say} />}
      {page && <Page w={w} item={page} onClose={() => setPage(null)} />}
      {gone && <Modal label="Delete this request" onClose={() => setGone(false)}><div className="rfp-modal"><h2>Delete this request?</h2><p>The files, the checklist and the draft go with it, for good. What you confirmed under “What we can say” stays.</p><div className="rfp-act"><button type="button" className="sbtn ink" disabled={busy} onClick={() => void run("remove").then(ok => { if (ok) go({ page: "list" }); })}>Delete it</button><button type="button" className="sbtn quiet" onClick={() => setGone(false)}>Keep it</button></div></div></Modal>}
    </>
  );
}
/** "A p. 3, A p. 4" as a person says it. */
const pages = (w: string) => { const n = [...w.matchAll(/p\. ?(\d+)/g)].map(m => m[1]), a = [...new Set([...w.matchAll(/\b([A-Z]) p\./g)].map(m => m[1]))]; return !n.length || a.length > 1 ? w : `${n.length === 1 ? "Page" : "Pages"} ${n.length === 1 ? n[0] : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`}`; };
type Run = (action: string, body?: Record<string, unknown>) => Promise<boolean>;
const ref = (x: Item, w: Whole) => (w.docs.length > 1 ? `${x.letter}, page ${x.page}` : `Page ${x.page}`);

function Decision({ w, busy, run, show, onDelete }: { w: Whole; busy: boolean; run: Run; show: (x: Item) => void; onDelete: () => void }) {
  const { bid, items, docs } = w, c = bid.call, b = bid.brief, byN = new Map(items.filter(x => x.n).map(x => [x.n!, x])), open = items.filter(x => x.n && x.kind === "eligibility" && x.met === "unknown"), pct = !!c?.by.length && !!b?.criteria?.length && b.criteria.every(x => x.points == null), total = c?.by.reduce((n, x) => n + x.of, 0) ?? 0;
  const glance: [string, ReactNode][] = b?.title ? ([["Buying", b.buying], ["Due", b.due_words], ["Questions by", b.questions_due ? day(b.questions_due, true) : ""], ["Hand it in", b.submit_how], ["Length", b.limit_words || (b.page_limit ? `${b.page_limit} pages` : "")], ["Format", b.format?.join(". ")], ["Contract", b.term], ["Budget", b.budget]] as [string, string | undefined][]).filter(([, v]) => v).map(([k, v]) => [k, v]) : [];
  const line = (x: Item, why: string) => <li key={x.id}><button type="button" onClick={() => show(x)}><b>{x.say}</b><span>{why}</span><small>{ref(x, w)}</small></button></li>;
  return (
    <div className="rfp-dec">
      {c && <section className="rfp-call"><h2>{verdict(bid)}</h2><p>{c.why}</p>
        {c.late && <p className="rfp-warn">Its deadline has passed.</p>}
        <div className="rfp-act">{bid.stage === "held" && bid.resume && <button type="button" className="sbtn ink" disabled={busy} onClick={() => void run("go")}>Draft it anyway</button>}{["held", "ready", "stopped"].includes(bid.stage) && <button type="button" className="sbtn quiet" disabled={busy} onClick={() => void run("judge")}>Judge it again</button>}</div></section>}
      {!!c?.stops.length && <section><h3>What rules us out</h3><ul className="rfp-lines">{c.stops.map(s => { const x = byN.get(s.item); return x && line(x, s.why); })}</ul></section>}
      {!!open.length && c && <section><h3>To settle first</h3><ul className="rfp-lines">{open.map(x => line(x, x.met_why ?? ""))}</ul></section>}
      {!!c?.by.length && <section><h3>{pct ? "How we'd likely do today" : `Points we'd likely get today, of ${total}`}</h3>
        <table className="rfp-table"><thead><tr><th>Scored on</th><th className="n">{pct ? "Likely" : "Points"}</th><th>What would raise it</th></tr></thead><tbody>{c.by.map((x, i) => <tr key={i}><td>{x.name}</td><td className="n">{x.low === x.high ? x.low : `${x.low} to ${x.high}`}{pct ? "%" : <span> of {x.of}</span>}</td><td>{x.raise || x.why}</td></tr>)}</tbody></table></section>}
      {!!c?.partner && <section><h3>Who to team up with</h3><p>{c.partner}</p></section>}
      {!!c?.ask_buyer.length && <section><h3>Worth asking the buyer</h3><ul className="rfp-plain">{c.ask_buyer.map((q, i) => <li key={i}>{q.q}</li>)}</ul></section>}
      {!!b?.clashes?.length && <section><h3>Where the request disagrees with itself</h3><ul className="rfp-plain">{b.clashes.map((x, i) => <li key={i}>{x.what} <small>{pages(x.where)}</small></li>)}</ul></section>}
      {glance.length > 0 && <section><h3>The request</h3><dl className="rfp-dl">{glance.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>}
      <section><h3>Files</h3><ul className="rfp-files">{docs.map(d => <li key={d.id}><span>{docs.length > 1 ? `${d.letter}: ` : ""}{d.name}</span><small>{d.page_count} {d.page_count === 1 ? "page" : "pages"}</small></li>)}</ul></section>
      {!busy && <button type="button" className="rfp-link" onClick={onDelete}>Delete this request</button>}
    </div>
  );
}

const KIND: Record<string, string> = { deliver: "The work", submit: "To hand in", format: "Format", form: "Form", eligibility: "Who may bid", date: "Date", score: "Scoring", contract: "Contract term", info: "Background" };
const DONE: Record<string, string> = { yes: "Answered", partly: "Partly", no: "Not yet", form: "Form to fill" };
function Checklist({ w, show }: { w: Whole; show: (x: Item) => void }) {
  const [only, setOnly] = useState("all"), [q, setQ] = useState(""), { items, parts, bid } = w, list = useMemo(() => items.filter(x => x.n).sort((a, b) => a.n! - b.n!), [items]), rest = items.filter(x => !x.n), drafted = parts.some(p => p.body);
  const sets: [string, string, Item[]][] = [["all", "Everything", list], ["must", "Musts", list.filter(x => x.must)], ...(drafted ? [["open", "Still open", list.filter(x => x.answered && x.answered !== "yes")] as [string, string, Item[]]] : []), ["rest", "Terms and background", rest]];
  const words = squash(q), rows = (sets.find(s => s[0] === only) ?? sets[0])[2].filter(x => !words || squash(x.say + x.quote).includes(words)), partOf = new Map(parts.flatMap(p => p.items.map(i => [i, p.n] as const)));
  const save = async () => { const { xlsx } = await import("../xlsx"); const r = await saveFile(`${bid.title.slice(0, 60)}, checklist.xlsx`, new Blob([xlsx([{ name: "Checklist", cols: [{ title: "No.", width: 6 }, { title: "What it asks for", width: 70 }, { title: "Kind", width: 16 }, { title: "Must", width: 8 }, { title: "Where", width: 12 }, { title: "The buyer's words", width: 70 }, { title: "Our section", width: 12 }, { title: "Answered", width: 14 }], rows: list.map(x => [x.n!, { v: x.say, kind: "wrap" as const }, KIND[x.kind], x.must ? "Yes" : "", `${x.letter} p. ${x.page}`, { v: x.quote, kind: "wrap" as const }, partOf.get(x.id) ?? "", x.answered ? DONE[x.answered] : ""]) }], { title: bid.title }) as BlobPart])); return r; };
  return (
    <>
      <div className="rfp-bar"><div className="rfp-pick" role="group" aria-label="Show">{sets.map(([k, l, s]) => <button key={k} type="button" aria-pressed={only === k} onClick={() => setOnly(k)}>{l} <span>{s.length}</span></button>)}</div><input type="search" aria-label="Find in the checklist" placeholder="Find" value={q} onChange={e => setQ(e.target.value)} /><button type="button" className="sbtn quiet" onClick={() => void save()}>Download</button></div>
      {rows.length ? <ul className={"rfp-check" + (drafted && only !== "rest" ? " drafted" : "")}>{rows.map(x => <li key={x.id}><button type="button" onClick={() => show(x)}><span className="n">{x.n ?? ""}</span><span className="s">{x.say}<small>{KIND[x.kind]}{x.must ? ", required" : ""}</small></span><span className="p">{ref(x, w)}</span>{drafted && only !== "rest" && <span className={"a " + (x.answered ?? "")}>{x.answered ? DONE[x.answered] : ""}</span>}</button></li>)}</ul> : <p className="rfp-dim">Nothing matches.</p>}
    </>
  );
}
/** The page a line comes from, with the buyer's words marked on it. */
function Page({ w, item, onClose }: { w: Whole; item: Item; onClose: () => void }) {
  const [t, setT] = useState<string | null>(null), hit = useRef<HTMLElement>(null), doc = w.docs.find(d => d.letter === item.letter);
  useEffect(() => { if (doc) void pageText(doc.id, item.page).then(setT, () => setT("")); }, [doc, item]);
  useEffect(() => { hit.current?.scrollIntoView({ block: "center" }); }, [t]);
  const cut = useMemo(() => { if (!t) return null; const q = squash(item.quote); let k = "", a = -1; const at: number[] = []; [...t].reduce((i, ch) => { const s = squash(ch); for (const c of s) { k += c; at.push(i); } return i + ch.length; }, 0); a = k.indexOf(q); if (a < 0) a = k.indexOf(q.slice(0, 40)); if (a < 0) return null; const e = Math.min(a + q.length, at.length) - 1; return [at[a], at[e] + 1]; }, [t, item]);
  return (
    <Modal label={`Page ${item.page}`} onClose={onClose} wide><div className="rfp-modal rfp-page">
      <h2>{item.say}</h2><p className="rfp-dim">{doc?.name}, page {item.page}</p>
      {item.met_why && <p>{item.met_why}</p>}{item.answered_why && <p>{item.answered_why}</p>}
      <div className="rfp-paper" tabIndex={0}>{t === null ? "Loading…" : cut ? <>{t.slice(0, cut[0])}<mark ref={hit}>{t.slice(cut[0], cut[1])}</mark>{t.slice(cut[1])}</> : t || `“${item.quote}”`}</div>
      <div className="rfp-act"><button type="button" className="sbtn quiet" onClick={onClose}>Close</button></div>
    </div></Modal>
  );
}

/* ------------------------------ the draft ------------------------------ */

type Filling = { part: number; need: string } | null;
function Draft({ w, facts, busy, run, say }: { w: Whole; facts: Fact[]; busy: boolean; run: Run; say: (s: string) => void }) {
  const { bid, parts, items } = w, r = bid.review, [fill, setFill] = useState<Filling>(null), [edit, setEdit] = useState<number | null>(null), [ask, setAsk] = useState<number | null>(null), [marks, setMarks] = useState(false), byF = useMemo(() => new Map(facts.map(f => [f.id, f])), [facts]);
  const own = !bid.brief?.criteria?.some(c => c.points != null), settled = !MOVING.has(bid.stage), waiting = settled && bid.stage === "ready" ? parts.filter(p => p.state === "checked" || p.state === "written") : [], gaps = parts.reduce((n, p) => n + needs(p.body ?? "").length, 0);
  const word = async () => {
    const { proposalDocx } = await import("./word"), partOf = new Map(parts.flatMap(p => p.items.map(i => [i, p] as const)));
    await saveFile(`${bid.title.slice(0, 60)}, proposal.docx`, new Blob([proposalDocx({ title: bid.title, buyer: bid.buyer ?? "", number: bid.brief?.number ?? "", parts: parts.map(p => ({ heading: p.heading, body: p.body ?? "" })), checklist: items.filter(x => x.n && partOf.has(x.id)).sort((a, b) => a.n! - b.n!).map(x => ({ n: x.n!, say: x.say, where: `${x.letter} p. ${x.page}`, part: `${partOf.get(x.id)!.n}. ${partOf.get(x.id)!.heading}`, answered: x.answered ?? "" })) }) as BlobPart], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
    if (gaps) say(`Saved, with ${gaps} ${gaps === 1 ? "gap" : "gaps"} marked in yellow. Fill them before it goes anywhere.`);
  };
  return (
    <div className="rfp-draft">
      <section className="rfp-score">
        <div>{r?.now != null ? <><h2>{Math.round(r.now)} of {r.of} today, {Math.round(r.filled!)} with the gaps filled</h2><p>{own ? "This buyer publishes no points. The marks are ours, and strict. " : "Marked as a strict buyer would mark it. "}{gaps ? `${gaps} ${gaps === 1 ? "gap needs" : "gaps need"} an answer only you have.` : "No gaps are left."}{r.limit_words ? ` It takes about ${Math.ceil(r.words / PAGE_WORDS)} of the ${bid.brief?.page_limit} pages allowed.` : ""}</p></> : <><h2>{gaps ? `${gaps} ${gaps === 1 ? "gap" : "gaps"} to fill` : "The draft"}</h2><p>{r ? "This buyer publishes no points, so the marks below are ours." : "Sections show up here as they're written."}</p></>}</div>
        <button type="button" className="sbtn ink" disabled={!settled} onClick={() => void word()}>Download for Word</button>
      </section>
      {waiting.length > 0 && <div className="rfp-now"><p><b>{waiting.length} {waiting.length === 1 ? "section has" : "sections have"} changes</b><span>Update the draft to work them in and score it again.</span></p><button type="button" className="sbtn ink" disabled={busy} onClick={() => void run(waiting.some(p => p.state === "written") ? "mark" : "apply")}>Update the draft</button></div>}
      {!!r?.by.length && <table className="rfp-table"><thead><tr><th>Scored on</th><th className="n">Today</th><th className="n">Gaps filled</th><th>What would earn the most</th></tr></thead><tbody>{r.by.map((x, i) => <tr key={i}><td>{x.name}</td><td className="n">{x.now}{x.of != null ? <span> of {x.of}</span> : "%"}</td><td className="n">{x.filled}{x.of == null && "%"}</td><td>{x.raise}</td></tr>)}</tbody></table>}
      {!!r?.clashes.length && <section><div className="rfp-two"><h3>Sections that disagree</h3><button type="button" className="sbtn quiet" disabled={busy || !settled} onClick={() => void run("agree")}>Make them agree</button></div><ul className="rfp-plain">{r.clashes.map((c, i) => <li key={i}>{c}</li>)}</ul></section>}
      <div className="rfp-doc">
        <nav aria-label="Sections">{parts.map(p => <a key={p.id} href={`#s${p.n}`} onClick={e => { e.preventDefault(); document.getElementById(`s${p.n}`)?.scrollIntoView({ block: "start", behavior: "smooth" }); }}><span>{p.heading}</span><small>{(n => n ? `${n} ${n === 1 ? "gap" : "gaps"}` : "")(needs(p.body ?? "").length)}</small></a>)}<label className="rfp-tick"><input type="checkbox" checked={marks} onChange={e => setMarks(e.target.checked)} /><span>Show where each claim comes from</span></label></nav>
        <div>{parts.map(p => (
          <article key={p.id} id={`s${p.n}`}>
            <header><h2>{p.n}. {p.heading.replace(/^\d+(\.\d+)*[.)]?\s+/, "")}</h2>{p.body && settled && edit !== p.id && <span><button type="button" className="rfp-link" disabled={busy} onClick={() => { setAsk(null); setEdit(p.id); }}>Edit</button><button type="button" className="rfp-link" disabled={busy} onClick={() => { setEdit(null); setAsk(ask === p.id ? null : p.id); }}>Rewrite</button></span>}</header>
            {ask === p.id && <Ask label="What should change?" go="Rewrite it" busy={busy} onNo={() => setAsk(null)} onGo={async t => { if (await run("again", { part: p.id, note: t })) setAsk(null); }} />}
            {edit === p.id ? <Edit body={p.body ?? ""} busy={busy} onNo={() => setEdit(null)} onGo={async t => { if (await run("save", { part: p.id, body: t })) setEdit(null); }} />
              : p.body ? <Text body={p.body} facts={byF} marks={marks} open={fill?.part === p.id ? fill.need : null} can={settled && !busy} onNeed={n => setFill(f => (f?.need === n && f.part === p.id ? null : { part: p.id, need: n }))}
                form={<Ask label="Your answer. Typing it confirms that it's true, and other proposals can use it." go="Use this" busy={busy} onNo={() => setFill(null)} onGo={async t => { if (await run("fill", { part: p.id, need: fill!.need, say: t, kind: p.plan.kind === "people" ? "person" : "company" })) { setFill(null); say("Kept. Update the draft when you've answered the others."); } }} />} />
              : <p className="rfp-dim">Not written yet.</p>}
            {!!p.review?.promises.length && settled && <details><summary>What this section commits us to</summary><ul className="rfp-plain">{p.review.promises.map((x, i) => <li key={i}>{clean(x)}</li>)}</ul></details>}
          </article>))}
        </div>
      </div>
    </div>
  );
}
function Ask({ label, go, busy, onGo, onNo }: { label: string; go: string; busy: boolean; onGo: (t: string) => Promise<void>; onNo: () => void }) {
  const [t, setT] = useState("");
  return <form className="rfp-ask" onSubmit={e => { e.preventDefault(); void onGo(t.trim()); }}><label>{label}<textarea autoFocus rows={2} value={t} maxLength={1500} onChange={e => setT(e.target.value)} /></label><div className="rfp-act"><button className="sbtn ink" disabled={busy || t.trim().length < 3}>{go}</button><button type="button" className="sbtn quiet" onClick={onNo}>Cancel</button></div></form>;
}
function Edit({ body, busy, onGo, onNo }: { body: string; busy: boolean; onGo: (t: string) => Promise<void>; onNo: () => void }) {
  const [t, setT] = useState(body);
  return <form className="rfp-ask" onSubmit={e => { e.preventDefault(); void onGo(t); }}><label><span className="rfp-hide">The section's text</span><textarea autoFocus className="long" rows={Math.min(30, Math.max(10, t.split("\n").length + Math.round(t.length / 110)))} value={t} onChange={e => setT(e.target.value)} /></label><div className="rfp-act"><button className="sbtn ink" disabled={busy || !t.trim() || t === body}>Save</button><button type="button" className="sbtn quiet" onClick={onNo}>Cancel</button></div></form>;
}
/** A section as the buyer will read it, each gap a place to press, and where a claim comes from when asked. */
function Text({ body, facts, marks, open, can, onNeed, form }: { body: string; facts: Map<number, Fact>; marks: boolean; open: string | null; can: boolean; onNeed: (n: string) => void; form: ReactNode }) {
  let key = 0;
  const inline = (s: string): ReactNode[] => s.split(/(\[\[NEED:[\s\S]*?\]\]|\s*\[F\d+(?:\s*,\s*F?\d+)*\]|\*\*[^*]+\*\*)/).filter(Boolean).map(x => {
    const need = needs(x)[0]; if (need) return <span key={key++} role="button" tabIndex={can ? 0 : -1} className="rfp-gap" aria-expanded={open === need} aria-disabled={!can} onClick={() => can && onNeed(need)} onKeyDown={e => { if (can && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onNeed(need); } }}>{need}</span>;
    if (/^\s*\[F/.test(x)) return marks ? <span key={key++} className="rfp-src"> {factsIn(x).map(i => facts.get(i)?.source || "on file").join("; ")}</span> : null;
    return /^\*\*/.test(x) ? <b key={key++}>{x.slice(2, -2)}</b> : x;
  });
  const out: ReactNode[] = [], lines = (marks ? body : body.replace(FACT, "")).split("\n"), cells = (l: string) => { const held: string[] = [], t = l.trim().replace(NEED, m => `\u0001${held.push(m) - 1}\u0002`); return t.replace(/^\||\|$/g, "").split("|").map(c => c.trim().replace(/\u0001(\d+)\u0002/g, (_, i) => held[Number(i)])); };
  const add = (n: ReactNode, src: string) => { out.push(<div key={key++} className="b">{n}</div>); if (open && needs(src).includes(open)) out.push(<div key="form">{form}</div>); };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim(); if (!l) continue;
    if (/^#{1,6}\s/.test(l)) { add(<h3>{inline(l.replace(/^#+\s+/, "").replace(/\*\*/g, ""))}</h3>, l); continue; }
    const run = (re: RegExp) => { const got: string[] = []; for (; i < lines.length && re.test(lines[i]); i++) got.push(lines[i]); i--; return got; };
    if (/^\|/.test(l)) { const got = run(/^\s*\|/), rows = got.filter(x => !/^\s*\|[\s:|-]+\|?\s*$/.test(x)).map(cells); add(<div className="rfp-wide" tabIndex={0}><table className="rfp-table"><thead><tr>{rows[0].map((c, k) => <th key={k}>{inline(c)}</th>)}</tr></thead><tbody>{rows.slice(1).map((r, k) => <tr key={k}>{rows[0].map((_, j) => <td key={j} data-label={clean(rows[0][j].replace(NEED, "")).replace(/\*\*/g, "")}>{inline(r[j] ?? "")}</td>)}</tr>)}</tbody></table></div>, got.join("\n")); continue; }
    if (/^[-*•]\s/.test(l)) { const got = run(/^\s*[-*•]\s/); add(<ul>{got.map((x, k) => <li key={k}>{inline(x.replace(/^\s*[-*•]\s+/, ""))}</li>)}</ul>, got.join("\n")); continue; }
    if (/^\d+[.)]\s/.test(l)) { const got = run(/^\s*\d+[.)]\s/); add(<ol>{got.map((x, k) => <li key={k}>{inline(x.replace(/^\s*\d+[.)]\s+/, ""))}</li>)}</ol>, got.join("\n")); continue; }
    add(<p>{inline(l)}</p>, l);
  }
  return <div className="rfp-text">{out}</div>;
}

/* ------------------------------ what we can say ------------------------------ */

const FKIND: Record<string, string> = { company: "The company", service: "What it does", result: "Results", client: "Clients", person: "People", certificate: "Certificates and insurance", security: "Data protection", price: "Prices", policy: "How it works" };
function Facts({ say }: { say: (s: string) => void }) {
  const [rows, setRows] = useState<Fact[] | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [edit, setEdit] = useState<Partial<Fact> | null>(null), [found, setFound] = useState<{ kind: string; say: string; where: string }[]>([]), [from, setFrom] = useState(""), pick = useRef<HTMLInputElement>(null);
  const load = useCallback(() => loadFacts().then(r => { setRows(r); setErr(""); }, e => setErr((e as Error).message)), []);
  useEffect(() => { void load(); }, [load]);
  const put = async (b: Record<string, unknown>) => { setBusy(true); try { await act("fact", b); await load(); return true; } catch (e) { say((e as Error).message); return false; } finally { setBusy(false); } };
  const take = async (f?: File) => { if (!f) return; setBusy(true); try { const r = await read(f, () => undefined); r.close?.(); const { facts } = await act<{ facts: { kind: string; say: string; where: string }[] }>("read_facts", { name: f.name, text: r.pages.join("\n\n") }); setFrom(f.name); setFound(facts); if (!facts.length) say("Nothing in that file states a fact about Placetta."); } catch (e) { say((e as Error).message); } setBusy(false); if (pick.current) pick.current.value = ""; };
  const open = rows?.filter(f => f.state === "proposed") ?? [], sure = rows?.filter(f => f.state === "confirmed") ?? [], [today] = useState(() => new Date().toISOString().slice(0, 10));
  const missing = ([["client", "clients who'd vouch for us"], ["person", "who works here"], ["certificate", "insurance and registrations"], ["result", "results we can prove"]] as const).filter(([k]) => rows && !sure.some(f => f.kind === k)).map(([, l]) => l);
  return (
    <>
      <div className="rfp-h"><h1>What we can say</h1><div className="rfp-act"><input ref={pick} type="file" accept={TAKES} hidden onChange={e => void take(e.target.files?.[0])} /><button type="button" className="sbtn quiet" disabled={busy} onClick={() => pick.current?.click()}>Read a document</button><button type="button" className="sbtn ink" disabled={busy} onClick={() => setEdit({ kind: "client", say: "", source: "" })}>Add a fact</button></div></div>
      <p className="rfp-lead">A draft says only what is confirmed here. Anything else becomes a gap for you to fill.{missing.length > 0 && <> Nothing is on file yet about {missing.length > 1 ? `${missing.slice(0, -1).join(", ")} or ${missing.at(-1)}` : missing[0]}, and buyers score that.</>}</p>
      {err && <p className="rfp-err" role="alert">{err}</p>}
      {busy && !found.length && !edit && <p className="rfp-dim" role="status">Working…</p>}
      {found.length > 0 && <section className="rfp-facts"><h3>Found in {from}</h3><ul>{found.map(f => <li key={f.say}><p>{f.say}<small>“{f.where}”</small></p><span><button type="button" className="sbtn quiet" disabled={busy} onClick={() => void put({ kind: f.kind, say: f.say, source: `${from}: “${f.where}”`.slice(0, 600), state: "confirmed" }).then(ok => { if (ok) setFound(x => x.filter(y => y !== f)); })}>It's true</button><button type="button" className="rfp-link" onClick={() => setFound(x => x.filter(y => y !== f))}>Skip</button></span></li>)}</ul></section>}
      {open.length > 0 && <section className="rfp-facts"><h3>Waiting for you</h3><ul>{open.map(f => <li key={f.id}><p>{f.say}<small>{f.source}</small></p><span><button type="button" className="sbtn quiet" disabled={busy} onClick={() => void put({ id: f.id, state: "confirmed" })}>It's true</button><button type="button" className="rfp-link" disabled={busy} onClick={() => void put({ id: f.id, state: "retired" })}>Remove</button></span></li>)}</ul></section>}
      {!rows ? !err && <p className="rfp-dim">Loading…</p> : Object.entries(FKIND).map(([k, l]) => { const mine = sure.filter(f => f.kind === k); return mine.length > 0 && <section key={k} className="rfp-facts"><h3>{l}</h3><ul>{mine.map(f => <li key={f.id}><p>{f.say}<small>{f.source}{f.good_until ? (f.good_until < today ? `, ran out ${day(f.good_until + "T12:00")}` : `, good until ${day(f.good_until + "T12:00")}`) : ""}</small></p><span><button type="button" className="rfp-link" disabled={busy} onClick={() => setEdit(f)}>Change</button></span></li>)}</ul></section>; })}
      {edit && <FactForm f={edit} busy={busy} onNo={() => setEdit(null)} onGo={async b => { if (await put(b)) setEdit(null); }} />}
    </>
  );
}
function FactForm({ f, busy, onGo, onNo }: { f: Partial<Fact>; busy: boolean; onGo: (b: Record<string, unknown>) => Promise<void>; onNo: () => void }) {
  const [kind, setKind] = useState(f.kind ?? "company"), [text, setText] = useState(f.say ?? ""), [source, setSource] = useState(f.source ?? ""), [until, setUntil] = useState(f.good_until ?? "");
  return (
    <Modal label={f.id ? "Change a fact" : "Add a fact"} onClose={onNo}><form className="rfp-modal" onSubmit={e => { e.preventDefault(); void onGo({ ...(f.id ? { id: f.id } : {}), kind, say: text, source, good_until: until || null, state: "confirmed" }); }}>
      <h2>{f.id ? "Change a fact" : "Add a fact"}</h2>
      <div className="rfp-f"><label htmlFor="ff-k">About</label><select id="ff-k" value={kind} onChange={e => setKind(e.target.value)}>{Object.entries(FKIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      <div className="rfp-f"><label htmlFor="ff-s">One sentence that is true as it stands</label><textarea id="ff-s" rows={3} value={text} maxLength={2000} onChange={e => setText(e.target.value)} autoFocus /></div>
      <div className="rfp-f"><label htmlFor="ff-w">Where it can be checked</label><input id="ff-w" value={source} maxLength={600} onChange={e => setSource(e.target.value)} placeholder="A contract or a web page" /></div>
      <div className="rfp-f"><label htmlFor="ff-u">Good until, if it runs out</label><input id="ff-u" type="date" value={until} onChange={e => setUntil(e.target.value)} /></div>
      <div className="rfp-act"><button className="sbtn ink" disabled={busy || text.trim().length < 3}>It's true, keep it</button><button type="button" className="sbtn quiet" onClick={onNo}>Cancel</button>{!!f.id && <button type="button" className="rfp-link end" disabled={busy} onClick={() => void onGo({ id: f.id, state: "retired" })}>Remove it</button>}</div>
    </form></Modal>
  );
}
