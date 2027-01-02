/* A code for whoever sits at a desk, a button for whoever has the phone in hand: how something that lives on a phone is tried from a page. */
import { type ReactNode, useMemo } from "react";
import { qrMatrix } from "../../qr";
import { tell } from "./kit";

export function Hold({ href, url, title, children, on, keep }: { /** where a press goes */ href: string; /** what the code says */ url: string; title: string; children: ReactNode; /** what it counts as */ on: string; /** the code is there on a phone too: it is for somebody else's */ keep?: boolean }) {
  const q = useMemo(() => { const m = qrMatrix(url); return { n: m.length, d: m.map((r, y) => r.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")).join("")).join("") }; }, [url]);
  return <a className={"rn-hold" + (keep ? " r-keep" : "")} href={href} target="_blank" rel="noopener" onClick={() => tell(on)}><svg viewBox={`0 0 ${q.n} ${q.n}`} shapeRendering="crispEdges" aria-hidden="true"><path d={q.d} /></svg><span><b>{title}</b>{children}</span></a>;
}
