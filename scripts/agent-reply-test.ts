// A reply card with files, approved with no mailbox connected (src/agentReply.ts): it goes from Odelia's address as the
// business's agent when the filing it answers is live, carrying each file by its stored path, and the owner hears where
// it goes and for how long Undo lasts; otherwise the card stays with why. The server's own check (only back to the
// agency's own address that wrote about the filing, only this workspace's Documents) is supabase/functions/file/reply_test.ts.
// Run from scripts/agent-test.ts.
import { replyBody, replyFiling, replyRefused, replySaid } from "../src/agentReply";
import { B } from "../src/bi";
import type { Approval } from "../src/model";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;

export function agentReplyTests(ok: Ok, eq: Eq) {
  const card = { id: "ap-1", app: "app-floor", title: B("Reply to the Planning Division", "回复规划处"), files: ["d1"],
    data: [{ id: "to", value: " permits@sanjoseca.gov " }, { id: "subject", value: "Re: Missing floor plan" }, { id: "msg", value: "Attached is the floor plan." }] } as unknown as Approval;
  const filings = [
    { id: "f-old", app_id: "app-floor", status: "canceled", updated_at: "2026-12-16T10:00:00Z" },
    { id: "f-new", app_id: "app-floor", status: "needs_info", updated_at: "2026-12-15T10:00:00Z" },
    { id: "f-other", app_id: "app-other", status: "needs_info", updated_at: "2026-12-16T11:00:00Z" },
  ];
  eq(replyFiling(card, filings), "f-new", "agent reply: the live filing for the card's application, never a stopped one or another's");
  eq(replyFiling({ app: undefined }, filings), null, "agent reply: a card that names no application has no filing to answer");
  eq(replyFiling(card, filings.filter(f => f.id !== "f-new")), null, "agent reply: only stopped filings: none");

  const body = replyBody(card, [{ path: "ws/docs/floor.pdf" }]);
  eq(body, { to: "permits@sanjoseca.gov", subject: "Re: Missing floor plan", body: "Attached is the floor plan.", paths: ["ws/docs/floor.pdf"], card: "ap-1" }, "agent reply: the card's own words as approved, files by stored path");
  const named = { ...card, data: [{ id: "to", value: "Planning Division <permits@sanjoseca.gov>" }, ...card.data!.slice(1)] } as Approval;
  eq(replyBody(named, [{ path: "p" }])?.to, "permits@sanjoseca.gov", "agent reply: the address out of a named To line");
  const two = { ...card, data: [{ id: "to", value: "a@sanjoseca.gov, b@sanjoseca.gov" }, ...card.data!.slice(1)] } as Approval;
  eq(replyBody(two, [{ path: "p" }])?.to, "a@sanjoseca.gov, b@sanjoseca.gov", "agent reply: two addresses go as written, for the server to refuse");
  eq(replyBody(card, [{ path: "ws/docs/floor.pdf" }, { path: undefined }]), null, "agent reply: a file with no stored copy can't go from the server");
  eq(replyBody(card, []), null, "agent reply: no files is the ordinary path");
  eq(replyBody({ ...card, data: card.data!.filter(f => f.id !== "subject") }, [{ path: "p" }])?.subject, "Reply to the Planning Division", "agent reply: no subject line takes the card's title");

  const said = replySaid({ to: "permits@sanjoseca.gov", minutes: 10, files: 1, queued: true });
  ok(/as your agent/.test(said.en) && /10 minutes/.test(said.en) && /undo/i.test(said.en) && /permits@sanjoseca\.gov/.test(said.en), "agent reply: says from whose address, to whom and how long Undo lasts", said.en);
  ok(/代理人/.test(said.zh) && /10 分钟/.test(said.zh) && /撤销/.test(said.zh), "agent reply: and in Chinese", said.zh);
  ok(/2 files/.test(replySaid({ to: "a@b.gov", minutes: 10, files: 2, queued: true }).en), "agent reply: counts the files");
  ok(/already on its way/.test(replySaid({ to: "a@b.gov", minutes: 10, files: 1, queued: false }).en), "agent reply: a second tap on the same card isn't a second send");
  const no = replyRefused(B("Odelia sends as your agent only to the agency's own address.", "只回复机构本身的邮箱。"), ["Floor plan.pdf"]);
  ok(/agency's own address/.test(no.en) && /Connect your email in Settings/.test(no.en) && /Nothing was sent/.test(no.en), "agent reply: a refusal says why, then the mailbox path", no.en);
  ok(!/Odelia sends/.test(replyRefused(null, ["x.pdf"]).en), "agent reply: with no reason, only the mailbox path");
  for (const t of [said, no]) for (const s of [t.en, t.zh]) ok(!/[—•·]/.test(s), "agent reply: no em dash or dots in what she says", s);
}
