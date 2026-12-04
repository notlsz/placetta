import type { Ask } from "./core";

/* The fallback for what Odelia needs from the owner (Dec 3). Her ask_owner tool (src/live.ts) puts each question up as a
   field (src/AskFields.tsx); a model that writes the list in its reply anyway ("What I need from you:" and a list) must
   not leave the owner typing a paragraph back. This finds that list in the reply's text and turns each item into a
   field, and gives back the text without it, so the questions show once, as fields.

   Only a real list counts: a line that introduces it (need, still needed, missing, 需要, 还需, 请提供…) ending in a colon,
   then two or more items each on its own line, marked "-", "*", "•" or "1." The kind is read from the item's own
   words: a date, a yes or no, a count, an upload; anything else is a text box. Never an ID number: an item that asks
   for one stays in the text, as she wrote it, and gets no field. */

const LEAD = /(need|needed|missing|still|from you|please (send|give|provide|confirm)|to finish|before (i|it) can|需要|还需|仍需|缺少|请提供|请确认|请您提供)[^\n]{0,80}[:：]\s*$/i;
const ITEM = /^\s*(?:[-*•·]|\d{1,2}[.)、])\s+(.+?)\s*$/;
const ID_NO = /\b(ssn|social security|itin|passport (number|no)|tax id number)\b|身份证号|护照号/i;

export function asksFromText(text: string): { asks: Ask[]; text: string } | null {
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (!LEAD.test(lines[i])) continue;
    // the items, allowing one blank line between the lead and the list
    let j = i + 1;
    if (j < lines.length && !lines[j].trim()) j++;
    const items: string[] = [];
    let k = j;
    for (; k < lines.length; k++) {
      const m = lines[k].match(ITEM);
      if (!m) break;
      items.push(m[1]);
    }
    if (items.length < 2) continue;
    const kept = items.filter(x => ID_NO.test(x));
    const asks = items.filter(x => !ID_NO.test(x)).slice(0, 12).map((raw, n): Ask => {
      const label = raw.replace(/\*\*/g, "").replace(/[.;。；]$/, "").trim();
      return { id: `p${n + 1}`, label, kind: kindOf(label) };
    });
    if (!asks.length) return null;
    // the text without the list: the lead line becomes a short pointer to the fields below
    const zh = /[一-鿿]/.test(lines[i]);
    const pointer = zh ? `还需要您提供下面 ${asks.length} 项。` : `${asks.length === 1 ? "One thing" : `${asks.length} things`} from you, below.`;
    const rest = [...lines.slice(0, i), pointer, ...kept.map(x => `- ${x}`), ...lines.slice(k)].join("\n").replace(/\n{3,}/g, "\n\n").trim();
    return { asks, text: rest };
  }
  return null;
}

/** The kind of answer an item asks for, from its own words. */
export function kindOf(label: string): Ask["kind"] {
  const s = label.toLowerCase();
  if (/\b(upload|copy of|scan|photo|pdf|floor plan|layout plan|diagram|lease|certificate of (incorporation|occupancy)|bank statement)\b|上传|复印件|扫描|照片|平面图|租约|证书/.test(s)) return "file";
  if (/\bdate\b|\bwhen\b|日期|哪天|何时/.test(s)) return "date";
  if (/^(is|are|has|have|will|does|do|did|can)\b|\byes or no\b|\bwhether\b|是否/.test(s)) return "yesno";
  if (/^(number of|how many)\b|\b(seat count|headcount|square (feet|footage))\b|多少|几个|人数|面积/.test(s)) return "number";
  return "text";
}
