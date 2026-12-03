import { B, type Bi } from "./bi";

/* The signing record: proof that an owner turned Autopilot on (or off). The database writes it in the same call that
   signs (migration 20261203090000_signing_records.sql): who, when, from where, what they were shown and agreed to, and
   a seal over the lot chained to the record before it. Nobody can change or delete one, and it outlives the workspace.

   This file is the app's side: what the signing sheet reports about its own screen (each step and its time), and the
   record as sections an owner can read (src/signingPdf.ts lays them out as the PDF they download). Copied from DocuSign's Certificate of Completion: the signer, the
   events with their times, the IP, the disclosure accepted, and the envelope's ID. */

/** What the signing sheet saw happen, by the browser's clock. The database's own time, IP and browser are separate
 *  and are what the record relies on; these say what the person did on the way. */
export type SigningTrail = {
  lang: string; opened_at: string; box_ticked_at?: string; name_typed_at?: string; signature_drawn_at?: string; pressed_at?: string;
  pressed_by_person?: boolean; box_changes: number; opened_document?: boolean; statement_shown: string; authorization_shown: string; button: string;
  document_sha256?: string; page?: string; time_zone?: string; locale?: string; screen?: string; stores: string[]; agencies: string[]; filings: string[];
};
export const stamp = () => new Date().toISOString();
/** The parts of the trail the device itself knows. */
export function device(): Pick<SigningTrail, "page" | "time_zone" | "locale" | "screen"> {
  const out: Pick<SigningTrail, "page" | "time_zone" | "locale" | "screen"> = {};
  try { out.page = location.origin + location.pathname; } catch { /* no page */ }
  try { out.time_zone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* unknown */ }
  try { out.locale = navigator.language; } catch { /* unknown */ }
  try { out.screen = `${screen.width}x${screen.height}`; } catch { /* unknown */ }
  return out;
}
export async function sha256Text(s: string): Promise<string | undefined> {
  try { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return Array.from(new Uint8Array(d)).map(b => b.toString(16).padStart(2, "0")).join(""); }
  catch { return undefined; }
}

export type SigningRecord = {
  id: string; kind: "autopilot_signed" | "autopilot_revoked" | "receipt_sent"; ref?: string | null; workspace_id: string; business?: string | null; grant_id?: string | null;
  user_id?: string | null; email?: string | null; email_verified_at?: string | null; signer_name?: string | null; signer_title?: string | null; at: string;
  ip?: string | null; user_agent?: string | null; document?: string | null; version?: string | null; statement?: string | null; prev_seal?: string | null; seal: string;
  account?: { role?: string; session?: string; assurance?: string; signed_in_by?: { method?: string; timestamp?: number }[]; last_sign_in_at?: string; account_created_at?: string } | null;
  terms?: { authorization?: string; scope?: { stores?: string[]; agencies?: string[]; forms?: string[] }; cap_per_filing?: number | string; cap_monthly?: number | string; expires_at?: string;
    why?: string; stopped_unsent?: number; delivered?: boolean; detail?: string; of_seal?: string } | null;
  signature?: { kind?: string; sha256?: string } | null;
  client?: Partial<SigningTrail> & { backfilled?: boolean; note?: string } | null;
};
export type Verified = { found: boolean; intact?: boolean; chained?: boolean; seal?: string };

const money = (n: unknown) => { const v = Number(n); return Number.isFinite(v) ? `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : ""; };
/** "Dec 3, 2026, 05:01:30 UTC": the record's times are the database's, in UTC, so they read the same to everyone. */
export function whenUtc(iso: string | undefined | null, zh = false): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const clock = d.toISOString().slice(11, 19) + " UTC";
  return zh ? `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${clock}` : `${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}, ${clock}`;
}
const METHOD: Record<string, Bi> = {
  otp: B("a one-time code sent to their email", "发送到邮箱的一次性验证码"), password: B("their password", "密码"), oauth: B("Google or Microsoft sign-in", "Google 或 Microsoft 登录"),
  "sso/saml": B("their company's single sign-on", "企业单点登录"), totp: B("an authenticator app code", "身份验证器验证码"), magiclink: B("a sign-in link sent to their email", "发送到邮箱的登录链接"),
  invite: B("an invite link sent to their email", "发送到邮箱的邀请链接"), recovery: B("a recovery link sent to their email", "发送到邮箱的恢复链接"),
};

export type Section = { title: Bi; rows: { k: Bi; v: string; mono?: boolean }[] };
/** The record as sections of label and value: the signer, what was signed, what it covers, each step, what followed,
 *  and the seal. `all` is every record of the grant (the signing, its receipts, turning it off). */
export function recordSections(all: SigningRecord[], check: Verified | null, zh: boolean): Section[] {
  const s = all.find(r => r.kind === "autopilot_signed") ?? all[0];
  if (!s) return [];
  const t = s.terms ?? {}, c = s.client ?? {}, a = s.account ?? {};
  const how = (a.signed_in_by ?? []).map(m => { const w = METHOD[m.method ?? ""]; return w ? (zh ? w.zh : w.en) : m.method ?? ""; }).filter(Boolean).join(zh ? "、" : ", ");
  const out: Section[] = [];
  out.push({ title: B("Signer", "签署人"), rows: [
    { k: B("Name", "姓名"), v: [s.signer_name, s.signer_title].filter(Boolean).join(", ") },
    { k: B("Account email", "账户邮箱"), v: s.email ? `${s.email}${s.email_verified_at ? (zh ? `（已于 ${whenUtc(s.email_verified_at, true)} 验证）` : ` (verified ${whenUtc(s.email_verified_at)})`) : ""}` : "" },
    { k: B("Role in the business", "在企业中的身份"), v: a.role === "owner" ? (zh ? "所有者" : "Owner") : a.role ?? "" },
    { k: B("Signed in with", "登录方式"), v: how },
    { k: B("Signed in at", "登录时间"), v: whenUtc(a.last_sign_in_at, zh) },
    { k: B("Signed at", "签署时间"), v: whenUtc(s.at, zh) },
    { k: B("IP address", "IP 地址"), v: s.ip ?? "" },
    { k: B("Browser", "浏览器"), v: s.user_agent ?? "" },
  ] });
  const stores = c.stores?.length ? c.stores : t.scope?.stores ?? [], agencies = c.agencies?.length ? c.agencies : t.scope?.agencies ?? [], filings = c.filings?.length ? c.filings : t.scope?.forms ?? [];
  out.push({ title: B("What was signed", "签署的内容"), rows: [
    { k: B("Document", "文件"), v: s.document ?? "" },
    { k: B("Version", "版本"), v: s.version ?? "" },
    { k: B("The authorization", "授权内容"), v: t.authorization ?? "" },
    { k: B("The box they ticked", "勾选的声明"), v: s.statement ?? "" },
    { k: B("Signature", "签名"), v: s.signature?.kind === "drawn" ? (zh ? "手写签名" : "Drawn by hand") : s.signature?.kind === "typed" ? (zh ? "以打字姓名作为签名" : "Typed name adopted as signature") : "" },
    { k: B("Signature hash (SHA-256)", "签名哈希 (SHA-256)"), v: s.signature?.sha256 ?? "", mono: true },
    { k: B("Document hash (SHA-256)", "文件哈希 (SHA-256)"), v: c.document_sha256 ?? "", mono: true },
  ] });
  out.push({ title: B("What it covers", "授权范围"), rows: [
    { k: B("Stores", "门店"), v: stores.join("; ") }, { k: B("Agencies", "机构"), v: agencies.join("; ") }, { k: B("Filings", "申报"), v: filings.join("; ") },
    { k: B("Agency fee caps", "机构费用上限"), v: t.cap_per_filing != null ? (zh ? `每项 ${money(t.cap_per_filing)}，每月 ${money(t.cap_monthly)}` : `${money(t.cap_per_filing)} a filing, ${money(t.cap_monthly)} a month`) : "" },
    { k: B("Lasts until", "有效期至"), v: whenUtc(t.expires_at, zh) },
  ] });
  const steps: Section["rows"] = [
    { k: B("Opened the signing sheet", "打开签署页面"), v: whenUtc(c.opened_at, zh) },
    { k: B("Opened the Filing Authorization", "打开《申报授权书》"), v: c.opened_document ? (zh ? "是" : "Yes") : "" },
    { k: B("Ticked the box", "勾选声明"), v: whenUtc(c.box_ticked_at, zh) },
    { k: B("Typed their name", "输入姓名"), v: whenUtc(c.name_typed_at, zh) },
    { k: B("Drew their signature", "手写签名"), v: whenUtc(c.signature_drawn_at, zh) },
    { k: B(`Pressed "${c.button || "Sign and turn on"}"`, `点击“${c.button || "签署并开启"}”`), v: c.pressed_at ? `${whenUtc(c.pressed_at, zh)}${c.pressed_by_person === true ? (zh ? "，由本人操作（非脚本）" : ", by a person (not a script)") : ""}` : "" },
    { k: B("Recorded by Placetta's database", "快哉数据库记录"), v: whenUtc(s.at, zh) },
    { k: B("Language read", "阅读语言"), v: c.lang ? (c.lang.startsWith("zh") ? "中文" : "English") : "" },
    { k: B("Device time zone and screen", "设备时区与屏幕"), v: [c.time_zone, c.screen].filter(Boolean).join(", ") },
  ];
  if (c.backfilled) steps.unshift({ k: B("Note", "说明"), v: zh ? "此记录在签署之后依据授权本身的数据补写；签署时未记录屏幕上的各个步骤。" : c.note ?? "Written after signing from the grant's own data; the steps on screen were not recorded at signing." });
  out.push({ title: B("Each step", "每一步"), rows: steps });
  const after: Section["rows"] = [];
  for (const r of all) {
    if (r.kind === "receipt_sent") after.push({ k: r.terms?.delivered ? B("Copy emailed to", "副本已发送至") : B("Emailing a copy failed", "副本发送失败"), v: `${r.email ?? ""}, ${whenUtc(r.at, zh)}` });
    if (r.kind === "autopilot_revoked") after.push({ k: B("Turned off", "已关闭"), v: `${r.email ?? ""}, ${whenUtc(r.at, zh)}${r.ip ? `, IP ${r.ip}` : ""}` });
  }
  if (after.length) out.push({ title: B("After signing", "签署之后"), rows: after });
  out.push({ title: B("Seal", "封印"), rows: [
    { k: B("Record", "记录编号"), v: s.id, mono: true },
    { k: B("Seal (SHA-256)", "封印 (SHA-256)"), v: s.seal, mono: true },
    { k: B("Sealed onto", "承接的上一封印"), v: s.prev_seal ?? (zh ? "（链上第一条）" : "(first in the chain)"), mono: true },
    { k: B("Checked just now", "刚刚核验"), v: !check?.found ? "" : check.intact && check.chained ? (zh ? "记录与封印一致，且在链上的位置未变" : "The record matches its seal, and its place in the chain is unchanged")
      : (zh ? "记录与封印不一致，请联系快哉" : "The record does not match its seal. Contact Placetta.") },
  ] });
  return out.map(x => ({ ...x, rows: x.rows.filter(r => r.v) })).filter(x => x.rows.length);
}

/** The record as plain text: what the download falls back to when a PDF can't be made here. */
export function recordText(all: SigningRecord[], check: Verified | null, zh: boolean): string {
  const s = all.find(r => r.kind === "autopilot_signed") ?? all[0];
  const head = zh ? `签署记录：自动驾驶授权\n${s?.business ?? ""}\n` : `Signing record: Autopilot authorization\n${s?.business ?? ""}\n`;
  return head + recordSections(all, check, zh).map(x => `\n${zh ? x.title.zh : x.title.en}\n${x.rows.map(r => `  ${zh ? r.k.zh : r.k.en}: ${r.v}`).join("\n")}`).join("\n") + "\n";
}

export const recordFileName = (s: SigningRecord, ext: "pdf" | "txt") =>
  `${(s.business ?? "business").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "business"}-autopilot-signing-record-${s.at.slice(0, 10)}.${ext}`;
