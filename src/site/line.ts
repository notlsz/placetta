/* placetta.com/line?s=<code>: where the code on a papered window leads. One front at dusk with the store's name on its sign, whoever
   waits outside it, and one button. A tap, and a small animal hops in from the street to the end of the line, turns round and
   waves, with this phone's number over its head. Nobody is asked for anything: a phone makes up a word for itself and keeps its
   number (supabase/functions/line/run.ts). Built by `npm run site:check`, never committed; what stands where: src/line/crowd.ts. */
import { between, CLOSE, kindOf, label, near, placeX, SHOWN, stand, tag, tail, TALL, WHOLE, type One, type View } from "../line/crowd.ts";
import { said, langOf, when, WORDS } from "../line/words.ts";
import { LOCKUP_EN } from "../lockup.ts";
import { qrMatrix } from "../qr.ts";
import { front, H, PIECES, W, type Look } from "./front.ts";

type Line = { name: string; name_zh: string; place: string; opens: string; opened: boolean; way: string; sign: number; paper: number; gift: string; shut: boolean; total: number };
type Mine = { n: number; brought: number };
const root = document.querySelector<HTMLElement>("[data-line]");
if (root) void (async () => {
  const q = new URLSearchParams(location.search), code = (q.get("s") ?? "").toLowerCase(), by = Number(q.get("b")) || 0, lang = langOf(q.get("lang") || navigator.languages?.[0] || navigator.language), w = WORDS[lang], zh = lang === "zh" || lang === "hant", API = `${q.get("api") && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? q.get("api") : "https://esquxzcfsylffuijvzec.supabase.co/functions/v1"}/line`;
  document.documentElement.lang = lang === "hant" ? "zh-Hant" : lang; const canvas = root.querySelector("canvas")!, g = canvas.getContext("2d")!, say = root.querySelector<HTMLElement>(".ln-say")!, pic = root.querySelector<HTMLElement>(".ln-pic")!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const note = document.createElement("small"); note.textContent = w.render; pic.append(note);
  const track = (e: string, d?: object) => { try { (window as unknown as { dataLayer?: object[] }).dataLayer?.push({ event: e, ...d }); } catch { /* not counted */ } };
  // what this phone keeps: a word of its own, and its number outside each store. Where nothing can be kept it lasts as long as the page
  type Kept = { who: string; at: Record<string, number> }; const KEY = "placetta-line"; let kept: Kept;
  try { kept = JSON.parse(localStorage.getItem(KEY) ?? "") as Kept; if (!/^[0-9a-f]{32}$/.test(kept.who)) throw 0; kept.at ??= {}; } catch { kept = { who: [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join(""), at: {} }; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* lasts as long as the page */ } };
  // a line to look at: no server, nobody real, and it says so
  const SAMPLE: Line = { name: "Moonleaf Tea", name_zh: "月叶奶茶", place: "San Jose", opens: "2027-04-17", opened: false, way: "cafe", sign: 2, paper: 18, gift: w.sampleGift, shut: false, total: 37 }, sample = code === "sample";
  const ask = async (what: "see" | "join"): Promise<{ line: Line; mine?: Mine } | { error: string }> => {
    if (sample) { const had = kept.at.sample; if (what === "join" && !had) { kept.at.sample = 38; keep(); } const n = what === "join" ? 38 : had; return { line: { ...SAMPLE, total: n ? 38 : 37 }, ...(n ? { mine: { n, brought: 0 } } : {}) }; }
    try { const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ do: what, s: code, who: what === "join" || kept.at[code] ? kept.who : undefined, ...(what === "join" && by ? { by } : {}) }) }), j = await r.json(); return j?.line || j?.error ? j : { error: "down" }; } catch { return { error: "down" }; }
  };
  const photos = new Map<string, Promise<HTMLImageElement | null>>(), photo = (name: string, kinds = ["avif", "jpg"]) => { let p = photos.get(name); if (!p) { p = (async () => { for (const ext of kinds) { const i = new Image(); i.decoding = "async"; i.src = `/media/plan/${name}.${ext}`; try { await i.decode(); return i; } catch { /* an older browser: the next kind */ } } return null; })(); photos.set(name, p); } return p; };
  const shutPic = photo("shop-shut"), sheetPic = photo("line", ["webp"]), got = await ask("see");

  const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), foot = `<p class="ln-foot"><svg viewBox="0 0 2549 560" role="img" aria-label="Placetta"><path fill-rule="evenodd" fill="currentColor" d="${LOCKUP_EN.d}"/></svg>${w.foot} <a href="${zh ? (lang === "hant" ? "/zh-hant/plan" : "/zh/plan") : "/plan"}?from=line" data-foot>${w.footlink}</a></p>`;
  if ("error" in got) { pic.hidden = true; say.innerHTML = `<h1>${got.error === "none" ? w.none : w.down}</h1><p class="ln-sub">${got.error === "none" ? w.none2 : w.down2}</p>${got.error === "none" ? "" : `<div class="ln-do"><button type="button">${w.again}</button></div>`}${foot}`; say.querySelector("button")?.addEventListener("click", () => location.reload()); return; }
  let l = got.line, mine = got.mine ?? null, gone = false; const name = (zh && l.name_zh) || l.name, date = when(l.opens, lang); document.title = `${name} | Placetta`;

  // ---- the picture
  const [shut, sheet, open] = await Promise.all([shutPic, sheetPic, l.opened || l.paper > 12 ? photo(l.way === "cafe" ? "shop-cafe" : "shop-room") : null]); const ground = document.createElement("canvas"); ground.width = W; ground.height = H;
  const look = (): Look => { const n = PIECES.shop.length, off = Math.min(n - 1, Math.floor(l.paper / 100 * n)); return { shut: shut!, open, scene: "shop", name, sign: l.sign, off: PIECES.shop.map((_, i) => (i < off ? 1 : 0)), whole: l.opened ? 1 : 0, words: l.opened ? { big: w.openNow, small: l.place } : { big: date.wall, small: l.place || " " }, zh }; };
  const base = (from: number) => { const c = ground.getContext("2d")!; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = "high"; front(c, look(), [from, 840]); };
  let ratio = 1.02, view: View = WHOLE(ratio), crowd: One[] = [], me: One | null = null, raf = 0; const at = () => WHOLE(ratio);
  const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1); if (r.width < 2) return; canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k); const was = ratio; ratio = r.height / r.width; if (Math.abs(was - ratio) > .01 || !view) { view = me && mine ? CLOSE(me.x, ratio) : at(); base(Math.max(0, at().y) + 20); } draw(); };
  const draw = (to = g, v = view, wide = canvas.width) => { if (!shut) return; const k = wide / v.w; to.setTransform(1, 0, 0, 1, 0, 0); to.imageSmoothingQuality = "high"; to.setTransform(k, 0, 0, k, -v.x * k, -v.y * k); to.drawImage(ground, 0, 0); if (sheet) { for (const o of crowd) stand(to, sheet, o); if (me) { stand(to, sheet, me); if (me.tag) tag(to, me); } } };
  /** One move, a picture at a time, and nothing drawn once it is over. */
  const move = (ms: number, f: (t: number) => void) => new Promise<void>(done => { if (still) { f(1); draw(); done(); return; } const t0 = performance.now(), go = (t: number) => { const k = Math.min(1, (t - t0) / ms); f(k); draw(); if (k < 1) raf = requestAnimationFrame(go); else done(); }; raf = requestAnimationFrame(go); });
  const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, hop = (t: number, n: number) => Math.abs(Math.sin(t * n * Math.PI));
  const settle = () => { const n = mine?.n; if (n && !l.opened) { const ahead = tail(n - 1, true); crowd = l.total > n ? [...ahead, { n: n + 1, x: placeX(ahead.length + 1) }] : ahead; me = { n, x: placeX(ahead.length), wave: true, tag: String(n) }; } else { crowd = l.opened ? [] : tail(l.total, true); me = null; } };
  if (shut) { await Promise.race([(document as Document & { fonts?: FontFaceSet }).fonts?.load('600 60px "Inter"', name) ?? 0, (document as Document & { fonts?: FontFaceSet }).fonts?.load('400 120px "Newsreader"', "April") ?? 0, new Promise(r => setTimeout(r, 1200))]); settle(); ratio = 0; new ResizeObserver(size).observe(canvas); size(); canvas.dataset.on = ""; } else pic.hidden = true;
  // now and then one of them looks round, or hops to keep warm
  if (shut && !still) setInterval(() => { if (document.hidden || gone || !crowd.length) return; const o = crowd[Math.floor(Math.random() * crowd.length)], t = Math.random() < .5; gone = true; void move(t ? 1500 : 620, k => { if (t) o.wave = k > .12 && k < .9; o.up = t ? (k < .25 ? hop(k / .25, 1) * .35 : 0) : hop(k, 2) * .5; }).then(() => { o.wave = false; o.up = 0; gone = false; draw(); }); }, 3400);

  // ---- the words
  const wechat = /MicroMessenger/i.test(navigator.userAgent), feed = () => `${API}?s=${code}&n=${mine!.n}&lang=${lang}`.replace(/^https?:/, "webcal:"), calendar = () => /android/i.test(navigator.userAgent) ? `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(feed())}` : feed(), link = () => `${location.origin}/line?s=${code}${mine ? `&b=${mine.n}` : ""}`;
  const words = () => {
    const gap = zh ? "" : " ", gift = l.gift && !l.opened ? `<p class="ln-gift"><b>${said(w.gift, { s: esc(name) })}</b>${esc(l.gift)}</p>` : "", s = esc(name), opens = said(date.says ? (date.day ? w.opensday : w.opens) : w.soon, { s: `<span>${s}</span>`, d: `<span>${date.says}</span>` });
    if (l.opened) { say.innerHTML = `<h1>${said(w.isopen, { s })}</h1><p class="ln-sub">${mine ? said(w.show, { n: mine.n }) : w.walkin}</p>${foot}`; return; }
    if (mine) {
      const n = mine.n, ahead = n - 1, behind = Math.max(0, l.total - n); say.innerHTML = `<h1>${said(w.you, { n: `<b>${n}</b>` })}</h1><p class="ln-sub">${ahead ? said(ahead === 1 ? w.ahead1 : w.ahead, { k: ahead, s }) : said(w.first, { s })}${gap}${date.says ? said(date.day ? w.opensday : w.opens, { s, d: date.says }) + w.stop : ""}${behind ? gap + said(behind === 1 ? w.behind1 : w.behind, { k: behind }) : ""}${mine.brought ? gap + said(mine.brought === 1 ? w.brought1 : w.brought, { k: mine.brought }) : ""}</p>${gift}
        <div class="ln-do"><button type="button" data-send>${w.send}</button>${sample || wechat ? "" : `<a class="ln-btn ln-two" href="${esc(calendar())}" data-cal>${w.cal}</a>`}</div><p class="ln-fine">${sample ? w.sample : wechat ? w.wechat : w.calnote}</p>${foot}`;
    } else if (l.shut) say.innerHTML = `<h1>${opens}</h1><p class="ln-sub">${w.shut}</p>${foot}`;
    else say.innerHTML = `<h1>${opens}</h1><p class="ln-sub">${by && by <= l.total ? said(w.friend, { n: by }) : l.total === 0 ? w.nobody : said(l.total === 1 ? w.one : w.many, { k: l.total })}</p>${gift}<div class="ln-do"><button type="button" data-join>${w.join}</button></div><p class="ln-fine">${sample ? w.sample : w.fine}</p>${foot}`;
    say.querySelector("[data-join]")?.addEventListener("click", e => void join(e.currentTarget as HTMLButtonElement)); say.querySelector("[data-send]")?.addEventListener("click", e => void send(e.currentTarget as HTMLButtonElement)); say.querySelector("[data-cal]")?.addEventListener("click", () => track("line_calendar")); say.querySelector("[data-foot]")?.addEventListener("click", () => track("line_plan"));
  };
  words();

  async function join(b: HTMLButtonElement): Promise<void> {
    b.disabled = true; const r = await ask("join"); if ("error" in r || !r.mine) { b.disabled = false; const p = say.querySelector(".ln-fine")!; p.textContent = "error" in r && r.error === "slow" ? w.slow : w.down2; return; }
    l = r.line; mine = r.mine; if (!sample) { kept.at[code] = mine.n; keep(); } track("line_join", { first: mine.n === 1 }); try { navigator.vibrate?.(14); } catch { /* no motor */ }
    gone = true; cancelAnimationFrame(raf); const ahead = tail(mine.n - 1, true), to = placeX(ahead.length); crowd = ahead; me = { n: mine.n, x: -4.2, wave: false }; const a = view, z = CLOSE(to, ratio), from = -4.2, steps = Math.max(2, Math.round((to - from) / .42));
    words(); await move(360 + steps * 230, t => { me!.x = from + (to - from) * t; me!.up = hop(t, steps); me!.lean = Math.sin(t * steps * Math.PI * 2) * .05; view = between(a, z, ease(t)); }); me.up = 0; me.lean = 0; me.wave = true; await move(520, t => { me!.up = hop(t, 1) * (1 - t) * 1.2; }); me.tag = String(mine.n); await move(300, t => { me!.up = hop(t, 1) * .12; }); me.up = 0; draw(); gone = false;
  }
  /** What they send: the store whole, the line outside it, and the one who sends it in front, waving, with its number. */
  async function picture(): Promise<Blob | null> {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1440; const p = c.getContext("2d")!, foot = 208, tall = 1440 - foot, v: View = { x: 0, y: H - W * tall / 1080, w: W }; base(v.y + 24); const mineNow = me, n = mine!.n, close = 480, top = tall - close * Math.min(.80, TALL[kindOf(n)] * .84); me = null; p.save(); p.beginPath(); p.rect(0, 0, 1080, tall); p.clip(); draw(p, v, 1080); p.setTransform(1, 0, 0, 1, 0, 0); near(p, sheet!, n, 838, top, close); label(p, 838, top - 26, String(n), 2); p.restore(); me = mineNow; base(Math.max(0, at().y) + 20);
    p.setTransform(1, 0, 0, 1, 0, 0); p.fillStyle = "#FBFAF7"; p.fillRect(0, tall, 1080, foot); const m = qrMatrix(link()), u = Math.floor((foot - 24) / m.length), s = u * m.length, x = 1080 - 44 - s, y = Math.round(tall + (foot - s) / 2), wide = x - 56 - 30, lead = said(w.pic, { n: mine!.n, s: name }); p.fillStyle = "#14171B"; m.forEach((row, j) => row.forEach((on, i) => { if (on) p.fillRect(x + i * u, y + j * u, u, u); }));
    let px = 50; const font = () => zh ? `600 ${px}px "PingFang SC","Noto Sans SC",sans-serif` : `400 ${px}px "Newsreader",Georgia,serif`; p.font = font(); while (p.measureText(lead).width > wide && px > 26) { px--; p.font = font(); } p.textBaseline = "alphabetic"; p.fillText(lead, 56, tall + foot / 2 - 5); p.fillStyle = "#5E646C"; p.font = '500 30px "Inter","PingFang SC","Noto Sans SC",sans-serif'; p.fillText(w.scan, 56, tall + foot / 2 + 44);
    return await new Promise(r => c.toBlob(r, "image/jpeg", .92));
  }
  async function send(b: HTMLButtonElement): Promise<void> {
    b.disabled = true; const blob = shut && sheet ? await picture() : null; b.disabled = false; const text = said(w.pic, { n: mine!.n, s: name }), file = blob ? new File([blob], "in-line.jpg", { type: "image/jpeg" }) : null;
    try { if (file && navigator.canShare?.({ files: [file] }) && matchMedia("(pointer: coarse)").matches) { await navigator.share({ files: [file], text: `${text} ${link()}` }); track("line_sent", { how: "share" }); return; } if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text, url: link() }); track("line_sent", { how: "link" }); return; } } catch { return; /* they changed their mind */ }
    if (!blob) { await navigator.clipboard?.writeText(link()).catch(() => undefined); b.textContent = w.copied; return; }
    const url = URL.createObjectURL(blob), d = document.createElement("div"); d.className = "ln-hold"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.innerHTML = `<img src="${url}" alt="${esc(text)}"><div class="ln-do"><button type="button" data-copy>${w.copy}</button></div>`; document.body.append(d); d.querySelector("button")!.focus(); const shut_ = () => { d.remove(); URL.revokeObjectURL(url); removeEventListener("keydown", esc_); b.focus(); }, esc_ = (e: KeyboardEvent) => { if (e.key === "Escape") shut_(); }; addEventListener("keydown", esc_);
    d.addEventListener("click", e => { const t = e.target as HTMLElement; if (t.matches("[data-copy]")) { void navigator.clipboard?.writeText(link()).then(() => { t.textContent = w.copied; }).catch(() => undefined); track("line_sent", { how: "copy" }); return; } if (t.tagName !== "IMG") shut_(); });
  }
  (window as unknown as { plLine: object }).plLine = { kindOf, SHOWN, picture: () => picture() };   // the walk in scripts/line-test.mjs reads these
})();
