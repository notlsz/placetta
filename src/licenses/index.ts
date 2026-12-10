/* Answers about the high-cost regulated licenses, from src/licenses/major.ts only. A license answers while its own
   sentence has been seen on its page within the proof window; otherwise the answer is "not verified yet". */
import { B, type Bi } from "../bi";
import { proofCurrent } from "../plan/ask";
import type { Cite } from "../sources";
import { MAJOR, MAJOR_PLACE, MAJOR_STATE, type MajorLicense } from "./major";

export { MAJOR, MAJOR_SOURCES } from "./major";
export type MajorAnswer = { license: MajorLicense; text: Bi; texts: Bi[]; sources: Cite[] };

const TRADEMARK = /trade ?marks?|brand regist|\bmarques?\b|商标|商標|品牌备案|品牌備案/i;
/** The licenses a question names, most specific first (the FDA's general word matches last). */
export function majorIn(q: string): MajorLicense[] {
  const place = MAJOR_PLACE.find(([, re]) => re.test(q))?.[0] ?? "US";
  const state = MAJOR_STATE.find(([, re]) => re.test(q))?.[0];
  const hits = MAJOR.filter(m => m.country === place && m.asks.test(q) && (!m.state || m.state === state));
  // a trademark question is answered by the trademark entry alone: "register" and 注册 also name a company, which it isn't
  if (TRADEMARK.test(q)) return hits.filter(m => m.id.endsWith("-trademark"));
  const rest = hits.filter(m => !m.id.endsWith("-trademark"));
  const specific = rest.filter(m => m.id !== "us-fda-food");
  return specific.length ? specific : rest;
}
export const asksMajor = (q: string) => majorIn(q).length > 0;

const TAIL = B("I prepare the application from your business facts and track it; nothing is filed, paid or sent without your yes. I am not a lawyer, and for a license like this one I'd have a licensed specialist review it before it goes in.",
  "我会根据您的企业资料准备申请并跟进；未经您同意，不会提交、付款或发送任何内容。我不是律师；这类牌照在提交前，建议由持牌专业人士审阅。");

/** Mainland places whose own portals no reader could open (2026-12-02): Zhejiang's, from a server, WebFetch or a browser. */
const UNREAD_CN = /zhejiang|hangzhou|ningbo|浙江|杭州|宁波/i;

export function majorAnswer(q: string, o: { today?: string } = {}): MajorAnswer | null {
  const today = o.today ?? new Date().toISOString().slice(0, 10);
  const ok = (p: { read: string; quote: string }) => proofCurrent({ read: p.read, quote: p.quote }, today);
  const hits = majorIn(q);
  // up to three licenses the question names in that place (opening a restaurant in Shanghai: the business license and
  // the food licence), then the state's or city's own entry
  const mains = hits.filter(x => !x.state && ok(x.proof)).slice(0, 3);
  const m = mains[0];
  if (!m) return null;
  const others = mains.slice(1);
  const more = (m.more ?? []).filter(x => ok(x.proof));
  // each other licence's own facts (its documents, its time limit), not only the first one's
  const moreOf = (x: MajorLicense) => (x.more ?? []).filter(y => ok(y.proof));
  // the state's own license, when the question names a state the library holds and its sentence is current
  const st = hits.filter(x => x.state && x !== m && ok(x.proof));
  const texts: Bi[] = [
    B(`${m.short}: ${m.who.en} It is handled by the ${m.agency.en}.`, `${m.name.zh}：${m.who.zh}主管机构为${m.agency.zh}。`),
    ...(more.length ? [B(more.map(x => x.text.en).join(" "), more.map(x => x.text.zh).join(""))] : []),
    ...others.map(x => B(`${x.short}: ${x.who.en} It is handled by the ${x.agency.en}.${moreOf(x).map(y => " " + y.text.en).join("")}`, `${x.name.zh}：${x.who.zh}主管机构为${x.agency.zh}。${moreOf(x).map(y => y.text.zh).join("")}`)),
    ...st.map(x => B(`${x.short}: ${x.who.en} It is handled by the ${x.agency.en}.`, `${x.name.zh}：${x.who.zh}主管机构为${x.agency.zh}。`)),
    ...(st.some(x => x.country === "US") ? [B("The bond, net worth and fee each state sets are not verified here yet, and neither are the states not named above.", "各州规定的保证金、净资产和费用，这里尚未核实；上面未提到的州同样尚未核实。")]
      : [m, ...others].filter(x => x.notYet).map(x => x.notYet!)),
    // a mainland province whose own portal no reader could open: say so, rather than let the national rules look complete
    ...(m.country === "CN" && !st.length && UNREAD_CN.test(q) ? [B("Zhejiang's own government service portal (Zhejiang Government Service Network and the Zheliban app) could not be read, so Hangzhou's and Zhejiang's local steps are not stated here; the national rules above apply across mainland China.", "浙江本地的政务服务平台（浙江政务服务网、浙里办）暂时无法读取，因此这里不陈述杭州和浙江的本地步骤；以上全国性规定适用于整个中国大陆。")] : []),
    // a patent's application is the inventor's to write and file (35 U.S.C. 33): its own line says what Odelia does
    m.tail ?? TAIL,
  ];
  const cite = (x: MajorLicense, p: { read: string; quote: string }): Cite => ({ title: `${x.short}: ${x.cite ?? x.agency.en}`, url: x.url, quote: p.quote, read: proofCurrent(p, today) });
  return { license: m, texts, text: B(texts.map(t => t.en).join("\n\n"), texts.map(t => t.zh).join("\n\n")),
    sources: [cite(m, m.proof), ...more.map(x => cite(m, x.proof)), ...others.flatMap(x => [cite(x, x.proof), ...moreOf(x).map(y => cite(x, y.proof))]), ...st.map(x => cite(x, x.proof))] };
}

/** The places the library holds licences for, by country and, in the United States and mainland China, by state or city. */
export const LICENSE_PLACES: string[] = [...new Set(MAJOR.map(m => m.state ? `${m.country}:${m.state}` : m.country))].sort();

/** The currency each place's offices charge in: an application made from a library entry carries it, so the lines it
 *  starts with are that place's (a Hong Kong trade mark never asks for a US tax ID). */
export const LICENSE_CURRENCY: Record<string, string> = { US: "USD", HK: "HKD", MO: "MOP", CN: "CNY", GB: "GBP", CA: "CAD", FR: "EUR" };
const LANG_OF: Record<string, string> = { CN: "Chinese", MO: "Chinese or Portuguese", HK: "English or Chinese", US: "English" , GB: "English", CA: "English or French", FR: "French"};
/** One licence as a job: what Odelia does at each step, and the done list the checker holds her to. She prepares and
 *  tracks; the owner approves; the application goes to the agency from the owner or a local agent, because Placetta
 *  has no filing connection to these agencies yet. */
export function licenseSteps(m: MajorLicense): { steps: string[]; done: string[]; handled_by: string } {
  // an entry whose application isn't Odelia's to prepare (a patent) carries its own job
  if (m.job) return m.job;
  const lang = LANG_OF[m.country] ?? "the agency's language";
  return {
    steps: [
      `Confirm it applies: ${m.who.en}`,
      `Collect what ${m.agency.en} asks for, from the business facts and documents on file; the list is on the agency's own page (${m.url})`,
      `Prepare the application in ${lang}, every field from the business facts; anything missing is asked for, never guessed`,
      "Put the application up for the owner's approval",
      `After approval, the owner or a local agent submits it to ${m.agency.en}; Placetta has no filing connection to this agency yet`,
      "Record the receipt and the decision, and put the licence's renewal date on Deadlines",
    ],
    done: ["The licence is confirmed to apply, against its source", "Everything the agency lists is on file", "The owner approved the application", "The decision and any renewal date are recorded"],
    handled_by: "Odelia prepares and tracks; the owner or a local agent submits",
  };
}

