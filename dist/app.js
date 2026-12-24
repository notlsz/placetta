// The calendar on the front page: tearing, choosing and hiring a day.
{
const { $, esc, utc, add, num, color, t, md, month, face, start, ask, fmt } = KIT;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const pacific = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const S = { today: pacific(), to: "2027-03-31", taken: {}, jobs: [] }; S.from = add(S.today, 1);
const hero = $("#hero"), well = $("#well"), air = $("#air"), scrub = $("#scrub"), rnd = (a, b) => a + Math.random() * (b - a);
let day = S.today, top, back, turn = 0, shown = false;   // shown: the opening flurry is over

const free = d => d >= S.from && d <= S.to && !S.taken[d];
const nextFree = d => { for (let x = d; x <= S.to; x = add(x, 1)) if (free(x)) return x; for (let x = S.from; x < d; x = add(x, 1)) if (free(x)) return x; return null; };
const landing = () => nextFree(S.from < "2027-01-01" ? "2027-01-01" : S.from) || S.from;

/* ---- paper ---- */
const make = d => { const e = document.createElement("div"); e.className = "sheetlet"; e.dataset.d = d; e.innerHTML = `${face(d, S.taken[d])}<div class="tag">$${num(d)}</div>`; return e; };
const jag = (n = 26) => Array.from({ length: n + 1 }, (_, i) => [i / n * 100, rnd(1, 9)]);
const stub = () => { const g = $("#stubs"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"), b = rnd(4, 13);
  p.setAttribute("d", `M0 0H400V${b}` + jag().reverse().map(([x, y]) => `L${(x * 4).toFixed(1)} ${(b + y * .8).toFixed(1)}`).join("") + "Z"); p.setAttribute("fill", ["#fffefb", "#f3f0e6", "#e6e2d5"][turn++ % 3]);
  g.prepend(p); while (g.children.length > 5) g.lastChild.remove(); };
const flying = []; let raf = 0, last = 0;
const step = now => { const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
  for (let i = flying.length; i--;) { const p = flying[i]; p.t += dt; p.vy += 2100 * dt; p.vx *= .995; p.x += (p.vx + Math.sin(p.t * 7 + p.k) * 60) * dt; p.y += p.vy * dt; p.a += p.va * dt;
    p.e.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotate(${p.a}deg)`; if (p.y > p.end) { p.e.remove(); flying.splice(i, 1); } }
  raf = flying.length ? requestAnimationFrame(step) : 0; };
/** Lets go of the top page: it leaves the pad with a ragged edge and falls. */
const rip = (e, at = {}) => { if (calm) return e.remove();
  const r = well.getBoundingClientRect(), h = hero.getBoundingClientRect(), edge = jag(), clip = `polygon(${edge.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}px`).join(",")},100% 100%,0 100%)`, page = $(".page", e), s = document.createElement("div");
  s.className = "shade"; s.style.clipPath = page.style.clipPath = clip; e.prepend(s); e.classList.remove("pulled"); page.classList.remove("top-page");
  Object.assign(e.style, { left: r.left - h.left + "px", top: r.top - h.top + "px", width: r.width + "px", height: r.height + "px" }); air.append(e); stub();
  const side = at.side ?? (Math.random() < .5 ? -1 : 1); e.style.transformOrigin = side > 0 ? "0 0" : "100% 0";
  flying.push({ e, x: at.x || 0, y: at.y || 0, a: at.a ?? side * 3, vx: at.vx ?? side * rnd(60, 260), vy: at.vy ?? rnd(-160, 60), va: at.va ?? side * rnd(18, 70), t: 0, k: rnd(0, 6), end: h.height - (r.top - h.top) + 260 });
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };

/* ---- the pad ---- */
const settle = (pop = true) => { const d = day, p = num(d), i = Math.round((utc(d) - utc(S.from)) / 864e5), n = Math.round((utc(S.to) - utc(S.from)) / 864e5);
  hero.style.setProperty("--field", color(d)); $("#year").textContent = d.slice(0, 4); $("#block").style.setProperty("--thick", 5 + Math.max(0, n - i) / Math.max(1, n) * 15 + "px");
  scrub.max = n; scrub.value = Math.max(0, i); scrub.setAttribute("aria-valuetext", `${md(d)}, $${p}`); $("#live").textContent = `${fmt(d, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}, $${p}`;
  $("#prev").disabled = d <= S.today; $("#next").disabled = d >= S.to;
  const f = free(d), nx = f ? d : nextFree(d); for (const b of [$("#go")]) { b.textContent = f ? t("hire", { p }) : !shown ? t("hire", { p: num(landing()) }) : nx ? t(d < S.from ? "gone" : "taken", { d: md(nx) }) : t("wall"); }
  $("#go2").textContent = t("hire", { p: num(landing()) }); const by = S.wait === undefined || !f && shown ? 0 : Math.min(OFFER.due(S.wait), OFFER.end(f ? d : landing())); $("#soon").textContent = by ? t(S.wait ? "soon_n" : "soon", { n: S.wait, w: OFFER.when(by) }) : "";
  if (pop && !calm) { const g = $(".tag", top); g.classList.remove("pop"); void g.offsetWidth; g.classList.add("pop"); } };
const lay = () => { well.textContent = ""; if (day < S.to) { back = make(add(day, 1)); well.append(back); } else back = null; top = make(day); $(".page", top).classList.add("top-page"); well.append(top); };
/** Tears one page off. to: which day lies under it. */
const off = (to, at) => { const e = top; back?.remove(); day = to; lay(); well.append(e); rip(e, at); };
let queue = 0;
const go = async (d, pace = 100) => { const me = ++queue; if (d === day) return settle(false);
  if (calm) { day = d; lay(); return settle(); }
  if (d > day) { const n = Math.round((utc(d) - utc(day)) / 864e5), hops = Math.min(n, 9); for (let i = 1; i <= hops; i++) { const to = i === hops ? d : add(day, Math.max(1, Math.round((utc(d) - utc(day)) / 864e5 / (hops - i + 1)))); off(to); hero.style.setProperty("--field", color(to)); if (i < hops) await new Promise(r => setTimeout(r, pace)); if (me !== queue) return; } }
  else { day = d; const old = top; back?.remove(); lay(); const e = top; $("#stubs").firstChild?.remove(); old.remove(); e.animate([{ transform: "translate(40px,560px) rotate(16deg)" }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.2,.9,.3,1)" }); }
  settle(); };

/* ---- pulling a page with a finger or a mouse ---- */
let grab = null;
well.addEventListener("pointerdown", e => { if (e.button || !top || day >= S.to) return; const r = well.getBoundingClientRect(); grab = { x: e.clientX, y: e.clientY, side: e.clientX - r.left > r.width / 2 ? 1 : -1, p: 0, t: performance.now(), id: e.pointerId }; });
addEventListener("pointermove", e => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (!grab.on && Math.hypot(dx, dy) < 7) return;
  if (!grab.on) { grab.on = 1; try { well.setPointerCapture(grab.id); } catch (_) {} top.style.transformOrigin = grab.side > 0 ? "0 0" : "100% 0"; top.classList.add("pulled"); }
  grab.p = Math.max(0, Math.min(1.2, (Math.max(0, dy) + Math.abs(dx) * .55) / 170)); grab.dx = dx; grab.dy = dy; top.style.transform = `translate(${dx * .12 * grab.p}px,${Math.max(0, dy) * .16}px) rotate(${grab.side * grab.p * 9}deg)`;
  if (grab.p >= 1.05) let_go(); });
const let_go = () => { const g = grab; grab = null; if (!g) return; if (!g.on) return go(add(day, 1)); const a = g.side * g.p * 9, quick = g.p / Math.max(.03, (performance.now() - g.t) / 1000) > 3.2;
  if (g.p > .55 || g.p > .22 && quick) { queue++; navigator.vibrate?.(8); off(add(day, 1), { side: g.side, a, x: g.dx * .12 * g.p, y: Math.max(0, g.dy) * .16, vx: g.dx * 2.2, vy: Math.max(40, g.dy * 2), va: g.side * rnd(30, 80) }); settle(); }
  else { top.animate([{ transform: top.style.transform }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.3,1.7,.5,1)" }); top.style.transform = ""; top.classList.remove("pulled"); } };
addEventListener("pointerup", e => { if (grab && e.pointerId === grab.id) let_go(); }); addEventListener("pointercancel", () => { if (grab) { top.style.transform = ""; grab = null; } });
$("#prev").addEventListener("click", () => day > S.today && go(add(day, -1))); $("#next").addEventListener("click", () => day < S.to && go(add(day, 1)));
$("#block").addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); if (day < S.to) go(add(day, 1)); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); if (day > S.today) go(add(day, -1)); } });
let wait = 0; scrub.addEventListener("input", () => { const d = add(S.from, +scrub.value); clearTimeout(wait); wait = setTimeout(() => go(d, 34), 24); });

/* ---- the year, the jobs, the questions ---- */
const wall = () => { const mo = (a, n) => { const d = new Date(utc(a.slice(0, 7) + "-01")); d.setUTCMonth(d.getUTCMonth() + n); return KIT.iso(d); }, a0 = S.from < "2027-01-01" ? "2027-01-01" : S.from.slice(0, 7) + "-01", list = []; for (let a = a0; a <= S.to; a = mo(a, 1)) list.push(a); const nx = mo(list.at(-1), 1), opens = mo(nx, -2);
  $("#months").innerHTML = [...list, nx].map(a => { const open = a <= S.to, n = new Date(Date.UTC(+a.slice(0, 4), +a.slice(5, 7), 0)).getUTCDate();
    const cells = Array.from({ length: n }, (_, i) => { const d = add(a, i), w = S.taken[d], col = i ? "" : ` style="grid-column-start:${utc(d).getUTCDay() + 1}"`;
      return w ? `<span class="t"${col} title="${esc(`${md(d)}: ${w.n || t("private")}`)}">${i + 1}</span>` : free(d) ? `<button type="button"${col} data-d="${d}" aria-label="${esc(`${md(d)}, $${num(d)}`)}">${i + 1}</button>` : `<span${col}>${i + 1}</span>`; }).join("");
    return `<div class="month${open ? "" : " later"}" style="--c:${color(a)}"><h3>${esc(month(a))}</h3>${open ? `<div>${cells}</div>` : `<p>${esc(t("later", { d: md(opens), m: month(list.at(-1)) }))}</p>`}</div>`; }).join(""); };
$("#months").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (!b) return; hero.scrollIntoView(); go(b.dataset.d, 60); });
const jobs = () => { $("[data-t=canp]").textContent = t(S.jobs.length ? "canp2" : "canp"); const mine = (self.PRACTICE || []).filter(j => !j.off).map(j => ({ key: j.id, href: j.href[KIT.L] || j.href, img: j.img[KIT.L] || j.img, h: j[KIT.L]?.[0] ?? j.en[0], p: j[KIT.L]?.[1] ?? j.en[1], c: j.c })), real = S.jobs.map(j => ({ key: j.day, href: `work.html#${j.day}`, img: j.img ? `${self.TILL}?img=${j.day}` : "", h: j.title, p: t(j.n ? "w_for" : "w_alone", { n: j.n, d: md(j.day) }), c: color(j.day) }));
  const all = [...real, ...mine].slice(0, 6); $("#jobs").dataset.n = all.length; $("#jobs").innerHTML = all.map(j => `<a class="job" data-k="${esc(j.key)}" href="${esc(j.href)}" style="--c:${esc(j.c)}"><span class="pic">${j.img ? `<img src="${esc(j.img)}" alt="" loading="lazy">` : ""}</span><span class="txt"><h3>${esc(j.h)}</h3><p>${esc(j.p)}</p></span></a>`).join(""); };
const qa = () => { $("#qa").innerHTML = KIT.W[KIT.L].qa.map(([q, a]) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join(""); };

/* ---- a finished job, on top of the calendar ---- */
const peek = $("#peek"), shut = () => { peek.close(); $("#p-frame").removeAttribute("srcdoc"); $("#p-frame").removeAttribute("src"); };
$("#jobs").addEventListener("click", async e => { const a = e.target.closest("a[data-k]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const k = a.dataset.k, p = (self.PRACTICE || []).find(x => x.id === k), f = $("#p-frame");
  $("#p-cap").textContent = p ? p.cap?.[KIT.L] ?? `${t("practice")}: ${$("h3", a).textContent}` : $("p", a).textContent; $("#p-x").setAttribute("aria-label", t("p_close")); peek.style.setProperty("--field", a.style.getPropertyValue("--c")); peek.showModal(); if (p) f.src = p.src[KIT.L] || p.src; else { const r = await ask("?work=" + k).catch(() => ({})); if (r.html) f.srcdoc = r.html; } });
$("#p-x").addEventListener("click", shut); peek.addEventListener("cancel", e => { e.preventDefault(); shut(); }); $("#p-go").addEventListener("click", async () => { shut(); hero.scrollIntoView(); if (!free(day)) await go(landing(), 60); });

/* ---- hiring ---- */
const sheet = $("#sheet"), err = m => { const e = $("#f-err"); e.hidden = !m; e.textContent = m || ""; };
let gift = false;
const form = () => { const g = k => (gift ? "g_" : "f_") + k; $("#f-title").textContent = t(g("title"), { d: KIT.L === "en" ? `${KIT.weekday(day)}, ${md(day)}` : md(day), p: num(day) }); $("#f-pay").textContent = t("f_pay", { p: num(day) }); $("#f-x").setAttribute("aria-label", t("f_close"));
  for (const k of ["name", "job", "link"]) $("#f-" + k).placeholder = t(k === "link" ? "f_link_p" : g(k + "_p")); for (const k of ["name", "job"]) $(`label[for=f-${k}]`).textContent = t(g(k)); $("#f-name").autocomplete = gift ? "off" : "organization"; for (const e of [$("#ideas"), $("label[for=f-link]"), $("#f-link")]) e.hidden = gift; $("#form .check span").textContent = t(g("priv")); $("#ideas").innerHTML = KIT.W[KIT.L].ideas.map(([a], i) => `<button type="button" data-i="${i}">${esc(a)}</button>`).join(""); $("#ideas").style.setProperty("--c", color(day)); };
const hire = g => { if (gift !== (g === true)) { gift = !gift; $("#f-priv").checked = gift; }   // somebody else's name stays off the calendar unless the giver says otherwise
  if (!free(day)) { const n = nextFree(day); return n && go(n, 60); } err(); form(); sheet.showModal(); $("#f-name").focus(); };
$("#go").addEventListener("click", hire); $("#gift").addEventListener("click", () => hire(true)); $("#go2").addEventListener("click", async () => { hero.scrollIntoView(); await go(landing(), 60); hire(); });
$("#f-x").addEventListener("click", () => sheet.close()); sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
$("#ideas").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) return; const j = $("#f-job"), all = KIT.W[KIT.L].ideas.map(x => x[1]); if (!j.value.trim() || all.includes(j.value)) j.value = all[b.dataset.i]; else j.value = j.value.trimEnd() + "\n" + all[b.dataset.i]; j.focus(); j.setSelectionRange(j.value.length, j.value.length); });
$("#form").addEventListener("submit", async e => { e.preventDefault(); err(); const name = $("#f-name").value.trim(), pay = $("#f-pay"); if (!name) { err(t("f_need")); return $("#f-name").focus(); }
  if (!self.TILL) return err(t("f_preview")); pay.disabled = true; pay.textContent = t("f_wait");
  const r = await ask("", { hire: day, name, job: $("#f-job").value, link: gift ? "" : $("#f-link").value, private: $("#f-priv").checked, lang: KIT.L }).catch(() => ({}));
  if (r.url) { try { sessionStorage.setItem("gift", gift ? day : ""); } catch (_) {} return location.assign(r.url); } pay.disabled = false; pay.textContent = t("f_pay", { p: num(day) });
  if (r.why === "taken") { await load(); const n = nextFree(day); err(n ? t("f_beat", { d: md(n) }) : t("f_err")); if (n) { await go(n, 40); form(); } } else err(t("f_err")); });

/* ---- begin ---- */
// the shop's own rehearsals sit before the first day on sale, and stay off the front page
const load = async () => { if (!self.TILL) return; const r = await ask("?days").catch(() => null); if (r?.to) Object.assign(S, { wait: OFFER.line(r), today: r.today, from: r.from, to: r.to, taken: r.taken || {}, jobs: (r.jobs || []).filter(j => j.day > "2026-12-23") }); };
const draw = () => { { const now = S.today <= "2026-12-25"; $("#present").hidden = !now; $("#gift").hidden = now; $("#present").textContent = t("gift_now"); $("#gift").textContent = t("gift"); } qa(); jobs(); wall(); $("#prev").setAttribute("aria-label", t("prev")); $("#next").setAttribute("aria-label", t("next")); scrub.setAttribute("aria-label", t("scrub")); lay(); settle(false); if (sheet.open) form(); };
if (self.DEMO) Object.assign(S, self.DEMO);
start(draw);
(async () => { const q = load(); await Promise.race([Promise.all([q, document.fonts?.ready]), new Promise(r => setTimeout(r, 1600))]); const from = day = S.today; draw(); const want = /^#(\d{4}-\d\d-\d\d)$/.exec(location.hash)?.[1]; await new Promise(r => setTimeout(r, calm ? 0 : 420)); if (queue || day !== from) return shown = true; await go(want && want > S.today && want <= S.to ? want : landing(), 105); shown = true;
  q.then(() => { wall(); jobs(); }); if (!calm) setTimeout(() => { if (!grab && top) { top.style.transformOrigin = "0 0"; top.animate([{ transform: "none" }, { transform: "rotate(2.6deg)" }, { transform: "none" }], { duration: 700, easing: "ease-in-out" }); } }, 1500); })();
}
