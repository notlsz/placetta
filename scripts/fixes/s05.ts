/* Fixed bugs from 2026-12-02 to 2026-12-04 of the git history, each as a property: the rule the fix made, checked on generated inputs. Catalog: docs/FIXES-TESTS.md. */
import { forAll, forEvery, int, pick, digits, words, type R } from "./prop";
import { modelSpan, totals, type Span } from "../../src/trace";
import { MAJOR, majorAnswer } from "../../src/licenses";
import { proofCurrent } from "../../src/plan/ask";
import { appOriginsSetting } from "../../supabase/functions/_shared/public_url.ts";
import { preflight } from "../../src/smart";
import { normalizeState, setAside } from "../../src/core";
import { B, same, type Application, type Approval, type Workspace } from "../../src/model";
import { NEVER_RENEWS, renewalCycle } from "../../src/renewal";
import { scheduleRenewals } from "../../src/finish";
import { FORMS } from "../../src/forms/registry";
import { ownWords, placeLabel } from "../../src/plan/line";
import { intakeQuestions } from "../../src/plan/intake";
import { storageName } from "../../src/storageKey";
import { KINDS, MAX_BYTES, refusal, typeFor } from "../../src/upload";
import { readPasted } from "../../src/intakeParse";
import { pairServerTools } from "../../src/serverTools";
import { previewPlan } from "../../src/plan/preview";
import { foldUpdates, standingNotice } from "../../src/notice";
import { stageOf as filingStage } from "../../src/jobs";
import { stageOf as leadStage, type Lead } from "../../src/leadgen/leads";
import { startRenewals } from "../../src/start";
import { WORLD_COUNTRIES } from "../../src/visas/countries";
import { nationalityIn, visaAnswer, VISA_COUNTRIES, VISIT_COUNTRIES } from "../../src/visas";
import { instantLane } from "../../src/instantLane";
import { mustStop, type Control, type PageState } from "../../worker/filer/src/guards.ts";
import { envFrom, selfFileScope, type Filing } from "../../supabase/functions/file/logic.ts";
import { DEST } from "../../supabase/functions/file/destinations.ts";
import { decodeWords, parseMessage } from "../../supabase/functions/integrations/mailbox.ts";
import { __plansForRecording } from "../../src/agent";
import { SAMPLE } from "../../src/model";

// A fixed day, so an answer that rests on a sentence's read date is the same on every run and every clock.
const T = "2026-12-10";
const shuffle = <X,>(r: R, xs: readonly X[]): X[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const addDays = (d: string, n: number) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const ISO = /\b\d{4}-\d{2}-\d{2}\b/;
const ws = (o: Partial<Workspace> = {}): Workspace => ({ ...normalizeState("Golden Ox", {}), ...o }) as Workspace;
const app = (id: string, o: Partial<Application> = {}): Application => ({ id, name: same(id), agency: same("Agency"), level: "city", status: "needs", fees: [], est: same("about 2 weeks"), source: { label: "x", url: "https://x.gov" }, fields: [], checklist: [], ...o }) as Application;

// 2026-12-02 01617e1bf: a model call's web searches were not counted, so a weekly check that searched four times read as "0 tools"
await forAll("trace: every web search a model call reports is counted in its span and in the run's totals", r => {
  const k = int(r, 0, 8);
  return Array.from({ length: k }, (_, i) => {
    if (r() < 0.25) return { kind: "tool" as const, at: i * 10 };
    const odd = r() < 0.2;
    const n = odd ? pick(r, [-3, NaN, "two", null, undefined, 0, Infinity]) : int(r, 0, 40);
    const usage = r() < 0.1 ? undefined : { input_tokens: int(r, 0, 5000), output_tokens: int(r, 0, 900), server_tool_use: { web_search_requests: n } };
    return { kind: "model" as const, at: i * 10, usage, n, odd };
  });
}, calls => {
  const spans: Span[] = calls.map(c => (c.kind === "tool" ? { k: "tool", n: "save_fact", at: c.at, ms: 5 } : modelSpan("plan", c.at, 900, { usage: c.usage, model: "m", usd: 0.01 })) as Span);
  const want = (c: (typeof calls)[number]) => (c.kind === "model" && c.usage && !c.odd ? c.n as number : 0);
  for (let i = 0; i < calls.length; i++) {
    const s = spans[i], w = want(calls[i]);
    if ((s.sr ?? 0) !== w) return `call ${i} reported ${String(calls[i].kind === "model" ? calls[i].n : "-")} searches, its span says ${s.sr}`;
  }
  const total = calls.reduce((a, c) => a + want(c), 0), t = totals(spans) as { searches?: number };
  return t.searches === total || `the totals say ${t.searches} searches, the calls made ${total}`;
});

// 2026-12-02 a2e64f7a8: an answer naming two or three licences gave only the first one's own facts (documents, time limits); the others' were dropped
{
  const IN: Record<string, string> = { US: "", HK: " in Hong Kong", MO: " in Macau", CN: " in mainland China", GB: " in the UK", CA: " in Canada", FR: " in France" };
  const byPlace = new Map<string, typeof MAJOR>();
  for (const m of MAJOR) if (!m.state) byPlace.set(m.country, [...(byPlace.get(m.country) ?? []), m]);
  const qs: string[] = [];
  for (const [c, ms] of byPlace) for (const a of ms) for (const b of ms) if (a !== b) {
    qs.push(`What do I need for the ${a.short} and the ${b.short}${IN[c] ?? ""}?`);
    for (const d of ms) if (d !== a && d !== b && (a.more?.length || b.more?.length || d.more?.length)) qs.push(`Do I need the ${d.short}, the ${a.short} or the ${b.short}${IN[c] ?? ""}?`);
  }
  const current = (p: { read: string; quote: string }) => !!proofCurrent(p, T);
  // in whatever order the library lists them: each question is asked with the library as written and reversed
  const asked = qs.flatMap(q => [{ q, reversed: false }, { q, reversed: true }]);
  const answer = (q: string, reversed: boolean) => {
    if (!reversed) return majorAnswer(q, { today: T });
    MAJOR.reverse();
    try { return majorAnswer(q, { today: T }); } finally { MAJOR.reverse(); }
  };
  await forEvery("licences: every licence an answer names comes with its own current facts and their sources, not only the first one's, in whatever order the library lists them", asked, ({ q, reversed }) => {
    const a = answer(q, reversed);
    if (!a) return true;
    for (const x of MAJOR) {
      if (x.state || x.country !== a.license.country || !a.text.en.includes(`${x.short}: `)) continue;
      for (const y of (x.more ?? []).filter(y => current(y.proof))) {
        if (!a.text.en.includes(y.text.en)) return `${x.short} is named, but its fact "${y.text.en.slice(0, 60)}" is not said`;
        if (!a.sources.some(s => s.quote === y.proof.quote)) return `${x.short}'s fact "${y.text.en.slice(0, 60)}" is said without its source`;
      }
    }
    return true;
  });
}

// 2026-12-02 cbbbec6d0: production's APP_ORIGINS still began with placetta.vercel.app, so sign-in returns and email links went to the old address and a return from www.placetta.com was refused
{
  const OURS = ["https://www.placetta.com", "https://placetta.com"];
  const OTHER = ["https://placetta.vercel.app", "https://preview-123.vercel.app", "http://localhost:5173", "https://app.example.org", "https://staging.placetta.com"];
  await forAll("origins: on production Placetta's own two origins come first and every origin the setting lists stays allowed; elsewhere the setting is read as written", r => {
    const list = shuffle(r, [...OTHER, ...OURS]).slice(0, int(r, 0, 6)).map(o => pick(r, ["", " ", "  "]) + o + pick(r, ["", "/", "//"]) + pick(r, ["", " "]));
    const raw = list.join(pick(r, [",", ", ", " ,"])) + pick(r, ["", ",", ", ,"]);
    const prod = r() < 0.6;
    return { raw, prod, url: prod ? pick(r, ["https://esquxzcfsylffuijvzec.supabase.co", "https://esquxzcfsylffuijvzec.supabase.co/"]) : pick(r, ["https://abcdefghijklmnopqrst.supabase.co", "http://127.0.0.1:54321", ""]) };
  }, ({ raw, prod, url }) => {
    const env = (k: string) => (k === "APP_ORIGINS" ? raw : k === "SUPABASE_URL" ? url : undefined);
    const listed = raw.split(",").map(s => s.trim().replace(/\/+$/, "")).filter(Boolean);
    const out = appOriginsSetting(env).split(",").filter(Boolean);
    if (!prod) return out.join(",") === listed.join(",") || `a project other than production got ${out.join(",")} for ${listed.join(",")}`;
    if (new Set(out.slice(0, 2)).size !== 2 || !out.slice(0, 2).every(o => OURS.includes(o))) return `production's first two origins are ${out.slice(0, 2).join(", ")}`;
    if (listed.some(o => !out.includes(o))) return `an origin the setting lists was dropped: ${listed.filter(o => !out.includes(o)).join(", ")}`;
    return out.length === new Set(out).size || `an origin is listed twice: ${out.join(",")}`;
  });
}

// 2026-12-03 c0291db24: "Project address and ZIP code" was checked as a bare ZIP, so a whole address with its ZIP was refused as "A ZIP code is 5 digits"
{
  const ADDRESS = ["Project address", "Street address", "Business location", "Store address", "Mailing address", "Site address", "Project Identification: Project address (San Jose, CA)", "Location"];
  const ZIP = [" and ZIP code", " and ZIP", " and zip code", ", city, state and ZIP", " and postal code"];
  await forAll("preflight: a line that asks for an address and its ZIP takes the whole address when a ZIP is in it", r => {
    const label = pick(r, ["", "Line 3: ", "2a: "]) + pick(r, ADDRESS) + pick(r, ZIP);
    const zip = digits(r, 5).replace(/^0/, "9") + (r() < 0.3 ? "-" + digits(r, 4) : "");
    const value = `${int(r, 1, 9999)} ${pick(r, ["Main", "N 1st", "Story", "Market", "El Camino Real"])} ${pick(r, ["St", "Ave", "Rd", "Blvd"])}${r() < 0.4 ? ` Suite ${int(r, 1, 400)}` : ""}, ${pick(r, ["San Jose", "Fremont", "Los Angeles", "Austin"])}, ${pick(r, ["CA", "TX", "NY"])} ${zip}`;
    return { label, value };
  }, ({ label, value }) => {
    const a = app("a1", { fields: [{ id: "addr", label: same(label), value }, { id: "zip", label: same("ZIP code"), value }] });
    const ap: Approval = { id: "ap-a1", kind: "file", app: "a1", title: same("File"), does: [], action: same("Approve") } as Approval;
    const p = preflight(ws({ apps: [a] }), ap, T);
    const onAddr = [...p.errors, ...p.warnings].filter(c => c.field === "addr");
    if (onAddr.length) return `"${label}" refused "${value}": ${onAddr.map(c => c.text?.en ?? JSON.stringify(c)).join("; ")}`;
    // a line that asks for the ZIP alone still wants five digits, not an address
    return p.errors.some(c => c.field === "zip") || `a ZIP-only line took the whole address "${value}"`;
  });
}

// 2026-12-03 11828c023: "Expires 5 years from the date it is issued" read as no cycle, so an approved licence had nothing watching its expiry
{
  const NUM: [string, number][] = [...Array.from({ length: 10 }, (_, i) => [String(i + 1), i + 1] as [string, number]), ["one", 1], ["two", 2], ["three", 3], ["four", 4], ["five", 5], ["ten", 10]];
  const cases = NUM.flatMap(([w, n]) => ["the date it is issued", "the date of issue", "the date of issuance"].flatMap(tail =>
    ["", ".", "。"].flatMap(end => [`Expires ${w} year${n === 1 ? "" : "s"} from ${tail}${end}`, `expires  ${w} ${n === 1 ? "year" : "years"} from ${tail.toUpperCase()}${end}`].map(t => ({ t, n })))));
  await forEvery("renewals: \"expires N years from the date it is issued\" is a cycle of N years, in digits or words, any case or ending", cases, ({ t, n }) => {
    const c = renewalCycle(t) as { months?: number } | null;
    return c?.months === 12 * n || `"${t}" read as ${JSON.stringify(c)}`;
  });
}

// 2026-12-03 11828c023: an approved licence whose renewal sentence gives no date (the month the business started, a chosen term) was left with nothing watching it (5 of 69)
{
  // since 2026-12-09 (6bc10bbcd) a licence the agency says never comes back ("valid until canceled") is asked for no
  // date after its approval, so it is left out here by the app's own rule for those words (NEVER_RENEWS)
  const SAYS_NONE = /\b(not|never|no)\b|n't\b|永久|不需要|无需|無需/i;
  const renews = FORMS.filter(f => f.renews?.en && !SAYS_NONE.test(f.renews.en) && !NEVER_RENEWS.test(f.renews.en));
  await forEvery("renewals: an approved licence whose agency says it renews ends with its renewal on Deadlines or an ask for the date printed on it", renews, f => {
    const decided = addDays(T, -3);
    const a = app(`app-${f.id}`, { name: f.title, agency: f.agency, status: "approved", renews: f.renews, filed: { status: "accepted", decided } } as Partial<Application>);
    const w = scheduleRenewals(ws({ apps: [a] }), T);
    const watched = w.deadlines.some(d => d.kind === "renewal" && d.app === a.id && d.date > decided);
    const asked = w.nudges.some(n => n.id.includes(a.id));
    return watched || asked || `${f.id} ("${f.renews!.en}") is approved and nothing watches its renewal`;
  });
}

// 2026-12-03 f41601506: a first line like "在澳門開奶茶店" named the workspace with the whole line, place and all ("澳门在澳門開奶茶店")
{
  const PLACES_ZH = ["澳門", "澳门", "香港", "深圳", "上海", "深圳南山", "上海市"];
  const WHAT_ZH = ["奶茶店", "火锅店", "火鍋店", "面包店", "咖啡店", "茶餐厅", "餐厅", "手机店"];
  const PLACES_EN = ["Hong Kong", "Macau", "Shenzhen", "Shanghai", "Kowloon, Hong Kong", "Flushing, NY", "San Jose, CA"];
  const WHAT_EN = ["restaurant", "milk tea shop", "bakery", "hot pot restaurant", "coffee shop", "nail salon"];
  await forAll("intake: a business's own words never hold the place its first line names", r => {
    if (r() < 0.6) {
      const place = pick(r, PLACES_ZH), what = pick(r, WHAT_ZH);
      return { place, what, line: `${pick(r, ["", "我想", "我要", "打算", "我们准备"])}在${place}${pick(r, ["开", "開", "开一家", "開一間", "开个"])}${what}${pick(r, ["", "。", "！"])}` };
    }
    const place = pick(r, PLACES_EN), what = pick(r, WHAT_EN);
    return { place, what, line: `${pick(r, ["Opening a", "I want to open a", "We're opening a", "A", "My"])} ${what} in ${place}${pick(r, ["", ".", "!"])}` };
  }, ({ place, what, line }) => {
    const own = ownWords(line), first = place.split(",")[0], city = /[\u4e00-\u9fff]/.test(first) ? first.replace(/市$/, "").slice(0, 2) : first;
    if (!own.trim()) return `"${line}" gave no words`;
    if (own.includes(city) || own.toLowerCase().includes(city.toLowerCase())) return `"${line}" is named "${own}", place and all`;
    return own.toLowerCase().includes(what.slice(-2).toLowerCase()) || `"${line}" is named "${own}", which lost "${what}"`;
  });
}

// 2026-12-03 f41601506: a place that is its own region read twice ("Hong Kong, Hong Kong SAR")
await forAll("places: a place that is its own region is said once, and any other place is said as written", r => {
  const name = pick(r, ["Hong Kong", "Macau", "Macao", "Singapore", "Monaco", "Kowloon", "San Jose", "Paris"]) + (r() < 0.2 ? " " + pick(r, ["City", "Town"]) : "");
  const same_ = r() < 0.5;
  const other = pick(r, ["California", "Guangdong", "China", "France", "Texas", "Japan"]);
  return same_ ? { place: `${name},${pick(r, [" ", "  ", ""])}${name}${pick(r, [" SAR", " Special Administrative Region", ""])}`, said: null, name } : { place: `${name}, ${other}`, said: `${name}, ${other}`, name };
}, ({ place, said, name }) => {
  const got = placeLabel(place);
  if (said) return got === said || `"${place}" became "${got}"`;
  return (got.split(name).length - 1 === 1 && got === place.slice(place.indexOf(",") + 1).trim()) || `"${place}" is said as "${got}"`;
});

// 2026-12-03 333dd9299: a business that sells a service (salon, barber, gym, laundromat) was asked four questions about products it doesn't have
await forAll("intake: a business that sells only a service is never asked about making, importing, selling online or children's products", r => {
  const what = pick(r, ["Nail salon", "Hair salon", "Barbershop", "Barber", "Gym", "Fitness studio", "Laundromat", "Dry cleaner", "Massage spa", "Day spa", "Tattoo studio", "Beauty salon", "Waxing studio"]);
  return `${pick(r, ["", "A ", "Our ", "My "])}${r() < 0.5 ? what.toLowerCase() : what}${pick(r, ["", " in San Jose", " in Flushing, NY", " in Austin, TX"])}`;
}, what => {
  const asked = intakeQuestions(what).map(q => q.key).filter(k => ["manufactures", "imports", "online", "children"].includes(k));
  return !asked.length || `"${what}" is asked about ${asked.join(", ")}`;
});

// 2026-12-03 7bfc5530f: a file whose name has Chinese in it could not be uploaded anywhere (storage takes ASCII keys only, "Invalid key")
{
  const PIECES = ["报告", "合同", "營業執照", "Café", "Ünïcödé", "naïve", "📄", "резюме", "رسالة", "  ", "_", "-", "(1)", "v101", "Placetta", "#", "%", "?", "/", ".", "..", "​", "a".repeat(120)];
  await forAll("storage: a key made from any file's name is plain ASCII, never empty, at most 100 characters, keeps its extension, and two names that each lose a character (an accent aside) stay two keys", r => {
    const base = () => Array.from({ length: int(r, 1, 4) }, () => pick(r, PIECES)).join(pick(r, ["", " ", "-"]));
    const ext = pick(r, ["pdf", "PDF", "jpg", "docx", "xlsx", "", "tar.gz", "verylongextension"]);
    const a = base(), b = base();
    return { a: ext ? `${a}.${ext}` : a, b: ext ? `${b}.${ext}` : b, ext };
  }, ({ a, b, ext }) => {
    const ka = storageName(a), kb = storageName(b);
    for (const [n, k] of [[a, ka], [b, kb]]) if (!/^[A-Za-z0-9._-]{1,100}$/.test(k)) return `"${n}" made the key "${k}"`;
    const e = /^[A-Za-z0-9]{1,10}$/.test(ext.split(".").pop()!) ? ext.split(".").pop()!.toLowerCase() : "";
    if (e && a.trim().lastIndexOf(".") > 0 && !ka.endsWith("." + e)) return `"${a}" lost its extension: "${ka}"`;
    // two names that lose different characters on the way stay two keys ("报告.pdf" and "合同.pdf"). An accent folds
    // to its letter (Café is Cafe) and spaces and plain punctuation are dropped on purpose, so those alone can share a key
    const loses = (n: string) => /[^\x20-\x7e]/.test(n.normalize("NFKD").replace(/[\u0300-\u036f]/g, ""));
    return a.trim() === b.trim() || !loses(a) || !loses(b) || ka !== kb || `"${a}" and "${b}" both made "${ka}"`;
  });
}

// 2026-12-03 c463722ec: a file the phone gave no type for was sent as nothing and refused
await forAll("uploads: a file with no type, or a generic one, is stored as what its extension says, and never as a kind the bucket refuses", r => {
  const ext = r() < 0.8 ? pick(r, Object.keys(KINDS)) : pick(r, ["zip", "eml", "exe", "mov", "html", "js", "", "pdf.exe"]);
  const cased = r() < 0.3 ? ext.toUpperCase() : ext;
  return { name: `${pick(r, ["scan", "营业执照", "IMG_2041", "lease (final)"])}${cased ? "." + cased : ""}`, type: pick(r, ["", "", "application/octet-stream", "binary/octet-stream"]), ext };
}, ({ name, type, ext }) => {
  const t = typeFor(name, type), want = KINDS[ext.toLowerCase()] ?? null;
  if (t !== null && !Object.values(KINDS).includes(t)) return `"${name}" would be sent as ${t}, which the bucket refuses`;
  return t === want || `"${name}" with type "${type}" is stored as ${t}, its extension says ${want}`;
});

// 2026-12-03 c463722ec: an .eml, a .zip or an 80 MB file was sent, refused, and the person told "try again"
await forAll("uploads: an empty, too large or unkept file is refused before it is sent, and a kept one of any size up to the limit is not", r => {
  const kind = pick(r, ["ok", "empty", "big", "kind"] as const);
  const ext = kind === "kind" ? pick(r, ["zip", "eml", "exe", "mov", "7z", "key"].filter(e => !(e in KINDS))) : pick(r, Object.keys(KINDS)); // a kind the app keeps today (videos since Dec 5) is never "unkept"
  const size = kind === "empty" ? 0 : kind === "big" ? MAX_BYTES + int(r, 1, 80 * 1048576) : int(r, 1, MAX_BYTES);
  return { kind, file: { name: `file-${digits(r, 3)}.${ext}`, size, type: kind === "kind" ? pick(r, ["", "application/zip", "message/rfc822"]) : "" } };
}, ({ kind, file }) => {
  const why = refusal(file);
  if (kind === "ok") return why === null || `${file.name} (${file.size} bytes) was refused: ${why.en}`;
  if (!why?.en || !why.zh) return `${file.name} (${file.size} bytes) would be sent to be refused`;
  return !/try again/i.test(why.en) || `${file.name} is told to try again, which can't work: ${why.en}`;
});

// 2026-12-03 c463722ec: business facts knew only English shapes, so a Chinese introduction of the business ("公司名称：晴川茶业有限公司") read as nothing new
{
  const LABELS: Record<string, string[]> = {
    legal: ["公司名称", "企业名称", "法定名称", "公司全称", "Legal name", "Company name", "Registered name"],
    owner: ["法定代表人", "负责人", "创始人", "Owner", "Founder", "Legal representative"],
    phone: ["电话", "联系电话", "手机", "Phone", "Telephone"],
    email: ["邮箱", "电子邮箱", "Email", "E-mail"],
    website: ["网站", "官网", "Website"],
    ein: ["税号", "EIN", "联邦税号"],
    address: ["地址", "经营地址", "注册地址", "Business address", "Address"],
  };
  const VALUE: Record<string, (r: R) => string> = {
    legal: r => pick(r, ["晴川茶业有限公司", "Qingchuan Tea LLC", "金牛面馆有限责任公司", "Golden Ox Noodle LLC"]),
    owner: r => pick(r, ["张伟", "李晓红", "Mei Chen", "Wei Zhang"]),
    phone: r => pick(r, [`(408) ${digits(r, 3)}-${digits(r, 4)}`, `+86 138 ${digits(r, 4)} ${digits(r, 4)}`, `408-${digits(r, 3)}-${digits(r, 4)}`]),
    email: r => pick(r, ["hello@qingchuan.com", "owner@golden-ox.co", "mei.chen@example.org"]),
    website: r => pick(r, ["qingchuan.com", "golden-ox.co", "shop.example.org"]),
    ein: r => `${digits(r, 2)}-${digits(r, 7)}`,
    address: r => pick(r, ["上海市静安区南京西路1266号", "88 Story Rd, San Jose, CA 95122", "深圳市南山区科技园路1号"]),
  };
  await forAll("business facts: a line that names what it holds, in English or Chinese, with a colon, a full-width colon or spaces, is read by its label", r => {
    const keys = shuffle(r, Object.keys(LABELS)).slice(0, int(r, 1, 4));
    const want: Record<string, string> = {};
    const lines = keys.map((k, i) => { want[k] = VALUE[k](r); return `${r() < 0.2 ? `${i + 1}. ` : ""}${pick(r, LABELS[k])}${pick(r, ["：", ": ", ":", "  ", "\t"])}${want[k]}`; });
    const noise = Array.from({ length: int(r, 0, 3) }, () => pick(r, ["我们是一家茶饮店。", "Thank you for reading.", "", "关于我们", words(r, 5)]));
    return { text: shuffle(r, [...lines, ...noise]).join(pick(r, ["\n", "\r\n"])), want };
  }, ({ text, want }) => {
    const got = readPasted(text) as Record<string, { value: string } | undefined>;
    for (const [k, v] of Object.entries(want)) if (got[k]?.value !== v) return `${k}: wanted "${v}", read "${got[k]?.value}"`;
    return true;
  });
}

// 2026-12-03 7ac27a4c5: a turn cut off at its token limit while writing tool calls went back with none of them answered, and the model refused every call after it
await forAll("conversation: before every call each tool request has its result right after it and each result its request, however a turn was cut off", r => {
  const msgs: { role: string; content: unknown }[] = [{ role: "user", content: "Open the store in Fremont" }];
  let id = 0;
  const turns = int(r, 1, 6);
  for (let t = 0; t < turns; t++) {
    const calls = Array.from({ length: int(r, 0, 3) }, () => `toolu_${++id}`);
    msgs.push({ role: "assistant", content: [...(r() < 0.7 || !calls.length ? [{ type: "text", text: words(r, 4) }] : []), ...calls.map(c => ({ type: "tool_use", id: c, name: "save_fact", input: {} }))] });
    if (t === turns - 1 && r() < 0.4) break;   // the last turn may end on its calls: nothing follows it yet
    const answered = calls.filter(() => r() < 0.7), stray = r() < 0.2 ? [`toolu_gone_${id}`] : [];
    const results = [...answered, ...stray].map(c => ({ type: "tool_result", tool_use_id: c, content: "ok" }));
    msgs.push({ role: "user", content: results.length && r() < 0.8 ? [...results, ...(r() < 0.3 ? [{ type: "text", text: "go on" }] : [])] : pick(r, ["go on", [{ type: "text", text: "and then?" }]]) });
  }
  return msgs;
}, msgs => {
  const out = pairServerTools(msgs);
  const blocks = (c: unknown) => (Array.isArray(c) ? (c as { type: string; id?: string; tool_use_id?: string }[]) : []);
  for (let i = 0; i < out.length; i++) {
    const m = out[i];
    if (Array.isArray(m.content) && !m.content.length) return `message ${i} was left empty`;
    if (m.role === "assistant" && i < out.length - 1) {
      const answered = new Set(blocks(out[i + 1]?.content).filter(b => b.type === "tool_result").map(b => b.tool_use_id));
      const open = blocks(m.content).filter(b => b.type === "tool_use" && !answered.has(b.id));
      if (open.length) return `message ${i} asks for ${open.map(b => b.id).join(", ")} with no result after it`;
    }
    if (m.role === "user") {
      const asked = new Set(blocks(out[i - 1]?.content).filter(b => b.type === "tool_use").map(b => b.id));
      const stray = blocks(m.content).filter(b => b.type === "tool_result" && !asked.has(b.tool_use_id));
      if (stray.length) return `message ${i} answers ${stray.map(b => b.tool_use_id).join(", ")}, which nothing asked for`;
    }
  }
  return true;
});

// 2026-12-03 fbfa281bf: a bakery in Hong Kong was given the restaurant licence (for food eaten on the premises) instead of FEHD's bakery licence
{
  const HK = ["Hong Kong", "Kowloon, Hong Kong", "香港", "Hong Kong SAR", "Mong Kok, Hong Kong"];
  const BAKES = ["Bakery", "Bakery cafe", "Bread bakery", "Patisserie and bakery", "面包店", "烘焙店", "Bakery in Hong Kong"];
  await forEvery("plan: a business that bakes in Hong Kong gets FEHD's bakery licence, not the restaurant licence for eating in", BAKES.flatMap(w => HK.map(h => [w, h] as const)), ([what, where]) => {
    const ids = previewPlan(what, where, undefined, { today: T }).apps.map(a => a.id);
    return (ids.some(i => /hk-fehd-bakery/.test(i)) && !ids.some(i => /hk-fehd-restaurant/.test(i))) || `${what} in ${where}: ${ids.filter(i => /fehd/.test(i)).join(", ") || "no FEHD licence"}`;
  });

  // 2026-12-03 fbfa281bf: a bar in Hong Kong got no liquor licence ("bar" wasn't read as selling alcohol, and Hong Kong had no liquor licence)
  const LIQUOR = ["Bar", "Wine bar", "Pub", "Cocktail bar", "Sports bar", "酒吧", "Bar and grill", "Rooftop bar"];
  const DRY = ["Juice bar", "Nail bar", "Coffee bar", "Salad bar", "Espresso bar", "Smoothie bar", "Milk tea shop", "Restaurant"];
  await forEvery("plan: a business in Hong Kong that sells liquor gets the Liquor Licensing Board's licence, and a juice, nail or coffee bar does not", [...LIQUOR, ...DRY].flatMap(w => HK.map(h => [w, h] as const)), ([what, where]) => {
    const ids = previewPlan(what, where, undefined, { today: T }).apps.map(a => a.id), liquor = ids.some(i => /hk-llb-liquor/.test(i));
    return liquor === LIQUOR.includes(what) || `${what} in ${where}: ${liquor ? "given" : "no"} liquor licence`;
  });
}

// 2026-12-04 269c8991e: two things waiting 22 days made 44 notices, two every morning keyed by the date
await forAll("notices: the same things waiting are told once, then reminded only on days 3, 10 and 24 and every 30 days after, in any order", r => {
  const keys = Array.from({ length: int(r, 1, 4) }, (_, i) => `approval:ap-${i}-${digits(r, 3)}`);
  return { keys, start: addDays("2026-01-01", int(r, 0, 700)), days: int(r, 1, 220) };
}, ({ keys, start, days }) => {
  const due = (age: number) => age === 0 || [3, 10, 24].includes(age) || (age > 24 && (age - 24) % 30 === 0);
  let first: string | null = null, reminded = 0;
  const seen = new Set<string>();
  for (let d = 0; d < days; d++) {
    const today = addDays(start, d), needs = [...keys].sort(() => (d % 3) - 1).map(k => ({ key: k, title: same(`Approve ${k}`) }));
    const n = standingNotice(needs, [], today, { first, reminded });
    if (!!n !== due(d)) return `day ${d}: ${n ? `told again ("${n.title.en}")` : "nothing said"}, when ${due(d) ? "a notice was due" : "nothing was due"}`;
    if (!n) continue;
    if (seen.has(n.dedupe)) return `day ${d}: the same notice key again (${n.dedupe})`;
    seen.add(n.dedupe);
    if (!first) first = today; else reminded = Number(/:r(\d+)$/.exec(n.dedupe)?.[1] ?? reminded + 1);
  }
  return true;
});

// 2026-12-04 269c8991e: the Updates page listed every morning's "waiting on you" notice, and a Monday "all clear" beside them
await forAll("updates: a notice that only says something is waiting, and a Monday all clear, are never listed, and the same words twice show once", r => {
  const kinds = [
    () => ({ key: `needs:${digits(r, 8)}`, title: same(`${int(r, 1, 4)} things need you`) }),
    () => ({ key: `approvals:2026-11-${int(r, 10, 30)}`, title: same("2 things waiting for your approval") }),
    () => ({ key: `morning:2026-11-${int(r, 10, 30)}`, title: same("2 things need you today") }),
    () => ({ key: `week:2026-11-${int(r, 10, 30)}`, title: B("This week: all clear", "本周：一切正常") }),
    () => ({ key: `filing:${digits(r, 2)}`, title: same(pick(r, ["The county approved the sign permit", "Seller's permit filed", "The plan check came back"])) }),
  ];
  return Array.from({ length: int(r, 0, 14) }, (_, i) => ({ id: `u${i}`, at: `2026-11-${String(int(r, 10, 30)).padStart(2, "0")}T0${int(r, 0, 9)}:00:00Z`, read: r() < 0.5, ...pick(r, kinds)() }));
}, items => {
  const out = foldUpdates(items);
  const bad = out.find(u => /^(needs|approvals|morning):/.test(u.key ?? "") || /all clear/.test(u.title.en));
  if (bad) return `listed: "${bad.title.en}" (${bad.key})`;
  const words_ = out.map(u => u.title.en + "\n" + (u.body?.en ?? ""));
  if (new Set(words_).size !== words_.length) return "the same words are listed twice";
  const kept = items.filter(u => /^filing:/.test(u.key));
  const times = out.reduce((a, u) => a + (u.times ?? 1), 0);
  return times === kept.length || `${kept.length} notices of news, ${times} counted on the page`;
});

// 2026-12-04 76be580c6: a card the owner declined went with the approved ones, so a declined filing read as filed and a declined lead as contacted
await forAll("approvals: a card the owner sets aside leaves the open approvals, is kept as not sent, and never reads as filed or as a contact made", r => {
  const apps = Array.from({ length: int(r, 1, 4) }, (_, i) => app(`app-${i}`));
  const approvals = apps.flatMap((a, i) => (r() < 0.8 ? [{ id: `ap-file-${i}`, kind: "file", app: a.id, title: same(`File ${a.id}`), does: [], action: same("Approve & file") } as Approval] : []))
    .concat(Array.from({ length: int(r, 0, 3) }, (_, i) => ({ id: `ap-msg-${i}`, kind: "send", title: same(`Message ${i}`), does: [], action: same("Approve & send") } as Approval)));
  if (!approvals.length) approvals.push({ id: "ap-msg-9", kind: "send", title: same("Message 9"), does: [], action: same("Approve & send") } as Approval);
  return { apps, approvals, pick: pick(r, approvals).id, why: pick(r, ["Not needed", "Don't do this", "不需要"]) };
}, ({ apps, approvals, pick: id, why }) => {
  const w = setAside(id, same(why))(ws({ apps, approvals }));
  if (w.approvals.some(a => a.id === id)) return `${id} is still open`;
  const kept = w.closed.find(a => a.id === id);
  if (!kept?.withdrawn) return `${id} is closed as if approved`;
  const card = approvals.find(a => a.id === id)!;
  if (card.kind === "file") {
    const s = filingStage(w, w.apps.find(a => a.id === card.app)!);
    if (s !== "none") return `${card.app} reads as "${s}" after its filing card was set aside`;
  }
  const lead = { id: "lead-1", stage: "drafted", approval: id } as unknown as Lead;
  return leadStage(lead, w) === "found" || `a lead whose draft was set aside reads as "${leadStage(lead, w)}"`;
});

// 2026-12-04 9372055da: the renewal pick's next step said "Renews 2026-12-23." with the date as the database writes it
await forAll("renewals: a renewal started from the runway says its date in words, in both languages, never as 2026-12-23", r => {
  const date = addDays(T, int(r, -80, 90));
  return { date, id: `lic-${digits(r, 3)}` };
}, ({ date, id }) => {
  const a = app(id, { status: "approved", name: B("Sign permit", "招牌许可"), fields: [{ id: "f1", label: same("Business name"), value: "Golden Ox" }] });
  const w = ws({ apps: [a], deadlines: [{ id: `renew-${id}`, date, kind: "renewal", app: id, title: B("Renew the sign permit", "续办招牌许可") } as Workspace["deadlines"][number]] });
  const { ws: w2, apps: made } = startRenewals(w, [`renew-${id}`, ...w.deadlines.map(d => d.id)], T);
  if (!made.length) { const ids = w.deadlines.map(d => d.id); return `nothing started for ${date} (${ids.join(",")})`; }
  const next = w2.apps.find(x => x.id === made[0])!.next!;
  const [y, m, d] = date.split("-").map(Number);
  if (ISO.test(next.en) || ISO.test(next.zh)) return `the next step says "${next.en}" / "${next.zh}"`;
  return (next.en.includes(String(y)) && next.zh.includes(`${y}年${m}月${d}日`)) || `the next step names another day: "${next.en}" / "${next.zh}"`;
});

// 2026-12-04 1a3ab126c: "我是X公民" read no passport for most countries
await forEvery("visa: a passport said in Chinese (我是X公民, 持X护照) is read as that country, for every country with a plain Chinese name", WORLD_COUNTRIES.filter(c => /^[一-鿿]+$/.test(c.zh) && c.code !== "JP").flatMap(c => [`我是${c.zh}公民，去日本出差需要签证吗？`, `持${c.zh}护照的员工去日本需要什么签证？`].map(q => [c.code, q] as const)), ([code, q]) => {
  const n = nationalityIn(q);
  return n.code === code || `"${q}" read the passport as ${n.code}`;
});

// 2026-12-04 1a3ab126c: "Georgia" alone was answered as one of the two (the US state or the country) without saying which
{
  const QS = ["Which work visa does an engineer need to work in {G}?", "Do I need a visa for a business trip to {G}?", "What visa does our new hire need in {G}?", "Which visa for a business trip to {G}?"];
  await forEvery("visa: \"Georgia\" alone is answered as both the US state and the country, and a question that says which is answered as that one", QS.flatMap(q => ["Georgia", "georgia"].map(g => q.replace("{G}", g))), q => {
    const both = visaAnswer(q, { today: T }), us = visaAnswer(q.replace(/georgia/i, "Atlanta, GA"), { today: T }), ge = visaAnswer(q.replace(/georgia/i, "Tbilisi, Georgia"), { today: T });
    if (!both || !us || !ge) return `no answer for "${q}"`;
    if (!both.text.en.includes(us.texts[0].en) || !both.text.en.includes(ge.texts[0].en)) return `"${q}" answered only one: ${both.text.en.slice(0, 80)}`;
    return (!us.text.en.includes(ge.texts[0].en) && us.country === "US" && ge.country === "GE") || `naming Atlanta or Tbilisi still answered both`;
  });
}

// 2026-12-04 1a3ab126c: "I'm a Chinese citizen. Do I need a visa for Japan?" counted as two questions, and "a Hong Kong permanent resident" read as a question about permanent residence, so the library's answer waited on the model
{
  const INTRO = ["I'm a {P} citizen.", "I am a {P} national.", "We're {P} citizens.", "I'm a citizen of {C}.", "I am a {C} passport holder.", "I'm a Hong Kong permanent resident.", "I am a Macau permanent resident.", "As a Hong Kong permanent resident:"];
  const PASS: [string, string][] = [["Chinese", "China"], ["Brazilian", "Brazil"], ["Indian", "India"], ["Kenyan", "Kenya"], ["German", "Germany"], ["Vietnamese", "Vietnam"]];
  const ASK = ["Do I need a visa for a business trip to {D}?", "Which visa for a business trip to {D}?", "Which work visa does an engineer need in {D}?"];
  await forAll("instant lane: a visa question that first says whose passport it is is answered from the library whenever the library answers it", r => {
    const [p, c] = pick(r, PASS), d = pick(r, [...VISIT_COUNTRIES, ...VISA_COUNTRIES].filter(x => x.length === 2 && x !== "EU"));
    const name = WORLD_COUNTRIES.find(x => x.code === d)?.en ?? d;
    return `${pick(r, INTRO).replace("{P}", p).replace("{C}", c)} ${pick(r, ASK).replace("{D}", name)}`;
  }, q => {
    const v = visaAnswer(q, { today: T });
    if (!v || !v.covered || !v.sources.length) return true;
    const lane = instantLane(q, { today: T });
    return lane?.text?.en === v.text.en || `"${q}" waits on the model though the library answers it`;
  }, 300);
}

// 2026-12-04 021824e96: the secret-number guard knew only English, so a French portal's "Numéro de passeport" was filled like any line
{
  const ctl = (label: string): Control => ({ selector: "#l", tag: "input", type: "text", label, name: "", id: "", autocomplete: "", value: "" });
  const page = (controls: Control[]): PageState => ({ url: "https://www.evisa.example.gov/apply", title: "e-Visa", headings: [], controls, buttons: [], links: [], text: "", frames: [], markers: [] });
  const NUMBER = ["Passport number", "Passport No.", "Numéro de passeport", "N° de passeport", "Numéro du passeport", "Número de pasaporte", "Numero di passaporto", "Numero del passaporto", "Reisepass-Nr.", "护照号码", "護照號碼", "旅券番号"];
  const OTHER = ["Surname", "Nom", "Prénom", "Nombre", "Date of birth", "Lieu de naissance", "Profession"];
  await forAll("filer guard: a page that asks for a passport number stops for the applicant, in every language the visa portals use", r => {
    const n = pick(r, NUMBER);
    return shuffle(r, [n, ...shuffle(r, OTHER).slice(0, int(r, 0, 3))]).map(l => (r() < 0.2 ? l.toUpperCase() : l) + pick(r, ["", " *", ":"]));
  }, labels => {
    const s = mustStop(page(labels.map(ctl)));
    return s?.reason === "secret_number" || `${labels.join(" | ")}: ${s ? s.reason : "no stop"}`;
  });

  // 2026-12-04 021824e96: a passport's dates and issuing country were read as its number, and an ID card's expiry as a card's, so the filer stopped on lines that are the applicant's plain data
  const DETAIL = ["Passport expiry date", "Passport issue date", "Passport date of issue", "Passport expiration date", "Passport issuing country", "Passport issuing authority", "Passport type", "Place of issue of passport", "Date d'expiration du passeport", "Date de délivrance du passeport", "Pays de délivrance du passeport", "Lieu de délivrance du passeport", "National ID card expiry date", "ID card issue date", "Travel document expiry date"];
  await forAll("filer guard: a passport's or ID card's dates, country or type are neither its number nor a payment card's, so the filer fills them", r =>
    shuffle(r, [pick(r, DETAIL), ...shuffle(r, OTHER).slice(0, int(r, 0, 3))]).map(l => (r() < 0.2 ? l.toUpperCase() : l) + pick(r, ["", " *", ":"])),
  labels => { const s = mustStop(page(labels.map(ctl))); return s === null || `${labels.join(" | ")}: stopped for ${s.reason}`; });
}

// 2026-12-04 021824e96: a destination marked not ready (a portal nobody had walked past its start page) was switched on by the word "portal"
{
  const filing = (official: string) => ({ id: "f1", workspace_id: "w1", app_id: "a1", title: { en: "x", zh: "x" }, status: "queued", payload: { official }, channel: null, agent_state: null, agent_log: [], handoff_url: null, provider_ref: null, submit_clicked_at: null, attempts: 0, requirements_checked: true, confirmation_number: null, portal_url: null }) as Filing;
  const portals = Object.entries(DEST).filter(([, d]) => !!d.portal);
  await forEvery("filing: the word \"portal\" never switches on a destination that says it isn't ready, only its own id does, and it still switches on every ready portal", portals, ([id, d]) => {
    const word = selfFileScope(filing(id), envFrom(k => (k === "FILER_AGENCIES" ? "portal" : undefined)), d);
    const named = selfFileScope(filing(id), envFrom(k => (k === "FILER_AGENCIES" ? `portal, ${id.toUpperCase()}` : undefined)), d);
    if (named !== "all") return `${id}: listing its own id gave ${named}`;
    return word === (d.notReady ? null : "portal") || `${id}${d.notReady ? " (not ready)" : ""}: the word "portal" gave ${word}`;
  });
}

// 2026-12-04 4a433c91f: the mailbox reader decoded bytes with TextDecoder("latin1"), which is windows-1252, so 8-bit mail and binary parts came back changed
await forAll("mailbox: an 8-bit message's subject, text and attached file come back exactly as they were sent", r => {
  const CH = ["‰", "€", "—", "“", "”", "…", "中", "文", "あ", "é", "ü", "Ω", "😀", "a", " ", "1", "™", "•"];
  const say = (n: number) => Array.from({ length: n }, () => pick(r, CH)).join("");
  const file = Uint8Array.from({ length: int(r, 1, 300) }, () => (r() < 0.5 ? int(r, 0x80, 0x9f) : int(r, 0, 255)));
  return { subject: say(int(r, 1, 20)).trim() || "x", text: say(int(r, 1, 80)), file, name: pick(r, ["scan.bin", "notice.pdf", "data.dat"]) };
}, ({ subject, text, file, name }) => {
  const enc = new TextEncoder(), B_ = "=_b0undary_42";
  // the CRLF line breaks and the boundary are kept out of the file's bytes, so only the bytes themselves can change
  const safe = Uint8Array.from(file, b => (b === 13 || b === 10 || b === 45 ? 0x80 : b));
  const parts = [
    enc.encode(`From: a@agency.gov\r\nSubject: ${subject}\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="${B_}"\r\n\r\n--${B_}\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n`),
    enc.encode(text), enc.encode(`\r\n--${B_}\r\nContent-Type: application/octet-stream; name="${name}"\r\nContent-Disposition: attachment; filename="${name}"\r\nContent-Transfer-Encoding: binary\r\n\r\n`),
    safe, enc.encode(`\r\n--${B_}--\r\n`),
  ];
  const bytes = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0; for (const p of parts) { bytes.set(p, o); o += p.length; }
  const m = parseMessage(bytes, undefined, { keepFiles: true });
  if (decodeWords(m.headers.get("subject") ?? "") !== subject) return `the subject came back as "${decodeWords(m.headers.get("subject") ?? "")}"`;
  if (m.text !== text) return `the text came back as "${m.text.slice(0, 60)}"`;
  const got = m.attachments[0]?.bytes;
  if (!got || got.length !== safe.length || got.some((b, i) => b !== safe[i])) return `the file came back changed (${got?.length} of ${safe.length} bytes)`;
  return true;
});

// 2026-12-03 d5ea69fb7: the sample's licence and visa answers stated their sentences and dropped the sources they rest on
{
  const asks = [
    ...MAJOR.filter(m => !m.state).map(m => `Do I need the ${m.short}${{ US: "", HK: " in Hong Kong", MO: " in Macau", CN: " in mainland China", GB: " in the UK", CA: " in Canada", FR: " in France" }[m.country] ?? ""}?`),
    ...[...new Set([...VISA_COUNTRIES, ...VISIT_COUNTRIES])].filter(c => c !== "EU").flatMap(c => {
      const n = WORLD_COUNTRIES.find(x => x.code === c)?.en ?? c;
      return [`Which work visa does a new hire need in ${n}?`, `Which visa for a business trip to ${n}?`];
    }),
  ];
  await forEvery("sample: a licence or visa answer the sample agent gives carries the sources its sentences rest on", asks, q => {
    const reply = __plansForRecording.plan({ text: q }, { lang: "en", current: SAMPLE }).reply as { text?: { en: string }[]; sources?: { url: string }[] } | undefined;
    const said = (reply?.text ?? []).map(t => t.en).join(" ");
    const lib = majorAnswer(q) ?? visaAnswer(q, { today: new Date().toISOString().slice(0, 10) });
    if (!lib || !lib.texts.length || !lib.sources.length || !said.includes(lib.texts[0].en)) return true;   // not answered from a library's sentences here
    return (!!reply?.sources?.length && lib.sources.every(s => reply.sources!.some(x => x.url === s.url))) || `"${q}" is answered from the library with ${reply?.sources?.length ?? 0} of its ${lib.sources.length} sources`;
  });
}
