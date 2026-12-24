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

// The two rows of the flap board, as a picture to post: what they told me, what they told the government.
export async function board({ head, told, filed, w, n, name, url, zh }) {
  const W = 1080, H = 1350, M = 72, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), F = (k, s) => `${k} ${s}px Overpass,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`; await document.fonts.load("900 100px Overpass").catch(() => {});
  x.fillStyle = "#ffc709"; x.fillRect(0, 0, W, H); x.textBaseline = "alphabetic"; x.fillStyle = "#000"; x.font = F(900, 42); x.fillText(name, M, 116); const B = 160, BH = zh ? 800 : 700; x.beginPath(); x.roundRect(M - 24, B, W - 2 * M + 48, BH, 34); x.fill();
  const I = M + 24, IW = W - 2 * I, g = 10, cw = (IW - g * (n - 1)) / n, ch = zh ? cw : cw * 1.42; x.fillStyle = "#fff"; let hs = 40; for (; hs > 26; hs--) { x.font = F(700, hs); if (x.measureText(head).width <= IW) break; } x.fillText(head, I, B + 78);
  const row = (label, word, y, col) => { x.fillStyle = "#fff"; x.font = F(800, 40); x.fillText(label, I, y); const cs = [...word]; for (let i = 0; i < n; i++) { const X = I + i * (cw + g), Y = y + 26; x.fillStyle = "#262626"; x.beginPath(); x.roundRect(X, Y, cw, ch, 10); x.fill(); if (cs[i]) { x.fillStyle = col; x.textAlign = "center"; x.font = F(900, zh ? cw * .72 : cw * 1.02); x.fillText(cs[i], X + cw / 2, Y + ch / 2 + (zh ? cw * .26 : cw * .35)); x.textAlign = "left"; } x.fillStyle = "#000"; x.fillRect(X, Y + ch / 2 - 2, cw, 4); } return y + 26 + ch; };
  const y2 = row(w.told, told, B + 168, "#fff"); row(w.filed, filed, y2 + 92, "#ffc709");
  const q = qrcode(0, "M"); q.addData(url); q.make(); const k = q.getModuleCount(), u = Math.floor(230 / k), z = u * k + 40, qy = H - M - z + 14; x.fillStyle = "#fff"; x.beginPath(); x.roundRect(M - 24, qy, z, z, 20); x.fill(); x.fillStyle = "#000"; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (q.isDark(a, b)) x.fillRect(M - 24 + 20 + b * u, qy + 20 + a * u, u, u);
  const fw = W - M - (M - 24 + z + 40); x.font = F(900, 50); const out = []; let l = ""; for (const p of zh ? w.foot.split(/(?<=[，？。])/) : w.foot.split(" ")) { const t = l ? l + (zh ? "" : " ") + p : p; if (x.measureText(t).width > fw && l) { out.push(l); l = p; } else l = t; } out.push(l); let ty = qy + z / 2 - out.length * 62 / 2 + 46; for (const t of out) { x.fillText(t, M - 24 + z + 40, ty); ty += 62; }
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
