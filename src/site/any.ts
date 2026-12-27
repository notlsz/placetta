/* Under a store's plan: any other license, by name (2026-12-26). The plan holds what most openings need; this holds the
   rest: the library's other forms for the place (site/guides/plan/library.json, scripts/build-guides.mts), which Odelia
   knows line by line, and what its government's own lists name (site/data/licenses, src/licenses/pages.ts), as one list. A script of
   its own (site/any.js), which the plan's asks for when somebody reaches for the box; the place's lists come with it, and
   nothing typed leaves the page. */
import { scoreAmong, scorePages, type LicensePage, type PageShard } from "../licenses/pages";
import { placeOf, type AnyBox, type At, type Want } from "./anyPlace";

const STATE = (s: string) => ({ NSW: "New South Wales", VIC: "Victoria", QLD: "Queensland", WA: "Western Australia", SA: "South Australia", TAS: "Tasmania", ACT: "Australian Capital Territory", NT: "Northern Territory" } as Record<string, string>)[s.slice(3)] ?? "Australia";
const by = (p: LicensePage) => [p.agency, p.place && !p.agency.includes(p.place) ? p.place : ""].filter(Boolean).join(", ") || (p.shard.startsWith("AU") ? STATE(p.shard) : "");
const kept = new Map<string, Promise<unknown>>();
const load = <T>(url: string): Promise<T | null> => { let got = kept.get(url) as Promise<T | null> | undefined; if (!got) { got = fetch(url).then((r) => (r.ok ? (r.json() as Promise<T>) : null)).catch(() => null); kept.set(url, got); void got.then((s) => { if (!s) kept.delete(url); }); } return got; };
const file = (f: string) => load<PageShard>(`/data/licenses/${f}.json`);
/** The library's forms: where each is from, its name and agency in both languages, its page, its fee. */
type Held = { p: Record<string, string[]>; f: [where: string, en: string, zh: string, by: string, byZh: string, url: string, fee: string, feeZh: string, except?: string][] };
const library = (o: { at: () => At; hant: boolean }) => load<Held>(`/guides/plan/library${o.at().country === "United States" ? "" : "-world"}${o.hant ? ".hant" : ""}.json`);
type Hit = { name: string; by: string; says?: string; more: string; url: string; want: Want; k: number; key?: string; shard?: string };
const bare = (s: string) => s.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/\b(?:licen[cs]es?|permits?|registrations?|certificat\w+|applications?|the|an?|of|for|to|and|or|in)\b/g, " ").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const box: AnyBox = {
  async look(o) {
    const say = o.q.value.trim(), at = placeOf(o.at()); if (!say) { o.list.innerHTML = ""; o.note.hidden = true; await Promise.all([library(o), ...at.files.map(file)]); return 0; }
    const slug = o.at().slug, [held, ...lists] = await Promise.all([library(o), ...at.files.map(file)]), s = lists.filter((x): x is PageShard => !!x); if (o.q.value.trim() !== say || placeOf(o.at()).place !== at.place) return 0;
    // a Chinese reader reads a Japanese or Chinese license's own name; everybody else has its English one first
    const own = (p: LicensePage) => !p.en || (o.zh && !/[\uac00-\ud7af]/.test(p.name) && /[\u3400-\u9fff]/.test(p.name)), z = o.zh ? 1 : 0;
    const takes = (p: LicensePage) => (p.takes ? o.w.anyt.replace("{t}", p.takes.replace(/(\d+) (day|week|month|year)s?/g, (_, n: string, u: string) => (o.zh ? `${n} ${o.w[`any_${u}`]}` : _)).replace(" to ", o.zh ? o.w.any_to : " to ")) : "");
    // the library's come a little before a list's: she knows those line by line
    const codes = held?.p[slug] ?? [], nation = codes[0], mine: Hit[] = scoreAmong((held?.f ?? []).filter((f) => codes.includes(f[0]) && !f[8]?.split(" ").some((x) => codes.includes(x))), (f) => ({ en: f[1], zh: f[2], also: f[3], own: f[0] !== nation }), say, 4, o.doing, at.place)
      .map(({ x: f, k }) => ({ name: f[1 + z] as string, by: f[3 + z] as string, more: f[6 + z] as string, url: f[5], want: { n: z ? `${f[2]}, ${f[1]}` : f[1], by: f[3] }, k: k + .35, key: bare(f[1]) }));
    const names = new Set(mine.map((x) => x.key)), found: Hit[] = [...mine, ...scorePages(s, say, at.place, 4, o.doing).filter(({ x: p }) => !names.has(bare(p.en ?? p.name)))
      .map(({ x: p, k }) => ({ name: own(p) ? p.name : p.en!, by: (own(p) ? "" : p.name + ", ") + by(p), says: p.says, more: [p.fee === "It has a fee" ? o.w.anyf1 : p.fee, takes(p)].filter(Boolean).join(o.zh ? "" : " "), url: p.url, want: { n: p.en ? `${p.en}, ${p.name}` : p.name, by: by(p) }, k, shard: p.shard }))].sort((a, b) => b.k - a.k).filter((x, _, l) => x.k > l[0].k - 1).slice(0, 4);   // what is far behind the best is not what was asked
    o.list.innerHTML = found.map((p, i) => `<li><h3>${o.esc(p.name)}</h3><p class="pn-by">${o.esc(p.by)}</p>${p.says ? `<p>${o.esc(p.says)}</p>` : ""}${p.more ? `<p>${o.esc(p.more)}</p>` : ""}<p class="pn-do"><a class="gv-btn gv-ghost" data-get="${i}" href="#">${o.esc(o.w.anyg)}</a><a href="${o.esc(p.url)}" target="_blank" rel="noopener">${o.esc(o.w.anyo)}</a></p></li>`).join("");
    for (const b of o.list.querySelectorAll<HTMLAnchorElement>("[data-get]")) { const p = found[+b.dataset.get!]; b.addEventListener("click", () => { b.href = o.want(p.want); }); }
    const source = [...new Set(found.map((p) => s.find((x) => x.shard === p.shard)?.source ?? ""))].filter(Boolean).join(" ");
    o.note.textContent = found.length ? `${o.w.anyw}${source ? ` ${source}` : ""}` : o.w.any0.replace("{q}", say); o.note.hidden = false; return found.length;
  },
};
(window as { placettaAny?: AnyBox }).placettaAny = box;
