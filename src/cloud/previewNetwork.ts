/* ------------------------------------------------------------------ *
 * The preview backend's stand-ins for Odelia Network (src/cloud/preview.ts
 * hands these calls here). The same rules as the database
 * (20261222100000_odelia_network.sql), on the browser's own copy: only an
 * owner shares a link, connects, disconnects or answers; the token is kept
 * as SHA-256 and works once for 7 days; the plan is cut by trustClean with
 * numbers and documents off; anything else is an ask.
 * ------------------------------------------------------------------ */

import type { PreviewKit } from "./previewMore";
import { trustClean, type TrustShow } from "../trust";

type Row = Record<string, unknown> & { id?: string | number };
type Claims = { sub: string; aal: string };

const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, "0")).join("");
async function sha256(s: string) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, "0")).join(""); }
const SHOW: TrustShow = { name: true, address: true, agency: true, expiry: true, verified: true, numbers: false, docs: false };

export async function networkRpc(fn: string, body: Record<string, unknown>, c: Claims, k: PreviewKit): Promise<Response | null> {
  if (!fn.startsWith("odelia_net_")) return null;
  const inv = () => k.t("odelia_invites"), links = () => k.t("odelia_links"), plans = () => k.t("odelia_plans"), asks = () => k.t("odelia_asks"), sets = () => k.t("odelia_network_settings");
  const ws = String(body.ws ?? "");
  const deny = (m = "Only an owner of this workspace can do that.") => k.pgErr(m, "42501", 403);
  const nameOf = (id: unknown) => String(k.t("workspaces").find(w => w.id === id)?.name ?? "A Placetta business");
  const shares = (id: unknown) => (sets().find(s => s.workspace_id === id)?.share_plans ?? true) !== false;
  const live = (l: Row) => !l.revoked_at;
  const linkFor = (w: string, id: unknown) => links().find(l => l.id === id && live(l) && (l.a_ws === w || l.b_ws === w));
  const canAsk = (w: string) => k.isMember(w, c) && !k.t("workspace_members").some(m => m.workspace_id === w && m.user_id === c.sub && m.role === "viewer");
  const update = (w: unknown, en: string, zh: string, ben: string, bzh: string, dedupe: string) => {
    const ups = k.t("updates");
    if (!ups.some(u => u.workspace_id === w && u.dedupe === dedupe)) ups.push({ id: k.uuid(), workspace_id: w, kind: "team", title: { en, zh }, body: { en: ben, zh: bzh }, dedupe, created_at: k.now(), read_at: null });
  };
  const askRow = (a: Row) => ({ id: a.id, body: a.body, status: a.status, reply: a.reply, at: a.created_at, closed_at: a.closed_at ?? null });
  const peersOf = (w: string) => links().filter(l => live(l) && (l.a_ws === w || l.b_ws === w)).map(l => {
    const o = l.a_ws === w ? l.b_ws : l.a_ws, pl = plans().find(p => p.workspace_id === o);
    const mine = asks().filter(a => a.link_id === l.id && a.from_ws === w), theirs = asks().filter(a => a.link_id === l.id && a.to_ws === w);
    const newest = (x: Row[]) => [...x].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 20).map(askRow);
    return { link_id: l.id, name: nameOf(o), since: l.created_at, sharing: shares(o), plan: shares(o) ? pl?.plan ?? null : null, plan_at: shares(o) ? pl?.updated_at ?? null : null, asked: newest(mine), asks_in: newest(theirs) };
  });
  switch (fn) {
    case "odelia_net_list": {
      if (!k.isMember(ws, c)) return deny("Not a member of this workspace.");
      return k.json({ share_plans: shares(ws), peers: peersOf(ws),
        invites: k.isOwner(ws, c) ? inv().filter(i => i.workspace_id === ws && !i.used_at && !i.revoked_at && String(i.expires_at) > k.now()).map(i => ({ id: i.id, prefix: i.prefix, created_at: i.created_at, expires_at: i.expires_at })) : [] });
    }
    case "odelia_net_invite": {
      if (!k.isOwner(ws, c)) return deny("Only an owner of this workspace can share a link to connect.");
      if (inv().filter(i => i.workspace_id === ws && !i.used_at && !i.revoked_at && String(i.expires_at) > k.now()).length >= 10) return k.pgErr("Up to 10 open links at a time. Cancel one first.");
      const tok = hex(24), id = k.uuid(), expires_at = new Date(Date.now() + 7 * 864e5).toISOString();
      inv().push({ id, workspace_id: ws, prefix: tok.slice(0, 8), token_hash: await sha256(tok), created_by: c.sub, created_at: k.now(), expires_at, used_at: null, revoked_at: null });
      k.audit(ws, c.sub, "you", "Shared a link to connect Odelia", "分享了 Odelia 连接链接", { en: "Odelia Network", zh: "Odelia 网络" });
      k.save();
      return k.json({ id, prefix: tok.slice(0, 8), token: tok, expires_at });
    }
    case "odelia_net_peek": {
      const tok = String(body.p_token ?? "");
      if (!/^[0-9a-f]{48}$/.test(tok)) return k.json({ status: "gone" });
      const h = await sha256(tok), i = inv().find(x => x.token_hash === h);
      return k.json(!i || i.used_at || i.revoked_at || String(i.expires_at) <= k.now() ? { status: "gone" } : { status: "ok", name: nameOf(i.workspace_id) });
    }
    case "odelia_net_revoke_invite": {
      const i = inv().find(x => x.id === body.p_id);
      if (!i || !k.isOwner(String(i.workspace_id), c)) return deny();
      i.revoked_at ??= k.now(); k.save();
      return k.json(true);
    }
    case "odelia_net_accept": {
      if (!k.isOwner(ws, c)) return deny("Only an owner of this workspace can connect it.");
      const tok = String(body.p_token ?? "");
      const gone = () => k.pgErr("That link doesn't work. Ask for a new one.", "P0002", 400);
      if (!/^[0-9a-f]{48}$/.test(tok)) return gone();
      const h = await sha256(tok), i = inv().find(x => x.token_hash === h);
      if (!i || i.used_at || i.revoked_at || String(i.expires_at) <= k.now()) return gone();
      if (i.workspace_id === ws) return k.pgErr("That link is your own. Send it to the business you want to connect with.", "22023", 400);
      let l = links().find(x => live(x) && ((x.a_ws === ws && x.b_ws === i.workspace_id) || (x.b_ws === ws && x.a_ws === i.workspace_id)));
      if (!l) links().push(l = { id: k.uuid(), a_ws: i.workspace_id, b_ws: ws, created_at: k.now(), created_by: c.sub, revoked_at: null });
      i.used_at = k.now(); i.used_by = ws;
      for (const [w, other] of [[i.workspace_id, ws], [ws, i.workspace_id]]) {
        update(w, `Odelia is connected with ${nameOf(other)}`, `Odelia 已与${nameOf(other)}连接`, "Your Odelias can coordinate shared plans. Anything else waits for an owner's approval.", "双方的 Odelia 可以协调共享计划，其他信息需所有者批准。", `odelia-link:${l.id}`);
        k.audit(String(w), w === ws ? c.sub : null, "you", "Connected Odelia", "连接了 Odelia", { en: nameOf(other), zh: nameOf(other) });
      }
      k.save();
      return k.json({ link_id: l.id, name: nameOf(i.workspace_id) });
    }
    case "odelia_net_disconnect": {
      const l = links().find(x => x.id === body.p_link && live(x));
      if (!l) return k.json(false);
      const me = k.isOwner(String(l.a_ws), c) ? l.a_ws : k.isOwner(String(l.b_ws), c) ? l.b_ws : null;
      if (!me) return deny("Only an owner can disconnect.");
      const other = me === l.a_ws ? l.b_ws : l.a_ws;
      l.revoked_at = k.now();
      for (const a of asks()) if (a.link_id === l.id && a.status === "open") { a.status = "declined"; a.closed_at = k.now(); }
      update(other, `${nameOf(me)} disconnected from Odelia Network`, `${nameOf(me)} 已断开 Odelia 网络连接`, "Neither Odelia reads anything of the other's now.", "双方的 Odelia 不再读取对方的任何信息。", `odelia-unlink:${l.id}`);
      k.audit(String(me), c.sub, "you", "Disconnected Odelia", "断开了 Odelia 连接", { en: nameOf(other), zh: nameOf(other) });
      k.audit(String(other), null, "you", "Disconnected Odelia", "断开了 Odelia 连接", { en: nameOf(me), zh: nameOf(me) });
      k.save();
      return k.json(true);
    }
    case "odelia_net_settings": {
      if (!k.isOwner(ws, c)) return deny("Only an owner can change what Odelia shares.");
      const on = body.p_share_plans !== false;
      const s = sets().find(x => x.workspace_id === ws);
      if (s) s.share_plans = on; else sets().push({ id: ws, workspace_id: ws, share_plans: on });
      if (!on) { const all = plans(); for (let j = all.length - 1; j >= 0; j--) if (all[j].workspace_id === ws) all.splice(j, 1); }
      k.save();
      return k.json(on);
    }
    case "odelia_net_publish": {
      if (!canAsk(ws)) return deny("Only the business's team can update its shared plan.");
      if (!shares(ws)) return k.json(false);
      const p = (body.p_plan ?? {}) as { stores?: unknown[] };
      const plan = { stores: (Array.isArray(p.stores) ? p.stores : []).slice(0, 60).filter(s => s && typeof s === "object").map(s => trustClean(s, SHOW)) };
      const row = plans().find(x => x.workspace_id === ws);
      if (row) Object.assign(row, { plan, updated_at: k.now() }); else plans().push({ id: ws, workspace_id: ws, plan, updated_at: k.now() });
      k.save();
      return k.json(true);
    }
    case "odelia_net_ask": {
      if (!canAsk(ws)) return deny("Only the business's team can ask a connected Odelia.");
      const l = linkFor(ws, body.p_link);
      if (!l) return k.pgErr("You're not connected with that business any more.", "P0002", 400);
      const t = String(body.p_body ?? "").trim().slice(0, 600);
      if (!t) return k.pgErr("Say what to ask.", "22023", 400);
      const other = l.a_ws === ws ? l.b_ws : l.a_ws, id = k.uuid();
      asks().push({ id, link_id: l.id, from_ws: ws, to_ws: other, body: t, asked_by: c.sub, status: "open", reply: "", created_at: k.now(), closed_at: null });
      update(other, `${nameOf(ws)}'s Odelia asks`, `${nameOf(ws)} 的 Odelia 提出请求`, `${t}\n\nNothing was shared. Open Settings, Odelia Network to share an answer or decline.`, `${t}\n\n尚未共享任何内容。在“设置 > Odelia 网络”中回复或拒绝。`, `odelia-ask:${id}`);
      k.audit(ws, c.sub, "you", "Asked a connected Odelia", "向已连接的 Odelia 提出请求", { en: `${nameOf(other)}: ${t.slice(0, 120)}`, zh: `${nameOf(other)}：${t.slice(0, 120)}` });
      k.save();
      return k.json({ id, to: nameOf(other) });
    }
    case "odelia_net_answer": {
      const a = asks().find(x => x.id === body.p_ask);
      if (!a || !k.isOwner(String(a.to_ws), c)) return deny("Only an owner can answer for this business.");
      if (a.status !== "open") return k.json(false);
      const st = String(body.p_status), r = String(body.p_reply ?? "").trim().slice(0, 1000);
      if (st !== "shared" && st !== "declined") return k.pgErr("Share or decline.", "22023", 400);
      if (st === "shared" && !r) return k.pgErr("Write the answer to share.", "22023", 400);
      Object.assign(a, { status: st, reply: st === "shared" ? r : "", closed_at: k.now() });
      update(a.from_ws, st === "shared" ? `${nameOf(a.to_ws)} answered` : `${nameOf(a.to_ws)} declined to share`, st === "shared" ? `${nameOf(a.to_ws)} 已回复` : `${nameOf(a.to_ws)} 拒绝共享`,
        `You asked: ${String(a.body).slice(0, 300)}${st === "shared" ? `\n\n${r}` : ""}`, `您的请求：${String(a.body).slice(0, 300)}${st === "shared" ? `\n\n${r}` : ""}`, `odelia-answer:${a.id}`);
      k.save();
      return k.json(true);
    }
    default: return null;
  }
}
