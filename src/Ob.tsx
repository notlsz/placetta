import { OBS, type ObName } from "./obs";
import "./ob.css";

/** One of our 3D objects, beside the word it is for: 24 to 60 px, on the page itself, never on a circle. `clay`: not
 *  started yet, so it stands there unpainted, as the buildings on the website's models do, and takes its colours when it is.
 *  `part`: how much of it is painted, from the ground up. A shop takes its colours as its licenses come in. */
export function Ob({ k, size = 40, clay, part, className }: { k: ObName; size?: number; clay?: boolean; part?: number; className?: string }) {
  const i = Math.max(0, OBS.indexOf(k)), at = { "--s": `${size}px`, "--c": i % 7, "--r": Math.floor(i / 7) } as React.CSSProperties, extra = className ? " " + className : "";
  if (part === undefined || part >= 1) return <i aria-hidden="true" data-ob={k} className={"ob" + (clay ? " clay" : "") + extra} style={at} />;
  // the object stands on 88% of its square, 8% clear of the ground: a share of it is a share of that
  const up = part <= 0 ? 0 : 8 + Math.min(1, part) * 84;
  return <span aria-hidden="true" data-ob={k} data-part={Math.round(part * 100)} className={"ob-part" + extra} style={at}><i className="ob clay" /><i className="ob" style={{ clipPath: `inset(${100 - up}% 0 0 0)` }} /></span>;
}
