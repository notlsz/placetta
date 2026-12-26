// Apart from the reader, so the app can open a page at its sentence without carrying the reader (vite.config.ts lets this
// one file of the server's through: it holds no prompt, no key and nothing of anyone's).
/** The page's address with the quote marked: opened in a browser, it scrolls to the sentence and highlights it
 *  (text fragments: Chrome, Edge, Safari and Firefox read them, and any other browser just opens the page). */
export function markedLink(url: string, quote: string): string {
  const one = quote.split("\n").map((l) => l.replace(/^(## |- )/, "").trim()).find((l) => l.length >= 8) ?? "";
  const w = one.split(" | ")[0].trim();
  if (w.length < 8) return url;
  const enc = (x: string) => encodeURIComponent(x).replace(/-/g, "%2D");
  const words = w.split(/\s+/), base = url.split("#")[0];
  if (words.length <= 9 && w.length <= 90) return `${base}#:~:text=${enc(w)}`;
  if (words.length < 6) return `${base}#:~:text=${enc(w.slice(0, 40))}`;
  return `${base}#:~:text=${enc(words.slice(0, 4).join(" "))},${enc(words.slice(-4).join(" "))}`;
}
