import { LOCKUP } from "../Logo";
import { qrMatrix } from "../qr";
import { H, W, type Quad } from "./look";
import { fit, marksOf, picture, shot } from "./stage";

/* The store on its opening day, as a picture to send: the front of it with its own name on the sign, by day or after dark,
   and under it the name, when and where. It is made on the owner's own device and goes nowhere by itself. It says what it
   is (a rendering), and when with no more certainty than the plan has: a month, never a promised day. */

export type Poster = { name: string; when: string; where: string; lang: "en" | "zh"; night: boolean; /** what to scan, and what for */ link?: { url: string; say: string } };
export const PW = 1080, PH = 1350, TOP = 800;
const SERIF = '"Tiempos Headline", "Newsreader", Georgia, "Songti SC", "Noto Serif SC", serif', SANS = '"Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif';
const css = (v: string, or: string) => { try { return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || or; } catch { return or; } };

/** A flat picture laid on four corners, in strips: a canvas has no perspective of its own. Top left, top right, bottom right, bottom left. */
export function strips(w: number, q: Quad, n = 120): { sx: number; x: number; y: number; w: number; h: number; skew: number }[] {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, at = (u: number) => ({ tx: x0 + (x1 - x0) * u, ty: y0 + (y1 - y0) * u, bx: x3 + (x2 - x3) * u, by: y3 + (y2 - y3) * u });
  return Array.from({ length: n }, (_, i) => { const a = at(i / n), b = at((i + 1) / n); return { sx: w * i / n, x: a.tx, y: a.ty, w: b.tx - a.tx, h: a.by - a.ty, skew: b.ty - a.ty }; });
}
/** Words in lines no wider than this; Chinese breaks anywhere, English between words. */
export function lines(text: string, wide: (s: string) => number, max: number, most: number): string[] {
  const out: string[] = []; let now = ""; for (const t of text.match(/[\u2E80-\uFFEF]|[^\s\u2E80-\uFFEF]+\s*|\s+/g) ?? []) { if (now && wide((now + t).trimEnd()) > max) { out.push(now.trimEnd()); now = t.trimStart(); } else now += t; }
  if (now.trim()) out.push(now.trimEnd()); if (out.length <= most) return out; const last = out.slice(0, most); while (last[most - 1] && wide(last[most - 1] + "\u2026") > max) last[most - 1] = last[most - 1].slice(0, -1).trimEnd(); last[most - 1] += "\u2026"; return last;
}

export async function poster(p: Poster): Promise<Blob> {
  const [m, photo] = await Promise.all([marksOf("front"), picture(shot("front", false, false, p.night)), document.fonts?.ready]), cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) throw new Error("no canvas");
  cv.width = PW; cv.height = PH; const serif = css("--serif", SERIF), sans = css("--sans", SANS), ink = p.night ? "#FFF9EE" : "#17130F", soft = p.night ? "rgba(255,249,238,.78)" : "#55514A"; g.fillStyle = p.night ? "#17120E" : "#F6F2EA"; g.fillRect(0, 0, PW, PH);
  // the front of the store, as wide as its sign and the street beside it
  const nw = photo.naturalWidth, nh = photo.naturalHeight, k = TOP / nh, left = (PW - nw * k) / 2; g.imageSmoothingQuality = "high"; g.drawImage(photo, left, 0, nw * k, TOP);
  if (m.sign) {
    const s = document.createElement("canvas"), sg = s.getContext("2d")!; s.width = 2400; s.height = 280; sg.textAlign = "center"; sg.textBaseline = "middle"; sg.fillStyle = "#FFF7E9"; sg.font = `400 ${fit(p.name, 86, 1050) * 2}px ${serif}`; sg.shadowColor = p.night ? "rgba(255,226,170,.95)" : "rgba(10,16,26,.45)"; sg.shadowBlur = p.night ? 26 : 5; sg.shadowOffsetY = p.night ? 0 : 5; sg.fillText(p.name, 1200, 146);
    const q = m.sign.map(([x, y]) => [left + x * W * (nw * k / W), y * H * (TOP / H)]), all = strips(2400, q); for (const c of all) { g.setTransform(c.w / (2400 / all.length), c.skew / (2400 / all.length), 0, c.h / 280, c.x, c.y); g.drawImage(s, c.sx, 0, 2400 / all.length, 280, 0, 0, 2400 / all.length + .6, 280); } g.setTransform(1, 0, 0, 1, 0, 0);
  }
  const gut = 72, qr = 236, room = PW - gut * 2 - (p.link ? qr + 48 : 0), measure = (s: string) => g.measureText(s).width; g.textBaseline = "alphabetic"; g.fillStyle = ink;
  let size = 84; const named = () => { g.font = `400 ${size}px ${serif}`; return lines(p.name, measure, room, 9); }; let name = named(); while (name.length > 2 && size > 46) { size -= 6; name = named(); } name = lines(p.name, measure, room, 2);
  let y = TOP + 72 + size * .78; for (const l of name) { g.fillText(l, gut, y); y += size * 1.12; }
  g.font = `500 38px ${sans}`; y += 4; for (const l of lines(p.when, measure, room, 2)) { g.fillText(l, gut, y); y += 50; } g.fillStyle = soft; g.font = `400 30px ${sans}`; for (const l of lines(p.where, measure, room, 2)) { g.fillText(l, gut, y); y += 42; }
  if (p.link) {
    const x0 = PW - gut - qr, y0 = TOP + 64, bits = qrMatrix(p.link.url), n = bits.length, c = (qr - 36) / n; g.fillStyle = "#fff"; g.beginPath(); g.roundRect(x0, y0, qr, qr, 22); g.fill(); g.fillStyle = "#17130F"; bits.forEach((r, j) => r.forEach((on, i) => { if (on) g.fillRect(x0 + 18 + i * c, y0 + 18 + j * c, c + .35, c + .35); }));
    g.fillStyle = ink; g.font = `500 25px ${sans}`; g.textAlign = "center"; lines(p.link.say, measure, qr + 30, 2).forEach((l, i) => g.fillText(l, x0 + qr / 2, y0 + qr + 40 + i * 33)); g.textAlign = "left";
  }
  const mark = LOCKUP[p.lang], lk = 34 / 406; g.save(); g.translate(gut - 43 * lk, PH - 64 - 34 - 51 * lk); g.scale(lk, lk); g.fillStyle = soft; g.fill(new Path2D(mark.d), "evenodd"); g.restore(); g.fillStyle = soft; g.font = `400 24px ${sans}`; g.textAlign = "right"; g.fillText(p.lang === "zh" ? "效果图" : "A rendering", PW - gut, PH - 72); g.textAlign = "left";
  return new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error("no picture"))), "image/jpeg", .92));
}

/** The phone's own share sheet where there is one; a saved file everywhere else. Inside an app that can't save one, the picture itself, to hold down. */
export async function send(b: Blob, name: string): Promise<"sent" | "saved" | "show" | "no"> {
  const file = `${name.replace(/[^\p{L}\p{N} _.-]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, 48) || "Placetta"}.jpg`, f = new File([b], file, { type: b.type });
  try { if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return "sent"; } } catch (e) { if ((e as Error).name === "AbortError") return "no"; }
  if (/MicroMessenger|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent)) return "show";
  const url = URL.createObjectURL(b), a = document.createElement("a"); a.href = url; a.download = file; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60_000); return "saved";
}
