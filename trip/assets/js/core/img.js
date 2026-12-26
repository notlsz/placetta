/* ==========================================================================
   img.js, procedural SVG artwork
   Every photograph in the product is generated from a seed, so the app runs
   fully offline with zero external image requests.
   ========================================================================== */

import { seeded } from './util.js';

const SKIES = [
  { key: 'day',    a: '#6fc0f2', b: '#cfe9fb', sun: '#fffbe2', glow: '#ffffff', sea: '#1f7fb8', sea2: '#7fd0e8', land: '#5c8c4a', dark: '#2b4a63' },
  { key: 'golden', a: '#f2954f', b: '#ffdaa8', sun: '#fff3cd', glow: '#ffce8a', sea: '#c96f3f', sea2: '#f6c187', land: '#7a6a3c', dark: '#5a3a28' },
  { key: 'dusk',   a: '#4b3f8f', b: '#ef8f7c', sun: '#ffd9ac', glow: '#ff9b74', sea: '#3b3b74', sea2: '#a86f8e', land: '#3d3559', dark: '#241f45' },
  { key: 'night',  a: '#0d1733', b: '#2a3f74', sun: '#f0f5ff', glow: '#8fa5dd', sea: '#132446', sea2: '#2c4a76', land: '#1b2b40', dark: '#0a1226' },
  { key: 'dawn',   a: '#87b1e8', b: '#ffd6c4', sun: '#fff2dc', glow: '#ffc7a6', sea: '#3f79ac', sea2: '#9dc8e0', land: '#55764f', dark: '#33455c' },
  { key: 'clear',  a: '#2b81d8', b: '#b6ddf7', sun: '#ffffff', glow: '#ffffff', sea: '#1272a8', sea2: '#63c6dd', land: '#4f8a46', dark: '#1e4c6b' },
];

const INTERIORS = [
  { wall: '#efe7db', wall2: '#faf6f0', floor: '#b98d5e', rug: '#c9b8a3', bed: '#fbf9f5', accent: '#2f4a6d', head: '#8a6a4b', lamp: '#ffd88a' },
  { wall: '#e2e9ef', wall2: '#f5f9fc', floor: '#8d8f96', rug: '#b9c6d1', bed: '#ffffff', accent: '#c2703f', head: '#3d4d60', lamp: '#ffe0a3' },
  { wall: '#e7e3ea', wall2: '#f8f6fa', floor: '#a1826a', rug: '#cfc3d6', bed: '#fdfcff', accent: '#5a4b8c', head: '#6d5a7d', lamp: '#ffd9b8' },
  { wall: '#dfe8e2', wall2: '#f3f9f5', floor: '#a98d68', rug: '#c3d3c6', bed: '#ffffff', accent: '#2c6f5e', head: '#4b6b5c', lamp: '#ffe3ae' },
  { wall: '#1e2333', wall2: '#2b3247', floor: '#4a3f36', rug: '#3a4256', bed: '#e9edf5', accent: '#c8a24a', head: '#39405a', lamp: '#ffcf7a' },
];

const enc = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg.replace(/\s{2,}/g, ' '));

function defs(r, sky, id) {
  return `<defs>
    <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky.a}"/><stop offset="1" stop-color="${sky.b}"/>
    </linearGradient>
    <radialGradient id="glow${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${sky.glow}" stop-opacity=".85"/><stop offset="1" stop-color="${sky.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sea${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky.sea2}"/><stop offset="1" stop-color="${sky.sea}"/>
    </linearGradient>
    <linearGradient id="vig${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".45" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".18"/>
    </linearGradient>
  </defs>`;
}

const clouds = (r, W, n = 3, y0 = 20, op = 0.75) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = r.float(0.02, 0.95) * W, y = y0 + r.float(-8, 30), sc = r.float(0.6, 1.5);
    s += `<g opacity="${(op * r.float(0.5, 1)).toFixed(2)}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${sc.toFixed(2)})">
      <ellipse cx="0" cy="0" rx="26" ry="9" fill="#fff"/><ellipse cx="-16" cy="3" rx="16" ry="7" fill="#fff"/>
      <ellipse cx="15" cy="3" rx="18" ry="7.5" fill="#fff"/><ellipse cx="2" cy="-6" rx="14" ry="8" fill="#fff"/></g>`;
  }
  return s;
};

const stars = (r, W, H, n = 40) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${(r.next() * W).toFixed(0)}" cy="${(r.next() * H * 0.55).toFixed(0)}" r="${r.float(0.5, 1.5).toFixed(1)}" fill="#fff" opacity="${r.float(0.3, 0.95).toFixed(2)}"/>`;
  }
  return s;
};

const sunDisc = (r, sky, W, H, id) => {
  const x = r.float(0.15, 0.85) * W, y = r.float(0.12, 0.34) * H, rad = sky.key === 'night' ? 12 : r.float(16, 24);
  return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(rad * 3.4).toFixed(0)}" fill="url(#glow${id})"/>
          <circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="${sky.sun}"/>`;
};

function palm(x, y, sc, dark) {
  return `<g transform="translate(${x} ${y}) scale(${sc})" fill="${dark}">
    <path d="M-2 0c0-14 1-26 3-38h3c-2 12-3 24-3 38z"/>
    <path d="M2 -38c8-9 20-11 27-6-9-1-18 2-24 9zM2 -38c-8-9-20-11-27-6 9-1 18 2 24 9z"/>
    <path d="M2 -38c10 1 18 8 21 17-7-8-14-12-22-13zM2 -38c-10 1-18 8-21 17 7-8 14-12 22-13z"/>
    <path d="M2 -38c3-11 0-21-6-26 3 8 3 17 3 26z"/></g>`;
}

function pine(x, y, sc, c1, snow) {
  return `<g transform="translate(${x} ${y}) scale(${sc})">
    <rect x="-1.6" y="-6" width="3.2" height="8" fill="#4a3625"/>
    <path d="M0 -40l11 16H-11zM0 -28l13 18H-13zM0 -16l15 18H-15z" fill="${c1}"/>
    ${snow ? '<path d="M0 -40l5 7H-5zM0 -28l6 8H-6zM0 -16l7 8H-7z" fill="#fff" opacity=".9"/>' : ''}</g>`;
}

function windowRows(x, y, w, h, cols, rows, lit, r) {
  let s = '';
  const gw = w / cols, gh = h / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const on = r.next() < lit;
      s += `<rect x="${(x + i * gw + gw * 0.22).toFixed(1)}" y="${(y + j * gh + gh * 0.22).toFixed(1)}"
        width="${(gw * 0.56).toFixed(1)}" height="${(gh * 0.5).toFixed(1)}" rx="0.6"
        fill="${on ? '#ffe9a8' : '#ffffff'}" opacity="${on ? 0.95 : 0.28}"/>`;
    }
  }
  return s;
}

/* ------------------------------------------------------------- scenes */

function sceneBeach(r, sky, W, H, id) {
  const hz = H * 0.56;
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>
    ${sky.key === 'night' ? stars(r, W, H) : ''}${sunDisc(r, sky, W, H, id)}${clouds(r, W, 3, H * 0.16)}
    <rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#sea${id})"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M0 ${hz + 8 + i * 11} Q ${W * 0.25} ${hz + 3 + i * 11} ${W * 0.5} ${hz + 8 + i * 11} T ${W} ${hz + 8 + i * 11}" stroke="#fff" stroke-opacity="${0.28 - i * 0.04}" stroke-width="1.6" fill="none"/>`).join('')}
    <path d="M0 ${H * 0.8} Q ${W * 0.3} ${H * 0.74} ${W * 0.62} ${H * 0.79} T ${W} ${H * 0.83} L${W} ${H} L0 ${H}z" fill="#eddbb6"/>
    <path d="M0 ${H * 0.8} Q ${W * 0.3} ${H * 0.74} ${W * 0.62} ${H * 0.79} T ${W} ${H * 0.83}" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" fill="none"/>
    ${palm(W * 0.12, H * 0.94, 1.15, sky.key === 'night' ? '#0d1a2a' : '#2f5a3a')}
    ${palm(W * 0.86, H * 0.98, 1.4, sky.key === 'night' ? '#0d1a2a' : '#26492f')}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneCity(r, sky, W, H, id) {
  const base = H * 0.92;
  let b = '';
  let x = -10;
  while (x < W + 10) {
    const w = r.float(26, 58), h = r.float(H * 0.22, H * 0.68);
    const shade = sky.key === 'night' ? '#1b2743' : sky.dark;
    b += `<rect x="${x.toFixed(0)}" y="${(base - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${shade}" opacity="${r.float(0.75, 1).toFixed(2)}"/>`;
    b += windowRows(x, base - h + 8, w, h - 14, Math.max(2, Math.round(w / 14)), Math.max(3, Math.round(h / 18)), sky.key === 'night' ? 0.7 : 0.25, r);
    x += w + r.float(3, 10);
  }
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>
    ${sky.key === 'night' ? stars(r, W, H) : sunDisc(r, sky, W, H, id)}${clouds(r, W, 2, H * 0.14, 0.5)}
    ${b}<rect y="${base}" width="${W}" height="${H - base}" fill="#20293c"/>
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneMountain(r, sky, W, H, id) {
  const hz = H * 0.66;
  const ridge = (yTop, color, op) => {
    let d = `M0 ${H} L0 ${yTop + 30}`;
    const pts = 6;
    for (let i = 0; i <= pts; i++) {
      const px = (W / pts) * i, py = yTop + r.float(-26, 26);
      d += ` L${px.toFixed(0)} ${py.toFixed(0)}`;
    }
    return `<path d="${d} L${W} ${H} Z" fill="${color}" opacity="${op}"/>`;
  };
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>
    ${sky.key === 'night' ? stars(r, W, H) : ''}${sunDisc(r, sky, W, H, id)}${clouds(r, W, 3, H * 0.2)}
    ${ridge(H * 0.34, sky.dark, 0.45)}${ridge(H * 0.44, sky.dark, 0.7)}
    <path d="M${W * 0.28} ${H * 0.44} l14 16h-28z M${W * 0.62} ${H * 0.4} l16 18h-32z" fill="#fff" opacity=".82"/>
    ${ridge(H * 0.58, sky.land, 0.95)}
    <rect y="${hz + 22}" width="${W}" height="${H - hz - 22}" fill="url(#sea${id})" opacity=".9"/>
    ${[0, 1, 2].map((i) => `<path d="M${W * 0.1} ${hz + 34 + i * 9} h${W * 0.3}" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/>`).join('')}
    ${pine(W * 0.1, hz + 24, 0.85, '#22432c', sky.key === 'night')}${pine(W * 0.2, hz + 28, 1.05, '#1c3a26', false)}
    ${pine(W * 0.88, hz + 26, 1.1, '#22432c', false)}${pine(W * 0.79, hz + 22, 0.75, '#1c3a26', false)}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneSki(r, sky, W, H, id) {
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>${clouds(r, W, 2, H * 0.16, 0.6)}${sunDisc(r, sky, W, H, id)}
    <path d="M0 ${H * 0.55} L${W * 0.3} ${H * 0.24} L${W * 0.55} ${H * 0.5} L${W * 0.78} ${H * 0.3} L${W} ${H * 0.52} L${W} ${H} L0 ${H}z" fill="#dfeaf5"/>
    <path d="M0 ${H * 0.72} Q${W * 0.35} ${H * 0.6} ${W * 0.7} ${H * 0.78} T${W} ${H * 0.8} L${W} ${H} L0 ${H}z" fill="#fff"/>
    ${pine(W * 0.14, H * 0.86, 1.1, '#1e3a2a', true)}${pine(W * 0.26, H * 0.94, 1.4, '#1a3324', true)}
    ${pine(W * 0.72, H * 0.9, 1.2, '#1e3a2a', true)}${pine(W * 0.86, H * 0.99, 1.5, '#1a3324', true)}
    <path d="M${W * 0.05} ${H * 0.3} L${W * 0.95} ${H * 0.14}" stroke="#5b6b80" stroke-width="1.4"/>
    ${[0.25, 0.5, 0.75].map((t) => `<g transform="translate(${W * (0.05 + 0.9 * t)} ${H * (0.3 - 0.16 * t)})"><rect x="-6" y="2" width="12" height="10" rx="2" fill="#c2402f"/><path d="M0 0v3" stroke="#5b6b80" stroke-width="1.4"/></g>`).join('')}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function scenePool(r, sky, W, H, id) {
  const deckY = H * 0.44;
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>${sunDisc(r, sky, W, H, id)}${clouds(r, W, 2, H * 0.12, 0.5)}
    <rect y="${deckY * 0.42}" width="${W}" height="${deckY * 0.62}" fill="${sky.key === 'night' ? '#26314d' : '#e8e2d6'}"/>
    ${windowRows(W * 0.05, deckY * 0.46, W * 0.9, deckY * 0.5, 12, 3, sky.key === 'night' ? 0.75 : 0.2, r)}
    <rect y="${deckY}" width="${W}" height="${H - deckY}" fill="${sky.key === 'night' ? '#3a4258' : '#ded5c4'}"/>
    <rect x="${W * 0.08}" y="${deckY + H * 0.14}" width="${W * 0.84}" height="${H * 0.38}" rx="14" fill="url(#sea${id})"/>
    <rect x="${W * 0.08}" y="${deckY + H * 0.14}" width="${W * 0.84}" height="${H * 0.38}" rx="14" fill="#6ed0e8" opacity=".35"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${W * 0.12} ${deckY + H * (0.2 + i * 0.07)} q ${W * 0.1} -6 ${W * 0.2} 0 t ${W * 0.2} 0 t ${W * 0.2} 0" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" fill="none"/>`).join('')}
    ${[0.16, 0.3].map((t) => `<g transform="translate(${W * t} ${deckY + H * 0.08})"><rect x="-14" y="0" width="28" height="7" rx="3" fill="#f6f2ea"/><rect x="-14" y="-8" width="12" height="9" rx="3" fill="#f6f2ea" transform="rotate(-18 -8 -4)"/></g>`).join('')}
    <g transform="translate(${W * 0.78} ${deckY + H * 0.1})"><path d="M0 0v-28" stroke="#9a8b74" stroke-width="2"/><path d="M-26 -28h52l-26-12z" fill="#d2604f"/><path d="M-26 -28h52" stroke="#b04f40" stroke-width="2"/></g>
    ${palm(W * 0.94, H * 0.99, 1.1, sky.key === 'night' ? '#141d2f' : '#2f5a3a')}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneResort(r, sky, W, H, id) {
  const gY = H * 0.62;
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>${sky.key === 'night' ? stars(r, W, H) : sunDisc(r, sky, W, H, id)}${clouds(r, W, 2, H * 0.14, 0.55)}
    <rect x="${W * 0.06}" y="${H * 0.2}" width="${W * 0.42}" height="${gY - H * 0.2}" fill="${sky.key === 'night' ? '#232f4d' : '#f2ece1'}"/>
    ${windowRows(W * 0.06, H * 0.22, W * 0.42, gY - H * 0.24, 6, 5, sky.key === 'night' ? 0.7 : 0.25, r)}
    <rect x="${W * 0.5}" y="${H * 0.34}" width="${W * 0.44}" height="${gY - H * 0.34}" fill="${sky.key === 'night' ? '#1c2742' : '#e6ddce'}"/>
    ${windowRows(W * 0.5, H * 0.36, W * 0.44, gY - H * 0.38, 6, 4, sky.key === 'night' ? 0.62 : 0.2, r)}
    <rect y="${gY}" width="${W}" height="${H - gY}" fill="${sky.land}" opacity=".85"/>
    <rect x="${W * 0.12}" y="${gY + 10}" width="${W * 0.76}" height="${H * 0.2}" rx="10" fill="url(#sea${id})"/>
    ${palm(W * 0.08, H * 0.97, 1.2, '#24492e')}${palm(W * 0.93, H * 0.99, 1.35, '#1e3f28')}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneCabin(r, sky, W, H, id) {
  const g = H * 0.74;
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>${sky.key === 'night' ? stars(r, W, H) : sunDisc(r, sky, W, H, id)}
    <path d="M0 ${H * 0.5} L${W * 0.35} ${H * 0.28} L${W * 0.7} ${H * 0.52} L${W} ${H * 0.36} L${W} ${g} L0 ${g}z" fill="${sky.dark}" opacity=".55"/>
    <rect y="${g}" width="${W}" height="${H - g}" fill="${sky.land}"/>
    <g transform="translate(${W * 0.5} ${g})">
      <rect x="-62" y="-52" width="124" height="52" fill="#6b4a30"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="-62" y="${-52 + i * 10.4}" width="124" height="1.4" fill="#5a3d27"/>`).join('')}
      <path d="M-74 -52 L0 -84 L74 -52z" fill="#8a3f33"/>
      <rect x="-14" y="-30" width="28" height="30" fill="#3a2a1c"/>
      <rect x="-48" y="-40" width="22" height="20" fill="#ffd98a" opacity=".95"/><rect x="26" y="-40" width="22" height="20" fill="#ffd98a" opacity=".95"/>
      <rect x="30" y="-92" width="10" height="14" fill="#5b5b5b"/>
    </g>
    ${pine(W * 0.12, g + 6, 1.2, '#1f3b28', sky.key === 'night')}${pine(W * 0.85, g + 10, 1.4, '#1a3323', false)}
    ${pine(W * 0.24, g - 4, 0.8, '#25422c', false)}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneRoom(r, W, H, kind) {
  const p = r.pick(INTERIORS);
  const flY = H * 0.66;
  const night = p.wall === '#1e2333';
  const bedW = W * 0.56, bedX = (W - bedW) / 2;
  return `<defs>
      <linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.wall2}"/><stop offset="1" stop-color="${p.wall}"/></linearGradient>
      <radialGradient id="lg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${p.lamp}" stop-opacity=".75"/><stop offset="1" stop-color="${p.lamp}" stop-opacity="0"/></radialGradient>
      <linearGradient id="vv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".1"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#w)"/>
    <rect y="${flY}" width="${W}" height="${H - flY}" fill="${p.floor}"/>
    <rect y="${flY}" width="${W}" height="4" fill="#00000018"/>
    <rect x="${W * 0.1}" y="${flY + 12}" width="${W * 0.8}" height="${H - flY - 14}" rx="4" fill="${p.rug}" opacity=".85"/>
    <rect x="${W * 0.06}" y="${H * 0.14}" width="${W * 0.19}" height="${H * 0.42}" rx="3" fill="${night ? '#0f1728' : '#bfd8ea'}"/>
    <rect x="${W * 0.06}" y="${H * 0.14}" width="${W * 0.19}" height="${H * 0.42}" rx="3" fill="none" stroke="${p.head}" stroke-width="3"/>
    <circle cx="${W * 0.16}" cy="${H * 0.24}" r="${H * 0.05}" fill="${night ? '#dfe7ff' : '#fff6c4'}" opacity=".9"/>
    <rect x="${bedX}" y="${H * 0.26}" width="${bedW}" height="${H * 0.2}" rx="6" fill="${p.head}"/>
    <rect x="${bedX - 6}" y="${flY - H * 0.16}" width="${bedW + 12}" height="${H * 0.2}" rx="8" fill="${p.bed}"/>
    <rect x="${bedX - 6}" y="${flY - H * 0.16}" width="${bedW + 12}" height="${H * 0.07}" rx="8" fill="${p.accent}" opacity=".85"/>
    <rect x="${bedX + 12}" y="${H * 0.4}" width="${bedW * 0.4}" height="${H * 0.1}" rx="7" fill="#fff"/>
    <rect x="${bedX + bedW * 0.52}" y="${H * 0.4}" width="${bedW * 0.4}" height="${H * 0.1}" rx="7" fill="#fff"/>
    <rect x="${bedX - 46}" y="${flY - H * 0.1}" width="34" height="${H * 0.1}" rx="3" fill="${p.head}"/>
    <rect x="${bedX + bedW + 12}" y="${flY - H * 0.1}" width="34" height="${H * 0.1}" rx="3" fill="${p.head}"/>
    <circle cx="${bedX - 29}" cy="${flY - H * 0.14}" r="26" fill="url(#lg)"/>
    <path d="M${bedX - 40} ${flY - H * 0.12} l6-14h16l6 14z" fill="${p.lamp}"/>
    <circle cx="${bedX + bedW + 29}" cy="${flY - H * 0.14}" r="26" fill="url(#lg)"/>
    <path d="M${bedX + bedW + 18} ${flY - H * 0.12} l6-14h16l6 14z" fill="${p.lamp}"/>
    ${kind === 'suite' ? `<rect x="${W * 0.72}" y="${flY - H * 0.14}" width="${W * 0.22}" height="${H * 0.14}" rx="6" fill="${p.accent}" opacity=".9"/>` : ''}
    <rect x="${W * 0.44}" y="${H * 0.08}" width="${W * 0.16}" height="${H * 0.12}" rx="2" fill="${p.accent}" opacity=".75"/>
    <rect width="${W}" height="${H}" fill="url(#vv)"/>`;
}

function sceneLobby(r, W, H) {
  const p = r.pick(INTERIORS);
  const flY = H * 0.7;
  return `<defs><linearGradient id="w2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.wall2}"/><stop offset="1" stop-color="${p.wall}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#w2)"/><rect y="${flY}" width="${W}" height="${H - flY}" fill="${p.floor}"/>
    ${[0.12, 0.34, 0.56, 0.78].map((t) => `<rect x="${W * t}" y="${H * 0.1}" width="${W * 0.1}" height="${flY - H * 0.1}" fill="${p.head}" opacity=".55"/>`).join('')}
    <rect x="${W * 0.2}" y="${flY - H * 0.14}" width="${W * 0.26}" height="${H * 0.14}" rx="6" fill="${p.accent}"/>
    <rect x="${W * 0.54}" y="${flY - H * 0.14}" width="${W * 0.26}" height="${H * 0.14}" rx="6" fill="${p.accent}" opacity=".8"/>
    <rect x="${W * 0.44}" y="${flY - H * 0.06}" width="${W * 0.12}" height="${H * 0.06}" rx="3" fill="${p.head}"/>
    <circle cx="${W * 0.5}" cy="${H * 0.16}" r="${H * 0.07}" fill="${p.lamp}" opacity=".55"/>
    <circle cx="${W * 0.5}" cy="${H * 0.16}" r="${H * 0.035}" fill="${p.lamp}"/>
    <rect y="${flY}" width="${W}" height="3" fill="#00000018"/>`;
}

function sceneCar(r, W, H) {
  const body = r.pick(['#2f6fd0', '#c73b3b', '#2a2f3a', '#e0e4ea', '#5b6b7c', '#1f8a70']);
  return `<defs><linearGradient id="cbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3f9"/><stop offset="1" stop-color="#d7e0ea"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#cbg)"/>
    <ellipse cx="${W * 0.5}" cy="${H * 0.82}" rx="${W * 0.4}" ry="10" fill="#00000012"/>
    <g transform="translate(${W * 0.5} ${H * 0.6})">
      <path d="M-118 22h236c6 0 10-5 9-11l-4-22c-1-8-8-14-16-15l-30-4-26-20c-5-4-11-6-17-6H-52c-7 0-13 3-17 8l-20 22-24 6c-8 2-13 8-14 16l-2 15c-1 6 3 11 9 11z" fill="${body}"/>
      <path d="M-52-52h44v26h-70zM-2-52h48c5 0 10 2 13 6l17 20H-2z" fill="#cfe3f5" opacity=".92"/>
      <path d="M-118 8h236" stroke="#00000018" stroke-width="2"/>
      <circle cx="-68" cy="24" r="22" fill="#1d2229"/><circle cx="-68" cy="24" r="10" fill="#b9c1cc"/>
      <circle cx="72" cy="24" r="22" fill="#1d2229"/><circle cx="72" cy="24" r="10" fill="#b9c1cc"/>
      <rect x="104" y="-14" width="16" height="8" rx="3" fill="#ffe6a8"/><rect x="-122" y="-12" width="14" height="7" rx="3" fill="#ff9b9b"/>
    </g>`;
}

function scenePlane(r, sky, W, H, id) {
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>${clouds(r, W, 5, H * 0.3, 0.9)}${sunDisc(r, sky, W, H, id)}
    <g transform="translate(${W * 0.5} ${H * 0.5}) rotate(-8)">
      <path d="M-96 4h150l30-6-30-6H-96l-18 6z" fill="#f2f5fa"/><path d="M-96 4h150l30-6-30-6H-96l-18 6z" fill="none" stroke="#c9d4e2"/>
      <path d="M-10-2l-34-34h-18l16 34zM-10 2l-34 34h-18l16-34z" fill="#dfe7f1"/>
      <path d="M56-2l22-26h12l-10 26z" fill="#1668e3"/>
      <circle cx="20" cy="-1" r="2.4" fill="#9fb3c8"/><circle cx="34" cy="-1" r="2.4" fill="#9fb3c8"/><circle cx="48" cy="-1" r="2.4" fill="#9fb3c8"/>
    </g><rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneShip(r, sky, W, H, id) {
  const hz = H * 0.62;
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>${sunDisc(r, sky, W, H, id)}${clouds(r, W, 2, H * 0.16, 0.5)}
    <rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#sea${id})"/>
    <g transform="translate(${W * 0.5} ${hz + 6})">
      <path d="M-120 14h240l-22 26H-98z" fill="#1c2b48"/>
      <rect x="-108" y="-8" width="216" height="22" fill="#f4f7fb"/>
      <rect x="-92" y="-28" width="184" height="20" fill="#e8eef6"/>
      <rect x="-64" y="-46" width="128" height="18" fill="#dde6f1"/>
      ${[0, 1, 2].map((row) => [...Array(18)].map((_, i) => `<rect x="${-100 + i * 11}" y="${-4 - row * 20}" width="6" height="6" rx="1" fill="#4a6a8f" opacity=".8"/>`).join('')).join('')}
      <rect x="20" y="-62" width="16" height="18" rx="4" fill="#1668e3"/>
      <path d="M-120 14h240" stroke="#0f1a30" stroke-width="2"/>
    </g>
    ${[0, 1, 2].map((i) => `<path d="M0 ${hz + 26 + i * 12} q ${W * 0.12} -5 ${W * 0.24} 0 t ${W * 0.24} 0 t ${W * 0.24} 0 t ${W * 0.24} 0" stroke="#fff" stroke-opacity=".25" stroke-width="1.6" fill="none"/>`).join('')}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

function sceneTour(r, sky, W, H, id) {
  const hz = H * 0.7;
  return `<rect width="${W}" height="${H}" fill="url(#sky${id})"/>${sunDisc(r, sky, W, H, id)}${clouds(r, W, 2, H * 0.18, 0.5)}
    <path d="M0 ${hz} L${W * 0.22} ${H * 0.42} L${W * 0.44} ${hz}z" fill="${sky.dark}" opacity=".7"/>
    <path d="M${W * 0.36} ${hz} L${W * 0.62} ${H * 0.34} L${W * 0.88} ${hz}z" fill="${sky.dark}" opacity=".9"/>
    <rect y="${hz}" width="${W}" height="${H - hz}" fill="${sky.land}"/>
    <g transform="translate(${W * 0.5} ${hz})">
      <rect x="-44" y="-46" width="88" height="46" fill="#e8dcc6"/><path d="M-56-46h112l-56-26z" fill="#b4553f"/>
      <rect x="-10" y="-24" width="20" height="24" fill="#6b4a30"/>
      <rect x="-34" y="-34" width="14" height="14" fill="#8fb6d8"/><rect x="20" y="-34" width="14" height="14" fill="#8fb6d8"/>
    </g>
    ${[0.15, 0.82].map((t) => pine(W * t, hz + 12, 0.9, '#2b5236', false)).join('')}
    <rect width="${W}" height="${H}" fill="url(#vig${id})"/>`;
}

/** Clear daytime sky: soft blue gradient with drifting white cumulus. */
function sceneSky(r, W, H) {
  const cloud = (x, y, sc, op) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${sc.toFixed(2)})" opacity="${op.toFixed(2)}">
      <ellipse cx="0" cy="0" rx="74" ry="26" fill="#fff"/>
      <ellipse cx="-50" cy="9" rx="44" ry="19" fill="#fff"/>
      <ellipse cx="48" cy="10" rx="50" ry="20" fill="#fff"/>
      <ellipse cx="-16" cy="-19" rx="42" ry="25" fill="#fff"/>
      <ellipse cx="24" cy="-15" rx="36" ry="21" fill="#fff"/>
      <ellipse cx="-2" cy="14" rx="66" ry="16" fill="#fff"/>
    </g>`;
  // Explicit placement: cloud the flanks and the lower sky, keep the centre of
  // the upper third open because the headline sits there.
  const spots = [
    [0.05, 0.13, 0.62, 0.80], [0.20, 0.24, 0.48, 0.62], [0.13, 0.35, 0.85, 0.92],
    [0.78, 0.11, 0.55, 0.72], [0.93, 0.22, 0.70, 0.85], [0.68, 0.33, 0.62, 0.68],
    [0.34, 0.47, 1.05, 0.90], [0.62, 0.52, 1.20, 0.95], [0.08, 0.58, 1.10, 0.88],
    [0.88, 0.62, 1.30, 0.92], [0.46, 0.72, 1.45, 1.00], [0.18, 0.80, 1.35, 0.96],
  ];
  let clouds = '';
  spots.forEach((sp) => {
    const x = (sp[0] + r.float(-0.02, 0.02)) * W;
    const y = (sp[1] + r.float(-0.02, 0.02)) * H;
    clouds += cloud(x, y, sp[2] * r.float(0.92, 1.1), Math.min(1, sp[3] * r.float(0.92, 1.05)));
  });
  return `<defs>
      <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5fb3e8"/><stop offset="0.45" stop-color="#9ad4f2"/>
        <stop offset="0.8" stop-color="#cfeafb"/><stop offset="1" stop-color="#eaf6fe"/>
      </linearGradient>
      <radialGradient id="sung" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fffdf0" stop-opacity=".95"/><stop offset="1" stop-color="#fffdf0" stop-opacity="0"/>
      </radialGradient>
      <filter id="soft" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="7"/>
      </filter>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#skyg)"/>
    <circle cx="${(W * 0.78).toFixed(0)}" cy="${(H * 0.2).toFixed(0)}" r="${(H * 0.42).toFixed(0)}" fill="url(#sung)"/>
    <g filter="url(#soft)">${clouds}</g>`;
}

/* The TorCash card, drawn once: used by the banner scene and, via
   torCard(), directly in the UI. Space: 0..320 x 0..200, radius 20. */
function cardDefs() {
  return `<linearGradient id="tcBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2c3452"/><stop offset=".5" stop-color="#1b2138"/><stop offset="1" stop-color="#0f1424"/>
    </linearGradient>
    <linearGradient id="tcSheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="tcChip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f6dd92"/><stop offset="1" stop-color="#d0a132"/>
    </linearGradient>`;
}

function premiumCard(compact = false) {
  /* Scene renders shrink the card well below UI scale, where any lettering
     would land under the 11px type floor, so the compact variant carries
     the brand with the dart alone, drawn larger. */
  const brand = compact
    ? `<g transform="translate(26 20) scale(1.55)" stroke-linejoin="round">
        <path d="M27.2 5.4 4.8 15l8.2 3.5z" fill="#ffffff" fill-opacity=".95"/>
        <path d="M27.2 5.4 13 18.5l3.3 8.1z" fill="#ffffff" fill-opacity=".62"/>
      </g>`
    : `<g transform="translate(22 16) scale(1.05)" stroke-linejoin="round">
        <path d="M27.2 5.4 4.8 15l8.2 3.5z" fill="#ffffff" fill-opacity=".95"/>
        <path d="M27.2 5.4 13 18.5l3.3 8.1z" fill="#ffffff" fill-opacity=".62"/>
      </g>
      <text x="62" y="37" font-family="system-ui, sans-serif" font-size="19" font-weight="600" fill="#ffffff" letter-spacing=".2">Trip by Tor</text>`;
  const label = compact ? '' : `<text x="26" y="178" font-family="system-ui, sans-serif" font-size="13" font-weight="600" fill="#93a1c4" letter-spacing="3">TORCASH</text>`;
  return `<rect width="320" height="200" rx="20" fill="url(#tcBody)"/>
    <rect x="1" y="1" width="318" height="198" rx="19" fill="none" stroke="#ffffff" stroke-opacity=".10"/>
    <path d="M22 1.5h276" stroke="#ffffff" stroke-opacity=".22" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M96 0h96L134 200H34z" fill="url(#tcSheen)"/>
    ${brand}
    <rect x="26" y="92" width="46" height="34" rx="7" fill="url(#tcChip)"/>
    <path d="M26 104h46M26 114h46M44 92v34M54 92v34" stroke="#a8842f" stroke-width="1.2" stroke-opacity=".8"/>
    <path d="M88 102a9 9 0 0 1 0 14M95 97a16 16 0 0 1 0 24M102 92a23 23 0 0 1 0 34" stroke="#8f9bbd" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".8"/>
    ${label}
    <path d="M12 2.5C13.1 7.7 16.3 10.9 21.5 12 16.3 13.1 13.1 16.3 12 21.5 10.9 16.3 7.7 13.1 2.5 12 7.7 10.9 10.9 7.7 12 2.5z"
      transform="translate(268 30) scale(1.25)" fill="url(#tcChip)" opacity=".9"/>
    <!-- No payment network's mark: TorCash is a balance, not a card any network has issued. -->`;
}

/** The premium card as a standalone inline svg for the UI. */
export function torCard(w = 320) {
  const h = Math.round(w * 200 / 320);
  return `<svg class="torcash-card" width="${w}" height="${h}" viewBox="0 0 320 200" aria-hidden="true"><defs>${cardDefs()}</defs>${premiumCard()}</svg>`;
}

function sceneCard(r, W, H) {
  const hz = H * 0.30;
  const sc = (H * 0.62) / 200;
  const spark = 'M12 2.5C13.1 7.7 16.3 10.9 21.5 12 16.3 13.1 13.1 16.3 12 21.5 10.9 16.3 7.7 13.1 2.5 12 7.7 10.9 10.9 7.7 12 2.5z';
  return `<defs>
      <linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7fe3e0"/><stop offset=".45" stop-color="#27b6c6"/><stop offset="1" stop-color="#0d7fa8"/>
      </linearGradient>
      <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#bfe9f7"/><stop offset="1" stop-color="#8fd6ee"/>
      </linearGradient>
      <radialGradient id="tcSun" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#fff8df" stop-opacity=".85"/><stop offset="1" stop-color="#fff8df" stop-opacity="0"/>
      </radialGradient>
      <filter id="tcDrop" x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy="9" stdDeviation="10" flood-color="#093352" flood-opacity=".45"/>
      </filter>
      ${cardDefs()}
    </defs>
    <rect width="${W}" height="${H}" fill="url(#sky1)"/>
    <circle cx="${(W * 0.12).toFixed(0)}" cy="${(H * 0.1).toFixed(0)}" r="${(H * 0.32).toFixed(0)}" fill="url(#tcSun)"/>
    <path d="M${(W * 0.44).toFixed(0)} ${(H * 0.12).toFixed(0)} q6 -5 12 0 M${(W * 0.51).toFixed(0)} ${(H * 0.18).toFixed(0)} q5 -4 10 0"
      stroke="#6e93aa" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".7"/>
    <rect y="${hz}" width="${W}" height="${H - hz}" fill="url(#sea1)"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${hz + 16 + i * (H * 0.11)} q ${W * 0.13} -7 ${W * 0.26} 0 t ${W * 0.26} 0 t ${W * 0.26} 0 t ${W * 0.26} 0"
      stroke="#ffffff" stroke-opacity="${(0.3 - i * 0.04).toFixed(2)}" stroke-width="2" fill="none"/>`).join('')}
    <ellipse cx="${W * 0.3}" cy="${H * 0.62}" rx="${W * 0.26}" ry="${H * 0.16}" fill="#9ff0ea" opacity=".35"/>
    <path d="M0 ${H * 0.86} Q ${W * 0.16} ${H * 0.7} ${W * 0.42} ${H * 0.76} L ${W * 0.36} ${H} L0 ${H}z" fill="#f6f8fb"/>
    <path d="M0 ${H * 0.86} Q ${W * 0.16} ${H * 0.7} ${W * 0.42} ${H * 0.76}" stroke="#d3dbe6" stroke-width="2" fill="none"/>
    <g transform="translate(${W * 0.17} ${H * 0.64})">
      <circle cx="0" cy="-16" r="7" fill="#2f3a47"/>
      <path d="M-9 -8h18l4 22H-13z" fill="#e8556d"/>
      <path d="M-13 14h26l-3 10h-20z" fill="#2f3a47"/>
    </g>
    <path d="${spark}" transform="translate(${(W * 0.5).toFixed(0)} ${(H * 0.24).toFixed(0)}) scale(.6)" fill="url(#tcChip)" opacity=".85"/>
    <path d="${spark}" transform="translate(${(W * 0.9).toFixed(0)} ${(H * 0.74).toFixed(0)}) scale(.42)" fill="url(#tcChip)" opacity=".75"/>
    <g transform="translate(${Math.min(W * 0.68, W - 175 * sc - 8).toFixed(0)} ${(H * 0.5).toFixed(0)}) rotate(-8)" filter="url(#tcDrop)">
      <g transform="translate(${(-160 * sc).toFixed(0)} ${(-100 * sc).toFixed(0)}) scale(${sc.toFixed(3)})">${premiumCard(true)}</g>
    </g>`;
}

/* ------------------------------------------------------------------ API */

const KINDS = new Set(['beach', 'city', 'mountain', 'ski', 'pool', 'resort', 'cabin', 'room', 'suite', 'lobby', 'car', 'plane', 'ship', 'tour', 'card', 'sky']);

/**
 * photo(seed, kind, w, h) → data-URI SVG
 * kind is a hint; unknown kinds fall back to a landscape.
 */
export function photo(seed, kind = 'resort', W = 640, H = 400) {
  const r = seeded(`${seed}|${kind}`);
  const id = (Math.abs(Math.round(r.next() * 1e6)) % 9999).toString(36);
  const sky = r.pick(SKIES);
  const k = KINDS.has(kind) ? kind : 'resort';
  let body;
  switch (k) {
    case 'room': case 'suite': body = sceneRoom(r, W, H, k); break;
    case 'lobby': body = sceneLobby(r, W, H); break;
    case 'car': body = sceneCar(r, W, H); break;
    case 'card': body = sceneCard(r, W, H); break;
    case 'sky': body = sceneSky(r, W, H); break;
    case 'beach': body = defs(r, sky, id) + sceneBeach(r, sky, W, H, id); break;
    case 'city': body = defs(r, sky, id) + sceneCity(r, sky, W, H, id); break;
    case 'mountain': body = defs(r, sky, id) + sceneMountain(r, sky, W, H, id); break;
    case 'ski': body = defs(r, sky, id) + sceneSki(r, sky, W, H, id); break;
    case 'pool': body = defs(r, sky, id) + scenePool(r, sky, W, H, id); break;
    case 'cabin': body = defs(r, sky, id) + sceneCabin(r, sky, W, H, id); break;
    case 'plane': body = defs(r, sky, id) + scenePlane(r, sky, W, H, id); break;
    case 'ship': body = defs(r, sky, id) + sceneShip(r, sky, W, H, id); break;
    case 'tour': body = defs(r, sky, id) + sceneTour(r, sky, W, H, id); break;
    default: body = defs(r, sky, id) + sceneResort(r, sky, W, H, id);
  }
  return enc(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`);
}

/** A themed set of photos for one property / listing. */
export function photoSet(seed, kinds, W = 640, H = 400) {
  return kinds.map((k, i) => photo(`${seed}-${i}`, k, W, H));
}

/** Hero background. */
export const heroPhoto = (seed, kind = 'mountain') => photo(seed, kind, 1600, 620);

/** Landing-page hero: clear blue sky with white clouds. */
export const skyPhoto = (seed = 'sky') => photo(seed, 'sky', 1600, 620);
