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
