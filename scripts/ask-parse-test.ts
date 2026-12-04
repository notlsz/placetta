/* src/askParse.ts: a needs list Odelia wrote in her reply becomes fields. The cases are her own replies from the live
   test account on 2026-12-03 (the SS-4, the four NY filings, Macau), plus what must never become a field. */
import { asksFromText, kindOf } from "../src/askParse";

let pass = 0, fail = 0;
const ok = (c: unknown, name: string, got?: unknown) => { if (c) { pass++; console.log("ok   " + name); } else { fail++; console.log("FAIL " + name + (got === undefined ? "" : " " + JSON.stringify(got))); } };

// 1. the SS-4 reply, as she wrote it
const ss4 = `The SS-4 isn't up for your approval yet. Ten lines are still empty, and the IRS can't take it without them.

What I need from you:

- LLC legal name, plus a trade name if you'll use one (otherwise "None").
- Responsible party's name, and who signs with their title and phone.
- Number of LLC members.
- The business start date and the first wage date.
- The ZIP code for 38 Main St (line 4b).

The EIN also waits on the LLC being formed.`;
const a = asksFromText(ss4);
ok(a?.asks.length === 5, "the SS-4 list: five fields", a?.asks.length);
ok(a?.asks.map(x => x.kind).join() === "text,text,number,date,text", "each item's kind from its words", a?.asks.map(x => x.kind));
ok(!/LLC legal name/.test(a?.text ?? "") && /5 things from you, below\./.test(a?.text ?? "") && /The EIN also waits/.test(a?.text ?? ""), "the list leaves the text; a pointer and the rest stay", a?.text);

// 2. "Still needed, in one list:" with documents
const ny = `None of the four is up for your approval yet.

Still needed, in one list:

- Articles of Organization: the address for the Secretary of State to mail process to.
- Restaurant wine license: the lease or letter of intent, and the zoning.
- Food Service Establishment Permit: seats, hours, and a supervisor's Food Protection Certificate number.`;
const b = asksFromText(ny);
ok(b?.asks.length === 3, "the NY list: three fields", b?.asks.length);
ok(b?.asks[1].kind === "file", "an item naming a lease is an upload", b?.asks[1]);

// 3. Chinese
const zh = `四项都还不能提交。\n\n还需要您提供：\n\n1. 公司的法定名称\n2. 开业日期\n3. 是否售卖啤酒`;
const c = asksFromText(zh);
ok(c?.asks.map(x => x.kind).join() === "text,date,yesno", "a Chinese list, numbered, with a date and a yes or no", c?.asks);
ok(/还需要您提供下面 3 项/.test(c?.text ?? ""), "the Chinese pointer", c?.text);

// 4. what is not a needs list
ok(asksFromText("Here's what I did:\n\n- Mapped 14 filings\n- Filled the SS-4") === null, "a list of what she did is not a list of questions");
ok(asksFromText("What I need from you:\n\n- Just the LLC name.") === null, "one item is a sentence, not a form");
ok(asksFromText("The fee is $280. Nothing is needed from you.") === null, "no list, no fields");

// 5. an ID number never becomes a field
const id = asksFromText("What I need from you:\n\n- Responsible party's SSN\n- LLC legal name\n- Opening date");
ok(id?.asks.length === 2 && !id.asks.some(x => /SSN/.test(x.label)) && /SSN/.test(id.text), "an SSN stays in her words and gets no field", id);

// 6. kinds
ok(kindOf("Upload the floor plan") === "file" && kindOf("How many seats") === "number" && kindOf("Will you sell beer?") === "yesno" && kindOf("Opening date") === "date" && kindOf("Manager's name") === "text", "kinds");

console.log(`\ntest:asks: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
