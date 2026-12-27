import { Models } from '../core/models.js';
import { PlusLink } from '../core/pluslink.js';
import { shelf } from './idb.js';
import { start as page } from './page.js';
/**
 * Meg for somebody who has just come from the website: no download, no account, no card. The same page as anywhere, only that her brain
 * is the one of Meg Plus, with the free jobs everybody has. The pass is made when the first job is, not before. What you
 * tell her stays in this browser. It moves to a computer with one code, from Settings.
 */
const KEY = 'meg-pass', keys = { key_: () => { try { return localStorage.getItem(KEY); } catch { return keys.v ?? null; } }, setKey(_, v) { keys.v = v || null; try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* a private window: it lasts as long as the window does */ } } };
/** What a teammate has to think about. Everything else, such as another country or the year's leave, needs no pass. */
const THINKS = new Set(['send', 'need', 'answer', 'task', 'brief', 'heart', 'coach', 'form', 'routine']);
export async function start({ gift } = {}) {
  const site = document.documentElement.dataset.site || new URL('..', location.href).href.replace(/\/$/, ''); let plus, joining = null;
  /** One pass, however many things are asked at once. */
  const join = () => plus.pass ? null : (joining ??= plus.do({ op: 'start', gift: gift?.() }).finally(() => { joining = null; }));
  return page({
    site, disk: await shelf('meg-guest').catch(() => ({ load: async () => [], put() {}, drop() {} })),
    models: () => new Models({ providers: () => [{ id: 'plus', kind: 'plus', name: 'Meg Plus', base: `${site}/v1`, key: keys.key_() }] }),
    web: { search: q => plus.search(q), read: url => plus.read(url) }, back: run => plus.undo(run),
    place: 'You are talking to somebody who is trying you on the website. You run inside their browser: there is no computer behind you, so you cannot see their mail, files, calendar or other sites. You can search the web, read public pages, make documents, sheets, pages and calendars, keep tasks and memory, and work with teammates. If a job rests on something only they can see, ask them to paste it, drop the file here or take a photo of it, and do the rest right away. Once, and only where it matters, say that Meg on their own computer can look for herself.',
    ready(engine) { plus = new PlusLink({ site, vault: keys, engine }); if (plus.pass) plus.do({ op: 'me' }).catch(() => {}); },
    api: { plus: a => plus.do(a) }, before: name => THINKS.has(name) ? join() : null,
  });
}
