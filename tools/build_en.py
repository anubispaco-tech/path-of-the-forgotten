"""無盡雪原的 Gemini 原圖 → 技能圖示 i_s_*、聖光特效 fxholy、專屬武器 doll_en2
用法：python3 tools/build_en.py <原圖資料夾>（ic5–ic8、gw3、fx4–fx7；打包在 J:\\claude Code\\Gemini\\pof_pack_en1.bin、en2.bin、pof_pack_fx5–7.bin）"""
import sys,os,json,numpy as np,cv2
from PIL import Image
R=sys.argv[1]+'/';O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';A=O+'assets/paint/'
def cells(im,c,r,inset):
    H,W=im.shape[:2];g=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY).astype(np.float32)
    def lines(p,n,L):
        o=[0]
        for i in range(1,n):q=L*i//n;w=L//n//9;o.append(q-w+int(np.argmin(cv2.blur(p[q-w:q+w].reshape(-1,1),(1,5))[:,0])))
        return o+[L]
    xs=lines(g.mean(0),c,W);ys=lines(g.mean(1),r,H);o=[]
    for j in range(r):
        for i in range(c):w=xs[i+1]-xs[i];h=ys[j+1]-ys[j];d=int(min(w,h)*inset);o.append(im[ys[j]+d:ys[j+1]-d,xs[i]+d:xs[i+1]-d])
    return o
rd=lambda n:np.asarray(Image.open(R+n+'.png').convert('RGB'))
IC={'ic5':(4,'hbolt hammer smite cons brand hwave judge wings gslash bash spin thornA bulwark charge quake aegis'),'ic6':(4,'sbolt skel smage golemS corpse hands frenzy army pbolt cloud spread swarm frail rot spit pking'),'ic7':(4,'abolt volley split barrage trapS focus hawkS pierceall sblade boomer sstep bleed fan clone veil thousand'),'ic8':(2,'bdrag pandemic rainall night')}
names=[]   # 法師 18 招的圖示由 build_mageicons.py 產生，寫入 EN_ICONS 時補在最後（MAGE）
MAGE=['s_'+k for k in 'fbolt ring scorch rain orbs ignite breath comet avatar ibolt nova bliz lance ward shatter spikes zero orb'.split()]
for s,(n,ids) in IC.items():
    if not os.path.exists(R+s+'.png'):continue
    for k,q in zip(ids.split(),cells(rd(s),n,n,.05)):m=min(q.shape[:2]);Image.fromarray(cv2.resize(q[:m,:m],(144,144),interpolation=cv2.INTER_AREA)).save(A+f'i_s_{k}.webp',quality=86,method=6);names.append('s_'+k)
def vfx(src,out):   # 黑底去背：亮度當透明度，雪地上才顯色
    if not os.path.exists(R+src+'.png'):return
    f=rd(src).astype(np.float32);v=np.clip((f.max(-1)-16)/200,0,1)**.8;n=f.shape[0];q=(np.arange(n)*3/n)%1;e=np.minimum(q,1-q)*n/3;k=np.clip((e-3)/8,0,1);v*=k[None]*k[:,None]
    Image.fromarray(np.dstack([np.clip(f/np.maximum(v,.12)[...,None],0,255),v*255]).astype(np.uint8)).save(A+out+'.webp',quality=90,method=6)
for a_,b_ in(('fx4','fxholy'),('fx5','fxnecro'),('fx6','fxrange'),('fx7','fxmage')):vfx(a_,b_)
if os.path.exists(A+'fxmage.webp'):m=Image.open(A+'fxmage.webp');n=m.width//3;m.crop((n*2,n*2,n*3,n*3)).save(A+'fxblade.webp',quality=90,method=6)
g=rd('gw3').astype(np.float32);m=np.minimum(g[...,0],g[...,2])-g[...,1];a=1-np.clip((m-40)/150,0,1);al=a[...,None];c=np.clip((g-(1-al)*np.array([255,0,255]))/np.maximum(al,.05),0,255);sp=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1],0,255)
near=cv2.dilate((a<.5).astype(np.uint8),np.ones((9,9)))>0;c[...,0]-=sp*near*.8;c[...,2]-=sp*near*.8
im=np.dstack([c,a*255]).clip(0,255).astype(np.uint8);im[a<.06]=0
n_,lab,st,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8),connectivity=8)
big=sorted(sorted(range(1,n_),key=lambda k:-st[k][4])[:4],key=lambda k:st[k][0]);own=np.zeros(a.shape,int);bd=np.full(a.shape,1e9)
for k in big:
    d=cv2.distanceTransform((lab!=k).astype(np.uint8),cv2.DIST_L2,5);w=d<bd;own[w]=k;bd[w]=d[w]
W=Image.new('RGBA',(1400,372));X=2;M={}
for n,h,k in zip(['whammer','wfrost','wscythe','wbow'],(318,356,350,322),big):
    q=im.copy();q[(own!=k)|(bd>34)]=0;m=q[...,3]>60;ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];p=Image.fromarray(q[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]);p=p.resize((round(p.width*h/p.height),h),Image.LANCZOS);W.paste(p,(X,2));M[n]=[X,2,p.width,h];X+=p.width+6
W.crop((0,0,X,360)).save(A+'doll_en2.webp',quality=92,method=6,exact=True)
open(O+'data/en_meta.js','w').write('/* tools/build_en.py 自動產生：專屬武器位置、派別技能圖示 */\nconst DOLL_EN='+json.dumps(M)+';\nconst EN_ICONS='+json.dumps(names+MAGE)+';\nif(window.POF_PAINT_META&&POF_PAINT_META.icons)POF_PAINT_META.icons.push(...EN_ICONS);\n');print(M,len(names))
