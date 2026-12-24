import{b as c}from"./STUDDWTJ.js";var T={};c(T,{ALONE:()=>p,FIRST:()=>l,REASON:()=>$,TYPES:()=>n,agent:()=>y,at:()=>h,clock:()=>o,day:()=>a,faultNo:()=>g,faultText:()=>v,police:()=>b,sameDay:()=>s,wrongNo:()=>f,wrongText:()=>w});var n={rear:["CMV was struck in the rear by a motorist",30929,29682],light:["CMV was struck because another motorist failed to stop at a traffic control device",10552,10233],rearside:["CMV was struck on the side at the rear by a motorist",6872,6509],parked:["CMV was struck while legally stopped at a traffic control device or parked, including while the vehicle was unattended",5282,5083],wrongway:["CMV was struck because another motorist was driving in the wrong direction",3812,3552],drunk:["CMV was struck because another individual was under the influence (or related violation)",3447,3306],side:["CMV was struck on the side by a motorist operating in the same direction as CMV",2972,2828],slow:["CMV was struck because another motorist did not stop or slow in traffic",1955,1882],lost:["CMV was struck because another motorist lost control of the vehicle",2995,2914],debris:["CMV was struck by cargo or equipment from another vehicle, or debris",2756,2669],uturn:["CMV was struck because another motorist was making a U-turn or illegal turn",1249,1201],asleep:["CMV was struck because another motorist fell asleep",1834,1793],phone:["CMV was struck because another motorist was distracted",0,0],medical:["CMV was struck because another motorist experienced a medical issue which contributed to the crash",621,605],drive:["CMV was struck because another motorist was entering the roadway from a private driveway or parking lot",311,305],animal:["CMV struck an animal",1512,1490],road:["CMV crash was a result of an infrastructure failure",170,160],person:["CMV was involved in a crash with a non-motorist",167,140],video:["Any other type of crash involving a CMV where a video demonstrates the sequence of events of the crash",0,0]},l=["rear","light","rearside","parked","wrongway","drunk"],p=["animal","debris","road","person","video"],a=e=>new Intl.DateTimeFormat("en-US",{dateStyle:"long",timeZone:"UTC"}).format(h(e)),h=e=>(e=String(e),new Date(Date.UTC(+e.slice(0,4),+e.slice(4,6)-1,+e.slice(6,8)))),o=e=>{if(!/^\d{4}$/.test(e||"")||e==="0000")return"";let t=+e.slice(0,2),r=e.slice(2);return`${t%12||12}:${r} ${t<12?"am":"pm"}`},u=e=>["The vehicle, "+(e.mk?e.mk+", ":"")+"VIN "+e.vin,e.pl?`plate ${e.pl}${e.ps?` (${e.ps})`:""}`:""].filter(Boolean).join(", ")+",",$={i:"Company and/or USDOT Number is listed incorrectly on the inspection report",c:"Company and/or USDOT Number is listed incorrectly on crash report",p:"Crash could not be prevented"},s=e=>e.h.find(t=>String(t[0])===String(e.d)&&t[1]===e.st),m={sub:"The two numbers differ by one digit.",swap:"The two numbers differ by two swapped digits.",miss:"One digit of the number was left out.",extra:"One digit was added to the number.",mc:"The operating company's MC number was entered as a USDOT number."},w=(e,t,r)=>`Report number: ${e.rep} (${e.st}), ${a(e.d)}
Listed now: USDOT ${t.dot}, ${t.name}, ${t.town}, ${t.st}
Should be: USDOT ${e.x[0]}, ${e.x[1]}, ${e.x[2]}, ${e.x[3]}

This ${e.k==="i"?"inspection":"crash"} is recorded under our USDOT number, ${t.dot}. It was not our vehicle. We have never owned, leased or operated it.

${u(e)} is operated by ${e.x[1]}, USDOT ${e.x[0]}. ${m[r]} FMCSA's own files show this VIN ${e.h.length===1?`on ${a(e.h[0][0])}`:`${e.h.length} other times between ${a(e.h[0][0])} and ${a(e.h.at(-1)[0])}`} under USDOT ${e.x[0]}.${s(e)?` One of them, ${s(e)[3]}, was written in ${e.st} the same day as this report.`:""} The attached page lists ${e.h.length===1?"it":"every one"} with its state and report number.${e.io?` USDOT ${t.dot} is registered for intrastate operation only, in ${t.st}.`:""}

Please reassign report ${e.rep} to USDOT ${e.x[0]} and remove it from the record of USDOT ${t.dot}.`,f=(e,t)=>`We ask for reconsideration of this request by a reviewer who did not decide it the first time.

Report ${e.rep} (${e.st}), ${a(e.d)}, lists USDOT ${t.dot}. VIN ${e.vin} appears in FMCSA's files under USDOT ${e.x[0]} ${e.h.length===1?"on another date":`on ${e.h.length} other dates`}${e.yo?"":" and never under ours apart from this report"}. Please compare the VIN and plate on the original report with the attached list, or ask ${e.x[1]} (USDOT ${e.x[0]}) whether the vehicle is theirs.

If the request is denied again, please state which record shows USDOT ${t.dot} operating this VIN on ${a(e.d)}.`,d=e=>[e.loc,e.city,e.st].filter(Boolean).join(", "),v=(e,t,r,i)=>`Crash report ${e.rep}, ${a(e.d)}${o(e.tm)?`, ${o(e.tm)}`:""}, ${d(e)}
Company: USDOT ${i.dot}, ${i.name}${e.pl?`. Our vehicle: plate ${e.pl} (${e.ps})`:""}
Crash type: ${n[t][0]}

${r.trim()||"[Say in a sentence or two what happened.]"}

Our driver could not have prevented this crash. The police accident report is attached${t==="video"?", with the video":". Photos, video and court papers are attached if we have them"}.${e.fat?" Because the crash was fatal, the driver's post-crash drug and alcohol test results, or a statement of why testing was not done, are attached too.":""}

We ask FMCSA to review this crash under the Crash Preventability Determination Program and find it Not Preventable.`,g=(e,t,r)=>`We ask that this request be reopened. New documents are attached.

Crash report ${e.rep}, ${a(e.d)}, USDOT ${r.dot}. The crash type is: ${n[t][0]}. The attached papers show how the other party caused the crash and that our driver had no reasonable way to avoid it.

[Attach something FMCSA hasn't seen: photos, video, the other driver's citation, a court record, or a corrected police report. Without anything new, it closes again.]`,b=(e,t)=>`To: ${e.ag||"Records office"}, Records

We are asking for a copy of the crash report for a crash that involved our vehicle.

Date: ${a(e.d)}${o(e.tm)?`, about ${o(e.tm)}`:""}
Place: ${d(e)}
Our vehicle: ${e.pl?`plate ${e.pl} (${e.ps})`:"commercial truck"}, ${t.name}, USDOT ${t.dot}
State crash record: ${e.rep}

Please tell us the fee and how to pay it, and send the full report, including the narrative and diagram, to this address.

Thank you,
[Your name]
${t.name}
[Your phone]`,y=(e,t)=>`Hello,

${e.length>1?"These records are":"This record is"} on our federal safety record (USDOT ${t.dot}, ${t.name}), and we have asked for ${e.length>1?"them":"it"} to be corrected through FMCSA's DataQs system.

${e.map(r=>r.o.x?`${r.o.k==="i"?"Inspection":"Crash"} report ${r.o.rep}, ${a(r.o.d)}, ${r.o.st}: this is not our vehicle. VIN ${r.o.vin} belongs to USDOT ${r.o.x[0]}, ${r.o.x[1]}. Our number was written down by mistake.`:`Crash report ${r.o.rep}, ${a(r.o.d)}, ${r.o.st}: another party caused this crash. We have asked FMCSA to rule it not preventable.`).join(`

`)}

Please note this in our file and share it with the underwriter before the next renewal or quote. We'll send you the decision when it comes.

Thank you,
[Your name]
${t.name}`;export{n as a,l as b,p as c,a as d,h as e,$ as f,s as g,w as h,f as i,v as j,g as k,b as l,y as m,T as n};
