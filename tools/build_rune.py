"""符石：python3 tools/build_rune.py <原圖> → i_ru_{atk,def,ele,arc}{1-5}.webp（原圖 5 欄品質 × 4 列類別，洋紅底）"""
import sys,numpy as np,cv2
from PIL import Image
g=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
m=np.minimum(g[...,0],g[...,2])-g[...,1];a=1-np.clip((m-50)/140,0,1);al=a[...,None]
c=np.clip((g-(1-al)*np.array([255,0,255]))/np.maximum(al,.05),0,255);sp=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,255)
near=cv2.dilate((a<.6).astype(np.uint8),np.ones((9,9)))>0;c[...,0]-=sp*near*.9;c[...,2]-=sp*near*.9
im=np.dstack([c,a*255]).clip(0,255).astype(np.uint8);im[a<.08]=0
n,lab,st,ce=cv2.connectedComponentsWithStats((a>.4).astype(np.uint8),connectivity=8)
big=sorted(range(1,n),key=lambda k:-st[k][4])[:20];big.sort(key=lambda k:ce[k][1]);S=Image.new('RGB',(720,580),(28,34,32));print(im.shape,[int(st[k][4]) for k in big][:20])
for j,s in enumerate(('atk','def','ele','arc')):
    for i,k in enumerate(sorted(big[j*5:j*5+5],key=lambda k:ce[k][0])):
        x,y,w,h,_=st[k];r=max(w,h)//2+3;cx,cy=x+w//2,y+h//2;P=np.pad(im,((40,40),(40,40),(0,0)));q=Image.fromarray(P[cy-r+40:cy+r+40,cx-r+40:cx+r+40]).resize((120,120),Image.LANCZOS)
        if not i:                                  # 碎裂階幾乎沒有光，補一點類別色
            Q=np.asarray(q).astype(np.float32);l=Q[...,:3].mean(-1);yy,xx=np.mgrid[0:120,0:120];k=np.clip((112-l)/70,0,1)*np.exp(-(((xx-60)**2+(yy-60)**2)/(2*24**2)))*(Q[...,3]/255);k=k[...,None]*(.5 if s in('atk','ele') else .95);C=np.array({"atk":(255,96,50),"ele":(70,190,255),"arc":(255,190,60),"def":(70,235,120)}[s]);Q[...,:3]=Q[...,:3]*(1-k)+C*k*.85;q=Image.fromarray(Q.clip(0,255).astype(np.uint8))
        q.save(f'assets/paint/i_ru_{s}{i+1}.webp',quality=88,method=6);S.paste(q,(i*140+10,j*140+10),q)
S.save('/tmp/ru.png')
