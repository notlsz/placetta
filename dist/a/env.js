/* The envelope each letter arrives in. It opens on a tap: the seal pops, the flap turns, the letter slides out and fills the page. */
(function(root){
"use strict";
const DR=root.BM_DRAW,W=1080,H=1440,DUR=1.95;
/* c front, f flap, i inside, l trim and words */
const E={zh:{c:"#D9152F",f:"#C60F27",i:"#8C0A1A",l:"#FFD978",seal:"囍"},hi:{c:"#8E1237",f:"#7B0D2F",i:"#55071F",l:"#FFB000"},vi:{c:"#C9112F",f:"#FFDDE8",i:"#8E0A20",l:"#FFDDE8"},ko:{c:"#E63B4E",f:"#2448B8",i:"#A92434",l:"#FFFFFF"},ja:{c:"#D7263D",f:"#FFFFFF",i:"#9C1829",l:"#FFFFFF"},he:{c:"#1D3DB8",f:"#1833A1",i:"#0F2270",l:"#FFFFFF"},el:{c:"#0A3C8A",f:"#083174",i:"#051E49",l:"#D9F0FF"},ca:{c:"#6A35A8",f:"#5B2B95",i:"#3C1868",l:"#EFE6FF"},ar:{c:"#0A6A4D",f:"#085A41",i:"#053A2A",l:"#FFE293"},no:{c:"#FF5A5F",f:"#F2494F",i:"#B52E33",l:"#FFFFFF"}};
let SH=null;const clamp=v=>v<0?0:v>1?1:v,soft=p=>{p=clamp(p);return p*p*(3-2*p)},out=p=>{p=clamp(p);return 1-Math.pow(1-p,3)},back=p=>{p=clamp(p);return p<=0?0:p>=1?1:1+2.1*Math.pow(p-1,3)+1.1*Math.pow(p-1,2)};
const BITS=Array.from({length:30},(_,i)=>{const r=k=>{const v=Math.sin(i*91.7+k*233.3)*43758.5453;return v-Math.floor(v)};return{a:r(1)*Math.PI*2,v:.4+r(2)*.8,s:9+r(3)*13,q:r(4)*6.3,w:(r(5)-.5)*10,k:i%4}});
/* everything the drawing needs, loaded once: the finished letter, the seal, the lettering for her name */
async function ready(q){const st=Object.assign({},DR.S[q.t],DR.S[q.t][q.lang]),to=String(q.hi||"").split(/[,،，、]/)[0].trim(),fam=st.title&&st.title!=="Ma Shan Zheng"?st.title:st.font,w=st.title&&st.title!=="Ma Shan Zheng"?st.ttw||400:st.tw||st.weight||400;
 await Promise.all([DR.sheet(st.css),st.tcss?DR.sheet(st.tcss):0,q.t==="zh"?DR.sheet("Noto+Serif+TC:wght@900&text="+encodeURIComponent("囍")):0]);await Promise.race([Promise.all([document.fonts.load(w+' 90px "'+fam+'"',to+String(q.from||"")),q.t==="zh"?document.fonts.load('900 90px "Noto Serif TC"',"囍"):0]).catch(()=>{}),new Promise(r=>setTimeout(r,4000))]);
 return{e:E[q.t],t:q.t,to,from:String(q.from||""),rtl:/[\u0590-\u08ff]/.test(to),font:z=>w+" "+z+'px "'+fam+'", sans-serif',letter:q.letter,im:q.t==="zh"?null:await DR.pic(q.t).catch(()=>null)}}
function draw(c,cw,ch,t,s,o){o=o||{};const e=s.e,k=cw/W,x=110,y=236,w=860,h=1030,cx=540,fd=520,nd=270;
 c.save();c.clearRect(0,0,cw,ch);c.scale(k,k);if(t>=DUR){c.drawImage(s.letter,0,0,W,H);c.restore();return}
 const th=Math.PI*soft((t-.28)/.5),cos=Math.cos(th),rise=out((t-.62)/.75),drop=Math.pow(clamp((t-1.12)/.62),2.2),grow=soft((t-1.14)/.72),dy=1500*drop;
 const wob=o.idle?Math.sin(o.idle*9)*Math.max(0,Math.sin(o.idle*1.35))*.018:0;if(wob){c.translate(cx,y+h/2);c.rotate(wob);c.translate(-cx,-(y+h/2))}
 const body=()=>{c.beginPath();c.roundRect(x,y,w,h,[20,20,58,58])},curve=d=>{c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.24,y+d*.62,cx-110,y+d,cx,y+d);c.bezierCurveTo(cx+110,y+d,x+w*.76,y+d*.62,x+w,y)};
 c.translate(0,dy);c.globalAlpha=1-soft((t-1.3)/.4);
 /* the back, and the open flap behind the letter */
 if(o.shadow){if(!SH){SH=document.createElement("canvas");SH.width=270;SH.height=320;const g=SH.getContext("2d");g.scale(.25,.25);g.translate(-x+110,-y+90);g.shadowColor="rgba(0,30,60,.5)";g.shadowBlur=20;g.shadowOffsetY=9;g.fillStyle="rgba(0,30,60,.25)";g.beginPath();g.roundRect(x+14,y+20,w-28,h-20,58);g.fill()}c.drawImage(SH,x-110,y-90,1080,1280)}c.fillStyle=e.i;body();c.fill();
 if(cos<0){c.fillStyle=e.i;curve(fd*cos*.4);c.closePath();c.fill()}
 c.globalAlpha=1;c.translate(0,-dy);
 /* the letter */
 if(t>.3){const lw=744,x0=cx-lw/2,y0=y+30-250*rise,X=x0*(1-grow),Y=y0*(1-grow),LW=lw+(W-lw)*grow;c.save();if(t<1.12){c.beginPath();c.rect(0,0,W,y+h-10);c.clip()}c.drawImage(s.letter,X,Y,LW,LW*4/3);c.restore()}
 c.translate(0,dy);
 /* the front of the pocket, with her name on it */
 const fade=1-soft((t-1.3)/.4);c.globalAlpha=fade;c.save();body();c.clip();c.fillStyle=e.c;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+w*.24,y+nd*.62,cx-110,y+nd,cx,y+nd);c.bezierCurveTo(cx+110,y+nd,x+w*.76,y+nd*.62,x+w,y);c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.fill();c.strokeStyle=e.l;c.lineWidth=7;curve(nd);c.stroke();c.restore();
 if(s.to){let z=100;c.font=s.font(z);const m=c.measureText(s.to).width;if(m>w-150){z=Math.max(40,z*(w-150)/m);c.font=s.font(z)}c.fillStyle=e.l;c.textAlign="center";c.textBaseline="alphabetic";c.direction=s.rtl?"rtl":"ltr";const g=c.measureText(s.to);c.fillText(s.to,cx,y+h*(s.from?.755:.785)+(g.actualBoundingBoxAscent-g.actualBoundingBoxDescent)/2);
  if(s.from){let q=46;c.font=s.font(q);const f=c.measureText(s.from).width;if(f>w-170)c.font=s.font(q*(w-170)/f);const u=c.measureText(s.from);c.fillText(s.from,cx,y+h*.885+(u.actualBoundingBoxAscent-u.actualBoundingBoxDescent)/2)}c.direction="ltr"}c.globalAlpha=1;
 /* the closed flap, over everything */
 if(cos>=0){c.save();if(cos>.98){body();c.clip()}c.fillStyle=e.f;curve(fd*cos);c.closePath();c.fill();c.strokeStyle=e.l;c.lineWidth=7;curve(fd*cos-3.5);c.stroke();c.restore()}
 /* the seal, and what it leaves */
 const sc=t<.15?1+t/.15*.16:Math.max(0,1.16*(1-(t-.15)/.17)),sy=y+fd*Math.max(cos,.2)-(s.im?20:58);
 if(sc>0){c.save();c.translate(cx,sy);c.scale(sc,sc);if(s.im)c.drawImage(s.im,-180,-180,360,360);else{c.fillStyle=e.l;c.font='900 250px "Noto Serif TC", serif';c.textAlign="center";c.textBaseline="alphabetic";const g=c.measureText(e.seal);c.fillText(e.seal,0,(g.actualBoundingBoxAscent-g.actualBoundingBoxDescent)/2)}c.restore()}
 if(t>.17&&t<1.25){const T=t-.17,al=clamp((1.08-T)/.4),K=[e.l,e.f==="#FFFFFF"?e.c:"#FFDE00","#FFFFFF","#FF9BD2"];c.globalAlpha=al;for(const b of BITS){const r=b.v*430*(1-Math.exp(-3.4*T));c.save();c.translate(cx+Math.cos(b.a)*r,y+fd-20+Math.sin(b.a)*r+150*T*T);c.rotate(b.q+b.w*T);c.fillStyle=K[b.k];c.beginPath();c.ellipse(0,0,b.s,b.s*(.35+.5*Math.abs(Math.cos(b.q+6*T))),0,0,Math.PI*2);c.fill();c.restore()}c.globalAlpha=1}
 c.restore()}
/* a canvas that holds one envelope. set() gives it a letter; open() plays it once; tapping plays it again. */
function box(cv,o){o=Object.assign({shadow:1},o);let s=null,open=!!o.open,run=0,t0=0,idle=0,job=0,want=false;const still=root.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches,g=()=>cv.getContext("2d");
 const paint=t=>{draw(g(),cv.width,cv.height,t,s,{shadow:o.shadow,idle:t===0&&idle?idle:0});cv.classList.toggle("open",t>=DUR)};
 const step=n=>{if(!run)return;const t=(n-t0)/1000;paint(Math.min(t,DUR));if(t<DUR)requestAnimationFrame(step);else{run=0;open=true;o.done&&o.done()}};
 const play=()=>{if(!s){want=true;return}idle=0;if(still){open=true;paint(DUR);o.done&&o.done();return}run=1;requestAnimationFrame(n=>{t0=n;step(n)})};
 const nod=n=>{if(run||open||!s||!o.nod)return;idle=n/1000%6+.001;paint(0);requestAnimationFrame(nod)};
 async function set(q){const j=++job,n=await ready(q);if(j!==job)return;const first=!s;s=n;if(cv.width!==q.letter.width||cv.height!==q.letter.height){cv.width=q.letter.width;cv.height=q.letter.height}if(want){want=false;play();return}if(!run)paint(open?DUR:0);if(first&&o.nod&&!open&&!still)requestAnimationFrame(nod)}
 return{set,open:play,get isOpen(){return open},shut(){run=0;open=false;if(s)paint(0)}}}
root.BM_ENV={ready,draw,box,DUR,E,W,H};
})(window);
