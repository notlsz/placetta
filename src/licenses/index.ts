/* Answers about the high-cost regulated licenses, from src/licenses/major.ts only. A license answers while its own
   sentence has been seen on its page within the proof window; otherwise the answer is "not verified yet". */
import { B, type Bi } from "../bi";
import { proofCurrent } from "../plan/ask";
import type { Cite } from "../sources";
import { MAJOR, MAJOR_PLACE, type MajorLicense } from "./major";

export { MAJOR, MAJOR_SOURCES } from "./major";
export type MajorAnswer = { license: MajorLicense; text: Bi; texts: Bi[]; sources: Cite[] };

/** The licenses a question names, most specific first (the FDA's general word matches last). */
export function majorIn(q: string): MajorLicense[] {
  const place = MAJOR_PLACE.find(([, re]) => re.test(q))?.[0] ?? "US";
  const hits = MAJOR.filter(m => m.country === place && m.asks.test(q));
  const specific = hits.filter(m => m.id !== "us-fda-food");
  return specific.length ? specific : hits;
}
export const asksMajor = (q: string) => majorIn(q).length > 0;

const TAIL = B("I prepare the application from your business facts and track it; nothing is filed, paid or sent without your yes. I am not a lawyer, and for a license like this one I'd have a licensed specialist review it before it goes in.",
  "我会根据您的企业资料准备申请并跟进；未经您同意，不会提交、付款或发送任何内容。我不是律师；这类牌照在提交前，建议由持牌专业人士审阅。");

export function majorAnswer(q: string, o: { today?: string } = {}): MajorAnswer | null {
  const today = o.today ?? new Date().toISOString().slice(0, 10);
  const m = majorIn(q)[0];
  if (!m || !proofCurrent({ read: m.proof.read, quote: m.proof.quote }, today)) return null;
  const more = (m.more ?? []).filter(x => proofCurrent({ read: x.proof.read, quote: x.proof.quote }, today));
  const texts: Bi[] = [
    B(`${m.short}: ${m.who.en} It is handled by the ${m.agency.en}.`, `${m.name.zh}：${m.who.zh}主管机构为${m.agency.zh}。`),
    ...(more.length ? [B(more.map(x => x.text.en).join(" "), more.map(x => x.text.zh).join(""))] : []),
    ...(m.notYet ? [m.notYet] : []),
    TAIL,
  ];
  return { license: m, texts, text: B(texts.map(t => t.en).join("\n\n"), texts.map(t => t.zh).join("\n\n")),
    sources: [m.proof, ...more.map(x => x.proof)].map(p => ({ title: `${m.short}: ${m.agency.en}`, url: m.url, quote: p.quote, read: proofCurrent(p, today) })) };
}
