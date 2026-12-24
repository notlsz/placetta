"""side/dist -> tmp/art: the front page as a private preview, where every button opens the live site. python3 test/make-preview.py"""
import re,shutil,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; LIVE='https://iou.placetta.pages.dev'; shutil.rmtree(R+'tmp/art',ignore_errors=True)
for d in ('img','js','fonts'): os.makedirs(R+'tmp/art/'+d)
s=open(R+'side/dist/index.html',encoding='utf8').read()
s=s.replace('<script src="js/go.js"></script>','')
s=re.sub(r'<script type="application/ld\+json">.*?</script>','',s,flags=re.S)
def ab(m):
    h=m.group(2)
    if h.startswith(('http','mailto:','#','data:')): return m.group(0)
    return f'{m.group(1)}{LIVE}/{"" if h=="./" else h.replace("./","")}" target="_blank" rel="noopener"'
s=re.sub(r'(<a\b[^>]*?href=")([^"]*)"',ab,s)
def sub(p,q):
    global s
    n=len(re.findall(p,s,flags=re.S)); assert n==1,(p,n); s=re.sub(p,lambda m: q.replace('@1',m.group(1) if m.groups() else ''),s,flags=re.S)
sub(r'<button class="btn" id="tgo">(.*?)</button>',f'<a class="btn" id="tgo" href="{LIVE}/" target="_blank" rel="noopener">@1</a>')
sub(r'<label class="scan quiet"><input[^>]*>(.*?)</label>',f'<a href="{LIVE}/" target="_blank" rel="noopener">@1</a>')
sub(r'<button type="button" id="ttry">(.*?)</button>',f'<a href="{LIVE}/?x=AA1080.2026-09-03" target="_blank" rel="noopener">@1</a>')
sub(r'<button type="button" class="btn" id="tmatesB">.*?</button>',f'<a class="btn" href="{LIVE}/same-sky" target="_blank" rel="noopener">See the story</a>')
sub(r'<button type="button" class="btn alt" id="tpostB" hidden>.*?</button>','')
sub(r'<script type="module" src="js/truth\.mjs"></script>','''<script type="module">
// The page itself runs on the live site. Here the board moves, and the button carries the flight over.
import { flip } from "./js/board.mjs";
const $ = q => document.querySelector(q), abc = "ABCDEFGHIJKLMNOPRSTUW", go = $("#tgo"), home = "https://iou.placetta.pages.dev/";
flip($("[data-r=told]"), "WEATHER", abc, { fast: true }); setTimeout(() => flip($("[data-r=filed]"), "IT WAS US", abc), 900); setTimeout(() => flip($("[data-r=owe]"), "IOU $244", "0123456789$"), 2300);
const set = () => { const f = $("#tno").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""), d = $("#ton").value; go.href = home + (/^[A-Z0-9]{2}\\d{1,4}$/.test(f) && d ? `?x=${f}.${d}` : ""); };
$("#tform").addEventListener("input", set); $("#tform").addEventListener("submit", e => { e.preventDefault(); set(); go.click(); });
</script>''')
print(sorted(set(re.findall(r'(?:href|src)="(?!https?:|mailto:|#|data:)([^"]*)"',s))))
open(R+'tmp/art/index.html','w',encoding='utf8').write(s)
for f in ['style.css','js/board.mjs','fonts/overpass.woff2','img/icon.svg','img/icon.png']+sorted(set(re.findall(r'src="(img/[^"]+)"',s))): shutil.copy(R+'side/dist/'+f,R+'tmp/art/'+f)
os.rename(R+'tmp/art/img/note.webp',R+'tmp/art/img/reply.webp'); h=open(R+'tmp/art/index.html',encoding='utf8').read().replace('img/note.webp','img/reply.webp'); open(R+'tmp/art/index.html','w',encoding='utf8').write(h)
css=open(R+'tmp/art/style.css',encoding='utf8').read()+'\n#tform a.btn{display:grid;place-items:center;text-decoration:none}\n'; open(R+'tmp/art/style.css','w',encoding='utf8').write(css)
