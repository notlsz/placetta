import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useState } from "react";
import { GateBot } from "./GateBot";
import { UPDATED } from "../legalVersion.ts";
import { I, Select } from "../ui";
import { SuggestInput } from "../Suggest";
import { placeSource } from "../suggestions";
import { B, type Bi } from "../model";
import type { Lang } from "../i18n";
import * as api from "./api";
import { consumeHandoff, keepBrand, keepHandoff, payFirst, readHandoff, type Handoff } from "./handoff";
import { firstPlanClock } from "../plan/prefill";
import { parsePlace, placeLabel, placeRead, readLine, SELLS, STATES, streetIn, whatSaid, zhPlace, zipIn } from "../plan/line";
import { placeGuess } from "../forms/world";
import { firstWorkspace } from "../plan/start";
import { forAccount, onForms } from "../once/hand";
import { MoreStep, type More } from "./MoreStep";
import { PlanBuild } from "./PlanBuild";
import { useWorld } from "./useWorld";
import { track } from "../track";
import type { Read } from "../intakeParse";
import { intakeQuestions, type Intake } from "../plan/intake";
import { phoneConsent } from "../consent";
import { claimStart, clearStart, type StartClaim, type StartPeek } from "./textStart";
// Partners and the store check (src/Partner.tsx, src/StoresCheck.tsx): the referral a new workspace came through, and
// the onboarding path for businesses that already run stores
import { embedLine } from "../referral";
import { claimReferral, ReferralConsent } from "../ReferralConsent";
import { existingWorkspace, StoresCheck } from "../StoresCheck";
import { KINDS as STORE_KINDS, toPlan, type StoreResult } from "../plan/existing";
import { FilingAuthNote, TermsCheck } from "./Root";
import { withStyles } from "./later";

/* Everything a person meets after signing in and before their workspace (src/cloud/Root.tsx loads it behind the sign-in
   form): the plan they came with, claiming a texted one, onboarding, the paywall, early access. A visitor's plan is
   drawn from this file, so nothing here may bring in the signed-in app (src/Settings.tsx, src/pages.tsx): until
   2026-12-24 two small helpers did, and a phone downloaded all of it before its first plan. */
export { Paywall, Verified } from "./Paywall";
export { EarlyAccess } from "./EarlyAccess";
export { AddEmail } from "./AddEmail";
export { McpConsent } from "./McpConsent";
/** The legal texts are 270 KB: fetched when someone opens one, as on the sign-in form. */
const LegalText = lazy(withStyles(() => import("./LegalText")));

/** Nov 2: the plan before the account. Someone who answered the website's questions (src/cloud/handoff.ts) sees their
 *  whole plan first, built locally from the registry (src/plan/start.ts, no model call, nothing saved), the way Genspark
 *  and Lindy show the result before asking for an account. Saving it is the sign-up. */
/** What one line settles, read the way the first screen reads it: what it is, in their words, and the US city with its
 *  state. null when it leaves either out, or the place is abroad (that country's own pages are read first): the first
 *  screen asks, with the line already in it. */
export function settledLine(line: string, lang: Lang): { what: string; city: string; state: string; address: string; open: boolean } | null {
  if (!line.trim()) return null;
  const read = readLine(line), at = parsePlace(read.place), own = whatSaid(line);
  const what = own && own.length <= 60 ? own : SELLS.find(x => x.en === read.sell)?.[lang === "zh" ? "zh" : "en"] ?? "";
  if (!what || !at || !STATES.some(([c]) => c === at.state)) return null;
  const street = streetIn(line), zip = zipIn(line);
  return { what, city: at.city, state: at.state, address: street ? `${street}, ${at.city}, ${at.state}${zip ? " " + zip : ""}` : "", open: !!read.open };
}
/** The workspace made at once from that line, for someone who agreed to the Terms and the Filing Authorization beside the
 *  button that made their account: they said what and where on the website, so nobody asks again. The questions that
 *  sharpen it (employees, owners abroad, the legal name) are Odelia's to ask inside. null: the first screen asks. */
export async function openFromLine(line: string, lang: Lang): Promise<string | null> {
  const at = settledLine(line, lang);
  if (!at) return null;
  firstPlanClock.start();
  // what they typed on the free plan's forms and handed over there is answered already (src/once/hand.ts)
  const hand = readHandoff(), typed = hand?.typed ? forAccount(hand.typed, at.city, at.state) : null;
  const { name, state: first } = firstWorkspace({ what: at.what, city: at.city, state: at.state, lang, ...typed?.given, brand: hand?.brand || typed?.given.brand || "", months: at.open ? 0 : typed?.given.months ?? null, address: typed?.given.address || at.address, intake: {} });
  const state = typed ? onForms({ ...first, facts: [...first.facts, ...typed.facts.filter(x => !first.facts.some(y => y.id === x.id))] }, hand!.typed!) : first;
  const id = await api.createWorkspace(name, state);
  await api.acceptTerms(UPDATED, id).catch(() => null);
  await claimReferral(id, false);
  consumeHandoff(); draft.clear();
  return id;
}

// food and beverage on the website is a restaurant here until onboarding asks which kind (milk tea, coffee, bakery)
const VISITOR_SELL: Record<string, string> = { fb: "Restaurant" };
/** What someone came with, for the plan before the account: the website's answers, or the words in the link they opened
 *  (/app/?line=: an AI assistant's answer, a partner's plan box, a message from us), read as the first screen reads them.
 *  With nothing at all, the plan asks (PlanAsk). Until 2026-12-24 a link's words, and the app opened cold, met a sign-in. */
const arrived = (): Handoff => {
  const h = readHandoff();
  if (h) return { ...h, place: placeRead(h.place, h.near) || h.place };
  const line = embedLine(), r = readLine(line), what = whatSaid(line);
  return { email: "", brand: "", near: "", other: "", when: -1, line: what && r.place ? line : "", sell: r.sell || what, place: placeRead(r.place) || r.place || (what ? "" : placeRead(line)) };
};
/** Their store in one line, the way they would say it ("Milk tea shop in San Jose, CA", 加州圣何塞 奶茶店), in the first form
 *  that the first screen reads back as the same business in the same place; "" when none does, and it asks. */
function sayStore(sell: string, place: string, lang: Lang): string {
  const chip = SELLS.find(x => x.en === sell), what = chip ? chip[lang === "zh" ? "zh" : "en"] : sell, at = parsePlace(place), zh = zhPlace(place);
  if (!what || !at) return "";
  const ways = lang !== "zh" ? [`${what.charAt(0).toUpperCase()}${what.slice(1)} in ${place}`] : [...(zh ? [`${zh} ${what}`, `在${zh}开${what}`] : []), `${place} ${what}`, `${what}，${place}`];
  return ways.find(x => { const b = parsePlace(readLine(x).place); return !!b && b.city === at.city && b.state === at.state && !!whatSaid(x); }) ?? "";
}

/* The one thing missing, asked before an account: a city's page knows where and not what, a page about a rule neither. One
   tap on a chip answers, and the plan is the next screen. */
function PlanAsk({ lang, sell, place, onSay, onAccount }: { lang: Lang; sell: string; place: string; onSay: (sell: string, place: string) => void; onAccount: () => void }) {
  const L = (x: Bi) => x[lang], zh = lang === "zh";
  const at = parsePlace(place);
  const [what, setWhat] = useState("");
  const [where, setWhere] = useState(at ? "" : place);
  const [err, setErr] = useState("");
  const src = useMemo(() => placeSource(lang), [lang]);
  useEffect(() => { track("plan_ask", { what: sell ? 0 : 1, where: at ? 0 : 1 }); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const city = at ? (zh ? zhPlace(place) ?? placeLabel(place) : placeLabel(place)) : "";
  const go = (said = what) => {
    const w = sell || SELLS.find(x => x[lang] === said)?.en || whatSaid(said), p = at ? place : placeRead(where) || placeRead(readLine(said).place);
    // "Paris" was the city and not the shop's name: asked again, with the city settled
    if (sell && p && parsePlace(p)?.city.toLowerCase() === sell.toLowerCase()) { onSay("", p); return; }
    if (!w) { setErr(L(B("Say what you're opening, like \"milk tea shop\" or \"packaging factory\".", "请说明您要开办什么业务，例如“奶茶店”或“包装工厂”。"))); return; }
    if (!p) { setErr(L(B("Add the city and state, like Flushing, NY, or the city and country, like Paris, France.", "请填写城市和州，例如 Flushing, NY；或城市和国家，例如 法国巴黎。"))); document.getElementById("ask-where")?.focus(); return; }
    onSay(w, p);
  };
  return (
    <div className="gate-card wide" data-plan-ask="">
      <h1>{sell ? L(B("Where are you opening?", "您要开在哪里？")) : city ? L(B(`What are you opening in ${city}?`, `您要在${/^[A-Za-z0-9]/.test(city) ? " " + city + " " : city}开办什么业务？`)) : L(B("What are you opening, and where?", "您要开办什么业务？开在哪里？"))}</h1>
      <p className="gate-sub">{L(B("Your plan is next: every license, in order, with the fees. Free, no account.", "下一步就是您的计划：全部执照按顺序列出，附费用。免费，无需注册。"))}</p>
      <form className="onb" onSubmit={e => { e.preventDefault(); go(); }}>
        {!sell && (
          <label className="q">
            <span className="sr">{L(B("What you're opening", "开办什么业务"))}</span>
            <input id="ask-what" className="onb-line" value={what} onChange={e => { setWhat(e.target.value); setErr(""); }} placeholder={L(B("Hot pot restaurant", "火锅店"))} autoFocus autoComplete="off" />
          </label>
        )}
        {!sell && !what && (
          <div className="chips ex">
            {SELLS.slice(0, 8).map(x => <button key={x.en} type="button" className="chip" onClick={() => { setWhat(x[lang]); setErr(""); if (at || where.trim()) go(x[lang]); }}>{x[lang]}</button>)}
          </div>
        )}
        {!at && (
          <label className="q">
            <span>{L(B("City and state, or city and country", "城市和州，或城市和国家"))}</span>
            <SuggestInput id="ask-where" lang={lang} value={where} onValue={v => { setWhere(v); setErr(""); }} source={src} placeholder="Flushing, NY" />
          </label>
        )}
        <div className="pv-act pv-ask">
          <button type="button" className="pv-link" onClick={onAccount}>{L(B("I have an account", "已有账户"))}</button>
          <button type="submit" className="sbtn ink big" disabled={(!sell && !what.trim()) || (!at && !where.trim() && !readLine(what).place)}>{L(B("See my plan", "查看我的计划"))}</button>
        </div>
      </form>
      {err && <p className="gate-err" role="alert">{err}</p>}
    </div>
  );
}

export function PlanFirst({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const [hand] = useState(arrived);
  const [said, setSaid] = useState(() => ({ line: hand.line, sell: hand.sell === "other" ? hand.other : hand.sell || VISITOR_SELL[hand.industry ?? ""] || "", place: hand.place }));
  const read = useWorld(said.place);   // the country's own pages, read by the researcher: the plan is drawn again once they answer
  const plan = useMemo(() => {
    const whole = settledLine(said.line, lang);   // the whole line, as they typed it: more than its parts
    if (whole) { const make = (b: string) => firstWorkspace({ what: whole.what, city: whole.city, state: whole.state, lang, brand: b, months: whole.open ? 0 : null, address: whole.address, intake: {} }).state; return { ws: make(hand.brand), make, place: `${whole.city}, ${whole.state}`, say: said.line }; }
    const at = parsePlace(said.place) ?? parsePlace(readLine(said.place).place);
    if (!at) return null;
    const chip = SELLS.find(x => x.en === said.sell);
    const what = chip ? chip[lang === "zh" ? "zh" : "en"] : said.sell;
    if (!what) return null;
    try {
      const months = hand.when >= 0 ? WHEN[hand.when]?.months ?? null : null;
      const make = (b: string) => firstWorkspace({ what, city: at.city, state: at.state, lang, brand: b, months, notFormed: false, legal: "", owner: "", address: "", intake: {} }).state;
      return { ws: make(hand.brand), make, place: `${at.city}, ${at.state}`, say: sayStore(what, `${at.city}, ${at.state}`, lang) || `${what}${lang === "zh" ? "，" : " in "}${at.city}, ${at.state}` };
    } catch { return null; }
  }, [hand, said, lang, read]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the name they give their store, on the forms as they type it (src/cloud/PlanDesk.tsx); the list stays as it is
  const [brand, setBrand] = useState(hand.brand), named = useDeferredValue(brand).trim();
  const desk = useMemo(() => { try { return named && plan ? plan.make(named) : undefined; } catch { return undefined; } }, [plan, named]);
  const [open, setOpen] = useState(true);
  const shown = open && !!plan;
  useEffect(() => {
    if (!shown || !plan) return;
    track("plan_shown");
    // what the plan settled goes on with them: the pay page, and the account that opens on it, ask neither again
    if (!said.line) keepHandoff({ sell: said.sell, market: plan.place, line: sayStore(said.sell, plan.place, lang) }, lang);
    else if (!readHandoff()) keepHandoff({ sell: "", market: plan.place, line: said.line }, lang);
  }, [shown]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return <>{children}</>;
  if (!plan) return <PlanAsk lang={lang} sell={said.sell} place={said.place} onSay={(sell, place) => setSaid({ line: "", sell, place })} onAccount={() => setOpen(false)} />;
  return <PlanBuild lang={lang} ws={plan.ws} desk={desk} place={plan.place} busy={false} err="" visitor brand={hand.brand} onBrand={b => { setBrand(b); keepBrand(b); }}
    onBack={() => { location.href = "/"; }} onNext={() => setOpen(false)} onSkip={() => setOpen(false)}
    onStart={() => { payFirst(plan.say, readLine(plan.say).sell || said.sell); location.href = `/start?lang=${lang}`; }} />;
}

/* Onboarding in four quick answers: the name, what it sells (tap a chip), where (one "City, state" field with suggestions)
   and when (tap a chip). Legal entity and street are optional and tucked away. Then an unchecked "I agree" box for the
   Terms and Privacy Policy (recorded with its version by accept_terms), and the Filing Authorization, granted by
   creating the workspace (create_workspace records authorized_at), stated right beside it. */
const WHEN: { en: string; zh: string; months: number | null }[] = [
  { en: "Within 3 months", zh: "3 个月内", months: 3 }, { en: "In 3 to 6 months", zh: "3 到 6 个月", months: 6 },
  { en: "In 6 to 12 months", zh: "6 到 12 个月", months: 12 }, { en: "Already open", zh: "已开业", months: 0 }, { en: "Not sure yet", zh: "还不确定", months: null },
];

/* A plan Odelia texted, after sign-in: one screen to make it this person's workspace. The Terms box and the Filing
   Authorization are the same as onboarding's. The phone it was texted to is linked only with the main button, which
   sits under the same consent words as Settings (src/consent.ts); the other button opens the plan without it. */
export function ClaimStart({ lang, email, token, peek, onDone, onSkip }: { lang: Lang; email: string; token: string; peek: StartPeek; onDone: (id: string, notice?: string) => void; onSkip: (notice?: string) => void }) {
  const L = (x: Bi) => x[lang];
  const zh = lang === "zh";
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [gone, setGone] = useState(false);
  const [doc, setDoc] = useState<string | null>(null);
  const phone = peek.channel !== "wechat" && !!peek.phone_last4;
  const n = peek.permits ?? 0;
  const place = zh ? peek.place_zh || peek.place : peek.place;
  const claim = async (link: boolean) => {
    if (!agree) { setErr(L(B("Check the box to agree to the Terms of Service and Privacy Policy.", "请勾选同意《服务条款》和隐私政策。"))); return; }
    setBusy(true); setErr("");
    try {
      const r = await claimStart(token, link);
      await api.acceptTerms(UPDATED, r.workspace_id).catch(() => null);
      clearStart();
      const said: Record<StartClaim["phone"], Bi | null> = {
        linked: B(`Your plan is here, and the phone ending in ${peek.phone_last4} is linked. Text Odelia anytime.`, `计划已就绪，尾号 ${peek.phone_last4} 的手机已关联，随时可以发短信给 Odelia。`),
        kept: B("Your plan is here. Your account already has another phone linked, so that one stays.", "计划已就绪。您的账户已关联了另一个手机号，保持不变。"),
        taken: B("Your plan is here. That phone is linked to another Placetta account, so it wasn't linked here.", "计划已就绪。该手机号已关联到另一个快哉账户，所以没有在这里关联。"),
        pin_required: B("Your plan is here. Unlock Settings with your PIN to link the phone.", "计划已就绪。请用设置密码解锁“设置”后再关联手机。"),
        declined: null, none: null,
      };
      const s = said[r.phone];
      onDone(r.workspace_id, s ? L(s) : undefined);
    } catch (e) {
      const c = (e as { code?: string }).code;
      if (c === "start_used" || c === "start_expired" || c === "start_invalid") {
        setGone(true);
        setErr(c === "start_expired" ? L(B("This link has expired. Text Odelia again for a new one, or start here.", "这个链接已过期。请再给 Odelia 发一次消息获取新链接，或在这里开始。"))
          : c === "start_used" ? L(B("This plan was already opened in another account.", "这个计划已在另一个账户中打开。"))
          : L(B("This link doesn't work. Text Odelia again for a new one, or start here.", "这个链接无效。请再给 Odelia 发一次消息获取新链接，或在这里开始。")));
        clearStart();
      } else setErr((e as api.ApiError).message || L(B("Something went wrong. Try again.", "出了点问题，请重试。")));
      setBusy(false);
    }
  };
  return (
    <div className="gate-card wide">
      <div className="gate-bot"><GateBot /></div>
      <h1>{L(B("Your plan is ready.", "您的计划已准备好。"))}</h1>
      <p className="gate-sub">{L(B(`${n} permit${n === 1 ? "" : "s"} for ${peek.what} in ${place}, in the order the agencies want them. It opens as your workspace, and Odelia keeps working on it with you.`, `${place}${peek.what}需要的 ${n} 项许可，已按各机构要求的顺序排好。打开后就是您的工作区，Odelia 会和您一起继续办理。`))}</p>
      {!gone && (
        <form className="onb" onSubmit={e => { e.preventDefault(); void claim(phone); }}>
          <div className="onb-legal">
            <TermsCheck id="claim-agree" lang={lang} checked={agree} onChange={v => { setAgree(v); if (v) setErr(""); }} onDoc={setDoc} />
            <FilingAuthNote lang={lang} onDoc={setDoc} />
            {phone && <p>{L(B(`Link the phone ending in ${peek.phone_last4}, the one Odelia texted, so you can text her about this plan. `, `关联尾号 ${peek.phone_last4} 的手机（即收到 Odelia 消息的手机），就可以发短信和她沟通这个计划。`))}{phoneConsent("link", zh)}</p>}
          </div>
          <div className="onb-act">
            {phone && <button type="button" className="sbtn quiet" disabled={busy || !agree} onClick={() => void claim(false)}>{L(B("Open without linking my phone", "打开，但不关联手机"))}</button>}
            <button type="submit" className="sbtn ink big" disabled={busy || !agree}>{busy ? "…" : phone ? L(B("Open my plan and link my phone", "打开计划并关联手机")) : L(B("Open my plan", "打开计划"))}</button>
          </div>
        </form>
      )}
      {gone && <div className="onb-act"><button type="button" className="sbtn ink big" onClick={() => onSkip()}>{L(B("Continue", "继续"))}</button></div>}
      {err && <p className="gate-err" role="alert">{err}</p>}
      <p className="onb-who">{L(B(`Signed in as ${email}`, `已登录 ${email}`))}</p>
      {doc && <Suspense fallback={null}><LegalText id={doc} lang={lang} onClose={() => setDoc(null)} /></Suspense>}
    </div>
  );
}

/* Onboarding's answers so far, kept in this browser so leaving halfway and coming back resumes where it stopped (the
   way Stripe Atlas and Gusto keep a half-done application). Cleared once the workspace exists. */
type OnbDraft = { line?: string; f?: Record<string, unknown>; more?: Record<string, unknown>; step?: "line" | "more"; agreed?: boolean };
const DRAFT = "placetta-onb-draft";
const draft = {
  get: (): OnbDraft => { try { return JSON.parse(localStorage.getItem(DRAFT) ?? "{}") as OnbDraft; } catch { return {}; } },
  set: (d: OnbDraft) => { try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch { /* storage off */ } },
  clear: () => { try { localStorage.removeItem(DRAFT); } catch { /* storage off */ } },
};

/** Where onboarding stands: two steps, the second optional, so nobody wonders how long this takes. */
function OnbProgress({ lang, step }: { lang: Lang; step: 1 | 2 }) {
  return (
    <div className="onb-prog" role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step} aria-label={lang === "zh" ? `第 ${step} 步，共 2 步` : `Step ${step} of 2`}>
      <span className="on" /><span className={step === 2 ? "on" : ""} />
      <small>{lang === "zh" ? `第 ${step} 步，共 2 步` : `Step ${step} of 2`}</small>
    </div>
  );
}

/* The first screen's examples: one of each kind of business Placetta maps, not only food. Each reads in the line
   parser (src/plan/line.ts) and builds its own plan from the registry: a factory gets the stormwater and air permits,
   a C-corp the Articles of Incorporation. */
const EXAMPLES: Bi[] = [
  // three short ones, then two and two: no example left alone on its row
  B("Milk tea shop in Flushing, NY", "奶茶店，纽约法拉盛"),
  B("Biotech lab in San Diego, CA", "生物科技实验室，圣地亚哥"),
  B("Solar installer in Austin, TX", "太阳能安装公司，德州奥斯汀"),
  B("Packaging factory in Los Angeles, CA", "包装工厂，洛杉矶"),
  B("AI startup (C-corp) in San Francisco, CA", "AI 初创公司（C 型公司），加州旧金山"),
  B("Investment company in New York, NY", "投资公司，纽约"),
  B("Laundry detergent brand in Houston, TX", "洗衣液品牌，德州休斯顿"),
];

/* One line instead of a form: "Milk tea shop at 150 N First St, San Jose, CA" or "奶茶店，法拉盛". What it sells, the city
   and the street are read from the words (src/plan/line.ts, the same reading a first text to Odelia gets); anything
   missing is asked right there, one field at a time. Someone who ticked the Terms when they created their account isn't
   asked again. */
export function Onboard({ lang, email, agreedAtSignup = false, note, line: given = "", onCreated, onCancel }: { lang: Lang; email: string; agreedAtSignup?: boolean; note?: string; line?: string; onCreated: (id: string) => void; onCancel?: () => void }) {
  const L = (x: Bi) => x[lang];
  // answers from the website's questionnaire, if they came that way; otherwise a draft from an earlier visit
  const [hand] = useState(readHandoff);
  const [saved] = useState(() => (hand ? {} as OnbDraft : draft.get()));
  // what they said on the website, whole. Without it (an older hand-over), its parts are put in the same box, where they
  // can be read and changed: kept beside the box, a city without its state overruled whatever was typed (2026-12-23)
  const [told] = useState(() => given || (hand ? hand.line || [hand.sell === "other" ? hand.other : SELLS.find(x => x.en === hand.sell)?.[lang === "zh" ? "zh" : "en"] ?? (hand.sell || VISITOR_SELL[hand.industry ?? ""] || ""), hand.place].filter(Boolean).join(lang === "zh" ? "，" : " in ") : ""));
  const [f, setF] = useState({ brand: hand?.brand ?? "", sell: "", other: "", place: "", state: "", when: hand?.when ?? -1, entity: "", street: "", more: false, ...(saved.f as object) });
  // the one line; what it says fills the answers above unless they were set by hand
  const [line, setLine] = useState(() => told || (saved.line ?? embedLine()));
  // a business that came through a partner answers once whether the partner sees its progress (off unless ticked)
  const [share, setShare] = useState(false);
  // the city box suggests the places the registry maps, each with how many licenses it holds there
  const placeSrc = useMemo(() => placeSource(lang), [lang]);
  // "I already have stores": the free check instead of the one line (src/StoresCheck.tsx)
  const [mode, setMode] = useState<"plan" | "existing">("plan");
  const read = readLine(line);
  // their own words for what it is ("Hot pot restaurant", "奶茶店"), so Odelia knows exactly what she's licensing; a city
  // alone says where and not what
  const own = useMemo(() => whatSaid(line), [line]);
  const sellNow = f.sell || read.sell || (own ? "other" : "");
  // the place as typed, then as read: a slip of the finger is read as the place meant ("Toronot" is Toronto, "Flushng"
  // is Flushing), on the device, as they type (src/forms/world.ts, placeGuess). When the reading was a guess, the line
  // below asks once, with one tap to keep it, take the next likeliest place or type another; the guess holds unanswered.
  const placeTyped = f.place || read.place;
  const guess = useMemo(() => (placeTyped.trim() ? placeGuess(placeTyped) : null), [placeTyped]);
  const placeNow = guess?.text ?? placeTyped;
  useWorld(placeNow);   // the plan below reads what that country's own pages say; it is drawn again when they answer
  const [placeOk, setPlaceOk] = useState("");
  const [placeEdit, setPlaceEdit] = useState(false);
  const askPlace = !!guess && !guess.sure && placeOk !== placeNow && !placeEdit;
  const otherNow = f.other || (sellNow === "other" ? own : "");
  const whenNow = f.when >= 0 ? f.when : read.open ? 3 : 4;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  // ticked once, at sign-up, is enough: the box comes back only for someone who never ticked it (a code sign-in)
  const signedUpAgreed = agreedAtSignup || !!saved.agreed;
  const [agree, setAgree] = useState(signedUpAgreed), [ask, setAsk] = useState(false);
  const [doc, setDoc] = useState<string | null>(null);
  const parsed = parsePlace(placeNow);
  const needState = !!placeNow.trim() && !parsed && !placeNow.includes(",");
  const what = sellNow === "other" ? otherNow.trim() : f.sell ? SELLS.find(x => x.en === sellNow)?.[lang === "zh" ? "zh" : "en"] ?? "" : own && own.length <= 60 ? own : SELLS.find(x => x.en === sellNow)?.[lang === "zh" ? "zh" : "en"] ?? "";
  // the street, when the line names one: it carries into the address, so nobody types it twice
  const streetNow = f.street.trim() || streetIn(line);
  // The second screen: optional answers that let Placetta fill a real application before the plan appears.
  const [step, setStep] = useState<"line" | "about" | "build" | "more">(saved.step === "more" ? "more" : "line");
  const [more, setMore] = useState<More>({ legal: "", notFormed: false, planned: "", owner: "", address: "", ...(saved.more as object) });
  // the intake (src/plan/intake.ts): yes-or-no questions one at a time, only those that apply to what they're opening
  const [intake, setIntake] = useState<Intake>({});
  const [qi, setQi] = useState(0);
  const questions = intakeQuestions(what);
  // every answer is kept as it's typed, so a closed tab resumes here
  useEffect(() => { if (!hand) draft.set({ line, f, more, step: step === "about" || step === "build" ? "line" : step, agreed: signedUpAgreed }); }, [hand, line, f, more, step, signedUpAgreed]);
  /** What the first screen settled (the city and state), or why it can't go on yet. */
  const settle = (agreed = agree) => {
    const city = parsed?.city ?? placeNow.replace(/,.*$/, "").trim();
    const state = parsed?.state ?? f.state;
    if (!what) { setErr(L(B("Say what you're opening, like \"milk tea shop\" or \"packaging factory\".", "请说明您要开办什么业务，例如“奶茶店”或“包装工厂”。"))); return null; }
    if (!city || !state) { setErr(L(B("Add the city and state, like Flushing, NY, or the city and country, like Paris, France.", "请填写城市和州，例如 Flushing, NY；或城市和国家，例如 法国巴黎。"))); return null; }
    if (!agreed) { setErr(""); setAsk(true); return null; }
    return { city, state };
  };
  // Start on the first screen goes to the three questions, with anything already typed in the details box carried over
  const toMore = (agreed = agree) => {
    const at = settle(agreed);
    if (!at) return;
    setErr("");
    const zip = zipIn(line);
    setMore(m => ({ ...m, legal: m.legal || f.entity.trim(), address: m.address || (streetNow ? `${streetNow}, ${at.city}, ${at.state}${zip ? " " + zip : ""}` : "") }));
    setQi(0);
    setStep(questions.length ? "about" : "build");
  };
  /** One answer, then the next question that applies, then the three answers. */
  const answer = (v: boolean | undefined) => {
    const q = questions[qi];
    if (q) setIntake(x => { const n = { ...x }; if (v === undefined) delete n[q.key]; else n[q.key] = v; return n; });
    if (qi + 1 < questions.length) setQi(qi + 1); else setStep("build");
  };
  // what was pasted or dropped on the last screen: extra facts (EIN, website, phone), and the files, saved to Documents
  // once the workspace exists so Odelia reads them (review_documents) with their quotes
  const [found, setFound] = useState<Read>({});
  const [files, setFiles] = useState<File[]>([]);
  /** The plan, the store and the facts, built the same way as for a business that texted Odelia (src/plan/start.ts).
   *  skip: the three answers left out (only what the first screen's details box had). The live build shows this plan. */
  const build = (city: string, state: string, skip: boolean, m: More = more) => {
    const notFormed = !skip && m.notFormed;
    return firstWorkspace({
      what, city, state, lang, brand: f.brand.trim(), months: WHEN[whenNow]?.months ?? null, notFormed,
      legal: notFormed ? "" : (skip ? "" : m.legal.trim()) || f.entity.trim(), planned: notFormed ? (m.planned ?? "").trim() : "", owner: skip ? "" : m.owner.trim(),
      address: (skip ? "" : m.address.trim()) || (streetNow ? `${streetNow}, ${city}, ${state}` : ""),
      intake: Object.fromEntries(Object.entries(intake).filter(([k]) => questions.some(q => q.key === k))),
    });
  };
  const create = async (skip = false, m: More = more) => {
    const at = settle();
    if (!at) return;
    const { city, state } = at;
    // the time to plan runs from this press to the plan on Home (src/pages.tsx reads it)
    firstPlanClock.start();
    setBusy(true); setErr("");
    const { name: brand, state: ws } = build(city, state, skip, m);
    // the EIN, website and phone read from a paste or a document, as business facts with the words they came from
    const extra = ([["ein", B("EIN", "EIN")], ["website", B("Website", "网站")], ["phone", B("Phone", "电话")]] as const)
      .filter(([k, label]) => found[k] && !ws.facts.some(x => x.label.en === label.en))
      .map(([k, label]) => ({ id: "f-" + k, group: "business" as const, label, value: B(found[k]!.value, found[k]!.value), source: B(`From what you pasted: "${found[k]!.quote.slice(0, 80)}"`, `来自您粘贴的内容：“${found[k]!.quote.slice(0, 80)}”`) }));
    if (!skip && extra.length) ws.facts = [...ws.facts, ...extra];
    try {
      const id = await api.createWorkspace(brand, ws);
      // the documents dropped at sign-up, in Documents for Odelia to read (a failed upload doesn't hold up the plan)
      for (const file of skip ? [] : files) await api.uploadDoc(id, file).catch(() => null);
      // the box they checked, recorded with the version they were shown (if it fails, the app asks again)
      await api.acceptTerms(UPDATED, id).catch(() => null);
      await claimReferral(id, share);
      if (hand) consumeHandoff();
      draft.clear();
      onCreated(id);
    } catch (e) { setErr((e as api.ApiError).message); setBusy(false); }
  };
  // the store check's stores, open, with their gaps as the plan
  const createExisting = async (results: StoreResult[], today: string) => {
    const ok = results.filter(r => r.ok);
    if (!ok.length) return;
    if (!agree) { setErr(L(B("Check the box to agree to the Terms of Service and Privacy Policy.", "请勾选同意《服务条款》和隐私政策。"))); return; }
    const first = ok[0], city = first.place.split(",")[0].trim(), kind = STORE_KINDS.find(k => k.en === first.store.what);
    const brand = f.brand.trim() || (lang === "zh" ? `${city}${kind?.zh ?? first.store.what}` : `${first.store.what} in ${city}`);
    setBusy(true); setErr("");
    try {
      const id = await api.createWorkspace(brand, existingWorkspace(toPlan(ok, today), ok, brand));
      await api.acceptTerms(UPDATED, id).catch(() => null);
      await claimReferral(id, share);
      if (hand) consumeHandoff();
      draft.clear();
      onCreated(id);
    } catch (e) { setErr((e as api.ApiError).message); setBusy(false); }
  };
  const legal = (
    <div className="onb-legal">
      <ReferralConsent lang={lang} checked={share} onChange={setShare} />
      {signedUpAgreed
        ? <p>{L(B("You agreed to the ", "您在创建账户时已同意"))}<button type="button" className="lnk" onClick={() => setDoc("terms")}>{L(B("Terms of Service", "《服务条款》"))}</button>{L(B(" and ", "和"))}<button type="button" className="lnk" onClick={() => setDoc("privacy")}>{L(B("Privacy Policy", "隐私政策"))}</button>{L(B(" when you created your account.", "。"))}</p>
        : <TermsCheck id="onb-agree" lang={lang} checked={agree} ask={ask} onChange={v => { setAgree(v); if (v) { setErr(""); setAsk(false); if (ask && step === "line" && mode === "plan") toMore(true); } }} onDoc={setDoc} />}
      <FilingAuthNote lang={lang} onDoc={setDoc} />
    </div>
  );
  const docModal = doc && <Suspense fallback={null}><LegalText id={doc} lang={lang} onClose={() => setDoc(null)} /></Suspense>;
  if (mode === "existing") {
    return (
      <div className="gate-card wide">
        <StoresCheck lang={lang} onApply={(r, t) => void createExisting(r, t)} applyLabel={B("Turn these into my plan", "把这些变成我的计划")} busy={busy} err={err} footer={legal} />
        <button type="button" className="lnk more" onClick={() => { setErr(""); setMode("plan"); }}>{L(B("Opening a new store instead? Describe it in one line", "要开新店？用一句话描述"))}</button>
        <p className="onb-who">{L(B(`Signed in as ${email}`, `已登录 ${email}`))}</p>
        {docModal}
      </div>
    );
  }
  if (step === "about" && questions[qi]) {
    const q = questions[qi], had = intake[q.key];
    return (
      <div className="gate-card wide">
        <p className="gate-sub onb-count">{L(B(`Question ${qi + 1} of ${questions.length}`, `第 ${qi + 1} 题，共 ${questions.length} 题`))}</p>
        <h1 id="onb-q">{L(q.q)}</h1>
        <p className="gate-sub">{L(q.hint)}</p>
        <div className="chips onb-yn" role="radiogroup" aria-labelledby="onb-q">
          <button type="button" role="radio" aria-checked={had === true} className="chip" autoFocus onClick={() => answer(true)}>{L(B("Yes", "是"))}</button>
          <button type="button" role="radio" aria-checked={had === false} className="chip" onClick={() => answer(false)}>{L(B("No", "否"))}</button>
        </div>
        <div className="onb-act onb-act3">
          <button type="button" className="sbtn quiet" onClick={() => { setErr(""); if (qi > 0) setQi(qi - 1); else setStep("line"); }}>{L(B("Back", "返回"))}</button>
          <button type="button" className="sbtn line" onClick={() => answer(undefined)}>{L(B("Not sure", "不确定"))}</button>
        </div>
        <p className="onb-who">{L(B(`Signed in as ${email}`, `已登录 ${email}`))}</p>
      </div>
    );
  }
  // the same city and state settle() reads, without its messages (they were settled to get here)
  const city0 = parsed?.city ?? placeNow.replace(/,.*$/, "").trim(), state0 = parsed?.state ?? f.state;
  if (step === "build" && what && city0 && state0) {
    const where = streetNow ? (lang === "zh" ? `${city0} ${streetNow}` : `${streetNow}, ${city0}`) : `${city0}, ${state0}`;
    return (
      <PlanBuild lang={lang} ws={build(city0, state0, true).state} place={where} busy={busy} err={err}
        onBack={() => { setErr(""); if (questions.length) { setQi(questions.length - 1); setStep("about"); } else setStep("line"); }}
        onNext={() => { setErr(""); setStep("more"); }} onSkip={() => void create(true)} />
    );
  }
  if (step === "more") {
    const ex = parsed ?? { city: placeNow.replace(/,.*$/, "").trim() || "Flushing", state: f.state || "NY" };
    return (
      <MoreStep lang={lang} more={more} setMore={setMore} found={found} setFound={setFound} files={files} setFiles={setFiles} busy={busy} err={err} email={email}
        placeholder={`38 Main St, ${ex.city}, ${ex.state}`} ws={what && city0 && state0 ? build(city0, state0, false).state : undefined}
        onBack={() => { setErr(""); setStep("build"); }}
        onSkip={() => void create(true)} onDone={m => void create(false, m)} />
    );
  }
  return (
    <div className="gate-card wide">
      <OnbProgress lang={lang} step={1} />
      {note && <p className="gate-sub onb-note" role="status">{note}</p>}
      <h1>{L(B("What are you opening, and where?", "您要开办什么业务？开在哪里？"))}</h1>
      <p className="gate-sub">{L(B("One line, with the street if you have it. Your plan for that address appears right away: every license, in order, with fees and timelines.", "一句话就够，有街道地址更好。该地址的计划立刻出现：全部执照按顺序列出，附费用和时间。"))}</p>
      <form className="onb" onSubmit={e => { e.preventDefault(); toMore(); }}>
        <label className="q">
          <span className="sr">{L(B("What and where", "开办什么业务、在哪里"))}</span>
          <input id="onb-line" className="onb-line" value={line} onChange={e => { setLine(e.target.value); setErr(""); }} placeholder={L(B("Milk tea shop at 38 Main St, Flushing, NY", "奶茶店，纽约法拉盛 38 Main St"))} autoFocus autoComplete="off" />
        </label>
        {!line && (
          <div className="chips ex">
            {EXAMPLES.map(x => (
              <button key={x.en} type="button" className="chip" onClick={() => setLine(L(x))}>{L(x)}</button>
            ))}
          </div>
        )}
        {line.trim() && (
          <p className="onb-read" aria-live="polite">
            {what ? <span><I.check />{what}</span> : <span className="miss">{L(B("What kind of business?", "什么类型的业务？"))}</span>}
            {parsed || (placeNow && f.state) || askPlace ? <span><I.check />{guess?.label ?? placeLabel(placeNow)}{!parsed && f.state ? `, ${f.state}` : ""}{askPlace && "?"}</span> : <span className="miss">{L(B("Which city? With its state or country", "哪个城市？请附上所在的州或国家"))}</span>}
            {askPlace && guess && (
              <span className="onb-ask">
                <button type="button" className="chip" onClick={() => { setF({ ...f, place: placeNow }); setPlaceOk(placeNow); }}>{L(B("Yes", "是"))}</button>
                {guess.alt && <button type="button" className="chip" onClick={() => { setF({ ...f, place: guess.alt!.text }); setPlaceOk(guess.alt!.text); }}>{guess.alt.label}</button>}
                <button type="button" className="chip" onClick={() => { setF({ ...f, place: placeNow }); setPlaceEdit(true); }}>{L(B("Another place", "其他地点"))}</button>
              </span>
            )}
            {streetNow && <span><I.check />{streetNow}</span>}
            {whenNow === 3 && <span><I.check />{L(B("Already open", "已开业"))}</span>}
          </p>
        )}
        {line.trim() && ((!read.place && !f.place) || placeEdit) && (
          <label className="q">
            <span>{L(B("City and state", "城市和州"))}</span>
            <SuggestInput id="onb-place" lang={lang} value={f.place} onValue={v => { setF({ ...f, place: v }); setPlaceOk(v); }} source={placeSrc} placeholder="Flushing, NY" />
          </label>
        )}
        {needState && (
          <Select sz="lg" data-prompt id="onb-state" value={f.state} onChange={e => setF({ ...f, state: e.target.value })} aria-label={L(B("State", "州"))}>
            <option value="">{L(B("Which state?", "哪个州？"))}</option>
            {STATES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
          </Select>
        )}

        {f.more ? (
          <div className="q more-box">
            <label><span>{L(B("Business name", "企业名称"))}</span><input id="onb-brand" value={f.brand} onChange={e => setF({ ...f, brand: e.target.value })} placeholder="Moonleaf Tea" autoComplete="organization" /></label>
            <fieldset className="q">
              <legend>{L(B("When do you want to open?", "计划什么时候开业？"))}</legend>
              <div className="chips" role="radiogroup">
                {WHEN.map((x, k) => <button key={x.en} type="button" role="radio" aria-checked={whenNow === k} className="chip" onClick={() => setF({ ...f, when: k })}>{L(x)}</button>)}
              </div>
            </fieldset>
            <div className="two">
              <label><span>{L(B("Legal entity, if formed", "法律实体（如已成立）"))}</span><input id="onb-entity" value={f.entity} onChange={e => setF({ ...f, entity: e.target.value })} placeholder="Moonleaf Tea LLC" /></label>
              <label><span>{L(B("Street address", "街道地址"))}</span><input id="onb-street" value={f.street} onChange={e => setF({ ...f, street: e.target.value })} placeholder="38 Main St" autoComplete="address-line1" /></label>
            </div>
          </div>
        ) : (
          <button type="button" className="lnk more" onClick={() => setF({ ...f, more: true })}>{L(B("Add a name, opening date or address (optional, Odelia asks later)", "添加店名、开业时间或地址（选填，Odelia 之后会问）"))}</button>
        )}

        <button type="button" className="lnk more" onClick={() => { setErr(""); setMode("existing"); }}>{L(B("I already have stores: check what each one needs, free", "我已有门店：免费检查每家店需要的许可"))}</button>
        {legal}
        <div className="onb-act">
          {onCancel && <button type="button" className="sbtn quiet" onClick={onCancel}>{L(B("Cancel", "取消"))}</button>}
          <button type="submit" className="sbtn ink big" disabled={busy}>{busy ? "…" : L(B("Start", "开始"))}</button>
        </div>
      </form>
      {err && <p className="gate-err" role="alert">{err}</p>}
      <p className="onb-who">{L(B(`Signed in as ${email}`, `已登录 ${email}`))}</p>
      {docModal}
    </div>
  );
}
