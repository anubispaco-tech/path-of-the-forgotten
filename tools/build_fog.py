"""霧氣貼圖（左右可接續）與場景的模糊版。用法：python3 tools/build_fog.py"""
import numpy as np,glob,os
from PIL import Image,ImageFilter
P='assets/paint/';W,H=768,256;rng=np.random.default_rng(7)
fx=np.fft.fftfreq(W)[None,:]*W;fy=np.fft.fftfreq(H*2)[:,None]*H*2
r=np.sqrt((fx*1.0)**2+(fy*1.9)**2);r[0,0]=1;band=1/(1+(2.6/r)**4)
a=np.real(np.fft.ifft2(np.fft.fft2(rng.normal(size=(H*2,W)))/r**1.6*band))[:H]
a=(a-a.mean())/a.std();a=np.clip((a+.75)/3.4,0,1);a=a*a*(3-2*a)
y=np.linspace(0,1,H)[:,None];a*=np.clip(np.sin(np.pi*y)*1.25,0,1)**1.2
def save(rgb,al,name,q=60,aq=90):
    h,w=al.shape;im=np.zeros((h,w,4),np.uint8);im[...,:3]=rgb;im[...,3]=np.clip(al*255,0,255).astype(np.uint8);Image.fromarray(im).save(P+name+'.webp',quality=q,alpha_quality=aq,method=6)
a=np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((576,192),Image.LANCZOS))/255
T={'g':(176,222,172),'r':(255,164,108),'i':(230,244,255),'v':(172,186,255)}      # 綠、火紅、冰、紫
yy,xx=np.mgrid[0:300,0:260];ray=sum(w*np.exp(-(((xx/260-c)+(yy/300)*.16)/s)**2) for c,s,w in((.34,.035,1),(.60,.055,.8),(.86,.03,.9)))*np.clip(1-yy/300,0,1)**1.1
for k,c in T.items():save(c,a,'fog_'+k);save(c,ray*.8,'ray_'+k,50,80)
yy,xx=np.mgrid[0:448,0:252];x=(xx+.5)/252-.5;y=(yy+.5)/448
rad=np.sqrt((x/.40)**2+((y-.56)/.48)**2);e=np.clip((rad-.74)/.3,0,1);e=e*e*(3-2*e);lo=np.clip((y-.64)/.1,0,1)
for f in glob.glob(P+'sc_*.webp'):
    n=os.path.basename(f)[:-5]
    if n[-2:] in('_f','_l'):continue
    b=np.asarray(Image.open(f).convert('RGB').resize((252,448),Image.LANCZOS).filter(ImageFilter.GaussianBlur(3.2))).astype(float)
    save((b*.8).astype(np.uint8),e,n+'_f',84);save((b*.75).astype(np.uint8),lo,n+'_l',84)
print({os.path.basename(f):os.path.getsize(f)//1024 for q in('sc_*_f','sc_*_l','fog_*','ray_*') for f in glob.glob(P+q+'.webp')})
