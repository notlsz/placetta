#!/usr/bin/env python3
"""Every license as its government lists it: the reading (docs/LICENSE-PAGES.md).

  read.py urls  <sites.txt> <urls.jsonl> [world]   each site's own sitemap: the addresses that name a license or a permit
  read.py pages <urls.jsonl> <rows.jsonl>          each of those pages once, kept on disk (LICENSE_CACHE)

Politely: robots.txt is read first and obeyed with its crawl delay, one page at a time per site, never twice, under a name
that says who is reading. A site that refuses (403) is left alone: nothing here goes round it."""
import sys, re, json, gzip, html, hashlib, os, time, threading, queue, urllib.robotparser, urllib.parse, subprocess, collections
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36 PlacettaBot/1.0 (+https://www.placetta.com)"
HERE=os.environ.get("LICENSE_CACHE") or os.path.join(os.path.expanduser("~"),".cache","placetta-licenses"); os.makedirs(HERE,exist_ok=True); locks=collections.defaultdict(threading.Lock); last={}; robots={}; dead=collections.Counter()
def raw(u, t=30):
    p=subprocess.run(["curl","-sL","--compressed","-m",str(t),"--max-filesize","6000000","-A",UA,"-w","\n%{http_code} %{content_type} %{url_effective}",u],capture_output=True)
    b=p.stdout; i=b.rfind(b"\n"); tail=b[i+1:].decode("utf8","replace").split(" "); 
    return (int(tail[0]) if tail[0].isdigit() else 0), " ".join(tail[1:-1]), tail[-1], b[:i]
def allowed(u):
    h=urllib.parse.urlsplit(u); k=h.scheme+"://"+h.netloc
    if k not in robots:
        c,ct,_,b=raw(k+"/robots.txt",15); rp=urllib.robotparser.RobotFileParser(); t=b.decode("utf8","replace") if c==200 and "html" not in ct else ""
        rp.parse(t.splitlines()); robots[k]=rp
    rp=robots[k]; return rp.can_fetch("PlacettaBot",u), min(20.0, max(.8, float(rp.crawl_delay("PlacettaBot") or 0)))
def get(u):
    f=os.path.join(HERE,hashlib.sha1(u.encode()).hexdigest()); 
    if os.path.exists(f):
        m,b=open(f,"rb").read().split(b"\n",1); m=json.loads(m); return m["c"],m["ct"],m["u"],b
    host=urllib.parse.urlsplit(u).netloc
    with locks[host]:
        if dead[host]>=6: return 0,"","",b""
        ok,d=allowed(u)
        if not ok: return -1,"","",b""
        w=last.get(host,0)+d-time.time()
        if w>0: time.sleep(w)
        c,ct,e,b=raw(u); last[host]=time.time()
        dead[host]=dead[host]+1 if c in (0,403,429,503) else 0
    if c==200: open(f,"wb").write(json.dumps({"c":c,"ct":ct,"u":e}).encode()+b"\n"+b)
    return c,ct,e,b
def text(b): 
    s=b.decode("utf8","replace"); s=re.sub(r"(?is)<(script|style|noscript|svg|template).*?</\1>"," ",s); return s
clean=lambda x: re.sub(r"\s+"," ",html.unescape(re.sub(r"<[^>]+>"," ",x))).strip()
def links(b,base):
    out=[]
    s=text(b); s=re.sub(r"(?is)<(header|footer|nav)\b.*?</\1>"," ",s)
    m=re.search(r'(?is)<base[^>]+href="([^"]+)"',s); base=urllib.parse.urljoin(base,m.group(1)) if m else base
    for h,t in re.findall(r'(?is)<a\b[^>]*?href\s*=\s*["\']([^"\'#]+)[^"\']*["\'][^>]*>(.*?)</a>',s):
        t=clean(t); u=urllib.parse.urljoin(base,html.unescape(h.strip()))
        if t and u.startswith("http"): out.append((t,u))
    return out
def pool(items,fn,n=24):
    q=queue.Queue(); [q.put(x) for x in items]; res=[]; lk=threading.Lock()
    def w():
        while True:
            try: x=q.get_nowait()
            except queue.Empty: return
            try: r=fn(x)
            except Exception as e: r={"err":str(e)[:120],"x":x}
            with lk: res.append(r)
    ts=[threading.Thread(target=w,daemon=True) for _ in range(n)]; [t.start() for t in ts]; [t.join() for t in ts]; return res
def src(p): 
    return [dict(zip(("where","agency","url","keep"),(l.rstrip("\n").split("|")+["",""])[:4])) for l in open(p) if l.strip() and not l.startswith("#")]
WORD=re.compile(r"licen[cs]|permit|registration|register-|certificat|endorsement|approval",re.I)
NOT=re.compile(r"news|press|event|blog|minutes|agenda|lookup|look-up|search|verif|faq|frequently|complaint|enforcement|disciplin|statistic|report|meeting|calendar|contact|training|webinar|survey|archive|rfp|bid|grant|job|career|employment|privacy|policy|policies|board-member|committee|survivor|birth|death|marriage|divorce|driver-?s?-licen|drivers-licen|commercial-driver|learner|identification-card|license-plate|vital|covid|corona|permitted|permittees|wildfire|hunting|fishing|hunter|disabled-parking|handicap|voter|voting|vehicle-registration|registration-renewal-notice|/es/|/zh|/vi/|/ko/|/so/|/hmn/|/ar/|/fr/|/ht/|/pt/|/ru/|\.(pdf|docx?|xlsx?|jpe?g|png|zip|csv|mp4)$",re.I)
WORD_W=re.compile(r"licen[cs]|permit|registration|register-|certificat|endorsement|approval|consent|autoris|permis|licence|declarat|agrement|immatricul|genehmig|erlaubnis|anmeld|anzeige|registrier|lizenz|konzession|bewilligung|permiso|licencia|autoriza|registro|declaracion|tramite|vergunning|melding|ontheffing|licenza|autorizz|scia|comunicazione|concessione|pozwoleni|zezwoleni|koncesj|rejestr|zgloszeni|wpis-do|tillstand|anmal|registrera|serverings|bevilling|tilladelse|anmeldelse|naeringsbrev|loyve|soknad|lupa|ilmoitus|rekister|licenca|alvara|registo|comunicacao|ruhsat|izin|habilitacion|patente",re.I)
NOT_W=re.compile(r"noticias|nieuws|nyheder|aktuelt|presse|comunicat|evento|driving-licen|driving-licence|fishing-licen|passport|visa-|study-permit|work-permit-holder|parking-permit|parkeervergunning|parkausweis|zona-azul|/nouvelles|/actualites|citizenship|marriage|birth|death|noticia|nyhet|news|press|event|blog|minutes|agenda|lookup|look-up|search|verif|faq|frequently|complaint|enforcement|disciplin|statistic|report|meeting|calendar|contact|training|webinar|survey|archive|rfp|bid|grant|job|career|employment|privacy|policy|policies|board-member|committee|survivor|birth|death|marriage|divorce|driver-?s?-licen|drivers-licen|commercial-driver|learner|identification-card|license-plate|vital|covid|corona|permitted|permittees|wildfire|hunting|fishing|hunter|disabled-parking|handicap|voter|voting|vehicle-registration|registration-renewal-notice|\.(pdf|docx?|xlsx?|jpe?g|png|zip|csv|mp4)$",re.I)
def maps(site):
    host=urllib.parse.urlsplit(site).netloc; ok,_=allowed(site+"/")
    if not ok: return [], "robots"
    rb=robots["https://"+host]; seeds=list(rb.site_maps() or []) or [site+"/sitemap.xml", site+"/sitemap_index.xml"]
    todo=list(seeds); seen=set(); urls=[]; n=0
    while todo and n<70 and len(urls)<60000:
        u=todo.pop(0)
        if u in seen: continue
        seen.add(u); c,ct,e,b=get(u); n+=1
        if c!=200: continue
        if b[:2]==b"\x1f\x8b":
            try: b=gzip.decompress(b)
            except Exception: continue
        s=b.decode("utf8","replace"); locs=[x.strip().replace("&amp;","&") for x in re.findall(r"<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]]+)",s)]
        if "<sitemapindex" in s[:3000]: todo+= [x for x in locs if not re.search(r"(news|event|image|video|press)[^/]*\.xml",x,re.I)]
        else: urls+=locs
    return urls, f"{n} maps"
def pick(urls,WORD=WORD,NOT=NOT):
    out=[]; seen=set()
    for u in urls:
        p=urllib.parse.urlsplit(u); path=urllib.parse.unquote(p.path).lower().rstrip("/"); last=path.rsplit("/",1)[-1]
        if not path or path in seen or NOT.search(path) or not (WORD.search(last) or re.search(r"/(licen[cs]es?|permits?|licensing)[^/]*/[^/]+$",path)): continue
        seen.add(path); out.append(u)
    out.sort(key=lambda u:(len(urllib.parse.urlsplit(u).path.split("/")),len(u))); return out
if __name__=="__main__":
    if sys.argv[1]=="urls":
        lock=threading.Lock(); f=open(sys.argv[3],"w"); world=len(sys.argv)>4
        def one(s):
            urls,how=maps(s["url"]); got=pick(urls,WORD_W,NOT_W) if world else pick(urls)
            with lock:
                for u in got: f.write(json.dumps({"where":s["where"],"agency":s["agency"],"url":u})+"\n")
                f.flush(); print(f"{s['where']:8} {len(urls):6} {len(got):5} {how:9} {s['url']}",flush=True)
        pool(src(sys.argv[2]),one,30)
    else:
        cap=int(os.environ.get("CAP","400")); by={}
        for l in open(sys.argv[2]): r=json.loads(l); by.setdefault(urllib.parse.urlsplit(r["url"]).netloc,[]).append(r)
        lock=threading.Lock(); f=open(sys.argv[3],"w")
        def site(g):
            for r in g[:cap]:
                try: c,ct,e,b=get(r["url"])
                except Exception: c,e=0,""
                with lock: f.write(json.dumps({**r,"c":c,"to":e})+"\n"); f.flush()
        pool(sorted(by.values(),key=len,reverse=True),site,40)
