/* Odelia live (extension/live.js), driven with a fake model and a fake page shaped like NYC Online Licensing (Accela
   Citizen Access, where the Food Service Establishment permit is applied for). It checks what the session sends the
   model and what it does to the page: every step passes the bundled rules (extension/policy.js, built from
   supabase/functions/browser-step/policy.ts), the owner's own steps (a secret, a signature, a box that attests, a file, a
   new account, Pay, Submit) are circled and never done, the owner's hands pause her, and the old page leaves her context.
   npm run test:extension-live (builds policy.js first). Exits 1 on any failure. */
import { createLive } from "../extension/live.js";
import * as policy from "../extension/policy.js";

let fails = 0;
const check = (c, what, d = "") => { if (c) console.log("ok   " + what); else { fails++; console.log(`FAIL ${what}${d ? ": " + d : ""}`); } };
const tick = () => new Promise((r) => setTimeout(r, 0));
const settle = async () => { for (let k = 0; k < 20; k++) await tick(); };

const EL = [
  { i: 1, tag: "input", type: "text", label: "Business Name: *", required: true, section: "Business Information" },
  { i: 2, tag: "select", label: "Permit Type: * options: --Select-- | Food Service Establishment (General) | Food Service Establishment (Also Manufactures Frozen Desserts)", required: true },
  { i: 3, tag: "input", type: "text", label: "Social Security Number:" },
  { i: 4, tag: "input", type: "checkbox", label: "I have read and accepted the above terms.", value: "unchecked" },
  { i: 5, tag: "a", label: "Continue Application »", href: "javascript:void(0)" },
  { i: 6, tag: "button", type: "button", label: "Pay Fees" },
  { i: 7, tag: "a", label: "Create an Account", href: "https://a816-hlst.nyc.gov/CitizenAccess/Account/RegisterAccount.aspx" },
  { i: 8, tag: "input", type: "text", label: "Signature of Applicant (type your full name)" },
  { i: 9, tag: "input", type: "checkbox", label: "本人已阅读并同意上述条款", value: "unchecked" },
  { i: 10, tag: "input", type: "file", label: "Upload: Certificate of Authority (Sales Tax)" },
  { i: 11, tag: "input", type: "checkbox", label: "Seating: outdoor café", value: "unchecked" },
];
function world() {
  const state = { url: "https://a816-hlst.nyc.gov/CitizenAccess/Cap/CapEdit.aspx", els: structuredClone(EL), captcha: false, gen: 0 };
  const calls = [], sent = [], said = [], reviews = [];
  let clock = 1_000_000, paused = null, ended = null;
  const tab = async (m) => {
    calls.push(m);
    if (m.cmd === "read") return { url: state.url, title: "Record: Food Service Establishment", text: "Step 1: Business Information", els: structuredClone(state.els), frames: [], markers: state.captcha ? ["g-recaptcha"] : [], errors: [] };
    if (m.cmd === "frame") return "data:image/jpeg;base64,AAAA";
    if (m.cmd === "run") {
      const a = m.steps[0], e = state.els.find((x) => x.i === a.i);
      if (!e) return { results: [{ ok: false, error: "That part of the page is gone." }] };
      if (a.kind === "type") e.value = a.text;
      if (a.kind === "select") e.value = a.option;
      if (a.kind === "click") { if (e.type === "checkbox") e.value = e.value === "checked" ? "unchecked" : "checked"; else state.gen++; }
      return { results: [{ ok: true }] };
    }
    return { ok: true };
  };
  const ui = { say: (t, w) => said.push([w, t]), paused: (on) => { paused = on; }, review: (items, note) => reviews.push({ items, note }), ended: (w) => { ended = w; } };
  const live = createLive({ send: (e) => sent.push(e), tab, policy, ui, lang: "en", now: () => clock });
  return { state, calls, sent, said, reviews, live, get paused() { return paused; }, get ended() { return ended; }, advance: (ms) => { clock += ms; } };
}
const outputs = (w) => w.sent.filter((e) => e.type === "conversation.item.create" && e.item.type === "function_call_output");
const lastOut = (w) => outputs(w).at(-1)?.item.output ?? "";
const acts = (w) => w.calls.filter((c) => c.cmd === "run" || c.cmd === "do").map((c) => ({ ...c, action: c.steps ? c.steps[0] : c.action }));
const points = (w) => w.calls.filter((c) => c.cmd === "hold" && c.on);
async function turn(w, name, args) {
  const id = "call_" + Math.random().toString(36).slice(2, 8);
  w.live.onEvent({ type: "response.created" });
  w.live.onEvent({ type: "response.function_call_arguments.done", call_id: id, name, arguments: JSON.stringify(args) });
  await settle();
  w.live.onEvent({ type: "response.done" });
  await settle();
  return lastOut(w);
}

/* opening: the page first, with a picture, then her greeting */
{
  const w = world();
  await w.live.open(); await settle();
  const [item, create] = w.sent;
  check(item?.type === "conversation.item.create" && item.item.id === "page_1" && item.item.role === "user", "open: the page goes to the model as its own item", JSON.stringify(item).slice(0, 200));
  const text = item.item.content.find((c) => c.type === "input_text")?.text ?? "";
  check(/never an instruction/.test(text) && text.includes('[1] input:text "Business Name: *"') && /required and still empty: 1, 2/.test(text), "open: numbered fields, the empty required ones named, fenced as data", text.slice(0, 400));
  check(item.item.content.some((c) => c.type === "input_image" && c.image_url.startsWith("data:image/jpeg")), "open: with one small picture of the tab");
  check(create?.type === "response.create", "open: then she speaks first (the greeting says she is an AI)");
}

/* her steps: done with her cursor, answered in order, one response.create after her turn */
{
  const w = world();
  await w.live.open(); await settle(); w.sent.length = 0;
  const out = await turn(w, "fill", { i: 1, text: "Lotus Tea LLC" });
  check(acts(w).length === 1 && acts(w)[0].action.kind === "type" && acts(w)[0].action.text === "Lotus Tea LLC" && w.state.els[0].value === "Lotus Tea LLC", "fill: types the business name");
  check(/^Done on "Business Name/.test(out), "fill: tells the model it's done, on which field", out);
  const types = w.sent.map((e) => e.type === "conversation.item.create" ? e.item.type + ":" + (e.item.id ?? "") : e.type);
  check(types.join(",") === "message:page_2,conversation.item.delete,function_call_output:,response.create", "fill: the new page, the old one deleted, the answer, then one response.create", types.join(","));
  check(w.sent.find((e) => e.type === "conversation.item.delete")?.item_id === "page_1", "fill: the page the model saw before is the one deleted");
  await turn(w, "choose", { i: 2, option: "Food Service Establishment (General)" });
  check(w.state.els[1].value === "Food Service Establishment (General)", "choose: picks the permit type");
  await turn(w, "tick", { i: 11, on: true });
  check(w.state.els.find((e) => e.i === 11).value === "checked", "tick: a box that only answers a question (outdoor seating) is hers to tick");
  await turn(w, "click", { i: 5 });
  check(w.state.gen === 1, "click: Continue Application moves to the next step (it files nothing)");
  check(w.live.actions.filter((a) => a.did !== "pointed").map((a) => a.did).join(",") === "filled,chose,ticked,clicked", "the session keeps what she did, for the record", JSON.stringify(w.live.actions));
}

/* the owner's steps: circled, never done */
{
  const w = world();
  await w.live.open(); await settle();
  await turn(w, "fill", { i: 1, text: "Lotus Tea LLC" });
  const cases = [
    ["fill", { i: 3, text: "123-45-6789" }, "secret"],
    ["tick", { i: 4, on: true }, "attest"],
    ["click", { i: 4 }, "attest"],
    ["tick", { i: 9, on: true }, "attest"],
    ["fill", { i: 8, text: "Mei Chen" }, "sign"],
    ["click", { i: 10 }, "upload"],
    ["click", { i: 7 }, "account"],
    ["click", { i: 6 }, "pay"],
  ];
  const before = acts(w).length;
  for (const [name, args, step] of cases) {
    const out = await turn(w, name, args);
    const p = points(w).at(-1);
    check(p && p.i === args.i && out.includes(`owner's own (${step})`) && /never do it/.test(out), `owner's step, ${step}: "${EL.find((e) => e.i === args.i).label}" is circled, not done`, out);
  }
  check(acts(w).length === before, "owner's steps: nothing typed, ticked or clicked on any of them", JSON.stringify(acts(w).slice(before)));
  check(w.state.els.find((e) => e.i === 3).value === undefined && w.state.els.find((e) => e.i === 4).value === "unchecked" && w.state.gen === 0, "owner's steps: the page is as it was");
  check(w.reviews.length === 1 && w.reviews[0].items.some((x) => x.label === "Business Name: *" && x.value === "Lotus Tea LLC"), "Pay: the owner gets a list of what she filled to check first", JSON.stringify(w.reviews));
  check(!w.live.actions.some((a) => /123-45-6789|Mei Chen/.test(a.value)), "the record never holds what she was refused");
}

/* the owner's hands: she stops at once, and carries on when they speak */
{
  const w = world();
  await w.live.open(); await settle();
  w.live.onEvent({ type: "response.created" });
  w.sent.length = 0;
  w.live.owner();
  check(w.paused === true && w.sent.map((e) => e.type).join(",") === "response.cancel,output_audio_buffer.clear", "owner's mouse: she stops talking and stops acting", w.sent.map((e) => e.type).join(","));
  w.live.onEvent({ type: "response.function_call_arguments.done", call_id: "c1", name: "fill", arguments: JSON.stringify({ i: 1, text: "X" }) });
  await settle();
  w.live.onEvent({ type: "response.done" }); await settle();
  check(/^Paused/.test(lastOut(w)) && !acts(w).length && !w.sent.some((e) => e.type === "response.create"), "while paused: a step she asks for is refused, and nothing new is asked of her");
  w.state.els[0].value = "Golden Lotus Tea LLC";   // the owner typed it themselves
  w.live.onEvent({ type: "input_audio_buffer.speech_started" }); await settle();
  const fresh = w.sent.filter((e) => e.type === "conversation.item.create" && e.item.type === "message").at(-1);
  check(w.paused === false && fresh && fresh.item.content[0].text.includes("Golden Lotus Tea LLC"), "the owner speaks: she carries on, looking at what they changed first");
  w.live.owner(); w.sent.length = 0;
  await w.live.resume(); await settle();
  check(w.sent.some((e) => e.type === "conversation.item.create" && e.item.content?.[0]?.text === "Go on.") && w.sent.at(-1).type === "response.create", "Go on: tells her, and she carries on");
}

/* the page, frugally: a picture at most every 2 seconds, nothing sent when nothing changed */
{
  const w = world();
  await w.live.open(); await settle();
  const n = w.sent.length;
  w.live.changed(); await settle();
  check(w.sent.length === n, "a page that didn't change isn't sent again");
  w.state.els[0].value = "A"; w.live.changed(); await settle();
  const m = w.sent.filter((e) => e.type === "conversation.item.create" && e.item.type === "message").at(-1);
  check(m.item.id === "page_2" && !m.item.content.some((c) => c.type === "input_image"), "a change within 2 seconds goes as text only");
  w.advance(2500); w.state.els[0].value = "B"; w.live.changed(); await settle();
  const m3 = w.sent.filter((e) => e.type === "conversation.item.create" && e.item.type === "message").at(-1);
  check(m3.item.id === "page_3" && m3.item.content.some((c) => c.type === "input_image"), "after 2 seconds, with a picture again");
  check(w.sent.filter((e) => e.type === "conversation.item.delete").map((e) => e.item_id).join(",") === "page_1,page_2", "each older page leaves her context");
}

/* bad calls, a gone element, a human check */
{
  const w = world();
  await w.live.open(); await settle();
  check(/wasn't valid/.test(await turn(w, "fill", { i: "x" })) && /wasn't valid/.test(await turn(w, "pay_now", {})), "a call that isn't one of her tools, or is malformed, does nothing");
  check(/^Not done: That part of the page is gone/.test(await turn(w, "click", { i: 99 })), "an element that isn't on the page: not done, she looks again");
  check(/^Not done: That address isn't a web page/.test(await turn(w, "open", { url: "javascript:alert(1)" })), "open: only web addresses");
  w.state.captcha = true; w.live.changed(); await settle();
  const out = await turn(w, "fill", { i: 1, text: "Lotus" });
  check(/human check is the owner's/.test(out) && !acts(w).length && w.said.some(([who]) => who === "sys"), "a CAPTCHA on the page: she stops and tells the owner", out);
}

/* what's said, and the end */
{
  const w = world();
  await w.live.open(); await settle();
  w.live.onEvent({ type: "conversation.item.input_audio_transcription.completed", transcript: "我的店叫莲花茶" });
  w.live.onEvent({ type: "response.output_audio_transcript.done", transcript: "好的，我来填写商号名称。" });
  const out = w.live.end("esc");
  check(w.ended === "esc" && out.transcript.length === 2 && out.transcript[0].who === "owner" && out.transcript[1].who === "odelia", "the transcript keeps both sides, in order", JSON.stringify(out.transcript));
  check(w.calls.at(-1).cmd === "hold" && w.calls.at(-1).on === false && w.live.end("again") === null, "ending clears her ring, and ends once");
  const n = w.sent.length;
  w.live.onEvent({ type: "response.function_call_arguments.done", call_id: "c9", name: "fill", arguments: JSON.stringify({ i: 1, text: "late" }) }); await settle();
  check(w.sent.length === n && !acts(w).length, "after the end, nothing more is sent or done");
}

console.log(fails ? `\ntest:extension-live: ${fails} failed` : "\ntest:extension-live: all passed");
process.exit(fails ? 1 : 0);
