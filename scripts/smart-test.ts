/* The checks that make an approval a decision (preflight), where each opening store's permits put its opening date
   (openingPath) and the next asks from the workspace (suggestions). Run: npm run test:smart */
import { normalizeState } from "../src/core";
import { FORMS } from "../src/forms/registry";
import { LINES } from "../src/forms/lines";
import { B, same, type Application, type Approval, type Store, type Workspace } from "../src/model";
import { previewPlan } from "../src/plan/preview";
import { attachFor, basisLine, cityOf, gist, openingLine, openingPath, parseDate, preflight, suggestions, why } from "../src/smart";

let fails = 0;
const ok = (cond: unknown, m: string, extra?: unknown) => { if (cond) console.log("ok  ", m); else { console.error("FAIL", m, extra ?? ""); fails++; } };
const TODAY = "2026-10-13";
const plus = (n: number) => { const d = new Date(TODAY + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const app = (id: string, o: Partial<Application> = {}): Application => ({
  id, name: same(id), agency: same("Agency"), level: "city", status: "needs", fees: [], est: same("about 2 weeks"), source: { label: "x", url: "https://x" },
  fields: [], checklist: [], ...o,
});
const store = (o: Partial<Store> = {}): Store => ({ id: "s1", name: same("Main St"), address: "39-01 Main St, Flushing, NY 11354", stage: "opening", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, ...o });
const ws = (o: Partial<Workspace> = {}): Workspace => ({
  ...normalizeState("Golden Ox", {}),
  facts: [{ id: "f-name", group: "business", label: B("Legal name", "法定名称"), value: same("Golden Ox Noodle LLC"), source: same("Articles") }],
  ...o,
});
const fileAp = (appId: string): Approval => ({ id: "ap-" + appId, kind: "file", app: appId, title: same("File"), does: [], action: same("Approve") });
const f = (label: string, value: string) => ({ id: label, label: same(label), value });

/* ---------------- preflight ---------------- */
{
  ok(parseDate("2026-11-02") === "2026-11-02" && parseDate("11/2/2026") === "2026-11-02" && parseDate("Nov 2, 2026") === "2026-11-02" && parseDate("2026年11月2日") === "2026-11-02", "dates: the usual ways of writing one");
  ok(parseDate("2026-02-30") === null && parseDate("13/1/2026") === null && parseDate("soon") === null, "dates: impossible ones aren't dates");
  ok(cityOf("39-01 Main St, Flushing, NY 11354") === "Flushing" && cityOf("500 Congress Ave, Austin, TX") === "Austin", "the city part of an address");

  const good = app("a1", { fields: [
    f("EIN", "12-3456789"), f("Business email", "mei@goldenox.com"), f("Phone", "(718) 555-0100"), f("ZIP code", "11354"), f("State", "NY"),
    f("Legal business name", "Golden Ox Noodle, L.L.C."), f("Premises address", "39-01 Main St, Flushing, NY 11354"), f("Planned opening date", plus(60)),
    f("Seating", "40"), f("Owner home address", "1 Elsewhere Rd, Bayside, NY"),
  ] });
  const w1 = ws({ apps: [good], stores: [store({ apps: ["a1"] })] });
  const p1 = preflight(w1, fileAp("a1"), TODAY);
  ok(p1.errors.length === 0 && p1.warnings.length === 0, "a clean filing passes every check", p1);
  ok(p1.checked === 12, "every line is counted, plus the fee and the twin check", p1.checked);

  const bad = app("a2", { fields: [
    f("EIN", "123456"), f("Contact email", "mei at goldenox"), f("Phone", "555-0100"), f("ZIP", "1135"), f("Food protection certificate expiration date", plus(-3)),
    f("Owner name", "Mei [last name]"),
  ] });
  const p2 = preflight(ws({ apps: [bad] }), fileAp("a2"), TODAY);
  const errs = p2.errors.map(e => e.label.en);
  ok(["EIN", "Contact email", "Phone", "ZIP", "Food protection certificate expiration date", "Owner name"].every(l => errs.includes(l)), "wrong EIN, email, phone, ZIP, an expired date and a placeholder are all errors", errs);

  // production probe, 2026-10-30: Florida DR-1's "Email Communication" section over a name and a phone line, and SS-4
  // line 18 answered "No", were refused as a bad email and a bad EIN, so the card never went up
  const dr1 = app("a9", { fields: [
    f("Email Communication: Person who can answer questions about this application", "Mei Chen"), f("Email Communication: That person's telephone", "(917) 555-0142"),
    f("Email Communication: That person's email address", "owner@example.com"),
    f("Line 18: Has the applicant entity shown on line 1 ever applied for and received an EIN", "No"),
  ] });
  const p9 = preflight(ws({ apps: [dr1] }), fileAp("a9"), TODAY);
  ok(p9.errors.length === 0, "a name or a phone under an Email section, and No to 'ever received an EIN', pass", p9.errors.map(e => `${e.label.en}: ${e.note.en}`));
  const p10 = preflight(ws({ apps: [app("a10", { fields: [f("Email Communication: That person's email address", "Mei Chen")] })] }), fileAp("a10"), TODAY);
  ok(p10.errors.length === 1, "a name on the email line itself is still an error", p10.errors.length);

  // production probe, 2026-10-30: lines that ask for several things. DTF-17 line K ("name, title, SSN or ITIN,
  // address") with the SSN "by hand", and Hawaii BB-1 owner and contact lines where an address or email adds digits
  const multi = app("a11", { fields: [
    f("Line K: Responsible persons (name, title, SSN or ITIN, address)", "Mei Chen, managing member, SSN by hand, 2150 Lemoine Ave, Fort Lee, NJ 07024"),
    f("Line 20: Owner name, title, phone and residential address", "Mei Chen, owner, (917) 555-0142, 2150 Lemoine Ave, Apt 4B, Fort Lee, NJ 07024"),
    f("Business phone and email", "(917) 555-0142, owner2@probe-test.example"),
    f("SSN, ITIN, or EIN of responsible party", "88-1234567"),
  ] });
  const p11 = preflight(ws({ apps: [multi] }), fileAp("a11"), TODAY);
  ok(p11.errors.length === 0, "an SSN by hand inside a longer line, and a phone among an address or an email, pass", p11.errors.map(e => `${e.label.en}: ${e.note.en}`));
  const p12 = preflight(ws({ apps: [app("a12", { fields: [f("Line K: Responsible persons (name, title, SSN or ITIN, address)", "Mei Chen, managing member, 2150 Lemoine Ave"), f("Business phone and email", "owner@probe-test.example")] })] }), fileAp("a12"), TODAY);
  ok(p12.errors.length === 2, "a longer line with no SSN by hand, and a phone line with no phone, are still errors", p12.errors.map(e => e.note.en));

  // Washington's certificate of formation: "attention; email; street, city, ST ZIP" was refused as not an email, and "Same"
  // on a line that offers it was warned about as an address with no ZIP (found 2026-12-25)
  const back = "Return address for the confirmation: 'attention; email; street, city, ST ZIP', or None", mail = "Agent's mailing address: 'Same', or 'street, city, WA ZIP', or None";
  const pw = preflight(ws({ apps: [app("aw", { fields: [f(back, "Mei Chen; mei@luckyleaf.example; 417 Juniper St, Seattle, WA 98104"), f(mail, "Same"), f("Applicant e-mail, license type and license number", "mei@luckyleaf.example, sign hanger 1234"), f("If opting out of email, where to send correspondence", "417 Juniper St, Seattle, WA 98104")] })] }), fileAp("aw"), TODAY);
  ok(!pw.errors.length && !pw.warnings.some(e => e.kind === "zip" || e.kind === "email"), "an email among other answers, and Same where the line takes it, pass", [...pw.errors, ...pw.warnings].map(e => `${e.label.en}: ${e.note.en}`));
  const pw2 = preflight(ws({ apps: [app("aw2", { fields: [f(back, "Mei Chen; mei at luckyleaf; 417 Juniper St, Seattle, WA 98104"), f("Applicant e-mail, license type and license number", "mei@luckyleaf, sign hanger 1234"), f("Email for official notices, or None (notices then go by mail)", "Mei Chen"), f("Mailing address and ZIP code", "Same")] })] }), fileAp("aw2"), TODAY);
  ok(pw2.warnings.some(e => e.kind === "email") && pw2.errors.filter(e => e.kind === "email").length === 2 && pw2.warnings.some(e => e.kind === "zip"), "one without an email is asked about, a broken one is an error, and so is a name where only an email goes", [...pw2.errors, ...pw2.warnings].map(e => `${e.kind} ${e.level} ${e.label.en}: ${e.note.en}`));
  // a mobile vendor and a mobile food unit aren't phones, an opening time isn't a date, and a date can stand among other answers
  const pm = preflight(ws({ apps: [app("am", { fields: [f('Mobile vendor? "Yes, license plate" or "No"', "No"), f("Jobsite address including suite (or the licensed kitchen address for a mobile food unit)", "39-01 Bell Blvd, Bayside, NY 11361"), f("Opening time", "10:00 AM"), f("Fiscal year ending date (MM/DD, usually 12/31)", "12/31"), f('Date and state of incorporation: "date, state"', "11/02/2026, Delaware")] })] }), fileAp("am"), TODAY);
  ok(!pm.errors.length && !pm.warnings.some(e => e.kind === "phone" || e.kind === "date"), "a mobile vendor, an opening time, MM/DD and a date with its state are read as what they are", [...pm.errors, ...pm.warnings].map(e => `${e.kind} ${e.label.en}: ${e.note.en}`));
  const pm2 = preflight(ws({ apps: [app("am2", { fields: [f("Owner mobile", "555-0100"), f("Cell number", "No"), f("Mobile number", "12345"), f("Opening date", "Febuary 31, 2027"), f("Fiscal year ending date (MM/DD, usually 12/31)", "13/45")] })] }), fileAp("am2"), TODAY);
  ok(pm2.errors.filter(e => e.kind === "phone").length === 3 && pm2.warnings.filter(e => e.kind === "date").length === 2, "and a phone line still takes a phone, a date line a date", [...pm2.errors, ...pm2.warnings].map(e => `${e.kind} ${e.label.en}: ${e.note.en}`));
  // Florida's DR-1 "secure email: Yes/No" takes Yes or No, not an address
  const p13 = preflight(ws({ apps: [app("a13", { fields: [f("Secure email: Yes/No", "Yes"), f("Receive notices by email", "No"), f("Business email", "Yes")] })] }), fileAp("a13"), TODAY);
  ok(p13.errors.length === 1 && p13.errors[0].label.en === "Business email", "a yes/no question about email takes Yes or No; an email line still needs an address", p13.errors.map(e => e.label.en));

  // New York's DTF-17-ATT is for more than one store: a one-store business isn't asked for it
  {
    const att = [B("Schedule of locations (DTF-17-ATT) for more than one store", "多家门店需附门店清单（DTF-17-ATT）"), B("Copy of the lease", "租约副本")];
    ok(attachFor(att, { stores: [store({})], locations: [] }).length === 1 && attachFor(att, { stores: [store({}), store({ id: "s2" })], locations: [] }).length === 2,
      "a multi-store attachment only for a business with more than one store");
  }

  const soft = app("a3", { fields: [
    f("EIN", "Applied for"), f("Legal business name", "Golden Ox Restaurant Inc"), f("Premises address", "12 Other Ave, Queens, NY 11101"), f("Start date", plus(-10)), f("State", "Nwe York"),
  ] });
  const p3 = preflight(ws({ apps: [soft], stores: [store({ apps: ["a3"] })] }), fileAp("a3"), TODAY);
  const warns = p3.warnings.map(e => e.label.en);
  ok(p3.errors.length === 0 && ["EIN", "Legal business name", "Premises address", "Start date", "State"].every(l => warns.includes(l)), "EIN pending, another legal name, another address, a past start date and a misspelled state are warnings", { errs: p3.errors, warns });

  // lines that take more than one thing: SSN or EIN, and city, state and ZIP together
  const combo = app("a6", { fields: [f("SSN, ITIN, or EIN of responsible party", "12-3456789"), f("City, state, and ZIP code", "Flushing, NY 11354"), f("City, state, and ZIP code (if foreign, see instructions)", "Shenzhen, Guangdong, China")] });
  const p7 = preflight(ws({ apps: [combo] }), fileAp("a6"), TODAY);
  ok(!p7.errors.length && !p7.warnings.length, "an EIN in an SSN-or-EIN line, a full city line, a foreign address", p7);
  const combo2 = app("a7", { fields: [f("City, state, and ZIP code", "Flushing, NY")] });
  ok(preflight(ws({ apps: [combo2] }), fileAp("a7"), TODAY).warnings.length === 1, "a US city line with no ZIP is worth a look");
  // Dec 3: "Project address (San Jose, CA) and ZIP code", prefilled with the whole address, was refused as not 5 digits
  const addr = app("a8", { fields: [f("Project Identification: Project address (San Jose, CA) and ZIP code", "1 Main St, San Jose, CA 95112")] });
  const p8 = preflight(ws({ apps: [addr] }), fileAp("a8"), TODAY);
  ok(!p8.errors.length && !p8.warnings.length, "an address-and-ZIP line holds the whole address", p8);
  ok(preflight(ws({ apps: [app("a9", { fields: [f("Project address and ZIP code", "1 Main St, San Jose, CA")] })] }), fileAp("a9"), TODAY).warnings.length === 1, "an address-and-ZIP line with no ZIP is worth a look");
  ok(preflight(ws({ apps: [app("a10", { fields: [f("ZIP code", "1 Main St 95112")] })] }), fileAp("a10"), TODAY).errors.length === 1, "a ZIP-only line still takes only a ZIP");

  // the fee against the agency's published one, and the same form already filed for the same store
  const nycFse = app("a4", { official: "nyc-dohmh-fse", fees: [{ label: same("Fee"), amount: 1 }], fields: [f("Seating", "40")] });
  const twin = app("a5", { official: "nyc-dohmh-fse", status: "review" });
  const p4 = preflight(ws({ apps: [nycFse, twin], stores: [store({ apps: ["a4", "a5"] })] }), fileAp("a4"), TODAY);
  ok(p4.warnings.some(w => w.label.en === "Already filed"), "the same form already filed for this store is flagged", p4.warnings);

  // a message: no recipient, and a promise only an agency can make
  const msg: Approval = { id: "m", kind: "send", title: same("Msg"), does: [], action: same("Send"), data: [f("To", "the landlord"), f("Message", "We guarantee the permit will be approved by Friday.")] };
  const p5 = preflight(ws(), msg, TODAY);
  ok(p5.errors.some(e => e.label.en === "To") && p5.warnings.some(w => w.label.en === "Message"), "a message with no address and a promised approval", p5);
  const p6 = preflight(ws(), { ...msg, data: [f("To", "mei@goldenox.com"), f("Message", "We expect the permit in about two weeks.")] }, TODAY);
  ok(!p6.errors.length && !p6.warnings.length, "a plain message passes", p6);
}

/* ---------------- what a license needs, said in a line ---------------- */
{
  const g = (en: string, zh = en) => { const x = gist(B(en, zh)); return `${x.en}|${x.zh}`; };
  const said: [string, string, string][] = [
    ["CONTACT PERSON: Name, Contact Phone Number, E-mail Address, Relation, Address", "联系人：姓名、电话、邮箱、关系、地址", "Contact person|联系人"],
    ["Line 2a: Mailing address (street, city, ST ZIP)", "第 2a 行：邮寄地址（街道、城市、州、邮编）", "Mailing address|邮寄地址"],
    ["Scope of Work: Square footage", "Scope of Work：面积（平方英尺）", "Scope of Work|面积"],
    ["Floor plan, to scale", "平面图，按比例", "Floor plan|平面图"], ["C. Ortiz", "C. Ortiz", "C. Ortiz|C. Ortiz"], ["EIN", "EIN", "EIN|EIN"],
  ];
  for (const [en, zh, want] of said) ok(g(en, zh) === want, `"${en.slice(0, 34)}" is said as ${want}`, g(en, zh));
  // over real plans: a line fits beside a button, names nothing by its number on the form, and shouts at nobody
  const odd = new Set<string>(); let n = 0, wide = 0;
  for (const kind of ["Milk tea shop", "Restaurant with a bar", "Nail salon", "Gym"]) for (const place of ["San Jose, CA", "New York, NY", "Austin, TX", "Miami, FL", "Chicago, IL", "Paris, France", "Tokyo, Japan", "Hong Kong"]) for (const a of previewPlan(kind, place, "2027-06-01", { today: TODAY }).apps) {
    const x = why(a, ws({ apps: [a] })); n++; wide = Math.max(wide, x.en.length);
    if (/^Needs from you/.test(x.en) && (x.en.length > 100 || x.zh.length > 48 || /\b(?:Line|Box|Item|Page|Article) \d|第 ?\d+[a-z]? ?行|[A-Z]{5,} [A-Z]{4,}|[:：].*[:：]|…/.test(`${x.en} ${x.zh.replace("需要您提供：", "")}`))) odd.add(`${x.en} | ${x.zh}`);
  }
  ok(n > 200 && !odd.size, `${n} real licenses say what they need in one plain line (the longest, ${wide} characters)`, [...odd].slice(0, 6));
}

/* ---------------- opening path ---------------- */
{
  // two weeks of agency time from "needs": 14 + 7 days; a chain through a dependency adds up
  const lease = app("lease", { status: "approved" });
  const plan = app("plan", { status: "needs", est: same("about 3 weeks"), checklist: [{ id: "c1", label: same("Signed lease"), state: "missing" }] });
  const permit = app("permit", { status: "waiting", est: same("2 weeks"), checklist: [{ id: "c2", label: same("Approved plans"), state: "missing", dep: "plan" }] });
  const sign = app("sign", { status: "review", est: same("10 business days") });
  const s = store({ apps: ["lease", "plan", "permit", "sign"], plannedOpen: plus(90) });
  const w = ws({ apps: [lease, plan, permit, sign], stores: [s] });
  const p = openingPath(s, w, TODAY);
  // plan: 21 + 7 = 28; permit after it: 28 + 14 + 7 = 49
  ok(p.landing === plus(49) && p.slack === 41 && p.verdict === "on_track", "on track: the longest chain sets the date", p);
  ok(p.blocker?.app === "plan" && p.blocker.on === "you" && /Signed lease/.test(p.blocker.why.en), "the blocker is where the chain starts, with what it needs", p.blocker);

  const late = openingPath({ ...s, plannedOpen: plus(40) }, w, TODAY);
  ok(late.verdict === "late" && late.slack === -9 && /9 days behind/.test(openingLine(late)!.en) && /plan: needs from you/.test(openingLine(late)!.en), "late: by how much and why", openingLine(late));
  const tight = openingPath({ ...s, plannedOpen: plus(52) }, w, TODAY);
  ok(tight.verdict === "tight" && tight.slack === 3, "tight under a week", tight);

  ok(openingPath(store({ apps: [] }), w, TODAY).verdict === "not_mapped", "a store with nothing mapped says so");
  ok(openingPath(store({ stage: "open", opened: "2026-01-01" }), w, TODAY).verdict === "open", "an open store has no path");
  const nodate = openingPath({ ...s, plannedOpen: undefined }, w, TODAY);
  ok(nodate.verdict === "no_date" && nodate.landing === plus(49), "no opening date: still says when the permits land");

  // unknown agency time is counted at 30 days and reported; a loop in the data doesn't hang
  const a = app("x", { status: "todo", est: same("No standard time"), checklist: [{ id: "c", label: same("y"), state: "missing", dep: "y" }] });
  const b = app("y", { status: "todo", est: same("1 week"), checklist: [{ id: "c", label: same("x"), state: "missing", dep: "x" }] });
  const loop = openingPath(store({ apps: ["x", "y"], plannedOpen: plus(200) }), ws({ apps: [a, b] }), TODAY);
  ok(loop.guessed === 1 && loop.landing !== null, "unknown agency time is guessed and counted; a loop ends", loop);

  // everything approved: lands today
  const done = openingPath(store({ apps: ["lease"], plannedOpen: plus(5) }), ws({ apps: [lease] }), TODAY);
  ok(done.landing === TODAY && done.verdict === "tight" && done.slack === 5 && !done.blocker, "all approved: permits in hand now, nothing holding it up", done);
}

/* ---------------- substance, not just format ---------------- */
{
  // an NYC food permit on an Austin store goes to the wrong agency; a Flushing store is right
  const fse = app("f1", { official: "nyc-fse", fields: [f("Seating", "40")] });
  const austin = store({ id: "sa", address: "500 Congress Ave, Austin, TX 78701", apps: ["f1"] });
  const wrong = preflight(ws({ business: same("Golden Ox Noodle"), apps: [fse], stores: [austin] }), fileAp("f1"), TODAY);
  ok(wrong.errors.some(e => e.label.en === "Agency" && /wrong agency/.test(e.note.en)), "a New York City form on an Austin store is stopped", wrong.errors);
  const right = preflight(ws({ business: same("Golden Ox Noodle"), apps: [fse], stores: [store({ apps: ["f1"] })] }), fileAp("f1"), TODAY);
  ok(!right.errors.some(e => e.label.en === "Agency"), "the same form on a Flushing store goes through");
  ok(right.warnings.some(w => w.label.en === "Form lines"), "lines the agency's own form asks that the application lacks are named", right.warnings);
  // a food permit for a clothing store
  const clothes = preflight(ws({ business: same("Northwind Apparel clothing boutique"), apps: [fse], stores: [store({ apps: ["f1"] })] }), fileAp("f1"), TODAY);
  ok(clothes.warnings.some(w => w.label.en === "Business type"), "a food permit for a clothing store is questioned", clothes.warnings);
  // "Line 9b: Phone" is checked as a phone line
  const lined = app("l1", { fields: [f("Line 9b: Applicant's telephone number", "call me")] });
  ok(preflight(ws({ apps: [lined] }), fileAp("l1"), TODAY).errors.length === 1, "a numbered line is checked on what it asks");
}

/* ---------------- the estimate stands on evidence ---------------- */
{
  const inReview = app("r", { status: "review", est: same("about 4 weeks") });
  const s = store({ apps: ["r"], plannedOpen: plus(30) });
  const w = ws({ apps: [inReview] });
  // no submission date: half the agency time
  ok(openingPath(s, w, TODAY).landing === plus(14), "with the agency, no date known: half its time", openingPath(s, w, TODAY));
  // submitted 25 days ago of 28: 3 days left
  const sent = openingPath(s, w, TODAY, { submitted: { r: plus(-25) + "T10:00:00Z" } });
  ok(sent.landing === plus(3), "submitted 25 days ago: counted from that day", sent);
  // overdue at the agency still leaves a couple of days, never a date in the past
  ok(openingPath(s, w, TODAY, { submitted: { r: plus(-60) } }).landing === plus(2), "past the agency's time: 2 days, not the past");
  // Placetta's own filings of that form win over the published time, and the line stops saying "about"
  const official = app("o", { status: "needs", est: same("about 2 weeks"), official: "nyc-fse" });
  const so = store({ apps: ["o"], plannedOpen: plus(60) });
  const measured = openingPath(so, ws({ apps: [official] }), TODAY, { stats: [{ form: "nyc-fse", n: 12, median_days: 20, p90_days: 31, rejected_pct: 8 }] });
  // the date is the usual time (median 20 days), and the slow end (p90 31 days) is the range's far side
  ok(measured.landing === plus(27) && measured.range?.slow === plus(38) && measured.basis.measured === 1 && !/about/.test(openingLine(measured)!.en), "measured times: precise, no 'about'", { measured, line: openingLine(measured) });
  const published = openingPath(so, ws({ apps: [official] }), TODAY);
  ok(/about/.test(openingLine(published)!.en) && /agency's published time for 1/.test(basisLine(published)!.en), "published times: said as an estimate, and why", basisLine(published));
  ok(openingPath(so, ws({ apps: [official] }), TODAY, { stats: [{ form: "nyc-fse", n: 2, median_days: 5, p90_days: 6, rejected_pct: 0 }] }).basis.measured === 0, "two filings aren't enough to measure");
}

/* ---------------- the forms library, line by line ---------------- */
{
  const OFFICIAL = /\.gov$|\.gov\.|nyc\.gov|lacity\.gov|lacity\.org|lacounty\.gov|sfgov\.org|sf\.gov|sftreasurer\.org|sanjoseca\.gov|santaclaracounty\.gov|austintexas\.gov|dallascityhall\.com|dallas\.gov|houstontx\.gov|houstonpermittingcenter\.org|houstonhealth\.org|state\.tx\.us|texas\.gov|ny\.gov|ca\.gov|irs\.gov|fincen\.gov|lafd\.org|sfplanning\.org|sfdph\.org|acgov\.org|smchealth\.org|cupertino\.org|dalycity\.org|sangabrielcity\.com|arcadia\.hdlgov\.com|ccc\.edu|diningoutnyc\.info|\.govaccess\.org/;
  // the last eight, added with batches b10 to b13 (2026-10-31): Alameda County, San Mateo County Health, Cupertino, Daly City,
  // San Gabriel, Arcadia's own licensing portal, City Colleges of Chicago (issues Chicago's sanitation certificate), NYC DOT's
  // Dining Out NYC program; govaccess.org is the city-site host Cupertino's pages are served from
  const entries = Object.entries(LINES);
  ok(entries.length >= 45, "45+ core forms researched line by line from the agencies", entries.length);
  const bad = entries.filter(([, l]) => !l.sources.length || l.sources.some(u => !OFFICIAL.test(new URL(u).hostname)));
  ok(!bad.length, "every source is the agency's own site", bad.map(([id, l]) => [id, l.sources]));
  const sfSign = FORMS.find(f => f.id === "sf-sign")!, houCo = FORMS.find(f => f.id === "hou-co")!;
  ok(/PermitSF/.test(sfSign.form) && houCo.method === "pdf_mail" && /Occupancy\.Inspections@houstontx\.gov/.test(houCo.how.en), "the outdated entries the research found are fixed");
  const mapped = FORMS.filter(f => f.lines?.status === "mapped");
  ok(mapped.length >= 20 && mapped.every(f => f.checked === "form" && f.fields.length >= 5), "mapped forms carry their lines and count as read from the form", mapped.length);
}

/* ---------------- suggestions ---------------- */
{
  const FALL = [B("Where does everything stand?", "进展如何？")];
  const plan = app("plan", { status: "needs", est: same("about 3 weeks"), checklist: [{ id: "c1", label: same("Signed lease"), state: "missing" }] });
  const late = store({ id: "s1", name: same("Main St"), apps: ["plan"], plannedOpen: plus(10) });
  const open = store({ id: "s2", name: same("Bell Blvd"), stage: "open", permits: [{ name: same("Food service permit"), expires: plus(20) }] });
  const w = ws({ apps: [plan], stores: [late, open], approvals: [fileAp("a"), fileAp("b")] });
  const s = suggestions(w, TODAY, FALL).map(x => x.en);
  ok(s[0] === "Walk me through the 2 filings waiting for my approval", "filings waiting come first", s);
  ok(s.includes("How do we get Main St back on schedule?") && s.includes("Renew Food service permit for Bell Blvd") && s.includes("What do you still need from me for plan?"), "a slipping store, a renewal and what's missing", s);
  ok(s[s.length - 1] === FALL[0].en, "the fixed list fills in after", s);
  const empty = suggestions(ws(), TODAY, FALL).map(x => x.en);
  ok(empty[0] === "Map every license my first store needs", "a new workspace starts with mapping", empty);
}

if (fails) { console.error(`\n${fails} failed`); process.exit(1); } else console.log("\nall passed");
