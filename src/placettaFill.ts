/* Placetta Fill (the founder, 2026-12-05: "give staff a system that can fill out every form even the ones normal ones
   cant fill out and file"). Odelia's own filer drives a browser on the agencies Placetta has checked; some agencies
   refuse automated browsers, and most forms abroad have no route of hers at all. A Placetta specialist files those by
   hand (white glove), in their own browser, signed in as themselves. Placetta Fill is what fills the page for them: one
   click on the agency's own page fills every field it can match from what the owner approved, and lists the rest with a
   copy button each. It works like a password manager's autofill, in the specialist's session:
     - it never presses submit, next or pay: the specialist reads the page and sends it;
     - it never writes over a field that already has something in it;
     - it never types a passport, a Social Security number, a bank or card number or a password, and fills no field that
       asks for one (those stay with the person they belong to);
     - a field whose label fits two approved values equally well is left empty and named, never guessed.
   The same function runs on the page (as a bookmarklet, or pasted in the browser's console where a site's security
   settings block bookmarklets) and in the tests (scripts/placetta-fill-test.mjs). */

export type FillEntry = { labels: string[]; value: string };
export type FillResult = { filled: { label: string; field: string }[]; unused: FillEntry[]; ambiguous: string[]; skippedSecret: number };

/** What may never be filled, by its label or the page's: the person's own numbers and secrets. */
export const SECRET_LABEL = /passport|social security|\bssn\b|\bitin\b|account (number|no)|routing|card number|\bcvv\b|\bcvc\b|password|\bpin\b|security code|[护護]照|社[会會]安全|[账賬帳][号號]|[账賬帳][户戶][号號][码碼]|卡[号號]|密[码碼]/i;

/** The approved fields, both languages' labels, without anything secret or empty. */
export function fillEntries(fields: { label: { en: string; zh: string }; value: string }[]): FillEntry[] {
  return fields
    .filter(f => f.value && f.value.trim() && f.value !== "-" && !SECRET_LABEL.test(f.label.en) && !SECRET_LABEL.test(f.label.zh))
    .map(f => ({ labels: [f.label.en, f.label.zh].filter(Boolean), value: f.value.trim() }));
}

/** Runs on the agency's page. Self-contained on purpose (it is serialized with toString): no imports, no outer names. */
export function fillOnPage(entries: { labels: string[]; value: string }[], expires = 0): FillResult {
  // a fill link holds a customer's values: after its hours it fills nothing and says where to get a fresh one
  if (expires && Date.now() > expires) {
    const old = document.getElementById("placetta-fill"); if (old) old.remove();
    const box = document.createElement("div"); box.id = "placetta-fill";
    box.setAttribute("style", "position:fixed;right:16px;bottom:16px;z-index:2147483647;width:320px;background:#fff;color:#1d1d1f;border:1px solid #d7d2c8;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.18);font:13px/1.45 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;padding:14px 16px");
    box.textContent = "This Placetta Fill has expired, so it filled nothing. Open the filing in Placetta's filing queue for a fresh one, and delete this bookmark.";
    document.body.append(box);
    const none: FillResult = { filled: [], unused: entries, ambiguous: [], skippedSecret: 0 };
    (window as unknown as { __placettaFill?: FillResult }).__placettaFill = none;
    return none;
  }
  const SECRET = /passport|social security|\bssn\b|\bitin\b|account (number|no)|routing|card number|\bcvv\b|\bcvc\b|password|\bpin\b|security code|护照|社会安全|账号|账户号码|卡号|密码/i;
  const STOP = new Set(["the", "a", "an", "of", "your", "you", "please", "enter", "required", "optional", "this", "for", "if", "any", "e", "g", "eg", "i", "is", "and", "or", "in", "to", "on"]);
  const SAME: Record<string, string> = { telephone: "phone", tel: "phone", mobile: "phone", cell: "phone", "e-mail": "email", mail: "email", postal: "zip", postcode: "zip", zipcode: "zip", fein: "ein", tin: "ein", company: "business", organization: "business", organisation: "business", entity: "business", firm: "business", corporation: "business", llc: "business", firstname: "first", lastname: "last", surname: "last", forename: "first", given: "first", family: "last", province: "state", region: "state", street: "address", addr: "address", address1: "address", line1: "address", dob: "birth", birthdate: "birth", 电话: "phone", 手机: "phone", 邮箱: "email", 电子邮件: "email", 邮编: "zip", 公司: "business", 企业: "business", 地址: "address", 名称: "name", 姓名: "name" };
  const words = (s: string): string[] => (s || "")
    .replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-.[\]:*()/#,?]+/g, " ").toLowerCase()
    .split(/\s+/).map(w => SAME[w] ?? w).filter(w => w && !STOP.has(w));
  const score = (a: string[], b: string[]): number => {
    if (!a.length || !b.length) return 0;
    const A = new Set(a), B = new Set(b);
    let common = 0; A.forEach(w => { if (B.has(w)) common++; });
    return (2 * common) / (A.size + B.size);   // Dice: a long agency label that holds every word of the approved one still fits
  };
  const text = (n: Element | null): string => (n?.textContent ?? "").replace(/\s+/g, " ").trim();
  const describe = (el: HTMLElement, doc: Document): string[] => {
    const out: string[] = [];
    const input = el as HTMLInputElement;
    if (input.labels) input.labels.forEach(l => { const c = l.cloneNode(true) as HTMLElement; c.querySelectorAll("input,select,textarea").forEach(x => x.remove()); out.push(text(c)); });
    const aria = el.getAttribute("aria-label"); if (aria) out.push(aria);
    const by = el.getAttribute("aria-labelledby"); if (by) out.push(by.split(/\s+/).map(id => text(doc.getElementById(id))).join(" "));
    for (const a of ["placeholder", "title"]) { const v = el.getAttribute(a); if (v) out.push(v); }
    const row = el.closest("tr"); if (row) { const th = row.querySelector("th"); if (th) out.push(text(th)); else { const first = row.querySelector("td"); if (first && !first.contains(el)) out.push(text(first)); } }
    const prev = el.previousElementSibling; if (prev && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(prev.tagName) && text(prev).length < 80) out.push(text(prev));
    const parent = el.parentElement; if (parent && parent.querySelectorAll("input,select,textarea").length === 1 && text(parent).length < 80) out.push(text(parent));
    for (const a of ["name", "id"]) { const v = el.getAttribute(a); if (v && !/^[a-f0-9-]{16,}$/i.test(v)) out.push(v); }
    return out.filter(Boolean);
  };
  const visible = (el: HTMLElement) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const fire = (el: HTMLElement) => { for (const t of ["input", "change"]) el.dispatchEvent(new Event(t, { bubbles: true })); el.dispatchEvent(new Event("blur")); };
  const setValue = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const set = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (set) set.call(el, v); else el.value = v;
    fire(el);
  };
  const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const asDate = (v: string): string | null => {
    let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v); if (m) return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
    return null;
  };

  const docs: Document[] = [document];
  document.querySelectorAll("iframe").forEach(f => { try { if (f.contentDocument) docs.push(f.contentDocument); } catch { /* another site's frame */ } });

  const result: FillResult = { filled: [], unused: [], ambiguous: [], skippedSecret: 0 };
  const used = new Set<number>();
  const radiosDone = new Set<string>();
  const ent = entries.map(e => ({ ...e, w: e.labels.map(words) }));
  for (const doc of docs) {
    const controls = Array.from(doc.querySelectorAll<HTMLElement>("input, select, textarea"));
    for (const el of controls) {
      const input = el as HTMLInputElement;
      const type = (input.type || "").toLowerCase();
      if (/^(hidden|submit|button|image|reset|file|password)$/.test(type) || input.disabled || input.readOnly || !visible(el)) continue;
      const desc = describe(el, doc);
      if (desc.some(d => SECRET.test(d))) { result.skippedSecret++; continue; }
      if (type === "radio") {
        // a group: the radio whose own label is the approved value, under the group's question
        const name = input.name; if (!name || radiosDone.has(name)) continue;
        const group = Array.from(doc.querySelectorAll<HTMLInputElement>(`input[type=radio][name="${CSS.escape(name)}"]`));
        if (group.some(r => r.checked)) { radiosDone.add(name); continue; }
        const q = group[0].closest("fieldset")?.querySelector("legend");
        const qw = words(q ? text(q) : name);
        let best = -1, bestScore = 0;
        ent.forEach((e, i) => { const s = Math.max(...e.w.map(w => score(qw, w))); if (s > bestScore) { bestScore = s; best = i; } });
        if (best < 0 || bestScore < 0.6) continue;
        const want = plain(ent[best].value);
        const pick = group.find(r => describe(r, doc).some(d => plain(d) === want));
        if (pick) { pick.click(); radiosDone.add(name); used.add(best); result.filled.push({ label: ent[best].labels[0], field: name }); }
        continue;
      }
      if (type === "checkbox") continue;   // a box is a choice the specialist makes (an agreement, a declaration), never Placetta
      if ((el as HTMLInputElement).value && el.tagName !== "SELECT") continue;   // never write over what's there
      // the best approved value for this field, or none when two fit equally
      const scores = ent.map(e => Math.max(...desc.map(d => Math.max(...e.w.map(w => score(words(d), w))))));
      const top = Math.max(0, ...scores);
      if (top < 0.6) continue;
      const i = scores.indexOf(top);
      // another approved value nearly as fitting ("First name": the organizer's or the agent's?) means choose, not guess
      if (ent.some((e, k) => k !== i && e.value !== ent[i].value && scores[k] >= Math.max(0.5, top - 0.2))) { result.ambiguous.push(desc[0] ?? ""); continue; }
      const v = ent[i].value;
      if (el.tagName === "SELECT") {
        const sel = el as HTMLSelectElement;
        if (sel.selectedIndex > 0) continue;
        const want = plain(v);
        const opt = Array.from(sel.options).find(o => plain(o.text) === want || plain(o.value) === want) ?? Array.from(sel.options).find(o => want.length > 1 && (plain(o.text).startsWith(want) || want.startsWith(plain(o.text)) && plain(o.text).length > 2));
        if (!opt) continue;
        sel.value = opt.value; fire(sel);
      } else if (type === "date") {
        const d = asDate(v); if (!d) continue;
        setValue(input, d);
      } else setValue(el as HTMLInputElement | HTMLTextAreaElement, v);
      used.add(i);
      result.filled.push({ label: ent[i].labels[0], field: desc[0] ?? "" });
      el.style.outline = "2px solid #3c8c5a"; el.style.outlineOffset = "1px";
    }
  }
  result.unused = entries.filter((_, i) => !used.has(i));

  // what the specialist sees: how many were filled, what wasn't, a copy button each; never a submit
  const old = document.getElementById("placetta-fill"); if (old) old.remove();
  const box = document.createElement("div");
  box.id = "placetta-fill";
  box.setAttribute("style", "position:fixed;right:16px;bottom:16px;z-index:2147483647;width:340px;max-height:60vh;overflow:auto;background:#fff;color:#1d1d1f;border:1px solid #d7d2c8;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.18);font:13px/1.45 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;padding:14px 16px");
  const h = document.createElement("div");
  h.setAttribute("style", "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px");
  const t = document.createElement("b"); t.textContent = `Placetta filled ${result.filled.length} field${result.filled.length === 1 ? "" : "s"}`;
  const x = document.createElement("button"); x.type = "button"; x.textContent = "Close"; x.setAttribute("style", "border:1px solid #d7d2c8;background:#fff;border-radius:999px;padding:2px 10px;cursor:pointer;font:inherit");
  x.onclick = () => box.remove();
  h.append(t, x); box.append(h);
  const p = document.createElement("p"); p.setAttribute("style", "margin:0 0 8px;color:#6e6a63");
  p.textContent = "Filled fields have a green outline. Check each one before you submit: Placetta never presses submit." + (result.skippedSecret ? " Passport, bank and password fields are left for their owner." : "");
  box.append(p);
  const list = [...result.unused.map(u => ({ k: u.labels[0], v: u.value })), ...result.ambiguous.map(a => ({ k: `${a} (fits two values: choose)`, v: "" }))];
  if (list.length) {
    const s = document.createElement("div"); s.textContent = "Not placed on this page:"; s.setAttribute("style", "font-weight:600;margin:4px 0"); box.append(s);
    for (const r of list) {
      const row = document.createElement("div"); row.setAttribute("style", "display:flex;align-items:center;gap:8px;padding:4px 0;border-top:1px solid #f0ece5");
      const kv = document.createElement("span"); kv.setAttribute("style", "flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap");
      kv.textContent = r.v ? `${r.k}: ${r.v}` : r.k; kv.title = kv.textContent;
      row.append(kv);
      if (r.v) {
        const c = document.createElement("button"); c.type = "button"; c.textContent = "Copy";
        c.setAttribute("style", "border:1px solid #d7d2c8;background:#fff;border-radius:999px;padding:2px 10px;cursor:pointer;font:inherit;flex:none");
        c.onclick = () => { void navigator.clipboard?.writeText(r.v).then(() => { c.textContent = "Copied"; setTimeout(() => { c.textContent = "Copy"; }, 1200); }); };
        row.append(c);
      }
      box.append(row);
    }
  }
  document.body.append(box);
  (window as unknown as { __placettaFill?: FillResult }).__placettaFill = result;
  return result;
}

/** The script a specialist runs on the agency's page: the function and this filing's values. */
export const FILL_HOURS = 12;
export function fillScript(entries: FillEntry[], now = Date.now()): string {
  return `(${fillOnPage.toString()})(${JSON.stringify(entries)}, ${now + FILL_HOURS * 3600e3});`;
}
/** The same, as a bookmark: dragged to the bookmarks bar, clicked on the agency's page; it stops working after
 *  FILL_HOURS, so a customer's values don't stay useful in a browser's bookmarks. */
export function fillBookmarklet(entries: FillEntry[], now = Date.now()): string {
  return "javascript:" + encodeURIComponent(`void ${fillScript(entries, now)}`);
}
