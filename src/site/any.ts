/* Under a store's plan: any other license, by name (2026-12-26). The plan holds what most openings need; this holds the
   rest of what that place issues, from its government's own lists (site/data/licenses, src/licenses/pages.ts). A script of
   its own (site/any.js), which the plan's asks for when somebody reaches for the box; the place's lists come with it, and
   nothing typed leaves the page. */
import { findPages, type LicensePage, type PageShard } from "../licenses/pages";
import { placeOf, type AnyBox } from "./anyPlace";

const STATE = (s: string) => ({ NSW: "New South Wales", VIC: "Victoria", QLD: "Queensland", WA: "Western Australia", SA: "South Australia", TAS: "Tasmania", ACT: "Australian Capital Territory", NT: "Northern Territory" } as Record<string, string>)[s.slice(3)] ?? "Australia";
const by = (p: LicensePage) => [p.agency, p.place && !p.agency.includes(p.place) ? p.place : ""].filter(Boolean).join(", ") || (p.shard.startsWith("AU") ? STATE(p.shard) : "");
const kept = new Map<string, Promise<PageShard | null>>();
const file = (f: string) => { let got = kept.get(f); if (!got) { got = fetch(`/data/licenses/${f}.json`).then((r) => (r.ok ? (r.json() as Promise<PageShard>) : null)).catch(() => null); kept.set(f, got); void got.then((s) => { if (!s) kept.delete(f); }); } return got; };

const box: AnyBox = {
  async look(o) {
    const say = o.q.value.trim(), at = placeOf(o.at()); if (!say) { o.list.innerHTML = ""; o.note.hidden = true; await Promise.all(at.files.map(file)); return 0; }
    const s = (await Promise.all(at.files.map(file))).filter((x): x is PageShard => !!x); if (o.q.value.trim() !== say || placeOf(o.at()).place !== at.place) return 0;
    const found = findPages(s, say, at.place, 4, o.doing);
    // a Chinese reader reads a Japanese or Chinese license's own name; everybody else has its English one first
    const own = (p: LicensePage) => !p.en || (o.zh && !/[\uac00-\ud7af]/.test(p.name) && /[\u3400-\u9fff]/.test(p.name));
    o.list.innerHTML = found.map((p, i) => { const more = [p.fee === "It has a fee" ? o.w.anyf1 : p.fee, p.takes ? o.w.anyt.replace("{t}", p.takes.replace(/(\d+) (day|week|month|year)s?/g, (_, n: string, u: string) => (o.zh ? `${n} ${o.w[`any_${u}`]}` : _)).replace(" to ", o.zh ? o.w.any_to : " to ")) : ""].filter(Boolean).join(o.zh ? "" : " "); return `<li><h3>${o.esc(own(p) ? p.name : p.en)}</h3><p class="pn-by">${o.esc((own(p) ? "" : p.name + ", ") + by(p))}</p>${p.says ? `<p>${o.esc(p.says)}</p>` : ""}${more ? `<p>${o.esc(more)}</p>` : ""}<p class="pn-do"><a class="gv-btn gv-ghost" data-get="${i}" href="#">${o.esc(o.w.anyg)}</a><a href="${o.esc(p.url)}" target="_blank" rel="noopener">${o.esc(o.w.anyo)}</a></p></li>`; }).join("");
    for (const b of o.list.querySelectorAll<HTMLAnchorElement>("[data-get]")) { const p = found[+b.dataset.get!]; b.addEventListener("click", () => { b.href = o.want({ n: p.en ? `${p.en}, ${p.name}` : p.name, by: by(p) }); }); }
    const source = [...new Set(found.map((p) => s.find((x) => x.shard === p.shard)?.source ?? ""))].filter(Boolean).join(" ");
    o.note.textContent = found.length ? `${o.w.anyw}${source ? ` ${source}` : ""}` : o.w.any0.replace("{q}", say); o.note.hidden = false; return found.length;
  },
};
(window as { placettaAny?: AnyBox }).placettaAny = box;
