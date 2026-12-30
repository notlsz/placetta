/* Dictated Chinese written in Traditional characters (src/Composer.tsx, speech.ts hantFor): the same OpenCC dictionary
   the 繁 button uses (site/vendor/opencc-cn2t.js, about 1 MB, which /hant.js loads the first time it's needed), to Hong
   Kong's forms or Taiwan's. Loaded when a take that needs it starts, so Done doesn't wait for it; where it can't load,
   the words stay as heard. */

import { hantOn } from "./hant";
import { inScript } from "./speech";

export type Conv = (s: string) => string;
type HantWindow = Window & { PlacettaHant?: { load?: () => Promise<unknown> }; OpenCC?: { Converter: (o: { from: string; to: string }) => Conv } };

/** OpenCC reads 天后 (the goddess, as in Tin Hau) and 元后 (an empress) as words, so "5 天后到期", "今天后", "几十天后",
 *  "１０天后" and "100 美元后" (after $100) kept their Simplified 后 in 繁 (Dec 9: the first fix read only an ASCII digit
 *  before 天后). After a count, a day or an amount it is always "after"; 天后宫, 天后站 and 歌坛天后 stay hers. Run on
 *  OpenCC's output; the same rule as site/hant.js after() and scripts/hant.mjs. */
export const hantAfter = (s: string): string =>
  s.replace(/([0-9\uFF10-\uFF19一二三四五六七八九十百千万萬两兩几幾数數半多今明昨前每那这這当當整聊些个個第期拜]\s*)天后(?![宫宮站庙廟诞誕娘古])/g, "$1天後")
    .replace(/([0-9\uFF10-\uFF19十百千万萬美港欧歐加澳日新台韩韓坡币幣]\s*)元后/g, "$1元後")
    // 签 is a visa or a signature here (免簽, 落地簽, 要求簽證), never a label or a lot (標籤, 抽籤): OpenCC wrote 免籤 (2026-12-25)
    .replace(/(.?)籤(?=(.?))/g, (m: string, a: string, b: string) => /[標書抽牙竹便價藥木棉搖吊浮掛中靈詩]/.test(a) || (a === "求" && b !== "證") || /[詩筒文條]/.test(b) ? m : a + "簽");
const withAfter = (base: Conv): Conv => (s: string) => hantAfter(base(s));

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
        const c = base ? withAfter(base) : null;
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
  // through hantAfter too (Dec 9: this fallback stored OpenCC's bare converter, so the sign and the report, and every
  // later take, said "5 天后")
  if (!c && w?.OpenCC) { try { c = made.tw = withAfter(w.OpenCC.Converter({ from: "cn", to: "tw" })); } catch { c = null; } }
  return c ? hantDoc(html, c, keep) : html;
}
