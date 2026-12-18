import { B, type Bi } from "./bi";
import { simp } from "./zhFold";

/* ------------------------------------------------------------------ *
 * "Stop" while Odelia works. Said in a live conversation with her (the
 * Talk sheet's stop_task, supabase/functions/voice) or typed as the whole
 * message while a job runs in the chat, it presses the Stop button's own
 * call, at once, and she says where the work stands: how far it got, the
 * step it was on, and any send still counting down (stopping the job
 * never takes one of those back; Undo does).
 *
 * Until 2026-12-16 a "stop" sent while she worked waited its turn behind
 * the job it was meant to stop ("Queued. Odelia starts it when she
 * finishes"), or, in an account, started a second run beside it that
 * could stop nothing. ChatGPT's and Gemini's voice modes, Siri's
 * "cancel" and Devin's "stop" in Slack all halt the work in hand.
 *
 * Only the whole message, and only a stop of the work: "stop the liquor
 * license", "cancel my subscription", "wait", "undo" and a question are
 * not this (undo is src/voiceUndo.ts; the rest are Odelia's).
 * ------------------------------------------------------------------ */

const FILLER = /\b(please|ok(ay)?|hey|oh|no|odelia|now|right now|just|actually|i said|for me|can you|could you|would you|will you)\b/g;
const WHAT = "( (it|that|this|that job|this job|the job|everything|all of it|working|work|what you re doing|what you are doing|doing it|doing that|doing this|working on it|working on that|working on this|right there|there|there please))?";
const STOP_EN = new RegExp(`^((stop|halt|abort|cancel)${WHAT}|never ?mind|forget it|forget about it|that s enough|enough)$`);
// Cantonese's own fillers too (唔该, 喇, 啰), as src/voiceUndo.ts has them: "唔好做喇", "停低喇" are a Hong Kong
// owner's "stop" (until 2026-12-16 they queued behind the job, though "唔好做" and "停低" alone stopped it)
const FILLER_ZH = /请|麻烦|唔该|先|快|马上|赶紧|喂|哎|啊|呀|吧|啦|喇|啰|了|嘛|Odelia|奥德莉亚/gi;
const STOP_ZH = /^(停|停下|停下来|停止|停住|停低|停一下|停一停|停手|打住|够|算|取消|取消这个|取消它|停止工作|(别|不要|唔好|不用|唔使)(再)?(做|弄|搞|干)(下去)?)$/;

// the Traditional characters these few words use that src/zhFold.ts leaves as typed (停下來, 夠了 and 唔該 included:
// a word list in one script and a fold that misses a character is the 2026-12-07 Traditional guards lesson again)
const MORE: Record<string, string> = { 請: "请", 別: "别", 煩: "烦", 馬: "马", 趕: "赶", 來: "来", 夠: "够", 該: "该", 囉: "啰", 幹: "干", 奧: "奥", 亞: "亚" };
const fold = (s: string) => simp(s).replace(/[請別煩馬趕來夠該囉幹奧亞]/g, c => MORE[c]);

function oneStop(raw: string): boolean {
  const low = raw.toLowerCase().replace(/[’']/g, " ");
  const en = low.replace(/[.,!;:。，！、]/g, " ").replace(FILLER, " ").replace(/\s+/g, " ").trim();
  if (en && STOP_EN.test(en)) return true;
  if (!/[㐀-鿿]/.test(raw)) return false;
  const zh = fold(raw).replace(/[\s.,!;:。，！、]/g, "").replace(FILLER_ZH, "");
  return STOP_ZH.test(zh) || /^(停)\1{1,3}$/.test(zh);
}

/** Whether the whole message says to stop the work in hand. A question ("stop?", "how do I stop it?") never is, and
 *  said twice in a hurry ("stop, stop!", "停停停") each part must be a stop. */
export function saidStop(text: string): boolean {
  const raw = text.normalize("NFKC").trim();
  if (!raw || raw.length > 40 || /[?？]/.test(raw)) return false;
  if (oneStop(raw)) return true;
  const twice = /^(.+?)(?:\s+\1){1,3}$/i.exec(raw.replace(/\s+/g, " "));
  if (twice && oneStop(twice[1])) return true;
  const parts = raw.split(/[.,!;。，！；、]+/).map(x => x.trim()).filter(Boolean);
  return parts.length >= 2 && parts.length <= 4 && parts.every(oneStop);
}

const names = (xs: Bi[], l: "en" | "zh") => {
  const t = xs.map(x => (x[l] || x.en).replace(/[.。]+$/, ""));
  return t.length > 3 ? (l === "zh" ? `${t.slice(0, 3).join("、")}等 ${t.length} 项` : `${t.slice(0, 3).join("; ")}; and ${t.length - 3} more`) : t.join(l === "zh" ? "、" : "; ");
};

/** What Odelia says once the job is stopped: how far it got (the steps shown in the chat), the one it was on, and what
 *  is still counting down, which stopping the job leaves as it was. */
export function stoppedSaid(r: { steps: Bi[]; left: Bi[] }): Bi {
  const n = r.steps.length, last = r.steps[n - 1];
  const en = [n ? `Stopped after ${n} ${n === 1 ? "step" : "steps"}. The last: ${last.en.replace(/[.。]+$/, "")}.` : "Stopped before the first step."];
  const zh = [n ? `已停止，共进行了 ${n} 步。最后一步：${(last.zh || last.en).replace(/[.。]+$/, "")}。` : "已在第一步之前停止。"];
  if (r.left.length) {
    en.push(`Stopping it doesn't take back what's still set to go: ${names(r.left, "en")}. Tap Undo in Updates for ${r.left.length > 1 ? "those" : "that"}.`);
    zh.push(`停止工作不会撤回仍将按时发出的内容：${names(r.left, "zh")}。如需撤回，请在“动态”中点“撤销”。`);
  }
  en.push("Ask again whenever you want it picked back up.");
  zh.push("需要继续时，再告诉我即可。");
  return B(en.join(" "), zh.join(""));
}
