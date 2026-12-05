import { useState } from "react";
import { DoneBot } from "../Bot";
import { B, type Bi } from "../model";
import type { Lang } from "../i18n";
import { I } from "../ui";
import * as api from "./api";
import "./paywall.css";

/* Early access (the founder, Dec 5, with Abridge's screen beside ours: "Thanks for your interest! Abridge is currently
   in early access. If you have a promotional code, enter it below to skip the line and get started today! ... Don't
   have an access code? Join the Waitlist").

   After the email link, someone new to Placetta (no workspace, no invite, not staff, not let in) reads that Placetta is
   in early access: an access code lets them in now, or they join the waitlist with an optional line about what they're
   opening. On the waitlist they're told where they stand and that signing in again with this email lets them straight
   in once there's room: nothing is promised that a person has to remember to do. The database holds the same line
   (migration 20261205030000_early_access, public.create_workspace); this screen is the way through it. Off until the
   founder turns early access on (app_settings.early_access). */

export function EarlyAccess({ lang, email, waitlisted, onIn, onSignOut }: { lang: Lang; email: string; waitlisted: boolean; onIn: () => void; onSignOut: () => void }) {
  const L = (x: Bi) => x[lang];
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [waiting, setWaiting] = useState<{ ahead: number } | null>(waitlisted ? { ahead: -1 } : null);
  const [asking, setAsking] = useState(false);

  const redeem = async () => {
    if (!code.trim()) { setErr(L(B("Enter your access code.", "请输入邀请码。"))); return; }
    setBusy(true); setErr("");
    const r = await api.redeemAccessCode(code);
    setBusy(false);
    if (r.ok) { onIn(); return; }
    setErr(r.reason === "too_many" ? L(B("Too many codes tried. Try again in an hour.", "尝试次数过多，请一小时后再试。"))
      : L(B("That code isn't valid, or it has been used.", "邀请码无效或已被使用。")));
  };
  const join = async () => {
    setBusy(true); setErr("");
    const r = await api.joinWaitlist(note, lang);
    setBusy(false);
    if (r.ok) { setCode(""); setWaiting({ ahead: r.ahead }); } else setErr(L(B("That didn't go through. Try again.", "未能提交，请重试。")));
  };

  if (waiting) return (
    <div className="gate-card verified early" data-early="waiting">
      <span className="vf-bot"><DoneBot size={92} /></span>
      <h1>{L(B("You're on the waitlist", "您已加入候补名单"))}</h1>
      <p className="vf-acct" title={email}><I.check /><span className="vf-mail">{email}</span></p>
      <p className="gate-sub vf-next">{waiting.ahead > 0
        ? L(B(`${waiting.ahead.toLocaleString("en-US")} ${waiting.ahead === 1 ? "person is" : "people are"} ahead of you. When there's room, sign in with this email and you'll go straight in.`, `您前面还有 ${waiting.ahead} 位。有名额时，用这个邮箱登录即可直接进入。`))
        : L(B("When there's room, sign in with this email and you'll go straight in.", "有名额时，用这个邮箱登录即可直接进入。"))}</p>
      <form className="ea-form" onSubmit={e => { e.preventDefault(); void redeem(); }}>
        <label className="sr" htmlFor="ea-code-2">{L(B("Access code", "邀请码"))}</label>
        <div className="ea-row">
          <input id="ea-code-2" value={code} onChange={e => setCode(e.target.value)} placeholder={L(B("Got a code? Enter it", "有邀请码？请输入"))} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} />
          <button type="submit" className="sbtn line" disabled={busy}>{L(B("Redeem", "兑换"))}</button>
        </div>
      </form>
      {err && <p className="gate-err" role="alert">{err}</p>}
      <button type="button" className="lnk vf-out" onClick={onSignOut}>{L(B("Sign out", "退出登录"))}</button>
    </div>
  );

  return (
    <div className="gate-card verified early" data-early="ask">
      <span className="vf-bot"><DoneBot size={92} /></span>
      <h1>{L(B("Thanks for your interest", "感谢您的关注"))}</h1>
      <p className="gate-sub vf-next">{L(B("Placetta is in early access. If you have an access code, enter it below to skip the line and get started today.", "快哉目前处于抢先体验阶段。如果您有邀请码，请在下方输入，即可跳过排队，今天就开始。"))}</p>
      <form className="ea-form" onSubmit={e => { e.preventDefault(); void redeem(); }}>
        <label className="sr" htmlFor="ea-code">{L(B("Access code", "邀请码"))}</label>
        <input id="ea-code" value={code} onChange={e => setCode(e.target.value)} placeholder={L(B("Access code", "邀请码"))} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} autoFocus />
        <button type="submit" className="sbtn ink wide" disabled={busy}>{L(B("Redeem code", "兑换邀请码"))}</button>
      </form>
      {err && <p className="gate-err" role="alert">{err}</p>}
      <p className="ea-or">{L(B("Don't have an access code?", "没有邀请码？"))}</p>
      {asking
        ? <form className="ea-form" onSubmit={e => { e.preventDefault(); void join(); }}>
            <label className="sr" htmlFor="ea-note">{L(B("What you're opening (optional)", "您要开什么店（可选）"))}</label>
            <input id="ea-note" value={note} onChange={e => setNote(e.target.value)} placeholder={L(B("What you're opening, and where (optional)", "您要开什么店、开在哪里（可选）"))} maxLength={300} autoFocus />
            <button type="submit" className="sbtn line wide" disabled={busy}>{L(B("Join the waitlist", "加入候补名单"))}</button>
          </form>
        : <button type="button" className="sbtn line wide" disabled={busy} onClick={() => setAsking(true)}>{L(B("Join the waitlist", "加入候补名单"))}</button>}
      <p className="ea-acct">{L(B("Signed in as ", "当前账号："))}<b title={email}>{email}</b></p>
      <button type="button" className="lnk vf-out" onClick={onSignOut}>{L(B("Not you? Sign out", "不是您？退出登录"))}</button>
    </div>
  );
}
