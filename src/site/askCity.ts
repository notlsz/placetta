/* The city behind /ask, once somebody has said what they want to do and where: the same night, seen from the water, with the power
   out. Every permission lights its own part of it. With the last one the whole city is on, its name lights up on a roof, and the
   sky over it draws what they're opening.

   It is drawn on the Earth's own canvas and developed by the same film (src/site/askEarth.ts): one camera, one glow, one clock, so
   the way from orbit to the river is a single shot, through cloud. Nothing here is a map of the real place: the streets are made on
   the spot, from the place's name and what is known about it (how many people, how tall it builds, hills behind it or not), and a
   national park gets mountains, pines and cabins. Lengths are metres. The shore is z = 0, the city lies behind it (z below 0) and
   the camera stands over the water.

   The towers are an equaliser: how far up each is bright follows the music, sixteen bands from left to right (`hear`).

   What it costs: one draw for all the buildings, one each for trees, lamps, cars, beams, the sign, the sparks and the drones. The
   sky and the streets under it are worked out for one pixel in four. The river shows what has just been drawn, looked up along the
   ray each ripple sends back, so the city, its sign and the fireworks are in it without being drawn twice. */
type V3 = [number, number, number];
export type Uniforms = Record<string, WebGLUniformLocation | null>;
export type Pic = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };
/** What the Earth lends: its context, its programs and its pictures. */
export type Host = {
  gl: WebGL2RenderingContext; make(n: string, vs: string, fs: string): void; take(n: string, to: Pic | null, w?: number, h?: number): Uniforms; tex(u: Uniforms, name: string, i: number, t: WebGLTexture): void; fill(): void; pic(w: number, h: number): Pic;
};
/** How a place is built. tall: its highest towers, in metres; low: its houses; core: how much of it is towers; neon: how much of it is coloured light; hills: behind it, 0 to 1; wild: a park, with no city at all. */
export type Kind = { tall: number; low: number; core: number; neon: number; hills: number; wild: boolean; /** What everybody pictures there, beside the name: an iron tower, a red one, a clock tower, a stepped one, a needle, or a rocket on its pad. */ mark?: "iron" | "red" | "clock" | "steps" | "needle" | "rocket" };

const HASH = `float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}`;
/** Cloud across the lens, on the way down from orbit and up again: C is how much, how far through, and which. */
export const CLOUD = HASH + `vec3 cloud(vec3 c,vec2 v,float AS,vec3 C){vec2 p=(v-vec2(.5,.52))*vec2(AS,1.);float r=length(p),a=atan(p.y,p.x);vec2 q=vec2(a*1.9,-.62/(r+.10)-C.y*2.6);float n=mix(fb(q*2.1+C.z),fb((q-vec2(sign(a)*11.938,0.))*2.1+C.z),.5*smoothstep(2.5,3.1416,abs(a)))*.72+fb(p*3.1/(1.+C.y)+C.z*2.)*.42;float k=smoothstep(1.06-C.x*1.02,1.42-C.x*.98,n+C.x*.36);return mix(c,mix(vec3(.0022,.0046,.0110),vec3(.0105,.0160,.0300),n),k);}`;
/** The camera, near and far, as the Earth has it: V is where the middle is and how wide it sees, M how it's turned, CA where it is. */
const CAM = `uniform mat3 M;uniform vec3 CA;uniform vec4 V;
vec4 pr(vec3 a){vec3 q=transpose(M)*(a-CA);float w=-q.z;return vec4(q.xy/V.zw+V.xy*w,1.0005*w-6.0015,w);}`;
const MOON = `const vec3 MO=vec3(.2325,.2437,-.9416);`;
/** What the air does to a colour this far away, this high: dark blue before the power is on, warm after (GP). */
const HAZE = `uniform float GP;vec3 haze(vec3 c,float D,float y){float f=1.-exp(-pow(D/4700.,1.45));return mix(c,mix(vec3(.0006,.0014,.0038),vec3(.0170,.0108,.0062),GP*exp(-max(y,0.)/260.)),f);}`;

/* a building: a box whose windows are worked out where they're seen, each with its own hour of being switched on. k.w: 0 offices, 1 homes, 2 a plain wall */
const HV = `#version 300 es
precision highp float;layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec4 b;layout(location=3) in vec4 k;layout(location=4) in vec2 z;uniform float T[64],EQ[16],RY;` + CAM + `
out vec3 P;flat out vec3 N;out vec2 uv;flat out vec4 K;flat out vec2 on;
void main(){P=vec3(b.x+a.x*b.z,k.x+a.y*k.y+(k.z>2.65?RY:0.),b.y+a.z*b.w);N=n;uv=vec2(abs(n.x)>.5?(a.z+.5)*b.w:(a.x+.5)*b.z,P.y);K=vec4(k.z,k.w,k.x+k.y,abs(n.x)>.5?b.w:b.z);on=vec2(T[int(z.x)]-z.y,EQ[int(clamp((b.x/2800.+.5)*16.,0.,15.))]);gl_Position=pr(P);}`;
const HF = `#version 300 es
precision highp float;in vec3 P;flat in vec3 N;in vec2 uv;flat in vec4 K;flat in vec2 on;uniform vec3 CA;uniform vec4 RG[8];uniform int RN;uniform float NE,AG,TL,LI;out vec4 o;` + HASH + HAZE + MOON + `
float run(float x,float a,float b){return floor(x)*(b-a)+clamp(fract(x)-a,0.,b-a);}float bar(float x,float w,float a,float b){return (run(x+w*.5,a,b)-run(x-w*.5,a,b))/w;}
vec3 hue(float h){return h<.30?vec3(1.,.78,.50):h<.48?vec3(.22,.62,1.):h<.64?vec3(1.,.24,.52):h<.80?vec3(.12,.95,.86):vec3(1.,.44,.08);}
void main(){vec3 D3=P-CA;float D=length(D3);vec3 d=D3/D;float s=K.x,pw=on.x<0.?0.:1.;
vec3 al=mix(vec3(.030,.034,.044),vec3(.054,.047,.040),h1(s*7.13));
vec3 c=al*(vec3(.40,.56,1.)*max(0.,dot(N,MO))*.95+vec3(.010,.017,.036)*(.7+.3*N.y)+GP*vec3(.120,.066,.030)*(.30+.70*exp(-P.y/70.))+vec3(1.,.52,.22)*.42*exp(-P.y/13.)*pw);
if(N.y<.5&&K.y<1.5){float of=step(K.y,.5),ww=of>.5?1.5+1.5*h1(s*3.7):2.9+1.1*h1(s*5.1),fh=of>.5?4.:3.3;vec2 q=vec2(uv.x/ww,uv.y/fh),w=max(fwidth(q),1e-4),id=floor(q);
float m=bar(q.x,w.x,of>.5?.06:.24,of>.5?.94:.76)*bar(q.y,w.y,of>.5?.24:.28,of>.5?.84:.78);float r=h2(id+vec2(s*91.,s*17.+N.x*31.)),r2=h2(id.yx+vec2(s*13.+N.z*7.,s*57.)),fl=h2(vec2(id.y,s*29.));
float p=of>.5?(fl>.66?.95:.12+.26*h1(s*2.3)):.26+.26*h1(s*1.9);float far=smoothstep(.45,1.4,max(w.x,w.y));float when=on.x-r2*.45-h2(vec2(id.y*.5,s))*.22;
float lit=mix(step(r,p)*step(0.,when),p*smoothstep(-.1,.5,on.x-.2),far)*pw;lit=max(lit,step(r,.007)*.05*(1.-pw)*(1.-far));
float t1=h1(s*19.);vec3 wc=mix(mix(vec3(1.,.50,.17),vec3(1.,.70,.38),r2),t1<.42?vec3(1.,.80,.52):t1<.72?vec3(1.,.91,.78):vec3(.66,.84,1.),of);wc=mix(wc,vec3(.42,.60,1.),(1.-of)*step(.965,fract(r2*7.3)));
float eq=1.;if(K.z>58.&&of>.5||LI>.01&&K.z>14.){float l=mix(on.y*TL,on.y*K.z,LI),e=P.y-l;eq=mix(.52,1.28,smoothstep(5.,-5.,e));c+=mix(mix(vec3(1.,.82,.58),hue(h1(s*23.)),NE),vec3(.30,.72,1.),LI*(1.-pw))*exp(-e*e/9.)*.50*(pw+LI*(1.-pw)*.95)*step(.05,on.y);c+=vec3(.10,.34,.62)*m*LI*(1.-pw)*smoothstep(3.,-3.,e)*(.10+.34*clamp(P.y/max(l,1.),0.,1.));}
c+=wc*lit*m*(.19+.44*r2*r2+.95*step(.966,r2))*(1.+3.2*exp(-max(when,0.)*4.6)*pw)*eq;
float g=1.-exp(-P.y/3.4),sh=h2(vec2(floor(uv.x/7.),s*3.));vec3 sc=mix(vec3(1.,.70,.38),hue(fract(sh*9.7)),step(1.-.55*NE,fract(sh*5.3)));c+=sc*(1.-g)*.46*pw*step(P.y,5.6)*step(.32,sh);
float fr=pow(max(0.,1.-abs(dot(N,d))),4.);c+=mix(vec3(.0012,.0028,.0080),vec3(.034,.018,.010),GP)*of*(.18+fr*1.8);
vec3 cc=mix(vec3(1.,.88,.70),hue(h1(s*23.)),min(1.,NE*1.3));if(K.z>96.&&h1(s*11.)>.38){c+=cc*smoothstep(3.0,1.4,K.z-P.y)*pw*.80*(.7+.6*on.y);if(h1(s*31.)>1.-.42*NE-.08){float x=min(uv.x,K.w-uv.x);c+=cc*smoothstep(1.1,.35,x)*pw*.62*(.55+.9*on.y);}}
if(NE>.3&&K.z>54.&&h1(s*43.)>1.05-.24*NE){float x=uv.x/K.w,y=P.y/K.z;float v=fb(vec2(x*2.4+s*9.,y*3.4-AG*.35))+.35*on.y;c=mix(c,mix(hue(h1(s*51.)),hue(h1(s*57.)),v)*pow(max(v,0.),2.2)*.95*pw*bar(q.y,w.y,.12,.88),.86*pw);}
for(int i=0;i<RN;i++){float e=distance(P.xz,RG[i].xy)-RG[i].z;c+=vec3(1.,.66,.34)*RG[i].w*exp(-e*e/620.)*.14*(.35+m);}
}else if(K.x>1.5){float h=K.x-2.;if(h>.45)c+=vec3(.80,.89,1.)*(N.z>.5?.50:.26)*(.25+.75*smoothstep(-20.,60.,P.y))*max(pw,.10)*(h>.65?1.:.35);else{vec3 m=h<.1?vec3(1.,.58,.22):fract(P.y/62.)<.5?vec3(1.,.20,.07):vec3(1.,.80,.62);vec2 g=vec2(uv.x+uv.y,uv.x-uv.y)/5.2,w=fwidth(g);vec2 e=smoothstep(.26,.44,abs(fract(g)-.5));c+=m*(.05+.42*mix(max(e.x,e.y),.42,smoothstep(.3,1.1,max(w.x,w.y))))*pw*(.75+.5*on.y);}}
else c+=al*vec3(1.,.6,.3)*.05*pw;
c=haze(c,D,P.y);/* a wall seen exactly edge-on has no place between its pixels, and its sums run off */if(!(c.r+c.g+c.b<6e4))c=vec3(0.);o=vec4(c,1.);}`;
/* a pine: three stacked cones, black against the snow until something near it is lit */
const TV = `#version 300 es
precision highp float;layout(location=0) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in vec4 z;uniform float T[64];` + CAM + `out vec4 c;out vec3 P;
void main(){float h=b.w,co=cos(z.w),si=sin(z.w);P=vec3(b.x+(a.x*co-a.z*si)*h*.21,b.y+a.y*h,b.z+(a.x*si+a.z*co)*h*.21);vec3 n=normalize(vec3(a.x*co-a.z*si,.42,a.x*si+a.z*co));float on=T[int(z.x)]-z.y;c=vec4(n,on<0.?0.:exp(-z.z));gl_Position=pr(P);}`;
const TF = `#version 300 es
precision highp float;in vec4 c;in vec3 P;uniform vec3 CA;out vec4 o;` + HAZE + MOON + `void main(){vec3 k=vec3(.010,.022,.018)*(vec3(.40,.56,1.)*max(0.,dot(c.xyz,MO))*1.5+vec3(.05,.08,.15)*(.6+.4*c.y))+vec3(.055,.036,.014)*c.w*exp(-max(P.y-2.,0.)/16.)*2.4;o=vec4(haze(k,distance(P,CA),P.y),1.);}`;
/* lamps and cars: a point of light that's as big as it needs to be. k: its colour, size, brightness, and whether it blinks */
const LV = `#version 300 es
precision highp float;layout(location=0) in vec3 a;layout(location=1) in vec4 k;layout(location=2) in vec2 z;uniform float T[64],PX,AG;` + CAM + `out vec4 c;out float D;
void main(){float on=T[int(z.x)]-z.y;gl_Position=pr(a);D=max(gl_Position.w,1.);float f=1.,b=k.w;if(b>=0.){f=.20+.80*smoothstep(.0,.12,abs(fract(AG*.62+b)-.5)-.36);}else f=on<0.?0.:(1.+2.4*exp(-on*4.));if(k.x>3.5)f*=.72+.28*sin(AG*13.+a.x)*sin(AG*7.3+a.z);gl_PointSize=clamp(PX*k.y*900./D,1.,18.*PX);c=vec4(k.x<.5?vec3(1.,.58,.24):k.x<1.5?vec3(.80,.92,1.):k.x<2.5?vec3(1.,.07,.03):k.x<3.5?vec3(1.,.84,.62):vec3(1.,.40,.10),k.z*f*min(1.,PX*k.y*900./D));if(f<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const LF = `#version 300 es
precision highp float;in vec4 c;in float D;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;o=vec4(c.rgb*c.a*exp(-r*2.6)*exp(-D/5600.),1.);}`;
/* what moves by itself. k: how fast, how far before it comes round, what it is (0 along the shore, 1 up a street, 2 a boat, 3 a plane), and its colour */
const RV = `#version 300 es
precision highp float;layout(location=0) in vec4 a;layout(location=1) in vec4 k;uniform float AG,PX;` + CAM + `out vec4 c;out float D;
void main(){float l=k.y,s=mod(a.w+AG*k.x,l)-l*.5;vec3 p=k.z>.5&&k.z<1.5?vec3(a.x,a.y,-s-l*.5):vec3(a.x+s,a.y,a.z);gl_Position=pr(p);D=max(gl_Position.w,1.);bool to=k.z<.5?k.w>.5:k.x<0.;float z=k.z>2.5?2600.:k.z>1.5?1700.:2100.;gl_PointSize=clamp(PX*z/D,1.,7.*PX);vec3 h=k.z>1.5?(k.w<.5?vec3(1.,.70,.36):k.w<1.5?vec3(1.,.95,.86):vec3(1.,.08,.04)):to?vec3(.95,.97,1.):vec3(1.,.08,.03);float f=k.z>2.5?smoothstep(.40,.48,abs(fract(AG*.8+k.w*.37)-.5))*1.6+.1:1.;c=vec4(h,(to?.42:.32)*f*min(1.,PX*z/D));}`;
/* a permission's light: from the sky to the street it stands on. k: how lit, how sure (2 is a searchlight), how hot, how far it still has to fall; t: where its top leans */
const BV = `#version 300 es
precision highp float;layout(location=0) in vec2 a;layout(location=2) in vec4 r;layout(location=1) in vec4 k;layout(location=3) in vec2 t;uniform vec2 PZ;uniform float W;` + CAM + `out vec2 q;out vec4 c;
void main(){float hi=k.w*2600.;vec4 f=pr(vec3(r.x,r.y+hi,r.z)),u=pr(vec3(r.x+t.x,r.y+hi+r.w,r.z+t.y));vec2 A=f.xy/f.w/PZ,B=u.xy/u.w/PZ,d=B-A;float l=max(length(d),.001);d/=l;vec2 n=vec2(-d.y,d.x);bool S=k.y>1.5;float w=S?W*(.5+a.y*3.6):W*(1.+k.z*1.3);vec2 at=mix(A-d*(S?0.:w),B,a.y)+n*(a.x*2.-1.)*w;q=vec2(a.x*2.-1.,S?a.y:(a.y*(l+w)-w)/l);c=k;gl_Position=vec4(at*PZ,f.z/f.w,1.);}`;
const BF = `#version 300 es
precision highp float;in vec2 q;in vec4 c;uniform float N;out vec4 o;void main(){float x=abs(q.x),y=clamp(q.y,0.,1.);if(c.y>1.5){o=vec4(vec3(.72,.86,1.)*exp(-x*x*3.4)*pow(1.-y,1.7)*c.x*.10,1.);return;}float up=pow(1.-y,1.25);float core=exp(-x*x*150.)*1.5+exp(-x*x*9.)*.10;float foot=exp(-(q.y*q.y*5200.+x*x*9.))*1.9;vec3 h=mix(vec3(.05,.07,.10),mix(vec3(1.,.86,.62),vec3(1.,.50,.18),smoothstep(0.,.6,x)+y*.35),c.y);o=vec4(h*(core*up*smoothstep(-.02,.0,q.y)*N+foot)*c.x*(.24+c.z*2.8),1.);}`;
/* the place's name on a roof: R the letters, G their edge, B the iron that holds them */
const SV = `#version 300 es
precision highp float;layout(location=0) in vec2 a;uniform vec4 SG;uniform vec2 SH;` + CAM + `out vec2 q;void main(){q=vec2(a.x,1.-a.y);gl_Position=pr(vec3(SG.x+(a.x-.5)*SH.x,SG.y+a.y*SH.y,SG.z));}`;
const SF = `#version 300 es
precision highp float;in vec2 q;uniform sampler2D F;uniform float LT,AG;uniform vec3 SC;out vec4 o;void main(){vec3 t=texture(F,q).rgb;float a=max(t.r,max(t.g,t.b*.9));if(a<.04)discard;vec3 off=vec3(.0020,.0032,.0070)*t.r+vec3(.0036,.0054,.0110)*t.g+vec3(.0014,.0022,.0046)*t.b;vec3 lit=(mix(vec3(1.,.86,.62),SC,.42)*t.r*.50+SC*t.g*.95)*LT;o=vec4(off*(1.-LT*.7)+lit+SC*.05*t.b*LT,1.);}`;
/* a firework: every spark flies the way it was thrown, slowed by the air, and falls */
const FV = `#version 300 es
precision highp float;layout(location=0) in vec2 a;layout(location=1) in vec4 v;layout(location=2) in vec4 r;layout(location=3) in vec4 k;uniform vec2 PZ;uniform float AG,W;` + CAM + `out vec2 q;out vec3 c;
vec3 at(float t){float e=(1.-exp(-1.9*t))/1.9;return r.xyz+v.xyz*v.w*e+vec3(0.,-9.*t*t,0.);}
void main(){float t=AG-r.w,L=k.w,x0=clamp(t/L,0.,1.);if(t<0.||t>L){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 f=pr(at(max(0.,t-.05-.16*x0))),g=pr(at(t));vec2 A=f.xy/f.w/PZ,B=g.xy/g.w/PZ,d=B-A;float l=max(length(d),.001);d/=l;vec2 n=vec2(-d.y,d.x),p=mix(A-d*W,B+d*W,a.y)+n*(a.x*2.-1.)*W;q=vec2(a.x*2.-1.,a.y);float x=t/L;c=mix(vec3(1.,.96,.90),k.rgb,smoothstep(.02,.16,x))*pow(1.-x,1.5)*(1.5+5.*exp(-t*9.));c*=.7+.3*step(.5,fract(t*13.+v.x*7.));gl_Position=vec4(p*PZ,g.z/g.w,1.);}`;
const FF = `#version 300 es
precision highp float;in vec2 q;in vec3 c;out vec4 o;void main(){float x=abs(q.x);o=vec4(c*(exp(-x*x*14.)*.9+exp(-x*x*3.)*.12)*smoothstep(0.,.45,q.y),1.);}`;
/* the drones: each leaves the river when its turn comes, and is one point of the picture they make. DC: the picture's middle and how it's turned; DT: since they left, and until they go */
const DV = `#version 300 es
precision highp float;layout(location=0) in vec4 a;layout(location=1) in vec3 b;layout(location=2) in vec3 k;uniform vec4 DC;uniform vec2 DT;uniform float AG,PX,DS;` + CAM + `out vec4 c;out float D;
void main(){float t=clamp((DT.x-a.w)/1.15,0.,1.),e=t*t*t*(t*(t*6.-15.)+10.),g=clamp((DT.y-a.w*.5)/1.3,0.,1.);g=g*g*g;float co=cos(DC.w),si=sin(DC.w);vec3 to=DC.xyz+vec3(b.x*co-b.z*si,b.y,b.x*si+b.z*co),p=mix(a.xyz,to,e);float u=e*(1.-e)*4.;p+=vec3(sin(e*5.+a.w*31.)*46.,70.,cos(e*5.+a.w*31.)*46.)*u;p+=vec3(sin(AG*1.1+a.w*61.),sin(AG*1.7+a.w*83.),0.)*.55*e;p+=normalize(to-DC.xyz+vec3(.01,60.,0.))*g*700.;gl_Position=pr(p);D=max(gl_Position.w,1.);float s=DS/D*(.62+.38*e);gl_PointSize=clamp(s,1.4,mix(6.,26.,e*e)*PX);float in_=smoothstep(0.,.10,t)*(1.-g);c=vec4(mix(vec3(.75,.88,1.),k,smoothstep(.72,1.,t)),in_*(1.15+1.4*exp(-max(DT.x-a.w-1.15,0.)*5.)*step(1.,t))*min(1.,s*.7));if(in_<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
/* what is behind it all: the sky, its cloud and its moon, the hills, the streets seen from above, and the water before anything is in it */
const KF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec4 V;uniform mat3 M;uniform vec3 CA;uniform float AG,GP,T[64],HL,WD,SE;uniform sampler2D MP;uniform vec4 RG[8];uniform int RN;` + HASH + MOON + `
float ridge(float a,float f,float s){float x=a*f+s,h=0.,m=.5;for(int i=0;i<5;i++){float n=1.-abs(vn(vec2(x,s))*2.-1.);h+=n*n*m;x=x*2.07+3.7;m*=.48;}return h;}
float tops(float a,float z){float s=SE*7.+z*13.;return WD>.5?(.045+.300*smoothstep(.34,.58,vn(vec2(a*2.1+s,z*3.1)))*(.62+.62*vn(vec2(a*.8+s,9.)))+.055*ridge(a,6.,s))*(1.-.30*z):(ridge(a,3.4+z*2.3,s)*(.300-.080*z)-.020)*HL*(1.-.55*smoothstep(.5,1.5,abs(a)));}
void main(){vec2 p=(v*2.-1.-V.xy)*V.zw;vec3 d=normalize(M*vec3(p,-1.));vec3 c;float up=max(d.y,0.);
if(d.y>-.0005){float side=exp(-d.x*d.x*2.4),mo=1.-dot(d,MO);c=mix(vec3(.00010,.00026,.00100),vec3(.0011,.0027,.0078),exp(-up*6.));c+=vec3(.056,.0335,.0120)*GP*exp(-up*10.5)*side+vec3(.0050,.0046,.0060)*GP*exp(-up*3.)*side;
float me=max(fwidth(mo),.000002);c+=vec3(.55,.62,.78)*smoothstep(.000056+me,.000056-me,mo)*(.62+.38*fb(d.xy*420.))*.86+vec3(.030,.050,.100)*(exp(-mo*900.)*.55+exp(-mo*60.)*.10);
vec2 g=d.xz/(abs(d.y)+.35)*170.,i=floor(g);float s=h2(i);if(s>.980){vec2 f=fract(g)-.5-(vec2(h2(i+3.1),h2(i+9.7))-.5)*.6;c+=mix(vec3(.5,.66,1.),vec3(1.,.82,.6),h2(i+1.7))*exp(-dot(f,f)*110.)*(s-.980)*(14.+22.*WD)*(1.-GP*.75*(1.-WD))*smoothstep(.03,.2,up);}
if(up>.004){vec2 q=CA.xz*.00042+d.xz/(up+.045)*.72+vec2(AG*.006,0.);float n=fb(q*1.25+SE),k=smoothstep(.50+.10*WD,.90,n)*smoothstep(.004,.09,up);c=mix(c,vec3(.0014,.0026,.0062)+vec3(.050,.0300,.0135)*GP*exp(-up*5.6)*side*(1.25-n*.8)*(1.-WD*.7)+vec3(.020,.032,.062)*exp(-mo*46.)*.6,k*.86);}
if(HL>0.){float a=atan(d.x,-d.z),e=d.y/length(d.xz);for(int j=0;j<3;j++){float z=float(j),h=tops(a,z);if(e<h){float b=.008,q=tops(a+b,z)-tops(a-b,z),y=e/max(h,.001),r=fb(mix(vec2(a*46.,e*92.),vec2(a*74.,e*13.),WD)+z*7.),l=clamp(.42+.10*WD-q*7.*(1.2-y*.6)+(r-.5)*(1.1+.5*WD),0.,1.),sn=smoothstep(.42+.30*WD,.72+.26*WD,y*.75+r*.42)*step(.10,HL*WD+HL-.35);vec3 m=mix(vec3(.0014,.0024,.0052),mix(mix(vec3(.0040,.0066,.0130),vec3(.0190,.0245,.0370),WD),vec3(.046,.060,.092),sn),l*l);m=mix(m,mix(vec3(.0009,.0020,.0055),vec3(.020,.0105,.0066),GP*(1.-WD*.6)*exp(-e*16.)),.62-.20*z);c=m;}}}
}else{float t=-CA.y/d.y;vec3 w=CA+d*t;if(w.z>0.){c=vec3(.0002,.0006,.0017);}
else{vec2 m=vec2(w.x/5400.+.5,-w.z/2700.);vec2 z=texture(MP,clamp(m,.002,.998)).rg*vec2(64.,4.);float on=T[int(z.x+.5)]-z.y,pw=on<0.||m.x<0.||m.x>1.||m.y>1.?0.:1.;vec2 r=abs(fract(vec2(w.x/96.,w.z/76.)+.5)-.5)*vec2(96.,76.);float ro=max(smoothstep(10.,7.,r.x),smoothstep(9.,6.,r.y))*(1.-WD);float fw=clamp(t/2600.,0.,1.);ro=mix(ro,.26*(1.-WD),fw*fw);
c=mix(vec3(.0005,.0010,.0024),vec3(.0016,.0030,.0040)*(.6+.8*fb(w.xz*.02)),WD)+vec3(.0004,.0006,.0012)*ro+vec3(1.,.54,.22)*ro*.060*pw*(1.+2.*exp(-max(on,0.)*3.));for(int i=0;i<RN;i++){float e=distance(w.xz,RG[i].xy)-RG[i].z;c+=vec3(1.,.66,.34)*RG[i].w*exp(-e*e/900.)*.13;}
float f=1.-exp(-pow(t/4700.,1.45));c=mix(c,mix(vec3(.0006,.0014,.0038),vec3(.0170,.0108,.0062),GP),f);}}
o=vec4(c,1.);}`;
/* the river: each ripple sends the look back up into the picture just drawn */
const WF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D F;uniform vec4 V,K;uniform mat3 M;uniform vec3 CA;uniform float AG,GP;` + HASH + `
vec2 rip(vec2 p,float D){vec2 e=vec2(.9,0.);float k=1./(1.+D*.0011);vec2 a=p*vec2(.030,.085)+vec2(AG*.10,AG*.34),b=p*vec2(.11,.23)-vec2(AG*.21,AG*.13);
float x=vn(a+e.xy)-vn(a-e.xy)+.55*(vn(b+e.xy)-vn(b-e.xy)),y=vn(a+e.yx)-vn(a-e.yx)+.55*(vn(b+e.yx)-vn(b-e.yx));return vec2(x*.022,y*.062)*k;}
void main(){vec2 p=(v*2.-1.-V.xy)*V.zw;vec3 d=normalize(M*vec3(p,-1.));vec3 c=texture(F,min(v*K.xy,K.zw)).rgb;/* one broken pixel is one dark pixel, and doesn't reach the glow */if(!(c.r+c.g+c.b<6e4))c=vec3(0.);if(d.y<-.0004){float t=-CA.y/d.y;vec3 w=CA+d*t;if(w.z>0.){vec2 n=rip(w.xz,t);vec3 s=vec3(0.);float W=0.,j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5;
for(int i=0;i<8;i++){float a=(float(i)+j-3.5)/3.5;vec3 nn=normalize(vec3(n.x*(1.+a*.4),1.,n.y+a*.026)),r=reflect(d,nn);r.y=abs(r.y)+.0008;float L=(w.z+70.)/max(-r.z,.12);vec3 q=transpose(M)*(w+r*L-CA);vec2 u=(q.xy/-q.z/V.zw+V.xy)*.5+.5;float k=exp(-a*a*1.1)*smoothstep(1.06,.90,u.y);s+=min(texture(F,clamp(u,vec2(.001),vec2(.999))*K.xy).rgb,vec3(3.))*k;W+=k;}
float fr=.10+.90*pow(max(0.,1.-max(-d.y,0.)),6.);s/=max(W,.35);s=mix(vec3(dot(s,vec3(.21,.72,.07))),s,1.25);c=c*.5+max(s,0.)*vec3(.86,.93,1.)*fr*1.45+vec3(.0002,.0006,.0016);c*=1.-.35*smoothstep(300.,30.,t);}}o=vec4(c,1.);}`;
/* a small copy for the glow */
const XF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D F;uniform vec2 S;uniform vec4 K;void main(){vec2 q=v*K.xy;vec3 r=vec3(0.);for(int i=0;i<4;i++)r+=min(texture(F,min(q+S*vec2(i<2?-1.:1.,(i&1)==0?-1.:1.),K.zw)).rgb,vec3(14.));o=vec4(r*.25,1.);}`;
/* developed on the Earth's film (AgX), harder; darker where the words stand; blurred along the way it moves (MB aside, ZB inward); and cloud across the lens */
const DF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D F,B;uniform float EV,FA,SD,AS,ZB;uniform vec4 Q,K;uniform vec3 TT,C;uniform vec2 MB;` + CLOUD + `
vec3 agx(vec3 c){const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104),n=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
c=m*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;float l=max(0.,dot(c,vec3(.2126,.7152,.0722)));c=pow(max(c,0.),vec3(1.34));l=pow(l,1.34);c=l+1.34*(c-l);return clamp(n*c,0.,1.);}
void main(){vec3 c;if(dot(MB,MB)<4e-7&&ZB<.002)c=texture(F,min(v*K.xy,K.zw)).rgb;else{c=vec3(0.);float j=h2(gl_FragCoord.xy+SD*1.7)-.5;vec2 b=MB+(v-vec2(.5,.52))*ZB;for(int i=0;i<9;i++)c+=texture(F,clamp((v+b*((float(i)+j)/8.-.5))*K.xy,vec2(0.),K.zw)).rgb;c/=9.;}c+=texture(B,v).rgb*.125;
if(C.x>0.)c=cloud(c,v,AS,C);
c=agx(c*exp2(EV));float s=Q.x*(1.-smoothstep(Q.y,Q.z,mix(v.x,1.-v.y,Q.w)));c*=1.-s;c*=1.-TT.x*smoothstep(TT.y,TT.z,1.-v.y);vec2 e=(v-.5)*vec2(1.,.8);c*=1.-dot(e,e)*.62;c+=(h2(gl_FragCoord.xy+SD)-.5)*.011;o=vec4(c*FA,1.);}`;
export const QV = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
export const COPY = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D F;uniform vec4 K;void main(){o=vec4(texture(F,min(v*K.xy,K.zw)).rgb,1.);}`;

/** Where what everybody pictures stands. */
const MX = 268, MZ = -455, SPOT = (m?: string): [number, number] => (m === "clock" ? [206, -78] : [MX, MZ]);
const D2R = Math.PI / 180, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = (x: number) => 1 - (1 - clamp(x)) ** 4, mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** One permission in the city: where its part of it is, and how it stands. */
type Part = { id: string; sure: number; x: number; z: number; t: number; k: number; hot: number; fall: number; due: number };
type Shot = { eye: V3; at: V3; fov: number };
/** A picture the drones can make: points across and up (-1 to 1), and their colour. */
export type Dots = [number, number, number, number, number][];

/** What the drones make of a picture: one of them for each part of it that isn't empty, in its colour. */
export function dotsOf(pic: CanvasImageSource, across = 46): Dots {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!, D: Dots = [], lin = (v: number) => (v / 255) ** 2.2; c.width = c.height = across; g.imageSmoothingQuality = "high"; g.drawImage(pic, 0, 0, across, across); const d = g.getImageData(0, 0, across, across).data;
  for (let y = 0; y < across; y++) for (let x = 0; x < across; x++) { const i = (y * across + x) * 4; if (d[i + 3] < 120) continue; const m = Math.max(d[i], d[i + 1], d[i + 2], 1), up = (56 + .78 * m) / m, of = (v: number) => lin(Math.min(255, Math.max(0, m + (v - m) * 1.22) * up)); /* a lamp gives light, so what is dark on paper is only dimmer here */ D.push([(x + .5) / across * 2 - 1, 1 - (y + .5) / across * 2, of(d[i]) * 1.1, of(d[i + 1]) * 1.1, of(d[i + 2]) * 1.1]); } return D;
}

export class City {
  /** It is what's on the screen. */
  on = false;
  parts: Part[] = []; private host: Host; private vo: Record<string, WebGLVertexArrayObject> = {}; private n: Record<string, number> = {}; private bufs: Record<string, WebGLBuffer> = {}; private box = new Float32Array(0); private lampAt = new Float32Array(0); private tree = new Float32Array(0); private map: WebGLTexture; private sign: WebGLTexture; private aspect = 4; private roof = 96; private ms: { f: WebGLFramebuffer; c: WebGLRenderbuffer; d: WebGLRenderbuffer; w: number; h: number } | null = null; private river: Pic | null = null; private back: Pic | null = null;
  private T = new Float32Array(64).fill(-9); private EQ = new Float32Array(16).fill(.5); private age = 0; private rings: { x: number; z: number; r: number; a: number }[] = []; private power = 0; private lift = 0; private bump = 0; private signOn = -1; private signDue = -1; private works: number[] = []; private flash: [number, number][] = []; private name = ""; private kind: Kind = { tall: 200, low: 16, core: 1, neon: .3, hills: 0, wild: false }; private se = 0; private hot = ""; private apart = 0; private stands = new Float32Array(0); private fly = { t: -1, gone: -1, w: 0 }; private hue: V3 = [1, .46, .14];
  private shot: Shot = { eye: [0, 60, 900], at: [0, 70, -300], fov: 46 }; private way: { a: Shot; b: Shot; t: number; s: number; e: (k: number) => number } | null = null; private was: { f: V3; c: V3 } | null = null; private mb: [number, number] = [0, 0]; private zb = 0;
  /** How far somebody has dragged the view round and up, in radians, and where that is on its way to. */
  yaw = 0; tilt = 0; private sway = [0, 0];
  /** Cloud across the lens: how much of it, how far through, and which. */
  cloud: V3 = [0, 0, 0];
  /** Where the middle of the picture stands beside the words, how much of the width is the city's, and the canvas's shape. */
  ox = 0; oy = 0; room = 1; as = 1.6; /** Where that middle is on its way to, when the words around it move. */ aim: [number, number] | null = null;
  /** Somebody's place is being listened to: with the power out, how loud it is there is how far up every building glows. */
  listening = false; private li = 0;
  /** Less motion: it stands lit, and nothing moves. */
  calm = false;
  /** Called when one of them lands: which, of how many, and where on the canvas. */
  onland: (i: number, n: number, x: number, y: number) => void = () => undefined;
  static programs(h: Host): void { h.make("house", HV, HF); h.make("tree", TV, TF); h.make("lamp", LV, LF); h.make("car", RV, LF); h.make("shaft", BV, BF); h.make("sign", SV, SF); h.make("work", FV, FF); h.make("drone", DV, LF); h.make("night", QV, KF); h.make("river", QV, WF); h.make("small", QV, XF); h.make("film", QV, DF); }

  constructor(host: Host) {
    this.host = host; const gl = host.gl, buf = (d: Float32Array | null) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); if (d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    const at = (i: number, k: number, stride: number, o: number, each = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, stride, o); gl.vertexAttribDivisor(i, each); };
    // a box without a floor or a back: three walls and a roof
    const F: number[] = []; for (const [n, q] of [[[0, 0, 1], [[-.5, 0, .5], [.5, 0, .5], [.5, 1, .5], [-.5, 1, .5]]], [[1, 0, 0], [[.5, 0, .5], [.5, 0, -.5], [.5, 1, -.5], [.5, 1, .5]]], [[-1, 0, 0], [[-.5, 0, -.5], [-.5, 0, .5], [-.5, 1, .5], [-.5, 1, -.5]]], [[0, 1, 0], [[-.5, 1, .5], [.5, 1, .5], [.5, 1, -.5], [-.5, 1, -.5]]]] as [number[], number[][]][]) for (const i of [0, 1, 2, 0, 2, 3]) F.push(...q[i], ...n);
    const P: number[] = []; for (const [y0, y1, r] of [[.10, .52, 1], [.36, .76, .74], [.60, 1, .48]]) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, b = (i + 1) / 6 * Math.PI * 2; P.push(Math.cos(a) * r, y0, Math.sin(a) * r, 0, Math.cos(b) * r, y0, Math.sin(b) * r, 0, 0, y1, 0, 0); }
    const cube = buf(new Float32Array(F)), pine = buf(new Float32Array(P)), quad = buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])), vao = (n: string) => { const v = (this.vo[n] = gl.createVertexArray()!); gl.bindVertexArray(v); };
    vao("house"); gl.bindBuffer(gl.ARRAY_BUFFER, cube); at(0, 3, 24, 0); at(1, 3, 24, 12); this.bufs.house = buf(null); at(2, 4, 40, 0, 1); at(3, 4, 40, 16, 1); at(4, 2, 40, 32, 1);
    vao("tree"); gl.bindBuffer(gl.ARRAY_BUFFER, pine); at(0, 4, 16, 0); this.bufs.tree = buf(null); at(2, 4, 32, 0, 1); at(3, 4, 32, 16, 1);
    vao("lamp"); this.bufs.lamp = buf(null); at(0, 3, 36, 0); at(1, 4, 36, 12); at(2, 2, 36, 28);
    vao("car"); this.bufs.car = buf(null); at(0, 4, 32, 0); at(1, 4, 32, 16);
    vao("shaft"); gl.bindBuffer(gl.ARRAY_BUFFER, quad); at(0, 2, 8, 0); this.bufs.shaft = buf(null); at(2, 4, 40, 0, 1); at(1, 4, 40, 16, 1); at(3, 2, 40, 32, 1);
    vao("sign"); gl.bindBuffer(gl.ARRAY_BUFFER, quad); at(0, 2, 8, 0);
    vao("work"); gl.bindBuffer(gl.ARRAY_BUFFER, quad); at(0, 2, 8, 0); this.bufs.work = buf(null); at(1, 4, 48, 0, 1); at(2, 4, 48, 16, 1); at(3, 4, 48, 32, 1);
    vao("drone"); this.bufs.drone = buf(null); at(0, 4, 40, 0); at(1, 3, 40, 16); at(2, 3, 40, 28);
    gl.bindVertexArray(null); this.map = gl.createTexture()!; this.sign = gl.createTexture()!;
  }

  /* ---- the place */
  /** Builds it: which place (its name makes it this one and no other), what its sign says, and how such a place is built. */
  build(name: string, sign: string, kind: Kind): void {
    if (this.name === `${name}|${sign}`) return; this.name = `${name}|${sign}`; this.kind = kind; let s = 7; for (const c of name) s = (s * 31 + c.codePointAt(0)!) % 2147483647; s = s || 1; this.se = (s % 997) / 97; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, B: number[][] = [], L: number[] = [], W: number[] = [], wild = kind.wild, [mx, mz] = SPOT(kind.mark), H = (this.roof = wild ? 15 : clamp(kind.tall * .44, 22, 92));
    const cores: [number, number, number, number, number][] = [[190 + (rnd() - .5) * 160, -540, 520, 380, 1], [-1120 + rnd() * 300, -700, 360, 330, .55 + rnd() * .25], [1260 + rnd() * 260, -640, 380, 330, .5 + rnd() * .3]], tall = (x: number, z: number) => cores.reduce((a, [cx, cz, sx, sz, k]) => a + k * Math.exp(-(((x - cx) / sx) ** 2) - (((z - cz) / sz) ** 2)), 0);
    const put = (x: number, z: number, w: number, d: number, y: number, h: number, sd: number, ty: number) => B.push([x, z, w, d, y, h, sd, ty, 0, 0]), blink = (x: number, y: number, z: number) => L.push(x, y, z, 2, 2.1, .9, rnd(), 0, 0);
    if (!wild) for (let i = -28; i <= 28; i++) for (let j = 0; j < 34; j++) {   // one block, between streets
      const bx = i * 96 + 48, bz = -18 - j * 76 - 38, w0 = 76, d0 = 58, cut = rnd() < .3 ? 1 : rnd() < .6 ? 2 : 3, row = rnd() < .35 ? 2 : 1; if (rnd() < .035 || j > 24 && rnd() < .5) continue;
      for (let a = 0; a < cut; a++) for (let b = 0; b < row; b++) {
        const w = w0 / cut - 3, d = d0 / row - 3, x = bx - w0 / 2 + (a + .5) * (w0 / cut), z = bz - d0 / 2 + (b + .5) * (d0 / row), c = tall(x, z) * kind.core, sd = rnd(), front = clamp((-z - 10) / 230), stage = Math.abs(x) < 230 && z > -326; let h = kind.low * (.55 + rnd() * 1.15) + c * kind.tall * (.16 + 1.0 * rnd() ** 2.1) * (.28 + .72 * front); if (stage) h = Math.min(h, H * (.30 + rnd() * .34)); else if (kind.mark === "clock" && x > 48 && x < 262 && z > -122) continue; else if (kind.mark && Math.hypot(x - mx, z - mz) < (kind.mark === "rocket" ? 96 : 78)) continue; else if (kind.mark && Math.abs(x - mx) < 70 && z > mz) h = Math.min(h, 24 + rnd() * 14); else if (z < -380 && Math.abs(x) < 222 + (-z - 380) * .22) h = Math.min(h, H * (.55 + rnd() * .4) + (-z - 380) * .05);
        const ty = h > 62 ? (rnd() < .74 ? 0 : 1) : rnd() < .24 ? 0 : 1;
        if (h > 104 && rnd() < .66) { const p = .26 + rnd() * .26, q = .72 + rnd() * .14; put(x, z, w, d, 0, h * p, sd, ty); const m = h * (.42 + rnd() * .16); put(x, z, w * q, d * q, h * p, m, sd, ty); const r = q * (.58 + rnd() * .22), top = h * p + m, h3 = Math.max(8, h * 1.02 - top); put(x, z, w * r, d * r, top, h3, sd, ty); if (rnd() < .55) { const y = h * (.12 + rnd() * .20); put(x, z, 2.2, 2.2, top + h3, y, sd, 2); blink(x, top + h3 + y, z); } }
        else { put(x, z, w, d, 0, h, sd, ty); if (h > 26 && rnd() < .6) put(x + (rnd() - .5) * w * .4, z, w * (.2 + rnd() * .2), d * .34, h, 3 + rnd() * 5, sd, 2); if (h > 128) blink(x, h + 3, z); }
      }
    }
    else for (let i = 0; i < 230; i++) {   // cabins and tents among the pines
      const r = rnd() ** .8, x = (rnd() - .5) * 2900, z = -26 - r * 760, w = 9 + rnd() * 9, h = 4.4 + rnd() * 3.6; if (Math.abs(x) < 190 && z > -330) continue; put(x, z, w, w * .8, this.rise(x, z), h, rnd(), 1); if (rnd() < .5) L.push(x + w, this.rise(x, z) + 1.4, z + w, 4, 4.4, .95, -1, 0, 0);
    }
    this.marks(kind.mark, put, L); put(0, -352, wild ? 210 : 300, 52, 0, H, .437, wild ? 1 : 0); if (!wild) { put(0, -352, 268, 40, H, 5, .437, 2); put(0, -2.2, 5600, 4.4, -2, 4.4, .9, 2); }
    if (wild) for (let i = 0; i < 2900; i++) { const x = (rnd() - .5) * 3400, z = -14 - rnd() ** 1.5 * 1500; if (Math.abs(x) < 170 && z > -330 || Math.abs(x) < 125 && z > -400) continue; W.push(x, this.rise(x, z) - 1, z, 15 + rnd() * 24, 0, 0, 0, rnd() * 6.28); }
    if (!wild) for (let i = -100; i <= 100; i++) L.push(i * 26, 6.5, -4, 3, 2.7, .62, -1, 0, 0); else for (let i = -30; i <= 30; i++) L.push(i * 34 + rnd() * 14, 1.8, -8 - rnd() * 8, 4, 2.4, .7, -1, 0, 0);   // along the water
    if (!wild) { for (let i = -28; i <= 28; i++) for (let j = 0; j < 68; j++) L.push(i * 96 + (j % 2 ? 8 : -8), 8, -22 - j * 38, 0, 1.9, .36, -1, 0, 0); for (let j = 1; j < 34; j++) for (let i = -54; i <= 54; i++) L.push(i * 48 + 20, 8, -18 - j * 76 + (i % 2 ? 7 : -7), 0, 1.7, .30, -1, 0, 0); }
    const gl = this.host.gl, C: number[] = [], car = (x: number, y: number, z: number, o: number, v: number, l: number, ty: number, c: number) => C.push(x, y, z, o, v, l, ty, c); if (!wild) { for (let i = 0; i < 150; i++) { const to = i % 2; car(0, 1.6, to ? -9 : -13, rnd() * 5200, (to ? 1 : -1) * (15 + rnd() * 9), 5200, 0, to ? 0 : 1); } for (let i = 0; i < 760; i++) { const to = i % 2, r = Math.floor(rnd() * 41) - 20; car(r * 96 + (to ? 3.4 : -3.4), 1.6, 0, rnd() * 2600, (to ? -1 : 1) * (11 + rnd() * 9), 2600, 1, 0); } }
    for (const [z, o, v, k] of [[96, 1900, 6.5, 15], [210, 3400, -5, 11], [330, 800, 4.2, 8]]) { if (wild && k > 8) continue; for (let i = 0; i < k; i++) { car(0, 3.2, z, o + i * 2.6, v, 5200, 2, 0); if (i > 2 && i < k - 3) car(0, 6, z, o + i * 2.6, v, 5200, 2, 1); } car(0, 9, z, o + k * 1.4, v, 5200, 2, 2); }
    for (const [y, z, o, v] of [[760, -2600, 900, 62], [1150, -4200, 5200, -74]]) for (let i = 0; i < 3; i++) car(0, y, z, o + i * 16, v, 9000, 3, i);
    B.sort((a, b) => b[1] - a[1]); this.box = new Float32Array(B.flat()); this.lampAt = new Float32Array(L); this.tree = new Float32Array(W); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs.car); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(C), gl.STATIC_DRAW); this.n = { ...this.n, house: B.length, lamp: L.length / 9, car: C.length / 8, tree: W.length / 8 }; this.letters(sign); this.share();
  }
  /** Beside the name, on the side away from the words. */
  private marks(id: Kind["mark"], put: (x: number, z: number, w: number, d: number, y: number, h: number, sd: number, ty: number) => void, L: number[]): void {
    this.pad = id === "rocket" ? 0 : -1; if (!id) return; const [x, z] = SPOT(id), lamp = (a: number, y: number, b: number, c: number, s: number, k: number, blink = -1) => L.push(a, y, b, c, s, k, blink, 0, 0);
    if (id === "iron" || id === "red") { const top = id === "iron" ? 300 : 318, sd = id === "iron" ? 2.02 : 2.2, half = (y: number) => 5 + 57 * Math.exp(-y / 74), n = 26; for (let i = 0; i < n; i++) { const y = i / n * top, h = top / n + .4, w = half(y + h / 2), leg = Math.max(5, 25 * Math.exp(-y / 118)); if (w - leg > 4) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(x + a * (w - leg / 2), z + b * (w - leg / 2), leg, leg, y, h, sd, 2); else put(x, z, w * 2, w * 2, y, h, sd, 2); } for (const [y, w] of [[57, 76], [115, 44], [276, 17]]) put(x, z, w, w, y, 5, sd, 2); put(x, z, 2.4, 2.4, top, 30, sd, 2); lamp(x, top + 31, z, 3, 6, 1.6); }
    if (id === "clock") { const S = 1.62, at = (w: number, y: number, h: number) => put(x, z, w * S, w * S, y * S, h * S, 2.02, 2); at(15, 0, 60); at(18, 60, 17); at(13, 77, 7); at(9.5, 84, 5); at(6, 89, 6); at(2.4, 95, 13); lamp(x, 68.5 * S, z + 9.6 * S, 0, 23, 1.7); lamp(x - 9.6 * S, 68.5 * S, z, 0, 15, .8); put(x - 78, z - 8, 118, 26, 0, 30, 2.02, 2); for (let i = 0; i < 5; i++) put(x - 128 + i * 25, z + 4, 5, 5, 30, 11, 2.02, 2); }
    if (id === "steps") { for (const [w, y, h] of [[74, 0, 62], [52, 62, 60], [40, 122, 150], [30, 272, 46], [17, 318, 26]]) put(x, z, w, w * .74, y, h, .61, 0); put(x, z, 5, 5, 344, 62, .61, 2); lamp(x, 408, z, 2, 2.4, 1, .3); }
    if (id === "needle") { let y = 0; for (let i = 0; i < 13; i++) { const h = 74 - i * 3.4, w = 62 * (1 - i / 13.6) ** 1.15; put(x + (i % 3 - 1) * w * .10, z, w, w * .82, y, h, .61, 0); y += h; } put(x, z, 2.6, 2.6, y, 88, .61, 2); lamp(x, y + 88, z, 2, 2.4, 1, .1); }
    if (id === "rocket") { const s = 2.7; put(x, z, 9, 9, 7, 58, s, 2); put(x, z, 9, 9, 65.6, 38, s, 2); put(x, z, 7, 7, 103.6, 5, s, 2); put(x, z, 4.6, 4.6, 108.6, 4, s, 2); put(x, z, 2, 2, 112.6, 3, s, 2); for (const a of [-1, 1]) { put(x + a * 7.6, z, 2.4, 6, 7, 13, s, 2); put(x + a * 6.6, z, 1.6, 5, 90, 7, s, 2); } put(x - 27, z, 11, 11, 0, 126, 2.5, 2); for (const y of [40, 78, 104]) put(x - 14, z, 16, 2.4, y, 2.4, 2.5, 2); put(x - 8, z, 62, 44, 0, 6, .4, 2); for (let i = 0; i < 9; i++) lamp(x - 21, 12 + i * 13.5, z + 6, i % 2 ? 0 : 1, 2.4, .8); for (const a of [-54, 40]) { put(x + a, z + 16, 1.6, 1.6, 0, 66, .4, 2); lamp(x + a, 67, z + 18, 1, 6, 1.6); } }
  }
  /** Three, two, one: how long since it left its pad; -1 where there is none. */
  private pad = -1; private gone = 0;
  get rocket(): boolean { return this.pad >= 0; }
  launch(): void { if (this.pad === 0) { this.pad = 1e-6; this.gone = 0; } }
  /** How high it is by now, in metres. */
  private get rise_(): number { const t = Math.max(0, this.pad - .7); return t * t * 15 + t ** 3 * 5.2; }
  /** How high the ground is in a park: a slope up from the water. */
  private rise(x: number, z: number): number { return Math.max(0, -z - 40) * .11 * (.8 + .4 * Math.sin(x * .004 + this.se)) + 3; }
  /** The name, as a sign maker would build it: letters, their edge, and the iron behind them. */
  private letters(text: string): void {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, cjk = /[\u3040-\u9fff\uac00-\ud7af]/.test(text), t = text.toUpperCase(), font = (s: number) => `800 ${s}px ${cjk ? '"PingFang SC","Noto Sans SC",' : ""}Inter,"Helvetica Neue",Arial,sans-serif`; g.font = font(200); const sp = cjk ? 26 : 20, w = [...t].reduce((a, x) => a + g.measureText(x).width + sp, -sp), W = Math.min(4096, Math.ceil(w + 90)), H = 300, k = Math.min(1, (W - 90) / w); c.width = W; c.height = H; this.aspect = W / H;
    g.globalCompositeOperation = "lighter"; g.strokeStyle = "#00f"; g.lineWidth = 3; for (let x = 20; x < W - 10; x += 46) { g.beginPath(); g.moveTo(x, H); g.lineTo(x, 66); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, H); g.lineTo(x + 46, 236); g.moveTo(x + 46, H); g.lineTo(x, 236); g.stroke(); g.lineWidth = 3; } for (const y of [236, 262]) { g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y); g.stroke(); }
    g.font = font(200 * k); g.textBaseline = "alphabetic"; let x = 45; for (const ch of t) { g.strokeStyle = "#0f0"; g.lineWidth = 15 * k; g.lineJoin = "round"; g.strokeText(ch, x, 222); g.globalCompositeOperation = "source-over"; g.fillStyle = "#f00"; g.fillText(ch, x, 222); g.globalCompositeOperation = "lighter"; x += g.measureText(ch).width + sp * k; }
    const gl = this.host.gl; gl.bindTexture(gl.TEXTURE_2D, this.sign); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  /** How big the sign is, in metres. */
  private get plate(): [number, number] { const h = Math.min(this.kind.wild ? 52 : 66, 292 / this.aspect); return [h * this.aspect, h]; }

  /* ---- what is to be lit */
  /** The permissions, in the order they'll be given: each gets its part of the city, the far ones first, and the last is the middle, under the name. */
  stand(list: { id: string; sure: boolean }[]): void {
    const k = Math.min(63, Math.max(1, list.length)), spots: [number, number][] = [], W = this.shots().wide, half = (W.eye[2] + 470) * Math.tan(W.fov * D2R / 2) * this.as, a0 = ((this.as < .8 ? -.96 : -.30) - this.ox) * half, a1 = (.95 - this.ox) * half, mid = (a0 + a1) / 2, reach = (a1 - a0) / 2; for (let i = 0; i < k; i++) { const r = k < 2 ? 0 : Math.sqrt((i + .15) / k), a = i * 2.39996 + .9; spots.push([mid + Math.cos(a) * r * reach, -470 + Math.sin(a) * r * 360]); } spots.sort((p, q) => Math.hypot(q[0], (q[1] + 400) * 1.6) - Math.hypot(p[0], (p[1] + 400) * 1.6)); spots[k - 1] = [0, -340];
    this.parts = list.slice(0, 63).map((p, i) => ({ id: p.id, sure: p.sure ? 1 : 0, x: spots[i][0], z: spots[i][1], t: -9, k: 0, hot: 0, fall: 1, due: -1 })); this.T.fill(-9); this.power = 0; this.signOn = -1; this.signDue = -1; this.rings = []; this.works = []; this.flash = []; this.n.work = 0; this.fly = { t: -1, gone: -1, w: 0 }; this.n.drone = 0; this.share();
  }
  /** Which part each building, lamp and street belongs to, and how long after its light it comes on: the power runs outward. */
  private share(): void {
    const P = this.parts, gl = this.host.gl, of = (x: number, z: number): [number, number, number] => { let b = 0, d = Infinity; for (let i = 0; i < P.length; i++) { const e = Math.hypot((x - P[i].x) * .72, z - P[i].z); if (e < d) { d = e; b = i; } } return [P.length ? b : 63, Math.min(1.1, d / 760), d]; }, up = (id: string, d: Float32Array) => { gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs[id]); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); };
    for (let i = 0; i < this.box.length; i += 10) { const [b, d] = of(this.box[i], this.box[i + 1]); this.box[i + 8] = b; this.box[i + 9] = d; } for (let i = 0; i < this.lampAt.length; i += 9) { const [b, d] = of(this.lampAt[i], this.lampAt[i + 2]); this.lampAt[i + 7] = b; this.lampAt[i + 8] = d; } for (let i = 0; i < this.tree.length; i += 8) { const [b, d, m] = of(this.tree[i], this.tree[i + 2]); this.tree[i + 4] = b; this.tree[i + 5] = d; this.tree[i + 6] = m / 190; }
    up("house", this.box); up("lamp", this.lampAt); up("tree", this.tree);
    const w = 57, h = 36, m = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const [b, d] = of(((i + .5) / w - .5) * 5400, -((j + .5) / h) * 2700), o = (j * w + i) * 4; m[o] = Math.round(b / 64 * 255); m[o + 1] = Math.round(d / 4 * 255); m[o + 3] = 255; } gl.bindTexture(gl.TEXTURE_2D, this.map); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, m); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  }
  /** The i-th is given, this many seconds from now. */
  give(i: number, at = 0): void { const p = this.parts[i]; if (p && p.due < 0 && p.t < 0) p.due = Math.max(.0001, at); }
  /** What hasn't landed waits. */
  hold(): void { for (const p of this.parts) if (p.due > .1) p.due = -1; this.signDue = -1; }
  /** The name on the roof comes on, this many seconds from now. */
  light(at = 0, hue: V3 = [1, .46, .14]): void { this.signDue = Math.max(.0001, at); this.hue = hue; }
  /** Taken back, as a calendar is turned back: its part of the city is dark again, and the name with it. */
  take(i: number): void { const p = this.parts[i]; if (!p || p.t < 0 && p.due < 0) return; p.t = -9; p.k = 0; p.fall = 1; p.due = -1; this.T[i] = -9; this.signOn = -1; this.signDue = -1; }
  /** It was never going to be: what is lit goes out. */
  dark(): void { for (const [i, p] of this.parts.entries()) { p.t = -9; p.k = 0; p.fall = 1; p.due = -1; this.T[i] = -9; } this.signOn = -1; this.signDue = -1; }
  get lit(): number { return this.parts.filter((p) => p.t >= 0).length; }
  get named(): boolean { return this.signOn >= 0; }
  /** A firework, up there: how big, what colour, how many seconds from now. */
  work(x: number, y: number, z: number, o: { r?: number; c?: V3; at?: number; n?: number; life?: number } = {}): void {
    const n = o.n ?? 260, [r, g, b] = o.c ?? [1, .62, .24], t = this.age + (o.at ?? 0); let s = Math.abs(Math.round(x * 7 + y * 13 + t * 977)) % 2147483646 + 1; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - u * u); this.works.push(Math.cos(a) * q, u, Math.sin(a) * q, (o.r ?? 150) * 1.9 * (i % 3 ? .90 + rnd() * .14 : .46 + rnd() * .16), x, y, z, t, r, g, b, (o.life ?? 2.3) * (.72 + rnd() * .4)); }
    if (this.works.length > 12 * 5200) this.works.splice(0, this.works.length - 12 * 5200); const gl = this.host.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs.work); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.works), gl.DYNAMIC_DRAW); this.n.work = this.works.length / 12; this.flash.push([t, .30]);
  }
  /** What comes out of the bottom of it: down, and along the ground while there is ground. */
  private fire(x: number, y: number, z: number, low: number, k: number): void { const t = this.age, W = this.works; for (let i = 0; i < 9; i++) { const a = (i / 9 + k) * 6.283, s = low ? 1 : .10 + .10 * ((i * 7 + k * 9) % 1); W.push(Math.cos(a) * s, low ? .06 : -1, Math.sin(a) * s * .6, low ? 150 + 90 * ((i * .37 + k) % 1) : 190, x, Math.max(3, y), z, t, 1, i % 3 ? .62 : .82, i % 3 ? .26 : .60, low ? 1.5 : .62); } if (W.length > 12 * 5200) W.splice(0, W.length - 12 * 5200); const gl = this.host.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs.work); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(W), gl.DYNAMIC_DRAW); this.n.work = W.length / 12; }
  /** The drones leave the river and make this picture over the city, this many metres wide. */
  draws(dots: Dots, wide = 330, at = 0): void {
    const n = dots.length; if (!n) return; let s = 31; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, d = new Float32Array(n * 10), w = wide / 2; const was = this.fly.t > 1 && this.fly.gone < 0 ? this.stands : null, m = was ? was.length / 3 : 0, up_ = this.aloft; dots.forEach(([x, y, r, g, b], i) => { const e = Math.hypot(x, y), j = Math.floor(i * m / n) * 3, from = was ? [up_[0] + was[j], up_[1] + was[j + 1], up_[2] + was[j + 2]] : [(i / n - .5) * 900 + (rnd() - .5) * 60, 4, 30 + rnd() * 90]; d.set([...from, at + (was ? rnd() * .35 : e * .55 + rnd() * .5), x * w, y * w, (rnd() - .5) * 5 + Math.sqrt(Math.max(0, 1 - e * e * .6)) * w * .16, r, g, b], i * 10); });
    const gl = this.host.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs.drone); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); this.n.drone = n; this.stands = new Float32Array(n * 3); for (let i = 0; i < n; i++) this.stands.set([d[i * 10 + 4], d[i * 10 + 5], d[i * 10 + 6]], i * 3); this.fly = { t: 0, gone: -1, w: wide };
  }
  /** They leave. */
  scatter(): void { if (this.fly.t >= 0 && this.fly.gone < 0) this.fly.gone = 0; }
  /** The one a finger is on in the list. */
  touch(id: string): void { this.hot = id; }
  /** Something hits: the picture shakes and brightens for a moment. */
  hit(k = 1): void { this.bump = Math.min(1, this.bump + .5 * k); this.lift = Math.min(1.2, this.lift + .6 * k); }
  /** What the music is doing, low to high: how far up each part of the skyline is bright. Nothing: it breathes by itself. */
  hear(bands: ArrayLike<number> | null): void { for (let i = 0; i < 16; i++) { const t = bands ? bands[i] : .50 + .20 * Math.sin(this.age * .9 + i * .8) * Math.sin(this.age * .37 + i * .33); this.EQ[i] += (t - this.EQ[i]) * (t > this.EQ[i] ? .55 : .14); } }

  /* ---- the camera */
  private get fov(): number { return this.as < .8 ? 52 : 44; }
  /** Far enough for the name to take this share of the room it has. */
  private away(share: number): number { return this.plate[0] / 2 / (share * Math.tan(this.fov * D2R / 2) * this.as * this.room); }
  /** Where the drones' picture hangs. */
  private get aloft(): V3 { return [0, this.roof + this.plate[1] + 92 + this.fly.w * .5, -300]; }
  shots(): Record<"far" | "wide" | "low" | "name" | "sky", Shot> {
    const y = this.roof + this.plate[1] * .5, f = this.fov, tall = this.as < .8, d = clamp(this.away(tall ? .80 : .46), 420, 1900), n = clamp(this.away(tall ? .92 : .70), 300, 1500), w = this.kind.wild, wide = this.fly.w || (tall ? 190 : 330), top = this.roof + this.plate[1] + 92 + wide, up = y + (tall ? 130 : 96), sky = Math.max((d - 326) * 1.10 + 90, (top - up) / (Math.tan((f + 8) * D2R / 2) * (tall ? .62 : .84)) - 326);
    return { far: { eye: [-240, 1900, d + 700], at: [0, 0, -340], fov: f + 10 }, wide: { eye: [-46, w ? 14 : 34, d - 326], at: [0, y * .82, -326], fov: f }, low: { eye: [110, w ? 9 : 13, (d - 326) * .82], at: [0, y * .92, -326], fov: f + 3 }, name: { eye: [-70, y * .52 + 12, n - 326], at: [0, y + 6, -326], fov: f }, sky: { eye: [40, w ? 12 : 30, sky], at: [0, up, -326], fov: f + 8 } };
  }
  /** Goes to a shot in this many seconds; `from`: out of another one. */
  goes(to: keyof ReturnType<City["shots"]>, secs: number, how: "in" | "out" | "both" = "both", from?: keyof ReturnType<City["shots"]>): void { const S = this.shots(); if (from) { this.shot = S[from]; this.was = null; } if (secs <= 0) { this.shot = S[to]; this.way = null; this.was = null; return; } this.way = { a: this.now(), b: S[to], t: 0, s: secs, e: how === "out" ? out : how === "in" ? (k) => clamp(k) ** 2.4 : soft }; }
  private now(): Shot { const w = this.way; if (!w) return this.shot; const k = w.e(w.t / w.s); return { eye: mix(w.a.eye, w.b.eye, k), at: mix(w.a.at, w.b.at, k), fov: w.a.fov + (w.b.fov - w.a.fov) * k }; }
  /** The canvas has another shape: the camera stands where it should for that one. */
  fit(where: keyof ReturnType<City["shots"]>): void { if (!this.way) this.shot = this.shots()[where]; }

  /* ---- a moment later */
  step(d: number): void {
    this.age += d; const n = this.parts.length, S = this.signDue >= 0; for (const [i, p] of this.parts.entries()) {
      if (p.due > 0) { p.due -= d; if (p.due < .11) p.fall = clamp(p.due / .11); if (p.due <= 0) { p.due = -1; p.t = 0; p.fall = 0; p.k = 1.6; this.rings.push({ x: p.x, z: p.z, r: 4, a: n > 12 ? .75 : 1.1 }); if (this.rings.length > 8) this.rings.shift(); this.bump = Math.min(1, this.bump + (n > 12 ? .16 : .32)); this.lift = Math.min(1, this.lift + (n > 12 ? .14 : .28)); const [x, y] = this.seen([p.x, 90, p.z]); this.onland(i, n, x, y); } } else if (p.t >= 0) { p.t += d; p.k += ((this.signOn >= 0 ? .0 : .34) - p.k) * Math.min(1, d * (this.signOn >= 0 ? 1.6 : 3)); }
      p.hot += ((p.id === this.hot ? 1 : 0) - p.hot) * Math.min(1, d * 9); this.T[i] = p.t >= 0 ? p.t : -9;
    }
    for (const r of this.rings) { r.r += d * (640 * Math.exp(-r.r / 700) + 90); r.a *= Math.exp(-d * 2.3); } this.rings = this.rings.filter((r) => r.a > .02); const k = n ? this.lit / n : 0; this.power += (k - this.power) * Math.min(1, d * 2.6); this.bump *= Math.exp(-d * 6); this.lift *= Math.exp(-d * 5); this.flash = this.flash.filter(([t, a]) => { if (this.age >= t) { this.lift = Math.min(1, this.lift + a); return false; } return true; });
    if (this.pad > 0) { const was = this.rise_; this.pad += d; const y = this.rise_; this.lift = Math.max(this.lift, .55 * Math.exp(-this.pad * .5)); this.bump = Math.max(this.bump, .62 * Math.exp(-this.pad * .42)); for (this.gone += d; this.gone > .022; this.gone -= .022) { const k = (this.age * 7919) % 1; this.fire(MX, 8 + (was + y) / 2, MZ, y < 26 ? 1 : 0, k); } if (y > 5200) this.pad = -1; }
    if (S) { this.signDue -= d; if (this.signDue <= 0) { this.signDue = -1; this.signOn = 0; this.hit(.8); } } else if (this.signOn >= 0) this.signOn += d; this.apart += ((this.fly.t >= 0 && this.fly.gone < 0 ? 1 : 0) - this.apart) * Math.min(1, d * 2.6); if (this.fly.t >= 0) { this.fly.t += d; if (this.fly.gone >= 0 && (this.fly.gone += d) > 3) { this.fly = { t: -1, gone: -1, w: 0 }; this.n.drone = 0; } }
    this.li += ((this.listening ? 1 : 0) - this.li) * Math.min(1, d * 4); if (this.aim) { const q = Math.min(1, d * 5); this.ox += (this.aim[0] - this.ox) * q; this.oy += (this.aim[1] - this.oy) * q; } if (this.way) { this.way.t += d; if (this.way.t >= this.way.s) { this.shot = this.way.b; this.way = null; } } this.sway[0] += (this.yaw - this.sway[0]) * Math.min(1, d * 7); this.sway[1] += (this.tilt - this.sway[1]) * Math.min(1, d * 7);
    const { M, V, C } = this.camera(), f: V3 = [-M[6], -M[7], -M[8]]; if (this.was && d > 0 && !this.calm) { const g = Math.min(1, 1 / (60 * Math.max(d, .004))), a = f[0] - this.was.f[0], b = f[1] - this.was.f[1], e = f[2] - this.was.f[2], x = (a * M[0] + b * M[1] + e * M[2]) / V[2] * g * .5, y = (a * M[3] + b * M[4] + e * M[5]) / V[3] * g * .5, l = Math.hypot(x, y), c = l > .08 ? .08 / l : 1; this.mb = [x * c * .7, y * c * .7]; const go = ((C[0] - this.was.c[0]) * f[0] + (C[1] - this.was.c[1]) * f[1] + (C[2] - this.was.c[2]) * f[2]) * g; this.zb = clamp(Math.abs(go) / 520, 0, .16); } this.was = { c: C, f };
  }
  /** How the sign is lit: it stammers, then it's on, and moves a little with the music. */
  private get glow(): number { const t = this.signOn; if (t < 0) return 0; if (t > .85) return .94 + .25 * Math.exp(-(t - .85) * 2) + .16 * (this.EQ[7] - .4); const f = Math.sin(t * 61) * Math.sin(t * 23 + 1); return t < .07 ? 1.2 : t < .5 ? (f > .12 ? .95 : .12) : t < .6 ? .2 : 1.3; }
  /** Where a point is on the canvas, 0 to 1 from the top left. */
  seen(p: V3): [number, number] { const { V, M, C } = this.camera(), d: V3 = [p[0] - C[0], p[1] - C[1], p[2] - C[2]], z = -(d[0] * M[6] + d[1] * M[7] + d[2] * M[8]), X = (d[0] * M[0] + d[1] * M[1] + d[2] * M[2]) / V[2] / z + V[0], Y = (d[0] * M[3] + d[1] * M[4] + d[2] * M[5]) / V[3] / z + V[1]; return [(X + 1) / 2, (1 - Y) / 2]; }
  /** Over the city, where a point of the canvas is (0 to 1 from the top left): nothing for the water. */
  above(x: number, y: number): V3 | null { const { V, M, C } = this.camera(), X = (x * 2 - 1 - V[0]) * V[2], Y = (1 - y * 2 - V[1]) * V[3], d: V3 = [M[0] * X + M[3] * Y - M[6], M[1] * X + M[4] * Y - M[7], M[2] * X + M[5] * Y - M[8]], k = (-480 - C[2]) / d[2]; if (k <= 0) return null; const p: V3 = [C[0] + d[0] * k, C[1] + d[1] * k, -480]; return p[1] < 20 ? null : p; }
  private camera(): { V: [number, number, number, number]; M: Float32Array; C: V3 } {
    const { eye: E, at, fov } = this.now(), A = this.age, s = this.calm ? 0 : this.bump * this.bump, still = this.calm ? 0 : 1, dx = E[0] - at[0], dz = E[2] - at[2], w = this.sway[0] + still * .050 * Math.sin(A * .13), c = Math.cos(w), q = Math.sin(w), eye: V3 = [at[0] + dx * c + dz * q, Math.max(7, E[1] + still * 3 * Math.sin(A * .21) + this.sway[1] * 320), at[2] - dx * q + dz * c]; if (eye[2] < 60 && E[1] < 400) eye[2] = 60;
    const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], un = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, z = un(sub(eye, at)), x = un(cr([s * .012 * Math.sin(A * 57), 1, 0], z)), y = cr(z, x), F = Math.tan(fov * D2R / 2); return { V: [this.ox + s * .012 * Math.sin(A * 47 + 1), this.oy + s * .020 * Math.sin(A * 53), F * this.as, F], M: new Float32Array([...x, ...y, ...z]), C: eye };
  }

  /* ---- the picture */
  private space(w: number, h: number): void {
    const gl = this.host.gl; if (this.ms && this.ms.w === w && this.ms.h === h) return; if (this.ms) { gl.deleteFramebuffer(this.ms.f); gl.deleteRenderbuffer(this.ms.c); gl.deleteRenderbuffer(this.ms.d); } for (const p of [this.river, this.back]) if (p) { gl.deleteTexture(p.t); gl.deleteFramebuffer(p.f); }
    // four looks at every pixel's edge, two on a very large screen: that's a lot of memory
    const kind = gl.getExtension("EXT_color_buffer_float") ? gl.R11F_G11F_B10F : gl.RGBA16F, most = (gl.getInternalformatParameter(gl.RENDERBUFFER, kind, gl.SAMPLES) as Int32Array | null)?.[0] ?? 0, n = Math.min(w * h > 4.2e6 ? 2 : 4, most), f = gl.createFramebuffer()!, c = gl.createRenderbuffer()!, d = gl.createRenderbuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, kind, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    this.ms = { f, c, d, w, h }; this.river = this.host.pic(w, h); this.back = this.host.pic(w / 2, h / 2);
  }
  /** One frame: hdr and glows are the Earth's own; w and h how much of them is used; px one of the screen's points. */
  draw(o: { hdr: Pic; glows: Pic[]; w: number; h: number; px: number; ev: number; fade: number; seed: number; Q: [number, number, number, number]; foot: [number, number, number] }): void {
    const H = this.host, gl = H.gl, { hdr, glows: g, w, h, px } = o, K = this.kind; this.space(hdr.w, hdr.h); const ms = this.ms!, back = this.back!, river = this.river!, { V, M, C } = this.camera(), lw = Math.ceil(w / 2), lh = Math.ceil(h / 2), rg = new Float32Array(32); this.rings.forEach((r, i) => rg.set([r.x, r.z, r.r, r.a], i * 4)); const rn = this.rings.length;
    const cam = (u: Uniforms) => { gl.uniform4f(u.V, ...V); gl.uniformMatrix3fv(u.M, false, M); gl.uniform3f(u.CA, ...C); if (u.T) gl.uniform1fv(u.T, this.T); if (u.AG) gl.uniform1f(u.AG, this.age); if (u.GP) gl.uniform1f(u.GP, this.power * (K.wild ? .35 : 1)); if (u.PX) gl.uniform1f(u.PX, px); if (u.RN) { gl.uniform1i(u.RN, rn); if (rn) gl.uniform4fv(u.RG, rg); } }, part = (u: WebGLUniformLocation | null, t: Pic, a: number, b: number) => gl.uniform4f(u, a / t.w, b / t.h, (a - .5) / t.w, (b - .5) / t.h);
    gl.disable(gl.BLEND); let u = H.take("night", back, lw, lh); cam(u); gl.uniform1f(u.HL, K.hills); gl.uniform1f(u.WD, K.wild ? 1 : 0); gl.uniform1f(u.SE, this.se); H.tex(u, "MP", 0, this.map); H.fill();
    // the sky first, then what stands in front of it
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, w, h); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); const to: Pic = { t: hdr.t, f: ms.f, w: ms.w, h: ms.h }; u = H.take("copy", to, w, h); H.tex(u, "F", 0, back.t); part(u.K, back, lw, lh); H.fill();
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); u = H.take("house", to, w, h); cam(u); gl.uniform1f(u.NE, K.neon); gl.uniform1f(u.TL, K.tall * 1.05); gl.uniform1f(u.LI, this.li); gl.uniform1f(u.RY, this.pad > 0 ? this.rise_ : 0); gl.uniform1fv(u.EQ, this.EQ); gl.bindVertexArray(this.vo.house); gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, this.n.house ?? 0); if (this.n.tree) { u = H.take("tree", to, w, h); cam(u); gl.bindVertexArray(this.vo.tree); gl.drawArraysInstanced(gl.TRIANGLES, 0, 54, this.n.tree); }
    u = H.take("sign", to, w, h); cam(u); gl.uniform1f(u.LT, this.glow); gl.uniform3f(u.SC, ...this.hue); gl.uniform4f(u.SG, 0, this.roof + (K.wild ? 0 : 5), -326, 0); gl.uniform2f(u.SH, ...this.plate); H.tex(u, "F", 0, this.sign); gl.bindVertexArray(this.vo.sign); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    u = H.take("lamp", to, w, h); cam(u); gl.bindVertexArray(this.vo.lamp); gl.drawArrays(gl.POINTS, 0, this.n.lamp ?? 0); u = H.take("car", to, w, h); cam(u); gl.bindVertexArray(this.vo.car); gl.drawArrays(gl.POINTS, 0, this.n.car ?? 0);
    const P: number[] = []; for (const p of this.parts) if (p.k > .01 || p.hot > .01 || p.due > 0 && p.fall < 1) P.push(p.x, 0, p.z, 2600, p.t >= 0 ? Math.max(p.k, p.hot * .8) : 1.5, p.sure, p.hot * .7 + Math.exp(-Math.max(0, p.t) * 5) * (p.t >= 0 ? 1 : 0), p.t >= 0 ? 0 : p.fall, 0, 0);
    if (this.signOn > .8 && !K.wild) { const k = clamp((this.signOn - .8) * 1.4), a = this.age, f = this.apart; for (const [x, i] of [[-146, 0], [146, 1], [-92, 2], [92, 3]]) { const to = i % 2 ? 1 : -1; P.push(x, this.roof + 5, -352, 1500, k * (.55 + .6 * this.EQ[4 + i * 2]) * (1 - f * .45), 2, 0, 0, Math.sin(a * (.31 + i * .07) + i * 1.9) * (760 - 460 * f) + to * f * (980 + i * 130), -500 + Math.cos(a * .23 + i) * 260); } }
    if (P.length) { u = H.take("shaft", to, w, h); cam(u); gl.uniform2f(u.PZ, 2 / w, 2 / h); gl.uniform1f(u.W, 17 * px); gl.uniform1f(u.N, Math.max(.34, 1.15 - this.parts.length * .03)); gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs.shaft); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.DYNAMIC_DRAW); gl.bindVertexArray(this.vo.shaft); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, P.length / 10); }
    if (this.n.work) { u = H.take("work", to, w, h); cam(u); gl.uniform2f(u.PZ, 2 / w, 2 / h); gl.uniform1f(u.W, 2.4 * px); gl.bindVertexArray(this.vo.work); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n.work); }
    if (this.n.drone && this.fly.t >= 0) { const [x, y, z] = this.aloft; u = H.take("drone", to, w, h); cam(u); gl.uniform4f(u.DC, x, y, z, this.calm ? 0 : .30 * Math.sin(this.fly.t * .6)); gl.uniform2f(u.DT, this.fly.t, Math.max(0, this.fly.gone)); gl.uniform1f(u.DS, h * .5 / V[3] * this.fly.w / 46 * .80); gl.bindVertexArray(this.vo.drone); gl.drawArrays(gl.POINTS, 0, this.n.drone); }
    gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, hdr.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    u = H.take("river", river, w, h); cam(u); H.tex(u, "F", 0, hdr.t); part(u.K, hdr, w, h); H.fill();
    u = H.take("small", g[0]); gl.uniform2f(u.S, 1 / river.w, 1 / river.h); part(u.K, river, w, h); H.tex(u, "F", 0, river.t); H.fill(); for (let i = 1; i < 4; i++) { u = H.take("down", g[i]); gl.uniform2f(u.S, 1 / g[i - 1].w, 1 / g[i - 1].h); H.tex(u, "F", 0, g[i - 1].t); H.fill(); } for (let i = 4; i < 7; i++) { u = H.take("up", g[i]); gl.uniform2f(u.S, 1 / g[i - 1].w, 1 / g[i - 1].h); H.tex(u, "F", 0, g[i - 1].t); H.tex(u, "G", 1, g[6 - i].t); H.fill(); }
    u = H.take("film", null); H.tex(u, "F", 0, river.t); H.tex(u, "B", 1, g[6].t); part(u.K, river, w, h); gl.uniform1f(u.EV, o.ev + this.lift * .45); gl.uniform1f(u.FA, o.fade); gl.uniform1f(u.SD, o.seed); gl.uniform1f(u.AS, this.as); gl.uniform1f(u.ZB, this.zb); gl.uniform4f(u.Q, ...o.Q); gl.uniform3f(u.TT, ...o.foot); gl.uniform3f(u.C, ...this.cloud); gl.uniform2f(u.MB, ...this.mb); H.fill();
  }
}
