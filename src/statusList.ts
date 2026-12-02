/* When a reply's lines are a status list. A run of 3 or more "Thing: where it stands" lines is a list, not a paragraph:
   the name on the left, the state on the right in its color (done, needs you, in progress, waiting), the way Linear
   and Devin show a checklist's state. A line that ends a sentence (a summary like "2 of 10 done, 7 to go.") stays
   prose above it. Pure, so it is tested without a browser (scripts/lessons-properties.ts, "status list:");
   src/ui.tsx Prose draws it. */
export const ST = /^([^:：]{2,70})[:：]\s*(.+?)$/;
export const isStat = (l: string) => { const m = ST.exec(l); return !!m && !/[.。!?]$/.test(m[2].trim()) && !/^https?$/i.test(m[1]); };
export type StatTone = "ok" | "you" | "work" | "wait";
export const statTone = (v: string): StatTone => /\b(approved|done|issued|in hand|complete)\b|已批准|已完成|已办好/i.test(v) || /^(\d+) of \1\b/.test(v) ? "ok"
  : /\b(needs? your|waiting for your|your approval|from you|you need|needs you)\b|等您|需要您/i.test(v) ? "you"
  : /\b(with the agency|preparing|is preparing|filed|in review|under review|working)\b|机构审核|正在准备|已提交/i.test(v) ? "work"
  : /\b(waits? on|after|blocked|not started)\b|等待|之后/i.test(v) ? "wait" : "work";
/** The first run of status lines, as [from, to), or null when fewer than 3 stand together. */
export const statRun = (lines: string[]) => { let a = 0; while (a < lines.length && !isStat(lines[a])) a++; let z = a; while (z < lines.length && isStat(lines[z])) z++; return z - a >= 3 ? [a, z] as const : null; };
