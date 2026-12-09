/* How memory recall reads a text before it compares words: Traditional Chinese as Simplified (會計 is 会计, 東莞 is
   东莞; the founder's rule is that the two scripts carry the same wording), and Latin letters without their accents
   (póliza is poliza, México is Mexico, Méndez is Mendez). Only for comparing: a memory is kept and shown as written. */
import { T2S_PAIRS } from "./t2s.generated";

const T2S = new Map<string, string>();
for (let i = 0; i + 1 < T2S_PAIRS.length; i += 2) T2S.set(T2S_PAIRS[i], T2S_PAIRS[i + 1]);

/** A text as recall compares it: Simplified characters, Latin letters with no accents. Length may change. */
export function fold(s: string): string {
  let t = "";
  for (const c of String(s ?? "")) t += T2S.get(c) ?? c;
  // accents off Latin letters only: NFD splits é into e and a combining mark; NFC puts everything else back together
  return t.normalize("NFD").replace(/([A-Za-z])[̀-ͯ]+/g, "$1").normalize("NFC");
}
