/* Answers about the high-cost regulated licenses, from src/licenses/major.ts only. A license answers while its own
   sentence has been seen on its page within the proof window; otherwise the answer is "not verified yet". */
import { B, type Bi } from "../bi";
import { proofCurrent } from "../plan/ask";
import type { Cite } from "../sources";
import { MAJOR, MAJOR_PLACE, MAJOR_STATE, type MajorLicense } from "./major";

export { MAJOR, MAJOR_SOURCES } from "./major";
export type MajorAnswer = { license: MajorLicense; text: Bi; texts: Bi[]; sources: Cite[] };

/** The licenses a question names, most specific first (the FDA's general word matches last). */
export function majorIn(q: string): MajorLicense[] {
  const place = MAJOR_PLACE.find(([, re]) => re.test(q))?.[0] ?? "US";
  const state = MAJOR_STATE.find(([, re]) => re.test(q))?.[0];
  const hits = MAJOR.filter(m => m.country === place && m.asks.test(q) && (!m.state || m.state === state));
  const specific = hits.filter(m => m.id !== "us-fda-food");
  return specific.length ? specific : hits;
}
export const asksMajor = (q: string) => majorIn(q).length > 0;

const TAIL = B("I prepare the application from your business facts and track it; nothing is filed, paid or sent without your yes. I am not a lawyer, and for a license like this one I'd have a licensed specialist review it before it goes in.",
  "我会根据您的企业资料准备申请并跟进；未经您同意，不会提交、付款或发送任何内容。我不是律师；这类牌照在提交前，建议由持牌专业人士审阅。");

export function majorAnswer(q: string, o: { today?: string } = {}): MajorAnswer | null {
  const today = o.today ?? new Date().toISOString().slice(0, 10);
  const ok = (p: { read: string; quote: string }) => proofCurrent({ read: p.read, quote: p.quote }, today);
  const hits = majorIn(q);
  const m = hits.find(x => !x.state) ?? hits[0];
  if (!m || !ok(m.proof)) return null;
  const more = (m.more ?? []).filter(x => ok(x.proof));
  // the state's own license, when the question names a state the library holds and its sentence is current
  const st = hits.filter(x => x.state && x !== m && ok(x.proof));
  const texts: Bi[] = [
    B(`${m.short}: ${m.who.en} It is handled by the ${m.agency.en}.`, `${m.name.zh}：${m.who.zh}主管机构为${m.agency.zh}。`),
    ...(more.length ? [B(more.map(x => x.text.en).join(" "), more.map(x => x.text.zh).join(""))] : []),
    ...st.map(x => B(`${x.short}: ${x.who.en} It is handled by the ${x.agency.en}.`, `${x.name.zh}：${x.who.zh}主管机构为${x.agency.zh}。`)),
    ...(st.length ? [B("The bond, net worth and fee each state sets are not verified here yet, and neither are the states not named above.", "各州规定的保证金、净资产和费用，这里尚未核实；上面未提到的州同样尚未核实。")]
      : m.notYet ? [m.notYet] : []),
    TAIL,
  ];
  const cite = (x: MajorLicense, p: { read: string; quote: string }): Cite => ({ title: `${x.short}: ${x.cite ?? x.agency.en}`, url: x.url, quote: p.quote, read: proofCurrent(p, today) });
  return { license: m, texts, text: B(texts.map(t => t.en).join("\n\n"), texts.map(t => t.zh).join("\n\n")),
    sources: [cite(m, m.proof), ...more.map(x => cite(m, x.proof)), ...st.map(x => cite(x, x.proof))] };
}
