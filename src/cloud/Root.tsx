import { nOf } from "../count.ts";
import { takeNetInvite } from "./networkApi";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ZhButtons } from "../hant";
import { GateBot } from "./GateBot";
import { UPDATED } from "../legalVersion.ts";
import { Logo } from "../Logo";
import { Menu, Select } from "../uiBase";
import { B, type Bi } from "../model";
import type { Lang } from "../i18n";
import * as api from "./api";
import { ApacGlobe } from "./ApacGlobe";
import { humanErrorCode, humanErrorHint, prepareHuman } from "./human";
import { normalize, type CloudSession } from "./session";
import { readHandoff } from "./handoff";
import { hqDoor, invite, noteInvite, readFranchise, shutDoor } from "./franchise";
import { EmailFix } from "./EmailFix";
import { fixEmail, okEmail as goodEmail, tidyEmail } from "../emailFix.ts";
import { TwoStepCode } from "./TwoStep";
import { AgeGate, AgeRefused } from "./AgeGate";
import { applyTheme, readTheme } from "../theme";
import type { HqRow } from "../hq";
import { captureStart, clearStart, peekStart, pendingStart, type StartPeek } from "./textStart";
import { capturePaid, clearPaid, openPaid, peekPaid, pendingPaid, type PaidPeek } from "./paidStart";
import { captureRef, embedLine } from "../referral";
import { partnerMe } from "./partnersApi";
import { captureMcpAuth, pendingMcpAuth } from "./mcpRequest";
import { landingWorkspace } from "./link";
import { ahead, app, hq, later, partners, withStyles } from "./later";
import { askAll, room } from "./askAll";

/* Sign-in is its own small download (docs/LESSONS.md, 2026-12-23): this file and what it imports. Everything after it
   (onboarding, the paywall, the workspace itself, and the filing engine they share) is one more, src/cloud/After.tsx,
   asked for at once when someone is already signed in or came with a plan, and otherwise while they type. Nothing here
   may import from src/plan, src/forms, src/ui.tsx or src/App.tsx; `npm run test:startup` holds the size. */
const App = lazy(app);
const PlanFirst = lazy(() => later().then(m => ({ default: m.PlanFirst })));
const ClaimStart = lazy(() => later().then(m => ({ default: m.ClaimStart })));
const Onboard = lazy(() => later().then(m => ({ default: m.Onboard })));
const HqHome = lazy(() => hq().then(m => ({ default: m.HqHome })));
const PartnerHome = lazy(() => partners().then(m => ({ default: m.PartnerHome })));
const McpConsent = lazy(() => later().then(m => ({ default: m.McpConsent })));
const Verified = lazy(() => later().then(m => ({ default: m.Verified })));
const Paywall = lazy(() => later().then(m => ({ default: m.Paywall })));
const EarlyAccess = lazy(() => later().then(m => ({ default: m.EarlyAccess })));
const AddEmail = lazy(() => later().then(m => ({ default: m.AddEmail })));
const LegalText = lazy(withStyles(() => import("./LegalText")));

/* Signed-in Placetta: sign in with Google, Microsoft or an email code, then two-step sign-in if it's on.
   Invites to a teammate's workspace are accepted on sign-in. New businesses start with onboarding (and the filing
   authorization); the workspace, files and the audit trail live in the account. A business that texted Odelia to
   start opens the link from her reply: the plan she texted is claimed here after sign-in (ClaimStart). */

const readLang = (): Lang => { try { const v = localStorage.getItem("placetta-lang") ?? localStorage.getItem("placetta-agent-lang"); if (v === "en" || v === "zh") return v; } catch { /* blocked */ } return navigator.language?.toLowerCase().startsWith("zh") ? "zh" : "en"; };
const lastWs = { get: () => { try { return localStorage.getItem("placetta-ws") ?? ""; } catch { return ""; } }, set: (v: string) => { try { localStorage.setItem("placetta-ws", v); } catch { /* blocked */ } } };
/** The workspace to open next (src/cloud/link.ts landingWorkspace): the one a link names, else the last one opened here.
 *  Read at each step before the workspace opens (setting a password, the age question, two-step), so an invited person
 *  lands in the workspace they were invited to. */
/** Sent here to make an account and pay inside, when the website's pay page couldn't open Stripe (site/start.js): straight to
 *  that. The plan they came from isn't shown again, because its button leads back to the pay page. */
const toAccount = () => /[?&]account=1\b/.test(location.search) || hqDoor();
const wanted = () => { try { return landingWorkspace(location.search, lastWs.get()); } catch { return lastWs.get(); } };

const SKIP_EMAIL = "placetta-no-email";
const emailSkipped = (uid: string) => { try { return localStorage.getItem(SKIP_EMAIL) === uid; } catch { return false; } };

/** The one-time code from AWS Marketplace's fulfillment URL (#aws_link=...), taken out of the address as soon as this
 *  module loads and kept in this tab until a workspace owner links it (sign-in may come first). */
function awsLinkCode(): string | null {
  const m = /^#aws_link=([A-Za-z0-9_-]{43})$/.exec(location.hash);
  try {
    if (m) { sessionStorage.setItem("placetta-aws-link", m[1]); history.replaceState(null, "", location.pathname + location.search); }
    return sessionStorage.getItem("placetta-aws-link");
  } catch { return m?.[1] ?? null; }
}
if (typeof location !== "undefined") awsLinkCode();
// back from Stripe with a store plan paid on the website (?paid=): kept across sign-up (src/cloud/paidStart.ts)
if (typeof location !== "undefined" && !api.PREVIEW) capturePaid();
// Odelia Network's link to connect (#odelia=…): kept across sign-in for Settings, Odelia Network (src/OdeliaNetwork.tsx)
if (typeof location !== "undefined") takeNetInvite();

function Frame({ lang, setLang, children }: { lang: Lang; setLang: (l: Lang) => void; children: React.ReactNode }) {
  const [doc, setDoc] = useState<string | null>(null);
  useEffect(() => {
    const on = (e: Event) => setDoc((e as CustomEvent<string>).detail);
    window.addEventListener("placetta:doc", on);
    return () => window.removeEventListener("placetta:doc", on);
  }, []);
  return (
    <div className="gate lg">
      <header className="gate-top">
        {api.PREVIEW ? <Logo lang={lang} height={18} /> : <a href="/" className="gate-home" aria-label="Placetta home"><Logo lang={lang} height={18} /></a>}
        <div className="lang" role="group" aria-label="Language">
          <button type="button" data-lang="en" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
          <ZhButtons lang={lang} setLang={setLang} />
        </div>
      </header>
      <main className="gate-main">{children}</main>
      {doc && <Suspense fallback={null}><LegalText id={doc} lang={lang} onClose={() => setDoc(null)} /></Suspense>}
    </div>
  );
}

const GoogleMark = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
);
const MicrosoftMark = () => (
  <svg width="15" height="15" viewBox="0 0 23 23" aria-hidden="true"><path fill="#F35325" d="M1 1h10v10H1z"/><path fill="#81BC06" d="M12 1h10v10H12z"/><path fill="#05A6F0" d="M1 12h10v10H1z"/><path fill="#FFBA08" d="M12 12h10v10H12z"/></svg>
);

const HELP_URL = api.PREVIEW ? "https://placetta.com/help/#sign-in" : "/help/#sign-in";
const openDoc = (id: string) => window.dispatchEvent(new CustomEvent("placetta:doc", { detail: id }));

/** The clickwrap: an unchecked box that must be checked to go on, with links that open the documents right here.
 *  Checking it is the assent (Berman v. Freedom Financial; Meyer v. Uber); the app records it with the version.
 *  ask: the button was pressed before the box was checked. The button is never dead (docs/LESSONS.md, 2026-12-23): the box
 *  says what it waits for, and checking it goes on with what the button does. */
export function TermsCheck({ id, lang, checked, ask, onChange, onDoc }: { id: string; lang: Lang; checked: boolean; ask?: boolean; onChange: (v: boolean) => void; onDoc: (doc: string) => void }) {
  const L = (x: Bi) => x[lang];
  const link = (doc: string, label: Bi) => <button type="button" className="lnk" onClick={e => { e.preventDefault(); e.stopPropagation(); onDoc(doc); }}>{L(label)}</button>;
  const wait = !!ask && !checked;
  useEffect(() => { if (wait) { const box = document.getElementById(id); box?.focus({ preventScroll: true }); box?.scrollIntoView?.({ block: "center", behavior: "smooth" }); } }, [wait, id]);
  return (<>
    <div className={"terms-check" + (checked ? " on" : "") + (wait ? " ask" : "")}>
      <input id={id} type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} aria-labelledby={`${id}-text`} aria-invalid={wait} aria-describedby={wait ? `${id}-ask` : undefined} />
      <span id={`${id}-text`}><label htmlFor={id}>{L(B("I agree to the ", "我同意"))}</label>{link("terms", B("Terms of Service", "《服务条款》"))}{L(B(" and ", "和"))}{link("privacy", B("Privacy Policy", "隐私政策"))}<label htmlFor={id}>{L(B(", including individual arbitration of disputes (you can opt out within 30 days).", "，包括以个别仲裁方式解决争议（可在 30 天内选择退出）。"))}</label></span>
    </div>
    {wait && <p className="terms-ask" id={`${id}-ask`} role="alert">{L(B("Tick the box to agree, and you go right on.", "勾选即表示同意，随后直接继续。"))}</p>}
  </>);
}

/** The Filing Authorization a new workspace grants, stated beside the button that creates it. */
export function FilingAuthNote({ lang, onDoc }: { lang: Lang; onDoc: (doc: string) => void }) {
  const L = (x: Bi) => x[lang];
  return <p>{L(B("Filing Authorization: by creating the workspace, you grant Placetta the ", "申报授权：创建工作区即表示您授予快哉"))}<button type="button" className="lnk" onClick={() => onDoc("authorization")}>{L(B("Filing Authorization", "《申报授权书》"))}</button>{L(B(". It authorizes Placetta to prepare applications for this business and to submit the ones you approve, as its authorized agent for that limited purpose. You confirm you have authority to act for the business.", "所述权限：授权快哉为本企业准备申请，并作为该有限目的的授权代理人提交您批准的申请。您确认有权代表本企业行事。"))}</p>;
}

/* A drawn flag for each region (founder, 2026-12-01: "give a flag for region icon for each, drawn is also ok"). */
function RegionFlag({ id }: { id: string }) {
  // Asia Pacific has no flag of its own: it gets its own icon, a small desk globe turned to the region
  if (id === "ap") return <ApacGlobe className="rg-flag rg-globe" />;
  const clip = `rf-${id}`;
  const star = (cx: number, cy: number, r: number, fill = "#fff") => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} />;
  return (
    <svg className="rg-flag" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <clipPath id={clip}><rect x="0" y="2" width="16" height="12" rx="2" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        {id === "us" && <>
          <rect x="0" y="2" width="16" height="12" fill="#fff" />
          {[0, 1, 2, 3, 4, 5, 6].map(i => <rect key={i} x="0" y={2 + i * (24 / 13)} width="16" height={12 / 13} fill="#B22234" />)}
          <rect x="0" y="2" width="7" height={12 * 7 / 13} fill="#3C3B6E" />
          {[1.4, 3.5, 5.6].flatMap(x => [3.6, 5.2, 6.8].map(y => star(x, y, .42)))}
        </>}
        {id === "eu" && <>
          <rect x="0" y="2" width="16" height="12" fill="#003399" />
          {Array.from({ length: 12 }, (_, i) => star(8 + 3.5 * Math.sin(i * Math.PI / 6), 8 - 3.5 * Math.cos(i * Math.PI / 6), .55, "#FFCC00"))}
        </>}
        {id === "au" && <>
          <rect x="0" y="2" width="16" height="12" fill="#012169" />
          <svg x="0" y="2" width="8" height="6" viewBox="0 0 8 6" preserveAspectRatio="none">
            <path d="M0 0l8 6M8 0L0 6" stroke="#fff" strokeWidth="1.2" /><path d="M0 0l8 6M8 0L0 6" stroke="#C8102E" strokeWidth=".5" />
            <path d="M4 0v6M0 3h8" stroke="#fff" strokeWidth="2" /><path d="M4 0v6M0 3h8" stroke="#C8102E" strokeWidth="1.1" />
          </svg>
          {star(4, 11.2, .95)}{star(12, 4.4, .6)}{star(14, 6.8, .6)}{star(12, 12, .6)}{star(10.3, 8, .6)}{star(12.9, 9, .35)}
        </>}
      </g>
    </svg>
  );
}

/* Region: where the account and its data live. One region today; the others show as not available yet. */
function RegionPick({ lang }: { lang: Lang }) {
  const L = (x: Bi) => x[lang];
  const regions:{ id: string; code: string; label: Bi; on: boolean }[] = [
    { id: "us", code: "US", label: B("United States", "美国"), on: true },
    { id: "eu", code: "EU", label: B("Europe", "欧洲"), on: false },
    { id: "ap", code: "APAC", label: B("Asia Pacific", "亚太"), on: false },
    { id: "au", code: "AU", label: B("Australia", "澳大利亚"), on: false },
  ];
  const cur = regions.find(r => r.id === api.REGION.id) ?? regions[0];
  return (
    <div className="region">
      <span className="rg-k" aria-hidden="true">{L(B("Data stored in", "数据存储于"))}</span>
      <Menu kind="listbox" label={L(B("Region", "区域"))} buttonClass="sel sm" buttonLabel={`${L(B("Data stored in", "数据存储于"))}: ${L(cur.label)}`} button={<><RegionFlag id={cur.id} />{cur.code}</>}
        items={regions.map(r => ({ key: r.id, label: r.code, icon: <RegionFlag id={r.id} />, picked: r.id === cur.id, disabled: !r.on, title: r.on ? L(r.label) : `${L(r.label)}: ${L(B("not available yet", "暂未开放"))}` }))} />
    </div>
  );
}

/** Google sign-in can't load in mainland China without a VPN (its pages are blocked there), so its button is left out
    for browsers on mainland time; email sign-in works there. */
const mainland = (() => { try { return /^Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Kashgar)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch { return false; } })();
function SignIn({ lang, start, note, paid, onPlan }: { lang: Lang; start?: StartPeek | null; note?: string; paid?: PaidPeek | null;
  /** someone new, with nothing to sign in to: their plan first (src/cloud/After.tsx, PlanFirst) */ onPlan?: () => void }) {
  const L = (x: Bi) => x[lang];
  // on the sign-in screen: the rest comes while they type, so it's here when they're in
  useEffect(() => { const t = setTimeout(() => { void ahead(); }, 1200); return () => clearTimeout(t); }, []);
  const [hand] = useState(readHandoff);
  // the line someone arrived with (a partner's plan box, or a link an AI assistant gave them: ?line=): say their plan
  // is waiting, so the sign-in screen isn't the first thing that forgets what they came for
  const [came] = useState(() => (hand ? "" : embedLine()));
  // a franchisor from placetta.com/franchise: what's inside is headquarters, with the stores it came with
  const [brandHq] = useState(() => (hqDoor() ? { list: readFranchise() } : null));
  // their email is known: they gave it on the website, or to Stripe with the payment. Someone who did is new here nearly
  // every time, so the first thing asked is a password; an address that has an account says so and turns into signing in.
  const [known] = useState(() => (paid ? paid.email ?? "" : hand?.line ? hand.email : ""));
  const line = (paid ? paid.line : hand?.line) ?? "", opens = !!paid || !!line;   // opens: the workspace opens as soon as they're in
  const [email, setEmail] = useState(known || (hand?.email ?? ""));
  const [step, setStep] = useState<"email" | "password" | "code" | "confirm" | "phone" | "phonecode" | "reset">(known ? "password" : "email");
  const [cc, setCc] = useState("+1");
  const [phone, setPhone] = useState("");
  const e164 = () => cc + phone.replace(/\D/g, "").replace(/^0+/, "");
  // and someone from headquarters' page, or with their brand's invite, is new here too (src/cloud/franchise.ts)
  const [mode, setMode] = useState<"signin" | "create">(known || brandHq || invite() ? "create" : "signin");
  // a company that requires single sign-on: straight to it, as Continue would have
  useEffect(() => { if (known) void api.ssoForEmail(known).then(r => { if (r.required) { setMode("signin"); setStep("email"); } }, () => undefined); }, [known]);
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false), [ask, setAsk] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(note ?? "");
  const [noAccount, setNoAccount] = useState(false);
  const [providers, setProviders] = useState<api.SignInOptions>({ google: false, azure: false, phone: false, saml: false });
  useEffect(() => {
    void api.authProviders().then(setProviders);
    // the human check runs while the person types, so its token is ready when they press the button (src/cloud/human.ts)
    prepareHuman();
  }, []);
  // Supabase refused the call because the human check didn't pass (blocked, slow, or a used token)
  // Cloudflare's own error code, when it gave one, says which kind of failure this is and what to try
  const cfCode = humanErrorCode(), hint = humanErrorHint(cfCode, lang === "zh");
  const captchaMsg = L(B(`We couldn't confirm you're a person.${hint ? ` ${humanErrorHint(cfCode, false)}` : " Wait a moment and try again."}${cfCode ? ` (Cloudflare code ${cfCode})` : ""} If it keeps failing, email support@placetta.com.`,
    `暂时无法确认您是真人操作。${hint ? humanErrorHint(cfCode, true) : "请稍候再试。"}${cfCode ? `（Cloudflare 代码 ${cfCode}）` : ""}如多次失败，请发邮件至 support@placetta.com。`));
  const withProvider = async (p: api.Provider) => {
    setBusy(true); setErr("");
    try { await api.signInWith(p); } catch (e) { setErr((e as api.ApiError).message); setBusy(false); }
  };
  // what a Chinese keyboard or a stray space left is put right; a likely slip is asked about once, under the box (src/
  // emailFix.ts). Pressing again signs in as typed; no new account is made on an address that can't exist (submitPw)
  const [asked, setAsked] = useState("");
  const okEmail = () => {
    const to = tidyEmail(email); if (to !== email) setEmail(to);
    if (!goodEmail(to) && !fixEmail(to)) { setErr(L(B("Enter your work email.", "请输入工作邮箱。"))); return false; }
    if (fixEmail(to) && asked !== to) { setAsked(to); setErr(""); return false; }
    return true;
  };
  const sso = async () => {
    if (!okEmail()) return;
    setBusy(true); setErr("");
    try { await api.signInWithSso(tidyEmail(email)); }
    catch (e) {
      const x = e as api.ApiError;
      setErr(x.code === "sso_none" ? L(B("Single sign-on isn't set up for this email's company yet. Ask your admin, or sign in another way.", "该邮箱所在公司尚未设置单点登录。请联系管理员，或用其他方式登录。")) : x.message);
      setBusy(false);
    }
  };
  const next = async () => {
    if (!okEmail()) return;
    // a company that requires single sign-on: straight to it
    const rule = await api.ssoForEmail(tidyEmail(email));
    if (rule.required) {
      if (rule.method === "saml") { void sso(); return; }
      if (rule.method) { void withProvider(rule.method as api.Provider); return; }
    }
    setErr(""); setNoAccount(false); setPw(""); setStep("password");
  };
  const mailErr = (e: api.ApiError) => e.code === "captcha" ? captchaMsg : e.code === "rate_limited"
    ? L(B("Too many emails were sent just now. Sign in with a password, or try again in an hour.", "刚刚发送的邮件太多。请用密码登录，或一小时后再试。"))
    : /invalid/i.test(e.message) ? L(B("We can't email this address yet. Sign in with a password instead.", "暂时无法向该邮箱发送邮件，请改用密码登录。")) : e.message;
  const submitPw = async (agreed = agree) => {
    if (mode === "create" && pw.length < 8) { setErr(L(B("Use at least 8 characters.", "密码至少 8 位。"))); document.getElementById("gate-pw")?.focus(); return; }
    if (mode === "create" && !agreed) { setErr(""); setAsk(true); return; }
    if (mode === "create" && fixEmail(email)?.sure) { setAsked(tidyEmail(email)); setEmail(tidyEmail(email)); setErr(""); setStep("email"); return; }
    if (mode === "create") { api.termsAgreed.set(UPDATED); if (opens) api.filingAgreed.set(UPDATED); }   // opens: the authorization's note is above this button
    if (!pw) { setErr(L(B("Enter your password.", "请输入密码。"))); return; }
    setBusy(true); setErr(""); setNoAccount(false);
    try {
      if (mode === "signin") await api.signInPassword(email.trim(), pw);
      else { const r = await api.signUpPassword(email.trim(), pw, lang); if (r.confirm) { setStep("confirm"); setBusy(false); return; } }
      // the session change takes it from here
    } catch (e) {
      const x = e as api.ApiError;
      if (x.code === "bad_login") { setErr(L(B("That password doesn't match, or there's no account for this email yet. Invited by your team and never set a password? Choose Email me a code instead.", "密码不正确，或该邮箱尚未注册。如果您是受邀加入、还没设置过密码，请选择“改用邮箱验证码”。"))); setNoAccount(true); }
      else if (x.code === "exists" && known) { setMode("signin"); setPw(""); setErr(paid
        ? L(B("You already have an account with this email. Sign in and your plan opens there. No password yet? Choose Email me a code instead.", "该邮箱已有账户。登录后方案会在那里开通。还没有密码？请选择“改用邮箱验证码”。"))
        : L(B("You already have an account with this email. Sign in with your password, or choose Email me a code instead.", "该邮箱已有账户。请用密码登录，或选择“改用邮箱验证码”。"))); }
      else if (x.code === "exists") { setErr(L(B("An account with this email already exists. Sign in with your password, or, if you were invited and never set one, choose Email me a code instead.", "该邮箱已注册。请用密码登录；如果您是受邀加入、还没设置过密码，请选择“改用邮箱验证码”。"))); setMode("signin"); }
      else if (x.code === "captcha") setErr(captchaMsg);
      else if (x.code === "weak") setErr(L(B("Pick a stronger password: at least 8 characters, not a common one.", "请设置更安全的密码：至少 8 位，避免常见密码。")));
      else setErr(x.message);
      setBusy(false);
    }
  };
  const sendCode = async () => {
    setBusy(true); setErr("");
    try { await api.sendSignIn(email.trim(), lang); setStep("code"); } catch (e) { setErr(mailErr(e as api.ApiError)); }
    setBusy(false);
  };
  const sendReset = async () => {
    if (!okEmail()) { setStep("email"); return; }
    setBusy(true); setErr(""); setNoAccount(false);
    try { await api.sendPasswordReset(email.trim()); setStep("reset"); } catch (e) { setErr(mailErr(e as api.ApiError)); }
    setBusy(false);
  };
  const verify = async () => {
    setBusy(true); setErr("");
    try { await api.verifyCode(email.trim(), code.trim()); } catch (e) { setErr((e as api.ApiError).message); setBusy(false); }
  };
  const sendPhone = async () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 6) { setErr(L(B("Enter your phone number.", "请输入手机号。"))); return; }
    setBusy(true); setErr("");
    try { await api.sendPhoneCode(e164()); setCode(""); setStep("phonecode"); }
    catch (e) {
      const x = e as api.ApiError;
      setErr(x.code === "captcha" ? captchaMsg : x.code === "phone_off" ? L(B("Phone sign-in isn't available yet. Use your email for now.", "手机号登录暂未开通，请先使用邮箱登录。"))
        : x.code === "sms_failed" ? L(B("We couldn't text that number. Check it, or use your email instead.", "无法向该号码发送短信。请检查号码，或改用邮箱。"))
        : x.code === "bad_phone" ? L(B("That number doesn't look right. Check the country code.", "号码格式不正确，请检查国家或地区代码。"))
        : x.code === "rate_limited" ? L(B("Too many codes. Wait a minute, then try again.", "验证码发送过于频繁，请稍候再试。")) : x.message);
    }
    setBusy(false);
  };
  const verifyPhone = async () => {
    setBusy(true); setErr("");
    try { await api.verifyPhoneCode(e164(), code.trim()); }
    catch (e) {
      const x = e as api.ApiError;
      setErr(x.code === "bad_code" ? L(B("That code is wrong or has expired. Check the newest text, or send a new code.", "验证码错误或已过期。请查看最新短信，或重新发送。"))
        : x.code === "rate_limited" ? L(B("Too many tries. Wait a minute, then try again.", "尝试次数过多，请稍候再试。")) : x.message);
      setBusy(false);
    }
  };
  const title = step === "phone" ? L(B("Enter your phone number.", "输入您的手机号。"))
    : step === "phonecode" ? L(B("Check your messages.", "请查收短信。"))
    : step === "code" ? L(B("Check your email.", "请查收邮件。"))
    : step === "confirm" ? L(B("Confirm your email.", "请确认邮箱。"))
    : step === "reset" ? L(B("Check your email.", "请查收邮件。"))
    : step === "password" ? (mode !== "create" ? L(B("Enter your password.", "输入密码。")) : paid ? L(B("You're in. Set a password.", "付款成功，请设置密码。")) : line ? L(B("Set a password to open your plan.", "设置密码，打开计划。")) : L(B("Create your password.", "设置密码。")))
    : paid ? L(B("You're in. Open your workspace.", "付款成功，请打开工作区。"))
    : start ? L(B("Your plan from Odelia is one step away.", "Odelia 发给您的计划只差一步。"))
    : brandHq ? L(B("Create headquarters' account.", "创建总部账户。"))
    : hand ? (toAccount() ? L(B("Create your account.", "创建您的账户。")) : L(B("Save your license plan.", "保存您的执照计划。")))
    : came ? L(B("Your permit plan is one step away.", "您的许可计划只差一步。")) : L(B("Sign in to Placetta.", "登录快哉。"));
  const startPlace = start ? (lang === "zh" ? start.place_zh || start.place : start.place) : "";
  const sub = step === "phone" ? L(B("Log in or sign up with your phone number. No password needed.", "用手机号登录或注册，无需密码。"))
    : step === "phonecode" ? L(B(`We texted a 6-digit code to ${cc} ${phone}.`, `6 位验证码已发送至 ${cc} ${phone}。`))
    : step === "code" ? L(B(`We sent a sign-in link to ${email}. Open it on this device, or enter the code from the email.`, `登录链接已发送至 ${email}。请在此设备上打开，或输入邮件中的验证码。`))
    : step === "confirm" ? L(B(`We sent a confirmation link to ${email}. Open it, then sign in with your password.`, `确认链接已发送至 ${email}。打开链接后，用密码登录。`))
    : step === "reset" ? L(B(`If there's an account for ${email}, we sent it a link to set a new password. Open it on this device.`, `如果 ${email} 已注册，我们已向其发送设置新密码的链接。请在此设备上打开。`))
    : step === "password" && !(opens && mode === "create") ? null
    : paid ? (paid.state === "clearing" ? L(B("Your bank is still sending the payment. Your plan switches on when it arrives.", "您的银行仍在处理付款，到账后方案会自动开通。"))
      : line ? L(B(`Your store plan is paid. Your workspace opens with this in it: ${line}.`, `您的门店方案已付款。工作区打开时，计划已在其中：${line}。`)) : L(B("Your store plan is paid. Next, Odelia asks what you're opening and where.", "您的门店方案已付款。接下来，Odelia 会问您要开什么店、开在哪里。")))
    : brandHq ? (brandHq.list ? L(B(`${brandHq.list.count === 1 ? "Your store is" : `Your ${brandHq.list.count} stores are`} waiting inside. Free for headquarters.`, `您的 ${brandHq.list.count} 家门店已在里面等您。总部免费使用。`)) : L(B("See every franchisee's stores in one place. Free for headquarters.", "在一处查看所有加盟商的门店。总部免费使用。")))
    : line ? (toAccount() ? L(B(`${line}. You pay once you're in.`, `${line}。登录后即可付款。`)) : L(B(`${line}. It opens as soon as you're in. Free, no card.`, `${line}。登录后立即打开。免费，无需绑卡。`)))
    : start ? L(B(`Sign in or create an account to open it: ${nOf(start.permits ?? 0, "permit")} for ${start.what} in ${startPlace}, in order.`, `登录或创建账户即可打开：${startPlace}${start.what}需要的 ${start.permits ?? 0} 项许可，已按顺序排好。`))
    : hand ? L(B("Confirm your email to keep it. Odelia starts on your first application right after.", "确认邮箱即可保存。随后 Odelia 就开始填写第一份申请。"))
    : came ? L(B(`Sign in or create an account to open it: ${came}. Free, no card.`, `登录或创建账户即可打开：${came}。免费，无需绑卡。`))
    : L(B("New or invited? Sign in with your work email.", "新用户或受邀成员，请用工作邮箱登录。"));
  return (
    <div className="gate-card">
      <div className="gate-bot"><GateBot /></div>
      <h1>{title}</h1>
      {sub && <p className="gate-sub">{sub}</p>}
      {step === "password" && (
        <p className="gate-sub gate-id"><span>{email.trim()}</span><button type="button" className="lnk" onClick={() => { setStep("email"); setErr(""); }}>{L(B("Edit", "修改"))}</button></p>
      )}
      {/* an address they gave before this screen, on Stripe's page or the website: nobody has asked about it yet */}
      {step === "password" && known && email === known && <EmailFix value={email} lang={lang} now onFix={setEmail} />}
      {step === "email" && ((providers.google && !mainland) || providers.azure || providers.phone) && (
        <div className="gate-sso">
          {providers.google && !mainland && <button type="button" className="sbtn line wide sso" disabled={busy} onClick={() => void withProvider("google")}><GoogleMark />{L(B("Continue with Google", "使用 Google 继续"))}</button>}
          {providers.azure && <button type="button" className="sbtn line wide sso" disabled={busy} onClick={() => void withProvider("azure")}><MicrosoftMark />{L(B("Continue with Microsoft", "使用 Microsoft 继续"))}</button>}
          {providers.phone && <button type="button" className="sbtn line wide sso gate-phone" disabled={busy} onClick={() => { setErr(""); setStep("phone"); }}><PhoneMark />{L(B("Continue with phone", "使用手机号继续"))}</button>}
          <span className="gate-or">{L(B("or", "或"))}</span>
        </div>
      )}
      {step === "email" && (
        <form noValidate onSubmit={e => { e.preventDefault(); void next(); }}>
          <label className="sr" htmlFor="gate-email">{L(B("Email", "邮箱"))}</label>
          <input id="gate-email" type="email" autoComplete="username" inputMode="email" value={email} onChange={e => { setEmail(e.target.value); setErr(""); }} placeholder={L(B("you@company.com", "you@company.com"))} autoFocus />
          <EmailFix value={email} lang={lang} now={!!asked && asked === email} onFix={setEmail} onAsked={setAsked} />
          <button type="submit" className="sbtn ink wide" disabled={busy}>{L(B("Continue", "继续"))}</button>
          {onPlan && !hand && !came && !paid && !start && !brandHq && <button type="button" className="sbtn line wide" onClick={onPlan} data-plan-first="">{L(B("New here? See my licenses first, free", "第一次来？先免费查看所需执照"))}</button>}
        </form>
      )}
      {step === "email" && providers.saml && <button type="button" className="lnk gate-sso-link" disabled={busy} onClick={() => void sso()}>{L(B("Sign in with SSO", "使用单点登录"))}</button>}
      {step === "phone" && (
        <form onSubmit={e => { e.preventDefault(); void sendPhone(); }}>
          <div className="phrow">
            <label className="sr" htmlFor="gate-cc">{L(B("Country code", "国家或地区代码"))}</label>
            <Select sz="lg" id="gate-cc" value={cc} onChange={e => setCc(e.target.value)}>
              {[["+1", "US +1"], ["+86", "CN +86"], ["+852", "HK +852"], ["+886", "TW +886"], ["+65", "SG +65"], ["+44", "UK +44"], ["+81", "JP +81"], ["+82", "KR +82"], ["+61", "AU +61"], ["+971", "AE +971"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
            <label className="sr" htmlFor="gate-phone">{L(B("Phone number", "手机号"))}</label>
            <input id="gate-phone" type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d\s()-]/g, "").slice(0, 20))} placeholder={cc === "+86" ? "138 0013 8000" : "(212) 555 0123"} autoFocus />
          </div>
          <button type="submit" className="sbtn ink wide" disabled={busy}>{busy ? "…" : L(B("Send code", "发送验证码"))}</button>
          <button type="button" className="sbtn quiet wide" onClick={() => { setStep("email"); setErr(""); }}>{L(B("Use email instead", "改用邮箱"))}</button>
        </form>
      )}
      {step === "phonecode" && (
        <form onSubmit={e => { e.preventDefault(); void verifyPhone(); }}>
          <label className="sr" htmlFor="gate-pcode">Code</label>
          <input id="gate-pcode" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} placeholder={L(B("6-digit code", "6 位验证码"))} autoFocus />
          <button type="submit" className="sbtn ink wide" disabled={busy || code.length < 6}>{busy ? "…" : L(B("Sign in", "登录"))}</button>
          <button type="button" className="sbtn quiet wide" disabled={busy} onClick={() => void sendPhone()}>{L(B("Send a new code", "重新发送验证码"))}</button>
          <button type="button" className="sbtn quiet wide" onClick={() => { setStep("phone"); setCode(""); setErr(""); }}>{L(B("Change number", "更换号码"))}</button>
        </form>
      )}
      {step === "password" && (
        <form onSubmit={e => { e.preventDefault(); void submitPw(); }}>
          <input type="email" autoComplete="username" value={email} readOnly hidden />
          <label className="sr" htmlFor="gate-pw">{L(B("Password", "密码"))}</label>
          <div className="pwrap">
            <input id="gate-pw" type={show ? "text" : "password"} autoComplete={mode === "create" ? "new-password" : "current-password"} value={pw} onChange={e => setPw(e.target.value)} placeholder={mode === "create" ? L(B("At least 8 characters", "至少 8 位")) : L(B("Password", "密码"))} autoFocus />
            <button type="button" className="pshow" onClick={() => setShow(v => !v)} aria-label={show ? L(B("Hide password", "隐藏密码")) : L(B("Show password", "显示密码"))}>{show ? L(B("Hide", "隐藏")) : L(B("Show", "显示"))}</button>
          </div>
          {mode === "create" && <TermsCheck id="gate-agree" lang={lang} checked={agree} ask={ask} onChange={v => { setAgree(v); if (v) { setErr(""); setAsk(false); if (ask) void submitPw(true); } }} onDoc={openDoc} />}
          {mode === "create" && opens && <div className="gate-auth"><FilingAuthNote lang={lang} onDoc={openDoc} /></div>}
          <button type="submit" className="sbtn ink wide" disabled={busy}>{busy ? "…" : mode !== "create" ? L(B("Sign in", "登录")) : paid ? L(B("Agree and open my workspace", "同意并打开工作区")) : line ? L(B("Agree and open my plan", "同意并打开计划")) : L(B("Agree and create account", "同意并创建账户"))}</button>
          {mode === "signin" && <p className="gate-alt"><button type="button" className="lnk" disabled={busy} onClick={() => void sendReset()}>{L(B("Forgot password?", "忘记密码？"))}</button></p>}
          {noAccount && mode === "signin" && <button type="button" className="sbtn line wide" onClick={() => { setMode("create"); setErr(""); setNoAccount(false); }}>{L(B("Create an account with this email", "用此邮箱创建账户"))}</button>}
          <p className="gate-alt">
            {mode === "signin"
              ? <>{L(B("New to Placetta?", "第一次使用？"))} <button type="button" className="lnk" onClick={() => { setMode("create"); setErr(""); setNoAccount(false); }}>{L(B("Create an account", "创建账户"))}</button></>
              : <>{L(B("Already have an account?", "已有账户？"))} <button type="button" className="lnk" onClick={() => { setMode("signin"); setErr(""); }}>{L(B("Sign in", "登录"))}</button></>}
          </p>
          <p className="gate-alt"><button type="button" className="lnk" disabled={busy} onClick={() => void sendCode()}>{L(B("Email me a code instead", "改用邮箱验证码"))}</button></p>
          {known && ((providers.google && !mainland) || providers.azure || providers.phone) && <p className="gate-alt"><button type="button" className="lnk" disabled={busy} onClick={() => { setErr(""); setStep("email"); }}>{L(B("Use another way to sign in", "用其他方式登录"))}</button></p>}
        </form>
      )}
      {step === "code" && (
        <form onSubmit={e => { e.preventDefault(); void verify(); }}>
          <label className="sr" htmlFor="gate-code">Code</label>
          <input id="gate-code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))} placeholder={L(B("6-digit code", "6 位验证码"))} autoFocus />
          <button type="submit" className="sbtn ink wide" disabled={busy || code.length < 6}>{busy ? "…" : L(B("Sign in", "登录"))}</button>
          <button type="button" className="sbtn quiet wide" onClick={() => { setStep("password"); setCode(""); }}>{L(B("Use a password instead", "改用密码登录"))}</button>
        </form>
      )}
      {step === "reset" && <button type="button" className="sbtn line wide" onClick={() => { setStep("password"); setPw(""); setErr(""); }}>{L(B("Back to sign in", "返回登录"))}</button>}
      {step === "confirm" && <button type="button" className="sbtn line wide" onClick={() => { setMode("signin"); setStep("password"); setPw(""); }}>{L(B("I've confirmed, sign in", "已确认，去登录"))}</button>}
      {err && <p className="gate-err" role="alert">{err}</p>}
      {(step === "email" || step === "password" || step === "phone") && (
        <div className="gate-legal">
          {!(step === "password" && mode === "create") && <p>{L(B("New accounts agree to Placetta's ", "创建账户需同意快哉的"))}<button type="button" className="lnk" onClick={() => openDoc("terms")}>{L(B("Terms of Service", "《服务条款》"))}</button>{L(B(" and ", "和"))}<button type="button" className="lnk" onClick={() => openDoc("privacy")}>{L(B("Privacy Policy", "隐私政策"))}</button>{L(B(".", "。"))}</p>}
          <RegionPick lang={lang} />
          <a href={HELP_URL} target={api.PREVIEW ? "_blank" : undefined} rel="noopener">{L(B("Need help signing in?", "登录遇到问题？"))}</a>
        </div>
      )}
      {api.PREVIEW && (step === "phonecode" || step === "code") && <p className="gate-preview">{step === "phonecode" ? L(B("No text is sent here. The code is 123456.", "这里不会发送短信，验证码是 123456。")) : L(B("No email is sent here. The code is 123456.", "这里不会发送邮件，验证码是 123456。"))}</p>}
    </div>
  );
}

/* After a password reset link: the recovery session is signed in, and the only thing it does first is set a new password. */
/** A new password, after a reset link; or a first one, after an invite link (invited: "Skip for now" instead of signing out). */
function SetPassword({ lang, onDone, onCancel, invited }: { lang: Lang; onDone: () => void; onCancel: () => void; invited?: boolean }) {
  const L = (x: Bi) => x[lang];
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  // With two-step on, the password changes only from a two-step session: ask for the code first.
  const [factor, setFactor] = useState<string | null>(null);
  useEffect(() => { void api.twoStepStatus().then(t => { if (t.next === "aal2" && t.current !== "aal2" && t.factorId) setFactor(t.factorId); }).catch(() => undefined); }, []);
  const save = async () => {
    if (a.length < 8) { setErr(L(B("Use at least 8 characters.", "密码至少 8 位。"))); return; }
    if (a !== b) { setErr(L(B("The passwords don't match.", "两次输入的密码不一致。"))); return; }
    setBusy(true); setErr("");
    try { await api.changePassword(a); onDone(); }
    catch (e) {
      const x = e as api.ApiError;
      setErr(x.code === "weak" ? L(B("Pick a stronger password: at least 8 characters, not a common one.", "请设置更安全的密码：至少 8 位，避免常见密码。"))
        : x.code === "same" ? L(B("Pick a password different from your current one.", "新密码不能与旧密码相同。"))
        : x.code === "reauth" ? L(B("This link has expired. Ask for a new one from the sign-in page.", "该链接已失效，请在登录页重新获取。"))
        : x.code === "rate_limited" ? L(B("Too many tries. Wait a minute, then try again.", "尝试次数过多，请稍候再试。")) : x.message);
      setBusy(false);
    }
  };
  if (factor) return <TwoStepCode lang={lang} factorId={factor} onDone={() => setFactor(null)} onSignOut={onCancel} />;
  return (
    <div className="gate-card">
      <div className="gate-bot"><GateBot /></div>
      <h1>{invited ? L(B("Welcome. Set a password.", "欢迎加入。请设置密码。")) : L(B("Set a new password.", "设置新密码。"))}</h1>
      <p className="gate-sub">{invited ? L(B("You're signed in and joining the team. Set a password to sign in next time, or skip and sign in with a code from your email.", "您已登录并将加入团队。设置密码后，下次可直接用密码登录；也可以跳过，以后用邮箱验证码登录。")) : L(B("Use it the next time you sign in.", "下次登录时使用新密码。"))}</p>
      <form onSubmit={e => { e.preventDefault(); void save(); }}>
        <label className="sr" htmlFor="gate-newpw">{L(B("New password", "新密码"))}</label>
        <div className="pwrap">
          <input id="gate-newpw" type={show ? "text" : "password"} autoComplete="new-password" value={a} onChange={e => setA(e.target.value)} placeholder={L(B("At least 8 characters", "至少 8 位"))} autoFocus />
          <button type="button" className="pshow" onClick={() => setShow(v => !v)} aria-label={show ? L(B("Hide password", "隐藏密码")) : L(B("Show password", "显示密码"))}>{show ? L(B("Hide", "隐藏")) : L(B("Show", "显示"))}</button>
        </div>
        <label className="sr" htmlFor="gate-newpw2">{L(B("Type it again", "再次输入"))}</label>
        <input id="gate-newpw2" type={show ? "text" : "password"} autoComplete="new-password" value={b} onChange={e => setB(e.target.value)} placeholder={L(B("Type it again", "再次输入"))} />
        <button type="submit" className="sbtn ink wide" disabled={busy || !a || !b}>{busy ? "…" : L(B("Save and continue", "保存并继续"))}</button>
        <button type="button" className="sbtn quiet wide" disabled={busy} onClick={onCancel}>{invited ? L(B("Skip for now", "暂时跳过")) : L(B("Cancel and sign out", "取消并退出"))}</button>
      </form>
      {err && <p className="gate-err" role="alert">{err}</p>}
    </div>
  );
}

type Phase = { k: "loading" } | { k: "signin" } | { k: "recover" } | { k: "welcome" } | { k: "twostep"; factorId: string } | { k: "age" } | { k: "age_refused" } | { k: "addemail"; uid: string } | { k: "sso"; email: string; method: string } | { k: "onboard"; email: string; note?: string; back?: string; agreed?: boolean; line?: string } | { k: "claim"; email: string; token: string; peek: StartPeek } | { k: "hq"; email: string; rows: HqRow[]; back?: string } | { k: "partner"; email: string } | { k: "app"; s: CloudSession } | { k: "error"; msg: string }
  | { k: "mcp"; email: string; req: api.McpAuthRequest; rows: { id: string; name: string }[]; start: string }
  // right after the email link (or a new account's code): who signed in, then on (src/cloud/Paywall.tsx Verified)
  | { k: "verified"; email: string; fresh: boolean; texted: boolean }
  // a workspace without a paid plan: its free plan preview and the store plan (src/cloud/Paywall.tsx)
  | { k: "pay"; email: string; row: api.WorkspaceRow; rows: api.WorkspaceRow[]; pending: boolean; hq: HqRow[] }
  // early access: someone new, before their first workspace, redeems a code or joins the waitlist (src/cloud/EarlyAccess.tsx)
  | { k: "early"; email: string; waitlisted: boolean };

/** Someone who'll need the rest at once: signed in on this device already, or arriving with a plan or a link. */
const theirs = () => { try { return !!pendingStart() || !!pendingPaid() || Object.keys(localStorage).some(k => /-auth-token$/.test(k)); } catch { return false; } };
const expected = () => { try { return theirs() || !!readHandoff() || !!embedLine(); } catch { return false; } };
// a visitor with a plan and no account needs the plan, not the workspace: that comes once they're signing in (SignIn).
// Until 2026-12-24 it came with the plan, 800 KB of it, on the same phone line
if (typeof location !== "undefined" && expected()) { void later().catch(() => undefined); if (theirs()) void app().catch(() => undefined); }

export function CloudRoot() {
  const [lang, setLangState] = useState<Lang>(() => readHandoff()?.lang ?? readLang());
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem("placetta-lang", l); localStorage.setItem("placetta-agent-lang", l); } catch { /* blocked */ } };
  useEffect(() => { document.documentElement.lang = lang === "zh" ? "zh-CN" : "en"; }, [lang]);
  // A plan Odelia texted (/app/?s=…): kept through sign-in, described on the sign-in screen, claimed right after it.
  const [start, setStart] = useState<{ token: string; peek: StartPeek | null } | null>(() => { if (api.PREVIEW) return null; const t = captureStart(); return t ? { token: t, peek: null } : null; });
  useEffect(() => {
    if (!start || start.peek) return;
    void peekStart(start.token).then(p => {
      setStart({ token: start.token, peek: p });
      // the language they texted in, unless they've picked one here before
      let chosen = false;
      try { chosen = !!localStorage.getItem("placetta-lang"); } catch { /* blocked */ }
      if (!chosen && (p.lang === "en" || p.lang === "zh")) setLangState(p.lang);
    }).catch(() => undefined);
  }, [start]);
  const [phase, setPhaseRaw] = useState<Phase>({ k: "loading" });
  // what a spent or expired email link should tell the sign-in screen
  const [linkNote, setLinkNote] = useState("");
  const [planFirst, setPlanFirst] = useState(false);
  const booted = useRef(false);
  // A password reset link signs in with a recovery session: hold everything else until the new password is set.
  const recovering = useRef(false);
  const setPhase = useCallback((p: Phase) => { if (!recovering.current) setPhaseRaw(p); }, []);
  // the screen showing now, and whether this page just signed someone in (a code or a password typed here)
  const phaseKey = useRef<Phase["k"]>("loading");
  useEffect(() => { phaseKey.current = phase.k; }, [phase]);
  const signedInHere = useRef(false);
  const L = (x: Bi) => x[lang];
  // a store plan paid on the website, not in a workspace yet: what it was, for the sign-up screen. undefined: still asking
  const [paid, setPaid] = useState<PaidPeek | null | undefined>(() => (!api.PREVIEW && pendingPaid() ? undefined : null));
  useEffect(() => {
    const id = pendingPaid();
    if (paid !== undefined || !id) return;
    const late = setTimeout(() => setPaid({ state: "paid" }), 7000);   // a slow answer: the screen comes without their email
    void peekPaid(id).then(p => {
      // nothing was paid, or it can't be opened any more: an ordinary sign-in, with a word on why
      if (p.state === "open" || p.state === "unknown" || p.state === "ended") {
        clearPaid(); setPaid(null);
        setLinkNote(p.state === "ended" ? L(B("That plan was canceled. Nothing more will be charged.", "该方案已取消，不会再收取费用。")) : L(B("That checkout wasn't finished, so nothing was charged.", "该笔结账尚未完成，未收取任何费用。")));
      } else if (p.state === "opened") setPaid(null);   // a workspace has it: signing in opens it
      else setPaid(p);
    }, () => setPaid({ state: "paid" })).finally(() => clearTimeout(late));
    return () => clearTimeout(late);
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const open = useCallback(async (wsId: string, notice?: string) => {
    setPhase({ k: "loading" });
    try {
      // everything the workspace needs leaves at once (src/cloud/askAll.ts), and the answers are read in the order below; an
      // account whose second step is still to come asks about that alone
      const email = (await api.getSession())?.user.email ?? "", second = api.twoStepStatus();
      let ask = (await api.secondStepDue()) ? null : askAll(email, wsId);
      const two = await second;
      if (two.next === "aal2" && two.current !== "aal2" && two.factorId) { setPhase({ k: "twostep", factorId: two.factorId }); return; }
      ask ??= askAll(email, wsId);
      // a company that requires single sign-on: a session that didn't use it reaches nothing (the database refuses it)
      const rule = await ask.rule;
      if (rule && !api.meetsSso(rule, await api.sessionMethods())) { setPhase({ k: "sso", email, method: rule.method ?? "saml" }); return; }
      // 18 or older (src/age.ts): asked once, at sign-up or the next sign-in; the database refuses every workspace
      // until it's answered, so this is the app's question for a rule the server already enforces
      const age = await ask.age;
      if (age && !age.confirmed) { setPhase({ k: "age" }); return; }
      // signed in by phone, with no email yet: renewal notices need one, asked once
      const who = (await api.getSession())?.user;
      if (who?.phone && !who.email && !who.new_email && !emailSkipped(who.id)) { setPhase({ k: "addemail", uid: who.id }); return; }
      // where this person is (country and state), for the recording rules; best effort, never blocks
      void api.noteRegion();
      let rows = await ask.rows;
      // An invite is joined before anything is shown where one is expected: a link that names a workspace, someone who just
      // signed in here, or nobody's workspace yet. For everyone else it's looked for while their workspace opens, and nothing on
      // the screen moves for it.
      const joinedSay = (n: number) => (lang === "zh" ? `已加入 ${n} 个团队工作区。` : `You joined ${n} team workspace${n > 1 ? "s" : ""}.`);
      const expecting = !rows.length || !!landingWorkspace(location.search, "") || signedInHere.current;
      const joined = expecting ? await api.acceptInvites().catch(() => 0) : 0;
      if (joined) rows = await api.myWorkspaces();
      if (!expecting) { const to = wsId; void api.acceptInvites().then(async n => {
        if (!n) return;
        const more = await api.myWorkspaces();
        for (let i = 0; i < 60 && phaseKey.current === "loading"; i++) await new Promise(r => setTimeout(r, 250));
        // the workspace they're in stays as it is, with whatever they've typed: the new one joins the menu, and it's said
        if (phaseKey.current === "app") setPhaseRaw(p => (p.k === "app" ? { ...p, s: { ...p.s, workspaces: more.map(r => ({ id: r.id, name: r.name })), notice: joinedSay(n) } } : p));
        else void open(to, joinedSay(n));
      }).catch(() => undefined); }
      void api.recordSignIn();
      // Agreed at sign-up (the checkbox), before there was a session: record it now, if it's still the current version.
      const agreed = api.termsAgreed.take(), authorized = api.filingAgreed.take();
      if (agreed === UPDATED) await api.acceptTerms(agreed).catch(() => null);
      // both agreed to beside the button that made the account: the workspace can open from the line they already gave
      const atOnce = agreed === UPDATED && authorized === UPDATED;
      let touched = agreed === UPDATED;   // something here changed the workspace after its part was asked for: it's asked for again
      const me = await ask.me;
      // A plan Odelia texted waits to be claimed: that comes first. A link that's used up or expired is let go, and a
      // plan this person already claimed just opens.
      const tok = api.PREVIEW ? null : pendingStart();
      if (tok) {
        const peek = await peekStart(tok).catch(() => null);
        if (peek?.status === "ok") {
          // a texted plan becomes a workspace: in early access, a code or the waitlist first
          const access = await api.accessStatus();
          if (!access.open) { setPhase({ k: "early", email: me.email, waitlisted: access.waitlisted }); return; }
          setPhase({ k: "claim", email: me.email, token: tok, peek }); return;
        }
        if (peek) {
          clearStart();
          if (peek.workspace_id) wsId = peek.workspace_id;
          else notice = peek.status === "expired" ? L(B("The link to your texted plan has expired. Text Odelia again for a new one.", "短信计划的链接已过期。请再给 Odelia 发一次消息获取新链接。"))
            : peek.status === "used" ? L(B("That texted plan was already opened in another account.", "该短信计划已在另一个账户中打开。")) : notice;
        }
      }
      // The Placetta team works from the filing queue; give them a workspace of their own to open it from.
      if (!rows.length && me.staff_email) { await api.createWorkspace("Placetta team", normalize("Placetta team", {})); rows = await api.myWorkspaces(); }
      // A store plan paid on the website before there was an account (src/cloud/paidStart.ts): it goes in a workspace of
      // theirs that has no plan, else in a new one made from what they typed there. The server decides, once.
      const paidId = api.PREVIEW ? null : pendingPaid();
      let clearing = false;
      if (paidId) {
        // early access is on: the checkout they came back with is their code (public.store_start_admit)
        if (!rows.length) {
          const access = await api.accessStatus();
          if (!access.open && !(await api.admitPaid(paidId))) { setPhase({ k: "early", email: me.email, waitlisted: access.waitlisted }); return; }
        }
        const owned = rows.filter(r => r.role === "owner").sort((a, b) => Number(b.id === wsId) - Number(a.id === wsId)).map(r => r.id);
        let got = await openPaid(paidId, owned);
        if ("code" in got && got.code === "none") {
          const bought = await peekPaid(paidId).catch(() => null), line = bought?.line ?? "", coming = bought?.state === "clearing";
          const made = atOnce ? await (await later()).openFromLine(line, lang) : null;
          if (!made) { setPhase({ k: "onboard", email: me.email, agreed: agreed === UPDATED, line, note: coming ? L(B("Your bank is still sending the payment, and your plan switches on when it arrives. Meanwhile, tell us what you're opening and where.", "您的银行仍在处理付款，到账后方案会自动开通。现在可以先告诉我们您要开什么店、开在哪里。"))
            : L(B("Your store plan is paid. Tell us what you're opening and where, and Odelia starts.", "您的门店方案已付款。告诉我们您要开什么店、开在哪里，Odelia 就开始。")) }); return; }
          got = await openPaid(paidId, [made]); rows = await api.myWorkspaces(); wsId = made;
        }
        if ("ws" in got) { wsId = got.ws; touched = true; notice = L(B("Payment received. Your store plan is on.", "已收到付款，门店方案已开通。")); }
        else if (got.code === "clearing" || got.code === "upstream_error") clearing = true;   // the pay screen keeps asking
        else notice = (lang === "zh" && got.message_zh) || got.message;
      }
      // Headquarters: franchisees that shared their stores with this email (read only, never forces onboarding)
      const hq = await ask.hq;
      const row = rows.find(r => r.id === wsId) ?? rows[0];
      // a franchisor from placetta.com/franchise: its own side of the app, with the stores it came with (src/cloud/franchise.ts)
      if (hqDoor()) { shutDoor(); history.replaceState(null, "", location.pathname + location.hash); setPhase({ k: "hq", email: me.email, rows: hq, back: row?.id }); return; }
      if (!row) {
        // a partner (or someone opening /app/partner to become one) with no workspace of their own gets the partner page
        const partner = hq.length ? null : await partnerMe().catch(() => null);
        // Someone who came by invite and joined nothing: the invite ran out (14 days) or was withdrawn. Without this
        // line they land on "What are you opening?" with no word about the team they expected (Dec 2026).
        const lapsed = !joined && (await api.wasInvited().catch(() => false))
          ? L(B("Your team invite has expired or was withdrawn. Ask the person who invited you to send it again. Or set up a workspace of your own below.", "您的团队邀请已过期或被撤回，请让邀请人重新发送。您也可以在下方创建自己的工作区。")) : undefined;
        // or a headquarters: its stores still wait in this browser, or its brand is set up and no franchisee has joined yet
        if (hq.length || readFranchise() || await api.hqPlanView().then(v => !!v?.plan, () => false)) { setPhase({ k: "hq", email: me.email, rows: hq }); return; }
        if (partner || /\/partner\/?$/.test(location.pathname)) { setPhase({ k: "partner", email: me.email }); return; }
        // early access (Dec 5, the founder: Abridge's "currently in early access" screen): someone new redeems a code or
        // joins the waitlist before their first workspace; the database holds the same line (public.create_workspace)
        const access = await api.accessStatus();
        if (!access.open) { setPhase({ k: "early", email: me.email, waitlisted: access.waitlisted }); return; }
        // what they typed on the website, when it says what and where: their plan opens, and nobody answers twice
        const line = readHandoff()?.line, made = atOnce && line ? await (await later()).openFromLine(line, lang) : null;
        if (made) { void open(made); return; }
        setPhase({ k: "onboard", email: me.email, agreed: agreed === UPDATED, note: lapsed });
        return;
      }
      // an AI assistant signing in to Placetta (src/cloud/McpConsent.tsx): the person decides, then goes back to it
      const mcpReq = pendingMcpAuth();
      if (mcpReq) { setPhase({ k: "mcp", email: me.email, req: mcpReq, rows: rows.filter(r => r.role === "owner" || r.role === "admin").map(r => ({ id: r.id, name: r.name })), start: row.id }); return; }
      if (joined) notice = joinedSay(joined);
      // A link named a workspace this person isn't on (an invite that ran out or was withdrawn, or they were removed):
      // say so, rather than opening another workspace with no word about the one they expected.
      const named = landingWorkspace(location.search, "");
      if (named && !joined && !rows.some(r => r.id === named) && !notice) notice = L(B("You're not on the workspace that link was for. If you were invited, the invite may have expired or been withdrawn: ask the person who invited you to send it again.", "您不在该链接对应的工作区中。如果您是受邀加入的，邀请可能已过期或被撤回，请让邀请人重新发送。"));
      lastWs.set(row.id);
      const params = new URLSearchParams(location.search);
      if (params.get("connect_finish")) {
        touched = true;
        try { const r = await api.integration<{ kind: string; account?: string }>(row.id, "finish", { id: params.get("connect_finish") }); notice = `${lang === "zh" ? "已连接" : "Connected"} ${r.account ?? r.kind}`; }
        catch (e) { notice = (e as api.ApiError).message; }
      }
      if (params.get("connect_error")) notice = lang === "zh" ? "连接未完成，请重试。" : "That connection didn't finish. Try again.";
      // Stripe sends people back before its webhook lands, and a delayed method (a bank debit) can still be unpaid: say
      // only that checkout finished, never that the plan is on. Subscription checkouts come back with billing=canceled
      // and one-time ones with billing=cancel: both are a cancel.
      if (params.get("billing") === "success") {
        notice = lang === "zh" ? "结账已完成。付款确认后方案会自动生效，通常只需几秒。" : "Checkout complete. Your plan switches on once the payment is confirmed, usually within seconds.";
        // apply what Stripe says now, before billing is read below (the webhook may be late). It writes only what Stripe
        // has: an unpaid delayed payment or an incomplete subscription stays off until it's paid.
        const sid = params.get("session_id");
        if (sid && /^cs_[A-Za-z0-9_]+$/.test(sid)) { touched = true; await api.confirmCheckout(row.id, sid).catch(() => null); }
      }
      if (params.get("billing") === "cancel" || params.get("billing") === "canceled") notice = lang === "zh" ? "已取消付款。" : "Checkout canceled.";
      // a brand's invite link (src/hqPlan.ts inviteLink): kept for Settings, Team, Headquarters, where an owner joins
      if (params.get("hq")) { try { sessionStorage.setItem("placetta-hq-invite", params.get("hq")!); } catch { /* storage off */ } notice = lang === "zh" ? "品牌邀请：在“设置 > 团队 > 总部”中点“加入品牌”。" : "A brand invited you: choose Join the brand in Settings, Team, Headquarters."; }
      // a link to connect from another business (Odelia Network): an owner connects in Settings, Odelia Network
      if (takeNetInvite()) notice = lang === "zh" ? "有企业邀请您的 Odelia 连接：在“设置 > Odelia > Odelia 网络”中点“连接”。" : "A business invited your Odelia to connect: choose Connect in Settings, Odelia, Odelia Network.";
      // AWS Marketplace: the fulfillment URL sends a buyer here with a one-time code in the fragment (kept across
      // sign-in in sessionStorage, by awsLinkCode below). An owner links that AWS license to this workspace.
      const awsCode = awsLinkCode();
      if (awsCode) {
        if (row.role === "owner") {
          touched = true;
          const r = await api.awsLink(row.id, awsCode);
          try { sessionStorage.removeItem("placetta-aws-link"); } catch { /* storage off */ }
          notice = r.ok
            ? (lang === "zh" ? `已关联 AWS Marketplace 订阅：${r.stores ?? 0} 家门店的门店方案由 AWS 计费。` : `AWS Marketplace subscription linked: the store plan for ${r.stores ?? 0} ${r.stores === 1 ? "store is" : "stores are"} billed through AWS.`)
            : r.code === "linked_elsewhere" ? (lang === "zh" ? "这个 AWS 订阅已关联到另一个工作区。" : "That AWS subscription is already linked to another workspace.")
            : (lang === "zh" ? "AWS Marketplace 链接已过期。请在 AWS Marketplace 中再次点击“设置您的账户”。" : "That AWS Marketplace link has expired. Choose Set up your account in AWS Marketplace again.");
        } else notice = lang === "zh" ? "只有工作区所有者可以关联 AWS Marketplace 订阅。" : "Only a workspace owner can link an AWS Marketplace subscription.";
      }
      if (/^#aws=/.test(location.hash)) {
        notice = location.hash === "#aws=linked"
          ? (lang === "zh" ? "这个 AWS Marketplace 订阅已关联。" : "This AWS Marketplace subscription is already linked.")
          : (lang === "zh" ? "AWS Marketplace 未能完成设置，未收取任何费用。请在 AWS Marketplace 中重试，或联系 support@placetta.com。" : "AWS Marketplace couldn't finish setting up. Nothing was charged. Try again from AWS Marketplace, or write to support@placetta.com.");
        history.replaceState(null, "", location.pathname + location.search);
      }
      const backFromCheckout = params.get("billing") === "success" || clearing;
      if ([...params.keys()].length) history.replaceState(null, "", location.pathname + location.hash);
      void api.rememberLang(lang);
      // Paid customers only (migration 20261204150000_paid_only): without a paid plan, the free plan preview and the
      // store plan, before anything else. Inside a workspace's notice it opens, and says until when.
      const its = !touched && ask.room?.id === row.id ? ask.room : room(row.id), pay = await its.pay;
      if (!pay.paid) { setPhase({ k: "pay", email: me.email, row, rows, pending: backFromCheckout, hq }); return; }
      const [audit, billing, filings, docs, integrations, logins, terms] = await its.all;
      setPhase({ k: "app", s: {
        me, role: row.role, wsId: row.id, initial: normalize(row.name, row.state), audit, billing, filings, docs, integrations, logins,
        workspaces: rows.map(r => ({ id: r.id, name: r.name })), hq, terms, notice, graceUntil: pay.grace_until ?? undefined, approval: row.id === params.get("ws") ? params.get("approval") ?? undefined : undefined,
        // a filled form from a text or chat (src/forms/versions.ts): its short link's token
        form: row.id === params.get("ws") ? params.get("f") ?? undefined : undefined,
        switchTo: id => void open(id),
        newWorkspace: () => setPhase({ k: "onboard", email: me.email, back: row.id }),
        signOut: everywhere => { void api.signOut(!!everywhere).then(() => setPhase({ k: "signin" })); },
        reopen: () => void open(row.id),
      } });
      // the webhook can land a moment after Stripe sends people back: look again shortly
      if (params.get("billing") === "success") for (const ms of [3000, 8000, 15000, 30000]) setTimeout(() => window.dispatchEvent(new Event("focus")), ms);
    } catch (e) {
      const x = e as api.ApiError;
      setPhase({ k: "error", msg: (lang === "zh" && x.message_zh) || (x.message ?? String(e)) });
    }
  }, [lang, setPhase]);

  useEffect(() => {
    // A link from one of Odelia's texts names the workspace (?ws=) it's about.
    // a partner's link (?ref=) or plan box (?line=): kept before anything else reads the address (src/referral.ts)
    noteInvite(); captureRef();
    captureMcpAuth();
    // An email link (an invite, a sign-in link) is redeemed first, so the session it carries is the one that opens.
    const link = api.linkFromUrl().catch((): api.LinkResult => ({ kind: "none" }));
    const boot = () => {
      if (booted.current) return; booted.current = true;
      void link.then(async r => {
        // someone who just accepted an invite has no password yet: offer one, then open (their invite is accepted there)
        if (r.kind === "session" && r.type === "invite") { setPhase({ k: "welcome" }); return; }
        if (r.kind === "session" && r.type === "recovery") { recovering.current = true; setPhaseRaw({ k: "recover" }); return; }
        // After the email link, or a new account's code typed here: who signed in, then on (Abridge's two screens). A
        // returning person who typed their code or password here goes straight in.
        if (r.kind === "session" || signedInHere.current) {
          const u = (await api.getSession().catch(() => null))?.user;
          const fresh = !!u?.created_at && Date.now() - Date.parse(u.created_at) < 30 * 60_000;
          // no pause for someone whose plan is waiting: it opens
          // (never between headquarters and its stores, or a franchisee and its store: what they came for is known, and it opens)
          if (u?.email && (r.kind === "session" || fresh) && !pendingPaid() && !readHandoff()?.line && !(fresh && (hqDoor() || invite()))) { setPhase({ k: "verified", email: u.email, fresh, texted: !api.PREVIEW && !!pendingStart() }); return; }
        }
        void open(wanted());
      });
    };
    void link.then(async r => {
      if (r.kind === "error") setLinkNote(!/expired|otp/i.test(r.code + r.message) && (/^access_denied$/.test(r.code) || /denied|cancel|consent/i.test(r.message)) ? L(B("Sign-in was canceled. Pick a way to sign in below.", "登录已取消。请在下方选择登录方式。"))
        // the email has an account the provider can't prove is this person's (public.provider_link_guard)
        : /server_error|unexpected_failure/i.test(r.code) && /identit|user|database/i.test(r.message) ? L(B("That email already has a Placetta account. Sign in the way you did before.", "该邮箱已有快哉账户，请用之前的方式登录。"))
        : /expired|otp|invalid|not found/i.test(`${r.code} ${r.message}`)
        ? L(B("That email link was already used or has expired. Enter your email, then choose Email me a code instead, or sign in with your password.", "该邮件链接已被使用或已过期。请输入邮箱，然后选择“改用邮箱验证码”，或用密码登录。"))
        : r.message || L(B("That email link didn't work. Sign in below.", "该邮件链接无效，请在下方登录。")));
      const s = await api.getSession();
      if (s) boot(); else setPhase({ k: "signin" });
    });
    const sub = api.onAuth((s, event) => {
      if (event === "PASSWORD_RECOVERY" && s) { recovering.current = true; setPhaseRaw({ k: "recover" }); return; }
      if (s && event === "SIGNED_IN" && phaseKey.current === "signin") signedInHere.current = true;
      if (s) boot(); else { recovering.current = false; booted.current = false; signedInHere.current = false; setPhase({ k: "signin" }); }
    });
    return () => sub.unsubscribe();
  }, [open, setPhase]);
  const recovered = () => { recovering.current = false; booted.current = true; void open(wanted()); };

  // Sign in, sign up, reset, two-step and setup are always light; the workspace follows the person's appearance setting.
  const gate = phase.k !== "app" && phase.k !== "hq" && phase.k !== "partner";
  useLayoutEffect(() => {
    if (gate) document.documentElement.dataset.theme = "light"; else applyTheme(readTheme());
  }, [gate]);

  const opening = <div className="gate-card"><div className="gate-bot"><GateBot busy /></div><p className="gate-sub">{L(B("Opening your workspace…", "正在打开工作区…"))}</p></div>;
  // Somebody signed in here before looks at their workspace's own frame until the workspace is there (index.html, #boot.in):
  // the page draws it before any of this runs, and it shows for as long as nothing is drawn here. One screen, not three
  const framed = typeof document !== "undefined" && document.getElementById("boot")?.className.startsWith("in") === true && !signedInHere.current;
  const wait = framed ? null : <Frame lang={lang} setLang={setLang}>{opening}</Frame>;
  if (framed && phase.k === "loading") return null;
  if (phase.k === "app") return <Suspense fallback={wait}><App key={phase.s.wsId} cloud={phase.s} /></Suspense>;
  if (phase.k === "hq") return <Suspense fallback={wait}><HqHome lang={lang} setLang={setLang} email={phase.email} rows={phase.rows}
    onNew={phase.back ? undefined : () => setPhase({ k: "onboard", email: phase.email, back: "" })} onBack={phase.back ? () => void open(phase.back!) : undefined} onSignOut={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }} /></Suspense>;
  if (phase.k === "partner") return <Suspense fallback={wait}><PartnerHome lang={lang} setLang={setLang} email={phase.email}
    onNew={() => setPhase({ k: "onboard", email: phase.email, back: "" })} onSignOut={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }} /></Suspense>;
  const signIn = paid === undefined ? opening : <SignIn lang={lang} start={start?.peek?.status === "ok" ? start.peek : null} note={linkNote} paid={paid} onPlan={() => setPlanFirst(true)} key={paid ? "paid" : linkNote ? "note" : "plain"} />;
  // the plan before the account, however they came: the website's answers, a link that carries their own words (?line=:
  // an AI assistant's answer, a partner's plan box, a message from us), or the button on the sign-in screen. Never for
  // someone who has paid, or who came for an account (?account=1), or whose plan Odelia texted.
  const planned = paid === null && !toAccount() && start?.peek?.status !== "ok" && (planFirst || !!readHandoff() || !!embedLine());
  return (
    <Frame lang={lang} setLang={setLang}><Suspense fallback={opening}>
      {phase.k === "loading" && opening}
      {phase.k === "signin" && (planned ? <PlanFirst lang={lang}>{signIn}</PlanFirst> : signIn)}
      {phase.k === "claim" && <ClaimStart lang={lang} email={phase.email} token={phase.token} peek={phase.peek} onDone={(id, n) => { setStart(null); void open(id, n); }} onSkip={() => { clearStart(); setStart(null); void open(wanted()); }} />}
      {phase.k === "welcome" && <SetPassword lang={lang} invited onDone={() => void open(wanted())} onCancel={() => void open(wanted())} />}
      {phase.k === "recover" && <SetPassword lang={lang} onDone={recovered} onCancel={() => { recovering.current = false; void api.signOut().then(() => setPhase({ k: "signin" })); }} />}
      {phase.k === "sso" && (
        <div className="gate-card">
          <h1>{L(B("Your company requires single sign-on.", "您的公司要求单点登录。"))}</h1>
          <p className="gate-sub">{L(B(`Everyone at ${phase.email.split("@")[1]} signs in to Placetta through their company account.`, `${phase.email.split("@")[1]} 的所有人都需通过公司账户登录快哉。`))}</p>
          <button type="button" className="sbtn ink wide" onClick={() => {
            const { email, method } = phase;
            void api.signOut().then(() => (method === "saml" ? api.signInWithSso(email) : api.signInWith(method as api.Provider))).catch(e => setPhase({ k: "error", msg: (e as api.ApiError).message }));
          }}>{L(B("Sign in with SSO", "使用单点登录"))}</button>
          <button type="button" className="lnk" onClick={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }}>{L(B("Sign out", "退出登录"))}</button>
        </div>
      )}
      {phase.k === "age" && <AgeGate lang={lang} onDone={() => void open(wanted())}
        onRefused={() => { void api.signOut().catch(() => undefined).then(() => setPhase({ k: "age_refused" })); }}
        onSignOut={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }} />}
      {phase.k === "age_refused" && <AgeRefused lang={lang} onBack={() => setPhase({ k: "signin" })} />}
      {phase.k === "twostep" && <TwoStepCode lang={lang} factorId={phase.factorId} onDone={() => void open(wanted())} onSignOut={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }} />}
      {phase.k === "addemail" && <AddEmail lang={lang} onDone={() => void open(wanted())}
        onSkip={() => { try { localStorage.setItem(SKIP_EMAIL, phase.uid); } catch { /* storage off: asked again next time */ } void open(wanted()); }} />}
      {phase.k === "mcp" && <McpConsent lang={lang} email={phase.email} req={phase.req} rows={phase.rows} start={phase.start} onDone={() => void open(phase.start)} />}
      {phase.k === "verified" && <Verified lang={lang} email={phase.email} fresh={phase.fresh} texted={phase.texted}
        onGo={() => void open(wanted())}
        onSignOut={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }} />}
      {phase.k === "pay" && <Paywall lang={lang} email={phase.email} row={phase.row} rows={phase.rows} pending={phase.pending}
        settle={async id => { const p = pendingPaid(); if (p) await openPaid(p, [id]); }}
        onPaid={() => void open(phase.row.id)} onSwitch={id => void open(id)}
        onHq={phase.hq.length ? () => setPhase({ k: "hq", email: phase.email, rows: phase.hq }) : undefined}
        onSignOut={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }} />}
      {phase.k === "early" && <EarlyAccess lang={lang} email={phase.email} waitlisted={phase.waitlisted} onIn={() => void open(wanted())}
        onSignOut={() => { void api.signOut().then(() => setPhase({ k: "signin" })); }} />}
      {phase.k === "onboard" && <Onboard lang={lang} email={phase.email} agreedAtSignup={!!phase.agreed} note={phase.note} line={phase.line} onCreated={id => void open(id)} onCancel={phase.back !== undefined ? () => void open(phase.back!) : undefined} />}
      {phase.k === "error" && <div className="gate-card"><h1>{L(B("Something went wrong.", "出了点问题。"))}</h1><p className="gate-sub">{phase.msg}</p><button type="button" className="sbtn ink" onClick={() => void open(wanted())}>{L(B("Try again", "重试"))}</button></div>}
    </Suspense></Frame>
  );
}

function PhoneMark() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></svg>;
}
