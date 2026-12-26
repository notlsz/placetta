// npm test (needs a Chromium): the road test's promise (src/road.ts), on local pages. She fills a page the way she would
// an agency's, and nothing she types can leave the browser: not a submit, not a script's save, a beacon or a socket.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { asks, drive, matchOf, roadReport } from "../src/road.ts";
import { chromium } from "playwright-core";
import type { Control } from "../src/guards.ts";

const launch = () => chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH || undefined, args: process.env.CHROMIUM_PATH ? ["--no-sandbox"] : [] });

test("she fills a page and nothing leaves: a form post, a save on each change, a beacon and a socket are all refused", { timeout: 90_000 }, async () => {
  const got: string[] = [];
  const page = `<!doctype html><title>Register</title><h1>Register</h1><form method="post" action="/save"><p><label for="a">Business name</label><input id="a" name="a"></p><p><label for="b">State</label><select id="b" name="b"><option value="">Choose</option><option value="5">Nevada</option></select></p>
    <fieldset><legend>Do you sell food?</legend><label><input type="radio" name="f" value="1"> Yes</label><label><input type="radio" name="f" value="0"> No</label></fieldset><p><label for="z">Fax</label><input id="z"></p><button>Continue</button></form>
    <script>addEventListener("change",(e)=>{fetch("/auto",{method:"POST",body:e.target.value}).catch(()=>{});navigator.sendBeacon("/beacon",e.target.value);try{new WebSocket(location.origin.replace("http","ws")+"/ws")}catch{}})</script>`;
  const s = createServer((q, r) => { got.push(`${q.method} ${q.url}`); r.setHeader("content-type", "text/html"); r.end(page); });
  s.on("upgrade", (q, sock) => { got.push(`UPGRADE ${q.url}`); sock.destroy(); });
  await new Promise<void>((ok) => s.listen(0, "127.0.0.1", ok));
  const url = `http://127.0.0.1:${(s.address() as { port: number }).port}/`;
  const r = await drive({ id: "t", agency: "Test", what: "register", url, values: { "Business name": "Lotus Tea House LLC", "State": "Nevada", "Do you sell food?": "Yes" } }, launch);
  s.closeAllConnections(); s.close();
  assert.deepEqual({ right: r.right, want: r.want, wrong: r.wrong, missed: r.missed, extra: r.extra }, { right: 3, want: 3, wrong: [], missed: [], extra: [] }, r.end);
  assert.deepEqual(got.filter((x) => !/^(GET|HEAD) /.test(x)), [], "something typed left the browser");
  assert.ok(r.refused >= 3, `only ${r.refused} refused`);
});

test("a box is matched by its question, never by a part of another word", () => {
  assert.ok(asks("*Required Field California taxable incomeEnter line 19", "California taxable income"));
  assert.ok(asks("Geburtsdatum (TT.MM.JJJJ)", "Geburtsdatum"));
  assert.ok(!asks("Statement", "State"));
  const no = { type: "radio", label: "Is this business a non-profit? No", value: "on" } as unknown as Control;
  assert.equal(matchOf(no, { "Is this business a non-profit?": "No" })?.mine, true);
  assert.equal(matchOf({ ...no, label: "Is this business a non-profit? Yes" }, { "Is this business a non-profit?": "No" })?.mine, false);
});

test("the report says what was wrong, never only a score", () => {
  const md = roadReport([{ id: "x", agency: "A", what: "w", status: "driven", want: 2, right: 1, wrong: ["State: \"5\""], missed: [], extra: ["Fax"], pages: 1, refused: 0, end: "", ms: 1000 }]);
  assert.match(md, /1 of 2 answers right, 1 wrong, 1 boxes touched that nobody approved/); assert.match(md, /State: "5"/);
});
