/* Where each small picture of Run is: two sheets, four across, in place of twenty files (the host takes 20,000, and the site is
   near it). The first holds what the top of placetta.com/run shows. Packed in this order by scripts/art/run/sheets.py. */
export const SHEETS = {
  shop: ["roll", "guava", "potato", "sandwich", "cake", "sun", "cloudy", "rain"],
  more: ["sugarmilk", "matcha", "peach", "taro", "waffle", "dumplings", "bao", "oven", "eye", "wallpad", "probe", "scalepan"],
} as const;
export const SIDE = 320, ACROSS = 4;
export type Cell = { /** the sheet, under img/ */ sheet: string; col: number; row: number; rows: number };
/** "run/roll": which sheet, and where on it. Null for a picture that is a file of its own ("3d/coffee"). */
export function cellOf(name: string): Cell | null {
  if (!name.startsWith("run/")) return null; const k = name.slice(4); for (const [sheet, all] of Object.entries(SHEETS)) { const i = (all as readonly string[]).indexOf(k); if (i >= 0) return { sheet: `run/${sheet}`, col: i % ACROSS, row: Math.floor(i / ACROSS), rows: Math.ceil(all.length / ACROSS) }; } return null;
}
