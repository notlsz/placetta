/* ==========================================================================
   icons.js, inline SVG icon set (no external requests)
   ========================================================================== */

const P = {
  taxi: '<path d="M10.4 4.6h3.2v2.2h-3.2z"/><path d="M5.2 13.2 6.8 8.8A1.9 1.9 0 0 1 8.6 7.5h6.8a1.9 1.9 0 0 1 1.8 1.3l1.6 4.4"/><path d="M4.6 13.2h14.8a1 1 0 0 1 1 1v3.4h-2.3M3.6 17.6v-3.4a1 1 0 0 1 1-1M8.2 17.6h7.6"/><circle cx="6.2" cy="17.8" r="1.7"/><circle cx="17.8" cy="17.8" r="1.7"/>',
  search:      '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  calendar:    '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  user:        '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/>',
  users:       '<circle cx="9" cy="8" r="3.4"/><path d="M2.6 19.5c1.2-2.9 3.6-4.3 6.4-4.3s5.2 1.4 6.4 4.3"/><path d="M16.5 5.2a3.4 3.4 0 010 5.9M18 14.6c2 .7 3.3 2.1 4 4.2"/>',
  heart:       '<path d="M12 20.3l-1.6-1.4C5.4 14.5 2.5 11.9 2.5 8.6 2.5 6 4.6 4 7.2 4c1.7 0 3.3.8 4.3 2.1C12.5 4.8 14.1 4 15.8 4c2.6 0 4.7 2 4.7 4.6 0 3.3-2.9 5.9-7.9 10.3z"/>',
  star:        '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
  chevronL:    '<path d="M15 5l-7 7 7 7"/>',
  chevronR:    '<path d="M9 5l7 7-7 7"/>',
  chevronD:    '<path d="M6 9l6 6 6-6"/>',
  chevronU:    '<path d="M6 15l6-6 6 6"/>',
  x:           '<path d="M6 6l12 12M18 6L6 18"/>',
  xCircle:     '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
  pin:         '<path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  building:    '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
  bed:         '<path d="M3 18v-9M3 13h18v5M21 18v-4a3 3 0 00-3-3h-8v2"/><circle cx="7" cy="10" r="2"/>',
  plane:       '<path d="M21 15.5l-8.5-4V5.8a1.8 1.8 0 10-3.6 0v5.7L3 15.5v2l6.4-2 .5 3.3-2 1.5v1.2l3.6-1 3.6 1v-1.2l-2-1.5.5-3.3 6.4 2z"/>',
  planeUp:     '<path d="M4 14l16-8-4 12-3.2-3.8L8 17l-.4-4.2z"/>',
  car:         '<path d="M5 16h14M6.5 16v2a1 1 0 01-1 1H4.5a1 1 0 01-1-1v-2M20.5 16v2a1 1 0 01-1 1h-1a1 1 0 01-1-1v-2"/><path d="M3.5 16v-4.2L5.6 6.4A2 2 0 017.5 5h9a2 2 0 011.9 1.4l2.1 5.4V16z"/><path d="M3.5 11.8h17M7 13.8h1.5M15.5 13.8H17"/>',
  suitcase:    '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 12h18"/>',
  ticket:      '<path d="M4 8a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2a2 2 0 000-4z"/><path d="M14 6v2M14 11v2M14 16v2"/>',
  ship:        '<path d="M3 18.5c1.6 0 1.6 1.2 3.2 1.2s1.6-1.2 3.2-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.2 1.2"/><path d="M4.5 15.5L6 10h12l1.5 5.5M9 10V6h6v4M12 3v3"/>',
  leaf:        '<path d="M5.5 18.5C5.5 10.5 11 5.5 19.5 5.2c.3 8.5-4.7 14-13.3 14z"/><path d="M5.5 18.5c2.6-5.4 6.5-8.8 10.5-10.4"/>',
  train:       '<rect x="5" y="3.5" width="14" height="14.5" rx="3"/><path d="M5 11h14M9.5 3.5h5M8.5 21l1.5-3M15.5 21L14 18"/><circle cx="9" cy="14.7" r="1"/><circle cx="15" cy="14.7" r="1"/>',
  crown:       '<path d="M4 17.5L3 7.5l4.8 3.4L12 5l4.2 5.9L21 7.5l-1 10z"/><path d="M4.6 19.5h14.8"/>',
  wifi:        '<path d="M5 12.5a10 10 0 0114 0M8 15.5a6 6 0 018 0"/><circle cx="12" cy="19" r="1.2"/>',
  pool:        '<path d="M3 17c1.5 0 1.5 1.4 3 1.4S7.5 17 9 17s1.5 1.4 3 1.4S13.5 17 15 17s1.5 1.4 3 1.4S19.5 17 21 17"/><path d="M3 12.5c1.5 0 1.5 1.4 3 1.4s1.5-1.4 3-1.4 1.5 1.4 3 1.4 1.5-1.4 3-1.4 1.5 1.4 3 1.4 1.5-1.4 3-1.4"/><path d="M8 12V6a2 2 0 014 0M16 12V6"/>',
  parking:     '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 16V8h2.6a2.4 2.4 0 010 4.8H10"/>',
  coffee:      '<path d="M4 8h12v6a4 4 0 01-4 4H8a4 4 0 01-4-4z"/><path d="M16 10h1.6a2.4 2.4 0 010 4.8H16M6 3.5v2M10 3.5v2M14 3.5v2"/>',
  gym:         '<path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10"/>',
  ac:          '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5L4.2 16.5"/><path d="M9.5 4.5L12 6l2.5-1.5M9.5 19.5L12 18l2.5 1.5"/>',
  paw:         '<ellipse cx="7" cy="9" rx="2" ry="2.6"/><ellipse cx="12" cy="7.5" rx="2" ry="2.8"/><ellipse cx="17" cy="9" rx="2" ry="2.6"/><path d="M12 12c3 0 5 2.2 5 4.4S15 20 12 20s-5-1.4-5-3.6S9 12 12 12z"/>',
  spa:         '<path d="M12 21c0-5 3.5-8 8-8 0 5-3.5 8-8 8zM12 21c0-5-3.5-8-8-8 0 5 3.5 8 8 8z"/><path d="M12 21c-1.5-4 0-8 0-11 0 3 1.5 7 0 11z"/>',
  utensils:    '<path d="M6 3v7a2 2 0 004 0V3M8 10v11M17 3c-1.5 1-2.5 3-2.5 5.5S15.5 13 17 13.5V21"/>',
  kitchen:     '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 10h16M8 6.5v1.5M11 6.5v1.5"/><circle cx="9" cy="15" r="2"/>',
  tv:          '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
  check:       '<path d="M4.5 12.5l5 5 10-11"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.6 2.6L16 9.5"/>',
  info:        '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.6"/>',
  alert:       '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10v4M12 16.6v.5"/>',
  sliders:     '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  arrowR:      '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowL:      '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  swap:        '<path d="M7 4L4 7l3 3M4 7h11M17 20l3-3-3-3M20 17H9"/>',
  key:         '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v3.5M20 12v2.5"/>',
  shield:      '<path d="M12 3l7 3v5.5c0 4.3-3 8.2-7 9.5-4-1.3-7-5.2-7-9.5V6z"/><path d="M9.2 12.2l2 2 3.6-4"/>',
  phone:       '<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2.2 2C10.6 19 5 13.4 4.5 5.7a2 2 0 012-2.2z"/>',
  chat:        '<path d="M4 5.5A1.5 1.5 0 015.5 4h13A1.5 1.5 0 0120 5.5v9a1.5 1.5 0 01-1.5 1.5H9l-5 4z"/>',
  globe:       '<circle cx="12" cy="12" r="9"/><path d="M3.5 9.5h17M3.5 14.5h17M12 3a15 15 0 000 18M12 3a15 15 0 010 18"/>',
  share:       '<circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.3 10.9l7.4-3.8M8.3 13.1l7.4 3.8"/>',
  printer:     '<path d="M7 8V3h10v5"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 13h10v8H7z"/>',
  trash:       '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 13h9.4l.8-13M10 11v6M14 11v6"/>',
  camera:      '<path d="M3.5 8.5A1.5 1.5 0 015 7h2.2l1.3-2h7l1.3 2H19a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0119 19H5a1.5 1.5 0 01-1.5-1.5z"/><circle cx="12" cy="13" r="3.4"/>',
  card:        '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M6.5 14.5h3"/>',
  gift:        '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5v7a1.5 1.5 0 001.5 1.5h11a1.5 1.5 0 001.5-1.5v-7M12 8.5V21"/><path d="M12 8.5S10.5 3 8 3a2.2 2.2 0 000 5.5zM12 8.5S13.5 3 16 3a2.2 2.2 0 010 5.5z"/>',
  tag:         '<path d="M3.5 11.4V4.5a1 1 0 011-1h6.9a1 1 0 01.7.3l8.2 8.2a1 1 0 010 1.4l-6.9 6.9a1 1 0 01-1.4 0L3.8 12.1a1 1 0 01-.3-.7z"/><circle cx="8" cy="8" r="1.5"/>',
  clock:       '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.4 2"/>',
  sun:         '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
  mountain:    '<path d="M2.5 19l6-10 4 6.2 2.5-3.7 6.5 7.5z"/><circle cx="17" cy="6.5" r="2"/>',
  sparkle:     '<path fill="currentColor" stroke="none" d="M12 2.2C13.2 7.6 16.4 10.8 21.8 12 16.4 13.2 13.2 16.4 12 21.8 10.8 16.4 7.6 13.2 2.2 12 7.6 10.8 10.8 7.6 12 2.2z"/><path fill="currentColor" stroke="none" opacity=".7" d="M19.6 1.6c.4 2 1.5 3.1 3.5 3.5-2 .4-3.1 1.5-3.5 3.5-.4-2-1.5-3.1-3.5-3.5 2-.4 3.1-1.5 3.5-3.5z"/>',
  plus:        '<path d="M12 5v14M5 12h14"/>',
  minus:       '<path d="M5 12h14"/>',
  list:        '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  map:         '<path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
  lock:        '<rect x="4.5" y="10" width="15" height="10.5" rx="2.5"/><path d="M8 10V7.5a4 4 0 018 0V10"/>',
  mail:        '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.6 7l8.4 6 8.4-6"/>',
  eye:         '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="3"/>',
  download:    '<path d="M12 3.5v11M7.5 10.5l4.5 4.5 4.5-4.5M4.5 19.5h15"/>',
  external:    '<path d="M14 4.5h5.5V10M19 5l-8 8M18 14v4.5a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 014 18.5v-11A1.5 1.5 0 015.5 6H10"/>',
  refresh:     '<path d="M20 11.5A8 8 0 006 6.2L4 8M4 5v3.5h3.5M4 12.5A8 8 0 0018 17.8l2-1.8M20 19v-3.5h-3.5"/>',
  filter:      '<path d="M4 6h16l-6.2 7.3V19l-3.6 2v-7.7z"/>',
  smoke:       '<path d="M3 15h13v4H3zM19 15h2v4h-2z"/><path d="M15 11c1.5-1 1.5-3 0-4"/>',
  accessible:  '<circle cx="12" cy="4.5" r="1.8"/><path d="M8 8.5l4 1.2 4-1.2M12 9.7V14h3.4l2 5M12 14H9.2a3.4 3.4 0 100 5.6"/>',
  laundry:     '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><circle cx="12" cy="14" r="4"/><path d="M8 6.5h.01M11 6.5h.01"/>',
  elevator:    '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M8 9l-1.5 2h3zM16 15l1.5-2h-3z"/>',
  baby:        '<circle cx="12" cy="9" r="5"/><path d="M9.5 8.2h.01M14.5 8.2h.01M10.2 11.2c1.1.9 2.5.9 3.6 0"/><path d="M6.5 15.5C5 17 4.5 19 5 21M17.5 15.5c1.5 1.5 2 3.5 1.5 5.5"/>',
  bar:         '<path d="M4 4h16l-8 8v7M8 21h8M4 4l8 8"/>',
  briefcase:   '<rect x="3" y="7.5" width="18" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 012-2h2a2 2 0 012 2v1.5M3 13h18"/>',
  binoculars:  '<path d="M7 4.5h3v9H4.5l1-7A2 2 0 017 4.5zM17 4.5h-3v9h5.5l-1-7a2 2 0 00-1.5-2z"/><circle cx="7" cy="16.5" r="3.5"/><circle cx="17" cy="16.5" r="3.5"/><path d="M10 8h4"/>',
  fire:        '<path d="M12 21c3.6 0 6-2.4 6-5.6 0-4.2-4.5-5.8-3.4-11.4-2.6 1-4.6 3.4-4.6 6 0 1.2-1 1.6-1.6.8-.5-.7-.6-1.6-.6-2.3C6 9.9 6 12.4 6 15.4 6 18.6 8.4 21 12 21z"/>',
  thumbsUp:    '<path d="M7 10.5V20H4.5A1.5 1.5 0 013 18.5v-6.5A1.5 1.5 0 014.5 10.5zM7 10.5l4-7a2.2 2.2 0 013 2.6l-.9 3.4h4.6a2 2 0 011.9 2.6l-2 6.4a2 2 0 01-1.9 1.5H7z"/>',
  sortAsc:     '<path d="M4 7h9M4 12h6M4 17h3M16 5v14M16 19l3-3M16 19l-3-3"/>',
  grid:        '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  home:        '<path d="M3.5 10.5L12 3.5l8.5 7M5.5 9v10.5h13V9"/><path d="M10 20v-6h4v6"/>',
  compass:     '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
};

/** Line icon. */
export function icon(name, size = 20, cls = '') {
  const d = P[name] || P.info;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

/** Solid (filled) icon — used for the favourite heart and star ratings. */
export function iconFill(name, size = 20, cls = '') {
  const d = P[name] || P.info;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

/* ------------------------------------------- Duotone product tab icons */
const B1 = '#1668e3', B2 = '#9dc6f7', B3 = '#4f93ec', G = '#ffc94d';
/* Fills lit from above — the same top-light the primary button wears
   (gradients are defined once inside every tabIcon svg). */
const F1 = 'url(#tbt-duo-a)', F2 = 'url(#tbt-duo-b)', F3 = 'url(#tbt-duo-c)', FG = 'url(#tbt-duo-g)';

const TABS = {
  /* Hotels — a taller tower behind a lower block, windows punched out. */
  stays: `<rect x="4" y="10" width="12" height="19" rx="1.4" fill="${F2}"/>
    <g fill="${F1}" opacity=".5"><rect x="6.5" y="13" width="3" height="3" rx=".6"/><rect x="11" y="13" width="3" height="3" rx=".6"/>
      <rect x="6.5" y="18" width="3" height="3" rx=".6"/><rect x="11" y="18" width="3" height="3" rx=".6"/>
      <rect x="6.5" y="23" width="3" height="3" rx=".6"/><rect x="11" y="23" width="3" height="3" rx=".6"/></g>
    <rect x="15" y="4" width="13" height="25" rx="1.6" fill="${F1}"/>
    <g fill="#fff"><rect x="17.6" y="7.5" width="3.2" height="3.2" rx=".7"/><rect x="22.4" y="7.5" width="3.2" height="3.2" rx=".7"/>
      <rect x="17.6" y="13" width="3.2" height="3.2" rx=".7"/><rect x="22.4" y="13" width="3.2" height="3.2" rx=".7"/>
      <rect x="17.6" y="18.5" width="3.2" height="3.2" rx=".7"/><rect x="22.4" y="18.5" width="3.2" height="3.2" rx=".7"/></g>
    <rect x="19.5" y="24" width="4" height="5" rx=".6" fill="#fff"/>`,

  /* Homes — a made bed, headboard on the left. */
  homes: `<rect x="3" y="10" width="4.2" height="16" rx="1.6" fill="${F1}"/>
    <rect x="5" y="18" width="24" height="7.5" rx="2.2" fill="${F2}"/>
    <path d="M15 18h11.8a2.2 2.2 0 0 1 2.2 2.2v5.3H15z" fill="${F1}"/>
    <rect x="7.6" y="14.4" width="7.4" height="4.4" rx="1.8" fill="#fff" stroke="${B3}" stroke-width="1.1"/>
    <path d="M5.5 25.5v3M28.5 25.5v3" stroke="${B1}" stroke-width="2.2" stroke-linecap="round"/>`,

  /* Flights — climbing aircraft. */
  flights: `<path d="M28.4 14.6 19 11.9V5.6a2 2 0 1 0-4 0v6.3l-9.4 2.7v2.7l9.4-2.2.5 4.6-2.7 2v2.1l4.2-1.1 4.2 1.1v-2.1l-2.7-2 .5-4.6 9.4 2.2z" fill="${F1}"/>
    <path d="M19 11.9V5.6a2 2 0 0 0-2-2v18.9l.2-1.9z" fill="${F3}"/>`,

  /* Cars — three-quarter side view. */
  cars: `<path d="M4.2 20.5h23.6v3.9a1.4 1.4 0 0 1-1.4 1.4h-2.1a1.4 1.4 0 0 1-1.4-1.4v-1H9.1v1a1.4 1.4 0 0 1-1.4 1.4H5.6a1.4 1.4 0 0 1-1.4-1.4z" fill="${F1}"/>
    <path d="M4.6 21 7.1 12.6A2.7 2.7 0 0 1 9.7 10.7h12.6a2.7 2.7 0 0 1 2.6 1.9L27.4 21z" fill="${F2}"/>
    <path d="M10 13.3h5v4.4H8.7zM17 13.3h5.1l1.4 4.4H17z" fill="#fff"/>
    <circle cx="9.2" cy="20.2" r="1.5" fill="${F1}"/><circle cx="22.8" cy="20.2" r="1.5" fill="${F1}"/>`,

  /* Packages — flight stacked on a suitcase. */
  packages: `<path d="M26.6 11.4 19 9.2V4.8a1.6 1.6 0 1 0-3.2 0v4.4l-7.6 2.2v2.1l7.6-1.7.4 3.4-2.2 1.6v1.6l3.4-.9 3.4.9v-1.6L18.6 15l.4-3.4 7.6 1.7z" fill="${F3}"/>
    <rect x="6" y="19.4" width="20" height="9.6" rx="2.2" fill="${F1}"/>
    <rect x="6" y="19.4" width="20" height="3.2" rx="1.6" fill="${F2}"/>
    <path d="M12.8 19.4v-1.7a3.2 3.2 0 0 1 6.4 0v1.7" fill="none" stroke="${B1}" stroke-width="1.9"/>
    <rect x="14.4" y="23.6" width="3.2" height="4" rx="1" fill="#fff" opacity=".85"/>`,

  /* Things to do — a torn admission ticket. */
  things: `<path d="M4 12.6a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v2.6a2.3 2.3 0 0 0 0 4.6v2.6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.6a2.3 2.3 0 0 0 0-4.6z" fill="${F2}"/>
    <path d="M20 10.6h6a2 2 0 0 1 2 2v2.6a2.3 2.3 0 0 0 0 4.6v2.6a2 2 0 0 1-2 2h-6z" fill="${F1}"/>
    <path d="M17 11.4v2.4M17 16.2v2.4M17 21v2.4M17 25.4v.8" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M9.6 15.4 11 18.2l3.1.5-2.2 2.2.5 3.1-2.8-1.5-2.8 1.5.5-3.1L5 18.7l3.1-.5z" fill="#fff"/>`,

  /* Trains — high-speed nose, three windows, track below. */
  trains: `<path d="M5 22.5h17.2c2.9 0 5.3-1.6 6.4-4.2.5-1.2.6-2.4.3-3.6-.8-3.3-3.7-5.7-7.1-5.7H8a3 3 0 0 0-3 3z" fill="${F1}"/>
    <path d="M5 22.5V12a3 3 0 0 1 3-3h4v13.5z" fill="${F2}"/>
    <g fill="#fff"><rect x="7.2" y="11.6" width="3.4" height="4.2" rx="1"/><rect x="13.6" y="11.6" width="3.4" height="4.2" rx="1"/>
      <rect x="20" y="11.6" width="4.6" height="4.2" rx="1"/></g>
    <path d="M3.5 26.5h25M8 26.5l2-4M15.5 26.5l-1.6-4M23 26.5l-2.2-4" stroke="${B3}" stroke-width="1.9" stroke-linecap="round" fill="none"/>
    <circle cx="9.5" cy="22.5" r="1.4" fill="#fff" opacity=".9"/><circle cx="18.5" cy="22.5" r="1.4" fill="#fff" opacity=".9"/>`,

  /* Cruises — liner on the water. */
  cruises: `<path d="M3 25.4c1.8 0 1.8 1.7 3.7 1.7s1.8-1.7 3.6-1.7 1.9 1.7 3.7 1.7 1.8-1.7 3.7-1.7 1.8 1.7 3.6 1.7 1.9-1.7 3.7-1.7 1.8 1.7 3.4 1.7" fill="none" stroke="${B3}" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M5.4 22.6 7.6 15.6A2.1 2.1 0 0 1 9.6 14.1h12.8a2.1 2.1 0 0 1 2 1.5l2.2 7z" fill="${F1}"/>
    <path d="M10.8 14.1V8.6h10.4v5.5z" fill="${F2}"/>
    <g fill="#fff"><circle cx="13.4" cy="11.3" r="1.05"/><circle cx="16" cy="11.3" r="1.05"/><circle cx="18.6" cy="11.3" r="1.05"/>
      <circle cx="11" cy="18.4" r="1.05"/><circle cx="14.4" cy="18.4" r="1.05"/><circle cx="17.8" cy="18.4" r="1.05"/><circle cx="21.2" cy="18.4" r="1.05"/></g>
    <path d="M16 8.6V4.2" stroke="${B1}" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M16.7 4.2h4.6l-1.6 1.9 1.6 1.9h-4.6z" fill="${FG}"/>`,

  /* Airport taxis — the gold cab: lit roof sign, checker band. */
  taxis: `<rect x="12.6" y="5.4" width="6.8" height="3.8" rx="1.1" fill="${F1}"/>
    <path d="M5.6 20.6 7.6 13.7a2.6 2.6 0 0 1 2.5-1.9h11.8a2.6 2.6 0 0 1 2.5 1.9l2 6.9z" fill="${FG}"/>
    <path d="M10.4 13.8h4.6v4H9.2zM16.6 13.8h4.6l1.2 4h-5.8z" fill="#fff"/>
    <path d="M4.2 20.4h23.6v3.7a1.4 1.4 0 0 1-1.4 1.4h-2.1a1.4 1.4 0 0 1-1.4-1.4v-.8H9.1v.8a1.4 1.4 0 0 1-1.4 1.4H5.6a1.4 1.4 0 0 1-1.4-1.4z" fill="${FG}"/>
    <g fill="${F1}"><rect x="6.4" y="21.2" width="2.1" height="2.1"/><rect x="10.6" y="21.2" width="2.1" height="2.1"/><rect x="14.8" y="21.2" width="2.1" height="2.1"/><rect x="19" y="21.2" width="2.1" height="2.1"/><rect x="23.2" y="21.2" width="2.1" height="2.1"/></g>
    <circle cx="9.4" cy="25.3" r="1.6" fill="${F1}"/><circle cx="22.6" cy="25.3" r="1.6" fill="${F1}"/>`,

  /* Tor — the concave AI spark, duotone like the rest of the row. */
  sparkle: `<path d="M14.5 3C16 10 19 13 26 14.5 19 16 16 19 14.5 26 13 19 10 16 3 14.5 10 13 13 10 14.5 3z" fill="${F1}"/>
    <path d="M14.5 3C13 10 10 13 3 14.5 10 16 13 19 14.5 26z" fill="#fff" opacity=".18"/>
    <path d="M25 18.5c.6 2.8 2 4.2 4.8 4.8-2.8.6-4.2 2-4.8 4.8-.6-2.8-2-4.2-4.8-4.8 2.8-.6 4.2-2 4.8-4.8z" fill="${F2}"/>`,

  /* Rewards row — price tag, duotone. */
  tag: `<path d="M4.6 15.2 15.8 4H26a2.2 2.2 0 0 1 2.2 2.2v10.2L17 27.6a2.6 2.6 0 0 1-3.7 0l-8.7-8.7a2.6 2.6 0 0 1 0-3.7z" fill="${F1}"/>
    <path d="M28.2 6.2v10.2l-2.6 2.6V6.2z" fill="${F3}"/>
    <circle cx="22.2" cy="9.8" r="2.3" fill="#fff"/>`,

  /* Rewards row — member key, duotone. */
  key: `<circle cx="11" cy="11.5" r="6.5" fill="${F2}"/>
    <circle cx="11" cy="11.5" r="2.8" fill="#fff"/>
    <path d="M16 16.5 27 27.5M27 27.5v-4.6M23 23.5l3.2-3.2" stroke="${B1}" stroke-width="3" stroke-linecap="round"/>`,
};

/** Tor's identity spark: gradient-filled, faceted, with a companion star. */
export function sparkMark(size = 16) {
  return `<svg class="duo-icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
    <defs><linearGradient id="tbt-spark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#55a0f4"/><stop offset="1" stop-color="#1156c4"/></linearGradient></defs>
    <path d="M11.4 3.2C12.6 8.6 15.8 11.8 21.2 13 15.8 14.2 12.6 17.4 11.4 22.8 10.2 17.4 7 14.2 1.6 13 7 11.8 10.2 8.6 11.4 3.2z" fill="url(#tbt-spark)"/>
    <path d="M11.4 3.2C10.2 8.6 7 11.8 1.6 13 7 14.2 10.2 17.4 11.4 22.8z" fill="#fff" opacity=".16"/>
    <path d="M19.4 1.6c.5 2.4 1.7 3.6 4.1 4.1-2.4.5-3.6 1.7-4.1 4.1-.5-2.4-1.7-3.6-4.1-4.1 2.4-.5 3.6-1.7 4.1-4.1z" fill="url(#tbt-spark)" opacity=".85"/>
  </svg>`;
}

export function tabIcon(name) {
  return `<svg class="duo-icon" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient id="tbt-duo-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#327af0"/><stop offset=".55" stop-color="${B1}"/></linearGradient>
      <linearGradient id="tbt-duo-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bedbfa"/><stop offset=".65" stop-color="${B2}"/></linearGradient>
      <linearGradient id="tbt-duo-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ea8f4"/><stop offset=".6" stop-color="${B3}"/></linearGradient>
      <linearGradient id="tbt-duo-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdb80"/><stop offset=".7" stop-color="${G}"/></linearGradient>
    </defs>${TABS[name] || TABS.stays}</svg>`;
}

/** US-style flag chip for the currency switcher. */
/* Flag stripe helpers: three vertical, three horizontal, two horizontal,
   and the nordic cross (optionally with an inner cross colour). */
const V3 = (a, b, c) => `<rect width="6.67" height="14" fill="${a}"/><rect x="6.67" width="6.67" height="14" fill="${b}"/><rect x="13.33" width="6.67" height="14" fill="${c}"/>`;
const H3 = (a, b, c) => `<rect width="20" height="4.67" fill="${a}"/><rect y="4.67" width="20" height="4.67" fill="${b}"/><rect y="9.33" width="20" height="4.67" fill="${c}"/>`;
const H2 = (a, b) => `<rect width="20" height="7" fill="${a}"/><rect y="7" width="20" height="7" fill="${b}"/>`;
const NORDIC = (bg, cross, inner) => `<rect width="20" height="14" fill="${bg}"/><rect x="5.6" width="3" height="14" fill="${cross}"/><rect y="5.5" width="20" height="3" fill="${cross}"/>${inner ? `<rect x="6.4" width="1.4" height="14" fill="${inner}"/><rect y="6.3" width="20" height="1.4" fill="${inner}"/>` : ''}`;

export function flag(region = 'US') {
  const flags = {
    US: `<rect width="20" height="14" fill="#b22234"/><g fill="#fff"><rect y="2" width="20" height="2"/><rect y="6" width="20" height="2"/><rect y="10" width="20" height="2"/></g><rect width="9" height="8" fill="#3c3b6e"/>`,
    GB: `<rect width="20" height="14" fill="#012169"/><path d="M0 0l20 14M20 0L0 14" stroke="#fff" stroke-width="3"/><path d="M10 0v14M0 7h20" stroke="#fff" stroke-width="4"/><path d="M10 0v14M0 7h20" stroke="#c8102e" stroke-width="2"/>`,
    CA: `<rect width="20" height="14" fill="#fff"/><rect width="5" height="14" fill="#d80621"/><rect x="15" width="5" height="14" fill="#d80621"/><path d="M10 3l1.2 2.6 2.4-.9-1 2.4 1.6 1.3-2.3.4.2 2.2L10 9.8 7.9 11l.2-2.2-2.3-.4L7.4 7l-1-2.4 2.4.9z" fill="#d80621"/>`,
    AU: `<rect width="20" height="14" fill="#012169"/><rect width="10" height="7" fill="#00247d"/><path d="M0 0l10 7M10 0L0 7" stroke="#fff" stroke-width="1.6"/><path d="M5 0v7M0 3.5h10" stroke="#fff" stroke-width="2"/><path d="M5 0v7M0 3.5h10" stroke="#e4002b" stroke-width="1"/><circle cx="15" cy="9" r="1.6" fill="#fff"/>`,
    DE: `<rect width="20" height="4.67" fill="#000"/><rect y="4.67" width="20" height="4.67" fill="#dd0000"/><rect y="9.33" width="20" height="4.67" fill="#ffce00"/>`,
    FR: `<rect width="6.67" height="14" fill="#002395"/><rect x="6.67" width="6.67" height="14" fill="#fff"/><rect x="13.33" width="6.67" height="14" fill="#ed2939"/>`,
    JP: `<rect width="20" height="14" fill="#fff"/><circle cx="10" cy="7" r="4" fill="#bc002d"/>`,
    IN: `<rect width="20" height="4.67" fill="#ff9933"/><rect y="4.67" width="20" height="4.67" fill="#fff"/><rect y="9.33" width="20" height="4.67" fill="#138808"/><circle cx="10" cy="7" r="1.8" fill="none" stroke="#000080" stroke-width=".7"/>`,
    MX: `<rect width="6.67" height="14" fill="#006847"/><rect x="6.67" width="6.67" height="14" fill="#fff"/><rect x="13.33" width="6.67" height="14" fill="#ce1126"/>`,
    SG: `<rect width="20" height="7" fill="#ed2939"/><rect y="7" width="20" height="7" fill="#fff"/><circle cx="5" cy="3.5" r="2.4" fill="#fff"/>`,
    BR: `<rect width="20" height="14" fill="#009b3a"/><path d="M10 1.6L18.6 7 10 12.4 1.4 7z" fill="#fedf00"/><circle cx="10" cy="7" r="2.8" fill="#002776"/>`,

    /* helpers keep the long tail compact: three stripes, two stripes, nordic cross */
    NZ: `<rect width="20" height="14" fill="#012169"/><rect width="10" height="7" fill="#00247d"/><path d="M0 0l10 7M10 0L0 7" stroke="#fff" stroke-width="1.6"/><path d="M5 0v7M0 3.5h10" stroke="#fff" stroke-width="2"/><path d="M5 0v7M0 3.5h10" stroke="#e4002b" stroke-width="1"/><circle cx="15" cy="5" r="1" fill="#e4002b"/><circle cx="15" cy="10" r="1" fill="#e4002b"/>`,
    IE: V3('#169b62', '#fff', '#ff883e'),
    CN: `<rect width="20" height="14" fill="#de2910"/><path d="M4 2.2l.9 2 2.1.2-1.6 1.4.5 2.1L4 6.7 2.1 7.9l.5-2.1L1 4.4l2.1-.2z" fill="#ffde00"/><circle cx="8" cy="2.5" r=".55" fill="#ffde00"/><circle cx="9" cy="4.5" r=".55" fill="#ffde00"/><circle cx="9" cy="6.8" r=".55" fill="#ffde00"/><circle cx="8" cy="8.8" r=".55" fill="#ffde00"/>`,
    HK: `<rect width="20" height="14" fill="#de2910"/><g fill="#fff"><ellipse cx="10" cy="5.4" rx="1" ry="2.1"/><ellipse cx="10" cy="5.4" rx="1" ry="2.1" transform="rotate(72 10 7)"/><ellipse cx="10" cy="5.4" rx="1" ry="2.1" transform="rotate(144 10 7)"/><ellipse cx="10" cy="5.4" rx="1" ry="2.1" transform="rotate(216 10 7)"/><ellipse cx="10" cy="5.4" rx="1" ry="2.1" transform="rotate(288 10 7)"/></g>`,
    TW: `<rect width="20" height="14" fill="#fe0000"/><rect width="10" height="7" fill="#000095"/><circle cx="5" cy="3.5" r="1.9" fill="#fff"/><circle cx="5" cy="3.5" r="1.2" fill="#000095"/><circle cx="5" cy="3.5" r="1" fill="#fff"/>`,
    KR: `<rect width="20" height="14" fill="#fff"/><circle cx="10" cy="7" r="2.6" fill="#cd2e3a"/><path d="M7.4 7a2.6 2.6 0 0 0 5.2 0 1.3 1.3 0 0 1-2.6 0 1.3 1.3 0 0 0-2.6 0z" fill="#0047a0"/><g stroke="#000" stroke-width=".8"><path d="M3.2 3.2l2 1.4M3.7 2.5l2 1.4M4.2 1.8l2 1.4"/><path d="M14.8 11l2-1.4M15.3 11.7l2-1.4M15.8 12.4l2-1.4"/></g>`,
    MY: `<rect width="20" height="14" fill="#fff"/><g fill="#cc0001"><rect width="20" height="2"/><rect y="4" width="20" height="2"/><rect y="8" width="20" height="2"/><rect y="12" width="20" height="2"/></g><rect width="10" height="8" fill="#010066"/><circle cx="4.4" cy="4" r="2.2" fill="#fc0"/><circle cx="5.3" cy="4" r="1.9" fill="#010066"/><circle cx="7.6" cy="4" r="1" fill="#fc0"/>`,
    TH: `<rect width="20" height="14" fill="#a51931"/><rect y="2.33" width="20" height="9.33" fill="#f4f5f8"/><rect y="4.67" width="20" height="4.67" fill="#2d2a4a"/>`,
    VN: `<rect width="20" height="14" fill="#da251d"/><path d="M10 3.4l1.1 2.4 2.6.3-2 1.7.6 2.6L10 9l-2.3 1.4.6-2.6-2-1.7 2.6-.3z" fill="#ff0"/>`,
    ID: H2('#e70011', '#fff'),
    PH: `<rect width="20" height="7" fill="#0038a8"/><rect y="7" width="20" height="7" fill="#ce1126"/><path d="M0 0l8 7-8 7z" fill="#fff"/><circle cx="2.8" cy="7" r="1.2" fill="#fcd116"/>`,
    SA: `<rect width="20" height="14" fill="#165d31"/><rect x="3.5" y="4.2" width="13" height="1.7" rx=".8" fill="#fff"/><rect x="4.5" y="8.4" width="11" height="1.1" rx=".55" fill="#fff"/>`,
    AE: `<rect width="20" height="14" fill="#00732f"/><rect y="4.67" width="20" height="4.67" fill="#fff"/><rect y="9.33" width="20" height="4.67" fill="#000"/><rect width="5.5" height="14" fill="#ff0000"/>`,
    QA: `<rect width="20" height="14" fill="#8a1538"/><path d="M0 0h6.2l2 1.55-2 1.56 2 1.55-2 1.56 2 1.55-2 1.56 2 1.55-2 1.56 2 1.56H0z" fill="#fff"/>`,
    KW: `<rect width="20" height="4.67" fill="#007a3d"/><rect y="4.67" width="20" height="4.67" fill="#fff"/><rect y="9.33" width="20" height="4.67" fill="#ce1126"/><path d="M0 0l6 4.67v4.66L0 14z" fill="#000"/>`,
    BH: `<rect width="20" height="14" fill="#ce1126"/><path d="M0 0h6.2l2.2 1.75-2.2 1.75 2.2 1.75-2.2 1.75 2.2 1.75-2.2 1.75 2.2 1.75L6.2 14H0z" fill="#fff"/>`,
    OM: `<rect width="20" height="4.67" fill="#fff"/><rect y="4.67" width="20" height="4.67" fill="#db161b"/><rect y="9.33" width="20" height="4.67" fill="#008000"/><rect width="5" height="14" fill="#db161b"/>`,
    JO: `<rect width="20" height="4.67" fill="#000"/><rect y="4.67" width="20" height="4.67" fill="#fff"/><rect y="9.33" width="20" height="4.67" fill="#007a3d"/><path d="M0 0l8.5 7L0 14z" fill="#ce1126"/><circle cx="3" cy="7" r=".9" fill="#fff"/>`,
    EG: `<rect width="20" height="4.67" fill="#ce1126"/><rect y="4.67" width="20" height="4.67" fill="#fff"/><rect y="9.33" width="20" height="4.67" fill="#000"/><circle cx="10" cy="7" r="1.4" fill="#c09300"/>`,
    IL: `<rect width="20" height="14" fill="#fff"/><rect y="1.4" width="20" height="1.6" fill="#0038b8"/><rect y="11" width="20" height="1.6" fill="#0038b8"/><path d="M10 4.2l1.6 2.8h-3.2z" fill="none" stroke="#0038b8" stroke-width=".7"/><path d="M10 9.8L8.4 7h3.2z" fill="none" stroke="#0038b8" stroke-width=".7"/>`,
    TR: `<rect width="20" height="14" fill="#e30a17"/><circle cx="8" cy="7" r="3.2" fill="#fff"/><circle cx="8.9" cy="7" r="2.6" fill="#e30a17"/><path d="M12.6 7l2.2.7-1.35-1.85v2.3L14.8 6.3z" fill="#fff"/>`,
    IT: V3('#009246', '#fff', '#ce2b37'),
    ES: `<rect width="20" height="14" fill="#aa151b"/><rect y="3.5" width="20" height="7" fill="#f1bf00"/>`,
    PT: `<rect width="20" height="14" fill="#da291c"/><rect width="8" height="14" fill="#046a38"/><circle cx="8" cy="7" r="2.2" fill="#f1bf00"/><circle cx="8" cy="7" r="1.2" fill="#fff"/>`,
    NL: H3('#ae1c28', '#fff', '#21468b'),
    BE: V3('#000', '#fdda24', '#ef3340'),
    AT: H3('#ed2939', '#fff', '#ed2939'),
    CH: `<rect width="20" height="14" fill="#da291c"/><rect x="8.6" y="3.5" width="2.8" height="7" fill="#fff"/><rect x="6.5" y="5.6" width="7" height="2.8" fill="#fff"/>`,
    SE: NORDIC('#006aa7', '#fecc02'),
    NO: NORDIC('#ba0c2f', '#fff', '#00205b'),
    DK: NORDIC('#c8102e', '#fff'),
    FI: NORDIC('#fff', '#002f6c'),
    IS: NORDIC('#02529c', '#fff', '#dc1e35'),
    PL: H2('#fff', '#dc143c'),
    CZ: `<rect width="20" height="7" fill="#fff"/><rect y="7" width="20" height="7" fill="#d7141a"/><path d="M0 0l9 7-9 7z" fill="#11457e"/>`,
    HU: H3('#c8102e', '#fff', '#436f4d'),
    RO: V3('#002b7f', '#fcd116', '#ce1126'),
    BG: H3('#fff', '#00966e', '#d62612'),
    GR: `<rect width="20" height="14" fill="#0d5eaf"/><g fill="#fff"><rect y="1.55" width="20" height="1.55"/><rect y="4.66" width="20" height="1.55"/><rect y="7.77" width="20" height="1.55"/><rect y="10.9" width="20" height="1.55"/></g><rect width="7.8" height="7.8" fill="#0d5eaf"/><rect x="3.1" width="1.55" height="7.8" fill="#fff"/><rect y="3.1" width="7.8" height="1.55" fill="#fff"/>`,
    HR: H3('#ff0000', '#fff', '#171796'),
    RS: H3('#c6363c', '#0c4076', '#fff'),
    SK: `${H3('#fff', '#0b4ea2', '#ee1c25')}<path d="M5 3.5h4v4.2c0 1.6-2 2.6-2 2.6s-2-1-2-2.6z" fill="#ee1c25" stroke="#fff" stroke-width=".5"/>`,
    SI: `${H3('#fff', '#0b4ea2', '#ee1c25')}<path d="M4 2.8h3v3c0 1.2-1.5 2-1.5 2S4 7 4 5.8z" fill="#0b4ea2" stroke="#fff" stroke-width=".5"/>`,
    LT: H3('#fdb913', '#006a44', '#c1272d'),
    LV: `<rect width="20" height="14" fill="#9e3039"/><rect y="5.6" width="20" height="2.8" fill="#fff"/>`,
    EE: H3('#0072ce', '#000', '#fff'),
    UA: H2('#0057b7', '#ffd700'),
    AR: `${H3('#74acdf', '#fff', '#74acdf')}<circle cx="10" cy="7" r="1.5" fill="#f6b40e"/>`,
    CL: `<rect width="20" height="7" fill="#fff"/><rect y="7" width="20" height="7" fill="#d52b1e"/><rect width="6.7" height="7" fill="#0039a6"/><path d="M3.35 1.6l.75 1.65 1.8.15-1.35 1.2.4 1.8-1.6-1-1.6 1 .4-1.8-1.35-1.2 1.8-.15z" fill="#fff"/>`,
    CO: `<rect width="20" height="7" fill="#fcd116"/><rect y="7" width="20" height="3.5" fill="#003893"/><rect y="10.5" width="20" height="3.5" fill="#ce1126"/>`,
    PE: V3('#d91023', '#fff', '#d91023'),
    ZA: `<rect width="20" height="7" fill="#e03c31"/><rect y="7" width="20" height="7" fill="#001489"/><path d="M0 0l8 7-8 7z" fill="#007749"/><path d="M0 1.8L6 7l-6 5.2z" fill="#ffb81c"/><path d="M0 3.2L4.4 7 0 10.8z" fill="#000"/><rect y="5.4" x="6" width="14" height="3.2" fill="#007749"/><rect y="4.4" x="7.4" width="12.6" height="1" fill="#fff"/><rect y="8.6" x="7.4" width="12.6" height="1" fill="#fff"/>`,
  };
  const body = flags[region];
  if (!body) {
    // Unknown region: an honest two-letter badge beats the wrong flag.
    return `<svg class="hdr-flag" viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="14" rx="2" fill="#e6eef7"/><text x="10" y="10" text-anchor="middle" font-size="7" font-weight="700" fill="#456">${region}</text></svg>`;
  }
  return `<svg class="hdr-flag" viewBox="0 0 20 14" aria-hidden="true">${body}</svg>`;
}

/** Solid "clear field" control — dark disc with a white cross. */
export function clearMark(size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#1a1a1a"/>
    <path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}

/** Brand mark: white paper plane on a pale blue tile.
    Two faces meet along the centre fold, which gives the dart its depth. */
export function brandMark(size = 30) {
  return `<svg class="brand-mark" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
    <defs>
      <linearGradient id="bm-tile" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#dceefb"/>
        <stop offset="1" stop-color="#b7d9f6"/>
      </linearGradient>
      <linearGradient id="bm-dart" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/>
        <stop offset="1" stop-color="#f2f8fe"/>
      </linearGradient>
    </defs>
    <rect width="32" height="32" rx="8" fill="url(#bm-tile)"/>
    <rect x=".5" y=".5" width="31" height="31" rx="7.5" fill="none" stroke="#fff" stroke-opacity=".45"/>
    <g stroke-linejoin="round">
      <path d="M27.2 5.4 4.8 15l8.2 3.5z" fill="url(#bm-dart)" stroke="#fff" stroke-opacity=".9" stroke-width="1.1"/>
      <path d="M27.2 5.4 13 18.5l3.3 8.1z" fill="#fff" fill-opacity=".66" stroke="#fff" stroke-opacity=".5" stroke-width="1.1"/>
      <path d="M13 18.5l3.3 8.1 1.4-5.2z" fill="#9fc6ef" fill-opacity=".55"/>
    </g>
  </svg>`;
}

/* ------------------------------------------- large duotone illustrations */
/* Used for marketing banners and the value-proposition row. */
const ILLUS = {
  /* Discount luggage tag with a sparkle — sits on the dark deals banner. */
  dealTag: `<g transform="rotate(-18 32 32)">
      <path d="M14 20.5a4 4 0 0 1 4-4h13.4a4 4 0 0 1 2.9 1.2l14 14.3a4 4 0 0 1 0 5.6L35.5 50.4a4 4 0 0 1-5.7 0L15.2 35.6a4 4 0 0 1-1.2-2.8z" fill="#5ad1c8"/>
      <path d="M22 20.5h9.4a4 4 0 0 1 2.9 1.2l14 14.3a4 4 0 0 1 0 5.6l-6.6 6.6z" fill="#2aa79e"/>
      <circle cx="23.4" cy="26.4" r="3.4" fill="#fff"/>
    </g>
    <path d="M49 12.5l1.7 4.4 4.4 1.7-4.4 1.7-1.7 4.4-1.7-4.4-4.4-1.7 4.4-1.7z" fill="#ffc94d"/>
    <path d="M12.5 44l1.1 2.9 2.9 1.1-2.9 1.1-1.1 2.9-1.1-2.9-2.9-1.1 2.9-1.1z" fill="#ffc94d" opacity=".85"/>`,

  /* Bundle & Save — shopping bag with a price coin. */
  bundle: `<path d="M12 20h32l3 30a4 4 0 0 1-4 4.4H13a4 4 0 0 1-4-4.4z" fill="#9dc6f7"/>
    <path d="M28 20h16l3 30a4 4 0 0 1-4 4.4H28z" fill="#1668e3"/>
    <path d="M20 22v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#1668e3" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="18" cy="44" r="10" fill="#11866f"/>
    <path d="M18 38.4v11.2M20.8 40.6c-.6-.9-1.6-1.4-2.8-1.4-1.7 0-3 1-3 2.4 0 3.2 6 1.8 6 5 0 1.4-1.3 2.4-3 2.4-1.3 0-2.4-.6-2.9-1.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,

  /* One-stop travel shop — bag with a plane leaving it. */
  shop: `<path d="M11 24h30l2.8 26.5a4 4 0 0 1-4 4.5H12.2a4 4 0 0 1-4-4.5z" fill="#9dc6f7"/>
    <path d="M26 24h15l2.8 26.5a4 4 0 0 1-4 4.5H26z" fill="#1668e3"/>
    <path d="M19 26v-5.5a7 7 0 0 1 14 0V26" fill="none" stroke="#1668e3" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M55 8.5 33.5 18.8l-1.2-6.2-3.6 2.4-.8-4.4 6.1-2.6z" fill="#ffc94d"/>
    <path d="M55 8.5 40.6 22.3l-1.9-7.8z" fill="#e0a92e"/>`,

  /* ---- empty-state artwork, same duotone language as the tab icons ---- */

  /* Trips — a packed suitcase. */
  trips: `<path d="M24 22v-4.5a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5V22" fill="none" stroke="#1668e3" stroke-width="3.6" stroke-linecap="round"/>
    <rect x="7" y="21" width="50" height="33" rx="5.5" fill="#9dc6f7"/>
    <path d="M7 40h50v8.5a5.5 5.5 0 0 1-5.5 5.5h-39A5.5 5.5 0 0 1 7 48.5z" fill="#1668e3"/>
    <rect x="25" y="21" width="14" height="33" fill="#4f93ec" opacity=".55"/>
    <rect x="27" y="35" width="10" height="7" rx="2" fill="#ffc94d"/>`,

  /* Favourites — a heart with a lit face and a shaded one. */
  heart: `<path d="M32 54.5C20.9 47.1 10.5 39.6 10.5 29.7A11.2 11.2 0 0 1 32 24.5a11.2 11.2 0 0 1 21.5 5.2c0 9.9-10.4 17.4-21.5 24.8z" fill="#9dc6f7"/>
    <path d="M32 54.5c11.1-7.4 21.5-14.9 21.5-24.8A11.2 11.2 0 0 0 32 24.5z" fill="#1668e3"/>
    <ellipse cx="22.5" cy="31.5" rx="3.6" ry="2.6" fill="#fff" opacity=".6" transform="rotate(-25 22.5 31.5)"/>
    <path d="M50 10l1.5 3.9 3.9 1.5-3.9 1.5L50 20.8l-1.5-3.9-3.9-1.5 3.9-1.5z" fill="#ffc94d"/>`,

  /* Search — nothing matched. */
  search: `<circle cx="28" cy="27" r="17" fill="#9dc6f7"/>
    <circle cx="28" cy="27" r="17" fill="none" stroke="#1668e3" stroke-width="4"/>
    <path d="M40.5 39.5 53 52" stroke="#1668e3" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M20.5 23.5a9 9 0 0 1 8-6.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`,

  /* Flights. */
  plane: `<path d="M55 31 39 26.1V14.2a3.7 3.7 0 1 0-7.4 0v11.9L15 31v4.9l16.6-3.9.9 8.3-4.9 3.6v3.9l7.7-2 7.7 2v-3.9l-4.9-3.6.9-8.3L55 35.9z" fill="#1668e3"/>
    <path d="M39 26.1V14.2a3.7 3.7 0 0 0-3.7-3.7v37.4l.4-3.5z" fill="#4f93ec"/>
    <circle cx="49" cy="15" r="5" fill="#ffc94d"/>`,

  /* Cars. */
  car: `<path d="M7 40h50v7.5a3.2 3.2 0 0 1-3.2 3.2h-4.4a3.2 3.2 0 0 1-3.2-3.2v-2.1H17.8v2.1a3.2 3.2 0 0 1-3.2 3.2h-4.4A3.2 3.2 0 0 1 7 47.5z" fill="#1668e3"/>
    <path d="M8 41 13.6 23.6A5.2 5.2 0 0 1 18.6 20h26.8a5.2 5.2 0 0 1 5 3.6L56 41z" fill="#9dc6f7"/>
    <path d="M19 25h11v10H15.6zM34 25h10.6l3.4 10H34z" fill="#fff"/>
    <circle cx="17.5" cy="38.5" r="3.2" fill="#1668e3"/><circle cx="46.5" cy="38.5" r="3.2" fill="#1668e3"/>`,

  /* Things to do. */
  ticket: `<path d="M6 24.5A4.5 4.5 0 0 1 10.5 20h43a4.5 4.5 0 0 1 4.5 4.5v5.2a4.8 4.8 0 0 0 0 9.6v5.2a4.5 4.5 0 0 1-4.5 4.5h-43A4.5 4.5 0 0 1 6 44.5v-5.2a4.8 4.8 0 0 0 0-9.6z" fill="#9dc6f7"/>
    <path d="M40 20h13.5a4.5 4.5 0 0 1 4.5 4.5v5.2a4.8 4.8 0 0 0 0 9.6v5.2a4.5 4.5 0 0 1-4.5 4.5H40z" fill="#1668e3"/>
    <path d="M34.5 21v4.2M34.5 29.4v4.2M34.5 37.8v4.2M34.5 46.2v1.8" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>
    <path d="m20 26.5 2.9 5 5.6 1-4 4 .9 5.6L20 39.4l-5.4 2.7.9-5.6-4-4 5.6-1z" fill="#fff"/>`,

  /* Cruises. */
  ship: `<path d="M6 48.5c3.3 0 3.3 3.1 6.5 3.1s3.3-3.1 6.5-3.1 3.3 3.1 6.5 3.1 3.3-3.1 6.5-3.1 3.3 3.1 6.5 3.1 3.3-3.1 6.5-3.1 3.3 3.1 6.5 3.1" fill="none" stroke="#4f93ec" stroke-width="4" stroke-linecap="round"/>
    <path d="M10.5 43 14.6 29.6A4 4 0 0 1 18.4 26.8h27.2a4 4 0 0 1 3.8 2.8L53.5 43z" fill="#1668e3"/>
    <path d="M21 26.8V16h22v10.8z" fill="#9dc6f7"/>
    <g fill="#fff"><circle cx="26" cy="21.4" r="2"/><circle cx="32" cy="21.4" r="2"/><circle cx="38" cy="21.4" r="2"/>
      <circle cx="21" cy="35" r="2"/><circle cx="28" cy="35" r="2"/><circle cx="35" cy="35" r="2"/><circle cx="42" cy="35" r="2"/></g>
    <path d="M32 16V7" stroke="#1668e3" stroke-width="3" stroke-linecap="round"/>
    <path d="M33.4 7h9l-3.2 3.7 3.2 3.7h-9z" fill="#ffc94d"/>`,

  /* Lost — a compass for the 404. */
  compass: `<circle cx="32" cy="32" r="23" fill="#9dc6f7"/>
    <circle cx="32" cy="32" r="23" fill="none" stroke="#1668e3" stroke-width="4"/>
    <path d="m43 21-4.8 14.2L24 40l4.8-14.2z" fill="#1668e3"/>
    <path d="m43 21-4.8 14.2L32 32z" fill="#ffc94d"/>
    <circle cx="32" cy="32" r="3" fill="#fff"/>`,

  /* Rewards — an eight-petal rosette, the loyalty mark. */
  rewards: `<g fill="#ffc94d">
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="32" cy="16.5" rx="6.4" ry="11" transform="rotate(${a} 32 32)"/>`).join('')}
    </g>
    <circle cx="32" cy="32" r="7.6" fill="#fff"/>
    <circle cx="32" cy="32" r="4.2" fill="#e0a92e"/>`,
};

/** Large duotone illustration (default 56px square). */
export function illus(name, size = 56) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">${ILLUS[name] || ILLUS.rewards}</svg>`;
}

/* ------------------------------------------------------- payment methods */
/* Simple, generic marks that identify each accepted network by name — not
   reproductions of the networks' registered logo artwork. */
const PAY = {
  visa: { label: 'Visa', bg: '#ffffff', bd: '#d6dbe3', art: `
    <text x="22" y="19.5" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="12.5"
      font-style="italic" font-weight="700" letter-spacing=".6" fill="#1434cb">VISA</text>
    <path d="M11 20.4h22" stroke="#f7b600" stroke-width="1.6"/>` },

  mc: { label: 'Mastercard', bg: '#ffffff', bd: '#d6dbe3', art: `
    <circle cx="18.2" cy="14" r="7.4" fill="#eb001b"/>
    <circle cx="25.8" cy="14" r="7.4" fill="#f79e1b"/>
    <path d="M22 8.5a7.4 7.4 0 0 0 0 11 7.4 7.4 0 0 0 0-11z" fill="#ff5f00"/>` },

  amex: { label: 'Amex', bg: '#006fcf', bd: '#006fcf', art: `
    <rect x="4" y="6" width="36" height="16" rx="2" fill="#fff" opacity=".12"/>
    <text x="22" y="13.4" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="6.6"
      font-weight="700" letter-spacing=".3" fill="#fff">AMERICAN</text>
    <text x="22" y="20.4" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="6.6"
      font-weight="700" letter-spacing=".3" fill="#fff">EXPRESS</text>` },

  discover: { label: 'Discover', bg: '#ffffff', bd: '#d6dbe3', art: `
    <text x="17" y="17.4" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="7.4"
      font-weight="700" fill="#1a1f36">DISC<tspan fill="#f26e21">O</tspan>VER</text>
    <path d="M4 20.5h36a0 0 0 0 1 0 0v3.5H4z" fill="#f26e21" opacity=".9"/>
    <circle cx="33.5" cy="12" r="4.4" fill="#f26e21"/>` },

  jcb: { label: 'JCB', bg: '#ffffff', bd: '#d6dbe3', art: `
    <defs>
      <linearGradient id="jcbB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c6fbd"/><stop offset="1" stop-color="#0e4c96"/></linearGradient>
      <linearGradient id="jcbR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4405a"/><stop offset="1" stop-color="#c8102e"/></linearGradient>
      <linearGradient id="jcbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fb56b"/><stop offset="1" stop-color="#00a651"/></linearGradient>
    </defs>
    <rect x="7.5" y="5.5" width="9" height="17" rx="3" fill="url(#jcbB)"/>
    <rect x="17.5" y="5.5" width="9" height="17" rx="3" fill="url(#jcbR)"/>
    <rect x="27.5" y="5.5" width="9" height="17" rx="3" fill="url(#jcbG)"/>
    <text x="12" y="17" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="7" font-weight="700" fill="#fff">J</text>
    <text x="22" y="17" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="7" font-weight="700" fill="#fff">C</text>
    <text x="32" y="17" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="7" font-weight="700" fill="#fff">B</text>` },

  diners: { label: 'Diners Club', bg: '#ffffff', bd: '#d6dbe3', art: `
    <circle cx="22" cy="14" r="8.6" fill="#0079be"/>
    <path d="M22 7.4a6.6 6.6 0 0 0 0 13.2z" fill="#fff"/>
    <circle cx="22" cy="14" r="3.1" fill="#0079be"/>
    <path d="M22 10.9a3.1 3.1 0 0 0 0 6.2z" fill="#fff"/>` },

  unionpay: { label: 'UnionPay', bg: '#ffffff', bd: '#d6dbe3', art: `
    <path d="M11 5.5h7.4l-3.2 17H7.8a1.6 1.6 0 0 1-1.6-2z" fill="#e21836"/>
    <path d="M19.4 5.5h6.9l-3.2 17h-6.9z" fill="#00447c"/>
    <path d="M27.3 5.5h7.3a1.6 1.6 0 0 1 1.6 2l-2.8 15h-9.3z" fill="#007b84"/>` },

  apple: { label: 'Apple Pay', bg: '#000000', bd: '#000000', art: `
    <path d="M15.9 9.5c.5-.6.8-1.4.7-2.2-.7 0-1.6.5-2.1 1.1-.5.5-.9 1.4-.8 2.2.8.1 1.7-.4 2.2-1.1z" fill="#fff"/>
    <path d="M16.6 10.8c-1.2-.1-2.2.7-2.8.7-.6 0-1.4-.6-2.3-.6-1.2 0-2.3.7-2.9 1.8-1.2 2.2-.3 5.4.9 7.2.6.9 1.3 1.8 2.2 1.8.9 0 1.2-.6 2.3-.6s1.4.6 2.3.6c.9 0 1.6-.9 2.2-1.8.7-1 1-2 1-2.1-.1 0-1.9-.7-1.9-2.8 0-1.8 1.4-2.6 1.5-2.7-.8-1.2-2-1.4-2.5-1.5z" fill="#fff"/>
    <text x="30.5" y="19" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="11"
      font-weight="500" fill="#fff">Pay</text>` },

  paypal: { label: 'PayPal', bg: '#ffffff', bd: '#d6dbe3', art: `
    <path d="M13.6 22.2 15.9 6.6h6.5c3.4 0 5.2 1.8 4.7 4.8-.5 3.3-3 5.1-6.4 5.1h-2.5l-.8 5.7z" fill="#003087"/>
    <path d="M19.4 22.2 21.7 6.6h5.1c3.3 0 5.1 1.8 4.6 4.8-.5 3.3-3 5.1-6.3 5.1h-2.5l-.8 5.7z" fill="#0070e0"/>
    <path d="M21.7 6.6h5.1c1.5 0 2.7.4 3.5 1.1-.9-.4-2-.6-3.3-.6h-5.1z" fill="#001c64" opacity=".5"/>` },

  coins: { label: 'Coins', bg: '#fff8e6', bd: '#e6cf9a', art: `
    <ellipse cx="22" cy="19" rx="10.5" ry="3.8" fill="#d99b1f"/>
    <ellipse cx="22" cy="15.4" rx="10.5" ry="3.8" fill="#eeb43a"/>
    <ellipse cx="22" cy="11.8" rx="10.5" ry="3.8" fill="#ffd97a" stroke="#d99b1f"/>
    <text x="22" y="14.6" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="7.6"
      font-weight="700" fill="#8a6a1e">$</text>` },
};

/** Small payment-network mark, 44×28. */
export function payMark(key, w = 44, h = 28) {
  const p = PAY[key] || PAY.visa;
  return `<svg width="${w}" height="${h}" viewBox="0 0 44 28" aria-hidden="true">
    <rect width="44" height="28" rx="4" fill="${p.bg}" stroke="${p.bd}"/>${p.art}</svg>`;
}

export const payLabel = (key) => (PAY[key] || {}).label || key;
export const PAY_KEYS = Object.keys(PAY);
