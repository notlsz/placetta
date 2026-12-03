// The receipt for a signing record (migration 20261203090000_signing_records.sql): when an owner signs Autopilot on, or
// turns it off, the signer and every owner of the business get the record by email, with its seal. It is the copy of the
// proof that sits outside Placetta: in the customer's own inbox, at the time, where "I never clicked that" would have
// been answered then. Each send (delivered or not) is itself written to the record's chain (signing_receipt).
//
// Pure where it can be (receiptMessage), and the rest takes its database and mailer, so signing_receipt_test.ts runs it.

export type SigningRecord = {
  id: string; kind: "autopilot_signed" | "autopilot_revoked" | "receipt_sent"; workspace_id: string; business?: string | null; grant_id?: string | null;
  email?: string | null; signer_name?: string | null; signer_title?: string | null; at: string; ip?: string | null; user_agent?: string | null;
  document?: string | null; version?: string | null; statement?: string | null; seal: string;
  terms?: { scope?: { stores?: string[]; agencies?: string[]; forms?: string[] }; cap_per_filing?: number | string; cap_monthly?: number | string; expires_at?: string; stopped_unsent?: number } | null;
  client?: { lang?: string; stores?: string[]; agencies?: string[]; filings?: string[]; box_ticked_at?: string; pressed_at?: string } | null;
  signature?: { kind?: string } | null;
};
export type Due = { record: SigningRecord; to_email: string };
export type ReceiptDb = {
  due(ws: string | null, limit: number): Promise<Due[]>;
  wrote(record: string, email: string, delivered: boolean, detail: string): Promise<void>;
};
export type Mailer = (to: string, subject: string, text: string, html: string) => Promise<{ ok: boolean; detail?: string }>;

const esc = (x: string) => x.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
const money = (n: unknown) => { const v = Number(n); return Number.isFinite(v) ? `$${v.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : ""; };
/** "2026-12-03T05:01:30.123456Z" as "Dec 3, 2026, 05:01:30 UTC". */
export const whenUtc = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}, ${d.toISOString().slice(11, 19)} UTC`;
};
const list = (xs: string[] | undefined, fallback: string[] | undefined) => (xs?.length ? xs : fallback ?? []).slice(0, 40);

/** The rows of the record a person reads: label (English, Chinese) and value. The same rows are in the app's download. */
export function receiptRows(r: SigningRecord): { en: string; zh: string; v: string }[] {
  const t = r.terms ?? {}, c = r.client ?? {}, on = r.kind === "autopilot_signed";
  const rows: { en: string; zh: string; v: string }[] = [
    { en: on ? "Signed by" : "Turned off by", zh: on ? "签署人" : "关闭人", v: r.signer_name ? [r.signer_name, r.signer_title].filter(Boolean).join(", ") + (r.email ? ` (${r.email})` : "") : r.email ?? "" },
    { en: "Business", zh: "企业", v: r.business ?? "" },
    { en: "When", zh: "时间", v: whenUtc(r.at) },
    { en: "From", zh: "来源", v: [r.ip ? `IP ${r.ip}` : "", r.user_agent ?? ""].filter(Boolean).join(", ") },
  ];
  if (on) {
    rows.push({ en: "Agreed to", zh: "同意的内容", v: `${r.statement ?? ""} (Filing Authorization ${r.version ?? ""})` });
    const stores = list(c.stores, t.scope?.stores), agencies = list(c.agencies, t.scope?.agencies), filings = list(c.filings, t.scope?.forms);
    if (stores.length) rows.push({ en: "Stores", zh: "门店", v: stores.join("; ") });
    if (agencies.length) rows.push({ en: "Agencies", zh: "机构", v: agencies.join("; ") });
    if (filings.length) rows.push({ en: "Filings", zh: "申报", v: filings.join("; ") });
    if (t.cap_per_filing != null) rows.push({ en: "Fee caps", zh: "费用上限", v: `${money(t.cap_per_filing)} a filing, ${money(t.cap_monthly)} a month` });
    if (t.expires_at) rows.push({ en: "Lasts until", zh: "有效期至", v: whenUtc(t.expires_at) });
    if (r.signature?.kind) rows.push({ en: "Signature", zh: "签名", v: r.signature.kind === "drawn" ? "Drawn by hand" : "Typed name" });
  } else if (t.stopped_unsent != null) {
    rows.push({ en: "Filings stopped before sending", zh: "发送前停止的申报", v: String(t.stopped_unsent) });
  }
  rows.push({ en: "Record", zh: "记录编号", v: r.id }, { en: "Seal (SHA-256)", zh: "封印 (SHA-256)", v: r.seal });
  return rows.filter((x) => x.v);
}

/** The email: English, then Chinese. Says what was signed, by whom, when and from where, how to turn it off, and what
 *  to do if it wasn't them. */
export function receiptMessage(r: SigningRecord, app: string): { subject: string; text: string; html: string } {
  const on = r.kind === "autopilot_signed", biz = r.business || "your business", who = r.signer_name || r.email || "An owner";
  const rows = receiptRows(r), settings = app ? `${app}/app/?ws=${encodeURIComponent(r.workspace_id)}` : "";
  const subject = (on ? `Autopilot is on for ${biz}: your signing record` : `Autopilot is off for ${biz}: your record`).slice(0, 180) + (on ? " / 自动驾驶已开启" : " / 自动驾驶已关闭");
  const lead = on
    ? `${who} signed the Autopilot authorization for ${biz}. Odelia may now file what it covers without asking each time, within the caps below.`
    : `${who} turned off Autopilot for ${biz}. Odelia asks before each filing again.`;
  const leadZh = on ? `${who} 已为 ${biz} 签署自动驾驶授权。在下列上限内，Odelia 可以直接提交授权范围内的申报，无需每次询问。` : `${who} 已为 ${biz} 关闭自动驾驶。此后每项申报都会先征得您的同意。`;
  const keep = "Keep this email. It is your copy of the signing record, and Placetta keeps the same record under the same seal.";
  const keepZh = "请保留此邮件。这是您的签署记录副本，快哉以同一封印保存同一份记录。";
  const notYou = on ? "If you did not sign this, reply to this email now and turn Autopilot off in Settings, Autopilot. It takes one tap and stops anything not yet sent."
    : "If you did not do this, reply to this email.";
  const notYouZh = on ? "如果这不是您本人的操作，请立即回复此邮件，并在“设置 > 自动驾驶”中一键关闭，尚未发出的申报会立即停止。" : "如果这不是您本人的操作，请回复此邮件。";
  const text = `${lead}\n\n${rows.map((x) => `${x.en}: ${x.v}`).join("\n")}\n\n${keep}\n${notYou}${settings ? `\n\nOpen Placetta: ${settings}` : ""}\n\n` +
    `${leadZh}\n\n${rows.map((x) => `${x.zh}：${x.v}`).join("\n")}\n\n${keepZh}\n${notYouZh}\n`;
  const table = (zh: boolean) => `<table style="border-collapse:collapse;width:100%;font-size:13.5px;line-height:1.5">${rows.map((x) =>
    `<tr><td style="padding:6px 14px 6px 0;color:#5B6470;vertical-align:top;white-space:nowrap">${esc(zh ? x.zh : x.en)}</td><td style="padding:6px 0;color:#0E1116;word-break:break-word">${esc(x.v)}</td></tr>`).join("")}</table>`;
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;padding:28px 22px;color:#0E1116">
<p style="font-size:13px;color:#5B6470;margin:0 0 6px">Placetta, ${esc(biz)}</p>
<h1 style="font-size:19px;margin:0 0 12px">${on ? "Autopilot is on" : "Autopilot is off"}</h1>
<p style="font-size:14px;line-height:1.55;margin:0 0 16px">${esc(lead)}</p>
${table(false)}
<p style="font-size:13px;line-height:1.55;color:#5B6470;margin:16px 0 0">${esc(keep)}</p>
<p style="font-size:13px;line-height:1.55;color:#0E1116;margin:8px 0 0"><b>${esc(notYou)}</b></p>
${settings ? `<p style="margin:20px 0 0"><a href="${esc(settings)}" style="display:inline-block;background:#0E1116;color:#fff;text-decoration:none;padding:10px 18px;border-radius:999px;font-size:14px">Open Placetta</a></p>` : ""}
<div style="height:28px"></div>
<h1 style="font-size:17px;margin:0 0 12px">${on ? "自动驾驶已开启" : "自动驾驶已关闭"}</h1>
<p style="font-size:14px;line-height:1.6;margin:0 0 16px">${esc(leadZh)}</p>
${table(true)}
<p style="font-size:13px;line-height:1.6;color:#5B6470;margin:16px 0 0">${esc(keepZh)}</p>
<p style="font-size:13px;line-height:1.6;color:#0E1116;margin:8px 0 0"><b>${esc(notYouZh)}</b></p></div>`;
  return { subject, text, html };
}

/** Send every receipt that's owed (for one workspace, or all), and write down what happened to each. */
export async function sendReceipts(db: ReceiptDb, mail: Mailer, o: { app: string; ws?: string | null; limit?: number }) {
  const out = { sent: 0, failed: 0 };
  for (const d of await db.due(o.ws ?? null, o.limit ?? 20)) {
    const m = receiptMessage(d.record, o.app);
    let r: { ok: boolean; detail?: string };
    try { r = await mail(d.to_email, m.subject, m.text, m.html); } catch (e) { r = { ok: false, detail: String(e).slice(0, 200) }; }
    await db.wrote(d.record.id, d.to_email, r.ok, (r.detail ?? (r.ok ? "accepted by the mail provider" : "not sent")).slice(0, 300));
    if (r.ok) out.sent++; else out.failed++;
  }
  return out;
}

type Rpc = { rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }> };
/** The ReceiptDb over a service-role client. A database that doesn't have the migration yet owes nothing. */
export function receiptDb(admin: Rpc): ReceiptDb {
  return {
    async due(ws, limit) {
      const { data, error } = await admin.rpc("signing_receipts_due", { p_ws: ws, p_limit: limit });
      if (error) { if (error.code !== "PGRST202" && error.code !== "42883") console.error("signing_receipts_due", error.code ?? ""); return []; }
      return ((data ?? []) as Due[]).filter((d) => d?.record?.id && d.to_email);
    },
    async wrote(record, email, delivered, detail) {
      const { error } = await admin.rpc("signing_receipt", { p_record: record, p_email: email, p_delivered: delivered, p_detail: detail });
      if (error) console.error("signing_receipt", error.code ?? "");
    },
  };
}
