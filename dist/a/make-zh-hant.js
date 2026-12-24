/* The invitation page in Chinese. */
(function(){
"use strict";
const LN={en:"英文",hant:"繁體中文",hans:"簡體中文",vi:"越南文",ko:"韓文",hi:"印地文",es:"西班牙文",ja:"日文",he:"希伯來文"},SH=l=>l==="hant"||l==="hans"?"中文":LN[l],H={m:"他",f:"她"},WK="日一二三四五六",B=window.BM;
const D=(i,y)=>{const d=B.date(i);return(y?d.getUTCFullYear()+"年":"")+(d.getUTCMonth()+1)+"月"+d.getUTCDate()+"日"};
window.BM_MK={nowhy:1,chat:[],mean:l=>l.mz,sub:(a,b)=>"名字只填一次，"+(a==="英文"&&b==="中文"?"中英文":b+"和"+a)+"各寫好一份，都按長輩的規矩來。",
reads:{m:"他家裡人看",f:"她家裡人看"},sex:{m:"新郎",f:"新娘"},kid:{m:"他在家排行",f:"她在家排行"},ranks:{m:["不寫","長子","次子","三子","小兒子","獨子"],f:["不寫","長女","次女","三女","小女兒","獨女"]},
lang:SH,full:l=>LN[l],inL:l=>SH(l)+"那份",name:(h,l)=>H[h]+"的"+l+"名字",fa:(h,l)=>H[h]+"父親"+(l?"（"+l+"）":""),mo:(h,l)=>H[h]+"母親"+(l?"（"+l+"）":""),venue:l=>"場地的"+l+"名，有就填",skip:"不填的，就用英文。",
hosts:{both:"兩家父母",own:"各家請各家的",us:"新人自己"},day:(d,t)=>d+" "+t,by:d=>d+"前",none:"不寫日期",good:(c)=>c+"說這天是好日子。",bad:(c,t,s)=>c+"："+t.replace(/[。]$/,"")+"。"+s,see:"看看兩家都說好的日子",
says:"逐句修改",proof:{m:"發給他媽媽過目，免費",f:"發給她媽媽過目，免費"},link:"複製賓客連結",pic:"保存圖片",back:"翻回正面",edit:"哪一句都能改，喜帖跟著變。",reset:"換回原來的字",mine:"改過",
names:"先填兩個人的名字。",ghost:{D:"日期還是我們的例子，先填你們的。",L:"場地還是我們的例子，先填你們的。",P:"父母的名字還是我們的例子。填上，或者選「新人自己」。",N:"先填兩個人的名字。"},
sentP:"已複製，貼到和媽媽的聊天裡就行。",sentG:l=>"已複製。客人點開，先看到"+l+"那份。",share:"我們的喜帖",copied:"已複製，在另一臺設備上打開。",hold:"長按圖片就能保存。",inapp:"請用Safari或Chrome打開這個頁面再保存。",wait:"正在準備印刷文件",paid:"付款成功，謝謝。每一句都可以改，想改幾次都行。",
okd:{m:"他媽媽說沒問題",f:"她媽媽說沒問題"},came:(h,n)=>H[h]+"媽媽改了"+n+"處，已經在喜帖上了。",closed:"很快就能付款了。",
stripe:(n,s)=>"由Stripe代"+s+"收款，賬單上顯示"+n+"。付款頁上還會寫到兩封信和婚期短片，它們是一起給你的。",
date:i=>D(i,1)+"星期"+WK[B.date(i).getUTCDay()],dshort:i=>D(i),time:t=>(t[0]<12?"上午":t[0]===12?"中午":t[0]<18?"下午":"晚上")+(t[0]%12||12)+"點"+(t[1]?t[1]+"分":""),ex:"例子"};
})();
