"""光翼（v1.55）：黑底原圖 raw/lightwing.png（3×2）→ 亮度轉透明 → assets/paint/look_lw.webp、data/lightwing_meta.js
只留右半邊的兩倍鏡射，兩側完全對稱；流動、光束、光暈由 js/lightwing.js 即時畫"""
import sys,os,cv2,json,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
from build_rig import save
N=['lgold','lsoul','lvoid','lblood','laur','lmagma'];g=cv2.imread('/home/claude/work/raw/lightwing.png').astype(np.float32);H,W=g.shape[:2];O={}
for i,n in enumerate(N):
    r,c=divmod(i,3);s=g[r*H//2:(r+1)*H//2,c*W//3:(c+1)*W//3].copy();bg=np.median(s[:12].reshape(-1,3),0);s=np.clip(s-bg-5,0,255);a=s.max(2)
    for e in range(10):k=e/10;s[e]*=k;s[-1-e]*=k;s[:,e]*=k;s[:,-1-e]*=k      # 格線邊緣淡掉
    a=s.max(2);col=a.sum(0);m=W//6-30+int(np.argmin(cv2.GaussianBlur(col[W//6-30:W//6+30][None],(9,1),0)[0]));b=a>26;ys=np.where(b.any(1))[0];xs=np.where(b.any(0))[0];y0,y1=max(0,ys[0]-4),ys[-1]+5;h=min(max(m-xs[0],xs[-1]-m)+5,s.shape[1]-m)
    q=s[y0:y1,m:m+h];al=np.clip(q.max(2)*1.12,0,255);rgb=np.clip(q*255/np.maximum(al[...,None],1),0,255);o=np.dstack([rgb,al]).astype(np.uint8);o[al<5]=0;O['backx_'+n]=np.hstack([o[:,::-1],o]);print(n,m,O['backx_'+n].shape)
w=max(s.shape[1] for s in O.values());pos={};y=x=rh=0;WW=w*2+4
for k,s in O.items():
    if x+s.shape[1]>WW:x=0;y+=rh+3;rh=0
    pos[k]=[x,y,s.shape[1],s.shape[0]];x+=s.shape[1]+3;rh=max(rh,s.shape[0])
A=np.zeros((y+rh,WW,4),np.uint8)
for k,(x,y,w,h) in pos.items():A[y:y+h,x:x+w]=O[k]
save('look_lw',A);open(ROOT+'/data/lightwing_meta.js','w').write('/* tools/build_lightwing.py 自動產生 */\nconst LOOK_LW='+json.dumps(pos)+';\n');print(A.shape)
