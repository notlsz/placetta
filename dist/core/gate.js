import { Stopped } from './util.js';

/**
 * The one door every click, key press and command goes through.
 *
 * Stop bumps a number. Work that started before the bump holds an old ticket, and an old
 * ticket never opens the door again. So once stop() returns, nothing that was already queued
 * can still reach the mouse, the keyboard or the shell.
 */
export class Gate {
  #n = new Map(); #held = new Map(); #abort = new Map();
  ticket(key) {
    let a = this.#abort.get(key);
    if (!a || a.signal.aborted) this.#abort.set(key, a = new AbortController());
    return { key, n: this.#n.get(key) ?? 0, signal: a.signal };
  }
  valid(t) { return (this.#n.get(t.key) ?? 0) === t.n; }
  stop(key) {
    this.#n.set(key, (this.#n.get(key) ?? 0) + 1);
    this.#abort.get(key)?.abort(); this.#abort.delete(key);
    this.resume(key);
  }
  pause(key, why = 'you') { if (!this.#held.has(key)) { let go; const p = new Promise(r => { go = r; }); this.#held.set(key, { p, go, why, at: Date.now() }); } }
  resume(key) { const h = this.#held.get(key); if (h) { this.#held.delete(key); h.go(); } }
  paused(key) { return this.#held.get(key)?.why ?? null; }
  /** Waits while paused, throws once stopped. Call right before every real action. */
  async pass(t) {
    while (this.#held.has(t.key)) await this.#held.get(t.key).p;
    if (!this.valid(t)) throw new Stopped();
  }
  /** Same check without waiting, for loops that run many times a second. */
  open(t) { return this.valid(t) && !this.#held.has(t.key); }
}
