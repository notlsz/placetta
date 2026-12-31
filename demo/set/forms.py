import os; REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")); WORK = os.environ.get("DEMO_WORK", "/tmp/film")   # the repo, and the folder the pictures are made in
import json,os,subprocess,sys,io,base64
from PIL import Image
J=json.load(open(WORK+'/pages.json')); S=REPO+'/site/guides/plan/forms/'; PUB=REPO+'/public/forms/'; os.makedirs(WORK+'/demo/forms',exist_ok=True)
miss=[];tot=0
for g in J['pages']:
    id_,n=g[6:].rsplit('-',1); n=int(n); pdf=PUB+os.path.basename(J['pdf'].get(id_) or '')
    if not os.path.isfile(pdf): miss.append((id_,J['pdf'].get(id_)));
    out=f'{WORK}/demo/{g}.webp'
    if os.path.isfile(pdf):
        t=f'{WORK}/tmp-{id_}'
        subprocess.run(['pdftoppm','-f',str(n),'-l',str(n),'-scale-to-x','1100','-scale-to-y','-1','-png','-singlefile',pdf,t],check=True)
        im=Image.open(t+'.png').convert('RGB'); im.save(out,quality=72,method=6); os.remove(t+'.png')
        if g in J['hero']:
            subprocess.run(['pdftoppm','-f',str(n),'-l',str(n),'-scale-to-x','2600','-scale-to-y','-1','-png','-singlefile',pdf,t],check=True)
            Image.open(t+'.png').convert('RGB').save(f'{WORK}/demo/{g}@2.webp',quality=70,method=6); os.remove(t+'.png')
    else:
        j=json.load(open(S+id_+'.json')) if os.path.isfile(S+id_+'.json') else json.load(open(S+'sites.json'))[id_]
        q=j['p'][n-1].get('g')
        if q: open(out,'wb').write(base64.b64decode(q))
        else: print('no picture',g)
    if os.path.isfile(out): tot+=os.path.getsize(out)
print('missing pdf',miss); print(len(os.listdir(WORK+'/demo/forms')),'files',tot/1e6,'MB')
