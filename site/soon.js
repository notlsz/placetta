/* A phone from one day soon (2026-12-30). The founder: "make future product offerings popup as notifications on iphone/their phone people always read so popup notifications".

   What Placetta is building next, each as the message it would send on the day it matters. On a computer it's a phone; on a phone the screen
   is the visitor's own, edge to edge. They land one at a time and the phone shakes. "Tell me first" keeps which ones they want, asks once
   where to write, and saves it with the page's other requests (source "soon"), so what gets built first is what most people asked for.
   None of these is for sale and none has a date, and the page says so. */
(() => {
  const box = document.getElementById("soon"), { t, L, track, send, uuid } = window.placettaPage || {}; if (!box || !t) return;
  const $ = s => box.querySelector(s), phone = $("[data-sn-phone]"), rows = [...box.querySelectorAll("[data-sn]")], form = $("[data-sn-form]"), mail = form.querySelector("input"), go = form.querySelector("button"), note = form.querySelector("p"), clock = $("[data-sn-time]"), calm = matchMedia("(prefers-reduced-motion:reduce)"), want = new Set();
  const time = () => { const d = new Date(); clock.textContent = `${d.getHours() % (L() ? 24 : 12) || (L() ? 0 : 12)}:${String(d.getMinutes()).padStart(2, "0")}`; }; time(); setInterval(time, 15000);   // the visitor's own time
  rows.forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.sn, on = !want.has(k); on ? want.add(k) : want.delete(k); b.setAttribute("aria-pressed", on); b.querySelector("[data-sn-go]").textContent = t(on ? "sn.on" : "sn.go"); track("soon_want", { what: k, on });
    if (!form.classList.contains("ok")) form.hidden = !want.size; }));
  form.addEventListener("submit", async e => {
    e.preventDefault(); const v = mail.value.trim(), how = /^[^@\s<>"]{1,64}@[^@\s<>"]+\.[a-z]{2,}$/i.test(v) ? "email" : L() && /^[A-Za-z0-9_+-]{5,30}$/.test(v) ? "wechat" : ""; if (!how) { note.textContent = t("sn.bad"); mail.focus(); return; }
    go.disabled = true; go.textContent = t("sn.w"); const got = await send({ client_id: uuid(), source: "soon", industry: "soon", contact_method: how, email: how === "email" ? v : null, wechat: how === "wechat" ? v : null, page_lang: document.documentElement.lang || "en", market: null, answers: { want: [...want] }, page_url: (location.origin + location.pathname).slice(0, 500), referrer: (document.referrer || "").slice(0, 500), user_agent: navigator.userAgent.slice(0, 300) });
    if (got === "refused" || !got) { go.disabled = false; go.textContent = t("sn.b"); note.textContent = t("sn.err"); return; } form.classList.add("ok"); note.textContent = t("sn.ok"); track("soon_mail", { n: want.size });
  });
  new MutationObserver(() => { time(); rows.forEach(b => { b.querySelector("[data-sn-go]").textContent = t(want.has(b.dataset.sn) ? "sn.on" : "sn.go"); }); mail.placeholder = t("sn.ph"); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (calm.matches) return; const li = rows.map(b => b.parentElement); li.forEach(e => e.classList.add("w")); box.classList.add("on");
  let n = 0; const land = () => { if (n >= li.length) return; const e = li[n++]; e.parentElement.prepend(e); e.classList.remove("w"); e.classList.add("in"); phone.classList.remove("bz"); void phone.offsetWidth; phone.classList.add("bz"); if (n < li.length) setTimeout(land, n === 1 ? 1500 : 1250); };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); setTimeout(land, 500); } }, { threshold: .3 }).observe(phone);
})();
