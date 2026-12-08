import { Select } from "./ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "./ctx";
import { SetSheet } from "./SetUI";
import { daysFromNow } from "./time";
import { saveFile } from "./files";
import { qrSvg } from "./qr";
import { forHantReader } from "./hantText";
import * as tapi from "./cloud/trustApi";
import * as sampleTrust from "./sampleTrust";
import { DAYS_CHOICES, requestPrompt, SHOW_DEFAULT, SHOW_KEYS, SHOW_WORDS, trustPath, trustSnapshot, trustView, type TrustShow } from "./trust";
import { TrustPage } from "./TrustPage";
import "./trust.css";

/* Status pages, the owner's side (Stores, "Status pages"): share a store's licenses in good standing with a landlord,
   franchisor, insurer, inspector or lender. Pick who it's for, what shows, for how long (or no end date) and, if you
   like, a password; the link and its QR code for the storefront window show once. See how often it was opened (a count,
   nothing about who), how many businesses started Placetta from its footer, change what shows (the page follows at
   once), set or take off its password, revoke in one tap, and answer document requests. In the sample (no account),
   the preview shows exactly what a viewer would see. */

const origin = () => { try { return location.origin; } catch { return ""; } };
const fmt = (iso: string | null | undefined, zh: boolean) => {
  if (!iso) return "";
  const d = new Date(iso);
  return zh ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日` : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

function Switches({ show, onChange, disabled }: { show: TrustShow; onChange: (s: TrustShow) => void; disabled?: boolean }) {
  const { b } = useApp();
  return (
    <div className="ts-switches" role="group">
      {SHOW_KEYS.map(k => (
        <label key={k} className="ts-switch">
          <input type="checkbox" checked={show[k] !== false} disabled={disabled} onChange={e => onChange({ ...show, [k]: e.target.checked })} />
          <span>{b(SHOW_WORDS[k].label)}<small>{b(SHOW_WORDS[k].hint)}</small></span>
        </label>
      ))}
    </div>
  );
}

/** The new link's QR code: download it, or print a sign for the window. Drawn here; the link goes nowhere else. */
function LinkQr({ url, store, zh }: { url: string; store: string; zh: boolean }) {
  const svg = useMemo(() => { try { return qrSvg(url, { px: 512, label: zh ? "状态页二维码" : "Status page QR code" }); } catch { return ""; } }, [url, zh]);
  if (!svg) return null;
  const print = () => {
    const w = window.open("", "_blank", "width=640,height=800");
    if (!w) return;
    // a 繁 reader's sign in Traditional, the store's name as they typed it: /hant.js doesn't run in this window
    w.document.write(forHantReader(`<!doctype html><html lang="${zh ? "zh-CN" : "en"}"><head><meta charset="utf-8"><title>${esc(store)}</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh;font:16px/1.4 system-ui,sans-serif;color:#111;background:#fff;text-align:center}main{display:grid;gap:14px;justify-items:center;padding:32px}h1{font-size:28px;margin:0}svg{width:320px;height:320px}p{margin:0;max-width:22em}</style></head><body><main><h1>${esc(zh ? "执照与许可" : "Our licenses")}</h1>${svg}<p>${esc(zh ? `扫码查看${store}的执照状态，由快哉 Placetta 核实。` : `Scan to see ${store}'s licenses, verified by Placetta.`)}</p></main></body></html>`, [store]));
    w.document.close();
    w.focus();
    setTimeout(() => { try { w.print(); } catch { /* the sign is on screen to print by hand */ } }, 300);
  };
  return (
    <div className="ts-qr">
      <div className="ts-qr-img" dangerouslySetInnerHTML={{ __html: svg }} />
      <small>{zh ? "贴在门店橱窗，房东、保险公司或检查员一扫即可查看。二维码与链接一样只显示这一次。" : "For the storefront window: a landlord, insurer or inspector scans it to see the page. Like the link, it shows only this once."}</small>
      <div className="ts-acts">
        <button type="button" className="pill quiet sm" onClick={() => void saveFile(`placetta-status-${store.replace(/[^\w-]+/g, "-").toLowerCase() || "store"}.svg`, new Blob([svg], { type: "image/svg+xml" }))}>{zh ? "下载二维码" : "Download QR code"}</button>
        <button type="button" className="pill quiet sm" onClick={print}>{zh ? "打印橱窗标识" : "Print a window sign"}</button>
      </div>
    </div>
  );
}

function PasswordEdit({ link, zh, onDone, set }: { link: tapi.TrustLink; zh: boolean; onDone: (msg: string) => void; set: (id: string, password: string) => Promise<boolean> }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async (v: string) => {
    setBusy(true);
    try { await set(link.id, v); setPw(""); onDone(v ? (zh ? "已设置密码" : "Password set") : (zh ? "已取消密码" : "Password taken off")); }
    catch (e) { onDone((e as Error).message); }
    setBusy(false);
  };
  return (
    <div className="ts-pw">
      <input type="password" minLength={6} maxLength={72} autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} aria-label={zh ? "新密码" : "New password"}
        placeholder={link.locked ? (zh ? "新密码" : "New password") : (zh ? "设置密码（至少 6 位）" : "Set a password (6 or more)")} />
      <button type="button" className="pill quiet sm" disabled={busy || pw.length < 6} onClick={() => void go(pw)}>{link.locked ? (zh ? "更改" : "Change") : (zh ? "设置" : "Set")}</button>
      {link.locked && <button type="button" className="pill quiet sm" disabled={busy} onClick={() => void go("")}>{zh ? "取消密码" : "Take it off"}</button>}
    </div>
  );
}

/** A link made by approving Odelia's card (src/App.tsx, share_status): the sheet opens on it, QR code and all, once. */
let handed: { store: string; url: string; prefix: string } | null = null;
export const handOver = (m: { store: string; url: string; prefix: string }) => { handed = m; };

export function TrustShare({ onClose, onBack, store: first }: { onClose: () => void; onBack?: () => void; store?: string }) {
  const { ws, lang, b, cloud, say, ask } = useApp();
  const zh = lang === "zh";
  const stores = ws.stores ?? [];
  const [store, setStore] = useState(first ?? stores[0]?.id ?? "");
  const [label, setLabel] = useState("");
  const [show, setShow] = useState<TrustShow>(SHOW_DEFAULT);
  const [days, setDays] = useState<number>(90);
  const [password, setPassword] = useState("");
  const [links, setLinks] = useState<tapi.TrustLink[] | null>(null);
  const [reqs, setReqs] = useState<tapi.TrustRequest[]>([]);
  const [made, setMade] = useState<{ url: string; prefix: string } | null>(() => {
    const m = handed && (!first || handed.store === first) ? { url: handed.url, prefix: handed.prefix } : null;
    handed = null;
    return m;
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  // With an account the links live on the server. In the sample they live in this browser and work the same way
  // (src/sampleTrust.ts): the same calls, so nothing below asks which one it is talking to.
  const T = cloud ? tapi : sampleTrust;
  const wsId = cloud?.wsId ?? "sample";
  const owner = cloud ? !!cloud.owner : true;
  const today = daysFromNow(0);
  const snap = useMemo(() => (store ? trustSnapshot(ws, store, today) : null), [ws, store, today]);
  const view = useMemo(() => (snap ? trustView(snap, show, today) : null), [snap, show, today]);

  const load = useCallback(async () => {
    try {
      setLinks(await T.trustList(wsId));
      if (owner) setReqs(await T.trustRequests(wsId));
    } catch { setLinks([]); }
  }, [T, wsId, owner]);
  useEffect(() => { void load(); }, [load]);
  // in the sample a request arrives from another tab of this browser: read again when the sheet comes back into view
  useEffect(() => {
    if (cloud) return;
    const on = () => void load();
    window.addEventListener("focus", on); window.addEventListener("storage", on);
    return () => { window.removeEventListener("focus", on); window.removeEventListener("storage", on); };
  }, [cloud, load]);

  const create = async () => {
    if (!snap) return;
    if (password && password.length < 6) { setErr(zh ? "密码至少 6 位。" : "A password is 6 characters or more."); return; }
    setBusy(true); setErr("");
    try {
      const r = await T.trustCreate(wsId, store, label.trim(), show, days, snap, password);
      setMade({ url: origin() + trustPath(r.token), prefix: r.prefix });
      try { window.dispatchEvent(new Event("placetta:trust")); } catch { /* fine */ }
      setLabel(""); setPassword("");
      await load();
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };
  const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); say(zh ? "已复制链接" : "Link copied"); } catch { /* the link is on screen to copy by hand */ } };
  const mine = (links ?? []).filter(l => l.store_id === store);
  const storeName = stores.find(s => s.id === store)?.name;
  const lasts = (d: number) => (d === 0 ? (zh ? "长期有效" : "No end date") : zh ? `${d} 天` : `${d} days`);

  return (
    <SetSheet title={zh ? "共享状态链接" : "Share a status link"} onClose={onClose} back={onBack} className="ts-body"
      foot={stores.length > 0 ? <>
        {!owner && <small>{zh ? "只有所有者可以共享状态页。" : "Only an owner can share a status page."}</small>}
        <button type="button" className="pill ink" disabled={!owner || busy || !snap} onClick={create}>{busy ? (zh ? "正在生成" : "Making the link") : (zh ? "生成链接和二维码" : "Make the link and QR code")}</button>
      </> : undefined}
      sub={zh ? "给房东、保险公司或贷款方：一个链接或二维码，显示每项执照的状态和到期日。不公开文件、税号或姓名，可随时撤销。"
        : "For a landlord, insurer or lender: a link or QR code that shows each license's status and expiry. Never documents, tax IDs or names. Revoke it anytime."}>
      {stores.length > 1 && (
        <label className="ts-field">{zh ? "门店" : "Store"}
          <Select value={store} onChange={e => { setStore(e.target.value); setMade(null); }}>{stores.map(s => <option key={s.id} value={s.id}>{b(s.name)}</option>)}</Select>
        </label>
      )}
      {!stores.length && <p>{zh ? "先添加一家门店，才能共享它的状态页。" : "Add a store first; a status page is for one store."}</p>}

      {made && (
        <div className="ts-new" role="status">
          <b>{zh ? "链接已生成。只显示这一次，请现在复制。" : "Your link is ready. It shows only this once, so copy it now."}</b>
          <code>{made.url}</code>
          <div className="ts-acts">
            <button type="button" className="pill ink sm" onClick={() => copy(made.url)}>{zh ? "复制链接" : "Copy link"}</button>
            <button type="button" className="pill quiet sm" onClick={() => ask(zh ? `起草一封给对方的简短邮件，附上${storeName ? b(storeName) : "门店"}的状态页链接：${made.url}。说明页面显示执照状态和到期日，文件需另行申请。给我批准后再发。`
              : `Draft a short email sharing the status page for ${storeName ? b(storeName) : "our store"}: ${made.url}. Say it shows each license's status and expiry, and that documents are available on request. Show it to me to approve before it goes.`)}>{zh ? "让 Odelia 起草邮件" : "Have Odelia draft the email"}</button>
          </div>
          <LinkQr url={made.url} store={storeName ? b(storeName) : zh ? "门店" : "Store"} zh={zh} />
        </div>
      )}

      {stores.length > 0 && (
        <section className="ts-sec">
          <h3>{zh ? "新建链接" : "New link"}</h3>
          <div className="ts-form">
            <label className="ts-field">{zh ? "给谁（只有您能看到）" : "Who it's for (only you see this)"}
              <input type="text" maxLength={80} value={label} onChange={e => setLabel(e.target.value)} placeholder={zh ? "例如：房东 Westfield" : "For example: Landlord, Westfield"} />
            </label>
            {/* everything else has a default most people keep (what it shows, 90 days, no password): one tap away, not in the way */}
            <details className="ts-more">
              <summary>{zh ? "选项：显示内容、有效期、密码" : "Options: what it shows, how long, a password"}</summary>
            <Switches show={show} onChange={setShow} />
            <div className="ts-field"><span>{zh ? "有效期" : "Lasts"}</span>
              <div className="ts-days" role="group">{DAYS_CHOICES.map(d => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{lasts(d)}</button>)}</div>
            </div>
            <label className="ts-field">{zh ? "密码（选填，告诉对方即可）" : "Password (optional; tell them yourself)"}
              <input type="password" minLength={6} maxLength={72} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder={zh ? "不设密码，任何持有链接的人都能打开" : "Without one, anyone with the link can open it"} />
            </label>
            </details>
            {err && <p className="tp-err" role="alert">{err}</p>}
            {!cloud && <small>{zh ? "这是示例：链接打开的是示例门店的状态页，您的选择都会生效。登录后，链接显示的就是您自己的门店。" : "This is the sample: the link opens the sample store's page, with every choice you make here. With an account it shows your own store."}</small>}
          </div>
        </section>
      )}

      {mine.length > 0 && (
        <section className="ts-sec">
          <h3>{zh ? "已共享的链接" : "Links you've shared"}</h3>
          <p>{zh ? "只统计打开次数，不记录是谁打开的。" : "Only how many times each was opened is counted, never who opened it."}</p>
          <ul className="ts-links">
            {mine.map(l => {
              const on = tapi.linkLive(l);
              const opened = zh ? `打开 ${l.views} 次${l.last_viewed_at ? `，最近 ${fmt(l.last_viewed_at, zh)}` : ""}` : `Opened ${l.views} time${l.views === 1 ? "" : "s"}${l.last_viewed_at ? `, last ${fmt(l.last_viewed_at, zh)}` : ""}`;
              const until = l.expires_at ? (zh ? `有效至 ${fmt(l.expires_at, zh)}` : `Active until ${fmt(l.expires_at, zh)}`) : (zh ? "长期有效" : "Active, no end date");
              const signups = l.signups ? (zh ? `；${l.signups} 家商家经此页开始使用快哉` : `. ${l.signups} business${l.signups === 1 ? "" : "es"} started Placetta from it`) : "";
              return (
                <li key={l.id} className={"ts-link" + (on ? "" : " off")}>
                  <div className="ts-link-top"><b>{l.label || (zh ? "状态链接" : "Status link")}{l.locked ? (zh ? "（设有密码）" : " (password)") : ""}</b><small>{l.prefix}</small></div>
                  <small>
                    {l.revoked_at ? (zh ? `已于 ${fmt(l.revoked_at, zh)} 撤销` : `Revoked ${fmt(l.revoked_at, zh)}`)
                      : !on ? (zh ? `已于 ${fmt(l.expires_at, zh)} 过期` : `Expired ${fmt(l.expires_at, zh)}`)
                      : zh ? `${until}；${opened}${signups}` : `${until}. ${opened}${signups}`}
                  </small>
                  {on && owner && (
                    <details>
                      <summary>{zh ? "显示内容与密码" : "What it shows, and its password"}</summary>
                      <Switches show={l.show} onChange={async s => { try { await T.trustUpdate(l.id, s); await load(); say(zh ? "已更新，页面立即生效" : "Updated. The page follows now"); } catch (e) { say((e as Error).message); } }} />
                      <PasswordEdit link={l} zh={zh} set={T.trustPassword} onDone={async m => { say(m); await load(); }} />
                    </details>
                  )}
                  {on && owner && <div className="ts-acts"><button type="button" className="pill quiet sm" onClick={async () => { try { await T.trustRevoke(l.id); await load(); say(zh ? "已撤销，链接立即失效" : "Revoked. The link stops working now"); } catch (e) { say((e as Error).message); } }}>{zh ? "撤销" : "Revoke"}</button></div>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {owner && reqs.filter(r => r.status === "open").length > 0 && (
        <section className="ts-sec">
          <h3>{zh ? "文件申请" : "Document requests"}</h3>
          <p>{zh ? "页面不会自动发送任何文件。由您决定发送或拒绝。" : "Nothing is sent on its own. You decide to send or decline."}</p>
          {reqs.filter(r => r.status === "open").map(r => (
            <div key={r.id} className="ts-req">
              <b>{r.name}{r.org ? `, ${r.org}` : ""}</b>
              <small>{r.email}{r.note ? `: ${r.note}` : ""}</small>
              <div className="ts-acts">
                <button type="button" className="pill ink sm" onClick={async () => {
                  ask(requestPrompt(r, stores.find(s => s.id === mine.find(l => l.id === r.link_id)?.store_id)?.name, lang));
                  await T.trustRequestClose(r.id, "sent").catch(() => undefined); await load();
                }}>{zh ? "让 Odelia 准备回复" : "Have Odelia prepare the reply"}</button>
                <button type="button" className="pill quiet sm" onClick={async () => { await T.trustRequestClose(r.id, "declined").catch(() => undefined); await load(); }}>{zh ? "拒绝" : "Decline"}</button>
              </div>
            </div>
          ))}
        </section>
      )}

      {view && (
        <section className="ts-sec">
          <h3>{zh ? "对方看到的样子" : "What they'll see"}</h3>
          <div className="ts-preview"><TrustPage token={`sample-${store}`} lang={lang} preview={{ status: "ok", snapshot_at: new Date().toISOString(), expires_at: days ? new Date(Date.now() + days * 864e5).toISOString() : null, ...view }} /></div>
        </section>
      )}
    </SetSheet>
  );
}

/** Mounted once in the app: while the workspace is open, keep every live link's page current: written again (cut to each link's choices by the
 *  database) a few seconds after the workspace changes, only when what a page holds changed. Members and owners only. */
export function TrustSync() {
  const { ws, cloud } = useApp();
  const sent = useRef<Record<string, string>>({});
  const stores = useRef<Set<string> | null>(null);
  const [tick, bump] = useState(0);
  useEffect(() => {
    const k = () => { stores.current = null; bump(n => n + 1); };
    window.addEventListener("placetta:trust", k);
    return () => window.removeEventListener("placetta:trust", k);
  }, []);
  useEffect(() => {
    if (!cloud || cloud.viewer) return;
    let stop = false;
    const t = setTimeout(async () => {
      try {
        if (!stores.current) stores.current = new Set((await tapi.trustList(cloud.wsId)).filter(l => tapi.linkLive(l)).map(l => l.store_id));
        const today = daysFromNow(0);
        for (const id of stores.current) {
          if (stop) return;
          const snap = trustSnapshot(ws, id, today);
          if (!snap) continue;
          const key = JSON.stringify(snap);
          if (sent.current[id] === key) continue;
          await tapi.trustRefresh(cloud.wsId, id, snap);
          sent.current[id] = key;
        }
      } catch { /* the next change tries again */ }
    }, 4000);
    return () => { stop = true; clearTimeout(t); };
  }, [ws, cloud, tick]);
  return null;
}
