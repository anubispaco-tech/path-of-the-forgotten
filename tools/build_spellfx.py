"""小怪法術圖集：fxspell.webp（2048×1024）。用法：python3 tools/build_spellfx.py <原圖資料夾>
左半：sp1 四列各四格（冰刺、熔岩、落雷、魂火）；右上 768：sp3 九個俯視法陣（每格 256）；其餘：sp2 八種法球（每個 256×128）"""
import sys,os,cv2,numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));RAW=sys.argv[1]
def cut(p,gain=2.0):
    a=cv2.imread(p).astype(np.float32);m=np.maximum(a.max(2)-8,0);al=np.clip(m*gain,0,255)
    rgb=np.clip(a*255/np.maximum(al[...,None],1),0,255);rgb=np.where(al[...,None]>200,np.clip(a*1.15,0,255),np.maximum(rgb*.96,a));return np.dstack([rgb,al])
def rs(f,w,h):
    f=f.copy();f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA);f[...,:3]=np.where(f[...,3:]>0,f[...,:3]*255/np.maximum(f[...,3:],1),0);return f
def fade(c,n):   # 每格邊緣淡掉
    h,w=c.shape[:2];yy,xx=np.mgrid[0:h,0:w];d=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy));c[...,3]*=np.clip((d-1)/n,0,1);return c
O=np.zeros((1024,2048,4),np.float32);A=cut(RAW+'/sp1.png')
for r in range(4):
    for c in range(4):O[r*256:r*256+256,c*256:c*256+256]=fade(A[r*256:r*256+256,c*256:c*256+256].copy(),10)
B=cut(RAW+'/sp3.png',1.8);s=1024/3
for i in range(9):
    r,c=divmod(i,3);q=B[round(r*s):round(r*s+s),round(c*s):round(c*s+s)];al=q[...,3]>60;ys,xs=np.where(al)
    x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();e=int(max(x1-x0,y1-y0)/2)+6;cx,cy=(x0+x1)//2,(y0+y1)//2   # 對準圓心
    p=np.pad(q,((60,60),(60,60),(0,0)));q=p[cy+60-e:cy+60+e,cx+60-e:cx+60+e];O[r*256:r*256+256,1024+c*256:1280+c*256]=fade(rs(q,256,256),4)
C=cut(RAW+'/sp2.png')
for i in range(8):
    r,c=divmod(i,2);q=fade(rs(C[r*256:r*256+256,c*512:c*512+512],256,128),4);x,y=(1792,i*128) if i<6 else (1024+(i-6)*256,768);O[y:y+128,x:x+256]=q
O=np.clip(O,0,255).astype(np.uint8);im=Image.fromarray(cv2.cvtColor(O,cv2.COLOR_BGRA2RGBA));im.save(R+'/assets/paint/fxspell.webp',quality=74,method=6)
b=Image.new('RGB',im.size,(70,62,58));b.paste(im,(0,0),im);b.save('/home/claude/work/spell.png');print(os.path.getsize(R+'/assets/paint/fxspell.webp')//1024,'KB')
