import { clip, parseLoose } from './util.js';
/**
 * The coach. For matches against other people she does not play for you: she watches your recording and tells you what to
 * change. First the whole match in a few sheets of small pictures, to find the moments that decided it. Then each of those
 * moments from close up. Every piece of advice comes with the time and the picture it rests on.
 */
export const W = 512, H = 288; const LABEL = 'm:ss';
export const SEES = 'You are an excellent, kind and very concrete game coach.';
export const stamp = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** When to look, over a whole match: often enough for a short clip, evenly for a long one. */
export const looks = (secs, most = 54) => { const n = Math.min(most, Math.max(9, Math.ceil(secs / 3))), gap = secs / n; return Array.from({ length: n }, (_, i) => Math.round((i + .5) * gap * 10) / 10); };
/** Draws some moments of a video side by side on one sheet, three in a row, each with its time in the corner. Runs where the video is. */
export async function draw(v, times, across, W, H, stamp) {
  const rows = Math.ceil(times.length / across), c = new OffscreenCanvas(W * across, H * rows), x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); let i = 0;
  for (const t of times) {
    const to = Math.min(v.duration - .05, Math.max(0, t)); if (Math.abs(v.currentTime - to) > .001) { v.currentTime = to; await new Promise(r => { v.onseeked = r; setTimeout(r, 4000); }); }
    const s = Math.min(W / v.videoWidth, H / v.videoHeight), w = v.videoWidth * s, h = v.videoHeight * s, X = i % across * W, Y = Math.floor(i / across) * H; x.drawImage(v, X + (W - w) / 2, Y + (H - h) / 2, w, h);
    if (times.length > 1) { x.fillStyle = '#000'; x.fillRect(X, Y, 78, 30); x.fillStyle = '#fff'; x.font = '600 20px sans-serif'; x.fillText(stamp(t), X + 10, Y + 22); } i++;
  }
  const b = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality: times.length > 1 ? .72 : .82 })).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s);
}
/** Waits until a video knows how long it is. Recordings from a screen recorder often do not say. */
export const ready = v => new Promise((ok, no) => { v.onerror = () => no(new Error('This browser cannot open that kind of video. MP4 and WebM work.')); v.onloadeddata = async () => { if (!isFinite(v.duration)) { v.currentTime = 1e7; await new Promise(r => { v.onseeked = r; setTimeout(r, 8000); }); } ok(v.duration); }; });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** What you get to keep: the few moments, each with its picture, what happened and what to do instead. */
export const report = (r, lang) => `<!doctype html><html lang="${esc(lang)}"><style>:root{color-scheme:light dark}body{font:17px/1.55 system-ui,sans-serif;margin:0 auto;max-width:860px;padding:36px 24px 80px}h1{font-size:34px;line-height:1.1;margin:0 0 10px;letter-spacing:-.02em}h2{font-size:21px;margin:0 0 6px}section{margin:40px 0 0}img{width:100%;border-radius:18px;display:block;margin:0 0 16px}p{margin:0 0 10px}time{font-weight:700;margin-right:10px}.drill{background:light-dark(#f2f5f9,#23262d);border-radius:20px;padding:20px 22px}</style><h1>${esc(r.title)}</h1><p>${esc(r.sum)}</p>${r.moments.map(m => `<section><img alt="" src="data:image/jpeg;base64,${m.picture}"><h2><time>${stamp(m.at)}</time>${esc(m.what)}</h2><p>${esc(m.why)}</p><p><b>${esc(m.better)}</b></p></section>`).join('')}${r.drill ? `<section class="drill"><h2>${esc(r.drillTitle ?? 'Practice this')}</h2><p style="margin:0">${esc(r.drill)}</p></section>` : ''}</html>`;
/**
 * @param o.film a Film, already open. @param o.turn asks a model that can see: (text, pictures) => text
 */
export async function coach({ film, turn, game = '', ask = '', language = 'English', most = 4, say = () => {} }) {
  const times = looks(film.secs), sheets = []; for (let i = 0; i < times.length; i += 9) { say(i / times.length * .5); sheets.push(await film.sheet(times.slice(i, i + 9))); } const about = `${game ? `The game is ${game}. ` : ''}${ask ? `The player asks: "${clip(ask, 400)}". ` : ''}The recording lasts ${stamp(film.secs)}.`;
  const first = parseLoose(await turn(`You coach a player. These are pictures from their recorded match, in order, each with its time (${LABEL}) in the corner. ${about}\nWork out which side or character is theirs. Pick up to ${most} moments where a better decision by them would have changed the most: a lost fight, a wrong position, a missed chance, a waste of time. Only moments you can really see. If the pictures show no game, say so with an empty list.\nAnswer with JSON only: {"game":"","player":"who they are in the picture","moments":[{"at":"m:ss","about":"what seems to go wrong"}]}`, sheets)) ?? {}, secs = s => { const m = /^(?:(\d+):)?(\d+):(\d{2}(?:\.\d+)?)$/.exec(String(s ?? '').trim()); return m ? +(m[1] ?? 0) * 3600 + +m[2] * 60 + +m[3] : NaN; };
  const found = (Array.isArray(first.moments) ? first.moments : []).map(m => ({ at: secs(m.at), about: clip(String(m.about ?? ''), 300) })).filter(m => m.at >= 0 && m.at <= film.secs + 1).sort((a, b) => a.at - b.at).slice(0, most); if (!found.length) return null; const moments = [];
  for (const [i, m] of found.entries()) { say(.5 + i / found.length * .45); const near = Array.from({ length: 9 }, (_, j) => Math.max(0, Math.min(film.secs - .1, m.at - 4 + j))), o = parseLoose(await turn(`You coach a player of ${first.game || game || 'this game'}. They are ${first.player || 'the one the camera follows'}. Nine pictures around ${stamp(m.at)} of their match, one second apart, in order. A first look said: "${m.about}".\nSay what really happens here and what they should do instead next time, so concretely that they can try it tonight. If the pictures do not support the first look, correct it.\nWrite in ${language}. Answer with JSON only: {"what":"what happened, under ten words","why":"why it cost them, one or two sentences","better":"what to do instead, one or two sentences","at":"m:ss of the clearest picture"}`, [await film.sheet(near)])) ?? {}; if (!o.what || !o.better) continue; const at = secs(o.at), t = at >= m.at - 5 && at <= m.at + 5 ? at : m.at; moments.push({ at: t, what: clip(String(o.what), 120), why: clip(String(o.why ?? ''), 500), better: clip(String(o.better), 500), picture: await film.sheet([t], 1) }); }
  if (!moments.length) return null; say(.97); const end = parseLoose(await turn(`You coached a player of ${first.game || game}. These are your notes:\n${moments.map(m => `${stamp(m.at)} ${m.what}. ${m.why} ${m.better}`).join('\n')}\n${ask ? `They asked: "${clip(ask, 400)}". ` : ''}Write in ${language}. Answer with JSON only: {"title":"a short heading for the page","sum":"the one thing that would help them most, in two sentences","drillTitle":"heading for the exercise","drill":"one exercise for this week, against the computer or alone, in two or three sentences"}`, [])) ?? {};
  return { game: first.game || game, title: end.title || first.game || 'Your match', sum: end.sum ?? '', drill: end.drill ?? '', drillTitle: end.drillTitle, moments };
}
