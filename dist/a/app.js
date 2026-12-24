/* The page: two mothers, their shared days, and a letter to each. Nothing typed here leaves the device. */
(function(){
"use strict";
const B=BM,L=BM_LETTERS,DR=BM_DRAW,C=window.BM_CONFIG||{},$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],KEY="bothmothers.1";
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),base=window.BM_BASE||"";
const P=window.BM_L10N&&BM_L10N.app,plural=(n,w)=>n+" "+w+(n===1?"":"s"),us=(d,o)=>d.toLocaleDateString("en-US",Object.assign({timeZone:"UTC"},o));
/* every word the page itself says; a page in another language brings its own */
const X=P||{
 the:{zh:"the Chinese almanac",hi:"the Hindu panchang",vi:"the Vietnamese almanac",ko:"the Korean calendar",ja:"the Japanese calendar",he:"the Jewish calendar",el:"the Greek Orthodox calendar",ca:"the Catholic calendar",ar:"the Muslim calendar",no:"no calendar"},
 sample:{zh:"Mei",hi:"Arjun",vi:"Linh",ko:"Minji",ja:"Haru",he:"Noa",el:"Eleni",ca:"Sofia",ar:"Omar",no:"Sam"},sample2:{zh:"Wei",hi:"Priya",vi:"Minh",ko:"Jun",ja:"Yuki",he:"Ari",el:"Nikos",ca:"Marco",ar:"Layla",no:"Alex"},
 count:n=>n===1?"weekend day they both call good":"weekend days they both call good",
 head:(n,w,y)=>n?plural(n,w?"weekend day":"day")+" in "+y+" they both call good":"No "+(w?"weekend ":"")+"day in "+y+" works for both",
 city:c=>["Wedding in ",c,""],cityName:c=>c,births:["Add birthdays","Birthdays added"],
 months:["January","February","March","April","May","June","July","August","September","October","November","December"],week:["S","M","T","W","T","F","S"],
 aria:(d,s)=>us(d,{weekday:"long",month:"long",day:"numeric",year:"numeric"})+": "+s,ariaBoth:"both say yes",ariaOne:c=>c+" only",ariaNone:"neither",
 day:d=>us(d,{weekday:"short",month:"long",day:"numeric"}),yearLine:(y,ok,d)=>y+(ok?d<364?", "+plural(Math.max(1,Math.round(d/7)),"week")+" away":", "+Math.round(d/30.44)+" months away":", not for both"),
 write:"Write to both mothers",next:d=>"Next good day: "+us(d,{weekday:"short",month:"short",day:"numeric"}),
 tell:d=>"Now tell them about "+us(d,{month:"long",day:"numeric"}),letter:(l,d)=>"Letter in "+l+" for "+us(d,{weekday:"long",month:"long",day:"numeric",year:"numeric"}),
 filming:"Making your video. It takes a few seconds.",novideo:"This browser can't make the video. The picture and the guest link work everywhere.",guest:"Copied. Send it to your guests.",again:"It's ready. Tap Send the video.",
 names:"Add both names first.",closed:"Checkout opens when the shop does.",paid:"Paid. Thank you. Your letters are ready.",inapp:"Open this page in Safari or Chrome to save that.",copied:"Copied. Open it on the other device.",stripe:(n,s)=>"Stripe takes the payment for "+s+", and your card statement will show "+n+".",mom:"Copied. Paste it in your chat with her.",oneYes:n=>n+"'s mother said yes",bothYes:"Both mothers said yes",tellAll:"Then tell everyone",ours:"Our wedding",oursOf:n=>n+": our wedding"};
const THE=X.the,SAMPLE=X.sample,SAMPLE2=X.sample2;
let S={a:"zh",b:"hi",y:2027,m:"w",city:"",births:["",""],i:null,n:["",""],l:["",""],h:["",""],w:["",""],wk:["",""],where:"",yes:["",""],paid:""};
let V={A:null,B:null,ok:[],wkd:[]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(o)for(const k in S)if(typeof o[k]===typeof S[k]||k==="i")S[k]=o[k]}catch(e){}
/* a page made for one pair, or a link to one, wins over what was saved */
const D=document.body.dataset;const setPair=(a,b)=>{if(S.a!==a||S.b!==b){S.a=a;S.b=b;S.i=null;S.l=["",""];S.h=["",""];S.w=["",""]}};
if(D.a)setPair(D.a,D.b);const hp=/^#([a-z]{2})-([a-z]{2})$/.exec(location.hash);if(hp&&B.NAMES[hp[1]]&&B.NAMES[hp[2]])setPair(hp[1],hp[2]);
if(D.day)S.i=B.index(D.day);
/* a link that comes back with her answer, or that moves everything to another phone */
let back=null;{const m=/^#(y[01]|k)-([\w-]+)$/.exec(location.hash),v=m&&window.BM_CARD?BM_CARD.unpack(m[2]):null;if(v){back={k:m[1]==="k"?-1:+m[1][1]};setPair(v.a,v.b);S.i=v.i;S.y=B.year(v.i);S.n=[v.na,v.nb];S.l=[v.la,v.lb];S.where=v.where;if(v.cityKey)S.city=v.cityKey;const x=v.x||{};if(back.k<0)for(const f of ["h","w","wk","births","yes"])if(Array.isArray(x[f])&&x[f].length===2)S[f]=x[f].map(s=>String(s||"").slice(0,900));if(back.k>=0&&S.yes[1-back.k]!==B.key(v.i))S.yes[1-back.k]="";save()}}
const q=/[?&]s=(cs_(?:live|test)_[A-Za-z0-9]+)/.exec(location.search)||(C.preview&&/[?&]s=(preview)/.exec(location.search));if(q){S.paid=q[1];save();try{history.replaceState(null,"",location.pathname+"#letters")}catch(e){}}
if(!B.CITIES.some(c=>c[0]===S.city)){let tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}S.city=(B.CITIES.find(c=>c[1]===(tz==="Asia/Calcutta"?"Asia/Kolkata":tz))||B.CITIES[0])[0]}
const tz=()=>B.CITIES.find(c=>c[0]===S.city)[1],T=k=>k?S.b:S.a,opt=()=>({tz:tz(),city:S.city,births:S.births.filter(Boolean)}),we=i=>{const d=B.wday(i);return d===0||d===6};
const today=B.index(new Date().getFullYear()+"-"+String(new Date().getMonth()+1).padStart(2,"0")+"-"+String(new Date().getDate()).padStart(2,"0"));
function work(){const o=opt();V.A=B.levels(S.a,o);V.B=B.levels(S.b,o);V.ok=[];for(let i=Math.max(0,today);i<B.J.n;i++)if(V.A[i]>=2&&V.B[i]>=2)V.ok.push(i);V.wkd=V.ok.filter(we);
 if(S.i==null||S.i>=B.J.n||S.i<0){const p=V.wkd.length?V.wkd:V.ok;S.i=p.find(i=>i>=90&&B.wday(i)===6)??p[0]??90;S.y=B.year(S.i)}}
/* ---- two mothers */
const WD=[.806,.295,.532,.504,.573,.466,.558,.489,.538,.554];
function venn(){$("#ta").textContent=THE[S.a];$("#tb").textContent=THE[S.b];$("#a").value=S.a;$("#b").value=S.b;$("#ia").src=base+"o/"+S.a+".webp";$("#ib").src=base+"o/"+S.b+".webp";const n=V.wkd.length;$("#n").textContent=n;$("#n").style.setProperty("--w",[...String(n)].reduce((a,c)=>a+WD[c],0).toFixed(3));$("#nt").textContent=X.count(n);$("#venn").style.setProperty("--ta",B.ORDER.indexOf(S.a)*30+"deg");$("#venn").style.setProperty("--tb",B.ORDER.indexOf(S.b)*-30+30+"deg");$("#venn").style.setProperty("--g",(.67-.1*Math.min(1,Math.sqrt(n/90))).toFixed(3))}
/* ---- the year */
function days(){const pool=(S.m==="w"?V.wkd:V.ok).filter(i=>B.year(i)===S.y),n=pool.length;$("#dh").textContent=X.head(n,S.m==="w",S.y);
 $$("[data-y]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.y===S.y));$$("[data-m]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===S.m));
 const hi=S.a==="hi"||S.b==="hi",cl=B.CLASHES[S.a]||B.CLASHES[S.b];$("#cityp").hidden=!hi;const cw=X.city(S.city);$("#cityt").innerHTML='<span class="lg">'+cw[0]+"</span>"+esc(cw[1])+(cw[2]?'<span class="lg">'+cw[2]+"</span>":"");$("#city").value=S.city;$("#birthb").hidden=!cl;if(!cl)$("#births").hidden=true;$("#birtht").textContent=X.births[S.births.some(Boolean)?1:0];
 $("#ka").textContent=B.CALS[S.a];$("#kb").textContent=B.CALS[S.b];$("#ka").parentNode.classList.toggle("same",S.a===S.b);$("#kb").hidden=$("#kc").hidden=false;
 let h="";for(let m=0;m<12;m++){const f=B.index(S.y+"-"+String(m+1).padStart(2,"0")+"-01"),len=new Date(Date.UTC(S.y,m+1,0)).getUTCDate(),pad=B.wday(f);h+='<div class="mon"><h3>'+X.months[m]+'</h3><div class="wk">'+X.week.map(x=>"<i aria-hidden=true>"+x+"</i>").join("")+'<span style="grid-column:span '+(pad||1)+'"'+(pad?"":" hidden")+"></span>";
  for(let d=0;d<len;d++){const i=f+d,a=V.A[i]>=2,b=V.B[i]>=2,off=(S.m==="w"&&!we(i))||i<today,c=off?"off":a&&b?"ab":a?"a":b?"b":"";h+='<button type="button" data-i="'+i+'" class="'+c+'" aria-pressed="'+(i===S.i)+'" aria-label="'+X.aria(B.date(i),a&&b?X.ariaBoth:a?X.ariaOne(B.CALS[S.a]):b?X.ariaOne(B.CALS[S.b]):X.ariaNone)+'">'+(d+1)+"</button>"}h+="</div></div>"}
 $("#year").innerHTML=h;
 /* on a phone the good days come first, as a short list; the whole year is one tap away */
 $("#good").innerHTML=pool.filter(i=>i>=today).slice(0,14).map(i=>'<button type="button" data-i="'+i+'" aria-pressed="'+(i===S.i)+'">'+X.day(B.date(i))+"</button>").join("")}
/* ---- one day */
function day(){const i=S.i,o=opt(),both=V.A[i]>=2&&V.B[i]>=2;$("#dd").textContent=X.day(B.date(i));$("#dy").textContent=X.yearLine(B.year(i),both,i-today);
 [0,1].forEach(k=>{const t=T(k),r=B.ask(t,i,o),y=r.l>=2;$("#s"+k).className="say"+(y?k?" b":" a":"");$("#s"+k).innerHTML='<img src="'+base+"o/"+t+'.webp" alt=""><div><small>'+B.CALS[t]+"</small><b>"+esc(r.t)+"</b><p>"+esc(r.s)+"</p></div>"});
 const v=$("#dinv");if(v){v.hidden=!both;v.href=v.href.split("#")[0]+"#d-"+B.key(i)}const g=$("#dgo");if(both){g.textContent=X.write;g.dataset.to="letters"}else{const p=S.m==="w"?V.wkd:V.ok,nx=p.find(x=>x>i)??p[p.length-1];if(nx==null){g.hidden=true;return}g.textContent=X.next(B.date(nx));g.dataset.to=nx}g.hidden=false}
const good=()=>V.A[S.i]>=2&&V.B[S.i]>=2?S.i:((V.wkd.length?V.wkd:V.ok).find(x=>x>=S.i)??V.wkd[0]??V.ok[0]);
/* ---- the letters */
function lang(k){const m=L[T(k)],l=S.l[k];return m[l]?l:P&&m[BM_L10N.script]?BM_L10N.script:Object.keys(m)[0]}
function ctx(k){const i=good(),a=S.n[k].trim()||SAMPLE[T(k)],b=S.n[1-k].trim()||(S.a===S.b?SAMPLE2:SAMPLE)[T(1-k)];const x={t:T(k),o:T(1-k),i,tz:tz(),city:S.city,a,b,births:S.births.filter(Boolean),hi:S.h[k].trim()};const key=[x.t,x.o,lang(k),i].join();if(S.w[k]&&S.wk[k]===key)x.words=S.w[k].split(/\n+/).map(s=>s.trim()).filter(Boolean);return Object.assign(x,{key})}
function forms(){[0,1].forEach(k=>{const m=L[T(k)],l=lang(k),s=$("#lang"+k);s.innerHTML=Object.keys(m).map(j=>'<option value="'+j+'">'+m[j].n+"</option>").join("");s.value=l;$("#langt"+k).textContent=m[l].n;$("#name"+k).value=S.n[k];$("#name"+k).placeholder=k&&S.a===S.b?SAMPLE2[T(k)]:SAMPLE[T(k)];$("#hi"+k).value=S.h[k];$("#hi"+k).placeholder=m[l].hi;$("#words"+k).dir=$("#hi"+k).dir=m[l].rtl?"rtl":"auto";const x=ctx(k);$("#words"+k).value=(x.words||m[l].lines(x)).join("\n")});
 $("#lh").textContent=X.tell(B.date(good()));paid()}
/* each letter waits in its envelope and opens when it comes into view; a tap plays it again */
const EN=[0,1].map(k=>BM_ENV.box($("#cv"+k)));if(window.IntersectionObserver)[0,1].forEach(k=>{const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();setTimeout(()=>EN[k].open(),k&&innerWidth>760?620:220)}},{threshold:.55});o.observe($("#cv"+k));$("#cv"+k).addEventListener("click",()=>{EN[k].shut();DR.chime("open",.26);setTimeout(()=>EN[k].open(),260)})});else EN.forEach(e=>e.open());
let job=0;async function letters(){if(good()==null)return;const j=++job;for(const k of[0,1]){const c=document.createElement("canvas");try{await DR.draw(c,T(k),lang(k),ctx(k),{scale:.86,preview:!S.paid,again(){if(j===job)letters()}})}catch(e){continue}if(j!==job)return;const v=$("#cv"+k),x=ctx(k),m=L[T(k)][lang(k)];EN[k].set({t:T(k),lang:lang(k),hi:x.hi||m.hi,from:m.bye(x),letter:c});v.setAttribute("aria-label",X.letter(L[T(k)][lang(k)].n,B.date(good())))}}
/* ---- the save-the-date */
const Q=()=>{const x=ctx(0),y=ctx(1),hi=S.a==="hi"||S.b==="hi";return{a:S.a,b:S.b,la:lang(0),lb:lang(1),i:good(),na:x.a,nb:y.a,where:S.where.trim(),city:S.where.trim()||(hi?X.cityName(S.city):""),cityKey:hi?S.city:"",lang:P?BM_L10N.script:"en"}};
const CD=window.BM_CARD&&$("#card")?BM_CARD.player($("#card"),Object.assign(Q,{opt:()=>({preview:!S.paid})})):null;
let tm=0,shown="";const soon=()=>{clearTimeout(tm);tm=setTimeout(()=>{letters();if(CD&&good()!=null){const k=[S.a,S.b,good()].join();CD.load(shown&&shown!==k);shown=k}},160)};
function paid(){$("#buy").hidden=!!S.paid;$("#done").hidden=!S.paid;$$(".send").forEach(b=>b.hidden=!S.paid);yeses()}
const phone=/Mobi|Android|iPhone|iPad/.test(navigator.userAgent);
async function give(b,n){const f=new File([b],n,{type:b.type});if(navigator.canShare&&navigator.canShare({files:[f]})&&phone){try{await navigator.share({files:[f]});return}catch(e){if(e.name==="AbortError")return}}down(b,n)}
async function sendPic(){if(!names())return;note("");give(await DR.blob(await BM_CARD.picture(Q()),"image/png"),"save-the-date-"+B.key(good())+".png")}
let reel=null;async function sendVid(){if(!names())return;const b=$("#cvid"),k=JSON.stringify(Q());if(reel&&reel.k===k){give(reel.b,"save-the-date-"+B.key(good())+(/mp4/.test(reel.b.type)?".mp4":".webm"));return}if(inApp&&!C.preview&&!(navigator.canShare&&navigator.canShare({files:[new File(["."],"a.mp4",{type:"video/mp4"})]}))){note(X.inapp);return}if(!await BM_CARD.canFilm()){note(X.novideo);return}b.disabled=true;note(X.filming,1);try{const v=await BM_CARD.film(Q(),p=>b.style.setProperty("--p",p));reel={k,b:v};note(phone?X.again:"");if(!phone)give(v,"save-the-date-"+B.key(good())+(/mp4/.test(v.type)?".mp4":".webm"))}catch(e){note(X.novideo)}b.disabled=false;b.style.removeProperty("--p")}
const pre=P?BM_L10N.script==="hant"?"zh-hant":"zh":"",at=(f,q)=>{const u=new URL(f+(C.preview?".html":""),location.href);u.search="";u.hash=BM_CARD.pack(q);return u.href};
const copy=s=>(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s):Promise.reject()).catch(()=>{const t=document.createElement("textarea");t.value=s;t.style.cssText="position:fixed;opacity:0";document.body.appendChild(t);t.select();const ok=document.execCommand("copy");t.remove();if(!ok)throw 0});
function guestLink(){if(!names())return;const u=at((pre?pre+"-":"")+"day",Q());if(C.preview){location.href=u;return}copy(u).then(()=>note(X.guest),()=>note(u))}
/* her own link: the envelope, the letter and a yes, all inside the address itself */
async function momLink(k){if(!names())return;const t=T(k),l=lang(k),x=ctx(k),m=L[t][l],own=x.words||(B.CLASHES[t]&&x.births.length?m.lines(x):0),q=Q();q.x={k,p:pre,s:S.paid};if(x.hi)q.x.h=x.hi;if(own)q.x.w=own;q.cityKey=S.city;const u=at("mom-"+t+"-"+l,q);if(C.preview){location.href=u;return}
 if(phone&&navigator.share&&!inApp){try{await navigator.share({title:BM_MOM[l].title,text:BM_MOM[l].title,url:u});return}catch(e){if(e.name==="AbortError")return}}copy(u).then(()=>note(X.mom),()=>note(u))}
/* who has said yes, for this very day */
const said=k=>!!S.yes[k]&&good()!=null&&S.yes[k]===B.key(good()),who=k=>S.n[k].trim()||SAMPLE[T(k)];
function yeses(){[0,1].forEach(k=>{const b=$("#yes"+k);if(b)b.setAttribute("aria-pressed",said(k))});const n=said(0)+said(1),h=$("#allh");if(h)h.textContent=!S.paid||!n?X.tellAll:n===2?X.bothYes:X.oneYes(who(said(0)?0:1))}
function mark(k,on){S.yes[k]=on?B.key(good()):"";yeses();save();if(on&&said(0)&&said(1)){$("#allh").scrollIntoView({block:innerWidth>1000?"center":"start"});if(CD)CD.load(true)}}
let nt=0;const note=(s,stay)=>{const e=$("#msg");clearTimeout(nt);e.textContent=s;e.hidden=!s;if(s&&!stay&&!/^https?:/.test(s))nt=setTimeout(()=>e.hidden=true,7000)};
const inApp=/MicroMessenger|Instagram|FBAN|FBAV|FB_IAB|Line\/|KAKAOTALK|BytedanceWebview|musical_ly|xhsdiscover/i.test(navigator.userAgent);
function hold(blob){$("#holdi").src=URL.createObjectURL(blob);$("#hold").hidden=false}
function down(blob,name){if(C.preview){C.preview.show(blob,name);return}if(inApp&&/^image/.test(blob.type)){hold(blob);return}if(inApp){note(X.inapp);return}const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4)}
async function full(k){const c=document.createElement("canvas");await DR.draw(c,T(k),lang(k),ctx(k),{scale:1.5});return c}
const names=()=>S.n[0].trim()&&S.n[1].trim()?true:(note(X.names),$(S.n[0].trim()?"#name1":"#name0").focus(),false);
async function send(k){if(!names())return;note("");const b=await DR.blob(await full(k),"image/png"),n="letter-"+B.key(good())+"-"+(k+1)+".png",f=new File([b],n,{type:"image/png"});await give(b,n)}
async function print(){if(!names())return;note("");down(await DR.pdf([await full(0),await full(1)],!/^en-(US|CA)|^es-(MX|US)/.test(navigator.language)),"both-letters-"+B.key(good())+".pdf")}
function ics(){const i=good(),z=s=>B.key(s).replace(/-/g,""),n=[S.n[0].trim(),S.n[1].trim()].filter(Boolean).join(" & ");down(new Blob(["BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Both Mothers//EN\r\nBEGIN:VEVENT\r\nUID:"+z(i)+"-"+S.a+S.b+"@bothmothers\r\nDTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,"")+"\r\nDTSTART;VALUE=DATE:"+z(i)+"\r\nDTEND;VALUE=DATE:"+z(i+1)+"\r\nSUMMARY:"+(n?X.oursOf(n):X.ours).replace(/([,;\\])/g,"\\$1")+"\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"],{type:"text/calendar"}),"our-wedding.ics")}
/* eighteen seconds of how it goes, with its sound, over the page */
{const w=$("#watch");if(w)w.addEventListener("click",()=>{const o=document.createElement("div"),v=document.createElement("video"),x=document.createElement("button");o.className="hold reel";o.setAttribute("role","dialog");o.setAttribute("aria-label",w.textContent.trim());x.className="x";x.type="button";x.setAttribute("aria-label",$("#dx").getAttribute("aria-label"));x.innerHTML=$("#dx").innerHTML;v.src=base+"p/"+w.dataset.film+".mp4";v.controls=v.playsInline=v.autoplay=true;v.setAttribute("playsinline","");const end=()=>{v.pause();v.removeAttribute("src");o.remove();removeEventListener("keydown",key);w.focus({preventScroll:true})},key=e=>{if(e.key==="Escape")end()};addEventListener("keydown",key);x.addEventListener("click",end);o.addEventListener("click",e=>{if(e.target===o)end()});o.append(v,x);document.body.append(o);x.focus();const p=v.play();if(p)p.catch(()=>{})})}
function buy(){if(!names())return;save();if(C.preview){S.paid="preview";all();note(C.preview.open);$("#letters").scrollIntoView();return}if(!C.link){note(X.closed);return}try{localStorage.setItem("bothmothers.from",location.pathname)}catch(e){}const u=new URL(C.link);u.searchParams.set("client_reference_id",[S.a,S.b,B.key(good()),lang(0),lang(1),S.city.replace(/\W/g,"")].join("_").slice(0,200));location.href=u.href}
/* ---- wiring */
function all(){work();venn();days();day();forms();soon();save()}
function pick(i,open){S.i=i;if(B.year(i)!==S.y){S.y=B.year(i);days()}else $$("#year button,#good button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.i===i));day();forms();soon();save();if(open)$("#day").classList.add("open")}
const opts=B.ORDER.map(t=>'<option value="'+t+'">'+B.CALS[t]+"</option>").join("");$("#a").innerHTML=$("#b").innerHTML=opts;$("#city").innerHTML=B.CITIES.map(c=>'<option value="'+c[0]+'">'+X.cityName(c[0])+"</option>").join("");
["a","b"].forEach((id,k)=>$("#"+id).addEventListener("change",e=>{const v=e.target.value;setPair(k?S.a:v,k?v:S.b);S.y=2027;all();if(!D.a)try{history.replaceState(null,"","#"+S.a+"-"+S.b)}catch(x){}}));
$("#city").addEventListener("change",e=>{S.city=e.target.value;all()});
$("#birthb").addEventListener("click",()=>{const b=$("#births");b.hidden=!b.hidden;$("#birthb").setAttribute("aria-expanded",!b.hidden);if(!b.hidden)$("#b0").focus()});
[0,1].forEach(k=>{$("#b"+k).value=S.births[k];$("#b"+k).addEventListener("change",e=>{S.births[k]=e.target.value;all()});
 $("#name"+k).addEventListener("input",e=>{S.n[k]=e.target.value.slice(0,40);note("");soon();save()});$("#hi"+k).addEventListener("input",e=>{S.h[k]=e.target.value.slice(0,60);soon();save()});
 $("#lang"+k).addEventListener("change",e=>{S.l[k]=e.target.value;S.h[k]="";S.w[k]="";forms();soon();save()});
 $("#words"+k).addEventListener("input",e=>{S.w[k]=e.target.value.slice(0,900);S.wk[k]=ctx(k).key;soon();save()});
 $("#edit"+k).addEventListener("click",e=>{const w=$("#wordsf"+k);w.hidden=!w.hidden;e.currentTarget.setAttribute("aria-expanded",!w.hidden);if(!w.hidden)$("#words"+k).focus()});
 $("#send"+k).addEventListener("click",()=>send(k));$("#link"+k).addEventListener("click",()=>momLink(k));$("#yes"+k).addEventListener("click",()=>mark(k,!said(k)))});
if(CD){$("#cpic").addEventListener("click",sendPic);$("#cvid").addEventListener("click",sendVid);$("#cgo").addEventListener("click",guestLink);$("#where").value=S.where;$("#where").addEventListener("input",e=>{S.where=e.target.value.slice(0,40);soon();save()})}
{const e=$("#season"),d=new Date(),k=(d.getMonth()+1)*100+d.getDate();if(e){const w=(k>=1220||k<=103?e.dataset.xmas:k>=120&&k<=222?e.dataset.cny:"")||e.dataset.any;if(e.textContent!==w)e.textContent=w}}
document.addEventListener("click",e=>{const b=e.target.closest("[data-y],[data-m],[data-i],[data-pair]");if(!b)return;if(b.dataset.y){S.y=+b.dataset.y;days();save()}else if(b.dataset.m){S.m=b.dataset.m;days();day();save()}else if(b.dataset.i)pick(+b.dataset.i,true);else if(b.dataset.pair&&!D.a&&$("#venn")){e.preventDefault();const p=b.dataset.pair.split("-");setPair(p[0],p[1]);S.y=2027;all();scrollTo(0,0)}});
$("#dgo").addEventListener("click",e=>{const t=e.currentTarget.dataset.to;if(t==="letters"){$("#day").classList.remove("open");$("#letters").scrollIntoView()}else pick(+t,false)});
$("#dx").addEventListener("click",()=>$("#day").classList.remove("open"));addEventListener("keydown",e=>{if(e.key==="Escape")$("#day").classList.remove("open")});
document.addEventListener("pointerdown",e=>{const d=$("#day");if(d.classList.contains("open")&&!d.contains(e.target)&&!e.target.closest("[data-i]"))d.classList.remove("open")});
$("#go").addEventListener("click",buy);$("#go2").addEventListener("click",buy);
$("#whole").addEventListener("click",e=>{const b=e.currentTarget,on=$("#days").classList.toggle("whole");b.setAttribute("aria-expanded",on);b.textContent=on?b.dataset.on:b.dataset.off});
/* on a phone the buy button stays within reach while the letters are on screen */
if(window.IntersectionObserver){const v={l:0,b:0},r=$("#reach"),upd=()=>{const f=document.activeElement;r.hidden=!(v.l&&!v.b)||!!S.paid||!!(f&&/INPUT|TEXTAREA|SELECT/.test(f.tagName))};new IntersectionObserver(e=>{v.l=e[e.length-1].isIntersecting;upd()},{rootMargin:"-50% 0px -49% 0px"}).observe($("#letters"));new IntersectionObserver(e=>{v.b=e[e.length-1].isIntersecting||e[e.length-1].boundingClientRect.top<0;upd()}).observe($("#buy"));document.addEventListener("focusin",upd);document.addEventListener("focusout",()=>setTimeout(upd,60))}
$("#pdf").addEventListener("click",print);$("#ics").addEventListener("click",ics);$("#holdx").addEventListener("click",()=>$("#hold").hidden=true);$("#keep").addEventListener("click",()=>{const q=Q();q.cityKey=S.city;q.x={h:S.h,w:S.w,wk:S.wk,births:S.births,yes:S.yes};const u=location.origin+location.pathname+"?s="+S.paid+"#k-"+BM_CARD.pack(q);copy(u).then(()=>note(X.copied),()=>note(u))});
$$(".price").forEach(e=>e.textContent="$"+(C.price||29));
if(C.name&&C.link){const z=$("#stripe");if(z){z.textContent=X.stripe(C.name,C.seller);z.hidden=false}}
all();if(back&&back.k>=0&&S.paid){mark(back.k,true);const go=()=>$("#allh").scrollIntoView({block:innerWidth>1000?"center":"start",behavior:"instant"});go();setTimeout(go,400);setTimeout(go,1100);[0,1].forEach(k=>EN[k].open())}else if(q&&!back)note(X.paid);
window.BM_APP={S,V,pick,all};
})();
