import CODE from './chess.wasm.js';
/**
 * Chess with Meg. The rules and her thinking are in chess.c. This holds one game: a position, the moves that are allowed, and how it ends.
 * What she knows beyond the rules is a network of 100,488 numbers that learned from games against herself. How strong that made her is in train/chess/README.md.
 */
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', OVER = ['', 'mate', 'stuck', 'fifty', 'again', 'bare'], MATE = 32000, WON = 31000;
/** What she leaves off the board when she gives you a start, seen from her side. */
export const GIVES = { queen: 'd', rook: 'a', knight: 'b' };
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), sq = i => 'abcdefgh'[i & 7] + (1 + (i >> 3)), at = s => 'abcdefgh'.indexOf(s[0]) + 8 * (s[1] - 1);
const text = m => sq(m & 63) + sq(m >> 6 & 63) + (m >> 12 > 3 ? 'nbrq'[(m >> 12) - 4] : '');
/** The first position when one side starts without a piece: that rook can no longer castle. */
export function without(what, white) { if (!GIVES[what]) return START; const p = START.split(' '), row = [...'rnbqkbnr'], i = 'abcdefgh'.indexOf(GIVES[what]); row[i] = '1'; const s = row.join(''), l = p[0].split('/'); l[white ? 7 : 0] = white ? s.toUpperCase() : s; p[0] = l.join('/'); if (what === 'rook') p[2] = white ? 'Kkq' : 'KQk'; return p.join(' '); }

export class Chess {
  /** @param net the numbers she learned. Without them she only counts pieces. */
  static async load(net = import('./chess.net.js').then(m => m.default, () => null)) { const { instance } = await WebAssembly.instantiate(bytes(CODE)), g = new Chess(instance.exports), w = await net; g.x.start(); g.x.fresh(); if (w) g.teach(typeof w === 'string' ? bytes(w) : w); g.set(START); return g; }
  constructor(x) { this.x = x; this.io = x.room(); }
  get #mem() { return new Uint8Array(this.x.memory.buffer); }
  teach(w) { if (w.length !== this.x.brains()) throw new Error('These numbers do not fit.'); this.#mem.set(w, this.x.brain()); this.x.ready(1); }
  /** Puts up a position. False if it cannot be one. */
  set(fen) { const s = String(fen).slice(0, 200), m = this.#mem; for (let i = 0; i < s.length; i++) m[this.io + i] = s.charCodeAt(i) & 127; m[this.io + s.length] = 0; return !!this.x.set(); }
  #list(n) { return [...new Uint16Array(this.x.memory.buffer, this.io, n)]; }
  /** Every move that is allowed: "e2e4", "e7e8q". */
  moves() { return this.#list(this.x.list()).map(text); }
  #code(s) { return this.#list(this.x.list()).find(m => text(m) === s); }
  play(s) { const m = this.#code(s); return m != null && !!this.x.play(m); }
  get white() { return !this.x.turn(); }
  get check() { return !!this.x.check(); }
  get over() { return OVER[this.x.over()]; }
  /** What stands where: 64 letters from a1 to h8, big for white, empty where nothing stands. */
  get board() { return Array.from({ length: 64 }, (_, i) => 'PNBRQKpnbrqk'[this.x.piece(i)] ?? ''); }
  /** The position after some moves from a beginning. False at the first move that is not allowed. */
  follow(fen, moves = []) { return this.set(fen) && moves.every(m => this.play(m)); }
  /**
   * Thinks for about `ms`. `crowd` makes her keep pieces on the board, for games in which she gave one away. `only` are the only moves to think about.
   * @returns { move, score, plan, depth, nodes, ms }  score in hundredths of a pawn for whoever is to move, above 31,000 a forced mate
   */
  think({ ms = 1000, nodes = 1e15, depth = 60, crowd = 0, only, onStep, clock = () => performance.now() } = {}) {
    const x = this.x, t0 = clock(); x.busy(crowd, x.turn()); if (only?.length) { const l = only.map(s => this.#code(s)); new Uint16Array(x.memory.buffer, this.io, l.length).set(l); x.few(l.length); } else x.few(0);
    x.think(); let out = null, same = 0; for (let d = 1; d <= depth; d++) {
      const used = clock() - t0, speed = x.looked() > 2e4 ? x.looked() / Math.max(1, used) : 400, ok = x.deeper(d, Math.min(nodes, x.looked() + Math.max(500, speed * (ms - used)))), now = clock() - t0;
      const move = x.choice() ? text(x.choice()) : null; if (!move) break; same = out?.move === move ? same + 1 : 0; const score = x.score(), looked = x.looked(); if (ok || !out) { out = { move, score, plan: this.#list(x.plan()).map(text), depth: d, nodes: looked, ms: now }; onStep?.(out); } else Object.assign(out, { move, nodes: looked, ms: now });
      if (!ok || looked >= nodes || now > ms * (same > 6 ? .5 : .7) || Math.abs(score) >= WON && d > 2 * (MATE - Math.abs(score)) + 4) break; }
    x.few(0); x.busy(0, 0); return out;
  }
  /** A move the way somebody weaker finds it: `depth` moves ahead, and the higher `chance`, the more often something else looks good. */
  human(depth, chance, seed = Math.random() * 2 ** 32 >>> 0) { const m = this.x.human(depth, chance, seed); return m ? { move: text(m), score: this.x.score() } : null; }
}
const LETTER = { n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };
/** A move the way people write it: "Nf3", "exd5", "O-O", "e8=Q+". The position has to be the one before the move, and it is again afterwards. */
export function named(g, fen, moves, m) {
  const b = g.board, a = at(m), z = at(m.slice(2)), p = b[a].toLowerCase(), hit = b[z] || p === 'p' && (a & 7) !== (z & 7); let s;
  if (p === 'k' && Math.abs(a - z) === 2) s = z > a ? 'O-O' : 'O-O-O'; else if (p === 'p') s = (hit ? `${m[0]}x` : '') + m.slice(2, 4) + (m[4] ? `=${m[4].toUpperCase()}` : '');
  else { const same = g.moves().filter(x => x.slice(2, 4) === m.slice(2, 4) && x.slice(0, 2) !== m.slice(0, 2) && b[at(x)] === b[a]); s = LETTER[p] + (!same.length ? '' : same.every(x => x[0] !== m[0]) ? m[0] : same.every(x => x[1] !== m[1]) ? m[1] : m.slice(0, 2)) + (hit ? 'x' : '') + m.slice(2, 4); }
  g.play(m); s += g.over === 'mate' ? '#' : g.check ? '+' : ''; g.follow(fen, moves); return s;
}
/**
 * A game somebody has written down (PGN), or a list of moves in either way of writing. What is in brackets is left out.
 * @returns { fen, moves, names, tags, wrong } `wrong` is the first word that is no move there
 */
export function written(g, text) {
  const tags = Object.fromEntries([...String(text).matchAll(/^\s*\[(\w+)\s+"((?:[^"\\]|\\.)*)"\]/gm)].map(m => [m[1], m[2]])), fen = tags.FEN || START; let s = String(text).replace(/^\s*\[\w+\s+"(?:[^"\\]|\\.)*"\]\s*$/gm, ' ').replace(/\{[^}]*\}/g, ' ').replace(/;[^\n]*/g, ' '); for (let k = 0; k < 20 && /\([^()]*\)/.test(s); k++) s = s.replace(/\([^()]*\)/g, ' ');
  const moves = [], names = [], bare = x => x.replace(/[+#!?=]/g, '').replace(/0/g, 'O'); let wrong = g.set(fen) ? null : 'FEN';
  if (!wrong) for (const w of s.replace(/\$\d+/g, ' ').replace(/\d+\s*\.(?:\s*\.\.)?/g, ' ').split(/\s+/).filter(Boolean)) {
    if (/^(1-0|0-1|1\/2-1\/2|\*|e\.p\.)$/.test(w)) continue; const can = g.moves(), m = can.find(x => x === w.toLowerCase()) ?? can.find(x => bare(named(g, fen, moves, x)) === bare(w)); if (!m) { wrong = w; break; } names.push(named(g, fen, moves, m)); g.play(m); moves.push(m); }
  return { fen, moves, names, tags, wrong };
}
/** How strong she plays. `ms` is the time for a move, `look` and `chance` make her weaker on purpose. */
export const STRENGTH = { easy: { look: 2, chance: 90 }, full: { ms: 1200 } };
export { at, sq };

/**
 * What decided a game: each of your moves held against the best one there was. The three that cost the most come back, in the order they were played.
 * Moves in a game that was lost or won long before do not count.
 */
export function turned(g, fen, moves, white, { nodes = 25000 } = {}) {
  const out = [], cap = s => Math.max(-900, Math.min(900, s)); for (let i = 0; i < moves.length; i++) {
    if (!g.follow(fen, moves.slice(0, i)) || g.white !== white) continue; if (g.moves().length < 2) continue; const best = g.think({ ms: 1e6, nodes }); if (!best || best.move === moves[i]) continue; g.play(moves[i]); const mine = g.over === 'mate' ? MATE : g.over ? 0 : -(g.think({ ms: 1e6, nodes })?.score ?? 0), cost = cap(best.score) - cap(mine);
    if (cost >= 90) out.push({ i, played: moves[i], better: best.move, plan: best.plan.slice(0, 5), cost, was: best.score, is: mine }); }
  return out.sort((a, b) => b.cost - a.cost).slice(0, 3).sort((a, b) => a.i - b.i);
}
