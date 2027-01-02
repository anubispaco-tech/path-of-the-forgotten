"""第十三章「金紋神殿」素材（Gemini 原圖）。用法：python3 tools/build_temple.py <原圖資料夾>
原圖：floor、wall、walls（石牆 6 件）、props（12 件）、mobA、mobB（各 4 隻）、owl（1×4，取代 mobA 第二排）、boss（3×2）、scene、port（2×2）、fx（黑底 4×4）"""
import sys,os,json,re,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);ROOT=os.path.dirname(H0);RAW=sys.argv[1];src=open(H0+'/build_paint.py').read()
from paint_cut import key,grid,bbox
from PIL import Image
OUT=ROOT+'/assets/paint/';META={};rd=lambda n:cv2.imread(f'{RAW}/{n}.png')
exec(src[src.index('def bleed'):src.index('for f in sorted(os.listdir(RAW))')])
for n in('seamless','level','calm','sq'):
    m=re.search(r'^def '+n+r'\(.*?(?=^\S)',src,re.S|re.M);exec(m.group(0))
_sv=save
def dem(im):   # 全部是白、金、棕，沒有粉紫：去背殘留的洋紅一律壓成暖色
    f=im[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=(r>g*1.06)&(b>g*1.0);im=im.copy();g2=np.where(m,np.maximum(g,(r+g)*.42),g);f[...,0]=np.where(m,np.minimum(b,g*.62),b);f[...,1]=g2;im[...,:3]=np.clip(f,0,255);return im
def save(n,im,q=86):_sv(n,dem(im) if im.shape[2]==4 else im,q)
a=grid(rd('mobA'),4,4);c=grid(rd('mobB'),4,4);ow=grid(rd('owl'),4,1)[0]
b=a[3][3];xx=np.arange(b.shape[1])/b.shape[1];b=b.copy();b[...,3]=(b[...,3]*np.clip((.88-xx)/.2,0,1)[None]).astype(np.uint8);a[3][3]=b      # 眼睛發射那格的光束被切斷，淡出
for n,r in zip('zguard zowl zlion zeye'.split(),a):strip(n,ow if n=='zowl' else r,210)
for n,r in zip('zpriest zbell zmirror zscribe'.split(),c):strip(n,r,210)
g=grid(rd('boss'),3,2);strip('seraph',g[0]+g[1],360)
fl=level(seamless(rd('floor')),132);fl=np.clip(fl.astype(np.float32)*np.array([1.02,.985,1.0]),0,255).astype(np.uint8);save('floor_temple',calm(fl,.9),82)
k=key(rd('wall'));p=(k[...,3]>60).mean(1);ys=np.where(p>.05)[0];w=k[ys.min():ys.max()-3]
w=w.copy();w[...,:3]=np.clip(w[...,:3].astype(np.float32)*.8,0,255);w=cv2.resize(w,(1536,round(w.shape[0]*1536/w.shape[1])),interpolation=cv2.INTER_AREA);save('wall_temple',w,84);META['wall_temple']=dict(w=1536,h=w.shape[0])
q=w[:,0:240];q=np.concatenate([q,q[:,::-1]],1);sd=cv2.resize(q,(512,512),interpolation=cv2.INTER_AREA);save('side_temple',sd,80);META['side_temple']=dict(w=480,h=w.shape[0])
def blobs(im,mn=2500):
    k=key(im);n,l,s,_=cv2.connectedComponentsWithStats((k[...,3]>60).astype(np.uint8));B=[s[i] for i in range(1,n) if s[i,4]>mn];B.sort(key=lambda b:(round((b[1]+b[3])/im.shape[0]*3.2),b[0]));return k,B
items=[]
for r,ids in zip(grid(rd('props'),4,3),('zcol zcolb zang zurn','zcand zaltar zhead zbraz','zchest zbook zrub zsun')):
    for c,n in zip(r,ids.split()):b=bbox(c[...,3]);items.append((n,c[b[1]:b[3],b[0]:b[2]],230))
k,B=blobs(rd('walls'));print('石牆',[tuple(int(v) for v in b[:4]) for b in B])
for b,n in zip(B,'zw5 zw3 zw1 zb1 zb2 zb3'.split()):items.append((n,k[max(0,b[1]-1):b[1]+b[3]+1,max(0,b[0]-1):b[0]+b[2]+1],236 if n[1]=='w' else 220))
F={};W=1280;x=y=2;rh=0;P=[]
for n,c,H in sorted(items,key=lambda t:-t[2]):
    s=H/c.shape[0];s=min(s,1250/c.shape[1]);f=c.astype(np.float32);f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);f[...,:3]=np.where(f[...,3:]>0,f[...,:3]*255/np.maximum(f[...,3:],1),0);f=np.clip(f,0,255).astype(np.uint8)
    if x+f.shape[1]+4>W:x=2;y+=rh+4;rh=0
    F[n]=[x,y,f.shape[1],f.shape[0]];P.append(f);x+=f.shape[1]+4;rh=max(rh,f.shape[0])
at=np.zeros((y+rh+2,W,4),np.uint8)
for (n,r),f in zip(F.items(),P):at[r[1]:r[1]+r[3],r[0]:r[0]+r[2]]=f
save('tmprops',at,86)
# 特效：黑底轉透明
a=rd('fx').astype(np.float32);m=np.maximum(a.max(2)-9,0);al=np.clip(m*2,0,255);rgb=np.where(al[...,None]>200,np.clip(a*1.15+10,0,255),np.clip(np.maximum(a/np.maximum(al[...,None],1)*255,a*1.15),0,255));o=np.dstack([rgb,al])
o[:256,:,3]*=np.clip((np.arange(256)-4)/54,0,1)[:,None]      # 光柱上緣淡出
for i in range(1,4):
    for ax in(0,1):
        s=[slice(None)]*2;s[ax]=slice(i*256-3,i*256+3);o[(s[0],s[1],3)]=0
Image.fromarray(cv2.cvtColor(np.clip(o,0,255).astype(np.uint8),cv2.COLOR_BGRA2RGBA)).save(OUT+'fxtemp.webp',quality=86,method=6)
s=rd('scene');save('sc_temple',cv2.resize(s,(720,1280),interpolation=cv2.INTER_AREA),82)
s=rd('port');h=s.shape[0]//2;C=[s[8:h-10,8:h-10],s[8:h-10,h+10:-8],s[h+10:-8,8:h-10],s[h+10:-8,h+10:-8]]
save('f_seraph',cv2.resize(C[0],(256,256),interpolation=cv2.INTER_AREA),88);save('f_fabio',cv2.resize(C[1],(256,256),interpolation=cv2.INTER_AREA),88)
save('b_temple',cv2.resize(C[2][90:390],(560,round(300*560/C[2].shape[1])),interpolation=cv2.INTER_AREA),78);save('n_temple',sq(C[2],128),80)
al=open(H0+'/align.py').read();A=OUT;out={};exec(al[al.index('def cells'):al.index('for k,v in M.items()')])
for k,v in META.items():
    if v.get('n'):do(k,OUT+k+'.webp',v['n'])
out={k:[max(-.04,min(.04,x)) for x in v] for k,v in out.items()}
open(ROOT+'/data/temple_meta.js','w').write('/* tools/build_garden.py 自動產生：第十三章的角色格子、物件圖集與對齊 */\nObject.assign(window.POF_PAINT_META,'+json.dumps(META,default=int)+');\nObject.assign(window.POF_ALIGN,'+json.dumps(out)+');\nconst ZT_M='+json.dumps(dict(w=W,h=at.shape[0],f=F),default=int)+';\n')
print({k:(v.get('w'),v.get('h'),v.get('n')) for k,v in META.items()},at.shape)
