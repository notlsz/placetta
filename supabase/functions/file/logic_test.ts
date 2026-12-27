// deno test supabase/functions/file/logic_test.ts
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import ROUTES from "../../../src/forms/filingRoutes.json" with { type: "json" };
import { DEST, destFor, destinationProblems, staleDestinations, TO_VERIFY, type Dest } from "./destinations.ts";
import { accountOf } from "./accounts.ts";
import { MINE, mineNow, reviewDue, TWO_KEY_CLEAN, GLOVE_FOR_HER, GLOVE_LATE, gloveLate, weSaidWeFile, wetPath,
  afterHold, asAgent, entityName, nameOnPaper, whiteGlove, WHITE_GLOVE, whiteGloveDue, whiteGloveLine, askedToResubmit, canFaxSigned, canFaxSignedFor, check, emailFor, envFrom, faxFailures, faxFile, faxTo, feeBlocks, type Filing, hasLoginFor, holdMinutes,
  fallback, handBackDue, handoffPacket, holds, isForeign, killSwitchOn, selfFileScope, workerOn, workerState, mailOutcome, mailTo, OWNER_REF, ownerPacket, pick, PORTAL_FAILED, refusalOf, REVIEW_HOURS, rerouteDue,
  sentByYou, signedCopy, teachRefusal, teamApproved, waysToSend, whyYours, YOURS_REF, checkCents, checkPayee, lobCheckBody, captchaPlan, pastRejectionProblems, riskRows, secretOn,
} from "./logic.ts";

const WS = "11111111-1111-1111-1111-111111111111";
const b = (s: string) => ({ en: s, zh: s });
const filing = (over: Partial<Filing["payload"]> = {}, f: Partial<Filing> = {}): Filing => ({
  id: "f1", workspace_id: WS, app_id: "ein", title: b("EIN"), status: "requested", channel: null, agent_state: null, agent_log: [],
  handoff_url: null, provider_ref: null, submit_clicked_at: null, attempts: 0, requirements_checked: false, confirmation_number: null, portal_url: null,
  payload: { official: "test-form", fields: [{ id: "l1", label: b("Legal name"), value: "Acme LLC" }, { id: "l7b", label: b("SSN, ITIN, or EIN of responsible party"), value: "Foreign" }],
    checklist: [{ label: b("Articles"), state: "done" }], attachments: [], pdf_path: `${WS}/filings/f1.pdf`, ...over }, ...f,
});
const dest = (d: Partial<Dest> = {}): Dest => ({
  fax: { us: "+18005550100", foreign: "+13045550100" },
  mail: { name: "Agency", line1: "1 Main St", city: "Town", state: "OH", zip: "45999", foreign: { name: "Agency Intl", line1: "2 Main St", city: "Town", state: "OH", zip: "45999" } },
  signature: "drawn", checked: "2026-10-01", source: "https://agency.gov/where", ...d,
});
const ENV = envFrom((k) => ({ FILER_AGENCIES: "test-form", FILER_CHANNELS: "email,fax,mail,portal", FILER_ENABLED: "1", TELNYX_API_KEY: "k", TELNYX_FAX_CONNECTION_ID: "c", TELNYX_FAX_FROM: "+1", LOB_API_KEY: "test_x", LOB_FROM: "{}" } as Record<string, string>)[k]);
const docs = new Set([`${WS}/filings/f1.pdf`]);

Deno.test("the UK food business registration goes to the Food Standards Agency's own site, and only when switched on", () => {
  const d = DEST["gb-food"];
  assert(!!d, "gb-food has a destination");
  // the agency's own host, started from its own page, with no saved login (the service makes the registration itself)
  assertEquals(d.portal, "register.food.gov.uk");
  assertEquals(new URL(d.portalUrl!).hostname, "register.food.gov.uk");
  assertEquals(d.noLogin, true);
  // no channel that would send Placetta's own copy: the portal is the only way it goes
  assert(!d.email && !d.fax && !d.mail && !d.owner, "portal only");
  assertEquals(destinationProblems({ "gb-food": d }), []);
  const f = filing({ official: "gb-food" });
  // the worker on and the portal channel on: the agency's site, with no saved login needed
  assertEquals(pick(f, d, ENV, { hasLogin: false, mailConnected: true }), "portal");
  // the portal channel off, or the worker off: nothing Placetta sends on, so the business sends it
  assertEquals(pick(f, d, { ...ENV, channels: ["email", "fax", "mail"] }, { hasLogin: false, mailConnected: true }), "team");
  assertEquals(pick(f, d, { ...ENV, portalWorker: false }, { hasLogin: true, mailConnected: true }), "team");
  // the kill switch: nothing is sent for gb-food until it is listed in FILER_AGENCIES
  assertEquals(killSwitchOn(f, ENV), false);
  const on = envFrom((k) => ({ FILER_AGENCIES: "gb-food", FILER_CHANNELS: "portal", FILER_ENABLED: "1" } as Record<string, string>)[k]);
  assertEquals(killSwitchOn(f, on), true);
  assertEquals(pick(f, d, on, { hasLogin: false, mailConnected: false }), "portal");
});

Deno.test("M5: the three GOV.UK services are routed to their own HMRC paths, marked not ready, and send nothing until switched on", () => {
  const ids = ["gb-incorporate", "gb-vat", "gb-paye"] as const;
  const paths = { "gb-incorporate": "/register-your-company", "gb-vat": "/register-for-vat", "gb-paye": "/register-for-paye" };
  for (const id of ids) {
    const d = DEST[id];
    assert(!!d && d.portal === "www.tax.service.gov.uk", `${id}: on HMRC's service host`);
    assertEquals(d.tenant, paths[id], `${id}: its own path on the shared host`);
    assert(new URL(d.portalUrl!).pathname.startsWith(paths[id]), `${id}: starts on that path`);
    assert(!d.noLogin, `${id}: needs the business's own sign-in`);
    assert(!!d.notReady && d.notReady.length > 10, `${id}: says why it isn't ready`);
    assert(!d.email && !d.fax && !d.mail && !d.owner, `${id}: no channel but the site`);
    assertEquals(destinationProblems({ [id]: d }), []);
    const f = filing({ official: id });
    // off by default: the kill switch refuses it, whatever the worker settings
    assertEquals(killSwitchOn(f, ENV), false, `${id}: off by default`);
    // with no saved login it never goes to the site
    assertEquals(pick(f, d, ENV, { hasLogin: false, mailConnected: true }), "team", `${id}: no login, no site`);
  }
  // a saved login for one HMRC service never opens another on the same host
  assert(hasLoginFor(["https://www.tax.service.gov.uk/register-for-vat"], DEST["gb-vat"]));
  assert(!hasLoginFor(["https://www.tax.service.gov.uk/register-for-vat"], DEST["gb-paye"]));
  assert(!hasLoginFor(["https://www.tax.service.gov.uk/register-for-vat"], DEST["gb-incorporate"]));
  // the £100 fee is paid on the site (the person's), and nothing else claims a fee
  assertEquals(DEST["gb-incorporate"].payment, "portal");
  assertEquals(DEST["gb-vat"].payment, undefined);
  assertEquals(DEST["gb-paye"].payment, undefined);
});

Deno.test("Show Odelia how: only for a form filed on an agency site, with the worker on, before it's sent or while it's free", () => {
  const site = dest({ portal: "tax.county.example" });
  assertEquals(teachRefusal(filing({}, { agent_state: "handoff", channel: "team" }), site, ENV), null);
  assertEquals(teachRefusal(filing({}, { agent_state: "needs_you" }), site, ENV), null);
  assertEquals(teachRefusal(filing(), dest(), ENV), "no_portal");
  assertEquals(teachRefusal(filing(), undefined, ENV), "no_portal");
  assertEquals(teachRefusal(filing(), site, envFrom((k) => (k === "FILER_ENABLED" ? "0" : undefined))), "worker_off");
  assertEquals(teachRefusal(filing({}, { submit_clicked_at: "2026-10-30T00:00:00Z" }), site, ENV), "finished");
  assertEquals(teachRefusal(filing({}, { status: "submitted" }), site, ENV), "finished");
  for (const s of ["queued", "running", "held"]) assertEquals(teachRefusal(filing({}, { agent_state: s }), site, ENV), "busy");
});
Deno.test("every shipped destination has its checked date and source", () => {
  assertEquals(destinationProblems(), []);
});
Deno.test("an entry without checked or source fails", () => {
  const bad = destinationProblems({ x: { ...dest(), checked: "", source: "" } });
  assert(bad.some((p) => p.includes("checked")) && bad.some((p) => p.includes("source")));
  assert(destinationProblems({ y: dest({ fax: { us: "<from the IRS page>" } }) }).some((p) => p.includes("E.164")));
});
Deno.test("unverified destinations are never used", () => {
  for (const id of Object.keys(TO_VERIFY)) assertEquals(DEST[id], undefined);
});
Deno.test("stale entries after 90 days", () => {
  assertEquals(staleDestinations("2027-01-15", 90, { a: dest({ checked: "2026-10-01" }) }).length, 1);
  assertEquals(staleDestinations("2026-11-01", 90, { a: dest({ checked: "2026-10-01" }) }).length, 0);
});
Deno.test("kill switch is off by default", () => {
  assert(!killSwitchOn(filing(), envFrom(() => undefined)));
  assert(killSwitchOn(filing(), ENV));
  assertEquals(envFrom(() => undefined).channels, []);
});
Deno.test("check: complete filing passes", () => {
  assertEquals(check(filing({ signature: { name: "A", signed_at: "now", kind: "drawn" } }), dest(), { docPaths: docs }), []);
});
Deno.test("check: SSN, empty line, missing signature, missing file", () => {
  const p = check(filing({ fields: [{ id: "l1", label: b("Legal name"), value: "" }, { id: "x", label: b("Owner number"), value: "123-45-6789" }], pdf_path: `${WS}/nope.pdf` }), dest(), { docPaths: docs });
  const kinds = new Set(p.map((x) => x.kind));
  assert(kinds.has("secret") && kinds.has("missing") && kinds.has("signature") && kinds.has("file"));
});
Deno.test("check: a file outside the workspace is refused", () => {
  const p = check(filing({ attachments: [{ name: "x", path: "other/x.pdf" }], signature: { name: "A", signed_at: "n", kind: "drawn" } }), dest(), { docPaths: new Set([...docs, "other/x.pdf"]) });
  assert(p.some((x) => x.kind === "file"));
});
Deno.test("pick: portal, email, fax, mail, team in order", () => {
  const f = filing();
  assertEquals(pick(f, dest({ portal: "x.gov", email: "a@x.gov" }), ENV, { hasLogin: true, mailConnected: true }), "portal");
  assertEquals(pick(f, dest({ portal: "x.gov", email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: true }), "email");
  assertEquals(pick(f, dest({ email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: false }), "fax");
  assertEquals(pick(f, dest({ fax: undefined }), ENV, { hasLogin: false, mailConnected: false }), "mail");
  assertEquals(pick(f, undefined, ENV, { hasLogin: true, mailConnected: true }), "team");
  const noFax = envFrom((k) => (k === "FILER_CHANNELS" ? "fax" : undefined));
  assertEquals(pick(f, dest(), noFax, { hasLogin: false, mailConnected: false }), "team");
});
Deno.test("pick: a portal that keeps showing CAPTCHAs gives way to a way without one, unless that is days slower", () => {
  const f = filing();
  const seen = { hasLogin: true, mailConnected: true, captchaHost: true };
  // email and fax arrive within a day: preferred to the CAPTCHA
  assertEquals(pick(f, dest({ portal: "x.gov", email: "a@x.gov" }), ENV, seen), "email");
  assertEquals(pick(f, dest({ portal: "x.gov" }), ENV, { ...seen, mailConnected: false }), "fax");
  // only a letter (about five days): the portal stays, and its CAPTCHA still goes to the team, then the owner
  assertEquals(pick(f, dest({ portal: "x.gov", fax: undefined }), ENV, { ...seen, mailConnected: false }), "portal");
  // nothing else the agency accepts: the portal
  assertEquals(pick(f, { signature: "drawn", checked: "2026-10-01", source: "https://x.gov", portal: "x.gov" }, ENV, seen), "portal");
  // no CAPTCHA seen there: the portal, as before
  assertEquals(pick(f, dest({ portal: "x.gov", email: "a@x.gov" }), ENV, { ...seen, captchaHost: false }), "portal");
});
Deno.test("before it starts: a CAPTCHA portal with a slower way without one asks the owner, once; a saved answer decides", () => {
  const f = filing();
  const d = dest({ portal: "x.gov", fax: undefined });   // mail only, about 5 days slower
  const facts = { hasLogin: true, mailConnected: false, captchaHost: true };
  const asked = captchaPlan(f, d, ENV, facts, pick(f, d, ENV, facts));
  assert("ask" in asked);
  if ("ask" in asked) {
    assertEquals(asked.alt, "mail"); assertEquals(asked.days, 5);
    assert(/\(a\) I'll do it when it comes up, one tap on my phone\. \(b\) Placetta's team does it\. \(c\) Send it another way: by mail, usually about 5 days slower\./.test(asked.ask.en));
    assert(/通过邮寄，通常约慢 5 天/.test(asked.ask.zh));
  }
  // the saved default: "me" and "team" keep the portal without asking (and pick() keeps it even when email is faster),
  // "route" sends it the other way
  for (const c of ["me", "team"] as const) {
    assertEquals(captchaPlan(f, d, ENV, { ...facts, captchaChoice: c }, "portal"), { channel: "portal" });
    assertEquals(pick(f, dest({ portal: "x.gov", email: "a@x.gov" }), ENV, { ...facts, mailConnected: true, captchaChoice: c }), "portal");
  }
  assertEquals(captchaPlan(f, d, ENV, { ...facts, captchaChoice: "route" }, "portal"), { channel: "mail" });
  // "always ask" asks again
  assert("ask" in captchaPlan(f, d, ENV, { ...facts, captchaChoice: "ask" }, "portal"));
  // no CAPTCHA seen, or no way without one: the portal, never a question
  assertEquals(captchaPlan(f, d, ENV, { ...facts, captchaHost: false }, "portal"), { channel: "portal" });
  assertEquals(captchaPlan(f, { signature: "drawn", checked: "2026-10-01", source: "https://x.gov", portal: "x.gov" }, ENV, facts, "portal"), { channel: "portal" });
});
Deno.test("pick: a site with a CAPTCHA in the way loses to a way that needs nobody; the site still files when it's the only way", () => {
  const f = filing();
  const both = dest({ portal: "x.gov", email: "a@x.gov", captcha: true });
  assertEquals(pick(f, both, ENV, { hasLogin: true, mailConnected: true }), "email", "the agency's inbox takes it: nobody solves a CAPTCHA");
  assertEquals(pick(f, both, ENV, { hasLogin: true, mailConnected: false }), "fax", "or its fax");
  const only = dest({ portal: "x.gov", email: undefined, fax: undefined, mail: undefined, captcha: true });
  assertEquals(pick(f, only, ENV, { hasLogin: true, mailConnected: true }), "portal", "the site is the only way: Odelia files and hands the CAPTCHA to a person");
  assertEquals(pick(f, dest({ portal: "x.gov", email: "a@x.gov" }), ENV, { hasLogin: true, mailConnected: true }), "portal", "no CAPTCHA: the site first, as before");
});
Deno.test("pick: a wet signature never goes by email, fax or mail", () => {
  assertEquals(pick(filing(), dest({ signature: "wet", email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: true }), "team");
});
Deno.test("wet signature: a hand-signed copy goes by fax, never by email or mail", () => {
  const signedLog = [{ en: "", zh: "", kind: "signed_copy", ref: `${WS}/receipts/signed.pdf` }];
  const f = filing({}, { agent_log: signedLog });
  assertEquals(signedCopy(f), `${WS}/receipts/signed.pdf`);
  assertEquals(faxFile(f), `${WS}/receipts/signed.pdf`);
  assertEquals(faxFile(filing()), `${WS}/filings/f1.pdf`);
  assertEquals(pick(f, dest({ signature: "wet", email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: true }), "fax");
  assertEquals(pick(f, dest({ signature: "wet", fax: undefined }), ENV, { hasLogin: false, mailConnected: true }), "team");
  const faxOff = envFrom((k) => (k === "FILER_CHANNELS" ? "email,mail" : k.startsWith("TELNYX") ? "x" : undefined));
  assert(!canFaxSigned(dest({ signature: "wet" }), faxOff));
  assertEquals(pick(f, dest({ signature: "wet" }), faxOff, { hasLogin: false, mailConnected: true }), "team");
});
Deno.test("check: the signed copy must be in this workspace's Documents", () => {
  const f = (ref: string) => filing({}, { agent_log: [{ en: "", zh: "", kind: "signed_copy", ref }] });
  assertEquals(check(f(`${WS}/receipts/s.pdf`), dest({ signature: "wet" }), { docPaths: new Set([...docs, `${WS}/receipts/s.pdf`]) }), []);
  assert(check(f(`${WS}/receipts/missing.pdf`), dest({ signature: "wet" }), { docPaths: docs }).some((x) => x.kind === "file"));
  assert(check(f("other/s.pdf"), dest({ signature: "wet" }), { docPaths: new Set([...docs, "other/s.pdf"]) }).some((x) => x.kind === "file"));
});
Deno.test("foreign owners get the foreign fax and address", () => {
  const f = filing();
  assert(isForeign(f.payload));
  assertEquals(faxTo(dest(), f.payload), "+13045550100");
  assertEquals(mailTo(dest(), f.payload)?.name, "Agency Intl");
  const us = filing({ fields: [{ id: "l7b", label: b("EIN"), value: "12-3456789" }] });
  assertEquals(faxTo(dest(), us.payload), "+18005550100");
  assert(isForeign(filing({ us_address: false, fields: [] }).payload));
});
Deno.test("two-key approval is read from the log", () => {
  assert(!teamApproved(filing()));
  assert(teamApproved(filing({}, { agent_log: [{ en: "", zh: "", kind: "two_key_ok" }] })));
});
Deno.test("the agency email names the form and the business", () => {
  const e = emailFor(filing({ form: b("Form SS-4") }));
  assertEquals(e.subject, "Form SS-4: Acme LLC");
  assert(e.body.includes("authorization"));
});

Deno.test("a filing with an agency fee never goes by email, fax or mail; a portal still takes it", () => {
  const paid = filing({}, { fee_estimate: 250 });
  assertEquals(pick(paid, dest({ email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: true }), "team");
  assertEquals(pick(paid, dest({ portal: "x.gov" }), ENV, { hasLogin: true, mailConnected: true }), "portal");
  assertEquals(pick(filing({}, { fee_estimate: "0.00" }), dest({ email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: true }), "email");
});
Deno.test("a portal that files without an account runs with no saved login", () => {
  assertEquals(pick(filing(), dest({ portal: "x.gov", noLogin: true }), ENV, { hasLogin: false, mailConnected: false }), "portal");
  assertEquals(pick(filing(), dest({ portal: "x.gov" }), ENV, { hasLogin: false, mailConnected: false }), "fax");
});

Deno.test("the daily cap on faxes and letters defaults to 10 and reads FILER_DAILY_CAP", () => {
  assertEquals(envFrom(() => undefined).dailyCap, 10);
  assertEquals(envFrom((k) => (k === "FILER_DAILY_CAP" ? "3" : undefined)).dailyCap, 3);
  assertEquals(envFrom((k) => (k === "FILER_DAILY_CAP" ? "0" : undefined)).dailyCap, 0);
  assertEquals(envFrom((k) => (k === "FILER_DAILY_CAP" ? "lots" : undefined)).dailyCap, 10);
  assertEquals(envFrom((k) => (k === "FILER_DAILY_CAP" ? "" : undefined)).dailyCap, 10);
});
Deno.test("the database's refusals are told apart from other errors", () => {
  assertEquals(refusalOf("filing_changed: the filing moved on (agent_state)"), "changed");
  assertEquals(refusalOf("already_submitted: this filing was already sent"), "already");
  assertEquals(refusalOf("filing_stopped: the customer stopped this filing"), "stopped");
  assertEquals(refusalOf("daily_cap: 10 faxes and letters in the last 24 hours"), "cap");
  assertEquals(refusalOf("connection reset"), null);
  assertEquals(refusalOf(undefined), null);
});
Deno.test("an email that may have left is never treated as not sent", () => {
  assertEquals(mailOutcome(200), "sent");
  assertEquals(mailOutcome(null), "unknown");            // a timeout
  assertEquals(mailOutcome(500), "unknown");
  assertEquals(mailOutcome(502), "unknown");
  assertEquals(mailOutcome(504), "unknown");
  assertEquals(mailOutcome(409), "unknown");             // integrations says this filing's email was already claimed
  assertEquals(mailOutcome(400), "refused");
  assertEquals(mailOutcome(403), "refused");
});
Deno.test("fax failures and resubmission are read from the log", () => {
  const two = filing({}, { agent_log: [{ en: "", zh: "", kind: "fax_failed" }, { en: "", zh: "", kind: "fax_queued" }, { en: "", zh: "", kind: "fax_failed" }] });
  assertEquals(faxFailures(two), 2);
  assert(!askedToResubmit(two));
  assert(askedToResubmit(filing({}, { agent_log: [{ en: "", zh: "", kind: "resubmit" }] })));
});

/* ---------------- the undo window ---------------- */

Deno.test("the undo window is 10 minutes unless SEND_HOLD_MINUTES says otherwise; 0 turns it off", () => {
  assertEquals(envFrom(() => undefined).holdMinutes, 10);
  assertEquals(holdMinutes(undefined), 10);
  assertEquals(holdMinutes(""), 10);
  assertEquals(holdMinutes("0"), 0);
  assertEquals(holdMinutes("3"), 3);
  assertEquals(holdMinutes("2.9"), 2);
  assertEquals(holdMinutes("later"), 10);            // a typo never switches the window off
  assertEquals(holdMinutes("-5"), 10);
  assertEquals(holdMinutes("100000"), 1440);         // at most a day
  assertEquals(envFrom((k) => (k === "SEND_HOLD_MINUTES" ? "0" : undefined)).holdMinutes, 0);
});
Deno.test("every channel that leaves Placetta waits; the team's doesn't", () => {
  const on = { holdMinutes: 10 }, off = { holdMinutes: 0 };
  for (const c of ["email", "fax", "mail", "portal"] as const) { assert(holds(c, on), c); assert(!holds(c, off), c); }
  assert(!holds("team", on));
});
Deno.test("when the time is up: email, fax and mail send; the portal is already queued; anything odd goes to the team", () => {
  assertEquals(afterHold({ channel: "fax", agent_state: "running" }, true), "fax");
  assertEquals(afterHold({ channel: "email", agent_state: "running" }, true), "email");
  assertEquals(afterHold({ channel: "mail", agent_state: "running" }, true), "mail");
  assertEquals(afterHold({ channel: "portal", agent_state: "queued" }, true), "queued");
  assertEquals(afterHold({ channel: "fax", agent_state: "running" }, false), "team");     // the destination was withdrawn meanwhile
  assertEquals(afterHold({ channel: "fax", agent_state: "held" }, true), "team");         // never sends a row the release didn't return
  assertEquals(afterHold({ channel: "team", agent_state: "running" }, true), "team");
});
Deno.test("Undo and the send can't both win: the database's answers are told apart", () => {
  // The release is a compare-and-set on agent_state = 'held'. An Undo after it gets too_late, which the sender never
  // retries on; the sender's claim after an Undo is refused as stopped.
  assertEquals(refusalOf("too_late: the time to undo is over"), null);
  assertEquals(refusalOf("filing_stopped: the customer stopped this filing"), "stopped");
  assertEquals(refusalOf("filing_changed: the filing moved on (agent_state)"), "changed");
});

/* ---------------- owner packets, fees that travel with a filing, attachments ---------------- */

const all = { hasLogin: true, mailConnected: true };
const pdf = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `doc${i + 1}.pdf`, path: `${WS}/docs/doc${i + 1}.pdf` }));

Deno.test("an owner-only form is never sent: it becomes the owner's packet, whatever else is switched on", () => {
  const owner = dest({ fax: undefined, mail: undefined, owner: { why: "Notarized in person", mail: { name: "City Clerk", line1: "Room 601", city: "Boston", state: "MA", zip: "02201" } } });
  assertEquals(pick(filing(), owner, ENV, all), "owner");
  assertEquals(pick(filing({}, { fee_estimate: 65 }), owner, ENV, all), "owner");
  // No filled form or signature is checked: the owner sends it.
  assertEquals(check(filing({ pdf_path: undefined }), owner, { docPaths: docs }, "owner"), []);
});

Deno.test("the owner packet says why, where and what goes with it, in English and Chinese, with only an https link", () => {
  const d = dest({ fax: undefined, mail: undefined, signature: "wet", payment: "with_filing", attach: ["Check payable to the City"],
    owner: { why: "The form must be notarized.", url: "https://www.boston.gov/permitting/permits/business-certificate", mail: { name: "City Clerk's Office", line1: "Room 601", line2: "1 City Hall Square", city: "Boston", state: "MA", zip: "02201" } } });
  const p = ownerPacket(filing({ form: { en: "Business Certificate", zh: "营业证明" } }, { fee_estimate: 65 }), d);
  assert(p.en.includes("notarized") && p.en.includes("owner-packet.pdf") && p.en.includes("$65") && p.en.includes("I've sent it") && !/team/i.test(p.en));
  assert(p.zh.includes("营业证明") && p.zh.includes("65 美元"));
  assert(p.lines.some((l) => l.includes("Room 601")) && p.lines.some((l) => l.includes("Check payable")) && p.lines.every((l) => l.length <= 90 || !l.includes(" ")));
  assertEquals(p.link, "https://www.boston.gov/permitting/permits/business-certificate");
  assertEquals(ownerPacket(filing(), dest({ owner: { why: "In person", url: "http://agency.gov/form" } })).link, null);
});

Deno.test("a fee the agency wants with the filing keeps it off email, fax and mail, even with no estimate on the filing", () => {
  assert(feeBlocks(filing(), dest({ payment: "with_filing" })));
  assert(!feeBlocks(filing(), dest({ payment: "invoice" })));
  assertEquals(pick(filing(), dest({ payment: "with_filing", email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: true }), "team");
  assertEquals(pick(filing(), dest({ payment: "in_person" }), ENV, { hasLogin: false, mailConnected: true }), "team");
  // The portal still takes it: the person pays on the agency's site when the worker hands it to them.
  assertEquals(pick(filing(), dest({ payment: "with_filing", portal: "x.gov" }), ENV, all), "portal");
  // An invoice comes after, so nothing travels with it.
  assertEquals(pick(filing(), dest({ payment: "invoice", email: "a@x.gov" }), ENV, { hasLogin: false, mailConnected: true }), "email");
});

Deno.test("a fee or extra documents keep a hand-signed copy from going by fax", () => {
  const wet = dest({ signature: "wet" });
  const signedLog = [{ en: "", zh: "", kind: "signed_copy", ref: `${WS}/receipts/signed.pdf` }];
  assert(canFaxSignedFor(filing({}, { agent_log: signedLog }), wet, ENV));
  assert(!canFaxSignedFor(filing({}, { agent_log: signedLog, fee_estimate: 50 }), wet, ENV));
  assert(!canFaxSignedFor(filing({}, { agent_log: signedLog }), dest({ signature: "wet", payment: "with_filing" }), ENV));
  assert(!canFaxSignedFor(filing({ attachments: pdf(1) }, { agent_log: signedLog }), wet, ENV));
  assertEquals(pick(filing({ attachments: pdf(1) }, { agent_log: signedLog }), wet, ENV, all), "team");
});

Deno.test("a fax or a letter carries only the form; an email carries at most four attachments", () => {
  const d = dest({ email: "a@x.gov" });
  assertEquals(pick(filing({ attachments: pdf(4) }), d, ENV, all), "email");
  assertEquals(pick(filing({ attachments: pdf(5) }), d, ENV, all), "team");
  assertEquals(pick(filing({ attachments: pdf(1) }), d, ENV, { hasLogin: false, mailConnected: false }), "team");   // would have been fax
  assertEquals(pick(filing({ attachments: pdf(1) }), dest({ fax: undefined }), ENV, all), "team");                   // would have been mail
  assertEquals(pick(filing(), dest({ fax: undefined }), ENV, all), "mail");
});

Deno.test("an agency that takes it from a filer only with the owner's signed authorization gets it", () => {
  const d = dest({ email: "a@x.gov", onBehalf: "authorization", authorization: "Power of Attorney/Authority to Act form" });
  const signedAs = { signature: { name: "A", signed_at: "n", kind: "drawn" as const } };
  const missing = check(filing(signedAs), d, { docPaths: docs }, "email");
  assert(missing.some((p) => p.kind === "file" && p.en.includes("Power of Attorney")));
  const poa = { name: "Power of Attorney.pdf", path: `${WS}/docs/poa.pdf` };
  assertEquals(check(filing({ ...signedAs, attachments: [poa] }), d, { docPaths: new Set([...docs, poa.path]) }, "email"), []);
});

Deno.test("what is checked follows where it goes: a portal filing needs no filled PDF, an email does", () => {
  const d = dest({ portal: "x.gov", email: "a@x.gov", signature: "none" });
  assertEquals(check(filing({ pdf_path: undefined }), d, { docPaths: docs }, "portal"), []);
  assert(check(filing({ pdf_path: undefined }), d, { docPaths: docs }, "email").some((p) => p.kind === "file"));
});

Deno.test("a saved login opens a portal only on its host and, on a shared host, its agency's path", () => {
  const dallas = dest({ portal: "aca-prod.accela.com", tenant: "/dallastx", portalUrl: "https://aca-prod.accela.com/dallastx" });
  assert(hasLoginFor(["https://aca-prod.accela.com/DALLASTX/Default.aspx"], dallas));
  assert(!hasLoginFor(["https://aca-prod.accela.com/CFW/Default.aspx"], dallas));
  assert(!hasLoginFor(["https://aca-prod.accela.com/DALLASTX"], dest({ email: "a@x.gov" })));
  assert(hasLoginFor(["https://www.sjpermits.org/"], dest({ portal: "sjpermits.org" })));
});

/* ------------------------------ another way when the agency's site fails ------------------------------ */

const handedBack = (ref: string, f: Partial<Filing> = {}): Filing => filing({}, {
  channel: "team", agent_state: "handoff", status: "in_progress",
  agent_log: [{ en: "Opening the site", zh: "打开网站", kind: "visit" }, { en: "Couldn't finish", zh: "未能完成", kind: "handoff", ref }], ...f,
});
Deno.test("a portal run that failed before submitting is due for another way, once", () => {
  for (const ref of ["limit", "left_portal", "no_portal", "portal_failed"]) assert(rerouteDue(handedBack(ref)), ref);
  // another reason for the hand-back (the review page differs, a playbook's first run) stays the team's
  assert(rerouteDue(handedBack("review_differs")) && rerouteDue(handedBack("unverified_playbook")) && !rerouteDue(handedBack("maybe_submitted")));
  // anything that may have been submitted, or is finished, is never sent another way
  assert(!rerouteDue(handedBack("limit", { submit_clicked_at: "2026-10-21T00:00:00Z" })));
  for (const status of ["canceled", "submitted", "accepted", "rejected"]) assert(!rerouteDue(handedBack("limit", { status })), status);
  // once decided (sent another way, or left with the team) or taken over, the last entry isn't the hand-back
  const decided = handedBack("limit");
  assert(!rerouteDue({ ...decided, agent_log: [...decided.agent_log, { en: "Sending by mail instead", zh: "改为邮寄", kind: "reroute", ref: "mail" }] }));
  assert(!rerouteDue({ ...decided, agent_log: [...decided.agent_log, { en: "The Placetta team took over this filing", zh: "团队接手", kind: "take_over" }] }));
  assert(!rerouteDue(handedBack("limit", { agent_state: "running" })) && !rerouteDue(handedBack("limit", { channel: "portal" })));
});
Deno.test("the other way follows the same rules as the first, without the site", () => {
  const facts = { hasLogin: true, mailConnected: true };
  const signed = filing({ signature: { name: "A", signed_at: "n", kind: "drawn" } });
  // the agency's site failed; it also takes email, fax and mail: email first, as pick() would
  assertEquals(fallback(signed, dest({ portal: "x.gov", email: "a@x.gov" }), ENV, facts), "email");
  assertEquals(fallback(signed, dest({ portal: "x.gov" }), ENV, facts), "fax");
  assertEquals(fallback(signed, dest({ portal: "x.gov", fax: undefined }), ENV, facts), "mail");
  // never the site again
  assertEquals(fallback(signed, dest({ portal: "x.gov", fax: undefined, mail: undefined }), ENV, facts), "team");
  // a fee keeps it off email, fax and mail (Placetta never sends money): the team
  assertEquals(fallback(filing({}, { fee_estimate: 50 }), dest({ portal: "x.gov", email: "a@x.gov" }), ENV, facts), "team");
  // a wet signature: the hand-signed copy by fax when there is one, else the team
  assertEquals(fallback(signed, dest({ portal: "x.gov", signature: "wet" }), ENV, facts), "team");
  // a channel switched off isn't used; no destination at all is the team's
  const noFax = envFrom((k) => ({ FILER_AGENCIES: "test-form", FILER_CHANNELS: "mail", TELNYX_API_KEY: "k", TELNYX_FAX_CONNECTION_ID: "c", TELNYX_FAX_FROM: "+1", LOB_API_KEY: "test_x", LOB_FROM: "{}" } as Record<string, string>)[k]);
  assertEquals(fallback(signed, dest({ portal: "x.gov" }), noFax, facts), "mail");
  assertEquals(fallback(signed, undefined, ENV, facts), "team");
  // what goes by paper gets the paper checks: the filled form must be in Documents
  assert(check(filing({ pdf_path: undefined }), dest({ portal: "x.gov" }), { docPaths: docs }, "mail").some((p) => p.kind === "file"));
  assertEquals([...PORTAL_FAILED].sort(), ["account_authority", "account_identity", "account_no_mail", "account_unknown", "captcha_reroute", "left_portal", "limit", "no_live_view", "no_portal", "page_injection", "portal_blocked", "portal_failed", "review_differs", "teach_incomplete", "unverified_playbook", "worker_asleep"]);
});

Deno.test("a filing Odelia can't send goes to the business with a packet: why, where, signature, fee, and I've sent it", () => {
  const d = dest({ signature: "wet", payment: "with_filing", portal: "permits.city.gov", portalUrl: "https://permits.city.gov/apply", email: "permits@city.gov", attach: ["Site plan"] });
  const p = handoffPacket(filing({ form: { en: "Sign Permit", zh: "招牌许可" } }, { fee_estimate: 120 }), d, b("The agency's fee goes with this filing."));
  assert(p.en.startsWith("The agency's fee goes with this filing.") && p.en.includes("filing-packet.pdf") && p.en.includes("sign it by hand") && p.en.includes("$120"));
  assert(p.en.includes("https://permits.city.gov/apply") && p.en.includes("I've sent it") && p.en.includes("confirmation number") && !/team/i.test(p.en));
  assert(p.zh.includes("filing-packet.pdf") && p.zh.includes("120 美元") && p.zh.includes("我已发出") && !p.zh.includes("团队"));
  for (const want of ["permits@city.gov", "+1304", "2 Main St", "Site plan", "sign by hand", "a check or money order goes with it"]) assert(p.lines.some((l) => l.includes(want)), want);
  assert(p.lines.every((l) => l.length <= 90 || !l.includes(" ")));
  assertEquals(p.link, "https://permits.city.gov/apply");
  // check first when something may already have gone
  const c = handoffPacket(filing(), dest(), b("Odelia can't tell whether the email reached the agency."), { check: true });
  assert(c.en.includes("First check whether the agency already has it") && c.lines.includes("First:"));
  // no destination: the agency's own page when Placetta researched one, else ask the agency
  const t = handoffPacket(filing(), undefined, b("x"), { agencyWhy: "Filed in person with the Fire Marshal's Office.", agencySource: "https://agency.gov/fire" });
  assert(t.en.includes("https://agency.gov/fire") && t.lines.some((l) => l.includes("Fire Marshal")));
  assert(handoffPacket(filing(), undefined, b("x")).en.includes("doesn't have the agency's address"));
  // an owner-only form keeps its owner packet
  assert(handoffPacket(filing(), dest({ owner: { why: "Only the owner.", url: "https://a.gov" } }), b("ignored")).en.includes("owner-packet.pdf"));
});

Deno.test("the ways to send follow the agency: its site, email, fax, mail, the foreign fax and address for a foreign owner", () => {
  const w = waysToSend(dest({ portal: "x.gov", tenant: "/agency", email: "a@x.gov" }), filing().payload);
  assertEquals(w.en.length, 4);
  assert(w.en[0].includes("https://x.gov/agency") && w.en[2].includes("+13045550100") && w.en[3].includes("Agency Intl"));
  assertEquals(waysToSend(undefined, filing().payload).en, []);
  assertEquals(waysToSend(dest({ fax: undefined, mail: undefined }), filing().payload).link, null);
});

Deno.test("why Odelia isn't sending it, in pick()'s order", () => {
  const f = { hasLogin: false, mailConnected: true };
  assert(whyYours(filing(), undefined, ENV, f).en.includes("checked way"));
  assert(whyYours(filing({ official: "hou-fire" }), undefined, ENV, f).en.includes("Fire Marshal"));
  assert(whyYours(filing({}, { fee_estimate: 10 }), dest(), ENV, f).en.includes("never sends money"));
  assert(whyYours(filing(), dest({ signature: "wet" }), ENV, f).en.includes("handwritten"));
  const many = filing({ attachments: [1, 2, 3, 4, 5].map((i) => ({ name: `a${i}`, path: `${WS}/a${i}` })) });
  assert(whyYours(many, dest({ email: "a@x.gov" }), ENV, f).en.includes("attachments"));
  assert(whyYours(filing({ attachments: [{ name: "a", path: `${WS}/a` }] }), dest(), ENV, f).en.includes("only the form"));
  assert(whyYours(filing(), dest({ email: "a@x.gov", fax: undefined, mail: undefined }), ENV, { hasLogin: false, mailConnected: false }).en.includes("Connect one in Settings"));
  for (const x of [whyYours(filing(), dest(), ENV, f)]) assert(!/team/i.test(x.en) && !x.zh.includes("团队"));
});

Deno.test("a letter goes only to an agency name the envelope prints whole; a longer one goes to the team, never cut (bug hunt 2026-12-08)", () => {
  const f = { hasLogin: false, mailConnected: false };
  const at = (name: string) => ({ name, line1: "1 Main St", city: "Town", state: "OH", zip: "45999" });
  const mailed = (name: string) => dest({ fax: undefined, mail: { ...at(name), foreign: at(name) } });
  // Lob's name and company lines, 40 characters each: split at the last comma or space that fits
  assertEquals(pick(filing(), mailed("New York Department of State, Division of Corporations"), ENV, f), "mail");
  assertEquals(pick(filing(), mailed("A".repeat(40)), ENV, f), "mail", "40 characters is one whole line");
  assertEquals(pick(filing(), mailed("A".repeat(41)), ENV, f), "team", "41 with no break to split at");
  const long = mailed("Alabama Department of Workforce, Unemployment Compensation Division, Status Unit");
  assertEquals(pick(filing(), long, ENV, f), "team", "two lines can't hold it whole");
  assertEquals(whyYours(filing(), long, ENV, f).en, "The agency's mailing name is longer than an envelope's two name lines hold, so the team mails it rather than cut the name short.");
  assert(whyYours(filing(), long, ENV, f).zh.includes("截短"));
  // a name that fits says nothing about the envelope
  assert(!whyYours(filing(), mailed("Agency"), ENV, f).en.includes("envelope"));
  // a check is made out to its payee alone: a company line from the agency's name never rides under it
  const body = lobCheckBody({ filing: filing({}, { fee_estimate: 25 }), purchase: "pu-1", to: { name: "New York Department of State,", company: "Division of Corporations", address_line1: "1 Main St", address_city: "Town", address_state: "OH", address_zip: "45999" },
    payee: "Department of State", from: {}, bank: "bank_1", cents: 2500, file: "u", business: "Acme LLC" });
  assertEquals([body.to.name, "company" in body.to], ["Department of State", false]);
});

Deno.test("I've sent it: the owner packet, the business's packet and a hand-signed form; nothing else", () => {
  assert(sentByYou({ kind: "needs_you", ref: OWNER_REF }));
  assert(sentByYou({ kind: "needs_you", ref: YOURS_REF }));
  assert(sentByYou({ kind: "wet_signature", ref: "upload" }));
  assert(sentByYou({ kind: "wet_signature" }));
  assert(!sentByYou({ kind: "needs_you", ref: "duplicate" }));
  assert(!sentByYou({ kind: "needs_you" }));
  assert(!sentByYou({ kind: "need_person" }));
  assert(!sentByYou(undefined));
});

Deno.test("the sweep: reroute a failed site, check first when it may have gone, the business's packet otherwise, Placetta's check for a day", () => {
  const now = Date.parse("2026-11-01T12:00:00Z");
  const h = (log: { kind: string; ref?: string; at?: string }[], over: Partial<Filing> = {}) =>
    handBackDue(filing({}, { channel: "team", agent_state: "handoff", agent_log: log.map((e) => ({ en: "", zh: "", ...e })), ...over }), now);
  for (const ref of PORTAL_FAILED) assertEquals(h([{ kind: "handoff", ref }]), "reroute");
  assertEquals(h([{ kind: "handoff", ref: "maybe_submitted" }]), "check");
  assertEquals(h([{ kind: "handoff", ref: "limit" }], { submit_clicked_at: "2026-11-01T00:00:00Z" }), "check");
  assertEquals(h([{ kind: "handoff" }]), "yours");
  assertEquals(h([{ kind: "retry" }]), "yours");
  // the Placetta team took it over by hand: theirs
  assertEquals(h([{ kind: "take_over" }]), null);
  // a specialist's white glove and the team's send as the business's agent are theirs too, never the owner's packet
  // (they were "yours" from 2026-12-04: the next sweep handed every white glove filing back to the owner)
  assertEquals(h([{ kind: "white_glove" }]), null);
  assertEquals(h([{ kind: "as_agent" }]), null);
  assertEquals(h([{ kind: "handoff", ref: [...PORTAL_FAILED][0] }, { kind: "white_glove" }]), null);
  // Placetta's check keeps its channel and waits REVIEW_HOURS
  const fresh = new Date(now - 3600e3).toISOString(), late = new Date(now - REVIEW_HOURS * 3600e3).toISOString();
  assertEquals(h([{ kind: "review_wait", at: fresh }], { channel: "email" }), null);
  assertEquals(h([{ kind: "review_wait", at: late }], { channel: "email" }), "review_late");
  assertEquals(h([{ kind: "review_page", at: late }], { channel: "portal" }), "review_late");
  assertEquals(h([{ kind: "review_page", at: late }], { channel: "portal", submit_clicked_at: late }), null);
  // not with Placetta, or finished
  assertEquals(h([{ kind: "handoff" }], { agent_state: "needs_you" }), null);
  assertEquals(h([{ kind: "handoff" }], { status: "submitted" }), null);
  assertEquals(h([{ kind: "handoff" }], { channel: "fax" }), null);
  assertEquals(h([]), null);
});

Deno.test("every shipped destination: with all four channels on, Placetta sends only a way the agency lists and allows, else the business gets a packet that says where", () => {
  const all = { hasLogin: true, mailConnected: true };
  const seen = { email: 0, fax: 0, mail: 0, portal: 0, owner: 0, team: 0 } as Record<string, number>;
  for (const [id, d] of Object.entries(DEST)) {
    for (const signed of [false, true]) {
      // signed: the card's signature, and for a wet-signature form the hand-signed copy uploaded to Documents
      const copy = `${WS}/receipts/signed.pdf`;
      const f = filing({ official: id, ...(signed ? { signature: { name: "A", signed_at: "n", kind: "drawn" as const } } : {}) },
        signed && d.signature === "wet" ? { agent_log: [{ en: "", zh: "", kind: "signed_copy", ref: copy }] } : {});
      const r = pick(f, d, ENV, all);
      seen[r]++;
      // email carries Placetta's e-signed copy, or for an ink form the hand-signed copy to an agency that takes email
      if (r === "email") assert(!!d.email && !feeBlocks(f, d) && (d.signature !== "wet" || !!signedCopy(f)), id);
      if (r === "fax") assert(!!d.fax && !feeBlocks(f, d) && (d.signature !== "wet" || canFaxSignedFor(f, d, ENV)), id);
      if (r === "mail") assert(!!d.mail && d.signature !== "wet" && !feeBlocks(f, d), id);
      if (r === "portal") assert(!!d.portal, id);
      if (r === "owner") assert(!!d.owner, id);
      // a wet signature never goes by mail (a mailed form is the original), and by email or fax only as the signed copy
      if (d.signature === "wet") assert(r !== "mail" && (!["email", "fax"].includes(r) || !!signedCopy(f)), `${id}: wet`);
      if (r === "team") {
        const p = handoffPacket(f, d, whyYours(f, d, ENV, all));
        assert(waysToSend(d, f.payload).en.length > 0 || !!d.owner, `${id}: the packet says where it goes`);
        if (d.byState) assert(waysToSend(d, f.payload).en.some((l) => /Kansas City|Ogden/.test(l)), `${id}: every IRS center, by state`);
        assert(!/\bteam\b/i.test(p.en) && !p.zh.includes("团队"), `${id}: no team in the packet`);
        assert(p.lines.length > 6, id);
      }
      // a paper send passes the checks once the filled form and signature are there (an authorization letter aside)
      if ((r === "email" || r === "fax" || r === "mail") && signed) {
        const problems = check(f, d, { docPaths: new Set([...docs, `${WS}/receipts/signed.pdf`]) }, r).filter((x) => !/authorization|授权/.test(x.en));
        assertEquals(problems.map((x) => x.en), [], id);
      }
    }
  }
  // certified mail carries Placetta's own copy, so it never takes a wet-signature form (a printed scan isn't the
  // original signature); the shipped mail-only agencies all want a wet signature or a fee, so they're the business's
  for (const c of ["email", "fax", "portal", "owner"]) assert(seen[c] > 0, `${c} is used by some destination`);
});

Deno.test("FILER_AGENCIES=portal switches on every agency website and nothing else; the worker is on while it beats", () => {
  const env = (agencies: string) => envFrom((k) => ({ FILER_AGENCIES: agencies, FILER_CHANNELS: "email,fax,mail,portal" } as Record<string, string>)[k]);
  const f = filing();
  assertEquals(selfFileScope(f, env("portal"), dest({ portal: "x.gov" })), "portal");
  assertEquals(selfFileScope(f, env("portal"), dest({ portal: undefined })), null, "no website: not switched on by the word");
  // a destination that isn't ready is never switched on by the blanket word, only by its own id
  assertEquals(selfFileScope(f, env("portal"), dest({ portal: "x.gov", notReady: "The pages past the start page weren't seen." })), null, "notReady: not by the word");
  assertEquals(selfFileScope(f, env(`portal,${f.payload.official}`), dest({ portal: "x.gov", notReady: "The pages past the start page weren't seen." })), "all", "notReady: its own id, listed");
  assertEquals(selfFileScope(f, env(""), dest({ portal: "x.gov" })), null);
  assertEquals(selfFileScope(f, env(f.payload.official ?? ""), dest({ portal: undefined })), "all");
  assert(workerOn("1", null) && !workerOn("0", { live: true }) && workerOn(undefined, { live: true }) && !workerOn(undefined, { live: false }) && !workerOn("", null));
  const on = env("portal"), off = envFrom(() => undefined);
  assertEquals(workerState(undefined, on, { live: true, seen_at: "t" }), "live");
  assertEquals(workerState(undefined, on, { live: false, seen_at: "t" }), "down");
  assertEquals(workerState(undefined, on, { live: false, seen_at: null }), "not_set_up");
  assertEquals(workerState("0", on, { live: true, seen_at: "t" }), "off");
  assertEquals(workerState(undefined, off, { live: true, seen_at: "t" }), "off", "the portal channel isn't on");
});

Deno.test("sent as agent only when the database marked it and the payload names the same packet", () => {
  const A = "22222222-2222-4222-8222-222222222222";
  assert(asAgent(filing({ agent: { auth: A } } as Partial<Filing["payload"]>, { agent_auth: A })));
  assert(!asAgent(filing({ agent: { auth: A } } as Partial<Filing["payload"]>)), "a payload alone (a customer's own insert loses the mark) is not enough");
  assert(!asAgent(filing({}, { agent_auth: A })), "nor the mark with no packet in the payload");
  assert(!asAgent(filing({ agent: { auth: "33333333-3333-4333-8333-333333333333" } } as Partial<Filing["payload"]>, { agent_auth: A })), "nor another packet");
});

Deno.test("Wyoming: a name its online registration turns away goes to a specialist by hand, never to the portal", () => {
  const facts = { hasLogin: true, mailConnected: true };
  const named = (official: string, fields: { id: string; label: { en: string; zh: string }; value: string }[]) => filing({ official, fields });
  // the Secretary of State's own examples, and the letter alone: the page says "any entity beginning with the letter "A""
  for (const id of ["wy-llc-form", "wy-corp-form", "wy-np-form", "wy-lp-form"]) {
    const d = DEST[id];
    assertEquals(d.namesOnPaper?.first, ["A"], `${id} carries the rule`);
    assert(/beginning with the letter .A. will be required to file via paper for manual review/.test(d.namesOnPaper!.quote));
    for (const n of ["A Red Wagon LLC", "A J Construction LLC", "A & J Construction LLC", "A.J. Construction LLC", "Apex Tea LLC", "a.j. construction llc", "\u201cA\u201d Bakery LLC"]) {
      const f = named(id, [{ id: "core-legal-name", label: b("Legal business name"), value: n }]);
      assert(nameOnPaper(d, f.payload) && whiteGlove(f, d), `${id} ${n}: a specialist files it`);
      assert(pick(f, d, ENV, facts) !== "portal", `${id} ${n}: never the portal`);
    }
    // the form's own line for the name counts; an agent's or a person's name doesn't
    assert(nameOnPaper(d, named(id, [{ id: "x", label: b("Line 1: Name of the limited liability company"), value: "Aspen Hollow LLC" }]).payload));
    const other = named(id, [{ id: "ra", label: b("Registered agent's name"), value: "Acme Agents Inc" }, { id: "core-legal-name", label: b("Legal business name"), value: "Moonleaf Tea LLC" }]);
    assertEquals(entityName(other.payload), "Moonleaf Tea LLC");
    assert(!nameOnPaper(d, other.payload) && !whiteGlove(other, d) && pick(other, d, ENV, facts) === "portal", `${id}: any other name goes online`);
    // no name on the filing: the route stays as it was
    const blank = named(id, [{ id: "core-legal-name", label: b("Legal business name"), value: " " }]);
    assert(!nameOnPaper(d, blank.payload) && pick(blank, d, ENV, facts) === "portal");
  }
  // an agency without the rule: a name starting with "A" goes where it always went
  assert(!nameOnPaper(DEST["co-sos"], named("co-sos", [{ id: "core-legal-name", label: b("Legal business name"), value: "A Red Wagon LLC" }]).payload));
  assert(!Object.entries(DEST).some(([id, d]) => d.namesOnPaper && !id.startsWith("wy-")), "only Wyoming's rows carry it");
});

Deno.test("white glove: no checked route goes to a Placetta specialist, never a form that is the owner's own", async () => {
  const { DEST, TEAM_ONLY } = await import("./destinations.ts");
  const noDest = (official: string) => filing({ official } as Partial<Filing["payload"]>);
  // a state whose pages refuse automated reading (Ohio's LLC), a country's registry: no destination, so a specialist
  for (const id of ["oh-sos-llc", "ky-np-form", "jp-company-registration", "hk-cr-incorporate"]) {
    assert(!DEST[id], `${id} has no destination`);
    assert(whiteGlove(noDest(id), undefined), `${id}: a specialist files it`);
  }
  // the owner's own (an exam, a licensed professional's permit, a payment): never handed to the team
  for (const id of Object.keys(TEAM_ONLY).slice(0, 20)) assert(!whiteGlove(noDest(id), undefined), `${id} stays the owner's`);
  // a visa is the traveller's own application: never a specialist's
  assert(!whiteGlove(noDest("visa-kh-evisa"), undefined));
  assert(!whiteGlove(filing({ official: undefined } as Partial<Filing["payload"]>), undefined), "no form, no handoff");
  // a form with a destination goes the way pick() decides, never white glove
  assert(!whiteGlove(noDest("tx-205"), DEST["tx-205"]));
  // what the owner reads: who files it, that the fee and a signature only they may make still come back to them
  assert(/Placetta specialist/.test(WHITE_GLOVE.en) && /signature or its fee/.test(WHITE_GLOVE.en) && /快哉专员/.test(WHITE_GLOVE.zh));
  // and when a specialist starts on it, New York time; no date, no claim of one
  const line = whiteGloveLine("2026-12-07T23:00:00Z");
  assert(/starts on it by Mon, Dec 7, 6:00 PM ET\.$/.test(line.en), line.en);
  assert(/美东时间 12月7日.*前开始办理/.test(line.zh), line.zh);
  assertEquals(whiteGloveLine(null), WHITE_GLOVE);
  // on time: within the hour on a business day, else 10am New York the next business morning (EST and EDT)
  const due = (iso: string) => whiteGloveDue(new Date(iso)).toISOString();
  assertEquals(due("2026-12-07T15:00:00Z"), "2026-12-07T16:00:00.000Z", "Monday 10am ET: by 11am");
  assertEquals(due("2026-12-07T22:30:00Z"), "2026-12-07T23:30:00.000Z", "Monday 5:30pm ET: still within the hour");
  assertEquals(due("2026-12-07T23:30:00Z"), "2026-12-08T15:00:00.000Z", "Monday 6:30pm ET: Tuesday 10am ET");
  assertEquals(due("2026-12-08T12:00:00Z"), "2026-12-08T15:00:00.000Z", "Tuesday 7am ET: 10am that morning");
  assertEquals(due("2026-12-04T23:30:00Z"), "2026-12-07T15:00:00.000Z", "Friday 6:30pm ET: Monday 10am ET");
  assertEquals(due("2026-12-05T18:00:00Z"), "2026-12-07T15:00:00.000Z", "Saturday: Monday 10am ET");
  assertEquals(due("2026-12-06T18:00:00Z"), "2026-12-07T15:00:00.000Z", "Sunday: Monday 10am ET");
  assertEquals(due("2026-07-10T23:30:00Z"), "2026-07-13T14:00:00.000Z", "summer Friday 7:30pm EDT: Monday 10am EDT");
  assertEquals(whiteGloveLine("not a date"), WHITE_GLOVE);
});

Deno.test("what the owner's card said Placetta files, Placetta files: by Odelia, or by a specialist when she can't", () => {
  // form by form, the rule is the card's (src/approvalRoute.ts reads the same file): "Odelia files online", "Odelia mails it",
  // "You sign it, then Odelia faxes it"
  const WE = new Set(["portal", "email", "fax", "mail", "faxSigned", "emailSigned"]);
  const say = (id: string, over: Partial<Filing["payload"]> = {}) => {
    // the IRS's service centers go by the business's state (Dest.byState): an address in the first one listed
    const st = DEST[id]?.byState;
    const p = { official: id, fields: (st?.from ?? []).map((x) => ({ id: x, label: b(x), value: `City, ${st!.groups[0].states[0]} 00000` })), ...over };
    const f = filing(p);
    return weSaidWeFile(f, destFor(id, f.payload));
  };
  let we = 0;
  for (const [id, route] of Object.entries(ROUTES as Record<string, string>)) {
    assertEquals(say(id), WE.has(route), `${id}: the card says ${route}`);
    if (say(id)) { we++; assert(say(id, { attachments: [{ name: "lease.pdf", path: "p" }] }), `${id}: attachments don't change who files it`); }
  }
  assert(we > 350, `${we} forms`);
  // the owner's own stays the owner's: a packet only they may send, their identity documents, a site only they may sign in
  // to, a service that never said a filer may act, no destination at all
  const f = filing();
  assert(weSaidWeFile(f, dest()) && weSaidWeFile(f, dest({ portal: "city.example.gov" })));
  for (const [why, d] of [["owner", dest({ owner: { why: "in person", steps: [] } } as unknown as Partial<Dest>)], ["ids", dest({ signature: "wet", ids: "passport" })], ["not ready", dest({ portal: "city.example.gov", notReady: "unconfirmed" })],
    ["ID.me", dest({ portal: "city.example.gov", account: "individual" })], ["a fee in person", dest({ payment: "in_person" })]] as [string, Dest][]) assert(!weSaidWeFile(f, d), why);
  assert(!weSaidWeFile(f, undefined));
  for (const [id, d] of Object.entries(DEST)) if (d.portal && accountOf(d) === "individual") assert(!say(id), `${id}: only the owner may sign in`);
  // a form that needs ink: Placetta's to send when the agency takes a copy, the owner's to post when it wants the original
  assertEquals(wetPath(f, dest({ signature: "wet" }), ENV, { mailConnected: false }).path, "photo");
  assert(weSaidWeFile(f, dest({ signature: "wet" })) && !weSaidWeFile(f, dest({ signature: "wet", fax: undefined })));
  // the owner's sentence says who and why, in both languages, and never sends them anywhere
  assert(/^Odelia can't send this one herself today, so a Placetta specialist files it for you by hand\. /.test(GLOVE_FOR_HER.en) && /快哉专员/.test(GLOVE_FOR_HER.zh));
  assert(/starts on it by Mon, Dec 7, 6:00 PM ET\.$/.test(whiteGloveLine("2026-12-07T23:00:00Z", GLOVE_FOR_HER).en) && /herself today/.test(whiteGloveLine("2026-12-07T23:00:00Z", GLOVE_FOR_HER).en));
  for (const t of [GLOVE_FOR_HER, GLOVE_LATE]) assert(!/yourself|packet|send it/i.test(t.en) && !/自行提交|材料包/.test(t.zh.replace("Odelia 今天无法自行提交", "")), t.en);
});

Deno.test("a specialist's promise: never on a holiday, and when nobody has started a business day after it, the owner hears so", () => {
  const due = (iso: string) => whiteGloveDue(new Date(iso)).toISOString();
  // Christmas 2026 is a Friday: the owner who approved on Christmas Eve was told Christmas Day, 10am
  assertEquals(due("2026-12-24T23:30:00Z"), "2026-12-28T15:00:00.000Z", "Christmas Eve 6:30pm ET: Monday");
  assertEquals(due("2026-12-25T17:00:00Z"), "2026-12-28T15:00:00.000Z", "Christmas noon: Monday");
  assertEquals(due("2027-01-01T03:30:00Z"), "2027-01-04T15:00:00.000Z", "New Year's Eve 10:30pm ET: Monday");
  assertEquals(due("2027-07-02T23:30:00Z"), "2027-07-06T14:00:00.000Z", "July 4, 2027 is a Sunday, observed on Monday: Tuesday");
  assertEquals(due("2026-12-24T15:00:00Z"), "2026-12-24T16:00:00.000Z", "Christmas Eve 10am ET is a business day");
  const late = (at: string, now: string) => gloveLate(at, Date.parse(now));
  // approved Monday 10am ET: due 11am, late a business day after (the hour it would have on that day too)
  assert(!late("2026-12-07T15:00:00Z", "2026-12-08T16:59:00Z") && late("2026-12-07T15:00:00Z", "2026-12-08T17:00:00Z"));
  // approved Friday 5:30pm ET: due 6:30pm, and nobody is late over a weekend
  assert(!late("2026-12-04T22:30:00Z", "2026-12-07T14:59:00Z") && late("2026-12-04T22:30:00Z", "2026-12-07T15:00:00Z"));
  assert(!late("2026-12-24T23:30:00Z", "2026-12-29T15:59:00Z") && late("2026-12-24T23:30:00Z", "2026-12-29T16:00:00Z"), "over Christmas");
  assert(!gloveLate(undefined, Date.now()) && !gloveLate("soon", Date.now()));
  // the sweep says so once: only while nobody has started, and not once the owner has been told (needs_you) or a person has it
  const h = (over: Partial<Filing>, kind = "white_glove") => handBackDue(filing({}, { channel: "team", agent_state: "handoff", agent_log: [{ en: "", zh: "", kind, at: "2026-12-07T15:00:00Z" }], ...over }), Date.parse("2026-12-09T15:00:00Z"));
  assertEquals([h({}), h({ status: "in_progress" }), h({ agent_state: "needs_you" }), h({ status: "submitted" }), h({}, "take_over"), h({}, "as_agent")], ["glove_late", null, null, null, null, null]);
});

Deno.test("a fee that goes with a mailed form: a Lob check under the fee authority and cap, only with checks on; otherwise the team as today", () => {
  const CHECKS = envFrom((k) => ({ FILER_AGENCIES: "test-form", FILER_CHANNELS: "email,fax,mail,portal", FILER_ENABLED: "1", LOB_API_KEY: "test_x", LOB_FROM: "{}",
    STRIPE_ISSUING_ON: "1", LOB_CHECK_BANK_ACCOUNT: "bank_8cfeba6c0f6e2c1" } as Record<string, string>)[k]);
  assertEquals(ENV.checks, false, "off by default");
  assertEquals(CHECKS.checks, true);
  assertEquals(envFrom((k) => ({ LOB_API_KEY: "x", LOB_FROM: "{}", STRIPE_ISSUING_ON: "1", LOB_CHECK_BANK_ACCOUNT: "not-a-bank" } as Record<string, string>)[k]).checks, false, "a bank account id from Lob");
  assertEquals(envFrom((k) => ({ LOB_API_KEY: "x", LOB_FROM: "{}", LOB_CHECK_BANK_ACCOUNT: "bank_1" } as Record<string, string>)[k]).checks, false, "Placetta paying fees switched off");
  const d = dest({ fax: undefined, payment: "with_filing", payTo: "Ohio Secretary of State" });
  const f = filing({}, { fee_estimate: 50 });
  const authorized = { hasLogin: false, mailConnected: false, feeAuthority: true };
  assertEquals(pick(f, d, CHECKS, authorized), "mail");
  // the check is made out only to the payee the agency names, whole: never the mailing line, never a cut-off name
  assertEquals(pick(f, dest({ fax: undefined, payment: "with_filing" }), CHECKS, authorized), "team", "the agency names no payee");
  assertEquals(pick(f, dest({ fax: undefined, payment: "with_filing", payTo: "   " }), CHECKS, authorized), "team", "a blank payee");
  assertEquals(pick(f, dest({ fax: undefined, payment: "with_filing", payTo: "Secretary of State of Ohio, Business Services" }), CHECKS, authorized), "team", "a payee longer than a check prints");
  assertEquals([checkPayee(d), checkPayee(dest({ payTo: " Ohio Secretary of State " })), checkPayee(dest({ payTo: "x".repeat(40) })), checkPayee(dest({ payTo: "x".repeat(41) })), checkPayee(undefined)],
    ["Ohio Secretary of State", "Ohio Secretary of State", "x".repeat(40), null, null]);
  // every other case: the team, exactly as before
  assertEquals(pick(f, d, ENV, authorized), "team", "checks off");
  assertEquals(pick(f, d, CHECKS, { ...authorized, feeAuthority: false }), "team", "no authority");
  assertEquals(pick(f, dest({ fax: undefined, payment: "portal" }), CHECKS, authorized), "team", "a fee the agency takes online");
  assertEquals(pick(f, dest({ fax: undefined, payment: "with_filing", signature: "wet" }), CHECKS, authorized), "team", "a handwritten signature");
  assertEquals(pick(filing({ attachments: [{ name: "a.pdf", path: "p" }] }, { fee_estimate: 50 }), d, CHECKS, authorized), "team", "more than the form");
  assertEquals(pick(f, dest({ fax: undefined, mail: undefined, payment: "with_filing" }), CHECKS, authorized), "team", "no mailing address");
  assertEquals(pick(f, d, { ...CHECKS, channels: ["email", "fax", "portal"] }, authorized), "team", "mail switched off");
  assertEquals(whyYours(f, d, CHECKS, { ...authorized, feeAuthority: false }).en, "The agency's fee goes with this filing, and nobody has authorized Placetta to pay it (Autopilot, or your approval of the fee).");
  assertEquals(whyYours(f, d, ENV, authorized).en, "The agency's fee goes with this filing, and Placetta never sends money.");
  assertEquals(whyYours(f, dest({ fax: undefined, payment: "with_filing" }), CHECKS, authorized).en, "The agency's fee goes with this filing by check, and its page doesn't say whom the check is made out to, so the team confirms that before anything is mailed.");
  // the exact fee, never above the cap
  assertEquals([checkCents(f, 5000), checkCents(f, 4999), checkCents(filing(), 5000)], [5000, null, null]);
  const body = lobCheckBody({ filing: filing({ form: b("Assumed name certificate") }, { fee_estimate: 25 }), purchase: "pu-1", to: { address_line1: "1 Main St", address_city: "Town", address_state: "OH", address_zip: "45999", name: "Agency" },
    payee: "Ohio Secretary of State", from: { name: "Placetta" }, bank: "bank_1", cents: 2500, file: "https://x/signed.pdf", business: "Acme LLC" });
  assertEquals([body.amount, body.bank_account, body.mail_type, body.to.name, body.memo, body.attachment, body.metadata], [25, "bank_1", "usps_first_class", "Ohio Secretary of State", "Assumed name certificate", "https://x/signed.pdf", { filing: "f1", purchase: "pu-1" }]);
  assert(body.message.length <= 400 && /enclosed/.test(body.message));
});

Deno.test("past rejections: the next filing of a form is checked against why the agency sent earlier ones back", () => {
  const reasons = [{ reason: "Legal name does not match the articles. Signature missing.", seen: 3 }, { reason: "Lease copy not attached", seen: 1 }];
  // nothing wrong: a real name, signed, every document done
  const good = filing({ signature: { name: "Mei", signed_at: "2026-10-28", kind: "typed" } });
  assertEquals(pastRejectionProblems(good, reasons), []);
  // a placeholder in the field the agency named, no signature, a document it named still pending
  const bad = filing({ fields: [{ id: "l1", label: b("Legal name"), value: "TBD" }], checklist: [{ label: b("Lease copy"), state: "todo" }] });
  const p = pastRejectionProblems(bad, reasons);
  assertEquals(p.map((x) => x.kind), ["missing", "signature", "file"]);
  assert(p.every((x) => x.en.includes("sent this form back before") && x.zh.includes("退回")));
  // an empty field is check()'s to say, never twice; a reason that names nothing on the form stops nothing
  assertEquals(pastRejectionProblems(filing({ fields: [{ id: "l1", label: b("Legal name"), value: "" }], signature: { name: "M", signed_at: "x", kind: "typed" } }), reasons), []);
  assertEquals(pastRejectionProblems(good, [{ reason: "Fee was short", seen: 1 }]), []);
});

// ---- waiting for the start date (live run 2026-10-28: SF refused a future start date and Odelia had to ask)
import { isoDay, waitForStart } from "./logic.ts";
import { DEST as DEST_W } from "./destinations.ts";
Deno.test("a future start date on a form that refuses one: Odelia waits for that day instead of asking", () => {
  const f = (v: string, label = "Business start date") => ({ payload: { fields: [{ label: { en: label, zh: "" }, value: v }] } });
  const sf = DEST_W["sf-business-registration"];
  assertEquals(waitForStart(f("2026-11-15"), sf, "2026-10-29"), "2026-11-15");
  assertEquals(waitForStart(f("11/15/2026"), sf, "2026-10-29"), "2026-11-15");
  assertEquals(waitForStart(f("2026-10-29"), sf, "2026-10-29"), null, "today is accepted: file now");
  assertEquals(waitForStart(f("2026-10-01"), sf, "2026-10-29"), null, "past is accepted: file now");
  assertEquals(waitForStart(f("soon"), sf, "2026-10-29"), null, "not a date: never guess");
  assertEquals(waitForStart(f("2026-11-15", "Date business started"), sf, "2026-10-29"), "2026-11-15");
  assertEquals(waitForStart(f("2026-11-15", "Expiration date"), sf, "2026-10-29"), null, "only the start date");
  assertEquals(waitForStart(f("2026-11-15"), DEST_W["ca-cdtfa"], "2026-10-29"), null, "agencies without the rule file now");
  assertEquals(isoDay("2026-02-30"), null);
});
Deno.test("CDTFA needs an account: no longer opened as a no-login site", () => {
  const d = DEST_W["ca-cdtfa"];
  assertEquals(!!d.noLogin, false);
  assertEquals(d.account, "unknown");
});

Deno.test("risk flags: only known kinds and severities are kept, each once; a High the owner sent anyway is marked", () => {
  const f = filing({ official: "irs-ss4", risk: { level: "high", flags: [
    { issue: "name", severity: "high" }, { issue: "name", severity: "medium" }, { issue: "zip", severity: "medium" },
    { issue: "Robert'); drop table", severity: "high" }, { issue: "ein", severity: "critical" },
  ], override: { at: "2026-10-29T12:00:00Z" } } });
  const rows = riskRows(f);
  assertEquals(rows.map((r) => [r.issue, r.severity, r.overridden]), [["name", "high", true], ["zip", "medium", false]]);
  assert(rows.every((r) => r.form === "irs-ss4" && r.workspace_id === f.workspace_id && r.filing_id === f.id));
  assertEquals(riskRows(filing({})), []);
  assertEquals(riskRows(filing({ risk: { flags: "nope" as unknown as [] } })), []);
});

Deno.test("an SSN is an SSN wherever it's written as one; a bare 9-digit file number or UBI isn't (probe, 2026-10-30)", () => {
  assert(secretOn("Owner", "Mei Chen, 123-45-6789"));
  assert(secretOn("Owner's SSN", "123456789"));
  assert(!secretOn("Line 7c: Home state registration or file number", "802123456"));
  assert(!secretOn("Cover: UBI number, if you already have one", "604123456"));
});

// Bug hunt, 2026-12-10: the filing check had drifted from the app's guard (src/guard.ts secretNumber)
Deno.test("a bare SSN on a box named or printed the agency's way, or a passport, license or ID number, never leaves", () => {
  for (const l of ["Soc. Sec. No.", "SS#", "S.S.N.", "OwnerSSN1", "Individual Taxpayer Identification No.", "Número de Seguro Social", "社會安全號碼"]) assert(secretOn(l, "512345678"), l);
  for (const [l, v] of [["Passport number", "C03005988"], ["Driver's License No.", "D1234567"], ["身份证号码", "110101199003071234"], ["護照號碼", "300012345"]]) assert(secretOn(l, v), l);
  for (const [l, v] of [["Business license number", "BL-2024-55512"], ["Driver's license expiration date", "2027-05-01"], ["Driver's license state", "CA"], ["Association Number", "123456789"]]) assert(!secretOn(l, v), l);
  const f = filing({ fields: [{ id: "OwnerSSN1", label: { en: "Owner", zh: "业主" }, value: "512345678" }, { id: "x", label: { en: "Owner", zh: "社會安全號碼" }, value: "" }] });
  const out = check(f, undefined, { docPaths: new Set() });
  assert(out.some((p) => p.kind === "secret"), "a box named OwnerSSN1");
  assert(!out.some((p) => p.kind === "missing" && p.en.startsWith("Owner is empty")), "an empty SSN box is left for the signer");
});

// The founder, Dec 10: cut the overhead per license "without breaking anything". A form's filings wait for Placetta's
// check for its first FILER_TWO_KEY self-filings, or until the team's last three checks of it passed as they were.
Deno.test("Placetta's check ends after three clean checks in a row, and a take-over keeps the form in it", () => {
  const ok = { agent_log: [{ en: "", zh: "", kind: "two_key_ok" }] }, took = { agent_log: [{ en: "", zh: "", kind: "two_key_ok" }, { en: "", zh: "", kind: "take_over" }] };
  const other = { agent_log: [{ en: "", zh: "", kind: "submit" }] };
  assertEquals(TWO_KEY_CLEAN, 3);
  assertEquals(reviewDue(0, 10, []), true, "a new form waits");
  assertEquals(reviewDue(2, 10, [ok, ok]), true, "two clean checks aren't enough");
  assertEquals(reviewDue(3, 10, [ok, other, ok, ok]), false, "three clean checks graduate it; filings that weren't checked don't count either way");
  assertEquals(reviewDue(3, 10, [ok, ok, took]), true, "a take-over among the last three keeps it in the check");
  assertEquals(reviewDue(4, 10, [ok, ok, ok, took]), false, "three clean checks after a take-over graduate it");
  assertEquals(reviewDue(10, 10, [took]), false, "the cap still ends it");
  assertEquals(reviewDue(0, 0, []), false, "a cap of 0 means no check");
  assertEquals(reviewDue(3, 10, [{ ...ok, status: "accepted" }, { ...ok, status: "submitted" }, { ...ok, status: "rejected" }]), true, "an approved filing the agency rejected isn't a clean check");
  assertEquals(reviewDue(3, 10, [{ ...ok, status: "needs_info" }, ok, ok]), true, "nor one the agency asked more about");
  assertEquals(reviewDue(4, 10, [{ ...ok, status: "accepted" }, ok, { ...ok, status: "submitted" }, { ...ok, status: "rejected" }]), false, "three kept checks after a returned one graduate it");
});

// "I'll send it now" (2026-12-26): of the forms a specialist files by hand, the owner may take one back until somebody starts
Deno.test("I'll send it now: only while a specialist has it and nobody has started, and the copy goes to its owner", () => {
  const glove = [{ en: "", zh: "", kind: "white_glove", at: "2026-12-26T18:00:00Z" }] as Filing["agent_log"];
  const h = (over: Partial<Filing> = {}) => mineNow(filing({}, { channel: "team", agent_state: "handoff", agent_log: glove, ...over }));
  assert(h(), "waiting for a specialist: the owner may send it");
  assert(!h({ status: "in_progress" }), "a specialist started: it is theirs");
  assert(!h({ status: "submitted" }) && !h({ status: "canceled" }) && !h({ status: "accepted" }), "sent, canceled or decided");
  assert(!h({ submit_clicked_at: "2026-12-26T18:05:00Z" }), "something may have reached the agency already");
  assert(!h({ agent_state: "needs_you" }) && !h({ agent_state: "running" }) && !h({ agent_state: null }), "with its owner, with Odelia, or not picked up yet");
  // a hand-off that isn't a specialist's (an agent's own signed pages, a failed site) is no longer waiting for one
  assert(!h({ agent_log: [...glove, { en: "", zh: "", kind: "as_agent", at: "2026-12-26T18:06:00Z" }] as Filing["agent_log"] }), "sent as their agent");
  assert(!h({ agent_log: [] }));
  // the packet says it was their choice, in both languages, and never that Placetta couldn't
  const page = "https://www.phila.gov/services/permits-violations-licenses/get-a-license/";
  const p = handoffPacket(filing({ source: { label: "phila.gov", url: page } }, { channel: "team", agent_state: "handoff", agent_log: glove }), undefined, MINE);
  assert(p.en.includes(MINE.en) && p.zh.includes(MINE.zh), "why, in their words");
  // 849 forms had no destination of their own here, so the owner's card opened nothing and the packet said to ask the office
  assert(p.link === page && p.en.includes(page) && p.lines.some((l) => l.includes(page)) && !p.lines.some((l) => /Ask the agency's office/.test(l)), "and the agency's page to send it on");
  assert(handoffPacket(filing({ source: { url: "http://x.gov/a" } }), undefined, MINE).link === null && handoffPacket(filing({ source: { url: "javascript:alert(1)" } }), undefined, MINE).link === null, "only ever an https page");
});
