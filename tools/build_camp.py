"""可走動營地素材（v1.39 試玩）：python3 tools/build_camp.py <原圖資料夾>
原圖：ground grass（整張）、forge gate altar star board tent ruin（單件，洋紅底）、trees props（多件，自動切開）
輸出 assets/paint/cp_*.webp 與 data/camp_meta.js（寬高、腳底中心）"""
import sys,os,json
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
S=sys.argv[1]+'/';R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';O=R+'assets/paint/';M={}
def key(p,pur=0):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float);r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.minimum(r,b)-g;d=np.abs(r-b)
    seed=nd.binary_opening((m>165)&(d<60))|((m>200)&(d<50));near=nd.binary_dilation(seed,iterations=5);near=near if pur else near|(m>38);seed=seed if pur else seed|((m>165)&(d<70))   # 只處理底色附近，紫水晶不受影響
    k=np.clip((m-45)/135,0,1);al=np.where(near,1-k,1.);al=np.where(seed,0,al)
    lim=g+np.where(near,14,999);c=np.stack([np.minimum(r,np.maximum(lim,np.where(r-b>25,r-(b-g).clip(0),0))),g,np.minimum(b,lim)],-1)   # 去掉洋紅滲色，保留橘色火光
    c=np.where(near[...,None],c,a);al=np.minimum(al,nd.gaussian_filter(nd.minimum_filter(al,3),.6)*.6+al*.4)
    lb,n=nd.label(al>.15);sz=nd.sum(al>.15,lb,range(n+1));al=np.where(sz[lb]<70,0,al)
    return np.dstack([np.clip(c,0,255),al*255]).astype('uint8')
def box(a):
    y,x=np.where(a[...,3]>24);return x.min(),y.min(),x.max()+1,y.max()+1
def out(n,a,w=None,q=86):
    x0,y0,x1,y1=box(a);i=Image.fromarray(a[y0:y1,x0:x1]);
    if w and i.width>w:i=i.resize((w,round(i.height*w/i.width)),3)
    i.save(O+f'cp_{n}.webp',quality=q,method=6);M[n]=[i.width,i.height];print(n,i.size,os.path.getsize(O+f'cp_{n}.webp')//1024)
for n in('forge','gate','altar','star','board','tent','ruin'):out(n,key(S+n+'.png',n in('altar','tent','star')))
for f,N in(('trees',['tree0','tree1','tree2','tree3']),('props',['fire','lamp','graves','crates','cart','fence','rock','skulls'])):
    a=key(S+f+'.png');lb,k=nd.label(nd.binary_dilation(a[...,3]>60,iterations=7));L=[]
    for i,s in enumerate(nd.find_objects(lb)):
        if (lb[s]==i+1).sum()>2500:L.append((i+1,s))
    H=a.shape[0];L.sort(key=lambda t:((t[1][0].start+t[1][0].stop)//2>H//2 if f=='props' else 0,t[1][1].start));print(f,len(L))
    for (i,s),n in zip(L,N):
        b=a[s].copy();b[...,3]=np.where(lb[s]==i,b[...,3],0);out(n,b)
# 地面：外圍草地鋪滿，中間疊有路的那張，邊緣柔和過渡
W,H=3000,1900;gr=Image.open(S+'grass.png').convert('RGB');t=gr.resize((760,520),3);a=np.asarray(t).astype(float)
def tile(a):                                        # 交疊邊緣做成無縫
    h,w,_=a.shape;o=90;b=a.copy();u=np.linspace(0,1,o)[None,:,None];b[:,:o]=a[:,:o]*u+a[:,w-o:]*(1-u);b=b[:,:w-o];c=b.copy();v=np.linspace(0,1,o)[:,None,None];c[:o]=b[:o]*v+b[h-o:]*(1-v);return c[:h-o]
t=tile(a);T=lambda t,ox,oy:np.roll(np.tile(t,(H//t.shape[0]+2,W//t.shape[1]+2,1)),(oy,ox),(0,1))[:H,:W]
R0=np.random.RandomState(9);nz=lambda s:(lambda q:nd.zoom(q/q.std(),20,order=1)[:H,:W])(nd.gaussian_filter(R0.randn(H//20+2,W//20+2),s))
f1=1/(1+np.exp(-nz(6)*4))[...,None];f2=1/(1+np.exp(-nz(5)*4))[...,None];bg=(T(t,0,0)*f1+T(t[:,::-1],311,197)*(1-f1))*f2+T(t[::-1],533,71)*(1-f2);bg*=(1+nz(9)*.07)[...,None]
g=Image.open(S+'ground.png').convert('RGB');gw=2300;g=g.resize((gw,round(g.height*gw/g.width)),3).filter(ImageFilter.UnsharpMask(2.2,90,2));ga=np.asarray(g).astype(float);gh=ga.shape[0];x0,y0=(W-gw)//2,(H-gh)//2+40
yy,xx=np.mgrid[0:gh,0:gw];rs=np.random.RandomState(3);nz=nd.gaussian_filter(rs.randn(gh//4+1,gw//4+1),14);nz=nd.zoom(nz/nz.std(),4,order=1)[:gh,:gw]
e=np.minimum(np.minimum(xx,gw-xx)/330,np.minimum(yy,gh-yy)/230)+nz*.13;m=np.clip(e,0,1);m=(m*m*(3-2*m))[...,None]
edge=ga*(1-m)*(m>0);mean=(ga*(1-m)).sum((0,1))/(1-m).sum();bg*=(mean/bg.mean((0,1)))**.8
bg[y0:y0+gh,x0:x0+gw]=bg[y0:y0+gh,x0:x0+gw]*(1-m)+ga*m;n2=nd.gaussian_filter(rs.randn(H,W),.8)*5;bg=np.clip(bg*1.06+n2[...,None],0,255)
Image.fromarray(bg.astype('uint8')).save(O+'cp_ground.webp',quality=78,method=6);print('ground',os.path.getsize(O+'cp_ground.webp')//1024)
open(R+'data/camp_meta.js','w').write('/* tools/build_camp.py 產生 */\nconst CP_M='+json.dumps(M)+';\n')
