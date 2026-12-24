// What both pages share: the big sign, the words for a morning, the shopfront as a picture to send.
export const C = window.NO, zh = C.lang === "zh", T = (e, z) => (zh ? z : e), L = zh ? "zh-CN" : "en-US", $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => p.querySelectorAll(s), money = (c) => "$" + Math.round(c / 100);
export const say = (t) => { const x = $("#toast"); x.textContent = t; x.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => (x.hidden = true), 6000); };
const told = {}, local = /^(localhost|127\.)/.test(location.hostname) && !C.api.startsWith(location.origin); export const ping = (n) => { if (C.preview || local || told[n]) return; told[n] = 1; try { navigator.sendBeacon(`${C.api}?n=${n}`); } catch {} }; // plain daily totals, nothing about who
export const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
export const copy = async (b, t) => { const was = b.textContent; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } b.textContent = T("Copied", "已复制"); setTimeout(() => (b.textContent = was), 1800); };

/* a morning, in words: "Friday at 9 AM", 明早 9 点 */
const same = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
export const hour = (t) => { const d = new Date(t), h = d.getHours(), m = d.getMinutes(); if (!zh) return new Intl.DateTimeFormat(L, m ? { hour: "numeric", minute: "2-digit" } : { hour: "numeric" }).format(t); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} 点`.replace(/(:\d\d) 点/, "$1"); };
const part = (t) => { const h = new Date(t).getHours(); return h < 5 ? "凌晨" : h < 12 ? "早上" : h < 13 ? "中午" : h < 18 ? "下午" : "晚上"; };
export const dayWord = (t, now = Date.now()) => { if (zh) { const p = part(t), s = { 早上: "早", 晚上: "晚" }[p] ?? "天"; return same(t, now) ? "今" + s : same(t, now + 864e5) ? "明" + s : new Intl.DateTimeFormat(L, { weekday: "short" }).format(t); } return same(t, now) ? "today" : new Intl.DateTimeFormat(L, { weekday: "long" }).format(t); };
export const at = (t, now) => { const d = dayWord(t, now); if (!zh) return `${d} at ${hour(t)}`; return /[早晚]$/.test(d) ? `${d} ${hour(t)}` : `${d}${part(t)} ${hour(t)}`; };
export const opens = (t, now) => T(`Opens ${at(t, now)}`, `${at(t, now)}开张`);
export const xmas = (t) => { const d = new Date(t); return d.getMonth() === 11 && d.getDate() === 25 && d.getHours() < 12; };

/* the next free morning, before the server has answered: asked by midnight in California, done by 6 AM there */
export function morning(t = Date.now()) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }), off = (x) => { const p = Object.fromEntries(f.formatToParts(x).map((y) => [y.type, +y.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(x / 1000) * 1000; };
  const a = (Math.floor((t + off(t)) / 864e5) + 1) * 864e5 + 216e5; return a - off(a - off(t));
}

/* the big sign fills its board whatever is written on it: wide letters for a short day, narrow ones for a long one */
const PHONE = matchMedia("(max-width:820px)"), CJK = /[\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef]/;
const halves = (s) => { const w = s.split(" "); if (w.length < 2 || s.length < 9 || CJK.test(s)) return [s]; let best = [s], m = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(" "), b = w.slice(i).join(" "), x = Math.max(a.length, b.length); if (x < m) { m = x; best = [a, b]; } } return best; };
// how far each letter stands from its own edges, in thousandths of its size: left narrow, left wide, right narrow, right wide. So the ink, not the box around it, lines up with the card below.
const EDGE = Object.fromEntries("A0,10,0,9 B40,74,10,40 C30,45,25,45 D40,74,30,45 E40,77,22,43 F40,74,5,37 G30,45,35,63 H40,74,40,74 I40,74,40,74 J5,23,29,74 K40,74,-5,14 L40,74,10,19 M40,74,40,74 N40,74,40,74 O30,45,30,45 P40,74,5,22 Q30,45,23,45 R40,74,2,21 S25,43,15,36 T15,23,15,27 U35,74,35,74 V0,17,0,18 W2,5,2,5 X-8,4,-8,0 Y-14,7,-11,8 Z15,24,15,31 027,41,27,41 121,105,5,43 225,49,22,48 318,42,24,42 410,23,10,23 521,39,22,42 627,41,24,36 75,45,5,42 816,41,16,41 923,36,28,41".split(" ").map((x) => [[...x][0], [...x].slice(1).join("").split(",").map(Number)]));
const pen = document.createElement("canvas").getContext("2d"), drawn = (ch, side, el) => { pen.font = `900 200px ${getComputedStyle(el).fontFamily}`; const m = pen.measureText(ch); return (side ? m.width - m.actualBoundingBoxRight : -m.actualBoundingBoxLeft) / 200; }; // any other character: ask the font
export function board(el, words) {
  const own = typeof words === "string", list = own ? (PHONE.matches ? halves(words) : [words]) : words, W = el.clientWidth, H = el.clientHeight, han = CJK.test(list.join("")), rows = PHONE.matches && !han ? list.length : 1; if (!W || !H) return;
  el.replaceChildren(...list.map((w) => Object.assign(document.createElement("span"), { textContent: w }))); el.classList.toggle("named", own); el.dataset.rows = rows; el.setAttribute("style", "font-size:100px;font-stretch:100%"); const kids = [...el.children], sp = han ? 0 : 0.012;
  const edge = (ch, side, st) => { if (han && !EDGE[ch]) return drawn(ch, side, el); const e = EDGE[ch.toUpperCase()] ?? [20, 30, 20, 30], t = (st - 62) / 38; return (e[side] + (e[side + 1] - e[side]) * t) / 1000 - (side ? sp : 0); };
  // the width of the ink at 100px, for one row or for the whole line
  const ink = (st) => { el.style.fontStretch = st + "%"; const w = kids.map((k) => k.getBoundingClientRect().width), l = kids.map((k) => edge([...k.textContent][0], 0, st) * 100), r = kids.map((k) => edge([...k.textContent].at(-1), 2, st) * 100); return rows > 1 ? Math.max(...w.map((x, i) => x - l[i] - r[i])) : w.reduce((a, x) => a + x, 0) - l[0] - r.at(-1) + (kids.length - 1) * (han ? 5 : 24); };
  const cap = han ? 0.97 : 0.7, row = (H - (rows - 1) * H * 0.045) / rows; let st = 100, fs = row / cap, sy = 1; const w100 = ink(100);
  if (han) { fs = (W / w100) * 100; sy = row / (fs * cap); if (sy > 1) { fs = Math.min(fs, row / cap); sy = 1; } else if (sy < 0.55) { sy = 0.55; fs = row / (cap * sy); } }
  else if ((w100 * fs) / 100 > W) { const w62 = ink(62); if ((w62 * fs) / 100 >= W) { st = 62; fs = (W / w62) * 100; } else { st = 62 + (38 * ((W / fs) * 100 - w62)) / (w100 - w62); for (let i = 0; i < 3; i++) st = Math.max(62, Math.min(100, st + ((W / fs) * 100 - ink(st)) / ((w100 - w62) / 38))); } }
  el.setAttribute("style", `font-size:${fs.toFixed(2)}px;font-stretch:${st.toFixed(2)}%;--sy:${sy.toFixed(3)}`); el.classList.add("on");
  kids.forEach((k, i) => { if (rows > 1 || !i) k.style.marginLeft = `${-edge([...k.textContent][0], 0, st)}em`; if (rows === 1 && i === kids.length - 1) k.style.marginRight = `${-edge([...k.textContent].at(-1), 2, st)}em`; });
}
/** The name if there is one, else the day it opens. */
export const signFor = (el, name, t, now) => board(el, name ? name : T(["Opens", dayWord(t, now)], [dayWord(t, now), "开张"]));

/* the shopfront as a picture: the same sign, the same paper, ready to send */
export async function picture({ name, idea, color, due }) {
  const w = 1080, h = 1350, c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d"), css = getComputedStyle(document.documentElement), red = css.getPropertyValue("--glo").trim(), hand = zh ? 'Marker,"Kaiti SC",STKaiti,KaiTi,"PingFang SC","Microsoft YaHei",sans-serif' : 'Marker,"PingFang SC",cursive', heavy = zh ? 700 : 400, sans = (zh ? "SignZh,SignAll," : "Sign,") + '"PingFang SC","Microsoft YaHei",Arial,sans-serif', shop = name || C.t.yourshop, big = T(`OPENS ${dayWord(due)}`.toUpperCase(), `${dayWord(due)}开张`), last = opens(due);
  await Promise.all([["900 60px Sign", shop + big], ["900 extra-condensed 60px Sign", big], ["40px Marker", "a"], ...(zh ? [["900 60px SignZh", big], ["900 60px SignAll", shop], ["40px MarkerZh", last]] : [])].map(([f, t]) => document.fonts.load(f, t))).catch(() => {}); const ink = "#111", x = 70, W = w - 2 * x;
  const wrap = (t, max) => { const out = []; let l = ""; for (const k of CJK.test(t) ? t.match(/[A-Za-z0-9$]+|[^]/gu) : t.split(/(?<= )/)) { if (l && g.measureText(l + k).width > max && !/^[，。、！？：；）》”’…,.!?]/.test(k)) { out.push(l.trim()); l = k; } else l += k; } return [...out, l.trim()].filter(Boolean); };
  g.fillStyle = css.getPropertyValue("--board").trim(); g.fillRect(0, 0, w, h); g.textBaseline = "alphabetic";
  const wide = (z) => `900 ${zh ? "" : "extra-condensed "}${z}px ${sans}`; g.fillStyle = red; g.font = wide(100); let b = g.measureText(big), s = (W / (b.actualBoundingBoxLeft + b.actualBoundingBoxRight)) * 100; g.font = wide(s); b = g.measureText(big); g.fillText(big, x + b.actualBoundingBoxLeft, 66 + b.actualBoundingBoxAscent);
  const top = 66 + b.actualBoundingBoxAscent + b.actualBoundingBoxDescent + 46, bot = h - 150; g.fillStyle = "#fff"; g.beginPath(); g.roundRect(x, top, W, bot - top, 26); g.fill();
  const px = x + 44, pw = W - 88, py = top + 44, fh = 150, sh = 110, ph = bot - 44 - py; g.save(); g.beginPath(); g.roundRect(px, py, pw, ph, 20); g.clip(); g.fillStyle = color; g.fillRect(px, py, pw, fh); g.fillStyle = ink; g.fillRect(px, py + fh, pw, ph - fh - sh); g.fillStyle = "#fff"; g.fillRect(px, py + ph - sh, pw, sh); g.fillStyle = "#d2a56d"; g.fillRect(px + 18, py + fh + 18, pw - 36, ph - fh - sh - 36); g.restore();
  g.fillStyle = ink; g.fillRect(px, py + fh - 3, pw, 6); g.fillRect(px, py + ph - sh - 3, pw, 6); g.lineWidth = 6; g.strokeStyle = ink; g.beginPath(); g.roundRect(px, py, pw, ph, 20); g.stroke();
  let f = 84; do g.font = `900 ${(f -= 2)}px ${sans}`; while (g.measureText(shop).width > pw - 70 && f > 30); g.textAlign = "center"; g.fillText(shop, w / 2, py + fh / 2 + f * 0.35);
  let k = 78, ls; do { g.font = `${heavy} ${(k -= 2)}px ${hand}`; ls = wrap(idea, pw - 130); } while ((ls.length * k * 1.28 > ph - fh - sh - 110 || ls.some((l) => g.measureText(l).width > pw - 120)) && k > 26); const mid = py + fh + (ph - fh - sh) / 2; ls.forEach((l, i) => g.fillText(l, w / 2, mid + (i - (ls.length - 1) / 2) * k * 1.28 + k * 0.32));
  g.font = `48px ${zh ? "Marker,MarkerZh," : ""}${hand}`; g.fillText(last, w / 2, py + ph - sh / 2 + 17); g.fillStyle = "#fff"; g.font = `800 38px ${sans}`; g.fillText(T("What shop did you never open?", "你心里没开的那家店是什么？"), w / 2, h - 82); g.font = `600 31px ${sans}`; g.globalAlpha = 0.85; g.fillText("neveropened.placetta.pages.dev" + (zh ? "/zh" : ""), w / 2, h - 34);
  return new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
}
export async function share(o, b) {
  ping("share"); const was = b.textContent; b.disabled = true; b.textContent = T("Drawing it", "正在画"); const site = "https://neveropened.placetta.pages.dev/" + (zh ? "zh/" : ""), text = T(`${o.name || "My shop"} opens ${at(o.due)}. What shop did you never open?`, `${o.name || "我的店"}，${at(o.due)}开张。你心里没开的那家店是什么？`);
  try { const f = new File([await picture(o)], `${(o.name || T("My shop", "我的店")).replace(/[^\p{L}\p{N} ]+/gu, "").trim() || "sign"}.jpg`, { type: "image/jpeg" }); if (navigator.canShare?.({ files: [f] }) && matchMedia("(pointer:coarse)").matches) await navigator.share({ files: [f], text: `${text} ${site}` }); else { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); try { await navigator.clipboard.writeText(`${text} ${site}`); say(T("Saved the picture, and copied words to go with it.", "图片已保存，配文也复制好了。")); } catch { say(T("Saved the picture.", "图片已保存。")); } } } catch (e) { if (e?.name !== "AbortError") say(T("The picture didn’t come out. Try once more.", "图片没画出来，请再试一次。")); }
  b.disabled = false; b.textContent = was;
}
