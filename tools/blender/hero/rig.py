import cv2,numpy as np,sys,json,re
sys.path.insert(0,'/home/claude/path-of-the-forgotten/tools')
from paint_cut import key
from PIL import Image
from math import sin,cos,pi,atan2,acos,hypot
K=2048/1932;raw=key(cv2.imread('/home/claude/work/raw/doll0.png')).astype(np.float32)
P=lambda L:np.array([[x*K,y*K] for x,y in L],np.float32)
def cut(L,soft=1.2):
    m=np.zeros(raw.shape[:2],np.float32);cv2.fillPoly(m,[np.round(P(L)).astype(np.int32)],1.0,cv2.LINE_AA);m=cv2.GaussianBlur(m,(0,0),soft);o=raw.copy();o[...,3]*=m;return o,m
HEAD=[(165,245),(405,245),(405,400),(388,440),(350,452),(338,470),(326,497),(300,517),(243,517),(216,492),(203,457),(170,440)]
ARMW=[(50,535),(126,540),(138,575),(180,565),(212,580),(216,628),(192,645),(160,680),(112,680),(112,618),(50,615)]
ARMF=[(362,556),(412,545),(432,640),(450,690),(436,770),(366,770),(366,690),(362,640)]
CAPE=[(170,545),(205,495),(222,498),(245,520),(300,520),(330,500),(342,455),(372,455),(396,500),(422,548),(372,586),(292,580),(262,545),(245,590)]
CELL=[(40,240),(470,240),(470,860),(420,862),(405,832),(350,866),(285,866),(270,862),(210,866),(150,866),(40,860)]
SKB=[(150,690),(430,690),(430,866),(150,866)]
# 身體：扣掉頭、兩手、腳
body,_=cut(CELL);feet=np.zeros(raw.shape[:2],np.uint8)
def rm(o,L,grow=2):
    m=np.zeros(o.shape[:2],np.float32);cv2.fillPoly(m,[np.round(P(L)).astype(np.int32)],1.0);m=cv2.dilate(m,np.ones((grow,grow)));o[...,3]*=(1-m);return m
skirt=[(186,640),(352,640),(368,690),(400,790),(422,822),(400,835),(352,860),(330,838),(312,835),(300,832),(268,858),(252,835),(205,852),(190,820),(160,826)]
mf=np.zeros(raw.shape[:2],np.uint8);cv2.fillPoly(mf,[np.round(P(ARMF)).astype(np.int32)],255);ms=np.zeros_like(mf);cv2.fillPoly(ms,[np.round(P(skirt)).astype(np.int32)],255)
rgb=np.clip(raw[...,:3],0,255).astype(np.uint8);hole=cv2.bitwise_and(cv2.dilate(mf,np.ones((5,5),np.uint8)),ms)
fill=rgb.copy();fill[hole>0]=(28,28,118);fill=cv2.GaussianBlur(fill,(0,0),5)
rm(body,ARMF);rm(body,ARMW);rm(body,HEAD)
body[hole>0]=np.dstack([fill,np.full(hole.shape,255,np.uint8)])[hole>0]
nk=np.zeros_like(mf);cv2.fillPoly(nk,[np.round(P([(205,498),(230,470),(335,455),(350,500),(300,535),(245,535)])).astype(np.int32)],255);nk=(nk>0)&(body[...,3]<128);body[nk]=(14,12,46,255)
# 骨頭腳從裙襬下露出的部分是另外畫的：把裙子以外的白骨清掉
yy,xx=np.mgrid[0:2048,0:2048];hsv=cv2.cvtColor(rgb,cv2.COLOR_BGR2HSV);bone=(hsv[...,1]<92)&(hsv[...,2]>95)&(yy>745*K)&(yy<900*K)&(xx<460*K);bone=cv2.morphologyEx(bone.astype(np.uint8),cv2.MORPH_OPEN,np.ones((4,4),np.uint8));bone=cv2.dilate(bone,np.ones((13,13),np.uint8))>0
inn=ms>0;q=bone&inn;body[q]=(22,14,48,255);body[bone&~inn,3]=0;al=body[...,3];lo=yy>640*K;al[lo&(cv2.dilate(ms,np.ones((7,7),np.uint8))==0)]=0;n_,lab,st_,_c=cv2.connectedComponentsWithStats((al>60).astype(np.uint8));al[(lab!=1+np.argmax(st_[1:,4]))]=0;body[...,3]=al
armF=cut(ARMF)[0];ha=(yy>692*K);col=(hsv[...,1]>120)&(hsv[...,2]>45);col=cv2.dilate(cv2.morphologyEx(col.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),np.ones((5,5),np.uint8))>0;armF[ha&col,3]=0;l2,lb,s2,_c=cv2.connectedComponentsWithStats((armF[...,3]>60).astype(np.uint8));armF[lb!=1+np.argmax(s2[1:,4]),3]=0
parts=dict(body=body,head=cut(HEAD)[0],armw=cut(ARMW)[0],armf=armF,cape=cut(CAPE)[0],
  thigh=cut([(752,695),(804,712),(776,770),(764,800),(722,800),(716,765),(732,735)])[0],shin=cut([(722,752),(768,758),(764,800),(748,850),(736,880),(700,868),(712,815)])[0],foot=cut([(630,860),(700,858),(742,862),(746,925),(630,925)])[0])
# 帽子、法杖、披風
s=open('/home/claude/path-of-the-forgotten/data/paint_meta.js').read();M=json.loads(s[s.index('{'):s.rindex('}')+1])['doll'];AT=cv2.cvtColor(np.array(Image.open('/home/claude/path-of-the-forgotten/assets/paint/doll_parts.webp').convert('RGBA')),cv2.COLOR_RGBA2BGRA).astype(np.float32)
def at(n,w):
    x,y,a,b=M['f'][n];c=AT[y:y+b,x:x+a].copy();c[...,:3]*=c[...,3:]/255;k=w/a;c=cv2.resize(c,(int(a*k),int(b*k)),interpolation=cv2.INTER_CUBIC);c[...,:3]=np.where(c[...,3:]>1,c[...,:3]*255/np.maximum(c[...,3:],1),0);return np.clip(c,0,255)
hw=215*K;H=M['head']['hat1'];hat=at('f_hat1',hw*H['w']);print('hat',H);staff=at('w_staff1',83*2.72);cloak=cv2.resize(at('back1_2',hw*1.45),(int(hw*1.45),int(hw*1.78)))
pre={}
def premul(a):a=a.copy();a[...,:3]*=a[...,3:]/255;return a
for k in parts:
    a=premul(parts[k]);ys,xs=np.where(a[...,3]>3);x0,y0,x1,y1=max(0,xs.min()-4),max(0,ys.min()-4),xs.max()+5,ys.max()+5;pre[k]=(a[y0:y1,x0:x1],(x0,y0))
for k,a in(('hat',hat),('staff',staff),('cloak',cloak)):pre[k]=(premul(a),(0,0))
Image.fromarray(np.clip(np.hstack([cv2.cvtColor(cv2.copyMakeBorder(parts[k][int(230*K):int(940*K),(int(620*K) if k in('thigh','shin','foot') else int(30*K)):(int(620*K) if k in('thigh','shin','foot') else int(30*K))+480],0,0,0,0,cv2.BORDER_CONSTANT)[...,:4].astype(np.uint8),cv2.COLOR_BGRA2RGBA) for k in parts]),0,255).astype(np.uint8)).resize((1900,370)).save('parts.png') if __name__=='__main__' else None

W,Hh=1320,1140;OX,OY=480,110     # 畫布與原圖座標位移（原圖座標已乘 K）
def rot(a):return np.array([[cos(a),-sin(a)],[sin(a),cos(a)]])
class T:   # 2D 仿射：先繞 pivot 旋轉縮放，再平移
    def __init__(s,A,b):s.A=np.array(A,float);s.b=np.array(b,float)
    def __call__(s,p):return s.A@np.array(p,float)+s.b
    def then(s,o):return T(o.A@s.A,o.A@s.b+o.b)
def about(pv,a,sx=1,sy=1,dx=0,dy=0):A=rot(a)@np.diag([sx,sy]);pv=np.array(pv,float);return T(A,pv-A@pv+np.array([dx,dy]))
def draw(cv,k,t,mul=1,warp=None):
    im,(x0,y0)=pre[k];M_=np.hstack([t.A,(t.A@np.array([x0,y0])+t.b+np.array([OX,OY]))[:,None]])
    if warp:
        h,w=im.shape[:2];mx,my=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));dx,dy=warp(mx+x0,my+y0);im=cv2.remap(im,(mx-dx).astype(np.float32),(my-dy).astype(np.float32),cv2.INTER_LINEAR)
    o=cv2.warpAffine(im,M_,(W,Hh),flags=cv2.INTER_LINEAR if t.A[0,0]>.6 else cv2.INTER_AREA);a=o[...,3:]/255
    if mul!=1:o=o.copy();o[...,:3]*=mul
    cv[:]=cv*(1-a)+o
ss=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)))
def ik(h,f,l1,l2,s=1):
    d=min(hypot(*(f-h)),l1+l2-.5);b=atan2(f[1]-h[1],f[0]-h[0]);c=acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));a1=b+s*c;kn=h+l1*np.array([cos(a1),sin(a1)]);return a1,kn,atan2(f[1]-kn[1],f[0]-kn[0])
KN=np.array([743,775])*K;AN=np.array([722,872])*K;HP=np.array([778,705])*K;L1=hypot(*(KN-HP));L2=hypot(*(AN-KN));A1=atan2(*(KN-HP)[::-1]);A2=atan2(*(AN-KN)[::-1])
def leg(cv,hip,foot,fa,mul):
    a1,kn,a2=ik(hip,foot,L1,L2,1);r=rot(a1-A1);draw(cv,'thigh',T(r,hip-r@HP),mul);an=kn+L2*np.array([cos(a2),sin(a2)]);r=rot(fa);draw(cv,'foot',T(r,an-r@AN),mul);r=rot(a2-A2);draw(cv,'shin',T(r,kn-r@KN),mul)
def pose(mode,t):
    """mode idle/walk/atk，t 秒"""
    cv=np.zeros((Hh,W,4),np.float32);w=2*pi*t/.72 if mode=='walk' else 0;br=sin(2*pi*t/2.4)
    bob=-abs(sin(w))*13-10 if mode=='walk' else br*3;tilt=-.045+.02*sin(2*w) if mode=='walk' else .008*br;hd=.035*sin(2*w-.9) if mode=='walk' else .02*sin(2*pi*t/2.4-.6)
    aw=(.10*sin(w+.4) if mode=='walk' else .035*br);af=(-.42*sin(w) if mode=='walk' else .04*sin(2*pi*t/2.4-.5));sway=(1 if mode=='walk' else .3);lean=0;st=0;glow=0
    if mode=='atk':   # 蓄力 → 揮出 → 收回
        q=t%1.1;u=ss(q/.30)*(1-ss((q-.34)/.10));v=ss((q-.34)/.10)*(1-ss((q-.62)/.36));aw=1.15*u-.62*v;st=.35*u-.95*v;tilt=.13*u-.17*v;lean=16*u-34*v;bob=10*u+8*v;hd=.10*u-.05*v;af=-.35*u+.75*v;sway=.4+1.4*(u+v);glow=v+.5*u
    G=885*K
    # 披風：越下面擺越大
    ph=w if mode=='walk' else 2*pi*t/2.4;piv=np.array([290,850])*K;B=about(piv,tilt,1,1,lean,bob)
    c0,_=pre['cloak'];cw,chh=c0.shape[1],c0.shape[0];ct=about((0,0),.02+.03*sin(ph-1)*sway,1,1,(285*K-cw/2),500*K).then(B)
    draw(cv,'cloak',ct,1,lambda x,y:(sway*(y/chh)**1.6*(26*np.sin(ph-1.2-y/chh*2.4)+ (30 if mode=='walk' else 0))-lean*(y/chh)*.9,sway*4*np.sin(ph*2-y/chh*3)*(y/chh)))
    hips=[B(np.array([328,712])*K),B(np.array([240,712])*K)]
    for i,(h0,x0,mu) in enumerate(((hips[0],352,.72),(hips[1],232,1.0))):
        if mode=='walk':
            p=((t/.72)+(.5 if i else 0))%1;S=74*K
            if p<.55:u=p/.55;fx=-S+2*S*u;fy=0;fa=.0+.55*ss((u-.62)/.38)
            else:u=(p-.55)/.45;fx=S-2*S*ss(u);fy=-46*sin(pi*u);fa=.75*(1-u)-.32*sin(pi*u)*u-.1*u
            f=np.array([(285+(24 if not i else -24))*K+fx,G+fy-14*K]);fa+=.02
        else:
            f=np.array([(x0+(10 if mode=='atk' and i==0 else 0)-(18*v if mode=='atk' and i else 0))*K,G-14*K]);fa=.0
        leg(cv,h0,f,fa-.10,mu)
    top,bot=640*K,860*K
    def sk(x,y):z=np.clip((y-top)/(bot-top),0,1)**1.5;return z*(sway*(13*np.sin(ph-.8-y*.012)+11*np.sin(2*ph+x*.02))-lean*.55),z*sway*5*np.sin(2*ph+x*.03)
    draw(cv,'body',B,1,sk)
    SF=np.array([392,575])*K;draw(cv,'armf',about(SF,af).then(B))
    SW=np.array([206,592])*K;AR=about(SW,aw).then(B);fist=np.array([93,578])*K
    g=pre['staff'][0].shape;gp=np.array([g[1]*.5,g[0]*.60]);R=rot(-.16+st);ft=AR(fist);draw(cv,'staff',T(R,ft-R@gp));draw(cv,'armw',AR)
    draw(cv,'cape',B,1,lambda x,y:(0*x,2.5*np.sin(ph*2+x*.03)*sway))
    NK=np.array([288,505])*K;HT=about(NK,hd,1,1,0,(-2*sin(2*w-.6) if mode=='walk' else 0)).then(B);draw(cv,'head',HT)
    hx=(285+H['x']*215*(-1 if H.get('flip') else 1))*K;hy=(250+H['y']*215)*K;ha,hb=pre['hat'][0].shape[1],pre['hat'][0].shape[0]
    fl=T([[-1,0],[0,1]],[hx+ha/2,hy]) if H.get('flip') else T(np.eye(2),[hx-ha/2,hy])
    lag=.03*sin(2*w-1.6) if mode=='walk' else .012*sin(2*pi*t/2.4-1.2)
    if mode=='atk':lag=.08*(v-u)
    draw(cv,'hat',fl.then(about((hx,hy+hb*.8),lag)).then(HT))
    tip=ft+R@(np.array([g[1]*.5,g[0]*.13])-gp)+np.array([OX,OY]);return cv,tip,glow
def fx(img,tip,g,col=(90,255,150)):   # 法杖頭的光與揮擊弧線（BGR，加亮）
    if g<=.02:return img
    y,x=np.mgrid[0:img.shape[0],0:img.shape[1]].astype(np.float32);d=np.hypot(x-tip[0],y-tip[1]);a=np.clip(g*(np.exp(-(d/46)**2)*1.1+np.exp(-(d/120)**2)*.45),0,1)[...,None];return img+(255-img)*a*np.array(col,np.float32)/255
if __name__=='__main__':
    F=[('idle',0),('walk',0),('walk',.12),('walk',.24),('walk',.36),('walk',.54),('atk',.3),('atk',.40),('atk',.46)];o=[]
    for m,t in F:
        c,tip,g=pose(m,t);bg=np.full((Hh,W,3),(70,78,72),np.float32);im=bg*(1-c[...,3:]/255)+c[...,:3];o.append(cv2.resize(np.clip(fx(im,tip,g),0,255).astype(np.uint8),(380,361)))
    cv2.imwrite('test.jpg',np.vstack([np.hstack(o[:5]),np.hstack(o[5:]+[np.zeros_like(o[0])])]))
