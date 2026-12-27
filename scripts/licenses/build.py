#!/usr/bin/env python3
"""The license files the site serves (site/data/licenses, one a state or country), from what read.py kept and the official
directories (Oregon, Minnesota, Singapore, Australia, France, the United Kingdom) and the federal list. docs/LICENSE-PAGES.md.

  build.py <work folder> [--day 2026-12-26]"""
import json, re, os, sys, glob, hashlib, collections, zipfile, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as C, parse as P, lists, registers, labor
WORK=sys.argv[1] if len(sys.argv)>1 else "."; ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..",".."); OUT=os.path.join(ROOT,"site","data","licenses")
DAY="2026-12-26"
CITY={"NYC":("New York City","NY"),"LA-CITY":("Los Angeles","CA"),"LAC":("Los Angeles County","CA"),"SF":("San Francisco","CA"),"SDG":("San Diego","CA"),"SJ":("San Jose","CA"),"OAK":("Oakland","CA"),"SAC":("Sacramento","CA"),"FRESNO":("Fresno","CA"),"LB":("Long Beach","CA"),"ANA":("Anaheim","CA"),"IRV":("Irvine","CA"),"CHI":("Chicago","IL"),"HOU":("Houston","TX"),"DAL":("Dallas","TX"),"AUS":("Austin","TX"),"SAT":("San Antonio","TX"),"FTW":("Fort Worth","TX"),"ELP":("El Paso","TX"),"PHX":("Phoenix","AZ"),"TUC":("Tucson","AZ"),"MESA":("Mesa","AZ"),"SCO":("Scottsdale","AZ"),"PHL":("Philadelphia","PA"),"PIT":("Pittsburgh","PA"),"BOS":("Boston","MA"),"CAM":("Cambridge","MA"),"SEA":("Seattle","WA"),"PDX":("Portland","OR"),"DEN":("Denver","CO"),"DC":("","DC"),"MIA":("Miami","FL"),"MDC":("Miami-Dade County","FL"),"ORL":("Orlando","FL"),"TPA":("Tampa","FL"),"JAX":("Jacksonville","FL"),"ATL":("Atlanta","GA"),"CLT":("Charlotte","NC"),"RAL":("Raleigh","NC"),"NSH":("Nashville","TN"),"MEM":("Memphis","TN"),"NOLA":("New Orleans","LA"),"LVG":("Las Vegas","NV"),"CLK":("Clark County","NV"),"MSP":("Minneapolis","MN"),"STP":("Saint Paul","MN"),"MKE":("Milwaukee","WI"),"DET":("Detroit","MI"),"CLE":("Cleveland","OH"),"COL":("Columbus","OH"),"CIN":("Cincinnati","OH"),"IND":("Indianapolis","IN"),"KCM":("Kansas City","MO"),"STL":("St. Louis","MO"),"OMA":("Omaha","NE"),"OKC":("Oklahoma City","OK"),"TUL":("Tulsa","OK"),"ABQ":("Albuquerque","NM"),"SLC":("Salt Lake City","UT"),"BOI":("Boise","ID"),"HNL":("Honolulu","HI"),"BAL":("Baltimore","MD"),"VAB":("Virginia Beach","VA"),"RIC":("Richmond","VA"),"LOU":("Louisville","KY")}
# what a government asks to be said beside what it publishes, shown under what's found (docs/LICENSE-PAGES.md, "Terms")
SOURCE={"GB":"Contains public sector information licensed under the Open Government Licence v3.0.","FR":"Source: Entreprendre.Service-Public.fr (DILA), Licence Ouverte 2.0.",
 "JP":"Source: 行政手続等の棚卸調査結果 (Digital Agency of Japan, August 26, 2026, digital.go.jp/resources/procedures-survey-results), selected and edited by Placetta.",
 "TW":"Source: 公司行號及有限合夥營業項目代碼表 (Department of Commerce, Ministry of Economic Affairs).","CN":"Source: 北京市行政许可事项清单（2025年版）.","KR":"Source: Korean Law Information Center (law.go.kr).","BR":"Source: gov.br, CC BY-ND 3.0."}
for _st in labor.ST.values(): SOURCE["US-"+_st]="Some of these are from the License Finder, CareerOneStop, U.S. Department of Labor."
S=collections.defaultdict(lambda:{"rows":{} })
# pages that name a license and aren't one: news, courses, renewals, bulletins, families
NOTONE=re.compile(r"^(technical bulletin|new (application|online)|operating .* without|county clerk forms|renovar|renovaci|realizar el tr|actualiz|presentar |solicitar modificac|modific|baja |lupa- ja kortti|permit extension|county clerk|familieninformation|related |stand-?alone technical)|voranmeldung|lupaavaa|koulutu|startup|skyldighet|viagem para menor|kitaplatz|familiennachzug|electrodependient|fines adoptivos|citizens of|frequently asked|learn (more|how|about)|^revocation|^business (&|and) licen[cs]es$|webinar|updated? (rules|process)|forms and documents",re.I)
def add(shard,name,place,agency,url,says="",fee="",pdf="",apply="",en="",cite="",n=0,read=DAY,takes="",attach="",held=0):
    name=re.sub(r"\s+"," ",name).strip(" .-–"); name=re.sub(r"\bBusiness business license\b","business license",name); url=url.replace(":443/","/"); says="" if re.search(r"<|\\r|\\n|&[a-z]+;",says) else says
    if not name or not url.startswith("https://") or NOTONE.search(name): return
    k=(place.lower(),re.sub(r"[^\w]+"," ",name.lower()).strip()); had=S[shard]["rows"].get(k)
    if had and (bool(had[4]),-len(had[3]))>=(bool(says),-len(url)): return
    S[shard]["rows"][k]=[name,place,agency,url,says[:330],fee[:200],pdf,apply,en,cite,n,takes[:60],attach[:240],held]
def write():
    os.makedirs(OUT,exist_ok=True); [os.remove(f) for f in glob.glob(OUT+"/*.json")]; idx={}
    for shard,d in sorted(S.items()):
        rows=sorted(d["rows"].values(),key=lambda r:(-max(r[10],r[13]//2),r[1].lower(),r[0].lower())); ags=sorted({r[2] for r in rows}); pls=[""]+sorted({r[1] for r in rows if r[1]})
        # most of a directory's addresses begin alike: that beginning is written once
        top=collections.Counter(r[3][:r[3].rfind("/")+1] for r in rows).most_common(1)[0]; base=top[0] if len(rows)>30 and top[1]>len(rows)/2 else os.path.commonprefix([r[3] for r in rows]) if len(rows)>30 else ""
        same=[r[3] for r in rows if r[3].startswith(base)]; long_=os.path.commonprefix(same) if base else ""; base=long_ if len(long_)>len(base) else base; base=base if base.count("/")>=3 else ""
        out=[]
        for r in rows:
            u=r[3][len(base):] if base and r[3].startswith(base) and r[3]!=base else r[3]; x=[r[0],pls.index(r[1]),ags.index(r[2]),u,r[4],r[5],r[6],r[7],r[8],r[9],r[10],r[11],r[12],r[13]]
            while len(x)>4 and not x[-1]: x.pop()
            out.append(x)
        j={"shard":shard,"read":DAY,**({"source":SOURCE[shard]} if shard in SOURCE else {}),**({"base":base} if base else {}),"agencies":ags,"places":pls}
        open(f"{OUT}/{shard}.json","w").write(json.dumps(j,ensure_ascii=False,separators=(",",":"))[:-1]+',"rows":[\n'+",\n".join(json.dumps(x,ensure_ascii=False,separators=(",",":")) for x in out)+"\n]}\n"); idx[shard]=len(rows)
    return idx
def cached(u):
    f=os.path.join(C.HERE,hashlib.sha1(u.encode()).hexdigest())
    if not os.path.exists(f): return None
    m,b=open(f,"rb").read().split(b"\n",1); return json.loads(m),b
# --- the United States, by its agencies' own pages
def us():
    from multiprocessing import Pool
    k=0
    R=[json.loads(l) for l in open(f"{WORK}/rows.jsonl")]
    with Pool(2) as p: got=[x for x in p.imap(P.one,R,chunksize=40) if x]
    # one sentence said on many pages of a site is the site's, not that license's
    many=collections.Counter(x["s"] for x in got)
    for x in got:
        if many[x["s"]]>2: x["s"]=""
        w=x["w"]; city,st=CITY.get(w,("",w)); ag=x["a"]
        if re.search(r"\b(los(es|t)|announc\w+|registration services?|auto registration|smog|dmv|instantly|soon|may|now|partial|information about|suspend\w*|revok\w*|\d+ for all|counterfeit|scam|fraud|dealers? only|sandy\w*|market in|store in|restaurant in|bar in)\b",x["n"],re.I) or "Motor Vehicles" in ag and not x["s"]: continue
        if not x["s"] and not ((x["o"] or x["p"] or x["f"]) and 2<=len(x["n"].split())<=9 and not re.search(r"\d",x["n"])): continue
        if w=="SEA" and "King County" in ag: city="King County"
        add("US-"+st,x["n"],city,ag,x["u"],x["s"],x["f"],x["p"],x["o"]); k+=1
    return k
# --- Oregon's License Directory: every state license, with its fee, time and term
OR_AB={"BCD":"Oregon Building Codes Division","DFR":"Oregon Division of Financial Regulation","DCBS":"Oregon Department of Consumer and Business Services","DHS":"Oregon Department of Human Services","ODHS":"Oregon Department of Human Services","ODOT":"Oregon Department of Transportation","OHA":"Oregon Health Authority","DPSST":"Oregon Department of Public Safety Standards and Training","BOLI":"Oregon Bureau of Labor and Industries","OSP Athletic Commission":"Oregon State Athletic Commission"}
def oregon_agency(a):
    """Who gives it, in full, and its city when a city does: the directory says "BCD", "Pharmacy, Board of" and "Lebanon"."""
    a=re.sub(r"\s+"," ",a).strip()
    if a in OR_AB: return OR_AB[a],""
    m=re.match(r"^(.+), (?:(?:State|Oregon) )?(Department|Board|Bureau)(?: of)?( Licensed)?$",a)
    if m: return f"Oregon {m.group(2)} of{m.group(3) or ''} {m.group(1)}",""
    m=re.match(r"^(.+), Oregon(?: (Department|Board) of)?$",a)
    if m: return (f"Oregon {m.group(2)} of {m.group(1)}" if m.group(2) else f"Oregon {m.group(1)}"),""
    c=re.sub(r"^City of ","",a)
    if c=="Oregon City" or not re.search(r"\b(department|board|commission|division|office|bureau|agency|authority|council|services?|program|osha|bar|police|state|oregon|protection|quality|statistics|transportation|conservation|commerce|county|osu)\b",c,re.I): return f"City of {c}",c
    return a if re.search(r"Oregon|County|OSU",a) else f"Oregon {a}",""
def oregon():
    n=0
    for i in range(1,1900):
        got=cached(f"https://apps.oregon.gov/SOS/LicenseDirectory/LicenseDetail/{i}")
        if not got: continue
        s=C.text(got[1]); t=re.sub(r"(?i)<(br|/p|/li|/h\d|/div|/td|/tr|/dd|/dt|/a|/span)\b[^>]*>","\n",s); L=[re.sub(r"\s+"," ",y).strip() for y in html.unescape(re.sub(r"<[^>]+>"," ",t)).split("\n")]; L=[y for y in L if y]
        if "Last updated" not in " ".join(L): continue
        k=next(j for j,y in enumerate(L) if y.startswith("Last updated")); name=L[k-1]
        def part(h,ends):
            if h not in L: return []
            a=L.index(h)+1; b=next((j for j in range(a,len(L)) if L[j] in ends),len(L)); return L[a:b]
        H=["Contact","Fees","Description","Duration","Renewal Information","Duplicate License Requirements","Processing Time","Prerequisites and Requirements","Apply","Additional Information","Examination Information"]
        agency=(part("Contact",["Fees"]) or [""])[0]; fees=list(dict.fromkeys(y for y in part("Fees",["Duration","Renewal Information"]) if y.startswith("$") and y!="$0.00")); 
        d=[j for j,y in enumerate(L) if y=="Description"]; desc=""
        for j in d:
            z=L[j+1] if j+1<len(L) else ""
            if len(z.split())>=7 and not z.startswith("$"): desc=z; break
        sent=[y for y in P.lines(desc) if len(y.split())>=5]; dur=" ".join(part("Duration",["Renewal Information"]))[:60]; pt=" ".join(part("Processing Time",["Prerequisites and Requirements"])[1:3])[:60] if "Processing Time" in L else ""
        says=next((y for y in sent if any(p.search(y) for _,p in P.NEED)), sent[0] if sent else "")
        A=C.links(got[1],"https://apps.oregon.gov/SOS/LicenseDirectory/"); pdf=next((u for t,u in A if re.search(r"\.pdf($|\?)",u,re.I) and u.startswith("https:")),""); app=next((u for t,u in A if re.search(r"online|apply",t,re.I) and u.startswith("https:") and "LicenseDirectory" not in u),"")
        ag,town=oregon_agency(agency.split(" - ")[0]); add("US-OR",name,town,ag,f"https://apps.oregon.gov/SOS/LicenseDirectory/LicenseDetail/{i}",says,("Fee: "+", ".join(fees[:3])+(f". Lasts {dur}" if dur and dur!="None" else "")) if fees else "",pdf,app); n+=1
    return n
def singapore():
    n=0; AG=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"sg-agencies.json")))
    for l in open(f"{WORK}/urls_sg.jsonl"):
        r=json.loads(l); got=cached(r["url"]); 
        if not got: continue
        s,body=P.body_of(got[1]); L=P.lines(re.sub(r"(?is)<(header|footer|nav)\b.*?</\1>"," ",s)); h=re.search(r"(?is)<h1\b[^>]*>(.*?)</h1>",s); tt=re.search(r"(?is)<title[^>]*>(.*?)</title>",s)
        name=re.split(r"\s\|\s",C.clean(tt.group(1)))[0] if tt else ""; 
        if not name: continue
        try: a=L.index("Overview",L.index("Overview")+1)
        except ValueError: a=L.index("Overview") if "Overview" in L else 0
        ov=[y for y in L[a+1:a+14] if len(y.split())>=6 and not y.startswith("For more")]; says=next((y for y in ov if any(p.search(y) for _,p in P.NEED)),ov[0] if ov else "")
        fee=next((y for y in L if re.search(r"\$\s?\d",y) and len(y.split())<=24),""); val=L[L.index("Validity")+1] if "Validity" in L and L.index("Validity")+1<len(L) else ""
        add("SG",name,"",AG.get(r["agency"],r["agency"].upper()),r["url"],says if len(says.split())<=45 else "",(fee+(f" Valid: {val}" if val and len(val)<60 else "")).strip()); n+=1
    return n
def britain():
    d=json.load(open(f"{WORK}/uk.json")); n=0
    for x in d["results"]:
        o=[y["title"] for y in x.get("organisations",[]) if y.get("organisation_state")!="closed"]
        add("GB",x["title"],"",o[0] if o else "Your local council","https://www.gov.uk"+x["link"],(x.get("description") or "").strip()+("" if (x.get("description") or "").strip().endswith(".") or not x.get("description") else ".")); n+=1
    return n
def france():
    z=zipfile.ZipFile(f"{WORK}/fr.zip"); n=0
    for f in z.namelist():
        if not re.search(r"/?R\d+\.xml$",f): continue
        s=z.read(f).decode("utf8"); ty=re.search(r'type="([^"]+)"',s).group(1)
        if ty not in("Formulaire","Téléservice"): continue
        g=lambda t:(lambda m:re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",m.group(1)))).strip() if m else "")(re.search(rf"<{t}\b[^>]*>(.*?)</{t}>",s,re.S)); t=g("dc:title")
        u=re.search(r'spUrl="(https://[^"]+)"',s); L=[y for y in P.lines(g("dc:description")) if 5<=len(y.split())<=40]; links=re.findall(r'(?:URL|url|href)="(https?://[^"]+)"',s); pdf=next((y for y in links if ".pdf" in y.lower() or "cerfa" in y.lower() and "gouv.fr" in y),""); go=re.search(r'<LienWeb[^>]*URL="(https://[^"]+)"',s) or re.search(r'<ServiceEnLigne[^>]*URL="(https://[^"]+)"',s); num=g("NumeroCerfa") or g("numeroCerfa"); who=re.search(r"<OuSAdresser.*?<Titre>(.*?)</Titre>",s,re.S)
        if re.search(r"aide|indemni|annexe|subvention|crédit d'impôt|\bPAC\b|prime|pertes|notice|assurance maladie|cotisation|allocation|bilan|chômage|remboursement|exonération|taxe|impôt|TVA|résultat|liasse|revenus|simulateur|recherche|consult",t,re.I): continue
        if L and L[0].lower().startswith(t.lower()[:40]): L=[]
        add("FR",t+(f" (Cerfa {num})" if num and num not in t else ""),"",g("SourceWeb") or "Entreprendre.Service-Public.fr",u.group(1) if u else (go.group(1) if go else ""),L[0] if L else "","",pdf if pdf.startswith("https:") else "",go.group(1) if go else ""); n+=1
    return n
AUN={"nsw":"NSW","vic":"VIC","qld":"QLD","wa":"WA","sa":"SA","tas":"TAS","act":"ACT","nt":"NT"}
def australia():
    n=0; DROP=re.compile(r"code-of-practice|guideline|advisory|information|awareness|charter|fact-?sheet|toolkit|programs?$|scheme-guide|support|assistance|obligations?|requirements|training|workshop|service-centre|dog-registration|cat-registration|act-\d{4}|legislation|regulations|code-of-good|manufacturing-practice|standards?$|codes?$|policy|guide")
    U=[u.strip() for u in re.findall(r"<loc>([^<]+)",open(f"{WORK}/ablis.xml").read()) if "/service/" in u]
    END=re.compile(r"(council|city|shire|borough)$|-(city|shire|town|municipality|council|borough|rural-city|municipal-council|district-council)-(of|council-of)-"); cnt=collections.Counter()
    for u in U:
        w=u.split("/")[5].split("-"); st=u.split("/")[4]
        for k in range(2,min(9,len(w))): cnt[(st,"-".join(w[-k:]))]+=1
    # "city council" is the end of many councils' names and nobody's name: the words before it say whose
    ANY={"aboriginal","gippsland","ranges","valley","river","island","plains","city","council","shire","coast","rural","regional","municipal","district","town","borough","the","of","municipality","region"}
    def place(st,slug):
        w=slug.split("-"); best=""
        for k in range(2,min(9,len(w))):
            t="-".join(w[-k:]); 
            if set(w[-k:])<=ANY: continue
            if cnt[(st,t)]>=8 and END.search("-"+t) and (not best or cnt[(st,t)]>=.55*cnt[(st,best)]): best=t
        return best
    low={"of","the","a","an","or","and","to","for","in","on","with","by","at","from","under","above","below"}; up={"nsw","qld","wa","sa","nt","act","epa","cfa","apvma","vic"}
    title=lambda s,all:" ".join(w if w in low and i else w.upper() if w in up else w.capitalize() if (i==0 or all) else w for i,w in enumerate(s.split("-")))
    for u in U:
        st,slug=u.split("/")[4:6]
        if DROP.search(slug): continue
        t=place(st,slug) if st in AUN else ""; name=slug[:-len(t)-1] if t else slug
        if len(name)<4: continue
        pl=title(t,True).replace("The City Of","City of").replace(" Of "," of ") if t else ""
        add("AU-"+AUN[st] if st in AUN else "AU",title(name,False),pl,pl or ("Australian Government" if st not in AUN else ""),u); n+=1
    return n
# --- Minnesota's eLicense: every state license, by topic
def minnesota():
    n=0; f=f"{WORK}/rows_mn.jsonl"
    for l in open(f) if os.path.exists(f) else []:
        r=json.loads(l); add("US-MN",r["n"],"",r["a"],r["u"],r.get("s",""),r.get("f",""),r.get("p",""),r.get("o","")); n+=1
    return n
# --- the federal ones, most requested first: the rule in its agency's words, or in the Code of Federal Regulations where the
# agency's site refuses readers (the government's own bulk files, govinfo.gov/bulkdata/ECFR: <work>/cfr/t<title>.xml)
TITLES={}
def cfr(cite):
    t,_,n=cite.partition(" CFR ")
    if t not in TITLES: f=f"{WORK}/cfr/t{t}.xml"; TITLES[t]=open(f,encoding="utf8",errors="replace").read() if os.path.exists(f) else ""
    m=re.search(r'<DIV8[^>]*N="(?:§\s*)?'+re.escape(n)+r'"[^>]*>(.*?)</DIV8>',TITLES[t],re.S)
    s=html.unescape(re.sub(r"<[^>]+>","",re.sub(r"</P>|</HEAD>","\n",m.group(1) if m else ""))); s=s.replace("U.S.C.","U\u2024S\u2024C\u2024").replace("U.S.","U\u2024S\u2024")
    return [re.sub(r"\s+"," ",x).strip().replace("\u2024",".") for x in re.split(r"(?<=[.;:])\s+(?=[A-Z(])|\n",s) if x.strip()]
def federal():
    k=0
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"federal.txt")):
        if not l.strip() or l.startswith("#"): continue
        n,a,u,cite,st,d=l.rstrip("\n").split("|")
        if cite: L=cfr(cite)
        else: c,ct,e,b=C.get(u); L=[re.sub(r"\s+"," ",x) for x in P.lines(P.body_of(b)[1])] if c==200 else []
        q=next((x for x in L if (st[1:].lower() in x.lower() and 6<=len(x.split())<=70) if st.startswith("*")),"") if st.startswith("*") else next((x for x in L if x.startswith(st)),"")
        q=re.sub(r"^\((?:\d+|[a-z])\)\s*","",q)
        if len(q)>320: q=(q[:200+q[200:300].rindex(",")] if "," in q[200:300] else q[:300].rsplit(" ",1)[0])+" …"
        add("US",n,"",a,u,q if st else "","","","","",cite if q else "",int(d or 0)); k+=1
    return k
# --- the ones most asked for in the biggest states and cities, by hand: the page has to open and be about it
def asked_most():
    k=0
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"asked-most.txt")):
        if not l.strip() or l.startswith("#"): continue
        w,n,a,u,st=l.rstrip("\n").split("|")
        city,s2=CITY.get(w) or ((w.split(":")[1],w.split(":")[0]) if ":" in w else ("",w))
        if st=="~": add("US-"+s2,n,city,a,u); k+=1; continue
        c,ct,e,b=C.get(u)
        if c!=200: print("  not open:",w,n,u); continue
        L=[re.sub(r"\s+"," ",x) for x in P.lines(P.body_of(b)[1])]; t=C.clean(C.text(b)).lower(); key=[y[:5] for y in re.findall(r"[a-z]{4,}",re.sub(r"\(.*?\)","",n.lower())) if y not in P.STOP] or [y[:5] for y in re.findall(r"[a-z]{3,}",n.lower()) if y not in P.STOP] or ["licen"]
        if sum(t.count(y) for y in key)<2: print("  not about it:",w,n,u); continue
        q=next((x for x in L if st and x.startswith(st)),""); q="" if len(q.split())>60 else q
        A=C.links(b,e); stem=key[0]; pdf=next((v for x,v in A if re.search(r"\.pdf($|\?)",v,re.I) and v.startswith("https:") and re.search(r"appl",x+v,re.I) and stem in (x+v).lower()),"")
        fee=next((x for x in L if P.FEE.search(x) and re.search(r"\$\s?\d",x) and 4<=len(x.split())<=26 and any(y in x.lower() for y in key)),"")
        add("US-"+s2,n,city,a,u,q,fee,pdf); k+=1
    return k
# --- every state's yearly report, from the library's own proved entries (scripts/licenses/reports.mts writes reports.json)
def reports():
    NAMES={"LOU":"LA"}; k=0; f=f"{WORK}/reports.json"
    for r in json.load(open(f)) if os.path.exists(f) else []:
        st=NAMES.get(r["w"],r["w"])
        if not re.fullmatch(r"[A-Z]{2}",st) or st=="US" or r["name"].startswith("No ") or not r.get("src"): continue
        kind="an LLC" if r["kind"]=="llc" else "a corporation"; fee="" if r["fee"] is None else "no fee" if r["fee"]==0 else f"${r['fee']:g}"
        add("US-"+st,f"{r['name']} for {kind}","",r["agency"],r["src"]["url"],r["src"].get("quote",""),f"{r['due']}{'; '+fee if fee else ''}",read=r["src"].get("checked",DAY)); k+=1
    return k
# --- the other countries, by their governments' own pages
P_={"CA":("CA",""),"CA-ON":("CA-ON",""),"CA-BC":("CA-BC",""),"CA-AB":("CA-AB",""),"CA-QC":("CA-QC",""),"CA-SK":("CA-SK",""),"CA-MB":("CA-MB",""),"CA-NS":("CA-NS",""),"CA-NB":("CA-NB",""),"CA-TOR":("CA-ON","Toronto"),"CA-OTT":("CA-ON","Ottawa"),"CA-VAN":("CA-BC","Vancouver"),"CA-CGY":("CA-AB","Calgary"),"CA-EDM":("CA-AB","Edmonton"),"CA-MTL":("CA-QC","Montréal"),"CA-WPG":("CA-MB","Winnipeg"),
 "GB-LON":("GB","London"),"GB-MAN":("GB","Manchester"),"GB-BIR":("GB","Birmingham"),"GB-EDI":("GB","Edinburgh"),"GB-GLA":("GB","Glasgow"),"GB-LDS":("GB","Leeds"),"GB-LIV":("GB","Liverpool"),"GB-BRS":("GB","Bristol"),"GB-CDF":("GB","Cardiff"),"GB-SCT":("GB","Scotland"),"GB-NIR":("GB","Northern Ireland"),"IE":("IE",""),"NZ":("NZ",""),"NZ-AKL":("NZ","Auckland"),"ZA":("ZA",""),"ZA-CPT":("ZA","Cape Town"),"AE-DXB":("AE","Dubai"),"MY":("MY",""),"TH":("TH",""),"KE":("KE",""),
 "DE-BER":("DE","Berlin"),"DE-HAM":("DE","Hamburg"),"DE-MUC":("DE","Munich"),"DE-CGN":("DE","Cologne"),"DE-FRA":("DE","Frankfurt"),"DE-STR":("DE","Stuttgart"),"DE-DUS":("DE","Düsseldorf"),"AT":("AT",""),"AT-VIE":("AT","Vienna"),"CH":("CH",""),"NL":("NL",""),"NL-RTM":("NL","Rotterdam"),"NL-UTR":("NL","Utrecht"),"BE":("BE",""),"BE-BRU":("BE","Brussels"),"ES":("ES",""),"IT-BOL":("IT","Bologna"),"SE":("SE",""),"SE-STO":("SE","Stockholm"),"DK":("DK",""),"FI-HEL":("FI","Helsinki"),"NO":("NO",""),"NO-OSL":("NO","Oslo"),"TR":("TR",""),"BR-SP":("BR","São Paulo"),"AR":("AR",""),"PL-WAW":("PL","Warsaw"),"FI":("FI",""),"AE":("AE","")}
EN={"CA","GB","IE","NZ","ZA","AE","MY","TH","KE"}
L={"NO":r"^(søknad om|melding om|registrering|autorisasjon|godkjenning|bevilling|løyve|konsesjon|samtykke|tillatelse|skjenkebevilling|salgsbevilling|.*(bevilling|løyve|autorisasjon|konsesjon|sertifikat)( |$))","DK":r"^(ansøgning om|anmeldelse af|registrering af|tilladelse til|bevilling|autorisation|godkendelse af|.*(bevilling|tilladelse|autorisation|næringsbrev))","SE":r"(tillstånd|anmäl|registrer|godkänn|licens)","AT":r"(bewilligung|genehmigung|anmeldung|gewerbeberechtigung|konzession|anzeige|zulassung|registrierung|lizenz)","DE":r"(erlaubnis|genehmigung|gewerbeanmeldung|anmeldung|konzession|zulassung|gestattung|bewilligung)","CH":r"(bewilligung|patent|anmeldung|konzession|autorisation|permit|licence|approval)",
 "NL":r"(vergunning|ontheffing|melding|registratie|erkenning|certificaat|permit|licence|licensing|notification|registration|exemption)","BE":r"(vergunning|toelating|erkenning|registratie|autorisation|permis|licence|agrément|enregistrement|permit)","ES":r"(licencia|autorizaci|declaraci[oó]n responsable|comunicaci[oó]n previa|registro|permiso)","IT":r"(autorizzazion|licenza|scia|comunicazion|concessione|permesso|occupazione)","FI":r"(\b[a-zäö-]*(lupa|luvat|ilmoitus|ilmoitukset|rekisteröinti)\b|permit|licence|notification|registration)","TR":r"(ruhsat|izin|belgesi|tescil|başvuru)","BR":r"(licen[cç]a|alvar[aá]|autoriza|cadastro|registro)","FR":r"(autorisation|permis|licence|déclaration|agrément)","AR":r"(licencia|autorizaci|habilitaci|inscrib|inscripci|permiso|registr|certificad)","PL":r"(permit|registration|licence|license|permission|pozwoleni|zezwoleni|rejestracj)"}
NOT=re.compile(r"\b(news|2[0-9]{3}|rekordhoch|statsautoris\w*|revisor\w*|a/s|aps|klinik\w*|institut\w*|zentral\w*|bandi|avvis\w+|comune di|immobil\w+|gebraucht|frei\w*|oversikt|statistik|jegerprøve\w*|pass|reisepass|führerschein\w*|kfz|parkausweis|parkeer\w*|wohnsitz|personalausweis|eheschließung|geburt\w*|kita|schul\w*|bezwaar|stappenplan|step-by-step|rules for|rijbewijs|førerkort|utbetaling|fritak|refusjon|erstatning|omsetningsoppgave|opphør|sletting|endring av|barn\w*|foreldre\w*|pensjon|uføre|flytting|fødsel|vigsel|straßenverzeichnis|aktionstag\w*|kurs\w*|eltern\w*|großeltern\w*|glück\w*|präventions\w*|assistenz|feedback|voraussetzungen|tierseuchen\w*|bewegungs\w*|fahrerlaubnis|kindertages\w*|pflege\w*|gutachten|familie|gebühr\w*|verlust|abmeld\w*|storn\w*|huwelijk|verhuizing|uittreksel|hond\w*|kerst\w*|cancellation|withdraw\w*|iptal|adopci\w*|guarda|matrimoni\w*|nacimiento|defunci\w*|beca\w*|estudiant\w*|docente\w*|universi\w*|jubilaci\w*|discapaci\w*|nacionalidad|ciudadan\w*|vehicles?|citizens of ukraine|staatsbürger\w*|behinderten\w*|sozialpädagog\w*)\b",re.I)
def world():
    R=[json.loads(l) for f in ("rows_w.jsonl","rows_w2.jsonl") if os.path.exists(f"{WORK}/{f}") for l in open(f"{WORK}/{f}")]; n=collections.Counter()
    for r in R:
        if r["where"] not in P_ or r.get("c")!=200: continue
        shard,place=P_[r["where"]]; cc=shard[:2]
        if cc in EN:
            x=P.one(r)
            if not x or not (x["s"] or x["o"] or x["p"] or x["f"]) or re.search(r"\b(parking|passport|birth|death|driver|pet|dog|cat|student|teacher)\b",x["n"],re.I): continue
            add(shard,x["n"],place,r["agency"],x["u"],x["s"],x["f"] if cc!="GB" else "",x["p"],x["o"]); n[shard]+=1
        else:
            nm=(r.get("h1") or re.split(r"\s[|–»]\s",r.get("title") or "")[0]).strip(); nm=re.sub(r"\s+"," ",nm); nm=re.sub(r"\s*[-–|]\s*(Stadt|Gemeente|Kommune|Ayuntamiento|Landeshauptstadt|virk|Altinn).*$","",nm,flags=re.I)
            if not re.search(L[cc],nm,re.I) or NOT.search(nm) or not 1<=len(nm.split())<=14 or len(nm)<7: continue
            add(shard,nm,place,r["agency"],(r.get("to") or r["url"])); n[shard]+=1
    return sum(n.values())
# --- the registers of what governments have given: New York, Illinois, Connecticut, Texas and more, with a year's count of each
GENERIC=re.compile(r"\b(licen[sc]es?|permits?|registrations?|certificat\w+|applications?|the|an?|of|for|to|and|or|in|state|city)\b")
def core(n): return " ".join(re.sub(r"[^a-z0-9 ]"," ",GENERIC.sub(" ",re.sub(r"\([^)]*\)"," ",n.lower()))).split())
def opened():
    """What a register names and a page already gave is one license: the page's stays, and takes the register's count and fee."""
    known={sh:{(r[1].lower(),core(r[0])):r for r in d["rows"].values()} for sh,d in S.items()}; k=[0,0]
    def put(shard,name,place,agency,url,says="",fee="",n=0,takes="",held=0,**o):
        had=known.setdefault(shard,{}).get((place.lower(),core(name)))
        if had and core(name):
            had[10]=max(had[10],n); had[5]=had[5] or fee[:200]; had[4]=had[4] or says[:330]; had[11]=had[11] or takes[:60]; had[13]=max(had[13],held); k[1]+=1; return
        before=len(S[shard]["rows"]); add(shard,name,place,agency,url,says,fee,n=n,takes=takes,held=held)
        if len(S[shard]["rows"])>before: r=list(S[shard]["rows"].values())[-1]; known[shard][(place.lower(),core(name))]=r; k[0]+=1
    print("registers ",registers.registers(put,WORK)); was=list(k)
    if os.path.exists(f"{WORK}/labor/licenses.json"):
        for st,n,a,u,says in labor.labor(WORK): put("US-"+st,n,"",a,u,says)
    print(f"labor      {k[0]-was[0]} new, {k[1]-was[1]} already there"); return f"{k[0]} new, {k[1]} already there"
def whole():
    return {f.__name__:f(add,WORK) for f in (lists.japan,lists.china,lists.taiwan,lists.mexico,lists.saudi,lists.korea,lists.brazil,lists.asked_world)}
if __name__=="__main__":
    for f in (us,oregon,minnesota,singapore,britain,france,australia,asked_most,reports,federal,world,whole,opened): print(f"{f.__name__:10}",f())
    idx=write(); json.dump(idx,open(os.path.join(ROOT,"src","licenses","pageShards.json"),"w"),indent=0); print(sum(idx.values()),"licenses in",len(idx),"files,",sum(os.path.getsize(f"{OUT}/{k}.json") for k in idx)//1024,"KB")
