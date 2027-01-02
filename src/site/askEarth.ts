/* The Earth behind /ask: the same night Earth as placetta.com/demo's last scene, where every light is a permission in the
   library, seen by a camera that can stand low over a town and look across it. What the line takes stands up there as light:
   one beam a permission, so three permissions are three beams.

   Everything is worked out in light's own numbers, given a glow, then developed as film would be. Where that isn't to be had
   (no WebGL2, or no float pictures) there is no canvas, and the page's still picture stays. It draws only while something
   moves: `busy` says whether another frame is wanted. The clock comes from outside, so a film can step it frame by frame.

   It is drawn at the screen's own resolution and has to keep up with it, so each thing costs what it needs and no more. The
   ground is soft: it's worked out for one pixel in four, and kept while the camera is still. What is sharp (the lights, the
   coasts, the beams, the edge of the ball) is drawn at every pixel, over nothing else. The glow is made from a picture a
   sixteenth the size. A machine that still can't keep up gets fewer pixels while things move (`k`, src/site/steady.ts), and
   all of them again when they stop.

   It plays like a game: a permission falls from the sky and lands, and the ground rings, throws sparks and kicks the camera;
   between two places the camera flies, and what passes is blurred as a lens would blur it. Somebody whose device asks for
   less motion gets none of that (`calm`): the light is simply there. */
import { City, CLOUD, COPY, QV, type Host } from "./askCity";
import { DOWN, HEAD, UP } from "./glow";
export type Beam = { id: string; sure: boolean };
/** One of them landing: which, of how many, where on the screen (0 to 1), and whether it was turned away. */
export type Landing = { i: number; n: number; x: number; y: number; sure: boolean; no?: boolean };
type V3 = [number, number, number];
type Frame = { ox: number; oy: number; side: number; dark: number; from: number; till: number; far: number; close: number; foot: number; low: number };
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Pic = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };

const R = Math.PI / 180, dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unit = (a: V3): V3 => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
export const onEarth = (la: number, lo: number): V3 => [Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R), Math.cos(la * R) * Math.cos(lo * R)];
/** The same for places kept in whole steps (degrees times 360 and 180), a hundred thousand of them in a few thousandths of a second: sines from two short tables, not worked out one at a time. */
export function globe(): (la: number, lo: number, out: Float32Array, i: number) => void {
  const table = (step: number) => { const t = new Float64Array(1024); for (let i = 0; i < 256; i++) { const a = (i * 256 - 32768) * step, b = i * step; t[i] = Math.sin(a); t[256 + i] = Math.cos(a); t[512 + i] = Math.sin(b); t[768 + i] = Math.cos(b); } return t; }, A = table(R / 360), O = table(R / 180);
  return (la, lo, out, i) => { const a = la + 32768, b = lo + 32768, h = a >> 8, l = a & 255, g = b >> 8, m = b & 255, sa = A[h] * A[768 + l] + A[256 + h] * A[512 + l], ca = A[256 + h] * A[768 + l] - A[h] * A[512 + l], so = O[g] * O[768 + m] + O[256 + g] * O[512 + m], co = O[256 + g] * O[768 + m] - O[g] * O[512 + m]; out[i] = ca * so; out[i + 1] = sa; out[i + 2] = ca * co; };
}
/** How long a light is in the air before it lands. */
const FALL = .10;
const FOV = Math.tan(17 * R), ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
/* the ground: the land, the blue toward the edge, the rings; past the edge it goes on as it was there, so nothing bleeds in */
const LOW = HEAD + `
uniform sampler2D L;uniform vec4 V;uniform mat3 M;uniform vec3 CA;uniform vec4 RG[8];uniform float RA[8],RC[8];uniform int RN;
void main(){vec2 p=(v*2.-1.-V.xy)*V.zw;vec3 d=normalize(M*vec3(p,-1.));float b=dot(CA,d),q=b*b-dot(CA,CA)+1.;vec3 n=normalize(CA+d*(-b-sqrt(max(q,0.))));
float t=textureLod(L,vec2(atan(n.x,n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159265),0.).r,f=clamp(1.-dot(n,-d),0.,1.);vec3 c=mix(vec3(.0007,.0013,.0030),vec3(.0034,.0052,.0090),t)+vec3(.010,.023,.058)*pow(f,3.4)*.62;
for(int i=0;i<RN;i++){float e=distance(n,RG[i].xyz),w=.0014+RG[i].w*.030,g=(e-RG[i].w)/w;c+=mix(vec3(.34,.20,.085),vec3(.10,.17,.36),RC[i])*RA[i]*(exp(-g*g)+exp(-e*e/(RG[i].w*RG[i].w+1e-5)*2.2)*.16);}o=vec4(c,1.);}`;
/* where the ball ends, to a part of a pixel, and the air around it */
const EDGE = `uniform vec4 V;uniform mat3 M;uniform vec3 CA;
vec3 sky(vec3 g,vec2 v){vec2 p=(v*2.-1.-V.xy)*V.zw;vec3 d=normalize(M*vec3(p,-1.));float b=dot(CA,d),r=length(CA-d*b),w=fwidth(r),k=b<0.?clamp((r-1.)/w+.5,0.,1.):1.;if(k<=0.)return g;float h=max(r-1.,0.);return mix(g,vec3(.012,.031,.082)*(exp(-h*46.)*1.25+.34*exp(-h*13.)+.05*exp(-h*3.)),k);}`;
const PV = `#version 300 es
precision highp float;in vec3 a;in vec2 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform float PX,SZ,LM,GB;uniform vec4 WV[8];uniform vec4 RG[8];uniform float RA[8];uniform int RN,WN;out float f;out float w;
void main(){vec3 d=a-CA;vec3 q=transpose(M)*d;vec4 at=vec4(q.xy/V.zw+V.xy*(-q.z),0.,-q.z);float dist=length(d),face=-dot(a,d)/dist;if(face<-.02||at.w<=0.||any(greaterThan(abs(at.xy),vec2(at.w*1.1)))){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}gl_Position=at;float base=PX*SZ/max(.02,pow(dist,.62));gl_PointSize=clamp(base*(.75+k.x*.9),1.,22.*LM);f=smoothstep(-.02,.2,face)*(.35+k.x*.95)*clamp(base,.12,1.);float up=0.,held=0.;for(int i=0;i<WN;i++){float e=WV[i].w-acos(clamp(dot(a,WV[i].xyz),-1.,1.));up+=6.*exp(-e*e*220.)*step(-.25,e);held=max(held,smoothstep(0.,.16,e));}for(int i=0;i<RN;i++){float e=distance(a,RG[i].xyz)-RG[i].w;up+=RA[i]*5.*exp(-e*e*9000.);}f*=1.+up+GB*1.7*held;w=k.y;}`;
const PF = `#version 300 es
precision highp float;in float f;in float w;uniform float A;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;vec3 c=mix(vec3(1.,.66,.34),vec3(1.,.90,.74),w);o=vec4(c*f*exp(-r*3.2)*A,1.);}`;
/* a coast: a ribbon of light as wide on one screen as on another, and smooth at its edges */
const LV = `#version 300 es
precision highp float;in vec2 a;in vec3 r;in vec3 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform vec2 PX;uniform float W;out float f;out float e;
void main(){vec3 m=(r+k)*.5,p=transpose(M)*(r-CA),q=transpose(M)*(k-CA);float face=dot(normalize(m),normalize(CA-m));e=0.;f=0.;if(face<0.||p.z>-.0005||q.z>-.0005){gl_Position=vec4(2.,2.,2.,1.);return;}
vec2 A=(p.xy/V.zw/-p.z+V.xy)/PX,B=(q.xy/V.zw/-q.z+V.xy)/PX,d=B-A;d/=max(length(d),1e-4);e=a.y*(W+1.);f=smoothstep(0.,.25,face);gl_Position=vec4((mix(A,B,a.x)+vec2(-d.y,d.x)*e)*PX,0.,1.);}`;
const LF = `#version 300 es
precision highp float;in float f;in float e;uniform vec3 C;uniform float W;out vec4 o;void main(){o=vec4(C*f*clamp(W+.5-abs(e),0.,1.),1.);}`;
/* a permission, standing where it's given: r its foot, h how tall, k how lit; as wide on screen as it needs to be seen, no wider */
const BV = `#version 300 es
precision highp float;in vec2 a;in vec4 r;in vec4 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform vec2 PX;uniform float W;out vec2 q;out vec3 c;out vec3 at3;
vec4 pr(vec3 p){vec3 d=transpose(M)*(p-CA);return vec4(d.xy/V.zw+V.xy*(-d.z),0.,-d.z);}
void main(){float hi=k.w*k.w*.55;vec4 f=pr(r.xyz*(1.+hi)),t=pr(r.xyz*(1.+hi+r.w*(k.x+k.w*2.4)));vec2 A=f.xy/f.w/PX,B=t.xy/t.w/PX,d=B-A;float l=max(length(d),.001);d/=l;vec2 n=vec2(-d.y,d.x);float w=W*(1.+k.z*.9);vec2 at=mix(A-d*w,B,a.y)+n*(a.x*2.-1.)*w;q=vec2(a.x*2.-1.,(a.y*(l+w)-w)/l);c=vec3(k.x,k.y,k.z);at3=r.xyz*(1.+hi+a.y*r.w*(k.x+k.w*2.4));gl_Position=vec4(at*PX,0.,1.);}`;
const BF = `#version 300 es
precision highp float;in vec2 q;in vec3 c;in vec3 at3;uniform float N;uniform vec3 CA;out vec4 o;void main(){vec3 d=at3-CA;float far=length(d);d/=far;float b=dot(CA,d),e=b*b-dot(CA,CA)+1.;if(e>0.&&-b-sqrt(e)<far-.02)discard;float x=abs(q.x),y=clamp(q.y,0.,1.),up=pow(1.-y,1.6);float core=exp(-x*x*190.)*3.4+exp(-x*x*11.)*.16;float foot=exp(-(q.y*q.y*1400.+x*x*16.))*3.2*N;vec3 warm=mix(vec3(1.,.86,.64),vec3(1.,.56,.22),smoothstep(0.,.5,x)+y*.45);vec3 cool=vec3(.50,.64,.90);vec3 h=mix(cool*.10,warm,c.y);o=vec4(h*(core*up*smoothstep(-.03,.0,q.y)+foot)*c.x*(1.+c.z*2.2),1.);}`;
/* a spark: a short line of light, from where it was to where it is; s how hot, how warm */
const SV = `#version 300 es
precision highp float;in vec2 a;in vec3 r;in vec3 k;in vec2 s;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform vec2 PX;uniform float W;out vec2 q;out vec2 c;
vec4 pr(vec3 p){vec3 d=transpose(M)*(p-CA);return vec4(d.xy/V.zw+V.xy*(-d.z),0.,-d.z);}
void main(){vec4 f=pr(r),t=pr(k);vec2 A=f.xy/f.w/PX,B=t.xy/t.w/PX,d=B-A;float l=max(length(d),.001);d/=l;vec2 n=vec2(-d.y,d.x);vec2 at=mix(A-d*W,B+d*W,a.y)+n*(a.x*2.-1.)*W;q=vec2(a.x*2.-1.,a.y);c=s;gl_Position=vec4(at*PX,0.,1.);}`;
const SF = `#version 300 es
precision highp float;in vec2 q;in vec2 c;out vec4 o;void main(){float x=abs(q.x);o=vec4(mix(vec3(.42,.60,1.),vec3(1.,.66,.30),c.y)*(exp(-x*x*22.)*3.2+exp(-x*x*3.5)*.25)*smoothstep(0.,.5,q.y)*c.x,1.);}`;
/* a store of a brand's (src/site/rollout.ts): a post as tall as everything it has to be given. r its foot and that height; k how much of it is in hand,
   how open it is, a flash, and whether somebody is looking at it. Shut, it's a thin cold line that fills from the ground; open, it's a lamp */
const TV = `#version 300 es
precision highp float;in vec2 a;in vec4 r;in vec4 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform vec2 PX;uniform float W;out vec2 q;out vec4 c;out vec3 at3;out float L;
vec4 pr(vec3 p){vec3 d=transpose(M)*(p-CA);return vec4(d.xy/V.zw+V.xy*(-d.z),0.,-d.z);}
void main(){float h=r.w*(1.+k.y*.5+k.z*.35);vec4 f=pr(r.xyz),t=pr(r.xyz*(1.+h));if(f.w<=0.||t.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 A=f.xy/f.w/PX,B=t.xy/t.w/PX,d=B-A;float l=max(length(d),.001);d/=l;vec2 n=vec2(-d.y,d.x);float w=W*(1.+k.y*.2+k.z*.9+k.w*.45);vec2 at=mix(A-d*w,B+d*w*.5,a.y)+n*(a.x*2.-1.)*w;q=vec2(a.x*2.-1.,(a.y*(l+w*1.5)-w)/l);c=k;L=l;at3=r.xyz*(1.+clamp(q.y,0.,1.)*h);gl_Position=vec4(at*PX,0.,1.);}`;
const TF = `#version 300 es
precision highp float;in vec2 q;in vec4 c;in vec3 at3;in float L;uniform float N;uniform vec3 CA;out vec4 o;void main(){vec3 d=at3-CA;float far=length(d);d/=far;float b=dot(CA,d),e=b*b-dot(CA,CA)+1.;if(e>0.&&-b-sqrt(e)<far-.02)discard;float x=abs(q.x),y=clamp(q.y,0.,1.),core=exp(-x*x*190.)*3.4+exp(-x*x*11.)*.16,on=smoothstep(-.03,0.,q.y)*(1.-smoothstep(1.,1.03,q.y));
float got=1.-smoothstep(c.x-.012,c.x+.012,y),head=exp(-pow((y-c.x)*L*.16,2.))*smoothstep(0.,.02,c.x);vec3 cool=vec3(.40,.60,1.),shut=(cool*core*(.060+.040*c.w+.30*got)+vec3(.62,.78,1.)*exp(-x*x*52.)*head*1.25)*on;
vec3 warm=mix(vec3(1.,.86,.64),vec3(1.,.56,.22),smoothstep(0.,.5,x)+y*.45);float foot=exp(-(q.y*q.y*1400.+x*x*16.))*3.2*N;vec3 lit=warm*(core*pow(1.-y,1.6)*smoothstep(-.03,0.,q.y)+foot)*(1.+c.z*2.2+c.w*.5);o=vec4(mix(shut,lit,c.y),1.);}`;
/* and where it stands, marked on the ground */
const HV = `#version 300 es
precision highp float;in vec2 a;in vec4 r;in vec4 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform float S;out vec2 q;out vec4 c;
void main(){vec3 n=r.xyz,e=normalize(cross(vec3(0.,1.,0.),n)),o=cross(n,e),p=n*1.0004+(e*(a.x*2.-1.)+o*(a.y*2.-1.))*S*(1.+k.y*.30+k.z*.8+k.w*.5),d=p-CA;vec3 v=transpose(M)*d;q=a*2.-1.;c=k;gl_Position=dot(n,normalize(-d))<.03||v.z>=0.?vec4(2.,2.,2.,1.):vec4(v.xy/V.zw+V.xy*(-v.z),0.,-v.z);}`;
const HF = `#version 300 es
precision highp float;in vec2 q;in vec4 c;out vec4 o;void main(){float r=length(q),w=fwidth(r),g=smoothstep(.085+w,.085,abs(r-.74))*min(1.,.16/max(w,1e-4)*.5);vec3 k=mix(vec3(.16,.27,.52)*(.62+c.w*1.6),vec3(1.,.62,.28)*(.55+c.z*2.),c.y);o=vec4(k*(g+exp(-r*r*3.4)*.14*step(r,1.)),1.);}`;
/* a light in the sky, where it stands on the picture: what the stores send up when they're all open */
const SKV = `#version 300 es
precision highp float;in vec2 a;in vec4 r;uniform vec2 PX;uniform float W;out vec2 q;out float f;void main(){q=a*2.-1.;f=r.w;gl_Position=vec4(r.xy+q*W*r.z*PX,0.,1.);}`;
const SKF = `#version 300 es
precision highp float;in vec2 q;in float f;out vec4 o;void main(){float r=dot(q,q);if(r>1.)discard;o=vec4(mix(vec3(1.,.64,.30),vec3(1.,.92,.78),exp(-r*9.))*(exp(-r*26.)*4.2+exp(-r*5.)*.34)*f,1.);}`;
/* the glow begins a sixteenth the size: four looks see all sixteen pixels, and the ball and its air are worked out where they're needed */
const BOX = HEAD + `uniform sampler2D F,L;uniform vec2 S;uniform vec4 K,KL;` + EDGE + `void main(){vec2 q=v*K.xy;vec3 r=vec3(0.);for(int i=0;i<4;i++)r+=min(texture(F,min(q+S*vec2(i<2?-1.:1.,(i&1)==0?-1.:1.),K.zw)).rgb,vec3(24.));o=vec4(r*.25+sky(texture(L,min(v*KL.xy,KL.zw)).rgb,v),1.);}`;
/* developed as film would be (AgX), darker where the words stand: Q is the side or the top they're on */
const DEV = HEAD + `
uniform sampler2D F,B,L;uniform float EV,FA,SD,AS;uniform vec4 Q,K,KL;uniform vec3 T,C;uniform vec2 MB;` + EDGE + CLOUD + `
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 agx(vec3 c){const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104),n=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
c=m*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;float l=max(0.,dot(c,vec3(.2126,.7152,.0722)));c=pow(max(c,0.),vec3(1.2));l=pow(l,1.2);c=l+1.14*(c-l);return clamp(n*c,0.,1.);}
void main(){vec3 c,g;if(dot(MB,MB)<4e-7){c=texture(F,min(v*K.xy,K.zw)).rgb;g=texture(L,min(v*KL.xy,KL.zw)).rgb;}else{c=g=vec3(0.);float j=h(gl_FragCoord.xy+SD*1.7)-.5;for(int i=0;i<7;i++)c+=texture(F,clamp((v+MB*((float(i)+j)/6.-.5))*K.xy,vec2(0.),K.zw)).rgb;c/=7.;g=texture(L,clamp((v+MB*j)*KL.xy,vec2(0.),KL.zw)).rgb;}c+=sky(g,v)+texture(B,v).rgb*.085;if(C.x>0.)c=cloud(c,v,AS,C);c=agx(c*exp2(EV));float s=Q.x*(1.-smoothstep(Q.y,Q.z,mix(v.x,1.-v.y,Q.w)));c*=1.-s;c*=1.-T.x*smoothstep(T.y,T.z,1.-v.y);c+=(h(gl_FragCoord.xy+SD)-.5)*.012;o=vec4(c*FA,1.);}`;

export class Earth {
  private gl: WebGL2RenderingContext; private P: Record<string, Prog> = {}; private making: [string, WebGLProgram, WebGLShader[]][] = []; private quad: WebGLVertexArrayObject; private land: WebGLTexture; private kind: [number, number, number]; private pts: WebGLVertexArrayObject | null = null; private np = 0; private lines: [WebGLVertexArrayObject, number][] = []; private bv: WebGLVertexArrayObject; private bb: WebGLBuffer; private w = 0; private h = 0; private u = 1; private has = false;
  /** The pictures: the lights at every pixel, the ground at a quarter of them, and the glow, down four sizes and up again. */
  private hdr: Pic | null = null; private low: Pic | null = null; private glows: Pic[] = []; private stood = new Float32Array(20);
  /** How many of the screen's pixels are drawn while things move: 1 is all of them. */
  k = 1;
  /** Where the camera looks (a point on the ball), how fast it's turning, and how it stands. */
  private to: V3 = onEarth(30, -98); private at: V3 = onEarth(30, -98); private spin: V3 = [0, 0, 0]; private dist = 1.9; private vd = 0; private pitch = 24; private vp = 0; private near = false; private head = 0; private fade = 0; private ev = 2.35;
  private beams: { r: V3; h: number; k: number; v: number; sure: number; hot: number; on: number; id: string; wait: number; fall: number; hit: number; i: number; n: number; no?: boolean; spread?: [number, number] }[] = []; private gone: Earth["beams"] = []; private hot = ""; private glow = 0; private still = 0;
  private rings: { c: V3; r: number; a: number; cold: number }[] = []; private waves: { c: V3; r: number; v: number }[] = []; private sparks: { p: V3; q: V3; v: V3; t: number; m: number; warm: number }[] = []; private bump = 0; private lift = 0; private age = 0; private rnd = 7; private trip: { a: V3; b: V3; d0: number; d1: number; p0: number; p1: number; t: number; s: number; hop: number; dive?: boolean } | null = null; private was: V3 = [0, 0, 1]; private mb: [number, number] = [0, 0]; private zoom = 1; private sb: WebGLBuffer; private sv: WebGLVertexArrayObject;
  /** Called when one lands. */
  onland: (l: Landing) => void = () => undefined; /** Where a film or the last round puts the camera, instead of its own way there; and how fast it circles a place it has reached. */ rail: { p: [number, number]; dist: number; pitch: number } | null = null; drift = 0; yaw = 0; /** Less motion: nothing falls, flies or shakes. */ calm = false;
  /** What part of the picture is the words': 0 the left side, 1 the top; where the place stands, -1 to 1; and where the list under it begins, on a phone. */
  frame: Frame = { ox: .42, oy: -.30, side: 0, dark: .62, from: .30, till: .72, far: 1.9, close: .62, foot: 0, low: 1 }; private f: Frame = { ...this.frame };
  canvas: HTMLCanvasElement;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: !!(window as unknown as { __film?: boolean }).__film }), small = !!gl?.getExtension("EXT_color_buffer_float"); if (!gl || !small && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("no WebGL2"); this.gl = gl; this.kind = small ? [gl.R11F_G11F_B10F, gl.RGB, gl.UNSIGNED_INT_10F_11F_11F_REV] : [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];
    const buf = (d: Float32Array) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    this.quad = gl.createVertexArray()!; gl.bindVertexArray(this.quad); buf(new Float32Array([-1, -1, 3, -1, -1, 3])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const [n, f] of [["low", LOW], ["box", BOX], ["down", DOWN], ["up", UP], ["dev", DEV]] as const) this.make(n, VS, f); this.make("pts", PV, PF); this.make("line", LV, LF); this.make("beam", BV, BF); this.make("spark", SV, SF);
    this.bv = gl.createVertexArray()!; gl.bindVertexArray(this.bv); buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.bb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.bb); for (const [i, o] of [[2, 0], [1, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); }
    this.sv = gl.createVertexArray()!; gl.bindVertexArray(this.sv); buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.sb = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); for (const [i, c, o] of [[2, 3, 0], [1, 3, 12], [3, 2, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); }
    this.land = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.land); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.dead = true; canvas.hidden = true; });
  }
  dead = false;
  /** Cloud across the lens (how much, how far through, which): on the way down into a city, and up out of it. */
  cloud: V3 = [0, 0, 0];
  /** The city under it (src/site/askCity.ts), once somebody has said where: made the first time it's wanted, on this canvas and this film. */
  city: City | null = null; private raising: Promise<City> | null = null;
  town(): Promise<City> {
    return (this.raising ??= (async () => { const h: Host = { gl: this.gl, make: (n, v, f) => this.make(n, v, f), take: (n, to, w, hh) => this.use(n, to, w, hh), tex: (u, n, i, t) => this.tex(u, n, i, t), fill: () => this.fill(), pic: (w, hh) => this.pic(w, hh) }; City.programs(h); this.make("copy", QV, COPY); await this.ready(); return (this.city = new City(h)); })());
  }
  /** A brand's stores, anywhere there is ground (src/site/rollout.ts). p: how much of what it takes is in hand; open: 0 to 1; hit: just now; hot: looked at. */
  posts: { r: V3; h: number; p: number; open: number; hit: number; hot: number }[] = []; /** how thick they stand: less on a phone, where the whole country is as wide as a hand */ slim = 1; private tb: WebGLBuffer | null = null; private tv: WebGLVertexArrayObject | null = null; private hv: WebGLVertexArrayObject | null = null; private kv: WebGLVertexArrayObject | null = null; private kb: WebGLBuffer | null = null;
  /** Lights in the sky: where each is on the picture (-1 to 1 each way), its size and how bright. */
  sky: Float32Array | null = null; /** How bright the towns are, 1 as they always were. */ lamp = 1;
  /** Made when somebody has stores: what draws them. */
  async stores(): Promise<void> {
    if (this.tv) return; const gl = this.gl; this.make("post", TV, TF); this.make("hoop", HV, HF); this.make("star", SKV, SKF); const q = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); this.tb = gl.createBuffer()!; this.kb = gl.createBuffer()!;
    const of = (b: WebGLBuffer, at: [number, number][], step: number) => { const v = gl.createVertexArray()!; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [i, o] of at) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, step, o); gl.vertexAttribDivisor(i, 1); } return v; };
    this.tv = of(this.tb, [[2, 0], [1, 16]], 32); this.hv = of(this.tb, [[2, 0], [1, 16]], 32); this.kv = of(this.kb, [[2, 0]], 16); gl.bindVertexArray(null); await this.ready();
  }
  /** One of them opens, and the ground knows it. big: 1 for the first and the last of them, less for one of many. */
  burst(r: V3, big = 1, many = 9): void { this.still = 0; this.strike({ r, h: 0, k: 1, v: 0, sure: 1, hot: 0, on: 1, id: "", wait: 0, fall: 0, hit: 0, i: 0, n: many }, big); }
  /** How the camera stands to have all of these inside one part of the picture (x0, y0, x1, y1: 0 to 1 from the top left), as near as it can, looking at the middle
   *  of them: how far, and where the middle of the picture goes (frame's ox and oy, with its close beyond where the camera is). up: how high each of them
   *  reaches. Looks only; it moves nothing. */
  fit(l: V3[], box: [number, number, number, number], o: { pitch: number; yaw?: number; up?: number; near?: number; far?: number }): { p: [number, number]; dist: number; pitch: number; ox: number; oy: number } {
    const was = [this.at, this.dist, this.pitch, this.head, this.f] as const, c = (this.at = unit(l.reduce((a, b) => add(a, b), [0, 0, 0] as V3))); this.f = { ...this.frame, ox: 0, oy: 0, close: 9, far: 9.1 }; this.pitch = o.pitch; this.head = o.yaw ?? 0;
    const span = () => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; const C = this.camera().C; for (const n of l) { if (dot(n, C) < 1.01) { x0 = -9; x1 = 9; continue; } for (const u of [0, o.up ?? 0]) { const [x, y] = this.seen(n, u); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } return [x0, y0, x1, y1]; };
    let a = o.near ?? .22, b = o.far ?? 2.8; for (let i = 0; i < 18; i++) { this.dist = (a + b) / 2; const [x0, y0, x1, y1] = span(); if (x1 - x0 <= box[2] - box[0] && y1 - y0 <= box[3] - box[1]) b = this.dist; else a = this.dist; } this.dist = b; const [x0, y0, x1, y1] = span(), ok = x1 < 5;
    [this.at, this.dist, this.pitch, this.head, this.f] = was; return { p: [Math.asin(c[1]) / R, Math.atan2(c[0], c[2]) / R], dist: b, pitch: o.pitch, ox: ok ? box[0] + box[2] - x0 - x1 : 0, oy: ok ? y0 + y1 - box[1] - box[3] : 0 };
  }
  /** Something the page changed: another frame is wanted. */
  wake(): void { this.still = 0; }
  private make(n: string, vs: string, fs: string): void { const gl = this.gl, p = gl.createProgram()!, l = ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const).map(([t, src]) => { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(p, x); return x; }); ["a", "k", "r", "s"].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); this.making.push([n, p, l]); }
  /** The programs are made side by side, away from the page where the browser can: asking after one too early would make the page wait for it. */
  async ready(): Promise<void> {
    const gl = this.gl, x = gl.getExtension("KHR_parallel_shader_compile"); if (x) for (let i = 0; i < 400 && this.making.some((m) => !gl.getProgramParameter(m[1], x.COMPLETION_STATUS_KHR)); i++) await new Promise((f) => setTimeout(f, 12));
    for (const [n, p, l] of this.making) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(l.map((q) => gl.getShaderInfoLog(q)).join(" ") || (gl.getProgramInfoLog(p) ?? "link")); const u: Prog["u"] = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number; for (let i = 0; i < c; i++) { const a = gl.getActiveUniform(p, i)!; u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name); } this.P[n] = { p, u }; } this.making = [];
  }
  private soft(wrap = false) { const gl = this.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  /** The lights (degrees times 360 and 180), the coasts and the states, and the land: one file, site/data/ask/earth.bin (scripts/ask-places.mjs says how it is made). */
  static open(b: ArrayBuffer): { lights: Int16Array; lines: ArrayBuffer; land: Blob } { const [l, n] = new Uint32Array(b, 0, 2); return { lights: new Int16Array(b, 8, l / 2), lines: b.slice(8 + l, 8 + l + n), land: new Blob([b.slice(8 + l + n)], { type: "image/webp" }) }; }
  load(P: Int16Array, land: TexImageSource, lines: ArrayBuffer): void {
    const gl = this.gl, n = P.length / 2, f = new Float32Array(n * 5); let s = 5; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, at = globe(); for (let i = 0; i < n; i++) { at(P[2 * i], P[2 * i + 1], f, i * 5); f[i * 5 + 3] = rnd() ** 2.4; f[i * 5 + 4] = rnd(); }
    this.pts = gl.createVertexArray(); gl.bindVertexArray(this.pts); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); this.np = n;
    const [a, b] = new Int32Array(lines, 0, 2), l = new Int16Array(lines, 8, (a + b) * 4), q = new Float32Array((a + b) * 6); for (let i = 0; i < (a + b) * 2; i++) at(l[2 * i], l[2 * i + 1], q, i * 3);
    const end = gl.createBuffer()!, all = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, end); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, all); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW);
    this.lines = [[0, a], [a, b]].map(([from, k]) => { const v = gl.createVertexArray()!; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, end); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, all); for (const [at, o] of [[2, 0], [1, 12]]) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 24, from * 24 + o); gl.vertexAttribDivisor(at, 1); } return [v, k]; });
    gl.bindTexture(gl.TEXTURE_2D, this.land); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, land); this.soft(true); this.has = true; this.still = 0;
  }
  private pic(w: number, h: number, kind = this.kind): Pic { const gl = this.gl, t = gl.createTexture()!; w = Math.max(2, Math.ceil(w)); h = Math.max(2, Math.ceil(h)); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, kind[0], w, h, 0, kind[1], kind[2], null); this.soft(); const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  size(w: number, h: number, u: number): void {
    if (w === this.w && h === this.h) return; const gl = this.gl; this.w = this.canvas.width = w; this.h = this.canvas.height = h; this.u = u; this.still = 0; for (const f of [this.hdr, this.low, ...this.glows]) if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); }
    this.hdr = this.pic(w, h); this.low = this.pic(w / 2, h / 2, [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT]); this.stood.fill(0); this.glows = [4, 8, 16, 32, 16, 8, 4].map((n) => this.pic(w / n, h / n));
  }
  /** Turns to a place and comes down to it; without one, goes back up and turns slowly. */
  go(p: [number, number] | null): void { this.still = 0; this.near = !!p; this.trip = null; if (p) this.to = onEarth(p[0], p[1]); }
  /** Flies there and is there after this many seconds, to the frame: up and over, and down on it. */
  fly(p: [number, number], s: number, dive = false): void { this.go(p); if (this.calm) { this.jump(p); return; } const an = Math.acos(Math.max(-1, Math.min(1, dot(this.at, this.to)))); this.spin = [0, 0, 0]; this.vd = this.vp = 0; this.trip = { a: this.at, b: this.to, d0: this.dist, d1: this.frame.close, p0: this.pitch, p1: 57, t: 0, s: Math.max(.05, s), hop: Math.min(1.5, .10 + an * .75), dive }; }
  /** Just over the cloud, where a way up from a city begins. */
  rise(): void { this.still = 0; this.trip = null; this.at = this.to; this.dist = .10; this.pitch = 10; this.vd = this.vp = 0; this.spin = [0, 0, 0]; this.was = this.at; this.beams = []; this.gone = []; this.sparks = []; this.rings = []; }
  /** Closer than it stands, and coming down onto it: the first frame of a cut. */
  cut(p: [number, number], from = 1.35): void { this.jump(p); this.dist = this.frame.close * from; this.pitch = 50; this.was = this.at; this.sparks = []; this.rings = []; }
  /** Stands there at once: for a page that keeps still, and for a film's first frame. */
  jump(p: [number, number] | null): void { this.go(p); this.f = { ...this.frame }; if (p) this.at = this.to; this.spin = [0, 0, 0]; this.vd = this.vp = 0; this.dist = this.near ? this.frame.close : this.frame.far; this.pitch = this.near ? 57 : 24; this.fade = 1; this.was = this.at; this.mb = [0, 0]; for (const b of this.beams) { b.k = b.on; b.wait = b.fall = 0; } this.gone = []; }
  /** What stands there. A permission that was there already keeps its light. hits: when each lands, in seconds from now; without
   *  them they come one after another as soon as the camera is there. no: it isn't allowed, so the light is turned away. */
  stand(list: Beam[], o: { hits?: number[]; no?: boolean; tall?: number } = {}): void {
    this.still = 0; const was = new Map(this.beams.map((b) => [b.id, b])), n = this.to, e = unit(cross([0, 1, 0], n)), no = cross(n, e), k = list.length; let wait = 0;
    const next = list.map((x, i) => { const a = i * 2.39996 + .6, s = k < 2 ? 0 : .0104 * Math.sqrt(i + .35) * (k > 24 ? Math.sqrt(24 / k) : 1), r = unit(add(n, add(mul(e, Math.cos(a) * s), mul(no, Math.sin(a) * s * 1.35)))), old = was.get(x.id), h = (.052 + .040 * (((i * 7) % 5) / 4)) * (k === 1 ? 1.25 : 1) * (o.tall ?? 1); if (old && dot(old.r, r) > .99999) { was.delete(x.id); return { ...old, h, sure: x.sure ? 1 : 0, on: 1 }; } const j = wait++; return { r, h, k: 0, v: 0, sure: x.sure ? 1 : 0, hot: 0, on: 1, id: x.id, wait: o.hits ? Math.max(0, (o.hits[i] ?? o.hits[o.hits.length - 1] + (i - o.hits.length + 1) * .05) - FALL) : j * (k > 14 ? .06 : .1), fall: this.calm ? 0 : 1, hit: 0, i, n: k, no: o.no }; }); this.timed = !!o.hits;
    this.gone.push(...[...was.values()].filter((b) => b.k > .01).map((b) => ({ ...b, on: 0 }))); this.beams = next;
  }
  private timed = false;
  /** The places they have asked about (latitude, longitude, how many lights): each keeps a small one, so the Earth fills up as they play. */
  keep(l: [number, number, number][]): void { this.kept = l.map(([a, o, n]) => ({ r: onEarth(a, o), h: .010 + .0046 * Math.sqrt(Math.min(n, 25)) })); this.still = 0; }
  private kept: { r: V3; h: number }[] = [];
  /** How far the camera is from a place, in radians. */
  away(p: [number, number]): number { return Math.acos(Math.max(-1, Math.min(1, dot(this.trip ? this.trip.b : this.at, onEarth(p[0], p[1]))))) + (this.near ? 0 : .3); }
  /** How many are down. */
  get count(): number { return this.beams.filter((b) => b.fall === 0 && b.k > .04).length; }
  /** A finger on the ground: it answers before anything else has. */
  ping(p: [number, number]): void { this.rings.push({ c: onEarth(p[0], p[1]), r: .002, a: .8, cold: 0 }); if (this.rings.length > 8) this.rings.shift(); this.still = 0; }
  private rand(): number { this.rnd = (this.rnd * 48271) % 2147483647; return this.rnd / 2147483647; }
  private strike(b: Earth["beams"][number], big = 1): void {
    b.hit = 1; if (this.calm) return; const cold = b.sure > .5 ? 0 : 1, e = unit(cross([0, 1, 0], b.r)), no = cross(b.r, e), many = b.n > 8 ? .6 : 1;
    this.rings.push({ c: b.r, r: .002, a: (b.no ? 1.5 : 1) * big * (many < 1 ? .8 : 1), cold }); if (this.rings.length > 8) this.rings.shift(); this.bump = Math.min(1, this.bump + (.34 * many + (b.n === 1 ? .30 : 0)) * big); this.lift = Math.min(1, this.lift + (.5 * many + (b.n === 1 ? .4 : 0)) * big);
    const n = Math.round((b.no ? 46 : b.n === 1 ? 40 : 20 * many) * big); for (let i = 0; i < n; i++) { const a = this.rand() * 6.2832, s = .05 + this.rand() ** 2 * .22, u = .08 + this.rand() * .30; this.sparks.push({ p: b.r, q: b.r, v: add(add(mul(e, Math.cos(a) * s), mul(no, Math.sin(a) * s)), mul(b.r, u)), t: 0, m: .28 + this.rand() * .5, warm: 1 - cold }); } if (this.sparks.length > 420) this.sparks.splice(0, this.sparks.length - 420);
  }
  /** A wave of light from a place over everything, and everything it has passed stays lit. */
  wave(p: [number, number], v = 1): void { this.still = 0; this.waves.push({ c: onEarth(p[0], p[1]), r: .01, v }); if (this.waves.length > 8) this.waves.shift(); }
  /** One more light, anywhere: it falls now, and the wave goes out from where it lands. */
  bolt(p: [number, number], h = .24): void { this.still = 0; const r = onEarth(p[0], p[1]); this.beams.push({ r, h, k: 0, v: 0, sure: 1, hot: 0, on: 1, id: `bolt${this.age.toFixed(3)}`, wait: 0, fall: 1, hit: 0, i: 0, n: 1, spread: p }); }
  /** Where a point of the canvas is on the Earth, if it's on it (0 to 1, from the top left). */
  under(x: number, y: number): [number, number] | null { const { V, M, C } = this.camera(), X = (x * 2 - 1 - V[0]) * V[2], Y = (1 - y * 2 - V[1]) * V[3], d = unit([M[0] * X + M[3] * Y - M[6], M[1] * X + M[4] * Y - M[7], M[2] * X + M[5] * Y - M[8]]), b = dot(C, d), q = b * b - dot(C, C) + 1; if (q < 0 || b > 0) return null; const n = add(C, mul(d, -b - Math.sqrt(q))); return [Math.asin(Math.max(-1, Math.min(1, n[1]))) / R, Math.atan2(n[0], n[2]) / R]; }
  /** Where a point on the ground, or this far above it, is on the canvas. */
  seen(n: V3, up = 0): [number, number] { const { V, M, C } = this.camera(), d = add(mul(n, 1 + up), mul(C, -1)), z = -(d[0] * M[6] + d[1] * M[7] + d[2] * M[8]), X = (d[0] * M[0] + d[1] * M[1] + d[2] * M[2]) / V[2] / z + V[0], Y = (d[0] * M[3] + d[1] * M[4] + d[2] * M[5]) / V[3] / z + V[1]; return [(X + 1) / 2, (1 - Y) / 2]; }
  /** Where each one standing is on the canvas, a third of the way up. */
  tips(): [number, number][] { return this.beams.filter((b) => b.k > .4).map((b) => this.seen(b.r, b.h * .34)); }
  /** The one a finger is on. */
  touch(id: string): void { if (this.hot !== id) { this.hot = id; this.still = 0; } }
  /** Yes: every one of them, and then every light there is, from here outward. */
  yes(on = true): void { this.all = on; this.still = 0; if (on) { this.waves = []; const n = this.to; this.waves.push({ c: n, r: .01, v: 1 }); this.bump = 1; this.lift = 1; for (const b of this.beams) { b.hit = 1; this.rings.push({ c: b.r, r: .002, a: 1.2, cold: 0 }); } this.rings.splice(0, Math.max(0, this.rings.length - 8)); } else this.waves = []; }
  private all = false;
  /** Whether the next frame would look any different. */
  get busy(): boolean { return !this.dead && (this.still < 24 || !this.near || this.drift > 0 && !this.calm); }
  /** One moment later. */
  step(dt: number): void {
    if (this.city?.on) { const c = this.city, f = this.f, d = Math.min(.05, dt); for (const k of Object.keys(f) as (keyof Frame)[]) f[k] = k === "side" ? this.frame[k] : f[k] + (this.frame[k] - f[k]) * Math.min(1, d * 4.5); this.age += d; c.step(d); this.still = 0; return; }
    const f = this.f, d = Math.min(.05, dt); let slid = 0; for (const k of Object.keys(f) as (keyof Frame)[]) { const g = this.frame[k] - f[k]; if (k === "side" || this.fade === 0) f[k] = this.frame[k]; else { f[k] += g * Math.min(1, d * 4.5); slid += Math.abs(g); } } this.fade = Math.min(1, this.fade + d / 1.2 * (this.has ? 1 : 0)); let left = 0;
    this.age += d; if (!this.calm && (this.drift || this.yaw)) this.head = this.yaw + .12 * Math.sin(this.age * this.drift); const trip = this.trip; if (this.rail) { const q = this.rail; this.at = onEarth(q.p[0], q.p[1]); this.dist = q.dist; this.pitch = q.pitch; this.spin = [0, 0, 0]; this.vd = this.vp = 0; } else if (trip) { trip.t = Math.min(trip.s, trip.t + dt); const k = trip.t / trip.s, m = k < .5 ? 8 * k ** 4 : 1 - 8 * (1 - k) ** 4, an = Math.acos(Math.max(-1, Math.min(1, dot(trip.a, trip.b)))), s = Math.sin(an); this.at = an < 1e-4 ? trip.b : unit(add(mul(trip.a, Math.sin((1 - m) * an) / s), mul(trip.b, Math.sin(m * an) / s))); const up = Math.sin(Math.PI * Math.min(1, m)) ** 1.2; this.dist = trip.d0 + (trip.d1 - trip.d0) * m + trip.hop * .55 * up; this.pitch = trip.p0 + (trip.p1 - trip.p0) * m - 26 * Math.min(1, trip.hop) * up; if (trip.dive) { const o = 1 - (1 - Math.min(1, k / .45)) ** 3, z = Math.max(0, (k - .52) / .48) ** 2.6; this.dist = (trip.d0 + (trip.d1 - trip.d0) * o + trip.hop * .55 * up) * (1 - .93 * z); this.pitch = (trip.p0 + (34 - trip.p0) * o) * (1 - z) + 6 * z; } this.spin = [0, 0, 0]; if (k >= 1) this.trip = null; }
    else if (this.near) {   // a turn that speeds up and slows down as a hand would, whatever it was doing before
      const ax = cross(this.at, this.to), s = Math.hypot(...ax), an = Math.atan2(s, dot(this.at, this.to)), dir: V3 = s > 1e-7 ? mul(ax, 1 / s) : [0, 1, 0]; left = an; const k = 11, c = 2 * Math.sqrt(k); this.spin = add(this.spin, mul(add(mul(dir, Math.min(an, .9 + an * .25) * k), mul(this.spin, -c)), d));
    } else { const v: V3 = [0, -.045, 0]; this.spin = add(this.spin, mul(add(v, mul(this.spin, -1)), Math.min(1, d * 2.2))); const la = Math.asin(this.at[1]) / R; if (Math.abs(la - 26) > .2) { const e = unit(cross([0, 1, 0], this.at)); this.spin = add(this.spin, mul(e, (la - 26) * .0016 * d * 10)); } }
    const w = Math.hypot(...this.spin); if (w > 1e-9) { const ax = mul(this.spin, 1 / w), t = w * d, c = Math.cos(t), s = Math.sin(t), p = this.at; this.at = unit(add(add(mul(p, c), mul(cross(ax, p), s)), mul(ax, dot(ax, p) * (1 - c)))); }
    if (!trip && !this.rail) { const far = this.near ? Math.min(1, left / .75) : 1, gd = this.near ? f.close + (f.far * .92 - f.close) * ease(far) : f.far, gp = this.near ? 57 - 33 * ease(far) : 24; this.vd += ((gd - this.dist) * 13 - this.vd * 7.2) * d; this.dist += this.vd * d; this.vp += ((gp - this.pitch) * 13 - this.vp * 7.2) * d; this.pitch += this.vp * d; }
    let mv = (this.trip ? 1 : 0) + w * 40 + slid + Math.abs(this.vd) + Math.abs(this.vp) * .1 + (this.fade < 1 ? 1 : 0); const here = this.timed || !this.trip && left < .16;
    for (const b of [...this.beams, ...this.gone]) { if (b.on && !here) continue; if (b.wait > 0) { b.wait -= d; mv = 1; if (b.wait > 0) continue; b.fall += b.wait / FALL; } if (b.on && b.fall > 0) { mv = 1; b.fall = Math.max(0, b.fall - d / FALL); b.k = Math.max(b.k, .05); if (b.fall > 0) continue; b.k = b.no ? .5 : .82; b.v = b.no ? 0 : 6; this.strike(b); if (b.spread) this.wave(b.spread, 1.25); const [x, y] = this.seen(b.r); this.onland({ i: b.i, n: b.n, x, y, sure: b.sure > .5, ...(b.no ? { no: true } : {}) }); if (b.no) b.on = 0; } if (b.hit > 0) { b.hit = Math.max(0, b.hit - d * 3.2); mv = 1; } b.v += ((b.on - b.k) * (b.on ? 60 : 120) - b.v * (b.on ? 11 : 22)) * d; b.k = Math.max(0, b.k + b.v * d); const h = this.hot === b.id ? 1 : 0; b.hot += (h - b.hot) * Math.min(1, d * 9); mv += Math.abs(b.v) + Math.abs(h - b.hot); if (this.all && b.sure < 1) { b.sure = Math.min(1, b.sure + d * 1.6); mv = 1; } }
    this.gone = this.gone.filter((b) => b.k > .01); for (const x of this.waves) if (x.r < 3.6) { x.r += d * (.35 + x.r * 1.3) * x.v; mv = 1; } for (const x of this.rings) { x.r += d * (.20 * Math.exp(-x.r * 9) + .02); x.a *= Math.exp(-d * 4.6); mv = 1; } this.rings = this.rings.filter((x) => x.a > .012);
    for (const x of this.sparks) { x.q = add(x.p, mul(sub(x.p, x.q), .35)); x.t += d; x.v = add(mul(x.v, Math.exp(-d * 2.4)), mul(x.p, -.62 * d)); x.p = add(x.p, mul(x.v, d)); mv = 1; } this.sparks = this.sparks.filter((x) => x.t < x.m); if (this.bump > .001 || this.lift > .001) { this.bump *= Math.exp(-d * 6.5); this.lift *= Math.exp(-d * 7.5); mv = 1; }
    { const { M, V } = this.camera(), g = add(this.was, mul(this.at, -1)), k = Math.min(1, 1 / (60 * Math.max(d, .004))) / this.dist * .62, x = (g[0] * M[0] + g[1] * M[1] + g[2] * M[2]) / V[2] * k, y = (g[0] * M[3] + g[1] * M[4] + g[2] * M[5]) / V[3] * k, l = Math.hypot(x, y), c = l > .16 ? .16 / l : 1; this.mb = this.calm ? [0, 0] : [x * c, y * c]; this.was = this.at; const z = this.trip ? 1 + .26 * Math.min(1, l * 7) : 1; this.zoom += (z - this.zoom) * Math.min(1, d * 14); } { const g = (this.all || this.waves.length ? 1 : 0) - this.glow; this.glow += g * Math.min(1, d * 2); mv += Math.abs(g); }
    this.still = mv > .004 ? 0 : this.still + 1;
  }
  private use(n: string, to: Pic | null, w = to ? to.w : this.w, h = to ? to.h : this.h) { const gl = this.gl, p = this.P[n]; gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, w, h); return p.u; }
  private tex(u: Prog["u"], name: string, i: number, t: WebGLTexture) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[name], i); }
  private fill() { const gl = this.gl; gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /** The camera: V is where the middle is and how wide it sees, M how it's turned, C where it is; k how far down it has come. */
  private camera(): { V: [number, number, number, number]; M: Float32Array; C: V3; k: number } {
    const f = this.f, as = this.w / Math.max(1, this.h), n = this.at, e = unit(cross([0, 1, 0], n)), no = cross(n, e), s = this.calm ? 0 : this.bump * this.bump, A = this.age, p = this.pitch * R, h = this.head + s * .016 * Math.sin(A * 61), y: V3 = add(mul(no, Math.cos(h)), mul(e, Math.sin(h))), z = add(mul(n, Math.cos(p)), mul(y, -Math.sin(p))), up = add(mul(n, Math.sin(p)), mul(y, Math.cos(p))), x = cross(up, z), C = add(n, mul(z, this.dist * (1 - s * .028))), k = ease((f.far - this.dist) / (f.far - f.close)), F = FOV * this.zoom;
    return { V: [f.ox * (.72 + .28 * k) + s * .018 * Math.sin(A * 47 + 1), f.oy * k + (1 - k) * (f.side ? -.42 : -.24) + s * .030 * Math.sin(A * 53), F * as, F], M: new Float32Array([...x, ...up, ...z]), C, k };
  }
  draw(seed = 0): void {
    const { hdr, low, glows: g } = this; if (this.dead || !this.has || !hdr || !low) return; if (this.city?.on) { const c = this.city, f = this.f, w = Math.max(2, Math.round(this.w * this.k)), h = Math.max(2, Math.round(this.h * this.k)); c.as = this.w / Math.max(1, this.h); c.cloud = this.cloud; c.draw({ hdr, glows: g, w, h, px: this.u * this.k, ev: this.ev, fade: ease(this.fade), seed, Q: [f.dark, f.from, f.till, f.side], foot: [f.foot, f.low, f.low + .12] }); return; } const gl = this.gl, f = this.f, { V, M, C, k } = this.camera(), rg = new Float32Array(32), ra = new Float32Array(8), rc = new Float32Array(8), wv = new Float32Array(32), rn = this.rings.length, wn = this.waves.length;
    this.rings.forEach((x, i) => { rg.set([...x.c, x.r], i * 4); ra[i] = x.a; rc[i] = x.cold; }); this.waves.forEach((x, i) => wv.set([...x.c, x.r], i * 4)); const cam = (u: Prog["u"]) => { gl.uniform4f(u.V, ...V); gl.uniformMatrix3fv(u.M, false, M); gl.uniform3f(u.CA, C[0], C[1], C[2]); }, rung = (u: Prog["u"]) => { gl.uniform1i(u.RN, rn); if (!rn) return; gl.uniform4fv(u.RG, rg); gl.uniform1fv(u.RA, ra); if (u.RC) gl.uniform1fv(u.RC, rc); };
    const w = Math.max(2, Math.round(this.w * this.k)), h = Math.max(2, Math.round(this.h * this.k)), lw = Math.ceil(w / 2), lh = Math.ceil(h / 2), px = this.u * this.k, part = (u: WebGLUniformLocation | null, t: Pic, a: number, b: number) => gl.uniform4f(u, a / t.w, b / t.h, (a - .5) / t.w, (b - .5) / t.h);
    gl.disable(gl.BLEND); const now = new Float32Array([...V, ...M, ...C, lw, rn, 1, lh]); if (rn || now.some((x, i) => x !== this.stood[i])) { const u = this.use("low", low, lw, lh); cam(u); rung(u); this.tex(u, "L", 0, this.land); this.fill(); } this.stood = now;
    gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    let u = this.use("line", hdr, w, h); cam(u); gl.uniform2f(u.PX, 2 / w, 2 / h); gl.uniform1f(u.W, .34 * px); const st = .45 + .55 * k; this.lines.forEach(([v, n], i) => { const q = (i ? .54 * st : 1) * 1.12; gl.uniform3f(u.C, .024 * q, .042 * q, .076 * q); gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); });
    u = this.use("pts", hdr, w, h); cam(u); gl.uniform1f(u.PX, px); gl.uniform1f(u.SZ, 1.7); gl.uniform1f(u.LM, px); rung(u); gl.uniform1i(u.WN, wn); if (wn) gl.uniform4fv(u.WV, wv); gl.uniform1f(u.GB, this.glow); gl.uniform1f(u.A, .62 * this.lamp); gl.bindVertexArray(this.pts); gl.drawArrays(gl.POINTS, 0, this.np);
    const all = [...this.beams, ...this.gone].filter((b) => b.k > .004).slice(0, 80), old = this.kept.filter((q) => !this.beams.length || !this.near || dot(q.r, this.to) < .999995); if (all.length || old.length) { u = this.use("beam", hdr, w, h); cam(u); gl.uniform2f(u.PX, 2 / w, 2 / h); gl.uniform1f(u.W, 20 * px * (f.side ? .85 : 1)); gl.uniform1f(u.N, Math.max(.28, 1.15 - all.length * .07)); const d = new Float32Array((all.length + old.length) * 8); old.forEach((q, i) => d.set([...q.r, q.h, .62, 1, 0, 0], i * 8)); all.forEach((b, i) => d.set([...b.r, b.h, b.k, b.sure, b.hot + b.hit * b.hit * 1.5, b.fall], (old.length + i) * 8)); gl.bindBuffer(gl.ARRAY_BUFFER, this.bb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.bindVertexArray(this.bv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, all.length + old.length); }
    if (this.posts.length && this.tv) { const l = this.posts, d = new Float32Array(l.length * 8); l.forEach((x, i) => { d[i * 8] = x.r[0]; d[i * 8 + 1] = x.r[1]; d[i * 8 + 2] = x.r[2]; d[i * 8 + 3] = x.h; d[i * 8 + 4] = x.p; d[i * 8 + 5] = x.open; d[i * 8 + 6] = x.hit * x.hit; d[i * 8 + 7] = x.hot; }); gl.bindBuffer(gl.ARRAY_BUFFER, this.tb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); const fit = Math.min(1, 9 / Math.sqrt(l.length));
      u = this.use("hoop", hdr, w, h); cam(u); gl.uniform1f(u.S, .0125 * (.55 + .45 * fit) * (.4 + .6 * this.slim)); gl.bindVertexArray(this.hv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.length); u = this.use("post", hdr, w, h); cam(u); gl.uniform2f(u.PX, 2 / w, 2 / h); gl.uniform1f(u.W, 20 * px * (.6 + .4 * fit) * this.slim); gl.uniform1f(u.N, .35 + .35 * fit); gl.bindVertexArray(this.tv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.length); }
    if (this.sky?.length && this.kv) { u = this.use("star", hdr, w, h); gl.uniform2f(u.PX, 2 / w, 2 / h); gl.uniform1f(u.W, 5 * px); gl.bindBuffer(gl.ARRAY_BUFFER, this.kb); gl.bufferData(gl.ARRAY_BUFFER, this.sky, gl.DYNAMIC_DRAW); gl.bindVertexArray(this.kv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.sky.length / 4); }
    if (this.sparks.length) { u = this.use("spark", hdr, w, h); cam(u); gl.uniform2f(u.PX, 2 / w, 2 / h); gl.uniform1f(u.W, 2.6 * px); const l = this.sparks, d = new Float32Array(l.length * 8); l.forEach((x, i) => d.set([...x.q, ...x.p, (1 - x.t / x.m) ** 1.4 * 2.2, x.warm], i * 8)); gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.bindVertexArray(this.sv); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, l.length); }
    gl.disable(gl.BLEND); u = this.use("box", g[0]); cam(u); gl.uniform2f(u.S, 1 / hdr.w, 1 / hdr.h); part(u.K, hdr, w, h); part(u.KL, low, lw, lh); this.tex(u, "F", 0, hdr.t); this.tex(u, "L", 1, low.t); this.fill();
    for (let i = 1; i < 4; i++) { u = this.use("down", g[i]); gl.uniform2f(u.S, 1 / g[i - 1].w, 1 / g[i - 1].h); this.tex(u, "F", 0, g[i - 1].t); this.fill(); }
    for (let i = 4; i < 7; i++) { u = this.use("up", g[i]); gl.uniform2f(u.S, 1 / g[i - 1].w, 1 / g[i - 1].h); this.tex(u, "F", 0, g[i - 1].t); this.tex(u, "G", 1, g[6 - i].t); this.fill(); }
    u = this.use("dev", null); cam(u); this.tex(u, "F", 0, hdr.t); this.tex(u, "B", 1, g[6].t); this.tex(u, "L", 2, low.t); part(u.K, hdr, w, h); part(u.KL, low, lw, lh); gl.uniform1f(u.EV, this.ev + this.lift * .55); gl.uniform2f(u.MB, this.mb[0], this.mb[1]); gl.uniform1f(u.FA, ease(this.fade)); gl.uniform1f(u.SD, seed); gl.uniform4f(u.Q, f.dark, f.from, f.till, f.side); gl.uniform3f(u.T, f.foot, f.low, f.low + .12); gl.uniform1f(u.AS, this.w / Math.max(1, this.h)); gl.uniform3f(u.C, ...this.cloud); this.fill();
  }
}
