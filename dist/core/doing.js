import { traditional } from './hant.js';
/**
 * What a job consists of, and how much of it Meg could take. The tasks are O*NET's, the verdict on each of them comes from the study "GPTs are
 * GPTs", the titles in thirteen languages are ESCO's, and what people simply say for a job was written for this project. See dev/work.py.
 */
const FILE = { 'en-GB': 'en', 'zh-TW': 'zh-CN', 'zh-HK': 'zh-CN' }, got = new Map(), load = l => { const f = FILE[l] ?? l, old = /^zh-(TW|HK)/.test(l), k = old ? 'hant' : f; if (!got.has(k)) got.set(k, import(`./work/${f}.js`).then(m => read(old ? traditional(m.default) : m.default), () => null)); return got.get(k); };
/** Letters as they are typed in a hurry: no capitals, no accents, no signs. The vowel signs of India and Thailand are letters and stay. */
export const plain = s => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0591-\u05c7]/g, '').normalize('NFC').toLowerCase().replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ı/g, 'i').replace(/[أإآ]/g, 'ا').replace(/\([^)]*\)|["'’`´.]/g, '').replace(/[*:_]in(nen)?\b/g, '').replace(/[^\p{L}\p{M}\p{N}&+#]+/gu, ' ').trim();
const SOLID = /[\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/, SMALL = new Set('a an the of and for in at de la le les du des der die das und im am di del della do da dos e y et i w z och og en van het ال في un une ein eine einer el los las na u à au aux il lo den det'.split(' ')), words = s => plain(s).split(' ').filter(w => w && !SMALL.has(w));
/** One list: every title with the number of its job, and how rare each word in it is. What people simply say comes first, in a part of its own. */
function read(text) { const by = new Map(), all = [], many = new Map(); for (const [i, part] of text.split(';;').entries()) for (const line of part.split(';')) { const at = line.indexOf(':'), no = +line.slice(0, at); for (const say of line.slice(at + 1).split('|')) { const key = plain(say); if (!key) continue; if (!by.has(key)) by.set(key, [no, say]); const w = words(say); all.push([no, say, w, key, !i]); for (const x of new Set(w)) many.set(x, (many.get(x) ?? 0) + 1); } } return { by, all, rare: w => many.has(w) ? 1 / Math.sqrt(1 + many.get(w)) : .5 }; }
/** One letter more, less or different. */
const near1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, off = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++off > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } return off + (a.length - i) + (b.length - j) <= 1; };
/** How much two words are the same one. In German the job is the end of the word: an Oberkellner is a Kellner. */
const like = (a, b) => a === b ? 1 : a.length > 5 && b.length > 5 && near1(a, b) ? .88 : a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)) && Math.min(a.length, b.length) / Math.max(a.length, b.length) > .72 ? .84 : b.length > 3 && a.endsWith(b) || a.length > 4 && b.endsWith(a) ? .7 : 0;
const HANT = { 計程車司機: '出租车司机', 的士司機: '出租车司机', 的士佬: '出租车司机', 護理師: '护士', 醫師: '医生', 程式設計師: '程序员', 軟體工程師: '软件工程师', 外送員: '外卖员', 空服員: '空姐', 業務: '销售', 業務員: '销售', 房仲: '房产中介', 地產經紀: '房产中介', 店員: '售货员', 水電工: '水管工', 農夫: '农民', 漁夫: '渔民', 保險經紀: '保险代理人', 保母: '保姆', 差人: '警察', KOL: '网红', YouTuber: '网红', 設計師: '平面设计师', 打工仔: '上班族', 廚師: '厨师', 會計師: '会计师', 冷氣技工: '工人' };
/** Where the word stands that says what somebody is: a night nurse is a nurse, and an avocat fiscaliste is an avocat. */
const FRONT = /^(fr|es|it|pt|ro|pl|ru|ar|he|vi|id|ms|fil)/;
function match(L, typed, lang) {
  const q = plain(typed); if (!L || !q) return null; const hit = L.by.get(q) ?? L.by.get(q.replace(/s$/, '')); if (hit) return [...hit, 1];
  if (SOLID.test(q)) { let b = null, z = 0; for (const [no, say, , key] of L.all) if (key.length > 1 && (q.includes(key) || q.length > 1 && key.includes(q))) { const s = Math.min(q.length, key.length) / Math.max(q.length, key.length) + (q.endsWith(key) ? .3 : 0); if (s > z) { z = s; b = [no, say, z]; } } return z > .34 ? b : null; }
  const w = words(typed), head = l => l[FRONT.test(lang) ? 0 : l.length - 1]; if (!w.length) return null; const full = w.reduce((s, x) => s + L.rare(x), 0); let best = null, top = 0;
  for (const [no, say, l, , said] of L.all) { let a = 0, b = 0, c = 0; for (const x of w) { let m = 0; for (const y of l) m = Math.max(m, like(x, y)); a += m * L.rare(x); } if (!a) continue; for (const y of l) { let m = 0; for (const x of w) m = Math.max(m, like(x, y)); b += m * L.rare(y); c += L.rare(y); } const p = a / full, r = b / c, same = like(head(w), head(l)); let f = (p * r ? 2 * p * r / (p + r) : 0) * (same ? 1 : .6) * (w.length === 1 && l.length > 1 ? .75 : 1); if (said && same > .8 && r > .8 && l.length === 1) f = Math.max(f, .7 * same); if (f > top + 1e-9) { top = f; best = [no, say, f]; } }
  return top > .56 ? best : null;
}
/** Which of the 923 jobs somebody means. Null if it is none that we would stand up for. @returns {{ no, like, sure }} */
export async function which(job, lang = 'en') {
  const said = String(job ?? '').trim().replace(/^(i am|i'm|i’m|ich bin|je suis|soy|sono|sou|jestem|sunt|ik ben|jag är|jeg er|я)\s+/i, '').slice(0, 80), zh = /^zh-(TW|HK)/.test(lang); if (!said) return null; const here = await load(lang), a = match(here, zh && HANT[said] ? traditional(HANT[said]) : said, lang); if (a?.[2] === 1) return { no: a[0], like: '', sure: 1 };
  const b = lang.startsWith('en') ? null : match(await load('en'), said, 'en'), c = b?.[2] === 1 || b && (!a || b[2] > a[2] + .1) ? b : a; return c && { no: c[0], like: c[2] === 1 ? '' : c[1], sure: c[2] };
}
/**
 * The sheet for a job. `who` says who does each thing: 2 Meg, 1 together, 0 you.
 * @param t the words of the app. In English the things are the very ones of that job, elsewhere what they come down to
 */
export async function doing(job, lang, t) {
  const w = await which(job, lang); if (!w) return null; const { default: J, DO } = await import('./work/jobs.js'), [share, n, acts, fine] = J[w.no], general = t('wk.acts').split('|'), en = /^en/.test(lang), l = (en ? fine : acts).slice(0, 7); return { no: w.no, like: w.like, share, n, list: l.map(x => ({ text: en ? DO[x / 3 | 0] : general[x / 3 | 0], who: x % 3 })) };
}
/** What the teacher writes under it. */
export const verdict = (share, t) => t('wk.s').split('|')[share >= 65 ? 0 : share >= 45 ? 1 : share >= 20 ? 2 : 3];
