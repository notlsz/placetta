import { useEffect, useRef, useState, type ReactNode } from "react";
import { useApp } from "./ctx";
import type { Bi } from "./model";
import { I, Modal } from "./ui";
import { arrive, caretAt, frame, glide, named, press, rest } from "./presence";
import { AgentBot } from "./Bot";

/*
 * Odelia's browser, inside Placetta. Copied from Claude's browser pane and ChatGPT agent's Take over: the agency's page
 * where you already are, with an address bar, what Odelia is doing, and one button that changes hands. While she
 * works you watch the page; Take control and the page is yours, live, framed in blue, until Hand back; when the site
 * needs a person (a code, a CAPTCHA, the agency's fee) the same page opens for that one step.
 *
 *   the page     an account's live browser is the provider's own viewer (Steel, Browserbase) or the worker's view
 *                (worker/filer/src/live.ts), framed here; only placetta.com may frame the worker's. Before it is yours,
 *                the last picture of the page. The sample draws the agency's page from the application and lets you
 *                type in it; nothing reaches an agency.
 *   one button   Take control while she works; Hand back while it's yours; I've done it for her step. Members watch.
 *   whose it is  (Dec 7, src/presence.ts) the window is ringed in her color with her name hung from its corner while
 *                she drives, in ink with "You" while it's the person's; on the sample's page her cursor goes to each
 *                field she fills, rings it, and presses Next and Submit, so you can see every button she pressed.
 *   consent      a recorded browser goes only to someone who agreed to be recorded (worker/filer/src/privacy.ts), so
 *                where that's needed the exact words are asked here first, not refused after a wait.
 *   her pill     (Dec 22, the founder: "make it 9.5 like Claude Duet, OpenAI Dots and Muse") copied from Muse and
 *                Claude's browser: one pill on the window's top edge, centered, says who has the page and what she is
 *                doing this second ("Typing Legal name"), how far down this page she is, and holds the one button. The
 *                window's edge is lit in her color while she drives, ink while it's yours. The address bar is only the
 *                address, as in a browser.
 */

export type PaneMode = "watch" | "asked" | "consent" | "mine" | "step" | "done" | "stopped";

/** The sample's page: one page of the agency's form, as far as Odelia has filled it. */
export type SamplePage = { kind: "page" | "review" | "done"; title: Bi; rows: { label: Bi; value: string }[] };

export type PanePage =
  | { kind: "sample"; page: SamplePage | null; filled: number; focus: number | null; agency: Bi; confirmation?: string; pressing?: "next" | "submit" | null }
  | { kind: "picture"; node: ReactNode }
  | { kind: "live"; url: string };

/** The worker's own view (live.ts) is framed in its embed mode: no Done of its own, typing straight onto the page. */
export function embedUrl(url: string): string {
  try {
    const u = new URL(url);
    if (/^\/live\/[A-Za-z0-9_-]{32}$/.test(u.pathname)) u.searchParams.set("embed", "1");
    return u.toString();
  } catch { return url; }
}

/** The same view on its own, with its own Done (the worker's view out of embed mode). */
const tabUrl = (url: string) => { try { const u = new URL(url); u.searchParams.delete("embed"); return u.toString(); } catch { return url; } };

export function OdeliaBrowser({ host, title, mode, page, ask, consentText, owner, busy, onTake, onHandBack, onAgree, onDecline, onClose, sample, doing, onStop, stopping, submitAt }: {
  /** The moment she presses Submit (ms), counted down in her pill: Stop or Take control before it keeps it from going in. */
  submitAt?: number | null;
  /** Stop the filing from her pill (an owner's); nothing she hasn't submitted goes in. */
  onStop?: () => void; stopping?: boolean;
  host: string; title: string; mode: PaneMode; page: PanePage | null;
  /** What she is doing this second, in the present tense ("Typing Legal name"), shown in her pill while she drives. */
  doing?: string;
  /** What she needs, in her words (her step). */
  ask?: string;
  /** The words a person agrees to before a recorded browser is theirs (src/recordingConsent.ts). */
  consentText?: string;
  owner: boolean; busy?: boolean; sample?: boolean;
  onTake?: () => void; onHandBack?: () => void; onAgree?: () => void; onDecline?: () => void; onClose: () => void;
}) {
  const { lang } = useApp();
  const zh = lang === "zh";
  const L = (en: string, cn: string) => (zh ? cn : en);
  // the window, ringed by whoever has it: her color and her name while she drives, ink and "You" while it's theirs
  const win = useRef<HTMLDivElement>(null);
  // (Dec 22) the window's own edge is lit now, and her name is on the pill: no second ring drawn around it
  // her cursor leaves the page the moment it isn't hers, and when the pane closes
  useEffect(() => { if (mode !== "watch") rest(0); }, [mode]);
  useEffect(() => () => { rest(0); named(true); }, []);
  // the countdown before Submit (Skydive's pause before a step that can't be undone)
  const [now, setNow] = useState(() => Date.now());
  const soonLeft = submitAt && mode === "watch" ? Math.max(0, Math.ceil((submitAt - now) / 1000)) : 0;
  useEffect(() => {
    if (!submitAt || mode !== "watch") return;
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [submitAt, mode]);
  // Esc while she works takes control, as in Muse (it doesn't close the window then)
  useEffect(() => {
    if (mode !== "watch" || !owner || !onTake) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.repeat) { e.preventDefault(); e.stopImmediatePropagation(); onTake(); } };
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, [mode, owner, onTake]);
  // how far down the page she is: the sample's fields filled of the page's fields
  const prog = page?.kind === "sample" && page.page && page.page.kind !== "done" && mode === "watch" && Number.isFinite(page.filled)
    ? L(`${Math.min(page.filled, page.page.rows.length)} of ${page.page.rows.length}`, `${Math.min(page.filled, page.page.rows.length)}/${page.page.rows.length}`) : "";
  const status: Record<PaneMode, string> = {
    watch: soonLeft > 0 ? L(`Submitting in ${soonLeft}`, `${soonLeft} 秒后提交`) : doing || L("Working", "正在操作"),
    asked: L("Odelia is finishing her step", "Odelia 正在完成当前这一步"),
    consent: L("Your OK first", "请先确认"),
    mine: L("You're in control", "您已接管"),
    step: L("Odelia needs you for one step", "Odelia 需要您完成一步"),
    done: L("Finished", "已完成"),
    stopped: L("Stopped. Nothing was submitted.", "已停止，未提交任何内容。"),
  };
  const action = mode === "watch" && owner && onTake ? <button type="button" className="pill quiet sm" onClick={onTake}>{L("Take control", "接管")}</button>
    : mode === "asked" ? <button type="button" className="pill quiet sm" disabled>{L("Taking control", "正在接管")}</button>
    : mode === "mine" && onHandBack ? <button type="button" className="pill ink sm" disabled={busy} onClick={onHandBack}>{L("Hand back", "交还")}</button>
    : mode === "step" && owner && onHandBack ? <button type="button" className="pill ink sm" disabled={busy} onClick={onHandBack}>{L("I've done it", "我已完成")}</button>
    : null;
  const note = mode === "mine" ? L("Odelia is paused. Do what you need on the page, then hand it back: she carries on from the page as you leave it.", "Odelia 已暂停。在页面上完成您要做的事，然后交还：她会从您离开时的页面继续。")
    : mode === "step" ? L("Odelia filled everything else. She carries on by herself when the page moves on.", "其余内容 Odelia 都已填好。页面一往下走，她就会自动继续。")
    : mode === "asked" ? L("She stops at the end of the step she's on, then the page is yours.", "她会在完成当前这一步后停下，然后页面交给您。")
    : mode === "done" ? L("Nothing more to do on the agency's site.", "机构网站上已无需再做任何事。")
    : mode === "stopped" ? L("She stopped where she was. Ask her to file again when you're ready.", "她已在当前位置停下。准备好后可再让她提交。")
    : soonLeft > 0 ? L("Checked against what you approved. Stop now and nothing is sent.", "已与您批准的内容核对。现在停止则不会发送任何内容。")
    : L("She enters only what you approved. Click the page or press Esc to take control.", "她只填写您批准的内容。点击页面或按 Esc 即可接管。");
  return (
    <Modal label={L(`Odelia's browser, ${title}`, `Odelia 的浏览器：${title}`)} onClose={onClose} wide>
      <div className={"obr m-" + mode}>
        <header className="obr-h">
          <span className="obr-t"><b>{L("Odelia's browser", "Odelia 的浏览器")}</b><small>{title}{sample ? L(", sample", "，示例") : ""}</small></span>
          <button type="button" className="icbtn" onClick={onClose} aria-label={L("Close", "关闭")}><I.x /></button>
        </header>
        <div className="obr-win" ref={win}>
          {/* her pill, on the window's top edge: who has the page, what she's doing, the one button */}
          {mode !== "consent" && (
            <div className={"obr-who" + (mode === "mine" || mode === "step" ? " you" : "") + (soonLeft > 0 ? " soon" : "")} role="status" aria-live="polite">
              {mode !== "mine" && mode !== "step" && <><span className="obr-av" aria-hidden="true"><AgentBot size={22} busy={mode === "watch" || mode === "asked"} interactive={false} /></span><b>Odelia</b></>}
              <span className="obr-st">{status[mode]}{mode === "watch" && !doing && <i className="obr-dots" aria-hidden="true" />}</span>
              {prog && !soonLeft && <span className="obr-prog">{prog}</span>}
              {action}
              {(mode === "watch" || mode === "asked") && owner && onStop && <button type="button" className={"obr-stop" + (soonLeft > 0 ? " wide" : "")} disabled={stopping} onClick={onStop} aria-label={L("Stop the filing", "停止提交")} title={L("Stop", "停止")}><I.stopSq />{soonLeft > 0 && <span>{L("Stop", "停止")}</span>}</button>}
            </div>
          )}
          <div className="obr-bar">
            <span className="obr-addr"><I.lock />{host || L("the agency's site", "机构网站")}</span>
          </div>
          {mode === "step" && ask && <p className="obr-ask">{ask}</p>}
          <div className="obr-stage">
          {/* Muse's take-over: click anywhere on the page while she works and it's yours (she stops at her next step) */}
          {mode === "watch" && owner && onTake && <button type="button" className="obr-grab" onClick={onTake} aria-label={L("Take control of the page", "接管页面")}><span>{L("Click to take control", "点击接管")}</span></button>}
          <div className="obr-view">
            {mode === "consent" ? (
              <div className="obr-consent" role="group" aria-label={L("Your OK to be recorded", "同意录制")}>
                <b>{L("This browser is recorded", "这个浏览器会被录制")}</b>
                <p>{consentText}</p>
                <span className="obr-consent-act">
                  <button type="button" className="pill quiet sm" onClick={onDecline}>{L("Not now", "暂不")}</button>
                  <button type="button" className="pill ink sm" disabled={busy} onClick={onAgree}>{L("I agree, take control", "我同意，接管")}</button>
                </span>
              </div>
            ) : page?.kind === "live" ? (
              <iframe className="obr-live" src={page.url} title={L(`The agency's page on ${host}`, `${host} 上的机构页面`)}
                sandbox="allow-same-origin allow-scripts allow-forms" allow="clipboard-read; clipboard-write" referrerPolicy="no-referrer" />
            ) : page?.kind === "sample" ? (
              <SampleSite p={page} host={host} editable={mode === "mine"} />
            ) : page?.kind === "picture" ? (
              <div className="obr-pic">{page.node}</div>
            ) : (
              <div className="obr-blank"><i aria-hidden="true" /><span>{L("Opening the agency's site", "正在打开机构网站")}</span></div>
            )}
          </div>
          </div>
        </div>
        {/* if the agency's page won't show here, the same live page in a tab of its own */}
        <p className="obr-note">{note}{page?.kind === "live" && mode !== "consent" && <> <a className="obr-tab" href={tabUrl(page.url)} target="_blank" rel="noopener noreferrer">{L("Open it in a new tab", "在新标签页打开")}</a></>}</p>
      </div>
    </Modal>
  );
}

/** The sample's agency page: the form as far as Odelia has filled it, the field she's on marked, and yours to type in
 *  once you have control. Nothing on it reaches an agency. */
function SampleSite({ p, host, editable }: { p: Extract<PanePage, { kind: "sample" }>; host: string; editable: boolean }) {
  const { b, lang } = useApp();
  const zh = lang === "zh";
  const pg = p.page;
  if (!pg) return <div className="obr-blank"><i aria-hidden="true" /><span>{zh ? "正在打开机构网站" : "Opening the agency's site"}</span></div>;
  return (
    <div className="obr-site">
      <div className="obr-site-h"><b>{b(p.agency)}</b><span>{host}</span></div>
      {pg.kind === "done" ? (
        <div className="obr-site-b obr-site-done">
          <span className="obr-ok" aria-hidden="true"><I.check /></span>
          <h3>{b(pg.title)}</h3>
          {p.confirmation && <p>{zh ? `确认号 ${p.confirmation}` : `Confirmation ${p.confirmation}`}</p>}
        </div>
      ) : (
        // a new page starts with what she put on it
        <SampleForm key={pg.kind + pg.title.en} pg={pg} filled={p.filled} focus={p.focus} pressing={p.pressing ?? null} editable={editable} />
      )}
    </div>
  );
}

function SampleForm({ pg, filled, focus, pressing, editable }: { pg: SamplePage; filled: number; focus: number | null; pressing: "next" | "submit" | null; editable: boolean }) {
  const { b, lang } = useApp();
  const zh = lang === "zh";
  const [vals, setVals] = useState<Record<number, string>>({});
  const [hint, setHint] = useState(false);
  // the page follows her: the field she's on stays in view, as a person watching over her shoulder would see it
  const at = useRef<HTMLLabelElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => { at.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" }); }, [focus]);
  // her cursor on the field she's filling, the box ringed in her color (her name is on the window's frame, so the
  // cursor carries none); she comes in from the address bar
  useEffect(() => {
    if (editable || focus == null) return;
    const box = at.current?.querySelector("input");
    if (!box) return;
    let off = () => {}, gone = false;
    named(false);
    arrive(document.querySelector(".obr-addr"));
    void glide(box, caretAt).then(() => { if (!gone) off = frame(box, { tag: null, gap: 3 }); });
    return () => { gone = true; off(); };
  }, [focus, editable]);
  // and she presses Next, or Submit, herself: the page moves on by itself (it's the sample), the press is shown
  useEffect(() => {
    if (editable || !pressing || !next.current) return;
    named(false);
    arrive(document.querySelector(".obr-addr"));
    void press(next.current, () => undefined);
  }, [pressing, editable]);
  return (
    <form className="obr-site-b" onSubmit={e => e.preventDefault()}>
      <h3>{b(pg.title)}</h3>
      {pg.rows.map((r, i) => {
        // what the person typed stays on the page after they hand it back: she carries on from the page as they left it
        const shown = vals[i] ?? (editable || i < filled ? r.value : "");
        const now = !editable && focus === i;
        return (
          <label key={i} ref={now ? at : undefined} className={"obr-f" + (now ? " now" : "")}>
            <span>{b(r.label)}</span>
            <span className="obr-in">
              <input value={shown} readOnly={!editable} tabIndex={editable ? 0 : -1} onChange={e => setVals(v => ({ ...v, [i]: e.target.value }))} />
            </span>
          </label>
        );
      })}
      <span className="obr-site-act">
        {hint && <small role="status">{zh ? "这是示例：交还后 Odelia 会从这里继续。" : "This is the sample: hand it back and Odelia carries on from here."}</small>}
        <button type="button" className="obr-sbtn" disabled={!editable} onClick={() => setHint(true)}>{zh ? "上一步" : "Back"}</button>
        <button type="button" className="obr-sbtn go" ref={next} disabled={!editable} onClick={() => setHint(true)}>{pg.kind === "review" ? (zh ? "提交" : "Submit") : zh ? "下一步" : "Next"}</button>
      </span>
    </form>
  );
}
