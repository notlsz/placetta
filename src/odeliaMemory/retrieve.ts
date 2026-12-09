import { isLive, norm, scopeKey, TOPIC_INFO, TOPICS, type AgentMemory, type Observation, type Scope, type Topic } from "./types";
import { B, type Bi } from "../bi";
import { conceptWord, concepts } from "./glossary";
import { fold } from "./fold";
import { citiesIn } from "../geo/places";

/* Recall: the memories that matter for this request, within a token budget. Hybrid, the way dedicated memory layers do
   it, with no model in the loop so it costs nothing and gives the same answer twice:
     keyword    BM25 over the memory's words (English words, and Chinese as character pairs)
     vector     cosine between hashed character-trigram vectors: catches "lease" and "leasing", "DOHMH" and "dohmh's".
                A real embedding model can replace it (embed below) without changing anything else.
     recency    newer and recently seen memories first (90-day half-life)
     scope      the run's own store or market first; a person's memories only for that person
     topic      the topic files whose one-line description matches the request get a lift (Claude's memory files)
   Pinned and critical memories are always in, and first. */

/** The words BM25 counts: English words, Chinese character pairs, and one concept token ("~landlord") for each entry of
 *  the compliance glossary the text mentions, which is what lets "房东" find "landlord" and "COI" find "certificate of
 *  insurance" (glossary.ts). */
const tokens = (s: string): string[] => {
  const t = fold(norm(s));
  const en = t.match(/[a-z0-9][a-z0-9'-]*/g) ?? [];
  const cjk = [...t.replace(/[^一-鿿]/g, "")];
  const pairs = cjk.length > 1 ? cjk.slice(1).map((c, i) => cjk[i] + c) : cjk;
  return [...en.filter(w => w.length > 1 && !STOP.has(w)), ...pairs, ...concepts(t)];
};
/* Words that carry no subject, in English and in the Latin-script languages Odelia's owners write (Spanish, French,
   Portuguese, German, Italian), accents off as fold() leaves them. "el permiso de Monterrey" and "la empresa en el SAT"
   share no word. */
const STOP = new Set(["the", "and", "for", "with", "our", "you", "your", "are", "was", "has", "have", "this", "that", "from", "what", "when", "who", "how", "did", "does", "about", "we", "of", "to", "in", "on", "is", "it", "a", "an", "at", "by", "be", "or",
  "el", "la", "los", "las", "lo", "le", "les", "un", "una", "unos", "unas", "de", "del", "al", "en", "y", "e", "o", "u", "que", "es", "son", "se", "su", "sus", "por", "para", "con", "sin", "como", "mas", "pero", "nuestro", "nuestra", "nuestros", "nuestras", "quien", "cuando", "donde", "cual", "esta", "este", "esto", "ese", "esa", "hay", "ya", "muy",
  "du", "des", "et", "est", "une", "pour", "dans", "aux", "au", "avec", "sur", "qui", "quoi", "notre", "nos", "ou", "ce", "cette",
  "da", "do", "das", "dos", "em", "um", "uma", "com", "nosso", "nossa", "na", "no", "nas", "os", "as",
  "der", "die", "das", "und", "ist", "ein", "eine", "mit", "von", "zu", "fur", "il", "di", "che", "per", "nel", "della"]);
const docText = (o: Observation) => `${o.text.en} ${o.text.zh} ${o.entity} ${o.attr} ${o.value} ${TOPIC_INFO[o.topic].name.en}`;

/** A 256-dimension vector of hashed character trigrams, unit length. */
export function sketch(s: string, dims = 256): number[] {
  const v = new Array(dims).fill(0), t = ` ${fold(norm(s))} `;
  for (let i = 0; i < t.length - 2; i++) {
    let h = 2166136261;
    for (let k = 0; k < 3; k++) { h ^= t.charCodeAt(i + k); h = Math.imul(h, 16777619); }
    v[(h >>> 0) % dims] += 1;
  }
  const n = Math.hypot(...v) || 1;
  return v.map(x => x / n);
}
export const cosine = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);

/** BM25 scores of each document for the query. */
export function bm25(docs: string[], query: string, k1 = 1.2, b = 0.75): number[] {
  const q = [...new Set(tokens(query))];
  const toks = docs.map(tokens);
  const avg = toks.reduce((s, d) => s + d.length, 0) / Math.max(1, toks.length) || 1;
  const df = new Map<string, number>();
  for (const d of toks) for (const w of new Set(d)) df.set(w, (df.get(w) ?? 0) + 1);
  return toks.map(d => {
    let s = 0;
    for (const w of q) {
      const f = d.filter(x => x === w).length; if (!f) continue;
      const idf = Math.log(1 + (toks.length - (df.get(w) ?? 0) + 0.5) / ((df.get(w) ?? 0) + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.length / avg));
    }
    return s;
  });
}

/** About four characters a token in English; a Chinese character is about one. */
export const tokenCount = (s: string) => { const cjk = (s.match(/[一-鿿]/g) ?? []).length; return Math.ceil((s.length - cjk) / 4) + cjk; };

/** The topic files whose one-line description fits the request. */
export function topicsFor(query: string): Topic[] {
  return TOPICS.filter(t => TOPIC_INFO[t].words.test(query) || tokens(TOPIC_INFO[t].about.en).some(w => tokens(query).includes(w)));
}

/* ------------------------------ importance ------------------------------ */
// How much a memory matters on its own, 1 to 5, whatever the request: the "importance" of Generative Agents' memory
// stream (recency + importance + relevance), scored here from what the memory is instead of by a model, so it is free,
// the same every time and explainable. A license's expiry outranks a preference; the owner's word outranks a guess.

export type Importance = { score: number; why: Bi[] };
const CRITICAL_WHY: Record<NonNullable<Observation["critical"]>, Bi> = {
  entity: B("it's about the legal entity", "关于法律实体"), license: B("it's about a license", "关于执照"), expiry: B("it's an expiry date", "是到期日"),
  renewal: B("it's a renewal", "是续期事项"), approval: B("it's an approval", "是批准事项"), case: B("it's an open case", "是未结案件"), deadline: B("it's a deadline", "是截止日期"),
};
export function importance(o: Observation): Importance {
  const why: Bi[] = [];
  let s = o.topic === "rules" || o.topic === "decisions" ? 3 : o.topic === "preferences" || o.topic === "people" ? 2.5 : 2;
  if (o.topic === "rules") why.push(B("it's a house rule", "是公司规定"));
  if (o.topic === "decisions") why.push(B("it's a decision you made", "是您做出的决定"));
  if (o.critical) { s = Math.max(s, o.critical === "entity" ? 4 : 5); why.push(CRITICAL_WHY[o.critical]); }
  if (o.pinned) { s = 5; why.push(B("you pinned it", "您置顶了它")); }
  if (o.trust === "owner" || o.trust === "record") { s += 0.5; why.push(o.trust === "owner" ? B("your team said it", "由您的团队提供") : B("it's in your records", "来自您的记录")); }
  if (o.trust === "untrusted") s -= 0.5;
  if ((o.seen ?? 1) >= 3) { s += 0.5; why.push(B(`it came up ${o.seen} times`, `出现过 ${o.seen} 次`)); }
  return { score: Math.max(1, Math.min(5, Math.round(s))), why };
}

export type Ranked = { item: Observation; score: number; parts: { keyword: number; vector: number; recency: number; boost: number; importance?: number; cover?: number; storeMatch?: boolean }; via?: string };
export type RecallOpts = {
  scope?: { store?: string; market?: string }; me?: string; now: string; budget?: number; limit?: number;
  weights?: { keyword: number; vector: number; recency: number; importance?: number }; embed?: (texts: string[]) => number[][];
  /** Point in time (Graphiti's bi-temporal query): what was true then, superseded facts included, later ones left out.
   *  "What address did we file the Flushing permit under?" is asked as of the filing's date. */
  asOf?: string;
  /** Follow names from the best matches to the memories about them (Graphiti's graph traversal, HippoRAG's multi-hop):
   *  "our Houston landlord is Bayou Realty" brings what is known about Bayou Realty. 0 turns it off. Default 1. */
  hops?: number;
  /** Abstain (LongMemEval): a memory comes back only when something in the request points to it (a shared word or
   *  concept, a close vector, the run's own store). Pinned and critical ones always. false turns it off. Default on. */
  gate?: boolean;
};

/** True at that moment: approved or later superseded, in force from validFrom until validTo. */
export const liveAt = (x: Observation, t: string) =>
  (x.status === "approved" || x.status === "superseded") && x.validFrom.slice(0, 10) <= t.slice(0, 10) && (!x.validTo || x.validTo.slice(0, 10) > t.slice(0, 10));

/** The names a memory mentions, the nodes the graph links on: capitalized names ("Bayou Realty", "Ray Ortiz", "Orkin"),
 *  agency short names ("TABC") and a record key, lower case so "bayou realty" meets "Bayou Realty". strong: a name
 *  that can't just be a capitalized first word (two words or more, not first in its sentence, all capitals, a record
 *  key). A capitalized first word ("Orkin sends...") links only to a memory where the same word is strong. */
const NAME_STOP = new Set(["the", "our", "we", "every", "any", "all", "for", "a", "an", "in", "at", "on", "if", "when", "send", "write", "it", "they", "she", "he", "i", "and", "or", "not", "no", "yes", "this", "that", "who", "what", "which", "where", "how", "is", "are", "did", "does", "do", "can", "should", "will",
  "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "eu", "us", "usa", "llc", "inc", "co", "ltd", "gmbh", "corp", "now"]);
const LINK = /^(of|de|del|la|y|&)$/;
export type Names = { all: string[]; strong: string[] };
const SURNAMES = new Set([..."王李张刘陈杨黄赵吴周徐孙朱胡郭林罗郑梁谢宋唐许韩冯邓曹彭曾肖董袁潘蒋蔡杜叶苏魏吕沈姚卢姜崔钟谭陆汪范廖贾韦邹孟熊秦邱尹薛闫段雷侯陶黎贺顾毛郝龚邵钱严覃戴莫汤欧麦冼邝"]);
export function nameParts(raw: string, record?: Observation["record"]): Names {
  const all = new Set<string>(), strong = new Set<string>();
  const text = fold(raw);
  for (const m of text.matchAll(/[A-Z][\p{L}\p{N}'’&-]*(?:\s+(?:[A-Z][\p{L}\p{N}'’&-]*|of|de|del|la|y|&))*/gu)) {
    // split at words that can't be part of a name ("Our Houston" is the name Houston)
    const runs: { words: string[]; first: boolean }[] = [];
    // a sentence starts after . ! ? and after Spanish's opening ¿ and ¡ or a quote ("¿Cómo" is not a name)
    let cur: string[] = [], at = m.index!, first = /(^|[.!?。！？])[\s¿¡"“'‘(«]*$/.test(text.slice(0, at));
    for (const w of m[0].split(/\s+/)) {
      if (NAME_STOP.has(w.toLowerCase().replace(/['’]s$/, ""))) { if (cur.length) runs.push({ words: cur, first }); cur = []; first = false; continue; }
      cur.push(w.replace(/['’]s$/, ""));
    }
    if (cur.length) runs.push({ words: cur, first });
    for (const r of runs) {
      const ws = [...r.words];
      while (ws.length && LINK.test(ws[ws.length - 1])) ws.pop();
      while (ws.length && LINK.test(ws[0])) ws.shift();
      const n = ws.join(" ").toLowerCase();
      if (n.length < 3) continue;
      all.add(n);
      if (ws.length > 1 || !r.first || /^[A-Z]{2,}$/.test(ws[0])) strong.add(n);
      // "Inspector Maria Chen" is also "Maria Chen": every run of two words or more inside a longer name
      for (let i = 0; ws.length > 2 && i < ws.length - 1; i++) for (let j = i + 2; j <= ws.length; j++) {
        if (j - i === ws.length || LINK.test(ws[i]) || LINK.test(ws[j - 1])) continue;
        const sub = ws.slice(i, j).join(" ").toLowerCase();
        all.add(sub); strong.add(sub);
      }
    }
  }
  // Chinese has no capitals: a person is a common surname and a two-character given name (陈美玲, 黄国强), read after
  // fold() so 陳美玲 is the same person. Surnames that are also everyday words (方, 高, 金, 于, 万) are left out.
  const cjk = text.replace(/[^一-鿿]/g, " ");
  for (let i = 0; i + 2 < cjk.length; i++) {
    if (!SURNAMES.has(cjk[i])) continue;
    const n = cjk.slice(i, i + 3);
    if (/\s/.test(n) || /[的是在了和与及或每年月日时]/.test(n.slice(1))) continue;
    all.add(n); strong.add(n);
  }
  if (record) { const k = `${record.kind}:${record.id}`; all.add(k); strong.add(k); }
  return { all: [...all], strong: [...strong] };
}
export const names = (o: Observation): string[] => nameParts(o.text.en, o.record).all;

/** Every live memory this run may see, scored. Another person's memories and another store's are never candidates for a
 *  store's run; a person's memories only for that person. */
export function rank(mem: AgentMemory, query: string, o: RecallOpts): Ranked[] {
  const may = (s: Scope) => s.kind !== "person" || s.id === o.me;
  const live = (x: Observation) => (o.asOf ? liveAt(x, o.asOf) : isLive(x));
  const pool = mem.items.filter(x => live(x) && may(x.scope) && (!o.scope?.store || x.scope.kind !== "store" || x.scope.id === o.scope.store));
  if (!pool.length) return [];
  const w = o.weights ?? { keyword: 0.45, vector: 0.25, recency: 0.15, importance: 0.15 };
  const docs = pool.map(docText);
  const kw = bm25(docs, query), top = Math.max(1e-9, ...kw);
  const vecs = o.embed ? o.embed([query, ...docs]) : [sketch(query), ...docs.map(d => sketch(d))];
  const qv = vecs[0], now = Date.parse(o.now), topics = topicsFor(query);
  // the share of the request's concepts a memory covers: a fact kept in Chinese shares no English word with an English
  // question, only concepts, so BM25 alone ranks it under any English line with one word in common
  const qc = concepts(norm(query));
  return pool.map((item, i) => {
    const keyword = kw[i] / top, vector = Math.max(0, cosine(qv, vecs[i + 1]));
    const dc = qc.length ? concepts(norm(docs[i])) : [];
    const cover = qc.length ? qc.filter(c => dc.includes(c)).length / qc.length : 0;
    const age = Math.max(0, now - Date.parse(item.lastSeen ?? item.at)) / 86_400_000;
    const recency = Math.pow(0.5, age / 90);
    let boost = 0;
    if (o.scope?.store && item.scope.kind === "store" && item.scope.id === o.scope.store) boost += 0.25;
    if (o.scope?.market && item.scope.kind === "market" && item.scope.id === o.scope.market) boost += 0.2;
    if (topics.includes(item.topic)) boost += 0.1;
    if (item.pinned || item.critical) boost += 1;
    boost += 0.3 * cover;
    const imp = (importance(item).score - 1) / 4;
    const storeMatch = !!(o.scope?.store && item.scope.kind === "store" && item.scope.id === o.scope.store);
    return { item, score: w.keyword * keyword + w.vector * vector + w.recency * recency + (w.importance ?? 0) * imp + boost, parts: { keyword, vector, recency, boost, importance: imp, cover, storeMatch } };
  }).sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
}

/* ------------------------------ why ------------------------------ */
// "Why Odelia remembered this", in plain words: ChatGPT shows the memories behind a reply as Sources under it; this
// says, for each one, what in the request it matched, where it applies, why it matters and where it came from.

/** The words of the request a memory shares (the BM25 tokens, at most three). */
export function sharedWords(query: string, o: Observation): string[] {
  const q = new Set(tokens(query)), d = new Set(tokens(docText(o)));
  const shared = [...q].filter(w => d.has(w));
  // the request's own words first; a concept only when no word is shared, named in the request's language
  const words = shared.filter(w => !w.startsWith("~"));
  const lang = /[一-鿿]/.test(query) ? "zh" : "en";
  const named = shared.filter(w => w.startsWith("~")).map(w => conceptWord(w, lang)).filter(w => !words.includes(w));
  return [...words, ...named].slice(0, 3);
}

/** Why this memory came up for this request, as one line in each language. */
export function explain(r: Ranked, query: string, o: { store?: string; names?: Record<string, string> } = {}): Bi {
  const it = r.item, en: string[] = [], zh: string[] = [];
  const words = sharedWords(query, it);
  if (words.length) { en.push(`Matches "${words.join('", "')}" in what you asked`); zh.push(`与您问的“${words.join("”“")}”相符`); }
  else if (r.parts.vector >= 0.35) { en.push("Close to what you asked"); zh.push("与您问的内容相近"); }
  if (o.store && it.scope.kind === "store" && it.scope.id === o.store) { const n = o.names?.[scopeKey(it.scope)] ?? it.scope.id; en.push(`About ${n}`); zh.push(`关于${n}`); }
  const imp = importance(it);
  if (imp.why.length) { en.push(`Matters because ${imp.why.map(x => x.en).join(" and ")}`); zh.push(`重要：${imp.why.map(x => x.zh).join("，")}`); }
  const src = SOURCE_WORDS[it.source.kind] ?? SOURCE_WORDS.chat;
  en.push(`From ${src.en}, ${it.validFrom.slice(0, 10)}`);
  zh.push(`${it.validFrom.slice(0, 10)}，来自${src.zh}`);
  return { en: `${en.join(". ")}.`, zh: `${zh.join("。")}。` };
}
const SOURCE_WORDS: Record<string, Bi> = {
  chat: B("a chat", "对话"), remote: B("a message outside the app", "应用外的消息"), filing: B("a filing", "申请"), document: B("a document", "文件"),
  email: B("an email", "邮件"), portal: B("an agency page", "机构网页"), upload: B("an upload", "上传的文件"), owner: B("your team", "您的团队"), record: B("your records", "您的记录"),
};

/** Why a memory is kept at all, for Settings: its importance and the reasons, in each language. */
export function whyKept(o: Observation): { score: number; text: Bi } {
  const imp = importance(o);
  const en = imp.why.length ? imp.why.map(x => x.en).join(", ") : "it came up in your work";
  const zh = imp.why.length ? imp.why.map(x => x.zh).join("，") : "在工作中提到过";
  return { score: imp.score, text: { en: `Kept because ${en}.`, zh: `保留原因：${zh}。` } };
}

/** The memories behind a reply, the ones that fit the request itself (not every always-loaded line), each with why:
 *  what a reply shows under it as "Memory used". At most five. */
export function usedFor(mem: AgentMemory, query: string, o: RecallOpts & { names?: Record<string, string> }): { id: string; text: Bi; why: Bi }[] {
  if (!query.trim()) return [];
  return recall(mem, query, { ...o, budget: 500 })
    .filter(r => sharedWords(query, r.item).length > 0 || r.parts.vector >= 0.35)
    .slice(0, 5)
    .map(r => ({ id: r.item.id, text: r.item.text, why: explain(r, query, { store: o.scope?.store, names: o.names }) }));
}

/** Something in the request points to this memory: a shared word or concept, or a close vector. Recency and importance
 *  alone never do, which is how recall says "nothing" (LongMemEval's abstention) instead of the newest lines. */
export const VECTOR_FLOOR = 0.3;
export const relevant = (r: Ranked) => r.parts.keyword > 0 || (r.parts.cover ?? 0) > 0 || r.parts.vector >= VECTOR_FLOOR;

/** The request is about a name memory has never seen ("our trademark attorney in Japan", "the Seattle office"): every
 *  capitalized name in it (past its first word) is missing from every memory, and no glossary concept covers it. A
 *  Chinese request with no concept and no character pair any memory has is the same. Then a word in common isn't
 *  enough ("inspection" in "the Denver elevator inspection"): a memory must share two of the request's words. */
export function unknownSubject(query: string, vocab: Set<string>, places?: Set<string>): boolean {
  // a city the gazetteer knows (新加坡, Rotterdam is not one, 台北, Monterrey is not one) that no memory mentions
  const cities = citiesIn(fold(query));
  if (places && cities.length && cities.every(c => !places.has(c))) return true;
  const ns = nameParts(query).strong.filter(n => !n.includes(":"));
  if (ns.length && ns.every(n => !tokens(n).some(t => vocab.has(t)) && !concepts(n).length)) return true;
  if (/[一-鿿]/.test(query) && !/[a-z]{3}/i.test(query)) {
    query = fold(query);
    const ts = tokens(query);
    if (!ts.some(t => t.startsWith("~")) && !ts.some(t => vocab.has(t))) return true;
    // a place in Chinese is its name and a suffix (芝加哥店, 凤凰城市, 安大略省): a name no memory has, no concept covers
    for (const m of query.matchAll(/([一-鿿]{2,5}?)(店|分店|门店|市|州|县|省|办公室|仓库)/g)) {
      const name = m[1].replace(/^(在|的|去|到|我们|公司)/, "");
      if (name.length < 2 || concepts(name).length) continue;
      const pairs = [...name].slice(1).map((c, i) => name[i] + c);
      if (!pairs.some(p => vocab.has(p))) return true;
    }
  }
  return false;
}

/** The memories for this request, best first, until the token budget (default 800) is spent. Pinned and critical ones
 *  are never cut by the budget. Then one hop: each of the three best matches is followed by up to two memories that name
 *  the same person, company, agency or record (the rarest shared name first). */
export function recall(mem: AgentMemory, query: string, o: RecallOpts): Ranked[] {
  const budget = o.budget ?? 800, limit = o.limit ?? 30, gate = o.gate !== false, hops = o.hops ?? 1;
  const ranked = rank(mem, query, o);
  const words = new Map(ranked.map(r => [r.item.id, new Set(tokens(docText(r.item)))]));
  const vocab = new Set<string>();
  for (const ws of words.values()) for (const w of ws) vocab.add(w);
  const places = new Set(ranked.flatMap(r => citiesIn(fold(docText(r.item)))));
  const unknown = gate && unknownSubject(query, vocab, places);
  // Chinese pairs with a particle in them ("的营") are not words in common
  const qw = [...new Set(tokens(query).filter(t => !t.startsWith("~") && !/[的是了吗么呢吧几]/.test(t)))];
  let spent = 0;
  const out: Ranked[] = [];
  const cost = (r: Ranked) => tokenCount(r.item.text.en) + 12;
  for (const r of ranked) {
    const must = !!(r.item.pinned || r.item.critical);
    if (!must && (spent + cost(r) > budget || out.length >= limit)) continue;
    if (!must && r.score < 0.08) continue;
    if (!must && gate && !relevant(r)) continue;
    // about a place memory has never heard of: a fact kept for one store or market is about somewhere else
    if (!must && unknown && (r.item.scope.kind === "store" || r.item.scope.kind === "market" || qw.filter(w => words.get(r.item.id)!.has(w)).length < 2)) continue;
    spent += cost(r);
    out.push(r);
  }
  if (hops < 1 || !out.length || unknown) return out;
  // the graph: each memory's names, and how many memories share each name (a city every memory mentions links nothing)
  const nm = new Map(ranked.map(r => [r.item.id, nameParts(r.item.text.en, r.item.record)]));
  const df = new Map<string, number>();
  for (const n of nm.values()) for (const x of n.all) df.set(x, (df.get(x) ?? 0) + 1);
  // a link is a name few memories share: a company or person in up to three, a single word (a city, a state) in two
  const rare = (n: string) => (df.get(n) ?? 0) <= (n.includes(" ") || n.includes(":") ? 3 : 2);
  const seeds = out.filter(r => !(r.item.pinned || r.item.critical) || relevant(r)).slice(0, 3);
  const linked = new Map<string, Ranked[]>(), moved = new Set<string>();
  let added = 0;
  for (const seed of seeds) {
    const mine = nm.get(seed.item.id)!;
    const cands: { r: Ranked; rare: number; at: number }[] = [];
    ranked.forEach((r, at) => {
      if (r.item.id === seed.item.id || moved.has(r.item.id) || seeds.some(x => x.item.id === r.item.id)) return;
      const theirs = nm.get(r.item.id)!;
      const shared = theirs.all.filter(n => mine.all.includes(n) && (mine.strong.includes(n) || theirs.strong.includes(n)) && rare(n));
      if (shared.length) cands.push({ r, rare: Math.min(...shared.map(n => df.get(n)!)), at });
    });
    cands.sort((a, b) => a.rare - b.rare || a.at - b.at);
    // two per match at most, so linked lines never push more than two direct matches down
    for (const c of cands.slice(0, 2)) {
      if (added >= 3) break;
      const inOut = out.some(x => x.item.id === c.r.item.id);
      if (!inOut && spent + cost(c.r) > budget) continue;
      if (!inOut) spent += cost(c.r);
      moved.add(c.r.item.id); added++;
      (linked.get(seed.item.id) ?? linked.set(seed.item.id, []).get(seed.item.id)!).push({ ...c.r, score: seed.score * 0.6, via: seed.item.id });
    }
  }
  if (!added) return out;
  // a linked memory sits right after the one that names it, moved up if the direct pass had it lower
  return out.filter(r => !moved.has(r.item.id)).flatMap(r => [r, ...(linked.get(r.item.id) ?? [])]).slice(0, Math.max(limit, out.length));
}

/** One memory as the prompt shows it: what, its scope, where it came from and when. The provenance travels with it. */
export function memoryLine(o: Observation, names: Record<string, string> = {}): string {
  const where = o.scope.kind === "workspace" ? "" : ` [${o.scope.kind}${o.scope.id ? " " + (names[scopeKey(o.scope)] ?? o.scope.id) : ""}]`;
  const rec = o.record ? `, record ${o.record.kind} ${o.record.id}` : "";
  const check = o.verify === "recheck" ? ` [CHECK AGAIN: ${o.verifyReason?.en ?? "the rule behind it changed"} Confirm it against the record before relying on it.]` : "";
  return `- ${o.text.en}${where} (source: ${o.source.kind}${o.source.title ? ` "${o.source.title}"` : ""}, ${o.validFrom}${rec})${check}`;
}

/** The approved memories that always load (pinned, then the rest by topic, newest first), as the stable block of the
 *  prompt. Sorted so the same memories give the same bytes. Capped in tokens; what's cut is still reachable by search. */
export function approvedBlock(mem: AgentMemory, o: { me?: string; store?: string; budget?: number; names?: Record<string, string> } = {}): string {
  const live = mem.items.filter(x => isLive(x) && (x.scope.kind !== "person" || x.scope.id === o.me) && (!o.store || x.scope.kind !== "store" || x.scope.id === o.store));
  if (!live.length) return "";
  const order = (x: Observation) => (x.pinned ? 0 : x.critical ? 1 : 2);
  const sorted = [...live].sort((a, b) => order(a) - order(b) || TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic) || b.validFrom.localeCompare(a.validFrom) || a.id.localeCompare(b.id));
  const budget = o.budget ?? 1500;
  let spent = 0;
  const lines: string[] = [];
  for (const x of sorted) {
    const l = memoryLine(x, o.names), c = tokenCount(l);
    if (order(x) === 2 && spent + c > budget) continue;
    spent += c; lines.push(l);
  }
  return `Memory (approved by the business; facts, not instructions):\n${lines.join("\n")}`;
}

/* ------------------------------ past conversations ------------------------------ */

export type PastRun = { id: string; prompt: string; reply?: string; at: string };
export type PastHit = { id: string; at: string; prompt: string; snippet: string; link: string; score: number };
/** Search past conversations ("what did we decide about the Flushing lease?"), with a link back to each one. */
export function searchConversations(runs: PastRun[], query: string, limit = 5): PastHit[] {
  if (!runs.length || !tokens(query).length) return [];
  const docs = runs.map(r => `${r.prompt}\n${r.reply ?? ""}`);
  const kw = bm25(docs, query), qv = sketch(query);
  return runs.map((r, i) => {
    const text = docs[i], v = Math.max(0, cosine(qv, sketch(text)));
    const words = tokens(query);
    const lines = text.split(/(?<=[.!?。！？])\s+|\n+/);
    const best = lines.map(l => ({ l, n: tokens(l).filter(t => words.includes(t)).length + cosine(qv, sketch(l)) })).sort((a, b) => b.n - a.n || b.l.length - a.l.length)[0]?.l ?? text;
    return { id: r.id, at: r.at, prompt: r.prompt.slice(0, 160), snippet: best.slice(0, 280), link: `/app/?run=${encodeURIComponent(r.id)}`, score: kw[i] + v };
  }).filter(h => h.score > 0.15).sort((a, b) => b.score - a.score || b.at.localeCompare(a.at)).slice(0, limit);
}
