/* Her answer, on its way back to the couple's own page. */
(function(){const h=location.hash.slice(1),q=BM_CARD.unpack(h),x=q&&q.x,V=window.BM_CONFIG||{},e=V.preview?".html":"",p=x&&/^(zh|zh-hant)$/.test(x.p)?x.p+e:V.preview?"index.html":"./";
if(!x){location.replace(p);return}const s=/^(cs_(live|test)_[A-Za-z0-9]+|preview)$/.test(x.s||"")?"?s="+x.s:"";location.replace(p+s+"#y"+(x.k===1?1:0)+"-"+h)})();
