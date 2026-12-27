import { rng } from './util.js';
import { kindsFor } from './drill.js';
/**
 * Office work as small levels. Each one is a window with a job in it, the steps she knows by heart, and exactly what the
 * site has to get in the end. The words, names and money are those of the place she is in, and every round has new ones.
 */
const V = i => `\u0001${i}\u0002`, pick = (r, l) => l[r() * l.length | 0], some = (r, l, n) => { const a = [...l], o = []; while (o.length < n && a.length) o.push(a.splice(r() * a.length | 0, 1)[0]); return o; };
const press = (name, o = {}) => ({ do: 'click', role: 'button', name, of: 1, ...o }), type = (name, i) => ({ do: 'type', role: 'textbox', name, of: 1, text: V(i) });
const MAKE = {
  expense(r, w) { const what = `${pick(r, w.names)}, ${w.clock(8 + r() * 10 | 0)}`, sum = w.money(4 + r() * 90), kind = pick(r, w.kinds); return { fields: [{ k: 'what', label: w.what }, { k: 'sum', label: w.sum }, { k: 'kind', label: w.kind, options: w.kinds }], go: w.send, eg: [what, sum, kind], steps: [type(w.what, 0), type(w.sum, 1), { do: 'select', role: 'combobox', name: w.kind, of: 1, text: V(2) }, press(w.send)], body: { what, sum, kind } }; },
  bill(r, w) { const no = 200 + r() * 700 | 0, rows = some(r, w.names, 3).map((n, i) => ({ id: `#${no + i}`, cells: [`#${no + i}`, n, w.money(20 + r() * 900)], acts: [w.approve] })), it = pick(r, rows); return { rows, eg: [it.id], steps: [press(w.approve, { of: 3, nth: 0, near: `${V(0)} ` })], body: { id: it.id } }; },
  contact(r, w) { const who = pick(r, w.names), mail = `m${1000 + r() * 9000 | 0}@example.com`; return { fields: [{ k: 'name', label: w.name }, { k: 'mail', label: w.mail }], go: w.save, eg: [who, mail], steps: [type(w.name, 0), type(w.mail, 1), press(w.save)], body: { name: who, mail } }; },
  room(r, w) { const h = 8 + r() * 5 | 0, rows = [0, 1, 2, 3].map(i => ({ id: w.clock(h + i), cells: [w.clock(h + i), String(2 + (r() * 9 | 0))], acts: [w.book] })), it = pick(r, rows); return { rows, eg: [it.id], steps: [press(w.book, { of: 4, nth: 0, near: `${V(0)} ` })], body: { id: it.id } }; },
  hours(r, w) { const days = w.days, h = days.map(() => String(6 + (r() * 4 | 0))); return { wide: true, fields: days.map((d, i) => ({ k: `d${i}`, label: d })), go: w.send, eg: h, steps: [...days.map((d, i) => type(d, i)), press(w.send)], body: Object.fromEntries(h.map((x, i) => [`d${i}`, x])) }; },
  tidy(r, w) { const who = some(r, w.names, 4), out = some(r, who, 2); return { ticks: who, go: w.archive, eg: out, steps: [...out.map((_, i) => ({ do: 'click', role: 'checkbox', name: V(i), of: 1 })), press(w.archive)], body: { ids: out.slice().sort((a, b) => who.indexOf(a) - who.indexOf(b)).join() } }; },
};
export const JOBS = Object.keys(MAKE);
/** Four more for the race on the website. Nothing to type in them, so they are as quick on a phone. */
const RACE = {
  sign(r, w) { const all = [w.read, w.got, w.agree]; return { ticks: all, go: w.sign, eg: [], steps: [...all.map(n => ({ do: 'click', role: 'checkbox', name: n, of: 1 })), press(w.sign)], body: { ids: all.join() } }; },
  file(r, w) { const h = 9 + r() * 5 | 0, late = r() * 4 | 0, m = some(r, [10, 15, 20, 25, 35, 40, 45, 50, 55], 4).sort((a, b) => a - b), top = m.pop(), rows = some(r, w.files, 4).map((name, i) => { const at = w.clock(h, i === late ? top : m.pop()); return { id: name, cells: [name, at], acts: [w.send] }; }), it = rows[late]; return { rows, eg: [it.cells[1]], steps: [press(w.send, { of: 4, nth: 0, near: `${V(0)} ` })], body: { id: it.id } }; },
  meet(r, w) { const h = 15 + r() * 3 | 0, both = r() < .5 ? [w.sure, w.sorry] : [w.sorry, w.sure], cells = [w.about, `${w.clock(h, 30)} – ${w.clock(h + 2, 0)}`]; return { plain: true, rows: [{ id: 'meet', cells, acts: both, ids: both.map(x => x === w.sure ? 'yes' : 'no') }], eg: [], steps: [press(w.sorry, { near: [...cells, ...both].join(' ') })], body: { id: 'no' } }; },
  stamp(r, w) { const n = 5, no = 1000 + r() * 8000 | 0; return { sheets: Array.from({ length: n }, (_, i) => `${no + i}`), go: '', eg: [], steps: Array.from({ length: n }, (_, i) => press(w.stamp, { of: n - i, nth: 0 })), body: { n: String(n) } }; },
};
export const RACES = Object.keys(RACE);
/** A fresh level. The same number always gives the same one. */
export function level(job, seed, w) { const d = (MAKE[job] ?? RACE[job])(rng(seed), w); return { job, seed, title: w[job], done: w.done, proof: [w.done], ...d, steps: d.steps.map(s => ({ near: w[job], ...s })), real: [{ m: 'POST', url: `http://desk/${job}`, post: JSON.stringify(d.body), type: 'XHR' }] }; }
export const troubles = d => kindsFor(d.steps, 1);

/**
 * What a recorded macro does, for comparison: the same steps at the places where things were when it was recorded a moment
 * ago, and no second look. This is how most office robots work.
 */
export async function macro(h, vals, c, fill) {
  const did = []; let snap = await c.look(); for (const s of h.steps) { const name = fill(s.name, vals), it = snap.items.filter(i => i.role === s.role && i.name === name)[s.at ?? s.nth ?? 0]; if (!it) return { did, why: `"${name}" is not there` }; const r = await c.step({ do: s.do, ref: it.ref, blind: { x: it.x, y: it.y }, text: fill(s.text, vals) }); if (!r.ok) return { did, why: r.note }; did.push(s.do); snap = await c.look(); } return { done: true, did, snap };
}
