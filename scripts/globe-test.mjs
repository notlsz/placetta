#!/usr/bin/env node
/* npm run test:globe: the globe on /visas and /together, and the link friends share (docs/VISAS.md, "Where can we all go?").
     1. its shapes are what scripts/world-shapes.mjs makes, and every place on /visas has a point;
     2. it is drawn at its extremes (no size, no number, every turn, a country behind the edge) on a canvas that throws on a
        negative radius or a number that isn't one: docs/LESSONS.md, "Every third-party visual";
     3. a color never disagrees with the answer: across every passport and place, green is never sold a visa, what is sold is
        never green, and what several travelers see is what the one with the most to do needs;
   and in a real browser, on the page as built, under the site's Content-Security-Policy, at a phone's, a tablet's and a
   laptop's width, in English and Chinese:
     4. the page says something before any script: the same count the script then shows;
     5. a friend's passport changes the count to the rule's own, their face stands in the row, and it can be taken off again;
     6. a place tapped says what each traveler needs, and Escape puts it away;
     7. the link is made on the press, before any server answers; the friend who opens it joins with one press, takes the seat
        already kept for that passport, and what they mark reaches the first;
     8. a server that can't be reached, or that knows nothing of the trip, takes nobody off the screen;
     9. the picture is drawn with a code to the same link, and nothing of it leaves the page;
    10. on /visas each shortcut and each destination in the list says what this passport needs before it is chosen, "bali" finds
        Indonesia, and an answer can be passed on;
    11. less motion asked for: it neither turns by itself nor flies; off the screen it draws nothing.
    12. a machine that can't keep up gets a globe that rests sharp;
    13. the lit globe (site/globe-gl.js): every country is cut out whole, faces outward, and knows its neighbors; drawn on a card,
        it is the color the answer is; a machine with no card, or whose card goes away, has the plain one;
    14. a hand on it: two fingers and the buttons come closer, the wheel alone scrolls the page, names and pictures keep out of
        each other's way, and it is whole again once it has left the screen;
    15. the spin stops on a place that asks nobody on the trip for a visa, and a whale has something to say.
   The group's own function (visa_group) is played here by a stand-in with the same rules; supabase/tests/visa_groups.sql
   holds the real one to them. Before it: npm run site:check && npm run seo. Exits 1 on any failure. */
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { runInThisContext } from "node:vm";

const ROOT = resolve(new URL("..", import.meta.url).pathname), SITE = join(ROOT, "site"); process.chdir(ROOT);
let bad = 0, good = 0; const ok = (c, m, more = "") => { if (c) good++; else bad++; console.log((c ? "ok   " : "FAIL ") + m + (c || !more ? "" : "  -> " + String(more).slice(0, 400))); };

/* 1 ------------------------------------------------------------------ */
{ let out = "", held = true; try { out = execFileSync(process.execPath, ["scripts/world-shapes.mjs", "--check"], { encoding: "utf8" }); } catch (e) { held = false; out = e.stderr || e.message; } ok(held, "the shapes are the ones the script makes, a point for every place", out.trim()); }

/* 2 ------------------------------------------------------------------ */
runInThisContext(readFileSync("site/globe.js", "utf8")); runInThisContext(readFileSync("site/visas.js", "utf8"));
const G = globalThis.__globe, W = JSON.parse(readFileSync("site/data/world.json", "utf8")), D = JSON.parse(readFileSync("site/data/visas.json", "utf8"));
{
  const calls = { arc: 0, lineTo: 0, fill: 0 }, fine = (n, a) => { for (const x of a) if (typeof x === "number" && !Number.isFinite(x)) throw new Error(`${n}(${a.join(", ")})`); };
  const grad = { addColorStop: (t, c) => { fine("addColorStop", [t]); if (t < 0 || t > 1 || !c) throw new Error("addColorStop " + t); } };
  const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { fine(k, a); if (k === "arc" && a[2] < 0) throw new Error("arc radius " + a[2]); if (k === "ellipse" && (a[2] < 0 || a[3] < 0)) throw new Error("ellipse radius"); if (k === "createRadialGradient") { if (a[2] < 0 || a[5] < 0) throw new Error("gradient radius"); return grad; } if (k in calls) calls[k]++; }, set: (o, k, v) => { if (typeof v === "number" && !Number.isFinite(v)) throw new Error(`${String(k)} = ${v}`); o[k] = v; return true; } });
  const places = G.build(W), codes = Object.keys(W.pins), img = { naturalWidth: 192 }; let threw = "";
  const go = o => { try { G.draw(ctx, { places, m: G.turn(0, 0), cx: 300, cy: 300, R: 280, now: 1000, ...o }); } catch (e) { threw = threw || e.message; } };
  for (let lng = -180; lng <= 180; lng += 15) for (const lat of [-90, -70, -20, 0, 20, 78, 90]) go({ m: G.turn(lng, lat), at: codes[Math.abs(lng) % 250], hot: codes[(Math.abs(lng) + 7) % 250] });
  for (const R of [0, -5, NaN, Infinity, 1, 0.001, 4000]) go({ R });
  for (const now of [0, NaN, -1e9, 1e15, Infinity]) go({ now, ways: [{ from: "US", to: "TH", t0: 0, ms: 900 }, { from: "TH", to: "TH", t0: 0, ms: 0 }, { from: "NZ", to: "ES", t0: 500, ms: 1000 }, { from: "??", to: "US", t0: 0, ms: 1 }], faces: [{ cc: "US", img, t0: 0 }, { cc: "US", img, t0: NaN }, { cc: "ZZ", img, t0: 0 }, { cc: "KI", img: null, t0: 0 }] });
  for (let t = 0; t <= 1500; t += 25) go({ now: t, m: G.turn(100, 10), ways: ["US", "CN", "IN", "GB", "NZ", "GL", "AQ"].map(from => ({ from, to: "TH", t0: 200, ms: 900 })), at: "TH" });
  // what stands on it, from every distance, with numbers that aren't
  const marks = codes.slice(0, 40).map((cc, i) => ({ cc, img, t: [0, 0.3, 1, 1.2, NaN][i % 5] })), life = [[0, 0], [180, 89], [-60, -80]].map(([a, b], i) => ({ img, at_: G.unit(a, b), size: [32, 0, NaN][i], beat: i, hop: i * 500 }));
  for (const far of [G.stand(1), G.stand(2.5), G.stand(7), 1, 0.5, NaN, Infinity]) for (const now of [0, 900, NaN, 1e12]) go({ m: G.turn(30, 40, far), now, marks, life, clouds: [{ lng: 0, lat: 10, size: 60, pace: 1, img }, { lng: NaN, lat: 0, size: 60, pace: 1, img }], names: [{ text: "France", x: 3, y: 4, t: 0.5, s: 12, w: 600 }, { text: "", x: NaN, y: 0, t: 1, s: 0, w: 600 }], party: [{ t0: now - 300, vx: 3, vy: -4, s: 8, r: 1, vr: 3, c: "#fff" }], jet: img, lit: far === G.stand(2.5), at: "FR", hot: "ES", W: 600, H: 600 });
  // a change halfway, from and to every color
  for (const p of Object.values(places)) { p.from = G.COLOR.first; p.to = G.COLOR.free; p.t0 = 900; } go({}); go({ calm: true });
  ok(!threw && calls.fill > 5000, "drawn at every turn, at no size and with numbers that aren't: the canvas is never handed a bad one", threw);
  const near = (a, b) => Math.abs(a - b) < 0.2; let off = [];
  for (const [cc, [lng, lat]] of Object.entries(W.pins)) { const m = G.turn(lng + 9, G.clamp(lat - 7, -80, 80)), [x, y, z] = G.see(G.unit(lng, lat), m), u = G.under(x, y, m); if (z <= 0 || !u || !near(((u[0] - lng + 540) % 360) - 180, 0) || !near(u[1], lat)) off.push(cc); }
  ok(!off.length && G.under(1.2, 0, G.turn(0, 0)) === null, "a tap finds the place it is on, and nothing off the globe", off.join(" "));
  const long = Math.max(...Object.values(places).flatMap(p => p.rings.flat().map(r => { let most = 0; for (let i = 3; i < r.length; i += 3) most = Math.max(most, G.apart([r[i], r[i + 1], r[i + 2]], [r[i - 3], r[i - 2], r[i - 1]])); return most; })));
  ok(long < 0.13, "no border cuts through the globe, across the date line either", long);
}

/* 13a the cutting ---------------------------------------------------- */
{
  runInThisContext(readFileSync("site/globe-gl.js", "utf8")); const { mesh, flat } = globalThis.__globeGL, F = JSON.parse(readFileSync("site/data/world-fine.json", "utf8")), M = {}, codes = Object.keys(G.build(W)), mod = { exports: {} };
  new Function("module", "exports", readFileSync("site/vendor/earcut.min.js", "utf8"))(mod, mod.exports); const earcut = mod.exports.default || mod.exports;
  const t0 = performance.now(); let slices = 0; for (const _ of mesh(F, codes, earcut, M)) slices++; const ms = performance.now() - t0;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], S = 32767, at = i => [M.top[i * 3] / S, M.top[i * 3 + 1] / S, M.top[i * 3 + 2] / S];
  // the area under every country's triangles, on the ball, against the area its borders enclose (Green's theorem along each border, on the ball)
  const got = {}, inward = {}; let longest = 0; for (let i = 0; i < M.tri.length; i += 3) { const [a, b, c] = [at(M.tri[i]), at(M.tri[i + 1]), at(M.tri[i + 2])], k = codes[M.who[M.tri[i]]], v = dot(a, cross(b, c)); got[k] = (got[k] || 0) + 2 * Math.atan2(v, 1 + dot(a, b) + dot(b, c) + dot(c, a)); if (v < -1e-7) inward[k] = (inward[k] || 0) + 1; longest = Math.max(longest, G.apart(a, b), G.apart(b, c), G.apart(c, a)); }
  const L = F.arcs.map(a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) o.push([(x += a[i]) / F.q, (y += a[i + 1]) / F.q]); return o; }), RAD = Math.PI / 180;
  const ringArea = r => { let sum = 0, round = 0; for (let i = 0; i < r.length; i++) { const [x, y] = r[i], [X, Y] = r[(i + 1) % r.length]; let d = X - x; if (d > 180) d -= 360; if (d < -180) d += 360; round += d; const n = Math.max(1, Math.ceil(Math.abs(d) / 2)); for (let j = 0; j < n; j++) { const p = (y + (Y - y) * (j / n)) * RAD, q = (y + (Y - y) * ((j + 1) / n)) * RAD; sum += d / n * RAD * (Math.sin(p) + Math.sin(q)) / 2; } } return Math.abs(round) > 180 ? 2 * Math.PI - Math.abs(sum) : Math.abs(sum); };
  const want = {}; for (const [cc, polys] of Object.entries(F.shapes)) for (const poly of polys) poly.forEach((ring, i) => { const r = ring.flatMap(k => (k < 0 ? [...L[~k]].reverse() : L[k]).slice(0, -1)); want[cc] = (want[cc] || 0) + (i ? -1 : 1) * ringArea(r); });
  // a country smaller than a thousandth of France is a few points: its border may cross itself where it was simplified
  const off = Object.keys(want).filter(c => Math.abs((got[c] || 0) - want[c]) > Math.max(want[c] * 0.012, 4e-6)).map(c => `${c} ${((got[c] || 0) / want[c]).toFixed(3)}`);
  ok(Object.keys(want).length > 230 && !off.length && want.AQ > 0.28, `${Object.keys(want).length} countries cut into ${(M.tri.length / 3).toLocaleString("en-US")} pieces, each covering what its border encloses`, off.join("; "));
  ok(!Object.values(inward).some(n => n > 2) && longest < 0.2, "every piece faces outward, and none is long enough to sink into the ball", JSON.stringify([inward, longest]));
  // each piece of border knows the country on its left and on its right: a step to either side lands there
  const rings = Object.entries(F.shapes).map(([cc, polys]) => [codes.indexOf(cc) < 0 ? 255 : codes.indexOf(cc), polys.map(p => p.map(ring => { const r = flat(ring.flatMap(k => (k < 0 ? [...L[~k]].reverse() : L[k]).slice(0, -1))), d = r[0][0] - r[r.length - 1][0], xs = r.map(q => q[0]); if (Math.abs(d) > 180) { const to = r[0][0] - Math.sign(d) * 360; r.push([to, r[0][1]], [to, -90], [r[0][0], -90]); } return { r, a: Math.min(...xs), b: Math.max(...xs) }; }))]);
  const inRing = ({ r, a, b }, x0, y) => { for (const x of [x0 - 360, x0, x0 + 360]) { if (x < a || x > b) continue; let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; if (c) return true; } return false; };
  const who = (x, y) => { for (const [k, polys] of rings) for (const p of polys) if (inRing(p[0], x, y) && !p.slice(1).some(h => inRing(h, x, y))) return k; return 255; };
  let right = 0, asked = 0; const amiss = {}; const N = M.from.length / 3; for (let i = 7; i < N; i += 61) {
    const a = [0, 1, 2].map(k => M.from[i * 3 + k] / S), b = [0, 1, 2].map(k => M.to[i * 3 + k] / S), ll = v => [Math.atan2(v[1], v[0]) / RAD, Math.asin(Math.max(-1, Math.min(1, v[2]))) / RAD], [x1, y1] = ll(a), [x2, y2] = ll(b), cos = Math.cos((y1 + y2) / 2 * RAD), dx = (x2 - x1) * cos, dy = y2 - y1, n = Math.hypot(dx, dy); if (n < 0.12 || Math.abs(x2 - x1) > 90 || Math.abs(y1) > 80) continue;
    const e = 0.02, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, l = who(mx - dy / n * e / cos, my + dx / n * e), r = who(mx + dy / n * e / cos, my - dx / n * e); if (l === r) continue; asked++; if (l === M.sides[i * 2] && r === M.sides[i * 2 + 1]) right++; else { const k = `${codes[M.sides[i * 2]] || "sea"}|${codes[M.sides[i * 2 + 1]] || "sea"} is ${codes[l] || "sea"}|${codes[r] || "sea"}`; amiss[k] = (amiss[k] || 0) + 1; }
  }
  ok(asked > 150 && right / asked > 0.985, `each border knows its two sides: ${right} of ${asked} looked at`, JSON.stringify(amiss).slice(0, 380));
  ok(ms < 1500 && slices > 200, `cut in ${Math.round(ms)} ms, in ${slices} slices with room for a hand between them`);
  const kb = f => Math.round(statSync(join(SITE, f)).size / 1024); ok(kb("img/globe/ground.webp") <= 120 && kb("data/world-fine.json") <= 190 && kb("globe-gl.js") <= 36 && kb("vendor/earcut.min.js") <= 14, `light enough for a phone: ground ${kb("img/globe/ground.webp")} KB, borders ${kb("data/world-fine.json")} KB before the wire shrinks them`);
  // closer and further: a point and the place under it stay each other's at every distance
  let worst = 0; for (const z of [1, 1.3, 2, 3.7, 7]) for (let lng = -170; lng < 180; lng += 23) for (let lat = -65; lat <= 75; lat += 14) { const m = G.turn(lng, lat, G.stand(z)); for (const [a, b] of [[0, 0], [2, 1], [-4, 3], [7, -5]]) { const v = G.unit(lng + a, lat + b), [x, y, zz] = G.see(v, m); if (zz <= 0.02) continue; const u = G.under(x, y, m); worst = Math.max(worst, u ? Math.hypot(((u[0] - lng - a + 540) % 360) - 180, u[1] - lat - b) : 99); } }
  ok(worst < 1e-6 && Math.abs(G.larger(G.turn(0, 0, G.stand(3))) - 3) < 1e-6, "as close as it goes, a finger still finds the place under it", worst);
}

/* 3 ------------------------------------------------------------------ */
const P = Object.fromEntries(D.places.map(p => [p.code, p])), CODES = [...D.places.map(p => p.code), ...D.more.map(m => m[0])], WAY = globalThis.__visaWay, RANK = { home: 0, free: 1, easy: 2, open: 3, first: 4, no: 5 };
const MORE = Object.fromEntries(D.more.map(m => [m[0], { code: m[0], routes: [], ...(m[3] ? { advise: [m[3], m[4], m[5]] } : {}) }])), way = (c, who, has) => WAY(P[c] || MORE[c], who, D.need, has);
// "CN-US-SCH" is a Chinese passport with a United States and a Schengen visa in it, as a link writes it
const together = who => { const n = {}; for (const c of CODES) { let k = "home"; for (const w of who) { const x = way(c, w.split("-")[0], w.slice(w.split("-")[0].length)).k; if (RANK[x] > RANK[k]) k = x; } n[k] = (n[k] || 0) + 1; } return n; };
{
  const wrong = [], seen = {}; let n = 0;
  for (const [who] of D.passports) for (const c of CODES) {
    const p = P[c] || MORE[c], w = way(c, who), a = globalThis.__visaAnswer(p, who, D.need), sold = a.st === "need" || (a.r && a.r.sell && (!a.st || a.st === "own")); n++; seen[w.k] = (seen[w.k] || 0) + 1;
    if (!(w.k in RANK) || !globalThis.__visaSay(w, 0) || !globalThis.__visaSay(w, 1) || !globalThis.__visaSay(w, 0, true) || !globalThis.__visaSay(w, 1, true)) wrong.push(`${who}>${c} says nothing`);
    if (sold && (w.k === "free" || w.k === "home") && c !== who) wrong.push(`${who}>${c} is sold and green`);
    if ((a.st === "free" || (a.st === "own" && !!a.r.free)) !== (w.k === "free") && c !== who) wrong.push(`${who}>${c} ${a.st} but ${w.k}`);
    if (c !== who && ((a.st === "changed" || (!a.st && !a.needs && !(a.r && a.r.only))) !== (w.k === "open") || (a.st === "no") !== (w.k === "no"))) wrong.push(`${who}>${c} ${a.st} but ${w.k}`);
  }
  ok(!wrong.length && n > 50000, `green, mint and white say what the answer says, for ${n} trips`, wrong.slice(0, 6).join("; "));
  // the side a picture shows: never less green in sight than from anyone's own country
  const pl = G.build(W), few = [["US"], ["CN"], ["IN"], ["GB", "IN"], ["US", "CN", "IN"], ["JP", "BR"], ["NG", "US"]].flatMap(who => {
    const free = CODES.filter(c => { let k = "home"; for (const w of who) { const x = way(c, w).k; if (RANK[x] > RANK[k]) k = x; } return k === "free"; }).map(c => pl[c]).filter(x => x && x.pin), big = v => free.reduce((n, x) => { const d = x.pin[0] * v[0] + x.pin[1] * v[1] + x.pin[2] * v[2]; return n + (d > 0.25 ? d * (3 + Math.min(x.size, 14) ** 1.5) : 0); }, 0);
    const s = G.side(free, []), at = big(G.unit(s.lng, s.lat)); return who.filter(w => big(pl[w].pin) > at * 1.03).map(w => who.join("+") + " from " + w); });
  ok(!few.length && G.side([], []).lat === 10, "the picture faces the side with the most green on it", few.join("; "));
  // a visa already held only ever opens a place: its own country, or one whose government says so; never for that country's own citizens
  const H = D.need.held, bad = [], opened = {}; for (const [who] of D.passports) for (const c of CODES) { const a = way(c, who); for (const v of Object.keys(H.v)) { const b = way(c, who, "-" + v); if (b.v) { (opened[v] = opened[v] || new Set()).add(c); const own = H.v[v][4].includes(c);
    if (!["first", "easy", "open"].includes(a.k) || b.v !== v || H.v[v][4].includes(who) || !!b.own !== own || (!own && !(H.by[c] || []).some(h => h[0].includes(v))) || !globalThis.__visaSay(b, 0).includes(H.v[v][0]) || !globalThis.__visaSay(b, 1).includes(H.v[v][1])) bad.push(`${who}>${c} on ${v}`); } else if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${who}>${c} changed`); } }
  const said = v => [...H.v[v][4], ...Object.keys(H.by).filter(c => H.by[c].some(h => h[0].includes(v)))]; for (const v of Object.keys(H.v)) if ([...opened[v]].some(c => !said(v).includes(c)) || said(v).some(c => !opened[v].has(c))) bad.push(`${v} opens ${[...opened[v]].join()}`);
  ok(!bad.length && Object.values(H.by).flat().every(h => h[1] && h[2] && h[3].length > 40 && h[3].length < 420 && /^https:\/\/[^/]*(gob|gov|go\.cr|embassyofpanama\.org|consulado\.pe)/.test(h[4])), `a visa already held opens its own country and the places that take it, each on its own government's words: a US one ${opened.US.size}, a Schengen one ${opened.SCH.size}`, bad.slice(0, 5).join("; "));
  ok(way("GU", "NG", "-US").k !== "free" && way("US", "CN", "-US").own === 1 && way("FR", "CN", "-SCH").own === 1 && way("GB", "CN", "-SCH").k === "first", "a passport the United States bars isn't let into Guam on its visa, and a visa covers its own country and not its neighbor");
  const all_ = (...who) => together(who).free; ok(all_("CN-US") > all_("CN") + 8 && all_("CN-SCH") > all_("CN") + 30 && all_("US", "CN-US") > all_("US", "CN") + 7 && all_("US", "CN-US", "IN-US") > all_("US", "CN", "IN") + 8, `a Chinese passport opens ${all_("CN")}, with a US visa ${all_("CN-US")}, with a Schengen visa ${all_("CN-SCH")}; an American and a Chinese friend ${all_("US", "CN")}, with a US visa ${all_("US", "CN-US")}, and a Schengen one ${all_("US", "CN-US-SCH")}`);
  // a visa's own page (/visas/with-a-schengen-visa): the numbers it gives sixteen passports are the globe's, and it names every place that takes it
  const lies = []; for (const v of ["US", "SCH", "GB", "CA", "JP"]) { const h = readFileSync(join(SITE, `visas/with-a-${H.v[v][0].toLowerCase().replace(/ /g, "-")}.html`), "utf8"), rows = [...h.matchAll(/<tr><td>([^<]+)<\/td><td>(\d+)<\/td><td>(\d+)<\/td><\/tr>/g)], at = Object.keys(H.by).filter(c => H.by[c].some(x => x[0].includes(v)));
    if (rows.length < 12) lies.push(`${v}: ${rows.length} rows`); for (const [, name, a, b] of rows) { const w = (D.passports.find(p => p[1] === name || p[2] === name) || [])[0]; if (!w || together([w]).free !== +a || together([w + "-" + v]).free !== +b || +b - +a < 2) lies.push(`${v} ${name} ${a} ${b}`); }
    for (const c of at) if (!h.includes(`>${P[c].name[0]}</a>`) || !h.includes(`>${P[c].name[1]}</a>`)) lies.push(`${v} leaves out ${c}`); if ((h.match(/<h3 class="vd-c">/g) || []).length !== at.length * 2) lies.push(`${v} names more than take it`); }
  ok(!lies.length, "each visa's own page gives the globe's numbers, and names the places that take it", lies.slice(0, 5).join("; "));
  const us = together(["US"]), both = together(["US", "CN"]), cn = together(["CN"]);
  ok(both.free <= Math.min(us.free, cn.free) && both.free > 0 && both.free < us.free, `two passports open what both open: ${us.free} and ${cn.free}, together ${both.free}`);
}

/* the page ---------------------------------------------------------- */
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const CSP = JSON.parse(readFileSync("vercel.json", "utf8")).headers.find(h => h.source === "/((?!app/).*)").headers.find(h => h.key === "Content-Security-Policy").value;
const server = createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, "http://x").pathname); let f = join(SITE, u); if (existsSync(f + ".html")) f += ".html";
  if (!f.startsWith(SITE) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream", ...(f.endsWith(".html") ? { "content-security-policy": CSP } : {}) }); res.end(readFileSync(f));
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`, b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
/* the group's function, as supabase/migrations/20261225010000_visa_groups.sql has it, in memory */
const trips = new Map();
function group({ p_id, p_me, p_act = "see", p_arg = {} }) {
  const fit = (cc, has) => Object.keys(D.need.held.v).filter(v => v !== cc && String(has || "").split("-").includes(v)).map(v => "-" + v).join("");
  let g = trips.get(p_id); const all = () => ({ people: (g || []).map(p => ({ seat: p.seat, cc: p.cc, has: p.has, us: /-US/.test(p.has), mine: !!p.me && p.me === p_me, taken: !!p.me, wants: p.wants })) }), has = fit(p_arg.cc, p_arg.has);
  if (!g && p_act === "start") { g = [{ seat: 1, cc: p_arg.cc, has, me: p_me, wants: p_arg.wants || [] }, ...(p_arg.with || []).map((x, i) => { const cc = x.split("-")[0]; return { seat: i + 2, cc, has: fit(cc, x + "-" + ((p_arg.with_has || [])[i] || "")), me: null, wants: [] }; })]; trips.set(p_id, g); return all(); }
  if (!g || p_act === "see") return all();
  const mine = g.find(p => p.me === p_me), next = Math.max(...g.map(p => p.seat)) + 1;
  if ((p_act === "join" || p_act === "start") && !mine) { const kept = g.find(p => !p.me && p.cc === p_arg.cc); if (kept) { kept.me = p_me; if ("has" in p_arg) kept.has = has; } else g.push({ seat: next, cc: p_arg.cc, has, me: p_me, wants: [] }); }
  if (mine && p_act === "me") { mine.cc = p_arg.cc; mine.has = fit(mine.cc, mine.has); } if (mine && p_act === "want") mine.wants = p_arg.wants; if (mine && p_act === "add") g.push({ seat: next, cc: p_arg.cc, has, me: null, wants: [] });
  if (mine && p_act === "has") { const p = g.find(q => q.seat === (p_arg.seat || mine.seat) && (!q.me || q.me === p_me)); if (p) p.has = fit(p.cc, p_arg.has); }
  if (mine && p_act === "drop") trips.set(p_id, g = g.filter(p => p.seat !== p_arg.seat || (p.me && p.me !== p_me)));
  return all();
}
const HEAD = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
const open = async (path, { w = 390, h = 844, locale = "en-US", server: up = "on", ...more } = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, locale, ...(w < 1000 ? { hasTouch: true, isMobile: true } : {}), permissions: ["clipboard-read", "clipboard-write"], ...more }), p = await c.newPage(); p.errs = []; p.asked = []; p.ways = {};
  p.on("pageerror", e => p.errs.push(String(e).slice(0, 200))); p.on("console", m => { if (m.type() === "error" && /Content Security|canvas/i.test(m.text()) && !/inline script/i.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
  p.on("response", r => { if (r.status() === 404 && r.url().startsWith(BASE)) p.errs.push("missing " + r.url().slice(BASE.length)); });   // a picture the page names and nobody made (Serbia's, 2026-12-24)
  await p.addInitScript(() => { window.__sent = []; navigator.share = async d => { window.__sent.push(d); }; const f = window.requestAnimationFrame; window.__frames = 0; window.requestAnimationFrame = x => { window.__frames++; return f.call(window, x); }; });
  await p.route(/supabase\.co|googletagmanager|_vercel|js\.stripe/, r => {
    const u = r.request().url(); if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: HEAD });
    if (/rpc\/visa_group$/.test(u)) { const q = JSON.parse(r.request().postData()); p.asked.push(q.p_act || "see"); return up === "off" ? r.abort() : r.fulfill({ status: 200, contentType: "application/json", headers: HEAD, body: JSON.stringify(up === "blank" ? { people: [] } : group(q)) }); }
    if (/rpc\/visa_ways$/.test(u)) { const q = JSON.parse(r.request().postData()); return r.fulfill({ status: 200, contentType: "application/json", headers: HEAD, body: JSON.stringify(up === "ways" && q.p_from === "US" ? { UZ: { k: "free", days: 30 }, ZZ: { k: "nonsense" }, FR: { k: "first" } } : {}) }); }
    return r.fulfill({ status: 200, contentType: /\.js/.test(u) ? "text/javascript" : "application/json", headers: HEAD, body: /\.js/.test(u) ? "" : "[]" });
  });
  await p.goto(BASE + path); p.l = locale.startsWith("zh") ? "zh" : "en"; p.at = `#world-${p.l}`; return p;
};
const ready = async p => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: "start", behavior: "instant" }), p.at); await p.waitForSelector(p.at + ".wd-on", { timeout: 20000 }); await p.waitForTimeout(500); };
const num = p => p.evaluate(s => +document.querySelector(s + " [data-n]").dataset.v, p.at);
const people = p => p.evaluate(s => [...document.querySelectorAll(s + " .wd-p .wd-cc")].map(x => x.textContent).filter(Boolean), p.at);
const add = async (p, name) => { await p.click(p.at + " [data-add]"); await p.keyboard.type(name); await p.keyboard.press("Enter"); await p.waitForTimeout(250); };

for (const [w, h, locale, path] of [[375, 740, "en-US", "/together"], [768, 1024, "zh-CN", "/together"], [1280, 800, "en-US", "/together"], [1280, 800, "zh-CN", "/visas"], [375, 740, "en-US", "/visas"]]) {
  const p = await open(path, { w, h, locale }), at = `${path} in ${locale.startsWith("zh") ? "Chinese" : "English"} at ${w}`, mine = locale.startsWith("zh") ? "CN" : "US", other = mine === "CN" ? ["日本", "JP"] : ["China", "CN"];
  const still = await p.evaluate(async l => { const d = new DOMParser().parseFromString(await (await fetch(location.pathname)).text(), "text/html"), q = d.querySelector(`#world-${l}`); return [+q.querySelector("[data-n]").textContent, q.querySelectorAll("[data-rail] li").length, q.querySelector("canvas").getAttribute("aria-label")]; }, p.l);
  await ready(p); const one = await num(p), want = together([mine]).free;
  ok(still[0] === want && one === want && still[1] >= 8 && still[2].includes(String(want)), `${at}: ${want} places before any script and after it`, JSON.stringify([still, one, want]));
  await add(p, other[0]); const two = await num(p), pair = together([mine, other[1]]);
  ok(two === pair.free && (await people(p)).length === 2 && (await p.evaluate(s => [...document.querySelectorAll(s + " [data-kind] b")].map(x => +x.textContent).join(), p.at)) === [pair.free, pair.easy, pair.first].join(), `${at}: with a friend's passport, ${two} where neither needs a visa`, JSON.stringify([two, pair, await people(p), await p.evaluate(s => [...document.querySelectorAll(s + " [data-kind] b")].map(x => x.textContent), p.at)]));
  await p.evaluate(s => document.querySelector(s + " [data-rail] [data-at]").click(), p.at); await p.waitForTimeout(350);
  const card = await p.evaluate(s => { const c = document.querySelector(s + " [data-card]"), r = c.getBoundingClientRect(); return { on: !c.hidden, rows: c.querySelectorAll("li").length, says: [...c.querySelectorAll("li b")].map(x => x.textContent), in: r.left >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, over: document.documentElement.scrollWidth - innerWidth }; }, p.at);
  ok(card.on && card.rows === 2 && card.says.every(Boolean) && card.in && card.over <= 0, `${at}: a place says what each of them needs, inside the screen`, JSON.stringify(card));
  // the press above left the focus on the page, as Safari does with every link: Escape still closes the place, and so does its x
  const shutAt = () => p.evaluate(s => document.querySelector(s + " [data-card]").hidden, p.at);
  await p.keyboard.press("Escape"); await p.waitForTimeout(50); const byKey = await shutAt();
  await p.evaluate(s => document.querySelector(s + " [data-rail] [data-at]").click(), p.at); await p.waitForTimeout(50); const back = !(await shutAt());
  await p.evaluate(s => document.querySelector(s + " [data-shut]").click(), p.at); const gone = byKey && back && (await shutAt());
  // every place is counted once: the three kinds, the ones nobody has settled, the ones that turn a passport away, and home
  const note = (await p.evaluate(s => document.querySelector(s + " [data-rest]").textContent, p.at)).match(/\d+/g).map(Number), left = CODES.length - pair.free - pair.easy - pair.first - (pair.home || 0);
  ok(note.reduce((x, y) => x + y) === left && note[0] === pair.open && (note[1] || 0) === (pair.no || 0), `${at}: the line under it counts the rest, ${note.join(" and ")}`, JSON.stringify([note, pair]));
  await p.evaluate(s => document.querySelector(s + " [data-drop]").click(), p.at); await p.waitForTimeout(100);
  ok(gone && (await num(p)) === want && (await people(p)).length === 1 && !p.errs.length, `${at}: put away, and the friend taken off again, it is as it was`, p.errs.join(" | "));
  await p.context().close();
}

{ // 7. the link
  const a = await open("/together"); await ready(a); await add(a, "India");
  await a.evaluate(s => document.querySelector(s + " [data-rail] [data-want]").click(), a.at);
  const t = await a.evaluate(async s => { document.querySelector(s + " [data-invite]").click(); return { sent: window.__sent[0], here: location.hash }; }, a.at);
  ok(t.sent && /^https:\/\/www\.placetta\.com\/together#[a-z2-9]{10}\.US\.IN$/.test(t.sent.url) && t.here === "#" + t.sent.url.split("#")[1], "the share sheet opens on the press with the trip's own address, before a server answers", JSON.stringify(t));
  await a.waitForTimeout(400); const id = t.here;
  const f = await open("/together" + id, { locale: "en-IN" }); await ready(f);
  const asks = await f.evaluate(s => document.querySelector(s + " [data-come]").textContent, f.at); await f.click(f.at + " [data-join]"); await f.waitForTimeout(400);
  ok(/India/.test(asks) && (await people(f)).join() === "India,United States" && trips.get(id.slice(1, 11)).length === 2, "the friend is asked with their own passport filled in, and takes the seat kept for it", JSON.stringify([asks, await people(f)]));
  const z = await open("/together" + id, { locale: "zh-CN", w: 1280, h: 800 }); await ready(z); await z.click(z.at + " [data-join]"); await z.waitForTimeout(400);
  await z.evaluate(s => document.querySelector(s + ' [data-rail] [data-want]').click(), z.at); await z.waitForTimeout(8600);
  ok((await people(a)).join() === "United States,India,China" && (await num(a)) === together(["US", "IN", "CN"]).free && (await a.evaluate(s => +document.querySelector(s + ' [data-kind="want"] b').textContent, a.at)) >= 1, "a third joins in Chinese, and the first sees them and what they marked without touching anything", JSON.stringify(await people(a)));
  await f.reload(); await ready(f); ok((await people(f))[0] === "India" && (await f.evaluate(s => document.querySelector(s + " [data-come]").hidden, f.at)), "opened again, it knows them");
  ok(![a, f, z].some(p => p.errs.length), "no error on any of the three", [a, f, z].flatMap(p => p.errs).join(" | ")); for (const p of [a, f, z]) await p.context().close();
}
for (const up of ["off", "blank"]) { // 8. no server
  const p = await open("/together", { server: up }); await ready(p); await add(p, "China"); const n = await num(p); await p.evaluate(s => document.querySelector(s + " [data-invite]").click(), p.at); await p.waitForTimeout(900);
  ok((await people(p)).length === 2 && (await num(p)) === n && n > 0 && !p.errs.length, `the server ${up === "off" ? "can't be reached" : "has never heard of the trip"}: everyone stays on the screen`, p.errs.join(" | ")); await p.context().close();
}
{ // 8b. the link where our server can't be reached, and for a trip it doesn't have: it opens on the passports it carries
  const p = await open("/together#abcdefghjk.US.CN", { server: "off", locale: "en-IN" }); await ready(p); await p.waitForTimeout(1500);
  const was = [(await people(p)).join(), await num(p), await p.evaluate(s => document.querySelector(s + " [data-come]").textContent, p.at)]; await p.click(p.at + " [data-join]"); await p.waitForTimeout(300);
  ok(was[0] === "United States,China" && was[1] === together(["US", "CN"]).free && /India/.test(was[2]) && (await people(p)).join() === "India,United States,China" && (await num(p)) === together(["US", "CN", "IN"]).free && !p.errs.length, "with no server the link still opens on everyone's passports, and a friend adds theirs", JSON.stringify([was, await people(p), p.errs]));
  await p.evaluate(s => document.querySelector(s + " [data-invite]").click(), p.at); await p.waitForTimeout(100); const on = await p.evaluate(() => window.__sent.map(x => x.url.split("#")[1]));
  ok(on[0] === "abcdefghjk.IN.US.CN", "and passes on the same trip, with theirs in it", JSON.stringify(on)); await p.context().close();
  // the server has never heard of this one: the first to add a passport begins it under the same ten letters, the next finds them there
  const q = await open("/together#mnpqrstuvw.US.CN.IN", { locale: "zh-CN" }); await ready(q); await q.waitForTimeout(300); const said = await q.evaluate(s => (document.querySelector(s + " [data-say]") || {}).textContent, q.at);
  await q.click(q.at + " [data-join]"); await q.waitForTimeout(500); const z = await open("/together#mnpqrstuvw.US.CN.IN", { locale: "en-IN" }); await ready(z); await z.click(z.at + " [data-join]"); await z.waitForTimeout(500);
  const g = trips.get("mnpqrstuvw") || []; ok(!said && (await people(q))[0] === "中国" && g.length === 3 && g.filter(x => x.me).map(x => x.cc).sort().join() === "CN,IN" && (await people(z)).join() === "India,China,United States", "a trip the server doesn't have begins again from its own link, and everyone meets there", JSON.stringify([said, g, await people(z)]));
  await q.context().close(); await z.context().close();
}
{ // 8d. the visas already in a passport: ticked on one's own face or a friend's, in the link, by whoever joins, and in the place's card
  const p = await open("/together", { locale: "zh-CN", w: 1280, h: 800 }); await ready(p); const was = await num(p), sheet = q => q.evaluate(() => { const d = document.querySelector("dialog.wd-has"); return d && { rows: [...d.querySelectorAll("[data-v]")].map(x => x.dataset.v + x.querySelector("span").textContent.match(/\d+/)[0] + (x.getAttribute("aria-pressed") === "true" ? "*" : "")), go: +d.querySelector(".gv-btn").textContent.match(/\d+/)[0], flags: [...d.querySelectorAll("img")].every(i => !i.complete || i.naturalWidth > 0), over: d.scrollWidth - d.clientWidth, seen: (b => [...d.querySelectorAll("[data-v], .gv-btn, h2")].every(x => { const r = x.getBoundingClientRect(); return r.height > 24 && r.top >= b.top && r.bottom <= b.bottom && r.top >= 0 && r.bottom <= innerHeight && document.elementFromPoint(r.left + 20, r.top + r.height / 2) === x || x.contains(document.elementFromPoint(r.left + 20, r.top + r.height / 2)); }))(d.getBoundingClientRect()) }; });
  await p.click(p.at + " [data-has-of]"); await p.waitForTimeout(300); const first = await sheet(p); await p.click('dialog [data-v="US"]'); await p.waitForTimeout(200); const one = await sheet(p); await p.click('dialog [data-v="SCH"]'); await p.waitForTimeout(900); const two = await sheet(p), kept = await p.evaluate(() => localStorage.getItem("pl-has"));
  await p.click("dialog .gv-btn"); await p.waitForTimeout(900); const now = await num(p), pill = await p.evaluate(s => [document.querySelector(s + " [data-has-of]").textContent.trim(), document.activeElement === document.querySelector(s + " [data-has-of]"), !!document.querySelector("dialog")], p.at);
  const opens = v => CODES.filter(c => way(c, "CN", "-" + v).v).length, right = Object.keys(D.need.held.v).map(v => v + opens(v));
  ok(first.rows.length === 7 && [...first.rows].sort().join() === [...right].sort().join() && first.rows[0].startsWith("SCH") && first.go === was && one.go === together(["CN-US"]).free && two.go === together(["CN-US-SCH"]).free && two.go === now && kept === "-US-SCH" && first.flags && first.over <= 0 && first.seen, `a list says what each visa opens, and the count follows every press: ${first.go}, ${one.go}, ${two.go}`, JSON.stringify([first, right, one.go, two, now, kept]));
  ok(pill[0] === "2 张签证" && pill[1] && !pill[2] && /不用再办签证/.test(await p.evaluate(s => document.querySelector(s + " [data-n-t]").textContent, p.at)), "put away, the face says how many, the focus is back on it, and the count is of places with no other visa", JSON.stringify(pill));
  // the list on small phones: every row and the button in sight, and the first face's pill inside the page's margin
  for (const [w, h] of [[375, 740], [320, 640]]) { const s = await open("/together", { w, h, locale: "zh-CN" }); await ready(s); const left = await s.evaluate(a => Math.round(document.querySelector(a + " [data-has-of]").getBoundingClientRect().left - document.querySelector(a + " h1").getBoundingClientRect().left), s.at); await s.click(s.at + " [data-has-of]"); await s.waitForTimeout(350); const x = await sheet(s); ok(x.over <= 0 && x.seen && left >= 0 && left <= 16, `${w} by ${h}: the whole list is in sight, and its pill keeps inside the page's margin`, JSON.stringify([x, left])); await s.context().close(); }
  await p.evaluate(() => window.vzVisa.together("MX")); await p.waitForTimeout(900); const cardOf = () => p.evaluate(s => { const c = document.querySelector(s + " [data-card]"); return [c.querySelector("h3").textContent, c.querySelector("li b").textContent, (c.querySelector(".wd-c-us") || {}).textContent || "", c.getBoundingClientRect().bottom <= innerHeight + 1]; }, p.at);
  const mx = await cardOf(); await p.evaluate(() => window.vzVisa.together("FR")); await p.waitForTimeout(700); const fr = await cardOf();
  ok(mx[0] === "墨西哥" && /持美国签证免签/.test(mx[1]) && /180 天.*consulmex/.test(mx[2]) && mx[3] && fr[0] === "法国" && fr[1] === "已有申根签证" && !fr[2], "Mexico's card gives that government's words, and France is covered by the visa itself", JSON.stringify([mx, fr]));
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape"); await add(p, "印度"); await p.evaluate(s => [...document.querySelectorAll(s + " [data-has-of]")][1].click(), p.at); await p.waitForTimeout(200); await p.click('dialog [data-v="US"]'); await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.evaluate(s => { navigator.share = undefined; document.querySelector(s + " [data-invite]").click(); }, p.at); await p.waitForTimeout(300); const url = await p.evaluate(() => document.querySelector("dialog .wd-url").textContent.trim());
  ok(/#[a-z2-9]{10}\.CN-US-SCH\.IN-US$/.test(url) && (await num(p)) === together(["CN-US-SCH", "IN-US"]).free, "a friend's too, and the link says so", JSON.stringify([url, await num(p)]));
  const id = url.split("#")[1].slice(0, 10), f = await open("/together#" + url.split("#")[1], { locale: "en-IN" }); await ready(f); const asks = await f.evaluate(s => (document.querySelector(s + " [data-join-has]") || {}).textContent, f.at);
  await f.click(f.at + " [data-join-has]"); await f.waitForTimeout(200); await f.click('dialog [data-v="US"]'); await f.click('dialog [data-v="GB"]'); await f.click("dialog .gv-btn"); await f.waitForTimeout(250); const ticked = await f.evaluate(s => document.querySelector(s + " [data-join-has]").textContent.trim(), f.at); await f.click(f.at + " [data-join]"); await f.waitForTimeout(500); const g = trips.get(id) || [];
  ok(asks.trim() === "US visa" && ticked === "UK visa" && g.length === 2 && g.find(x => x.cc === "IN").has === "-GB" && (await num(f)) === together(["CN-US-SCH", "IN-GB"]).free, "what a friend said of them is filled in, and whoever joins has the last word", JSON.stringify([asks, ticked, g]));
  await f.click(f.at + " [data-has-of]"); await f.waitForTimeout(200); await f.click('dialog [data-v="GB"]'); await f.mouse.click(195, 12); await f.waitForTimeout(400); ok((await num(f)) === together(["CN-US-SCH", "IN"]).free && trips.get(id).find(x => x.cc === "IN").has === "" && !(await f.$("dialog")), "and can take it back; a press beside the list puts it away"); ok(![p, f].some(x => x.errs.length), "no error on either", [...p.errs, ...f.errs].join(" | "));
  await p.context().close(); await f.context().close();
  // a press on "Add me" keeps what a friend said of them (the first live walk, 2026-12-25: 40 places fell back to 33), with the server and without
  for (const up of ["on", "off"]) { trips.set("keptvisaz2", [{ seat: 1, cc: "US", has: "", me: "x", wants: [] }, { seat: 2, cc: "CN", has: "-US", me: null, wants: [] }]); const k = await open("/together#keptvisaz2.US.CN-US", { locale: "zh-CN", server: up }); await ready(k); await k.waitForTimeout(up === "off" ? 1500 : 200); const before = await num(k); await k.click(k.at + " [data-join]"); await k.waitForTimeout(700); ok(before === together(["US", "CN-US"]).free && (await num(k)) === before && (await k.evaluate(() => localStorage.getItem("pl-has"))) === "-US", `joining keeps the visa a friend said they have${up === "off" ? ", with no server" : ""}`, JSON.stringify([before, await num(k)])); await k.context().close(); }
  const q = await open("/together"); await ready(q); ok(!(await q.$(q.at + " [data-has-of]")), "an American, whom none of them opens anything for, isn't asked"); await q.context().close();
  // from a visa's own page to the globe: that one is ticked, and what was said before stays
  const g2 = await open("/visas/with-a-schengen-visa", { locale: "zh-CN", w: 1280, h: 800 }); await g2.evaluate(() => localStorage.setItem("pl-has", "-US")); await g2.click('article:not([hidden]) .vd-cta a'); await g2.waitForSelector("#world-zh.wd-on", { timeout: 20000 }); await g2.waitForTimeout(900); g2.at = "#world-zh"; ok((await num(g2)) === together(["CN-US-SCH"]).free && (await g2.evaluate(() => localStorage.getItem("pl-has"))) === "-US-SCH" && !g2.errs.length, "a visa's own page leads to the globe with it ticked", JSON.stringify([await num(g2), g2.errs])); await g2.context().close();
  // the site an hour ahead of the server (yesterday's function: a passport only by its two letters, a US visa as yes or no, no word of any other): nobody is
  // dropped from the trip and nothing that was ticked goes from the screen
  const o = await open("/together", { locale: "zh-CN", w: 1280, h: 800 }), olds = new Map(); await o.route(/rpc\/visa_group$/, r => { if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: HEAD }); const { p_id, p_me, p_act = "see", p_arg = {} } = JSON.parse(r.request().postData()); let g = olds.get(p_id);
    if (p_act === "has") return r.fulfill({ status: 400, contentType: "application/json", headers: HEAD, body: '{"message":"Nothing to do."}' });
    if (!g && p_act === "start") olds.set(p_id, g = [{ seat: 1, cc: p_arg.cc, us: p_arg.us === true, me: p_me, wants: [] }, ...p_arg.with.map((x, i) => [x, i]).filter(([x]) => /^[A-Z]{2,3}[+]?$/.test(x)).map(([x, i]) => ({ seat: i + 2, cc: x.replace("+", ""), us: /\+$/.test(x), me: null, wants: [] }))]);
    return r.fulfill({ status: 200, contentType: "application/json", headers: HEAD, body: JSON.stringify({ people: (g || []).map(p => ({ seat: p.seat, cc: p.cc, us: p.us, mine: p.me === p_me, taken: !!p.me, wants: p.wants })) }) }); });
  await ready(o); await add(o, "印度"); for (const [i, v] of [[0, "SCH"], [1, "US"]]) { await o.evaluate(([s, i]) => [...document.querySelectorAll(s + " [data-has-of]")][i].click(), [o.at, i]); await o.waitForTimeout(200); await o.click(`dialog [data-v="${v}"]`); await o.click("dialog .gv-btn"); await o.waitForTimeout(200); }
  const full = await num(o); await o.evaluate(s => { navigator.share = undefined; document.querySelector(s + " [data-invite]").click(); }, o.at); await o.waitForTimeout(9200); await o.keyboard.press("Escape");
  ok(full === together(["CN-SCH", "IN-US"]).free && (await num(o)) === full && (await people(o)).length === 2 && [...olds.values()][0].length === 2 && [...olds.values()][0].map(x => x.cc).join() === "CN,IN" && !o.errs.length, "with yesterday's server behind it, everyone stays on the trip and what they ticked stays on the screen", JSON.stringify([full, await num(o), await people(o), [...olds.values()][0], o.errs])); await o.context().close();
  // yesterday's link for a US visa still says the same
  const y = await open("/together#with=CN-US.IN"); await ready(y); ok((await num(y)) === together(["CN-US", "IN"]).free, "a link made the day before opens the same"); await y.context().close();
}
{ // 8c. the page holds still while an invitation loads: it stands in its place before the answers do
  const p = await open("/together", { w: 375, h: 740 }); await p.route(/data\/visas\.json/, async r => { await new Promise(f => setTimeout(f, 700)); await r.continue(); });
  await p.addInitScript(() => { window.__moved = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__moved += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  await p.addInitScript(() => localStorage.setItem("pl-passport", "IN"));   // the longest invitation: this passport is asked about a US visa too
  await p.goto(BASE + "/together#k3v9x2m7qa.US.CN"); await p.reload(); const words = () => p.evaluate(() => { const e = document.querySelector("#world-en [data-come]"); return getComputedStyle(e).display === "none" ? "" : e.textContent.replace(/\s+/g, " "); }), early = await words(); await ready(p); await p.waitForTimeout(600);
  // the words in the page and the script's own are the same, but for the passport the script fills in
  const moved = await p.evaluate(() => window.__moved); ok(early.length > 80 && (await words()).replace("India", "") === early && moved < 0.05, "a friend's invitation is there from the first moment, and the page doesn't jump", JSON.stringify([early, moved]));
  await p.click(p.at + " [data-join]"); await p.waitForTimeout(300); ok((await words()) === "" && (await people(p))[0] === "India", "and it goes once they are in"); await p.context().close();
  const q = await open("/together#to=nothing"); ok(await q.evaluate(() => getComputedStyle(document.querySelector("#world-en [data-come]")).display === "none"), "nobody is invited by an address that carries no trip"); await q.context().close();
}
{ // the passports in the address themselves, and an address that is nobody's
  const p = await open("/together#with=GB.BR.XX.<b>"); await ready(p); const q = await open("/together#with=GB.BR.JP"); await ready(q);
  ok((await people(p)).length === 1 && (await people(q)).length === 3 && (await num(q)) === together(["GB", "BR", "JP"]).free && !p.errs.length, "a link that carries the passports opens on them, and one that doesn't read opens a new trip", JSON.stringify([await people(p), await people(q)]));
  await p.context().close(); await q.context().close();
}
{ // 9. the picture
  const p = await open("/together", { w: 1280, h: 800 }); await ready(p); await add(p, "China"); const before = p.asked.length; await p.click(p.at + " [data-pic]"); await p.waitForSelector("dialog [data-save]:not([hidden])", { timeout: 20000 });
  const pic = await p.evaluate(async () => { const a = document.querySelector("dialog [data-save]"), i = new Image(); i.src = a.href; await i.decode(); const c = document.createElement("canvas"); c.width = 1080; c.height = 1440; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0);
    // every square of the code against the link's own, read at its middle: what a scanner sees is what was sent
    const q = window.plQr("https://www." + document.querySelector("dialog .wd-url").textContent.trim()), m = Math.round(228 / q.length); let off = 0; q.forEach((row, j) => row.forEach((on, k) => { const d = x.getImageData(1010 - m * (q.length - k) + (m >> 1), 1352 - m * (q.length - j) + (m >> 1), 1, 1).data; if ((d[0] < 120) !== on) off++; }));
    return { w: i.naturalWidth, h: i.naturalHeight, blob: a.href.startsWith("blob:"), name: a.download, squares: q.length ** 2, off }; }).catch(e => ({ e: e.message }));
  const link = await p.evaluate(async () => { document.querySelector("dialog [data-copy]").click(); await new Promise(r => setTimeout(r, 120)); return [await navigator.clipboard.readText(), document.querySelector("dialog .wd-url").textContent.trim(), location.hash]; });
  ok(pic.w === 1080 && pic.h === 1440 && pic.blob && /\.jpg$/.test(pic.name) && pic.squares > 500 && pic.off === 0 && link[0].endsWith(link[2]) && link[1].endsWith(link[2]) && p.asked.slice(before).every(x => ["start", "see"].includes(x)) && !p.errs.length, "the picture is made on the device, 1080 by 1440, with the link beside it", JSON.stringify([pic, link, p.errs]));
  await p.keyboard.press("Escape"); await p.waitForTimeout(80); ok(!(await p.$("dialog")), "and Escape puts it away"); await p.context().close();
  // inside WeChat a download goes nowhere: the picture is pressed and held, which needs it in its own address. An iPhone keeps it from its share sheet
  const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)", saw = {};
  for (const [name, userAgent] of [["wechat", UA + " Mobile/15E148 MicroMessenger/8.0.54(0x18003630) NetType/WIFI Language/zh_CN"], ["iphone", UA + " Version/18.1 Mobile/15E148 Safari/604.1"]]) {
    const q = await open("/together", { locale: "zh-CN", userAgent }); await q.evaluate(wechat => { if (wechat) navigator.share = undefined; navigator.canShare = d => !wechat && !!(d && d.files); }, name === "wechat"); await ready(q); await q.click(q.at + " [data-pic]"); await q.waitForSelector("dialog [data-shot] img", { timeout: 20000 }); await q.waitForTimeout(100);
    saw[name] = await q.evaluate(() => { const d = document.querySelector("dialog"), a = d.querySelector("[data-save]"), on = e => !!e && !e.hidden && e.getClientRects().length > 0; if (on(a)) a.click(); return { save: on(a), hold: on(d.querySelector("[data-hold]")), src: d.querySelector("[data-shot] img").src.slice(0, 15), files: window.__sent.filter(x => x.files).map(x => x.files[0].name + " " + (x.files[0].size > 60000)).join(), fits: d.scrollWidth <= d.clientWidth + 1 }; });
    if (q.errs.length) saw[name].errs = q.errs; await q.context().close();
  }
  ok(JSON.stringify(saw.wechat) === JSON.stringify({ save: false, hold: true, src: "data:image/jpeg", files: "", fits: true }) && JSON.stringify(saw.iphone) === JSON.stringify({ save: true, hold: false, src: "data:image/jpeg", files: "placetta-together.jpg true", fits: true }), "in WeChat the picture is pressed and held; an iPhone keeps it from its share sheet", JSON.stringify(saw));
}
{ // 10. /visas
  const p = await open("/visas", { w: 1280, h: 800, server: "ways" }); await p.waitForFunction(() => document.querySelector("#check-en .vz-try small"), null, { timeout: 15000 });
  const said = await p.evaluate(() => [...document.querySelectorAll("#check-en .vz-try [data-pick]")].filter(x => !x.hidden).map(x => [x.dataset.pick, x.querySelector("small").textContent])), right = said.every(([c, t]) => t === globalThis.__visaSay(way(c, "US"), 0, true));
  ok(said.length >= 4 && right, "each shortcut says what this passport needs before it is pressed", JSON.stringify(said));
  await p.click("#check-en [data-for=to]"); await p.waitForTimeout(100); const list = await p.evaluate(() => [...document.querySelectorAll(".vp-pop:not([hidden]) [role=option]")].slice(0, 40).map(x => [x.dataset.v, (x.querySelector(".vp-w") || {}).textContent]));
  ok(list.length === 40 && list.every(([c, t]) => t === globalThis.__visaSay(way(c, "US"), 0, true) || c === "UZ"), "and so does each destination in the list", JSON.stringify(list.slice(0, 4)));
  const find = async q => { await p.fill(".vp-pop:not([hidden]) input", q); await p.waitForTimeout(60); return p.evaluate(() => { const x = document.querySelector(".vp-pop:not([hidden]) [role=option]"); return x ? x.dataset.v + (x.querySelector("small") ? " " + x.querySelector("small").textContent : "") : ""; }); };
  const towns = []; for (const [q, w] of [["bali", "ID Bali"], ["tokyo", "JP Tokyo"], ["machu", "PE Machu Picchu"], ["paris", "FR Paris"], ["indo", "ID"], ["清迈", "TH Chiang Mai"], ["niger", "NE"], ["zzzz", ""]]) { const g = await find(q); if (g !== w) towns.push(`${q}: ${g}`); }
  ok(!towns.length, "a city, an island or a sight finds its country, and a country's own name comes first", towns.join("; "));
  await find("bali"); await p.keyboard.press("Enter"); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector("#check-en [data-send]").click()); await p.waitForTimeout(100);
  ok(/for Indonesia\? .* https:\/\/www\.placetta\.com\/visas#to=ID$/.test(await p.evaluate(() => navigator.clipboard.readText())), "the answer can be passed on: the place, for a friend's own passport", await p.evaluate(() => navigator.clipboard.readText()));
  await p.evaluate(() => document.querySelector("#check-en [data-mate]").click()); await p.waitForSelector("#world-en.wd-on", { timeout: 20000 }); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => !document.querySelector("#world-en [data-card]").hidden && !!document.querySelector("article:not([hidden]) .vp-pop:not([hidden])")), "a friend's passport is asked for beside it, with the place on the globe");
  const learnt = await p.evaluate(() => [window.vzVisa.way("UZ", "US"), window.vzVisa.way("FR", "US").k]); ok(learnt[0].k === "free" && learnt[0].days === 30 && learnt[1] === "free", "what Odelia has read since settles what the record left open, and nothing else", JSON.stringify(learnt));
  ok(!p.errs.length, "no error on /visas", p.errs.join(" | ")); await p.context().close();
}
{ // 10b. a reading somebody asks for turns its place, for a passport the page writes MAC; the friends page's button leads to the search
  const p = await open("/visas", { w: 1280, h: 800 }), sent = [];
  await p.route(/functions\/v1\/visa$/, r => { const q = r.request().method() === "POST" ? JSON.parse(r.request().postData() || "{}") : {}; sent.push(q);
    return r.fulfill({ status: r.request().method() === "OPTIONS" ? 204 : 200, contentType: "application/json", headers: HEAD, body: JSON.stringify({ state: "read", checked: { way: { k: "free", days: 30 }, facts: [{ text: "Up to 30 days.", text_zh: "最多 30 天。", quote: "30 days", url: "https://www.mfa.gov.az/en", kind: "need" }] } }) }); });
  p.on("request", r => { if (/visa_ways$/.test(r.url()) && r.method() === "POST") sent.push(JSON.parse(r.postData())); });
  await p.waitForFunction(() => window.vzVisa && window.vzVisa.data(), null, { timeout: 15000 }); await p.evaluate(() => window.vzVisa.setFrom("MAC", "test")); await ready(p);
  const was = await p.evaluate(() => [window.vzVisa.world.group.AZ, +document.querySelector("#world-en [data-n]").dataset.v]);
  await p.evaluate(() => { window.vzVisa.open("AZ", "test"); document.querySelector("#check-en [data-read-now]").click(); }); await p.waitForFunction(() => window.vzVisa.world.group.AZ === "free", null, { timeout: 8000 }).catch(() => {});
  const is = await p.evaluate(() => [window.vzVisa.world.group.AZ, +document.querySelector("#world-en [data-n]").dataset.v]);
  ok(was[0] === "open" && is[0] === "free" && is[1] === was[1] + 1, "a rule read while somebody waits turns its place green there and then", JSON.stringify([was, is]));
  ok(sent.some(x => x.p_from === "MAC") && sent.some(x => x.action === "ask" && x.from === "MAC") && !sent.some(x => x.p_from === "MO"), "readings are asked for under the page's own code for Macau", JSON.stringify(sent.map(x => x.p_from || x.from)));
  await p.context().close();
  const q = await open("/together", { w: 1280, h: 800 }); await ready(q); const to = await q.evaluate(() => [location.hash, document.querySelector(".snav .cta").getAttribute("href")]);
  ok(to[1] === "/visas", "the header's button on the friends page opens the search, and never the trip's own address", JSON.stringify(to)); await q.context().close();
}
{ // 11. less motion, and off the screen
  const p = await open("/together", { w: 1280, h: 800, reducedMotion: "reduce" }); await ready(p); await p.waitForTimeout(700); const a = await p.evaluate(() => window.__frames); await p.waitForTimeout(900); const c = await p.evaluate(() => window.__frames);
  // on a machine that can't keep up the globe rests, as it should (12): so here a frame is 16 ms long however long this machine
  // took over it, and the frames are waited for, not counted in a fixed time
  const q = await open("/together", { w: 1280, h: 800 }); await q.addInitScript(() => { const f = window.requestAnimationFrame; let t = 0; window.requestAnimationFrame = x => f.call(window, now => { t = t ? t + 16 : now; x(t); }); }); await q.reload(); await ready(q); await q.waitForTimeout(1500);
  const s = await q.evaluate(() => window.__frames); await q.waitForFunction(n => window.__frames > n + 3, s, { timeout: 20000 }).catch(() => {}); const s2 = await q.evaluate(() => window.__frames); await q.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" })); await q.waitForTimeout(500); const d = await q.evaluate(() => window.__frames); await q.waitForTimeout(700); const e = await q.evaluate(() => window.__frames);
  ok(c - a <= 1, "with less motion asked for it holds still", `${c - a} frames`); ok(s2 - s > 3 && e - d <= 1, "it turns while it is looked at and draws nothing off the screen", JSON.stringify([s2 - s, e - d]));
  await p.context().close(); await q.context().close();
}
{ // 12. a machine that can't keep up (every frame takes 60 ms): the globe rests sharp, is softer only while it is turned, and never made of squares
  const p = await open("/together", { w: 1280, h: 800 }); await p.addInitScript(() => { const f = window.requestAnimationFrame; window.requestAnimationFrame = x => f.call(window, () => { const e = performance.now() + 60; while (performance.now() < e); x(performance.now()); }); }); await p.reload(); await ready(p); await p.waitForTimeout(4500);
  const size = () => p.evaluate(s => { const c = document.querySelector(s + " canvas"); return +(c.width / Math.round(c.getBoundingClientRect().width)).toFixed(2); }, p.at), rest = await size(), f0 = await p.evaluate(() => window.__frames); await p.waitForTimeout(700); const f1 = await p.evaluate(() => window.__frames);
  await p.evaluate(() => { window.vzVisa.world.kind = "free"; document.querySelector("#world-en [data-rail] [data-at]").click(); }); let least = 9; for (let i = 0; i < 6; i++) { await p.waitForTimeout(130); least = Math.min(least, await size()); } await p.waitForTimeout(3500); const after = await size();
  ok(rest === 1 && f1 - f0 <= 2 && least >= 0.75 && least < 1 && after === 1, "on a slow machine it holds still and sharp, softens only while it turns, and is sharp again", JSON.stringify([rest, f1 - f0, least, after])); await p.context().close();
}
{ // 13b. lit, by a card (Chromium's own software one, asked for by name): each country is the color its answer is, and the sea is sea
  const lit = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
  const see = async (force, more) => { const c = await lit.newContext({ viewport: { width: 1280, height: 860 }, ...more }), p = await c.newPage(); p.errs = []; p.on("pageerror", e => p.errs.push(String(e).slice(0, 200))); p.on("console", m => { if (m.type() === "error" && /webgl|shader|Content Security/i.test(m.text())) p.errs.push(m.text().slice(0, 200)); });
    await p.route(/supabase\.co|googletagmanager|_vercel|js\.stripe/, r => r.fulfill({ status: 200, contentType: /\.js/.test(r.request().url()) ? "text/javascript" : "application/json", headers: HEAD, body: /\.js/.test(r.request().url()) ? "" : "{}" }));
    await p.addInitScript(f => { let g; Object.defineProperty(window, "plGlobe", { configurable: true, get: () => g, set: v => { g = v; g.force = f; } }); localStorage.setItem("pl-passport", "US"); }, force); await p.goto(BASE + "/together"); p.at = "#world-en"; await ready(p); return p; };
  const p = await see(true); await p.waitForSelector(".wd-is-lit", { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(1500);
  const said = Object.fromEntries(CODES.map(c => [c, way(c, "US").k])), big = "US CA MX BR AR CO PE FR ES DE TR KZ MN DZ EG SA IN CN RU AU ZA TZ ET NG NA ID TH VN MG LY CL SE FI PL UA IR PK KE GL".split(" ");
  const out = await p.evaluate(async codes => {
    const g = document.querySelector("#world-en")._g, c = document.querySelector("#world-en .wd-lit"); if (!g || !c) return null; const G = window.plGlobe.math, seen = {}; g.hold(true); g.stand([]); g.faces([]);
    const read = () => { const k = document.createElement("canvas"); k.width = c.width; k.height = c.height; const x = k.getContext("2d", { willReadFrequently: true }); x.drawImage(c, 0, 0); return x; };
    for (const cc of [...codes, "sea"]) {
      const at = cc === "sea" ? { lng: -140, lat: 0 } : g.places[cc]; g.turn({ lng: at.lng, lat: Math.max(-60, Math.min(70, at.lat)) }, true); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
      const box = c.parentElement.getBoundingClientRect(), r = c.getBoundingClientRect(), d = c.width / r.width, R = box.width / 2 / 1.07, m = G.turn(at.lng, Math.max(-60, Math.min(70, at.lat))), [x, y] = G.see(G.unit(at.lng, at.lat), m), X = (box.left - r.left + box.width / 2 + x * R) * d, Y = (box.top - r.top + box.height / 2 - y * R) * d;
      await new Promise(f => requestAnimationFrame(f)); let k; for (let i = 0; i < 4; i++) { g.wake(); k = await new Promise(f => requestAnimationFrame(() => f(read().getImageData(Math.round(X) - 3, Math.round(Y) - 3, 7, 7).data))); if (k[3]) break; }
      const n = [0, 0, 0, 0]; for (let i = 0; i < k.length; i++) n[i % 4] += k[i] / 49; seen[cc] = n.map(Math.round);
    }
    return { seen, wide: c.width, over: document.documentElement.scrollWidth - innerWidth };
  }, big);
  const kind = ([r, g, b]) => (g > r + 45 && g > b + 25 ? (r > 120 ? "easy" : "free") : r > b + 90 && g > b + 50 ? "home" : b > r + 70 ? "sea" : "pale"), wants = k => (k === "free" || k === "easy" || k === "home" ? k : "pale");
  const wrong = out ? [...big.filter(c => kind(out.seen[c]) !== wants(said[c])).map(c => `${c} is ${said[c]}, drawn ${out.seen[c]}`), ...(kind(out.seen.sea) === "sea" ? [] : [`sea ${out.seen.sea}`])] : ["not lit"];
  ok(out && !wrong.length && out.over <= 0 && !p.errs.length, `lit: ${big.length} countries across the world are the color of their answer, and the sea is sea`, wrong.join("; ") + p.errs.join(" | "));
  // the card goes away (a phone short of memory does this): the plain globe takes over, and nothing is lost
  const after = await p.evaluate(async () => { document.querySelector("#world-en .wd-lit").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext(); await new Promise(r => setTimeout(r, 900)); const g = document.querySelector("#world-en")._g, c = document.querySelector("#world-en canvas[data-globe]"), x = c.getContext("2d").getImageData(c.width >> 1, c.height >> 1, 1, 1).data; return [g.view().lit, !!document.querySelector("#world-en .wd-lit"), x[3]]; });
  ok(!after[0] && !after[1] && after[2] === 255 && !p.errs.length, "a card that goes away leaves the plain globe in its place", JSON.stringify([after, p.errs])); await p.context().close();
  const q = await see(false); await q.waitForTimeout(2600); const plain = await q.evaluate(() => [document.querySelector("#world-en")._g.view().lit, !!document.querySelector(".wd-lit")]); ok(!plain[0] && !plain[1] && !q.errs.length, "a machine that would draw it in software keeps the plain one", JSON.stringify([plain, q.errs])); await q.context().close(); await lit.close();
}
{ // 14. a hand on it
  const p = await open("/together", { w: 1280, h: 860 }); await ready(p); await p.waitForTimeout(1900); const box = await p.evaluate(s => { const r = document.querySelector(s + " .wd-globe").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; }, p.at), view = q => q.evaluate(s => document.querySelector(s)._g.view(), q.at);
  await p.mouse.move(box.x, box.y); const y0 = await p.evaluate(() => scrollY); await p.mouse.wheel(0, 180); await p.waitForTimeout(300); const y1 = await p.evaluate(() => scrollY), a = await view(p); await p.evaluate(y => scrollTo({ top: y, behavior: "instant" }), y0);
  await p.evaluate(s => document.querySelector(s)._g.turn({ lng: 12, lat: 46 }, true), p.at); for (let i = 0; i < 2; i++) await p.click(p.at + " [data-closer]"); await p.waitForTimeout(1400); const c = await view(p);
  const clear = await p.evaluate(s => { const r = document.querySelector(s), g = r._g, G = window.plGlobe.math, v = g.view(); return { off: document.querySelector(s + " [data-further]").disabled, kinds: v.marks.map(c => window.vzVisa.world.group[c]) }; }, p.at);
  ok(y1 > y0 + 60 && a.close === 1 && c.close > 3 && c.names.length > 6 && c.marks.length > 8 && !clear.off && clear.kinds.every(k => k === "free"), "the wheel scrolls the page; the buttons come closer, and the names of the places are there to read", JSON.stringify([y0, y1, a.close, c, clear]));
  await p.click(p.at + " [data-further]"); await p.click(p.at + " [data-further]"); await p.waitForTimeout(900); const back = await view(p); ok(back.close === 1 && back.names.length === 0 && (await p.evaluate(s => document.querySelector(s + " [data-further]").disabled, p.at)), "and all the way back out", JSON.stringify(back));
  await p.keyboard.down("Control"); await p.mouse.move(box.x, box.y); for (let i = 0; i < 6; i++) await p.mouse.wheel(0, -60); await p.keyboard.up("Control"); await p.waitForTimeout(700); const pad = await view(p); await p.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" })); await p.waitForTimeout(400); const gone = await view(p);
  ok(pad.close > 1.8 && gone.close === 1 && !p.errs.length, "a pinch on a laptop's pad does it too, and off the screen it is a whole globe again", JSON.stringify([pad.close, gone.close, p.errs])); await p.context().close();
  // two fingers on a phone; and one finger turns it without taking the page's own scroll
  const t = await open("/together"); await ready(t); await t.waitForTimeout(1900); await t.evaluate(s => document.querySelector(s + " .wd-globe").scrollIntoView({ block: "center", behavior: "instant" }), t.at); const g = await t.evaluate(s => { const r = document.querySelector(s + " .wd-globe").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, t.at), cdp = await t.context().newCDPSession(t), touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const was = await view(t); await touch("touchStart", [[g[0] + 60, g[1]]]); for (let i = 1; i <= 8; i++) { await touch("touchMove", [[g[0] + 60 - i * 12, g[1] + 1]]); await t.waitForTimeout(16); } await touch("touchEnd", []); await t.waitForTimeout(80); const turned = await view(t);
  await touch("touchStart", [[g[0] - 30, g[1]], [g[0] + 30, g[1]]]); for (let i = 1; i <= 8; i++) { await touch("touchMove", [[g[0] - 30 - i * 9, g[1]], [g[0] + 30 + i * 9, g[1]]]); await t.waitForTimeout(16); } await touch("touchEnd", []); await t.waitForTimeout(500); const two = await view(t), way_ = await t.evaluate(s => { const c = document.querySelector(s + " .wd-hand"), b = document.querySelector(s + " [data-further]"); return [getComputedStyle(c).touchAction, getComputedStyle(b.parentElement).visibility, document.documentElement.scrollWidth - innerWidth]; }, t.at);
  ok(Math.abs(((turned.lng - was.lng + 540) % 360) - 180) > 12 && two.close > 2.2 && way_[0] === "none" && way_[1] === "visible" && way_[2] <= 0 && !t.errs.length, "on a phone one finger turns it, two come closer, and there is a way back out", JSON.stringify([was.lng, turned.lng, two.close, way_, t.errs])); await t.context().close();
}
{ // 15. the spin, and the whale
  for (const [locale, w, h] of [["en-US", 1280, 860], ["zh-CN", 390, 844]]) {
    const p = await open("/together", { locale, w, h }); await ready(p); await add(p, locale === "en-US" ? "China" : "印度"); const who = locale === "en-US" ? ["US", "CN"] : ["CN", "IN"], seen = [];
    for (let i = 0; i < 3; i++) { await p.evaluate(s => { const c = document.querySelector(s + " [data-card]"); (c.hidden ? document.querySelector(s + " .wd-spin") : c.querySelector("[data-spin]")).click(); }, p.at); await p.waitForFunction(s => !document.querySelector(s + " [data-card]").hidden && document.querySelector(s + " [data-card] [data-spin]"), p.at, { timeout: 12000 }).catch(() => {}); seen.push(await p.evaluate(() => window.vzVisa.world.at)); await p.waitForTimeout(120); }
    await p.waitForTimeout(500);   // the sheet has come up
    const free = seen.map(c => { let k = "home"; for (const x of who) { const z = way(c, x).k; if (RANK[z] > RANK[k]) k = z; } return k; }), fit = await p.evaluate(s => { const c = document.querySelector(s + " [data-card]").getBoundingClientRect(); return c.left >= 0 && c.right <= innerWidth + 0.5 && c.bottom <= innerHeight + 0.5; }, p.at);
    ok(seen.every(Boolean) && new Set(seen).size === 3 && free.every(k => k === "free") && !seen.some(c => ["HT", "SY", "YE", "UA"].includes(c)) && fit && !p.errs.length, `${w}: three spins stop on three places where neither needs a visa: ${seen.join(", ")}`, JSON.stringify([seen, free, fit, p.errs])); await p.context().close();
  }
  const p = await open("/together", { w: 1280, h: 860 }); await ready(p); await p.evaluate(s => { const g = document.querySelector(s)._g; g.hold(true); g.turn({ lng: -158, lat: 30 }, true); }, p.at); await p.waitForTimeout(400);
  const at = await p.evaluate(s => { const r = document.querySelector(s + " .wd-globe").getBoundingClientRect(), v = document.querySelector(s)._g.view(), G = window.plGlobe.math, [x, y] = G.see(G.unit(-158, 30), G.turn(v.lng, v.lat)), R = r.width / 2 / 1.07; return [r.left + r.width / 2 + x * R, r.top + r.height / 2 - y * R - 12]; }, p.at);
  await p.mouse.click(at[0], at[1]); await p.waitForTimeout(150); const words = await p.evaluate(s => { const t = document.querySelector(s + " [data-tip]"); return t.hidden ? "" : t.textContent; }, p.at); ok(/passport/i.test(words) && !p.errs.length, `the whale says "${words}"`, JSON.stringify([at, words, p.errs])); await p.context().close();
}
await b.close(); server.close();
console.log(`\n${good} held, ${bad} didn't`); process.exit(bad ? 1 : 0);
