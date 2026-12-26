/* /delaware and its thank-you page (scripts/seo/delaware.mjs), bundled into site/delaware.js by npm run site:check.
   The count: three numbers in, what Delaware's bill says against what the law asks, by the same file the checkout uses
   (src/services/delaware.ts). It runs in the reader's own browser and sends nothing; what they typed is kept there, so it's
   already in the form after they pay. One tap to pay, then the company, then what has to be settled first.
   No Chinese is written here: the page carries every word it says (data-*), so the Traditional page's are Traditional. */
import { dollars, franchiseTax, readNumber } from "../services/delaware.ts";

const API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/service", ID = "delaware-annual-report", KEEP = "pl-delaware";
type Said = { ok?: boolean; url?: string; error?: { message: string; message_zh: string }; order?: { ref: string; service: string; cents: number; details: boolean } | null; checks?: { level: string; en: string; zh: string }[] };
type W = Window & { dataLayer?: unknown[]; plIds?: () => { sid?: string; vid?: string } };
const all = <T extends Element = HTMLElement>(r: ParentNode, q: string) => [...r.querySelectorAll<T>(q)];
const one = <T extends Element = HTMLElement>(r: ParentNode, q: string) => r.querySelector<T>(q)!;
const field = (r: ParentNode, n: string) => one<HTMLInputElement>(r, `[name=${n}]`);
const push = (e: unknown) => { try { ((window as W).dataLayer ??= []).push(e); } catch { /* counting never stops a sale */ } };
const post = (b: unknown): Promise<Said> => fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then((r) => r.json());
// a page is live within minutes of a push and the payment function within the hour: until it knows a service, say when
const said = (j: unknown, zh: boolean, or: string, soon = or) => { const e = (j as Said | null)?.error; return !e?.message ? or : /isn't on the list/.test(e.message) ? soon : zh ? e.message_zh : e.message; };

/* ---------------------------------------------------------------- the count */
const NUMS = ["authorizedShares", "issued", "assets", "par"] as const;
for (const c of all<HTMLFormElement>(document, "[data-de]")) {
  const zh = c.dataset.l === "1", say = one(c, "[data-say]"), btn = one<HTMLButtonElement>(c, "[data-pay]"), err = one(c, "[data-err]");
  let counted = false;
  const typed = () => Object.fromEntries([...NUMS, "formed"].map((n) => [n, field(c, n).value.trim()]));
  const draw = () => {
    const [a, i, m, p] = NUMS.map((n) => readNumber(field(c, n).value)), noPar = !field(c, "par").value.trim(), formed = field(c, "formed").value || null;
    const open = Date.now() < Date.parse(c.dataset.until!);
    one(c, "[data-open]").hidden = !open; one(c, "[data-closed]").hidden = open;
    const bill = one(c, "[data-bill]"), owe = one(c, "[data-owe]");
    if (!a) { bill.textContent = owe.textContent = "–"; say.textContent = c.dataset.needA!; return; }
    // the second way needs issued shares and assets, and stock with a par value: short of one, only the state's own bill shows
    const over = i !== null && i > a, second = !over && !!i && m !== null;
    const t = franchiseTax({ classes: [{ shares: a, par: noPar ? null : (p ?? 0) }], issued: second ? i! : 0, assets: second ? m! : 0, formed });
    // part of a year is counted by its days: said as about, in whole dollars
    const part = t.days !== null, near = (n: number) => dollars(part ? Math.round(n) : n);
    bill.textContent = near(t.byShares); owe.textContent = near(t.tax); one(c, "[data-owed]").textContent = part ? c.dataset.about! : c.dataset.owed!;
    bill.classList.toggle("off", t.tax < t.byShares);
    say.textContent = over ? c.dataset.tooMany! : t.byAssets === null && !noPar ? c.dataset.needI! : t.tax < t.byShares ? c.dataset.less!.replace("{n}", () => c.dataset.money!.replace("{n}", (Math.round(t.byShares) - Math.round(t.tax)).toLocaleString("en-US"))) : c.dataset.same!;
  };
  c.addEventListener("input", () => { draw(); if (!counted) { counted = true; push({ event: "delaware_count" }); } });
  // a number written "10M" or "1000万" is read, then written back whole, so what's counted is what's shown
  for (const n of NUMS) { const f = field(c, n); f.addEventListener("change", () => { const x = readNumber(f.value); if (x !== null) f.value = n === "par" ? String(x) : x.toLocaleString("en-US"); draw(); }); }
  // Enter in a box counts it and never pays: the button isn't a submit button, so only pressing it does
  c.addEventListener("submit", (e) => e.preventDefault());
  c.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); (e.target as HTMLElement).blur(); } });
  btn.addEventListener("click", () => {
    if (btn.disabled) return;
    btn.disabled = true; btn.setAttribute("aria-busy", "true"); err.hidden = true;
    try { localStorage.setItem(KEEP, JSON.stringify(typed())); } catch { /* a private window: they type it again */ }
    push({ event: "service_checkout", service: ID, qty: 1, value: +c.dataset.usd! });
    const ids = (window as W).plIds?.() ?? {}; let src = ""; try { src = localStorage.getItem("pl-first") ?? ""; } catch { /* none kept */ }
    post({ action: "checkout", service: ID, qty: 1, lang: zh ? "zh" : "en", sid: ids.sid, vid: ids.vid, src })
      .then((j) => { if (j?.url) { location.href = j.url; return; } throw j; })
      .catch((j) => { err.textContent = said(j, zh, c.dataset.fail!, c.dataset.soon!); err.hidden = false; btn.disabled = false; btn.removeAttribute("aria-busy"); });
  });
  draw(); setInterval(draw, 60_000);
  addEventListener("pageshow", () => { btn.disabled = false; btn.removeAttribute("aria-busy"); draw(); });
}

/* ---------------------------------------------------------------- after paying */
const roots = all(document, "[data-de-thanks]"), sid = new URLSearchParams(location.search).get("session_id") ?? "";
const none = () => { for (const r of roots) one(r, "[data-status]").textContent = r.dataset.none!; };
function show(o: NonNullable<Said["order"]>) {
  let kept: Record<string, string> = {}; try { kept = JSON.parse(localStorage.getItem(KEEP) ?? "{}") ?? {}; } catch { /* nothing kept */ }
  for (const r of roots) {
    const zh = r.dataset.l === "1", form = one<HTMLFormElement>(r, "[data-form]"), err = one(r, "[data-ferr]"), b = one<HTMLButtonElement>(form, "[type=submit]");
    one(r, "[data-status]").hidden = true; one(r, "[data-order]").hidden = false;
    one(r, "[data-ref]").textContent = o.ref; one(r, "[data-paid]").textContent = dollars(o.cents / 100);
    for (const a of all<HTMLAnchorElement>(r, "[data-mail]")) a.href = "mailto:support@placetta.com?subject=" + encodeURIComponent("Delaware report " + o.ref);
    if (o.details) { one(r, "[data-done]").hidden = false; continue; }
    form.hidden = false;
    for (const n of [...NUMS, "formed"]) if (typeof kept[n] === "string") field(form, n).value = kept[n].slice(0, 24);
    const noPar = field(form, "noPar"), par = field(form, "par");
    noPar.checked = "par" in kept && !kept.par; const sync = () => { par.disabled = noPar.checked; if (noPar.checked) par.value = ""; }; noPar.addEventListener("change", sync); sync();
    form.addEventListener("submit", (e) => {
      e.preventDefault(); if (b.disabled) return;
      const v = (n: string) => one<HTMLInputElement | HTMLTextAreaElement>(form, `[name=${n}]`).value.trim();
      const d = { ...Object.fromEntries(["contact", "email", "phone", "company", "file", "does", "address", "authorizedShares", "issued", "assets", "par", "formed", "changed", "directors", "signer"].map((n) => [n, v(n)])), noPar: noPar.checked, authorized: field(form, "authorized").checked };
      b.disabled = true; err.hidden = true;
      post({ action: "details", session_id: sid, lang: zh ? "zh" : "en", details: d }).then((j) => {
        if (!j?.ok) throw j;
        form.hidden = true; one(r, "[data-done]").hidden = false;
        const stops = (j.checks ?? []).filter((c) => c.level === "stop"), ol = one(r, "[data-checks]");
        for (const c of stops) { const li = document.createElement("li"); li.textContent = zh ? c.zh : c.en; ol.appendChild(li); }
        one(r, "[data-first]").hidden = !stops.length;
        try { localStorage.removeItem(KEEP); } catch { /* nothing kept */ }
        push({ event: "service_details", service: ID }); scrollTo({ top: 0, behavior: "smooth" });
      }).catch((j) => { err.textContent = said(j, zh, r.dataset.err!); err.hidden = false; b.disabled = false; });
    });
  }
  push({ event: "service_paid", service: ID, value: o.cents / 100, currency: "USD", transaction_id: o.ref });
}
if (roots.length) {
  let tries = 0;
  const again = () => { if (++tries < 10) setTimeout(ask, 2000); else none(); };
  const ask = () => { post({ action: "receipt", session_id: sid }).then((j) => { if (j?.order) show(j.order); else again(); }).catch(again); };
  if (/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) ask(); else none();
}
/* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
{ const mail = (e: { target: EventTarget | null }) => { if ((e.target as HTMLInputElement | null)?.type !== "email") return; document.removeEventListener("focusin", mail); const s = document.createElement("script"); s.src = "/email-check.js"; document.head.appendChild(s); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement }); }
