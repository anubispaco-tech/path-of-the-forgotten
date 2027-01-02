"""主角拆件：8 套護甲（正面、背面）切成頭／身體／兩手／領肩＋腿，輸出 assets/paint/rig_*.webp 與 data/rig_meta.js
座標：身高 340、頭中心 x=300、頭頂 y=60、腳底 y=400"""
import sys,cv2,numpy as np,json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
import doll
RAW='/home/claude/work/raw/';W,H=600,440
def norm(c):
    b=doll.bbox(c[...,3]);h=b[3]-b[1];a=c[...,3]>90;top=a[b[1]+int(h*.08):b[1]+int(h*.24)];xs=np.where(top.any(0))[0];run=np.split(xs,np.where(np.diff(xs)>3)[0]+1);run=max(run,key=len);hx=(run[0]+run[-1])/2
    k=340/h;p=c.astype(np.float32);p[...,:3]*=p[...,3:]/255
    if k<.9:p=cv2.GaussianBlur(p,(0,0),.32/k)
    return cv2.warpAffine(p,np.float32([[k,0,300-hx*k],[0,k,60-b[1]*k]]),(W,H),flags=cv2.INTER_LINEAR)
def mask(L,soft=.7):
    m=np.zeros((H*4,W*4),np.uint8);cv2.fillPoly(m,[np.round(np.array(L,np.float32)*4).astype(np.int32)],255);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    return cv2.GaussianBlur(m,(0,0),soft) if soft else m
SL=(5,6,7)    # 無袖（護手）的護甲
HEAD_F=[(238,50),(362,50),(362,120),(353,150),(344,160),(332,166),(327,180),(315,193),(306,198),(268,198),(262,182),(259,166),(246,154),(240,120)]
HEAD_B=[(238,50),(364,50),(364,130),(354,150),(347,188),(328,188),(318,170),(304,159),(272,158),(254,154),(240,128)]
def armw_f(i):
    if i in SL:return [(182,204),(220,204),(226,214),(247,221),(253,232),(251,250),(238,256),(224,250),(214,247),(182,247)]
    if i==3:return [(182,204),(220,204),(226,213),(250,212),(256,228),(254,250),(232,252),(214,246),(182,247)]
    if i==2:return [(182,204),(220,204),(228,212),(250,212),(256,228),(253,250),(248,262),(230,268),(214,266),(212,247),(182,247)]
    return [(182,204),(220,204),(228,212),(250,211),(257,226),(255,250),(246,268),(236,282),(212,276),(212,247),(182,247)]
def armf_f(i):
    if i in SL:return [(346,214),(362,214),(376,240),(381,250),(379,300),(366,320),(352,320),(341,303),(343,280),(350,262),(349,244),(343,228)]
    if i==3:return [(338,214),(362,212),(374,240),(377,262),(376,305),(364,320),(350,318),(341,300),(343,280),(347,262),(342,240)]
    return [(340,214),(362,212),(376,240),(388,276),(379,284),(379,304),(366,320),(350,318),(341,303),(342,282),(346,268),(341,240)]
def armw_b(i):
    if i in SL:return [(338,218),(352,218),(366,232),(384,206),(414,206),(416,246),(388,252),(374,262),(352,254),(341,240)]
    if i==3:return [(334,212),(352,214),(370,228),(384,206),(414,206),(416,246),(386,252),(360,258),(338,250),(331,232)]
    return [(334,212),(352,214),(370,226),(384,206),(414,206),(416,246),(388,250),(386,272),(378,284),(366,282),(343,262),(330,246)]
def armf_b(i):
    if i in SL:return [(238,216),(252,216),(256,232),(249,256),(253,280),(252,306),(234,314),(216,304),(215,250),(226,232)]
    return [(236,212),(252,212),(257,230),(254,252),(250,272),(251,296),(242,314),(218,306),(215,268),(222,236)]
def collar_f(i):
    b={0:[(384,212),(362,214),(350,226),(330,232),(256,232),(240,212)],1:[(384,216),(362,232),(340,234),(256,232),(238,212)]}.get(i,[(388,206),(374,218),(352,222),(342,214),(330,206),(266,206),(256,216),(240,216),(232,204)])
    return [(232,176),(262,164),(330,150),(384,150)]+b
def collar_b(i):
    b={0:[(362,206),(346,220),(320,232),(270,232),(244,220),(230,210)],1:[(360,206),(346,226),(320,236),(270,232),(244,220),(228,206)]}.get(i,[(372,200),(362,220),(346,224),(334,212),(262,212),(252,218),(232,222),(224,204)])
    return [(222,160),(262,158),(330,158),(376,170)]+b
def hem(cols,y,side):      # 裙襬下的腿：鋸齒狀切掉
    P=[]
    for a,b in cols:
        n=max(3,int((b-a)/7));top=[(a+(b-a)*k/n,y+(5 if k%2 else -3)) for k in range(n+1)];P.append(top+[(b,430),(a,430)])
    return P
def rgbof(p):a=np.maximum(p[...,3:],1);return np.clip(p[...,:3]*255/a,0,255).astype(np.uint8)
def put(p,m,col):          # 以 m（0–1）蓋上顏色（BGR 0–255）
    c=np.dstack([np.asarray(col,np.float32)*np.ones((H,W,3),np.float32),np.full((H,W),255,np.float32)]);return p*(1-m[...,None])+c*m[...,None]
def fixmag(p):             # 手指縫裡沒去乾淨的洋紅
    f=rgbof(p).astype(np.int16);m=((np.minimum(f[...,0],f[...,2])-f[...,1])>26)&(p[...,3]>20);p=p.copy();g=f[...,1:2]*.7;q=np.dstack([g+14,g+6,g+12])*(p[...,3:]/255);p[m,:3]=q[m];return p
PALE=False      # 白色長袍：不找骨頭，否則整片裙子會被當成腿骨塗黑
def side(p,i,bk):
    aw,af=(armw_b,armf_b)if bk else(armw_f,armf_f);aw,af=mask(aw(i)),mask(af(i));hd=mask(HEAD_B if bk else HEAD_F);co=mask((collar_b if bk else collar_f)(i))*(1-np.clip(aw,0,1))*(1-np.clip(af,0,1))
    out=dict(head=p*hd[...,None],armw=fixmag(p*aw[...,None]),armf=fixmag(p*af[...,None]),collar=p*co[...,None])
    if not bk:
        # 領肩不含下巴
        out['collar']=out['collar']*(1-hd[...,None])
    else:out['collar']=out['collar']*(1-hd[...,None])
    body=p.copy();rgb=rgbof(p);hsv=cv2.cvtColor(rgb,cv2.COLOR_BGR2HSV)
    # 手臂後面補布料
    hole=(np.maximum(aw,af)>.02)
    if not bk:hull=mask([(256,205),(342,205),(341,262),(354,288),(368,330),(372,352),(256,352)] if i not in(2,3,7) else [(256,205),(352,205),(372,240),(392,300),(400,340),(388,350),(256,352)],0)
    else:hull=mask([(252,205),(336,205),(336,262),(350,320),(356,352),(232,352),(246,300),(252,262)],0)
    # 裙底的骨頭改成陰影
    y=np.mgrid[0:H,0:W][0];bone=(hsv[...,0]>8)&(hsv[...,0]<34)&(hsv[...,1]<105)&(hsv[...,2]>95)&(y>300)&(p[...,3]>60)&(not PALE);bone=cv2.dilate(cv2.morphologyEx(bone.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8)),np.ones((7,7),np.uint8))>0
    keep=(p[...,3]>200)&~hole&~(bone)
    near=cv2.dilate((hull>.5).astype(np.uint8),np.ones((25,25),np.uint8))>0;ip=cv2.inpaint(rgb,((~keep)&near).astype(np.uint8)*255,4,cv2.INPAINT_TELEA);ip=cv2.GaussianBlur(ip,(0,0),1.2)
    body=body*(1-np.clip(aw,0,1)[...,None])*(1-np.clip(af,0,1)[...,None]);m=(hole&(hull>.5)).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),.6)*(hull>.5);shade=.82;body=put(body,np.clip(m*1.2,0,1),ip*shade)
    cloth=np.median(rgb[(y>270)&(y<330)&(p[...,3]>220)&~bone&~hole],0);dk=cloth*.30+4
    if not bk:
        sl=mask([(262,318),(292,318),(294,350),(260,350)],3) if i in(2,3) else 0;s2=mask([(316,318),(347,318),(348,352),(318,352)],3) if i in(2,3) else 0
        if i in(2,3):body=put(body,np.maximum(sl,s2)*(p[...,3]>120),dk)
        else:bz=(bone&(y<352)&(y>312)&(np.maximum(aw,af)<.05)).astype(np.float32);body=put(body,cv2.GaussianBlur(bz,(0,0),.8)*(p[...,3]>120),dk)
    for q in hem(((244,297),(318,366)) if not bk else ((248,284),(296,366)),352 if not bk else 355,bk):body=body*(1-mask(q,.5))[...,None]
    # 頭拿掉之後露出的領口填暗
    nk=mask([(268,172),(322,172),(320,184),(312,199),(270,199)] if not bk else [(306,164),(326,166),(338,178),(336,188),(322,184)],1.2)
    body=body*(1-hd)[...,None];body=body*(1-nk[...,None])+np.dstack([np.ones((H,W,3),np.float32)*dk,np.full((H,W),255,np.float32)])*nk[...,None]
    # 去掉零碎
    n,lab,st,_=cv2.connectedComponentsWithStats((body[...,3]>50).astype(np.uint8))
    for j in range(1,n):
        if st[j,4]<120:body[lab==j]=0
    out['body']=body;return out
def legs():
    c=cv2.imread(RAW+'doll0.png');g=doll.grid(c,4,2)[0][1];p=norm(g);return p
def pack(P,wid=760):
    x=y=rh=0;pos={};its=sorted(P.items(),key=lambda t:-t[1].shape[0])
    for k,a in its:
        h,w=a.shape[:2]
        if x+w+3>wid:x=0;y+=rh+3;rh=0
        pos[k]=(x,y);x+=w+3;rh=max(rh,h)
    A=np.zeros((y+rh,wid,4),np.float32)
    for k,a in P.items():x,y=pos[k];A[y:y+a.shape[0],x:x+a.shape[1]]=a
    return A,pos
def unpre(a):a=a.copy();a[...,:3]=np.where(a[...,3:]>1,a[...,:3]*255/np.maximum(a[...,3:],1),0);return np.clip(a,0,255).astype(np.uint8)
def save(n,a):
    from PIL import Image;Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA)).save(f'{ROOT}/assets/paint/{n}.webp',quality=90,method=6)
def faded(q):
    h=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);m=(h[...,1]>70)&((h[...,2]<225)|(h[...,1]>140))&~((h[...,0]>45)&(h[...,0]<88)&(h[...,2]>150));h[...,1][m]*=.5;h[...,2][m]=h[...,2][m]*.78+14;return np.dstack([cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR),q[...,3]])
def dusk(q):
    h=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2HSV);m=((h[...,1]>105)&((h[...,0]<9)|(h[...,0]>170)));h[...,0][m]=138;h[...,1][m]=(h[...,1][m]*.42).astype(np.uint8);h[...,2][m]=(h[...,2][m]*.72).astype(np.uint8);return np.dstack([cv2.cvtColor(h,cv2.COLOR_HSV2BGR),q[...,3]])
if __name__=='__main__':
    LP=legs();LG=dict(thigh=[(309,288),(323,292),(318,312),(315,331),(306,336),(294,336),(289,325),(293,314),(303,303)],shin=[(289,316),(312,316),(314,334),(306,360),(299,384),(291,386),(277,377),(285,350),(289,334)],foot=[(230,372),(258,363),(269,353),(289,353),(291,372),(287,389),(262,402),(230,402)]);FT=norm(doll.grid(cv2.imread(RAW+'doll0.png'),4,2)[0][0])
    if len(sys.argv)>1:sys.exit()
    META={}
    for i in range(8):
        g=doll.grid(cv2.imread(f'{RAW}doll{i}.png'),4,2);P={}
        for s,c in(('f',g[0][0]),('b',g[1][0])):
            for k,a in side(norm(c),i,s=='b').items():P[s+'_'+k]=a
        for k,L in LG.items():
            a=fixmag((FT if k=='foot' else LP)*mask(L)[...,None])
            q=cv2.cvtColor(rgbof(a),cv2.COLOR_BGR2HSV);red=(q[...,1]>115)&((q[...,0]<14)|(q[...,0]>160))&(q[...,2]>40);a=a*(1-np.clip(cv2.GaussianBlur(red.astype(np.float32),(0,0),.7)*1.3,0,1))[...,None]
            if i in(2,3) and k!='foot':a=a.copy();a[...,:3]*=np.array([.50,.40,.42] if i==3 else [.55,.42,.38],np.float32)*.8
            P['l_'+k]=a
        C={};O={}
        for k,a in P.items():
            a=a.copy();a[a[...,3]<16]=0;P[k]=a;ys,xs=np.where(a[...,3]>6);x0,y0,x1,y1=max(0,xs.min()-1),max(0,ys.min()-1),xs.max()+2,ys.max()+2;C[k]=a[y0:y1,x0:x1];O[k]=(int(x0),int(y0))
        A,pos=pack(C);q=unpre(A);save(f'rig_{i}',q);META[i]={k:[pos[k][0],pos[k][1],C[k].shape[1],C[k].shape[0],*O[k]] for k in C}
        if i<4:save(f'rig_{i}w',faded(q))
        if i==0:save('rig_d',dusk(q))
        print(i,q.shape)
    open(ROOT+'/data/rig_meta.js','w').write('/* tools/build_rig.py 自動產生：主角拆件 [圖集 x,y,寬,高, 原座標 x,y] */\nconst RIG_M='+json.dumps(META,separators=(',',':'))+';\n')
