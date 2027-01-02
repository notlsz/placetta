import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { B, type Bi } from "./bi";
import type { Lang } from "./i18n";
import * as api from "./cloud/api";
import { hqQuote, inviteLink, type BillTo } from "./hqPlan.ts";
import { PUBLISHED } from "./pricing.ts";
import { consentLine, disclosure } from "./contract.ts";
import { fmtDay } from "./time";
import { I } from "./ui";
import { SuggestInput } from "./Suggest";
import { placeSource } from "./suggestions";
import { clearFranchise, noteTowns, readFranchise, storeLine, storeNames, towns, type FranchiseList } from "./cloud/franchise";
import { HqNight } from "./HqNight";
import { lampsOf } from "./hq/lamps";
import { locate } from "./geo/places";
import type { HqRow } from "./hq";

/* The brand plan on Headquarters (src/hqPlan.ts): who pays, the price from locations and people, one invite per new
   location, and, when headquarters pays, its checkout. Works for a headquarters account with no workspace, so it reads
   nothing from the app's context. It knows the stores that haven't joined, so it also makes the first thing on the page:
   every store on the map at night (src/HqNight.tsx), with what there is to do about them. The page says where each goes. */

/** Where a store is: what placetta.com/franchise found, or the app's own table of cities. */
export const placeOf = (place: string, at: Record<string, [number, number]> = {}): [number, number] | null => { const p = at[place] ? null : locate(place); return at[place] ?? (p ? [p.lat, p.lng] : null); };

export function HqRollout({ lang, say, onBrand, brand, rows, loaded, children }: { lang: Lang; say: (s: string) => void; /** the brand's name, as its plan keeps it */ onBrand?: (brand: string) => void;
  /** the stores franchisees share, and whether they've been read */ brand: string; rows: HqRow[]; loaded: boolean; children: (night: ReactNode, plan: ReactNode) => ReactNode }) {
  const b = (x: Bi) => x[lang];
  const zh = lang === "zh";
  const [v, setV] = useState<api.HqPlanView | null | undefined>(undefined);
  // the stores it signed and brought from placetta.com/franchise, until each has its invite
  const [list, setList] = useState<FranchiseList | null>(() => { const l = readFranchise(); noteTowns(l); return l; }), [told] = useState(towns);
  const [ring, setRing] = useState(""), [all, setAll] = useState(false), [every, setEvery] = useState(false);
  const [f, setF] = useState<{ brand: string; billTo: BillTo; tier: "essentials" | "pro" }>({ brand: list?.brand ?? "", billTo: "franchisee", tier: "essentials" });
  const [label, setLabel] = useState("");
  const placeSrc = useMemo(() => placeSource(lang, { only: ["city", "world"] }), [lang]);
  const [made, setMade] = useState<{ label: string; link: string } | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [edit, setEdit] = useState(false);
  const load = useCallback(async () => { try { const x = await api.hqPlanView(); setV(x); if (x?.plan?.brand) onBrand?.(x.plan.brand); if (x?.plan) setF({ brand: x.plan.brand ?? "", billTo: x.plan.bill_to, tier: x.plan.tier }); } catch { setV(null); } }, []);
  useEffect(() => { void load(); }, [load]);
  // back from Stripe before its message is: the payment is said and looked for, so nobody pays twice
  const [back, setBack] = useState(() => /[?&]billing=success\b/.test(location.search)), live = ["active", "trialing", "past_due"].includes(v?.plan?.status ?? "");
  useEffect(() => {
    if (!back) return; if (location.search) history.replaceState(null, "", location.pathname + location.hash);
    if (live) { setBack(false); return; }
    let n = 0; const t = window.setInterval(() => { if (++n > 40) { window.clearInterval(t); setBack(false); } else void load(); }, 3000); return () => window.clearInterval(t);
  }, [back, live, load]);
  const invites = v?.invites, lamps = useMemo(() => lampsOf({ brought: list && v !== null ? storeNames(list) : [], invites, rows, where: p => placeOf(p, told.at), zh }), [list, v, invites, rows, told, zh]);
  const night = (todo?: ReactNode) => (lamps.length ? <HqNight lang={lang} brand={brand} lamps={lamps} month={told.month} ready={loaded && v !== undefined} ring={ring} done={all}>{todo}</HqNight> : null);
  if (v === undefined || v === null) return children(night(v === undefined && list ? <div className="hq-brought" aria-hidden="true" /> : undefined), null);
  const fail = (e: unknown) => { const er = e as api.ApiError; say((zh && er.message_zh) || er.message || String(e)); };
  const run = async (fn: () => Promise<unknown>) => { setBusy(true); try { await fn(); } catch (e) { fail(e); } setBusy(false); };
  const plan = v.plan;
  const q = hqQuote({ billTo: f.billTo, tier: f.tier, locations: v.counts.locations, people: v.counts.people });
  const paying = live;
  const brought = list && <BroughtStores lang={lang} say={say} list={list} plan={plan} invites={v.invites} set={async (brand, billTo) => { setV(await api.hqPlanSet(brand, billTo, "essentials")); setF({ brand, billTo, tier: "essentials" }); if (brand.trim()) onBrand?.(brand.trim()); }}
    onEach={label => setRing(`l:${label}`)} onMade={ok => { if (ok) setAll(true); void load(); }} onDone={() => { clearFranchise(); setList(null); }} />;
  // headquarters, with the stores it signed and nothing set up yet: the one thing to do, and nothing else
  if (!plan && brought) return children(night(brought), null);
  const setup = (
    <form className="sg-form hq-plan-form" onSubmit={e => { e.preventDefault(); void run(async () => { setV(await api.hqPlanSet(f.brand, f.billTo, f.tier)); setEdit(false); say(zh ? "品牌方案已保存。" : "Brand plan saved."); }); }}>
      <input value={f.brand} maxLength={120} onChange={e => setF({ ...f, brand: e.target.value })} placeholder={zh ? "品牌名称" : "Brand name"} aria-label={zh ? "品牌名称" : "Brand name"} />
      <span />
      <label className="check"><input type="radio" name="billto" checked={f.billTo === "franchisee"} onChange={() => setF({ ...f, billTo: "franchisee" })} />{b(B("Each franchisee pays for its own stores", "各加盟商为自己的门店付费"))}</label>
      <label className="check"><input type="radio" name="billto" checked={f.billTo === "hq"} onChange={() => setF({ ...f, billTo: "hq" })} />{b(B("Headquarters pays for every location", "总部为所有门店付费"))}</label>
      <label className="check"><input type="radio" name="tier" checked={f.tier === "essentials"} onChange={() => setF({ ...f, tier: "essentials" })} />{b(B("Essentials", "基础版"))}</label>
      <label className="check"><input type="radio" name="tier" checked={f.tier === "pro"} onChange={() => setF({ ...f, tier: "pro" })} />{b(B("Pro", "专业版"))}</label>
      <div className="sg-form-act">{plan && <button type="button" className="sbtn" onClick={() => setEdit(false)}>{zh ? "取消" : "Cancel"}</button>}<button type="submit" className="sbtn ink" disabled={busy}>{zh ? "保存品牌方案" : "Save the brand plan"}</button></div>
    </form>
  );
  return children(night(brought ?? undefined), (
    <section className="sec hq-rollout">
      <div className="sec-h"><h2>{b(B("Brand plan and rollout", "品牌方案与推广"))}</h2>
        {plan && !edit && !paying && <button type="button" className="more" onClick={() => setEdit(true)}>{zh ? "修改" : "Change"}</button>}</div>
      <p className="sec-sub">{b(B("Each new location joins with one invite. Headquarters sees every location's status the moment it joins, and never pays to see them.", "每家新门店凭一个邀请即可加入。门店加入后总部立即可见其状态，查看本身永不收费。"))}</p>
      {!plan || edit ? setup : (
        <>
          <ul className="sg-list">
            <li className="sg-row"><span className="sg-tx"><b>{plan.bill_to === "hq" ? b(B("Headquarters pays", "总部付费")) : b(B("Franchisees pay", "加盟商付费"))}{plan.brand ? (zh ? `，${plan.brand}` : `, ${plan.brand}`) : ""}</b>
              {v.counts.locations > 0 ? <><small>{zh ? `${v.counts.locations} 家门店，${v.counts.workspaces} 位加盟商，加盟商团队共 ${v.counts.people} 人` : `${v.counts.locations} location${v.counts.locations === 1 ? "" : "s"} across ${v.counts.workspaces} franchisee${v.counts.workspaces === 1 ? "" : "s"}, ${v.counts.people} ${v.counts.people === 1 ? "person" : "people"} on their teams`}</small>
              {q.lines.map((l, i) => <small key={i}>{b(l)}</small>)}</>
              : <small>{plan.bill_to === "hq" ? b(B(`From $${PUBLISHED.hqFromYear.toLocaleString("en-US")} a year, once the first store has joined. Nothing until then.`, `每年 ${PUBLISHED.hqFromYear.toLocaleString("en-US")} 美元起，首家门店加入后支付，在此之前无需付费。`)) : b(B(`$${PUBLISHED.essentialsMonth} a store a month, from each franchisee. Headquarters pays nothing.`, `每家店每月 ${PUBLISHED.essentialsMonth} 美元，由各加盟商支付，总部无需付费。`))}</small>}
              {plan.bill_to === "hq" && q.yearUsd > 0 && <small><b>{zh ? `合计每年 $${q.yearUsd.toLocaleString("en-US")}` : `$${q.yearUsd.toLocaleString("en-US")} a year in all`}</b></small>}
              {paying && plan.period_end && <em>{zh ? `已付费，${fmtDay(plan.period_end, lang, true)} 续费` : `Paid, renews ${fmtDay(plan.period_end, lang, true)}`}</em>}</span></li>
          </ul>
          {back && !paying && <p className="sg-note" role="status">{zh ? "已完成结账。付款确认后方案自动开通，通常只需几秒。" : "Checkout complete. The plan switches on once the payment is confirmed, usually within seconds."}</p>}
          {plan.bill_to === "hq" && !paying && !back && q.locations > 0 && (
            <div className="sg-form">
              <p className="sg-note">{b(disclosure({ years: 1, tier: plan.tier, locations: q.locations, hqYearUsd: q.yearUsd }))}</p>
              <label className="check"><input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />{b(consentLine)}</label>
              <div className="sg-form-act"><button type="button" className="sbtn ink" disabled={busy || !agreed} onClick={() => void run(async () => { location.href = (await api.hqCheckout()).url; })}>{zh ? `付费，每年 $${q.yearUsd.toLocaleString("en-US")}` : `Pay $${q.yearUsd.toLocaleString("en-US")} a year`}</button></div>
            </div>
          )}
          {plan.bill_to === "hq" && paying && <div className="sg-act"><button type="button" className="sbtn quiet" disabled={busy} onClick={() => void run(async () => { await api.hqSync(); await load(); say(zh ? "门店数量已更新。" : "Location count updated."); })}>{zh ? "更新门店数量" : "Update the location count"}</button>
            <button type="button" className="sbtn quiet" disabled={busy} onClick={() => void run(async () => { location.href = (await api.hqPortal()).url; })}>{zh ? "发票、付款卡与取消" : "Invoices, card or cancel"}</button></div>}
          <form className="sg-form invite" onSubmit={e => { e.preventDefault(); void run(async () => { const code = await api.hqInviteCreate(label); setMade({ label, link: inviteLink(location.origin, code) }); setLabel(""); await load(); }); }}>
            <SuggestInput lang={lang} value={label} maxLength={120} onValue={setLabel} source={placeSrc} placeholder={zh ? "新门店（如：奥斯汀 2 号店）" : "New location (Austin store 2)"} aria-label={zh ? "新门店名称" : "New location"} />
            <button type="submit" className="sbtn ink" disabled={busy}>{zh ? "生成邀请" : "Create an invite"}</button>
          </form>
          {made && (
            <div className="sg-form">
              <p className="sg-note">{b(B("Send this link to the location's owner. It works once, for 30 days, and is shown only now.", "把此链接发给该门店的所有者。仅可使用一次，30 天内有效，且只在此刻显示。"))}</p>
              <code className="hq-link">{made.link}</code>
              <div className="sg-form-act"><button type="button" className="sbtn" onClick={() => { void navigator.clipboard?.writeText(made.link).then(() => say(zh ? "已复制" : "Copied")); }}><I.copy />{zh ? "复制链接" : "Copy the link"}</button></div>
            </div>
          )}
          {!brought && v.invites.some(i => !i.revoked) && (
            <ul className="sg-list hq-invites">{v.invites.filter(i => !i.revoked).slice(0, every ? undefined : 6).map(i => (
              <li key={i.id} className="sg-row"><span className="sg-tx"><b>{i.label || (zh ? "邀请" : "Invite")}</b>
                <small>{i.used_at ? (zh ? `${i.workspace ?? "门店"}已于 ${fmtDay(i.used_at, lang, true)} 加入` : `${i.workspace ?? "A location"} joined ${fmtDay(i.used_at, lang, true)}`) : Date.parse(i.expires_at) < Date.now() ? (zh ? "已过期" : "Expired") : (zh ? `有效期至 ${fmtDay(i.expires_at, lang, true)}` : `Open until ${fmtDay(i.expires_at, lang, true)}`)}</small></span>
                {!i.used_at && !i.revoked && <span className="sg-r"><button type="button" className="sbtn quiet" disabled={busy} onClick={() => void run(async () => { await api.hqInviteRevoke(i.id); await load(); })}>{zh ? "撤销" : "Revoke"}</button></span>}</li>))}
              {!every && v.invites.filter(i => !i.revoked).length > 6 && <li><button type="button" className="sbtn line" onClick={() => setEvery(true)}>{zh ? `显示全部 ${v.invites.filter(i => !i.revoked).length} 个` : `Show all ${v.invites.filter(i => !i.revoked).length}`}</button></li>}
            </ul>
          )}
        </>
      )}
    </section>
  ));
}

/** Every store headquarters brought with it, each with an invite of its own, made in one press: the brand plan is set by the same press when there is
 *  none yet. A link is shown while this tab is open (the server keeps only its hash), so the list stays until they have taken it: one by one, all at
 *  once, or as a file. Each link carries its store's own line, so that franchisee's plan is already there. */
const TAB = "placetta-hq-links";
type Made = { label: string; link: string; at: number };
const kept = (): Made[] => { try { const x = JSON.parse(sessionStorage.getItem(TAB) ?? "[]") as Made[]; return Array.isArray(x) ? x.filter(m => m && typeof m.label === "string" && typeof m.link === "string") : []; } catch { return []; } };
const keep = (m: Made[] | null) => { try { if (m) sessionStorage.setItem(TAB, JSON.stringify(m)); else sessionStorage.removeItem(TAB); } catch { /* storage off: they stay on the screen */ } };
function BroughtStores({ lang, say, list, plan, invites, set, onEach, onMade, onDone }: { lang: Lang; say: (s: string) => void; list: FranchiseList; plan: api.HqPlanView["plan"]; invites: api.HqPlanView["invites"];
  /** the brand plan, when this press is the first thing they do here */ set: (brand: string, billTo: BillTo) => Promise<void>; /** one store's link is made */ onEach: (label: string) => void; /** the press is over; ok: with every link made */ onMade: (ok: boolean) => void; onDone: () => void }) {
  const zh = lang === "zh", all = useMemo(() => storeNames(list), [list]), [made, setMade] = useState<Made[]>(kept), [busy, setBusy] = useState(false), [took, setTook] = useState(false), [copied, setCopied] = useState("");
  const [brand, setBrand] = useState(list.brand), [billTo, setBillTo] = useState<BillTo>("franchisee");
  const left = invites.filter(i => !i.used_at && !i.revoked && Date.parse(i.expires_at) > Date.now()), before = left.filter(i => all.some(a => a.label === i.label) && !made.some(m => m.label === i.label));
  const room = Math.max(0, 200 - left.length + before.length), n = Math.min(all.length, room + made.length), done = made.length >= n && n > 0;
  const make = async () => {
    setBusy(true); const out = [...made];
    try {
      if (!plan) await set(brand, billTo);
      for (const s of all.slice(out.length, n)) {
        // one open link a store: made again, the old one stops working
        for (const old of before.filter(i => i.label === s.label)) await api.hqInviteRevoke(old.id);
        const code = await api.hqInviteCreate(s.label); out.push({ label: s.label, link: inviteLink(location.origin, code, storeLine(list.what, s.place)), at: Date.now() }); setMade([...out]); keep(out); onEach(s.label);
      }
    } catch (e) { const er = e as api.ApiError; say((zh && er.message_zh) || er.message || String(e)); }
    setBusy(false); onMade(out.length >= n);
  };
  const text = (t: string, then: () => void) => void navigator.clipboard?.writeText(t).then(then, () => say(zh ? "浏览器未允许复制。" : "This browser didn't allow copying."));
  const save = () => {
    const q = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s), body = [[zh ? "门店" : "Store", zh ? "邀请链接" : "Invite link"], ...made.map(m => [m.label, m.link])].map(r => r.map(q).join(",")).join("\r\n");
    const u = URL.createObjectURL(new Blob(["\ufeff" + body + "\r\n"], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
    a.href = u; a.download = `${(plan?.brand || brand || "Placetta").replace(/[^\p{L}\p{N}]+/gu, " ").trim() || "Placetta"} ${zh ? "邀请" : "invites"}.csv`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); setTook(true);
  };
  const many = all.length === 1 ? "store" : "stores";
  return (
    <div className="hq-brought" data-brought={done ? "made" : busy ? "making" : "ready"}>
      <h3>{done ? (zh ? `${made.length} 家门店的邀请已备好。` : made.length === 1 ? "The invite is ready." : `All ${made.length} invites are ready.`) : busy ? (zh ? `正在生成第 ${made.length + 1} 个，共 ${n} 个` : `${made.length} of ${n}`) : zh ? `您的 ${all.length} 家门店，各一个链接。` : `One link for each of your ${all.length} ${many}.`}</h3>
      <p>{done ? (zh ? "把每个链接发给对应的加盟商。打开后，这家店的许可计划已经在里面。每个链接仅可使用一次，30 天内有效，关闭此页后不再显示。" : "Send each franchisee its own. It opens with that store's permit plan already inside. A link works once, for 30 days, and isn't shown again after you close this page.")
        : zh ? "加盟商打开链接，就能看到自己那家店的许可计划；加入后，您在这里就能看到它的进度。" : "A franchisee opens it to that store's permit plan. The moment they join, you see the store here."}</p>
      {!done && !busy && !plan && !list.brand && <label className="hq-brand"><span>{zh ? "品牌" : "Brand"}</span><input value={brand} maxLength={120} onChange={e => setBrand(e.target.value)} placeholder={zh ? "品牌名称" : "Brand name"} /></label>}
      {!busy && <div className="hq-do">
        {done ? <><button type="button" className="sbtn ink" onClick={save}>{zh ? "下载全部链接" : "Download every link"}</button><button type="button" className="sbtn line" onClick={() => text(made.map(m => `${m.label}\t${m.link}`).join("\n"), () => { setTook(true); say(zh ? "已复制，可直接粘贴到表格或邮件。" : "Copied. Paste them into a spreadsheet or an email."); })}>{zh ? "全部复制" : "Copy all"}</button>{took && <button type="button" className="sbtn line" onClick={() => { keep(null); onDone(); }}>{zh ? "完成" : "Done"}</button>}</>
          : <button type="button" className="sbtn ink" disabled={n === 0} onClick={() => void make()}>{zh ? `生成 ${n} 个邀请` : `Make ${n === 1 ? "the invite" : `all ${n} invites`}`}</button>}
      </div>}
      {/* who pays is one line that can be turned around: each franchisee, unless headquarters says it will */}
      {!done && !busy && !plan && <p className="hq-payer" data-payer={billTo}>{billTo === "hq" ? (zh ? `总部统一支付，每年 ${PUBLISHED.hqFromYear.toLocaleString("en-US")} 美元起，首家门店加入后支付。` : `You pay for all of them, from $${PUBLISHED.hqFromYear.toLocaleString("en-US")} a year, once the first store has joined. `) : (zh ? `各加盟商各付各的，每家店每月 ${PUBLISHED.essentialsMonth} 美元，总部无需付费。` : `Each franchisee pays for its own, $${PUBLISHED.essentialsMonth} a store a month. You pay nothing. `)}
        <button type="button" className="lnk" onClick={() => setBillTo(billTo === "hq" ? "franchisee" : "hq")}>{billTo === "hq" ? (zh ? "改由各加盟商支付" : "Let each one pay instead") : (zh ? "改由总部统一支付" : "Pay for all of them instead")}</button></p>}
      {done ? <ul className="hq-links">{made.map(m => invites.some(i => i.label === m.label && i.used_at && Date.parse(i.used_at) >= m.at - 6e4) ? <li key={m.link}><b>{m.label}</b><em>{zh ? "已加入" : "Joined"}</em></li> : <li key={m.link}><b>{m.label}</b>
          <a className="lnk" href={`mailto:?subject=${encodeURIComponent(zh ? `${m.label}：开店许可计划` : `${m.label}: your permits, in order`)}&body=${encodeURIComponent((zh ? "您好，\n\n这家店需要的每一项许可已按顺序排好：\n" : "Hi,\n\nEvery permit this store needs is already in order here:\n") + m.link + "\n")}`}>{zh ? "写邮件" : "Email it"}</a>
          <button type="button" className="lnk" onClick={() => text(m.link, () => { setTook(true); setCopied(m.link); })}>{copied === m.link ? (zh ? "已复制" : "Copied") : zh ? "复制链接" : "Copy link"}</button></li>)}</ul>
        : <ul className="hq-lamps" aria-hidden="true">{all.slice(0, n).map((s, i) => <li key={i} className={i < made.length ? "on" : ""}>{s.label}</li>)}</ul>}
      {!done && !busy && before.length > 0 && <p className="sg-note">{zh ? `其中 ${before.length} 家已有未使用的邀请。重新生成后，旧链接失效。` : `${before.length} of them ${before.length === 1 ? "has" : "have"} an open invite from before. Made again, the old ${before.length === 1 ? "link stops" : "links stop"} working.`}</p>}
      {all.length > n && !done && <p className="sg-note">{zh ? `最多同时保留 200 个未使用的邀请。` : "Up to 200 invites can be open at a time. The rest can follow as franchisees join."}</p>}
    </div>
  );
}
