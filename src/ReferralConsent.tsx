import { useCallback, useEffect, useState } from "react";
import { B, type Bi } from "./bi";
import type { Lang } from "./i18n";
import * as pa from "./cloud/partnersApi";
import { addCode, clearTouch, firstValid, readStatusTouch, readTouches } from "./referral";
import { trustSignupClaim } from "./cloud/trustApi";

/* A partner's or a friend's link, at the moment a workspace is made (src/Partner.tsx has the partner's own pages). By
   itself so that a visitor's plan, which only needs this much, doesn't download the partners' pages with it. */

/** Onboarding's one question for a business that came through a partner: may the partner see its progress?
    Off unless the person ticks it. Shows nothing when there's no partner link in this browser. */
export function ReferralConsent({ lang, checked, onChange, onPartner }: { lang: Lang; checked: boolean; onChange: (v: boolean) => void; onPartner?: (org: string | null) => void }) {
  const L = (x: Bi) => x[lang];
  const [org, setOrg] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [code, setCode] = useState("");
  const [miss, setMiss] = useState(false);
  const find = useCallback(async () => {
    const hit = await firstValid(readTouches(), c => pa.partnerLookup(c));
    setOrg(hit?.partner.org_name ?? null);
    onPartner?.(hit?.partner.org_name ?? null);
    return hit;
  }, [onPartner]);
  useEffect(() => { void find(); }, [find]);
  const tryCode = async () => {
    const c = code.trim().toUpperCase();
    if (!/^[A-Z2-9]{8}$/.test(c)) { setMiss(true); return; }
    addCode(c);
    const hit = await find();
    setMiss(!hit);
  };
  if (!org) return (
    <div className="pt-code-in">
      {!typing ? <button type="button" className="lnk" onClick={() => setTyping(true)}>{L(B("Have a partner code?", "有合作伙伴推荐码？"))}</button> : (
        <form className="pt-inline" onSubmit={e => { e.preventDefault(); void tryCode(); }}>
          <input value={code} onChange={e => { setCode(e.target.value); setMiss(false); }} maxLength={8} autoCapitalize="characters" aria-label={L(B("Partner code", "推荐码"))} placeholder={L(B("8-character code", "8 位推荐码"))} />
          <button type="submit" className="sbtn line">{L(B("Add", "添加"))}</button>
          {miss && <small className="pt-warn" role="alert">{L(B("That code isn't an active partner's. Check it with whoever gave it to you.", "该推荐码不属于有效的合作伙伴，请向提供者确认。"))}</small>}
        </form>
      )}
    </div>
  );
  return (
    <div className={"terms-check pt-consent" + (checked ? " on" : "")}>
      <input id="onb-share" type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <label htmlFor="onb-share">{lang === "zh"
        ? `您是通过 ${org} 来到快哉的。允许 ${org} 查看您的开业进展：企业名称、阶段、已批准许可数、开业日期，以及每家门店的执照状态和待办事项，仅此而已。看不到文件、地址、税号或任何人的姓名。可随时在“设置”中停止共享。`
        : `You came to Placetta through ${org}. Let ${org} see your opening progress: business name, stage, permits approved, opening date, and each store's licensing status and what's due. Nothing else: never your documents, addresses, tax IDs or anyone's name. You can stop sharing any time in Settings.`}</label>
      <span className="sr">{L(B("Optional", "选填"))}</span>
    </div>
  );
}

/** After a workspace is created: record the partner this browser came through (the first valid one, within 90 days)
    with the owner's answer about sharing, and the status page whose footer brought it, if any. Nothing happens without
    a link; a refusal (an old link, their own business) is quiet and the next valid code is tried. The touches are used
    up either way. */
export async function claimReferral(ws: string, consent: boolean) {
  const touches = readTouches(), st = readStatusTouch();
  if (!touches.length && !st) return;
  let partner = false;
  for (const t of touches) {
    const r = await pa.referralClaim(ws, t.code, new Date(t.at).toISOString(), consent).catch(() => null);
    if (r) { partner = true; break; }
  }
  // no partner holds any of them: a friend's code (src/rewards.ts), first valid one wins
  if (!partner) for (const t of touches) if (await pa.friendClaim(ws, t.code, new Date(t.at).toISOString()).catch(() => false)) break;
  if (st) await trustSignupClaim(ws, st.ref, new Date(st.at).toISOString()).catch(() => false);
  clearTouch();
}
