// Who does the dishes, as a picture to send: the one who came last at the sink, and everybody else enjoying it.
{
const { INK, THIN, FAT } = STAGE, t = (k, v) => KIT.t(k, v), W = 1080, H = 1440;
/** o: {title, people, last, url, home}. people with a score, last is the one at the sink */
const paint = async o => {
  const say = t("e_dish", { n: o.last.n }), all = [...o.people].sort((a, b) => b.b - a.b || (a === o.last) - (b === o.last)), others = all.filter(p => p !== o.last); await Promise.all([document.fonts.load("50px Dela", "Ag1"), document.fonts.load("700 20px Onest", "Ag1"), document.fonts.load("50px Heavy", KIT.L === "en" ? "A" : say + t("game", { n: "" })), document.fonts.load("50px Han", say + o.title + t("band"))]).catch(() => {});
  const cv = document.createElement("canvas"); for (const [k, v] of [["clientWidth", 405], ["clientHeight", 540]]) Object.defineProperty(cv, k, { value: v }); const S = STAGE.make(cv); S.fit(); cv.width = W; cv.height = H; S.d = W / 405; S.begin(); const c = BOX.looks(o.people[0].f), L = S.x0, R = S.x1, g = S.g, T = FACE.tone(o.last.f), Y = 436, low = T.kind === "d" ? { puppy: 1 } : T.kind === "c" ? { mad: 1, mouth: 7 } : { mouth: 7, brow: -7 };
  S.wall(c[7]); const cut = say.indexOf(" the "), lines = cut > 0 ? [say.slice(0, cut), say.slice(cut + 1)] : [say]; lines.forEach((s, i) => S.text(s, 200, (lines.length > 1 ? 52 : 78) + i * 60, 58, { room: 440 }));
  // everybody else, from the outside in, so the nearest ones are in front
  const spots = [[-104, 262, 104], [104, 262, 104], [-172, 288, 96], [172, 288, 96], [-140, 196, 80], [140, 196, 80], [-214, 212, 74], [214, 212, 74]]; others.slice(0, 8).map((p, i) => [p, spots[i], i]).reverse().forEach(([p, [x, y, q], i]) => S.bust(p.f, 200 + x, y, q, { mouth: 1, shut: i % 3 === 0, look: [x < 0 ? .8 : -.8, .5] }, x < 0 ? .1 : -.1));
  S.tall(o.last.f, 200, 296, 176, { ...low, look: [0, .9] });
  // the sink, what's left to wash, and hands in the foam
  S.box(L - 4, Y, S.w + 8, S.h, "#fff"); S.box(L - 4, Y - 6, S.w + 8, 20, "#d5dcf0"); S.box(76, Y - 6, 248, 74, "#a9b6d8", 22); const dish = (x, y, w) => { S.oval(x, y, w, w * .2, "#c9d3ea"); S.oval(x, y - 4, w, w * .2, "#fff"); S.oval(x, y - 4, w * .7, w * .13, "#2f6bff"); S.oval(x, y - 4, w * .6, w * .105, "#fff"); };
  for (let i = 0; i < 9; i++) dish(6 + Math.sin(i * 1.7) * 5, Y - 10 - i * 12, 46); for (let i = 0; i < 13; i++) dish(394 + Math.sin(i * 1.3) * 7 + i * .8, Y - 10 - i * 12, 46);
  S.arm(134, 388, 160, Y + 4, T, { w: 30, bend: -.18, hand: "fist" }); S.arm(266, 388, 240, Y + 4, T, { w: 30, bend: .18, hand: "fist" }); S.in(200, Y - 16, -.12, 1, () => { S.oval(0, 0, 47, 47, "#fff"); S.oval(0, 0, 33, 33, "#2f6bff"); S.oval(0, 0, 28, 28, "#fff"); }); for (const [x, y, r] of [[92, 8, 17], [118, 2, 22], [146, 10, 21], [172, 14, 18], [200, 16, 20], [228, 13, 19], [255, 8, 22], [284, 3, 21], [309, 9, 16], [132, -14, 11], [270, -15, 13], [104, -13, 8], [298, -16, 8]]) S.oval(x, Y + y, r, r, x % 3 ? "#fff" : "#eef3ff");
  for (const [x, y, r] of [[74, -44, 7], [326, -60, 6], [62, -72, 4]]) { S.oval(x, Y + y, r, r, "rgba(255,255,255,.75)"); }
  // the table, best first
  const n = Math.min(all.length, 8), row = n < all.length ? [...all.slice(0, n - 1), o.last] : all, step = Math.min(74, 300 / n), left = L + 26 + 24; row.forEach((p, i) => { const x = left + i * step; S.head(p.f, x, Y + 104, Math.min(52, step * .84), p === o.last ? low : { mouth: 1 }); S.text(String(p.b), x, Y + 146, 24, { room: step - 4 }); });
  S.text(t("game", { n: o.title }), L + 26, Y + 186, 23, { align: "left", room: 336 }); S.text(o.home, L + 26, Y + 209, 14.5, { align: "left", room: 336, font: THIN });
  const m = QR(o.url), q = 92, k = q / m.length, x = R - q - 22, y = S.h - q - 22; g.fillStyle = INK; m.forEach((r, j) => r.forEach((v, i) => { if (v) g.fillRect(x + i * k, y + j * k, k + .06, k + .06); })); return cv; };
const picture = async o => new Promise(async r => (await paint(o)).toBlob(r, "image/jpeg", .92));
self.RESULT = { paint, picture };
}
