/* Carrying a store onto the map (the founder, Dec 19: "drag and drop store to a new city ... on a phone too"). With a
   mouse it's the browser's own drag and drop; with a finger, a press held for a third of a second picks the store up (a
   tap still opens it, a swipe still scrolls), a small card follows the finger, the page scrolls when the finger nears
   its bottom edge, and letting go over the map drops it there. The map (src/WorldMap.tsx) listens for both the same
   way, through `dragging()` and the `placetta:store-drag` event. */

export const STORE_DRAG = "application/x-placetta-store";
export type StoreDragDetail = { phase: "move" | "end" | "cancel"; id: string; x: number; y: number };

let current: string | null = null;
/** The store being carried right now, by mouse or finger; null when none. A drag-over can't read the drop's data. */
export const dragging = (): string | null => current;
export const setDragging = (id: string | null) => { current = id; };

const HOLD_MS = 320, SLOP = 8;
const emit = (d: StoreDragDetail) => window.dispatchEvent(new CustomEvent<StoreDragDetail>("placetta:store-drag", { detail: d }));

/** Begin a finger's press on a store. Pass the touch event, the store's id and what the carried card says. */
export function touchPick(e: TouchEvent | React.TouchEvent, id: string, label: string) {
  const t = e.touches[0];
  if (!t || e.touches.length > 1) return;
  const x0 = t.clientX, y0 = t.clientY;
  let x = x0, y = y0, live = false, ghost: HTMLDivElement | null = null, scroll = 0;
  const clean = () => {
    clearTimeout(hold); cancelAnimationFrame(scroll);
    document.removeEventListener("touchmove", move); document.removeEventListener("touchend", end); document.removeEventListener("touchcancel", cancel);
    ghost?.remove(); setDragging(null); document.documentElement.classList.remove("carrying");
  };
  // near the bottom of the screen, the page moves up to meet the finger (the map is under the stores)
  const edge = () => {
    if (!live) return;
    const h = window.innerHeight, band = 90;
    const v = y > h - band ? (y - (h - band)) / 6 : y < band ? -(band - y) / 6 : 0;
    if (v) { window.scrollBy(0, v); emit({ phase: "move", id, x, y }); }
    scroll = requestAnimationFrame(edge);
  };
  const place = () => { if (ghost) ghost.style.transform = `translate(${x}px, ${y}px)`; };
  const hold = window.setTimeout(() => {
    live = true; setDragging(id);
    document.documentElement.classList.add("carrying");
    try { navigator.vibrate?.(8); } catch { /* not every phone allows it */ }
    ghost = document.createElement("div");
    ghost.className = "drag-ghost"; ghost.textContent = label; ghost.setAttribute("aria-hidden", "true");
    document.body.appendChild(ghost); place();
    emit({ phase: "move", id, x, y });
    scroll = requestAnimationFrame(edge);
  }, HOLD_MS);
  const move = (ev: TouchEvent) => {
    const p = ev.touches[0];
    if (!p) return;
    x = p.clientX; y = p.clientY;
    if (!live) { if (Math.hypot(x - x0, y - y0) > SLOP) clean(); return; }
    ev.preventDefault();
    place(); emit({ phase: "move", id, x, y });
  };
  const end = (ev: TouchEvent) => {
    if (live) { ev.preventDefault(); emit({ phase: "end", id, x, y }); }
    clean();
  };
  const cancel = () => { if (live) emit({ phase: "cancel", id, x, y }); clean(); };
  document.addEventListener("touchmove", move, { passive: false });
  document.addEventListener("touchend", end, { passive: false });
  document.addEventListener("touchcancel", cancel);
}
