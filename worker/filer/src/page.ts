// Reading a page into a compact state, and turning the worker's stable selectors back into Playwright locators.
//
// Selectors: "label:<text>" (getByLabel, exact), "button:<text>", "link:<text>", or a CSS selector built from
// id or name ("#id", "[name=\"x\"]"). Labels first, so a recorded step survives cosmetic changes to the page.
// Since 2026-12-23 (test/hands.test.ts) also "placeholder:<text>", "text:<words with a click handler>",
// "role:<role>:<name>" for a drawn control, "...@@2" for the third of several alike, and "frame:0.1|..." for a control
// inside the page's own frames.
import type { Frame, Locator, Page } from "playwright-core";
import { secretControl, STAFF_HIDDEN_AUTOCOMPLETE, STAFF_HIDDEN_SOURCE, type PageState } from "./guards.ts";

/** The page as the model sees it. A page that starts a navigation while it's read (a refused jump to another site
 *  included) is read again once it settles. */
export async function pageState(page: Page): Promise<PageState> {
  for (let i = 0; ; i++) {
    try { return await readState(page); }
    catch (e) {
      if (i >= 3 || !/context was destroyed|navigat/i.test(String((e as Error)?.message ?? e))) throw e;
      await page.waitForLoadState("domcontentloaded").catch(() => undefined);
      await page.waitForTimeout(150);
    }
  }
}

/** The frames that are part of this page: the page itself, and every shown frame inside it on the page's own origin (an
 *  agency's form is often in one). Another site's frame is never read or worked: a payment processor's card boxes and an
 *  identity service stay out of her hands, as before; only its address is listed (guards.ts frames). */
async function ownFrames(page: Page): Promise<{ frame: Frame; path: string }[]> {
  const originOf = (u: string) => { try { return new URL(u).origin; } catch { return ""; } };
  const top = originOf(page.url());
  const out: { frame: Frame; path: string }[] = [{ frame: page.mainFrame(), path: "" }];
  const walk = async (f: Frame, path: string, depth: number): Promise<void> => {
    if (depth > 4) return;
    const kids = f.childFrames();
    for (let i = 0; i < kids.length && out.length < 12; i++) {
      const k = kids[i], u = k.url();
      // about:srcdoc and about:blank are written by the page that holds them, which is one of ours
      if (!(u.startsWith("about:") || (top && top !== "null" && originOf(u) === top))) continue;
      const shown = await k.frameElement().then((e) => e.isVisible(), () => false);
      if (!shown) continue;
      const at = path ? `${path}.${i}` : String(i);
      out.push({ frame: k, path: at });
      await walk(k, at, depth + 1);
    }
  };
  await walk(page.mainFrame(), "", 1);
  return out;
}

async function readState(page: Page): Promise<PageState> {
  const parts: PageState[] = [];
  for (const { frame, path } of await ownFrames(page)) {
    try { parts.push(await readFrame(frame, path)); }
    catch (e) { if (path && frame.isDetached()) continue; throw e; }   // a frame that's gone; anything else is read again
  }
  const [top, ...inner] = parts;
  if (!inner.length) return top;
  const all = <T>(f: (p: PageState) => T[]) => parts.flatMap(f);
  return { ...top, headings: all((p) => p.headings).slice(0, 12), controls: all((p) => p.controls), buttons: all((p) => p.buttons), links: all((p) => p.links),
    text: all((p) => (p.text ? [p.text] : [])).join("\n").slice(0, 6000), frames: all((p) => p.frames), markers: all((p) => p.markers), hidden: all((p) => p.hidden ?? []) };
}

async function readFrame(frame: Frame, path: string): Promise<PageState> {
  const s = await frame.evaluate(() => {
    // the document and every open shadow root in it: a web component's boxes are on the page as much as any other
    const roots: (Document | ShadowRoot)[] = [document];
    for (let i = 0; i < roots.length && roots.length < 400; i++) for (const el of Array.from(roots[i].querySelectorAll("*"))) if (el.shadowRoot) roots.push(el.shadowRoot);
    const all = (sel: string) => roots.flatMap((r) => Array.from(r.querySelectorAll(sel)));
    const rootOf = (el: Element) => el.getRootNode() as Document | ShadowRoot;
    const byId = (el: Element, id: string) => rootOf(el).getElementById?.(id) ?? document.getElementById(id);
    const visible = (el: Element) => {
      const r = (el as HTMLElement).getBoundingClientRect();
      const st = getComputedStyle(el as HTMLElement);
      return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none" && seen(el);
    };
    // Where nobody can see it, whatever its size: off the page's edge where no scrolling reaches, or in a part of the
    // page that is transparent, words and all, or shut to nothing. A form keeps a box there that a person leaves empty
    // (the gym, 2026-12-23: she typed the business's name in one). A box that is itself transparent over its own drawing
    // (a styled dropdown) is seen: its words are.
    const hides = new Map<Element, boolean>();
    const seen = (el: Element): boolean => {
      const r = el.getBoundingClientRect();
      if (r.right + scrollX <= 0 || r.bottom + scrollY <= 0) return false;
      for (let e = el.parentElement ?? (el.getRootNode() as ShadowRoot).host ?? null; e; e = e.parentElement ?? (e.getRootNode() as ShadowRoot).host ?? null) {
        let h = hides.get(e);
        if (h === undefined) { const st = getComputedStyle(e), b = e.getBoundingClientRect(); h = parseFloat(st.opacity) < 0.02 || (/hidden|clip/.test(st.overflow) && (b.height < 2 || b.width < 2)); hides.set(e, h); }
        if (h) return false;
      }
      return true;
    };
    const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const FIELD = "input:not([type=hidden]), select, textarea";
    /** The words beside a box nobody labelled: the cell or element just before it (old government tables). Only words with
     *  no box of their own, so it can't be another box's name. */
    const beside = (el: Element): string => {
      const says = (x: Element | null) => { const t = x && !x.matches(`${FIELD}, legend, h1, h2, h3, h4`) && !x.querySelector(`${FIELD}, button, [role=button], [role=radio], [role=checkbox], [role=switch], [role=combobox], [role=textbox]`) && !x.matches("button, [role]:not([role=presentation]):not([role=heading])")
        && !x.previousElementSibling?.matches("input[type=radio], input[type=checkbox], [role=radio], [role=checkbox], [role=switch]") && visible(x) ? clean((x as HTMLElement).innerText) : ""; return t.length > 1 && t.length <= 160 ? t : ""; };
      const cell = el.closest("td, th, dd");
      if (cell) { for (let c = cell.previousElementSibling; c; c = c.previousElementSibling) { const t = says(c); if (t) return t; if (c.querySelector(FIELD)) break; } }
      let at: Element = el;
      for (let up = 0; up < 3; up++) {
        let words = "";
        for (let n = at.previousSibling; n; n = n.previousSibling) {
          if (n.nodeType === 3) { words = clean(n.textContent) + (words ? " " + words : ""); if (words) break; continue; }
          if (n.nodeType !== 1) continue;
          const e = n as Element;
          if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName) || !visible(e)) continue;
          words = says(e); break;
        }
        if (words.length > 1 && words.length <= 160) return words;
        const p = at.parentElement;
        if (!p || p.matches("form, body, tr, table, main, section") || p.querySelectorAll(FIELD).length > 1) break;
        at = p;
      }
      return "";
    };
    /** What a box is called and how it was found: "label" is what getByLabel finds too. */
    const labelOf = (el: HTMLElement): { text: string; by: "label" | "named" | "placeholder" | "beside" | "" } => {
      const x = wordsOf(el);
      return x.by === "label" && !byLabel(el).includes(x.text) ? { ...x, by: "named" } : x;
    };
    /** What getByLabel matches a box by: each element aria-labelledby names, alone; else aria-label; else its labels. A box
     *  whose shown label and aria-label differ (San Francisco's registration: "...this business? *" and "...this
     *  business?"), or that several elements name together (California's tax calculator), isn't found by the words on the
     *  page, so it goes by its id (src/road.ts, 2026-12-23). */
    const byLabel = (el: HTMLElement): string[] => {
      const named = (el.getAttribute("aria-labelledby") ?? "").split(/\s+/).map((x) => (x ? byId(el, x) : null)).filter((x) => !!x);
      if (named.length) return named.map((x) => clean(x!.textContent));
      const aria = clean(el.getAttribute("aria-label")); if (aria) return [aria];
      return Array.from((el as HTMLInputElement).labels ?? []).map((l) => clean(l.textContent));
    };
    const wordsOf = (el: HTMLElement): { text: string; by: "label" | "placeholder" | "beside" | "" } => {
      const id = el.getAttribute("id");
      if (id) { const l = rootOf(el).querySelector(`label[for="${CSS.escape(id)}"]`); if (l && clean(l.textContent)) return { text: clean(l.textContent), by: "label" }; }
      const wrap = el.closest("label"); if (wrap && clean(wrap.textContent)) return { text: clean(wrap.textContent), by: "label" };
      const aria = clean(el.getAttribute("aria-label")); if (aria) return { text: aria, by: "label" };
      const by = el.getAttribute("aria-labelledby"); if (by) { const t = clean(by.split(/\s+/).map((x) => byId(el, x)?.textContent ?? "").join(" ")); if (t) return { text: t, by: "label" }; }
      const near = beside(el); if (near) return { text: near, by: "beside" };
      const ph = clean(el.getAttribute("placeholder")); return ph ? { text: ph, by: "placeholder" } : { text: "", by: "" };
    };
    /** The question a choice answers: its fieldset's legend, its group's own name, or the words just before the group. */
    const groupOf = (el: Element, label: string): string => {
      const g = el.closest("fieldset, [role=radiogroup], [role=group]");
      let t = "";
      if (g) {
        const by = g.getAttribute("aria-labelledby");
        t = clean(g.getAttribute("aria-label")) || (by ? clean(by.split(/\s+/).map((x) => byId(g, x)?.textContent ?? "").join(" ")) : "") || clean(g.querySelector(":scope > legend")?.textContent);
      }
      if (!t && el.getAttribute("name")) {
        // no fieldset: the nearest part of the page that holds the whole group, and the words in it before the first
        const same = all(`input[type="${el.getAttribute("type")}"]`).filter((x) => x.getAttribute("name") === el.getAttribute("name"));
        let p = el.parentElement; while (p && same.length > 1 && !same.every((x) => p!.contains(x))) p = p.parentElement;
        for (let up = 0; p && up < 3 && !t && same.length > 1 && !p.matches("form, body, main"); up++, p = p.parentElement) {
          const range = document.createRange(); range.setStart(p, 0); range.setEndBefore(same[0].closest("label") ?? same[0]);
          t = clean(range.toString()); if (t.length > 200 || p.querySelectorAll(FIELD).length > same.length) t = "";
        }
      }
      return t && t !== label && t.length <= 200 ? t : "";
    };
    const isOff = (el: Element) => (el as HTMLInputElement).disabled === true || el.getAttribute("aria-disabled") === "true";
    const labels = new Map<string, number>(), names = new Map<string, number>(), ids = new Map<string, number>(), tags = new Map<string, number>();
    const up = (m: Map<string, number>, k: string) => { const n = m.get(k) ?? 0; m.set(k, n + 1); return n; };
    const controls: unknown[] = [];
    const nativeOf = (el: Element) => /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
    // drawn controls: a dropdown, checkbox, radio, switch or text box made of plain elements, which a person works like
    // any other. One that wraps a real box is that box's own dressing, and is left to it.
    const DRAWN = "[role=combobox], [aria-haspopup=listbox], [role=checkbox], [role=radio], [role=switch], [contenteditable='true'], [contenteditable=''], [role=textbox]";
    for (const el of all(`input, select, textarea, ${DRAWN}`) as HTMLInputElement[]) {
      const native = nativeOf(el), role = (el.getAttribute("role") ?? "").toLowerCase();
      const tag = native ? el.tagName.toLowerCase() : /^(checkbox|radio|switch)$/.test(role) ? "input" : role === "combobox" || el.getAttribute("aria-haspopup") === "listbox" ? "select" : "textarea";
      const nthTag = native ? up(tags, el.tagName.toLowerCase()) : -1;
      const type = native ? (el.getAttribute("type") ?? (el.tagName === "SELECT" ? "select" : el.tagName === "TEXTAREA" ? "textarea" : "text")).toLowerCase()
        : tag === "input" ? (role === "radio" ? "radio" : "checkbox") : tag;
      if (["hidden", "submit", "button", "image", "reset"].includes(type)) continue;
      if (!native && (el.querySelector("input:not([type=hidden]), select, textarea") || el.closest("label")?.querySelector("input, select, textarea"))) continue;
      if (tag === "textarea" && !native && el.parentElement?.closest("[contenteditable='true'], [contenteditable='']")) continue;
      let { text: label, by } = labelOf(el);
      const own = !native ? clean(el.textContent) : "";
      if (!native && tag === "input" && by !== "label" && by !== "named" && own) { label = own; by = ""; }
      const nth = label && by !== "" ? up(labels, `${by} ${label}`) : 0;
      const name = el.getAttribute("name") ?? "", id = el.getAttribute("id") ?? "";
      if (name) up(names, name); if (id) up(ids, id);
      // a checkbox or radio a site hides and draws on its label (USWDS, FinCEN, SF, Georgia's GenTax) counts when its label shows
      const drawnOnLabel = (type === "checkbox" || type === "radio") && (() => {
        const l = (id ? rootOf(el).querySelector(`label[for="${CSS.escape(id)}"]`) : null) ?? el.closest("label");
        return !!l && visible(l);
      })();
      if (!visible(el) && type !== "file" && !drawnOnLabel) continue;
      const list = !native && tag === "select" ? (el.getAttribute("aria-controls") ?? el.getAttribute("aria-owns") ?? "").split(/\s+/).map((x) => (x ? byId(el, x) : null)).find(Boolean) : null;
      const opts = native && el.tagName === "SELECT" ? Array.from((el as unknown as HTMLSelectElement).options) : list ? Array.from(list.querySelectorAll("[role=option]")) : null;
      controls.push({
        tag, type, label, by, nth, nthTag, native, own, role, name, id,
        autocomplete: (el.getAttribute("autocomplete") ?? "").toLowerCase(),
        value: !native ? (tag === "input" ? "" : own.slice(0, 200)) : type === "password" ? (el.value ? "(filled)" : "") : type === "file" ? "" : String(el.value ?? "").slice(0, 200),
        options: opts?.length ? opts.map((o) => clean(o.textContent)).slice(0, 400) : undefined,
        // a list's value is the site's own code ("4: 4", "5"); what it shows is the choice a person made
        ...(native && el.tagName === "SELECT" ? { shown: clean((el as unknown as HTMLSelectElement).selectedOptions[0]?.textContent).slice(0, 200) } : {}),
        checked: type === "checkbox" || type === "radio" ? (native ? el.checked : el.getAttribute("aria-checked") === "true") : undefined,
        // how the field wants its value: its own hint ("dd.mm.yyyy", "10-digit, for example 999-999-9999"), a placeholder
        // that isn't its label, its title; and how many characters it takes (a 2-digit day, a 3-digit area code)
        ...((h) => (h && h !== label ? { hint: h.slice(0, 160) } : {}))(clean([
          (el.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => (x ? byId(el, x)?.textContent ?? "" : "")).join(" "),
          el.getAttribute("placeholder") !== label ? el.getAttribute("placeholder") : "", el.getAttribute("title"),
        ].filter(Boolean).join(" "))),
        ...(el.maxLength > 0 && el.maxLength < 100 ? { max: el.maxLength } : {}),
        ...(type === "checkbox" || type === "radio" ? ((g) => (g ? { group: g } : {}))(groupOf(el, label)) : {}),
        ...(isOff(el) ? { off: true } : {}),
        ...(el.required || el.getAttribute("aria-required") === "true" ? { required: true } : {}),
        ...(!native ? { drawn: true } : {}),
      });
    }
    const pressable = all("button, input[type=submit], input[type=button], [role=button]") as HTMLElement[];
    /** A row's or card's words, to tell one "Edit" from the next. */
    const rowOf = (el: Element) => { const r = el.closest("tr, li, [role=row], fieldset"); return r ? clean((r as HTMLElement).innerText).slice(0, 80) : ""; };
    const buttons = pressable.filter(visible).map((b) => ({ text: clean(b.textContent || (b as HTMLInputElement).value || b.getAttribute("aria-label")), off: isOff(b), row: rowOf(b), plain: false })).filter((b) => b.text);
    // words that act as a button without being one: a click handler of their own on something that isn't a control
    for (const e of all("[onclick]") as HTMLElement[]) {
      if (buttons.length > 80 || !visible(e) || e.closest("button, a[href], label, input, select, textarea, [role]") || e.querySelector("button, a[href], input, select, textarea, [role]")) continue;
      const t = clean(e.textContent); if (t && t.length <= 60) buttons.push({ text: t, off: false, row: "", plain: true });
    }
    const links = (all("a[href]") as HTMLAnchorElement[]).filter(visible)
      .map((a) => ({ text: clean(a.textContent), href: a.href })).filter((a) => a.text).slice(0, 40);
    const frames = all("iframe").map((f) => f.getAttribute("src") ?? "");
    const markers = all("[class*=captcha], [id*=captcha], .g-recaptcha, .h-captcha, .cf-turnstile").map((e) => `${e.className} ${e.id}`);
    return {
      url: location.href, title: document.title,
      headings: (all("h1, h2, h3") as HTMLElement[]).filter(visible).map((h) => clean(h.textContent)).slice(0, 12),
      controls, labels: Array.from(labels.entries()), names: Array.from(names.entries()), ids: Array.from(ids.entries()), buttons, links, frames, markers,
      ...readable(),
    };
    /** The text a person sees, and what's hidden from them: tiny, transparent, the colour of its background, off-screen. */
    function readable() {
      const shown: string[] = [], hidden: string[] = [];
      const above = (e: Element): Element | null => e.parentElement ?? (e.getRootNode() as ShadowRoot).host ?? null;
      const bgOf = (el: Element | null): string => { for (let e = el; e; e = above(e)) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; } return "rgb(255, 255, 255)"; };
      for (const root of roots) {
        const walker = document.createTreeWalker(root === document ? document.body ?? document.documentElement : root, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const t = clean(n.textContent); const el = n.parentElement ?? (root as ShadowRoot).host;
          if (!t || !el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
          const st = getComputedStyle(el), r = el.getBoundingClientRect();
          if (st.display === "none" || st.visibility === "hidden" || !el.getClientRects().length) continue;   // innerText leaves these out too
          const tiny = parseFloat(st.fontSize) < 4, faint = parseFloat(st.opacity) < 0.05 || /rgba\([^)]*, 0\)$/.test(st.color);
          const same = st.color === bgOf(el), off = r.right < 0 || r.bottom < 0 || r.width < 2 || r.height < 2;
          (tiny || faint || same || off ? hidden : shown).push(t);
        }
      }
      return { text: shown.join("\n").slice(0, 6000), hidden: hidden.join(" ").slice(0, 2000) ? [hidden.join(" ").slice(0, 2000)] : [] };
    }
  });
  type Raw = Omit<PageState["controls"][number], "selector"> & { by: string; nth: number; nthTag: number; native: boolean; own: string; role: string };
  const dup = new Map(s.labels as [string, number][]), names = new Map(s.names as [string, number][]), ids = new Map(s.ids as [string, number][]);
  const at = path ? `frame:${path}|` : "";
  /** The steadiest name for a control: its label when only it has one, then its id, its name, its own words, and only
   *  then which one it is among those with the same words ("label:Name@@1", counted from 0). */
  const pick = (c: Raw): string => {
    const one = dup.get(`${c.by} ${c.label}`) === 1;
    if (c.label && c.by === "label" && one && c.type !== "radio") return `label:${c.label}`;
    if (c.id && (ids.get(c.id) ?? 0) === 1) return `#${/^[A-Za-z_][\w-]*$/.test(c.id) || !/[.:[\]\s/]/.test(c.id) ? c.id : c.id.replace(/[^\w-]/g, (x) => `\\${x}`)}`;
    // (a radio's name is its whole group's: it says which one only when the group is one)
    if (c.name && (names.get(c.name) ?? 0) === 1) return `[name="${c.name}"]`;
    if (c.label && c.by === "label") return one ? `label:${c.label}` : `label:${c.label}@@${c.nth}`;
    if (c.label && c.by === "placeholder") return one ? `placeholder:${c.label}` : `placeholder:${c.label}@@${c.nth}`;
    if (!c.native && c.own && c.role) return `role:${c.role}:${c.own}`;
    if (c.native) return `${c.tag}@@${c.nthTag}`;
    return c.id ? `#${c.id}` : c.role ? `[role="${c.role}"]` : `[contenteditable]`;
  };
  const controls = (s.controls as Raw[]).map((c) => {
    const { by: _by, nth: _nth, nthTag: _t, native: _n, own: _o, role: _r, ...rest } = c;
    return {
      ...rest,
      // what a person typed on an SSN, card, bank or code line is never read back: the model and the logs see only that
      // the line has something in it
      value: c.value && secretControl(c) ? "(filled)" : c.value,
      ...(rest.shown && secretControl(c) ? { shown: "(filled)" } : {}),
      selector: at + pick(c),
    };
  });
  const seen = new Map<string, number>();
  const buttons = (s.buttons as { text: string; off: boolean; row: string; plain: boolean }[]).map((b) => {
    const base = `${b.plain ? "text" : "button"}:${b.text}`, n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return { base, n, b };
  }).map(({ base, n, b }) => ({
    selector: at + (n ? `${base}@@${n}` : base), text: b.text, ...(b.off ? { off: true } : {}),
    ...((seen.get(base) ?? 0) > 1 && b.row && b.row !== b.text ? { row: b.row } : {}),
  }));
  return {
    url: s.url, title: s.title, headings: s.headings, controls, buttons,
    links: s.links.map((l: { text: string; href: string }) => ({ selector: `${at}link:${l.text}`, text: l.text, href: l.href })),
    text: s.text, frames: s.frames, markers: s.markers, hidden: s.hidden,
  };
}

/** Where the page's human check is in the window, as parts of its width and height, with a little around it: what the
 *  person's phone shows big (live.ts). The open picture puzzle when there is one, else the tick box or the typed kind.
 *  Only where it is: nothing in it is read, and nothing answers it. */
export async function puzzleBox(page: Page): Promise<{ x: number; y: number; w: number; h: number } | null> {
  return await page.evaluate(() => {
    const roots: (Document | ShadowRoot)[] = [document];
    for (let i = 0; i < roots.length && roots.length < 200; i++) for (const el of Array.from(roots[i].querySelectorAll("*"))) if (el.shadowRoot) roots.push(el.shadowRoot);
    const all = (sel: string) => roots.flatMap((r) => Array.from(r.querySelectorAll(sel)));
    const box = (el: Element) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 30 && r.height > 20 && s.visibility !== "hidden" && parseFloat(s.opacity) > 0.05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? r : null; };
    const HOST = /recaptcha|hcaptcha|challenges\.cloudflare\.com|turnstile|arkoselabs|funcaptcha/i;
    const frames = all("iframe").filter((f) => HOST.test(f.getAttribute("src") ?? "") && !/size=invisible/.test(f.getAttribute("src") ?? "")).map(box).filter((r) => !!r) as DOMRect[];
    const big = frames.filter((r) => r.height > 200).sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const found = big ? [big] : frames.length ? frames : (all("img[src*=captcha i], img[id*=captcha i], input[name*=captcha i], input[id*=captcha i], .g-recaptcha, .h-captcha, .cf-turnstile").map(box).filter((r) => !!r) as DOMRect[]);
    if (!found.length) return null;
    let l = Math.min(...found.map((r) => r.left)) - 16, t = Math.min(...found.map((r) => r.top)) - 16, r = Math.max(...found.map((x) => x.right)) + 16, b = Math.max(...found.map((x) => x.bottom)) + 16;
    const grow = Math.max(0, 340 - (r - l)) / 2, tall = Math.max(0, 200 - (b - t)) / 2;
    l = Math.max(0, l - grow); r = Math.min(innerWidth, r + grow); t = Math.max(0, t - tall); b = Math.min(innerHeight, b + tall);
    return { x: l / innerWidth, y: t / innerHeight, w: (r - l) / innerWidth, h: (b - t) / innerHeight };
  }).catch(() => null);
}

/** A person has answered the page's CAPTCHA: the widget's own response field has its token. Read only, never written:
 *  Placetta never solves a CAPTCHA, it only sees that the person did. */
export async function captchaAnswered(page: Page): Promise<boolean> {
  return await page.evaluate(() => Array.from(document.querySelectorAll('[name^="g-recaptcha-response"], [name="h-captcha-response"], [name="cf-turnstile-response"]'))
    .some((e) => !!(e as HTMLInputElement).value)).catch(() => false);
}

/** Marks every line the team's live view covers (guards.ts staffHides, the same rule run in the page). A mark stays put,
 *  so a password line a person switches to plain text stays covered. */
const HIDDEN_ATTR = "data-placetta-hidden";
export async function tagHidden(page: Page): Promise<void> {
  for (const frame of page.frames()) {
    try {
      await frame.evaluate(([src, attr, acs]) => {
        const re = new RegExp(src, "i");
        const roots: (Document | ShadowRoot)[] = [document];
        for (let i = 0; i < roots.length && roots.length < 400; i++) for (const el of Array.from(roots[i].querySelectorAll("*"))) if (el.shadowRoot) roots.push(el.shadowRoot);
        for (const root of roots) for (const el of Array.from(root.querySelectorAll("input, select, textarea, [contenteditable]")) as HTMLInputElement[]) {
          if (el.hasAttribute(attr)) continue;
          const type = (el.getAttribute("type") ?? "").toLowerCase(), ac = (el.getAttribute("autocomplete") ?? "").toLowerCase();
          const id = el.getAttribute("id");
          const label = [id ? root.querySelector(`label[for="${CSS.escape(id)}"]`)?.textContent : "", el.closest("label")?.textContent, el.getAttribute("aria-label"), el.closest("td, th, dd")?.previousElementSibling?.textContent].filter(Boolean).join(" ");
          const said = `${label} ${el.getAttribute("name") ?? ""} ${id ?? ""} ${el.getAttribute("placeholder") ?? ""}`.replace(/[_-]+/g, " ");
          if (type === "password" || /^cc-/.test(ac) || (acs as readonly string[]).includes(ac) || re.test(said)) el.setAttribute(attr, "1");
        }
      }, [STAFF_HIDDEN_SOURCE, HIDDEN_ATTR, STAFF_HIDDEN_AUTOCOMPLETE] as const);
    } catch (e) { if (!frame.isDetached()) throw e; }
  }
}

/** The team's live view of a page (live.ts StaffGuard): a picture with every owner's line covered, and whether the line
 *  in focus is one of them (staff can't type there). Fails closed: if the page can't be marked, no picture. */
export function staffGuard(page: Page) {
  return {
    async shot(): Promise<Uint8Array> {
      await tagHidden(page);
      return await page.screenshot({ type: "jpeg", quality: 70, mask: page.frames().map((f) => f.locator(`[${HIDDEN_ATTR}]`)), maskColor: "#3a3936" });
    },
    async typingBlocked(): Promise<boolean> {
      try {
        await tagHidden(page);
        for (const f of page.frames()) {
          if (await f.evaluate((attr) => {
            let a: Element | null = document.activeElement;
            while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
            return !!a?.closest(`[${attr}]`);
          }, HIDDEN_ATTR)) return true;
        }
        return false;
      } catch { return true; }
    },
  };
}

/** The selector as a Playwright locator. */
/** Tick or untick a checkbox or radio. Many government sites (USWDS, FinCEN's BOI e-filing) hide the real input and draw
 *  their own box on its label, so Playwright's setChecked waits on an input nobody can see. Try it briefly, then click
 *  the input's label, then set it directly; each counts only when the input really ends up in that state. */
export async function tick(loc: Locator, on: boolean): Promise<void> {
  const ok = async () => (await loc.isChecked({ timeout: 2000 }).catch(() => !on)) === on;
  try { await loc.setChecked(on, { timeout: 5000 }); if (await ok()) return; } catch { /* hidden input: try its label */ }
  // its label, found from the box itself, so a box inside a frame or a web component has one too
  const label = (await loc.evaluateHandle((el) => (el as HTMLInputElement).labels?.[0] ?? null).catch(() => null))?.asElement();
  if (label && (on || (await loc.getAttribute("type").catch(() => "")) !== "radio")) {
    await label.click({ timeout: 5000 }).catch(() => {});
    if (await ok()) return;
  }
  await loc.setChecked(on, { force: true, timeout: 5000 }).catch(() => {});
  if (await ok()) return;
  throw new Error(`Couldn't ${on ? "tick" : "untick"} that box on the page.`);
}

export function locate(page: Page, selector: string): Locator {
  let at: Page | Frame = page, sel = selector;
  const inFrame = /^frame:([\d.]+)\|/.exec(sel);
  if (inFrame) {
    sel = sel.slice(inFrame[0].length);
    let f: Frame | undefined = page.mainFrame();
    for (const n of inFrame[1].split(".")) f = f?.childFrames()[Number(n)];
    if (!f) return page.locator("placetta-frame-gone");   // the frame left: no element, so the step is refused as such
    at = f;
  }
  const which = /@@(\d+)$/.exec(sel);
  if (which) sel = sel.slice(0, which.index);
  const loc = find(at, sel);
  return which ? loc.nth(Number(which[1])) : loc;
}

function find(at: Page | Frame, selector: string): Locator {
  if (selector.startsWith("label:")) return at.getByLabel(selector.slice(6), { exact: true });
  if (selector.startsWith("placeholder:")) return at.getByPlaceholder(selector.slice(12), { exact: true });
  if (selector.startsWith("text:")) return at.getByText(selector.slice(5), { exact: true });
  const role = /^role:(\w+):([\s\S]+)$/.exec(selector);
  if (role) return at.getByRole(role[1] as "checkbox", { name: role[2], exact: true });
  // by its accessible name, or (Georgia's GenTax hides its step buttons from the accessibility tree) by its own text
  if (selector.startsWith("button:")) {
    const name = selector.slice(7), exact = new RegExp(`^\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`);
    return at.getByRole("button", { name, exact: true }).or(at.locator("button, input[type=submit], input[type=button]").filter({ hasText: exact, visible: true }));
  }
  if (selector.startsWith("link:")) return at.getByRole("link", { name: selector.slice(5), exact: true });
  return at.locator(selector);
}

/** The page's main heading, for checking a recorded step is on the same page. */
export const headingOf = (s: PageState) => s.headings[0] ?? s.title;

/** The visible text the model gets: at most 2,000 characters. */
export const shortText = (s: PageState) => s.text.replace(/\n{3,}/g, "\n\n").slice(0, 2000);
