/* placetta.com/card?s=<code>: where the code by a register leads. A wall in the store's own color under its own awning, a small
   animal behind a rail, and over the rail a scarf that gets a line longer at every visit, in the color of what the guest had. That
   is their card: nothing to install, no name, no number. A phone makes up a word for itself and we keep only its hash
   (supabase/functions/card/run.ts; docs/CARDS.md). Built by `npm run site:check`, never committed. */
import { due, type Due, type Line, next } from "../../supabase/functions/_shared/cards.ts";
import { CELL, KINDS, kindOf, TALL } from "../line/crowd.ts";
import { awning, colorOf, frame, type Frame, hang, type Row, swatch, TAG_SVG } from "../card/scarf.ts";
import { linesUntil, NAME, planIn, STRIPE, WARES } from "../card/sample.ts";
import { BEASTS, type Key, langOf, said, TAG, WORDS } from "../card/words.ts";
import { LOCKUP_EN } from "../lockup.ts";
import { inkOn, softOn } from "../run/look.ts";
import { ACROSS, cellOf } from "../run/sheets.ts";
import { play } from "../run/sound.ts";

type Ware = { id: string; en: string; zh?: string; c: string; p?: string };
type Card = { name: string; name_zh: string; wall: string; stripe: [string, number][]; wares: Ware[]; place: string; shut: boolean; gold: boolean; bring: string; shops: number; today: string };
type Me = { n: number; brought: boolean; lines: Line[]; due: Due[]; next: { left: number; say: string } | null; wait: number };
type Got = { card: Card; me: Me | null } | { error: string };
const root = document.querySelector<HTMLElement>("[data-card]");
if (root) void (async () => {
  const q = new URLSearchParams(location.search), code = (q.get("s") ?? "").toLowerCase(), sample = code === "sample", lang = langOf(q.get("lang") || navigator.languages?.[0] || navigator.language), w = WORDS[lang], zh = lang === "zh" || lang === "hant", local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), API = `${(local && q.get("api")) || "https://esquxzcfsylffuijvzec.supabase.co/functions/v1"}/card`;
  document.documentElement.lang = lang === "hant" ? "zh-Hant" : lang; const $ = <T extends HTMLElement>(s: string, e: ParentNode = root) => e.querySelector<T>(s), esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), t = (k: Key, v: Record<string, string | number> = {}) => said(w[k], Object.fromEntries(Object.entries(v).map(([a, b]) => [a, typeof b === "string" ? esc(b) : b])));
  // nobody counts anything here, ours or anyone else's: whoever opens this is a store's guest and not our visitor (docs/CARDS.md)
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, at = (p: string) => `${(globalThis as { PLACETTA_FILES?: string }).PLACETTA_FILES ?? "/"}${p}`;

  // what this phone keeps: a word of its own, when it last scanned each store's code, and who sent it there
  type Kept = { who: string; /** it has been written down somewhere: until then nobody is told of it */ used?: boolean; at: Record<string, number>; by: Record<string, number> }; const KEY = "placetta-card", make = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join(""); let kept: Kept;
  try { kept = JSON.parse(localStorage.getItem(KEY) ?? "") as Kept; if (!/^[0-9a-f]{32}$/.test(kept.who)) throw 0; kept.at ??= {}; kept.by ??= {}; } catch { kept = { who: make(), at: {}, by: {} }; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* lasts as long as the page */ } };
  // a card that moved here from another phone; the code by the register; a friend's link. None of them stays in the address, so a page
  // that was kept, or sent on, is only a page to look at
  { const k = q.get("k") ?? "", b = Number(q.get("b")); if (/^[0-9a-f]{32}$/.test(k)) { kept.who = k; kept.used = true; keep(); } if (q.get("r") === "1" && !sample) { kept.at[code] = Date.now(); keep(); } if (Number.isInteger(b) && b > 0 && !sample) { kept.by[code] = b; keep(); } if (["k", "r", "b"].some(x => q.has(x))) { for (const x of ["k", "r", "b"]) q.delete(x); history.replaceState(null, "", `${location.pathname}?${q}`); } }
  const here = () => sample || Date.now() - (kept.at[code] ?? 0) < 25 * 6e4;

  // a store that isn't real: everything works, nothing is sent
  const today = (() => { const d = new Date(), p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; })(), P = planIn(lang), own = { lines: linesUntil(today), given: ["5"] as string[] };
  const shownSample = (): Got => ({ card: { name: NAME[lang], name_zh: "", wall: "#F5A3B7", stripe: STRIPE, wares: WARES.map(x => ({ id: x.id, en: x.name[lang], c: x.c, p: x.p })), place: "", shut: false, gold: true, bring: P.bring ?? "", shops: 1, today }, me: { n: 4, brought: false, lines: own.lines, due: due(P, own.lines, own.given, today).filter(d => d.key[0] !== "f"), next: next(P, own.lines), wait: 0 } });
  const ask = async (b: Record<string, unknown>): Promise<Got> => {
    if (sample) { if (b.do === "knit") own.lines = [...own.lines, { k: "had", ...(b.w ? { w: String(b.w) } : {}), d: today }]; if (b.do === "give") own.given.push(String(b.key)); if (b.do === "gold") own.lines = [...own.lines, { k: "gold", d: today }]; if (b.do === "forget") own.lines = []; await new Promise(r => setTimeout(r, 160)); return shownSample(); }
    try { const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s: code, ...(kept.used || b.do !== "see" ? { who: kept.who } : {}), ...b }) }), j = await r.json(); return j?.card || j?.error ? j as Got : { error: "down" }; } catch { return { error: "down" }; }
  };
  const load = async (path: string) => { const i = new Image(); i.decoding = "async"; i.src = at(path); try { await i.decode(); return i; } catch { return null; } };
  const sheetPic = load("media/plan/line.webp"), got = await ask({ do: "see" }), say = $(".cd-say")!, wallEl = $(".cd-wall")!, foot = `<p class="cd-foot"><svg viewBox="0 0 2549 560" role="img" aria-label="Placetta"><path fill-rule="evenodd" fill="currentColor" d="${LOCKUP_EN.d}"/></svg><span>${w.foot} <a href="/run#guests" data-foot>${w.footlink}</a></span></p>`;
  if ("error" in got) { const gone = got.error === "none"; root.dataset.bad = ""; say.innerHTML = `<h2>${gone ? w.none : w.down}</h2><p>${gone ? w.none2 : got.error === "slow" ? w.slow : w.down2}</p>${gone ? "" : `<div class="cd-do"><button type="button" class="cd-b">${w.again}</button></div>`}${foot}`; $("button", say)?.addEventListener("click", () => location.reload()); return; }
  let card = got.card, me = got.me; const name = (zh && card.name_zh) || card.name, sheet = await sheetPic; document.title = name;
  root.style.setProperty("--wall", card.wall); root.style.setProperty("--on", inkOn(card.wall)); root.style.setProperty("--soft", softOn(card.wall)); document.querySelector('meta[name="theme-color"]')?.setAttribute("content", card.wall);

  // ---- the wall: the awning, the name, and the scarf
  const top = $<HTMLCanvasElement>(".cd-aw canvas")!, cv = $<HTMLCanvasElement>(".cd-hang canvas")!, hangEl = $(".cd-hang")!; $(".cd-name")!.innerHTML = `${esc(name)}${card.place && card.shops > 1 ? `<small>${esc(card.place)}</small>` : ""}`;
  const ware = (id?: string) => card.wares.find(x => x.id === id), called = (x: Ware) => (zh && x.zh) || x.en, MOST = 365, animal = () => (me ? kindOf(me.n) : kindOf(new Date().getDate())), rows = (): Row[] => (me?.lines ?? []).slice(-MOST).reverse().map(l => ({ k: l.k, c: colorOf(l.k, ware(l.w)?.c ?? "#B9A79A") }));
  const tallOf = () => { const h = innerHeight, k = innerWidth >= 900 ? 1 : Math.max(.56, Math.min(1, (h - 470) / 380)); return { m: 250 * k, rail: 236 * k }; };
  let f: Frame = frame(390, 0), all: Row[] = rows(), busy = false;
  const paint = (born = 1, up = 0) => { const D = Math.min(3, devicePixelRatio || 1, Math.sqrt(14e6 / Math.max(1, f.w * f.h))), g = cv.getContext("2d")!; if (cv.width !== Math.round(f.w * D) || cv.height !== Math.round(f.h * D)) { cv.width = Math.round(f.w * D); cv.height = Math.round(f.h * D); cv.style.height = `${f.h}px`; } g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, f.w, f.h); hang(g, f, all, { animal: animal(), sheet, born, up }); cv.setAttribute("aria-label", me?.lines.length ? t("n", { n: me.lines.length }) : w.first); };
  const size = () => { const W = Math.round(hangEl.clientWidth); if (W < 40) return; f = frame(W, all.length, tallOf()); paint(); tags(); const D = Math.min(3, devicePixelRatio || 1), b = top.parentElement!.clientWidth, h = top.parentElement!.clientHeight; top.width = Math.round(b * D); top.height = Math.round(h * D); const g = top.getContext("2d")!; g.scale(D, D); awning(g, b, h, card.stripe.length ? card.stripe : [["#FFFFFF", 1], [card.wall, 1], ["#FFFFFF", 1], [card.wall, 1]]); };
  const rowY = (i: number) => f.rail + 7 + i * f.row;   // i: from the newest
  /** What is theirs hangs off the line it came with. */
  function tags(): void { for (const e of hangEl.querySelectorAll(".cd-tag")) e.remove(); const n = me?.lines.length ?? 0; for (const d of (me?.due ?? []).slice(0, 12)) { const i = Math.max(0, n - d.line); if (i >= MOST) continue; const b = document.createElement("button"); b.type = "button"; b.className = "cd-tag"; b.style.top = `${rowY(i) + f.row / 2 - 6}px`; b.style.left = `${f.x + f.wide - 5}px`; b.innerHTML = TAG_SVG; b.setAttribute("aria-label", `${w.yours}: ${d.say}`); b.addEventListener("click", () => gift(d)); hangEl.append(b); } }
  cv.addEventListener("click", e => { if (!me?.lines.length) return; const r = cv.getBoundingClientRect(), y = e.clientY - r.top, x = e.clientX - r.left, i = Math.floor((y - rowY(0)) / f.row); if (i < 0 || i >= all.length || x < f.x - 10 || x > f.x + f.wide + 10) return; const l = me.lines[me.lines.length - 1 - i], when = new Date(l.d + "T12:00:00").toLocaleDateString(TAG[lang], { day: "numeric", month: "long", ...(l.d.slice(0, 4) === card.today.slice(0, 4) ? {} : { year: "numeric" }) }), what = l.k === "gold" ? w.gold : l.k === "white" ? w.white.split(/[:：]/)[0] : ware(l.w) ? called(ware(l.w)!) : w.other; let b = $(".cd-tip", hangEl); if (!b) { b = document.createElement("p"); b.className = "cd-tip"; b.setAttribute("role", "status"); hangEl.append(b); } b.textContent = `${when}${zh || lang === "ja" ? "，" : ", "}${what}${l.s ? (zh || lang === "ja" ? "，" : ", ") + l.s : ""}`; b.style.top = `${rowY(i) + f.row / 2}px`; clearTimeout(Number(b.dataset.t)); b.dataset.on = ""; b.dataset.t = String(setTimeout(() => { delete b!.dataset.on; }, 2600)); });

  /** A line goes on: stitch by stitch, and everything under it moves down. */
  async function knitted(): Promise<void> {
    all = rows(); f = frame(Math.round(hangEl.clientWidth), all.length, tallOf()); for (const e of hangEl.querySelectorAll(".cd-tag")) e.remove(); scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); try { navigator.vibrate?.([10, 40, 10, 40, 10]); } catch { /* no motor */ }
    if (!still) await new Promise<void>(done => { const t0 = performance.now(), go = (x: number) => { const k = Math.min(1, (x - t0) / 950); paint(k < 1 ? k : 1, Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k)); if (k < 1) requestAnimationFrame(go); else done(); }; requestAnimationFrame(go); }); paint(); tags();
  }

  // ---- the words under it
  const pic = (x: Ware) => { const c = x.p ? cellOf(x.p) : null; if (x.p && !c) return `<img src="${at(`img/${esc(x.p)}.webp`)}" width="64" height="64" alt="" decoding="async">`; if (c) return `<i class="cd-pic" style="background-image:url('${at(`img/${c.sheet}.webp`)}');background-size:${ACROSS * 100}% ${c.rows * 100}%;background-position:${c.col / (ACROSS - 1) * 100}% ${c.row / (c.rows - 1) * 100}%"></i>`; return `<i class="cd-sw" data-c="${esc(x.c)}"></i>`; };
  const swatches = () => { for (const e of say.querySelectorAll<HTMLElement>(".cd-sw")) e.replaceChildren(swatch(e.dataset.c!, 60)); }, on = (s: string, fn: (b: HTMLButtonElement) => void) => { for (const b of say.querySelectorAll<HTMLButtonElement>(s)) b.addEventListener("click", () => fn(b)); };
  const coming = () => { const x = me?.next; return x && x.say ? t(x.left === 1 ? "left1" : "left", { k: x.left, g: x.say }) : ""; }, fine = () => `<p class="cd-fine">${sample ? w.sample : w.fine}</p>`, more = () => `<div class="cd-more">${card.gold && me && !card.shut && here() ? `<button type="button" data-gold>${w.gold}</button>` : ""}${me ? `<button type="button" data-kept>${w.kept}</button>` : ""}</div>`;
  const ribbon = () => (me?.due ?? []).slice(0, 2).map(d => `<button type="button" class="cd-rib" data-due="${esc(d.key)}">${TAG_SVG}<span><b>${w.yours}</b>${esc(d.say)}</span></button>`).join("");
  function panel(note = ""): void {
    delete say.dataset.ask; say.scrollTop = 0;
    const n = me?.lines.length ?? 0, can = !note && here() && !card.shut && !(me && me.wait > 0);
    if (can) { say.dataset.ask = ""; say.innerHTML = `<h2>${n ? w.what : w.first}</h2><p>${n ? coming() || t("n", { n }) : w.firstsub}</p>${ribbon()}${n ? "" : `<h3>${w.what}</h3>`}<div class="cd-had">${card.wares.map(x => `<button type="button" data-w="${esc(x.id)}">${pic(x)}<span>${esc(called(x))}</span></button>`).join("")}<button type="button" data-w="">${`<i class="cd-sw" data-c="#B9A79A"></i>`}<span>${w.other}</span></button></div>${fine()}${more()}${foot}`; }
    else if (!n) say.innerHTML = `<h2>${kept.by[code] ? w.sent : w.first}</h2><p>${kept.by[code] ? w.sentsub : `${w.firstsub} ${w.scan}`}</p>${card.shut ? `<p class="cd-note">${w.shut}</p>` : ""}${fine()}${foot}`;
    else say.innerHTML = `<h2>${note || (n === 1 ? w.one : t("n", { n }))}</h2><p>${coming()}</p>${ribbon()}<div class="cd-do"><button type="button" class="cd-b" data-show>${w.show}</button><button type="button" class="cd-b cd-two" data-bring>${w.bring}</button></div>${sample ? `<div class="cd-do"><button type="button" class="cd-b cd-two" data-next>${w.next}</button></div>` : `<p class="cd-note">${card.shut ? w.shut : me!.wait > 0 || note ? w.soon : w.scan}</p>`}${fine()}${more()}${foot}`;
    swatches(); wire();
  }
  function wire(): void {
    on("[data-w]", b => void knit(b)); on("[data-due]", b => { const d = me?.due.find(x => x.key === b.dataset.due); if (d) gift(d); }); on("[data-gold]", () => crew(null)); on("[data-kept]", what); on("[data-next]", () => panel()); on("[data-show]", b => void show(b)); on("[data-bring]", b => void bring(b));
  }
  const why: Partial<Record<string, string>> = { soon: w.soon, shut: w.shut, slow: w.slow, down: w.down2, none: w.none2, animal: w.wrong, locked: w.locked, gold: w.goldout, had: w.goldhad };
  const wrong = (e: string) => { let p = $(".cd-bad", say); if (!p) { p = document.createElement("p"); p.className = "cd-bad"; p.setAttribute("role", "alert"); ($(".cd-had", say) ?? $(".cd-hold", say) ?? say.lastElementChild!).insertAdjacentElement("afterend", p); } p.textContent = why[e] ?? w.down2; };
  async function knit(b: HTMLButtonElement): Promise<void> {
    if (busy) return; busy = true; b.dataset.on = ""; const by = kept.by[code], r = await ask({ do: "knit", ...(b.dataset.w ? { w: b.dataset.w } : {}), ...(by && !me ? { by } : {}) }); busy = false; delete b.dataset.on; if ("error" in r) { wrong(r.error); if (r.error === "soon") { delete kept.at[code]; keep(); } return; }
    const was = me?.lines.length ?? 0; card = r.card; me = r.me; delete kept.at[code]; delete kept.by[code]; if (!sample) { kept.used = true; keep(); } const fresh = me?.due.find(d => d.line > was); if (fresh) play(card.stripe.map(([c, w_]) => ({ c, w: w_ }))); await Promise.all([knitted(), new Promise(r2 => setTimeout(r2, still ? 0 : 500))]); if (fresh) gift(fresh); else panel(me?.brought && me.lines.length === 2 ? w.white : me?.lines.length === 1 ? w.one : t("n", { n: me?.lines.length ?? 0 }));
  }
  /** Something is theirs: shown at the counter, and handed over by somebody who works there. */
  function gift(d: Due): void { delete say.dataset.ask; say.innerHTML = `<button type="button" class="cd-x" aria-label="${w.close}"></button><span class="cd-big">${TAG_SVG}</span><h2>${w.yours}</h2><p class="cd-say2">${esc(d.say)}</p><p>${w.showit}</p><button type="button" class="cd-hold"><span>${w.hold}</span></button>`; on(".cd-x", () => panel()); held(() => beasts(d.key)); say.scrollTop = 0; }
  function crew(note: string | null): void { delete say.dataset.ask; say.innerHTML = `<button type="button" class="cd-x" aria-label="${w.close}"></button><h2>${w.gold}</h2><p>${w.goldsub}</p><button type="button" class="cd-hold"><span>${w.hold}</span></button>`; if (note) wrong(note); on(".cd-x", () => panel()); held(() => beasts(null)); }
  /** Held for most of a second, so that it is never an accident. A keyboard's press counts at once. */
  function held(then: () => void): void { const b = $<HTMLButtonElement>(".cd-hold", say)!; let id = 0; const stop = () => { clearTimeout(id); delete b.dataset.on; }; b.addEventListener("pointerdown", e => { if (e.button) return; b.dataset.on = ""; id = window.setTimeout(() => { stop(); try { navigator.vibrate?.(18); } catch { /* no motor */ } then(); }, 800); }); for (const x of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(x, stop); b.addEventListener("contextmenu", e => e.preventDefault()); b.addEventListener("click", e => { if (!e.detail) then(); }); }
  /** A head of each, close by, whatever size it is shown at. */
  const head = (k: number) => { const y = (CELL.high - CELL.drop - TALL[k]) * (CELL.h / CELL.high) + (k === 1 ? 84 : k === 9 ? 24 : 8), S = 190; return `background-image:url('${at("media/plan/line.webp")}');background-size:${CELL.w * 10 / S * 100}% auto;background-position:${((k * CELL.w + CELL.w / 2 - S / 2) / (CELL.w * 10 - S) * 100).toFixed(3)}% ${((CELL.h + y) / (CELL.h * 2 - S) * 100).toFixed(3)}%`; };
  function beasts(key: string | null): void {
    say.innerHTML = `<button type="button" class="cd-x" aria-label="${w.close}"></button><h2>${w.which}</h2><div class="cd-beasts">${KINDS.map((_, k) => `<button type="button" data-k="${k}" aria-label="${BEASTS[lang][k]}"><i style="${head(k)}"></i></button>`).join("")}</div>${sample ? `<p class="cd-fine">${w.sample}</p>` : ""}`; on(".cd-x", () => panel());
    on("[data-k]", b => void (async () => {
      if (busy) return; busy = true; b.dataset.on = ""; const r = await ask({ do: key === null ? "gold" : "give", ...(key === null ? {} : { key }), a: Number(b.dataset.k) }); busy = false; delete b.dataset.on;
      if ("error" in r) { if (r.error === "locked" || r.error === "gold" || r.error === "had") { panel(); const p = document.createElement("p"); p.className = "cd-bad"; p.setAttribute("role", "alert"); p.textContent = key !== null && r.error === "had" ? w.given : why[r.error]!; $("h2", say)!.insertAdjacentElement("afterend", p); } else { b.dataset.no = ""; setTimeout(() => { delete b.dataset.no; }, 500); let p = $(".cd-bad", say); if (!p) { p = document.createElement("p"); p.className = "cd-bad"; p.setAttribute("role", "alert"); $(".cd-beasts", say)!.insertAdjacentElement("afterend", p); } p.textContent = why[r.error] ?? w.down2; } return; }
      const was = me?.lines.length ?? 0; card = r.card; me = r.me; play(card.stripe.map(([c, x]) => ({ c, w: x }))); if ((me?.lines.length ?? 0) > was) await knitted(); else tags(); panel(key === null ? w.golded : w.given);
    })());
  }
  /** What is kept about them, said plainly; taken to another phone; or thrown away. */
  function what(): void {
    delete say.dataset.ask; say.scrollTop = 0;
    say.innerHTML = `<button type="button" class="cd-x" aria-label="${w.close}"></button><h2>${w.kept}</h2><p>${w.keptbody}</p><div class="cd-do"><button type="button" class="cd-b cd-two" data-move>${w.move}</button><button type="button" class="cd-b cd-two" data-del>${w.del}</button></div>`; on(".cd-x", () => panel());
    on("[data-move]", b => void copy(`${location.origin}${location.pathname}?s=${code}&k=${kept.who}`).then(ok => { const p = document.createElement("p"); p.className = "cd-note"; p.textContent = ok ? w.moved : `${location.origin}${location.pathname}?s=${code}&k=${kept.who}`; b.parentElement!.insertAdjacentElement("afterend", p); b.disabled = true; }));
    on("[data-del]", () => { say.innerHTML = `<h2>${t("delask", { n: me?.lines.length ?? 0 })}</h2><div class="cd-do"><button type="button" class="cd-b" data-no>${w.delno}</button><button type="button" class="cd-b cd-two" data-yes>${w.delyes}</button></div>`; on("[data-no]", () => panel()); on("[data-yes]", b => void (async () => { b.disabled = true; const r = await ask({ do: "forget" }); if ("error" in r) { b.disabled = false; wrong(r.error); return; } me = sample ? null : r.me; all = []; f = frame(Math.round(hangEl.clientWidth), 0, tallOf()); paint(); tags(); say.innerHTML = `<h2>${w.delgone}</h2>${foot}`; })()); });
  }
  const copy = async (x: string) => { try { await navigator.clipboard.writeText(x); return true; } catch { return false; } };

  /** The scarf as a picture to show somebody: all of it, however long it is. */
  async function picture(): Promise<Blob | null> {
    await Promise.race([Promise.all([document.fonts?.load('400 84px "Newsreader"', name), document.fonts?.load('500 34px "Inter"', "0")]), new Promise(r => setTimeout(r, 1200))]).catch(() => undefined);
    const W = 1080, H = 1440, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); if (!g) return null; g.fillStyle = card.wall; g.fillRect(0, 0, W, H); awning(g, W, 168, card.stripe.length ? card.stripe : [["#FFFFFF", 1]]);
    const SERIF = zh ? '"Songti SC","Noto Serif SC",serif' : lang === "ja" ? '"Hiragino Mincho ProN","Noto Serif JP",serif' : lang === "ko" ? '"AppleMyungjo","Noto Serif KR",serif' : '"Newsreader",Georgia,serif', fit = (s: string, px: number, wide: number, face: string, weight = 400) => { g.font = `${weight} ${px}px ${face}`; while (g.measureText(s).width > wide && px > 20) { px -= 2; g.font = `${weight} ${px}px ${face}`; } }; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = inkOn(card.wall); fit(name, 88, 940, SERIF); g.fillText(name, W / 2, 282);
    const n = all.length, room = H - 262 - 300 - 250, row = Math.max(7, Math.min(46, room / Math.max(1, n))), fr = frame(W, n, { row, wide: 430, m: 470, rail: 440 }); g.save(); g.translate(0, 250); hang(g, { ...fr, h: H }, all, { animal: animal(), sheet }); g.restore();
    g.fillStyle = card.wall; g.fillRect(0, H - 176, W, 176); g.fillStyle = inkOn(card.wall); fit(t("pic", { n: me?.lines.length ?? 0, s: name }).replace(/&#(\d+);/g, (_, x) => String.fromCharCode(+x)), 52, 960, SERIF); g.fillText(said(w.pic, { n: me?.lines.length ?? 0, s: name }), W / 2, H - 96); g.fillStyle = softOn(card.wall); fit(w.pic2, 33, 960, '"Inter","PingFang SC","Noto Sans SC",sans-serif', 500); g.fillText(w.pic2, W / 2, H - 44);
    return await new Promise(r => c.toBlob(r, "image/jpeg", .93));
  }
  const send = async (b: HTMLButtonElement, text: string, url: string, file: File | null): Promise<"sent" | "no" | "can't"> => { void b; try { if (file && navigator.canShare?.({ files: [file] }) && matchMedia("(pointer: coarse)").matches) { await navigator.share({ files: [file], text }); return "sent"; } if (!file && navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text, url }); return "sent"; } } catch { return "no"; } return "can't"; };
  const link = () => `${location.origin}${location.pathname}?s=${code}${me && !sample ? `&b=${me.n}` : ""}`;
  async function show(b: HTMLButtonElement): Promise<void> {
    b.disabled = true; const blob = await picture(); b.disabled = false; if (!blob) return; const file = new File([blob], "scarf.jpg", { type: "image/jpeg" }), text = said(w.pic, { n: me?.lines.length ?? 0, s: name }); if (await send(b, text, link(), file) !== "can't") return;
    const url = URL.createObjectURL(blob), d = document.createElement("div"); d.className = "cd-look"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", text); d.innerHTML = `<img src="${url}" alt="${esc(text)}"><div><a class="cd-b" href="${url}" download="scarf.jpg">${w.save}</a><button type="button" class="cd-b cd-two">${w.close}</button></div>`; document.body.append(d); const shut = () => { d.remove(); removeEventListener("keydown", key); setTimeout(() => URL.revokeObjectURL(url), 4000); b.focus(); }, key = (e: KeyboardEvent) => { if (e.key === "Escape") shut(); }; addEventListener("keydown", key); d.addEventListener("click", e => { if (!(e.target as HTMLElement).closest("a,img")) shut(); }); $<HTMLElement>("a", d)!.focus();
  }
  async function bring(b: HTMLButtonElement): Promise<void> { const text = said(w.invite, { s: name }); if (await send(b, text, link(), null) === "can't") { const was = b.textContent; b.textContent = (await copy(`${text} ${link()}`)) ? w.copied : link(); setTimeout(() => { b.textContent = was; }, 2200); } }

  panel(); new ResizeObserver(() => { if (!busy) size(); }).observe(wallEl); size(); const tall = () => root.style.setProperty("--sheet", `${say.offsetHeight}px`); new ResizeObserver(tall).observe(say); tall(); root.dataset.on = "";
  // now and then it hops, to be looked at
  if (!still) setInterval(() => { if (document.hidden || busy || scrollY > 300 || all.length > 60) return; const t0 = performance.now(), go = (x: number) => { const k = Math.min(1, (x - t0) / 520); if (busy) return; paint(1, Math.abs(Math.sin(k * Math.PI * 2)) * .5); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, 7000);
  (window as unknown as { plCard: object }).plCard = { picture: () => picture(), me: () => me, here };   // the walk in scripts/card-test.mjs reads these
})();
