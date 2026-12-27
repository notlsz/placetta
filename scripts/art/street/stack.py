"""The street at twice the clip's size, out of the clip itself:
     python3 scripts/art/street/stack.py master.mp4 master-plate.png plate2x.png

   The hand that held the camera moved it by parts of a pixel, so each frame has seen the shop from a slightly different place.
   Laid over each other on a finer grid, by depth (sharp.py finds it the same way), 141 of them hold more than any one: the tiles
   behind the counter, the bottles, the paving. No model draws anything. One did, from the 26th's morning to its evening, and the
   founder saw it: "it looks ai generated rn". It had turned every surface to the same smooth paint (docs/LESSONS.md, 2026-12-26)."""
import cv2, numpy as np, sys
W,H=1600,900; f32=np.float32; SRC,PLATE,OUT=sys.argv[1:4]; plate=cv2.imread(PLATE); gray=lambda v:cv2.cvtColor(v,cv2.COLOR_BGR2GRAY)
half=lambda v:cv2.resize(v,(W//2,H//2),interpolation=cv2.INTER_AREA)
flow=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); ref=gray(half(plate)); box=(slice(192,318),slice(174,262))
def frames():
    c=cv2.VideoCapture(SRC)
    while True:
        ok,f=c.read()
        if not ok:return
        yield f
U=[];C=[]
for f in frames():
    u=flow.calc(ref,gray(half(f)),None)*2;U.append(u.astype(np.float16));b=u[box].reshape(-1,2);m=np.median(b,axis=0);C.append(m if np.abs(b-m).max(axis=1).mean()<1.2 else (np.nan,np.nan))
U=np.stack(U);C=f32(C);N=len(C)
for c in (0,1):
    v=C[:,c];bad=np.isnan(v);near=np.array([np.nanmedian(np.take(v,range(i-9,i+10),mode='wrap')) for i in range(N)]);bad|=np.abs(v-near)>.8;v[bad]=np.interp(np.where(bad)[0],np.where(~bad)[0],v[~bad]);C[:,c]=np.convolve(np.pad(v,3,mode='wrap'),np.ones(7)/7,'valid')
far=np.argsort(-(C**2).sum(1))[:120:2];K=np.median(np.stack([(U[i].astype(f32)@C[i])/(C[i]@C[i]) for i in far]),axis=0).astype(f32)
K=cv2.GaussianBlur(cv2.medianBlur(np.clip(K,-.6,1.6),5),(0,0),1);del U
OW,OH=3200,1800;K2=cv2.resize(K,(OW,OH));X,Y=np.meshgrid((np.arange(OW,dtype=f32)+.5)/2-.5,(np.arange(OH,dtype=f32)+.5)/2-.5)
base=cv2.resize(plate,(OW,OH),interpolation=cv2.INTER_CUBIC);acc=np.zeros((OH,OW,3),f32);wt=np.zeros((OH,OW),f32)
for i,f in enumerate(frames()):
    if i%2: continue
    h=cv2.remap(f,X+K2*float(C[i][0]),Y+K2*float(C[i][1]),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    d=cv2.GaussianBlur(cv2.absdiff(h,base),(0,0),3).max(axis=2).astype(f32); w=np.exp(-(d/7)**2)+1e-4
    acc+=h.astype(f32)*w[...,None];wt+=w
x=np.clip(acc/wt[...,None],1,255); e=x.copy(); g=lambda v:cv2.GaussianBlur(v,(0,0),1.3)      # the softness of the lens and of the enlarging, taken back a little (Richardson-Lucy), and no edge past what is beside it
for _ in range(5): e*=g(x/np.maximum(g(e),.5))
k=np.ones((5,5),np.uint8); cv2.imwrite(OUT,np.clip(np.clip(e,cv2.erode(x,k)-3,cv2.dilate(x,k)+3)+.5,0,255).astype(np.uint8)); print('from',N,'frames')
