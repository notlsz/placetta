// The business's Chinese words put back where a recognizer heard them as sound-alikes (soundalike.ts).
import { assertEquals } from "jsr:@std/assert@1";
import { snapSoundAlikes } from "./soundalike.ts";

const W = ["月叶茶", "法拉盛", "陈品村", "旺角", "卫生许可证", "食環署", "南記粉麵", "國記燒臘", "北記燒臘", "鸿福记", "Moonleaf Tea"];
const snap = (t: string, lang: "en" | "zh" | "yue" | "wuu" | "auto" = "auto") => snapSoundAlikes(t, W, lang);

Deno.test("a business's Chinese name heard as a sound-alike is put back, in the text's own script", () => {
  assertEquals(snap("月夜茶在法拉盛的门店什么时候续期").text, "月叶茶在法拉盛的门店什么时候续期", "夜 for 叶, in simplified text");
  assertEquals(snap("月夜茶嘅酒牌申請點樣").text, "月葉茶嘅酒牌申請點樣", "in Cantonese, written traditional: 葉, not 叶");
  assertEquals(snap("嗯帮我查一下陈频村的销售许可证").fixed, [{ from: "陈频村", to: "陈品村" }]);
  assertEquals(snap("帮我申请卫生许可正").text, "帮我申请卫生许可证", "a term, not only a name");
  assertEquals(snap("同我打俾食環處問下個情況").text, "同我打俾食環署問下個情況", "a Cantonese sound-alike (處 and 署 are both cyu5), which Mandarin reads apart");
});

Deno.test("a name said in an accent and written as what was heard is put back (phonetic.ts: fuzzy pinyin, lazy sounds)", () => {
  assertEquals(snap("帮我查一下陈平村的营业执照", "zh").text, "帮我查一下陈品村的营业执照", "pin said as ping: the front and back nasals");
  assertEquals(snap("岑品村的发票寄到哪里", "zh").text, "陈品村的发票寄到哪里", "chen said as cen: the retroflex as a dental");
  assertEquals(snap("红湖记几时续牌", "zh").text, "鸿福记几时续牌", "fu said as hu (Fujian): and 红 is 鸿's homophone");
  assertEquals(snap("藍記粉麵嘅牌幾時到期", "yue").text, "南記粉麵嘅牌幾時到期", "naam4 said as laam4: n as l in Hong Kong");
  assertEquals(snap("角記燒臘要續牌", "yue").text, "國記燒臘要續牌", "gwok3 said as gok3: the lips not rounded before o");
  // an accent's sound counts in its own language only, and once in three characters at most
  assertEquals(snap("岑品村的发票寄到哪里", "yue").fixed, [], "cen for chen is a Mandarin accent, not a Cantonese one");
  assertEquals(snap("岑品村的发票寄到哪里", "wuu").text, "陈品村的发票寄到哪里", "Shanghainese, written as Chinese: Shanghai's own dental for the retroflex");
  assertEquals(snap("不記燒臘幾時續牌", "yue").text, "北記燒臘幾時續牌", "bak1 said as bat1: -k as -t in Hong Kong");
  assertEquals(snap("不記燒臘幾時續牌", "wuu").fixed, [], "a Hong Kong lazy sound isn't Shanghai's");
  assertEquals(snap("成平存", "zh").fixed, [], "two characters only alike in an accent are too far");
});

Deno.test("nothing else is touched: the word itself in either script, other words, a short sound-alike only hinted", () => {
  assertEquals(snap("月叶茶很好喝").fixed, [], "already right");
  assertEquals(snap("月葉茶好好飲").fixed, [], "the same word in traditional characters is the same word");
  assertEquals(snap("加州的税务局要我们补交表格").fixed, [], "nothing of the business's");
  const short = snap("望角有间铺");
  assertEquals(short.text, "望角有间铺", "two characters sound like too much to put back");
  assertEquals(short.hints, [{ from: "望角", to: "旺角" }], "the editor judges it");
  assertEquals(snap("File the permit").fixed, [], "no Chinese: nothing to do");
  assertEquals(snap("我们平时在法拉盛开会").fixed, [], "ordinary words beside a name stay");
  assertEquals(snap("陈先生说品质很好").fixed, [], "the name's characters apart in a sentence aren't the name");
});

Deno.test("Cantonese in traditional characters, but the business's own words as it writes them (bug hunt, Dec 7)", async () => {
  const { outsideWords } = await import("./dialect.ts");
  const { traditional } = await import("./soundalike.ts");
  assertEquals(outsideWords("龙门酒家听日要续牌", ["龙门酒家"], traditional), "龙门酒家聽日要續牌", "the shop's name as it writes it");
  assertEquals(outsideWords("听日要续牌", ["龙门酒家"], traditional), traditional("听日要续牌"), "with none of its words heard, as before");
});
