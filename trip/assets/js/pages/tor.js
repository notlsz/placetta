/* ==========================================================================
   tor.js — the AI surface, built on KAYAK's ai page pattern.

   What we took from it: a full page rather than a widget, a chat-history
   rail, a vertically centred empty state, one-tap prompt starters that
   submit rather than prefill, a thread that auto-titles itself as a trip,
   a Saved tab beside Planning, the card frame and its CONSTRAINT BREADCRUMB
   rendering the instant the query parses, a cycling status log during the
   wait, follow-up chips that fade in after the answer, and card CTAs whose
   labels carry the actual parameters.

   What we deliberately did not take: KAYAK caps its conversation at 568px
   at every viewport, so at 1920px a thousand pixels sit empty while flight
   cards are crushed. The one advantage a travel site has over a general
   chatbot is showing options side by side. Our thread uses the width.
   ========================================================================== */

import { esc, money } from '../core/util.js';
import { icon, brandMark, sparkMark } from '../core/icons.js';
import { BRAND } from '../ui/header.js';
import { getState } from '../core/store.js';
import { isPreview } from '../core/preview.js';

const KIND_ICON = { stay: 'bed', flight: 'planeUp', train: 'train', transfer: 'car', activity: 'ticket' };

/* Starters span intent types, not just search: retrieval, filtering, open
   planning, judgement and comparison — so the box teaches what it can do.
   None of them are deictic: there is no "are these a good deal?" on an
   empty page where no prices have ever been shown. */
const STARTERS = [
  { icon: '✈️', text: 'Find flights from {origin} to Europe this fall' },
  { icon: '🏨', text: 'A quiet hotel in Tokyo under $250 a night, walkable' },
  { icon: '📅', text: 'Plan a long weekend from {origin} under $1,500' },
  { icon: '💰', text: 'Is October or November cheaper for Barcelona?' },
  { icon: '⚖️', text: 'Compare Lisbon and Porto for a five-night trip' },
  { icon: '💬', text: 'What can you actually do for me?' },
];

/* Three plain lines that rotate while suppliers are polled. Perceived
   progress and a sense of stages, without exposing a reasoning transcript. */
const STATUS = [
  'Reading your request…',
  'Searching every supplier we can reach…',
  'Comparing real prices…',
  'Putting the shortlist together…',
];

const THREADS_KEY = 'tbt.tor.threads';

const loadThreads = () => {
  try { return JSON.parse(localStorage.getItem(THREADS_KEY)) || []; } catch { return []; }
};
const saveThreads = (t) => {
  try { localStorage.setItem(THREADS_KEY, JSON.stringify(t.slice(0, 40))); } catch { /* private mode */ }
};

/* A thread is named after the trip it is about, not "New chat". */
function titleFor(text) {
  const t = text.replace(/\s+/g, ' ').trim();
  const places = t.match(/\b(?:to|in|from)\s+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/g);
  if (places?.length) {
    const names = [...new Set(places.map((p) => p.replace(/^(to|in|from)\s+/i, '')))];
    return names.slice(0, 2).join(' and ');
  }
  return t.length > 38 ? `${t.slice(0, 38)}…` : t || 'New trip';
}

export async function renderTor(root, ctx) {
  document.title = `Ask Tor | ${BRAND.full}`;

  const history = [];
  const saved = [];
  let busy = false;
  let started = false;
  let threads = loadThreads();
  let tab = 'planning';
  let starterOffset = 0;
  const origin = getState().search?.flights?.from?.split('(')[0]?.trim() || 'Los Angeles';

  const starterText = (s) => s.text.replace('{origin}', origin);
  const visibleStarters = () => Array.from({ length: 4 }, (_, i) => STARTERS[(starterOffset + i) % STARTERS.length]);

  root.innerHTML = `<div class="ai">
    <aside class="ai-rail" id="ai-rail">
      <button class="btn btn-neutral btn-sm ai-new" data-new>${icon('plus', 15)} New trip</button>
      <div class="ai-rail-hd">Recent</div>
      <div class="ai-rail-list" id="ai-threads"></div>
    </aside>

    <div class="ai-col">
      <div class="ai-hero" id="ai-hero">
        <div class="center">
          ${sparkMark(40)}
          <h1 class="serif ai-h1">Ask away</h1>
          <p class="text-2 ai-sub">Tell Tor where you want to go and what matters. It searches every supplier we reach,
            compares real prices, and hands back something you can book.</p>
          <button class="ai-geo" data-geo>${icon('pin', 14)} Travelling from <b>${esc(origin)}</b> ${icon('chevronD', 13)}</button>
        </div>
      </div>

      <div class="ai-trip hidden" id="ai-trip">
        <div class="row-between gap-12">
          <div class="grow" style="min-width:0">
            <h2 class="ai-trip-title" id="ai-title">New trip</h2>
            <div class="small muted" id="ai-trip-sub"></div>
          </div>
          <button class="btn-icon" data-rename aria-label="Rename this trip">${icon('sliders', 17)}</button>
        </div>
        <div class="ai-tabs" role="tablist">
          <button class="ai-tab active" data-tab="planning" role="tab" aria-selected="true">Planning</button>
          <button class="ai-tab" data-tab="saved" role="tab" aria-selected="false">Saved <span id="ai-saved-n"></span></button>
        </div>
      </div>

      <div class="ai-thread" id="ai-thread"></div>
      <div class="ai-saved hidden" id="ai-saved"></div>

      <div class="ai-starters" id="ai-starters">
        <div class="row-between mb-8">
          <span class="ai-starters-hd">Getting started</span>
          <button class="btn-icon" data-shuffle aria-label="Show different suggestions">${icon('refresh', 15)}</button>
        </div>
        <div class="ai-starter-row" id="ai-starter-row"></div>
      </div>

      <form class="ai-composer" id="ai-form">
        <textarea class="ai-input" id="ai-input" rows="1" placeholder="Where to next?"
          aria-label="Ask Tor about a trip"></textarea>
        <div class="ai-composer-foot">
          <span class="ai-count" id="ai-count"></span>
          <button class="ai-send" type="submit" aria-label="Send" disabled>${icon('arrowR', 18)}</button>
        </div>
      </form>
      <p class="ai-legal">Tor searches and compares. Booking and payment stay in your hands.</p>
    </div>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const thread = $('#ai-thread');
  const input = $('#ai-input');
  const form = $('#ai-form');
  const sendBtn = $('.ai-send');

  /* ------------------------------------------------------------ starters */
  function paintStarters() {
    $('#ai-starter-row').innerHTML = visibleStarters().map((s) => {
      const t = starterText(s);
      // One tap submits. It does not prefill and wait for a second action.
      return `<button class="ai-starter" data-starter="${esc(t)}" aria-label="Ask: ${esc(t)}">
        <span class="ai-starter-ic" aria-hidden="true">${s.icon}</span><span>${esc(t)}</span></button>`;
    }).join('');
    $('#ai-starter-row').querySelectorAll('[data-starter]')
      .forEach((b) => b.addEventListener('click', () => send(b.dataset.starter)));
  }

  /* --------------------------------------------------------- history rail */
  function paintThreads() {
    const list = $('#ai-threads');
    if (!threads.length) {
      list.innerHTML = '<p class="ai-rail-empty">Trips you plan here are kept in this browser.</p>';
      return;
    }
    list.innerHTML = threads.map((t, i) => `<button class="ai-rail-item" data-thread="${i}">
      <b>${esc(t.title)}</b><span>${esc(t.sub || '')}</span></button>`).join('');
    list.querySelectorAll('[data-thread]').forEach((b) => b.addEventListener('click', () => {
      const t = threads[+b.dataset.thread];
      if (t?.first) { reset(); send(t.first); }
    }));
  }

  /* ---------------------------------------------------------------- turns */
  function turn(role, html, cls = '') {
    const el = document.createElement('article');
    el.className = `ai-turn ${role} ${cls}`;
    el.innerHTML = html;
    thread.appendChild(el);
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return el;
  }

  /* The constraint breadcrumb: the parsed request echoed back as a filter
     chain, so a wrong read is obvious before the inventory gets blamed. */
  function breadcrumb(trace, text) {
    const bits = [];
    const money$ = text.match(/\$\s?([\d,]+)/);
    if (money$) bits.push(`Under $${money$[1]}`);
    const pax = text.match(/\b(\d+)\s*(?:people|travell?ers|adults|of us)\b/i);
    if (pax) bits.push(`${pax[1]} travellers`);
    const nights = text.match(/\b(\d+)\s*(?:nights?|days?)\b/i);
    if (nights) bits.push(`${nights[1]} nights`);
    (trace || []).forEach((t) => bits.push(t.tool.replace(/_/g, ' ')));
    return bits.length
      ? `<div class="ai-crumbs">${bits.map((b) => `<span class="ai-crumb">${esc(b)}</span>`).join('')}</div>`
      : '';
  }

  /* The card frame renders before the data exists: header, title and the
     breadcrumb appear at once, so the wait is spent verifying the read
     rather than watching a spinner. */
  function skeletonCard(text) {
    return `<div class="ai-card pending">
      <div class="ai-card-hd">
        <b>Searching for you</b>
        <span class="ai-card-sub">${esc(text.length > 74 ? `${text.slice(0, 74)}…` : text)}</span>
      </div>
      <div class="ai-progress"><i></i></div>
      <div class="ai-skel"><span></span><span></span><span></span></div>
      <div class="ai-status" id="ai-status">${esc(STATUS[0])}</div>
    </div>`;
  }

  function planCard(plan, out, text) {
    const items = plan.items || [];
    return `<div class="ai-card">
      <div class="ai-card-hd">
        <b>${esc(plan.title || 'Your options')}</b>
        <span class="ai-card-sub">${esc(`${items.length} option${items.length === 1 ? '' : 's'} from live suppliers`)}</span>
        ${breadcrumb(out.trace, text)}
      </div>
      <div class="ai-card-body">
        ${items.map((it, i) => `<div class="ai-opt ${it.pick ? 'pick' : ''}">
          <span class="ai-opt-ic">${icon(KIND_ICON[it.kind] || 'pin', 18)}</span>
          <span class="grow" style="min-width:0">
            <b>${esc(it.title)}</b>${it.pick ? '<span class="chip chip-blue" style="margin-left:8px">Tor’s pick</span>' : ''}
            <span class="small muted" style="display:block">${esc(it.detail || '')}</span>
          </span>
          <span class="right nowrap">
            ${it.price != null ? `<b>${it.currency && it.currency !== 'USD' ? `${esc(it.currency)} ${Math.round(it.price).toLocaleString()}` : money(it.price)}</b>` : ''}
          </span>
          <span class="ai-opt-go">
            <button class="btn btn-neutral btn-xs" data-save="${i}">Save</button>
            <a class="btn btn-neutral btn-xs" href="${esc(it.link || '#/')}">Open</a>
          </span>
        </div>`).join('')}
      </div>
      ${items[0]?.link ? `<a class="ai-cta" href="${esc(items[0].link)}">
        ${icon('search', 16)} ${esc(plan.cta || `See all ${items.length} on the results page`)}</a>` : ''}
    </div>`;
  }

  /* Follow-ups relax exactly one variable each, so a dead end becomes a
     branch rather than a wall. */
  function followups(out, text) {
    const chips = [];
    if (/\$\s?[\d,]+/.test(text)) chips.push('Raise the budget by 20%');
    if (/nonstop|direct/i.test(text)) chips.push('Allow one stop');
    chips.push('Try flexible dates');
    if (out.plan?.items?.length) chips.push('Show me cheaper options');
    chips.push('Why did you pick that one?');
    return `<div class="ai-follow" role="group" aria-label="Follow-up suggestions">
      ${chips.slice(0, 4).map((c) => `<button class="ai-followup" data-follow="${esc(c)}">${icon('arrowR', 12)}${esc(c)}</button>`).join('')}
    </div>`;
  }

  function reset() {
    history.length = 0;
    thread.innerHTML = '';
    started = false;
    $('#ai-hero').classList.remove('hidden');
    $('#ai-trip').classList.add('hidden');
    root.querySelector('.ai').classList.remove('started');
    input.placeholder = 'Where to next?';
    $('#ai-starters').classList.remove('hidden');
  }

  /* ----------------------------------------------------------------- send */
  async function send(text) {
    if (busy || !text.trim()) return;
    busy = true;

    if (!started) {
      started = true;
      $('#ai-hero').classList.add('hidden');
      $('#ai-trip').classList.remove('hidden');
      root.querySelector('.ai').classList.add('started');
      // The thread names itself after the trip, and keeps that name.
      const title = titleFor(text);
      $('#ai-title').textContent = title;
      $('#ai-trip-sub').textContent = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      threads = [{ title, sub: 'Just now', first: text }, ...threads];
      saveThreads(threads);
      paintThreads();
      input.placeholder = 'Ask a follow-up…';
    }
    $('#ai-starters').classList.add('hidden');

    history.push({ role: 'user', content: text });
    turn('user', `<div class="ai-bubble">${esc(text)}</div>`);
    input.value = '';
    autosize();
    updateSend();

    const pending = turn('assistant', skeletonCard(text));
    document.title = `Finding options | ${BRAND.full}`;
    let i = 0;
    const tick = setInterval(() => {
      i = Math.min(i + 1, STATUS.length - 1);
      const s = pending.querySelector('#ai-status');
      if (s) s.textContent = STATUS[i];
    }, 2600);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      const out = await res.json();
      clearInterval(tick);
      pending.remove();
      document.title = `Ask Tor | ${BRAND.full}`;

      if (out.error) {
        turn('assistant', `<div class="ai-prose">Something went wrong on my side: ${esc(out.message || out.error)}. Try again?</div>`);
        history.pop();
        return;
      }
      history.push({ role: 'assistant', content: out.reply || '' });

      const prose = esc(out.reply || '')
        .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
        .replace(/\n/g, '<br>');
      const el = turn('assistant', `
        <div class="ai-prose">${prose}</div>
        ${out.plan ? planCard(out.plan, out, text) : ''}
        <div class="ai-feed">
          <button class="btn-icon" data-vote="up" aria-label="Good answer">${icon('check', 15)}</button>
          <button class="btn-icon" data-vote="down" aria-label="Poor answer">${icon('x', 15)}</button>
        </div>`);

      // Chips arrive after the answer, so they do not compete with it.
      setTimeout(() => {
        const f = document.createElement('div');
        f.innerHTML = followups(out, text);
        el.appendChild(f.firstElementChild);
        el.querySelectorAll('[data-follow]').forEach((b) => b.addEventListener('click', () => send(b.dataset.follow)));
        requestAnimationFrame(() => el.querySelector('.ai-follow')?.classList.add('in'));
      }, 420);

      el.querySelectorAll('[data-save]').forEach((b) => b.addEventListener('click', () => {
        const it = out.plan?.items?.[+b.dataset.save];
        if (!it) return;
        saved.push(it);
        b.textContent = 'Saved';
        b.disabled = true;
        $('#ai-saved-n').textContent = saved.length ? `${saved.length}` : '';
        paintSaved();
      }));
      el.querySelectorAll('[data-vote]').forEach((b) => b.addEventListener('click', () => {
        el.querySelectorAll('[data-vote]').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
      }));
    } catch {
      clearInterval(tick);
      pending.remove();
      turn('assistant', isPreview()
        ? '<div class="ai-prose">Tor plans with live suppliers, and this preview has none connected yet. You can still look around with the search on the <a href="#/">home page</a>.</div>'
        : '<div class="ai-prose">I could not reach the server. Is it running?</div>');
      history.pop();
    } finally {
      busy = false;
      input.focus();
    }
  }

  function paintSaved() {
    const el = $('#ai-saved');
    el.innerHTML = saved.length
      ? `<div class="ai-card"><div class="ai-card-hd"><b>Saved options</b>
          <span class="ai-card-sub">Pulled out of the conversation so they do not scroll away</span></div>
        <div class="ai-card-body">${saved.map((it) => `<div class="ai-opt">
          <span class="ai-opt-ic">${icon(KIND_ICON[it.kind] || 'pin', 18)}</span>
          <span class="grow" style="min-width:0"><b>${esc(it.title)}</b>
            <span class="small muted" style="display:block">${esc(it.detail || '')}</span></span>
          ${it.price != null ? `<b>${money(it.price)}</b>` : ''}
          <span class="ai-opt-go"><a class="btn btn-neutral btn-xs" href="${esc(it.link || '#/')}">Open</a></span>
        </div>`).join('')}</div></div>`
      : '<p class="ai-rail-empty">Nothing saved yet. Save an option from the conversation and it lands here.</p>';
  }

  /* ------------------------------------------------------------ composer */
  function autosize() {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
  }
  function updateSend() {
    const n = input.value.trim().length;
    sendBtn.disabled = !n || busy;
    $('#ai-count').textContent = n > 0 ? `${input.value.length}` : '';
  }
  input.addEventListener('input', () => { autosize(); updateSend(); });
  input.addEventListener('keydown', (e) => {
    // Enter sends. KAYAK's does not, reliably, and it is the first thing
    // every tester tries.
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });

  root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    root.querySelectorAll('[data-tab]').forEach((x) => {
      const on = x.dataset.tab === tab;
      x.classList.toggle('active', on);
      x.setAttribute('aria-selected', String(on));
    });
    thread.classList.toggle('hidden', tab !== 'planning');
    $('#ai-saved').classList.toggle('hidden', tab !== 'saved');
    if (tab === 'saved') paintSaved();
  }));

  $('[data-shuffle]').addEventListener('click', () => { starterOffset += 4; paintStarters(); });
  $('[data-new]').addEventListener('click', reset);
  $('[data-rename]').addEventListener('click', () => {
    const el = $('#ai-title');
    el.contentEditable = 'true';
    el.focus();
    document.execCommand?.('selectAll', false, null);
    el.addEventListener('blur', () => { el.contentEditable = 'false'; }, { once: true });
  });

  paintStarters();
  paintThreads();
  updateSend();

  const q = ctx.query?.q;
  if (q) send(q);
  else input.focus();
}
