import { B, type Bi } from "./bi";
import type { Approval, Workspace } from "./model";
import { oneTap } from "./today";
import { money as fmtMoney } from "./time";

/* ------------------------------------------------------------------ *
 * Approving by voice. Someone talking to Odelia with their hands busy
 * (behind a counter, driving between stores) says "approve" or "批准";
 * Odelia reads back what she is about to file, with its agency and fee,
 * and approves it through the very same approve() the button calls, so
 * every check the button has still holds (complete, nothing flagged,
 * the undo window). Alexa's voice purchasing reads the order back the
 * same way before it buys; Siri reads a message back before it sends.
 *
 * Only what could go with one tap goes by voice (src/today.ts oneTap):
 * a payment, a signature to draw, a change, a plan, anything flagged or
 * given to two owners still opens its card. The utterance must be the
 * whole request: "approve", "yes, approve it", "批准吧", "全部批准";
 * anything with a negation, a question or more words is not an
 * approval and goes to Odelia as an ordinary message.
 * ------------------------------------------------------------------ */

export type Said = "one" | "all";

// words around the approval that don't change it: politeness, her name, a yes
const FILLER = /\b(please|ok(ay)?|yes|yeah|yep|sure|alright|all right|odelia|now|then|go ahead and|go ahead|just|you can|can you|could you)\b/g;
const FILLER_ZH = /请|麻烦|好的|好吧|好|嗯|是的|可以|行|对|那就|就|吧|啦|喇|呀|啊|了|唔該|唔该|Odelia|奥德莉亚/g;
// a no, a wait or a question anywhere: never an approval
const NOT = /\b(no|not|don'?t|do not|never|cancel|stop|wait|hold|undo|un-?approve|disapprove|why|what|how|when|which|if|later|tomorrow)\b|n't|\?|？|不|没|別|别|唔(?!該|该)|未|冇|先别|等等|等一下|撤销|撤銷|取消|为什么|為什麼|什么|什麼|哪|吗|嗎|呢|如果|明天|以后|以後/i;
const ONE_EN = /^(approve|approved|approve (it|that|this|this one|that one)|i approve( it| that| this)?)$/;
const ALL_EN = /^(approve (them|them all|all|all of them|all of it|everything|both|both of them|everything ready)|i approve (them|them all|all|everything|both))$/;
const ONE_ZH = /^(批准|批準|同意批准|确认批准|確認批准|我批准|批准这个|批准這個|批准这项|批准這項|批准它)$/;
const ALL_ZH = /^(全部批准|全部批準|都批准|都批準|全都批准|全都批準|一起批准|一起批準|批准全部|批准全部的|两个都批准|兩個都批准|兩項都批准|两项都批准)$/;

/** "one" or "all" when the whole utterance is an approval; else null (it goes to Odelia as a message). */
export function saidApprove(text: string): Said | null {
  const raw = text.normalize("NFKC").trim();
  if (!raw || raw.length > 60 || NOT.test(raw)) return null;
  const en = raw.toLowerCase().replace(/[.,!;:。，！、]/g, " ").replace(FILLER, " ").replace(/\s+/g, " ").trim();
  if (ONE_EN.test(en)) return "one";
  if (ALL_EN.test(en)) return "all";
  const zh = raw.replace(/[\s.,!;:。，！、]/g, "").replace(FILLER_ZH, "");
  if (ONE_ZH.test(zh)) return "one";
  if (ALL_ZH.test(zh)) return "all";
  return null;
}

export type VoicePick =
  | { go: string[]; readback: Bi }                // approve these through approve() / approveAll(), after reading this back
  | { open: string; readback: Bi }                // one that needs its card: open it, saying why
  | { readback: Bi };                             // nothing to approve, or which one isn't clear: say so, approve nothing

// in the fee's own currency (the application's; USD when it names none): a Hong Kong fee is never read aloud as dollars
const money = (n: number, currency = "USD") => (currency.toUpperCase() === "USD" ? `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}` : fmtMoney(n, currency.toUpperCase()));

/** What Odelia reads back for one approval: what it is, who it goes to, its fee, and what she'll do first. */
export function readbackOf(w: Workspace, a: Approval): Bi {
  const app = a.app ? w.apps.find(x => x.id === a.app) : undefined;
  const cur = app?.currency ?? "USD";
  const agency = a.agency ?? app?.agency;
  const fee = a.kind === "file" && app ? app.fees.reduce((s, f) => s + f.amount, 0) : a.fee ?? 0;
  const tbd = a.kind === "file" && !!app?.fees.some(f => f.tbd);
  const first = a.does[0];
  const feeEn = fee > 0 ? ` The agency's fee is ${money(fee, cur)}${tbd ? " or more" : ""}.` : tbd ? " The agency sets its fee." : "";
  const feeZh = fee > 0 ? `机构费用 ${money(fee, cur)}${tbd ? " 起" : ""}。` : tbd ? "机构费用由机构核定。" : "";
  const title = (l: "en" | "zh") => (a.title[l] || a.title.en).replace(/[.。]+$/, "");
  return B(
    `${title("en")}${agency ? `, to ${agency.en}` : ""}.${feeEn}${first ? ` ${first.en.replace(/[.]?$/, ".")}` : ""}`,
    `${title("zh")}${agency ? `，提交给${agency.zh || agency.en}` : ""}。${feeZh}${first ? (first.zh || first.en).replace(/[。]?$/, "。") : ""}`,
  );
}

const join = (xs: Bi[], l: "en" | "zh") => xs.map(x => x[l]).join(l === "zh" ? "" : " ");

/** Which approvals a spoken "approve" means, and what Odelia reads back. held: ids already approved and in their undo
 *  window. open: the approval whose card is on screen, if any (that one is the one meant). */
export function voicePick(w: Workspace, today: string, o: { account: boolean; filings: boolean; held?: (id: string) => boolean; open?: string | null }, said: Said): VoicePick {
  const waiting = w.approvals.filter(a => !a.auto && !o.held?.(a.id));
  if (!waiting.length) return { readback: B("Nothing is waiting for your approval.", "目前没有等待您批准的事项。") };
  const tap = oneTap(w, today, { account: o.account, filings: o.filings });
  const clean = waiting.filter(a => tap.ids.includes(a.id));
  const soloWhy = (id: string) => tap.solo.find(s => s.id === id)?.why ?? B("Review it on its own", "需要单独查看");
  const needsCard = (a: Approval): VoicePick => {
    const why = soloWhy(a.id);
    return { open: a.id, readback: B(`${a.title.en}: ${why.en.replace(/[.]?$/, ".")} I've opened it for you.`, `${a.title.zh || a.title.en}：${why.zh.replace(/[。]?$/, "。")}已为您打开。`) };
  };
  // the card on screen is the one meant
  const shown = o.open ? waiting.find(a => a.id === o.open) : undefined;
  if (said === "one" && shown) {
    if (!clean.includes(shown)) return needsCard(shown);
    return { go: [shown.id], readback: readbackOf(w, shown) };
  }
  if (said === "one" && waiting.length === 1) {
    const a = waiting[0];
    if (!clean.includes(a)) return needsCard(a);
    return { go: [a.id], readback: readbackOf(w, a) };
  }
  if (said === "one") {
    const names = (l: "en" | "zh") => waiting.slice(0, 3).map(a => a.title[l] || a.title.en).join(l === "zh" ? "、" : "; ") + (waiting.length > 3 ? (l === "zh" ? ` 等 ${waiting.length} 项` : `, and ${waiting.length - 3} more`) : "");
    const k = clean.length;
    return { readback: B(
      `${waiting.length} things are waiting: ${names("en")}. ${k > 1 ? `Say "approve all" for the ${k} that passed every check, or open one.` : k === 1 ? `Say "approve all" to approve the one ready, or open one.` : "Each needs its card. Open one to approve it."}`,
      `有 ${waiting.length} 项在等待：${names("zh")}。${k > 1 ? `说“全部批准”，通过全部核对的 ${k} 项一起批准；或打开其中一项。` : k === 1 ? "说“全部批准”批准已就绪的一项；或打开其中一项。" : "每一项都需要在卡片中批准，请打开其中一项。"}`) };
  }
  // all: everything that passed every check; the rest keep their cards
  if (!clean.length) {
    const first = waiting[0];
    return waiting.length === 1 ? needsCard(first)
      : { readback: B(`None of the ${waiting.length} can go by voice: each needs its card. Open one to approve it.`, `这 ${waiting.length} 项都不能用语音批准，需要在卡片中批准。请打开其中一项。`) };
  }
  const rest = waiting.length - clean.length;
  const lines = clean.map(a => readbackOf(w, a));
  const restLine = rest ? B(rest === 1 ? "1 more needs its card." : `${rest} more need their cards.`, `另有 ${rest} 项需要在卡片中批准。`) : null;
  const head = clean.length > 1 ? B(`Approving ${clean.length}:`, `批准 ${clean.length} 项：`) : B("Approving:", "批准：");
  return { go: clean.map(a => a.id), readback: B(
    [head.en, join(lines, "en"), restLine?.en].filter(Boolean).join(" "),
    [head.zh, join(lines, "zh"), restLine?.zh].filter(Boolean).join("")) };
}
