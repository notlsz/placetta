/* Dictated Chinese written in Traditional characters (src/Composer.tsx, speech.ts hantFor): the same OpenCC dictionary
   the 繁 button uses (site/vendor/opencc-cn2t.js, about 1 MB, which /hant.js loads the first time it's needed), to Hong
   Kong's forms or Taiwan's. Loaded when a take that needs it starts, so Done doesn't wait for it; where it can't load,
   the words stay as heard. */

import { hantOn } from "./hant";
import { inScript } from "./speech";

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
        const base = w?.OpenCC?.Converter({ from: "cn", to });
        // OpenCC keeps 天后 (the goddess) whole, so "5 天后" stayed Simplified: after a number it is "days later" (site/hant.js)
        const c = base ? (s: string) => base(s).replace(/(\d\s*)天后/g, "$1天後") : null;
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

/** A page the app writes for a 繁 reader to print or keep (the storefront sign, the value report), which opens where
 *  /hant.js doesn't run (Dec 7, bug hunt: both came out in Simplified). Its words in Traditional, <html lang> zh-Hant,
 *  and the business's own names as they typed them (speech.ts inScript). Pure: conv is the converter. */
export function hantDoc(html: string, conv: Conv, keep: string[]): string {
  return inScript(html, conv, keep).replace(/(<html\b[^>]*\blang=")zh(?:-CN|-Hans)?"/i, '$1zh-Hant"');
}
/** hantDoc for whoever reads the app in 繁 now, with the dictionary /hant.js already loaded; anyone else, as it is. */
export function forHantReader(html: string, keep: string[]): string {
  if (!hantOn()) return html;
  const w = (typeof window === "undefined" ? undefined : window) as HantWindow | undefined;
  let c = hantNow("tw");
  if (!c && w?.OpenCC) { try { c = made.tw = w.OpenCC.Converter({ from: "cn", to: "tw" }); } catch { c = null; } }
  return c ? hantDoc(html, c, keep) : html;
}
