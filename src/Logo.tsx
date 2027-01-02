// Placetta lockups. Colour follows currentColor.
// Dec 3: "placetta" redrawn from exact geometry (one bowl for p, a, a; one curve and one terminal cut for c and e;
// 60-unit stems; identical t's; spacing evened between e, t, t and a). 快哉 is now Wang Xizhi's own 快 and 哉, both
// from the Lantingji Xu (Shenlong copy), traced from high-resolution scans and set 1.2x the mark's height, centred on
// it. The brush strokes reach a little above and below the mark, which is why the svg allows overflow.
// The mark is unchanged (true circular arcs, a 60-unit slot, the feet cut radially at 15.5 degrees).
import { LOCKUP_EN, LOCKUP_ZH, MARK_EN, MARK_ZH, WORD_EN, WORD_ZH } from "./lockup";

/** The lockup as a path, for a picture drawn by the page (src/road/poster.ts): 43 to `right` wide, 51 to 457 high, filled even-odd. */
export const LOCKUP = { en: LOCKUP_EN, zh: LOCKUP_ZH } as const;

type Props = { lang: "en" | "zh"; height?: number; className?: string };

/** Mark + name. `height` is the height of the mark; the mark sits in the same place in both languages. */
export function Logo({ lang, height = 24, className }: Props) {
  const zh = lang === "zh";
  const w = zh ? 1644 - 43 : 2506 - 43;
  return (
    <svg className={className} viewBox={`43 51 ${w} 406`} style={{ height, width: "auto", display: "block", overflow: "visible" }}
      role="img" aria-label={zh ? "快哉" : "Placetta"}>
      <path fill="currentColor" fillRule="evenodd" d={zh ? MARK_ZH + WORD_ZH : MARK_EN + WORD_EN} />
    </svg>
  );
}

/** The mark alone, on a square frame. */
export function Mark({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} viewBox="43 40 478 428" width={size} height={size} aria-hidden="true" style={{ overflow: "visible" }}>
      <path fill="currentColor" fillRule="evenodd" d={MARK_EN} />
    </svg>
  );
}
