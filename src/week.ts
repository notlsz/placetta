/* The week's line for a business that hasn't started the store plan: when its store opens, how many licenses are in, what is next and
   what is due, from its own record, with no model call and nothing claimed about what wasn't done. Until 2026-12-31 the monitor asked
   Odelia for a weekly check on these too, and every one of them stopped at "Odelia works on the store plan", and their owners heard nothing. Pure: the monitor writes it as an Update (supabase/functions/monitor), Home's page for the day shows it. */
import { B, type Bi, type Workspace } from "./model";
import { headline, todos } from "./doNext";
import { weekOf } from "./initiative";
import { nOf } from "./count.ts";
import { brief } from "./obs";
import { openingOf } from "./smart";
import { fmtDay } from "./time";

const gap = (a: string, b: string) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5), stop = (s: string) => s.trim().replace(/[.。]+$/, "");
export function weekSay(w: Workspace, today: string): { title: Bi; body: Bi; week: string } | null {
  const s = (w.stores ?? []).find(x => x.stage === "opening") ?? w.stores?.[0]; if (!s || !w.apps?.length) return null;
  const mine = s.apps?.length ? w.apps.filter(a => s.apps!.includes(a.id)) : w.apps; if (!mine.length) return null;
  const name = B((w.business?.en || s.name.en).trim(), (w.business?.zh || s.name.zh || w.business?.en || "").trim()), yr = (d: string) => d.slice(0, 4) !== today.slice(0, 4), done = mine.filter(a => a.status === "approved").length, say: Bi[] = [], end = s.stage === "opening" ? openingOf(s, w, today) : null;
  if (end) { const n = gap(today, end); say.push(B(`Opening around ${fmtDay(end, "en", yr(end))}${n > 0 ? `, ${n} day${n === 1 ? "" : "s"} from now` : ""}.`, `约 ${fmtDay(end, "zh", yr(end))}开业${n > 0 ? `，还有 ${n} 天` : ""}。`)); }
  say.push(done === mine.length ? B(`${mine.length === 1 ? "The one license is" : `All ${nOf(mine.length, "license")} are`} in.`, `${mine.length} 项执照全部办好。`) : B(`${done} of ${nOf(mine.length, "license")} ${done === 1 ? "is" : "are"} in.`, `${mine.length} 项执照已办好 ${done} 项。`));
  const first = todos(w, today)[0], start = mine.find(a => a.status === "todo" || a.status === "draft" || a.status === "needs"); if (first) { const h = headline(first); say.push(B(`Next: ${stop(h.en).replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}.`, `下一步：${stop(h.zh)}。`)); } else if (start) say.push(B(`Next: the ${/\s[A-Z][a-z]/.test(brief(start).en) ? brief(start).en : brief(start).en.replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}.`, `下一步：${brief(start).zh}。`));
  const due = (w.deadlines ?? []).filter(d => (d.kind === "due" || d.kind === "renewal") && d.date >= today && gap(today, d.date) <= 14).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 2); if (due.length) say.push(B(`Due soon: ${due.map(d => `${stop(d.title.en)} on ${fmtDay(d.date, "en", yr(d.date))}`).join("; ")}.`, `近期截止：${due.map(d => `${stop(d.title.zh)}（${fmtDay(d.date, "zh", yr(d.date))}）`).join("；")}。`));
  return { title: B(`Your week at ${name.en}`, `${name.zh}这一周`), body: B(say.map(x => x.en).join(" "), say.map(x => x.zh).join("")), week: weekOf(today) };
}
