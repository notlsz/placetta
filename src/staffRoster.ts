import { denyRule } from "./autonomy";
import { same, type Bi } from "./bi";
import { playbookById } from "./filingPlaybooks";
import { formById, formsFor, placesOf, segmentOf } from "./forms/registry";
import { cleanJobs, cleanName } from "./appWords";
import type { CheckItem, Workspace } from "./model";
import { dealsInFood } from "./plan/preview";
import { hireReportLine, hireReports } from "./newHireReport";
import { CLOCKS, personContact } from "./staffClock";
import { cleanAt } from "./storeStaff";

/* ------------------------------------------------------------------ *
 * The crew from the point of sale. A food handler card or an RBS
 * certificate is one row per person (src/staffClock.ts), and before
 * this the owner typed each person's name onto the list and then their
 * email so Odelia could remind them. The business's Square or Toast
 * already keeps both: get_staff reads the team, and this puts one row
 * per person who needs the credential on each staff-credential list,
 * with the email the point of sale has for them.
 *
 * What it never does:
 *   - guess a hire date. Square's team member (read 2026-12-06,
 *     developer.squareup.com/reference/square/objects/TeamMember) has
 *     only created_at, "The timestamp when the team member was created",
 *     and Toast's Employee (doc.toasttab.com, Labor API, Employee) only
 *     createdDate, "Date created". When a record was made isn't when the
 *     person was hired (a business that moved to Square last year), so
 *     the row keeps its "Hire date" box and no clock runs until a person
 *     fills it. Fail closed: a wrong date could make a card late.
 *   - remove a row, or change one a person wrote, beyond adding the
 *     email to a row that has none.
 *   - put someone on the RBS list whose job title doesn't say they serve
 *     or manage (ABC: "Alcohol servers and managers"); a person with no
 *     job title is on the food handler list, where leaving someone off
 *     is the costly mistake, and never on the RBS one.
 *   - put someone on Florida's food manager list whose job title doesn't
 *     say they manage (509.039, F.S.: "All managers employed by a food
 *     service establishment"); a person with no job title isn't on it.
 * Names and emails were typed into another company's app: read as data,
 * kept to letters and the usual name marks.
 * ------------------------------------------------------------------ */

/** at: the addresses of the locations the point of sale assigns the person to, when it names them (Square's explicit
 *  locations; integrations pos.ts squareStaff): what a store's removal reads (src/storeStaff.ts). */
export type RosterPerson = { id: string; name: string; email?: string; jobs?: string[]; hired?: string; at?: string[] };

/* ------------------------------------------------------------------ *
 * Hire dates from QuickBooks. Square and Toast keep none, so the owner
 * typed one per person before a clock could run. QuickBooks Online's
 * Employee has HiredDate, "Hire date of the employee." (read 2026-12-06,
 * developer.intuit.com, Employee; the server reads it: integrations
 * books_staff). A date goes onto a person only when the QuickBooks
 * employee is plainly them: the same email, or else the same full name
 * held by one employee only. Never a date on a row that has one, never
 * one that isn't a real day.
 * ------------------------------------------------------------------ */

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
/** A real calendar day as YYYY-MM-DD, or nothing. */
export function realDay(v: unknown): string | undefined {
  const m = String(v ?? "").match(DAY);
  if (!m) return undefined;
  const t = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return +m[1] >= 1950 && t.getUTCFullYear() === +m[1] && t.getUTCMonth() === +m[2] - 1 && t.getUTCDate() === +m[3] ? m[0] : undefined;
}
const key = (s: string) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim();

/** The point of sale's people, each with the hire date QuickBooks keeps for them when it's plainly the same person. */
export function withHireDates(people: RosterPerson[], books: { name: string; email?: string; hired?: string }[]): RosterPerson[] {
  const dated = books.map(b => ({ name: key(cleanName(b.name)), email: String(b.email ?? "").trim().toLowerCase(), hired: realDay(b.hired) })).filter(b => b.name || b.email);
  const byName = (n: string) => { const hits = dated.filter(b => b.name && b.name === n); return hits.length === 1 ? hits[0] : undefined; };
  return people.map(p => {
    if (realDay(p.hired)) return p;
    const email = String(p.email ?? "").trim().toLowerCase();
    const byEmail = email ? dated.filter(b => b.email === email) : [];
    const b = byEmail.length === 1 ? byEmail[0] : byEmail.length ? undefined : byName(key(cleanName(p.name)));
    return b?.hired ? { ...p, hired: b.hired } : p;
  });
}

const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
/** Jobs that never handle food: everyone else (a cook, a barista, a cashier, no title at all) gets a food handler row. */
const NOT_FOOD = /\b(owner|accountant|bookkeep\w*|office|admin\w*|human resources|hr|marketing|payroll|security|driver|social media|it support|contador\w*|chofer|repartidor\w*|seguridad|oficina|mercadeo)\b|会计|會計|财务|財務|行政|人事|市场|市場|保安|司机|司機|办公室|辦公室/i;
/** A title that names work with food keeps its holder on the food handler list, whatever else it names: an owner who
 *  cooks ("Owner/Chef", "Chef-Owner", 老板兼厨师) or a driver who preps is a food employee (TFER 228.31, IDPH). */
const FOOD_JOB = /\b(cook\w*|chef\w*|kitchen|line cook|grill\w*|fry|baker\w*|barista\w*|dish\w*|bartender|food|cocin\w*|panader\w*|lavaplatos|parrill\w*)\b|厨|廚|面点|麵點|洗碗|料理|調理|주방|요리|bếp/i;
/** Jobs that serve alcohol or manage those who do (ABC's "Alcohol servers and managers"). */
const SERVES = /\b(server|servers|bartender|bar ?back|waiter|waitress|wait ?staff|sommelier|manager|supervisor|shift lead|captain|mgr|gm|agm|mesero|mesera|meseros|cantinero|cantinera|camarero|camarera|gerente|encargad[oa]|serveur|serveuse|barman|barmaid|kellner\w*|barkeeper\w*|schichtleiter\w*|cameriere|cameriera|garçom|garçonete)\b|g[ée]rante?\b|服务员|服務員|调酒师|調酒師|经理|經理|主管|领班|領班|侍应|侍應|바텐더|서버|매니저|점장|지배인|バーテンダー|店長|ホール|マネージャー|ソムリエ|phục vụ|pha chế|quản lý/i;

/** Jobs that manage a food place (section 509.039, F.S.: "All managers employed by a food service establishment"). A
 *  supervisor or shift lead isn't named a manager, and an office or marketing manager is no food manager (NOT_FOOD). */
const MANAGES = /\b(managers?|mgrs?|gm|agm|general manager|gerentes?|encargad[oa]s?|gesch[äa]ftsf[üu]hrer\w*|filialleiter\w*)\b|g[ée]rante?\b|quản lý|经理|經理|店长|店長|매니저|점장|지배인|マネージャー|支配人/i;
/** What makes a manager no food manager: they manage an office, marketing, payroll and the like (NOT_FOOD's words, in
 *  every language it reads), not that they also own the place. An "Owner/Manager" or "Owner & GM" runs the kitchen's
 *  shift as any manager does (509.039, F.S.: "All managers employed by a food service establishment"). */
const NOT_FOOD_MANAGER = (j: string) => NOT_FOOD.test(j.replace(/\b(owners?|due[ñn][oa]s?|propietari[oa]s?)\b|老板|老闆|東主|东主|オーナー|사장/gi, " "));

/** Who needs this clock's credential, by the job titles the point of sale gives. */
export function needsCredential(clock: string, jobs: string[] | undefined): boolean {
  const t = (jobs ?? []).map(j => String(j ?? "").trim()).filter(Boolean);
  if (clock === "ca-abc-rbs") return t.some(j => SERVES.test(j));
  if (clock === "fl-food-manager") return t.some(j => MANAGES.test(j) && !NOT_FOOD_MANAGER(j));
  return !t.length || t.some(j => FOOD_JOB.test(j) || !NOT_FOOD.test(j));
}

export { cleanName, NAME_WORDS } from "./appWords";

/** The clock a list runs on: the library row it was made from, or the clock its rows carry. */
const clockOfApp = (a: Workspace["apps"][number]): string | undefined =>
  CLOCKS.find(c => c.id === a.official)?.id ?? a.checklist.map(c => c.clock).find(id => CLOCKS.some(c => c.id === id));

/** A liquor licence the workspace holds or is getting: the library form the liquor playbook files, or a row named so. */
function liquorApp(a: Workspace["apps"][number]): boolean {
  const pb = playbookById("liquor"), off = a.official ? formById(a.official) : undefined;
  return !!pb && (off ? pb.match(off) : pb.match({ title: a.name } as never));
}

/** Whether this store serves alcohol, as the workspace already says: the store holds (or is getting) a liquor licence
 *  (its own switch, or a liquor licence filed under it), or the business's one liquor licence is for this place. */
export function servesAlcohol(w: Workspace, s: NonNullable<Workspace["stores"]>[number]): boolean {
  if (s.liquor) return true;
  const stores = w.stores ?? [], inAny = (id: string) => stores.some(x => (x.apps ?? []).includes(id)), here = placesOf(s.address);
  return w.apps.some(a => liquorApp(a) && ((s.apps ?? []).includes(a.id)
    || (!inAny(a.id) && (a.official ? here.includes(formById(a.official)?.where ?? "") : stores.length === 1))));
}

/** The staff-credential lists (a library form with its own clock, src/staffClock.ts) the business needs and doesn't have
 *  yet: what the library gives one of its stores (formsFor: the place, a restaurant, food, staff, and alcohol only where
 *  the workspace says the store serves it), with at least one of the crew whose job needs it, and not one the owner said
 *  doesn't apply. Before this a list was filled only where the owner had added it (an RBS list never appeared by itself
 *  for a restaurant with a liquor licence). Its rows then come from withRoster, as for any list. */
export function listsToStart(w: Workspace, people: RosterPerson[]): string[] {
  const what = [w.business.en, w.goal?.en ?? "", ...w.facts.filter(x => /what you sell|business type|cuisine/i.test(x.label.en)).map(x => x.value.en)].join(" ");
  const segment = segmentOf(what), food = dealsInFood(what, segment);
  const has = new Set(w.apps.filter(a => !a.preview).map(clockOfApp).filter(Boolean)), declined = new Set((w.declined ?? []).map(d => d.official).filter(Boolean));
  const out: string[] = [];
  for (const s of w.stores ?? []) {
    for (const f of formsFor({ segment, where: s.address, needs: { food, employees: true, alcohol: servesAlcohol(w, s) } })) {
      if (!CLOCKS.some(c => c.id === f.id) || has.has(f.id) || declined.has(f.id) || out.includes(f.id)) continue;
      if (people.some(p => cleanName(p.name) && needsCredential(f.id, cleanJobs(p.jobs)))) out.push(f.id);
    }
  }
  return out;
}

export type RosterChange = { app: string; added: string[]; reached: string[]; dated: string[]; undated: string[] };

/** The workspace with one row per person who needs each staff credential, the email the point of sale has for each row
 *  without one, and the hire date (from QuickBooks, withHireDates) for each row without one; with what changed, list by
 *  list. `from` names the app ("Square"). */
export function withRoster(w: Workspace, people: RosterPerson[], from: string): { ws: Workspace; changes: RosterChange[] } {
  const crew = people.slice(0, 200).map(p => {
    const email = String(p.email ?? "").trim().toLowerCase();
    const hired = realDay(p.hired);
    const at = cleanAt(p.at);
    return { id: String(p.id ?? "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60), name: cleanName(p.name), jobs: cleanJobs(p.jobs), ...(EMAIL.test(email) && email.length <= 120 ? { email } : {}), ...(hired ? { hired } : {}), ...(at ? { at } : {}) };
  }).filter(p => p.id && p.name);
  const changes: RosterChange[] = [];
  let placed = false;
  // where the person works, as the app says it today (src/storeStaff.ts): put on, changed or taken off with each read
  const where = (row: CheckItem, p: { at?: string[] }): CheckItem => {
    if (JSON.stringify(row.at ?? null) === JSON.stringify(p.at ?? null) && (!p.at || row.atFrom === from)) return row;
    placed = true;
    const { at: _a, atFrom: _f, ...rest } = row;
    return p.at ? { ...rest, at: p.at, atFrom: from } : rest;
  };
  const apps = w.apps.map(a => {
    const clock = clockOfApp(a);
    // a food handler list Odelia started is the staff's own certificate (yours: "certificate"), and still their list
    if (!clock || a.status === "approved" || a.preview || (a.yours && a.yours !== "certificate")) return a;
    const due = crew.filter(p => needsCredential(clock, p.jobs));
    if (!due.length) return a;
    const added: string[] = [], reached: string[] = [], dated: string[] = [], taken = new Set<string>();
    const onClock = (c: CheckItem) => c.clock === clock || (a.official === clock && !c.dep);
    // a row a person already wrote ("C. Ortiz") is that person when only one of the crew could be them
    let checklist = a.checklist.map(c => {
      if (!onClock(c)) return c;
      const p = personContact(c.label.en, due);
      if (!p || taken.has(p.id)) return c;
      taken.add(p.id);
      let row = c;
      if (!c.reach && p.email) { reached.push(c.label.en); row = { ...row, reach: { email: p.email, from } }; }
      // the hire date QuickBooks keeps, on a row that has none; one the owner typed is never replaced
      if (!c.hired && p.hired) { dated.push(c.label.en); row = { ...row, hired: p.hired, clock: row.clock ?? clock }; }
      return where(row, p);
    });
    for (const p of due) {
      if (taken.has(p.id)) continue;
      const id = `pos-${p.id}`;
      if (checklist.some(c => c.id === id)) continue;
      const row: CheckItem = { id, label: same(p.name), state: "missing", clock, ...(p.hired ? { hired: p.hired } : {}), ...(p.email ? { reach: { email: p.email, from } } : {}), ...(p.at ? { at: p.at, atFrom: from } : {}) };
      checklist = [...checklist, row];
      added.push(p.name);
      if (p.hired) dated.push(p.name);
    }
    if (!added.length && !reached.length && !dated.length) return checklist.every((c, k) => c === a.checklist[k]) ? a : { ...a, checklist };
    const undated = checklist.filter(c => onClock(c) && c.state === "missing" && !c.hired).map(c => c.label.en);
    changes.push({ app: a.id, added, reached, dated, undated });
    return { ...a, checklist };
  });
  return { ws: changes.length || placed ? { ...w, apps } : w, changes };
}

/** One line for Odelia per list that changed. `dates` names where hire dates came from ("QuickBooks"), when any did. */
export function rosterLines(w: Workspace, changes: RosterChange[], from: string, dates?: string): string[] {
  return changes.map(c => {
    const a = w.apps.find(x => x.id === c.app);
    const parts = [c.added.length ? `added ${c.added.join(", ")} from ${from}` : "", c.reached.length ? `added ${from}'s email for ${c.reached.join(", ")}` : "",
      c.dated.length ? `took the hire date of ${c.dated.join(", ")} from ${dates ?? "QuickBooks"}, so each card's clock runs` : ""].filter(Boolean);
    const rest = !c.undated.length ? "Every row has its hire date: nothing to ask."
      : `${c.undated.join(", ")} still need${c.undated.length === 1 ? "s" : ""} a hire date (${dates ? `${dates} has none for them` : `${from} doesn't keep one; connecting QuickBooks fills them`}): ask the owner for those hire dates in one question, never one at a time.`;
    return `${a?.name.en ?? c.app}: ${parts.join("; ")}. ${rest}`;
  });
}

/* ------------------------------------------------------------------ *
 * New hires with nobody asking. Before this the lists filled only when
 * someone asked Odelia and she called get_staff, so a cook hired in
 * Square on Tuesday was on no list (and their card's clock ran unseen)
 * until the owner next asked. Now, once a week (the workspace's own
 * weekday, supabase/functions/monitor teamDue), the server reads the
 * team from the connected Square or Toast, with QuickBooks' hire dates
 * when it's connected (integrations "team_read", monitor key, only an
 * account an owner connected), and puts it on the lists the business
 * already keeps (agent-run "team", no model). The same withRoster as
 * get_staff: never a removed row, never a changed one beyond an empty
 * email or hire date, never a guessed date.
 *
 * Only where the owner lets Odelia change the workspace herself: not
 * under Ask me first (every change waits on a card) or Plan first, and
 * not on a list a Never rule covers. It never starts a list (that's
 * prepare_application's, in a run); the owner hears it in the timeline
 * only (Update "team:", quiet), and the morning reminds the new people
 * as it does everyone on a list.
 * ------------------------------------------------------------------ */

/** What the server read: the point of sale's team, and QuickBooks' people with their hire dates when it's connected. */
export type TeamRead = { source: string; people: RosterPerson[]; books?: { name: string; email?: string; hired?: string }[] };

/** The staff-credential lists the weekly read may fill by itself: the lists withRoster fills, in a mode where Odelia
 *  changes the workspace without a card, minus any a Never rule on applications covers. Empty: nothing to read. */
export function teamLists(w: Workspace): string[] {
  const mode = w.controls?.autonomy ?? "usual";
  if (mode === "ask" || mode === "plan") return [];
  return w.apps.filter(a => clockOfApp(a) && a.status !== "approved" && !a.preview && (!a.yours || a.yours === "certificate"))
    .filter(a => !denyRule(w, "update_application", { application_id: a.id }))
    .map(a => a.id);
}

/** The week's read onto the workspace's lists, with its one quiet Update (or none when nothing changed). The Update
 *  also names each new hire report still open, by its date (src/newHireReport.ts), where the state's page was read. */
export function teamOnto(w: Workspace, read: TeamRead, today = new Date().toISOString().slice(0, 10)): { ws: Workspace; changes: RosterChange[]; update: { title: Bi; body: Bi } | null } {
  const lists = new Set(teamLists(w));
  if (!lists.size) return { ws: w, changes: [], update: null };
  const from = ["Square", "Toast"].find(n => n === read.source) ?? "your point of sale";
  const people = withHireDates(Array.isArray(read.people) ? read.people : [], Array.isArray(read.books) ? read.books : []);
  // only the lists it may fill: the rest are put back as they were
  const r = withRoster(w, people, from);
  const changes = r.changes.filter(c => lists.has(c.app));
  const keep = new Map(r.ws.apps.filter(a => lists.has(a.id)).map(a => [a.id, a]));
  const ws: Workspace = { ...w, apps: w.apps.map(a => keep.get(a.id) ?? a) };
  // only where people work changed (src/storeStaff.ts): saved, with nothing to tell
  if (!changes.length) return { ws: ws.apps.every((a, k) => a === w.apps[k]) ? w : ws, changes: [], update: null };
  const added = [...new Set(changes.flatMap(c => c.added))], dated = [...new Set(changes.flatMap(c => c.dated))], undated = [...new Set(changes.flatMap(c => c.undated))];
  const names = (xs: string[]) => xs.slice(0, 6).join(", ") + (xs.length > 6 ? ` and ${xs.length - 6} more` : "");
  const namesZh = (xs: string[]) => xs.slice(0, 6).join("、") + (xs.length > 6 ? ` 等 ${xs.length} 人` : "");
  const listNames = changes.map(c => ws.apps.find(a => a.id === c.app)?.name).filter((n): n is Bi => !!n);
  const title: Bi = added.length
    ? { en: `Added ${added.length} new ${added.length === 1 ? "person" : "people"} from ${from} to ${listNames.map(n => n.en).join(" and ")}`, zh: `已从 ${from} 将 ${added.length} 名新员工加入${listNames.map(n => n.zh).join("和")}` }
    : dated.length ? { en: `${dated.length} hire date${dated.length === 1 ? "" : "s"} from QuickBooks on ${listNames.map(n => n.en).join(" and ")}`, zh: `已从 QuickBooks 为${listNames.map(n => n.zh).join("和")}填入 ${dated.length} 个入职日期` }
    : { en: `Staff emails from ${from} on ${listNames.map(n => n.en).join(" and ")}`, zh: `已从 ${from} 为${listNames.map(n => n.zh).join("和")}填入员工邮箱` };
  // everyone the read dated, on a list or not (a cashier with no card to get is still a new hire to report)
  const reports = hireReportLine(hireReports(ws, people, today));
  const body: Bi = {
    en: [added.length ? `${names(added)}.` : "", "Odelia reminds each person before their card is due.", undated.length ? `Still needs a hire date: ${names(undated)}.` : "", reports?.en ?? ""].filter(Boolean).join(" "),
    zh: [added.length ? `${namesZh(added)}。` : "", "Odelia 会在每人的证书到期前提醒本人。", undated.length ? `仍需入职日期：${namesZh(undated)}。` : "", reports?.zh ?? ""].filter(Boolean).join(""),
  };
  return { ws, changes, update: { title, body } };
}
