/**
 * Speaks with a chess engine in the language they all understand, UCI. The one that comes along is Stockfish 19, the strongest there is. It is a
 * program of its own in core/stockfish/, with its own licence: only lines of text go back and forth.
 */
const MATE = 32000, WAIT = 20000;
/** What a line like "info depth 20 multipv 1 score cp 31 nodes 628974 nps 491770 time 1279 pv e2e4 e7e5" says. Null for any other line. */
export function told(line) {
  const w = String(line).split(/\s+/); if (w[0] !== 'info' || !w.includes('score') || !w.includes('pv')) return null; const n = k => { const i = w.indexOf(k); return i < 0 ? 0 : +w[i + 1]; }, s = w.indexOf('score'), v = +w[s + 2], bound = /bound$/.test(w[s + 3] ?? '');
  return { line: n('multipv') || 1, depth: n('depth'), nodes: n('nodes'), pace: n('nps'), ms: n('time'), score: w[s + 1] === 'mate' ? v > 0 ? MATE - 2 * v + 1 : -MATE - 2 * v : v, mate: w[s + 1] === 'mate' ? v : null, plan: w.slice(w.indexOf('pv') + 1), bound };
}
export class Engine {
  #say; #end; #on = () => {}; #last = Promise.resolve(); #had = {}; #dead = null; ready;
  /** @param say sends it a line  @param end puts it away */
  constructor(say, end = () => {}) { this.#say = say; this.#end = end; }
  /** Whatever it writes comes in here, one line or many. */
  hear(text) { for (const l of String(text).split('\n')) if (l) this.#on(l.trim()); }
  /** It is gone. Whoever is waiting is told. */
  fail(why = 'The chess engine stopped.') { this.#dead = new Error(why); this.#on(null); }
  #until(test, ms = WAIT) { return new Promise((ok, no) => { if (this.#dead) return no(this.#dead); const clock = setTimeout(() => { this.#on = () => {}; no(new Error('The chess engine does not answer.')); }, ms); this.#on = l => { if (l !== null && !test(l)) return; clearTimeout(clock); this.#on = () => {}; l === null ? no(this.#dead) : ok(l); }; }); }
  async start({ hash = 32, threads = 1 } = {}) { let p = this.#until(l => l === 'uciok'); this.#say('uci'); await p; this.#set('Hash', hash); if (threads > 1) this.#set('Threads', threads); p = this.#until(l => l === 'readyok'); this.#say('isready'); await p; return this; }
  #set(k, v) { if (this.#had[k] === v) return; this.#had[k] = v; this.#say(`setoption name ${k} value ${v}`); }
  /**
   * The best move. One question after the other, in the order they were asked.
   * `elo` (1320 to 3190) makes it as weak as that, `lines` asks for more than one good move, `ms`, `nodes` or `depth` say when to stop.
   * @returns { move, score, mate, plan, depth, nodes, pace, ms, lines } the score in hundredths of a pawn for whoever is to move
   */
  think(o) { const p = this.#last.then(() => this.#one(o)); this.#last = p.catch(() => {}); return p; }
  async #one({ fen, moves = [], ms, nodes, depth, elo = 0, lines = 1, onStep }) {
    if (this.#dead) throw this.#dead; this.#set('MultiPV', lines); this.#set('UCI_LimitStrength', !!elo); if (elo) this.#set('UCI_Elo', Math.max(1320, Math.min(3190, Math.round(elo))));
    const seen = []; let top = null; const p = this.#until(l => { const x = told(l); if (x) { if (x.bound && seen[x.line - 1]) return false; seen[x.line - 1] = x; if (x.line === 1) { top = x; onStep?.(x); } } return /^bestmove/.test(l); }, (ms ?? 0) + (nodes ? nodes / 20 : 0) + (depth ? 120000 : 0) + WAIT);
    this.#say(`position ${fen ? `fen ${fen}` : 'startpos'}${moves.length ? ` moves ${moves.join(' ')}` : ''}`); this.#say(`go ${[depth && `depth ${depth}`, nodes && `nodes ${nodes}`, ms && `movetime ${Math.round(ms)}`].filter(Boolean).join(' ') || 'movetime 500'}`);
    const move = (await p).split(/\s+/)[1]; return !move || move === '(none)' ? null : { ...(top ?? { score: 0, mate: null, plan: [move], depth: 0, nodes: 0, pace: 0, ms: 0 }), move, lines: seen.filter(Boolean) };
  }
  stop() { this.#say('stop'); }
  close() { this.fail('The chess engine was closed.'); this.#end(); }
}

let here = null;
/** Stockfish in a page: it thinks in a worker of its own, so nothing else gets slower. It is fetched the first time somebody wants it, 1.9 MB. */
export function stockfish() {
  return here ??= (async () => { const w = new Worker(new URL('./stockfish/stockfish-19-lite-single.js', import.meta.url)), e = new Engine(s => w.postMessage(s), () => w.terminate()); w.onmessage = ({ data }) => { if (typeof data === 'string') e.hear(data); }; w.onerror = x => { x.preventDefault?.(); e.fail('The chess engine could not be started.'); }; return e.start(); })().catch(e => { here = null; throw e; });
}

/** How likely the one to move is to win, from 0 to 1, for a score in hundredths of a pawn. The curve is the one Lichess fitted to games of people. */
export const odds = score => 1 / (1 + Math.exp(-.00368208 * Math.max(-1500, Math.min(1500, score))));

/**
 * Goes through a finished game. Every position is looked at once.
 * @returns { curve, list } how the game stood for you after each move, from 0 to 1, and the three of your moves that cost the most, in the order they were played
 */
export async function through(engine, g, fen, moves, white, { nodes = 30000, onStep } = {}) {
  const at = []; for (let i = 0; i <= moves.length; i++) { if (!g.follow(fen, moves.slice(0, i))) throw new Error('That is not a game.'); const mine = g.white === white, over = g.over, many = over ? 0 : g.moves().length, r = over ? { score: over === 'mate' ? -MATE : 0, move: null, plan: [] } : await engine.think({ fen, moves: moves.slice(0, i), nodes }); at.push({ ...r, mine, many }); onStep?.(i / moves.length); }
  const curve = at.map(x => x.mine ? odds(x.score) : 1 - odds(x.score)), list = [];
  for (let i = 0; i < moves.length; i++) { const a = at[i]; if (!a.mine || a.many < 2 || a.move === moves[i]) continue; const cost = curve[i] - curve[i + 1]; if (cost >= .08) list.push({ i, played: moves[i], better: a.move, plan: a.plan.slice(0, 5), cost, was: a.score, is: at[i + 1].mine ? at[i + 1].score : -at[i + 1].score }); }
  return { curve, list: list.sort((a, b) => b.cost - a.cost).slice(0, 3).sort((a, b) => a.i - b.i) };
}
