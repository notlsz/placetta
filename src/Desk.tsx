import { useContext, useDeferredValue, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { B, type Bi } from "./bi";
import type { Lang } from "./i18n";
import type { Application, Workspace } from "./model";
import { isBlank } from "./core";
import { BY_HAND } from "./guard";
import { fillable } from "./forms/fill";
import { formById } from "./forms/registry";
import { parseAddress, filledName, SECRET_LINE } from "./plan/prefill";
import { answered, gain, lacks, landsOn, letters, openQuestions, paperApp, readied, withAnswers, type AnswerKey, type Answers, type Lack } from "./firstAnswers";
import { askLine, finishes, follows, isoDate, nearOf, ownersLines, usDate, type Asked } from "./plain";
import { OnDesk, Slip, slipRows, slipTitle, type Thing } from "./DeskThing";
import { SheetView } from "./SheetView";
import { CloudSvg } from "./CloudSvg";
import { Ob } from "./Ob";
import { briefs, byWords, obOf, type ObName } from "./obs";
import { XMAS } from "./season";
import { I, Select } from "./ui";
import { Room } from "./road/room";
import { useApp } from "./ctx";
import "./desk.css";

/* The desk: the work itself is the screen. On the right, the agency's own form with what's known already on it; on the
   left, one question in your language; under both, every form in the plan as a small sheet. A word typed lands in its box
   as it's typed, and on every other form that asks for it. Three answers finish the first application (no model is
   called: src/firstAnswers.ts), then one button puts it in front of you to approve.

   Beside Groktimus and OpenAI's Skydive (docs/COMPARE-ALL.md, Dec 24): they move a cursor over your screen, one app at a
   time, while you sit and watch. Here nothing has to be watched, it works on a phone, one answer reaches every form at
   once, and the pen is yours the moment you touch the paper. */

export const THREE: Record<AnswerKey, { q: Bi; hint: Bi; ph: string; auto: string }> = {
  legal: { q: B("What's the company's legal name?", "公司的法定名称是什么？"), hint: B("As the state has it, with LLC or Inc.", "与州政府登记的一致，包括 LLC 或 Inc。"), ph: "Lucky Leaf Tea LLC", auto: "organization" },
  planned: { q: B("What will you name the company?", "公司打算叫什么名字？"), hint: B("It goes on the papers that form it. The state checks that nobody has it.", "写在注册公司的文件上，由州政府核对是否重名。"), ph: "Lucky Leaf Tea LLC", auto: "off" },
  owner: { q: B("Who owns it?", "所有人是谁？"), hint: B("Full name as on their ID, in English letters.", "与证件一致的全名，用英文字母。"), ph: "Mei Chen", auto: "name" },
  address: { q: B("Where is the store?", "门店地址在哪里？"), hint: B("Street, city, state and ZIP code.", "街道、城市、州和邮编。"), ph: "", auto: "street-address" },
};
/** Three answers' question for a business that isn't a store: "Where is the business?" */
const WHERE: Bi = B("What's the business address?", "公司地址在哪里？");

/** A heading as it breaks: in Chinese a number stays with the word it counts ("4 名员工"), whichever line that is. */
export const whole = (h: string): string => h.replace(/(\d) (?=[㐀-鿿])/g, "$1\u00A0");
/** A heading over a decision. One that runs long is set smaller on a phone, so the paper and the button stay with it. */
const Head = ({ h }: { h: string }) => <h2 id="dk-q" className={h.length > (/[㐀-鿿]/.test(h) ? 26 : 60) ? "long" : undefined}>{whole(h)}</h2>;
/** What the paper shows for each line of an application. */
export const valuesOn = (a: Application): Record<string, string> => Object.fromEntries(a.fields.filter(f => !isBlank(f.value)).map(f => [f.id, f.value]));
const written = (a: Application) => a.fields.filter(f => !isBlank(f.value) && !BY_HAND.test(f.value)).length;
export const onDesk = (a: Pick<Application, "official" | "fields"> | undefined): boolean => !!a?.official && a.fields.length > 0 && fillable(a.official);
/** A form to answer beside: the agency's page, or the lines its website asks for (New York's papers for an LLC). */
export const askable = (a: Pick<Application, "official" | "fields"> | undefined): boolean => !!a?.official && a.fields.length > 0;
/** The form by the name people know it: "EIN application (Form SS-4)". */
const called = (a: Application, lang: Lang) => { const n = filledName(a)[lang]; return n.charAt(0).toUpperCase() + n.slice(1); };
/** What a finished form says about itself: "Your EIN application is ready." The number of its form is over the paper. */
const plain = (a: Application) => filledName(a).en.replace(/(\s*\([^)]*\))+$/, "");
export const readyLine = (a: Application): Bi => B(`Your ${plain(a)} ${/^(articles|papers|cards|certificates)\b/i.test(plain(a)) ? "are" : "is"} ready.`, `${a.name.zh}已填好。`);
/** And over its approval: "File your EIN application". */
export const fileLine = (a: Application): Bi => B(`File your ${plain(a)}`, `提交${a.name.zh}`);

/* ------------------------------ every license, as a thing with its name ------------------------------ */

/** Where a license stands, in the two words under its name, and in full for whoever hears the page. */
function standing(a: Application, zh: boolean): { s: string; full: string; tone: "ok" | "out" | "you" | "" } {
  const n = written(a), m = a.fields.length;
  if (a.status === "approved") return { s: zh ? "已批准" : "Approved", full: zh ? "已批准" : "approved", tone: "ok" };
  if (a.status === "review" || a.status === "filing") return { s: zh ? "已提交" : "Sent", full: zh ? "在机构审批中" : "with the agency", tone: "out" };
  if (m) return { s: zh ? `${n}/${m} 栏` : `${n} of ${m} line${m === 1 ? "" : "s"}`, full: zh ? `已填 ${n}/${m} 栏` : `${n} of ${m} line${m === 1 ? "" : "s"}`, tone: a.status === "ready" ? "you" : "" };
  if (a.yours) return { s: zh ? "由您办理" : "Yours to do", full: zh ? "由您办理" : "yours to do", tone: "" };
  return { s: a.status === "waiting" ? (zh ? "稍后" : "Later") : zh ? "无需填表" : "No form", full: zh ? "没有表格要填" : "no form to fill here", tone: "" };
}
/** A long plan's row on a wide screen: the one on the desk, what's moving, then what comes next, in the plan's own order. */
const ROW = 11;
function inRow(apps: Application[], at?: string): Set<string> {
  if (apps.length <= ROW) return new Set(apps.map(a => a.id));
  const rank = (a: Application) => (a.id === at ? 0 : a.status === "ready" || a.status === "needs" ? 1 : a.status === "review" || a.status === "filing" ? 2 : a.status === "waiting" ? 5 : a.status === "approved" ? 4 : 3);
  return new Set(apps.map((a, i) => ({ id: a.id, r: rank(a), i })).sort((x, y) => x.r - y.r || x.i - y.i).slice(0, ROW - 1).map(x => x.id));
}
/** Every license in the plan, each a thing from the shop's own world with its name under it (src/obs.ts). One nobody has
 *  started stands there unpainted. `writing`: an answer is being typed, and her cloud goes to each license it lands on. */
export function Shelf({ apps, stores, lang, at, reach, writing, onOpen, onAll, head, children }: { apps: Application[]; stores?: Workspace["stores"]; lang: Lang; at?: string; reach?: Record<string, number>; writing?: boolean; onOpen?: (id: string) => void; /** the whole list, when the row can't hold it */ onAll?: () => void; head?: ReactNode; children?: ReactNode }) {
  const zh = lang === "zh", box = useRef<HTMLUListElement>(null), pen = useRef<HTMLSpanElement>(null);
  const to = reach ? apps.filter(a => reach[a.id] && a.id !== at).map(a => a.id) : [], way = to.join(" "), row = useMemo(() => inRow(apps, at), [apps, at]), more = apps.length - row.size, names = useMemo(() => briefs(apps, stores), [apps, stores]);
  useEffect(() => {
    const el = pen.current, ul = box.current;
    if (!el || !ul || !writing || !way || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const stops = way.split(" ").map(id => ul.querySelector<HTMLElement>(`[data-app="${CSS.escape(id)}"]`)).filter((x): x is HTMLElement => !!x && x.offsetWidth > 0).map(x => `translate(${x.offsetLeft - ul.scrollLeft + x.offsetWidth / 2 + 12}px, ${x.offsetTop + ul.offsetTop + 2}px)`);
    if (!stops.length) return;
    const a = el.animate?.([...stops, stops[0]].flatMap((t, i, all) => (i === all.length - 1 ? [{ transform: t }] : [{ transform: t, easing: "linear" }, { transform: t, easing: "cubic-bezier(.3,0,.2,1)" }])), { duration: Math.max(900, stops.length * 520), iterations: Infinity });
    return () => a?.cancel();
  }, [writing, way]);
  // on a phone the row runs past the screen's edge: the one on the desk is brought into it, and the page itself doesn't move
  useEffect(() => { const ul = box.current, x = at && ul?.querySelector<HTMLElement>(`[data-app="${CSS.escape(at)}"]`); if (ul && x && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = x.offsetLeft - (ul.clientWidth - x.offsetWidth) / 2; }, [at]);
  return (
    <div className="dk-shelf">
      {head && <div className="dk-head">{head}</div>}
      <ul ref={box} className="dk-sheets" data-hscroll="" style={{ "--n": Math.min(apps.length, ROW) } as React.CSSProperties} aria-label={zh ? "计划中的全部执照" : "Every license in your plan"}>
        {apps.map(a => {
          const st = standing(a, zh), on = a.id === at, hit = !!reach?.[a.id], clay = !on && !hit && !st.tone && a.status !== "needs";
          const face = <>
            <span className="dk-ob"><Ob k={obOf(a)} size={52} clay={clay} />{(st.tone === "ok" || st.tone === "out") && <span className={"dk-mark" + (st.tone === "ok" ? " ok" : "")} aria-hidden="true">{st.tone === "ok" ? <I.check /> : <I.clock />}</span>}</span>
            <span className="dk-name" aria-hidden="true"><span>{zh ? byWords(names.get(a.id)!.zh) : names.get(a.id)![lang]}</span></span>
            <span className="dk-st" aria-hidden="true">{st.s}</span>
          </>;
          const say = zh ? `${a.name.zh}，${st.full}` : `${a.name.en}, ${st.full}`;
          return <li key={a.id} data-app={a.id} className={"dk-sheet" + (on ? " is-at" : "") + (hit ? " is-hit" : "") + (row.has(a.id) ? "" : " is-far")}>{onOpen ? <button type="button" onClick={() => onOpen(a.id)} aria-label={say}>{face}</button> : <span className="dk-face"><span className="sr">{say}</span>{face}</span>}</li>;
        })}
        {more > 0 && <li className="dk-sheet dk-rest">{onAll ? <button type="button" onClick={onAll}><span className="dk-ob">+{more}</span><span className="dk-name"><span>{zh ? "查看全部" : "See them all"}</span></span></button> : <span className="dk-face"><span className="dk-ob">+{more}</span><span className="dk-name"><span>{zh ? "其余" : "more"}</span></span></span>}</li>}
      </ul>
      <span ref={pen} className={"dk-pen" + (writing && way ? " on" : "")} aria-hidden="true"><CloudSvg size={26} busy focus hat={XMAS ? "santa" : undefined} /></span>
      {children && <p className="dk-shelf-say">{children}</p>}
    </div>
  );
}

/* ------------------------------ one question ------------------------------ */

type AskProps = { lang: Lang; id: string; /** the box's own id, where a screen has always had one */ box?: string; q: Bi; hint?: ReactNode; ph?: string; auto?: string; as?: Asked["as"]; picks?: Asked["picks"]; lead?: number; other?: Bi; value: string; onValue: (v: string) => void; onNext: (v: string) => void; /** what keeps this answer off the form, if anything */ check?: (v: string) => Lack; children?: ReactNode; next?: Bi; busy?: boolean; say?: ReactNode; focus?: boolean };
/** A question and its answer: tapped where a tap answers it, typed where it has to be. */
export function Ask({ lang, id, box: boxId = "dk-in", q, hint, ph, auto, as = "text", picks, lead, other, value, onValue, onNext, check, children, next, busy, say, focus = true }: AskProps) {
  const zh = lang === "zh", box = useRef<HTMLInputElement>(null);
  // an answer a form can't take isn't swallowed: it stays in its box and the line under it says what's missing
  const [held, hold] = useState<{ v: string; say: Bi } | null>(null), miss = held && held.v === value.trim() ? held.say[lang] : "";
  // a mouse and a keyboard: the box is ready to type in. A phone's keyboard waits to be asked, or it covers the form
  useEffect(() => { if (focus && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) box.current?.focus({ preventScroll: true }); }, [id, focus]);
  const send = (e: FormEvent) => {
    e.preventDefault();
    const v = value.trim(), l = v ? check?.(v) : null;
    if (!v) box.current?.focus();
    else if (l && (l.hard || held?.v !== v)) { hold({ v, say: l.say }); box.current?.focus(); }
    else onNext(v);
  };
  const typed = as !== "pick" || !picks, many = !!picks && picks.length > 6, taps = many ? picks.slice(0, lead ?? 0) : picks ?? [], list = many ? picks.slice(lead ?? 0) : [];
  return (
    <form className="dk-ask" onSubmit={send} data-ask={id}>
      <h2 id="dk-q" key={id}>{q[lang]}</h2>
      {taps.length > 0 && <div className="dk-picks" role="group" aria-labelledby="dk-q">{taps.map(p => <button key={p.v} type="button" className="chip" aria-pressed={value === p.v} disabled={busy} onClick={() => onNext(p.v)}>{p.l[lang]}</button>)}</div>}
      {list.length > 0 && <Select sz="lg" data-prompt aria-labelledby="dk-q" value={list.some(p => p.v === value) ? value : ""} onChange={e => { if (e.target.value) onNext(e.target.value); }}><option value="">{other?.[lang] ?? (zh ? "请选择" : "Choose one")}</option>{list.map(p => <option key={p.v} value={p.v}>{p.l[lang]}</option>)}</Select>}
      {typed && <input ref={box} id={boxId} className="dk-in" aria-labelledby="dk-q" aria-describedby={hint || miss ? "dk-hint" : undefined} aria-invalid={miss ? true : undefined} value={as === "date" ? isoDate(value) : value} type={as === "date" ? "date" : as === "tel" ? "tel" : "text"} inputMode={as === "number" ? "numeric" : undefined}
        placeholder={other?.[lang] ?? ph} autoComplete={auto ?? "off"} spellCheck={false} enterKeyHint="next" onChange={e => onValue(as === "date" ? usDate(e.target.value) : e.target.value)} />}
      {(hint || miss) && <p id="dk-hint" className={"dk-hint" + (miss ? " miss" : "")} role="status">{miss || hint}</p>}
      <div className="dk-act">
        {typed && <button type="submit" className="pill ink dtn-go" disabled={busy || !value.trim()}><span>{(next ?? B("Next", "下一步"))[lang]}</span></button>}
        {children}
      </div>
      {say && <p className="dk-say" aria-live="polite">{say}</p>}
    </form>
  );
}

/* ------------------------------ the two halves and the shelf ------------------------------ */

/** The two halves: the words on the left, the thing itself on the right with its name over it, every form under both. */
function Frame({ left, cap, note, thing, shelf, title, data }: { left: ReactNode; cap: string; note?: string; thing: ReactNode; shelf?: ReactNode; title?: string; data?: string }) {
  const room = useContext(Room);   // on Home, the store it all stands in (src/road/HomeRoom.tsx)
  return (
    <section className="dk" data-do-next={data} aria-labelledby="dk-q">
      {title && <h1 className="vh">{title}</h1>}
      {room}
      <div className="dk-top">
        <div className="dk-l">{left}</div>
        <div className="dk-r">
          <p className="dk-cap"><b>{cap}</b>{note && <span>{note}</span>}</p>
          {thing}
        </div>
      </div>
      {shelf}
    </section>
  );
}
export function DeskFrame({ lang, app, values, focus, how, live, onPick, onWritten, left, shelf, title, data }: {
  lang: Lang; app: Application; values: Record<string, string>; focus: string | null; how: "whole" | "wide" | "close"; live?: boolean; onPick?: (id: string) => void; onWritten?: () => void; left: ReactNode; shelf?: ReactNode; title?: string; data?: string;
}) {
  const zh = lang === "zh", total = app.fields.length, n = Object.entries(values).filter(([, v]) => !isBlank(v) && !BY_HAND.test(v)).length;
  return <Frame left={left} shelf={shelf} title={title} data={data} cap={called(app, lang)} note={zh ? `已填 ${n}/${total} 栏` : `${n} of ${total} lines`} thing={
    !onDesk(app) ? <SiteDesk app={app} values={values} lang={lang} focus={focus} onPick={onPick} /> :
    <SheetView official={app.official!} values={values} lang={lang} focus={focus} how={how} live={live} onPick={onPick} onWritten={onWritten} className="dk-sv"
      label={zh ? `${app.name.zh}，机构原表格，已填 ${n}/${total} 栏` : `${app.name.en}, the agency's own form, ${n} of ${total} lines written`} />} />;
}

/** An agency that takes it on its website: the lines it asks, with the one being answered lit and in view. */
function SiteDesk({ app, values, lang, focus, onPick }: { app: Application; values: Record<string, string>; lang: Lang; focus: string | null; onPick?: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null), rows = slipRows({ ...app, fields: app.fields.map(f => ({ ...f, value: values[f.id] ?? "" })) }, lang);
  useEffect(() => {
    const el = box.current, r = focus && el?.querySelector<HTMLElement>(`[data-line="${CSS.escape(focus)}"]`);
    if (el && r) { const t = r.getBoundingClientRect(), b = el.getBoundingClientRect(); el.scrollTo({ top: el.scrollTop + t.top - b.top - b.height * .4, behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  }, [focus]);
  return <div ref={box} className="dt dt-scroll" role="group" tabIndex={0} aria-label={lang === "zh" ? `${app.agency.zh}网站上的问题` : `What ${app.agency.en} asks online`}><Slip title={slipTitle(app)[lang]} by={app.agency[lang]} rows={rows} lang={lang} focus={focus} onPick={onPick} /></div>;
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
/** "Writes 14 lines on 9 forms." */
const reachSay = (g: { lines: number; forms: number }, lang: Lang, could = false) => (lang === "zh" ? `${could ? "这一个答案能" : ""}填好 ${g.forms} 份表格上的 ${g.lines} 栏` : `${could ? "One answer, " : "Writes "}${plural(g.lines, "line")} on ${plural(g.forms, "form")}`);

/** The questions, wherever they're asked: after paying (Home) or while signing up. `ws` is what's known so far; `save`
 *  keeps an answer; `done` is shown once there's nothing left to ask. */
export function useDeskAsk({ ws, lang, save, paper, busy, box, onEnd }: { ws: Workspace; lang: Lang; save: (a: Answers) => void; paper: Application | undefined; busy?: boolean; box?: (k: AnswerKey) => string;
  /** the last question was answered (`a`) or skipped (undefined) */ onEnd?: (a?: Answers) => void }) {
  const zh = lang === "zh", b = (x: Bi) => x[lang];
  const [skip, setSkip] = useState<AnswerKey[]>([]), [text, setText] = useState(""), typed = useDeferredValue(text);
  const open = useMemo(() => openQuestions(ws), [ws]), left = open.filter(q => !skip.includes(q.key)), cur = left[0];
  const was = useRef(0); was.current = Math.max(was.current, open.length);
  const next = useMemo(() => (cur && typed.trim() && !letters(typed) ? withAnswers(ws, { [cur.key]: typed }) : null), [ws, cur?.key, typed]);   // eslint-disable-line react-hooks/exhaustive-deps
  const g = next ? gain(ws.apps, next.apps) : null, line = useMemo(() => (cur && paper ? landsOn(ws, paper.id, cur.key) : null), [ws, cur?.key, paper?.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [last, setLast] = useState(0);   // when a letter was last typed: her cloud writes on the other sheets while you type
  useEffect(() => { if (!last) return; const t = setTimeout(() => setLast(0), 1600); return () => clearTimeout(t); }, [last]);
  // the letters land on the paper as they're typed: a name as it is, an address by its street until the rest is there
  const base = paper ? valuesOn(paper) : {}, after = next && paper ? next.apps.find(a => a.id === paper.id) : undefined, full = after?.fields.find(f => f.id === line)?.value ?? "";
  const quick = !line || !text.trim() || letters(text) ? "" : cur?.key === "address" ? (full || parseAddress(text, ws.firstPlan?.where ?? "")?.street || text.split(",")[0]) : cur?.key === "planned" ? full || text : text;
  const values = line && quick ? { ...base, [line]: quick } : base;
  const over = left.length === 1;
  const put = (a: Answers) => { save(a); setText(""); setLast(0); if (over && !a.notFormed) onEnd?.(a); };
  const q = cur ? THREE[cur.key] : null, store = /店|餐|茶|shop|store|restaurant|caf|bakery|bar\b|salon|market|truck/i.test(ws.firstPlan?.what ?? "");
  const no = was.current - left.length + 1;
  const ask = cur && q ? (
    <Ask lang={lang} id={cur.key} box={box?.(cur.key)} q={cur.key === "address" && !store ? WHERE : q.q} hint={b(q.hint)} ph={cur.key === "address" ? `100 Main St, ${ws.firstPlan?.where ?? ""}` : q.ph} auto={q.auto} value={text} busy={busy}
      onValue={v => { setText(v); setLast(Date.now()); }} check={v => lacks(ws, cur.key, v)} onNext={v => put({ [cur.key]: v })}
      say={<><I.form />{g && g.lines ? reachSay(g, lang) : reachSay(cur.gain, lang, true)}</>}>
      {cur.key === "legal" && <button type="button" className="lnk quiet" disabled={busy} onClick={() => put({ notFormed: true })}>{zh ? "还没注册公司" : "Not formed yet"}</button>}
      <button type="button" className="lnk quiet" disabled={busy} onClick={() => { setSkip(s => [...s, cur.key]); setText(""); if (over) onEnd?.(); }}>{zh ? "跳过" : "Skip"}</button>
    </Ask>
  ) : null;
  const shown = useMemo(() => (next ? ws.apps.map(a => next.apps.find(x => x.id === a.id) ?? a) : ws.apps), [ws, next]);
  return { ask, cur, line, values, typing: last > 0, reach: g?.apps, shown, no: Math.min(no, was.current), of: was.current };
}

/* ------------------------------ on Home ------------------------------ */

/** Home's one thing, as the thing itself: the first questions beside the form they fill, or a finished form beside its
 *  one button. `approval`: the filing that waits for a yes, with its own words and buttons (src/pages.tsx). */
export function HomeDesk({ hello, title, first, ready, head }: {
  hello?: ReactNode; title: string;
  first?: boolean;
  ready?: { app: Application; key: string; h: string; why: ReactNode; act: ReactNode };
  /** over the row of licenses: the day it leads to */ head?: ReactNode;
}) {
  const { ws, lang, editWs, openApp, go, ask: tell, busy, cloud } = useApp();
  const zh = lang === "zh", b = (x: Bi) => x[lang], near = nearOf(ws, cloud?.email);
  const pick = useMemo(() => ready?.app ?? paperApp(ws), [ws, ready?.app]);
  // the same sheet stays on the desk from the first question to the yes, unless there is no company yet
  const [kept, keep] = useState(pick?.id), paper = ws.apps.find(a => a.id === (ready?.app.id ?? kept)) ?? pick;
  useEffect(() => { if (pick && !ws.apps.some(a => a.id === kept)) keep(pick.id); }, [pick, kept, ws.apps]);
  const save = (a: Answers) => { const g = gain(ws.apps, withAnswers(ws, a).apps); editWs(w => answered(a, g)(withAnswers(w, a))); if (a.notFormed || a.legal) keep(undefined); };
  const d = useDeskAsk({ ws, lang, save, paper, busy });
  // the lines only the owner can answer, one at a time, once they ask to; or the one they touched on the paper
  const [mine, setMine] = useState<string | null>(null), [text, setText] = useState(""), rest = paper ? ownersLines(paper, near) : [], [most, setMost] = useState(0), total = Math.max(most, rest.length);
  const touched = mine && mine !== "all" && paper?.official ? askLine(paper.official, mine, near) : null, line = touched ?? (mine === "all" ? rest[0] ?? null : null);
  useEffect(() => { if (mine === "all" && !rest.length) setMine(null); }, [mine, rest.length]);
  useEffect(() => { setText(touched && paper ? (v => (BY_HAND.test(v) ? "" : v))(paper.fields.find(f => f.id === touched.id)?.value ?? "") : ""); }, [touched?.id, paper?.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [writing, setWriting] = useState(true);   // she's putting the last answer on the page: the camera stands back for it
  const settle = () => setWriting(false);
  if (!paper || !askable(paper)) return null;
  const put = (typed: string) => {
    if (!line) return;
    const v = line.put?.(typed) ?? typed, values = { ...valuesOn(paper), [line.id]: v }, more = follows(paper.official, values, ws);
    // and once that was the last line, the form goes up for their yes
    editWs(w => readied({ ...w, apps: w.apps.map(a => (a.id !== paper.id ? a : { ...a, fields: a.fields.map(f => (f.id === line.id ? { ...f, value: v, from: YOU, confirm: undefined } : more[f.id] ? { ...f, value: more[f.id], from: FOLLOWS } : f)) })) }, paper.id));
    setText(""); if (touched) setMine(null);
  };
  // a few answers from done, or more missing than they can give here (a question skipped, a state whose papers aren't asked)
  const last = finishes(paper, rest, ws);
  const asking = !line && !!d.ask && !!first, vals = line ? { ...valuesOn(paper), ...(text.trim() ? { [line.id]: text } : {}) } : asking ? d.values : valuesOn(paper);
  const focus = line ? line.id : asking && (!writing || d.typing) ? d.line : null, hand = paper.fields.filter(f => BY_HAND.test(f.value)).length;
  const how = focus ? "close" : "whole", handed = paper.fields.filter(f => BY_HAND.test(f.value)), answers = new Set([...rest.map(r => r.id), "l9a", "l15"]);
  // what these answers leave to the pen: on the EIN application, the Social Security number and nothing else
  const onlySsn = handed.some(f => SECRET_LINE.test(f.label.en)) && handed.every(f => SECRET_LINE.test(f.label.en) || answers.has(f.id));
  const touch = (id: string) => { if (paper.status !== "review" && paper.status !== "filing" && paper.status !== "approved" && askLine(paper.official!, id, near)) setMine(id); };
  const left = line ? (
    <>
    <p className="dk-step">{mine === "all" ? (zh ? `第 ${total - rest.length + 1} 题，共 ${total} 题` : `${total - rest.length + 1} of ${total}`) : called(paper, lang)}</p>
    <Ask lang={lang} id={line.id} q={line.q} hint={line.hint && b(line.hint)} as={line.as} picks={line.picks} lead={line.lead} other={line.other} auto={line.auto} value={text} onValue={setText} check={letters} onNext={put} busy={busy}>
      <button type="button" className="lnk quiet" onClick={() => setMine(null)}>{mine === "all" ? (hand ? (zh ? "其余手写" : "I'll write the rest by hand") : zh ? "先到这里" : "Stop here") : zh ? "不改了" : "Leave it"}</button>
    </Ask>
    </>
  ) : asking ? <>{hello}<p className="dk-step">{zh ? `第 ${d.no} 题，共 ${d.of} 题` : `${d.no} of ${d.of}`}</p>{d.ask}</> : ready ? (
    <>
      {hello}
      <div className="dk-ready">
        <Ob k={obOf(paper)} size={56} className="dk-is" />
        <Head h={ready.h} />
        <p className="dk-why">{ready.why}</p>
        <div className="dk-act">{ready.act}</div>
        {rest.length > 0 && <button type="button" className="dk-more" onClick={() => { setMost(rest.length); setMine("all"); }}><I.pencil /><span>{zh ? `签字时还要手写 ${hand} 栏。先在这里回答 ${rest.length} 个小问题${onlySsn ? "，就只剩社会安全号" : "，少写几栏"}。` : `You'd write ${plural(hand, "line")} by hand when you sign. ${rest.length === 1 ? "Answer 1 quick question" : `Answer ${rest.length} quick questions`} here${onlySsn ? " and only the Social Security number is left" : " instead"}.`}</span></button>}
      </div>
    </>
  ) : (
    <>
      {hello}
      <div className="dk-ready">
        {last ? <>
        <h2 id="dk-q">{zh ? `再答 ${rest.length}\u00A0个小问题，${paper.name.zh}就填好了。` : `${rest.length === 1 ? "One quick question finishes" : `${rest.length} quick questions finish`} your ${plain(paper)}.`}</h2>
        <p className="dk-why">{zh ? "填好后请您过目。未经您批准，不会提交。" : "Then it comes to you to look over. Nothing is filed until you approve."}</p>
        </> : <>
        <h2 id="dk-q">{zh ? `${paper.name.zh}已填 ${written(paper)} 栏。` : `${plural(written(paper), "line")} written.`}</h2>
        <p className="dk-why">{zh ? "其余的由 Odelia 接着填，缺什么会一次问清。未经您批准，不会提交。" : "Odelia takes it from here and asks once for what's missing. Nothing is filed until you approve."}</p>
        </>}
        <div className="dk-act">{last && <button type="button" className="pill ink dtn-go" onClick={() => { setMost(rest.length); setMine("all"); }}><span>{zh ? "现在回答" : "Answer now"}</span></button>}<button type="button" className={last ? "lnk quiet" : "pill ink dtn-go"} disabled={busy} onClick={() => tell(b(B(`Finish the ${paper.name.en} from my business facts, put it up for my approval, and tell me what you still need from me.`, `用我的资料把${paper.name.zh}填完，提交给我批准，并告诉我还需要我提供什么。`)))}><span>{zh ? "让 Odelia 填完" : "Have Odelia finish it"}</span></button></div>
      </div>
    </>
  );
  return (
    <DeskFrame lang={lang} app={paper} values={vals} focus={focus} how={how} title={title} data={ready?.key ?? "first"} onPick={touch} onWritten={settle} left={left}
      shelf={<Shelf apps={d.shown} stores={ws.stores} lang={lang} at={paper.id} reach={asking ? d.reach : undefined} writing={asking && d.typing} onOpen={id => openApp(id, "form")} onAll={() => go("permits")} head={head} />} />
  );
}
/** Home's one thing when it isn't one of the agency's pages (src/DeskThing.tsx): a message, a website's answers, a paper
 *  to add, a bill, a job. */
export function ThingDesk({ hello, title, next, thing, form, at, ob, head }: { hello?: ReactNode; title: string; next: { key: string; h: string; why: ReactNode; act: ReactNode }; thing: Thing; /** the application to show on its agency's own page, in place of the thing */ form?: Application; at?: string; /** the object beside the words, when no license is what they're about */ ob?: ObName; head?: ReactNode }) {
  const { ws, lang, openApp, go } = useApp(), about = ws.apps.find(a => a.id === at);
  return <Frame title={title} data={next.key === "calm" ? undefined : next.key} cap={form ? called(form, lang) : thing.cap[lang]} note={thing.note?.[lang]}
    thing={form ? <SheetView official={form.official!} values={valuesOn(form)} lang={lang} how="whole" live={false} className="dk-sv" label={lang === "zh" ? `${form.name.zh}，机构原表格` : `${form.name.en}, the agency's own form`} /> : <OnDesk thing={thing} label={thing.cap[lang]} />}
    left={<>{hello}<div className="dk-ready">{(about || ob) && <Ob k={about ? obOf(about) : ob!} size={56} className="dk-is" />}<Head h={next.h} /><p className="dk-why">{next.why}</p>{next.act && <div className="dk-act">{next.act}</div>}</div></>}
    shelf={<Shelf apps={ws.apps} stores={ws.stores} lang={lang} at={at} onOpen={id => openApp(id, "form")} onAll={() => go("permits")} head={head} />} />;
}
const YOU: Bi = B("You edited", "您修改的");
export const FOLLOWS: Bi = B("From your other answers", "根据您的其他回答");
export { formById };
