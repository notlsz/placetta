import { useCallback, useEffect, useState } from "react";
import { B, type Bi } from "../bi";
import type { Lang } from "../i18n";
import * as api from "./api";
import { dropInvite, invite, setBrandPays } from "./franchise";

/* A store its brand invited, before anything asks it to pay (src/cloud/Paywall.tsx): headquarters may be the one paying. What headquarters will see is
   said first, and nothing is shared until the owner presses Join. The same join as Settings, Team, Headquarters. */
export function JoinBrand({ lang, ws, waiting, onWait, onOpen }: { lang: Lang; ws: string;
  /** joined, and headquarters pays but hasn't yet: the brand's name */ waiting: string; onWait: (brand: string) => void;
  /** the store is covered: open it */ onOpen: () => void }) {
  const L = (x: Bi) => x[lang], [code, setCode] = useState(invite), [busy, setBusy] = useState(false), [said, setSaid] = useState(""), [done, setDone] = useState("");
  const look = useCallback(() => api.paywallStatus(ws).then(s => { if (s.paid) { setBrandPays(ws, null); onOpen(); } return s.paid; }, () => false), [ws, onOpen]);
  // headquarters pays in its own time: looked at again whenever this page is back in front of them
  useEffect(() => { if (!waiting) return; const f = () => { if (!document.hidden) void look(); }; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, [waiting, look]);
  if (!code && !done && !waiting) return null;
  const join = async () => {
    setBusy(true); setSaid("");
    try {
      const r = await api.hqInviteRedeem(ws, code), brand = r.brand ?? L(B("Your brand", "您的品牌")); dropInvite(); setCode("");
      if (r.bill_to !== "hq") setDone(L(B(`You've joined ${brand}. Headquarters sees this store's status, and you pay for your own stores.`, `已加入${brand}。总部可以看到这家店的状态，您为自己的门店付费。`)));
      else { setBrandPays(ws, brand); if (!(await look())) onWait(brand); }
    } catch (e) { const er = e as api.ApiError; setSaid((lang === "zh" && er.message_zh) || er.message); }
    setBusy(false);
  };
  if (waiting) return (
    <section className="pay-brand" data-brand="waiting" aria-label={L(B("Headquarters pays", "总部付费"))}>
      <h2>{L(B(`${waiting} pays for this store.`, `${waiting}为这家店付费。`))}</h2>
      <p role="status">{said || L(B("You've joined, and headquarters can see it. It opens here as soon as they've paid. Your plan is above, and it's yours to keep.", "您已加入，总部已能看到这家店。总部付款后，这里会立即开通。上面的计划一直为您保留。"))}</p>
      <div className="pay-brand-act"><button type="button" className="sbtn ink" disabled={busy} onClick={() => { setBusy(true); void look().then(ok => { setBusy(false); if (!ok) setSaid(L(B("Not yet. We've just looked. Headquarters pays from its own page, under Brand plan.", "还没有。刚刚已查过。总部在自己页面的“品牌方案”中付款。"))); }); }}>{busy ? L(B("Looking", "正在查看")) : L(B("Look again", "再看一次"))}</button>
        <button type="button" className="sbtn" onClick={() => { setBrandPays(ws, null); onWait(""); }}>{L(B("Pay for it myself", "我自己付"))}</button></div>
    </section>
  );
  return (
    <section className="pay-brand" data-brand={done ? "joined" : "invited"} aria-label={L(B("An invite from headquarters", "总部的邀请"))}>
      <h2>{done ? L(B("You're in.", "已加入。")) : L(B("Your brand invited this store.", "您的品牌邀请了这家店。"))}</h2>
      <p role={done ? "status" : undefined}>{done || L(B("Join, and headquarters sees its stage, its licenses and their dates. Never your documents, logins, chats or staff.", "加入后，总部可以看到这家店的阶段、各项执照及其日期，但看不到您的文件、登录信息、对话或员工信息。"))}</p>
      {said && <p role="alert" className="pay-brand-no">{said}</p>}
      {!done && <div className="pay-brand-act"><button type="button" className="sbtn ink" disabled={busy} onClick={() => void join()}>{busy ? L(B("Joining", "正在加入")) : L(B("Join", "加入"))}</button>
        <button type="button" className="sbtn" disabled={busy} onClick={() => { dropInvite(); setCode(""); }}>{L(B("Not now", "暂不"))}</button></div>}
    </section>
  );
}
