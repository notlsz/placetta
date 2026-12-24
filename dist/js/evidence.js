/* Makes the evidence file, a PDF, inside the browser. Needs pdf-lib and fontkit. Nothing here touches the network except our own fonts. */
window.Evidence = (function () {
  const INK = [.055, .165, .114], SOFT = [.24, .35, .3], LEAF = [.05, .42, .27], TINT = [[1, .89, .68], [.8, .92, 1], [.79, .945, .84]], PW = 612, PH = 792, M = 56, BOT = 62;
  const num = n => n.toLocaleString("en-US"), day = s => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }); };
  const hex = async u8 => [...new Uint8Array(await crypto.subtle.digest("SHA-256", u8))].map(b => b.toString(16).padStart(2, "0")).join("");
  const mins = m => m < 1 ? "less than a minute" : m < 60 ? `${m} minute${m === 1 ? "" : "s"}` : `${num(Math.floor(m / 60))} hour${Math.floor(m / 60) === 1 ? "" : "s"}${m % 60 ? ` ${m % 60} minute${m % 60 === 1 ? "" : "s"}` : ""}`;

  async function make({ d, file, o, olds, study, rank, art, plain, site, font }) {
    const { PDFDocument, rgb } = PDFLib, doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
    const [h8, h5, s4, s6, si] = await Promise.all(["NationalPark-800.ttf", "NationalPark-500.ttf", "SourceSerif4-400.ttf", "SourceSerif4-600.ttf", "SourceSerif4-400i.ttf"].map(async f => doc.embedFont(await font(f), { subset: true })));
    const who = o.name || "the writer", title = o.who === 2 ? "How this piece was written" : "How this paper was written"; doc.setTitle(title); doc.setAuthor(o.name || "Count the Rings"); doc.setCreator("Count the Rings"); doc.setProducer("Count the Rings"); doc.setSubject("Save stamps in a Word file");
    let pg, y; const C = a => rgb(...a), pages = [];
    const page = () => { pg = doc.addPage([PW, PH]); pages.push(pg); y = PH - M; };

    /* Letters our fonts don't have (Chinese, Arabic, some symbols) are drawn by the browser and placed as pictures, so nothing is ever lost. */
    const known = new Map(), can = (f, ch) => { const k = f.name + ch; if (!known.has(k)) known.set(k, /\s/.test(ch) || f.embedder.font.hasGlyphForCodePoint(ch.codePointAt(0))); return known.get(k); };
    const cv = document.createElement("canvas"), cx = cv.getContext("2d"), css = f => f === h8 ? "800 100px 'National Park','Noto Sans SC','PingFang SC',sans-serif" : f === s6 ? "600 100px 'Noto Serif SC','Songti SC',serif" : "400 100px 'Noto Serif SC','Songti SC',serif", pics = new Map();
    const parts = (f, t) => { const a = []; for (const ch of t) { const ok = can(f, ch), l = a[a.length - 1]; if (l && l.ok === ok) l.t += ch; else a.push({ ok, t: ch }); } return a; };
    const wide = new Map(), width = (f, t, s) => { const k = f.name + "|" + t; let w = wide.get(k); if (w === undefined) { w = 0; for (const p of parts(f, t)) if (p.ok) w += f.widthOfTextAtSize(p.t, 100) / 100; else { cx.font = css(f); w += cx.measureText(p.t).width / 100; } wide.set(k, w); } return w * s; };
    async function put(t, x, yy, f, s, c = INK) { for (const p of parts(f, t)) { if (p.ok) { pg.drawText(p.t, { x, y: yy, size: s, font: f, color: C(c) }); x += f.widthOfTextAtSize(p.t, s); } else { const k = css(f) + p.t + c; let im = pics.get(k); if (!im) { cx.font = css(f); const w = Math.max(4, Math.ceil(cx.measureText(p.t).width)); cv.width = w; cv.height = 140; cx.font = css(f); cx.fillStyle = `rgb(${c.map(v => Math.round(v * 255))})`; cx.textBaseline = "alphabetic"; cx.fillText(p.t, 0, 105); im = { i: await doc.embedPng(cv.toDataURL("image/png")), w }; pics.set(k, im); } pg.drawImage(im.i, { x, y: yy - .35 * s, width: im.w / 100 * s, height: 1.4 * s }); x += im.w / 100 * s; } } return x; }
    const CJ = /([\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef])/, cut = t => t.split(/(\s+)/).flatMap(w => /\s/.test(w) || !CJ.test(w) ? [w] : w.split(CJ)).filter(Boolean);
    const room = h => { if (y - h < BOT) page(); };
    async function para(t, { f = s4, s = 11.5, lh = 1.5, x = M, w = PW - 2 * M, c = INK, gap = 9, keep = 0 } = {}) { let line = "", L = []; for (const k of cut(t.replace(/\s+/g, " "))) { if (line && width(f, line + k, s) > w) { L.push(line.trimEnd()); line = k.trimStart(); } else line += k; while (width(f, line, s) > w && line.length > 1) { let n = line.length; while (n > 1 && width(f, line.slice(0, n), s) > w) n--; L.push(line.slice(0, n)); line = line.slice(n); } } if (line.trim()) L.push(line); room(Math.min(L.length, 3) * s * lh + keep); for (const l of L) { room(s * lh); y -= s * lh; await put(l, x, y + s * .32, f, s, c); } y -= gap; }
    const head = (t, s = 16, gap = 5) => para(t, { f: h8, s, lh: 1.25, gap, keep: 40 });

    /* ---- 1. what it says, on one page ---- */
    page(); const n = d.rings.length, p = Math.max(1, Math.round(d.top * 100)), pic = await doc.embedPng(art);
    pg.drawImage(pic, { x: PW - M - 172, y: PH - M - 178, width: 184, height: 184 }); y += 4;
    await para(title, { f: h8, s: 29, lh: 1.08, w: 306, gap: 12 });
    const line = [o.name && `Prepared by ${o.name}`, o.to && `for ${o.to}`].filter(Boolean).join(" "); if (o.course) await para(o.course, { f: h5, s: 12.5, w: 306, gap: 2 }); if (line) await para(line, { f: h5, s: 12.5, w: 306, gap: 2 });
    await para(`From the Word file “${file.name}”`, { f: h5, s: 12.5, w: 306, gap: 2 }); await para(day(new Date().toISOString()), { f: h5, s: 12.5, w: 306, gap: 2 }); y = Math.min(y, PH - M - 196);
    await head("What the file shows"); const side = PW - 2 * M - 142, top = y, blank = await doc.embedPng(plain); pg.drawImage(blank, { x: PW - M - 112, y: top - 122, width: 112, height: 112 }); { const a = "Finished text pasted in:", b = "one batch, one ring"; await put(a, PW - M - 56 - width(h5, a, 9.5) / 2, top - 134, h5, 9.5, SOFT); await put(b, PW - M - 56 - width(h5, b, 9.5) / 2, top - 146, h5, 9.5, SOFT); }
    await para(`Microsoft Word stamps new text with a hidden number when a file is saved, and all the words added between one save and the next share one number. The text of this file carries ${num(n)} different numbers, so it went in as ${num(n)} separate batches. In the picture, each ring is one batch, and its area is how much text that batch left in the paper.`, { w: side });
    await para(`The largest batch holds ${p}% of the text. ${num(d.mixedN)} of the ${num(d.paras.length)} paragraphs contain words from more than one batch, which happens when a writer goes back and changes what is there. Finished text that is pasted in from somewhere else arrives as one batch.`, { w: side }); y = Math.min(y, top - 158);
    const g = study.lengths.find(g => d.words < g.to); if (g && g.q && rank !== null) { await head("How that compares"); await para(`We counted the batches in ${num(g.n)} papers of ${g.label}, made with Microsoft Word and uploaded to the research archive Zenodo before ChatGPT was released in November 2022. The middle one had ${num(g.mid)}. This one has ${num(n)}${rank >= 20 ? `, more than ${rank} in 100 of them` : ""}.`); }
    await head("What it can’t show");
    await para(`A batch is the text added between two saves. It isn’t a day or a sitting. The stamps are random numbers, so they don’t give dates or an order. They can’t show who was at the keyboard or where an idea came from. Some people save rarely or write in another program, so a low count wouldn’t prove anything either.`);
    await para(`You don’t have to rely on ${who} or on us for any of this. The page “Check it yourself” shows how to see the stamps in your own copy of the file.`, { f: s6 });

    /* ---- 2. the paper itself ---- */
    page(); await head("The paper, batch by batch", 22, 6); await para("The shading changes where one batch ends and another begins. The number beside each paragraph is how many batches it holds.", { gap: 12 });
    const at = new Map(d.rings.map(r => [r.id, r.i])), S = 10.5, LH = 1.62, X = M + 28, WD = PW - M - X, MAX = 15000; let words = 0, last = -1, tone = 0, cutOff = false;
    for (const s of d.paras) {
      if (words > MAX) { cutOff = true; break; } const c = new Set(s.filter(q => q.id && q.t.trim()).map(q => q.id)).size, bits = [];
      for (const q of s) { const i = q.id && at.has(q.id) ? at.get(q.id) : -2; if (q.t.trim() && i !== last) { tone = i === -2 ? -1 : (i % 3 === tone ? (tone + 1) % 3 : i % 3); last = i; } for (const w of cut(q.t.replace(/[\t\n\r]+/g, " "))) bits.push([w, tone]); words += (q.t.match(/\S+/g) || []).length; }
      let L = [[]], lw = 0; for (const [w, t] of bits) { let ww = width(s4, w, S); if (lw + ww > WD && w.trim() && lw > 0) { L.push([]); lw = 0; } if (!w.trim() && !lw) continue; if (ww > WD) { for (const ch of w) { const cw = width(s4, ch, S); if (lw + cw > WD) { L.push([]); lw = 0; } L[L.length - 1].push([ch, t, cw]); lw += cw; } continue; } L[L.length - 1].push([w, t, ww]); lw += ww; }
      L = L.filter(l => l.length); room(Math.min(2, L.length) * S * LH); let first = true;
      for (const l of L) { room(S * LH); y -= S * LH; let xx = X, k = 0; while (k < l.length) { let e = k, w = 0, t = ""; while (e < l.length && l[e][1] === l[k][1]) { w += l[e][2]; t += l[e][0]; e++; } if (l[k][1] >= 0) pg.drawRectangle({ x: xx, y: y - 1.6, width: w, height: S * 1.42, color: C(TINT[l[k][1]]) }); await put(t, xx, y + 1.6, s4, S); xx += w; k = e; } if (first) { await put(num(c), X - 10 - width(h8, num(c), 9.5), y + 1.6, h8, 9.5, c > 1 ? LEAF : SOFT); first = false; } }
      y -= 7;
    }
    if (cutOff) await para(`This is the first ${num(MAX)} words. The counts on page 1 cover the whole file.`, { f: si, c: SOFT });

    /* ---- 3. how to check it ---- */
    page(); await head("Check it yourself", 22, 6);
    await para("These steps use your own copy of the file, such as the one in your course system. They take about two minutes and need nothing installed.");
    const step = async (i, t) => { room(34); const y0 = y; await para(t, { x: M + 26, w: PW - 2 * M - 26, gap: 7 }); const back = y; pages[pages.length - 1] === pg && await put(String(i), M + 4, y0 - 11.5 * 1.5 + 11.5 * .32, h8, 13, LEAF); y = back; };
    await step(1, "Copy the .docx file. On the copy, change the end of the name from .docx to .zip.");
    await step(2, "Open the .zip file, then the folder named “word”, then the file named “document.xml”. Any web browser can show it.");
    await step(3, "Search that page for rsidR. The eight characters after rsidR or rsidRDefault are a stamp, and each different value marks one batch of text. Skip rsidRPr, which marks formatting.");
    await step(4, "Compare what you find with the list on the next page, which gives every stamp in this file and the words it starts with.");
    y -= 4; await head("Is this the same file?"); const fp = await hex(file.u8);
    await para("This report was made from the file with the SHA-256 fingerprint below. If yours matches, the two files are identical. If it doesn’t, one copy was saved again or changed by your course system, and the stamps can still be compared."); 
    await para(fp.replace(/(.{8})/g, "$1 ").trim(), { f: h5, s: 11, gap: 9 });
    await para(`On Windows, type certutil -hashfile followed by the file’s name and SHA256 in Command Prompt. On a Mac, type shasum -a 256 followed by the file’s name in Terminal.`, { s: 10.5, c: SOFT });
    await head("The short way"); await para(`Open the file at ${site.replace(/^https?:\/\//, "").replace(/\/$/, "")}. It’s free, it reads the file inside your browser, and it sends nothing from the file anywhere.`);
    if (olds.length) { await head("Older copies"); for (const q of olds) await para(`“${q.name}”${q.changed ? `, last changed ${day(q.changed)},` : ""} shares ${num(q.shared)} of its ${num(q.rings)} batches with this file. Stamps are random eight-character values, so the same ones in both files mean that the two share a history.`); }

    /* ---- 4. every stamp ---- */
    page(); await head("Every batch in the file", 22, 8); const all = d.rings, big = all.length > 240 ? new Set([...all].sort((a, b) => b.n - a.n).slice(0, 240).map(r => r.id)) : null, firstOf = new Map(); for (const s of d.paras) for (const q of s) if (q.id && !firstOf.has(q.id) && q.t.trim()) firstOf.set(q.id, q.t.trim().replace(/\s+/g, " "));
    if (big) await para(`The ${num(240)} largest of ${num(all.length)}, in the order they first appear.`, { c: SOFT });
    const cols = [M, M + 34, M + 104, M + 150, M + 214], row = async (v, f, c) => { for (let i = 0; i < v.length; i++) { let t = v[i]; if (i === 4) { const w = PW - M - cols[4]; if (width(f, t, 9.5) > w) { while (t.length > 1 && width(f, t + "…", 9.5) > w) t = t.slice(0, -1); t = t.trimEnd() + "…"; } } await put(t, cols[i], y, f, 9.5, c); } };
    y -= 12; await row(["No.", "Stamp", "Words", "Share", "Starts with"], h8, INK); y -= 6;
    for (const r of all) { if (big && !big.has(r.id)) continue; if (y - 15 < BOT) { page(); y -= 12; await row(["No.", "Stamp", "Words", "Share", "Starts with"], h8, INK); y -= 6; } y -= 14; const sh = r.n / d.letters * 100; await row([String(r.i + 1), r.id, num(Math.max(1, r.words)), sh < .1 ? "under 0.1%" : `${sh < 10 ? sh.toFixed(1) : Math.round(sh)}%`, firstOf.get(r.id) || ""], s4, INK); }

    /* ---- 5. everything else the file says ---- */
    y -= 26; room(210); await head("File details", 18, 4); const T = [["Name", file.name], ["Size", `${num(file.size)} bytes`], ["Words", num(d.words)], ["Made with", [d.made, d.version].filter(Boolean).join(" ")]];
    if (!d.stock) T.push(["Created", d.created && day(d.created)], ["Last changed", d.changed && day(d.changed)], ["Open for", d.minutes === null ? "" : `${mins(d.minutes)} in total`], ["Times saved", d.saves ? num(d.saves) : ""], ["Author", d.author], ["Last saved by", d.last]);
    if (d.dated.length) { const a = d.dated.map(q => q.at).filter(q => !isNaN(new Date(q))).sort(); T.push(["Tracked changes", `${num(d.dated.length)}${a.length ? `, from ${day(a[0])} to ${day(a[a.length - 1])}` : ""}`]); }
    T.push(["Stamps on file", `${num(d.table)}, including ones that came with the template or were later deleted`]);
    for (const [k, v] of T) { if (!v) continue; room(17); y -= 17; await put(k, M, y, h8, 10.5); let t = v; while (width(s4, t, 10.5) > PW - 2 * M - 110 && t.length > 4) t = t.slice(0, -2); await put(t === v ? v : t.trimEnd() + "…", M + 110, y, s4, 10.5); }
    y -= 12; await para("These come from the file’s own properties. “Open for” counts every minute the file was open. Properties and stamps can be altered by someone with the skill to do it, so compare them with the copy you already have.", { s: 10.5, c: SOFT });
    await head("Sources", 18, 4); const src = [
      "Spennemann, D. H. R., & Singh, C. L. (2023). The Generation of Revision Identifier (rsid) Numbers in MS Word: Implications for Document Analysis. International Journal of Digital Curation, 18(1). doi.org/10.2218/ijdc.v18i1.870",
      "Johnson, C., & Davies, R. (2020). Using Digital Forensic Techniques to Identify Contract Cheating: A Case Study. Journal of Academic Ethics. doi.org/10.1007/s10805-019-09358-w",
      "The Caine Prize for African Writing (2026). Statement of November 11, 2026, confirming its winner after a review that included “metadata analysis of drafts written by the author.” caineprize.com/press",
      o.who === 2 ? "" : "Turnitin. AI writing detection capabilities, frequently asked questions, updated December 14, 2026. It says the AI score “should not be used as the sole basis for action” against a student.",
      o.esl && o.who !== 2 ? "Liang, W., Yuksekgonul, M., Mao, Y., Wu, E., & Zou, J. (2023). GPT detectors are biased against non-native English writers. Patterns, 4(7). arxiv.org/abs/2304.02819" : ""].filter(Boolean);
    for (const t of src) await para(t, { s: 10, gap: 6 });
    for (let i = 0; i < pages.length; i++) { pg = pages[i]; await put(o.sample ? "A sample, made from an invented paper by an invented student" : "Made with Count the Rings, which isn’t connected to Microsoft, Turnitin or any school", M, 34, h5, 9, SOFT); const t = `${i + 1} of ${pages.length}`; await put(t, PW - M - width(h5, t, 9), 34, h5, 9, SOFT); }
    return doc.save();
  }
  return { make };
})();
