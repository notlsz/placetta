/* ==========================================================================
   account.js, sign in, account, rewards, favourites
   ========================================================================== */

import { esc, money, plural, fmtDate, initials } from '../core/util.js';
import { icon, tabIcon, brandMark, payMark, sparkMark } from '../core/icons.js';
import { torCard } from '../core/img.js';
import {
  getState, signIn, signOut, updateUser, tier, nextTier, tripElements, TIERS,
  toggleFavorite, resetAll, bookingsByBucket, removeAlert,
} from '../core/store.js';
import { emptyState } from '../ui/components.js';
import { getHotels, quote } from '../data/hotels.js';
import { searchFlights } from '../data/flights.js';
import { toast, confirmDialog, openModal } from '../ui/overlays.js';
import { openDisplaySettings, BRAND } from '../ui/header.js';
import {
  backendConfig, hasSupabase, signUp, signInWithPassword, signInWithGoogle,
  completeOAuthRedirect, signOutEverywhere,
} from '../core/backend.js';
import { go } from '../core/router.js';

/* ------------------------------------------------------------- sign in */
/** Google's mark, drawn rather than fetched, so the button renders offline. */
const googleMark = () => `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
  <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-2.8-.4-4H24v7.3h12.1c-.2 2-1.6 5-4.5 7l6.9 5.4c4.1-3.8 6.6-9.4 6.6-15.7z"/>
  <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-6.9-5.4c-1.8 1.3-4.3 2.2-7.6 2.2-5.8 0-10.7-3.8-12.5-9.7l-7 5.4C7.9 40.8 15.4 46 24 46z"/>
  <path fill="#FBBC05" d="M11.5 27.8c-.5-1.4-.7-2.9-.7-4.4s.3-3 .7-4.4l-7-5.4C2.9 16.6 2 20.2 2 24s.9 7.4 2.5 10.5l7-6.7z"/>
  <path fill="#EA4335" d="M24 9.9c4.1 0 6.9 1.8 8.5 3.3l6.2-6C34.9 3.7 29.9 1.5 24 1.5 15.4 1.5 7.9 6.7 4.5 13.5l7 5.4C13.3 13 18.2 9.9 24 9.9z"/>
</svg>`;

/** The return leg of a Google sign-in. */
export async function renderAuthCallback(root, ctx) {
  root.innerHTML = `<div class="page auth-wrap"><div class="auth-card center">
    <h1 style="font-size:20px">Finishing sign-in…</h1>
    <p class="text-2 mt-4">One moment while we complete the handshake.</p>
  </div></div>`;
  try {
    const user = await completeOAuthRedirect();
    toast(user ? `Welcome, ${String(user.user_metadata?.full_name || user.email || '').split(' ')[0]}` : 'Signed in');
  } catch (e) {
    toast(`Sign-in failed: ${e.message}`, 'err');
  }
  go(ctx.query.next || '/');
}

export async function renderSignIn(root, ctx) {
  const next = ctx.query.next || '/';
  await backendConfig();
  const supa = hasSupabase();
  let mode = ctx.query.mode === 'signup' ? 'signup' : 'signin';

  const paint = () => {
    root.innerHTML = `<div class="page auth-wrap">
      <div class="auth-card">
        <div class="auth-hd">
          <h1>${mode === 'signup' ? 'Welcome to ' + esc(BRAND.full) : 'Welcome back'}</h1>
          <p>${mode === 'signup'
            ? `Create an account to earn ${esc(BRAND.cash)} on every booking and keep your trips in one place.`
            : `Sign in to see your trips, your saved places and your ${esc(BRAND.cash)} balance.`}</p>
        </div>
        ${supa ? '' : `<div class="notice notice-info mb-16">${icon('info', 18)}
          <div class="small">No backend configured, so this creates a profile in this browser only.
            Add Supabase credentials to <b>.env</b> for real accounts and Google sign-in.</div></div>`}

        <button class="btn btn-neutral btn-block" data-google ${supa ? '' : 'disabled'}>
          ${googleMark()} Continue with Google
        </button>

        <div class="row gap-12 mt-16 mb-16"><hr class="divider grow"><span class="small muted">or</span><hr class="divider grow"></div>

        ${mode === 'signup' ? `<label class="lbl" for="si-name">Your name</label>
        <input class="input mb-16" id="si-name" placeholder="Jimmy Tor" autocomplete="name">` : ''}

        <label class="lbl" for="si-email">Email address</label>
        <input class="input mb-16" id="si-email" type="email" placeholder="you@example.com" autocomplete="email">

        ${supa ? `<label class="lbl" for="si-pass">Password</label>
        <input class="input mb-8" id="si-pass" type="password" placeholder="At least 6 characters"
          autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}">
        <p class="hint mb-16">Handled by Supabase Auth, this app never sees or stores your password.</p>` : ''}

        <button class="btn btn-primary btn-block btn-lg" data-submit>${mode === 'signup' ? 'Create account' : 'Continue'}</button>
        <p class="small center mt-16">
          ${mode === 'signup' ? 'Already have an account?' : 'New here?'}
          <button class="link-btn" data-toggle>${mode === 'signup' ? 'Sign in' : 'Create one'}</button>
        </p>

        ${supa ? '' : `<button class="btn btn-neutral btn-block mt-16" data-guest>${sparkMark(18)} Continue as guest</button>`}
      </div>

      <ul class="auth-perks">
        ${[['key', `Earn ${esc(BRAND.cash)} on every booking`, 'At least 2% back, no fee to earn it, no expiry date.'],
           ['tag', 'See member prices', 'Signed-in travellers get reduced rates on thousands of properties.'],
           ['shield', 'Keep every trip together', 'Itineraries, saved places and price alerts in one account.']]
          .map(([ic, h, p2]) => `<li>${tabIcon(ic)}<div><b>${h}</b><span>${esc(p2)}</span></div></li>`).join('')}
      </ul>

      <p class="xs muted center mt-24">By continuing you agree to the <a href="#/legal/terms">Terms of use</a> and
        <a href="#/legal/privacy">Privacy statement</a>.</p>
    </div>`;
    bind();
  };

  const bind = () => {
    root.querySelector('[data-toggle]').addEventListener('click', () => {
      mode = mode === 'signup' ? 'signin' : 'signup';
      paint();
    });

    root.querySelector('[data-google]').addEventListener('click', () => {
      try { signInWithGoogle({ next }); } catch (e) { toast(e.message, 'err'); }
    });

    root.querySelector('[data-guest]')?.addEventListener('click', () => {
      signIn({ email: 'guest@tripbytor.app', name: 'Guest Traveller' });
      toast('Welcome, Jimmy');
      go(next);
    });

    root.querySelector('[data-submit]').addEventListener('click', async (e) => {
      const email = root.querySelector('#si-email').value.trim();
      const pass = root.querySelector('#si-pass')?.value || '';
      const name = root.querySelector('#si-name')?.value.trim() || '';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        root.querySelector('#si-email').classList.add('err');
        toast('Enter a valid email address', 'err');
        return;
      }
      if (supa && pass.length < 6) {
        root.querySelector('#si-pass').classList.add('err');
        toast('Passwords need at least 6 characters', 'err');
        return;
      }

      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = mode === 'signup' ? 'Creating account…' : 'Signing in…';
      try {
        const out = mode === 'signup'
          ? await signUp({ email, password: pass, name })
          : await signInWithPassword({ email, password: pass });

        if (out.pendingConfirmation) {
          toast('Check your email to confirm your account');
          btn.disabled = false;
          btn.textContent = 'Create account';
          return;
        }
        toast(`Welcome, ${String(getState().user?.name || email).split(' ')[0]}`);
        go(next);
      } catch (err) {
        toast(err.message, 'err');
        btn.disabled = false;
        btn.textContent = mode === 'signup' ? 'Create account' : 'Continue';
      }
    });
  };

  paint();
  document.title = `${mode === 'signup' ? 'Create account' : 'Sign in'} | ${BRAND.full}`;
}

/* ------------------------------------------------------------- account */
const SIDE = [
  ['#/account', 'Profile'],
  ['#/trips', 'Trips'],
  ['#/favorites', 'Favorites'],
  ['#/alerts', 'Price alerts'],
  ['#/rewards', BRAND.rewards],
  ['#/support', 'Help & support'],
];

function sideNav(active) {
  return `<nav class="side-nav">${SIDE.map(([h, l]) =>
    `<a href="${h}" class="${h === active ? 'on' : ''}">${esc(l)}</a>`).join('')}</nav>`;
}

export async function renderAccount(root) {
  const s = getState();
  if (!s.user) return go('/signin?next=/account');
  const u = s.user, t = tier();

  root.innerHTML = `<div class="page acct-layout">
    ${sideNav('#/account')}
    <div>
      <h1 style="font-size:28px" class="mb-16">Account</h1>

      <section class="card card-pad mb-16">
        <div class="row gap-16 mb-16">
          <span class="hdr-avatar" style="width:56px;height:56px;font-size:20px">${esc(initials(u.name))}</span>
          <div class="grow">
            <h2 style="font-size:20px">${esc(u.name)}</h2>
            <div class="small muted">${esc(u.email)}, Member since ${fmtDate(u.since)}</div>
          </div>
          <span class="acct-tier ${t.key}">${t.name}</span>
        </div>
        <div class="form-grid">
          <div><label class="lbl" for="ac-name">Full name</label><input class="input" id="ac-name" value="${esc(u.name)}"></div>
          <div><label class="lbl" for="ac-email">Email</label><input class="input" id="ac-email" value="${esc(u.email)}"></div>
          <div><label class="lbl" for="ac-phone">Mobile phone</label><input class="input" id="ac-phone" value="${esc(u.phone || '')}" placeholder="+1 555 010 0000"></div>
          <div><label class="lbl" for="ac-dob">Date of birth</label><input class="input" id="ac-dob" type="date" value="${esc(u.dob || '')}"></div>
          <div class="full"><label class="lbl" for="ac-addr">Address</label><input class="input" id="ac-addr" value="${esc(u.address || '')}" placeholder="Street, city, postcode"></div>
        </div>
        <button class="btn btn-primary mt-16" data-save-profile>Save changes</button>
      </section>

      <section class="card card-pad mb-16">
        <h2 style="font-size:18px" class="mb-12">Preferences</h2>
        <div class="kv"><span>Region</span><span class="b">${esc(s.settings.region)}</span></div>
        <div class="kv"><span>Language</span><span class="b">${esc(s.settings.lang)}</span></div>
        <div class="kv"><span>Currency</span><span class="b">${esc(s.settings.currency)}</span></div>
        <button class="btn btn-neutral btn-sm mt-12" data-display>Change display settings</button>
      </section>

      <section class="card card-pad mb-16">
        <h2 style="font-size:18px" class="mb-4">Payment methods</h2>
        <p class="small muted mb-12">Cards used in this browser. Only the last four digits are kept, never the full number.</p>
        ${cardsHTML()}
      </section>

      <section class="card card-pad">
        <h2 style="font-size:18px" class="mb-4">Data &amp; privacy</h2>
        <p class="small muted mb-12">Everything in this app lives in your browser's local storage. Clearing it removes your
          profile, trips, favourites and search history from this device.</p>
        <div class="row gap-12 wrap">
          <button class="btn btn-neutral btn-sm" data-export>${icon('download', 16)} Export my data</button>
          <button class="btn btn-danger btn-sm" data-reset>${icon('trash', 16)} Clear all local data</button>
          <button class="btn btn-neutral btn-sm" data-signout>Sign out</button>
        </div>
      </section>
    </div>
  </div>`;

  root.querySelector('[data-save-profile]').addEventListener('click', () => {
    updateUser({
      name: root.querySelector('#ac-name').value.trim() || u.name,
      email: root.querySelector('#ac-email').value.trim() || u.email,
      phone: root.querySelector('#ac-phone').value.trim(),
      dob: root.querySelector('#ac-dob').value,
      address: root.querySelector('#ac-addr').value.trim(),
    });
    toast('Profile updated');
  });
  root.querySelector('[data-display]').addEventListener('click', openDisplaySettings);
  root.querySelector('[data-signout]').addEventListener('click', async () => {
    await signOutEverywhere(); toast('Signed out'); go('/');
  });
  root.querySelector('[data-export]').addEventListener('click', () => {
    openModal({
      title: 'Your data',
      body: `<p class="small muted mb-12">This is everything stored for you in this browser.</p>
        <pre style="background:var(--surface-2);padding:14px;border-radius:10px;overflow:auto;max-height:50vh;font-size:12px">${esc(JSON.stringify(getState(), null, 2))}</pre>`,
      footer: '<button class="btn btn-neutral" data-close>Close</button>',
    });
  });
  root.querySelector('[data-reset]').addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Clear all local data?',
      message: 'Your profile, bookings, favourites and preferences will be permanently removed from this browser. This cannot be undone.',
      confirmText: 'Clear everything', danger: true,
    });
    if (!ok) return;
    resetAll(); toast('All local data cleared'); go('/');
  });

  document.title = `Account | ${BRAND.full}`;
}

function cardsHTML() {
  const seen = new Set();
  const methods = [];
  getState().bookings.forEach((b) => {
    const pay = b.payment || (b.card ? { key: 'card', label: b.card.brand, last4: b.card.last4 } : null);
    if (!pay || pay.key === 'later') return;
    const id = `${pay.key}|${pay.last4 || pay.account || ''}`;
    if (seen.has(id)) return;
    seen.add(id);
    methods.push(pay);
  });
  if (!methods.length) return '<p class="small muted">Nothing saved yet. A method you use at checkout appears here.</p>';
  return `<div class="col gap-8">${methods.map((m) => `<div class="paycard" style="cursor:default">
    ${payMark(m.key === 'card' ? 'visa' : m.key)}
    <span class="grow"><b>${esc(m.label)}${m.last4 ? ` ending ${esc(m.last4)}` : ''}</b>
    <span class="small muted" style="display:block">${esc(m.account || 'Saved from a previous booking')}</span></span></div>`).join('')}</div>`;
}

/* ------------------------------------------------------------- rewards */
export async function renderRewards(root) {
  const s = getState();
  const t = tier(), nt = nextTier(), n = tripElements();
  const earned = s.bookings.filter((b) => b.status !== 'cancelled');
  const cash = s.user?.cash || 0;

  root.innerHTML = `<div class="page acct-layout">
    ${sideNav('#/rewards')}
    <div>
      <div class="rw-hero mb-16">
        <div class="rw-hero-in">
          <div style="flex:1;min-width:0">
            <h1 class="serif" style="font-size:32px">${s.user ? esc(s.user.name) : 'Join for free'}</h1>
            <p style="color:var(--inverse-muted);margin-top:4px">${esc(BRAND.rewards)}, ${t.name} tier${nt ? `, ${nt.min - n} more trip element${nt.min - n === 1 ? '' : 's'} to ${nt.name}` : ', top tier reached'}</p>
            <div class="mt-16">
              <div class="xs" style="color:var(--inverse-muted)">${esc(BRAND.cash)} balance</div>
              <div style="font-size:36px;font-weight:700;font-variant-numeric:tabular-nums">${money(cash, { cents: true })}</div>
            </div>
            <div class="tier-bar">
              ${Array.from({ length: Math.max(5, nt ? nt.min : 15) }, (_, i) =>
                `<span class="tier-seg ${i < n ? 'on' : ''}"></span>`).join('')}
            </div>
            <div class="row-between xs" style="color:var(--inverse-muted)">
              <span>${n} trip element${n === 1 ? '' : 's'}</span>
              <span>${nt ? `${nt.min} for ${nt.name}` : `${t.name}`}</span>
            </div>
          </div>
          <div class="rw-card">${torCard(290)}</div>
        </div>
      </div>

      ${!s.user ? `<div class="notice notice-info mb-16">${icon('info', 18)}
        <div><b>You are not signed in.</b> <a href="#/signin?next=/rewards">Sign in</a> to start earning.</div></div>` : ''}

      <section class="mb-24">
        <h2 style="font-size:20px" class="mb-12">How it works</h2>
        <div class="grid-3">
          ${[
            ['tag', 'Earn 2% back', `Every completed booking returns 2% of the total as ${BRAND.cash}.`],
            ['key', 'Unlock member prices', 'Signed-in members see discounted rates on thousands of properties.'],
            ['sparkle', 'Climb the tiers', 'Each hotel, flight, car or activity counts as one trip element.'],
          ].map(([ic, h, p]) => `<div class="card card-pad">
            ${tabIcon(ic)}<h3 style="font-size:16px;margin-top:8px">${esc(h)}</h3>
            <p class="small text-2 mt-4">${esc(p)}</p></div>`).join('')}
        </div>
      </section>

      <div class="card card-pad mb-24" style="background:var(--blue-tint);border-color:transparent">
        <b>${esc(BRAND.cash)} plays fair.</b>
        <span class="small text-2">No membership fee to earn or spend it, it never expires, there's no minimum,
        and it comes off your very next booking like cash. And if a stay you've paid for gets cheaper before
        check-in, Drop Guard refunds the difference automatically. <a href="#/transparency">Read our pledge</a></span>
      </div>

      <section class="mb-24">
        <h2 style="font-size:20px" class="mb-12">Tiers</h2>
        <div class="card">
          <table>
            <thead><tr style="border-bottom:1px solid var(--line)">
              <th style="text-align:left;padding:12px 16px">Tier</th>
              <th style="text-align:left">Trip elements</th>
              <th style="text-align:left">Benefits</th></tr></thead>
            <tbody>
              ${TIERS.map((x) => `<tr style="border-top:1px solid var(--line);${x.key === t.key ? 'background:var(--blue-tint)' : ''}">
                <td style="padding:12px 16px"><span class="acct-tier ${x.key}">${x.name}</span></td>
                <td>${x.min}+</td>
                <td class="small">${esc(x.perks.join(', '))}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 style="font-size:20px" class="mb-12">Activity</h2>
        ${earned.length ? `<div class="card">
          ${earned.map((b, i) => `<div class="row-between card-pad" style="${i < earned.length - 1 ? 'border-bottom:1px solid var(--line)' : ''}">
            <div><b>${esc(b.title)}</b><div class="small muted">${fmtDate(b.startDate)}, ${esc(b.ref)}</div></div>
            <div class="right"><b style="color:var(--green)">+${money(b.cashEarned ?? b.total * 0.02, { cents: true })}</b>
              <div class="xs muted">${money(b.total)} booking</div></div>
          </div>`).join('')}
        </div>` : emptyState({ icon: 'key', title: 'No activity yet', body: `Book a trip to start earning ${BRAND.cash}.`,
          cta: '<a class="btn btn-primary mt-16" href="#/">Find a trip</a>' })}
      </section>
    </div>
  </div>`;

  document.title = `${BRAND.rewards} | ${BRAND.full}`;
}

/* --------------------------------------------------------- price alerts */

/** Re-price a tracked search so the list can show what has moved. */
function currentPrice(a) {
  try {
    const p = new URLSearchParams((a.href || '').split('?')[1] || '');
    if (a.kind === 'stay') {
      const list = getHotels(p.get('dest'));
      if (!list.length) return null;
      const search = { checkin: p.get('checkin'), checkout: p.get('checkout'), rooms: 1 };
      return Math.min(...list.map((h) => quote(h, search).nightly));
    }
    if (a.kind === 'flight') {
      const offers = searchFlights({
        from: p.get('from'), to: p.get('to'), depart: p.get('depart'),
        cabin: p.get('cabin') || 'economy', trip: p.get('trip') || 'round',
      });
      return offers.length ? Math.min(...offers.map((o) => o.price)) : null;
    }
  } catch { /* a malformed alert should not break the page */ }
  return null;
}

export async function renderAlerts(root) {
  const paint = () => {
    const alerts = getState().alerts || [];
    root.innerHTML = `<div class="page acct-layout">
      ${sideNav('#/alerts')}
      <div>
        <div class="row-between mb-4 wrap gap-12">
          <h1 style="font-size:28px">Price alerts</h1>
          <span class="small muted">${plural(alerts.length, 'tracked search')}</span>
        </div>
        <p class="text-2 mb-16">Prices are re-checked each time you open this page.</p>
        ${alerts.length ? `<div class="col gap-12">
          ${alerts.map((a) => {
            const now = currentPrice(a);
            const was = a.trackedPrice;
            const delta = now != null && was ? now - was : null;
            const dir = delta == null ? 'flat' : delta < 0 ? 'down' : delta > 0 ? 'up' : 'flat';
            return `<article class="card card-pad">
              <div class="row-between gap-16 wrap">
                <div class="grow" style="min-width:0">
                  <span class="chip chip-tint">${icon(a.kind === 'flight' ? 'plane' : 'building', 12)} ${a.kind === 'flight' ? 'Flight' : 'Stay'}</span>
                  <b style="display:block;font-size:17px;margin-top:6px">${esc(a.title)}</b>
                  <div class="small muted">${esc(a.sub || '')}</div>
                  <div class="xs muted mt-4">Tracking since ${fmtDate(new Date(a.trackedAt).toISOString().slice(0, 10))}</div>
                </div>
                <div class="right nowrap">
                  <div style="font-size:20px;font-weight:700">${now != null ? money(now) : '-'}</div>
                  <div class="xs muted">${a.kind === 'flight' ? 'cheapest fare' : 'cheapest per night'}</div>
                  ${dir === 'down' ? `<div class="refund xs">${icon('check', 12)} down ${money(Math.abs(delta))} since tracked</div>`
                    : dir === 'up' ? `<div class="urgent xs">up ${money(delta)} since tracked</div>`
                    : `<div class="xs muted">no change yet</div>`}
                </div>
                <div class="col gap-8">
                  <a class="btn btn-primary btn-sm" href="${a.href}">View</a>
                  <button class="btn btn-neutral btn-sm" data-unalert="${esc(a.id)}">Stop</button>
                </div>
              </div>
            </article>`;
          }).join('')}
        </div>` : emptyState({
          icon: 'tag', title: 'No price alerts yet',
          body: 'Search for a stay or a flight and choose "Track prices" to watch it here.',
          cta: '<a class="btn btn-primary mt-16" href="#/">Start a search</a>',
        })}
      </div>
    </div>`;

    root.querySelectorAll('[data-unalert]').forEach((b) => b.addEventListener('click', () => {
      removeAlert(b.dataset.unalert);
      toast('Stopped tracking');
      paint();
    }));
  };
  paint();
  document.title = `Price alerts | ${BRAND.full}`;
}

/* ----------------------------------------------------------- favourites */
export async function renderFavorites(root) {
  const paint = () => {
    const favs = getState().favorites;
    root.innerHTML = `<div class="page acct-layout">
      ${sideNav('#/favorites')}
      <div>
        <div class="row-between mb-16 wrap gap-12">
          <h1 style="font-size:28px">Favorites</h1>
          <span class="small muted">${plural(favs.length, 'saved item')}</span>
        </div>
        ${favs.length ? `<div class="grid-3">
          ${favs.map((f) => `<article class="pcard">
            <div style="position:relative">
              <a href="${linkFor(f)}"><img src="${f.image}" alt="${esc(f.name)}" style="width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:10px"></a>
              <button class="fav on" data-unfav="${esc(f.id)}" aria-label="Remove ${esc(f.name)}">${icon('heart', 20)}</button>
            </div>
            <a class="pcard-title" href="${linkFor(f)}">${esc(f.name)}</a>
            <div class="pcard-sub">${esc(f.sub || '')}</div>
            <div class="xs muted">Saved ${fmtDate(new Date(f.at).toISOString().slice(0, 10))}</div>
          </article>`).join('')}
        </div>` : emptyState({
          icon: 'heart', title: 'No favorites yet',
          body: 'Tap the heart on any property, activity or cruise to save it here.',
          cta: '<a class="btn btn-primary mt-16" href="#/">Start exploring</a>',
        })}
      </div>
    </div>`;

    root.querySelectorAll('[data-unfav]').forEach((b) => b.addEventListener('click', () => {
      toggleFavorite({ id: b.dataset.unfav });
      toast('Removed from favorites');
      paint();
    }));
  };
  paint();
  document.title = `Favorites | ${BRAND.full}`;
}

function linkFor(f) {
  if (f.kind === 'hotel') return `#/hotel/${f.id}`;
  if (f.kind === 'activity') return `#/things?dest=${f.destId}`;
  if (f.kind === 'cruise') return '#/cruises';
  return '#/';
}
