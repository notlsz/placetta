/* ==========================================================================
   searchWidget.js, the multi-product search box
   Tabs, destination autocomplete, range calendar, flexible dates, travelers.
   ========================================================================== */

import {
  esc, todayISO, addDays, diffDays, parseISO, iso, monthName, monthYear, dowName, fmtDateDow, fmtRange,
  fmtTime, plural, isWeekend, today, clamp,
} from '../core/util.js';
import { icon, tabIcon, clearMark } from '../core/icons.js';
import { openPopover, closePopover, repositionPopover, toast, openOptionList } from './overlays.js';
import { getSearch, setSearch, pushRecentSearch, getState } from '../core/store.js';
import { searchDests, searchAirports, getDest, getAirport, label, airportLabel, DESTINATIONS } from '../data/geo.js';
import { CABINS } from '../data/cabins.js';
import { CRUISE_REGIONS } from '../data/cruise-regions.js';
import { searchStations, stationLabel, TRAIN_CLASSES } from '../data/trains.js';
import { encRooms, guestsLabel, totalGuests, count } from './rooms.js';
import { go } from '../core/router.js';
import { t as tr } from '../core/i18n.js';

export const TABS = [
  { key: 'stays',    label: 'Hotels',       icon: 'stays' },
  { key: 'homes',    label: 'Homes',        icon: 'homes' },
  { key: 'flights',  label: 'Flights',      icon: 'flights' },
  { key: 'cars',     label: 'Cars',         icon: 'cars' },
  { key: 'packages', label: 'Packages',     icon: 'packages' },
  { key: 'things',   label: 'Things to do', icon: 'things' },
  { key: 'trains',   label: 'Trains',       icon: 'trains' },
  { key: 'transfers', label: 'Airport taxis', icon: 'taxis' },
  { key: 'cruises',  label: 'Cruises',      icon: 'cruises' },
];

/* --------------------------------------------------------------- fields */
function field({ id, ic, label: lbl, value, placeholder, input = false, clear = false, extra = '' }) {
  // a field with typing in it is not a button: a space typed inside one presses it, and the list would shut at "San "
  const tag = input ? 'div' : 'button';
  return `<${tag} ${input ? '' : 'type="button"'} class="field" data-field="${id}" ${input ? 'data-input-field' : ''}>
    ${ic ? icon(ic, 20) : ''}
    <span class="field-body">
      <span class="field-label">${esc(tr(lbl))}</span>
      ${input
        ? `<input type="text" id="f-${id}" value="${esc(value || '')}" placeholder="${esc(tr(placeholder || ''))}" autocomplete="off" spellcheck="false">`
        : `<span class="field-value ${value ? '' : 'ph'}">${esc(value || placeholder || '')}</span>`}
      ${extra}
    </span>
    ${clear ? `<span class="field-clear" data-clear="${id}" role="button" tabindex="0" aria-label="Clear destination">${clearMark(22)}</span>` : ''}
  </${tag}>`;
}

/* ---------------------------------------------------------- autocomplete */
/* The live build (core/live.js) offers real places, and takes any as typed. */
let PLACES = null;
/* The sample build's own hotels, offered beside its places (main.js names them). */
let PROPS = [];
export const useProps = (names) => { PROPS = names; };
export const usePlaces = (p) => { PLACES = p; };

function acList(items, kind) {
  if (!items.length) return `<div class="ac-empty">${tr('No matches. Try another search.')}</div>`;
  return items.map((it, i) => `<button class="ac-item" data-pick="${esc(it.id)}" data-i="${i}">
      ${icon(it.icon, 22)}
      <span><b>${esc(it.title)}</b><span>${esc(it.sub)}</span></span>
    </button>`).join('');
}

function destItems(q) {
  if (PLACES) return PLACES.dests(q);
  const out = searchDests(q, 6).map((d) => ({ id: d.id, title: d.city, sub: `${d.region}, ${d.country}`, icon: 'building', raw: d, label: label(d) }));
  // Surface a couple of individual properties, the way the live site does.
  const first = out[0]?.raw;
  if (first && q) {
    const props = PROPS
      .map((n, i) => ({ id: `prop:${first.id}:${i}`, title: `${n} ${first.city}`, sub: `${first.city}, ${first.region}, ${first.country}`, icon: 'bed', raw: first, label: label(first) }));
    out.splice(1, 0, ...props);
  }
  return out.slice(0, 7);
}

function airportItems(q) {
  if (PLACES) return PLACES.airports(q);
  return searchAirports(q, 7).map((a) => ({
    id: a.code, title: `${a.city} (${a.code})`, sub: `${a.name}, ${a.country}`, icon: 'plane', raw: a, label: airportLabel(a),
  }));
}

function stationItems(q) {
  return searchStations(q, 7).map((st) => ({
    id: st.code, title: `${st.city} (${st.code})`, sub: `${st.name}, ${st.country}`, icon: 'train', raw: st, label: stationLabel(st),
  }));
}

function openAC(anchor, kind, onPick) {
  const inputEl = anchor.querySelector('input');
  // The field's text is pre-selected, so it is a label, not a query. Show the
  // popular list until the traveller actually types something.
  let touched = false;
  const query = () => (touched ? inputEl.value : '');
  const itemsFor = (q) => (kind === 'airport' ? airportItems(q) : kind === 'station' ? stationItems(q) : destItems(q));
  const build = (q) => {
    const items = itemsFor(q);
    return `<div class="ac pop-scroll" role="listbox">
      ${q ? '' : `<div class="ac-group-title">${PLACES && kind !== 'station' ? PLACES.heading(kind) : kind === 'airport' ? 'Popular airports' : kind === 'station' ? 'Popular stations' : 'Popular destinations'}</div>`}
      ${acList(items, kind)}
    </div>`;
  };

  let items = itemsFor(query());
  let cursor = -1;
  let stopMore = () => {};

  const pop = openPopover(anchor, build(query()), {
    matchWidth: false, width: Math.max(anchor.offsetWidth, 400),
    onMount(el) { bind(el); },
    onClose() { stopMore(); inputEl.removeEventListener('input', onInput); inputEl.removeEventListener('keydown', onKey); },
  });
  if (!pop) return;

  function bind(el) {
    el.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const it = items.find((x) => String(x.id) === b.dataset.pick);
      if (it) { onPick(it); closePopover(); }
    }));
  }

  function repaint() {
    items = itemsFor(query());
    cursor = -1;
    pop.innerHTML = build(query());
    bind(pop);
    repositionPopover();
  }

  const onInput = () => {
    touched = true; repaint();
    stopMore();
    if (PLACES && kind === 'dest') stopMore = PLACES.more(query(), () => { if (pop.isConnected) repaint(); });
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const btns = [...pop.querySelectorAll('[data-pick]')];
      if (!btns.length) return;
      cursor = clamp(cursor + (e.key === 'ArrowDown' ? 1 : -1), 0, btns.length - 1);
      btns.forEach((b, i) => b.classList.toggle('on', i === cursor));
      btns[cursor].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const btns = [...pop.querySelectorAll('[data-pick]')];
      const target = cursor >= 0 ? btns[cursor] : btns[0];
      if (target) { e.preventDefault(); target.dispatchEvent(new MouseEvent('mousedown')); }
    }
  };
  inputEl.addEventListener('input', onInput);
  inputEl.addEventListener('keydown', onKey);
  inputEl.focus();
  inputEl.select();
}

/* -------------------------------------------------------------- calendar */
function monthGrid(year, month, { start, end, mode, hover }) {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const lead = first.getDay();
  const t = todayISO();
  let cells = '';

  for (let i = 0; i < lead; i++) cells += '<div class="cal-cell"></div>';
  for (let d = 1; d <= days; d++) {
    const dISO = iso(new Date(year, month, d));
    const disabled = dISO < t;
    const isStart = dISO === start;
    const isEnd = dISO === end;
    const rangeEnd = end || (mode === 'range' && hover && hover > start ? hover : null);
    const inRange = mode === 'range' && start && rangeEnd && dISO >= start && dISO <= rangeEnd;
    const cls = [
      'cal-cell',
      inRange ? 'in-range' : '',
      isStart && rangeEnd && rangeEnd !== start ? 'range-start' : '',
      isEnd || (rangeEnd === dISO && !isStart) ? 'range-end' : '',
      (isStart && !rangeEnd) || (isStart && rangeEnd === start) ? 'single' : '',
    ].filter(Boolean).join(' ');
    cells += `<div class="${cls}">
      <button class="cal-day ${isStart || isEnd ? 'sel' : ''} ${dISO === t ? 'today' : ''}"
        data-day="${dISO}" ${disabled ? 'disabled' : ''}
        aria-label="${fmtDateDow(dISO)}">${d}</button>
    </div>`;
  }
  return `<div>
    <div class="cal-hd"><h3>${monthYear(new Date(year, month, 1))}</h3></div>
    <div class="cal-grid">
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<div class="cal-dow">${dowName(i)}</div>`).join('')}
      ${cells}
    </div>
  </div>`;
}

const FLEX_LENGTHS = [
  { key: '1', label: '1 night', n: 1 },
  { key: '2-3', label: '2-3 nights', n: 3 },
  { key: '4-5', label: '4-5 nights', n: 5 },
  { key: '6-7', label: '6-7 nights', n: 7 },
];

/**
 * openCalendar(anchor, opts)
 *  mode: 'range' | 'single'
 *  onApply({start, end, flexible})
 */
export function openCalendar(anchor, { start, end, mode = 'range', flexible = null, onApply, allowFlexible = true } = {}) {
  let s = start, e = end, hover = null;
  let view = parseISO(s) || today();
  view = new Date(view.getFullYear(), view.getMonth(), 1);
  let tab = flexible ? 'flex' : 'cal';
  let flexLen = flexible?.len || '1';
  let flexWeekend = flexible?.weekend ?? true;
  let flexMonths = new Set(flexible?.months || []);

  const months = () => {
    const m2 = new Date(view.getFullYear(), view.getMonth() + 1, 1);
    return `<div class="cal-months">
      ${monthGrid(view.getFullYear(), view.getMonth(), { start: s, end: e, mode, hover })}
      ${monthGrid(m2.getFullYear(), m2.getMonth(), { start: s, end: e, mode, hover })}
    </div>`;
  };

  const monthChips = () => {
    const base = today();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
      const key = iso(d);
      return `<button class="flex-month ${flexMonths.has(key) ? 'on' : ''}" data-fmonth="${key}">
        ${icon('calendar', 20)}<b>${monthName(d.getMonth())}</b><span>${d.getFullYear()}</span></button>`;
    }).join('');
  };

  const body = () => (tab === 'cal' ? `
    <div class="cal-body">
      <div style="position:relative">
        <button class="cal-arrow prev" data-nav="-1" ${view <= new Date(today().getFullYear(), today().getMonth(), 1) ? 'disabled' : ''} aria-label="Previous month">${icon('chevronL', 20)}</button>
        <button class="cal-arrow next" data-nav="1" aria-label="Next month">${icon('chevronR', 20)}</button>
        ${months()}
      </div>
    </div>
    <div class="cal-ft">
      <button class="link-btn" data-clear-dates>${tr('Clear dates')}</button>
      <div class="row gap-12">
        <span class="small muted">${mode === 'range'
          ? (s && e ? `${count(diffDays(s, e), 'night')}${tr(', ')}${fmtRange(s, e)}` : tr('Select your dates'))
          : (s ? fmtDateDow(s) : tr('Select a date'))}</span>
        <button class="btn btn-primary btn-sm" data-done>${tr('Done')}</button>
      </div>
    </div>` : `
    <div class="flex-body">
      <h3 style="font-size:20px;margin-bottom:14px">${tr('How long do you want to stay?')}</h3>
      <div class="pillbar" style="justify-content:center">
        ${FLEX_LENGTHS.map((f) => `<button class="pill-toggle ${flexLen === f.key ? 'active' : ''}" data-flen="${f.key}">${tr(f.label)}</button>`).join('')}
      </div>
      <label class="cb mt-16" style="justify-content:center">
        <input type="checkbox" data-fweekend ${flexWeekend ? 'checked' : ''}><span class="cb-box"></span>
        <span>${tr('Must include weekend')}</span>
      </label>
      <hr class="divider mt-16">
      <h3 style="font-size:20px;margin:22px 0 4px">${tr('When do you want to travel?')}</h3>
      <p class="muted">${tr('You can select more than one month.')}</p>
      <div class="flex-months">${monthChips()}</div>
    </div>
    <div class="cal-ft">
      <button class="link-btn" data-clear-dates>${tr('Clear')}</button>
      <button class="btn btn-primary btn-sm" data-done-flex>${tr('Done')}</button>
    </div>`);

  const shell = () => `<div class="cal-wrap">
    ${allowFlexible ? `<div class="cal-tabs">
      <button class="${tab === 'cal' ? 'active' : ''}" data-ctab="cal">${tr('Calendar')}</button>
      <button class="${tab === 'flex' ? 'active' : ''}" data-ctab="flex">${tr('Flexible dates')}</button>
    </div>` : ''}
    ${body()}
  </div>`;

  const pop = openPopover(anchor, shell(), { width: 'auto', onMount: bind });
  if (!pop) return;

  function repaint() { pop.innerHTML = shell(); bind(pop); repositionPopover(); }

  function bind(el) {
    el.querySelectorAll('[data-ctab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.ctab; repaint(); }));
    el.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => {
      view = new Date(view.getFullYear(), view.getMonth() + Number(b.dataset.nav), 1); repaint();
    }));
    el.querySelectorAll('[data-day]').forEach((b) => {
      b.addEventListener('click', () => {
        const d = b.dataset.day;
        if (mode === 'single') { s = d; e = null; repaint(); return; }
        if (!s || (s && e) || d < s) { s = d; e = null; }
        else if (d === s) { e = addDays(d, 1); }
        else { e = d; }
        repaint();
      });
      b.addEventListener('mouseenter', () => {
        if (mode !== 'range' || !s || e) return;
        hover = b.dataset.day;
        // Cheap repaint of range shading only.
        el.querySelectorAll('[data-day]').forEach((x) => {
          const cell = x.parentElement;
          const inR = x.dataset.day > s && x.dataset.day <= hover;
          cell.classList.toggle('in-range', inR || x.dataset.day === s);
          cell.classList.toggle('range-start', x.dataset.day === s && hover > s);
          cell.classList.toggle('range-end', x.dataset.day === hover);
        });
      });
    });
    el.querySelector('[data-clear-dates]')?.addEventListener('click', () => { s = null; e = null; flexMonths.clear(); repaint(); });
    el.querySelector('[data-done]')?.addEventListener('click', () => {
      if (mode === 'range' && s && !e) e = addDays(s, 1);
      if (!s) { toast(tr('Choose a date first'), 'err'); return; }
      onApply?.({ start: s, end: e, flexible: null });
      closePopover();
    });
    el.querySelectorAll('[data-flen]').forEach((b) => b.addEventListener('click', () => { flexLen = b.dataset.flen; repaint(); }));
    el.querySelector('[data-fweekend]')?.addEventListener('change', (ev) => { flexWeekend = ev.target.checked; });
    el.querySelectorAll('[data-fmonth]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.fmonth;
      flexMonths.has(k) ? flexMonths.delete(k) : flexMonths.add(k);
      repaint();
    }));
    el.querySelector('[data-done-flex]')?.addEventListener('click', () => {
      if (!flexMonths.size) { toast(tr('Pick at least one month'), 'err'); return; }
      const nights = FLEX_LENGTHS.find((f) => f.key === flexLen).n;
      const monthKey = [...flexMonths].sort()[0];
      const start = firstMatchingDate(monthKey, flexWeekend);
      onApply?.({
        start, end: addDays(start, nights),
        flexible: { len: flexLen, weekend: flexWeekend, months: [...flexMonths], nights },
      });
      closePopover();
    });
  }
}

/** First (weekend) day in a month that is not in the past. */
function firstMatchingDate(monthISO, weekend) {
  const d0 = parseISO(monthISO);
  const t = todayISO();
  for (let i = 0; i < 40; i++) {
    const d = iso(new Date(d0.getFullYear(), d0.getMonth(), 1 + i));
    if (parseISO(d).getMonth() !== d0.getMonth()) break;
    if (d < t) continue;
    if (!weekend || parseISO(d).getDay() === 5) return d;
  }
  return t < iso(d0) ? iso(d0) : addDays(t, 1);
}

/* ------------------------------------------------------------- travelers */
export function openTravelers(anchor, { rooms, onApply, showRooms = true, maxRooms = 8 }) {
  let list = rooms.map((r) => ({ adults: r.adults, children: [...r.children] }));

  const roomHTML = (r, i) => `<div class="trav-room">
    ${showRooms ? `<div class="row-between mb-8"><b style="font-size:16px">${tr('Room {n}').replace('{n}', i + 1)}</b>
      ${list.length > 1 ? `<button class="link-btn small" data-remove="${i}">${tr('Remove')}</button>` : ''}</div>` : ''}
    <div class="trav-row">
      <div><b>${tr('Adults')}</b></div>
      <div class="stepper">
        <button data-step="adults" data-i="${i}" data-d="-1" ${r.adults <= 1 ? 'disabled' : ''} aria-label="Fewer adults">${icon('minus', 18)}</button>
        <output>${r.adults}</output>
        <button data-step="adults" data-i="${i}" data-d="1" ${r.adults >= 14 ? 'disabled' : ''} aria-label="More adults">${icon('plus', 18)}</button>
      </div>
    </div>
    <div class="trav-row">
      <div><b>${tr('Children')}</b><span style="display:block">${tr('Ages 0 to 17')}</span></div>
      <div class="stepper">
        <button data-step="children" data-i="${i}" data-d="-1" ${r.children.length <= 0 ? 'disabled' : ''} aria-label="Fewer children">${icon('minus', 18)}</button>
        <output>${r.children.length}</output>
        <button data-step="children" data-i="${i}" data-d="1" ${r.children.length >= 6 ? 'disabled' : ''} aria-label="More children">${icon('plus', 18)}</button>
      </div>
    </div>
    ${r.children.length ? `<div class="trav-ages">
      ${r.children.map((age, ci) => `<label class="small">${tr('Child {n} age').replace('{n}', ci + 1)}
        <select class="input" style="height:40px" data-age="${i}-${ci}">
          ${Array.from({ length: 18 }, (_, a) => `<option value="${a}" ${a === age ? 'selected' : ''}>${a === 0 ? '< 1' : a}</option>`).join('')}
        </select></label>`).join('')}
    </div>` : ''}
  </div>`;

  const shell = () => `<div class="trav">
    ${list.map(roomHTML).join('')}
    ${showRooms && list.length < maxRooms ? `<div class="right mt-12"><button class="link-btn" data-add>${tr('Add another room')}</button></div>` : ''}
    <div class="trav-ft">
      ${showRooms && !PLACES ? `<a class="small" href="#/support">Need to book 9 or more rooms?</a>` : '<span></span>'}
      <button class="btn btn-primary btn-sm" data-done>${tr('Done')}</button>
    </div>
  </div>`;

  const pop = openPopover(anchor, shell(), { align: 'right', onMount: bind });
  if (!pop) return;

  function repaint() { pop.innerHTML = shell(); bind(pop); repositionPopover(); }

  function bind(el) {
    el.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const i = +b.dataset.i, d = +b.dataset.d;
      if (b.dataset.step === 'adults') list[i].adults = clamp(list[i].adults + d, 1, 14);
      else if (d > 0) list[i].children.push(8);
      else list[i].children.pop();
      repaint();
    }));
    el.querySelectorAll('[data-age]').forEach((sel) => sel.addEventListener('change', () => {
      const [i, ci] = sel.dataset.age.split('-').map(Number);
      list[i].children[ci] = +sel.value;
    }));
    el.querySelector('[data-add]')?.addEventListener('click', () => { list.push({ adults: 2, children: [] }); repaint(); });
    el.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => { list.splice(+b.dataset.remove, 1); repaint(); }));
    el.querySelector('[data-done]').addEventListener('click', () => { onApply?.(list); closePopover(); });
  }
}

/* ---------------------------------------------------------------- widget */
const TIME_OPTS = Array.from({ length: 48 }, (_, i) => i * 30);

export function searchWidgetHTML({ tab = 'stays', compact = false } = {}) {
  return `<div class="sw ${compact ? 'compact' : ''}" data-sw data-tab="${tab}">
    ${compact ? '' : `<div class="sw-tabs" role="tablist">
      ${TABS.map((tb) => `<button class="sw-tab ${tb.key === tab ? 'active' : ''}" role="tab"
        aria-selected="${tb.key === tab}" data-swtab="${tb.key}">${tabIcon(tb.icon)}<span>${tr(tb.label)}</span></button>`).join('')}
    </div>`}
    <div class="sw-body" data-sw-body></div>
  </div>`;
}

/** Mount interactive behaviour onto a rendered widget. */
export function mountSearchWidget(root, { compact = false, onSearch } = {}) {
  const el = root.querySelector('[data-sw]');
  if (!el) return;
  let tab = el.dataset.tab;

  const paint = () => {
    el.dataset.tab = tab;
    el.querySelector('[data-sw-body]').innerHTML = formHTML(tab, compact);
    bindForm();
    el.querySelectorAll('[data-swtab]').forEach((b) => {
      const on = b.dataset.swtab === tab;
      b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on));
    });
  };

  el.querySelectorAll('[data-swtab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.swtab; paint(); }));
  paint();

  /* ----------------------------------------------------------- markup */
  function formHTML(kind, isCompact) {
    const S = getSearch(kind === 'homes' || kind === 'packages' ? 'stays' : kind);
    if (kind === 'stays' || kind === 'homes' || kind === 'packages') {
      const stay = getSearch('stays');
      const isPkg = kind === 'packages';
      return `<div class="sw-fields ${isPkg ? 'packages' : 'hotels'}">
        ${isPkg ? field({ id: 'origin', ic: 'planeUp', label: 'Flying from', value: getSearch('flights').from, input: true, placeholder: 'City or airport' }) : ''}
        ${field({ id: 'dest', ic: 'pin', label: 'Where to?', value: stay.dest, input: true, placeholder: 'Destination', clear: true })}
        ${field({ id: 'dates', ic: 'calendar', label: 'Dates', value: stay.flexible ? flexLabel(stay) : fmtRange(stay.checkin, stay.checkout) })}
        ${field({ id: 'travelers', ic: 'user', label: 'Travelers', value: guestsLabel(stay.rooms) })}
        <div class="sw-search"><button class="btn btn-primary btn-lg" data-go>${tr('Search')}</button></div>
      </div>
      ${isCompact || isPkg || PLACES ? '' : `<div class="sw-extra">
        <label class="cb"><input type="checkbox" data-add-flight ${stay.addFlight ? 'checked' : ''}><span class="cb-box"></span><span>Add a flight</span></label>
        <label class="cb"><input type="checkbox" data-add-car ${stay.addCar ? 'checked' : ''}><span class="cb-box"></span><span>Add a car</span></label>
      </div>`}`;
    }

    if (kind === 'flights') {
      const f = getSearch('flights');
      return `${isCompact ? '' : `<div class="sw-triptype">
        ${[['round', 'Roundtrip'], ['one', 'One-way']].map(([k, l]) => `<label class="cb radio">
          <input type="radio" name="trip" value="${k}" ${f.trip === k ? 'checked' : ''}><span class="cb-box"></span><span>${tr(l)}</span></label>`).join('')}
        <span style="margin-left:auto">${classPill('cabin', CABINS, f.cabin)}</span>
      </div>`}
      <div class="sw-fields flights">
        <div style="position:relative">${field({ id: 'from', ic: 'planeUp', label: 'Leaving from', value: f.from, input: true, placeholder: 'City or airport' })}
          <button class="sw-swap" data-swap aria-label="Swap origin and destination">${icon('swap', 16)}</button></div>
        ${field({ id: 'to', ic: 'pin', label: 'Going to', value: f.to, input: true, placeholder: 'City or airport' })}
        ${field({ id: 'fdates', ic: 'calendar', label: 'Dates', value: f.trip === 'round' ? fmtRange(f.depart, f.return) : fmtDateDow(f.depart) })}
        ${field({ id: 'ftravelers', ic: 'user', label: 'Travelers', value: count(f.adults + f.children, 'traveler') })}
        <div class="sw-search"><button class="btn btn-primary btn-lg" data-go>${tr('Search')}</button></div>
      </div>`;
    }

    if (kind === 'cars') {
      const c = getSearch('cars');
      return `<div class="sw-fields cars">
        ${field({ id: 'pickup', ic: 'pin', label: 'Pick-up', value: c.pickup, input: true, placeholder: 'Airport or city' })}
        ${field({ id: 'dropoff', ic: 'pin', label: 'Drop-off', value: c.sameDrop ? tr('Same as pick-up') : c.dropoff, input: !c.sameDrop, placeholder: 'Airport or city' })}
        ${field({ id: 'cstart', ic: 'calendar', label: 'Pick-up date', value: fmtDateDow(c.start), extra: timeSelect('st', c.startTime) })}
        ${field({ id: 'cend', ic: 'calendar', label: 'Drop-off date', value: fmtDateDow(c.end), extra: timeSelect('et', c.endTime) })}
        <div class="sw-search"><button class="btn btn-primary btn-lg" data-go>${tr('Search')}</button></div>
      </div>
      <div class="sw-extra">
        <label class="cb"><input type="checkbox" data-same ${c.sameDrop ? 'checked' : ''}><span class="cb-box"></span><span>${tr('Return to same location')}</span></label>
      </div>`;
    }

    if (kind === 'things') {
      const t = getSearch('things');
      return `<div class="sw-fields things">
        ${field({ id: 'tdest', ic: 'pin', label: 'Where to?', value: t.dest, input: true, placeholder: 'Destination' })}
        ${field({ id: 'tdate', ic: 'calendar', label: 'Date', value: fmtDateDow(t.date) })}
        <div class="sw-search"><button class="btn btn-primary btn-lg" data-go>${tr('Search')}</button></div>
      </div>`;
    }

    if (kind === 'trains') {
      const t = getSearch('trains');
      const cls = TRAIN_CLASSES.find((c) => c.key === t.cls) || TRAIN_CLASSES[0];
      return `<div class="sw-fields cars">
        ${field({ id: 'tnfrom', ic: 'train', label: 'From', value: t.from, input: true, placeholder: 'City or station' })}
        ${field({ id: 'tnto', ic: 'pin', label: 'To', value: t.to, input: true, placeholder: 'City or station' })}
        ${field({ id: 'tndate', ic: 'calendar', label: 'Depart', value: fmtDateDow(t.date) })}
        ${field({ id: 'tnpax', ic: 'user', label: 'Passengers', value: count(t.passengers, 'passenger') })}
        <div class="sw-search"><button class="btn btn-primary btn-lg" data-go>${tr('Search')}</button></div>
      </div>
      <div class="sw-extra"><span class="small muted">${tr('Class')}</span>
        ${classPill('tncls', TRAIN_CLASSES, cls.key)}</div>`;
    }

    if (kind === 'transfers') {
      const t = getSearch('transfers');
      return `${isCompact ? '' : `<div class="sw-triptype">
        ${[['one', 'One way'], ['return', 'Return']].map(([k, l]) => `<label class="cb radio">
          <input type="radio" name="ttrip" value="${k}" ${t.trip === k ? 'checked' : ''}><span class="cb-box"></span><span>${tr(l)}</span></label>`).join('')}
      </div>`}
      <div class="sw-fields cars">
        ${field({ id: 'trfrom', ic: 'planeUp', label: 'Pick-up airport', value: t.from, input: true, placeholder: 'Airport' })}
        ${field({ id: 'trto', ic: 'pin', label: 'Drop-off', value: t.to })}
        ${field({ id: 'trdate', ic: 'calendar', label: 'Pick-up date', value: fmtDateDow(t.date), extra: timeSelect('trt', t.time) })}
        ${field({ id: 'trpax', ic: 'user', label: 'Passengers', value: count(t.passengers, 'passenger') })}
        <div class="sw-search"><button class="btn btn-primary btn-lg" data-go>${tr('Search')}</button></div>
      </div>`;
    }

    // cruises
    const cr = getSearch('cruises');
    return `<div class="sw-fields cruises">
      ${field({ id: 'cregion', ic: 'ship', label: 'Destination', value: cr.dest })}
      ${field({ id: 'cport', ic: 'pin', label: 'Departing from', value: cr.port || tr('Any port') })}
      ${field({ id: 'cmonth', ic: 'calendar', label: 'Departure month', value: monthLabel(cr.month) })}
      <div class="sw-search"><button class="btn btn-primary btn-lg" data-go>${tr('Search')}</button></div>
    </div>`;
  }

  /* Class of travel: the same pill as the time picker, opening the same
     option list every other chooser uses — so cabin and coach class stop
     being the one native dropdown in the product. */
  function classPill(name, options, value) {
    const cur = options.find((o) => o.key === value) || options[0];
    return `<span class="class-pill" role="button" tabindex="0" data-classpick="${name}"
      aria-label="Class: ${esc(cur.label)}">${icon(cur.icon || 'ticket', 15)}<b>${esc(tr(cur.label))}</b>${icon('chevronD', 13)}</span>`;
  }

  function openClassPicker(pill, options, value, onPick) {
    openOptionList(pill, {
      title: tr('Class of travel'),
      selected: value,
      items: options.map((o) => ({
        id: o.key, title: tr(o.label), sub: PLACES ? '' : o.desc || '', icon: o.icon || 'ticket',
      })),
      onPick: (it) => onPick(it.id),
    });
  }

  /* The time picker: our own popover, in our own components — a column of
     half-hour chips, the chosen one held in blue, scrolled into view. */
  function openTimePopover(pill) {
    const name = pill.dataset.timepop;
    const current = +pill.dataset.timeVal;
    const html = `<div class="time-pop">
      <div class="time-pop-hd">${tr('Pick a time')}</div>
      <div class="time-pop-grid">
        ${TIME_OPTS.map((m) => `<button type="button" class="time-opt ${m === current ? 'on' : ''}"
          data-t="${m}" role="option" aria-selected="${m === current}">${fmtTime(m)}</button>`).join('')}
      </div></div>`;

    openPopover(pill, html, {
      width: 236,
      onMount(popEl) {
        popEl.querySelector('.time-opt.on')?.scrollIntoView({ block: 'center' });
        popEl.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
          const val = +b.dataset.t;
          pill.dataset.timeVal = String(val);
          pill.querySelector('b').textContent = fmtTime(val);
          pill.setAttribute('aria-label', `Time: ${fmtTime(val)}`);
          if (name === 'trt') setSearch('transfers', { time: val });
          else setSearch('cars', name === 'st' ? { startTime: val } : { endTime: val });
          closePopover();
        }));
      },
    });
  }

  function timeSelect(name, value) {
    return `<span class="time-pill" role="button" tabindex="0" data-timepop="${name}" data-time-val="${value}"
      aria-label="Time: ${fmtTime(value)}">${icon('clock', 13)}<b>${fmtTime(value)}</b>${icon('chevronD', 12)}</span>`;
  }

  function flexLabel(stay) {
    const f = stay.flexible;
    const nights = f.nights === 1 ? '1 night' : `${f.len} nights`;
    const m = parseISO(f.months[0]);
    return PLACES ? `${tr(FLEX_LENGTHS.find((x) => x.key === f.len)?.label || '')}${tr(', ')}${monthYear(m)}` : `${nights} in ${monthName(m.getMonth()).slice(0, 3)}`;
  }

  function monthLabel(m) {
    const d = parseISO(m) || today();
    return monthYear(d);
  }

  /* ------------------------------------------------------------ binding */
  function bindForm() {
    const body = el.querySelector('[data-sw-body]');
    const fieldEl = (id) => body.querySelector(`[data-field="${id}"]`);

    // Text fields open their autocomplete on click/focus.
    body.querySelectorAll('[data-input-field]').forEach((f) => {
      const id = f.dataset.field;
      const kind = ['from', 'to', 'pickup', 'dropoff', 'origin', 'trfrom'].includes(id) ? 'airport'
        : ['tnfrom', 'tnto'].includes(id) ? 'station' : 'dest';
      const open = (e) => {
        if (e.target.closest('[data-clear]')) return;
        openAC(f, kind, (item) => {
          const input = f.querySelector('input');
          input.value = item.label;
          applyPick(id, item);
        });
      };
      f.addEventListener('click', open);
      f.querySelector('input').addEventListener('focus', (e) => { if (!e.relatedTarget) open(e); });
      f.querySelector('[data-clear]')?.addEventListener('click', (e) => {
        e.stopPropagation();
        f.querySelector('input').value = '';
        f.querySelector('input').focus();
      });
    });

    fieldEl('dates')?.addEventListener('click', () => {
      const stay = getSearch('stays');
      openCalendar(fieldEl('dates'), {
        start: stay.checkin, end: stay.checkout, flexible: stay.flexible,
        onApply: ({ start, end, flexible }) => {
          setSearch('stays', { checkin: start, checkout: end || addDays(start, 1), flexible });
          paint();
        },
      });
    });

    fieldEl('travelers')?.addEventListener('click', () => {
      openTravelers(fieldEl('travelers'), {
        rooms: getSearch('stays').rooms,
        onApply: (rooms) => { setSearch('stays', { rooms }); paint(); },
      });
    });

    fieldEl('fdates')?.addEventListener('click', () => {
      const f = getSearch('flights');
      openCalendar(fieldEl('fdates'), {
        start: f.depart, end: f.trip === 'round' ? f.return : null,
        mode: f.trip === 'round' ? 'range' : 'single', allowFlexible: false,
        onApply: ({ start, end }) => { setSearch('flights', { depart: start, return: end || addDays(start, 4) }); paint(); },
      });
    });

    fieldEl('ftravelers')?.addEventListener('click', () => {
      const f = getSearch('flights');
      openTravelers(fieldEl('ftravelers'), {
        rooms: [{ adults: f.adults, children: Array.from({ length: f.children }, () => 8) }],
        showRooms: false,
        onApply: (rooms) => { setSearch('flights', { adults: rooms[0].adults, children: rooms[0].children.length }); paint(); },
      });
    });

    ['cstart', 'cend'].forEach((id) => fieldEl(id)?.addEventListener('click', (e) => {
      if (e.target.closest('.time-pill, .class-pill')) return;
      const c = getSearch('cars');
      openCalendar(fieldEl(id), {
        start: id === 'cstart' ? c.start : c.end, mode: 'single', allowFlexible: false,
        onApply: ({ start }) => {
          if (id === 'cstart') setSearch('cars', { start, end: start > c.end ? addDays(start, 3) : c.end });
          else setSearch('cars', { end: start < c.start ? addDays(c.start, 1) : start });
          paint();
        },
      });
    }));

    body.querySelectorAll('[data-classpick]').forEach((pill) => pill.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pill.click(); }
    }));

    body.querySelectorAll('[data-timepop]').forEach((pill) => {
      const open = () => openTimePopover(pill);
      pill.addEventListener('click', (e) => { e.stopPropagation(); open(); });
      pill.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(); }
      });
    });
    body.querySelector('[data-same]')?.addEventListener('change', (e) => { setSearch('cars', { sameDrop: e.target.checked }); paint(); });

    fieldEl('tdate')?.addEventListener('click', () => {
      openCalendar(fieldEl('tdate'), {
        start: getSearch('things').date, mode: 'single', allowFlexible: false,
        onApply: ({ start }) => { setSearch('things', { date: start }); paint(); },
      });
    });

    fieldEl('cmonth')?.addEventListener('click', () => {
      openCalendar(fieldEl('cmonth'), {
        start: getSearch('cruises').month, mode: 'single', allowFlexible: false,
        onApply: ({ start }) => { setSearch('cruises', { month: iso(new Date(parseISO(start).getFullYear(), parseISO(start).getMonth(), 1)) }); paint(); },
      });
    });

    fieldEl('trto')?.addEventListener('click', () => {
      const t = getSearch('transfers');
      openOptionList(fieldEl('trto'), {
        title: tr('Drop-off city'), selected: t.toId,
        items: DESTINATIONS.slice(0, 40).map((d) => ({ id: d.id, title: d.city, sub: `${d.region}, ${d.country}`, icon: 'pin' })),
        onPick: (it) => { setSearch('transfers', { to: it.title, toId: it.id }); paint(); },
      });
    });

    fieldEl('trdate')?.addEventListener('click', (e) => {
      if (e.target.closest('.time-pill, [data-time]')) return;
      openCalendar(fieldEl('trdate'), {
        start: getSearch('transfers').date, mode: 'single', allowFlexible: false,
        onApply: ({ start }) => { setSearch('transfers', { date: start }); paint(); },
      });
    });

    fieldEl('trpax')?.addEventListener('click', () => {
      const t = getSearch('transfers');
      openTravelers(fieldEl('trpax'), {
        rooms: [{ adults: t.passengers, children: [] }], showRooms: false,
        onApply: (rooms) => { setSearch('transfers', { passengers: rooms[0].adults }); paint(); },
      });
    });

    fieldEl('tndate')?.addEventListener('click', () => {
      openCalendar(fieldEl('tndate'), {
        start: getSearch('trains').date, mode: 'single', allowFlexible: false,
        onApply: ({ start }) => { setSearch('trains', { date: start }); paint(); },
      });
    });

    fieldEl('tnpax')?.addEventListener('click', () => {
      const t = getSearch('trains');
      openTravelers(fieldEl('tnpax'), {
        rooms: [{ adults: t.passengers, children: [] }], showRooms: false,
        onApply: (rooms) => { setSearch('trains', { passengers: rooms[0].adults + rooms[0].children.length }); paint(); },
      });
    });

    body.querySelector('[data-classpick="tncls"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pill = e.currentTarget;
      openClassPicker(pill, TRAIN_CLASSES, getSearch('trains').cls, (key) => {
        setSearch('trains', { cls: key });
        const c = TRAIN_CLASSES.find((x) => x.key === key);
        pill.querySelector('b').textContent = tr(c.label);
        pill.firstElementChild.outerHTML = icon(c.icon, 15);
        pill.setAttribute('aria-label', `Class: ${c.label}`);
      });
    });

    body.querySelectorAll('input[name="ttrip"]').forEach((r) => r.addEventListener('change', () => {
      setSearch('transfers', { trip: r.value }); paint();
    }));

    fieldEl('cregion')?.addEventListener('click', () => {
      openOptionList(fieldEl('cregion'), {
        title: tr('Where do you want to sail?'),
        selected: getSearch('cruises').dest,
        items: Object.keys(CRUISE_REGIONS).map((k) => ({
          id: k, title: k, icon: 'ship',
          sub: PLACES ? '' : `${CRUISE_REGIONS[k].stops.length} ports, from ${CRUISE_REGIONS[k].ports[0]}`,
        })),
        onPick: (it) => { setSearch('cruises', { dest: it.id, port: '' }); paint(); },
      });
    });

    fieldEl('cport')?.addEventListener('click', () => {
      const c = getSearch('cruises');
      const ports = (CRUISE_REGIONS[c.dest] || CRUISE_REGIONS.Caribbean).ports;
      openOptionList(fieldEl('cport'), {
        title: tr('Departure port'),
        selected: c.port || '',
        items: [
          { id: '', title: tr('Any port'), sub: PLACES ? '' : 'Show every departure', icon: 'globe' },
          ...ports.map((pt) => ({ id: pt, title: pt, sub: `${c.dest} sailings`, icon: 'pin' })),
        ],
        onPick: (it) => { setSearch('cruises', { port: it.id }); paint(); },
      });
    });

    body.querySelectorAll('input[name="trip"]').forEach((r) => r.addEventListener('change', () => { setSearch('flights', { trip: r.value }); paint(); }));
    body.querySelector('[data-classpick="cabin"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pill = e.currentTarget;
      openClassPicker(pill, CABINS, getSearch('flights').cabin, (key) => {
        setSearch('flights', { cabin: key });
        const c = CABINS.find((x) => x.key === key);
        pill.querySelector('b').textContent = tr(c.label);
        pill.firstElementChild.outerHTML = icon(c.icon, 15);
        pill.setAttribute('aria-label', `Class: ${c.label}`);
      });
    });
    body.querySelector('[data-add-flight]')?.addEventListener('change', (e) => setSearch('stays', { addFlight: e.target.checked }));
    body.querySelector('[data-add-car]')?.addEventListener('change', (e) => setSearch('stays', { addCar: e.target.checked }));

    body.querySelector('[data-swap]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const f = getSearch('flights');
      setSearch('flights', { from: f.to, fromId: f.toId, to: f.from, toId: f.fromId });
      paint();
    });

    body.querySelector('[data-go]').addEventListener('click', submit);
    body.querySelectorAll('input[type="text"]').forEach((i) =>
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !document.querySelector('.pop')) submit(); }));
  }

  function applyPick(id, item) {
    if (id === 'dest') setSearch('stays', { dest: item.label, destId: item.raw.id });
    else if (id === 'tdest') setSearch('things', { dest: item.label, destId: item.raw.id });
    else if (id === 'from') setSearch('flights', { from: item.label, fromId: item.id });
    else if (id === 'to') setSearch('flights', { to: item.label, toId: item.id });
    else if (id === 'origin') setSearch('flights', { from: item.label, fromId: item.id });
    else if (id === 'trfrom') setSearch('transfers', { from: item.label, fromId: item.id });
    else if (id === 'tnfrom') setSearch('trains', { from: item.label, fromId: item.id });
    else if (id === 'tnto') setSearch('trains', { to: item.label, toId: item.id });
    else if (id === 'pickup') setSearch('cars', { pickup: item.label, pickupId: item.id });
    else if (id === 'dropoff') setSearch('cars', { dropoff: item.label, dropoffId: item.id });
  }

  /* -------------------------------------------------------------- submit */
  function submit() {
    const body = el.querySelector('[data-sw-body]');
    // Text typed but never picked from the list still resolves.
    const resolveText = (id, kind) => {
      const input = body.querySelector(`[data-field="${id}"] input`);
      if (!input) return;
      if (PLACES && kind !== 'station') {
        const it = PLACES.resolve(kind, input.value);
        if (it) { applyPick(id, it); input.value = it.label; }
        return;
      }
      const items = kind === 'airport' ? searchAirports(input.value, 1)
        : kind === 'station' ? searchStations(input.value, 1) : searchDests(input.value, 1);
      if (!items.length) return;
      const it = kind === 'airport'
        ? { id: items[0].code, label: airportLabel(items[0]), raw: items[0] }
        : kind === 'station'
          ? { id: items[0].code, label: stationLabel(items[0]), raw: items[0] }
          : { id: items[0].id, label: label(items[0]), raw: items[0] };
      applyPick(id, it);
      input.value = it.label;
    };

    if (tab === 'stays' || tab === 'homes' || tab === 'packages') {
      resolveText('dest', 'dest');
      const s = getSearch('stays');
      if (!s.destId) {
        // A cleared field is not an error — it means "you choose". Reuse the
        // last stays search, else start them somewhere popular.
        const last = getState().recentSearches?.find((r) => r.type === 'stay');
        const fallback = last?.href?.match(/dest=([a-z-]+)/)?.[1] || 'los-angeles';
        const d = getDest(fallback);
        if (d) setSearch('stays', { dest: label(d), destId: d.id });
        else { toast(tr('Choose a destination'), 'err'); return; }
      }
      const s2 = getSearch('stays');
      const q = `dest=${s2.destId}&q=${encodeURIComponent(s2.dest)}&checkin=${s.checkin}&checkout=${s.checkout}&rooms=${encRooms(s.rooms)}`;
      pushRecentSearch({ type: 'stay', title: `Stays in ${getDest(s2.destId)?.city || s2.dest}`,
        sub: `${totalGuests(s.rooms)} travelers, ${s.rooms.length} room${s.rooms.length > 1 ? 's' : ''}`,
        dates: `${s2.checkin}|${s2.checkout}`, href: `#/hotels?${q}` });

      if (tab === 'packages') {
        resolveText('origin', 'airport');
        const f = getSearch('flights');
        go(`/packages?from=${f.fromId}&${q}`);
      } else {
        go(`/hotels?${q}${tab === 'homes' ? '&homes=1' : ''}`);
      }
    } else if (tab === 'flights') {
      resolveText('from', 'airport'); resolveText('to', 'airport');
      const f = getSearch('flights');
      if (f.fromId === f.toId) { toast(tr('Origin and destination must differ'), 'err'); return; }
      pushRecentSearch({ type: 'flight', title: `${f.from} → ${f.to}`, sub: `${plural(f.adults + f.children, 'traveler')}`,
        href: `#/flights?from=${f.fromId}&to=${f.toId}&depart=${f.depart}&return=${f.return}&trip=${f.trip}&cabin=${f.cabin}&adults=${f.adults}&children=${f.children}` });
      go(`/flights?from=${f.fromId}&to=${f.toId}&depart=${f.depart}&return=${f.return}&trip=${f.trip}&cabin=${f.cabin}&adults=${f.adults}&children=${f.children}`);
    } else if (tab === 'cars') {
      resolveText('pickup', 'airport');
      if (!getSearch('cars').sameDrop) resolveText('dropoff', 'airport');
      const c = getSearch('cars');
      go(`/cars?loc=${c.pickupId}&drop=${c.sameDrop ? c.pickupId : (c.dropoffId || c.pickupId)}&start=${c.start}&end=${c.end}&st=${c.startTime}&et=${c.endTime}`);
    } else if (tab === 'trains') {
      resolveText('tnfrom', 'station'); resolveText('tnto', 'station');
      const t = getSearch('trains');
      if (t.fromId === t.toId) { toast(tr('Choose two different stations'), 'err'); return; }
      pushRecentSearch({ type: 'train', title: `${t.from} → ${t.to}`, sub: plural(t.passengers, 'passenger'),
        href: `#/trains?from=${t.fromId}&to=${t.toId}&date=${t.date}&cls=${t.cls}&pax=${t.passengers}` });
      go(`/trains?from=${t.fromId}&to=${t.toId}&date=${t.date}&cls=${t.cls}&pax=${t.passengers}`);
    } else if (tab === 'transfers') {
      resolveText('trfrom', 'airport');
      const t = getSearch('transfers');
      go(`/transfers?from=${t.fromId}&to=${t.toId}&date=${t.date}&time=${t.time}&pax=${t.passengers}&trip=${t.trip}`);
    } else if (tab === 'things') {
      resolveText('tdest', 'dest');
      const t = getSearch('things');
      go(`/things?dest=${t.destId}&date=${t.date}`);
    } else {
      const cr = getSearch('cruises');
      go(`/cruises?region=${encodeURIComponent(cr.dest)}&port=${encodeURIComponent(cr.port || '')}&month=${cr.month}`);
    }
    onSearch?.();
  }
}
