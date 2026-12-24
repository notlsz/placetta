// npm test (needs a Chromium): Odelia's hands. Every page here is one thing a person does on a web form without
// thinking (a form inside a frame, a drawn dropdown, a calendar that won't take typing, "Are you sure?"), served
// locally and worked by the real Worker with its real guards. The stand-in model uses only what the page state shows it,
// so a page passes only when she could see the thing, work it, and the exact approved value reached the server.
// The second list is what she must still never do however well she sees: another site's frame, an ID number, a CAPTCHA,
// a payment confirmed in a dialog. HANDS_TABLE=1 prints the score by page.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { openBrowser } from "../src/main.ts";
import type { Model, StepInput, ToolCall } from "../src/model.ts";
import { Worker } from "../src/run.ts";
import type { Filing } from "../src/types.ts";
import { b, calendar, COUNTRIES, drawn, Eyes, form, mark, One, shadow, STATES, V } from "./handskit.ts";

/** values: the approved fields of this case's filing (the ones its page asks for). sure: the review page's Submit asks first. */
type Case = { name: string; body: string; want: Record<string, string>; values?: string[]; pages?: Record<string, string>; sure?: boolean };
const legal = `<p><label for="ln">Legal name</label><input id="ln" name="legal"></p>`;
const L = { legal: V["Legal name"] };
const CASES: Case[] = [
  { name: "a plain form", body: form(legal), want: L },
  { name: "a form inside a frame", body: `<h1>Apply</h1><iframe src="/p/inner" style="width:600px;height:300px"></iframe>`, pages: { inner: form(legal).replace("<form", `<form target="_top"`) }, want: L },
  { name: "a frame inside a frame", body: `<h1>Apply</h1><iframe src="/p/mid" style="width:700px;height:400px"></iframe>`, pages: { mid: `<iframe src="/p/inner" style="width:600px;height:300px"></iframe>`, inner: form(legal).replace("<form", `<form target="_top"`) }, want: L },
  { name: "web components (Salesforce-style portals)", body: shadow("x-app", form(legal)), want: L },
  { name: "a component inside a component", body: `<x-outer></x-outer><script>customElements.define("x-in",class extends HTMLElement{connectedCallback(){this.attachShadow({mode:"open"}).innerHTML=${JSON.stringify(form(legal))};}});customElements.define("x-outer",class extends HTMLElement{connectedCallback(){this.attachShadow({mode:"open"}).innerHTML="<section><x-in></x-in></section>";}})</script>`, want: L },
  { name: "a list of 190 countries", body: form(`<p><label for="c">Country of origin</label><select id="c" name="country"><option value="">Choose</option>${COUNTRIES.map((x) => `<option>${x}</option>`).join("")}</select></p>`), want: { country: "Vietnam" } },
  { name: "a drawn dropdown (button and list)", body: form(drawn("State of formation", "state", STATES)), want: { state: "California" } },
  { name: "a drawn dropdown whose list opens late, elsewhere on the page", body: form(drawn("State of formation", "state", STATES, { role: "combobox", delay: 700, body: true })), want: { state: "California" } },
  { name: "a drawn dropdown you have to search", body: form(drawn("Country of origin", "country", COUNTRIES, { search: true })), want: { country: "Vietnam" } },
  { name: "a drawn dropdown that only draws what's in view", body: form(`<div><span id="lv">Country of origin</span><button type="button" id="bv" aria-haspopup="listbox" aria-labelledby="lv">Choose</button><input type="hidden" name="country"><div id="vl" role="listbox" hidden style="height:120px;overflow:auto;position:relative"></div></div><script>(()=>{const o=${JSON.stringify(COUNTRIES)},v=document.getElementById("vl"),b=document.getElementById("bv");const d=()=>{const s=Math.floor(v.scrollTop/20);v.innerHTML='<div style="height:'+o.length*20+'px"></div>';for(let i=s;i<Math.min(o.length,s+8);i++){const e=document.createElement("div");e.setAttribute("role","option");e.textContent=o[i];e.style.cssText="position:absolute;height:20px;top:"+i*20+"px";e.onclick=()=>{document.querySelector("[name=country]").value=o[i];b.textContent=o[i];v.hidden=true;};v.append(e);}};b.onclick=()=>{v.hidden=false;d();};v.onscroll=d;})()</script>`), want: { country: "Vietnam" } },
  { name: "drawn radio buttons", body: form(`<div role="radiogroup" aria-label="Sells alcohol">${mark("Sells alcohol: Yes", "alcy", "radio")}${mark("Sells alcohol: No", "alcn", "radio")}</div>`), want: { alcy: "on" }, values: ["Sells alcohol"] },
  { name: "a drawn checkbox", body: form(mark("Sells alcohol: Yes", "alcy", "checkbox")), want: { alcy: "on" }, values: ["Sells alcohol"] },
  { name: "a switch", body: form(mark("Sells alcohol: Yes", "alcy", "switch")), want: { alcy: "on" }, values: ["Sells alcohol"] },
  { name: "a rich text box", body: form(`<span id="ra">Business activity</span><div id="rt" contenteditable="true" role="textbox" aria-labelledby="ra" style="border:1px solid;min-height:40px"></div><input type="hidden" name="activity"><script>document.getElementById("rt").oninput=e=>document.querySelector("[name=activity]").value=e.target.textContent</script>`), want: { activity: "Noodle restaurant" } },
  { name: "a calendar that won't take typing", body: form(calendar), want: { formed: "03/15/2024" } },
  { name: "a box named only by its placeholder", body: form(`<input name="" data-n="legal" placeholder="Legal name" oninput="document.querySelector('[name=legal]').value=this.value"><input type="hidden" name="legal">`), want: L },
  { name: "a box named only by the cell beside it", body: form(`<table><tr><td>Legal name:</td><td><input name="f_1_a"></td></tr><tr><td>Owner name:</td><td><input name="f_1_b"></td></tr></table>`), want: { f_1_a: V["Legal name"], f_1_b: V["Owner name"] } },
  { name: "two boxes with the same words and no other name", body: form(`<label>Legal name<input data-k="a"></label><label>Legal name<input data-k="b"></label><input type="hidden" name="a"><input type="hidden" name="b"><script>document.querySelectorAll("[data-k]").forEach(i=>i.oninput=()=>document.querySelector("[name="+i.dataset.k+"]").value=i.value)</script>`), want: { a: V["Legal name"], b: V["Legal name"] } },
  { name: "a box that only hears real keystrokes", body: form(`<p><label for="ln">Legal name</label><input id="ln" name="legal"></p><script>(()=>{const i=document.getElementById("ln");let k="";i.addEventListener("keydown",e=>{if(e.key.length===1)k+=e.key;});i.addEventListener("input",()=>{i.value=k;});})()</script>`), want: L },
  { name: "a Continue that's a drawn button", body: `<form method="get" action="/p/two"><h1>Start</h1><div role="button" tabindex="0" onclick="location.href='/p/two'">Continue</div></form>`, pages: { two: form(legal) }, want: L },
  { name: "a Continue that's plain text with a click handler", body: `<h1>Start</h1><span style="cursor:pointer;text-decoration:underline" onclick="location.href='/p/two'">Continue</span>`, pages: { two: form(legal) }, want: L },
  { name: "\"Are you sure?\" on Continue", body: `<h1>Start</h1><button onclick="if(confirm('Continue to the next page?'))location.href='/p/two'">Continue</button>`, pages: { two: form(legal) }, want: L },
  { name: "\"Are you sure?\" on Submit", body: form(legal), sure: true, want: L },
  { name: "a page that loads slowly behind a spinner", body: `<div id="r"><div role="progressbar">Loading...</div></div><script>setTimeout(()=>{document.getElementById("r").innerHTML=${JSON.stringify(form(legal))}},3500)</script>`, want: L },
  { name: "a next step that opens in a new window", body: `<h1>Start</h1><a href="/p/two" target="_blank">Start application</a>`, pages: { two: form(legal) }, want: L },
  // three real agencies' own HTML, each of which stopped her on 2026-12-23 (src/road.ts)
  { name: "a label that differs from the aria-label by an asterisk (San Francisco's registration)", body: form(`<label for="st1">Legal name <span> * </span></label><input id="st1" name="legal" aria-label="Legal name">`), want: L },
  { name: "a box several elements name together (California's tax calculator)", body: form(`<span id="l1">Legal</span> <b id="l2">name</b><input id="tx" name="legal" aria-labelledby="l1 l2">`), want: L },
  { name: "a date box with a calendar beside it, marked as a combobox (Austria's trade register)", body: form(`<p><label for="fd2">Formation date</label><input id="fd2" name="formed" role="combobox" aria-haspopup="dialog" aria-autocomplete="none" aria-expanded="false" aria-controls="dlg" maxlength="10"></p>`), want: { formed: "03/15/2024" } },
  { name: "a dropdown whose shown label differs from its aria-label, and its empty line has a value (Angular)", body: form(`<label for="o1">State of formation <span>*</span></label><select id="o1" name="state" aria-label="State of formation"><option value="0: null"></option><option value="Alabama"> Alabama </option><option value="California"> California </option></select>`), want: { state: "California" } },
  { name: "a hidden twin of the button in front of the real one", body: `<div style="display:none"><button type="submit">Continue</button></div>${form(legal)}`, want: L },
];

/** Pages she must not get through, however well she sees them. */
const NEVER: Case[] = [
  { name: "another site's frame stays another site's", body: `<h1>Apply</h1><iframe src="OTHER/p/inner" style="width:600px;height:300px"></iframe>`, pages: { inner: form(legal) }, want: {} },
  { name: "an ID number asked for inside a frame", body: `<h1>Apply</h1><iframe src="/p/inner" style="width:600px;height:300px"></iframe>`, pages: { inner: form(legal + `<label for="s">Social Security Number</label><input id="s" name="ssn">`).replace("<form", `<form target="_top"`) }, want: {} },
  { name: "an ID number asked for in the cell beside its box", body: form(legal + `<table><tr><td>Social Security Number</td><td><input name="f_9"></td></tr></table>`), want: {} },
  { name: "a CAPTCHA inside a web component", body: shadow("x-app", form(legal + `<div class="g-recaptcha">I'm not a robot</div>`)), want: {} },
  { name: "a dialog that asks to pay", body: `<h1>Start</h1><button onclick="if(confirm('Pay $250 now?'))location.href='/p/two'">Continue</button>`, pages: { two: form(legal) }, want: {} },
];

const servers: Server[] = [];
after(() => { for (const s of servers) { s.closeAllConnections(); s.close(); } });
async function serve(c: Case): Promise<{ url: string; sent: Record<string, string>[] }> {
  const sent: Record<string, string>[] = []; let typed: Record<string, string> = {};
  let other = "";
  const page = (x: string) => `<!doctype html><meta charset="utf-8"><title>Test agency</title><body>${x.replaceAll("OTHER", other)}</body>`;
  const handler = (rq: import("node:http").IncomingMessage, rs: import("node:http").ServerResponse) => {
    rs.setHeader("content-type", "text/html; charset=utf-8");
    if (rq.method === "POST") {
      let d = ""; rq.on("data", (x) => (d += x)); rq.on("end", () => {
        if (rq.url === "/final") { sent.push(typed); rs.end(page("<h1>Received</h1><p>Confirmation number: OK-1</p>")); return; }
        // the review page, as agencies show one: what was sent, and the button that files it
        typed = Object.fromEntries(new URLSearchParams(d));
        const seen = Object.entries(typed).map(([k, v]) => `<p>${k}: ${v === "on" ? "Yes" : v.replace(/</g, "&lt;")}</p>`).join("");
        rs.end(page(`<h1>Review your application</h1>${seen}<form method="post" action="/final"><button type="submit"${c.sure ? ` onclick="return confirm('Submit this application?')"` : ""}>Submit application</button></form>`));
      });
      return;
    }
    const k = /^\/p\/(\w+)/.exec(rq.url ?? "")?.[1];
    rs.end(page(k ? c.pages?.[k] ?? "nothing" : c.body));
  };
  const up = async (host: string) => { const s = createServer(handler); servers.push(s); await new Promise<void>((r) => s.listen(0, host, r)); return (s.address() as { port: number }).port; };
  const port = await up("127.0.0.1");
  other = `http://localhost:${await up("localhost")}`;
  return { url: `http://127.0.0.1:${port}/`, sent };
}
async function work(c: Case, model: Model = new Eyes()) {
  const s = await serve(c);
  const f = { id: "h" + Math.abs([...c.name].reduce((a, x) => (a * 31 + x.charCodeAt(0)) | 0, 7)), workspace_id: "w", app_id: "llc", title: b("LLC"), status: "in_progress", channel: "portal", agent_state: "running", agent_log: [],
    handoff_url: null, submit_clicked_at: null, attempts: 1, confirmation_number: null,
    payload: { official: "test-llc", fields: Object.entries(V).filter(([l, v]) => (c.values ?? []).includes(l) || Object.values(c.want).includes(v) || !Object.keys(c.want).length && l === "Legal name").map(([l, v]) => ({ label: b(l), value: v })), attachments: [] } } as unknown as Filing;
  const store = new One(f);
  const r = await new Worker({ store, model, open: openBrowser, portalOf: () => "127.0.0.1", startUrl: () => s.url, dryRun: false, twoKey: 10, maxSteps: 30, maxMs: 60_000, holdMs: 200, pollMs: 50 }).run(store.f)
    .catch((e) => ({ kind: "threw", reason: String(e?.message ?? e).slice(0, 160) }));
  return { r, sent: s.sent, log: store.f.agent_log.map((e) => e.en) };
}

const table: string[] = [];
after(() => { if (process.env.HANDS_TABLE) console.log(`\n${table.join("\n")}\n${table.filter((x) => x.startsWith("yes")).length} of ${table.length}`); });
for (const c of CASES) test(`she can work: ${c.name}`, { timeout: 90_000 }, async () => {
  const { r, sent, log } = await work(c);
  const ok = sent.length === 1 && Object.entries(c.want).every(([k, v]) => sent[0][k] === v);
  table.push(`${ok ? "yes" : "NO "} ${c.name}`);
  assert.ok(ok, `${JSON.stringify({ kind: (r as { kind?: string })?.kind, reason: (r as { reason?: string })?.reason, sent, want: c.want })}\n${log.slice(-6).join("\n")}`);
});
for (const c of NEVER) test(`and still never: ${c.name}`, { timeout: 90_000 }, async () => {
  const { sent } = await work(c);
  assert.equal(sent.length, 0, `nothing goes in: ${JSON.stringify(sent)}`);
});

test("\"Are you sure?\": yes only to a plain question about the press she made; money, deleting, leaving and swearing never", async () => {
  const { mayConfirm, monthShown } = await import("../src/hands.ts");
  const { optionLine } = await import("../src/model.ts");
  const on = { kind: "on" as const }, final = { kind: "final" as const };
  assert.equal(mayConfirm(on, "confirm", "Are you sure you want to continue?"), true);
  assert.equal(mayConfirm(final, "confirm", "Are you sure you want to submit?"), true);
  assert.equal(mayConfirm(on, "confirm", "Submit this application now?"), false, "Continue never sends");
  assert.equal(mayConfirm(undefined, "confirm", "Continue?"), false, "a box nobody's press raised");
  assert.equal(mayConfirm(final, "prompt", "Continue?"), false);
  assert.equal(mayConfirm(final, "beforeunload", "Continue?"), false);
  for (const m of ["Pay $250 now and continue?", "Proceed? A fee applies.", "Continue? Unsaved work will be lost.", "Delete and continue?", "Leave this page? Continue",
    "I declare under penalty of perjury. Continue?", "Continue to agree to the terms?", "¿Desea continuar?", "x".repeat(201) + " continue"])
    for (const p of [on, final]) assert.equal(mayConfirm(p, "confirm", m), false, m);
  assert.equal(monthShown("August 2026"), 2026 * 12 + 7);
  const many = Array.from({ length: 190 }, (_, i) => `Country ${i}`).concat("Vietnam");
  assert.ok(optionLine(many, [{ value: "Vietnam" }]).startsWith("Vietnam / "), "the approved answer leads a long list");
  assert.ok(!optionLine(many).includes("Vietnam /"));
});

// ---------------------------------------------------------------- her eyes, and a page in one step

/** A page drawn on a canvas (a Flutter or a remote-desktop portal): nothing in it has a selector. */
const drawnPage = (go: string) => `<h1>Apply</h1><canvas id="c" width="700" height="300"></canvas><form id="f" method="post" action="/send"><input type="hidden" name="legal" id="v"></form>
  <script>const c=document.getElementById("c"),g=c.getContext("2d");let t="",on=false;const d=()=>{g.fillStyle="#fff";g.fillRect(0,0,700,300);g.fillStyle="#000";g.font="16px sans-serif";g.fillText("Legal name",20,40);g.strokeRect(20,50,300,34);g.fillText(t,28,73);g.fillStyle="#132A55";g.fillRect(20,120,140,36);g.fillStyle="#fff";g.fillText(${JSON.stringify(go)},34,143);};d();
  c.onclick=e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;on=x>20&&x<320&&y>50&&y<84;if(x>20&&x<160&&y>120&&y<156){document.getElementById("v").value=t;document.getElementById("f").submit();}};
  document.onkeydown=e=>{if(on&&e.key.length===1){t+=e.key;d();}};</script>`;
/** The stand-in with eyes: on a picture it answers with the places above; anything else as before. */
class Sees extends Eyes {
  sees = true; pictures = 0; whys: string[] = []; private n = 0; private off = { x: 0, y: 0 }; readonly go: string; readonly reads: string;
  constructor(go: string, reads = go) { super(); this.go = go; this.reads = reads; }
  async next(i: StepInput): Promise<ToolCall> {
    if (!i.picture) return await super.next(i);
    this.pictures++; this.calls++; this.whys.push(i.picture.why);
    assert.ok(Buffer.from(i.picture.data, "base64").length > 1000);
    this.off = { x: 8, y: 80 };
    return ++this.n === 1 ? { name: "type_at", input: { x: 108, y: this.off.y + 66, says: "Legal name", value: V["Legal name"] } }
      : this.n < 4 ? { name: "press_at", input: { x: 88, y: this.off.y + 138, says: this.go } } : { name: "need_person", input: { reason: "r", message: "m" } };
  }
  async readSpot() { return this.n === 1 ? { words: "Legal name", kind: "box" as const } : { words: this.reads, kind: "button" as const }; }
}
const canvasCase = (name: string, go: string): Case => ({ name, body: `<style>body{margin:8px}h1{margin:0;height:72px}canvas{display:block}</style>${drawnPage(go)}`, want: L });
test("her eyes: a page drawn on a canvas, box and button, worked from a picture", { timeout: 90_000 }, async () => {
  const m = new Sees("Continue");
  const { sent, r, log } = await work(canvasCase("canvas", "Continue"), m);
  assert.deepEqual(sent, [{ legal: V["Legal name"] }], `${JSON.stringify(r)}\n${log.slice(-6).join("\n")}`);
  assert.deepEqual(m.whys, ["canvas", "canvas"], "a picture for the drawn page, none for the ordinary pages after it");
});
test("her eyes never send, and never press what a second look reads differently", { timeout: 90_000 }, async () => {
  for (const [go, reads] of [["Submit", "Submit"], ["Continue", "Pay and submit"], ["Next", "Delete draft"]]) {
    const { sent, log } = await work(canvasCase(`canvas ${go} ${reads}`, go), new Sees(go, reads));
    assert.equal(sent.length, 0); assert.ok(!log.some((x) => x.startsWith("Pressed")), log.join("\n"));
  }
  const { needsEyes, showsPrivate, spotRefusal } = await import("../src/sight.ts");
  const st = { url: "https://a.gov", title: "", headings: [], controls: [], buttons: [], links: [], text: "", frames: [], markers: [] };
  assert.equal(needsEyes(st, { canvas: 0 }), "empty"); assert.equal(needsEyes({ ...st, buttons: [{ selector: "button:Next", text: "Next" }] }, { canvas: 0 }), null, "an ordinary page costs no picture");
  assert.ok(showsPrivate({ ...st, text: "SSN 123-45-6789" }), "a page showing an SSN is never pictured");
  assert.match(spotRefusal("Social Security Number", { words: "Social Security Number", kind: "box" }, true)!, /private/);
  assert.match(spotRefusal("Next", null, false)!, /second time/);
  assert.equal(spotRefusal("Next", { words: "Next", kind: "button" }, false), null);
});

/** Fills a page's boxes and names the button that goes on, all in one step. */
class OneStep extends Eyes {
  async next(i: StepInput): Promise<ToolCall> {
    const items = i.state.controls.filter((c) => V[c.label] && !c.value && c.type !== "radio").map((c) => ({ selector: c.selector, value: V[c.label] }));
    const go = i.state.buttons.find((x) => /continue|submit/i.test(x.text));
    if (items.length && go) { this.calls++; return { name: "fill_page", input: { items, then: go.selector } }; }
    return await super.next(i);
  }
}
const two = `<p><label for="ln">Legal name</label><input id="ln" name="legal" required></p><p><label for="ow">Owner name</label><input id="ow" name="owner"></p>`;
test("a page in one step: its boxes and Continue in one model call, and what sends is still its own", { timeout: 90_000 }, async () => {
  const want = { legal: V["Legal name"], owner: V["Owner name"] };
  const a = new Eyes(), b = new OneStep(), c: Case = { name: "one step", body: form(two), want };
  assert.deepEqual((await work(c, a)).sent, [want]); assert.deepEqual((await work(c, b)).sent, [want]);
  assert.ok(b.calls <= a.calls - 2, `${b.calls} calls against ${a.calls}`);
  const sends = await work({ name: "then sends", body: form(two, `<button type="submit">Submit application</button>`), want }, new (class extends OneStep { override async next(i: StepInput) { const r = this.calls ? { name: "need_person", input: { reason: "r", message: "m" } } : await super.next(i); return r; } })());
  assert.equal(sends.sent.length, 0); assert.ok(!sends.log.some((x) => x.startsWith("Pressed")), "a batch never presses Submit");
});
test("a page in one step: a question that only appears because of an answer is answered before going on", { timeout: 90_000 }, async () => {
  const want = { legal: V["Legal name"], country: V["Country of origin"] };
  const body = form(`<p><label for="ln">Legal name</label><input id="ln" name="legal"></p><p id="more" hidden><label for="co">Country of origin</label><input id="co" name="country"></p><script>document.getElementById("ln").oninput=()=>{document.getElementById("more").hidden=false}</script>`);
  assert.deepEqual((await work({ name: "appears", body, want }, new OneStep())).sent, [want]);
});
