// What a person's hands do on a web form beyond typing in a box and pressing a button: open a drawn dropdown, search it or
// scroll it to the line, walk a calendar that won't take typing, type key by key where a page only hears keys, and answer
// the page's own "Are you sure?". Nothing here decides a value: each is given the approved one and picks exactly that, or
// says it couldn't (test/hands.test.ts).
import type { ElementHandle, Frame, JSHandle, Locator, Page, Request } from "playwright-core";
import { dateOf, type Ymd } from "./derive.ts";

const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const OPTION = '[role="option"], .usa-combo-box__list-option, [role="listbox"] li, [role="menuitemradio"]';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The document a control is in: the page, or the frame that holds it. */
async function docOf(loc: Locator): Promise<Page | Frame> {
  const h = await loc.elementHandle({ timeout: 2000 }).catch(() => null);
  return (await h?.ownerFrame().catch(() => null)) ?? loc.page();
}

/** The caret in the box at this point of the window (parts of its width and height), as a click there would put it. Only a
 *  box: a button, a link or a tick there is left alone. */
export async function focusAt(page: Page, x: number, y: number): Promise<boolean> {
  if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) return false;
  return await page.evaluate(([fx, fy]) => {
    let el = document.elementFromPoint(fx * innerWidth, fy * innerHeight);
    while (el?.shadowRoot) { const in_ = el.shadowRoot.elementFromPoint(fx * innerWidth, fy * innerHeight); if (!in_ || in_ === el) break; el = in_; }
    const named = el?.closest("label") as HTMLLabelElement | null;
    const box = (named?.control ?? el?.closest("input, select, textarea, [contenteditable='true']")) as HTMLElement | null;
    if (!box || /^(submit|button|image|reset|file|checkbox|radio|hidden)$/.test((box as HTMLInputElement).type ?? "")) return false;
    box.focus({ preventScroll: true });
    return true;
  }, [x, y] as const).catch(() => false);
}

/** Where a control is in the window, for her cursor in the live view: its left third, as a person's pointer would sit. */
export async function whereOn(page: Page, loc: Locator): Promise<{ x: number; y: number } | null> {
  const box = await loc.boundingBox({ timeout: 500 }).catch(() => null), v = page.viewportSize() ?? { width: 1280, height: 900 };
  if (!box) return null;
  const x = (box.x + Math.min(box.width / 2, 40)) / v.width, y = (box.y + box.height * 0.6) / v.height;
  return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null;
}

/** The page's own requests to its server that are still on their way, since the last thing she did on it. */
const flights = new WeakMap<Page, { since: number; open: Map<Request, number>; endless: Set<string> }>();
const siteOf = (url: string) => { try { return new URL(url).hostname.split(".").slice(-2).join("."); } catch { return ""; } };
/** She is about to answer or press something: what the page asks its server from now on is about that. */
export function acting(page: Page): void {
  const f = flights.get(page);
  if (f) { f.since = Date.now(); return; }
  const mine = { since: Date.now(), open: new Map<Request, number>(), endless: new Set<string>() };
  flights.set(page, mine);
  // scripts' requests, and a page or a frame going somewhere; never pictures, styles or a counter's beacon
  page.on("request", (r) => { if (/^(xhr|fetch|document)$/.test(r.resourceType()) && siteOf(r.url()) === siteOf(page.url())) mine.open.set(r, Date.now()); });
  const gone = (r: Request) => void mine.open.delete(r);
  page.on("requestfinished", gone); page.on("requestfailed", gone);
}
const pathOf = (r: Request) => r.url().replace(/[?#].*$/, "");
/** Until the agency's server has answered what the page asked it because of the last thing done, as a person waits for
 *  the spinner. State portals draw the whole form again after a choice, and what is typed in the meantime is lost (the
 *  gym's portals, 2026-12-23). A page that asks nothing costs nothing; one kind of request that outlives the wait is one
 *  the page keeps open on purpose, and isn't waited for again. */
export async function settled(page: Page, most = 10_000): Promise<void> {
  const f = flights.get(page); if (!f) return;
  // a round trip to the page, after its own timers have had a turn: a request it set off has been reported by then
  await page.evaluate(() => new Promise<void>((r) => setTimeout(() => setTimeout(r, 0), 0))).catch(() => undefined);
  const waits = () => [...f.open].filter(([r, at]) => at >= f.since - 5 && !f.endless.has(pathOf(r)));
  const until = Date.now() + most; let any = false;
  while (waits().length) { any = true; if (Date.now() > until) { for (const [r] of waits()) f.endless.add(pathOf(r)); return; } await sleep(25); }
  if (any) await page.waitForLoadState("domcontentloaded", { timeout: 5000 }).catch(() => undefined);
}

/** Until the page has finished answering what was just done: its server has replied, and nothing on it changed for a
 *  moment, or time's up. A page that does nothing costs that moment, not a fixed wait. */
export async function quiet(at: Page | Frame, still = 90, most = 900): Promise<void> {
  await settled("mainFrame" in at ? at : at.page());
  await at.evaluate(([s, m]) => new Promise<void>((done) => {
    let t = setTimeout(end, s); const cap = setTimeout(end, m);
    const o = new MutationObserver(() => { clearTimeout(t); t = setTimeout(end, s); });
    o.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "style", "class", "disabled", "aria-hidden", "aria-expanded"] });
    function end() { o.disconnect(); clearTimeout(t); clearTimeout(cap); done(); }
  }), [still, most] as const).catch(() => undefined);
}

/** Something lying over a control: a notice about cookies is declined or closed (never accepted), and the press goes on;
 *  anything else is said, with its words. Null when nothing is in the way. (The gym, 2026-12-23: a cookie bar over a
 *  dropdown's list timed the press out, and the run ended as if the site had failed.) */
export async function clearCover(loc: Locator): Promise<string | null> {
  for (let i = 0; i < 2; i++) {
    if (await loc.click({ trial: true, timeout: 1200 }).then(() => true, () => false)) return null;
    // (evaluated through the element's own handle: in its frame, then, for a form in a frame, in the page around it)
    const el = await loc.elementHandle({ timeout: 2000 }).catch(() => null);
    if (!el) return null;
    let h: JSHandle<Element | null> | null = await el.evaluateHandle((node) => {
      const e = node as Element, r = e.getBoundingClientRect(), root = e.getRootNode() as Document | ShadowRoot;
      const top = root.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
      if (!top || e.contains(top) || top.contains(e)) return null;
      let bar: Element = top;
      for (let x: Element | null = top; x && x !== document.body; x = x.parentElement) if (/fixed|sticky|absolute/.test(getComputedStyle(x).position)) bar = x;
      return bar;
    }).catch(() => null);
    if (!h?.asElement() && (await el.ownerFrame().catch(() => null)) !== loc.page().mainFrame()) {
      const box = await el.boundingBox().catch(() => null);
      h = box ? await loc.page().mainFrame().evaluateHandle(([x, y]) => {
        const top = document.elementFromPoint(x, y);
        if (!top || top instanceof HTMLIFrameElement) return null;
        let bar: Element | null = null;
        for (let e: Element | null = top; e && e !== document.body; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) bar = e;
        return bar;
      }, [box.x + box.width / 2, box.y + box.height / 2] as const).catch(() => null) : null;
    }
    const bar = h?.asElement() as ElementHandle<Element> | null | undefined;
    if (!bar) return null;
    const words = ((await bar.textContent().catch(() => "")) ?? "").replace(/\s+/g, " ").trim();
    let shut = false;
    if (/\bcookies?\b/i.test(words) && !(await bar.$("input:not([type=hidden]), select, textarea"))) {
      const all = await bar.$$("button, [role=button], a"), said: string[] = [];
      for (const b of all) said.push(((await b.textContent().catch(() => "")) || (await b.getAttribute("aria-label").catch(() => "")) || "").replace(/\s+/g, " ").trim());
      const at = [/^(decline|reject|refuse|deny|no,? thanks|(use )?(only |strictly )?(necessary|essential|required)( cookies)?( only)?$)/i, /^(close|dismiss|hide|×|✕|x)$/i].map((re) => said.findIndex((x) => re.test(x))).find((n) => n >= 0);
      if (at !== undefined) shut = await all[at].click({ timeout: 2000 }).then(() => true, () => false);
    }
    if (!shut) return `Something on the page is lying over that: "${words.slice(0, 160)}". Close it first, then try again; decline cookies rather than accept them.`;
    await sleep(120);
  }
  return null;
}

/** Whether a person can see a line: one in a list shut to nothing has its own size and none of it shows (Ant Design keeps
 *  two such copies of a list's first lines, for screen readers, and pressing one chooses nothing). */
const inSight = (o: Locator) => o.evaluate((el) => {
  for (let e: Element | null = el.parentElement ?? (el.getRootNode() as ShadowRoot).host ?? null; e; e = e.parentElement ?? (e.getRootNode() as ShadowRoot).host ?? null) {
    const b = e.getBoundingClientRect(); if ((b.height < 2 || b.width < 2) && /hidden|clip|auto|scroll/.test(getComputedStyle(e).overflow)) return false;
  }
  return true;
}).catch(() => false);

/** The shown list's option whose words are exactly the value, pressed. False when none is (or nothing opened). */
export async function pickOption(at: Page | Frame, value: string, waitMs = 4000): Promise<boolean> {
  const want = norm(value), opts = at.locator(OPTION), until = Date.now() + waitMs;
  await opts.first().waitFor({ state: "visible", timeout: waitMs }).catch(() => undefined);
  let texts = (await opts.allTextContents().catch(() => [] as string[])).slice(0, 1000);
  // another list still open, or this one still filling: looked at until its lines stop changing
  for (let same = 0; same < 5 && Date.now() < until && waitMs > 500 && !texts.some((t) => norm(t) === want);) {
    await sleep(150);
    const now = (await opts.allTextContents().catch(() => [] as string[])).slice(0, 1000);
    same = now.length === texts.length && now.every((t, i) => t === texts[i]) ? same + 1 : 0;
    texts = now;
  }
  for (let i = 0; i < texts.length; i++) {
    if (norm(texts[i]) !== want) continue;
    const o = opts.nth(i);
    if (await o.isVisible().catch(() => false) && await inSight(o)) { await clearCover(o); if (await o.click({ timeout: 5000 }).then(() => true, () => false)) return true; }
  }
  return false;
}

/** What can be seen right now, kept by the browser and never written on the page. */
export const seenNow = (at: Page | Frame) => at.evaluateHandle(() => {
  const s = new WeakSet<Element>();
  for (const e of Array.from(document.querySelectorAll("body *"))) if (e.getClientRects().length && getComputedStyle(e).visibility !== "hidden") s.add(e);
  return s;
}).catch(() => null);

/** The one line that came into view since `before` and says exactly the value, pressed; the list is scrolled to its end
 *  for it. Many portals draw their lists from bare elements that say nothing about being a list (Element UI and Ant
 *  Design, all over Asia; the gym's portals, 2026-12-23), so what tells them apart is that the press opened them. "two"
 *  when more than one line says it. */
export async function pressNew(at: Page | Frame, before: JSHandle<WeakSet<Element>>, value: string, waitMs = 2500): Promise<"pressed" | "none" | "two"> {
  const want = norm(value), until = Date.now() + waitMs;
  for (let last = -1, still = 0; ;) {
    const h = await at.evaluateHandle(([was, w]) => {
      const say = (e: Element) => (e.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
      const shut = (e: Element) => { for (let p = e.parentElement; p; p = p.parentElement) { const b = p.getBoundingClientRect(); if ((b.height < 2 || b.width < 2) && /hidden|clip|auto|scroll/.test(getComputedStyle(p).overflow)) return true; } return false; };
      const on = (e: Element) => e.getClientRects().length > 0 && e.getBoundingClientRect().height > 2 && getComputedStyle(e).visibility !== "hidden" && !shut(e);
      const hit = Array.from(document.querySelectorAll("body *")).filter((e) => !was.has(e) && on(e) && say(e) === w && !/^(SCRIPT|STYLE|OPTION)$/.test(e.tagName));
      // the innermost element of each line that says it
      const lines = hit.filter((e) => !hit.some((x) => x !== e && e.contains(x)));
      return lines.length === 1 ? lines[0] : lines.length > 1 ? "two" : null;
    }, [before, want] as const).catch(() => null);
    const el = h?.asElement() as ElementHandle<Element> | null | undefined;
    if (el) return await el.click({ timeout: 4000 }).then(() => "pressed" as const, () => "none" as const);
    if (h && await h.jsonValue().catch(() => null) === "two") return "two";
    // not among the lines drawn so far: the list that opened is scrolled on, or still filling
    const top = await at.evaluate((was) => {
      const box = Array.from(document.querySelectorAll("body *")).find((e) => !was.has(e) && e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 40 && /auto|scroll/.test(getComputedStyle(e).overflowY));
      if (!box) return -1; box.scrollTop += Math.max(20, box.clientHeight * 0.8); return box.scrollTop;
    }, before).catch(() => -1);
    if (top !== last) { last = top; still = 0; } else if (++still > 6 && Date.now() > until) return "none";
    if (Date.now() > until + 15_000) return "none";
    await sleep(top >= 0 && still === 0 ? 40 : 120);
  }
}

/** Whether a list's box, or the small part of the page it is drawn in, says the choice now. */
const holds = (loc: Locator, value: string) => loc.evaluate((el, w) => {
  const said = (e: Element) => `${(e as HTMLInputElement).value ?? ""} ${e.textContent ?? ""} ${Array.from(e.querySelectorAll("input")).map((x) => x.value).join(" ")}`.replace(/\s+/g, " ").toLowerCase();
  for (let e: Element | null = el, i = 0; e && i < 4 && !e.matches("form, body"); e = e.parentElement, i++) if (said(e).includes(w)) return true;
  return false;
}, norm(value), { timeout: 3000 }).catch(() => false);

/** A box that takes no typing and opens a list of its own: pressed, its exact line pressed, and the box read back. */
export async function chooseShown(loc: Locator, value: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const at = await docOf(loc), over = await clearCover(loc);
  if (over) return { ok: false, error: over };
  const before = await seenNow(at);
  if (!before) return { ok: false, error: "That box didn't open. Look at the page again." };
  // a box drawn see-through over its own picture is pressed where it stands
  await loc.click({ timeout: 5000 }).catch(() => loc.click({ timeout: 3000, force: true }));
  const got = await pressNew(at, before, value);
  void before.dispose().catch(() => undefined);
  if (got !== "pressed") {
    await loc.page().keyboard.press("Escape").catch(() => undefined);
    return { ok: false, error: got === "two" ? `More than one choice says "${value}". Call need_person with the choices it shows.` : `That list has no choice that is exactly "${value}". Call need_person with the choices it shows.` };
  }
  await sleep(120);
  return await holds(loc, value) ? { ok: true } : { ok: false, error: "That box didn't keep the choice. Look at the page again." };
}

/** A dropdown drawn from plain elements: opened, then its exact option pressed; not there, its own search box is typed
 *  in; still not there, the list is scrolled to its end (some draw only the lines in view). */
export async function chooseDrawn(loc: Locator, value: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const at = await docOf(loc);
  const none = { ok: false as const, error: `That dropdown has no choice that is exactly "${value}". Call need_person with the choices it shows.` };
  const over = await clearCover(loc);
  if (over) return { ok: false, error: over };
  const before = await seenNow(at);
  await loc.click({ timeout: 10_000 });
  // lines that say what they are, else whatever the press brought into view
  let done = await pickOption(at, value, 1500);
  if (!done && before) done = (await pressNew(at, before, value)) === "pressed";
  if (!done) done = await pickOption(at, value);
  void before?.dispose().catch(() => undefined);
  if (!done) {
    const search = at.locator('[role="listbox"], [role="dialog"], [role="presentation"], [aria-expanded="true"]').first();
    // the box that took the focus, or a search box beside the open list
    const box = at.locator('input[type="search"]:visible, input[placeholder*="earch"]:visible, input[aria-label*="earch"]:visible, input[aria-autocomplete="list"]:visible').first();
    if (await search.count().catch(() => 0) && await box.count().catch(() => 0)) {
      await box.fill(value, { timeout: 3000 }).catch(() => undefined);
      await sleep(250);
      done = await pickOption(at, value);
    }
  }
  if (!done) {
    const list = at.locator('[role="listbox"]:visible').first();
    for (let i = 0, last = -1; i < 200 && !done && await list.count().catch(() => 0); i++) {
      const top = await list.evaluate((el) => { el.scrollTop += Math.max(20, el.clientHeight * 0.8); return el.scrollTop; }).catch(() => last);
      if (top === last) break;
      last = top; await sleep(40);
      done = await pickOption(at, value, 200);
    }
  }
  if (!done) { await loc.page().keyboard.press("Escape").catch(() => undefined); return none; }
  // read it back: the control, or the small part of the page drawn around it, says the choice; or (where its words are its
  // label) its list closed on it
  await sleep(60);
  const says = await holds(loc, value);
  const open = await loc.getAttribute("aria-expanded", { timeout: 1000 }).catch(() => null);
  return says || open === "false" ? { ok: true } : { ok: false, error: "That dropdown didn't keep the choice. Look at the page again." };
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
/** "March 2024", "Mar 2024", "2024 March" at the head of a calendar, as year * 12 + month. */
export function monthShown(text: string): number | null {
  const y = /\b(1[89]\d\d|20\d\d)\b/.exec(text), w = text.toLowerCase().match(/[a-z]{3,}/g) ?? [];
  const m = w.map((x) => MONTHS.findIndex((n) => n === x || n.slice(0, 3) === x)).find((i) => i >= 0);
  return y && m !== undefined ? Number(y[1]) * 12 + m : null;
}

/** Whether a box's words are this day, in any order of its parts ("03/15/2024", "15 Mar 2024", "2024-03-15"). A day of
 *  12 or less could be read either way round, so both of its numbers must be there and the order is the page's own. */
export function saysDay(text: string, t: Ymd): boolean {
  const same = dateOf(text);
  if (same) return (same.y === t.y && same.m === t.m && same.d === t.d) || (same.y === t.y && same.m === t.d && same.d === t.m);
  const n = (text.match(/\d+/g) ?? []).map(Number);
  return n.includes(t.y) && n.includes(t.d) && (n.includes(t.m) || new RegExp(`\\b${MONTHS[t.m - 1].slice(0, 3)}`, "i").test(text));
}

/** A date box that only its calendar fills: opened, walked to the month, the day pressed, and the box read back. */
export async function pickDay(loc: Locator, t: Ymd): Promise<boolean> {
  const at = await docOf(loc);
  await loc.click({ timeout: 5000 });
  const cal = at.locator('[role="grid"]:visible, table:visible, [class*="calendar"]:visible, [class*="datepicker"]:visible');
  await cal.first().waitFor({ state: "visible", timeout: 3000 }).catch(() => undefined);
  const want = t.y * 12 + t.m - 1;
  /** The calendar's head: the shortest shown words that are only a month and a year. */
  const head = () => at.evaluate(() => {
    const M = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s+(1[89]|20)\d\d$/i;
    for (const e of Array.from(document.querySelectorAll("body *")) as HTMLElement[]) {
      const x = (e.innerText ?? "").replace(/\s+/g, " ").trim();
      if (x.length < 24 && M.test(x) && e.getClientRects().length) return x;
    }
    return "";
  }).catch(() => "");
  const step = (dir: "prev" | "next") => at.getByRole("button", { name: dir === "prev" ? /^(prev(ious)?( month)?|‹|<|←|«)$/i : /^(next( month)?|›|>|→|»)$/i }).locator("visible=true").first();
  for (let i = 0; i < 1500; i++) {
    const now = monthShown(await head());
    if (now === null) return false;
    if (now === want) break;
    const b = step(now > want ? "prev" : "next");
    if (!(await b.count()) || await b.isDisabled().catch(() => true)) return false;
    await b.click({ timeout: 3000 });
    if (monthShown(await head()) === now) { await sleep(200); if (monthShown(await head()) === now) return false; }
  }
  const days = at.locator('[role="gridcell"]:visible, td:visible, [role="grid"] button:visible');
  const texts = await days.allTextContents().catch(() => [] as string[]);
  // the month's own days run 1, 2, 3...: the last week of the month before it, and the first of the next, share numbers
  const first = texts.findIndex((x) => x.trim() === "1");
  const i = first < 0 ? -1 : texts.findIndex((x, k) => k >= first && x.trim() === String(t.d));
  if (i < 0) return false;
  await days.nth(i).click({ timeout: 3000 });
  await sleep(100);
  return saysDay(await loc.inputValue({ timeout: 2000 }).catch(() => ""), t);
}

// ------------------------------------------------------------------ the page's own questions while she presses

/** What the press in progress may answer: on = moving on (never sending), final = the Submit already checked against the
 *  approval (run.ts beforeSubmit). pay: this press pays a fee the owner authorized. */
export type Pressing = { kind: "on" | "final"; next?: string };
const pressing = new WeakMap<Page, Pressing>();
export const pressingOn = (page: Page): Pressing | undefined => pressing.get(page);

/** Runs a press with the page's questions answered for it (sandbox.ts asks mayConfirm). What it opened in a new window on
 *  the agency's own site is returned, for the run to go to in its one window. */
export async function during(page: Page, kind: Pressing["kind"], press: () => Promise<void>): Promise<string | undefined> {
  const p: Pressing = { kind };
  pressing.set(page, p);
  try { await press(); await sleep(p.next ? 0 : 60); return p.next; }
  finally { pressing.delete(page); }
}

const SENDS = /\b(submit|file|filing|send|sign|certif\w*|book|schedule)\b/i;
const NEVER = /\b(pay|payment|paid|charge\w*|purchase|buy|fee|cost|delete|remove|erase|cancel|withdraw|void|discard|lose|lost|leave|log ?out|sign ?out|perjury|swear|oath|declare|attest|agree|consent|authori[sz]e|terms)\b|[$€£¥]\s?\d/i;
/** Words on something she never presses by its position on a picture (sight.ts): it sends, pays, deletes or agrees. */
export const wontPress = (words: string) => SENDS.test(words) || NEVER.test(words);
const ASKS = /\b(continue|proceed|next|sure|save|correct|ready|submit|send|file|ok)\b/i;
/** Whether "Are you sure?" gets a yes. Only a plain question about the very press she made: moving on gets one unless it
 *  would send anything, and Submit gets one because its page was already checked. Money, deleting, leaving, agreeing and
 *  declaring never do, nor do words this doesn't know: those are dismissed, as every dialog was before. */
export function mayConfirm(p: Pressing | undefined, type: string, message: string): boolean {
  if (!p || type !== "confirm" || !message.trim() || message.length > 200 || NEVER.test(message) || !ASKS.test(message)) return false;
  return p.kind === "final" || !SENDS.test(message);
}
