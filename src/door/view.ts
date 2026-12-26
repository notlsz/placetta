import { applies, COUNTER, HELP911, KINDS, MAKER, MY_LANGUAGE, NYC_MANAGER, PAPERS, SPOTS, UI, type Kind, type KindId, type PaperId, type Step, type T } from "./data";
import { dial, pretty, type Contact, type Door } from "./link";
import HANT from "./hant.json";

/* The screen a frightened person holds (src/door/data.ts has the words). One thing at a time, big enough to read with
   shaking hands, a thumb's reach from the button. The same screen three ways: full page from the sign's code
   (placetta.com/d), in the phone on the website, and in the app. No framework, no network, no model: it is drawn from
   what it was given, and the calls, texts and speech are the phone's own. Words only ever go in as text. */

export type Lang = "en" | "es" | "zh" | "hant";
export const LANGS: { id: Lang; name: string; tag: string }[] = [{ id: "en", name: "English", tag: "en" }, { id: "es", name: "Español", tag: "es" }, { id: "zh", name: "简体", tag: "zh-Hans" }, { id: "hant", name: "繁體", tag: "zh-Hant" }];
export type DoorEvent = { type: "start"; kind: KindId } | { type: "step"; kind: KindId; step: string; n: number; of: number } | { type: "paper"; kind: KindId; paper: PaperId } | { type: "photos"; kind: KindId; files: File[] } | { type: "done"; kind: KindId };
export type DoorOpts = { lang?: Lang; /** shown, not used: nothing is dialed or sent */ demo?: boolean; /** the phone's own Back goes back a screen */ history?: boolean; /** keep the language and who to call on this phone */ remember?: boolean; onEvent?: (e: DoorEvent) => void; start?: KindId; /** the one holding it is who the sign calls */ own?: boolean; /** in the app: a way back to it */ onExit?: () => void; /** in the app: what the photos are for, in place of sending them to someone */ hand?: { label: T; on: (k: KindId, photos: File[]) => void } };
type Screen = { at: "who" } | { at: "step" | "counter"; k: KindId; i: number } | { at: "got"; k: KindId; i: number; p: PaperId | "other" } | { at: "hold"; text: string; from: Screen } | { at: "boss"; from: Screen } | { at: "done"; k: KindId };

const CJK = "[\\u3400-\\u9fff]", MEMO = "placetta-door";
export function pickLang(): Lang {
  try {
    for (const l of navigator.languages ?? [navigator.language]) {
      if (/^zh/i.test(l)) return /hant|tw|hk|mo/i.test(l) ? "hant" : "zh";
      if (/^es/i.test(l)) return "es";
      if (/^en/i.test(l)) return "en";
    }
  } catch { /* no navigator */ }
  return "en";
}
/** A line in the reader's language, with the person the sign names in it. A Latin name in a Chinese line gets its spaces. */
export function line(x: T, lang: Lang, boss = "", more: Record<string, string> = {}): string {
  const raw = lang === "hant" ? (HANT as Record<string, string>)[x.zh] ?? x.zh : x[lang], who = boss || line0(UI.boss, lang), zh = lang === "zh" || lang === "hant";
  let s = zh && /^[\x21-\x7e]/.test(who) ? raw.replace(new RegExp(`(${CJK})\\{boss\\}`, "g"), "$1 {boss}").replace(new RegExp(`\\{boss\\}(${CJK})`, "g"), "{boss} $1") : raw;
  s = s.replace(/\{boss\}/g, who);
  for (const [k, v] of Object.entries(more)) s = s.split(`{${k}}`).join(v);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const line0 = (x: T, lang: Lang) => (lang === "hant" ? (HANT as Record<string, string>)[x.zh] ?? x.zh : x[lang]);
/** The steps this shop takes; `own`, as the owner takes them, with no one to call. */
export const stepsFor = (k: Kind, d: Pick<Door, "place">, own = false): Step[] => k.steps.filter(s => (!s.only || s.only.some(p => d.place.includes(p))) && !s.not?.some(p => d.place.includes(p)) && !(own && s.own === false)).map(s => (own && s.own ? { ...s, ...s.own } : s));
export const papersFor = (k: Kind, d: Pick<Door, "place" | "sells">): PaperId[] => k.papers.filter(id => applies(id, d));
export const paperName = (id: PaperId, d: Pick<Door, "place">): T => (id === "manager" && d.place.includes("NYC") ? NYC_MANAGER : PAPERS[id].name);

const SVG = "http://www.w3.org/2000/svg";
const ICON: Record<string, string> = {
  phone: "M6.6 3h2.7l1.6 4.3-2 1.6a12.4 12.4 0 0 0 6.2 6.2l1.6-2 4.3 1.6v2.7A2.6 2.6 0 0 1 18.2 20 15.2 15.2 0 0 1 4 5.8 2.6 2.6 0 0 1 6.6 3Z",
  sound: "M4 9.5v5h3.2L12 18.6V5.4L7.2 9.5H4Zm11.4-.9a4.8 4.8 0 0 1 0 6.8m2.6-9.4a8.4 8.4 0 0 1 0 12",
  big: "M14.5 4H20v5.500M9.500 20H4v-5.500M20 4l-6.500 6.500M4 20l6.500-6.500",
  back: "M14.500 5.500 8 12l6.500 6.500", camera: "M4 8.200A2.200 2.200 0 0 1 6.200 6h1.600l1.300-2h5.800l1.300 2h1.600A2.200 2.200 0 0 1 20 8.200v8.600a2.200 2.200 0 0 1-2.200 2.200H6.200A2.200 2.200 0 0 1 4 16.800V8.200Zm8 7.800a3.600 3.600 0 1 0 0-7.200 3.600 3.600 0 0 0 0 7.200Z",
  share: "M12 15V4m0 0L8 8m4-4 4 4M5 12.500V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.500", check: "m5 12.500 4.500 4.500L19 7.500",
  x: "M7 7l10 10M17 7 7 17", plus: "M12 5.500v13M5.500 12h13", down: "m7 10 5 5 5-5", save: "M12 4v11m0 0-4-4m4 4 4-4M5 19.500h14",
  print: "M7.500 8V4h9v4M7.500 16.500H6A2 2 0 0 1 4 14.500V10a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4.500a2 2 0 0 1-2 2h-1.500M7.500 13.500h9V20h-9v-6.500Z",
};
export type Kid = Node | string | null | undefined | false;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", kids: Kid | Kid[] = [], on: Record<string, unknown> = {}): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); if (cls) e.className = cls;
  for (const [k, v] of Object.entries(on)) if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v as EventListener); else if (k.startsWith("aria-")) e.setAttribute(k, String(v)); else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, String(v));
  for (const c of Array.isArray(kids) ? kids : [kids]) if (c) e.append(c);
  return e;
}
/** Who's here, as a picture: all eleven are one file (site/img/3d/who.webp), so a back kitchen's phone asks for one. */
export const face = (k: Kind, cls = "dr-em"): HTMLElement => el("span", cls, [], { "aria-hidden": "true", style: `--n:${KINDS.indexOf(k)}` });
export function icon(name: string): SVGSVGElement {
  const s = document.createElementNS(SVG, "svg"), p = document.createElementNS(SVG, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "dr-i"); p.setAttribute("d", ICON[name]); s.append(p); return s;
}

export function mountDoor(root: HTMLElement, given: Door, o: DoorOpts = {}) {
  const read = (): { lang?: Lang; boss?: Contact } => { if (!o.remember) return {}; try { return JSON.parse(localStorage.getItem(MEMO) ?? "{}"); } catch { return {}; } };
  const keep = (x: object) => { if (!o.remember) return; try { localStorage.setItem(MEMO, JSON.stringify({ ...read(), ...x })); } catch { /* storage off */ } };
  let door = given, lang: Lang = o.lang ?? read().lang ?? pickLang(), mine: Contact | null = read().boss ?? null, at: Screen = { at: "who" }, photos: File[] = [], help = 0, tongue = 0, started = 0, note = "", noteT = 0, gone = false;
  const boss = (): Contact | null => door.boss[0] ?? mine, name = () => boss()?.name ?? "";
  const L = (x: T, more?: Record<string, string>) => line(x, lang, name(), more);
  const box = el("div", "dr"); root.append(box);

  /* ---- what the phone does ---- */
  const tell = (s: string) => { note = s; clearTimeout(noteT); noteT = window.setTimeout(() => { note = ""; box.querySelector(".dr-note")?.remove(); }, 2600); draw(); };
  const hush = () => { try { window.speechSynthesis?.cancel(); } catch { /* none */ } };
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
  function speak(text: string, b: HTMLElement) {
    if (b.classList.contains("on")) { hush(); b.classList.remove("on"); return; }
    hush();
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = .92;
    const v = window.speechSynthesis.getVoices().filter(x => /^en[-_]US/i.test(x.lang)); u.voice = v.find(x => /Samantha|Google US English|Natural|Aria|Jenny/i.test(x.name)) ?? v[0] ?? null;
    const end = () => { b.classList.remove("on"); b.querySelector("span")!.textContent = L(UI.say); };
    u.onend = end; u.onerror = end; b.classList.add("on"); b.querySelector("span")!.textContent = L(UI.saying);
    window.speechSynthesis.speak(u);
  }
  const awake = () => { try { void (navigator as Navigator & { wakeLock?: { request(k: string): Promise<unknown> } }).wakeLock?.request("screen").catch(() => { /* refused */ }); } catch { /* none */ } };
  const smsText = (k: KindId) => { const w = KINDS.find(x => x.id === k)!, time = new Date(started || Date.now()).toLocaleTimeString(lang === "en" ? "en-US" : lang === "es" ? "es-US" : "zh-CN", { hour: "numeric", minute: "2-digit" }); return line(UI.texted, lang, name(), { who: line(w.name, lang), store: door.store || (lang === "es" ? "la tienda" : lang === "en" ? "the shop" : lang === "zh" ? "店里" : "店裡"), time }); };
  const sms = (k: KindId) => `sms:${dial(boss()?.phone ?? "")}?&body=${encodeURIComponent(smsText(k))}`;

  /* ---- moving ---- */
  const go = (s: Screen, push = true) => {
    if (gone) return; hush();
    if (s.at === "step" && s.i === 0 && at.at === "who") { started = Date.now(); photos = []; awake(); o.onEvent?.({ type: "start", kind: s.k }); }
    if (s.at === "step") { const st = stepsFor(KINDS.find(k => k.id === s.k)!, door, o.own); o.onEvent?.({ type: "step", kind: s.k, step: st[s.i].id, n: s.i + 1, of: st.length }); }
    if (s.at === "done" && at.at !== "done") o.onEvent?.({ type: "done", kind: s.k });
    at = s;
    if (o.history && push) try { history.pushState({ door: s.at === "hold" || s.at === "boss" ? null : s }, ""); } catch { /* sandboxed */ }
    draw(true);
  };
  const before = (): Screen => at.at === "hold" || at.at === "boss" ? at.from : at.at === "counter" || at.at === "got" ? { at: "step", k: at.k, i: at.i } : at.at === "step" && at.i > 0 ? { at: "step", k: at.k, i: at.i - 1 } : at.at === "done" ? { at: "step", k: at.k, i: stepsFor(KINDS.find(k => k.id === (at as { k: KindId }).k)!, door, o.own).length - 1 } : { at: "who" };
  const back = () => { const s = before(); if (o.history) { at = s; try { history.replaceState({ door: s }, ""); } catch { /* sandboxed */ } draw(true); } else { at = s; draw(true); } };
  const pop = (e: PopStateEvent) => { const s = (e.state as { door?: Screen } | null)?.door; hush(); at = s ?? { at: "who" }; draw(true); };
  if (o.history) window.addEventListener("popstate", pop);

  /* ---- pieces ---- */
  const btn = (label: string, on: () => void, cls = "", ic = "") => el("button", "dr-b " + cls, [ic ? icon(ic) : null, el("span", "", label)], { type: "button", onclick: on });
  const head = (left: Kid, step?: HTMLElement) => el("header", "dr-top", [left, step ?? null, el("div", "dr-langs", LANGS.map(l => el("button", "", l.id === "en" ? "EN" : l.id === "es" ? "ES" : l.id === "zh" ? "简" : "繁", { type: "button", "aria-pressed": lang === l.id, "aria-label": l.name, lang: l.tag, onclick: () => { lang = l.id; keep({ lang }); draw(); } })), { role: "group", "aria-label": "Language", "data-no-hant": true })]);
  const backB = () => el("button", "dr-back", icon("back"), { type: "button", "aria-label": L(UI.back), onclick: back });
  /** The call, always in reach. Beside another button it is the phone and the name alone, so both stay on one line. */
  const callB = (cls: string, short = false) => {
    const b = boss(), label = short ? name() || L(UI.callShort) : L(UI.call), on = o.demo ? () => tell(L(UI.demoCall)) : () => go({ at: "boss", from: at });
    if (o.demo || !b) return el("button", "dr-b " + cls, [icon("phone"), el("span", "", label)], { type: "button", "aria-label": L(UI.call), onclick: on });
    return el("a", "dr-b " + cls, [icon("phone"), el("span", "", label)], { href: `tel:${dial(b.phone)}`, "aria-label": `${L(UI.call)}, ${pretty(b.phone)}` });
  };
  const sayCard = (en: string, means?: string) => el("section", "dr-say", [
    el("p", "dr-en", en, { lang: "en" }), means && lang !== "en" ? el("p", "dr-means", means) : null,
    el("div", "dr-sayb", [canSpeak ? el("button", "dr-speak", [icon("sound"), el("span", "", L(UI.say))], { type: "button", onclick: (e: Event) => speak(en, e.currentTarget as HTMLElement) }) : null,
      el("button", "dr-hold", [icon("big"), el("span", "", L(UI.hold))], { type: "button", onclick: () => go({ at: "hold", text: en, from: at }) })]),
  ]);
  const spot = (id: PaperId) => { const v = door.spots[id]; return v === undefined ? L(o.own ? UI.noOwn : UI.noSpot) : typeof v === "number" ? L(o.own && v === SPOTS.length - 1 ? UI.ownSpot : SPOTS[v]) : v; };
  // on a page of its own it is the page's heading; inside another page it is only said to be one, so it takes none of that page's look
  // "Say hello. Ask to see their ID." breaks between the two, never inside one, while each fits a line of its own
  const apart = (s: string): Kid[] => { const p = s.match(/[^.?!]+[.?!]+ ?/g) ?? []; return p.length > 1 && p.join("") === s && p.every(x => x.trim().length <= 24) ? p.flatMap((x, i): Kid[] => [i ? " " : null, el("span", "dr-s", x.trim())]) : [s]; };
  const title = (s: string, cls = "dr-h") => (o.demo ? el("div", cls, apart(s), { tabindex: -1, role: "heading", "aria-level": 2 }) : el("h1", cls, apart(s), { tabindex: -1 }));

  /* ---- screens ---- */
  function who() {
    const [first, ...rest] = KINDS, open = (k: Kind) => () => go({ at: "step", k: k.id, i: 0 });
    return [
      head(o.onExit ? el("div", "dr-out", [el("button", "dr-back", icon("x"), { type: "button", "aria-label": L(MAKER.close), onclick: () => o.onExit?.() }), el("b", "dr-store", door.store)]) : el("b", "dr-store", door.store || "Placetta")),
      el("main", "dr-main", [
        title(L(UI.who), "dr-h dr-who"), el("p", "dr-how", L(UI.breathe)),
        el("button", "dr-911", [face(first), el("span", "dr-t", [el("b", "", L(first.name)), el("small", "", L(UI.call911))])], { type: "button", "data-kind": first.id, onclick: open(first) }),
        el("div", "dr-grid", rest.map(k => el("button", "dr-k", [face(k), el("span", "dr-t", [el("b", "", L(k.name)), k.badge ? el("small", "", k.badge, { lang: "en" }) : null])], { type: "button", "data-kind": k.id, onclick: open(k) }))),
        el("p", "dr-basis", L(UI.basis)),
      ]),
    ];
  }
  function step(k: Kind, i: number) {
    const steps = stepsFor(k, door, o.own), s = steps[i], last = i === steps.length - 1, papers = papersFor(k, door), set = papers.some(p => door.spots[p] !== undefined);
    const next = () => (last ? go({ at: "done", k: k.id }) : go({ at: "step", k: k.id, i: i + 1 })), nextL = L(last ? (k.id === "emergency" || k.id === "papers" ? UI.next : UI.finish) : UI.next);
    const listed = s.with === "papers" && papers.length > 0, plain = listed && !set && s.id === "papers";
    const kids: Kid[] = [title(plain ? L(UI.find) : L(s.do)), plain ? el("p", "dr-how", L(UI.mayAsk)) : s.how ? el("p", "dr-how", L(s.how)) : null];
    const tongues = MY_LANGUAGE[lang] ?? [], mineL = tongues[Math.min(tongue, tongues.length - 1)];
    const whichTongue = () => (tongues.length > 1 ? el("div", "dr-chips dr-tongue", [el("span", "", L(UI.mylang)), ...tongues.map((x, n) => el("button", "", x.name, { type: "button", "aria-pressed": n === tongue, onclick: () => { tongue = n; draw(); } }))], { role: "group" }) : null);
    if (s.with === "tongue") { if (mineL) kids.push(sayCard(`I speak ${mineL.say}.`, mineL.means), whichTongue()); }
    else if (s.with === "911") {
      const h = HELP911[help], place = door.address;
      const en = `${place ? `${h.en} ${place}.` : `${h.en.replace(/ at$/, "")}.`}${mineL ? ` I speak ${mineL.say}.` : ""}`;
      const base = line0(h as unknown as T, lang).replace(/，地址是$/, place ? "，地址是 " : ""), zh = lang === "zh" || lang === "hant";
      const means = lang === "en" ? "" : [`${base}${place ? (zh ? place : ` ${place}`) : lang === "es" ? "" : ""}${zh ? "。" : "."}`.replace(/ en\.$/, "."), mineL?.means].filter(Boolean).join(zh ? "" : " ");
      kids.push(el("div", "dr-chips", HELP911.map((x, n) => el("button", "", L(x.name), { type: "button", "aria-pressed": n === help, onclick: () => { help = n; draw(); } })), { role: "group" }),
        sayCard(en, means), whichTongue(), place ? null : el("p", "dr-how", L(UI.address)));
    } else if (s.say) kids.push(sayCard(s.say.en, line0(s.say, lang)));
    if (listed) kids.push(el("ul", "dr-list", papers.map(p => el("li", "", [el("b", "", L(paperName(p, door))), el("span", door.spots[p] === undefined ? "dr-ask" : "", spot(p))]))));
    if (s.with === "photo") kids.push(photoRow(k.id));
    // the number too: the shop's own phone may be the one that works
    if (s.with === "call" && boss()) kids.push(el("p", "dr-num", pretty(boss()!.phone)), door.boss.length > 1 ? el("div", "dr-next", door.boss.slice(1).map(b => el(o.demo ? "span" : "a", "", [icon("phone"), el("span", "", L(MAKER.noAnswer, { who: b.name || pretty(b.phone) }))], o.demo ? {} : { href: `tel:${dial(b.phone)}` }))) : null);
    const call911 = o.demo ? btn(L(UI.call911), () => tell(L(UI.demo911)), "dr-red dr-wide", "phone") : el("a", "dr-b dr-red dr-wide", [icon("phone"), el("span", "", L(UI.call911))], { href: "tel:911" });
    const hand = s.id === "papers" && set ? btn(L(UI.papers), () => go({ at: "counter", k: k.id, i }), "dr-ink dr-wide") : null;
    return [
      head(backB(), el("div", "dr-bars", steps.map((_, n) => el("i", n < i ? "on" : n === i ? "on now" : "")), { role: "img", "aria-label": L(UI.step, { n: String(i + 1), of: String(steps.length) }) })),
      el("main", "dr-main", [el("p", "dr-kind", [face(k, "dr-em dr-em-s"), el("span", "", L(k.name))]), ...kids]),
      el("footer", "dr-foot", s.with === "911" ? [call911, btn(nextL, next, "dr-quiet")] : s.with === "call" ? [callB("dr-ink dr-wide"), btn(nextL, next, "dr-quiet")] : hand ? [hand, btn(nextL, next, "dr-quiet")] : [o.own ? null : callB("dr-line dr-short", true), btn(nextL, next, "dr-ink dr-grow")]),
    ];
  }
  function photoRow(k: KindId) {
    const pick = el("input", "", [], { type: "file", accept: "image/*", capture: "environment", multiple: true, hidden: true, onchange: (e: Event) => { const f = [...((e.target as HTMLInputElement).files ?? [])]; if (!f.length) return; photos = [...photos, ...f].slice(0, 30); o.onEvent?.({ type: "photos", kind: k, files: f }); draw(); } });
    return el("div", "dr-photos", [...photos.map(f => el("img", "", [], { src: URL.createObjectURL(f), alt: "" })), el("button", "dr-shoot", [icon("camera"), el("span", "", L(UI.photo))], { type: "button", onclick: () => pick.click() }), pick]);
  }
  /** English, whatever the phone speaks: this is the other person's turn. */
  function counter(k: Kind, i: number) {
    const papers = papersFor(k, door);
    return [
      el("header", "dr-top", [el("b", "dr-store", door.store || ""), el("span", "", door.address)]),
      el("main", "dr-main", [title(COUNTER.h), el("p", "dr-how", COUNTER.p), el("div", "dr-ask-l", [...papers, "other" as const].map(p => btn(p === "other" ? COUNTER.other : paperName(p, door).en, () => { o.onEvent?.(p === "other" ? { type: "step", kind: k.id, step: "other", n: i + 1, of: 0 } : { type: "paper", kind: k.id, paper: p }); go({ at: "got", k: k.id, i, p }); }, "dr-pick")))]),
      el("footer", "dr-foot", btn(COUNTER.back, back, "dr-line dr-grow")),
    ];
  }
  function got(k: Kind, i: number, p: PaperId | "other") {
    const steps = stepsFor(k, door, o.own), next = () => (i === steps.length - 1 ? go({ at: "done", k: k.id }) : go({ at: "step", k: k.id, i: i + 1 }));
    return [
      head(backB()),
      el("main", "dr-main dr-got", [title(p === "other" ? (o.own ? COUNTER.other : L(UI.noSpot)) : L(paperName(p, door))), p === "other" ? null : el("p", "dr-spot", el("mark", "", spot(p))), el("p", "dr-got-en", COUNTER.got, { lang: "en" })]),
      el("footer", "dr-foot", [o.own ? null : callB("dr-line dr-short", true), btn(L(UI.papers), () => go({ at: "counter", k: k.id, i }), "dr-ink dr-grow"), btn(L(UI.next), next, "dr-quiet")]),
    ];
  }
  const hold = (text: string) => [el("main", "dr-main dr-hold-p", [title(text, "dr-big"), canSpeak ? el("button", "dr-speak dr-lone", [icon("sound"), el("span", "", L(UI.say))], { type: "button", onclick: (e: Event) => speak(text, e.currentTarget as HTMLElement) }) : null], { lang: "en" }), el("footer", "dr-foot", btn(L(UI.back), back, "dr-line dr-grow"))];
  function bossForm() {
    const n = el("input", "", [], { type: "text", name: "name", autocomplete: "off", maxlength: 24, "aria-label": L(UI.bossName), placeholder: L(UI.bossName), value: mine?.name ?? "" }), p = el("input", "", [], { type: "tel", name: "tel", autocomplete: "off", maxlength: 20, "aria-label": L(UI.bossPhone), placeholder: L(UI.bossPhone), value: mine?.phone ?? "" });
    const save = (e: Event) => { e.preventDefault(); if (!dial(p.value)) { p.focus(); return; } mine = { name: n.value.trim().slice(0, 24), phone: dial(p.value) }; keep({ boss: mine }); back(); };
    return [head(backB()), el("main", "dr-main", [title(L(UI.bossH)), el("p", "dr-how", L(UI.bossP)), el("form", "dr-form", [n, p, el("button", "dr-b dr-ink dr-wide", el("span", "", L(UI.save)), { type: "submit" })], { onsubmit: save })])];
  }
  function done(k: Kind) {
    const friend = async () => {
      const text = L(UI.shareText), url = "https://www.placetta.com/door"; if (o.demo) { tell(L(UI.linkCopied)); return; }
      try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch (e) { if ((e as Error).name === "AbortError") return; }
      try { await navigator.clipboard.writeText(`${text} ${url}`); tell(L(UI.linkCopied)); } catch { location.href = `sms:?&body=${encodeURIComponent(`${text} ${url}`)}`; }
    };
    const send = async () => { if (o.demo) { tell(L(UI.demoCall)); return; } try { if (navigator.canShare?.({ files: photos })) { await navigator.share({ files: photos, text: smsText(k.id) }); return; } } catch (e) { if ((e as Error).name === "AbortError") return; } location.href = sms(k.id); };
    return [
      head(backB()),
      el("main", "dr-main", [title(L(UI.doneH), "dr-h dr-who"), el("p", "dr-how", L(o.own ? (photos.length ? UI.ownDone : UI.ownDone0) : UI.doneP)), photos.length ? photoRow(k.id) : null,
        el("section", "dr-friend", [el("p", "", L(UI.friend)), el("button", "dr-b dr-line", [icon("share"), el("span", "", L(UI.share))], { type: "button", onclick: friend })])]),
      el("footer", "dr-foot", [photos.length && o.hand ? btn(L(o.hand.label), () => o.hand!.on(k.id, photos), "dr-ink dr-wide") : photos.length ? btn(L(UI.send), () => void send(), "dr-ink dr-wide", "share") : o.own ? null : callB("dr-ink dr-wide"), o.onExit ? btn(L(MAKER.close), () => o.onExit?.(), "dr-quiet") : btn(L(UI.again), () => go({ at: "who" }), "dr-quiet")]),
    ];
  }

  function draw(move = false) {
    if (gone) return;
    const s = at, k = "k" in s ? KINDS.find(x => x.id === s.k)! : null;
    const kids: Kid[] = s.at === "who" ? who() : s.at === "step" ? step(k!, s.i) : s.at === "counter" ? counter(k!, s.i) : s.at === "got" ? got(k!, s.i, s.p) : s.at === "hold" ? hold(s.text) : s.at === "boss" ? bossForm() : done(k!);
    box.className = "dr dr-at-" + s.at + (move ? " dr-in" : ""); box.lang = s.at === "counter" ? "en" : LANGS.find(l => l.id === lang)!.tag;
    box.replaceChildren(...kids.filter((x): x is Node => !!x && typeof x !== "string"), ...(note ? [el("p", "dr-note", note, { role: "status" })] : []));
    if (move) { box.scrollTop = 0; box.querySelector(".dr-main")?.scrollTo?.(0, 0); if (!o.demo) box.querySelector<HTMLElement>("h1, [role=heading]")?.focus({ preventScroll: true }); }
  }
  draw();
  if (o.start) go({ at: "step", k: o.start, i: 0 });
  return { setLang: (l: Lang) => { lang = l; draw(); }, setDoor: (d: Door) => { door = d; draw(); }, go, screen: () => at, destroy: () => { gone = true; hush(); clearTimeout(noteT); if (o.history) window.removeEventListener("popstate", pop); box.remove(); } };
}
