/* A shop as a small thing to turn in the hand: one of the 44 in site/img/shops, built and lit by scripts/art/shops (README there), drawn by
   the visitor's own graphics chip. Its light was worked out ahead, once for the day and once for the night, and is laid over its colors here;
   what this file does is mix the two, raise the color out of white plaster from the ground up, light the lamps, and write a name on the board.
     plToy.read(buffer)            a .shop file, ready to show
     plToy.Toy(canvas, { keep })   → show(shop), sign(face, glow), draw(state), spot(point); null where the browser has no WebGL.
                                   soft says the browser draws without a graphics chip, so it is asked for few pictures
                                   ready() and bring(shop, rest) are the slow ways to begin, for a page somebody is already reading
   Nothing here runs by itself: whoever holds it draws when something moves (site/someday.js). */
(() => {
  const VS = `precision highp float;attribute vec3 p;attribute vec2 t;attribute vec4 c,g;uniform mat4 M;uniform vec3 lo,hi;uniform float open;varying vec2 uv;varying vec3 al,gl,w;varying float k,e;void main(){vec3 q=mix(lo,hi,p);k=floor(c.a*255.+.5);if(abs(k-4.)<.5)q.z=mix(-.02,q.z,open);w=q;uv=t;al=pow(c.rgb,vec3(2.2));gl=pow(g.rgb,vec3(2.2));e=g.a*8.;gl_Position=M*vec4(q,1.);if(abs(k-4.)<.5&&open<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
  const FS = `precision highp float;uniform sampler2D day,night;uniform float rd,rn,nt,lit,paint,time,expo,top;varying vec2 uv;varying vec3 al,gl,w;varying float k,e;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec3 tone(vec3 c){c*=expo;float x=min(c.r,min(c.g,c.b)),o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<.76)return c;float d=.24,n=1.-d*d/(p+d-.76);c*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(c,vec3(n),g);}
void main(){vec3 D=pow(texture2D(day,uv).rgb,vec3(2.2))*rd,N=pow(texture2D(night,uv).rgb,vec3(2.2))*rn;float edge=w.z+.34*(ns(w.xy*2.3)-.5)+.10*(ns(w.xy*9.+w.z*7.)-.5);float line=mix(-.5,top+.5,paint);float on=smoothstep(line+.02,line-.10,edge);if(abs(k-6.)<.5)on=1.;
vec3 plaster=vec3(.86,.835,.785);vec3 a=mix(plaster,al,on);float rim=smoothstep(.16,.0,abs(edge-line+.03))*step(.001,paint)*step(paint,.999)*(abs(k-6.)<.5?0.:1.);
if(abs(k-3.)<.5){float s=ns(w.xy*vec2(3.,5.)+vec2(time*.25,time*.12))+ns(w.xy*vec2(5.,3.)-vec2(time*.2,-time*.16));a*=mix(1.,.86+.16*s,on);}
vec3 L=mix(D,mix(D*vec3(.040,.058,.105),N+D*.035,lit),nt);vec3 c=a*L;float em=nt*lit*on;if(abs(k-1.)<.5)c+=gl*e*.42*em;if(abs(k-2.)<.5)c+=gl*e*.62*em*(.82+.18*ns(w.xz*6.));c+=vec3(.30,.55,1.)*rim*.55;c=tone(c);gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.);}`;
  const QV = `precision highp float;attribute vec2 p;uniform mat4 M;uniform vec3 a,b,c,d;uniform float grow;varying vec2 uv;void main(){vec2 q=(p-.5)*grow+.5;uv=q;vec3 x=mix(mix(a,b,q.x),mix(d,c,q.x),q.y);gl_Position=M*vec4(x,1.);}`;
  const QF = `precision highp float;uniform sampler2D s;uniform float al,mode;varying vec2 uv;void main(){if(mode<.5){if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)discard;vec4 t=texture2D(s,uv);gl_FragColor=t*al;}else{vec2 q=(uv-.5)/3.+.5;vec4 t=texture2D(s,q);gl_FragColor=vec4(t.rgb*al,0.);}}`;
  // the air round each lamp at night: a soft light that adds to what is behind it
  const BV = `precision highp float;attribute vec3 p;attribute vec4 c;uniform mat4 M;uniform float px;varying vec4 q;void main(){gl_Position=M*vec4(p,1.);gl_PointSize=clamp(px*c.a/gl_Position.w,2.,240.);gl_Position.z-=.25;q=c;}`;
  const BF = `precision highp float;uniform float al;varying vec4 q;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.6)*al;gl_FragColor=vec4(q.rgb*a,0.);}`;
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
  const persp = (f, asp, n, r) => { const t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (r + n) / (n - r); o[11] = -1; o[14] = 2 * r * n / (n - r); return o; };
  const look = (eye, at) => { const z = eye.map((v, i) => v - at[i]), l = Math.hypot(...z); z.forEach((_, i) => { z[i] /= l; }); const x = [-z[1], z[0], 0], m = Math.hypot(x[0], x[1]) || 1; x[0] /= m; x[1] /= m; const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, eye), -d(y, eye), -d(z, eye), 1]); };
  const inflate = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  async function read(buf) {
    const dv = new DataView(buf), n = dv.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))); let o = 8 + n; const cut = k => { const r = buf.slice(o, o + k); o += k; return r; };
    const m = await inflate(cut(h.mesh)), pic = b => createImageBitmap(new Blob([b], { type: "image/webp" }), { premultiplyAlpha: "none", colorSpaceConversion: "none" }), [day, night] = await Promise.all([pic(cut(h.day)), pic(cut(h.night))]);
    let q = 0; const V = h.v, out = new Uint8Array(V * 20), dw = new DataView(out.buffer), at = [0, 2, 4, 8, 10]; for (const a of at) { let s = 0; for (let i = 0; i < V; i++) { s = (s + (m[q + i] | m[q + V + i] << 8)) & 65535; dw.setUint16(i * 20 + a, s, true); } q += V * 2; }
    for (let a = 12; a < 20; a++) { for (let i = 0; i < V; i++) out[i * 20 + a] = m[q + i]; q += V; }
    const I = h.w ? new Uint32Array(h.i) : new Uint16Array(h.i), nb = h.w ? 4 : 3; let s = 0; for (let i = 0; i < h.i; i++) { let z = 0; for (let b = 0; b < nb; b++) z |= m[q + b * h.i + i] << (8 * b); s += (z >>> 1) ^ -(z & 1); I[i] = s; }
    return { h, verts: out, idx: I, day, night };
  }
  function Toy(cv, o = {}) {
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.keep, powerPreference: "low-power" }); if (!gl) return null; const wide = gl.getExtension("OES_element_index_uint"), aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    // sent to the chip all three at once and asked about only when they are drawn with: a browser that can, makes them beside the page (ready, below)
    const prog = (v, f) => { const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; }); gl.linkProgram(p); return { p, sh, u: null, a: n => gl.getAttribLocation(p, n) }; };
    const made = q => { if (q.u) return; if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw Error(q.sh.map(x => gl.getShaderInfoLog(x)).join(" ") || "not linked"); q.u = {}; for (let i = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(q.p, i).name; q.u[n] = gl.getUniformLocation(q.p, n); } };
    const A = prog(VS, FS), Q = prog(QV, QF), B = prog(BV, BF), sq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const tex = (src, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mip === 2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const two = mip === 2 && [src.width, src.height].every(n => (n & n - 1) === 0); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (two) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); } return t; };   // a name read from across the street is drawn from a smaller copy of itself, or its thin strokes break up
    let S = null, sign = null, halo = null, last = null; const who = gl.getExtension("WEBGL_debug_renderer_info");
    // soft: the browser has no graphics chip to draw with and does it by hand, a tenth of a second a picture
    const me = { gl, shop: null, soft: /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(who ? who.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) };
    /** The programs, once the chip has them: asked now and then, so the page isn't held while they are made. Throws where they can't be. */
    me.ready = async () => { const k = gl.getExtension("KHR_parallel_shader_compile"); for (let i = 0; k && i < 300 && ![A, Q, B].every(q => gl.getProgramParameter(q.p, k.COMPLETION_STATUS_KHR)); i++) await new Promise(r => setTimeout(r, 12)); [A, Q, B].forEach(made); };
    // a shop comes in four parts, and stands there only when it has them all
    const parts = d => { const N = { v: gl.createBuffer(), i: gl.createBuffer(), l: gl.createBuffer(), h: d.h, b: (d.h.bulbs || []).length, type: d.h.w ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT }; return [N, [
      () => { gl.bindBuffer(gl.ARRAY_BUFFER, N.v); gl.bufferData(gl.ARRAY_BUFFER, d.verts, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, N.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.idx, gl.STATIC_DRAW); },
      () => { N.d = tex(d.day); }, () => { N.n = tex(d.night); },
      () => { const bd = new Float32Array(N.b * 7); (d.h.bulbs || []).forEach((q, i) => bd.set([q[0], q[1], q[2], q[3], q[4], q[5], Math.min(2.1, .55 + Math.sqrt(q[6]) * .20)], i * 7)); gl.bindBuffer(gl.ARRAY_BUFFER, N.l); gl.bufferData(gl.ARRAY_BUFFER, bd, gl.STATIC_DRAW); }]]; };
    const stand = N => { if (S) { for (const b of [S.v, S.i, S.l]) gl.deleteBuffer(b); gl.deleteTexture(S.d); gl.deleteTexture(S.n); } S = N; me.shop = N.h; };
    me.show = d => { const [N, L] = parts(d); for (const f of L) f(); stand(N); };
    /** The same, with a rest between the parts. */
    me.bring = async (d, rest) => { const [N, L] = parts(d); for (const f of L) { f(); await rest(); } stand(N); };
    me.sign = (face, glow) => { if (sign) gl.deleteTexture(sign); if (halo) gl.deleteTexture(halo); sign = face ? tex(face, 2) : null; halo = glow ? tex(glow, 2) : null; };
    /** s: { yaw, pitch, dist, at, fov, paint, night, lit, open, time, sign (0..1), glow } */
    me.draw = s => {
      const w = cv.width, h = cv.height; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!S) return; made(A); made(Q); made(B); const H = S.h, at = s.at || [0, 0, 1.15], y = s.yaw, p = s.pitch, r = s.dist, eye = [at[0] + Math.sin(y) * Math.cos(p) * r, at[1] - Math.cos(y) * Math.cos(p) * r, at[2] + Math.sin(p) * r];
      const P = persp(s.fov || .36, w / h, 1, 80), sh = s.shift || [0, 0]; P[8] = sh[0]; P[9] = sh[1]; const M = last = mul(P, look(eye, at)); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      gl.useProgram(A.p); const u = A.u; gl.uniformMatrix4fv(u.M, false, M); gl.uniform3fv(u.lo, H.lo); gl.uniform3fv(u.hi, H.hi); for (const [k, v] of [["rd", H.rd], ["rn", H.rn], ["nt", s.night], ["lit", s.lit], ["paint", s.paint], ["open", s.open], ["time", s.time || 0], ["expo", s.expo || 1.12], ["top", H.hi[2]]]) gl.uniform1f(u[k], v);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.d); gl.uniform1i(u.day, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, S.n); gl.uniform1i(u.night, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, S.v); for (const [n, k, t, f] of [["p", 3, gl.UNSIGNED_SHORT, 0], ["t", 2, gl.UNSIGNED_SHORT, 8], ["c", 4, gl.UNSIGNED_BYTE, 12], ["g", 4, gl.UNSIGNED_BYTE, 16]]) { const a = A.a(n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, t, true, 20, f); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, S.i); gl.drawElements(gl.TRIANGLES, H.i, S.type, 0); for (const n of ["p", "t", "c", "g"]) gl.disableVertexAttribArray(A.a(n));
      if (S.b && s.night * s.lit > .01) { gl.useProgram(B.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.uniformMatrix4fv(B.u.M, false, M); gl.uniform1f(B.u.px, h / Math.tan((s.fov || .36) / 2) * .5); gl.uniform1f(B.u.al, .30 * s.night * s.lit); gl.bindBuffer(gl.ARRAY_BUFFER, S.l); for (const [n, k, f] of [["p", 3, 0], ["c", 4, 12]]) { const a = B.a(n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, 28, f); } gl.drawArrays(gl.POINTS, 0, S.b); gl.disableVertexAttribArray(B.a("p")); gl.disableVertexAttribArray(B.a("c")); gl.depthMask(true); gl.disable(gl.BLEND); }
      const c = H.marks.sign; if (c && sign && s.sign > 0) { gl.useProgram(Q.p); gl.enable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-3, -8); gl.uniformMatrix4fv(Q.u.M, false, M); "abcd".split("").forEach((k, i) => gl.uniform3fv(Q.u[k], c[i])); gl.bindBuffer(gl.ARRAY_BUFFER, sq); const a = Q.a("p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(Q.u.s, 0);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindTexture(gl.TEXTURE_2D, sign); gl.uniform1f(Q.u.mode, 0); gl.uniform1f(Q.u.grow, 1); gl.uniform1f(Q.u.al, s.sign); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        const U = c[1].map((v, i) => v - c[0][i]), V = c[3].map((v, i) => v - c[0][i]), face = (V[1] * U[2] - V[2] * U[1]) * (eye[0] - c[0][0]) + (V[2] * U[0] - V[0] * U[2]) * (eye[1] - c[0][1]) + (V[0] * U[1] - V[1] * U[0]) * (eye[2] - c[0][2]);
        if (halo && s.glow > 0 && face > 0) { gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); gl.bindTexture(gl.TEXTURE_2D, halo); gl.uniform1f(Q.u.mode, 1); gl.uniform1f(Q.u.grow, 3); gl.uniform1f(Q.u.al, s.glow); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); } gl.disableVertexAttribArray(a); gl.disable(gl.POLYGON_OFFSET_FILL); }
    };
    /** Where a point of the shop is on the canvas, in parts of its width and height. */
    me.spot = q => { if (!last) return null; const m = last, x = m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12], y = m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13], w = m[3] * q[0] + m[7] * q[1] + m[11] * q[2] + m[15]; return [x / w / 2 + .5, .5 - y / w / 2]; };
    return me;
  }
  window.plToy = { read, Toy };
})();
