// Small page helpers the flight check and the cash claim share.
import { CITY, land } from "./fly-words.mjs";
const ORD = Object.fromEntries(Object.keys(CITY).map((c, i) => [c, i]));
export const esc = s => String(s ?? "").replace(/[&<>"]/g, q => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[q]);
export const mem = { get: k => { try { return JSON.parse(localStorage.getItem("wpt." + k)); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem("wpt." + k) : localStorage.setItem("wpt." + k, JSON.stringify(v)); } catch {} } };
export const toast = t => { const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2800); };
export const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { prompt("", t); } };
// Browsers inside other apps can't save a file, so a buyer there would pay and get nothing. They're asked to step out before typing anything.
const UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA);
export const wechat = /MicroMessenger/i.test(UA);
export const inapp = !self.claude && (wechat || /Instagram|FBAN|FBAV|FB_IAB|\bLine\/|TikTok|musical_ly|Bytedance|Weibo|xhsdiscover|XiaoHongShu|\bQQ\/|LinkedInApp|Twitter|Snapchat|Pinterest|Barcelona|; wv\)/i.test(UA) || IOS && !/Safari\//.test(UA) && !navigator.standalone);
export function stepOut(w, carryOn) {
  const o = w.out, main = document.querySelector("main"), box = document.createElement("section"); box.id = "out"; box.className = "wrap";
  box.innerHTML = `<div><h2>${o.h}</h2><p>${wechat ? o.wechat : o.other}</p><div><button type="button" class="btn" id="outC">${o.copy}</button><button type="button" class="link" id="outS">${o.stay}</button></div></div><svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M4 26h32L23 13l8-9 29 28-29 28-8-9 13-13H4z"/></svg>`;
  main.hidden = true; main.before(box); box.querySelector("#outC").addEventListener("click", () => copy(location.href, o.copied)); box.querySelector("#outS").addEventListener("click", () => { mem.set("here", 1); box.remove(); main.hidden = false; carryOn(); });
}
// A picture to press and hold, where a page can't share or save one by itself.
export async function hold(blob, w) {
  const src = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); }), d = document.createElement("dialog"); d.id = "hold"; d.innerHTML = `<div class="in"><img alt="" src="${src}"><p>${w.out.hold}</p></div><button type="button" class="btn">${w.out.close}</button>`; document.body.append(d);
  d.querySelector("button").addEventListener("click", () => d.close()); d.addEventListener("close", () => d.remove()); d.showModal();
}
export const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, "0")).join("-"); };
export const addDays = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
export async function ports(root = "") { return Object.fromEntries((await (await fetch(root + "js/airports.json")).json()).map(a => [a[0], { code: a[0], city: a[1].split(/[,(\/]/)[0].trim(), name: a[2], country: a[3], tz: a[4], station: a[5], big: a[6], lat: a[7], lon: a[8], zh: CITY[a[0]] || "" }])); }
export const town = (p, L) => L === "zh" && p.zh ? p.zh : p.city;
export const port = (p, L) => `${town(p, L)} (${p.code})`;
// "London Heathrow", "Paris, Charles de Gaulle", "London, Canada": enough to tell one from another.
export const place = (p, L) => { const t = town(p, L); return L === "zh" && p.zh ? t : (p.name && p.name.includes(p.city) ? p.name : p.name ? `${p.city}, ${p.name}` : p.city) + (p.code in ORD ? "" : `, ${land(p.country, L)}`); };
const key = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export function findPort(P, q, n = 6) {
  const t = key(String(q || "").trim()); if (!t || t.length < 2 && !/[\u4e00-\u9fff]/.test(t)) return []; const up = t.toUpperCase(), rank = p => ORD[p.code] ?? 900 - (p.big ? 100 : 0), all = Object.values(P), sort = l => l.sort((a, b) => rank(a) - rank(b));
  return [...new Set([...all.filter(p => p.code === up), ...sort(all.filter(p => key(p.city).startsWith(t) || p.zh.startsWith(t))), ...sort(all.filter(p => key(p.name).includes(t) || p.zh.includes(t) || p.code.startsWith(up)))])].slice(0, n);
}
// A text box with suggestions. look(text) -> [{ v, t, b }], done(v) when one is chosen, "" while typing.
export function combo(input, look, done) {
  const box = input.nextElementSibling; let hits = [], at = 0;
  const draw = () => { box.innerHTML = hits.map((h, i) => `<li role="option" data-i="${i}"${i === at ? ' aria-selected="true"' : ""}><span>${esc(h.t)}</span><b>${esc(h.b || "")}</b></li>`).join(""); box.hidden = !hits.length; input.setAttribute("aria-expanded", String(!!hits.length)); };
  const pick = h => { hits = []; draw(); input.value = h.label || h.t; done(h.v, h); };
  input.addEventListener("input", () => { hits = look(input.value); at = 0; draw(); done("", null); });
  input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); if (hits[at]) pick(hits[at]); } else if (/^Arrow(Up|Down)$/.test(e.key) && hits.length) { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length; draw(); } else if (e.key === "Escape") { hits = []; draw(); } });
  box.addEventListener("pointerdown", e => { const li = e.target.closest("li"); if (li) { e.preventDefault(); pick(hits[li.dataset.i]); } });
  input.addEventListener("blur", () => { const exact = hits.find(h => h.b && h.b === input.value.trim().toUpperCase()) || (hits.length === 1 && input.value.trim().length > 2 ? hits[0] : null); if (exact) pick(exact); else { hits = []; draw(); } });
}
// Receipts and papers stay in this browser.
const db = () => db.p ||= new Promise(ok => { try { const r = indexedDB.open("wpt", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } }), live = new Map();
const tx = async (m, g) => { const d = await db(); if (!d) return null; return new Promise(ok => { const r = g(d.transaction("files", m).objectStore("files")); r.onsuccess = () => ok(r.result ?? null); r.onerror = () => ok(null); }); };
export const files = { keep: async (id, v) => { live.set(id, v); await tx("readwrite", s => s.put(v, id)); }, take: async id => live.get(id) || await tx("readonly", s => s.get(id)), drop: async id => { live.delete(id); await tx("readwrite", s => s.delete(id)); } };
export async function readFile(F) {
  if (F.type === "application/pdf" || /\.pdf$/i.test(F.name)) { const bytes = new Uint8Array(await F.arrayBuffer()); if (bytes.length > 2e7 || String.fromCharCode(...bytes.slice(0, 4)) !== "%PDF") throw 0; return { type: "application/pdf", bytes, name: F.name }; }
  const u = URL.createObjectURL(F); try { const im = new Image(); im.src = u; await im.decode(); const s = Math.min(1, 1700 / Math.max(im.naturalWidth, im.naturalHeight)), draw = (k, q) => { const a = document.createElement("canvas"); a.width = Math.max(1, Math.round(im.naturalWidth * k)); a.height = Math.max(1, Math.round(im.naturalHeight * k)); const x = a.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, a.width, a.height); x.drawImage(im, 0, 0, a.width, a.height); return a.toDataURL("image/jpeg", q); }, bin = atob(draw(s, .82).split(",")[1]); return { type: "image/jpeg", bytes: Uint8Array.from(bin, q => q.charCodeAt(0)), thumb: draw(Math.min(1, 120 / Math.max(im.naturalWidth, im.naturalHeight)), .7), name: F.name }; } finally { URL.revokeObjectURL(u); }
}
export async function save(bytes, n) {
  const b = new Blob([bytes], { type: "application/pdf" }); if (self.claude?.use) { const d = await Promise.race([self.claude.use("downloads"), new Promise(r => setTimeout(r, 4000, null))]); if (d) return void await d.save({ filename: n, data: b }); }
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; document.body.append(a); a.click(); a.remove();
}
