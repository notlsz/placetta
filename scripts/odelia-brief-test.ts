/* What Odelia's page opens on (src/OdeliaBrief.tsx), rendered as people see it: the same count as Home's, each row a thing with
   a name, why now and what pressing it does, and nothing said that the workspace's records don't hold. Part of npm run test:home. */
import { headline, todos } from "../src/doNext";
import { SAMPLE_WS } from "../src/sample";
import { firstWorkspace } from "../src/plan/start";
import { daysFromNow } from "../src/time";
import type { Workspace } from "../src/model";
import type { Lang } from "../src/i18n";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
const words = (h: string) => h.replace(/<\/(?:h1|h2|p|b|small|li|button|span)>/g, " ").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim(), rows = (h: string) => [...(/<ul class="ob-rows">([\s\S]*?)<\/ul>/.exec(h)?.[1] ?? "").matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => m[1]);

export function odeliaBriefTests(ok: Ok, render: (ws: Workspace, lang: Lang) => string) {
  console.log("\nWhat Odelia's page opens on");
  const today = daysFromNow(0), list = todos(SAMPLE_WS, today);
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = render(SAMPLE_WS, lang), r = rows(h), t = words(h);
    ok((h.match(/<h1/g) ?? []).length === 1 && t.includes(lang === "en" ? `2 of 11 licenses are approved, and 1 is with the agency. ${list.length} things need you.` : `已批准 2/11 项执照，1 项在机构审核中。有 ${list.length} 件事需要您。`), `${lang}: where things stand in one line, with Home's own count`, t.slice(0, 220));
    ok(r.length === 4 && r.every(x => /data-ob="/.test(x) && /<b>[^<]+<\/b>/.test(x) && /class="ob-act"/.test(x)) && words(r[0]).startsWith(headline(list[0])[lang]), `${lang}: the first four of them, the most urgent first, each with its thing, its name and what pressing it does`, r.map(words));
    ok(words(r[0]).includes(lang === "en" ? "Due in 5 days" : "5 天后到期") && words(r[1]).includes(lang === "en" ? "Your opening waits on this" : "开业在等这一项"), `${lang}: and why it's asked now`, r.map(words));
    ok(r.filter(x => />(Upload|上传)</.test(x)).every(x => !/<b>(Upload|Add|上传|添加)/.test(x)), `${lang}: a paper to add is named once, the button says to upload it`, r.map(words));
    ok(t.includes(lang === "en" ? "I'm working on" : "我正在做") && !/\bOdelia\b/.test(t.replace(/aria-label="[^"]*"/g, "")) && !/[·•]/.test(t), `${lang}: what she's on, in her own voice`, t.slice(-260));
  }
  const made = (lang: Lang) => { const f = firstWorkspace({ what: lang === "en" ? "Hot pot restaurant" : "火锅店", city: "Irvine", state: "CA", lang, months: 3, intake: {} } as Parameters<typeof firstWorkspace>[0]); return { ...f.state, business: { en: f.name, zh: f.name } } as unknown as Workspace; };
  for (const lang of ["en", "zh"] as Lang[]) {
    const ws = made(lang), h = render(ws, lang), r = rows(h), t = words(h);
    ok(t.includes(lang === "en" ? "I do the paperwork on" : "由我办理") && new RegExp(`\\b${ws.apps.length}\\b`).test(t) && !/Odelia/.test(t), `${lang}: a new plan: how many licenses, and what I do of them`, t.slice(0, 200));
    ok(/^(Answer \d questions|回答 \d 个问题)/.test(words(r[0] ?? "")) && r.length === 4 && r.slice(1).every(x => /(\d+ of \d+ lines filled, for |已填 \d+\/\d+ 栏，)/.test(words(x))), `${lang}: the first questions, then the first forms I fill, with how much of each is written`, r.map(words));
  }
  const empty = render({ ...SAMPLE_WS, apps: [], approvals: [], jobs: [], running: [], deadlines: [], stores: [], firstPlan: undefined } as unknown as Workspace, "en");
  ok(!rows(empty).length && /Tell me what you're opening and where/.test(words(empty)) && !/working on/.test(words(empty)), "an empty workspace: she asks what they're opening, and claims to be doing nothing", words(empty).slice(0, 200));
}
