/* The invitation as a guest opens it, and as a mother reads it first. Everything is in the link itself; nothing goes to a server. */
(function(){
"use strict";
const B=BM,W=BM_WORDS,V=BM_INVITE,DR=BM_DRAW,PK=BM_PACK,T=BM_TONGUE,C=window.BM_CONFIG||{},$=s=>document.querySelector(s),$$=(s,e)=>[...(e||document).querySelectorAll(s)],D=document.body.dataset,ext=C.preview?".html":"",u=PK.unpack(location.hash.slice(1)),mode=D.mode;
addEventListener("hashchange",()=>location.reload());
if(!u){location.replace(C.preview?"index.html":"./");return}
const S=u.S,x=u.x,demo=!!x.demo,paid=/^cs_(live|test)_[A-Za-z0-9]+$/.test(x.s||"")||!!(C.preview&&x.s==="preview");let k=S.L.indexOf(D.lang);if(k<0)k=x.k==="0"?0:1;
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),phone=/Mobi|Android|iPhone|iPad/.test(navigator.userAgent),inApp=/MicroMessenger|Instagram|FBAN|FBAV|FB_IAB|Line\/|KAKAOTALK|BytedanceWebview|musical_ly|xhsdiscover/i.test(navigator.userAgent);
const say=(s,stay)=>{const m=$("#msg");m.textContent=s;m.hidden=!s;clearTimeout(say.t);if(!stay)say.t=setTimeout(()=>m.hidden=true,7000)};
const copy=s=>(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s):Promise.reject()).catch(()=>{const a=document.createElement("textarea");a.value=s;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();if(!ok)throw 0});
const TT=()=>T[S.L[k]][mode==="proof"?"p":"g"],P=()=>V.PAPERS[S.paper[k]];
const first=JSON.parse(JSON.stringify(S.ed||{}));
/* ---- the envelope wears the colour of its paper, a gold seal, and both names */
const cv=$("#e"),env=BM_ENV.box(cv,{nod:1,done(){$("#tap").hidden=true;$("#after").hidden=false;document.body.classList.add("opened")}});
function colours(){const p=P(),d=!!p.g,b=document.body.style;b.setProperty("--bg",d?p.lo:p.lo);b.setProperty("--bt",d?"#E6C48F":"#1B110D");b.setProperty("--bx",d?"#1B110D":"#F6EEE2");b.setProperty("--tk",d?"#F6EEE2":"#1B110D");const m=$('meta[name="theme-color"]');if(m)m.content=p.lo}
let job=0;async function put(){const j=++job,c=W.card(S,k,{fresh:1}),L=c.L,o=document.createElement("canvas"),z=Math.min(1.5,Math.max(.9,cv.getBoundingClientRect().width*(window.devicePixelRatio||1)/1080)),p=P();await V.draw(o,L,c.lines,{paper:S.paper[k],scale:z,box:[1080,1440],ini:c.ini,proof:paid?"":"Both Mothers",again(){if(j===job)put()}});if(j!==job)return;
 const n=c.q.n.map(s=>W.given(s)),ord=L==="en"?(S.sex[0]==="m"&&S.sex[1]==="f"?[1,0]:[0,1]):[k,1-k],J={en:" & ",es:" y ",hi:" संग ",vi:" & ",ko:" · ",hant:"　",hans:"　",ja:"　",he:" ו"}[L],f=V.F[L];
 cv.setAttribute("aria-label",c.lines.map(l=>W.atoms(l).map(a=>a[1]).join(" ")).join(". "));
 await env.set({t:"no",lang:L,hi:ord.map(i=>n[i]).join(J).replace(/,/g," "),from:"",letter:o,im:V.seal(L,c.ini,S.paper[k]),st:{font:f.ld?'EB Garamond","'+f.ld:f.n.match(/"([^"]+)"/)[1],css:f.css[f.css.length-1],tw:f.nw,it:f.ni,paper:p.p},e:{c:p.p,f:p.env,i:p.flap,l:p.g?"#EBCB96":p.met||"#A9783A"}})}
function dress(){const t=T[S.L[k]],f=t.f;colours();document.documentElement.dir=t.rtl?"rtl":"ltr";document.documentElement.lang=W.TAG[S.L[k]];const q=f[0].replace(/ /g,"+")+(f[1]===400?"":":wght@"+f[1]);DR.sheet(q);document.body.style.setProperty("--fat",'"'+f[0]+'","Marcellus",serif');document.body.style.setProperty("--fw",f[1]);const g=TT();$("#tap").textContent=g.tap;
 if(mode==="proof"){$("#ask").textContent=g.ask;$("#ok").textContent=g.ok;$("#fix").textContent=g.fix;$("#back").textContent=g.back}
 else{$("#yes").textContent=g.yes;$("#no").textContent=g.no;$("#map").textContent=g.map;$("#cal").textContent=g.cal;$("#nl").textContent=g.n;$("#wl").textContent=g.who;$("#go").textContent=g.send;$$("#sw button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.k===k))}}
const open=()=>{if(!env.isOpen){if(!open.on){open.on=1;if(!demo||navigator.userActivation&&navigator.userActivation.hasBeenActive)DR.chime("open")}env.open()}};
$("#tap").addEventListener("click",open);cv.addEventListener("click",open);
async function send(text,url){if(demo){say(TT().thanks||text);return}if(phone&&navigator.share&&!inApp){try{await navigator.share(url?{text,url}:{text});return}catch(e){if(e.name==="AbortError")return}}copy(url?text+"\n"+url:text).then(()=>say(mode==="proof"?T[S.L[k]].g.copied.replace(/[.。]$/,"")+(S.L[k]==="en"||S.L[k]==="es"?".":""):TT().copied),()=>say(url||text,1))}
if(mode==="proof"){
 /* ---- a mother: it's right, or she changes a line herself */
 const L=S.L[k],pre=/^zh(-hant)?-$/.test(x.u||"")?x.u:"",diff=()=>{const a=first[L]||{},b=S.ed[L]||{};return[...new Set([...Object.keys(a),...Object.keys(b)])].filter(i=>JSON.stringify(a[i]||{})!==JSON.stringify(b[i]||{})).length};
 const back=()=>{const z={k,c:diff()};if(paid)z.s=x.s;const q=new URL(pre+"back"+ext,location.href);q.search="";q.hash="p-"+PK.pack(S,z);return q.href};
 $("#ok").addEventListener("click",()=>{DR.chime("yes");const n=diff();if(C.preview&&!demo){location.href=back();return}send(n?TT().mfix:TT().mok,back())});
 $("#back").addEventListener("click",()=>{DR.chime("yes");if(C.preview&&!demo){location.href=back();return}send(diff()?TT().mfix:TT().mok,back())});
 const box=$("#edit"),grow=t=>{if(t.parentNode.classList.contains("in"))t.style.width=Math.min(t.parentNode.clientWidth,[...t.value].reduce((a,c)=>a+(/[\u1100-\uffef]/.test(c)?22:12),36))+"px";t.style.height="auto";t.style.height=t.scrollHeight+"px"};
 function list(){const c=W.card(S,k,{fresh:1}),rt=W.RTL[c.L];box.innerHTML=c.lines.map(l=>'<div class="ln'+(l.ps||Array.isArray(l.t)?" in":"")+'" data-id="'+l.id+'">'+W.atoms(l).map(a=>'<textarea rows="'+String(a[1]).split("\n").length+'" data-at="'+a[0]+'"'+(rt?' dir="auto"':"")+' maxlength="400" aria-label="'+esc(a[1])+'">'+esc(a[1])+"</textarea>").join("")+"</div>").join("")}
 $("#fix").addEventListener("click",()=>{list();document.body.classList.add("fixing");$("#q").hidden=true;$("#fixer").hidden=false;$$("textarea",box).forEach(grow);scrollTo({top:0})});
 let tm=0;box.addEventListener("input",e=>{const t=e.target,id=t.closest(".ln").dataset.id,at=t.dataset.at;grow(t);const now=W.card(Object.assign({},S,{ed:{}}),k,{fresh:1}).lines.find(l=>l.id===id),was=now&&W.atoms(now).find(a=>a[0]===at),E=S.ed[L]=S.ed[L]||{},o=E[id]=E[id]||{};if(was&&was[1]===t.value)delete o[at];else o[at]=t.value;if(!Object.keys(o).length)delete E[id];t.classList.toggle("own",o[at]!=null);clearTimeout(tm);tm=setTimeout(put,220)})
}else{
 /* ---- a guest: the other language, the way there, and an answer that travels in the chat they already use */
 const sw=$("#sw");sw.innerHTML=S.L.map((l,i)=>'<button type="button" data-k="'+i+'" lang="'+W.TAG[l]+'">'+W.SELF[l]+"</button>").join("");sw.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b&&+b.dataset.k!==k){k=+b.dataset.k;dress();put()}});
 const c0=W.card(S,k,{fresh:1}),en=W.card(S,0,{fresh:1}).q.e.n,where=[c0.q.place,c0.q.addr].filter(Boolean).join(", ");$("#map").href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(where);
 let n=2,yes=true;const num=()=>$("#num").textContent=n;num();$("#less").addEventListener("click",()=>{n=Math.max(1,n-1);num()});$("#more").addEventListener("click",()=>{n=Math.min(20,n+1);num()});
 const ask=y=>{yes=y;$("#answer").hidden=true;$("#reply").hidden=false;$("#count").hidden=!y;$("#w").focus({preventScroll:true})};$("#yes").addEventListener("click",()=>{DR.chime("yes");ask(true)});$("#no").addEventListener("click",()=>ask(false));
 $("#go").addEventListener("click",()=>{const g=TT(),w=$("#w").value.trim(),m=yes?g.y(w,n):g.x(w),to=(S.to||"").trim();if(demo){say(m);return}if(/^[^@\s]+@[^@\s]+\.\w+$/.test(to)){location.href="mailto:"+to+"?subject="+encodeURIComponent(en.map(W.given).join(" & "))+"&body="+encodeURIComponent(m);return}const tel=to.replace(/[^\d+]/g,"");if(tel.replace(/\D/g,"").length>6&&phone&&!inApp){location.href="sms:"+tel+(/iPhone|iPad/.test(navigator.userAgent)?"&":"?")+"body="+encodeURIComponent(m);return}send(m)});
 $("#cal").addEventListener("click",()=>{if(inApp){say(where,1);return}const q=c0.q,z=(i,t)=>B.key(i).replace(/-/g,"")+"T"+String(t[0]).padStart(2,"0")+String(t[1]).padStart(2,"0")+"00",e=s=>String(s).replace(/([,;\\])/g,"\\$1"),end=q.t2?[Math.min(23,q.t2[0]+4),q.t2[1]]:[Math.min(23,q.t1[0]+4),q.t1[1]];
  const t=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Both Mothers//EN","BEGIN:VEVENT","UID:"+z(q.i,q.t1)+"-"+location.hash.slice(-20)+"@bothmothers","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART:"+z(q.i,q.t1),"DTEND:"+z(q.i,end),"SUMMARY:"+e(q.n.map(s=>W.given(s)).join(" & ")+", "+TT().wed),"LOCATION:"+e(where),"END:VEVENT","END:VCALENDAR",""].join("\r\n"),h=URL.createObjectURL(new Blob([t],{type:"text/calendar"})),a=document.createElement("a");a.href=h;a.download="wedding.ics";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(h),2e4)})
}
dress();put();if(demo){document.body.classList.add("demo");/* in the little phone it opens by itself once it is on screen */
 if(window.IntersectionObserver){const o=new IntersectionObserver(e=>{if(e.some(q=>q.isIntersecting)){o.disconnect();setTimeout(open,1300)}},{threshold:.5});o.observe(cv)}}
})();
