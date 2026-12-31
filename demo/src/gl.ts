/* The picture: the room under any mix of its lights, the way out to the street, and the Earth made of permissions. One canvas, in light's own
   numbers until the last step, which develops it as film would.

   It is drawn at the screen's own resolution, so each thing costs what it needs and no more. The room's lights are mixed only when one of
   them changes, small while it does and larger once it holds still; what the eye calls sharp (every edge, every grain of wood) comes from one more
   picture, four times as fine, laid over the mix. The ground of the Earth is worked out for one pixel in four and its lights, its coasts and
   the edge of the ball for every one. The glow is made a sixteenth the size. */
import { globe } from "../../src/site/askEarth";
export type RoomMeta = { w: number; h: number; mw?: number; mh?: number; fine?: number; K: number; iz: [number, number]; lights: { n: string; l: number; c: number; g: number; m: number; k: number }[]; pics: string[] };
export type Look = {
  room: { on: number; w: Record<string, [number, number, number]>; zoom: number; cx: number; cy: number; px: number; py: number; blur?: number };
  way: { on: number; amb: number; lamps: number; sign: number; k: number; cx: number; cy: number; hole: number; still: number };
  globe: { on: number; lat: number; lon: number; alt: number; ox: number; oy: number; pts: number; land: number; line: number; st: number; sun: number; dawn: number; size: number; reach: number; home: [number, number] }; globes: Look["globe"][];
  papers: Paper[]; vw: number; vh: number; board: number;
  ev: number; fade: number; white: number; scrim: number; grain: number; bloom: number; tint: [number, number, number];
};
export type Paper = { i: number; x: number; y: number; w: number; h: number; k: number; R: Float32Array; o: number; t: number; br: number; glow: number; hot: number; li: [number, number]; shade: number; blur: number };
type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
const VS = `#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const HEAD = `#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 v;out vec4 o;`;
/* the lights that are on, added up: as big as their pictures, and turned as they are */
const MIX = (n: number, pics: number) => HEAD + `
uniform sampler2DArray R;uniform sampler2D C0,C1;uniform vec3 W[${n}];uniform vec2 E[${n}];uniform int H[${pics}];uniform int G[${pics}];
float dec(float s,vec2 e){return (exp2(s*e.y)-1.)/e.x;}
void main(){vec3 a=vec3(0.),b=vec3(0.);for(int i=0;i<${pics};i++){if(H[i]==0)continue;vec3 s=texture(R,vec3(v,float(i))).rgb;int j=i*3;vec3 t=dec(s.r,E[j])*W[j]+dec(s.g,E[j+1])*W[j+1]+dec(s.b,E[j+2])*W[j+2];if(G[i]==0)a+=t;else b+=t;}
vec3 c0=texture(C0,v).rgb,c1=texture(C1,v).rgb;o=vec4(a*c0*c0*8.+b*c1*c1*8.,1.);}`;
/* the room as it's seen: the mix, moved a little by how far away each thing is, and the fine picture's detail over it */
const ROOM = HEAD + `
uniform sampler2D X,D,Z,T;uniform vec3 M0,M1,M2;uniform float BD,DK;uniform vec4 V;uniform vec2 P;uniform vec2 I;uniform float A;
void main(){vec2 q=vec2(v.x,1.-v.y);q=(q-.5)*V.zw+V.xy;float d=mix(I.x,I.y,texture(Z,q).r);float d2=mix(I.x,I.y,texture(Z,q+P*(d-.17)).r);q+=P*(min(d,d2)*.5+max(d,d2)*.5-.17);q=clamp(q,vec2(.0005),vec2(.9995));
vec3 c=texture(X,q).rgb*exp2((texture(D,q).r-.5)*DK);if(BD>0.){vec3 h3=vec3(dot(M0,vec3(q,1.)),dot(M1,vec3(q,1.)),dot(M2,vec3(q,1.)));vec2 t=h3.xy/h3.z;if(h3.z>0.&&t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)c+=vec3(1.,.97,.92)*texture(T,t).r*BD;}o=vec4(c*A,1.);}`;
/* a picture of the way out: light in logarithms, as the frames are kept; around it, as it goes away, the dark */
const WAY = HEAD + `
uniform sampler2D F,S0,S1,S2,T,T2,D;uniform vec3 N0,N1,N2;uniform float BD,DK;uniform vec4 V;uniform float A,X,U,HO,ST;uniform vec3 W;uniform vec4 Q0,Q1,Q2;uniform vec3 M0,M1,M2;uniform float AS;
vec3 dec(vec3 s,vec2 e){return (exp2(s*e.y)-1.)/e.x;}
void main(){vec2 q=vec2(v.x,1.-v.y);q=(q-.5)*V.zw+V.xy;vec2 g=(q-.5)*vec2(AS,1.);float out_=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);vec2 e=smoothstep(vec2(0.),vec2(HO),min(q,1.-q)+1e-4);float edge=HO>0.?e.x*e.y:1.;
vec3 c=vec3(0.);if(ST<1.)c+=dec(texture(F,q).rgb,Q1.zw)*(1.-ST)*W.y;if(ST>0.){c+=ST*(dec(texture(S0,q).rgb,Q0.xy)*W.x+dec(texture(S1,q).rgb,Q0.zw)*W.y+dec(texture(S2,q).rgb,Q1.xy)*W.z)*exp2((texture(D,q).r-.5)*DK);}
if(BD>0.){vec3 n=vec3(dot(N0,vec3(q,1.)),dot(N1,vec3(q,1.)),dot(N2,vec3(q,1.)));vec2 u=n.xy/n.z;if(n.z>0.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c+=vec3(1.,.97,.92)*texture(T2,u).r*BD*step(c.r*1.25,c.b)*smoothstep(.01,.04,c.b);}
vec3 h=vec3(dot(M0,vec3(q,1.)),dot(M1,vec3(q,1.)),dot(M2,vec3(q,1.)));vec2 t=h.xy/h.z;if(h.z>0.&&t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){vec4 s=texture(T,t);c=mix(c,vec3(.018,.02,.024)*(W.y*.6+.4),s.a*.55*(1.-W.z));c+=vec3(1.,.84,.62)*(s.r*3.4+s.g*.34)*W.z;}
o=vec4(c*A*out_*edge,1.);}`;
const THREE = HEAD + `uniform sampler2D F;uniform int N;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=vec4(texelFetch(F,p,0).r,texelFetch(F,p+ivec2(0,N),0).r,texelFetch(F,p+ivec2(0,2*N),0).r,1.);}`;
/* the glow begins a sixteenth the size: four looks see all sixteen pixels */
const BOX = HEAD + `uniform sampler2D F;uniform vec2 S;uniform vec4 K;void main(){vec2 q=v*K.xy;vec3 r=vec3(0.);for(int i=0;i<4;i++)r+=min(texture(F,min(q+S*vec2(i<2?-1.:1.,(i&1)==0?-1.:1.),K.zw)).rgb,vec3(24.));o=vec4(r*.25,1.);}`;
const DOWN = HEAD + `uniform sampler2D F;uniform vec2 S;void main(){vec3 a=texture(F,v+S*vec2(-1,-1)).rgb+texture(F,v+S*vec2(1,-1)).rgb+texture(F,v+S*vec2(-1,1)).rgb+texture(F,v+S*vec2(1,1)).rgb,b=texture(F,v+S*vec2(-2,0)).rgb+texture(F,v+S*vec2(2,0)).rgb+texture(F,v+S*vec2(0,-2)).rgb+texture(F,v+S*vec2(0,2)).rgb,c=texture(F,v).rgb;o=vec4(a*.15+b*.07+c*.12,1.);}`;
/* and comes back up through its sizes, a share of each */
const UP = HEAD + `uniform sampler2D F,G;uniform vec2 S,Y;void main(){vec3 r=texture(F,v).rgb*4.;r+=(texture(F,v+S*vec2(-1,0)).rgb+texture(F,v+S*vec2(1,0)).rgb+texture(F,v+S*vec2(0,-1)).rgb+texture(F,v+S*vec2(0,1)).rgb)*2.;r+=texture(F,v+S*vec2(-1,-1)).rgb+texture(F,v+S*vec2(1,-1)).rgb+texture(F,v+S*vec2(-1,1)).rgb+texture(F,v+S*vec2(1,1)).rgb;o=vec4(r/16.*Y.x+texture(G,v).rgb*Y.y,1.);}`;
const DEV = HEAD + `
uniform sampler2D F,B;uniform vec4 K;uniform float EV,FA,WH,SC,GR,BL,SD,AS;uniform vec3 TI;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 agx(vec3 c){const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104),n=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
c=m*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x=c*c,y=x*x;c=15.5*y*x-40.14*y*c+31.96*y-6.868*x*c+.4298*x+.1191*c-.00232;float l=max(0.,dot(c,vec3(.2126,.7152,.0722)));c=pow(max(c,0.),vec3(1.2));l=pow(l,1.2);c=l+1.14*(c-l);return clamp(n*c,0.,1.);}
void main(){vec4 c4=texture(F,min(v*K.xy,K.zw));vec3 c=c4.rgb,b=texture(B,v).rgb;c=mix(c,b,BL*(1.-.88*clamp(c4.a,0.,1.)));vec2 g=(v-.5)*vec2(AS,1.);float r=dot(g,g);c*=mix(1.,smoothstep(1.45,.12,r),.52);float wl=clamp(WH*2.5-(1.-v.x)*1.5,0.,1.);wl*=wl*(3.-2.*wl);c*=TI*exp2(EV+wl*7.);c+=vec3(1.,.965,.92)*wl*wl*9.;
c=agx(c);float s=SC*smoothstep(.62,0.,v.y)*smoothstep(1.05,.0,v.x*.8);c*=1.-s*.78;float n=h(gl_FragCoord.xy+SD*vec2(37.,17.))-.5;float l=dot(c,vec3(.33));c+=n*GR*(1.-.65*l);c=mix(c,vec3(1.),smoothstep(.55,1.,wl));c*=FA;o=vec4(c,1.);}`;
/* the ground, which is soft: past the edge of the ball it goes on as it was there, so nothing bleeds in */
const LOW = HEAD + `
uniform sampler2D L;uniform vec4 V;uniform mat3 M;uniform vec3 CA;uniform float LA,DW;uniform vec3 SU;
void main(){vec2 p=(v*2.-1.-V.xy)*V.zw;vec3 d=normalize(M*vec3(p,-1.));float b=dot(CA,d),q=b*b-dot(CA,CA)+1.;vec3 n=normalize(CA+d*(-b-sqrt(max(q,0.))));float t=textureLod(L,vec2(atan(n.x,n.z)/6.2831853+.5,.5-asin(clamp(n.y,-1.,1.))/3.14159265),0.).r,f=clamp(1.-dot(n,-d),0.,1.),s=dot(n,SU),day=smoothstep(-.12,.5,s)*DW;
vec3 c=mix(vec3(.0009,.0016,.0034),vec3(.0030,.0046,.0080),t*LA)+vec3(.010,.022,.055)*pow(f,3.2)*.55;if(DW>0.)c+=mix(vec3(.05,.11,.22),vec3(.42,.48,.50),t)*day*.9+vec3(1.,.42,.16)*exp(-(s+.02)*(s+.02)*81.)*DW*.35;o=vec4(c,1.);}`;
/* where the ball ends, to a part of a pixel; the air around it; and the sun */
const SKY = HEAD + `
uniform sampler2D L;uniform vec4 V,KL;uniform mat3 M;uniform vec3 CA;uniform float A,DW;uniform vec3 SU;
void main(){vec2 p=(v*2.-1.-V.xy)*V.zw;vec3 d=normalize(M*vec3(p,-1.));float b=dot(CA,d),r=length(CA-d*b),w=fwidth(r),k=b<0.?clamp((r-1.)/w+.5,0.,1.):1.;vec3 c=texture(L,min(v*KL.xy,KL.zw)).rgb;
if(k>0.){float h=max(r-1.,0.);vec3 a=vec3(.010,.026,.068)*(exp(-h*16.)+.22*exp(-h*4.5))*.75;if(DW>0.)a+=(vec3(.9,.55,.34)*exp(-h*9.)+vec3(.22,.42,.95)*exp(-h*22.))*smoothstep(-.35,.9,dot(normalize(CA-d*b),SU))*DW*1.5;c=mix(c,a,k);}
if(DW>0.){float u=max(0.,dot(d,SU));c+=DW*(vec3(1.,.93,.82)*(pow(u,2600.)*70.+pow(u,240.)*3.2+pow(u,26.)*.5))*smoothstep(.985,1.012,r+(r>=1.?.05:0.)+(b>0.?1.:0.));}o=vec4(c*A,1.);}`;
const PV = `#version 300 es
precision highp float;in vec3 a;in vec2 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform float PX,TW,SZ,LM,RV;uniform vec3 HM;out float f;out float w;
void main(){vec3 d=a-CA;vec3 q=transpose(M)*d;vec4 at=vec4(q.xy/V.zw+V.xy*(-q.z),0.,-q.z);float dist=length(d),face=-dot(a,d)/dist,e=RV-acos(clamp(dot(a,HM),-1.,1.));if(face<-.02||e<=0.||at.w<=0.||any(greaterThan(abs(at.xy),vec2(at.w*1.1)))){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}gl_Position=at;float base=PX*SZ/max(.02,pow(dist,.62));gl_PointSize=clamp(base*(.75+k.x*.9),1.,26.*LM);f=smoothstep(-.02,.22,face)*(.35+k.x*.95)*(.86+.14*sin(TW*(1.+k.y*2.)+k.y*40.))*clamp(base,.12,1.);f*=smoothstep(0.,.05,e)*(1.+5.*exp(-max(e,0.)*9.));w=k.y;}`;
const PF = `#version 300 es
precision highp float;in float f;in float w;uniform float A;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;vec3 c=mix(vec3(1.,.66,.34),vec3(1.,.90,.74),w);o=vec4(c*f*exp(-r*3.2)*A,1.);}`;
const TV = `#version 300 es
precision highp float;in vec3 a;in vec2 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform float PX,SZ;out float f;void main(){vec3 d=a-CA;vec3 q=transpose(M)*d;float face=dot(a,normalize(CA-a));gl_Position=vec4(q.xy/V.zw+V.xy*(-q.z),0.,-q.z);gl_PointSize=PX*SZ*(1.+1.6*k.y);f=smoothstep(-.02,.15,face)*k.x;}`;
const TF = `#version 300 es
precision highp float;in float f;uniform float A;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;o=vec4(vec3(1.,.80,.52)*(exp(-r*r*26.)*9.+exp(-r*r*5.)*.55)*f*A,1.);}`;

/* a sheet of paper: the agency's page, the answers on it (each with the moment it's written), and at the end only light */
const SV = `#version 300 es
precision highp float;in vec2 a;uniform mat3 R;uniform vec4 C;uniform vec4 S;out vec2 q;out float sh;void main(){vec2 p=(a-.5)*(1.+S.zw)*S.xy;q=(a-.5)*(1.+S.zw)+.5;vec3 r=R*vec3(p,0.);float w=1.-r.z/2600.;vec2 c=C.xy+r.xy/w;sh=r.z;gl_Position=vec4((c/C.zw*2.-1.)*vec2(1.,-1.)*w,0.,w);}`;
const SF = `#version 300 es
precision highp float;in vec2 q;in float sh;uniform sampler2D F,K;uniform float A,TI,BR,GL,HOT;uniform vec2 LI;out vec4 o;
void main(){vec2 e=min(q,1.-q)/max(fwidth(q),vec2(1e-6));float a=clamp(min(e.x,e.y)+.5,0.,1.);vec2 u=clamp(q,0.,1.);vec3 f=texture(F,u).rgb;f=pow(f,vec3(3.5));vec4 k=texture(K,u);float t=k.g*10.;float on=smoothstep(-.02,.05,TI-t)*step(k.g,.995);
float wr=on*smoothstep(.08,.2,k.b);f*=mix(vec3(1.),vec3(.56,.72,1.),wr*(1.-smoothstep(.4,.6,k.b))*(.34+.66*exp(-max(TI-t,0.)*1.5)));f=mix(f,vec3(.0025,.012,.125),pow(k.r,.5)*on*.98);float h=on*step(.5,k.b)*max(HOT>0.?0.:.40,HOT>0.?HOT:(.95-(TI-t)*.42));f*=mix(vec3(1.),vec3(1.,.63,.20),h);
float l=1.+LI.x*(u.x-.5)+LI.y*(u.y-.5);l*=.80+.20*smoothstep(0.,2.6,min(e.x,e.y));vec3 c=f*BR*l;c=mix(c,(f*.35+.65)*vec3(1.,.70,.38)*BR*(1.+GL*14.),smoothstep(0.,.55,GL));o=vec4(c,a*A);}`;
const HF = `#version 300 es
precision highp float;in vec2 q;in float sh;uniform float A,RR;uniform vec2 SS;out vec4 o;void main(){vec2 d=abs(q-.5)*SS-SS*.5+RR*.35;float s=length(max(d,0.))+min(max(d.x,d.y),0.);float v=1.-smoothstep(-RR*.65,RR,s);o=vec4(0.,0.,0.,A*v*v);}`;
/* a coast: a ribbon of light as wide on one screen as on another, and smooth at its edges */
const LV = `#version 300 es
precision highp float;in vec2 a;in vec3 r;in vec3 k;uniform mat3 M;uniform vec3 CA;uniform vec4 V;uniform vec2 PX;uniform float W;out float f;out float e;
void main(){vec3 m=(r+k)*.5,p=transpose(M)*(r-CA),q=transpose(M)*(k-CA);float face=dot(normalize(m),normalize(CA-m));e=0.;f=0.;if(face<0.||p.z>-.0002||q.z>-.0002){gl_Position=vec4(2.,2.,2.,1.);return;}
vec2 A=(p.xy/V.zw/-p.z+V.xy)/PX,B=(q.xy/V.zw/-q.z+V.xy)/PX,d=B-A;d/=max(length(d),1e-4);e=a.y*(W+1.);f=smoothstep(0.,.25,face);gl_Position=vec4((mix(A,B,a.x)+vec2(-d.y,d.x)*e)*PX,0.,1.);}`;
const LF = `#version 300 es
precision highp float;in float f;in float e;uniform vec3 C;uniform float W;out vec4 o;void main(){o=vec4(C*f*clamp(W+.5-abs(e),0.,1.),1.);}`;

type Pic = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };
export class Stage {
  gl: WebGL2RenderingContext; w = 0; h = 0; u = 1; /** The share of the screen's pixels drawn, along each side: src/site/steady.ts says how many this machine can do in time. */ k = 1; meta: RoomMeta | null = null; private P: Record<string, Prog> = {}; private making: [string, WebGLProgram, WebGLShader[]][] = []; private quad: WebGLVertexArrayObject; private tex: Record<string, WebGLTexture> = {}; private hdr: Pic | null = null; private low: Pic | null = null; private glows: Pic[] = []; private mixed: Pic | null = null; private quick: Pic | null = null; private shown: Pic | null = null; private rested = 0; private mixOf = new Float32Array(0); private lowOf = new Float32Array(27); private np = 0; private pv: WebGLVertexArrayObject | null = null; private tv: WebGLVertexArrayObject | null = null; private tb: WebGLBuffer | null = null; private nt = 0; private strip: WebGLVertexArrayObject; private forms: { f: WebGLTexture; k: WebGLTexture }[] = []; private lines: [WebGLVertexArrayObject, number][] = []; half = false; ready = { room: false, way: false, still: false, land: false }; private E = new Float32Array(0); private slot: Record<string, number> = {}; quads: { q0: number[]; q1: number[] } = { q0: [1, 1, 1, 1], q1: [1, 1, 1, 1] }; clip: HTMLVideoElement | null = null;
  constructor(public canvas: HTMLCanvasElement, private film = false) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: film }); if (!gl) throw new Error("webgl2"); this.gl = gl; this.half = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float"); gl.getExtension("OES_texture_float_linear");
    this.quad = gl.createVertexArray()!; gl.bindVertexArray(this.quad); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const [n, f] of [["room", ROOM], ["way", WAY], ["box", BOX], ["down", DOWN], ["up", UP], ["dev", DEV], ["low", LOW], ["sky", SKY], ["three", THREE]] as const) this.make(n, VS, f); this.make("pts", PV, PF); this.make("town", TV, TF); this.make("line", LV, LF); this.make("paper", SV, SF); this.make("shade", SV, HF); this.strip = gl.createVertexArray()!; gl.bindVertexArray(this.strip); { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
    for (const n of ["F", "S0", "S1", "S2", "T", "T2", "L", "D", "DW"]) this.tex[n] = this.blank();
  }
  private make(n: string, vs: string, fs: string): void { const gl = this.gl, p = gl.createProgram()!, l = ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const).map(([t, src]) => { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(p, x); return x; }); ["a", "k", "r"].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); this.making.push([n, p, l]); }
  /** Whether every program has been made. They're made side by side, away from the page where the browser can; asking a program too early would make the page wait for it. */
  made(now = this.film): boolean {
    if (!this.making.length) return true; const gl = this.gl, x = gl.getExtension("KHR_parallel_shader_compile"); if (x && !now && this.making.some((m) => !gl.getProgramParameter(m[1], x.COMPLETION_STATUS_KHR))) return false;
    for (const [n, p, l] of this.making) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${n}: ${l.map((q) => gl.getShaderInfoLog(q)).join(" ")}${gl.getProgramInfoLog(p) ?? ""}`); const u: Prog["u"] = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number; for (let i = 0; i < c; i++) { const a = gl.getActiveUniform(p, i)!; u[a.name.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, a.name); } this.P[n] = { p, u }; } this.making = []; return true;
  }
  private blank() { const gl = this.gl, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); this.soft(gl.TEXTURE_2D); return t; }
  private soft(k: number) { const gl = this.gl; gl.texParameteri(k, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(k, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(k, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(k, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  picture(name: string, src: TexImageSource, small = false) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tex[name] ??= gl.createTexture()!); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); this.soft(gl.TEXTURE_2D); if (small) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); } }
  /** The room: its pictures one behind the other, so any number of its lights is one look-up each. They go in one a frame, so nothing stops while they do. */
  async roomIn(meta: RoomMeta, pics: (ImageBitmap | HTMLImageElement)[], c0: TexImageSource, c1: TexImageSource, z: TexImageSource): Promise<void> {
    const gl = this.gl, turn = () => new Promise<void>((f) => (this.film ? f() : requestAnimationFrame(() => f()))); while (!this.made()) await turn(); const w = pics[0].width, h = Math.round(pics[0].height / 3), t = (this.tex.R = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, w, h, pics.length); this.soft(gl.TEXTURE_2D_ARRAY);
    // each picture holds three lights one under another, so none borrows another's color; here they become one texel
    for (let i = 0; i < pics.length; i++) { this.stack(pics[i], (tmp) => { gl.bindTexture(gl.TEXTURE_2D, tmp); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, i); }, w, h); (pics[i] as ImageBitmap).close?.(); await turn(); }
    this.picture("C0", c0); this.picture("C1", c1); this.picture("Z", z); const n = pics.length * 3; this.make("mix", VS, MIX(n, pics.length)); while (!this.made()) await turn(); this.E = new Float32Array(n * 2).fill(1); for (const l of meta.lights) { const j = l.l * 3 + l.c; this.slot[l.n] = j; this.E[2 * j] = l.k; this.E[2 * j + 1] = Math.log2(1 + l.k * l.m); }
    this.mixed = this.pic(meta.mw ?? w, meta.mh ?? h); this.quick = this.film ? this.mixed : this.pic(w, h); this.mixOf = new Float32Array(n * 3).fill(-1); this.meta = meta; this.ready.room = true;
  }
  /** Three pictures one under another, made into the three colors of one. */
  private stack(p: TexImageSource, to: (tmp: WebGLTexture) => void, w: number, h: number): void { const gl = this.gl, fb = gl.createFramebuffer()!, tmp = gl.createTexture()!; gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tmp); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p); this.soft(gl.TEXTURE_2D); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); to(tmp); gl.viewport(0, 0, w, h); const { p: pr, u } = this.P.three; gl.useProgram(pr); gl.uniform1i(u.F, 0); gl.uniform1i(u.N, h); gl.bindTexture(gl.TEXTURE_2D, tmp); this.fill(); gl.deleteTexture(tmp); gl.deleteFramebuffer(fb); }
  /** A picture kept as its three colors one under another, so none is blurred to save room. */
  tallIn(name: string, p: TexImageSource & { width: number; height: number }) { const gl = this.gl, w = p.width, h = Math.round(p.height / 3), t = (this.tex[name] = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.soft(gl.TEXTURE_2D); this.stack(p, () => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0), w, h); }
  /** The fine picture of the room, or of the street: what is sharp in it, over whatever lights are on. `span` is how many times as bright its white is as its black, in doublings. */
  detailIn(name: "D" | "DW", p: TexImageSource, span: number) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tex[name]); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, p); this.soft(gl.TEXTURE_2D); this.fine[name] = span; }
  private fine = { D: 0, DW: 0 };
  earthIn(pts: Int16Array, line: Int16Array, n2: Int32Array) {
    const gl = this.gl, n = pts.length / 2, f = new Float32Array(n * 5), at = globe(); let s = 5; const R = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { at(pts[2 * i], pts[2 * i + 1], f, i * 5); f[i * 5 + 3] = R() ** 2.4; f[i * 5 + 4] = R(); }
    this.pv = gl.createVertexArray()!; gl.bindVertexArray(this.pv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); this.np = n;
    const q = new Float32Array((line.length / 2) * 3), end = gl.createBuffer(), all = gl.createBuffer(); for (let i = 0; i < line.length / 2; i++) at(line[2 * i], line[2 * i + 1], q, i * 3); gl.bindBuffer(gl.ARRAY_BUFFER, end); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, all); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW);
    this.lines = [[0, n2[0]], [n2[0], n2[1]]].map(([from, k]) => { const v = gl.createVertexArray()!; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, end); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, all); for (const [i, o] of [[2, 0], [1, 12]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, from * 24 + o); gl.vertexAttribDivisor(i, 1); } return [v, k]; }); this.ready.land = true;
  }
  /** A form and its answers: `i` which, the page's picture or the ink on it. Small copies are made too, so it's clean from any distance. */
  sheetIn(i: number, what: "f" | "k", src: TexImageSource) { const gl = this.gl, q = (this.forms[i] ??= { f: this.flat(255), k: this.flat(0) }); gl.bindTexture(gl.TEXTURE_2D, q[what]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); this.soft(gl.TEXTURE_2D); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  sheetsOut() { for (const q of this.forms) { this.gl.deleteTexture(q.f); this.gl.deleteTexture(q.k); } this.forms = []; }
  private flat(v: number) { const gl = this.gl, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([v, 255, v, 255])); this.soft(gl.TEXTURE_2D); return t; }
  private papers(l: Paper[], vw: number, vh: number, W: number, H: number) {
    const gl = this.gl; gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(this.strip);
    for (const p of l) { const q = this.forms[p.i]; if (!q || p.o <= .003) continue; const w = p.w * p.k, h = p.h * p.k; if (p.shade > 0) { gl.colorMask(true, true, true, false); const u = this.use("shade", this.hdr, W, H), r = p.blur, m = (2 * r) / 1; gl.uniformMatrix3fv(u.R, false, p.R); gl.uniform4f(u.C, p.x, p.y + r * .42, vw, vh); gl.uniform4f(u.S, w, h, m / w, m / h); gl.uniform2f(u.SS, w, h); gl.uniform1f(u.RR, r); gl.uniform1f(u.A, p.shade * p.o); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.colorMask(true, true, true, p.glow < .04); const u = this.use("paper", this.hdr, W, H); gl.uniformMatrix3fv(u.R, false, p.R); gl.uniform4f(u.C, p.x, p.y, vw, vh); gl.uniform4f(u.S, w, h, 4 / w, 4 / h); gl.uniform1f(u.A, p.o); gl.uniform1f(u.TI, p.t); gl.uniform1f(u.BR, p.br); gl.uniform1f(u.GL, p.glow); gl.uniform1f(u.HOT, p.hot); gl.uniform2f(u.LI, p.li[0], p.li[1]); this.at(u, "F", 0, q.f); this.at(u, "K", 1, q.k); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  }
  /** The towns that are open: where, how bright, how new. */
  towns(list: Float32Array) { const gl = this.gl; if (!this.tv) { this.tv = gl.createVertexArray()!; this.tb = gl.createBuffer(); gl.bindVertexArray(this.tv); gl.bindBuffer(gl.ARRAY_BUFFER, this.tb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); } gl.bindBuffer(gl.ARRAY_BUFFER, this.tb); gl.bufferData(gl.ARRAY_BUFFER, list, gl.DYNAMIC_DRAW); this.nt = list.length / 5; }
  private pic(w: number, h: number): Pic { const gl = this.gl, t = gl.createTexture()!; w = Math.max(2, Math.ceil(w)); h = Math.max(2, Math.ceil(h)); gl.bindTexture(gl.TEXTURE_2D, t); if (this.half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); this.soft(gl.TEXTURE_2D); const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  size(w: number, h: number) { if (w === this.w && h === this.h) return; const gl = this.gl; this.w = this.canvas.width = w; this.h = this.canvas.height = h; for (const f of [this.hdr, this.low, ...this.glows]) if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } this.hdr = this.pic(w, h); this.low = this.pic(w / 2, h / 2); this.lowOf.fill(0); this.glows = [4, 8, 16, 32, 16, 8, 4].map((n) => this.pic(w / n, h / n)); }
  private use(n: string, to: Pic | null, w = to ? to.w : this.w, h = to ? to.h : this.h) { const gl = this.gl, p = this.P[n]; gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, w, h); return p.u; }
  private at(u: Prog["u"], name: string, i: number, t: WebGLTexture, k?: number) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(k ?? gl.TEXTURE_2D, t); if (u[name]) gl.uniform1i(u[name], i); }
  private fill() { const gl = this.gl; gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  /** How a camera over a place sees: three axes and where it stands. */
  static eye(lat: number, lon: number, alt: number) { const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180, z = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], x = [Math.cos(lo), 0, -Math.sin(lo)], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return { M: new Float32Array([...x, ...y, ...z]), C: z.map((q) => q * (1 + alt)) }; }
  static FOV = Math.tan((17 * Math.PI) / 180);
  /** Where a place on the Earth is on the screen, 0 to 1, or null behind it. */
  spot(g: Look["globe"], lat: number, lon: number): [number, number, number] | null { const { M, C } = Stage.eye(g.lat, g.lon, g.alt), la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180, p = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], d = p.map((q, i) => q - C[i]), dot = (i: number) => M[3 * i] * d[0] + M[3 * i + 1] * d[1] + M[3 * i + 2] * d[2], z = -dot(2); const l = Math.hypot(d[0], d[1], d[2]), face = -(p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / l; if (z <= 0 || face < .02) return null; const as = this.w / this.h; return [(dot(0) / z / (Stage.FOV * as) + g.ox) * .5 + .5, .5 - (dot(1) / z / Stage.FOV + g.oy) * .5, face]; }
  draw(l: Look, t: number, seed: number) {
    const { hdr, low, glows: g_ } = this; if (!hdr || !low || !this.made()) return; const gl = this.gl, as = this.w / this.h, m = this.meta, w = Math.max(2, Math.round(this.w * this.k)), h = Math.max(2, Math.round(this.h * this.k)), px = this.u * this.k, part = (u: WebGLUniformLocation | null, p: Pic, a: number, b: number) => gl.uniform4f(u, a / p.w, b / p.h, (a - .5) / p.w, (b - .5) / p.h);
    // the lights are mixed first, and only if one has changed enough to be seen
    if (l.room.on > 0 && this.ready.room && m && this.mixed) {
      const n = m.pics.length * 3, W = new Float32Array(n * 3), H = new Int32Array(m.pics.length), G = new Int32Array(m.pics.length); for (const x of m.lights) { G[x.l] = x.g; const c = l.room.w[x.n]; if (!c) continue; W.set(c, this.slot[x.n] * 3); if (c[0] + c[1] + c[2] > 1e-6) H[x.l] = 1; }
      // while they change they're added up at the size of their own pictures, less than half the work; once they hold still, at the full size of the colors
      let off = 0, sum = 1e-5; for (let i = 0; i < W.length; i++) { off += Math.abs(W[i] - this.mixOf[i]); sum += W[i]; } const moved = off / sum > .0025, to = moved ? this.quick! : this.mixed; if (moved) this.rested = 0;
      if (moved || this.shown !== this.mixed && ++this.rested > 8) { this.mixOf = W; this.shown = to; gl.disable(gl.BLEND); const u = this.use("mix", to); gl.uniform3fv(u.W, W); gl.uniform2fv(u.E, this.E); gl.uniform1iv(u.H, H); gl.uniform1iv(u.G, G); this.at(u, "R", 0, this.tex.R, gl.TEXTURE_2D_ARRAY); this.at(u, "C0", 1, this.tex.C0); this.at(u, "C1", 2, this.tex.C1); this.fill(); }
    }
    const G0 = l.globes[l.globes.length >> 1], lw = Math.ceil(w / 2), lh = Math.ceil(h / 2), eyes = l.globe.on > 0 && this.ready.land ? l.globes.map((g) => { const { M, C } = Stage.eye(g.lat, g.lon, g.alt); return { g, M, C, V: [g.ox, g.oy, Stage.FOV * as, Stage.FOV] as [number, number, number, number] }; }) : [], see = (u: Prog["u"], e: { V: [number, number, number, number]; M: Float32Array; C: number[] }) => { gl.uniform4f(u.V, ...e.V); gl.uniformMatrix3fv(u.M, false, e.M); gl.uniform3f(u.CA, e.C[0], e.C[1], e.C[2]); }; let sun = [0, 0, 1];
    if (eyes.length) {   // the ground, a quarter of the pixels, while it's the same ground
      const e = eyes[eyes.length >> 1], { M } = e, a = (G0.sun * Math.PI) / 180, sl = [0, 1, 2].map((i) => M[i] * Math.sin(a) + M[3 + i] * .22 + M[6 + i] * Math.cos(a)), sn = Math.hypot(...sl); sun = sl.map((x) => x / sn); const now = new Float32Array([...e.V, ...M, ...e.C, G0.land, G0.dawn, ...sun, lw, lh, 1]);
      if (now.some((x, i) => x !== this.lowOf[i])) { gl.disable(gl.BLEND); const u = this.use("low", low, lw, lh); see(u, e); gl.uniform1f(u.LA, G0.land); gl.uniform1f(u.DW, G0.dawn); gl.uniform3f(u.SU, sun[0], sun[1], sun[2]); this.at(u, "L", 0, this.tex.L); this.fill(); this.lowOf = now; }
    }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.colorMask(true, true, true, false);
    if (l.room.on > 0 && this.ready.room && m && this.mixed) {
      const u = this.use("room", hdr, w, h), ar = m.w / m.h, k = 1 / l.room.zoom, sx = as > ar ? k : (k * as) / ar, sy = as > ar ? (k * ar) / as : k, hx = sx / 2, hy = sy / 2, cx = Math.max(hx, Math.min(1 - hx, l.room.cx)), cy = Math.max(hy, Math.min(1 - hy, l.room.cy));
      gl.uniform4f(u.V, cx, cy, sx, sy); gl.uniform2f(u.P, l.room.px, l.room.py); gl.uniform2f(u.I, m.iz[0], m.iz[1]); gl.uniform1f(u.A, l.room.on); gl.uniform1f(u.DK, this.fine.D); this.at(u, "X", 0, this.shown!.t); this.at(u, "D", 1, this.tex.D); this.at(u, "Z", 2, this.tex.Z); this.at(u, "T", 3, this.tex.T2); gl.uniform1f(u.BD, l.board); gl.uniform3fv(u.M0, this.boardM[0]); gl.uniform3fv(u.M1, this.boardM[1]); gl.uniform3fv(u.M2, this.boardM[2]); this.fill(); this.frame = { cx, cy, sx, sy };
    }
    if (l.way.on > 0 && this.ready.way) {
      const u = this.use("way", hdr, w, h), y = l.way, ar = 16 / 9, k = 1 / y.k, sx = as > ar ? k : (k * as) / ar, sy = as > ar ? (k * ar) / as : k; gl.uniform4f(u.V, .5 + (y.cx - .5) * (1 - k), .5 + (y.cy - .5) * (1 - k), sx, sy); gl.uniform1f(u.A, y.on); gl.uniform1f(u.HO, y.hole); gl.uniform1f(u.ST, y.still); gl.uniform1f(u.AS, ar); gl.uniform1f(u.DK, this.fine.DW); gl.uniform3f(u.W, y.amb, y.lamps, y.sign); gl.uniform4fv(u.Q0, this.quads.q0); gl.uniform4fv(u.Q1, this.quads.q1); gl.uniform3fv(u.M0, this.signM[0]); gl.uniform3fv(u.M1, this.signM[1]); gl.uniform3fv(u.M2, this.signM[2]);
      ["F", "S0", "S1", "S2", "T", "T2"].forEach((n, i) => this.at(u, n, i, this.tex[n])); this.at(u, "D", 6, this.tex.DW); gl.uniform1f(u.BD, l.board); gl.uniform3fv(u.N0, this.wayB[0]); gl.uniform3fv(u.N1, this.wayB[1]); gl.uniform3fv(u.N2, this.wayB[2]); this.fill(); this.wayFrame = { cx: .5 + (y.cx - .5) * (1 - k), cy: .5 + (y.cy - .5) * (1 - k), sx, sy };
    }
    if (eyes.length) { const e = eyes[eyes.length >> 1], u = this.use("sky", hdr, w, h); see(u, e); part(u.KL, low, lw, lh); gl.uniform1f(u.A, G0.on); gl.uniform1f(u.DW, G0.dawn); gl.uniform3f(u.SU, sun[0], sun[1], sun[2]); this.at(u, "L", 0, low.t); this.fill(); }
    for (const e of eyes) {   // a film's frame is open for a moment, and the lights move in it
      const g = e.g, on = g.on / eyes.length; let u: Prog["u"];
      if (this.lines.length && g.line > 0) { u = this.use("line", hdr, w, h); see(u, e); gl.uniform2f(u.PX, 2 / w, 2 / h); gl.uniform1f(u.W, Math.max(.3, .36 * h / 1080)); const k = on * g.line * (1 - .7 * g.dawn) * 1.12; this.lines.forEach(([v, n], i) => { const q = i ? .52 * g.st : 1; if (q <= 0) return; gl.uniform3f(u.C, .030 * k * q, .050 * k * q, .086 * k * q); gl.bindVertexArray(v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }); }
      if (this.pv && g.pts > 0) { u = this.use("pts", hdr, w, h); see(u, e); gl.uniform1f(u.PX, px); gl.uniform1f(u.SZ, g.size); gl.uniform1f(u.LM, px); gl.uniform1f(u.TW, t); gl.uniform1f(u.RV, g.reach); { const la = (g.home[0] * Math.PI) / 180, lo = (g.home[1] * Math.PI) / 180; gl.uniform3f(u.HM, Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)); } gl.uniform1f(u.A, on * g.pts); gl.bindVertexArray(this.pv); gl.drawArrays(gl.POINTS, 0, this.np); }
      if (this.tv && this.nt) { u = this.use("town", hdr, w, h); see(u, e); gl.uniform1f(u.PX, px); gl.uniform1f(u.SZ, 34); gl.uniform1f(u.A, on); gl.bindVertexArray(this.tv); gl.drawArrays(gl.POINTS, 0, this.nt); }
    }
    if (l.papers.length) this.papers(l.papers, l.vw, l.vh, w, h);
    gl.colorMask(true, true, true, true); gl.disable(gl.BLEND); let u = this.use("box", g_[0]); gl.uniform2f(u.S, 1 / hdr.w, 1 / hdr.h); part(u.K, hdr, w, h); this.at(u, "F", 0, hdr.t); this.fill();
    for (let i = 1; i < 4; i++) { u = this.use("down", g_[i]); gl.uniform2f(u.S, 1 / g_[i - 1].w, 1 / g_[i - 1].h); this.at(u, "F", 0, g_[i - 1].t); this.fill(); }
    for (let i = 4; i < 7; i++) { u = this.use("up", g_[i]); gl.uniform2f(u.S, 1 / g_[i - 1].w, 1 / g_[i - 1].h); gl.uniform2f(u.Y, i === 4 ? .10 : 1, [.14, .20, .56][i - 4]); this.at(u, "F", 0, g_[i - 1].t); this.at(u, "G", 1, g_[6 - i].t); this.fill(); }
    u = this.use("dev", null); this.at(u, "F", 0, hdr.t); this.at(u, "B", 1, g_[6].t); part(u.K, hdr, w, h); gl.uniform1f(u.EV, l.ev); gl.uniform1f(u.FA, l.fade); gl.uniform1f(u.WH, l.white); gl.uniform1f(u.SC, l.scrim); gl.uniform1f(u.GR, l.grain); gl.uniform1f(u.BL, l.bloom); gl.uniform1f(u.SD, seed); gl.uniform1f(u.AS, as); gl.uniform3fv(u.TI, l.tint); this.fill();
  }
  wayB: [number[], number[], number[]] = [[0, 0, 0], [0, 0, 0], [0, 0, -1]];
  boardM: [number[], number[], number[]] = [[0, 0, 0], [0, 0, 0], [0, 0, -1]];
  frame = { cx: .5, cy: .5, sx: 1, sy: 1 }; wayFrame = { cx: .5, cy: .5, sx: 1, sy: 1 }; signM: [number[], number[], number[]] = [[1, 0, 0], [0, 1, 0], [0, 0, -1]];
}
