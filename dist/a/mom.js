/* Her page: the envelope, her letter, and her answer. Everything is in the link itself; nothing goes to a server. */
(function(){
"use strict";
const B=BM,C=BM_CARD,L=BM_LETTERS,$=s=>document.querySelector(s),V=window.BM_CONFIG||{},q=C.unpack(location.hash.slice(1)),x=q&&q.x,ext=V.preview?".html":"";
if(!q||!x){location.replace(V.preview?"index.html":"./");return}
const k=x.k===1?1:0,t=k?q.b:q.a,o=k?q.a:q.b,LT=L[t],l=LT[k?q.lb:q.la]?(k?q.lb:q.la):Object.keys(LT)[0],P=LT[l],W=BM_MOM[l],city=B.CITIES.find(c=>c[0]===q.cityKey)||B.CITIES[0];
const c={t,o,i:q.i,tz:city[1],city:city[0],a:k?q.nb:q.na,b:k?q.na:q.nb,births:[],hi:String(x.h||"").slice(0,60)};if(Array.isArray(x.w))c.words=x.w.slice(0,16).map(s=>String(s).slice(0,400));
const inApp=/MicroMessenger|Instagram|FBAN|FBAV|FB_IAB|Line\/|KAKAOTALK|BytedanceWebview|musical_ly|xhsdiscover/i.test(navigator.userAgent),phone=/Mobi|Android|iPhone|iPad/.test(navigator.userAgent);
const cv=$("#e"),env=BM_ENV.box(cv,{nod:1,done(){$("#tap").hidden=true;$("#ans").hidden=false}});
const put=async()=>{const p=document.createElement("canvas"),z=Math.min(1.5,Math.max(.9,cv.getBoundingClientRect().width*(window.devicePixelRatio||1)/1080));await BM_DRAW.draw(p,t,l,c,{scale:z,again:put});cv.setAttribute("aria-label",[c.hi||P.hi,...(c.words||P.lines(c)),P.bye(c)].join(" "));env.set({t,lang:l,hi:c.hi||P.hi,from:P.bye(c),letter:p})};put();
const open=()=>{if(!env.isOpen){if(!open.on){open.on=1;BM_DRAW.chime("open")}env.open()}};$("#tap").addEventListener("click",open);cv.addEventListener("click",open);
const say=s=>{const m=$("#msg");m.textContent=s;m.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>m.hidden=true,7000)};
const copy=s=>(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s):Promise.reject()).catch(()=>{const a=document.createElement("textarea");a.value=s;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();if(!ok)throw 0});
/* her answer travels in the chat she already uses */
async function send(text,url){if(phone&&navigator.share&&!inApp){try{await navigator.share(url?{text,url}:{text});return}catch(e){if(e.name==="AbortError")return}}copy(url?text+"\n"+url:text).then(()=>say(W.copied),()=>say(url||text))}
const day=B.date(q.i).toLocaleDateString(W.loc,{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
const back=()=>{const u=new URL((x.p?x.p+"-":"")+"yes"+ext,location.href);u.search="";u.hash=C.pack(q);return u.href};
let shown=0;$("#yes").addEventListener("click",()=>{BM_DRAW.chime("yes");$("#one").hidden=true;$("#two").hidden=false;document.body.classList.add("did");if(!shown){shown=1;const u=$("#u"),pl=C.player(u,()=>Object.assign({},q,{city:q.where||"",top:W.thanks,lang:l==="hans"||l==="hant"?l:"en"}));pl.load()}scrollTo(0,0)});
$("#talk").addEventListener("click",()=>send(W.msg2));$("#tell").addEventListener("click",()=>{if(V.preview){location.href=back();return}send(W.msg(day),back())});
addEventListener("hashchange",()=>location.reload());
})();
