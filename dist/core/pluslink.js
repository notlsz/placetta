/**
 * The app's side of Meg Plus. The pass lives where the other keys live: in the vault on a computer, in the browser for a guest of the
 * website. It only ever goes to the address it came from.
 */
export class PlusLink {
  constructor({ site, vault, engine, fetch: f = (...a) => globalThis.fetch(...a) }) { Object.assign(this, { site, vault, engine, fetch: f }); }
  get pass() { return this.vault.key_('plus'); }
  get here() { return !!this.site; }
  async #ask(path, args = {}, pass = this.pass) {
    if (!this.site) throw new Error('Meg Plus is not offered here.'); const r = await this.fetch(`${this.site}/api/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(pass ? { authorization: `Bearer ${pass}` } : {}) }, body: JSON.stringify(args), signal: AbortSignal.timeout(25000) }).catch(() => { throw new Error('Meg Plus cannot be reached right now.'); }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error?.message ?? `Meg Plus said ${r.status}.`), { why: j.error?.type }); return j;
  }
  #keep(about) { this.engine.saveSettings({ plus: { ...about, at: Date.now() } }); return about; }
  #join(pass, about) { this.vault.setKey('plus', pass, 'Meg Plus'); const s = this.engine.me; this.engine.saveSettings({ providers: [...s.providers.filter(p => p.id !== 'plus'), { id: 'plus', kind: 'plus', name: 'Meg Plus', base: `${this.site}/v1`, models: ['meg'] }], ...(s.model ? {} : { model: 'plus/meg' }) }); return this.#keep(about); }
  /** Whoever tries Meg on the website has no computer behind her that could read a page, so the cloud does the looking. */
  search(q) { return this.#ask('search', { q }); }
  read(url) { return this.#ask('read', { url }); }
  /** A job that came to nothing is not counted. */
  async undo(run) { const r = await this.#ask('undo', { run }); if (r.back) this.#keep(r.about); return r; }
  /** Signing in: with a passkey of this device or a code by mail. What comes back is a pass for this device that belongs to the same person. */
  async in(op, args = {}) { const r = await this.#ask(`in/${op}`, args); if (r.pass) { const { pass, ...about } = r; return this.#join(pass, about); } if ('in' in r && this.engine.me.plus) this.engine.saveSettings({ plus: { ...this.engine.me.plus, in: r.in } }); return r; }
  async do(a = {}) {
    const s = this.engine.me; switch (a.op) {
      case 'start': { if (this.pass) return this.do({ op: 'me' }); const { pass, ...about } = await this.#ask('pass', { region: s.region, lang: s.lang, gift: a.gift }, null); return this.#join(pass, about); }
      case 'use': { const pass = String(a.pass ?? '').trim(); if (!/^mp_[\w-]{43}$/.test(pass)) throw new Error('That is not a pass.'); return this.#join(pass, await this.#ask('me', {}, pass)); }
      case 'in': { const r = await this.in(a.do, a.args); if (['gone', 'out'].includes(a.do)) await this.do({ op: 'drop' }); return r; } case 'show': return this.pass; case 'me': return this.pass ? this.#keep(await this.#ask('me')) : null; case 'buy': return this.#ask('buy', { plan: a.plan }); case 'papers': return this.#ask('papers'); case 'give': { const g = await this.#ask('give'); await this.do({ op: 'me' }); return g; }
      case 'withdraw': { const r = await this.#ask('withdraw'); await this.do({ op: 'me' }); return r; } case 'stop': case 'back': case 'wake': return this.#keep(await this.#ask(a.op));
      case 'drop': { this.vault.setKey('plus', '', 'Meg Plus'); const rest = s.providers.filter(p => p.id !== 'plus'); this.engine.saveSettings({ providers: rest, plus: null, ...(s.model?.startsWith('plus/') ? { model: rest[0] ? `${rest[0].id}/${rest[0].models?.[0] ?? ''}` : '' } : {}) }); return null; }
    }
  }
}
