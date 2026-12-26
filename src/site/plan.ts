/* /plan (scripts/seo/plan-page.mjs), bundled into site/plan.js by npm run site:check: a store's whole plan at an address of
   its own. Two taps or one line and every filing is there; a name typed goes up on the sign; what's done is ticked, and a
   sheet of paper comes off the windows for it; one press makes the picture and the address people send. Nothing here asks
   for an account, and nothing a person types leaves their browser unless they send it or ask us to keep it.

   What the plan holds is in its address (planLink.ts), so the address bar, the Back button, a bookmark and a friend all have
   the same plan. The picture is front.ts's. Every word is the page's own (data-w): no Chinese is written in this file. */
import { qrMatrix } from "../qr.ts";
import { poster, square, PIECES, type Foot, type Look } from "./front.ts";
import { an, down, frontOf, inHant, lineOf, monthSay, months, read, short, SIGNS, tidyName, write, type City, type Plan, type Row } from "./planLink.ts";
import { fixEmail, tidyEmail } from "../emailFix.ts";

type Words = Record<string, string>;
type Lists = { month: string; mon: string[] | null; short: string[] | null; colors: string[]; wall: [string, string]; wallm: [string, string]; wallo: [string, string]; call: Record<string, string> };
type Index = { d: string; cities: [string, string, string, string[], number[], string, string, string, string][]; kinds: [string, string, string, ...string[]][] };
type W = Window & { dataLayer?: unknown[]; plIds?: () => { sid?: string; vid?: string } };

const root = document.querySelector<HTMLElement>("[data-plan]");
if (root) start(root);

function start(R: HTMLElement): void {
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => R.querySelector<T>(q)!, l = +R.dataset.l! as 0 | 1, zh = l === 1, hant = R.dataset.hant === "1", w = JSON.parse(R.dataset.w!) as Words, ws = w as unknown as Lists, first = JSON.parse(R.dataset.first!) as { kinds: string[]; cities: string[] };
  const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!), put = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m)), cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const track = (event: string, more: object = {}) => { try { ((window as W).dataLayer ??= []).push({ event, lang: document.documentElement.lang, ts: Date.now(), ...more }); } catch { /* counting never stops the page */ } };
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, wechat = /MicroMessenger/i.test(navigator.userAgent);
  const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* a private window: the address still has it */ } } };

  /* ---------------------------------------------------------------- the plan, and where it's kept */
  const MINE = "placetta-plan", KEEP = "placetta-start", HAND = "placetta-handoff";
  let P: Plan = read(location.search, location.hash), idx: Index | null = null, city: City | null = null, guest = false, src = "", opened = "", missed = "";
  const mine = store.get(MINE), q0 = new URLSearchParams(location.search), theirs = P.name; src = (q0.get("from") ?? "").slice(0, 40);
  // back on their own plan, under the name they have just written on the home page's sign, if they wrote one
  if (!P.kind && !P.city && mine) { P = read(mine.split("#")[0], mine.split("#")[1] ?? ""); if (src && theirs) P.name = theirs; }
  // a plan with a name on it, sent by somebody: its address says nothing of where on our site it was asked for (keep, below,
  // takes that out). One that does was asked for by whoever is reading it, on a page of ours, and the name on it is their own
  else if (!src && (P.name || P.done.length)) { const m = mine ? read(mine.split("#")[0], mine.split("#")[1] ?? "") : null; guest = !m || m.kind !== P.kind || m.city !== P.city || m.name !== P.name; }
  const kindOf = () => idx?.kinds.find((k) => k[0] === P.kind), cityOf = () => idx?.cities.find((c) => c[0] === P.city);
  const kindName = () => { const k = kindOf(); return k ? ws.call[k[0]] ?? k[1 + l] : ""; }, cityName = () => cityOf()?.[1 + l] as string ?? "";
  const plan = () => (city && P.kind ? city.g[P.kind] : undefined), rows = () => { const g = plan(); return g ? g.f.map((n) => city!.f[n]) : []; }, isDone = (r: Row) => P.done.includes(short(r[6].i)), doneOf = () => rows().filter(isDone).length;
  /** The address says what's on the page, always: whatever way they copy it, it's the plan. */
  function keep(edit = true): void {
    if (edit && guest) { guest = false; drawGuest(); }
    h.dataset.store = P.name.trim(); const at = write(P); if (location.search + location.hash !== at) history.replaceState(history.state, "", location.pathname + at); if (!guest && P.kind && P.city) store.set(MINE, at);
  }

  /** The app's own free plan, for what has no ready list here: any business, any place, no account (src/cloud/handoff.ts). */
  const drawn = (line: string) => `/app/?line=${encodeURIComponent(line.slice(0, 140)).replace(/%20/g, "+")}`;

  const cached = new Map<string, Promise<City | null>>();
  const load = (slug: string) => { let p = cached.get(slug); if (!p) { p = fetch(`/guides/plan/${slug}.json`).then((r) => (r.ok ? (r.json() as Promise<City>) : null)).catch(() => null).then((c) => { if (!c) cached.delete(slug); return c && hant ? inHant(c) : c; }); cached.set(slug, p); } return p; };
  const list = fetch(`/guides/plan/index${hant ? ".hant" : ""}.json`).then((r) => (r.ok ? (r.json() as Promise<Index>) : null)).catch(() => null);

  /* ---------------------------------------------------------------- the picture */
  const pic = $<HTMLCanvasElement>("[data-pic]"), photos = new Map<string, Promise<HTMLImageElement | null>>();
  const photo = (name: string) => { let p = photos.get(name); if (!p) { p = (async () => { for (const ext of ["avif", "jpg"]) { const i = new Image(); i.decoding = "async"; i.src = `/media/plan/${name}.${ext}`; try { await i.decode(); return i; } catch { /* an older browser: the next kind */ } } return null; })(); photos.set(name, p); } return p; };
  let shut: HTMLImageElement | null = null, open: HTMLImageElement | null = null, off: number[] = [], whole = 0, frame = 0, seen = "";
  const scene = () => (frontOf(P.kind) === "garage" ? "garage" : "shop") as "shop" | "garage", ways = () => ({ cafe: ["shop-shut", "shop-cafe"], shop: ["shop-shut", "shop-room"], garage: ["garage-shut", "garage-open"] })[frontOf(P.kind)];
  const words = (): Look["words"] => { const n = rows().length, all = n > 0 && doneOf() === n, [y, m] = P.open.split("-"), o = { c: cityName(), y: y ?? "", m: m ? +m : "", M: m && ws.mon ? ws.mon[+m - 1] : "" }, [big, small] = all ? ws.wallo : P.open ? ws.wallm : ws.wall; return { big: put(big, o), small: put(small, o) }; };
  const look = (): Look => ({ shut: shut!, open, scene: scene(), name: P.name.trim() || w.name, hint: !P.name.trim(), sign: P.sign, off, whole, words: words(), zh });
  function paint(): void { if (!shut) return; const px = Math.min(1200, Math.round(Math.max(280, pic.clientWidth || 432) * Math.min(2.5, devicePixelRatio || 1))); square(pic, look(), px); pic.setAttribute("aria-label", put(w.alt, { name: P.name.trim() || w.yours })); }
  /** What's done now, and the picture on its way there: a sheet comes down, the last filing opens the door. */
  async function scenery(move: boolean): Promise<void> {
    const [a, b] = ways(), n = rows().length, d = doneOf(), all = PIECES[scene()], to = down(d, n, all.length), key = a + b; shut = await photo(a); if (!shut) { $(".pn-pic").hidden = true; return; } $(".pn-pic").hidden = false;
    if (key !== seen) { seen = key; off = all.map(() => 0); whole = 0; open = null; move = false; }
    if (d > 0 && !open) { paint(); const o = await photo(b); if (seen === key) open = o; }
    const goal = all.map((_, i) => (i < to ? 1 : 0)), end = n > 0 && d === n ? 1 : 0; cancelAnimationFrame(frame);
    if (!move || calm()) { off = goal; whole = end; paint(); return; }
    const from = off.slice(), w0 = whole, t0 = performance.now(), MS = 620;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / MS), e = 1 - (1 - k) ** 3; off = goal.map((g, i) => (from[i] ?? 0) + (g - (from[i] ?? 0)) * e); whole = w0 + (end - w0) * e; paint(); if (k < 1) frame = requestAnimationFrame(step); }; frame = requestAnimationFrame(step);
  }
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts; if (fonts) Promise.all(['600 60px "Inter"', '400 120px "Newsreader"'].map((f) => fonts.load(f, "Aa"))).then(() => paint(), () => {});
  new ResizeObserver(() => paint()).observe(pic);

  /* ---------------------------------------------------------------- what and where, a tap each */
  const h = $("[data-h]"), ask = $("[data-ask]"), tiles = $("[data-tiles]"), where = $("[data-where]"), find = $<HTMLInputElement>("[data-find]"), chips = $("[data-chips]"), none = $("[data-none]"), firstChips = chips.innerHTML;
  const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[.,'’\s-]+/g, " ").trim();
  function drawAsk(): void {
    if (idx) document.documentElement.classList.remove("pn-has");
    const need = !P.kind || (idx && !kindOf()) ? "kind" : !P.city || (idx && !cityOf()) ? "city" : ""; ask.hidden = !need; tiles.hidden = need !== "kind"; where.hidden = need !== "city"; for (const q of ["[data-card]", "[data-list]", "[data-end]"]) $(q).hidden = !!need || !city; $("[data-sub]").hidden = need ? !missed || need === "city" : !city;
    $("[data-miss]").hidden = !missed || need !== "kind";
    if (need) { h.textContent = need === "city" ? w.askCity : missed || (cityName() ? put(w.askKindIn, { c: cityName() }) : w.askKind); if (missed && need === "kind") $("[data-sub]").textContent = w.miss; bar(false); }
    // a city that has no list for some kinds of business offers the ones it has
    if (need === "kind") for (const b of tiles.querySelectorAll<HTMLElement>("[data-k]")) b.hidden = !!city && !city.g[b.dataset.k!];
    if (need === "city") cities();
  }
  function cities(): void {
    const q = fold(find.value), k = kindOf(); none.hidden = true;
    if (!q) { chips.innerHTML = firstChips; if (idx && k) for (const b of chips.querySelectorAll<HTMLElement>("[data-c]")) { const c = idx.cities.find((x) => x[0] === b.dataset.c); if (c && !c[4].includes(idx.kinds.indexOf(k))) b.remove(); } return; }
    if (!idx) return; const n = k ? idx.kinds.indexOf(k) : -1;
    const hits = idx.cities.map((c) => { const all = [c[1], c[2], ...c[3], c[5], c[6], c[7]].map(fold).filter(Boolean); return { c, s: all[0].startsWith(q) || all[1].startsWith(q) ? 0 : all.some((x) => x.startsWith(q)) ? 1 : all.some((x) => x.includes(q)) ? 2 : 9 }; }).filter((x) => x.s < 9 && (n < 0 || x.c[4].includes(n))).sort((a, b) => a.s - b.s).slice(0, 14);
    chips.innerHTML = hits.map(({ c }) => `<button type="button" data-c="${c[0]}">${esc(c[1 + l])}<small>${esc(c[5] === "United States" ? c[7] : c[5 + l])}</small></button>`).join("");
    if (!hits.length) { const said = tidyName(find.value).trim(); none.innerHTML = `${esc(put(w.none, { q: said }))} <a href="${esc(drawn(zh ? `在${said}开${kindName()}` : `${cap(kindName())} in ${said}`))}">${esc(w.ask)}</a>`; none.hidden = false; }
  }
  tiles.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("button"); if (!b) return;
    if (b.dataset.more !== undefined) { list.then((i) => { if (!i) return; b.remove(); tiles.insertAdjacentHTML("beforeend", i.kinds.filter((k) => !first.kinds.includes(k[0]) && (!city || city.g[k[0]])).map((k) => `<button type="button" class="pn-tile pn-tile-t" data-k="${k[0]}"><span>${esc(cap(ws.call[k[0]] ?? k[1 + l]))}</span></button>`).join("")); tiles.querySelector<HTMLElement>(".pn-tile-t")?.focus(); }); return; }
    pick({ kind: b.dataset.k! }, "tile");
  });
  find.addEventListener("input", cities); find.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); chips.querySelector<HTMLElement>("[data-c]")?.click(); } });
  where.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-c]"); if (b) pick({ city: b.dataset.c! }, find.value ? "found" : "chip"); });
  where.addEventListener("pointerdown", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-c]"); if (b) load(b.dataset.c!); }, { passive: true });

  function pick(x: Partial<Plan>, how: string): void {
    missed = ""; const was = P.kind && P.city; Object.assign(P, x); if (was) P.done = []; else history.pushState(null, "", location.href); opened = ""; keep(); track("plan_pick", { ...x, how }); show(true);
  }

  /* ---------------------------------------------------------------- the plan on the page */
  const line = $("[data-rows]"), later = $("[data-later]"), count = $("[data-count]");
  function heading(): void {
    // the two words that make it theirs are the ones they can change, in the line itself
    const sel = (which: "kind" | "city") => { const cur = which === "kind" ? kindName() : cityName(), n = idx!.kinds.findIndex((k) => k[0] === P.kind);
      const opts = which === "kind" ? idx!.kinds.map((k, i) => (cityOf()![4].includes(i) ? `<option value="${k[0]}"${k[0] === P.kind ? " selected" : ""}>${esc(cap(ws.call[k[0]] ?? k[1 + l]))}</option>` : "")).join("")
        : [...new Set(idx!.cities.map((c) => c[5 + l]))].map((g) => `<optgroup label="${esc(g)}">${idx!.cities.filter((c) => c[5 + l] === g && c[4].includes(n)).map((c) => `<option value="${c[0]}"${c[0] === P.city ? " selected" : ""}>${esc(c[1 + l])}</option>`).join("")}</optgroup>`).join("");
      return `<span class="pn-pick"><span aria-hidden="true">${esc(cur)}</span><select data-to="${which}" aria-label="${esc(which === "kind" ? w.pickKind : w.pickCity)}">${opts}</select></span>`; };
    h.innerHTML = esc(put(w.h, { a: an(kindName()) })).replace("{k}", () => sel("kind")).replace("{c}", () => sel("city"));
  }
  h.addEventListener("change", (e) => { const s = e.target as HTMLSelectElement; pick({ [s.dataset.to!]: s.value }, "heading"); });

  /** A fee breaks after "to" and nowhere else: "$2,030 to" over "$4,496" on a phone, "Insurer's price" on one line. */
  const price = (s: string) => esc(s).replace(/ /g, "\u00a0").replace(/(\u00a0(?:to|\u81f3))\u00a0/, "$1 ");
  /** A fee nobody here has read yet is a way to it: the agency's own page, a tap away (src/forms/fees.ts, ITS_PAGE). */
  const cost = (r: Row) => (r[4] === "See its page" ? `<a href="${esc(r[6].w ?? r[6].u)}" target="_blank" rel="noopener" data-site="fee" aria-label="${esc(`${w.fee}: ${r[l]}. ${w.site}`)}">${price(r[4 + l] as string)}</a>` : price(r[4 + l] as string));
  function row(r: Row, first: boolean): string {
    const m = r[6], id = short(m.i), on = isDone(r), wide = opened === id, fact = (t: string, v?: [string, string]) => (v ? `<div><dt>${t}</dt><dd>${esc(v[l])}</dd></div>` : "");
    return `<li class="pn-i${on ? " on" : ""}${first ? " now" : ""}${wide ? " wide" : ""}" data-id="${id}"><button type="button" class="pn-tick" role="checkbox" aria-checked="${on}" aria-label="${esc(`${w.done}: ${r[l]}`)}"><svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true"><circle cx="14" cy="14" r="12.25"/><path d="M8.6 14.4l3.7 3.7 7.2-8"/></svg></button><button type="button" class="pn-row" aria-expanded="${wide}" aria-controls="pn-${id}">${first ? `<i>${doneOf() ? w.next : w.first}</i>` : ""}<b>${esc(r[l])}</b><small>${esc(r[2 + l])}</small></button><em${/\d/.test(r[4]) || r[4] === "Free" ? "" : ' class="soft"'}>${cost(r)}</em><div class="pn-more" id="pn-${id}"${wide ? "" : " hidden"}>${m.p ? `<p>${esc(m.p[l])}</p>` : ""}<dl>${fact(w.fee, m.n)}${fact(w.takes, m.t)}${fact(w.renews, m.r)}${fact(w.how, m.m)}</dl><p class="pn-links">${m.w && m.m?.[0] !== "Nothing to file" ? `<a href="${esc(m.u)}" target="_blank" rel="noopener" data-site="file">${/\.pdf$/i.test(m.u) ? w.form : w.file}</a>` : ""}<a href="${esc(m.w ?? m.u)}" target="_blank" rel="noopener" data-site="page">${w.site}</a><a href="/guides/${!zh ? "" : hant && !m.s ? "zh-hant/" : "zh/"}forms/${esc(m.i)}.html${hant && m.s ? "#script=hant" : ""}" data-fill>${w.fill}</a></p>${PAPER[m.i] ? `<figure class="pap pn-pap" data-paper="${esc(m.i)}"></figure>` : ""}</div></li>`;
  }

  /* the agency's own form with their store on it. Seventeen are pictures with a place for every answer (site/img/paper,
     npm run seo:papers), written on by the code that does it on the home page, which the build hands over as paper.js:
     every plan in the United States holds at least one. Nothing of it loads until a row that has one is opened */
  type Sheet = { w: number; h: number; y: number; on: unknown[][] }; type Pen = { rows: (j: Sheet, f: object, ph: string) => string; size: (j: Sheet) => string };
  const PAPER = JSON.parse(R.dataset.papers!) as Record<string, string>, sheets = new Map<string, Promise<Sheet | null>>(); let pen: Promise<Pen | null> | null = null;
  const getPen = () => (pen ??= new Promise((ok) => { const s = document.createElement("script"), c = document.createElement("link"); let left = 2; const one = () => { if (!--left) ok((window as { placettaPaper?: Pen }).placettaPaper ?? null); }; c.rel = "stylesheet"; s.onload = c.onload = one; s.onerror = c.onerror = () => ok(null); c.href = "/paper.css"; s.src = "/paper.js"; document.head.append(c, s); }));
  const getSheet = (id: string) => { let p = sheets.get(id); if (!p) { p = fetch(`/img/paper/${id}.json`).then((r) => (r.ok ? (r.json() as Promise<Sheet>) : null)).catch(() => null); sheets.set(id, p); } return p; };
  async function paper(): Promise<void> {
    const f = R.querySelector<HTMLElement>(".pn-i.wide [data-paper]"); if (!f) return; const id = f.dataset.paper!, [p, j] = await Promise.all([getPen(), getSheet(id)]), c = cityOf(); if (!p || !j || !c) return;
    if (!f.firstChild) f.innerHTML = `<div class="pap-w" style="${p.size(j)};--ny:${((j.y / j.h) * 100).toFixed(1)}"><div class="pap-s still"><img src="/img/paper/${id}.webp" alt="" width="${j.w}" height="${j.h}" decoding="async"><div class="pap-i" aria-hidden="true"></div></div></div><figcaption></figcaption>`;
    // an agency here takes a name in English letters, so a Chinese one stays on the sign
    const said = P.name.trim(), name = /[\u2e80-\u9fff\uac00-\ud7af]/.test(said) ? "" : said; f.querySelector(".pap-i")!.innerHTML = p.rows(j, { name, city: c[0] === "new-york-city" ? "New York" : c[1], st: c[7] }, w.papn); f.querySelector("figcaption")!.textContent = put(name ? w.paper : said ? w.paper1 : w.paper0, { f: PAPER[id] });
  }
  function drawRows(): void {
    const all = rows(), to = all.filter((r) => !r[6].y), aft = all.filter((r) => r[6].y), next = to.find((r) => !isDone(r)) ?? aft.find((r) => !isDone(r)); if (!opened && next) opened = short(next[6].i);
    const drawn = R.querySelector<HTMLElement>(".pn-i.wide [data-paper]"); line.innerHTML = to.map((r) => row(r, r === next)).join(""); later.innerHTML = aft.map((r) => row(r, r === next)).join(""); later.hidden = $("[data-after]").hidden = !aft.length; counted();
    if (drawn?.firstChild) R.querySelector(`.pn-i.wide [data-paper="${drawn.dataset.paper}"]`)?.replaceWith(drawn); paper();
  }
  const counted = () => { const g = plan()!, n = g.f.length, d = doneOf(), all = d === n, s = all ? w.all : put(w.count, { d, n }), [sum, more, free] = g.c; count.textContent = s;
    $("[data-sub]").textContent = all ? w.allp : put(city!.partial ? w.part : free === n ? w.subfree : sum ? (more ? w.sub : w.subf) : more ? w.subv : w.subn, { n, g: g.k, f: sum, c: cityName() }); document.querySelector("[data-bar-n]")!.textContent = s;
    // with everything done there is nothing left to file, and every permit still renews
    for (const o of R.querySelectorAll("[data-offer]")) o.textContent = all ? w.renew : w.offer; $("[data-offerp]").textContent = all ? w.renewp : w.offerp; };
  function draw(): void {
    const g = plan(), k = kindOf(), c = cityOf(); if (!g || !k || !c || !city) return; heading();
    const [, m, d] = city.d.split("-").map(Number), day = put(w.day, { M: ws.mon ? ws.mon[m - 1] : "", m, d }); $("[data-src]").innerHTML = `${esc(put(w.src, { d: day }))} <a href="${esc(g.u[l])}">${esc(w.guide)}</a>`;
    drawRows(); drawMine(); drawGuest(); document.title = `${P.name.trim() ? P.name.trim() + ", " : ""}${put(zh ? w.h : `${cap(kindName())} in {c}`, { a: "", k: kindName(), c: cityName() })} | Placetta`;
    const go = `/start?kind=${P.kind}&city=${P.city}&lang=${zh ? "zh" : "en"}${hant ? "#script=hant" : ""}`; for (const a of document.querySelectorAll<HTMLAnchorElement>("[data-hire]")) a.href = go;
  }

  R.addEventListener("click", (e) => {
    const t = e.target as HTMLElement, li = t.closest<HTMLElement>(".pn-i"); if (!li) return; const id = li.dataset.id!;
    if (t.closest(".pn-tick")) { tick(id); return; }
    const out = t.closest<HTMLElement>("[data-site]"); if (out) track("plan_site", { id, to: out.dataset.site }); if (t.closest(".pn-row")) { opened = opened === id ? "-" : id; if (opened === id) track("plan_open", { id }); for (const x of R.querySelectorAll<HTMLElement>(".pn-i")) { const on = x.dataset.id === opened; x.classList.toggle("wide", on); x.querySelector(".pn-row")!.setAttribute("aria-expanded", String(on)); x.querySelector<HTMLElement>(".pn-more")!.hidden = !on; } paper(); }
  });
  function tick(id: string): void {
    const on = !P.done.includes(id); P.done = on ? [...P.done, id] : P.done.filter((x) => x !== id); if (on && opened === id) opened = ""; keep();
    // the rows are drawn again around the one they're on, which keeps its focus
    const y = R.querySelector<HTMLElement>(`[data-id="${id}"]`)!.getBoundingClientRect().top; drawRows(); const li = R.querySelector<HTMLElement>(`[data-id="${id}"]`)!; li.querySelector<HTMLElement>(".pn-tick")!.focus({ preventScroll: true }); if (on) li.classList.add("just"); scrollBy(0, li.getBoundingClientRect().top - y);
    scenery(true); const n = rows().length, d = doneOf(); track("plan_tick", { done: d, of: n, on }); if (on && d === n) track("plan_all_done", { of: n });
  }

  /* ---------------------------------------------------------------- the name, the sign, the month */
  const name = $<HTMLInputElement>("[data-name]"), colors = $("[data-colors]"), when = $<HTMLSelectElement>("[data-when]"); let named = false;
  colors.innerHTML = SIGNS.map(([c], i) => `<label title="${esc(ws.colors[i])}"><input type="radio" name="pn-sign" value="${i}" aria-label="${esc(ws.colors[i])}"><span style="--c:${c}"></span></label>`).join("");
  when.insertAdjacentHTML("beforeend", months(new Date()).map((m) => `<option value="${m}">${esc(monthSay(m, ws))}</option>`).join(""));
  function drawMine(): void {
    if (document.activeElement !== name) name.value = P.name; if (P.open && ![...when.options].some((o) => o.value === P.open)) when.insertAdjacentHTML("beforeend", `<option value="${P.open}">${esc(monthSay(P.open, ws))}</option>`); when.value = P.open; for (const i of colors.querySelectorAll("input")) i.checked = +i.value === P.sign;
  }
  name.addEventListener("input", () => { P.name = tidyName(name.value); keep(); paint(); paper(); if (!named && P.name.trim().length > 1) { named = true; track("plan_named"); } });
  name.addEventListener("keydown", (e) => { if (e.key === "Enter") name.blur(); }); name.addEventListener("blur", () => { P.name = P.name.trim(); name.value = P.name; keep(); });
  colors.addEventListener("change", (e) => { P.sign = +(e.target as HTMLInputElement).value; keep(); paint(); track("plan_sign", { sign: P.sign }); }); when.addEventListener("change", () => { P.open = when.value; keep(); paint(); track("plan_month", { month: P.open }); });
  pic.addEventListener("click", () => { if (!guest) name.focus(); });
  /** Somebody else's plan says whose it is, and one press makes the reader's own: the same business and city, a blank sign. */
  function drawGuest(): void { $("[data-guest]").hidden = !guest; $("[data-mine]").hidden = guest; if (guest) $("[data-guest-t]").textContent = P.name.trim() ? put(w.guest, { name: P.name.trim() }) : w.guest0; }
  $("[data-own]").addEventListener("click", () => { track("plan_own", { kind: P.kind, city: P.city }); guest = false; P = { ...P, name: "", done: [], open: "" }; opened = ""; keep(); draw(); scenery(true); name.focus(); });

  /* ---------------------------------------------------------------- sending it */
  const sheet = $<HTMLDialogElement>("[data-sheet]"), img = $<HTMLImageElement>("[data-poster]"), way = (k: string) => sheet.querySelector<HTMLButtonElement>(`[data-way="${k}"]`)!; let file: File | null = null, blobUrl = "";
  const HOME = "https://www.placetta.com", addressOf = (how: "whole" | "public") => HOME + location.pathname + write(P, how);
  const talk = () => { const o = { name: P.name.trim(), c: cityName(), k: kindName(), a: an(kindName()) }, n = rows().length; return put(!o.name ? w.text0 : n && doneOf() === n ? w.texto : w.text, o); };
  async function send(): Promise<void> {
    track("plan_send_open", { named: !!P.name.trim(), done: doneOf() }); await scenery(false); if (!shut) return;
    // the picture is for everyone: its code opens the plan with the name on it, and says nothing of how far along they are
    const pub = addressOf("public").replace("://www.", "://"), bare = pub.replace(/#.*/, ""), code = (u: string) => { try { return new TextEncoder().encode(u).length <= 134 ? qrMatrix(u) : null; } catch { return null; } };
    const foot: Foot = { lead: w.foot, site: w.footsite, qr: code(pub) ?? code(bare) }, c = poster(look(), foot), blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.92)); if (!blob) return;
    if (blobUrl) URL.revokeObjectURL(blobUrl); blobUrl = URL.createObjectURL(blob); const called = (P.name.trim() || "plan").replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 40) || "plan"; file = new File([blob], `${called}.jpg`, { type: "image/jpeg" });
    // WeChat's own browser saves and forwards a picture only when it's a plain address in the page
    img.src = wechat ? c.toDataURL("image/jpeg", 0.9) : blobUrl; img.alt = pic.getAttribute("aria-label") ?? "";
    $("[data-sheet-h]").textContent = P.name.trim() ? put(w.sendh, { name: P.name.trim() }) : w.sendh0; way("link").textContent = w.link; $("[data-hold]").hidden = !wechat; way("pic").hidden = wechat; way("pic").textContent = shares() ? w.pic : w.savepic;
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", ""); document.documentElement.classList.add("pn-held");
  }
  const shares = () => { try { return !!file && !!navigator.canShare?.({ files: [file] }) && matchMedia("(pointer: coarse)").matches; } catch { return false; } };
  for (const b of document.querySelectorAll("[data-send]")) b.addEventListener("click", () => { send(); });
  sheet.addEventListener("close", () => document.documentElement.classList.remove("pn-held")); sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); }); $("[data-close]").addEventListener("click", () => sheet.close());
  way("pic").addEventListener("click", async () => {
    if (!file) return; if (shares()) { try { await navigator.share({ files: [file], text: `${talk()} ${addressOf("public")}` }); track("plan_sent", { how: "share", named: !!P.name.trim() }); } catch { /* they changed their mind */ } return; }
    const a = document.createElement("a"); a.href = blobUrl; a.download = file.name; a.click(); track("plan_sent", { how: "save", named: !!P.name.trim() });
  });
  way("link").addEventListener("click", async () => {
    const t = `${talk()} ${addressOf("whole")}`; let ok = true; try { await navigator.clipboard.writeText(t); } catch { const x = document.createElement("textarea"); x.value = t; x.setAttribute("readonly", ""); x.style.cssText = "position:fixed;left:0;top:0;opacity:0"; sheet.append(x); x.select(); try { ok = document.execCommand("copy"); } catch { ok = false; } x.remove(); }
    way("link").textContent = ok ? w.copied : addressOf("whole"); track("plan_sent", { how: "link", named: !!P.name.trim() });
  });
  way("print").addEventListener("click", () => { sheet.close(); track("plan_sent", { how: "print" }); print(); });

  /* ---------------------------------------------------------------- having it done, and having it kept */
  /** The line that opened this plan from the home page (site/landing.js, startPlan), while it is still this plan's. */
  const typed = (): string => { try { const t = JSON.parse(store.get("placetta-typed") ?? "null") as { v: string; kind: string; city: string; at: number } | null; return t && t.kind === P.kind && t.city === P.city && Date.now() - t.at < 864e5 ? String(t.v).slice(0, 160) : ""; } catch { return ""; } };
  /** What the pay page and the app read when they get there: the business, the city, and the name on the sign. */
  const hand = (email = "") => { const k = kindOf(), c = cityOf(); if (!k || !c) return ""; const us = c[5] === "United States", line = lineOf(typed(), [k[1], k[2]], c, zh); let was: object = {}; try { was = JSON.parse(store.get(HAND) ?? "{}") as object; } catch { /* starts new */ }
    // near and sell are what a guide they came from was about: this plan's own line says both, and it may be another by now
    store.set(HAND, JSON.stringify({ email: "", ...was, ...(email ? { email } : {}), v: 1, at: Date.now(), plang: zh ? "zh" : "en", company: P.name.trim(), market: c[1] + (us && c[7] && !c[1].endsWith(c[7]) ? `, ${c[7]}` : ""), near: "", sell: "", line })); return line; };
  for (const a of document.querySelectorAll<HTMLAnchorElement>("[data-hire]")) a.addEventListener("click", () => { hand(); store.set(KEEP, JSON.stringify({ v: 1, at: Date.now(), kind: P.kind, city: P.city, typed: typed() })); track("plan_start", { kind: P.kind, city: P.city, done: doneOf() }); });
  const form = $<HTMLFormElement>("[data-keep]"), box = $<HTMLInputElement>("[data-contact]"), told = $("[data-said]"), leads = JSON.parse(R.dataset.leads!) as { url: string; key: string; table: string }; let slipped = "";
  const tell = (t: string, bad = false) => { told.textContent = t; told.hidden = false; told.classList.toggle("bad", bad); };
  /** The team hears of a request the minute it's saved (supabase/functions/intent): it is sent the saved row's id and reads
   *  the row itself. Someone with Global Privacy Control or Do Not Track on sends the id alone. */
  const hear = (id: string, email: string | null) => { let quiet = true; try { const n = navigator as Navigator & { globalPrivacyControl?: boolean }; quiet = !!n.globalPrivacyControl || n.doNotTrack === "1"; } catch { /* then as if it were on */ }
    const s = quiet ? null : store.get("placetta-vid"); fetch(`${leads.url}/functions/v1/intent`, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: id, ...(s ? { s, sig: "plan_request_submitted", path: location.pathname, email } : {}) }) }).catch(() => { /* the row is saved all the same */ }); };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));
  form.addEventListener("submit", (e) => {
    e.preventDefault(); const raw = box.value.trim(), v = /[@＠]/.test(raw) ? tidyEmail(raw) : raw.normalize("NFKC"), mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), wc = /^[A-Za-z][A-Za-z0-9_-]{5,19}$/.test(v), fix = fixEmail(raw); box.removeAttribute("aria-invalid");
    // a slip ("gmail.con") is asked about before anything is kept: one tap takes it, a second press keeps what they typed if it can exist
    if (fix && (fix.sure || slipped !== v)) { slipped = v; tell("", true); told.innerHTML = `<button type="button">${esc(put(w.did, { m: fix.to }))}</button>`; told.querySelector("button")!.addEventListener("click", () => { box.value = fix.to; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true })); }); return; }
    if (!mail && !wc) { box.setAttribute("aria-invalid", "true"); tell(w.keepbad, true); box.focus(); return; }
    const c = cityOf(), ids = (window as W).plIds?.() ?? {}; const row = { client_id: uuid(), source: "plan_page", page_lang: zh ? "zh" : "en", preferred_language: zh ? "zh" : "en", market: c?.[1] ?? null, contact_method: mail ? "email" : "wechat", email: mail ? v : null, wechat: mail ? null : v, company: P.name.trim() || null, answers: { via: "plan_page", kind: P.kind, city: P.city, business: kindOf()?.[1], place: c?.[1], line: hand(mail ? v : ""), open: P.open, done: doneOf(), of: rows().length, sid: ids.sid }, page_url: (location.origin + location.pathname + location.search).slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) };
    // kept in this browser until the database has it, as the home page keeps its own (site/landing.js outbox)
    const OUT = "placetta-outbox", held = () => { try { return JSON.parse(store.get(OUT) ?? "[]") as { client_id: string }[]; } catch { return []; } }; store.set(OUT, JSON.stringify([...held(), row].slice(-20)));
    tell(put(w.kept, { c: v })); track("plan_request_submitted", { source: "plan_page", contact_method: row.contact_method, kind: P.kind, market: row.market });
    fetch(`${leads.url}/rest/v1/${leads.table}`, { method: "POST", keepalive: true, headers: { apikey: leads.key, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }).then((r) => { if (r.ok) hear(row.client_id, row.email); if (r.ok || r.status === 409) store.set(OUT, JSON.stringify(held().filter((x) => x.client_id !== row.client_id))); }).catch(() => { /* sent on the next visit */ });
  });

  /* ---------------------------------------------------------------- the bar at the thumb, once the buttons are out of sight */
  const barEl = document.querySelector<HTMLElement>("[data-bar]")!, card = $("[data-card]"), endEl = $("[data-end]");
  const bar = (on: boolean) => { barEl.classList.toggle("on", on); barEl.setAttribute("aria-hidden", String(!on)); for (const b of barEl.querySelectorAll<HTMLElement>("a,button")) b.tabIndex = on ? 0 : -1; };
  if ("IntersectionObserver" in window) { const inSight = new Set<Element>(), io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) inSight.add(e.target); else inSight.delete(e.target); bar(!!plan() && !inSight.size && ask.hidden && scrollY > 200); }); io.observe(card); io.observe(endEl); }

  /* ---------------------------------------------------------------- drawing it all */
  let shown = "";
  async function show(top: boolean): Promise<void> {
    drawAsk(); idx ??= await list; if (!idx) { failed(); return; }
    if (P.kind && !kindOf()) P.kind = ""; if (P.city && !cityOf()) P.city = "";
    if (P.city) { const want = P.city, got = await load(want); if (P.city !== want) return; if (!got) { failed(); return; } city = got; if (P.kind && !city.g[P.kind]) {   // no ready list for the two together: the app draws one for any business in any place, with no account
        const k = kindOf()!; missed = put(w.missh, { K: cap(kindName()), k: kindName(), c: cityName() }); $<HTMLAnchorElement>("[data-draw]").href = drawn(lineOf(typed(), [k[1], k[2]], cityOf()!, zh)); track("plan_no_list", { kind: P.kind, city: P.city }); P.kind = ""; } } else city = null;
    const ids = new Set(rows().map((r) => short(r[6].i))); P.done = P.done.filter((x) => !city || !P.kind || ids.has(x)); drawAsk();
    if (plan()) { draw(); scenery(false); const key = P.kind + P.city; if (key !== shown) { shown = key; track("page_plan_shown", { source: src || (guest ? "friend" : "plan"), city: P.city, kind: P.kind, typed: !!typed(), page: "plan", from_friend: guest }); } }
    if (top) { scrollTo({ top: 0, behavior: "auto" }); if (!where.hidden && matchMedia("(pointer: fine)").matches) find.focus({ preventScroll: true }); else h.focus({ preventScroll: true }); }
  }
  function failed(): void { document.documentElement.classList.remove("pn-has"); h.textContent = w.fail; ask.hidden = true; const s = $("[data-sub]"); s.hidden = false; s.innerHTML = `<button type="button" class="gv-btn">${esc(w.again)}</button>`; s.querySelector("button")!.addEventListener("click", () => location.reload()); }
  addEventListener("popstate", () => { P = read(location.search, location.hash); opened = ""; show(false); });
  // where they came from and what they typed there were for this visit: they aren't part of the plan's address
  // everything the first screen needs is asked for at once, not one after the other
  if (P.city) load(P.city); if (P.kind && P.city) photo(ways()[0]); keep(false); show(false);
}
