#!/usr/bin/env python3
"""The most-wanted licenses, state by state: from the agency that gives each one to the page that says how to get it.

  walk.py <agencies.txt> <found.jsonl>     agencies.txt: where|agency|start page|the kinds it gives (KINDS below)

Many licensing boards have no sitemap, so read.py finds nothing on them. This opens the start page and follows the links that
sound like one of its kinds, a few levels down, as politely as read.py does (robots.txt obeyed, one page at a time a site).
For each kind it keeps the three pages that fit best; which one is written down is a person's choice (most-wanted.txt)."""
import sys, re, json, heapq, urllib.parse, threading, collections, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as C, parse as P
KINDS={k:re.compile(v,re.I) for k,v in {
 "li":r"liquor|alcohol|on[- ]?sale|on[- ]?premise|\bwine\b|\bbeer\b","rf":r"retail[- ]?food|food[- ]?(establish|service|permit|licen|facilit)|restaurant","ft":r"mobile[- ]?(food|unit|vend|kitchen)|food[- ]?truck|itinerant|pushcart",
 "cf":r"cottage|home[- ]?(based|bak|process|food|kitchen|produced)|homestead food|food[- ]?freedom|microenterprise","tx":r"sales[- ]?(and|&|/)?[- ]?(use)?[- ]?tax|seller|use tax|vendor'?s? licen|transaction privilege|business tax regist","db":r"assumed|fictitious|trade[- ]?name|doing[- ]?business|\bdba\b|business[- ]?name",
 "gc":r"contractor|builder","el":r"electric(al|ian)","pl":r"plumb","hv":r"hvac|heating|air[- ]?condition|refrigerat|mechanical|warm[- ]?air|sheet[- ]?metal","co":r"cosmetolog|salon|barber|beauty|hair","na":r"\bnail|manicur","ma":r"massage|bodywork",
 "ta":r"tattoo|body[- ]?art|body[- ]?pierc|permanent[- ]?makeup|micropigment","dc":r"child[- ]?care|day[- ]?care|childcare","to":r"tobacco|cigarette|vapor|vaping|nicotine|e-?cig","st":r"short[- ]?term|vacation[- ]?rental|lodging|transient|tourist|bed[- ](and|&)[- ]breakfast|rooming|hotel",
 "re":r"real[- ]?estate|salesperson|\bbroker","se":r"security[- ]?(guard|officer|agenc|compan|contract|patrol|profession)|\bguards?\b|private[- ]?(detective|investigat|protective|security|patrol|employment)|watch[- ,]","ph":r"pharmac","in":r"producer|insurance[- ]?agent|agent[- ]?licen|agency[- ]?licen|individual[- ]?licen|licens",
 "cd":r"dealer","no":r"notar","pe":r"pesticide|pest[- ]?control|applicator|exterminat|structural[- ]?pest","hh":r"home[- ]?(health|care)|personal[- ]?care","ca":r"cannabis|marijuana|dispensar|hemp","si":r"\bsigns?\b"}.items()}
LIC=re.compile(r"licen[cs]|permit|regist|certif|commission|appl(y|ic)|become|how[- ]to|start|open(ing)?\b|requirement|endorse|new[- ]",re.I)
WIDE=re.compile(r"business|profession|occupation|industr|program|service|division|board|trade|provider|dealer|individual|retail|food|environment|facilit|compan|agent|forms?\b|boards",re.I)
BAD=re.compile(r"news|press|event|meeting|minutes|agenda|law|rule|statut|regulation|complaint|lookup|look-up|verif|search|renew|exam\b|examination|faq|frequently|contact|staff|about|login|log-in|sign-in|calendar|career|job|español|spanish|disciplin|violation|enforce|report|newsletter|continuing|board-member|privacy|policy|accessib|facebook|twitter|youtube|instagram|linkedin|archive|statistic|lost|duplicate|reinstat|history|inspection-result|recall|survey|training|webinar|donat|fraud|consumer|patient|parent|famil|grant|scholar|unclaimed|vital|elections?|hunting|fishing",re.I)
SKIP=re.compile(r"\.(docx?|xlsx?|pptx?|zip|jpe?g|png|gif|svg|mp4|ics|csv|pdf)(\?|$)|/es/|/zh|lang=|translate|mailto:|tel:|javascript:|print=|share=",re.I)
def links(b,base):
    s=C.text(b); m=re.search(r'(?is)<base[^>]+href="([^"]+)"',s); base=urllib.parse.urljoin(base,m.group(1)) if m else base; out=[]
    for h,t in re.findall(r'(?is)<a\b[^>]*?href\s*=\s*["\']([^"\'#]+)[^"\']*["\'][^>]*>(.*?)</a>',s):
        t=C.clean(t)[:140]; u=urllib.parse.urljoin(base,C.html.unescape(h.strip())).split("#")[0]
        if u.startswith("http"): out.append((t,u.replace("http://","https://",1)))
    return out
def home(u):
    p=urllib.parse.urlsplit(u); h=p.netloc.lower(); h=h[4:] if h.startswith("www.") else h; return h
def near(u,start):
    """The same site; on a state's one big site (michigan.gov, in.gov, mass.gov), the same agency's part of it, or any page of it that names the kind."""
    a,b=home(u),home(start); return a==b or a.endswith("."+b) or b.endswith("."+a) and a.count(".")>=2
def walk(row):
    start=row["url"]; kinds=row["keep"].split(); K=[(k,KINDS[k]) for k in kinds]; seen={start}; heap=[(0,0,0,start,"")]; n=0; pages=[]; tie=1; most=min(48,10+6*len(kinds)); big=home(start) in ("michigan.gov","in.gov","mass.gov","tn.gov","oklahoma.gov","pa.gov","nj.gov","maine.gov","portal.ct.gov","colorado.gov","nh.gov"); sect=urllib.parse.urlsplit(start).path.rsplit(".",1)[0].rstrip("/")
    while heap and n<most:
        pr,d,_,u,t=heapq.heappop(heap); n+=1
        try: c,ct,e,b=C.get(u)
        except Exception: continue
        if c!=200 or "html" not in (ct or ""): 
            if d==0: pages.append({"u":u,"c":c}); 
            continue
        s=C.text(b); h=re.search(r"(?is)<h1\b[^>]*>(.*?)</h1>",s); tt=re.search(r"(?is)<title[^>]*>(.*?)</title>",s); pages.append({"u":e.split("?utm")[0].replace("http://","https://",1),"t":C.clean(tt.group(1))[:160] if tt else "","h":C.clean(h.group(1))[:160] if h else "","d":d,"b":b,"l":t,"c":200})
        if d>=4: continue
        for x,v in links(b,e):
            if v in seen or SKIP.search(v) or not near(v,start): continue
            p=urllib.parse.unquote(urllib.parse.urlsplit(v).path); say=x+" "+p.replace("/"," ").replace("-"," ").replace("_"," ")
            hit=[k for k,r in K if r.search(say)]; w=(6 if hit else 0)+(3 if LIC.search(say) else 0)+(1 if WIDE.search(say) else 0)-(5 if BAD.search(x+" "+p) else 0)-(3 if big and sect and not p.startswith(sect) and not hit else 0)
            if w<=0: continue
            seen.add(v); heapq.heappush(heap,(-w+d*1.2,d+1,tie,v,x)); tie+=1
    out=[]
    for k,r in K:
        best=[]
        for g in pages:
            if g["c"]!=200: continue
            path=urllib.parse.unquote(urllib.parse.urlsplit(g["u"]).path).replace("-"," ").replace("_"," "); hk,tk,uk=(bool(r.search(x)) for x in (g["h"],g["t"],path)); lk=bool(r.search(g["l"]))
            if not (hk or tk or uk or lk): continue
            if "x" not in g: S,body=P.body_of(g["b"]); g["x"]=C.clean(body)[:60000]; g["L"]=P.lines(body)
            nb=len(r.findall(g["x"])); lic=bool(LIC.search(g["h"]+" "+g["t"]+" "+path)); ap=bool(re.search(r"\bappl(y|ication|icant)|how to (get|become|obtain)|to obtain|initial",g["x"],re.I)); bad=bool(BAD.search(g["h"]+" "+path.rsplit("/",1)[-1]))
            if nb<2 and not hk: continue
            sc=5*hk+3*tk+3*uk+1.5*lk+3*lic+min(nb,12)*.35+1.5*ap-4*bad-.5*g["d"]-.1*g["u"].count("/"); best.append((sc,g))
        best.sort(key=lambda z:-z[0])
        for i,(sc,g) in enumerate(best[:3]): out.append({"w":row["where"],"k":k,"a":row["agency"],"i":i,"sc":round(sc,1),"u":g["u"],"h":g["h"],"t":g["t"],"l":g["l"],"s":P.best(g["h"] or g["t"],g["L"])})
        if not best: out.append({"w":row["where"],"k":k,"a":row["agency"],"i":0,"sc":0,"u":"","h":"","t":"","l":"","s":"","why":f"{len(pages)} pages, first {pages[0]['c'] if pages else 'nothing'}"})
    return out
if __name__=="__main__":
    rows=C.src(sys.argv[1]); lock=threading.Lock(); f=open(sys.argv[2],"w"); done=collections.Counter()
    def one(r):
        try: got=walk(r)
        except Exception as e: got=[{"w":r["where"],"k":k,"a":r["agency"],"i":0,"sc":0,"u":"","h":"","t":"","l":"","s":"","why":str(e)[:120]} for k in r["keep"].split()]
        with lock:
            for g in got: f.write(json.dumps(g,ensure_ascii=False)+"\n"); 
            f.flush(); done["site"]+=1; print(done["site"],r["where"],r["url"],"|".join(f"{g['k']}:{g['sc']}" for g in got if g["i"]==0),flush=True)
    C.pool(rows,one,int(os.environ.get("N","36")))
