/* The opening script (2026-12-12). Placetta's main job, "we're opening a milk tea shop at 136-20 Roosevelt Ave, Flushing,
   NY 11354: add the store, map every permit, prepare each one, add the dates", took a model five rounds: about 15 to 37
   seconds and 4 to 10 cents on the eval's fifteen openings, and 13.8 seconds to a task's first words in production.
   Every one of those rounds was the same calls in the same order, decided by nothing the model knew that the request
   and the library didn't say. So when a request is exactly that job, the calls are written here, in code, and the run
   loop (src/serverRun.ts) runs them through the same tools, the same policy gate and the same guards as a model's:
   no model call, a few milliseconds, the same workspace at the end.

   It fails closed, twice. The request must read as the job and nothing else (openingAsk: one US street address with its
   city and state, a business, an optional opening date, and only the instructions the script carries out; a question,
   a condition or a word it doesn't know is the model's). And the script hands the run to the model, mid-run, with
   everything done so far in the conversation, the moment a tool answers anything but what it expects: an error, a place
   or business the library doesn't cover, a form no current quote from its agency's page claims (the model says "not
   sure" and reads the page; a script can't).

   Pure: the script is data (it is saved with the run and survives a pause), and each turn is a function of the calls
   made so far. Server only (vite.config.ts SERVER_ONLY): it is one of Odelia's playbooks. */

export type OpeningScript = {
  k: "opening"; lang: "en" | "zh";
  /** What the business is, in the person's words (the forms library reads English and Chinese). */
  biz: string;
  street: string; city: string; state: string; zip?: string;
  /** The city as the person wrote it in Chinese, for the reply. */
  cityZh?: string;
  /** The planned opening, YYYY-MM-DD, when they gave one. */
  opening?: string;
  /** Whether they asked for the dates too. */
  dates: boolean;
  /** Where in the conversation the script began: only calls after it are the script's own. */
  from: number;
};

export type ScriptBlock = { type: "text"; text: string } | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> };
export type ScriptTurn = { content: ScriptBlock[]; stop_reason: "tool_use" | "end_turn" };
/** A call the script made and what came back (parsed), or its error. */
export type ScriptCall = { name: string; input: Record<string, unknown>; out: Record<string, unknown>; error: boolean };

const STATES = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" "));
const isDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
/** A date as people write it in this job: 2027-04-01, April 1, 2027, 1 April 2027, 2027 年 4 月 1 日. Anything else is no date. */
function readDate(s: string): string | null {
  const t = s.trim().replace(/(\d)(st|nd|rd|th)\b/gi, "$1");
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t) ?? /^(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]$/.exec(t);
  let y = 0, mo = 0, d = 0;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = /^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(t))) { mo = MONTHS.findIndex(x => x === m![1].toLowerCase() || (m![1].length >= 3 && x.startsWith(m![1].toLowerCase()) && m![1].length <= 4)) + 1; d = +m[2]; y = +m[3]; }
  else if ((m = /^(\d{1,2})\s+([A-Za-z]+)\.?,?\s+(\d{4})$/.exec(t))) { mo = MONTHS.findIndex(x => x === m![2].toLowerCase() || (m![2].length >= 3 && x.startsWith(m![2].toLowerCase()) && m![2].length <= 4)) + 1; d = +m[1]; y = +m[3]; }
  if (!mo) return null;
  const iso = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return isDate(iso) ? iso : null;
}

const ADDRESS = String.raw`(\d[\w./#' -]{2,70}?),\s*([A-Za-z][A-Za-z .'-]{1,38}?),\s*([A-Z]{2})(?:\s+(\d{5})(?:-\d{4})?)?`;
const DATE_EN = String.raw`(\d{4}-\d{2}-\d{2}|[A-Za-z]{3,9}\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4}|\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]{3,9}\.?,?\s+\d{4})`;
// "We're opening a milk tea shop at <address>[, planned opening <date>]." The business is words, never a number or a mark.
const OPEN_EN = new RegExp(String.raw`^(?:hi[,.!]?\s+|hello[,.!]?\s+)?(?:(?:we|i)(?:'|’)?(?:re|m)|(?:we|i)\s+(?:are|am)|(?:we|i)(?:(?:'|’)ll|\s+will)\s+be|(?:we|i)\s+(?:plan|want|would like|are going|am going)\s+to)?\s*open(?:ing)?\s+(?:a\s+new|an?|our|my|another)\s+([A-Za-z][A-Za-z' -]{2,48}?)\s+at\s+${ADDRESS}(?:(?:,|\s+and|\s+with|\.)?\s*(?:(?:a\s+|the\s+|our\s+)?(?:planned|target(?:ed)?|expected)\s+opening(?:\s+date)?(?:\s+(?:of|on|is))?|opening(?:\s+(?:on|date))?|to\s+open\s+(?:on|by)|and\s+(?:we\s+)?(?:plan|want|hope)\s+to\s+open\s+(?:on|by))\s*:?\s*${DATE_EN})?\s*[.!]?\s*`, "i");
// What the script carries out, and nothing more. Each instruction is one of these clauses; a sentence with anything else in it is the model's.
const DO_EN: [RegExp, "add" | "map" | "prepare" | "dates" | "noise"][] = [
  [/^(?:please\s+)?add\s+(?:the|this|that|our|my|it\s+as\s+a)\s+(?:new\s+)?(?:store|shop|location|restaurant|cafe|café|place)$/i, "add"],
  [/^(?:please\s+)?add\s+it$/i, "add"],
  [/^(?:please\s+)?(?:map|find|list|work\s+out|figure\s+out)\s+(?:out\s+)?(?:every|all(?:\s+of)?(?:\s+the)?|each|the|its)\s+(?:licen[sc]es?(?:\s+and\s+permits?)?|permits?(?:\s+and\s+licen[sc]es?)?)(?:\s+(?:it|we|the\s+store)\s+needs?|\s+(?:that\s+are\s+)?(?:required|needed))?$/i, "map"],
  [/^(?:please\s+)?prepare\s+(?:each(?:\s+one|\s+of\s+them)?|every\s+one|them(?:\s+all)?|all\s+of\s+them|each\s+application|the\s+applications)$/i, "prepare"],
  [/^(?:please\s+)?(?:add|set)\s+(?:the\s+|all\s+the\s+|its\s+|our\s+)?(?:key\s+|important\s+|main\s+)?(?:deadlines|dates)$/i, "dates"],
  // what is complete goes up for approval either way: asking for it changes nothing the script does
  [/^(?:please\s+)?put\s+(?:whatever(?:'|’)?s|whatever\s+is|what(?:'|’)?s|what\s+is|anything(?:\s+that(?:'|’)?s|\s+that\s+is)?|everything(?:\s+that(?:'|’)?s|\s+that\s+is)?)\s+(?:complete|ready)\s+up\s+for\s+(?:my\s+|our\s+)?approval$/i, "noise"],
  [/^(?:please\s+)?set\s+(?:it|us|this|the\s+store|everything)\s+up$/i, "noise"],
  [/^(?:thanks|thank\s+you|please)$/i, "noise"],
];
const OPEN_ZH = new RegExp(String.raw`^(?:你好[，,。!！]?\s*|您好[，,。!！]?\s*)?(?:我们|我)?(?:要|想|准备|计划|打算|将)?在([一-鿿]{2,8})开(?:一家|一间|一个|家|间|个)?([一-鿿]{2,12})[，,]\s*地址(?:是|为|在)?[：:]?\s*${ADDRESS}(?:[，,]\s*(?:计划|预计|打算|定于)?(?:在|于)?\s*(\d{4}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*[日号])\s*开业)?\s*[。.]?\s*`);
const DO_ZH: [RegExp, "add" | "map" | "prepare" | "dates" | "noise"][] = [
  [/^请?(?:添加|加上|新增)(?:这家|该|这个)?门店$/, "add"],
  [/^请?(?:梳理|列出|查清|整理)(?:所需(?:要)?的?|需要的)?(?:全部|所有)?的?(?:执照和许可|许可和执照|许可证?|执照|证照)$/, "map"],
  [/^请?逐项准备(?:申请|各项申请)?$/, "prepare"],
  [/^请?(?:并且?|同时)?(?:添加|设定|设置)(?:关键|重要|主要)?的?(?:截止日期|日期|期限)$/, "dates"],
  [/^请?(?:并且?把?)?(?:完整的|填好的|准备好的)(?:申请)?提交(?:给我)?审批$/, "noise"],
  [/^(?:谢谢|请)$/, "noise"],
];

/** The request as the opening job, or null when it is anything else. today: an opening date already past is the model's to ask about. */
export function openingAsk(text: string, today: string, from = 0): OpeningScript | null {
  const q = (text ?? "").replace(/\s+/g, " ").trim();
  if (!q || q.length > 420 || /[?？\n]/.test(text ?? "")) return null;
  const zh = /[一-鿿]/.test(q.replace(new RegExp(ADDRESS), ""));
  const m = (zh ? OPEN_ZH : OPEN_EN).exec(q);
  if (!m) return null;
  const [biz, street, city, state, zip, dateRaw] = zh ? [m[2], m[3], m[4], m[5], m[6], m[7]] : [m[1], m[2], m[3], m[4], m[5], m[6]];
  if (!STATES.has(state)) return null;
  // one address, the one read: a second street number later in the line is a second place, or something else
  const rest = q.slice(m[0].length);
  if (new RegExp(ADDRESS).test(rest)) return null;
  // the business is one kind of business in a few words: a second thing ("and a bar", "with a patio") changes what it
  // needs, and which of those matter is the model's to ask or to read
  if (!zh && (/\b(and|or|with|plus|for|near|in|at|but|not|no)\b|&/i.test(biz) || biz.trim().split(/\s+/).length > 6)) return null;
  let opening: string | undefined;
  if (dateRaw) { opening = readDate(dateRaw) ?? undefined; if (!opening || opening < today) return null; }
  // the instructions: every clause is one the script carries out, and adding the store and preparing are both asked for
  const did = new Set<string>(), table = zh ? DO_ZH : DO_EN;
  const one = (c: string): boolean => {
    const hit = table.find(([re]) => re.test(c));
    if (hit) { did.add(hit[1]); return true; }
    // "prepare each one and add the key deadlines": two instructions joined by "and", each one the script's
    if (!zh) for (const m of c.matchAll(/\s+and\s+(?:then\s+)?/gi)) { const l = c.slice(0, m.index).trim(), r = c.slice(m.index! + m[0].length).trim(); if (l && r && table.some(([re]) => re.test(l)) && one(r)) { did.add(table.find(([re]) => re.test(l))![1]); return true; } }
    return false;
  };
  const clauses = rest.split(zh ? /[，,。.；;！!]/ : /[,.;!]/).map(c => c.trim().replace(/^(?:and|then|also)\s+/i, "")).filter(Boolean);
  if (!clauses.length || !clauses.every(one)) return null;
  if (!did.has("add") || !did.has("prepare")) return null;
  return { k: "opening", lang: zh ? "zh" : "en", biz: biz.trim().replace(/\s+/g, " "), street: street.trim(), city: city.trim(), state, ...(zip ? { zip } : {}), ...(zh && m[1] ? { cityZh: m[1] } : {}), ...(opening ? { opening } : {}), dates: did.has("dates"), from };
}

/** The calls made since the script began, from the conversation: each tool_use with its tool_result. */
export function scriptCalls(messages: { role: string; content: unknown }[], from: number): ScriptCall[] {
  const uses = new Map<string, { name: string; input: Record<string, unknown> }>(), out: ScriptCall[] = [];
  for (const msg of messages.slice(from)) {
    if (!Array.isArray(msg.content)) continue;
    for (const b of msg.content as Record<string, unknown>[]) {
      if (b.type === "tool_use") uses.set(String(b.id), { name: String(b.name), input: (b.input ?? {}) as Record<string, unknown> });
      else if (b.type === "tool_result") {
        const u = uses.get(String(b.tool_use_id)); if (!u) continue;
        let parsed: Record<string, unknown> = {};
        try { const c = typeof b.content === "string" ? b.content : Array.isArray(b.content) ? (b.content as { text?: string }[]).map(x => x.text ?? "").join("") : ""; const j = JSON.parse(c); if (j && typeof j === "object") parsed = j as Record<string, unknown>; } catch { /* a result that isn't the tool's own JSON: the script stops on it below */ }
        out.push({ ...u, out: parsed, error: b.is_error === true || !Object.keys(parsed).length });
      }
    }
  }
  return out;
}

type Form = { official_form_id?: string; title?: string; claim?: boolean; in_workspace?: unknown; owner_said_not_needed?: unknown };
type Prepared = { application_id?: string; empty_fields?: unknown[]; missing_documents?: unknown[] };
const MAX_FORMS = 14;

/** The script's next turn, or null: the model takes the run from here, with everything so far in the conversation. */
export function openingTurn(s: OpeningScript, calls: ScriptCall[]): ScriptTurn | null {
  if (calls.some(c => c.error)) return null;
  let n = calls.length;
  const call = (name: string, input: Record<string, unknown>): ScriptBlock => ({ type: "tool_use", id: `toolu_script_${s.from}_${n++}`, name, input });
  const of = (name: string) => calls.filter(c => c.name === name);
  const zh = s.lang === "zh", address = `${s.street}, ${s.city}, ${s.state}${s.zip ? ` ${s.zip}` : ""}`;
  // 1. the store, and what the library says this business needs here
  if (!of("add_store").length) return { stop_reason: "tool_use", content: [
    call("add_store", { name: s.city, address, city: s.city, state: s.state, ...(s.opening ? { planned_open: s.opening } : {}) }),
    call("find_official_forms", { business: s.biz, place: `${s.city}, ${s.state}` }) ] };
  const store = of("add_store")[0].out, found = of("find_official_forms")[0]?.out;
  if (!store.store_id || store.already_there || store.note || !found) return null;
  const forms = (Array.isArray(found.forms) ? found.forms : []) as Form[];
  // only a plan the library is sure of, whole: a US place it knows, every form claimed by a current quote from its
  // agency's page, no local step it has to abstain on, nothing already in the workspace or turned down before
  const steps = (Array.isArray(found.local_steps) ? found.local_steps : []) as { claim?: boolean }[];
  if (found.country !== "US" || !forms.length || forms.length > MAX_FORMS || forms.some(f => !f.official_form_id || f.claim !== true || f.in_workspace || f.owner_said_not_needed) || steps.some(x => x.claim !== true)) return null;
  // 2. each form, prepared for this store (it fills the business's own facts itself)
  const prepared = of("prepare_application");
  if (!prepared.length) return { stop_reason: "tool_use", content: forms.map(f => call("prepare_application", { official_form_id: f.official_form_id, store_id: store.store_id })) };
  if (prepared.length !== forms.length) return null;
  // a form already here or already filed is a plan the model words better than a script
  if (prepared.some(p => !p.out.application_id || p.out.already_in_workspace || p.out.already_filed)) return null;
  // not every line of a plan is a filing: insurance is bought, a staff certificate is earned. They are on the list, never
  // put up for approval, and the reply counts them apart
  const other = prepared.filter(p => p.out.not_a_filing), filings = prepared.filter(p => !p.out.not_a_filing);
  const gaps = (p: ScriptCall) => { const o = p.out as Prepared; return [o.empty_fields, o.missing_documents].some(x => !Array.isArray(x) || x.length); };
  const complete = filings.filter(p => !gaps(p));
  // 3. the opening day in Dates, when they gave one and asked for the dates; what is complete goes up for approval
  const third = [...(s.dates && s.opening ? [call("add_deadline", { date: s.opening, title: zh ? `${s.cityZh ?? s.city}店计划开业` : `Planned opening, ${s.city}`, kind: "due" })] : []),
    ...complete.map(p => call("request_filing_approval", { application_id: p.out.application_id }))];
  if (third.length && !of("add_deadline").length && !of("request_filing_approval").length) return { stop_reason: "tool_use", content: third };
  const ready = of("request_filing_approval").filter(c => c.out.approval_id).length;
  if (ready !== of("request_filing_approval").length) return null;
  // 4. what was done, in a few plain words
  const open = filings.length - complete.length;
  // short sentences: the forms by name as far as one sentence of about 26 words holds them, then how many more
  const count = (t: string) => t.replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/g, " ").trim().split(/\s+/).filter(Boolean).length + Math.ceil((t.match(/[\u4e00-\u9fff]/g) ?? []).length / 1.7);
  const filed = new Set(filings.map(p => String(p.input.official_form_id)));
  const names = forms.filter(f => filed.has(String(f.official_form_id))).map(f => String(f.title ?? "").trim()).filter(Boolean), shown: string[] = [];
  for (const nm of names) { if (count([...shown, nm].join(zh ? "、" : ", ")) > 22) break; shown.push(nm); }
  const more = names.length - shown.length, N = filings.length, K = other.length;
  const text = zh
    ? [`已添加${s.cityZh ?? s.city}门店，并按各机构的官方表格准备了 ${N} 项申请。`,
       shown.length ? `包括${shown.join("、")}${more > 0 ? `，另有 ${more} 项` : ""}。` : "",
       ready ? `${ready} 项已填完整，正等您批准。` : "",
       open ? `${open === N ? "每项" : `${ready ? "另有" : "其中"} ${open} 项`}还需要您的信息或文件，缺什么都列在该项里。` : "",
       K ? `另有 ${K} 项不是申请，而是要购买或由员工取得的，已一并列入。` : "",
       s.dates && s.opening ? `计划开业日 ${s.opening} 已加入日期。` : "", "未经您批准不会提交。"].filter(Boolean).join("")
    : [`Added the ${s.city} store and prepared ${N} application${N === 1 ? "" : "s"} on the agencies' own forms.`,
       shown.length ? `${more > 0 ? "They start with" : N === 1 ? "It is" : "They are"} ${shown.length > 1 && more <= 0 ? `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}` : shown.join(", ")}${more > 0 ? `, with ${more} more` : ""}.` : "",
       ready ? `${ready} ${ready === 1 ? "is" : "are"} complete and waiting for your approval.` : "",
       open ? `${open === N ? (N === 1 ? "It still needs" : "Each still needs") : open === 1 ? "1 still needs" : `${open} still need`} answers or documents from you, listed on each one.` : "",
       K ? `${K} more ${K === 1 ? "item is not a filing but something to buy or earn, and is" : "items are not filings but things to buy or earn, and are"} on the list too.` : "",
       s.dates && s.opening ? `The planned opening, ${s.opening}, is in Dates.` : "", "Nothing is filed until you approve."].filter(Boolean).join(" ");
  return { stop_reason: "end_turn", content: [{ type: "text", text }] };
}
