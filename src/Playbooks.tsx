import { nOf } from "./count.ts";
import { useEffect, useRef, useState } from "react";
import { networkView } from "./cloud/api";
import { demoNetwork, lessonKeys, rank, type NetworkView } from "./learning";
import { useApp } from "./ctx";
import { B } from "./bi";
import { allSkills } from "./skills";
import { learnAsk } from "./upload";
import { fromFile, fromStream, toPdf, type Frame } from "./keyframes";
import { StepReview } from "./StepReview";
import { fmtDay } from "./time";
import { I } from "./ui";
import type { Skill } from "./model";
import { ROLES } from "./roles";

/* Playbooks: how Odelia runs each kind of job, in the open. Each one is a harness any agent can wear: the steps, what
   done means (a separate checker holds her to it), and the files she reuses instead of rebuilding. Run one in a tap, or
   teach her a new job by answering her questions; she writes the playbook from your answers. */

const TEACH = B(
  "Interview me about a job I want you to take over. Ask what you need to run it without me: how I do it now, who's involved, which files I use, where it goes wrong, and what done looks like. Then save it as a playbook.",
  "就一项我想交给你的工作来问我。问清你不需要我也能完成它所需的信息：我现在怎么做、涉及谁、用哪些文件、容易出错的地方，以及怎样算完成。然后把它存为手册。",
);

function Card({ s }: { s: Skill }) {
  const { b, lang, ws, ask, go } = useApp();
  const [open, setOpen] = useState(false);
  const zh = lang === "zh";
  const files = (s.files ?? []).map(id => ws.docs.find(d => d.id === id || d.name === id)).filter((d): d is NonNullable<typeof d> => !!d);
  const steps = s.body.split(/\n/).map(l => l.trim()).filter(l => /^\d+[.)]/.test(l)).length;
  const site = s.taught?.url ? host(s.taught.url) : "";
  const origin = s.taught ? B(`Learned from a tutorial${site ? `: ${site}` : ""}`, `从教程学会${site ? `：${site}` : ""}`) : s.kind === "rule" ? B("Rule from a mistake", "从错误中学到的规则") : s.kind === "license" ? B(`License researched${s.place ? `: ${s.place}` : ""}`, `已研究的执照${s.place ? `：${s.place}` : ""}`) : s.interviewed ? B("From your answers", "根据您的回答") : s.source === "placetta" ? B("From Placetta", "快哉内置") : s.source === "you" ? B("Written by you", "您编写的") : B("Learned while working", "工作中学会的");
  return (
    <li className={"pb" + (s.on ? "" : " off")}>
      <div className="pb-h">
        <span className="pb-t"><b>{b(s.name)}</b><small>{s.source === "placetta" ? (s.uses ? (zh ? `用过 ${s.uses} 次` : `Used ${s.uses}x`) : (zh ? "内置" : "Built in")) : <>{b(origin)}{s.uses ? (zh ? `，用过 ${s.uses} 次` : `, used ${s.uses}x`) : ""}{zh ? `，${fmtDay(s.updated, lang, true)}更新` : `, updated ${fmtDay(s.updated, lang, true)}`}</>}</small></span>
        <button type="button" className="sbtn line" disabled={!s.on} onClick={() => ask(zh ? `按手册“${s.name.zh}”（${s.id}）来做。` : `Run the playbook "${s.name.en}" (${s.id}).`)}><I.play />{zh ? "运行" : "Run"}</button>
      </div>
      <p className="pb-d">{b(s.description)}</p>
      <p className="pb-m">
        {steps ? <span>{zh ? `${steps} 步` : nOf(steps, "step")}</span> : null}
        {s.done?.length ? <span><I.check />{zh ? `${s.done.length} 项完成标准，独立检查核对` : `${s.done.length} done checks, verified by a separate reviewer`}</span> : null}
        {files.length ? <span>{zh ? `工具箱 ${files.length} 个文件` : `${files.length} files in its toolbox`}</span> : null}
      </p>
      <button type="button" className="lnk pb-tog" onClick={() => setOpen(v => !v)} aria-expanded={open}>{open ? (zh ? "收起" : "Hide") : (zh ? "查看步骤" : "See the steps")}</button>
      {open && (
        <div className="pb-body">
          <pre>{s.body}</pre>
          {s.done?.length ? <><h3>{zh ? "完成标准" : "Done means"}</h3><ul>{s.done.map((d, i) => <li key={i}>{d}</li>)}</ul></> : null}
          {files.length ? <><h3>{zh ? "工具箱" : "Toolbox"}</h3><p className="pb-files">{files.map(f => <span key={f.id}>{f.name}</span>)}</p></> : null}
          <button type="button" className="lnk" onClick={() => go("settings", "skills")}>{zh ? "在设置中编辑" : "Edit in Settings"}</button>
        </div>
      )}
    </li>
  );
}

const pct = (x: number) => Math.round(x * 100) + "%";
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const SMALL = new Set(["of", "and", "the", "for", "de", "on"]);
/** "place:san-jose-ca" reads "San Jose, CA"; "agency:california-department-of-tax-and-fee-administration" reads as a name. */
const placeOf = (key: string) => {
  const ws = key.replace(/^[a-z]+:/, "").split("-").filter(Boolean);
  const state = key.startsWith("place:") && ws.length > 1 && ws[ws.length - 1].length === 2 ? ws.pop()!.toUpperCase() : "";
  const name = ws.map((w, i) => (i && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
  return state ? `${name}, ${state}` : name;
};

/** The network: what every business's jobs taught Odelia, for this business's places, agencies and forms, and the
 *  proof it's working (how often a job passes its independent check the first time, week by week). */
function Network() {
  const { b, lang, ws, cloud } = useApp();
  const zh = lang === "zh";
  const [view, setView] = useState<NetworkView | null>(cloud ? null : demoNetwork());
  const keys = lessonKeys(ws).join("|");
  useEffect(() => {
    if (!cloud) { setView(demoNetwork()); return; }
    let live = true;
    networkView(cloud.wsId, keys ? keys.split("|") : []).then(v => { if (live) setView(v); }).catch(() => { if (live) setView({ lessons: [], curve: [], businesses: 0, live: 0, forms: [] }); });
    return () => { live = false; };
  }, [cloud?.wsId, keys]);
  if (!view) return null;
  const curve = view.curve.filter(c => c.jobs > 0);
  const now = curve[curve.length - 1], then = curve[0];
  const lessons = rank(view.lessons).slice(0, 8);
  const max = Math.max(...curve.map(c => c.first_try), 0.01);
  return (
    <section className="sec nl">
      <div className="sec-h"><h2>{zh ? "全网学习" : "Learning across Placetta"}{!cloud ? <em className="nl-sample">{zh ? "示例数据" : "Sample data"}</em> : null}</h2></div>
      <div className="nl-top">
        <div className="nl-stat">
          {now ? <><b>{pct(now.first_try)}</b><span>{zh ? "的工作第一次就通过独立检查" : "of jobs pass the independent check the first time"}{then && then !== now ? (zh ? `，${curve.length} 周前为 ${pct(then.first_try)}` : `, up from ${pct(then.first_try)} ${curve.length} weeks ago`) : ""}</span></>
            : <><b>{zh ? "每项工作都在教她" : "Every job teaches her"}</b><span>{zh ? "Odelia 完成的每项工作、每个机构的批复，都会变成匿名经验，让下一家商家一次做对。" : "Every job Odelia finishes and every agency decision becomes an anonymized lesson, so the next business gets it right the first time."}</span></>}
        </div>
        {curve.length > 1 && (
          <svg className="nl-curve" viewBox={`0 0 ${curve.length * 14} 48`} role="img" aria-label={zh ? "每周首次通过率" : "First-try pass rate by week"}>
            {curve.map((c, i) => <rect key={c.week} x={i * 14 + 2} y={48 - (c.first_try / max) * 44} width="10" height={(c.first_try / max) * 44} rx="2"><title>{`${c.week}: ${pct(c.first_try)} of ${c.jobs}`}</title></rect>)}
          </svg>
        )}
        {view.businesses > 0 && <p className="nl-size">{zh ? `${view.businesses} 家商家，${view.live} 条已验证经验` : `${view.businesses} businesses, ${view.live} verified lessons`}</p>}
      </div>
      {lessons.length ? (
        <ul className="nl-list">
          {lessons.map(l => (
            <li key={l.id}>
              <p>{b(l.text)}</p>
              <small>
                <span>{placeOf(l.key)}</span>
                <span>{zh ? `${l.businesses} 家商家确认` : `Confirmed by ${l.businesses} ${l.businesses === 1 ? "business" : "businesses"}`}</span>
                {l.wins ? <span>{zh ? `${l.wins} 次工作中验证有效` : `Held up in ${l.wins} jobs`}</span> : null}
                {l.source_url ? <a href={l.source_url} target="_blank" rel="noreferrer">{host(l.source_url)}</a> : null}
              </small>
            </li>
          ))}
        </ul>
      ) : <p className="quiet">{zh ? "您所在城市和机构的经验，在第二家商家确认后会出现在这里。" : "Lessons for your cities and agencies show up here once a second business confirms them."}</p>}
      {view.forms.length ? (
        <div className="nl-forms">
          <h3>{zh ? "机构实际用时" : "How long agencies actually take"}</h3>
          {view.forms.map(f => <p key={f.form}><b>{f.form}</b><span>{f.median_days != null ? (zh ? `中位 ${f.median_days} 天` : `${f.median_days} days median`) : ""}{f.approved_rate != null ? (zh ? `，批准率 ${pct(f.approved_rate)}` : `, ${pct(f.approved_rate)} approved`) : ""}{zh ? `，${f.businesses} 家商家` : `, across ${f.businesses} businesses`}</span></p>)}
        </div>
      ) : null}
    </section>
  );
}

/* Teach Odelia (Dec 5, the founder: "Allow users to also teach Odelia a task make it super easy for the user to record
   their screen or send a tutorial and odelia learns on the spot. Enable anyone to teach Odelia how to do anything").
   Three ways, one row each: tell her (her interview), show her a guide (a link to an agency's guide, a blog post or a
   YouTube video, which she reads or watches), or show her once (record the screen while doing the job, or send a video
   of it: she studies a picture of each step, src/keyframes.ts). Each becomes a playbook marked with where it came from;
   a fee, form or rule from a tutorial is a lead until the agency's own page says it (src/live.ts, "Taught by a
   tutorial"). Copied: Scribe's and UiPath Task Capture's picture of each step, Gemini's video understanding for a
   YouTube link, Grok Bot's "follow along" (teach mode on a filing, worker/filer/src/teach.ts); docs/COMPETITIVE.md. */
const urlOk = (u: string) => /^https:\/\/[^\s/]+\.[^\s]+$/.test(u.trim());
/** A recording stops itself at ten minutes: a job done once rarely runs longer, and its steps stay under a document's limits. */
const REC_MS = 10 * 60_000;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
/** Today as the person's own calendar has it, for a recording's name. */
const localDay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

function Teach() {
  const { b, lang, ask, upload } = useApp();
  const zh = lang === "zh";
  const [link, setLink] = useState("");
  const [rec, setRec] = useState<{ at: number } | null>(null);
  const [secs, setSecs] = useState(0);
  const [steps, setSteps] = useState(0);
  const [making, setMaking] = useState(false);
  const [note, setNote] = useState("");
  // the steps, checked by the person before they leave the browser (src/StepReview.tsx)
  const [review, setReview] = useState<{ frames: Frame[]; name: string } | null>(null);
  // the share and its sampler while a recording runs (src/keyframes.ts); keep false: leaving the page sends nothing
  const live = useRef<{ stream: MediaStream; sampler: { count(): number; stop(): Promise<Frame[]> }; keep: boolean; cap: number } | null>(null);
  const pick = useRef<HTMLInputElement>(null);
  const md = typeof navigator !== "undefined" ? (navigator.mediaDevices as (MediaDevices & { getDisplayMedia?: (c: unknown) => Promise<MediaStream> }) | undefined) : undefined;
  const canRecord = !!md?.getDisplayMedia;
  useEffect(() => {
    if (!rec) return;
    const t = setInterval(() => { setSecs(Math.round((Date.now() - rec.at) / 1000)); setSteps(live.current?.sampler.count() ?? 0); }, 500);
    return () => clearInterval(t);
  }, [rec]);
  useEffect(() => () => { const l = live.current; if (l) { l.keep = false; void finish(); } }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const learnLink = () => {
    const u = link.trim();
    if (!urlOk(u)) { setNote(zh ? "请粘贴以 https:// 开头的完整链接。" : "Paste the whole link, starting with https://."); return; }
    setNote(""); setLink(""); ask(learnAsk({ url: u }, lang));
  };
  /** The steps as one PDF in Documents, and Odelia asked to learn from it. */
  const send = async (frames: Frame[], name: string) => {
    if (!frames.length) { setNote(zh ? "没有录到任何画面。请再试一次，并选择要共享的窗口。" : "Nothing was captured. Try again and pick the window to share."); return; }
    const pdf = await toPdf(frames, name);
    upload("", "", [new File([pdf], `${name}.pdf`, { type: "application/pdf" })], "learn");
  };
  const finish = async (why?: string) => {
    const l = live.current;
    if (!l) return;
    live.current = null; clearTimeout(l.cap);
    setRec(null); setSecs(0); setSteps(0);
    if (why) setNote(why);
    const frames = await l.sampler.stop().catch(() => [] as Frame[]);
    l.stream.getTracks().forEach(t => t.stop());
    if (!l.keep) return;
    if (!frames.length) { setNote(zh ? "没有录到任何画面。请再试一次，并选择要共享的窗口。" : "Nothing was captured. Try again and pick the window to share."); return; }
    setReview({ frames, name: `${zh ? "录屏" : "Screen recording"} ${localDay()}` });
  };
  const record = async () => {
    setNote("");
    if (!canRecord || live.current) return;
    let stream: MediaStream;
    try { stream = await md!.getDisplayMedia!({ video: { frameRate: { ideal: 5, max: 10 } }, audio: false }); }
    catch (e) {
      // they closed the browser's picker: nothing to do; a browser that refuses the frame rate is asked plainly once more
      if ((e as Error)?.name === "NotAllowedError" || (e as Error)?.name === "AbortError") return;
      try { stream = await md!.getDisplayMedia!({ video: true }); } catch { return; }
    }
    try {
      const sampler = await fromStream(stream);
      const cap = window.setTimeout(() => void finish(zh ? "已录满 10 分钟，这是一次录屏的上限。她会从已录的内容学习。" : "Stopped at 10 minutes, the longest one recording can be. She learns from what's there."), REC_MS);
      live.current = { stream, sampler, keep: true, cap };
      // stopping the share from the browser's own bar ends the recording too
      stream.getVideoTracks()[0]?.addEventListener("ended", () => void finish());
      setRec({ at: Date.now() });
    } catch {
      stream.getTracks().forEach(t => t.stop());
      setNote(zh ? "这个浏览器无法录屏。请用电脑或手机自带的录屏，然后点“发送视频”。" : "This browser can't record the screen. Record with your computer's or phone's own recorder, then tap Send a video.");
    }
  };
  /** A video they have: its steps as pictures where this browser can play it, else the video itself (Gemini watches it). */
  const sendVideo = async (files: FileList | null) => {
    const f = files?.[0];
    if (pick.current) pick.current.value = "";
    if (!f) return;
    setNote(""); setMaking(true);
    try {
      const frames = await fromFile(f);
      setReview({ frames, name: f.name.replace(/\.[A-Za-z0-9]+$/, "") + (zh ? "（步骤）" : " (steps)") });
    } catch { upload("", "", [f], "learn"); }
    finally { setMaking(false); }
  };
  const recording = zh ? `正在录屏 ${clock(secs)}，已记下 ${steps} 个画面。把这项工作做一遍，然后点“停止”。` : `Recording ${clock(secs)}, ${steps} ${steps === 1 ? "step" : "steps"} so far. Do the job once, then Stop.`;
  return (
    <section className="sec pbt" aria-label={zh ? "教 Odelia" : "Teach Odelia"}>
      <div className="sec-h"><h2>{zh ? "教 Odelia" : "Teach Odelia"}</h2></div>
      <ul className="pbt-list">
        <li className="pbt-card">
          <span className="pbt-tx"><b>{zh ? "告诉她" : "Tell her"}</b><small>{zh ? "她会一直问，直到不需要您也能完成，再写成手册。" : "She asks until she could run it without you, then writes the playbook."}</small></span>
          <span className="pbt-act"><button type="button" className="sbtn line" onClick={() => ask(b(TEACH))}>{zh ? "开始" : "Start"}</button></span>
        </li>
        <li className="pbt-card wide">
          <span className="pbt-tx"><b>{zh ? "给她看教程" : "Show her a guide"}</b><small>{zh ? "机构指南、博客文章或 YouTube 视频的链接。" : "A link to an agency's guide, a blog post or a YouTube video."}</small></span>
          <form className="pbt-act pbt-link" onSubmit={e => { e.preventDefault(); learnLink(); }}>
            <input type="url" inputMode="url" value={link} onChange={e => setLink(e.target.value)} placeholder="https://" aria-label={zh ? "教程链接" : "Tutorial link"} />
            <button type="submit" className="sbtn line" disabled={!link.trim()}>{zh ? "学习" : "Learn it"}</button>
          </form>
        </li>
        <li className={"pbt-card wide" + (rec ? " on" : "")}>
          <span className="pbt-tx"><b>{zh ? "做一遍给她看" : "Show her once"}</b><small role={rec ? "status" : undefined}>{rec ? recording
            : making ? (zh ? "正在整理每一步的画面……" : "Making a picture of each step...")
            : canRecord ? (zh ? "做一遍时录下屏幕，或发送视频。她从每一步的画面写出手册，不录声音。" : "Record your screen as you do the job, or send a video. She writes the playbook from a picture of each step, with no sound.")
              : (zh ? "发送一段做这项工作的录屏或视频，她从每一步的画面写出手册。" : "Send a recording or a video of the job. She writes the playbook from a picture of each step.")}</small></span>
          <span className="pbt-act">
            {rec ? <button type="button" className="sbtn ink" onClick={() => void finish()}>{zh ? "停止" : "Stop"}</button>
              : canRecord ? <button type="button" className="sbtn line" disabled={making} onClick={() => void record()}>{zh ? "录屏" : "Record your screen"}</button> : null}
            {!rec && <button type="button" className="sbtn line" disabled={making} onClick={() => pick.current?.click()}>{zh ? "发送视频" : "Send a video"}</button>}
            <input ref={pick} type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.m4v,.mov,.webm" hidden onChange={e => void sendVideo(e.target.files)} />
          </span>
        </li>
      </ul>
      {note && <p className="pbt-note" role="status">{note}</p>}
      {review && <StepReview frames={review.frames} onDiscard={() => setReview(null)}
        onSend={fs => { const r = review; setReview(null); setMaking(true);
          void send(fs, r.name).catch(() => setNote(zh ? "无法保存这次录屏。请再试一次。" : "Couldn't save the recording. Try again.")).finally(() => setMaking(false)); }} />}
    </section>
  );
}

/** Always learning: the skills she added in this workspace in the last seven days, by where each came from (every skill
 *  is dated when it is saved, src/skills.ts putSkill). Counts, never a claim: nothing shows that didn't happen. */
const FROM: { k: string; label: [string, string] }[] = [
  { k: "mistake", label: ["her own mistakes", "她自己的失误"] }, { k: "agency", label: ["agencies' own pages", "机构官方页面"] }, { k: "tutorial", label: ["tutorials", "教程"] },
  { k: "you", label: ["you", "您"] }, { k: "form", label: ["forms she filled", "她填过的表格"] }, { k: "job", label: ["jobs she worked out", "她摸索出的工作"] },
];
const fromOf = (s: Skill) => s.taught ? "tutorial" : s.interviewed || s.source === "you" || s.kind === "custom" ? "you" : s.kind === "rule" ? "mistake" : s.kind === "license" || s.kind === "place" ? "agency" : s.kind === "form" ? "form" : "job";

function Learned() {
  const { lang, ws } = useApp();
  const zh = lang === "zh";
  // days as the person's own calendar has them, not UTC's (docs/LESSONS.md, 2026-12-04: dates built in UTC)
  const local = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dayOf = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : local(d); };
  const today = local(new Date()), since = local(new Date(Date.now() - 6 * 864e5));
  const mine = (ws.skills ?? []).filter(s => s.source !== "placetta" && dayOf(s.created ?? "") >= since);
  const todayN = mine.filter(s => dayOf(s.created ?? "") === today).length;
  const counts = FROM.map(x => ({ ...x, n: mine.filter(s => fromOf(s) === x.k).length })).filter(x => x.n > 0);
  return (
    <section className="sec pbl" aria-label={zh ? "一直在学" : "Always learning"}>
      <div className="sec-h"><h2>{zh ? "一直在学" : "Always learning"}</h2></div>
      {mine.length ? <div className="pbl-top">
        <p className="pbl-n"><b>{mine.length}</b><span>{zh ? `项新技能，近 7 天${todayN ? `，今天 ${todayN} 项` : ""}` : `new ${mine.length === 1 ? "skill" : "skills"} in 7 days${todayN ? `, ${todayN} today` : ""}`}</span></p>
        <ul className="pbl-from">{counts.map(c => <li key={c.k}><b>{c.n}</b><span>{zh ? `来自${c.label[1]}` : `from ${c.label[0]}`}</span></li>)}</ul>
      </div> : <p className="quiet">{zh ? "她做的每项工作、犯的每次错、读的每个机构页面、看的每个教程，都会变成新技能，并显示在这里。" : "Every job she does, every slip she makes, every agency page she reads and every tutorial she's shown becomes a skill, and shows here."}</p>}
    </section>
  );
}

export function PlaybooksPage() {
  const { b, lang, ws, ask } = useApp();
  const [q, setQ] = useState("");
  const zh = lang === "zh";
  const all = allSkills(ws).filter(s => s.kind !== "form");
  const match = (s: Skill) => !q.trim() || `${s.name.en} ${s.name.zh} ${s.description.en} ${s.description.zh}`.toLowerCase().includes(q.trim().toLowerCase());
  const yours = all.filter(s => s.source !== "placetta").filter(match), ours = all.filter(s => s.source === "placetta").filter(match);
  const forms = allSkills(ws).filter(s => s.kind === "form").length;
  return (
    <div className="playbooks tabbed">
      <p className="tab-lede">{zh ? "Odelia 做每类工作的方法：步骤、怎样算完成（由独立检查核对），以及她会重复使用的文件。运行一本，或教她一项新工作：告诉她、发教程，或做一遍给她看。" : "How Odelia runs each kind of job: the steps, what done means (a separate reviewer holds her to it), and the files she reuses. Run one, or teach her a new job: tell her, send a guide, or show her once."}</p>
      {/* Jobs: her ready-made roles, one tap to start (src/roles.ts) */}
      <section className="sec pb-jobs" aria-label={zh ? "岗位" : "Jobs"}>
        <div className="sec-h"><h2>{zh ? "Odelia 可以担任的岗位" : "Jobs Odelia can take"}<em>{ROLES.length}</em></h2></div>
        <ul className="pb-list">
          {ROLES.map(r => (
            <li key={r.id} className="pb job">
              <div className="pb-h">
                <span className="pb-t"><b>{b(r.name)}</b></span>
                <button type="button" className="sbtn line" onClick={() => ask(b(r.prompt))}><I.play />{zh ? "开始" : "Start"}</button>
              </div>
              <p className="pb-d">{b(r.does)}</p>
              <p className="job-back">{b(r.back)}</p>
              <p className="pb-m"><span><I.lock />{b(r.asks)}</span></p>
            </li>
          ))}
        </ul>
      </section>
      <Teach />
      <Learned />
      <Network />
      <div className="pb-bar"><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={zh ? "搜索手册" : "Search playbooks"} aria-label={zh ? "搜索手册" : "Search playbooks"} /></div>
      <section className="sec">
        <div className="sec-h"><h2>{zh ? "您的手册" : "Yours"}{yours.length ? <em>{yours.length}</em> : null}</h2></div>
        {yours.length ? <ul className="pb-list">{yours.map(s => <Card key={s.id} s={s} />)}</ul>
          : <p className="quiet">{q ? (zh ? "没有匹配的手册。" : "No playbooks match.") : zh ? "Odelia 弄清一类以后还会遇到的工作时会自动写成手册；也可以点上面的“开始”教她。" : "Odelia writes one whenever she works out a job that will come up again, or teach her one above."}</p>}
      </section>
      <section className="sec">
        <div className="sec-h"><h2>{zh ? "快哉内置" : "From Placetta"}{ours.length ? <em>{ours.length}</em> : null}</h2></div>
        {ours.length ? <ul className="pb-list">{ours.map(s => <Card key={s.id} s={s} />)}</ul> : <p className="quiet">{zh ? "没有匹配的手册。" : "No playbooks match."}</p>}
      </section>
      {forms > 0 && <p className="quiet pb-forms">{zh ? `另有 ${forms} 份表格技能：每份官方表格填过一次，下次自动填好不涉及具体门店的各行。` : `Plus ${forms} form skills: each official form she's filled once fills its non-store lines by itself next time.`}</p>}
    </div>
  );
}
