import { useState } from "react";
import { B, type Bi } from "../model";
import type { Lang } from "../i18n";
import * as api from "./api";
import { GateBot } from "./GateBot";
import { EmailFix } from "./EmailFix";
import { fixEmail, okEmail, tidyEmail } from "../emailFix.ts";

/* Someone who signed in by phone has no email on file, and deadlines, renewals and receipts go by email. Asked once,
   right after the first sign-in (src/cloud/Root.tsx); "Not now" is kept on this device. */
export function AddEmail({ lang, onDone, onSkip }: { lang: Lang; onDone: () => void; onSkip: () => void }) {
  const L = (x: Bi) => x[lang];
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [asked, setAsked] = useState("");
  const save = async () => {
    const to = tidyEmail(email), fix = fixEmail(to); if (to !== email) setEmail(to);
    if (fix && (asked !== to || fix.sure)) { setAsked(to); setErr(""); return; }
    if (!okEmail(to)) { setErr(L(B("Enter your email.", "请输入邮箱。"))); return; }
    setBusy(true); setErr("");
    try { if ((await api.addEmail(to)).sent) { setSent(true); setBusy(false); } else onDone(); }
    catch (e) {
      const x = e as api.ApiError;
      setErr(x.code === "exists" ? L(B("That email already has a Placetta account. Use another, or sign out and sign in with it.", "该邮箱已有快哉账户。请换一个邮箱，或退出后用该邮箱登录。"))
        : x.code === "bad_email" ? L(B("That email doesn't look right.", "邮箱格式不正确。"))
        : x.code === "rate_limited" ? L(B("Too many tries. Wait a minute, then try again.", "尝试次数过多，请稍候再试。")) : x.message);
      setBusy(false);
    }
  };
  return (
    <div className="gate-card">
      <div className="gate-bot"><GateBot /></div>
      <h1>{sent ? L(B("Check your email.", "请查收邮件。")) : L(B("Where should we email you?", "通知发到哪个邮箱？"))}</h1>
      <p className="gate-sub">{sent ? L(B(`Open the link we sent to ${email.trim()} to confirm it. You can keep going meanwhile.`, `请打开发送至 ${email.trim()} 的链接完成确认。您可以先继续使用。`))
        : L(B("Renewal deadlines and receipts go by email, so none is missed.", "续期提醒和收据会发到邮箱，避免错过。"))}</p>
      {sent ? <button type="button" className="sbtn ink wide" autoFocus onClick={onDone}>{L(B("Continue", "继续"))}</button> : (
        <form noValidate onSubmit={e => { e.preventDefault(); void save(); }}>
          <label className="sr" htmlFor="gate-add-email">{L(B("Email", "邮箱"))}</label>
          <input id="gate-add-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" autoFocus />
          <EmailFix value={email} lang={lang} now={!!asked && asked === email} onFix={setEmail} onAsked={setAsked} />
          <button type="submit" className="sbtn ink wide" disabled={busy}>{busy ? "…" : L(B("Continue", "继续"))}</button>
          <button type="button" className="sbtn quiet wide" disabled={busy} onClick={onSkip}>{L(B("Not now", "暂不填写"))}</button>
        </form>
      )}
      {err && <p className="gate-err" role="alert">{err}</p>}
    </div>
  );
}
