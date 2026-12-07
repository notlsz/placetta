// What the editor does to a browser's dictation (Dec 6): the business's own names spelled right, homophones fixed,
// filler and false starts out, a correction kept as the correction, Cantonese kept Cantonese, and never a word that
// wasn't said. Each case is what a browser's recognizer typically writes for a sentence (no punctuation, a name split
// or misheard as a sound-alike, letters spelled out, um and uh in) beside what the person meant; the production editor
// (supabase/functions/_shared/dictation.ts polishDictation, with Claude's fast model as in production) edits it, and
// both are scored against what was meant (scripts/eval/dictation-score.ts). The browser's text here is written to
// match how recognizers fail, not recorded: the number says how much the editor recovers, not how a browser hears.
//
// Run: ANTHROPIC_API_KEY=... deno run --node-modules-dir=none -A scripts/eval/dictation-edit.ts [--json out.json]
// CI: .github/workflows/dictation-eval.yml. No key: the cases are checked and nothing is called.
import { polishDictation, snapWords, type DictLang } from "../../supabase/functions/_shared/dictation.ts";
import { snapSoundAlikes, traditional } from "../../supabase/functions/_shared/soundalike.ts";
import { outsideWords, writeWu } from "../../supabase/functions/_shared/dialect.ts";
import { cleanSpeech, pickHeard } from "../../src/speech.ts";
import { edits, errorRate, pct, units } from "./dictation-score.ts";

const args = Deno.args;
const opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1] ?? d; };
const KEY = Deno.env.get("ANTHROPIC_API_KEY") ?? "";
const MODEL = Deno.env.get("AGENT_MODEL_FAST") ?? "claude-haiku-5-5";

type Case = { lang: DictLang; words: string[]; heard: string; alts?: string[]; want: string; what: string; accent?: boolean };
const SHOP = ["Moonleaf Tea", "月叶茶", "Flushing", "法拉盛", "Seller's permit", "CDTFA", "EIN", "Paige", "Marcus", "Statement of Information", "陈品村", "月葉茶", "食環署", "旺角", "鸿福记", "南翔小笼", "南記粉麵", "國記燒臘", "生記粥品"];
const CASES: Case[] = [
  // English, as Chrome writes it
  { lang: "en", words: SHOP, heard: "um can you file the sellers permit for moon leaf tea in flushing", want: "Can you file the seller's permit for Moonleaf Tea in Flushing?", what: "a business name split, um, no punctuation" },
  { lang: "en", words: SHOP, heard: "whats due this week for the health permit and the c d t f a account", want: "What's due this week for the health permit and the CDTFA account?", what: "an agency's letters spelled out" },
  { lang: "en", words: SHOP, heard: "send the e i n letter to marcus no wait to paige", want: "Send the EIN letter to Paige.", what: "a correction kept as the correction" },
  { lang: "en", words: SHOP, heard: "renew the l l c statement of information before the deadline", want: "Renew the LLC Statement of Information before the deadline.", what: "LLC spelled out" },
  { lang: "en", words: SHOP, heard: "tell o delia to call the health department and ask about the plan check", want: "Tell Odelia to call the health department and ask about the plan check.", what: "Odelia's name split" },
  { lang: "en", words: SHOP, heard: "is the food handler card for maria due uh next week", want: "Is the food handler card for Maria due next week?", what: "uh mid-sentence" },
  { lang: "en", words: SHOP, heard: "file my cellar permit for the flushing store", alts: ["file my seller's permit for the flushing store", "file my seller permit for the flushing store"], want: "File my seller's permit for the Flushing store.", what: "a sound-alike, the right word among the browser's other guesses" },
  { lang: "en", words: SHOP, heard: "can you check if the the sign permit was approved", want: "Can you check if the sign permit was approved?", what: "a word said twice" },
  // Mandarin, as Chrome writes it (zh-CN: no punctuation, sound-alikes for names)
  { lang: "zh", words: SHOP, heard: "帮我申请营业执照和卫生许可证", want: "帮我申请营业执照和卫生许可证。", what: "right as heard: nothing to change" },
  { lang: "zh", words: SHOP, heard: "月夜茶在法拉盛的门店什么时候续期", want: "月叶茶在法拉盛的门店什么时候续期？", what: "the shop's name as a sound-alike (夜 for 叶)" },
  { lang: "zh", words: SHOP, heard: "嗯帮我查一下陈频村的销售许可证", want: "帮我查一下陈品村的销售许可证。", what: "嗯, and a name's sound-alike (频 for 品)" },
  { lang: "zh", words: SHOP, heard: "周五不对周一去交材料", want: "周一去交材料。", what: "a correction kept as the correction" },
  { lang: "zh", words: SHOP, heard: "加州的税务局要我们补交表格", want: "加州的税务局要我们补交表格。", what: "right as heard" },
  { lang: "zh", words: SHOP, heard: "这个月的消费税申报帮我准备好", want: "这个月的消费税申报帮我准备好。", what: "right as heard" },
  // Cantonese, as Chrome writes it (yue-Hant-HK)
  { lang: "yue", words: SHOP, heard: "幫我睇下個牌照幾時到期", want: "幫我睇下個牌照幾時到期？", what: "right as heard, a question" },
  { lang: "yue", words: SHOP, heard: "我哋喺旺角開咗間新舖要申請食物業牌照", want: "我哋喺旺角開咗間新舖，要申請食物業牌照。", what: "kept Cantonese, never rewritten as Mandarin" },
  { lang: "yue", words: SHOP, heard: "唔係星期五係星期一交表", want: "星期一交表。", what: "a correction kept as the correction" },
  { lang: "yue", words: SHOP, heard: "月夜茶嘅酒牌申請點樣", want: "月葉茶嘅酒牌申請點樣？", what: "the shop's name as a sound-alike" },
  { lang: "yue", words: SHOP, heard: "同我打俾食環處問下個情況", want: "同我打俾食環署問下個情況。", what: "an agency's name as a sound-alike (處 for 署)" },
  // mixed, as people talk (Auto)
  { lang: "auto", words: SHOP, heard: "帮我file一下sellers permit", want: "帮我 file 一下 seller's permit。", what: "Mandarin and English in one sentence" },
  { lang: "auto", words: SHOP, heard: "我想check下個health permit幾時到期", want: "我想 check 下個 health permit 幾時到期？", what: "Cantonese and English in one sentence" },
  { lang: "auto", words: SHOP, heard: "the 卫生许可 is due next week can you renew it", want: "The 卫生许可 is due next week, can you renew it?", what: "English with Mandarin in it" },
  // accents and sound-alikes (Dec 6): what a recognizer writes when the speaker's accent moves a sound
  // (_shared/phonetic.ts: Mandarin's fuzzy pinyin, Hong Kong's lazy sounds, English heard as other words)
  { accent: true, lang: "zh", words: SHOP, heard: "帮我查一下陈平村的营业执照", want: "帮我查一下陈品村的营业执照。", what: "pin said as ping (the front and back nasals of the south)" },
  { accent: true, lang: "zh", words: SHOP, heard: "岑品村的发票寄到哪里", want: "陈品村的发票寄到哪里？", what: "chen said as cen (Shanghai's dental for the retroflex)" },
  { accent: true, lang: "zh", words: SHOP, heard: "红湖记下个月要续牌吗", want: "鸿福记下个月要续牌吗？", what: "fu said as hu (a Fujian accent's f and h)" },
  { accent: true, lang: "zh", words: SHOP, heard: "蓝翔小笼的卫生许可证到期了", want: "南翔小笼的卫生许可证到期了。", what: "nan said as lan (Southwestern Mandarin's n and l)" },
  { accent: true, lang: "yue", words: SHOP, heard: "藍記粉麵嘅牌幾時到期", want: "南記粉麵嘅牌幾時到期？", what: "naam4 said as laam4 (Hong Kong's n as l)" },
  { accent: true, lang: "yue", words: SHOP, heard: "角記燒臘要續牌", want: "國記燒臘要續牌。", what: "gwok3 said as gok3 (the lips not rounded before o)" },
  { accent: true, lang: "yue", words: SHOP, heard: "山記粥品張牌幾時到期", want: "生記粥品張牌幾時到期？", what: "saang1 said as saan1 (-ng as -n)" },
  { accent: true, lang: "en", words: SHOP, heard: "can you renew the cellar permit for moon leave tea", want: "Can you renew the seller's permit for Moonleaf Tea?", what: "cellar for seller's, moon leave for Moonleaf" },
  { accent: true, lang: "en", words: SHOP, heard: "ask oh delia if the l l c filing went through", want: "Ask Odelia if the LLC filing went through.", what: "Odelia heard as two words, letters spelled out" },
  { accent: true, lang: "en", words: SHOP, heard: "the sign is flashing and the mark is wrong", want: "The sign is flashing and the mark is wrong.", what: "words that sound like names but were what was said stay" },
  { accent: true, lang: "auto", words: SHOP, heard: "帮我check一下岑品村的seller permit", want: "帮我 check 一下陈品村的 seller's permit。", what: "an accent's name inside mixed speech" },
  // Shanghainese (Dec 6, the founder: "also allow 上海language"), as a Wu recognizer may write it, Shanghai's own words
  // in: written down as Shanghai writes a message, in standard Chinese. Only the editor does this; with no model these
  // stay as heard, and the table says so
  { lang: "wuu", words: SHOP, heard: "阿拉明朝要去办营业执照", want: "我们明天要去办营业执照。", what: "阿拉 and 明朝 written as 我们 and 明天" },
  { lang: "wuu", words: SHOP, heard: "侬帮我看看卫生许可证啥辰光到期", want: "你帮我看看卫生许可证什么时候到期？", what: "侬 and 啥辰光, a question" },
  { lang: "wuu", words: SHOP, heard: "岑品村个发票寄到啥地方", want: "陈品村的发票寄到什么地方？", what: "the name in Shanghai's accent, 个 for 的" },
];

// the cases themselves: something to recover in most, nothing added in the rest
for (const c of CASES) if (!units(c.want).length || !units(c.heard).length) throw new Error(`empty case: ${c.what}`);

async function claude(payload: Record<string, unknown>) {
  const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: MODEL, ...payload }) });
  return { ok: res.ok, data: await res.json().catch(() => ({})) as Record<string, unknown> };
}

// three stages, as production runs them (supabase/functions/tts edit): as heard; the business's words put back (no
// model: snapWords, snapSoundAlikes); then the editor
const out: { what: string; lang: DictLang; heard: string; snapped: string; edited: string | null; want: string; accent: boolean }[] = [];
const er = (want: string, got: string) => edits(units(want), units(got)) / units(want).length;
for (const c of CASES) {
  // the browser's guess holding the business's words (src/speech.ts pickHeard, as src/hooks.ts takes it), then the
  // business's words put back, Chinese sound-alikes in the language heard
  const guesses = [c.heard, ...(c.alts ?? [])];
  const took = guesses[pickHeard(guesses, c.words)];
  // as production's edit runs (supabase/functions/tts): Shanghainese's own words in standard Chinese, the business's
  // words put back, Cantonese in traditional characters
  const spelled = c.lang === "wuu" ? writeWu(snapWords(took, c.words).text, c.words) : snapWords(took, c.words).text;
  const alike = snapSoundAlikes(spelled, c.words, c.lang);
  if (c.lang === "yue") alike.text = outsideWords(alike.text, c.words, traditional);
  // with no editor, the app puts this in the box: the business's words back, um and uh out (src/Composer.tsx)
  const kept = cleanSpeech(alike.text, c.lang === "en" ? "en" : "zh");
  const r = KEY ? await polishDictation(claude, alike.text, c.lang, c.words, "", c.alts ?? [], { alike: alike.hints }) : null;
  const edited = KEY ? r?.text ?? kept : null;
  out.push({ what: c.what, lang: c.lang, heard: c.heard, snapped: kept, edited, want: c.want, accent: !!c.accent });
  console.log(`${pct(er(c.want, c.heard)).padStart(6)} -> ${pct(er(c.want, kept)).padStart(6)}${edited != null ? ` -> ${pct(er(c.want, edited)).padStart(6)}` : ""}  ${c.lang.padEnd(4)} ${c.what}\n        ${edited ?? kept}`);
}

const NAMES: Record<DictLang, string> = { en: "English", zh: "Mandarin", yue: "Cantonese", wuu: "Shanghainese", auto: "Mixed" };
const rate = (xs: typeof out, k: "heard" | "snapped" | "edited") => errorRate(xs.map((x) => ({ ref: x.want, hyp: (k === "heard" ? x.heard : k === "snapped" ? x.snapped : x.edited) ?? x.snapped })));
// the everyday cases and the accents apart, so a gain on cases written for this round never stands in for the others
const table = (xs: typeof out, title: string) => {
  const by = (l: DictLang | null) => xs.filter((o) => !l || o.lang === l);
  return [
    `#### ${title} (${xs.length} cases)`,
    "",
    "| Language | As the browser wrote it | Without a model (the business's words put back, um and uh out) | After the editor |",
    "|---|---|---|---|",
    ...(["en", "zh", "yue", "wuu", "auto", null] as (DictLang | null)[]).filter((l) => !l || by(l).length).map((l) => `| ${l ? NAMES[l] : "All"} | ${pct(rate(by(l), "heard"))} | ${pct(rate(by(l), "snapped"))} | ${KEY ? pct(rate(by(l), "edited")) : ""} |`),
  ].join("\n");
};
const md = [
  `### Dictation: what Placetta recovers from a browser's mistakes (${out.length} cases${KEY ? `, editor ${MODEL}` : ", no model key: the editor didn't run"})`,
  "",
  "Lower is better: words (English) and characters (Chinese) that differ from what was meant.",
  "",
  table(out.filter((o) => !o.accent && o.lang !== "wuu"), "Everyday dictation"),
  "",
  table(out.filter((o) => o.accent), "Accents and sound-alikes"),
  "",
  table(out.filter((o) => !o.accent && o.lang === "wuu"), "Shanghainese, written as standard Chinese"),
].join("\n");
console.log("\n" + md);
const summary = Deno.env.get("GITHUB_STEP_SUMMARY");
if (summary) await Deno.writeTextFile(summary, md + "\n\n", { append: true });
const json = opt("json", "");
if (json) await Deno.writeTextFile(json, JSON.stringify({ at: new Date().toISOString(), model: KEY ? MODEL : null, cases: out }, null, 1));
