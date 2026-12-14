/* What this business still needs, when it opens and what waits on its owner, read from its own workspace: the same
   functions Home, Stores and Deadlines call (todos, openingOf, openingPath), so the answer can't disagree with the
   screens. Pure and shared: the sample's agent (src/agent.ts) answers from it, and so does the instant lane
   (src/instantLane.ts), which gives this answer on a live workspace with no model call. */
import { nOf } from "./count.ts";
import { B, type Application, type Bi, type Store, type Workspace } from "./model";
import { fmtDay } from "./time";
import { hingeSay, openingOf, openingPath } from "./smart";
import { headline, todos } from "./doNext";

/* -------------------- questions about the workspace itself -------------------- *
 * "What permits do I still need for San Jose and when will we open?", "what's left", "when do we open", "what do I need
 * to do", "还需要哪些许可": the answer is in the workspace (its permits, stores, opening path and what's waiting on the
 * owner), so it's answered from there first. The forms library answers what a place requires in general; sending it a
 * question about this business's own permits made Odelia say "I'm not sure" with ten San Jose permits on file
 * (docs/LESSONS.md). Checked by scripts/agent-test.ts. */
const OWN_LEFT = /\b(still (need|have to|to do|missing|waiting)|what'?s (left|next|missing|outstanding)|what is (left|next|missing)|left to (do|get|file)|remaining|outstanding|what (do|should|must) (i|we) (still )?(need to |have to )?do|what do (i|we) (still )?need( to do)?\??$|where (do|are) (we|things|my permits|our permits) stand)\b|还需要|还差|剩下|还有哪些|还要(做|办)|需要做什么|该做什么|要做什么|下一步做什么/i;
const OWN_OPEN = /\bwhen (do|will|can|are|should|could|would|might) (we|i|the (shop|store))\b[^?？]*\bopen|\bopening (date|day)\b|\bopen on time\b|什么时候(能|可以)?开业|何时开业|开业(日期|时间)|哪天开业|几时开业/i;
const OWN_MINE = /\b(my|our) (permits?|licen[cs]es?|applications?)\b.*\?|我(们)?的(许可|执照|申请)/i;

/** The stores a question is about: the ones it names, else the ones still opening, else all. undefined: it names a
 *  place that isn't this business's (the library's question then). */
function storesAsked(w: Workspace, text: string) {
  const stores = w.stores ?? [];
  const words = (s: string) => s.toLowerCase().replace(/\(sample\)/g, "").split(/[^a-z一-鿿]+/).filter(w => w.length > 3 && !/^(street|north|south|east|west|main|first|road|avenue)$/.test(w));
  const t = text.toLowerCase();
  const zhKey = (s: Store) => s.name.zh.split(/\s/)[0].replace(/[A-Za-z0-9,.]/g, "");
  const named = stores.filter(s => [...words(s.name.en), ...words(s.address)].some(w => t.includes(w)) || (zhKey(s).length >= 2 && text.includes(zhKey(s))));
  if (named.length) return named;
  // "in Austin", "for Texas": a place, and none of the business's
  const place = /\b(?:in|for|at|near)\s+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/.exec(text)?.[1];
  const notPlace = /^(The|My|Our|Me|Us|January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/;
  if (place && !notPlace.test(place) && !(w.locations ?? []).some(l => l.name.en.toLowerCase().includes(place.toLowerCase()))) return undefined;
  const opening = stores.filter(s => s.stage === "opening");
  return opening.length ? opening : stores;
}

/** Is this a question about the business's own permits, opening or to-do list? */
export const asksOwnStatus = (text: string) => OWN_LEFT.test(text) || OWN_OPEN.test(text) || OWN_MINE.test(text);

export type OwnStatus = { text: Bi[]; apps: string[]; approvals: string[] };
/** The answer, or null when the question isn't about this business (it names someone else's place, or the workspace
 *  holds nothing yet). strict: also null when a store it would speak for has no permits mapped, so a live answer
 *  never says "nothing else to get" about a store nobody has planned. */
export function ownStatus(w: Workspace, text: string, today: string, o: { strict?: boolean } = {}): OwnStatus | null {
  const left = OWN_LEFT.test(text), open = OWN_OPEN.test(text), mine = OWN_MINE.test(text);
  if (!left && !open && !mine) return null;
  const stores = storesAsked(w, text);
  if (stores === undefined || (!w.apps.length && !(w.stores ?? []).length)) return null;
  const lower = (s: string) => (/^[A-Z][a-z]/.test(s) && !/^(Placetta|Odelia|San|Santa|California|County|City|Moonleaf)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const appsOf = (s?: Store) => (!s || (w.stores ?? []).length <= 1 ? w.apps : w.apps.filter(a => (s.apps ?? []).includes(a.id)));
  const text_: Bi[] = [], ids: string[] = [];
  if (o.strict && (!w.apps.length || (stores.length ? stores.slice(0, 2) : [undefined]).some(s => !appsOf(s).length))) return null;
  // what a permit waits on, in a few words: "needs your floor plan and equipment list", "waits on the plan check"
  const waitsOn = (a: Application): Bi => {
    const missing = a.checklist.filter(c => c.state === "missing" && !c.dep);
    const dep = a.checklist.map(c => (c.state !== "done" && c.dep ? w.apps.find(x => x.id === c.dep && x.status !== "approved") : undefined)).find(Boolean);
    const first = (b: Bi) => B(b.en.split(/\.\s+/)[0].replace(/\.$/, ""), b.zh.split("。")[0].split("，")[0]);
    if (a.status === "ready") return w.approvals.some(x => x.app === a.id) ? B("ready, waiting for your approval", "已就绪，等您批准") : B("ready to file", "可以提交");
    if (missing.length) {
      // a document by its plain name ("Floor plan, to scale" is the floor plan); more than fits in a few words is a count
      const en = missing.map(c => c.label.en.split(/,| with | \(/)[0].trim().toLowerCase()), zh = missing.map(c => (c.label.zh.replace(/^.*的/, "").split(/[，（、]|及/)[0] || c.label.zh.split(/[，（]/)[0]));   // "按…标准准备的图纸、申请及文件" is 图纸
      if (missing.length <= 2 && en.join(" and ").length <= 36) return B(`needs your ${en.join(" and ")}`, `需要您的${zh.join("和")}`);
      // many of one kind ("2 of 6 cards in") says it better than a count of documents
      if (missing.length > 2 && a.next) return B(lower(first(a.next).en), first(a.next).zh);
      return B(`needs ${nOf(missing.length, "document")} from you`, `需要您提供 ${missing.length} 份文件`);
    }
    // a name written as a title ("Articles of Organization", "Application for Employer Identification Number") keeps its capitals
    if (dep) return B(`waits on the ${/\s[A-Z][a-z]/.test(dep.name.en.replace(/\([^)]*\)/g, "")) ? dep.name.en : lower(dep.name.en)}`, `等${dep.name.zh}`);
    if (a.status === "draft") return B("Odelia is preparing it", "Odelia 正在准备");
    return a.next ? B(lower(first(a.next).en), first(a.next).zh) : B("not started", "尚未开始");
  };
  const one = (s: Store | undefined) => {
    const apps = appsOf(s), done = apps.filter(a => a.status === "approved"), agency = apps.filter(a => a.status === "review" || a.status === "filing");
    const todo = apps.filter(a => !["approved", "review", "filing"].includes(a.status)).sort((x, y) => Number(!!y.critical) - Number(!!x.critical));
    const who = s ? B(`${s.name.en}: `, `${s.name.zh}：`) : B("Your permits: ", "您的许可：");
    // one line that scans, then one line per permit still to get (no bullets: each is its own line)
    const head = B(`${who.en}${done.length} of ${apps.length} done${agency.length ? `, ${agency.length} with the agency` : ""}, ${todo.length ? `${todo.length} to go` : "nothing else to get"}.`,
      `${who.zh}${apps.length} 项中已办好 ${done.length} 项${agency.length ? `，${agency.length} 项在机构审核` : ""}，${todo.length ? `还有 ${todo.length} 项` : "其余都已办好"}。`);
    const rows = todo.map(a => { const why = waitsOn(a); return B(`${a.name.en}: ${why.en}`, `${a.name.zh}：${why.zh}`); });
    if (left || mine || !open) text_.push(B([head.en, ...rows.map(r => r.en)].join("\n"), [head.zh, ...rows.map(r => r.zh)].join("\n")));
    ids.push(...todo.filter(a => a.critical).map(a => a.id));
    if (s && s.stage === "opening" && (open || left)) {
      const d = openingOf(s, w, today);
      if (d) {
        const opens = B(`${open && !left ? `${s.name.en} opens` : "Opens"} around ${fmtDay(d, "en", true)}`, `${open && !left ? s.name.zh : ""}约 ${fmtDay(d, "zh", true)} 开业`);
        const p = s.plannedOpen, gap = p ? Math.round((Date.parse(p + "T12:00:00Z") - Date.parse(d + "T12:00:00Z")) / 864e5) : null;
        const target = p ? B(fmtDay(p, "en", p.slice(0, 4) !== d.slice(0, 4)), fmtDay(p, "zh", p.slice(0, 4) !== d.slice(0, 4))) : null;
        const vs = gap == null || !target ? B(".", "。")
          : gap > 0 ? B(`, ${gap} day${gap === 1 ? "" : "s"} before your ${target.en} target.`, `，比您定的 ${target.zh} 早 ${gap} 天。`)
          : gap < 0 ? B(`, ${-gap} day${gap === -1 ? "" : "s"} after your ${target.en} target.`, `，比您定的 ${target.zh} 晚 ${-gap} 天。`)
          : B(`, right on your ${target.en} target.`, `，正好是您定的 ${target.zh}。`);
        // the range and the step the date hinges on, with where its time comes from (the same estimate as Home and Stores)
        const op = openingPath(s, w, today), r = op.range, h = hingeSay(op);
        const likely = r && (r.fast !== d || r.slow !== d) ? B(` Likely ${fmtDay(r.fast, "en", r.fast.slice(0, 4) !== d.slice(0, 4))} to ${fmtDay(r.slow, "en", r.slow.slice(0, 4) !== d.slice(0, 4))}.`, `可能在 ${fmtDay(r.fast, "zh", r.fast.slice(0, 4) !== d.slice(0, 4))} 至 ${fmtDay(r.slow, "zh", r.slow.slice(0, 4) !== d.slice(0, 4))} 之间。`) : B("", "");
        // the date, then what it hinges on as its own short paragraph: one long block read as a wall (Nov 2 review)
        text_.push(B(opens.en + vs.en + likely.en, opens.zh + vs.zh + likely.zh));
        if (h) text_.push(h);
      } else text_.push(B("Opening: no date yet. The permits aren't mapped for it.", "开业：尚无日期，还没有梳理它的许可。"));
    } else if (s && s.stage === "open" && open) text_.push(B(`${s.name.en} is already open${s.opened ? `, since ${fmtDay(s.opened, "en", true)}` : ""}.`, `${s.name.zh}已开业${s.opened ? `，自 ${fmtDay(s.opened, "zh", true)} 起` : ""}。`));
  };
  if (!stores.length) one(undefined); else stores.slice(0, 2).forEach(one);
  // the one thing to do first: the same as Home's "Do this next" (src/doNext.ts)
  const list = todos(w, today), first = list[0];
  if (first) text_.push(B(`Next for you: ${lower(headline(first).en)}. ${list.length === 1 ? "It's the one thing waiting on you." : `It's 1 of ${list.length} things waiting on you; the rest are on Home.`}`,
    `您的下一步：${headline(first).zh}。${list.length === 1 ? "这是唯一等您处理的事项。" : `共 ${list.length} 项等您处理，其余在首页。`}`));
  return { text: text_, apps: [...new Set(ids)].slice(0, 3), approvals: first?.kind === "approval" ? [first.a.id] : [] };
}
