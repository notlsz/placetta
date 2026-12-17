import { B, type Bi } from "./bi";
import type { Application, Skill, Workspace } from "./model";
import { statesNamedIn } from "./counties";
import { BUILTIN } from "./skillsBuiltin";

/* Skills: instructions Placetta follows for one kind of job, like Claude's. Three sources:
   - placetta: built in, the way Placetta works.
   - auto: written by the agent from a job it finished. A form skill remembers where every line of an official form
     came from (never the values), so the next time it files that form it fills it in one step from the workspace.
     A place skill keeps the local steps it researched for a city the library doesn't cover.
   - you: written by the person. */

export { BUILTIN };

export const allSkills = (w: Workspace): Skill[] => {
  const mine = w.skills ?? [];
  const off = new Set(mine.filter(s => s.source === "placetta" && !s.on).map(s => s.id));
  return [...mine.filter(s => s.source !== "placetta"), ...BUILTIN.map(s => (off.has(s.id) ? { ...s, on: false } : s))];
};
export const activeSkills = (w: Workspace) => allSkills(w).filter(s => s.on);

/** The index the agent sees: one line a skill, like Claude's skill list. */
export function skillIndex(w: Workspace): string {
  return activeSkills(w).filter(s => s.kind !== "rule").map(s => `- ${s.id}: ${s.name.en}. ${s.description.en}${s.uses ? ` (used ${s.uses}x)` : ""}${s.done?.length ? `, ${s.done.length} done checks` : ""}${s.files?.length ? `, ${s.files.length} files in its toolbox` : ""}${s.interviewed ? ", from the owner's own answers" : ""}`).join("\n");
}

export const skillFor = (w: Workspace, key: string) => (w.skills ?? []).find(s => s.key === key && s.on);

const now = () => new Date().toISOString();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9一-鿿]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "skill";

/** Save or update a skill. Updating keeps its id, uses and created date. */
export const putSkill = (s: Partial<Skill> & { name: Bi; description: Bi; body: string; source: Skill["source"]; kind: Skill["kind"] }) => (w: Workspace): Workspace => {
  const list = w.skills ?? [];
  const at = list.findIndex(x => (s.id && x.id === s.id) || (s.key && x.key === s.key));
  if (at >= 0) {
    const old = list[at];
    return { ...w, skills: list.map((x, i) => (i === at ? { ...old, ...s, id: old.id, created: old.created, uses: s.uses ?? old.uses, updated: now() } : x)) };
  }
  let id = s.id ?? slugify(s.name.en);
  while (list.some(x => x.id === id) || BUILTIN.some(x => x.id === id)) id += "-2";
  return { ...w, skills: [{ on: true, uses: 0, created: now(), updated: now(), ...s, id }, ...list] };
};

/** Turn a skill on or off (built-in ones are remembered as turned off). */
export const toggleSkill = (id: string, on: boolean) => (w: Workspace): Workspace => {
  const list = w.skills ?? [];
  if (list.some(x => x.id === id)) return { ...w, skills: list.map(x => (x.id === id ? { ...x, on } : x)) };
  const b = BUILTIN.find(x => x.id === id);
  return b ? { ...w, skills: [...list, { ...b, on }] } : w;
};
export const dropSkill = (id: string) => (w: Workspace): Workspace => ({ ...w, skills: (w.skills ?? []).filter(x => x.id !== id || x.source === "placetta") });

/* ------------------------------------------------------------------ learning from a filled form */

const LOCAL = /address|street|city|zip|postal|county|premises|location|site|floor|square|seating|occupancy|lease|地址|街道|城市|邮编|县|场所|门店|面积|座位|租/i;

/** What a form skill can fill in a new application of the same form: the lines that aren't about one store's place,
 *  copied from the latest application of that form in this workspace. */
export function prefill(w: Workspace, formId: string, exceptId?: string): Map<string, { value: string; from: Bi }> {
  const out = new Map<string, { value: string; from: Bi }>();
  const sk = skillFor(w, "form:" + formId);
  if (!sk) return out;
  const last = [...w.apps].reverse().find(a => a.official === formId && a.id !== exceptId && a.fields.some(f => f.value));
  if (!last) return out;
  for (const f of last.fields) if (f.value && !LOCAL.test(f.label.en) && !LOCAL.test(f.label.zh)) out.set(f.id, { value: f.value, from: B(`From your ${last.name.en}`, `来自您的${last.name.zh}`) });
  return out;
}

/** After a form is filled: write (or refresh) the skill for that form, with where each line came from. */
export function learnForm(w: Workspace, a: Application, form: string, agency: Bi, steps: number): Workspace {
  if (w.skillsAuto === false || !a.official) return w;
  const filled = a.fields.filter(f => f.value);
  if (!filled.length) return w;
  const key = "form:" + a.official, old = skillFor(w, key);
  const fills = filled.map(f => ({ line: f.label.en, from: f.from?.en ?? "Filled by Placetta" }));
  const local = a.fields.filter(f => LOCAL.test(f.label.en) || LOCAL.test(f.label.zh)).map(f => f.label.en);
  const body = [`Form: ${form}. Agency: ${agency.en}.`,
    `1. prepare_application with official_form_id "${a.official}". Lines that don't depend on the store fill themselves from the last one.`,
    local.length ? `2. Fill the store's own lines: ${local.join("; ")}.` : "2. Check every line is filled.",
    `3. Where each line came from last time:`, ...fills.map(f => `   - ${f.line} <- ${f.from}`),
    `4. request_filing_approval when it's ready.`].join("\n");
  return putSkill({
    key, kind: "form", source: "auto", on: old?.on ?? true,
    name: B(`File ${form}`, `申报${form}`),
    description: B(`How to fill ${form} for ${agency.en}: which lines come from where, so the next one fills itself.`, `如何为${agency.zh}填写${form}：每一行的来源，下次可自动填写。`),
    body, fills, uses: (old?.uses ?? 0) + 1, firstSteps: old?.firstSteps ?? steps, lastSteps: steps,
  })(w);
}

/** The rules Odelia made from her own mistakes. Every run reads all of them, newest first: a rule is a sentence or two,
 *  and a rule that is only found when it seems relevant is a rule that gets missed. */
export function rulesBrief(w: Workspace): string {
  return (w.skills ?? []).filter(s => s.kind === "rule" && s.on).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 40)
    .map(s => `- ${s.body.replace(/\s+/g, " ").slice(0, 300)}${s.applies && s.applies !== "all" ? ` (for ${s.applies})` : ""}`).join("\n");
}

const words = (s: string) => ` ${String(s ?? "").toLowerCase().normalize("NFKC").replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ").trim()} `;
/** The licences she researched here before for the place the question names. The saved place's own first part (its
 *  city, or the state or country when that's all it names) has to be in the question: "Almaty, Kazakhstan" is research
 *  for Almaty, not for every question that says Kazakhstan, and Almaty's steps are no answer for Astana. A saved place
 *  in one US state is no answer where the question names another ("Portland, Oregon" for "Portland, Maine"), and a
 *  city abroad none where it names a US state ("Vancouver, Canada" for "Vancouver, WA"). Chinese has no spaces between
 *  words, so a Chinese place is found anywhere in the question. */
export function savedLicenses(w: Workspace, q: string): Skill[] {
  const t = words(q), asked = statesNamedIn(q);
  const has = (p: string) => /[\u4e00-\u9fff]{2}/.test(p) ? t.includes(p) : p.length >= 3 && t.includes(` ${p} `);
  return (w.skills ?? []).filter(s => {
    if (s.kind !== "license" || !s.on || !s.place) return false;
    const parts = String(s.place).split(/[,，、/]/).map(p => p.trim()).filter(Boolean);
    if (!parts.length || !has(words(parts[0]).trim())) return false;
    if (!asked.size) return true;
    const own = statesNamedIn(parts.slice(1).map(p => `, ${p}`).join(" ") + " " + parts.slice(1).join(" "));
    if (own.size) return [...own].some(x => asked.has(x));
    // no state of its own: a city abroad (it names a country) isn't the one in the state asked about
    return parts.length < 2 || statesNamedIn(parts[0]).size > 0;
  }).slice(0, 6);
}

