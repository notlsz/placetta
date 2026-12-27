import { Chess, turned } from './chess.js';
// She thinks here, so the board stays smooth while she does.
let g = null; const one = Chess.load().then(x => g = x);
self.onmessage = async ({ data: m }) => { await one; try {
  if (m.op === 'think') { if (!g.follow(m.fen, m.moves)) throw new Error('That is not a position.'); const r = m.look ? g.human(m.look, m.chance) : g.think({ ms: m.ms, nodes: m.nodes, crowd: m.crowd }); self.postMessage({ id: m.id, r }); }
  else if (m.op === 'turned') self.postMessage({ id: m.id, r: turned(g, m.fen, m.moves, m.white) });
} catch (e) { self.postMessage({ id: m.id, error: e.message }); } };
