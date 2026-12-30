/* "Type it once" on the free plan (/plan, scripts/seo/plan-page.mjs), bundled into site/desk.js by npm run site:check and
   loaded when somebody opens it. Ten short questions on one side, the agencies' own forms on the other: an answer is
   written on every form that asks for it while it's being typed. Then the forms are theirs to save, free, with no account.

   What goes on which line: src/once (facts.ts, lines.ts). How it lands on the page: the code that fills a customer's PDF
   (src/forms/coded.ts, boxes.ts) and draws it in the app (src/sheet.ts), so the picture, the file and the app say one thing.
   Nothing typed here is sent anywhere: the answers stay in this browser, and the PDFs are written in it (desk-pdf.ts).
   /plan?form=ca-llc-1, from that form's own guide page, opens it on the one form: only what that form asks, and at the end the rest of
   their store's, which the same answers fill in.
   Every word comes with the forms (scripts/once/words.mjs); none is written here. */
import { areaOf, camera, inkOf, inOrder, lookAt, mainPage, spotsFor, type Area, type Ink, type SheetBox, type SheetGeo, type SheetPage } from "../sheet.ts";
import { traced, type Code, type How, type Wrote } from "../forms/coded.ts";
import type { FormMap } from "../forms/boxes.ts";
import { fixEmail, tidyEmail } from "../emailFix.ts";
import { personName } from "../personName.ts";
import { bare, Facts, half, MONTHS, stateName, stateOf, tel, US_STATES, us, whole, type Answers, type Ask, type Kind, type Line, type Place, type State } from "../once/facts.ts";
import { byKind, formsIt, linesFor, needs, needsOf, notFor, readsOf, type Why } from "../once/lines.ts";

type Said = string[];   // English, Simplified, and the Traditional where it differs
type L = { i: string; v?: 1; q: Said; h?: Said; as: "text" | "date" | "number" | "tel" | "pick" | "hand"; p?: string[][] };
type Pack = { i: string; yr?: number; n: { t: Said; a: Said; m: Said; c: Said; u: string; on?: 1 }; at: Place; t: string; f: string; c?: Code; m?: FormMap; p: (SheetPage & { g?: string })[]; b: SheetBox[]; l: L[]; k: Record<string, Record<string, string>>; u?: string[][]; d?: { e?: string; f?: string; m?: string; t?: Said }; s?: { page: number; x: number; y: number; w: number; h: number }; o?: Own };
/** A filing made on an agency's own site, on a sheet of ours (scripts/once/sheet.ts): its printed words and the boxes its answers stand in. */
type Own = { t: [page: number, x: number, y: number, size: number, look: number, words: string][]; b: [page: number, x: number, y: number, w: number, h: number][] };
type Words = { [k: string]: string } & { q: Record<string, string>; qo: Record<string, string>; p: Record<string, string>; f: Record<string, string>; ph: Record<string, string>; hint: Record<string, string>; pick: Record<string, Record<string, string>>; q1: Record<string, Record<string, string>>; days: string[]; daysL: string[]; months: string[]; bad: Record<string, string>; why: Record<string, string>; laters: Record<string, string> };
type Data = { w: Record<string, Words>; o: string[]; q: string[]; places: Record<string, Place>; kinds: Record<string, Kind & { s: Said }> };   // o: the forms we fill in, by name; q: the ones that are sheets of ours; s: a kind's name in the reader's language
/** What the plan's page hands over. */
type Given = { id: string; name: string; by: string; how: string; fee: string; url: string; online: boolean; web?: boolean; yr?: number };   // web: it's filed on the agency's own site, and its answers are on a sheet of ours
/** A form by itself: where it's taken (no city for a state's form, not even a state for a federal one), another one's address, and what else a
 *  store like theirs files, when its city has a plan. */
export type One = { at: Place; form: (id: string) => string; rest: (kind: string, town: string, st: string) => Promise<{ href: string; k?: string; c?: string; n?: number; m?: number }> };
export type Opening = { lang: "en" | "zh" | "hant"; one?: One; city: string; kind: string; forms: Given[]; name: string; hire: string; link: string; track: (event: string, more?: object) => void; named: (name: string) => void; hired: (typed: { kind: Kind; place: Place; a: Answers; own: Record<string, string>; took: string[] }, at: string) => void; shut?: () => void; from?: string };
type Form = { id: string; name: string; by: string; to: Given; pack: Pack; how: How; geo: SheetGeo; main: number; pages: number[]; line: Map<string, L>; reads: Map<string, Set<Ask>>; place: Map<string, Area | null>; got: Record<string, Line>; val: Record<string, string>; wrote: Wrote[]; ink: Ink[]; out: Why };
type Pdf = { fill: (how: How, bytes: Uint8Array, values: Record<string, string>) => Promise<Uint8Array>; zip: (files: { name: string; bytes: Uint8Array }[]) => Uint8Array; sheet: (p: SheetPage[], o: Own) => Promise<Uint8Array> };

const KEY = "placetta-once", BLUE = "#1B3FC4";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!), put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m));
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Every file is asked for once: the words as soon as this script is here, a form when a finger or a pointer reaches the button
 *  (warm). One that didn't come can be asked for again. */
const had = new Map<string, Promise<unknown>>(), INDEX = "/guides/plan/forms/index.json";
const get = <T>(u: string): Promise<T> => { let p = had.get(u); if (!p) { p = fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); }); p.catch(() => had.delete(u)); had.set(u, p); } return p as Promise<T>; };
const packOf = (x: { id: string; web?: boolean }): Promise<Pack> => (x.web ? get<Record<string, Pack>>("/guides/plan/forms/sites.json").then((all) => all[x.id]) : get<Pack>(`/guides/plan/forms/${x.id}.json`));
/** Asked for twice before it's called missing. */
const sure = (x: { id: string; web?: boolean }): Promise<Pack> => packOf(x).catch(() => new Promise((r) => setTimeout(r, 900)).then(() => packOf(x)));
/** Can this browser hand files to another app, and can it save them at all? The ones inside WeChat, Instagram and the like can't. */
const sends = (() => { try { return matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: [new File(["%PDF-"], "a.pdf", { type: "application/pdf" })] }); } catch { return false; } })();
const wechat = /MicroMessenger/i.test(navigator.userAgent), stuck = !sends && (wechat || /\bQQ\/|Weibo|xhsdiscover|aweme|BytedanceWebview|musical_ly|Instagram|FBA[NV]|\bLine\/|KAKAOTALK|AlipayClient|baiduboxapp/i.test(navigator.userAgent));
async function copy(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* an older browser, or one that asks and was told no */ }
  const e = document.createElement("textarea"), box = document.querySelector(".dk") ?? document.body, was = document.activeElement as HTMLElement | null; e.value = t; e.className = "dk-paste"; e.readOnly = true; box.append(e); e.select(); let ok = false; try { ok = document.execCommand("copy"); } catch { /* then it can't */ } e.remove(); was?.focus?.({ preventScroll: true }); return ok;
}
const pen = document.createElement("canvas").getContext("2d");
const wide = (t: string, s: number): number => { if (!pen) return t.length * s * .5; pen.font = `500 ${s * 10}px Helvetica, Arial, sans-serif`; return pen.measureText(t).width / 10; };
const X = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>', LEFT = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M12.4 4.2 6.6 10l5.8 5.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>', RIGHT = LEFT.replace("M12.4 4.2 6.6 10l5.8 5.8", "M7.6 4.2 13.4 10l-5.8 5.8"), COPY = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M7.2 7.2V5a1.8 1.8 0 0 1 1.8-1.8h6A1.8 1.8 0 0 1 16.8 5v6a1.8 1.8 0 0 1-1.8 1.8h-2.2M5 7.2h6A1.8 1.8 0 0 1 12.8 9v6a1.8 1.8 0 0 1-1.8 1.8H5A1.8 1.8 0 0 1 3.2 15V9A1.8 1.8 0 0 1 5 7.2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const TICK = `<svg viewBox="0 0 12 12" class="dk-tick"><path d="M2 6.4 4.8 9.2 10.2 2.8" fill="none" stroke="${BLUE}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** The questions, a screen each. A screen is asked when one of the plan's forms reads one of its answers. */
const SCREENS: { id: string; rows: Ask[][] }[] = [
  { id: "what", rows: [["kind"]] }, { id: "co", rows: [["made"], ["legal"], ["type"], ["home", "since"], ["role"]] }, { id: "names", rows: [["brand"], ["who"]] }, { id: "at", rows: [["street", "unit"], ["town", "zip"]] }, { id: "reach", rows: [["phone"], ["email"]] }, { id: "day", rows: [["open"], ["from", "to"], ["days"]] },
  { id: "space", rows: [["space"], ["sqft", "seats"]] }, { id: "team", rows: [["people"], ["pay", "year"]] }, { id: "own", rows: [["owners"], ["abroad"], ["run"]] }, { id: "home", rows: [["hs"], ["hc"]] }, { id: "papers", rows: [["agent"], ["firm"]] },
];
const PICKS = new Set<Ask>(["made", "type", "space", "owners", "abroad", "run", "agent"]);
const AUTO: Partial<Record<Ask, string>> = { legal: "organization", who: "name", street: "address-line1", unit: "address-line2", town: "address-level2", zip: "postal-code", phone: "tel", email: "email", hs: "section-home address-line1" };

export function open(o: Opening): void {
  const at = o.lang === "en" ? 0 : o.lang === "zh" ? 1 : 2, say = (s: Said) => s[at] ?? s[1] ?? s[0], dlg = document.createElement("dialog");
  dlg.className = "dk gv ym-hide-content ym-disable-keys"; dlg.dataset.clarityMask = "true"; dlg.dataset.private = ""; dlg.dataset.view = "wait";   // our own count of presses (site/track.js) leaves it out, and no recorder of visits, were one ever turned on, sees what is typed or written here
  dlg.setAttribute("aria-label", ""); document.body.append(dlg);
  dlg.innerHTML = `<div class="dk-wait"><i></i></div>`; dlg.showModal(); document.documentElement.classList.add("pn-held");
  const gone = () => { document.documentElement.classList.remove("pn-held"); removeEventListener("resize", fit); visualViewport?.removeEventListener("resize", fit); dlg.remove(); };
  const shut = () => { dlg.close(); }; live.close = shut; dlg.addEventListener("close", () => { if (!dlg.isConnected) return; gone(); o.shut?.(); });
  // the screen a phone's keyboard leaves is what there is to draw on
  const fit = () => { const v = visualViewport; dlg.style.setProperty("--vh", `${Math.round(v?.height ?? innerHeight)}px`); dlg.classList.toggle("typing", !!v && innerWidth < 900 && v.height < innerHeight * .8); if (forms.length) { look(false); minis(); } };
  addEventListener("resize", fit); visualViewport?.addEventListener("resize", fit);

  let W: Words, place: Place, kind: Kind, forms: Form[] = [], asks = new Set<Ask>(), A: Answers = {}, own: Record<string, string> = {}, took = new Set<string>();
  // a form by itself: the kinds of business that send it in, whether what's written on it goes by which, whether it's the one that forms the
  // company, so nobody filling it in has one yet, and what they had said of that before
  const solo = !!o.one; let kinds: Data["kinds"], places: Data["places"], sheets: string[] = [], sorts: string[] = [], yr: number | undefined, bykind = false, forming = false, before: string | undefined;
  const now = new Date(), today = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}/${now.getFullYear()}`, facts = () => new Facts(A, kind, place, today);
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => dlg.querySelector<T>(q)!;

  /* ---------------------------------------------------------------- kept in this browser, for this city and business */
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, ...(solo ? { city: "", st: facts().st, kind: A.kind ?? "", a: { ...A, ...(forming && before ? { made: before } : {}) } } : { city: o.city, kind: o.kind, a: A }), own, took: [...took] })); } catch { /* a private window */ } };
  const HERE: Ask[] = ["street", "unit", "town", "zip", "sqft", "seats", "space", "open"], same = (a = "", b = "") => !!a && a.trim().toLowerCase() === b.trim().toLowerCase();
  function recall(): void {
    try {
      const k = JSON.parse(localStorage.getItem(KEY) ?? "null") as { v: number; city: string; st?: string; kind: string; a: Answers; own: Record<string, string>; took: string[] } | null; if (k?.v !== 1) return;
      // a form's own page and a plan carry on from each other: the store is the same one while its state is, and its town where that's known
      const was = places[k.city], st = k.st ?? was?.st ?? ""; A = k.a; if (was && !A.town) A.town = was.city; const there = (!place.st || !st || st === place.st) && (!place.city || place.city === place.county || same(A.town, place.city));
      if (solo) { if (sorts.includes(k.kind)) A.kind = k.kind; else if (!sorts.includes(A.kind ?? "")) delete A.kind; }
      if (solo || !k.city ? there : k.city === o.city && k.kind === o.kind) { own = k.own; took = new Set(k.took); } else for (const x of HERE) delete A[x]; if (!solo && same(A.town, place.city)) delete A.town;
    } catch { /* then from the start */ }
  }

  /* ---------------------------------------------------------------- the forms */
  function made(p: Pack, x: Given): Form {
    const how: How = p.c ? { code: p.c } : { map: p.m }, geo: SheetGeo = { pages: p.p, boxes: p.b }, line = new Map(p.l.map((l) => [l.i, l])), write = (id: string) => (v: string) => traced(how, { [id]: v });
    const as = (l: L) => ({ id: l.i, label: l.q[0], options: l.p?.map((q) => q[0]) }), spots = p.l.map((l) => ({ cover: !!l.v, pages: [...new Set(spotsFor(as(l), p.m?.boxes[l.i], write(l.i), geo).map((s) => s.page))] })), main = mainPage(spots);
    return { id: p.i, name: x.name, by: x.by, to: x, pack: p, how, geo, main, pages: p.p.flatMap((q, n) => (q.g === undefined ? [] : [n])), line, reads: readsOf(p.i, (a) => new Facts(a, kind, place, today)), place: new Map(p.l.map((l) => [l.i, lookAt(as(l), p.m?.boxes[l.i], write(l.i), geo, main)])), got: {}, val: {}, wrote: [], ink: [], out: "" };
  }
  /** What stands on a form now: the answers, what was typed on the form itself, and the usual answers they took. */
  function fill(f: Form): void {
    const x = facts(), t = dlg.querySelector<HTMLElement>(`.dk-th[data-f="${f.id}"]`), late = (f.out = notFor(f.id, x, f.pack.yr)) === "soon" || f.out === "past"; if (t && t.hidden !== late) { t.hidden = late; minis(); } f.got = linesFor(f.id, x, [...f.line.keys()], f.pack.k[kind.slug]); f.val = {};
    for (const id of f.line.keys()) { const k = `${f.id}.${id}`, mine = own[k]?.trim(), v = f.got[id], s = stateOf(v); if (mine) f.val[id] = mine; else if (bykind && !A.kind) continue; else if (s === "ink") f.val[id] = v!; else if (s === "usual" && took.has(k)) f.val[id] = bare(v!); else if (s === "none" && f.pack.o) f.val[id] = "N/A"; }
    f.wrote = traced(f.how, f.val); f.ink = inkOf(f.wrote, f.geo, wide);
  }
  /** Why a form isn't for them, in words: a paper that is one year's names the year they need. */
  const why = (f: Form) => put(W.why[f.out], { n: needs(f.id, facts()), y: f.pack.yr ?? "" });
  live.peek = (id) => forms.find((f) => f.id === id)?.ink ?? [];
  const needed = () => forms.filter((f) => !f.out), stateIn = (f: Form, id: string): State | "mine" => (own[`${f.id}.${id}`]?.trim() || took.has(`${f.id}.${id}`) ? "mine" : stateOf(f.got[id]));
  /** What's still theirs to say on a form: its own questions, the usual answers they haven't taken, and what they skipped. */
  const left = (f: Form) => [...f.line.keys()].filter((id) => ["own", "usual", "wait"].includes(stateIn(f, id))).length + bareOf(f, "self").length;
  /** The parts of it that nothing here can write on, by whose they are (scripts/once/plan-forms.ts, NO_BOX). */
  const bareOf = (f: Form, whose: "pen" | "ein" | "pro" | "self") => (f.pack.u ?? []).filter((x) => x[0] === whose).map((x) => say(x.slice(1)));
  const others = (f: Form) => [...f.line.keys()].some((id) => ["pro", "later"].includes(stateIn(f, id))) || bareOf(f, "ein").length > 0 || bareOf(f, "pro").length > 0;

  /* ---------------------------------------------------------------- a sheet of paper, the same one large and small */
  const written = (list: Ink[]) => list.map((i) => (i.t == null ? `<b style="left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px">${TICK}</b>` : i.comb ? `<i class="cb" style="left:${i.x}px;top:${(i.y - i.s! * .82).toFixed(1)}px;width:${i.w}px;font-size:${i.s!.toFixed(1)}px">${[...i.t].map((c) => `<u style="width:${(100 / i.comb!).toFixed(3)}%">${esc(c)}</u>`).join("")}</i>`
    : `<i style="left:${i.x.toFixed(1)}px;top:${(i.y - i.s! * .95).toFixed(1)}px;font-size:${i.s!.toFixed(1)}px">${esc(i.t)}</i>`)).join("");
  const paper = (f: Form, n: number) => { const p = f.pack.p[n], o = f.pack.o; return `<div class="dk-pg" data-f="${f.id}" data-n="${n}" style="width:${p.w}px;height:${p.h}px">${o ? `<div class="dk-own">${o.b.filter((b) => b[0] === n).map((b) => `<u style="left:${b[1]}px;top:${b[2]}px;width:${b[3]}px;height:${b[4]}px"></u>`).join("")}${o.t.filter((t) => t[0] === n).map((t) => `<i class="l${t[4]}" style="left:${t[1]}px;top:${(t[2] - t[3] * .95).toFixed(1)}px;font-size:${t[3]}px">${esc(t[5])}</i>`).join("")}</div>`
    : `<img alt="" width="${p.w}" height="${p.h}" decoding="async" src="data:image/webp;base64,${p.g ?? ""}">`}<div class="dk-ink"></div></div>`; };
  function ink(f: Form): void { for (const e of dlg.querySelectorAll<HTMLElement>(`.dk-pg[data-f="${f.id}"]`)) { const n = +e.dataset.n!, html = written(inOrder(f.ink.filter((i) => i.page === n))), box = e.querySelector<HTMLElement>(".dk-ink")!; if (box.dataset.is !== html.length + f.val[Object.keys(f.val)[0]] + JSON.stringify(f.val)) { box.innerHTML = html; box.dataset.is = html.length + f.val[Object.keys(f.val)[0]] + JSON.stringify(f.val); } } }

  /* ---------------------------------------------------------------- the form in front, and where it's looked at */
  let front: Form | null = null, page = 0, eye: { id: string; how: "whole" | "wide" | "close"; say?: string | null } | null = null;   // say: the words to keep in sight; null, the line's beginning
  function lay(f: Form, n = f.main): void {
    const desk = $(".dk-stage"), same = front === f && page === n && desk.querySelector(".dk-pg:not(.gone)"); front = f; page = n; if (same) return; desk.querySelector(".dk-get")?.remove();
    for (const old of desk.querySelectorAll(".dk-pg:not(.gone)")) { old.classList.add("gone"); setTimeout(() => old.remove(), calm() ? 0 : 380); } desk.insertAdjacentHTML("beforeend", paper(f, n)); ink(f); look(false);
    for (const t of dlg.querySelectorAll<HTMLElement>(".dk-th")) t.setAttribute("aria-current", String(t.dataset.f === f.id));
    const cap = dlg.querySelector(".dk-cap"); if (cap) cap.innerHTML = `<b>${esc(f.name)}</b><span>${esc(f.by)}</span>`;
  }
  function look(move = true): void {
    const desk = dlg.querySelector<HTMLElement>(".dk-stage"), sheet = desk?.querySelector<HTMLElement>(".dk-pg:not(.gone)"); if (!desk || !sheet || !front) return;
    // a form filled by code has no list of a line's boxes: it's looked at where its answer stands
    const a = eye ? (front.pack.c && front.val[eye.id] ? areaOf(eye.id, front.wrote, front.geo, front.main) : null) ?? front.place.get(eye.id) ?? null : null, on = a && a.page === page ? a : null, bits = on && eye!.say !== null ? front.ink.filter((i) => i.id === eye!.id && i.page === page) : [], said = (eye?.say ?? "").trim().toLowerCase(), mine = said ? bits.filter((i) => i.t && (i.t.toLowerCase().includes(said) || said.includes(i.t.toLowerCase()))) : bits, ticks = bits.filter((i) => i.t == null);
    // what stays in sight when the line is wider than the screen: the end of the words being typed, a tick with the words beside it, or the first of what an answer put there
    const tip = Math.max(0, ...(mine.length ? mine : ticks.length ? ticks : bits.slice(0, 1)).map((i) => i.x + i.w + (i.t == null ? 84 : 0))) || undefined;
    const c = camera(front.pack.p[page], { w: desk.clientWidth, h: desk.clientHeight }, on, on ? eye!.how : "whole", tip); sheet.classList.toggle("still", !move || calm()); sheet.style.transform = `translate(${(-c.x * c.s).toFixed(2)}px,${(-c.y * c.s).toFixed(2)}px) scale(${c.s.toFixed(4)})`;
    let lit = sheet.querySelector<HTMLElement>(".dk-lit"); if (!on) { lit?.remove(); return; } if (!lit) { sheet.insertAdjacentHTML("beforeend", '<div class="dk-lit"></div>'); lit = sheet.querySelector<HTMLElement>(".dk-lit")!; } lit.style.cssText = `left:${on.x - 3}px;top:${on.y - 2}px;width:${on.w + 6}px;height:${on.h + 4}px`;
  }
  const small = () => innerWidth < 900;
  /** The line of a form an answer goes on: the first down its main page, a line that shows it before one that will. */
  const lineOf = (f: Form, k0: Ask): string | null => { const k = k0 === "made" ? "legal" : k0, said = (A[k] ?? "").trim().toLowerCase(); let best: [number, string] | null = null; for (const [id, r] of f.reads) { if (!r.has(k)) continue; const a = f.place.get(id); if (!a || f.pack.p[a.page].g === undefined) continue; const s = stateOf(f.got[id]), n = (s === "ink" ? 0 : s === "wait" ? 1 : 3) * 1e6 + (a.page === f.main ? 0 : 2e5) + (said && !(f.val[id] ?? "").toLowerCase().includes(said) ? 1e5 : 0) + r.size * 4e3 + a.page * 2e3 + a.y; if (!best || n < best[0]) best = [n, id]; } return best?.[1] ?? null; };
  /** The camera goes to an answer: on the form in front when it asks for it, else on one that does. */
  function show(k: Ask): void {
    let f = front && (solo || !front.out) ? front : null, id = f && lineOf(f, k); if (!id) for (const g of needed()) { const l = lineOf(g, k); if (l) { f = g; id = l; break; } }
    if (!f || !id) { eye = null; look(); return; } lay(f, f.place.get(id)!.page); eye = { id, how: small() ? "close" : "wide", say: A[k] }; requestAnimationFrame(() => look());
  }

  /* ---------------------------------------------------------------- the questions */
  let step = 0, view: "ask" | "end" | "form" = "ask", seen: string[] = [], skim = false, trail: string[] = [];   // skim: only the screens with something still to say are asked, and these were
  const shown = (k: Ask): boolean => { const made = A.made, f = facts(); if (k === "kind") return bykind; if (k === "made" && forming) return false; if (!asks.has(k) && (solo || (k !== "made" && k !== "legal" && k !== "brand" && k !== "who"))) return false;
    switch (k) { case "legal": return made === "no" || made === "yes"; case "type": case "home": case "since": return made === "yes"; case "role": return f.corp || f.part; case "pay": return !!f.people && !f.none; case "abroad": return f.llc && f.one; case "firm": return f.firm; case "owners": case "run": case "agent": return !f.sole; default: return true; } };
  // (a form by itself that turns out not to be for them asks nothing more)
  const screens = () => SCREENS.filter((s) => (!solo || !forms[0]?.out || s.id === "what" || s.id === "co" || (s.id === "day" && !!forms[0].pack.yr)) && s.rows.some((r) => r.some(shown)));
  /** The next screen with something on it they haven't said. */
  const lacks = (i: number) => !!screens()[i]?.rows.flat().some((k) => shown(k) && !(A[k] ?? "").trim() && !["unit", "days", "year", "home", "role"].includes(k) && (k !== "town" || !place.city));
  const lacking = (after = -1) => screens().findIndex((_, i) => i > after && lacks(i));
  const word = (k: Ask) => (k === "legal" && A.made === "no" ? (forming ? "" : W.f.legalno) : W.f[k]);   // where it's the only question, the heading asks it
  /** What a form by itself asks on a screen can be less than the heading says: "What's on the sign, and who signs?" when only one is asked. */
  const heading = (s: (typeof SCREENS)[number]) => { const shop = (!solo || bykind) && (facts().shop || facts().is("nail-salon", "hair-salon")), few = solo && s.id !== "co" ? W.q1[s.id]?.[s.rows.flat().filter(shown).join(" ")] : ""; return forming && s.id === "co" ? W.q.call : few || (!shop && W.qo[s.id]) || W.q[s.id]; };
  function control(k: Ask): string {
    const v = A[k] ?? "", id = `dk-${k}`, n = `data-k="${k}" id="${id}"`, ph = W.ph[k] ? ` placeholder="${esc(W.ph[k])}"` : "";
    if (PICKS.has(k)) return `<div class="dk-pick${Object.values(W.pick[k]).join("").length > (at ? 14 : 26) ? " tall" : ""}" role="radiogroup" ${n} aria-label="${esc(W.f[k] || W.q[k === "made" ? "co" : "papers"])}">${Object.entries(W.pick[k]).map(([x, t]) => `<button type="button" role="radio" aria-checked="${v === x}" data-v="${x}">${esc(t)}</button>`).join("")}</div>`;
    if (k === "kind") return `<span class="dk-sel"><select ${n} aria-label="${esc(W.q.what)}"><option value="">${esc(W.pickone)}</option>${sorts.map((x) => `<option value="${x}"${v === x ? " selected" : ""}>${esc(say(kinds[x].s))}</option>`).join("")}</select></span>`;
    if (k === "days") return `<div class="dk-days" role="group" ${n} aria-label="${esc(W.f.days)}">${W.days.map((d, i) => `<button type="button" aria-pressed="${(A.days ?? "0123456").includes(String(i))}" aria-label="${esc(W.daysL[i])}" data-d="${i}">${esc(d)}</button>`).join("")}</div>`;
    if (k === "home") return `<span class="dk-sel"><select ${n}>${place.st ? "" : '<option value=""></option>'}${US_STATES.map(([c, s]) => `<option value="${c}"${(v || place.st) === c ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></span>`;
    if (k === "year") return `<span class="dk-sel"><select ${n}>${MONTHS.map((m, i) => `<option value="${m}"${(v || "December") === m ? " selected" : ""}>${esc(W.months[i])}</option>`).join("")}</select></span>`;
    if (k === "open" || k === "since" || k === "pay") return `<input type="date" ${n} value="${esc(v)}">`; if (k === "from" || k === "to") return `<input type="time" ${n} value="${esc(v)}">`;
    const num = k === "zip" || k === "sqft" || k === "seats" || k === "people", given = k === "town" && !v && !/county/i.test(place.city) ? place.city : k === "role" && !v ? (A.type === "Partnership" ? "Partner" : "President") : v;
    return `<input ${n}${k === "legal" && !word(k) ? ` aria-label="${esc(W.q.call)}"` : ""} type="${k === "email" ? "email" : k === "phone" ? "tel" : "text"}" value="${esc(given)}"${ph}${num ? ' inputmode="numeric"' : ""} autocomplete="${AUTO[k] ?? "off"}" autocapitalize="${k === "email" ? "none" : "words"}" spellcheck="false" maxlength="${k === "zip" ? 5 : k === "phone" ? 20 : k === "legal" || k === "street" ? 60 : 48}" enterkeyhint="next">`;
  }
  const hint = (k: Ask) => (k !== "legal" ? W.hint[k] : A.made !== "no" ? W.hint.legal : solo ? W.bad.legalno : W.hint.legalno) ?? "";
  const field = (k: Ask) => { const h = hint(k), t = word(k); return `<div class="dk-f" data-f="${k}">${t ? `<label${PICKS.has(k) || k === "days" ? "" : ` for="dk-${k}"`}>${esc(t)}</label>` : ""}${control(k)}<p class="dk-h" data-h>${esc(h)}</p></div>`; };
  const rowOf = (s: (typeof SCREENS)[number], i: number): string => { const r = s.rows[i].filter(shown); return r.length ? `<div class="dk-row${r.length > 1 ? " two" : ""}" data-i="${i}" data-r="${r.join(" ")}">${r.map(field).join("")}</div>` : ""; };
  /** An answer can bring a question (a first payday, once there's anybody to pay) or take one away. The rest stay as they are, the
   *  one being typed in most of all. */
  function rows(): void {
    const s = screens()[step], box = $(".dk-rows");
    s.rows.forEach((_, i) => { const was = box.querySelector<HTMLElement>(`[data-i="${i}"]`), html = rowOf(s, i), now_ = s.rows[i].filter(shown).join(" "); if ((was?.dataset.r ?? "") === now_ || was?.contains(document.activeElement)) return; if (was) { if (html) was.outerHTML = html; else was.remove(); return; }
      const after = [...box.children].find((x) => +(x as HTMLElement).dataset.i! > i); if (after) after.insertAdjacentHTML("beforebegin", html); else box.insertAdjacentHTML("beforeend", html); });
  }
  function ask(focus = true): void {
    view = "ask"; dlg.dataset.view = "ask"; dlg.classList.remove("no"); minis(); const all = screens(); step = Math.max(0, Math.min(step, all.length - 1)); const s = all[step], q = heading(s); if (skim && !trail.includes(s.id)) trail.push(s.id); const no = skim ? { i: trail.length, n: trail.length + all.filter((_, i) => i > step && lacks(i)).length } : { i: step + 1, n: all.length };
    $(".dk-left").innerHTML = `<form class="dk-form" novalidate><p class="dk-step">${esc(put(W.step, no))}</p><h2 tabindex="-1">${esc(q)}</h2>${!step && stuck ? `<p class="dk-note">${esc(W.inapp)}</p>` : ""}${W.p[s.id] ? `<p class="dk-p">${esc(W.p[s.id])}</p>` : ""}<div class="dk-rows">${s.rows.map((_, i) => rowOf(s, i)).join("")}</div>
      <div class="dk-go"><button type="submit" class="gv-btn dk-next"></button><p class="dk-on" role="status"></p></div></form>`;
    $("[data-back]").hidden = !step; const first = opener(); bring(); next(); if (focus && !small() && !PICKS.has(first)) $(`#dk-${first}`).focus({ preventScroll: true }); else $(".dk-form h2").focus({ preventScroll: true }); $(".dk-left").scrollTop = 0;
  }
  /** The first box of a screen that's still empty. */
  const opener = (): Ask => { const k0 = mineNow(); return k0.find((k) => !PICKS.has(k) && !A[k]) ?? k0[0]; };
  /** The form this screen says the most on comes to the front, and one that was just there steps back. A form by itself is there from the first question,
   *  whether it turns out to be theirs or not. */
  function bring(): void {
    const k0 = mineNow(), says = (f: Form) => [...f.reads].filter(([id, r]) => k0.some((k) => r.has(k)) && f.place.get(id)?.page === f.main).length * (seen[seen.length - 1] === f.id ? .45 : seen.includes(f.id) ? .8 : 1), best = (solo ? forms : needed()).map((f) => [says(f), f] as const).sort((x, y) => y[0] - x[0])[0];
    if (best && (best[0] > 0 || (solo && !front))) { lay(best[1]); seen = [...seen.filter((x) => x !== best[1].id), best[1].id]; } show(((document.activeElement as HTMLElement | null)?.dataset?.k as Ask | undefined) ?? opener());
  }
  const mineNow = () => (view === "ask" ? screens()[step].rows.flat().filter(shown) : []), typed = (k: Ask) => !!(A[k] ?? "").trim() && k !== "days" && k !== "year" && k !== "home" && (k !== "town" || !place.city) && k !== "role";
  /** The one button: it skips what was left empty, and says how many forms took what wasn't. */
  function next(): void {
    const ks = mineNow(), some = ks.some(typed), n = needed().filter((f) => [...f.reads].some(([id, r]) => stateOf(f.got[id]) === "ink" && ks.some((k) => typed(k) && r.has(k)))).length;
    const must = ks[0] === "kind", took1 = some && n > 0 && !solo;   // the kind of business can't be skipped: what's written on the form goes by it
    $(".dk-next").textContent = !some && !must ? W.skip : (skim ? lacking(step) < 0 : step === screens().length - 1) ? (!solo ? W.last : o.forms[0].web ? W.last0 : W.last1) : W.next; $(".dk-next").classList.toggle("gv-ghost", !some && !must); $(".dk-on").textContent = took1 ? (n === 1 ? W.on1 : put(W.on, { n })) : W.safe; $(".dk-on").classList.toggle("yes", took1);
  }
  const OTHER = /[^\u0000-\u024f\u2010-\u2026]/;
  /** What's wrong with an answer, said under it; nothing when it's empty or right. */
  function wrong(k: Ask): string {
    const v = half(A[k] ?? "").trim(); if (!v) return k === "kind" ? W.bad.kind : ""; if (OTHER.test(v)) return W.latin;
    switch (k) { case "who": return personName(v).given ? "" : W.bad.who; case "zip": return /^\d{5}$/.test(v) ? "" : W.bad.zip; case "phone": return /^\(\d{3}\) \d{3}-\d{4}$/.test(tel(v)) ? "" : W.bad.phone; case "sqft": return whole(v, true) ? "" : W.bad.sqft; case "seats": case "people": return whole(v) ? "" : W.bad.count; case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && !fixEmail(v)?.sure ? "" : W.bad.email; case "street": return /\bp\.?\s*o\.?\s*box\b/i.test(v) ? W.bad.box : ""; default: return ""; }
  }
  const tell = (k: Ask, t: string) => { const f = dlg.querySelector<HTMLElement>(`[data-f="${k}"]`); if (!f) return; f.classList.toggle("bad", !!t); f.querySelector("[data-h]")!.textContent = t || hint(k); f.querySelector("input,select")?.setAttribute("aria-invalid", String(!!t)); };

  /** An answer changed: the forms that read it are written again, the one in front first, and the ones that took it stir. */
  let later = 0; const turned = new Set<Ask>();
  function changed(k: Ask): void {
    if (k === "kind") sort(); turned.add(k); const touches = (f: Form) => turned.has("kind") || [...f.reads.values()].some((r) => [...turned].some((x) => r.has(x))), again = (f: Form) => { const was = Object.keys(f.val).length; fill(f); ink(f); if (Object.keys(f.val).length > was) stir(f); };
    const now1 = front && touches(front) ? front : null; if (now1) again(now1); if (view === "ask" && eye) { const id = front && lineOf(front, k); if (id && front!.place.get(id)!.page === page) eye = { id, how: eye.how, say: A[k] }; } look(); clearTimeout(later);
    // (the form in front may be another by then: an answer it doesn't ask for brings the one that does)
    later = window.setTimeout(() => { for (const f of forms) if (f !== now1 && touches(f)) again(f); turned.clear(); look(); next(); keep(); }, 90); next();
  }
  /** Which kind of business it is, once they've said: what the form asks, and what's written on it, go by it. */
  function sort(): void { kind = kinds[A.kind ?? ""] ?? kinds[sorts[0]]; asks = needsOf(o.forms[0].id, (a) => new Facts(a, kind, place, today), yr); for (const f of forms) f.reads = readsOf(f.id, (a) => new Facts(a, kind, place, today)); }
  function stir(f: Form): void { const t = dlg.querySelector<HTMLElement>(`.dk-th[data-f="${f.id}"]`); if (!t || calm()) return; t.classList.remove("hit"); void t.offsetWidth; t.classList.add("hit"); }
  const settle = () => { clearTimeout(later); for (const f of forms) { fill(f); ink(f); } turned.clear(); keep(); };

  /* ---------------------------------------------------------------- the end: every form on the table */
  /** "Articles of Organization (California LLC)": under its picture, in its own state's plan, the first part says it. */
  const brief = (s: string) => s.replace(/\s*[(\uff08][^()\uff08\uff09]*LLC[)\uff09]$/, "");
  const papers = () => needed().filter((f) => !f.pack.o), webs = () => needed().filter((f) => f.pack.o), landed = () => needed().reduce((n, f) => n + new Set(f.ink.filter((i) => !f.pack.o || i.t !== "N/A").map((i) => i.id)).size, 0), said = () => SCREENS.flatMap((s) => s.rows.flat()).filter((k) => typed(k) && shown(k)).length;
  function end(): void {
    settle(); if (solo) return form(forms[0]); view = "end"; dlg.dataset.view = "end"; $("[data-back]").hidden = true; const all = needed(), paged = papers(), n = paged.length, web = webs(), not = (h: string, list: Form[]) => (list.length ? `<p class="dk-not"><b>${esc(h)}</b> ${list.map((f) => `${esc(f.name)}. ${esc(why(f))}`).join(" ")}</p>` : "");
    const table = (list: Form[], at0: number) => `<div class="dk-table">${list.map((f, i) => { const l = left(f); return `<button type="button" class="dk-card" data-f="${f.id}" style="--i:${at0 + i}"><span class="dk-mini">${paper(f, f.main)}</span><b>${esc(brief(f.name))}</b><small class="${l ? "" : "ok"}">${esc(l ? (l === 1 ? W.left1 : put(W.left, { n: l })) : others(f) ? W.yours : f.pack.o ? W.webok : W.ready)}</small></button>`; }).join("")}</div>`;
    $(".dk-end").innerHTML = `<header><h2 tabindex="-1">${esc(n === 1 ? W.end1 : put(W.end, { n }))}</h2><p>${esc(put(W.endp, { a: said(), m: landed() }))}</p><div class="dk-acts"><button type="button" class="gv-btn" data-all${stuck && wechat ? " disabled" : ""}>${esc(n === 1 ? W.save1 : put(W.saveall, { n }))}</button>${sends ? `<button type="button" class="gv-btn gv-ghost" data-out>${esc(n === 1 ? W.send1 : W.send)}</button>` : ""}<a class="gv-btn gv-ghost" data-go href="${esc(o.hire)}">${esc(W.hire)}</a></div>${stuck ? `<p class="dk-note">${esc(W.wechat)}</p>` : ""}<p class="dk-say" role="status">${esc(W.odelia)}</p></header>
      ${table(paged, 0)}${web.length ? `<section class="dk-web"><h3>${esc(web.length === 1 ? W.web1 : put(W.web, { n: web.length }))}</h3><p class="dk-p">${esc(W.webp)}</p>${table(web, n)}</section>` : ""}
      ${not(W.notfor, forms.filter((f) => f.out && f.out !== "soon"))}${not(W.notyet, forms.filter((f) => f.out === "soon"))}${tail()}`;
    for (const f of all) ink(f); minis(); $(".dk-end h2").focus({ preventScroll: true }); $(".dk-end").scrollTop = 0;
  }

  const tail = () => `<div class="dk-tail"><button type="button" class="dk-text" data-share>${esc(W.share)}</button><button type="button" class="dk-text" data-edit>${esc(W.edit)}</button><button type="button" class="dk-text" data-clear>${esc(W.clear)}</button></div>`;
  /** After a form by itself, the rest of what their store files, with the way to it: counted when their city has a plan. */
  async function rest(): Promise<void> {
    const f = facts(), r = await o.one!.rest(A.kind ?? "", f.city, f.st).catch(() => ({ href: "/plan" }) as Awaited<ReturnType<One["rest"]>>), box = dlg.querySelector<HTMLElement>(".dk-rest"); if (!box) return;
    box.innerHTML = `<h3>${esc(W.rest)}</h3><p>${esc(r.n && r.k && r.c ? put(r.m ? (r.m === 1 ? W.restm1 : W.restm) : W.restn, { k: r.k, c: r.c, n: r.n, m: r.m ?? 0 }) : r.c ? put(W.restc, { c: r.c }) : W.rest0)}</p><a class="gv-btn gv-ghost" data-rest href="${esc(r.href)}">${esc(r.m ? W.restgo : W.restgo0)}</a>`;
  }

  /** The small sheets are the page itself, shrunk to the width the screen gives them: a plan's eight fit a 320-pixel phone. */
  const minis = () => { const s = dlg.querySelector<HTMLElement>(".dk-shelf"), n = s?.querySelectorAll(".dk-th:not([hidden])").length ?? 0, room = s?.clientWidth ?? 0, css = s && getComputedStyle(s); if (s && css && room && n) s.style.setProperty("--t", Math.min(small() ? 38 : 58, (room - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - (parseFloat(css.columnGap) || 0) * (n - 1)) / n).toFixed(2)); for (const m of dlg.querySelectorAll<HTMLElement>(".dk-mini")) { const p = forms.find((f) => f.id === (m.parentElement as HTMLElement).dataset.f)!.pack.p[+m.querySelector<HTMLElement>(".dk-pg")!.dataset.n!]; m.style.setProperty("--s", String(Math.min(m.clientWidth / p.w, m.clientHeight / p.h))); } };

  /** Nothing is filed in the name of a company that isn't formed yet, and the IRS says so of its number ("Form your entity first", irs.gov): the
   *  state's own paper comes first, and it's one of ours in most of the states we work in. A plan has it among its forms. */
  const first = (): string => {
    if (A.made !== "no" || forming) return ""; const f = facts(), id = formsIt(f.home);
    return `<section class="dk-first"><h3>${esc(W.first)}</h3><p>${esc(f.co ? put(W.firstp, { c: f.co }) : W.firstp0)}</p>${id ? `<a class="gv-btn gv-ghost" data-state href="${esc(o.one!.form(id))}">${esc(sheets.includes(id) ? W.firstgo0 : W.firstgo)}</a>` : ""}</section>`;
  };

  /* ---------------------------------------------------------------- one form: what's left on it */
  function form(f: Form): void {
    view = "form"; dlg.dataset.view = "form"; $("[data-back]").hidden = false; const by = (s: string) => [...f.line.values()].filter((l) => stateIn(f, l.i) === s), field = (l: L, v: string) => {
      const n = `data-o="${esc(l.i)}"`, t = say(l.q), h = l.h ? `<small>${esc(say(l.h))}</small>` : "", opts = l.p ?? [];
      const c = l.as === "pick" ? (opts.length < 4 && opts.map((p) => p[1]).join("").length < 40 ? `<div class="dk-pick" role="radiogroup" aria-label="${esc(t)}" ${n}>${opts.map((p) => `<button type="button" role="radio" aria-checked="${v === p[0]}" data-v="${esc(p[0])}">${esc(say(p.slice(1)))}</button>`).join("")}</div>` : `<span class="dk-sel"><select ${n}><option value=""></option>${opts.map((p) => `<option value="${esc(p[0])}"${v === p[0] ? " selected" : ""}>${esc(say(p.slice(1)))}</option>`).join("")}</select></span>`)
        : l.as === "date" ? `<input type="date" ${n} value="${esc(v.replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$1-$2"))}">` : `<input type="${l.as === "tel" ? "tel" : "text"}"${l.as === "number" ? ' inputmode="numeric"' : ""} ${n} value="${esc(v)}" autocomplete="off" spellcheck="false" maxlength="200">`;
      return `<div class="dk-f" data-l="${esc(l.i)}"><label>${esc(t)}${h}</label>${c}</div>`; };
    const mine = [...f.line.values()].filter((l) => ["own", "wait"].includes(stateIn(f, l.i)) || (own[`${f.id}.${l.i}`] !== undefined && stateOf(f.got[l.i]) !== "usual")), usual = [...f.line.values()].filter((l) => stateOf(f.got[l.i]) === "usual"), hand = [...new Set([...by("hand").map((l) => say(l.q)), ...bareOf(f, "pen")])], pro = by("pro").length, checks = bareOf(f, "pro"), mineToWrite = bareOf(f, "self"), soon = [...new Set([...by("later").map((l) => bare(f.got[l.i]!)), ...(bareOf(f, "ein").length ? ["ein"] : [])])];
    // a filing made on the agency's site is copied there, answer by answer: that comes first, and the sheet can be saved too
    const web = !!f.pack.o, d = f.pack.d ?? {}, says = f.to.how.toLowerCase(), said1 = (x?: string) => !x || says.includes(x.toLowerCase());
    // where a signed paper is sent, when the sentence on how it's filed doesn't already say
    const sent = [!said1(d.e) && put(W.toe, { to: d.e! }), !said1(d.f?.slice(-4)) && put(W.tof, { to: d.f! }), !said1(/\d{5}(?=(?:-\d{4})?$)/.exec(d.m ?? "")?.[0]) && put(W.tom, { to: d.m! }), d.t && say(d.t)].filter((x): x is string => !!x);
    const fee = `<p>${[f.to.how, put(W.fee, { f: f.to.fee }), ...sent].map(esc).join("<br>")}</p>`;
    dlg.classList.toggle("no", solo && !!f.out);   // the paper steps back: it isn't the one they need
    if (solo && f.out) { $(".dk-left").innerHTML = `<div class="dk-one"><h2 tabindex="-1">${esc(f.out === "soon" ? W.notyet : W.notfor)}</h2><p class="dk-p">${esc(why(f))}</p>${f.out === "soon" ? `<section><h3>${esc(W.goes)}</h3><p>${esc(f.to.how)}<br>${esc(put(W.fee, { f: f.to.fee }))}</p><a class="dk-text" data-site href="${esc(f.to.url)}" target="_blank" rel="noopener">${esc(W.site)}</a></section>` : ""}<section class="dk-rest"></section>${tail()}</div>`; eye = null; look(false); $(".dk-one h2").focus({ preventScroll: true }); void rest(); return; }
    const more = left(f), top = solo && !web ? [W.end1, put(landed() === 1 ? W.endp1 : W.endp, { a: said(), m: landed() }) + (more ? put(more === 1 ? W.also1 : W.also, { n: more }) : "")] : [f.name, f.by];
    $(".dk-left").innerHTML = `<div class="dk-one"><h2 tabindex="-1">${esc(top[0])}</h2><p class="dk-p">${esc(top[1])}</p><div class="dk-go">${web ? `<a class="gv-btn" data-site href="${esc(f.to.url)}" target="_blank" rel="noopener">${esc(W.website)}</a>` : ""}<button type="button" class="gv-btn${web ? " gv-ghost" : ""}" data-save${stuck && wechat ? " disabled" : ""}>${esc(web ? W.websave : W.save1)}</button>${sends && !web ? `<button type="button" class="gv-btn gv-ghost" data-out>${esc(W.send1)}</button>` : ""}${solo ? `<button type="button" class="gv-btn gv-ghost" data-go>${esc(W.hire1)}</button>` : ""}</div>${solo ? `<p class="dk-say" role="status">${esc(W.odelia1)}</p>` : ""}${stuck && !web ? `<p class="dk-note">${esc(W.wechat)}</p>` : ""}
      ${solo ? first() : ""}
      ${web ? `<section><h3>${esc(W.webans)}</h3><p class="dk-p">${esc(W.webtap)}</p><ul class="dk-copies"></ul></section>` : ""}
      ${mine.length ? `<section><h3>${esc(W.mine)}</h3>${mine.map((l) => field(l, own[`${f.id}.${l.i}`] ?? "")).join("")}</section>` : ""}
      ${usual.length ? `<section><header><h3>${esc(W.usual)}</h3>${usual.length > 1 ? `<button type="button" class="dk-text" data-useall>${esc(put(W.useall, { n: usual.length }))}</button>` : ""}</header><ul>${usual.map((l) => { const on = took.has(`${f.id}.${l.i}`), v = bare(f.got[l.i]!), p = l.p?.find((q) => q[0] === v); return `<li data-l="${esc(l.i)}"><span>${esc(say(l.q))}<b>${esc(p ? say(p.slice(1)) : v)}</b>${l.as === "hand" && l.h ? `<small>${esc(say(l.h))}</small>` : ""}</span><button type="button" class="dk-use" aria-pressed="${on}" data-use="${esc(l.i)}">${esc(on ? W.used : W.use)}</button></li>`; }).join("")}</ul></section>` : ""}
      ${mineToWrite.length ? `<section><h3>${esc(W.self)}</h3><p>${mineToWrite.map(esc).join("<br>")}</p><p class="dk-p">${esc(W.selfp)}</p></section>` : ""}
      ${soon.length ? `<section><h3>${esc(W.later)}</h3><p>${soon.map((x) => esc(W.laters[x])).join("<br>")}</p></section>` : ""}
      ${web ? (hand.length ? `<section><h3>${esc(W.webpen)}</h3><p>${hand.map(esc).join("<br>")}</p><p class="dk-p">${esc(W.penp)}</p></section>` : "") : `<section><h3>${esc(W.pen)}</h3><p>${hand.map(esc).join("<br>")}${hand.length ? "<br>" : ""}${esc(W.sign)}</p>${hand.length ? `<p class="dk-p">${esc(W.penp)}</p>` : ""}</section>`}
      ${pro || checks.length ? `<section><h3>${esc(W.pro)}</h3><p>${[...(pro ? [pro === 1 ? W.prop1 : put(W.prop, { n: pro })] : []), ...checks].map(esc).join("<br>")}</p></section>` : ""}
      <section><h3>${esc(W.goes)}</h3>${fee}${web ? "" : `<a class="dk-text" data-site href="${esc(f.to.url)}" target="_blank" rel="noopener">${esc(W.site)}</a>${f.to.online ? `<p class="dk-p">${esc(W.copyp)}</p><ul class="dk-copies"></ul>` : ""}`}</section>${solo ? `<section class="dk-rest"></section>${tail()}` : ""}</div>`;
    eye = null; lay(f); turn(); look(false); copies(); $(".dk-one h2").focus({ preventScroll: true }); $(".dk-left").scrollTop = 0; if (solo) void rest(); else o.track("once_form", { form: f.id });
  }
  /** What an agency's own website asks for, in the form's order (a cover sheet is only for the mail): each answer a tap from being
   *  pasted there. What the form leaves out in words ("None") isn't one. */
  function copies(): void { const f = front!, u = dlg.querySelector(".dk-copies"), at = (l: L) => { const a = f.place.get(l.i); return a ? a.page * 1e6 + Math.round(a.y / 5) * 1e3 + a.x : 9e9; }; if (u) u.innerHTML = [...f.line.values()].filter((l) => f.val[l.i] && !l.v && !/^(?:none|n\/a)$/i.test(f.val[l.i])).sort((a, b) => at(a) - at(b)).map((l) => `<li><button type="button" class="dk-copy" data-copy="${esc(l.i)}"><span>${esc(say(l.q))}<b>${esc(f.val[l.i])}</b></span><i>${COPY}</i></button></li>`).join(""); }
  function turn(): void { const t = $(".dk-turn"), f = front!; t.hidden = view !== "form" || f.pages.length < 2; if (t.hidden) return; const i = f.pages.indexOf(page); t.querySelector("span")!.textContent = put(W.page, { i: i + 1, n: f.pages.length }); t.querySelector<HTMLButtonElement>("[data-t='-1']")!.disabled = i < 1; t.querySelector<HTMLButtonElement>("[data-t='1']")!.disabled = i >= f.pages.length - 1; }
  const goTo = (id: string, say?: null) => { const a = front!.place.get(id); if (!a) return; lay(front!, a.page); eye = { id, how: small() ? "close" : "wide", say }; turn(); requestAnimationFrame(() => look()); };

  /* ---------------------------------------------------------------- saving */
  let lib: Promise<Pdf> | null = null; const pdf = () => (lib ??= new Promise<Pdf>((ok, no) => { const s = document.createElement("script"), got = () => (window as { placettaPdf?: Pdf }).placettaPdf; if (got()) return ok(got()!); s.src = "/desk-pdf.js"; s.onload = () => (got() ? ok(got()!) : no(new Error("pdf"))); s.onerror = () => { lib = null; no(new Error("pdf")); }; document.head.append(s); }));
  const plain = (s: string) => { const t = s.normalize("NFD").replace(/[^A-Za-z0-9 ,.()$_-]+/g, " ").replace(/\s+/g, " ").trim(); const u = t.length > 60 ? t.replace(/ \([^()]*\)$/, "") : t; return u.length > 60 ? u.replace(/^(.{40,60}) .*$/, "$1") : u; }, whose = () => plain(facts().brand) || "Placetta";
  async function bytes(f: Form): Promise<Uint8Array> { if (f.pack.o) { const p = await pdf(); return p.fill(f.how, await p.sheet(f.pack.p, f.pack.o), f.val); } const [p, r] = await Promise.all([pdf(), fetch(f.pack.f)]); if (!r.ok) throw new Error(String(r.status)); return p.fill(f.how, new Uint8Array(await r.arrayBuffer()), f.val); }
  function hand(name: string, data: Uint8Array, type: string): void { const u = URL.createObjectURL(new Blob([data as BlobPart], { type })), a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
  async function save(b: HTMLButtonElement, list: Form[]): Promise<void> {
    const was = b.textContent; b.disabled = true; b.textContent = W.saving; settle();
    try {
      if (list.length === 1) hand(`${whose()} - ${plain(list[0].pack.t)}${list[0].pack.o ? " answers" : ""}.pdf`, await bytes(list[0]), "application/pdf");
      else { const files: { name: string; bytes: Uint8Array }[] = []; for (const [i, f] of list.entries()) files.push({ name: `${i + 1} ${plain(f.pack.t)}.pdf`, bytes: await bytes(f) }); hand(whose() + " forms.zip", (await pdf()).zip(files), "application/zip"); }
      b.textContent = W.saved; o.track("once_saved", { forms: list.length, lines: list.reduce((n, f) => n + Object.keys(f.val).length, 0) }); after();
    } catch { b.textContent = W.fail; } setTimeout(() => { b.disabled = false; b.textContent = was; }, 2600);
  }
  /** With the files in hand: what comes next, and a way to tell somebody. */
  const after = () => { const p = dlg.querySelector(".dk-say"), lead = !solo && A.made === "no" ? needed().find((f) => f.id === formsIt(facts().home)) : undefined, what = solo ? (A.made === "no" && !forming ? W.done2 : W.done1) : lead ? put(W.done3, { f: brief(lead.name) }) : W.done; if (p && (solo || view === "end")) p.innerHTML = `${esc(what)} <button type="button" class="dk-text" data-share>${esc(W.share)}</button>`; };
  /** On a phone the PDFs themselves go to another app: mail, WeChat, a printer, Files. A browser opens that sheet only shortly
   *  after a press, so when writing them took too long they're kept, and the next press sends them. */
  let ready: { key: string; files: File[] } | null = null;
  async function send(b: HTMLButtonElement, list: Form[]): Promise<void> {
    const was = list.length === 1 ? W.send1 : W.send; settle(); const key = JSON.stringify(list.map((f) => [f.id, f.val]));
    try {
      if (ready?.key !== key) { b.disabled = true; b.textContent = W.saving; const files: File[] = []; for (const [i, f] of list.entries()) files.push(new File([(await bytes(f)) as BlobPart], `${list.length === 1 ? whose() + " -" : i + 1} ${plain(f.pack.t)}.pdf`, { type: "application/pdf" })); ready = { key, files }; b.disabled = false; }
    } catch { b.textContent = W.fail; setTimeout(() => { b.disabled = false; b.textContent = was; }, 2600); return; }
    try { await navigator.share({ files: ready.files }); b.textContent = was; o.track("once_sent", { forms: list.length }); after(); } catch (e) { b.textContent = (e as Error).name === "NotAllowedError" ? W.sendnow : was; }
  }

  /* ---------------------------------------------------------------- hands on it */
  dlg.addEventListener("click", (e) => {
    const t = e.target as HTMLElement, b = t.closest<HTMLElement>("button,a"); if (!b) { if (t.closest(".dk-stage")) touch(e); return; }
    if (b.dataset.shut !== undefined) return shut(); if (b.dataset.again !== undefined) { gone(); return open(o); }
    if (b.dataset.back !== undefined) { skim = false; if (view === "form") { if (!solo) return end(); step = 99; return ask(); } step--; return ask(); }
    if (b.classList.contains("dk-th")) { const f = forms.find((x) => x.id === b.dataset.f)!; lay(f); eye = null; look(); return; }
    if (b.classList.contains("dk-card")) return form(forms.find((x) => x.id === b.dataset.f)!);
    if (b.dataset.t) { const f = front!, n = f.pages[f.pages.indexOf(page) + +b.dataset.t]; if (n === undefined) return; eye = null; lay(f, n); turn(); return; }
    if (b.dataset.all !== undefined) { void save(b as HTMLButtonElement, papers()); return; } if (b.dataset.save !== undefined) { void save(b as HTMLButtonElement, [front!]); return; } if (b.dataset.out !== undefined) { void send(b as HTMLButtonElement, view === "form" ? [front!] : papers()); return; }
    if (b.dataset.site !== undefined) { o.track("once_site", { form: front!.id }); return; }
    if (b.dataset.copy) { const id = b.dataset.copy, i = b.querySelector("i")!; void copy(front!.val[id]).then((ok) => { if (!ok) return; i.textContent = W.copied1; setTimeout(() => { i.innerHTML = COPY; }, 1500); }); goTo(id, null); return; }
    if (b.dataset.edit !== undefined) { step = 0; seen = []; skim = false; return ask(); } if (b.dataset.go !== undefined) { settle(); o.track("once_hire"); const f = facts(); o.hired({ kind, place: solo ? { city: f.city, st: f.st, state: stateName(f.st), county: String(f.county ?? "") } : place, a: A, own, took: [...took] }, f.at); return; }
    if (b.dataset.rest !== undefined || b.dataset.state !== undefined) { settle(); o.track(b.dataset.state !== undefined ? "once_first" : "once_rest"); return; }
    if (b.dataset.clear !== undefined) { try { localStorage.removeItem(KEY); } catch { /* nothing kept */ } A = forming ? { made: "no" } : {}; own = {}; took = new Set(); step = 0; seen = []; if (bykind) sort(); for (const f of forms) { fill(f); ink(f); } return ask(); }
    if (b.dataset.share !== undefined) { const x = `${solo ? put(forms[0].pack.o ? W.sharet0 : W.sharet1, { f: forms[0].name }) : put(W.sharet, { n: papers().length })} ${o.link}`; o.track("once_shared"); if (navigator.share && matchMedia("(pointer: coarse)").matches) navigator.share({ text: x }).catch(() => undefined); else void copy(x).then((ok) => { if (ok) b.textContent = W.copied; }); return; }
    if (b.dataset.use) { const k = `${front!.id}.${b.dataset.use}`; if (took.has(k)) took.delete(k); else took.add(k); fill(front!); ink(front!); copies(); keep(); b.setAttribute("aria-pressed", String(took.has(k))); b.textContent = took.has(k) ? W.used : W.use; goTo(b.dataset.use); return; }
    if (b.dataset.useall !== undefined) { const f = front!; for (const l of f.line.values()) if (stateOf(f.got[l.i]) === "usual") took.add(`${f.id}.${l.i}`); fill(f); ink(f); copies(); keep(); for (const x of dlg.querySelectorAll<HTMLElement>("[data-use]")) { x.setAttribute("aria-pressed", "true"); x.textContent = W.used; } return; }
    const pick = b.closest<HTMLElement>(".dk-pick"), days = b.closest<HTMLElement>(".dk-days");
    if (days) { const d = b.dataset.d!, had = A.days ?? "0123456", to = had.includes(d) ? had.replace(d, "") : [...had, d].sort().join(""); if (!to) return; A.days = to; b.setAttribute("aria-pressed", String(to.includes(d))); return changed("days"); }
    if (pick) { for (const x of pick.querySelectorAll("button")) x.setAttribute("aria-checked", String(x === b)); if (pick.dataset.o) return theirs(pick.dataset.o, b.dataset.v!); const k = pick.dataset.k as Ask, before = mineNow(); A[k] = b.dataset.v!; changed(k); rows(); const l = dlg.querySelector('[data-f="legal"] label'); if (k === "made" && l) { l.textContent = word("legal"); tell("legal", ""); } const more = mineNow().find((x) => !before.includes(x)); if (more && !PICKS.has(more) && !small()) $(`#dk-${more}`).focus({ preventScroll: true }); show(k); }
  });
  function theirs(id: string, v: string): void { const f = front!; own[`${f.id}.${id}`] = v; if (!v.trim()) delete own[`${f.id}.${id}`]; fill(f); ink(f); copies(); keep(); look(); }
  dlg.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement; if (t.dataset.o) { theirs(t.dataset.o, t.type === "date" ? us(t.value) : t.value); goTo(t.dataset.o); return; } const k = t.dataset.k as Ask; if (!k) return;
    A[k] = t.value; if (dlg.querySelector(`[data-f="${k}"]`)?.classList.contains("bad")) tell(k, wrong(k)); changed(k); rows();
  });
  dlg.addEventListener("focusin", (e) => { const t = e.target as HTMLElement; if (t.dataset?.o) goTo(t.dataset.o); else if (t.dataset?.k && view === "ask") show(t.dataset.k as Ask); });
  dlg.addEventListener("focusout", (e) => { const t = e.target as HTMLInputElement, k = t.dataset?.k as Ask; if (!k || t.tagName !== "INPUT" || view !== "ask") return; if (k === "email" && t.value.trim()) t.value = A.email = tidyEmail(t.value); if (k === "legal" && A.made === "no" && t.value.trim() && !/\b(l\.?l\.?c\.?|l\.?c\.?|limited liability co(?:mpany)?\.?)$/i.test(t.value.trim())) { t.value = A.legal = `${t.value.trim().replace(/[,.]$/, "")} LLC`; changed(k); } if (k === "brand") o.named(t.value.trim()); tell(k, wrong(k)); });
  dlg.addEventListener("submit", (e) => { e.preventDefault(); const bad = mineNow().filter((k) => { const w = wrong(k); tell(k, w); return w; }); if (bad.length) { $(`#dk-${bad[0]}`).focus(); return; } const s = screens(); o.track("once_step", { step: s[step].id, some: mineNow().some(typed) }); (document.activeElement as HTMLElement | null)?.blur?.(); const on = skim ? lacking(step) : step + 1; if (on < 0 || on >= s.length) { void finish(); return; } step = on; ask(); });
  /** Quick fingers on a slow line: the last answer can come before the last form does. */
  async function finish(): Promise<void> {
    const b = $<HTMLButtonElement>(".dk-next"); if (forms.length < o.forms.length) { b.disabled = true; b.textContent = W.load; try { await all; } catch { return; } if (!dlg.isConnected) return; }
    settle(); o.track("once_done", { forms: needed().length, answers: said(), places: landed() }); end();
  }
  dlg.addEventListener("keydown", (e) => { const t = e.target as HTMLElement; if (e.key === "Enter" && t.tagName === "INPUT" && view === "ask") { const all = [...dlg.querySelectorAll<HTMLElement>(".dk-form input")], n = all[all.indexOf(t) + 1]; if (n) { e.preventDefault(); n.focus(); } } else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && t.getAttribute("role") === "radio") { const g = [...t.parentElement!.querySelectorAll<HTMLElement>("button")], n = g[g.indexOf(t) + (e.key === "ArrowRight" ? 1 : -1)]; if (n) { e.preventDefault(); n.focus(); } } });
  /** A line touched on the form: the question that writes it, or its own box beside the form. */
  function touch(e: MouseEvent): void {
    const f = front, s = $(".dk-stage").querySelector<HTMLElement>(".dk-pg:not(.gone)"); if (!f || !s) return; const r = s.getBoundingClientRect(), k = r.width / f.pack.p[page].w, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, near = 5 / k;
    const hit = [...f.place].filter(([, a]) => a && a.page === page && x > a.x - near && x < a.x + a.w + near && y > a.y - near && y < a.y + a.h + near).sort((p, q) => p[1]!.w * p[1]!.h - q[1]!.w * q[1]!.h)[0]; if (!hit) return; const id = hit[0], c = dlg.querySelector<HTMLElement>(`[data-o="${CSS.escape(id)}"]`);
    if (view === "form" && c) { (c.querySelector<HTMLElement>("button") ?? c).focus(); c.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); return; }
    const asked = f.reads.get(id); if (!asked?.size) return; const i = screens().findIndex((q) => q.rows.flat().some((q2) => shown(q2) && asked.has(q2) && !["made", "days"].includes(q2))); if (i >= 0) { step = i; ask(false); const k2 = mineNow().find((q) => asked.has(q)); if (k2 && !PICKS.has(k2)) $(`#dk-${k2}`).focus({ preventScroll: true }); }
  }

  /* ---------------------------------------------------------------- and up it comes */
  let all: Promise<unknown> = Promise.resolve(), due = false; const order = o.forms.map((x) => x.id);
  /** A form is here: its small sheet takes its place on the shelf, with whatever's been typed by now on it. */
  function come(p: Pack, x: Given): void {
    if (!dlg.isConnected) return; const f = made(p, x), t = dlg.querySelector<HTMLElement>(`.dk-th[data-f="${f.id}"]`); forms.push(f); forms.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)); fill(f);
    if (t) { const q = f.pack.p[f.main]; t.style.setProperty("--w", String(q.w)); t.style.setProperty("--h", String(q.h)); t.innerHTML = paper(f, f.main); } ink(f); if (dlg.dataset.view === "ask") { next(); if (due && !front) bring(); }
  }
  (async () => {
    const d = await get<Data>(INDEX); if (!dlg.isConnected) return; W = d.w[o.lang]; ({ kinds, places, q: sheets } = d); place = o.one?.at ?? places[o.city]; kind = kinds[o.kind]; dlg.setAttribute("aria-label", solo ? o.forms[0].name : W.title); dlg.classList.toggle("solo", o.forms.length === 1);
    if (solo) {   // the form itself comes first: who sends it in, and whether the kind of business changes a word of it
      const x = o.forms[0], p = await sure(x), ids = p.l.map((l) => l.i); if (!dlg.isConnected) return; yr = p.yr; sorts = Object.keys(kinds).filter((s) => s in p.k); kind = kinds[sorts[0]];
      bykind = byKind(x.id, sorts.map((s) => [kinds[s], p.k[s]]), place, ids); forming = notFor(x.id, new Facts({ made: "yes" }, kind, place, today)) === "made";
    }
    recall(); if (forming) { before = A.made; A.made = "no"; } if (!A.brand && o.name && !OTHER.test(o.name)) A.brand = o.name;
    // the questions are known before the forms are here, so the first is asked at once and the forms come in behind it
    // (a question only an agency's site asks makes nobody's list longer: it's asked beside that sheet)
    if (solo) sort(); else for (const x of o.forms) if (!x.web) { const make = (a: Answers) => new Facts(a, kind, place, today); for (const r of x.yr ? [needsOf(x.id, make, x.yr)] : readsOf(x.id, make).values()) for (const k of r) asks.add(k); }
    dlg.innerHTML = `<header class="dk-top"><button type="button" class="dk-ic" data-back aria-label="${esc(W.back)}" hidden>${LEFT}</button><p>${esc(solo ? o.forms[0].name : W.title)}</p><button type="button" class="dk-ic" data-shut aria-label="${esc(W.close)}">${X}</button></header><div class="dk-left"></div><div class="dk-desk" aria-hidden="true"><div class="dk-stage"><p class="dk-get">${esc(W.load)}</p></div><div class="dk-turn" hidden><button type="button" data-t="-1" tabindex="-1">${LEFT}</button><span></span><button type="button" data-t="1" tabindex="-1">${RIGHT}</button></div><p class="dk-cap"></p><div class="dk-shelf">${order.map((id) => `<button type="button" class="dk-th" tabindex="-1" data-f="${id}"></button>`).join("")}</div></div><section class="dk-end"></section>`;
    o.track("once_open", { forms: order.length, ...(solo ? { form: order[0] } : {}) });
    // somebody who's been here before starts where they were: at their forms, or, on a form by itself, at the first thing it asks that they haven't said
    const from = solo ? lacking() : 0; step = Math.max(0, from); skim = solo;
    const back = solo ? from < 0 : SCREENS.flatMap((s) => s.rows.flat()).filter((k) => typed(k) && k !== "brand").length > 5; if (back) dlg.insertAdjacentHTML("beforeend", '<div class="dk-wait"><i></i></div>');
    if (o.from) seen = order.filter((id) => id !== o.from); if (!back) ask(); fit(); all = Promise.all(o.forms.map((x) => sure(x).then((p) => come(p, x))));
    if (back) { await all; dlg.querySelector(".dk-wait")?.remove(); return end(); } await Promise.race([all, new Promise((r) => setTimeout(r, 350))]); due = true; if (!front && view === "ask") bring(); await all; minis();
  })().catch(() => { if (!dlg.isConnected) return; const w = W ?? ({ fail: "The forms didn't load.", again: "Try again", close: "Close" } as unknown as Words); dlg.innerHTML = `<div class="dk-wait"><p>${esc(w.fail)}</p><button type="button" class="gv-btn" data-again>${esc(w.again)}</button><button type="button" class="dk-text" data-shut>${esc(w.close)}</button></div>`; });
}
/** One form by itself, by its name: what the plan would have said of it, and where it's taken. Nothing, when it isn't one of ours to fill in; and when it is and doesn't load, that's thrown. */
async function one(id: string, lang: Opening["lang"]): Promise<{ form: Given; at: Place } | null> {
  const d = await get<Data>(INDEX), web = d.q.includes(id); if (!web && !d.o.includes(id)) return null; const p = await sure({ id, web }), i = lang === "en" ? 0 : lang === "zh" ? 1 : 2, say = (s: Said) => s[i] ?? s[1] ?? s[0];
  return { form: { id: p.i, name: say(p.n.t), by: say(p.n.a), how: say(p.n.m), fee: say(p.n.c), url: p.n.u, online: !!p.n.on, web }, at: p.at };
}
/** peek: what stands on a form now, every page of it, for the test that holds the saved file to it (scripts/once-page-test.mjs). */
const live = { open, one, close: (): void => undefined, warm: (list: { id: string; web?: boolean }[]): void => { for (const x of list) packOf(x).catch(() => undefined); }, peek: (_id: string): Ink[] => [] };
(window as { placettaOnce?: typeof live }).placettaOnce = live; get<Data>(INDEX).catch(() => undefined);
