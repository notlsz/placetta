import { keyOf } from './job.js';
/** The jobs that are ready there, so that a tap is enough: two real ones and one that nobody has. One small file for each version of the website. */
export const ready = cc => import(`./jobs/${cc}.js`).then(m => { m.default.forEach((j, i) => { j.id = `${cc}/${i}`; }); return m.default; }).catch(() => []);
/** The languages with a shelf of their own, for whoever has nobody to write a day. The mainland, Taiwan and Hong Kong have one each, because they do not groan about the same things. */
const SHELF = { en: () => import('./shelf/en.js'), de: () => import('./shelf/de.js'), fr: () => import('./shelf/fr.js'), es: () => import('./shelf/es.js'), pt: () => import('./shelf/pt.js'), it: () => import('./shelf/it.js'), ja: () => import('./shelf/ja.js'), ko: () => import('./shelf/ko.js'), 'zh-CN': () => import('./shelf/zh.js'), 'zh-TW': () => import('./shelf/tw.js'), 'zh-HK': () => import('./shelf/hk.js') };
/**
 * A day for a job somebody typed. Null if there is none. `more` are the ones ready in that country, they come first. With `near` a part
 * of it is enough: "night nurse in a small clinic" is a nurse. The longest name that fits wins, so a data engineer is no engineer.
 */
export async function find(job, lang, near = false, more = []) {
  const want = plain(job); if (!want) return null; const open = SHELF[lang] ?? SHELF[String(lang ?? '').split('-')[0]], l = [...more, ...(await open?.().catch(() => null))?.default ?? []]; let best = null, name = '';
  for (const d of l) for (const x of [d.job, ...d.also ?? []]) { const n = plain(x), solid = /[\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(n); if (n === want || `${n}s` === want) return as(d, x); if (near && n.length > Math.max(name.length, solid ? 1 : 2) && (solid ? want : ` ${want} `).includes(solid ? n : ` ${n} `)) { best = d; name = x; } }
  return best && as(best, name);
}
/** On the badge stands the name they typed, not the one it is filed under. Then a link has to carry the whole desk, because the prepared page says the other name. */
const as = (d, name) => name === d.job ? d : ({ ...d, id: undefined, job: name.replace(/^./, c => c.toUpperCase()).replace(/\b(?:ceo|cfo|cpa|hr|hrbp|it|rn|gp|pa|ea|md|ux|ui|er|icu|bi|vc|sdr|bdr|bd|pr|qa|dj|swe|emt|seo|pm|m&a|rh|drh|daf|mei|oss|se|rrhh)\b/gi, x => x.toUpperCase()).replace(/\bphd\b/gi, 'PhD') });
const plain = s => keyOf(s, '', '').slice(1).replace(/^\|/, '');
