"""The governments that publish every license they give as one list, and what each list says of a license (docs/LICENSE-PAGES.md).
Japan's survey counts how many are filed a year, so its most-asked-for come first by the government's own number. English
names are ours (names-jp.txt, names-cn.txt); the official name is always the list's own."""
import json, re, os, html, collections
import read as C, parse as P
HERE=os.path.dirname(os.path.abspath(__file__))
names=lambda f:dict(l.rstrip("\n").split("|",1) for l in open(os.path.join(HERE,f)) if "|" in l and not l.startswith("#"))
num=lambda s:int(re.sub(r"\D","",s or "") or 0)
# ---------------------------------------------------------------- Japan: the Digital Agency's survey of administrative procedures
JP_PAGE="https://www.digital.go.jp/resources/procedures-survey-results"
MIN={"厚生労働省":"Ministry of Health, Labour and Welfare","国土交通省":"Ministry of Land, Infrastructure, Transport and Tourism","財務省":"Ministry of Finance","経済産業省":"Ministry of Economy, Trade and Industry","農林水産省":"Ministry of Agriculture, Forestry and Fisheries","法務省":"Ministry of Justice","総務省":"Ministry of Internal Affairs and Communications","環境省":"Ministry of the Environment","外務省":"Ministry of Foreign Affairs","文部科学省":"Ministry of Education, Culture, Sports, Science and Technology","内閣府":"Cabinet Office","国家公安委員会・警察庁":"National Police Agency","金融庁":"Financial Services Agency","消費者庁":"Consumer Affairs Agency","こども家庭庁":"Children and Families Agency","デジタル庁":"Digital Agency","防衛省":"Ministry of Defense","公正取引委員会":"Japan Fair Trade Commission","個人情報保護委員会":"Personal Information Protection Commission","カジノ管理委員会":"Japan Casino Regulatory Commission","人事院":"National Personnel Authority","復興庁":"Reconstruction Agency","内閣官房":"Cabinet Secretariat"}
AT=[("税務署","tax office"),("税関","customs"),("保健所","public health center"),("警察署","police station"),("消防署","fire station"),("公共職業安定所","Hello Work office"),("労働基準監督署","labour standards office"),("労働局","labour bureau"),("法務局","legal affairs bureau"),("出入国在留管理庁","immigration office"),("運輸局","transport bureau"),("整備局","regional development bureau"),("財務局","finance bureau"),("経済産業局","regional bureau of economy, trade and industry"),("産業保安監督部","industrial safety office"),("農政局","regional agriculture office"),("厚生局","health and welfare bureau"),("総合通信局","telecommunications bureau"),("環境事務所","regional environment office"),("航空局","civil aviation bureau"),("国税局","regional tax bureau"),("都道府県庁","prefectural office"),("市役所","city or town office"),("本府省庁","the ministry itself")]
DOC={"住民票":"residence record","戸籍":"family register","登記事項証明書（商業）":"company registry certificate","登記事項証明書（不動産）":"property registry certificate","定款":"articles of incorporation","決算書":"financial statements","所得証明書・納税証明書":"income or tax certificate","印鑑登録証明書（個人）":"personal seal certificate","印鑑登録証明書（法人）":"company seal certificate","資格証明書（くるみん認定等）":"proof of qualification","社員名簿":"list of members","その他の添付書類":"others its form names"}
UNIT={"日":"day","週":"week","週間":"week","月":"month","か月":"month","ヶ月":"month","カ月":"month","年":"year"}
OK=re.compile(r"許可|免許|登録|届出|届$|認可|認定|承認|指定|開業|設立|開始|設置|選任|検疫|輸出証明|証明書の交付|納税証明書")
NO=re.compile(r"変更|廃止|廃業|再交付|返納|休止|再開|訂正|書換|書き換え|更新|承継|相続|合併|分割|取消|抹消|取り消|脱退|喪失|滞納|延長|異議|審査請求|不服|閲覧|謄本|死亡|辞退|解除|解散|失効|中止|終了|停止|亡失|滅失|再発行|住所|氏名|標識|年金保険|手当|給付|還付|被保険者|扶養|共済|補助金|交付金|助成|奨学|退職|裁判|選挙|政治団体|住民|旅券|恩給|勲章|議決|登記事項|確定申告|修正申告|事故|災害|該当しなく|不適用|取りやめ|取下|撤回|不要|年次|定期報告|実績|満了|出産|育児|介護休業|健康診断|後見|供託|仮登記|競売|公示|証票|本人確認|特定健康|入学|卒業|教員|学位|婚|難民|帰化|特別永住|競馬|競輪|競走|宝くじ|被災|審査会|指定試験機関|指定登録機関|登録試験機関|登録講習機関|指定検査|書類(の)?(添付|提出)|添付書類|経由|全喪|への提出$|再登録|訴|刑|矯正|仮釈放|遺失|事業報告|決算|会計年度|予算")
def when(s):
    s=(s or "").translate(str.maketrans("０１２３４５６７８９","0123456789")).strip(); u="か月|ヶ月|カ月|週間|日|週|月|年"; m=re.fullmatch(rf"約?(\d+)({u})(?:[～~-](\d+)({u}))?(?:程度|以内)?",s)
    if not m or m[1]=="0": return ""
    f=lambda n,x:f"{n} {UNIT[x]}{'' if n=='1' else 's'}"; return f(m[1],m[2])+(f" to {f(m[3],m[4])}" if m[3] else "")
# The survey's "no fee" is left unsaid: it leaves out the registration tax a license can carry (30,000 yen for liquor sales).
def japan(add,WORK):
    import openpyxl
    wb=openpyxl.load_workbook(f"{WORK}/asia/jp.xlsx",read_only=True); EN=names("names-jp.txt"); c,ct,e,b=C.get("https://laws.e-gov.go.jp/api/1/lawlists/1"); LAW={n:i for i,n in re.findall(r"<LawId>([^<]+)</LawId>\s*<LawName>([^<]*)</LawName>",b.decode("utf8"))}
    best={}
    for i,x in enumerate(wb.worksheets[0].iter_rows(values_only=True)):
        if i<2: continue
        r=[str(v) if v is not None else "" for v in x]; n=num(r[31]); name=re.sub(r"\s+"," ",r[2]).strip(); pick=r[0] in EN
        if not pick:
            if not r[7].startswith("1") or r[8][:1] not in "67" or r[9][:1] not in "1342" or not OK.search(name) or NO.search(name) or not 4<=len(name)<=60: continue
            if n<20 and not re.search("新しい事業の開始|法人の設立|事務所の新設",r[42]): continue
        k=re.sub(r"(の)?(許可)?(申請|手続|届出書の提出|申請書|届出書)?(等)?$","",name)+("" if pick else "|")
        if k not in best or num(best[k][31])<n: best[k]=r
    seen=set(k for k in best if not k.endswith("|")); k=0
    for key,r in best.items():
        if key.endswith("|") and key[:-1] in seen: continue
        name=re.sub(r"\s+"," ",r[2]).strip(); m=r[1].split(";")[0].strip(); at=next((e for j,e in AT if j in r[44].split(";")[0]),""); ag=MIN.get(m,m)+(f", filed at the {at}" if at and at!="the ministry itself" else ""); law=r[3].strip()
        docs=[DOC.get(y.strip(),"") for y in r[35].split(";")]; docs=[y for y in dict.fromkeys(docs) if y]
        add("JP",name,"",ag,f"https://laws.e-gov.go.jp/law/{LAW[law]}" if law in LAW else JP_PAGE,fee="It has a fee" if r[22].startswith("2") else "",en=EN.get(r[0],""),cite=f"{law} {r[4]}".strip(),n=num(r[31]),takes=when(r[27]) or when(r[26]),attach=", ".join(docs)); k+=1
    return k
# ---------------------------------------------------------------- China: Beijing's 2025 list, most of it made by national law
CN_PDF="https://banshi.beijing.gov.cn/pubtask/pdf/%E5%8C%97%E4%BA%AC%E5%B8%82%E8%A1%8C%E6%94%BF%E8%AE%B8%E5%8F%AF%E4%BA%8B%E9%A1%B9%E6%B8%85%E5%8D%95%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89.pdf"
DEPT={"市场监管局":"Administration for Market Regulation (市场监督管理局)","公安局":"Public Security Bureau (公安局)","药监局":"Medical Products Administration (药品监督管理局)","商务局":"Commerce Bureau (商务局)","文化和旅游局":"Culture and Tourism Bureau (文化和旅游局)","卫生健康委":"Health Commission (卫生健康委员会)","疾控局":"Disease Control Bureau (疾病预防控制局)","交通委":"Transport Commission (交通运输部门)","农业农村局":"Agriculture and Rural Affairs Bureau (农业农村局)","人力资源社会保障局":"Human Resources and Social Security Bureau (人力资源和社会保障局)","科委中关村管委会":"Science and Technology Commission (科学技术部门)","生态环境局":"Ecology and Environment Bureau (生态环境局)","应急局":"Emergency Management Bureau (应急管理局)","消防救援总队":"Fire and Rescue Authority (消防救援机构)","城市管理委":"Urban Management Commission (城市管理部门)","住房城乡建设委":"Housing and Urban-Rural Development Commission (住房和城乡建设部门)","广电局":"Radio and Television Bureau (广播电视局)","新闻出版局":"Press and Publication Bureau (新闻出版局)","电影局":"Film Bureau (电影局)","体育局":"Sports Bureau (体育局)","邮政管理局":"Postal Administration (邮政管理局)","通信管理局":"Communications Administration (通信管理局)","烟草专卖局":"Tobacco Monopoly Administration (烟草专卖局)","经济和信息化局":"Economy and Information Technology Bureau (经济和信息化部门)","发展改革委":"Development and Reform Commission (发展和改革委员会)","教委":"Education Commission (教育部门)","民政局":"Civil Affairs Bureau (民政局)","司法局":"Justice Bureau (司法局)","财政局":"Finance Bureau (财政局)","规划自然资源委":"Planning and Natural Resources Commission (自然资源部门)","园林绿化局":"Forestry and Parks Bureau (林业和草原部门)","水务局":"Water Authority (水务局)","文物局":"Cultural Heritage Bureau (文物局)","气象局":"Meteorological Bureau (气象局)","网信办":"Cyberspace Administration (网信办)","北京海关":"Customs (海关)","税务局":"Tax Bureau (税务局)","外汇管理局":"Administration of Foreign Exchange (外汇管理局)","金融监督管理":"National Financial Regulatory Administration (金融监督管理局)","人民银行":"People's Bank of China (中国人民银行)","证监局":"Securities Regulatory Commission (证监局)"}
def china(add,WORK):
    import pdfplumber
    EN=names("names-cn.txt"); j=lambda s:re.sub(r"\s+","",s or ""); rows=[]
    with pdfplumber.open(f"{WORK}/asia/bj-2025.pdf") as p:
        for i,pg in enumerate(p.pages):
            for t in pg.extract_tables():
                for r in t:
                    c=[j(x) for x in r]
                    if len(c)<5 or c[0]=="序号": continue
                    if not c[2]:
                        if rows and any(c): rows[-1][4]+=c[4]
                        continue
                    rows.append(c[:5]+[i+1])
    for no,dept,name,by,law,page in rows:
        L=re.findall(r"《[^》]+》",law); nat=[x for x in L if not x.startswith("《北京")]; d=next((v for k,v in DEPT.items() if k in dept),dept); own=not nat
        add("CN",name,"Beijing" if own else "",d if not own else "Beijing "+d,f"{CN_PDF}#page={page}",en=EN.get(no,""),cite="".join((nat or L)[:2])[:120])
    return len(rows)
# ---------------------------------------------------------------- Taiwan: every business that needs a permit before it registers
def taiwan(add,WORK):
    k=0
    for r in json.load(open(f"{WORK}/asia/tw_full.json")):
        if r.get("permission")!="1" or r.get("isStop")=="T" or not r["codeName"]: continue
        d=re.sub(r"\s+","",r.get("description") or ""); d=re.split(r"(?<=。)",d)[0]; form=(r.get("orgTypeE") or "").split("\n")[0].strip()
        add("TW",f"{r['codeName']}（許可業務 {r['code']}）","","Ministry of Economic Affairs, with the authority that licenses this business","https://gcis.nat.gov.tw/cod/codeSearch",d if len(d)<=160 else "",en=f"{(r.get('codeNameE') or '').strip()}, a licensed business ({r['code']})" if r.get("codeNameE") else "",cite=("公司行號營業項目代碼表 "+r["code"]+(f". {form}" if form else ""))[:160]); k+=1
    return k
# ---------------------------------------------------------------- Mexico: the federal procedures' own pages
def mexico(add,WORK):
    k=0; T=json.load(open(f"{WORK}/asia/mx_list.json"))
    for h in T:
        u=f"https://www.gob.mx/public/tramites/detalleTramite.xhtml?homoclave={h}"; c,ct,e,b=C.get(u)
        if c!=200: continue
        t=C.clean(C.text(b)); m=re.search(rf"Homoclave:\s*{re.escape(h)}\s+(.+?)\s+Actualización:",t)
        if not m: continue
        body=m[1]; title=re.sub(r"[\u200b\s]+"," ",re.sub(r"\(?"+re.escape(h)+r"\)?","",T[h][0])).strip(" .-"); name=title if len(title)>12 and body.lower().startswith(title.lower()[:14]) else ""
        if not name: name=t[:t.find(" Trámites Gobierno")].strip()
        if not 10<len(name)<220 or re.search(r"^(solicitud de |aviso de )?(modificaci|prórroga|baja|pérdida|informe|cesión|reposici|orientaci|actividad irregular)",name,re.I): continue
        says=body[len(name):].strip() if body.lower().startswith(name.lower()) else ""; says=re.split(r"(?<=[.])\s",says)[0]; cost=re.search(r"Costo del trámite:\s*(.{3,60}?)\s+(?:Tiempo de respuesta|Pago|Monto|Vigencia)",t); tm=re.search(r"Tiempo de respuesta:\s*(.{3,40}?)\s+(?:Iniciar|Compart|Otros|Fundamento|Trámite|Localizar)",t)
        add("MX",f"{name} ({h})","",{"COFEPRIS":"COFEPRIS"}.get(h.split("-")[0],h.split("-")[0]),u,says if 5<=len(says.split())<=45 else "",f"{cost[1]}" if cost else "",takes=tm[1] if tm else ""); k+=1
    return k
# ---------------------------------------------------------------- asked for most where a list leaves it out, each on its own page
def asked_world(add,WORK):
    k=0
    for l in open(os.path.join(HERE,"asked-world.txt")):
        if l.startswith("#") or l.count("|")!=5: continue
        w,n,en,ag,u,must=l.rstrip("\n").split("|"); c,ct,e,b=C.get(u)
        if c!=200 or must.lower() not in b.decode("utf8","replace").lower(): print("  not open, or not about it:",w,n,c,u); continue
        add(w,n,"",ag,u,en=en); k+=1
    return k
# ---------------------------------------------------------------- Saudi Arabia: the Food and Drug Authority's services
def saudi(add,WORK):
    k=0
    for name,u,_ in json.load(open(f"{WORK}/asia/sa.json")):
        if re.search(r"licen[cs]e|registration of|certificate|clearance|export certification|approval of",name,re.I): add("SA",name,"","Saudi Food and Drug Authority",u); k+=1
    return k
# ---------------------------------------------------------------- Brazil: the federal services portal
BR=re.compile(r"\b(licen[çc]a|autoriza[çc][ãa]o|registro|certifica[çc][ãa]o|certificado|permiss[ãa]o|habilita[çc][ãa]o|alvar[áa]|credenciamento|outorga|cadastro|homologa[çc][ãa]o|anu[êe]ncia|concess[ãa]o|inscri[çc][ãa]o|credenciar|registrar|habilitar|cadastrar|licenciar|homologar|certificar|autorizar)\b",re.I)
BRNO=re.compile(r"\b(UF[A-Z]{1,3}|IF[A-Z]{1,3}|universi\w+|instituto federal|encceja|bolsa|curso|estudant\w+|extens[ãa]o|disserta\w+|p[óo]s-gradua\w+|docente|servidor|segunda via|cancel\w+|altera\w+|renova\w+|atualiza\w+|consult\w+|app\b|dispositivo\w*|material de refer\w+|materiais de refer\w+|biblioteca|pesquisador\w*|arma|colecionador\w*|atirador\w*|passaporte|aposent\w+|benef[íi]cio)\b",re.I)
def brazil(add,WORK):
    k=0
    for l in open(f"{WORK}/rows_br.jsonl"):
        r=json.loads(l)
        if r.get("c")!=200: continue
        n=re.sub(r"\s+"," ",(r.get("h1") or r.get("title") or "")).strip(); 
        if not BR.search(n) or BRNO.search(n) or not 3<=len(n.split())<=26: continue
        f=os.path.join(C.HERE,__import__("hashlib").sha1(r["url"].encode()).hexdigest()); s=""; org=""
        if os.path.exists(f):
            t=C.clean(C.text(open(f,"rb").read().split(b"\n",1)[1])); m=re.search(r"O que é\?\s+(.{30,700}?)(?=\s+Quem pode utilizar|\s+Etapas)",t); L=P.lines(m[1]) if m else []; s=next((x for x in L if 6<=len(x.split())<=42),""); o=re.search(r"Este é um serviço do\(?a?\)?\s+(.{4,90}?)\s*(?:\.|Em caso|$)",t); org=o[1].strip() if o else ""
        add("BR",n,"",org or "Governo Federal",r.get("to") or r["url"],s); k+=1
    return k
# ---------------------------------------------------------------- Korea: the article of the law that makes each license, on law.go.kr
KW=re.compile(r"(허가|신고|등록|지정|면허|승인|인증|인가|출원|적합성평가)")
def law_kr(law,net=False):
    """The whole text of a Korean law, as law.go.kr shows it now: `python3 lists.py korea` reads them (the site takes up to a
    minute each), and the build uses what was kept."""
    import urllib.parse as up, hashlib
    def got(u,tries=3):
        f=os.path.join(C.HERE,hashlib.sha1(u.encode()).hexdigest())
        if os.path.exists(f): return open(f,"rb").read().split(b"\n",1)[1]
        for _ in range(tries if net else 0):
            c,ct,e,b=C.raw(u,75)
            if c==200 and len(b)>5000: open(f,"wb").write(json.dumps({"c":c,"ct":ct,"u":e}).encode()+b"\n"+b); return b
        return b""
    s=got("https://www.law.go.kr/"+up.quote(f"법령/{law}")).decode("utf8","replace"); q=re.search(r'id="lsiSeq" value="(\d+)"',s); d=re.search(r'id="efYd" value="(\d{8})"',s) or re.search(r'efYd["\']?\s*[:=]\s*["\'](\d{8})',s)
    if not q: return ""
    return C.clean(C.text(got(f"https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq={q[1]}&chrClsCd=010202&urlMode=lsInfoP"+(f"&efYd={d[1]}" if d else ""))))
def korea(add,WORK):
    import urllib.parse as up
    k=0; TEXT={}
    for l in open(os.path.join(HERE,"korea.txt")):
        if l.startswith("#") or l.count("|")!=4: continue
        ko,en,who,law,art=l.rstrip("\n").split("|"); a=f"제{art.split('의')[0]}조"+(f"의{art.split('의')[1]}" if "의" in art else ""); t=TEXT.setdefault(law,None) or law_kr(law); TEXT[law]=t
        m=re.search(r"(?<![\d의조])"+re.escape(a)+r"\s?\(",t)
        if not m: print("  no such article:",ko,law,a,len(t)); continue
        x=t[m.start():m.start()+5200]; nx=re.search(r"\s제\d+조(?:의\d+)?\s?\([^)]{2,60}\)",x[8:]); x=x[:nx.start()+8] if nx else x; x=re.sub(r"\s*<[^>]{0,400}>|\s*\[(?:전문개정|본조신설|제목개정|시행일)[^\]]*\]","",x)
        S=[re.sub(r"^[①-⑳\s]+","",re.sub(r"^제\d+조(?:의\d+)?\s*\([^)]*\)\s*","",y)).strip() for y in re.split(r"(?<=다\.)\s+|(?=[①-⑳])",x)]; want=KW.findall(re.sub(r"\(.*?\)","",ko)) or KW.findall(ko)
        hit=[y for y in S if y.endswith("다.") and re.search(r"(하려는|하고자|받으려는|개설하려는|한 자|하는 자|사업주|사용자|업자|외국투자가|투자가|공인중개사|소유자)",y) and re.search(r"야 한다|야 하며|수 있다|아니 된다|못한다",y)]
        q=next((y for w in reversed(want) for y in hit if re.search(w+r"\s?(?:하|를|을|받|신청|원서|서|번호|기관)",y) and "변경" not in y[:40]),"")
        if not q and not any(w in x for w in want): print("  no rule in it:",ko,law,a,"|",x[:160]); continue
        q=re.sub(r"\s+([은는이가을를의에로]|하여|하고|받아|으로)(?=\s)",r"\1",q)
        add("KR",ko,"",who[:1].upper()+who[1:],"https://www.law.go.kr/"+up.quote(f"법령/{law}/{a}"),q if len(q)<=300 else "",en=en,cite=f"{law} {a}"); k+=1
    return k
if __name__=="__main__" and __import__("sys").argv[1:]==["korea"]:
    for x in dict.fromkeys(l.split("|")[3] for l in open(os.path.join(HERE,"korea.txt")) if not l.startswith("#") and l.count("|")==4): print(x,len(law_kr(x,True)),flush=True)
