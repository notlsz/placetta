import { useCallback, useEffect, useState } from "react";
import { useApp } from "./ctx";
import { I } from "./ui";
import { SetSheet } from "./SetUI";
import * as api from "./cloud/api";
import { catalogEntry, type CatalogEntry } from "../supabase/functions/_shared/mcp_catalog";
import notionLogo from "./assets/integrations/notion.svg";
import airtableLogo from "./assets/integrations/airtable.svg";
import linearLogo from "./assets/integrations/linear.svg";
import asanaLogo from "./assets/integrations/asana.svg";
import hubspotLogo from "./assets/integrations/hubspot.svg";
import stripeLogo from "./assets/integrations/stripe.svg";
import zapierLogo from "./assets/integrations/zapier.svg";
import boxLogo from "./assets/integrations/box.svg";
import gdriveLogo from "./assets/integrations/drive.png";
import gmailLogo from "./assets/integrations/gmail.png";
import slackLogo from "./assets/integrations/slack.png";
import squareLogo from "./assets/integrations/square.svg";
import dropboxLogo from "./assets/integrations/dropbox.svg";

/* Settings, Connections: apps Odelia reaches through their own MCP servers, the way Claude and Perplexity do. The
   catalog apps (Notion, Square, Stripe...) are rows in the one directory in src/Settings.tsx, each app once, beside
   the app's other ways in; this file holds what they share: the list of servers and how to connect one (useMcp), any
   other app by its address (McpCustom), and the sheets for a server's tools and for connecting by address or token
   (McpSheets). What only reads runs right away; the rest waits for an owner's approval, and any tool can be switched
   off. The server side is supabase/functions/integrations/mcp.ts. */

type Tool = { name: string; title?: string; description: string; read_only: boolean; on: boolean };
export type McpServer = { id: string; slug: string; name: string; url: string; catalog_id: string | null; auth: string; status: "connected" | "error"; error: string | null; tools: Tool[] };
type Pin = { locked: boolean; guard: (fn: () => void) => void };

export const MCP_LOGOS: Record<string, string> = {
  notion: notionLogo, airtable: airtableLogo, linear: linearLogo, asana: asanaLogo, hubspot: hubspotLogo, stripe: stripeLogo, zapier: zapierLogo, box: boxLogo,
  gdrive: gdriveLogo, gmail: gmailLogo, slack: slackLogo, square: squareLogo, dropbox: dropboxLogo,
};
export const MCP_MONO = new Set([notionLogo, squareLogo]);
const host = (url: string) => { try { return new URL(url).host; } catch { return url; } };

/** The workspace's MCP servers and the catalog apps that can connect now, shared by every row that offers one. */
export function useMcp(pin: Pin) {
  const { lang, cloud, say } = useApp();
  const zh = lang === "zh";
  const [servers, setServers] = useState<McpServer[]>([]);
  const [ready, setReady] = useState<Record<string, boolean> | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState<{ url: string; name: string; token: string; hint?: string } | null>(null);
  const wsId = cloud?.wsId ?? "";
  const tell = (e: unknown) => { const x = e as api.ApiError; say((zh && x.message_zh) || x.message || (zh ? "出了点问题，请重试。" : "Something went wrong. Try again.")); };
  const load = useCallback(async () => {
    if (!wsId) return;
    // an answer without the list (an older server, or the preview's stand-in backend) is nothing connected, not a crash
    try { setServers((await api.integration<{ servers?: McpServer[] }>(wsId, "mcp_list")).servers ?? []); } catch { /* shown as nothing connected */ }
    try { setReady((await api.integration<{ catalog?: Record<string, boolean> }>(wsId, "mcp_available")).catalog ?? {}); } catch { setReady({}); }
  }, [wsId]);
  useEffect(() => { void load(); }, [load]);
  const demo = () => say(zh ? "登录您的快哉账户后即可连接。" : "Sign in to your Placetta account to connect.");
  const guarded = (fn: () => void) => () => (cloud ? pin.guard(fn) : demo());
  /** Connect: either it's connected now, or the app's sign-in page opens and the app comes back here to finish. */
  const connect = async (key: string, body: Record<string, unknown>) => {
    setBusy(key);
    try {
      const r = await api.integration<{ server?: McpServer; auth_url?: string }>(wsId, "mcp_connect", { ...body, return_to: window.location.href });
      if (r.auth_url) { window.location.href = r.auth_url; return; }
      if (r.server) {
        const n = r.server.tools.length;
        say(zh ? `已连接${r.server.name}。Odelia 现在可以使用其中 ${n} 个工具。` : `${r.server.name} is connected. Odelia can use ${n} of its tools.`);
        setForm(null); setShown(r.server.id);
      }
      await load();
    } catch (e) { tell(e); }
    setBusy(null);
  };
  const act = async (key: string, action: string, body: Record<string, unknown>, done?: string) => {
    setBusy(key);
    try { await api.integration(wsId, action, body); if (done) say(done); await load(); } catch (e) { tell(e); }
    setBusy(null);
  };
  const byCatalog = (id: string) => servers.find(s => s.catalog_id === id);
  /** A catalog app can connect here now: by signing in (its sign-in is set up), or with a token it gives out. */
  const opens = (id: string) => !cloud || !ready || ready[id] !== false;
  const disconnect = (s: McpServer) => {
    if (window.confirm(zh ? `断开${s.name}？Odelia 将不能再使用它的工具。` : `Disconnect ${s.name}? Odelia stops using its tools.`)) void act(s.id, "mcp_disconnect", { id: s.id }, zh ? `已断开${s.name}` : `Disconnected ${s.name}`);
  };
  /** The token form for a catalog app that gives out tokens. */
  const useToken = (e: CatalogEntry) => setForm({ url: e.url, name: e.name, token: "", hint: zh ? e.token!.zh : e.token!.en });
  return { servers, ready, shown, setShown, busy, form, setForm, connect, act, byCatalog, opens, disconnect, useToken, guarded, demo, zh, cloud, owner: !!cloud?.owner, pin };
}
export type Mcp = ReturnType<typeof useMcp>;

/** What Odelia uses a catalog app for, in the page's language. */
export const mcpUse = (id: string, zh: boolean) => { const e = catalogEntry(id); return e ? (zh ? e.use.zh : e.use.en) : ""; };

/** Any other app, by its MCP server's address: the ones connected that way, and Add. */
export function McpCustom({ mcp, q = "", connected = false }: { mcp: Mcp; q?: string; connected?: boolean }) {
  const { zh, cloud, owner, pin } = mcp;
  const needle = q.trim().toLowerCase();
  const custom = mcp.servers.filter(s => !s.catalog_id && (!needle || [s.name, s.url].some(x => x.toLowerCase().includes(needle))));
  if (connected && !custom.length) return null;
  if (needle && !custom.length && !["mcp", "add", "app", "添加", "应用"].some(w => needle.includes(w))) return null;
  return (
    <>
      {custom.map(s => {
        const reads = s.tools.filter(t => t.read_only).length, off = s.tools.filter(t => !t.on).length;
        return (
          <li key={s.id} className="sg-row">
            <span className="sg-logo" aria-hidden="true"><I.plug /></span>
            <span className="sg-tx"><b>{s.name}</b><small>{zh ? `${host(s.url)}，${s.tools.length} 个工具，其中 ${reads} 个只读${off ? `，已关闭 ${off} 个` : ""}` : `${host(s.url)}, ${s.tools.length} tools, ${reads} read only${off ? `, ${off} off` : ""}`}</small></span>
            <span className="sg-r">
              {s.status === "error" ? <em className="bad">{zh ? "需要重新连接" : "Reconnect needed"}</em> : <em className="ok"><I.check />{zh ? "已连接" : "Connected"}</em>}
              <button type="button" className="sbtn quiet" onClick={() => mcp.setShown(x => (x === s.id ? null : s.id))}>{zh ? "工具" : "Tools"}</button>
              {owner && <button type="button" className={"sbtn quiet warm" + (pin.locked ? " pinned" : "")} disabled={mcp.busy === s.id} onClick={mcp.guarded(() => mcp.disconnect(s))}>{pin.locked && <I.lock />}{zh ? "断开" : "Disconnect"}</button>}
            </span>
          </li>
        );
      })}
      {!connected && (owner || !cloud) && (
        <li key="mcp-open" className="sg-row">
          <span className="sg-logo" aria-hidden="true"><I.plus /></span>
          <span className="sg-tx"><b>{zh ? "任何其他应用（MCP）" : "Any other app (MCP)"}</b><small>{zh ? "粘贴应用的 MCP 服务器地址。只读的操作直接执行，会更改内容的操作要等所有者批准。" : "Paste the app's MCP server address. What only reads runs right away; anything that changes something waits for an owner's approval."}</small></span>
          <span className="sg-r"><button type="button" className={"sbtn line" + (pin.locked && cloud ? " pinned" : "")} onClick={mcp.guarded(() => mcp.setForm({ url: "", name: "", token: "" }))}>{pin.locked && cloud && <I.lock />}{zh ? "添加" : "Add"}</button></span>
        </li>
      )}
    </>
  );
}

/** A server's tools, each with its switch; and connecting by address or token. */
export function McpSheets({ mcp }: { mcp: Mcp }) {
  const { zh, cloud, owner, pin } = mcp;
  const srv = mcp.servers.find(s => s.id === mcp.shown);
  const form = mcp.form;
  return (
    <>
      {srv && (
        <SetSheet title={srv.name} sub={host(srv.url)} onClose={() => mcp.setShown(null)} className="mcp-tools">
          {srv.error && <p className="bad">{srv.error}</p>}
          {srv.tools.length ? (
            <ul>
              {srv.tools.map(t => (
                <li key={t.name}>
                  <span className="mcp-t"><b>{t.title || t.name}</b>{t.description && <small>{t.description}</small>}</span>
                  <em className={"mcp-tag" + (t.read_only ? " read" : " ask")}>{t.read_only ? (zh ? "只读" : "Reads only") : (zh ? "需要批准" : "Needs approval")}</em>
                  <label className="switch" title={owner ? undefined : (zh ? "由所有者设置" : "Owners set this")}>
                    <input type="checkbox" checked={t.on} disabled={!owner || mcp.busy === `${srv.id}:${t.name}`} aria-label={zh ? `允许 Odelia 使用 ${t.title || t.name}` : `Let Odelia use ${t.title || t.name}`}
                      onChange={e => { const on = e.target.checked; pin.guard(() => void mcp.act(`${srv.id}:${t.name}`, "mcp_tool", { id: srv.id, tool: t.name, on })); }} />
                    <i />
                  </label>
                </li>
              ))}
            </ul>
          ) : <p className="sg-empty">{zh ? "这个应用没有列出任何工具。" : "This app didn't list any tools."}</p>}
          {owner && <p><button type="button" className="linkish" disabled={mcp.busy === srv.id} onClick={mcp.guarded(() => void mcp.act(srv.id, "mcp_refresh", { id: srv.id }, zh ? "工具列表已更新" : "Tool list updated"))}>{zh ? "重新获取工具列表" : "Get the tool list again"}</button></p>}
        </SetSheet>
      )}
      {form && (owner || !cloud) && (
        <SetSheet title={form.name ? (zh ? `连接${form.name}` : `Connect ${form.name}`) : (zh ? "添加应用" : "Add an app")} onClose={() => mcp.setForm(null)}>
          <p>{form.hint ?? (zh ? "粘贴应用提供的 MCP 服务器地址（以 https:// 开头）。如果应用给了访问令牌，也一并粘贴；否则会打开该应用的登录页面。" : "Paste the MCP server address the app gives you (it starts with https://). If the app gave you an access token, paste it too; otherwise its sign-in page opens.")}</p>
          <form className="sst-form" onSubmit={e => { e.preventDefault(); if (!cloud) { mcp.demo(); return; } pin.guard(() => void mcp.connect("form", { url: form.url.trim(), name: form.name.trim() || undefined, token: form.token.trim() || undefined })); }}>
            <input type="url" required autoFocus value={form.url} onChange={e => mcp.setForm({ ...form, url: e.target.value })} placeholder="https://mcp.example.com/mcp" aria-label={zh ? "服务器地址" : "Server address"} spellCheck={false} autoComplete="off" />
            <input type="text" value={form.name} onChange={e => mcp.setForm({ ...form, name: e.target.value })} placeholder={zh ? "名称（可选）" : "Name (optional)"} aria-label={zh ? "名称" : "Name"} maxLength={60} autoComplete="off" />
            <input type="password" value={form.token} onChange={e => mcp.setForm({ ...form, token: e.target.value })} placeholder={zh ? "访问令牌（可选）" : "Access token (optional)"} aria-label={zh ? "访问令牌" : "Access token"} autoComplete="off" />
            <p className="sg-fine">{zh ? "快哉只连接公共互联网上使用 https 的地址。令牌和登录信息加密保存在保险库中，随时可以断开。" : "Placetta only connects to https addresses on the public internet. Tokens and sign-ins are kept encrypted in a vault, and you can disconnect any time."}</p>
            <div className="sst-act">
              <button type="button" className="sbtn quiet" onClick={() => mcp.setForm(null)}>{zh ? "取消" : "Cancel"}</button>
              <button type="submit" className="sbtn ink" disabled={mcp.busy === "form" || !form.url.trim()}>{mcp.busy === "form" ? (zh ? "正在连接…" : "Connecting...") : (zh ? "连接" : "Connect")}</button>
            </div>
          </form>
        </SetSheet>
      )}
    </>
  );
}
