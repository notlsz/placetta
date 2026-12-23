import { useEffect, useRef, useState } from "react";
import { useApp } from "./ctx";
import * as api from "./cloud/api";
import type { Step } from "./core";
import { OdeliaBrowser, embedUrl, type PaneMode, type PanePage } from "./OdeliaBrowser";
import { RECORDING_KINDS } from "./recordingConsent";

/*
 * Her own browser, in the chat (Dec 23, src/webTools.ts use_browser). While she works a page on the open web, the page
 * itself is under her words, live and small: what she is looking at this second, on which site, and one press makes it
 * yours in the same window a filing uses (OdeliaBrowser.tsx). When a page needs a person (a sign-in, a CAPTCHA, a button
 * that sends something) the card says so and its button is the way to it. Handed back, she goes on from the page as you
 * left it. The page closes by itself after five minutes without a step (worker/filer/src/web.ts), and the card with it.
 */

const IDLE = 5 * 60_000;

export type WebPage = { session: string; host: string; watch: string; ask: boolean; at: number };
/** The page she has open now, from the turn's steps: the last one with a live view, on the site she last went to. */
export function webPageOf(steps: Step[]): WebPage | null {
  let page: WebPage | null = null;
  for (const s of steps) {
    if (!s.web) continue;
    const at = Date.parse(s.at ?? "") || 0;
    if (s.web.watch) page = { session: s.web.session, host: s.web.host, watch: s.web.watch, ask: !!s.web.ask, at };
    else if (page?.session === s.web.session) page = { ...(page as WebPage), host: s.web.host || page.host, ask: !!s.web.ask, at };
  }
  return page;
}

export function WebLive({ page, live, doing }: { page: WebPage; live: boolean; doing?: string }) {
  const { b, lang, cloud, run, busy, say } = useApp();
  const zh = lang === "zh";
  const L = (en: string, cn: string) => (zh ? cn : en);
  const [pane, setPane] = useState(false);
  const [hand, setHand] = useState<string | null>(null);
  const [state, setState] = useState<"" | "asked" | "consent">("");
  // the page is gone five minutes after her last step (or yours): so is this card
  const touched = useRef(0);
  const [, tick] = useState(0);
  useEffect(() => { const t = window.setInterval(() => tick(n => n + 1), 5000); return () => clearInterval(t); }, []);
  const open = live || !!hand || Date.now() - Math.max(page.at, touched.current) < IDLE - 10_000;
  if (!cloud || !open) return null;

  const take = async (agreed = false) => {
    setPane(true); setState("asked");
    try {
      const r = await api.browse<{ url?: string; needs_consent?: boolean; error?: string }>(cloud.wsId, { action: "take", session: page.session, ...(agreed ? { agreed: true } : {}) });
      if (r.needs_consent) { setState("consent"); return; }
      if (!r.url) throw new Error(r.error);
      touched.current = Date.now(); setHand(r.url); setState("");
    } catch { setState(""); setPane(false); say(L("That page has closed. Ask Odelia to open it again.", "该网页已关闭，请让 Odelia 重新打开。")); }
  };
  const agree = async () => { try { await api.giveRecordingConsent(cloud.wsId, "screen", zh ? "zh" : "en"); await take(true); } catch { setState("consent"); } };
  const back = async () => {
    setHand(null); touched.current = Date.now();
    await api.browse(cloud.wsId, { action: "back", session: page.session }).catch(() => undefined);
    // she had stopped to wait for this: she goes on from the page as it was left
    if (!live && !busy) { setPane(false); const said = L(`I'm done on ${page.host}. Look at the page and carry on.`, `我在 ${page.host} 上已完成。请查看页面并继续。`); run({ text: said }, said); }
  };
  const mode: PaneMode = state === "consent" ? "consent" : state === "asked" ? "asked" : hand ? "mine" : "watch";
  const shown: PanePage = { kind: "live", url: embedUrl(hand ?? page.watch) };
  const needs = page.ask && !hand;
  return (
    <section className={"webl" + (needs ? " needs" : "")} aria-label={L(`Odelia's browser on ${page.host}`, `Odelia 的浏览器：${page.host}`)}>
      <button type="button" className="webl-view" onClick={() => setPane(true)} aria-label={L("Open the page she is on", "打开她正在看的网页")}>
        <iframe src={embedUrl(page.watch)} title={L(`${page.host}, live`, `${page.host}，实时`)} sandbox="allow-same-origin allow-scripts" referrerPolicy="no-referrer" tabIndex={-1} aria-hidden="true" loading="lazy" />
      </button>
      <footer>
        <span className="webl-t"><b>{page.host}</b><small>{hand ? L("You're in control", "您已接管") : needs ? L("Needs you on this page", "此页面需要您处理") : live ? doing || L("Working on this page", "正在操作此网页") : L("Open in her browser", "在她的浏览器中打开")}</small></span>
        {hand ? <button type="button" className="pill ink sm" onClick={() => void back()}>{L("Hand back", "交还")}</button>
          : <button type="button" className={"pill sm " + (needs ? "ink" : "quiet")} disabled={state === "asked"} onClick={() => void take()}>{L("Take control", "接管")}</button>}
      </footer>
      {pane && <OdeliaBrowser host={page.host} title={page.host} mode={mode} page={shown} doing={live ? doing : undefined} web owner busy={state === "asked"}
        consentText={b(RECORDING_KINDS.find(k => k.kind === "screen")!.text)}
        onTake={() => void take()} onHandBack={() => void back()} onAgree={() => void agree()} onDecline={() => { setState(""); }} onClose={() => { setPane(false); setState(""); }} />}
    </section>
  );
}
