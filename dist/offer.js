// One box, one button: what should it make for you? Shown when somebody has just seen what it can do.
{
const { $, esc, num, t, ask, add, md } = KIT; const DAY = 864e5, PT = { timeZone: "America/Los_Angeles" };
const HERE = location.pathname.split("/").pop().replace(/\.html$/, "");
const S = { from: "", to: "2027-03-31", taken: {}, by: null, day: null }, watch = [];
const hourIn = (x, z) => +new Intl.DateTimeFormat("en-US", { ...z, hour: "numeric", hourCycle: "h23" }).format(x), dateIn = (x, z) => new Intl.DateTimeFormat("en-CA", { ...z, year: "numeric", month: "2-digit", day: "2-digit" }).format(x);
/** It wakes at 5:11 in the morning and 3:11 in the afternoon in California, and does up to two jobs each time. */
const wakes = function* (after) { for (let x = after - after % 6e4; ; x += 6e4) { const h = hourIn(x, PT); if (h !== 5 && h !== 15) { x += 6e4 * Math.max(0, 29 - new Date(x).getUTCMinutes() % 30); continue; } if (new Date(x).getUTCMinutes() === 11) yield x; } };
const due = ahead => { let i = Math.floor(ahead / 2); for (const w of wakes(Date.now() + 16 * 6e4)) if (i-- === 0) return w + 72e5; };
/** "8 am tomorrow", where the reader is. */
const when = x => { const at = new Date(Math.ceil(x / 36e5) * 36e5), h = at.getHours(), one = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), n = Math.round((one(at) - one(new Date())) / DAY), zh = KIT.L !== "en", d = n === 0 ? t("day0") : n === 1 ? t("day1") : new Intl.DateTimeFormat(zh ? "zh-CN" : "en-US", { weekday: "long" }).format(at);
  if (!zh) return `${h % 12 || 12} ${h < 12 ? "am" : "pm"} ${d}`; const part = t(h < 5 ? "h_dawn" : h < 12 ? "h_am" : h < 13 ? "h_noon" : h < 18 ? "h_pm" : "h_eve"); return `${d}${part} ${h % 12 || 12} 点`; };
const free = (from, not) => { for (let d = from; d <= S.to; d = add(d, 1)) if (!(d in S.taken) && d !== not) return d; return null; };
/** Midnight in California at the end of that day: the latest it can be. */
const end = d => { const [y, m, n] = d.split("-").map(Number), a = Date.UTC(y, m - 1, n + 1, 8); return hourIn(a, PT) ? a - 36e5 : a; };
/** How many jobs are waiting, from what the till says or, before it said so, from the calendar. */
const line = r => { if (Number.isInteger(r.wait)) return r.wait; const done = new Set((r.jobs || []).map(j => j.day)); return Object.keys(r.taken || {}).filter(d => d >= r.today && !done.has(d)).length; };
const load = async () => { if (!self.TILL) return; const r = await ask("?days").catch(() => null); if (r?.to) { S.from = r.from; S.to = r.to; S.taken = r.taken || {}; S.wait = line(r); S.by = due(S.wait); } S.day = free(S.from > "2027-01-01" ? S.from : "2027-01-01") || free(S.from); watch.forEach(f => f()); };
/** Puts the box into an element. o: {h, ideas, name, again} */
const mount = (el, o) => {
  el.innerHTML = `<h2></h2><p class="why"></p><form novalidate><input maxlength="300" enterkeyhint="go" autocomplete="off"><button class="btn"></button></form><p class="err" role="alert" hidden></p><p class="fine"></p>`; const box = $("input", el), btn = $(".btn", el), err = m => { const e = $(".err", el); e.hidden = !m; e.textContent = m || ""; }; let k = 0;
  const say = () => { const p = S.day ? num(S.day) : 1, q = S.day ? free(add(S.day, 1)) : null; $("h2", el).textContent = t(o.h || "o_h"); $(".why", el).textContent = t(o.why || "o_p", { w: S.by ? when(S.by) : t("o_soon") }); btn.textContent = t("o_b", { p }); $(".fine", el).textContent = t(q ? "o_fine" : "o_fine1", { p, q: q ? num(q) : "", d: S.day ? md(S.day) : "" }); box.placeholder = (KIT.W[KIT.L][o.ideas || "o_ideas"])[k % 4]; box.setAttribute("aria-label", t(o.h || "o_h")); };
  setInterval(() => { k++; if (!box.value) box.placeholder = (KIT.W[KIT.L][o.ideas || "o_ideas"])[k % 4]; }, 2600); watch.push(say); say();
  $("form", el).addEventListener("submit", async e => { e.preventDefault(); err(); const job = box.value.trim(); if (!job) { err(t("o_need")); return box.focus(); } if (!self.TILL || !S.day) return err(t("f_err")); btn.disabled = true; btn.textContent = t("f_wait");
    const r = await ask("", { hire: S.day, name: o.name?.() || t("you"), job, private: true, lang: KIT.L, from: HERE }).catch(() => ({})); if (r.url) { try { sessionStorage.setItem("gift", ""); } catch (_) {} return location.assign(r.url); }
    btn.disabled = false; if (r.why === "taken" || r.why === "not_open") { await load(); err(S.day ? t("o_gone", { p: num(S.day) }) : t("f_err")); } else { say(); err(t("f_err")); } });
  return { say, focus: () => box.focus({ preventScroll: true }) };
};
addEventListener("pageshow", e => { if (e.persisted) location.reload(); });   // back from Stripe: a live button again
self.OFFER = { load, mount, when, due, end, line, free, S };
}
