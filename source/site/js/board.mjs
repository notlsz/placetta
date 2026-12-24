// An airport flap board: each letter clatters through a few others before it lands.
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const cells = (word, n) => { const w = [...String(word)].slice(0, n); return [...w, ...Array(n - w.length).fill("")]; };
let run = 0; const turns = new WeakMap();
export function flip(row, word, abc, { fast = false } = {}) {
  const me = ++run, want = cells(word, row.children.length); turns.set(row, me); if (fast || still()) { want.forEach((c, i) => { row.children[i].textContent = c; }); return Promise.resolve(); }
  return Promise.all(want.map((c, i) => new Promise(done => { const e = row.children[i], n = c === e.textContent ? 0 : 4 + i + Math.floor(Math.random() * 3); let k = 0; if (!n) return done(); const step = () => { if (turns.get(row) !== me) return done(); k++; e.textContent = k >= n ? c : abc[Math.floor(Math.random() * abc.length)]; e.animate([{ transform: "rotateX(-84deg)" }, { transform: "none" }], { duration: 62, easing: "ease-out" }); k >= n ? done() : setTimeout(step, 66); }; setTimeout(step, i * 24); })));
}
