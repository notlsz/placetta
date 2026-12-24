// Draws the answer as a sign to post, on the device. The code on it opens the same flight.
import qrcode from "./qrcode.mjs";
export async function sign({ head, foot, name, url, zh }) {
  const W = 1080, H = 1350, M = 84, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), F = (w, s) => `${w} ${s}px Overpass,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`;
  await document.fonts.load("900 100px Overpass").catch(() => {}); x.fillStyle = "#ffc709"; x.fillRect(0, 0, W, H); x.fillStyle = "#000"; x.textBaseline = "alphabetic"; x.font = F(900, 46); x.fillText(name, M, 130);
  // the biggest type that fits in four lines
  let s = 190, L; const lines = () => { x.font = F(900, s); const out = []; for (const part of head.split("\n")) { let l = ""; for (const w of zh ? [part] : part.split(" ")) { const t = l ? l + " " + w : w; if (x.measureText(t).width > W - 2 * M && l) { out.push(l); l = w; } else l = t; } out.push(l); } return out; };
  for (; s > 70; s -= 4) { L = lines(); if (L.length <= 4 && L.length * s * 1.06 < 660 && L.every(l => x.measureText(l).width <= W - 2 * M)) break; }
  let y = 200 + s; for (const l of L) { x.fillText(l, M, y); y += s * 1.06; }
  const q = qrcode(0, "M"); q.addData(url); q.make(); const n = q.getModuleCount(), Q = 330, u = Math.floor((Q - 44) / n), z = u * n + 44, qy = H - M - z; x.fillStyle = "#fff"; x.beginPath(); x.roundRect(M, qy, z, z, 22); x.fill(); x.fillStyle = "#000"; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) x.fillRect(M + 22 + b * u, qy + 22 + a * u, u, u);
  let fs = 50; x.font = F(900, fs); const w = W - 2 * M - z - 44, out = []; let l = ""; for (const p of zh ? foot.split(/(?<=[，？。])/) : foot.split(" ")) { const t = l ? l + (zh ? "" : " ") + p : p; if (x.measureText(t).width > w && l) { out.push(l); l = p; } else l = t; } out.push(l); let ty = qy + z / 2 - out.length * fs * 1.28 / 2 + fs * .92; for (const t of out) { x.fillText(t, M + z + 44, ty); ty += fs * 1.28; }
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
