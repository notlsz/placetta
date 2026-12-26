/* ==========================================================================
   preview.js, a public preview: the app with nothing behind it.

   A build marked <html data-preview> (node build-standalone.mjs out.html
   --preview) is one that strangers can open on a static host. There is no
   server there, so every listing is the generated catalogue and nothing can
   be booked or paid for. Honesty is a design feature (DESIGN.md), so that
   build:

     says so on every page         the strip above the header
     never calls /api              a static host may answer those paths with
                                   something that is not ours
     stops at the checkout door    no card form, no "You're booked"

   Without the attribute nothing in this file does anything: a developer
   running `node server.js` gets the app exactly as before.
   ========================================================================== */

import { esc } from './util.js';

const el = () => document.documentElement;

export const isPreview = () => el().hasAttribute('data-preview');

/** The site this preview is embedded in, when the build names one. */
export function previewHost() {
  const name = el().getAttribute('data-host-name');
  const href = el().getAttribute('data-host-href');
  return name && href ? { name, href } : null;
}

/**
 * Refuse /api calls before they leave the page. Every caller already falls
 * back when the server is away, so this is the same path as opening the
 * standalone file from disk, minus the request.
 */
export function sealNetwork() {
  if (!isPreview() || window.__tripSealed) return;
  const real = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/^\/api(\/|$)/.test(url) || /^https?:\/\/[^/]+\/api\//.test(url)) {
      return Promise.reject(new Error('This is a preview: there is no server behind it.'));
    }
    return real(input, init);
  };
  window.__tripSealed = true;
}

/** One calm line, on every page, above the header. */
export function previewStripHTML() {
  if (!isPreview()) return '';
  const host = previewHost();
  return `<div class="preview-strip" role="note">
    <span><b>Preview.</b> Sample listings, prices and reviews. Nothing can be booked yet.</span>
    ${host ? `<a href="${esc(host.href)}">Back to ${esc(host.name)}</a>` : ''}
  </div>`;
}

/** The checkout door. Nothing is collected, nothing is charged, nothing is claimed. */
export function renderPreviewGate(root) {
  const host = previewHost();
  root.innerHTML = `<div class="page preview-gate">
    <h1 class="serif">Booking isn't open yet</h1>
    <p>This is a preview. The listings, prices and reviews are samples, so there is nothing to pay for
      and nothing has been booked or held.</p>
    <p class="muted">When suppliers are connected, this step takes payment through Stripe and the booking is
      made only after the payment is confirmed.</p>
    <div class="row gap-8 wrap preview-gate-cta">
      <button class="btn btn-primary" type="button" data-preview-back>Keep exploring</button>
      ${host ? `<a class="btn btn-secondary" href="${esc(host.href)}">Back to ${esc(host.name)}</a>` : ''}
    </div>
  </div>`;
  root.querySelector('[data-preview-back]')?.addEventListener('click', () => {
    if (history.length > 1) history.back(); else location.hash = '#/';
  });
}
