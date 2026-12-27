import { Bus, uid } from './util.js';

export const KINDS = ['hands', 'threads', 'messages', 'tasks', 'approvals', 'rules', 'made', 'memory', 'skills', 'routines', 'heart', 'runs', 'links', 'vault', 'calls', 'players', 'friends', 'talks', 'groups', 'games', 'practice', 'given', 'bills', 'verdicts', 'log', 'usage', 'settings'];

/**
 * Everything Meg knows, held in memory and written through to a disk adapter:
 * SQLite on a computer, IndexedDB or a page database in a browser.
 */
export class Store {
  constructor(disk) { this.disk = disk; this.bus = new Bus(); this.maps = Object.fromEntries(KINDS.map(k => [k, new Map()])); }
  async load() { for (const { kind, id, data } of (await this.disk?.load?.()) ?? []) this.maps[kind]?.set(id, data); return this; }
  get(kind, id) { return this.maps[kind].get(id); }
  list(kind, test) { const all = [...this.maps[kind].values()]; return test ? all.filter(test) : all; }
  /** soft: tell listeners but skip the disk. Used while text is still streaming in. */
  put(kind, rec, { soft } = {}) {
    if (!rec.id) rec = { ...rec, id: uid() };
    this.maps[kind].set(rec.id, rec);
    if (!soft) this.disk?.put?.(kind, rec.id, rec);
    this.bus.emit('change', { kind, id: rec.id, rec });
    return rec;
  }
  patch(kind, id, part, opt) { const old = this.get(kind, id); return old ? this.put(kind, { ...old, ...part }, opt) : undefined; }
  drop(kind, id) { if (!this.maps[kind].delete(id)) return false; this.disk?.drop?.(kind, id); this.bus.emit('change', { kind, id, rec: null }); return true; }
  dump() { return Object.fromEntries(KINDS.map(k => [k, this.list(k)])); }
}
