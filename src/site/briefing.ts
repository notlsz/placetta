/* The executive briefing at the end of /permission-ontology (the founder, 2026-12-31: "make this section 100x better"). It used to be
   four boxes to fill in and a promise. Now the promise is kept on the page: somebody types where they're going next, any business in
   any place, and the briefing writes itself, with the authorities over it, what each asks and charges, and the order to act in, while
   that city lights up behind it, a part for every permission. An address takes it away as a PDF and asks for the working session.

   The reader of the line is the one behind /ask (ask-engine.ts, its own thread), fetched when somebody is about to type. What is typed
   goes nowhere until the button is pressed; then site/ontology.js sends the one row the form always sent.
   Without JavaScript, WebGL or motion the paper is still there, for the page's own example (scripts/seo/ontology.mjs writes it). */
import type { Answer } from "./ask-engine";
import type { AskRow } from "../ask";
import { kindOf, signOf } from "./askPlaces";
import { CityView } from "./cityView";

const R = document.querySelector<HTMLElement>("[data-bf]"); if (R) start(R);
type Words = { one: string[]; many: string[]; fees: string; forYou: string; forC: string; more: string; confirm: string; none: string; open: string; days: string[]; parts: string[]; free: string; pdf: Record<string, string>; ready: string };
type Row = { name: string; by: string; fee: string; takes: string; sure: boolean; url: string; read: string };

function start(R: HTMLElement): void {
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => R.querySelector<T>(q)!, form = $<HTMLFormElement>("[data-brief]"), box = form.elements.namedItem("next") as HTMLInputElement, mail = form.elements.namedItem("email") as HTMLInputElement, w = JSON.parse(R.dataset.bfw!) as Words, zh = document.documentElement.lang.startsWith("zh"), hant = document.documentElement.lang === "zh-Hant", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = (s: string) => { const d = (window as unknown as { PlacettaHant?: { to?(s: string): string } }).PlacettaHant; return hant && d?.to ? d.to(s) : s; }, put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m)), bi = (b?: { en: string; zh: string }) => (b ? (zh ? T(b.zh) : b.en) : ""), el = (t: string, c = "", x = "") => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const tell = (event: string, more: object = {}) => { try { ((window as unknown as { dataLayer?: object[] }).dataLayer ??= []).push({ event, lang: document.documentElement.lang, ts: Date.now(), ...more }); } catch { /* counting never stops the page */ } };

  /* ---- the reader, in its thread */
  let worker: Worker | null = null, up: Promise<void> | null = null, n = 0; const waits = new Map<number, (x: Answer) => void>();
  const engine = () => (up ??= new Promise<void>((ok, no) => { const k = new Worker("/ask-engine.js"); worker = k; k.onmessage = (e: MessageEvent<Answer | { ready?: true; failed?: true }>) => { const m = e.data; if ("n" in m) { if (!m.more) { waits.get(m.n)?.(m); waits.delete(m.n); } } else if (m.ready) ok(); else no(new Error("reader")); }; k.onerror = () => { up = null; no(new Error("reader")); }; k.postMessage({ files: {} }); }));
  const ask = async (line: string): Promise<Answer> => { await engine(); return new Promise((ok) => { const id = ++n; waits.clear(); waits.set(id, ok); worker!.postMessage({ n: id, line }); }); };

  /* ---- the paper */
  const paper = $("[data-bf-paper]"), title = $("[data-bf-t]"), nums = $("[data-bf-n]"), list = $("[data-bf-rows]"), rest = $("[data-bf-more]"), whom = $("[data-bf-for]"), sum = $("[data-bf-sum]"), SHOWN = 6;
  let rows: Row[] = JSON.parse(R.dataset.bfr!) as Row[], what = title.textContent!, wide = "";
  const money = (l: Row[]) => { const by = new Map<string, number>(); for (const r of l) { const m = /([^\d\s]{1,4}|[A-Z]{3})\s?(\d[\d,]*(?:\.\d+)?)/.exec(r.fee.replace(/^(?:From|约|起)\s*/, "")); if (m) by.set(m[1].trim(), (by.get(m[1].trim()) ?? 0) + Number(m[2].replace(/,/g, ""))); } const [c, v] = [...by].sort((a, b) => b[1] - a[1])[0] ?? []; return c && v ? `${c}${/[A-Z]{2}/.test(c) ? " " : ""}${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}` : ""; };
  const count = (l: Row[]) => { const a = new Set(l.map((r) => r.by)).size, f = money(l); return { a, p: l.length, f }; }, say = (k: number, i: number) => put(k === 1 ? w.one[i] : w.many[i], { n: k.toLocaleString("en-US") });
  const drawn = (l: Row[], t: string) => {
    const { a, p, f } = count(l); title.textContent = t; nums.replaceChildren(...([[a.toLocaleString("en-US"), say(a, 0).replace(/^[\d,]+\s*/, "").replace(/[.。]$/, "")], [p.toLocaleString("en-US"), say(p, 1).replace(/^[\d,]+\s*/, "").replace(/[.。]$/, "")], ...(f ? [[f, w.fees]] : [])] as [string, string][]).map(([x, y]) => { const d = el("div"); d.append(el("dd", "", x), el("dt", "", y)); return d; }));
    sum.textContent = `${say(a, 0)} ${say(p, 1)}${f ? ` ${put(w.ready, { f })}` : ""}`; list.replaceChildren(...l.slice(0, SHOWN).map((r, i) => { const e = el("li", r.sure ? "" : "q"), b = el("div"); b.append(el("b", "", r.name), el("span", "", r.sure ? r.by : put(w.confirm, { by: r.by }))); e.append(b, el("i", "", r.fee)); e.style.setProperty("--i", String(i)); e.addEventListener("pointerenter", () => view?.city?.touch(`p${i}`)); e.addEventListener("pointerleave", () => view?.city?.touch("")); return e; })); rest.textContent = l.length > SHOWN ? put(w.more, { n: l.length - SHOWN }) : ""; paper.classList.remove("go"); void paper.offsetWidth; paper.classList.add("go");
  };
  const FREE = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|qq|163|126|foxmail|sina|sohu|yeah|naver|zoho|mail)\./i, company = () => { const h = mail.value.trim().split("@")[1] ?? ""; return /^[^.\s]+(?:\.[^.\s]+)+$/.test(h) && !FREE.test(h) ? h.toLowerCase() : ""; };
  mail.addEventListener("input", () => { const c = company(); whom.textContent = c ? put(w.forC, { c }) : w.forYou; });

  /* ---- the city behind it */
  let view: CityView | null = null, there = "", moves: number[] = []; const gap = $("[data-bf-gap]"), sky = $<HTMLCanvasElement>("[data-bf-sky]"), soon = (s: number, f: () => void) => moves.push(window.setTimeout(f, s * 1000));
  const look = () => { if (!view) return; const c = sky.getBoundingClientRect(), g = gap.getBoundingClientRect(), tall = c.width < 900; Object.assign(view.look, { ox: ((g.left + g.width / 2 - c.left) / c.width) * 2 - 1, oy: 1 - 2 * Math.min(.94, (g.top + g.height * .46 - c.top) / c.height), room: Math.min(1, g.width / c.width), dark: tall ? .86 : .62, from: tall ? Math.max(0, (g.top - c.top) / c.height - .10) : .30, till: tall ? (g.top - c.top) / c.height + .06 : .60, side: 1, foot: tall ? 1 : .0, low: .86 }); if (!tall) Object.assign(view.look, { dark: .80, from: Math.max(0, (g.top - c.top) / c.height - .20), till: (g.top - c.top) / c.height + .10 }); };
  /** That place, dark, and then a light for every line of the paper. */
  const light = (key: string, sign: string, kind: ReturnType<typeof kindOf>, k: number) => {
    const v = view; if (!v) return; kind = { ...kind, tall: Math.min(kind.tall, 150), low: Math.min(kind.low, 17) }; for (const m of moves) clearTimeout(m); moves = []; const c = v.city, go = () => { look(); v.size(); v.place(key, sign, kind, k); there = key; if (!calm) c.goes("wide", 1.3, "out", "far"); else c.goes("wide", 0); const gapS = Math.min(.16, 2.2 / Math.max(1, k)); for (let i = 0; i < k; i++) c.give(i, (calm ? 0 : .75) + i * gapS); c.light((calm ? 0 : 1.25) + k * gapS); v.stir(); }, fog = (from: number, to: number, secs: number) => { const t0 = performance.now(), f = () => { const q = Math.min(1, (performance.now() - t0) / 1000 / secs); c.cloud = [from + (to - from) * q, 1 + q, c.cloud[2]]; if (q < 1) requestAnimationFrame(f); }; f(); };
    if (there && there !== key && !calm) { c.scatter(); fog(0, 1, .3); soon(.32, () => { c.cloud = [1, 1, (c.cloud[2] + 7.3) % 50]; go(); fog(1, 0, .7); }); } else go();
  };
  const first = R.dataset.bfp ? (JSON.parse(R.dataset.bfp) as { en: string; zh: string; big: number }) : null;
  const raise = async () => { if (view || (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData) return; try { view = new CityView(sky, innerWidth < 900 ? 2.4e6 : 4.6e6); view.calm = calm; await view.ready(); look(); view.size(); sky.classList.add("on"); addEventListener("resize", () => { look(); view?.size(); view?.stir(); }); if (first && !there) light(first.en, signOf(first, zh), kindOf(first, first.big), rows.length); } catch { view = null; sky.hidden = true; } };
  new IntersectionObserver((e, o) => { if (!e.some((x) => x.isIntersecting)) return; o.disconnect(); void raise(); }, { rootMargin: "700px 0px" }).observe(R);

  /* ---- a line, and what it takes */
  let clock = 0, turn = 0; const rowOf = (r: AskRow): Row => ({ name: bi(r.name), by: bi(r.by), fee: bi(r.fee), takes: bi(r.takes), sure: r.sure, url: r.url ?? "", read: r.read ?? "" });
  const cap = (s: string) => s.replace(/^\p{Ll}/u, (c) => c.toUpperCase());
  const resolve = async () => {
    const l = box.value.replace(/\s+/g, " ").trim(), me = ++turn; if (l.length < 2 || l === what) return; let x: Answer; R.classList.add("busy"); try { x = await ask(l); if (me !== turn) return; if (!x.a.rows.length && x.a.place) { x = await ask(put(w.open, { p: l })); if (me !== turn) return; } } catch { return; } finally { if (me === turn) R.classList.remove("busy"); }
    const p = x.a.place; if (!x.a.rows.length || !p || x.a.no || x.a.free) { sum.textContent = w.none; return; } rows = x.a.rows.map(rowOf); what = l; wide = ""; drawn(rows, cap(l)); light(`${p.en}|${p.cc}|${p.st}`, zh ? T(signOf(p, true)) : signOf(p, false), kindOf(p, x.big), rows.length); tell("brief_line", { n: rows.length });
  };
  box.addEventListener("focus", () => { void engine().catch(() => undefined); if (!box.dataset.own) box.select(); }); box.addEventListener("input", () => { clearTimeout(clock); clock = window.setTimeout(() => void resolve(), 420); });
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); clearTimeout(clock); void resolve(); mail.focus({ preventScroll: true }); } });
  // the whole footprint, from the map above: what it adds up to, in the same paper
  box.addEventListener("pl:footprint", (e) => { const d = (e as CustomEvent<{ n: string[]; names: string[]; what: string }>).detail; wide = d.what; what = d.what; title.textContent = d.what; nums.replaceChildren(...d.n.slice(0, 3).map((x, i) => { const v = el("div"); v.append(el("dd", "", x), el("dt", "", d.names[i])); return v; })); sum.textContent = ""; list.replaceChildren(); rest.textContent = ""; });

  /* ---- taking it away */
  const script = (src: string) => new Promise<void>((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = () => ok(); s.onerror = no; document.head.append(s); });
  type Pen = { page(): void; head(): void; foot(): void; text(s: string, x: number, o?: object): number; para(s: string, x: number, max: number, o?: object, gap?: number): void; rule(c?: string, w?: number): void; link(s: string, x: number, url: string, o?: object): void; wrap(s: string, f: string, size: number, max: number): string[]; L: number; R: number; INK: string; GRAY: string; y(v?: number): number };
  async function pdf(): Promise<void> {
    if (zh) { document.documentElement.classList.add("bf-print"); print(); document.documentElement.classList.remove("bf-print"); return; }
    await script("/quote-pdf.js"); const P = w.pdf, { a, p, f } = count(rows), who = company(), day = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), make = (window as unknown as { plQuotePdf(q: object): Blob }).plQuotePdf;
    const b = make({ title: `${P.kind}: ${cap(what)}`, ref: P.kind, item: cap(what), name: who || P.you, words: { quote: P.kind }, vendor: P.vendor, draw: (d: Pen) => {
      const { L, R: E, GRAY, INK } = d; d.page(); d.head(); d.text(P.kind, E, { f: "B", size: 10, right: 1 }); d.y(d.y() - 15); d.text(day, E, { size: 10, c: GRAY, right: 1 }); d.y(d.y() - 52); d.para(cap(what), L, 460, { f: "T", size: 32 }, 1.1); d.y(d.y() - 2); d.text(who ? put(P.for, { c: who }) : P.you, L, { size: 11, c: GRAY }); d.y(d.y() - 48);
      const top = d.y(); [[a.toLocaleString("en-US"), a === 1 ? P.a1 : P.a], [p.toLocaleString("en-US"), p === 1 ? P.p1 : P.p], ...(f ? [[f, P.fees]] : [])].forEach(([x, y], i) => { d.y(top); d.text(x, L + i * 168, { f: "T", size: 30 }); d.y(top - 17); d.text(y, L + i * 168, { size: 10, c: GRAY }); }); d.y(top - 56);
      d.text(P.seq, L, { f: "B", size: 12 }); d.y(d.y() - 14); d.para(P.seqP, L, 470, { size: 9.5, c: GRAY }, 1.45); d.y(d.y() - 12);
      rows.forEach((r, i) => { const t = d.wrap(r.name, "B", 10.5, 330), y2 = [r.sure ? r.by : `${r.by}, ${P.confirm}`, ...(r.takes ? [`${P.takes} ${r.takes}`] : [])].flatMap((s) => d.wrap(s, "H", 9, 340)), need = t.length * 14 + y2.length * 12.5 + 16; if (d.y() - need < 70) { d.foot(); d.page(); d.head(); d.text(P.kind, E, { f: "B", size: 10, right: 1 }); d.y(d.y() - 52); } const at = d.y(); d.text(String(i + 1), L, { f: "T", size: 13, c: GRAY }); if (r.fee) d.text(r.fee, E, { f: "B", size: 10.5, right: 1 }); if (r.url) { d.y(at - 14); try { d.link(new URL(r.url).host.replace(/^www\./, ""), E, r.url, { size: 9, right: 1 }); } catch { /* an address that isn't one */ } d.y(at); } for (const s of t) { d.text(s, L + 26, { f: "B", size: 10.5 }); d.y(d.y() - 14); } for (const s of y2) { d.text(s, L + 26, { size: 9, c: GRAY }); d.y(d.y() - 12.5); } d.y(Math.min(d.y(), at - 27) - 11); });
      if (d.y() < 190) { d.foot(); d.page(); d.head(); d.y(d.y() - 52); } d.y(d.y() - 14); d.text(P.nextH, L, { f: "B", size: 12 }); d.y(d.y() - 17); d.para(P.next, L, 480, { size: 10, c: INK }, 1.5); d.y(d.y() - 6); d.link("placetta.com", L, "https://www.placetta.com", { size: 10 }); d.y(d.y() - 24); d.para(P.law, L, 480, { size: 8.5, c: GRAY }, 1.45); d.foot();
    } }), u = URL.createObjectURL(b), k = document.createElement("a"); k.href = u; k.download = `Placetta briefing ${cap(what).replace(/[^\p{L}\p{N} ]+/gu, "").slice(0, 60)}.pdf`; document.body.append(k); k.click(); k.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  (window as unknown as { __bf?: object }).__bf = { pdf, rows: () => rows, view: () => view };
  /** It went: the paper is theirs, the sky says so, and two quick questions that cost a press each. */
  form.addEventListener("pl:sent", () => { if (!wide) void pdf().catch(() => undefined); const c = view?.city; if (c && !calm) { for (const [x, y, z, at, r] of [[-230, 250, -430, .1, 170], [250, 300, -500, .32, 200], [30, 380, -600, .62, 230]]) c.work(x, y, z, { r, at, c: [1, .72, .36] }); view!.stir(); } });
  form.addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLButtonElement>("[data-bf-pick]"); if (!b) return; const g = b.closest("fieldset")!; for (const x of g.querySelectorAll("[data-bf-pick]")) x.setAttribute("aria-pressed", String(x === b)); form.dispatchEvent(new CustomEvent("pl:more", { detail: Object.fromEntries([...form.querySelectorAll("[data-bf-pick][aria-pressed=true]")].map((x) => [x.closest("fieldset")!.dataset.bfQ!, (x as HTMLElement).dataset.bfPick!])) })); });
  // the next three working days, in their own words
  { const f = form.querySelector<HTMLElement>("[data-bf-q=when] div"); if (f) { const d = new Date(), out: Date[] = []; while (out.length < 3) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !["1-1", "6-19", "7-4", "11-11", "12-25"].includes(`${d.getMonth() + 1}-${d.getDate()}`)) out.push(new Date(d)); } f.replaceChildren(...out.flatMap((x) => w.parts.map((p) => { const b = el("button", "bf-chip", `${x.toLocaleDateString(hant ? "zh-TW" : zh ? "zh-CN" : "en-US", { weekday: "short", month: "short", day: "numeric" })} ${p}`) as HTMLButtonElement; b.type = "button"; b.dataset.bfPick = `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()} ${p}`; b.setAttribute("aria-pressed", "false"); return b; }))); } }
}
