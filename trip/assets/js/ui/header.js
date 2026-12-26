/* ==========================================================================
   header.js, global navigation, account menu, display settings
   ========================================================================== */

import { $, esc, money, initials, num } from '../core/util.js';
import { icon, brandMark, flag, sparkMark } from '../core/icons.js';
import { CURRENCIES } from '../core/util.js';
import { t as tr } from '../core/i18n.js';
import {
  getState, subscribe, signOut, tier, nextTier, tripElements, setSettings, REGIONS, LANGS, TIERS,
} from '../core/store.js';
import { openPopover, closePopover, openModal, toast, openOptionList } from './overlays.js';
import { apiHealth } from '../data/providers.js';
import { go } from '../core/router.js';
import { previewStripHTML } from '../core/preview.js';

export const BRAND = { name: 'Trip', by: 'by Tor', full: 'Trip by Tor', rewards: 'Tor Rewards', cash: 'TorCash' };

const NAV = [
  { group: 'Book a trip', items: [
    { label: 'Stays', desc: 'Hotels, homes and more', icon: 'bed', href: '#/' },
    { label: 'Flights', desc: 'Search 400+ airlines', icon: 'plane', href: '#/flights' },
    { label: 'Cars', desc: 'Rentals in 60,000 locations', icon: 'car', href: '#/cars' },
    { label: 'Trains', desc: 'City centre to city centre', icon: 'train', href: '#/trains' },
    { label: 'Airport taxis', desc: 'Fixed-price private transfers', icon: 'taxi', href: '#/transfers' },
  ] },
  { group: 'Plan', items: [
    { label: 'Packages', desc: 'Bundle and save up to 30%', icon: 'suitcase', href: '#/packages' },
    { label: 'Things to do', desc: 'Tours, tickets and activities', icon: 'ticket', href: '#/things' },
    { label: 'Cruises', desc: 'Sailings worldwide', icon: 'ship', href: '#/cruises' },
  ] },
  { group: 'More', items: [
    { label: 'What you are owed', desc: 'Delayed, cancelled or bumped? Claim it', icon: 'shield', href: '#/owed' },
    { label: 'Revenue', desc: 'What the platform earned, per booking', icon: 'card', href: '#/revenue' },
    { label: 'Deals', desc: "Today's best offers", icon: 'tag', href: '#/deals' },
    { label: 'List your property', desc: 'Reach travellers worldwide', icon: 'building', href: '#/list-property' },
    { label: 'Support', desc: 'Help with a booking, 24/7', icon: 'chat', href: '#/support' },
    { label: 'Rewards', desc: `Earn ${BRAND.cash} on every booking`, icon: 'key', href: '#/rewards' },
    { label: 'Tor Plus', desc: 'Member prices and extra cashback', icon: 'crown', href: '#/membership' },
    { label: 'Travel guides', desc: 'Ideas for your next trip', icon: 'compass', href: '#/guides' },
  ] },
];

/* ------------------------------------------------------------- rendering */
export function renderHeader() {
  const s = getState();
  const t = tier();
  const root = $('#header-root');
  const user = s.user;

  root.innerHTML = `${previewStripHTML()}<header class="hdr">
    <div class="page-wide hdr-inner">
      <a class="brand" href="#/" aria-label="${BRAND.full} home">
        ${brandMark(30)}
        <span class="brand-name">${BRAND.name}<em>${BRAND.by}</em></span>
      </a>

      <button class="hdr-btn" data-menu="shop" aria-expanded="false" aria-haspopup="true">
        ${tr('Shop travel')} ${icon('chevronD', 16)}
      </button>

      <span class="hdr-spacer"></span>

      <a class="hdr-btn tor-link" href="#/tor" title="Tor AI, plan a trip in plain words">${sparkMark(16)}<span class="tor-label">Tor AI</span></a>
      <a class="hdr-btn" href="#/trips">${tr('Trips')}</a>

      <button class="hdr-btn hdr-globe" data-action="display" aria-haspopup="dialog" aria-label="Region, language and currency">
        ${s.settings.currency}&nbsp;${flag(s.settings.region)}
      </button>

      <span class="hdr-icon-wrap">
        <a class="hdr-iconbtn" href="#/messages" aria-label="Messages">${icon('chat', 19)}</a>
        ${s.messages ? `<span class="hdr-count">${s.messages}</span>` : ''}
      </span>

      ${user ? `
        <button class="hdr-acct tier-${t.key}" data-menu="account" aria-expanded="false" aria-haspopup="true"
          title="${esc(user.name)}, ${t.name} tier">
          <span class="hdr-avatar">${esc(initials(user.name))}</span>
        </button>` : `
        <a class="hdr-btn" href="#/signin"><span class="b" style="color:var(--blue)">${tr('Sign in')}</span></a>`}
    </div>
  </header>`;

  root.querySelector('[data-menu="shop"]').addEventListener('click', (e) => openShop(e.currentTarget));
  root.querySelector('[data-action="display"]').addEventListener('click', openDisplaySettings);
  root.querySelector('[data-menu="account"]')?.addEventListener('click', (e) => openAccount(e.currentTarget));
}

/* ------------------------------------------------------------ shop menu */
function openShop(anchor) {
  openPopover(anchor, `<div class="mega">
    ${NAV.map((g) => `<div>
      <div class="ac-group-title">${esc(g.group)}</div>
      ${g.items.map((i) => `<a class="mega-item" href="${i.href}">
        ${icon(i.icon, 22)}<span><b>${esc(i.label)}</b><span>${esc(i.desc)}</span></span></a>`).join('')}
    </div>`).join('')}
  </div>`, {
    width: 700, fixed: true,
    onMount(el) { el.querySelectorAll('a').forEach((a) => a.addEventListener('click', closePopover)); },
  });
}

/* --------------------------------------------------------- account menu */
function ringHTML(pct) {
  const R = 18, C = 2 * Math.PI * R;
  return `<svg class="ring" viewBox="0 0 44 44" aria-hidden="true">
    <circle cx="22" cy="22" r="${R}" fill="none" stroke="#e2e8f0" stroke-width="4"/>
    <circle cx="22" cy="22" r="${R}" fill="none" stroke="var(--blue)" stroke-width="4"
      stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" stroke-linecap="round"
      transform="rotate(-90 22 22)"/>
  </svg>`;
}

function openAccount(anchor) {
  const s = getState();
  const t = tier(), nt = nextTier(), n = tripElements();
  const need = nt ? nt.min : t.min;
  const pct = nt ? Math.min(1, n / nt.min) : 1;

  openPopover(anchor, `<div class="acct">
    <div class="acct-top">
      <div>
        <h2 style="font-size:20px">Hi, ${esc(s.user.name.split(' ')[0])}</h2>
        <div class="small muted">${esc(s.user.email)}</div>
      </div>
      <span class="acct-tier ${t.key}">${t.name}</span>
    </div>

    <div class="acct-cash">
      <div class="small row gap-6">${BRAND.cash} ${icon('info', 15)}</div>
      <b>${money(s.user.cash || 0, { cents: true })}</b>
    </div>

    <div class="acct-progress">
      ${ringHTML(pct)}
      <div>
        <a href="#/rewards" data-close-pop>View rewards activity</a>
        <div class="small muted">${nt ? `${n} of ${need} trip elements to unlock ${nt.name}` : `You have reached ${t.name}, our top tier`}</div>
      </div>
      ${icon('chevronR', 18)}
    </div>

    <button class="acct-promo" data-nav="#/rewards">
      <span style="flex:none">${icon('card', 28)}</span>
      <span style="flex:1">
        <b style="display:block;font-size:14px">Earn up to ${money(350)} in ${BRAND.cash}</b>
        <span class="xs muted">Terms apply.</span>
      </span>
      ${icon('chevronR', 18)}
    </button>

    <div class="acct-links">
      <a href="#/trips" data-close-pop>Trips</a>
      <a href="#/account" data-close-pop>Account</a>
      <a href="#/favorites" data-close-pop>List of favorites</a>
      <a href="#/rewards" data-close-pop>Discover ${BRAND.rewards}</a>
      <a href="#/support" data-close-pop>Feedback</a>
      <hr class="divider" style="margin:8px 0">
      <button data-signout>Sign out</button>
    </div>
  </div>`, {
    align: 'right', fixed: true,
    onMount(el) {
      el.querySelectorAll('[data-close-pop]').forEach((a) => a.addEventListener('click', closePopover));
      el.querySelector('[data-nav]')?.addEventListener('click', (e) => { closePopover(); go(e.currentTarget.dataset.nav); });
      el.querySelector('[data-signout]').addEventListener('click', () => {
        closePopover(); signOut(); toast('You are signed out'); go('/');
      });
    },
  });
}

/* ----------------------------------------------------- display settings */
const CURRENCY_NAMES = {
  USD: 'US Dollar', EUR: 'Euro', GBP: 'British Pound', CAD: 'Canadian Dollar',
  AUD: 'Australian Dollar', NZD: 'New Zealand Dollar', JPY: 'Japanese Yen',
  CNY: 'Chinese Yuan', HKD: 'Hong Kong Dollar', TWD: 'New Taiwan Dollar',
  KRW: 'South Korean Won', SGD: 'Singapore Dollar', MYR: 'Malaysian Ringgit',
  THB: 'Thai Baht', VND: 'Vietnamese Dong', IDR: 'Indonesian Rupiah',
  PHP: 'Philippine Peso', INR: 'Indian Rupee',
  SAR: 'Saudi Riyal', AED: 'UAE Dirham', QAR: 'Qatari Riyal',
  KWD: 'Kuwaiti Dinar', BHD: 'Bahraini Dinar', OMR: 'Omani Rial',
  JOD: 'Jordanian Dinar', EGP: 'Egyptian Pound', ILS: 'Israeli New Shekel',
  TRY: 'Turkish Lira', CHF: 'Swiss Franc', SEK: 'Swedish Krona',
  NOK: 'Norwegian Krone', DKK: 'Danish Krone', ISK: 'Icelandic Krona',
  PLN: 'Polish Zloty', CZK: 'Czech Koruna', HUF: 'Hungarian Forint',
  RON: 'Romanian Leu', BGN: 'Bulgarian Lev', UAH: 'Ukrainian Hryvnia',
  MXN: 'Mexican Peso', BRL: 'Brazilian Real', ARS: 'Argentine Peso',
  CLP: 'Chilean Peso', COP: 'Colombian Peso', PEN: 'Peruvian Sol',
  ZAR: 'South African Rand',
};

/** A read-only field that opens a dropdown, matching the search widget. */
function pickerField(id, label, value, art) {
  return `<button type="button" class="field" data-pick="${id}">
    ${art || ''}
    <span class="field-body">
      <span class="field-label">${esc(label)}</span>
      <span class="field-value">${esc(value)}</span>
    </span>
    ${icon('chevronD', 20)}
  </button>`;
}

export function openDisplaySettings() {
  const s = getState();
  // Draft state — nothing applies until Save.
  let region = s.settings.region;
  let lang = s.settings.lang;
  let currency = s.settings.currency;
  let dataSource = s.settings.dataSource || 'live';

  openModal({
    title: 'Display settings',
    body: `
      <div class="notice notice-warn mb-16">${icon('alert', 18)}
        <div><b>Changing your region could change your rewards program.</b>
        <div class="small mt-4">To stay with your current rewards program keep your region the same.</div></div>
      </div>
      <div class="col gap-12" id="ds-fields"></div>`,
    footer: `<button class="btn btn-primary btn-block" data-save>Save</button>`,
    onMount(el, close) {
      const wrap = el.querySelector('#ds-fields');

      const paint = () => {
        wrap.innerHTML = [
          pickerField('region', 'Region', REGIONS[region]?.label || region, flag(region)),
          pickerField('lang', 'Language', LANGS[lang] || lang, icon('globe', 20)),
          pickerField('cur', 'Currency', CURRENCIES[currency]?.label || currency, icon('tag', 20)),
          pickerField('src', 'Inventory', dataSource === 'live' ? 'Live supplier' : 'Generated catalogue', icon('refresh', 20)),
          `<p class="xs muted" id="ds-src-note" style="margin-top:-4px"></p>`,
        ].join('');
        bind();
        describeSuppliers();
      };

      /* Say plainly which suppliers are actually usable right now. */
      async function describeSuppliers() {
        const note = wrap.querySelector('#ds-src-note');
        if (!note) return;
        const h = await apiHealth();
        if (h.offline) {
          note.textContent = 'Live inventory needs the app served by its Node server; this build has no API.';
          return;
        }
        const ready = (h.providers || []).filter((p) => p.configured);
        note.textContent = ready.length
          ? `Live supplier${ready.length > 1 ? 's' : ''}: ${ready.map((p) => p.label).join(', ')}.`
          : 'No supplier credentials configured, add them to .env to enable live inventory.';
      }

      const bind = () => {
        wrap.querySelector('[data-pick="region"]').addEventListener('click', (e) => {
          openOptionList(e.currentTarget, {
            title: 'Region', selected: region, fixed: true,
            items: Object.entries(REGIONS).map(([k, v]) => ({
              id: k, title: v.label, sub: `${v.currency}, ${LANGS[v.lang] || v.lang}`, art: flag(k),
            })),
            onPick: (it) => {
              region = it.id;
              // Region drives the sensible default currency and language.
              const r = REGIONS[region];
              if (r) { currency = r.currency; if (LANGS[r.lang]) lang = r.lang; }
              paint();
            },
          });
        });

        wrap.querySelector('[data-pick="lang"]').addEventListener('click', (e) => {
          openOptionList(e.currentTarget, {
            title: 'Language', selected: lang, fixed: true,
            items: Object.entries(LANGS).map(([k, v]) => ({ id: k, title: v, sub: k.toUpperCase(), icon: 'globe' })),
            onPick: (it) => { lang = it.id; paint(); },
          });
        });

        wrap.querySelector('[data-pick="src"]').addEventListener('click', async (e) => {
          // currentTarget is cleared once dispatch ends, so capture it before awaiting.
          const anchor = e.currentTarget;
          const h = await apiHealth();
          const ready = (h.providers || []).filter((p) => p.configured);
          openOptionList(anchor, {
            title: 'Where listings come from', selected: dataSource, fixed: true,
            items: [
              { id: 'generated', title: 'Generated catalogue', sub: 'Deterministic sample data, always available', icon: 'grid' },
              {
                id: 'live',
                title: 'Live supplier',
                sub: h.offline ? 'Unavailable, no API server'
                  : ready.length ? `Via ${ready.map((p) => p.label).join(', ')}`
                  : 'Unavailable, no credentials in .env',
                icon: 'refresh',
              },
            ],
            onPick: (it) => {
              if (it.id === 'live' && (h.offline || !ready.length)) {
                toast(h.offline ? 'Live inventory needs the Node server' : 'Add supplier credentials to .env first', 'err');
                return;
              }
              dataSource = it.id;
              paint();
            },
          });
        });

        wrap.querySelector('[data-pick="cur"]').addEventListener('click', (e) => {
          openOptionList(e.currentTarget, {
            title: 'Currency', selected: currency, fixed: true,
            items: Object.entries(CURRENCIES).map(([k, v]) => ({
              id: k, title: v.label, sub: CURRENCY_NAMES[k] || k, icon: 'tag',
            })),
            onPick: (it) => { currency = it.id; paint(); },
          });
        });
      };

      paint();

      el.querySelector('[data-save]').addEventListener('click', () => {
        setSettings({ region, lang, currency, dataSource, dataSourceChosen: true });
        close();
        toast(`Now showing prices in ${currency}`);
        window.dispatchEvent(new CustomEvent('app:rerender'));
      });
    },
  });
}

/* Re-render the header whenever anything it displays changes. */
subscribe((_, reason) => {
  if (['auth', 'settings', 'bookings', 'reset'].includes(reason)) renderHeader();
});
