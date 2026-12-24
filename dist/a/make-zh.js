/* The invitation page in Chinese. */
(function(){
"use strict";
const LN={en:"英文",hant:"繁体中文",hans:"简体中文",vi:"越南文",ko:"韩文",hi:"印地文",es:"西班牙文",ja:"日文",he:"希伯来文"},SH=l=>l==="hant"||l==="hans"?"中文":LN[l],H={m:"他",f:"她"},WK="日一二三四五六",B=window.BM;
const D=(i,y)=>{const d=B.date(i);return(y?d.getUTCFullYear()+"年":"")+(d.getUTCMonth()+1)+"月"+d.getUTCDate()+"日"};
window.BM_MK={nowhy:1,chat:[],mean:l=>l.mz,sub:(a,b)=>"名字只填一次，"+(a==="英文"&&b==="中文"?"中英文":b+"和"+a)+"各写好一份，都按长辈的规矩来。",
reads:{m:"他家里人看",f:"她家里人看"},sex:{m:"新郎",f:"新娘"},kid:{m:"他在家排行",f:"她在家排行"},ranks:{m:["不写","长子","次子","三子","小儿子","独子"],f:["不写","长女","次女","三女","小女儿","独女"]},
lang:SH,full:l=>LN[l],inL:l=>SH(l)+"那份",name:(h,l)=>H[h]+"的"+l+"名字",fa:(h,l)=>H[h]+"父亲"+(l?"（"+l+"）":""),mo:(h,l)=>H[h]+"母亲"+(l?"（"+l+"）":""),venue:l=>"场地的"+l+"名，有就填",skip:"不填的，就用英文。",
hosts:{both:"两家父母",own:"各家请各家的",us:"新人自己"},day:(d,t)=>d+" "+t,by:d=>d+"前",none:"不写日期",good:(c)=>c+"说这天是好日子。",bad:(c,t,s)=>c+"："+t.replace(/[。]$/,"")+"。"+s,see:"看看两家都说好的日子",
says:"逐句修改",proof:{m:"发给他妈妈过目，免费",f:"发给她妈妈过目，免费"},link:"复制宾客链接",pic:"保存图片",back:"翻回正面",edit:"哪一句都能改，请柬跟着变。",reset:"换回原来的字",mine:"改过",
names:"先填两个人的名字。",ghost:{D:"日期还是我们的例子，先填你们的。",L:"场地还是我们的例子，先填你们的。",P:"父母的名字还是我们的例子。填上，或者选“新人自己”。",N:"先填两个人的名字。"},
sentP:"已复制，贴到和妈妈的聊天里就行。",sentG:l=>"已复制。客人点开，先看到"+l+"那份。",share:"我们的请柬",copied:"已复制，在另一台设备上打开。",hold:"长按图片就能保存。",inapp:"请用Safari或Chrome打开这个页面再保存。",wait:"正在准备印刷文件",paid:"付款成功，谢谢。每一句都可以改，想改几次都行。",
okd:{m:"他妈妈说没问题",f:"她妈妈说没问题"},came:(h,n)=>H[h]+"妈妈改了"+n+"处，已经在请柬上了。",closed:"很快就能付款了。",
stripe:(n,s)=>"由Stripe代"+s+"收款，账单上显示"+n+"。付款页上还会写到两封信和婚期短片，它们是一起给你的。",
date:i=>D(i,1)+"星期"+WK[B.date(i).getUTCDay()],dshort:i=>D(i),time:t=>(t[0]<12?"上午":t[0]===12?"中午":t[0]<18?"下午":"晚上")+(t[0]%12||12)+"点"+(t[1]?t[1]+"分":""),ex:"例子"};
})();
