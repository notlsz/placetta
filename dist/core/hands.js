import { packTaps, readTaps, worth } from './fight.js';
/**
 * Too big for one: a letter that several people stamp down together. There are no accounts and no list of players. The key is in the
 * link. Whoever has the link can add a hand and see everybody's, and the post box in the middle sees sealed letters of a round size.
 * Nobody writes down how much they took off: they send where they tapped, and everybody else plays it again and counts for themselves.
 */
export const BIG = 420, POST = 'https://ntfy.sh', COLORS = ['sky', 'rose', 'leaf', 'sun', 'iris', 'clay', 'reef'], MOST = 60;
const te = new TextEncoder(), td = new TextDecoder(), sub = () => globalThis.crypto.subtle, b64 = b => { let s = ''; for (const c of new Uint8Array(b)) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, raw = s => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
/** A name somebody typed: one short line, and never an address to click on. */
export const nameOf = (s, n = 14) => [...String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g, '').replace(/https?:\S*|www\.\S*/gi, '').replace(/\s+/g, ' ').trim()].slice(0, n).join('');
export const newKey = () => b64(globalThis.crypto.getRandomValues(new Uint8Array(16)));
const isKey = k => typeof k === 'string' && /^[\w-]{22}$/.test(k), hash = async s => new Uint8Array(await sub().digest('SHA-256', te.encode(s))), hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
async function keys(key) { const [box, lock] = await Promise.all([hash(`meg hands box ${key}`), hash(`meg hands lock ${key}`)]); return { box: `h${hex(box).slice(0, 39)}`, lock: await sub().importKey('raw', lock, 'AES-GCM', false, ['encrypt', 'decrypt']) }; }
const seal = async (k, o) => { const i = globalThis.crypto.getRandomValues(new Uint8Array(12)), b = te.encode(JSON.stringify(o)), n = new Uint8Array(Math.ceil((b.length + 1) / 512) * 512).fill(32); n.set(b); return JSON.stringify({ v: 1, i: b64(i), c: b64(await sub().encrypt({ name: 'AES-GCM', iv: i }, k, n)) }); };
const open = async (k, s) => { try { const e = JSON.parse(s); return JSON.parse(td.decode(await sub().decrypt({ name: 'AES-GCM', iv: raw(e.i) }, k, raw(e.c)))); } catch { return null; } };

/** What it is and whose: only what fits, and nothing a stranger could smuggle in. */
export function startOf(o) { if (!o || typeof o !== 'object') return null; const title = nameOf(o.title, 40); return title ? { title, from: nameOf(o.from), place: /^[a-z]{2}(-[a-z]{2,3})?$/.test(o.place) ? o.place : 'gb', tiny: /^[\w-]{302}$/.test(o.tiny ?? '') ? o.tiny : null, hp: Math.min(2000, Math.max(40, Math.round(+o.hp) || BIG)), at: +o.at || 0 } : null; }
export function turnOf(o) { if (!o || typeof o !== 'object' || !Number.isInteger(o.seed)) return null; const log = readTaps(o.taps); return log.length ? { name: nameOf(o.name), color: COLORS.includes(o.color) ? o.color : 'sky', seed: o.seed >>> 0, log, at: +o.at || 0, id: String(o.id ?? '').slice(0, 24) } : null; }
/** Everybody's hands so far and what is left. Every turn is counted once, by playing it. */
export function tally(start, turns) { const hands = [], seen = new Set(); let left = start.hp; for (const t of turns) { const k = t.id || `${t.seed}.${t.log.length}.${t.name}`; if (seen.has(k) || hands.length >= MOST) continue; seen.add(k); const n = worth(t.seed, t.log); hands.push({ ...t, n }); left -= n; } return { ...start, left: Math.max(0, left), hands, done: left <= 0 }; }

/** One of them, over a post box. `relay` is where the box is. */
export class Together {
  constructor({ key, relay = POST, start = null, ask = (...a) => fetch(...a), now = Date.now }) { Object.assign(this, { key, relay, start, ask, now, turns: [], since: '' }); }
  static async begin(start, o) { const t = new Together({ ...o, key: newKey(), start: startOf({ ...start, at: Date.now() }) }); await t.put({ t: 'big', ...t.start }).catch(() => { t.quiet = true; }); return t; }
  async #keys() { return this.k ??= await keys(this.key); }
  async put(o) { const { box, lock } = await this.#keys(), r = await this.ask(`${this.relay}/${box}`, { method: 'POST', body: await seal(lock, o), headers: { Firebase: 'no', 'Content-Type': 'text/plain' }, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(`The post box said ${r.status}.`); }
  /** Your turn, for everybody. It counts here at once, whether the post box is there or not. */
  async add({ name, color, seed, log }) { const o = { t: 'turn', id: b64(globalThis.crypto.getRandomValues(new Uint8Array(9))), name: nameOf(name), color, seed, taps: packTaps(log), at: this.now() }; this.turns.push(turnOf(o)); let sent = true; await this.put(o).catch(() => { sent = false; }); return { sent, code: code(o) }; }
  /** Looks into the box. Says whether anything new was in it. */
  async look() { const { box, lock } = await this.#keys(), r = await this.ask(`${this.relay}/${box}/json?poll=1&since=${encodeURIComponent(this.since || '12h')}`, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(`The post box said ${r.status}.`); let fresh = 0; for (const l of (await r.text()).split('\n').filter(Boolean)) { let m; try { m = JSON.parse(l); } catch { continue; } if (m.event !== 'message' || typeof m.message !== 'string') continue; this.since = String(m.id); const o = await open(lock, m.message); if (o?.t === 'big') { if (!this.start) { this.start = startOf(o); fresh++; } } else if (o?.t === 'turn') { const t = turnOf(o); if (t && !this.turns.some(x => x.id && x.id === t.id)) { this.turns.push(t); fresh++; } } } return fresh > 0; }
  get state() { if (!this.start) return null; const n = this.turns.length; if (this.kept?.n !== n) this.kept = { n, v: tally(this.start, [...this.turns].sort((a, b) => a.at - b.at)) }; return this.kept.v; }
  /** What goes behind the # of a link. With a post box of our own the key is enough. ntfy.sh forgets after half a day, so there the rest comes along. */
  link(own = '') { return this.relay === own ? this.key : `${this.key}.${b64(te.encode(JSON.stringify([this.relay === POST ? 0 : this.relay, this.start.title, this.start.from, this.start.place, this.start.hp, this.start.tiny ?? 0])))}`; }
  save() { return { key: this.key, relay: this.relay, start: this.start, turns: this.turns.map(({ log, ...t }) => ({ ...t, taps: packTaps(log) })), since: this.since }; }
  static load(o, more = {}) { if (!isKey(o?.key)) return null; const t = new Together({ key: o.key, relay: relayOf(o.relay) ?? POST, start: startOf(o.start), ...more }); t.turns = (o.turns ?? []).map(turnOf).filter(Boolean); t.since = String(o.since ?? ''); return t; }
}
const relayOf = r => /^https?:\/\/[^\s?#@]+$/.test(r ?? '') ? r.replace(/\/$/, '') : null;
/** Reads what is behind the # again: the key of a letter, or a turn somebody sends back by hand. */
export function readLink(s, own = '') { const [key, more] = String(s ?? '').replace(/^#/, '').split('.'); if (key === 'back') { const t = more && turnOf(uncode(more)); return t ? { back: t } : null; } if (!isKey(key)) return null; if (!more) return own ? { key, relay: own } : { key, relay: POST }; try { const [r, title, from, place, hp, tiny] = JSON.parse(td.decode(raw(more))); return { key, relay: r ? relayOf(r) ?? POST : POST, start: startOf({ title, from, place, hp, tiny }) }; } catch { return null; } }
const code = o => b64(te.encode(JSON.stringify([o.id, o.name, o.color, o.seed, o.taps, o.at]))), uncode = s => { try { const [id, name, color, seed, taps, at] = JSON.parse(td.decode(raw(s))); return { id, name, color, seed, taps, at }; } catch { return null; } };

/** Everybody at once: the taps of all of them, set to one last fight. They keep to where they hit it, wherever it runs. */
export function crowd(hands, { secs = 6.8 } = {}) { const l = []; hands.forEach((h, who) => { const t0 = h.log[0]?.[0] ?? 0, t1 = Math.max(t0 + 1, h.log.at(-1)?.[0] ?? 1), every = Math.max(1, Math.ceil(h.log.length / Math.max(16, Math.min(46, 260 / hands.length)))); h.log.forEach(([n, x, y], i) => { if (i % every === 0) l.push({ at: (n - t0) / (t1 - t0) * secs * 60 + who * 5 % 40, dx: Math.max(-150, Math.min(150, (x - 360) * .8)), dy: Math.max(-150, Math.min(170, (y - 600) * .8)), who }); }); }); return l.sort((a, b) => a.at - b.at); }
