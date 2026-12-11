import { B, type Bi } from "./bi";
import { simp } from "./zhFold";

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
 * ------------------------------------------------------------------ */

/** firm: "undo", "don't send it". soft: "stop", "wait", said about anything, so it counts only right after an approval
 *  given aloud. */
export type SaidUndo = { all: boolean; firm: boolean };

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
const MORE: Record<string, string> = { 別: "别", 陣: "阵", 剛: "刚", 這: "这", 個: "个", 項: "项", 兩: "两", 將: "将", 煩: "烦", 幫: "帮", 給: "给", 請: "请", 來: "来", 遞: "递", 發: "发", 銷: "销" };
const fold = (s: string) => simp(s).replace(/[別陣剛這個項兩將煩幫給請來遞發銷]/g, c => MORE[c]);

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
  if (batch && !batch.over) return true;
  if (batch?.given.length && held.some(h => inBatch(h, batch))) return true;
  return said.firm && held.length > 0;
}

/** Which held sends it takes back: all of them, or the latest with whatever was approved aloud alongside it. */
export function undoPick(said: SaidUndo, held: HeldSend[], batch: VoiceBatch | null): HeldSend[] {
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
export function undoSaid(r: { took: { title: Bi; how: Took }[]; unapproved: Bi[]; left: Bi[] }): Bi {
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
  const pick = midway && !said.all ? held.filter(h => inBatch(h, batch)) : undoPick(said, held, batch);
  const took: { title: Bi; how: Took }[] = [];
  for (const h of pick) took.push({ title: h.title, how: await d.undo(h).catch((): Took => "failed") });
  const unapproved = batch && midway ? batch.items.filter(x => !batch.given.includes(x.id)).map(x => x.title) : [];
  return undoSaid({ took, unapproved, left: held.filter(h => !pick.includes(h)).map(h => h.title) });
}
