// The live browser, served by the worker itself, for a run on local Chromium (no Browserbase account needed). When a
// run hands a step to the person (a CAPTCHA, a code sent to their phone, an SSN line, the agency's fee), the worker
// opens a view of that one page at an unguessable address and puts it in the filing's handoff_url, which only the
// workspace's members can read. The person sees the page as it is now, clicks and types on it, and taps "Done": Odelia
// carries on by herself. Copied from Devin's and Browserbase's "take over the browser", without a second vendor.
//
//   one page, one run   a view shows the run's own page only, and closes when the hand-back ends (or after its time)
//   the sandbox holds   what the person clicks happens inside the run's locked-down browser (sandbox.ts): no other
//                       site, no downloads, no popups, whatever they press
//   nothing recorded    what the person types goes to the page and nowhere else: never logged, never stored
//   no Placetta code    the view is a picture of the page and the person's clicks; the agency's page never runs in
//                       Placetta's origin, and the view sends no cookies (the address is the only key)
//   in Placetta         the app frames the view in Odelia's browser (src/OdeliaBrowser.tsx) with ?embed=1: only the
//                       app's own origins may frame it (frame-ancestors; FILER_APP_ORIGINS, else placetta.com), the
//                       app's Hand back replaces the view's Done, and keys typed on the picture go straight to the page
//
//   while she works     the same page, to watch (run.ts): live, with the same lines covered as in the team's view, and
//                       nothing pressed or typed in it reaches the page. A click on it in the app asks for control.
//   the team's view     a visible CAPTCHA goes to the Placetta team first (run.ts staffFirst): their view of the same
//                       page covers every SSN, card, account and saved-login line and won't let them type in one
//                       (StaffGuard, page.ts staffGuard); if the page can't be covered, they get no picture at all
//
// Tests: worker/filer/test/live.test.ts, worker/filer/test/staff.test.ts.
import { randomBytes } from "node:crypto";

/** What the view needs from the run's page (Playwright's Page has all of it). */
export type LivePage = {
  screenshot(o: { type: "jpeg"; quality: number }): Promise<Uint8Array>;
  mouse: { click(x: number, y: number): Promise<void>; wheel(dx: number, dy: number): Promise<void>; move?(x: number, y: number): Promise<void>; down?(): Promise<void>; up?(): Promise<void> };
  keyboard: { type(text: string): Promise<void>; press(key: string): Promise<void> };
  viewportSize(): { width: number; height: number } | null;
  url(): string;
};

/** The team's view: a picture with the owner's lines covered, and whether the line in focus is one of them. */
export type StaffGuard = { shot(): Promise<Uint8Array>; typingBlocked(): Promise<boolean> };

/** Where on the window the puzzle is, as parts of its width and height; null when there is none to show. */
export type Focus = () => Promise<{ x: number; y: number; w: number; h: number } | null>;

/** A view to watch only, while she works: where on the window she is right now, as parts of its width and height. */
export type Watch = () => { x: number; y: number } | null;

type View = { page: LivePage; until: number; touched: number; done: boolean; host: string; staff?: StaffGuard; note?: string; focus?: Focus; watch?: Watch; held?: ReturnType<typeof setTimeout> | null };
export type Reply = { status: number; type: string; body: string | Uint8Array; headers?: Record<string, string> };

/** Keys a person may press in the view: editing and moving between fields, nothing that opens the browser's own tools. */
/** Keys that only move between lines: staff may press these while a covered line has focus, to move off it. */
const MOVE = new Set(["Tab", "Escape", "ArrowUp", "ArrowDown", "PageUp", "PageDown"]);
const KEYS = new Set(["Enter", "Tab", "Backspace", "Delete", "Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown", "Space"]);

/** Who may frame a view: Placetta's own origins only, never "*". */
export function ancestorsOf(raw: string | undefined): string {
  const ok = (raw ?? "").split(/[\s,]+/).map((o) => o.trim().replace(/\/+$/, "")).filter((o) => /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(o));
  return (ok.length ? ok : ["https://placetta.com", "https://www.placetta.com"]).join(" ");
}

export class LiveViews {
  private views = new Map<string, View>();
  private base: string | null;
  private now: () => number;
  private secure: Record<string, string>;
  constructor(base: string | null, now: () => number = Date.now, ancestors = ancestorsOf(undefined)) {
    this.base = base; this.now = now; this.secure = secureFor(ancestors);
  }

  /** Can this worker serve a view? Only with a public https address (Render gives one: RENDER_EXTERNAL_URL). */
  get on(): boolean { return !!this.base && /^https:\/\//.test(this.base); }

  /** A view of this page until ttlMs from now. Null when the worker has no public address. With staff, the team's view. */
  /** note: what the person is asked to do on this page, shown at the top of the view (the hand-back's own words). */
  open(page: LivePage, ttlMs: number, staff?: StaffGuard, note?: string, focus?: Focus, watch?: Watch): { token: string; url: string } | null {
    if (!this.on) return null;
    const token = randomBytes(24).toString("base64url");
    let host = ""; try { host = new URL(page.url()).hostname; } catch { /* about:blank */ }
    this.views.set(token, { page, until: this.now() + ttlMs, touched: 0, done: false, host, ...(staff ? { staff } : {}), ...(note ? { note: note.slice(0, 600) } : {}), ...(focus ? { focus } : {}), ...(watch ? { watch } : {}) });
    return { token, url: `${this.base!.replace(/\/+$/, "")}/live/${token}` };
  }
  close(token: string | null | undefined) { if (token) this.views.delete(token); }
  /** The person tapped Done in the view. */
  done(token: string): boolean { return !!this.view(token)?.done; }
  /** When the person last clicked or typed (0: never), so Odelia doesn't take the page back from under their hands. */
  touched(token: string): number { return this.view(token)?.touched ?? 0; }
  get open_count() { this.sweep(); return this.views.size; }

  private view(token: string): View | null {
    const v = this.views.get(token);
    if (!v) return null;
    if (v.until < this.now()) { this.views.delete(token); return null; }
    return v;
  }
  private sweep() { for (const [t, v] of this.views) if (v.until < this.now()) this.views.delete(t); }

  /** One request to /live/... The token is the only key; a wrong or expired one gets the same 404 as no view at all. */
  async handle(method: string, path: string, body: string): Promise<Reply> {
    const m = /^\/live\/([A-Za-z0-9_-]{32})(\/frame\.jpg|\/focus|\/at|\/act|\/done)?$/.exec(path);
    const v = m ? this.view(m[1]) : null;
    const text = (status: number, body: string): Reply => ({ status, type: "text/plain; charset=utf-8", body, headers: this.secure });
    const json = (o: unknown): Reply => ({ status: 200, type: "application/json", body: JSON.stringify(o), headers: this.secure });
    if (!m || !v) return text(404, "This live view has ended. Go back to Placetta.");
    const part = m[2] ?? "";
    if (method === "GET" && part === "") return { status: 200, type: "text/html; charset=utf-8", body: page(v.host, !!v.staff, v.note, !!v.watch), headers: this.secure };
    if (method === "GET" && part === "/frame.jpg") {
      // the team's picture or none: never the page uncovered
      let img: Uint8Array;
      try { img = v.staff ? await v.staff.shot() : await v.page.screenshot({ type: "jpeg", quality: 70 }); }
      catch { return text(503, "The page can't be shown right now."); }
      return { status: 200, type: "image/jpeg", body: img, headers: { ...this.secure, "Cache-Control": "no-store" } };
    }
    if (method === "GET" && part === "/focus") return json({ box: await v.focus?.().catch(() => null) ?? null });
    if (method === "GET" && part === "/at") return json({ at: v.watch?.() ?? null });
    // watching is looking: nothing pressed or typed here reaches the page, whoever sends it
    if (v.watch && method === "POST") return text(403, "This view is for watching. Take control in Placetta to use the page.");
    if (method !== "POST") return text(405, "Not allowed.");
    if (part === "/done") { v.done = true; return json({ ok: true }); }
    let a: { kind?: string; x?: number; y?: number; w?: number; h?: number; text?: string; key?: string; dy?: number; pts?: unknown };
    try { a = JSON.parse(body || "{}"); } catch { return text(400, "Bad request."); }
    v.touched = this.now();
    // staff never type into, or edit, a line that is the owner's
    if (v.staff && (a.kind === "type" || (a.kind === "key" && !MOVE.has(String(a.key)))) && await v.staff.typingBlocked()) {
      return text(403, "That line is the owner's. Only the human check is yours.");
    }
    const vp = v.page.viewportSize() ?? { width: 1280, height: 720 };
    if (a.kind === "click") {
      // the click lands where it was on the picture, scaled to the page's own size
      const fx = Number(a.x) / Math.max(1, Number(a.w) || 1), fy = Number(a.y) / Math.max(1, Number(a.h) || 1);
      if (!(fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1)) return text(400, "Bad request.");
      await v.page.mouse.click(Math.round(fx * vp.width), Math.round(fy * vp.height));
    } else if (a.kind === "down" || a.kind === "move" || a.kind === "up") {
      // a slide or a press and hold, by the person's own finger as it moves: each point they passed, in order and at
      // their pace, nothing added. A finger that never lifts (the phone went to sleep) is lifted after 30 seconds.
      const m = v.page.mouse, pts = (Array.isArray(a.pts) ? a.pts : []).slice(0, 80).map((p) => (Array.isArray(p) ? p.map(Number) : []));
      if (!m.move || !m.down || !m.up || !pts.length || !pts.every(([x, y, dt]) => x >= 0 && x <= 1 && y >= 0 && y <= 1 && dt >= 0)) return text(400, "Bad request.");
      if (a.kind !== "down" && !v.held) return json({ ok: true });
      for (const [x, y, dt] of pts) { if (dt) await new Promise((r) => setTimeout(r, Math.min(120, dt))); await m.move(Math.round(x * vp.width), Math.round(y * vp.height)); }
      if (v.held) { clearTimeout(v.held); v.held = null; }
      if (a.kind === "down") await m.down();
      if (a.kind === "up") await m.up();
      else { v.held = setTimeout(() => { v.held = null; void m.up!().catch(() => undefined); }, 30_000); (v.held as { unref?: () => void }).unref?.(); }
    } else if (a.kind === "type") {
      const t = String(a.text ?? "").slice(0, 200);
      if (t) await v.page.keyboard.type(t);
    } else if (a.kind === "key") {
      if (!KEYS.has(String(a.key))) return text(400, "That key isn't available here.");
      await v.page.keyboard.press(a.key === "Space" ? " " : String(a.key));
    } else if (a.kind === "scroll") {
      await v.page.mouse.wheel(0, Math.max(-2000, Math.min(2000, Number(a.dy) || 0)));
    } else return text(400, "Bad request.");
    return json({ ok: true });
  }
}

const secureFor = (ancestors: string): Record<string, string> => ({
  "Content-Security-Policy": `default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors ${ancestors}; base-uri 'none'; form-action 'none'`,
  "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store",
});
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** The view: the page as a picture that refreshes, a box to type into, and Done. */
function page(host: string, staff = false, note?: string, watch = false): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Placetta live browser</title>
<style>
:root{color-scheme:light dark;--bg:#f6f5f2;--fg:#1d1d1b;--mut:#6b6a66;--line:#d9d7d1;--ink:#132A55;--on:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#161615;--fg:#eceae4;--mut:#a3a19b;--line:#3a3936;--ink:#eceae4;--on:#161615}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 -apple-system,Segoe UI,Helvetica,Arial,sans-serif}
header{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg)}
header b{font-weight:600}header small{color:var(--mut);display:block}
button{font:inherit;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--fg);padding:8px 14px;cursor:pointer}
button.ink{background:var(--ink);color:var(--on);border-color:var(--ink)}
main{padding:12px 16px;max-width:1320px;margin:0 auto}
#shot{width:100%;height:auto;border:1px solid var(--line);border-radius:8px;cursor:crosshair;display:block;background:#fff}
.row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.row input{flex:1;min-width:180px;font:inherit;padding:8px 12px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--fg)}
p{color:var(--mut);margin:6px 0}
#win{overflow:hidden;border-radius:8px;position:relative}#shot{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}#win.near #shot{max-width:none;border:0;border-radius:0}#all{display:none;margin:10px 0}#win.near~#all{display:inline-block}
body.puzzle main{display:flex;flex-direction:column;align-items:stretch}body.puzzle .row{order:2;margin:14px 0 0}body.puzzle .keys{display:none}body.puzzle #all{order:3;align-self:center}body.puzzle #msg{order:4;text-align:center}body.puzzle .ask{font-size:17px;margin:4px 0 12px}
#shot:focus{outline:2px solid #2D5F96;outline-offset:2px}
body.embed header{display:none}body.embed main{padding:8px;max-width:none}body.embed #msg{display:none}
body.embed .row{margin:0 0 8px}@media (pointer:fine){body.embed .keys{display:none}}
body.watch header,body.watch .row,body.watch p,body.watch #all{display:none}body.watch main{padding:0;max-width:none}body.watch #win,body.watch #shot{border:0;border-radius:0;cursor:default}
#her{display:none;position:absolute;left:0;top:0;z-index:2;pointer-events:none;transition:transform .45s cubic-bezier(.3,.7,.2,1)}#her svg{display:block;filter:drop-shadow(0 2px 3px rgba(10,18,36,.3))}
</style></head><body${watch ? ' class="watch"' : ""}>
<header><span><b>${staff ? "Placetta team view" : "Live browser"} on ${esc(host || "the agency's site")}</b><small>${staff ? "Solve the human check only. The owner's numbers and saved login are covered, and you can't type in those lines." : "Click on the page to use it. What you type goes only to the agency's page."}</small></span>
<button class="ink" id="done" type="button">Done, Odelia carries on</button></header>
<main>
${note && !staff ? `<p class="ask" style="color:var(--fg)"><b>${esc(note)}</b></p>` : ""}
<div class="row"><input id="txt" autocomplete="off" placeholder="Click the page and type, or type here and press Send"><button id="send" type="button">Send</button>
<span class="keys"><button data-key="Tab" type="button">Tab</button> <button data-key="Enter" type="button">Enter</button> <button data-key="Backspace" type="button">Delete</button>
<button data-scroll="-600" type="button">Scroll up</button> <button data-scroll="600" type="button">Scroll down</button></span></div>
<div id="win"><img id="shot" tabindex="0" alt="The agency's page, as it is now. Click it, then type: the keys go to the page."><i id="her" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M3 2.5 20.5 10l-7.4 2.6L10 20.5z" fill="#1F47A0" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></i></div>
<button id="all" type="button">Show the whole page</button>
<p id="msg">${staff ? "Solve the CAPTCHA on the page. Once it's done, Odelia carries on by herself. Opening this view is in the owner's audit trail." : "Tap, slide or press and hold on the page as you would on the agency's own site. When you're done, Odelia carries on by herself."}</p>
</main><script src="/live.js"></script></body></html>`;
}

/** The view's script, served from the worker's own origin (the page's CSP allows only 'self'). */
export const LIVE_JS = `(() => {
  const base = location.pathname.replace(/\\/$/, "");
  if (new URLSearchParams(location.search).get("embed") === "1") document.body.classList.add("embed");
  const shot = document.getElementById("shot"), msg = document.getElementById("msg");
  const watch = document.body.classList.contains("watch"); let misses = 0;
  let ended = false, chain = Promise.resolve(), timer = 0, gen = 0;
  let from = null, held = false, pts = [], sendT = 0, holdT = 0, moved = false;   // the person's finger on the picture
  const end = () => { ended = true; msg.style.display = "block"; msg.textContent = "This live view has ended. Go back to Placetta."; };
  // one picture loop at a time: a refresh asked for by an action replaces the one waiting, and a late picture is dropped
  // on a small screen the puzzle fills the width: only what a person has to do, big enough to tap
  const win = document.getElementById("win"), whole = document.getElementById("all"); let box = null, far = false;
  const near = () => {
    const w = win.clientWidth, on = !!box && !far && w < 760 && box.w < 0.75;
    win.classList.toggle("near", on); document.body.classList.toggle("puzzle", on);
    if (!on) { shot.style.cssText = ""; win.style.height = ""; return; }
    const k = Math.min(w / box.w, w * 4.5), tall = shot.naturalWidth ? k * shot.naturalHeight / shot.naturalWidth : 0;
    shot.style.width = k + "px"; shot.style.marginLeft = -box.x * k - Math.max(0, (box.w * k - w) / 2) + "px"; shot.style.marginTop = -box.y * tall + "px"; win.style.height = box.h * tall + "px";
  };
  whole.addEventListener("click", () => { far = true; near(); });
  const look = async () => { if (ended) return; const r = await fetch(base + "/focus").then((x) => (x.ok ? x.json() : null)).catch(() => null); if (!from && !held) { box = r && r.box; near(); } setTimeout(look, 900); };   // never moved from under a finger
  if (innerWidth < 760) look();
  addEventListener("resize", near);
  const refresh = () => { if (ended) return; clearTimeout(timer); const g = ++gen; const i = new Image(); i.onload = () => { if (g !== gen) return; misses = 0; shot.src = i.src; near(); timer = setTimeout(refresh, watch ? 350 : 700); }; i.onerror = () => { if (g !== gen) return; if (watch && ++misses < 12) timer = setTimeout(refresh, 700); else end(); }; i.src = base + "/frame.jpg?t=" + Date.now(); };
  // every action in order, none dropped while one is on its way; the page is shown again as soon as it lands
  const act = (a) => { chain = chain.then(async () => { if (ended) return; const r = await fetch(base + "/act", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(a) }).catch(() => null); if (r && r.status === 404) end(); }).then(() => refresh()); };
  if (watch) {
    // to look at only: the page live, and her cursor where she is on it
    shot.tabIndex = -1; const her = document.getElementById("her");
    const where = async () => { if (ended) return; const r = await fetch(base + "/at").then((x) => (x.ok ? x.json() : null)).catch(() => null);
      if (r && r.at) { her.style.display = "block"; her.style.transform = "translate(" + r.at.x * shot.clientWidth + "px," + r.at.y * shot.clientHeight + "px)"; } else her.style.display = "none"; setTimeout(where, 400); };
    where(); refresh(); return;
  }
  // a tap is a tap; a finger that moves or stays is a slide or a press and hold, sent as it happens: where it was and
  // when, a few times a second, so the piece on the page follows it
  const at = (e) => { const r = shot.getBoundingClientRect(), k = (n) => Math.max(0, Math.min(1, n)); return [k((e.clientX - r.left) / r.width), k((e.clientY - r.top) / r.height)]; };
  const send = () => { clearTimeout(sendT); sendT = 0; if (pts.length) { act({ kind: "move", pts: pts }); pts = []; } };
  const grab = () => { clearTimeout(holdT); if (held || !from) return; held = true; act({ kind: "down", pts: [[from.x, from.y, 0]] }); };
  shot.addEventListener("dragstart", (e) => e.preventDefault());
  shot.addEventListener("contextmenu", (e) => { if (from || held) e.preventDefault(); });
  shot.addEventListener("pointerdown", (e) => { if (e.button) return; const p = at(e); moved = false; from = { x: p[0], y: p[1], cx: e.clientX, cy: e.clientY, t: performance.now() }; try { shot.setPointerCapture(e.pointerId); } catch (x) {} holdT = setTimeout(() => { moved = true; grab(); }, 380); });
  shot.addEventListener("pointermove", (e) => {
    if (!from) return;
    if (!held) { if (Math.hypot(e.clientX - from.cx, e.clientY - from.cy) < 6) return; moved = true; grab(); }
    e.preventDefault(); const p = at(e), now = performance.now(); pts.push([p[0], p[1], Math.round(now - from.t)]); from.t = now;
    if (pts.length >= 40) send(); else if (!sendT) sendT = setTimeout(send, 90);
  });
  const lift = (e) => { clearTimeout(holdT); if (held) { send(); const p = from && e.type === "pointerup" ? at(e) : null; act({ kind: "up", pts: [p ? [p[0], p[1], 0] : [from.x, from.y, 0]] }); } from = null; held = false; };
  shot.addEventListener("pointerup", lift); shot.addEventListener("pointercancel", lift);
  shot.addEventListener("click", (e) => { shot.focus(); if (moved) { moved = false; return; } const r = shot.getBoundingClientRect(); act({ kind: "click", x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }); });
  // keys pressed on the picture go to the page: letters a few at a time, the editing keys one by one
  const KEYS = ["Enter", "Tab", "Backspace", "Delete", "Escape", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"];
  let buf = "", flushT = 0;
  const flush = () => { clearTimeout(flushT); if (buf) { act({ kind: "type", text: buf }); buf = ""; } };
  shot.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1) { e.preventDefault(); buf += e.key; if (buf.length >= 40) flush(); else { clearTimeout(flushT); flushT = setTimeout(flush, 120); } return; }
    if (KEYS.includes(e.key)) { e.preventDefault(); flush(); act({ kind: "key", key: e.key }); }
  });
  shot.addEventListener("paste", (e) => { const t = (e.clipboardData && e.clipboardData.getData("text")) || ""; if (t) { e.preventDefault(); flush(); act({ kind: "type", text: t.slice(0, 200) }); } });
  let wheelT = 0, dy = 0;
  shot.addEventListener("wheel", (e) => { e.preventDefault(); dy += e.deltaY; clearTimeout(wheelT); wheelT = setTimeout(() => { const d = Math.max(-2000, Math.min(2000, dy)); dy = 0; act({ kind: "scroll", dy: d }); }, 80); }, { passive: false });
  document.getElementById("send").addEventListener("click", () => { const t = document.getElementById("txt"); if (t.value) { act({ kind: "type", text: t.value }); t.value = ""; } });
  for (const b of document.querySelectorAll("[data-key]")) b.addEventListener("click", () => act({ kind: "key", key: b.dataset.key }));
  for (const b of document.querySelectorAll("[data-scroll]")) b.addEventListener("click", () => act({ kind: "scroll", dy: Number(b.dataset.scroll) }));
  document.getElementById("done").addEventListener("click", async () => { await fetch(base + "/done", { method: "POST" }); msg.textContent = "Thanks. Odelia carries on; you can close this page."; });
  refresh();
})();`;
