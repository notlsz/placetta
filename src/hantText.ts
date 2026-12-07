/* Dictated Chinese written in Traditional characters (src/Composer.tsx, speech.ts hantFor): the same OpenCC dictionary
   the 繁 button uses (site/vendor/opencc-cn2t.js, about 1 MB, which /hant.js loads the first time it's needed), to Hong
   Kong's forms or Taiwan's. Loaded when a take that needs it starts, so Done doesn't wait for it; where it can't load,
   the words stay as heard. */

export type Conv = (s: string) => string;
type HantWindow = Window & { PlacettaHant?: { load?: () => Promise<unknown> }; OpenCC?: { Converter: (o: { from: string; to: string }) => Conv } };

const made: Partial<Record<"hk" | "tw", Conv>> = {};
const loading: Partial<Record<"hk" | "tw", Promise<Conv | null>>> = {};

/** The converter, if it has loaded. */
export const hantNow = (to: "hk" | "tw"): Conv | null => made[to] ?? null;

/** Load the converter (once; tried again next time if it couldn't load); null where the dictionary can't load. */
export function loadHantText(to: "hk" | "tw"): Promise<Conv | null> {
  if (made[to]) return Promise.resolve(made[to]!);
  if (!loading[to]) {
    const p = (async (): Promise<Conv | null> => {
      const w = (typeof window === "undefined" ? undefined : window) as HantWindow | undefined;
      try {
        if (!w?.OpenCC) await w?.PlacettaHant?.load?.();
        const c = w?.OpenCC?.Converter({ from: "cn", to });
        return c ? (made[to] = c) : null;
      } catch { return null; }
    })();
    loading[to] = p;
    void p.then((c) => { if (!c) delete loading[to]; });
  }
  return loading[to]!;
}

/** The converter within ms at most (Done never waits longer for it). */
export const hantWithin = (to: "hk" | "tw", ms: number): Promise<Conv | null> =>
  Promise.race([loadHantText(to), new Promise<null>((ok) => setTimeout(() => ok(null), ms))]);
