// A face somebody makes by tapping: a person, a dog or a cat, kept as a short code such as p-1-7-6-5-0-0-3-2.
// The same drawing goes on a canvas (the box) or out as SVG (for whoever makes the game), so the two always match.
{
const INK = "#23204a", TAU = Math.PI * 2;
const SKIN = [["#ffdcbf", "#f0b48c"], ["#f7c49b", "#e3a171"], ["#dfa172", "#c27f4f"], ["#b67748", "#965c33"], ["#925b39", "#724329"], ["#6b4331", "#4e2e21"]];
const HAIR = [["#1f1a2e", "#3a3350"], ["#4b2d1c", "#6b4430"], ["#8b5128", "#a96a3d"], ["#d3963d", "#e9b45f"], ["#f4d06a", "#fbe39b"], ["#d9512c", "#ee7550"], ["#a7a0bd", "#c4bed6"], ["#f5f2ec", "#ffffff"], ["#e86aa8", "#f594c4"]];
const TOP = [["#ff5a3c", "#dd3f23"], ["#ffc72e", "#e6a80c"], ["#21b26b", "#148a50"], ["#2f6bff", "#1c4fd4"], ["#8a55ee", "#6d3bcb"], ["#ff8fbe", "#ee6aa3"], ["#23204a", "#3b3769"], ["#ffffff", "#dfe3f0"]];
const FUR = [["#f5a83a", "#d6821f", "#fff2d6"], ["#8f5630", "#6b3d1e", "#f4dfc0"], ["#3f3858", "#292340", "#f4ead9"], ["#fff3df", "#e9cfa4", "#ffffff"], ["#a9b1ce", "#808bb0", "#f6f5ff"], ["#e8693a", "#c44e22", "#ffe7d2"]];
/* Two pens with the same strokes. f fills a path, o an oval, l a line, c clips, g moves everything drawn inside it. */
const cv = g => { const P = {}, p = d => P[d] ||= new Path2D(d); return { f: (d, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fill(p(d)); g.globalAlpha = 1; }, o: (x, y, a, b, c, al = 1, r = 0) => { g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); g.globalAlpha = 1; }, l: (d, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.stroke(p(d)); }, c: (d, f) => { g.save(); g.clip(p(d)); f(); g.restore(); }, g: (x, y, r, s, f) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s, Math.abs(s)); f(); g.restore(); } }; };
const sv = out => { let n = 0; const id = "k" + Math.random().toString(36).slice(2, 7), op = a => a < 1 ? ` opacity="${a}"` : ""; return { f: (d, c, a = 1) => out.push(`<path d="${d}" fill="${c}"${op(a)}/>`), o: (x, y, a, b, c, al = 1, r = 0) => out.push(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${op(al)}${r ? ` transform="rotate(${(r * 57.2958).toFixed(1)} ${x} ${y})"` : ""}/>`), l: (d, c, w) => out.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`), c: (d, f) => { const i = id + n++; out.push(`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">`); f(); out.push("</g>"); }, g: (x, y, r, s, f) => { out.push(`<g transform="translate(${x} ${y}) rotate(${(r * 57.2958).toFixed(1)}) scale(${s} ${Math.abs(s)})">`); f(); out.push("</g>"); } }; };

/* ---- a person ---- */
const HEAD = "M118 178c0-62 34-96 82-96s82 34 82 96c0 66-32 112-82 112s-82-46-82-112z", BODY = "M44 420c0-62 26-92 92-104 20-4 32-8 34-14h60c2 6 14 10 34 14 66 12 92 42 92 104z";
const both = (o, f) => { f(1); o.g(400, 0, 0, -1, () => f(-1)); };   // the same thing on the other side of the face
const backHair = [null, null, null, null, (o, h) => { o.o(200, 150, 128, 116, h[0]); }, (o, h) => o.f("M200 60c-74 0-108 52-106 122 2 60-8 108-26 146 40 22 72 20 96 6h72c24 14 56 16 96-6-18-38-28-86-26-146 2-70-32-122-106-122z", h[0]), (o, h) => o.f("M200 62c-72 0-104 48-104 116 0 46-4 74-12 100 34 22 66 20 92 4h48c26 16 58 18 92-4-8-26-12-54-12-100 0-68-32-116-104-116z", h[0]), (o, h) => { o.o(200, 60, 46, 40, h[0]); o.o(200, 62, 26, 21, h[1], .5); }, (o, h) => { o.f("M250 72c44-40 104-12 100 50-2 46-26 82-20 122-40-10-54-50-48-92 2-34-12-56-32-80z", h[0]); }, null, (o, h) => both(o, () => { o.o(74, 214, 34, 38, h[0]); o.o(62, 262, 27, 30, h[0]); o.f("M92 176h34v26H92z", "#ff5a3c"); }), null, null, null, (o, h, t) => o.f("M200 52c-80 0-116 56-112 132 2 52-6 92-26 134 44 34 88 44 138 44s94-10 138-44c-20-42-28-82-26-134 4-76-32-132-112-132z", t[0])];
const hair = [null,
  (o, h) => o.f("M112 188c-12-78 28-126 90-126 60 0 98 44 86 124-10-24-16-44-22-62-36 12-84 8-112-10-20 16-34 40-42 74z", h[0]),
  (o, h) => { o.f("M112 186c-14-70 14-128 82-134 36-4 58 8 66 22 28 10 40 56 28 112-10-18-16-36-20-54-46 6-88-4-112-26-18 18-34 44-44 80z", h[0]); o.l("M146 92c26-22 58-26 88-14", h[1], 7); },
  (o, h) => { for (const [x, y, r] of [[122, 152, 26], [128, 114, 30], [156, 84, 32], [196, 72, 34], [238, 82, 32], [270, 112, 30], [278, 152, 26], [178, 108, 26], [220, 108, 26]]) o.o(x, y, r, r, h[0]); for (const [x, y] of [[150, 80], [196, 66], [242, 82]]) o.l(`M${x - 10} ${y + 6}a11 11 0 0 1 20-4`, h[1], 5); },
  (o, h) => o.f("M106 176c-4-70 36-112 94-112s98 42 94 112c-14-30-44-50-94-50s-80 20-94 50z", h[0]),
  (o, h) => { o.f("M200 66c-56 0-92 36-90 128 22-18 60-54 90-100 30 46 68 82 90 100 2-92-34-128-90-128z", h[0]); },
  (o, h) => o.f("M108 200c-10-88 32-136 92-136s102 48 92 136c-6-20-10-34-12-46H120c-2 12-6 26-12 46z", h[0]),
  (o, h) => { o.f("M112 178c-6-68 34-108 88-108s94 40 88 108c-20-36-50-56-88-56s-68 20-88 56z", h[0]); o.l("M154 98c26-14 66-14 92 0", h[1], 6); },
  (o, h) => { o.f("M112 184c-10-76 32-120 88-120s98 44 88 120c-16-40-46-62-70-68-34 22-74 26-106 68z", h[0]); o.o(256, 82, 15, 15, "#ffc72e"); },
  (o, h) => o.f("M108 176l-16-44 30 6-10-46 38 18 4-46 34 30 18-44 24 40 32-32 4 44 38-16-12 44 30-2-18 48c-20-34-48-48-96-48s-82 14-100 48z", h[0]),
  (o, h) => o.f("M112 184c-8-78 32-120 88-120s96 42 88 120c-20-34-52-60-88-92-36 32-68 58-88 92z", h[0]),
  (o, h) => both(o, () => { o.o(116, 176, 19, 30, h[0]); o.o(126, 146, 15, 19, h[0]); }),
  (o, h, t) => { both(o, () => o.f("M112 160h22v44c-14 0-22-16-22-44z", h[0])); o.f("M106 158c-4-66 38-104 94-104s98 38 94 104z", t[0]); o.f("M196 142c56-8 118-4 136 14 8 10-2 18-14 14-40-10-90-12-132-6z", t[1]); o.o(200, 54, 10, 8, t[1]); o.l("M200 58c-22 22-30 58-30 96M200 58c22 22 30 58 30 90", t[1], 5); },
  (o, h, t) => { both(o, () => o.f("M112 160h20v40c-12 0-20-14-20-40z", h[0])); o.o(200, 42, 27, 26, t[1]); o.f("M106 156c-4-66 38-106 94-106s98 40 94 106z", t[0]); o.f("M98 134c0-10 6-15 14-15h176c8 0 14 5 14 15v20c0 10-6 15-14 15H112c-8 0-14-5-14-15z", t[1]); for (let x = 122; x < 290; x += 22) o.l(`M${x} 128v32`, t[0], 6); },
  (o, h, t) => { o.f("M200 60c-70 0-104 50-100 120 2 60 20 106 60 136 26 14 54 14 80 0 40-30 58-76 60-136 4-70-30-120-100-120zM200 104c44 0 68 28 68 78 0 56-28 94-68 94s-68-38-68-94c0-50 24-78 68-78z", t[0]); o.l("M150 300c30 26 78 24 104-8", t[1], 7); }];
const eye = [
  (o, s) => both(o, () => { if (s === SKIN[5]) o.o(168, 188, 15, 16, "#fff"); o.o(168, 188, 9, 11.5, INK); o.o(171, 184, 3, 3.5, "#fff"); }),
  (o, s) => both(o, () => { o.o(166, 188, 21, 22, "#fff"); o.o(170, 189, 10.5, 11.5, INK); o.o(174, 184, 3.5, 4, "#fff"); }),
  (o, s) => both(o, () => o.l("M152 192c6-14 24-14 30 0", INK, 7)),
  (o, s) => both(o, () => { o.o(166, 190, 21, 21, "#fff"); o.o(168, 195, 10, 11, INK); o.f("M142 192c0-34 48-34 48 0z", s[1]); o.l("M143 192h46", INK, 5); }),
  (o, s) => both(o, () => { if (s === SKIN[5]) o.o(168, 191, 15, 16, "#fff"); o.o(168, 190, 9.5, 12, INK); o.o(171, 186, 3, 3.5, "#fff"); o.l("M152 182c8-12 24-12 32 2M154 180l-9-7M163 174l-5-9", INK, 5); }),
  (o, s) => { both(o, () => { o.o(166, 190, 28, 28, "#fff", .55); o.o(168, 190, 8.5, 11, INK); o.o(171, 186, 3, 3.5, "#fff"); o.l("M138 190a28 28 0 1 0 56 0a28 28 0 1 0-56 0", INK, 7); }); o.l("M194 186c4-4 8-4 12 0", INK, 7); },
  (o, s) => { both(o, () => { o.f("M136 166h56v34c0 12-8 18-20 18h-18c-12 0-18-8-18-18z", "#fff", .55); o.o(166, 190, 8.5, 11, INK); o.o(169, 186, 3, 3.5, "#fff"); o.l("M136 166h56v34c0 12-8 18-20 18h-18c-12 0-18-8-18-18z", INK, 8); }); o.l("M192 176h16", INK, 8); },
  (o, s) => { both(o, () => { o.f("M130 164h64v26c0 22-14 32-32 32s-32-10-32-32z", INK); o.l("M146 176l14 22", "#6d69a0", 6); }); o.l("M190 170h20M130 172l-14-6M270 172l14-6", INK, 8); }];
const mouth = [
  o => o.l("M172 246c12 18 44 18 56 0", INK, 7),
  o => { o.f("M164 240h72c2 26-14 42-36 42s-38-16-36-42z", INK); o.f("M172 240h56c0 9-2 13-4 15h-48c-2-2-4-6-4-15z", "#fff"); },
  o => { o.f("M160 238h80c2 30-16 48-40 48s-42-18-40-48z", INK); o.f("M176 276c4-16 44-16 48 0-6 7-15 10-24 10s-18-3-24-10z", "#ff6f7d"); },
  o => o.l("M176 252h48", INK, 7),
  o => o.l("M174 254c18 6 36 2 52-14", INK, 7),
  o => { o.l("M170 244c14 14 46 14 60 0", INK, 7); o.f("M190 253h30v14c0 20-30 20-30 0z", "#ff6f7d"); o.l("M205 257v9", "#e14d62", 4); },
  o => { o.f("M170 250c8-14 22-16 30-8 8-8 22-6 30 8-10 20-50 20-60 0z", "#e02c4c"); o.l("M174 250c16 5 36 5 52 0", "#8f1430", 4.5); },
  o => o.l("M174 260c12-16 40-16 52 0", INK, 7)];
const beard = [null,
  (o, h) => o.f("M200 222c-14-12-44-8-54 16 10 3 14 7 24 7 13 1 23-4 30-10 7 6 17 11 30 10 10 0 14-4 24-7-10-24-40-28-54-16z", h[0]),
  (o, h) => o.f("M124 206c2 62 34 98 76 98s74-36 76-98c-8 16-16 22-28 24-20-10-76-10-96 0-12-2-20-8-28-24z", h[0]),
  (o, h) => o.f("M118 190c-10 84 22 158 82 158s92-74 82-158c-6 22-16 34-32 40-20-12-80-12-100 0-16-6-26-18-32-40z", h[0]),
  (o, h) => o.f("M172 268c0-14 10-20 28-20s28 6 28 20c0 24-10 42-28 42s-28-18-28-42z", h[0]),
  (o, h) => o.f("M126 212c4 52 34 82 74 82s70-30 74-82c-10 14-20 20-32 20-20-8-64-8-84 0-12 0-22-6-32-20z", h[0], .28)];
const top = [
  (o, t, s) => { o.f(BODY, t[0]); o.f("M150 312c10 26 90 26 100 0l-12-13h-76z", s[1]); },
  (o, t, s) => { o.f(BODY, "#fff"); o.c(BODY, () => { for (let y = 326; y < 420; y += 30) o.f(`M20 ${y}h360v15H20z`, t[0]); }); o.f("M150 312c10 26 90 26 100 0l-12-13h-76z", s[1]); },
  (o, t, s) => { o.f(BODY, t[0]); o.f("M172 304h56l-28 40z", s[1]); o.f("M166 300l34 44-34 24-22-54zM234 300l-34 44 34 24 22-54z", t[1]); for (const y of [372, 398]) o.o(200, y, 5, 5, "#fff"); },
  (o, t, s) => { o.f(BODY, "#fff"); o.f("M150 312c10 26 90 26 100 0l-12-13h-76z", s[1]); o.l("M148 312l12 48M252 312l-12 48", t[1], 11); o.f("M144 352h112c6 0 9 3 9 9l5 60H130l5-60c0-6 3-9 9-9z", t[0]); },
  (o, t, s) => { o.f("M120 330c-8-34 34-54 80-54s88 20 80 54c-20 22-140 22-160 0z", t[1]); o.f(BODY, t[0]); o.f("M146 312c12 34 96 34 108 0l-16-10h-76z", t[1]); o.f("M160 308c10 20 70 20 80 0l-8-6h-64z", s[1]); o.l("M174 334v40M226 334v34", "#fff", 6); },
  (o, t, s) => { o.f(BODY, INK); o.f("M164 304h72l-36 96z", "#fff"); o.f("M190 328h20l7 14-17 66-17-66z", t[0]); o.f("M166 300l34 62-46-8-16-38zM234 300l-34 62 46-8 16-38z", "#3b3769"); }];
const person = (o, [sk, hr, hc, ey, mo, be, to, tc]) => { const s = SKIN[sk], h = HAIR[hc], t = TOP[tc]; backHair[hr]?.(o, h, t); o.f("M166 262h68v46c-8 22-60 22-68 0z", s[1]); top[to](o, t, s);
  if (hr !== 14) both(o, () => { o.o(114, 192, 18, 23, s[0]); o.o(112, 193, 8, 12, s[1]); }); o.f(HEAD, s[0]); o.o(150, 226, 17, 11, "#ff5f57", .22); o.o(250, 226, 17, 11, "#ff5f57", .22); beard[be]?.(o, be === 5 ? [INK] : h); if (be !== 1) mouth[mo](o); else if (mo) { o.g(0, 12, 0, 1, () => mouth[mo](o)); beard[1](o, h); }
  o.o(200, 214, 14, 10, s[1]); eye[ey](o, s); const bc = hc === 7 ? "#cfc8bb" : h[0]; if (ey !== 7) both(o, () => o.l(ey === 6 ? "M142 152c12-8 30-9 42-3" : "M146 158c10-9 28-10 40-3", bc, 9)); hair[hr]?.(o, h, t); };

/* ---- a dog and a cat ---- */
const collar = (o, t) => { o.f("M118 300c36 26 128 26 164 0l8 30c-46 30-134 30-180 0z", t[0]); o.o(200, 342, 17, 17, "#ffc72e"); o.o(200, 342, 7, 7, "#e6a80c"); };
const petEye = [o => both(o, () => { o.o(156, 188, 13, 15, INK); o.o(161, 183, 4.5, 5, "#fff"); }), o => both(o, () => { o.o(154, 186, 25, 26, "#fff"); o.o(159, 188, 14, 16, INK); o.o(164, 182, 4.5, 5, "#fff"); }), (o, f) => both(o, () => { o.o(156, 190, 21, 20, "#fff"); o.o(158, 195, 11, 11, INK); o.f("M133 191c0-32 46-32 46 0z", f[1]); o.l("M134 191h44", INK, 5); }), o => both(o, () => o.l("M138 194c8-16 28-16 36 0", INK, 7))];
const DOGHEAD = "M104 186c0-66 38-102 96-102s96 36 96 102c0 40-10 66-28 86-16 20-40 32-68 32s-52-12-68-32c-18-20-28-46-28-86z";
const dog = (o, [co, pa, ea, ey, mo, , , tc]) => { const f = FUR[co], t = TOP[tc]; o.f("M70 420c0-70 30-104 74-112h112c44 8 74 42 74 112z", f[0]); o.f("M150 420c0-60 10-88 50-88s50 28 50 88z", f[2]); collar(o, t);
  if (ea === 1) both(o, () => { o.f("M108 160C92 110 86 66 96 34c34 8 66 34 82 66z", f[1]); o.f("M116 132c-6-26-8-50-4-68 18 10 32 24 42 42z", "#ffb3a8"); }); o.f(DOGHEAD, f[0]);
  if (pa === 1) o.c(DOGHEAD, () => o.o(262, 168, 58, 66, f[1])); if (pa === 2) o.f("M200 82c-18 0-22 40-24 80-2 30-22 50-22 80h92c0-30-20-50-22-80-2-40-6-80-24-80z", f[2]);
  o.f("M200 206c-40 0-60 22-60 48 0 32 28 48 60 48s60-16 60-48c0-26-20-48-60-48z", f[2]); petEye[ey](o, f); if (ey !== 3) both(o, () => o.l("M140 156c8-8 20-10 30-6", co === 2 ? f[2] : f[1], 8));
  if (mo === 1) { o.f("M184 262h32v26c0 24-32 24-32 0z", "#ff6f7d"); o.l("M200 266v18", "#e14d62", 5); } if (mo === 2) { o.f("M164 262h72c0 24-16 32-36 32s-36-8-36-32z", INK); both(o, () => o.f("M170 262h13l-6 15z", "#fff")); } o.l("M200 238v18M168 252c4 16 26 18 32 4 6 14 28 12 32-4", INK, 7); o.f("M176 214c0-10 48-10 48 0 0 16-14 28-24 28s-24-12-24-28z", INK); o.o(190, 215, 6, 3.500, "#fff", .5);
  if (ea === 0) both(o, () => o.f("M132 96c-34-8-62 14-68 56-6 44 0 92 24 100 26 6 36-34 38-72 2-30 6-54 26-74z", f[1])); if (ea === 2) both(o, () => { o.f("M150 92c-22-28-58-36-78-18-8 30 8 62 42 84 4-26 14-48 36-66z", f[1]); o.f("M72 74c-2 34 6 60 26 74 14-24 22-46 20-68z", f[0]); }); };
const CATHEAD = "M100 196c0-62 40-98 100-98s100 36 100 98c0 62-40 100-100 100s-100-38-100-100z";
const cat = (o, [co, pa, ea, ey, mo, , , tc]) => { const f = FUR[co], t = TOP[tc], w = co === 3 ? "#e9cfa4" : f[1]; o.f("M76 420c0-70 30-104 72-114h104c42 10 72 44 72 114z", f[0]); o.f("M156 420c0-60 8-86 44-86s44 26 44 86z", f[2]); o.f("M142 262h116v56H142z", f[0]); collar(o, t);
  both(o, () => { if (ea === 2) { o.f("M106 170C82 150 70 120 78 96c30-8 62 4 84 24z", f[0]); o.f("M78 96c2 26 14 44 40 54 10-14 20-24 44-30-24-20-54-32-84-24z", w); } else { const k = ea ? 14 : 0; o.f(`M102 180C90 130 ${88 - k} ${84 - k} ${92 - k} ${50 - k}c36 10 66 32 84 58z`, f[0]); o.f(`M112 142c-6-24-8-44-6-60 18 8 32 20 44 34z`, "#ffb3a8"); } }); o.f(CATHEAD, f[0]);
  if (pa === 1) o.c(CATHEAD, () => { for (const [x, y] of [[172, 92], [200, 84], [228, 92]]) o.l(`M${x} ${y}v36`, w, 13); both(o, () => { o.l("M92 206h36M94 232h32", w, 11); }); }); if (pa === 2) o.c(CATHEAD, () => { o.o(258, 152, 62, 66, w); }); if (pa === 3) o.c(CATHEAD, () => o.o(200, 216, 74, 66, co === 2 ? "#6a6190" : "#5a4334"));
  o.o(182, 242, 27, 22, pa === 3 ? "#7a5f4c" : f[2]); o.o(218, 242, 27, 22, pa === 3 ? "#7a5f4c" : f[2]);
  if (ey === 0) both(o, () => { o.o(154, 190, 22, 21, "#b9e86a"); o.o(154, 190, 6.500, 17, INK); o.o(157, 183, 3.500, 4, "#fff"); }); else petEye[ey](o, f); if (mo === 2) both(o, () => o.l("M132 160l42 12", INK, 8));
  o.f("M186 222h28c4 0 5 4 3 7l-11 11c-3 4-9 4-12 0l-11-11c-2-3-1-7 3-7z", "#ff8a8f"); if (mo === 1) o.f("M182 254h36c0 24-8 34-18 34s-18-10-18-34z", INK), o.f("M190 276c4-8 16-8 20 0-2 8-6 12-10 12s-8-4-10-12z", "#ff6f7d"); o.l(mo === 2 ? "M178 268c8-14 36-14 44 0" : "M200 242v10M174 250c4 16 22 16 26 2 4 14 22 14 26-2", INK, 6.500); both(o, () => o.l("M134 236l-52-10M134 250l-52 6", INK, 4)); };

/* ---- the code ---- */
const PARTS = { p: { skin: [0, null, SKIN], hair: [1, hair.length, HAIR, 2], eyes: [3, eye.length], mouth: [4, mouth.length], beard: [5, beard.length], top: [6, top.length, TOP, 7] }, d: { fur: [1, 3, FUR, 0], ears: [2, 3], eyes: [3, 4], mouth: [4, 3], collar: [7, null, TOP] }, c: { fur: [1, 4, FUR, 0], ears: [2, 3], eyes: [3, 4], mouth: [4, 3], collar: [7, null, TOP] } };
const MAX = { p: [SKIN.length, hair.length, HAIR.length, eye.length, mouth.length, beard.length, top.length, TOP.length, 7], d: [FUR.length, 3, 3, 4, 3, 1, 1, TOP.length, 7], c: [FUR.length, 4, 3, 4, 3, 1, 1, TOP.length, 7] };
const read = code => { const [k, ...n] = String(code || "").split("-"), kind = MAX[k] ? k : "p"; return { kind, n: MAX[kind].map((m, i) => { const v = parseInt(n[i], 10); return v >= 0 && v < m ? v : 0; }) }; }, write = (kind, n) => kind + "-" + n.join("-");
const draw = (o, code) => { const { kind, n } = read(code); ({ p: person, d: dog, c: cat })[kind](o, n); };
/** The next look for one part, or with a colour, that colour. */
const change = (code, part, color) => { const { kind, n } = read(code), [i, count, colors, ci] = PARTS[kind][part]; if (color !== undefined) n[ci ?? i] = color % colors.length; else if (count) n[i] = (n[i] + 1) % count; else n[i] = (n[i] + 1) % colors.length; return write(kind, n); };
const colors = (code, part) => { const { kind, n } = read(code), [i, , c, ci] = PARTS[kind][part]; return c ? { list: c.map(x => x[0]), at: n[ci ?? i] } : null; };
const boxed = (code, i) => { const { kind, n } = read(code); if (i !== undefined) { n[8] = i % 7; return write(kind, n); } return n[8]; };
const random = kind => write(kind, MAX[kind].map(m => Math.random() * m | 0));
/** Which part of the picture somebody tapped, in the drawing's own 400 by 400. */
const hit = (code, x, y) => { const { kind } = read(code); if (kind !== "p") return y > 296 ? "collar" : y < 150 && Math.abs(x - 200) > 40 || x < 104 || x > 296 ? "ears" : y > 200 && Math.abs(x - 200) < 66 ? "mouth" : y > 158 ? "eyes" : "fur"; return y > 304 ? "top" : y < 140 || x < 96 || x > 304 ? "hair" : y > 278 ? "beard" : y > 230 ? "mouth" : y > 156 && y < 216 && Math.abs(x - 200) < 76 ? "eyes" : "skin"; };
const N = { skin: ["very light", "light", "tan", "brown", "dark brown", "very dark brown"], hc: ["black", "dark brown", "brown", "dark blond", "blond", "red", "grey", "white", "pink"], hair: ["bald", "short", "short, combed to the side", "short curls", "a big afro", "long and straight, parted in the middle", "a bob with a fringe", "tied up in a bun", "a ponytail", "spiky", "two bunches", "bald on top with hair at the sides", "under a cap", "under a knitted hat with a pompom", "covered by a headscarf"], eyes: ["small dark eyes", "big round eyes", "smiling, closed eyes", "sleepy eyes", "long lashes", "round glasses", "square glasses", "sunglasses"], mouth: ["a small smile", "a big grin", "laughing", "a straight mouth", "a crooked smile", "tongue out", "red lipstick", "a frown"], beard: ["no beard", "a big moustache", "a short beard", "a long beard", "a goatee", "stubble"], top: ["a T-shirt", "a striped shirt", "a shirt with a collar", "an apron", "a hoodie", "a suit and tie"], tc: ["red", "yellow", "green", "blue", "purple", "pink", "navy", "white"], fur: ["golden", "brown", "black", "cream", "grey", "ginger"], dp: ["one color", "a dark patch over one eye", "a white stripe down the face"], cp: ["one color", "tabby stripes", "a dark patch over one eye", "a dark face"], ears: ["floppy ears", "pointed ears", "folded ears"], ce: ["pointed ears", "very big ears", "folded ears"], pe: ["dark eyes", "big round eyes", "sleepy eyes", "smiling, closed eyes"], pc: ["green eyes", "big round eyes", "sleepy eyes", "smiling, closed eyes"], dm: ["mouth closed", "tongue out", "showing its teeth"], cm: ["a small smile", "meowing", "grumpy"] };
/** The face in words, for whoever makes the game. */
const words = code => { const { kind, n } = read(code); if (kind === "p") return `a person with ${N.skin[n[0]]} skin; hair: ${n[1] === 0 ? "bald" : n[1] === 14 ? `covered by a ${N.tc[n[7]]} headscarf` : `${N.hair[n[1]]}, ${N.hc[n[2]]}`}; ${N.eyes[n[3]]}; ${N.mouth[n[4]]}; ${N.beard[n[5]]}${n[5] && n[5] < 5 ? ` (${N.hc[n[2]]})` : ""}; wearing ${N.top[n[6]]} (${N.tc[n[7]]})`; const c = kind === "c"; return `a ${c ? "cat" : "dog"}, ${N.fur[n[0]]}, ${(c ? N.cp : N.dp)[n[1]]}; ${(c ? N.ce : N.ears)[n[2]]}; ${(c ? N.pc : N.pe)[n[3]]}; ${(c ? N.cm : N.dm)[n[4]]}; ${N.tc[n[7]]} collar`; };
const svg = code => { const out = []; draw(sv(out), code); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${out.join("")}</svg>`; };
globalThis.FACE = { draw, svg, canvas: cv, read, write, change, colors, random, boxed, hit, words, parts: k => Object.keys(PARTS[k]), INK };
}
