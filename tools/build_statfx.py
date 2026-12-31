"""震地、怪物狀態、無邊際首領彈丸圖集：fxstat.webp（1024×1536）。用法：python3 tools/build_statfx.py <原圖資料夾>
上半 st1 四列各四格：震地、燃燒、中毒、冰封；下面 st2：熔岩王、火蜥蜴、聖甲蟲、沙刃（1024 起，256×192）、法老骷髏（0,1216）、地裂坑（256,1216，256×256）"""
import sys,os
H=os.path.dirname(os.path.abspath(__file__));RAW=sys.argv[1]
exec(open(H+'/build_spellfx.py').read().split('O=np.zeros')[0])
O=np.zeros((1536,1024,4),np.float32);A=cut(RAW+'/st1.png',2.0)
for r in range(4):
    for c in range(4):O[r*256:r*256+256,c*256:c*256+256]=fade(A[r*256:r*256+256,c*256:c*256+256].copy(),8)
yy,xx=np.mgrid[0:256,0:256]   # 冰殼中間透明，看得到裡面的怪
for c in(1,2):O[768:1024,c*256:c*256+256,3]*=1-.78*np.clip(1.5-1.5*np.sqrt(((xx-128)/62)**2+((yy-150)/86)**2),0,1)
B=cut(RAW+'/st2.png',2.2);w=1024/3
for i in range(5):
    r,c=divmod(i,3);q=B[r*512+(170 if r==0 else 120):r*512+(426 if r==0 else 376),round(c*w):round(c*w)+341].copy();x,y=(i*256,1024) if i<4 else (0,1216);O[y:y+192,x:x+256]=rs(fade(q,10),256,192)
C=cut(RAW+'/st2.png',2.6)[584:888,704:1008].copy();O[1216:1472,256:512]=rs(fade(C,6),256,256)
O=np.clip(O,0,255).astype(np.uint8);im=Image.fromarray(cv2.cvtColor(O,cv2.COLOR_BGRA2RGBA));im.save(R+'/assets/paint/fxstat.webp',quality=78,method=6)
b=Image.new('RGB',im.size,(80,74,70));b.paste(im,(0,0),im);b.save('/home/claude/work/spell.png');print(os.path.getsize(R+'/assets/paint/fxstat.webp')//1024,'KB')
