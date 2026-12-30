import { applies, ISSUED, MAKER, PAPERS, SELL_PICS, SHELVES, SPOT_PICS, SPOTS, SPOTS_SHORT, type PaperId, type Sells, type T } from "./data";
import { dial, doorLink, pack, placeOf, pretty, unpack, type Contact, type Door } from "./link";
import { drawSign, H, PAINTS, signFonts, W } from "./sign";
import { el, icon, line, paperName, type Kid, type Lang } from "./view";

/* Making the sign: the shop's name, who it calls, and where each paper is, one tap each. The sign beside it is the sign:
   the door takes the name as it's typed and the code changes with every answer. The same maker on the website
   (placetta.com/door) and in the app, where it starts from what the store already told us. On the website it is one
   sentence with four blanks (site/book.css, the founder, 2026-12-26: "interactive fill in the blank children's books … as few
   items as possible", and "more professional not like a childrens toy"), and a choice each for what the shop sells and where
   its papers are. Anything
   more, a second person to call or one paper kept somewhere else, waits under it until it's wanted.

   What's typed goes into the code and stays with whoever typed it: this file sends nothing anywhere. */

export type Shop = { store: string; address: string; boss: Contact[]; sells: Sells[]; spots: Door["spots"]; missing: PaperId[]; paint: string };
const SELLS: Sells[] = ["food", "alcohol", "tobacco"];
export const NEW_SHOP: Shop = { store: "", address: "", boss: [], sells: ["food"], spots: {}, missing: [], paint: PAINTS[0].id };

export const doorOf = (s: Shop): Door => ({ store: s.store.trim(), address: s.address.trim(), boss: s.boss.filter(b => dial(b.phone)), spots: Object.fromEntries(Object.entries(s.spots).filter(([k]) => !s.missing.includes(k as PaperId))), place: placeOf(s.address), sells: s.sells });
/** What was kept, checked: it may be old, half there, or not ours. */
export function readShop(x: unknown): Shop {
  const s = (x && typeof x === "object" ? x : {}) as Partial<Shop>, str = (v: unknown) => (typeof v === "string" ? v : "");
  const boss = (Array.isArray(s.boss) ? s.boss : []).slice(0, 3).map(b => ({ name: str(b?.name).slice(0, 24), phone: str(b?.phone).slice(0, 20) }));
  let d: Door | null = null; try { d = unpack(pack({ store: str(s.store), address: str(s.address), boss: [], spots: (s.spots && typeof s.spots === "object" ? s.spots : {}) as Door["spots"], place: [], sells: [] })); } catch { /* not a shop */ }
  return { store: d?.store ?? "", address: d?.address ?? "", boss, sells: Array.isArray(s.sells) ? SELLS.filter(x => s.sells!.includes(x)) : ["food"], spots: d?.spots ?? {}, missing: (Array.isArray(s.missing) ? s.missing : []).filter((p): p is PaperId => typeof p === "string" && p in PAPERS), paint: PAINTS.some(p => p.id === s.paint) ? s.paint! : PAINTS[0].id };
}
/** The papers this shop could be asked for. */
export const shelvesFor = (s: Pick<Shop, "address" | "sells">) => { const d = { place: placeOf(s.address), sells: s.sells }; return SHELVES.map(x => ({ ...x, papers: x.papers.filter(p => applies(p, d)) })).filter(x => x.papers.length); };
/** If someone walked in now: what staff could hand over, what they'd call about, what isn't there at all. Papers nobody
 *  has said anything about count as a call, and only on a shelf that's been started. */
export function readyNow(s: Shop) {
  const shelves = shelvesFor(s).map(x => x.papers).filter(ps => ps.some(p => s.spots[p] !== undefined || s.missing.includes(p))), all = shelves.flat();
  const gone = all.filter(p => s.missing.includes(p)), found = all.filter(p => !gone.includes(p) && s.spots[p] !== undefined && s.spots[p] !== SPOTS.length - 1);
  return { of: all.length, found, asked: all.filter(p => !gone.includes(p) && !found.includes(p)), gone, issued: gone.filter(p => ISSUED.includes(p)) };
}
/** "San Jose, CA" out of a full address: all the pay page needs to start on the right city. */
export const cityIn = (address: string): string => { const p = address.split(",").map(x => x.trim()).filter(x => x && !/^(USA|US|United States)$/i.test(x)); const st = p.findIndex((x, i) => i > 0 && /^([A-Z]{2}|California|New York|Texas|Florida|Illinois|Washington|New Jersey)( \d{5}(-\d{4})?)?$/.test(x)); return st > 0 ? `${p[st - 1]}, ${p[st].replace(/ \d{5}.*$/, "")}` : ""; };

/** One sign as a picture, three times its size on the screen: 288 dots to the inch on letter paper. */
export const signPicture = (d: Door, paint: string, hant = false): Promise<Blob> => new Promise((ok, no) => { const c = document.createElement("canvas"); void signFonts().then(() => { drawSign(c, d, { paint, hant, scale: 3 }); c.toBlob(b => (b ? ok(b) : no(new Error("no picture"))), "image/png"); }); });

export type MakerOpts = { lang: Lang; shop?: Shop; /** the sign goes here instead of beside the questions (the app's desk) */ side?: HTMLElement; /** the page says what's ready itself */ quiet?: boolean; /** the questions as one sentence, on the left page of an open book, the sign on the right one */ book?: boolean; onChange?: (s: Shop) => void; /** what was done, by name only: "print", "save", "send", "get" */ onDo?: (what: string) => void; /** where the papers they don't have are got */ getHref?: (s: Shop, papers: PaperId[]) => string; onGet?: (s: Shop, papers: PaperId[]) => void };

export function mountMaker(root: HTMLElement, o: MakerOpts) {
  let shop = o.shop ?? NEW_SHOP, lang = o.lang, wait = 0, gone = false; const opened = new Set<string>(["health"]);
  const L = (x: (typeof MAKER)["name"], more?: Record<string, string>) => line(x, lang, shop.boss.find(b => b.name.trim())?.name.trim() ?? "", more), uid = `dm${Math.random().toString(36).slice(2, 7)}`;
  const box = el("div", "dm"), form = el("div", "dm-form"), side = el("div", "dm-side"), canvas = el("canvas", "dm-sign", [], { width: W, height: H, role: "img" });
  const rest = el("div", "dm-rest"), fits: (() => void)[] = [], pen = document.createElement("canvas").getContext("2d");
  if (o.book) { box.classList.add("dm-bk"); form.classList.add("bk-p", "bk-p1"); side.classList.add("bk-p", "bk-p2"); box.append(el("div", "bk", el("div", "bk-in", [form, side])), rest); root.append(box); new ResizeObserver(() => fits.forEach(f => f())).observe(form); }
  else if (o.side) { const b = el("div", "dm dm-alone", side); box.classList.add("dm-only"); box.append(form); root.append(box); o.side.append(b); } else { box.append(form, side); root.append(box); }

  const put = (x: Partial<Shop>, redraw = false) => { shop = { ...shop, ...x }; o.onChange?.(shop); if (redraw) draw(); else { ready(); paint(); } };
  const named = () => ({ ...doorOf(shop), store: shop.store.trim() || L(MAKER.yours) });
  function paint() { clearTimeout(wait); wait = window.setTimeout(() => { if (gone) return; drawSign(canvas, named(), { paint: shop.paint, hant: lang === "hant", scale: Math.min(2.5, Math.max(.4, (canvas.clientWidth || 400) * Math.min(3, window.devicePixelRatio || 1) / W)) }); canvas.setAttribute("aria-label", `${L(MAKER.yours)}: ${shop.store}`); const a = side.querySelector<HTMLAnchorElement>("[data-open]"); if (a) a.href = doorLink(doorOf(shop)).replace("https://www.placetta.com", ""); }, 40); }

  /* ---- the questions ---- */
  const field = (label: string, value: string, on: (v: string) => void, at: Record<string, unknown> = {}, why = "") => { const id = `${uid}-${at.name}`; return el("div", "dm-f", [el("label", "", label, { for: id }), el("input", "", [], { id, type: "text", autocomplete: "off", value, oninput: (e: Event) => on((e.target as HTMLInputElement).value), ...at }), why ? el("small", "", why) : null]); };
  // read from what the shop is now, not from what it was when the row was drawn: the first name and number were lost to that once
  const people = () => (shop.boss.length ? shop.boss : [{ name: "", phone: "" }]);
  const who = () => { const list = people(), set = (i: number, x: Partial<Contact>) => put({ boss: people().map((b, n) => (n === i ? { ...b, ...x } : b)) });
    return el("fieldset", "dm-who", [el("legend", "", L(MAKER.call)), ...list.map((b, i) => el("div", "dm-row", [
      el("input", "", [], { type: "text", name: `who-${i}`, autocomplete: "off", maxlength: 24, value: b.name, placeholder: line({ en: "Name", es: "Nombre", zh: "姓名" }, lang), "aria-label": line({ en: "Name", es: "Nombre", zh: "姓名" }, lang), oninput: (e: Event) => set(i, { name: (e.target as HTMLInputElement).value }) }),
      el("input", "", [], { type: "tel", name: `tel-${i}`, autocomplete: "off", maxlength: 20, value: b.phone, placeholder: "(408) 555-0142", "aria-label": line({ en: "Phone number", es: "Número de teléfono", zh: "电话号码" }, lang), oninput: (e: Event) => set(i, { phone: (e.target as HTMLInputElement).value }), onblur: (e: Event) => { const t = e.target as HTMLInputElement; if (dial(t.value)) { t.value = pretty(t.value); set(i, { phone: t.value }); } } }),
      i ? el("button", "dm-x", icon("x"), { type: "button", "aria-label": L(MAKER.less), onclick: () => put({ boss: people().filter((_, n) => n !== i) }, true) }) : null])),
    list.length < 3 ? el("button", "dm-more", [icon("plus"), el("span", "", L(MAKER.more))], { type: "button", onclick: () => { put({ boss: [...people(), { name: "", phone: "" }] }, true); form.querySelector<HTMLInputElement>(`[name="who-${shop.boss.length - 1}"]`)?.focus(); } }) : null]); };
  const LAST = SPOTS.length - 1;
  function paperRow(p: PaperId) {
    const v = shop.spots[p], none = shop.missing.includes(p), own = typeof v === "string", at = none ? "none" : own ? "own" : v === undefined ? "" : String(v), nm = line(paperName(p, { place: placeOf(shop.address) }), lang);
    const pick = (e: Event) => { const x = (e.target as HTMLSelectElement).value, spots = { ...shop.spots }, missing = shop.missing.filter(m => m !== p); delete spots[p]; if (x === "none") missing.push(p); else if (x === "own") spots[p] = " "; else if (x) spots[p] = +x; put({ spots, missing }, true); if (x === "own") form.querySelector<HTMLInputElement>(`[data-own="${p}"]`)?.focus(); else form.querySelector<HTMLSelectElement>(`[data-p="${p}"]`)?.focus(); };
    const opts: [string, string][] = [["", L(MAKER.ask)], ...SPOTS_SHORT.map((s, i): [string, string] => [String(i), L(s)]), ["own", L(MAKER.other)], ["none", L(MAKER.none)]];
    return el("li", `dm-p${none ? " none" : at ? " set" : ""}`, [el("span", "", nm), el("label", "dm-sel", [el("select", "", opts.map(([k, t]) => el("option", "", t, { value: k, selected: k === at })), { "data-p": p, name: `at-${p}`, "aria-label": nm, onchange: pick }), icon("down")]),
      own ? el("input", "dm-own", [], { type: "text", "data-own": p, name: `own-${p}`, autocomplete: "off", maxlength: 40, value: v.trim(), placeholder: L(MAKER.otherP), "aria-label": `${nm}: ${L(MAKER.other)}`, oninput: (e: Event) => put({ spots: { ...shop.spots, [p]: (e.target as HTMLInputElement).value || " " } }) }) : null]);
  }
  const shelves = () => { const list = shelvesFor(shop), free = list.flatMap(x => x.papers);
    return el("fieldset", "dm-papers", [el("legend", "", L(MAKER.papers)),
      el("div", "dm-all", [el("span", "", L(MAKER.all)), ...SPOTS.slice(0, LAST).map((s, i) => el("button", "", L(s), { type: "button", onclick: () => { const spots = { ...shop.spots }; for (const p of free) if (!shop.missing.includes(p) && typeof spots[p] !== "string") spots[p] = p === "payroll" ? LAST : i; put({ spots }, true); } }))]),
      ...list.map(x => { const set = x.papers.filter(p => shop.spots[p] !== undefined || shop.missing.includes(p)).length; const d = el("details", "dm-shelf", [el("summary", "", [el("b", "", L(x.name)), el("span", "", `${set} / ${x.papers.length}`), icon("down")]), el("ul", "", x.papers.map(paperRow))], { open: opened.has(x.id) || (x === list[0] && !opened.size) }); d.addEventListener("toggle", () => { if (d.open) opened.add(x.id); else opened.delete(x.id); }); return d; })]); };

  /* ---- the same questions as one sentence (o.book) ---- */
  // the sentence with its blanks in it, a | for each new line of the page; a blank runs to the margin and keeps the mark after it
  function told(x: T, blanks: Record<string, () => HTMLElement>) {
    fits.length = 0;
    return el("p", "bk-s", line(x, lang, " ").split("|").map(l => el("span", "bk-l", l.split(/((?:[^\s{}]+_)?\{\w+\}[.,，。！：:、]?)/).map((t): Kid => {
      const m = /^(?:([^{}]+)_)?\{(\w+)\}(.?)$/.exec(t); if (!m) return t.trim() ? el("span", "", t.trim()) : null;
      return el("span", `bk-nb${{ address: " bk-nw", who: " bk-ns", phone: " bk-nt" }[m[2]] ?? ""}`, [m[1] ? el("span", "", m[1].replace(/_/g, "\u00a0")) : null, blanks[m[2]](), m[3]]);
    }))));
  }
  function blank(cap: T, eg: string, value: string, on: (v: string) => void, at: Record<string, unknown>) {
    const i = el("input", "", [], { type: "text", autocomplete: "off", spellcheck: "false", size: 1, placeholder: eg, value, ...at }), b = el("label", "bk-b", [i, el("small", "", L(cap))]);
    // words too long for their blank get a line of their own, then get smaller, and are never cut; while one is being typed in it
    // stays at 16px or more, the size under which an iPhone zooms the whole page. Every size is measured as itself, never worked
    // out from another: where letters stand on whole pixels a smaller size isn't narrower by as much, and the end was cut
    // (docs/LESSONS.md, 2026-12-26). The letters' blanks in site/places.js ask themselves too
    const fit = () => {
      const nb = b.parentElement; if (!nb || !pen) return; b.classList.toggle("on", !!i.value); nb.classList.remove("own"); i.style.fontSize = "";
      const c = getComputedStyle(i), px = parseFloat(c.fontSize), face = c.fontFamily, words = i.value || eg, gap = (parseFloat(c.letterSpacing) || 0) * words.length; if (!(i.clientWidth > px)) return;
      const wide = (k: number) => { pen.font = `${c.fontStyle} ${c.fontWeight} ${px * k}px ${face}`; return pen.measureText(words).width + (gap + px * .45) * k; };
      // from the largest size it could be, down to the first at which nothing is cut
      const down = (to: number) => {
        for (let k = 1.1 * i.clientWidth / wide(1); ; k *= .96) {
          k = Math.min(1, Math.max(k, to)); i.style.fontSize = k < 1 ? `${k.toFixed(3)}em` : "";
          if (wide(k) <= i.clientWidth && i.scrollWidth <= i.clientWidth) return true;
          if (k <= to || to >= 1) return false;
        }
      };
      if (!down(18 / px)) { nb.classList.add("own"); down((i === document.activeElement ? 16 : 9) / px); }
    };
    i.addEventListener("input", () => { on(i.value); fit(); }); for (const e of ["change", "focus", "blur"]) i.addEventListener(e, fit); fits.push(fit); if (value) b.classList.add("on");
    return b;
  }
  const EG = { store: L(MAKER.egStore), address: "88 N First St, San Jose, CA 95113", who: L(MAKER.egWho), phone: "(408) 555-0142" };
  const setWho = (i: number, x: Partial<Contact>) => put({ boss: people().map((b, n) => (n === i ? { ...b, ...x } : b)) });
  const whoB = (i: number) => blank(MAKER.capWho, i ? "Sam" : EG.who, people()[i].name, v => setWho(i, { name: v }), { name: `who-${i}`, maxlength: 24, autocapitalize: "words" });
  const telB = (i: number) => { const b = blank(MAKER.capPhone, i ? "(408) 555-0143" : EG.phone, people()[i].phone, v => setWho(i, { phone: v }), { type: "tel", name: `tel-${i}`, maxlength: 20, inputmode: "tel" }); const t = b.querySelector("input")!; t.addEventListener("blur", () => { if (dial(t.value)) { t.value = pretty(t.value); setWho(i, { phone: t.value }); fits.forEach(f => f()); } }); return b; };
  function tale() {
    const list = people(), was = () => shelvesFor(shop).flatMap(x => x.papers).join();
    const one = told(MAKER.tale, { store: () => blank(MAKER.capStore, EG.store, shop.store, v => put({ store: v }), { name: "shop", maxlength: 48, autocapitalize: "words" }), address: () => blank(MAKER.capAddress, EG.address, shop.address, v => { const b = was(); put({ address: v }); if (was() !== b) below(); }, { name: "address", maxlength: 90, autocapitalize: "words" }), who: () => whoB(0), phone: () => telB(0) }), kept = [...fits];
    const more = list.slice(1).map((_, n) => { const p = told(MAKER.tale2, { who: () => whoB(n + 1), phone: () => telB(n + 1) }); kept.push(...fits); p.lastElementChild!.append(el("button", "dm-x", icon("x"), { type: "button", "aria-label": L(MAKER.less), onclick: () => put({ boss: people().filter((_x, k) => k !== n + 1) }, true) })); return p; });
    fits.length = 0; fits.push(...kept);
    return [one, ...more, list.length < 3 ? el("button", "dm-more", [icon("plus"), el("span", "", L(MAKER.more))], { type: "button", onclick: () => { put({ boss: [...people(), { name: "", phone: "" }] }, true); form.querySelector<HTMLInputElement>(`[name="who-${shop.boss.length - 1}"]`)?.focus(); } }) : null];
  }
  const choice = (pic: string, text: string, at: Record<string, unknown>) => el("label", "", [el("input", "", [], at), el("span", "", [el("img", "", [], { src: `/img/3d/${pic}.webp`, alt: "", width: 320, height: 320, loading: "lazy", decoding: "async" }), el("b", "", text)])]);
  const tray = (legend: T, kids: Kid[], cls = "") => el("fieldset", `bk-tray ${cls}`, [el("legend", "", L(legend)), el("div", "", kids)]);
  // one press says where all of them are; a paper with a place of its own, or one they don't have, keeps what it has
  const everywhere = () => { const all = shelvesFor(shop).flatMap(x => x.papers).filter(p => !shop.missing.includes(p) && typeof shop.spots[p] !== "string" && p !== "payroll").map(p => shop.spots[p]); return all.length && all.every(v => v === all[0]) ? all[0] : undefined; };
  const putAll = (i: number) => { const spots = { ...shop.spots }; for (const p of shelvesFor(shop).flatMap(x => x.papers)) if (!shop.missing.includes(p) && typeof spots[p] !== "string") spots[p] = p === "payroll" ? LAST : i; put({ spots }); below(); };
  const choices = () => [
    tray(MAKER.weSell, SELLS.map(x => choice(SELL_PICS[x], L(x === "food" ? MAKER.food : x === "alcohol" ? MAKER.alcohol : MAKER.tobacco), { type: "checkbox", name: x, checked: shop.sells.includes(x), onchange: (e: Event) => { const on = (e.target as HTMLInputElement).checked; put({ sells: SELLS.filter(y => (y === x ? on : shop.sells.includes(y))) }); below(); } })), "dm-3"),
    tray(MAKER.theyAre, SPOTS_SHORT.map((s, i) => choice(SPOT_PICS[i], L(s), { type: "radio", name: `${uid}-all`, value: i, checked: everywhere() === i, onchange: () => putAll(i) })), "dm-5")];
  const below = () => rest.replaceChildren(el("details", "dm-each", [el("summary", "", [el("span", "", L(MAKER.each)), icon("down")]), shelves()], { open: !!rest.querySelector<HTMLDetailsElement>(".dm-each")?.open }), card);

  /* ---- if someone walked in right now ---- */
  const card = el("section", "dm-now");
  function ready() {
    const r = readyNow(shop), kids: Kid[] = []; card.hidden = !r.of || !!o.quiet; if (card.hidden) return;
    const zh = lang === "zh" || lang === "hant", at = { place: placeOf(shop.address) }, say = (ps: PaperId[], small = false) => ps.map((p, i) => { const n = line(paperName(p, at), lang); return small || i ? (zh ? n : n.charAt(0).toLowerCase() + n.slice(1)) : n; }).join(zh ? "、" : ", ");
    kids.push(el("h3", "", L(MAKER.nowH)), el("ul", "", [r.found.length ? el("li", "ok", [icon("check"), el("span", "", L(r.found.length === 1 ? MAKER.found1 : MAKER.found, { n: String(r.found.length) }))]) : null, r.asked.length ? el("li", "", [icon("phone"), el("span", "", L(MAKER.asked, { n: String(r.asked.length) }))]) : null, r.gone.length ? el("li", "no", [icon("x"), el("span", "", L(MAKER.gone, { n: String(r.gone.length), list: say(r.gone, true) }))]) : null]));
    if (r.issued.length && (o.getHref || o.onGet)) { const text = el("span", "", L(MAKER.get)); kids.push(el("p", "", L(MAKER.can, { list: (lang === "en" ? "the " : "") + say(r.issued, true) })), o.getHref ? el("a", "dm-b dm-ink", text, { href: o.getHref(shop, r.issued), "data-track": "door_get", onclick: () => o.onDo?.("get") }) : el("button", "dm-b dm-ink", text, { type: "button", onclick: () => { o.onDo?.("get"); o.onGet?.(shop, r.issued); } })); }
    card.replaceChildren(...kids.filter((x): x is Node => !!x && typeof x !== "string"));
  }

  /* ---- the sign, on paper ---- */
  const signOf = (s: Shop) => ({ d: { ...doorOf(s), store: s.store.trim() || L(MAKER.yours) }, paint: s.paint });
  const file = () => `${(shop.store.trim() || "Placetta").replace(/[^\p{L}\p{N} _.-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 48)} sign.png`;
  const picture = (s: Shop = shop) => signPicture(signOf(s).d, s.paint, lang === "hant");
  /** This sign, or one for each shop given, a page each. */
  async function print(all: Shop[] = [shop]) {
    o.onDo?.("print"); const urls: string[] = []; for (const s of all) urls.push(URL.createObjectURL(await picture(s))); const sheet = el("div", "dm-sheet", urls.map(src => el("img", "", [], { src, alt: "" })));
    document.body.append(sheet); document.documentElement.classList.add("dm-printing");
    const over = () => { document.documentElement.classList.remove("dm-printing"); sheet.remove(); urls.forEach(u => URL.revokeObjectURL(u)); window.removeEventListener("afterprint", over); };
    await Promise.all([...sheet.querySelectorAll("img")].map(i => i.decode().catch(() => { /* printed as it is */ }))); window.addEventListener("afterprint", over); window.print(); setTimeout(over, 60000);
  }
  const canSend = () => { try { return matchMedia("(pointer: coarse)").matches && !!navigator.canShare?.({ files: [new File([new Blob(["x"], { type: "image/png" })], "a.png", { type: "image/png" })] }); } catch { return false; } };
  async function save(send: boolean) {
    o.onDo?.(send ? "send" : "save"); const b = await picture();
    if (send) try { await navigator.share({ files: [new File([b], file(), { type: "image/png" })] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; }
    const url = URL.createObjectURL(b);
    if (/MicroMessenger|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent)) { show(url); return; }   // these can't save a file: the picture itself is held down
    const a = el("a", "", [], { href: url, download: file() }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function show(url: string) { const d = el("div", "dm-show", [el("p", "", L(MAKER.hold)), el("img", "", [], { src: url, alt: "" }), el("button", "dm-b dm-line", L(MAKER.close), { type: "button", onclick: () => { d.remove(); URL.revokeObjectURL(url); } })], { role: "dialog", "aria-modal": "true", "aria-label": L(MAKER.hold) }); document.body.append(d); }

  function draw() {
    if (gone) return;
    if (o.book) { const parts: (HTMLElement | null)[] = [...tale(), ...choices()]; form.replaceChildren(...parts.filter((x): x is HTMLElement => !!x)); below(); fits.forEach(f => f()); }
    else form.replaceChildren(
      field(L(MAKER.name), shop.store, v => put({ store: v }), { name: "shop", maxlength: 48, placeholder: "Moonleaf Tea" }),
      field(L(MAKER.address), shop.address, v => { const was = shelvesFor(shop).flatMap(x => x.papers).join(); put({ address: v }); if (shelvesFor(shop).flatMap(x => x.papers).join() !== was) { const f = document.activeElement as HTMLInputElement | null, at = f?.selectionStart ?? null; draw(); const n = form.querySelector<HTMLInputElement>('[name="address"]'); n?.focus(); if (at !== null) n?.setSelectionRange(at, at); } }, { name: "address", maxlength: 90, placeholder: L(MAKER.addressP) }, L(MAKER.addressW)),
      who(),
      el("fieldset", "dm-sells", [el("legend", "", L(MAKER.sells)), ...SELLS.map(x => el("label", "", [el("input", "", [], { type: "checkbox", name: x, checked: shop.sells.includes(x), onchange: (e: Event) => { const on = (e.target as HTMLInputElement).checked; put({ sells: SELLS.filter(y => (y === x ? on : shop.sells.includes(y))) }, true); form.querySelector<HTMLInputElement>(`[name="${x}"]`)?.focus(); } }), el("span", "", L(MAKER[x]))]))]),
      shelves(), card);
    side.replaceChildren(el("div", "dm-paper", canvas),
      el("div", "dm-paints", PAINTS.map(p => el("button", "", el("i", "", [], { style: `background:${p.c}` }), { type: "button", "aria-pressed": p.id === shop.paint, "aria-label": `${L(MAKER.paint)}: ${line(p.name, lang)}`, onclick: () => put({ paint: p.id }, true) })), { role: "group", "aria-label": L(MAKER.paint) }),
      el("div", "dm-do", [el("button", "dm-b dm-ink", [icon("print"), el("span", "", L(MAKER.print))], { type: "button", "data-track": "door_print", onclick: () => void print() }), canSend() ? el("button", "dm-b dm-line", [icon("share"), el("span", "", L(MAKER.send))], { type: "button", "data-track": "door_send", onclick: () => void save(true) }) : el("button", "dm-b dm-line", [icon("save"), el("span", "", L(MAKER.save))], { type: "button", "data-track": "door_save", onclick: () => void save(false) })]),
      el("p", "dm-try", el("span", "", L(MAKER.scan))), el("p", "dm-open", el("a", "", L(MAKER.open), { href: "/d", target: "_blank", rel: "noopener", "data-open": true, "data-track": "door_open" })), el("p", "dm-tape", L(MAKER.tape)));
    ready(); paint();
  }
  draw(); void signFonts().then(paint);
  return { setLang: (l: Lang) => { lang = l; draw(); }, shop: () => shop, setShop: (s: Shop) => { shop = s; draw(); }, picture, print, save: () => save(canSend()), destroy: () => { gone = true; clearTimeout(wait); box.remove(); side.parentElement?.remove(); } };
}
