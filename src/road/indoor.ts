import { BASE } from "./paint.ts";
import { BINDERS, FRAMES, SHEET } from "./shop.ts";

/* How the inside of the store looks. Its light was worked out beforehand (kit.ts, scripts/store-light): two small
   pictures say how much of the lamps' and of the sky's light reaches every corner of it. Here that light meets what
   things are made of: terrazzo with chips in it, oak with its grain, brushed steel, glazed tile. Each is drawn from
   numbers, so it is as sharp a hand's breadth away as from the door. What shines shows the room itself, drawn once from
   its middle, and the floor shows it upside down. gl.ts runs these. */
const { HEAD, LIGHT } = BASE;

const ROOM_IN = `
in vec3 vL; in vec2 vM; flat in vec3 vQ;
uniform samplerCube uProbe; uniform vec4 uPlace; uniform vec3 uProbeAt; uniform float uProbeOn;
vec3 toRoom(vec3 v){ return vec3(v.x*uPlace.z-v.z*uPlace.w, v.y, v.x*uPlace.w+v.z*uPlace.z); }
vec3 toWorld(vec3 v){ return vec3(v.x*uPlace.z+v.z*uPlace.w, v.y, -v.x*uPlace.w+v.z*uPlace.z); }
/** What the room looks like from here in that direction: a picture from its middle, moved to where the walls are. */
vec3 room(vec3 p, vec3 r, float rough){ const vec3 A = vec3(-3.2,0.,-10.6), B = vec3(3.2,3.4,.02); p = clamp(p,A+.01,B-.01); vec3 k = (mix(A,B,step(vec3(0),r))-p)/(r+vec3(1e-5)); float t = max(0.,min(k.x,min(k.y,k.z))); return textureLod(uProbe, toWorld(p+r*t-uProbeAt), 7.*pow(rough,.72)).rgb*uProbeOn; }
`;

export const ROOM = HEAD + LIGHT + ROOM_IN + `
uniform highp sampler2DArray uKept; uniform sampler2D uSheet, uMir; uniform vec4 uLm, uGhost; uniform vec2 uMost; uniform float uBare; uniform vec3 uGlow; uniform float uMirror, uVeil; uniform sampler2D uEye1;
vec4 no(vec2 p){ return texture(uNo,p); }
/** What comes in at the window: the sky, the fronts over the way, and, while the sun stands in it, what the sunny floor
 *  throws back at the room, which is most of the light on a bright day. */
vec3 gDay = vec3(0.);
vec3 comesIn(){ vec3 c = uDay+uWallC*.5; float z = toRoom(uSun).z; if (z <= 0. || uSunC.r <= 0.) return c; float t = 0.; for (int i = 0; i < 4; i++) { vec3 q = vec3((i & 1) == 0 ? -1.7 : 1.7, i < 2 ? 1.1 : 2.2, .4); vec3 p = (uS0*vec4(uPlace.x+q.x*uPlace.z+q.z*uPlace.w, .15+q.y, uPlace.y-q.x*uPlace.w+q.z*uPlace.z, 1.)).xyz*.5+.5; t += textureLod(uT0, vec3(p.xy, p.z-uSh.z), 0.); } return c+uSunC*z*t*.25*.22; }
/** The light worked out for this corner: with everything in its place, or before any of it is, or on the way from one to the other. */
vec3 kept(vec2 m, bool stays){ vec2 q = m*uLm.xy; vec3 a = texture(uKept,vec3(q,0.)).rgb, b = texture(uKept,vec3(q,1.)).rgb; a *= a*uLm.z; b *= b*uLm.w; if (stays && uBare > 0.) { vec3 c = texture(uKept,vec3(q,2.)).rgb, d = texture(uKept,vec3(q,3.)).rgb; a = mix(a,c*c*uMost.x,uBare); b = mix(b,d*d*uMost.y,uBare); } return a*uGlow.x + b*gDay*uGlow.y; }
/** Stone chips set in a paste and ground flat: k to a metre, some of them left out. */
vec3 chips(vec2 p, float k, vec3 c, int id, float keep, float px){ p *= k; vec2 b0 = floor(p), f = fract(p), who = vec2(0); float a = 9., b = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i),float(j)); vec3 h = rnd3(ivec3(ivec2(b0+g),id)); vec2 d = g+h.xy*.8+.1-f; d *= mat2(.9,.44,-.44,.9)*vec2(.8+.5*h.z,1.25-.45*h.z); float l = length(d); if (l < a) { b = a; a = l; who = b0+g; } else if (l < b) b = l; }
  vec3 h = rnd3(ivec3(ivec2(who),id+7)); float w = px*k; vec3 s = h.y < .36 ? vec3(.66,.61,.53) : h.y < .58 ? vec3(.36,.325,.29) : h.y < .74 ? vec3(.47,.31,.18) : h.y < .9 ? vec3(.21,.18,.155) : vec3(.09,.09,.1); return mix(c, s*(.82+.36*h.z), smoothstep(.13-w,.17+w,b-a)*step(h.x,keep)); }
/** Oak, cut along the tree: rings drawn out into long flames, fine fibres, pores that catch the light. x runs with the grain. */
vec3 oak(vec2 q, vec3 c, float px, inout float r, inout float bump){
  float a = no(vec2(q.x*.09,q.y*1.15)).r, b = no(vec2(q.x*.42,q.y*7.)+.3).g, f = no(vec2(q.x*1.3,q.y*31.)).a, f2 = no(vec2(q.x*2.9,q.y*64.)+.5).a, near = smoothstep(.0035,.0008,px);
  float g = q.y*13. + a*3.4 + .5*sin(q.x*1.7+a*6.), t = fract(g), ring = smoothstep(0.,.7,t)*(1.-smoothstep(.86,1.,t)), old = rnd3(ivec3(int(floor(g)),3,1)).x;
  c *= mix(.8,1.13,ring)*(.92+.16*old)*(.86+.28*b); c *= mix(1., .82+.36*f, .75); c = mix(c, c*vec3(.55,.48,.42), smoothstep(.66,.8,f2)*.55*near); r = .4+.16*f; bump = (f-.5)*.12*near; return c; }
/** The sun comes in through the glass or not at all: where its ray leaves the room has to be inside the opening. */
float window(vec3 p){ if (p.z > -.17) return 1.; vec3 d = toRoom(uSun); if (d.z < .01) return 0.; float t = (-.18-p.z)/d.z, e = .003+.0046*t; vec2 h = p.xy+d.xy*t; return smoothstep(-e,e,3.-abs(h.x))*smoothstep(-e,e,2.95-h.y); }
vec2 brdf(float r, float nv){ vec4 q = r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04); float a = min(q.x*q.x, exp2(-9.28*nv))*q.x+q.y; return vec2(-1.04,1.04)*a+q.zw; }
void main(){
  int m = vK.x, v = vK.z; vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(vW-uEye), L = vL, Nl = toRoom(N), up3 = abs(Nl); float px = length(vW-uEye)*uPix; vec2 q = vU, f = up3.y > .6 ? L.xz : up3.x > .6 ? L.zy : L.xy; bool out_ = vK.w == 1;
  float near = smoothstep(.004,.0009,px), mid_ = smoothstep(.02,.004,px), sheen = 0., bump = 0.; vec3 n = N, flatAxis = up3.y > .6 ? toWorld(vec3(0,0,1)) : vec3(0,1,0); Sf s = Sf(vC,.6,0.,N,vec3(0),1.,1.,0.,0.); vec4 slow = no(f*.21), stip = no(f*2.7);
  if (m == 32) { // paint: a roller's stipple, not quite even
    s.a *= .955+.09*slow.g; s.r = v == 2 ? .42 : .84; n += (stip.rgb-.5)*(v == 2 ? .012 : .045)*mid_; }
  else if (m == 33) { // terrazzo, ground and polished, with brass strips where it was poured in bays
    vec3 c = vC*(.93+.12*slow.r); c = chips(f,190.,c,1,.42*smoothstep(.006,.002,px)+.12,px); c = chips(f,88.,c,2,.34,px); c = chips(f,43.,c,3,.13,px); vec2 g = abs(fract(vec2(f.x/1.6+.5,(f.y+.2)/1.6))-.5)*1.6; g = .8-g; float st = min(g.x,g.y); s.a = c; s.r = .13+.12*no(f*.37).g+.05*stip.a; if (st < .0022+px*.4) { float k = clamp(.0022/(.0022+px*.4),0.,1.); s.a = mix(c,vec3(.62,.43,.18),k); s.m = k; s.r = .24; } }
  else if (m == 34) { s.a = oak(q,vC*(1.+.05*float(v%3)-.05),px,s.r,bump); n += flatAxis*bump; }
  else if (m == 35) { // quartz: pale, a little depth, specks and a vein or two
    if (v == 1) { vec3 c = chips(f,120.,vC,11,.4,px); s.a = chips(f,58.,c,12,.16,px); s.r = .2; }
    else { float a = no(f*.6).r, b = no(f*1.9+.3).g, ve = abs(no(f*.23+vec2(a,b)*.05).r-.5); s.a = vC*(.95+.08*a); s.a = mix(s.a, vec3(.42,.4,.37), smoothstep(.012,.0,ve)*.32*smoothstep(.42,.6,b)); float sp = no(f*9.).a; s.a *= 1.-.28*smoothstep(.72,.86,sp)*mid_; s.r = .15+.05*b; } }
  else if (m == 36) { // glazed tile: every one a shade and a hair's tilt of its own
    vec2 z = v == 1 ? vec2(.1,.1) : vec2(.066,.2), g = f/z; if (v == 0) g.x += .0; vec2 id = floor(g), e = min(fract(g),1.-fract(g))*z; vec3 h = rnd3(ivec3(ivec2(id),v+3)); float ed = min(e.x,e.y), gr = smoothstep(.0011-px*.3,.0021+px*.6,ed); s.a = vC*(v == 1 ? .97+.05*h.x : .8+.3*h.x)*mix(1.,.95+.1*slow.g,.8); s.a = mix(s.a*vec3(.93,.97,.95), s.a, smoothstep(.0,.009,ed)); s.r = v == 1 ? .13 : .07; n += (h-.5)*(v == 1 ? .014 : .07)+(stip.rgb-.5)*(v == 1 ? .006 : .03)*mid_; s.a = mix(vec3(.52,.5,.46),s.a,gr); s.r = mix(.8,s.r,gr); }
  else if (m == 37) { float b = no(vec2(q.x*.55,q.y*46.)).a, b2 = no(vec2(q.x*.21,q.y*19.)+.4).b; s.m = 1.; s.a = vC*(.95+.07*b2); s.r = v == 1 ? .36 : .27; n += flatAxis*((b-.5)*.07+(b2-.5)*.025); s.r += .1*smoothstep(.55,.8,slow.b); if (v == 2) { float k = fract(q.x/.052); s.a *= mix(.12,1.,smoothstep(.25,.4,k)*smoothstep(1.,.85,k)); } }
  else if (m == 38) { s.r = .5; s.a = vC*(.9+.2*stip.a); n += (no(q*9.).rgb-.5)*.03*near; }
  else if (m == 39) { s.m = 1.; s.r = .2+.1*slow.g; s.a = vC*(.92+.14*no(q*1.1).g); }
  else if (m == 40) { // woven: threads over and under, a soft edge where the nap catches the light
    vec2 w = q*(v == 1 ? 640. : 820.); float a = sin(w.x)*sin(w.y), tw = sin((w.x+w.y)*.5); float k = near; s.a = vC*(.88+.2*no(q*1.3).r)*(1.+k*(v == 1 ? .3*tw : .28*a)); n += (no(q*3.1).rgb-.5)*.08*mid_; s.r = .95; sheen = .5; }
  else if (m == 41) { vec4 l = no(q*3.+L.xz); if (out_) { s.a = vC*(.7+.5*l.r); s.r = .8; s.thin = .35; } else { s.a = vC*(.72+.5*l.r)*mix(vec3(1),vec3(1.12,1.05,.7),l.g*.5); s.r = .3+.12*l.b; s.thin = .5; n += (l.rgb-.5)*.16; } }
  else if (m == 42) { vec4 l = no(q*1.7); s.a = vC*(.88+.22*l.r); s.a = mix(s.a, s.a*.6, smoothstep(.7,.82,no(q*7.).a)*.35*mid_); s.r = .62+.15*l.g; n += (l.rgb-.5)*.04; }
  else if (m == 43) { s.r = v == 1 ? .16 : .36; s.a = vC*(.95+.08*stip.g); n += (no(q*13.).rgb-.5)*.02*near; }
  else if (m == 44) { s.a = vec3(.01); s.r = .1; if (v < 3) { float ink = texture(uSheet,vU).r; s.e = (vec3(.010,.011,.013)+ink*ink*vec3(1.,.93,.82)*.85)*uGlow.z; } else if (v == 8) { float ink = texture(uSheet,vU).r; s.e = mix(vC*.5,vec3(.05,.1,.2),ink)*uGlow.z; } else s.e = vC*.45*uGlow.z; }
  else if (m == 45) { float k = v == 1 ? 26. : v == 2 ? 9. : v == 3 ? 5.5 : 3., f0_ = max(dot(N,-V),0.); s.a = vec3(.7); s.e = vC*k*uGlow.z; if (v == 0) s.e *= (.36+.64*f0_)*mix(vec3(1.,.82,.6),vec3(1),f0_); }   // an opal globe: bright in the middle, warmer and dimmer to its edge
  else if (m == 46) { s.a = vC*(.96+.07*slow.r); s.r = .72; s.thin = .3; }
  else if (m == 47) { vec4 l = no(L.xz*4.), l2 = no(L.xz*13.); s.a = vC*(.35+1.1*l2.a*l.r); n += (l2.rgb-.5)*.9; s.r = .95; }
  else if (m == 48) { vec4 l = no(L.xz*3.+L.y), l2 = no(L.xy*11.+L.z*5.); if (v == 1) { s.a = mix(vC*vec3(1.12,1.05,.92), vC*vec3(.72,.56,.4), smoothstep(-.1,.95,Nl.y)*(.6+.5*l.r)); s.r = .3+.2*l2.g; s.thin = .25; } else if (v == 2) { s.a = vC*(.78+.4*l.g); float c = smoothstep(.62,.7,no(L.xz*7.+3.).b); s.a = mix(s.a,vec3(.035,.018,.01),c); n += (l2.rgb-.5)*.5; s.r = .8; } else if (v == 3) { s.a = vC*(.9+.2*l.r); n += (l2.rgb-.5)*.22*mid_; s.r = .38; s.thin = .3; } else { s.a = vC*(.35+1.2*l2.a); n += (l2.rgb-.5)*1.1; s.r = .9; } }
  else if (m == 50) { float k = fract(L.z*46.); s.a = vC*mix(.45,1.15,smoothstep(.1,.35,k)*smoothstep(1.,.7,k)); s.r = .9; }
  else if (m == 49) { float ink = texture(uSheet,vU).r; s.r = .6;
    if (v == 0) { s.a = mix(vC*(.97+.05*slow.r),vec3(.05,.052,.06),ink); s.r = .75; } else if (v == 1) { s.a = mix(vC,vec3(.86),ink); s.r = .4; }
    else if (v == 2) { s.a = mix(vec3(.72),vC*.5,ink); s.e = ink*vC*1.25*uGlow.z; }
    else if (v == 3) { float halo = textureLod(uSheet,vU,5.).r*.6+textureLod(uSheet,vU,6.5).r*.6, sh = textureLod(uSheet,vU+vec2(-.0009,.0026),1.5).r; s.a = mix(vC*(1.-.5*sh),vec3(.88,.875,.86),ink); s.r = .4; s.e = uNight*(ink*vec3(1.5,1.42,1.28)+(1.-ink)*halo*vC*1.7)+ink*uDay*.25; }
    else if (v == 4) { if (ink < .2+.6*grain(gl_FragCoord.xy,mod(uFrame,32.))) discard; s.a = vec3(.86); s.r = .5; }
    else if (v == 5) { float d = no(vU*31.).a; s.a = mix(vC*(.85+.4*no(vU*3.).g),vec3(.78,.77,.73),ink*(.62+.5*d)); s.r = .85; }
    else { // a print: a low sun over hills, in the shop's own color
      vec2 u = vU; float sun = smoothstep(.0,.004,.17-length((u-vec2(.64,.6))*vec2(1.5,1.))), h1 = .36+.09*sin(u.x*4.2+.6), h2 = .24+.07*sin(u.x*5.1+2.4), h3 = .13+.05*sin(u.x*3.3+4.4); vec3 c = mix(vec3(.72,.64,.52),vec3(.62,.27,.13),sun); c = mix(vC*.95,c,smoothstep(.0,.004,u.y-h1)); c = mix(vC*.45,c,smoothstep(.0,.004,u.y-h2)); c = mix(vec3(.03,.06,.075),c,smoothstep(.0,.004,u.y-h3)); vec2 e = min(u,1.-u); c = mix(vec3(.78,.75,.69),c,step(.045,e.x*1.47)*step(.045,e.y)); s.a = c*(.95+.08*no(u*9.).a); s.r = .8; } }
  if (uGhost.w > 0.) s.e *= smoothstep(.55,1.,uGhost.w);   // a lamp that is only drawn gives no light
  n = normalize(n); if (dot(n,-V) < .02) n = normalize(n-V*(.03-dot(n,-V))); s.n = n;
  if (out_) { if (m == 40) s.r = .9; o = lit(s,vW,N); }
  else {
    gDay = comesIn(); int part = vK.y; vec3 E = kept(vM, part == 0 || part == 2 || (part >= 32 && part < 48)); float shut = mix(1.,texture(uAo,gl_FragCoord.xy*uPx).r,.5); vec3 nl2 = toRoom(n), mid3 = normalize(vec3(-L.x,1.2,-5.-L.z)); E *= clamp((1.35+dot(nl2,mid3))/(1.35+dot(Nl,mid3)),.55,1.6)*shut;
    vec3 alb = s.a*(1.-s.m), f0 = mix(vec3(.04),s.a,s.m); float nv = max(dot(n,-V),.02), lum = dot(E,vec3(.3,.59,.11)); vec3 c = alb*E + s.a*s.m*E*.27*s.r/.3; if (s.thin > 0.) c += alb*E*vec3(.9,1.,.5)*s.thin*.45; if (sheen > 0.) c += s.a*E*pow(max(1.-nv,0.),3.)*sheen*1.6;
    vec3 sun = vec3(0); float nd = dot(n,uSun); if (nd > 0. && uSunC.r > 0.) { float k = sunlit(vW,N)*window(L); vec3 h = normalize(uSun-V); float a = max(.004,s.r*s.r), nh = max(dot(n,h),0.), d = nh*nh*(a*a-1.)+1.; sun = uSunC*k*nd*(alb*.3183+min(a*a/(3.14159*d*d)*.25,40.)*f0); }
    vec2 ab = brdf(s.r,nv); vec3 r = reflect(V,n), rl = toRoom(r), sp = room(L,rl,s.r);
    if (uMirror > 0. && m == 33) { float a = grain(gl_FragCoord.xy,mod(uFrame,64.)), b = grain(gl_FragCoord.yx+31.,mod(uFrame,64.)); vec2 of = (vec2(a,b)-.5)*vec2(.018,.06)*s.r*2.+n.xz*vec2(.03,.05); sp = mix(sp,min(textureLod(uMir,gl_FragCoord.xy*uPx+of,s.r*5.).rgb,12.),uMirror); }
    float seen = clamp(lum/(uGlow.x*.05+.12*dot(uDay,vec3(.33))*uGlow.y+1e-4),.22,1.); c += sp*(f0*ab.x+ab.y)*mix(1.,shut,.6)*seen + sun + s.e;
    if (any(isnan(c)) || any(isinf(c))) c = vec3(.02); o = vec4(c, clamp(dot(sun,vec3(.3,.59,.11))/max(dot(c,vec3(.3,.59,.11)),1e-5),0.,1.)); }
  if (uGhost.w > 0.) { float g = dot(o.rgb,vec3(.3,.59,.11)), solid = clamp((uGhost.w-.2)/.8,0.,1.), a = max(uGhost.w,uVeil); vec3 pale = uVeil > 0. ? vec3(.97,.985,1.03)*g : uGhost.rgb*(.45*uGlow.x*.05+g*.55); o.rgb = mix(pale,o.rgb,solid*solid*.9+.1*solid); o = vec4(o.rgb*a,a);   // a paper that isn't in yet is a draft sheet in its place
    // whatever is written on it is lettered in the drawing's ink: a sign's name, a license's, the boards over the counter
    if ((m == 49 && v != 4) || (m == 44 && v < 3)) { vec4 e1 = texelFetch(uEye1,ivec2(0),0); float t = smoothstep(.22,.62,texture(uSheet,vU).r)*(1.-solid)*.9; o = vec4(mix(o.rgb,uGhost.rgb/max(e1.rgb*e1.a,vec3(1e-4)),t),mix(o.a,1.,t)); } }
}`;

/** Glass: what it reflects, laid over what is behind it. The second number in o says how much of that gets through. */
export const PANE = HEAD + LIGHT + ROOM_IN + `
uniform float uGone;
void main(){ vec3 N = normalize(vN), V = normalize(vW-uEye); if (dot(N,V) > 0.) N = -N; int v = vK.z; float nv = max(dot(N,-V),0.), F = .04+.96*p5(nv); F = 2.*F/(1.+F)*(v == 2 ? .55 : 1.); vec3 n = normalize(N+(texture(uNo,vU*.31+vL.xy*.2).rgb-.5)*(v == 0 ? .006 : .0)), r = reflect(V,n); vec3 e = toRoom(uEye-vec3(uPlace.x,0.,uPlace.y)); vec3 c = e.z > -.09 && vL.z > -.3 ? around(vW,r,.03) : room(vL,toRoom(r),.06); o = vec4(min(c,vec3(30.))*F, (1.-F)*(v == 1 ? .93 : .97)); if (uGone > 0.) o = vec4(c*F*(1.-uGone), mix(o.a,1.,uGone)); }`;

/** The light picture put together: how bright, from a gray picture, times its color, from the points around (kit.ts tints). */
export const TINT_V = HEAD + `layout(location=0) in vec2 aP; uniform sampler2D uTint; uniform vec2 uSz; uniform int uFrom; out vec2 vC; out vec2 vQ; void main(){ int i = gl_VertexID+uFrom; vC = texelFetch(uTint, ivec2(i%256,i/256), 0).rg*2.; vQ = aP*uSz; gl_Position = vec4(vQ*2.-1.,0.,1.); }`;
export const TINT = HEAD + `in vec2 vC, vQ; out vec4 o; uniform sampler2D uGray; void main(){ o = vec4(textureLod(uGray,vQ,0.).r*vec3(vC.x,(1.-.3*vC.x-.11*vC.y)/.59,vC.y),1.); }`;

/** A drawing's lines: as wide on the screen wherever they are ... */
export const LINE_V = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aQ; layout(location=2) in float aS; uniform mat4 uVP; uniform vec2 uJit, uWide; uniform vec4 uPlace; uniform float uY; out float vS; out vec3 vL; flat out vec3 vEye; uniform sampler2D uEye1;
vec4 at(vec3 p){ return uVP*vec4(uPlace.x+p.x*uPlace.z+p.z*uPlace.w, uY+p.y, uPlace.y-p.x*uPlace.w+p.z*uPlace.z, 1.); }
void main(){ vec4 a = at(aP), b = at(aQ), e = texelFetch(uEye1,ivec2(0),0); vEye = 1./max(e.rgb*e.a,vec3(1e-4)); vS = aS; vL = aP; if (a.w < .06 || b.w < .06) { gl_Position = vec4(0.,0.,-2.,1.); return; } vec2 d = b.xy/b.w-a.xy/a.w; d *= vec2(uWide.y,uWide.x); d = normalize(d+vec2(1e-6,0)); a.xy += vec2(-d.y,d.x)*vec2(uWide.x,uWide.y)*aS*a.w; a.z -= .0006*a.w; gl_Position = a; gl_Position.xy += uJit*a.w; }`;
/** ... and the same ink at any hour, however far the eye has opened. */
export const LINE = HEAD + `in float vS; in vec3 vL; flat in vec3 vEye; out vec4 o; uniform vec4 uInk; void main(){ float a = uInk.w*smoothstep(1.,.35,abs(vS)); o = vec4(uInk.rgb*vEye*a, a*.94); }`;

/** What the words on things say. */
export type Words = { name: string; frames: ({ title: string; from: string; line: string } | undefined)[]; files: string[]; door: string; exit: string };
/** Every word in the store on one sheet, white on black, in the reader's own fonts. */
export function* sheet(w: Words, face: string, small: boolean): Generator<void, HTMLCanvasElement | null> {
  const c = document.createElement("canvas"), n = small ? 1024 : 2048; c.width = c.height = n; const x = c.getContext("2d"); if (!x) return null; x.scale(n / 2048, n / 2048); x.fillStyle = "#000"; x.fillRect(0, 0, 2048, 2048); x.textBaseline = "middle"; const ink = (k: number) => { x.fillStyle = x.strokeStyle = `rgb(${k},${k},${k})`; }, serif = "Georgia, 'Songti SC', 'Noto Serif SC', serif";
  /** The words in lines no wider than this; Chinese breaks anywhere. */
  const lines = (t: string, wide: number, most: number) => { const out: string[] = [], bits = /[\u3400-\u9FFF]/.test(t) ? [...t] : t.split(/(?<= )/); let l = ""; for (const b of bits) { if (l && x.measureText(l + b).width > wide) { out.push(l.trim()); l = b; } else l += b; } if (l.trim()) out.push(l.trim()); if (out.length > most) { out.length = most; out[most - 1] = out[most - 1].replace(/.{2}$/, "…"); } return out; };
  const fit = (t: string, cx: number, cy: number, wide: number, k: number, font: (k: number) => string) => { do { x.font = font(k); k -= 4; } while (k > 14 && x.measureText(t).width > wide); x.textAlign = "center"; x.fillText(t, cx, cy); };
  { const [a, b, W, H] = SHEET.name; ink(255); fit(w.name, a + W / 2, b + H * .53, W * .86, 190, k => `600 ${k}px ${face}`); } yield;
  for (let i = 0; i < FRAMES; i++) { const [a, b, W, H] = SHEET.frame(i), f = w.frames[i], cx = a + W / 2; x.save(); x.beginPath(); x.rect(a, b, W, H); x.clip(); x.textAlign = "center";
    if (f) { ink(120); x.lineWidth = 2; x.strokeRect(a + 34, b + 34, W - 68, H - 68); ink(235); x.font = `600 40px ${serif}`; const l = lines(f.title, W - 110, 4), y0 = b + H * .4 - (l.length - 1) * 24; l.forEach((t, j) => x.fillText(t, cx, y0 + j * 48)); ink(165); x.font = `400 21px ${face}`; lines(f.from, W - 110, 2).forEach((t, j) => x.fillText(t, cx, y0 + l.length * 48 + 14 + j * 28)); ink(150); x.fillRect(cx - 34, b + H - 126, 68, 2); ink(215); x.font = `500 24px ${face}`; x.fillText(lines(f.line, W - 100, 1)[0] ?? "", cx, b + H - 92); }
    else { // a small print of a leaf or a cup: something to look at where no license hangs
      ink(200); x.lineWidth = 5; x.lineCap = "round"; const y = b + H / 2; if (i % 2) { x.beginPath(); x.moveTo(cx, y + 130); x.quadraticCurveTo(cx - 14, y, cx + 6, y - 130); x.stroke(); for (let j = 0; j < 6; j++) for (const s of [-1, 1]) { const q = y + 84 - j * 36; x.beginPath(); x.moveTo(cx - 6 + j * 2, q); x.quadraticCurveTo(cx + s * 44, q - 44, cx + s * (84 - j * 8), q - 48); x.quadraticCurveTo(cx + s * 50, q - 2, cx - 6 + j * 2, q); x.stroke(); } } else { x.beginPath(); x.moveTo(cx - 74, y - 50); x.lineTo(cx - 52, y + 96); x.lineTo(cx + 52, y + 96); x.lineTo(cx + 74, y - 50); x.closePath(); x.stroke(); x.beginPath(); x.ellipse(cx, y - 50, 74, 16, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx + 14, y - 52); x.lineTo(cx + 40, y - 150); x.stroke(); } }
    x.restore(); } yield;
  // the boards over the counter: its name, drinks drawn in one line, and lines that read as words from where you order. No item, no price: those are the owner's to write
  const say = (l: number, y: number, wide: number, tall: number, seed: number) => { let k = l; for (let j = 0; k < l + wide - 14; j++) { const w = Math.min(l + wide - k, 22 + ((seed * 37 + j * 53) % 46)); x.beginPath(); x.roundRect(k, y, w, tall, tall / 2.4); x.fill(); k += w + 9; } };
  const cup = (cx: number, y: number, kind2: number) => { const k = 1.05; x.lineWidth = 4.5; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(cx - 27 * k, y); x.lineTo(cx - 20 * k, y + 78 * k); x.quadraticCurveTo(cx - 19 * k, y + 84 * k, cx - 12 * k, y + 84 * k); x.lineTo(cx + 12 * k, y + 84 * k); x.quadraticCurveTo(cx + 19 * k, y + 84 * k, cx + 20 * k, y + 78 * k); x.lineTo(cx + 27 * k, y); x.stroke(); x.beginPath(); if (kind2 % 3 === 0) x.arc(cx, y, 27 * k, Math.PI, 0); else x.rect(cx - 30 * k, y - 8 * k, 60 * k, 8 * k); x.stroke(); if (kind2 !== 1) { x.beginPath(); x.moveTo(cx + 2, y - (kind2 % 3 ? 8 : 27) * k); x.lineTo(cx + 12, y - 58 * k); x.stroke(); }
    x.beginPath(); if (kind2 === 2) { x.moveTo(cx - 24 * k, y + 30 * k); x.quadraticCurveTo(cx - 8, y + 20 * k, cx, y + 30 * k); x.quadraticCurveTo(cx + 10, y + 40 * k, cx + 24 * k, y + 29 * k); x.stroke(); } else for (let q = 0; q < 7; q++) { const u = cx - 15 + (q % 4) * 10 + (q > 3 ? 5 : 0), w = y + (q > 3 ? 60 : 72) * k; x.moveTo(u + 4, w); x.arc(u, w, 3.6, 0, 7); } x.fill(); };
  for (let i = 0; i < 3; i++) { const [a, b, W, H] = SHEET.menu(i); if (i === 1) { ink(245); fit(w.name, a + W / 2, b + H * .5, W * .8, 84, k => `600 ${k}px ${face}`); } else if (i === 0) for (let c = 0; c < 4; c++) { const cx = a + W * (.14 + c * .24); ink(228); cup(cx, b + 104, c); ink(170); say(cx - 44, b + 222, 88, 11, c + 3); say(cx - 30, b + 246, 60, 8, c + 9); } else for (let c = 0; c < 2; c++) { const l = a + 38 + c * 252; ink(236); say(l, b + 40, 120 + c * 30, 16, c + 5); for (let j = 0; j < 5; j++) { ink(196); say(l, b + 92 + j * 40, 116 + ((j * 29 + c * 17) % 52), 11, j * 3 + c); ink(150); say(l + 188, b + 92 + j * 40, 26, 11, 1); } } yield; }
  for (let i = 0; i < BINDERS; i++) { const [a, b, W, H] = SHEET.binder(i), t = w.files[i]; if (!t) continue; x.save(); x.translate(a + W / 2, b + H / 2); x.rotate(-Math.PI / 2); ink(235); fit(t, 0, 0, H - 24, 34, k => `600 ${k}px ${face}`); x.restore(); }
  { const [a, b, W, H] = SHEET.exit; ink(255); fit(w.exit, a + W / 2, b + H * .53, W * .86, 100, k => `700 ${k}px "Helvetica Neue", Arial, sans-serif`); }
  { const [a, b, W, H] = SHEET.hours; ink(255); const l = w.door.split("\n"); l.forEach((t, i) => fit(t, a + W / 2, b + H / 2 + (i - (l.length - 1) / 2) * 62, W * .92, i ? 50 : 44, k => `600 ${k}px ${face}`)); }
  { const [a, b, W, H] = SHEET.mark; ink(255); fit([...w.name.trim()][0]?.toUpperCase() ?? "", a + W / 2, b + H * .54, W * .8, 210, k => `600 ${k}px ${face}`); }
  { const [a, b, W, H] = SHEET.board; ink(240); x.font = `600 44px ${serif}`; x.textAlign = "center"; lines(w.name, W - 40, 3).forEach((t, i, l) => x.fillText(t, a + W / 2, b + H * .4 + (i - (l.length - 1) / 2) * 50)); ink(170); x.lineWidth = 4; x.beginPath(); x.moveTo(a + W / 2 - 40, b + H * .72); x.lineTo(a + W / 2 + 40, b + H * .72); x.lineTo(a + W / 2 + 22, b + H * .72 - 14); x.moveTo(a + W / 2 + 40, b + H * .72); x.lineTo(a + W / 2 + 22, b + H * .72 + 14); x.stroke(); }
  { const [a, b, W, H] = SHEET.rota; ink(120); for (let i = 0; i <= 7; i++) x.fillRect(a + 16 + i * (W - 32) / 7, b + 20, 2, H - 40); for (let j = 0; j <= 6; j++) x.fillRect(a + 16, b + 20 + j * (H - 40) / 6, W - 32, 2); ink(210); for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) if ((i * 7 + j * 5) % 4 !== 1) x.fillRect(a + 26 + i * (W - 32) / 7, b + 36 + j * (H - 40) / 6, 38, j ? 12 : 16); }
  { const [a, b, W, H] = SHEET.tag; ink(220); x.fillRect(a + 24, b + 26, W - 48, 20); ink(140); for (let i = 0; i < 3; i++) x.fillRect(a + 24, b + 62 + i * 20, (W - 48) * (.9 - i * .2), 9); void H; }
  return c;
}
