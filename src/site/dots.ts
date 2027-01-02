/* Words in lights: which lamps of a grid are on. A look at one point of each square of the grid misses every line thinner than the square, and a brand's e comes out a c
   ("Moonlcaf", docs/LESSONS.md, 2027-01-01). So a square is lit by how much of it is ink, and letters whose lines are thinner than half a square are drawn that much fatter:
   a line that falls between two squares then lights both, and no line goes missing wherever it falls. */

/** The thinnest line of the site's display letters, against the size they're set in (measured). */
const HAIR = .017;
/** How wide a pen goes round the letters first. */
export const fatten = (px: number, step: number): number => Math.max(0, step * .5 - px * HAIR);
/** rgba: the picture, four bytes a pixel, of which the last is read. Each lamp: the middle of its square, and how full of ink the square is. */
export function lamps(rgba: ArrayLike<number>, W: number, H: number, step: number, least = .22): [number, number, number][] {
  const out: [number, number, number][] = []; for (let y = 0; y + step <= H; y += step) for (let x = 0; x + step <= W; x += step) { let s = 0; for (let v = y; v < y + step; v++) for (let u = x; u < x + step; u++) s += rgba[(v * W + u) * 4 + 3]; const k = s / (255 * step * step); if (k >= least) out.push([x + step / 2, y + step / 2, k]); } return out;
}

/** A name in lamps, on a sheet of its own: where each is (-.5 to .5) and how full of ink its square. many: about how many lamps it may take. */
export function spell(name: string, many: number, family: string): { W: number; H: number; step: number; px: number; pts: [number, number, number][] } {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!, W = 1200, H = 220; c.width = W; c.height = H; let px = 170; const f = () => { g.font = `400 ${px}px ${family}`; }; f(); const wide = g.measureText(name).width; if (wide > W - 40) { px *= (W - 40) / wide; f(); }
  const step = Math.max(4, Math.round(Math.sqrt((Math.min(wide, W) * px * .30) / many))), pen = fatten(px, step); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = g.strokeStyle = "#fff"; g.fillText(name, W / 2, H / 2 + 8); if (pen) { g.lineWidth = pen; g.lineJoin = "round"; g.strokeText(name, W / 2, H / 2 + 8); }
  return { W, H, step, px, pts: lamps(g.getImageData(0, 0, W, H).data, W, H, step).map(([x, y, k]) => [x / W - .5, y / H - .5, k]) };
}
