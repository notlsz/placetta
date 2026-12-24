/* The envelope each letter arrives in. It opens on a tap: the seal pops, the flap turns, the letter slides out and fills the page. */
(function(root){
"use strict";
const DR=root.BM_DRAW,W=1080,H=1440,DUR=1.95,END=3.2;
/* c front, f flap, i inside, l trim and words */
const E={zh:{c:"#A30E1E",f:"#8E0B19",i:"#54060E",l:"#F0D2A0",bg:"#5E0811",bt:"#F0D2A0",bx:"#3A050B"},hi:{c:"#5A1230",f:"#4B0E27",i:"#2E0717",l:"#E9BF86",bg:"#DEAA8A"},vi:{c:"#96101F",f:"#F3DCCB",i:"#5A0912",l:"#F3DCCB",bg:"#EBC7B1"},ko:{c:"#9C1424",f:"#1E2F5C",i:"#5F0B16",l:"#F1E6D2",bg:"#C9CFBF"},ja:{c:"#9B1420",f:"#F9F4EA",i:"#5F0A12",l:"#F9F4EA",bg:"#E6D8C2"},he:{c:"#16264F",f:"#101D40",i:"#0A1229",l:"#EAD9B6",bg:"#DCC39A"},el:{c:"#122B50",f:"#0D2140",i:"#081528",l:"#E9E2D2",bg:"#D9CDB8"},ca:{c:"#3D1C4C",f:"#32163F",i:"#1F0C28",l:"#E9CFA6",bg:"#DEAA8A"},ar:{c:"#0C4536",f:"#09382B",i:"#05231B",l:"#F0D2A0",bg:"#D9BC8C"},no:{c:"#5E1024",f:"#4F0C1D",i:"#30060F",l:"#F5DFC0",bg:"#DEAA8A"}};
let SH=null;const clamp=v=>v<0?0:v>1?1:v,soft=p=>{p=clamp(p);return p*p*(3-2*p)},out=p=>{p=clamp(p);return 1-Math.pow(1-p,3)},back=p=>{p=clamp(p);return p<=0?0:p>=1?1:1+2.1*Math.pow(p-1,3)+1.1*Math.pow(p-1,2)};
const BITS=Array.from({length:30},(_,i)=>{const r=k=>{const v=Math.sin(i*91.7+k*233.3)*43758.5453;return v-Math.floor(v)};return{a:r(1)*Math.PI*2,v:.4+r(2)*.8,s:9+r(3)*13,q:r(4)*6.3,w:(r(5)-.5)*10,k:i%4}});
/* everything the drawing needs, loaded once: the finished letter, the seal, the lettering for her name */
async function ready(q){const st=q.st||Object.assign({},DR.S[q.t],DR.S[q.t][q.lang]),to=String(q.hi||"").split(/[,،，、]/)[0].trim(),fam=st.font,w=st.tw||st.weight||400;
 await Promise.all([DR.sheet(st.css),st.tcss?DR.sheet(st.tcss):0]);await DR.need([[(st.it?"italic ":"")+w+' 90px "'+fam+'"',to+String(q.from||"")]]);
 return{e:q.e||E[q.t],t:q.t,z:q.im?250:0,foil:foil(q.letter,q.st||DR.S[q.t]),to,from:String(q.from||""),rtl:/[\u0590-\u08ff]/.test(to),font:z=>(st.it?"italic ":"")+w+" "+z+'px "'+fam+'", "Noto Serif TC", sans-serif',letter:q.letter,im:q.im||await DR.pic(q.t==="zh"?"xi":q.t).catch(()=>null)}}
/* where the letter is gold: its edge, and its ink on the dark papers. Light runs across it once when it opens. */
const M=[540,720];function foil(cv,st){try{const m=document.createElement("canvas");[m.width,m.height]=M;const c=m.getContext("2d",{willReadFrequently:true});c.drawImage(cv,0,0,...M);const d=c.getImageData(0,0,...M),a=d.data,n=parseInt(st.paper.slice(1),16),dark=((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)<110;for(let i=0,p=0;p<a.length;p+=4,i++){const x=i%M[0],y=i/M[0]|0,e=x<4||y<4||x>=M[0]-4||y>=M[1]-4,l=a[p]*.3+a[p+1]*.59+a[p+2]*.11;a[p+3]=e?255:dark?Math.max(0,Math.min(255,(l-95)*2.6)):0;a[p]=a[p+1]=a[p+2]=255}c.putImageData(d,0,0);const t=document.createElement("canvas");[t.width,t.height]=M;return{m,t}}catch(e){return null}}
function glint(c,s,p){const f=s.foil;if(!f||p<=0||p>=1)return;const g=f.t.getContext("2d"),x=-420+1500*p,k=g.createLinearGradient(x,0,x+260,150);k.addColorStop(0,"rgba(255,255,255,0)");k.addColorStop(.42,"rgba(255,246,222,.55)");k.addColorStop(.5,"rgba(255,255,255,1)");k.addColorStop(.58,"rgba(255,246,222,.55)");k.addColorStop(1,"rgba(255,255,255,0)");g.globalCompositeOperation="source-over";g.clearRect(0,0,...M);g.fillStyle=k;g.fillRect(0,0,...M);g.globalCompositeOperation="destination-in";g.drawImage(f.m,0,0);c.save();c.globalCompositeOperation="lighter";c.globalAlpha=.85*Math.min(1,5*p,5*(1-p));c.drawImage(f.t,0,0,W,H);c.restore()}
function draw(c,cw,ch,t,s,o){o=o||{};const e=s.e,k=cw/W,x=110,y=236,w=860,h=1030,cx=540,fd=520,nd=270;
 c.save();c.clearRect(0,0,cw,ch);c.scale(k,k);if(t>=DUR){c.drawImage(s.letter,0,0,W,H);glint(c,s,(t-DUR+.12)/(END-DUR));c.restore();return}
 const th=Math.PI*soft((t-.28)/.5),cos=Math.cos(th),rise=out((t-.62)/.75),drop=Math.pow(clamp((t-1.12)/.62),2.2),grow=soft((t-1.14)/.72),dy=1500*drop;
 const wob=o.idle?Math.sin(o.idle*9)*Math.max(0,Math.sin(o.idle*1.35))*.018:0;if(wob){c.translate(cx,y+h/2);c.rotate(wob);c.translate(-cx,-(y+h/2))}
 const body=()=>{c.beginPath();c.roundRect(x,y,w,h,[20,20,58,58])},curve=d=>{c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.24,y+d*.62,cx-110,y+d,cx,y+d);c.bezierCurveTo(cx+110,y+d,x+w*.76,y+d*.62,x+w,y)};
 c.translate(0,dy);c.globalAlpha=1-soft((t-1.3)/.4);
 /* the back, and the open flap behind the letter */
 if(o.shadow){if(!SH){SH=document.createElement("canvas");SH.width=270;SH.height=320;const g=SH.getContext("2d");g.scale(.25,.25);g.translate(-x+110,-y+90);g.shadowColor="rgba(40,10,2,.6)";g.shadowBlur=20;g.shadowOffsetY=9;g.fillStyle="rgba(40,10,2,.3)";g.beginPath();g.roundRect(x+14,y+20,w-28,h-20,58);g.fill()}c.drawImage(SH,x-110,y-90,1080,1280)}c.fillStyle=e.i;body();c.fill();
 if(cos<0){c.fillStyle=e.i;curve(fd*cos*.4);c.closePath();c.fill()}
 c.globalAlpha=1;c.translate(0,-dy);
 /* the letter */
 if(t>.3){const lw=744,x0=cx-lw/2,y0=y+30-250*rise,X=x0*(1-grow),Y=y0*(1-grow),LW=lw+(W-lw)*grow;c.save();if(t<1.12){c.beginPath();c.rect(0,0,W,y+h-10);c.clip()}c.drawImage(s.letter,X,Y,LW,LW*4/3);c.restore()}
 c.translate(0,dy);
 /* the front of the pocket, with her name on it */
 const fade=1-soft((t-1.3)/.4);c.globalAlpha=fade;c.save();body();c.clip();c.fillStyle=e.c;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.24,y+nd*.62,cx-110,y+nd,cx,y+nd);c.bezierCurveTo(cx+110,y+nd,x+w*.76,y+nd*.62,x+w,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fill();c.strokeStyle=e.l;c.lineWidth=6;curve(nd);c.stroke();c.globalAlpha*=.5;c.lineWidth=2.5;c.beginPath();c.moveTo(x+30,y+110);c.lineTo(x+30,y+h-62);c.quadraticCurveTo(x+30,y+h-30,x+62,y+h-30);c.lineTo(x+w-62,y+h-30);c.quadraticCurveTo(x+w-30,y+h-30,x+w-30,y+h-62);c.lineTo(x+w-30,y+110);c.stroke();c.restore();
 if(s.to){let z=100;c.font=s.font(z);const m=c.measureText(s.to).width;if(m>w-150){z=Math.max(40,z*(w-150)/m);c.font=s.font(z)}c.fillStyle=e.l;c.textAlign="center";c.textBaseline="alphabetic";c.direction=s.rtl?"rtl":"ltr";const g=c.measureText(s.to);c.fillText(s.to,cx,y+h*(s.from?.755:.785)+(g.actualBoundingBoxAscent-g.actualBoundingBoxDescent)/2);
  if(s.from){let q=46;c.font=s.font(q);const f=c.measureText(s.from).width;if(f>w-170)c.font=s.font(q*(w-170)/f);const u=c.measureText(s.from);c.fillText(s.from,cx,y+h*.885+(u.actualBoundingBoxAscent-u.actualBoundingBoxDescent)/2)}c.direction="ltr"}c.globalAlpha=1;
 /* the closed flap, over everything */
 if(cos>=0){c.save();if(cos>.98){body();c.clip()}c.fillStyle=e.f;curve(fd*cos);c.closePath();c.fill();c.strokeStyle=e.l;c.lineWidth=6;curve(fd*cos-3);c.stroke();c.restore()}
 /* the seal, and what it leaves */
 const sc=t<.15?1+t/.15*.16:Math.max(0,1.16*(1-(t-.15)/.17)),sy=y+fd*Math.max(cos,.2)-(s.z?58:s.t==="zh"?62:20);
 if(sc>0){c.save();c.translate(cx,sy);c.scale(sc,sc);const z=s.z||(s.t==="zh"?258:360);if(s.im)c.drawImage(s.im,-z/2,-z/2,z,z);c.restore()}
 if(t>.17&&t<1.25){const T=t-.17,al=clamp((1.08-T)/.4),K=[e.l,"#E6C48F","#F6EEE2","#D9A06C"];c.globalAlpha=al;for(const b of BITS){const r=b.v*430*(1-Math.exp(-3.4*T));c.save();c.translate(cx+Math.cos(b.a)*r,y+fd-20+Math.sin(b.a)*r+150*T*T);c.rotate(b.q+b.w*T);c.fillStyle=K[b.k];c.beginPath();c.ellipse(0,0,b.s,b.s*(.35+.5*Math.abs(Math.cos(b.q+6*T))),0,0,Math.PI*2);c.fill();c.restore()}c.globalAlpha=1}
 c.restore()}
/* a canvas that holds one envelope. set() gives it a letter; open() plays it once; tapping plays it again. */
function box(cv,o){o=Object.assign({shadow:1},o);let s=null,open=!!o.open,run=0,t0=0,idle=0,job=0,want=false;const still=root.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches,g=()=>cv.getContext("2d");
 const paint=t=>{draw(g(),cv.width,cv.height,t,s,{shadow:o.shadow,idle:t===0&&idle?idle:0});cv.classList.toggle("open",t>=DUR)};
 const step=n=>{if(!run)return;const t=(n-t0)/1000;paint(Math.min(t,END));if(t>=DUR&&!open){open=true;o.done&&o.done()}if(t<END)requestAnimationFrame(step);else run=0};
 const play=()=>{if(!s){want=true;return}idle=0;if(still){run=0;open=true;paint(END);o.done&&o.done();return}run=1;open=false;requestAnimationFrame(n=>{t0=n;step(n)})};
 const nod=n=>{if(run||open||!s||!o.nod)return;idle=n/1000%6+.001;paint(0);requestAnimationFrame(nod)};
 async function set(q){const j=++job,n=await ready(q);if(j!==job)return;const first=!s;s=n;if(cv.width!==q.letter.width||cv.height!==q.letter.height){cv.width=q.letter.width;cv.height=q.letter.height}if(want){want=false;play();return}if(!run)paint(open?END:0);if(first&&o.nod&&!open&&!still)requestAnimationFrame(nod)}
 return{set,open:play,get isOpen(){return open},shut(){run=0;open=false;if(s)paint(0)}}}
root.BM_ENV={ready,draw,box,DUR,END,E,W,H};
})(window);
