#!/usr/bin/env python3
"""Every state's occupational licenses, as each state gave them to the U.S. Department of Labor: the License Finder's own data
(CareerOneStop; data.widcenter.org/wfinfodb/License, COSFlatExport.zip, October 14, 2024; public, "free for download").

  labor.py fetch <work>    downloads it, writes <work>/labor/licenses.json (mdb-export, from mdbtools), opens every address
                           in it once as read.py does, and writes what answered to <work>/labor/links.jsonl

What is taken: the license's name, who gives it, the sentence that says who needs it, and an address that opened. A state's
old address is sent on to where the agency is now (NOW); where neither opens, the license is left out. Teachers' subjects,
inactive and by-reciprocity versions of one license, and what a person holds for themselves (hunting, driving) are left out."""
import sys, os, re, json, csv, html, subprocess, collections, urllib.parse, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as C, parse as P
FROM="https://data.widcenter.org/wfinfodb/License/COSFlatExport.zip"
ST={"Alabama":"AL","Alaska":"AK","Arizona":"AZ","Arkansas":"AR","California":"CA","Colorado":"CO","Connecticut":"CT","Delaware":"DE","District of Columbia":"DC","Florida":"FL","Georgia":"GA","Hawaii":"HI","Idaho":"ID","Illinois":"IL","Indiana":"IN","Iowa":"IA","Kansas":"KS","Kentucky":"KY","Louisiana":"LA","Maine":"ME","Maryland":"MD","Massachusetts":"MA","Michigan":"MI","Minnesota":"MN","Mississippi":"MS","Missouri":"MO","Montana":"MT","Nebraska":"NE","Nevada":"NV","New Hampshire":"NH","New Jersey":"NJ","New Mexico":"NM","New York":"NY","North Carolina":"NC","North Dakota":"ND","Ohio":"OH","Oklahoma":"OK","Oregon":"OR","Pennsylvania":"PA","Rhode Island":"RI","South Carolina":"SC","South Dakota":"SD","Tennessee":"TN","Texas":"TX","Utah":"UT","Vermont":"VT","Virginia":"VA","Washington":"WA","West Virginia":"WV","Wisconsin":"WI","Wyoming":"WY"}
BOARDS_OK={h for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"boards.txt")) if not l.startswith("#") for h in l.split()}
def official(u):
    """A government's own site, or a board's that was read by eye (boards.txt)."""
    h=re.sub(r"^www\d?\.","",urllib.parse.urlsplit(u).netloc.lower().split(":")[0]); return bool(re.search(r"(^|\.)(gov|mil|state\.[a-z]{2}\.us)$",h)) or h in BOARDS_OK or any(h.endswith("."+b) for b in BOARDS_OK)
def web(u):
    u=u.strip().split(" ")[0].rstrip(";,"); u=re.sub(r"^https?:/+","",u)
    return "https://"+u if re.match(r"^[\w.-]+\.[a-z]{2,}(/|$)",u,re.I) and not re.match(r"^[\d.]+(/|$)",u) else ""
def fetch(work):
    d=os.path.join(work,"labor"); os.makedirs(d,exist_ok=True); z=os.path.join(d,"flat.zip"); csv.field_size_limit(10**9)
    if not os.path.exists(os.path.join(d,"licenses.json")):
        subprocess.run(["curl","-sL","-m","300","-A",C.UA,"-o",z,FROM],check=True); subprocess.run(["unzip","-oq",z,"-d",d],check=True); m=next(os.path.join(d,f) for f in os.listdir(d) if f.endswith(".mdb"))
        with open(os.path.join(d,"flat.csv"),"wb") as f: subprocess.run(["mdb-export",m,"FlatExport"],stdout=f,check=True)
        seen={}
        for r in csv.DictReader(open(os.path.join(d,"flat.csv"),encoding="utf8",errors="replace")):
            x=seen.setdefault((r["stfips"],r["licenseid"],r["licauthid"]),{**r,"occ":set()}); x["occ"].add(r["occcode"].strip())
        json.dump([{**{a:b for a,b in x.items() if a!="occ"},"occ":sorted(x["occ"])} for x in seen.values()],open(os.path.join(d,"licenses.json"),"w"))
    f=os.path.join(d,"links.jsonl"); done={json.loads(l)["u"] for l in open(f)} if os.path.exists(f) else set(); by=collections.defaultdict(set)
    for x in json.load(open(os.path.join(d,"licenses.json"))):
        if x["areaname"] in ST and x["licensestatusdesc"]=="Active":
            for u in (web(x["licenseurl"]),web(x["licauthurl"])):
                if u and u not in done: by[urllib.parse.urlsplit(u).netloc].add(u)
    out=open(f,"a"); lk=threading.Lock()
    def site(g):
        for u in sorted(g):
            try: c,ct,e,_=C.get(u)
            except Exception: c,ct,e=0,"",""
            with lk: out.write(json.dumps({"u":u,"c":c,"ct":ct,"e":e})+"\n"); out.flush()
    C.pool(sorted(by.values(),key=len,reverse=True),site,48)
ACR=set("LPN RN LVN CNA LNA EMT EMR CDL HVAC HVACR CPA APRN NP PA DO MD DDS DMD OD DC DPM PT PTA OT OTA SLP LCSW LMSW LSW LMFT LPC LMHC RPH MRI CT TV UST LP LPG PI II III IV VI DME MMA USDA FDA FAA DOT AED CPR A&P RV EMS CSR IT GED".split())
SMALL=set("and or of the for in to by with on at a an".split())
def case(t):
    letters=[c for c in t if c.isalpha()]
    if not letters or sum(c.isupper() for c in letters)/len(letters)<.7: return t
    out=[]
    for i,w in enumerate(re.split(r"(\s+|/|-|\()",t)):
        k=re.sub(r"[^A-Z&]","",w); out.append(w if k in ACR else w.lower() if i and w.lower() in SMALL else w[:1]+w[1:].lower())
    return "".join(out)
def one_of(t):
    """A trade's people as the one who applies: Barbers, Interior designers, Notaries public."""
    m=re.match(r"^(.*?)(\s*\([^)]*\))?$",t); a,b=m.group(1),m.group(2) or ""
    a=re.sub(r"(?i)\bnotaries public$","Notary public",a)
    if re.search(r"(?i)(agenc|facilit|pharmac|laborator|nurser|compan|part|deput)ies$",a): a=a[:-3]+"y"
    elif re.search(r"(?i)midwives$",a): a=a[:-3]+"fe"
    elif re.search(r"(?i)(ers|ors|ists|ians|ants|ents|mechanics|architects|nurses|homes|shops|schools|dealers|pilots|surveyors|technicians)$",a): a=a[:-1]
    return a+b
KEEP_L=re.compile(r"^Licensed (Practical|Clinical|Professional|Master|Marriage|Mental|Independent|Vocational|Bachelor|Baccalaureate|Alcohol|Addiction|Chemical|Specialist|Associate|Behavior|Advanced|Occupational|Physical|Nursing|Psych)",re.I)
def name_of(t):
    t=html.unescape(re.sub(r"<[^>]+>"," ",t)); t=re.sub(r"\s+"," ",t).strip(" .-–*,"); t=re.sub(r"^CSR\s*-\s*(.+)$",r"Controlled substances registration: \1",t); t=t.replace("Electrian","Electrician").replace("Dietician","Dietitian").replace("Liscense","License").replace("Instructer","Instructor").replace("Specialty Contracto ","Specialty Contractor ").replace("Limted","Limited"); t=re.sub(r"\s*[-–(]\s*(licen[cs]e |licensed )?by (reciprocity|endorsement|exam\w*|waiver)\)?.*$","",t,flags=re.I); t=case(t)
    m=re.match(r"^([^,()]+), ((?:[\w/-]+ ?){1,3})(\s*\([^)]*\))?$",t)
    if m and not re.search(r"\b(and|or|etc|all other|class|grade|level|limited|temporary|individual|resident|non-resident|school|secondary|elementary|kindergarten)\b",m.group(2),re.I): t=f"{m.group(2).strip()} {m.group(1).strip()}{m.group(3) or ''}"
    if t.lower().startswith("licensed ") and not KEEP_L.match(t): t=t[9:]
    t=one_of(t); t=t[:1].upper()+t[1:]
    return t if re.search(r"licen[cs]|permit|registration|certificat|certification|endorsement|approval|commission\b|authority|authorization|\bcard\b",t,re.I) else t+" license"
NO=re.compile(r"\b(teach\w*|instructional|K-?12|grades?\b|kindergarten|school (counsel|psych|social|nurs|princip|superint|admin|librar|media|speech)|principal\b|superintendent of schools|education(al)? (special|admin|aide|leader)|driver'?s? licen|commercial drivers?|learner|hunting|fishing|angler|trapper|trapping|handgun|firearm purchas\w*|concealed|inactive|retired|emeritus|volunteer|student|peace officer|police|correction\w*|firefighter|judge|justice|attorney|lawyer|bar admission|magistrate|jockey|boxer|boxing|wrestl\w*|kickbox\w*|martial arts|combat\w*|racing|race ?track|pari-mutuel|groom|telehealth|american red cross|military)\b",re.I)
LONG=re.compile(r"\b(SC|FL|NC|ND|SD|WV|NH|NJ|NM|NY|RI|CT|MD|MA|AL|AK|AZ|AR|CA|CO|DE|GA|HI|ID|IL|IA|KS|KY|LA|ME|MI|MN|MS|MO|MT|NE|NV|OH|OK|OR|PA|TN|TX|UT|VT|VA|WA|WI|WY)\b"); FULL={v:k for k,v in ST.items()}
def agency_of(x):
    ok=lambda y:y.strip() and not re.search(r"no board is|^same|n/a|^local (official|gov)|\d{3}-\d{4}|^\W|^\d|\broom\b|\brm\b|bldg|c/o|attn|revised statutes|incorporated|careline|certification, and capacity|^(offices|programs|operations|licen\w*|permit\w*|certificat\w*|regulatory|occupational licensing)\b",y,re.I)
    a=next((y for y in (x["board"],x["division"],x["department"]) if ok(y)),x["department"]); d=x["department"].strip()
    if re.fullmatch(r"(certification|licens\w*|regulatory|registration|examin\w*|division of regulatory boards|education and certification|office of education and certification)( (unit|section|division|office|branch|bureau|board))*",a.strip(),re.I) and d: a=d
    a=re.sub(r"\bDept\.?(?=\s)","Department",re.sub(r"\s+"," ",html.unescape(a)).strip(" ,.")); a=LONG.sub(lambda m:FULL[m.group(1)] if a.startswith(m.group(1)) or m.group(1)==ST[x["areaname"]] else m.group(1),a); a=case(a)
    return a if x["areaname"].lower() in a.lower() or not a else f"{x['areaname']} {a}" if re.match(r"(?i)(state )?(board|department|division|bureau|office|commission|council|secretary|insurance|real estate|liquor|gaming)\b",a) else f"{a}, {x['areaname']}"
# where an agency is now, for the addresses that moved: the state's own list of its boards, each matched by name
BOARDS={"SC":["https://llr.sc.gov/"],"IN":["https://www.in.gov/pla/professions/"],"CO":["https://dpo.colorado.gov/","https://dre.colorado.gov/"],"TN":["https://www.tn.gov/commerce/regboards.html","https://www.tn.gov/health/licensure.html"],"IL":["https://idfpr.illinois.gov/profs/proflist.html"],"DE":["https://dpr.delaware.gov/boards/"],"NM":["https://www.rld.nm.gov/boards-and-commissions/"],"NE":["https://dhhs.ne.gov/licensure/Pages/Professions-and-Occupations.aspx"],"MT":["https://boards.bsd.dli.mt.gov/"],"KY":["https://dhbc.ky.gov/"],"MD":["https://labor.maryland.gov/license/"],"ID":["https://dopl.idaho.gov/"]}
# and by hand, where there is no such list: state|agency has this in its name|its address today
NOW=[l.split("|") for l in """AL|insurance|https://aldoi.gov
AL|real estate|https://arec.alabama.gov
FL|financial services|https://www.myfloridacfo.com/division/agents
FL|funeral|https://www.myfloridacfo.com/division/funeralcemetery
FL|division of licensing|https://www.fdacs.gov/Divisions-Offices/Licensing
ID|insurance|https://doi.idaho.gov
ID|emergency medical|https://healthandwelfare.idaho.gov
IL|public health|https://dph.illinois.gov
IL|fire marshal|https://sfm.illinois.gov
IL|agriculture|https://agr.illinois.gov
IL|natural resources|https://dnr.illinois.gov
IL|emergency management|https://iemaohs.illinois.gov
IL|insurance|https://idoi.illinois.gov
IL|secretary of state|https://www.ilsos.gov
IN|radiology|https://www.in.gov/health/
IN|certification and capacity|https://www.in.gov/idem/
IN|room 1255|https://www.in.gov/idem/
IN|purdue|https://oisc.purdue.edu
IN|insurance|https://www.in.gov/idoi/
MD|real estate|https://labor.maryland.gov/license/mrec/
MD|environment|https://mde.maryland.gov
ME|nursing|https://www.maine.gov/boardofnursing/
ME|fire marshal|https://www.maine.gov/dps/fmo
ME|disease control|https://www.maine.gov/dhhs/mecdc/
MO|professional registration|https://pr.mo.gov/professions.asp
MO||https://pr.mo.gov/professions.asp
MS|office of licensure|https://msdh.ms.gov
NC|veterinary|https://www.ncagr.gov/divisions/veterinary
NC|standards division|https://www.ncagr.gov/divisions/standards-division
NJ|code services|https://www.nj.gov/dca/codes/
NJ|radon|https://dep.nj.gov/radon/
NV|health care quality|https://dpbh.nv.gov
OH|medical board|https://med.ohio.gov
OH|social worker|https://cswmft.ohio.gov
OH|engineers|https://peps.ohio.gov
OH|cosmetology|https://cos.ohio.gov
SD|nursing|https://doh.sd.gov/licensing-and-records/boards/nursing/
TN|health|https://www.tn.gov/health/licensure.html
TN|insurance|https://www.tn.gov/commerce/insurance.html
TN|fire|https://www.tn.gov/commerce/fire.html
TN|pest|https://www.tn.gov/agriculture.html
TX|medical board|https://www.tmb.texas.gov
WA|licensing|https://dol.wa.gov/professional-licenses
WV|insurance|https://www.wvinsurance.gov
WV|fire|https://firemarshal.wv.gov""".split("\n")]
# what a site that won't be read by a robot moved its pages from (an address in its old style opens nothing now): its list of licenses
MOVED=[("MI",re.compile(r"michigan\.gov/.*(0,4\d+|0,\d)"),"https://www.michigan.gov/lara/bureau-list/bpl"),("IL",re.compile(r"idfpr\.com"),"https://idfpr.illinois.gov/profs/proflist.html"),("IL",re.compile(r"cyberdriveillinois"),"https://www.ilsos.gov"),("FL",re.compile(r"fldfs\.com"),"https://www.myfloridacfo.com/division/agents"),("NC",re.compile(r"ncdoi\.com"),"https://www.ncdoi.gov"),("WA",re.compile(r"nextrequest\.com|www\.dol\.wa\.gov"),"https://dol.wa.gov/professional-licenses"),("WI",re.compile(r"wdfi\.org"),"https://dfi.wi.gov"),("AL",re.compile(r"adph\.org"),"https://www.alabamapublichealth.gov"),("NV",re.compile(r"nevadapilb"),"https://pilb.nv.gov"),("MD",re.compile(r"psiexams|continentaltesting|dllr\.state"),"https://labor.maryland.gov/license/"),("MA",re.compile(r"mass\.gov/(eohhs|eopss|ocabr|lwd|dols|dph|edu|governor)"),"https://www.mass.gov/topics/professional-licenses-permits")]
W5=lambda t:{w[:5] for w in re.findall(r"[a-z]{4,}",t.lower()) if w[:5] not in ("board","licen","state","profe","depar","divis","offic","commi","exami","regis","certi","regul","of","secti","servi","progr")}
def alive(host,seen={}):
    """A site that answers people and not this reader: it refuses robots, resets, loops, or leaves out part of its certificate."""
    if host not in seen: r=subprocess.run(["curl","-sIL","-m","20","-A",C.UA,"-o","/dev/null","https://"+host+"/"],capture_output=True); seen[host]=r.returncode in (0,35,47,56,60)
    return seen[host]
def boards(st,seen={}):
    if st not in seen:
        seen[st]=[]
        for u in BOARDS.get(st,[]):
            c,_,e,b=C.get(u)
            if c==200:
                for t,v in [(C.clean(t),urllib.parse.urljoin(e,html.unescape(h.strip())).split("#")[0]) for h,t in re.findall(r'(?is)<a\b[^>]*?href\s*=\s*["\']([^"\'#]+)[^"\']*["\'][^>]*>(.*?)</a>',C.text(b))]:
                    if 4<len(t)<90 and v.startswith("http") and not re.search(r"\.pdf|login|contact|news|calendar|facebook|twitter|youtube|instagram|linkedin|/about",v,re.I): seen[st].append((W5(t),v.replace("http://","https://",1)))
    return seen[st]
def now(st,name,agency):
    n,a=W5(name),W5(agency); best=max(((len(k&n)*2+len(k&a)-.35*len(k-n-a),v) for k,v in boards(st) if k),default=(0,""))
    if best[0]>=1.6: return best[1]
    return next((u for s,w,u in NOW if s==st and w in agency.lower()),"") or (BOARDS[st][0] if st in BOARDS and re.search(r"professional|occupational|licens|regulat|board",agency,re.I) and st in ("SC","IN","TN","CO","MT","NM") else "")
def labor(work):
    """(state, name, agency, address, sentence) for each; the address one that opened, or its agency's today."""
    d=os.path.join(work,"labor"); L=json.load(open(os.path.join(d,"licenses.json"))); code={}; to={}
    for l in open(os.path.join(d,"links.jsonl")): r=json.loads(l); code[r["u"]]=r["c"]; to[r["u"]]=r["e"]
    host=lambda u:urllib.parse.urlsplit(u).netloc; codes=collections.defaultdict(set)
    for u,c in code.items(): codes[host(u)].add(c)
    k=collections.Counter()
    for x in L:
        if x["areaname"] not in ST or x["licensestatusdesc"]!="Active" or NO.search(x["lictitle"]) or re.search(r"some indication",x["licdesc"]+x["board"]+x["division"]+x["department"],re.I) or re.search(r"\beducation\b|court|bar examin|supreme|racing|athletic|boxing|police|corrections|wildlife|fish|game\b|game and|ttb|null|too many",x["board"] or x["division"] or x["department"],re.I): continue
        st=ST[x["areaname"]]; n=name_of(x["lictitle"]); a=agency_of(x); own,ag=web(x["licenseurl"]),web(x["licauthurl"]); own="" if re.search(r"\.pdf|statut|legis",own,re.I) else own; was=own or ag; own=own if official(own) else ""; ag=ag if official(ag) else ""
        if P.PRIV.search(n) or not 2<=len(n.split())<=16 or not a: k["left out"]+=1; continue
        old=next((v for s,r,v in MOVED if s==st and r.search(was)),"")
        if st=="MD" and old: old=now(st,n,a) or old
        u,how=(old,"moved") if old else (own,"own") if code.get(own)==200 else (now(st,n,a) if st in("SC","IN","TN","CO") and code.get(ag)!=200 else "","now")
        if not u: u,how=(ag,"agency") if code.get(ag)==200 else (own,"refuses") if own and 200 not in codes[host(own)] and alive(host(own)) else (ag,"refuses") if ag and 200 not in codes[host(ag)] and alive(host(ag)) else (now(st,n,a),"now")
        if not u: k["nowhere"]+=1; continue
        u=to.get(u) or u; u=u.replace("http://","https://",1).split("#")[0]; u=u if official(u) else ""
        if not u: k["nowhere"]+=1; continue
        k[how]+=1; body=re.sub(r"(?i)<br\s*/?>|</p>|</h\d>|</li>","\n",x["licdesc"]); says=P.best(n,P.lines(body)) if x["licenseupdated"][:4]>="2020" else ""
        yield st,n,a,u,says
    print("  labor:",dict(k))
if __name__=="__main__" and len(sys.argv)>2 and sys.argv[1]=="fetch": fetch(sys.argv[2])
