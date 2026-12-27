/* Placetta Fill, for the person whose application it is (Dec 26, the founder: "make odelia better for actually getting
   visas, licenses, permits after users pay"). After somebody pays, Odelia has every answer, and what is left is typing
   them into a government's site that only they may sign in to, or that lets no program in. This types them: one press on
   the site's own page, in the person's own browser, signed in as themselves, on any site in the world.

   It reads the page the way Odelia reads a paper form (./forms/meaning.ts: the words beside each box, the heading over it,
   the boxes on its line), and a visa's questions in twelve languages (./fillWords.ts). It types into boxes, picks from
   lists (the browser's own, and the drawn ones sites build), puts a date the way the box wants it, and goes on by itself
   when the site shows its next part. What it never does: press next, submit or pay; tick a box that is somebody's word;
   write over an answer; or touch a passport number, a Social Security number, a card or a password. What it couldn't
   place is listed on the page, a Copy button beside each.

   Built by itself into site/fill-page.js (npm run site:check) and carried inside a bookmark with the answers
   (./fillKit.ts). Tested on made-up portals in scripts/fill-gym.mjs. */
import { readForm, type BoxSeen } from "./forms/meaning";
import { COUNTRY_LANGS, NEVER_TYPE, OPTION_WORDS, SAME_WORD, travelLine } from "./fillWords";

export type Kit = {
  /** answers by what they mean: "address|city", "ein|", "vp_dob" */
  by: Record<string, string>;
  /** the lines only this form asks, by the words Placetta has them in */
  lines: { q: string[]; v: string }[];
  /** the traveler's own country, as its two-letter code */
  country?: string;
  lang: "en" | "zh"; until: number; visa?: boolean;
};
export type Filled = { placed: string[]; left: { q: string; v: string }[]; yours: string[] };

const text = (n: Element | null | undefined): string => (n?.textContent ?? "").replace(/\s+/g, " ").trim();
const plain = (s: string) => s.replace(/\((s|es|n|e|os|as|en|in)\)/gi, "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/ı/g, "i").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
type Box = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Every document the page may touch: itself, frames of the same site, and the roots its components keep open. */
function roots(doc: Document | ShadowRoot, out: (Document | ShadowRoot)[] = []): (Document | ShadowRoot)[] {
  out.push(doc);
  for (const el of Array.from(doc.querySelectorAll("*"))) {
    if (el.shadowRoot) roots(el.shadowRoot, out);
    if (el.tagName === "IFRAME" || el.tagName === "FRAME") { try { const d = (el as HTMLIFrameElement).contentDocument; if (d) roots(d, out); } catch { /* another site's frame */ } }
  }
  return out;
}
const seenOnPage = (el: Element) => { const s = getComputedStyle(el); return el.getClientRects().length > 0 && s.visibility !== "hidden" && s.display !== "none"; };

/** The words that name a control, best first: its own label, what it is described by, the cell or line before it. */
function namesOf(el: Element, root: Document | ShadowRoot): string[] {
  const out: string[] = [], add = (s?: string | null) => { const t = (s ?? "").replace(/\s+/g, " ").trim(); if (t && t.length < 200 && !out.includes(t)) out.push(t); };
  const byId = (ids: string | null) => (ids ?? "").split(/\s+/).filter(Boolean).map(id => root.getElementById?.(id) ?? null);
  const own = (l: Element) => { const c = l.cloneNode(true) as Element; c.querySelectorAll("input,select,textarea,option,button,[role=listbox],.help,small").forEach(x => x.remove()); return text(c); };
  (el as HTMLInputElement).labels?.forEach(l => add(own(l)));
  add(el.getAttribute("aria-label")); add(byId(el.getAttribute("aria-labelledby")).filter(x => x && !x.contains(el) && !el.contains(x)).map(text).join(" "));
  const id = el.id; if (id) for (const l of Array.from(root.querySelectorAll("label"))) if (l.htmlFor === id) add(own(l));
  if (!out.length) {
    const cell = el.closest("td,th"), row = el.closest("tr");
    if (cell && row) { let p = cell.previousElementSibling; while (p && !text(p)) p = p.previousElementSibling; if (p && !p.querySelector("input,select,textarea")) add(text(p)); else if (row.previousElementSibling && !row.previousElementSibling.querySelector("input,select,textarea")) add(text(row.previousElementSibling.children[(cell as HTMLTableCellElement).cellIndex] ?? null)); }
  }
  if (!out.length) {
    // the nearest words before it, inside the smallest block that holds this one control
    let at: Element | null = el;
    for (let up = 0; up < 6 && at && !out.length; up++) {
      for (let p = at.previousSibling; p; p = p.previousSibling) { const e = p as Element, t = p.nodeType === 3 ? (p.textContent ?? "").trim() : p.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(e.tagName) && !e.matches?.("input,select,textarea,button") && !e.querySelector?.("input,select,textarea") ? text(e) : ""; if (t && t.length < 160) { add(t); break; } if (p.nodeType === 1 && e.querySelector?.("input,select,textarea")) break; }
      at = at.parentElement; if (at && at.querySelectorAll("input:not([type=hidden]),select,textarea").length > 1 && up > 0) break;
    }
  }
  add(el.getAttribute("placeholder")?.replace(/^(enter|please (enter|select|input)|select|choose|type)\s+/i, "")); add(el.getAttribute("title"));
  return out;
}
/** The question over a control that is only part of an answer (a day, a month; one of a set of choices), and the section
 *  it stands in. */
function headOf(el: Element): { group: string; section: string } {
  const set = el.closest("fieldset,[role=radiogroup],[role=group]"); let group = "";
  if (set) { const by = set.getAttribute("aria-labelledby"), root = el.getRootNode() as Document; group = text(set.querySelector("legend")) || set.getAttribute("aria-label") || (by ? by.split(/\s+/).map(i => text(root.getElementById?.(i))).join(" ") : ""); }
  let at: Element | null = el, section = "";
  while (at && !section) { for (let p = at.previousElementSibling; p && !section; p = p.previousElementSibling) { const h = p.matches("h1,h2,h3,h4,h5,h6,legend") ? p : p.querySelector("h2,h3,h4,h5,h6"); if (h) section = text(h).slice(0, 90); } at = at.parentElement; if (at?.tagName === "BODY") break; }
  return { group: group.slice(0, 160), section };
}

const fire = (el: Element, ...types: string[]) => { for (const t of types) el.dispatchEvent(new Event(t, { bubbles: true, composed: true })); };
/** Typed the way a page's own framework notices it. */
function type(el: HTMLInputElement | HTMLTextAreaElement, v: string) {
  const w = el.ownerDocument.defaultView as unknown as { HTMLInputElement: typeof HTMLInputElement; HTMLTextAreaElement: typeof HTMLTextAreaElement };
  const set = Object.getOwnPropertyDescriptor((el.tagName === "TEXTAREA" ? w.HTMLTextAreaElement : w.HTMLInputElement).prototype, "value")?.set;
  el.focus({ preventScroll: true }); if (set) set.call(el, v); else el.value = v;
  fire(el, "input", "change"); el.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true })); el.blur(); fire(el, "blur");
}
const press = (el: Element) => { for (const t of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) el.dispatchEvent(new (t.startsWith("pointer") ? PointerEvent : MouseEvent)(t, { bubbles: true, cancelable: true, composed: true, view: el.ownerDocument.defaultView! })); };

/** The ways a list may say an answer: itself, its other spellings, a country in the languages of its people. */
export function spellings(v: string, kit: Pick<Kit, "country">, isCountry: boolean): string[] {
  const out = [v], p = plain(v), hit = OPTION_WORDS.find(set => set.some(x => plain(x) === p)); if (hit) out.push(...hit);
  if (isCountry && kit.country) { out.push(kit.country); for (const l of COUNTRY_LANGS) try { const n = new Intl.DisplayNames([l], { type: "region" }).of(kit.country); if (n) out.push(n); } catch { /* a language this browser has no names in */ } }
  return [...new Set(out)];
}
/** Which of a list's lines is the answer: the same words, then one that begins with it, and only when one line does. */
export function pickOne(options: string[], says: string[]): number {
  const o = options.map(plain), s = says.map(plain).filter(Boolean);
  for (const x of s) { const i = o.indexOf(x); if (i >= 0) return i; }
  for (const x of s.filter(x => x.length > 2)) { const h = o.map((t, i) => [t, i] as const).filter(([t]) => t.startsWith(x + " ") || t.endsWith(" " + x) || (t.length > 3 && x.startsWith(t + " "))); if (h.length === 1) return h[0][1]; }
  return -1;
}

// one part of a date in a box of its own, by a word that stands alone in its label or name
const partWords = (s: string) => new Set(s.split(" "));
const DAY = "day dd d dia jour jj tag tt gun gg день дд ngay hari tgl 日 يوم اليوم".split(" "), MONTH = "month mm m mes mois monat ay месяц мм thang bulan bln 月 شهر الشهر".split(" "), YEAR = "year yyyy yy y ano annee aaaa jahr jjjj yil год гггг nam tahun thn 年 سنة السنة".split(" ");
type Ymd = [string, string, string];
const ymd = (v: string): Ymd | null => { let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(v); if (m) return [m[1], m[2].padStart(2, "0"), m[3].padStart(2, "0")]; m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v); return m ? [m[3], m[1].padStart(2, "0"), m[2].padStart(2, "0")] : null; };
/** The date the way the box shows it wants it (dd/mm/yyyy, MM-DD-YYYY, jj.mm.aaaa); null when it doesn't say. */
export function dateAs(d: Ymd, hint: string): string | null {
  const m = /(yyyy|aaaa|jjjj|гггг|yy|dd|jj|tt|gg|дд|mm|мм)([\s./-]?)(mmm|mm|мм|aa(?!a)|dd|jj|tt|gg|дд)([\s./-]?)(yyyy|aaaa|jjjj|гггг|yy|dd|jj|tt|gg|дд)/i.exec(hint.toLowerCase()); if (!m) return null;
  const part = (x: string) => /^(yyyy|aaaa|гггг)$/.test(x) || (x === "jjjj") ? d[0] : x === "yy" ? d[0].slice(2) : /^(mm|мм|aa)$/.test(x) ? d[1] : x === "mmm" ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[Number(d[1]) - 1] : d[2];
  return part(m[1]) + m[2] + part(m[3]) + m[4] + part(m[5]);
}
const NOT_WORDS = new Set("the a an of your you please enter required optional this for if any is and or in to on as at with it be will by from what which que de la el du des le les et y e o do da was were did does has have had how many much when where who there are".split(" "));
const stem = (w: string) => w.length > 5 ? w.replace(/(ally|ing|ed|ly|al|s)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w;
/** A question's words, for matching it to a line: without the way it wants a date, small words, or endings. */
const wordsIn = (s: string) => plain(s.replace(/\([^)]*\b(yyyy|optional|required|if any)\b[^)]*\)/gi, " ").replace(/e-mail/gi, "email")).split(" ").filter(w => w && !NOT_WORDS.has(w)).map(w => SAME_WORD[w] ?? w).map(stem).map(w => SAME_WORD[w] ?? w);
const alike = (a: string[], b: string[]) => { if (!a.length || !b.length) return 0; const A = new Set(a), B = new Set(b); let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return (2 * n) / (A.size + B.size); };

type Ask = { el: Box | HTMLElement; kind: "text" | "select" | "drawn" | "radio" | "date"; names: string[]; group: string; section: string; root: Document | ShadowRoot; radios?: HTMLInputElement[] };
const MARK = "placettaDone";
/** Everything on the page that asks something and has no answer yet. */
function asks(): Ask[] {
  const out: Ask[] = [], groups = new Set<string>();
  for (const root of roots(document)) for (const el of Array.from(root.querySelectorAll<HTMLElement>("input,select,textarea,[role=combobox]"))) {
    if (el.closest("#placetta-fill") || el.dataset[MARK]) continue;
    const input = el as HTMLInputElement, t = (input.type || "").toLowerCase(), tag = el.tagName;
    if (tag === "INPUT" && /^(hidden|submit|button|image|reset|file|password|checkbox|range|color)$/.test(t)) continue;
    if (input.disabled || input.getAttribute("aria-disabled") === "true") continue;
    if (t === "radio") {
      const key = input.name || input.closest("[role=radiogroup]")?.id || ""; if (!key || groups.has(key)) continue; groups.add(key);
      const set = Array.from(root.querySelectorAll<HTMLInputElement>("input[type=radio]")).filter(r => r.name === input.name);
      if (set.some(r => r.checked) || !set.some(r => seenOnPage(r.labels?.[0] ?? r))) continue;
      const h = headOf(el), names: string[] = []; if (!h.group) { const box = set.reduce<Element | null>((a, r) => { while (a && !a.contains(r)) a = a.parentElement; return a; }, set[0].parentElement); if (box) names.push(...namesOf(box, root)); const row = set[0].closest("tr")?.parentElement?.closest("tr"); if (row) names.push(text(row.querySelector("td"))); const lab = box?.closest("div")?.querySelector("label:not([for])") ?? box?.parentElement?.querySelector("label,span"); if (lab && !lab.contains(set[0]) && !lab.querySelector("input")) names.push(text(lab)); }
      out.push({ el, kind: "radio", names, ...h, root, radios: set }); continue;
    }
    if (!seenOnPage(el)) continue;
    const drawn = (el.getAttribute("role") === "combobox" && (tag !== "INPUT" || input.readOnly)) || (tag === "INPUT" && input.readOnly && !!el.closest("[class*=select],[class*=dropdown],[class*=combo]"));
    if (!drawn && input.readOnly) continue;
    // an answer already there is never written over
    if (drawn ? /\S/.test((input.value || text(el)).replace(/^(please |-+ ?)?(?:(?:select|choose|seleccion\w*|selectionne\w*|selecione|wahlen|pilih|chon)\b|выберите(?!\p{L})|请选择|請選擇|選択|선택).*$/iu, "").replace(/^-+$/, "")) : tag === "SELECT" ? (el as HTMLSelectElement).selectedIndex > 0 : !!input.value) continue;
    out.push({ el, kind: drawn ? "drawn" : tag === "SELECT" ? "select" : t === "date" ? "date" : "text", names: namesOf(el, root), ...headOf(el), root });
  }
  return out;
}

/** The drawn list a control opens: pressed, its lines waited for, the answer pressed; with no answer, only read and shut. */
async function choose(a: Ask, says: string[] | null, read?: string[]): Promise<boolean> {
  const doc = a.el.ownerDocument, lines = () => roots(doc).flatMap(r => Array.from(r.querySelectorAll<HTMLElement>("[role=option],[role=listbox] li,li[class*=item],li[class*=option],[class*=select-item],[class*=mat-option]"))).filter(seenOnPage);
  const before = new Set(lines()); press(a.el);
  let opts: HTMLElement[] = []; for (let i = 0; i < 14 && !opts.length; i++) { await wait(70); opts = lines().filter(x => !before.has(x)); }
  if (read) read.push(...opts.map(o => plain(text(o))));
  const i = says ? pickOne(opts.map(text), says) : -1; if (i < 0) { press(doc.body); await wait(40); return false; }
  opts[i].scrollIntoView({ block: "nearest" }); press(opts[i]); await wait(60); return true;
}
/** A box that suggests as you type (a combo box, a datalist): its own line, pressed when it offers one. */
async function typeAndPick(el: HTMLInputElement, says: string[]) {
  const list = el.list ? Array.from(el.list.options).map(o => o.value) : [];
  if (list.length) { const i = pickOne(list, says); if (i < 0) return false; type(el, list[i]); return true; }
  const w = el.ownerDocument.defaultView as unknown as { HTMLInputElement: typeof HTMLInputElement }, set = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value")!.set!;
  el.focus({ preventScroll: true }); set.call(el, says[0]); fire(el, "input"); el.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }));
  for (let i = 0; i < 12; i++) {
    await wait(70); const owns = (el.getAttribute("aria-owns") ?? el.getAttribute("aria-controls") ?? "").split(" ")[0], box = owns ? (el.getRootNode() as Document).getElementById?.(owns) : null;
    const opts = Array.from((box ?? el.ownerDocument).querySelectorAll<HTMLElement>("[role=option]")).filter(seenOnPage), k = pickOne(opts.map(text), says); if (k >= 0) { press(opts[k]); fire(el, "change"); await wait(40); return true; }
  }
  set.call(el, ""); fire(el, "input", "change"); return false;
}

type Take = { v: string; what: string; country?: boolean };
/** What a control asks for, of what the kit holds: the traveler's line in any of the languages, the business's answer by
 *  what the words mean, or the line of this one form that says it nearly word for word. */
function answers(list: Ask[], kit: Kit, opened: Map<Ask, string[]>): (Take | "yours" | null)[] {
  const say = (a: Ask) => [a.group, ...a.names].filter(Boolean);
  if (kit.visa) return list.map(a => {
    const all = say(a); if (all.some(t => NEVER_TYPE.test(plain(t)) || NEVER_TYPE.test(t))) return "yours";
    for (const t of all) { const id = travelLine(plain(t), t); if (id === "full") { const v = [kit.by.vp_given, kit.by.vp_surname].filter(Boolean).join(" "); return v ? { v, what: t } : null; } if (id) return kit.by[id] ? { v: kit.by[id], what: t, country: id === "vp_nationality" } : null; }
    return null;
  });
  // a page stacks what a paper form sets side by side: City, State and ZIP after a street are that street's, so they are
  // read as standing on its line
  let line = 0; const PART = /^(suite|unit|apt|apartment|floor|city|town|state|province|zip|postal|post ?code|county|country)\b/;
  const seen: BoxSeen[] = list.map((a, i) => { const tip = a.names[0] || a.group || undefined; if (!PART.test(plain(tip ?? ""))) line++; return { name: `q${i}`, tip, printed: a.names[1], heading: a.section || undefined, kind: "box", page: 0, at: [i * 200, -line * 40, i * 200 + 180, -line * 40 + 20] }; });
  const offers = list.map(a => a.kind === "select" ? Array.from((a.el as HTMLSelectElement).options).map(o => plain(o.text)) : a.kind === "radio" ? a.radios!.map(r => plain(text(r.labels?.[0] ?? r.nextElementSibling) || r.value)) : opened.get(a) ?? []);
  const reads = readForm(seen), qs = kit.lines.map(l => l.q.map(wordsIn));
  return list.map((a, i) => {
    const all = say(a); if (all.some(t => NEVER_TYPE.test(plain(t)))) return "yours";
    const r = reads[i], v = r.sure && r.concept ? kit.by[`${r.concept}|${r.pick === "date" ? "" : r.pick}`] ?? (r.either ? kit.by[`${r.either}|${r.pick}`] : undefined) : undefined;
    // this form's own line, by its words: before the general reading when it says it word for word
    const score = qs.map(q => Math.max(0, ...all.map(t => Math.max(...q.map(w => alike(wordsIn(t), w)))))), top = Math.max(0, ...score), k = score.indexOf(top);
    const clear = top >= .6 && !kit.lines.some((l, j) => j !== k && l.v !== kit.lines[k].v && score[j] >= Math.max(.5, top - .2));
    if (clear && (top >= .95 || !v)) return { v: kit.lines[k].v, what: all[0] ?? "" };
    // "Name of the facility": the trade name or the legal one, and this business has two. It says neither, so it is left
    if (v && /^(dba|legal_name)$/.test(r.concept!) && kit.by["dba|"] && kit.by["legal_name|"] && plain(kit.by["dba|"]) !== plain(kit.by["legal_name|"]) && !all.some(t => /trade|dba|d b a|doing business|trading|fictitious|assumed|legal|entity|corporat|llc|licensee|taxpayer|registered|incorporated/.test(plain(t)))) return null;
    if (v) return { v, what: all[0] ?? "" };
    const q = all.map(plain).join(" ");
    // a mail address or a phone whose owner the page leaves open, of a business that has one
    const only = (kind: RegExp) => { const have = [...new Set(Object.entries(kit.by).filter(([k]) => kind.test(k)).map(([, x]) => plain(x)))]; return have.length === 1 ? Object.entries(kit.by).find(([k]) => kind.test(k))![1] : ""; };
    if (/\be ?mail\b/.test(q) && a.kind === "text") { const x = only(/email\|$/); if (x) return { v: x, what: all[0] ?? "" }; }
    if (/phone|\bmobile\b|\bcell\b/.test(q) && a.kind === "text" && !/ext|fax|area code/.test(q)) { const x = only(/phone\|$/); if (x) return { v: x, what: all[0] ?? "" }; }
    return null;
  }).map((t, i, all) => {
    // a list that offers one of the answers word for word, and no other question here offers the same: that is the one
    if (t || !offers[i].length) return t;
    const mine = kit.lines.filter(l => !COMMON.test(l.v.trim()) && offers[i].includes(plain(l.v))); if (new Set(mine.map(l => plain(l.v))).size !== 1) return null;
    return offers.some((o, j) => j !== i && o.includes(plain(mine[0].v)) && !all[j]) || all.some(x => x && x !== "yours" && plain(x.v) === plain(mine[0].v)) ? null : { v: mine[0].v, what: list[i].names[0] ?? "" };
  });
}
/** Answers too common to know a question by. */
const COMMON = /^(yes|no|\d+|n\/a|none|other|true|false|.{1,3})$/i;

let busy = false;
/** One pass over the page as it stands. */
async function pass(kit: Kit, done: Filled): Promise<number> {
  const list = asks(), opened = new Map<Ask, string[]>(); let takes = answers(list, kit, opened), n = 0;
  // a drawn list whose question matched nothing is opened once and read: what it offers may say which answer is its own
  if (!kit.visa) { const shut = list.filter((a, i) => a.kind === "drawn" && !takes[i]); for (const a of shut) { const read: string[] = []; await choose(a, null, read); opened.set(a, read); } if (shut.length) takes = answers(list, kit, opened); }
  for (let i = 0; i < list.length; i++) {
    const a = list[i], t = takes[i]; if (t === "yours") { const q = a.names[0] || a.group; if (q && !done.yours.includes(q)) done.yours.push(q); continue; } if (!t || !(a.el as HTMLElement).isConnected) continue;
    const d = ymd(t.v), says = spellings(t.v, kit, !!t.country); let ok = false;
    if (a.kind === "radio") { const rs = a.radios!, k = pickOne(rs.map(r => { const l = r.labels?.[0]; return l ? text(l) : r.getAttribute("aria-label") || text(r.nextElementSibling) || r.value; }), says), j = k >= 0 ? k : pickOne(rs.map(r => r.value), says); if (j >= 0) { const r = rs[j]; if (seenOnPage(r)) r.click(); else (r.labels?.[0] ?? r).click(); ok = r.checked; } }
    else if (d) {
      const own = a.names.join(" "), part = plain(own.replace(a.group, "")) + " " + plain(`${(a.el as HTMLInputElement).name} ${a.el.id}`).split(" ").pop(), hint = `${(a.el as HTMLInputElement).placeholder ?? ""} ${a.el.title ?? ""} ${own} ${a.group} ${a.el.getAttribute("data-date-format") ?? ""} ${text((a.root as Document).getElementById?.((a.el.getAttribute("aria-describedby") ?? "").split(" ")[0]))}`;
      const ws = partWords(part), has = (set: string[]) => set.some(x => ws.has(x)), onlyOne = (xs: number[]) => { const h = xs.filter(x => x >= 0); return h.length === 1 ? h[0] : -1; };
      const which = !dateAs(d, hint) && !(a.kind === "date") ? (onlyOne([has(MONTH) ? 1 : -1, has(YEAR) ? 0 : -1, has(DAY) ? 2 : -1])) : -1;
      if (a.kind === "date") { type(a.el as HTMLInputElement, d.join("-")); ok = true; }
      else if (which >= 0) {
        const x = (d as string[])[which], num = String(Number(x)), names = which === 1 ? COUNTRY_LANGS.flatMap(l => (["long", "short"] as const).map(m => new Intl.DateTimeFormat(l, { month: m, timeZone: "UTC" }).format(new Date(Date.UTC(2026, Number(x) - 1, 5))))) : [];
        if (a.kind === "select") { const s = a.el as HTMLSelectElement, o = Array.from(s.options), k = [pickOne(o.map(z => z.text), [x, num, ...names]), pickOne(o.map(z => z.value), [x, num])].find(z => z >= 0) ?? -1; if (k >= 0) { s.selectedIndex = k; fire(s, "input", "change"); ok = true; } }
        else if (a.kind === "drawn") ok = await choose(a, [x, num, ...names]);
        else { type(a.el as HTMLInputElement, x); ok = true; }
      } else { const s = dateAs(d, hint) ?? (kit.visa ? null : t.v); if (s && a.kind === "text") { type(a.el as HTMLInputElement, s); ok = true; } }
    }
    else if (a.kind === "select") { const s = a.el as HTMLSelectElement, o = Array.from(s.options), k = [pickOne(o.map(z => z.text), says), pickOne(o.map(z => z.value), says)].find(z => z >= 0) ?? -1; if (k >= 0) { s.selectedIndex = k; fire(s, "input", "change"); ok = true; } }
    else if (a.kind === "drawn") ok = await choose(a, says);
    else { const el = a.el as HTMLInputElement; if (el.getAttribute("role") === "combobox" || el.list) ok = await typeAndPick(el, says); else { const max = el.maxLength > 0 ? el.maxLength : 1e6, v = t.v.length <= max ? t.v : el.type === "tel" || /^[\d\s()+-]+$/.test(t.v) ? t.v.replace(/\D/g, "") : ""; if (v && v.length <= max) { type(el, v); ok = true; } } }
    if (!ok) continue;
    n++; (a.el as HTMLElement).dataset[MARK] = "1"; done.placed.push(t.v); const show = (a.radios?.find(r => r.checked)?.labels?.[0] ?? a.el) as HTMLElement; show.style.outline = "2px solid #3c8c5a"; show.style.outlineOffset = "2px";
  }
  return n;
}

/** The press: fill this page, say what was placed and what is left, and go on as the site shows more. */
export async function fillPage(kit: Kit): Promise<Filled> {
  const zh = kit.lang === "zh", old = document.getElementById("placetta-fill"); old?.remove();
  const done: Filled = { placed: [], left: [], yours: [] }, over = Date.now() > kit.until;
  const w = window as unknown as { __placettaFill?: Filled; __placettaWatch?: MutationObserver };
  w.__placettaWatch?.disconnect();
  const box = document.createElement("div"); box.id = "placetta-fill"; box.setAttribute("translate", "no"); box.setAttribute("role", "status");
  const css = (el: HTMLElement, s: string) => { el.setAttribute("style", s); return el; }, el = (tag: string, s: string, t = "") => { const e = css(document.createElement(tag), s); e.textContent = t; return e; };
  css(box, "all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483647;box-sizing:border-box;width:min(340px,calc(100vw - 32px));max-height:min(64vh,520px);overflow:auto;background:#fff;color:#1d1d1f;border:1px solid #d7d2c8;border-radius:16px;box-shadow:0 10px 34px rgba(0,0,0,.18);padding:16px;font:14px/1.45 -apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,'PingFang SC',sans-serif");
  const pill = "all:unset;box-sizing:border-box;border:1px solid #d7d2c8;border-radius:999px;padding:3px 12px;cursor:pointer;font:13px/1.4 inherit;font-family:inherit;flex:none";
  const draw = () => {
    box.textContent = ""; done.left = over ? [] : (kit.visa ? VISA_ORDER.filter(([id]) => kit.by[id]).map(([id, en, z]) => ({ q: zh ? z : en, v: kit.by[id] })) : kit.lines.map(l => ({ q: (zh ? l.q[1] : l.q[0]) ?? l.q[0], v: l.v }))).filter(l => !done.placed.includes(l.v));
    const head = css(document.createElement("div"), "display:flex;align-items:center;justify-content:space-between;gap:12px"), x = el("button", pill, zh ? "关闭" : "Close"); x.onclick = () => { w.__placettaWatch?.disconnect(); box.remove(); };
    head.append(el("b", "font-weight:650;font-size:15px", over ? (zh ? "这个按钮已过期" : "This button has run out") : done.placed.length ? (zh ? `已填 ${done.placed.length} 项` : `${done.placed.length} filled`) : zh ? "本页没有可填的内容" : "Nothing to fill on this page"), x); box.append(head);
    box.append(el("p", "margin:8px 0 0;color:#5f5b54", over ? (zh ? "回到快哉的页面换一个新的，然后删除这个书签。" : "Get a fresh one from your Placetta page, then delete this bookmark.")
      : zh ? "填好的栏目有绿色边框。请逐项核对，然后由您本人继续或提交。网站换到下一页后，再按一次书签。" : "Each one has a green outline. Check them, then you press next or submit. On the site's next page, press the bookmark again."));
    if (done.yours.length) box.append(el("p", "margin:8px 0 0;color:#5f5b54", zh ? `请您亲自填写：${done.yours.slice(0, 4).join("、")}` : `Yours to type: ${done.yours.slice(0, 4).join(", ")}`));
    if (!done.left.length) return;
    box.append(el("div", "margin:14px 0 4px;font-weight:600", zh ? "其余答案" : "The rest of your answers"));
    for (const r of done.left) {
      const row = css(document.createElement("div"), "display:flex;align-items:center;gap:10px;padding:6px 0"), kv = el("span", "flex:1;min-width:0"); kv.append(el("span", "display:block;color:#5f5b54;font-size:12px", r.q.replace(/\s*[（(](YYYY-MM-DD|年-月-日)[)）]/, "")), el("span", "display:block;overflow-wrap:anywhere", r.v));
      const c = el("button", pill, zh ? "复制" : "Copy"); c.onclick = () => { void navigator.clipboard?.writeText(r.v).then(() => { c.textContent = zh ? "已复制" : "Copied"; setTimeout(() => { c.textContent = zh ? "复制" : "Copy"; }, 1200); }); }; row.append(kv, c); box.append(row);
    }
  };
  w.__placettaFill = done;
  if (!over && !busy) { busy = true; try { await pass(kit, done); await wait(250); await pass(kit, done); } finally { busy = false; } }
  draw(); document.body.append(box);
  if (over) return done;
  // the site shows its next part without loading a new page (most of the new ones do): filled as it comes, for half an hour
  let due = 0; const end = Date.now() + 30 * 60e3;
  w.__placettaWatch = new MutationObserver(m => { if (busy || Date.now() > end || m.every(r => box.contains(r.target))) return; clearTimeout(due); due = window.setTimeout(() => { if (busy) return; busy = true; void pass(kit, done).then(n => { if (n) draw(); }).finally(() => { busy = false; }); }, 500); });
  w.__placettaWatch.observe(document.documentElement, { childList: true, subtree: true });
  return done;
}
const VISA_ORDER: [string, string, string][] = [["vp_surname", "Surname", "姓"], ["vp_given", "Given names", "名"], ["vp_sex", "Sex", "性别"], ["vp_dob", "Date of birth", "出生日期"], ["vp_pob", "Place of birth", "出生地"], ["vp_nationality", "Nationality", "国籍"], ["vp_issued", "Passport issued", "护照签发日期"], ["vp_expires", "Passport expires", "护照有效期至"], ["vp_purpose", "Purpose", "目的"], ["vp_arrive", "Arrival", "抵达日期"], ["vp_leave", "Departure", "离开日期"], ["vp_entry", "Port of entry", "入境口岸"], ["vp_stay", "Address there", "停留地址"], ["vp_job", "Occupation", "职业"], ["vp_home", "Home address", "家庭住址"], ["vp_email", "Email", "邮箱"], ["vp_phone", "Phone", "电话"]];

declare global { interface Window { __placettaKit?: Kit } }
if (typeof window !== "undefined" && window.__placettaKit) { const k = window.__placettaKit; delete window.__placettaKit; void fillPage(k); }
