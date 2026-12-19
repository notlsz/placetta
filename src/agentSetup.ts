/* Agents set up the business's Placetta account (the founder, 2026-12-19: "Build it", to "Should agents also be able to
   set up the business's Placetta account? The agent would create it and answer the intake questions, and the owner
   would approve by email").
   An agent gives what its person told it (the business, the place, the owner's email, the intake answers, the company's
   details) and Placetta builds the workspace exactly as the app's first screen does (src/plan/start.ts firstWorkspace).
   It waits as a pending plan (a text_starts row, channel "agent") until the owner approves: Placetta emails the owner a
   signed link, the owner signs in with that same address, agrees to the Terms and grants the Filing Authorization, and
   only then does the plan become their workspace (text_start_claim). The agent never gets the link and can't approve,
   sign, file or pay. Pure: the server saves, signs and sends (supabase/functions/_shared/agent_setup.ts). */

import { readStart, type StartLine } from "./plan/line";
import { firstWorkspace, startFacts } from "./plan/start";
import { intakeFromWords, intakeQuestions, type Intake, type IntakeKey } from "./plan/intake";
import { stripState } from "./core";
import { EMAIL, QuoteError } from "./agentQuote";

type Lang = "en" | "zh";
const KEYS: IntakeKey[] = ["employees", "manufactures", "imports", "upholstered", "children", "online", "antimicrobial", "foreignOwned"];
const PLAIN = /[<>{}]/;

function line(business: unknown, place: unknown): StartLine {
  const b = String(business ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  const p = String(place ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  if (!b || !p) throw new QuoteError("business and place are required, like \"Milk tea shop\" and \"Flushing, NY\".");
  if (PLAIN.test(b + p)) throw new QuoteError("Use plain words for the business and the place.");
  const l = readStart(/[㐀-鿿]/.test(b) ? `${p}${b}` : `${b} in ${p}`);
  if (!l) throw new QuoteError(`Couldn't read "${b}" in "${p}". Give the kind of business and a US city with its state, like "Milk tea shop" and "Flushing, NY".`);
  return l;
}

/** The intake questions for this business, for the agent to ask its person before setup_account: only the ones that can
 *  change the plan, and none the business's own words already answer. */
export function agentSetupQuestions(input: { business?: unknown; place?: unknown; lang?: unknown }) {
  const what = String(input.business ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  if (!what || PLAIN.test(what)) throw new QuoteError("business is required, like \"Milk tea shop\".");
  const L: Lang = input.lang === "zh" ? "zh" : "en";
  const known = intakeFromWords(what);
  return {
    business: what,
    questions: intakeQuestions(what).map((q) => ({ key: q.key, question: q.q[L], why: q.hint[L] })),
    already_answered: Object.fromEntries(Object.entries(known)),
    also_ask: L === "zh"
      ? ["店名（招牌上的名字）", "公司是否已成立；已成立的话，法定名称、成立州、是公司（Inc./Corp.）还是有限责任公司（LLC）", "负责人全名", "门店地址", "计划开业日期，或已开业", "负责人的邮箱：快哉把批准链接发到这里"]
      : ["The name on the sign", "Whether the company is formed; if so its legal name, the state it was formed in, and whether it's a corporation or an LLC", "The owner's full name", "The store's address", "When they plan to open, or that it's already open", "The owner's email: Placetta sends the approval link there"],
    next: L === "zh" ? "得到本人同意后，调用 setup_account，并在 answers 中填写上面问题的回答（是/否）。" : "Once your person agrees, call setup_account with these answers (true or false) in answers.",
  };
}

export type SetupInput = {
  business: unknown; place: unknown; owner_email: unknown; agent?: unknown; company?: unknown; legal_name?: unknown;
  company_formed?: unknown; formed_in?: unknown; corporation?: unknown; owner_name?: unknown; address?: unknown;
  opening?: unknown; answers?: unknown; lang?: unknown;
};

const str = (v: unknown, max: number, field: string) => {
  const s = String(v ?? "").trim().replace(/\s+/g, " ");
  if (s.length > max) throw new QuoteError(`${field} is ${max} characters at most.`);
  if (PLAIN.test(s)) throw new QuoteError(`Use plain words for ${field}.`);
  return s;
};

/** Months from today to the opening the agent gave: 0 when it's already open, null when not given. */
export function monthsTo(opening: unknown, today: string): number | null {
  const o = String(opening ?? "").trim().toLowerCase();
  if (!o) return null;
  if (o === "open" || o === "already open" || o === "已开业") return 0;
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(o);
  if (!m) throw new QuoteError("opening is YYYY-MM or YYYY-MM-DD, or \"open\" when the store is already open.");
  const at = Date.UTC(+m[1], +m[2] - 1, m[3] ? +m[3] : 15), now = Date.parse(`${today}T00:00:00Z`);
  if (!Number.isFinite(at) || +m[2] < 1 || +m[2] > 12) throw new QuoteError("opening is YYYY-MM or YYYY-MM-DD.");
  const days = (at - now) / 864e5;
  if (days < -1) throw new QuoteError("opening is in the past. Send \"open\" if the store is already open.");
  if (days > 3 * 365) throw new QuoteError("opening is more than three years away.");
  return Math.max(1, Math.round(days / 30.4));
}

/**
 * The workspace an agent sets up for its person, checked and built, and the answer to give back. Nothing is created
 * here: the server keeps it pending and emails the owner, who approves it by signing in.
 */
export function agentSetup(input: SetupInput, today: string) {
  const l = line(input.business, input.place);
  const L: Lang = input.lang === "zh" ? "zh" : input.lang === "en" ? "en" : l.lang;
  const zh = L === "zh";
  const email = String(input.owner_email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 200) throw new QuoteError("owner_email is required: the owner's own email. Placetta sends the approval link there, and only that address can approve.");
  const agent = str(input.agent, 120, "agent"), brand = str(input.company, 120, "company"), legal = str(input.legal_name, 160, "legal_name");
  const owner = str(input.owner_name, 120, "owner_name"), address = str(input.address, 200, "address"), formedIn = str(input.formed_in, 40, "formed_in");
  const formed = input.company_formed === undefined || input.company_formed === null ? undefined : input.company_formed === true;
  if (input.company_formed !== undefined && input.company_formed !== null && typeof input.company_formed !== "boolean") throw new QuoteError("company_formed is true or false.");
  if (input.corporation !== undefined && input.corporation !== null && typeof input.corporation !== "boolean") throw new QuoteError("corporation is true or false.");
  if (formed === false && legal) throw new QuoteError("legal_name is for a company that's formed. Leave it out, or send company_formed true.");
  const intake: Intake = {};
  if (input.answers !== undefined && input.answers !== null) {
    if (typeof input.answers !== "object" || Array.isArray(input.answers)) throw new QuoteError("answers is an object of true or false answers, like {\"employees\": true}.");
    for (const [k, v] of Object.entries(input.answers as Record<string, unknown>)) {
      if (!KEYS.includes(k as IntakeKey)) throw new QuoteError(`answers has no question "${k.slice(0, 30)}". The keys are ${KEYS.join(", ")}.`);
      if (typeof v !== "boolean") throw new QuoteError(`answers.${k} is true or false.`);
      intake[k as IntakeKey] = v;
    }
  }
  const months = monthsTo(input.opening, today);
  const now = new Date(`${today}T12:00:00Z`);
  const f = firstWorkspace({
    what: l.what, city: l.city, state: l.state, lang: L, now, months: l.open && months === null ? 0 : months,
    ...(brand ? { brand } : {}), ...(legal ? { legal } : {}), ...(formed === false ? { notFormed: true } : {}),
    ...(legal && formedIn ? { formedIn } : {}), ...(typeof input.corporation === "boolean" ? { corp: input.corporation } : {}),
    ...(owner ? { owner } : {}), ...(address ? { address } : {}), intake,
  });
  const facts = startFacts(f, now);
  const asked = intakeQuestions(l.what, { formedAbroad: !!legal && /abroad|outside|foreign|境外/i.test(formedIn) }).map((q) => q.key);
  const open = asked.filter((k) => intake[k] === undefined);
  const where = zh && l.whereZh ? l.whereZh : l.where;
  return {
    row: {
      kind: "setup" as const, what: l.what.slice(0, 80), place: l.where.slice(0, 80), place_zh: l.whereZh ?? null, us_state: l.state,
      name: f.name.slice(0, 120), state: stripState(f.state) as Record<string, unknown>, permits: facts.permits, lang: L,
      owner_email: email, agent: agent || null,
    },
    answer: {
      status: "sent_to_owner",
      business: f.name, what: l.what, place: where, owner_email: email,
      permits: facts.permits,
      first_steps: facts.first.map((s) => ({ name: s.short[L], agency: s.agency[L], fee: s.fee, currency: s.currency })),
      days_to_open: facts.days,
      unanswered: open,
      what_happens_next: zh
        ? ["快哉把批准链接发到负责人的邮箱，7 天内有效。", "负责人用该邮箱登录，同意服务条款并授予申报授权，计划即成为其工作区。", "Odelia 准备每一份申请；每次提交、付款和消息都要负责人批准。", "负责人可以在工作区回答未答的问题。"]
        : ["Placetta emails the approval link to the owner. It works for 7 days.", "The owner signs in with that email, agrees to the Terms and grants the Filing Authorization. Then the plan becomes their workspace.", "Odelia prepares every application. The owner approves each filing, payment and message.", "The owner can answer any question left open in the workspace."],
      a_person_must: zh ? "只有负责人能批准：用收到链接的邮箱登录，同意条款并授予申报授权。代理不能代为完成。" : "Only the owner can approve: they sign in with the email the link went to, agree to the Terms and grant the Filing Authorization. An agent can't do this step for them.",
    },
  };
}

export type AgentSetup = ReturnType<typeof agentSetup>;
