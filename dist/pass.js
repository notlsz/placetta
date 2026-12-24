// Sending a game on: a picture with the name in its title, a link that carries the name, and a code that opens that very game.
{
const { t } = KIT, W = 1080, H = 1440, INK = "#1c2440", enc = s => encodeURIComponent(s).replace(/['()]/g, c => "%" + c.charCodeAt(0).toString(16)); const loaded = {};
for (let i of [48, 255, ...Array(82).fill().map((_, k) => k + 78)]) { const h = i.toString(16); try { document.fonts.add(new FontFace("Han", `url(fonts/han/${h}.woff2)`, { unicodeRange: `U+${h}00-${h}FF` })); } catch (_) {} }
const words = p => p.pass[KIT.L === "en" ? "en" : "zh"], name = (p, w) => w.n || words(p).who, title = (p, w) => name(p, w) + (KIT.L === "en" ? " " : "") + words(p).rest;
/** What goes after the address: #Mochi, or #Mochi/black when the coat isn't the usual one. */
const tail = (p, w) => { const c = w.c && w.c !== "gold" ? "/" + w.c : ""; return w.n || c ? "#" + enc(name(p, w)) + c : ""; };
const link = (p, w) => `https://${self.HOME || location.host}/${words(p).at}${tail(p, w)}`;
const face = async (f, file, s) => { loaded[f] ||= new FontFace(f, `url(fonts/${file}.woff2)`).load().then(x => document.fonts.add(x)); await Promise.all([loaded[f], document.fonts.load(`90px Han`, s), document.fonts.load(`700 34px Onest`, "Ag1")]).catch(() => {}); };
const art = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const make = async (p, w) => { const d = words(p), en = KIT.L === "en", n = name(p, w), [f, file] = p.face, a = d.a.replace("{n}", () => n), fam = `${f}, Han, "PingFang SC", "Microsoft YaHei", sans-serif`; const [pic] = await Promise.all([art(`practice/art/${p.art.replace("{c}", w.c || "gold").replace("{l}", en ? "en" : "zh")}.jpg`), face(f, file, n + d.rest + a)]);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.drawImage(pic, 0, 0, W, H); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.lineJoin = "round";
  // the title: her name, then what she does
  const size = (s, max, room) => { g.font = `${max}px ${fam}`; const q = g.measureText(s).width; return q > room ? Math.floor(max * room / q) : max; }, [top, low, m1, m2] = p.box[en ? 0 : 1], z1 = size(n, m1, 960), z2 = size(d.rest, m2, 960), gap = z2 * (en ? .98 : 1.16), h = z1 * .76 + gap, y1 = top + (low - top - h) / 2 + z1 * .76;
  const put = (s, z, y, fill) => { g.save(); g.translate(W / 2, y); if (!en && p.id === "biscuit") g.transform(1, 0, -.123, 1, 0, 0); g.font = `${z}px ${fam}`; if (p.id === "dad") { g.strokeStyle = INK; g.lineWidth = Math.max(16, z * .24); g.strokeText(s, 0, 0); } g.fillStyle = fill; g.fillText(s, 0, 0); g.restore(); }; if (p.id === "dad") { put(n, z1, y1, "#ffd52e"); put(d.rest, z2, y1 + gap, "#fff"); put(n, z1, y1, "#ffd52e"); } else { put(n, z1, y1, p.ink || "#ffd23f"); put(d.rest, z2, y1 + gap, "#fff"); }
  // the foot: a code, and why to use it
  g.fillStyle = "#fff"; g.beginPath(); g.roundRect(44, 1130, 992, 266, 44); g.fill(); if (p.id === "dad") { g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); } const q = QR(link(p, w)) || QR(`https://${self.HOME || location.host}/${d.at}`), k = 214 / q.length; g.fillStyle = INK; q.forEach((r, y) => r.forEach((v, x) => { if (v) g.fillRect(Math.floor(70 + x * k), Math.floor(1156 + y * k), Math.ceil(k), Math.ceil(k)); }));
  g.textAlign = "left"; const za = size(a, 58, 676); g.font = `${za}px ${fam}`; g.fillText(a, 322, 1222); g.font = `700 35px Onest, "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif`; d.b.split("\n").forEach((s, i) => g.fillText(s, 322, 1290 + i * 48));
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .93)); return { blob, src: URL.createObjectURL(blob), alt: title(p, w), file: new File([blob], `${d.at}.jpg`, { type: "image/jpeg" }) }; };
self.PASS = { make, tail, link, title, words, name };
}
