// Reads the code on a photo or screenshot of a boarding pass, on this device. The reader (zxing, MIT) loads the first time someone taps scan.
import { parse, trip } from "./pass.mjs"; import { today, mem } from "./ui.mjs";
let ready; const root = document.body?.dataset.root || "";
const load = () => ready ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = root + "vendor/zxing.js"; s.onload = () => { const Z = self.ZXingWASM; Z.prepareZXingModule({ overrides: { locateFile: p => root + "vendor/" + p }, fireImmediately: true }).then(() => ok(Z), no); }; s.onerror = no; document.head.append(s); }).catch(e => { ready = null; throw e; });
const picture = async f => { const u = URL.createObjectURL(f); try { const im = new Image(); im.src = u; await im.decode(); return im; } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); } };
// One view of the picture: a part of it, at a size, turned a little. The reader finds square codes at any angle but striped ones only when they're nearly level.
function pixels(im, max, deg, [bx, by, bw, bh]) {
  const w = im.naturalWidth * bw, h = im.naturalHeight * bh, s = Math.min(max / Math.max(w, h), 2), r = deg * Math.PI / 180, C = Math.abs(Math.cos(r)), S = Math.abs(Math.sin(r)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round((w * C + h * S) * s)); c.height = Math.max(1, Math.round((w * S + h * C) * s));
  const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.translate(c.width / 2, c.height / 2); x.rotate(r); x.scale(s, s); x.imageSmoothingQuality = "high"; x.drawImage(im, im.naturalWidth * bx, im.naturalHeight * by, w, h, -w / 2, -h / 2, w, h); return x.getImageData(0, 0, c.width, c.height);
}
const ALL = [0, 0, 1, 1], H = .62, PARTS = [[.19, .19, H, H], [0, 0, 1, H], [0, 1 - H, 1, H], [0, 0, H, 1], [1 - H, 0, H, 1]], both = a => a.flatMap(d => [-d, d]);
// The whole picture, the whole picture turned a little at a time, then closer looks at each part of it. [size, degrees, part]
const LOOKS = [[1400, 0, ALL], [2400, 0, ALL], [900, 0, ALL], ...both([4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44]).map(d => [1500, d, ALL]), ...PARTS.map(b => [1800, 0, b]), ...PARTS.flatMap(b => both([6, 12, 18, 26, 36]).map(d => [1600, d, b]))];
const LEVEL = { formats: ["Aztec", "PDF417", "QRCode", "DataMatrix"], tryHarder: true, tryRotate: true, tryInvert: true, tryDownscale: true, maxNumberOfSymbols: 8 }, TURNED = { ...LEVEL, formats: ["PDF417"], tryInvert: false };
async function read(Z, f) {
  const im = await picture(f), t0 = performance.now(); let other = false;
  for (const look of LOOKS) { if (performance.now() - t0 > 9000) break; await new Promise(ok => setTimeout(ok)); const got = (await Z.readBarcodes(pixels(im, ...look), look[1] ? TURNED : LEVEL)).map(r => r.text), p = got.map(t => parse(t, today())).filter(Boolean); if (p.length) return p; if (got.some(t => /^(https?:|[\w.-]+\.\w{2,}\/)/i.test(t))) { other = true; break; } }
  return other ? "other" : "none";
}
// -> { trip } or { why: "none" | "other" | "failed" }
export async function scan(list) {
  try { const Z = await load(), all = []; let why = "none"; for (const f of list) { try { const r = await read(Z, f); if (Array.isArray(r)) all.push(...r); else if (r === "other") why = r; } catch (e) { console.warn("picture not read", e?.message); } } const t = trip(all); return t ? { trip: t } : { why }; } catch (e) { console.warn("reader didn't start", e?.message); return { why: "failed" }; }
}
// What the pass said, for the two claim forms to pick up. It stays in this browser.
export const keep = t => mem.set("pass", t);
export const button = (w, cls = "") => `<label class="scan ${cls}"><input type="file" accept="image/*" multiple><img src="${root}img/ticket.webp" alt="" width="40" height="40"><span>${w.scan}</span></label>`;
// Turns any scan button inside `box` on. done(trip) runs when a pass was read.
export function wire(box, w, done) {
  box.addEventListener("pointerdown", e => { if (e.target.closest(".scan")) load().catch(() => {}); });
  box.addEventListener("change", async e => {
    const i = e.target; if (i.type !== "file" || !i.closest(".scan")) return; e.stopPropagation(); const l = i.closest(".scan"), t = l.querySelector("span"), list = [...i.files]; if (!list.length) return; i.value = ""; l.classList.add("busy"); t.textContent = w.scanning; l.parentElement.querySelector(".scanmsg")?.remove();
    const r = await scan(list); l.classList.remove("busy"); t.textContent = w.scan; if (r.trip) { keep(r.trip); return done(r.trip); }
    const p = document.createElement("p"); p.className = "scanmsg"; p.setAttribute("role", "alert"); p.textContent = w.scanNo[r.why]; l.after(p);
  });
}
