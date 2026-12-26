import { useEffect, useState } from "react";
import { useApp } from "./ctx";
import { B } from "./bi";
import { Btn, Group } from "./Settings";
import * as api from "./cloud/api";
import * as pa from "./cloud/partnersApi";
import { BUSINESS } from "./rewards";

/* Settings, Billing: the owner's invite link (src/rewards.ts BUSINESS) and a box to redeem a Placetta gift card
   (supabase/functions/billing/gift.ts). Owners only, signed in; the sample workspace shows neither. */
export function InviteGiftGroup() {
  const { b, lang, cloud, say } = useApp();
  const zh = lang === "zh";
  const [code, setCode] = useState<string | null>(null);
  const [gift, setGift] = useState("");
  const [busy, setBusy] = useState(false);
  const ws = cloud?.wsId ?? "";
  useEffect(() => { if (ws && cloud?.owner) void pa.friendCode(ws).then(setCode).catch(() => setCode(null)); }, [ws, cloud?.owner]);
  if (!cloud?.owner) return null;
  const link = code ? `https://www.placetta.com/?ref=${code}` : "";
  const copy = async () => { try { await navigator.clipboard.writeText(link); say(zh ? "链接已复制" : "Link copied"); } catch { say(link); } };
  const redeem = async () => {
    setBusy(true);
    try { const r = await api.giftRedeem(ws, gift); setGift(""); say(zh ? `已存入 ${(r.cents / 100).toLocaleString("en-US")} 美元余额` : `$${(r.cents / 100).toLocaleString("en-US")} added as credit`); }
    catch (e) { const x = e as api.ApiError; say((zh && x.message_zh) || x.message); }
    finally { setBusy(false); }
  };
  return (
    <Group id="rewards" title={B("Invite and gift", "邀请与礼品卡")} rows={[
      { label: B("Invite a business", "邀请一家企业"),
        sub: b(B(`They get a month free for each store. You get $${BUSINESS.cashPerStoreUsd} for each store they put on the plan, up to $${BUSINESS.cashMaxUsd.toLocaleString("en-US")}, and a month free.`,
          `对方每家门店免费一个月。对方每开通一家门店，您得 ${BUSINESS.cashPerStoreUsd} 美元，最多 ${BUSINESS.cashMaxUsd.toLocaleString("en-US")} 美元，另加免费一个月。`)),
        right: <Btn onClick={() => void copy()} disabled={!code}>{zh ? "复制链接" : "Copy link"}</Btn> },
      { label: B("Redeem a gift card", "兑换礼品卡"),
        sub: <input className="gift-in" value={gift} onChange={e => setGift(e.target.value)} placeholder="PLCT-XXXX-XXXX-XXXX" aria-label={zh ? "礼品卡代码" : "Gift card code"} autoComplete="off" spellCheck={false} maxLength={24} />,
        right: <Btn guard onClick={() => void redeem()} disabled={busy || gift.replace(/[^A-Za-z0-9]/g, "").length < 12}>{zh ? "兑换" : "Redeem"}</Btn> },
    ]} />
  );
}
