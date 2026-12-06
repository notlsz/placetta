import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

/** A window's focus and keys, set up once, when it opens. With onClose among an effect's dependencies, a parent that
 *  passes a new function on each render (every key typed in a field whose value it holds) ran the setup again: focus
 *  went back to the window, and the password field took one letter (LESSONS 2026-12-06). A field inside that asked for
 *  focus (autoFocus) keeps it; otherwise the window takes it. What had focus before gets it back on close. */
export function useLayer(box: RefObject<HTMLDivElement | null>, onKey: (e: KeyboardEvent) => void) {
  // read while rendering, before a field inside takes focus
  const [opener] = useState(() => (typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null)));
  const key = useRef(onKey);
  useLayoutEffect(() => { key.current = onKey; });
  useEffect(() => {
    if (!box.current?.contains(document.activeElement)) box.current?.focus();
    const k = (e: KeyboardEvent) => key.current(e);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); opener?.focus?.(); };
  }, [box, opener]);
}
