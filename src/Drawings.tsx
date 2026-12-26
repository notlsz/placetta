/* Drawings in Anthropic's manner (the founder, Dec 19: "add icons/drawings like anthropic.com"): a heavy ink line, round
   ends, slightly uneven like a pen's, on a few solid fills (her blue, clay, cream). No gradients and no shadows; each is
   decoration beside words that say the same thing, so it's hidden from screen readers. The ink and cream follow the
   theme (--ink, --card); the two colors stay as they are on either ground. */

const P = { fill: "none", stroke: "var(--ink)", strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const BLUE = "#6A9BCC", CLAY = "#D97757", CREAM = "var(--card)";

/** One store, copied: a shop front, a dashed arc, the same shop front somewhere else. For opening a new location. */
export function DrawCopy({ size = 120 }: { size?: number }) {
  return (
    <svg viewBox="0 0 200 120" width={size * (200 / 120)} height={size} aria-hidden="true" className="draw" {...P}>
      <path d="M18 58c10-2 38-3 50-1l1 44c-16 2-34 2-51 0z" fill={BLUE} />
      <path d="M14 58c2-9 6-15 10-16 14-2 30-2 42 0 4 1 7 7 8 16-7 4-14 4-20 0-6 4-14 4-20 0-6 4-14 4-20 0z" fill={CREAM} />
      <path d="M34 101V80c0-3 2-5 6-5h6c3 0 5 2 5 5v21" fill={CREAM} />
      <path d="M58 74h4" />
      <path d="M132 58c10-2 38-3 50-1l1 44c-16 2-34 2-51 0z" fill={CLAY} />
      <path d="M128 58c2-9 6-15 10-16 14-2 30-2 42 0 4 1 7 7 8 16-7 4-14 4-20 0-6 4-14 4-20 0-6 4-14 4-20 0z" fill={CREAM} />
      <path d="M148 101V80c0-3 2-5 6-5h6c3 0 5 2 5 5v21" fill={CREAM} />
      <path d="M172 74h4" />
      <path d="M62 34c18-22 56-24 74-2" strokeDasharray="2 9" />
      <path d="M128 24l9 9-12 4" />
    </svg>
  );
}

/** The world with a pin in it. For a city tapped on the map. */
export function DrawPin({ size = 56 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="draw" {...P}>
      <circle cx="56" cy="66" r="38" fill={BLUE} />
      <path d="M36 44c8 6 2 12 9 16 7 4 14-1 16 7 2 8-9 10-7 17 1 6 9 6 9 13M76 50c-6 4-3 10 3 12 5 1 10-1 13 4" />
      <path d="M86 14c-11 0-19 8-19 18 0 13 19 30 19 30s19-17 19-30c0-10-8-18-19-18z" fill={CLAY} />
      <circle cx="86" cy="32" r="6" fill={CREAM} />
    </svg>
  );
}

/** A hand carrying a small shop. For the hint that a store can be dragged onto the map. */
export function DrawDrag({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="draw" {...P}>
      <path d="M30 40c8-2 28-2 38 0l1 34c-13 2-26 2-40 0z" fill={BLUE} />
      <path d="M27 40c2-7 4-11 8-12 10-1 22-1 30 0 3 1 5 5 6 12-5 3-10 3-15 0-5 3-10 3-15 0-5 3-10 3-14 0z" fill={CREAM} />
      <path d="M42 74V60c0-2 2-4 4-4h5c2 0 4 2 4 4v14" />
      <path d="M62 92c4-10 10-16 18-18 6-1 10 2 12 7l4 12c2 7-2 13-9 15l-14 3c-6 1-11-3-11-9z" fill={CLAY} />
      <path d="M74 80l-4-16c-1-4 5-6 7-2l5 14" fill={CLAY} />
      <path d="M88 96l12-6M90 104l12-2" strokeDasharray="1 7" />
    </svg>
  );
}

/* The map's buildings (the founder, Dec 19: "little buildings designed and drawn like anthropic instead of dots on the
   map for locations. use one single color, different color for different companies"). One ink line, one solid fill,
   the company's own color: a shop front for a store, a sawtooth roof for a supplier's works, a tower for a customer.
   A store still being opened is the same shop, paler and drawn in a dashed line: not built yet. */
export type BuildingKind = "store" | "supplier" | "customer";
export function Building({ kind, color, opening }: { kind: BuildingKind; color: string; opening?: boolean }) {
  const line = { fill: "none", stroke: "var(--ink)", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  // not built yet: the same color, paler, in a dashed line
  const dash = opening ? { strokeDasharray: "1.6 3" } : {};
  if (opening) color = `color-mix(in srgb, ${color} 45%, var(--card))`;
  if (kind === "supplier") return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" className="bld" {...line}>
      <path d="M4 27.5V15l6.5-4.2V15l6.5-4.2V15l6.5-4.2V27.5z" fill={color} {...dash} />
      <path d="M24 27.5V6.5c0-.8.6-1.3 1.3-1.3h1.4c.7 0 1.3.5 1.3 1.3v21" fill={color} {...dash} />
      <path d="M8 21h3.5M14.5 21H18" />
      <path d="M2.5 27.6h27" />
    </svg>
  );
  if (kind === "customer") return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" className="bld" {...line}>
      <path d="M9.5 27.5V6.8c0-1 .7-1.7 1.6-1.8 3.4-.4 6.6-.4 9.9 0 .9.1 1.5.8 1.5 1.8v20.7z" fill={color} {...dash} />
      <path d="M13.5 10.5h1.5M17.2 10.5h1.5M13.5 15h1.5M17.2 15h1.5M13.5 19.5h1.5M17.2 19.5h1.5" />
      <path d="M14.5 27.5v-3.6c0-.5.4-.9.9-.9h1.4c.5 0 .9.4.9.9v3.6" fill="var(--card)" />
      <path d="M6 27.6h20" />
    </svg>
  );
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" className="bld" {...line}>
      <path d="M6.5 15.5c.2 4 .2 8 .1 12h19c-.1-4-.1-8 .1-12" fill={color} {...dash} />
      <path d="M4.5 15.2c.5-3.2 1.4-5.4 2.7-6 5.6-.6 12-.6 17.6 0 1.3.6 2.2 2.8 2.7 6-2.3 1.5-4.6 1.5-7 0-2.3 1.5-4.7 1.5-7 0-2.3 1.5-4.7 1.5-7 0-.7.4-1.5.6-2.3.6" fill="var(--card)" />
      <path d="M12.5 27.5v-5.6c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2v5.6" fill="var(--card)" />
      <path d="M20.5 20.5h2" />
      <path d="M3 27.6h26" />
    </svg>
  );
}
