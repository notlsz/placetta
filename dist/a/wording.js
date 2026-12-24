/* The words of a wedding invitation in nine languages, line by line, each with what it says and why it is there. */
(function(root){
"use strict";
const B=root.BM;
const LANGS={en:"English",hant:"Chinese, Traditional",hans:"Chinese, Simplified",vi:"Vietnamese",ko:"Korean",hi:"Hindi",es:"Spanish",ja:"Japanese",he:"Hebrew"};
const SELF={en:"English",hant:"繁體中文",hans:"简体中文",vi:"Tiếng Việt",ko:"한국어",hi:"हिन्दी",es:"Español",ja:"日本語",he:"עברית"};
const TAG={en:"en",hant:"zh-Hant",hans:"zh-Hans",vi:"vi",ko:"ko",hi:"hi",es:"es",ja:"ja",he:"he"};
const RTL={he:1};
const D="〇一二三四五六七八九",cn=n=>n<=10?(n===10?"十":D[n]):n<20?"十"+D[n-10]:n%10?D[n/10|0]+"十"+D[n%10]:D[n/10|0]+"十",cy=y=>String(y).split("").map(c=>D[c]).join("");
const lday=d=>d<=10?"初"+(d===10?"十":D[d]):d===20?"二十":d===30?"三十":d<20?"十"+D[d-10]:"廿"+D[d-20],lmon=m=>["","正","二","三","四","五","六","七","八","九","十","十一","十二"][m];
const CJK=/^[\u3400-\u9fff\u3005]+$/,HAN=/^[\uac00-\ud7af]+$/,BIG=["歐陽","欧阳","司徒","上官","諸葛","诸葛","司馬","司马","東方","东方","皇甫","尉遲","尉迟","公孫","公孙","慕容","長孫","长孙","夏侯","令狐"],BIGK=["남궁","황보","제갈","사공","선우","서문","독고"];
/* Vietnamese names put the family first: Trần Khánh Linh is Linh. Linh Tran is written the English way round. */
const VN=new Set("nguyen tran le pham huynh hoang phan vu vo dang bui do ho ngo duong ly dinh truong doan lam trinh mai dao cao ha luu luong thai chau ta phung to vuong quach ton kieu tang la quan nghiem".split(" ")),plain=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLowerCase();
/* a parent signs with the family name, so the child is named without it */
const given=s=>{s=String(s||"").trim();if(CJK.test(s)&&s.length>1){const k=BIG.some(b=>s.startsWith(b))&&s.length>2?2:1;return s.slice(k)}if(HAN.test(s)&&s.length>1){const k=BIGK.some(b=>s.startsWith(b))&&s.length>2?2:1;return s.slice(k)}if(/[ \u3000・·]/.test(s)&&/[\u3040-\u30ff\u4e00-\u9fff]/.test(s)){const a=s.split(/[ \u3000・·]+/);return/[\u30a0-\u30ff]/.test(s)?a[0]:a[a.length-1]}const a=s.split(/\s+/);if(a.length>1&&VN.has(plain(a[0]))&&(!VN.has(plain(a[a.length-1]))||a.length>2||/[^\x00-\x7f]/.test(a[0])))return a[a.length-1];return a.length>1?a.slice(0,-1).join(" "):s};
const surname=s=>{const a=String(s||"").trim().split(/\s+/);return a.length>1?a[a.length-1]:""};
/* ---- the day and the hour in each language */
const EM=["January","February","March","April","May","June","July","August","September","October","November","December"],EW=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const N1=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"],O1=["","first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth","thirteenth","fourteenth","fifteenth","sixteenth","seventeenth","eighteenth","nineteenth","twentieth","twenty-first","twenty-second","twenty-third","twenty-fourth","twenty-fifth","twenty-sixth","twenty-seventh","twenty-eighth","twenty-ninth","thirtieth","thirty-first"];
const YW={2026:"two thousand twenty-six",2027:"two thousand twenty-seven",2028:"two thousand twenty-eight"};
const nth=n=>n+(n%10===1&&n!==11?"st":n%10===2&&n!==12?"nd":n%10===3&&n!==13?"rd":"th");
const p2=n=>String(n).padStart(2,"0"),clock=t=>(t[0]%12||12)+(t[1]?":"+p2(t[1]):"")+(t[0]<12?" AM":" PM");
const enT=([h,m])=>{const w=h<12?"in the morning":h===12&&!m?"":h<18?"in the afternoon":"in the evening",n=N1[h%12||12];if(h===12&&!m)return"twelve o'clock noon";return(m===0?n+" o'clock":m===30?"half past "+n:m===15?"a quarter past "+n:m===45?"a quarter to "+N1[(h+1)%12||12]:(h%12||12)+":"+p2(m))+" "+w};
const zhT=([h,m],s)=>{const w=h<12?(h<6?"凌晨":"上午"):h===12?"中午":h<18?"下午":"晚上",n=cn(h%12||12),u=s?"点":"時";return w+(n==="二"&&s?"两":n)+u+(m===0?(s?"":"正"):m===30?"半":(s?cn(m)+"分":cn(m)+"分"))};
const viT=([h,m])=>h+" giờ "+p2(m),koT=([h,m])=>(h<12?"오전 ":h===12?"낮 ":"오후 ")+(h%12||12)+"시"+(m?" "+m+"분":"");
const jaT=([h,m])=>h===12&&!m?"正午":(h<12?"午前":"午後")+cn(h%12||12)+"時"+(m===30?"三十分":m?cn(m)+"分":"");
const hiT=([h,m])=>(h<12?"प्रातः ":h<16?"दोपहर ":h<20?"सायं ":"रात्रि ")+(h%12||12)+(m?":"+p2(m):"")+" बजे",heT=([h,m])=>h+":"+p2(m);
const S1=["","una","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce"];
const esT=([h,m])=>{const q=h%12||12;if(h===12&&!m)return"a las doce del mediodía";const up=m===45,k=up?(q%12)+1:q;return(k===1?"a la ":"a las ")+S1[k]+(m===0?"":m===30?" y media":m===15?" y cuarto":up?" menos cuarto":" y "+m)+(h<12?" de la mañana":h<19?" de la tarde":" de la noche")};
const VW=["Chủ Nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"],KW="일월화수목금토",JW="日月火水木金土",HW=["रविवार","सोमवार","मंगलवार","बुधवार","गुरुवार","शुक्रवार","शनिवार"],HM=["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"],XW=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"],XM=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],EH=["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"],MH=["בינואר","בפברואר","במרץ","באפריל","במאי","ביוני","ביולי","באוגוסט","בספטמבר","באוקטובר","בנובמבר","בדצמבר"];
const CAN=["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"],CHI=["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"],AN=["Rat","Ox","Tiger","Rabbit","Dragon","Snake","Horse","Goat","Monkey","Rooster","Dog","Pig"],AV=["Rat","Buffalo","Tiger","Cat","Dragon","Snake","Horse","Goat","Monkey","Rooster","Dog","Pig"],AZ="鼠牛虎兔龍蛇馬羊猴雞狗豬";
const gzy=(l,d)=>{const m=d.getUTCMonth(),y=d.getUTCFullYear()-(l.m>=11&&m<3?1:0);return((y-4)%60+60)%60};
const gem=n=>{let s="";for(const [v,c] of [[400,"ת"],[300,"ש"],[200,"ר"],[100,"ק"],[90,"צ"],[80,"פ"],[70,"ע"],[60,"ס"],[50,"נ"],[40,"מ"],[30,"ל"],[20,"כ"],[10,"י"],[9,"ט"],[8,"ח"],[7,"ז"],[6,"ו"],[5,"ה"],[4,"ד"],[3,"ג"],[2,"ב"],[1,"א"]])while(n>=v){if(n===15){s+="טו";n=0;break}if(n===16){s+="טז";n=0;break}s+=c;n-=v}return s.length===1?s+"׳":s.slice(0,-1)+"״"+s.slice(-1)};
const heb=i=>{const p={};for(const x of new Intl.DateTimeFormat("he-u-ca-hebrew-nu-latn",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).formatToParts(new Date(+B.date(i)+432e5)))p[x.type]=(p[x.type]||"")+x.value;const e={};for(const x of new Intl.DateTimeFormat("en-u-ca-hebrew-nu-latn",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).formatToParts(new Date(+B.date(i)+432e5)))e[x.type]=x.value;const mo=p.month.replace(/^ב(?=.{2})/,"");return{t:gem(+p.day)+" ב"+mo+" "+gem(+p.year%1000),e:e.day+" "+e.month+" "+e.year}};
/* the greeting a Japanese letter opens with follows the month it is sent, about two months before */
const KI=["新春の候","晩冬の候","早春の候","春暖の候","新緑の候","初夏の候","盛夏の候","晩夏の候","初秋の候","秋涼の候","晩秋の候","初冬の候"],KE=["the new year","late winter","early spring","the mild days of spring","fresh leaves","early summer","midsummer","late summer","early autumn","the cool of autumn","late autumn","early winter"];
/* a child's place in the family: 1 first, 2 second, 3 third, y youngest, o only */
const RANK={hant:{f:{"":"小女",1:"長女",2:"次女",3:"三女",y:"幼女",o:"獨女"},m:{"":"小兒",1:"長男",2:"次男",3:"三男",y:"幼男",o:"獨子"}},hans:{f:{"":"小女",1:"长女",2:"次女",3:"三女",y:"幼女",o:"独女"},m:{"":"小儿",1:"长子",2:"次子",3:"三子",y:"幼子",o:"独子"}},
 vi:{f:{"":"",1:"Trưởng Nữ",2:"Thứ Nữ",3:"Thứ Nữ",y:"Út Nữ",o:"Quý Nữ"},m:{"":"",1:"Trưởng Nam",2:"Thứ Nam",3:"Thứ Nam",y:"Út Nam",o:"Quý Nam"}},ko:{f:{"":"딸",1:"장녀",2:"차녀",3:"삼녀",y:"막내딸",o:"외동딸"},m:{"":"아들",1:"장남",2:"차남",3:"삼남",y:"막내아들",o:"외아들"}},
 ja:{f:{"":"",1:"長女",2:"次女",3:"三女",y:"末娘",o:"一人娘"},m:{"":"",1:"長男",2:"次男",3:"三男",y:"末の息子",o:"一人息子"}},hi:{f:{"":"सुपुत्री",1:"ज्येष्ठ सुपुत्री",2:"द्वितीय सुपुत्री",3:"तृतीय सुपुत्री",y:"कनिष्ठ सुपुत्री",o:"एकमात्र सुपुत्री"},m:{"":"सुपुत्र",1:"ज्येष्ठ सुपुत्र",2:"द्वितीय सुपुत्र",3:"तृतीय सुपुत्र",y:"कनिष्ठ सुपुत्र",o:"एकमात्र सुपुत्र"}}};
const RE={"":"",1:"first ",2:"second ",3:"third ",y:"youngest ",o:"only "},kid=c=>RE[c.ord||""]+(c.sex==="m"?"son":"daughter");
const cap=s=>s[0].toUpperCase()+s.slice(1),two=(a,j)=>a.filter(Boolean).join(j),mean=a=>two(a," and ");
/* two parents with one family name are written once: Robert and Susan Hart */
const pair=(a,j)=>{const [f,m]=a;if(f&&m&&surname(f)&&surname(f)===surname(m))return given(f)+j+m;return two(a,j)};
/* ----
 q: {L, p: which of the two belongs to the family that reads this card, host: "both" | "own" | "us", i: the day, t1, t2, by, to,
     n: [name, name] and P: [[father, mother],[..]] in this language, e: the same in English, sex, ord, place, addr, city, gh: which of them are still our example} */
const W={
en(q,o){const [a,b]=o.pair,H=q.host;
 if(H==="us")o.add("host","Together with their families",["","和双方家人一起"]);
 else if(H==="own")o.add("host",pair(q.P[q.p]," and "),["","父母："+o.z.par(q.p)],"","P"+q.p);
 else o.add("host",pair(q.P[a]," and ")+"\ntogether with\n"+pair(q.P[b]," and "),["","两家父母："+o.z.par(a)+"，"+o.z.par(b)],"","P"+a+"P"+b);
 const c=H==="own"?"at the marriage of their "+(q.sex[q.p]==="m"?"son":"daughter"):"at the marriage of their children";
 if(H!=="us")o.add("ask","request the pleasure of your company\n"+c,["","恭请您参加"+(H==="own"?(q.sex[q.p]==="m"?"儿子":"女儿"):"儿女")+"的婚礼"]);
 const x=H==="own"?q.p:a,y=1-x;o.name("n0",x);o.add("and",H==="own"?"to":"and");o.name("n1",y);
 if(H==="us")o.add("ask","request the pleasure of your company\nat their wedding",["","恭请您参加他们的婚礼"]);
 o.add("day",EW[o.wd]+", the "+O1[o.d]+" of "+EM[o.m]+"\n"+(YW[o.y]||o.y),["",o.z.day],"The date is spelled out in full, the way formal cards do it.","D");
 o.add("time","at "+enT(q.t1),["",o.z.time],"","T");o.place("",["","婚礼地点"]);
 if(q.t2)o.add("after","Dinner at "+enT(q.t2).replace(/ in the (evening|afternoon|morning)$/,""),["","晚宴 "+o.z.t2],"","T2");
 if(q.by!=null)o.add("reply","Kindly reply by the "+O1[o.bd]+" of "+EM[o.bm]+(q.to?"\n"+q.to:""),["","请在"+o.z.by+"前回复"],"","R")},
hant(q,o){W.zhx(q,o,0)},hans(q,o){W.zhx(q,o,1)},
zhx(q,o,s){const H=q.host,R=RANK[s?"hans":"hant"],T=(a,b)=>s?b:a,l=o.lun,g=gzy(l,o.dt);
 o.add("open",T("謹詹於","谨定于"),["We have respectfully chosen this day",""],T("詹 is an old word for picking a day with care. Elders notice it.","The set phrase that opens a formal Chinese invitation."));
 o.add("day",T("公曆","公历")+cy(o.y)+"年"+cn(o.m+1)+"月"+cn(o.d)+"日星期"+(o.wd?cn(o.wd):"日"),[o.long,""],"The date is written out in full, never in numerals.","D");
 o.add("lunar",T("農曆","农历")+"甲乙丙丁戊己庚辛壬癸"[g%10]+"子丑寅卯辰巳午未申酉戌亥"[g%12]+"年"+(l.leap?T("閏","闰"):"")+lmon(l.m)+"月"+lday(l.d)+(l.d>10?"日":""),["The "+nth(l.d)+" day of the "+(l.leap?"leap ":"")+nth(l.m)+" lunar month, Year of the "+AN[g%12],""],"The lunar date sits beside the Western one. It's the first thing many elders check.","D");
 const f=q.p,x=1-f,wei=T("為","为"),dian=T("舉行結婚典禮","举行结婚典礼");
 const hon=i=>q.sex[i]==="m"?"先生":"小姐",both=q.sex[0]===q.sex[1]?[f,x]:[q.sex[0]==="m"?0:1,q.sex[0]==="m"?1:0];
 if(H==="both"){o.couple(wei,both.map(i=>[R[q.sex[i]][q.ord[i]||""],given(q.n[i]),i]),dian,["For the wedding of our "+both.map(i=>kid({sex:q.sex[i],ord:q.ord[i]})+" "+given(q.e.n[i])).join(" and our "),""],(q.ord[f]?"":T("小兒 and 小女","小儿 and 小女")+" are the humble words for your own son and daughter. ")+"A child is named without the family name, because the parents sign with it.")}
 else if(H==="own")o.couple(wei,[[R[q.sex[f]][q.ord[f]||""],given(q.n[f]),f],[T("與","与"),q.n[x],x,hon(x)]],dian,["For the wedding of our "+kid({sex:q.sex[f],ord:q.ord[f]})+" "+given(q.e.n[f])+" and "+(q.sex[x]==="m"?"Mr. ":"Miss ")+q.e.n[x],""],"Your own child is humble, the other family's child gets a title.");
 else o.couple("",both.map(i=>["",q.n[i],i]),dian,["The wedding of "+both.map(i=>q.e.n[i]).join(" and "),""],"The two of you invite, so both full names are used.");
 o.add("ask",T("敬備喜筵","敬备喜宴")+" 恭請".replace("請",T("請","请")),["We have prepared a wedding feast and respectfully invite you",""]);
 o.add("come",T("闔第光臨","阖家光临"),["Please honor us with your whole household",""],T("闔第","阖家")+" invites the whole family, so ask how many are coming.");
 if(H==="us")o.add("sign",[both.map(i=>q.n[i]).join("\n")]+"\n"+T("敬約","敬邀"),["Respectfully, "+both.map(i=>q.e.n[i]).join(" and "),""],"","N");
 else{const hs=H==="own"?[f]:both;o.add("sign",hs.map(i=>two(q.P[i]," ")).join("\n")+"\n"+T("敬約","敬邀"),["Respectfully, "+hs.map(i=>mean(q.e.P[i])).join(", and "),""],"The parents sign, because in a Chinese family the parents invite.",hs.map(i=>"P"+i).join(""))}
 o.place(T("席設","席设"),["Where the banquet is held",""]);
 o.add("time",zhT(q.t1,s)+T("觀禮","仪式")+(q.t2?"　"+zhT(q.t2,s)+T("入席","开席"):""),["Ceremony at "+clock(q.t1)+(q.t2?", seated for dinner at "+clock(q.t2):""),""],q.t2?"Two times, so nobody sits and waits.":"","TT2");
 if(q.by!=null)o.add("reply",T("敬請於","敬请于")+cn(o.bm+1)+"月"+cn(o.bd)+T("日前賜覆","日前回复")+(q.to?"　"+q.to:""),["Kindly reply by "+o.byl,""],"","R")},
vi(q,o){const H=q.host,f=q.p,x=1-f,l=o.lun,g=gzy(l,o.dt),R=RANK.vi,ob=i=>[q.P[i][0]&&"Ông "+q.P[i][0],q.P[i][1]&&"Bà "+q.P[i][1]].filter(Boolean).join("\n"),side=i=>q.sex[0]===q.sex[1]?"Gia đình "+given(q.n[i]):q.sex[i]==="m"?"Nhà Trai":"Nhà Gái";
 if(H==="both")o.cols("host",[f,x].map(i=>[side(i),ob(i),i]),["The parents of "+q.e.n[f]+", and the parents of "+q.e.n[x],""],"Both families sit side by side at the top. Nhà Gái is the bride's side, Nhà Trai the groom's.");
 else if(H==="own")o.add("host",ob(f),[mean(q.e.P[f]),""],"Ông and Bà are the respectful words before a father's and a mother's name.","P"+f);
 o.add("ann",H==="us"?"Cùng gia đình hai bên\nchúng tôi trân trọng báo tin":"Trân trọng báo tin",[H==="us"?"With both our families, we respectfully announce":"respectfully announce",""]);
 o.add("title","Lễ Thành Hôn",["The wedding",""],"Lễ Thành Hôn is the formal name for the wedding itself.");
 o.add("of",H==="us"?"của chúng tôi":"của "+(H==="own"?"con "+(q.sex[f]==="m"?"trai":"gái")+" chúng tôi":"con chúng tôi"),[H==="us"?"of the two of us":H==="own"?"of our "+(q.sex[f]==="m"?"son":"daughter"):"of our children",""]);
 [f,x].forEach((i,k)=>{o.name("n"+k,i,H==="us"?"":R[q.sex[i]][q.ord[i]||""],q.ord[i]&&H!=="us"?q.e.n[i]+", "+kid({sex:q.sex[i],ord:q.ord[i]})+" of the family":"");if(!k)o.add("and","cùng")});
 o.add("time","Hôn lễ được cử hành lúc "+viT(q.t1),["The ceremony is held at "+clock(q.t1),""],"","T");
 o.add("day",VW[o.wd]+", ngày "+o.d+" tháng "+(o.m+1)+" năm "+o.y,[o.long,""],"","D");
 o.add("lunar","(Nhằm ngày "+(l.d<=10?"mùng "+l.d:l.d)+" tháng "+(l.m===1?"Giêng":l.m===12?"Chạp":l.m)+(l.leap?" nhuận":"")+" năm "+CAN[g%10]+" "+CHI[g%12]+")",["The "+nth(l.d)+" day of the "+(l.leap?"leap ":"")+nth(l.m)+" lunar month, Year of the "+AV[g%12],""],"The lunar date goes under the Western one, in brackets.","D");
 o.place("",["",""]);
 o.add("ask","Trân trọng kính mời quý khách đến dự tiệc chung vui\ncùng "+(H==="us"?"chúng tôi":"gia đình chúng tôi"),["We respectfully invite you to celebrate with "+(H==="us"?"us":"our families"),""]);
 if(q.t2)o.add("after","Khai tiệc lúc "+viT(q.t2),["Dinner begins at "+clock(q.t2),""],"Khai tiệc is when dinner is served. Guests use it to decide when to come.","T2");
 o.add("close","Sự hiện diện của quý khách là niềm vinh hạnh của "+(H==="us"?"chúng tôi":"gia đình chúng tôi"),["Your presence is an honor to "+(H==="us"?"us":"our families"),""]);
 if(q.by!=null)o.add("reply","Xin vui lòng hồi đáp trước ngày "+o.bd+" tháng "+(o.bm+1)+(q.to?"\n"+q.to:""),["Please reply before "+o.byl,""],"","R")},
ko(q,o){const H=q.host,f=q.p,x=1-f,l=B.lunar(q.i,1),R=RANK.ko;
 o.add("title","모시는 글",["An invitation",""],"The old heading for a wedding invitation. It means words that ask you to come.");
 o.add("greet","서로 다른 말을 쓰는 집안에서 자란 두 사람이\n이제 한집에서 살아가려 합니다.\n귀한 걸음으로 오셔서 따뜻이 축복해 주시면\n오래도록 고마운 마음으로 간직하겠습니다.",["Two people from families that speak different languages are about to share one home. If you would come and bless them warmly, we'll hold it in our hearts with thanks for a long time.",""],"A short greeting comes before any names. We wrote this one for two families with two languages.");
 if(H==="us"){o.name("n0",f,q.sex[f]==="m"?"신랑":"신부");o.name("n1",x,q.sex[x]==="m"?"신랑":"신부")}
 else [f,x].forEach((i,k)=>o.add("rel"+k,[{t:two(q.P[i]," · ")+"의 "+R[q.sex[i]][q.ord[i]||""]+"  "},{t:given(q.n[i]),b:1}],[given(q.e.n[i])+", "+kid({sex:q.sex[i],ord:q.ord[i]})+" of "+mean(q.e.P[i]),""],k?"":"Each child is named after their parents, father first. The child's name drops the family name.","P"+i+"N"));
 o.add("day",o.y+"년 "+(o.m+1)+"월 "+o.d+"일 "+KW[o.wd]+"요일 "+koT(q.t1),[o.long+", "+clock(q.t1),""],"","DT");
 o.add("lunar","(음력 "+(l.leap?"윤":"")+l.m+"월 "+l.d+"일)",["Lunar calendar, month "+l.m+", day "+l.d,""],"Grandparents often keep the lunar date.","D");o.place("",["",""]);
 if(q.t2)o.add("after","피로연 "+koT(q.t2),["Reception at "+clock(q.t2),""],"","T2");
 if(q.by!=null)o.add("reply",(o.bm+1)+"월 "+o.bd+"일까지 참석 여부를 알려 주시면\n정성껏 준비하겠습니다."+(q.to?"\n"+q.to:""),["If you tell us by "+o.byl+" whether you can come, we'll prepare with care",""],"","R")},
hi(q,o){const H=q.host,f=q.p,x=1-f,R=RANK.hi,pr=i=>[q.P[i][1]&&"श्रीमती "+(q.P[i][0]&&surname(q.P[i][0])&&surname(q.P[i][0])===surname(q.P[i][1])?given(q.P[i][1]):q.P[i][1]),q.P[i][0]&&"श्री "+q.P[i][0]].filter(Boolean).join(" एवं "),ti=i=>(q.sex[i]==="m"?"चि. ":"आयु. ");
 o.add("open","॥ श्री गणेशाय नमः ॥",["Salutations to Lord Ganesha",""],"Hindu cards open with Ganesha's name, so nothing stands in the way. Delete the line if the family isn't Hindu.");
 if(H==="both")o.add("host",pr(f)+"\nतथा\n"+pr(x),[mean([q.e.P[f][1],q.e.P[f][0]])+", with "+mean([q.e.P[x][1],q.e.P[x][0]]),""],"श्रीमती and श्री are Mrs. and Mr. The mother is named first.","P"+f+"P"+x);
 else if(H==="own")o.add("host",pr(f),[mean([q.e.P[f][1],q.e.P[f][0]]),""],"श्रीमती and श्री are Mrs. and Mr. The mother is named first.","P"+f);
 o.add("ask0",H==="us"?"अपने परिवारों के आशीर्वाद से":H==="both"?"अपने बच्चों":"अपनी".replace("नी",q.sex[f]==="m"?"ने":"नी")+" "+R[q.sex[f]][q.ord[f]||""],[H==="us"?"With the blessings of our families":H==="both"?"their children":"their "+kid({sex:q.sex[f],ord:q.ord[f]}),""]);
 const us=H==="us";o.name("n0",f,"","",us?"":ti(f),us?0:1);o.add("and",us?"एवं":"संग",[us?"and":"with",""],us?"":"संग means side by side.");o.name("n1",x,"","",us?"":ti(x),H==="both"?1:0);
 o.add("ask",(us?"अपने":"के")+" शुभ विवाह के मांगलिक अवसर पर\nआपको सपरिवार सादर आमंत्रित करते हैं",[us?"respectfully invite you and your family to the happy occasion of our wedding":"respectfully invite you and your family to the happy occasion of their wedding",""],"सपरिवार means with your whole family.");
 o.add("day",HW[o.wd]+", "+o.d+" "+HM[o.m]+" "+o.y,[o.long,""],"","D");
 o.add("time","विवाह : "+hiT(q.t1)+(q.t2?"\nप्रीतिभोज : "+hiT(q.t2):""),["Wedding at "+clock(q.t1)+(q.t2?", dinner at "+clock(q.t2):""),""],q.t2?"प्रीतिभोज is the feast shared with affection.":"","TT2");o.place("विवाह स्थल",["Where the wedding is",""]);
 if(H!=="us")o.add("sign","दर्शनाभिलाषी\nसमस्त "+two((H==="both"?[f,x]:[f]).map(i=>surname(q.P[i][0]||q.P[i][1])||surname(q.n[i])||q.n[i])," एवं ")+" परिवार",["Longing to see you, all of the "+two((H==="both"?[f,x]:[f]).map(i=>surname(q.e.P[i][0]||q.e.P[i][1])||surname(q.e.n[i]))," and ")+" "+(H==="both"?"families":"family"),""],"Cards are signed दर्शनाभिलाषी, those who long to see you.","P"+f);
 if(q.by!=null)o.add("reply","कृपया "+o.bd+" "+HM[o.bm]+" तक अपने आगमन की सूचना दें"+(q.to?"\n"+q.to:""),["Please tell us by "+o.byl+" that you're coming",""],"","R")},
es(q,o){const H=q.host,f=q.p,x=1-f,ff=q.sex[0]==="f"&&q.sex[1]==="f";
 if(H==="both")o.add("host",two(q.P[f]," y ")+"\n"+two(q.P[x]," y "),[mean(q.e.P[f])+", with "+mean(q.e.P[x]),""],"Both sets of parents are named and both invite.","P"+f+"P"+x);
 else if(H==="own")o.add("host",two(q.P[f]," y "),[mean(q.e.P[f]),""],"","P"+f);else o.add("host","Con la bendición de nuestros padres",["With the blessing of our parents",""]);
 const u=H==="us"?"tenemos":"tienen";
 if(H!=="us")o.add("ask",u+" el honor de invitar a usted\ny a su apreciable familia\n"+(H==="own"?"al matrimonio de su "+(q.sex[f]==="m"?"hijo":"hija"):"al matrimonio de sus "+(ff?"hijas":"hijos")),["have the honor of inviting you and your esteemed family to the marriage of their "+(H==="own"?(q.sex[f]==="m"?"son":"daughter"):"children"),""],"Usted, not tú. The whole family is invited with you.");
 o.name("n0",f);o.add("and",H==="own"?"con":"y");o.name("n1",x);
 if(H==="us")o.add("ask","tenemos el honor de invitar a usted\ny a su apreciable familia a nuestro matrimonio",["we have the honor of inviting you and your esteemed family to our wedding",""],"Usted, not tú. The whole family is invited with you.");
 o.add("day",XW[o.wd]+" "+o.d+" de "+XM[o.m]+" de "+o.y+"\n"+esT(q.t1),[o.long+", "+clock(q.t1),""],"Days and months take small letters in Spanish.","DT");o.place("",["",""]);
 if(q.t2)o.add("after","Recepción "+esT(q.t2),["Reception at "+clock(q.t2),""],"","T2");
 if(q.by!=null)o.add("reply","Se ruega confirmar su asistencia\nantes del "+o.bd+" de "+XM[o.bm]+(q.to?"\n"+q.to:""),["Please confirm before "+o.byl,""],"","R")},
ja(q,o){const H=q.host,f=q.p,x=1-f,R=RANK.ja,k=(o.m+10)%12,who=i=>(q.P[i][0]||q.P[i][1])+(R[q.sex[i]][q.ord[i]||""]?" "+R[q.sex[i]][q.ord[i]||""]:q.sex[i]==="m"?"の息子":"の娘")+" "+given(q.n[i]);
 o.add("open","謹啓",["Respectfully",""],"A formal letter opens with 謹啓 and closes with 謹白. No commas or full stops anywhere, because they mean an ending.");
 o.add("greet",KI[k]+" 皆様にはますますご清祥のことと お慶び申し上げます",["In "+KE[k]+", we are glad to know you are all in good health",""],"Every formal letter greets the season it's sent in, about two months before the day.");
 if(H==="us")o.add("ask0","このたび 私たち二人は 結婚式を挙げることとなりました",["The two of us are to be married",""]);
 else o.add("ask0","このたび "+who(f)+" と "+who(x)+" の婚約が相整い 結婚式を挙げることとなりました",[given(q.e.n[f])+", "+kid({sex:q.sex[f],ord:q.ord[f]})+" of "+(q.e.P[f][0]||q.e.P[f][1])+", and "+given(q.e.n[x])+", "+kid({sex:q.sex[x],ord:q.ord[x]})+" of "+(q.e.P[x][0]||q.e.P[x][1])+", are to be married",""],"Each child is introduced through a parent.","NP0P1");
 o.add("ask","つきましては 日頃のご厚情に感謝を込めて ささやかな披露宴を催したく存じます",["To thank you for your kindness, we would like to hold a small reception",""],"Small, however big it is. Modesty is expected.");
 o.add("come","ご多用中 誠に恐縮ではございますが ご臨席賜りますよう お願い申し上げます",["We know how busy you are, and we humbly ask for the honor of your presence",""]);
 o.add("end","謹白",["Respectfully yours",""]);
 if(H==="us")o.add("sign",q.n[f]+"\n"+q.n[x],[q.e.n[f]+" and "+q.e.n[x],""],"","N");
 const jp=i=>{const [u,v]=q.P[i],a=String(u||"").split(/[ \u3000]+/),b=String(v||"").split(/[ \u3000]+/);return a.length>1&&b.length>1&&a[0]===b[0]?u+"　"+b.slice(1).join(" "):two(q.P[i],"　")};
 if(H!=="us")o.add("sign",(H==="own"?[f]:[f,x]).map(jp).join("\n"),[(H==="own"?[f]:[f,x]).map(i=>mean(q.e.P[i])).join(", and "),""],"The parents sign.","P"+f);
 o.add("day",cy(o.y)+"年"+cn(o.m+1)+"月"+cn(o.d)+"日（"+JW[o.wd]+"曜日）",[o.long,""],"","D");
 o.add("time","挙式 "+jaT(q.t1)+(q.t2?"　披露宴 "+jaT(q.t2):""),["Ceremony at "+clock(q.t1)+(q.t2?", reception at "+clock(q.t2):""),""],"","TT2");o.place("",["",""]);
 if(q.by!=null)o.add("reply","誠に恐れ入りますが "+cn(o.bm+1)+"月"+cn(o.bd)+"日までに ご返事を賜りますよう お願い申し上げます"+(q.to?"　"+q.to:""),["Sorry to trouble you, but please reply by "+o.byl,""],"","R")},
he(q,o){const H=q.host,f=q.p,x=1-f,mix=q.sex[0]!==q.sex[1],h=heb(q.i),ff=q.sex[0]==="f"&&q.sex[1]==="f",va=s=>/^[\u05d0-\u05ea]/.test(s)?"ו"+s:"ו־"+s;
 o.add("open",mix?"קוֹל שָׂשׂוֹן וְקוֹל שִׂמְחָה\nקוֹל חָתָן וְקוֹל כַּלָּה":"קוֹל שָׂשׂוֹן וְקוֹל שִׂמְחָה",[mix?"The sound of joy and gladness, the voice of groom and bride":"The sound of joy and gladness",""],"From Jeremiah 33:11. It's sung at the wedding and opens many invitations.");
 const c=ff?"בנותינו היקרות":q.sex[0]==="m"&&q.sex[1]==="m"?"בנינו היקרים":"ילדינו היקרים";
 o.add("ask",H==="us"?"בשמחה רבה אנו מתכבדים להזמינכם\nלחתונתנו":"בשמחה רבה אנו מתכבדים להזמינכם\nלחתונת "+(H==="own"?(q.sex[f]==="m"?"בננו היקר":"בתנו היקרה"):c),["With great joy, we are honored to invite you to "+(H==="us"?"our wedding":"the wedding of our dear "+(H==="own"?(q.sex[f]==="m"?"son":"daughter"):"children")),""]);
 o.name("n0",f);if(H==="own")o.add("and","עם "+(q.sex[x]==="m"?"בחיר":"בחירת")+" "+(q.sex[f]==="m"?"ליבו":"ליבה"),["with the one "+(q.sex[f]==="m"?"his":"her")+" heart chose",""]);o.name("n1",x,"","",H==="own"?"":/^[\u05d0-\u05ea]/.test(q.n[x])?"ו":"ו־");
 o.add("day",(o.wd===6?"ביום שבת":"ביום "+EH[o.wd])+", "+h.t+"\n"+o.d+" "+MH[o.m]+" "+o.y,[EW[o.wd]+", "+h.e+", "+EM[o.m]+" "+o.d+", "+o.y,""],"The Hebrew date comes first. After sunset the Hebrew day has already changed, so check with your rabbi for an evening wedding.","D");
 o.add("time","חופה בשעה "+heT(q.t1)+(q.t2?"\nסעודה בשעה "+heT(q.t2):""),["The chuppah at "+clock(q.t1)+(q.t2?", dinner at "+clock(q.t2):""),""],"","TT2");o.place("",["",""]);
 if(H==="both")o.cols("host",[f,x].map(i=>[mix?(q.sex[i]==="m"?"הורי החתן":"הורי הכלה"):"ההורים של "+given(q.n[i]),pair(q.P[i]," ו").replace(/ ו(?=[A-Za-z])/," ו־"),i]),["Parents of "+q.e.n[f]+": "+mean(q.e.P[f])+". Parents of "+q.e.n[x]+": "+mean(q.e.P[x]),""],"Both sets of parents are named at the foot of the card.");
 else if(H==="own")o.add("sign",pair(q.P[f]," ו").replace(/ ו(?=[A-Za-z])/," ו־"),[mean(q.e.P[f]),""],"","P"+f);
 if(q.by!=null)o.add("reply","נא לאשר הגעה עד "+o.bd+" "+MH[o.bm]+(q.to?"\n"+q.to:""),["Please confirm by "+o.byl,""],"","R")}
};
function write(q){const dt=B.date(q.i),bd=q.by!=null?B.date(q.by):null,out=[],zt=t=>zhT(t,1);
 const o={dt,y:dt.getUTCFullYear(),m:dt.getUTCMonth(),d:dt.getUTCDate(),wd:dt.getUTCDay(),lun:B.lunar(q.i)};
 o.long=EW[o.wd]+", "+EM[o.m]+" "+o.d+", "+o.y;if(bd){o.bm=bd.getUTCMonth();o.bd=bd.getUTCDate();o.byl=EM[o.bm]+" "+o.bd}
 /* a bride is named first in English */
 o.pair=q.sex[0]==="m"&&q.sex[1]==="f"?[1,0]:[0,1];
 o.z={day:o.y+"年"+(o.m+1)+"月"+o.d+"日，星期"+"日一二三四五六"[o.wd],time:zt(q.t1),t2:q.t2?zt(q.t2):"",by:bd?(o.bm+1)+"月"+o.bd+"日":"",par:i=>two(q.e.P[i],"、")};
 const gh=k=>{const g=q.gh||{};return!!((/P0/.test(k)&&g.P0)||(/P1/.test(k)&&g.P1)||(/N/.test(k)&&(g.n0||g.n1))||(/D/.test(k)&&g.i)||(/T(?!2)/.test(k)&&g.t1)||(/L/.test(k)&&g.place)||(/R/.test(k)&&g.by))};
 o.add=(id,t,m,w,k)=>out.push({id,t,m:(m||["",""])[0],mz:(m||["",""])[1],w:w||"",k:k||"",g:gh(k||"")});
 o.name=(id,i,r,m,pre,gv)=>out.push({id,t:(pre||"")+(gv?given(q.n[i]):q.n[i]),r:r||"",m:m||(q.n[i]!==q.e.n[i]?q.e.n[i]:""),mz:"",w:"",k:"N",who:i,g:!!(q.gh&&q.gh["n"+i])});
 o.couple=(a,ps,z,m,w)=>out.push({id:"couple",t:a+ps.map(p=>p[0]+p[1]+(p[3]||"")).join(" ")+z,a,ps:ps.map(p=>({r:p[0],t:p[1],who:p[2],e:p[3]||""})),z,m:m[0],mz:m[1],w:w||"",k:"N",g:!!(q.gh&&(q.gh.n0||q.gh.n1))});
 o.cols=(id,cs,m,w)=>out.push({id,t:cs.map(c=>c[0]+"\n"+c[1]).join("\n"),cs:cs.map(c=>({h:c[0],t:c[1],who:c[2]})),m:m[0],mz:m[1],w:w||"",k:"P0P1",g:gh("P0P1")});
 o.place=(h,m)=>{out.push({id:"place",t:q.place,h,m:m&&m[0]?m[0]:"",mz:(m&&m[1])||"",w:"",k:"L",g:gh("L")});if(q.addr)out.push({id:"addr",t:q.addr,m:"",mz:"",w:"",k:"L",g:gh("L")})};
 W[q.L](q,o);return out}
const SAMPLE={
en:{m:{en:"Daniel Hart",ko:"다니엘 하트",ja:"ダニエル・ハート",hi:"डैनियल हार्ट",he:"דניאל הארט"},f:{en:"Olivia Hart",ko:"올리비아 하트",ja:"オリビア・ハート",hi:"ओलिविया हार्ट",he:"אוליביה הארט"},P:{en:["Robert Hart","Susan Hart"],ko:["로버트 하트","수잔 하트"],ja:["ロバート・ハート","スーザン・ハート"],hi:["रॉबर्ट हार्ट","सूज़न हार्ट"],he:["רוברט הארט","סוזן הארט"]}},
hant:{m:{en:"Kevin Chen",hant:"陳家明",hans:"陈家明"},f:{en:"Emily Chen",hant:"陳美儀",hans:"陈美仪"},P:{en:["David Chen","Mei Lin"],hant:["陳大文","林美華"],hans:["陈大文","林美华"]}},
vi:{m:{en:"Minh Tran",vi:"Trần Quang Minh"},f:{en:"Linh Tran",vi:"Trần Khánh Linh"},P:{en:["Thanh Tran","Hoa Le"],vi:["Trần Văn Thành","Lê Thị Hoa"]}},
ko:{m:{en:"Joon Kim",ko:"김준호"},f:{en:"Grace Kim",ko:"김은혜"},P:{en:["Youngsoo Kim","Jungsook Lee"],ko:["김영수","이정숙"]}},
hi:{m:{en:"Arjun Sharma",hi:"अर्जुन शर्मा"},f:{en:"Priya Sharma",hi:"प्रिया शर्मा"},P:{en:["Rajesh Sharma","Sunita Sharma"],hi:["राजेश शर्मा","सुनीता शर्मा"]}},
es:{m:{en:"Mateo Morales"},f:{en:"Sofía Morales"},P:{en:["Carlos Morales","Elena Ruiz"]}},
ja:{m:{en:"Ken Tanaka",ja:"田中 健"},f:{en:"Emi Tanaka",ja:"田中 恵美"},P:{en:["Ichiro Tanaka","Yoko Tanaka"],ja:["田中 一郎","田中 洋子"]}},
he:{m:{en:"Adam Levi",he:"אדם לוי"},f:{en:"Noa Levi",he:"נועה לוי"},P:{en:["David Levi","Merav Levi"],he:["דוד לוי","מירב לוי"]}}};SAMPLE.hans=SAMPLE.hant;
/* ---- one line as the pieces a person can change, and the changes put back */
const atoms=l=>l.cs?l.cs.flatMap((c,i)=>[[i+".h",c.h],[i+".t",c.t]]):l.ps?[...(l.a?[["a",l.a]]:[]),...l.ps.flatMap((p,i)=>[...(p.r?[[i+".r",p.r]]:[]),[i+".t",p.t],...(p.e?[[i+".e",p.e]]:[])]),["z",l.z]]:Array.isArray(l.t)?l.t.map((x,i)=>[i+".t",x.t]):[["t",l.t],...(l.r?[["r",l.r]]:[])];
function apply(lines,E){if(!E)return lines;return lines.map(l=>{const e=E[l.id];if(!e)return l;const n=Object.assign({},l,{own:1});if(l.cs)n.cs=l.cs.map((c,i)=>({...c,h:e[i+".h"]??c.h,t:e[i+".t"]??c.t}));else if(l.ps){n.ps=l.ps.map((p,i)=>({...p,r:e[i+".r"]??p.r,t:e[i+".t"]??p.t,e:e[i+".e"]??p.e}));n.a=e.a??l.a;n.z=e.z??l.z}else if(Array.isArray(l.t))n.t=l.t.map((x,i)=>({...x,t:e[i+".t"]??x.t}));else{n.t=e.t??l.t;if(l.r)n.r=e.r??l.r}n.g=false;return n}).filter(l=>atoms(l).some(a=>String(a[1]).trim()))}
/* ---- everything the couple typed, turned into the lines of one card. S is the page's own record, k which card */
const pick=(m,L,i)=>m&&m[L]&&m[L][i]&&String(m[L][i]).trim();
function card(S,k,o){o=o||{};const L=S.L[k],sex=S.sex,sm=i=>SAMPLE[S.L[i]],n=[0,1].map(i=>pick(S.n,L,i)||pick(S.n,"en",i)||sm(i)[sex[i]][L]||sm(i)[sex[i]].en),en=[0,1].map(i=>pick(S.n,"en",i)||pick(S.n,L,i)||sm(i)[sex[i]].en);
 const par=(l,i)=>{const p=S.P&&S.P[l]&&S.P[l][i];return p&&(p[0]||p[1])?[String(p[0]||"").trim(),String(p[1]||"").trim()]:null},P=[0,1].map(i=>par(L,i)||par("en",i)||sm(i).P[L]||sm(i).P.en),Pe=[0,1].map(i=>par("en",i)||par(L,i)||sm(i).P.en);
 const t=s=>{const m=/^(\d\d?):?(\d\d)$/.exec(s||"");return m?[+m[1],+m[2]]:null},i=S.d?B.index(S.d):B.index(day1(S)),place=pick(S.place,L,0)||pick(S.place,"en",0)||"The Foundry",addr=pick(S.place,L,1)||pick(S.place,"en",1)||(pick(S.place,"en",0)||pick(S.place,L,0)?"":"42-38 9th Street, Long Island City, New York");
 const by=S.by==="-"?null:S.by?B.index(S.by):Math.max(i-31,0),live=o.fresh?null:{n0:!pick(S.n,"en",0)&&!pick(S.n,L,0),n1:!pick(S.n,"en",1)&&!pick(S.n,L,1),P0:!par(L,0)&&!par("en",0),P1:!par(L,1)&&!par("en",1),i:!S.d,t1:!S.t1&&!S.d,place:!pick(S.place,"en",0)&&!pick(S.place,L,0),by:!S.by&&!S.d};
 const q={L,p:k,host:S.host||"both",i,t1:t(S.t1)||[16,0],t2:S.t2==="-"?null:t(S.t2)||[18,0],by,to:S.to||"",n,P,e:{n:en,P:Pe},sex,ord:S.ord||["",""],place,addr,gh:live};
 const lines=apply(write(q),S.ed&&S.ed[L]),ini=(L==="en"&&q.host!=="own"?(sex[0]==="m"&&sex[1]==="f"?[1,0]:[0,1]):[k,1-k]).map(j=>{const s=n[j].trim();return[.../[\u3400-\u9fff\uac00-\ud7af]/.test(s)?s:given(s)][0]||""});return{L,lines,ini,q}}
/* the example day is one the families in the example would accept */
const day1=S=>S.L.includes("he")?"2027-07-11":S.L.includes("ja")?"2027-07-18":"2027-05-15";
root.BM_WORDS={SAMPLE,day1,atoms,apply,card,LANGS,SELF,TAG,RTL,write,given,surname,clock,EM,EW};
})(typeof window!=="undefined"?window:globalThis);
