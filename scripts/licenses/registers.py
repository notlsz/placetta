#!/usr/bin/env python3
"""The registers governments publish of the licenses they have given (open data), asked one question each: how many of every kind in
the past year. No person's row is read. They say what is really asked for, and they name the kinds in the places whose own sites
list none: New York, Illinois, Chicago, Connecticut, Delaware, Colorado, Pennsylvania… docs/LICENSE-PAGES.md.

  registers.py fetch <work folder>    asks each again and keeps the pages its licenses open (work/open), one at a time
build.py calls registers(add, work)."""
import collections, html, json, os, re, subprocess, sys, time, urllib.parse
UA="Mozilla/5.0 (compatible; PlacettaBot/1.0; +https://www.placetta.com)"; SINCE="2025-12-26"
# kept as: (site, dataset, what tells the kinds apart, which rows, what is counted)
ASK={
 "nyc":("data.cityofnewyork.us","ptev-4hud","business_category",f"submission_date > '{SINCE}'",""),
 "ny_liquor":("data.ny.gov","9s3h-dpkz","type,class,description",f"effectivedate > '{SINCE}'",""),
 "chicago":("data.cityofchicago.org","r5kz-chrr","license_description",f"date_issued > '{SINCE}'",""),
 "il":("data.illinois.gov","pzzh-kp68","description","effective_date like '%/2026'",""),
 "ct":("data.ct.gov","ngch-56tr","credential",f"active='1' AND effectivedate > '{SINCE}'",""),
 "tx_tdlr":("data.texas.gov","7358-krk7","license_type,license_subtype","",""),
 "tx_tabc":("data.texas.gov","7hf9-qc9f","license_type",f"license_status='Active' AND current_issued_date > '{SINCE}'",""),
 "de_biz":("data.delaware.gov","5zy2-grhr","category","current_license_valid_to > '2026-12-26'",""),
 "de_prof":("data.delaware.gov","pjnv-eaih","profession_id,license_type",f"issue_date > '{SINCE}'",""),
 "co_prof":("data.colorado.gov","7s5z-vewr","licensetype",f"licenselastreneweddate > '{SINCE}' OR licensefirstissuedate > '{SINCE}'",""),
 "co_liquor":("data.colorado.gov","ier5-5ms2","license_type","",""),
 "denver":("data.colorado.gov","s9wt-dsfz","license_type",f"application_date > '{SINCE}'",""),
 "wa":("data.wa.gov","a2n7-rij5","program_type,license_type","year='2026' AND month='November'","sum(count)"),
 "pa":("data.pa.gov","fwj2-whnj","boardname,professionname,licensetype","","sum(active_count)"),
 "vt":("data.vermont.gov","cy8e-89cz","type_desc,level_desc","",""),
 "mo_liquor":("data.mo.gov","yyhn-562y","primary_type","",""),
 "sf_ent":("data.sf.gov","86e8-rfem","license_type","",""),
}
# the same question, asked of the registers kept as maps: (address, what tells the kinds apart, which rows)
MAPS={"dc":("https://maps2.dcgis.dc.gov/dcgis/rest/services/FEEDS/DCRA/FeatureServer/0","BUSINESSACTIVITY","LICENSESTATUS='Active'"),
 "las_vegas":("https://services1.arcgis.com/F1v0ufATbBQScMtY/arcgis/rest/services/Business_Licenses_OpenData/FeatureServer/0","Type_of_Business","Status='Active'")}
ROWS={"ct_agencies":("data.ct.gov","hips-b95a",3000),"co_types":("data.colorado.gov","349y-twqi",2000)}   # lists of kinds, no person in them
NYC="https://www.nyc.gov/site/"; CTL="https://portal.ct.gov/dcp/license-services-division/all-license-applications"
PAGES={"nyc_apply":NYC+"dca/businesses/licenses-apply.page","fdny_cof":NYC+"fdny/business/all-certifications/certificates-of-fitness.page","sla_permits":"https://sla.ny.gov/permits-available-online",
 "il_list":"https://idfpr.illinois.gov/profs/proflist.html","tdlr":"https://www.tdlr.texas.gov/licenses.htm","tabc":"https://www.tabc.texas.gov/services/tabc-licenses-permits/tabc-license-permit-types/",
 "de_boards":"https://dpr.delaware.gov/boards/","co_health":"https://dpo.colorado.gov/HealthcareProfessions","co_occ":"https://dpo.colorado.gov/OccupationalProfessions","wa_prof":"https://dol.wa.gov/professional-licenses",
 "ca_abc":"https://www.abc.ca.gov/licensing/license-types/","ca_abc_counts":"https://www.abc.ca.gov/licensing/licensing-reports/license-summary-counts-for-fy-2025-26/state-totals/","ca_dca":"https://search.dca.ca.gov/","ca_cslb":"https://www.cslb.ca.gov/About_Us/Library/Licensing_Classifications/","ca_boards":"https://www.dca.ca.gov/about_us/entities.shtml",
 "pa_boards":"https://www.pa.gov/agencies/dos/department-and-offices/bpoa/boards-commissions",
 **{f"doh_{p}":f"{NYC}doh/business/permits-and-licenses/{p}.page" for p in "animal-facilities beaches camp-directors-information children-and-adolescents-childcare restaurants pools-spas-and-spray-grounds smoke-free-air-act-exemptions-and-registrations drinking-water cooling-towers radiological-equipment-x-rays-and-materials other-services".split()},
 **{f"ct_dcp_{i}":f"{CTL}?page={i}" for i in range(1,12)}}
# the City's own guide for each kind of business, and every permit those guides name (nyc-business.nyc.gov, kept in open/nycb)
NYCB="https://nyc-business.nyc.gov/nycbusiness/"; TRADES="autorepairshop bar contractor conveniencestore daycare doctorsoffice drycleaner foodmanufacturer generalretail goods-manufacturer grocerystore healthclub pharmacy professionaloffice restaurant salon urban-agriculture".split()
FILES={"sla_classes.xlsx":"https://sla.ny.gov/leap-license-type-and-class-definitions"}

def curl(url,out,q=()):
    a=["curl","-sSL","-m","120","-A",UA,"-o",out,"-w","%{http_code}"]+(["-G",*[x for k,v in q for x in("--data-urlencode",f"{k}={v}")]] if q else [])+[url]
    c=subprocess.run(a,capture_output=True,text=True).stdout; time.sleep(1.2)
    if c!="200": os.path.exists(out) and os.remove(out); print("not kept",c,url)
def fetch(work):
    d=os.path.join(work,"open"); [os.makedirs(os.path.join(d,x),exist_ok=True) for x in ("nyc","nycb")]; have=lambda f: os.path.exists(os.path.join(d,f))
    for k,(site,ds,by,where,what) in ASK.items():
        if not have(k+".json"): curl(f"https://{site}/resource/{ds}.json",os.path.join(d,k+".json"),[("$select",f"{by},{what or 'count(*)'} as n"),("$group",by),("$order","n DESC"),("$limit","3000")]+([("$where",where)] if where else []))
    for k,(u,by,where) in MAPS.items(): have(k+".json") or curl(u+"/query",os.path.join(d,k+".json"),[("where",where),("groupByFieldsForStatistics",by),("outStatistics",'[{"statisticType":"count","onStatisticField":"%s","outStatisticFieldName":"n"}]'%("OBJECTID" if k=="dc" else "ObjectId")),("returnGeometry","false"),("f","json")])
    for k,(site,ds,n) in ROWS.items(): have(k+".json") or curl(f"https://{site}/resource/{ds}.json",os.path.join(d,k+".json"),[("$limit",str(n))])
    for k,u in PAGES.items(): have(k+".html") or curl(u,os.path.join(d,k+".html"))
    for k,u in FILES.items(): have(k) or curl(u,os.path.join(d,k))
    for n,u in links(d,"nyc_apply",r"license-checklist-"): have("nyc/"+os.path.basename(u)) or curl(u,os.path.join(d,"nyc",os.path.basename(u)))
    named=lambda f: [m.group(1).split("/")[0].lower() for m in re.finditer(r"/nycbusiness/description/([A-Za-z0-9\-/]+)",open(os.path.join(d,"nycb",f),encoding="utf-8",errors="replace").read())] if have("nycb/"+f) else []
    todo=[]
    for t in TRADES: have(f"nycb/i_{t}.html") or curl(f"{NYCB}resources-by-industry/{t}",os.path.join(d,"nycb",f"i_{t}.html")); todo+=named(f"i_{t}.html")
    seen=set()
    while todo:
        x=todo.pop(0)
        if x in seen: continue
        seen.add(x); f=f"d_{x[:120]}.html"; have("nycb/"+f) or curl(f"{NYCB}description/{x}",os.path.join(d,"nycb",f)); todo+=named(f)

# ---------------------------------------------------------------- reading what was kept
def load(d,k): return json.load(open(os.path.join(d,k+".json"),encoding="utf-8"))
def raw(d,k):
    f=os.path.join(d,k if k.endswith(".page") else k+".html"); return open(f,encoding="utf-8",errors="replace").read()
def plain(t): return re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",t))).strip()
def lines(t):
    t=re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>"," ",t); t=re.sub(r"(?i)</(p|li|h\d|div|tr|td)>|<br[^>]*>","\n",t); return [x for x in (re.sub(r"\s+"," ",y).strip() for y in html.unescape(re.sub(r"<[^>]+>"," ",t)).split("\n")) if x]
def links(d,k,only="",base=""):
    base=base or PAGES[k]; t=raw(d,k); out=[]
    for m in re.finditer(r'<a[^>]+href="([^"#]+)"[^>]*>(.*?)</a>',t,re.S):
        u=urllib.parse.urljoin(base,html.unescape(m.group(1))).replace("http://www1.nyc.gov","https://www.nyc.gov").replace("https://www1.nyc.gov","https://www.nyc.gov"); n=plain(m.group(2))
        if n and u.startswith("https://") and (not only or re.search(only,u)) and (n,u) not in out: out.append((n,u))
    return out
SMALL=set("a an and as at by for from in into of on or the to with without".split()); KEEP=set("CPA HVAC RN LPN APRN NP PA MD DO EMT LP LNG CO2 TV BBQ CBD HIV WIC PIN LLC LLP PC X-RAY A/C W-1 THC THC-INFUSED OTB IA IIA II III IV GSP LEOSA FFL EV".split())
SHORT=[(r"\bBCENT\b","Barber, Cosmetology, Esthetics, Hair Braiding and Nail Technology"),(r"\bAdv Practice\b","Advanced Practice"),(r"\bControl(?:led)? Sub\b","Controlled Substance"),(r"\bTech\b","Technician"),(r"\bTHC-INFUSED\b","THC-Infused"),(r"\bLg\b","Large"),(r"\bMgmt\b","Management"),(r"\bCorp\b","Corporation"),(r"\bAsst\b","Assistant"),(r"\bCSR\b","Controlled Substance Registration"),(r"\bNP\b","Nurse Practitioner"),(r"\bCommerical\b","Commercial"),(r"\bConst Transport\b","Construction Transportation"),(r"\bPub Util\b","Public Utility"),(r"- on Premise\b","- On Premise"),(r"\bEst\b\.?","Establishment"),(r"\bVehic\b","Vehicles"),(r"\bNatural Med\b","Natural Medicine"),(r"\bNon-Emerg Med Vehicle Co\b","Non-Emergency Medical Vehicle Company"),(r"\b([MD])\.([DO])$",r"\1.\2."),(r"\b(?:CS|Cs)\b","Combative Sports"),(r"\bCE Provider\b","Continuing Education Provider"),(r"\bVSF\b","Vehicle Storage Facility")]
def nice(n):
    """A register's own name, out of its capitals."""
    n=re.sub(r"\s+"," ",n.replace("W/O","without").replace("W/","with ")).strip(" .-")
    if not n.isupper(): return long_(n)
    def w(i,x):
        if x.strip("(),.")in KEEP: return x
        y=x.lower(); return y if i and y.strip("(),.") in SMALL else re.sub(r"(^|[\s(/\-&])([a-z])",lambda m:m.group(1)+m.group(2).upper(),y)
    return long_(" ".join(w(i,x) for i,x in enumerate(n.split())))
def long_(n):
    for a,b in SHORT: n=re.sub(a,b,n,flags=re.I if a.islower() else 0)
    return n
IS=re.compile(r"licen[sc]e(?!d)|permit|registration|certificat|appointment|endorsement|exemption|\bcard\b|approval|credential|authori[sz]ation|\blabel\b|\bnotice\b|\bfiling\b",re.I)
def lic(n,word="license"):
    """The name with what it is said once: 'LICENSED COSMETOLOGIST' is a cosmetologist license."""
    n=re.sub(r"^(?:Licensed|licensed) (?=[A-Za-z])","",nice(n)); return n if IS.search(n) else f"{n} {word}"
STOP=set("a an and as at by for from in of on or the to with licensed license licenses licensing permit permits registered registration certified certificate certification professional professionals state board commission company companies individual business businesses practitioner examiners examining services service practice other additional temporary limited apprentice trainee student senior master general program facility firm firms agency agencies operator specialist".split())
def toks(s): return [w for w in re.findall(r"[a-z]+",s.lower().replace("a/c","airconditioning")) if w not in STOP and len(w)>2]
def alike(a,b):
    k=len(os.path.commonprefix([a,b])); return a==b or (k>=4 and k/min(len(a),len(b))>=.75)
def page(name,all_,home,own=(),both=False):
    """The page of its agency that is about this kind: every word that matters in the page's name is in the license's (and, where a page
    is one license's and not a profession's, the other way round). Else the agency's list."""
    for k,u in own:
        if re.search(k,name,re.I): return u
    t=toks(name); best=(0,0,home)
    for n,u in all_:
        for part in re.split(r"\s*(?:,|/|&|;|\band\b|\()\s*",n):
            p=toks(part)
            if p and all(any(alike(x,y) for y in t) for x in p) and (not both or all(any(alike(x,y) for y in p) for x in t)):
                s=(len(p),-len(n)); best=max(best,(*s,u),key=lambda z:(z[0],z[1])) if best[0] else (*s,u)
    return best[2]
def cut(s,words=46):
    """One sentence, whole."""
    s=re.split(r"(?<=[a-z)\d][.!?]) (?=[A-Z])",s.strip())[0]; return s if 6<=len(s.split())<=words else ""

# ---------------------------------------------------------------- one government at a time
def nyc(add,d):
    n=collections.Counter()
    for r in load(d,"nyc"): n[re.sub(r"\W+","",r.get("business_category","").lower())]+=int(r["n"])
    k=0; A="Department of Consumer and Worker Protection"
    for name,u in links(d,"nyc_apply",r"license-checklist-"):
        L=lines(raw(d,"nyc/"+os.path.basename(u))); w=next((i for i,x in enumerate(L) if x.startswith("Who Must Have")),-1)
        says=next((cut(x) for x in L[w+1:w+4] if not x.endswith(":") and re.match(r"You must have|A business|Businesses|Individuals|An? ",x) and cut(x)),"") if w>=0 else ""
        fee=next((m.group(1).strip(" .") for x in L for m in [re.match(r"License Fee: (\$[\d,.]+[^.*]{0,60})",x)] if m),"")
        add("US-NY",lic(name),"New York City",A,u,says,fee,n=n.get(re.sub(r"\W+","",name.lower()),0) or n.get(re.sub(r"\W+","",name.lower().replace("secondhand dealer auto","secondhand dealer - auto").replace("secondhand dealer general","secondhand dealer - general").replace("retail dealer","dealer") if "cigarette" in name.lower() else re.sub(r"\W+","",name.lower())),0)); k+=1
    NOT=re.compile(r"\blog\b|main page|flowchart|requirement|new application|violation|summons|inspection|guide|brochure|decal|resource|information|frequently|apply|renew|law|rule|code|training|course|report|form\b|fee|search|status|english|español|中文|español|home|business$|permits and licenses|contact|sample|sign|poster|map|list|waiver|amend|online|instruction|variance|closure|transfer|check|plan\b",re.I)
    for p in [x for x in PAGES if x.startswith("doh_")]:
        t=raw(d,p); m=re.search(r'<div[^>]*class="[^"]*(?:about-description|span9|main-content|agency-content)[^"]*".*',t,re.S); body=m.group(0) if m else t
        for m in re.finditer(r'<a[^>]+href="([^"#]+)"[^>]*>(.*?)</a>',body,re.S):
            name=re.sub(r"\s*\[[^\]]*\]|\s*\(PDF[^)]*\)|^NYC Business: ","",plain(m.group(2))).strip(); u=urllib.parse.urljoin(PAGES[p],html.unescape(m.group(1))).replace("http://www1.nyc.gov","https://www.nyc.gov").replace("https://www1.nyc.gov","https://www.nyc.gov")
            if not u.startswith("https://www.nyc.gov/") or "/assets/" in u or u.endswith("/operation") or NOT.search(name) or not (2<=len(name.split())<=11) or not re.search(r"permit|licen|certificat|registration|establishment|vend|kennel|shop|stable|pool|camp",name,re.I): continue
            add("US-NY",lic(name,"permit"),"New York City","Department of Health and Mental Hygiene",u); k+=1
    for name,u in links(d,"fdny_cof",r"/cof-[a-z]\d+\.page"):
        m=re.match(r"([A-Z])-?(\d{2,3})\s+(.{8,110})$",name)
        if m: add("US-NY",f"Certificate of Fitness {m.group(1)}-{m.group(2)}: {m.group(3)}","New York City","Fire Department (FDNY)",u); k+=1
    return k
WHO={"DOHMH":"Department of Health and Mental Hygiene","DCWP":"Department of Consumer and Worker Protection","FDNY":"Fire Department (FDNY)","DOB":"Department of Buildings","DEP":"Department of Environmental Protection","DSNY":"Department of Sanitation","DOT":"Department of Transportation","NYPD":"Police Department (NYPD)","BIC":"Business Integrity Commission","TLC":"Taxi and Limousine Commission","LPC":"Landmarks Preservation Commission","SBS":"Department of Small Business Services","DOF":"Department of Finance",
 "NYSDOS":"New York State Department of State","NYSDOH":"New York State Department of Health","NYSDOL":"New York State Department of Labor","NYSDEC":"New York State Department of Environmental Conservation","DEC":"New York State Department of Environmental Conservation","SLA":"New York State Liquor Authority","NYSLA":"New York State Liquor Authority","AGM":"New York State Department of Agriculture and Markets","NYSDAM":"New York State Department of Agriculture and Markets","DMV":"New York State Department of Motor Vehicles","NYSDMV":"New York State Department of Motor Vehicles","OCFS":"New York State Office of Children and Family Services","NYSED":"New York State Education Department"}
def nyc_business(add,d):
    """The City's own guide: what a restaurant, a salon, a grocery needs there, whoever gives it, with its fee, its term and its wait."""
    k=0; D=os.path.join(d,"nycb")
    for f in sorted(os.listdir(D)):
        if not f.startswith("d_"): continue
        t=open(os.path.join(D,f),encoding="utf-8",errors="replace").read(); M={a:html.unescape(b) for a,b in re.findall(r'<meta name="([^"]+)" content="([^"]*)"',t)}; name=M.get("page-property-name","").strip(); level=M.get("government-level","City")
        if not re.search(r"licen[sc]e|permit|registration|certificat|approval|\bcard\b|filing",name,re.I) or re.search(r"regulation|\brules?\b|information|inspection|law\b|requirement|incentive|program|renewal|birth|death|marriage",name,re.I) or level=="Federal": continue
        ps=[plain(x) for x in re.findall(r"<p>(.*?)</p>",t,re.S)]; ps=[x for x in ps if len(x.split())>5]; body=" ".join(ps[:8])
        a=next((WHO[m.group(1)] for m in re.finditer(r"\b([A-Z]{3,6})\b",body) if m.group(1) in WHO),"") or next((v for v in WHO.values() if v.replace(" (FDNY)","").replace(" (NYPD)","") in body),"") or ("Department of Health and Mental Hygiene" if re.search(r"Health Department|nyc\.gov/health",body) and level=="City" else "")
        if level=="State": a=a if a.startswith("New York State") else "New York State"
        elif not a or a.startswith("New York State"): a="New York City"
        says=next((cut(x) for x in ps[:3] if cut(x) and re.search(r"\b(need|must|required|lets you|allows|have to)\b",cut(x))),"") or next((cut(x) for x in ps[:2] if cut(x)),"")
        fee=M.get("application-fees","").strip("* "); fee=fee if re.match(r"\$[\d,.]+",fee) and len(fee)<90 else ""; cyc=M.get("renewal-cycle","").strip()
        term={"Annually":"a year","Annual":"a year"}.get(cyc,f"for {cyc.lower()}" if re.fullmatch(r"\d+ (?:Years?|Months?)",cyc) else "")
        wait=M.get("application-reviewed-within","").strip().lower(); wait=re.sub(r"\s*-\s*"," to ",wait) if re.fullmatch(r"\d+(?:\s*-\s*\d+)? (?:business )?(?:days?|weeks?|months?)",wait) else ""
        add("US-NY",name,"" if level=="State" else "New York City",a,f"{NYCB}description/{M.get('url') or f[2:-5]}",says,f"{fee} {term}".strip() if fee else "",takes=wait); k+=1
    return k
def ny_liquor(add,d):
    import openpyxl
    A="New York State Liquor Authority"; W=openpyxl.load_workbook(os.path.join(d,"sla_classes.xlsx"),read_only=True); sold={}
    for ws in W:
        for r in list(ws.iter_rows(values_only=True))[1:]:
            if r[1]: sold[(str(r[0]).strip(),str(r[1]).strip().lstrip("0"))]=(str(r[2] or "").strip(),str(r[3] or "").strip())
    quick={"restaurant":"https://sla.ny.gov/restaurant-license-quick-reference-0","tavern":"https://sla.ny.gov/tavern-license-quick-reference-0","grocery":"https://sla.ny.gov/grocery-storedrug-store-license-quick-reference-0","drug":"https://sla.ny.gov/grocery-storedrug-store-license-quick-reference-0"}
    n=collections.Counter(); k=0
    for r in load(d,"ny_liquor"): n[(r["type"],r["class"].lstrip("0"))]+=int(r["n"])
    for (t,c),(name,what) in sold.items():
        # the summer's and the winter's are the same license for half a year; the codes for a status aren't licenses
        if t!="1" or not n[(t,c)] or re.match(r"(summer|winter)\b",name,re.I) or what in("NULL","MOP","Test"): continue
        nm=re.sub(r"\bMisc- Not Primary Source of Revenue\b","Other business",name,flags=re.I); w=what.replace(" & "," and ").lower()
        said=re.search({"beer":"beer|brew","wine":"wine","cider":"cider","mead":"mead","liquor":"liquor|distill","beer and wine products":"beer"}.get(w,"$^"),nm,re.I) or not w
        add("US-NY",f"{nm} license" if said else f"{nm} {w} license","",A,next((u for q,u in quick.items() if nm.lower().startswith(q)),"https://sla.ny.gov/get-license"),n=n[(t,c)]); k+=1
    # the permits, each with its sentence and its fee, off the page that takes them online
    L=lines(raw(d,"sla_permits")); by={re.sub(r"\W+","",v[0].lower()):n[q] for q,v in sold.items() if q[0]=="2"}
    heads=[i for i,x in enumerate(L) if re.fullmatch(r"[A-Z][\w'’/,()\- ]{3,80}Permit(?:s)?(?: for [\w ]+)?",x) and i+1<len(L) and re.match(r"An? .{10,}Permit|An? |The |Permits? ",L[i+1])]
    for j,i in enumerate(heads):
        seg=L[i+1:(heads[j+1] if j+1<len(heads) else i+30)]; fee=next((x.split("Fee:",1)[1].strip() for x in seg if "Fee: $" in x),"")
        add("US-NY",L[i],"",A,PAGES["sla_permits"],cut(seg[0]),fee,n=by.get(re.sub(r"\W+","",L[i].lower().replace("permit","")),0)); k+=1
    return k
def chicago(add,d):
    # chicago.gov refuses readers, so it isn't read: the kinds are its open data's, the page and the fees are what its own fee sheet
    # of January 27, 2026 and its list of license types say, as a search shows them
    U="https://www.chicago.gov/city/en/sites/chicago-business-licensing/home/businesslicensetypes.html"; F={"Limited Business License":"$500 for 2 years","Regulated Business License":"$1,000 for 2 years","Pharmaceutical Representative":"$750 a year","Massage Establishment":"$550 for 2 years"}
    k=0
    for r in load(d,"chicago"):
        x=re.sub(r"\s*\(.*?\)$","",r["license_description"]) if "Shared Kitchen" not in r["license_description"] else r["license_description"]
        if x=="License Manager": continue
        x=re.sub(r"^(Tavern|Package Goods|Consumption on Premises.*)$",r"\1 liquor",x)
        add("US-IL",lic(x),"Chicago","Business Affairs and Consumer Protection",U,"",F.get(x,""),n=int(r["n"])); k+=1
    return k
def illinois(add,d):
    P=[(n,u) for n,u in links(d,"il_list",r"idfpr\.illinois\.gov/(profs|dfi|banks|dre)/") if not u.endswith("proflist.html")]; k=0
    own=[(r"podiatr","https://idfpr.illinois.gov/profs/proflist.html"),(r"chiropract","https://idfpr.illinois.gov/profs/chiropractor.html"),(r"controlled substance","https://idfpr.illinois.gov/profs/contsub.html"),(r"adult use|cannabis","https://idfpr.illinois.gov/profs/adultusecan.html"),(r"\bnurse|nursing(?! home)|\bAPRN\b","https://idfpr.illinois.gov/profs/nursing.html"),(r"physician(?! assistant)|osteopath|surgeon","https://idfpr.illinois.gov/profs/physicians.html"),(r"dental|dentist","https://idfpr.illinois.gov/profs/dentist.html"),(r"firearm|permanent employee|alarm|armed|security|\bPERC\b","https://idfpr.illinois.gov/profs/alarm.html"),(r"real estate|\bbroker\b","https://idfpr.illinois.gov/dre.html"),(r"accountant","https://idfpr.illinois.gov/profs/pa.html")]
    for r in load(d,"il"):
        x=r.get("description","")
        if not x or int(r["n"])<2 or re.search(r"\b(inactive|retired|unlicensed|test|unknown|sponsor number|obsolete)\b",x,re.I): continue
        add("US-IL",lic(x),"","Illinois Department of Financial and Professional Regulation",page(nice(x),P,PAGES["il_list"],own),n=int(r["n"])); k+=1
    return k
def connecticut(add,d):
    ag={}
    for r in load(d,"ct_agencies"): ag.setdefault(re.sub(r"\W+","",r.get("credentialname","").lower()),re.sub(r"^DAS, ","Department of Administrative Services, ",r.get("agencyname","")))
    P=[(re.sub(r"\b(application|information|renewal|reinstatement|instructions?)\b","",n,flags=re.I).strip(),u) for i in range(1,12) for n,u in links(d,f"ct_dcp_{i}",r"/all-license-applications/") if not re.search(r"renew|reinstat|reapplic|cpe|exam|change-of|verification|inactiv|retiree|roster|license-permit--|information|equivalent|apprentice|corporation|/\d+$",u)]
    n=collections.Counter(); k=0
    for r in load(d,"ct"): n[r.get("credential","")]+=int(r["n"])
    for x,c in n.items():
        a=ag.get(re.sub(r"\W+","",x.lower()),"")
        if not x or not a or c<2 or re.search(r"\b(test|do not use|obsolete|historical|closed)\b",x,re.I): continue
        add("US-CT",lic(x),"",a,page(nice(x),P,"https://www.elicense.ct.gov/",both=True) if a=="Department of Consumer Protection" else "https://www.elicense.ct.gov/",n=c); k+=1
    return k
def texas(add,d):
    P=[(n,u) for n,u in links(d,"tdlr") if re.fullmatch(r"https://www\.tdlr\.texas\.gov/[a-z\-]+/",u) and not re.search(r"/(renew|apply|manage|help|careers|meetings|laws-rules|complaints-and-enforcement)/",u)]; k=0; T="https://www.tdlr.texas.gov"
    own=[(r"^a/c|air condition",T+"/acr/"),(r"cosmet|barber|manicur|esthetic|eyelash|wig|braid|shampoo|hair weav|(full service|mini|mobile) establishment",T+"/barbering-and-cosmetology/"),(r"electric(?!.*vehicle)|electrical|wireman|appliance install",T+"/electricians/"),(r"boiler",T+"/boilers/"),(r"tow|vsf|vehicle storage|booting",T+"/towing/"),(r"well|pump",T+"/wwd/"),(r"tax (professional|apprais|collect)|apprais",T+"/taxprof/"),(r"combative|boxing|promoter|ringside|referee|judge|manager.*fight|second",T+"/sports/"),(r"mold",T+"/mld/"),(r"offender|dwi|drug education",T+"/court-ordered/"),(r"driver|driving|traffic school",T+"/driver/"),(r"bingo",T+"/charitable-bingo/"),(r"laser",T+"/las/"),(r"fuel|meter",T+"/fmq/"),(r"elevator|escalator",T+"/elevator/"),(r"accessib|architectural",T+"/ab/")]
    for r in load(d,"tx_tdlr"):
        x=r.get("license_type","")
        # five kinds the register names without saying of what
        if re.search(r"^(devices|supplier|service company|service technician|distributor/wholesaler|ce course)$",x,re.I): continue
        x=re.sub(r"^((?:Full Service|Mini|Mobile) Establishment)$",r"\1 (barbering and cosmetology)",x)
        if x and int(r["n"])>1: add("US-TX",lic(x),"","Texas Department of Licensing and Regulation",page(nice(x),P,PAGES["tdlr"],own),held=int(r["n"])); k+=1
    # the Alcoholic Beverage Commission's own page: each kind, its code and what it allows; a year's count by the code
    n=collections.Counter({r["license_type"]:0 for r in load(d,"tx_tabc")}); [n.update({r["license_type"]:int(r["n"])}) for r in load(d,"tx_tabc")]
    L=lines(raw(d,"tabc"))
    for i,x in enumerate(L):
        m=re.fullmatch(r"([A-Z][\w'’/,\- ]{4,90}(?:License|Permit|Certificate)) \(([A-Z/]{1,5})\)",x)
        if m and i+1<len(L) and re.match(r"(Authori[sz]es|Allows|Required|Permits|For|This|Entitles|Issued)",L[i+1]): add("US-TX",m.group(1),"","Texas Alcoholic Beverage Commission",PAGES["tabc"],cut(L[i+1]) and f"{cut(L[i+1])}",n=n.get(m.group(2),0)); k+=1
    return k
def delaware(add,d):
    P=[(re.sub(r"^(?:Board|Committee|Commission|Real Estate Commission) (?:of|on)\s+","",n),u) for n,u in links(d,"de_boards",r"dpr\.delaware\.gov/boards/[a-z\-]+/$")]; k=0
    for r in load(d,"de_biz"):
        x=nice(r.get("category",""))
        if x and int(r["n"])>1: add("US-DE",lic(x,"business license"),"","Delaware Division of Revenue","https://onestop.delaware.gov/",held=int(r["n"])); k+=1
    for r in load(d,"de_prof"):
        p,x=r.get("profession_id",""),nice(r.get("license_type",""))
        if not x: continue
        nm=x if any(alike(a,b) for a in toks(p) for b in toks(x)) or len(x.split())>2 else f"{x} ({p})"
        add("US-DE",lic(nm),"","Delaware Division of Professional Regulation",page(f"{p} {x}",P,PAGES["de_boards"],[(r"^nursing\b|\bnurse","https://dpr.delaware.gov/boards/nursing/"),(r"^medical practice","https://dpr.delaware.gov/boards/medicalpractice/")]),n=int(r["n"])); k+=1
    return k
def colorado(add,d):
    P=links(d,"co_health",r"dpo\.colorado\.gov/\w+$")+links(d,"co_occ",r"dpo\.colorado\.gov/\w+$"); P=[(n,u) for n,u in P if not re.search(r"Professions$|CustomerService",u)]; n={r["licensetype"]:int(r["n"]) for r in load(d,"co_prof") if r.get("licensetype")}; k=0
    TERM={"One Year":"a year","Two Year":"2 years","Three Year":"3 years"}
    own=[(r"nurs(?!.*home)","https://dpo.colorado.gov/Nursing"),(r"electric","https://dpo.colorado.gov/Electrical"),(r"plumb|water condition","https://dpo.colorado.gov/Plumbing"),(r"architect(?!.*landscape)|engineer|survey","https://dpo.colorado.gov/AES"),(r"dent","https://dpo.colorado.gov/Dental"),(r"physician|anesthesi|medical","https://dpo.colorado.gov/Medical"),(r"pharm|drug|prescription","https://dpo.colorado.gov/Pharmacy"),(r"account|cpa","https://dpo.colorado.gov/Accountancy"),(r"barber|cosmet|esthetic|hairstyl|manicur|nail","https://dpo.colorado.gov/BarberCosmetology")]
    for r in load(d,"co_types"):
        x,c=r.get("licensetype",""),r.get("licensecategory","")
        if not x or not n.get(r.get("licenseprefix","")) or "Do not renew" in r.get("renewalcycle","") or re.search(r"historic|inactive|retired|military spouse",x,re.I): continue
        add("US-CO",lic(x),"","Colorado Division of Professions and Occupations",page(f"{c} {x}",P,"https://dpo.colorado.gov/",own),n=n[r["licenseprefix"]]); k+=1
    for r in load(d,"co_liquor"):
        x=r.get("license_type","")
        # the city's and the county's are one license, given by either
        if x and int(r["n"])>1 and not re.search(r"\(county\)",x,re.I): add("US-CO",re.sub(r"\s*\(city\)","",lic(x,"license" if "liquor store" in x.lower() or "drug store" in x.lower() else "liquor license"),flags=re.I),"","Colorado Liquor Enforcement Division","https://sbg.colorado.gov/liquor",held=int(r["n"])); k+=1
    for r in load(d,"denver"):
        x=r.get("license_type","")
        if x: add("US-CO",lic(x),"Denver","Denver Licensing and Consumer Protection","https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Business-Licensing",n=int(r["n"])); k+=1
    return k
def washington(add,d):
    P=links(d,"wa_prof",r"dol\.wa\.gov/professional-licenses/"); k=0
    for r in load(d,"wa"):
        p,x=r.get("program_type",""),r.get("license_type","")
        if x: add("US-WA",lic(x),"","Washington State Department of Licensing",page(f"{x} {p}",P,PAGES["wa_prof"]),held=int(r["n"])); k+=1
    return k
def pennsylvania(add,d):
    P=[(re.sub(r"^State (?:Board|Commission) (?:of|on)\s+|^State\s+|\s+Commission$","",n),u) for n,u in links(d,"pa_boards",r"/bpoa/boards-commissions/[a-z\-]+")]; k=0
    for r in load(d,"pa"):
        b,x=r.get("boardname",""),re.sub(r"-Standard$","",r.get("licensetype",""))
        if x and int(r["n"])>1: add("US-PA",lic(x),"",f"Pennsylvania {b}",page(re.sub(r"^State (?:Board|Commission) (?:of|on)\s+","",b),P,PAGES["pa_boards"]),held=int(r["n"])); k+=1
    return k
def california(add,d):
    """The alcohol licenses by their type, each with what it allows, the contractors' by their class, and every license of the Department of
    Consumer Affairs' boards."""
    k=0; t=raw(d,"ca_abc"); seen=set(); held={}
    for m in re.finditer(r"TYPE (\d\d) - ([^|*]{3,80})\|\s*([\d,]+)"," ".join(lines(re.sub(r"(?i)</t[dh]>"," | </td>",raw(d,"ca_abc_counts"))))): held.setdefault(m.group(1),int(m.group(3).replace(",","")))
    for m in re.finditer(r"(\d\d) ?[-–] ?([A-Z][^<]{4,70})</h\d>\s*<div[^>]*>\s*(?:<p[^>]*>)?(.*?)</(?:p|div|ul)>",t,re.S):
        no,n,x=m.group(1),plain(m.group(2)),cut(plain(m.group(3)))
        if no in seen or re.search(r"no active type|presently, there are no|no longer available",plain(m.group(3)),re.I): continue
        if re.match(r"The following pertains",x) or x.endswith(":"): x=""
        seen.add(no); n=re.sub(r"\s+[-–]\s+",", ",n); full=": beer, wine and spirits" if re.search(r"(?:On|Off)-Sale General",n) else ""; add("US-CA",f"{n if IS.search(n) else n+' license'} (Type {no}{full})","","California Department of Alcoholic Beverage Control",PAGES["ca_abc"],x,held=held.get(no,0)); k+=1
    for n,u in links(d,"ca_cslb",r"_Detail\.aspx\?Class="):
        m=re.match(r"(C-\d+) - (.*)$",n); c=m.group(1) if m else {"General Engineering Contractor":"A","General Building Contractor":"B","Residential Remodeling Contractor":"B-2"}.get(n,"")
        if c: add("US-CA",f"{re.sub('Contractors$','Contractor',m.group(2) if m else n)} license ({c})","","California Contractors State License Board",u); k+=1
    B={re.sub(r"\W+","",a.lower()):u.replace("http://","https://") for a,u in [(plain(x[1]),x[0]) for x in re.findall(r'<a[^>]+href="(https?://[^"]+)"[^>]*>(.*?)</a>',raw(d,"ca_boards"),re.S)]}
    ALSO={"professionalengineerslandsurveyorsandgeologistsboardfor":"https://www.bpelsg.ca.gov/","professionalfiduciarieslicensingbureau":"https://www.fiduciary.ca.gov/"}
    for a,b in re.findall(r'<optgroup[^>]*label="([^"]+)"[^>]*>((?:\s*<option[^>]*>.*?</option>)+)',raw(d,"ca_dca"),re.S):
        a=html.unescape(a); u=B.get(re.sub(r"\W+","",a.lower())) or ALSO.get(re.sub(r"\W+","",a.lower()))
        if not u: continue
        head,_,kind=a.partition(", "); who=f"{kind.replace('Board for Professional','Board for Professional')} {head}".strip() if kind and kind.split()[-1] in ("of","for") else a; who=who if who.startswith("California") or "California" in who else f"California {who}"
        of=re.sub(r"\b(?:California|Board|Bureau|Commission|Committee|Technical|of|for|Licensing|Examiners|and Investigative Services)\b","",head).strip(" ,"); of=re.sub(r"\s+"," ",of)
        for x in re.findall(r"<option[^>]*>(.*?)</option>",b,re.S):
            n=nice(plain(x))
            if re.search(r"^temp|\bmsp\b|wall license|fingerprint|program code|non renewal|referal|satellite|student research|wall ",n,re.I): continue
            n=re.sub(r"\s*-\s*(?:CNS|CEP|NA|NM|NMF|NP|NPF|PHN|RN|PMHN|OMBC)$","",n).replace("\\","/")
            if not any(alike(y,z) for y in toks(n) for z in toks(of)) and len(n.split())<=2 or re.match(r"Fictitious Name|Branch Office|Company Registration|Main Office|Corporation$",n): n=f"{n} ({of})"
            add("US-CA",lic(n),"",who,u); k+=1
    return k
def florida(add,d):
    k=0
    for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"florida-abt.txt"),encoding="utf-8"):
        if l.startswith("#") or not l.strip(): continue
        n,fee,says=l.rstrip("\n").split("|"); add("US-FL",n,"","Florida Division of Alcoholic Beverages and Tobacco","https://www2.myfloridalicense.com/abt/rules_statutes/license_types.pdf",says,fee); k+=1
    return k
def cities(add,d):
    k=0
    for r in load(d,"dc")["features"]:
        r={a.lower():b for a,b in r["attributes"].items()}; x=nice(re.sub(r"\s*\(DC\)$","",r.get("businessactivity") or "")).strip()
        if len(x)<3 or r["n"]<2: continue
        x=x.replace("(A, B, C,","(A, B, C, D, E)"); add("US-DC",f"{x} Basic Business License","","DC Department of Licensing and Consumer Protection","https://mybusiness.dc.gov/",held=r["n"]); k+=1
    for r in load(d,"las_vegas")["features"]:
        r={a.lower():b for a,b in r["attributes"].items()}; x=nice(r.get("type_of_business") or "").strip()
        if len(x)<3 or r["n"]<2 or re.match(r"(NP|test)\b",x,re.I): continue
        add("US-NV",lic(x,"business license"),"Las Vegas","City of Las Vegas Business Licensing","https://www.lasvegasnevada.gov/Business/Business-License",held=r["n"]); k+=1
    return k
def others(add,d):
    k=0
    for r in load(d,"vt"):
        x=f"{r.get('level_desc','')} {r.get('type_desc','')}".strip()
        if x and int(r["n"])>1: add("US-VT",lic(x),"","Vermont Division of Fire Safety","https://firesafety.vermont.gov/licensing",held=int(r["n"])); k+=1
    for r in load(d,"mo_liquor"):
        x=r.get("primary_type","")
        if x and int(r["n"])>1: add("US-MO",lic(x,"license" if "liquor" in x.lower() else "liquor license"),"","Missouri Division of Alcohol and Tobacco Control","https://atc.dps.mo.gov/licensing/",held=int(r["n"])); k+=1
    return k
def registers(add,work):
    d=os.path.join(work,"open"); return {f.__name__:f(add,d) for f in (nyc_business,nyc,ny_liquor,chicago,illinois,connecticut,texas,delaware,colorado,washington,pennsylvania,california,florida,cities,others)}
if __name__=="__main__" and sys.argv[1:2]==["fetch"]: fetch(sys.argv[2] if len(sys.argv)>2 else ".")
