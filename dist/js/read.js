/* Reads a .docx in the browser and works out how it was written.
   Word stamps the text typed between two saves with one number (w:rsidR). We call each stamp a ring.
   No DOM and no network here, so the same file runs in the browser and in the study under study/. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.Reader = make(); })(typeof self !== "undefined" ? self : this, function () {
  const NS = new Set(["http://schemas.openxmlformats.org/wordprocessingml/2006/main", "http://purl.oclc.org/ooxml/wordprocessingml/main"]);
  const ENT = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
  const un = s => s.indexOf("&") < 0 ? s : s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(Math.min(0x10ffff, parseInt(e[1] === "x" || e[1] === "X" ? e.slice(2) : e.slice(1), e[1] === "x" || e[1] === "X" ? 16 : 10) || 32)) : ENT[e] ?? m);
  const TOK = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([\w.\-]+(?::[\w.\-]+)?)((?:\s+[\w.\-:]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  const ATT = /([\w.\-:]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  const atts = s => { const o = {}; let m; ATT.lastIndex = 0; while ((m = ATT.exec(s))) o[m[1]] = un(m[2] ?? m[3]); return o; };
  /* Walks an XML string. on.open(name, attributesText, selfClosed), on.close(name), on.text(text) */
  function walk(xml, on) { let m; TOK.lastIndex = 0; while ((m = TOK.exec(xml))) { if (m[3] !== undefined) { if (m[2]) on.close?.(m[3]); else { on.open?.(m[3], m[4], !!m[5]); if (m[5]) on.close?.(m[3]); } } else if (m[6] !== undefined) on.text?.(un(m[6])); else if (m[1] !== undefined) on.text?.(m[1]); } }
  /* The prefix Word used for its own namespace, nearly always "w". */
  function prefix(xml) { const head = xml.slice(0, 20000), re = /xmlns:([\w.\-]+)\s*=\s*["']([^"']+)["']/g; let m; while ((m = re.exec(head))) if (NS.has(m[2])) return m[1] + ":"; return "w:"; }
  const stamp = v => { v = (v || "").toUpperCase(); return /^[0-9A-F]{8}$/.test(v) && v !== "00000000" ? v : ""; };

  /* -> { paras: [[{ id, t }]], dated: [{ kind, at }] }  id "" means the text carries no stamp */
  function body(xml) {
    const w = prefix(xml), P = w + "p", R = w + "r", T = w + "t", FB = "mc:Fallback", paras = [], open = [], runs = [], dated = []; let skip = 0, inT = 0, moved = 0;
    const put = t => { const r = runs[runs.length - 1], p = open[open.length - 1]; if (!r || !p || !t || moved) return; const id = r.id || p.id, l = p.s[p.s.length - 1]; if (l && l.id === id) l.t += t; else p.s.push({ id, t }); };
    walk(xml, {
      open(n, a, self) {
        if (n === FB) { if (!self) skip++; else skip++; return; }
        if (skip) return;
        if (n === P) { const o = atts(a), p = { id: stamp(o[w + "rsidRDefault"]) || stamp(o[w + "rsidR"]), s: [] }; open.push(p); paras.push(p); }
        else if (n === R) { const o = atts(a); runs.push({ id: stamp(o[w + "rsidR"]) }); }
        else if (n === T) inT++;
        else if (n === w + "tab" && runs.length) put("\t"); else if ((n === w + "br" || n === w + "cr") && runs.length) put("\n"); else if (n === w + "noBreakHyphen" && runs.length) put("-");
        else if (n === w + "moveFrom" && !self) moved++;
        if (n === w + "ins" || n === w + "del") { const o = atts(a); if (o[w + "date"]) dated.push({ kind: n === w + "ins" ? "add" : "cut", at: o[w + "date"] }); }
      },
      close(n) {
        if (n === FB) { skip = Math.max(0, skip - 1); return; }
        if (skip) return;
        if (n === T) inT = Math.max(0, inT - 1); else if (n === R) runs.pop(); else if (n === P) open.pop(); else if (n === w + "moveFrom") moved = Math.max(0, moved - 1);
      },
      text(t) { if (!skip && inT) put(t); }
    });
    return { paras: paras.map(p => p.s).filter(s => s.some(x => x.t.trim())), dated };
  }

  const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff]/g;
  /* Words, with each Chinese or Japanese character or Korean syllable block counting as one. */
  const count = t => { const c = (t.match(CJK) || []).length, s = t.replace(CJK, " ").match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’\-.]*/gu); return c + (s ? s.length : 0); };
  const letters = t => (t.match(/[\p{L}\p{N}]/gu) || []).length;
  const pick = (xml, tag) => { const m = new RegExp("<(?:[\\w.\\-]+:)?" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w.\\-]+:)?" + tag + ">").exec(xml || ""); return m ? un(m[1]).trim() : ""; };

  /* files: { "word/document.xml": string, ... } -> everything the page and the evidence file need */
  function read(files) {
    const doc = files["word/document.xml"]; if (!doc) throw new Error("not-word");
    const { paras, dated } = body(doc), set = files["word/settings.xml"] || "", app = files["docProps/app.xml"] || "", core = files["docProps/core.xml"] || "";
    const size = new Map(); let total = 0, bare = 0;
    for (const s of paras) for (const x of s) { const n = letters(x.t); total += n; if (x.id) size.set(x.id, (size.get(x.id) || 0) + n); else bare += n; }
    /* A ring has to have left at least two letters or numerals, so a stray comma never counts as one. */
    const rings = [...size].filter(([, n]) => n >= 2).map(([id, n], i) => ({ id, n, i })), at = new Map(rings.map(r => [r.id, r]));
    for (const r of rings) { r.words = 0; r.paras = 0; }
    let mixed = 0;
    for (const s of paras) { const here = new Set(); for (const x of s) { const r = at.get(x.id); if (r) { r.words += count(x.t); here.add(r); } } here.forEach(r => r.paras++); if (here.size > 1) mixed++; }
    const stamped = rings.reduce((a, r) => a + r.n, 0), biggest = rings.reduce((a, r) => Math.max(a, r.n), 0);
    const table = new Set((set.match(/rsid(?:Root)?\s[^>]*?val="([0-9A-Fa-f]{8})"/g) || []).map(x => x.slice(-9, -1).toUpperCase())).size;
    const made = pick(app, "Application"), num = v => /^\d+$/.test(v) ? +v : null, when = v => /^\d{4}-\d\d-\d\dT/.test(v) ? v : "";
    return {
      paras, rings, dated, words: paras.reduce((a, s) => a + count(s.map(x => x.t).join("")), 0), letters: total,
      stamped: total ? stamped / total : 0, bare: total ? bare / total : 0, top: total ? biggest / total : 0, mixed: paras.length ? mixed / paras.length : 0, mixedN: mixed,
      table, minutes: num(pick(app, "TotalTime")), saves: num(pick(core, "revision")), made, version: pick(app, "AppVersion"),
      created: when(pick(core, "created")), changed: when(pick(core, "modified")), author: pick(core, "creator"), last: pick(core, "lastModifiedBy"),
      /* python-docx and other tools ship Word's blank template with a fixed 2013 date, so its dates and app name mean nothing */
      stock: pick(core, "created").startsWith("2013-12-23T23:15"), google: /w:rsidR="00000000"/.test(doc.slice(0, 400000)) && !rings.length, libre: /LibreOffice|OpenOffice/i.test(made), cleaned: /removePersonalInformation|removeDateAndTime/.test(set)
    };
  }

  /* How far the file can help. Used by the page, the prices and the evidence file, so they never disagree. */
  function verdict(d) {
    if (d.words < 60) return "short";
    if (d.rings.length <= 1) return "none";
    if (d.rings.length >= 8 && d.top <= .5) return "strong";   /* most of the text did not arrive in one go */
    if (d.rings.length >= 4 && d.top <= .8) return "some";
    return "thin";
  }
  return { read, body, count, letters, verdict, walk };
});
