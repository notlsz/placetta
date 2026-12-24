// What every page shares: languages, the price, and when a game would be ready.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), W = self.WORDS; let L = "en";
// the heavy Chinese face in blocks of 256 characters, so a typed name loads only the one or two it needs
for (const i of [48, 255, ...Array(82).keys()].map((x, k) => k < 2 ? x : x + 78)) { const h = i.toString(16); try { document.fonts.add(new FontFace("Han", `url(fonts/han/${h}.woff2)`, { unicodeRange: `U+${h}00-${h}FF`, display: "swap" })); } catch (_) {} }
const get = (k, where = "localStorage") => { try { return self[where].getItem(k); } catch (_) { return null; } }, put = (k, v, where = "localStorage") => { try { v === null ? self[where].removeItem(k) : self[where].setItem(k, v); } catch (_) {} };
const first = () => { const h = document.documentElement.dataset.lang; if (h) { put("lang", h, "sessionStorage"); return h; } const k = get("lang", "sessionStorage") || get("lang"); if (W[k]) return k; const n = (navigator.languages || [navigator.language || "en"]).find(x => /^(zh|en)/i.test(x)) || "en"; return !/^zh/i.test(n) ? "en" : /hant|tw|hk|mo/i.test(n) ? "hant" : "zh"; };
const t = (k, v = {}) => { const s = W[L][k]; return typeof s === "string" ? s.replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "") : s; };
const words = () => { document.documentElement.lang = L === "en" ? "en" : L === "zh" ? "zh-CN" : "zh-Hant"; $$("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); }); $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === L));
  const m = get("mine"), top = $(".top"); if (top && /^cs_/.test(m || "") && !$("#card")) { const a = $(".yours", top) || document.createElement("a"); a.className = "yours"; a.href = "/mine#" + m; a.textContent = t("yours"); if (!a.isConnected) $(".lang", top)?.before(a); } };
const start = draw => { const set = l => { L = l; words(); draw(); }; $$(".lang button").forEach(b => b.addEventListener("click", () => { put("lang", b.dataset.l); put("lang", b.dataset.l, "sessionStorage"); set(b.dataset.l); })); self.KIT.use = l => { if (W[l] && l !== L && !W[get("lang", "sessionStorage")] && !W[get("lang")]) set(l); }; set(first()); };
const ask = async (q, body) => { const r = await fetch(self.TILL + q, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };

/* The AI starts at 5:11 in the morning and 3:11 in the afternoon in California, and makes up to two games each time. */
const hourIn = (x, z) => +new Intl.DateTimeFormat("en-US", { ...z, hour: "numeric", hourCycle: "h23" }).format(x), PT = { timeZone: "America/Los_Angeles" };
const wakes = function* (after) { for (let x = after - after % 6e4; ; x += 6e4) { const h = hourIn(x, PT); if (h !== 5 && h !== 15) { x += 6e4 * Math.max(0, 29 - new Date(x).getUTCMinutes() % 30); continue; } if (new Date(x).getUTCMinutes() === 11) yield x; } };
const due = ahead => { let i = Math.floor(ahead / 2); for (const w of wakes(Date.now() + 3 * 6e4)) if (i-- === 0) return w + 72e5; };
/** "11 am tomorrow", where the reader is. */
const when = x => { const at = new Date(Math.ceil(x / 36e5) * 36e5), h = at.getHours(), one = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), n = Math.round((one(at) - one(new Date())) / 864e5), zh = L !== "en", d = n === 0 ? t("day0") : n === 1 ? t("day1") : new Intl.DateTimeFormat(zh ? "zh-CN" : "en-US", { weekday: "long" }).format(at); if (!zh) return `${h % 12 || 12}\u00a0${h < 12 ? "am" : "pm"} ${d}`; return `${d}${t(h < 5 ? "h_dawn" : h < 12 ? "h_am" : h < 13 ? "h_noon" : h < 18 ? "h_pm" : "h_eve")}\u00a0${h % 12 || 12}\u00a0${L === "hant" ? "點" : "点"}`; };
const S = { cents: 0, by: 0 }, load = async () => { const r = await ask("?now").catch(() => null); if (r?.cents) { S.cents = r.cents; S.by = due(r.wait); } return S; }, price = () => (S.cents || 100) / 100;
self.KIT = { $, $$, esc, t, start, ask, get, put, due, when, S, load, price, W, get L() { return L; } };
}
