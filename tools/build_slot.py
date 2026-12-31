# 裝備石框變細：python3 tools/build_slot.py → us_*.webp（九宮格，把四邊壓窄）；us_mote4／5a,b.webp（光點動圖）
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
P='assets/paint/'
def thin(src,dst,cut,out,N=168):                 # cut：原圖石框寬；out：新寬度
    im=Image.open(P+src).convert('RGBA');W,H=im.size;O=Image.new('RGBA',(N,N))
    X=[0,cut,W-cut,W];Y=[0,cut,H-cut,H];A=[0,out,N-out,N]
    for i in range(3):
        for j in range(3):
            q=im.crop((X[i],Y[j],X[i+1],Y[j+1])).resize((A[i+1]-A[i],A[j+1]-A[j]),Image.LANCZOS);O.paste(q,(A[i],A[j]))
    O.save(P+dst,quality=90)
for n in ['','1','2','3','4','5']:thin(f'uk_slot{n}.webp',f'us_slot{n}.webp',34,20)
thin('uk_slotb.webp','us_slotb.webp',36,24)
N=150
yy,xx=np.mgrid[0:N,0:N].astype(float)
def mote(name,col,hot,seed,F,n):                 # 光點從石框浮出、往上飄、閃一下就散；中間留白不擋圖示
    r=np.random.default_rng(seed);L=[]
    for i in range(n):
        e=r.random();t=r.random()                # 起點沿著石框（下緣多一點）
        x,y=((.16+.68*t,.84) if e<.42 else (.15,.25+.6*t) if e<.63 else (.85,.25+.6*t) if e<.84 else (.16+.68*t,.16))
        L.append((x,y,r.random(),r.uniform(.10,.24),r.uniform(1.5,3.1),r.uniform(-.035,.035),r.uniform(.6,1)))
    fr=[]
    for f in range(F):
        t=f/F;a=np.zeros((N,N));w=np.zeros((N,N))
        for x,y,ph,up,s,dr,br in L:
            p=(ph+t)%1;cx=(x+dr*np.sin(p*5))*N;cy=(y-up*p)*N;d2=(xx-cx)**2+(yy-cy)**2;k=np.sin(np.pi*min(1,p*1.15))**1.3*br if p<.87 else 0
            a+=k*(np.exp(-d2/(2*s*s))+.42*np.exp(-d2/(2*(s*3.1)**2)));w+=k*np.exp(-d2/(2*(s*.55)**2))
        a=np.clip(a,0,1);w=np.clip(w,0,1)[...,None];rgb=np.array(col,float)*(1-w)+np.array(hot,float)*w
        fr.append(Image.fromarray(np.dstack([rgb*np.ones((N,N,1)),a*255]).astype('uint8'),'RGBA'))
    fr[0].save(P+name+'.webp',save_all=True,append_images=fr[1:],duration=66,loop=0,quality=70,method=6,minimize_size=True)
mote('us_mote4a',(255,176,60),(255,246,214),3,38,11);mote('us_mote4b',(255,176,60),(255,246,214),8,31,10)
mote('us_mote5a',(255,72,48),(255,226,206),5,36,13);mote('us_mote5b',(255,72,48),(255,226,206),12,29,12)
