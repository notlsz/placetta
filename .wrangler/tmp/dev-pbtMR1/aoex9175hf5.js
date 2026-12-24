var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// .wrangler/tmp/bundle-CFIfmS/checked-fetch.js
function checkURL(request, init) {
  const url = request instanceof URL ? request : new URL(
    (typeof request === "string" ? new Request(request, init) : request).url
  );
  if (url.port && url.port !== "443" && url.protocol === "https:") {
    if (!urls.has(url.toString())) {
      urls.add(url.toString());
      console.warn(
        `WARNING: known issue with \`fetch()\` requests to custom HTTPS ports in published Workers:
 - ${url.toString()} - the custom port will be ignored when the Worker is published using the \`wrangler deploy\` command.
`
      );
    }
  }
}
var urls;
var init_checked_fetch = __esm({
  ".wrangler/tmp/bundle-CFIfmS/checked-fetch.js"() {
    urls = /* @__PURE__ */ new Set();
    __name(checkURL, "checkURL");
    globalThis.fetch = new Proxy(globalThis.fetch, {
      apply(target, thisArg, argArray) {
        const [request, init] = argArray;
        checkURL(request, init);
        return Reflect.apply(target, thisArg, argArray);
      }
    });
  }
});

// wrangler-modules-watch:wrangler:modules-watch
var init_wrangler_modules_watch = __esm({
  "wrangler-modules-watch:wrangler:modules-watch"() {
    init_checked_fetch();
    init_modules_watch_stub();
  }
});

// ../wr/node_modules/wrangler/templates/modules-watch-stub.js
var init_modules_watch_stub = __esm({
  "../wr/node_modules/wrangler/templates/modules-watch-stub.js"() {
    init_wrangler_modules_watch();
  }
});

// .wrangler/tmp/pages-YvxxhR/api.js
var api_exports = {};
__export(api_exports, {
  handle: () => R1
});
function Zc(e) {
  return e instanceof Uint8Array || ArrayBuffer.isView(e) && e.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in e && e.BYTES_PER_ELEMENT === 1;
}
function Je(e, t = "") {
  if (typeof e != "number") throw new TypeError(gr(t) + "expected number, got " + typeof e);
  if (!Number.isSafeInteger(e) || e < 0) throw new RangeError(gr(t) + "expected integer >= 0, got " + e);
  return e;
}
function hn(e, t = "outputLen") {
  if (Je(e, t), e >= 2 ** 29) throw new RangeError(gr(t) + "expected fewer than 2^29 bytes");
  return e;
}
function Qc(e, t = "") {
  if (typeof e != "boolean") throw new TypeError(gr(t) + "expected boolean, got type=" + typeof e);
  return e;
}
function yr(e, t, r = "") {
  if (Zc(e) && (t === void 0 || e.length === t)) return e;
  t !== void 0 && Je(t, "length");
  let n = Zc(e), i = t !== void 0 ? ` of length ${t}` : "", o = n ? `length=${e.length}` : `type=${typeof e}`, a = gr(r) + "expected Uint8Array" + i + ", got " + o;
  throw n ? new RangeError(a) : new TypeError(a);
}
function eu(e) {
  if (typeof e != "function" || typeof e.create != "function") throw new TypeError("expected hash wrapped by utils.createHasher");
  if (Object.prototype.hasOwnProperty.call(e, "tupleMode") && e.tupleMode) throw new TypeError("expected a byte-stream hash");
  if (Je(e.outputLen), Je(e.blockLen), e.outputLen < 1 || e.blockLen < 1) throw new Error("hash blockLen / outputLen must be >= 1");
}
function wt(e, t = true) {
  if (t !== true && t !== false) throw new TypeError('"checkFinished" expected boolean, got type=' + typeof t);
  if (e.destroyed) throw new Error("hash was destroyed");
  if (t && e.finished) throw new Error("digest() was already called");
}
function gn(e, t) {
  yr(e, void 0, "output");
  let r = t.outputLen;
  if (!(e.length >= r)) throw new RangeError('"output" expected length >= ' + r);
}
function Xe(...e) {
  for (let t = 0; t < e.length; t++) e[t].fill(0);
}
function ko(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function tu(e, t) {
  try {
    return hn(e.outputLen), e.update(t).digest();
  } catch (r) {
    throw e.destroy(), r;
  }
}
function ru(e) {
  let t;
  try {
    return t = new Uint8Array(hn(e.outputLen)), e.digestInto(t), t;
  } catch (r) {
    throw t && Xe(t), e.destroy(), r;
  }
}
function yn(e, t, r, n = false) {
  let i = Uint8Array.prototype, o = Object.getPrototypeOf, a = ArrayBuffer.isView, s = Object.prototype.hasOwnProperty, l = Object.getOwnPropertyDescriptor(o(i), Symbol.toStringTag).get;
  return Object.freeze(Object.assign((c, d) => n && d !== void 0 || !a(c) || o(c) !== i || l.call(c) !== "Uint8Array" || s.call(c, "length") || s.call(c, "buffer") || s.call(c, "byteOffset") || s.call(c, "byteLength") || c.length > t ? e(c, d) : r(c, c.length), e));
}
function bm(e, t, r) {
  let n = t(void 0);
  return e.outputLen = n.outputLen, e.blockLen = n.blockLen, e.canXOF = n.canXOF, e.create = (i) => t(i), r && Object.assign(e, r), Object.freeze(e);
}
function mr(e, t) {
  return bm((n, i) => {
    let o = e(i);
    try {
      return o.update(n).digest();
    } catch (a) {
      throw o.destroy(), a;
    }
  }, e, t);
}
function ou(e, t, r, n) {
  let i = xm(r), o = Sm(r);
  e.setUint32(t, n ? o : i, n), e.setUint32(t + 4, n ? i : o, n);
}
function $o(e, t, r) {
  let n = 0;
  for (let i = 2, o = 0; o < e.length; i++) {
    let a = 2;
    for (; i % a; ) a++;
    if (a === i) {
      let s = t(i) % 1 * 4294967296 | 0;
      e[o++] = s, n = (n << 5) - n + s | 0;
    }
  }
  if (n !== r) throw new Error("invalid SHA2 constants");
  return e;
}
function uu(e, t, r) {
  e[t] = r >>> 24, e[t + 1] = r >>> 16, e[t + 2] = r >>> 8, e[t + 3] = r;
}
function du(e, t) {
  let r = e[0], n = e[1], i = e[2], o = e[3], a = e[4], s = e[5], l = e[6], u = e[7], c = 0, d = 0;
  for (let h = 0; h < 64; h += 2) {
    let p = h & 15, w = t[p];
    if (h >= 16) {
      let S = t[p + 1 & 15], R = t[p + 14 & 15];
      w = (w + ((S >>> 7 | S << 25) ^ (S >>> 18 | S << 14) ^ S >>> 3) | 0) + (t[p + 9 & 15] + ((R >>> 17 | R << 15) ^ (R >>> 19 | R << 13) ^ R >>> 10) | 0) | 0, t[p] = w;
    }
    c = ((u + su[h] | 0) + w | 0) + (l ^ a & (s ^ l)) | 0, c = c + ((a >>> 6 | a << 26) ^ (a >>> 11 | a << 21) ^ (a >>> 25 | a << 7)) | 0, d = ((r >>> 2 | r << 30) ^ (r >>> 13 | r << 19) ^ (r >>> 22 | r << 10)) + (r & n ^ i & (r ^ n)) | 0, u = l, l = s, s = a, a = o + c | 0, o = i, i = n, n = r, r = c + d | 0;
    let f = h + 1 & 15, x = t[f];
    if (h >= 16) {
      let S = t[f + 1 & 15], R = t[f + 14 & 15];
      x = (x + ((S >>> 7 | S << 25) ^ (S >>> 18 | S << 14) ^ S >>> 3) | 0) + (t[f + 9 & 15] + ((R >>> 17 | R << 15) ^ (R >>> 19 | R << 13) ^ R >>> 10) | 0) | 0, t[f] = x;
    }
    c = ((u + su[h + 1] | 0) + x | 0) + (l ^ a & (s ^ l)) | 0, c = c + ((a >>> 6 | a << 26) ^ (a >>> 11 | a << 21) ^ (a >>> 25 | a << 7)) | 0, d = ((r >>> 2 | r << 30) ^ (r >>> 13 | r << 19) ^ (r >>> 22 | r << 10)) + (r & n ^ i & (r ^ n)) | 0, u = l, l = s, s = a, a = o + c | 0, o = i, i = n, n = r, r = c + d | 0;
  }
  e[0] = r + e[0] | 0, e[1] = n + e[1] | 0, e[2] = i + e[2] | 0, e[3] = o + e[3] | 0, e[4] = a + e[4] | 0, e[5] = s + e[5] | 0, e[6] = l + e[6] | 0, e[7] = u + e[7] | 0;
}
function Am(e, t, r, n, i, o) {
  o.set(r);
  for (let s = 0; ; s += 64) {
    let l = Math.min(64, Math.max(0, t - s)), u = 0;
    for (; u + 4 <= l; u += 4) {
      let p = s + u;
      i[u >>> 2] = e[p] << 24 | e[p + 1] << 16 | e[p + 2] << 8 | e[p + 3];
    }
    for (let p = u >>> 2; p < 16; p++) i[p] = 0;
    let c = 0, d = 24;
    for (; u < l; u++, d -= 8) c |= e[s + u] << d;
    t >= s && l < 64 && (i[u >>> 2] = c | 128 << d);
    let h = t - s < 56;
    if (h && (i[15] = t * 8), du(o, i), h) break;
  }
  let a = new Uint8Array(n);
  for (let s = 0; s < n; s += 4) uu(a, s, o[s >>> 2]);
  return a;
}
function Rm(e, t, r, n) {
  let i = !Oo, o = i ? _n : new Int32Array(16), a = i ? Em : new Int32Array(8);
  i && (Oo = true);
  try {
    return Am(e, t, r, n, o, a);
  } finally {
    for (let s = 0; s < 16; s++) o[s] = 0;
    for (let s = 0; s < 8; s++) a[s] = 0;
    i && (Oo = false);
  }
}
function km(e, t) {
  let r = e.outputLen;
  return yn(e, 119, (n, i) => Rm(n, i, t, r));
}
function fu(e, t, r) {
  let n = e[0] | 0, i = e[1] | 0, o = e[2] | 0, a = e[3] | 0, s = e[4] | 0, l = e[5] | 0, u = e[6] | 0, c = e[7] | 0, d = e[8] | 0, h = e[9] | 0, p = e[10] | 0, w = e[11] | 0, f = e[12] | 0, x = e[13] | 0, S = e[14] | 0, R = e[15] | 0;
  for (let v = 0; v < 80; v++) {
    let T = v & 15;
    if (v >= 16) {
      let Rt = t[T + 1 & 15], Xt = r[T + 1 & 15], kt = t[T + 14 & 15], Zt = r[T + 14 & 15], ef = Rt >>> 1 ^ Xt << 31 ^ Rt >>> 8 ^ Xt << 24 ^ Rt >>> 7, tf = Rt << 31 ^ Xt >>> 1 ^ Rt << 24 ^ Xt >>> 8 ^ Rt << 25 ^ Xt >>> 7, rf = kt >>> 19 ^ Zt << 13 ^ kt << 3 ^ Zt >>> 29 ^ kt >>> 6, nf = kt << 13 ^ Zt >>> 19 ^ kt >>> 29 ^ Zt << 3 ^ kt << 26 ^ Zt >>> 6, fa = r[T + 9 & 15] + r[T] + (tf >>> 0) + (nf >>> 0);
      t[T] = t[T + 9 & 15] + t[T] + ef + rf + (fa / 2 ** 32 | 0), r[T] = fa;
    }
    let E = d >>> 14 ^ h << 18 ^ d >>> 18 ^ h << 14 ^ d << 23 ^ h >>> 9, O = d << 18 ^ h >>> 14 ^ d << 14 ^ h >>> 18 ^ d >>> 9 ^ h << 23, re = (R >>> 0) + lu[2 * v + 1] + r[T] + ((x ^ h & (w ^ x)) >>> 0) + (O >>> 0), J = S + lu[2 * v] + t[T] + (f ^ d & (p ^ f)) + E, ye = n >>> 28 ^ i << 4 ^ n << 30 ^ i >>> 2 ^ n << 25 ^ i >>> 7, Jt = n << 4 ^ i >>> 28 ^ n >>> 2 ^ i << 30 ^ n >>> 7 ^ i << 25, zn = n & o ^ s & (n ^ o), xe = i & a ^ l & (i ^ a);
    S = f, R = x, f = p, x = w, p = d, w = h;
    let ua = (c >>> 0) + re;
    d = u + J + (ua / 2 ** 32 | 0) | 0, h = ua | 0, u = s, c = l, s = o, l = a, o = n, a = i;
    let da = re + (Jt >>> 0) + (xe >>> 0);
    n = J + ye + zn + (da / 2 ** 32 | 0) | 0, i = da | 0;
  }
  let k = (e[1] >>> 0) + (i >>> 0);
  e[0] += n + (k / 2 ** 32 | 0), e[1] = k, k = (e[3] >>> 0) + (a >>> 0), e[2] += o + (k / 2 ** 32 | 0), e[3] = k, k = (e[5] >>> 0) + (l >>> 0), e[4] += s + (k / 2 ** 32 | 0), e[5] = k, k = (e[7] >>> 0) + (c >>> 0), e[6] += u + (k / 2 ** 32 | 0), e[7] = k, k = (e[9] >>> 0) + (h >>> 0), e[8] += d + (k / 2 ** 32 | 0), e[9] = k, k = (e[11] >>> 0) + (w >>> 0), e[10] += p + (k / 2 ** 32 | 0), e[11] = k, k = (e[13] >>> 0) + (x >>> 0), e[12] += f + (k / 2 ** 32 | 0), e[13] = k, k = (e[15] >>> 0) + (R >>> 0), e[14] += S + (k / 2 ** 32 | 0), e[15] = k;
}
function cu(e, t, r) {
  if (r + 4 <= t) return e[r] << 24 | e[r + 1] << 16 | e[r + 2] << 8 | e[r + 3];
  let n = 0;
  for (let i = 0; i < 4 && r + i <= t; i++) n |= (r + i < t ? e[r + i] : 128) << 24 - 8 * i;
  return n;
}
function $m(e, t, r, n, i, o, a) {
  i.set(r);
  let s = t < 112 ? 128 : 256;
  for (let u = 0; u < s; u += 128) {
    for (let c = 0; c < 16; c++) o[c] = cu(e, t, u + c * 8), a[c] = cu(e, t, u + c * 8 + 4);
    u + 128 === s && (a[15] = t * 8), fu(i, o, a);
  }
  let l = new Uint8Array(n);
  for (let u = 0; u < n; u += 4) uu(l, u, i[u >>> 2]);
  return l;
}
function vm(e, t, r, n) {
  let i = !Lo, o = i ? Tm : new Int32Array(16), a = i ? wn : new Uint32Array(16), s = i ? bn : new Uint32Array(16);
  i && (Lo = true);
  try {
    return $m(e, t, r, n, o, a, s);
  } finally {
    Xe(o, a, s), i && (Lo = false);
  }
}
function Im(e, t) {
  let r = e.outputLen;
  return yn(e, 239, (n, i) => vm(n, i, t, r));
}
async function vu(e, t) {
  if (e.method !== "POST") return et(t, 405, { error: "POST only" });
  if (!globalThis.TOR_ENV.ANTHROPIC_API_KEY) return et(t, 503, { error: "agents_offline", detail: "ANTHROPIC_API_KEY is not set on the server." });
  let r = String(e.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!r) return et(t, 401, { error: "not_signed_in" });
  let n = await fetch(`${Pm}/auth/v1/user`, { headers: { apikey: Nm, Authorization: `Bearer ${r}` } });
  if (!n.ok) return et(t, 401, { error: "not_signed_in" });
  let i = await n.json(), o = typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {}, { task: a, instruction: s, deal: l, profile: u, rules: c, connections: d } = o;
  if (!["plan", "advance", "reply"].includes(a)) return et(t, 400, { error: "bad_task" });
  let h = { task: a, user: { id: i.id, verified_accounts: (Array.isArray(u?.verified) ? u.verified : []).filter((R) => ie(i.id, R)).map((R) => `${R.platform} @${R.handle}`), side: u?.side, name: u?.name, niche: u?.niche, platforms: u?.platforms, audience: u?.audience }, rules: c, deal: l || null, instruction: String(s || "").slice(0, 2e3) }, p = a === "plan" ? `New instruction from the user. Have scout propose 3 realistic prospects and have pitch draft the full first email for each. Context:
${JSON.stringify(h)}` : a === "reply" ? `The user sent a note about this deal. Act on it and record what changed. Context:
${JSON.stringify(h)}` : `This is a prospect. If pitch hasn't drafted the first email yet, draft it now (kind "draft", full text in body). Don't invent replies or progress. Context:
${JSON.stringify(h)}`, w = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": globalThis.TOR_ENV.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: Dm, max_tokens: 4e3, system: Um, tools: [Fm], tool_choice: { type: "tool", name: "record" }, messages: [{ role: "user", content: p }] }) });
  if (!w.ok) return et(t, 502, { error: "model_error", detail: (await w.text()).slice(0, 500) });
  let x = ((await w.json()).content || []).find((R) => R.type === "tool_use");
  if (!x) return et(t, 502, { error: "no_result" });
  let S = { profile: { verified: (Array.isArray(u?.verified) ? u.verified : []).filter((R) => ie(i.id, R)), side: u?.side === "brand" ? "brand" : "creator", name: String(u?.name || ""), niche: String(u?.niche || ""), platforms: Array.isArray(u?.platforms) ? u.platforms : [], audience: String(u?.audience || "") }, rules: { minRate: Number(c?.minRate) || 0, maxSpend: Number(c?.maxSpend) || 0, blocked: Array.isArray(c?.blocked) ? c.blocked.map(String) : [], autonomy: c?.autonomy || {} }, connections: { email: !!d?.email, stripe: !!d?.stripe, social: !!d?.social } };
  return et(t, 200, Jc(x.input, S, a, l || void 0));
}
async function Ad(e, t) {
  try {
    let r = e.method === "GET" ? e.query || Object.fromEntries(new URL(e.url, "http://x").searchParams) : typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {}, n = String(r.action || (e.method === "GET" ? "room" : ""));
    if (!Ed.has(n) && !f_.has(n) && !d_.has(n)) return g(t, 400, { error: "unknown_action" });
    if (!P().db) return g(t, 503, { error: "rails_offline", detail: "SUPABASE_SERVICE_ROLE_KEY is not set." });
    if (n === "receipt") {
      let l = await rd(String(r.r || ""));
      return t.setHeader("Cache-Control", "s-maxage=300"), g(t, l ? 200 : 404, l || { error: "not_found" });
    }
    if (Ed.has(n)) {
      let l = await ue(e);
      if (!l) return g(t, 401, { error: "login_required" });
      let u;
      return n === "refer_claim" ? u = await Ju(l, String(r.code || "")) : n === "refer_summary" ? u = await ed(l.id) : n === "receipt_share" ? u = await td(l, String(r.deal_id || ""), !!r.show_amount) : n === "campaign_create" ? u = await bd(l, r) : n === "campaign_respond" ? u = await xd(l, String(r.match_id || ""), r.yes !== false) : n === "start" ? u = await ad(l, String(r.offer_id || "")) : n === "pitch" ? u = await sd(l, String(r.deal_id || ""), String(r.email || ""), String(r.body || ""), r.event_id ? String(r.event_id) : void 0) : n === "approve" ? u = await ld(l, String(r.event_id || ""), r.yes !== false) : n === "post" ? u = await cd(l, String(r.deal_id || ""), String(r.url || "")) : n === "payouts_connect" ? u = await yd(l, String(r.country || "US").toUpperCase()) : u = await ia(l.id), g(t, u?.error ? 400 : 200, u);
    }
    let o = In(String(r.t || "")), a = o ? await te(o) : null;
    if (!a || !a.brand_email) return g(t, 404, { error: "not_found" });
    let s;
    if (n === "room") s = await na(a);
    else if (n === "reply") {
      let l = String(r.body || "").trim().slice(0, 4e3);
      if (!l) return g(t, 400, { error: "empty" });
      await Tr(a, l, "web", `web-${r.nonce ? String(r.nonce).slice(0, 40) : Date.now()}`), s = await na(await te(a.id));
    } else if (n === "sign") {
      if (s = await pd(a, String(r.name || "")), !s.error) {
        let l = await ta(await te(a.id));
        s = { signed: true, url: l.url || null, pay_error: l.error || null };
      }
    } else n === "pay" ? s = await ta(a) : n === "confirm_post" ? s = await hd(a) : s = await gd(a);
    return s?.deal && delete s.deal, g(t, s?.error ? 400 : 200, s);
  } catch (r) {
    return console.error("deal", r), g(t, 500, { error: "server_error", detail: String(r?.message || r).slice(0, 200) });
  }
}
async function Td(e, t) {
  try {
    if (e.method === "GET") {
      let p = await fetch(`${le}/rest/v1/rpc/rate_index`, { method: "POST", headers: { apikey: je, "Content-Type": "application/json" }, body: "{}" });
      return t.setHeader("Cache-Control", "s-maxage=60"), g(t, 200, p.ok ? await p.json() : { checks: 0, today: 0, underpaid_n: 0, underpaid_avg: 0, underpaid_usd: 0 });
    }
    if (e.method !== "POST") return g(t, 405, { error: "post_only" });
    let r = typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {};
    if (r.check) {
      let p = $n(String(r.check), 36e5), w = Math.round(Number(String(r.last_paid || "").replace(/[^\d.]/g, ""))) || 0;
      if (!p?.rc || !w) return g(t, 400, { error: "bad_check" });
      let f = P().db ? (await m(`rate_checks?id=eq.${Number(p.rc)}&select=low_usd,last_paid_usd`))[0] : null, x = f ? f.low_usd : Number(p.low) || 0, S = zo(w, x);
      return f && f.last_paid_usd == null && await m(`rate_checks?id=eq.${Number(p.rc)}`, { method: "PATCH", prefer: "return=minimal", body: { last_paid_usd: w, underpaid_pct: S } }), g(t, 200, { last_paid: w, underpaid_pct: S });
    }
    let n = String(r.platform || "");
    if (!Ar(n, 0)) return g(t, 400, { error: "unknown_platform" });
    let i = h_(n, r.handle), o = 0, a = i, s = false, l = i;
    if (Ln.includes(n)) {
      if (!i) return g(t, 400, { error: "handle_required" });
      let p = P().db ? (await m(`rate_checks?platform=eq.${n}&handle=eq.${encodeURIComponent(i.toLowerCase())}&self_reported=eq.false&created_at=gt.${encodeURIComponent(new Date(Date.now() - 6 * 36e5).toISOString())}&select=followers&order=created_at.desc&limit=1`).catch(() => []))[0] : null;
      if (p) o = Number(p.followers);
      else {
        let w = await qn[n](i).catch(() => null);
        if (!w) return g(t, 404, { error: "not_found", detail: `Couldn't find @${i} on ${n}.` });
        o = w.followers, a = w.name, l = w.handle;
      }
    } else {
      if (o = Math.round(Number(String(r.followers || "").replace(/[^\d.]/g, ""))), !(o > 0) || o > 1e9) return g(t, 400, { error: "followers_required" });
      s = true;
    }
    let u = Ar(n, o), c = Math.round(Number(String(r.last_paid || "").replace(/[^\d.]/g, ""))) || 0, d = c ? zo(c, u.low) : null, h = null;
    return P().db && (h = (await m("rate_checks", { method: "POST", body: { platform: n, handle: i ? i.toLowerCase() : null, followers: o, self_reported: s, low_usd: u.low, high_usd: u.high, last_paid_usd: c || null, underpaid_pct: d, ref: r.ref ? String(r.ref).slice(0, 30) : null } }).catch(() => null))?.[0]?.id ?? null), g(t, 200, { platform: n, handle: l, name: a, followers: o, self_reported: s, ...u, last_paid: c || null, underpaid_pct: d, check: Tn({ rc: h, low: u.low }) });
  } catch (r) {
    return console.error("rate", r), g(t, 500, { error: "server_error" });
  }
}
async function vd(e, t) {
  try {
    let r = e.method === "GET" ? e.query || Object.fromEntries(new URL(e.url, "http://x").searchParams) : typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {}, n = String(r.action || "");
    if (n === "index") {
      let i = await fetch(`${le}/rest/v1/rpc/fun_index`, { method: "POST", headers: { apikey: je, "Content-Type": "application/json" }, body: "{}" }).catch(() => null);
      return t.setHeader("Cache-Control", "s-maxage=60"), g(t, 200, i && i.ok ? await i.json() : {});
    }
    if (n === "kit") {
      let i = String(r.platform || ""), o = Ln.find((u) => u.toLowerCase() === i.toLowerCase()), a = K(r.handle, 40).replace(/^@/, "");
      if (!o || !a) return g(t, 400, { error: "bad_kit" });
      let s = await qn[o](a).catch(() => null);
      if (!s) return g(t, 404, { error: "not_found" });
      let l = P().db ? (await m(`link_pages?handle=eq.${encodeURIComponent(s.handle.toLowerCase())}&published=eq.true&select=handle,bio,deals`).catch(() => []))[0] : null;
      return t.setHeader("Cache-Control", "s-maxage=3600"), g(t, 200, { platform: o, handle: s.handle, name: s.name, followers: s.followers, ...Ar(o, s.followers), on_tor: !!l, deals_open: !!l?.deals?.open, bio: l?.bio || null });
    }
    if (e.method !== "POST") return g(t, 405, { error: "post_only" });
    if (n === "scam" || n === "roast") {
      let i = K(r.text, 4e3);
      if (i.length < 20) return g(t, 400, { error: "too_short" });
      if (!P().ai) return g(t, 503, { error: "offline" });
      let o = n === "scam" ? await Le(y_, `Message the creator received:
"""${i}"""`, g_) : await Le("You roast creator pitches and media kits like a sharp friend in the group chat, then fix them. Roast the writing, never the person, their looks or identity.", `Pitch:
"""${i}"""`, m_);
      if (n === "scam") {
        let s = ["scam", "suspicious", "legit"].includes(o.verdict) ? o.verdict : "suspicious";
        return await jn("scam", s), g(t, 200, { verdict: s, headline: K(o.headline, 60), red_flags: (o.red_flags || []).slice(0, 4).map((l) => K(l, 200)), next_step: K(o.next_step, 240) });
      }
      let a = Math.max(1, Math.min(10, Math.round(Number(o.score) || 5)));
      return await jn("roast", String(a)), g(t, 200, { roast: K(o.roast, 400), score: a, fixed: K(o.fixed, 900) });
    }
    if (n === "lowball") {
      let i = (Array.isArray(r.history) ? r.history : []).slice(-14).map((h) => ({ from: h.from === "agent" ? "agent" : "brand", text: K(h.text, 400) })), o = i.filter((h) => h.from === "brand"), a = o[o.length - 1];
      if (!a) return g(t, 400, { error: "say_something" });
      let s = o.map((h) => Pn(h.text)).filter((h) => h != null), l = Pn(a.text), u = s[0] ?? null;
      if (l != null && l >= Et) return await jn("lowball", "deal", u != null ? Math.max(0, l - u) : 0), g(t, 200, { reply: `Deal at ${nt(l)}. Sending the agreement now. Mia says hi.`, counter_usd: l, done: true, deal: true, start: u, final: l });
      if (o.length >= Ko) return await jn("lowball", "walked", 0), g(t, 200, { reply: `We're going to pass. Mia's floor is ${nt(Et)} and that's not moving. Door's open if the budget changes.`, counter_usd: Et, done: true, deal: false, start: u, final: null });
      let c = `Mia's rate for one TikTok is ${nt(1500)}. I can do ${nt(1300)} if we lock it this week.`, d = 1300;
      if (P().ai) try {
        let h = await Le(w_, JSON.stringify({ conversation: i, their_offer_usd: l }), __);
        d = Math.max(Et, Math.round(Number(h.counter_usd) || 1300)), c = K(h.reply, 300) || c, new RegExp(nt(d).replace("$", "\\$")).test(c) || (c = `${c} ${nt(d)} works.`);
      } catch {
      }
      return g(t, 200, { reply: c, counter_usd: d, done: false, start: u, turns_left: Ko - o.length });
    }
    if (n === "sign") {
      let i = K(r.name, 60), o = K(r.handle, 40).replace(/^@/, "").toLowerCase() || null;
      return i.length < 2 ? g(t, 400, { error: "name_required" }) : (P().db && await m("manifesto_signatures", { method: "POST", prefer: "return=minimal", body: { name: i, handle: o } }).catch(() => null), g(t, 200, { ok: true }));
    }
    if (n === "waitlist") {
      let i = K(r.email, 200).toLowerCase(), o = K(r.city, 60), a = K(r.niche, 40);
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(i)) return g(t, 400, { error: "bad_email" });
      if (o.length < 2 || a.length < 2) return g(t, 400, { error: "city_and_niche" });
      if (!P().db) return g(t, 503, { error: "offline" });
      await m("waitlist?on_conflict=email", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal", body: { email: i, city: o, niche: a, ref: K(r.ref, 30) || null } });
      let s = (await m(`waitlist?city=ilike.${encodeURIComponent(o)}&niche=ilike.${encodeURIComponent(a)}&select=email`)).length;
      return g(t, 200, { ok: true, count: s, goal: Wo, open: s >= Wo, invite: `${ee}/open?city=${encodeURIComponent(o)}&niche=${encodeURIComponent(a)}` });
    }
    if (n === "chase") {
      let i = await ue(e);
      if (!i?.email) return g(t, 401, { error: "login_required" });
      if (!P().db) return g(t, 503, { error: "offline" });
      let o = K(r.brand, 80), a = K(r.brand_email, 200).toLowerCase(), s = Math.round(Number(String(r.amount || "").replace(/[^\d.]/g, ""))) || 0, l = K(r.due, 10), u = K(r.note, 300);
      if (!o || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(a)) return g(t, 400, { error: "bad_brand" });
      if (!(s > 0) || s > 1e6) return g(t, 400, { error: "bad_amount" });
      let c = new Date(Date.now() - 864e5).toISOString();
      if ((await m(`chases?owner_id=eq.${i.id}&created_at=gt.${encodeURIComponent(c)}&select=id`)).length >= ju) return g(t, 429, { error: "chase_limit" });
      let d = (await m(`agent_settings?owner_id=eq.${i.id}&select=profile`))[0]?.profile?.name || i.email.split("@")[0], h = l && !isNaN(new Date(l).getTime()) ? `, due ${(/* @__PURE__ */ new Date(`${l}T12:00:00Z`)).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}` : "", p = `Hi ${o} team,

I'm following up for ${d} on an unpaid invoice of ${nt(s)}${h}.${u ? ` ${u}` : ""}

Could you confirm when payment will be sent? Replying to this email reaches ${d} directly.

Thanks,
Tor, on behalf of ${d}

Sent by Tor's AI agent on behalf of ${d}. Tor helps creators get paid on time: ${ee}`, w = globalThis.TOR_ENV.RESEND_API_KEY, f = null;
      if (w) {
        let x = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${w}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: globalThis.TOR_ENV.MAIL_FROM || "Tor <deals@torlabs.xyz>", to: [a], cc: [i.email], reply_to: i.email, subject: `Invoice for ${d}: ${nt(s)}`, text: p }) }), S = await x.json().catch(() => ({}));
        f = x.ok ? S.id : null;
      }
      return await m("chases", { method: "POST", prefer: "return=minimal", body: { owner_id: i.id, brand: o, brand_email: a, amount_usd: s, due_date: l || null, status: f ? "sent" : "failed", ext_id: f } }), g(t, f ? 200 : 502, f ? { ok: true, preview: p } : { error: "email_not_sent", preview: p });
    }
    return g(t, 400, { error: "unknown_action" });
  } catch (r) {
    return console.error("fun", r), g(t, 500, { error: "server_error" });
  }
}
async function Od(e, t) {
  let r = String(e.query && e.query.src || new URL(e.url, "http://x").searchParams.get("src") || "");
  if (r === "cron") {
    if (globalThis.TOR_ENV.CRON_SECRET && e.headers.authorization !== `Bearer ${globalThis.TOR_ENV.CRON_SECRET}`) return g(t, 401, { error: "unauthorized" });
    if (!P().db) return g(t, 503, { error: "rails_offline" });
    try {
      return g(t, 200, { ...await _d(), ...await Sd() });
    } catch (i) {
      return console.error("cron", i), g(t, 500, { error: "server_error" });
    }
  }
  if (e.method !== "POST") return g(t, 405, { error: "post_only" });
  let n = typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {};
  try {
    if (!P().db) return g(t, 503, { error: "rails_offline" });
    if (r === "resend") {
      if (n.type !== "email.received" || !n.data?.email_id || !P().email) return g(t, 200, { skipped: true });
      let i = await Tu(String(n.data.email_id));
      if (!i) return g(t, 200, { skipped: "not_found" });
      if (String(i.from || "").toLowerCase().includes(`@${x_}`)) return g(t, 200, { skipped: "own_mail" });
      let o = Mu([...i.to || [], ...n.data.to || []]), a = o ? In(o) : null, s = a ? await te(a) : null;
      if (!s || !s.brand_email) return g(t, 200, { skipped: "no_deal" });
      let l = Nu(i.text || b_(i.html || ""));
      return l ? g(t, 200, await Tr(s, l, "email", `in-${i.id}`)) : g(t, 200, { skipped: "empty" });
    }
    if (r === "stripe") {
      if (!P().pay) return g(t, 200, { skipped: true });
      let i = n.data?.object || {};
      return (n.type === "checkout.session.completed" || n.type === "checkout.session.async_payment_succeeded") && i.id ? g(t, 200, await ud(String(i.id))) : n.type === "account.updated" && i.id ? g(t, 200, await md(String(i.id))) : g(t, 200, { skipped: true });
    }
    return g(t, 400, { error: "unknown_source" });
  } catch (i) {
    return console.error("hook", r, i), g(t, 500, { error: "server_error" });
  }
}
async function Nd(e, t) {
  try {
    return await S_(e, t);
  } catch (r) {
    return g(t, 503, { error: "network_unavailable", detail: String(r?.message || r).slice(0, 200) });
  }
}
async function S_(e, t) {
  if (e.method !== "GET") return g(t, 405, { error: "GET only" });
  let r = await ue(e);
  if (!r) return g(t, 401, { error: "not_signed_in" });
  let n = String(e.headers.authorization).replace(/^Bearer\s+/i, ""), i = { apikey: je, Authorization: `Bearer ${n}` }, [o, a, s, l] = await Promise.all([fetch(`${le}/rest/v1/network_profiles?select=*&limit=500`, { headers: i }), fetch(`${le}/rest/v1/network_vouches?select=*&limit=2000`, { headers: i }), fetch(`${le}/rest/v1/rpc/network_deal_counts`, { method: "POST", headers: { ...i, "Content-Type": "application/json" }, body: "{}" }), fetch(`${le}/rest/v1/rpc/network_matches`, { method: "POST", headers: { ...i, "Content-Type": "application/json" }, body: "{}" })]);
  if (!o.ok) return g(t, 503, { error: "network_not_set_up" });
  let u = await o.json(), c = a.ok ? await a.json() : [], d = new Map((s.ok ? await s.json() : []).map((f) => [f.user_id, Number(f.deals_done)])), h = l.ok ? (await l.json()).map((f) => typeof f == "string" ? f : f.network_matches) : [], p = u.map((f) => ({ ...f, verified: (Array.isArray(f.verified) ? f.verified : []).filter((x) => ie(f.user_id, x)), deals_done: d.get(f.user_id) || 0 })), w = new Set(p.filter((f) => f.verified.length).map((f) => f.user_id));
  return g(t, 200, { me: r.id, matches: h, profiles: p.filter((f) => f.verified.length || f.user_id === r.id), vouches: c.filter((f) => w.has(f.from_id)) });
}
async function qd(e, t) {
  if (!St()) return g(t, 503, { error: "verification_offline" });
  let r = e.query || Object.fromEntries(new URL(e.url, "http://x").searchParams);
  if (e.method === "GET" && !r.code && !r.error) return g(t, 200, { platforms: Bd() });
  if (e.method === "POST") {
    let o = await ue(e);
    if (!o) return g(t, 401, { error: "not_signed_in" });
    let a = typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {}, s = Ir[a.platform];
    if (!s) return g(t, 400, { error: "unsupported_platform" });
    if (!Bd().includes(a.platform)) return g(t, 503, { error: "not_configured", detail: `${a.platform} sign-in needs ${s.env.join(" and ")} on the server.` });
    let l = En(12).toString("base64url"), u = Sn("sha256").update(qo(l)).digest("base64url"), c = Tn({ u: o.id, p: a.platform, n: l });
    return g(t, 200, { url: s.authorize({ id: globalThis.TOR_ENV[s.env[0]], redirect: Ud(e), state: c, challenge: u }) });
  }
  if (r.error) return vr(t, e, `verify_error=${encodeURIComponent(String(r.error))}`);
  let n = $n(String(r.state || ""));
  if (!n) return vr(t, e, "verify_error=expired");
  let i = Ir[n.p];
  if (!i) return vr(t, e, "verify_error=unsupported");
  try {
    let o = await i.token({ id: globalThis.TOR_ENV[i.env[0]], secret: globalThis.TOR_ENV[i.env[1]], redirect: Ud(e), code: String(r.code), verifier: qo(n.n) }), a = await i.profile(o);
    if (!a.handle) throw new Error("no_handle");
    let s = kn(n.u, n.p, String(a.handle).toLowerCase(), { method: "oauth", followers: Number.isFinite(a.followers) ? Number(a.followers) : void 0 });
    return vr(t, e, `verified=${A.Buffer.from(JSON.stringify(s)).toString("base64url")}`);
  } catch (o) {
    return vr(t, e, `verify_error=${encodeURIComponent(String(o?.message || "failed").slice(0, 60))}`);
  }
}
async function Yd(e, t) {
  try {
    return await E_(e, t);
  } catch (r) {
    return g(t, 503, { error: "page_unavailable", detail: String(r?.message || r).slice(0, 200) });
  }
}
async function E_(e, t) {
  let r = e.query || Object.fromEntries(new URL(e.url, "http://x").searchParams), n = String(r.handle || "").toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 30);
  if (!n) return g(t, 400, { error: "bad_handle" });
  let i = await fetch(`${le}/rest/v1/link_pages?select=*&handle=eq.${encodeURIComponent(n)}&published=eq.true&limit=1`, { headers: { apikey: je } });
  if (!i.ok) return g(t, 503, { error: "pages_not_set_up" });
  let [o] = await i.json();
  if (!o) return g(t, 404, { page: null });
  let a = { ...o, verified: (Array.isArray(o.verified) ? o.verified : []).filter((s) => ie(o.user_id, s)) };
  return t.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300"), g(t, 200, { page: a });
}
async function zd(e, t) {
  try {
    return await $_(e, t);
  } catch (r) {
    return g(t, 503, { error: "offline", detail: String(r?.message || r).slice(0, 200) });
  }
}
async function $_(e, t) {
  let r = e.method === "GET" ? e.query || Object.fromEntries(new URL(e.url, "http://x").searchParams) : typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {}, n = String(r.action || "");
  if (!P().db) return g(t, 503, { error: "offline" });
  if (n === "brands") {
    let s = await m("brand_reviews?hidden=eq.false&select=brand_slug,brand_name,paid,days_to_pay,rating,again,via_tor,created_at&order=created_at.desc&limit=2000"), l = /* @__PURE__ */ new Map();
    for (let c of s) (l.get(c.brand_slug) || l.set(c.brand_slug, []).get(c.brand_slug)).push(c);
    let u = [...l.entries()].map(([c, d]) => ({ slug: c, name: d[0].brand_name, ...Xo(d) })).sort((c, d) => d.count - c.count).slice(0, 40);
    return t.setHeader("Cache-Control", "s-maxage=60"), g(t, 200, { brands: u, total: s.length });
  }
  if (n === "brand") {
    let s = Nn(String(r.slug || ""));
    if (!s) return g(t, 400, { error: "bad_brand" });
    let l = await m(`brand_reviews?brand_slug=eq.${B(s)}&hidden=eq.false&select=id,brand_name,author_id,paid,days_to_pay,rating,again,body,via_tor,created_at&order=created_at.desc&limit=200`), u = await At([...new Set(l.map((d) => d.author_id))]), c = l.filter((d) => u.has(d.author_id)).map(({ author_id: d, ...h }) => ({ ...h, by: Vn(u.get(d)) }));
    return t.setHeader("Cache-Control", "s-maxage=30"), g(t, 200, { slug: s, name: l[0]?.brand_name || null, summary: Xo(c), reviews: c });
  }
  if (n === "vouches") {
    let s = ae(r.handle, 30).toLowerCase().replace(/[^a-z0-9_.]/g, ""), [l] = await m(`link_pages?handle=eq.${B(s)}&published=eq.true&select=user_id`);
    if (!l) return g(t, 404, { error: "not_found" });
    let u = await m(`network_vouches?to_id=eq.${B(l.user_id)}&select=from_id,note,created_at&order=created_at.desc&limit=200`), c = await At(u.map((w) => w.from_id)), d = u.filter((w) => c.has(w.from_id)).map((w) => ({ note: w.note, created_at: w.created_at, by: Vn(c.get(w.from_id)) })), h = false, p = await ue(e).catch(() => null);
    return p && (h = u.some((w) => w.from_id === p.id)), g(t, 200, { count: d.length, vouches: d, mine: h, self: p?.id === l.user_id });
  }
  if (n === "crew") {
    let s = Rr.find((f) => f.toLowerCase() === String(r.role || "").toLowerCase()), l = await m(`network_profiles?crew_roles=${s ? `cs.{${B(`"${s}"`)}}` : "neq.{}"}&select=user_id,name,city,niche,crew_roles,crew_from,crew_note&limit=300`), u = l.map((f) => f.user_id), [c, d] = await Promise.all([At(u), u.length ? m(`network_vouches?to_id=in.${Gn(u)}&select=from_id,to_id`) : []]), h = await At([...new Set(d.map((f) => f.from_id))]), p = /* @__PURE__ */ new Map();
    for (let f of d) h.has(f.from_id) && p.set(f.to_id, (p.get(f.to_id) || 0) + 1);
    let w = l.filter((f) => c.has(f.user_id)).map((f) => ({ id: f.user_id, city: f.city, niche: f.niche, roles: f.crew_roles, from: f.crew_from, note: f.crew_note, vouches: p.get(f.user_id) || 0, ...Vn(c.get(f.user_id)) })).sort((f, x) => x.vouches - f.vouches);
    return t.setHeader("Cache-Control", "s-maxage=30"), g(t, 200, { roles: Rr, crew: w });
  }
  if (e.method !== "POST") return g(t, 405, { error: "post_only" });
  let i = await k_(e);
  if ("error" in i) return g(t, i.error === "login_required" ? 401 : 403, { error: i.error });
  let { user: o, who: a } = i;
  if (n === "review") {
    let s = ae(r.brand, 80), l = Nn(s);
    if (!l) return g(t, 400, { error: "bad_brand" });
    let u = Hu.includes(r.paid) ? r.paid : null;
    if (!u) return g(t, 400, { error: "pick_paid" });
    let c = Math.round(Number(r.rating));
    if (!(c >= 1 && c <= 5)) return g(t, 400, { error: "pick_rating" });
    let d = r.days_to_pay === "" || r.days_to_pay == null ? null : Math.max(0, Math.min(730, Math.round(Number(r.days_to_pay)) || 0));
    if (await ca("brand_reviews", "author_id", o.id) >= Yu) return g(t, 429, { error: "review_limit" });
    let p = (await m(`agent_deals?owner_id=eq.${B(o.id)}&paid_out_at=not.is.null&select=brand`).catch(() => [])).some((f) => Nn(f.brand) === l), [w] = await m(`brand_reviews?brand_slug=eq.${B(l)}&brand_name=not.is.null&select=brand_name&limit=1`).catch(() => []);
    return await m("brand_reviews?on_conflict=brand_slug,author_id", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal", body: { brand_slug: l, brand_name: w?.brand_name || s, author_id: o.id, author_handle: a.handle, paid: u, days_to_pay: u === "never" || u === "not_yet" ? null : d, rating: c, again: !!r.again, body: ae(r.body, 400), via_tor: p, hidden: false, created_at: (/* @__PURE__ */ new Date()).toISOString() } }), g(t, 200, { ok: true, slug: l, via_tor: p, url: `${ee}/reviews/${l}` });
  }
  if (n === "report") {
    let s = ae(r.review_id, 40), [l] = await m(`brand_reviews?id=eq.${B(s)}&select=id,author_id`);
    if (!l) return g(t, 404, { error: "not_found" });
    if (l.author_id === o.id) return g(t, 400, { error: "own_review" });
    await m("review_reports?on_conflict=review_id,reporter_id", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { review_id: s, reporter_id: o.id } });
    let u = (await m(`review_reports?review_id=eq.${B(s)}&select=reporter_id`)).length;
    return u >= Jo && await m(`brand_reviews?id=eq.${B(s)}`, { method: "PATCH", prefer: "return=minimal", body: { hidden: true } }), g(t, 200, { ok: true, hidden: u >= Jo });
  }
  if (n === "vouch" || n === "unvouch") {
    let s = ae(r.handle, 30).toLowerCase().replace(/[^a-z0-9_.]/g, ""), [l] = await m(`link_pages?handle=eq.${B(s)}&published=eq.true&select=user_id`);
    return l ? l.user_id === o.id ? g(t, 400, { error: "own_vouch" }) : n === "unvouch" ? (await m(`network_vouches?from_id=eq.${B(o.id)}&to_id=eq.${B(l.user_id)}`, { method: "DELETE", prefer: "return=minimal" }), g(t, 200, { ok: true })) : await ca("network_vouches", "from_id", o.id) >= Vu ? g(t, 429, { error: "vouch_limit" }) : (await m("network_vouches?on_conflict=from_id,to_id", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal", body: { from_id: o.id, to_id: l.user_id, note: ae(r.note, 140) } }), g(t, 200, { ok: true })) : g(t, 404, { error: "not_found" });
  }
  if (n === "crew_save") {
    let s = (Array.isArray(r.roles) ? r.roles : []).map((d) => Rr.find((h) => h === d)).filter(Boolean).slice(0, 3), l = r.from === "" || r.from == null ? null : Math.max(0, Math.min(1e6, Math.round(Number(String(r.from).replace(/[^\d.]/g, ""))) || 0)), [u] = await m(`network_profiles?user_id=eq.${B(o.id)}&select=user_id`), c = { crew_roles: s, crew_from: l, crew_note: ae(r.note, 200), city: ae(r.city, 60) || void 0, updated_at: (/* @__PURE__ */ new Date()).toISOString() };
    return u ? await m(`network_profiles?user_id=eq.${B(o.id)}`, { method: "PATCH", prefer: "return=minimal", body: c }) : await m("network_profiles", { method: "POST", prefer: "return=minimal", body: { user_id: o.id, name: a.name, ...c, city: c.city || "" } }), g(t, 200, { ok: true, listed: s.length > 0 });
  }
  if (n === "hire") {
    let s = ae(r.to, 40), l = Rr.find((f) => f === r.role) || "Crew", u = ae(r.what, 600), c = r.budget === "" || r.budget == null ? null : Math.max(0, Math.round(Number(String(r.budget).replace(/[^\d.]/g, ""))) || 0);
    if (u.length < 10) return g(t, 400, { error: "say_more" });
    if (s === o.id) return g(t, 400, { error: "own_hire" });
    let [d] = await m(`network_profiles?user_id=eq.${B(s)}&select=user_id,crew_roles`);
    if (!d || !(d.crew_roles || []).length) return g(t, 404, { error: "not_found" });
    if (await ca("crew_requests", "from_id", o.id) >= Gu) return g(t, 429, { error: "hire_limit" });
    let [h, p] = await Promise.all([Cn(s), Promise.resolve(o.email || null)]);
    if (!h || !p) return g(t, 503, { error: "email_not_sent" });
    let w = await Qe({ to: h, replyTo: p, subject: `${a.name} wants to hire you as ${l.toLowerCase()} on Tor`, text: `${a.name} (@${a.handle} on ${a.platform}, verified on Tor) wants to hire you.

What they need:
${u}
${c != null ? `
Budget: $${c.toLocaleString("en-US")}
` : ""}
Reply to this email to talk to them directly.

Tor`.trim() });
    return await m("crew_requests", { method: "POST", prefer: "return=minimal", body: { from_id: o.id, to_id: s, role: l, what: u, budget_usd: c, status: w.error ? "failed" : "sent" } }), w.error ? g(t, 503, { error: "email_not_sent" }) : g(t, 200, { ok: true });
  }
  if (n === "trip") {
    let s = ae(r.text, 300);
    if (s.length < 3) return g(t, 400, { error: "say_more" });
    let l = zu(s), u = "";
    if (P().ai) try {
      let E = await Le("You read short travel plans from creators. Extract only what they said.", s, T_);
      if (ae(E.city, 60)) {
        let O = /* @__PURE__ */ new Date();
        O.setUTCHours(0, 0, 0, 0), O.setUTCDate(O.getUTCDate() + Math.max(0, Math.min(365, Math.round(E.starts_in_days) || 0)));
        let re = new Date(O);
        re.setUTCDate(re.getUTCDate() + Math.max(1, Math.min(30, Math.round(E.days) || 3)) - 1), l = { city: ae(E.city, 60), starts: O.toISOString().slice(0, 10), ends: re.toISOString().slice(0, 10), days: Math.round(E.days) || 3 }, u = ae(E.looking_for, 140);
      } else l = { ...l, city: "" };
    } catch {
    }
    if (!l.city) return g(t, 400, { error: "which_city" });
    let c = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    await m("trips", { method: "POST", prefer: "return=minimal", body: { user_id: o.id, city: l.city, starts: l.starts, ends: l.ends, looking_for: u } });
    let [d, h, p] = await Promise.all([m(`network_profiles?city=ilike.${B(`*${l.city}*`)}&user_id=neq.${B(o.id)}&select=user_id,name,niche,city,bio&limit=200`), m(`trips?city=ilike.${B(l.city)}&ends=gte.${c}&user_id=neq.${B(o.id)}&select=user_id,city,starts,ends,looking_for&limit=300`), m(`network_intents?from_id=eq.${B(o.id)}&select=to_id`)]), w = h.filter((E) => Dn(E.city, l.city) && Ku(E, l)), f = new Map(d.filter((E) => Dn(E.city.split(",")[0], l.city) || Dn(E.city, l.city)).map((E) => [E.user_id, E])), x = [.../* @__PURE__ */ new Set([...f.keys(), ...w.map((E) => E.user_id)])], [S, R] = await Promise.all([At(x), x.length ? m(`network_profiles?user_id=in.${Gn(x)}&select=user_id,niche,bio`) : []]), k = new Map(R.map((E) => [E.user_id, E])), v = new Set(p.map((E) => E.to_id)), T = x.filter((E) => S.has(E)).map((E) => {
      let O = w.find((re) => re.user_id === E);
      return { id: E, ...Vn(S.get(E)), niche: k.get(E)?.niche || "", bio: k.get(E)?.bio || "", lives_here: f.has(E), visiting: O ? { starts: O.starts, ends: O.ends, looking_for: O.looking_for } : null, said_hi: v.has(E) };
    }).sort((E, O) => +!!O.visiting - +!!E.visiting || (O.followers || 0) - (E.followers || 0)).slice(0, 30);
    return g(t, 200, { trip: { ...l, looking_for: u }, matches: T });
  }
  if (n === "hi") {
    let s = ae(r.to, 40);
    if (!s || s === o.id) return g(t, 400, { error: "bad_person" });
    if (!(await At([s])).has(s)) return g(t, 404, { error: "not_found" });
    await m("network_intents?on_conflict=from_id,to_id", { method: "POST", prefer: "resolution=ignore-duplicates,return=minimal", body: { from_id: o.id, to_id: s } });
    let l = (await m(`network_intents?from_id=eq.${B(s)}&to_id=eq.${B(o.id)}&select=from_id`)).length > 0;
    return g(t, 200, { ok: true, matched: l });
  }
  return g(t, 400, { error: "unknown_action" });
}
async function Xd(e, t) {
  if (e.method !== "POST") return g(t, 405, { error: "POST only" });
  if (!St()) return g(t, 503, { error: "verification_offline", detail: "Set VERIFY_SECRET or SUPABASE_SERVICE_ROLE_KEY on the server." });
  let r = await ue(e);
  if (!r) return g(t, 401, { error: "not_signed_in" });
  let n = typeof e.body == "string" ? JSON.parse(e.body || "{}") : e.body || {}, i = String(n.platform || ""), o = Jd[i];
  if (!o) return g(t, 400, { error: "unsupported_platform", detail: `${i} hides profiles behind a login. It needs the platform's official sign-in.` });
  let a = xu(i, n.handle);
  if (!a || a.length > 64 || !/^[\w.\-]+$/.test(a)) return g(t, 400, { error: "bad_handle" });
  if (n.action === "start") {
    let u = Eu(r.id, i, a);
    return g(t, 200, { code: u.code, expiresAt: u.expiresAt, ttlMinutes: Rn, handle: a, url: o(a) });
  }
  if (n.action !== "check") return g(t, 400, { error: "bad_action" });
  let s = "";
  try {
    let u = await fetch(o(a), { headers: { "User-Agent": v_, "Accept-Language": "en-US,en;q=0.9" }, redirect: "follow", signal: AbortSignal.timeout(12e3) });
    if (u.status === 404) return g(t, 200, { verified: false, reason: "not_found" });
    s = await u.text();
  } catch {
    return g(t, 200, { verified: false, reason: "unreachable" });
  }
  let l = Au(s, r.id, i, a);
  return l.ok ? g(t, 200, { verified: true, proof: kn(r.id, i, a) }) : g(t, 200, { verified: false, reason: l.expired ? "expired" : "code_not_found" });
}
async function zc(e, t, r, { query: n = {}, path: i } = {}) {
  let o = new URL(t.url), a = t.cf || {}, s = Object.fromEntries(t.headers), l = s["cf-connecting-ip"] || "127.0.0.1";
  s["x-real-ip"] = l, s["x-forwarded-for"] = l, s["x-forwarded-proto"] = o.protocol.slice(0, -1), s.host = s["x-forwarded-host"] = o.host;
  for (let [f, x] of [["country", a.country], ["country-region", a.regionCode], ["city", a.city && encodeURIComponent(a.city)], ["latitude", a.latitude], ["longitude", a.longitude], ["timezone", a.timezone]]) x != null && (s["x-vercel-ip-" + f] = String(x));
  let u = t.body && !["GET", "HEAD"].includes(t.method) ? pr.Buffer.from(await t.arrayBuffer()) : pr.Buffer.alloc(0), c = new Vc.Readable({ read() {
  } });
  u.length && c.push(u), c.push(null), Object.assign(c, { method: t.method, url: (i || o.pathname) + o.search, headers: s, httpVersion: "1.1", complete: true, socket: { remoteAddress: l, encrypted: o.protocol === "https:" } }), c.connection = c.socket, So(c, "query", () => {
    let f = { ...n };
    for (let x of new Set(o.searchParams.keys())) {
      let S = o.searchParams.getAll(x);
      f[x] = S.length > 1 ? S : S[0];
    }
    return f;
  }), So(c, "cookies", () => Object.fromEntries((s.cookie || "").split(/;\s*/).filter(Boolean).map((f) => {
    let x = f.indexOf("="), S = f.slice(x + 1);
    try {
      S = decodeURIComponent(S);
    } catch {
    }
    return [f.slice(0, x), S];
  }))), So(c, "body", () => {
    if (!u.length) return;
    let f = (s["content-type"] || "").split(";")[0].trim();
    if (f === "application/json" || f.endsWith("+json")) try {
      return JSON.parse(u.toString("utf8"));
    } catch {
      let x = new Error("Invalid JSON");
      throw x.statusCode = 400, x;
    }
    return f === "application/x-www-form-urlencoded" ? Object.fromEntries(new URLSearchParams(u.toString("utf8"))) : f.startsWith("text/") ? u.toString("utf8") : u;
  });
  let d, h = new Promise((f) => {
    d = f;
  }), p = new Ao(d);
  p.req = c, p._head = t.method === "HEAD";
  let w = (async () => {
    try {
      await e(c, p);
    } catch (f) {
      console.error("handler", o.pathname, f?.stack || f), p.headersSent ? p.writableEnded || p.end() : (p.statusCode = f?.statusCode || 500, p.json({ error: p.statusCode === 400 ? "bad_request" : "server_error" }));
    }
  })();
  return r?.waitUntil?.(w), h;
}
async function R1(e, t, r) {
  return zc((await I_[e]()).default, t, r);
}
var of, Kn, af, sf, lf, cf, U, L, Se, uf, Qt, ga, ya, fe, A, _, F, ai, Z, Ct, Lt, ne, Nt, ds, Ve, $e, Be, dt, Vr, tr, el, rr, sl, ul, Pi, or, on, oc, Ce, to, no, cn, go, Lc, wo, bo, Yc, We, Ro, mm, _m, hr, Kc, wm, Jc, Wc, Xc, gr, To, _r, mn, nu, iu, xm, Sm, au, bt, vo, Io, Co, su, _n, Oo, Em, Po, No, lu, wn, bn, Tm, Lo, Do, Mo, pu, hu, gu, wr, b, Bo, yu, mu, xn, Uo, _u, wu, bu, xt, Sn, En, Ze, br, zt, le, je, g, ue, xr, St, Kt, An, xu, Rn, Cm, Om, Su, Eu, Au, Ru, kn, ie, Tn, $n, qo, ee, jo, ku, P, m, vn, In, Qe, Tu, Fo, ge, Lm, Le, Cn, Ho, $u, ce, Iu, Pm, Nm, Dm, Mm, Bm, Um, Fm, et, Cu, Sr, we, Er, Yo, Pu, Go, Nu, Du, Mu, Bu, qm, Ou, Vo, jm, Uu, On, Hm, Ym, Fu, qu, Vm, Ln, Lu, Gm, Ar, zo, Pn, Et, Ko, Wo, ju, Nn, Hu, Yu, Jo, Vu, Gu, Rr, Xo, zu, Ku, Dn, zm, Km, Wu, tt, Wm, Jm, Xm, Ju, Xu, Zu, Qu, ed, td, rd, Zo, oe, M, rt, te, z, j, be, He, Zm, id, Qm, Qo, Pe, ea, e_, t_, r_, nd, Tr, n_, Mn, od, ad, i_, o_, sd, ld, a_, cd, ta, ra, ud, Bn, s_, dd, fd, na, pd, hd, gd, yd, ia, md, _d, Un, Wt, wd, $r, oa, l_, c_, u_, Fn, bd, xd, Sd, aa, Rd, Ed, d_, f_, kd, $d, sa, p_, qn, h_, la, Id, jn, K, nt, g_, y_, m_, __, w_, Cd, Ld, b_, x_, Pd, Dd, Md, jd, it, Hn, Yn, Ir, Bd, Fd, Ud, vr, Hd, Vd, Gd, Kd, ae, B, A_, Gn, R_, At, k_, Vn, ca, T_, Wd, Zd, v_, Jd, Qd, Vc, Gc, pr, So, Eo, Ao, I_;
var init_api = __esm({
  ".wrangler/tmp/pages-YvxxhR/api.js"() {
    init_checked_fetch();
    init_modules_watch_stub();
    of = Object.create;
    Kn = Object.defineProperty;
    af = Object.getOwnPropertyDescriptor;
    sf = Object.getOwnPropertyNames;
    lf = Object.getPrototypeOf;
    cf = Object.prototype.hasOwnProperty;
    U = /* @__PURE__ */ __name((e, t) => () => (e && (t = e(e = 0)), t), "U");
    L = /* @__PURE__ */ __name((e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports), "L");
    Se = /* @__PURE__ */ __name((e, t) => {
      for (var r in t) Kn(e, r, { get: t[r], enumerable: true });
    }, "Se");
    uf = /* @__PURE__ */ __name((e, t, r, n) => {
      if (t && typeof t == "object" || typeof t == "function") for (let i of sf(t)) !cf.call(e, i) && i !== r && Kn(e, i, { get: /* @__PURE__ */ __name(() => t[i], "get"), enumerable: !(n = af(t, i)) || n.enumerable });
      return e;
    }, "uf");
    Qt = /* @__PURE__ */ __name((e, t, r) => (r = e != null ? of(lf(e)) : {}, uf(t || !e || !e.__esModule ? Kn(r, "default", { value: e, enumerable: true }) : r, e)), "Qt");
    ga = L((Cr) => {
      "use strict";
      _();
      Cr.byteLength = ff;
      Cr.toByteArray = hf;
      Cr.fromByteArray = mf;
      var Ee = [], de = [], df = typeof Uint8Array < "u" ? Uint8Array : Array, Wn = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (ot = 0, pa = Wn.length; ot < pa; ++ot) Ee[ot] = Wn[ot], de[Wn.charCodeAt(ot)] = ot;
      var ot, pa;
      de[45] = 62;
      de[95] = 63;
      function ha(e) {
        var t = e.length;
        if (t % 4 > 0) throw new Error("Invalid string. Length must be a multiple of 4");
        var r = e.indexOf("=");
        r === -1 && (r = t);
        var n = r === t ? 0 : 4 - r % 4;
        return [r, n];
      }
      __name(ha, "ha");
      function ff(e) {
        var t = ha(e), r = t[0], n = t[1];
        return (r + n) * 3 / 4 - n;
      }
      __name(ff, "ff");
      function pf(e, t, r) {
        return (t + r) * 3 / 4 - r;
      }
      __name(pf, "pf");
      function hf(e) {
        var t, r = ha(e), n = r[0], i = r[1], o = new df(pf(e, n, i)), a = 0, s = i > 0 ? n - 4 : n, l;
        for (l = 0; l < s; l += 4) t = de[e.charCodeAt(l)] << 18 | de[e.charCodeAt(l + 1)] << 12 | de[e.charCodeAt(l + 2)] << 6 | de[e.charCodeAt(l + 3)], o[a++] = t >> 16 & 255, o[a++] = t >> 8 & 255, o[a++] = t & 255;
        return i === 2 && (t = de[e.charCodeAt(l)] << 2 | de[e.charCodeAt(l + 1)] >> 4, o[a++] = t & 255), i === 1 && (t = de[e.charCodeAt(l)] << 10 | de[e.charCodeAt(l + 1)] << 4 | de[e.charCodeAt(l + 2)] >> 2, o[a++] = t >> 8 & 255, o[a++] = t & 255), o;
      }
      __name(hf, "hf");
      function gf(e) {
        return Ee[e >> 18 & 63] + Ee[e >> 12 & 63] + Ee[e >> 6 & 63] + Ee[e & 63];
      }
      __name(gf, "gf");
      function yf(e, t, r) {
        for (var n, i = [], o = t; o < r; o += 3) n = (e[o] << 16 & 16711680) + (e[o + 1] << 8 & 65280) + (e[o + 2] & 255), i.push(gf(n));
        return i.join("");
      }
      __name(yf, "yf");
      function mf(e) {
        for (var t, r = e.length, n = r % 3, i = [], o = 16383, a = 0, s = r - n; a < s; a += o) i.push(yf(e, a, a + o > s ? s : a + o));
        return n === 1 ? (t = e[r - 1], i.push(Ee[t >> 2] + Ee[t << 4 & 63] + "==")) : n === 2 && (t = (e[r - 2] << 8) + e[r - 1], i.push(Ee[t >> 10] + Ee[t >> 4 & 63] + Ee[t << 2 & 63] + "=")), i.join("");
      }
      __name(mf, "mf");
    });
    ya = L((Jn) => {
      _();
      Jn.read = function(e, t, r, n, i) {
        var o, a, s = i * 8 - n - 1, l = (1 << s) - 1, u = l >> 1, c = -7, d = r ? i - 1 : 0, h = r ? -1 : 1, p = e[t + d];
        for (d += h, o = p & (1 << -c) - 1, p >>= -c, c += s; c > 0; o = o * 256 + e[t + d], d += h, c -= 8) ;
        for (a = o & (1 << -c) - 1, o >>= -c, c += n; c > 0; a = a * 256 + e[t + d], d += h, c -= 8) ;
        if (o === 0) o = 1 - u;
        else {
          if (o === l) return a ? NaN : (p ? -1 : 1) * (1 / 0);
          a = a + Math.pow(2, n), o = o - u;
        }
        return (p ? -1 : 1) * a * Math.pow(2, o - n);
      };
      Jn.write = function(e, t, r, n, i, o) {
        var a, s, l, u = o * 8 - i - 1, c = (1 << u) - 1, d = c >> 1, h = i === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0, p = n ? 0 : o - 1, w = n ? 1 : -1, f = t < 0 || t === 0 && 1 / t < 0 ? 1 : 0;
        for (t = Math.abs(t), isNaN(t) || t === 1 / 0 ? (s = isNaN(t) ? 1 : 0, a = c) : (a = Math.floor(Math.log(t) / Math.LN2), t * (l = Math.pow(2, -a)) < 1 && (a--, l *= 2), a + d >= 1 ? t += h / l : t += h * Math.pow(2, 1 - d), t * l >= 2 && (a++, l /= 2), a + d >= c ? (s = 0, a = c) : a + d >= 1 ? (s = (t * l - 1) * Math.pow(2, i), a = a + d) : (s = t * Math.pow(2, d - 1) * Math.pow(2, i), a = 0)); i >= 8; e[r + p] = s & 255, p += w, s /= 256, i -= 8) ;
        for (a = a << i | s, u += i; u > 0; e[r + p] = a & 255, p += w, a /= 256, u -= 8) ;
        e[r + p - w] |= f * 128;
      };
    });
    fe = L((It) => {
      "use strict";
      _();
      var Xn = ga(), $t = ya(), ma = typeof Symbol == "function" && typeof Symbol.for == "function" ? /* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom") : null;
      It.Buffer = y;
      It.SlowBuffer = Ef;
      It.INSPECT_MAX_BYTES = 50;
      var Or = 2147483647;
      It.kMaxLength = Or;
      y.TYPED_ARRAY_SUPPORT = _f();
      !y.TYPED_ARRAY_SUPPORT && typeof console < "u" && typeof console.error == "function" && console.error("This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support.");
      function _f() {
        try {
          let e = new Uint8Array(1), t = { foo: /* @__PURE__ */ __name(function() {
            return 42;
          }, "foo") };
          return Object.setPrototypeOf(t, Uint8Array.prototype), Object.setPrototypeOf(e, t), e.foo() === 42;
        } catch {
          return false;
        }
      }
      __name(_f, "_f");
      Object.defineProperty(y.prototype, "parent", { enumerable: true, get: /* @__PURE__ */ __name(function() {
        if (y.isBuffer(this)) return this.buffer;
      }, "get") });
      Object.defineProperty(y.prototype, "offset", { enumerable: true, get: /* @__PURE__ */ __name(function() {
        if (y.isBuffer(this)) return this.byteOffset;
      }, "get") });
      function Ne(e) {
        if (e > Or) throw new RangeError('The value "' + e + '" is invalid for option "size"');
        let t = new Uint8Array(e);
        return Object.setPrototypeOf(t, y.prototype), t;
      }
      __name(Ne, "Ne");
      function y(e, t, r) {
        if (typeof e == "number") {
          if (typeof t == "string") throw new TypeError('The "string" argument must be of type string. Received type number');
          return ti(e);
        }
        return xa(e, t, r);
      }
      __name(y, "y");
      y.poolSize = 8192;
      function xa(e, t, r) {
        if (typeof e == "string") return bf(e, t);
        if (ArrayBuffer.isView(e)) return xf(e);
        if (e == null) throw new TypeError("The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof e);
        if (Ae(e, ArrayBuffer) || e && Ae(e.buffer, ArrayBuffer) || typeof SharedArrayBuffer < "u" && (Ae(e, SharedArrayBuffer) || e && Ae(e.buffer, SharedArrayBuffer))) return Qn(e, t, r);
        if (typeof e == "number") throw new TypeError('The "value" argument must not be of type number. Received type number');
        let n = e.valueOf && e.valueOf();
        if (n != null && n !== e) return y.from(n, t, r);
        let i = Sf(e);
        if (i) return i;
        if (typeof Symbol < "u" && Symbol.toPrimitive != null && typeof e[Symbol.toPrimitive] == "function") return y.from(e[Symbol.toPrimitive]("string"), t, r);
        throw new TypeError("The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof e);
      }
      __name(xa, "xa");
      y.from = function(e, t, r) {
        return xa(e, t, r);
      };
      Object.setPrototypeOf(y.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(y, Uint8Array);
      function Sa(e) {
        if (typeof e != "number") throw new TypeError('"size" argument must be of type number');
        if (e < 0) throw new RangeError('The value "' + e + '" is invalid for option "size"');
      }
      __name(Sa, "Sa");
      function wf(e, t, r) {
        return Sa(e), e <= 0 ? Ne(e) : t !== void 0 ? typeof r == "string" ? Ne(e).fill(t, r) : Ne(e).fill(t) : Ne(e);
      }
      __name(wf, "wf");
      y.alloc = function(e, t, r) {
        return wf(e, t, r);
      };
      function ti(e) {
        return Sa(e), Ne(e < 0 ? 0 : ri(e) | 0);
      }
      __name(ti, "ti");
      y.allocUnsafe = function(e) {
        return ti(e);
      };
      y.allocUnsafeSlow = function(e) {
        return ti(e);
      };
      function bf(e, t) {
        if ((typeof t != "string" || t === "") && (t = "utf8"), !y.isEncoding(t)) throw new TypeError("Unknown encoding: " + t);
        let r = Ea(e, t) | 0, n = Ne(r), i = n.write(e, t);
        return i !== r && (n = n.slice(0, i)), n;
      }
      __name(bf, "bf");
      function Zn(e) {
        let t = e.length < 0 ? 0 : ri(e.length) | 0, r = Ne(t);
        for (let n = 0; n < t; n += 1) r[n] = e[n] & 255;
        return r;
      }
      __name(Zn, "Zn");
      function xf(e) {
        if (Ae(e, Uint8Array)) {
          let t = new Uint8Array(e);
          return Qn(t.buffer, t.byteOffset, t.byteLength);
        }
        return Zn(e);
      }
      __name(xf, "xf");
      function Qn(e, t, r) {
        if (t < 0 || e.byteLength < t) throw new RangeError('"offset" is outside of buffer bounds');
        if (e.byteLength < t + (r || 0)) throw new RangeError('"length" is outside of buffer bounds');
        let n;
        return t === void 0 && r === void 0 ? n = new Uint8Array(e) : r === void 0 ? n = new Uint8Array(e, t) : n = new Uint8Array(e, t, r), Object.setPrototypeOf(n, y.prototype), n;
      }
      __name(Qn, "Qn");
      function Sf(e) {
        if (y.isBuffer(e)) {
          let t = ri(e.length) | 0, r = Ne(t);
          return r.length === 0 || e.copy(r, 0, 0, t), r;
        }
        if (e.length !== void 0) return typeof e.length != "number" || ii(e.length) ? Ne(0) : Zn(e);
        if (e.type === "Buffer" && Array.isArray(e.data)) return Zn(e.data);
      }
      __name(Sf, "Sf");
      function ri(e) {
        if (e >= Or) throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + Or.toString(16) + " bytes");
        return e | 0;
      }
      __name(ri, "ri");
      function Ef(e) {
        return +e != e && (e = 0), y.alloc(+e);
      }
      __name(Ef, "Ef");
      y.isBuffer = function(t) {
        return t != null && t._isBuffer === true && t !== y.prototype;
      };
      y.compare = function(t, r) {
        if (Ae(t, Uint8Array) && (t = y.from(t, t.offset, t.byteLength)), Ae(r, Uint8Array) && (r = y.from(r, r.offset, r.byteLength)), !y.isBuffer(t) || !y.isBuffer(r)) throw new TypeError('The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array');
        if (t === r) return 0;
        let n = t.length, i = r.length;
        for (let o = 0, a = Math.min(n, i); o < a; ++o) if (t[o] !== r[o]) {
          n = t[o], i = r[o];
          break;
        }
        return n < i ? -1 : i < n ? 1 : 0;
      };
      y.isEncoding = function(t) {
        switch (String(t).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      y.concat = function(t, r) {
        if (!Array.isArray(t)) throw new TypeError('"list" argument must be an Array of Buffers');
        if (t.length === 0) return y.alloc(0);
        let n;
        if (r === void 0) for (r = 0, n = 0; n < t.length; ++n) r += t[n].length;
        let i = y.allocUnsafe(r), o = 0;
        for (n = 0; n < t.length; ++n) {
          let a = t[n];
          if (Ae(a, Uint8Array)) o + a.length > i.length ? (y.isBuffer(a) || (a = y.from(a)), a.copy(i, o)) : Uint8Array.prototype.set.call(i, a, o);
          else if (y.isBuffer(a)) a.copy(i, o);
          else throw new TypeError('"list" argument must be an Array of Buffers');
          o += a.length;
        }
        return i;
      };
      function Ea(e, t) {
        if (y.isBuffer(e)) return e.length;
        if (ArrayBuffer.isView(e) || Ae(e, ArrayBuffer)) return e.byteLength;
        if (typeof e != "string") throw new TypeError('The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof e);
        let r = e.length, n = arguments.length > 2 && arguments[2] === true;
        if (!n && r === 0) return 0;
        let i = false;
        for (; ; ) switch (t) {
          case "ascii":
          case "latin1":
          case "binary":
            return r;
          case "utf8":
          case "utf-8":
            return ei(e).length;
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return r * 2;
          case "hex":
            return r >>> 1;
          case "base64":
            return Oa(e).length;
          default:
            if (i) return n ? -1 : ei(e).length;
            t = ("" + t).toLowerCase(), i = true;
        }
      }
      __name(Ea, "Ea");
      y.byteLength = Ea;
      function Af(e, t, r) {
        let n = false;
        if ((t === void 0 || t < 0) && (t = 0), t > this.length || ((r === void 0 || r > this.length) && (r = this.length), r <= 0) || (r >>>= 0, t >>>= 0, r <= t)) return "";
        for (e || (e = "utf8"); ; ) switch (e) {
          case "hex":
            return Pf(this, t, r);
          case "utf8":
          case "utf-8":
            return Ra(this, t, r);
          case "ascii":
            return Of(this, t, r);
          case "latin1":
          case "binary":
            return Lf(this, t, r);
          case "base64":
            return If(this, t, r);
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return Nf(this, t, r);
          default:
            if (n) throw new TypeError("Unknown encoding: " + e);
            e = (e + "").toLowerCase(), n = true;
        }
      }
      __name(Af, "Af");
      y.prototype._isBuffer = true;
      function at(e, t, r) {
        let n = e[t];
        e[t] = e[r], e[r] = n;
      }
      __name(at, "at");
      y.prototype.swap16 = function() {
        let t = this.length;
        if (t % 2 !== 0) throw new RangeError("Buffer size must be a multiple of 16-bits");
        for (let r = 0; r < t; r += 2) at(this, r, r + 1);
        return this;
      };
      y.prototype.swap32 = function() {
        let t = this.length;
        if (t % 4 !== 0) throw new RangeError("Buffer size must be a multiple of 32-bits");
        for (let r = 0; r < t; r += 4) at(this, r, r + 3), at(this, r + 1, r + 2);
        return this;
      };
      y.prototype.swap64 = function() {
        let t = this.length;
        if (t % 8 !== 0) throw new RangeError("Buffer size must be a multiple of 64-bits");
        for (let r = 0; r < t; r += 8) at(this, r, r + 7), at(this, r + 1, r + 6), at(this, r + 2, r + 5), at(this, r + 3, r + 4);
        return this;
      };
      y.prototype.toString = function() {
        let t = this.length;
        return t === 0 ? "" : arguments.length === 0 ? Ra(this, 0, t) : Af.apply(this, arguments);
      };
      y.prototype.toLocaleString = y.prototype.toString;
      y.prototype.equals = function(t) {
        if (!y.isBuffer(t)) throw new TypeError("Argument must be a Buffer");
        return this === t ? true : y.compare(this, t) === 0;
      };
      y.prototype.inspect = function() {
        let t = "", r = It.INSPECT_MAX_BYTES;
        return t = this.toString("hex", 0, r).replace(/(.{2})/g, "$1 ").trim(), this.length > r && (t += " ... "), "<Buffer " + t + ">";
      };
      ma && (y.prototype[ma] = y.prototype.inspect);
      y.prototype.compare = function(t, r, n, i, o) {
        if (Ae(t, Uint8Array) && (t = y.from(t, t.offset, t.byteLength)), !y.isBuffer(t)) throw new TypeError('The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof t);
        if (r === void 0 && (r = 0), n === void 0 && (n = t ? t.length : 0), i === void 0 && (i = 0), o === void 0 && (o = this.length), r < 0 || n > t.length || i < 0 || o > this.length) throw new RangeError("out of range index");
        if (i >= o && r >= n) return 0;
        if (i >= o) return -1;
        if (r >= n) return 1;
        if (r >>>= 0, n >>>= 0, i >>>= 0, o >>>= 0, this === t) return 0;
        let a = o - i, s = n - r, l = Math.min(a, s), u = this.slice(i, o), c = t.slice(r, n);
        for (let d = 0; d < l; ++d) if (u[d] !== c[d]) {
          a = u[d], s = c[d];
          break;
        }
        return a < s ? -1 : s < a ? 1 : 0;
      };
      function Aa(e, t, r, n, i) {
        if (e.length === 0) return -1;
        if (typeof r == "string" ? (n = r, r = 0) : r > 2147483647 ? r = 2147483647 : r < -2147483648 && (r = -2147483648), r = +r, ii(r) && (r = i ? 0 : e.length - 1), r < 0 && (r = e.length + r), r >= e.length) {
          if (i) return -1;
          r = e.length - 1;
        } else if (r < 0) if (i) r = 0;
        else return -1;
        if (typeof t == "string" && (t = y.from(t, n)), y.isBuffer(t)) return t.length === 0 ? -1 : _a(e, t, r, n, i);
        if (typeof t == "number") return t = t & 255, typeof Uint8Array.prototype.indexOf == "function" ? i ? Uint8Array.prototype.indexOf.call(e, t, r) : Uint8Array.prototype.lastIndexOf.call(e, t, r) : _a(e, [t], r, n, i);
        throw new TypeError("val must be string, number or Buffer");
      }
      __name(Aa, "Aa");
      function _a(e, t, r, n, i) {
        let o = 1, a = e.length, s = t.length;
        if (n !== void 0 && (n = String(n).toLowerCase(), n === "ucs2" || n === "ucs-2" || n === "utf16le" || n === "utf-16le")) {
          if (e.length < 2 || t.length < 2) return -1;
          o = 2, a /= 2, s /= 2, r /= 2;
        }
        function l(c, d) {
          return o === 1 ? c[d] : c.readUInt16BE(d * o);
        }
        __name(l, "l");
        let u;
        if (i) {
          let c = -1;
          for (u = r; u < a; u++) if (l(e, u) === l(t, c === -1 ? 0 : u - c)) {
            if (c === -1 && (c = u), u - c + 1 === s) return c * o;
          } else c !== -1 && (u -= u - c), c = -1;
        } else for (r + s > a && (r = a - s), u = r; u >= 0; u--) {
          let c = true;
          for (let d = 0; d < s; d++) if (l(e, u + d) !== l(t, d)) {
            c = false;
            break;
          }
          if (c) return u;
        }
        return -1;
      }
      __name(_a, "_a");
      y.prototype.includes = function(t, r, n) {
        return this.indexOf(t, r, n) !== -1;
      };
      y.prototype.indexOf = function(t, r, n) {
        return Aa(this, t, r, n, true);
      };
      y.prototype.lastIndexOf = function(t, r, n) {
        return Aa(this, t, r, n, false);
      };
      function Rf(e, t, r, n) {
        r = Number(r) || 0;
        let i = e.length - r;
        n ? (n = Number(n), n > i && (n = i)) : n = i;
        let o = t.length;
        n > o / 2 && (n = o / 2);
        let a;
        for (a = 0; a < n; ++a) {
          let s = parseInt(t.substr(a * 2, 2), 16);
          if (ii(s)) return a;
          e[r + a] = s;
        }
        return a;
      }
      __name(Rf, "Rf");
      function kf(e, t, r, n) {
        return Lr(ei(t, e.length - r), e, r, n);
      }
      __name(kf, "kf");
      function Tf(e, t, r, n) {
        return Lr(Uf(t), e, r, n);
      }
      __name(Tf, "Tf");
      function $f(e, t, r, n) {
        return Lr(Oa(t), e, r, n);
      }
      __name($f, "$f");
      function vf(e, t, r, n) {
        return Lr(Ff(t, e.length - r), e, r, n);
      }
      __name(vf, "vf");
      y.prototype.write = function(t, r, n, i) {
        if (r === void 0) i = "utf8", n = this.length, r = 0;
        else if (n === void 0 && typeof r == "string") i = r, n = this.length, r = 0;
        else if (isFinite(r)) r = r >>> 0, isFinite(n) ? (n = n >>> 0, i === void 0 && (i = "utf8")) : (i = n, n = void 0);
        else throw new Error("Buffer.write(string, encoding, offset[, length]) is no longer supported");
        let o = this.length - r;
        if ((n === void 0 || n > o) && (n = o), t.length > 0 && (n < 0 || r < 0) || r > this.length) throw new RangeError("Attempt to write outside buffer bounds");
        i || (i = "utf8");
        let a = false;
        for (; ; ) switch (i) {
          case "hex":
            return Rf(this, t, r, n);
          case "utf8":
          case "utf-8":
            return kf(this, t, r, n);
          case "ascii":
          case "latin1":
          case "binary":
            return Tf(this, t, r, n);
          case "base64":
            return $f(this, t, r, n);
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return vf(this, t, r, n);
          default:
            if (a) throw new TypeError("Unknown encoding: " + i);
            i = ("" + i).toLowerCase(), a = true;
        }
      };
      y.prototype.toJSON = function() {
        return { type: "Buffer", data: Array.prototype.slice.call(this._arr || this, 0) };
      };
      function If(e, t, r) {
        return t === 0 && r === e.length ? Xn.fromByteArray(e) : Xn.fromByteArray(e.slice(t, r));
      }
      __name(If, "If");
      function Ra(e, t, r) {
        r = Math.min(e.length, r);
        let n = [], i = t;
        for (; i < r; ) {
          let o = e[i], a = null, s = o > 239 ? 4 : o > 223 ? 3 : o > 191 ? 2 : 1;
          if (i + s <= r) {
            let l, u, c, d;
            switch (s) {
              case 1:
                o < 128 && (a = o);
                break;
              case 2:
                l = e[i + 1], (l & 192) === 128 && (d = (o & 31) << 6 | l & 63, d > 127 && (a = d));
                break;
              case 3:
                l = e[i + 1], u = e[i + 2], (l & 192) === 128 && (u & 192) === 128 && (d = (o & 15) << 12 | (l & 63) << 6 | u & 63, d > 2047 && (d < 55296 || d > 57343) && (a = d));
                break;
              case 4:
                l = e[i + 1], u = e[i + 2], c = e[i + 3], (l & 192) === 128 && (u & 192) === 128 && (c & 192) === 128 && (d = (o & 15) << 18 | (l & 63) << 12 | (u & 63) << 6 | c & 63, d > 65535 && d < 1114112 && (a = d));
            }
          }
          a === null ? (a = 65533, s = 1) : a > 65535 && (a -= 65536, n.push(a >>> 10 & 1023 | 55296), a = 56320 | a & 1023), n.push(a), i += s;
        }
        return Cf(n);
      }
      __name(Ra, "Ra");
      var wa = 4096;
      function Cf(e) {
        let t = e.length;
        if (t <= wa) return String.fromCharCode.apply(String, e);
        let r = "", n = 0;
        for (; n < t; ) r += String.fromCharCode.apply(String, e.slice(n, n += wa));
        return r;
      }
      __name(Cf, "Cf");
      function Of(e, t, r) {
        let n = "";
        r = Math.min(e.length, r);
        for (let i = t; i < r; ++i) n += String.fromCharCode(e[i] & 127);
        return n;
      }
      __name(Of, "Of");
      function Lf(e, t, r) {
        let n = "";
        r = Math.min(e.length, r);
        for (let i = t; i < r; ++i) n += String.fromCharCode(e[i]);
        return n;
      }
      __name(Lf, "Lf");
      function Pf(e, t, r) {
        let n = e.length;
        (!t || t < 0) && (t = 0), (!r || r < 0 || r > n) && (r = n);
        let i = "";
        for (let o = t; o < r; ++o) i += qf[e[o]];
        return i;
      }
      __name(Pf, "Pf");
      function Nf(e, t, r) {
        let n = e.slice(t, r), i = "";
        for (let o = 0; o < n.length - 1; o += 2) i += String.fromCharCode(n[o] + n[o + 1] * 256);
        return i;
      }
      __name(Nf, "Nf");
      y.prototype.slice = function(t, r) {
        let n = this.length;
        t = ~~t, r = r === void 0 ? n : ~~r, t < 0 ? (t += n, t < 0 && (t = 0)) : t > n && (t = n), r < 0 ? (r += n, r < 0 && (r = 0)) : r > n && (r = n), r < t && (r = t);
        let i = this.subarray(t, r);
        return Object.setPrototypeOf(i, y.prototype), i;
      };
      function W(e, t, r) {
        if (e % 1 !== 0 || e < 0) throw new RangeError("offset is not uint");
        if (e + t > r) throw new RangeError("Trying to access beyond buffer length");
      }
      __name(W, "W");
      y.prototype.readUintLE = y.prototype.readUIntLE = function(t, r, n) {
        t = t >>> 0, r = r >>> 0, n || W(t, r, this.length);
        let i = this[t], o = 1, a = 0;
        for (; ++a < r && (o *= 256); ) i += this[t + a] * o;
        return i;
      };
      y.prototype.readUintBE = y.prototype.readUIntBE = function(t, r, n) {
        t = t >>> 0, r = r >>> 0, n || W(t, r, this.length);
        let i = this[t + --r], o = 1;
        for (; r > 0 && (o *= 256); ) i += this[t + --r] * o;
        return i;
      };
      y.prototype.readUint8 = y.prototype.readUInt8 = function(t, r) {
        return t = t >>> 0, r || W(t, 1, this.length), this[t];
      };
      y.prototype.readUint16LE = y.prototype.readUInt16LE = function(t, r) {
        return t = t >>> 0, r || W(t, 2, this.length), this[t] | this[t + 1] << 8;
      };
      y.prototype.readUint16BE = y.prototype.readUInt16BE = function(t, r) {
        return t = t >>> 0, r || W(t, 2, this.length), this[t] << 8 | this[t + 1];
      };
      y.prototype.readUint32LE = y.prototype.readUInt32LE = function(t, r) {
        return t = t >>> 0, r || W(t, 4, this.length), (this[t] | this[t + 1] << 8 | this[t + 2] << 16) + this[t + 3] * 16777216;
      };
      y.prototype.readUint32BE = y.prototype.readUInt32BE = function(t, r) {
        return t = t >>> 0, r || W(t, 4, this.length), this[t] * 16777216 + (this[t + 1] << 16 | this[t + 2] << 8 | this[t + 3]);
      };
      y.prototype.readBigUInt64LE = Ye(function(t) {
        t = t >>> 0, vt(t, "offset");
        let r = this[t], n = this[t + 7];
        (r === void 0 || n === void 0) && er(t, this.length - 8);
        let i = r + this[++t] * 2 ** 8 + this[++t] * 2 ** 16 + this[++t] * 2 ** 24, o = this[++t] + this[++t] * 2 ** 8 + this[++t] * 2 ** 16 + n * 2 ** 24;
        return BigInt(i) + (BigInt(o) << BigInt(32));
      });
      y.prototype.readBigUInt64BE = Ye(function(t) {
        t = t >>> 0, vt(t, "offset");
        let r = this[t], n = this[t + 7];
        (r === void 0 || n === void 0) && er(t, this.length - 8);
        let i = r * 2 ** 24 + this[++t] * 2 ** 16 + this[++t] * 2 ** 8 + this[++t], o = this[++t] * 2 ** 24 + this[++t] * 2 ** 16 + this[++t] * 2 ** 8 + n;
        return (BigInt(i) << BigInt(32)) + BigInt(o);
      });
      y.prototype.readIntLE = function(t, r, n) {
        t = t >>> 0, r = r >>> 0, n || W(t, r, this.length);
        let i = this[t], o = 1, a = 0;
        for (; ++a < r && (o *= 256); ) i += this[t + a] * o;
        return o *= 128, i >= o && (i -= Math.pow(2, 8 * r)), i;
      };
      y.prototype.readIntBE = function(t, r, n) {
        t = t >>> 0, r = r >>> 0, n || W(t, r, this.length);
        let i = r, o = 1, a = this[t + --i];
        for (; i > 0 && (o *= 256); ) a += this[t + --i] * o;
        return o *= 128, a >= o && (a -= Math.pow(2, 8 * r)), a;
      };
      y.prototype.readInt8 = function(t, r) {
        return t = t >>> 0, r || W(t, 1, this.length), this[t] & 128 ? (255 - this[t] + 1) * -1 : this[t];
      };
      y.prototype.readInt16LE = function(t, r) {
        t = t >>> 0, r || W(t, 2, this.length);
        let n = this[t] | this[t + 1] << 8;
        return n & 32768 ? n | 4294901760 : n;
      };
      y.prototype.readInt16BE = function(t, r) {
        t = t >>> 0, r || W(t, 2, this.length);
        let n = this[t + 1] | this[t] << 8;
        return n & 32768 ? n | 4294901760 : n;
      };
      y.prototype.readInt32LE = function(t, r) {
        return t = t >>> 0, r || W(t, 4, this.length), this[t] | this[t + 1] << 8 | this[t + 2] << 16 | this[t + 3] << 24;
      };
      y.prototype.readInt32BE = function(t, r) {
        return t = t >>> 0, r || W(t, 4, this.length), this[t] << 24 | this[t + 1] << 16 | this[t + 2] << 8 | this[t + 3];
      };
      y.prototype.readBigInt64LE = Ye(function(t) {
        t = t >>> 0, vt(t, "offset");
        let r = this[t], n = this[t + 7];
        (r === void 0 || n === void 0) && er(t, this.length - 8);
        let i = this[t + 4] + this[t + 5] * 2 ** 8 + this[t + 6] * 2 ** 16 + (n << 24);
        return (BigInt(i) << BigInt(32)) + BigInt(r + this[++t] * 2 ** 8 + this[++t] * 2 ** 16 + this[++t] * 2 ** 24);
      });
      y.prototype.readBigInt64BE = Ye(function(t) {
        t = t >>> 0, vt(t, "offset");
        let r = this[t], n = this[t + 7];
        (r === void 0 || n === void 0) && er(t, this.length - 8);
        let i = (r << 24) + this[++t] * 2 ** 16 + this[++t] * 2 ** 8 + this[++t];
        return (BigInt(i) << BigInt(32)) + BigInt(this[++t] * 2 ** 24 + this[++t] * 2 ** 16 + this[++t] * 2 ** 8 + n);
      });
      y.prototype.readFloatLE = function(t, r) {
        return t = t >>> 0, r || W(t, 4, this.length), $t.read(this, t, true, 23, 4);
      };
      y.prototype.readFloatBE = function(t, r) {
        return t = t >>> 0, r || W(t, 4, this.length), $t.read(this, t, false, 23, 4);
      };
      y.prototype.readDoubleLE = function(t, r) {
        return t = t >>> 0, r || W(t, 8, this.length), $t.read(this, t, true, 52, 8);
      };
      y.prototype.readDoubleBE = function(t, r) {
        return t = t >>> 0, r || W(t, 8, this.length), $t.read(this, t, false, 52, 8);
      };
      function se(e, t, r, n, i, o) {
        if (!y.isBuffer(e)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (t > i || t < o) throw new RangeError('"value" argument is out of bounds');
        if (r + n > e.length) throw new RangeError("Index out of range");
      }
      __name(se, "se");
      y.prototype.writeUintLE = y.prototype.writeUIntLE = function(t, r, n, i) {
        if (t = +t, r = r >>> 0, n = n >>> 0, !i) {
          let s = Math.pow(2, 8 * n) - 1;
          se(this, t, r, n, s, 0);
        }
        let o = 1, a = 0;
        for (this[r] = t & 255; ++a < n && (o *= 256); ) this[r + a] = t / o & 255;
        return r + n;
      };
      y.prototype.writeUintBE = y.prototype.writeUIntBE = function(t, r, n, i) {
        if (t = +t, r = r >>> 0, n = n >>> 0, !i) {
          let s = Math.pow(2, 8 * n) - 1;
          se(this, t, r, n, s, 0);
        }
        let o = n - 1, a = 1;
        for (this[r + o] = t & 255; --o >= 0 && (a *= 256); ) this[r + o] = t / a & 255;
        return r + n;
      };
      y.prototype.writeUint8 = y.prototype.writeUInt8 = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 1, 255, 0), this[r] = t & 255, r + 1;
      };
      y.prototype.writeUint16LE = y.prototype.writeUInt16LE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 2, 65535, 0), this[r] = t & 255, this[r + 1] = t >>> 8, r + 2;
      };
      y.prototype.writeUint16BE = y.prototype.writeUInt16BE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 2, 65535, 0), this[r] = t >>> 8, this[r + 1] = t & 255, r + 2;
      };
      y.prototype.writeUint32LE = y.prototype.writeUInt32LE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 4, 4294967295, 0), this[r + 3] = t >>> 24, this[r + 2] = t >>> 16, this[r + 1] = t >>> 8, this[r] = t & 255, r + 4;
      };
      y.prototype.writeUint32BE = y.prototype.writeUInt32BE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 4, 4294967295, 0), this[r] = t >>> 24, this[r + 1] = t >>> 16, this[r + 2] = t >>> 8, this[r + 3] = t & 255, r + 4;
      };
      function ka(e, t, r, n, i) {
        Ca(t, n, i, e, r, 7);
        let o = Number(t & BigInt(4294967295));
        e[r++] = o, o = o >> 8, e[r++] = o, o = o >> 8, e[r++] = o, o = o >> 8, e[r++] = o;
        let a = Number(t >> BigInt(32) & BigInt(4294967295));
        return e[r++] = a, a = a >> 8, e[r++] = a, a = a >> 8, e[r++] = a, a = a >> 8, e[r++] = a, r;
      }
      __name(ka, "ka");
      function Ta(e, t, r, n, i) {
        Ca(t, n, i, e, r, 7);
        let o = Number(t & BigInt(4294967295));
        e[r + 7] = o, o = o >> 8, e[r + 6] = o, o = o >> 8, e[r + 5] = o, o = o >> 8, e[r + 4] = o;
        let a = Number(t >> BigInt(32) & BigInt(4294967295));
        return e[r + 3] = a, a = a >> 8, e[r + 2] = a, a = a >> 8, e[r + 1] = a, a = a >> 8, e[r] = a, r + 8;
      }
      __name(Ta, "Ta");
      y.prototype.writeBigUInt64LE = Ye(function(t, r = 0) {
        return ka(this, t, r, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      y.prototype.writeBigUInt64BE = Ye(function(t, r = 0) {
        return Ta(this, t, r, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      y.prototype.writeIntLE = function(t, r, n, i) {
        if (t = +t, r = r >>> 0, !i) {
          let l = Math.pow(2, 8 * n - 1);
          se(this, t, r, n, l - 1, -l);
        }
        let o = 0, a = 1, s = 0;
        for (this[r] = t & 255; ++o < n && (a *= 256); ) t < 0 && s === 0 && this[r + o - 1] !== 0 && (s = 1), this[r + o] = (t / a >> 0) - s & 255;
        return r + n;
      };
      y.prototype.writeIntBE = function(t, r, n, i) {
        if (t = +t, r = r >>> 0, !i) {
          let l = Math.pow(2, 8 * n - 1);
          se(this, t, r, n, l - 1, -l);
        }
        let o = n - 1, a = 1, s = 0;
        for (this[r + o] = t & 255; --o >= 0 && (a *= 256); ) t < 0 && s === 0 && this[r + o + 1] !== 0 && (s = 1), this[r + o] = (t / a >> 0) - s & 255;
        return r + n;
      };
      y.prototype.writeInt8 = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 1, 127, -128), t < 0 && (t = 255 + t + 1), this[r] = t & 255, r + 1;
      };
      y.prototype.writeInt16LE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 2, 32767, -32768), this[r] = t & 255, this[r + 1] = t >>> 8, r + 2;
      };
      y.prototype.writeInt16BE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 2, 32767, -32768), this[r] = t >>> 8, this[r + 1] = t & 255, r + 2;
      };
      y.prototype.writeInt32LE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 4, 2147483647, -2147483648), this[r] = t & 255, this[r + 1] = t >>> 8, this[r + 2] = t >>> 16, this[r + 3] = t >>> 24, r + 4;
      };
      y.prototype.writeInt32BE = function(t, r, n) {
        return t = +t, r = r >>> 0, n || se(this, t, r, 4, 2147483647, -2147483648), t < 0 && (t = 4294967295 + t + 1), this[r] = t >>> 24, this[r + 1] = t >>> 16, this[r + 2] = t >>> 8, this[r + 3] = t & 255, r + 4;
      };
      y.prototype.writeBigInt64LE = Ye(function(t, r = 0) {
        return ka(this, t, r, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      y.prototype.writeBigInt64BE = Ye(function(t, r = 0) {
        return Ta(this, t, r, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function $a(e, t, r, n, i, o) {
        if (r + n > e.length) throw new RangeError("Index out of range");
        if (r < 0) throw new RangeError("Index out of range");
      }
      __name($a, "$a");
      function va(e, t, r, n, i) {
        return t = +t, r = r >>> 0, i || $a(e, t, r, 4, 34028234663852886e22, -34028234663852886e22), $t.write(e, t, r, n, 23, 4), r + 4;
      }
      __name(va, "va");
      y.prototype.writeFloatLE = function(t, r, n) {
        return va(this, t, r, true, n);
      };
      y.prototype.writeFloatBE = function(t, r, n) {
        return va(this, t, r, false, n);
      };
      function Ia(e, t, r, n, i) {
        return t = +t, r = r >>> 0, i || $a(e, t, r, 8, 17976931348623157e292, -17976931348623157e292), $t.write(e, t, r, n, 52, 8), r + 8;
      }
      __name(Ia, "Ia");
      y.prototype.writeDoubleLE = function(t, r, n) {
        return Ia(this, t, r, true, n);
      };
      y.prototype.writeDoubleBE = function(t, r, n) {
        return Ia(this, t, r, false, n);
      };
      y.prototype.copy = function(t, r, n, i) {
        if (!y.isBuffer(t)) throw new TypeError("argument should be a Buffer");
        if (n || (n = 0), !i && i !== 0 && (i = this.length), r >= t.length && (r = t.length), r || (r = 0), i > 0 && i < n && (i = n), i === n || t.length === 0 || this.length === 0) return 0;
        if (r < 0) throw new RangeError("targetStart out of bounds");
        if (n < 0 || n >= this.length) throw new RangeError("Index out of range");
        if (i < 0) throw new RangeError("sourceEnd out of bounds");
        i > this.length && (i = this.length), t.length - r < i - n && (i = t.length - r + n);
        let o = i - n;
        return this === t && typeof Uint8Array.prototype.copyWithin == "function" ? this.copyWithin(r, n, i) : Uint8Array.prototype.set.call(t, this.subarray(n, i), r), o;
      };
      y.prototype.fill = function(t, r, n, i) {
        if (typeof t == "string") {
          if (typeof r == "string" ? (i = r, r = 0, n = this.length) : typeof n == "string" && (i = n, n = this.length), i !== void 0 && typeof i != "string") throw new TypeError("encoding must be a string");
          if (typeof i == "string" && !y.isEncoding(i)) throw new TypeError("Unknown encoding: " + i);
          if (t.length === 1) {
            let a = t.charCodeAt(0);
            (i === "utf8" && a < 128 || i === "latin1") && (t = a);
          }
        } else typeof t == "number" ? t = t & 255 : typeof t == "boolean" && (t = Number(t));
        if (r < 0 || this.length < r || this.length < n) throw new RangeError("Out of range index");
        if (n <= r) return this;
        r = r >>> 0, n = n === void 0 ? this.length : n >>> 0, t || (t = 0);
        let o;
        if (typeof t == "number") for (o = r; o < n; ++o) this[o] = t;
        else {
          let a = y.isBuffer(t) ? t : y.from(t, i), s = a.length;
          if (s === 0) throw new TypeError('The value "' + t + '" is invalid for argument "value"');
          for (o = 0; o < n - r; ++o) this[o + r] = a[o % s];
        }
        return this;
      };
      var Tt = {};
      function ni(e, t, r) {
        Tt[e] = class extends r {
          constructor() {
            super(), Object.defineProperty(this, "message", { value: t.apply(this, arguments), writable: true, configurable: true }), this.name = `${this.name} [${e}]`, this.stack, delete this.name;
          }
          get code() {
            return e;
          }
          set code(i) {
            Object.defineProperty(this, "code", { configurable: true, enumerable: true, value: i, writable: true });
          }
          toString() {
            return `${this.name} [${e}]: ${this.message}`;
          }
        };
      }
      __name(ni, "ni");
      ni("ERR_BUFFER_OUT_OF_BOUNDS", function(e) {
        return e ? `${e} is outside of buffer bounds` : "Attempt to access memory outside buffer bounds";
      }, RangeError);
      ni("ERR_INVALID_ARG_TYPE", function(e, t) {
        return `The "${e}" argument must be of type number. Received type ${typeof t}`;
      }, TypeError);
      ni("ERR_OUT_OF_RANGE", function(e, t, r) {
        let n = `The value of "${e}" is out of range.`, i = r;
        return Number.isInteger(r) && Math.abs(r) > 2 ** 32 ? i = ba(String(r)) : typeof r == "bigint" && (i = String(r), (r > BigInt(2) ** BigInt(32) || r < -(BigInt(2) ** BigInt(32))) && (i = ba(i)), i += "n"), n += ` It must be ${t}. Received ${i}`, n;
      }, RangeError);
      function ba(e) {
        let t = "", r = e.length, n = e[0] === "-" ? 1 : 0;
        for (; r >= n + 4; r -= 3) t = `_${e.slice(r - 3, r)}${t}`;
        return `${e.slice(0, r)}${t}`;
      }
      __name(ba, "ba");
      function Df(e, t, r) {
        vt(t, "offset"), (e[t] === void 0 || e[t + r] === void 0) && er(t, e.length - (r + 1));
      }
      __name(Df, "Df");
      function Ca(e, t, r, n, i, o) {
        if (e > r || e < t) {
          let a = typeof t == "bigint" ? "n" : "", s;
          throw o > 3 ? t === 0 || t === BigInt(0) ? s = `>= 0${a} and < 2${a} ** ${(o + 1) * 8}${a}` : s = `>= -(2${a} ** ${(o + 1) * 8 - 1}${a}) and < 2 ** ${(o + 1) * 8 - 1}${a}` : s = `>= ${t}${a} and <= ${r}${a}`, new Tt.ERR_OUT_OF_RANGE("value", s, e);
        }
        Df(n, i, o);
      }
      __name(Ca, "Ca");
      function vt(e, t) {
        if (typeof e != "number") throw new Tt.ERR_INVALID_ARG_TYPE(t, "number", e);
      }
      __name(vt, "vt");
      function er(e, t, r) {
        throw Math.floor(e) !== e ? (vt(e, r), new Tt.ERR_OUT_OF_RANGE(r || "offset", "an integer", e)) : t < 0 ? new Tt.ERR_BUFFER_OUT_OF_BOUNDS() : new Tt.ERR_OUT_OF_RANGE(r || "offset", `>= ${r ? 1 : 0} and <= ${t}`, e);
      }
      __name(er, "er");
      var Mf = /[^+/0-9A-Za-z-_]/g;
      function Bf(e) {
        if (e = e.split("=")[0], e = e.trim().replace(Mf, ""), e.length < 2) return "";
        for (; e.length % 4 !== 0; ) e = e + "=";
        return e;
      }
      __name(Bf, "Bf");
      function ei(e, t) {
        t = t || 1 / 0;
        let r, n = e.length, i = null, o = [];
        for (let a = 0; a < n; ++a) {
          if (r = e.charCodeAt(a), r > 55295 && r < 57344) {
            if (!i) {
              if (r > 56319) {
                (t -= 3) > -1 && o.push(239, 191, 189);
                continue;
              } else if (a + 1 === n) {
                (t -= 3) > -1 && o.push(239, 191, 189);
                continue;
              }
              i = r;
              continue;
            }
            if (r < 56320) {
              (t -= 3) > -1 && o.push(239, 191, 189), i = r;
              continue;
            }
            r = (i - 55296 << 10 | r - 56320) + 65536;
          } else i && (t -= 3) > -1 && o.push(239, 191, 189);
          if (i = null, r < 128) {
            if ((t -= 1) < 0) break;
            o.push(r);
          } else if (r < 2048) {
            if ((t -= 2) < 0) break;
            o.push(r >> 6 | 192, r & 63 | 128);
          } else if (r < 65536) {
            if ((t -= 3) < 0) break;
            o.push(r >> 12 | 224, r >> 6 & 63 | 128, r & 63 | 128);
          } else if (r < 1114112) {
            if ((t -= 4) < 0) break;
            o.push(r >> 18 | 240, r >> 12 & 63 | 128, r >> 6 & 63 | 128, r & 63 | 128);
          } else throw new Error("Invalid code point");
        }
        return o;
      }
      __name(ei, "ei");
      function Uf(e) {
        let t = [];
        for (let r = 0; r < e.length; ++r) t.push(e.charCodeAt(r) & 255);
        return t;
      }
      __name(Uf, "Uf");
      function Ff(e, t) {
        let r, n, i, o = [];
        for (let a = 0; a < e.length && !((t -= 2) < 0); ++a) r = e.charCodeAt(a), n = r >> 8, i = r % 256, o.push(i), o.push(n);
        return o;
      }
      __name(Ff, "Ff");
      function Oa(e) {
        return Xn.toByteArray(Bf(e));
      }
      __name(Oa, "Oa");
      function Lr(e, t, r, n) {
        let i;
        for (i = 0; i < n && !(i + r >= t.length || i >= e.length); ++i) t[i + r] = e[i];
        return i;
      }
      __name(Lr, "Lr");
      function Ae(e, t) {
        return e instanceof t || e != null && e.constructor != null && e.constructor.name != null && e.constructor.name === t.name;
      }
      __name(Ae, "Ae");
      function ii(e) {
        return e !== e;
      }
      __name(ii, "ii");
      var qf = (function() {
        let e = "0123456789abcdef", t = new Array(256);
        for (let r = 0; r < 16; ++r) {
          let n = r * 16;
          for (let i = 0; i < 16; ++i) t[n + i] = e[r] + e[i];
        }
        return t;
      })();
      function Ye(e) {
        return typeof BigInt > "u" ? jf : e;
      }
      __name(Ye, "Ye");
      function jf() {
        throw new Error("BigInt not supported");
      }
      __name(jf, "jf");
    });
    _ = U(() => {
      A = Qt(fe(), 1);
    });
    F = L((F_, La) => {
      "use strict";
      _();
      var oi = class extends Error {
        static {
          __name(this, "oi");
        }
        constructor(t) {
          if (!Array.isArray(t)) throw new TypeError(`Expected input to be an Array, got ${typeof t}`);
          let r = "";
          for (let n = 0; n < t.length; n++) r += `    ${t[n].stack}
`;
          super(r), this.name = "AggregateError", this.errors = t;
        }
      };
      La.exports = { AggregateError: oi, ArrayIsArray(e) {
        return Array.isArray(e);
      }, ArrayPrototypeIncludes(e, t) {
        return e.includes(t);
      }, ArrayPrototypeIndexOf(e, t) {
        return e.indexOf(t);
      }, ArrayPrototypeJoin(e, t) {
        return e.join(t);
      }, ArrayPrototypeMap(e, t) {
        return e.map(t);
      }, ArrayPrototypePop(e, t) {
        return e.pop(t);
      }, ArrayPrototypePush(e, t) {
        return e.push(t);
      }, ArrayPrototypeSlice(e, t, r) {
        return e.slice(t, r);
      }, Error, FunctionPrototypeCall(e, t, ...r) {
        return e.call(t, ...r);
      }, FunctionPrototypeSymbolHasInstance(e, t) {
        return Function.prototype[Symbol.hasInstance].call(e, t);
      }, MathFloor: Math.floor, Number, NumberIsInteger: Number.isInteger, NumberIsNaN: Number.isNaN, NumberMAX_SAFE_INTEGER: Number.MAX_SAFE_INTEGER, NumberMIN_SAFE_INTEGER: Number.MIN_SAFE_INTEGER, NumberParseInt: Number.parseInt, ObjectDefineProperties(e, t) {
        return Object.defineProperties(e, t);
      }, ObjectDefineProperty(e, t, r) {
        return Object.defineProperty(e, t, r);
      }, ObjectGetOwnPropertyDescriptor(e, t) {
        return Object.getOwnPropertyDescriptor(e, t);
      }, ObjectKeys(e) {
        return Object.keys(e);
      }, ObjectSetPrototypeOf(e, t) {
        return Object.setPrototypeOf(e, t);
      }, Promise, PromisePrototypeCatch(e, t) {
        return e.catch(t);
      }, PromisePrototypeThen(e, t, r) {
        return e.then(t, r);
      }, PromiseReject(e) {
        return Promise.reject(e);
      }, PromiseResolve(e) {
        return Promise.resolve(e);
      }, ReflectApply: Reflect.apply, RegExpPrototypeTest(e, t) {
        return e.test(t);
      }, SafeSet: Set, String, StringPrototypeSlice(e, t, r) {
        return e.slice(t, r);
      }, StringPrototypeToLowerCase(e) {
        return e.toLowerCase();
      }, StringPrototypeToUpperCase(e) {
        return e.toUpperCase();
      }, StringPrototypeTrim(e) {
        return e.trim();
      }, Symbol, SymbolFor: Symbol.for, SymbolAsyncIterator: Symbol.asyncIterator, SymbolHasInstance: Symbol.hasInstance, SymbolIterator: Symbol.iterator, SymbolDispose: Symbol.dispose || /* @__PURE__ */ Symbol("Symbol.dispose"), SymbolAsyncDispose: Symbol.asyncDispose || /* @__PURE__ */ Symbol("Symbol.asyncDispose"), TypedArrayPrototypeSet(e, t, r) {
        return e.set(t, r);
      }, Boolean, Uint8Array };
    });
    ai = L((j_, Pa) => {
      "use strict";
      _();
      Pa.exports = { format(e, ...t) {
        return e.replace(/%([sdifj])/g, function(...[r, n]) {
          let i = t.shift();
          return n === "f" ? i.toFixed(6) : n === "j" ? JSON.stringify(i) : n === "s" && typeof i == "object" ? `${i.constructor !== Object ? i.constructor.name : ""} {}`.trim() : i.toString();
        });
      }, inspect(e) {
        switch (typeof e) {
          case "string":
            if (e.includes("'")) if (e.includes('"')) {
              if (!e.includes("`") && !e.includes("${")) return `\`${e}\``;
            } else return `"${e}"`;
            return `'${e}'`;
          case "number":
            return isNaN(e) ? "NaN" : Object.is(e, -0) ? String(e) : e;
          case "bigint":
            return `${String(e)}n`;
          case "boolean":
          case "undefined":
            return String(e);
          case "object":
            return "{}";
        }
      } };
    });
    Z = L((Y_, Ma) => {
      "use strict";
      _();
      var { format: Hf, inspect: Pr } = ai(), { AggregateError: Yf } = F(), Vf = globalThis.AggregateError || Yf, Gf = /* @__PURE__ */ Symbol("kIsNodeError"), zf = ["string", "function", "number", "object", "Function", "Object", "boolean", "bigint", "symbol"], Kf = /^([A-Z][a-z0-9]*)+$/, Wf = "__node_internal_", Nr = {};
      function st(e, t) {
        if (!e) throw new Nr.ERR_INTERNAL_ASSERTION(t);
      }
      __name(st, "st");
      function Na(e) {
        let t = "", r = e.length, n = e[0] === "-" ? 1 : 0;
        for (; r >= n + 4; r -= 3) t = `_${e.slice(r - 3, r)}${t}`;
        return `${e.slice(0, r)}${t}`;
      }
      __name(Na, "Na");
      function Jf(e, t, r) {
        if (typeof t == "function") return st(t.length <= r.length, `Code: ${e}; The provided arguments length (${r.length}) does not match the required ones (${t.length}).`), t(...r);
        let n = (t.match(/%[dfijoOs]/g) || []).length;
        return st(n === r.length, `Code: ${e}; The provided arguments length (${r.length}) does not match the required ones (${n}).`), r.length === 0 ? t : Hf(t, ...r);
      }
      __name(Jf, "Jf");
      function X(e, t, r) {
        r || (r = Error);
        class n extends r {
          static {
            __name(this, "n");
          }
          constructor(...o) {
            super(Jf(e, t, o));
          }
          toString() {
            return `${this.name} [${e}]: ${this.message}`;
          }
        }
        Object.defineProperties(n.prototype, { name: { value: r.name, writable: true, enumerable: false, configurable: true }, toString: { value() {
          return `${this.name} [${e}]: ${this.message}`;
        }, writable: true, enumerable: false, configurable: true } }), n.prototype.code = e, n.prototype[Gf] = true, Nr[e] = n;
      }
      __name(X, "X");
      function Da(e) {
        let t = Wf + e.name;
        return Object.defineProperty(e, "name", { value: t }), e;
      }
      __name(Da, "Da");
      function Xf(e, t) {
        if (e && t && e !== t) {
          if (Array.isArray(t.errors)) return t.errors.push(e), t;
          let r = new Vf([t, e], t.message);
          return r.code = t.code, r;
        }
        return e || t;
      }
      __name(Xf, "Xf");
      var si = class extends Error {
        static {
          __name(this, "si");
        }
        constructor(t = "The operation was aborted", r = void 0) {
          if (r !== void 0 && typeof r != "object") throw new Nr.ERR_INVALID_ARG_TYPE("options", "Object", r);
          super(t, r), this.code = "ABORT_ERR", this.name = "AbortError";
        }
      };
      X("ERR_ASSERTION", "%s", Error);
      X("ERR_INVALID_ARG_TYPE", (e, t, r) => {
        st(typeof e == "string", "'name' must be a string"), Array.isArray(t) || (t = [t]);
        let n = "The ";
        e.endsWith(" argument") ? n += `${e} ` : n += `"${e}" ${e.includes(".") ? "property" : "argument"} `, n += "must be ";
        let i = [], o = [], a = [];
        for (let l of t) st(typeof l == "string", "All expected entries have to be of type string"), zf.includes(l) ? i.push(l.toLowerCase()) : Kf.test(l) ? o.push(l) : (st(l !== "object", 'The value "object" should be written as "Object"'), a.push(l));
        if (o.length > 0) {
          let l = i.indexOf("object");
          l !== -1 && (i.splice(i, l, 1), o.push("Object"));
        }
        if (i.length > 0) {
          switch (i.length) {
            case 1:
              n += `of type ${i[0]}`;
              break;
            case 2:
              n += `one of type ${i[0]} or ${i[1]}`;
              break;
            default: {
              let l = i.pop();
              n += `one of type ${i.join(", ")}, or ${l}`;
            }
          }
          (o.length > 0 || a.length > 0) && (n += " or ");
        }
        if (o.length > 0) {
          switch (o.length) {
            case 1:
              n += `an instance of ${o[0]}`;
              break;
            case 2:
              n += `an instance of ${o[0]} or ${o[1]}`;
              break;
            default: {
              let l = o.pop();
              n += `an instance of ${o.join(", ")}, or ${l}`;
            }
          }
          a.length > 0 && (n += " or ");
        }
        switch (a.length) {
          case 0:
            break;
          case 1:
            a[0].toLowerCase() !== a[0] && (n += "an "), n += `${a[0]}`;
            break;
          case 2:
            n += `one of ${a[0]} or ${a[1]}`;
            break;
          default: {
            let l = a.pop();
            n += `one of ${a.join(", ")}, or ${l}`;
          }
        }
        if (r == null) n += `. Received ${r}`;
        else if (typeof r == "function" && r.name) n += `. Received function ${r.name}`;
        else if (typeof r == "object") {
          var s;
          if ((s = r.constructor) !== null && s !== void 0 && s.name) n += `. Received an instance of ${r.constructor.name}`;
          else {
            let l = Pr(r, { depth: -1 });
            n += `. Received ${l}`;
          }
        } else {
          let l = Pr(r, { colors: false });
          l.length > 25 && (l = `${l.slice(0, 25)}...`), n += `. Received type ${typeof r} (${l})`;
        }
        return n;
      }, TypeError);
      X("ERR_INVALID_ARG_VALUE", (e, t, r = "is invalid") => {
        let n = Pr(t);
        return n.length > 128 && (n = n.slice(0, 128) + "..."), `The ${e.includes(".") ? "property" : "argument"} '${e}' ${r}. Received ${n}`;
      }, TypeError);
      X("ERR_INVALID_RETURN_VALUE", (e, t, r) => {
        var n;
        let i = r != null && (n = r.constructor) !== null && n !== void 0 && n.name ? `instance of ${r.constructor.name}` : `type ${typeof r}`;
        return `Expected ${e} to be returned from the "${t}" function but got ${i}.`;
      }, TypeError);
      X("ERR_MISSING_ARGS", (...e) => {
        st(e.length > 0, "At least one arg needs to be specified");
        let t, r = e.length;
        switch (e = (Array.isArray(e) ? e : [e]).map((n) => `"${n}"`).join(" or "), r) {
          case 1:
            t += `The ${e[0]} argument`;
            break;
          case 2:
            t += `The ${e[0]} and ${e[1]} arguments`;
            break;
          default:
            {
              let n = e.pop();
              t += `The ${e.join(", ")}, and ${n} arguments`;
            }
            break;
        }
        return `${t} must be specified`;
      }, TypeError);
      X("ERR_OUT_OF_RANGE", (e, t, r) => {
        st(t, 'Missing "range" argument');
        let n;
        if (Number.isInteger(r) && Math.abs(r) > 2 ** 32) n = Na(String(r));
        else if (typeof r == "bigint") {
          n = String(r);
          let i = BigInt(2) ** BigInt(32);
          (r > i || r < -i) && (n = Na(n)), n += "n";
        } else n = Pr(r);
        return `The value of "${e}" is out of range. It must be ${t}. Received ${n}`;
      }, RangeError);
      X("ERR_MULTIPLE_CALLBACK", "Callback called multiple times", Error);
      X("ERR_METHOD_NOT_IMPLEMENTED", "The %s method is not implemented", Error);
      X("ERR_STREAM_ALREADY_FINISHED", "Cannot call %s after a stream was finished", Error);
      X("ERR_STREAM_CANNOT_PIPE", "Cannot pipe, not readable", Error);
      X("ERR_STREAM_DESTROYED", "Cannot call %s after a stream was destroyed", Error);
      X("ERR_STREAM_NULL_VALUES", "May not write null values to stream", TypeError);
      X("ERR_STREAM_PREMATURE_CLOSE", "Premature close", Error);
      X("ERR_STREAM_PUSH_AFTER_EOF", "stream.push() after EOF", Error);
      X("ERR_STREAM_UNSHIFT_AFTER_END_EVENT", "stream.unshift() after end event", Error);
      X("ERR_STREAM_WRITE_AFTER_END", "write after end", Error);
      X("ERR_UNKNOWN_ENCODING", "Unknown encoding: %s", TypeError);
      Ma.exports = { AbortError: si, aggregateTwoErrors: Da(Xf), hideStackFrames: Da, codes: Nr };
    });
    Ct = L((G_, Dr) => {
      "use strict";
      _();
      var { AbortController: Ba, AbortSignal: Zf } = typeof self < "u" ? self : typeof window < "u" ? window : void 0;
      Dr.exports = Ba;
      Dr.exports.AbortSignal = Zf;
      Dr.exports.default = Ba;
    });
    Lt = L((K_, li) => {
      "use strict";
      _();
      var Ot = typeof Reflect == "object" ? Reflect : null, Ua = Ot && typeof Ot.apply == "function" ? Ot.apply : function(t, r, n) {
        return Function.prototype.apply.call(t, r, n);
      }, Mr;
      Ot && typeof Ot.ownKeys == "function" ? Mr = Ot.ownKeys : Object.getOwnPropertySymbols ? Mr = /* @__PURE__ */ __name(function(t) {
        return Object.getOwnPropertyNames(t).concat(Object.getOwnPropertySymbols(t));
      }, "Mr") : Mr = /* @__PURE__ */ __name(function(t) {
        return Object.getOwnPropertyNames(t);
      }, "Mr");
      function Qf(e) {
        console && console.warn && console.warn(e);
      }
      __name(Qf, "Qf");
      var qa = Number.isNaN || function(t) {
        return t !== t;
      };
      function N() {
        N.init.call(this);
      }
      __name(N, "N");
      li.exports = N;
      li.exports.once = np;
      N.EventEmitter = N;
      N.prototype._events = void 0;
      N.prototype._eventsCount = 0;
      N.prototype._maxListeners = void 0;
      var Fa = 10;
      function Br(e) {
        if (typeof e != "function") throw new TypeError('The "listener" argument must be of type Function. Received type ' + typeof e);
      }
      __name(Br, "Br");
      Object.defineProperty(N, "defaultMaxListeners", { enumerable: true, get: /* @__PURE__ */ __name(function() {
        return Fa;
      }, "get"), set: /* @__PURE__ */ __name(function(e) {
        if (typeof e != "number" || e < 0 || qa(e)) throw new RangeError('The value of "defaultMaxListeners" is out of range. It must be a non-negative number. Received ' + e + ".");
        Fa = e;
      }, "set") });
      N.init = function() {
        (this._events === void 0 || this._events === Object.getPrototypeOf(this)._events) && (this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0), this._maxListeners = this._maxListeners || void 0;
      };
      N.prototype.setMaxListeners = function(t) {
        if (typeof t != "number" || t < 0 || qa(t)) throw new RangeError('The value of "n" is out of range. It must be a non-negative number. Received ' + t + ".");
        return this._maxListeners = t, this;
      };
      function ja(e) {
        return e._maxListeners === void 0 ? N.defaultMaxListeners : e._maxListeners;
      }
      __name(ja, "ja");
      N.prototype.getMaxListeners = function() {
        return ja(this);
      };
      N.prototype.emit = function(t) {
        for (var r = [], n = 1; n < arguments.length; n++) r.push(arguments[n]);
        var i = t === "error", o = this._events;
        if (o !== void 0) i = i && o.error === void 0;
        else if (!i) return false;
        if (i) {
          var a;
          if (r.length > 0 && (a = r[0]), a instanceof Error) throw a;
          var s = new Error("Unhandled error." + (a ? " (" + a.message + ")" : ""));
          throw s.context = a, s;
        }
        var l = o[t];
        if (l === void 0) return false;
        if (typeof l == "function") Ua(l, this, r);
        else for (var u = l.length, c = za(l, u), n = 0; n < u; ++n) Ua(c[n], this, r);
        return true;
      };
      function Ha(e, t, r, n) {
        var i, o, a;
        if (Br(r), o = e._events, o === void 0 ? (o = e._events = /* @__PURE__ */ Object.create(null), e._eventsCount = 0) : (o.newListener !== void 0 && (e.emit("newListener", t, r.listener ? r.listener : r), o = e._events), a = o[t]), a === void 0) a = o[t] = r, ++e._eventsCount;
        else if (typeof a == "function" ? a = o[t] = n ? [r, a] : [a, r] : n ? a.unshift(r) : a.push(r), i = ja(e), i > 0 && a.length > i && !a.warned) {
          a.warned = true;
          var s = new Error("Possible EventEmitter memory leak detected. " + a.length + " " + String(t) + " listeners added. Use emitter.setMaxListeners() to increase limit");
          s.name = "MaxListenersExceededWarning", s.emitter = e, s.type = t, s.count = a.length, Qf(s);
        }
        return e;
      }
      __name(Ha, "Ha");
      N.prototype.addListener = function(t, r) {
        return Ha(this, t, r, false);
      };
      N.prototype.on = N.prototype.addListener;
      N.prototype.prependListener = function(t, r) {
        return Ha(this, t, r, true);
      };
      function ep() {
        if (!this.fired) return this.target.removeListener(this.type, this.wrapFn), this.fired = true, arguments.length === 0 ? this.listener.call(this.target) : this.listener.apply(this.target, arguments);
      }
      __name(ep, "ep");
      function Ya(e, t, r) {
        var n = { fired: false, wrapFn: void 0, target: e, type: t, listener: r }, i = ep.bind(n);
        return i.listener = r, n.wrapFn = i, i;
      }
      __name(Ya, "Ya");
      N.prototype.once = function(t, r) {
        return Br(r), this.on(t, Ya(this, t, r)), this;
      };
      N.prototype.prependOnceListener = function(t, r) {
        return Br(r), this.prependListener(t, Ya(this, t, r)), this;
      };
      N.prototype.removeListener = function(t, r) {
        var n, i, o, a, s;
        if (Br(r), i = this._events, i === void 0) return this;
        if (n = i[t], n === void 0) return this;
        if (n === r || n.listener === r) --this._eventsCount === 0 ? this._events = /* @__PURE__ */ Object.create(null) : (delete i[t], i.removeListener && this.emit("removeListener", t, n.listener || r));
        else if (typeof n != "function") {
          for (o = -1, a = n.length - 1; a >= 0; a--) if (n[a] === r || n[a].listener === r) {
            s = n[a].listener, o = a;
            break;
          }
          if (o < 0) return this;
          o === 0 ? n.shift() : tp(n, o), n.length === 1 && (i[t] = n[0]), i.removeListener !== void 0 && this.emit("removeListener", t, s || r);
        }
        return this;
      };
      N.prototype.off = N.prototype.removeListener;
      N.prototype.removeAllListeners = function(t) {
        var r, n, i;
        if (n = this._events, n === void 0) return this;
        if (n.removeListener === void 0) return arguments.length === 0 ? (this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0) : n[t] !== void 0 && (--this._eventsCount === 0 ? this._events = /* @__PURE__ */ Object.create(null) : delete n[t]), this;
        if (arguments.length === 0) {
          var o = Object.keys(n), a;
          for (i = 0; i < o.length; ++i) a = o[i], a !== "removeListener" && this.removeAllListeners(a);
          return this.removeAllListeners("removeListener"), this._events = /* @__PURE__ */ Object.create(null), this._eventsCount = 0, this;
        }
        if (r = n[t], typeof r == "function") this.removeListener(t, r);
        else if (r !== void 0) for (i = r.length - 1; i >= 0; i--) this.removeListener(t, r[i]);
        return this;
      };
      function Va(e, t, r) {
        var n = e._events;
        if (n === void 0) return [];
        var i = n[t];
        return i === void 0 ? [] : typeof i == "function" ? r ? [i.listener || i] : [i] : r ? rp(i) : za(i, i.length);
      }
      __name(Va, "Va");
      N.prototype.listeners = function(t) {
        return Va(this, t, true);
      };
      N.prototype.rawListeners = function(t) {
        return Va(this, t, false);
      };
      N.listenerCount = function(e, t) {
        return typeof e.listenerCount == "function" ? e.listenerCount(t) : Ga.call(e, t);
      };
      N.prototype.listenerCount = Ga;
      function Ga(e) {
        var t = this._events;
        if (t !== void 0) {
          var r = t[e];
          if (typeof r == "function") return 1;
          if (r !== void 0) return r.length;
        }
        return 0;
      }
      __name(Ga, "Ga");
      N.prototype.eventNames = function() {
        return this._eventsCount > 0 ? Mr(this._events) : [];
      };
      function za(e, t) {
        for (var r = new Array(t), n = 0; n < t; ++n) r[n] = e[n];
        return r;
      }
      __name(za, "za");
      function tp(e, t) {
        for (; t + 1 < e.length; t++) e[t] = e[t + 1];
        e.pop();
      }
      __name(tp, "tp");
      function rp(e) {
        for (var t = new Array(e.length), r = 0; r < t.length; ++r) t[r] = e[r].listener || e[r];
        return t;
      }
      __name(rp, "rp");
      function np(e, t) {
        return new Promise(function(r, n) {
          function i(a) {
            e.removeListener(t, o), n(a);
          }
          __name(i, "i");
          function o() {
            typeof e.removeListener == "function" && e.removeListener("error", i), r([].slice.call(arguments));
          }
          __name(o, "o");
          Ka(e, t, o, { once: true }), t !== "error" && ip(e, i, { once: true });
        });
      }
      __name(np, "np");
      function ip(e, t, r) {
        typeof e.on == "function" && Ka(e, "error", t, r);
      }
      __name(ip, "ip");
      function Ka(e, t, r, n) {
        if (typeof e.on == "function") n.once ? e.once(t, r) : e.on(t, r);
        else if (typeof e.addEventListener == "function") e.addEventListener(t, /* @__PURE__ */ __name(function i(o) {
          n.once && e.removeEventListener(t, i), r(o);
        }, "i"));
        else throw new TypeError('The "emitter" argument must be of type EventEmitter. Received type ' + typeof e);
      }
      __name(Ka, "Ka");
    });
    ne = L((J_, ui) => {
      "use strict";
      _();
      var op = fe(), { format: ap, inspect: sp } = ai(), { codes: { ERR_INVALID_ARG_TYPE: ci } } = Z(), { kResistStopPropagation: lp, AggregateError: cp, SymbolDispose: up } = F(), dp = globalThis.AbortSignal || Ct().AbortSignal, fp = globalThis.AbortController || Ct().AbortController, pp = Object.getPrototypeOf(async function() {
      }).constructor, Wa = globalThis.Blob || op.Blob, hp = typeof Wa < "u" ? function(t) {
        return t instanceof Wa;
      } : function(t) {
        return false;
      }, Ja = /* @__PURE__ */ __name((e, t) => {
        if (e !== void 0 && (e === null || typeof e != "object" || !("aborted" in e))) throw new ci(t, "AbortSignal", e);
      }, "Ja"), gp = /* @__PURE__ */ __name((e, t) => {
        if (typeof e != "function") throw new ci(t, "Function", e);
      }, "gp");
      ui.exports = { AggregateError: cp, kEmptyObject: Object.freeze({}), once(e) {
        let t = false;
        return function(...r) {
          t || (t = true, e.apply(this, r));
        };
      }, createDeferredPromise: /* @__PURE__ */ __name(function() {
        let e, t;
        return { promise: new Promise((n, i) => {
          e = n, t = i;
        }), resolve: e, reject: t };
      }, "createDeferredPromise"), promisify(e) {
        return new Promise((t, r) => {
          e((n, ...i) => n ? r(n) : t(...i));
        });
      }, debuglog() {
        return function() {
        };
      }, format: ap, inspect: sp, types: { isAsyncFunction(e) {
        return e instanceof pp;
      }, isArrayBufferView(e) {
        return ArrayBuffer.isView(e);
      } }, isBlob: hp, deprecate(e, t) {
        return e;
      }, addAbortListener: Lt().addAbortListener || function(t, r) {
        if (t === void 0) throw new ci("signal", "AbortSignal", t);
        Ja(t, "signal"), gp(r, "listener");
        let n;
        return t.aborted ? queueMicrotask(() => r()) : (t.addEventListener("abort", r, { __proto__: null, once: true, [lp]: true }), n = /* @__PURE__ */ __name(() => {
          t.removeEventListener("abort", r);
        }, "n")), { __proto__: null, [up]() {
          var i;
          (i = n) === null || i === void 0 || i();
        } };
      }, AbortSignalAny: dp.any || function(t) {
        if (t.length === 1) return t[0];
        let r = new fp(), n = /* @__PURE__ */ __name(() => r.abort(), "n");
        return t.forEach((i) => {
          Ja(i, "signals"), i.addEventListener("abort", n, { once: true });
        }), r.signal.addEventListener("abort", () => {
          t.forEach((i) => i.removeEventListener("abort", n));
        }, { once: true }), r.signal;
      } };
      ui.exports.promisify.custom = /* @__PURE__ */ Symbol.for("nodejs.util.promisify.custom");
    });
    Nt = L((Z_, as) => {
      "use strict";
      _();
      var { ArrayIsArray: fi, ArrayPrototypeIncludes: es, ArrayPrototypeJoin: ts, ArrayPrototypeMap: yp, NumberIsInteger: pi, NumberIsNaN: mp, NumberMAX_SAFE_INTEGER: _p, NumberMIN_SAFE_INTEGER: wp, NumberParseInt: bp, ObjectPrototypeHasOwnProperty: xp, RegExpPrototypeExec: rs, String: Sp, StringPrototypeToUpperCase: Ep, StringPrototypeTrim: Ap } = F(), { hideStackFrames: pe, codes: { ERR_SOCKET_BAD_PORT: Rp, ERR_INVALID_ARG_TYPE: Q, ERR_INVALID_ARG_VALUE: Pt, ERR_OUT_OF_RANGE: lt, ERR_UNKNOWN_SIGNAL: Xa } } = Z(), { normalizeEncoding: kp } = ne(), { isAsyncFunction: Tp, isArrayBufferView: $p } = ne().types, Za = {};
      function vp(e) {
        return e === (e | 0);
      }
      __name(vp, "vp");
      function Ip(e) {
        return e === e >>> 0;
      }
      __name(Ip, "Ip");
      var Cp = /^[0-7]+$/, Op = "must be a 32-bit unsigned integer or an octal string";
      function Lp(e, t, r) {
        if (typeof e > "u" && (e = r), typeof e == "string") {
          if (rs(Cp, e) === null) throw new Pt(t, e, Op);
          e = bp(e, 8);
        }
        return ns(e, t), e;
      }
      __name(Lp, "Lp");
      var Pp = pe((e, t, r = wp, n = _p) => {
        if (typeof e != "number") throw new Q(t, "number", e);
        if (!pi(e)) throw new lt(t, "an integer", e);
        if (e < r || e > n) throw new lt(t, `>= ${r} && <= ${n}`, e);
      }), Np = pe((e, t, r = -2147483648, n = 2147483647) => {
        if (typeof e != "number") throw new Q(t, "number", e);
        if (!pi(e)) throw new lt(t, "an integer", e);
        if (e < r || e > n) throw new lt(t, `>= ${r} && <= ${n}`, e);
      }), ns = pe((e, t, r = false) => {
        if (typeof e != "number") throw new Q(t, "number", e);
        if (!pi(e)) throw new lt(t, "an integer", e);
        let n = r ? 1 : 0, i = 4294967295;
        if (e < n || e > i) throw new lt(t, `>= ${n} && <= ${i}`, e);
      });
      function hi(e, t) {
        if (typeof e != "string") throw new Q(t, "string", e);
      }
      __name(hi, "hi");
      function Dp(e, t, r = void 0, n) {
        if (typeof e != "number") throw new Q(t, "number", e);
        if (r != null && e < r || n != null && e > n || (r != null || n != null) && mp(e)) throw new lt(t, `${r != null ? `>= ${r}` : ""}${r != null && n != null ? " && " : ""}${n != null ? `<= ${n}` : ""}`, e);
      }
      __name(Dp, "Dp");
      var Mp = pe((e, t, r) => {
        if (!es(r, e)) {
          let i = "must be one of: " + ts(yp(r, (o) => typeof o == "string" ? `'${o}'` : Sp(o)), ", ");
          throw new Pt(t, e, i);
        }
      });
      function is(e, t) {
        if (typeof e != "boolean") throw new Q(t, "boolean", e);
      }
      __name(is, "is");
      function di(e, t, r) {
        return e == null || !xp(e, t) ? r : e[t];
      }
      __name(di, "di");
      var Bp = pe((e, t, r = null) => {
        let n = di(r, "allowArray", false), i = di(r, "allowFunction", false);
        if (!di(r, "nullable", false) && e === null || !n && fi(e) || typeof e != "object" && (!i || typeof e != "function")) throw new Q(t, "Object", e);
      }), Up = pe((e, t) => {
        if (e != null && typeof e != "object" && typeof e != "function") throw new Q(t, "a dictionary", e);
      }), Ur = pe((e, t, r = 0) => {
        if (!fi(e)) throw new Q(t, "Array", e);
        if (e.length < r) {
          let n = `must be longer than ${r}`;
          throw new Pt(t, e, n);
        }
      });
      function Fp(e, t) {
        Ur(e, t);
        for (let r = 0; r < e.length; r++) hi(e[r], `${t}[${r}]`);
      }
      __name(Fp, "Fp");
      function qp(e, t) {
        Ur(e, t);
        for (let r = 0; r < e.length; r++) is(e[r], `${t}[${r}]`);
      }
      __name(qp, "qp");
      function jp(e, t) {
        Ur(e, t);
        for (let r = 0; r < e.length; r++) {
          let n = e[r], i = `${t}[${r}]`;
          if (n == null) throw new Q(i, "AbortSignal", n);
          os(n, i);
        }
      }
      __name(jp, "jp");
      function Hp(e, t = "signal") {
        if (hi(e, t), Za[e] === void 0) throw Za[Ep(e)] !== void 0 ? new Xa(e + " (signals must use all capital letters)") : new Xa(e);
      }
      __name(Hp, "Hp");
      var Yp = pe((e, t = "buffer") => {
        if (!$p(e)) throw new Q(t, ["Buffer", "TypedArray", "DataView"], e);
      });
      function Vp(e, t) {
        let r = kp(t), n = e.length;
        if (r === "hex" && n % 2 !== 0) throw new Pt("encoding", t, `is invalid for data of length ${n}`);
      }
      __name(Vp, "Vp");
      function Gp(e, t = "Port", r = true) {
        if (typeof e != "number" && typeof e != "string" || typeof e == "string" && Ap(e).length === 0 || +e !== +e >>> 0 || e > 65535 || e === 0 && !r) throw new Rp(t, e, r);
        return e | 0;
      }
      __name(Gp, "Gp");
      var os = pe((e, t) => {
        if (e !== void 0 && (e === null || typeof e != "object" || !("aborted" in e))) throw new Q(t, "AbortSignal", e);
      }), zp = pe((e, t) => {
        if (typeof e != "function") throw new Q(t, "Function", e);
      }), Kp = pe((e, t) => {
        if (typeof e != "function" || Tp(e)) throw new Q(t, "Function", e);
      }), Wp = pe((e, t) => {
        if (e !== void 0) throw new Q(t, "undefined", e);
      });
      function Jp(e, t, r) {
        if (!es(r, e)) throw new Q(t, `('${ts(r, "|")}')`, e);
      }
      __name(Jp, "Jp");
      var Xp = /^(?:<[^>]*>)(?:\s*;\s*[^;"\s]+(?:=(")?[^;"\s]*\1)?)*$/;
      function Qa(e, t) {
        if (typeof e > "u" || !rs(Xp, e)) throw new Pt(t, e, 'must be an array or string of format "</styles.css>; rel=preload; as=style"');
      }
      __name(Qa, "Qa");
      function Zp(e) {
        if (typeof e == "string") return Qa(e, "hints"), e;
        if (fi(e)) {
          let t = e.length, r = "";
          if (t === 0) return r;
          for (let n = 0; n < t; n++) {
            let i = e[n];
            Qa(i, "hints"), r += i, n !== t - 1 && (r += ", ");
          }
          return r;
        }
        throw new Pt("hints", e, 'must be an array or string of format "</styles.css>; rel=preload; as=style"');
      }
      __name(Zp, "Zp");
      as.exports = { isInt32: vp, isUint32: Ip, parseFileMode: Lp, validateArray: Ur, validateStringArray: Fp, validateBooleanArray: qp, validateAbortSignalArray: jp, validateBoolean: is, validateBuffer: Yp, validateDictionary: Up, validateEncoding: Vp, validateFunction: zp, validateInt32: Np, validateInteger: Pp, validateNumber: Dp, validateObject: Bp, validateOneOf: Mp, validatePlainFunction: Kp, validatePort: Gp, validateSignalName: Hp, validateString: hi, validateUint32: ns, validateUndefined: Wp, validateUnion: Jp, validateAbortSignal: os, validateLinkHeaderValue: Zp };
    });
    ds = L((ew, us) => {
      _();
      var H = us.exports = {}, Re, ke;
      function gi() {
        throw new Error("setTimeout has not been defined");
      }
      __name(gi, "gi");
      function yi() {
        throw new Error("clearTimeout has not been defined");
      }
      __name(yi, "yi");
      (function() {
        try {
          typeof setTimeout == "function" ? Re = setTimeout : Re = gi;
        } catch {
          Re = gi;
        }
        try {
          typeof clearTimeout == "function" ? ke = clearTimeout : ke = yi;
        } catch {
          ke = yi;
        }
      })();
      function ss(e) {
        if (Re === setTimeout) return setTimeout(e, 0);
        if ((Re === gi || !Re) && setTimeout) return Re = setTimeout, setTimeout(e, 0);
        try {
          return Re(e, 0);
        } catch {
          try {
            return Re.call(null, e, 0);
          } catch {
            return Re.call(this, e, 0);
          }
        }
      }
      __name(ss, "ss");
      function Qp(e) {
        if (ke === clearTimeout) return clearTimeout(e);
        if ((ke === yi || !ke) && clearTimeout) return ke = clearTimeout, clearTimeout(e);
        try {
          return ke(e);
        } catch {
          try {
            return ke.call(null, e);
          } catch {
            return ke.call(this, e);
          }
        }
      }
      __name(Qp, "Qp");
      var De = [], Dt = false, ct, Fr = -1;
      function e0() {
        !Dt || !ct || (Dt = false, ct.length ? De = ct.concat(De) : Fr = -1, De.length && ls());
      }
      __name(e0, "e0");
      function ls() {
        if (!Dt) {
          var e = ss(e0);
          Dt = true;
          for (var t = De.length; t; ) {
            for (ct = De, De = []; ++Fr < t; ) ct && ct[Fr].run();
            Fr = -1, t = De.length;
          }
          ct = null, Dt = false, Qp(e);
        }
      }
      __name(ls, "ls");
      H.nextTick = function(e) {
        var t = new Array(arguments.length - 1);
        if (arguments.length > 1) for (var r = 1; r < arguments.length; r++) t[r - 1] = arguments[r];
        De.push(new cs(e, t)), De.length === 1 && !Dt && ss(ls);
      };
      function cs(e, t) {
        this.fun = e, this.array = t;
      }
      __name(cs, "cs");
      cs.prototype.run = function() {
        this.fun.apply(null, this.array);
      };
      H.title = "browser";
      H.browser = true;
      H.env = {};
      H.argv = [];
      H.version = "";
      H.versions = {};
      function Me() {
      }
      __name(Me, "Me");
      H.on = Me;
      H.addListener = Me;
      H.once = Me;
      H.off = Me;
      H.removeListener = Me;
      H.removeAllListeners = Me;
      H.emit = Me;
      H.prependListener = Me;
      H.prependOnceListener = Me;
      H.listeners = function(e) {
        return [];
      };
      H.binding = function(e) {
        throw new Error("process.binding is not supported");
      };
      H.cwd = function() {
        return "/";
      };
      H.chdir = function(e) {
        throw new Error("process.chdir is not supported");
      };
      H.umask = function() {
        return 0;
      };
    });
    Ve = L((rw, fs) => {
      "use strict";
      _();
      var t0 = ((e, t, r, n) => {
        if (t in e && e[t] === true) {
          let i;
          for (let o of r) if (o in e && (i = e[o], n(i))) return i;
        }
        return e;
      })(ds(), "__esModule", ["default", "process"], (e) => "nextTick" in e);
      fs.exports = t0;
    });
    $e = L((iw, Ts) => {
      "use strict";
      _();
      var { SymbolAsyncIterator: ps, SymbolIterator: hs, SymbolFor: ut } = F(), gs = ut("nodejs.stream.destroyed"), ys = ut("nodejs.stream.errored"), mi = ut("nodejs.stream.readable"), _i = ut("nodejs.stream.writable"), ms = ut("nodejs.stream.disturbed"), r0 = ut("nodejs.webstream.isClosedPromise"), n0 = ut("nodejs.webstream.controllerErrorFunction");
      function qr(e, t = false) {
        var r;
        return !!(e && typeof e.pipe == "function" && typeof e.on == "function" && (!t || typeof e.pause == "function" && typeof e.resume == "function") && (!e._writableState || ((r = e._readableState) === null || r === void 0 ? void 0 : r.readable) !== false) && (!e._writableState || e._readableState));
      }
      __name(qr, "qr");
      function jr(e) {
        var t;
        return !!(e && typeof e.write == "function" && typeof e.on == "function" && (!e._readableState || ((t = e._writableState) === null || t === void 0 ? void 0 : t.writable) !== false));
      }
      __name(jr, "jr");
      function i0(e) {
        return !!(e && typeof e.pipe == "function" && e._readableState && typeof e.on == "function" && typeof e.write == "function");
      }
      __name(i0, "i0");
      function Te(e) {
        return e && (e._readableState || e._writableState || typeof e.write == "function" && typeof e.on == "function" || typeof e.pipe == "function" && typeof e.on == "function");
      }
      __name(Te, "Te");
      function _s(e) {
        return !!(e && !Te(e) && typeof e.pipeThrough == "function" && typeof e.getReader == "function" && typeof e.cancel == "function");
      }
      __name(_s, "_s");
      function ws(e) {
        return !!(e && !Te(e) && typeof e.getWriter == "function" && typeof e.abort == "function");
      }
      __name(ws, "ws");
      function bs(e) {
        return !!(e && !Te(e) && typeof e.readable == "object" && typeof e.writable == "object");
      }
      __name(bs, "bs");
      function o0(e) {
        return _s(e) || ws(e) || bs(e);
      }
      __name(o0, "o0");
      function a0(e, t) {
        return e == null ? false : t === true ? typeof e[ps] == "function" : t === false ? typeof e[hs] == "function" : typeof e[ps] == "function" || typeof e[hs] == "function";
      }
      __name(a0, "a0");
      function Hr(e) {
        if (!Te(e)) return null;
        let t = e._writableState, r = e._readableState, n = t || r;
        return !!(e.destroyed || e[gs] || n != null && n.destroyed);
      }
      __name(Hr, "Hr");
      function xs(e) {
        if (!jr(e)) return null;
        if (e.writableEnded === true) return true;
        let t = e._writableState;
        return t != null && t.errored ? false : typeof t?.ended != "boolean" ? null : t.ended;
      }
      __name(xs, "xs");
      function s0(e, t) {
        if (!jr(e)) return null;
        if (e.writableFinished === true) return true;
        let r = e._writableState;
        return r != null && r.errored ? false : typeof r?.finished != "boolean" ? null : !!(r.finished || t === false && r.ended === true && r.length === 0);
      }
      __name(s0, "s0");
      function l0(e) {
        if (!qr(e)) return null;
        if (e.readableEnded === true) return true;
        let t = e._readableState;
        return !t || t.errored ? false : typeof t?.ended != "boolean" ? null : t.ended;
      }
      __name(l0, "l0");
      function Ss(e, t) {
        if (!qr(e)) return null;
        let r = e._readableState;
        return r != null && r.errored ? false : typeof r?.endEmitted != "boolean" ? null : !!(r.endEmitted || t === false && r.ended === true && r.length === 0);
      }
      __name(Ss, "Ss");
      function Es(e) {
        return e && e[mi] != null ? e[mi] : typeof e?.readable != "boolean" ? null : Hr(e) ? false : qr(e) && e.readable && !Ss(e);
      }
      __name(Es, "Es");
      function As(e) {
        return e && e[_i] != null ? e[_i] : typeof e?.writable != "boolean" ? null : Hr(e) ? false : jr(e) && e.writable && !xs(e);
      }
      __name(As, "As");
      function c0(e, t) {
        return Te(e) ? Hr(e) ? true : !(t?.readable !== false && Es(e) || t?.writable !== false && As(e)) : null;
      }
      __name(c0, "c0");
      function u0(e) {
        var t, r;
        return Te(e) ? e.writableErrored ? e.writableErrored : (t = (r = e._writableState) === null || r === void 0 ? void 0 : r.errored) !== null && t !== void 0 ? t : null : null;
      }
      __name(u0, "u0");
      function d0(e) {
        var t, r;
        return Te(e) ? e.readableErrored ? e.readableErrored : (t = (r = e._readableState) === null || r === void 0 ? void 0 : r.errored) !== null && t !== void 0 ? t : null : null;
      }
      __name(d0, "d0");
      function f0(e) {
        if (!Te(e)) return null;
        if (typeof e.closed == "boolean") return e.closed;
        let t = e._writableState, r = e._readableState;
        return typeof t?.closed == "boolean" || typeof r?.closed == "boolean" ? t?.closed || r?.closed : typeof e._closed == "boolean" && Rs(e) ? e._closed : null;
      }
      __name(f0, "f0");
      function Rs(e) {
        return typeof e._closed == "boolean" && typeof e._defaultKeepAlive == "boolean" && typeof e._removedConnection == "boolean" && typeof e._removedContLen == "boolean";
      }
      __name(Rs, "Rs");
      function ks(e) {
        return typeof e._sent100 == "boolean" && Rs(e);
      }
      __name(ks, "ks");
      function p0(e) {
        var t;
        return typeof e._consuming == "boolean" && typeof e._dumped == "boolean" && ((t = e.req) === null || t === void 0 ? void 0 : t.upgradeOrConnect) === void 0;
      }
      __name(p0, "p0");
      function h0(e) {
        if (!Te(e)) return null;
        let t = e._writableState, r = e._readableState, n = t || r;
        return !n && ks(e) || !!(n && n.autoDestroy && n.emitClose && n.closed === false);
      }
      __name(h0, "h0");
      function g0(e) {
        var t;
        return !!(e && ((t = e[ms]) !== null && t !== void 0 ? t : e.readableDidRead || e.readableAborted));
      }
      __name(g0, "g0");
      function y0(e) {
        var t, r, n, i, o, a, s, l, u, c;
        return !!(e && ((t = (r = (n = (i = (o = (a = e[ys]) !== null && a !== void 0 ? a : e.readableErrored) !== null && o !== void 0 ? o : e.writableErrored) !== null && i !== void 0 ? i : (s = e._readableState) === null || s === void 0 ? void 0 : s.errorEmitted) !== null && n !== void 0 ? n : (l = e._writableState) === null || l === void 0 ? void 0 : l.errorEmitted) !== null && r !== void 0 ? r : (u = e._readableState) === null || u === void 0 ? void 0 : u.errored) !== null && t !== void 0 ? t : !((c = e._writableState) === null || c === void 0) && c.errored));
      }
      __name(y0, "y0");
      Ts.exports = { isDestroyed: Hr, kIsDestroyed: gs, isDisturbed: g0, kIsDisturbed: ms, isErrored: y0, kIsErrored: ys, isReadable: Es, kIsReadable: mi, kIsClosedPromise: r0, kControllerErrorFunction: n0, kIsWritable: _i, isClosed: f0, isDuplexNodeStream: i0, isFinished: c0, isIterable: a0, isReadableNodeStream: qr, isReadableStream: _s, isReadableEnded: l0, isReadableFinished: Ss, isReadableErrored: d0, isNodeStream: Te, isWebStream: o0, isWritable: As, isWritableNodeStream: jr, isWritableStream: ws, isWritableEnded: xs, isWritableFinished: s0, isWritableErrored: u0, isServerRequest: p0, isServerResponse: ks, willEmitClose: h0, isTransformStream: bs };
    });
    Be = L((aw, Ei) => {
      "use strict";
      _();
      var Ge = Ve(), { AbortError: Ds, codes: m0 } = Z(), { ERR_INVALID_ARG_TYPE: _0, ERR_STREAM_PREMATURE_CLOSE: $s } = m0, { kEmptyObject: bi, once: xi } = ne(), { validateAbortSignal: w0, validateFunction: b0, validateObject: x0, validateBoolean: S0 } = Nt(), { Promise: E0, PromisePrototypeThen: A0, SymbolDispose: Ms } = F(), { isClosed: R0, isReadable: vs, isReadableNodeStream: wi, isReadableStream: k0, isReadableFinished: Is, isReadableErrored: Cs, isWritable: Os, isWritableNodeStream: Ls, isWritableStream: T0, isWritableFinished: Ps, isWritableErrored: Ns, isNodeStream: $0, willEmitClose: v0, kIsClosedPromise: I0 } = $e(), Mt;
      function C0(e) {
        return e.setHeader && typeof e.abort == "function";
      }
      __name(C0, "C0");
      var Si = /* @__PURE__ */ __name(() => {
      }, "Si");
      function Bs(e, t, r) {
        var n, i;
        if (arguments.length === 2 ? (r = t, t = bi) : t == null ? t = bi : x0(t, "options"), b0(r, "callback"), w0(t.signal, "options.signal"), r = xi(r), k0(e) || T0(e)) return O0(e, t, r);
        if (!$0(e)) throw new _0("stream", ["ReadableStream", "WritableStream", "Stream"], e);
        let o = (n = t.readable) !== null && n !== void 0 ? n : wi(e), a = (i = t.writable) !== null && i !== void 0 ? i : Ls(e), s = e._writableState, l = e._readableState, u = /* @__PURE__ */ __name(() => {
          e.writable || h();
        }, "u"), c = v0(e) && wi(e) === o && Ls(e) === a, d = Ps(e, false), h = /* @__PURE__ */ __name(() => {
          d = true, e.destroyed && (c = false), !(c && (!e.readable || o)) && (!o || p) && r.call(e);
        }, "h"), p = Is(e, false), w = /* @__PURE__ */ __name(() => {
          p = true, e.destroyed && (c = false), !(c && (!e.writable || a)) && (!a || d) && r.call(e);
        }, "w"), f = /* @__PURE__ */ __name((T) => {
          r.call(e, T);
        }, "f"), x = R0(e), S = /* @__PURE__ */ __name(() => {
          x = true;
          let T = Ns(e) || Cs(e);
          if (T && typeof T != "boolean") return r.call(e, T);
          if (o && !p && wi(e, true) && !Is(e, false)) return r.call(e, new $s());
          if (a && !d && !Ps(e, false)) return r.call(e, new $s());
          r.call(e);
        }, "S"), R = /* @__PURE__ */ __name(() => {
          x = true;
          let T = Ns(e) || Cs(e);
          if (T && typeof T != "boolean") return r.call(e, T);
          r.call(e);
        }, "R"), k = /* @__PURE__ */ __name(() => {
          e.req.on("finish", h);
        }, "k");
        C0(e) ? (e.on("complete", h), c || e.on("abort", S), e.req ? k() : e.on("request", k)) : a && !s && (e.on("end", u), e.on("close", u)), !c && typeof e.aborted == "boolean" && e.on("aborted", S), e.on("end", w), e.on("finish", h), t.error !== false && e.on("error", f), e.on("close", S), x ? Ge.nextTick(S) : s != null && s.errorEmitted || l != null && l.errorEmitted ? c || Ge.nextTick(R) : (!o && (!c || vs(e)) && (d || Os(e) === false) || !a && (!c || Os(e)) && (p || vs(e) === false) || l && e.req && e.aborted) && Ge.nextTick(R);
        let v = /* @__PURE__ */ __name(() => {
          r = Si, e.removeListener("aborted", S), e.removeListener("complete", h), e.removeListener("abort", S), e.removeListener("request", k), e.req && e.req.removeListener("finish", h), e.removeListener("end", u), e.removeListener("close", u), e.removeListener("finish", h), e.removeListener("end", w), e.removeListener("error", f), e.removeListener("close", S);
        }, "v");
        if (t.signal && !x) {
          let T = /* @__PURE__ */ __name(() => {
            let E = r;
            v(), E.call(e, new Ds(void 0, { cause: t.signal.reason }));
          }, "T");
          if (t.signal.aborted) Ge.nextTick(T);
          else {
            Mt = Mt || ne().addAbortListener;
            let E = Mt(t.signal, T), O = r;
            r = xi((...re) => {
              E[Ms](), O.apply(e, re);
            });
          }
        }
        return v;
      }
      __name(Bs, "Bs");
      function O0(e, t, r) {
        let n = false, i = Si;
        if (t.signal) if (i = /* @__PURE__ */ __name(() => {
          n = true, r.call(e, new Ds(void 0, { cause: t.signal.reason }));
        }, "i"), t.signal.aborted) Ge.nextTick(i);
        else {
          Mt = Mt || ne().addAbortListener;
          let a = Mt(t.signal, i), s = r;
          r = xi((...l) => {
            a[Ms](), s.apply(e, l);
          });
        }
        let o = /* @__PURE__ */ __name((...a) => {
          n || Ge.nextTick(() => r.apply(e, a));
        }, "o");
        return A0(e[I0].promise, o, o), Si;
      }
      __name(O0, "O0");
      function L0(e, t) {
        var r;
        let n = false;
        return t === null && (t = bi), (r = t) !== null && r !== void 0 && r.cleanup && (S0(t.cleanup, "cleanup"), n = t.cleanup), new E0((i, o) => {
          let a = Bs(e, t, (s) => {
            n && a(), s ? o(s) : i();
          });
        });
      }
      __name(L0, "L0");
      Ei.exports = Bs;
      Ei.exports.finished = L0;
    });
    dt = L((lw, Gs) => {
      "use strict";
      _();
      var ve = Ve(), { aggregateTwoErrors: P0, codes: { ERR_MULTIPLE_CALLBACK: N0 }, AbortError: D0 } = Z(), { Symbol: qs } = F(), { kIsDestroyed: M0, isDestroyed: B0, isFinished: U0, isServerRequest: F0 } = $e(), js = qs("kDestroy"), Ai = qs("kConstruct");
      function Hs(e, t, r) {
        e && (e.stack, t && !t.errored && (t.errored = e), r && !r.errored && (r.errored = e));
      }
      __name(Hs, "Hs");
      function q0(e, t) {
        let r = this._readableState, n = this._writableState, i = n || r;
        return n != null && n.destroyed || r != null && r.destroyed ? (typeof t == "function" && t(), this) : (Hs(e, n, r), n && (n.destroyed = true), r && (r.destroyed = true), i.constructed ? Us(this, e, t) : this.once(js, function(o) {
          Us(this, P0(o, e), t);
        }), this);
      }
      __name(q0, "q0");
      function Us(e, t, r) {
        let n = false;
        function i(o) {
          if (n) return;
          n = true;
          let a = e._readableState, s = e._writableState;
          Hs(o, s, a), s && (s.closed = true), a && (a.closed = true), typeof r == "function" && r(o), o ? ve.nextTick(j0, e, o) : ve.nextTick(Ys, e);
        }
        __name(i, "i");
        try {
          e._destroy(t || null, i);
        } catch (o) {
          i(o);
        }
      }
      __name(Us, "Us");
      function j0(e, t) {
        Ri(e, t), Ys(e);
      }
      __name(j0, "j0");
      function Ys(e) {
        let t = e._readableState, r = e._writableState;
        r && (r.closeEmitted = true), t && (t.closeEmitted = true), (r != null && r.emitClose || t != null && t.emitClose) && e.emit("close");
      }
      __name(Ys, "Ys");
      function Ri(e, t) {
        let r = e._readableState, n = e._writableState;
        n != null && n.errorEmitted || r != null && r.errorEmitted || (n && (n.errorEmitted = true), r && (r.errorEmitted = true), e.emit("error", t));
      }
      __name(Ri, "Ri");
      function H0() {
        let e = this._readableState, t = this._writableState;
        e && (e.constructed = true, e.closed = false, e.closeEmitted = false, e.destroyed = false, e.errored = null, e.errorEmitted = false, e.reading = false, e.ended = e.readable === false, e.endEmitted = e.readable === false), t && (t.constructed = true, t.destroyed = false, t.closed = false, t.closeEmitted = false, t.errored = null, t.errorEmitted = false, t.finalCalled = false, t.prefinished = false, t.ended = t.writable === false, t.ending = t.writable === false, t.finished = t.writable === false);
      }
      __name(H0, "H0");
      function ki(e, t, r) {
        let n = e._readableState, i = e._writableState;
        if (i != null && i.destroyed || n != null && n.destroyed) return this;
        n != null && n.autoDestroy || i != null && i.autoDestroy ? e.destroy(t) : t && (t.stack, i && !i.errored && (i.errored = t), n && !n.errored && (n.errored = t), r ? ve.nextTick(Ri, e, t) : Ri(e, t));
      }
      __name(ki, "ki");
      function Y0(e, t) {
        if (typeof e._construct != "function") return;
        let r = e._readableState, n = e._writableState;
        r && (r.constructed = false), n && (n.constructed = false), e.once(Ai, t), !(e.listenerCount(Ai) > 1) && ve.nextTick(V0, e);
      }
      __name(Y0, "Y0");
      function V0(e) {
        let t = false;
        function r(n) {
          if (t) {
            ki(e, n ?? new N0());
            return;
          }
          t = true;
          let i = e._readableState, o = e._writableState, a = o || i;
          i && (i.constructed = true), o && (o.constructed = true), a.destroyed ? e.emit(js, n) : n ? ki(e, n, true) : ve.nextTick(G0, e);
        }
        __name(r, "r");
        try {
          e._construct((n) => {
            ve.nextTick(r, n);
          });
        } catch (n) {
          ve.nextTick(r, n);
        }
      }
      __name(V0, "V0");
      function G0(e) {
        e.emit(Ai);
      }
      __name(G0, "G0");
      function Fs(e) {
        return e?.setHeader && typeof e.abort == "function";
      }
      __name(Fs, "Fs");
      function Vs(e) {
        e.emit("close");
      }
      __name(Vs, "Vs");
      function z0(e, t) {
        e.emit("error", t), ve.nextTick(Vs, e);
      }
      __name(z0, "z0");
      function K0(e, t) {
        !e || B0(e) || (!t && !U0(e) && (t = new D0()), F0(e) ? (e.socket = null, e.destroy(t)) : Fs(e) ? e.abort() : Fs(e.req) ? e.req.abort() : typeof e.destroy == "function" ? e.destroy(t) : typeof e.close == "function" ? e.close() : t ? ve.nextTick(z0, e, t) : ve.nextTick(Vs, e), e.destroyed || (e[M0] = true));
      }
      __name(K0, "K0");
      Gs.exports = { construct: Y0, destroyer: K0, destroy: q0, undestroy: H0, errorOrDestroy: ki };
    });
    Vr = L((uw, Ks) => {
      "use strict";
      _();
      var { ArrayIsArray: W0, ObjectSetPrototypeOf: zs } = F(), { EventEmitter: $i } = Lt();
      function Yr(e) {
        $i.call(this, e);
      }
      __name(Yr, "Yr");
      zs(Yr.prototype, $i.prototype);
      zs(Yr, $i);
      Yr.prototype.pipe = function(e, t) {
        let r = this;
        function n(c) {
          e.writable && e.write(c) === false && r.pause && r.pause();
        }
        __name(n, "n");
        r.on("data", n);
        function i() {
          r.readable && r.resume && r.resume();
        }
        __name(i, "i");
        e.on("drain", i), !e._isStdio && (!t || t.end !== false) && (r.on("end", a), r.on("close", s));
        let o = false;
        function a() {
          o || (o = true, e.end());
        }
        __name(a, "a");
        function s() {
          o || (o = true, typeof e.destroy == "function" && e.destroy());
        }
        __name(s, "s");
        function l(c) {
          var d;
          u(), ((d = this.listenerCount) === null || d === void 0 ? void 0 : d.call(this, "error")) === 0 && this.emit("error", c);
        }
        __name(l, "l");
        Ti(r, "error", l), Ti(e, "error", l);
        function u() {
          r.removeListener("data", n), e.removeListener("drain", i), r.removeListener("end", a), r.removeListener("close", s), r.removeListener("error", l), e.removeListener("error", l), r.removeListener("end", u), r.removeListener("close", u), e.removeListener("close", u);
        }
        __name(u, "u");
        return r.on("end", u), r.on("close", u), e.on("close", u), e.emit("pipe", r), e;
      };
      function Ti(e, t, r) {
        if (typeof e.prependListener == "function") return e.prependListener(t, r);
        !e._events || !e._events[t] ? e.on(t, r) : W0(e._events[t]) ? e._events[t].unshift(r) : e._events[t] = [r, e._events[t]];
      }
      __name(Ti, "Ti");
      Ks.exports = { Stream: Yr, prependListener: Ti };
    });
    tr = L((fw, Gr) => {
      "use strict";
      _();
      var { SymbolDispose: J0 } = F(), { AbortError: Ws, codes: X0 } = Z(), { isNodeStream: Js, isWebStream: Z0, kControllerErrorFunction: Q0 } = $e(), eh = Be(), { ERR_INVALID_ARG_TYPE: Xs } = X0, vi, th = /* @__PURE__ */ __name((e, t) => {
        if (typeof e != "object" || !("aborted" in e)) throw new Xs(t, "AbortSignal", e);
      }, "th");
      Gr.exports.addAbortSignal = function(t, r) {
        if (th(t, "signal"), !Js(r) && !Z0(r)) throw new Xs("stream", ["ReadableStream", "WritableStream", "Stream"], r);
        return Gr.exports.addAbortSignalNoValidate(t, r);
      };
      Gr.exports.addAbortSignalNoValidate = function(e, t) {
        if (typeof e != "object" || !("aborted" in e)) return t;
        let r = Js(t) ? () => {
          t.destroy(new Ws(void 0, { cause: e.reason }));
        } : () => {
          t[Q0](new Ws(void 0, { cause: e.reason }));
        };
        if (e.aborted) r();
        else {
          vi = vi || ne().addAbortListener;
          let n = vi(e, r);
          eh(t, n[J0]);
        }
        return t;
      };
    });
    el = L((gw, Qs) => {
      "use strict";
      _();
      var { StringPrototypeSlice: Zs, SymbolIterator: rh, TypedArrayPrototypeSet: zr, Uint8Array: nh } = F(), { Buffer: Ii } = fe(), { inspect: ih } = ne();
      Qs.exports = class {
        constructor() {
          this.head = null, this.tail = null, this.length = 0;
        }
        push(t) {
          let r = { data: t, next: null };
          this.length > 0 ? this.tail.next = r : this.head = r, this.tail = r, ++this.length;
        }
        unshift(t) {
          let r = { data: t, next: this.head };
          this.length === 0 && (this.tail = r), this.head = r, ++this.length;
        }
        shift() {
          if (this.length === 0) return;
          let t = this.head.data;
          return this.length === 1 ? this.head = this.tail = null : this.head = this.head.next, --this.length, t;
        }
        clear() {
          this.head = this.tail = null, this.length = 0;
        }
        join(t) {
          if (this.length === 0) return "";
          let r = this.head, n = "" + r.data;
          for (; (r = r.next) !== null; ) n += t + r.data;
          return n;
        }
        concat(t) {
          if (this.length === 0) return Ii.alloc(0);
          let r = Ii.allocUnsafe(t >>> 0), n = this.head, i = 0;
          for (; n; ) zr(r, n.data, i), i += n.data.length, n = n.next;
          return r;
        }
        consume(t, r) {
          let n = this.head.data;
          if (t < n.length) {
            let i = n.slice(0, t);
            return this.head.data = n.slice(t), i;
          }
          return t === n.length ? this.shift() : r ? this._getString(t) : this._getBuffer(t);
        }
        first() {
          return this.head.data;
        }
        *[rh]() {
          for (let t = this.head; t; t = t.next) yield t.data;
        }
        _getString(t) {
          let r = "", n = this.head, i = 0;
          do {
            let o = n.data;
            if (t > o.length) r += o, t -= o.length;
            else {
              t === o.length ? (r += o, ++i, n.next ? this.head = n.next : this.head = this.tail = null) : (r += Zs(o, 0, t), this.head = n, n.data = Zs(o, t));
              break;
            }
            ++i;
          } while ((n = n.next) !== null);
          return this.length -= i, r;
        }
        _getBuffer(t) {
          let r = Ii.allocUnsafe(t), n = t, i = this.head, o = 0;
          do {
            let a = i.data;
            if (t > a.length) zr(r, a, n - t), t -= a.length;
            else {
              t === a.length ? (zr(r, a, n - t), ++o, i.next ? this.head = i.next : this.head = this.tail = null) : (zr(r, new nh(a.buffer, a.byteOffset, t), n - t), this.head = i, i.data = a.slice(t));
              break;
            }
            ++o;
          } while ((i = i.next) !== null);
          return this.length -= o, r;
        }
        [/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")](t, r) {
          return ih(this, { ...r, depth: 0, customInspect: false });
        }
      };
    });
    rr = L((mw, il) => {
      "use strict";
      _();
      var { MathFloor: oh, NumberIsInteger: ah } = F(), { validateInteger: sh } = Nt(), { ERR_INVALID_ARG_VALUE: lh } = Z().codes, tl = 16 * 1024, rl = 16;
      function ch(e, t, r) {
        return e.highWaterMark != null ? e.highWaterMark : t ? e[r] : null;
      }
      __name(ch, "ch");
      function nl(e) {
        return e ? rl : tl;
      }
      __name(nl, "nl");
      function uh(e, t) {
        sh(t, "value", 0), e ? rl = t : tl = t;
      }
      __name(uh, "uh");
      function dh(e, t, r, n) {
        let i = ch(t, n, r);
        if (i != null) {
          if (!ah(i) || i < 0) {
            let o = n ? `options.${r}` : "options.highWaterMark";
            throw new lh(o, i);
          }
          return oh(i);
        }
        return nl(e.objectMode);
      }
      __name(dh, "dh");
      il.exports = { getHighWaterMark: dh, getDefaultHighWaterMark: nl, setDefaultHighWaterMark: uh };
    });
    sl = L((Ci, al) => {
      _();
      var Kr = fe(), Ie = Kr.Buffer;
      function ol(e, t) {
        for (var r in e) t[r] = e[r];
      }
      __name(ol, "ol");
      Ie.from && Ie.alloc && Ie.allocUnsafe && Ie.allocUnsafeSlow ? al.exports = Kr : (ol(Kr, Ci), Ci.Buffer = ft);
      function ft(e, t, r) {
        return Ie(e, t, r);
      }
      __name(ft, "ft");
      ft.prototype = Object.create(Ie.prototype);
      ol(Ie, ft);
      ft.from = function(e, t, r) {
        if (typeof e == "number") throw new TypeError("Argument must not be a number");
        return Ie(e, t, r);
      };
      ft.alloc = function(e, t, r) {
        if (typeof e != "number") throw new TypeError("Argument must be a number");
        var n = Ie(e);
        return t !== void 0 ? typeof r == "string" ? n.fill(t, r) : n.fill(t) : n.fill(0), n;
      };
      ft.allocUnsafe = function(e) {
        if (typeof e != "number") throw new TypeError("Argument must be a number");
        return Ie(e);
      };
      ft.allocUnsafeSlow = function(e) {
        if (typeof e != "number") throw new TypeError("Argument must be a number");
        return Kr.SlowBuffer(e);
      };
    });
    ul = L((cl) => {
      "use strict";
      _();
      var Li = sl().Buffer, ll = Li.isEncoding || function(e) {
        switch (e = "" + e, e && e.toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
          case "raw":
            return true;
          default:
            return false;
        }
      };
      function fh(e) {
        if (!e) return "utf8";
        for (var t; ; ) switch (e) {
          case "utf8":
          case "utf-8":
            return "utf8";
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return "utf16le";
          case "latin1":
          case "binary":
            return "latin1";
          case "base64":
          case "ascii":
          case "hex":
            return e;
          default:
            if (t) return;
            e = ("" + e).toLowerCase(), t = true;
        }
      }
      __name(fh, "fh");
      function ph(e) {
        var t = fh(e);
        if (typeof t != "string" && (Li.isEncoding === ll || !ll(e))) throw new Error("Unknown encoding: " + e);
        return t || e;
      }
      __name(ph, "ph");
      cl.StringDecoder = nr;
      function nr(e) {
        this.encoding = ph(e);
        var t;
        switch (this.encoding) {
          case "utf16le":
            this.text = wh, this.end = bh, t = 4;
            break;
          case "utf8":
            this.fillLast = yh, t = 4;
            break;
          case "base64":
            this.text = xh, this.end = Sh, t = 3;
            break;
          default:
            this.write = Eh, this.end = Ah;
            return;
        }
        this.lastNeed = 0, this.lastTotal = 0, this.lastChar = Li.allocUnsafe(t);
      }
      __name(nr, "nr");
      nr.prototype.write = function(e) {
        if (e.length === 0) return "";
        var t, r;
        if (this.lastNeed) {
          if (t = this.fillLast(e), t === void 0) return "";
          r = this.lastNeed, this.lastNeed = 0;
        } else r = 0;
        return r < e.length ? t ? t + this.text(e, r) : this.text(e, r) : t || "";
      };
      nr.prototype.end = _h;
      nr.prototype.text = mh;
      nr.prototype.fillLast = function(e) {
        if (this.lastNeed <= e.length) return e.copy(this.lastChar, this.lastTotal - this.lastNeed, 0, this.lastNeed), this.lastChar.toString(this.encoding, 0, this.lastTotal);
        e.copy(this.lastChar, this.lastTotal - this.lastNeed, 0, e.length), this.lastNeed -= e.length;
      };
      function Oi(e) {
        return e <= 127 ? 0 : e >> 5 === 6 ? 2 : e >> 4 === 14 ? 3 : e >> 3 === 30 ? 4 : e >> 6 === 2 ? -1 : -2;
      }
      __name(Oi, "Oi");
      function hh(e, t, r) {
        var n = t.length - 1;
        if (n < r) return 0;
        var i = Oi(t[n]);
        return i >= 0 ? (i > 0 && (e.lastNeed = i - 1), i) : --n < r || i === -2 ? 0 : (i = Oi(t[n]), i >= 0 ? (i > 0 && (e.lastNeed = i - 2), i) : --n < r || i === -2 ? 0 : (i = Oi(t[n]), i >= 0 ? (i > 0 && (i === 2 ? i = 0 : e.lastNeed = i - 3), i) : 0));
      }
      __name(hh, "hh");
      function gh(e, t, r) {
        if ((t[0] & 192) !== 128) return e.lastNeed = 0, "\uFFFD";
        if (e.lastNeed > 1 && t.length > 1) {
          if ((t[1] & 192) !== 128) return e.lastNeed = 1, "\uFFFD";
          if (e.lastNeed > 2 && t.length > 2 && (t[2] & 192) !== 128) return e.lastNeed = 2, "\uFFFD";
        }
      }
      __name(gh, "gh");
      function yh(e) {
        var t = this.lastTotal - this.lastNeed, r = gh(this, e, t);
        if (r !== void 0) return r;
        if (this.lastNeed <= e.length) return e.copy(this.lastChar, t, 0, this.lastNeed), this.lastChar.toString(this.encoding, 0, this.lastTotal);
        e.copy(this.lastChar, t, 0, e.length), this.lastNeed -= e.length;
      }
      __name(yh, "yh");
      function mh(e, t) {
        var r = hh(this, e, t);
        if (!this.lastNeed) return e.toString("utf8", t);
        this.lastTotal = r;
        var n = e.length - (r - this.lastNeed);
        return e.copy(this.lastChar, 0, n), e.toString("utf8", t, n);
      }
      __name(mh, "mh");
      function _h(e) {
        var t = e && e.length ? this.write(e) : "";
        return this.lastNeed ? t + "\uFFFD" : t;
      }
      __name(_h, "_h");
      function wh(e, t) {
        if ((e.length - t) % 2 === 0) {
          var r = e.toString("utf16le", t);
          if (r) {
            var n = r.charCodeAt(r.length - 1);
            if (n >= 55296 && n <= 56319) return this.lastNeed = 2, this.lastTotal = 4, this.lastChar[0] = e[e.length - 2], this.lastChar[1] = e[e.length - 1], r.slice(0, -1);
          }
          return r;
        }
        return this.lastNeed = 1, this.lastTotal = 2, this.lastChar[0] = e[e.length - 1], e.toString("utf16le", t, e.length - 1);
      }
      __name(wh, "wh");
      function bh(e) {
        var t = e && e.length ? this.write(e) : "";
        if (this.lastNeed) {
          var r = this.lastTotal - this.lastNeed;
          return t + this.lastChar.toString("utf16le", 0, r);
        }
        return t;
      }
      __name(bh, "bh");
      function xh(e, t) {
        var r = (e.length - t) % 3;
        return r === 0 ? e.toString("base64", t) : (this.lastNeed = 3 - r, this.lastTotal = 3, r === 1 ? this.lastChar[0] = e[e.length - 1] : (this.lastChar[0] = e[e.length - 2], this.lastChar[1] = e[e.length - 1]), e.toString("base64", t, e.length - r));
      }
      __name(xh, "xh");
      function Sh(e) {
        var t = e && e.length ? this.write(e) : "";
        return this.lastNeed ? t + this.lastChar.toString("base64", 0, 3 - this.lastNeed) : t;
      }
      __name(Sh, "Sh");
      function Eh(e) {
        return e.toString(this.encoding);
      }
      __name(Eh, "Eh");
      function Ah(e) {
        return e && e.length ? this.write(e) : "";
      }
      __name(Ah, "Ah");
    });
    Pi = L((Sw, hl) => {
      "use strict";
      _();
      var dl = Ve(), { PromisePrototypeThen: Rh, SymbolAsyncIterator: fl, SymbolIterator: pl } = F(), { Buffer: kh } = fe(), { ERR_INVALID_ARG_TYPE: Th, ERR_STREAM_NULL_VALUES: $h } = Z().codes;
      function vh(e, t, r) {
        let n;
        if (typeof t == "string" || t instanceof kh) return new e({ objectMode: true, ...r, read() {
          this.push(t), this.push(null);
        } });
        let i;
        if (t && t[fl]) i = true, n = t[fl]();
        else if (t && t[pl]) i = false, n = t[pl]();
        else throw new Th("iterable", ["Iterable"], t);
        let o = new e({ objectMode: true, highWaterMark: 1, ...r }), a = false;
        o._read = function() {
          a || (a = true, l());
        }, o._destroy = function(u, c) {
          Rh(s(u), () => dl.nextTick(c, u), (d) => dl.nextTick(c, d || u));
        };
        async function s(u) {
          let c = u != null, d = typeof n.throw == "function";
          if (c && d) {
            let { value: h, done: p } = await n.throw(u);
            if (await h, p) return;
          }
          if (typeof n.return == "function") {
            let { value: h } = await n.return();
            await h;
          }
        }
        __name(s, "s");
        async function l() {
          for (; ; ) {
            try {
              let { value: u, done: c } = i ? await n.next() : n.next();
              if (c) o.push(null);
              else {
                let d = u && typeof u.then == "function" ? await u : u;
                if (d === null) throw a = false, new $h();
                if (o.push(d)) continue;
                a = false;
              }
            } catch (u) {
              o.destroy(u);
            }
            break;
          }
        }
        __name(l, "l");
        return o;
      }
      __name(vh, "vh");
      hl.exports = vh;
    });
    or = L((Aw, Ol) => {
      "use strict";
      _();
      var me = Ve(), { ArrayPrototypeIndexOf: Ih, NumberIsInteger: Ch, NumberIsNaN: Oh, NumberParseInt: Lh, ObjectDefineProperties: ji, ObjectKeys: Ph, ObjectSetPrototypeOf: ml, Promise: _l, SafeSet: Nh, SymbolAsyncDispose: Dh, SymbolAsyncIterator: Mh, Symbol: Bh } = F();
      Ol.exports = I;
      I.ReadableState = Zr;
      var { EventEmitter: Uh } = Lt(), { Stream: ze, prependListener: Fh } = Vr(), { Buffer: Ni } = fe(), { addAbortSignal: qh } = tr(), wl = Be(), C = ne().debuglog("stream", (e) => {
        C = e;
      }), jh = el(), Ft = dt(), { getHighWaterMark: Hh, getDefaultHighWaterMark: Yh } = rr(), { aggregateTwoErrors: gl, codes: { ERR_INVALID_ARG_TYPE: Vh, ERR_METHOD_NOT_IMPLEMENTED: Gh, ERR_OUT_OF_RANGE: zh, ERR_STREAM_PUSH_AFTER_EOF: Kh, ERR_STREAM_UNSHIFT_AFTER_END_EVENT: Wh }, AbortError: Jh } = Z(), { validateObject: Xh } = Nt(), pt = Bh("kPaused"), { StringDecoder: bl } = ul(), Zh = Pi();
      ml(I.prototype, ze.prototype);
      ml(I, ze);
      var Di = /* @__PURE__ */ __name(() => {
      }, "Di"), { errorOrDestroy: Bt } = Ft, Ut = 1, Qh = 2, xl = 4, ir = 8, Sl = 16, Wr = 32, Jr = 64, El = 128, eg = 256, tg = 512, rg = 1024, Fi = 2048, qi = 4096, ng = 8192, ig = 16384, og = 32768, Al = 65536, ag = 1 << 17, sg = 1 << 18;
      function V(e) {
        return { enumerable: false, get() {
          return (this.state & e) !== 0;
        }, set(t) {
          t ? this.state |= e : this.state &= ~e;
        } };
      }
      __name(V, "V");
      ji(Zr.prototype, { objectMode: V(Ut), ended: V(Qh), endEmitted: V(xl), reading: V(ir), constructed: V(Sl), sync: V(Wr), needReadable: V(Jr), emittedReadable: V(El), readableListening: V(eg), resumeScheduled: V(tg), errorEmitted: V(rg), emitClose: V(Fi), autoDestroy: V(qi), destroyed: V(ng), closed: V(ig), closeEmitted: V(og), multiAwaitDrain: V(Al), readingMore: V(ag), dataEmitted: V(sg) });
      function Zr(e, t, r) {
        typeof r != "boolean" && (r = t instanceof Ce()), this.state = Fi | qi | Sl | Wr, e && e.objectMode && (this.state |= Ut), r && e && e.readableObjectMode && (this.state |= Ut), this.highWaterMark = e ? Hh(this, e, "readableHighWaterMark", r) : Yh(false), this.buffer = new jh(), this.length = 0, this.pipes = [], this.flowing = null, this[pt] = null, e && e.emitClose === false && (this.state &= ~Fi), e && e.autoDestroy === false && (this.state &= ~qi), this.errored = null, this.defaultEncoding = e && e.defaultEncoding || "utf8", this.awaitDrainWriters = null, this.decoder = null, this.encoding = null, e && e.encoding && (this.decoder = new bl(e.encoding), this.encoding = e.encoding);
      }
      __name(Zr, "Zr");
      function I(e) {
        if (!(this instanceof I)) return new I(e);
        let t = this instanceof Ce();
        this._readableState = new Zr(e, this, t), e && (typeof e.read == "function" && (this._read = e.read), typeof e.destroy == "function" && (this._destroy = e.destroy), typeof e.construct == "function" && (this._construct = e.construct), e.signal && !t && qh(e.signal, this)), ze.call(this, e), Ft.construct(this, () => {
          this._readableState.needReadable && Xr(this, this._readableState);
        });
      }
      __name(I, "I");
      I.prototype.destroy = Ft.destroy;
      I.prototype._undestroy = Ft.undestroy;
      I.prototype._destroy = function(e, t) {
        t(e);
      };
      I.prototype[Uh.captureRejectionSymbol] = function(e) {
        this.destroy(e);
      };
      I.prototype[Dh] = function() {
        let e;
        return this.destroyed || (e = this.readableEnded ? null : new Jh(), this.destroy(e)), new _l((t, r) => wl(this, (n) => n && n !== e ? r(n) : t(null)));
      };
      I.prototype.push = function(e, t) {
        return Rl(this, e, t, false);
      };
      I.prototype.unshift = function(e, t) {
        return Rl(this, e, t, true);
      };
      function Rl(e, t, r, n) {
        C("readableAddChunk", t);
        let i = e._readableState, o;
        if ((i.state & Ut) === 0 && (typeof t == "string" ? (r = r || i.defaultEncoding, i.encoding !== r && (n && i.encoding ? t = Ni.from(t, r).toString(i.encoding) : (t = Ni.from(t, r), r = ""))) : t instanceof Ni ? r = "" : ze._isUint8Array(t) ? (t = ze._uint8ArrayToBuffer(t), r = "") : t != null && (o = new Vh("chunk", ["string", "Buffer", "Uint8Array"], t))), o) Bt(e, o);
        else if (t === null) i.state &= ~ir, ug(e, i);
        else if ((i.state & Ut) !== 0 || t && t.length > 0) if (n) if ((i.state & xl) !== 0) Bt(e, new Wh());
        else {
          if (i.destroyed || i.errored) return false;
          Mi(e, i, t, true);
        }
        else if (i.ended) Bt(e, new Kh());
        else {
          if (i.destroyed || i.errored) return false;
          i.state &= ~ir, i.decoder && !r ? (t = i.decoder.write(t), i.objectMode || t.length !== 0 ? Mi(e, i, t, false) : Xr(e, i)) : Mi(e, i, t, false);
        }
        else n || (i.state &= ~ir, Xr(e, i));
        return !i.ended && (i.length < i.highWaterMark || i.length === 0);
      }
      __name(Rl, "Rl");
      function Mi(e, t, r, n) {
        t.flowing && t.length === 0 && !t.sync && e.listenerCount("data") > 0 ? ((t.state & Al) !== 0 ? t.awaitDrainWriters.clear() : t.awaitDrainWriters = null, t.dataEmitted = true, e.emit("data", r)) : (t.length += t.objectMode ? 1 : r.length, n ? t.buffer.unshift(r) : t.buffer.push(r), (t.state & Jr) !== 0 && Qr(e)), Xr(e, t);
      }
      __name(Mi, "Mi");
      I.prototype.isPaused = function() {
        let e = this._readableState;
        return e[pt] === true || e.flowing === false;
      };
      I.prototype.setEncoding = function(e) {
        let t = new bl(e);
        this._readableState.decoder = t, this._readableState.encoding = this._readableState.decoder.encoding;
        let r = this._readableState.buffer, n = "";
        for (let i of r) n += t.write(i);
        return r.clear(), n !== "" && r.push(n), this._readableState.length = n.length, this;
      };
      var lg = 1073741824;
      function cg(e) {
        if (e > lg) throw new zh("size", "<= 1GiB", e);
        return e--, e |= e >>> 1, e |= e >>> 2, e |= e >>> 4, e |= e >>> 8, e |= e >>> 16, e++, e;
      }
      __name(cg, "cg");
      function yl(e, t) {
        return e <= 0 || t.length === 0 && t.ended ? 0 : (t.state & Ut) !== 0 ? 1 : Oh(e) ? t.flowing && t.length ? t.buffer.first().length : t.length : e <= t.length ? e : t.ended ? t.length : 0;
      }
      __name(yl, "yl");
      I.prototype.read = function(e) {
        C("read", e), e === void 0 ? e = NaN : Ch(e) || (e = Lh(e, 10));
        let t = this._readableState, r = e;
        if (e > t.highWaterMark && (t.highWaterMark = cg(e)), e !== 0 && (t.state &= ~El), e === 0 && t.needReadable && ((t.highWaterMark !== 0 ? t.length >= t.highWaterMark : t.length > 0) || t.ended)) return C("read: emitReadable", t.length, t.ended), t.length === 0 && t.ended ? Bi(this) : Qr(this), null;
        if (e = yl(e, t), e === 0 && t.ended) return t.length === 0 && Bi(this), null;
        let n = (t.state & Jr) !== 0;
        if (C("need readable", n), (t.length === 0 || t.length - e < t.highWaterMark) && (n = true, C("length less than watermark", n)), t.ended || t.reading || t.destroyed || t.errored || !t.constructed) n = false, C("reading, ended or constructing", n);
        else if (n) {
          C("do read"), t.state |= ir | Wr, t.length === 0 && (t.state |= Jr);
          try {
            this._read(t.highWaterMark);
          } catch (o) {
            Bt(this, o);
          }
          t.state &= ~Wr, t.reading || (e = yl(r, t));
        }
        let i;
        return e > 0 ? i = Il(e, t) : i = null, i === null ? (t.needReadable = t.length <= t.highWaterMark, e = 0) : (t.length -= e, t.multiAwaitDrain ? t.awaitDrainWriters.clear() : t.awaitDrainWriters = null), t.length === 0 && (t.ended || (t.needReadable = true), r !== e && t.ended && Bi(this)), i !== null && !t.errorEmitted && !t.closeEmitted && (t.dataEmitted = true, this.emit("data", i)), i;
      };
      function ug(e, t) {
        if (C("onEofChunk"), !t.ended) {
          if (t.decoder) {
            let r = t.decoder.end();
            r && r.length && (t.buffer.push(r), t.length += t.objectMode ? 1 : r.length);
          }
          t.ended = true, t.sync ? Qr(e) : (t.needReadable = false, t.emittedReadable = true, kl(e));
        }
      }
      __name(ug, "ug");
      function Qr(e) {
        let t = e._readableState;
        C("emitReadable", t.needReadable, t.emittedReadable), t.needReadable = false, t.emittedReadable || (C("emitReadable", t.flowing), t.emittedReadable = true, me.nextTick(kl, e));
      }
      __name(Qr, "Qr");
      function kl(e) {
        let t = e._readableState;
        C("emitReadable_", t.destroyed, t.length, t.ended), !t.destroyed && !t.errored && (t.length || t.ended) && (e.emit("readable"), t.emittedReadable = false), t.needReadable = !t.flowing && !t.ended && t.length <= t.highWaterMark, $l(e);
      }
      __name(kl, "kl");
      function Xr(e, t) {
        !t.readingMore && t.constructed && (t.readingMore = true, me.nextTick(dg, e, t));
      }
      __name(Xr, "Xr");
      function dg(e, t) {
        for (; !t.reading && !t.ended && (t.length < t.highWaterMark || t.flowing && t.length === 0); ) {
          let r = t.length;
          if (C("maybeReadMore read 0"), e.read(0), r === t.length) break;
        }
        t.readingMore = false;
      }
      __name(dg, "dg");
      I.prototype._read = function(e) {
        throw new Gh("_read()");
      };
      I.prototype.pipe = function(e, t) {
        let r = this, n = this._readableState;
        n.pipes.length === 1 && (n.multiAwaitDrain || (n.multiAwaitDrain = true, n.awaitDrainWriters = new Nh(n.awaitDrainWriters ? [n.awaitDrainWriters] : []))), n.pipes.push(e), C("pipe count=%d opts=%j", n.pipes.length, t);
        let o = (!t || t.end !== false) && e !== me.stdout && e !== me.stderr ? s : x;
        n.endEmitted ? me.nextTick(o) : r.once("end", o), e.on("unpipe", a);
        function a(S, R) {
          C("onunpipe"), S === r && R && R.hasUnpiped === false && (R.hasUnpiped = true, c());
        }
        __name(a, "a");
        function s() {
          C("onend"), e.end();
        }
        __name(s, "s");
        let l, u = false;
        function c() {
          C("cleanup"), e.removeListener("close", w), e.removeListener("finish", f), l && e.removeListener("drain", l), e.removeListener("error", p), e.removeListener("unpipe", a), r.removeListener("end", s), r.removeListener("end", x), r.removeListener("data", h), u = true, l && n.awaitDrainWriters && (!e._writableState || e._writableState.needDrain) && l();
        }
        __name(c, "c");
        function d() {
          u || (n.pipes.length === 1 && n.pipes[0] === e ? (C("false write response, pause", 0), n.awaitDrainWriters = e, n.multiAwaitDrain = false) : n.pipes.length > 1 && n.pipes.includes(e) && (C("false write response, pause", n.awaitDrainWriters.size), n.awaitDrainWriters.add(e)), r.pause()), l || (l = fg(r, e), e.on("drain", l));
        }
        __name(d, "d");
        r.on("data", h);
        function h(S) {
          C("ondata");
          let R = e.write(S);
          C("dest.write", R), R === false && d();
        }
        __name(h, "h");
        function p(S) {
          if (C("onerror", S), x(), e.removeListener("error", p), e.listenerCount("error") === 0) {
            let R = e._writableState || e._readableState;
            R && !R.errorEmitted ? Bt(e, S) : e.emit("error", S);
          }
        }
        __name(p, "p");
        Fh(e, "error", p);
        function w() {
          e.removeListener("finish", f), x();
        }
        __name(w, "w");
        e.once("close", w);
        function f() {
          C("onfinish"), e.removeListener("close", w), x();
        }
        __name(f, "f");
        e.once("finish", f);
        function x() {
          C("unpipe"), r.unpipe(e);
        }
        __name(x, "x");
        return e.emit("pipe", r), e.writableNeedDrain === true ? d() : n.flowing || (C("pipe resume"), r.resume()), e;
      };
      function fg(e, t) {
        return function() {
          let n = e._readableState;
          n.awaitDrainWriters === t ? (C("pipeOnDrain", 1), n.awaitDrainWriters = null) : n.multiAwaitDrain && (C("pipeOnDrain", n.awaitDrainWriters.size), n.awaitDrainWriters.delete(t)), (!n.awaitDrainWriters || n.awaitDrainWriters.size === 0) && e.listenerCount("data") && e.resume();
        };
      }
      __name(fg, "fg");
      I.prototype.unpipe = function(e) {
        let t = this._readableState, r = { hasUnpiped: false };
        if (t.pipes.length === 0) return this;
        if (!e) {
          let i = t.pipes;
          t.pipes = [], this.pause();
          for (let o = 0; o < i.length; o++) i[o].emit("unpipe", this, { hasUnpiped: false });
          return this;
        }
        let n = Ih(t.pipes, e);
        return n === -1 ? this : (t.pipes.splice(n, 1), t.pipes.length === 0 && this.pause(), e.emit("unpipe", this, r), this);
      };
      I.prototype.on = function(e, t) {
        let r = ze.prototype.on.call(this, e, t), n = this._readableState;
        return e === "data" ? (n.readableListening = this.listenerCount("readable") > 0, n.flowing !== false && this.resume()) : e === "readable" && !n.endEmitted && !n.readableListening && (n.readableListening = n.needReadable = true, n.flowing = false, n.emittedReadable = false, C("on readable", n.length, n.reading), n.length ? Qr(this) : n.reading || me.nextTick(pg, this)), r;
      };
      I.prototype.addListener = I.prototype.on;
      I.prototype.removeListener = function(e, t) {
        let r = ze.prototype.removeListener.call(this, e, t);
        return e === "readable" && me.nextTick(Tl, this), r;
      };
      I.prototype.off = I.prototype.removeListener;
      I.prototype.removeAllListeners = function(e) {
        let t = ze.prototype.removeAllListeners.apply(this, arguments);
        return (e === "readable" || e === void 0) && me.nextTick(Tl, this), t;
      };
      function Tl(e) {
        let t = e._readableState;
        t.readableListening = e.listenerCount("readable") > 0, t.resumeScheduled && t[pt] === false ? t.flowing = true : e.listenerCount("data") > 0 ? e.resume() : t.readableListening || (t.flowing = null);
      }
      __name(Tl, "Tl");
      function pg(e) {
        C("readable nexttick read 0"), e.read(0);
      }
      __name(pg, "pg");
      I.prototype.resume = function() {
        let e = this._readableState;
        return e.flowing || (C("resume"), e.flowing = !e.readableListening, hg(this, e)), e[pt] = false, this;
      };
      function hg(e, t) {
        t.resumeScheduled || (t.resumeScheduled = true, me.nextTick(gg, e, t));
      }
      __name(hg, "hg");
      function gg(e, t) {
        C("resume", t.reading), t.reading || e.read(0), t.resumeScheduled = false, e.emit("resume"), $l(e), t.flowing && !t.reading && e.read(0);
      }
      __name(gg, "gg");
      I.prototype.pause = function() {
        return C("call pause flowing=%j", this._readableState.flowing), this._readableState.flowing !== false && (C("pause"), this._readableState.flowing = false, this.emit("pause")), this._readableState[pt] = true, this;
      };
      function $l(e) {
        let t = e._readableState;
        for (C("flow", t.flowing); t.flowing && e.read() !== null; ) ;
      }
      __name($l, "$l");
      I.prototype.wrap = function(e) {
        let t = false;
        e.on("data", (n) => {
          !this.push(n) && e.pause && (t = true, e.pause());
        }), e.on("end", () => {
          this.push(null);
        }), e.on("error", (n) => {
          Bt(this, n);
        }), e.on("close", () => {
          this.destroy();
        }), e.on("destroy", () => {
          this.destroy();
        }), this._read = () => {
          t && e.resume && (t = false, e.resume());
        };
        let r = Ph(e);
        for (let n = 1; n < r.length; n++) {
          let i = r[n];
          this[i] === void 0 && typeof e[i] == "function" && (this[i] = e[i].bind(e));
        }
        return this;
      };
      I.prototype[Mh] = function() {
        return vl(this);
      };
      I.prototype.iterator = function(e) {
        return e !== void 0 && Xh(e, "options"), vl(this, e);
      };
      function vl(e, t) {
        typeof e.read != "function" && (e = I.wrap(e, { objectMode: true }));
        let r = yg(e, t);
        return r.stream = e, r;
      }
      __name(vl, "vl");
      async function* yg(e, t) {
        let r = Di;
        function n(a) {
          this === e ? (r(), r = Di) : r = a;
        }
        __name(n, "n");
        e.on("readable", n);
        let i, o = wl(e, { writable: false }, (a) => {
          i = a ? gl(i, a) : null, r(), r = Di;
        });
        try {
          for (; ; ) {
            let a = e.destroyed ? null : e.read();
            if (a !== null) yield a;
            else {
              if (i) throw i;
              if (i === null) return;
              await new _l(n);
            }
          }
        } catch (a) {
          throw i = gl(i, a), i;
        } finally {
          (i || t?.destroyOnReturn !== false) && (i === void 0 || e._readableState.autoDestroy) ? Ft.destroyer(e, null) : (e.off("readable", n), o());
        }
      }
      __name(yg, "yg");
      ji(I.prototype, { readable: { __proto__: null, get() {
        let e = this._readableState;
        return !!e && e.readable !== false && !e.destroyed && !e.errorEmitted && !e.endEmitted;
      }, set(e) {
        this._readableState && (this._readableState.readable = !!e);
      } }, readableDidRead: { __proto__: null, enumerable: false, get: /* @__PURE__ */ __name(function() {
        return this._readableState.dataEmitted;
      }, "get") }, readableAborted: { __proto__: null, enumerable: false, get: /* @__PURE__ */ __name(function() {
        return !!(this._readableState.readable !== false && (this._readableState.destroyed || this._readableState.errored) && !this._readableState.endEmitted);
      }, "get") }, readableHighWaterMark: { __proto__: null, enumerable: false, get: /* @__PURE__ */ __name(function() {
        return this._readableState.highWaterMark;
      }, "get") }, readableBuffer: { __proto__: null, enumerable: false, get: /* @__PURE__ */ __name(function() {
        return this._readableState && this._readableState.buffer;
      }, "get") }, readableFlowing: { __proto__: null, enumerable: false, get: /* @__PURE__ */ __name(function() {
        return this._readableState.flowing;
      }, "get"), set: /* @__PURE__ */ __name(function(e) {
        this._readableState && (this._readableState.flowing = e);
      }, "set") }, readableLength: { __proto__: null, enumerable: false, get() {
        return this._readableState.length;
      } }, readableObjectMode: { __proto__: null, enumerable: false, get() {
        return this._readableState ? this._readableState.objectMode : false;
      } }, readableEncoding: { __proto__: null, enumerable: false, get() {
        return this._readableState ? this._readableState.encoding : null;
      } }, errored: { __proto__: null, enumerable: false, get() {
        return this._readableState ? this._readableState.errored : null;
      } }, closed: { __proto__: null, get() {
        return this._readableState ? this._readableState.closed : false;
      } }, destroyed: { __proto__: null, enumerable: false, get() {
        return this._readableState ? this._readableState.destroyed : false;
      }, set(e) {
        this._readableState && (this._readableState.destroyed = e);
      } }, readableEnded: { __proto__: null, enumerable: false, get() {
        return this._readableState ? this._readableState.endEmitted : false;
      } } });
      ji(Zr.prototype, { pipesCount: { __proto__: null, get() {
        return this.pipes.length;
      } }, paused: { __proto__: null, get() {
        return this[pt] !== false;
      }, set(e) {
        this[pt] = !!e;
      } } });
      I._fromList = Il;
      function Il(e, t) {
        if (t.length === 0) return null;
        let r;
        return t.objectMode ? r = t.buffer.shift() : !e || e >= t.length ? (t.decoder ? r = t.buffer.join("") : t.buffer.length === 1 ? r = t.buffer.first() : r = t.buffer.concat(t.length), t.buffer.clear()) : r = t.buffer.consume(e, t.decoder), r;
      }
      __name(Il, "Il");
      function Bi(e) {
        let t = e._readableState;
        C("endReadable", t.endEmitted), t.endEmitted || (t.ended = true, me.nextTick(mg, t, e));
      }
      __name(Bi, "Bi");
      function mg(e, t) {
        if (C("endReadableNT", e.endEmitted, e.length), !e.errored && !e.closeEmitted && !e.endEmitted && e.length === 0) {
          if (e.endEmitted = true, t.emit("end"), t.writable && t.allowHalfOpen === false) me.nextTick(_g, t);
          else if (e.autoDestroy) {
            let r = t._writableState;
            (!r || r.autoDestroy && (r.finished || r.writable === false)) && t.destroy();
          }
        }
      }
      __name(mg, "mg");
      function _g(e) {
        e.writable && !e.writableEnded && !e.destroyed && e.end();
      }
      __name(_g, "_g");
      I.from = function(e, t) {
        return Zh(I, e, t);
      };
      var Ui;
      function Cl() {
        return Ui === void 0 && (Ui = {}), Ui;
      }
      __name(Cl, "Cl");
      I.fromWeb = function(e, t) {
        return Cl().newStreamReadableFromReadableStream(e, t);
      };
      I.toWeb = function(e, t) {
        return Cl().newReadableStreamFromStreamReadable(e, t);
      };
      I.wrap = function(e, t) {
        var r, n;
        return new I({ objectMode: (r = (n = e.readableObjectMode) !== null && n !== void 0 ? n : e.objectMode) !== null && r !== void 0 ? r : true, ...t, destroy(i, o) {
          Ft.destroyer(e, i), o(i);
        } }).wrap(e);
      };
    });
    on = L((kw, Yl) => {
      "use strict";
      _();
      var ht = Ve(), { ArrayPrototypeSlice: Nl, Error: wg, FunctionPrototypeSymbolHasInstance: Dl, ObjectDefineProperty: Ml, ObjectDefineProperties: bg, ObjectSetPrototypeOf: Bl, StringPrototypeToLowerCase: xg, Symbol: Sg, SymbolHasInstance: Eg } = F();
      Yl.exports = q;
      q.WritableState = lr;
      var { EventEmitter: Ag } = Lt(), ar = Vr().Stream, { Buffer: en } = fe(), nn = dt(), { addAbortSignal: Rg } = tr(), { getHighWaterMark: kg, getDefaultHighWaterMark: Tg } = rr(), { ERR_INVALID_ARG_TYPE: $g, ERR_METHOD_NOT_IMPLEMENTED: vg, ERR_MULTIPLE_CALLBACK: Ul, ERR_STREAM_CANNOT_PIPE: Ig, ERR_STREAM_DESTROYED: sr, ERR_STREAM_ALREADY_FINISHED: Cg, ERR_STREAM_NULL_VALUES: Og, ERR_STREAM_WRITE_AFTER_END: Lg, ERR_UNKNOWN_ENCODING: Fl } = Z().codes, { errorOrDestroy: qt } = nn;
      Bl(q.prototype, ar.prototype);
      Bl(q, ar);
      function Vi() {
      }
      __name(Vi, "Vi");
      var jt = Sg("kOnFinished");
      function lr(e, t, r) {
        typeof r != "boolean" && (r = t instanceof Ce()), this.objectMode = !!(e && e.objectMode), r && (this.objectMode = this.objectMode || !!(e && e.writableObjectMode)), this.highWaterMark = e ? kg(this, e, "writableHighWaterMark", r) : Tg(false), this.finalCalled = false, this.needDrain = false, this.ending = false, this.ended = false, this.finished = false, this.destroyed = false;
        let n = !!(e && e.decodeStrings === false);
        this.decodeStrings = !n, this.defaultEncoding = e && e.defaultEncoding || "utf8", this.length = 0, this.writing = false, this.corked = 0, this.sync = true, this.bufferProcessing = false, this.onwrite = Ng.bind(void 0, t), this.writecb = null, this.writelen = 0, this.afterWriteTickInfo = null, rn(this), this.pendingcb = 0, this.constructed = true, this.prefinished = false, this.errorEmitted = false, this.emitClose = !e || e.emitClose !== false, this.autoDestroy = !e || e.autoDestroy !== false, this.errored = null, this.closed = false, this.closeEmitted = false, this[jt] = [];
      }
      __name(lr, "lr");
      function rn(e) {
        e.buffered = [], e.bufferedIndex = 0, e.allBuffers = true, e.allNoop = true;
      }
      __name(rn, "rn");
      lr.prototype.getBuffer = function() {
        return Nl(this.buffered, this.bufferedIndex);
      };
      Ml(lr.prototype, "bufferedRequestCount", { __proto__: null, get() {
        return this.buffered.length - this.bufferedIndex;
      } });
      function q(e) {
        let t = this instanceof Ce();
        if (!t && !Dl(q, this)) return new q(e);
        this._writableState = new lr(e, this, t), e && (typeof e.write == "function" && (this._write = e.write), typeof e.writev == "function" && (this._writev = e.writev), typeof e.destroy == "function" && (this._destroy = e.destroy), typeof e.final == "function" && (this._final = e.final), typeof e.construct == "function" && (this._construct = e.construct), e.signal && Rg(e.signal, this)), ar.call(this, e), nn.construct(this, () => {
          let r = this._writableState;
          r.writing || zi(this, r), Ki(this, r);
        });
      }
      __name(q, "q");
      Ml(q, Eg, { __proto__: null, value: /* @__PURE__ */ __name(function(e) {
        return Dl(this, e) ? true : this !== q ? false : e && e._writableState instanceof lr;
      }, "value") });
      q.prototype.pipe = function() {
        qt(this, new Ig());
      };
      function ql(e, t, r, n) {
        let i = e._writableState;
        if (typeof r == "function") n = r, r = i.defaultEncoding;
        else {
          if (!r) r = i.defaultEncoding;
          else if (r !== "buffer" && !en.isEncoding(r)) throw new Fl(r);
          typeof n != "function" && (n = Vi);
        }
        if (t === null) throw new Og();
        if (!i.objectMode) if (typeof t == "string") i.decodeStrings !== false && (t = en.from(t, r), r = "buffer");
        else if (t instanceof en) r = "buffer";
        else if (ar._isUint8Array(t)) t = ar._uint8ArrayToBuffer(t), r = "buffer";
        else throw new $g("chunk", ["string", "Buffer", "Uint8Array"], t);
        let o;
        return i.ending ? o = new Lg() : i.destroyed && (o = new sr("write")), o ? (ht.nextTick(n, o), qt(e, o, true), o) : (i.pendingcb++, Pg(e, i, t, r, n));
      }
      __name(ql, "ql");
      q.prototype.write = function(e, t, r) {
        return ql(this, e, t, r) === true;
      };
      q.prototype.cork = function() {
        this._writableState.corked++;
      };
      q.prototype.uncork = function() {
        let e = this._writableState;
        e.corked && (e.corked--, e.writing || zi(this, e));
      };
      q.prototype.setDefaultEncoding = function(t) {
        if (typeof t == "string" && (t = xg(t)), !en.isEncoding(t)) throw new Fl(t);
        return this._writableState.defaultEncoding = t, this;
      };
      function Pg(e, t, r, n, i) {
        let o = t.objectMode ? 1 : r.length;
        t.length += o;
        let a = t.length < t.highWaterMark;
        return a || (t.needDrain = true), t.writing || t.corked || t.errored || !t.constructed ? (t.buffered.push({ chunk: r, encoding: n, callback: i }), t.allBuffers && n !== "buffer" && (t.allBuffers = false), t.allNoop && i !== Vi && (t.allNoop = false)) : (t.writelen = o, t.writecb = i, t.writing = true, t.sync = true, e._write(r, n, t.onwrite), t.sync = false), a && !t.errored && !t.destroyed;
      }
      __name(Pg, "Pg");
      function Ll(e, t, r, n, i, o, a) {
        t.writelen = n, t.writecb = a, t.writing = true, t.sync = true, t.destroyed ? t.onwrite(new sr("write")) : r ? e._writev(i, t.onwrite) : e._write(i, o, t.onwrite), t.sync = false;
      }
      __name(Ll, "Ll");
      function Pl(e, t, r, n) {
        --t.pendingcb, n(r), Gi(t), qt(e, r);
      }
      __name(Pl, "Pl");
      function Ng(e, t) {
        let r = e._writableState, n = r.sync, i = r.writecb;
        if (typeof i != "function") {
          qt(e, new Ul());
          return;
        }
        r.writing = false, r.writecb = null, r.length -= r.writelen, r.writelen = 0, t ? (t.stack, r.errored || (r.errored = t), e._readableState && !e._readableState.errored && (e._readableState.errored = t), n ? ht.nextTick(Pl, e, r, t, i) : Pl(e, r, t, i)) : (r.buffered.length > r.bufferedIndex && zi(e, r), n ? r.afterWriteTickInfo !== null && r.afterWriteTickInfo.cb === i ? r.afterWriteTickInfo.count++ : (r.afterWriteTickInfo = { count: 1, cb: i, stream: e, state: r }, ht.nextTick(Dg, r.afterWriteTickInfo)) : jl(e, r, 1, i));
      }
      __name(Ng, "Ng");
      function Dg({ stream: e, state: t, count: r, cb: n }) {
        return t.afterWriteTickInfo = null, jl(e, t, r, n);
      }
      __name(Dg, "Dg");
      function jl(e, t, r, n) {
        for (!t.ending && !e.destroyed && t.length === 0 && t.needDrain && (t.needDrain = false, e.emit("drain")); r-- > 0; ) t.pendingcb--, n();
        t.destroyed && Gi(t), Ki(e, t);
      }
      __name(jl, "jl");
      function Gi(e) {
        if (e.writing) return;
        for (let i = e.bufferedIndex; i < e.buffered.length; ++i) {
          var t;
          let { chunk: o, callback: a } = e.buffered[i], s = e.objectMode ? 1 : o.length;
          e.length -= s, a((t = e.errored) !== null && t !== void 0 ? t : new sr("write"));
        }
        let r = e[jt].splice(0);
        for (let i = 0; i < r.length; i++) {
          var n;
          r[i]((n = e.errored) !== null && n !== void 0 ? n : new sr("end"));
        }
        rn(e);
      }
      __name(Gi, "Gi");
      function zi(e, t) {
        if (t.corked || t.bufferProcessing || t.destroyed || !t.constructed) return;
        let { buffered: r, bufferedIndex: n, objectMode: i } = t, o = r.length - n;
        if (!o) return;
        let a = n;
        if (t.bufferProcessing = true, o > 1 && e._writev) {
          t.pendingcb -= o - 1;
          let s = t.allNoop ? Vi : (u) => {
            for (let c = a; c < r.length; ++c) r[c].callback(u);
          }, l = t.allNoop && a === 0 ? r : Nl(r, a);
          l.allBuffers = t.allBuffers, Ll(e, t, true, t.length, l, "", s), rn(t);
        } else {
          do {
            let { chunk: s, encoding: l, callback: u } = r[a];
            r[a++] = null;
            let c = i ? 1 : s.length;
            Ll(e, t, false, c, s, l, u);
          } while (a < r.length && !t.writing);
          a === r.length ? rn(t) : a > 256 ? (r.splice(0, a), t.bufferedIndex = 0) : t.bufferedIndex = a;
        }
        t.bufferProcessing = false;
      }
      __name(zi, "zi");
      q.prototype._write = function(e, t, r) {
        if (this._writev) this._writev([{ chunk: e, encoding: t }], r);
        else throw new vg("_write()");
      };
      q.prototype._writev = null;
      q.prototype.end = function(e, t, r) {
        let n = this._writableState;
        typeof e == "function" ? (r = e, e = null, t = null) : typeof t == "function" && (r = t, t = null);
        let i;
        if (e != null) {
          let o = ql(this, e, t);
          o instanceof wg && (i = o);
        }
        return n.corked && (n.corked = 1, this.uncork()), i || (!n.errored && !n.ending ? (n.ending = true, Ki(this, n, true), n.ended = true) : n.finished ? i = new Cg("end") : n.destroyed && (i = new sr("end"))), typeof r == "function" && (i || n.finished ? ht.nextTick(r, i) : n[jt].push(r)), this;
      };
      function tn(e) {
        return e.ending && !e.destroyed && e.constructed && e.length === 0 && !e.errored && e.buffered.length === 0 && !e.finished && !e.writing && !e.errorEmitted && !e.closeEmitted;
      }
      __name(tn, "tn");
      function Mg(e, t) {
        let r = false;
        function n(i) {
          if (r) {
            qt(e, i ?? Ul());
            return;
          }
          if (r = true, t.pendingcb--, i) {
            let o = t[jt].splice(0);
            for (let a = 0; a < o.length; a++) o[a](i);
            qt(e, i, t.sync);
          } else tn(t) && (t.prefinished = true, e.emit("prefinish"), t.pendingcb++, ht.nextTick(Yi, e, t));
        }
        __name(n, "n");
        t.sync = true, t.pendingcb++;
        try {
          e._final(n);
        } catch (i) {
          n(i);
        }
        t.sync = false;
      }
      __name(Mg, "Mg");
      function Bg(e, t) {
        !t.prefinished && !t.finalCalled && (typeof e._final == "function" && !t.destroyed ? (t.finalCalled = true, Mg(e, t)) : (t.prefinished = true, e.emit("prefinish")));
      }
      __name(Bg, "Bg");
      function Ki(e, t, r) {
        tn(t) && (Bg(e, t), t.pendingcb === 0 && (r ? (t.pendingcb++, ht.nextTick((n, i) => {
          tn(i) ? Yi(n, i) : i.pendingcb--;
        }, e, t)) : tn(t) && (t.pendingcb++, Yi(e, t))));
      }
      __name(Ki, "Ki");
      function Yi(e, t) {
        t.pendingcb--, t.finished = true;
        let r = t[jt].splice(0);
        for (let n = 0; n < r.length; n++) r[n]();
        if (e.emit("finish"), t.autoDestroy) {
          let n = e._readableState;
          (!n || n.autoDestroy && (n.endEmitted || n.readable === false)) && e.destroy();
        }
      }
      __name(Yi, "Yi");
      bg(q.prototype, { closed: { __proto__: null, get() {
        return this._writableState ? this._writableState.closed : false;
      } }, destroyed: { __proto__: null, get() {
        return this._writableState ? this._writableState.destroyed : false;
      }, set(e) {
        this._writableState && (this._writableState.destroyed = e);
      } }, writable: { __proto__: null, get() {
        let e = this._writableState;
        return !!e && e.writable !== false && !e.destroyed && !e.errored && !e.ending && !e.ended;
      }, set(e) {
        this._writableState && (this._writableState.writable = !!e);
      } }, writableFinished: { __proto__: null, get() {
        return this._writableState ? this._writableState.finished : false;
      } }, writableObjectMode: { __proto__: null, get() {
        return this._writableState ? this._writableState.objectMode : false;
      } }, writableBuffer: { __proto__: null, get() {
        return this._writableState && this._writableState.getBuffer();
      } }, writableEnded: { __proto__: null, get() {
        return this._writableState ? this._writableState.ending : false;
      } }, writableNeedDrain: { __proto__: null, get() {
        let e = this._writableState;
        return e ? !e.destroyed && !e.ending && e.needDrain : false;
      } }, writableHighWaterMark: { __proto__: null, get() {
        return this._writableState && this._writableState.highWaterMark;
      } }, writableCorked: { __proto__: null, get() {
        return this._writableState ? this._writableState.corked : 0;
      } }, writableLength: { __proto__: null, get() {
        return this._writableState && this._writableState.length;
      } }, errored: { __proto__: null, enumerable: false, get() {
        return this._writableState ? this._writableState.errored : null;
      } }, writableAborted: { __proto__: null, enumerable: false, get: /* @__PURE__ */ __name(function() {
        return !!(this._writableState.writable !== false && (this._writableState.destroyed || this._writableState.errored) && !this._writableState.finished);
      }, "get") } });
      var Ug = nn.destroy;
      q.prototype.destroy = function(e, t) {
        let r = this._writableState;
        return !r.destroyed && (r.bufferedIndex < r.buffered.length || r[jt].length) && ht.nextTick(Gi, r), Ug.call(this, e, t), this;
      };
      q.prototype._undestroy = nn.undestroy;
      q.prototype._destroy = function(e, t) {
        t(e);
      };
      q.prototype[Ag.captureRejectionSymbol] = function(e) {
        this.destroy(e);
      };
      var Hi;
      function Hl() {
        return Hi === void 0 && (Hi = {}), Hi;
      }
      __name(Hl, "Hl");
      q.fromWeb = function(e, t) {
        return Hl().newStreamWritableFromWritableStream(e, t);
      };
      q.toWeb = function(e) {
        return Hl().newWritableStreamFromStreamWritable(e);
      };
    });
    oc = L(($w, ic) => {
      _();
      var Wi = Ve(), Fg = fe(), { isReadable: qg, isWritable: jg, isIterable: Vl, isNodeStream: Hg, isReadableNodeStream: Gl, isWritableNodeStream: zl, isDuplexNodeStream: Yg, isReadableStream: Kl, isWritableStream: Wl } = $e(), Jl = Be(), { AbortError: rc, codes: { ERR_INVALID_ARG_TYPE: Vg, ERR_INVALID_RETURN_VALUE: Xl } } = Z(), { destroyer: Yt } = dt(), Gg = Ce(), nc = or(), zg = on(), { createDeferredPromise: Zl } = ne(), Ql = Pi(), ec = globalThis.Blob || Fg.Blob, Kg = typeof ec < "u" ? function(t) {
        return t instanceof ec;
      } : function(t) {
        return false;
      }, Wg = globalThis.AbortController || Ct().AbortController, { FunctionPrototypeCall: tc } = F(), Ke = class extends Gg {
        static {
          __name(this, "Ke");
        }
        constructor(t) {
          super(t), t?.readable === false && (this._readableState.readable = false, this._readableState.ended = true, this._readableState.endEmitted = true), t?.writable === false && (this._writableState.writable = false, this._writableState.ending = true, this._writableState.ended = true, this._writableState.finished = true);
        }
      };
      ic.exports = /* @__PURE__ */ __name(function e(t, r) {
        if (Yg(t)) return t;
        if (Gl(t)) return Ht({ readable: t });
        if (zl(t)) return Ht({ writable: t });
        if (Hg(t)) return Ht({ writable: false, readable: false });
        if (Kl(t)) return Ht({ readable: nc.fromWeb(t) });
        if (Wl(t)) return Ht({ writable: zg.fromWeb(t) });
        if (typeof t == "function") {
          let { value: i, write: o, final: a, destroy: s } = Jg(t);
          if (Vl(i)) return Ql(Ke, i, { objectMode: true, write: o, final: a, destroy: s });
          let l = i?.then;
          if (typeof l == "function") {
            let u, c = tc(l, i, (d) => {
              if (d != null) throw new Xl("nully", "body", d);
            }, (d) => {
              Yt(u, d);
            });
            return u = new Ke({ objectMode: true, readable: false, write: o, final(d) {
              a(async () => {
                try {
                  await c, Wi.nextTick(d, null);
                } catch (h) {
                  Wi.nextTick(d, h);
                }
              });
            }, destroy: s });
          }
          throw new Xl("Iterable, AsyncIterable or AsyncFunction", r, i);
        }
        if (Kg(t)) return e(t.arrayBuffer());
        if (Vl(t)) return Ql(Ke, t, { objectMode: true, writable: false });
        if (Kl(t?.readable) && Wl(t?.writable)) return Ke.fromWeb(t);
        if (typeof t?.writable == "object" || typeof t?.readable == "object") {
          let i = t != null && t.readable ? Gl(t?.readable) ? t?.readable : e(t.readable) : void 0, o = t != null && t.writable ? zl(t?.writable) ? t?.writable : e(t.writable) : void 0;
          return Ht({ readable: i, writable: o });
        }
        let n = t?.then;
        if (typeof n == "function") {
          let i;
          return tc(n, t, (o) => {
            o != null && i.push(o), i.push(null);
          }, (o) => {
            Yt(i, o);
          }), i = new Ke({ objectMode: true, writable: false, read() {
          } });
        }
        throw new Vg(r, ["Blob", "ReadableStream", "WritableStream", "Stream", "Iterable", "AsyncIterable", "Function", "{ readable, writable } pair", "Promise"], t);
      }, "e");
      function Jg(e) {
        let { promise: t, resolve: r } = Zl(), n = new Wg(), i = n.signal;
        return { value: e((async function* () {
          for (; ; ) {
            let a = t;
            t = null;
            let { chunk: s, done: l, cb: u } = await a;
            if (Wi.nextTick(u), l) return;
            if (i.aborted) throw new rc(void 0, { cause: i.reason });
            ({ promise: t, resolve: r } = Zl()), yield s;
          }
        })(), { signal: i }), write(a, s, l) {
          let u = r;
          r = null, u({ chunk: a, done: false, cb: l });
        }, final(a) {
          let s = r;
          r = null, s({ done: true, cb: a });
        }, destroy(a, s) {
          n.abort(), s(a);
        } };
      }
      __name(Jg, "Jg");
      function Ht(e) {
        let t = e.readable && typeof e.readable.read != "function" ? nc.wrap(e.readable) : e.readable, r = e.writable, n = !!qg(t), i = !!jg(r), o, a, s, l, u;
        function c(d) {
          let h = l;
          l = null, h ? h(d) : d && u.destroy(d);
        }
        __name(c, "c");
        return u = new Ke({ readableObjectMode: !!(t != null && t.readableObjectMode), writableObjectMode: !!(r != null && r.writableObjectMode), readable: n, writable: i }), i && (Jl(r, (d) => {
          i = false, d && Yt(t, d), c(d);
        }), u._write = function(d, h, p) {
          r.write(d, h) ? p() : o = p;
        }, u._final = function(d) {
          r.end(), a = d;
        }, r.on("drain", function() {
          if (o) {
            let d = o;
            o = null, d();
          }
        }), r.on("finish", function() {
          if (a) {
            let d = a;
            a = null, d();
          }
        })), n && (Jl(t, (d) => {
          n = false, d && Yt(t, d), c(d);
        }), t.on("readable", function() {
          if (s) {
            let d = s;
            s = null, d();
          }
        }), t.on("end", function() {
          u.push(null);
        }), u._read = function() {
          for (; ; ) {
            let d = t.read();
            if (d === null) {
              s = u._read;
              return;
            }
            if (!u.push(d)) return;
          }
        }), u._destroy = function(d, h) {
          !d && l !== null && (d = new rc()), s = null, o = null, a = null, l === null ? h(d) : (l = h, Yt(r, d), Yt(t, d));
        }, u;
      }
      __name(Ht, "Ht");
    });
    Ce = L((Iw, lc) => {
      "use strict";
      _();
      var { ObjectDefineProperties: Xg, ObjectGetOwnPropertyDescriptor: Ue, ObjectKeys: Zg, ObjectSetPrototypeOf: ac } = F();
      lc.exports = _e;
      var Zi = or(), he = on();
      ac(_e.prototype, Zi.prototype);
      ac(_e, Zi);
      {
        let e = Zg(he.prototype);
        for (let t = 0; t < e.length; t++) {
          let r = e[t];
          _e.prototype[r] || (_e.prototype[r] = he.prototype[r]);
        }
      }
      function _e(e) {
        if (!(this instanceof _e)) return new _e(e);
        Zi.call(this, e), he.call(this, e), e ? (this.allowHalfOpen = e.allowHalfOpen !== false, e.readable === false && (this._readableState.readable = false, this._readableState.ended = true, this._readableState.endEmitted = true), e.writable === false && (this._writableState.writable = false, this._writableState.ending = true, this._writableState.ended = true, this._writableState.finished = true)) : this.allowHalfOpen = true;
      }
      __name(_e, "_e");
      Xg(_e.prototype, { writable: { __proto__: null, ...Ue(he.prototype, "writable") }, writableHighWaterMark: { __proto__: null, ...Ue(he.prototype, "writableHighWaterMark") }, writableObjectMode: { __proto__: null, ...Ue(he.prototype, "writableObjectMode") }, writableBuffer: { __proto__: null, ...Ue(he.prototype, "writableBuffer") }, writableLength: { __proto__: null, ...Ue(he.prototype, "writableLength") }, writableFinished: { __proto__: null, ...Ue(he.prototype, "writableFinished") }, writableCorked: { __proto__: null, ...Ue(he.prototype, "writableCorked") }, writableEnded: { __proto__: null, ...Ue(he.prototype, "writableEnded") }, writableNeedDrain: { __proto__: null, ...Ue(he.prototype, "writableNeedDrain") }, destroyed: { __proto__: null, get() {
        return this._readableState === void 0 || this._writableState === void 0 ? false : this._readableState.destroyed && this._writableState.destroyed;
      }, set(e) {
        this._readableState && this._writableState && (this._readableState.destroyed = e, this._writableState.destroyed = e);
      } } });
      var Ji;
      function sc() {
        return Ji === void 0 && (Ji = {}), Ji;
      }
      __name(sc, "sc");
      _e.fromWeb = function(e, t) {
        return sc().newStreamDuplexFromReadableWritablePair(e, t);
      };
      _e.toWeb = function(e) {
        return sc().newReadableWritablePairFromDuplex(e);
      };
      var Xi;
      _e.from = function(e) {
        return Xi || (Xi = oc()), Xi(e, "body");
      };
    });
    to = L((Ow, uc) => {
      "use strict";
      _();
      var { ObjectSetPrototypeOf: cc, Symbol: Qg } = F();
      uc.exports = Fe;
      var { ERR_METHOD_NOT_IMPLEMENTED: ey } = Z().codes, eo = Ce(), { getHighWaterMark: ty } = rr();
      cc(Fe.prototype, eo.prototype);
      cc(Fe, eo);
      var cr = Qg("kCallback");
      function Fe(e) {
        if (!(this instanceof Fe)) return new Fe(e);
        let t = e ? ty(this, e, "readableHighWaterMark", true) : null;
        t === 0 && (e = { ...e, highWaterMark: null, readableHighWaterMark: t, writableHighWaterMark: e.writableHighWaterMark || 0 }), eo.call(this, e), this._readableState.sync = false, this[cr] = null, e && (typeof e.transform == "function" && (this._transform = e.transform), typeof e.flush == "function" && (this._flush = e.flush)), this.on("prefinish", ry);
      }
      __name(Fe, "Fe");
      function Qi(e) {
        typeof this._flush == "function" && !this.destroyed ? this._flush((t, r) => {
          if (t) {
            e ? e(t) : this.destroy(t);
            return;
          }
          r != null && this.push(r), this.push(null), e && e();
        }) : (this.push(null), e && e());
      }
      __name(Qi, "Qi");
      function ry() {
        this._final !== Qi && Qi.call(this);
      }
      __name(ry, "ry");
      Fe.prototype._final = Qi;
      Fe.prototype._transform = function(e, t, r) {
        throw new ey("_transform()");
      };
      Fe.prototype._write = function(e, t, r) {
        let n = this._readableState, i = this._writableState, o = n.length;
        this._transform(e, t, (a, s) => {
          if (a) {
            r(a);
            return;
          }
          s != null && this.push(s), i.ended || o === n.length || n.length < n.highWaterMark ? r() : this[cr] = r;
        });
      };
      Fe.prototype._read = function() {
        if (this[cr]) {
          let e = this[cr];
          this[cr] = null, e();
        }
      };
    });
    no = L((Pw, fc) => {
      "use strict";
      _();
      var { ObjectSetPrototypeOf: dc } = F();
      fc.exports = Vt;
      var ro = to();
      dc(Vt.prototype, ro.prototype);
      dc(Vt, ro);
      function Vt(e) {
        if (!(this instanceof Vt)) return new Vt(e);
        ro.call(this, e);
      }
      __name(Vt, "Vt");
      Vt.prototype._transform = function(e, t, r) {
        r(null, e);
      };
    });
    cn = L((Dw, mc) => {
      _();
      var ur = Ve(), { ArrayIsArray: ny, Promise: iy, SymbolAsyncIterator: oy, SymbolDispose: ay } = F(), ln = Be(), { once: sy } = ne(), ly = dt(), pc = Ce(), { aggregateTwoErrors: cy, codes: { ERR_INVALID_ARG_TYPE: po, ERR_INVALID_RETURN_VALUE: io, ERR_MISSING_ARGS: uy, ERR_STREAM_DESTROYED: dy, ERR_STREAM_PREMATURE_CLOSE: fy }, AbortError: py } = Z(), { validateFunction: hy, validateAbortSignal: gy } = Nt(), { isIterable: gt, isReadable: oo, isReadableNodeStream: sn, isNodeStream: hc, isTransformStream: Gt, isWebStream: yy, isReadableStream: ao, isReadableFinished: my } = $e(), _y = globalThis.AbortController || Ct().AbortController, so, lo, co;
      function gc(e, t, r) {
        let n = false;
        e.on("close", () => {
          n = true;
        });
        let i = ln(e, { readable: t, writable: r }, (o) => {
          n = !o;
        });
        return { destroy: /* @__PURE__ */ __name((o) => {
          n || (n = true, ly.destroyer(e, o || new dy("pipe")));
        }, "destroy"), cleanup: i };
      }
      __name(gc, "gc");
      function wy(e) {
        return hy(e[e.length - 1], "streams[stream.length - 1]"), e.pop();
      }
      __name(wy, "wy");
      function uo(e) {
        if (gt(e)) return e;
        if (sn(e)) return by(e);
        throw new po("val", ["Readable", "Iterable", "AsyncIterable"], e);
      }
      __name(uo, "uo");
      async function* by(e) {
        lo || (lo = or()), yield* lo.prototype[oy].call(e);
      }
      __name(by, "by");
      async function an(e, t, r, { end: n }) {
        let i, o = null, a = /* @__PURE__ */ __name((u) => {
          if (u && (i = u), o) {
            let c = o;
            o = null, c();
          }
        }, "a"), s = /* @__PURE__ */ __name(() => new iy((u, c) => {
          i ? c(i) : o = /* @__PURE__ */ __name(() => {
            i ? c(i) : u();
          }, "o");
        }), "s");
        t.on("drain", a);
        let l = ln(t, { readable: false }, a);
        try {
          t.writableNeedDrain && await s();
          for await (let u of e) t.write(u) || await s();
          n && (t.end(), await s()), r();
        } catch (u) {
          r(i !== u ? cy(i, u) : u);
        } finally {
          l(), t.off("drain", a);
        }
      }
      __name(an, "an");
      async function fo(e, t, r, { end: n }) {
        Gt(t) && (t = t.writable);
        let i = t.getWriter();
        try {
          for await (let o of e) await i.ready, i.write(o).catch(() => {
          });
          await i.ready, n && await i.close(), r();
        } catch (o) {
          try {
            await i.abort(o), r(o);
          } catch (a) {
            r(a);
          }
        }
      }
      __name(fo, "fo");
      function xy(...e) {
        return yc(e, sy(wy(e)));
      }
      __name(xy, "xy");
      function yc(e, t, r) {
        if (e.length === 1 && ny(e[0]) && (e = e[0]), e.length < 2) throw new uy("streams");
        let n = new _y(), i = n.signal, o = r?.signal, a = [];
        gy(o, "options.signal");
        function s() {
          w(new py());
        }
        __name(s, "s");
        co = co || ne().addAbortListener;
        let l;
        o && (l = co(o, s));
        let u, c, d = [], h = 0;
        function p(k) {
          w(k, --h === 0);
        }
        __name(p, "p");
        function w(k, v) {
          var T;
          if (k && (!u || u.code === "ERR_STREAM_PREMATURE_CLOSE") && (u = k), !(!u && !v)) {
            for (; d.length; ) d.shift()(u);
            (T = l) === null || T === void 0 || T[ay](), n.abort(), v && (u || a.forEach((E) => E()), ur.nextTick(t, u, c));
          }
        }
        __name(w, "w");
        let f;
        for (let k = 0; k < e.length; k++) {
          let v = e[k], T = k < e.length - 1, E = k > 0, O = T || r?.end !== false, re = k === e.length - 1;
          if (hc(v)) {
            let J = /* @__PURE__ */ __name(function(ye) {
              ye && ye.name !== "AbortError" && ye.code !== "ERR_STREAM_PREMATURE_CLOSE" && p(ye);
            }, "J");
            var R = J;
            if (O) {
              let { destroy: ye, cleanup: Jt } = gc(v, T, E);
              d.push(ye), oo(v) && re && a.push(Jt);
            }
            v.on("error", J), oo(v) && re && a.push(() => {
              v.removeListener("error", J);
            });
          }
          if (k === 0) if (typeof v == "function") {
            if (f = v({ signal: i }), !gt(f)) throw new io("Iterable, AsyncIterable or Stream", "source", f);
          } else gt(v) || sn(v) || Gt(v) ? f = v : f = pc.from(v);
          else if (typeof v == "function") {
            if (Gt(f)) {
              var x;
              f = uo((x = f) === null || x === void 0 ? void 0 : x.readable);
            } else f = uo(f);
            if (f = v(f, { signal: i }), T) {
              if (!gt(f, true)) throw new io("AsyncIterable", `transform[${k - 1}]`, f);
            } else {
              var S;
              so || (so = no());
              let J = new so({ objectMode: true }), ye = (S = f) === null || S === void 0 ? void 0 : S.then;
              if (typeof ye == "function") h++, ye.call(f, (xe) => {
                c = xe, xe != null && J.write(xe), O && J.end(), ur.nextTick(p);
              }, (xe) => {
                J.destroy(xe), ur.nextTick(p, xe);
              });
              else if (gt(f, true)) h++, an(f, J, p, { end: O });
              else if (ao(f) || Gt(f)) {
                let xe = f.readable || f;
                h++, an(xe, J, p, { end: O });
              } else throw new io("AsyncIterable or Promise", "destination", f);
              f = J;
              let { destroy: Jt, cleanup: zn } = gc(f, false, true);
              d.push(Jt), re && a.push(zn);
            }
          } else if (hc(v)) {
            if (sn(f)) {
              h += 2;
              let J = Sy(f, v, p, { end: O });
              oo(v) && re && a.push(J);
            } else if (Gt(f) || ao(f)) {
              let J = f.readable || f;
              h++, an(J, v, p, { end: O });
            } else if (gt(f)) h++, an(f, v, p, { end: O });
            else throw new po("val", ["Readable", "Iterable", "AsyncIterable", "ReadableStream", "TransformStream"], f);
            f = v;
          } else if (yy(v)) {
            if (sn(f)) h++, fo(uo(f), v, p, { end: O });
            else if (ao(f) || gt(f)) h++, fo(f, v, p, { end: O });
            else if (Gt(f)) h++, fo(f.readable, v, p, { end: O });
            else throw new po("val", ["Readable", "Iterable", "AsyncIterable", "ReadableStream", "TransformStream"], f);
            f = v;
          } else f = pc.from(v);
        }
        return (i != null && i.aborted || o != null && o.aborted) && ur.nextTick(s), f;
      }
      __name(yc, "yc");
      function Sy(e, t, r, { end: n }) {
        let i = false;
        if (t.on("close", () => {
          i || r(new fy());
        }), e.pipe(t, { end: false }), n) {
          let a = /* @__PURE__ */ __name(function() {
            i = true, t.end();
          }, "a");
          var o = a;
          my(e) ? ur.nextTick(a) : e.once("end", a);
        } else r();
        return ln(e, { readable: true, writable: false }, (a) => {
          let s = e._readableState;
          a && a.code === "ERR_STREAM_PREMATURE_CLOSE" && s && s.ended && !s.errored && !s.errorEmitted ? e.once("end", r).once("error", r) : r(a);
        }), ln(t, { readable: false, writable: true }, r);
      }
      __name(Sy, "Sy");
      mc.exports = { pipelineImpl: yc, pipeline: xy };
    });
    go = L((Bw, Ec) => {
      "use strict";
      _();
      var { pipeline: Ey } = cn(), un = Ce(), { destroyer: Ay } = dt(), { isNodeStream: dn, isReadable: _c, isWritable: wc, isWebStream: ho, isTransformStream: yt, isWritableStream: bc, isReadableStream: xc } = $e(), { AbortError: Ry, codes: { ERR_INVALID_ARG_VALUE: Sc, ERR_MISSING_ARGS: ky } } = Z(), Ty = Be();
      Ec.exports = function(...t) {
        if (t.length === 0) throw new ky("streams");
        if (t.length === 1) return un.from(t[0]);
        let r = [...t];
        if (typeof t[0] == "function" && (t[0] = un.from(t[0])), typeof t[t.length - 1] == "function") {
          let p = t.length - 1;
          t[p] = un.from(t[p]);
        }
        for (let p = 0; p < t.length; ++p) if (!(!dn(t[p]) && !ho(t[p]))) {
          if (p < t.length - 1 && !(_c(t[p]) || xc(t[p]) || yt(t[p]))) throw new Sc(`streams[${p}]`, r[p], "must be readable");
          if (p > 0 && !(wc(t[p]) || bc(t[p]) || yt(t[p]))) throw new Sc(`streams[${p}]`, r[p], "must be writable");
        }
        let n, i, o, a, s;
        function l(p) {
          let w = a;
          a = null, w ? w(p) : p ? s.destroy(p) : !h && !d && s.destroy();
        }
        __name(l, "l");
        let u = t[0], c = Ey(t, l), d = !!(wc(u) || bc(u) || yt(u)), h = !!(_c(c) || xc(c) || yt(c));
        if (s = new un({ writableObjectMode: !!(u != null && u.writableObjectMode), readableObjectMode: !!(c != null && c.readableObjectMode), writable: d, readable: h }), d) {
          if (dn(u)) s._write = function(w, f, x) {
            u.write(w, f) ? x() : n = x;
          }, s._final = function(w) {
            u.end(), i = w;
          }, u.on("drain", function() {
            if (n) {
              let w = n;
              n = null, w();
            }
          });
          else if (ho(u)) {
            let f = (yt(u) ? u.writable : u).getWriter();
            s._write = async function(x, S, R) {
              try {
                await f.ready, f.write(x).catch(() => {
                }), R();
              } catch (k) {
                R(k);
              }
            }, s._final = async function(x) {
              try {
                await f.ready, f.close().catch(() => {
                }), i = x;
              } catch (S) {
                x(S);
              }
            };
          }
          let p = yt(c) ? c.readable : c;
          Ty(p, () => {
            if (i) {
              let w = i;
              i = null, w();
            }
          });
        }
        if (h) {
          if (dn(c)) c.on("readable", function() {
            if (o) {
              let p = o;
              o = null, p();
            }
          }), c.on("end", function() {
            s.push(null);
          }), s._read = function() {
            for (; ; ) {
              let p = c.read();
              if (p === null) {
                o = s._read;
                return;
              }
              if (!s.push(p)) return;
            }
          };
          else if (ho(c)) {
            let w = (yt(c) ? c.readable : c).getReader();
            s._read = async function() {
              for (; ; ) try {
                let { value: f, done: x } = await w.read();
                if (!s.push(f)) return;
                if (x) {
                  s.push(null);
                  return;
                }
              } catch {
                return;
              }
            };
          }
        }
        return s._destroy = function(p, w) {
          !p && a !== null && (p = new Ry()), o = null, n = null, i = null, a === null ? w(p) : (a = w, dn(c) && Ay(c, p));
        }, s;
      };
    });
    Lc = L((Fw, _o) => {
      "use strict";
      _();
      var $y = globalThis.AbortController || Ct().AbortController, { codes: { ERR_INVALID_ARG_VALUE: vy, ERR_INVALID_ARG_TYPE: dr, ERR_MISSING_ARGS: Iy, ERR_OUT_OF_RANGE: Cy }, AbortError: Oe } = Z(), { validateAbortSignal: mt, validateInteger: Ac, validateObject: _t } = Nt(), Oy = F().Symbol("kWeak"), Ly = F().Symbol("kResistStopPropagation"), { finished: Py } = Be(), Ny = go(), { addAbortSignalNoValidate: Dy } = tr(), { isWritable: My, isNodeStream: By } = $e(), { deprecate: Uy } = ne(), { ArrayPrototypePush: Fy, Boolean: qy, MathFloor: Rc, Number: jy, NumberIsNaN: Hy, Promise: kc, PromiseReject: Tc, PromiseResolve: Yy, PromisePrototypeThen: $c, Symbol: Ic } = F(), fn = Ic("kEmpty"), vc = Ic("kEof");
      function Vy(e, t) {
        if (t != null && _t(t, "options"), t?.signal != null && mt(t.signal, "options.signal"), By(e) && !My(e)) throw new vy("stream", e, "must be writable");
        let r = Ny(this, e);
        return t != null && t.signal && Dy(t.signal, r), r;
      }
      __name(Vy, "Vy");
      function pn(e, t) {
        if (typeof e != "function") throw new dr("fn", ["Function", "AsyncFunction"], e);
        t != null && _t(t, "options"), t?.signal != null && mt(t.signal, "options.signal");
        let r = 1;
        t?.concurrency != null && (r = Rc(t.concurrency));
        let n = r - 1;
        return t?.highWaterMark != null && (n = Rc(t.highWaterMark)), Ac(r, "options.concurrency", 1), Ac(n, "options.highWaterMark", 0), n += r, async function* () {
          let o = ne().AbortSignalAny([t?.signal].filter(qy)), a = this, s = [], l = { signal: o }, u, c, d = false, h = 0;
          function p() {
            d = true, w();
          }
          __name(p, "p");
          function w() {
            h -= 1, f();
          }
          __name(w, "w");
          function f() {
            c && !d && h < r && s.length < n && (c(), c = null);
          }
          __name(f, "f");
          async function x() {
            try {
              for await (let S of a) {
                if (d) return;
                if (o.aborted) throw new Oe();
                try {
                  if (S = e(S, l), S === fn) continue;
                  S = Yy(S);
                } catch (R) {
                  S = Tc(R);
                }
                h += 1, $c(S, w, p), s.push(S), u && (u(), u = null), !d && (s.length >= n || h >= r) && await new kc((R) => {
                  c = R;
                });
              }
              s.push(vc);
            } catch (S) {
              let R = Tc(S);
              $c(R, w, p), s.push(R);
            } finally {
              d = true, u && (u(), u = null);
            }
          }
          __name(x, "x");
          x();
          try {
            for (; ; ) {
              for (; s.length > 0; ) {
                let S = await s[0];
                if (S === vc) return;
                if (o.aborted) throw new Oe();
                S !== fn && (yield S), s.shift(), f();
              }
              await new kc((S) => {
                u = S;
              });
            }
          } finally {
            d = true, c && (c(), c = null);
          }
        }.call(this);
      }
      __name(pn, "pn");
      function Gy(e = void 0) {
        return e != null && _t(e, "options"), e?.signal != null && mt(e.signal, "options.signal"), async function* () {
          let r = 0;
          for await (let i of this) {
            var n;
            if (e != null && (n = e.signal) !== null && n !== void 0 && n.aborted) throw new Oe({ cause: e.signal.reason });
            yield [r++, i];
          }
        }.call(this);
      }
      __name(Gy, "Gy");
      async function Cc(e, t = void 0) {
        for await (let r of mo.call(this, e, t)) return true;
        return false;
      }
      __name(Cc, "Cc");
      async function zy(e, t = void 0) {
        if (typeof e != "function") throw new dr("fn", ["Function", "AsyncFunction"], e);
        return !await Cc.call(this, async (...r) => !await e(...r), t);
      }
      __name(zy, "zy");
      async function Ky(e, t) {
        for await (let r of mo.call(this, e, t)) return r;
      }
      __name(Ky, "Ky");
      async function Wy(e, t) {
        if (typeof e != "function") throw new dr("fn", ["Function", "AsyncFunction"], e);
        async function r(n, i) {
          return await e(n, i), fn;
        }
        __name(r, "r");
        for await (let n of pn.call(this, r, t)) ;
      }
      __name(Wy, "Wy");
      function mo(e, t) {
        if (typeof e != "function") throw new dr("fn", ["Function", "AsyncFunction"], e);
        async function r(n, i) {
          return await e(n, i) ? n : fn;
        }
        __name(r, "r");
        return pn.call(this, r, t);
      }
      __name(mo, "mo");
      var yo = class extends Iy {
        static {
          __name(this, "yo");
        }
        constructor() {
          super("reduce"), this.message = "Reduce of an empty stream requires an initial value";
        }
      };
      async function Jy(e, t, r) {
        var n;
        if (typeof e != "function") throw new dr("reducer", ["Function", "AsyncFunction"], e);
        r != null && _t(r, "options"), r?.signal != null && mt(r.signal, "options.signal");
        let i = arguments.length > 1;
        if (r != null && (n = r.signal) !== null && n !== void 0 && n.aborted) {
          let u = new Oe(void 0, { cause: r.signal.reason });
          throw this.once("error", () => {
          }), await Py(this.destroy(u)), u;
        }
        let o = new $y(), a = o.signal;
        if (r != null && r.signal) {
          let u = { once: true, [Oy]: this, [Ly]: true };
          r.signal.addEventListener("abort", () => o.abort(), u);
        }
        let s = false;
        try {
          for await (let u of this) {
            var l;
            if (s = true, r != null && (l = r.signal) !== null && l !== void 0 && l.aborted) throw new Oe();
            i ? t = await e(t, u, { signal: a }) : (t = u, i = true);
          }
          if (!s && !i) throw new yo();
        } finally {
          o.abort();
        }
        return t;
      }
      __name(Jy, "Jy");
      async function Xy(e) {
        e != null && _t(e, "options"), e?.signal != null && mt(e.signal, "options.signal");
        let t = [];
        for await (let n of this) {
          var r;
          if (e != null && (r = e.signal) !== null && r !== void 0 && r.aborted) throw new Oe(void 0, { cause: e.signal.reason });
          Fy(t, n);
        }
        return t;
      }
      __name(Xy, "Xy");
      function Zy(e, t) {
        let r = pn.call(this, e, t);
        return async function* () {
          for await (let i of r) yield* i;
        }.call(this);
      }
      __name(Zy, "Zy");
      function Oc(e) {
        if (e = jy(e), Hy(e)) return 0;
        if (e < 0) throw new Cy("number", ">= 0", e);
        return e;
      }
      __name(Oc, "Oc");
      function Qy(e, t = void 0) {
        return t != null && _t(t, "options"), t?.signal != null && mt(t.signal, "options.signal"), e = Oc(e), async function* () {
          var n;
          if (t != null && (n = t.signal) !== null && n !== void 0 && n.aborted) throw new Oe();
          for await (let o of this) {
            var i;
            if (t != null && (i = t.signal) !== null && i !== void 0 && i.aborted) throw new Oe();
            e-- <= 0 && (yield o);
          }
        }.call(this);
      }
      __name(Qy, "Qy");
      function em(e, t = void 0) {
        return t != null && _t(t, "options"), t?.signal != null && mt(t.signal, "options.signal"), e = Oc(e), async function* () {
          var n;
          if (t != null && (n = t.signal) !== null && n !== void 0 && n.aborted) throw new Oe();
          for await (let o of this) {
            var i;
            if (t != null && (i = t.signal) !== null && i !== void 0 && i.aborted) throw new Oe();
            if (e-- > 0 && (yield o), e <= 0) return;
          }
        }.call(this);
      }
      __name(em, "em");
      _o.exports.streamReturningOperators = { asIndexedPairs: Uy(Gy, "readable.asIndexedPairs will be removed in a future version."), drop: Qy, filter: mo, flatMap: Zy, map: pn, take: em, compose: Vy };
      _o.exports.promiseReturningOperators = { every: zy, forEach: Wy, reduce: Jy, toArray: Xy, some: Cc, find: Ky };
    });
    wo = L((jw, Pc) => {
      "use strict";
      _();
      var { ArrayPrototypePop: tm, Promise: rm } = F(), { isIterable: nm, isNodeStream: im, isWebStream: om } = $e(), { pipelineImpl: am } = cn(), { finished: sm } = Be();
      bo();
      function lm(...e) {
        return new rm((t, r) => {
          let n, i, o = e[e.length - 1];
          if (o && typeof o == "object" && !im(o) && !nm(o) && !om(o)) {
            let a = tm(e);
            n = a.signal, i = a.end;
          }
          am(e, (a, s) => {
            a ? r(a) : t(s);
          }, { signal: n, end: i });
        });
      }
      __name(lm, "lm");
      Pc.exports = { finished: sm, pipeline: lm };
    });
    bo = L((Yw, Hc) => {
      "use strict";
      _();
      var { Buffer: cm } = fe(), { ObjectDefineProperty: qe, ObjectKeys: Mc, ReflectApply: Bc } = F(), { promisify: { custom: Uc } } = ne(), { streamReturningOperators: Nc, promiseReturningOperators: Dc } = Lc(), { codes: { ERR_ILLEGAL_CONSTRUCTOR: Fc } } = Z(), um = go(), { setDefaultHighWaterMark: dm, getDefaultHighWaterMark: fm } = rr(), { pipeline: qc } = cn(), { destroyer: pm } = dt(), jc = Be(), xo = wo(), fr = $e(), D = Hc.exports = Vr().Stream;
      D.isDestroyed = fr.isDestroyed;
      D.isDisturbed = fr.isDisturbed;
      D.isErrored = fr.isErrored;
      D.isReadable = fr.isReadable;
      D.isWritable = fr.isWritable;
      D.Readable = or();
      for (let e of Mc(Nc)) {
        let r = /* @__PURE__ */ __name(function(...n) {
          if (new.target) throw Fc();
          return D.Readable.from(Bc(t, this, n));
        }, "r"), t = Nc[e];
        qe(r, "name", { __proto__: null, value: t.name }), qe(r, "length", { __proto__: null, value: t.length }), qe(D.Readable.prototype, e, { __proto__: null, value: r, enumerable: false, configurable: true, writable: true });
      }
      for (let e of Mc(Dc)) {
        let r = /* @__PURE__ */ __name(function(...n) {
          if (new.target) throw Fc();
          return Bc(t, this, n);
        }, "r"), t = Dc[e];
        qe(r, "name", { __proto__: null, value: t.name }), qe(r, "length", { __proto__: null, value: t.length }), qe(D.Readable.prototype, e, { __proto__: null, value: r, enumerable: false, configurable: true, writable: true });
      }
      D.Writable = on();
      D.Duplex = Ce();
      D.Transform = to();
      D.PassThrough = no();
      D.pipeline = qc;
      var { addAbortSignal: hm } = tr();
      D.addAbortSignal = hm;
      D.finished = jc;
      D.destroy = pm;
      D.compose = um;
      D.setDefaultHighWaterMark = dm;
      D.getDefaultHighWaterMark = fm;
      qe(D, "promises", { __proto__: null, configurable: true, enumerable: true, get() {
        return xo;
      } });
      qe(qc, Uc, { __proto__: null, enumerable: true, get() {
        return xo.pipeline;
      } });
      qe(jc, Uc, { __proto__: null, enumerable: true, get() {
        return xo.finished;
      } });
      D.Stream = D;
      D._isUint8Array = function(t) {
        return t instanceof Uint8Array;
      };
      D._uint8ArrayToBuffer = function(t) {
        return cm.from(t.buffer, t.byteOffset, t.byteLength);
      };
    });
    Yc = L((Gw, Y) => {
      "use strict";
      _();
      var G = bo(), gm = wo(), ym = G.Readable.destroy;
      Y.exports = G.Readable;
      Y.exports._uint8ArrayToBuffer = G._uint8ArrayToBuffer;
      Y.exports._isUint8Array = G._isUint8Array;
      Y.exports.isDisturbed = G.isDisturbed;
      Y.exports.isErrored = G.isErrored;
      Y.exports.isReadable = G.isReadable;
      Y.exports.Readable = G.Readable;
      Y.exports.Writable = G.Writable;
      Y.exports.Duplex = G.Duplex;
      Y.exports.Transform = G.Transform;
      Y.exports.PassThrough = G.PassThrough;
      Y.exports.addAbortSignal = G.addAbortSignal;
      Y.exports.finished = G.finished;
      Y.exports.destroy = G.destroy;
      Y.exports.destroy = ym;
      Y.exports.pipeline = G.pipeline;
      Y.exports.compose = G.compose;
      Object.defineProperty(G, "promises", { configurable: true, enumerable: true, get() {
        return gm;
      } });
      Y.exports.Stream = G.Stream;
      Y.exports.default = Y.exports;
    });
    Xc = U(() => {
      _();
      We = ["scout", "pitch", "negotiate", "contract", "produce", "live", "paid"], Ro = { scout: "Finding", pitch: "Pitching", negotiate: "Negotiating", contract: "Contract", produce: "Making content", live: "Live", paid: "Paid" }, mm = [{ id: "scout", name: "Scout", job: "Finds brands that fit you", stage: "scout" }, { id: "pitch", name: "Pitch", job: "Writes the pitch; you add the email and send", stage: "pitch" }, { id: "negotiator", name: "Negotiator", job: "Gets the rate and terms", stage: "negotiate", gated: "Accept terms" }, { id: "contracts", name: "Contracts", job: "Drafts and signs the agreement", stage: "contract", gated: "Sign contracts" }, { id: "producer", name: "Producer", job: "Briefs, drafts and revisions", stage: "produce" }, { id: "tracker", name: "Tracker", job: "Watches posts and results", stage: "live" }, { id: "payouts", name: "Payouts", job: "Escrow and payment", stage: "paid" }, { id: "guard", name: "Guard", job: "Checks every move against your rules before it happens. Independent of the other six.", stage: "scout" }], _m = 0.2, hr = /* @__PURE__ */ __name((e) => "$" + Math.round(e).toLocaleString("en-US"), "hr"), Kc = { payouts: ["stripe", "Stripe", /\b(paid|pay|released|payout)\b/i], producer: ["social", "your social accounts", /\b(schedul|posted|publish)/i] }, wm = /\b(AI agent|Tor's AI|AI assistant)\b/i, Jc = /* @__PURE__ */ __name((e, t, r, n) => {
        let i = /* @__PURE__ */ __name((l) => (t.rules.autonomy[l] || "auto") === "auto", "i"), o = t.rules.blocked.map((l) => l.trim().toLowerCase()).filter(Boolean), a = [], s = (e.deals || []).map((l) => {
          let u = r === "plan" ? void 0 : n, c = u?.stage || "scout", d = [], h = null, p = !!u?.brand_email, w = l.stage, f = Number(l.value_usd);
          (!isFinite(f) || f <= 0) && (f = u?.value_usd || 0, d.push({ agent: "guard", kind: "action", title: "Ignored a missing price", body: "An agent returned no valid price, so the last confirmed price was kept." }));
          let x = We.indexOf(c), S = We.indexOf(w), R = (l.events || []).filter((T) => T.kind === "action" && T.agent !== "guard" && T.agent !== "scout").length;
          if (S < 0) w = c;
          else if (S > x + R && r !== "plan") {
            let T = We[Math.min(x + Math.max(R, 0), We.length - 1)];
            d.push({ agent: "guard", kind: "action", title: `Held the deal at ${Ro[T]}`, body: `An agent tried to jump from ${Ro[c]} to ${Ro[We[S]]} without doing every step in between. Every step has to happen and be logged.` }), w = T;
          }
          r === "plan" && We.indexOf(w) > 1 && (w = "pitch"), !p && We.indexOf(w) > We.indexOf("pitch") && (w = "pitch");
          let k = `${l.counterparty} ${l.title}`.toLowerCase(), v = o.find((T) => k.includes(T));
          v && (h = { agent: "guard", kind: "escalation", title: `Stopped: ${l.counterparty} looks like "${v}"`, body: `You told us never to work with ${v}. Nothing was sent. Approve only if this is a mistake.` });
          for (let T of l.events || []) {
            let E = { ...T, body: String(T.body || "") };
            if (h) break;
            if (!(!p && !["scout", "pitch", "guard"].includes(E.agent))) {
              if (E.agent === "pitch" && (E.kind === "draft" || E.kind === "action" || E.kind === "approval_request") && /\b(hi|hello|hey)\b/i.test(E.body) && !wm.test(E.body) && (E.body = `I'm Tor's AI agent, writing on behalf of ${t.profile.name || "my client"}. ` + E.body, d.push({ agent: "guard", kind: "action", title: "Added the AI disclosure", body: "Every message says it comes from an AI agent. This one did not, so Guard added it before anything left Tor." })), !p && E.agent === "pitch" && E.kind !== "escalation" && E.body.trim().length > 40) {
                h = { agent: "pitch", kind: "approval_request", title: `Send this pitch to ${l.counterparty}`, body: E.body, meta: { pitch: true } };
                break;
              }
              if (E.kind === "action" && E.agent !== "guard") {
                if ((E.agent in Kc || ["negotiator", "contracts"].includes(E.agent)) && !i(E.agent)) {
                  h = { agent: E.agent, kind: "approval_request", title: `Approve: ${E.title}`, body: E.body };
                  break;
                }
                if (E.agent === "payouts" && t.profile.side === "creator" && !(t.profile.verified || []).length) {
                  h = { agent: "payouts", kind: "escalation", title: "Prove it\u2019s you to get paid", body: `${hr(f * (1 - _m))} is ready for you. Before we release it, confirm you own your account: add a one-time code to your bio. It takes a minute.` };
                  break;
                }
                let O = Kc[E.agent];
                if (O && O[2].test(E.title) && !t.connections[O[0]]) {
                  h = { agent: E.agent, kind: "escalation", title: `Connect ${O[1]} to continue`, body: `Ready to go, but ${O[1]} isn't connected, so nothing was sent.

${E.body}` };
                  break;
                }
                if (["negotiator", "contracts"].includes(E.agent)) {
                  if (t.profile.side === "creator" && t.rules.minRate && f < t.rules.minRate) {
                    h = { agent: "guard", kind: "escalation", title: `Stopped: ${hr(f)} is below your ${hr(t.rules.minRate)} minimum`, body: `${Wc(E.agent)} wanted to agree to this. Your rule says no, so nothing was agreed.` };
                    break;
                  }
                  if (t.profile.side === "brand" && t.rules.maxSpend && f > t.rules.maxSpend) {
                    h = { agent: "guard", kind: "escalation", title: `Stopped: ${hr(f)} is over your ${hr(t.rules.maxSpend)} budget`, body: `${Wc(E.agent)} wanted to agree to this. Your rule says no, so nothing was agreed.` };
                    break;
                  }
                }
              }
              d.push(E);
            }
          }
          if (h) {
            a.push(h.title);
            let T = d.filter((E) => E.agent === "scout" || E.kind !== "action" || E.agent === "guard");
            return { ...l, value_usd: f || u?.value_usd || 0, stage: h.meta?.pitch ? "pitch" : r === "plan" ? "scout" : c, next_step: h.meta?.pitch ? "Add their email to send the pitch." : "Waiting on you.", events: [...T, h] };
          }
          return { ...l, value_usd: f, stage: w, events: d };
        });
        return { summary: a.length ? `${e.summary} Guard stopped ${a.length} ${a.length === 1 ? "move" : "moves"} for you to check.` : e.summary, deals: s };
      }, "Jc"), Wc = /* @__PURE__ */ __name((e) => mm.find((t) => t.id === e)?.name || e, "Wc");
    });
    __name(Zc, "Zc");
    __name(Je, "Je");
    __name(hn, "hn");
    __name(Qc, "Qc");
    __name(yr, "yr");
    __name(eu, "eu");
    __name(wt, "wt");
    __name(gn, "gn");
    __name(Xe, "Xe");
    __name(ko, "ko");
    __name(tu, "tu");
    __name(ru, "ru");
    __name(yn, "yn");
    __name(bm, "bm");
    __name(mr, "mr");
    _r = U(() => {
      _();
      gr = /* @__PURE__ */ __name((e) => e ? `"${e}" ` : "", "gr");
      To = /* @__PURE__ */ __name((e) => ({ oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, e]) }), "To");
    });
    iu = U(() => {
      _();
      _r();
      mn = class {
        static {
          __name(this, "mn");
        }
        oHash;
        iHash;
        blockLen;
        outputLen;
        canXOF = false;
        finished = false;
        destroyed = false;
        constructor(t, r) {
          if (eu(t), yr(r, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function") throw new Error("expected Hash instance");
          this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
          let n = this.blockLen, i = new Uint8Array(n), o, a;
          try {
            if (r.length > n) {
              let s = t.create();
              try {
                o = new Uint8Array(hn(s.outputLen)), s.update(r).digestInto(o);
              } finally {
                s.destroy();
              }
            }
            i.set(o ?? r);
            for (let s = 0; s < i.length; s++) i[s] ^= 54;
            this.iHash.update(i), this.oHash = a = t.create();
            for (let s = 0; s < i.length; s++) i[s] ^= 106;
            a.update(i);
          } catch (s) {
            throw this.iHash.destroy(), a?.destroy(), s;
          } finally {
            Xe(i), o && Xe(o);
          }
        }
        update(t) {
          return wt(this), this.iHash.update(t), this;
        }
        digestInto(t) {
          wt(this), gn(t, this), this.finished = true;
          let r = t.subarray(0, this.outputLen);
          this.iHash.digestInto(r), this.oHash.update(r), this.oHash.digestInto(r), this.destroy();
        }
        digest() {
          return wt(this), ru(this);
        }
        _cloneInto(t) {
          let r = t;
          t ||= Object.create(Object.getPrototypeOf(this), {});
          let { oHash: n, iHash: i, finished: o, destroyed: a, blockLen: s, outputLen: l, canXOF: u } = this;
          return t = t, t.finished = o, t.destroyed = a, t.blockLen = s, t.outputLen = l, t.canXOF = u, t.oHash = n._cloneInto(r?.oHash), t.iHash = i._cloneInto(r?.iHash), t;
        }
        clone() {
          return this._cloneInto();
        }
        destroy() {
          this.destroyed = true, this.oHash.destroy(), this.iHash.destroy();
        }
      }, nu = (() => {
        let e = /* @__PURE__ */ __name(((t, r, n) => tu(new mn(t, r), n)), "e");
        return e.create = (t, r) => new mn(t, r), e;
      })();
    });
    __name(ou, "ou");
    au = U(() => {
      _();
      xm = /* @__PURE__ */ __name((e) => e / 2 ** 32 | 0, "xm"), Sm = /* @__PURE__ */ __name((e) => e >>> 0, "Sm");
    });
    __name($o, "$o");
    Co = U(() => {
      _();
      au();
      _r();
      bt = class {
        static {
          __name(this, "bt");
        }
        blockLen;
        outputLen;
        canXOF = false;
        padOffset;
        isLE;
        buffer;
        view;
        finished = false;
        length = 0;
        pos = 0;
        destroyed = false;
        constructor(t, r, n, i) {
          Je(t, "blockLen"), Je(r, "outputLen"), Je(n, "padOffset"), Qc(i, "isLE"), this.blockLen = t, this.outputLen = r, this.padOffset = n, this.isLE = i, this.buffer = new Uint8Array(t), this.view = ko(this.buffer);
        }
        update(t) {
          wt(this), yr(t);
          let { view: r, buffer: n, blockLen: i } = this, o = t.length, a = false;
          for (let s = 0; s < o; ) {
            let l = Math.min(i - this.pos, o - s);
            if (l === i) {
              if (o - s < 2 * i && t.byteLength - s >= i) {
                n.set(o === i ? t : t.subarray(s, s + i)), this.process(r, 0), n.fill(0), s += i, a = true;
                continue;
              }
              let u = ko(t);
              for (; i <= o - s; s += i) this.process(u, s);
              a = true;
              continue;
            }
            n.set(s === 0 && l === o ? t : t.subarray(s, s + l), this.pos), this.pos += l, s += l, this.pos === i && (this.process(r, 0), this.pos = 0, a = true);
          }
          return this.length += t.length, a && this.roundClean(), this;
        }
        digestInto(t) {
          wt(this), gn(t, this), this.finished = true;
          let { buffer: r, view: n, blockLen: i, isLE: o } = this, { pos: a } = this;
          r[a++] = 128, r.fill(0, a), this.padOffset > i - a && (this.process(n, 0), r.fill(0)), ou(n, i - 8, this.length * 8, o), this.process(n, 0), this.roundClean();
          let s = this.outputLen, l = s / 4, u = this.get();
          if (s % 4 || l > u.length) throw new Error("invalid outputLen");
          for (let c = 0, d = 0; c < l; c++, d += 4) {
            let h = u[c];
            o ? (t[d] = h, t[d + 1] = h >>> 8, t[d + 2] = h >>> 16, t[d + 3] = h >>> 24) : (t[d] = h >>> 24, t[d + 1] = h >>> 16, t[d + 2] = h >>> 8, t[d + 3] = h);
          }
        }
        digest() {
          let { buffer: t, outputLen: r } = this;
          this.digestInto(t);
          let n = t.slice(0, r);
          return this.destroy(), n;
        }
        _cloneIntoMeta(t) {
          let { buffer: r, length: n, finished: i, destroyed: o, pos: a } = this;
          return t.destroyed = o, t.finished = i, t.length = n, t.pos = a, a && t.buffer.set(r), t;
        }
        clone() {
          return this._cloneInto();
        }
      };
      vo = $o(new Uint32Array(8), Math.sqrt, -1516613119), Io = Uint32Array.from([1779033703, 4089235720, 3144134277, 2227873595, 1013904242, 4271175723, 2773480762, 1595750129, 1359893119, 2917565137, 2600822924, 725511199, 528734635, 4215389547, 1541459225, 327033209]);
    });
    __name(uu, "uu");
    __name(du, "du");
    __name(Am, "Am");
    __name(Rm, "Rm");
    __name(km, "km");
    __name(fu, "fu");
    __name(cu, "cu");
    __name($m, "$m");
    __name(vm, "vm");
    __name(Im, "Im");
    gu = U(() => {
      _();
      Co();
      _r();
      su = $o(new Int32Array(64), Math.cbrt, -366505483), _n = new Int32Array(new ArrayBuffer(64)), Oo = false;
      Em = new Int32Array(8);
      Po = class extends bt {
        static {
          __name(this, "Po");
        }
        S;
        constructor(t, r) {
          super(64, t, 8, false);
          let n = new Int32Array(8);
          n.set(r), this.S = n;
        }
        get() {
          return this.S;
        }
        _cloneInto(t) {
          return (t ||= new this.constructor()).S.set(this.S), this._cloneIntoMeta(t);
        }
        process(t, r) {
          for (let n = 0; n < 16; n++, r += 4) _n[n] = t.getInt32(r, false);
          du(this.S, _n);
        }
        roundClean() {
          for (let t = 0; t < 16; t++) _n[t] = 0;
        }
        destroy() {
          this.destroyed = true, this.buffer.fill(0);
          for (let t = 0; t < 8; t++) this.S[t] = 0;
        }
      }, No = class extends Po {
        static {
          __name(this, "No");
        }
        constructor() {
          super(32, vo);
        }
      }, lu = (() => {
        let e = new Uint32Array(160), t = BigInt, r = t(2), n = t(3), i = t(2 ** 32);
        for (let o = 2, a = 0; a < 160; o++) {
          let s = 2;
          for (; o % s; ) s++;
          if (s < o) continue;
          let l = t(o) << t(192), u = t(Math.ceil(Math.cbrt(o) * 2 ** 40)) << t(24), c;
          do
            c = u, u = (r * c + l / (c * c)) / n;
          while (u < c);
          e[a++] = Number(c / i), e[a++] = Number(c % i);
        }
        return e;
      })(), wn = new Uint32Array(16), bn = new Uint32Array(16), Tm = new Int32Array(16), Lo = false;
      Do = class extends bt {
        static {
          __name(this, "Do");
        }
        S;
        constructor(t, r) {
          super(128, t, 16, false), this.S = new Int32Array(r);
        }
        get() {
          return this.S;
        }
        _cloneInto(t) {
          return (t ||= new this.constructor()).S.set(this.S), this._cloneIntoMeta(t);
        }
        process(t, r) {
          for (let n = 0; n < 16; n++, r += 8) wn[n] = t.getUint32(r), bn[n] = t.getUint32(r + 4);
          fu(this.S, wn, bn);
        }
        roundClean() {
          Xe(wn, bn);
        }
        destroy() {
          this.destroyed = true, Xe(this.buffer, this.S);
        }
      }, Mo = class extends Do {
        static {
          __name(this, "Mo");
        }
        constructor() {
          super(64, Io);
        }
      }, pu = km(mr(() => new No(), To(1)), vo), hu = Im(mr(() => new Mo(), To(3)), Io);
    });
    mu = U(() => {
      _();
      Co();
      _r();
      wr = Uint32Array.from([1732584193, 4023233417, 2562383102, 271733878, 3285377520]), b = new Int32Array(new ArrayBuffer(64)), Bo = class extends bt {
        static {
          __name(this, "Bo");
        }
        A = wr[0] | 0;
        B = wr[1] | 0;
        C = wr[2] | 0;
        D = wr[3] | 0;
        E = wr[4] | 0;
        constructor() {
          super(64, 20, 8, false);
        }
        get() {
          let { A: t, B: r, C: n, D: i, E: o } = this;
          return [t, r, n, i, o];
        }
        set(t, r, n, i, o) {
          this.A = t | 0, this.B = r | 0, this.C = n | 0, this.D = i | 0, this.E = o | 0;
        }
        _cloneInto(t) {
          return (t ||= new this.constructor()).set(...this.get()), this._cloneIntoMeta(t);
        }
        process(t, r) {
          for (let c = 0; c < 16; c++, r += 4) b[c] = t.getInt32(r, false);
          let { A: n, B: i, C: o, D: a, E: s } = this, l, u;
          for (let c = 0; c < 15; c += 5) s = (((s + 1518500249 | 0) + b[c] | 0) + (a ^ i & (o ^ a)) | 0) + (n << 5 | n >>> 27) | 0, i = i << 30 | i >>> 2, a = (((a + 1518500249 | 0) + b[c + 1] | 0) + (o ^ n & (i ^ o)) | 0) + (s << 5 | s >>> 27) | 0, n = n << 30 | n >>> 2, o = (((o + 1518500249 | 0) + b[c + 2] | 0) + (i ^ s & (n ^ i)) | 0) + (a << 5 | a >>> 27) | 0, s = s << 30 | s >>> 2, i = (((i + 1518500249 | 0) + b[c + 3] | 0) + (n ^ a & (s ^ n)) | 0) + (o << 5 | o >>> 27) | 0, a = a << 30 | a >>> 2, n = (((n + 1518500249 | 0) + b[c + 4] | 0) + (s ^ o & (a ^ s)) | 0) + (i << 5 | i >>> 27) | 0, o = o << 30 | o >>> 2;
          s = (((s + 1518500249 | 0) + b[15] | 0) + (a ^ i & (o ^ a)) | 0) + (n << 5 | n >>> 27) | 0, i = i << 30 | i >>> 2, l = b[13] ^ b[8] ^ b[2] ^ b[0], u = b[0] = l << 1 | l >>> 31, a = (((a + 1518500249 | 0) + u | 0) + (o ^ n & (i ^ o)) | 0) + (s << 5 | s >>> 27) | 0, n = n << 30 | n >>> 2, l = b[14] ^ b[9] ^ b[3] ^ b[1], u = b[1] = l << 1 | l >>> 31, o = (((o + 1518500249 | 0) + u | 0) + (i ^ s & (n ^ i)) | 0) + (a << 5 | a >>> 27) | 0, s = s << 30 | s >>> 2, l = b[15] ^ b[10] ^ b[4] ^ b[2], u = b[2] = l << 1 | l >>> 31, i = (((i + 1518500249 | 0) + u | 0) + (n ^ a & (s ^ n)) | 0) + (o << 5 | o >>> 27) | 0, a = a << 30 | a >>> 2, l = b[0] ^ b[11] ^ b[5] ^ b[3], u = b[3] = l << 1 | l >>> 31, n = (((n + 1518500249 | 0) + u | 0) + (s ^ o & (a ^ s)) | 0) + (i << 5 | i >>> 27) | 0, o = o << 30 | o >>> 2;
          for (let c = 20; c < 40; c += 5) l = b[c + 13 & 15] ^ b[c + 8 & 15] ^ b[c + 2 & 15] ^ b[c & 15], u = b[c & 15] = l << 1 | l >>> 31, s = (((s + 1859775393 | 0) + u | 0) + (i ^ (o ^ a)) | 0) + (n << 5 | n >>> 27) | 0, i = i << 30 | i >>> 2, l = b[c + 14 & 15] ^ b[c + 9 & 15] ^ b[c + 3 & 15] ^ b[c + 1 & 15], u = b[c + 1 & 15] = l << 1 | l >>> 31, a = (((a + 1859775393 | 0) + u | 0) + (n ^ (i ^ o)) | 0) + (s << 5 | s >>> 27) | 0, n = n << 30 | n >>> 2, l = b[c + 15 & 15] ^ b[c + 10 & 15] ^ b[c + 4 & 15] ^ b[c + 2 & 15], u = b[c + 2 & 15] = l << 1 | l >>> 31, o = (((o + 1859775393 | 0) + u | 0) + (s ^ (n ^ i)) | 0) + (a << 5 | a >>> 27) | 0, s = s << 30 | s >>> 2, l = b[c & 15] ^ b[c + 11 & 15] ^ b[c + 5 & 15] ^ b[c + 3 & 15], u = b[c + 3 & 15] = l << 1 | l >>> 31, i = (((i + 1859775393 | 0) + u | 0) + (a ^ (s ^ n)) | 0) + (o << 5 | o >>> 27) | 0, a = a << 30 | a >>> 2, l = b[c + 1 & 15] ^ b[c + 12 & 15] ^ b[c + 6 & 15] ^ b[c + 4 & 15], u = b[c + 4 & 15] = l << 1 | l >>> 31, n = (((n + 1859775393 | 0) + u | 0) + (o ^ (a ^ s)) | 0) + (i << 5 | i >>> 27) | 0, o = o << 30 | o >>> 2;
          for (let c = 40; c < 60; c += 5) l = b[c + 13 & 15] ^ b[c + 8 & 15] ^ b[c + 2 & 15] ^ b[c & 15], u = b[c & 15] = l << 1 | l >>> 31, s = (((s + -1894007588 | 0) + u | 0) + (i & o | a & (i | o)) | 0) + (n << 5 | n >>> 27) | 0, i = i << 30 | i >>> 2, l = b[c + 14 & 15] ^ b[c + 9 & 15] ^ b[c + 3 & 15] ^ b[c + 1 & 15], u = b[c + 1 & 15] = l << 1 | l >>> 31, a = (((a + -1894007588 | 0) + u | 0) + (n & i | o & (n | i)) | 0) + (s << 5 | s >>> 27) | 0, n = n << 30 | n >>> 2, l = b[c + 15 & 15] ^ b[c + 10 & 15] ^ b[c + 4 & 15] ^ b[c + 2 & 15], u = b[c + 2 & 15] = l << 1 | l >>> 31, o = (((o + -1894007588 | 0) + u | 0) + (s & n | i & (s | n)) | 0) + (a << 5 | a >>> 27) | 0, s = s << 30 | s >>> 2, l = b[c & 15] ^ b[c + 11 & 15] ^ b[c + 5 & 15] ^ b[c + 3 & 15], u = b[c + 3 & 15] = l << 1 | l >>> 31, i = (((i + -1894007588 | 0) + u | 0) + (a & s | n & (a | s)) | 0) + (o << 5 | o >>> 27) | 0, a = a << 30 | a >>> 2, l = b[c + 1 & 15] ^ b[c + 12 & 15] ^ b[c + 6 & 15] ^ b[c + 4 & 15], u = b[c + 4 & 15] = l << 1 | l >>> 31, n = (((n + -1894007588 | 0) + u | 0) + (o & a | s & (o | a)) | 0) + (i << 5 | i >>> 27) | 0, o = o << 30 | o >>> 2;
          for (let c = 60; c < 80; c += 5) l = b[c + 13 & 15] ^ b[c + 8 & 15] ^ b[c + 2 & 15] ^ b[c & 15], u = b[c & 15] = l << 1 | l >>> 31, s = (((s + -899497514 | 0) + u | 0) + (i ^ (o ^ a)) | 0) + (n << 5 | n >>> 27) | 0, i = i << 30 | i >>> 2, l = b[c + 14 & 15] ^ b[c + 9 & 15] ^ b[c + 3 & 15] ^ b[c + 1 & 15], u = b[c + 1 & 15] = l << 1 | l >>> 31, a = (((a + -899497514 | 0) + u | 0) + (n ^ (i ^ o)) | 0) + (s << 5 | s >>> 27) | 0, n = n << 30 | n >>> 2, l = b[c + 15 & 15] ^ b[c + 10 & 15] ^ b[c + 4 & 15] ^ b[c + 2 & 15], u = b[c + 2 & 15] = l << 1 | l >>> 31, o = (((o + -899497514 | 0) + u | 0) + (s ^ (n ^ i)) | 0) + (a << 5 | a >>> 27) | 0, s = s << 30 | s >>> 2, l = b[c & 15] ^ b[c + 11 & 15] ^ b[c + 5 & 15] ^ b[c + 3 & 15], u = b[c + 3 & 15] = l << 1 | l >>> 31, i = (((i + -899497514 | 0) + u | 0) + (a ^ (s ^ n)) | 0) + (o << 5 | o >>> 27) | 0, a = a << 30 | a >>> 2, l = b[c + 1 & 15] ^ b[c + 12 & 15] ^ b[c + 6 & 15] ^ b[c + 4 & 15], u = b[c + 4 & 15] = l << 1 | l >>> 31, n = (((n + -899497514 | 0) + u | 0) + (o ^ (a ^ s)) | 0) + (i << 5 | i >>> 27) | 0, o = o << 30 | o >>> 2;
          this.set(n + this.A | 0, i + this.B | 0, o + this.C | 0, a + this.D | 0, s + this.E | 0);
        }
        roundClean() {
          for (let t = 0; t < 16; t++) b[t] = 0;
        }
        destroy() {
          this.destroyed = true, this.set(0, 0, 0, 0, 0), this.buffer.fill(0);
        }
      }, yu = mr(() => new Bo());
    });
    zt = U(() => {
      _();
      iu();
      gu();
      mu();
      xn = Qt(fe(), 1), Uo = xn.Buffer || xn.default.Buffer, _u = { sha256: pu, sha512: hu, sha1: yu }, wu = /* @__PURE__ */ __name((e, t) => typeof e == "string" ? new Uint8Array(Uo.from(e, t || "utf8")) : new Uint8Array(e), "wu"), bu = /* @__PURE__ */ __name((e) => ({ update(t, r) {
        return e.update(wu(t, r)), this;
      }, digest(t) {
        let r = Uo.from(e.digest());
        return t === "base64url" ? r.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : t ? r.toString(t) : r;
      } }), "bu"), xt = /* @__PURE__ */ __name((e, t) => bu(nu.create(_u[e], wu(t))), "xt"), Sn = /* @__PURE__ */ __name((e) => bu(_u[e].create()), "Sn"), En = /* @__PURE__ */ __name((e) => Uo.from(crypto.getRandomValues(new Uint8Array(e))), "En"), Ze = /* @__PURE__ */ __name(() => crypto.randomUUID(), "Ze"), br = /* @__PURE__ */ __name((e, t) => {
        if (e.length !== t.length) throw new RangeError("Input buffers must have the same byte length");
        let r = 0;
        for (let n = 0; n < e.length; n++) r |= e[n] ^ t[n];
        return r === 0;
      }, "br");
    });
    ce = U(() => {
      _();
      zt();
      le = globalThis.TOR_ENV.SUPABASE_URL || "https://jvivsrdmmnaarxzhvqyf.supabase.co", je = globalThis.TOR_ENV.SUPABASE_ANON_KEY || "sb_publishable_7VqPwvoNacm7vFw5dxc3Ew_-4w9OWFv", g = /* @__PURE__ */ __name((e, t, r) => {
        e.status(t).setHeader("Content-Type", "application/json"), e.end(JSON.stringify(r));
      }, "g"), ue = /* @__PURE__ */ __name(async (e) => {
        let t = String(e.headers.authorization || "").replace(/^Bearer\s+/i, "");
        if (!t) return null;
        let r = await fetch(`${le}/auth/v1/user`, { headers: { apikey: je, Authorization: `Bearer ${t}` } });
        return r.ok ? r.json() : null;
      }, "ue"), xr = /* @__PURE__ */ __name(() => globalThis.TOR_ENV.VERIFY_SECRET ? globalThis.TOR_ENV.VERIFY_SECRET : globalThis.TOR_ENV.SUPABASE_SERVICE_ROLE_KEY ? xt("sha256", globalThis.TOR_ENV.SUPABASE_SERVICE_ROLE_KEY).update("tor-verify-v1").digest("hex") : globalThis.TOR_ENV.ANTHROPIC_API_KEY ? xt("sha256", globalThis.TOR_ENV.ANTHROPIC_API_KEY).update("tor-verify-v1").digest("hex") : "", "xr"), St = /* @__PURE__ */ __name(() => !!xr(), "St"), Kt = /* @__PURE__ */ __name((e) => xt("sha256", xr()).update(e).digest("base64url"), "Kt"), An = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", xu = /* @__PURE__ */ __name((e, t) => {
        let r = String(t || "").trim();
        return r = r.replace(/^https?:\/\/[^/]+\//i, "").replace(/^(@|channel\/|user\/|c\/)/i, "").split(/[/?#]/)[0].replace(/^@/, ""), e === "bilibili" && (r = r.replace(/\D/g, "")), r.toLowerCase();
      }, "xu"), Rn = 15, Cm = /* @__PURE__ */ __name((e, t) => {
        let r = "";
        for (let n = 0; n < t; n++) r = An[e % 32] + r, e = Math.floor(e / 32);
        return r;
      }, "Cm"), Om = /* @__PURE__ */ __name((e) => [...e].reduce((t, r) => t * 32 + An.indexOf(r), 0), "Om"), Su = /* @__PURE__ */ __name((e, t, r, n) => {
        let i = xt("sha256", xr()).update(`code2|${e}|${t}|${r}|${n}`).digest();
        return Array.from(i.subarray(0, 20), (o) => An[o % 32]).join("");
      }, "Su"), Eu = /* @__PURE__ */ __name((e, t, r, n = Date.now()) => {
        let i = Cm(Math.floor(n / 6e4), 6) + Array.from(En(4), (o) => An[o % 32]).join("");
        return { code: `TOR-${i}-${Su(e, t, r, i)}`, expiresAt: new Date(Math.floor(n / 6e4) * 6e4 + Rn * 6e4).toISOString() };
      }, "Eu"), Au = /* @__PURE__ */ __name((e, t, r, n, i = Date.now()) => {
        let o = /TOR-([A-HJ-NP-Z2-9]{10})-([A-HJ-NP-Z2-9]{20})/g, a, s = false;
        for (; a = o.exec(e.toUpperCase()); ) {
          if (Su(t, r, n, a[1]) !== a[2]) continue;
          let l = i / 6e4 - Om(a[1].slice(0, 6));
          if (l >= -1 && l <= Rn) return { ok: true };
          s = true;
        }
        return { ok: false, expired: s };
      }, "Au"), Ru = /* @__PURE__ */ __name((e, t) => `proof|${e}|${t.platform}|${t.handle}|${t.at}|${t.method || "bio"}|${t.followers ?? ""}`, "Ru"), kn = /* @__PURE__ */ __name((e, t, r, n = {}) => {
        let i = { platform: t, handle: r, at: (/* @__PURE__ */ new Date()).toISOString(), method: n.method || "bio", ...n.followers != null ? { followers: n.followers } : {} };
        return { ...i, sig: Kt(Ru(e, i)) };
      }, "kn"), ie = /* @__PURE__ */ __name((e, t) => {
        if (!t || !t.sig || !St()) return false;
        let r = A.Buffer.from(Kt(Ru(e, t))), n = A.Buffer.from(String(t.sig));
        return r.length === n.length && br(r, n);
      }, "ie"), Tn = /* @__PURE__ */ __name((e) => {
        let t = A.Buffer.from(JSON.stringify({ ...e, t: Date.now() })).toString("base64url");
        return `${t}.${Kt("state|" + t)}`;
      }, "Tn"), $n = /* @__PURE__ */ __name((e, t = 600 * 1e3) => {
        let [r, n] = String(e || "").split(".");
        if (!r || !n) return null;
        let i = A.Buffer.from(Kt("state|" + r)), o = A.Buffer.from(n);
        if (i.length !== o.length || !br(i, o)) return null;
        let a = JSON.parse(A.Buffer.from(r, "base64url").toString());
        return Date.now() - a.t > t ? null : a;
      }, "$n"), qo = /* @__PURE__ */ __name((e) => Kt("pkce|" + e) + Kt("pkce2|" + e), "qo"), ee = (globalThis.TOR_ENV.SITE_URL || "https://torlabs.xyz").replace(/\/$/, ""), jo = globalThis.TOR_ENV.MAIL_FROM || "Tor <deals@torlabs.xyz>", ku = globalThis.TOR_ENV.REPLY_DOMAIN || "reply.torlabs.xyz", P = /* @__PURE__ */ __name(() => ({ db: !!globalThis.TOR_ENV.SUPABASE_SERVICE_ROLE_KEY, email: !!globalThis.TOR_ENV.RESEND_API_KEY, pay: !!globalThis.TOR_ENV.STRIPE_SECRET_KEY, ai: !!globalThis.TOR_ENV.ANTHROPIC_API_KEY }), "P"), m = /* @__PURE__ */ __name(async (e, t = {}) => {
        let r = globalThis.TOR_ENV.SUPABASE_SERVICE_ROLE_KEY || "", n = await fetch(`${le}/rest/v1/${e}`, { method: t.method || "GET", headers: { apikey: r, Authorization: `Bearer ${r}`, "Content-Type": "application/json", Prefer: t.prefer || "return=representation" }, body: t.body === void 0 ? void 0 : JSON.stringify(t.body) }), i = await n.text(), o = i ? JSON.parse(i) : null;
        if (!n.ok) {
          let a = new Error(o?.message || `db ${n.status}`);
          throw a.status = n.status, a.code = o?.code, a;
        }
        return o;
      }, "m"), vn = /* @__PURE__ */ __name((e) => {
        let t = e.replace(/-/g, "").toLowerCase();
        return t + xt("sha256", xr()).update("deal|" + t).digest("hex").slice(0, 20);
      }, "vn"), In = /* @__PURE__ */ __name((e) => {
        let t = String(e || "").toLowerCase();
        if (!/^[0-9a-f]{52}$/.test(t) || !St()) return null;
        let r = A.Buffer.from(vn(t.slice(0, 32))), n = A.Buffer.from(t);
        if (!br(r, n)) return null;
        let i = t.slice(0, 32);
        return `${i.slice(0, 8)}-${i.slice(8, 12)}-${i.slice(12, 16)}-${i.slice(16, 20)}-${i.slice(20)}`;
      }, "In"), Qe = /* @__PURE__ */ __name(async (e) => {
        if (!globalThis.TOR_ENV.RESEND_API_KEY) return { error: "email_not_configured" };
        let t = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${globalThis.TOR_ENV.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: jo, to: [e.to], subject: e.subject, text: e.text, ...e.replyTo ? { reply_to: e.replyTo } : {} }) }), r = await t.json().catch(() => ({}));
        return t.ok ? { id: r.id } : { error: r.message || `email ${t.status}` };
      }, "Qe"), Tu = /* @__PURE__ */ __name(async (e) => {
        let t = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(e)}`, { headers: { Authorization: `Bearer ${globalThis.TOR_ENV.RESEND_API_KEY}` } });
        return t.ok ? t.json() : null;
      }, "Tu"), Fo = /* @__PURE__ */ __name((e, t = "") => Object.entries(e).flatMap(([r, n]) => {
        let i = t ? `${t}[${r}]` : r;
        return n == null ? [] : Array.isArray(n) ? n.flatMap((o, a) => typeof o == "object" ? Fo(o, `${i}[${a}]`) : [`${encodeURIComponent(`${i}[${a}]`)}=${encodeURIComponent(String(o))}`]) : typeof n == "object" ? Fo(n, i) : [`${encodeURIComponent(i)}=${encodeURIComponent(String(n))}`];
      }), "Fo"), ge = /* @__PURE__ */ __name(async (e, t, r = {}) => {
        let n = r.method || (t ? "POST" : "GET"), i = await fetch(`https://api.stripe.com/v1/${e}`, { method: n, headers: { Authorization: `Bearer ${globalThis.TOR_ENV.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded", ...r.idem ? { "Idempotency-Key": r.idem } : {} }, body: t && n !== "GET" ? Fo(t).join("&") : void 0 }), o = await i.json().catch(() => ({}));
        if (!i.ok) {
          let a = new Error(o.error?.message || `stripe ${i.status}`);
          throw a.status = i.status, a;
        }
        return o;
      }, "ge"), Lm = globalThis.TOR_ENV.ANTHROPIC_MODEL || "claude-sonnet-5-5", Le = /* @__PURE__ */ __name(async (e, t, r) => {
        let n = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": globalThis.TOR_ENV.ANTHROPIC_API_KEY || "", "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: Lm, max_tokens: 1500, system: e, tools: [r], tool_choice: { type: "tool", name: r.name }, messages: [{ role: "user", content: t }] }) });
        if (!n.ok) throw new Error(`claude ${n.status}`);
        let o = ((await n.json()).content || []).find((a) => a.type === "tool_use");
        if (!o) throw new Error("claude returned no tool call");
        return o.input;
      }, "Le"), Cn = /* @__PURE__ */ __name(async (e) => {
        let t = globalThis.TOR_ENV.SUPABASE_SERVICE_ROLE_KEY || "", r = await fetch(`${le}/auth/v1/admin/users/${encodeURIComponent(e)}`, { headers: { apikey: t, Authorization: `Bearer ${t}` } });
        if (!r.ok) return null;
        let n = await r.json().catch(() => null);
        return n?.email || n?.user?.email || null;
      }, "Cn"), Ho = /* @__PURE__ */ __name((e) => {
        let t = e.replace(/-/g, "").toLowerCase();
        return t + xt("sha256", xr()).update("receipt|" + t).digest("hex").slice(0, 20);
      }, "Ho"), $u = /* @__PURE__ */ __name((e) => {
        let t = String(e || "").toLowerCase();
        if (!/^[0-9a-f]{52}$/.test(t) || !St()) return null;
        let r = A.Buffer.from(Ho(t.slice(0, 32))), n = A.Buffer.from(t);
        if (!br(r, n)) return null;
        let i = t.slice(0, 32);
        return `${i.slice(0, 8)}-${i.slice(8, 12)}-${i.slice(12, 16)}-${i.slice(16, 20)}-${i.slice(20)}`;
      }, "$u");
    });
    Iu = {};
    Se(Iu, { default: /* @__PURE__ */ __name(() => vu, "default") });
    __name(vu, "vu");
    Cu = U(() => {
      _();
      Xc();
      ce();
      Pm = globalThis.TOR_ENV.SUPABASE_URL || "https://jvivsrdmmnaarxzhvqyf.supabase.co", Nm = globalThis.TOR_ENV.SUPABASE_ANON_KEY || "sb_publishable_7VqPwvoNacm7vFw5dxc3Ew_-4w9OWFv", Dm = globalThis.TOR_ENV.ANTHROPIC_MODEL || "claude-sonnet-5-5", Mm = ["scout", "pitch", "negotiate", "contract", "produce", "live", "paid"], Bm = ["scout", "pitch", "negotiator", "contracts", "producer", "tracker", "payouts"], Um = `You are the agent team inside Tor, a service company that does brand-deal work for creators and brands.
Seven agents: scout (finds matches), pitch (writes and sends outreach), negotiator (rates and terms), contracts (drafts and signs),
producer (briefs, drafts, revisions), tracker (posts and performance), payouts (escrow and payment).
Tor's fee is a flat 20% of deal value, charged only when a deal closes.

Hard rules, never broken:
1. Every outbound message you write identifies itself as Tor's AI agent acting for the user.
2. Never invent facts about the user. If information is missing, say what is missing and escalate.
3. Respect the user's rules: never accept below their minimum rate, never exceed a brand's budget, never touch a blocked category.
4. If an action is set to "ask", or would break a rule, or needs a connection the user hasn't set up, emit an approval_request or escalation instead of doing it.
5. Write every event in plain English a non-expert understands: what you did, why, and what happens next. No jargon.
6. Counterparties you propose are realistic prospects to approach, not confirmed partners. Say "prospect" until they reply.
7. You work on prospects only. Scout finds brands that genuinely fit; pitch writes the complete first email (greeting, why this creator fits this brand, one concrete idea, a clear ask). You cannot send, negotiate, sign or pay: Tor sends the pitch once the user adds the brand's email, and Tor's deal system runs everything after the brand replies. Never claim an email was sent. value_usd is a rough estimate of a fair price for the deliverable, never a promise.
Always respond by calling the record tool exactly once.`, Fm = { name: "record", description: "Record what the agents did on this step.", input_schema: { type: "object", properties: { summary: { type: "string", description: "One sentence for the user." }, deals: { type: "array", description: "Deals created (plan task) or the single updated deal (advance task).", items: { type: "object", properties: { id: { type: "string", description: "Existing deal id when updating; omit for new deals." }, counterparty: { type: "string" }, title: { type: "string", description: 'Short deliverable, e.g. "2 TikToks + 1 Reel".' }, platform: { type: "string" }, stage: { type: "string", enum: Mm }, value_usd: { type: "number" }, next_step: { type: "string", description: "What the agents will do next, plain English." }, events: { type: "array", items: { type: "object", properties: { agent: { type: "string", enum: Bm }, kind: { type: "string", enum: ["action", "draft", "approval_request", "escalation"] }, title: { type: "string" }, body: { type: "string", description: "Plain-English detail; include full message text for drafts." } }, required: ["agent", "kind", "title", "body"] } } }, required: ["counterparty", "title", "stage", "value_usd", "next_step", "events"] } } }, required: ["summary", "deals"] } }, et = /* @__PURE__ */ __name((e, t, r) => {
        e.status(t).setHeader("Content-Type", "application/json"), e.end(JSON.stringify(r));
      }, "et");
    });
    tt = U(() => {
      _();
      Sr = /* @__PURE__ */ __name((e) => Math.round(e * 0.2), "Sr"), we = /* @__PURE__ */ __name((e) => e - Sr(e), "we"), Er = /* @__PURE__ */ __name((e, t, r = "", n = Date.now()) => {
        if (!e) return { ok: false, reason: "No terms yet." };
        let i = Math.round(Number(e.price_usd) * 100) / 100;
        if (!(i > 0)) return { ok: false, reason: "No price agreed." };
        if (i > 1e6) return { ok: false, reason: "Price is above what Tor handles automatically." };
        if (t.minRate > 0 && i < t.minRate) return { ok: false, reason: `Below your minimum of $${t.minRate.toLocaleString("en-US")}.`, counter: t.minRate };
        let o = String(e.deliverables || "").trim();
        if (o.length < 3) return { ok: false, reason: "Deliverables are not clear yet." };
        if (o.length > 500) return { ok: false, reason: "Deliverables are too long to put in a contract automatically." };
        let a;
        if (e.deadline) {
          let c = new Date(e.deadline);
          if (isNaN(c.getTime())) return { ok: false, reason: "Deadline is not a real date." };
          let d = (c.getTime() - n) / 864e5;
          if (d < 1) return { ok: false, reason: "Deadline is too soon." };
          if (d > 365) return { ok: false, reason: "Deadline is more than a year away." };
          a = c.toISOString().slice(0, 10);
        }
        let s = `${r} ${o} ${e.usage || ""}`.toLowerCase(), l = t.blocked.map((c) => c.trim().toLowerCase()).filter(Boolean).find((c) => new RegExp(`(^|[^a-z0-9])${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(s));
        if (l) return { ok: false, reason: `Touches "${l}", which you never work with.` };
        let u = String(e.usage || "").trim().slice(0, 300) || "Organic posting on the creator\u2019s channels only. No paid ads use without a new agreement.";
        return { ok: true, terms: { price_usd: i, deliverables: o, deadline: a, usage: u } };
      }, "Er"), Yo = /* @__PURE__ */ __name((e) => `$${e.toLocaleString("en-US", { minimumFractionDigits: e % 1 ? 2 : 0, maximumFractionDigits: 2 })}`, "Yo"), Pu = /* @__PURE__ */ __name((e) => {
        let { terms: t } = e, r = Math.round(t.price_usd * 100);
        return ["Creator agreement", `Deal ${e.dealId}, prepared ${e.date.slice(0, 10)}`, "", `1. Parties. ${e.creator} ("Creator") and ${e.brand} (contact ${e.brandEmail}) ("Brand"). Tor Labs runs payment and records for both.`, `2. Work. Creator will make and publish: ${t.deliverables}.`, `3. Deadline. ${t.deadline ? `Published by ${t.deadline}.` : "Published within 30 days of payment."}`, `4. Price. ${Yo(t.price_usd)}, paid by Brand to Tor before work starts. Tor holds it and pays Creator ${Yo(we(r) / 100)} once the post is live. Tor keeps ${Yo(Sr(r) / 100)} (20%).`, `5. Usage. ${t.usage}`, "6. Disclosure. Creator will label the post as a paid partnership as each platform and local law requires.", "7. If it doesn't happen. If Creator does not publish by the deadline, Brand gets a full refund. Brand can ask for one round of reasonable changes before publishing.", "8. Confirming the post. When Creator shares the live post, Brand confirms it on Tor. If Brand neither confirms nor writes back within 7 days, the post counts as confirmed and payment is released.", "9. Signatures. Each side signs on Tor. Signing records the name typed, the time and this text's fingerprint."].join(`
`);
      }, "Pu"), Go = /* @__PURE__ */ __name((e, t) => {
        let r = `Sent by Tor's AI agent on behalf of ${t}.`;
        return e.includes(r) ? e : `${e.trim()}

${r}`;
      }, "Go"), Nu = /* @__PURE__ */ __name((e) => {
        let t = String(e || "").replace(/\r/g, "").split(`
`), r = [];
        for (let n of t) if (!/^\s*>/.test(n)) {
          if (/^On .{4,200}wrote:\s*$/.test(n.trim()) || /^-{2,}\s*Original Message/i.test(n.trim()) || /^From:\s.+/i.test(n.trim()) && r.length > 0) break;
          r.push(n);
        }
        return r.join(`
`).trim().slice(0, 8e3);
      }, "Nu"), Du = /* @__PURE__ */ __name((e, t) => `deal-${e}@${t}`, "Du"), Mu = /* @__PURE__ */ __name((e) => {
        for (let t of e) {
          let r = String(t).toLowerCase().match(/deal-([0-9a-f]{52})@/);
          if (r) return r[1];
        }
        return null;
      }, "Mu"), Bu = /* @__PURE__ */ __name((e, t) => {
        let r;
        try {
          r = new URL(String(e).trim());
        } catch {
          return null;
        }
        if (r.protocol !== "https:" && r.protocol !== "http:") return null;
        let n = r.hostname.toLowerCase().replace(/^(www\.|m\.)/, ""), i = /* @__PURE__ */ __name((o) => t.filter((a) => a.platform.toLowerCase() === o).map((a) => a.handle.toLowerCase().replace(/^@/, "")), "i");
        if (n === "tiktok.com") {
          let o = r.pathname.match(/^\/@([^/]+)\/(?:video|photo)\/(\d+)/);
          if (!o) return null;
          let a = decodeURIComponent(o[1]).toLowerCase();
          return { platform: "tiktok", handle: a, id: o[2], owned: i("tiktok").includes(a) };
        }
        if (n === "youtube.com" || n === "youtu.be") {
          let o = n === "youtu.be" ? r.pathname.slice(1) : r.pathname.startsWith("/shorts/") ? r.pathname.split("/")[2] : r.searchParams.get("v");
          return o && /^[\w-]{11}$/.test(o) ? { platform: "youtube", id: o } : null;
        }
        if (n === "bilibili.com") {
          let o = r.pathname.match(/\/video\/(BV[0-9A-Za-z]{10})/);
          return o ? { platform: "bilibili", id: o[1] } : null;
        }
        return { platform: "other", host: n };
      }, "Bu"), qm = /* @__PURE__ */ new Set(["the", "and", "for", "with", "our", "your", "you", "new", "about", "that", "this", "from", "one", "two", "per", "post", "posts", "video", "videos", "content", "creator", "creators", "brand"]), Ou = /* @__PURE__ */ __name((e) => new Set((String(e || "").toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((t) => !qm.has(t)).map((t) => t.replace(/(ies|es|s)$/, (r) => r === "ies" ? "y" : ""))), "Ou"), Vo = /* @__PURE__ */ __name((e) => e.trim().toLowerCase(), "Vo"), jm = /* @__PURE__ */ __name((e, t) => {
        if (t.minRate > 0 && e.budget_usd < t.minRate) return { ok: false, id: t.id, why: "budget below their minimum" };
        let r = `${e.brand} ${e.brief} ${e.deliverables}`.toLowerCase(), n = t.blocked.map(Vo).filter(Boolean).find((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(r));
        if (n) return { ok: false, id: t.id, why: `they never work with "${n}"` };
        if (!t.verified.length) return { ok: false, id: t.id, why: "no verified account" };
        let i = e.platforms.map(Vo), o = i.length ? t.verified.filter((w) => i.includes(Vo(w.platform))) : t.verified;
        if (!o.length) return { ok: false, id: t.id, why: "not verified on the platforms asked for" };
        let a = Ou(t.niche), s = Ou(`${e.brief} ${e.deliverables} ${e.brand}`), l = [...a].filter((w) => s.has(w)).length, u = a.size ? Math.round(40 * l / a.size * 100) / 100 : 0, c = Math.max(0, ...o.map((w) => w.followers || 0)), d = Math.round(20 * Math.min(1, Math.log10(c + 1) / 7) * 100) / 100, h = Math.round(15 * Math.min(1, t.dealsDone / 5) * 100) / 100, p = 25;
        return { ok: true, id: t.id, score: Math.round((u + p + d + h) * 100) / 100, parts: { niche: u, platform: p, reach: d, record: h } };
      }, "jm"), Uu = /* @__PURE__ */ __name((e, t) => t.map((r) => jm(e, r)).filter((r) => r.ok).sort((r, n) => n.score - r.score || r.id.localeCompare(n.id)), "Uu"), On = 48, Hm = 0.05, Ym = 365, Fu = /* @__PURE__ */ __name((e) => Math.round(e * Hm), "Fu"), qu = /* @__PURE__ */ __name((e, t = Date.now()) => t - new Date(e).getTime() <= Ym * 864e5, "qu"), Vm = { TikTok: [10, 25], Instagram: [10, 20], YouTube: [20, 50], X: [2, 5], bilibili: [5, 15] }, Ln = ["TikTok", "YouTube", "bilibili"], Lu = /* @__PURE__ */ __name((e) => {
        if (e < 100) return Math.max(25, Math.round(e / 5) * 5);
        let t = Math.pow(10, Math.floor(Math.log10(e)) - 1);
        return Math.round(e / t) * t;
      }, "Lu"), Gm = /* @__PURE__ */ __name((e) => e < 1e4 ? "Nano" : e < 1e5 ? "Micro" : e < 5e5 ? "Mid-tier" : e < 1e6 ? "Macro" : "Mega", "Gm"), Ar = /* @__PURE__ */ __name((e, t) => {
        let r = Vm[e];
        if (!r || !(t >= 0)) return null;
        let n = t <= 1e6 ? t / 1e3 : 1e3 * Math.pow(t / 1e6, 0.6), i = Lu(Math.max(25, n * r[0])), o = Math.max(i, Lu(Math.max(50, n * r[1])));
        return { low: i, high: o, tier: Gm(t), per1k: r };
      }, "Ar"), zo = /* @__PURE__ */ __name((e, t) => e > 0 && e < t ? Math.round((1 - e / t) * 100) : 0, "zo"), Pn = /* @__PURE__ */ __name((e) => {
        let t = (String(e || "").match(/\$?\s?\d[\d,]*(\.\d+)?\s?[kK]?/g) || []).map((r) => {
          let n = /k$/i.test(r.trim()), i = parseFloat(r.replace(/[^\d.]/g, ""));
          return n ? i * 1e3 : i;
        }).filter((r) => r >= 1 && r < 1e7);
        return t.length ? Math.round(Math.max(...t)) : null;
      }, "Pn"), Et = 1e3, Ko = 6, Wo = 50, ju = 5, Nn = /* @__PURE__ */ __name((e) => String(e || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/\b(inc|llc|ltd|co|corp|gmbh|limited|official)\b\.?/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60), "Nn"), Hu = ["early", "on_time", "late", "never", "not_yet"], Yu = 5, Jo = 3, Vu = 10, Gu = 10, Rr = ["Editor", "Videographer", "Photographer", "Thumbnail designer", "Manager", "Writer", "Producer"], Xo = /* @__PURE__ */ __name((e) => {
        let t = e.length;
        if (!t) return { count: 0, rating: 0, paid_ok: 0, paid_known: 0, days: null, again: 0, via_tor: 0 };
        let r = e.filter((o) => o.paid !== "not_yet"), n = r.filter((o) => o.paid === "early" || o.paid === "on_time"), i = e.map((o) => o.days_to_pay).filter((o) => typeof o == "number" && o >= 0).sort((o, a) => o - a);
        return { count: t, rating: Math.round(e.reduce((o, a) => o + a.rating, 0) / t * 10) / 10, paid_ok: n.length, paid_known: r.length, days: i.length ? i[Math.floor((i.length - 1) / 2)] : null, again: e.filter((o) => o.again).length, via_tor: e.filter((o) => o.via_tor).length };
      }, "Xo"), zu = /* @__PURE__ */ __name((e, t = /* @__PURE__ */ new Date()) => {
        let r = String(e || "").replace(/[’]/g, "'"), n = r.match(/\b(?:in|to|at|visiting)\s+([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ.'-]*(?:\s+[A-Za-zÀ-ÿ.'-]+){0,3})/), i = /\b(for|from|this|next|tomorrow|today|till|until|im|i'm|i|and|on)\b.*$/i, o = !n && r.trim().split(/\s+/).length <= 3 ? r.trim() : "", a = (n ? n[1].replace(i, "") : o).trim().replace(/[.,!?]+$/, ""), s = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, couple: 2, few: 3 }, l = r.match(/(\d+|a|one|two|three|four|five|six|seven|couple|few)\s*(?:of\s+)?(day|night|week)s?/i), u = l ? (Number(l[1]) || s[l[1].toLowerCase()] || 2) * (/week/i.test(l[2]) ? 7 : 1) : /weekend/i.test(r) ? 2 : 3;
        u = Math.max(1, Math.min(30, u));
        let c = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
        /tomorrow/i.test(r) && c.setUTCDate(c.getUTCDate() + 1);
        let d = new Date(c);
        d.setUTCDate(d.getUTCDate() + u - 1);
        let h = /* @__PURE__ */ __name((p) => p.toISOString().slice(0, 10), "h");
        return { city: a ? a.replace(/\b\w/g, (p) => p.toUpperCase()) : "", starts: h(c), ends: h(d), days: u };
      }, "zu"), Ku = /* @__PURE__ */ __name((e, t) => e.starts <= t.ends && t.starts <= e.ends, "Ku"), Dn = /* @__PURE__ */ __name((e, t) => {
        let r = /* @__PURE__ */ __name((n) => String(n || "").toLowerCase().replace(/[^a-z]/g, ""), "r");
        return !!r(e) && r(e) === r(t);
      }, "Dn"), zm = { one: 1, two: 2, three: 3, four: 4, five: 5, a: 1, an: 1 }, Km = /* @__PURE__ */ __name((e, t) => {
        let r = String(e || "").match(/\b(\d+|one|two|three|four|five|an?)\s+(tiktoks?|reels?|instagram reels?|stories|story|youtube (?:videos?|shorts?)|shorts?|videos?|posts?)\b/i);
        if (r) {
          let n = Number(r[1]) || zm[r[1].toLowerCase()] || 1, i = r[2].toLowerCase(), o = /tiktok/.test(i) ? "TikTok video" : /reel/.test(i) ? "Instagram Reel" : /stor/.test(i) ? "Instagram Story" : /short/.test(i) ? "YouTube Short" : /youtube/.test(i) ? "YouTube video" : /video/.test(i) ? "video" : "post";
          return `${n} ${o}${n > 1 ? "s" : ""}`;
        }
        return t || "1 post as described in the brief";
      }, "Km"), Wu = /* @__PURE__ */ __name((e) => {
        let t = String(e.text || ""), r = Pn(t), n = /\b(not interested|no thanks|we'?ll pass|pass on this|no budget|can'?t do|decline)\b/i.test(t), i = !n && /\b(yes|yep|deal|works|agreed|agree|sounds good|let'?s do it|go ahead|confirmed|approved|perfect)\b/i.test(t), o = Km(`${t} ${e.brief || ""}`, e.current?.deliverables), a = r ?? (e.current?.price_usd || null), s = new Date((e.now ?? Date.now()) + 14 * 864e5).toISOString().slice(0, 10), l = /* @__PURE__ */ __name((u) => `$${Math.round(u).toLocaleString("en-US")}`, "l");
        return n ? { status: "declined", reply: "Understood, thanks for letting us know. If the budget changes, just reply here." } : a && e.minRate > 0 && a < e.minRate ? { status: "countering", reply: `Thanks. For ${o} the rate is ${l(e.minRate)}. If that works, reply yes and I'll send the agreement and a secure payment link.`, price_usd: e.minRate, deliverables: o, deadline: s } : i && a ? { status: "agreed", reply: `Great, ${l(a)} for ${o}. Sending the agreement and a secure payment link now.`, price_usd: a, deliverables: o, deadline: s } : a ? { status: "countering", reply: `${l(a)} for ${o} works. Reply yes and I'll send the agreement and a secure payment link. Payment is held by Tor until the post is live.`, price_usd: a, deliverables: o, deadline: s } : { status: "question", reply: `Thanks for reaching out. What budget do you have in mind, and what should be posted?${e.minRate > 0 ? ` For reference, rates start at ${l(e.minRate)}.` : ""}` };
      }, "Wu");
    });
    Zo = U(() => {
      _();
      zt();
      ce();
      tt();
      Wm = /* @__PURE__ */ __name(() => (/* @__PURE__ */ new Date()).toISOString(), "Wm"), Jm = /* @__PURE__ */ __name((e) => `$${(e / 100).toLocaleString("en-US", { minimumFractionDigits: e % 100 ? 2 : 0, maximumFractionDigits: 2 })}`, "Jm"), Xm = /* @__PURE__ */ __name((e, t, r) => m("agent_events", { method: "POST", prefer: "return=minimal", body: { id: Ze(), owner_id: e, deal_id: null, agent: "payouts", kind: "action", title: t, body: r, status: "done", created_at: Wm() } }), "Xm"), Ju = /* @__PURE__ */ __name(async (e, t) => {
        let r = String(t || "").trim().toLowerCase().replace(/^@/, "").replace(/[^a-z0-9_.]/g, "").slice(0, 30);
        if (!r) return { error: "bad_code" };
        let n = (await m(`link_pages?handle=eq.${encodeURIComponent(r)}&select=user_id`))[0];
        return n ? n.user_id === e.id ? { error: "self_referral" } : (await m(`referrals?invitee_id=eq.${e.id}&select=*`))[0] ? { ok: true, already: true } : (await m(`agent_deals?owner_id=eq.${e.id}&brand_email=not.is.null&select=id&limit=1`)).length ? { error: "too_late" } : (await m("referrals", { method: "POST", prefer: "return=minimal", body: { invitee_id: e.id, referrer_id: n.user_id, code: r } }), { ok: true }) : { error: "bad_code" };
      }, "Ju"), Xu = /* @__PURE__ */ __name((e, t, r, n) => ge("transfers", { amount: e, currency: "usd", destination: t, ...n ? { source_transaction: n } : {}, transfer_group: r, metadata: { deal_id: r, kind: "referral" } }, { idem: `ref-${r}` }), "Xu"), Zu = /* @__PURE__ */ __name(async (e) => {
        if (!e.paid_cents) return null;
        let t = (await m(`referrals?invitee_id=eq.${e.owner_id}&select=*`))[0];
        if (!t || !qu(t.created_at) || (await m(`referral_payouts?deal_id=eq.${e.id}&select=id`)).length) return null;
        let r = Fu(e.paid_cents), n = (await m(`payout_accounts?owner_id=eq.${t.referrer_id}&select=*`))[0], i = "owed", o = null;
        if (n?.ready && P().pay) {
          let s = await Xu(r, n.stripe_account, e.id, e.stripe_charge);
          i = "paid", o = s.id;
        }
        await m("referral_payouts", { method: "POST", prefer: "return=minimal", body: { deal_id: e.id, referrer_id: t.referrer_id, amount_cents: r, status: i, transfer_id: o } });
        let a = (await m(`agent_settings?owner_id=eq.${e.owner_id}&select=profile`))[0]?.profile?.name || "A creator you brought in";
        return await Xm(t.referrer_id, `You earned ${Jm(r)}`, `${a} just got paid by ${e.counterparty}. You get 5% because they joined through you. It comes from Tor's fee, not theirs.${i === "owed" ? `

Set up payouts in Rules to receive it.` : ""}`), { amount: r, status: i };
      }, "Zu"), Qu = /* @__PURE__ */ __name(async (e) => {
        let t = (await m(`payout_accounts?owner_id=eq.${e}&select=*`))[0];
        if (!(!t?.ready || !P().pay)) for (let r of await m(`referral_payouts?referrer_id=eq.${e}&status=eq.owed&select=*`)) try {
          let n = await Xu(r.amount_cents, t.stripe_account, r.deal_id);
          await m(`referral_payouts?id=eq.${r.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "paid", transfer_id: n.id } });
        } catch {
        }
      }, "Qu"), ed = /* @__PURE__ */ __name(async (e) => {
        let t = (await m(`link_pages?user_id=eq.${e}&select=handle`))[0], [r, n] = await Promise.all([m(`referrals?referrer_id=eq.${e}&select=invitee_id`), m(`referral_payouts?referrer_id=eq.${e}&select=amount_cents,status`)]);
        return { link: t ? `${ee}/join/${t.handle}` : null, code: t?.handle || null, joined: r.length, earned_cents: n.reduce((i, o) => i + o.amount_cents, 0), owed_cents: n.filter((i) => i.status === "owed").reduce((i, o) => i + o.amount_cents, 0) };
      }, "ed"), td = /* @__PURE__ */ __name(async (e, t, r) => {
        let n = (await m(`agent_deals?id=eq.${encodeURIComponent(t)}&owner_id=eq.${e.id}&select=id,paid_out_at`))[0];
        return !n || !n.paid_out_at ? { error: "not_paid_out" } : (await m("receipts?on_conflict=deal_id", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal", body: { deal_id: n.id, owner_id: e.id, show_amount: !!r } }), { url: `${ee}/r/${Ho(n.id)}` });
      }, "td"), rd = /* @__PURE__ */ __name(async (e) => {
        let t = $u(e);
        if (!t) return null;
        let r = (await m(`receipts?deal_id=eq.${t}&select=*`))[0];
        if (!r) return null;
        let n = (await m(`agent_deals?id=eq.${t}&select=*`))[0];
        if (!n?.paid_out_at) return null;
        let [i, o] = await Promise.all([m(`agent_settings?owner_id=eq.${n.owner_id}&select=profile`), m(`link_pages?user_id=eq.${n.owner_id}&select=handle,name`)]), a = i[0]?.profile || {}, s = (a.verified || []).filter((u) => ie(n.owner_id, u)).map((u) => ({ platform: u.platform, handle: u.handle })), l = /* @__PURE__ */ __name((u, c) => u && c ? Math.max(0, Math.round((new Date(c).getTime() - new Date(u).getTime()) / 36e5)) : null, "l");
        return { creator: o[0]?.name || a.name || "A creator", handle: o[0]?.handle || null, brand: n.counterparty, deliverables: n.terms?.deliverables || n.title, amount_cents: r.show_amount ? we(n.paid_cents) : null, paid_before_post: !!n.paid_at && (!n.post_verified_at || n.paid_at < n.post_verified_at), hours_post_to_paid: l(n.post_verified_at, n.paid_out_at), days_total: Math.max(1, Math.round((new Date(n.paid_out_at).getTime() - new Date(n.created_at).getTime()) / 864e5)), paid_out_at: n.paid_out_at, verified: s };
      }, "rd");
    });
    Un = U(() => {
      _();
      zt();
      ce();
      Zo();
      tt();
      oe = /* @__PURE__ */ __name(() => (/* @__PURE__ */ new Date()).toISOString(), "oe"), M = /* @__PURE__ */ __name((e) => `$${e.toLocaleString("en-US", { minimumFractionDigits: e % 1 ? 2 : 0, maximumFractionDigits: 2 })}`, "M"), rt = /* @__PURE__ */ __name((e) => `${ee}/d/${vn(e)}`, "rt"), te = /* @__PURE__ */ __name(async (e) => (await m(`agent_deals?id=eq.${encodeURIComponent(e)}&select=*`))[0] || null, "te"), z = /* @__PURE__ */ __name(async (e, t) => {
        let r = await m(`agent_deals?id=eq.${e.id}`, { method: "PATCH", body: { ...t, updated_at: oe() } });
        return Object.assign(e, r?.[0] || t);
      }, "z"), j = /* @__PURE__ */ __name((e, t, r, n, i, o = "done", a) => m("agent_events", { method: "POST", prefer: "return=minimal", body: { id: Ze(), owner_id: e.owner_id, deal_id: e.id, agent: t, kind: r, title: n, body: i || null, status: o, meta: a || null, created_at: oe() } }), "j"), be = /* @__PURE__ */ __name(async (e) => {
        let t = (await m(`agent_settings?owner_id=eq.${e}&select=profile,rules`))[0];
        return { profile: t?.profile || {}, rules: { minRate: Number(t?.rules?.minRate) || 0, blocked: t?.rules?.blocked || [], autonomy: t?.rules?.autonomy || {} } };
      }, "be"), He = /* @__PURE__ */ __name(async (e, t) => {
        if (t.profile.name) return t.profile.name;
        let r = (await m(`link_pages?user_id=eq.${e}&select=name,handle`))[0];
        return r?.name || r?.handle || "the creator";
      }, "He"), Zm = /* @__PURE__ */ __name((e, t) => `${e} x ${t.counterparty}`, "Zm"), id = /* @__PURE__ */ __name(async (e) => m(`deal_messages?deal_id=eq.${e.id}&select=id,direction,body,status,created_at&order=created_at.asc&limit=40`), "id"), Qm = /* @__PURE__ */ __name(async (e, t, r, n) => {
        try {
          return await m("deal_messages", { method: "POST", prefer: "return=minimal", body: { deal_id: e.id, owner_id: e.owner_id, direction: "in", channel: r, body: t, ext_id: n } }), true;
        } catch (i) {
          if (i.code === "23505") return false;
          throw i;
        }
      }, "Qm"), Qo = /* @__PURE__ */ __name(async (e, t, r, n) => {
        let i = await Qe({ to: e.brand_email, subject: Zm(t, e), text: `${r}

Deal room: ${rt(e.id)}`, replyTo: Du(vn(e.id), ku) }), o = { status: i.id ? "sent" : "failed", ext_id: i.id ? `out-${i.id}` : null };
        try {
          n ? await m(`deal_messages?id=eq.${n}`, { method: "PATCH", prefer: "return=minimal", body: o }) : await m("deal_messages", { method: "POST", prefer: "return=minimal", body: { deal_id: e.id, owner_id: e.owner_id, direction: "out", channel: "email", body: r, ...o } });
        } catch (a) {
          a.code !== "23505" && console.error("deal message log failed", a?.message);
        }
        return i.id || await j(e, "pitch", "escalation", `Couldn't email ${e.counterparty}`, `${i.error === "email_not_configured" ? "Email sending isn\u2019t set up on Tor yet." : i.error}

The message is saved in the deal room: ${rt(e.id)}`, "pending"), !!i.id;
      }, "Qo"), Pe = /* @__PURE__ */ __name(async (e, t, r, n, i) => {
        let o = await He(e.owner_id, t), a = Go(n, o), s = await Qo(e, o, a);
        return s && await j(e, r, "action", i, a), s;
      }, "Pe"), ea = /* @__PURE__ */ __name(async (e, t, r) => {
        e.creator_email && await Qe({ to: e.creator_email, subject: t, text: `${r}

Open Tor: ${ee}/workspace` });
      }, "ea"), e_ = { name: "respond", description: "Your reply to the brand and the deal state after it.", input_schema: { type: "object", properties: { status: { type: "string", enum: ["agreed", "countering", "question", "needs_creator", "declined"], description: "agreed only when the brand has clearly accepted one specific price and specific deliverables." }, reply: { type: "string", description: "Email body to the brand. Under 120 words. No signature." }, price_usd: { type: "number", description: "The price on the table after this reply, if any." }, deliverables: { type: "string", description: 'Exactly what will be posted, e.g. "1 TikTok video, 30-60s".' }, deadline: { type: "string", description: "YYYY-MM-DD publish-by date if one was agreed." }, usage: { type: "string", description: "How the brand may use the content, if discussed." }, note_for_creator: { type: "string", description: "For needs_creator: the exact question the creator must answer." } }, required: ["status", "reply"] } }, t_ = /* @__PURE__ */ __name((e, t, r) => `You are Tor's negotiator agent. You email brands on behalf of the creator ${e} to close a fair deal quickly.
Rules you never break:
1. ${t.rules.minRate > 0 ? `Never agree to less than ${M(t.rules.minRate)} total.` : "The creator set no minimum; never go below what the brand offered."}
2. Never invent facts about the creator. Use only the profile given. If you need a fact you don't have, status needs_creator.
3. Never offer exclusivity, paid-ad usage, whitelisting or extra deliverables unless the brand asks and the price reflects it.
4. Anything legal, personal, about availability or about other brands: status needs_creator.
5. Short, warm, plain emails. No hype, no emojis, no sign-off: Tor adds the signature.
6. When the brand clearly accepts one price and specific deliverables, status agreed with exactly those terms. Tor then sends the agreement and a payment link; say so briefly.
7. Payment always goes through Tor before work starts, held until the post is live. Never ask for payment any other way.
${r ? "8. Terms are final and in the agreement. Do not change price, deliverables or dates. Answer questions; if they want changes, status needs_creator." : ""}`, "t_"), r_ = /* @__PURE__ */ __name((e, t, r, n, i) => JSON.stringify({ creator: { name: e, niche: t.profile.niche || "", platforms: t.profile.platforms || [], audience: t.profile.audience || "" }, brand: r.counterparty, original_offer: n, current_terms: r.terms, stage: r.stage, thread: i.filter((o) => o.status !== "draft" && o.status !== "skipped").slice(-12).map((o) => `${o.direction === "in" ? "Brand" : "Tor"}: ${o.body}`) }, null, 1), "r_"), nd = /* @__PURE__ */ __name((e, t) => `Thanks for this. The rate for ${t || "this"} starts at ${M(e)}. If that works, reply yes and I'll send the agreement and a secure payment link right away. Payment is held by Tor and only released once the post is live.`, "nd"), Tr = /* @__PURE__ */ __name(async (e, t, r, n) => {
        if (!await Qm(e, t, r, n)) return { duplicate: true };
        let i = await be(e.owner_id), o = await He(e.owner_id, i);
        if (["paid", "closed"].includes(e.stage) || e.refunded_at) return await j(e, "negotiator", "escalation", `${e.counterparty} wrote after the deal ended`, t, "pending"), { ok: true };
        e.stage === "pitch" && await z(e, { stage: "negotiate" });
        let a = !!e.contract, s = e.offer_id && (await m(`page_offers?id=eq.${e.offer_id}&select=budget_usd,brief`))[0] || null, l;
        if (P().ai) try {
          l = await Le(t_(o, i, a), r_(o, i, e, s, await id(e)), e_);
        } catch {
          return await j(e, "negotiator", "escalation", `Couldn't answer ${e.counterparty} automatically`, `${t}

Reply in the deal room or try again.`, "pending"), { ok: true };
        }
        else {
          if (a) return await j(e, "negotiator", "escalation", `${e.counterparty} wrote. Reply in the deal room`, t, "pending"), { ok: true };
          l = Wu({ text: t, minRate: i.rules.minRate, current: { price_usd: e.terms?.price_usd ?? (Number(e.value_usd) || void 0), deliverables: e.terms?.deliverables }, brief: s?.brief });
        }
        let u = String(l.status), c = String(l.reply || "").trim();
        if (a) return u === "needs_creator" || !c ? (await j(e, "negotiator", "escalation", `${e.counterparty} needs an answer from you`, `${l.note_for_creator || ""}

They wrote: ${t}`.trim(), "pending"), { ok: true }) : (await Pe(e, i, "negotiator", c, `Answered ${e.counterparty}`), { ok: true });
        if (u === "declined") return c && await Pe(e, i, "negotiator", c, `${e.counterparty} passed. Closed politely`), await z(e, { stage: "closed", next_step: `${e.counterparty} passed.` }), { ok: true };
        if (u === "needs_creator") return await j(e, "negotiator", "escalation", `${e.counterparty} asked something only you can answer`, `${l.note_for_creator || "See their message."}

They wrote: ${t}`, "pending"), await z(e, { next_step: "Waiting on you." }), { ok: true };
        if (u === "agreed") {
          let h = Er({ price_usd: l.price_usd, deliverables: l.deliverables, deadline: l.deadline, usage: l.usage }, i.rules, `${e.counterparty} ${s?.brief || ""}`);
          if (h.ok === true) return i.rules.autonomy.negotiator === "ask" ? (await j(e, "negotiator", "approval_request", `Agree ${M(h.terms.price_usd)} with ${e.counterparty}?`, `${h.terms.deliverables}${h.terms.deadline ? `, live by ${h.terms.deadline}` : ""}. You get ${M(we(Math.round(h.terms.price_usd * 100)) / 100)}.

They wrote: ${t}`, "pending", { agree: h.terms }), await z(e, { next_step: "Waiting for you to accept the terms." }), { ok: true }) : Mn(e, i, o, h.terms);
          let p = h;
          return p.counter ? (await Pe(e, i, "negotiator", nd(p.counter, l.deliverables), `Countered ${e.counterparty} at ${M(p.counter)}`), { ok: true }) : (await j(e, "guard", "escalation", `Held a deal with ${e.counterparty}`, `${p.reason}

They wrote: ${t}`, "pending"), { ok: true });
        }
        let d = Number(l.price_usd);
        return i.rules.minRate > 0 && d > 0 && d < i.rules.minRate ? (await Pe(e, i, "negotiator", nd(i.rules.minRate, l.deliverables), `Countered ${e.counterparty} at ${M(i.rules.minRate)}`), { ok: true }) : (c && await Pe(e, i, "negotiator", c, u === "countering" ? `Countered ${e.counterparty}${d > 0 ? ` at ${M(d)}` : ""}` : `Answered ${e.counterparty}`), await z(e, { next_step: `Waiting for ${e.counterparty} to reply.`, ...d > 0 ? { value_usd: d } : {} }), { ok: true });
      }, "Tr"), n_ = /* @__PURE__ */ __name((e) => `Tor's agent for ${e}, under their saved rules`, "n_"), Mn = /* @__PURE__ */ __name(async (e, t, r, n) => {
        let i = Pu({ dealId: e.id, creator: r, brand: e.counterparty, brandEmail: e.brand_email, terms: n, date: oe() }), o = { text: i, hash: Sn("sha256").update(i).digest("hex") }, a = t.rules.autonomy.contracts === "ask";
        return a || (o.creator_signed_at = oe(), o.creator_signed_by = n_(r)), await z(e, { terms: n, contract: o, value_usd: n.price_usd, title: n.deliverables.slice(0, 60), stage: "contract", next_step: a ? "Waiting for you to sign." : `Waiting for ${e.counterparty} to sign and pay.` }), a ? (await j(e, "contracts", "approval_request", `Sign the agreement with ${e.counterparty}?`, `${n.deliverables} for ${M(n.price_usd)}. You get ${M(we(Math.round(n.price_usd * 100)) / 100)}.

${i}`, "pending", { sign: true }), await Pe(e, t, "contracts", `We're agreed: ${n.deliverables} for ${M(n.price_usd)}. ${r} is signing the agreement now; I'll send it to you to sign the moment it's done.`, `Terms agreed with ${e.counterparty}`)) : (await j(e, "contracts", "action", `Agreed ${M(n.price_usd)} with ${e.counterparty} and signed for you`, i), await od(e, t, n)), { ok: true, agreed: true };
      }, "Mn"), od = /* @__PURE__ */ __name((e, t, r) => Pe(e, t, "contracts", `We're agreed: ${r.deliverables} for ${M(r.price_usd)}. Sign the agreement and pay here: ${rt(e.id)}

Payment is held by Tor and only released once the post is live. If it isn't published by the deadline, you get a full refund.`, `Sent the agreement to ${e.counterparty}`), "od"), ad = /* @__PURE__ */ __name(async (e, t) => {
        let r = (await m(`page_offers?id=eq.${encodeURIComponent(t)}&page_user_id=eq.${e.id}&select=*`))[0];
        if (!r) return { error: "offer_not_found" };
        let n = (await m(`agent_deals?offer_id=eq.${r.id}&select=*`))[0];
        if (n) return { deal: n };
        let i = oe(), [o] = await m("agent_deals", { method: "POST", body: { id: Ze(), owner_id: e.id, counterparty: r.brand, title: r.brief.slice(0, 60), stage: "negotiate", value_usd: Number(r.budget_usd), next_step: "Negotiator is replying.", brand_email: r.email, creator_email: e.email || null, offer_id: r.id, created_at: i, updated_at: i } });
        return await m(`page_offers?id=eq.${r.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "accepted" } }), await j(o, "you", "user", `You took ${r.brand}'s offer of ${M(Number(r.budget_usd))}`, r.brief), await Tr(o, `Offer of ${M(Number(r.budget_usd))}: ${r.brief}`, "web", `offer-${r.id}`), { deal: await te(o.id) };
      }, "ad"), i_ = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i, o_ = 25, sd = /* @__PURE__ */ __name(async (e, t, r, n, i) => {
        let o = String(r || "").trim().toLowerCase(), a = String(n || "").trim();
        if (!i_.test(o) || o.length > 200) return { error: "bad_email" };
        if (a.length < 40 || a.length > 5e3) return { error: "bad_pitch" };
        let s = await te(t);
        if (!s || s.owner_id !== e.id) return { error: "not_found" };
        if (s.brand_email) return { error: "already_sent" };
        let l = new Date(Date.now() - 864e5).toISOString();
        if ((await m(`agent_deals?owner_id=eq.${e.id}&brand_email=not.is.null&updated_at=gte.${encodeURIComponent(l)}&stage=eq.pitch&select=id`)).length >= o_) return { error: "pitch_limit" };
        let c = await be(s.owner_id), d = await He(s.owner_id, c);
        if (c.rules.blocked.some((p) => p.trim() && `${s.counterparty} ${s.title}`.toLowerCase().includes(p.trim().toLowerCase()))) return { error: "blocked_brand" };
        await z(s, { brand_email: o, creator_email: e.email || null, stage: "pitch", next_step: `Waiting for ${s.counterparty} to reply.` }), i && await m(`agent_events?id=eq.${encodeURIComponent(i)}&owner_id=eq.${e.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "approved" } });
        let h = await Qo(s, d, Go(a, d));
        return h && await j(s, "pitch", "action", `Sent your pitch to ${s.counterparty}`, `To ${o}. Your negotiator answers as soon as they reply.`), { deal: await te(s.id), sent: h };
      }, "sd"), ld = /* @__PURE__ */ __name(async (e, t, r) => {
        let n = (await m(`agent_events?id=eq.${encodeURIComponent(t)}&owner_id=eq.${e.id}&select=*`))[0];
        if (!n || n.status !== "pending") return { error: "not_pending" };
        let i = n.deal_id ? await te(n.deal_id) : null;
        if (!i || i.owner_id !== e.id || !i.brand_email) return { error: "not_found" };
        await m(`agent_events?id=eq.${n.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: r ? "approved" : "rejected" } });
        let o = await be(i.owner_id), a = await He(i.owner_id, o);
        if (n.meta?.draft_id) {
          let s = (await m(`deal_messages?id=eq.${n.meta.draft_id}&deal_id=eq.${i.id}&status=eq.draft&select=*`))[0];
          s && (r ? await Qo(i, a, s.body, s.id) : await m(`deal_messages?id=eq.${s.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "skipped" } }));
        }
        if (n.meta?.agree && !i.contract) if (r) {
          let s = Er(n.meta.agree, o.rules, i.counterparty);
          s.ok === true && await Mn(i, o, a, s.terms);
        } else await z(i, { next_step: `You turned down these terms. Tell ${i.counterparty} what works in the deal room thread.` });
        return n.meta?.sign && r && i.contract && !i.contract.creator_signed_at && (await z(i, { contract: { ...i.contract, creator_signed_at: oe(), creator_signed_by: a }, next_step: `Waiting for ${i.counterparty} to sign and pay.` }), await od(i, o, i.terms)), { deal: await te(i.id) };
      }, "ld"), a_ = /* @__PURE__ */ __name((e, t) => (t.profile.verified || []).filter((r) => ie(e, r)), "a_"), cd = /* @__PURE__ */ __name(async (e, t, r) => {
        let n = await te(t);
        if (!n || n.owner_id !== e.id || !n.brand_email) return { error: "not_found" };
        if (!n.paid_at || n.refunded_at) return { error: "not_paid" };
        if (n.post_verified_at) return { deal: n };
        let i = await be(n.owner_id), o = a_(n.owner_id, i), a = Bu(r, o);
        if (!a) return { error: "bad_url" };
        let s = false, l = true;
        try {
          if (a.platform === "tiktok") {
            let u = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(r)}`).then((c) => c.ok ? c.json() : null);
            s = a.owned && !!u && String(u.author_unique_id || "").toLowerCase() === a.handle;
          } else if (a.platform === "youtube") {
            let u = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${a.id}`)}`).then((d) => d.ok ? d.json() : null), c = String(u?.author_url || "").match(/youtube\.com\/@([^/?#]+)/i)?.[1]?.toLowerCase();
            s = !!c && o.some((d) => d.platform.toLowerCase() === "youtube" && d.handle.toLowerCase().replace(/^@/, "") === decodeURIComponent(c));
          } else if (a.platform === "bilibili") {
            let u = await fetch(`https://api.bilibili.com/x/web-interface/view?bvid=${a.id}`, { headers: { Referer: "https://www.bilibili.com/" } }).then((d) => d.ok ? d.json() : null), c = String(u?.data?.owner?.mid || "");
            s = !!c && o.some((d) => d.platform.toLowerCase() === "bilibili" && d.handle === c);
          } else l = false;
        } catch {
          l = false;
        }
        return l && !s ? { error: "not_your_post" } : l && s ? (await z(n, { post_url: r, post_verified_at: oe(), stage: "live", next_step: "Post confirmed. Paying you now." }), await j(n, "tracker", "action", "Confirmed your post is live on your account", r), { deal: (await Bn(n)).deal }) : (await z(n, { post_url: r, post_submitted_at: oe(), next_step: `Waiting for ${n.counterparty} to confirm the post (automatic after ${7} days).` }), await Pe(n, i, "tracker", `The post is live: ${r}

Please confirm it in the deal room so payment can be released: ${rt(n.id)}

If we don't hear from you within ${7} days, it counts as confirmed, as the agreement says.`, `Asked ${n.counterparty} to confirm the post`), { deal: await te(n.id), waiting: "brand_confirm" });
      }, "cd"), ta = /* @__PURE__ */ __name(async (e) => {
        if (!e.contract?.brand_signed_at || !e.terms) return { error: "not_signed" };
        if (e.paid_at) return { error: "already_paid" };
        if (!P().pay) return { error: "payments_not_configured" };
        if (e.stripe_session) {
          let i = await ge(`checkout/sessions/${e.stripe_session}`).catch(() => null);
          if (i?.status === "open" && i.url) return { url: i.url };
        }
        let t = Math.round(e.terms.price_usd * 100), r = await He(e.owner_id, await be(e.owner_id)), n = await ge("checkout/sessions", { mode: "payment", customer_email: e.brand_email, client_reference_id: e.id, line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: t, product_data: { name: `${e.terms.deliverables.slice(0, 200)} by ${r}` } } }], metadata: { deal_id: e.id }, payment_intent_data: { metadata: { deal_id: e.id }, transfer_group: e.id }, success_url: `${rt(e.id)}?paid=1`, cancel_url: rt(e.id) }, { idem: `checkout-${e.id}-${Math.floor(Date.now() / 36e5)}` });
        return await z(e, { stripe_session: n.id }), { url: n.url };
      }, "ta"), ra = /* @__PURE__ */ __name((e, t, r) => m(`campaigns?deal_id=eq.${e.id}`, { method: "PATCH", prefer: "return=minimal", body: { note: t, ...r ? { status: r } : {} } }).catch(() => null), "ra"), ud = /* @__PURE__ */ __name(async (e) => {
        let t = await ge(`checkout/sessions/${encodeURIComponent(e)}?expand[]=payment_intent`);
        if (t.payment_status !== "paid") return { skipped: "not_paid" };
        let r = await te(t.metadata?.deal_id || t.client_reference_id || "");
        if (!r || !r.terms) return { skipped: "no_deal" };
        if (r.paid_at) return { deal: r };
        let n = Math.round(r.terms.price_usd * 100);
        if (t.amount_total !== n || t.currency !== "usd") return await j(r, "payouts", "escalation", "A payment didn\u2019t match the agreement", `Expected ${M(n / 100)}, got ${(t.amount_total || 0) / 100} ${t.currency}. Nothing was released.`, "pending"), { skipped: "mismatch" };
        let i = t.payment_intent, o = typeof i == "object" ? typeof i.latest_charge == "string" ? i.latest_charge : i.latest_charge?.id : null;
        await z(r, { paid_at: oe(), paid_cents: n, fee_cents: Sr(n), stripe_charge: o, stage: "produce", next_step: `Make the post${r.terms.deadline ? ` by ${r.terms.deadline}` : ""}, then paste the link here.` }), await ra(r, "Paid. The creator is making it."), await j(r, "payouts", "action", `${r.counterparty} paid ${M(n / 100)}. Tor is holding it for you`, `You get ${M(we(n) / 100)} the moment your post is live. Paste the post link on this deal when it's up.`), await ea(r, `${r.counterparty} paid. Time to post`, `${r.counterparty} paid ${M(n / 100)} for: ${r.terms.deliverables}.
Tor is holding it. Make the post${r.terms.deadline ? ` by ${r.terms.deadline}` : ""}, then paste the link on the deal in Tor and you get ${M(we(n) / 100)}.`);
        let a = await be(r.owner_id);
        return await Pe(r, a, "payouts", `Payment received: ${M(n / 100)}. It's held by Tor until the post is live. We'll send you the link as soon as it's up.`, `Confirmed payment to ${r.counterparty}`), { deal: r };
      }, "ud"), Bn = /* @__PURE__ */ __name(async (e) => {
        if (e.transfer_id || e.refunded_at || !e.paid_at || !e.post_verified_at || !e.stripe_charge || !e.paid_cents) return { deal: e, held: "not_ready" };
        let t = (await m(`payout_accounts?owner_id=eq.${e.owner_id}&select=*`))[0], r = we(e.paid_cents);
        if (!t?.ready) return (await m(`agent_events?deal_id=eq.${e.id}&agent=eq.payouts&status=eq.pending&title=like.${encodeURIComponent("Set up payouts*")}&select=id`)).length || await j(e, "payouts", "escalation", `Set up payouts to receive ${M(r / 100)}`, "Your money is ready. Add where to send it (takes about 5 minutes with Stripe) and it goes out right away.", "pending", { payouts: true }), await z(e, { next_step: "Set up payouts to get your money." }), { deal: e, held: "no_payout_account" };
        let n = await ge(`charges/${e.stripe_charge}`);
        if (!n.paid || n.refunded || n.amount !== e.paid_cents) return await j(e, "payouts", "escalation", "Held a payout", "The brand\u2019s payment no longer matches. Tor is checking before sending anything.", "pending"), { deal: e, held: "charge_mismatch" };
        let i = await ge("transfers", { amount: r, currency: "usd", destination: t.stripe_account, source_transaction: e.stripe_charge, transfer_group: e.id, metadata: { deal_id: e.id } }, { idem: `release-${e.id}` });
        await z(e, { transfer_id: i.id, paid_out_at: oe(), stage: "paid", next_step: "Done." }), await ra(e, "Posted. All done.", "closed"), await j(e, "payouts", "action", `Paid you ${M(r / 100)}`, `Sent to your Stripe account. Tor kept ${M(Sr(e.paid_cents) / 100)} (20%).`), await Zu(e).catch((a) => console.error("referral", a)), await ea(e, `You got paid: ${M(r / 100)}`, `${M(r / 100)} from ${e.counterparty} is on its way to your bank through Stripe.`);
        let o = await be(e.owner_id);
        return await Pe(e, o, "payouts", `All done. The post is live (${e.post_url}) and payment has been released. Thanks for working with ${await He(e.owner_id, o)}.`, `Closed out with ${e.counterparty}`), { deal: e };
      }, "Bn"), s_ = /* @__PURE__ */ __name(async (e) => {
        let t = await m(`agent_deals?owner_id=eq.${e}&post_verified_at=not.is.null&transfer_id=is.null&refunded_at=is.null&select=*`);
        for (let r of t) await Bn(r).catch(() => null);
      }, "s_"), dd = /* @__PURE__ */ __name((e) => e.paid_at ? e.terms?.deadline ? /* @__PURE__ */ new Date(`${e.terms.deadline}T23:59:59Z`) : new Date(new Date(e.paid_at).getTime() + 30 * 864e5) : null, "dd"), fd = /* @__PURE__ */ __name((e, t = Date.now()) => {
        let r = dd(e);
        return !!r && !e.transfer_id && !e.post_verified_at && !e.post_url && !e.refunded_at && t > r.getTime();
      }, "fd"), na = /* @__PURE__ */ __name(async (e) => {
        let t = await be(e.owner_id), r = await He(e.owner_id, t), n = (await m(`link_pages?user_id=eq.${e.owner_id}&select=handle`))[0], i = (await id(e)).filter((a) => a.status === "sent" || a.direction === "in").map((a) => ({ from: a.direction === "in" ? "brand" : "tor", body: a.body, at: a.created_at })), o = dd(e);
        return { creator: r, handle: n?.handle || null, brand: e.counterparty, stage: e.stage, terms: e.terms, contract: e.contract ? { text: e.contract.text, hash: e.contract.hash, creator_signed: !!e.contract.creator_signed_at, brand_signed_at: e.contract.brand_signed_at || null, brand_signer: e.contract.brand_signer || null } : null, paid_at: e.paid_at, post_url: e.post_url, post_verified_at: e.post_verified_at, auto_confirm_at: e.post_submitted_at && !e.post_verified_at ? new Date(new Date(e.post_submitted_at).getTime() + 7 * 864e5).toISOString() : null, paid_out_at: e.paid_out_at, refunded_at: e.refunded_at, refund_from: o && !e.post_url && !e.transfer_id ? o.toISOString() : null, can_refund: fd(e), payments: P().pay, messages: i };
      }, "na"), pd = /* @__PURE__ */ __name(async (e, t) => {
        let r = String(t || "").trim();
        return r.length < 2 || r.length > 80 ? { error: "name_required" } : e.contract?.creator_signed_at ? e.contract.brand_signed_at ? { ok: true } : (await z(e, { contract: { ...e.contract, brand_signed_at: oe(), brand_signer: r }, next_step: `Waiting for ${e.counterparty} to pay.` }), await j(e, "contracts", "action", `${e.counterparty} signed`, `Signed by ${r}. Fingerprint ${e.contract.hash.slice(0, 16)}.`), { ok: true }) : { error: "creator_not_signed" };
      }, "pd"), hd = /* @__PURE__ */ __name(async (e) => !e.post_url || !e.paid_at || e.post_verified_at ? { error: "nothing_to_confirm" } : (await z(e, { post_verified_at: oe(), stage: "live", next_step: "Post confirmed. Paying you now." }), await j(e, "tracker", "action", `${e.counterparty} confirmed the post is live`, e.post_url), { ok: true, ...await Bn(e) }), "hd"), gd = /* @__PURE__ */ __name(async (e) => fd(e) ? (await ge("refunds", { charge: e.stripe_charge, metadata: { deal_id: e.id } }, { idem: `refund-${e.id}` }), await z(e, { refunded_at: oe(), stage: "closed", next_step: "Refunded: the post missed its deadline." }), await ra(e, "Refunded in full. The post missed its deadline.", "closed"), await j(e, "payouts", "action", `Refunded ${e.counterparty}`, "The post wasn\u2019t published by the deadline, so the brand got their money back as the agreement says."), await ea(e, `${e.counterparty} was refunded`, `The post for ${e.counterparty} wasn't published by the deadline, so they were refunded as the agreement says.`), { ok: true }) : { error: "not_refundable" }, "gd"), yd = /* @__PURE__ */ __name(async (e, t = "US") => {
        if (!P().pay) return { error: "payments_not_configured" };
        let r = (await m(`payout_accounts?owner_id=eq.${e.id}&select=*`))[0];
        if (!r) {
          let i = /^[A-Z]{2}$/.test(t) ? t : "US", o = await ge("accounts", { type: "express", country: i, email: e.email, capabilities: { transfers: { requested: true } }, ...i !== "US" ? { tos_acceptance: { service_agreement: "recipient" } } : {}, metadata: { owner_id: e.id } }, { idem: `acct-${e.id}` });
          [r] = await m("payout_accounts", { method: "POST", body: { owner_id: e.id, stripe_account: o.id, ready: false } });
        }
        return { url: (await ge("account_links", { account: r.stripe_account, type: "account_onboarding", refresh_url: `${ee}/workspace?payouts=retry`, return_url: `${ee}/workspace?payouts=done` })).url };
      }, "yd"), ia = /* @__PURE__ */ __name(async (e) => {
        let t = (await m(`payout_accounts?owner_id=eq.${e}&select=*`))[0];
        if (!t) return { connected: false, ready: false };
        if (!P().pay) return { connected: true, ready: !!t.ready };
        let r = await ge(`accounts/${t.stripe_account}`), n = !!r.payouts_enabled && r.capabilities?.transfers === "active";
        return n !== t.ready && await m(`payout_accounts?owner_id=eq.${e}`, { method: "PATCH", prefer: "return=minimal", body: { ready: n, updated_at: oe() } }), n && (await s_(e), await Qu(e)), { connected: true, ready: n };
      }, "ia"), md = /* @__PURE__ */ __name(async (e) => {
        let t = (await m(`payout_accounts?stripe_account=eq.${encodeURIComponent(e)}&select=owner_id`))[0];
        return t ? ia(t.owner_id) : { skipped: true };
      }, "md"), _d = /* @__PURE__ */ __name(async (e = Date.now()) => {
        let t = new Date(e - 7 * 864e5).toISOString(), r = await m(`agent_deals?post_url=not.is.null&post_verified_at=is.null&refunded_at=is.null&post_submitted_at=lt.${encodeURIComponent(t)}&select=*`), n = 0;
        for (let i of r) (await m(`deal_messages?deal_id=eq.${i.id}&direction=eq.in&created_at=gt.${encodeURIComponent(i.post_submitted_at)}&select=id&limit=1`)).length || (await z(i, { post_verified_at: oe(), stage: "live", next_step: "Post confirmed automatically. Paying you now." }), await j(i, "tracker", "action", `No reply from ${i.counterparty} in ${7} days, so the post counts as confirmed`, "As the agreement says. Releasing your payment."), await Bn(i).catch(() => null), n++);
        return { confirmed: n };
      }, "_d");
    });
    aa = U(() => {
      _();
      zt();
      ce();
      Un();
      tt();
      Wt = /* @__PURE__ */ __name(() => (/* @__PURE__ */ new Date()).toISOString(), "Wt"), wd = /* @__PURE__ */ __name((e) => (/* @__PURE__ */ new Date(`${e}T12:00:00Z`)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), "wd"), $r = /* @__PURE__ */ __name((e) => `$${Number(e).toLocaleString("en-US", { minimumFractionDigits: e % 1 ? 2 : 0, maximumFractionDigits: 2 })}`, "$r"), oa = /* @__PURE__ */ __name(async (e, t) => {
        let r = await m(`campaigns?id=eq.${e.id}`, { method: "PATCH", body: { ...t, updated_at: Wt() } });
        return Object.assign(e, r?.[0] || t);
      }, "oa"), l_ = /* @__PURE__ */ __name((e, t, r, n, i, o) => m("agent_events", { method: "POST", prefer: "return=minimal", body: { id: Ze(), owner_id: e, deal_id: null, agent: "scout", kind: i, title: t, body: r, status: n, meta: o, created_at: Wt() } }), "l_"), c_ = /* @__PURE__ */ __name(async (e) => {
        let [t, r, n] = await Promise.all([m("agent_settings?select=owner_id,profile,rules&limit=5000"), m("agent_deals?paid_out_at=not.is.null&select=owner_id&limit=20000"), m(`campaign_matches?campaign_id=eq.${e.id}&select=creator_id`)]), i = /* @__PURE__ */ new Map();
        for (let a of r) i.set(a.owner_id, (i.get(a.owner_id) || 0) + 1);
        let o = /* @__PURE__ */ new Set([e.brand_user_id, ...n.map((a) => a.creator_id)]);
        return t.filter((a) => (a.profile?.side || "creator") === "creator" && !o.has(a.owner_id)).map((a) => ({ id: a.owner_id, name: a.profile?.name || "Creator", niche: a.profile?.niche || "", platforms: a.profile?.platforms || [], verified: (a.profile?.verified || []).filter((s) => ie(a.owner_id, s)).map((s) => ({ platform: s.platform, followers: s.followers })), minRate: Number(a.rules?.minRate) || 0, blocked: a.rules?.blocked || [], dealsDone: i.get(a.owner_id) || 0 }));
      }, "c_"), u_ = { name: "pick", description: "Order the shortlisted creators from most to least suitable for this campaign.", input_schema: { type: "object", properties: { order: { type: "array", items: { type: "string" }, description: "Creator ids, best first. Only ids from the shortlist." }, reasons: { type: "object", additionalProperties: { type: "string" }, description: "One plain sentence per id: why they fit this campaign. Only facts given." } }, required: ["order", "reasons"] } }, Fn = /* @__PURE__ */ __name(async (e) => {
        let t = { brand: e.brand, brief: e.brief, deliverables: e.deliverables, budget_usd: Number(e.budget_usd), platforms: e.platforms || [] }, r = await c_(e), n = Uu(t, r);
        if (!n.length) {
          let x = e.status !== "no_match";
          return await oa(e, { status: "no_match", note: "No verified creator on Tor fits this yet. Tor checks again every day as creators join." }), x && await Qe({ to: e.brand_email, subject: `Your ${e.brand} campaign`, text: `No verified creator on Tor fits "${e.deliverables}" at ${$r(Number(e.budget_usd))} yet. Tor checks again every day as creators join, and emails you the moment one says yes.

${ee}/workspace` }), { matched: false };
        }
        let i = new Map(r.map((x) => [x.id, x])), o = n.slice(0, 8), a = o.map((x) => x.id), s = {};
        if (P().ai && o.length > 1) try {
          let x = await Le("You are Tor's matcher. Order creators by how well they fit a brand campaign: audience and niche fit first, then platform, reach and track record. Use only the facts given. Never invent followers, results or partnerships.", JSON.stringify({ campaign: t, shortlist: o.map((R) => {
            let k = i.get(R.id);
            return { id: R.id, niche: k.niche, verified: k.verified, deals_completed: k.dealsDone, rule_score: R.score };
          }) }), u_), S = (x.order || []).filter((R) => a.includes(R));
          a = [.../* @__PURE__ */ new Set([...S, ...a])], s = x.reasons || {};
        } catch {
        }
        let l = a[0], u = i.get(l), c = o.find((x) => x.id === l), d = u.verified.slice().sort((x, S) => (S.followers || 0) - (x.followers || 0))[0], h = String(s[l] || `${u.niche ? `Makes ${u.niche} content` : "Fits the brief"}, verified on ${d.platform}${d.followers ? ` with ${d.followers.toLocaleString("en-US")} followers` : ""}.`).slice(0, 300), [p] = await m("campaign_matches", { method: "POST", body: { campaign_id: e.id, creator_id: l, rank: a.indexOf(l) + 1, score: c.score, reason: h } });
        await oa(e, { status: "offered", note: null });
        let w = $r(we(Math.round(Number(e.budget_usd) * 100)) / 100);
        await l_(l, `${e.brand} wants you: ${$r(Number(e.budget_usd))}`, `${e.deliverables}${e.deadline ? `, live by ${wd(e.deadline)}` : ""}. You get ${w}.

${e.brief}

Why you: ${h}

Take it and Tor sends the agreement; ${e.brand} pays before you start. The offer is yours for ${On} hours.`, "pending", "approval_request", { match_id: p.id });
        let f = await Cn(l);
        return f && await Qe({ to: f, subject: `${e.brand} wants you: ${$r(Number(e.budget_usd))}`, text: `${e.brand} has a campaign that fits you.

${e.deliverables}${e.deadline ? `, live by ${wd(e.deadline)}` : ""}
Budget ${$r(Number(e.budget_usd))}. You get ${w}.

${e.brief}

Why you: ${h}

Take it or pass in Tor within ${On} hours: ${ee}/workspace` }), { matched: true, match_id: p.id };
      }, "Fn"), bd = /* @__PURE__ */ __name(async (e, t) => {
        if (!e.email) return { error: "email_required" };
        let r = Math.round(Number(t.budget_usd) * 100) / 100, n = String(t.deliverables || "").trim(), i = String(t.brief || "").trim(), o = String(t.brand || (await be(e.id)).profile.name || "").trim();
        if (!o) return { error: "brand_required" };
        if (!(r > 0) || r > 1e6) return { error: "bad_budget" };
        if (n.length < 3 || n.length > 500) return { error: "bad_deliverables" };
        if (!i || i.length > 1e3) return { error: "bad_brief" };
        let a = t.deadline && !isNaN(new Date(t.deadline).getTime()) ? new Date(t.deadline).toISOString().slice(0, 10) : null, s = (Array.isArray(t.platforms) ? t.platforms : []).map((c) => String(c).slice(0, 20)).slice(0, 12), [l] = await m("campaigns", { method: "POST", body: { brand_user_id: e.id, brand: o.slice(0, 80), brand_email: e.email, brief: i, deliverables: n, budget_usd: r, platforms: s, deadline: a } }), u = await Fn(l);
        return { campaign: (await m(`campaigns?id=eq.${l.id}&select=*`))[0], matched: u.matched };
      }, "bd"), xd = /* @__PURE__ */ __name(async (e, t, r) => {
        let n = (await m(`campaign_matches?id=eq.${encodeURIComponent(t)}&creator_id=eq.${e.id}&select=*`))[0];
        if (!n || n.status !== "offered") return { error: "not_pending" };
        let i = (await m(`campaigns?id=eq.${n.campaign_id}&select=*`))[0], o = (await m(`agent_events?owner_id=eq.${e.id}&status=eq.pending&select=id,meta`)).find((h) => h.meta?.match_id === n.id), a = /* @__PURE__ */ __name(async (h) => {
          o && await m(`agent_events?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: h } });
        }, "a");
        if (!r) return await m(`campaign_matches?id=eq.${n.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "passed", answered_at: Wt() } }), await a("rejected"), await Fn(i), { ok: true, passed: true };
        let s = await be(e.id), l = await He(e.id, s), u = Er({ price_usd: Number(i.budget_usd), deliverables: i.deliverables, deadline: i.deadline || void 0 }, s.rules, `${i.brand} ${i.brief}`);
        if (u.ok !== true) return { error: "breaks_your_rules", detail: u.reason };
        await m(`campaign_matches?id=eq.${n.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "accepted", answered_at: Wt() } }), await a("approved");
        let c = Wt(), [d] = await m("agent_deals", { method: "POST", body: { id: Ze(), owner_id: e.id, counterparty: i.brand, title: i.deliverables.slice(0, 60), stage: "negotiate", value_usd: Number(i.budget_usd), next_step: "Sending the agreement.", brand_email: i.brand_email, creator_email: e.email || null, created_at: c, updated_at: c } });
        return await oa(i, { status: "accepted", deal_id: d.id, room_url: rt(d.id), note: `${l} said yes.` }), await Mn(d, s, l, u.terms), { ok: true, deal: await te(d.id) };
      }, "xd"), Sd = /* @__PURE__ */ __name(async (e = Date.now()) => {
        let t = new Date(e - On * 36e5).toISOString(), r = await m(`campaign_matches?status=eq.offered&offered_at=lt.${encodeURIComponent(t)}&select=*`);
        for (let i of r) {
          await m(`campaign_matches?id=eq.${i.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "expired", answered_at: Wt() } });
          let o = (await m(`agent_events?owner_id=eq.${i.creator_id}&status=eq.pending&select=id,meta`)).find((s) => s.meta?.match_id === i.id);
          o && await m(`agent_events?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: { status: "rejected" } });
          let a = (await m(`campaigns?id=eq.${i.campaign_id}&select=*`))[0];
          a && a.status === "offered" && await Fn(a).catch(() => null);
        }
        let n = await m("campaigns?status=eq.no_match&select=*&limit=200");
        for (let i of n) await Fn(i).catch(() => null);
        return { expired: r.length, retried: n.length };
      }, "Sd");
    });
    Rd = {};
    Se(Rd, { default: /* @__PURE__ */ __name(() => Ad, "default") });
    __name(Ad, "Ad");
    kd = U(() => {
      _();
      ce();
      aa();
      Zo();
      Un();
      Ed = /* @__PURE__ */ new Set(["refer_claim", "refer_summary", "receipt_share", "campaign_create", "campaign_respond", "start", "pitch", "approve", "post", "payouts_connect", "payouts_status"]), d_ = /* @__PURE__ */ new Set(["receipt"]), f_ = /* @__PURE__ */ new Set(["room", "reply", "sign", "pay", "confirm_post", "refund"]);
    });
    $d = {};
    Se($d, { READ: /* @__PURE__ */ __name(() => qn, "READ"), default: /* @__PURE__ */ __name(() => Td, "default") });
    __name(Td, "Td");
    la = U(() => {
      _();
      ce();
      tt();
      sa = { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "Accept-Language": "en-US,en;q=0.9" }, p_ = /* @__PURE__ */ __name((e) => {
        let t = String(e).replace(/,/g, "").match(/([\d.]+)\s*(K|M|B|thousand|million|billion)?/i);
        if (!t) return 0;
        let r = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 };
        return Math.round(parseFloat(t[1]) * (r[(t[2] || "").toLowerCase()] || 1));
      }, "p_"), qn = { async TikTok(e) {
        let r = (await (await fetch(`https://www.tiktok.com/@${encodeURIComponent(e)}`, { headers: sa })).text()).match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
        if (!r) return null;
        let n = JSON.parse(r[1])?.__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo, i = n?.user, o = n?.statsV2 || n?.stats;
        return i?.uniqueId ? { handle: i.uniqueId, name: i.nickname || i.uniqueId, followers: Number(o?.followerCount) || 0 } : null;
      }, async YouTube(e) {
        let r = (await (await fetch(`https://www.youtube.com/@${encodeURIComponent(e)}`, { headers: sa })).text()).match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
        if (!r) return null;
        let n = JSON.parse(r[1]), o = (JSON.stringify(n.header || {}).match(/"content":"([^"]*subscribers)"/) || [])[1];
        if (!o) return null;
        let a = n.metadata?.channelMetadataRenderer || {};
        return { handle: (a.vanityChannelUrl || "").split("@")[1] || e, name: a.title || e, followers: p_(o) };
      }, async bilibili(e) {
        let t = e.replace(/\D/g, "");
        if (!t) return null;
        let r = await (await fetch(`https://api.bilibili.com/x/web-interface/card?mid=${t}`, { headers: { ...sa, Referer: "https://space.bilibili.com/" } })).json(), n = r?.data?.card;
        return n ? { handle: t, name: n.name, followers: Number(r.data.follower) || 0 } : null;
      } }, h_ = /* @__PURE__ */ __name((e, t) => {
        let r = String(t || "").trim().replace(/^https?:\/\/[^/]+\//i, "").replace(/^@/, "").split(/[/?#\s]/)[0].replace(/^@/, "");
        return e === "bilibili" && (r = r.replace(/\D/g, "")), r.slice(0, 40);
      }, "h_");
    });
    Id = {};
    Se(Id, { default: /* @__PURE__ */ __name(() => vd, "default") });
    __name(vd, "vd");
    Cd = U(() => {
      _();
      ce();
      la();
      tt();
      jn = /* @__PURE__ */ __name((e, t, r) => P().db ? m("fun_events", { method: "POST", prefer: "return=minimal", body: { kind: e, verdict: t || null, amount: r ?? null } }).catch(() => null) : null, "jn"), K = /* @__PURE__ */ __name((e, t) => String(e || "").trim().slice(0, t), "K"), nt = /* @__PURE__ */ __name((e) => `$${Math.round(e).toLocaleString("en-US")}`, "nt"), g_ = { name: "verdict", description: "Judge a brand deal message a creator received.", input_schema: { type: "object", properties: { verdict: { type: "string", enum: ["scam", "suspicious", "legit"] }, headline: { type: "string", description: 'Five words or fewer, e.g. "Classic fake brand deal."' }, red_flags: { type: "array", items: { type: "string" }, description: "Up to 4 specific signs, quoting the message where possible. Empty if none." }, next_step: { type: "string", description: "One sentence: what the creator should do now." } }, required: ["verdict", "headline", "red_flags", "next_step"] } }, y_ = 'You check brand deal messages creators receive for scams. Common scams: fake brands or lookalike domains, upfront fees or "shipping" payments, asking for logins or 2FA codes, overpayment and refund requests, crypto or gift card payment, links to "contract" files that are executables, Gmail addresses posing as big brands, pressure to act today, payment only "after" posting with no contract. Be specific and calm. If it looks like a normal outreach, say legit. Never invent facts about the brand.', m_ = { name: "roast", description: "Roast a creator pitch or media kit, then fix it.", input_schema: { type: "object", properties: { roast: { type: "string", description: "Funny, sharp, never cruel about the person. Under 45 words. About the writing only." }, score: { type: "integer", minimum: 1, maximum: 10 }, fixed: { type: "string", description: "The same pitch rewritten to get a yes. Under 90 words. Keep their facts; invent nothing." } }, required: ["roast", "score", "fixed"] } }, __ = { name: "reply", description: "Your reply as the creator's agent.", input_schema: { type: "object", properties: { reply: { type: "string", description: "Under 35 words. Confident, friendly, a little witty. Never insult the brand." }, counter_usd: { type: "number", description: "Your price after this reply." } }, required: ["reply", "counter_usd"] } }, w_ = `You are Tor's AI agent negotiating for Mia, a demo creator (fictional, 120K TikTok followers, cooking). A visitor is playing a brand and trying to lowball you. Mia's real price for one TikTok is $1,500 and she never goes below $${Et}. Hold firm, explain value in one line, counter. If they offer at or above $${Et}, accept warmly. This is a game; keep it fun.`;
    });
    Ld = {};
    Se(Ld, { default: /* @__PURE__ */ __name(() => Od, "default") });
    __name(Od, "Od");
    Pd = U(() => {
      _();
      ce();
      Un();
      aa();
      tt();
      b_ = /* @__PURE__ */ __name((e) => e.replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, `
`).replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"'), "b_"), x_ = (jo.match(/@([^>\s]+)/)?.[1] || "torlabs.xyz").toLowerCase();
    });
    Dd = {};
    Se(Dd, { default: /* @__PURE__ */ __name(() => Nd, "default") });
    __name(Nd, "Nd");
    __name(S_, "S_");
    Md = U(() => {
      _();
      ce();
    });
    jd = {};
    Se(jd, { PROVIDERS: /* @__PURE__ */ __name(() => Ir, "PROVIDERS"), default: /* @__PURE__ */ __name(() => qd, "default") });
    __name(qd, "qd");
    Hd = U(() => {
      _();
      zt();
      ce();
      it = /* @__PURE__ */ __name((e) => new URLSearchParams(e).toString(), "it"), Hn = /* @__PURE__ */ __name(async (e, t, r = {}) => {
        let n = await fetch(e, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", ...r }, body: t }), i = await n.json().catch(() => ({}));
        if (!n.ok) throw new Error(i.error_description || i.error?.message || i.error || `token ${n.status}`);
        return i;
      }, "Hn"), Yn = /* @__PURE__ */ __name(async (e, t = {}) => {
        let r = await fetch(e, { headers: t }), n = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(n.error?.message || `profile ${r.status}`);
        return n;
      }, "Yn"), Ir = { Instagram: { env: ["INSTAGRAM_CLIENT_ID", "INSTAGRAM_CLIENT_SECRET"], authorize: /* @__PURE__ */ __name((e) => `https://www.instagram.com/oauth/authorize?${it({ client_id: e.id, redirect_uri: e.redirect, response_type: "code", scope: "instagram_business_basic", state: e.state })}`, "authorize"), token: /* @__PURE__ */ __name(async (e) => (await Hn("https://api.instagram.com/oauth/access_token", it({ client_id: e.id, client_secret: e.secret, grant_type: "authorization_code", redirect_uri: e.redirect, code: e.code }))).access_token, "token"), profile: /* @__PURE__ */ __name(async (e) => {
        let t = await Yn(`https://graph.instagram.com/me?fields=user_id,username,followers_count&access_token=${encodeURIComponent(e)}`);
        return { handle: t.username, followers: t.followers_count };
      }, "profile") }, TikTok: { env: ["TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET"], authorize: /* @__PURE__ */ __name((e) => `https://www.tiktok.com/v2/auth/authorize/?${it({ client_key: e.id, redirect_uri: e.redirect, response_type: "code", scope: "user.info.basic,user.info.profile,user.info.stats", state: e.state, code_challenge: e.challenge, code_challenge_method: "S256" })}`, "authorize"), token: /* @__PURE__ */ __name(async (e) => (await Hn("https://open.tiktokapis.com/v2/oauth/token/", it({ client_key: e.id, client_secret: e.secret, code: e.code, grant_type: "authorization_code", redirect_uri: e.redirect, code_verifier: e.verifier }))).access_token, "token"), profile: /* @__PURE__ */ __name(async (e) => {
        let t = await Yn("https://open.tiktokapis.com/v2/user/info/?fields=open_id,username,follower_count", { Authorization: `Bearer ${e}` });
        return { handle: t.data?.user?.username, followers: t.data?.user?.follower_count };
      }, "profile") }, YouTube: { env: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"], authorize: /* @__PURE__ */ __name((e) => `https://accounts.google.com/o/oauth2/v2/auth?${it({ client_id: e.id, redirect_uri: e.redirect, response_type: "code", scope: "https://www.googleapis.com/auth/youtube.readonly", access_type: "online", prompt: "select_account", state: e.state, code_challenge: e.challenge, code_challenge_method: "S256" })}`, "authorize"), token: /* @__PURE__ */ __name(async (e) => (await Hn("https://oauth2.googleapis.com/token", it({ client_id: e.id, client_secret: e.secret, code: e.code, grant_type: "authorization_code", redirect_uri: e.redirect, code_verifier: e.verifier }))).access_token, "token"), profile: /* @__PURE__ */ __name(async (e) => {
        let r = (await Yn("https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true", { Authorization: `Bearer ${e}` })).items?.[0];
        if (!r) throw new Error("no_channel");
        return { handle: String(r.snippet?.customUrl || r.id).replace(/^@/, ""), followers: r.statistics?.hiddenSubscriberCount ? void 0 : Number(r.statistics?.subscriberCount) };
      }, "profile") }, X: { env: ["X_CLIENT_ID", "X_CLIENT_SECRET"], authorize: /* @__PURE__ */ __name((e) => `https://x.com/i/oauth2/authorize?${it({ response_type: "code", client_id: e.id, redirect_uri: e.redirect, scope: "users.read tweet.read", state: e.state, code_challenge: e.challenge, code_challenge_method: "S256" })}`, "authorize"), token: /* @__PURE__ */ __name(async (e) => (await Hn("https://api.x.com/2/oauth2/token", it({ code: e.code, grant_type: "authorization_code", redirect_uri: e.redirect, code_verifier: e.verifier, client_id: e.id }), { Authorization: "Basic " + A.Buffer.from(`${e.id}:${e.secret}`).toString("base64") })).access_token, "token"), profile: /* @__PURE__ */ __name(async (e) => {
        let t = await Yn("https://api.x.com/2/users/me?user.fields=public_metrics", { Authorization: `Bearer ${e}` });
        return { handle: t.data?.username, followers: t.data?.public_metrics?.followers_count };
      }, "profile") } }, Bd = /* @__PURE__ */ __name(() => Object.keys(Ir).filter((e) => Ir[e].env.every((t) => !!globalThis.TOR_ENV[t])), "Bd"), Fd = /* @__PURE__ */ __name((e) => globalThis.TOR_ENV.PUBLIC_ORIGIN || `https://${e.headers["x-forwarded-host"] || e.headers.host}`, "Fd"), Ud = /* @__PURE__ */ __name((e) => `${Fd(e)}/api/oauth`, "Ud"), vr = /* @__PURE__ */ __name((e, t, r) => {
        e.status(302).setHeader("Location", `${Fd(t)}/?${r}`), e.end();
      }, "vr");
    });
    Vd = {};
    Se(Vd, { default: /* @__PURE__ */ __name(() => Yd, "default") });
    __name(Yd, "Yd");
    __name(E_, "E_");
    Gd = U(() => {
      _();
      ce();
    });
    Kd = {};
    Se(Kd, { default: /* @__PURE__ */ __name(() => zd, "default") });
    __name(zd, "zd");
    __name($_, "$_");
    Wd = U(() => {
      _();
      ce();
      tt();
      ae = /* @__PURE__ */ __name((e, t) => String(e || "").trim().slice(0, t), "ae"), B = encodeURIComponent, A_ = /* @__PURE__ */ __name(() => new Date(Date.now() - 864e5).toISOString(), "A_"), Gn = /* @__PURE__ */ __name((e) => `(${e.map(B).join(",")})`, "Gn"), R_ = /* @__PURE__ */ __name((e, ...t) => {
        for (let r of t) for (let n of Array.isArray(r) ? r : []) if (ie(e, n)) return n;
        return null;
      }, "R_"), At = /* @__PURE__ */ __name(async (e) => {
        let t = /* @__PURE__ */ new Map();
        if (!e.length) return t;
        let [r, n] = await Promise.all([m(`link_pages?user_id=in.${Gn(e)}&select=user_id,handle,name,verified,published`).catch(() => []), m(`network_profiles?user_id=in.${Gn(e)}&select=user_id,name,verified`).catch(() => [])]), i = new Map(r.map((a) => [a.user_id, a])), o = new Map(n.map((a) => [a.user_id, a]));
        for (let a of e) {
          let s = i.get(a), l = o.get(a), u = R_(a, s?.verified, l?.verified);
          u && t.set(a, { id: a, handle: u.handle, platform: u.platform, followers: u.followers ?? null, page: s?.published ? s.handle : null, name: s?.name || l?.name || u.handle });
        }
        return t;
      }, "At"), k_ = /* @__PURE__ */ __name(async (e) => {
        let t = await ue(e);
        if (!t) return { error: "login_required" };
        let r = (await At([t.id])).get(t.id);
        return r ? { user: t, who: r } : { error: "verify_first" };
      }, "k_"), Vn = /* @__PURE__ */ __name((e) => e ? { handle: e.handle, platform: e.platform, followers: e.followers, page: e.page, name: e.name } : null, "Vn"), ca = /* @__PURE__ */ __name(async (e, t, r) => (await m(`${e}?${t}=eq.${B(r)}&created_at=gte.${B(A_())}&select=${t}`).catch(() => [])).length, "ca"), T_ = { name: "trip", description: "Read a creator's travel plan.", input_schema: { type: "object", properties: { city: { type: "string", description: 'The city they will be in, properly capitalized in English, e.g. "Singapore", "Mexico City". Empty if none.' }, days: { type: "integer", minimum: 1, maximum: 30, description: "How many days they are there. 3 if not said." }, starts_in_days: { type: "integer", minimum: 0, maximum: 365, description: "Days from today until they arrive. 0 if now or not said." }, looking_for: { type: "string", description: 'Who they want to meet, under 12 words, e.g. "food creators to shoot with". Empty if not said.' } }, required: ["city", "days", "starts_in_days", "looking_for"] } };
    });
    Zd = {};
    Se(Zd, { READERS: /* @__PURE__ */ __name(() => Jd, "READERS"), default: /* @__PURE__ */ __name(() => Xd, "default") });
    __name(Xd, "Xd");
    Qd = U(() => {
      _();
      ce();
      v_ = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", Jd = { TikTok: /* @__PURE__ */ __name((e) => `https://www.tiktok.com/@${e}`, "TikTok"), YouTube: /* @__PURE__ */ __name((e) => `https://www.youtube.com/@${e}/about`, "YouTube"), Pinterest: /* @__PURE__ */ __name((e) => `https://www.pinterest.com/${e}/`, "Pinterest"), bilibili: /* @__PURE__ */ __name((e) => `https://space.bilibili.com/${e}`, "bilibili") };
    });
    _();
    _();
    Vc = Qt(Yc(), 1);
    Gc = Qt(Lt(), 1);
    pr = Qt(fe(), 1);
    So = /* @__PURE__ */ __name((e, t, r) => Object.defineProperty(e, t, { configurable: true, enumerable: true, get() {
      let n = r();
      return Object.defineProperty(e, t, { value: n, writable: true, configurable: true, enumerable: true }), n;
    }, set(n) {
      Object.defineProperty(e, t, { value: n, writable: true, configurable: true, enumerable: true });
    } }), "So");
    Eo = /* @__PURE__ */ __name((e, t) => typeof e == "string" ? pr.Buffer.from(e, t || "utf8") : pr.Buffer.from(e.buffer ? e : new Uint8Array(e)), "Eo");
    Ao = class extends Gc.EventEmitter {
      static {
        __name(this, "Ao");
      }
      constructor(t) {
        super(), this.statusCode = 200, this.headersSent = false, this.finished = false, this.writableEnded = false, this._h = /* @__PURE__ */ new Map(), this._ready = t, this._w = null;
      }
      setHeader(t, r) {
        return this.headersSent ? this : (this._h.set(String(t).toLowerCase(), r), this);
      }
      getHeader(t) {
        return this._h.get(String(t).toLowerCase());
      }
      getHeaders() {
        return Object.fromEntries(this._h);
      }
      getHeaderNames() {
        return [...this._h.keys()];
      }
      hasHeader(t) {
        return this._h.has(String(t).toLowerCase());
      }
      removeHeader(t) {
        this._h.delete(String(t).toLowerCase());
      }
      appendHeader(t, r) {
        let n = this.getHeader(t);
        return this.setHeader(t, n == null ? r : [].concat(n, r));
      }
      writeHead(t, r, n) {
        this.statusCode = t;
        let i = typeof r == "object" && r ? r : n;
        if (Array.isArray(i)) for (let o = 0; o < i.length; o += 2) this.setHeader(i[o], i[o + 1]);
        else for (let o in i || {}) this.setHeader(o, i[o]);
        return this;
      }
      _headers() {
        let t = new Headers();
        for (let [r, n] of this._h) n == null || r === "content-length" || r === "transfer-encoding" || r === "connection" || (Array.isArray(n) ? n.forEach((i) => t.append(r, String(i))) : t.set(r, String(n)));
        return t;
      }
      _open() {
        if (this.headersSent) return;
        if (this.headersSent = true, [101, 204, 205, 304].includes(this.statusCode)) {
          this._ready(new Response(null, { status: this.statusCode, headers: this._headers() }));
          return;
        }
        let r = new ReadableStream({ start: /* @__PURE__ */ __name((n) => {
          this._w = n;
        }, "start"), cancel: /* @__PURE__ */ __name(() => {
          this._w = null, this.emit("close");
        }, "cancel") });
        this._ready(new Response(r, { status: this.statusCode, headers: this._headers() }));
      }
      flushHeaders() {
        this._open();
      }
      write(t, r, n) {
        if (typeof r == "function" && (n = r, r = void 0), this._open(), t != null && this._w) try {
          this._w.enqueue(new Uint8Array(Eo(t, r)));
        } catch {
        }
        return n && queueMicrotask(n), true;
      }
      end(t, r, n) {
        if (typeof t == "function" && (n = t, t = void 0), typeof r == "function" && (n = r, r = void 0), this.writableEnded) return this;
        if (this.writableEnded = true, this.headersSent) {
          if (t != null && this._w) try {
            this._w.enqueue(new Uint8Array(Eo(t, r)));
          } catch {
          }
          try {
            this._w?.close();
          } catch {
          }
        } else {
          this.headersSent = true;
          let i = [101, 204, 205, 304].includes(this.statusCode) || this._head;
          this._ready(new Response(i || t == null || t === "" ? null : new Uint8Array(Eo(t, r)), { status: this.statusCode, headers: this._headers() }));
        }
        return this.finished = true, queueMicrotask(() => {
          this.emit("finish"), this.emit("close"), n?.();
        }), this;
      }
      status(t) {
        return this.statusCode = t, this;
      }
      json(t) {
        return this.hasHeader("content-type") || this.setHeader("content-type", "application/json; charset=utf-8"), this.end(JSON.stringify(t));
      }
      send(t) {
        return t == null ? this.end() : typeof t == "object" && !(t instanceof Uint8Array) && !(t instanceof ArrayBuffer) ? this.json(t) : (this.hasHeader("content-type") || this.setHeader("content-type", typeof t == "string" ? "text/html; charset=utf-8" : "application/octet-stream"), this.end(typeof t == "number" || typeof t == "boolean" ? String(t) : t));
      }
      redirect(t, r) {
        let [n, i] = typeof t == "number" ? [t, r] : [307, t];
        return this.statusCode = n, this.setHeader("location", i), this.end();
      }
    };
    __name(zc, "zc");
    I_ = { agent: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Cu(), Iu)), "agent"), deal: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (kd(), Rd)), "deal"), fun: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Cd(), Id)), "fun"), hooks: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Pd(), Ld)), "hooks"), network: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Md(), Dd)), "network"), oauth: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Hd(), jd)), "oauth"), page: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Gd(), Vd)), "page"), people: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Wd(), Kd)), "people"), rate: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (la(), $d)), "rate"), verify: /* @__PURE__ */ __name(() => Promise.resolve().then(() => (Qd(), Zd)), "verify") };
    __name(R1, "R1");
  }
});

// .wrangler/tmp/bundle-CFIfmS/middleware-loader.entry.ts
init_checked_fetch();
init_modules_watch_stub();

// .wrangler/tmp/bundle-CFIfmS/middleware-insertion-facade.js
init_checked_fetch();
init_modules_watch_stub();

// .wrangler/tmp/pages-YvxxhR/aoex9175hf5.js
init_checked_fetch();
init_modules_watch_stub();

// .wrangler/tmp/pages-YvxxhR/bundledWorker-0.11887917368134748.mjs
init_checked_fetch();
init_modules_watch_stub();
var NAMES = /* @__PURE__ */ new Set(["agent", "deal", "fun", "hooks", "network", "oauth", "page", "people", "rate", "verify"]);
var index_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const name = /^\/api\/([a-z]+)\/?$/.exec(url.pathname)?.[1];
    if (!name) return env.ASSETS.fetch(request);
    if (!NAMES.has(name)) return Response.json({ error: "not_found" }, { status: 404 });
    const own = globalThis.TOR_ENV ??= {};
    for (const k in env) if (k.startsWith("TOR_") && typeof env[k] === "string") own[k.slice(4)] = env[k];
    try {
      return await (await Promise.resolve().then(() => (init_api(), api_exports))).handle(name, request, ctx);
    } catch (e) {
      console.error(name, e?.message);
      return Response.json({ error: "unavailable" }, { status: 503 });
    }
  }
};

// ../wr/node_modules/wrangler/templates/pages-dev-util.ts
init_checked_fetch();
init_modules_watch_stub();
function isRoutingRuleMatch(pathname, routingRule) {
  if (!pathname) {
    throw new Error("Pathname is undefined.");
  }
  if (!routingRule) {
    throw new Error("Routing rule is undefined.");
  }
  const ruleRegExp = transformRoutingRuleToRegExp(routingRule);
  return pathname.match(ruleRegExp) !== null;
}
__name(isRoutingRuleMatch, "isRoutingRuleMatch");
function transformRoutingRuleToRegExp(rule) {
  let transformedRule;
  if (rule === "/" || rule === "/*") {
    transformedRule = rule;
  } else if (rule.endsWith("/*")) {
    transformedRule = `${rule.substring(0, rule.length - 2)}(/*)?`;
  } else if (rule.endsWith("/")) {
    transformedRule = `${rule.substring(0, rule.length - 1)}(/)?`;
  } else if (rule.endsWith("*")) {
    transformedRule = rule;
  } else {
    transformedRule = `${rule}(/)?`;
  }
  transformedRule = `^${transformedRule.replaceAll(/\./g, "\\.").replaceAll(/\*/g, ".*")}$`;
  return new RegExp(transformedRule);
}
__name(transformRoutingRuleToRegExp, "transformRoutingRuleToRegExp");

// .wrangler/tmp/pages-YvxxhR/aoex9175hf5.js
var define_ROUTES_default = { version: 1, include: ["/api/*"], exclude: [] };
var routes = define_ROUTES_default;
var pages_dev_pipeline_default = {
  fetch(request, env, context) {
    const { pathname } = new URL(request.url);
    for (const exclude of routes.exclude) {
      if (isRoutingRuleMatch(pathname, exclude)) {
        return env.ASSETS.fetch(request);
      }
    }
    for (const include of routes.include) {
      if (isRoutingRuleMatch(pathname, include)) {
        const workerAsHandler = index_default;
        if (workerAsHandler.fetch === void 0) {
          throw new TypeError("Entry point missing `fetch` handler");
        }
        return workerAsHandler.fetch(request, env, context);
      }
    }
    return env.ASSETS.fetch(request);
  }
};

// ../wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
init_checked_fetch();
init_modules_watch_stub();
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
init_checked_fetch();
init_modules_watch_stub();
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-CFIfmS/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = pages_dev_pipeline_default;

// ../wr/node_modules/wrangler/templates/middleware/common.ts
init_checked_fetch();
init_modules_watch_stub();
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-CFIfmS/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=aoex9175hf5.js.map
