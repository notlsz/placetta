/* Two names for one permit. A store's permit on file ("Food dealer permit", "Trader's License (estimated)") and the
   application that got or renewed it ("Trader's license: renewal") are written by different hands, so they are compared
   by their words, not their letters. Shared by the store check (src/storeAgent.ts) and the permit dates an approval
   carries onto Stores (src/finish.ts carryPermitDates). Pure.
   Words in every script (bug hunt 2026-12-14): until then a word was a run of a to z, so a permit named in Chinese,
   Japanese or Korean had no words and matched nothing (the store check said "not on file", a renewal never moved its
   date), and an accented word broke in two ("Opera|ção"), so "Licença Ambiental de Operação" and "... de Instalação"
   read as one permit. Letters and digits of any script count now; a run of Han, kana or Hangul, which has no spaces,
   is compared by its pairs of characters, after the words every permit carries are taken out. */

const STOP = /^(the|and|for|of|permit|permits|license|licence|registration|certificate|licencia|licença|licenza|lizenz|permis|permiso|permesso|alvará|genehmigung|autorización|autorisation|registro|registre|des|del|der|die|das|les)$/;
const CJK_STOP = /许可证|許可證|许可|許可|牌照|执照|執照|证书|證書|登记证|登記證|免許|허가증|신고증|허가|면허/g;
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}ー]+/u;

function words(s: string): Set<string> {
  const out = new Set<string>();
  for (const t of s.normalize("NFKC").toLowerCase().replace(CJK_STOP, " ").split(/[^\p{L}\p{N}]+/u)) {
    if (!t) continue;
    if (CJK.test(t)) {
      // a run with no spaces: its pairs of characters (one character alone stands as itself)
      for (const run of t.match(new RegExp(CJK.source, "gu")) ?? []) {
        if (run.length === 1) out.add(run);
        for (let i = 0; i + 1 < run.length; i++) out.add(run.slice(i, i + 2));
      }
      const rest = t.replace(new RegExp(CJK.source, "gu"), " ").split(" ").filter(w => w.length > 2 && !STOP.test(w));
      for (const w of rest) out.add(w);
    } else if (t.length > 2 && !STOP.test(t)) out.add(t);
  }
  return out;
}

/** Two names for the same permit: most of the shorter one's words are in the longer one. */
export function sameName(a: string, b: string): boolean {
  const x = words(a), y = words(b);
  if (!x.size || !y.size) return false;
  const [small, big] = x.size <= y.size ? [x, y] : [y, x];
  let hit = 0;
  for (const w of small) if (big.has(w)) hit++;
  return hit / small.size >= 0.6;
}
