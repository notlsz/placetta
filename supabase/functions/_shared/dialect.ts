// Each language written the way its people write it, before any model and whether or not one answers (Dec 6, the
// founder: "for each find heuristics"). Pure and small: the server's edit (tts) and the editor eval share it.
//
// Shanghainese has no written form people use for business: Shanghai writes a message in standard Chinese. A Wu
// recognizer can still write Shanghai's own words (阿拉 for 我们, 侬 for 你, 明朝 for 明天), so the words that are Wu and
// nothing else are written as Shanghai writes them. A word Mandarin also has in another sense stays (个, 拨, 勿, 交关),
// and so does one inside a name (阿拉伯, 伊拉克): the editor judges those.

const WU: [RegExp, string][] = [
  [/阿拉(?![伯斯丁善木巴]|比[卡亚])/g, "我们"],   // we (阿拉伯, 阿拉斯加, 阿拉丁 and 阿拉比卡 are names)
  [/伊拉(?![克])/g, "他们"],             // they (伊拉克 is Iraq)
  [/侬/g, "你"],                         // you
  [/今朝/g, "今天"], [/明朝/g, "明天"],   // today, tomorrow (in Shanghainese 明朝 is tomorrow, not the Ming dynasty)
  [/啥辰光/g, "什么时候"], [/辰光/g, "时候"],
  [/啥人/g, "谁"], [/啥/g, "什么"],
  [/覅/g, "不要"],
  [/[搿迭]个/g, "这个"], [/[搿迭]搭/g, "这里"],
  // the question's last word (好伐？), never the 伐 of 砍伐, 步伐 or 讨伐, and never mid-sentence
  [/(?<![砍征讨采步杀北攻挞诛盗滥乱])伐(?=[？?]|$)/g, "吗"],
];

/** Shanghainese as Shanghai writes it: its own words in standard Chinese, everything else as heard. The business's own
 *  words (its shop names, products, people) stay verbatim: a shop called 阿拉上海小吃 or 侬好咖啡 is never rewritten. */
export function writeWu(text: string, keep: string[] = []): string {
  return outsideWords(text, keep, wu);
}

/** `fn` run on the text outside the business's own words, which stay as they are (a shop's name, a product, a person).
 *  The same for every way a language is rewritten: Shanghainese's words, Cantonese's script. */
export function outsideWords(text: string, keep: string[], fn: (part: string) => string): string {
  const src = String(text ?? "");
  const words = [...new Set(keep.map((w) => String(w ?? "").trim()).filter((w) => w.length > 1 && src.includes(w)))]
    .sort((a, b) => b.length - a.length);
  // the spans the business's words cover, longest first, never overlapping
  const spans: [number, number][] = [];
  for (const w of words) {
    for (let at = src.indexOf(w); at >= 0; at = src.indexOf(w, at + 1)) {
      const b = at + w.length;
      if (!spans.some(([x, y]) => at < y && b > x)) spans.push([at, b]);
    }
  }
  spans.sort((x, y) => x[0] - y[0]);
  let out = "", from = 0;
  if (!spans.length) return fn(src);
  for (const [a, b] of spans) { out += fn(src.slice(from, a)) + src.slice(a, b); from = b; }
  return out + fn(src.slice(from));
}
function wu(part: string): string {
  let s = part;
  for (const [re, to] of WU) s = s.replace(re, to);
  return s;
}
