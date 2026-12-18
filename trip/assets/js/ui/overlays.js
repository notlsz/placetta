/* ==========================================================================
   overlays.js, modal, popover, toast, confirm
   ========================================================================== */

import { $, esc, uid } from '../core/util.js';
import { icon } from '../core/icons.js';

/* ----------------------------------------------------------------- Modal */
let modalStack = [];

export function openModal({ title = '', body = '', footer = '', size = '', onMount, dismissible = true } = {}) {
  const root = $('#modal-root');
  root.hidden = false;
  const id = uid('m');
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px';
  wrap.innerHTML = `
    <div class="modal-backdrop" data-close></div>
    <div class="modal ${size}" role="dialog" aria-modal="true" aria-labelledby="${id}-t">
      ${title ? `<div class="modal-hd">
        <h2 id="${id}-t" class="grow">${title}</h2>
        <button class="btn-icon" data-close aria-label="Close">${icon('x', 22)}</button>
      </div>` : ''}
      <div class="modal-bd">${body}</div>
      ${footer ? `<div class="modal-ft">${footer}</div>` : ''}
    </div>`;
  root.appendChild(wrap);
  document.body.style.overflow = 'hidden';

  const close = () => {
    wrap.remove();
    modalStack = modalStack.filter((m) => m.id !== id);
    if (!modalStack.length) { root.hidden = true; document.body.style.overflow = ''; }
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => { if (e.key === 'Escape' && dismissible) close(); };
  document.addEventListener('keydown', onKey);
  if (dismissible) wrap.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));

  modalStack.push({ id, close });
  const el = wrap.querySelector('.modal');
  onMount?.(el, close);
  el.querySelector('input,select,textarea,button:not([data-close])')?.focus?.();
  return close;
}

export function confirmDialog({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    const close = openModal({
      title,
      body: `<p style="font-size:15px;color:var(--text-2)">${message}</p>`,
      footer: `<button class="btn btn-neutral" data-no>${esc(cancelText)}</button>
               <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-yes>${esc(confirmText)}</button>`,
      onMount(el) {
        el.querySelector('[data-no]').addEventListener('click', () => { close(); resolve(false); });
        el.querySelector('[data-yes]').addEventListener('click', () => { close(); resolve(true); });
      },
    });
  });
}

/* --------------------------------------------------------------- Popover */
let activePop = null;

export function closePopover() {
  if (!activePop) return;
  const { el, anchor, onClose, cleanup } = activePop;
  activePop = null;
  el.remove();
  anchor?.classList.remove('is-open');
  anchor?.setAttribute('aria-expanded', 'false');
  cleanup?.();
  onClose?.();
}

export const isPopoverOpen = (anchor) => !!activePop && activePop.anchor === anchor;

/**
 * openPopover(anchor, html, opts)
 *  align: 'left' | 'right' | 'center'
 *  fixed: anchor to the viewport (for sticky header menus)
 */
export function openPopover(anchor, html, {
  align = 'left', width, fixed = false, onMount, onClose, offset = 8, matchWidth = false,
} = {}) {
  const wasOpen = isPopoverOpen(anchor);
  closePopover();
  if (wasOpen) return null;

  const el = document.createElement('div');
  el.className = 'pop';
  el.setAttribute('role', 'dialog');
  el.innerHTML = html;
  if (width) el.style.width = typeof width === 'number' ? `${width}px` : width;
  document.body.appendChild(el);

  const place = () => {
    const r = anchor.getBoundingClientRect();
    if (matchWidth) el.style.width = `${r.width}px`;

    // Measure at natural size before deciding whether it needs constraining —
    // and put the scroll position back afterwards, because clearing maxHeight
    // collapses the overflow and silently resets scrollTop to 0. (This was
    // the "list snaps back to the top while you scroll it" bug.)
    const scrolled = el.scrollTop;
    el.style.maxHeight = '';
    el.style.overflowY = '';
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const GAP = 10;

    let left;
    if (align === 'right') left = r.right - w;
    else if (align === 'center') left = r.left + r.width / 2 - w / 2;
    else left = r.left;
    left = Math.max(GAP, Math.min(left, vw - w - GAP));

    const spaceBelow = vh - r.bottom - offset - GAP;
    const spaceAbove = r.top - offset - GAP;
    // Prefer below, but flip when it genuinely fits better above.
    let below = h <= spaceBelow || spaceBelow >= spaceAbove;
    let room = Math.max(180, below ? spaceBelow : spaceAbove);

    let top;
    if (below) top = r.bottom + offset;
    else top = Math.max(GAP, r.top - offset - Math.min(h, room));

    // Cramped viewport: when neither side of the anchor offers a usable list
    // (short windows, mobile), stop hugging the anchor and span the viewport
    // like a sheet — a tall scrollable dialog beats a 180px letterbox.
    if (h > room && room < 280 && vh - 2 * GAP > room) {
      top = GAP;
      room = vh - 2 * GAP;
    }

    // Never clip: if it cannot fit, let the popover scroll instead.
    if (h > room) {
      el.style.maxHeight = `${room}px`;
      el.style.overflowY = 'auto';
    }
    el.scrollTop = scrolled;

    if (fixed) {
      el.style.position = 'fixed';
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
    } else {
      el.style.position = 'absolute';
      el.style.left = `${left + window.scrollX}px`;
      el.style.top = `${top + window.scrollY}px`;
    }
  };
  place();

  const onDocDown = (e) => {
    if (el.contains(e.target) || anchor.contains(e.target)) return;
    closePopover();
  };
  const onKey = (e) => { if (e.key === 'Escape') { closePopover(); anchor.focus?.(); } };
  const onResize = () => place();
  // Reposition when the PAGE scrolls under a fixed popover — but never when
  // the scroll is the popover's own list, or place() would fight the user.
  const onScroll = (e) => { if (fixed && !(e.target instanceof Node && el.contains(e.target))) place(); };

  setTimeout(() => document.addEventListener('mousedown', onDocDown), 0);
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, true);

  anchor.classList.add('is-open');
  anchor.setAttribute('aria-expanded', 'true');

  activePop = {
    el, anchor, onClose, place,
    cleanup() {
      document.removeEventListener('mousedown', onDocDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll, true);
    },
  };
  onMount?.(el, closePopover, place);
  return el;
}

/** Re-measure the open popover (after its content height changed). */
export function repositionPopover() { activePop?.place(); }

/* ----------------------------------------------------------- option list */
/** A single-select dropdown that reuses the autocomplete's look.
    Items may supply `art` (raw SVG, e.g. a flag) instead of an `icon` name. */
export function openOptionList(anchor, { items, selected, onPick, title, fixed = false }) {
  const html = `<div class="ac pop-scroll" role="listbox">
    ${title ? `<div class="ac-group-title">${esc(title)}</div>` : ''}
    ${items.map((it) => `<button class="ac-item ${String(it.id) === String(selected) ? 'on' : ''}"
        data-opt="${esc(it.id)}" role="option" aria-selected="${String(it.id) === String(selected)}">
        ${it.art || icon(it.icon || 'pin', 22)}
        <span class="grow"><b>${esc(it.title)}</b>${it.sub ? `<span>${esc(it.sub)}</span>` : ''}</span>
        ${String(it.id) === String(selected) ? icon('check', 18, 'ac-check') : ''}
      </button>`).join('')}
  </div>`;

  openPopover(anchor, html, {
    width: Math.max(anchor.offsetWidth, 320),
    fixed,
    onMount(el, close) {
      el.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
        const it = items.find((x) => String(x.id) === b.dataset.opt);
        close();
        if (it) onPick(it);
      }));
    },
  });
}

/* ----------------------------------------------------------------- Toast */
export function toast(message, type = 'ok', ms = 3200) {
  const root = $('#toast-root');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `${type === 'err' ? icon('alert', 18) : icon('checkCircle', 18)}<span>${esc(message)}</span>`;
  root.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity .25s, transform .25s';
    t.style.opacity = '0'; t.style.transform = 'translateY(8px)';
    setTimeout(() => t.remove(), 260);
  }, ms);
}
