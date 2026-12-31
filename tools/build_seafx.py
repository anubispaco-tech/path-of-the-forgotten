"""第十一章小怪技能圖集：fxsea.webp、data/seafx_meta.js。用法：python3 tools/build_seafx.py <原圖資料夾>
fxa＝黑底 4×4 特效（水柱、電圈、水花、浪刃），亮度轉透明度；fxb＝洋紅底 2×3 物件（箭、錨、鎖鏈、尖刺、水晶、珍珠）"""
import sys,os,cv2,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);R=os.path.dirname(H);RAW=sys.argv[1]
from paint_cut import key,grid,bbox
from PIL import Image
a=cv2.imread(f'{RAW}/fxa.png').astype(np.float32)
m=np.maximum(a.max(2)-7,0);al=np.clip(m*2.1,0,255);rgb=np.clip(a/np.maximum(al[...,None],1)*255,0,255)
rgb=np.where(al[...,None]>200,np.clip(a*1.22+14,0,255),np.maximum(rgb,np.clip(a*1.22,0,255)))
A=np.dstack([rgb,al]);out=np.zeros((1280,1024,4),np.float32);out[:1024]=A
for i in range(1,4):   # 每格邊緣淡掉，避免取樣到隔壁
    for ax in(0,1):
        s=[slice(None)]*2;s[ax]=slice(i*256-2,i*256+2);out[(s[0],s[1],3)]=0
F={};x=2;y=1028;rh=0
g=[c for r in grid(cv2.imread(f'{RAW}/fxb.png'),2,3) for c in r]
def put(n,c,w):
    global x,y,rh
    f=c.astype(np.float32);f[...,:3]*=f[...,3:]/255;h=round(c.shape[0]*w/c.shape[1]);f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA);f[...,:3]=np.where(f[...,3:]>0,f[...,:3]*255/np.maximum(f[...,3:],1),0)
    if x+w+4>1024:x=2;y+=rh+4;rh=0
    out[y:y+h,x:x+w]=f;F[n]=[x,y,w,h];x+=w+4;rh=max(rh,h)
C=[]
for c in g:
    f=c.copy();b,gr,r=[f[...,i].astype(np.float32) for i in range(3)];q=(r>gr*1.1)&(b>gr*1.1)&(np.minimum(r,b)>40)   # 壓掉殘留洋紅
    f[...,0]=np.where(q,gr,b);f[...,2]=np.where(q,gr,r);b=bbox(f[...,3]);C.append(f[b[1]:b[3],b[0]:b[2]])
put('anchor',C[1],240);put('arrow',C[0],250);put('spine',C[3],190);put('lance',C[4],190);put('pearl',C[5],96)
ch=C[2];W=ch.shape[1];p=round(W*97/468);s=round(W*96/468);put('chain',ch[:,s:s+p],p)
print({k:v for k,v in F.items()},y+rh);out=np.clip(out,0,255).astype(np.uint8);Image.fromarray(cv2.cvtColor(out,cv2.COLOR_BGRA2RGBA)).save(R+'/assets/paint/fxsea.webp',quality=88,method=6)
open(R+'/data/seafx_meta.js','w').write('/* tools/build_seafx.py 產生 */\nconst SX_M='+str(F).replace("'",'"')+';\n')
b=Image.new('RGB',(1024,1280),(52,92,92));i=Image.open(R+'/assets/paint/fxsea.webp');b.paste(i,(0,0),i);b.save('/home/claude/work/sea.png');print(os.path.getsize(R+'/assets/paint/fxsea.webp')//1024,'KB')
