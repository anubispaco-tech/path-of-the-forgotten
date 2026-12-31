"""首領彈丸、炸彈、爆炸、孢子、毒液圖集：fxboss.webp（1024×1536）。用法：python3 tools/build_bossfx.py <原圖資料夾>
bb1 十二種彈丸（4 欄 3 列，每格 256×192）；bb2 第 1、3、4 列（爆炸、孢子、毒液，每格 256）；bb3 炸彈與火藥桶"""
import sys,os,cv2,numpy as np
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);R=os.path.dirname(H);RAW=sys.argv[1];sys.argv=[sys.argv[0],RAW]
from PIL import Image
from paint_cut import grid,bbox
src=open(H+'/build_spellfx.py').read().split('O=np.zeros')[0];exec(src)
O=np.zeros((1536,1024,4),np.float32);A=cv2.imread(RAW+'/bb1.png');A=cut(RAW+'/bb1.png',2.3);w=1024/3
for i in range(12):
    r,c=divmod(i,3);q=fade(A[r*256:r*256+256,round(c*w):round(c*w)+341].copy(),6);y,x=divmod(i,4);k=1.5 if i in(0,5,6,11) else 1;q[...,3]=np.clip(q[...,3]*k*1.0,0,255);q[...,:3]=np.clip(q[...,:3]*(1.25 if k>1 else 1),0,255);O[y*192:y*192+192,x*256:x*256+256]=rs(q,256,192)
B=cut(RAW+'/bb2.png',2.2)
for j,r in enumerate((0,2,3)):
    for c in range(4):O[576+j*256:832+j*256,c*256:c*256+256]=fade(B[r*256:r*256+256,c*256:c*256+256].copy(),8)
for i,f in enumerate(grid(cv2.imread(RAW+'/bb3.png'),2,1)[0]):
    f=f.astype(np.float32);b,g,rr=f[...,0],f[...,1],f[...,2];q=(rr>g*1.15)&(b>g*1.15)&(np.minimum(rr,b)>50);f[...,0]=np.where(q,g,b);f[...,2]=np.where(q&(b>rr*.8),g,rr);f[...,1]=np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])*1.02);x0,y0,x1,y1=bbox(f[...,3]);f=f[y0:y1,x0:x1];h=184;W=min(250,round(f.shape[1]*h/f.shape[0]));O[1346:1346+h,i*256+(256-W)//2:i*256+(256-W)//2+W]=rs(f,W,h)
O=np.clip(O,0,255).astype(np.uint8);im=Image.fromarray(cv2.cvtColor(O,cv2.COLOR_BGRA2RGBA));im.save(R+'/assets/paint/fxboss.webp',quality=78,method=6)
b=Image.new('RGB',im.size,(80,74,70));b.paste(im,(0,0),im);b.save('/home/claude/work/spell.png');print(os.path.getsize(R+'/assets/paint/fxboss.webp')//1024,'KB')
