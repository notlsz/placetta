/* Both Mothers: which days each mother's calendar calls good. Everything runs on the visitor's own device. */
(function(root){
"use strict";
const X=root.BM_L10N||{};
const J=root.BM_DAYS, DAY=864e5, T0=Date.parse(J.start+"T00:00:00Z"), CNY=root.BM_CNY;
const NAMES=X.NAMES||{zh:"Chinese",hi:"Hindu",vi:"Vietnamese",ko:"Korean",ja:"Japanese",he:"Jewish",el:"Greek Orthodox",ca:"Catholic",ar:"Muslim",no:"No calendar"};
const CALS=X.CALS||{zh:"Chinese almanac",hi:"Hindu panchang",vi:"Vietnamese almanac",ko:"Korean calendar",ja:"Japanese calendar",he:"Jewish calendar",el:"Greek Orthodox calendar",ca:"Catholic calendar",ar:"Muslim calendar",no:"No calendar"};
const ORDER=["zh","hi","vi","ko","ja","he","el","ca","ar","no"];
const STEM="甲乙丙丁戊己庚辛壬癸",BRANCH="子丑寅卯辰巳午未申酉戌亥";
const ANIMAL=X.ANIMAL||["Rat","Ox","Tiger","Rabbit","Dragon","Snake","Horse","Goat","Monkey","Rooster","Dog","Pig"], ANIMAL_VI=X.ANIMAL_VI||["Rat","Buffalo","Tiger","Cat","Dragon","Snake","Horse","Goat","Monkey","Rooster","Dog","Pig"];
const OFFICER="建除满平定执破危成收开闭";
const NAK=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
const TITHI=["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Purnima"];
const HIJRI=["Muharram","Safar","Rabi al-Awwal","Rabi al-Thani","Jumada al-Ula","Jumada al-Akhira","Rajab","Shaban","Ramadan","Shawwal","Dhu al-Qadah","Dhu al-Hijjah"];
const ROKU={A:"大安",C:"赤口",S:"先勝",T:"友引",P:"先負",B:"仏滅"};
const CITIES=[["New York","America/New_York"],["Toronto","America/Toronto"],["Chicago","America/Chicago"],["Houston","America/Chicago"],["Denver","America/Denver"],["Phoenix","America/Phoenix"],["San Francisco","America/Los_Angeles"],["Los Angeles","America/Los_Angeles"],["Vancouver","America/Vancouver"],["Honolulu","Pacific/Honolulu"],["London","Europe/London"],["Paris","Europe/Paris"],["Athens","Europe/Athens"],["Tel Aviv","Asia/Jerusalem"],["Nairobi","Africa/Nairobi"],["Johannesburg","Africa/Johannesburg"],["Dubai","Asia/Dubai"],["Mumbai","Asia/Kolkata"],["Delhi","Asia/Kolkata"],["Bangkok","Asia/Bangkok"],["Ho Chi Minh City","Asia/Ho_Chi_Minh"],["Kuala Lumpur","Asia/Kuala_Lumpur"],["Singapore","Asia/Singapore"],["Hong Kong","Asia/Hong_Kong"],["Taipei","Asia/Taipei"],["Seoul","Asia/Seoul"],["Tokyo","Asia/Tokyo"],["Perth","Australia/Perth"],["Melbourne","Australia/Melbourne"],["Sydney","Australia/Sydney"],["Auckland","Pacific/Auckland"]];
const date=i=>new Date(T0+i*DAY), key=i=>date(i).toISOString().slice(0,10), index=k=>Math.round((Date.parse(k+"T00:00:00Z")-T0)/DAY), wday=i=>date(i).getUTCDay(), year=i=>date(i).getUTCFullYear();
const nice=(i,o)=>date(i).toLocaleDateString("en-US",Object.assign({weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"},o||{}));
/* ---- time zones */
const FM={};
function parts(tz,ms){const f=FM[tz]||(FM[tz]=new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}));const p={};for(const x of f.formatToParts(new Date(ms)))p[x.type]=+x.value;return p}
function off(tz,ms){const p=parts(tz,ms);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-Math.floor(ms/6e4)*6e4}
const MID={};
function midnight(i,tz){const c=MID[tz]||(MID[tz]=[]);if(c[i]!=null)return c[i];const g=T0+i*DAY;let u=g-off(tz,g);u=g-off(tz,u);return c[i]=u/6e4}
function clock(min,i,tz,raw){const m=Math.round(min-midnight(i,tz));const p=parts(tz,min*6e4);let h=p.hour,n=p.minute;if(m>=1439)return X.midnight&&!raw?X.midnight:"midnight";if(X.clock&&!raw)return X.clock(h,n);const a=h<12?"AM":"PM";h=h%12||12;return h+":"+String(n).padStart(2,"0")+" "+a}
/* ---- Hindu windows for a city: good if two hours or more fall between 9 AM and 10 PM */
const HC={};
function hindu(tz){if(HC[tz])return HC[tz];const L=[];let k=0;for(let i=0;i<J.n;i++){const m=midnight(i,tz),a=m+540,b=m+1320;let tot=0;const w=[];while(k<J.win.length&&J.win[k][1]<=a)k++;for(let q=k;q<J.win.length&&J.win[q][0]<b;q++){const [s,e,n,t]=J.win[q],x=Math.max(a,s),y=Math.min(b,e);if(y<=x)continue;tot+=y-x;const l=w[w.length-1];if(l&&x-l[1]<3){l[1]=y;if(!l[2].includes(n))l[2].push(n)}else w.push([x,y,[n],t])}
  let why="";if(tot<120){const noon=m+780;const c=J.closed.find(c=>c[0]<=noon&&c[1]>noon);why=c?c[2]:tot?"short":"stars"}
  L.push({l:tot>=120?2:tot?1:0,w,tot,why})}return HC[tz]=L}
/* ---- lunar facts */
function lunar(i,kr){const R=kr?J.lunarKR:J.lunarCN;let r=R[0];for(const x of R){if(x[0]<=i)r=x;else break}return{m:Math.abs(r[1]),leap:r[1]<0,d:i-r[0]+1}}
const gz=i=>(J.gz0+i)%60, stem=i=>STEM[gz(i)%10], branch=i=>gz(i)%12, clash=i=>(branch(i)+6)%12;
function hijri(i){let r=J.hijri[0];for(const x of J.hijri){if(x[0]<=i)r=x;else break}return{m:r[1],d:i-r[0]+1,y:r[2]}}
/* birth animal by the lunar new year of that year */
function animal(b){const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(b||"");if(!m)return -1;let y=+m[1];const c=CNY[y-1950];if(c==null)return -1;const md=(+m[2]-1)*31+ +m[3];if(md<c)y--;return((y-4)%12+12)%12}
const CLASHES={zh:1,vi:1};
/* ---- one mother, one day */
const WHY=X.WHY||{
 zh:{y:["Good for marrying","The almanac says 宜嫁娶."],j:["Not a day to marry","The almanac says 忌嫁娶."],g:["Ghost Month","The seventh lunar month. Most families wait."],x:["A 三娘煞 day","Listed as good, but some families skip these six days of the month."],n:["Not on her list","The almanac doesn't name it as a day to marry."]},
 vi:{h:["Good for a wedding","A hoàng đạo day, good for cưới gả."],y:["Not quite","Good for cưới gả, but a hắc đạo day."],t:["Tam Nương day","Families don't hold weddings on it."],k:["Nguyệt Kỵ day","Families don't hold weddings on it."],j:["Not a day to marry","The almanac advises against weddings."],g:["Seventh lunar month","The Ngâu month. Most families wait."],q:["Not on her list","Hoàng đạo, but not named for weddings."],n:["Not on her list","The almanac doesn't name it for weddings."]},
 ko:{s:["손 없는 날","A day with no bad spirits about."],l:["Leap month","윤달. Many families wait."],n:["An ordinary day","Not one of the 손 없는 날."]},
 ja:{A:["大安, Taian","Lucky from morning to night."],T:["友引, Tomobiki","Shares its luck with friends."],S:["先勝, Senshō","Lucky in the morning only."],P:["先負, Senbu","Lucky in the afternoon only."],C:["赤口, Shakkō","Lucky only around noon."],B:["仏滅, Butsumetsu","The one weddings stay away from."]},
 he:{t:["Doubly good","A Tuesday, the day called good twice in Genesis."],k:["Open for weddings","No Shabbat, no holiday, no mourning period."],e:["Open for weddings","It's the month of Elul, a favorite for weddings."],b:["Lag BaOmer","The one day of the Omer with weddings everywhere."],x:["Tu B'Av","The Jewish day of love."],s:["Shabbat","Only after nightfall."],d:["Friday","It would have to end before Shabbat."],r:["Rosh Hashanah","No weddings."],y:["Yom Kippur","No weddings."],u:["Sukkot","No weddings until it's over."],p:["Passover","No weddings."],v:["Shavuot","No weddings."],w:["The Three Weeks","A time of mourning. No weddings."],f:["A fast day","Only after nightfall."],o:["Counting the Omer","Most communities don't hold weddings."],c:["Counting the Omer","Customs differ. Ask your rabbi."],z:["Ten Days of Repentance","Most families wait."],m:["Purim or its fast","Rabbis steer couples away from it."],a:["The tenth of Av","Only after midday."]},
 el:{k:["The Church says yes","Not a fast or a feast that closes weddings."],l:["Great Lent or Holy Week","The Church doesn't hold weddings."],e:["Pascha","The Church doesn't hold weddings."],p:["Pentecost","The Church doesn't hold weddings."],d:["August 1 to 15","The Dormition fast. No weddings."],j:["August 29","The Beheading of St. John. No weddings."],c:["September 14","The Exaltation of the Holy Cross. No weddings."],n:["December 13 to 25","No weddings before Christmas."],t:["January 5 and 6","Theophany. No weddings."]},
 ca:{k:["Open for weddings","Not Lent, not Holy Week."],l:["Lent","Many parishes ask couples to wait."],e:["Easter Sunday","Most parishes don't hold weddings."],g:["Good Friday or Holy Saturday","The Church doesn't hold weddings."]},
 ar:{k:["A fine day","Islam has no unlucky days. This one is clear of Ramadan and both Eids."],w:["Shawwal","A favored month for weddings."],r:["Ramadan","Families wait until it's over."],f:["Eid al-Fitr","A day for family visits."],a:["Arafah and Eid al-Adha","Most families wait."],m:["First days of Muharram","Many families wait."]},
 no:{k:["Any day","She's happy with whatever you pick."]}};
const HWHY=X.HWHY||{chaturmas:["Chaturmas","The four months when Vishnu sleeps. No weddings."],kharmas:["Kharmas","The sun is in a sign that closes weddings."],venus:["Venus is hidden","No weddings while Venus is too close to the sun."],jupiter:["Jupiter is hidden","No weddings while Jupiter is too close to the sun."],short:["Too few good hours","Less than two good hours between 9 AM and 10 PM."],stars:["The stars don't fit","None of the eleven wedding stars at a good hour."]};
function ask(t,i,o){o=o||{};
 if(t==="hi"){const h=hindu(o.tz||"America/New_York")[i];if(h.l>=2)return X.hours?{l:2,t:X.hoursT,s:X.hours(h.w.map(w=>[clock(w[0],i,o.tz),clock(w[1],i,o.tz)]),o.city),w:h.w}:{l:2,t:"Good hours",s:h.w.map(w=>clock(w[0],i,o.tz)+" to "+clock(w[1],i,o.tz)).join(", and ")+(o.city?" in "+o.city:"")+".",w:h.w};const y=HWHY[h.why];return{l:h.l,t:y[0],s:y[1],w:h.w}}
 let l=+J.T[t][i];const r=J.R[t][i]==="."?"k":J.R[t][i],y=WHY[t][r];
 if(l>=2&&CLASHES[t]&&o.births){const c=clash(i),A=t==="vi"?ANIMAL_VI:ANIMAL;if(o.births.some(b=>animal(b)===c)){const z=X.clash?X.clash(A[c]):["Clashes with the "+A[c],"One of you was born in a "+A[c]+" year."];return{l:1,t:z[0],s:z[1],clash:1}}}
 return{l,t:y[0],s:y[1],r}}
function levels(t,o){const a=new Uint8Array(J.n);for(let i=0;i<J.n;i++)a[i]=ask(t,i,o).l;return a}
root.BM={J,DAY,NAMES,CALS,ORDER,STEM,BRANCH,ANIMAL,ANIMAL_VI,OFFICER,NAK,TITHI,HIJRI,ROKU,CITIES,date,key,index,wday,year,nice,clock,midnight,hindu,lunar,gz,stem,branch,clash,hijri,animal,ask,levels,CLASHES};
})(typeof window!=="undefined"?window:globalThis);
