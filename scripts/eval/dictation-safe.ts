// What putting the business's words back does to text that was right (Dec 6): every FLEURS dev and test sentence (read
// speech, transcribed by people, in English, Mandarin and Cantonese; none of them about a business) goes through the
// put-back production runs before any model (wordsnap.ts snapWords, soundalike.ts snapSoundAlikes in the sentence's
// language), with names and terms of the kind Placetta's businesses have. Each sentence it changes is a word someone said
// right turned into a business's name: the run fails on one. Found "et al" turned into Odelia and "police said" into
// Placetta the first time it ran (docs/LESSONS.md).
//
// Run: deno run --node-modules-dir=none -A scripts/eval/dictation-safe.ts [--dir <folder with fleurs-<code>-<split>.tsv>]
// CI: .github/workflows/dictation-eval.yml (no key needed).
import { snapWords } from "../../supabase/functions/_shared/wordsnap.ts";
import { snapSoundAlikes } from "../../supabase/functions/_shared/soundalike.ts";
import { writeWu } from "../../supabase/functions/_shared/dialect.ts";

const args = Deno.args;
const opt = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1] ?? d; };
const DIR = opt("dir", "");
const BASE = "https://huggingface.co/datasets/google/fleurs/resolve/main/data";

// names and terms like those of Placetta's businesses: stores, brands, people, permits, agencies, in all three languages
const WORDS = ["Moonleaf Tea", "月叶茶", "月葉茶", "Flushing", "法拉盛", "Seller's permit", "health permit", "Statement of Information", "CDTFA",
  "陈品村", "Chenpincun", "食環署", "旺角", "鸿福记", "南翔小笼", "南記粉麵", "國記燒臘", "生記粥品", "Marcus", "Paige", "Mei Chen", "卫生许可证",
  "营业执照", "Golden Dragon Tea LLC", "San Gabriel", "圣盖博", "Main Street", "Sunrise Bakery", "金龙茶", "华人超市", "Lucky Garden", "Pacific Rim",
  "Jade Palace", "Fortune Cookie", "Dragon Gate", "Golden Gate Bakery", "美食城", "大中华", "新世界", "东方明珠", "海港城", "Harbour City", "九龍城",
  "利苑", "翠華", "大家樂", "美心", "City Super", "Business license", "Sales tax", "Sign permit", "Certificate of Occupancy", "Food handler card",
  "Building permit", "Fire inspection", "Liquor license", "Health permits", "Seller's permit", "Workers' compensation", "Unemployment insurance"];

const LANGS = [["en_us", "en", "English"], ["cmn_hans_cn", "zh", "Mandarin"], ["yue_hant_hk", "yue", "Cantonese"]] as const;
const rows: string[] = [];
let bad = 0;
for (const [code, lang, name] of LANGS) {
  let tsv = "";
  for (const split of ["dev", "test"]) {
    tsv += DIR ? await Deno.readTextFile(`${DIR}/fleurs-${code}-${split}.tsv`).catch(() => "") : await (await fetch(`${BASE}/${code}/${split}.tsv`)).text();
    tsv += "\n";
  }
  const seen = new Set<string>();
  const changed: string[] = [];
  for (const line of tsv.split("\n")) {
    const text = line.split("\t")[2];
    if (!text || seen.has(text)) continue;
    seen.add(text);
    const a = snapWords(text, WORDS);
    const b = snapSoundAlikes(a.text, WORDS, lang);
    if (b.text !== text) changed.push(`${[...a.fixed, ...b.fixed].map((f) => `${f.from} -> ${f.to}`).join("; ")}  (${text.slice(0, 80)})`);
    // Mandarin said with Shanghainese chosen: Shanghai's own words are written as standard Chinese, nothing else
    if (lang === "zh" && writeWu(text) !== text) changed.push(`Shanghainese writer: ${writeWu(text).slice(0, 80)}  (${text.slice(0, 80)})`);
  }
  if (seen.size < 50) throw new Error(`${name}: only ${seen.size} sentences read from FLEURS`);
  bad += changed.length;
  rows.push(`| ${name} | ${seen.size} | ${changed.length} |`);
  console.log(`${name}: ${changed.length} of ${seen.size} right sentences changed`);
  for (const c of changed.slice(0, 10)) console.log(`   ${c}`);
}

const md = [
  "### Dictation: right text left alone",
  "",
  `Every FLEURS dev and test sentence through the put-back of the business's words (${WORDS.length} names and terms). Each change is a false correction.`,
  "",
  "| Language | Sentences | Changed |",
  "|---|---|---|",
  ...rows,
].join("\n");
console.log("\n" + md);
const summary = Deno.env.get("GITHUB_STEP_SUMMARY");
if (summary) await Deno.writeTextFile(summary, md + "\n\n", { append: true });
if (bad) Deno.exit(1);
