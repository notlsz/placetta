/* The words a person sends, and the questions their own file is likely to raise. English, because that's what the reader reads. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.Letters = make(); })(typeof self !== "undefined" ? self : this, function () {
  const j = a => a.filter(Boolean).join("\n\n"), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  /* who: 0 a professor, 1 the integrity office, 2 a client or editor */
  const hello = o => o.who === 2 ? `Hi ${o.to || "there"},` : `Dear ${o.to || (o.who === 1 ? "Academic Integrity Office" : "Professor")},`;
  const thing = o => o.who === 2 ? (o.course ? `“${o.course}”` : "this piece") : (o.course ? `my paper for ${o.course}` : "this paper");
  const reply = o => j([`Subject: How I wrote ${thing(o)}`, hello(o), `I wrote ${thing(o)} myself, and I’d like to show you how.`,
    `The Word file I ${o.who === 2 ? "sent you" : "handed in"} keeps a record of each batch of text as it was saved. Mine has ${o.n} of them. The attached file explains what that means, what it can’t show, and how to check it on your own copy in about two minutes.`,
    `Could you tell me which tool was used, what score it gave and which passages it marked? I’d also like 15 minutes to walk you through my sources and how the text changed.`, `Thank you for looking at this.`, o.name || "[Your name]"]);
  const free = o => j([hello(o), `I wrote ${thing(o)} myself, and I’d like to show you how.`, `Could you tell me which tool was used, what score it gave and which passages it marked? I can share my notes, sources and earlier drafts, and I’d like 15 minutes to walk you through how the paper came together.`, `Thank you for looking at this.`, o.name || "[Your name]"]);
  const appeal = o => o.who === 2 ? j([`Subject: Please review the decision on ${thing(o)}`, hello(o), `I’m asking you to look again at the decision that ${thing(o)} was written by AI. I wrote it myself.`,
      `The Word file I sent you carries ${o.n} separate save stamps in its text, and ${o.m} of its ${o.k} paragraphs contain text from more than one save. That is what writing and rewriting looks like. The attached file explains this, lists its limits, and shows how to check it on your own copy.`,
      `If the decision rests on a detector score, please send me the tool, the score and the passages it marked. I’m glad to go through the piece with you line by line.`, o.name || "[Your name]"])
    : j([`Subject: Appeal about ${thing(o)}`, o.who === 1 ? hello(o) : "To the academic integrity office,", `I am appealing the finding that I used AI to write ${thing(o)}. I wrote it myself.`,
      `The file shows how it was written. The Word file I submitted carries ${o.n} separate save stamps in its text, and ${o.m} of its ${o.k} paragraphs contain text from more than one save. That is what writing and rewriting looks like. The attached evidence file explains this, lists its limits, and gives steps for checking it on your own copy.`,
      `If the finding rests on a detector score, please weigh it with care. Turnitin, which makes one of these detectors, says its score should not be the sole basis for action against a student.`,
      o.esl ? `English is not my first language. In a 2023 Stanford study, seven AI detectors wrongly flagged 61% of essays by non-native English writers on average.` : "",
      `Before a decision is made, I ask for three things: the evidence the finding is based on, including the tool, its score and the passages it marked; a check of the attached record against your copy of my file; and the chance to explain the paper in person.`, o.name || "[Your name]"]);

  const start = t => { const w = t.trim().replace(/\s+/g, " "); const s = w.slice(0, 64); return w.length > 64 ? s.replace(/\s+\S*$/, "") + "…" : s; };
  /* d is what Reader.read returned. -> [{ q: the question, k: which advice in words.js, o: its numbers }] */
  function asks(d, name) {
    const out = [], num = n => n.toLocaleString("en-US"), text = s => s.map(x => x.t).join(""), touched = d.paras.map(s => ({ c: new Set(s.filter(x => x.id && x.t.trim()).map(x => x.id)).size, t: text(s) })).filter(p => p.t.trim().split(/\s+/).length >= 12).sort((a, b) => b.c - a.c);
    if (touched[0] && touched[0].c > 1) out.push({ q: `What changed in the paragraph that starts “${start(touched[0].t)}”?`, k: "ask_touch", o: { c: num(touched[0].c) } });
    const big = d.rings.reduce((a, r) => !a || r.n > a.n ? r : a, null);
    if (big && d.top >= .12) { let t = ""; for (const s of d.paras) { const x = s.find(x => x.id === big.id && x.t.trim().length > 20); if (x) { t = x.t; break; } } if (t) out.push({ q: `How did you write the part that starts “${start(t)}”?`, k: "ask_big", o: { w: num(big.words), p: Math.round(d.top * 100) } }); }
    if (d.minutes !== null && !d.stock && d.words / Math.max(1, d.minutes) > 25) out.push({ q: `Why was this file only open for ${d.minutes} minute${d.minutes === 1 ? "" : "s"}?`, k: "ask_time", o: { w: num(d.words) } });
    const other = [...new Set([d.author, d.last])].filter(x => x && !same(x, name) && !/^(microsoft|office|user|admin|owner|student|python-docx|author|un-named|unknown|pc|hp|dell|lenovo|asus|acer|apple|administrator|windows)/i.test(x));
    if (other.length) out.push({ q: `Who is ${other.join(" and ")}?`, k: "ask_who", o: {} });
    out.push({ q: "Which source changed your mind while you were writing?", k: "ask_source", o: {} }, { q: "What did you cut?", k: "ask_cut", o: {} }); return out;
  }
  const same = (a, b) => { const p = s => new Set((s || "").toLowerCase().normalize("NFD").replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(x => x.length > 1)); const x = p(a), y = p(b); if (!y.size) return true; for (const w of x) if (y.has(w)) return true; return false; };
  return { reply, free, appeal, asks, start, same, thing, hello, cap };
});
