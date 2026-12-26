import { fixEmail, tidyEmail } from "../emailFix.ts";

/* The email boxes on the site's own forms: a mistyped address is caught while the person is still on the page (src/
   emailFix.ts). Each form's script asks for this the first time someone steps into a box (one line in site/visas.js,
   fda-renewal.js, rewards.js, partners.js, sponsor.js and government.js), so a page weighs nothing more until then. The
   homepage and the guides ask in their own words when the button is pressed (mailSlip, site/landing.js and
   scripts/guides.js), so this isn't on them: one question, never two. Built by `npm run site:check`, never committed.

   A Chinese keyboard's ＠ and 。 and stray spaces are put right without asking. Anything else is asked, under the box:
   "Did you mean jane@gmail.com?", one tap to take it. An address that can't exist isn't sent; one that only looks wrong is
   asked about once, and sent as typed if they press the button once they've had time to read that (SEEN). A question
   already there is never drawn again: redrawn as the press lands, it moves the button from under the finger. */
(function () {
  const w = window as unknown as { plEmailCheck?: 1 };
  if (w.plEmailCheck) return; w.plEmailCheck = 1;
  const SEEN = 600;
  type Box = HTMLInputElement & { plHint?: HTMLElement; plAsked?: string; plAt?: number; plWait?: number };
  const isBox = (t: EventTarget | null): t is Box => t instanceof HTMLInputElement && t.type === "email";
  const zh = (el: Element) => /^zh/i.test(el.closest("[lang]")?.getAttribute("lang") || document.documentElement.lang || "");
  const put = (b: Box, v: string) => { b.value = v; b.dispatchEvent(new Event("input", { bubbles: true })); b.dispatchEvent(new Event("change", { bubbles: true })); };
  const drop = (b: Box) => { b.plHint?.remove(); b.plHint = undefined; };

  /** Where the line goes: under whatever stands on the box's own line (a button beside it, a pill around it). */
  function under(b: Box): Element {
    // in the letter (site/book.css) the box is a blank in a sentence: the question goes under the whole line, never into it
    const said = b.closest(".bk-l"); if (said) return said;
    let at: Element = b;
    for (let p = at.parentElement; p && p !== document.body; p = at.parentElement) {
      const r = b.getBoundingClientRect(), form = at === b.form;
      const beside = [...p.children].some(c => { if (c === at || c === b.plHint) return false; const q = c.getBoundingClientRect(); return q.width > 1 && q.height > 1 && q.bottom > r.top + 4 && q.top < r.bottom - 4; });
      if (form || !(beside || p.tagName === "LABEL")) break;
      at = p;
    }
    return at;
  }
  function ask(b: Box): void {
    const v = b.value, fix = v ? fixEmail(v) : null;
    if (fix && b.plHint?.isConnected && b.plAsked === v) return;
    drop(b);
    if (!fix) return;
    b.plAsked = v; b.plAt = Date.now();
    const c = zh(b), p = document.createElement("p"), go = document.createElement("button");
    p.className = "em-fix"; p.setAttribute("role", "status");
    p.style.cssText = "margin:8px 0 0;font-size:14px;line-height:20px;text-align:start;overflow-wrap:anywhere;grid-column:1/-1;flex-basis:100%";
    go.type = "button"; go.textContent = fix.to;
    go.style.cssText = "display:inline;margin:0;padding:4px 0;border:0;background:none;font:inherit;font-weight:600;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;overflow-wrap:anywhere";
    go.addEventListener("click", () => { put(b, fix.to); drop(b); b.plAsked = ""; b.focus(); });
    const say = document.createElement("span"); say.textContent = c ? "您是想输入" : "Did you mean";
    p.append(say, " ", go, c ? " 吗？" : "?");
    under(b).insertAdjacentElement("afterend", p);
    b.plHint = p;
    // 8px under its own box, whatever gap the form keeps between its rows: nearer the next field, it reads as that one's
    p.style.marginTop = `${Math.round(16 - (p.getBoundingClientRect().top - b.getBoundingClientRect().bottom))}px`;
    try { ((window as unknown as { dataLayer?: unknown[] }).dataLayer ??= []).push({ event: "email_fix", sure: fix.sure ? 1 : 0 }); } catch { /* never in the way */ }
  }
  const settle = (b: Box) => { const t = tidyEmail(b.value); if (t !== b.value) put(b, t); clearTimeout(b.plWait); ask(b); };

  document.addEventListener("input", e => {
    const b = e.target; if (!isBox(b)) return;
    clearTimeout(b.plWait); drop(b);
    // once they've stopped, not while "gmail.co" is on its way to "gmail.com"
    if (b.value.includes("@")) b.plWait = window.setTimeout(() => ask(b), 900);
  });
  document.addEventListener("focusout", e => { if (isBox(e.target) && !(e.relatedTarget instanceof Node && e.target.plHint?.contains(e.relatedTarget))) settle(e.target); });
  // before the form's own script: an address that can't exist never goes, a likely slip is asked about once
  document.addEventListener("submit", e => {
    const f = e.target; if (!(f instanceof HTMLFormElement)) return;
    for (const b of f.querySelectorAll<Box>('input[type="email"]')) {
      const t = tidyEmail(b.value); if (t !== b.value) put(b, t);
      const fix = b.value ? fixEmail(b.value) : null;
      if (!fix || (!fix.sure && b.plAsked === b.value && Date.now() - (b.plAt ?? 0) > SEEN)) continue;
      ask(b);
      e.preventDefault(); e.stopImmediatePropagation(); b.focus();
      return;
    }
  }, true);
  // what was typed before this arrived
  document.querySelectorAll<Box>('input[type="email"]').forEach(b => { if (b.value && b !== document.activeElement) settle(b); });
})();
