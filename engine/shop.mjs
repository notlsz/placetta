// Writes the shop, already filled in, so every page reads and paints without any script: the free start for restaurants and one page for each other trade, in six
// languages, and 40 city wage pages in four.
//   python3 engine/words.py && node engine/shop.mjs [--live]      --live points the pay button at the checkout; inside Placetta's own site it also counts visits
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { wall, clean, LANGS, START, code } from '../site/rules.js';
import { layout } from '../site/sheet.js';
import { html as heading } from '../site/head.js';
const ROOT = new URL('..', import.meta.url).pathname, D = JSON.parse(readFileSync(ROOT + 'site/data.json')), { W, B, O, C, F, QA, QW, QO, TRADES, TEAM, LANGS7, HAND, PLAIN, CODES, HTML, DIRS, TONGUE } = JSON.parse(readFileSync(ROOT + 'out/words.json'));
const LIVE = process.argv.includes('--live'), HOME = 'https://www.placetta.com/postnofines/', GO = LIVE ? 'https://esquxzcfsylffuijvzec.supabase.co/functions/v1/post-no-fines' : (process.env.PNF_GO ?? ''), LIB = LIVE ? 'https://post-no-fines.placetta.pages.dev/' : '';      // live pages call the checkout straight, so a tap costs placetta.com nothing
const FAR = /(["\s,])(?:\.\/|(?:\.\.\/)+)((?:art|fonts|icons|cell|thumb|lib)\/|(?:shop|start|wall|crew|ok)\.(?:js|css)")/g;      // live: pages answer under placetta.com, and everything they load comes straight from the branch, so one visit asks placetta.com once
const tidy = h => LIVE ? h.replace(/href="([^"]*?)index\.html(#[^"]*)?"/g, (m, p, x = '') => `href="${p || './'}${x}"`).replace(FAR, (m, q, f) => q + LIB + f) : h;            // the host serves folders by name
const esc = s => String(s).replace(/(\d) (?=[年月日])/g, '$1\u00a0').replace(/([年月]) (?=\d)/g, '$1\u00a0').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), fmt = (s, ...v) => v.reduce((t, x) => t.replace('{}', x), s);
const DAY = [d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), d => `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`, d => `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`, d => d.toLocaleDateString('es-US', { month: 'long', day: 'numeric', year: 'numeric' }), d => d.toLocaleDateString('vi', { month: 'long', day: 'numeric', year: 'numeric' }), d => d.toLocaleDateString('ko', { month: 'long', day: 'numeric', year: 'numeric' })];
const day = (iso, L) => DAY[L](new Date(iso + 'T12:00:00')), some = (four, L, n) => fmt(four[L][+(n !== 1)], n);
const FIRST = [{ crew: ['es'], menu: [] }, { crew: ['es', 'zh'], menu: ['zh'] }, { crew: ['es', 'hant'], menu: ['hant'] }, { crew: ['es'], menu: ['es'] }];
const SHORT = ['English', '简', '繁', 'Español', 'Tiếng Việt', '한국어'], tag = i => `<span>${SHORT[i]}</span><i>${['EN', '简', '繁', 'ES', 'VI', '한'][i]}</i>`;      // a phone shows the short one
const CHECK = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#fff"/><path d="m33 62 19 19 36-40" fill="none" stroke="#0b8049" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const JSW = ['buy', 'posters', 'signs', 'hands', 'opening', 'failed', 'soon', 'asks', 'law', 'file', 'link', 'ours', 'close', 'left', 'past', 'ghosts', 'viewer', 'sheetl', 'small', 'tap', 'zero', 'h1', 'h1late', 'versus', 'with', 'and'], JSB = ['of', 'allgot', 'due'], CREW = ['Maria', 'Wei', 'José', 'Linh', 'Ana', 'Chen', 'Luis', 'Mei', 'Carlos', 'Thu', 'Sofía', 'Jun', 'Rosa', 'Kim', 'Diego', 'Hana'];
const about = s => { let n = 0; for (const c of s) n += /[\u2e80-\uffef]/.test(c) ? 1 : .47; return n; };           // widths without a browser: close enough until the page measures its own
const sheetHTML = (s, a, L, base, eager) => `<div class="sheet" style="aspect-ratio:${s.w}/${s.h}">${heading({ ghost: a.name, place: placeOf(a, Math.max(0, ['multi', 'zh', 'hant', 'es'].indexOf(s.langs[0]))), lang: s.langs[0] === 'multi' ? 'en' : s.langs[0] }, (t, w, big) => about(t) * (big ? .98 : 1.06))}${s.put.map(p => p.link ? spot(p, a, L, s) : `<img src="${LIB || base}cell/${p.key}-${p.i + 1}.webp" alt=""${eager ? '' : ' loading="lazy"'} data-k="${p.key}-${p.i + 1}" style="${at(p, s)}">`).join('')}</div>`;
const pc = v => +(v * 100).toFixed(3) + '%', at = (p, s) => `left:${pc(p.x / s.w)};top:${pc(p.y / s.h)};width:${pc(p.w / s.w)};height:${pc(p.h / s.h)}`;
const placeOf = (a, L) => { const c = D.places.find(p => p.id === a.city); return c ? c.n[L].replace(', outside any city', '') : ['California', '加州', '加州', 'California'][L]; };
const spot = (p, a, L, s) => { const c = D.places.find(q => q.id === a.city); return `<i class="spot" data-k="link/${a.city}" style="${at(p, s)}"><b>$${c.rate}</b>${esc(c.n[L])}</i>`; };
const links = (s, L) => Object.entries(s.files).map(([l, f]) => `<a href="${esc(f.u)}" target="_blank" rel="noopener">${l === 'multi' ? esc(W.file[L]) : LANGS[l]}</a>`).join(', ');
const row = (s, L) => `<li><b>${esc(s.t[L])}</b><p>${esc((W.need[s.need] ?? W.need.staff)[L])}${L === 1 || L === 2 ? '。' : '. '}${s.own ? `<a href="${esc(s.page)}" target="_blank" rel="noopener">${esc(s.law)}</a>` : links(s, L)}</p></li>`;

// the owner's list as the shop shows it: k of n people have tapped
const clock = i => { const m = 9 * 60 + 14 + i; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} pm`; };
const mini = (L, n, k) => { k = Math.min(k, n); const done = k >= n, two = B.of[L][+(k !== 1)]; return `<div class="tally${done ? ' done' : ''}"><b>${esc(done ? B.allgot[L] : fmt(two, ...(two.split('{}').length > 2 ? [k, n] : [n])))}</b>${done ? '' : `<span>${esc(B.due[L])}</span>`}</div><ul>${Array.from({ length: Math.min(k, 6) }, (_, i) => k - 1 - i).map(i => `<li><b>${CREW[i % CREW.length]}</b><span>${clock(i)}</span></li>`).join('')}</ul>`; };
// The free start. t: slug, serves food, clay picture, sample name, the trade's name, the line that says how fast it is (engine/free.py)
const EM = JSON.parse(readFileSync(ROOT + 'engine/em.json')), PRICE = [29, 49], GHOST = [...W.ghosts.map(g => g[0]), 'Phở Sài Gòn', '서울집 Seoul House'], SEVEN = [0, 2, 3, 1, 4, 5];      // SEVEN: where each of our languages sits in LANGS7
const FIRST6 = [['es'], ['es', 'zh'], ['es', 'hant'], ['es'], ['es', 'vi'], ['es', 'ko']], REPLY = [['OK', 'Recibido', '收到'], ['收到', 'OK', 'Recibido'], ['收到', 'OK', 'Recibido'], ['Recibido', 'OK', '收到'], ['Dạ nhận rồi', 'OK', 'Recibido'], ['네, 받았어요', 'OK', 'Recibido']], WHO = [0, 1, 1, 0, 3, 7];
const six = L => CODES[L] === 'zh' || CODES[L] === 'hant';
function begin(L, t) {
  const [slug, food, clay, ghost0, names, line] = t, main = slug === 'restaurants', path = DIRS[L] + (main ? '' : slug + '/'), base = '../'.repeat(path.split('/').length - 1) || './', cn = six(L), ghost = ghost0 ?? GHOST[L], staff = 12, price = PRICE[food];
  const team = s => L === 0 && TEAM.includes(slug) ? s.replace(/\bcrew\b/g, 'team').replace(/\bCrew\b/g, 'Team') : s, say = k => esc(team(F[k][L])), pay = s => esc(team(s.replaceAll('${}', '$' + price))), art = (n, w, h, cls, lazy = true) => `<img class="${cls}" src="${base}art/${n}.webp" alt="" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}>`;
  const title = main ? F.title[L] : team(fmt(F.titlet[L], names[L])), mark = cn ? `<b>${['', '上墙', '上牆'][L]}</b>Post No Fines` : 'Post No Fines', go = `<button class="buy" type="submit" form="f">${say('go')}</button>`, qa = [...QA[L], ...(food ? QW[L] : [QO[L]])].map(([q, x]) => [q, x].map(v => team(v.replaceAll('${}', '$' + price))));
  const langs = CODES.map((c, i) => `<a href="${base}${DIRS[i]}${main ? '' : slug + '/'}index.html" hreflang="${HTML[i]}" lang="${HTML[i]}"${i === L ? ' aria-current="page"' : ''}>${tag(i)}</a>`).join(''), sheets = food ? layout(wall(clean({ ...START, crew: FIRST6[L], menu: [], name: ghost }), D)) : [];
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Post No Fines', url: HOME + path, description: F.desc[L], applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: [{ '@type': 'Offer', price: '0', priceCurrency: 'USD' }, { '@type': 'Offer', price: price + '.00', priceCurrency: 'USD' }] }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) }];
  const said = [CREW[WHO[L]], 'Maria', 'Wei', 'José', 'Linh'].filter((n, i, l) => l.indexOf(n) === i).slice(0, 4), tongues = { Maria: 'Español', 'José': 'Español', Wei: '简体中文', Linh: 'Tiếng Việt', Jun: '한국어' };
  const html = `<!doctype html>
<html lang="${HTML[L]}" data-base="${base}" data-l="${L}" data-trade="${slug}"${LIVE ? ' data-live="1"' : ''}${GO ? ` data-go="${GO}"` : ''}>
<head>
<meta charset="utf-8"><title>${esc(title)}</title>
<meta name="claude:search" content="${esc(F.desc[0])}">
<meta name="description" content="${say('desc')}"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffc62b">
<link rel="canonical" href="${HOME}${path}">${CODES.map((c, i) => `<link rel="alternate" hreflang="${HTML[i]}" href="${HOME}${DIRS[i]}${main ? '' : slug + '/'}">`).join('')}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${say('desc')}"><meta property="og:type" content="website"><meta property="og:url" content="${HOME}${path}"><meta property="og:image" content="${HOME}share/${slug}-${CODES[L]}.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icons/mark.svg" type="image/svg+xml">${['big-shoulders-display-latin-wght-normal', 'hanken-grotesk-latin-wght-normal'].map(f => `<link rel="preload" href="${base}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}${cn || L === 5 ? `<link rel="stylesheet" href="${base}fonts/${CODES[L]}.css">` : ''}<link rel="stylesheet" href="${base}shop.css">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<header class="top"><a class="mark" href="${base}${DIRS[L]}index.html">${mark}</a><nav class="tongues" aria-label="Language">${langs}</nav></header>
<main>
<section class="hero go">
<div class="say"><h1 style="--em:${(EM[`${slug}/${CODES[L]}`] ?? [10, 7])[0]};--em2:${(EM[`${slug}/${CODES[L]}`] ?? [10, 7])[1]}">${[...F.h1[L][1].split('|'), line[L]].map(x => `<span class="ln">${esc(x).replace('{}', `<i id="n">${staff}</i>`)}</span>`).join(' ')}</h1>
<p class="sub">${say('sub')}</p></div>
<form class="ask" id="f" autocomplete="off">
<label class="box"><input id="name" name="name" type="text" maxlength="80" required autocomplete="organization" placeholder="${esc(F.name[L][food])}" aria-label="${esc(F.name[L][food])}"></label>
<label class="box"><span>${esc(F.staff[L])}</span><input id="staff" name="staff" type="number" inputmode="numeric" min="0" max="5000" value="${staff}"></label>
${go}
<p class="safe" id="say" role="status">${esc(team(F.note[L][food]))}</p>
<a class="mine" id="mine" hidden></a>
</form>
<div class="stage"><div class="clay ${clay}">${clay === 'cooker' ? `<img src="${base}art/cooker.webp" srcset="${base}art/cooker-s.webp 640w, ${base}art/cooker.webp 1200w" sizes="(max-width:900px) 78vw, 620px" alt="" width="1200" height="1352" fetchpriority="high"><b class="lcd" id="lcd" aria-hidden="true">18:00</b>` : art(clay, 840, 840, '', false)}</div><div class="phone mini" aria-hidden="true"><div class="scr" id="demo">${mini(L, staff, 9)}</div></div></div>
</section>
<p class="plain" lang="en">${PLAIN}</p>
<section class="easy"><h2>${say('eh')}</h2><div class="three">
<div><div class="pic chat" aria-hidden="true"><b>${esc(team((food ? F.chatn : F.chato)[L]))}</b><p class="msg me">${esc(fmt(C.msg[SEVEN[L]], ghost))}<u>placetta.com/postnofines</u></p><div>${REPLY[L].map(r => `<p class="msg">${r}</p>`).join('')}</div></div><h3>${esc(F.e[L][0][0])}</h3><p>${esc(F.e[L][0][1])}</p></div>
<div><div class="pic read1" aria-hidden="true"><div class="phone"><div class="scr"><div class="hey1"><b>${esc(ghost)}</b></div><div class="page1"><b>${esc(HAND.rights[LANGS7[SEVEN[L]]] ?? D.signs.find(x => x.id === 'rights').t[L])}</b>${'<i></i>'.repeat(5)}</div><p class="tap1">${esc(fmt(C.gotn[SEVEN[L]], CREW[WHO[L]]).replace(/([\u4e00-\u9fff])([A-Z])/g, '$1 $2'))}</p></div></div></div><h3>${esc(F.e[L][1][0])}</h3><p>${esc(F.e[L][1][1])}</p><a class="trycrew" href="${base}crew/index.html#try&amp;l=${CODES[L]}">${say('tryc')}</a></div>
<div><div class="pic done1" aria-hidden="true"><div class="scr">${mini(L, staff, staff)}</div></div><h3>${esc(F.e[L][2][0])}</h3><p>${esc(F.e[L][2][1])}</p></div>
</div></section>
<section class="price"><h2>${pay(F.kh[L])}</h2><div><div><h3>${esc(F.a[L][0])}</h3><p>${esc(F.a[L][1])}</p></div><div><h3>${pay(F.b[L])}</h3><p>${esc(team(F.keep[L][food])).replace(/\[(.*?)\]/, '<span class="soon">$1</span>')}</p></div></div></section>
<section class="kit"><h2>${esc(F.dream[L][food])}</h2><p class="lead">${esc(F.dreamp[L][food])}</p>${food ? `<div class="roomy"><div class="room"><img class="wallpic" src="${base}art/room.webp" srcset="${base}art/room-s.webp 1000w, ${base}art/room.webp 1800w" sizes="(max-width:900px) 190vw, min(94vw, 1376px)" alt="" width="1800" height="811" loading="lazy"><div class="hang" id="hang" data-n="${Math.min(4, sheets.length)}" aria-hidden="true">${sheets.slice(0, 4).map((s, i) => `<span class="poster">${sheetHTML(s, { ...START, name: ghost }, 0, base)}<img class="pin" src="${base}art/${['egg', 'lime', 'dumpling', 'chili'][i]}.webp" alt="" loading="lazy" width="210" height="210"></span>`).join('')}</div></div><img class="wok" src="${base}art/wok-s.webp" srcset="${base}art/wok-s.webp 760w, ${base}art/wok.webp 1300w" sizes="(max-width:900px) 52vw, 480px" alt="" width="1300" height="1015" loading="lazy"></div>` : `<div class="desk1" aria-hidden="true"><div class="paper"><b>Who got the 2027 notices</b><p>${esc(ghost)}</p><ul>${said.map((n, i) => `<li><b>${n}</b><span>${day(D.day, 0)} at ${clock(i)}</span><span>${tongues[n]}</span></li>`).join('')}</ul></div>${art(clay, 840, 840, 'by1')}</div>`}</section>
${main ? `<section class="due"><div><h2>${esc(W.dh[L])}</h2><p class="lead">${esc(W.dp[L])}</p><p class="tick" id="left"></p></div><div class="nums" aria-hidden="true"><span class="was">$16.90${art('strike', 1100, 148, 'cut')}</span><span>$17.40</span></div></section>\n` : ''}<section class="faq"><h2>${esc(F.qh[L])}</h2><dl>${qa.map(([q, x]) => `<div><dt>${esc(q)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl></section>
<section class="trades"><h2>${esc(F.every[L])}</h2><div>${TRADES.filter(x => x[0] !== slug).map(x => `<a href="${base}${DIRS[L]}${x[0] === 'restaurants' ? '' : x[0] + '/'}index.html"><img src="${base}art/${x[2] === 'cooker' ? 'cooker-i' : x[2] + '-i'}.webp" alt="" width="280" height="280" loading="lazy">${esc(x[4][L])}</a>`).join('')}</div></section>
<section class="last"><h2>${say('lasth')}</h2>${go}</section>
${main && L < 4 ? `<section class="all"><details><summary><h2>${esc(W.lh[L])}</h2></summary><ul>${D.signs.map(s => row(s, L)).join('')}</ul></details></section>
<section class="cities"><h2>${esc(W.cities[L])}</h2><div>${[...D.places].sort((x, y) => x.n[0].localeCompare(y.n[0])).map(p => `<a href="${base}${DIRS[L]}${p.id}/index.html">${esc(cn ? `${p.n[L]} ${p.n[0].replace(', outside any city', ' unincorporated')}` : p.n[0])}<span>$${p.rate}</span></a>`).join('')}</div></section>
` : ''}</main>
<footer><div><p class="mark">${mark}</p><p>${esc(W.by[L])} ${esc(W.checked[L]).replace('{}', day(D.day, L))}${cn ? '。' : L === 5 ? '' : '.'}</p></div><nav><a href="${base}wall/index.html">${esc(W.lost[L])}</a><a href="https://www.placetta.com/terms">${esc(W.terms[L])}</a><a href="https://www.placetta.com/privacy">${esc(W.privacy[L])}</a><a href="mailto:support@placetta.com">support@placetta.com</a></nav></footer>
<div class="bar" id="bar">${go}</div>
<script type="application/json" id="w">${pick({ h1: F.h1[L], sublate: team(F.sublate[L]), of: B.of[L], allgot: B.allgot[L], due: B.due[L], names: CREW, crew: FIRST6[L], msg: Object.fromEntries(LANGS7.map((k, i) => [k, C.msg[i]])), mine: F.mine[L], yours: F.yours[L], soon: F.soon[L], zero: F.zero[L], left: W.left[L], past: W.past[L] })}</script>
<script type="module" src="${base}start.js"></script>${LIVE && LIB ? '<script src="/track.js" defer></script>' : ''}
</body></html>
`;
  mkdirSync(ROOT + 'site/' + path, { recursive: true }); writeFileSync(ROOT + 'site/' + path + 'index.html', tidy(html)); return path;
}
function page(L, city) {
  const path = DIRS[L] + (city ? city.id + '/' : ''), up = '../'.repeat(path.split('/').length - 1), base = up || './', ghost = W.ghosts[L][0], a = clean({ ...START, ...FIRST[L], city: city?.id ?? 'san-francisco', name: ghost }), items = wall(a, D), sheets = (x => { const t = CODES[L]; return [...x.filter(s => s.langs.includes(t)), ...x.filter(s => !s.langs.includes(t))]; })(layout(items)), n = p => items.filter(p).length;
  const small = n(i => !['hand', 'crew'].includes(i.place)), cn = L === 1 || L === 2, money = n => (n * 500).toLocaleString('en-US'), sum = esc(fmt(W.with[L], [some(W.posters, L, sheets.length), some(W.signs, L, small)].join(W.and[L])) + (cn ? '。' : '.'));
  const name = city?.n[L], title = city ? fmt(W.ct[L], name) : W.title[L], desc = city ? fmt(W.cd[L], name, city.rate) : W.desc[L], future = city && city.since > D.day;
  const opt = (val, text, on) => `<option value="${val}"${on ? ' selected' : ''}>${esc(text)}</option>`, place = p => cn ? `${p.n[L]} ${p.n[0].replace(', outside any city', ' unincorporated')}` : p.n[0];
  const chips = Object.entries(LANGS).filter(([k]) => k !== 'en').map(([k, t]) => `<label><input type="checkbox" name="crew" value="${k}" form="f" aria-label="${t}"${a.crew.includes(k) ? ' checked' : ''}><span lang="${{ zh: 'zh-Hans', hant: 'zh-Hant' }[k] ?? k}">${{ zh: '简体', hant: '繁體' }[k] ?? t}</span></label>`).join('');
  const langs = CODES.slice(0, 4).map((c, i) => `<a href="${base}${DIRS[i]}${city ? city.id + '/' : ''}index.html" hreflang="${HTML[i]}" lang="${HTML[i]}"${i === L ? ' aria-current="page"' : ''}>${tag(i)}</a>`).join('');
  const home = base + DIRS[L] + 'index.html', mark = cn ? `<b>${['', '上墙', '上牆'][L]}</b>Post No Fines` : 'Post No Fines', buy = `<button class="buy" type="submit" form="f">${esc(some(W.buy, L, sheets.length))}</button>`;
  const free = city && `<p class="free">${esc(Object.keys(city.files).length ? W.cfree[L] : W.cweb[L])}${cn ? '：' : ': '}${Object.keys(city.files).length ? Object.entries(city.files).map(([l, f]) => `<a href="${esc(f.u)}" target="_blank" rel="noopener">${l === 'multi' ? 'PDF' : LANGS[l]}</a>`).join(cn ? '、' : ', ') : `<a href="${esc(city.page)}" target="_blank" rel="noopener">${esc(new URL(city.page).hostname.replace(/^www\./, ''))}</a>`}</p>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Product', name: 'Post No Fines 2027', description: W.desc[L], brand: { '@type': 'Brand', name: 'Post No Fines' }, image: `${HOME}share-${CODES[L]}.jpg`, offers: { '@type': 'Offer', price: '49.00', priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: HOME + DIRS[L] } }];
  if (!city) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: W.q[L].map(([q, t]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: t } })) });
  const list = city ? city.more : D.signs, art = (n, w, h, c, lazy = true) => `<img class="${c}" src="${base}art/${n}.webp" alt="" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ''}>`;
  const steps = `<section class="easy"><h2>${esc(W.eh[L])}</h2><div class="three">
<div><div class="pic chat" aria-hidden="true"><b>${esc(W.chatn[L])}</b><p class="msg me">${esc(fmt(C.msg[[0, 2, 3, 1][L]], ghost))}<u>placetta.com/postnofines</u></p><div><p class="msg">OK</p><p class="msg">Recibido</p><p class="msg">收到</p></div></div><h3>${esc(W.e[L][0][0])}</h3><p>${esc(W.e[L][0][1])}</p></div>
<div><div class="pic read1" aria-hidden="true"><div class="phone"><div class="scr"><div class="hey1"><b>${esc(ghost)}</b></div><div class="page1"><b>${esc(D.signs.find(x => x.id === 'rights').t[L])}</b>${'<i></i>'.repeat(5)}</div><p class="tap1">${esc(fmt(C.gotn[[0, 2, 3, 1][L]], CREW[L === 1 || L === 2 ? 1 : 0]).replace(/([\u4e00-\u9fff])([A-Z])/g, '$1 $2'))}</p></div></div></div><h3>${esc(W.e[L][1][0])}</h3><p>${esc(W.e[L][1][1])}</p><a class="trycrew" href="${base}crew/index.html#try&amp;l=${CODES[L]}">${esc(W.tryc[L])}</a></div>
<div><div class="pic done1" aria-hidden="true"><div class="scr">${mini(L, a.staff, a.staff)}</div></div><h3>${esc(W.e[L][2][0])}</h3><p>${esc(W.e[L][2][1])}</p></div>
</div></section>\n`;
  const kit = `<section class="kit"><h2>${esc(W.kh[L])}</h2><p class="lead">${esc(W.kp[L])}</p><div class="roomy"><div class="room"><img class="wallpic" src="${base}art/room.webp" srcset="${base}art/room-s.webp 1000w, ${base}art/room.webp 1800w" sizes="(max-width:900px) 190vw, min(94vw, 1376px)" alt="" width="1800" height="811" loading="lazy"><div class="hang" id="hang" data-n="${Math.min(4, sheets.length)}" aria-hidden="true">${sheets.slice(0, 4).map((s, i) => `<span class="poster">${sheetHTML(s, a, L, base)}<img class="pin" src="${base}art/${['egg', 'lime', 'dumpling', 'chili'][i]}.webp" alt="" loading="lazy" width="210" height="210"></span>`).join('')}</div></div><img class="wok" src="${base}art/wok-s.webp" srcset="${base}art/wok-s.webp 760w, ${base}art/wok.webp 1300w" sizes="(max-width:900px) 52vw, 480px" alt="" width="1300" height="1015" loading="lazy"></div></section>\n`;
  const last = `<section class="last"><h2>${esc(W.lasth[L])}</h2>${buy}</section>\n`;
  const html = `<!doctype html>
<html lang="${HTML[L]}" data-base="${base}" data-l="${L}"${GO ? ` data-go="${GO}"` : ''}${LIB ? ` data-lib="${LIB}"` : ''}${city ? ` data-city="${city.id}"` : ''}>
<head>
<meta charset="utf-8"><title>${esc(title)}</title>
<meta name="claude:search" content="${esc(W.desc[0])} The visitor's own poster is drawn live as they type.">
<meta name="description" content="${esc(desc)}"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffc62b">
<link rel="canonical" href="${HOME}${path}">${CODES.slice(0, 4).map((c, i) => `<link rel="alternate" hreflang="${HTML[i]}" href="${HOME}${DIRS[i]}${city ? city.id + '/' : ''}">`).join('')}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${HOME}${path}"><meta property="og:image" content="${HOME}share-${CODES[L]}.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icons/mark.svg" type="image/svg+xml">${['big-shoulders-display-latin-wght-normal', 'hanken-grotesk-latin-wght-normal'].map(f => `<link rel="preload" href="${base}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}${cn ? `<link rel="stylesheet" href="${base}fonts/${CODES[L]}.css">` : ''}<link rel="stylesheet" href="${base}shop.css">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<header class="top"><a class="mark" href="${home}">${mark}</a><nav class="tongues" aria-label="Language">${langs}</nav></header>
<main>
<section class="hero${city ? ' at' : ''}">
<div class="say"><h1>${city ? esc(fmt(W.ch[L], name, city.rate)) : W.h1[L][+(a.staff !== 1)].split('|').map(t => `<span class="ln">${esc(t).replace('{}', `<i id="n">${a.staff}</i>`)}</span>`).join(' ')}</h1>
<p class="sub">${esc(city ? fmt((future ? W.cs : W.cn)[L], day(city.since, L)) + (city.small ? (cn ? '' : ' ') + fmt(W.csmall[L], city.small) : '') : W.sub[L])}</p>${city ? free + `<h2>${esc(W.cmore[L])}</h2>` : ''}</div>
<div class="who"><input id="name" name="name" form="f" type="text" maxlength="80" autocomplete="organization" placeholder="${esc(W.name[L])}" aria-label="${esc(W.name[L])}"></div>
<div class="stage"><button type="button" class="stack" id="stack" aria-label="${esc(W.see[L])}">${sheets.slice(0, 3).map((s, i) => `<span class="poster p${i}">${sheetHTML(s, a, L, base, !i)}</span>`).join('')}</button>${art('egg', 210, 210, 'mag m0', false)}${art('chili', 210, 210, 'mag m1', false)}<div class="phone mini" aria-hidden="true"><div class="scr" id="demo">${mini(L, a.staff, 9)}</div></div></div>
<form class="ask" id="f" autocomplete="off">
<label class="box"><span>${esc(W.city[L])}</span><select id="city" name="city">${D.places.map(p => opt(p.id, place(p), p.id === a.city)).join('')}${opt('other', W.other[L], a.city === 'other')}</select></label>
<label class="box"><span>${esc(W.staff[L])}</span><input id="staff" name="staff" type="number" inputmode="numeric" min="0" max="5000" value="${a.staff}"></label>
<fieldset><legend>${esc(W.crew[L])}</legend><div class="chips">${chips}</div></fieldset>
<p class="versus" id="versus">${esc(fmt(W.versus[L], money(a.staff)))}</p>
${buy}
<p class="sum" id="sum">${sum}</p>
<p class="safe" id="say" role="status">${esc(W.safe[L])}</p>
${city ? `<p class="free1"><a href="${home}">${esc(W.free1[L])}</a></p>
` : ''}</form>
</section>
<p class="plain" lang="en">${PLAIN}</p>
${city ? steps + kit : `${steps}<section class="due"><div><h2>${esc(W.dh[L])}</h2><p class="lead">${esc(W.dp[L])}</p><p class="tick" id="left"></p></div><div class="nums" aria-hidden="true"><span class="was">$16.90${art('strike', 1100, 148, 'cut')}</span><span>$17.40</span></div></section>
${kit}<section class="scan"><div><h2>${esc(W.sh[L])}</h2><p class="lead">${esc(W.sp[L])}</p><div class="tryit"><span class="qr" id="qr"></span><p>${esc(W.try[L])}</p></div><a class="peek" id="peek" href="${base}ok/index.html">${esc(W.peek[L])}</a></div><div class="phone" aria-hidden="true"><div class="scr"><div class="state">${CHECK}<b>${esc(O.good[L])}</b><p id="oname">${esc(ghost)}</p><small id="oline">${esc(fmt(O.all[L], items.length, O.today[L]))}</small></div><ul>${items.filter(i => i.place === 'crew').slice(0, 4).map(i => `<li>${esc(i.t[L])}</li>`).join('')}</ul></div></div></section>
<section class="today"><div>${art('rolls', 1200, 860, 'rolls')}</div><div><h2>${esc(W.th[L])}</h2><ol>${W.t[L].map(t => `<li>${esc(t)}</li>`).join('')}</ol>${buy}</div></section>
<section class="faq"><h2>${esc(W.qh[L])}</h2><dl>${W.q[L].map(([q, t]) => `<div><dt>${esc(q)}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl></section>
${last}`}${list.length ? `<section class="all"><details${city ? ' open' : ''}><summary><h2>${esc(city ? fmt(W.cl[L], name) : W.lh[L])}</h2></summary><ul>${list.map(s => row(s, L)).join('')}</ul></details></section>
` : ''}<section class="cities"><h2>${esc(W.cities[L])}</h2><div>${[...D.places].sort((x, y) => x.n[0].localeCompare(y.n[0])).map(p => `<a href="${base}${DIRS[L]}${p.id}/index.html">${esc(cn ? place(p) : p.n[0])}<span>$${p.rate}</span></a>`).join('')}</div></section>
${city ? last : ''}</main>
<footer><div><p class="mark">${mark}</p><p>${esc(W.by[L])} ${esc(W.checked[L]).replace('{}', `<span id="day">${day(D.day, L)}</span>`)}${cn ? '。' : '.'}</p></div><nav><a href="${base}wall/index.html">${esc(W.lost[L])}</a><a href="https://www.placetta.com/terms">${esc(W.terms[L])}</a><a href="https://www.placetta.com/privacy">${esc(W.privacy[L])}</a><a href="mailto:support@placetta.com">support@placetta.com</a></nav></footer>
<div class="bar" id="bar">${buy}</div>
<dialog id="view"></dialog><dialog id="look"></dialog>
<script type="application/json" id="w">${JSON.stringify({ ...Object.fromEntries(JSW.map(k => [k, W[k][L]])), ...Object.fromEntries(JSB.map(k => [k, B[k][L]])), names: CREW, need: Object.fromEntries(Object.entries(W.need).map(([k, x]) => [k, x[L]])), all: O.all[L].replace(/\{\}(?!.*\{\})/, O.today[L]) }).replace(/</g, '\\u003c')}</script>
<script type="module" src="${base}shop.js"></script>${LIVE && LIB ? '<script src="/track.js" defer></script>' : ''}
</body></html>
`;
  mkdirSync(ROOT + 'site/' + path, { recursive: true }); writeFileSync(ROOT + 'site/' + path + 'index.html', tidy(html)); return path;
}
const pick = o => JSON.stringify(o).replace(/</g, '\\u003c'), foot = `<footer><div><p class="mark">Post No Fines</p><p id="by">${esc(W.by[0])}</p></div><nav><a href="https://www.placetta.com/terms" data-w="terms">Terms</a><a href="https://www.placetta.com/privacy" data-w="privacy">Privacy</a><a href="mailto:support@placetta.com">support@placetta.com</a></nav></footer>`;
const bare = (dir, title, about, body, words, scripts) => { mkdirSync(ROOT + 'site/' + dir, { recursive: true }); writeFileSync(ROOT + `site/${dir}/index.html`, tidy(`<!doctype html>
<html lang="en" data-base="../"${LIVE ? ' data-live="1"' : ''}${GO ? ` data-go="${GO}"` : ''}${LIB ? ` data-lib="${LIB}"` : ''}>
<head><meta charset="utf-8"><title>${title} | Post No Fines</title><meta name="claude:search" content="${about}"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffc62b"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<link rel="icon" href="../icons/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="../shop.css"></head>
<body class="${dir}">
<header class="top"><a class="mark" href="../index.html">Post No Fines</a><nav class="tongues" aria-label="Language">${TONGUE.slice(0, dir === 'ok' ? 4 : 6).map((t, i) => `<button type="button" lang="${HTML[i]}" aria-label="${t}">${tag(i)}</button>`).join('')}</nav></header>
<main id="app">${body}</main>
${foot}
${Object.entries(words).map(([k, v]) => `<script type="application/json" id="${k}">${pick(v)}</script>`).join('')}
${scripts}
</body></html>
`)); };
// two pages without a language of their own, never listed in a search engine: what a poster's code opens, and what a buyer gets
bare('ok', esc(O.title[0]), 'What the code on a poster opens: whether that wall is still current, and every notice on it in every language.', `<section class="state"><h1>${esc(O.title[0])}</h1></section>`, { o: O, w: { by: W.by, terms: W.terms, privacy: W.privacy, file: W.file } }, '<script type="module" src="../ok.js"></script>');
bare('wall', esc(B.title[0]), 'The page a restaurant owner gets after paying: the posters with the last blanks filled in, the small signs, the notices to text the crew.', `<section class="hero desk"><div class="say"><h1>${esc(B.wait[0])}</h1></div></section>`, { b: B, c: { msg: C.msg }, f: { price: PRICE, team: TEAM, keep: F.keep, plain: PLAIN }, w: Object.fromEntries(['city', 'other', 'staff', 'crew', 'posters', 'signs', 'hands', 'by', 'terms', 'privacy', 'tap', 'close', 'asks', 'law', 'file', 'link', 'ours', 'need', 'viewer', 'sheetl', 'small', 'opening', 'failed'].map(k => [k, W[k]])) }, '<script src="../lib/pdf-lib.min.js" defer></script><script src="../lib/qrcode.js" defer></script><script type="module" src="../wall.js"></script>');
{ // the page a worker's phone opens: seven languages, nothing for sale on it
  const tags = ['en', 'es', 'zh-Hans', 'zh-Hant', 'vi', 'ko', 'tl'], short = ['English', 'Español', '简', '繁', 'Tiếng Việt', '한국어', 'Tagalog']; mkdirSync(ROOT + 'site/crew', { recursive: true });
  writeFileSync(ROOT + 'site/crew/index.html', tidy(`<!doctype html>
<html lang="en" data-base="../"${GO ? ` data-go="${GO}"` : ''}${LIB ? ` data-lib="${LIB}"` : ''}>
<head><meta charset="utf-8"><title>Your notices at work | Post No Fines</title><meta name="claude:search" content="What a restaurant worker's phone opens from the crew's link: this year's required notices in their language, and one tap that says they got them."><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#ffc62b"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<link rel="icon" href="../icons/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="../shop.css"></head>
<body class="crew">
<header class="top"><nav class="tongues" aria-label="Language">${short.map((t, i) => `<button type="button" lang="${tags[i]}">${t}</button>`).join('')}</nav></header>
<main id="app"></main>
<footer><p id="by">${esc(C.by[0])}</p></footer>
<script type="text/plain" id="plain">${PLAIN}</script><script type="application/json" id="c">${pick(C)}</script><script type="application/json" id="t">${pick(HAND)}</script>
<script type="module" src="../crew.js"></script>
</body></html>
`));
}
const all = [...CODES.flatMap((c, L) => TRADES.map(t => begin(L, t))), ...CODES.slice(0, 4).flatMap((c, L) => D.places.map(p => page(L, p)))];
writeFileSync(ROOT + 'site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map(p => `<url><loc>${HOME}${p}</loc><lastmod>${D.day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(all.length + 3, 'pages', LIVE ? 'live' : 'preview');
