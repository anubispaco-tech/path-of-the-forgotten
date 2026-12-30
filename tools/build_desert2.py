"""亡者沙漠與王之試煉的角色（Gemini 原圖）。用法：python3 tools/build_desert2.py <原圖資料夾>
原圖：boss_lastking、boss_scarabking、boss_sanddragon（3×2 格）、m14（4×3 格：胡狼、烈日祭司、墓穴守衛）、dface（三張頭像）"""
import sys,os,json,cv2,numpy as np
H0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H0);ROOT=os.path.dirname(H0);RAW=sys.argv[1];src=open(H0+'/build_paint.py').read()
from paint_cut import key,grid,bbox
from PIL import Image
OUT=ROOT+'/assets/paint/';META={};rd=lambda n:cv2.imread(f'{RAW}/{n}.png')
exec(src[src.index('def bleed'):src.index('for f in sorted(os.listdir(RAW))')])
_sv=save
def save(n,im,q=86):   # 沙漠角色沒有紫色：把去背殘留的洋紅壓回暖色
    if im.shape[2]==4 and 'tombking' not in n:f=im[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=(r>g)&(b>g*.92);f[...,0]=np.where(m,g*.9,b);im=im.copy();im[...,:3]=np.clip(f,0,255)
    _sv(n,im,q)
def edge(c,side=1):   # 特效碰到圖邊的格子，邊緣淡出
    x=np.where((c[...,3]>40).any(0))[0].max();f=np.clip((x-np.arange(c.shape[1]))/50,0,1);c[...,3]=(c[...,3]*f).astype(np.uint8)
for s,n in(('boss_lastking','tombking'),('boss_scarabking','scarabqueen'),('boss_sanddragon','sandwyrm')):
    g=grid(rd(s),3,2);c=g[0]+g[1]
    if n=='sandwyrm':edge(c[5])
    strip(n,c,360)
for n,r in zip(('jackal','sunseer','tombguard'),grid(rd('m14'),4,3)):strip(n,r,210)
f=rd('dface');W=f.shape[1];h=f.shape[0]
for i,n in enumerate(('tombking','scarabqueen','sandwyrm')):q=f[8:h-8,int(W*i/3)+10:int(W*(i+1)/3)-10];m=min(q.shape[:2]);x=(q.shape[1]-m)//2;save('f_'+n,cv2.resize(q[:m,x:x+m],(256,256),interpolation=cv2.INTER_AREA),88)
al=open(H0+'/align.py').read();A=OUT;out={};exec(al[al.index('def cells'):al.index('for k,v in M.items()')])
for k,v in META.items():do(k,OUT+k+'.webp',v['n'])
out={k:[max(-.03,min(.03,x)) for x in v] for k,v in out.items()}
open(ROOT+'/data/desert_chars.js','w').write('/* tools/build_desert2.py 自動產生：沙漠與王之試煉的角色格子與對齊 */\nObject.assign(window.POF_PAINT_META,'+json.dumps(META)+');\nObject.assign(window.POF_ALIGN,'+json.dumps(out)+');\n')
