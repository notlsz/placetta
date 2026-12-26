/* ==========================================================================
   owed.js — the money you are legally owed and never collected.

   The front door for the acquisition wedge. It works for a booking made
   anywhere, not only here: someone burned last month gives the facts of
   what happened and gets back exactly what they are owed, with the rule
   behind every line, a demand addressed to the counterparty, and the date
   the claim dies. Nobody else does this because everyone else is the
   counterparty, or sells for the counterparty.

   We never touch the money. It goes from the airline or the property to the
   traveller, on their rails. What we own is the claim.
   ========================================================================== */

import { esc, money } from '../core/util.js';
import { icon, tabIcon } from '../core/icons.js';
import { BRAND } from '../ui/header.js';
import { toast } from '../ui/overlays.js';

const KEY = 'tbt.claims';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* private mode */ } };

const STATE_LABEL = {
  identified: 'Identified', documented: 'Ready to file', filed: 'Filed',
  rejected: 'Refused, with an answer', escalated: 'Escalated', paid: 'Collected', expired: 'Expired',
};

const COUNTRIES = [
  ['GB', 'United Kingdom'], ['DE', 'Germany'], ['FR', 'France'], ['ES', 'Spain'], ['IT', 'Italy'],
  ['NL', 'Netherlands'], ['IE', 'Ireland'], ['PT', 'Portugal'], ['BE', 'Belgium'], ['AT', 'Austria'],
  ['SE', 'Sweden'], ['DK', 'Denmark'], ['PL', 'Poland'], ['GR', 'Greece'], ['CH', 'Switzerland'], ['US', 'United States'],
];

const fmt = (amount, cur) => (cur === 'EUR' ? `€${amount}` : cur === 'GBP' ? `£${amount}` : money(amount));

export async function renderOwed(root, ctx) {
  document.title = `What you're owed | ${BRAND.full}`;
  let claims = load();
  let result = null;

  root.innerHTML = `<div class="page owed">
    <section class="hero" style="min-height:0">
      <div class="hero-bg plain" style="background:var(--grad-brand)"></div>
      <div class="hero-inner page owed-hero">
        <div>
          <h1 class="serif" style="color:#fff;font-size:clamp(30px,4vw,44px);line-height:1.15">The airline owes you.
            Almost nobody collects.</h1>
          <p style="color:var(--inverse-muted);font-size:17px;max-width:520px;margin-top:12px">Cancelled, delayed four hours,
            bumped, or walked from a hotel you had paid for. Tell us what happened, on any booking from anywhere, and we
            work out exactly what you are owed, cite the rule, address the demand, and watch the deadline.</p>
          <div class="row gap-8 mt-16 wrap">
            ${['Up to €600 per passenger', 'Any airline, any booking site', 'The money goes straight to you']
              .map((v) => `<span class="chip" style="background:var(--inverse-chip);color:#fff">${esc(v)}</span>`).join('')}
          </div>
        </div>
        <div class="card owed-stat">
          <div class="small b">Left on the table every year</div>
          <div class="owed-big serif">€3.2B</div>
          <div class="xs muted">Compensation owed under EU261 that goes unclaimed. 93% of travellers never learn they are entitled;
            of those who do, only about half ever file.</div>
        </div>
      </div>
    </section>

    <div class="page" style="max-width:980px;padding-bottom:70px">
      <section class="sec">
        <div class="owed-grid">
          <form class="card card-pad" id="owed-form">
            <h2 style="font-size:20px" class="mb-4">What happened?</h2>
            <p class="small muted mb-16">Any booking counts, including ones made on other sites.</p>

            <div class="owed-kind mb-16" role="radiogroup">
              <label class="owed-kind-opt"><input type="radio" name="kind" value="flight" checked>
                ${tabIcon('flights')}<span>A flight</span></label>
              <label class="owed-kind-opt"><input type="radio" name="kind" value="stay">
                ${tabIcon('stays')}<span>A hotel stay</span></label>
            </div>

            <div id="owed-flight">
              <div class="form-grid">
                <div><label class="lbl" for="o-what">What went wrong</label>
                  <select class="input" id="o-what">
                    <option value="cancelled">Flight was cancelled</option>
                    <option value="delayed">Arrived late</option>
                    <option value="bumped">Denied boarding (bumped)</option>
                  </select></div>
                <div id="o-delay-wrap"><label class="lbl" for="o-delay">Hours late at arrival</label>
                  <input class="input" id="o-delay" type="number" min="0" step="0.5" value="4"></div>
                <div id="o-notice-wrap" class="hidden"><label class="lbl" for="o-notice">Days notice before departure</label>
                  <input class="input" id="o-notice" type="number" min="0" value="1"></div>
                <div><label class="lbl" for="o-dist">Flight distance</label>
                  <select class="input" id="o-dist">
                    <option value="1000">Short haul, under 1,500 km</option>
                    <option value="2500" selected>Medium, 1,500 to 3,500 km</option>
                    <option value="6000">Long haul, over 3,500 km</option>
                  </select></div>
                <div><label class="lbl" for="o-pax">Passengers on the booking</label>
                  <input class="input" id="o-pax" type="number" min="1" value="1"></div>
                <div><label class="lbl" for="o-juris">Where it happened</label>
                  <select class="input" id="o-juris">
                    <option value="eu" selected>EU or UK departure, or EU/UK airline arriving</option>
                    <option value="us">United States</option>
                  </select></div>
                <div><label class="lbl" for="o-cause">What the airline said</label>
                  <select class="input" id="o-cause">
                    <option value="airline" selected>Their problem (crew, technical, operational)</option>
                    <option value="extraordinary">Weather, air traffic control, security</option>
                  </select></div>
                <div><label class="lbl" for="o-fare">Fare paid, total</label>
                  <input class="input" id="o-fare" type="number" min="0" placeholder="e.g. 480"></div>
              </div>
            </div>

            <div id="owed-stay" class="hidden">
              <div class="form-grid">
                <div><label class="lbl" for="o-paid">You paid, total</label>
                  <input class="input" id="o-paid" type="number" min="0" placeholder="e.g. 360"></div>
                <div><label class="lbl" for="o-repl">The replacement cost, total</label>
                  <input class="input" id="o-repl" type="number" min="0" placeholder="e.g. 520"></div>
                <div><label class="lbl" for="o-nights">Nights</label>
                  <input class="input" id="o-nights" type="number" min="1" value="1"></div>
              </div>
            </div>

            <div class="form-grid mt-16">
              <div><label class="lbl" for="o-who">Airline or property</label>
                <input class="input" id="o-who" placeholder="e.g. Lufthansa"></div>
              <div><label class="lbl" for="o-ref">Booking reference</label>
                <input class="input" id="o-ref" placeholder="e.g. ABC123"></div>
              <div><label class="lbl" for="o-date">Date it happened</label>
                <input class="input" id="o-date" type="date"></div>
              <div><label class="lbl" for="o-country">Country of the claim</label>
                <select class="input" id="o-country">
                  ${COUNTRIES.map(([c, n]) => `<option value="${c}" ${c === 'GB' ? 'selected' : ''}>${esc(n)}</option>`).join('')}
                </select></div>
            </div>

            <button class="btn btn-primary btn-lg mt-16" type="submit">Work out what I am owed</button>
            <p class="xs muted mt-8">Nothing is filed until you say so. We never take a cut of the money: it goes from
              them to you.</p>
          </form>

          <div id="owed-result" class="owed-result">
            <div class="card card-pad owed-empty">
              ${icon('shield', 28)}
              <b class="mt-8" style="display:block">Your answer appears here</b>
              <span class="small muted">With the rule behind every line, and the date the claim expires.</span>
            </div>
          </div>
        </div>
      </section>

      <section class="sec" style="padding-top:0" id="owed-ledger"></section>

      <section class="sec" style="padding-top:0">
        <h2 style="font-size:22px" class="mb-12">Why this works when the airline says no</h2>
        <div class="grid-3">
          ${[['tag', 'The rule, cited', 'Every euro is tied to an article of EU261, UK261 or US DOT 14 CFR. A claim with the law attached is not a complaint; it is a demand.'],
             ['key', 'The refusal, answered', 'A third of valid claims die at the first "extraordinary circumstances" letter. We attach the case law that answers it before you have read it.'],
             ['sparkle', 'The clock, watched', 'Limitation periods run from one year in Belgium to six in the UK. A claim filed a day late is worth nothing, so we count down.']]
            .map(([ic, h, p]) => `<div class="card card-pad">${tabIcon(ic)}<h3 style="font-size:16px;margin-top:8px">${esc(h)}</h3>
              <p class="small text-2 mt-4">${esc(p)}</p></div>`).join('')}
        </div>
      </section>
    </div>
  </div>`;

  const $ = (s) => root.querySelector(s);

  /* ------------------------------------------------------------- form */
  const syncKind = () => {
    const kind = root.querySelector('[name="kind"]:checked').value;
    $('#owed-flight').classList.toggle('hidden', kind !== 'flight');
    $('#owed-stay').classList.toggle('hidden', kind !== 'stay');
    root.querySelectorAll('.owed-kind-opt').forEach((l) => l.classList.toggle('on', l.querySelector('input').checked));
  };
  root.querySelectorAll('[name="kind"]').forEach((r) => r.addEventListener('change', syncKind));
  syncKind();

  const syncWhat = () => {
    const w = $('#o-what').value;
    $('#o-delay-wrap').classList.toggle('hidden', w === 'cancelled' && false);
    $('#o-notice-wrap').classList.toggle('hidden', w !== 'cancelled');
  };
  $('#o-what').addEventListener('change', syncWhat);
  syncWhat();

  $('#owed-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const kind = root.querySelector('[name="kind"]:checked').value;
    const what = $('#o-what').value;
    const body = {
      kind,
      counterparty: $('#o-who').value.trim() || null,
      bookingRef: $('#o-ref').value.trim() || null,
      incidentAt: $('#o-date').value || null,
      country: $('#o-country').value,
      evidence: $('#o-ref').value.trim() ? ['Booking confirmation'] : [],
    };
    if (kind === 'flight') {
      Object.assign(body, {
        cancelled: what === 'cancelled',
        delayHours: what === 'cancelled' ? 0 : +$('#o-delay').value || 0,
        noticeDays: what === 'cancelled' ? +$('#o-notice').value : null,
        distanceKm: +$('#o-dist').value,
        passengers: +$('#o-pax').value || 1,
        jurisdiction: $('#o-juris').value,
        cause: $('#o-cause').value,
        fareTotal: +$('#o-fare').value || 0,
        deniedBoarding: what === 'bumped',
        arrivalDelayHours: what === 'bumped' ? +$('#o-delay').value || 0 : 0,
        domestic: $('#o-juris').value === 'us',
      });
    } else {
      Object.assign(body, { paidTotal: +$('#o-paid').value || 0, replacementTotal: +$('#o-repl').value || 0, nights: +$('#o-nights').value || 1 });
    }

    const btn = e.submitter || $('#owed-form button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Checking the rules…';
    try {
      const res = await fetch('/api/claims/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      result = await res.json();
      paintResult(result, body);
    } catch {
      toast('Could not reach the server', 'err');
    } finally {
      btn.disabled = false; btn.textContent = 'Work out what I am owed';
    }
  });

  /* ------------------------------------------------------------ result */
  function paintResult(r, facts) {
    const owed = r.owed || {};
    const totals = Object.entries(owed.totals || {});
    const filing = (r.filings || [])[0];
    const el = $('#owed-result');

    if (!totals.length) {
      el.innerHTML = `<div class="card card-pad">
        <div class="row gap-8 mb-8">${icon('info', 20)}<b>No cash compensation on these facts</b></div>
        ${owed.refundRight ? `<p class="small text-2 mb-8">You are still owed a <b>full refund</b> of the unused ticket, in cash, to the original payment method.</p>` : ''}
        ${owed.dutyOfCare ? `<p class="small text-2 mb-8">You were owed <b>care</b>: meals, communication, and a hotel with transfers if it ran overnight. Keep the receipts; they are recoverable.</p>` : ''}
        <ul class="owed-basis">${(owed.basis || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
        ${facts.cause === 'extraordinary' ? `<div class="notice notice-info mt-12">${icon('key', 16)}<div class="small"><b>Do not take the airline’s word for "extraordinary".</b>
          Technical faults inherent in normal operation are not extraordinary (Wallentin-Hermann, C-549/07), and the airline carries the burden of proof. Ask for the specific cause in writing, then re-run this with what they say.</div></div>` : ''}
      </div>`;
      return;
    }

    el.innerHTML = `<div class="card owed-answer">
      <div class="owed-answer-hd">
        <div class="xs" style="color:var(--inverse-muted)">You are owed</div>
        <div class="owed-answer-amt serif">${totals.map(([c, a]) => fmt(a, c)).join(' + ')}</div>
        <div class="small" style="color:var(--inverse-muted)">${facts.passengers > 1 ? `for ${facts.passengers} passengers, ` : ''}${owed.refundRight ? 'plus a full refund of the unused ticket' : 'cash compensation'}</div>
      </div>
      <div class="card-pad">
        <div class="small b mb-8">The rules behind it</div>
        <ul class="owed-basis">${(owed.basis || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>

        ${filing ? `<div class="owed-file mt-16">
          <div class="row-between mb-8">
            <b>The demand</b>
            <span class="chip ${filing.state === 'documented' ? 'chip-green' : 'chip-grey'}">${esc(STATE_LABEL[filing.state] || filing.state)}</span>
          </div>
          ${filing.demand ? `<p class="small">${esc(filing.demand)}</p>` : `<p class="small muted">Add ${esc(filing.missing[0] || 'the details')} above and the demand writes itself.</p>`}
          <div class="owed-deadline mt-12 ${filing.deadline.urgent ? 'urgent' : ''} ${filing.deadline.expired ? 'expired' : ''}">
            ${icon('clock', 15)}
            <span>${filing.deadline.expired
              ? 'The limitation period has passed. This claim can no longer be filed.'
              : `<b>${filing.deadline.daysLeft} days</b> before the ${filing.deadline.years}-year limitation period for ${esc(facts.country)} expires.`}</span>
          </div>
          <div class="small muted mt-8">${esc(filing.nextStep)}</div>
          ${!filing.deadline.expired ? `<button class="btn btn-primary mt-12" data-track>${icon('shield', 16)} Track this claim</button>` : ''}
        </div>` : ''}
      </div>
    </div>`;

    el.querySelector('[data-track]')?.addEventListener('click', () => {
      claims = [{ ...filing, facts, id: `c_${Date.now().toString(36)}`, createdAt: Date.now() }, ...claims];
      save(claims);
      paintLedger();
      toast('Tracking it. You will see the deadline count down here.');
      $('#owed-ledger').scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------ ledger */
  async function paintLedger() {
    const el = $('#owed-ledger');
    if (!claims.length) { el.innerHTML = ''; return; }

    let led = null;
    try {
      const res = await fetch('/api/claims/ledger', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ claims }) });
      led = (await res.json()).ledger;
    } catch { /* the list still renders */ }

    const uncollected = Object.entries(led?.uncollected || {});
    const collected = Object.entries(led?.collected || {});
    el.innerHTML = `
      <div class="row-between wrap gap-12 mb-12">
        <h2 style="font-size:22px">Your claims</h2>
        <div class="row gap-16">
          ${uncollected.length ? `<div><div class="xs muted">Uncollected</div><b class="owed-num">${uncollected.map(([c, a]) => fmt(a, c)).join(' + ')}</b></div>` : ''}
          ${collected.length ? `<div><div class="xs muted">Collected</div><b class="owed-num" style="color:var(--green)">${collected.map(([c, a]) => fmt(a, c)).join(' + ')}</b></div>` : ''}
        </div>
      </div>
      <div class="card">
        ${claims.map((c, i) => `<div class="owed-row ${i ? 'bt' : ''}" data-claim="${esc(c.id)}">
          <div class="grow" style="min-width:0">
            <div class="row gap-8 wrap">
              <b>${esc(c.counterparty || 'Unnamed counterparty')}</b>
              <span class="chip ${c.state === 'paid' ? 'chip-green' : c.state === 'rejected' ? 'chip-grey' : 'chip-blue'}">${esc(STATE_LABEL[c.state] || c.state)}</span>
              ${c.deadline?.urgent && !['paid', 'expired'].includes(c.state) ? `<span class="chip" style="background:var(--danger-tint);color:var(--danger)">${c.deadline.daysLeft} days left</span>` : ''}
            </div>
            <div class="small muted mt-4">${esc(c.bookingRef || 'no reference')}, ${esc(c.nextStep || '')}</div>
            ${c.rebuttal ? `<div class="notice notice-info mt-8"><div class="small"><b>${esc(c.rebuttal.refusal)}</b> ${esc(c.rebuttal.answer)}</div></div>` : ''}
          </div>
          <div class="right nowrap">
            <div class="owed-num">${fmt(c.amount, c.currency)}</div>
            <div class="owed-actions mt-8">
              ${c.state === 'documented' ? `<button class="btn btn-neutral btn-xs" data-ev="filed">Mark filed</button>` : ''}
              ${c.state === 'filed' ? `<button class="btn btn-neutral btn-xs" data-ev="rejected">They refused</button><button class="btn btn-neutral btn-xs" data-ev="paid">Paid</button>` : ''}
              ${c.state === 'rejected' ? `<button class="btn btn-neutral btn-xs" data-ev="escalated">Escalate</button><button class="btn btn-neutral btn-xs" data-ev="paid">Paid</button>` : ''}
              ${c.state === 'escalated' ? `<button class="btn btn-neutral btn-xs" data-ev="paid">Paid</button>` : ''}
              <button class="btn-icon" data-ev="remove" aria-label="Remove claim">${icon('trash', 14)}</button>
            </div>
          </div>
        </div>`).join('')}
      </div>`;

    el.querySelectorAll('[data-ev]').forEach((b) => b.addEventListener('click', async () => {
      const row = b.closest('[data-claim]');
      const id = row.dataset.claim;
      const ev = b.dataset.ev;
      if (ev === 'remove') { claims = claims.filter((c) => c.id !== id); save(claims); paintLedger(); return; }
      const c = claims.find((x) => x.id === id);
      let event = { type: ev, at: Date.now() };
      if (ev === 'rejected') {
        const reason = window.prompt('What reason did they give? (extraordinary, reroute, voucher, weather, staffing, or other)', 'extraordinary');
        if (reason == null) return;
        event = { type: 'rejected', reason: reason.trim().toLowerCase() || 'unstated' };
      }
      if (ev === 'escalated') event = { type: 'escalated', body: c.facts?.jurisdiction === 'us' ? 'the US DOT' : 'the national enforcement body' };
      if (ev === 'paid') event = { type: 'paid', amount: c.amount, at: Date.now() };
      try {
        const res = await fetch('/api/claims/advance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ claim: c, event }) });
        const out = await res.json();
        if (out.claim) {
          claims = claims.map((x) => (x.id === id ? { ...out.claim, id, facts: c.facts } : x));
          save(claims);
          paintLedger();
          if (ev === 'paid') toast(`Collected ${fmt(c.amount, c.currency)}. It went from them to you.`);
        }
      } catch { toast('Could not update the claim', 'err'); }
    }));
  }

  paintLedger();
}
