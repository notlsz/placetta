// The fill button on a paid visa's page (site/visas-thanks.js): the bookmark, made from the traveler's own answers.
import { fillBookmark, visaKit } from "../fillKit";
let code: Promise<string> | null = null;
const page = () => (code ??= fetch("/fill-page.js").then(r => r.ok ? r.text() : Promise.reject(new Error("fill-page.js"))));
(window as unknown as { PlacettaFill: unknown }).PlacettaFill = {
  visa: async (lines: { id: string; value: string }[], country: string, lang: "en" | "zh") => fillBookmark(await page(), visaKit(lines, country, lang)),
};
