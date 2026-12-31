"""第十一章「淹沒的王都」素材（Gemini 原圖）。用法：python3 tools/build_drown.py <原圖資料夾>
原圖：floor、wall、walls（斷牆 6 件）、props（12 件）、mob1（盾衛、弓手）、mob3（法師、祭司）、mob2（水母、海鰻、巨人、河豚）、queen（3×2）、scene（9:16）、port（2×2）"""
import sys,os,json,re,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);ROOT=os.path.dirname(H0);RAW=sys.argv[1];src=open(H0+'/build_paint.py').read()
from paint_cut import key,grid,bbox
from PIL import Image
OUT=ROOT+'/assets/paint/';META={};rd=lambda n:cv2.imread(f'{RAW}/{n}.png')
exec(src[src.index('def bleed'):src.index('for f in sorted(os.listdir(RAW))')])
for n in('seamless','level','calm','sq'):
    m=re.search(r'^def '+n+r'\(.*?(?=^\S)',src,re.S|re.M);exec(m.group(0))
_sv=save
def save(n,im,q=86):   # 整章沒有紫色與粉紅：把去背殘留的洋紅壓掉
    if im.shape[2]==4:
        f=im[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=(r>g*1.12)&(b>g*1.12)&(np.minimum(r,b)>40);t=np.minimum(np.minimum(r,b),g*1.05);im=im.copy();f[...,0]=np.where(m,np.maximum(t,g),b);f[...,2]=np.where(m,t,r);im[...,:3]=np.clip(f,0,255)
    _sv(n,im,q)
# 角色
a=grid(rd('mob1'),4,4);c=grid(rd('mob3'),4,2);d=grid(rd('mob2'),4,4)
for n,r in(('tshield',a[0]),('tarcher',a[1]),('tmage',c[0]),('tpriest',c[1]),('tjelly',d[0]),('teel',d[1]),('tanchor',d[2]),('tpuffer',d[3])):strip(n,r,210)
g=grid(rd('queen'),3,2);strip('drownqueen',g[0]+g[1],360)
# 地板、城牆
save('floor_drown',calm(level(seamless(rd('floor')),82),.72),80)
k=key(rd('wall'));p=(k[...,3]>60).mean(1);ys=np.where(p>.5)[0];top=ys.min();
while top>0 and p[top-1]>.02:top-=1
w=k[top:ys.max()-2];X=np.where((w[-60:,:,3]>200).mean(0)>.5)[0];w=w[:,X.min():X.max()+1];w=cv2.resize(w,(1536,round(w.shape[0]*1536/w.shape[1])),interpolation=cv2.INTER_AREA);save('wall_drown',w,84);META['wall_drown']=dict(w=1536,h=w.shape[0])
q=w[:,40:552];save('side_drown',cv2.resize(q,(512,512),interpolation=cv2.INTER_AREA),80);META['side_drown']=dict(w=512,h=w.shape[0])
# 物件圖集：12 件＋斷牆 6 件
def blobs(im,mn=2500):
    k=key(im);n,l,s,_=cv2.connectedComponentsWithStats((k[...,3]>60).astype(np.uint8));B=[s[i] for i in range(1,n) if s[i,4]>mn];B.sort(key=lambda b:(round((b[1]+b[3])/im.shape[0]*3),b[0]));return k,B
items=[]
for r,ids in zip(grid(rd('props'),4,3),('kcol kstat ksarc kclam','kcoral kboat kbraz kweed','kchest kbell kban kvent')):
    for c,n in zip(r,ids.split()):b=bbox(c[...,3]);items.append((n,c[b[1]:b[3],b[0]:b[2]],230))
k,B=blobs(rd('walls'));print('斷牆',[tuple(b[:4]) for b in B])
for b,n in zip(B,'kw5 kw3 kw1 kb1 kb2 kb3'.split()):items.append((n,k[max(0,b[1]-1):b[1]+b[3]+1,max(0,b[0]-1):b[0]+b[2]+1],236))
F={};W=1280;x=y=2;rh=0;P=[]
for n,c,H in sorted(items,key=lambda t:-t[2]):
    s=H/c.shape[0];f=c.astype(np.float32);f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);f[...,:3]=np.where(f[...,3:]>0,f[...,:3]*255/np.maximum(f[...,3:],1),0);f=np.clip(f,0,255).astype(np.uint8)
    if x+f.shape[1]+4>W:x=2;y+=rh+4;rh=0
    F[n]=[x,y,f.shape[1],f.shape[0]];P.append(f);x+=f.shape[1]+4;rh=max(rh,f.shape[0])
at=np.zeros((y+rh+2,W,4),np.uint8)
for (n,r),f in zip(F.items(),P):at[r[1]:r[1]+r[3],r[0]:r[0]+r[2]]=f
save('dkprops',at,86)
# 場景、頭像、橫幅、地圖圖示
s=rd('scene');save('sc_drown',cv2.resize(s,(720,1280),interpolation=cv2.INTER_AREA),82)
s=rd('port');h=s.shape[0]//2;C=[s[8:h-8,8:h-8],s[8:h-8,h+8:-8],s[h+8:-8,8:h-8],s[h+8:-8,h+8:-8]]
save('f_drownqueen',cv2.resize(C[0],(256,256),interpolation=cv2.INTER_AREA),88);save('f_osric',cv2.resize(C[1],(256,256),interpolation=cv2.INTER_AREA),88)
save('b_drown',cv2.resize(C[2][120:120+300],(560,round(300*560/C[2].shape[1])),interpolation=cv2.INTER_AREA),78);save('n_drown',sq(C[2],128),80);save('i_trident',cv2.resize(C[3],(128,128),interpolation=cv2.INTER_AREA),84)
al=open(H0+'/align.py').read();A=OUT;out={};exec(al[al.index('def cells'):al.index('for k,v in M.items()')])
for k,v in META.items():
    if v.get('n'):do(k,OUT+k+'.webp',v['n'])
out={k:[max(-.04,min(.04,x)) for x in v] for k,v in out.items()}
open(ROOT+'/data/drown_meta.js','w').write('/* tools/build_drown.py 自動產生：第十一章的角色格子、物件圖集與對齊 */\nObject.assign(window.POF_PAINT_META,'+json.dumps(META,default=int)+');\nObject.assign(window.POF_ALIGN,'+json.dumps(out)+');\nconst DK_M='+json.dumps(dict(w=W,h=at.shape[0],f=F),default=int)+';\n')
