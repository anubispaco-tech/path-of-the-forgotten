"""羊年造型（羊角 4 款、羊王鐮刀、紅披風）→ assets/paint/look_goat.webp、data/goatlook_meta.js。用法：python3 tools/build_goatlook.py <原圖資料夾>"""
import sys,os,cv2,json,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
from paint_cut import key,bbox
from build_rig import save
from build_look import fit
R=sys.argv[1]+'/'
def cut(c):
    b=bbox(c[...,3],20);return c[b[1]:b[3],b[0]:b[2]],b
O={};Q={}
H=key(cv2.imread(R+'horns.png'))
# 名稱：(格子, 頭圈左右, 頭圈下緣起點)；頭圈後半圈要擦掉，否則會像眼鏡橫在臉上
for n,(x0,y0,x1,y1),(a,b),yb in(('bone',(0,60,512,450),(163,349),272),('obs',(512,40,1024,470),(675,861),360),('lava',(0,600,512,920),(163,349),785),('gold',(512,600,1024,1000),(682,856),775)):
    for x in range(a,b):
        col=H[yb:y1,x,3];g=np.where(col<90)[0]
        if len(g):
            hole=g[0];after=np.where(col[hole:]>=90)[0]
            if n=='gold' and (x<697 or x>842):continue
            col[hole:min(len(col),hole+75)]=0
    s,bb=cut(H[y0:y1,x0:x1]);k=420/s.shape[1];Q[n]=dict(band=(b-a)*k,cx=((a+b)/2-x0-bb[0])*k);O['f_h_'+n]=fit(s,w=420)
G=key(cv2.imread(R+'gear2.png'));n,L,st,ct=cv2.connectedComponentsWithStats((G[...,3]>60).astype(np.uint8))
def side(f):q=G.copy();m=np.isin(L,[i for i in range(1,n) if f(ct[i][0])]);q[...,3]*=cv2.dilate(m.astype(np.uint8),np.ones((3,3)));return cut(q)[0]
sl=side(lambda x:x<470);cp=side(lambda x:x>=470);cb=cut(key(cv2.imread(R+'capeb.png')))[0]
O['backg_ramb']=fit(cb,h=420)
O['w_x_goat']=fit(sl,h=420);O['backg_ram']=fit(cp,h=420)
W=1100;x=y=rh=0;pos={}
for k,s in O.items():
    if x+s.shape[1]+3>W:x=0;y+=rh+3;rh=0
    pos[k]=[x,y,s.shape[1],s.shape[0]];x+=s.shape[1]+3;rh=max(rh,s.shape[0])
A=np.zeros((y+rh,W,4),np.uint8)
for k,(x,y,w,h) in pos.items():A[y:y+h,x:x+w]=O[k]
save('look_goat',A);open(ROOT+'/data/goatlook_meta.js','w').write('/* tools/build_goatlook.py 自動產生 */\nconst LOOK_G='+json.dumps(pos)+';\n');print(A.shape,pos,Q)
