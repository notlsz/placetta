/* The save-the-date: two families' circles come together on the day.
   One drawing for the page, the picture, the video and the link every guest opens. */
(function(root){
"use strict";
const B=root.BM,DR=root.BM_DRAW,SKY="#14B8FF",SUN="#FFDE00",DUR=7,G=.6;
/* each script gets a round, heavy hand that sits well beside the numbers */
const MP=["M PLUS Rounded 1c",900,"M+PLUS+Rounded+1c:wght@900"],HANDS=[[/[\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufeff]/,"Baloo Bhaijaan 2",800,"Baloo+Bhaijaan+2:wght@800",1],[/[\u0590-\u05ff]/,...MP,1],[/[\u0900-\u097f]/,"Baloo 2",800,"Baloo+2:wght@800"],[/[\u0980-\u09ff]/,"Baloo Da 2",800,"Baloo+Da+2:wght@800"],[/[\u0a00-\u0a7f]/,"Baloo Paaji 2",800,"Baloo+Paaji+2:wght@800"],[/[\u0a80-\u0aff]/,"Baloo Bhai 2",800,"Baloo+Bhai+2:wght@800"],[/[\u0b80-\u0bff]/,"Baloo Thambi 2",800,"Baloo+Thambi+2:wght@800"],[/[\u0c00-\u0c7f]/,"Baloo Tammudu 2",800,"Baloo+Tammudu+2:wght@800"],[/[\u0c80-\u0cff]/,"Baloo Tamma 2",800,"Baloo+Tamma+2:wght@800"],[/[\u0d00-\u0d7f]/,"Baloo Chettan 2",800,"Baloo+Chettan+2:wght@800"],[/[\u3040-\u30ff]/,...MP],[/[\u3400-\u9fff\uf900-\ufaff]/,"Chiron GoRound TC",900,"Chiron+GoRound+TC:wght@900"],[/[\u0370-\u03ff\u1f00-\u1fff\u0400-\u04ff\u1ea0-\u1ef9\u0102\u0103\u0110\u0111\u01a0\u01a1\u01af\u01b0]/,...MP]];
const hand=s=>{const h=HANDS.find(h=>h[0].test(s));return h?{n:h[1],w:h[2],css:h[3],rtl:h[4]}:{n:"Bagel Fat One",w:400,css:"Bagel+Fat+One"}};
let PUN="";const clamp=v=>v<0?0:v>1?1:v,spring=p=>p<=0?0:p>=1?1:1-Math.exp(-6.2*p)*Math.cos(8.6*p),soft=p=>{p=clamp(p);return p*p*(3-2*p)};
/* what is on the card */
function scene(q){const d=B.date(q.i),z=q.lang&&q.lang!=="en",L=root.BM_LETTERS,ph=(t,l)=>{if(t==="no")return z?"大喜之日":"The big day";const m=L[t];return(m[l]||m[Object.keys(m)[0]]).title};
 return{sc:z&&q.lang!=="hant",a:q.a,b:q.b,na:q.na,nb:q.nb,pa:ph(q.a,q.la),pb:ph(q.b,q.lb),
  top:q.top?q.top:z?(q.lang==="hant"?"這一天，請留給我們":"这一天，请留给我们"):"Save the date",
  d:z?["星期"+"日一二三四五六"[d.getUTCDay()],(d.getUTCMonth()+1)+"月"+d.getUTCDate()+"日",d.getUTCFullYear()+"年"]:[d.toLocaleDateString("en-US",{weekday:"long",timeZone:"UTC"}),d.toLocaleDateString("en-US",{month:"long",day:"numeric",timeZone:"UTC"}),String(d.getUTCFullYear())],city:q.city||""}}
async function ready(s){const t=[s.na,s.nb,s.pa,s.pb,s.top,...s.d,s.city].filter(Boolean),by={};for(const x of t){const h=hand(x);(by[h.css]||(by[h.css]={h,t:""})).t+=x}
 await Promise.all(Object.keys(by).map(c=>DR.sheet(c)));await Promise.race([Promise.all([...Object.values(by).map(({h,t})=>document.fonts.load(h.w+' 60px "'+h.n+'"',t)),...(s.sc?[document.fonts.load('900 60px "Noto Sans SC"',"，。、")]:[])]).catch(()=>{}),new Promise(r=>setTimeout(r,5000))]);
 const im=await Promise.all([s.a,s.b].map(k=>DR.pic(k).catch(()=>null)));s.ia=im[0];s.ib=im[1];return s}
/* text placed by what the eye sees, not by the font's own box */
function measure(c,x,size,max){const h=hand(x);const set=z=>{c.font=h.w+" "+z+"px "+(h.n.startsWith("Chiron")?PUN:"")+'"'+h.n+'", "M PLUS Rounded 1c", sans-serif'};set(size);let w=c.measureText(x).width;if(w>max){size=Math.max(18,size*max/w);set(size)}const m=c.measureText(x);return{x,h,font:c.font,up:m.actualBoundingBoxAscent,dn:m.actualBoundingBoxDescent,H:m.actualBoundingBoxAscent+m.actualBoundingBoxDescent}}
function text(c,m,cx,cy){c.font=m.font;c.textAlign="center";c.textBaseline="alphabetic";c.direction=m.h.rtl?"rtl":"ltr";c.fillText(m.x,cx,cy+(m.up-m.dn)/2);c.direction="ltr"}
function pile(c,items,cx,cy,gap){const T=items.reduce((a,i)=>a+i.H,0)+gap*(items.length-1);let y=cy-T/2;for(const i of items){if(i.im)c.drawImage(i.im,cx-i.H/2,y,i.H,i.H);else text(c,i,cx,y+i.H/2);y+=i.H+gap}}
/* confetti that is the same every time */
const BITS=Array.from({length:64},(_,i)=>{const r=k=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};return{a:r(1)*Math.PI*2,v:.55+r(2)*.95,s:.011+r(3)*.013,k:[SKY,SUN,"#14A000","#FF5A5F","#FF9BD2"][i%5],q:r(4)*6.3,w:(r(5)-.5)*9,f:.35+r(6)*.65}});
function draw(c,W,H,t,s,o){o=o||{};const wide=W>H*1.08,d=wide?Math.min(H*.86,W*.52):Math.min(W*.9,H*.505),far=(wide?W:H)+d,near=d*1.03,end=d*G,cx=W/2,cy=H/2;
 let D=far;if(t>=.1){const p=clamp((t-.1)/1.2);D=far+(near-far)*(1-Math.pow(1-p,3))}if(t>1.45&&t<1.85)D-=d*.05*Math.sin(Math.PI*(t-1.45)/.4);if(t>=2.1)D=near+(end-near)*spring((t-2.1)/1.1);
 const ax=wide?cx-D/2:cx,ay=wide?cy:cy-D/2,bx=wide?cx+D/2:cx,by=wide?cy:cy+D/2,disc=(x,y,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,d/2,0,Math.PI*2);c.fill()};
 PUN=s.sc?'"Noto Sans SC", ':"";c.save();c.globalCompositeOperation="source-over";c.globalAlpha=1;c.fillStyle="#fff";c.fillRect(0,0,W,H);c.save();{const k=.925+.075*spring((t-2.1)/1.1);c.translate(cx,cy);c.scale(k,k);c.translate(-cx,-cy)}disc(ax,ay,SKY);c.globalCompositeOperation="multiply";disc(bx,by,SUN);c.globalCompositeOperation="source-over";c.fillStyle="#000";
 /* the moment they agree */
 if(!o.still&&t>2.45&&t<5.4){const T=t-2.45;for(const b of BITS){const L=clamp((2.75*b.f+.4-T)/.5);if(!L)continue;const x=cx+Math.cos(b.a)*b.v*d*.62*(1-Math.exp(-2.6*T)),y=cy+Math.sin(b.a)*b.v*d*.62*(1-Math.exp(-2.6*T))+d*.16*T*T,z=b.s*d;c.save();c.globalAlpha=L;c.translate(x,y);c.rotate(b.q+b.w*T);c.fillStyle=b.k;c.beginPath();c.ellipse(0,0,z,z*(.35+.45*Math.abs(Math.cos(b.q+5*T))),0,0,Math.PI*2);c.fill();c.restore()}}
 /* each family's own picture, name and words */
 const room=wide?d*G*.86:d*.74,side=(im,n,p,x,y,flip)=>{const pic={im,H:d*(wide?.34:.31)},nm=n?[measure(c,n,d*.125,room)]:[],pm=[measure(c,p,d*.058,room*.94)];pile(c,flip?[...nm,...pm,...(im?[pic]:[])]:[...(im?[pic]:[]),...nm,...pm],x,y,d*(wide?.036:.026))};
 const off=d*(1-G)/2;side(s.ia,s.na,s.pa,wide?ax-off:cx,wide?cy:ay-off-d*.012,0);side(s.ib,s.nb,s.pb,wide?bx+off:cx,wide?cy:by+off+d*.012,!wide);c.restore();
 const p=(t-2.65)/.75;if(p>0){const z=.55+.45*spring(p),lens=wide?d*(1-G)*.8:d*.66;c.save();c.globalAlpha=clamp(p*5);c.translate(cx,cy);c.scale(z,z);c.fillStyle="#fff";pile(c,[measure(c,s.d[0],d*.05,lens*.8),measure(c,s.d[1],d*(wide?.12:.165),lens),measure(c,s.d[2],d*.062,lens*.7)],0,0,d*.03);c.restore()}
 const q=soft((t-3.2)/.6);if(q>0){c.globalAlpha=q;c.fillStyle="#000";const m=wide?(H-d)/2+d*.02:(H-d*(1+G))/2;const a=measure(c,s.top,Math.min(d*.075,m*.5),W*.8);text(c,a,cx,m*.54+(1-q)*m*.2);if(s.city)text(c,measure(c,s.city,Math.min(d*.06,m*.4),W*.8),cx,H-m*.54-(1-q)*m*.2)}
 if(o.preview){c.globalAlpha=.1;c.fillStyle="#000";c.font='400 '+d*.17+'px "Bagel Fat One"';c.textAlign="center";c.textBaseline="middle";c.translate(cx,cy);c.rotate(-.42);for(let r=-3;r<=3;r++)c.fillText("Both Mothers",r%2?d*.2:-d*.2,r*d*.36)}
 c.restore()}
/* plays once when seen, again when tapped */
function player(cv,get){let s=null,t0=0,run=0,seen=false,want=false;const size=()=>{const r=cv.getBoundingClientRect(),k=Math.min(2,root.devicePixelRatio||1);const w=Math.max(1,Math.round(r.width*k)),h=Math.max(1,Math.round(r.height*k));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
 const still=root.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
 const paint=t=>{size();draw(cv.getContext("2d"),cv.width,cv.height,t,s,get.opt?get.opt():{})};
 const step=n=>{if(!run)return;const t=(n-t0)/1000;paint(Math.min(t,DUR));if(t<DUR)requestAnimationFrame(step);else run=0};
 const play=()=>{if(!s){want=true;return}if(still){paint(DUR);return}run=1;requestAnimationFrame(n=>{t0=n;step(n)})};
 const load=async again=>{const n=await ready(scene(get()));s=n;cv.setAttribute("aria-label",[n.top,n.na,n.nb,...n.d,n.city].filter(Boolean).join(", "));if(again||want||(seen&&!run)){if(again||want){want=false;if(seen)play();else paint(DUR)}else paint(DUR)}};
 if(root.IntersectionObserver)new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!seen){seen=true;if(s)play();else want=true}},{threshold:.35}).observe(cv);else seen=true;
 cv.addEventListener("click",play);addEventListener("resize",()=>{if(s&&!run)paint(DUR)});return{load,play,get scene(){return s}}}
async function picture(q,W,H){const s=await ready(scene(q)),c=document.createElement("canvas");c.width=W||1080;c.height=H||1920;draw(c.getContext("2d"),c.width,c.height,DUR,s,{still:1});return c}
/* ---- the video. Frames are encoded one by one, so a slow phone makes the same film as a fast one. */
const FPS=30,HOLD=.5,FROM=1.3,FILM=HOLD+(DUR-FROM)+.4,at=f=>f<HOLD?FROM:Math.min(DUR,FROM+f-HOLD);
const u8=x=>typeof x==="string"?Uint8Array.from(x,c=>c.charCodeAt(0)):x instanceof Uint8Array?x:Uint8Array.from(x),cat=(...p)=>{p=p.map(u8);const o=new Uint8Array(p.reduce((n,x)=>n+x.length,0));let i=0;for(const x of p){o.set(x,i);i+=x.length}return o};
const be=(v,n)=>{const o=new Uint8Array(n);if(v<0)v+=2**(8*n);for(let i=n-1;i>=0;i--){o[i]=v%256;v=Math.floor(v/256)}return o},z=n=>new Uint8Array(n),box=(t,...p)=>{const b=cat(...p);return cat(be(b.length+8,4),t,b)},fb=(t,v,f,...p)=>box(t,[v],be(f,3),...p);
/* a plain MP4 with the index in front, the kind every chat app plays */
function mp4(W,H,S,avcC,cs){const TS=15360,DT=TS/FPS,n=S.length,ms=Math.round(n/FPS*1000),mx=cat(be(65536,4),z(12),be(65536,4),z(12),be(1073741824,4)),P={bt709:1,bt470bg:5,smpte170m:6},T={bt709:1,smpte170m:6,"iec61966-2-1":13},X={rgb:0,bt709:1,bt470bg:5,smpte170m:6};
 const colr=cs&&cs.primaries in P&&cs.transfer in T&&cs.matrix in X?box("colr","nclx",be(P[cs.primaries],2),be(T[cs.transfer],2),be(X[cs.matrix],2),[cs.fullRange?128:0]):z(0);
 const keys=S.map((s,i)=>s.key?i+1:0).filter(Boolean),off=S.map((s,i)=>Math.round(s.t*TS/1e6)-i*DT),late=Math.max(0,-Math.min(...off)),odd=off.some(o=>o);
 const moov=o=>box("moov",fb("mvhd",0,0,z(8),be(1000,4),be(ms,4),be(65536,4),be(256,2),z(10),mx,z(24),be(2,4)),box("trak",fb("tkhd",0,3,z(8),be(1,4),z(4),be(ms,4),z(8),z(8),mx,be(W*65536,4),be(H*65536,4)),box("mdia",fb("mdhd",0,0,z(8),be(TS,4),be(n*DT,4),be(0x55C4,2),z(2)),fb("hdlr",0,0,z(4),"vide",z(12),"VideoHandler\0"),box("minf",fb("vmhd",0,1,z(8)),box("dinf",fb("dref",0,0,be(1,4),fb("url ",0,1))),box("stbl",
  fb("stsd",0,0,be(1,4),box("avc1",z(6),be(1,2),z(16),be(W,2),be(H,2),be(4718592,4),be(4718592,4),z(4),be(1,2),z(32),be(24,2),be(65535,2),box("avcC",avcC),colr)),fb("stts",0,0,be(1,4),be(n,4),be(DT,4)),odd?fb("ctts",1,0,be(n,4),...off.map(o=>cat(be(1,4),be(o+late,4)))):z(0),fb("stss",0,0,be(keys.length,4),...keys.map(k=>be(k,4))),fb("stsc",0,0,be(1,4),be(1,4),be(n,4),be(1,4)),fb("stsz",0,0,z(4),be(n,4),...S.map(s=>be(s.d.length,4))),fb("stco",0,0,be(1,4),be(o,4)))))));
 const head=box("ftyp","isom",be(512,4),"isom","iso2","avc1","mp41"),size=head.length+moov(0).length+8,N=S.reduce((a,s)=>a+s.d.length,0);return new Blob([head,moov(size),be(N+8,4),u8("mdat"),...S.map(s=>s.d)],{type:"video/mp4"})}
async function config(){if(!root.VideoEncoder||!root.VideoFrame)return null;for(const [w,h,r] of [[1080,1920,7e6],[720,1280,4e6]])for(const codec of ["avc1.640028","avc1.4D0028","avc1.42E028"]){const c={codec,width:w,height:h,bitrate:r,framerate:FPS,avc:{format:"avc"}};try{if((await VideoEncoder.isConfigSupported(c)).supported)return c}catch(e){}}return null}
async function encode(s,cfg,tick){const W=cfg.width,H=cfg.height,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),S=[];let bad=null,desc=null,cs=null;
 const e=new VideoEncoder({error:r=>bad=r,output:(k,m)=>{const d=new Uint8Array(k.byteLength);k.copyTo(d);S.push({d,t:k.timestamp,key:k.type==="key"});const g=m&&m.decoderConfig;if(g&&g.description){const r=g.description;desc=r instanceof ArrayBuffer?new Uint8Array(r):new Uint8Array(r.buffer,r.byteOffset,r.byteLength);cs=g.colorSpace||cs}}});
 e.configure(cfg);const n=Math.round(FILM*FPS);for(let i=0;i<n&&!bad;i++){draw(x,W,H,at(i/FPS),s);const f=new VideoFrame(c,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});e.encode(f,{keyFrame:i%(FPS*2)===0});f.close();while(e.encodeQueueSize>3&&!bad)await new Promise(r=>setTimeout(r,4));if(i%3===0){tick&&tick(i/n);await new Promise(r=>setTimeout(r,0))}}
 if(!bad)await e.flush();e.state!=="closed"&&e.close();if(bad||!desc||S.length!==n)throw bad||new Error("no film");tick&&tick(1);return mp4(W,H,S,desc,cs)}
/* older browsers record the canvas while it plays */
const KIND=()=>["video/mp4;codecs=avc1.640028","video/mp4","video/webm;codecs=vp9","video/webm"].find(m=>root.MediaRecorder&&MediaRecorder.isTypeSupported(m))||"";
async function record(s,tick){const kind=KIND();if(!kind)throw new Error("no recorder");const c=document.createElement("canvas");c.width=1080;c.height=1920;const x=c.getContext("2d");draw(x,1080,1920,at(0),s);const st=c.captureStream(FPS),r=new MediaRecorder(st,{mimeType:kind,videoBitsPerSecond:8e6}),bits=[];r.ondataavailable=e=>e.data.size&&bits.push(e.data);const done=new Promise(k=>r.onstop=k);r.start();const t0=performance.now();
 await new Promise(k=>{const f=()=>{const t=(performance.now()-t0)/1000;draw(x,1080,1920,at(t),s);tick&&tick(Math.min(1,t/FILM));t<FILM?requestAnimationFrame(f):k()};f()});r.stop();await done;st.getTracks().forEach(t=>t.stop());return new Blob(bits,{type:kind.split(";")[0]})}
async function film(q,tick){const s=await ready(scene(q)),cfg=await config();if(cfg)try{return await encode(s,cfg,tick)}catch(e){}return record(s,tick)}
const canFilm=async()=>!!(await config())||!!KIND();
/* the guests' link carries the card in itself, after the #, so it never reaches a server */
const pack=q=>{const u=new TextEncoder().encode(JSON.stringify([1,q.a,q.b,q.la,q.lb,B.key(q.i),q.cityKey||"",q.na,q.nb,q.where||"",...(q.x?[q.x]:[])]));let s="";for(const b of u)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const unpack=h=>{try{const s=atob(h.replace(/-/g,"+").replace(/_/g,"/")),v=JSON.parse(new TextDecoder().decode(Uint8Array.from(s,c=>c.charCodeAt(0))));const i=B.index(v[5]);if(v[0]!==1||!B.NAMES[v[1]]||!B.NAMES[v[2]]||!(i>=0&&i<B.J.n))return null;return{a:v[1],b:v[2],la:v[3],lb:v[4],i,cityKey:String(v[6]||""),na:String(v[7]||"").slice(0,40),nb:String(v[8]||"").slice(0,40),where:String(v[9]||"").slice(0,40),x:v[10]&&typeof v[10]==="object"?v[10]:null}}catch(e){return null}};
root.BM_CARD={draw,scene,ready,player,picture,film,record,canFilm,pack,unpack,at,DUR,FILM};
})(window);
