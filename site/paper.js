/* Written by scripts/seo/build.mjs from site/landing.js, PAPER_DRAW: change it there. */
self.placettaPaper = {
  esc: s => String(s).split("&").join("&amp;").split("<").join("&lt;").split('"').join("&quot;"),
  pc: (n, of) => +(n / of * 100).toFixed(2) + "%",
  /** The answers, in the order a pen reaches them. f: the visitor's own words ({name, city, st}); what they haven't
   *  said yet stays the example's, lighter. ph: what stands where a store's name goes until there is one. */
  rows(j, f, ph) {
    const { esc, pc } = this;
    return j.on.map((r, i) => {
      if (typeof r[3] !== "string") return `<b style="left:${pc(r[0], j.w)};top:${pc(r[1], j.h)};width:${pc(r[2], j.w)};height:${pc(r[3], j.h)};--i:${i}"${f ? ' class="ex"' : ""}></b>`;
      const [x, y, size, text, k, w, cells] = r, at = f && f.city && f.st ? f.city + ", " + f.st : "";
      const mine = f && (k === "n" || (k === "c" && f.city) || (k === "s" && f.st) || (k === "a" && at)), say = !mine ? text : k === "n" ? f.name || ph : k === "c" ? f.city : k === "s" ? f.st : at;
      const s = +Math.max(5, Math.min(k === "n" ? Math.max(size, 9) : size, (w - 3) / Math.max(1, say.length * .54))).toFixed(1), cls = [cells ? "cb" : "", f && !mine ? "ex" : "", mine ? (k !== "n" ? "me" : f.name ? "me nm" : "me nm ask") : ""].filter(Boolean).join(" ");
      return `<i style="left:${pc(x, j.w)};top:${pc(y - s * .85, j.h)};--s:${s};--i:${i}${cells ? `;width:${pc(w, j.w)};--c:${cells}` : ""}"${cls ? ` class="${cls}"` : ""}>${cells ? [...say].slice(0, cells).map(c => `<u>${esc(c)}</u>`).join("") : esc(say)}</i>`;
    }).join("");
  },
  /** The sheet's own measures, and where it's cut: below the line the owner signs, or the last answer. */
  size(j) { const l = j.on[j.on.length - 1]; return `--w:${j.w};--cut:${Math.round(Math.min(j.h, j.sign ? j.sign[1] + j.sign[3] + 16 : Math.max(j.w, l[1] + 46)))}`; },
  /** Odelia is the pen: she goes from answer to answer and comes to rest where the owner signs. */
  fly(j) {
    const u = n => +(n / j.w * 100).toFixed(1) + "cqw", at = (x, y) => `transform:translate(calc(${u(x)} - 50%),calc(${u(y)} - 96%))`, n = j.on.length, step = Math.max(1, Math.round(n / 14)), out = [];
    for (let i = 0; i < n; i += step) { const r = j.on[i], t = typeof r[3] === "string"; out.push(`${+((i + .6) / n * 92).toFixed(1)}%{${at(t ? r[0] + Math.min(r[5], r[3].length * r[2] * .5) : r[0] + r[2], t ? r[1] - r[2] : r[1])}}`); }
    const e = j.sign || (r => typeof r[3] === "string" ? [r[0], r[1], Math.min(r[5], r[3].length * r[2] * .5), 0] : r)(j.on[n - 1]);
    return `@keyframes papFly{0%{${at(j.w * .5, 0)}}${out.join("")}100%{transform:translate(calc(${u(e[0] + e[2])} - ${j.sign ? 96 : 50}%),calc(${u(e[1] + (e[3] || 0) / 2)} - ${j.sign ? 50 : 96}%))}}`;
  },
  /** The sheet's inside: the picture, the answers, the line the owner signs, and Odelia. */
  sheet(id, j, f, w) {
    const { esc, pc } = this, n = j.on.length;
    return `<style>${this.fly(j)}</style><img src="/img/paper/${id}.webp" width="${Math.round(j.w * 5 / 3)}" height="${Math.round(j.h * 5 / 3)}" alt="${esc(w.alt)}" decoding="async" fetchpriority="low"><div class="pap-i" aria-hidden="true" style="--n:${n};--d:${Math.min(95, Math.round((f || w.quick ? 1500 : 3200) / n))}ms">${this.rows(j, f, w.name)}${j.sign ? `<em style="left:${pc(j.sign[0], j.w)};top:${pc(j.sign[1] - 2, j.h)};width:${pc(j.sign[2], j.w)};height:${pc(j.sign[3] + 4, j.h)}"><span>${esc(w.sign)}</span></em>` : ""}<span class="pap-o"><svg viewBox="0 0 100 100"><use href="#od-av"/></svg></span></div>`;
  },
};
