"""熔岩火山的 Gemini 原圖 → 怪物、首領、物件、地面、頭像。用法：python3 tools/build_volcano.py <原圖資料夾>
原圖打包在 J:\\claude Code\\Gemini\\pof_pack_vm12、vm13、vb1、vb2、vp、vf、vface.bin"""
import sys,os,json,re,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);ROOT=os.path.dirname(H0);RAW=sys.argv[1];src=open(H0+'/build_paint.py').read()
from paint_cut import key,grid,bbox
from PIL import Image
OUT=ROOT+'/assets/paint/';META={};rd=lambda n:cv2.imread(f'{RAW}/{n}.png')
exec(src[src.index('def bleed'):src.index('for f in sorted(os.listdir(RAW))')]);exec(src[src.index('def seamless'):src.index('def cool(t)')])
def warm(im):
    """黑煙透出洋紅底留下的紫、綠殘色，壓回炭灰"""
    f=im[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];b=np.minimum(b,np.maximum(g,r*.22)+8);g=np.minimum(g,np.maximum(r,b)*1.0);r2=np.where(f[...,0]>g+9,np.minimum(r,g*1.9+14),r);o=im.copy();o[...,:3]=np.clip(np.dstack([b,g,r2]),0,255);return o
_sv=save
def save(n,im,q=86):_sv(n,warm(im) if im.shape[2]==4 else im,q)
for s,ids in dict(m12=['ashskel','lavahound','ashbat','magslime'],m13=['firecult','lavaimp','obsknight','maggolem']).items():
    for i,r in zip(ids,grid(rd(s),4,4)):strip(i,r,210)
for b in('magmaking','salamander'):
    g=grid(rd('boss_'+b),3,2);c=g[0]+g[1]
    if b=='salamander':   # 吐火那格的火焰碰到圖邊，右側淡出
        q=c[4];x=np.where((q[...,3]>40).any(0))[0].max();f=np.clip((x-np.arange(q.shape[1]))/46,0,1);q[...,3]=(q[...,3]*f).astype(np.uint8)
    strip(b,c,360)
save('floor_volcano',calm(level(seamless(rd('vfloor')),78),.8),80)
f=rd('vface');W=f.shape[1];h=f.shape[0]
for i,n in enumerate(('magmaking','salamander')):q=f[int(h*.03):int(h*.97),int(W*(i*.5+.015)):int(W*(i*.5+.485))];m=min(q.shape[:2]);x=(q.shape[1]-m)//2;save('f_'+n,cv2.resize(q[:m,x:x+m],(256,256),interpolation=cv2.INTER_AREA),86)
N='basalt vspire burnt obsid vent lavarock skulls vribs varch vbraz vstatue vsword'.split();HG=dict(basalt=3.4,vspire=5.4,burnt=5.2,obsid=3.2,vent=2.7,lavarock=2.7,skulls=1.9,vribs=2.9,varch=5.4,vbraz=3.1,vstatue=4.6,vsword=3.4);B=dict(vent=.3,lavarock=.3,skulls=.34,vribs=.34,basalt=.24,obsid=.22)
it=[]
for n,c in zip(N,[c for r in grid(rd('vprops'),4,3) for c in r]):
    b=bbox(c[...,3]);c=c[b[1]:b[3],b[0]:b[2]];k=min(HG[n]*62/c.shape[0],1.35);it.append((n,cv2.resize(c,(round(c.shape[1]*k),round(c.shape[0]*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)))
it.sort(key=lambda t:-t[1].shape[0]);W=1280;x=y=2;rh=0;F={}
for n,c in it:
    if x+c.shape[1]+4>W:x=2;y+=rh+4;rh=0
    F[n]=[x,y,c.shape[1],c.shape[0]];x+=c.shape[1]+4;rh=max(rh,c.shape[0])
at=np.zeros((y+rh+2,W,4),np.uint8)
for n,c in it:x,y,w,h=F[n];at[y:y+h,x:x+w]=c
save('vprops',at,88)
al=open(H0+'/align.py').read();A=OUT;out={};exec(al[al.index('def cells'):al.index('for k,v in M.items()')])
for k,v in META.items():do(k,OUT+k+'.webp',v['n'])
open(ROOT+'/data/volcano_meta.js','w').write('/* tools/build_volcano.py 自動產生：火山物件（f 位置、b 底部比例、h 世界高度）、角色格子與對齊 */\nconst VO_M='+json.dumps(dict(w=W,h2=at.shape[0],f=F,b={n:B.get(n,.16) for n in N},h=HG))+';\nObject.assign(window.POF_PAINT_META,'+json.dumps(META)+');\nObject.assign(window.POF_ALIGN,'+json.dumps(out)+');\n');print(META,at.shape)

# 岩漿池：雜訊邊緣、暗色硬殼、亮黃核心
S=384;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/S*2-1;rng=np.random.default_rng(5)
def ns(k,seed):
    n=np.random.default_rng(seed).random((k,k),np.float32);n=np.vstack([np.hstack([n,n[:,:1]]),np.hstack([n[:1],n[:1,:1]])]);return cv2.resize(n,(S,S),interpolation=cv2.INTER_CUBIC)
nz=ns(6,1)*.5+ns(13,2)*.3+ns(28,3)*.2;d=np.sqrt(xx**2+yy**2)+(nz-.5)*.42;al=np.clip((.86-d)/.05,0,1);rim=np.clip((d-.62)/.16,0,1);cr=np.abs(ns(9,4)*.6+ns(20,6)*.4-.5);cell=np.clip(1-cr/.10,0,1);heat=np.clip((1-rim)*(.42+.75*cell)+(nz-.5)*.35,0,1)[...,None]
cd=lambda *c:np.array(c,np.float32);col=np.where(heat<.45,cd(20,14,26)+(cd(18,70,226)-cd(20,14,26))*heat/.45,cd(18,70,226)+(cd(120,226,255)-cd(18,70,226))*(heat-.45)/.55)
_sv('lavapool',np.dstack([np.clip(col,0,255),al*255]).astype(np.uint8),88)
# 四把專屬武器的火山版：有顏色的地方轉成熔岩橘
sys.path.insert(0,H0);en=open(ROOT+'/data/en_meta.js').read();J=json.loads(re.search(r'const DOLL_EN=(\{.*?\});',en)[1]);J={k:v for k,v in J.items() if k[0]=='w'};im=cv2.cvtColor(np.array(Image.open(OUT+'doll_en2.webp').convert('RGBA')),cv2.COLOR_RGBA2BGRA);H,W=im.shape[:2]
hv=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);cs=np.clip((hv[...,1]-55)/50,0,1);L=hv[...,2]/255;nw=np.where(L[...,None]<.55,cd(16,10,22)+(cd(20,64,214)-cd(16,10,22))*L[...,None]/.55,cd(20,64,214)+(cd(130,228,255)-cd(20,64,214))*(L[...,None]-.55)/.45);dk=im[...,:3]*np.array([.62,.6,.68]);v=im.copy();v[...,:3]=np.clip(dk*(1-cs[...,None])+nw*cs[...,None],0,255)
_sv('doll_en3',np.vstack([im,v]),92)
for k in list(J):J['v'+k[1:]]=[J[k][0],J[k][1]+H,J[k][2],J[k][3]]
open(ROOT+'/data/en_meta.js','w').write(re.sub(r'const DOLL_EN=\{.*?\};','const DOLL_EN='+json.dumps(J)+';',en))
