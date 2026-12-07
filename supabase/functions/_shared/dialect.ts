// Each language written the way its people write it, before any model and whether or not one answers (Dec 6, the
// founder: "for each find heuristics"). Pure and small: the server's edit (tts) and the editor eval share it.
//
// Shanghainese has no written form people use for business: Shanghai writes a message in standard Chinese. A Wu
// recognizer can still write Shanghai's own words (阿拉 for 我们, 侬 for 你, 明朝 for 明天), so the words that are Wu and
// nothing else are written as Shanghai writes them. A word Mandarin also has in another sense stays (个, 拨, 勿, 交关),
// and so does one inside a name (阿拉伯, 伊拉克): the editor judges those.

const WU: [RegExp, string][] = [
  [/阿拉(?![伯斯丁善木巴])/g, "我们"],   // we (阿拉伯, 阿拉斯加 and 阿拉丁 are names)
  [/伊拉(?![克])/g, "他们"],             // they (伊拉克 is Iraq)
  [/侬/g, "你"],                         // you
  [/今朝/g, "今天"], [/明朝/g, "明天"],   // today, tomorrow (in Shanghainese 明朝 is tomorrow, not the Ming dynasty)
  [/啥辰光/g, "什么时候"], [/辰光/g, "时候"],
  [/啥人/g, "谁"], [/啥/g, "什么"],
  [/覅/g, "不要"],
  [/[搿迭]个/g, "这个"], [/[搿迭]搭/g, "这里"],
  // the question's last word (好伐？), never the 伐 of 砍伐, 步伐 or 讨伐, and never mid-sentence
  [/(?<![砍征讨采步杀北攻挞诛])伐(?=[？?]|$)/g, "吗"],
];

/** Shanghainese as Shanghai writes it: its own words in standard Chinese, everything else as heard. */
export function writeWu(text: string): string {
  let s = String(text ?? "");
  for (const [re, to] of WU) s = s.replace(re, to);
  return s;
}
