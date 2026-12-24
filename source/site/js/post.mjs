// Draws the answer as a sign to post, on the device. The code on it opens the same flight.
import qrcode from "./qrcode.mjs";
// The name, in flap tiles.
function tag(x, F, name, X, Y, h) { const w = h * .8; [...name].forEach((c, i) => { const a = X + i * (w + h * .11); x.fillStyle = "#000"; x.beginPath(); x.roundRect(a, Y, w, h, h * .16); x.fill(); x.fillStyle = "#ffc709"; x.textAlign = "center"; const zh = c > "\u2e80"; x.font = F(900, h * (zh ? .62 : .82)); x.fillText(c, a + w / 2, Y + h * (zh ? .72 : .79)); x.textAlign = "left"; x.fillRect(a, Y + h / 2 - h * .02, w, h * .04); }); x.fillStyle = "#000"; }
export async function sign({ head, foot, name, url, zh }) {
  const W = 1080, H = 1350, M = 84, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), F = (w, s) => `${w} ${s}px Overpass,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`;
  await document.fonts.load("900 100px Overpass").catch(() => {}); x.fillStyle = "#ffc709"; x.fillRect(0, 0, W, H); x.fillStyle = "#000"; x.textBaseline = "alphabetic"; tag(x, F, name, M, 72, 76);
  // the biggest type that fits in four lines
  let s = 190, L; const lines = () => { x.font = F(900, s); const out = []; for (const part of head.split("\n")) { let l = ""; for (const w of zh ? [part] : part.split(" ")) { const t = l ? l + " " + w : w; if (x.measureText(t).width > W - 2 * M && l) { out.push(l); l = w; } else l = t; } out.push(l); } return out; };
  for (; s > 70; s -= 4) { L = lines(); if (L.length <= 4 && L.length * s * 1.06 < 660 && L.every(l => x.measureText(l).width <= W - 2 * M)) break; }
  let y = 200 + s; for (const l of L) { x.fillText(l, M, y); y += s * 1.06; }
  const q = qrcode(0, "M"); q.addData(url); q.make(); const n = q.getModuleCount(), Q = 330, u = Math.floor((Q - 44) / n), z = u * n + 44, qy = H - M - z; x.fillStyle = "#fff"; x.beginPath(); x.roundRect(M, qy, z, z, 22); x.fill(); x.fillStyle = "#000"; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) x.fillRect(M + 22 + b * u, qy + 22 + a * u, u, u);
  let fs = 50; x.font = F(900, fs); const w = W - 2 * M - z - 44, out = []; let l = ""; for (const p of zh ? foot.split(/(?<=[，？。])/) : foot.split(" ")) { const t = l ? l + (zh ? "" : " ") + p : p; if (x.measureText(t).width > w && l) { out.push(l); l = p; } else l = t; } out.push(l); let ty = qy + z / 2 - out.length * fs * 1.28 / 2 + fs * .92; for (const t of out) { x.fillText(t, M + z + 44, ty); ty += fs * 1.28; }
  return new Promise(ok => c.toBlob(ok, "image/png"));
}

// The flap board, as a picture to post: what they told me, what they told the government, and what they owe me.
export async function board({ head, told, filed, owe = "", w, n, name, url, zh }) {
  const W = 1080, H = 1350, M = 72, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), F = (k, s) => `${k} ${s}px Overpass,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`; await document.fonts.load("900 100px Overpass").catch(() => {});
  x.fillStyle = "#ffc709"; x.fillRect(0, 0, W, H); x.textBaseline = "alphabetic"; tag(x, F, name, M - 24, 52, 72); const rows = owe ? 3 : 2, I = M + 24, IW = W - 2 * I, g = 10, cw = (IW - g * (n - 1)) / n, ch = zh ? rows > 2 ? 128 : cw : cw * 1.42, B = 160, BH = 168 + rows * (26 + ch) + (rows - 1) * 86 + 46; x.fillStyle = "#000"; x.beginPath(); x.roundRect(M - 24, B, W - 2 * M + 48, BH, 34); x.fill();
  x.fillStyle = "#fff"; let hs = 40; for (; hs > 26; hs--) { x.font = F(700, hs); if (x.measureText(head).width <= IW) break; } x.fillText(head, I, B + 78);
  const row = (label, word, y, col, lit) => { x.fillStyle = "#fff"; x.font = F(800, 40); x.fillText(label, I, y); const cs = [...word], fs = zh ? Math.min(cw * .72, ch * .72) : cw * 1.02; for (let i = 0; i < n; i++) { const X = I + i * (cw + g), Y = y + 26, on = cs[i]?.trim(); x.fillStyle = lit && on ? "#ffc709" : "#262626"; x.beginPath(); x.roundRect(X, Y, cw, ch, 10); x.fill(); if (on) { x.fillStyle = lit ? "#000" : col; x.textAlign = "center"; x.font = F(900, fs); x.fillText(cs[i], X + cw / 2, Y + ch / 2 + fs * (zh && cs[i] > "\u2e80" ? .36 : .34)); x.textAlign = "left"; } x.fillStyle = "#000"; x.fillRect(X, Y + ch / 2 - 2, cw, 4); } return y + 26 + ch; };
  let y = row(w.told, told, B + 168, "#fff"); y = row(w.filed, filed, y + 86, "#ffc709"); if (owe) row(w.owe, owe, y + 86, "", 1);
  const q = qrcode(0, "M"); q.addData(url); q.make(); const k = q.getModuleCount(), top = B + BH + 34, room = H - top - 48, u = Math.floor(Math.min(230, room - 40) / k), z = u * k + 40, qy = top + (room - z) / 2; x.fillStyle = "#fff"; x.beginPath(); x.roundRect(M - 24, qy, z, z, 20); x.fill(); x.fillStyle = "#000"; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (q.isDark(a, b)) x.fillRect(M - 24 + 20 + b * u, qy + 20 + a * u, u, u);
  const fw = W - M - (M - 24 + z + 40); x.font = F(900, 50); const out = []; let l = ""; for (const p of zh ? w.foot.split(/(?<=[，？。])/) : w.foot.split(" ")) { const t = l ? l + (zh ? "" : " ") + p : p; if (x.measureText(t).width > fw && l) { out.push(l); l = p; } else l = t; } out.push(l); let ty = qy + z / 2 - out.length * 62 / 2 + 46; for (const t of out) { x.fillText(t, M - 24 + z + 40, ty); ty += 62; }
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
