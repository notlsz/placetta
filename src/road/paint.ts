/* How the street looks, in the graphics card's own language: the sky worked out from the air and the sun's height, light
   from it, from the sun and from the lamps, and every face drawn from numbers: brick and stone, rooms behind the glass,
   asphalt that has been patched, painted and rained on. No photographs and nothing downloaded. gl.ts runs these. */
import { CAR } from "./car.ts";
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;
`;

// ------------------------------------------------------------------ where things are
export const VERT = HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec2 aU; layout(location=3) in uvec4 aK; layout(location=4) in vec4 aC; layout(location=5) in vec2 aE;
layout(location=6) in vec4 iA; layout(location=7) in vec4 iB; layout(location=8) in float iS;
uniform mat4 uVP; uniform vec2 uJit; uniform float uUp; uniform vec3 uEye; uniform float uLift; invariant gl_Position;
out vec3 vW, vN, vC, vL; flat out vec3 vQ; out vec2 vU, vM; flat out ivec4 vK; flat out vec2 vE; flat out int vB; flat out vec4 vI;
const vec3 COAT[10] = vec3[10](vec3(.02,.022,.028),vec3(.05,.055,.07),vec3(.16,.13,.1),vec3(.28,.22,.15),vec3(.03,.05,.1),vec3(.2,.21,.22),vec3(.1,.02,.025),vec3(.5,.47,.42),vec3(.04,.07,.055),vec3(.3,.12,.05));
const vec3 LEGS[5] = vec3[5](vec3(.018,.02,.03),vec3(.03,.045,.09),vec3(.06,.06,.065),vec3(.2,.16,.1),vec3(.015,.015,.017));
const vec3 SKIN[6] = vec3[6](vec3(.55,.33,.23),vec3(.62,.41,.29),vec3(.36,.2,.12),vec3(.2,.1,.06),vec3(.48,.3,.18),vec3(.09,.045,.03));
const vec3 HAIR[5] = vec3[5](vec3(.012,.01,.01),vec3(.03,.018,.012),vec3(.12,.06,.03),vec3(.3,.2,.1),vec3(.35,.34,.33));
vec2 bend(vec2 yz, float at, float a){ float d = yz.x - at, c = cos(a), s = sin(a); return vec2(at + d*c - yz.y*s, d*s + yz.y*c); }
void main(){
  vec3 p = aP, n = aN.xyz; int w = int(round(aN.w*127.)), m = int(aK.x); vec3 c = aC.rgb*aC.rgb*(aC.rgb*.3+.7);
  if (m == 13) { // someone walking: the step is iB.r, how they're dressed is iB.w (folk.ts has the parts)
    float ph = iB.r, sd = iB.w, g = (w == 2 || w == 3) ? 3.14159 : 0.; int slot = int(aK.y), s0 = int(sd*9973.); bool phone = (s0/11) % 7 == 0, lng = (s0/3) % 100 < 44, skirt = (s0/13) % 100 < 30, pack = (s0/17) % 100 < 20, tote = !pack && (s0/19) % 100 < 26, hat = (s0/23) % 100 < 14;
    if (w == 5 && !lng || w == 6 && !skirt || w == 7 && !pack || w == 8 && (!tote || phone) || w == 9 && !hat) { p = vec3(0,1.2,0); }
    else {
      if (w == 1 || w == 2) { if (p.y < .52) { float k = -max(0., sin(ph + g - 1.1))*.95; p.yz = bend(p.yz, .52, k); n.yz = bend(n.yz, 0., k); } float a = .42*sin(ph + g); p.yz = bend(p.yz, .92, a); n.yz = bend(n.yz, 0., a); }
      if (w == 3 || w == 4) { float up = w == 4 && phone ? 1.95 : .3; if (p.y < 1.13) { p.yz = bend(p.yz, 1.13, up); n.yz = bend(n.yz, 0., up); if (up > 1.) p.x -= .11*smoothstep(1.13,1.4,p.y); } float a = up > 1. ? .16 : .36*sin(ph + g); p.yz = bend(p.yz, 1.4, a); n.yz = bend(n.yz, 0., a); }
      if (w == 6) p.z += .05*sin(ph)*(1.-smoothstep(.5,.95,p.y))*sign(p.x); if (w == 8) p.z += .04*sin(ph+.6)*(1.4-p.y); if (phone && p.y > 1.5 && w == 0) { p.yz = bend(p.yz, 1.5, .28); }
      p.x *= mix(.92,1.07,fract(sd*13.)); }
    p.y += .02*abs(cos(ph)); vec3 top = COAT[s0 % 10]; c = slot == 0 ? top : slot == 1 ? LEGS[(s0/10) % 5] : slot == 2 ? SKIN[(s0/50) % 6] : slot == 3 ? HAIR[(s0/300) % 5] : slot == 4 ? ((s0/29) % 3 == 0 ? vec3(.5,.49,.47) : vec3(.02,.019,.018)) : slot == 5 ? ((s0/31) % 2 == 0 ? vec3(.55,.54,.5) : vec3(.03)) : COAT[(s0/37) % 10]*.8+.01;
  }
  if (m == 12) c = iB.rgb*iB.rgb*(iB.rgb*.3+.7);
  vL = aP; p *= iS; float cy = cos(iA.w), sy = sin(iA.w); { vec3 e = uEye-iA.xyz; vQ = vec3(e.x*cy-e.z*sy, e.y, e.x*sy+e.z*cy)/max(iS,.01); }
  vec3 W = vec3(p.x*cy + p.z*sy, p.y, -p.x*sy + p.z*cy) + iA.xyz; vN = vec3(n.x*cy + n.z*sy, n.y, -n.x*sy + n.z*cy);
  vW = W; vC = c; vU = aU; vK = ivec4(aK); vE = aE*.01; vM = aE*.0625; vB = w; vI = iB;
  gl_Position = uVP*vec4(W.x, W.y*uUp+uLift, W.z, 1.); gl_Position.xy += uJit*gl_Position.w;
}`;
/** The sky itself, behind everything. */
export const BACK = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uSkyT; uniform mat4 uInv; uniform vec3 uEye, uSun, uSunC; uniform float uUp; void main(){ vec4 a = uInv*vec4(q*2.-1.,1.,1.); vec3 d = normalize(a.xyz/a.w-uEye); d.y *= uUp; vec3 c = textureLod(uSkyT, vec2(atan(d.z,d.x)*.15915494+.5, acos(clamp(d.y,-1.,1.))*.31830989), 0.).rgb; float m = dot(d,uSun); c += uSunC*(smoothstep(.99994,.99998,m)*40. + .012*pow(max(m,0.),900.)); o = vec4(c,0.); }`;
export const FULL = HEAD + `out vec2 q; void main(){ q = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(q*2.-1., 0., 1.); }`;

const RAND = `
uvec3 mixup(uvec3 v){ v = v*1664525u + 1013904223u; v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y; v ^= v>>16u; v.x += v.y*v.z; v.y += v.z*v.x; v.z += v.x*v.y; return v; }
vec3 rnd3(ivec3 p){ return vec3(mixup(uvec3(p)))*(1./4294967295.); }
float grain(vec2 p, float f){ p += 5.588238*f; return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
`;
/** What lets light through: leaves by their picture, railings by their bars. Shared by the depth and the shadow passes. */
const HOLES = `
uniform sampler2D uLeaf; uniform float uFrame;
bool gone(){
  int m = vK.x;
  if (m == 9) { if (vK.z == 1) return fract(vU.y*26.) > .72 && abs(vU.x-.5) > .06; float a = texture(uLeaf, vU).g; return a < .28 + .44*grain(gl_FragCoord.xy, mod(uFrame,32.)); }
  if (m == 18) { vec2 p = vU; float px = max(length(dFdx(p)), length(dFdy(p))); float k = vK.y == 1 ? step(fract(p.x/.115), .17) : vK.y == 2 ? step(fract(p.x/.09), .3) : step(fract(p.y/.24), .3); float solid = vK.y == 1 ? .2 : .34; k = mix(k, step(grain(gl_FragCoord.xy, mod(uFrame,32.)), solid), smoothstep(.02,.05,px)); return k < .5; }
  return false; }
`;
const CUT = `
uniform vec4 uCut; uniform vec2 uCutY;
/** Where the store stands, the building's own drawn-on front makes way for it. */
bool inStore(vec3 w){ if (uCutY.y <= 0.) return false; vec2 d = w.xz-uCut.xy; vec3 q = vec3(d.x*uCut.z-d.y*uCut.w, w.y-uCutY.x, d.x*uCut.w+d.y*uCut.z); return abs(q.x) < 3.2 && q.z < .03 && q.z > -10.7 && q.y < 3.42; }
/** The band over the store's own front, where the building's wall goes on. */
bool overStore(vec3 w){ if (uCutY.y <= 0.) return false; vec2 d = w.xz-uCut.xy; return abs(d.x*uCut.z-d.y*uCut.w) < 3.62 && abs(d.x*uCut.w+d.y*uCut.z) < .4; }
`;
export const DEPTH = HEAD + `in vec3 vW, vN, vC; in vec2 vU; flat in ivec4 vK; flat in vec2 vE; flat in int vB; flat in vec4 vI;` + RAND + HOLES + CUT + `void main(){ if (gone() || (vK.x < 32 && inStore(vW))) discard; }`;
export const FLOOR_DEPTH = HEAD + `in vec3 vW, vN, vC; in vec2 vU; flat in ivec4 vK; flat in vec2 vE; flat in int vB; flat in vec4 vI; uniform sampler2D uMap; uniform vec4 uBox;` + CUT + `void main(){ if (inStore(vW+vec3(0,.4,0))) discard; if (vK.x == 1 && texture(uMap, (vW.xz-uBox.xy)*uBox.z).x < 0.) discard; }`;

// ------------------------------------------------------------------ the sky
export const SKY = HEAD + `in vec2 q; out vec4 o; uniform vec3 uSun, uLow; uniform float uNight, uCloud; uniform sampler2D uNo;
const float Re = 6360e3, Ra = 6420e3; const vec3 bR = vec3(5.802,13.558,33.1)*1e-6, bO = vec3(.650,1.881,.085)*1e-6; const float bM = 3.996e-6, bE = 4.44e-6;
float leave(vec3 p, vec3 d, float r){ float b = dot(p,d), c = dot(p,p)-r*r, h = b*b-c; return h < 0. ? -1. : -b+sqrt(h); }
float hits(vec3 p, vec3 d){ float b = dot(p,d), c = dot(p,p)-Re*Re, h = b*b-c; if (h < 0. || b > 0.) return -1.; return -b-sqrt(h); }
vec3 dens(float h){ h = max(h,0.); return vec3(exp(-h/8000.), exp(-h/1200.), max(0., 1.-abs(h-25000.)/15000.)); }
vec3 through(vec3 d){ return exp(-(bR*d.x + bE*d.y + bO*d.z)); }
vec3 toSun(vec3 p, vec3 s){ float t = leave(p,s,Ra)/10.; vec3 a = vec3(0); for (int i = 0; i < 10; i++) a += dens(length(p+s*(float(i)+.5)*t)-Re)*t; return through(a); }
void main(){
  float a = (q.x-.5)*6.2831853, b = q.y*3.14159265; vec3 d = vec3(cos(a)*sin(b), cos(b), sin(a)*sin(b)), s = uSun;
  float low = smoothstep(.015, -.06, d.y); vec3 v = normalize(vec3(d.x, max(d.y,.002), d.z)), p = vec3(0, Re+120., 0); float t = leave(p,v,Ra), dt = t/28., mu = dot(v,s); vec3 od = vec3(0), R = vec3(0), M = vec3(0);
  for (int i = 0; i < 28; i++) { vec3 x = p+v*(float(i)+.5)*dt; vec3 n = dens(length(x)-Re)*dt; od += n*.5; if (hits(x,s) < 0.) { vec3 T = through(od)*toSun(x,s); R += T*n.x; M += T*n.y; } else { vec3 T = through(od)*vec3(.05,.052,.075)*exp(min(0.,s.y+.05)*17.); R += T*n.x; } od += n*.5; }
  float g = .78, pr = .0596831*(1.+mu*mu), pm = .1193662*((1.-g*g)*(1.+mu*mu))/((2.+g*g)*pow(1.+g*g-2.*g*mu, 1.5));
  vec3 c = 20.*(R*bR*(pr+.022) + M*bM*(pm+.02));
  vec2 cp = v.xz/(v.y+.16); float f = texture(uNo, cp*vec2(.11,.19)).r*.46 + texture(uNo, cp*vec2(.27,.4)+.3).g*.3 + texture(uNo, cp*.8+.6).b*.16 + texture(uNo, cp*2.1).r*.08, cv = smoothstep(.5, .74, f)*uCloud*smoothstep(.0,.13,v.y);
  vec3 sunC = 20.*toSun(p, normalize(vec3(s.x, max(s.y,.0), s.z)))*smoothstep(-.09,.03,s.y); c = mix(c, c*.55 + sunC*(.045+.12*pow(max(mu,0.),8.))*(.6+.4*texture(uNo, cp*.03+s.xz*.05).r), cv);
  c += uNight*(vec3(.0028,.0052,.0125)*(.55+.45*v.y) + vec3(.026,.021,.02)*exp(-v.y*5.5)*(1.+cv*.7) + vec3(.007,.0065,.008)*cv);
  o = vec4(mix(c, uLow, low), 1.);
}`;

// ------------------------------------------------------------------ light, the same for everything
const LIGHT = `
in vec3 vW, vN, vC; in vec2 vU; flat in ivec4 vK; flat in vec2 vE; flat in int vB; flat in vec4 vI; out vec4 o;
uniform vec3 uEye, uSun, uSunC, uWallC, uDay; uniform float uNight, uFrame, uAir, uPix, uSoft, uFlag; uniform vec2 uPx; uniform vec4 uBox; uniform mat4 uS0, uS1; uniform vec4 uSh;
uniform sampler2DShadow uT0, uT1; uniform sampler2D uRaw, uNo, uSkyT, uEnv, uLamp, uAo;
` + RAND + `
vec2 spin(int i, float n, float a){ float r = sqrt((float(i)+.5)/n), t = float(i)*2.3999632 + a; return r*vec2(cos(t), sin(t)); }
float sunlit(vec3 w, vec3 n){
  float nl = dot(n,uSun); if (nl <= 0. || uSunC.r <= 0.) return 0.; float a = grain(gl_FragCoord.xy, uFlag > .5 ? 0. : mod(uFrame,64.))*6.2831853;
  vec3 p = (uS0*vec4(w + n*(.03+.05*(1.-nl)), 1.)).xyz*.5+.5; vec2 m = abs(p.xy-.5);
  if (max(m.x,m.y) < .488) { float z = 0., k = 0.; for (int i = 0; i < 6; i++) { float g = p.z-textureLod(uRaw, p.xy+spin(i,6.,a)*uSh.x, 0.).r; if (g > uSh.z) { float w_ = 1./(g*g); z += g*w_; k += w_; } } if (k <= 0.) return 1.; /* the nearest thing in the way decides how soft: a post touching the wall is sharp there, whatever stands behind it */ float r = clamp(z/k*uSh.y*uSoft, max(uSh.w, uFlag*.0013), uSh.x), t = 0.; for (int i = 0; i < 8; i++) t += textureLod(uT0, vec3(p.xy+spin(i,8.,a+1.7)*r, p.z-uSh.z), 0.); if (uFlag < .5) return t*.125; for (int i = 0; i < 28; i++) t += textureLod(uT0, vec3(p.xy+spin(i,28.,a+.4)*r*.9, p.z-uSh.z), 0.); return t/36.; }
  p = (uS1*vec4(w + n*.3, 1.)).xyz*.5+.5; m = abs(p.xy-.5); if (max(m.x,m.y) > .499) return 1.; float t = 0.; for (int i = 0; i < 4; i++) t += textureLod(uT1, vec3(p.xy+spin(i,4.,a)*.0011, p.z-.0011), 0.); return t*.25;
}
vec3 skyAt(vec3 d, float lod){ return textureLod(uSkyT, vec2(atan(d.z,d.x)*.15915494+.5, acos(clamp(d.y,-1.,1.))*.31830989), lod).rgb; }
/** What a shiny thing here would show: the sky, or the buildings across the way when they stand in front of it. */
vec3 around(vec3 w, vec3 r, float rough){
  float k = 1./max(.08,length(r.xz)); vec2 to = w.xz + r.xz*k*19.; float H = texture(uEnv,(to-uBox.xy)*uBox.z).g*127.*.85, y = w.y + r.y*k*19., e = smoothstep(-1.-rough*16., 1.+rough*16., y-H);
  vec2 g = vec2(dot(to, vec2(-r.z,r.x)*k), y); ivec3 id = ivec3(ivec2(floor(g/vec2(2.9,3.4))), 5); vec2 f = fract(g/vec2(2.9,3.4)); float win = step(.3,f.x)*step(.34,f.y)*(1.-smoothstep(.1,.5,rough)); vec3 h = rnd3(id);
  vec3 b = uWallC*mix(1.08, .62, win) + uNight*win*step(.62,h.x)*mix(vec3(.5,.34,.18),vec3(.3,.36,.42),step(.7,h.y))*.8; b = mix(b, uWallC*.7+uNight*vec3(.16,.12,.08), smoothstep(5.,0.,y)*.6);
  b = mix(b, uDay*.1+uSunC*.0045+uNight*vec3(.02,.016,.012), smoothstep(.8,-1.6,y)); return mix(b, skyAt(r, rough*6.), e); }
float p5(float x){ x = clamp(1.-x,0.,1.); float y = x*x; return y*y*x; }
struct Sf { vec3 a; float r; float m; vec3 n; vec3 e; float ao; float sun; float coat; float thin; };
/** Indoors the light comes from the room, not the sky: how much of it, its color here, and what a shiny thing shows of it. */
vec4 gRoom = vec4(0.); vec3 gRoomEnv = vec3(0.);
vec4 lit(Sf s, vec3 w, vec3 g){
  vec3 v = normalize(uEye-w); vec2 uv = (w.xz + g.xz*2.2 - uBox.xy)*uBox.z, e = texture(uEnv, uv).rg; float see = mix(e.r, 1., smoothstep(0., 1., w.y/max(5., e.g*127.))), ao = s.ao*texture(uAo, gl_FragCoord.xy*uPx).r;
  float nl = dot(s.n,uSun), nv = max(dot(s.n,v),.001); vec3 f0 = mix(vec3(.04), s.a, s.m), alb = s.a*(1.-s.m);
  vec3 amb = mix(skyAt(normalize(s.n+vec3(0,.15,0)), 6.)*see + uWallC*(1.-see)*.8, gRoom.rgb, gRoom.a), lamp = (1.-gRoom.a)* texture(uLamp, uv).rgb*uNight*mix(1., .1, smoothstep(5., 11., w.y))*(.6+.4*s.n.y); vec3 dif = alb*(amb+lamp)*ao;
  float sh = s.sun > 0. && (nl > 0. || s.thin > 0.) ? sunlit(w, s.thin > 0. ? (nl > 0. ? g : -g)*sign(dot(g,uSun))*sign(nl) : g)*s.sun : 0.; float a = max(.002, s.r*s.r); vec3 h = normalize(uSun+v); float nh = max(dot(s.n,h),0.), d = nh*nh*(a*a-1.)+1., L = max(nl,0.);
  float spec = a*a/(3.14159*d*d)*.25/max(.05, mix(1.,L,1.-a)*mix(1.,nv,1.-a)); vec3 F = f0+(1.-f0)*p5(dot(h,v));
  vec3 sun = uSunC*sh*(alb*.3183*(L + s.thin*max(-nl,0.)*.75) + min(spec,60.)*F*L);
  vec3 r = reflect(-v,s.n), Fe = f0+(max(vec3(1.-s.r),f0)-f0)*p5(nv); vec3 env = mix(around(w,r,s.r)*mix(.35,1.,see), gRoomEnv, gRoom.a)*Fe*ao; if (s.coat > 0.) { float fc = (.04+.96*p5(nv))*s.coat; env = env*(1.-fc) + mix(around(w,r,s.r > .5 ? .14 : s.r > .25 ? .5 : s.r > .1 ? .36 : .03), gRoomEnv, gRoom.a)*fc; dif *= 1.-fc; float dc = nh*nh*(.0004-1.)+1.; sun += uSunC*sh*L*min(.0004/(3.14159*dc*dc)*.25,90.)*fc; }
  vec3 c = dif + env + sun + s.e; float far = length(w-uEye), f = 1.-exp(-far*uAir); c = mix(c, skyAt(normalize(vec3(-v.x, .045, -v.z)), 3.), f);
  float one = dot(sun*(1.-f), vec3(.3,.59,.11))/max(dot(c, vec3(.3,.59,.11)), 1e-5); return vec4(c, uFlag > .5 ? 1. : clamp(one,0.,1.)); }
`;

// ------------------------------------------------------------------ the inside of a room, seen through its window
const ROOM = `
vec3 goods(ivec3 k){ vec3 q = rnd3(k), t = q.x < .3 ? vec3(.62,.58,.5) : q.x < .5 ? vec3(.34,.14,.1) : q.x < .66 ? vec3(.12,.2,.28) : q.x < .8 ? vec3(.3,.32,.16) : q.x < .9 ? vec3(.55,.4,.14) : vec3(.05,.055,.06); return t*(.6+.7*q.y); }
vec3 room(vec3 ro, vec3 rd, vec3 sz, ivec3 id, float on, bool shop){
  vec3 t3 = (step(vec3(0),rd)*sz-ro)/rd; float t = min(t3.x,min(t3.y,t3.z)); vec3 p = ro+rd*t, h = rnd3(id), h2 = rnd3(id+ivec3(31,7,3)), c; float what = shop ? h2.x : 1.; vec3 lc = mix(vec3(1.,.72,.42), vec3(.86,.94,1.), step(shop ? (what < .4 ? .3 : .75) : .78, h2.y));
  if (shop && what > .4 && what < .72) { for (int i = 0; i < 3; i++) { vec3 q = ro-vec3(sz.x*(.22+.28*float(i)),2.35,sz.z*.42); float b = dot(q,rd)/dot(rd,rd), e = b*b-(dot(q,q)-.02)/dot(rd,rd); if (e > 0.) return lc*on*5.; } }
  if (t == t3.y) { c = rd.y > 0. ? vec3(.62) : mix(vec3(.25,.15,.09), vec3(.33,.32,.3), h2.x)*mix(.86,1.,step(.03,fract(p.x*2.2))); if (rd.y > 0. && shop && what < .4) { vec2 g = abs(fract(p.xz/vec2(2.,1.7))-.5); if (g.x < .34 && g.y < .07) return lc*on*4.5; } }
  else { c = mix(mix(vec3(.58,.52,.44), vec3(.46,.5,.52), h.x), vec3(.36,.27,.22), step(.84,h.y)); vec2 w = t == t3.z ? p.xy : p.zy;
    if (shop) {
      if (what < .4) { vec2 g = w/vec2(.13+.16*h.z, .42), f = fract(g); ivec2 i = ivec2(floor(g)); vec3 q = rnd3(ivec3(i, id.x*7+id.y)); float it = step(.05,f.x)*step(f.y,.42+.45*q.x)*step(.12,f.y)*step(w.y,2.35); c = mix(c*.42, goods(ivec3(i.x/3,i.y,id.x*7+id.y))*(.75+.5*q.y), it); c = mix(c, vec3(.4,.36,.31), step(f.y,.09)*step(w.y,2.5)); }
      else if (what < .72) { if (w.y < 1.15) c = vec3(.2,.12,.07)*(.8+.2*step(.06,fract(w.x*3.))); vec2 b = abs(vec2(fract(w.x/1.7)-.5, (w.y-1.95)/.9)); if (b.x < .34 && b.y < .5) c = mix(goods(ivec3(int(floor(w.x/1.7)),5,id.x)), vec3(.03), step(h.z,.5)); }
      else { float r = step(1.05,w.y)*step(w.y,1.85); float k = floor(w.x*16.); vec3 q = rnd3(ivec3(int(k),id.x,9)); c = mix(c*1.15, goods(ivec3(int(k)/4,id.y,id.x))*(.65+.6*q.x), r*step(q.z,.86)); c *= mix(1.,.6,step(abs(w.y-1.9),.02)); } }
    else if (t == t3.z) { vec2 f = abs((w-vec2(sz.x*(.3+.4*h.z),1.6))/vec2(.42,.3)); c = mix(c, h2*.35+.08, step(max(f.x,f.y),1.)); f = abs((w-vec2(sz.x*(.75-.4*h.z),.4))/vec2(.8,.42)); c = mix(c, h.zxy*.22+.03, step(max(f.x,f.y),1.)); }
    c *= .62+.38*smoothstep(0.,.7,w.y); }
  // a counter or a table in the middle of the floor
  if (shop) { float k = (sz.z*.55-ro.z)/rd.z; vec3 q = ro+rd*k; if (k > 0. && k < t && q.y < 1. && abs(q.x-sz.x*(.35+.3*h.y)) < sz.x*.24) { p = q; t = k; c = mix(vec3(.24,.15,.09),vec3(.5,.48,.44),step(.5,h.z))*(q.y > .94 ? 1.5 : 1.)*(.8+.2*q.y); } }
  vec3 dl = p-vec3(sz.x*.5,sz.y-.45,sz.z*.45); return c*(lc*on*(shop ? 1.05-.45*p.z/sz.z : 1.7/(.7+dot(dl,dl)*.42)) + uDay*exp(-p.z*.55)*.3); }
`;

// ------------------------------------------------------------------ walls
export const WALL = HEAD + LIGHT + ROOM + CUT + `
const float TOP[8] = float[8](.9,.9,1.,1.1,.3,1.5,.8,1.);
vec3 brick(vec2 p, vec2 sz, vec3 tint, float px, float sd, inout vec3 nt){
  vec2 b = p/sz; float row = floor(b.y); b.x += .5*mod(row,2.); vec3 h = rnd3(ivec3(ivec2(floor(b)), int(sd*999.))); vec2 f = fract(b), m = min(f,1.-f)*sz; float mt = smoothstep(.0035,.0075,min(m.x,m.y)), k = smoothstep(.055,.014,px);
  vec3 c = tint*(.7+.52*h.x); c = mix(c, tint*vec3(.5,.47,.5), step(.9,h.y)*.75); c = mix(c, tint*vec3(1.35,1.2,1.05), step(.93,h.z)*.6); nt.xy += k*(1.-mt)*vec2(f.x < .5 ? -.35 : .35, f.y < .5 ? -.5 : .5); return mix(tint*.95, mix(vec3(.4,.37,.33)*mix(1.,.7,sd), c, mt), k); }
void skin(int st, vec2 p, float sd, float px, vec3 tint, inout Sf s, inout vec3 nt){
  vec4 a = texture(uNo, p*.011+sd*7.1), b = texture(uNo, vec2(p.x*.09, p.y*.007)+sd*3.), d = texture(uNo, p*.21); float near = smoothstep(.06,.012,px); vec3 c = tint; s.r = .92;
  if (st == 0 || st == 1 || st == 7) c = brick(p, st == 1 ? vec2(.25,.08) : vec2(.215,.075), tint, px, sd, nt);
  else if (st == 2) { c = tint*(.93+.13*a.r); vec4 q = texture(uNo, p*1.31+p.yx*.17), q2 = texture(uNo, p.yx*.37+.4); nt.xy += ((q.rg-.5)*.05+(q2.rg-.5)*.05)*near; }
  else if (st == 3) { vec2 f = abs(fract(p/vec2(3.6,1.9)+vec2(0,.5))-.5)*vec2(3.6,1.9); c = tint*(.9+.16*a.g)*mix(.5,1.,smoothstep(.008,.02,min(1.8-f.x+.0,.95-f.y))); nt.xy += (d.rg-.5)*.12*near; }
  else if (st == 5) { vec2 sz = vec2(.92,.46), q = p/sz; q.x += .5*mod(floor(q.y),2.); vec3 h = rnd3(ivec3(ivec2(floor(q)),int(sd*777.))); vec2 f = min(fract(q),1.-fract(q))*sz; c = tint*(.86+.2*h.x)*(.94+.12*d.r)*mix(.6,1.,mix(1.,smoothstep(.004,.012,min(f.x,f.y)),smoothstep(.09,.02,px))); }
  else if (st == 6) { vec2 sz = vec2(1.2,.62), q = p/sz; vec3 h = rnd3(ivec3(ivec2(floor(q)),int(sd*555.))); vec2 f = min(fract(q),1.-fract(q))*sz; c = tint*(.8+.34*h.x)*mix(.45,1.,smoothstep(.004,.012,min(f.x,f.y))); s.r = .55; }
  else c = tint*(.95+.1*a.r);
  vec4 e = texture(uNo, p*.043+sd*5.); c *= mix(1., .58, smoothstep(.5,.85,b.g)*.75)*mix(.62,1.,smoothstep(0.,1.6,p.y+a.r*1.1))*(.84+.32*a.b)*(.9+.2*e.r); c = mix(c, c*vec3(.72,.68,.6), smoothstep(.62,.8,e.g*.6+b.r*.4)*.55); s.a = c; }
bool look(vec2 c, vec2 h, float d, vec3 vt, out vec2 q, out vec3 side){ vec2 k = vt.xy/-vt.z; q = c+k*d; vec2 a = abs(q)-h; side = vec3(0); if (a.x < 0. && a.y < 0.) return true; vec2 t = (h*sign(k)-c)/k; if (abs(k.x) < 1e-5) t.x = 1e9; if (abs(k.y) < 1e-5) t.y = 1e9; float m = min(t.x,t.y); q = c+k*m; side = t.x < t.y ? vec3(-sign(k.x),0,0) : vec3(0,-sign(k.y),0); return false; }
float open(vec2 q, vec2 h, float d, vec3 st){ vec2 a = h-abs(q+st.xy/max(st.z,.03)*d); return smoothstep(-.015,.015,a.x)*smoothstep(-.015,.015,a.y); }
void glass(vec3 inside, vec3 key, float pane, inout Sf s, inout vec3 nt){ s.a = vec3(.006); s.r = .04; s.coat = 1.; s.e = inside; nt = normalize(vec3((key.xy-.5)*.022*pane, 1.)); }
void main(){
  if (inStore(vW)) discard; vec3 N = normalize(vN); bool back = !gl_FrontFacing; if (back) N = -N; vec3 T = vec3(N.z,0.,-N.x), V = normalize(vW-uEye), vt = vec3(dot(V,T),V.y,min(dot(V,N),-.03)), st = vec3(dot(uSun,T),uSun.y,dot(uSun,N)), nt = vec3(0,0,1);
  float px = length(vW-uEye)*uPix/max(.25,-vt.z), L = vE.x, H = vE.y, sd = float(vK.y)/255.; int sty = vB>>2, base = vB&3, bays = vK.z, floors = vK.w; vec2 p = vU; Sf s = Sf(vC,.9,0.,N,vec3(0),1.,1.,0.,0.); vec3 h0 = rnd3(ivec3(vK.y,sty,3)); vec3 frame = h0.x < .42 ? vec3(.62,.61,.58) : h0.x < .8 ? vec3(.022,.023,.026) : vec3(.09,.07,.05);
  bool solid = back || (base == 3) || bays == 0; float low = base == 1 || base == 2 ? 4.35 : .5;
  if (base == 1 && !back && p.y < 4.35) { // shops
    float un = max(1.,floor(L/6.4+.5)), uw = (L-.6)/un, u = (p.x-.3)/uw, i = floor(u), x = (u-i-.5)*uw, hw = uw*.5-.19, y = p.y; ivec3 key = ivec3(int(i),vK.y,int(L*10.)); vec3 h = rnd3(key), h2 = rnd3(key+ivec3(9,5,2)), trim = h2.y < .4 ? vec3(.02,.021,.024) : h2.y < .7 ? vec3(.34,.34,.33) : h2.y < .85 ? vec3(.13,.07,.035) : vec3(.03,.07,.055);
    bool ours = overStore(vW); if (ours || u < 0. || i >= un || abs(x) > hw || y > 3.24) { if (y > 3.24 && !ours) { s.a = mix(vC*.7, trim*1.6+.02, step(.35,h.y)); s.r = .6; float e = abs(y-4.2); s.a *= mix(.55,1.,smoothstep(.0,.03,e)); } else skin(sty == 4 || sty == 3 ? 5 : sty, p, sd, px, sty == 4 ? vec3(.14,.145,.15) : vC, s, nt); }
    else if (h.z > mix(.965,.74,uNight)) { float w = sin(y*72.); nt = normalize(vec3(0,.55*cos(y*72.)*smoothstep(.05,.015,px),1)); s.a = mix(vec3(.3,.31,.31),vec3(.13,.15,.17),h.x)*(.78+.4*texture(uNo,p*.06+sd).r)*(1.-.12*w*smoothstep(.05,.015,px)); s.r = .5; s.m = .35; }
    else if (y < .42) { vec2 f = fract(p/.15); s.a = h2.x < .5 ? trim*1.3+.01 : mix(vec3(.05,.09,.09),vec3(.3,.28,.25),h2.z)*mix(.6,1.,step(.06,f.x)*step(.06,f.y)); s.r = .35; }
    else { float dx = h.x < .36 ? 0. : (h.x < .68 ? -1. : 1.)*(hw-.72), d; vec2 c, hh; bool door = abs(x-dx) < .56;
      if (door) { c = vec2(x-dx,y-1.4); hh = vec2(.5,1.3); d = .62; } else { float a = x < dx ? -hw : dx+.56, b = x < dx ? dx-.56 : hw, n = max(1.,floor((b-a)/1.8+.5)), w = (b-a)/n, k = floor((x-a)/w); c = vec2(x-a-(k+.5)*w, y-1.83); hh = vec2(w*.5-.035,1.36); d = .11; }
      vec2 a2 = abs(c)-hh; if (max(a2.x,a2.y) > 0. || hh.x < .1) { s.a = trim; s.r = .38; s.m = .25; }
      else { vec2 q; vec3 side; if (!look(c,hh,d,vt,q,side)) { s.a = trim*1.4+.01; s.r = .5; nt = side; s.sun = 0.; s.ao = .6; }
        else { float fr = door ? step(hh.x-.07, abs(q.x))+step(hh.y-.09,abs(q.y)) : 0.; s.sun = open(q,hh,d,st); if (fr > 0.) { s.a = trim; s.r = .35; s.m = .3; }
          else { vec3 ro = vec3(clamp(x+(q.x-c.x)+uw*.5,.02,uw-.02), clamp(y+(q.y-c.y),.02,3.38), .01), rd = vec3(vt.xy,-vt.z); vec3 in_ = room(ro,rd,vec3(uw,3.4,5.+3.5*h2.z),key,.34+.26*h2.x,true);
            // what stands in the window, and what's stuck on it
            vec2 pc = vec2(ro.x,ro.y); vec3 k3 = rnd3(key+ivec3(int(floor(pc.x/.95)),21,int(floor((pc.y-.55)/.7)))); vec2 pf = abs(fract(vec2(pc.x/.95,(pc.y-.55)/.7))-.5); if (!door && k3.x > .93 && pf.x < .24 && pf.y < .36 && pc.y < 2.2 && pc.y > .9) { s.a = mix(k3.y < .45 ? vec3(.62,.6,.55) : goods(ivec3(k3*999.)), k3.y < .45 ? vec3(.08) : vec3(.7,.68,.62), step(.6,fract(pc.y*17.))*step(pf.x,.16)*step(fract(pc.y/.7-.785),.5)*mix(1.,step(.3,fract(pc.x*11.+floor(pc.y*17.)*.37)),step(fract(pc.y*17.),2.))); s.r = .5; s.coat = .5; }
            else glass(in_*mix(.42,1.,uNight), h, 1., s, nt); } } } }
  } else if (!solid) {
    float fh = (H-low-TOP[sty])/max(1.,float(floors)), bw = (L-.7)/float(bays), fy = p.y < low ? 0. : 1.+floor((p.y-low)/fh); bool ground = p.y < low; float y = ground ? p.y : p.y-low-(fy-1.)*fh, u = (p.x-.35)/bw, i = floor(u), x = (u-i-.5)*bw; if (ground) fh = low;
    bool any = i >= 0. && int(i) < bays && (ground ? base == 2 : int(fy) <= floors && floors > 0);
    vec4 w = sty == 0 ? vec4(min(.56,bw*.31),.9,1.76,.17) : sty == 1 ? vec4(bw*.33,.74,1.7,.14) : sty == 2 ? vec4(bw*.31,.78,1.85,.17) : sty == 3 ? vec4(bw*.5-.06,.98,1.95,.22) : sty == 4 ? vec4(bw*.5-.03,fh*.5-.03,fh*.5,.05) : sty == 5 ? vec4(min(.64,bw*.31),1.14,1.95,.27) : sty == 6 ? vec4(bw*.3,1.06,1.6,.19) : vec4(bw*.2,.6,1.8,.12); if (ground) w.yz = vec2(1.05,2.1);
    ivec3 key = ivec3(int(i),int(fy),vK.y*13+int(L*3.)); vec3 h = rnd3(key), h2 = rnd3(key+ivec3(3,17,29)); vec2 c = vec2(x,y-w.z), a = abs(c)-w.xy; float e = max(a.x,a.y);
    if (!any || e > 0.) { skin(sty == 4 ? 3 : sty, p, sd, px, sty == 4 ? vC*.35 : vC, s, nt); if (sty == 4) { s.r = .35; s.m = .5; }
      if (any && (sty == 0 || sty == 1 || sty == 5)) { float sill = step(abs(c.x),w.x+.1)*step(c.y,-w.y)*step(-w.y-.13,c.y), lin = step(abs(c.x),w.x+.12)*step(w.y,c.y)*step(c.y,w.y+(sty == 1 ? .09 : .23)); if (sill+lin > 0.) { s.a = mix(vec3(.42,.38,.32), vC*1.15, h0.y < .3 ? 1. : 0.)*(.86+.2*texture(uNo,p*.13).r); s.r = .85; nt = normalize(vec3(0,sill > 0. ? .35 : .0,1)); } else { float under = smoothstep(.5,0.,-w.y-.13-c.y)*step(c.y,-w.y-.13)*step(abs(c.x),w.x+.06); s.a *= 1.-.28*under*texture(uNo,vec2(p.x*.6,.3)).g; s.sun *= 1.-.8*step(abs(c.x+st.x/max(st.z,.05)*.1),w.x+.1)*step(c.y,-w.y-.13)*step(-w.y-.13-.1*max(st.y,0.)/max(st.z,.12),c.y); } }
      if (!any && sty == 5 && p.y > low) s.a *= mix(.7,1.,smoothstep(0.,.03,abs(fract((p.y-low)/fh)-.02)*fh)); }
    else { vec2 q; vec3 side; if (!look(c,w.xy,w.w,vt,q,side)) { skin(sty == 4 ? 3 : sty, side.x != 0. ? vec2(p.y,p.x) : p, sd, px, vC*(sty == 4 ? .3 : 1.), s, nt); nt = side; s.ao = .72; s.sun = side.y > 0. ? 1. : 0.; }
      else { s.sun = open(q,w.xy,w.w,st); float ed = min(w.x-abs(q.x),w.y-abs(q.y)), f = step(ed, sty == 4 ? .02 : .055); s.ao = mix(.55,1.,smoothstep(0.,.35,ed));
        if (sty == 0 || sty == 5) f = max(f, step(abs(q.y),.03)); if (sty == 5 || (sty == 0 && h0.z < .35)) f = max(f, step(abs(q.x),.018)*step(0.,q.y)); if (sty == 1) f = max(f, step(abs(abs(q.x)-w.x*.36),.025)); if (sty == 2) f = max(f, step(abs(q.x),.025)); if (sty == 3) f = max(f, step(abs(q.x-w.x*.02),.03)); if (sty == 6) f = max(f, step(abs(q.x+w.x*.3),.025)+step(abs(q.y-w.y*.5),.02));
        bool spandrel = sty == 4 && q.y < -w.y+.95;
        if (f > 0.) { s.a = sty == 4 ? vec3(.09,.1,.105) : frame; s.r = .45; s.m = sty == 4 ? .6 : 0.; }
        else if (spandrel) { s.a = vC*.22; s.r = .08; s.coat = 1.; nt = normalize(vec3((h.xy-.5)*.012,1.)); }
        else { float on = step(sty == 3 || sty == 4 ? mix(.45,.72,uNight) : mix(.93,.5,uNight), h.x)*(sty == 3 || sty == 4 ? .3 : .22+.2*h2.x), drop = h2.y < .42 ? h2.z*w.y*1.7 : 0.; bool blind = q.y > w.y-drop, cloth = !blind && sty < 3 && h2.x > .55 && abs(q.x) > w.x*(.5+.3*h2.z); vec3 lc = mix(vec3(1.,.72,.42),vec3(.84,.93,1.),step(.78,h2.y));
          vec3 tone = sty == 4 ? vC*1.3 : vec3(1);
          if (px > .16) glass(lc*on*.3+uDay*.03, h, 1., s, nt);
          else { vec3 ro = vec3(clamp(x+(q.x-c.x)+bw*.5,.02,bw-.02), clamp(q.y+w.z,.03,fh-.05), .01); vec3 in_ = room(ro, vec3(vt.xy,-vt.z), vec3(bw,fh-.02,sty == 3 || sty == 4 ? 7. : 4.2), key, on, false);
            if (blind) { float sl = fract(q.y/.05); vec3 bc = h.y < .6 ? vec3(.62,.6,.55) : vec3(.45,.36,.26); in_ = bc*(mix(.8,1.,smoothstep(0.,.3,sl)*smoothstep(.05,.02,px)))*(uDay*.34+uSunC*.05*s.sun*max(st.z,0.)+lc*on*.5); } if (cloth) { float fo = .72+.28*sin(q.x*46.); in_ = mix(vec3(.55,.5,.42),h.zxy*.5+.1,step(.6,h.y))*fo*(uDay*.34+uSunC*.05*s.sun*max(st.z,0.)+lc*on*.55); }
            glass(in_*tone, h, sty == 4 ? .5 : 1., s, nt); } } } }
  } else { skin(back ? 7 : sty, p, sd, px, back ? vC*.8 : vC, s, nt); }
  s.n = normalize(T*nt.x + vec3(0,1,0)*nt.y + N*max(nt.z,.0)); if (dot(s.n,-V) < .02) s.n = normalize(s.n - V*(.03-dot(s.n,-V))); o = lit(s, vW, N);
}`;

// ------------------------------------------------------------------ the ground
export const FLOOR = HEAD + LIGHT + CUT + `
uniform sampler2D uMap, uGreen, uMir; uniform float uWet, uMirror; uniform vec2 uAxis;
float crack(vec2 w, vec2 at){ vec2 p = w*.019+at; float v = texture(uNo,p).r, e = .0011; vec2 g = vec2(texture(uNo,p+vec2(e,0)).r-v, texture(uNo,p+vec2(0,e)).r-v)/e*.019; return abs(v-.5)/max(length(g),.03); }
void main(){
  if (inStore(vW+vec3(0,.4,0))) discard; int what = vK.x; vec2 w = vW.xz, uv = (w-uBox.xy)*uBox.z; bool here = all(greaterThan(uv,vec2(.004))) && all(lessThan(uv,vec2(.996))); vec4 m = here ? texture(uMap,uv) : vec4(12.,30.,0.,60.); if (what == 1 && m.x < 0.) discard;
  float far = length(vW-uEye), px = far*uPix/max(.12, normalize(uEye-vW).y), e = uBox.z*1.6; vec2 g = here ? vec2(texture(uMap,uv+vec2(e,0)).x-texture(uMap,uv-vec2(e,0)).x, texture(uMap,uv+vec2(0,e)).x-texture(uMap,uv-vec2(0,e)).x) : vec2(1,0); g = normalize(g+vec2(1e-5,0)); vec2 t = vec2(-g.y,g.x); float al = dot(w,t), lat = abs(m.y), hw = lat-m.x; bool one = m.z < -3.; if (one) m.z += 10.;
  vec4 n0 = texture(uNo,w*.0043), n1 = texture(uNo,w*.031), n2 = texture(uNo,w*.23), n3 = clamp((texture(uNo,w*1.9)+texture(uNo,mat2(.8,.6,-.6,.8)*w*1.13+.37)-1.)*.72+.5, 0., 1.), n4 = vec4(texture(uNo,w*1.71).a, texture(uNo,mat2(.74,.67,-.67,.74)*w*2.63).a, texture(uNo,mat2(.28,.96,-.96,.28)*w*1.13+.21).a, texture(uNo,mat2(.5,.87,-.87,.5)*w*3.9+.6).a); float near = smoothstep(.05,.006,px); Sf s = Sf(vec3(.1),.93,0.,vec3(0,1,0),vec3(0),1.,1.,0.,0.); vec3 N = normalize(vN); float wet = 0., gn = here ? texture(uGreen,uv).r : 0.;
  bool road = what == 0 && (m.x < 0.) || (what >= 2 && what <= 4);
  if (road) {
    vec3 c = vec3(.066,.0655,.066)*(.8+.42*n0.r)*(.86+.28*n1.g); c *= 1.+near*(.7*(n4.r-.5)+.3*(n3.g-.5)); c += near*.05*smoothstep(.76,.86,n4.b);
    if (hw > 2.2) { // lanes: tyres polish two tracks, oil drips between them
      float lane = max(2.9, hw > 5. ? hw*.42 : hw*.5), c0 = mod(lat,lane)-lane*.5; c *= 1.+.17*exp(-pow((abs(c0)-.82)/.3,2.)) - .24*exp(-pow(c0/.42,2.))*(.35+.65*n1.r); if (m.x > -2.3 && hw > 3.9) c *= .86+.16*n1.b; }
    // where the street was dug up and filled again
    vec2 pq = vec2(al/17., lat/2.6); vec3 h = rnd3(ivec3(ivec2(floor(pq)), 77)); vec2 pf = fract(pq); vec2 pd = min(pf-vec2(.08+.4*h.y,.12), vec2(.5+.45*h.z,.9)-pf)*vec2(17.,2.6); float pin = min(pd.x,pd.y); if (h.x > .58) { float in_ = smoothstep(-.01,.01,pin); c = mix(c, c*mix(.62,1.38,step(.86,h.x))+.004, in_); c = mix(c, vec3(.018), (1.-smoothstep(.015,.04,abs(pin)))*.8*smoothstep(.12,.03,px)); }
    if (near > 0.) { float cr = min(crack(w,vec2(0.)), crack(w.yx*1.3,vec2(.37,.71))/1.3); c = mix(c, c*.4, (1.-smoothstep(.003,.012+px*.5,cr))*smoothstep(.46,.62,n0.g*.6+n1.b*.4)*near*.75); }
    vec2 mh = vec2(mod(al,31.)-15.5, lat-max(1.6,hw*.36)); float md = length(mh); if (md < .4 && hw > 3.) { vec2 k = mod(mh,vec2(.09)); c = md > .33 ? vec3(.02) : vec3(.075,.068,.06)*(.6+.6*step(.03,k.x)*step(.03,k.y)); s.r = .5; s.m = .4; }
    s.a = c; s.n = normalize(vec3((n3.r-.5)*.22*near+(n4.g-.5)*.45*near,1.,(n3.b-.5)*.22*near+(n4.a-.5)*.45*near));
    // paint, worn where the tyres go
    float wear = smoothstep(.3,.62,n2.r*.55+n3.g*.3+n1.b*.25), pt = 0.; vec3 pc = vec3(.62,.61,.57); float aa = max(.006,px*.6);
    if (what == 2) { pt = wear; } else if (what == 0 && m.w > 0. && hw > 2.9) { if (!one) { float l = abs(lat-.13); pt = (1.-smoothstep(.05,.05+aa,l)); pc = vec3(.58,.37,.05); if (hw > 6.4) { float d = abs(lat-hw*.5+.35); pt = max(pt, (1.-smoothstep(.05,.05+aa,d))*step(m.z,1.5)); if (d < .2) pc = vec3(.62); } } else if (hw > 3.4) { pt = (1.-smoothstep(.05,.05+aa,lat))*step(m.z,1.5); }
      if (hw > 3.9) { float d = abs(m.x+2.18); float pk = (1.-smoothstep(.045,.045+aa,d))*step(.1,m.w); if (pk > pt) { pt = pk; pc = vec3(.6); } } pt *= mix(.35,1.,wear); }
    if (what == 3) { s.a = vec3(.34,.33,.32); s.r = .3; s.m = .9; } else if (what == 4) s.a = vec3(.014); else { s.a = mix(s.a, pc*(.75+.35*n3.r), pt*.92); }
    float gut = smoothstep(-1.1,-.12,m.x)*step(m.x,.2); s.a *= 1.-.34*gut*(.4+.6*n2.g); s.ao *= mix(1.,.72,smoothstep(-.3,0.,m.x));
    wet = uWet*clamp(smoothstep(.36,.62,n0.b*.6+n1.r*.42+gut*.16)*1.05+.24,0.,1.); }
  else if (what == 5) { s.a = vec3(.3,.29,.27)*(.72+.4*n2.r); s.n = N; s.r = .85; wet = uWet*.3; }
  else if (what == 6) { s.a = mix(vec3(.05,.036,.024),vec3(.1,.07,.045),n3.r)*(.6+.7*n4.g); }
  else if (gn > .4 && m.x > .4) { if (gn > .85) { s.a = vec3(.01,.02,.022); s.r = .06; s.coat = 1.; s.n = normalize(vec3((n2.r-.5)*.06,1.,(n2.g-.5)*.06)); } else { vec3 c = mix(vec3(.05,.085,.022),vec3(.13,.115,.05),smoothstep(.35,.7,n0.g*.6+n1.r*.5)); s.a = c*(.6+.8*mix(.5,n3.g,near))*(.75+.5*mix(.5,n4.r,near)); s.n = normalize(vec3((n3.r-.5)*1.2*near,1.,(n3.b-.5)*1.2*near)); s.thin = .2; } }
  else { // the pavement: slabs, set square to the curb, that have seen people
    vec2 q = vec2(al,m.x), ax = uAxis; if (abs(dot(g,ax)) < .7071) ax = vec2(-ax.y,ax.x); if (m.w < 5. || (m.w < 34. && abs(dot(g,ax)) < .99)) { q = vec2(dot(w,vec2(-ax.y,ax.x)),dot(w,ax)); } q /= 1.52; vec2 f = fract(q); vec3 h = rnd3(ivec3(ivec2(floor(q)),3)); vec2 j = min(f,1.-f)*1.52; float jt = min(j.x,j.y), k = smoothstep(.09,.02,px); vec3 c = vec3(.405,.39,.36)*(.88+.2*h.x)*(.84+.3*n1.r)*(1.+near*(.34*(n4.g-.5)+.22*(n3.r-.5)))*(.94+.12*mix(.5,texture(uNo,w.yx*2.7+w*.31).g,near)); if (m.x > 8. ) { c = mix(c, vec3(.13,.128,.124)*(.8+.4*n0.r), smoothstep(8.,9.5,m.x)); k *= 1.-smoothstep(8.,9.,m.x); }
    c *= mix(1.,mix(.42,1.,smoothstep(.006,.02,jt)),k); vec3 gm = rnd3(ivec3(ivec2(floor(w*2.3)),5)); float gd = length(fract(w*2.3)-.25-.5*gm.xy)/2.3; c = mix(c, vec3(.05), step(.72,gm.z)*(1.-smoothstep(.018,.026,gd))*.6*near); c *= 1.-.25*smoothstep(.55,.8,n1.b);
    if (m.x < .17 && what == 1) { c = vec3(.36,.35,.33)*(.8+.3*n2.r); c *= mix(.6,1.,smoothstep(.005,.02,abs(mod(al,1.9)-.95-.94)+.0)); } s.a = c; s.n = vec3(0,1,0); wet = uWet*.55*smoothstep(.4,.7,n0.b*.6+n1.r*.45); if (what == 0) s.a *= .55; }
  s.a *= mix(1.,.52,wet); s.r = mix(s.r,.1,wet*.95); if (what == 5) { o = lit(s,vW,N); return; }
  if (uMirror > .5 && wet > .02) { // the street in the wet: what stands over it, drawn upside down once and smeared by the asphalt
    vec3 v = normalize(uEye-vW); float nv = max(v.y,.001), fr = .02+.98*p5(nv), rg = mix(.55,.05,wet*wet); float a = grain(gl_FragCoord.xy,mod(uFrame,64.)), b = grain(gl_FragCoord.yx+17.,mod(uFrame,64.)); vec2 off = vec2((a-.5)*.016,(b-.35)*.11)*rg + s.n.xz*vec2(.02,.05)*(1.-wet*.5); vec3 mir = min(textureLod(uMir, gl_FragCoord.xy*uPx+off, rg*3.).rgb, 3.); s.r = .95; s.e += mir*fr*wet; }
  o = lit(s, vW, vec3(0,1,0));
}`;

// ------------------------------------------------------------------ everything else
export const THING = HEAD + LIGHT + ROOM + HOLES.replace("uniform float uFrame;", "") + `
uniform samplerCube uProbe; uniform float uHome;
uniform sampler2D uSg; uniform float uT; uniform vec3 SIGN[40];
in vec3 vL; flat in vec3 vQ;
` + CAR + `
float smax(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }
/** What shows through a car's windows: the street beyond the far ones, the seats and their heads, and whoever drives. */
vec3 cabin(int t, vec3 p, vec3 d, vec3 D, bool driver){
  vec4 G = cGl[t]; float B = cB[t], w = cW[t]*.8, z1 = min(G.w, cL[t]-.12); vec3 hi = vec3(w,cT[t]-.05,z1), lo = vec3(-w,.25,G.x+.05); p = clamp(p,lo+.01,hi-.01); vec3 q3 = (mix(lo,hi,step(vec3(0),d))-p)/d; float q = min(q3.x,min(q3.y,q3.z)); vec3 e = p+d*q;
  bool out_ = q != q3.y && e.y > B+.03 && e.y < cT[t]-.13 && (q == q3.z || (e.z > G.x+.45 && e.z < cEnd[t].x-.1 && abs(e.z-cDo[t].y) > .05)); vec3 c = out_ ? min(around(vW+D*1.5, D, .3), uDay*2.)*.6 : uDay*(q == q3.y && d.y > 0. ? .09 : .028);
  for (int i = 0; i < 2; i++) { float zs = i == 0 ? cDo[t].y+.02 : cDo[t].z+.05, k = (zs-p.z)/d.z; if (t == 2 && i == 1) break; if (k <= 0. || k >= q) continue; vec2 s = p.xy+d.xy*k; float x = abs(abs(s.x)-.37), m = min(smax(x-.13, abs(s.y-B-.14)-.075, .08), smax(x-.25, s.y-B-.03, .16)); if (m < 0.) { c = uDay*.045*(1.+smoothstep(-.03,0.,m)); q = k; } }
  if (driver) { vec3 o = p-vec3(-.37,B+.17,cDo[t].y-.2); float b = dot(o,d), hh = b*b-dot(o,o)+.0132; if (hh > 0. && -b > 0. && -b < q) c = uDay*.06; }
  return c; }
/** A car's paint, and everything on it: the glass and the cabin behind it, lamps, plates, doors, trims. */
void body(int t, float sd, float px, vec3 V, inout Sf s, inout vec3 n){
  float up = vU.x, inn = vU.y, ax = abs(vL.x), y = vL.y, z = vL.z, f = z+cL[t], b = cL[t]-z, R = cR[t], k = smoothstep(.028,.006,px), aa = max(.002,px*.55); vec4 G = cGl[t]; vec3 D = cDo[t], La = cLa[t]; vec2 E = cEnd[t]; int id = int(fract(sd)*997.); vec3 h = rnd3(ivec3(id,t,5)), h2 = rnd3(ivec3(t,id,8)); bool over = inn < 0.;
  float wd = min(length(vec2(z-cAx[t].x,y-R)), length(vec2(z-cAx[t].y,y-R)))-R, gd = 1., pil = 1.;
  if (!over) { gd = smax(smax(.028-up,.045-inn,.05), smax(G.x+.26-z, z-E.x+up*E.y,.06), .05); pil = min(abs(z-D.y)-.04, abs(z-D.z-.09+up*.35)-.015); }
  else if (z > G.x && z < G.y) gd = smax(.06+inn, max(G.x+.012-z, z-G.y+.004), .05);
  else if (z > G.z && z < G.w) gd = smax(.06+inn, max(G.z+.02-z, z-G.w+.02), .05);
  else if ((t == 0 && h.z > .45 || t == 1 && h.z > .7) && z > G.y) gd = smax(.085+inn, max(G.y+.1-z, z-G.z+.1), .07);
  s.coat = 1.;
  if (gd < 0.) {
    s.a = vec3(.006); s.r = .12; if (pil < 0. || (over && gd > -.03)) { s.a = vec3(.008); s.r = .14; return; }
    float tint = z > G.y && z < G.z && over ? .05 : over && z < G.y || z < D.y ? .8 : t == 0 || t == 3 ? .55 : .2; s.e = cabin(t, vL, normalize(vL-vQ), V, uFlag > .5)*tint; return; }
  if (gd < .017) { s.a = h.x > .7 && !over ? vec3(.42) : vec3(.012); s.m = h.x > .7 && !over ? .9 : 0.; s.r = .3; return; }
  // paint: a hint of flake, a crease along the side, dust low down
  s.a = vC; s.r = .36; if (!over && f > .7 && b > .5) { float cr = up+.2; n.y += .2*(smoothstep(-.035,.0,cr)-.45)*exp(-abs(cr)*9.); }
  float dust = texture(uNo, vec2(z*.21+sd, y*.4)).r; s.a = mix(s.a, vec3(.17,.155,.135), .34*smoothstep(.62,.22,y+dust*.18)); s.coat = mix(1.,.45,smoothstep(.55,.2,y+dust*.2));
  float under = !over || y < .6 ? smoothstep(.015,.17,wd-.078) : 1.; s.ao = mix(.45,1.,under)*mix(.55,1.,smoothstep(.12,.42,y));
  bool clad = (t == 1 && h2.z < .7 && (wd < .15 || y < cLo[t]+.12)) || y < cLo[t]+.045 || (t == 2 && y < .47 && (f < .5 || b < .4 || h2.z < .5)); if (clad && !over) { s.a = vec3(.022); s.r = .75; s.coat = 0.; }
  if (wd < .074 && !over) { s.a = vec3(.004); s.r = 1.; s.coat = 0.; return; }
  // where it opens
  float ln = 9.; if (!over && wd > .1) { if (up < .02 && y > cLo[t]+.09) { ln = min(abs(z-D.x-.11*smoothstep(-.08,-.62,up)), abs(z-D.y)); if (t != 2) ln = min(ln, abs(z-D.z+.2*smoothstep(-.1,-.5,up))); } if (z > D.x+.1 && z < D.z-.1) ln = min(ln, abs(y-cLo[t]-.09)); if (z < G.x+.02 && f > .33) ln = min(ln, abs(up-.03)); }
  if (over && z < G.x) ln = min(ln, abs(f-.3-.12*ax*ax)); if (t == 0 && b < .5 && y > .5) ln = min(ln, abs(ax-.66+.25*b)+step(.05,y-.98)); if (t != 0 && b < .34 && y > .6 && !over && inn > .12) ln = min(ln, abs(ax-cW[t]*.84)); if (t == 2 && b < .2) ln = min(ln, ax); if (b < .3 && y < 1.) ln = min(ln, abs(y-.5)+step(t == 0 ? .66 : cW[t]*.84,ax));
  s.a *= mix(1.,.1,k*(1.-smoothstep(.0018,.0018+aa*1.4,ln)));
  if (!over) { vec2 q = vec2(min(abs(z-D.y+.17), t == 2 ? 9. : abs(z-D.z+.22)), abs(up+.1)); float hd = smax(q.x-.095,q.y-.013,.02); if (hd < .012) { s.a = hd < 0. ? s.a*1.15+.01 : s.a*.35; n.y += hd < 0. && up > -.1 ? .3 : 0.; } if (length(vec2(z-cAx[t].y-.03, up+.13)) < .075) s.a *= mix(1.,.2,k*(1.-smoothstep(.002,.002+aa*1.4, abs(length(vec2(z-cAx[t].y-.03, up+.13))-.072)))); }
  // the face: lamps that wrap the corner, an intake, a grille on some, the plate
  if (f < .85 && !over || f < .3) { float w = cW[t]/.925, u = (ax+f*1.25)/w, q = (u-.5)/.78, tall = t == 2 ? .1 : h2.x < .5 ? .042 : .062, yc = La.x+.05*q, dl = max(abs(y-yc)-tall*(1.-pow(abs(clamp(q,0.,1.)*2.-1.),3.5)), max(.5-u,u-1.28));
    if (dl < .012) { s.r = .06; s.coat = 1.; s.a = vec3(.015); if (dl < 0.) { float c1 = length(vec2((q-.3)*.72,(y-yc)*1.1)), c2 = length(vec2((q-.56)*.72,(y-yc)*1.1)), eye_ = min(c1,c2); s.a = mix(vec3(.05), vec3(.55), smoothstep(.034,.03,eye_)*(.35+.65*smoothstep(.012,.026,eye_))); float drl = smoothstep(.011,.007,abs(y-yc-tall*.62)+.004*step(.86,q)); s.a = mix(s.a,vec3(.7),drl); s.e = uFlag*vec3(1.,.97,.9)*(drl*(.7+uNight*2.)*(.25+uDay.g*1.4) + uNight*9.*smoothstep(.034,.0,eye_)); } }
    else if (f < .5) { float lo_ = max(ax-.6*w, abs(y-cLo[t]-.12)-.05), gr = h.x < .62 ? smax(ax-.4*w-.1*step(.5,h2.y), abs(y-La.x+.125)-(t == 2 ? .13 : .075), .05) : 1.; if (min(lo_,gr) < 0.) { s.a = vec3(.012)*(1.+2.*step(.55,fract(y*34.))*k); s.r = .5; s.coat = .3; } else if (gr < .014 && h2.y < .6) { s.a = vec3(.6); s.m = 1.; s.r = .2; }
      vec2 pl = vec2(ax-.26,abs(y-cLo[t]-.235)-.056); if (max(pl.x,pl.y) < 0.) { s.a = vec3(.55,.55,.52); if (abs(y-cLo[t]-.235) < .033 && ax < .2) s.a = mix(s.a, vec3(.05,.07,.16), step(.35,fract(vL.x*13.3))*step(.18,rnd3(ivec3(int(floor(vL.x*13.3)),id,3)).x)*k); s.r = .5; s.coat = .2; } } }
  // the back: red lamps, a bar between them on some, the plate, a dark skirt
  if (b < .62) { float w = cW[t]/.925, u = (ax+b*1.25)/w; bool tall = t == 1 && h2.x < .35 || t == 2; float hh = tall ? (t == 2 ? .19 : .12) : h2.x < .7 ? .052 : .034, in_ = tall ? .74 : .5, dl = smax(abs(y-La.y)-hh*(tall ? 1. : 1.-.35*smoothstep(.8,1.3,u)), max(in_-u,u-1.36), .03), bar = !tall && h2.y > .5 ? max(abs(y-La.y)-.018, u-1.) : 1.;
    if (min(dl,bar) < 0.) { float g1 = smoothstep(.016,.009,abs(y-La.y)); s.a = mix(vec3(.13,.006,.005), vec3(.44,.03,.018), g1); s.r = .1; s.coat = 1.; s.m = 0.; s.e = vec3(1.,.045,.02)*(.035*uDay.g + uFlag*(uNight*(.45+2.2*g1)+.16*uDay.g*g1) ); } else if (min(dl,bar) < .008) s.a = vec3(.01);
    else { vec2 pl = vec2(ax-.26,abs(y-La.z)-.058); if (max(pl.x,pl.y) < 0.) { s.a = vec3(.58,.58,.54); if (pl.y < -.024 && ax < .2) s.a = mix(s.a, vec3(.05,.07,.16), step(.35,fract(vL.x*13.3))*step(.18,rnd3(ivec3(int(floor(vL.x*13.3)),id,4)).x)*k); s.r = .5; s.coat = .2; s.ao = 1.; } else if (max(pl.x,pl.y) < .02) s.a *= .5; else if (y < cLo[t]+.17 && b < .4) { s.a = vec3(.02); s.r = .7; s.coat = 0.; } } }
}
vec2 cellAt(int i, vec2 p){ return (vec2(float(i%4),float(i/4)) + clamp(p,.004,.996))/vec2(4.,10.); }
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(vW-uEye); int m = vK.x, a = vK.y, b = vK.z; if ((m == 9 || m == 18) && gone()) discard; float px = length(vW-uEye)*uPix; vec3 n = N; Sf s = Sf(vC,.8,0.,N,vec3(0),1.,1.,0.,0.); vec4 n1 = texture(uNo,vU*.13+vW.xz*.01), n0 = texture(uNo,vW.xz*.021); vec3 g = N;
  if (m == 0) { s.r = float(a)/255.; s.a *= .86+.24*n1.r; }
  else if (m == 2) { // a membrane, gravel or tar: each roof its own, seams laid its own way, water marks where it ponds
    vec3 h = rnd3(ivec3(a,int(vC.r*997.),int(vC.b*991.))); float th = h.x*3.14159; vec2 q = mat2(cos(th),sin(th),-sin(th),cos(th))*vW.xz; vec4 g1 = texture(uNo,q*.057+h.yz), g2 = texture(uNo,q*.71), g3 = texture(uNo,q*2.9); float k = smoothstep(.25,.05,px); vec3 c = h.y < .45 ? vec3(.44,.435,.42) : h.y < .75 ? mix(vC,vec3(.27,.255,.235),.6) : vec3(.085,.086,.09);
    c *= (.8+.4*g1.g)*(.9+.2*g2.r); if (h.y >= .45 && h.y < .75) c *= 1.+k*(g3.a-.5)*.7; else { float se = abs(fract(q.x/1.9)-.5)*1.9; c *= mix(1.,.86,k*smoothstep(.05,.02,.95-se)); } c *= 1.-.3*smoothstep(.56,.74,g1.r*.7+g2.g*.3); vec2 pc = floor(q/7.); vec3 pr = rnd3(ivec3(ivec2(pc),a)); vec2 pf = abs(fract(q/7.)-.5-.3*(pr.xy-.5)); if (pr.z > .8) c *= mix(1.,.82,step(max(pf.x,pf.y*1.4),.17)); s.a = c; s.r = .9; }
  else if (m == 12) { if (a == 9) { s.a = vC; s.r = .4; s.coat = 1.; } else body(a, vI.w, px, V, s, n); n = normalize(n); }
  else if (m == 6) { s.a = vC*.35; s.r = .3; s.coat = 1.; s.e = uDay*(.035+.05*smoothstep(1.45,.95,vW.y)*n1.r); }
  else if (m == 14) { float r = length(vU); s.a = vec3(.017)*(.8+.5*n1.r); if (r > .7 && r < .93) s.a *= 1.+.5*step(.5,fract(r*22.))*smoothstep(.02,.006,px); s.a = mix(s.a, vec3(.1,.092,.08), .1*n1.g); s.r = .82; s.ao = .8; }
  else if (m == 7) { float on = 0.; vec3 c = vC; if (a == 1) { on = .05+uNight*8.*uFlag; s.a = vec3(.5); } else if (a == 2) { on = uNight*1.7*uFlag; s.a = vC*.7; } else if (a == 3) on = uNight*26.; else { bool go = vI.g > .5; on = (a == 6 && go) || (a == 4 && !go) ? 5. : 0.; s.a = vC*.12; vec2 q = vU-.5; on *= smoothstep(.5,.4,length(q)); if (length(q) > .48) s.a = vec3(.01); } s.e = c*on; s.r = .2; s.coat = .6; }
  else if (m == 8) { vec2 u = vU/vE, q; float k = vE.x/vE.y; if (b == 1) { k = vE.y/vE.x; q = vec2((.5-u.y)*k/5.02+.5, 1.-u.x); } else q = vec2((u.x-.5)*k/5.02+.5, 1.-u.y); float ink = q.x < 0. || q.x > 1. ? 0. : textureLod(uSg, cellAt(a,q), max(0., log2(px*204./max(.3, b == 1 ? vE.x : vE.y)))).r; vec3 ic = SIGN[min(a,39)]; vec2 ed = min(vU,vE-vU); float rim = step(min(ed.x,ed.y),.035); s.a = mix(vC,ic,ink)*(.9+.14*n1.r); s.a = mix(s.a,vec3(.03),rim*(b == 2 ? 0. : 1.)); s.r = .32; float lum = b == 2 ? .75 : .5; s.e = uNight*(1.-rim)*mix(vC*lum, ic*lum*(b == 1 ? 2.6 : 2.1), ink); if (b == 2) s.e += (uDay*.5+uSunC*.012)*mix(vC*.35,ic,ink); }
  else if (m == 9) { vec4 l = texture(uLeaf,vU); vec3 h = rnd3(ivec3(a,int(vI.w*999.),1)); vec3 c = mix(vec3(.055,.105,.022),vec3(.13,.15,.03),h.x*.7+vI.w*.3); if (b == 1) { c = vec3(.07,.11,.03); l.r = .7; } s.a = c*(.42+.92*l.r); s.r = .55; s.thin = .62; n = normalize(N*.7+vec3(0,.35,0)+(vec3(l.r,l.b,.5)-.5)*.6); s.ao = .62+.38*smoothstep(-.4,.7,N.y); }
  else if (m == 10) { vec4 q = texture(uNo,vec2(vU.x*.05,vU.y*.012)+vI.w); s.a = vC*(.45+.8*q.r); s.r = .95; }
  else if (m == 11) { s.r = float(a)/255.; s.a *= .8+.3*n1.g; if (b == 1) { // spokes, cut out of the dish, a disc behind them
      float r = length(vU)/.68, sd = vI.w, q = 1.5*smoothstep(.02,.008,px)+.02; vec3 h = rnd3(ivec3(int(fract(sd)*997.),2,6)); float N = h.x < .4 ? 5. : h.x < .75 ? 10. : 7., th = atan(vU.y,vU.x+1e-5)-floor(sd)*.09817477, w = abs(fract(th*N*.15915494)-.5)*6.2831853/N*r, sp = w-(N > 6. ? .05 : .085)*(1.25-.45*r); if (h.y < .35 && N < 6.) sp = abs(w-.075)-.036; float on = max(1.-smoothstep(-.012/q,.012/q,sp), max(step(r,.2),step(.9,r))); vec3 al = h.z < .55 ? vec3(.52,.53,.55) : h.z < .8 ? vec3(.09) : vec3(.02,.02,.022);
      s.a = mix(r < .62 ? vec3(.12,.115,.11) : vec3(.006), al*(.75+.3*n1.g), on); s.m = on*.85; s.r = mix(.7,.3,on); s.ao = mix(.35,1.,on); if (r < .1) s.a *= .6; } else if (b == 2) { float l = fract(vU.y*18.); s.a *= mix(1.,mix(.35,1.,smoothstep(.2,.5,l)),smoothstep(.03,.01,px)*step(.04,min(vU.x,vE.x-vU.x))); s.m = .2; } else if (b == 3) { vec2 f = fract(vU/vec2(.32,.3))-.5; s.a *= 1.+.35*smoothstep(.12,.08,length(f*vec2(.32,.3))*2.5); float ru = smoothstep(.55,.75,n1.r*.6+n0.g*.5); s.a = mix(s.a,vec3(.12,.05,.025),ru*.6); } else s.m = .35; }
  else if (m == 13) { // cloth that hangs and folds, a collar, a zip, a hem
    s.a = vC; s.r = .92; vec3 L = vL; int s0 = int(vI.w*9973.); vec4 q = texture(uNo, vec2(atan(L.z,L.x+1e-5)*.17, L.y*.42)+vI.w), q2 = texture(uNo, vec2(L.x+L.z, L.y)*.9+vI.w*3.);
    if (a == 0) { bool front = L.z < .0 && vB == 0; if (front && (s0/41) % 3 != 0) { float v = (L.y-1.24)*.34; if (abs(L.x) < v) s.a = (s0/43) % 2 == 0 ? vec3(.5,.49,.47) : vec3(.06,.065,.08); else if (abs(L.x) < max(v,0.)+.007) s.a *= .35; } s.a *= mix(.6,1.,smoothstep(.0,.012,abs(L.y-(vB == 6 ? .53 : .855))))*mix(.65,1.,smoothstep(.0,.03,vB == 3 || vB == 4 ? 1. : 1.52-L.y)); n = normalize(n+vec3(q.r-.5,(q.g-.5)*1.4,q.b-.5)*.75); s.a *= .8+.4*q.g; s.ao = vB == 0 ? mix(.55,1.,smoothstep(.13,.19,abs(L.x))*0.+smoothstep(.02,.1,abs(abs(L.x)-.19))) : .92; }
    else if (a == 1) { n = normalize(n+vec3(q.b-.5,(q2.g-.5)*1.5,q.r-.5)*.7); s.a *= (.78+.44*q2.r)*mix(.7,1.,smoothstep(.0,.05,L.y-.07)); s.ao = mix(1.,.6,smoothstep(.7,.95,L.y)); }
    else if (a == 2) { s.r = .5; s.thin = .12; s.a *= mix(.8,1.,smoothstep(1.51,1.56,L.y)); if (L.z < -.06 && L.y > 1.6 && L.y < 1.665) s.a *= mix(.35,1.,smoothstep(.0,.01,length(vec2(abs(L.x)-.03,(L.y-1.634)*1.5))-.007)); if (L.z < -.07 && abs(L.y-1.55) < .006 && abs(L.x) < .022) s.a *= vec3(.7,.45,.42); }
    else if (a == 3) { s.r = .5; s.a *= .7+.6*texture(uNo, vec2(atan(L.z,L.x+1e-5)*1.3, L.y*.6)).a; } else if (a >= 4) { s.r = a == 6 ? .6 : .5; s.a *= .85+.3*q2.r; } }
  else if (m == 16) { s.a = vC; s.r = .4; s.coat = .55; s.thin = .5; { float dl = dot(uDay,vec3(.3,.59,.11)); s.e = vC*vec3(.93,1.,1.1)*(dl*(.95+.4*N.y+.4*p5(max(dot(N,-V),0.)))+uNight*vec3(.085,.1,.12)*(1.3+N.y)); }
    // in the store she is lit by the store: a little of that light goes through her, as through a cloud
    if (uHome > 0.) { vec3 E = textureLod(uProbe,normalize(n+vec3(0,.2,0)),5.5).rgb*.7+textureLod(uProbe,vec3(0,1,0),7.).rgb*.3; float lum = dot(textureLod(uProbe,vec3(0,1,0),7.).rgb,vec3(.3,.59,.11)); gRoom = vec4(mix(E,vec3(dot(E,vec3(.3,.59,.11))),.55),uHome); gRoomEnv = min(textureLod(uProbe,reflect(V,n),3.5).rgb,vec3(lum*2.5)); s.a = mix(s.a,pow(vC,vec3(1.25)),uHome); s.e = mix(s.e, vC*vec3(.82,.98,1.2)*(.62+.2*N.y+.3*p5(max(dot(N,-V),0.)))*lum, uHome); s.coat = mix(s.coat,.42,uHome); } }
  else if (m == 17) { s.a = vC; s.r = .55; s.coat = .2; if (uHome > 0.) { gRoom = vec4(textureLod(uProbe,n,5.5).rgb,uHome); gRoomEnv = textureLod(uProbe,reflect(V,n),3.).rgb; } }
  else if (m == 18) { s.a = vC; s.r = .6; s.m = .3; }
  else if (m == 20) { float l = fract(vU.x*9.); s.a = vC*(.6+.5*texture(uNo,vec2(floor(vU.x*9.)*.13,vU.y*.05)).r)*mix(.5,1.,smoothstep(.0,.08,l)); s.r = .85; }
  else if (m == 19) { vec3 c = vC; if (b == 1) c = mix(c,vec3(.72,.69,.62),step(.5,fract(vU.x/.52))); s.a = c*(.86+.2*n1.r); s.r = .92; s.thin = .45; }
  s.n = n; o = lit(s, vW, g); if (any(isnan(o)) || any(isinf(o))) o = vec4(vec3(.02),1.);   // what moves goes straight to the blur, which would spread it
}`;

// ------------------------------------------------------------------ after: shade in corners, many looks made one, light that spills
export const AO = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uD; uniform vec4 uProj; uniform vec2 uPx; uniform float uFrame, uShift;` + RAND + `
vec3 at(vec2 u){ float z = textureLod(uD,u,0.).r*2.-1.; float d = uProj.w/(z+uProj.z); return vec3((u*2.-1.+vec2(0.,uShift))*uProj.xy*d, -d); }
void main(){
  float z0 = textureLod(uD,q,0.).r; if (z0 >= 1.) { o = vec4(1); return; } vec3 p = at(q); vec2 e = uPx; vec3 l = at(q-vec2(e.x,0)), r = at(q+vec2(e.x,0)), d = at(q-vec2(0,e.y)), u = at(q+vec2(0,e.y)); vec3 dx = abs(l.z-p.z) < abs(r.z-p.z) ? p-l : r-p, dy = abs(d.z-p.z) < abs(u.z-p.z) ? p-d : u-p; vec3 n = normalize(cross(dx,dy));
  float a = grain(gl_FragCoord.xy,mod(uFrame,64.))*6.2831853, sum = 0., R = 1.5, sc = min(.16, R*.5/(uProj.y*-p.z)); float j = grain(gl_FragCoord.yx+9.,mod(uFrame,64.));
  for (int i = 0; i < 10; i++) { float f = (float(i)+j)/10., t = float(i)*2.3999632+a; vec2 of = vec2(cos(t)*uProj.y/uProj.x,sin(t))*sc*f*f; vec3 v = at(q+of)-p; float vv = dot(v,v), vn = dot(v,n)-.012*-p.z*.12-.012; sum += max(0.,vn)/(vv+.03)*max(0.,1.-vv/(R*R))*(.35+f); }
  o = vec4(clamp(1.-sum*.17,.12,1.)); }`;
/** Many frames made one: standing still they add up; on the move the last one is carried along and held to what's there. */
export const RESOLVE = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uC, uH, uD; uniform mat4 uBack; uniform vec2 uPx; uniform float uKeep; uniform int uStill;
void main(){
  vec4 c = textureLod(uC,q,0.); if (any(isnan(c)) || any(isinf(c))) c = vec4(.1,.1,.1,0); c.rgb = min(c.rgb, 400.); if (uKeep <= 0.) { o = c; return; }
  if (uStill == 1) { o = mix(c, textureLod(uH,q,0.), uKeep); return; }
  float z = textureLod(uD,q,0.).r; vec4 w = uBack*vec4(vec3(q,z)*2.-1.,1.); vec2 p = w.xy/w.w*.5+.5; if (p.x < 0. || p.y < 0. || p.x > 1. || p.y > 1.) { o = c; return; }
  vec4 a = c, b = c, m = vec4(0), v = vec4(0); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec4 s = textureLod(uC,q+vec2(float(i),float(j))*uPx,0.); s.rgb /= 1.+max(s.r,max(s.g,s.b)); m += s; v += s*s; }
  m /= 9.; v = sqrt(max(v/9.-m*m,0.)); vec4 h = textureLod(uH,p,0.); h.rgb /= 1.+max(h.r,max(h.g,h.b)); h = clamp(h,m-v*1.4,m+v*1.4); c.rgb /= 1.+max(c.r,max(c.g,c.b)); o = mix(c,h,uKeep); o.rgb /= max(1e-3,1.-max(o.r,max(o.g,o.b))); }`;
export const COPY = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uC; void main(){ o = vec4(textureLod(uC,q,0.).rgb, 0.); }`;
/** The shade of what moves, laid over the street that stands still. */
export const CAST = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uD, uC; uniform mat4 uInv, uS2; uniform sampler2DShadow uT2; uniform float uFrame, uR;` + RAND + `
void main(){ float z = textureLod(uD,q,0.).r; if (z >= 1.) { o = vec4(1); return; } vec4 w = uInv*vec4(vec3(q,z)*2.-1.,1.); vec3 p = (uS2*vec4(w.xyz/w.w,1.)).xyz*.5+.5; vec2 m = abs(p.xy-.5); if (max(m.x,m.y) > .495 || p.z > 1.) { o = vec4(1); return; }
  float t = 0., a = grain(gl_FragCoord.xy,0.)*6.283; for (int i = 0; i < 8; i++) { float r = sqrt((float(i)+.5)/8.), k = float(i)*2.4+a; t += textureLod(uT2, vec3(p.xy+r*uR*vec2(cos(k),sin(k)), p.z-.0009), 0.); } float f = textureLod(uC,q,0.).a; o = vec4(vec3(1.-(1.-t/8.)*f), 1.); }`;
/** Soft round shade under feet and wheels, and light thrown on the road ahead of a car. */
export const SPOT_V = HEAD + `layout(location=0) in vec2 aP; layout(location=6) in vec4 iA; layout(location=7) in vec4 iB; uniform mat4 uVP; out vec2 v; out vec4 k; void main(){ v = aP; k = iB; float c = cos(iA.w), s = sin(iA.w); vec2 p = aP*iB.xy; p.y += iB.z; gl_Position = uVP*vec4(iA.x+p.x*c+p.y*s, iA.y, iA.z-p.x*s+p.y*c, 1.); }`;
export const SPOT = HEAD + `in vec2 v; in vec4 k; out vec4 o; void main(){ float d = 1.-smoothstep(.25,1.,length(v)); if (k.w >= 0.) o = vec4(vec3(1.-d*k.w),1.); else { float a = smoothstep(1.,.2,length(vec2(v.x*(1.5+.5*v.y),v.y))); o = vec4(vec3(1.,.93,.8)*a*a*-k.w,0.); } }`;
export const DOWN = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uC; uniform vec2 uPx; uniform float uFirst; vec3 s(vec2 d){ vec3 c = textureLod(uC,q+d*uPx,0.).rgb; if (uFirst > 0.) { float l = max(c.r,max(c.g,c.b)); c *= 1./(1.+l*.06); } return c; } void main(){ vec3 c = s(vec2(0))*.25 + (s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125 + (s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625; o = vec4(min(c,vec3(200)),1); }`;
export const UP = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uC; uniform vec2 uPx; uniform float uK; void main(){ vec3 c = textureLod(uC,q,0.).rgb*.25; for (int i = 0; i < 4; i++) { vec2 d = vec2(i<2?-1.:1., (i&1)==0?-1.:1.); c += textureLod(uC,q+d*uPx,0.).rgb*.125 + textureLod(uC,q+vec2(i==0?-1.:i==1?1.:0., i==2?-1.:i==3?1.:0.)*uPx*1.4,0.).rgb*.0625; } o = vec4(c*uK,1); }`;
/** How far the eye has opened, and which way it leans against the light's own color: worked out from a tiny copy of the
 *  picture, kept in one dot (a: how far, rgb: the lean), and eased from one frame to the next as eyes are. */
export const EYE = HEAD + `in vec2 q; out vec4 o; uniform sampler2D uS; uniform float uExp, uAuto, uKey; /** how far it may open, and how much of the light's color it takes out: more indoors */ uniform vec2 uIn;
void main(){ float a = 0., n = 0.; vec3 all = vec3(0); for (int j = 0; j < 5; j++) for (int i = 0; i < 8; i++) { vec2 u = vec2((float(i)+.5)/8.,(float(j)+.5)/5.); float w = 1.-.6*step(.7,u.y); vec3 c = textureLod(uS,u,0.).rgb; all += c*w/(dot(c,vec3(.3,.59,.11))+1e-3); a += w*log(dot(c,vec3(.3,.59,.11))+1e-4); n += w; }
  float e = uKey/exp(a/n); all /= n; vec3 b = pow(1./max(all,vec3(.2)), vec3(uIn.y)); o = vec4(b/dot(b,vec3(.3,.59,.11)), uExp*clamp(pow(e/uExp,uAuto),.45,uIn.x)); if (any(isnan(o)) || any(isinf(o))) o = vec4(1.); }`;
export const LAST_V = HEAD + `out vec2 q; flat out float vE; flat out vec3 vB; uniform sampler2D uEye1; void main(){ q = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(q*2.-1., 0., 1.); vec4 e = texelFetch(uEye1,ivec2(0),0); vE = e.a; vB = e.rgb; }`;
export const LAST = HEAD + `in vec2 q; flat in float vE; flat in vec3 vB; out vec4 o; uniform sampler2D uC, uB, uS; uniform vec2 uPx; uniform float uBloom, uFrame, uLocal;` + RAND + `
vec3 film(vec3 c){ const mat3 A = mat3(.842479,.0423282,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143), B = mat3(1.19688,-.0528969,-.0529716,-.0980209,1.1519,-.0980435,-.0990297,-.0989612,1.15107); c = A*max(c,0.); c = (clamp(log2(max(c,1e-6)),-12.47393,4.026069)+12.47393)/16.5; vec3 x = c*c, y = x*x; c = 15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232; float l = dot(c,vec3(.2126,.7152,.0722)); c = pow(max(c,0.),vec3(1.46)); l = dot(c,vec3(.2126,.7152,.0722)); c = l+1.2*(c-l); return clamp(B*c,0.,1.); }
vec3 get(vec2 u, float g){ return film((textureLod(uC,u,0.).rgb + textureLod(uB,u,0.).rgb*uBloom)*vB*g); }
void main(){
  vec2 t = 1./vec2(textureSize(uS,0)); vec3 m = textureLod(uS,q,0.).rgb*.4; for (int i = 0; i < 4; i++) m += textureLod(uS,q+t*vec2(i<2?-.8:.8,(i&1)==0?-.8:.8),0.).rgb*.15; float g = vE*pow(clamp(.2/(dot(m,vec3(.3,.59,.11))*vE+.004),.3,5.),uLocal);
  vec3 c = get(q,g); float edge = textureLod(uC,q+uPx*vec2(1,0),0.).a+textureLod(uC,q-uPx*vec2(1,0),0.).a+textureLod(uC,q+uPx*vec2(0,1),0.).a+textureLod(uC,q-uPx*vec2(0,1),0.).a+textureLod(uC,q,0.).a;
  if (edge > .01) { const vec3 L = vec3(.3,.59,.11); vec3 a = get(q+uPx*vec2(-.5,-.5),g), b = get(q+uPx*vec2(.5,-.5),g), d = get(q+uPx*vec2(-.5,.5),g), e = get(q+uPx*vec2(.5,.5),g); float la = dot(a,L), lb = dot(b,L), ld = dot(d,L), le = dot(e,L), lo = min(min(la,lb),min(ld,le)), hi = max(max(la,lb),max(ld,le)); if (hi-lo > .04) { vec2 dir = vec2(-((la+lb)-(ld+le)),(la+ld)-(lb+le)); dir = clamp(dir/(min(abs(dir.x),abs(dir.y))+.02),-4.,4.)*uPx; vec3 f = .5*(get(q+dir*(-1./6.),g)+get(q+dir*(1./6.),g)); c = f; } }
  vec2 v = q-.5; c *= 1.-dot(v,v)*.34; c = pow(c, vec3(1.)); c += (rnd3(ivec3(gl_FragCoord.xy,int(uFrame))).x-.5)*.012; o = vec4(c,1); }`;
/** What indoor.ts builds on. */
export const BASE = { HEAD, LIGHT };
