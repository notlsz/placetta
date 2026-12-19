// An account an AI agent sets up for a business (src/agentSetup.ts; docs/AGENT-COMMERCE.md): kept as a pending plan in
// text_starts (channel "agent", handle "mail:<owner's email>"), and the owner emailed a signed link to approve it. The
// owner signs in with that same address, agrees to the Terms and grants the Filing Authorization; text_start_claim then
// makes the plan their workspace (migration 20261219090000_agent_setup). The agent never sees the link. Used by the
// mcp function (setup_account) and partner-api (POST /v1/setup). Service role.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import { type Env, sendEmail, systemMailReady } from "./email.ts";
import { newStartId, signStart, START_DAYS, startLink, stateTz } from "./text_start.ts";

/** A few links to one inbox a day, and not many in all: the email goes to an address an agent typed. */
export const SETUP_LIMITS = { perEmailDay: 2, allHour: 100 };

let key: string | null = null;
async function monitorKey(admin: SupabaseClient): Promise<string> {
  if (!key) { const { data } = await admin.rpc("monitor_key"); key = typeof data === "string" ? data : ""; }
  return key;
}
const hit = async (admin: SupabaseClient, k: string, limit: number, win: number) => {
  const { data, error } = await admin.rpc("rate_hit", { p_key: k, p_limit: limit, p_window_seconds: win });
  return !error && data === true;
};

export type SetupRow = {
  what: string; place: string; place_zh: string | null; us_state: string; name: string; state: Record<string, unknown>;
  permits: number; lang: "en" | "zh"; owner_email: string; agent: string | null;
};
export type SetupResult = { ok: true; answer: Record<string, unknown> } | { ok: false; why: "limited" | "failed" };

/** The email the owner gets: who set it up, what it holds, the link, and that ignoring it changes nothing. */
export function ownerEmail(r: SetupRow, link: string, expires: Date): { subject: string; text: string } {
  const who = r.agent ? r.agent : null;
  if (r.lang === "zh") {
    const place = r.place_zh || r.place;
    return {
      subject: `请批准您在快哉的${place}${r.what}计划`,
      text: [`${who ? `AI 代理“${who}”` : "一个 AI 代理"}为您在快哉（Placetta）设置了${place}${r.what}的开店许可计划：共 ${r.permits} 项许可，已按各机构要求的顺序排好。`,
        "", `查看并批准：${link}`, "",
        `链接仅对本邮箱有效，${expires.toISOString().slice(0, 10)} 前可用。请用本邮箱登录，同意服务条款并授予申报授权，计划即成为您的工作区。之后每次提交、付款和消息都需要您批准。`,
        "", "如果不是您要求的，忽略这封邮件即可，什么都不会发生。", "", "快哉 Placetta"].join("\n"),
    };
  }
  return {
    subject: `Approve your Placetta plan for ${r.what} in ${r.place}`,
    text: [`${who ? `${who}, an AI agent,` : "An AI agent"} set up Placetta for ${r.name}: ${r.permits} permit${r.permits === 1 ? "" : "s"} for ${r.what} in ${r.place}, in the order the agencies want them.`,
      "", `Review and approve it: ${link}`, "",
      `The link works only for this email address, until ${expires.toISOString().slice(0, 10)}. Sign in with it, agree to the Terms and grant the Filing Authorization, and the plan becomes your workspace. You approve every filing, payment and message after that.`,
      "", "If you didn't ask for this, ignore this email. Nothing happens without you.", "", "Placetta"].join("\n"),
  };
}

/** Keep the plan, sign the owner's link and email it, and tell the team. The answer for the agent, or why not. */
export async function saveSetup(admin: SupabaseClient, env: Env, origin: string, r: SetupRow, answer: Record<string, unknown>, via: "mcp" | "api", now = new Date()): Promise<SetupResult> {
  if (!systemMailReady(env) || !origin) return { ok: false, why: "failed" };
  if (!(await hit(admin, `agent-setup:mail:${r.owner_email}`, SETUP_LIMITS.perEmailDay, 86_400)) || !(await hit(admin, "agent-setup:all", SETUP_LIMITS.allHour, 3600))) return { ok: false, why: "limited" };
  const secret = await monitorKey(admin);
  if (!secret) return { ok: false, why: "failed" };
  const id = newStartId(), exp = Math.floor(now.getTime() / 1000) + START_DAYS * 86400, expires = new Date(exp * 1000);
  const { error } = await admin.from("text_starts").insert({
    id, channel: "agent", handle: `mail:${r.owner_email}`, lang: r.lang, tz: stateTz(r.us_state), what: r.what, place: r.place,
    place_zh: r.place_zh, name: r.name, state: r.state, permits: r.permits, agent: r.agent,
    created_at: now.toISOString(), expires_at: expires.toISOString(), last_in_at: now.toISOString(),
  });
  if (error) { console.error("agent setup save", error.code ?? "", String(error.message ?? "").slice(0, 120)); return { ok: false, why: "failed" }; }
  const link = startLink(origin, await signStart(secret, id, exp));
  const m = ownerEmail(r, link, expires);
  const sent = await sendEmail(env, { from: env("MAIL_FROM")!, to: [r.owner_email], subject: m.subject, text: m.text });
  if (!sent.ok) {
    // a plan nobody was told about can't be approved: take it back
    await admin.from("text_starts").delete().eq("id", id);
    console.error("agent setup mail", sent.status, sent.suppressed?.length ? "suppressed" : "");
    return { ok: false, why: "failed" };
  }
  await sendEmail(env, {
    from: env("MAIL_FROM")!, to: [env("INTENT_ALERT_TO") || "jim.lau@placetta.com"], subject: `Agent setup PS-${id}: ${r.name}`,
    text: [`An agent${r.agent ? ` (${r.agent})` : ""} set up ${r.name}: ${r.what} in ${r.place}, ${r.permits} permits, via ${via}.`,
      `The owner (${r.owner_email}) was emailed the approval link; it becomes a workspace only when they approve.`, `text_starts id ${id}`].join("\n"),
  }).catch(() => undefined);
  console.log(`agent setup PS-${id} via ${via}`);
  return { ok: true, answer: { setup_ref: `PS-${id}`, ...answer, link_expires_at: expires.toISOString() } };
}
