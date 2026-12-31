"""首領拆件（樣品）：從 c_*.webp 第 1 格切零件，補上被擋住的部分 → lab/br_名稱.webp、lab/br_meta.js
層由後到前；fill＝被拿走後要補的範圍；座標是 c_* 單格像素"""
import cv2,numpy as np,json,os
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B={'warden':dict(
 parts={
 'cape':[(84,215),(128,190),(134,262),(118,300),(112,322),(100,362),(84,340)],
 'legL':[(104,284),(150,284),(150,400),(142,412),(82,412),(82,392),(104,376)],
 'legR':[(194,284),(236,284),(238,350),(244,366),(262,410),(250,424),(212,424),(210,376),(200,352)],
 'axe':[(0,100),(100,100),(96,162),(74,176),(74,226),(80,250),(84,300),(90,366),(96,384),(92,402),(68,402),(62,300),(58,226),(42,214),(38,232),(0,232)],
 'arm':[(46,226),(74,224),(88,208),(98,196),(126,196),(120,244),(106,262),(84,258),(68,264),(48,256)],
 'tab':[(140,262),(204,262),(204,350),(198,378),(182,372),(168,384),(150,362),(142,340)],
 'head':[(134,50),(210,50),(208,116),(208,146),(190,168),(163,176),(146,168),(136,136)],
 'shield':[(218,188),(262,188),(282,180),(312,170),(322,176),(330,300),(322,344),(304,376),(288,392),(262,378),(236,352),(224,318)]},
 order=['cape','legL','legR','axe','arm','body','tab','head','shield'],
 cut=['axe','arm','head','shield','legL','legR','cape'],
 keep=[[(98,280),(152,280),(152,312),(98,312)],[(194,280),(226,280),(226,312),(194,312)],[(96,186),(126,186),(118,206),(98,204)],[(128,186),(140,186),(140,300),(118,300)]],
 col=(24,20,20),
 fill=[[(140,100),(206,100),(204,166),(142,170)],[(212,176),(240,186),(240,320),(214,320)]]),
'wyrm':dict(
 parts={
 'wingF':[(196,90),(292,90),(300,150),(262,196),(236,200),(206,176)],
 'legFF':[(298,226),(346,226),(346,300),(352,340),(392,362),(392,388),(306,388),(306,330),(296,300)],
 'legB':[(136,226),(186,226),(190,300),(180,330),(182,388),(114,388),(114,346),(130,312),(134,280)],
 'tail':[(48,260),(60,250),(120,232),(150,226),(152,300),(140,318),(100,322),(100,330),(202,334),(206,364),(190,363),(172,353),(118,354),(104,364),(48,352)],
 'jaw':[(296,164),(318,160),(340,176),(360,196),(392,206),(392,248),(352,246),(334,214),(304,200),(292,182)],
 'head':[(250,36),(420,36),(408,186),(390,196),(362,200),(340,178),(330,158),(306,164),(294,196),(276,184),(268,140),(250,120)],
 'leg':[(222,246),(262,246),(268,276),(248,300),(256,350),(290,378),(290,406),(218,406),(214,340),(190,330),(188,288),(208,288)],
 'wing':[(36,60),(216,60),(216,120),(202,166),(236,190),(244,206),(236,224),(212,226),(196,216),(190,232),(170,212),(150,222),(140,244),(100,268),(36,262)]},
 order=['wingF','legFF','legB','tail','body','leg','jaw','head','wing'],
 cut=['wing','wingF','head','jaw','leg','legB','tail','legFF'],col=(30,52,78),
 keep=[[(152,222),(300,222),(300,296),(240,312),(196,300),(186,312),(150,306)],[(290,214),(350,214),(350,308),(290,322)],[(236,316),(292,316),(292,368),(250,368)]],
 fill=[[(196,176),(246,186),(246,226),(186,232)],[(262,130),(330,150),(330,222),(262,214)]],
 smoke=[(384,150),(440,150),(440,215),(386,215)])}
def poly(p,w,h,soft=.8):
    m=np.zeros((h*4,w*4),np.uint8);cv2.fillPoly(m,[np.int32(np.float32(p)*4)],255);m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;return cv2.GaussianBlur(m,(0,0),soft) if soft else m
M={}
for n,d in B.items():
    im=np.array(Image.open(f'{R}/assets/paint/c_{n}.webp').convert('RGBA')).astype(np.float32);w=im.shape[1]//6;h=im.shape[0];f=im[:,:w].copy()
    if 'smoke' in d:
        s=poly(d['smoke'],w,h,0);hs=cv2.cvtColor(f[...,:3].astype(np.uint8),cv2.COLOR_RGB2HSV);soft=(f[...,3]<235)|((hs[...,0]>118)&(hs[...,0]<165)&(hs[...,2]>120));kill=(s>.5)&soft;kill=cv2.dilate(kill.astype(np.uint8),np.ones((3,3)))>0;f[...,3][kill&(s>.5)]=0
    P={k:poly(v,w,h) for k,v in d['parts'].items()};L={}
    # 零件疊在前面的要從後面的零件扣掉（補色）
    cutm=np.zeros((h,w),np.float32)
    for k in d['cut']:cutm=np.maximum(cutm,P[k])
    for k in d['keep']:cutm*=1-poly(k,w,h)
    body=f.copy();fill=np.zeros((h,w),np.float32)
    for k in d['fill']:fill=np.maximum(fill,poly(k,w,h,1.2))
    hard=((cutm>.02)).astype(np.uint8);src=f[...,:3].astype(np.uint8).copy();src[f[...,3]<128]=0
    inp=cv2.inpaint(src,cv2.dilate(((hard>0)&(fill>.01)).astype(np.uint8),np.ones((3,3)))*255,5,cv2.INPAINT_TELEA).astype(np.float32)
    inp=cv2.GaussianBlur(inp,(0,0),1.6)*.3+np.float32(d['col'])*.7
    c=cutm[...,None];body[...,:3]=f[...,:3]*(1-c)+inp*c;body[...,3]=f[...,3]*(1-cutm)+255*cutm*fill*(cv2.GaussianBlur(f[...,3],(0,0),2)/255>.5);L['body']=body
    ord_=d['order']
    for k in d['parts']:
        q=f.copy();m=P[k].copy()
        for o in ord_[ord_.index(k)+1:]:
            if o in P and o in d['cut'] and k in('legB','legFF','legR','wingF','cape'):   # 被前面零件蓋住的像素不要重複帶走
                ov=cv2.GaussianBlur((P[o]>.5).astype(np.float32),(0,0),.8)*1.0;m=m*(1-np.clip(ov,0,1)) if (k,o)!=('legB','tail') else m*(1-np.clip(ov,0,1))
        if k in('cape','legB'):   # 前面的零件會動，露出來的地方補暗色
            z,cl=([(112,208),(128,200),(130,264),(114,264),(108,240)],(46,38,52)) if k=='cape' else ([(130,316),(168,316),(172,354),(126,354)],(92,88,104));g=np.clip(poly(z,w,h)-m,0,1);e=g>.01;q[e,:3]=np.float32(cl);q[e,3]=255;m=np.maximum(m,g)
        if k=='axe':              # 手掌蓋住的斧柄：用下面的斧柄補
            for y in range(224,263):
                y2=266+(y-224)%30;sh=int(round((y2-y)*.125));q[y,40:96]=0;q[y,48:92]=f[y2,48+sh:92+sh]
        q[...,3]*=m;n8,lb,st,_=cv2.connectedComponentsWithStats((q[...,3]>8).astype(np.uint8));big=st[1:,4].max()
        for i in range(1,n8):
            if st[i,4]<max(120,big*.02):q[lb==i]=0
        L[k]=q
    a=(L['body'][...,3]>8).astype(np.uint8);n8,lb,st,_=cv2.connectedComponentsWithStats(a)
    for i in range(1,n8):
        if st[i,4]<400:L['body'][lb==i]=0
    # 排進一張圖
    X=Y=rh=0;AW=1024;items=[];meta={}
    for k in ord_:
        a=L[k][...,3]>4;ys,xs=np.where(a);x0,x1,y0,y1=max(0,xs.min()-2),min(w,xs.max()+3),max(0,ys.min()-2),min(h,ys.max()+3);items.append((k,x0,y0,x1-x0,y1-y0))
    for it in sorted(items,key=lambda i:-i[4]):
        k,x0,y0,cw,ch=it
        if X+cw>AW:X=0;Y+=rh+2;rh=0
        meta[k]=[int(v) for v in(x0,y0,cw,ch,X,Y)];X+=cw+2;rh=max(rh,ch)
    AH=Y+rh;A=np.zeros((AH,AW,4),np.uint8)
    for k,(x0,y0,cw,ch,X,Y) in meta.items():A[Y:Y+ch,X:X+cw]=np.clip(L[k][y0:y0+ch,x0:x0+cw],0,255)
    Image.fromarray(A).save(f'{R}/lab/br_{n}.webp',quality=92,method=6,exact=True);M[n]=dict(w=w,h=h,aw=AW,ah=AH,order=ord_,p=meta)
    # 檢查圖：拆開平鋪 + 只有身體
    o=Image.new('RGB',(AW+w+20,max(AH,h)),(120,128,134));g=Image.fromarray(A);o.paste(g,(0,0),g);b=Image.fromarray(np.clip(L['body'],0,255).astype(np.uint8));o.paste(b,(AW+10,0),b);o.save(f'/tmp/br_{n}.png');print(n,AW,AH)
open(f'{R}/lab/br_meta.js','w').write('/* tools/build_brig.py 產生 */\nconst BR_M='+json.dumps(M,default=int)+';\n')
