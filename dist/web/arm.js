/**
 * A robot arm the way people see it: three sleeves, three joints, and her own hand at the end. It is drawn from what the motors really
 * did, so nothing in it can look better than it is.
 */
const SLEEVE = { sky: ['#1d56e0', '#4a7dff'], sun: ['#dc8a00', '#ffb52b'], rose: ['#c92a7e', '#f0559f'], leaf: ['#118a42', '#2fb968'] }, TURN = [-Math.PI / 2, 0, Math.PI, Math.PI / 2];
/** Where the fingertip and the cuff are in each picture of a hand, in points out of 224. */
const TIP = { point: [38, 14, 160, 190], raise: [111, 8, 121, 205], rest: [112, 9, 141, 200] }, hands = new Map();
export const COLORS = Object.keys(SLEEVE);
const hand = (color, pose, base) => { const k = `${base}${color}-${pose}`; if (!hands.has(k)) { const i = new Image(); i.src = `${k}.webp`; hands.set(k, i); } return hands.get(k); };
export const loaded = (color, base = './art/') => Promise.all(['point', 'raise', 'rest'].map(p => hand(color, p, base).decode().catch(() => {})));
/** The joints and the tip, as shares of the picture. */
export function bones(p) { let a = TURN[p.turn]; const P = [[...p.base]]; for (let k = 0; k < 3; k++) { a += p.a[k]; P.push([P[k][0] + Math.cos(a) * p.len[k], P[k][1] + Math.sin(a) * p.len[k]]); } return { P, a }; }
/**
 * @param p a pose from core/robot.js @param o.job what it is doing @param o.color whose hand @param o.dark evening
 */
export function paint(g, W, H, p, { job = 'follow', color = 'sky', dark = false, base = './art/', seen = null } = {}) {
  const s = Math.min(W, H), ox = (W - s) / 2, oy = (H - s) / 2, X = v => ox + v * s, Y = v => oy + v * s, [deep, light] = SLEEVE[color], other = { sky: ['#ff7a4d', '#e2551f'], sun: ['#2f9bff', '#1773d6'], rose: ['#ffc61a', '#e09f00'], leaf: ['#ff6fae', '#dc3f86'] }[color], ground = dark ? '#262b36' : '#dbe5f4';
  const pill = (x, y, u, v, w, c) => { g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }, dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); }, slab = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  if (p.floor) slab(-40, Y(p.floor), W + 80, H, 0, ground);
  const block = (x, y, w, h) => { slab(x - w / 2, y - h / 2, w, h, w * .2, other[1]); slab(x - w / 2, y - h / 2, w, h * .9, w * .2, other[0]); slab(x - w * .32, y - h * .36, w * .42, h * .13, 99, '#ffffff66'); }, front = [];
  for (const [i, [k, x0, y0, w0, h0]] of p.things.entries()) {
    const x = X(x0), y = Y(y0), w = w0 * s, h = h0 * s;
    if (job === 'lift' && i === 1) front.push(() => { const f = Y(p.floor), t = w * .11; g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = t; g.strokeStyle = dark ? '#e9edf5' : '#10141d'; g.beginPath(); g.moveTo(x - w / 2, f - h * 1.05); g.lineTo(x - w / 2, f - t / 2); g.lineTo(x + w / 2, f - t / 2); g.lineTo(x + w / 2, f - h * 1.05); g.stroke(); });
    else if (job === 'push' && i === 1) slab(x - w / 2, Y(p.floor) + s * .012, w, s * .022, 99, dark ? '#e9edf5' : '#10141d');
    else if (job === 'lift' || job === 'push') (p.on ? front : [{ push: f => f() }][0]).push(() => block(x, y, w, h));
    else { const lit = k === 2; if (job === 'press') { dot(x, y + w * .06, w / 2, dark ? '#11141b' : '#b9c7dc'); dot(x, y, w / 2, dark ? '#343b49' : '#fff'); dot(x, y, w * .36, lit ? other[0] : dark ? '#434b5b' : '#d6e0ee'); } else { dot(x, y + w * .07, w / 2, other[1]); dot(x, y, w / 2, other[0]); } if (lit) dot(x - w * .13, y - w * .15, w * .09, '#ffffff88'); }
  }
  const { P, a } = bones(p), C = P.map(([x, y]) => [X(x), Y(y)]), w = .062 * s, long = Math.min(.21 * s, p.len[2] * s * 1.02), pose = job === 'lift' ? p.grip > .5 ? 'rest' : 'raise' : 'point', [tx, ty, cx, cy] = TIP[pose], k = long / Math.hypot(tx - cx, ty - cy), cuff = [C[3][0] - Math.cos(a) * long * .93, C[3][1] - Math.sin(a) * long * .93], ends = [C[1], C[2], cuff];
  g.save(); g.translate(0, s * .012); for (let j = 0; j < 3; j++) pill(...C[j], ...ends[j], w * (1 - .13 * j), dark ? '#0006' : '#0f1e3c1c'); g.restore(); slab(C[0][0] - w * 1.15, C[0][1] - w * 1.15, w * 2.3, w * 2.3, w * .6, dark ? '#e9edf5' : '#10141d');
  for (let j = 0; j < 3; j++) { const v = w * (1 - .13 * j), [x, y] = C[j], [u, q] = ends[j]; pill(x, y, u, q, v, deep); pill(x - v * .05, y - v * .09, u - v * .05, q - v * .09, v * .72, light); pill(x - v * .12, y - v * .22, u - v * .12, q - v * .22, v * .13, '#ffffff55'); }
  for (let j = 0; j < 3; j++) { const v = w * (.74 - .08 * j); dot(C[j][0], C[j][1] + v * .12, v, '#0f1e3c33'); dot(...C[j], v, '#fff'); dot(...C[j], v * .42, deep); }
  const i = hand(color, pose, base); if (i.complete && i.naturalWidth) { g.save(); g.translate(...C[3]); g.rotate(a - Math.atan2(ty - cy, tx - cx)); g.scale(k * i.naturalWidth / 224, k * i.naturalWidth / 224); const z = 224 / i.naturalWidth; g.drawImage(i, -tx / z, -ty / z); g.restore(); }
  for (const f of front) f(); void seen;
}
