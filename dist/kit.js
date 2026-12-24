// What every page of Day Rate shares: days, prices, languages, colours and the drawn calendar page.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const DAY = 864e5, utc = s => new Date(s + "T12:00:00Z"), iso = d => d.toISOString().slice(0, 10), add = (s, n) => iso(new Date(+utc(s) + n * DAY));
/** The day's number in its year. That's also its price in dollars. */
const num = s => Math.round((utc(s) - utc(s.slice(0, 4) + "-01-01")) / DAY) + 1;
const COLORS = { "2026-12": "#ff9d5c", "2027-01": "#7cc8ff", "2027-02": "#ff9ec4", "2027-03": "#8fdc84", "2027-04": "#ffd24d", "2027-05": "#c3a6ff", "2027-06": "#5fd9cf", "2027-07": "#ff8f7a", "2027-08": "#ffc65c", "2027-09": "#9fb8ff", "2027-10": "#ffa8e0", "2027-11": "#b9d66a", "2027-12": "#7fd4f0" };
const color = s => COLORS[s.slice(0, 7)] || "#7cc8ff";

let L = "en"; const W = self.WORDS;
const kept = () => { try { return sessionStorage.getItem("lang") || localStorage.getItem("lang"); } catch (_) { return null; } }, keep = (l, where) => { try { self[where].setItem("lang", l); } catch (_) {} };
const first = () => { const h = /^#(en|zh|hant)$/.exec(location.hash)?.[1] || document.documentElement.dataset.lang; if (h) { keep(h, "sessionStorage"); return h; } const k = kept(); if (W[k]) return k;
  const n = (navigator.languages || [navigator.language || "en"]).find(x => /^(zh|en)/i.test(x)) || "en"; return !/^zh/i.test(n) ? "en" : /hant|tw|hk|mo/i.test(n) ? "hant" : "zh"; };
const t = (k, v = {}) => String(W[L][k] ?? "").replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
const loc = () => L === "en" ? "en-US" : L === "zh" ? "zh-CN" : "zh-TW";
const fmt = (s, o) => new Intl.DateTimeFormat(loc(), { timeZone: "UTC", ...o }).format(utc(s));
const HAN = "一二三四五六七八九十".split(""), month = s => L === "en" ? fmt(s, { month: "long" }) : (m => m > 10 ? "十" + HAN[m - 11] : HAN[m - 1])(+s.slice(5, 7)) + "月", weekday = s => fmt(s, { weekday: "long" }), md = s => L === "en" ? fmt(s, { month: "long", day: "numeric" }).replace(" ", "\u00a0") : `${+s.slice(5, 7)}\u00a0月\u00a0${+s.slice(8)}\u00a0日`;
// First days of the lunar months. Browsers put New Year 2027 on February 7; it's the 6th (new moon at 23:56 in Beijing).
const MOONS = [["2026-12-09", "冬月", "冬月"], ["2027-01-08", "腊月", "臘月"], ["2027-02-06", "正月", "正月"], ["2027-03-08", "二月", "二月"], ["2027-04-07", "三月", "三月"]];
const lunar = s => { const m = MOONS.filter(x => x[0] <= s).at(-1); if (!m) return ""; const n = Math.round((utc(s) - utc(m[0])) / DAY) + 1, d = "一二三四五六七八九十";
  return m[L === "hant" ? 2 : 1] + (n <= 10 ? "初" + d[n - 1] : n < 20 ? "十" + d[n - 11] : n === 20 ? "二十" : n < 30 ? "廿" + d[n - 21] : "三十"); };

/** The face of one calendar page. who: undefined (free), or {n: name or ""} (taken). */
const face = (s, who) => { const g = self.GOODFOR[s]?.[L] || ["", ""], w = utc(s).getUTCDay();
  return `<div class="page${w === 0 ? " sun" : w === 6 ? " sat" : ""}${who ? " is-taken" : ""}"><div class="when"><span>${esc(month(s))}</span><span>${esc(L === "en" ? weekday(s) : weekday(s) + " " + lunar(s))}</span></div><div class="n">${+s.slice(8)}</div>
<div class="luck"><b>${esc(t("good"))}</b><span>${esc(g[0])}</span><b>${esc(t("bad"))}</b><span>${esc(g[1])}</span></div>${who ? `<div class="stamp">${who.n ? `<small>${esc(t("by"))}</small><strong>${esc(who.n)}</strong>` : `<strong>${esc(t("private"))}</strong>`}</div>` : ""}</div>`; };

/** The same page as a picture, 1080 by 1350, to save and send. */
const picture = async (s, name, tag = true) => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const g = c.getContext("2d"), slab = '"Alfa Slab One","Noto Serif SC","Songti SC","Source Han Serif SC",Georgia,serif', sans = 'Onest,"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif', heavy = L === "en" ? "" : "900 ";
  try { await Promise.all([document.fonts.load(`60px "Alfa Slab One"`, "Hired 1$"), document.fonts.load(`700 40px Onest`, "Good")]); } catch (_) {}
  const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, wd = utc(s).getUTCDay(), hue = wd === 0 ? "#e2301c" : wd === 6 ? "#0d7f43" : "#141414", X = 170, Y = 120, W2 = 740;
  g.fillStyle = color(s); g.fillRect(0, 0, 1080, 1350); g.fillStyle = "rgba(20,20,20,.13)"; box(X, Y + 60, W2, 960, [0, 0, 8, 8]); g.fillStyle = "#fffefb"; box(X, Y + 60, W2, 935, [0, 0, 8, 8]);
  g.fillStyle = "#141414"; box(X, Y, W2, 88, [24, 24, 0, 0]); for (const x of [X + 56, X + W2 - 56]) { g.fillStyle = "#8b8b8b"; g.beginPath(); g.arc(x, Y + 44, 11, 0, 7); g.fill(); } g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `34px ${slab}`; g.fillText(s.slice(0, 4), 540, Y + 46);
  g.fillStyle = "#ece8dc"; g.beginPath(); g.moveTo(X, Y + 88); g.lineTo(X + W2, Y + 88); for (let i = 26; i >= 0; i--) g.lineTo(X + W2 * i / 26, Y + 112 + (i * 37 % 11)); g.fill();
  g.textBaseline = "alphabetic"; g.fillStyle = "#141414"; g.font = `700 36px ${sans}`; g.textAlign = "left"; g.fillText(month(s), X + 48, Y + 184); g.textAlign = "right"; g.fillStyle = hue; g.fillText(L === "en" ? weekday(s) : weekday(s) + " " + lunar(s), X + W2 - 48, Y + 184);
  g.globalAlpha = .16; g.fillStyle = hue; g.textAlign = "center"; g.font = `450px ${slab}`; g.fillText(+s.slice(8), 540, Y + 640); g.globalAlpha = 1;
  g.save(); g.translate(540, Y + 480); g.rotate(-.19); const red = "#e2301c", lines = [], lim = 480; let size = 62; g.font = `${heavy}${size}px ${slab}`; while (size > 34 && g.measureText(name).width > lim * 2) g.font = `${heavy}${size -= 4}px ${slab}`;
  { let cur = ""; for (const w of /\s/.test(name) ? name.split(/(?<=\s)/) : [...name]) { if (g.measureText(cur + w).width > lim && cur) { lines.push(cur.trim()); cur = w; } else cur += w; } if (cur) lines.push(cur.trim()); }
  const h = 92 + lines.length * size * 1.12; g.lineWidth = 12; g.strokeStyle = red; g.fillStyle = "rgba(255,254,251,.88)"; g.beginPath(); g.roundRect(-290, -h / 2, 580, h, 22); g.fill(); g.stroke(); g.fillStyle = red; g.textAlign = "center"; g.font = `700 30px ${sans}`; g.fillText(t(tag ? "by" : "g_for"), 0, -h / 2 + 50); g.font = `${heavy}${size}px ${slab}`; lines.forEach((x, i) => g.fillText(x, 0, -h / 2 + 62 + size * .86 + i * size * 1.12)); g.restore();
  if (tag) { g.save(); g.translate(X + W2 - 20, Y + 292); g.rotate(.12); g.fillStyle = "#ffe52e"; g.font = `70px ${slab}`; const pw = g.measureText("$" + num(s)).width + 76; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(pw / 2 - (i % 2 ? 8 : 0), -58 + i * 14.5); for (let i = 8; i >= 0; i--) g.lineTo(-pw / 2 + (i % 2 ? 8 : 0), -58 + i * 14.5); g.fill(); g.fillStyle = "#141414"; g.textAlign = "center"; g.fillText("$" + num(s), 0, 25); g.restore(); }
  const l = self.GOODFOR[s]?.[L] || ["", ""]; g.textAlign = "left"; g.fillStyle = "#141414"; g.font = `700 32px ${sans}`; const gw = Math.max(g.measureText(t("good")).width, g.measureText(t("bad")).width) + 22; g.fillText(t("good"), X + 48, Y + 900); g.fillText(t("bad"), X + 48, Y + 948); let fs = 32; g.font = `500 ${fs}px ${sans}`; while (fs > 22 && Math.max(g.measureText(l[0]).width, g.measureText(l[1]).width) > W2 - 96 - gw) g.font = `500 ${--fs}px ${sans}`; g.fillText(l[0], X + 48 + gw, Y + 900); g.fillText(l[1], X + 48 + gw, Y + 948);
  g.textAlign = "center"; g.font = `${heavy}44px ${slab}`; g.fillText(t("h1"), 540, 1236); g.font = `500 30px ${sans}`; g.fillText(self.HOME || location.host, 540, 1290); return c; };

const words = () => { document.documentElement.lang = L === "en" ? "en" : L === "zh" ? "zh-CN" : "zh-Hant"; $$("[data-t]").forEach(e => e.textContent = t(e.dataset.t)); $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === L)); };
/** On the device a day was bought on, the way back to it. */
const back = () => { let m = ""; try { m = localStorage.getItem("mine") || ""; } catch (_) {} const top = $(".top"); if (!top || !/^cs_/.test(m) || $("#card")) return; const a = $(".yours", top) || document.createElement("a"); a.className = "yours"; a.href = "/mine.html#" + m; a.textContent = t("yours"); if (!a.isConnected) $(".lang", top).before(a); };
const start = draw => { const set = l => { L = l; words(); back(); draw(); }; $$(".lang button").forEach(b => b.addEventListener("click", () => { keep(b.dataset.l, "localStorage"); keep(b.dataset.l, "sessionStorage"); set(b.dataset.l); })); self.KIT.use = l => { if (W[l] && !W[kept()] && l !== L) { keep(l, "sessionStorage"); set(l); } }; set(first()); };
const ask = async (q, body) => { const r = await fetch(self.TILL + q, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
self.KIT = { $, $$, esc, utc, iso, add, num, color, t, md, month, weekday, lunar, face, picture, start, ask, fmt, get L() { return L; }, W };
}
