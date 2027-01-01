"""羊魔牧場素材（Gemini 原圖）。用法：python3 tools/build_goat.py <原圖資料夾>
原圖：g_mob1（4×3：持戟、撞角、祭司）、g_mob2（4×2：爆竹小羊、金羊）、g_king（3×2）、g_prop（4×3）、g_floor、g_scene、g_face"""
import sys,os,json,re,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);ROOT=os.path.dirname(H0);RAW=sys.argv[1];src=open(H0+'/build_paint.py').read()
from paint_cut import key,grid,bbox
from PIL import Image
OUT=ROOT+'/assets/paint/';META={};rd=lambda n:cv2.imread(f'{RAW}/{n}.png')
exec(src[src.index('def bleed'):src.index('for f in sorted(os.listdir(RAW))')])
for n in('seamless','level','calm','sq'):
    m=re.search(r'^def '+n+r'\(.*?(?=^\S)',src,re.S|re.M);exec(m.group(0))
_sv=save
def dem(im):   # 羊魔沒有紫色：把去背殘留的洋紅壓掉
    f=im[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=(r>g*1.08)&(b>g*1.12)&(np.minimum(r,b)>30)&(b>r*.5);t=np.minimum(np.minimum(r,b),g*1.05);im=im.copy();f[...,0]=np.where(m,np.maximum(t,g*.9),b);f[...,2]=np.where(m,np.maximum(t,r*.8),r);im[...,:3]=np.clip(f,0,255);return im
def save(n,im,q=86):_sv(n,dem(im) if im.shape[2]==4 else im,q)
for n,r in zip('goatman goatram goatpri'.split(),grid(rd('g_mob1'),4,3)):strip(n,r,210)
for n,r in zip('goatkid goldgoat'.split(),grid(rd('g_mob2'),4,2)):strip(n,r,210)
g=grid(rd('g_king'),3,2);strip('goatking',g[0]+g[1],360)
save('floor_goat',calm(level(seamless(rd('g_floor')),92),.7),80)
HT=dict(gfence=170,ghay=190,glant=250,gtree=250,gcrack=250,gate=260,gram=190,gtrof=130,gcart=180,grock=170,gbone=150,gplum=250)
items=[]
for r,ids in zip(grid(rd('g_prop'),4,3),('gfence ghay glant gtree','gcrack gate gram gtrof','gcart grock gbone gplum')):
    for c,n in zip(r,ids.split()):b=bbox(c[...,3]);items.append((n,c[b[1]:b[3],b[0]:b[2]],HT[n]))
F={};W=1024;x=y=2;rh=0;P=[];B={}
for n,c,H in sorted(items,key=lambda t:-t[2]):
    s=H/c.shape[0];f=c.astype(np.float32);f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);f[...,:3]=np.where(f[...,3:]>0,f[...,:3]*255/np.maximum(f[...,3:],1),0);f=np.clip(f,0,255).astype(np.uint8)
    if x+f.shape[1]+4>W:x=2;y+=rh+4;rh=0
    F[n]=[x,y,f.shape[1],f.shape[0]];B[n]=.12;P.append(f);x+=f.shape[1]+4;rh=max(rh,f.shape[0])
at=np.zeros((y+rh+2,W,4),np.uint8)
for (n,r),f in zip(F.items(),P):at[r[1]:r[1]+r[3],r[0]:r[0]+r[2]]=f
save('gtprops',at,86)
save('sc_goat',cv2.resize(rd('g_scene'),(720,1280),interpolation=cv2.INTER_AREA),84)
s=rd('g_face');save('f_goatking',cv2.resize(s[10:-10,10:-10],(256,256),interpolation=cv2.INTER_AREA),88)
al=open(H0+'/align.py').read();A=OUT;out={};exec(al[al.index('def cells'):al.index('for k,v in M.items()')])
for k,v in META.items():
    if v.get('n'):do(k,OUT+k+'.webp',v['n'])
out={k:[max(-.04,min(.04,x)) for x in v] for k,v in out.items()}
H={n:0 for n in F}
open(ROOT+'/data/goat_meta.js','w').write('/* tools/build_goat.py 自動產生：羊魔牧場的角色格子、物件圖集與對齊 */\nObject.assign(window.POF_PAINT_META,'+json.dumps(META,default=int)+');\nObject.assign(window.POF_ALIGN,'+json.dumps(out)+');\nconst GT_M='+json.dumps(dict(w=W,h2=at.shape[0],f=F,b=B),default=int)+';\n')
print({k:(v.get('w'),v.get('h'),v.get('n')) for k,v in META.items()},at.shape)
