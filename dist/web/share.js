import { all, app, act, html, lead, Hand, me, t, toast, useApp, useEffect, useState } from './lib.js';
import { circles, mayAsk, pageOf, pasteInto, ways } from '../core/share.js';
import { usePlace } from './place.js';
export { ways };
/**
 * Passing something on, the way people do it where you live: WhatsApp in most of Europe and Hong Kong, LINE in Japan, a pasted
 * line in KakaoTalk or WeChat. These are plain links that open the app with the words already written. Nothing is sent by us, and
 * nobody is counted.
 */
const TO = { whatsapp: ['WhatsApp', x => `https://wa.me/?text=${x}`], line: ['LINE', x => `https://line.me/R/share?text=${x}`], max: ['MAX', x => `https://max.ru/:share?text=${x}`], threads: ['Threads', x => `https://www.threads.net/intent/post?text=${x}`], x: ['X', x => `https://x.com/intent/post?text=${x}`], telegram: ['Telegram', x => `https://t.me/share/url?url=&text=${x}`], weibo: ['微博', x => `https://service.weibo.com/share/share.php?title=${x}`], mail: [null, x => `mailto:?body=${x}`], sms: [null, x => `sms:?&body=${x}`] };
const phone = () => matchMedia('(pointer: coarse)').matches && !!navigator.share;
export function Share({ text, url = '', region = me().region, main = true }) {
  const say = [text, url].filter(Boolean).join('\n'), into = pasteInto(region), first = into && ['KR', 'CN', 'VN'].includes(region), copy = to => { navigator.clipboard?.writeText(say); toast(to ? t('sh.pasted', { app: to }) : t('copied')); }, big = i => (i || !main ? 'alt' : 'go'), own = () => navigator.share({ text: say }).catch(() => {});
  const links = ways(region).map((k, i) => html`<a key=${k} class=${big(i + +!!first)} href=${TO[k][1](encodeURIComponent(say))} target="_blank" rel="noopener noreferrer">${TO[k][0] ?? t(`sh.${k}`)}</a>`), paste = into && html`<button type="button" class=${big(+!first)} onClick=${() => copy(into)}>${t('sh.paste', { app: into })}</button>`;
  return html`<div class="row wrap share">${phone() && first ? html`<button type="button" class=${big(0)} onClick=${own}>${t('send')}</button>` : null}${first ? paste : null}${links}${first ? null : paste}${!into && html`<button type="button" class="alt" onClick=${() => copy()}>${t('copy')}</button>`}${phone() && !first && html`<button type="button" class="alt" onClick=${own}>${t('more')}</button>`}</div>`;
}
/** Where the pages for people without a Meg are. Nothing if nobody has put them online yet. */
export const site = () => app.caps.site || '';
/** The page of the country somebody is in, or something below it. Nothing if there is no website. */
export const home = (path = '') => site() ? `${site()}/${pageOf(me().region ?? 'US', me().lang)}/${path}` : '';

/**
 * Telling somebody about Meg. First the question whom it is for, because nobody writes to their mother the way they write to a
 * team chat, then words for exactly that, ready to change. With `ask` it is the one line she may put under a finished job: late
 * and only once where people do not like to be asked, and never again after "never".
 */
export function PassOn({ ask = false }) {
  useApp(); const s = me(), { place } = usePlace(), [who, setWho] = useState(null), [text, setText] = useState(''), [on, setOn] = useState(!ask), [gone, setGone] = useState(false), pass = place?.pass, may = ask && !!pass && (site() || app.caps.page) && mayAsk({ region: s.region, done: all('messages', m => m.from !== 'you' && !m.live && !m.trouble && (m.text || m.cards?.length)).length, seen: s.passed });
  useEffect(() => { if (may && !on) { setOn(true); act('settings', { passed: { n: (s.passed?.n ?? 0) + 1, at: Date.now() } }).catch(() => {}); } }, [may]);
  if (!pass || gone || !on || !site() && !app.caps.page) return null; const pick = k => { setWho(k); setText(pass[k]); };
  return html`<section class=${ask ? 'card passon' : 'stack passon'}><div class="row"><${Hand} h=${lead()} as="thumb" still size=${52} /><div class="grow stack" style="gap:3px"><h3>${t('p.t')}</h3><p class="dim small">${t('p.d')}</p></div></div>
    <div class="chips">${circles(s.region).map(k => html`<button type="button" key=${k} class=${who === k ? 'on' : ''} aria-pressed=${who === k} onClick=${() => pick(k)}>${t(`p.${k}`)}</button>`)}</div>
    ${who && html`<div class="stack"><textarea rows="4" value=${text} aria-label=${t(`p.${who}`)} onInput=${e => setText(e.target.value)}></textarea><${Share} text=${text} url=${home()} /></div>`}
    ${ask && !who && html`<div class="row wrap"><button type="button" class="txt" onClick=${() => setGone(true)}>${t('notnow')}</button><button type="button" class="txt" onClick=${() => { setGone(true); act('settings', { passed: { n: 9, at: Date.now(), never: true } }).catch(() => {}); }}>${t('never')}</button></div>`}</section>`;
}
