/* The device ear's phrases joined into one text. Pure, with nothing the browser alone has: the tests load it. */

/** The phrases' texts as one: no space between Chinese, one between anything else. A phrase that heard only a
 *  stop (a breath, the room) adds nothing. */
export function joinPhrases(texts: string[]): string {
  return texts.map((t) => t.trim()).filter((t) => /[\p{L}\p{N}]/u.test(t)).reduce((a, t) => a + (!a ? "" : /[\p{Script=Han}，。！？、：；]$/u.test(a) && /^\p{Script=Han}/u.test(t) ? "" : " ") + t, "");
}
