/* Draws each letter on a canvas: the same drawing is the preview, the picture to send and the page to print. */
(function(root){
"use strict";
const B=root.BM,W=1080,H=1440;
const S={
 zh:{paper:"#8E0C1A",ink:"#F0D2A0",font:"LXGW WenKai TC",css:"LXGW+WenKai+TC",title:"Ma Shan Zheng",tcss:"Ma+Shan+Zheng",ttw:400,v:1,en:{font:"Marcellus",css:"Marcellus",title:"Noto Serif TC",tcss:"Noto+Serif+TC:wght@500",ttw:500}},
 hi:{paper:"#F8EEDF",ink:"#64102A",font:"Tiro Devanagari Hindi",css:"Tiro+Devanagari+Hindi"},
 vi:{paper:"#F5DDD0",ink:"#8A0E22",font:"Playfair Display",css:"Playfair+Display:wght@500;700",weight:500,tw:700},
 ko:{paper:"#E4E8DD",ink:"#1C2C52",font:"Gowun Batang",css:"Gowun+Batang:wght@400;700",tw:700},
 ja:{paper:"#FBF8F2",ink:"#231C18",font:"Shippori Mincho",css:"Shippori+Mincho:wght@500;700",weight:500,tw:700,v:1},
 he:{paper:"#F7F1E6",ink:"#1A2D5C",font:"Frank Ruhl Libre",css:"Frank+Ruhl+Libre:wght@400;700",tw:700},
 el:{paper:"#122A4E",ink:"#F3E9D6",font:"GFS Didot",css:"GFS+Didot"},
 ca:{paper:"#F6ECE2",ink:"#3E1B4A",font:"Cormorant Garamond",css:"Cormorant+Garamond:wght@600;700",weight:600,tw:700,big:1.12},
 ar:{paper:"#0B4434",ink:"#F0D2A0",font:"Amiri",css:"Amiri:wght@400;700",tw:700,ur:{font:"Noto Nastaliq Urdu",css:"Noto+Nastaliq+Urdu:wght@400;700",lh:2.15,k:.8}},
 no:{paper:"#5E1024",ink:"#F5DFC0",font:"Marcellus",css:"Marcellus",hans:{font:"Noto Serif SC",css:"Noto+Serif+SC:wght@500;700",weight:500,tw:700},hant:{font:"Noto Serif TC",css:"Noto+Serif+TC:wght@500;700",weight:500,tw:700}}};
const img={},loaded={};
const base=()=>root.BM_BASE||"";
const pic=t=>img[t]||(img[t]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=base()+"o/"+t+".webp"}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* one request for each lettering, and everyone who needs it waits for the same one */
function sheet(css){return loaded[css]||(loaded[css]=new Promise(r=>{const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family="+css+"&display=swap";l.onload=l.onerror=r;setTimeout(r,4000);document.head.appendChild(l)}))}
/* waits up to five seconds. On a slower line it gives back a watch that says when the lettering has come, so the drawing can be done again. */
async function need(list){const all=()=>Promise.all(list.map(([f,t])=>document.fonts.load(f,t))).then(r=>r.every(a=>a.length),()=>false);let ok=false;await Promise.race([all().then(v=>ok=v),wait(5000)]);return ok?null:async()=>{for(let i=0;i<16;i++){await wait(1500);if(await Promise.race([all(),wait(8000)]))return true}return false}}
async function fonts(st,text){await Promise.all([sheet(st.css),st.tcss&&sheet(st.tcss)]);return need([...new Set([st.weight||400,st.tw||st.weight||400])].map(q=>[q+' 40px "'+st.font+'"',text]).concat(st.title?[[(st.ttw||400)+' 40px "'+st.title+'"',st.also||text]]:[]))}
/* ---- vertical writing, right to left */
const PU="，。、；：！？",RO="「」『』（）ー〜";
function runs(s){const o=[];const re=/[A-Za-z0-9\u00C0-\u024F&.'’\- ]+|[\s\S]/g;let m;while((m=re.exec(s)))if(/^[A-Za-z0-9\u00C0-\u024F&]/.test(m[0]))o.push({l:m[0].trim()});else if(m[0]!==" ")o.push({c:m[0]});return o}
function vcols(ctx,s,size,h,indent){const cols=[[]];let y=indent||0;const R=runs(s),L=r=>r.l?ctx.measureText(r.l).width+size*.3:size*1.06;for(let q=0;q<R.length;q++){const r=R[q],len=L(r);let need=len;if(r.c==="「"){let z=q+1;while(z<R.length&&R[z].c!=="」"){need+=L(R[z]);z++}need+=size}else if(r.c==="星"&&R[q+1]&&R[q+1].c==="期")need=size*3.2;else if(R[q+1]&&R[q+1].c==="曜")need=size*3.2;if(y+need>h+2&&y>0&&!(r.c&&PU.includes(r.c))){cols.push([]);y=0}cols[cols.length-1].push({...r,y,len});y+=len}return cols}
const SM="っゃゅょぁぃぅぇぉッャュョァィゥェォ";
function vdraw(ctx,col,x,y0,size,pu){pu=pu||[0,0];for(const r of col){if(r.l){ctx.save();ctx.translate(x,y0+r.y+size*.15);ctx.rotate(Math.PI/2);ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillText(r.l,0,0);ctx.restore()}else{ctx.textAlign="center";ctx.textBaseline="middle";const cy=y0+r.y+size*.53;if(PU.includes(r.c))ctx.fillText(r.c,x+size*pu[0],cy-size*pu[1]);else if(SM.includes(r.c))ctx.fillText(r.c,x+size*.09,cy-size*.09);else if(RO.includes(r.c)){ctx.save();ctx.translate(x,cy);ctx.rotate(Math.PI/2);ctx.fillText(r.c,0,0);ctx.restore()}else ctx.fillText(r.c,x,cy)}}}
/* ---- horizontal writing */
function wrap(ctx,s,w){const cj=/[\u3000-\u9fff\uac00-\ud7af]/.test(s)&&!/ /.test(s.slice(0,40));const parts=cj?s.match(/[A-Za-z0-9\u00C0-\u024F&.'’\-]+|[\s\S]/g):s.split(" ");const L=[];let c="";for(const p of parts){const t=c?c+(cj?"":" ")+p:p;if(ctx.measureText(t).width>w&&c&&!(cj&&PU.includes(p))){L.push(c);c=p}else c=t}if(c)L.push(c);
 if(L.length>1&&!cj){const a=L[L.length-1];if(!a.includes(" ")){const q=L[L.length-2].split(" ");if(q.length>3){L[L.length-1]=q.pop()+" "+a;L[L.length-2]=q.join(" ")}}}return L}
function cords(ctx,y,cols,amp){ctx.lineWidth=7;ctx.lineCap="round";cols.forEach((c,i)=>{ctx.strokeStyle=c;ctx.beginPath();const o=(i-(cols.length-1)/2)*9;ctx.moveTo(-20,y+o);ctx.bezierCurveTo(300,y+o-amp,430,y+o+amp,540,y+o);ctx.bezierCurveTo(650,y+o-amp,780,y+o+amp,1100,y+o);ctx.stroke()})}
function bow(ctx,x,y,a,b){const p=(c,s)=>{ctx.strokeStyle=c;ctx.lineWidth=15;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+s*60,y-120,x+s*200,y-90,x+s*150,y-10);ctx.bezierCurveTo(x+s*120,y+30,x+s*40,y+20,x,y);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+s*30,y+44,x+s*66,y+66,x+s*66,y+112);ctx.stroke()};p(a,-1);p(b,1);ctx.fillStyle=b;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.fill()}
/* a gilt edge, as on a good card */
function gild(c){const g=c.createLinearGradient(0,0,W,H);[[0,"#F7E4BC"],[.16,"#C2924F"],[.3,"#F5DDAC"],[.46,"#B07F3E"],[.6,"#EBCB96"],[.74,"#FFF1D2"],[.86,"#B98848"],[1,"#E6C48F"]].forEach(s=>g.addColorStop(...s));c.save();c.strokeStyle=g;c.lineWidth=16;c.strokeRect(0,0,W,H);c.restore()}
function stars(ctx,c){ctx.fillStyle=c;for(let r=0;r<13;r++)for(let q=0;q<10;q++){const x=q*120+(r%2?60:0),y=r*120+20;ctx.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,R=k%2?20:34;ctx.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)}ctx.fill()}}
async function draw(cv,t,lang,x,o){let fitSize=0,fitOver=0;
 o=o||{};const P=root.BM_LETTERS[t][lang],st=Object.assign({},S[t],S[t][lang]),scale=o.scale||1;const lines=x.words||P.lines(x),hi=(x.hi||P.hi),bye=P.bye(x);
 const late=await fonts(st,[P.title,P.top||"",hi,...lines,P.end,bye,"0123456789"].join(" "));if(late){if(o.again)late().then(v=>v&&o.again());else await late()}const im=await pic(t).catch(()=>null);
 cv.width=W*scale;cv.height=H*scale;const c=cv.getContext("2d");c.scale(scale,scale);c.fillStyle=st.paper;c.fillRect(0,0,W,H);
 const f=(sz,w)=>(w||st.weight||400)+" "+sz+'px "'+st.font+'", "Noto Serif TC", "Noto Sans", sans-serif';const vertical=st.v&&(lang==="hant"||lang==="hans"||lang==="ja");
 if(t==="ar")stars(c,"#0E503E");
 if(t==="zh"){c.strokeStyle=st.ink;c.lineWidth=5;c.strokeRect(44,44,W-88,H-88);c.lineWidth=2;c.strokeRect(58,58,W-116,H-116)}
 if(vertical){
  c.fillStyle=st.ink;const top=130;
  if(t==="ja"){cords(c,1210,["#A8101F","#A8101F","#A8101F","#D3A766","#D3A766"],26);if(im)c.drawImage(im,540-165,1080,330,330)}
  else if(im)c.drawImage(im,540-165,1030,330,330);
  c.fillStyle=st.ink;const TS=t==="zh"?138:118;c.font=st.title?(st.ttw||400)+" "+TS+'px "'+st.title+'"':f(TS,st.tw);const tc=vcols(c,P.title,TS,900,0);vdraw(c,tc[0],W-165,top,TS);
  const bottom=t==="ja"?1030:1010,h=bottom-top,left=t==="ja"?90:100,right=W-290;let sz=50,all,step;
  for(;sz>26;sz-=1){c.font=f(sz);step=sz*1.72;all=[...vcols(c,hi,sz,h,0),...lines.flatMap(s=>vcols(c,s,sz,h,sz*1.06))];if((all.length+1)*step<=right-left+step*.5)break}fitSize=sz;fitOver=(all.length+1)*step>right-left+step*.5?1:0;
  const pu=lang==="ja"?[.58,.52]:lang==="hans"?[.34,.34]:[0,0];let xx=right;for(const col of all){vdraw(c,col,xx,top,sz,pu);xx-=step}
  c.font=f(sz);const sg=vcols(c,(bye?bye:"")+(P.end?(bye?" ":"")+P.end:""),sz,h,0)[0],len=sg.length?sg[sg.length-1].y+sg[sg.length-1].len:0;vdraw(c,sg,xx,bottom-len,sz,pu)
 }else{
  const rtl=!!P.rtl,mx=94,w=W-2*mx;c.direction=rtl?"rtl":"ltr";c.fillStyle=st.ink;let y;
  if(t==="hi"){if(im)c.drawImage(im,540-190,48,380,380);c.textAlign="center";c.textBaseline="middle";c.font='400 66px "Tiro Devanagari Hindi"';c.fillText("श्री",540,242);y=490}
  else if(t==="ko"){if(im)c.drawImage(im,540-180,10,360,360);cords(c,340,["#1F3F8A","#1F3F8A","#A8101F","#A8101F"],16);bow(c,540,340,"#1F3F8A","#A8101F");c.fillStyle=st.ink;y=520}
  else if(t==="vi"){if(im)c.drawImage(im,540-155,50,310,310);y=400}
  else if(t==="ar"){if(im)c.drawImage(im,540-140,110,280,280);y=420}
  else if(t==="zh"||t==="ja"){if(t==="ja")cords(c,260,["#A8101F","#A8101F","#A8101F","#D3A766","#D3A766"],22);if(im)c.drawImage(im,540-140,t==="ja"?80:100,280,280);y=t==="ja"?400:420}
  else if(t==="no"){if(im)c.drawImage(im,540-180,50,360,360);y=440}
  else{if(im)c.drawImage(im,540-155,P.top?112:56,310,310);y=P.top?450:396}
  c.fillStyle=st.ink;c.textBaseline="alphabetic";c.textAlign="center";
  if(P.top){c.font=(t==="ar"?'400 40px "Amiri"':t==="he"?'400 38px "Frank Ruhl Libre"':f(34));c.fillText(P.top,540,t==="hi"?480:88);if(t==="hi")y=520}
  let ts=t==="hi"?92:104;const tf=()=>(st.title&&t!=="zh"?(st.ttw||400)+" "+ts+'px "'+st.title+'"':f(ts,st.tw));c.font=tf();while(c.measureText(P.title).width>w+40&&ts>50){ts-=2;c.font=tf()}
  y+=ts*.72;c.fillText(P.title,540,y);y+=t==="ar"&&lang==="ur"?84:52;
  const bottom=H-92,k=(st.big||1)*(st.k||1);let sz=56*k,lh=st.lh||1.36,rows;
  for(;sz>24;sz-=1){c.font=f(sz);rows=[[hi],...lines.map(s=>wrap(c,s,w)),...(P.end?[[P.end+" "]]:[]),[]];const need=rows.reduce((a,r)=>a+r.length*sz*lh+sz*.42,0)+sz*1.75;fitSize=sz;fitOver=y+need>bottom?1:0;if(!fitOver)break}
  const need=rows.reduce((a,r)=>a+r.length*sz*lh+sz*.42,0)+sz*1.75;y+=Math.max(0,(bottom-y-need)*.36);
  c.textAlign=rtl?"right":"left";const X=rtl?W-mx:mx;for(const r of rows){for(const s of r){y+=sz*lh;c.fillText(s,X,y)}y+=sz*.42}
  c.font=f(sz*1.45,st.tw);y+=sz*1.0;let bs=sz*1.45;while(c.measureText(bye).width>w&&bs>26){bs-=2;c.font=f(bs,st.tw)}c.fillText(bye,X,y);c.direction="ltr"}
 gild(c);
 if(o.preview){await document.fonts.load('400 40px "Marcellus"',"Both Mothers").catch(()=>{});c.save();c.globalAlpha=t==="zh"||t==="ar"?.17:t==="hi"||t==="no"?.1:.08;c.fillStyle=st.ink;c.font='400 150px "Marcellus", sans-serif';c.textAlign="center";c.textBaseline="middle";c.translate(W/2,H/2);c.rotate(-.42);for(let r=-2;r<=2;r++)c.fillText("Both Mothers",r%2?170:-170,r*330);c.restore()}
 cv.fit={size:fitSize,over:fitOver};return cv}
const blob=(cv,type,q)=>new Promise(r=>cv.toBlob(r,type||"image/jpeg",q||.92));
/* ---- a small PDF: one picture to a page, US Letter or A4 */
async function pdf(cvs,a4){const enc=new TextEncoder(),PW=a4?595:612,PH=a4?842:792,parts=[],offs=[];let len=0;const add=b=>{const u=typeof b==="string"?enc.encode(b):b;parts.push(u);len+=u.length};add("%PDF-1.4\n%\u00e2\u00e3\n");const n=cvs.length,obj=(id,f)=>{offs[id]=len;add(id+" 0 obj\n");f();add("\nendobj\n")};
 obj(1,()=>add("<</Type/Catalog/Pages 2 0 R>>"));obj(2,()=>add("<</Type/Pages/Count "+n+"/Kids["+cvs.map((_,i)=>(3+i*3)+" 0 R").join(" ")+"]>>"));
 for(let i=0;i<n;i++){const b=new Uint8Array(await(await blob(cvs[i],"image/jpeg",.93)).arrayBuffer()),p=3+i*3,s=Math.min((PW-36)/W,(PH-36)/H),w=W*s,h=H*s,ct="q "+w.toFixed(2)+" 0 0 "+h.toFixed(2)+" "+((PW-w)/2).toFixed(2)+" "+((PH-h)/2).toFixed(2)+" cm /I Do Q";obj(p,()=>add("<</Type/Page/Parent 2 0 R/MediaBox[0 0 "+PW+" "+PH+"]/Resources<</XObject<</I "+(p+1)+" 0 R>>>>/Contents "+(p+2)+" 0 R>>"));obj(p+1,()=>{add("<</Type/XObject/Subtype/Image/Width "+cvs[i].width+"/Height "+cvs[i].height+"/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length "+b.length+">>stream\n");add(b);add("\nendstream")});obj(p+2,()=>add("<</Length "+ct.length+">>stream\n"+ct+"\nendstream"))}
 const x=len,N=3+n*3;add("xref\n0 "+N+"\n0000000000 65535 f \n"+Array.from({length:N-1},(_,i)=>String(offs[i+1]).padStart(10,"0")+" 00000 n \n").join("")+"trailer<</Size "+N+"/Root 1 0 R>>\nstartxref\n"+x+"\n%%EOF");return new Blob(parts,{type:"application/pdf"})}
/* two small gongs, as in a minute repeater. Only ever after a tap, and a phone on silent stays silent. */
let AC=null;function chime(list){try{const A=root.AudioContext||root.webkitAudioContext;if(!A)return;AC=AC||new A();if(AC.state==="suspended")AC.resume();const out=AC.createGain();out.gain.value=.34;out.connect(AC.destination);const t0=AC.currentTime+.03;for(const [f,at,g,len] of list)for(const [r,a,q] of [[1,1,1],[1.004,.5,1.1],[2.01,.3,1.8],[2.76,.24,2.5],[5.4,.08,4.6]]){const o=AC.createOscillator(),v=AC.createGain(),t=t0+at,d=(len||3)/q;o.frequency.value=f*r;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*a,t+.004);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(out);o.start(t);o.stop(t+d+.05)}}catch(e){}}
const CHIME={open:[[1318.5,.62,.5],[880,1.0,.5]],yes:[[587.3,0,.34],[880,.1,.32],[1174.7,.2,.36],[1480,.3,.3],[1760,.42,.3,3.6]],meet:[[1318.5,2.42,.45],[880,2.8,.45]]};
root.BM_DRAW={draw,blob,pdf,W,H,S,pic,sheet,need,chime:(k,wait)=>chime(CHIME[k].map(([f,t,g,l])=>[f,t+(wait||0),g,l]))};
})(window);
