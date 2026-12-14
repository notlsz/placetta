import { Children, isValidElement, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode, type SelectHTMLAttributes } from "react";
import { createPortal } from "react-dom";

/* Every dropdown in Placetta (Dec 3, founder: "make all dropdown selectors look exceptional instead of like shit").

   The native <select> opens the operating system's menu: grey, cramped, a different look on every browser, a wheel on
   a phone. This is the one picker everywhere instead, the way Linear, Vercel and Apple's own sheets do it:
     the field   the same 38px field as the text inputs beside it, the chosen value, one chevron
     the menu    a light glass panel under the field (over it when there's no room below), rows of 36px with a check on
                 the chosen one, group headings, and a search line when there are more than 8 choices
     a phone     a sheet from the bottom with a title, rows of 48px, a search line on top
     keyboard    arrows, Home and End, Enter, Escape, and typing a letter jumps to it (a listbox, as WAI-ARIA describes)
   It takes the same <option> and <optgroup> children and the same onChange(e.target.value) as <select>, so a call site
   only changes its tag. A hidden native select stays in the form, so a form that is submitted still carries the value. */

type Opt = { value: string; label: string; group?: string; disabled?: boolean };

function textOf(n: ReactNode): string {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(textOf).join("");
  if (isValidElement(n)) return textOf((n.props as { children?: ReactNode }).children);
  return "";
}
function optionsOf(children: ReactNode, group?: string): Opt[] {
  const out: Opt[] = [];
  Children.forEach(children, c => {
    if (!isValidElement(c)) return;
    const el = c as ReactElement<{ value?: string | number; children?: ReactNode; label?: string; disabled?: boolean }>;
    if (el.type === "option") {
      const label = textOf(el.props.children);
      out.push({ value: el.props.value != null ? String(el.props.value) : label, label, group, disabled: !!el.props.disabled });
    } else if (el.type === "optgroup") out.push(...optionsOf(el.props.children, el.props.label));
    else if (el.props.children) out.push(...optionsOf(el.props.children, group));
  });
  return out;
}

export type PickerProps = SelectHTMLAttributes<HTMLSelectElement> & { sz?: "sm" | "lg" };

/** A phone's width: the menu is a sheet from the bottom, and the field stays a button. */
const narrowNow = () => typeof window !== "undefined" && window.innerWidth <= 640;

export function Picker({ sz, className, children, value, defaultValue, onChange, disabled, name, id, required, ...rest }: PickerProps) {
  const opts = useMemo(() => optionsOf(children), [children]);
  const [own, setOwn] = useState(String(defaultValue ?? opts[0]?.value ?? ""));
  const cur = value != null ? String(value) : own;
  const chosen = opts.find(o => o.value === cur);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hi, setHi] = useState(-1);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number; width: number; maxH: number } | null>(null);
  // known before the first open, and read again at each one: the field is never swapped for the search line and back
  // while a tap on it is still being handled (docs/LESSONS.md, 2026-12-12)
  const [phone, setPhone] = useState(narrowNow);
  const btn = useRef<HTMLButtonElement>(null), field = useRef<HTMLElement | null>(null), list = useRef<HTMLUListElement>(null), search = useRef<HTMLInputElement>(null), native = useRef<HTMLSelectElement>(null);
  const lid = useId(), searchable = opts.length > 8;
  const [title, setTitle] = useState("");
  const shown = useMemo(() => { const s = q.trim().toLowerCase(); return s ? opts.filter(o => o.label.toLowerCase().includes(s)) : opts; }, [opts, q]);

  const pick = useCallback((v: string) => {
    if (value == null) setOwn(v);
    // the same event shape a <select> sends: call sites read e.target.value
    const target = native.current ?? ({ value: v } as HTMLSelectElement);
    if (native.current) native.current.value = v;
    onChange?.({ target, currentTarget: target } as unknown as React.ChangeEvent<HTMLSelectElement>);
    setOpen(false); setQ(""); requestAnimationFrame(() => btn.current?.focus());
  }, [onChange, value]);

  // where the menu goes: under the field, or over it when the room below is short; a sheet on a phone
  const place = useCallback(() => {
    const b = (field.current ?? btn.current)?.getBoundingClientRect(); if (!b) return;
    const narrow = narrowNow(); setPhone(narrow);
    if (narrow) { setPos(null); return; }
    const width = Math.max(b.width, 220), left = Math.min(Math.max(8, b.left), window.innerWidth - width - 8);
    const below = window.innerHeight - b.bottom - 12, above = b.top - 12;
    if (below >= 240 || below >= above) setPos({ left, top: b.bottom + 6, width, maxH: Math.min(360, below - 6) });
    else setPos({ left, bottom: window.innerHeight - b.top + 6, width, maxH: Math.min(360, above - 6) });
  }, []);
  const ariaLabel = rest["aria-label"];
  useLayoutEffect(() => {
    if (!open) return;
    place();
    // the sheet's title: the field's own label ("Country of travel"), else its aria-label
    const lab = field.current?.closest("label");
    setTitle(ariaLabel ?? (lab ? [...lab.childNodes].filter(n => n.nodeType === 3 || (n as HTMLElement).tagName === "SPAN").map(n => n.textContent ?? "").join("").trim() : ""));
  }, [open, place, ariaLabel]);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { const t = e.target as Node; if (!btn.current?.contains(t) && !search.current?.contains(t) && !list.current?.contains(t) && !(list.current?.closest(".pk-sheet")?.contains(t))) { setOpen(false); setQ(""); } };
    const move = () => place();
    document.addEventListener("mousedown", off); window.addEventListener("resize", move); window.addEventListener("scroll", move, true);
    return () => { document.removeEventListener("mousedown", off); window.removeEventListener("resize", move); window.removeEventListener("scroll", move, true); };
  }, [open, place]);
  // opening puts the highlight on the chosen row and brings it into view; the search line takes the focus when there is one
  useEffect(() => {
    if (!open) return;
    const k = Math.max(0, shown.findIndex(o => o.value === cur)); setHi(k);
    requestAnimationFrame(() => { (searchable ? search.current : list.current)?.focus(); list.current?.querySelector<HTMLElement>(`[data-i="${k}"]`)?.scrollIntoView({ block: "nearest" }); });
  }, [open]);
  useEffect(() => { if (open) list.current?.querySelector<HTMLElement>(`[data-i="${hi}"]`)?.scrollIntoView({ block: "nearest" }); }, [hi, open]);

  const step = (from: number, d: number) => { for (let i = from + d; i >= 0 && i < shown.length; i += d) if (!shown[i].disabled) return i; return from; };
  const typed = useRef({ s: "", t: 0 });
  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setPhone(narrowNow()); setOpen(true); }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); setQ(""); requestAnimationFrame(() => btn.current?.focus()); }
    else if (e.key === "ArrowDown") { e.preventDefault(); setHi(h => step(h, 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi(h => step(h, -1)); }
    else if (e.key === "Home") { e.preventDefault(); setHi(step(-1, 1)); }
    else if (e.key === "End") { e.preventDefault(); setHi(step(shown.length, -1)); }
    else if (e.key === "Enter") { e.preventDefault(); const o = shown[hi]; if (o && !o.disabled) pick(o.value); }
    else if (e.key === "Tab") { setOpen(false); setQ(""); }
    else if (!searchable && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
      // type-ahead: letters typed within a second find the first row that starts with them
      const now = Date.now(); typed.current = { s: (now - typed.current.t < 1000 ? typed.current.s : "") + e.key.toLowerCase(), t: now };
      const k = shown.findIndex(o => o.label.toLowerCase().startsWith(typed.current.s)); if (k >= 0) setHi(k);
    }
  };

  let lastGroup: string | undefined;
  const zh = typeof document !== "undefined" && document.documentElement.lang.startsWith("zh");
  const rows = (
    <>
      {shown.length === 0 && <li className="pk-none" role="presentation">{zh ? "没有匹配项" : "No match"}</li>}
      {shown.map((o, i) => {
        const head = o.group && o.group !== lastGroup ? <li key={"g" + o.group} className="pk-group" role="presentation">{o.group}</li> : null;
        lastGroup = o.group;
        return [head,
          <li key={o.value + i} id={`${lid}-${i}`} data-i={i} role="option" aria-selected={o.value === cur} aria-disabled={o.disabled || undefined}
            className={(i === hi ? "hi" : "") + (o.value === cur ? " on" : "") + (o.disabled ? " off" : "")}
            onMouseEnter={() => setHi(i)} onMouseDown={e => e.preventDefault()} onClick={() => { if (!o.disabled) pick(o.value); }}>
            <div className="pk-row"><span className="menu-l">{o.label}</span>
              <svg className="menu-check" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg></div>
          </li>];
      })}
    </>
  );
  const active = hi >= 0 ? `${lid}-${hi}` : undefined;
  const searchBox = (cls: string) => (
    <input ref={search} className={cls} value={q} onChange={e => { setQ(e.target.value); setHi(0); }} onKeyDown={onKey} placeholder={chosen?.label || (zh ? "搜索" : "Search")}
      role="combobox" aria-expanded aria-controls={lid} aria-activedescendant={active} aria-autocomplete="list" aria-label={rest["aria-label"] ?? (zh ? "搜索" : "Search")} autoComplete="off" spellCheck={false} />
  );
  // a phone: a sheet from the bottom, its title, the search line, the rows
  const sheet = open && phone ? (
    <div className="pk-sheet" role="dialog" aria-modal="true" aria-label={rest["aria-label"] ?? title} onKeyDown={onKey}>
      <div className="pk-head"><b>{title}</b><button type="button" onClick={() => { setOpen(false); setQ(""); }} aria-label={zh ? "关闭" : "Close"}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></button></div>
      {searchable && searchBox("pk-search")}
      <ul ref={list} id={lid} className="pk-list" role="listbox" tabIndex={-1} aria-activedescendant={active}>{rows}</ul>
    </div>
  ) : null;
  // elsewhere: the list itself is the menu, under (or over) the field; with many choices the field becomes the search line
  const pop = open && !phone && pos ? (
    <ul ref={list} id={lid} className="pk-pop" role="listbox" tabIndex={-1} aria-activedescendant={active} onKeyDown={onKey}
      style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: pos.width, maxHeight: pos.maxH }}>{rows}</ul>
  ) : null;
  const fieldCls = "sel pk" + (sz ? " " + sz : "") + (className ? " " + className : "") + (open ? " open" : "");

  return (
    <>
      {open && !phone && searchable
        ? <span ref={el => { field.current = el; }} className={fieldCls + " pk-field"}>{searchBox("pk-q")}</span>
        : <button ref={el => { btn.current = el; field.current = el; }} type="button" id={id} disabled={disabled} className={fieldCls}
            aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? lid : undefined} aria-label={rest["aria-label"]} aria-describedby={rest["aria-describedby"]}
            onClick={() => { setPhone(narrowNow()); setOpen(o => !o); }} onKeyDown={onKey} title={rest.title}>
            <span className={chosen && chosen.value !== "" ? "" : "pk-ph"}>{chosen?.label ?? ""}</span>
          </button>}
      <select ref={native} hidden tabIndex={-1} aria-hidden="true" name={name} required={required} value={cur} onChange={() => undefined}>
        {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {(pop || sheet) && createPortal(<>{sheet && <div className="pk-scrim" onMouseDown={() => { setOpen(false); setQ(""); }} />}{pop}{sheet}</>, document.body)}
    </>
  );
}
