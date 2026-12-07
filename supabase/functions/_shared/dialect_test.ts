// Each language as its people write it (dialect.ts).
import { assertEquals } from "jsr:@std/assert@1";
import { writeWu } from "./dialect.ts";

Deno.test("Shanghainese's own words, written as Shanghai writes a message", () => {
  assertEquals(writeWu("阿拉明朝要去办营业执照"), "我们明天要去办营业执照");
  assertEquals(writeWu("侬帮我看看卫生许可证啥辰光到期"), "你帮我看看卫生许可证什么时候到期");
  assertEquals(writeWu("伊拉今朝来过伐？"), "他们今天来过吗？");
  assertEquals(writeWu("搿个覅寄"), "这个不要寄");
  assertEquals(writeWu("啥人签字"), "谁签字");
});

Deno.test("nothing else: names, and words Mandarin has in another sense, stay", () => {
  assertEquals(writeWu("阿拉伯餐厅在伊拉克开业"), "阿拉伯餐厅在伊拉克开业", "Arabia and Iraq are names");
  assertEquals(writeWu("原定周二砍伐，但获救了"), "原定周二砍伐，但获救了", "the 伐 of 砍伐 (found in FLEURS, Dec 6)");
  assertEquals(writeWu("步伐要快"), "步伐要快");
  assertEquals(writeWu("帮我申请营业执照"), "帮我申请营业执照", "standard Chinese is left as it is");
  assertEquals(writeWu(""), "");
});

Deno.test("the business's own words stay verbatim (bug hunt, Dec 7)", () => {
  assertEquals(writeWu("阿拉上海小吃明朝开门", ["阿拉上海小吃"]), "阿拉上海小吃明天开门", "a shop called 阿拉上海小吃");
  assertEquals(writeWu("侬好咖啡要续卫生许可证", ["侬好咖啡"]), "侬好咖啡要续卫生许可证", "a shop called 侬好咖啡");
  assertEquals(writeWu("侬好咖啡啥辰光开", ["侬好咖啡"]), "侬好咖啡什么时候开", "the rest is still written as Shanghai writes it");
  assertEquals(writeWu("阿拉卖阿拉比卡咖啡豆"), "我们卖阿拉比卡咖啡豆", "Arabica is a name");
  assertEquals(writeWu("山上有人盗伐"), "山上有人盗伐", "the 伐 of 盗伐");
  assertEquals(writeWu("禁止滥伐"), "禁止滥伐");
  assertEquals(writeWu("阿拉明朝来", ["", "阿"]), "我们明天来", "an empty or one-character word protects nothing");
});
