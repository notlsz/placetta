/* What a guest sees: the two circles, the day, and why both families said yes. Everything is in the link itself. */
(function(){
"use strict";
const B=BM,C=BM_CARD,$=s=>document.querySelector(s),q=C.unpack(location.hash.slice(1)),Z=window.BM_L10N,esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
if(!q){location.replace($("section a.btn").getAttribute("href"));return}
q.lang=Z?Z.script:"en";const tz=(B.CITIES.find(c=>c[0]===q.cityKey)||B.CITIES[0])[1],cn=Z?Z.app.cityName(q.cityKey):q.cityKey,place=q.where||cn;q.city=place;
const d=B.date(q.i),who=[q.na,q.nb].filter(Boolean).join(Z?"和":" and ");
$("#gh").textContent=who?Z?who+(Z.script==="hant"?"要結婚了":"要结婚了"):who+(q.na&&q.nb?" are":" is")+" getting married":$("#gh").textContent;if(who)document.title=who;
$("#gp").textContent=(Z?d.getUTCFullYear()+"年"+Z.app.day(d):B.nice(q.i))+(place?(Z?"，":", ")+place:"");
let any=0;[["#g0",q.a,"a"],["#g1",q.b,"b"]].forEach(([s,t,c])=>{const r=B.ask(t,q.i,{tz,city:q.cityKey});if(r.l<2)return;any++;$(s).className="say "+c;$(s).innerHTML='<img src="i/'+t+'.webp" alt=""><div><small>'+esc(B.CALS[t])+"</small><b>"+esc(r.t)+"</b><p>"+esc(r.s)+"</p></div>"});if(!any)$("#gw").hidden=true;
const pl=C.player($("#g"),()=>q);pl.load();
const inApp=/MicroMessenger|Instagram|FBAN|FBAV|FB_IAB|Line\/|KAKAOTALK|BytedanceWebview|musical_ly|xhsdiscover/i.test(navigator.userAgent);
$("#gcal").addEventListener("click",()=>{const z=i=>B.key(i).replace(/-/g,""),e=s=>s.replace(/([,;\\])/g,"\\$1");const pv=window.BM_CONFIG&&BM_CONFIG.preview;if(inApp||pv){$("#gm").textContent=pv?pv.cal:Z?Z.app.inapp:"Open this page in Safari or Chrome to add it.";$("#gm").hidden=false;return}
 const t=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Both Mothers//EN","BEGIN:VEVENT","UID:"+z(q.i)+"-"+C.pack(q).slice(-24)+"@bothmothers","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART;VALUE=DATE:"+z(q.i),"DTEND;VALUE=DATE:"+z(q.i+1),"SUMMARY:"+e(who?Z?who+"的婚礼":who+": wedding":"Wedding"),...(place?["LOCATION:"+e(place)]:[]),"END:VEVENT","END:VCALENDAR",""].join("\r\n");const u=URL.createObjectURL(new Blob([t],{type:"text/calendar"})),a=document.createElement("a");a.href=u;a.download="wedding.ics";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2e4)});
addEventListener("hashchange",()=>location.reload());
})();
