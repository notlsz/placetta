/* One of the business's own permits, asked about by name: "Where's the health permit?", "Did you file the sign permit?", "How much
   is the plan check?", "营业税证书什么时候下来？". The answer is its own record, so it is said at once, with no model call, and can't
   disagree with the license's page. The model takes seconds to begin; this takes a millisecond.

   Fail closed, in three steps, or the model takes it:
     1. which permit: a name only one of this business's permits answers to (at the store it names, when two have one);
     2. what is asked: with that name, the store's and a few empty words taken out, the whole rest of the line is one of the
        questions below. A word it doesn't know, a second sentence, a why, a how: the model's;
     3. the record has the answer.
   Pure; scripts/own-permit-test.ts holds it to a hundred and some questions, the ones it must answer and the ones it must leave. */
import { B, type Application, type Bi, type Store, type Workspace } from "./model";
import { nOf } from "./count.ts";
import { brief } from "./obs";
import type { Cite } from "./sources";
import { fmtDay, money } from "./time";

export type Asked = "where" | "left" | "done" | "when" | "renew" | "cost" | "who";
export type OwnPermit = { text: Bi[]; app: string; approvals: string[]; sources: Cite[]; asked: Asked };

/** What people call a permit, and what its record calls it. */
const KINDS: [name: RegExp, en: RegExp, zh: RegExp][] = [
  [/\bEIN\b|employer identification/i, /\b(ein|(federal )?tax id( number)?|employer id(entification)?( number)?)\b/i, /EIN|雇主识别号码?|联邦税号/],
  [/seller'?s permit|sales (and use )?tax|certificate of authority/i, /\b(seller'?s?|resale|sales( and use)? tax) (permit|licen[cs]e|certificate|registration)\b|\bcertificate of authority\b/i, /销售(税)?(许可证?|登记证?|执照)/],
  [/health permit|food (service )?(establishment|dealer) permit|permit to operate/i, /\b(health( department)?|food( service)?( establishment| dealer)?) (permit|licen[cs]e)( to operate)?\b/i, /(食品经营)?卫生(营业)?(许可证?|证)|餐饮服务(场所)?许可证?/],
  [/plan (check|review)/i, /\b(food facility |food |health )?plan (check|review)\b/i, /图纸审查|审图/],
  [/food handler/i, /\bfood handlers?'? ?(cards?|certificates?|permits?)?\b/i, /食品(处理员|从业人员)(卡|证书?)/],
  [/food (protection |safety )?manager|food protection cert/i, /\bfood (protection |safety )?manager('?s)?( certificate| certification)?\b|\bfood protection (certificate|manager)\b/i, /食品(保护|安全)(经理|证书)|食品经理/],
  [/business (tax|licen[cs]e|registration)/i, /\b(city )?business (tax( certificate| registration| receipt)?|licen[cs]e|registration)\b/i, /营业税?(证书?|登记证?|执照)|(市)?营业税/],
  [/payroll|commercial employers|unemployment|new employer/i, /\b(payroll( tax)?|edd|employer) (registration|account|number)\b/i, /(雇主)?工资税(登记)?|雇主登记/],
  [/building permit|build-?out permit/i, /\b(building|build-?out|construction) permit\b/i, /(店面)?(装修|建筑)(建筑)?许可证?/],
  [/sign permit/i, /\b(sign|signage|awning) permit\b/i, /招牌许可证?/],
  [/fire (inspection|protection|permit|system)/i, /\bfire (inspection|(department )?permit|(protection )?systems? permit|protection permit)\b/i, /消防(检查|(系统)?许可证?)/],
  [/articles of organization|certificate of formation|LLC formation/i, /\bllc( formation| filing| paperwork)?\b|\barticles of organization\b|\bcertificate of formation\b/i, /LLC|组织章程|公司注册/],
  [/certificate of occupancy/i, /\bcertificate of occupancy\b|\bc of o\b/i, /占用证/],
  [/workers' comp/i, /\bworkers'? comp(ensation)?( insurance)?\b/i, /工伤保险/],
  [/liquor|alcohol|\bwine\b|\bbeer\b/i, /\b(liquor|alcohol|beer and wine|wine|beer) (permit|licen[cs]e)\b/i, /酒牌|酒类(许可证?|执照)/],
  [/assumed name|fictitious|\bDBA\b/i, /\bdba( filing| certificate)?\b|\bfictitious (business )?name( statement)?\b|\bassumed name( certificate)?\b/i, /DBA|商号(登记)?/],
  [/statement of information/i, /\bstatement of information\b/i, /信息声明/],
];
const rx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), bare = (s: string) => s.replace(/\s*[（(][^()（）]*[)）]/g, "").trim();
/** Every way this permit may be written, longest first. */
function names(a: Application): RegExp[] { const own = [a.name.en, bare(a.name.en), brief(a).en].filter(x => x.length > 2).map(x => new RegExp(`(?<![a-z])${rx(x).replace(/'/g, "['’]?")}(?![a-z])`, "i")), zh = [a.name.zh, bare(a.name.zh), brief(a).zh].filter(x => x.length > 1).map(x => new RegExp(rx(x))), full = `${a.name.en} ${a.official ?? ""}`; return [...own, ...zh, ...KINDS.filter(([n]) => n.test(full)).flatMap(([, e, z]) => [e, z])]; }

const storeWords = (s: Store) => [s.name.en, ...s.name.en.split(/,\s*/), s.name.zh, ...s.address.split(/,\s*/).slice(0, -1), s.name.zh.split(/[\s，,]/)[0]].map(x => x.trim()).filter(x => x.length > 2 || /^[\u3400-\u9fff]{2,}$/.test(x)).sort((a, b) => b.length - a.length);
/** The permit a line names, and the line with that name as "@". null: none, or more than one. */
function which(w: Workspace, q: string): { a: Application; rest: string; said: boolean } | null {
  const found = w.apps.flatMap(a => { let best: RegExpExecArray | null = null; for (const re of names(a)) { const m = re.exec(q); if (m && m[0].trim().length > (best?.[0].trim().length ?? 0)) best = m; } return best ? [{ a, at: best.index, text: best[0] }] : []; }); if (!found.length) return null;
  const most = Math.max(...found.map(f => f.text.trim().length)); let hits = found.filter(f => f.text.trim().length === most); if (hits.some(h => h.at !== hits[0].at)) return null;   // two permits in one line
  const stores = w.stores ?? [], of = (id: string) => stores.find(s => (s.apps ?? []).includes(id)), low = q.toLowerCase(), named = stores.filter(s => storeWords(s).some(x => low.includes(x.toLowerCase())));
  if (named.length > 1) return null; if (named.length) { const there = hits.filter(h => of(h.a.id)?.id === named[0].id || !of(h.a.id)); if (!there.length) return null; hits = there; }
  if (hits.length > 1) { const live = hits.filter(h => h.a.status !== "approved" && of(h.a.id)?.stage === "opening"); hits = live.length === 1 ? live : hits; } if (hits.length !== 1) return null;
  let rest = q.slice(0, hits[0].at) + " @ " + q.slice(hits[0].at + hits[0].text.length); for (const s of named) for (const x of storeWords(s)) rest = rest.replace(new RegExp(`(?:\\b(?:for|in|at|of) )?(?:the )?${rx(x)}(?:'s)?(?: (?:store|shop|location|one))?`, "gi"), " "); return { a: hits[0].a, rest, said: named.length > 0 };
}

const EMPTY = /\b(please|pls|hey|hi|ok(ay)?|so|and|odelia|can you tell me|could you tell me|tell me|do you know|i(?:'| a)?m wondering|just|right now|now|yet|currently|today|so far|already|still|exactly|roughly|about how|our|my|the|an?|this|that|for (?:me|us)|store'?s?|shop'?s?)\b/gi;
const clean = (s: string) => s.replace(/’/g, "'").replace(/[?!.,，。？！、：:]/g, " ").replace(/\b(what|where|how|when|who)'s\b/gi, "$1 is").replace(/\b(what|where|how|when|who)s\b/gi, "$1 is").replace(/'re\b/gi, " are").replace(/'ll\b/gi, " will").replace(EMPTY, " ").replace(/\s+/g, " ").trim().toLowerCase();
const EN: [Asked, RegExp][] = [
  ["where", /^(where (is|are)|where are we (on|with)|where do we stand (on|with)|what is (happening|going on|up) with|what is status (of|on|for)|status (of|on)|how (is|are)) @( going| coming( along)?| doing| looking| at)?$|^(is there )?(any )?(news|updates?|word)( on| about| from)? @$|^@ status$|^status @$|^@$/],
  ["left", /^what (is|are) (left|missing|needed|outstanding|remaining)( to do)? (on|for|with) @$|^what (do|does) (you|i|we|it) need (for|on|from (me|us) for|to (finish|complete|file|submit|get)) @$|^what is @ (missing|waiting (for|on)|need)$|^what (is|are) (we|you) (missing|waiting (for|on)) (for|on|with) @$|^what does @ need$|^what else (do|does) (you|we|i|it) need( from (me|us))? (for|on) @$|^(is )?any ?thing (missing|left|else)( to do)? (on|for|with|from) @$/],
  ["done", /^(is|are|was|were) @ (done|ready|approved|filed|submitted|sent|in|finished|completed?|issued|out|through|ok|good to go)$|^(did|have|has) (you|we|it|they) (file|filed|submit|submitted|send|sent|finish|finished|get|got|gotten|approve|approved|issue|issued) @( approved| filed| done| sent| in)?$|^did @ (go|come|get) (in|out|through|back|approved|filed|issued)$|^(has|have) @ (been|gone|come) (approved|filed|submitted|sent|issued|through|out|in|back)$|^do we have @$|^(has|have) (city|county|state|they) approved @$/],
  ["when", /^when (will|is|are|does|do|can|should|would) (we |i |you |they |it )?(get|have|expect|receive|hear back (on|about)|hear about|file|send|submit|finish|approve|issue)? ?@( be)?( due| ready| done| approved| come( back| through| in)?| arrive| issued| filed| submitted| expected| get approved| go (in|out))?$|^when is @ (decision|approval|due|expected)$|^how (long|soon|much longer) (will|does|is|until|till|before|for|do we wait for|does it take to get|will it take to get|to get|until we get|till we get|before we get) (it take (for|to get) )?@( take| be| is| are)?( approved| ready| done| back| issued| comes?( back| in)?)?$|^@ (eta|timeline)$|^eta (on|for) @$/],
  ["renew", /^when (does|do|will|is|are) @ (expire|expires|renew|renewed|renewal|up for renewal|need to be renewed|need renewing|due for renewal|run out)$|^when do (we|i|you) (have to |need to )?renew @$|^how (long is|often do (we|i|you) (have to |need to )?renew) @( good| valid)?( for)?$|^does @ (expire|renew)$|^is @ (yearly|annual)$/],
  ["cost", /^how much (is|are|does|do|will|for|was) @( cost| be)?$|^(what is|what are) (fees?|costs?|price|charge) (of|for|on) @$|^what (does|will) @ cost( us| me)?$|^@ (fee|cost|price)$|^how much (do|will) (we|i) pay for @$|^(cost|price|fee) (of|for) @$/],
  ["who", /^who (handles|issues|gives|grants|approves|does|decides( on)?|is in charge of|runs|is responsible for|has) @$|^who (do|should|can) (i|we) (call|ask|contact|talk to|email) about @$|^(which|what) (agency|office|department) (handles|issues|does|gives|approves|is in charge of|is responsible for|has|is) @( with| from)?$|^who is @ (with|from)$/],
];
const ZEMPTY = /请问|麻烦|帮我(看|查)?(一下)?|我们的?|我的?|咱们的?|您|你|现在|目前|这个|那个|一下|大概|预计|到底|已经|都|啊|呀|呢|\s/g, zclean = (s: string) => s.replace(/[?!.,，。？！、：:]/g, "").replace(ZEMPTY, "").replace(/@的/, "@").replace(/的@/, "@");
const ZH: [Asked, RegExp][] = [
  ["where", /^(@(办|申请|审批)?(到哪(一?步|里|儿)?了?|进度(如何|怎么样|怎样)?|怎么样了?|(办|批)得?怎么样了?|什么情况|状态|有(消息|进展|结果)了?(吗|没有?)?)|(查|看)?@(进度|状态)|@)$/],
  ["left", /^(@还(差|缺|需要|要)(提供|准备|补)?(什么|哪些|啥)(材料|文件|资料|东西)?|还(差|缺)(什么|哪些)(材料|文件|资料)?@|@(缺|差)(什么|哪些)(材料|文件|资料)?)$/],
  ["done", /^(@(办好|办完|办下来|批下来|批准|批|通过|提交|交|递交|拿到|下来|好|弄好|办成|出来)了?(吗|没有?|么)|(提交|交|办好|拿到|批准|办)@?了?(吗|没有?|么)?@?了?(吗|没有?|么)|@有没有(办好|提交|批准|批下来|通过)|有@(吗|了吗|没有)?|@有(了)?(吗|没有?))$/],
  ["when", /^(@(要|得|还要|还得)?(什么时候|多久|何时|几时|几天|多长时间|哪天)(能|可以|会|才能)?(办好|办完|批下来|下来|批准|好|拿到|办下来|批|出来|出结果|有结果|办)?|(什么时候|多久|何时|几时|哪天)(能|可以|会|才能)?(拿到|办好|批准|批|收到|有)@)$/],
  ["renew", /^(@(什么时候|何时|多久|哪天)(要|需要)?(到期|过期|续期?|一续)|@有效期(是)?(多久|多长|到什么时候)?|@(会|要)(到期|过期|续期)吗)$/],
  ["cost", /^(@(要|需要|得|收|一共)?(多少钱|(的)?费用(是)?(多少)?|收费(多少)?|多少费用|交多少钱)|(办|申请)@(要|需要|得)?(多少钱|多少费用))$/],
  ["who", /^(@(归|由|是|找)?(哪个|什么)(部门|机构|单位)(管|负责|发|批|办)?的?|@(找谁|谁(管|发|批|负责|办)的?|归谁管)|谁(管|发|批|负责)@)$/],
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), lower = (s: string) => (/^[A-Z][a-z]/.test(s) && !/\s[A-Z][a-z]/.test(s.replace(/\([^)]*\)/g, "")) ? s.charAt(0).toLowerCase() + s.slice(1) : s), stop = (s: string) => s.trim().replace(/[.。]+$/, ""), list = (x: string[], and: string, sep: string) => (x.length < 2 ? x[0] ?? "" : x.slice(0, -1).join(sep) + and + x.at(-1));
/** Plural names take a plural verb: food handler cards are, a sign permit is. */
const many = (n: string) => /\b(cards|articles|certificates)\b/i.test(n);

export function ownPermit(w: Workspace, text: string, today: string): OwnPermit | null {
  const q = (text ?? "").trim(); if (!q || q.length > 140 || /\n/.test(q) || /[.!?。！？；;]\s*\S/.test(q.replace(/\b(St|Ave|Blvd|Rd|No|U\.S|N\.Y)\./g, "$1"))) return null;
  const hit = which(w, q); if (!hit) return null; const zh = /[\u3400-\u9fff]/.test(hit.rest), rest = zh ? zclean(hit.rest) : clean(hit.rest), asked = (zh ? ZH : EN).find(([, re]) => re.test(rest))?.[0]; if (!asked) return null; if (rest === "@" && !/[?？]$/.test(q)) return null;   // a name alone is asked about only with a question mark
  // "How long does an EIN take?" is about EINs, and the agency's own words answer it; "the EIN", "our EIN" is about this one (test:accuracy, 2027-01-01)
  if (asked !== "done" && asked !== "where" && /\ban?\s+@/i.test(hit.rest)) return null;
  const a = hit.a; if (/reject|denied|returned/i.test(a.filed?.status ?? "") && !/denied|rejected|returned/i.test(a.next?.en ?? "")) return null;   // sent back, with a letter to read: the model's
  const short = brief(a), stores = w.stores ?? [], twin = w.apps.some(x => x.id !== a.id && brief(x).en === short.en), at = stores.length > 1 && (hit.said || twin) ? stores.find(s => (s.apps ?? []).includes(a.id)) : undefined, be = many(short.en) ? "are" : "is", it = many(short.en) ? "They" : "It";
  const the = B(`Your ${lower(short.en)}${at ? ` for ${at.name.en.split(",")[0]}` : ""}`, `${at ? at.name.zh.split(/[\s，,]/)[0] + "的" : "您的"}${/^[A-Za-z]/.test(short.zh) ? " " : ""}${short.zh}`), agency = B(`${/\b(department|board|bureau|division|office|agency|commission|administration|comptroller|secretary|service|authority|center|irs)\b/i.test(a.agency.en) ? "the " : ""}${a.agency.en}`, a.agency.zh), source: Cite[] = a.source?.url ? [{ title: a.source.label, url: a.source.url, ...(a.source.quote ? { quote: a.source.quote, read: a.source.checked } : {}) }] : [];
  const due = (w.deadlines ?? []).filter(d => d.app === a.id && d.date >= today), decision = due.find(d => d.kind === "estimate"), renewal = due.filter(d => d.kind === "renewal").sort((x, y) => x.date.localeCompare(y.date))[0], own = due.find(d => d.kind === "due"), waits = w.approvals.filter(x => x.app === a.id).map(x => x.id), day = (d: string) => B(fmtDay(d, "en", d.slice(0, 4) !== today.slice(0, 4)), fmtDay(d, "zh", d.slice(0, 4) !== today.slice(0, 4)));
  const need = a.checklist.filter(c => c.state === "missing" && !c.dep), people = /\bcards\b/i.test(short.en), plain = (c: { label: Bi }) => B(people ? c.label.en : lower(stop(c.label.en.split(/,| with | \(/)[0])), people ? c.label.zh : stop(c.label.zh.split(/[（(]/)[0])), dep = a.checklist.filter(c => c.state !== "done" && c.dep).map(c => w.apps.find(x => x.id === c.dep && x.status !== "approved")).filter((x): x is Application => !!x), out = (t: Bi[], sources: Cite[] = [], approvals: string[] = []): OwnPermit => ({ text: t, app: a.id, approvals, sources, asked });
  const takes = a.est?.en ? B(`The agency's time: ${stop(a.est.en).replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}.`, `机构办理时间：${stop(a.est.zh)}。`) : null, join = (...t: (Bi | null | undefined | false)[]) => { const x = t.filter((y): y is Bi => !!y); return B(x.map(y => y.en).join(" "), x.map(y => y.zh).join("")); };
  const again = renewal ? B(`${it} renew${many(short.en) ? "" : "s"} on ${day(renewal.date).en}, and I prepare that ahead of time.`, `${day(renewal.date).zh}续期，我会提前准备。`) : a.renews?.en ? B(`Renewal: ${stop(a.renews.en).replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}.`, `续期：${stop(a.renews.zh)}。`) : null;
  const asks = need.length ? need.length <= 4 ? B(`Still missing: ${list(need.map(c => plain(c).en), " and ", ", ")}.`, `还缺：${need.map(c => plain(c).zh).join("、")}。`) : B(`Still missing: ${nOf(need.length, people ? "card" : "document")}, starting with ${plain(need[0]).en}.`, `还缺 ${need.length} 份，先从${plain(need[0]).zh}开始。`) : null;
  const after = dep.length ? B(`${it} wait${many(short.en) ? "" : "s"} on ${list(dep.map(x => `the ${lower(brief(x).en)}`), " and ", ", ")}.`, `需要先办好${dep.map(x => brief(x).zh).join("、")}。`) : null;
  const stands = (): Bi => {
    if (a.status === "approved") return join(B(`${the.en} ${be} approved.`, `${the.zh}已批准。`), again);
    if (a.status === "review" || a.status === "filing") return join(a.status === "filing" ? B(`${the.en} ${be} being filed with ${agency.en}.`, `${the.zh}正在向${agency.zh}提交。`) : B(`${the.en} ${be} with ${agency.en}. Nothing is needed from you.`, `${the.zh}已提交${agency.zh}，正在审核，您不用做什么。`), decision ? B(`A decision is expected around ${day(decision.date).en}.`, `预计 ${day(decision.date).zh}前后出结果。`) : takes);
    if (a.status === "ready") return waits.length ? B(`${the.en} ${be} filled in and checked, and wait${many(short.en) ? "" : "s"} for your yes. Nothing goes out until you approve.`, `${the.zh}已填好并核对，等您批准。您批准前不会提交。`) : B(`${the.en} ${be} ready to file.`, `${the.zh}已准备好，可以提交。`);
    // turned down: what the record says of it, and never that it wasn't filed
    if (/\b(denied|denial|rejected|refused|returned|corrections?)\b/i.test(a.next?.en ?? "")) return B(`${the.en}: ${stop(a.next!.en).replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase())}.`, `${the.zh}：${stop(a.next!.zh)}。`);
    return join(people ? B(`${the.en} aren't all in yet.`, `${the.zh}还没有收齐。`) : a.status === "todo" && !asks && !after ? B(`${the.en} ${be}n't started yet.`, `${the.zh}还没有开始办。`) : B(`${the.en} ${be}n't filed yet.`, `${the.zh}还没有提交。`), asks, after, !asks && !after && (a.status === "draft" ? B("I'm preparing it; nothing is needed from you now.", "我正在准备，目前不需要您提供什么。") : a.next?.en ? B(`${stop(a.next.en)}.`, `${stop(a.next.zh)}。`) : null), own && B(`${many(short.en) ? "They're" : "It's"} due ${day(own.date).en}.`, `${day(own.date).zh}截止。`));
  };
  const open = !["approved", "review", "filing"].includes(a.status);
  if (asked === "where") return out([stands()], [], waits);
  if (asked === "done") { const full = stands(), yes = a.status === "approved", s = B(full.en.replace(/n't (filed|started) yet\./, "n't $1."), full.zh); if (people && !yes && asks) return out([join(B("Not all of them.", "还没有收齐。"), asks, own && B(`They're due ${day(own.date).en}.`, `${day(own.date).zh}截止。`))], [], waits); return out([B(`${yes ? "Yes" : a.status === "review" ? "It's filed, and not approved yet" : "Not yet"}. ${s.en}`, `${yes ? "办好了" : a.status === "review" ? "已提交，还没批准" : "还没有"}。${s.zh}`)], [], waits); }
  if (asked === "left") { if (!open) return out([stands()]); if (asks || after) return out([stands()], [], waits); return out([a.status === "ready" ? stands() : join(B(`Nothing is needed from you for ${the.en.replace(/^Your/, "your")} right now.`, `${the.zh}目前不需要您提供什么。`), a.next?.en && a.status !== "draft" ? B(`${stop(a.next.en)}.`, `${stop(a.next.zh)}。`) : null)], [], waits); }
  if (asked === "when") { if (!open || a.status === "ready") return out([a.status === "ready" ? join(stands(), takes) : stands()], [], waits); return out([join(stands(), takes ?? B("The agency doesn't publish how long it takes.", "机构没有公布办理时间。"))], takes ? source : [], waits); }
  // one that isn't approved has no day of its own yet: when those are renewed is the agency's rule, and the library has it
  if (asked === "renew") { if (a.status !== "approved") return null; if (renewal || a.renews?.en) return out([join(a.status === "approved" ? null : B(`${the.en} ${be}n't approved yet.`, `${the.zh}还没有批准。`), renewal ? B(`${a.status === "approved" ? the.en : "Once approved, it"} ${many(short.en) && a.status === "approved" ? "renew" : "renews"} on ${day(renewal.date).en}. I prepare the renewal ahead of time and ask for your yes.`, `${a.status === "approved" ? the.zh : "批准后"}${day(renewal.date).zh}续期。我会提前准备好，等您批准。`) : again)], source); return null; }
  if (asked === "cost") { const sum = a.fees.filter(f => !f.expedite).reduce((n, f) => n + f.amount, 0), tbd = a.fees.some(f => f.tbd), note = a.feeNote?.en ? B(`${stop(a.feeNote.en)}.`, `${stop(a.feeNote.zh)}。`) : null, parts = a.fees.filter(f => f.amount > 0 && !f.expedite); if (!a.fees.length) return null; if (!sum && tbd && !note) return null;
    const m = money(sum, a.currency), say = !sum ? tbd ? B(`${cap(agency.en)} sets the fee for ${the.en.replace(/^Your/, "your")}.`, `${the.zh}的费用由${agency.zh}确定。`) : B(`${cap(agency.en)} charges nothing for ${the.en.replace(/^Your/, "your")}.`, `${the.zh}不收费。`) : B(`${the.en} cost${many(short.en) ? "" : "s"} ${tbd ? "from " : ""}${m}, paid to ${agency.en}.`, `${the.zh}${tbd ? "最低" : ""} ${m}，付给${agency.zh}。`), which_ = parts.length > 1 ? B(`That is ${list(parts.map(f => `${money(f.amount, a.currency)} for the ${lower(stop(f.label.en))}`), " and ", ", ")}.`, `其中${parts.map(f => `${stop(f.label.zh)} ${money(f.amount, a.currency)}`).join("，")}。`) : null; return out([join(say, which_, note)], source); }
  if (a.specialist) return null; if (a.yours) return out([B(`${cap(agency.en)} sets the rule. Your staff get it themselves, and I keep track of who has it.`, `由${a.agency.zh}规定。员工自行办理，我负责记录谁已办好。`)], source);
  return out([B(`${cap(agency.en)}. I file with them and follow up, so you don't have to call.`, `${a.agency.zh}。由我提交并跟进，您不用自己打电话。`)], source);
}
