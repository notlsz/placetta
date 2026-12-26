import type React from "react";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useApp } from "./ctx";
import type { Application, Bi, Workspace } from "./model";
import { B } from "./model";
import type { Filing } from "./cloud/api";
import { I, Modal, feeTotal } from "./ui";
import { fmtStamp, money } from "./time";
import { FilingHold } from "./SendHold";
import { ReviewBadges } from "./Specialist";
import { outlineOf, progressOf } from "./filingProgress";
import { ONLINE_FILING, useOnlineFiling } from "./onlineFiling";
import { masked } from "./fieldMask";
import { okSpot, placeSpot, type Fit, type Spot } from "./shotSpot";
import { inkOn } from "./presence";
export { masked };
import { OdeliaBrowser, embedUrl, type PaneMode, type PanePage } from "./OdeliaBrowser";
import { RECORDING_KINDS } from "./recordingConsent";
import * as api from "./cloud/api";
import { byHand } from "./whiteGlove.ts";

/*
 * Watch it file. Every filing, live while it runs and replayable after: each page of the agency's site with what was
 * entered on it (every value one you approved; anything else is refused and shown), the review page checked against
 * your approval, and what the agency sent back. Devin's replay is for engineers and Muse keeps a log of actions; this
 * is the proof a business owner can read, with Stop until the moment anything leaves and Take over when a person is
 * needed.
 */

type Kind = "check" | "open" | "page" | "fill" | "upload" | "click" | "refused" | "review" | "pay" | "submit" | "submitted" | "sent"
  | "needs" | "team" | "stopped" | "retry" | "info";
/** spot: where on its page's picture the step was done (worker/filer/src/spot.ts), when the worker logged it. */
type Ev = { kind: Kind; at?: string; text: Bi; label?: Bi; value?: string; frame?: number; row?: number; ref?: string; spot?: Spot };
type Frame = { kind: "page" | "review" | "done"; title: Bi; rows: { label: Bi; value: string }[]; img?: string; note?: Bi };
type State = "queued" | "running" | "needs_you" | "done" | "team" | "stopped" | "failed" | "held";
export type Run = {
  app: Application; host: string; channel: string; state: State; events: Ev[]; frames: Frame[];
  confirmation?: string; sample: boolean; filing?: Filing; receipt?: string; pdf?: string;
  /** The agency guide's pages, when the run follows one (src/filingProgress.ts). */
  outline?: string[];
  /** A Placetta specialist files it, or filed it, by hand (byHand). */
  hand?: boolean;
};

/* ------------------------------ take control ------------------------------ */

/** The owner asked for Odelia's browser and she hasn't handed it over yet (worker/filer/src/run.ts controlPending, the
 *  same rule): a take_control with no hand-over, refusal or carry-on after it. */
export function controlAsked(f: { agent_log?: { kind: string; ref?: string }[] | null }): boolean {
  const l = f.agent_log ?? [];
  const at = l.map(e => e.kind).lastIndexOf("take_control");
  return at >= 0 && !l.slice(at + 1).some(e => e.kind === "resume" || e.kind === "control_refused" || (e.kind === "need_person" && e.ref === "control"));
}
/** The browser is the owner's right now: the last hand-back is the one they asked for. */
export function inControl(f: { agent_state?: string | null; agent_log?: { kind: string; ref?: string }[] | null }): boolean {
  if (f.agent_state !== "needs_you") return false;
  const last = [...(f.agent_log ?? [])].reverse().find(e => ["need_person", "needs_you", "wet_signature"].includes(e.kind));
  return last?.kind === "need_person" && last.ref === "control";
}

/* ------------------------------ building a run ------------------------------ */

const hostOf = (u?: string | null) => { try { return u ? new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname.replace(/^www\./, "") : ""; } catch { return ""; } };
const isImg = (p?: string | null) => !!p && /\.(png|jpe?g|webp)$/i.test(p);
const CHAN: Record<string, Bi> = {
  portal: B("on the agency's site", "在机构网站上"), email: B("by email", "通过邮件"), fax: B("by fax", "通过传真"), mail: B("by certified mail", "通过挂号信"), team: B("sent by you", "由您提交"),
  hand: B("by a Placetta specialist", "由快哉专员提交"),
};

/** An account's filing, from the log the file function and the portal worker write as they go. */
function fromFiling(f: Filing, app: Application): Run {
  const events: Ev[] = [], frames: Frame[] = [];
  let page = -1;
  const host = hostOf(f.portal_url) || hostOf(app.source.url);
  for (const e of f.agent_log ?? []) {
    if (e.kind === "quiet") continue;
    const text = { en: e.en, zh: e.zh }, at = e.at;
    switch (e.kind) {
      case "page": {
        frames.push({ kind: "page", title: { en: e.en.replace(/^On (the page )?/, "").replace(/^[“"]|[”"]$/g, ""), zh: e.zh.replace(/^在页面/, "").replace(/^[“"]|[”"]$/g, "") }, rows: [], img: isImg(e.ref) ? e.ref : undefined });
        page = frames.length - 1;
        events.push({ kind: "page", at, text, frame: page });
        break;
      }
      case "fill": case "upload": {
        const label = e.en.replace(/^(Filled|Attached) /, "");
        const fr = frames[page];
        const v = e.kind === "upload" ? label : e.value ?? "";
        if (fr) fr.rows.push({ label: { en: label, zh: e.zh.replace(/^已(填写|上传) ?/, "") || label }, value: masked(label, v) });
        events.push({ kind: e.kind, at, text, label: fr ? fr.rows[fr.rows.length - 1].label : { en: label, zh: label }, value: v ? masked(label, v) : undefined, frame: page >= 0 ? page : undefined, row: fr ? fr.rows.length - 1 : undefined, spot: okSpot(e.spot) ?? undefined });
        break;
      }
      case "click": events.push({ kind: "click", at, text, frame: page >= 0 ? page : undefined, spot: okSpot(e.spot) ?? undefined }); break;
      case "refused": events.push({ kind: "refused", at, text }); break;
      case "review_page": case "submit": {
        if (e.ref && isImg(e.ref)) { frames.push({ kind: "review", title: B("Review page", "核对页面"), rows: [], img: e.ref }); page = frames.length - 1; }
        events.push({ kind: e.kind === "submit" ? "submit" : "review", at, text, frame: e.ref && isImg(e.ref) ? page : undefined });
        break;
      }
      case "submitted": events.push({ kind: "submitted", at, text, ref: e.ref }); break;
      case "check": events.push({ kind: "check", at, text }); break;
      case "visit": case "queued": events.push({ kind: "open", at, text }); break;
      case "need_person": case "needs_you": case "wet_signature": events.push({ kind: "needs", at, text }); break;
      case "handoff": case "take_over": case "review_wait": case "you_sent": case "white_glove": case "as_agent": events.push({ kind: "team", at, text }); break;
      // a visible CAPTCHA with the Placetta team (worker/filer/src/run.ts staffFirst): solved for the owner, or given to them
      case "team_check": events.push({ kind: e.ref === "to_owner" ? "needs" : "team", at, text }); break;
      case "stopped": case "undone": events.push({ kind: "stopped", at, text }); break;
      case "retry": case "fax_failed": events.push({ kind: "retry", at, text }); break;
      case "fax_queued": case "mail_event": events.push({ kind: "sent", at, text }); break;
      default: events.push({ kind: "info", at, text });
    }
  }
  if (f.receipt_path && isImg(f.receipt_path)) {
    frames.push({ kind: "done", title: B("What the agency sent back", "机构的回执"), rows: [], img: f.receipt_path });
    const last = [...events].reverse().find(e => e.kind === "submitted");
    if (last) last.frame = frames.length - 1;
  }
  const st = f.agent_state;
  const state: State = f.status === "canceled" ? "stopped"
    : f.status === "submitted" || f.status === "accepted" || st === "done" ? "done"
    : st === "held" ? "held" : st === "needs_you" ? "needs_you" : st === "running" ? "running" : st === "queued" ? "queued"
    : st === "failed" ? "failed" : "team";
  return { app, host, channel: f.channel ?? "team", state, events, frames, confirmation: f.confirmation_number ?? undefined, sample: false, filing: f, receipt: f.receipt_path ?? undefined, pdf: f.payload?.pdf_path, outline: outlineOf(f.agent_log), hand: byHand(f) };
}

const PAGES = [B("About the business", "企业信息"), B("Application details", "申请详情"), B("Owners and contacts", "负责人与联系方式")];
const seed = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 1_000_000, 7);

/** What she is doing this second, from the step just logged, in the present tense for her pill (src/OdeliaBrowser.tsx). */
function doingOf(e: Ev | undefined, b: (x: Bi) => string): string | undefined {
  if (!e) return undefined;
  // a field's name, not the agency's whole question: up to its first colon or question mark, at most 40 characters
  const short = (x: string) => {
    let c = x.split(/[:?？：(（]/)[0].trim() || x;
    if (!/[a-z]/.test(c) && /[A-Z]/.test(c)) c = c.charAt(0) + c.slice(1).toLowerCase();   // the agency's CAPITALS, in sentence case
    return c.length > 40 ? c.slice(0, 39).trimEnd() + "…" : c;
  };
  const zh = b(B("en", "zh")) === "zh", lab = e.label ? short(b(e.label)) : "";
  switch (e.kind) {
    case "fill": return lab ? (zh ? `正在填写 ${lab}` : `Typing ${lab}`) : undefined;
    case "upload": return zh ? `正在上传 ${e.value ?? lab}` : `Attaching ${e.value ?? lab}`;
    case "click": return zh ? "正在点击下一步" : "Pressing Next";
    case "submit": return zh ? "正在点击提交" : "Pressing Submit";
    case "review": return zh ? "正在核对提交页" : "Checking the review page";
    case "pay": return zh ? "正在支付机构费用" : "Paying the agency fee";
    default: return b(e.text);
  }
}

/** The sample workspace's filings, drawn from the application itself: its answers, page by page, and its documents. */
function sampleRun(w: Workspace, app: Application): Run | null {
  if (!["review", "approved", "filing"].includes(app.status) || !app.receipt) return null;
  const host = hostOf(app.source.url) || "agency.gov";
  const done = w.audit.find(x => x.object.en === app.name.en && /^Submitted/.test(x.action.en));
  const end = done?.at ?? w.docs.find(d => d.id === app.receipt)?.at ?? new Date().toISOString();
  const t = (i: number) => new Date(new Date(end).getTime() - (40 - i) * 4_000).toISOString();
  const events: Ev[] = [], frames: Frame[] = [];
  let i = 0;
  events.push({ kind: "check", at: t(i++), text: B("Checked every answer against the agency's current requirements", "已对照机构现行要求核对每一项回答") });
  events.push({ kind: "open", at: t(i++), text: B(`Signed in to ${host} with your saved login`, `使用您保存的登录信息进入 ${host}`) });
  const filled = app.fields.filter(f => f.value);
  const per = Math.max(3, Math.ceil(filled.length / Math.min(3, Math.max(1, Math.ceil(filled.length / 5)))));
  for (let p = 0; p * per < filled.length; p++) {
    const part = filled.slice(p * per, p * per + per);
    frames.push({ kind: "page", title: PAGES[p % PAGES.length], rows: part.map(f => ({ label: f.label, value: masked(f.label.en, f.value) })) });
    const fr = frames.length - 1;
    events.push({ kind: "page", at: t(i++), text: { en: `On “${PAGES[p % PAGES.length].en}”`, zh: `在“${PAGES[p % PAGES.length].zh}”页面` }, frame: fr });
    part.forEach((f, r) => events.push({ kind: "fill", at: t(i++), text: { en: `Filled ${f.label.en}`, zh: `已填写 ${f.label.zh}` }, label: f.label, value: masked(f.label.en, f.value), frame: fr, row: r }));
    events.push({ kind: "click", at: t(i++), text: B("Pressed Next", "点击下一步"), frame: fr });
  }
  const docs = app.checklist.filter(c => c.state === "done" && c.doc).map(c => ({ c, d: w.docs.find(d => d.id === c.doc) })).filter(x => x.d);
  if (docs.length) {
    frames.push({ kind: "page", title: B("Documents", "文件"), rows: docs.map(x => ({ label: x.c.label, value: x.d!.name })) });
    const fr = frames.length - 1;
    events.push({ kind: "page", at: t(i++), text: B("On “Documents”", "在“文件”页面"), frame: fr });
    docs.forEach((x, r) => events.push({ kind: "upload", at: t(i++), text: { en: `Attached ${x.d!.name}`, zh: `已上传 ${x.d!.name}` }, label: x.c.label, value: x.d!.name, frame: fr, row: r }));
  }
  frames.push({ kind: "review", title: B("Review and submit", "核对并提交"), rows: filled.map(f => ({ label: f.label, value: masked(f.label.en, f.value) })) });
  const rv = frames.length - 1;
  events.push({ kind: "review", at: t(i++), text: B("Checked the review page against what you approved: every line matches", "已核对页面与您批准的内容：每一行都一致"), frame: rv });
  const fee = feeTotal(app);
  if (fee) events.push({ kind: "pay", at: t(i++), text: B(`Paid the ${money(fee, app.currency)} agency fee`, `支付机构费用 ${money(fee, app.currency)}`), frame: rv });
  events.push({ kind: "submit", at: t(i++), text: B("Pressed Submit", "点击提交"), frame: rv });
  const conf = `${host.split(".")[0].slice(0, 3).toUpperCase()}-${new Date(end).getFullYear()}-${String(seed(app.id)).padStart(6, "0")}`;
  frames.push({ kind: "done", title: B("Application submitted", "申请已提交"), rows: [{ label: B("Confirmation number", "确认号"), value: conf }, { label: B("Submitted", "提交时间"), value: fmtStamp(end).slice(0, 16) }], note: B("Sample", "示例") });
  events.push({ kind: "submitted", at: end, text: { en: `Submitted on ${host}. Confirmation ${conf}`, zh: `已在 ${host} 提交，确认号 ${conf}` }, frame: frames.length - 1 });
  return { app, host, channel: "portal", state: app.status === "filing" ? "running" : "done", events, frames, confirmation: conf, sample: true, receipt: app.receipt,
    outline: frames.filter(x => x.kind !== "done").map(x => x.title.en) };
}

export function useRun(appId: string): Run | null {
  const { ws, cloud } = useApp();
  return useMemo(() => {
    const app = ws.apps.find(a => a.id === appId);
    if (!app) return null;
    if (cloud) {
      const f = cloud.filings.find(x => x.app_id === appId && (x.status !== "canceled" || (x.agent_log ?? []).some(e => e.kind === "stopped")));
      return f && (f.agent_log?.length || f.agent_state) ? fromFiling(f, app) : null;
    }
    return sampleRun(ws, app);
  }, [ws, cloud, appId]);
}

/* ------------------------------ the card ------------------------------ */

// how far the sample's filing has played, by app: a card drawn again (the dock's, then the same filing in the chat) carries
// on from there instead of jumping to the end, and one that finished doesn't play again
const played = new Map<string, number>();
// the sample's Take control, by app: every card showing the same filing (the dock's, the chat's, the licence's own)
// shows the same thing, as an account's do from the one filing row
type Demo = "asked" | "mine" | "stopped";
const demos = new Map<string, Demo>();
const demoSubs = new Set<() => void>();
const setDemoFor = (id: string, d: Demo | null) => { if (d) demos.set(id, d); else demos.delete(id); demoSubs.forEach(f => f()); };
const useDemo = (id: string) => useSyncExternalStore(f => { demoSubs.add(f); return () => { demoSubs.delete(f); }; }, () => demos.get(id) ?? null);
const ICON: Partial<Record<Kind, () => React.ReactElement>> = { check: I.shield, review: I.shield, refused: I.shield, submitted: I.check, stopped: I.stopSq, needs: I.pause };

type Group = { ev: Ev; kids: Ev[] };
const groupOf = (evs: Ev[]): Group[] => {
  const out: Group[] = [];
  for (const e of evs) {
    if ((e.kind === "fill" || e.kind === "upload" || e.kind === "click") && out.length && out[out.length - 1].ev.kind === "page") out[out.length - 1].kids.push(e);
    else out.push({ ev: e, kids: [] });
  }
  return out;
};

export function FilingLive({ app: appId, embedded }: { app: string; embedded?: boolean }) {
  const { b, lang, cloud, busy, download } = useApp();
  const run = useRun(appId);
  const zh = lang === "zh";
  const [open, setOpen] = useState<number | null>(null);
  const [receipt, setReceipt] = useState(false);
  const [all, setAll] = useState(false);
  const [stopping, setStopping] = useState(false);
  // the sample plays its filing once, as it would arrive live; an account's arrives from the server as it happens
  const [fresh] = useState(() => !!run?.sample && (played.has(appId) ? played.get(appId) !== Infinity : Date.now() - new Date(run.events.at(-1)?.at ?? 0).getTime() < 30_000));
  const [shown, setShown] = useState(fresh ? played.get(appId) ?? 1 : Infinity);
  const tick = useRef(0);
  // the sample shows Take control too: the run pauses, the page is the person's, Hand back carries on (the sample has no
  // browser behind it, so nothing is driven and Open browser doesn't show)
  const demo = useDemo(appId);
  const [taking, setTaking] = useState(false);
  // Odelia's browser, open over the page (src/OdeliaBrowser.tsx), and the recording OK it asks for first where needed
  const [pane, setPane] = useState(false);
  const [consent, setConsent] = useState(false);
  const policy = useRef<ReturnType<typeof api.recordingPolicy> | Promise<null> | null>(null);
  const wsId = cloud?.wsId;
  useEffect(() => { if (pane && wsId && !run?.sample) policy.current ??= api.recordingPolicy(wsId).catch(() => null); }, [pane, wsId, run?.sample]);
  const paused = useRef(false);
  paused.current = demo !== null;
  const soonAt = useRef(0);
  const [soon, setSoon] = useState<number | null>(null);
  // taking control (or stopping) during the countdown ends it; handed back, Submit is counted down again from the start
  useEffect(() => { if (demo) { soonAt.current = 0; setSoon(null); } }, [demo]);
  const n = run?.events.length ?? 0;
  useEffect(() => {
    if (!fresh) return;
    // the sample pauses before its Submit as a real run does (run.ts beforeSubmit): three seconds, counted in her pill
    tick.current = window.setInterval(() => setShown(s => {
      if (paused.current) return s;
      if (s < n && run?.events[s]?.kind === "submit") {
        if (soonAt.current === 0) { soonAt.current = Date.now() + 3000; setSoon(soonAt.current); return s; }
        if (Date.now() < soonAt.current) return s;
        setSoon(null);
      }
      return s >= n ? Infinity : s + 1;
    }), 450);
    return () => clearInterval(tick.current);
  }, [fresh, appId, n]);
  useEffect(() => { if (fresh) played.set(appId, shown); if (shown === Infinity) clearInterval(tick.current); }, [shown, fresh, appId]);
  if (!run) return null;

  const evs = run.events.slice(0, shown);
  const playing = shown !== Infinity;
  // the sample stopped from her pill shows stopped, as a real filing would
  const state: State = run.sample && demo === "stopped" ? "stopped" : playing ? "running" : run.state;
  const groups = groupOf(evs);
  const long = groups.length > 7 && !all && !playing;
  const visible = long ? [...groups.slice(0, 2), ...groups.slice(-4)] : groups;
  const hidden = groups.length - visible.length;
  const at = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString(zh ? "zh-CN" : "en-US", { hour: "numeric", minute: "2-digit" }) : "");
  const t0 = run.events[0]?.at, t1 = run.events.at(-1)?.at;
  const took = t0 && t1 && state === "done" ? Math.max(1, Math.round((new Date(t1).getTime() - new Date(t0).getTime()) / 1000)) : 0;
  const tookTx = took ? (took < 90 ? (zh ? `用时 ${took} 秒` : `Took ${took}s`) : (zh ? `用时 ${Math.round(took / 60)} 分钟` : `Took ${Math.round(took / 60)} min`)) : "";
  const f = run.filing;
  // Stopping is an owner's (the file function refuses it from members), so members don't see the button.
  const canStop = !!cloud?.owner && !!f && !f.submit_clicked_at && ["queued", "running", "needs_you"].includes(f.agent_state ?? "") && !["submitted", "accepted", "rejected", "canceled"].includes(f.status);
  // Take control, at any time while she files on the agency's site (Claude's browser: Take control, Hand back); an owner's,
  // like Stop. Asked: she hands it over at her next step. In control: the live browser and Hand back.
  const asked = (!!f && (controlAsked(f) || (taking && !consent))) || demo === "asked", mine = (!!f && inControl(f)) || demo === "mine";
  const canControl = run.sample ? state === "running" && !demo
    : !!cloud?.owner && !!f && f.channel === "portal" && ["queued", "running"].includes(f.agent_state ?? "") && !f.submit_clicked_at && !asked;
  // Take control opens her browser here and asks for it: she stops at the end of her step and the page is the person's.
  // A recorded browser goes only to someone who agreed to be recorded (worker/filer/src/run.ts), so where the
  // workspace's rule needs that OK and there is none yet, the pane asks for it first instead of a refusal later.
  const ask = (at?: [number, number]) => { setTaking(true); void cloud!.takeControl(f!.id, at).finally(() => setTaking(false)); };
  const takeIt = async (at?: [number, number]) => {
    setPane(true);
    if (run.sample) { setDemoFor(appId, "asked"); window.setTimeout(() => { if (demos.get(appId) === "asked") setDemoFor(appId, "mine"); }, 160); return; }
    if (!cloud || !f) return;
    // hers stops now; the OK to be recorded is looked up when the window opens, so a press doesn't wait for it
    setTaking(true);
    const pol = await (policy.current ??= api.recordingPolicy(cloud.wsId).catch(() => null));
    if (pol?.strict && !pol.consents.screen) { policy.current = null; setTaking(false); setConsent(true); return; }
    ask(at);
  };
  const agree = async () => {
    if (!cloud || !f) return;
    setTaking(true);
    try { await api.giveRecordingConsent(cloud.wsId, "screen", zh ? "zh" : "en"); setConsent(false); ask(); }
    catch { setTaking(false); }
  };
  const handBack = () => { if (run.sample) setDemoFor(appId, null); else if (f) void cloud?.resumeFiling(f.id); };

  const refused = run.events.filter(e => e.kind === "refused").length;
  // the Placetta team has a human check on the agency's page right now: nothing for the owner to do
  const lastCheck = [...(f?.agent_log ?? [])].reverse().find(x => x.kind === "team_check");
  const teamOnIt = state === "running" && !!lastCheck && ["waiting", "opened"].includes(lastCheck.ref ?? "");
  const head: Record<State, Bi> = {
    queued: B("Starting", "即将开始"), running: B("Filing now", "正在提交"), needs_you: B("Needs you for one step", "需要您完成一步"),
    done: B("Submitted", "已提交"), team: run.hand ? B("With a Placetta specialist", "快哉专员办理中") : B("With Placetta for a check", "快哉正在核对"), stopped: B("Stopped before anything was sent", "已在发送前停止"), failed: B("Didn't go through", "未能完成"),
    held: B("Approved, waiting before it's sent", "已批准，等待发送"),
  };
  const evIndex = (e: Ev) => run.events.indexOf(e);
  // the pages reached so far (frames up to what's shown), against the guide's
  const reached = evs.filter(e => (e.kind === "page" || e.kind === "review") && e.frame !== undefined).map(e => run.frames[e.frame!]);
  const prog = progressOf(run.outline, reached.map(x => x.title.en), state === "done");
  const nowFrame = reached.at(-1);
  // her browser: what it shows and which button it has
  const lastAsk = [...(f?.agent_log ?? [])].reverse().find(e => ["need_person", "needs_you", "wet_signature"].includes(e.kind));
  // the countdown before Submit (run.ts beforeSubmit writes submit_soon with the moment it goes in): Stop or Take control
  // during it keeps the filing from going in
  const lastSoon = [...(f?.agent_log ?? [])].reverse().find(e => ["submit_soon", "submit", "submitted", "stopped"].includes(e.kind));
  const submitAt = run.sample ? (state === "running" ? soon : null)
    : lastSoon?.kind === "submit_soon" && lastSoon.ref && state === "running" ? Date.parse(lastSoon.ref) || null : null;
  const paneMode: PaneMode = consent ? "consent" : demo === "stopped" || state === "stopped" ? "stopped" : mine ? "mine" : asked ? "asked"
    : state === "needs_you" && !!f?.handoff_url ? "step" : state === "done" ? "done" : "watch";
  // Stop, from her pill as from the card (Muse's close, Claude's Stop): the sample stops where it is, a real filing is
  // stopped by the server before anything is submitted (an owner's, as on the card)
  const stopNow = run.sample ? (state === "running" && !demo ? () => setDemoFor(appId, "stopped") : undefined)
    : canStop ? () => { setStopping(true); void cloud!.stopFiling(f!.id).finally(() => setStopping(false)); } : undefined;
  const lastPage = evs.map(e => e.kind === "page" || e.kind === "review").lastIndexOf(true);
  const fills = evs.slice(lastPage + 1).filter(e => e.kind === "fill");
  const paneFrame = state === "done" ? run.frames.find(x => x.kind === "done") ?? nowFrame : nowFrame;
  // where she last worked on the page shown (a real filing's logged spot): her frame goes there on its picture
  const nowAt = [...evs].reverse().find(e => e.spot && e.frame !== undefined && run.frames[e.frame] === nowFrame);
  const paneAt = paneFrame === nowFrame && state !== "done" ? nowAt : undefined;
  const panePage: PanePage | null = run.sample
    // a review page shows everything that went in (nothing is typed on it)
    ? { kind: "sample", page: paneFrame ?? null, filled: playing && paneFrame?.kind !== "review" ? fills.length : Infinity, focus: playing && state === "running" && evs.at(-1)?.kind === "fill" ? evs.at(-1)?.row ?? null : null, agency: run.app.agency, confirmation: run.confirmation,
      // the button she's pressing as the step shows, so her cursor presses it on the page (src/presence.ts)
      pressing: playing && state === "running" ? (evs.at(-1)?.kind === "click" ? "next" : evs.at(-1)?.kind === "submit" ? "submit" : null) : null }
    // while she works, her page live, to watch (run.ts sets the address; the last picture until it has one)
    : f?.handoff_url && (paneMode === "mine" || paneMode === "step" || (["watch", "asked"].includes(paneMode) && f.agent_state === "running" && /\/live\//.test(f.handoff_url))) ? { kind: "live", url: embedUrl(f.handoff_url) }
    : paneFrame ? { kind: "picture", node: <Shot frame={paneFrame} host={run.host} spot={paneAt?.spot} press={paneAt?.kind === "click"} /> } : null;

  return (
    <section className={"fl st-" + state + (embedded ? " embedded" : "")} aria-label={zh ? `${b(run.app.name)}的提交过程` : `Filing the ${b(run.app.name).toLowerCase()}`}>
      <header className="fl-h">
        <span className="fl-dot" aria-hidden="true" />
        <span className="fl-t">
          <b aria-live="polite">{b(mine ? B("You have control", "您已接管") : head[state])}{run.hand && state === "team" ? null : <em>{b(run.hand ? CHAN.hand : CHAN[run.channel] ?? CHAN.team)}{run.host && run.channel === "portal" ? `, ${run.host}` : ""}</em>}</b>
          {!embedded && <small>{b(run.app.name)}, {b(run.app.agency)}</small>}
        </span>
        {run.sample && <span className="tag">{zh ? "示例" : "Sample"}</span>}
        {canControl && <button type="button" className="pill quiet sm fl-ctl-b" disabled={taking} onClick={() => void takeIt()}>{zh ? "接管" : "Take control"}</button>}
        {canStop && <button type="button" className="pill quiet sm fl-stop" disabled={stopping || busy} onClick={() => { setStopping(true); void cloud!.stopFiling(f!.id).finally(() => setStopping(false)); }}><I.stopSq />{zh ? "停止" : "Stop"}</button>}
      </header>

      {f && state === "held" && <FilingHold f={f} />}

      {/* the guide's pages, done, now and next, and while it runs the page it's on as the agency shows it: Devin's and
          Claude Code's plan beside the live work, for a filing (src/filingProgress.ts) */}
      {prog && ["running", "needs_you", "queued", "done"].includes(state) && (
        <div className="fl-prog" aria-live="polite">
          <p className="fl-prog-h"><b>{state === "done" ? (zh ? `机构指南的 ${prog.of} 个页面已全部完成` : `All ${prog.of} pages of the agency's guide done`)
            : prog.now ? (zh ? `第 ${prog.steps.findIndex(s => s.state === "now") + 1} 页，共 ${prog.of} 页：${prog.now}` : `Page ${prog.steps.findIndex(s => s.state === "now") + 1} of ${prog.of}: ${prog.now}`)
            : (zh ? `共 ${prog.of} 个页面` : `${prog.of} pages to go through`)}</b></p>
          <span className="fl-bar" role="progressbar" aria-valuemin={0} aria-valuemax={prog.of} aria-valuenow={prog.done} aria-label={zh ? "进度" : "Progress"}><i style={{ width: `${Math.round((100 * prog.done) / prog.of)}%` }} /></span>
          <ol className="fl-steps">{prog.steps.map((s, i) => <li key={i} className={"s-" + s.state}>{s.state === "done" ? <I.check /> : <em>{i + 1}</em>}<span>{s.page}</span></li>)}</ol>
          {nowFrame && state !== "done" && <button type="button" className="fl-live" onClick={() => setPane(true)} aria-label={zh ? "打开 Odelia 的浏览器" : "Open Odelia's browser"}><Shot frame={nowFrame} host={run.host} spot={state === "running" ? nowAt?.spot : undefined} press={nowAt?.kind === "click"} /></button>}
        </div>
      )}

      <ol className="fl-evs">
        {visible.map((g, gi) => {
          const e = g.ev, Ic = ICON[e.kind];
          const pg = e.kind === "page";
          const frame = e.frame !== undefined ? run.frames[e.frame] : undefined;
          const answers = g.kids.filter(k => k.kind === "fill").length, files = g.kids.filter(k => k.kind === "upload").length;
          return (
            <Fragment key={gi}>
            {long && gi === 2 && <li className="fl-more-li"><button type="button" className="fl-more" onClick={() => setAll(true)}>{zh ? `显示另外 ${hidden} 步` : `Show ${hidden} more steps`}</button></li>}
            <li className={"k-" + e.kind + (gi === visible.length - 1 && (state === "running" || state === "queued") ? " now" : "")}>
              <span className="fl-i" aria-hidden="true">{Ic ? <Ic /> : <i />}</span>
              <div className="fl-tx">
                {pg ? (
                  <details open={playing && gi === visible.length - 1}>
                    <summary><span>{b(e.text)}</span><small>{[answers ? (zh ? `${answers} 项回答` : `${answers} answer${answers === 1 ? "" : "s"}`) : "", files ? (zh ? `${files} 份文件` : `${files} file${files === 1 ? "" : "s"}`) : "", answers || files ? (zh ? "均为您批准的内容" : "all as you approved") : ""].filter(Boolean).join(zh ? "，" : ", ")}</small></summary>
                    <ul className="fl-rows">{g.kids.filter(k => k.kind !== "click").map((k, ki) => (
                      <li key={ki}><span>{k.label ? b(k.label) : b(k.text)}</span><b>{k.value ?? ""}</b><I.check /></li>
                    ))}</ul>
                  </details>
                ) : (
                  <span className="fl-line">{b(e.text)}</span>
                )}
                {e.kind === "refused" && <small className="fl-safe">{zh ? "Odelia 只会填写您批准的内容。" : "Odelia only ever enters what you approved."}</small>}
              </div>
              {frame && <button type="button" className="fl-thumb" onClick={() => setOpen(evIndex(e))} aria-label={zh ? "查看这一页" : "See this page"}><Shot frame={frame} host={run.host} small /></button>}
              <time>{at(e.at)}</time>
            </li>
            </Fragment>
          );
        })}
      </ol>

      {asked && state !== "needs_you" && <p className="fl-take" role="status"><span>{zh ? "Odelia 已停下，正在把浏览器交给您。" : "Odelia has stopped and is handing you the browser."}</span></p>}
      {mine && (f || run.sample) && (
        <div className="fl-ctl" role="status">
          {nowFrame && <span className="fl-ctl-shot"><Shot frame={nowFrame} host={run.host} small /></span>}
          <span className="fl-ctl-tx"><b>{zh ? "您已接管浏览器" : "You have control"}</b><small>{run.host}</small>
            <span>{zh ? "在机构页面上完成您要做的事，然后交还。Odelia 会从您停下的地方继续。" : "Do what you need on the agency's page, then hand it back. Odelia carries on from where you leave it."}</span></span>
          <span className="fl-ctl-act">
            <button type="button" className="pill quiet sm" onClick={() => setPane(true)}>{zh ? "打开浏览器" : "Open browser"}</button>
            <button type="button" className="pill ink sm" disabled={busy && !run.sample} onClick={handBack}>{zh ? "交还" : "Hand back"}</button>
          </span>
        </div>
      )}
      {state === "needs_you" && !mine && f?.handoff_url && (
        <p className="fl-take"><span>{zh ? "机构网站需要真人完成一步（如验证码、验证码短信、签名或机构费用）。打开实时浏览器完成这一步，Odelia 会自己继续，无需再点任何按钮。" : "The agency's site needs a person for one step, like a CAPTCHA, a code sent to your phone, a signature or the agency's fee. Open the live browser and do that step: Odelia carries on by herself, with nothing else to tap."}</span>
          <button type="button" className="pill ink sm" onClick={() => setPane(true)}>{zh ? "打开实时浏览器" : "Open the live browser"}</button></p>
      )}
      {teamOnIt && (
        <p className="fl-take"><span>{zh ? "机构网站要求完成真人验证（验证码）。快哉团队正在为您完成，您无需操作，之后 Odelia 会自己继续。" : "The agency's site asked for a human check (a CAPTCHA). The Placetta team is solving it for you, so there's nothing for you to do. Odelia carries on after."}</span></p>
      )}
      {run.channel === "portal" && state === "queued" && !run.sample && <WorkerWait />}

      <footer className="fl-f">
        <ReviewBadges appId={run.app.id} />
        {/* while the sample plays its filing there is nothing to replay yet, and no receipt until it is submitted */}
        {run.events.length > 1 && !playing && <button type="button" className="pill quiet sm" onClick={() => setOpen(0)}><I.play />{zh ? "回放" : "Replay"}</button>}
        {run.receipt && !playing && (run.sample || cloud) && <button type="button" className="pill quiet sm" onClick={() => setReceipt(true)}>{zh ? "机构回执" : "Agency receipt"}</button>}
        {run.pdf && cloud && <button type="button" className="pill quiet sm" onClick={() => void cloud.fileUrl(run.pdf!).then(u => u && window.open(u, "_blank", "noopener"))}>{zh ? "发送的表格" : "The form as sent"}</button>}
        <small>{[refused ? (zh ? `拒绝了 ${refused} 个未经批准的值` : `${refused} unapproved value${refused === 1 ? "" : "s"} refused`) : "", run.confirmation && state === "done" ? (zh ? `确认号 ${run.confirmation}` : `Confirmation ${run.confirmation}`) : "", tookTx].filter(Boolean).join(zh ? "，" : ", ")}</small>
      </footer>

      {open !== null && <Replay run={run} start={open} onClose={() => setOpen(null)} />}
      {pane && <OdeliaBrowser host={run.host} title={b(run.app.name)} mode={paneMode} page={panePage} sample={run.sample} doing={state === "running" ? doingOf(evs.at(-1), b) : undefined}
        ask={lastAsk ? b({ en: lastAsk.en, zh: lastAsk.zh }) : undefined} consentText={b(RECORDING_KINDS.find(k => k.kind === "screen")!.text)}
        owner={run.sample || !!cloud?.owner} busy={taking || (busy && !run.sample)}
        onTake={canControl ? at => void takeIt(at) : undefined} onStop={stopNow} stopping={stopping} submitAt={submitAt}
        onHandBack={paneMode === "step" ? () => { if (f) void cloud?.resumeFiling(f.id); } : handBack}
        onAgree={() => void agree()} onDecline={() => setConsent(false)}
        onClose={() => { setPane(false); setConsent(false); }} />}
      {receipt && <ReceiptView run={run} onClose={() => setReceipt(false)}
        onSave={() => run.sample ? download(run.receipt!) : void cloud?.fileUrl(run.receipt!).then(u => u && window.open(u, "_blank", "noopener"))} />}
    </section>
  );
}

/** A filing queued for an agency's website while online filing isn't live says who files it instead (src/onlineFiling.ts). */
function WorkerWait() {
  const { b } = useApp();
  const st = useOnlineFiling();
  if (!st || ONLINE_FILING[st.state].live) return null;
  return <p className="fl-take"><span><b>{b(ONLINE_FILING[st.state].short)}.</b> {b(ONLINE_FILING[st.state].long)}</span></p>;
}

/* ------------------------------ a page, as Placetta saw it ------------------------------ */

/** The agency's receipt, seen before it's saved (Nov 2): the confirmation page Odelia captured, with the facts an owner
 *  files away (number, agency, when, what it cost, what was checked), the way Genspark and Devin show the result itself
 *  and not a download. */
function ReceiptView({ run, onClose, onSave }: { run: Run; onClose: () => void; onSave: () => void }) {
  const { b, lang } = useApp();
  const zh = lang === "zh";
  const last = run.frames[run.frames.length - 1];
  const done = [...run.events].reverse().find(e => e.at);
  const when = done?.at ? new Date(done.at).toLocaleString(zh ? "zh-CN" : "en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
  const fee = run.app.fees.reduce((n, f) => n + (f.tbd ? 0 : f.amount), 0);
  const rows: [string, string][] = [
    ...(run.confirmation ? [[zh ? "确认号" : "Confirmation", run.confirmation] as [string, string]] : []),
    [zh ? "机构" : "Agency", b(run.app.agency)],
    ...(when ? [[zh ? "提交时间" : "Submitted", when] as [string, string]] : []),
    [zh ? "机构费用" : "Agency fee", fee ? money(fee, run.app.currency) : (zh ? "无" : "None")],
    [zh ? "核对" : "Checked", zh ? "每一行都与您批准的内容一致" : "Every line matches what you approved"],
  ];
  return (
    <Modal label={zh ? "机构回执" : "Agency receipt"} onClose={onClose} wide>
      <div className="rc">
        <header className="rp-h"><b>{b(run.app.name)}</b><span>{zh ? "机构回执" : "Agency receipt"}{run.sample ? (zh ? "，示例" : ", sample") : ""}</span>
          <button type="button" className="icbtn" onClick={onClose} aria-label={zh ? "关闭" : "Close"}><I.x /></button></header>
        {last && <div className="rp-stage rc-stage"><Shot frame={last} host={run.host} /></div>}
        <dl className="rc-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="rc-act"><small>{zh ? "回执 PDF 已存入文件库。" : "The receipt PDF is saved in Documents."}</small>
          <button type="button" className="pill ink sm" onClick={onSave}>{zh ? "下载 PDF" : "Download PDF"}</button></div>
      </div>
    </Modal>
  );
}

function Shot({ frame, host, hi, small, spot, press }: { frame: Frame; host: string; hi?: number; small?: boolean; spot?: Spot; press?: boolean }) {
  const { b, cloud } = useApp();
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    if (frame.img && cloud) void cloud.fileUrl(frame.img).then(u => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [frame.img, cloud]);
  // Her frame on the page's own picture, where the worker says she filled or pressed (src/shotSpot.ts): the picture
  // slides so the spot is in view, and nothing is drawn until the picture has a size to be placed on.
  const box = useRef<HTMLSpanElement>(null), pic = useRef<HTMLImageElement>(null);
  const [fit, setFit] = useState<Fit | null>(null);
  const measure = useCallback(() => {
    const el = box.current, im = pic.current;
    if (!el || !im || !im.naturalWidth) return;
    const r = el.getBoundingClientRect();
    setFit({ iw: im.naturalWidth, ih: im.naturalHeight, cw: r.width, ch: r.height, contain: getComputedStyle(im).objectFit === "contain" });
  }, []);
  useEffect(() => {
    const el = box.current;
    if (!el || small || !spot || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, small, spot, url]);
  const at = !small && spot && url ? placeSpot(spot, fit) : null;
  // her name in whichever of white or ink reads on her color (a business may choose a pale one), as on a live page
  const tagInk = useMemo(() => { try { return at ? inkOn(getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4D73A3") : "#FFFFFF"; } catch { return "#FFFFFF"; } }, [at]);
  if (frame.img) return (
    <span ref={box} className={"shot img" + (small ? " sm" : "")}>
      {url ? <img ref={pic} src={url} alt={b(frame.title)} onLoad={measure} style={at ? { objectPosition: `50% ${at.posY}%` } : undefined} /> : <i />}
      {at && <span className={"shot-at" + (press ? " press" : "")} style={{ left: at.left, top: at.top, width: at.width, height: at.height }} aria-hidden="true"><em style={{ color: tagInk }}>Odelia</em></span>}
    </span>
  );
  return (
    <span className={"shot draw k-" + frame.kind + (small ? " sm" : "")} aria-hidden={small}>
      <span className="sh-bar"><i /><i /><i /><em>{host}</em>{frame.note && !small && <small className="sh-tag">{b(frame.note)}</small>}</span>
      <span className="sh-body">
        {frame.kind === "done" && <span className="sh-ok"><I.check /></span>}
        <b>{b(frame.title)}</b>
        {frame.rows.slice(0, small ? 4 : 14).map((r, i) => (
          <span key={i} className={"sh-row" + (hi === i ? " hi" : "")}><small>{b(r.label)}</small><span>{r.value}</span></span>
        ))}
        {frame.kind === "review" && !small && <span className="sh-btn">Submit</span>}
      </span>
    </span>
  );
}

/* ------------------------------ replay ------------------------------ */

function Replay({ run, start, onClose }: { run: Run; start: number; onClose: () => void }) {
  const { b, lang } = useApp();
  const zh = lang === "zh";
  const evs = run.events;
  const [i, setI] = useState(Math.min(start, evs.length - 1));
  const [playing, setPlaying] = useState(start === 0);
  const timer = useRef(0);
  const next = useCallback(() => setI(x => Math.min(evs.length - 1, x + 1)), [evs.length]);
  const prev = useCallback(() => setI(x => Math.max(0, x - 1)), []);
  useEffect(() => {
    if (!playing) return;
    if (i >= evs.length - 1) { setPlaying(false); return; }
    timer.current = window.setTimeout(next, evs[i].kind === "fill" || evs[i].kind === "upload" || evs[i].kind === "click" ? 700 : 1500);
    return () => clearTimeout(timer.current);
  }, [playing, i, evs, next]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") { setPlaying(false); next(); } else if (e.key === "ArrowLeft") { setPlaying(false); prev(); } else if (e.key === " ") { e.preventDefault(); setPlaying(p => !p); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [next, prev]);
  const e = evs[i];
  // the page this step happened on: its own, or the last one before it
  let fi = e.frame;
  for (let j = i; fi === undefined && j >= 0; j--) fi = evs[j].frame;
  const frame = fi !== undefined ? run.frames[fi] : undefined;
  const at = e.at ? new Date(e.at).toLocaleTimeString(zh ? "zh-CN" : "en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" }) : "";
  return (
    <Modal label={zh ? "回放" : "Replay"} onClose={onClose} wide>
      <div className="rp">
        <header className="rp-h">
          <b>{b(run.app.name)}</b>
          <span>{b(run.app.agency)}{run.sample ? (zh ? "，示例" : ", sample") : ""}</span>
          <button type="button" className="icbtn" onClick={onClose} aria-label={zh ? "关闭" : "Close"}><I.x /></button>
        </header>
        <div className="rp-stage">{frame ? <Shot frame={frame} host={run.host} hi={e.frame === fi ? e.row : undefined} spot={e.frame === fi ? e.spot : undefined} press={e.kind === "click"} /> : <span className="shot blank"><b>{b(e.text)}</b></span>}</div>
        <div className="rp-cap" aria-live="polite">
          <span className="rp-n">{i + 1} / {evs.length}</span>
          <span className="rp-tx"><b>{e.label && (e.kind === "fill" || e.kind === "upload") ? b(e.label) : b(e.text)}</b>{e.value && <em>{e.value}</em>}{(e.kind === "fill" || e.kind === "upload") && <small><I.check />{zh ? "与您批准的一致" : "Matches what you approved"}</small>}</span>
          <time>{at}</time>
        </div>
        <input className="rp-scrub" type="range" min={0} max={evs.length - 1} value={i} onChange={x => { setPlaying(false); setI(Number(x.target.value)); }} aria-label={zh ? "步骤" : "Step"} />
        <div className="rp-ctl">
          <button type="button" className="icbtn" onClick={() => { setPlaying(false); prev(); }} disabled={i === 0} aria-label={zh ? "上一步" : "Previous step"}><I.chevL /></button>
          <button type="button" className="pill ink sm" onClick={() => { if (i >= evs.length - 1) setI(0); setPlaying(p => !p || i >= evs.length - 1); }}>{playing ? <><I.pause />{zh ? "暂停" : "Pause"}</> : <><I.play />{i >= evs.length - 1 ? (zh ? "从头播放" : "Play again") : (zh ? "播放" : "Play")}</>}</button>
          <button type="button" className="icbtn" onClick={() => { setPlaying(false); next(); }} disabled={i >= evs.length - 1} aria-label={zh ? "下一步" : "Next step"}><I.chevR /></button>
        </div>
      </div>
    </Modal>
  );
}
