/* Two names for one permit. A store's permit on file ("Food dealer permit", "Trader's License (estimated)") and the
   application that got or renewed it ("Trader's license: renewal") are written by different hands, so they are compared
   by their words, not their letters. Shared by the store check (src/storeAgent.ts) and the permit dates an approval
   carries onto Stores (src/finish.ts carryPermitDates). Pure. */

const words = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter(w => w.length > 2 && !/^(the|and|for|of|permit|license|licence|registration|certificate)$/.test(w)));

/** Two names for the same permit: most of the shorter one's words are in the longer one. */
export function sameName(a: string, b: string): boolean {
  const x = words(a), y = words(b);
  if (!x.size || !y.size) return false;
  const [small, big] = x.size <= y.size ? [x, y] : [y, x];
  let hit = 0;
  for (const w of small) if (big.has(w)) hit++;
  return hit / small.size >= 0.6;
}
