import { B, type Bi } from "./bi.ts";
import { simp } from "./zhFold.ts";

/* ------------------------------------------------------------------ *
 * Undo by voice. Someone who approved aloud with their hands busy (src/
 * voiceApprove.ts) takes it back the same way: "undo", "don't send it",
 * "撤销", or a plain "stop" right after their approval. It goes through
 * the very calls the Undo button makes (undoHold in this tab, the file
 * function's undo in an account), and Odelia says what she took back
 * only once it is back. It can only ever stop a send: nothing here
 * approves, files or changes anything else.
 *
 * As with Gmail's Undo, it means the latest one; a batch approved aloud
 * together comes back together. What is still counting down is named,
 * so nothing else goes out unnoticed. The utterance must be the whole
 * request; anything more ("undo the change to my hours") is Odelia's.
 *
 * One taken back by its name ("undo the seller's permit", "撤销销售许可证")
 * means the held send whose title holds those words: one match is taken
 * back, two are named and asked about, and none is said as none when the
 * words name a filing (a permit, a licence). Words that name nothing held
 * and no filing ("cancel my subscription") stay Odelia's.
 * ------------------------------------------------------------------ */

/** firm: "undo", "don't send it". soft: "stop", "wait", said about anything, so it counts only right after an approval
 *  given aloud. */
export type SaidUndo = { all: boolean; firm: boolean; name?: string };

const ASKED = /^(can|could|would|will) you\b|^(please )?can you\b/;
const FILLER = /\b(please|ok(ay)?|no|oh|hey|oops|whoops|sorry|actually|wait|odelia|now|just|quick(ly)?|can you|could you|would you|will you|for me)\b/g;
const IT = "( (it|that|this|this one|that one|the last one|the send|the filing|sending( it| that)?|filing( it| that)?))?";
const THEM = "( (all|them|them all|all of (it|them)|everything|both|both of them))";
const FIRM_EN = new RegExp(`^((undo|unsend|cancel|recall|un ?approve)${IT}|(take|call|pull) (it|that|this|that one|this one) back|take back that|(do not|don t) (send|file|submit)( (it|that|this|yet|it yet|that yet))?)$`);
const ALL_EN = new RegExp(`^((undo|unsend|cancel|recall|stop|hold)${THEM}|(take|call|pull) (them|them all|all of them|everything|both|both of them) back|(do not|don t) (send|file|submit) (them|any|any of (it|them)|anything|either|either of them))$`);
const SOFT_EN = new RegExp(`^((stop|halt)${IT}( (stop|it))*|hold( (on|it|up|that))?)$`);
const FILLER_ZH = /请|麻烦|帮我|给我|唔该|喂|哎呀|哎|啊|呀|喔|哦|噢|了|啦|喇|吧|嘛|不好意思|Odelia|奥德莉亚/gi;
const IT_ZH = "(它|佢|这个|那个|嗰个|呢个|这项|那项|这份|那份|刚才的?|刚刚的?|刚才那个|刚才那份|上一个|上一份|发送|提交|申请)?";
const FIRM_ZH = new RegExp(`^((把|将)?${IT_ZH}(撤销|撤回|收回|取消)(来|去|掉)?${IT_ZH}|(先)?(别|不要|唔好|不)(再)?(发|发送|发出|发出去|提交|交|寄|寄出|递交|send)(住|先|出去|${IT_ZH.slice(1, -2)})?)$`);
const ALL_ZH = /^((把)?(全部|全都|都|一起|两个|两个都|两项都|所有的?)(都)?(撤销|撤回|收回|取消|停|停止|停下)(掉|来)?|(撤销|撤回|取消|停止)(全部|所有|所有的|两个)|(全部|都|两个都)(先)?(别|不要|唔好)(发|发送|提交|交)(出去)?)$/;
const SOFT_ZH = /^(停|停停|停下|停低|停下来|停止|停一下|先停|先停一下|等等|等下|等一下|等一等|先等等|先等一下|等阵|慢着|且慢|咪住|打住)$/;

// the Traditional characters these few words use that src/zhFold.ts leaves as typed (a fold there changes every word list)
// (and the ones a filing's name uses: 許可證, 執照, 衛生, 灣, 類)
const MORE: Record<string, string> = { 別: "别", 陣: "阵", 剛: "刚", 這: "这", 個: "个", 項: "项", 兩: "两", 將: "将", 煩: "烦", 幫: "帮", 給: "给", 請: "请", 來: "来", 遞: "递", 發: "发", 銷: "销", 許: "许", 證: "证", 執: "执", 衛: "卫", 灣: "湾", 類: "类" };
const fold = (s: string) => simp(s).replace(/[別陣剛這個項兩將煩幫給請來遞發銷許證執衛灣類]/g, c => MORE[c]);

/** What the whole utterance takes back, or null when it isn't an undo (it goes to Odelia as a message). Said in a
 *  hurry it comes twice: "undo, undo", "Don't send! Don't send!", "撤销撤销", "别发，别发" (until 2026-12-10 each went
 *  to Odelia as a message while the send counted down, though "stop stop" was an undo). Each part must be an undo on
 *  its own, so "don't stop, undo" and "undo, don't undo" stay messages. */
export function saidUndo(text: string): SaidUndo | null {
  const raw = text.normalize("NFKC").trim();
  if (!raw || raw.length > 60) return null;
  const once = oneUndo(raw) ?? oneUndo(unrepeated(raw));
  if (once) return once;
  const parts = raw.split(/[.,!;。，！；、]+/).map(x => x.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 4) return null;
  const each = parts.map(x => oneUndo(x) ?? oneUndo(unrepeated(x)));
  if (each.some(x => !x)) return null;
  return { all: each.some(x => x!.all), firm: each.some(x => x!.firm) };
}

/** The same words said two or three times over, once: "undo undo" is "undo", "别发别发" is "别发". */
function unrepeated(s: string): string {
  const en = /^(.+?)(?:\s+\1){1,3}$/i.exec(s.replace(/\s+/g, " "));
  if (en) return en[1];
  const zh = /^(.+?)\1{1,3}$/.exec(s.replace(/\s+/g, ""));
  return zh ? zh[1] : s;
}

function oneUndo(text: string): SaidUndo | null {
  const raw = text.normalize("NFKC").trim();
  if (!raw || raw.length > 60) return null;
  const low = raw.toLowerCase().replace(/[’']/g, " ");
  // "undo?" and "撤销吗" ask about it; "can you undo that?" asks for it
  if (/[?？]/.test(raw) && !ASKED.test(low)) return null;
  const words = low.replace(/[.,!?;:。，！？、]/g, " ").replace(/\s+/g, " ").trim();
  const en = words.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  if (ALL_EN.test(en)) return { all: true, firm: true };
  if (en && FIRM_EN.test(en)) return { all: false, firm: true };
  // "wait" and "no, wait" are only filler above: what's left is nothing, and it said wait
  if (en ? SOFT_EN.test(en) : /\bwait\b/.test(words)) return { all: false, firm: false };
  const zh = fold(raw).replace(/[\s.,!;:。，！、]/g, "").replace(FILLER_ZH, "");
  if (ALL_ZH.test(zh)) return { all: true, firm: true };
  if (FIRM_ZH.test(zh)) return { all: false, firm: true };
  if (SOFT_ZH.test(zh)) return { all: false, firm: false };
  return null;
}

/** "undo the seller's permit", "take the sign permit back", "撤销销售许可证", "把尔湾店的卫生许可撤回": a firm undo of one
 *  held send, by the words of its name. Only when saidUndo doesn't already read it (so "undo that" is never a name), and
 *  never a pronoun's ("don't send it to the landlord"). Whether it means a send is decided against what is held. */
export function undoByName(text: string): SaidUndo | null {
  const raw = text.normalize("NFKC").trim();
  if (!raw || raw.length > 60 || saidUndo(raw)) return null;
  const low = raw.toLowerCase().replace(/[’‘]/g, "'");
  if (/[?？]/.test(raw) && !ASKED.test(low.replace(/'/g, " "))) return null;
  const en = low.replace(/[.,!?;:。，！？、]/g, " ").replace(FILLER_NAMED, " ").replace(/\s+/g, " ").trim();
  const m = /^(?:undo|unsend|cancel|recall|un ?approve|(?:take|call|pull) back|(?:do not|don'?t) (?:send|file|submit))(?: (?:the|my|our))? (.+)$/.exec(en)
    ?? /^(?:take|call|pull) (?:(?:the|my|our) )?(.+) back$/.exec(en);
  if (m) {
    const name = m[1].replace(/^(?:the|my|our) /, "").trim();
    if (/^(it|that|this|them|all|everything|both|any|anything|either|one|the one|last one)\b/.test(name) || !words(name).length) return null;
    return { all: false, firm: true, name };
  }
  // 申请 keeps its 请, which is filler on its own
  const zh = fold(raw).replace(/[\s.,!;:。，！、]/g, "").replace(/申请/g, "\u0001").replace(FILLER_ZH, "").replace(/\u0001/g, "申请");
  const z = /^(?:撤销|撤回|收回|取消)(?:掉)?(.+)$/.exec(zh) ?? /^(?:把|将)(.+?)(?:撤销|撤回|收回|取消)(?:掉|来|回来)?$/.exec(zh)
    ?? /^(?:先)?(?:别|不要|唔好)(?:再)?(?:发|发送|提交|递交|交)(?:出去)?(.+)$/.exec(zh);
  if (!z) return null;
  const name = zhName(z[1]);
  return name && !/^(它|佢|全部|所有|都|两个)/.test(name) ? { all: false, firm: true, name } : null;
}

/** An undo by text (supabase/functions/odelia-sms, agent-run "text_undo"): "undo", "undo it", "don't send it", "undo
 *  all", "撤销", or one by its name ("undo the seller's permit", "撤销销售许可证"). Only a firm one: "wait" and "hold on"
 *  count aloud right after an approval given aloud, and a text has no such moment, so they stay Odelia's. The carriers'
 *  own words ("STOP", "CANCEL", "别再发了") never get here: odelia-sms answers them as an opt-out first. */
export function textUndoSaid(text: string): SaidUndo | null {
  const said = saidUndo(text);
  if (said) return said.firm ? said : null;
  return undoByName(text);
}

// the filler stripped before a name, without "no", "now" or "wait", which can be part of one
const FILLER_NAMED = /\b(please|ok(ay)?|oh|hey|oops|whoops|sorry|actually|odelia|just|quick(ly)?|can you|could you|would you|will you|for me)\b/g;
const STOP = new Set(["the", "my", "our", "a", "an", "for", "of", "to", "with", "in", "at", "on", "and", "one", "store", "shop", "filing", "application", "send", "s"]);
const stem = (w: string) => w.replace(/^licen[cs]e(s)?$/, "license").replace(/^(.{3,}[^s])s$/, "$1");
const words = (s: string) => s.toLowerCase().replace(/[’‘']/g, " ").split(/[^a-z0-9]+/).filter(w => w && !STOP.has(w)).map(stem);
const zhName = (s: string) => s.replace(/^(那个|这个|那份|这份|那项|这项|我的|我们的)/, "").replace(/(的申请|申请|那个|那份)$/, "").trim();
const zhPlain = (s: string) => fold(s).replace(/[\s.,!;:。，！、“”"'’]/g, "");

/** The held sends whose titles hold every word of the name. */
export function heldByName(name: string, held: HeldSend[]): HeldSend[] {
  if (/[㐀-鿿]/.test(name)) {
    const parts = zhPlain(name).split("的").map(x => x.replace(/(店|分店)$/, "")).filter(Boolean);
    return parts.length ? held.filter(h => { const t = zhPlain(h.title.zh || h.title.en); return parts.every(p => t.includes(p)); }) : [];
  }
  const want = words(name);
  return want.length ? held.filter(h => { const t = new Set(words(h.title.en)); return want.every(w => t.has(w)); }) : [];
}

/** Words that name a filing, so a name that fits nothing held is still about a send ("undo the liquor license"). */
const FILING_WORD = /\b(permits?|licen[cs]es?|registrations?|filings?|applications?|forms?|certificates?|returns?|reports?|renewals?|plan check|notices?)\b|许可|执照|牌照|申请|登记|证|表|续期|备案/;

/** A send waiting out its undo window: in this tab (key) or on the server (a filing's id). about: the approvals and
 *  applications it covers. at: when it was approved. */
export type HeldSend = { key: string; where: "tab" | "server"; title: Bi; about: string[]; at: number };
/** A batch approved aloud, from the moment Odelia starts reading it back. */
export type VoiceBatch = {
  items: { id: string; app?: string; title: Bi }[];
  /** Set to stop the ones not approved yet; the loop reads it before each. */
  stop: boolean;
  /** Ids given to approve() so far. */
  given: string[];
  /** The approve() under way, so an undo waits for it and then takes that one back too. */
  now: Promise<unknown> | null;
  /** Every item has been given, or the batch was stopped. */
  over: boolean;
};

const inBatch = (h: HeldSend, v: VoiceBatch | null) => !!v && v.items.some(x => v.given.includes(x.id) && (h.about.includes(x.id) || (!!x.app && h.about.includes(x.app))));

/** Whether this utterance is an undo right now: there is something to take back, and a plain "stop" only counts for
 *  what was just approved aloud. */
export function undoApplies(said: SaidUndo, held: HeldSend[], batch: VoiceBatch | null): boolean {
  if (said.name) {
    const name = said.name, waiting = batch && !batch.over ? batch.items.filter(x => !batch.given.includes(x.id)) : [];
    if (heldByName(name, held).length || heldByName(name, waiting.map(x => ({ key: x.id, where: "tab", title: x.title, about: [], at: 0 }))).length) return true;
    return (held.length > 0 || waiting.length > 0) && FILING_WORD.test(fold(name));
  }
  if (batch && !batch.over) return true;
  if (batch?.given.length && held.some(h => inBatch(h, batch))) return true;
  return said.firm && held.length > 0;
}

/** Which held sends it takes back: all of them, or the latest with whatever was approved aloud alongside it. */
export function undoPick(said: SaidUndo, held: HeldSend[], batch: VoiceBatch | null): HeldSend[] {
  // by its name: only the one it fits; two that fit, or none, are asked about (undoAloud)
  if (said.name) { const hit = heldByName(said.name, held); return hit.length === 1 ? hit : []; }
  if (said.all || !held.length) return held;
  if (!said.firm) return held.filter(h => inBatch(h, batch));
  const last = held.reduce((a, h) => (h.at >= a.at ? h : a));
  return inBatch(last, batch) ? held.filter(h => inBatch(h, batch)) : [last];
}

/** What became of one: back with the owner, already gone, only an owner may, or it didn't work. */
export type Took = "back" | "gone" | "owner" | "failed";

const names = (xs: Bi[], l: "en" | "zh") => {
  const t = xs.map(x => (x[l] || x.en).replace(/[.。]+$/, ""));
  return t.length > 3 ? (l === "zh" ? `${t.slice(0, 3).join("、")}等 ${t.length} 项` : `${t.slice(0, 3).join("; ")}; and ${t.length - 3} more`) : t.join(l === "zh" ? "、" : "; ");
};

/** What Odelia says after: only what really happened, and what is still on its way out. */
export function undoSaid(r: { took: { title: Bi; how: Took }[]; unapproved: Bi[]; left: Bi[]; asked?: { name: string; among: Bi[]; several: boolean } }): Bi {
  const by = (h: Took) => r.took.filter(x => x.how === h).map(x => x.title);
  const en: string[] = [], zh: string[] = [];
  const back = by("back"), gone = by("gone"), own = by("owner"), bad = by("failed");
  if (back.length) {
    en.push(`Taken back: ${names(back, "en")}. Nothing was sent. ${back.length > 1 ? "They're" : "It's"} with you to approve again when you're ready.`);
    zh.push(`已撤回：${names(back, "zh")}。没有发出任何内容，准备好后可以再次批准。`);
  }
  if (r.unapproved.length) {
    en.push(`${back.length ? "Not approved" : "Stopped. Not approved"}: ${names(r.unapproved, "en")}. ${r.unapproved.length > 1 ? "They're" : "It's"} still waiting for you.`);
    zh.push(`${back.length ? "" : "已停下。"}未批准：${names(r.unapproved, "zh")}，仍在等待您批准。`);
  }
  if (gone.length) { en.push(`Too late to take back: ${names(gone, "en")}. It has already gone out.`.replace("It has", gone.length > 1 ? "They have" : "It has")); zh.push(`来不及撤回：${names(gone, "zh")}，已经发出。`); }
  if (own.length) { en.push(`Only an owner of this workspace can take back: ${names(own, "en")}.`); zh.push(`只有工作区所有者可以撤回：${names(own, "zh")}。`); }
  if (bad.length) { en.push(`I couldn't take back: ${names(bad, "en")}. Tap Undo in Updates to stop it.`); zh.push(`未能撤回：${names(bad, "zh")}。请在“动态”中点“撤销”。`); }
  if (r.asked?.among.length) {
    // named, but two fit or none did: nothing is guessed, and every one still counting down is named
    const { name, among, several } = r.asked;
    if (several) {
      en.push(`Which one? ${among.length} waiting fit "${name}": ${names(among, "en")}. Say "undo" with more of its name, or "undo all".`);
      zh.push(`哪一项？有 ${among.length} 项符合“${name}”：${names(among, "zh")}。请说出更完整的名称，或说“全部撤销”。`);
    } else {
      en.push(`Nothing waiting is called "${name}". Still set to go: ${names(r.left, "en")}. Say "undo" with one of those names to take it back.`);
      zh.push(`没有名为“${name}”的待发内容。仍将按时发出：${names(r.left, "zh")}。说“撤销”加上其中一项的名称即可撤回。`);
    }
    const rest = several ? r.left.filter(x => !among.includes(x)) : [];
    if (rest.length) { en.push(`Also set to go: ${names(rest, "en")}.`); zh.push(`另外仍将按时发出：${names(rest, "zh")}。`); }
    return B(en.join(" "), zh.join(""));
  }
  if (r.left.length) {
    en.push(`Still set to go: ${names(r.left, "en")}. Say "undo${r.left.length > 1 ? " all" : ""}" to take ${r.left.length > 1 ? "them" : "it"} back too.`);
    zh.push(`仍将按时发出：${names(r.left, "zh")}。说“${r.left.length > 1 ? "全部撤销" : "撤销"}”可一并撤回。`);
  }
  if (!en.length) return B("Nothing is waiting to be sent.", "目前没有等待发出的内容。");
  return B(en.join(" "), zh.join(""));
}

/** Takes it back, then says so. Stops the rest of a batch still being read back first, waits for the one being approved
 *  this second, reads again what is held, and undoes each through the caller's own Undo. */
export async function undoAloud(said: SaidUndo, batch: VoiceBatch | null, d: {
  /** What is held now, read fresh (an account's filings from the server). */
  held: () => Promise<HeldSend[]>;
  undo: (h: HeldSend) => Promise<Took>;
}): Promise<Bi> {
  const midway = !!batch && !batch.over;
  if (batch && midway) batch.stop = true;
  if (batch?.now) await batch.now.catch(() => undefined);
  const held = await d.held();
  // stopped partway through the batch: it means that batch, not whatever else was waiting (unless it said all)
  const pick = midway && !said.all && !said.name ? held.filter(h => inBatch(h, batch)) : undoPick(said, held, batch);
  const took: { title: Bi; how: Took }[] = [];
  for (const h of pick) took.push({ title: h.title, how: await d.undo(h).catch((): Took => "failed") });
  const unapproved = batch && midway ? batch.items.filter(x => !batch.given.includes(x.id)).map(x => x.title) : [];
  const left = held.filter(h => !pick.includes(h));
  // by its name and nothing taken: the ones it fits (two or more), or all that wait when it fits none, unless it fits
  // one the stopped batch never approved, which "Not approved" already names
  const fits = said.name ? heldByName(said.name, held) : [];
  const notYet = said.name && batch && midway ? heldByName(said.name, batch.items.filter(x => !batch.given.includes(x.id)).map(x => ({ key: x.id, where: "tab" as const, title: x.title, about: [], at: 0 }))) : [];
  const asked = said.name && !pick.length && left.length && !notYet.length ? { name: said.name, among: (fits.length > 1 ? fits : left).map(h => h.title), several: fits.length > 1 } : undefined;
  return undoSaid({ took, unapproved, left: left.map(h => h.title), asked });
}
