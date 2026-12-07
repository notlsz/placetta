// How speech sounds alike (phonetic.ts): English sound keys, Mandarin fuzzy pinyin, Cantonese lazy sounds.
import { assert, assertEquals, assertNotEquals } from "jsr:@std/assert@1";
import { fuzzyJyutping, fuzzyPinyin, soundKey } from "./phonetic.ts";

Deno.test("English: the consonants as they sound, the vowels let go", () => {
  // sound-alikes a recognizer writes for one another share a key
  for (const [a, b] of [["cellar", "seller"], ["page", "Paige"], ["moon leave", "Moonleaf"], ["oh delia", "Odelia"], ["o delia", "Odelia"], ["markus", "Marcus"], ["fone", "phone"], ["nite", "night"], ["judge", "juj"]]) {
    assertEquals(soundKey(a), soundKey(b), `${a} sounds like ${b}`);
  }
  assertEquals(soundKey("seller's"), "SLRS", "an apostrophe is not a sound");
  assertEquals(soundKey("Moonleaf"), "MNLF");
  assertEquals(soundKey("ghost"), "KST", "gh at the start is a g");
  assertEquals(soundKey("sign"), "SN", "a g before a final n is silent");
  assertEquals(soundKey(""), "");
  // what differs in a consonant stays apart: voicing, place, manner
  for (const [a, b] of [["permit", "permits"], ["health", "help"], ["flushing", "rushing"], ["bay", "pay"], ["seller", "teller"]]) {
    assertNotEquals(soundKey(a), soundKey(b), `${a} isn't ${b}`);
  }
});

Deno.test("Mandarin: the fuzzy pinyin of accents (z/zh, c/ch, s/sh, n/l, r/l, hu/f, front and back nasals)", () => {
  for (const [a, b] of [["zheng", "zeng"], ["chen", "cen"], ["sheng", "sen"], ["nan", "lan"], ["ren", "len"], ["hu", "fu"], ["hong", "feng"], ["hui", "fei"], ["pin", "ping"], ["shan", "sang"], ["xian", "xiang"], ["guan", "guang"]]) {
    assertEquals(fuzzyPinyin(a), fuzzyPinyin(b), `${a} as ${b}`);
  }
  for (const [a, b] of [["pin", "bin"], ["zhang", "jiang"], ["hong", "gong"], ["shi", "xi"]]) assertNotEquals(fuzzyPinyin(a), fuzzyPinyin(b), `${a} isn't ${b}`);
});

Deno.test("Cantonese: Hong Kong's lazy sounds (n/l, ng-, gw/kw before o, -ng/-n, -k/-t, ng/m), the tone let go", () => {
  for (const [a, b] of [["naam4", "laam4"], ["ngo5", "o5"], ["gwok3", "gok3"], ["kwong3", "kong3"], ["laang5", "laan5"], ["bak1", "bat1"], ["ng4", "m4"], ["gong2", "gon2"], ["syu1", "syu6"]]) {
    assertEquals(fuzzyJyutping(a), fuzzyJyutping(b), `${a} as ${b}`);
  }
  for (const [a, b] of [["gwaa1", "gaa1"], ["bak1", "pak1"], ["sik6", "sap6"]]) assertNotEquals(fuzzyJyutping(a), fuzzyJyutping(b), `${a} isn't ${b}`);
  assert(fuzzyJyutping("").length === 0);
});
