import { Icon, act, app, comma, html, t, toast, useApp, useEffect, useState } from './lib.js';
import { Pick } from './pick.js';

/** Photos come through your own Meg when there is one, so no store learns who is looking. */
export function Photo({ m, k, n, src, big }) { const [bad, setBad] = useState(false); if (!src || bad) return html`<span class=${`photo none ${big ? 'big' : ''}`}><${Icon} n="bag" size=${big ? 64 : 34} /></span>`; return html`<img class=${`photo ${big ? 'big' : ''}`} src=${app.caps.page ? src : `./pic/${m}/${k}/${n}`} alt="" loading="lazy" referrerpolicy="no-referrer" onError=${() => setBad(true)} />`; }

const GO = { product: 'b.buy', place: 'b.reserve', stay: 'b.book', flight: 'b.book' };
/** Things to choose from. Pressing a button is the same as saying it, so the teammate takes it from there. */
export function Picks({ m, k }) {
  const [told, setTold] = useState({}), say = (x, text) => act('send', { threadId: m.threadId, text }), kind = GO[k.kind] ? k.kind : 'product';
  const host = u => { try { return new URL(u).host.replace(/^www\./, ''); } catch { return ''; } };
  const watch = async (x, n, how) => { await act('tellme', { handId: m.from, threadId: m.threadId, item: { product: x.product, title: x.title, url: x.url, price: x.price, minor: x.minor, currency: x.currency, image: x.image, store: x.store }, how }); setTold({ ...told, [n]: true, ask: null }); toast(t('b.watching', { title: x.title })); };
  return html`<section class="wares" aria-label=${k.title ?? t('b.pick')}>${k.items.map((x, n) => html`<article class="ware" key=${n}><${Photo} m=${m.id} k=${k.id} n=${n} src=${x.image} big />
    <div class="warein"><b>${x.title}</b>${x.price && html`<span class="tag">${x.price}</span>`}<span class="dim small">${[x.store, x.rating ? `${Number(x.rating).toFixed(1)} / 5${x.reviews ? ` (${x.reviews})` : ''}` : ''].filter(Boolean).join(comma())}</span>${x.note && html`<span class="small">${x.note}</span>`}${x.why && html`<p class="why">${x.why}</p>`}</div>
    <div class="warego">${told.ask === n ? html`<button class="alt" onClick=${() => watch(x, n, 'price')}>${t('b.cheaper')}</button><button class="alt" onClick=${() => watch(x, n, 'stock')}>${t('b.back')}</button>` : html`<button class="go" onClick=${() => say(x, t('b.say', { do: t(GO[kind]), title: x.title, id: x.id ? ` (${x.id})` : '', at: x.store || host(x.url) }))}>${t(GO[kind])}</button>${x.url && app.caps.watch && html`<button class="ic" disabled=${told[n]} title=${t('b.notify')} aria-label=${t('b.notify')} onClick=${() => setTold({ ...told, ask: n })}><${Icon} n="bell" size=${24} /></button>`}${x.url && html`<a class="ic" href=${x.url} target="_blank" rel="noopener noreferrer" title=${host(x.url)} aria-label=${host(x.url)}><${Icon} n="globe" size=${24} /></a>`}`}</div></article>`)}</section>`;
}
/** The order, exactly as it will be placed. */
export function Order({ a, pay, setPay }) {
  const o = a.order, way = a.pays?.find(p => p.id === pay);
  return html`<div class="order"><div class="orderstore"><b>${o.store}</b>${o.at && o.at !== o.store && html`<span class="dim small">${o.at}</span>`}</div>
    ${o.items.map((x, n) => html`<div class="orderitem" key=${n}><${Photo} m=${a.id} k="order" n=${n} src=${x.image} /><span class="grow"><b>${x.name}</b>${(x.options || x.qty > 1) && html`<small class="dim">${[x.options, x.qty > 1 ? `× ${x.qty}` : ''].filter(Boolean).join('  ')}</small>`}</span>${x.price && html`<span class="fixed">${x.price}</span>`}</div>`)}
    <dl class="kv">${o.rows?.map(r => html`<dt>${r.name}</dt><dd>${r.amount}</dd>`)}${o.to && html`<dt>${t('b.to')}</dt><dd>${o.to}</dd>`}${o.delivery && html`<dt>${t('b.delivery')}</dt><dd>${o.delivery}</dd>`}${a.pays?.length > 0 && html`<dt>${t('b.with')}</dt><dd>${a.pays.length === 1 ? wayName(way ?? a.pays[0]) : html`<${Pick} label=${t('b.with')} value=${pay} on=${setPay} options=${a.pays.map(p => [p.id, wayName(p)])} />`}</dd>`}<dt class="sum">${t('b.total')}</dt><dd class="sum">${o.total}</dd></dl>
    ${o.notes?.length > 0 && html`<div class="warn">${o.notes.map(x => html`<p>${x}</p>`)}</div>`}</div>`;
}
const wayName = p => p.id === 'link' ? t('b.once') : p.last ? `${p.name} ${p.last}` : p.name;
/** Link asks on your phone. This is the same question for people whose phone is in another room. */
export function WalletCard({ k }) { return k.over ? null : html`<section class="card"><div class="ask-top"><${Icon} n="phone" size=${36} /><span>${t('b.link', { total: k.total })}</span></div><div class="row"><a class="go" href=${k.url} target="_blank" rel="noopener noreferrer">${t('b.openlink')}</a></div></section>`; }

// ───────────── Settings, Logins: wallets, addresses, cards
export function Wallets() {
  useApp(); const w = app.caps.wallets, [busy, setBusy] = useState(null), [shop, setShop] = useState(null); useEffect(() => { if (w?.shop.on) setShop(null); }, [w?.shop.on]); if (!w) return null;
  const start = async kind => { setBusy(kind); try { const r = await act('wallet', { kind, op: 'start' }); if (kind === 'shop') { setShop(r); window.open(r.url, '_blank', 'noopener'); } else if (r?.url) window.open(r.url, '_blank', 'noopener'); } catch { /* already said */ } setBusy(null); };
  const row = (kind, name, about, on, more) => html`<div class="item" key=${kind}><${Icon} n=${kind === 'link' ? 'phone' : 'bag'} size=${40} /><div><b>${name}</b><small>${about}</small>${more}</div>${on ? html`<button class="txt" onClick=${() => act('wallet', { kind, op: 'drop' })}>${t('remove')}</button>` : html`<button class="alt" disabled=${busy || w.link.busy} onClick=${() => start(kind)}>${busy === kind || kind === 'link' && w.link.busy ? t('b.wait') : t('connect')}</button>`}</div>`;
  return html`<section class="group"><h2>${t('b.wallets')}</h2><div class="list">${row('link', 'Link', w.link.on ? t('b.linkon') : t('b.linkoff'), w.link.on, !w.link.on && w.link.phrase && html`<p class="small" style="margin:6px 0 0">${t('b.phrase')} <a href=${w.link.url} target="_blank" rel="noopener noreferrer"><b style="font:inherit;font-weight:700">${w.link.phrase}</b></a></p>`)}${row('shop', 'Shop Pay', w.shop.on ? w.shop.who || t('b.shopon') : t('b.shopoff'), w.shop.on, !w.shop.on && shop && html`<p class="small" style="margin:6px 0 0">${t('b.code')} <a href=${shop.url} target="_blank" rel="noopener noreferrer"><b style="font:inherit;font-weight:700">${shop.code}</b></a></p>`)}</div></section>`;
}
export const CONTACT = [['label', 'off', 'a.label'], ['first', 'given-name', 'a.first'], ['last', 'family-name', 'a.last'], ['email', 'email', 'a.email'], ['phone', 'tel', 'a.phone'], ['street', 'address-line1', 'a.street'], ['more', 'address-line2', 'a.more'], ['city', 'address-level2', 'a.city'], ['state', 'address-level1', 'a.state'], ['zip', 'postal-code', 'a.zip'], ['country', 'country', 'a.country']];
