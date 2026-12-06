// Every page of the app is opened by the fit check (scripts/fit-check.mjs). Finances shipped with clipped text, an icon
// pulled off its tile's center and a button under the chatbar on a phone, because the check's page list was kept by
// hand and never had it (docs/LESSONS.md, 2026-12-05). This reads the app's own address table (src/route.ts) and the
// check's list as text, so a new page fails here until the check opens it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const route = readFileSync(new URL("../src/route.ts", import.meta.url), "utf8");
const fit = readFileSync(new URL("./fit-check.mjs", import.meta.url), "utf8");

/** Views the check doesn't open as one page, with the reason. */
const APART = { queue: "staff only: the sample workspace has no staff", settings: "opened tab by tab (SETTINGS)" };

test("every view's address is opened by the fit check", () => {
  const slug = /const SLUG: Record<View, string> = \{([^}]*)\}/.exec(route);
  assert.ok(slug, "src/route.ts has no SLUG table");
  const views = [...slug[1].matchAll(/(\w+):\s*"([^"]*)"/g)].map(m => ({ view: m[1], path: m[2] }));
  assert.ok(views.length >= 8, "read too few views: " + views.length);

  const pages = /const PAGES = \[([\s\S]*?)\];/.exec(fit);
  assert.ok(pages, "scripts/fit-check.mjs has no PAGES list");
  const opened = new Set([...pages[1].matchAll(/\[\s*"[^"]+",\s*"([^"]*)"\s*\]/g)].map(m => m[1]));
  // states that open a page through a helper of their own, as Finances' steps do (the step is set first)
  for (const m of fit.matchAll(/await open\(p, "([^"]+)"\)/g)) opened.add(m[1]);

  const missing = views.filter(v => !(v.view in APART) && !opened.has(v.path));
  assert.deepEqual(missing, [], "views the fit check never opens: " + missing.map(v => `${v.view} (/${v.path})`).join(", "));
});

test("each step of Finances is a state of its own", () => {
  const steps = /\.\.\.\[([^\]]*)\]\.map\(st => \(\{ name: "finances-" \+ st/.exec(fit);
  assert.ok(steps, "the fit check has no finances-<step> states");
  for (const s of ["intro", "goals", "link", "home"]) assert.ok(steps[1].includes(`"${s}"`), `no finances-${s} state`);
});

// Connections listed Square, Slack, Gmail, Google Drive and Dropbox two or three times, once per way in (docs/LESSONS.md,
// 2026-12-06). The directory (src/Settings.tsx DIRECTORY) names each app once, and each way in belongs to one app.
test("Connections names each app once, and each way in under one app", () => {
  const settings = readFileSync(new URL("../src/Settings.tsx", import.meta.url), "utf8");
  const dir = /const DIRECTORY: [^=]*= \[([\s\S]*?)\n\];/.exec(settings);
  assert.ok(dir, "src/Settings.tsx has no DIRECTORY");
  const apps = [...dir[1].matchAll(/\{ id: "([^"]+)", name: "([^"]+)"[^\n]*ways: \[([^\]]*)\]/g)].map(m => ({ id: m[1], name: m[2], ways: [...m[3].matchAll(/(nat|viaHook|viaBot|viaMcp)\("([^"]+)"\)|k: "feed"/g)].map(w => w[0]) }));
  assert.ok(apps.length >= 30, "read too few apps: " + apps.length);
  const twice = (xs) => xs.filter((x, i) => xs.indexOf(x) !== i);
  assert.deepEqual(twice(apps.map(a => a.id)), [], "an app id listed twice");
  assert.deepEqual(twice(apps.map(a => a.name.toLowerCase())), [], "an app named twice");
  assert.deepEqual(twice(apps.flatMap(a => a.ways)), [], "a way in under two apps");
  assert.ok(apps.every(a => a.ways.length > 0), "an app with no way in");
});

test("Gmail and the calendars work today while their sign-in waits on Google and Microsoft", () => {
  // LESSONS 2026-12-06 "Gmail and the calendars said Opens soon while a way that works today was there"
  const settings = readFileSync(new URL("../src/Settings.tsx", import.meta.url), "utf8");
  const presets = readFileSync(new URL("../src/mailboxPresets.ts", import.meta.url), "utf8");
  // Gmail by an app password: Google's own hosts on SSL ports, picked by a gmail.com address
  assert.match(presets, /MAILBOX_PROVIDERS = \[[^\]]*"gmail"/);
  assert.match(presets, /gmail: \{[\s\S]*?smtp: \{ host: "smtp\.gmail\.com", port: 465 \}, imap: \{ host: "imap\.gmail\.com", port: 993 \}[\s\S]*?domains: \["gmail\.com"/);
  // the rows: while nothing else is open, Gmail offers its app password and each calendar its private link
  assert.match(settings, /a\.id === "gmail" && closed && !box\) right = <Btn[^\n]*setMb\(\{ provider: "gmail"/);
  assert.match(settings, /\(a\.id === "gcal" \|\| a\.id === "outlook_cal"\) && closed\) right = <Btn[^\n]*copyFeed\(/);
});
