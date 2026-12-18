import { Picker } from "./Picker";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type SelectHTMLAttributes } from "react";
import { ST, statRun, statTone as tone } from "./statusList";
import type React from "react";
import { createPortal } from "react-dom";
import { useLayer } from "./useLayer";
import type { Application, Doc, Level, Status } from "./model";
import { useApp } from "./ctx";
import { bytes, fmtAgo, fmtDay, money } from "./time";
import { citeLines, type Cite } from "./sources";
import { titleOf, versionOf } from "./docGroups";
import type { Key } from "./i18n";

const sv = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
export const I = {
  overview: () => <svg {...sv}><rect x="3.5" y="3.5" width="7" height="8" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="5" rx="1.5" /><rect x="13.5" y="11.5" width="7" height="9" rx="1.5" /><rect x="3.5" y="14.5" width="7" height="6" rx="1.5" /></svg>,
  apps: () => <svg {...sv}><path d="M7 3.5h7l4.5 4.5v12.5H7z" /><path d="M14 3.5V8h4.5M10 12.5h5.5M10 16h5.5" /></svg>,
  docs: () => <svg {...sv}><path d="M3.5 6.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" /></svg>,
  deadlines: () => <svg {...sv}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>,
  clock: () => <svg {...sv}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>,
  audit: () => <svg {...sv}><path d="M12 3.5l7.5 3v5.5c0 4.5-3.2 7.7-7.5 9-4.3-1.3-7.5-4.5-7.5-9V6.5z" /><path d="M8.8 12.2l2.2 2.2 4.3-4.6" /></svg>,
  context: () => <svg {...sv}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5c.3 2.6 1.6 3.9 4.2 4.2v.1c-2.6.3-3.9 1.6-4.2 4.2h-.1c-.3-2.6-1.6-3.9-4.2-4.2v-.1c2.6-.3 3.9-1.6 4.2-4.2z" /></svg>,
  find: () => <svg {...sv}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>,
  filter: () => <svg {...sv}><path d="M4.5 7h15M7.5 12h9M10.5 17h3" /></svg>,
  enter: () => <svg {...sv}><path d="M19 5.5v6a3 3 0 0 1-3 3H5.5M9 11l-3.5 3.5L9 18" /></svg>,
  settings: () => <svg {...sv}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>,   // a gear (Lucide), not a sun: it read as a theme switch
  pin: () => <svg {...sv}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></svg>,
  plus: () => <svg {...sv} width={18} height={18}><path d="M12 5v14M5 12h14" /></svg>,
  x: () => <svg {...sv} width={18} height={18}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  eye: () => <svg {...sv} width={18} height={18}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></svg>,
  eyeOff: () => <svg {...sv} width={18} height={18}><path d="M10.6 5.6c.5-.1.9-.1 1.4-.1 6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.9 3.7M6.4 6.5C3.9 8.2 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2M3.5 3.5l17 17" /></svg>,
  check: () => <svg {...sv} width={14} height={14} strokeWidth={2.1}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  chev: () => <svg {...sv} width={14} height={14}><path d="M6 9l6 6 6-6" /></svg>,
  chevR: () => <svg {...sv} width={14} height={14}><path d="M9 6l6 6-6 6" /></svg>,
  chevL: () => <svg {...sv} width={14} height={14}><path d="M15 6l-6 6 6 6" /></svg>,
  play: () => <svg {...sv} width={12} height={12}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" /></svg>,
  shield: () => <svg {...sv} width={14} height={14}><path d="M12 3.5l7 2.8v5.2c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.3z" /><path d="M9 12l2.2 2.2L15.5 10" /></svg>,
  arrow: () => <svg {...sv} width={14} height={14} strokeWidth={2}><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  mic: () => <svg {...sv} width={18} height={18}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>,
  send: () => <svg {...sv} width={18} height={18} strokeWidth={2}><path d="M12 19V5M5 12l7-7 7 7" /></svg>,
  speaker: () => <svg {...sv} width={14} height={14}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>,
  stopSq: () => <svg {...sv} width={12} height={12}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none" /></svg>,
  spark: () => <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5c.4 4.6 2.9 7.1 7.5 7.5v.1c-4.6.4-7.1 2.9-7.5 7.5h-.1c-.4-4.6-2.9-7.1-7.5-7.5V10c4.6-.4 7.1-2.9 7.5-7.5z" /></svg>,
  upload: () => <svg {...sv} width={15} height={15}><path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15" /></svg>,
  download: () => <svg {...sv} width={15} height={15}><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15" /></svg>,
  ext: () => <svg {...sv} width={13} height={13}><path d="M14 4.5h5.5V10M19.5 4.5l-8 8M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" /></svg>,
  lock: () => <svg {...sv} width={14} height={14}><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>,
  pencil: () => <svg {...sv} width={14} height={14}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>,
  pause: () => <svg {...sv} width={12} height={12}><path d="M9 6v12M15 6v12" strokeWidth={2.4} /></svg>,
  menu: () => <svg {...sv} width={20} height={20}><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  /* the top bar's pair, on Lucide's geometry (panel-right and bell), so they read as one size and weight */
  panel: () => <svg {...sv}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M15 3v18" /></svg>,
  form: () => <svg {...sv} width={18} height={18}><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" /></svg>,
  card: () => <svg {...sv}><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 15h3" /></svg>,
  message: () => <svg {...sv}><path d="M4 5h16v11H9l-5 4z" /></svg>,
  /* Odelia in the line family (Dec 7): her cloud's outline with her two eyes, where the plush character would be chrome
     (the sidebar, the phone's tab bar). The character itself stays where she speaks and works. */
  odelia: () => <svg {...sv}><path d="M7.2 18.5a4.2 4.2 0 0 1-.6-8.36 5.6 5.6 0 0 1 10.7-1.1 4.75 4.75 0 0 1-.55 9.46z" /><circle cx="10.2" cy="13.4" r=".95" fill="currentColor" stroke="none" /><circle cx="14" cy="13.4" r=".95" fill="currentColor" stroke="none" /></svg>,
  phone: () => <svg {...sv}><path d="M6.5 3.5h3l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" /></svg>,
  store: () => <svg {...sv}><path d="M4 9.5V20h16V9.5M3 9.5l1.6-5h14.8l1.6 5M3 9.5c0 1.4 1.1 2.5 2.5 2.5S8 10.9 8 9.5c0 1.4 1.1 2.5 2.5 2.5S13 10.9 13 9.5c0 1.4 1.1 2.5 2.5 2.5S18 10.9 18 9.5c0 1.4 1.1 2.5 2.5 2.5" /><path d="M10 20v-5h4v5" /></svg>,
  plug: () => <svg {...sv}><path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 0 1-11 0zM12 17v4" /></svg>,
  bulb: () => <svg {...sv}><path d="M9 17.5h6M10 21h4M12 3a6 6 0 0 0-3.7 10.7c.8.6 1.2 1.5 1.2 2.4V17h5v-.9c0-.9.4-1.8 1.2-2.4A6 6 0 0 0 12 3z" /></svg>,
  key: () => <svg {...sv}><circle cx="8" cy="15" r="4" /><path d="M11 12l8.5-8.5M16.5 7l2.5 2.5M14 9.5l2 2" /></svg>,
  user: () => <svg {...sv}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5" /></svg>,
  globe: () => <svg {...sv}><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z" /></svg>,
  sun: () => <svg {...sv}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" /></svg>,
  moon: () => <svg {...sv}><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></svg>,
  monitor: () => <svg {...sv}><rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" /></svg>,
  help: () => <svg {...sv}><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6M12 17h.01" /></svg>,
  scale: () => <svg {...sv}><path d="M12 4v16M7 20h10M5 7h14M7.5 7l-3 6.5h6zM16.5 7l-3 6.5h6z" /></svg>,
  logout: () => <svg {...sv}><path d="M14 4.5h4.5a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H14M10 16.5L5.5 12 10 7.5M5.5 12H16" /></svg>,
  bell: () => <svg {...sv}><path d="M10.27 21a2 2 0 0 0 3.46 0M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33" /></svg>,
  thermo: () => <svg {...sv}><path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a3.5 3.5 0 1 1-4 0z" /><path d="M12 9v7" /></svg>,
  hq: () => <svg {...sv}><path d="M4.5 20.5V6.5l7-3v17M11.5 9.5h8v11M2.5 20.5h19M7.5 8.5v.01M7.5 12v.01M7.5 15.5v.01M15 13v.01M15 16.5v.01" /></svg>,
  book: () => <svg {...sv}><path d="M5 4.5h9.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z" /><path d="M5 18a2 2 0 0 1 2-2h9.5" /><path d="M9 8.5h4.5" /></svg>,
  queue: () => <svg {...sv}><rect x="4" y="4" width="16" height="5" rx="1.5" /><rect x="4" y="11" width="16" height="4" rx="1.5" /><path d="M4 19h10" /></svg>,
  copy: () => <svg {...sv} width={14} height={14}><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M5 15.5V6a1 1 0 0 1 1-1h9.5" /></svg>,
  flag: () => <svg {...sv}><path d="M6 20V4.5M6 5h10.5l-2 3.5 2 3.5H6" /></svg>,
  renew: () => <svg {...sv}><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v3.8h-3.8" /></svg>,
  fast: () => <svg {...sv}><path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12l1-7Z" /></svg>,
  margin: () => <svg {...sv}><path d="M4 19.5h16M6.5 16l4-4.5 3 2.5 4.5-6M14.5 8h3.5v3.5" /></svg>,
  clip: () => <svg {...sv}><path d="M20.5 11.5l-8.3 8.3a5 5 0 0 1-7-7l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9" /></svg>,
};

export const LevelTag = ({ l }: { l: Level | "vault" }) => { const { t } = useApp(); return <span className={"lvl lvl-" + l}>{t(("lv_" + l) as Key)}</span>; };
/** An approved license carries the agency's seal, the same mark as Home's approval moment: Placetta's one signature. */
/** The status as a chip; an application the agency turned down reads "Denied", in the alert tone (src/severity.css). */
export const StatusChip = ({ s, a }: { s: Status; a?: Pick<Application, "filed"> }) => { const { t } = useApp(); if (a?.filed?.status === "rejected") return <span className="st st-denied">{t("s_denied")}</span>; return <span className={"st st-" + s}>{s === "approved" && <svg className="st-seal" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" /><path d="M5.2 8.2l1.9 1.9 3.8-4" /></svg>}{t(("s_" + s) as Key)}</span>; };
export const Sample = () => { const { t } = useApp(); return <span className="sample">{t("sampleTag")}</span>; };

export const feeTotal = (a: Application) => a.fees.reduce((s, f) => s + f.amount, 0);
/** The fee as the person reads it: an amount, "from $X" when the agency sets the rest, "Set by the agency", or "No fee". */
export const feeText = (a: Pick<Application, "fees" | "currency">, t: (k: Key) => string, f?: Application["fees"][number]) => {
  const n = f ? f.amount : a.fees.reduce((s, x) => s + x.amount, 0), open = f ? !!f.tbd : a.fees.some(x => x.tbd);
  return n ? money(n, a.currency) + (open ? "+" : "") : open ? t("feeTbd") : t("free");
};

/** An answer as the agent wrote it: paragraphs, "- " bullets and "1. " steps, line breaks kept. */
export function Prose({ text, cites }: { text: string; cites?: Cite[] }) {
  type Block = { list: false; lines: string[] } | { list: true; ordered: boolean; lines: string[] };
  const blocks: Block[] = [];
  let cur: Block | null = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim(), bullet = /^[-*•]\s+(.*)/.exec(line), num = /^\d+[.)]\s+(.*)/.exec(line);
    if (!line) { cur = null; continue; }
    if (bullet || num) {
      const ordered = !!num;
      if (!cur || !cur.list || cur.ordered !== ordered) blocks.push(cur = { list: true, ordered, lines: [] });
      cur.lines.push((bullet ?? num)![1]);
      continue;
    }
    // a wrapped line right after a bullet belongs to it
    if (cur?.list && /^\s{2,}/.test(raw)) { cur.lines[cur.lines.length - 1] += " " + line; continue; }
    if (!cur || cur.list) blocks.push(cur = { list: false, lines: [] });
    cur.lines.push(line);
  }
  // with sources: each sentence carries the numbers of the sources it names (src/sources.ts citeLines), the way
  // Perplexity, Harvey and Legora number theirs; hovering or focusing a number shows the quote and the day it was read
  const marked = cites?.length ? citeLines(blocks.flatMap(x => x.lines), cites) : undefined;
  let k = 0;
  const show = (s: string): ReactNode => {
    const m = marked?.[k++];
    if (!m) return s;
    return m.map((x, i) => { const body = x.text.trimEnd(); return <Fragment key={i}>{body}{x.marks.map(n => <CiteMark key={n} n={n} c={cites![n - 1]} />)}{x.text.slice(body.length)}</Fragment>; });
  };
  // a run of 3+ "Thing: where it stands" lines is a status list, not a paragraph: the name on the left, the state on
  // the right in its color (done, needs you, in progress, waiting), the way Linear and Devin show a checklist's state.
  // A line that ends a sentence (a summary like "2 of 10 done, 7 to go.") stays prose above it.
  // (src/statusList.ts holds the rule, so it is tested without a browser)
  const para = (lines: string[], key: string | number) => <p key={key}>{lines.flatMap((l, j) => (j ? [<br key={"b" + j} />, <Fragment key={j}>{show(l)}</Fragment>] : [<Fragment key={j}>{show(l)}</Fragment>]))}</p>;
  const prose = (x: Block, i: number): ReactNode => {
    if (x.list) return null;
    const run = statRun(x.lines);
    if (!run) return para(x.lines, i);
    const [a, z] = run;
    return (
      <Fragment key={i}>
        {a > 0 && para(x.lines.slice(0, a), "h")}
        <ul className="stat-l">{x.lines.slice(a, z).map((l, j) => { const m = ST.exec(l)!; const v = m[2].trim(); show(l); return <li key={j}><span className="sl-k">{m[1].trim()}</span><span className={"sl-v sl-" + tone(v)}>{v.charAt(0).toUpperCase() + v.slice(1)}</span></li>; })}</ul>
        {z < x.lines.length && para(x.lines.slice(z), "t")}
      </Fragment>
    );
  };
  return <>{blocks.map((x, i) => x.list
    ? (x.ordered ? <ol key={i} className="prose-l">{x.lines.map((l, j) => <li key={j}>{show(l)}</li>)}</ol> : <ul key={i} className="prose-l">{x.lines.map((l, j) => <li key={j}>{show(l)}</li>)}</ul>)
    : prose(x, i))}</>;
}

/** A source's number in the text: opens the page; on hover or focus, the page, the sentence Placetta read on it and
 *  the day it was read (Harvey and Perplexity show the passage behind a citation the same way). */
function CiteMark({ n, c }: { n: number; c?: Cite }) {
  const { lang } = useApp();
  if (!c) return null;
  const zh = lang === "zh";
  const site = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const read = c.read ? (zh ? `${fmtDay(c.read, lang, true)}查阅${c.from ? `（${site(c.from)}）` : ""}` : `Read ${fmtDay(c.read, lang, true)}${c.from ? ` on ${site(c.from)}` : ""}`) : "";
  const label = `${zh ? "来源" : "Source"} ${n}: ${c.title}${c.quote ? ` “${c.quote}”` : ""}${read ? ` ${read}` : ""}`;
  return (
    <sup className="cite-n">
      <a href={c.url} target="_blank" rel="noreferrer" aria-label={label}>{n}</a>
      <span className="cite-pop" role="tooltip" aria-hidden="true">
        <b>{c.title}</b><small>{site(c.url)}</small>
        {c.quote && <q>{c.quote}</q>}
        {read && <em>{read}</em>}
      </span>
    </sup>
  );
}

/** Alven-style file card: a type tile, the name, size and where it came from, and a download button.
 *  extra: something beside the download button (Documents puts the file's comments there). */
/** A file: what it is, whose it is, and its size and age, with download (and, for a filled form, its earlier versions
 *  behind a "Version 4" button, src/docGroups.ts). name: what stands where the file's name does (Documents puts its
 *  rename box there). */
export function FileCard({ d, compact, extra, older, name }: { d: Doc; compact?: boolean; extra?: ReactNode; older?: Doc[]; name?: ReactNode }) {
  const { b, t, lang, download, ws, openForm } = useApp();
  const zh = lang === "zh";
  const app = d.app ? ws.apps.find(a => a.id === d.app) : undefined;
  const ext = (d.name.includes(".") ? d.name.split(".").pop()! : d.kind).toUpperCase().slice(0, 4);
  const v = versionOf(d);
  // a filled form says it's a filled form (its version is on its button); any other file says what it is (Issued, Receipt)
  const kindLine = v ? (zh ? "已填写的表格" : "Filled form") : b(d.tag);
  const withApp = !compact && !!app;
  const meta = [withApp ? kindLine : "", bytes(d.size), fmtAgo(d.at, lang)].filter(Boolean);
  const open = (x: Doc) => {
    const n = versionOf(x)?.n;
    // the viewer shows a version it still keeps (src/forms/versions.ts keeps the last 10); an older one downloads
    if (x.app && n && ws.apps.find(a => a.id === x.app)?.versions?.some(y => y.n === n)) openForm(x.app, n);
    else download(x.id);
  };
  const history = v && older?.length ? (
    <Menu label={zh ? "版本记录" : "Version history"} buttonClass="fver" buttonLabel={zh ? `第 ${v.n} 版，查看版本记录` : `Version ${v.n}. Version history`}
      button={<><I.clock /><span className="fv-l">{zh ? `第 ${v.n} 版` : `Version ${v.n}`}</span><span className="fv-s">{`v${v.n}`}</span><svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></>}
      className="fver-wrap"
      items={[d, ...older].map((x, i) => {
        const n = versionOf(x)!.n;
        return { key: x.id, picked: i === 0, onPick: () => open(x),
          label: <span className="fver-row"><b>{zh ? `第 ${n} 版` : `Version ${n}`}{i === 0 && <em>{zh ? "最新" : "Latest"}</em>}</b><small>{fmtAgo(x.at, lang)}{zh ? "，" : ", "}{bytes(x.size)}</small></span> };
      })} />
  ) : null;
  return (
    <div className={"file" + (compact ? " compact" : "") + (extra ? " has-extra" : "")}>
      <span className={"ftile ft-" + d.kind} aria-hidden="true"><span>{ext}</span></span>
      <span className="fmeta">
        {/* a file the business uploaded keeps the name they gave it (they can rename it); one Placetta made reads as words */}
        {name ?? <b title={d.name}>{d.by === "you" ? d.name : titleOf(d)}</b>}
        <span className="fsub">{withApp ? b(app!.name) : kindLine}</span>
        <span className="finfo">
          {meta.map((m, i) => <em key={i}>{m}</em>)}
        </span>
      </span>
      <span className="fbtns">
        {history}
        {extra}
        <button type="button" className="fdl" onClick={() => download(d.id)} aria-label={t("download") + " " + d.name} title={t("download")}><I.download /></button>
      </span>
    </div>
  );
}

/** An application as an artifact you can open: the filled form, checklist and fees in one place. */
export function AppArtifact({ a }: { a: Application }) {
  const { b, lang, openApp } = useApp();
  const filled = a.fields.filter(f => f.value).length;
  return (
    <button type="button" className="artifact" onClick={() => openApp(a.id, a.fields.length ? "form" : "check")}>
      <span className="atile" aria-hidden="true"><I.form /></span>
      <span className="ameta">
        <b>{b(a.form ?? a.name)}</b>
        <span>{!a.fields.length ? (lang === "zh" ? `${b(a.agency)}，查看清单` : `${b(a.agency)}. Checklist`)
          : filled === a.fields.length ? (lang === "zh" ? `${b(a.agency)}，已全部填好` : `${b(a.agency)}. All filled`)
          : lang === "zh" ? `${b(a.agency)}，已填 ${filled}/${a.fields.length} 项` : `${b(a.agency)}. ${filled} of ${a.fields.length} fields filled`}</span>
      </span>
      <span className="achev" aria-hidden="true"><I.chevR /></span>
    </button>
  );
}

/** Centered dialog: the only surface with a shadow. Esc and the backdrop close it. */
export function Modal({ label, onClose, children, wide }: { label: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  // Escape closes this window and nothing under it: the key is marked handled, so the drawer below (Sheet) leaves it
  // (Dec 5: closing Odelia's browser with Escape closed the licence drawer under it too)
  useLayer(box, e => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); onClose(); } });
  const el = (
    <div className="scrim" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className={"modal" + (wide ? " wide" : "")} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>
    </div>
  );
  // on the page itself, not inside whatever card opened it: a replay opened from a filing in the chat was clipped by the
  // chat's scrolling column (Nov 2). Server rendering (tests) has no document, so it stays in place there.
  return typeof document === "undefined" ? el : createPortal(el, document.body);
}

/** Right-hand sheet for an application. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayer(box, e => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector(".modal, .voice")) onClose(); });
  return (
    <div className="scrim right" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className="sheet" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>
    </div>
  );
}

/** Data handling, the way Legora puts it: quietly, at the bottom. The full note lives in Settings. */
export function Footer({ full }: { full?: boolean }) {
  const { t, cloud } = useApp();
  return (
    <footer className={"foot" + (full ? " full" : "")}>
      {full ? <p><b>{t("foot_data")}</b>{t("foot_text")}</p> : <p>{t("foot_short")}</p>}
      {!cloud && <p>{t("foot_sample")}</p>}
    </footer>
  );
}

/** Every dropdown field: the shared box (.sel) with one chevron, at the height of the text fields beside it.
    sz "sm" sits in a row of 34px buttons, "lg" beside the 46px fields of sign-in and onboarding. */
export function Select(p: SelectHTMLAttributes<HTMLSelectElement> & { sz?: "sm" | "lg" }) {
  // the field and its menu are Placetta's own picker, not the operating system's (src/Picker.tsx, Dec 3)
  return <Picker {...p} />;
}

export type MenuItem = { key: string; label: ReactNode; icon?: ReactNode; picked?: boolean; disabled?: boolean; title?: string; href?: string; onPick?: () => void };
/** A button that opens a list: the shared menu surface (.menu), arrow keys, Home and End to move, Esc or a click outside
    to close. It opens below and flips up when there's no room, and never runs off the side of the screen. "listbox"
    is a choice of one (the picked item has a check); "menu" is a set of actions. */
export function Menu({ kind = "menu", label, button, buttonClass, buttonLabel, items, className, disabled }: {
  kind?: "menu" | "listbox"; label: string; button: ReactNode; buttonClass?: string; buttonLabel?: string; items: MenuItem[]; className?: string; disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<{ up: boolean; dx: number }>({ up: false, dx: 0 });
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null);
  const opts = () => [...(list.current?.querySelectorAll<HTMLElement>("[data-mi]:not([aria-disabled=true])") ?? [])];
  const icons = items.some(it => it.icon);
  const close = (refocus = true) => { setOpen(false); if (refocus) btn.current?.focus(); };
  useLayoutEffect(() => {
    if (!open || !list.current || !wrap.current) return;
    const w = wrap.current.getBoundingClientRect(), m = list.current.getBoundingClientRect();
    const below = window.innerHeight - w.bottom, above = w.top;
    const up = below < m.height + 12 && above > below;
    const left = m.left - place.dx, dx = left < 8 ? 8 - left : left + m.width > window.innerWidth - 8 ? window.innerWidth - 8 - m.width - left : 0;
    if (up !== place.up || Math.round(dx) !== Math.round(place.dx)) setPlace({ up, dx });
    (opts().find(o => o.getAttribute("aria-selected") === "true" || o.getAttribute("aria-checked") === "true") ?? opts()[0])?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) close(false); };
    document.addEventListener("mousedown", out);
    return () => document.removeEventListener("mousedown", out);
  }, [open]);
  const keys = (e: React.KeyboardEvent) => {
    const o = opts(), i = o.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => { e.preventDefault(); o[(n + o.length) % o.length]?.focus(); };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i < 0 ? o.length - 1 : i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(o.length - 1);
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === "Tab") close(false);
  };
  return (
    <div ref={wrap} className={"menu-wrap" + (className ? " " + className : "")}>
      <button ref={btn} type="button" className={buttonClass} aria-haspopup={kind} aria-expanded={open} aria-label={buttonLabel} disabled={disabled}
        onClick={() => setOpen(o => !o)} onKeyDown={e => { if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !open) { e.preventDefault(); setOpen(true); } }}>{button}</button>
      {open && (
        <div ref={list} className={"menu" + (place.up ? " up" : "")} style={place.dx ? { translate: `${place.dx}px 0` } : undefined} role={kind} aria-label={label} onKeyDown={keys}>
          {items.map(it => {
            const a = {
              key: it.key, "data-mi": "", role: kind === "listbox" ? "option" : it.picked !== undefined ? "menuitemradio" : "menuitem", tabIndex: -1, title: it.title, "aria-disabled": it.disabled || undefined,
              ...(kind === "listbox" ? { "aria-selected": !!it.picked } : it.picked !== undefined ? { "aria-checked": it.picked } : {}),
            };
            const body = <>{it.icon ?? (icons && <span className="menu-i" aria-hidden="true" />)}<span className="menu-l">{it.label}</span>{it.picked && <svg className="menu-check" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}</>;
            return it.href
              ? <a {...a} href={it.href}>{body}</a>
              : <button {...a} type="button" onClick={() => { if (it.disabled) return; close(); it.onPick?.(); }}>{body}</button>;
          })}
        </div>
      )}
    </div>
  );
}

/** Legora's pill: a label, then the arrow in a white circle. "quiet" drops the circle. */
/** Without onClick it submits its form. */
export function Pill({ children, onClick, disabled, kind = "primary", sm }: { children: ReactNode; onClick?: () => void; disabled?: boolean; kind?: "primary" | "ink" | "quiet"; sm?: boolean }) {
  return (
    <button type={onClick ? "button" : "submit"} className={"pill " + kind + (sm ? " sm" : "")} onClick={onClick} disabled={disabled}>
      <span>{children}</span>{kind !== "quiet" && <i aria-hidden="true"><I.arrow /></i>}
    </button>
  );
}
