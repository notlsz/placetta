import { DIRECT, askWeb } from '../core/askweb.js';
import { Models, PROVIDERS } from '../core/models.js';
import { cheapest } from '../core/price.js';
import { uid } from '../core/util.js';
import { shelf } from './idb.js';
import { start as page } from './page.js';
/**
 * Meg on a page with nothing behind it, the way GitHub Pages serves one: no server, no account. Whoever opens it brings a key, and what
 * they write goes from this browser straight to the maker of the model. The key lies in this tab only and is gone when it closes. The page
 * may talk to nobody else, its own policy sees to that (dev/site.mjs). What she knows about you stays in this browser.
 */
const KEYS = 'meg-keys', box = () => { try { return JSON.parse(sessionStorage.getItem(KEYS)) ?? {}; } catch { return {}; } };
export async function start() {
  const keys = new Map(Object.entries(box())), keep = (id, v) => { v ? keys.set(id, v) : keys.delete(id); try { sessionStorage.setItem(KEYS, JSON.stringify(Object.fromEntries(keys))); } catch { /* a private window: it lasts as long as the page does */ } }; let engine;
  const me = () => engine?.me ?? {}, list = () => (me().providers ?? []).map(p => ({ ...p, key: keys.get(p.id) })), direct = (u, o = {}) => fetch(u, { ...o, cache: 'no-store', referrerPolicy: 'no-referrer', ...(String(u).startsWith('https://api.anthropic.com/') ? { headers: { ...o.headers, ...DIRECT } } : {}) }), models = new Models({ providers: list, fetch: direct });
  const look = (q, more = {}) => { const p = list().find(p => p.kind === 'anthropic' && p.key); if (!p) throw new Error('Searching the web needs a Claude key here. Everything else works without one.'); return askWeb(q, { p, region: me().region, tz: me().tz, ...more }); };
  return page({
    own: true, site: '', model: '', disk: await shelf('meg-own').catch(() => ({ load: async () => [], put() {}, drop() {} })), models: () => models,
    /* Every search costs a cent, so the price before a job leaves room for two of them. */
    web: { fee: .01, async search(q) { const r = await look(`Search the web and answer in plain facts, with numbers, dates and names. Question: ${q}`); return { ...r, results: r.sources }; }, async read(url) { const r = await look(`Open ${url} and tell me what it says, in the same order, with every number, date and name. No opinion.`, { read: true, uses: 1 }); return { title: url, text: r.text, cost: r.cost }; }, ask: (q, signal) => look(q, { signal }) },
    place: 'You run inside a web page, with a key the person has brought. There is no computer behind you, so you cannot see their mail, calendar, screen or other sites. You can search the web, read public pages, make documents, sheets, pages and calendars, close a month from the files they give you, keep tasks and memory, and work with teammates. Your folder holds what they attach. If a job rests on something only they can see, ask them to paste it or drop the file here, and do the rest right away. Once, and only where it matters, say that Meg on their own computer can look for herself.',
    /** A key that went with its tab is not on the list any more. */
    ready(e) { engine = e; const l = me().providers ?? [], has = l.filter(p => keys.has(p.id)); if (has.length < l.length) e.saveSettings({ providers: has, ...(has.some(p => me().model?.startsWith(`${p.id}/`)) ? {} : { model: '' }) }); }, before: () => null,
    api: {
      /** A key is tried out before it is kept, and the cheapest model it opens is picked. */
      provider: async ({ op, kind, key, base, id = kind === 'custom' ? uid('p') : kind }) => {
        if (op === 'drop') { keep(id, null); return engine.saveSettings({ providers: (me().providers ?? []).filter(p => p.id !== id), ...(me().model?.startsWith(`${id}/`) ? { model: '' } : {}) }); }
        const p = { id, kind, base: base || undefined, name: PROVIDERS[kind].name }, { ids, prices } = await models.list({ ...p, key }); keep(id, key); const known = PROVIDERS[kind].suggest.filter(m => ids.includes(m)), all = [...known, ...ids.filter(m => !known.includes(m) && !/embed|tts|whisper|image|audio|moderation|dall|realtime|transcribe|veo|imagen/i.test(m))], rec = { ...p, models: all.slice(0, 400), prices };
        engine.saveSettings({ providers: [...(me().providers ?? []).filter(x => x.id !== id), rec], ...(me().model ? {} : { model: `${id}/${cheapest({ ...rec, models: all })}` }) }); return rec;
      },
      searchKey: () => null,
    },
  });
}
