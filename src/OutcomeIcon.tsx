/* The store's three outcomes as small drawings (Dec 7, the founder: "add a icon for each like anthropic/claude style
   custom icon": Open on time, No opening date yet, Stay open, Not open yet, No fines, and no fines with problems caught
   early). Drawn here, not taken from a set: warm and a little hand-drawn, one ink line (the text's colour), paper where
   a thing is paper, and one flat colour that says how it stands: sage when it's going well, oat while it's waiting,
   clay when it needs a look. No circle behind any of them, no gradient. */

export type OutcomeKind = "onTime" | "noDate" | "open" | "notOpen" | "noFines" | "caught";
export type OutcomeTone = "ok" | "wait" | "warn";

// a calendar page, its coloured top and two rings, drawn a touch off square
const CAL = "M5.6 10.2C5.5 8.6 6.6 7.4 8.2 7.3L23.9 7C25.5 7 26.6 8.1 26.6 9.7L26.9 24.5C26.9 26 25.8 27.1 24.3 27.2L8.2 27.5C6.7 27.5 5.6 26.4 5.6 24.9Z";
const CAL_TOP = "M5.6 10.2C5.5 8.6 6.6 7.4 8.2 7.3L23.9 7C25.5 7 26.6 8.1 26.6 9.7L26.7 12.7C19.6 12.4 12.6 12.5 5.6 12.9Z";
const CAL_RINGS = "M11.3 4.6L11.5 9.6M20.9 4.4L21 9.5";
// a shop front under a scalloped awning
const AWNING = "M5 12.6L7.3 6.3C7.5 5.6 8.1 5.2 8.8 5.2L23.3 5.1C24 5.1 24.6 5.5 24.8 6.1L27.1 12.5C27.1 14.2 25.9 15.3 24.4 15.3C22.9 15.3 21.6 14.2 21.5 12.7C21.4 14.2 20.2 15.3 18.7 15.3C17.2 15.3 16 14.2 16 12.7C15.9 14.2 14.7 15.4 13.2 15.4C11.7 15.4 10.5 14.2 10.4 12.7C10.3 14.2 9.1 15.4 7.6 15.3C6.1 15.3 5 14.2 5 12.6Z";
const WALLS = "M7 15.3L7.1 27M25.1 15.3L25.2 26.9";
const GROUND = "M4.2 27.1C11.8 26.8 20.4 26.8 27.8 27";
const SHIELD = "M16 4.3C19.4 6.6 22.7 7.6 26 7.7C26.3 16.6 23.2 23.7 16.1 27.8C8.9 23.8 5.8 16.8 6 7.8C9.4 7.6 12.6 6.6 16 4.3Z";
const LENS = "M14.1 4.9C19.6 4.7 23.5 8.9 23.4 14C23.3 19.2 19.2 23.2 14 23.1C8.8 23 4.8 18.9 4.9 13.8C5 8.8 8.9 5 14.1 4.9Z";

/** One outcome's drawing. tone sets the colour; a clay calendar or shield carries a mark that says to look. */
export function OutcomeIcon({ kind, tone, size = 22 }: { kind: OutcomeKind; tone: OutcomeTone; size?: number }) {
  const alert = tone === "warn" && (kind === "onTime" || kind === "noFines");
  const ink = { fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paper = { ...ink, fill: "var(--oi-paper)" }, colour = { ...ink, fill: "var(--oi-fill)" };
  const tick = (d: string) => <path d={d} {...ink} strokeWidth={2.4} />;
  const bang = (y: number) => <><path d={`M16.1 ${y}L16 ${y + 4.6}`} {...ink} strokeWidth={2.5} /><circle cx="16" cy={y + 7.8} r="1.35" fill="currentColor" /></>;
  return (
    <svg className={"oi " + tone} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {kind === "onTime" || kind === "noDate" ? (
        <>
          <path d={CAL} {...paper} />
          <path d={CAL_TOP} {...colour} />
          <path d={CAL_RINGS} {...ink} />
          {kind === "noDate"
            ? <><path d="M13.6 17.6C13.6 15.9 14.9 14.9 16.3 15C17.8 15.1 18.8 16.2 18.7 17.5C18.6 18.8 17.4 19.3 16.6 19.9C16.2 20.2 16.1 20.7 16.1 21.3" {...ink} /><circle cx="16.1" cy="24" r="1.2" fill="currentColor" /></>
            : alert ? bang(15.4) : tick("M11.4 19.9L14.7 23L21.1 16.6")}
        </>
      ) : kind === "open" || kind === "notOpen" ? (
        <>
          <path d="M7 15.3L7.1 27L25.2 26.9L25.1 15.3Z" fill="var(--oi-paper)" />
          <path d={AWNING} {...colour} />
          <path d={WALLS} {...ink} />
          <path d={GROUND} {...ink} />
          {kind === "notOpen"
            ? <><path d="M10 26.9L9.9 18.6C9.9 18 10.3 17.6 10.9 17.6L21.4 17.5C22 17.5 22.4 17.9 22.4 18.5L22.5 26.9" {...colour} /><path d="M10.2 20.8C14.1 20.7 18.3 20.7 22.3 20.8M10.2 23.8C14.1 23.7 18.3 23.7 22.3 23.8" {...ink} strokeWidth={1.6} /></>
            : <><path d="M12.8 26.9L12.7 19.8C12.7 19.1 13.2 18.6 13.9 18.6L18.2 18.6C18.9 18.6 19.4 19.1 19.4 19.8L19.5 26.9" {...ink} /><path d="M17.4 23L17.5 23" {...ink} strokeWidth={2.6} /></>}
        </>
      ) : kind === "caught" ? (
        <>
          <path d={LENS} {...colour} />
          <path d="M21 21.1L27.2 27.4" {...ink} strokeWidth={3.4} />
          {tick("M10.1 14.1L12.9 16.8L18.2 11.4")}
        </>
      ) : (
        <>
          <path d={SHIELD} {...colour} />
          {alert ? bang(11.4) : tick("M11.2 16.2L14.6 19.4L20.9 12.9")}
        </>
      )}
    </svg>
  );
}
