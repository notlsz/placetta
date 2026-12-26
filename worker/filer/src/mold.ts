// Molds: what a finished filing leaves for the next one, on this portal and on ones nobody has filed on yet.
//
// A recorded run used to be a list of steps, replayed in order. Two things were wrong with that (test/mold.test.ts holds
// both). A choice was recorded as the box that was ticked, so the next business got the last one's answer: of 24 made-up
// forms filed by a second business, one was sent with the first one's "Yes" and three stopped at the review page. And the
// first page that had changed sent the whole rest of the filing to the model.
//
// So a recording is read as a mold: page by page, which question each control asked, and which approved line answered it.
// Never an answer. The next business's own answers are poured into it, in whatever order the page asks today:
//
//   lay()        this business's answers on the page in front of her, and what the mold can't answer (open)
//   the model    sees the page only for what's open, with the rest already filled (run.ts cast); then the mold goes on
//   remold()     the finished run put back into the mold: what changed is replaced, a question only some businesses are
//                asked is kept, and what no filing has met in a while is dropped
//   sight()      a page no mold knows: every box whose words are exactly an approved line's own words, or that earlier
//                filings anywhere proved mean it (lexicon), is filled by code; the model gets what's left
//
// What a mold never does: carry a value, guess between two lines that could both answer, press anything that sends on a
// page it has only just met, or answer a choice whose approved line isn't known (that goes to the model every time).
// Every step still goes through every guard (run.ts exec). Pure functions over the page state.
import { type Control, optionFor, type PageState } from "./guards.ts";
import { dateOrder, derivedOption, deriveValue, type Part, yesNoOf } from "./derive.ts";
import type { Act, Payload, TraceStep } from "./types.ts";

type Field = { id?: string; label: { en: string; zh: string }; value: string };

// ------------------------------------------------------------------ words

/** A question's words, as they are compared: no case, no "required" mark, no colon. */
export const words = (s: string | null | undefined) => (s ?? "").normalize("NFKC").toLowerCase().replace(/\((required|optional|mandatory|必填|选填|obligatorio|opcional|obligatoire|facultatif)\)/g, " ")
  .replace(/[*＊]/g, " ").replace(/\s+/g, " ").trim().replace(/[\s:：?？.。]+$/u, "").trim();
/** An attribute's words: legalName, legal_name and legal-name all read "legal name"; "ctl00_Main_3" says nothing. */
const attr = (a: string) => { const w = words(a.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-.[\]:$]+/g, " ").replace(/\b(ctl|main|content|input|field|txt|ddl|id|form)\d*\b/gi, " ").replace(/\d+/g, " ")); return w.length >= 3 ? w : ""; };
const SMALL = new Set("of the and or your our a an in on for to is are does do did will would be any this that with business company de la le el los las du des et ou del da do dos das di der die das und von".split(" "));
/** The words that carry a question's meaning; Chinese, Japanese and Korean by pairs of characters. */
function tokens(s: string): Set<string> {
  const out = new Set<string>();
  for (const w of words(s).normalize("NFKD").replace(/\p{M}/gu, "").split(/[^\p{L}\p{N}]+/u)) {
    if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(w)) { for (let i = 0; i + 1 < w.length; i++) out.add(w.slice(i, i + 2)); if (w.length === 1) out.add(w); }
    else if (w.length >= 2 && !SMALL.has(w)) out.add(w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w);
  }
  return out;
}
/** How much of the shorter question's meaning the other one shares, 0 to 1. */
export function alike(a: string, b: string): number {
  const x = tokens(a), y = tokens(b);
  if (!x.size || !y.size) return 0;
  let n = 0; for (const w of x) if (y.has(w)) n++;
  return n / Math.min(x.size, y.size);
}

const isChoice = (c: Pick<Control, "type">) => c.type === "checkbox" || c.type === "radio";
/** What a control asks, in the page's own words. A choice asks its group's question. */
export const asks = (c: Pick<Control, "type" | "label" | "group" | "hint" | "name" | "id">): string => {
  if (isChoice(c) && c.group) return words(c.group).slice(0, 160);
  // one part of an answer is asked with what it's a part of: "date the business started month"
  if (!isChoice(c) && c.group) return `${words(c.group)} ${words(c.label) || attr(c.name) || attr(c.id)}`.trim().slice(0, 160);
  return (words(c.label) || words(c.hint) || attr(c.name) || attr(c.id)).slice(0, 160);
};
/** The option a choice stands for, without its question ("Sells alcohol: Yes" under "Sells alcohol" is "yes"). */
export const optionOf = (c: Pick<Control, "type" | "label" | "group">): string => {
  const l = words(c.label), g = words(c.group);
  return g && l !== g && l.startsWith(g) ? l.slice(g.length).replace(/^[\s:：,–—-]+/u, "") : l;
};
/** A lone box to tick: its words are the question itself. */
const lone = (c: Control) => c.type === "checkbox" && (!c.group || words(c.group) === words(c.label));

const says = (value: string, option: string) => {
  const v = words(value);
  if (!v || !option) return false;
  if (v === option) return true;
  const a = yesNoOf(value), b = yesNoOf(option);
  return a !== null && a === b;
};
const listed = (value: string) => value.split(/\s*[,;、；\/|]\s*/u).map(words).filter(Boolean);
const labels = (f: Field) => [f.label.en, f.label.zh].filter(Boolean);
const about = (f: Field, q: string) => Math.max(...labels(f).map((l) => alike(l, q)));

/** Which approved line a ticked box answered, or null when none, or more than one, could have been it. */
export function answeredBy(c: Control, on: boolean, p: Payload): string | null {
  const fields = ((p.fields ?? []) as Field[]).filter((f) => f.value.trim());
  const q = asks(c), o = optionOf(c);
  const near = (f: Field) => about(f, q) >= 0.5 || about(f, words(c.label)) >= 0.5;
  const hits = fields.filter((f) => lone(c) ? yesNoOf(f.value) === on && near(f) : on && near(f) && (says(f.value, o) || (listed(f.value).length > 1 && listed(f.value).includes(o))));
  if (hits.length === 1) return hits[0].label.en;
  // two approved lines near the question: the one that is the question, else the one that shares most of its words, by a clear step
  const exact = hits.filter((f) => labels(f).some((l) => words(l) === q));
  if (exact.length === 1) return exact[0].label.en;
  const by = hits.map((f) => ({ f, n: about(f, q) })).sort((a, b) => b.n - a.n);
  return by.length > 1 && by[0].n - by[1].n >= 0.25 ? by[0].f.label.en : null;
}

/** Which approved line a typed or chosen value answered, when two lines hold the same words (the owner is also the contact):
 *  the one the box's question is about, by a clear step. "unsure" when neither is: the next business's two lines will
 *  differ, so the model is asked again then, and nobody's name is poured into somebody else's box. */
export function whichLine(c: Control | undefined, value: string, field: string | undefined, p: Payload, fits: (f: Field) => boolean = () => false): { field: string } | "unsure" | null {
  // the same words, or (fits) the same part of another: two dates in one month, and the entry date's month was kept as the
  // birth date's (worlds.test.ts seed 52015)
  const twins = ((p.fields ?? []) as Field[]).filter((f) => f.value.trim() && (f.value.trim() === value.trim() || fits(f)));
  if (twins.length < 2 || !c) return null;
  const q = asks(c), by = twins.map((f) => ({ f, n: about(f, q) })).sort((a, b) => b.n - a.n);
  if (by[0].n > 0 && by[0].n - by[1].n >= 0.25) return by[0].f.label.en === field ? null : { field: by[0].f.label.en };
  return "unsure";
}

/** Words of a declaration or a site's terms: the same tick for every business that approved the filing. */
const AGREE = /\b(i|we) (hereby |have |also )?(certif|declare|agree|acknowledge|confirm|understand|attest|accept|read)|\b(terms|privacy policy|true and correct)\b|我(已|同意|确认|声明)|本人(声明|确认)/i;

// ------------------------------------------------------------------ the mold

/** One page of a filing: what it asked, what was left empty on it, and what was pressed to go on. */
export type Sheet = { heading: string; path: string; parts: TraceStep[]; go: TraceStep | null; left: string[] };

const pathOf = (u: string) => { try { return new URL(u).pathname; } catch { return u; } };
const shape = (p: string) => p.toLowerCase().replace(/[0-9a-f]{8,}(-[0-9a-f]{4,}){0,4}/g, "#").replace(/\d+/g, "#").replace(/\/+$/, "") || "/";
const same = (a: TraceStep, b: TraceStep) => a.heading === b.heading && pathOf(a.url) === pathOf(b.url);

/** The recorded steps, page by page. A press that moved the page on ends its sheet; any other press is a part of it. */
export function sheetsOf(steps: TraceStep[]): Sheet[] {
  const out: Sheet[] = [];
  let at: Sheet | null = null, was: TraceStep | null = null;
  steps.forEach((s, i) => {
    if (s.handback) return;
    if (!at || !was || !same(was, s)) { at = { heading: s.heading, path: pathOf(s.url), parts: [], go: null, left: [] }; out.push(at); }
    was = s;
    if (s.action === "click") {
      const next = steps.slice(i + 1).find((x) => !x.handback);
      if (s.submit || s.moved || !next || !same(next, s)) { at.go = s; at.left = s.left ?? []; at = null; return; }
    }
    at.parts.push(s);
  });
  return out;
}

/** The words a dropdown shows before anything is chosen in it. */
const NOTHING = /^[-–—.…\s]*$|^[-–—.…\s]*(please )?(choose|select|pick|none|not selected|nothing selected|click to select|seleccion|selecione|elija|elige|elegir|escolh|sélectionn|choisi|bitte (aus)?wähl|auswähl|wähl|selezion|scegli|kies|selecteer|wybierz|vyberte|välj|vælg|velg|valitse|seçiniz|seçin|pilih|chọn|--\s*chọn|выберите|выбрать|اختر|يرجى|เลือก|เลือกรายการ|请选|請選|选择|選擇|選択|お選び|선택)/iu;
const holds = (c: Control): boolean => {
  if (isChoice(c)) return !!c.checked;
  if (c.tag !== "select") return !!c.value;
  // a drawn dropdown shows its own words; a real one says its option's code, and its first line is often "Select one"
  return c.drawn ? !NOTHING.test(c.value) : !!c.value && !(/^(0|-1|null|none|select|choose)$/i.test(c.value) && NOTHING.test(c.options?.[0] ?? "x"));
};

/** Whether the page in front of her is another one than before: another address or heading, or, on a form that walks its
 *  steps without changing either, mostly other controls. */
export function movedOn(a: PageState, b: PageState): boolean {
  const key = (s: PageState) => `${s.url.replace(/[?#].*$/, "")}|${(s.headings[0] ?? s.title ?? "").trim()}`;
  if (key(a) !== key(b)) return true;
  if (!a.controls.length) return b.controls.length > 0 && a.buttons.map((x) => x.text).join("|") !== b.buttons.map((x) => x.text).join("|");
  const now = new Set(b.controls.map((c) => c.selector)), still = a.controls.filter((c) => now.has(c.selector)).length;
  return still / a.controls.length < 0.5;
}

const askedIn = (s: TraceStep) => (s.action === "click" ? "" : s.q ?? words(s.selector.replace(/^\w+:/, "").replace(/@@\d+$/, "")));

/** The control on this page a recorded part means: the same question asked the same way, else the same selector, only
 *  when one matches. */
export function find(s: TraceStep, st: PageState): Control[] {
  if (s.action === "click") return [];
  const q = askedIn(s), kind = (c: Control) => s.action === "check" ? isChoice(c) : s.action === "upload" ? c.type === "file" : !isChoice(c) && c.type !== "file";
  const live = st.controls.filter((c) => !c.off && kind(c));
  const by = q ? live.filter((c) => asks(c) === q) : [];
  if (s.action === "check") return by;
  if (by.length === 1) return by;
  const at = live.filter((c) => c.selector === s.selector);
  if (at.length === 1 && (by.length > 1 || !q || alike(asks(at[0]), q) >= 0.5)) return at;
  if (by.length) return [];
  const near = live.map((c) => ({ c, n: alike(asks(c), q) })).filter((x) => x.n >= 0.75 && Math.abs(tokens(asks(x.c)).size - tokens(q).size) <= 3).sort((a, b) => b.n - a.n);
  return near.length === 1 ? [near[0].c] : [];
}

/** The sheet for the page in front of her, or null when this page is new. */
export function sheetFor(st: PageState, sheets: Sheet[], heading: string, from = 0): { sheet: Sheet; at: number } | null {
  let best: { at: number; score: number } | null = null;
  sheets.forEach((s, i) => {
    const ask = s.parts.filter((x) => x.action !== "click"), found = ask.filter((x) => find(x, st).length > 0).length, share = ask.length ? found / ask.length : 0;
    const head = words(s.heading) === words(heading), way = shape(s.path) === shape(pathOf(st.url));
    const go = !!s.go && pressable(s.go, st).length > 0;
    // a page that shares nothing it asks is another page, whatever its heading says; a page that asks nothing is known by
    // its heading and its button
    if (ask.length ? share === 0 || (!head && share < 0.6) : !(head && go)) return;
    const score = 4 * share + (head ? 3 : 0) + (way ? 1 : 0) + (go ? 0.5 : 0) + (i === from ? 0.6 : i > from ? 0.3 : 0);
    if (!best || score > best.score) best = { at: i, score };
  });
  const hit = best as { at: number; score: number } | null;
  return hit && { sheet: sheets[hit.at], at: hit.at };
}

const FORWARD = /^(next( (step|page|section))?|continue|save (and|&) (continue|next)|save and proceed|proceed|go on|siguiente|continuar|avanzar|guardar y continuar|suivant|continuer|étape suivante|weiter|avanti|continua|próximo|avançar|volgende|下一步|继续|繼續|保存并继续|次へ|次に進む|다음|계속|tiếp tục|tiếp theo|далее|продолжить|التالي|متابعة|ถัดไป|lanjut(kan)?|berikutnya|i̇leri|ileri|devam)$/iu;
/** The buttons and links on this page that a recorded press means. */
function pressable(s: TraceStep, st: PageState): { selector: string; text: string }[] {
  const all = [...st.buttons.filter((b) => !b.off).map((b) => ({ selector: b.selector, text: b.text })), ...st.links.map((l) => ({ selector: l.selector, text: l.text }))];
  const at = all.filter((x) => x.selector === s.selector);
  if (at.length === 1) return at;
  const say = words(/^(button|link|text):(.+)$/.exec(s.selector)?.[2] ?? "").replace(/@@\d+$/, "");
  const by = say ? all.filter((x) => words(x.text) === say) : [];
  if (by.length === 1) return by;
  // the button that goes on, under another word for it ("Save and continue" for "Next"), when the page has just one
  if (say && FORWARD.test(say)) { const f = all.filter((x) => FORWARD.test(words(x.text))); if (f.length === 1) return f; }
  return [];
}
/** What to press to go on: the mold's own button, or, on a page she has just met, its only plain Next. */
export const goOf = (sheet: Sheet | null, st: PageState): { selector: string; text: string; submit?: boolean } | null => {
  if (sheet?.go) { const x = pressable(sheet.go, st); return x.length === 1 ? { ...x[0], ...(sheet.go.action === "click" && sheet.go.submit ? { submit: true } : {}) } : null; }
  if (sheet) return null;
  const f = st.buttons.filter((b) => !b.off && FORWARD.test(words(b.text)));
  return f.length === 1 ? { selector: f[0].selector, text: f[0].text } : null;
};

// ------------------------------------------------------------------ pouring this business's answers in

/** was: the selector it was recorded under, when the page has it under another one today. */
export type Todo = { key: string; act: Act; value?: string; was?: string };
export type Laid = { todo: Todo[]; open: string[] };

/** The approved line a part was answered from. */
const own = (step: TraceStep, p: Payload): Field | undefined => {
  const s = step as { fact?: string; field?: string };
  return ((p.fields ?? []) as Field[]).find((f) => (!!s.field && f.label.en === s.field) || (!!s.fact && !!f.id && f.id === s.fact));
};

/** One dropdown option that says an approved line, or null when none does, or two could. */
function optionSaying(f: Field, c: Control, st: PageState, p: Payload): string | null {
  const opts = (c.options ?? []).filter((o) => o.trim());
  const exact = opts.filter((o) => words(o) === words(f.value));
  if (exact.length === 1) return exact[0];
  if (exact.length > 1) return null;
  const ok = opts.filter((o) => optionFor(o, p, c, st.controls, st.url)?.label.startsWith(f.label.en));
  return ok.length === 1 ? ok[0] : null;
}

/** This business's answers for the page, from its sheet: what to do now, in order, and what the sheet can't answer.
 *  done: how often each part was carried out on this page already. A box the page emptied again is filled once more
 *  (a section redrawn after an answer); after that it's open. */
export function lay(sheet: Sheet, st: PageState, p: Payload, done: Map<string, number> = new Map()): Laid {
  const todo: Todo[] = [], open: string[] = [], met = new Set<string>();
  sheet.parts.forEach((s, i) => {
    const key = `${i}|${askedIn(s) || s.selector}`;
    if (s.action === "click") {
      const at = pressable(s, st);
      if (!done.has(key) && at.length === 1) todo.push({ key, act: { action: "click", selector: at[0].selector }, ...(at[0].selector !== s.selector ? { was: s.selector } : {}) });
      return;
    }
    const found = find(s, st);
    if (!found.length) return;   // not asked of this business, or not yet
    for (const c of found) met.add(c.selector);
    const c = found[0], q = asks(c) || s.selector, times = done.get(key) ?? 0;
    if (times && found.some(holds)) return;
    if (times >= 2) { if (own(s, p)?.value.trim() && !(lone(c) && yesNoOf(own(s, p)!.value) === false)) open.push(q); return; }
    if (times && lone(c) && s.action === "check") return;
    if (s.action === "check") {
      if (!s.field) {
        // an agreement is the same tick for everyone; any other choice is the model's to make for this business
        if (found.length === 1 && AGREE.test(c.label)) { if (c.checked !== s.on) todo.push({ key, act: { action: "check", selector: c.selector, on: s.on } }); }
        else if (!found.some(holds)) open.push(q);
        return;
      }
      const v = own(s, p)?.value.trim();
      if (!v) { if (found.some((x) => x.required) && !found.some(holds)) open.push(q); return; }
      if (found.length === 1 && lone(c)) {
        const yn = yesNoOf(v);
        if (yn === null) open.push(q); else if (!!c.checked !== yn) todo.push({ key, act: { action: "check", selector: c.selector, on: yn } });
        return;
      }
      const list = c.type === "checkbox" ? listed(v) : [], pick = found.filter((x) => says(v, optionOf(x)) || (list.length > 1 && list.includes(optionOf(x))));
      if (c.type === "radio" ? pick.length !== 1 : pick.length !== Math.max(1, list.length)) { open.push(q); return; }
      for (const x of pick) if (!x.checked) todo.push({ key, act: { action: "check", selector: x.selector, on: true } });
      return;
    }
    if (s.action === "upload") { todo.push({ key, act: { ...s, selector: c.selector } }); return; }
    // a number only the person types, or an answer no approved line gave: never the mold's to put in
    if (s.ask || (s.action === "fill" && s.person)) { if (!holds(c)) open.push(q); return; }
    const was = c.selector !== s.selector ? { was: s.selector } : {};
    if (s.action === "fill" && (s.login || s.card)) { if (!c.value) todo.push({ key, act: { ...s, selector: c.selector }, ...was }); return; }
    const f = own(s, p), v = f?.value.trim();
    if (!f || !v) { if (!s.field && s.action === "select" && s.optOut && s.option) todo.push({ key, act: { ...s, selector: c.selector }, value: s.option, ...was }); else if (c.required && !c.value) open.push(q); return; }
    const native = c.tag === "select" && !!c.options?.length;
    const value = s.part ? (native ? derivedOption(v, s.part as Part, c, st.controls, st.url, dateOrder(f, st.url)) : deriveValue(v, s.part as Part, c, st.controls, st.url, dateOrder(f, st.url))) : native ? optionSaying(f, c, st, p) : v;
    if (!value) { open.push(q); return; }
    todo.push({ key, act: c.tag === "select" ? { action: "select", selector: c.selector, field: f.label.en } : { action: "fill", selector: c.selector, field: f.label.en }, value, ...was });
  });
  if (!todo.length) open.push(...unknown(st, p, met, new Set(sheet.left)));
  return { todo, open: [...new Set(open)] };
}

/** What a page asks that nothing here has answered: an empty box or an unanswered choice, not one earlier filings left
 *  empty, unless this business approved a line by that very name. */
export function unknown(st: PageState, p: Payload, met: Set<string>, left: Set<string>): string[] {
  const named = new Set(((p.fields ?? []) as Field[]).filter((f) => f.value.trim()).flatMap((f) => labels(f).map(words)));
  const answered = new Set(st.controls.filter((c) => isChoice(c) && c.checked).map(asks));
  const out: string[] = [];
  for (const c of st.controls) {
    if (c.off || holds(c) || met.has(c.selector) || c.type === "search") continue;
    const q = asks(c) || c.selector;
    if (isChoice(c) && answered.has(q)) continue;
    if (left.has(q) && !named.has(q) && !(c.required && !isChoice(c))) continue;
    out.push(q);
  }
  return [...new Set(out)];
}

/** What a press leaves behind it unanswered, for the mold: the next filing isn't stopped by a fax number nobody has. */
export const leftOn = (st: PageState): string[] => {
  const answered = new Set(st.controls.filter((c) => isChoice(c) && c.checked).map(asks));
  return [...new Set(st.controls.filter((c) => !c.off && !holds(c) && !(isChoice(c) && answered.has(asks(c)))).map((c) => asks(c) || c.selector))].slice(0, 80);
};

// ------------------------------------------------------------------ a page no mold knows

/** Words other portals asked for an approved line in, proven by filings an agency confirmed: words to the line's name.
 *  Words that ever meant two different lines are in it as null, and never used. */
export type Lexicon = Map<string, string | null>;
export function lexiconOf(all: { steps: TraceStep[] }[]): Lexicon {
  const out: Lexicon = new Map();
  for (const m of all) for (const s of m.steps) {
    if ((s.action !== "fill" && s.action !== "select" && s.action !== "check") || !s.field || !s.q || ("part" in s && s.part)) continue;
    const had = out.get(s.q);
    out.set(s.q, had === undefined || had === s.field ? s.field : null);
  }
  return out;
}

/** Someone other than the business, or an address for something else: "City" under any of these may be theirs. */
const OTHERS = /\b(agents?|owners?|officers?|directors?|members?|managers?|partners?|spouse|wife|husband|parents?|subsidiar\w+|affiliates?|landlords?|lessors?|lessees?|tenants?|emergency|previous|former|prior|sellers?|buyers?|lenders?|preparers?|attorneys?|lawyers?|accountants?|contractors?|suppliers?|manufacturers?|shippers?|consignees?|importers?|exporters?|brokers?|representatives?|applicants?|signers?|signator\w+|guarantors?|beneficiar\w+|shareholders?|employers?|employees?|travell?ers?|child(ren)?|dependents?|sponsors?|operators?|contact (person|name)|third part\w+|on behalf|mailing|billing|shipping|delivery|secondary|alternate|second|other|new|old)\b|代理|代表|法人|负责人|負責人|所有人|业主|業主|股东|股東|董事|经理|經理|房东|房東|配偶|母公司|子公司|紧急|緊急|联系人|聯絡人|申请人|申請人|签字人|簽字人|雇主|员工|員工|制造商|製造商|发货人|收货人|進口商|进口商|出口商|报关行|邮寄|郵寄|账单|帳單|其他|另一|原有|此前/iu;
/** Whether the page's words name anyone but the business itself, once the approved lines' own words are taken out ("Owner
 *  name" is one of them). On such a page the model reads whose each box is; so it does on a page in a language these
 *  words don't cover. */
export function namesOthers(st: PageState, mine: string[]): boolean {
  let t = `${st.headings.join("\n")}\n${st.text}\n${st.controls.map((c) => c.group ?? "").join("\n")}`.normalize("NFKC").toLowerCase().replace(/\s+/g, " ");
  for (const m of [...mine].filter((x) => x.length > 2 || /[^\x00-\x7f]{2}/.test(x)).sort((a, b) => b.length - a.length)) t = t.split(m).join(" | ");
  const plain = (t.match(/\p{Script=Han}/gu) ?? []).length > 4 || (t.match(/\b(the|of|and|to|your|you|is|are|for|this|next|continue|name|address|business|step)\b/g) ?? []).length > 0;
  return !plain || OTHERS.test(t);
}

/** A sheet for a page nobody has filed: each box whose words are an approved line's own words (English or Chinese), or
 *  that the lexicon proved mean one, and only when a single box on the page asks it, a single line answers it, and the
 *  page is about nobody but the business. The rest of the page is open, and the model's. */
export function sight(st: PageState, p: Payload, heading: string, lexicon: Lexicon = new Map()): Sheet {
  const fields = ((p.fields ?? []) as Field[]).filter((f) => f.value.trim());
  const known = new Set(fields.map((f) => f.label.en));
  if (namesOthers(st, [...fields.flatMap((f) => labels(f).map(words)), ...[...lexicon].filter(([, f]) => f && known.has(f)).map(([q]) => q)])) return { heading, path: pathOf(st.url), parts: [], go: null, left: [] };
  const by = new Map<string, Field | null>();
  for (const f of fields) for (const l of new Set(labels(f).map(words))) if (l) by.set(l, by.has(l) ? null : f);
  const groups = new Map<string, Control[]>();
  for (const c of st.controls) if (!c.off) { const q = asks(c); if (q) groups.set(q, [...(groups.get(q) ?? []), c]); }
  const parts: TraceStep[] = [];
  for (const [q, cs] of groups) {
    const choice = isChoice(cs[0]);
    if ((!choice && cs.length !== 1) || cs.some((c) => isChoice(c) !== choice) || ["password", "file"].includes(cs[0].type)) continue;
    const learned = lexicon.get(q), f = by.get(q) ?? (by.has(q) ? null : learned ? fields.find((x) => x.label.en === learned) ?? null : null);
    if (!f) continue;
    parts.push({ action: choice ? "check" : cs[0].tag === "select" ? "select" : "fill", selector: cs[0].selector, q, field: f.label.en, ...(choice ? { on: true } : {}), url: st.url, heading, at: 0 } as TraceStep);
  }
  return { heading, path: pathOf(st.url), parts, go: null, left: [] };
}

// ------------------------------------------------------------------ what a finished run teaches

/** A part no filing has met for this many runs in a row is dropped: the agency took it off the form. */
const IDLE = 8;
const MOST = 400;

/** The finished run put back into the mold. Its pages and what they asked take the place of what the mold had for them;
 *  a question or a page this run wasn't shown stays, for the next business that is. */
export function remold(old: TraceStep[], run: TraceStep[]): { steps: TraceStep[]; changed: string[] } {
  const was = sheetsOf(old), now = sheetsOf(run), changed: string[] = [], used = new Set<number>(), out: TraceStep[] = [];
  const idle = (s: TraceStep): TraceStep[] => ((s.idle ?? 0) + 1 >= IDLE ? [] : [{ ...s, idle: (s.idle ?? 0) + 1 }]);
  const match = (n: Sheet) => {
    let best = -1, top = 0;
    was.forEach((w, i) => {
      if (used.has(i)) return;
      const q = new Set(n.parts.map(askedIn)), hit = w.parts.filter((x) => q.has(askedIn(x))).length;
      const score = (words(w.heading) === words(n.heading) ? 2 : 0) + (shape(w.path) === shape(n.path) ? 1 : 0) + (w.parts.length ? 3 * hit / w.parts.length : n.parts.length ? 0 : 1);
      if (score > top && (hit > 0 || !w.parts.length || !n.parts.length)) { best = i; top = score; }
    });
    return top >= 2 ? best : -1;
  };
  let from = 0;
  for (const n of now) {
    const i = match(n);
    // pages the mold has before this one that this run never saw
    if (i >= 0) { for (let k = from; k < i; k++) if (!used.has(k)) { used.add(k); for (const s of [...was[k].parts, ...(was[k].go ? [was[k].go!] : [])]) out.push(...idle(s)); } used.add(i); from = i + 1; }
    const w = i >= 0 ? was[i] : null, asked = new Set(n.parts.map(askedIn));
    const page = n.parts.map((s): TraceStep => { const o = w?.parts.find((x) => askedIn(x) === askedIn(s)); if (!o) changed.push(askedIn(s) || s.selector); return { ...s, n: (o?.n ?? 0) + 1, idle: undefined }; });
    // a choice ticked in several boxes is one part
    const seen = new Set<string>(), parts = page.filter((s) => { const k = `${s.action}|${askedIn(s) || s.selector}`; if (s.action === "click" || !seen.has(k)) { seen.add(k); return true; } return false; });
    const kept = (w?.parts ?? []).filter((s) => s.action !== "click" && !asked.has(askedIn(s)) && !(n.go?.action === "click" && n.go.left?.includes(askedIn(s)))).flatMap(idle);
    out.push(...parts, ...kept);
    if (n.go) {
      if (w?.go && w.go.selector !== n.go.selector) changed.push(n.go.selector);
      const left = [...new Set([...(n.go.action === "click" ? n.go.left ?? [] : []), ...(w?.left ?? [])])].filter((q) => !asked.has(q)).slice(0, 80);
      out.push({ ...n.go, left, n: (w?.go?.n ?? 0) + 1, idle: undefined } as TraceStep);
    }
  }
  for (let k = 0; k < was.length; k++) if (!used.has(k)) for (const s of [...was[k].parts, ...(was[k].go ? [was[k].go!] : [])]) out.push(...idle(s));
  return { steps: out.slice(0, MOST), changed: [...new Set(changed)] };
}

/** A step with nothing of the business in it: a choice keeps its question and not the box that was ticked, and a step
 *  whose words on the page were the business's own (its name on a button) isn't kept at all. */
export function forEveryone(steps: TraceStep[], p: Payload): TraceStep[] {
  const flat = (t: string) => t.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  const mine = ((p.fields ?? []) as Field[]).map((f) => flat(f.value)).filter((v) => v.length >= 5);
  const holdsMine = (t: string) => { const x = flat(t); return mine.some((v) => x.includes(v)); };
  return steps.flatMap((s): TraceStep[] => {
    const c = s.action === "check" && s.field && s.q ? { ...s, selector: `choice:${s.q}`, on: true } : s;
    if (holdsMine(c.selector) || holdsMine(c.q ?? "")) return [];
    const x = c.action === "click" && c.left ? { ...c, left: c.left.filter((q) => !holdsMine(q)) } : c;
    return [holdsMine(x.heading) ? { ...x, heading: "" } : x];
  });
}
