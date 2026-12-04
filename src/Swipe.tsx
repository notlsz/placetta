import { useRef, useState, type ReactNode } from "react";

/* A row the owner can swipe on a touch screen: right says yes, left sets it aside.

   Copied from Claude's Duet (Dec 4, the founder: Updates at 9.5 like Anthropic's and OpenAI's): its cards are accepted
   with a swipe right and dismissed with a swipe left. What we kept of our own: the row's buttons stay, so a swipe is a
   shortcut and never the only way; a mouse never swipes; and both ways can be taken back (an approval waits in the undo
   window before anything leaves, a skip shows Undo where the row was).

   The gesture: it is a swipe only once the finger has gone 10px sideways and clearly more sideways than down, so a
   scroll stays a scroll (touch-action: pan-y hands the browser every vertical move). Past a third of the row (at most
   120px) the label under it fills and letting go does it; short of that, the row springs back. Further than that, the
   row follows the finger at a third of the speed. A swipe that ends over a button is not also a tap on it. */

type Side = { label: string; go: () => void };

export function Swipe({ right, left, children, className }: { right?: Side; left?: Side; children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const g = useRef<{ id: number; x: number; y: number; on: boolean; off: boolean } | null>(null);
  const eat = useRef(0);
  const at = useRef(0);   // where the row is now: read when the finger lifts, which can come before React has drawn the last move
  const [dx, setDx] = useState(0);
  const [moving, setMoving] = useState(false);
  const [gone, setGone] = useState<0 | 1 | -1>(0);
  const edge = () => Math.min(120, (box.current?.offsetWidth ?? 320) / 3);

  const end = (commit: boolean) => {
    const s = g.current; g.current = null; setMoving(false);
    if (!s?.on) return;
    eat.current = Date.now();
    const e = edge(), x = at.current;
    if (commit && x >= e && right) { setGone(1); window.setTimeout(right.go, 160); return; }
    if (commit && x <= -e && left) { setGone(-1); window.setTimeout(left.go, 160); return; }
    at.current = 0; setDx(0);
  };

  const past = Math.abs(dx) >= edge();
  return (
    <div ref={box} className={"swr" + (className ? " " + className : "") + (dx > 0 ? " to-r" : dx < 0 ? " to-l" : "") + (past ? " past" : "")}
      data-swipe={gone > 0 ? "right" : gone < 0 ? "left" : undefined}
      onPointerDown={e => { if (e.pointerType !== "touch" || gone) return; g.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, off: false }; }}
      onPointerMove={e => {
        const s = g.current;
        if (!s || s.id !== e.pointerId || s.off) return;
        const x = e.clientX - s.x, y = e.clientY - s.y;
        if (!s.on) {
          if (Math.abs(y) > 10 && Math.abs(y) >= Math.abs(x)) { s.off = true; return; }   // a scroll
          if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(y) * 1.2) return;
          if ((x > 0 && !right) || (x < 0 && !left)) { s.off = true; return; }
          s.on = true; setMoving(true);
          try { box.current?.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
        }
        const e0 = edge(), a = Math.abs(x);
        at.current = Math.sign(x) * (a <= e0 ? a : e0 + (a - e0) / 3);
        setDx(at.current);
      }}
      onPointerUp={() => end(true)}
      onPointerCancel={() => end(false)}
      onClickCapture={e => { if (Date.now() - eat.current < 450) { e.preventDefault(); e.stopPropagation(); } }}>
      <div className="swr-under" aria-hidden="true">
        {right && <span className="swr-r">{right.label}</span>}
        {left && <span className="swr-l">{left.label}</span>}
      </div>
      <div className="swr-top" style={{ transform: gone ? `translateX(${gone * 105}%)` : dx ? `translateX(${dx}px)` : undefined, transition: moving ? "none" : undefined }}>
        {children}
      </div>
    </div>
  );
}
