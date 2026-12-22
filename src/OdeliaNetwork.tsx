import { useCallback, useEffect, useRef, useState } from "react";
import { useApp } from "./ctx";
import { B } from "./model";
import { Btn, Group, Toggle, usePin } from "./Settings";
import { SetSheet } from "./SetUI";
import { CloudSvg } from "./CloudSvg";
import { copyText } from "./clipboard";
import { daysFromNow, fmtDay } from "./time";
import { trustSnapshot } from "./trust";
import * as net from "./cloud/networkApi";
import { dropNetInvite, takeNetInvite } from "./cloud/networkApi";
import "./network.css";

/* Odelia Network, copied from Muse Network: connect with a business you trust (your franchisor or brand, your landlord,
   a partner opening a store with you) and your Odelias work together. By default each Odelia reads the other's shared
   plan, to line up openings, inspections and renewals; anything else she asks for, and only an owner on the other side
   answers. The rules live in the database (supabase/migrations/20261222100000_odelia_network.sql).

   The page is Muse's: the name, one line on what it does, a picture of the two Odelias on one line, the small print
   that the other side's settings decide too, with Learn more, and one wide button, Share a link to connect. What's
   connected, what they asked and the links still open sit under it, only once there are any. */

/** The picture: Odelia at her store, Odelia at theirs, one line between them, and a license riding it. */
export function NetArt() {
  return (
    <div className="net-art" aria-hidden="true">
      <div className="net-pane net-here">
        <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice">
          <rect width="360" height="300" fill="#F3ECE2" />
          <rect x="34" y="58" width="196" height="182" rx="6" fill="#E6D5BF" />
          <path d="M26 92h212l-12 34H38z" fill="#4D73A3" />
          <path d="M60 92h28l-3 34H63zM116 92h28l-1 34h-26zM172 92h28l1 34h-26z" fill="#FFFFFF" opacity=".9" />
          <rect x="52" y="140" width="96" height="70" rx="4" fill="#CFE0EE" />
          <rect x="166" y="140" width="46" height="100" rx="4" fill="#8E6E4E" />
          <circle cx="204" cy="192" r="3" fill="#F3ECE2" />
          <rect x="70" y="66" width="128" height="16" rx="8" fill="#FFFFFF" />
          <rect x="0" y="240" width="360" height="60" fill="#E2DACF" />
          <rect x="0" y="238" width="360" height="4" fill="#D3C8B9" />
          <path d="M236 214c-8-16 3-32 18-27 5-13 24-10 24 5 13 2 15 21 2 24z" fill="#9CC59A" />
          <rect x="246" y="214" width="22" height="26" rx="4" fill="#C98F62" />
        </svg>
        <span className="net-od"><CloudSvg size={124} still /></span>
      </div>
      <div className="net-pane net-there">
        <svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice">
          <rect width="360" height="300" fill="#DCEBD8" />
          <rect x="140" y="26" width="168" height="214" rx="6" fill="#FFFFFF" />
          {[0, 1, 2, 3].map(r => [0, 1, 2].map(c => <rect key={`${r}${c}`} x={158 + c * 48} y={44 + r * 40} width="34" height="24" rx="3" fill="#CFE0EE" />))}
          <rect x="204" y="200" width="40" height="40" rx="3" fill="#4D73A3" />
          <rect x="0" y="240" width="360" height="60" fill="#C9DEC4" />
          <rect x="0" y="238" width="360" height="4" fill="#B6CFB0" />
          <circle cx="104" cy="176" r="34" fill="#86B884" />
          <circle cx="128" cy="198" r="22" fill="#9CC59A" />
          <rect x="100" y="204" width="9" height="38" rx="3" fill="#8E6E4E" />
        </svg>
        <span className="net-od"><CloudSvg size={124} still /></span>
      </div>
      <svg className="net-line" viewBox="0 0 720 300" preserveAspectRatio="none">
        <path d="M222 226C300 300 420 300 498 226" fill="none" stroke="#132A55" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="net-card">
        <svg viewBox="0 0 40 48" width="34" height="41"><rect x="1" y="1" width="38" height="46" rx="5" fill="#FFFFFF" stroke="#132A55" strokeOpacity=".18" /><rect x="8" y="10" width="24" height="4" rx="2" fill="#4D73A3" /><rect x="8" y="19" width="18" height="3" rx="1.5" fill="#132A55" opacity=".25" /><rect x="8" y="26" width="21" height="3" rx="1.5" fill="#132A55" opacity=".25" /><circle cx="28" cy="38" r="5" fill="#9CC59A" /></svg>
      </span>
    </div>
  );
}

type Sheet = { kind: "link"; url: string; expires: string } | { kind: "learn" } | { kind: "join" } | { kind: "answer"; peer: net.NetPeer; ask: net.NetAsk };

export function OdeliaNetwork() {
  const { lang, cloud, say } = useApp();
  const zh = lang === "zh";
  const pin = usePin();
  const [st, setSt] = useState<net.NetState | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [busy, setBusy] = useState(false);
  const [invite, setInvite] = useState(() => takeNetInvite());
  // who shared the link, so the owner sees who they'd connect with; a link that no longer works is put away
  const [from, setFrom] = useState("");
  useEffect(() => {
    if (!invite || !cloud) return;
    let on = true;
    void net.netPeek(invite).then(r => { if (!on) return; if (r.status === "ok") setFrom(r.name); else { dropNetInvite(); setInvite(""); say(zh ? "这个连接链接已失效，请向对方索取新的链接。" : "That link to connect no longer works. Ask them for a new one."); } }, () => {});
    return () => { on = false; };
  }, [invite, cloud, say, zh]);
  const [code, setCode] = useState("");
  const [reply, setReply] = useState("");
  const wsId = cloud?.wsId ?? "";
  const load = useCallback(async () => { if (!wsId) return; try { setSt(await net.netList(wsId)); } catch { setSt(null); } }, [wsId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const on = () => void load(); window.addEventListener("placetta:network", on); return () => window.removeEventListener("placetta:network", on); }, [load]);
  const changed = () => { window.dispatchEvent(new Event("placetta:network")); };
  const err = (e: unknown) => say((e as Error).message);
  const owner = !!cloud?.owner;

  const share = async () => {
    if (!cloud) { say(zh ? "登录后即可连接 Odelia。" : "Sign in to connect Odelia with another business."); return; }
    if (!owner) { say(zh ? "只有所有者可以分享连接链接。" : "Only an owner can share a link to connect."); return; }
    if (pin.locked) { pin.guard(() => void share()); return; }
    setBusy(true);
    try {
      const r = await net.netInvite(wsId);
      setSheet({ kind: "link", url: net.netLink(r.token, location.origin), expires: r.expires_at });
      void load();
    } catch (e) { err(e); }
    setBusy(false);
  };
  const accept = async (token: string) => {
    if (!cloud) return;
    if (!owner) { say(zh ? "只有所有者可以连接。请让企业所有者打开这个链接。" : "Only an owner can connect. Ask an owner of this business to open the link."); return; }
    if (pin.locked) { pin.guard(() => void accept(token)); return; }
    setBusy(true);
    try {
      const r = await net.netAccept(wsId, token);
      dropNetInvite(); setInvite(""); setCode(""); setSheet(null);
      say(zh ? `Odelia 已与${r.name}连接。` : `Odelia is connected with ${r.name}.`);
      await load(); changed();
    } catch (e) { err(e); if ((e as { code?: string }).code === "P0002") { dropNetInvite(); setInvite(""); } }
    setBusy(false);
  };
  const disconnect = (p: net.NetPeer) => {
    if (!window.confirm(zh ? `断开与${p.name}的连接？双方的 Odelia 将不再读取对方的任何信息。` : `Disconnect from ${p.name}? Neither Odelia will read anything of the other's.`)) return;
    pin.guard(() => void net.netDisconnect(p.link_id).then(() => { say(zh ? "已断开" : "Disconnected"); changed(); return load(); }, err));
  };
  const setShare = (on: boolean) => pin.guard(() => void net.netSettings(wsId, on).then(() => { say(on ? (zh ? "已开启共享计划" : "Your plan is shared with connected Odelias") : (zh ? "已停止共享计划" : "Your plan is no longer shared")); changed(); return load(); }, err));
  const answer = async (a: net.NetAsk, status: "shared" | "declined") => {
    setBusy(true);
    try { await net.netAnswer(a.id, status, status === "shared" ? reply : ""); setSheet(null); setReply(""); say(status === "shared" ? (zh ? "已共享回复" : "Answer shared") : (zh ? "已拒绝" : "Declined")); await load(); }
    catch (e) { err(e); }
    setBusy(false);
  };

  const peers = st?.peers ?? [];
  const asks = peers.flatMap(p => p.asks_in.filter(a => a.status === "open").map(a => ({ p, a })));
  return (
    <Group id="network" title={B("Odelia Network", "Odelia 网络")}
      note={B("Connect with a business you trust and your Odelias can work together. By default, Odelia can coordinate shared plans and asks for your approval before sharing other private information.",
        "与您信任的企业连接，双方的 Odelia 就能协同工作。默认情况下，Odelia 可以协调共享计划，共享其他私密信息前会先征得您的批准。")}>
      <NetArt />
      <p className="net-fine">{zh ? "Odelia 之间的互动也取决于对方企业的设置。" : "Interactions between Odelias depend on the other business's settings. "}<button type="button" className="net-more" onClick={() => setSheet({ kind: "learn" })}>{zh ? "了解更多" : "Learn more"}</button>{zh ? "" : "."}</p>
      <button type="button" className="net-go" onClick={() => void share()} disabled={busy}>{zh ? "分享连接链接" : "Share a link to connect"}</button>

      {invite && cloud && (
        <div className="net-invite" role="status">
          <span><b>{from ? (zh ? `${from}邀请您的 Odelia 连接` : `${from} invited your Odelia to connect`) : (zh ? "有企业邀请您的 Odelia 连接" : "A business invited your Odelia to connect")}</b><small>{owner ? (zh ? "连接后，双方的 Odelia 可以协调共享计划。" : "Once connected, your Odelias can coordinate shared plans.") : (zh ? "只有所有者可以连接。" : "Only an owner can connect.")}</small></span>
          <span className="net-acts">
            <Btn onClick={() => { dropNetInvite(); setInvite(""); }}>{zh ? "暂不" : "Not now"}</Btn>
            {owner && <Btn kind="ink" disabled={busy} onClick={() => void accept(invite)}>{zh ? "连接" : "Connect"}</Btn>}
          </span>
        </div>
      )}

      {asks.length > 0 && (
        <ul className="sg-list net-list" aria-label={zh ? "对方的请求" : "Asks from connected Odelias"}>
          {asks.map(({ p, a }) => (
            <li key={a.id} className="sg-row">
              <span className="sg-tx"><b>{zh ? `${p.name}的 Odelia 提出请求` : `${p.name}'s Odelia asks`}</b><small>{a.body}</small></span>
              <span className="sg-r">{owner ? <Btn kind="ink" onClick={() => { setReply(""); setSheet({ kind: "answer", peer: p, ask: a }); }}>{zh ? "回复" : "Answer"}</Btn> : <em className="lock">{zh ? "由所有者回复" : "An owner answers"}</em>}</span>
            </li>
          ))}
        </ul>
      )}

      {peers.length > 0 && (
        <ul className="sg-list net-list" aria-label={zh ? "已连接" : "Connected"}>
          {peers.map(p => (
            <li key={p.link_id} className="sg-row">
              <span className="net-face"><CloudSvg size={30} still /></span>
              <span className="sg-tx"><b>{p.name}</b><small>{zh ? `${fmtDay(p.since, lang, true)} 起连接，${p.sharing ? "对方共享计划" : "对方未共享计划"}` : `Connected since ${fmtDay(p.since, lang, true)}, ${p.sharing ? "sharing their plan" : "not sharing their plan"}`}</small></span>
              <span className="sg-r">{owner && <Btn kind="warm" guard onClick={() => disconnect(p)}>{zh ? "断开" : "Disconnect"}</Btn>}</span>
            </li>
          ))}
        </ul>
      )}

      {cloud && st && (
        <ul className="sg-list net-list">
          <li className="sg-row">
            <span className="sg-tx"><b>{zh ? "与已连接的 Odelia 共享计划" : "Share your plan with connected Odelias"}</b><small>{zh ? "门店、阶段和每项执照的状态与日期。不含编号、费用、文件或人员信息。" : "Your stores, their stage, and each license's status and dates. Never numbers, fees, documents or people."}</small></span>
            <span className="sg-r"><Toggle on={st.share_plans} set={setShare} disabled={!owner} label={zh ? "共享计划" : "Share your plan"} /></span>
          </li>
          {owner && st.invites.map(i => (
            <li key={i.id} className="sg-row">
              <span className="sg-tx"><b>{zh ? `链接 ${i.prefix}` : `Link ${i.prefix}`}</b><small>{zh ? `未使用，${fmtDay(i.expires_at, lang)} 前有效，只能使用一次` : `Not opened yet. Works once, until ${fmtDay(i.expires_at, lang)}`}</small></span>
              <span className="sg-r"><Btn kind="warm" onClick={() => void net.netRevokeInvite(i.id).then(load, err)}>{zh ? "取消" : "Cancel"}</Btn></span>
            </li>
          ))}
        </ul>
      )}
      {cloud && owner && <p className="net-fine left"><button type="button" className="net-more" onClick={() => setSheet({ kind: "join" })}>{zh ? "收到了其他企业的链接？" : "Have a link from another business?"}</button></p>}

      {sheet?.kind === "link" && (
        <SetSheet title={zh ? "连接链接" : "Your link to connect"} sub={zh ? `发给您信任的企业。对方所有者打开后即可连接。只能使用一次，${fmtDay(sheet.expires, lang)} 前有效。` : `Send it to a business you trust. Their owner opens it to connect. It works once, until ${fmtDay(sheet.expires, lang)}.`} onClose={() => setSheet(null)}>
          <div className="sst-form">
            <code className="sg-code wrap">{sheet.url}</code>
            <div className="sst-act">
              {typeof navigator !== "undefined" && "share" in navigator && <Btn onClick={() => void navigator.share({ title: "Odelia Network", text: zh ? "连接我们的 Odelia" : "Connect our Odelias on Placetta", url: sheet.url }).catch(() => {})}>{zh ? "分享…" : "Share..."}</Btn>}
              <Btn kind="ink" onClick={() => void copyText(sheet.url).then(ok => say(ok ? (zh ? "链接已复制" : "Link copied") : (zh ? "请选择并复制链接" : "Select the link to copy it")))}>{zh ? "复制链接" : "Copy link"}</Btn>
            </div>
          </div>
        </SetSheet>
      )}
      {sheet?.kind === "join" && (
        <SetSheet title={zh ? "使用其他企业的链接" : "Use a link from another business"} sub={zh ? "粘贴对方发给您的链接。" : "Paste the link they sent you."} onClose={() => setSheet(null)}>
          <form className="sst-form" onSubmit={e => { e.preventDefault(); const t = net.netToken(code); if (!t) { say(zh ? "这不是有效的连接链接。" : "That isn't a link to connect."); return; } void accept(t); }}>
            <input autoComplete="off" value={code} onChange={e => setCode(e.target.value)} placeholder={zh ? "连接链接" : "Link to connect"} aria-label={zh ? "连接链接" : "Link to connect"} />
            <div className="sst-act"><button type="submit" className="sbtn ink" disabled={busy || !code.trim()}>{zh ? "连接" : "Connect"}</button></div>
          </form>
        </SetSheet>
      )}
      {sheet?.kind === "answer" && (
        <SetSheet title={zh ? `回复${sheet.peer.name}` : `Answer ${sheet.peer.name}`} sub={sheet.ask.body} onClose={() => setSheet(null)}>
          <form className="sst-form" onSubmit={e => { e.preventDefault(); void answer(sheet.ask, "shared"); }}>
            <textarea rows={4} maxLength={1000} value={reply} onChange={e => setReply(e.target.value)} placeholder={zh ? "只写您愿意共享的内容" : "Write only what you're happy to share"} aria-label={zh ? "回复" : "Answer"} />
            <div className="sst-act">
              <button type="button" className="sbtn quiet" disabled={busy} onClick={() => void answer(sheet.ask, "declined")}>{zh ? "拒绝" : "Decline"}</button>
              <button type="submit" className="sbtn ink" disabled={busy || !reply.trim()}>{zh ? "共享回复" : "Share answer"}</button>
            </div>
          </form>
        </SetSheet>
      )}
      {sheet?.kind === "learn" && (
        <SetSheet title="Odelia Network" onClose={() => setSheet(null)}>
          <div className="sst-form net-learn">
            {(zh ? [
              ["连接谁", "加盟总部或品牌、房东、一起开店的合作伙伴、您的加盟商。一方所有者分享链接，另一方所有者打开后即连接。"],
              ["默认共享什么", "双方的 Odelia 可以读取对方的共享计划：门店、阶段，以及每项执照的名称、签发机构、状态和日期，用来协调开业、检查和续期。"],
              ["从不共享什么", "执照编号、费用、文件、表格内容、人员、登录信息和对话。"],
              ["其他信息", "Odelia 会先请您批准再发出请求；对方只有所有者可以回复或拒绝。"],
              ["对方的设置", "对方可以关闭共享计划，此时您的 Odelia 只能通过请求获取信息。任何一方的所有者都可以随时断开。"],
            ] : [
              ["Who you connect with", "Your franchisor or brand, your landlord, a partner opening a store with you, your franchisees. One owner shares a link; an owner of the other business opens it, and you're connected."],
              ["What's shared by default", "Each Odelia reads the other's shared plan: the stores, their stage, and each license's name, agency, status and dates, to line up openings, inspections and renewals."],
              ["What's never shared", "License numbers, fees, documents, form answers, people, logins and chats."],
              ["Anything else", "Odelia asks for your approval before she sends an ask, and only an owner on the other side can answer or decline it."],
              ["The other business's settings", "They can turn off sharing their plan; then your Odelia can only ask. Either owner can disconnect at any time."],
            ]).map(([h, t]) => <p key={h}><b>{h}</b><br />{t}</p>)}
          </div>
        </SetSheet>
      )}
    </Group>
  );
}

/** Keeps this workspace's shared plan current for connected Odelias, a few seconds after it changes, only while it's
 *  connected and sharing (the database keeps nothing otherwise). Mounted once in the app, like TrustSync. */
export function NetworkSync() {
  const { ws, cloud } = useApp();
  const sent = useRef("");
  // whether to publish: sharing is on and something is connected, or a link is out (so the plan is there the moment
  // they connect); looked at again every 10 minutes, since the other side connecting changes it
  const on = useRef<{ yes: boolean; at: number } | null>(null);
  const [tick, bump] = useState(0);
  useEffect(() => { const k = () => { on.current = null; sent.current = ""; bump(n => n + 1); }; window.addEventListener("placetta:network", k); return () => window.removeEventListener("placetta:network", k); }, []);
  useEffect(() => {
    if (!cloud || cloud.viewer) return;
    let stop = false;
    const t = setTimeout(async () => {
      try {
        if (!on.current || Date.now() - on.current.at > 6e5) { const s = await net.netList(cloud.wsId); on.current = { yes: s.share_plans && (s.peers.length > 0 || s.invites.length > 0), at: Date.now() }; }
        if (!on.current.yes || stop) return;
        const today = daysFromNow(0);
        const stores = (ws.stores ?? []).slice(0, 60).map(s => trustSnapshot(ws, s.id, today)).filter((s): s is NonNullable<typeof s> => !!s);
        const plan = { stores };
        const key = JSON.stringify(plan);
        if (key === sent.current) return;
        await net.netPublish(cloud.wsId, plan);
        sent.current = key;
      } catch { /* the next change tries again */ }
    }, 4000);
    return () => { stop = true; clearTimeout(t); };
  }, [ws, cloud, tick]);
  return null;
}
