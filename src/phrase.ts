/** Where a line's first sentence ends, the mark included: a full stop, ! or ? followed by a space (or the end), or a
 *  Chinese 。！？ wherever it stands. Not the stop of an abbreviation ("U.S.", "St. Louis", "No. 5", "e.g.", "C. Ortiz"),
 *  not one followed by a word in lower case, and never a dot inside a number, an address or a name ("$1.50", "8.25%",
 *  "hi@acme.com"): each of those cut a line mid-sentence (Dec 9: "Odelia is filling the U.S", "our fee is $1"). */
const ABBR = /(?:^|[\s(“"'])(?:[A-Za-z]|Mr|Mrs|Ms|Mx|Dr|Prof|St|Ste|Mt|Ft|No|Nos|Nr|Ave|Blvd|Rd|Hwy|Apt|Bldg|Fl|Jr|Sr|vs|etc|approx|appx|Dept|Gov|Sec|Art|Para|Pt|Fig|Vol|Ch|Rev|Reg|Stat|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Mon|Tue|Tues|Wed|Thu|Thur|Thurs|Fri|Sat|Sun|[a-z](?:\.[a-z])+|[A-Z](?:\.[A-Z])+)$/;
export function sentenceOf(s: string): string {
  const t = String(s ?? "").trim();
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === "。" || c === "！" || c === "？") return t.slice(0, i + 1);
    if (c !== "." && c !== "!" && c !== "?") continue;
    const after = t.slice(i + 1);
    const close = after.match(/^["”')\]]*/)?.[0] ?? "";
    const rest = after.slice(close.length);
    if (rest && !/^\s/.test(rest)) continue;                       // "$1.50", "acme.com", "8.25%", "..."
    if (c === "." && ABBR.test(t.slice(0, i))) continue;           // "U.S.", "St.", "No."
    if (/^\s+[a-z]/.test(rest)) continue;                          // "... Acme Inc. files ..."
    return t.slice(0, i + 1 + close.length);
  }
  return t;
}
/** A cell's text as one whole phrase: up to the end of its first sentence ("Fax: about 4 business days"), so a table
 *  row stays one line without cutting a sentence off with "…". The full text goes in the cell's title and the sheet. */
export const firstSentence = (s: string) => sentenceOf(s).replace(/[.。]$/, "");
