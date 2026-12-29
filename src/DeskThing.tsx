import { useMemo, useRef, useState, type ReactNode } from "react";
import { B, type Bi } from "./bi";
import type { Lang } from "./i18n";
import type { Application, Approval, CheckItem, Doc } from "./model";
import { isBlank } from "./core";
import { BY_HAND } from "./guard";
import { money } from "./time";
import type { Job } from "./jobs";
import { atBlanks } from "./letters";
import { Ob } from "./Ob";
import { I } from "./ui";
import "./sheet.css";
import "./desk.css";

/* What's on the desk when it isn't one of the agency's own pages (src/SheetView.tsx draws those): the thing itself, never
   a card about it. A text as it will arrive, an email on its page, the answers that go into an agency's website, the
   papers a filing still needs, the agency's bill, a job's steps. Each is drawn from the same record its approval acts on,
   so what's looked at is what goes out. */

export type Thing = { cap: Bi; note?: Bi; node: ReactNode };

export const siteOf = (u: string | undefined): string => { try { return new URL(u ?? "").hostname.replace(/^www\./, ""); } catch { return ""; } };
const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ------------------------------ a message ------------------------------ */

const said = (a: Approval, id: string) => a.data?.find(f => f.id === id)?.value.trim() ?? "";
/** Everyone it goes to, by the names on it. */
export const people = (to: string): string[] => to.split(/\s*[,;，；、]\s*/).filter(Boolean);
export const isMail = (a: Approval): boolean => !!said(a, "subject") || /@/.test(said(a, "to"));
/** The words with what's still blank in them lit, as the lines left to the pen are on a form. */
const inked = (t: string): ReactNode => atBlanks(t).map((x, i) => (i % 2 ? <mark key={i} className="dt-gap">{x}</mark> : x));
/** A text as it lands on their phone, or an email on its page: the words are the approval's own, so an edit beside it
 *  shows here as it's typed. */
export function Letter({ a, lang, files = [] }: { a: Approval; lang: Lang; files?: Doc[] }) {
  const zh = lang === "zh", to = people(said(a, "to")), /* a masked number is a mask, not a sender */ from = said(a, "from").replace(/[,，]?\s*[^,，]*[•*]{2,}[^,，]*$/, ""), subject = said(a, "subject"), msg = said(a, "msg") || (a.data ?? []).filter(f => !["to", "from", "subject"].includes(f.id)).map(f => f.value.trim()).filter(Boolean).join("\n\n");
  const clips = files.length > 0 && <ul className="dt-clips">{files.map(d => <li key={d.id}><I.clip /><span>{d.name}</span></li>)}</ul>;
  if (isMail(a)) return (
    <div className="dt-paper dt-mail">
      <p className="dt-to"><span>{zh ? "收件人" : "To"}</span><b>{to.join(", ") || "…"}</b></p>
      {subject && <h3>{inked(subject)}</h3>}
      <p className="dt-words">{inked(msg)}</p>
      {clips}
    </div>
  );
  return (
    <div className="dt-text">
      {/* one row of names: six on a computer, three on a phone, and how many more */}
      <ul className="dt-who">{to.slice(0, 6).map((x, i) => <li key={x} className={i > 2 ? "wide" : undefined}>{x}</li>)}{to.length > 3 && <li className="slim">+{to.length - 3}</li>}{to.length > 6 && <li className="wide">+{to.length - 6}</li>}</ul>
      {/* on their phone, as they'll read it: who it's from, then the words */}
      <div className="dt-phone">
        {from && <p className="dt-from"><Ob k="bubble" size={30} /><span><span className="sr">{zh ? "发件人：" : "From "}</span>{from}</span></p>}
        <p className="dt-bubble">{inked(msg)}</p>
        {clips}
      </div>
    </div>
  );
}

/* ------------------------------ answers for an agency's website ------------------------------ */

/** The page's title: the form's own, or the application's name where the form only has a number ("DOS-1336-f"). */
export const slipTitle = (a: Application): Bi => (a.form && /\S\s+\S/.test(a.form.en) ? a.form : a.name);
export type SlipRow = { id: string; label: string; value: string; hand?: boolean; est?: boolean };
/** "Organization Type: Organization Type (check one)", as some sites' lines come: the heading once. */
const once = (label: string) => label.replace(/^(.{3,60}?)\s*[:：]\s*(?=\1)/i, "");
export const slipRows = (a: Application, lang: Lang): SlipRow[] => a.fields.map(f => ({ id: f.id, label: once(f.label[lang]), value: isBlank(f.value) ? "" : f.value, hand: BY_HAND.test(f.value), est: !!f.confirm }));
/** An application an agency takes on its own site: its lines and what goes in each, in the order they're asked. */
export function Slip({ title, by, rows, lang, focus, onPick, className }: { title: string; by?: string; rows: SlipRow[]; lang: Lang; focus?: string | null; onPick?: (id: string) => void; className?: string }) {
  const zh = lang === "zh";
  // two short lines share a row; a short one with a long one under it gets the row to itself
  const wide = new Set<string>(), long = (r: SlipRow | undefined) => !!r && (r.value.length > 30 || r.label.length > 44);
  for (let i = 0, col = 0; i < rows.length; i++) { const r = rows[i]; if (long(r) || (col === 0 && (i === rows.length - 1 || long(rows[i + 1])))) { wide.add(r.id); col = 0; } else col = 1 - col; }
  return (
    <div className={"dt-paper dt-slip" + (className ? " " + className : "")}>
      {by && <p className="dt-by">{by}</p>}
      <h3>{title}</h3>
      <dl>{rows.map(r => (
        <div key={r.id} className={[wide.has(r.id) && "long", focus === r.id && "is-lit"].filter(Boolean).join(" ") || undefined} data-line={r.id} onClick={onPick ? () => onPick(r.id) : undefined}>
          <dt>{r.label}</dt>
          <dd className={r.hand ? "hand" : r.value ? undefined : "none"} lang={zh && !r.hand && r.value && !/[㐀-鿿]/.test(r.value) ? "en" : undefined}>{r.hand ? (zh ? "签字时手写" : "you, when you sign") : r.value || " "}{r.est && <em>{zh ? "估计" : "estimate"}</em>}</dd>
        </div>
      ))}</dl>
    </div>
  );
}

/* ------------------------------ the papers it needs ------------------------------ */

/** The documents a filing goes in with: the ones in, and the ones still wanted, each an empty sheet to drop a file on. */
export function Papers({ app, lang, item, onFiles, busy }: { app: Application; lang: Lang; item?: string; onFiles?: (item: string, files: File[]) => void; busy?: boolean }) {
  const zh = lang === "zh", pick = useRef<HTMLInputElement>(null), want = useRef(""), [over, setOver] = useState<string | null>(null);
  const list = app.checklist.filter(c => !c.dep), open = list.filter(c => c.state === "missing"), now = item ?? open[0]?.id;
  // the one asked for first, then the others wanted, then what's in: one row (the line over the desk says how many there are)
  const shown = [...open.filter(c => c.id === now), ...open.filter(c => c.id !== now), ...list.filter(c => c.state !== "missing")].slice(0, 5);
  const give = (id: string, files: File[]) => { if (files.length && onFiles) onFiles(id, files); };
  const drop = (id: string | undefined) => ({
    onDragOver: (e: React.DragEvent) => { if (!id) return; e.preventDefault(); e.stopPropagation(); setOver(id); },
    onDragLeave: () => setOver(null),
    onDrop: (e: React.DragEvent) => { if (!id) return; e.preventDefault(); e.stopPropagation(); setOver(null); give(id, [...e.dataTransfer.files]); },
  });
  const face = (c: CheckItem) => <>
    <span className="dt-doc" aria-hidden="true">{c.state === "missing" ? <I.plus /> : <><i /><i /><i /><i /><span className="dk-mark ok"><I.check /></span></>}</span>
    <span className="dt-name">{c.label[lang]}</span>
  </>;
  return (
    <div className="dt-papers" {...drop(now)}>
      <ul style={{ "--n": shown.length, "--p": Math.min(3, shown.length) } as React.CSSProperties}>{shown.map(c => (
        <li key={c.id} className={(c.state === "missing" ? "want" : "in") + (c.id === now ? " is-now" : "") + (over === c.id ? " is-over" : "")} {...(c.state === "missing" ? drop(c.id) : {})}>
          {c.state === "missing" && onFiles ? <button type="button" disabled={busy} onClick={() => { want.current = c.id; pick.current?.click(); }} aria-label={zh ? `上传${c.label.zh}` : `Add ${c.label.en}`}>{face(c)}</button> : <span className="dt-face">{face(c)}</span>}
        </li>
      ))}</ul>
      {open.length > 0 && onFiles && <p className="dt-drop"><span className="dt-mouse">{zh ? "把照片或文件拖到这里，或点击选择。" : "Drop a photo or a file here, or click to choose one."}</span><span className="dt-touch">{zh ? "点一下，拍照或选择文件。" : "Tap a sheet to add a photo or a file."}</span></p>}
      {onFiles && <input ref={pick} type="file" hidden multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx" onChange={e => { const f = [...(e.target.files ?? [])]; e.target.value = ""; give(want.current, f); }} />}
    </div>
  );
}

/* ------------------------------ a bill, a job, a rule ------------------------------ */

/** What an agency asks to be paid. The owner pays the agency; this is its bill, not ours. */
export function Bill({ a, app, lang }: { a: Approval; app?: Application; lang: Lang }) {
  const zh = lang === "zh", site = siteOf(a.url), who = a.agency ?? app?.agency;
  return (
    <div className="dt-paper dt-bill">
      {who && <p className="dt-by">{who[lang]}</p>}
      <h3>{(app?.name ?? a.title)[lang]}</h3>
      <p className="dt-sum">{a.fee ? money(a.fee, app?.currency) : zh ? "金额见机构页面" : "Set on the agency's page"}</p>
      <p className="dt-small">{site ? (zh ? `在 ${site} 直接付给机构。` : `Paid to the agency, on ${site}.`) : zh ? "直接付给机构。" : "Paid straight to the agency."}</p>
    </div>
  );
}
/** A job as she keeps it: what's done, and the step it stands at. */
export function Steps({ job, lang }: { job: Job; lang: Lang }) {
  const at = job.steps.findIndex(s => !s.done), from = Math.max(0, Math.min(at < 0 ? 0 : at - 3, job.steps.length - 7)), shown = job.steps.slice(from, from + 7);
  return (
    <div className="dt-paper dt-steps">
      <h3>{job.title[lang]}</h3>
      <ol>{shown.map((s, i) => <li key={i} className={s.done ? "done" : from + i === at ? "is-now" : undefined}><span className="dt-box" aria-hidden="true">{s.done && <svg viewBox="0 0 9 8"><path d="M1.1 4.4 3.5 6.9 8 1.4" /></svg>}</span><span>{s.title[lang]}</span></li>)}</ol>
    </div>
  );
}
/** A license with nothing to fill yet: the sentence that asks for it, from the agency's own page. */
export function Rule({ app, lang }: { app: Application; lang: Lang }) {
  const site = siteOf(app.source.url), q = app.source.quoteEn ?? app.source.quote;
  return (
    <div className="dt-paper dt-rule">
      <p className="dt-by">{app.agency[lang]}</p>
      <h3>{app.name[lang]}</h3>
      {q ? <blockquote>{q}</blockquote> : app.plain ? <p className="dt-words">{app.plain[lang]}</p> : null}
      {site && <a className="lnk" href={app.source.url} target="_blank" rel="noreferrer">{site}<I.ext /></a>}
    </div>
  );
}

/* ------------------------------ what's next, as a thing ------------------------------ */

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;
/** An application with no page of its own to draw: its answers, the papers it needs, or the rule behind it. */
export function thingOfApp(app: Application, lang: Lang, o: { item?: string; onFiles?: (item: string, files: File[]) => void; busy?: boolean; docs?: boolean } = {}): Thing {
  const name = B(cap1(app.name.en), app.name.zh), papers = app.checklist.filter(c => !c.dep), into = papers.filter(c => c.state !== "missing").length;
  if ((o.docs || !app.fields.length) && papers.length) return { cap: name, note: B(`${into} of ${plural(papers.length, "paper")} in`, `文件已齐 ${into}/${papers.length} 份`), node: <Papers app={app} lang={lang} item={o.item} onFiles={o.onFiles} busy={o.busy} /> };
  if (app.fields.length) { const rows = slipRows(app, lang), n = rows.filter(r => r.value && !r.hand).length; return { cap: name, note: B(`${n} of ${plural(rows.length, "line")}`, `已填 ${n}/${rows.length} 栏`), node: <Slip title={slipTitle(app)[lang]} by={app.agency[lang]} rows={rows} lang={lang} /> }; }
  return { cap: name, node: <Rule app={app} lang={lang} /> };
}
export function thingOfApproval(a: Approval, app: Application | undefined, lang: Lang, o: { files?: Doc[]; item?: string; onFiles?: (item: string, files: File[]) => void; busy?: boolean } = {}): Thing {
  if (a.kind === "send") { const n = people(said(a, "to")).length, mail = isMail(a); return { cap: mail ? B("Email", "邮件") : B("Text message", "短信"), note: n > 1 ? B(plural(n, "person", "people"), `${n} 人`) : undefined, node: <Letter a={a} lang={lang} files={o.files} /> }; }
  if (a.kind === "pay") return { cap: B("The agency's bill", "机构账单"), node: <Bill a={a} app={app} lang={lang} /> };
  if (a.kind === "change") return { cap: B("What changes", "要更改的内容"), node: <Slip title={a.title[lang]} rows={(a.data ?? []).map(f => ({ id: f.id, label: f.label[lang], value: f.value }))} lang={lang} /> };
  if (app) return thingOfApp(app, lang, { ...o, docs: a.kind === "upload" });
  return { cap: a.title, node: <div className="dt-paper dt-steps"><h3>{a.title[lang]}</h3><ol>{a.does.map((d, i) => <li key={i}><span className="dt-box" aria-hidden="true" /><span>{d[lang]}</span></li>)}</ol></div> };
}
/** The desk under a thing: the same surface the agency's pages lie on. */
export const OnDesk = ({ thing, label, scroll }: { thing: Thing; label: string; scroll?: boolean }) => <div className={"dt" + (scroll ? " dt-scroll" : "")} role="group" aria-label={label} tabIndex={scroll ? 0 : undefined}>{thing.node}</div>;

/** The words over a thing. */
export const useThing = (make: () => Thing, deps: unknown[]) => useMemo(make, deps);   // eslint-disable-line react-hooks/exhaustive-deps
