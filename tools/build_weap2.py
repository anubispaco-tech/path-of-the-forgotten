"""五把新武器（v1.56）：raw/wp2.png（傳說階）、raw/wp01.png（普通、稀有階）、raw/wpfx.png（黑底飛行物）
→ assets/paint/look_w2.webp、fxwp.webp、i_g_weapon4–8*.webp、data/weap2_meta.js"""
import sys,os,cv2,json,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
from build_rig import save
R='/home/claude/work/raw/';N=['qhammer','qtwin','qsickle','qcrossbow','qlamp']
def unkey(im):
    p=im.astype(np.float32);M=np.median(p[:10].reshape(-1,3),0);k=min(M[0],M[2])-M[1];a=1-np.clip((np.minimum(p[...,0],p[...,2])-p[...,1])/k,0,1);a=np.where(a<.1,0,np.clip((a-.1)/.82,0,1));c=np.clip((p-(1-a[...,None])*M)/np.maximum(a[...,None],.08),0,255)
    s=np.minimum(c[...,0],c[...,2])-c[...,1];s=np.clip(s-14,0,None);c[...,0]-=s*.8;c[...,2]-=s*.55*(c[...,2]<c[...,0]+60);return np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8)
def runs(k,n):      # 用連通區塊分開（左右有重疊，不能只看直欄）；零碎火花歸給最近的那把
    from scipy import ndimage as nd
    b=k[...,3]>70;L,c=nd.label(nd.binary_dilation(b,iterations=2));sz=nd.sum(b,L,range(1,c+1));big=[i+1 for i in np.argsort(-sz)[:n]];I=np.zeros_like(L)
    for j,i in enumerate(big):I[L==i]=j+1
    d,ix=nd.distance_transform_edt(I==0,return_indices=True);A=I[ix[0],ix[1]];A[d>26]=0;o=[]
    for j in range(n):
        m=A==j+1;q=k.copy();q[~m]=0;ys=np.where((q[...,3]>60).any(1))[0];xs=np.where((q[...,3]>60).any(0))[0];o.append((xs[0]+xs[-1],q[max(0,ys[0]-4):ys[-1]+5,max(0,xs[0]-4):xs[-1]+5]))
    return[q for _,q in sorted(o,key=lambda t:t[0])]
def fit(s,h):
    k=h/s.shape[0];s=s.astype(np.float32);s[...,:3]*=s[...,3:]/255;s=cv2.resize(s,(round(s.shape[1]*k),h),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);s[...,:3]=np.where(s[...,3:]>1,s[...,:3]*255/np.maximum(s[...,3:],1),0);return np.clip(s,0,255).astype(np.uint8)
def main():
    A2=runs(unkey(cv2.imread(R+'wp2.png')),5);g=cv2.imread(R+'wp01.png');h=g.shape[0]//2;A0=runs(unkey(g[:h-4]),5);A1=runs(unkey(g[h+4:]),5);O={}
    for t,A in enumerate((A0,A1,A2)):
        for n,s in zip(N,A):O[f'w_{n}{t}']=fit(s,430 if t==2 else 330)
    W=1500;x=y=rh=0;pos={}
    for k,s in sorted(O.items(),key=lambda t:-t[1].shape[0]):
        if x+s.shape[1]+3>W:x=0;y+=rh+3;rh=0
        pos[k]=[x,y,s.shape[1],s.shape[0]];x+=s.shape[1]+3;rh=max(rh,s.shape[0])
    A=np.zeros((y+rh,W,4),np.uint8)
    for k,(x,y,w,hh) in pos.items():A[y:y+hh,x:x+w]=O[k]
    save('look_w2',A);print(A.shape,pos)
    # 圖示：斜放在有顏色的底上，和舊武器圖示同一種樣子
    BG=[(40,110,255),(60,50,230),(110,200,60),(230,170,90),(200,190,60)]
    for i,n in enumerate(N):
        for t in range(3):
            S=288;s=O[f'w_{n}{t}'].astype(np.float32);s[...,:3]*=s[...,3:]/255;hh,w=s.shape[:2];k=(1.16 if n!='qcrossbow' else 1.02)*S/hh;k=min(k,1.25*S/hh);M=cv2.getRotationMatrix2D((w/2,hh*.42),-40,k);M[0,2]+=S*.56-w/2;M[1,2]+=S*.43-hh*.42;q=cv2.warpAffine(s,M,(S,S),flags=cv2.INTER_AREA)
            yy,xx=np.mgrid[0:S,0:S];d=np.hypot(xx-S*.58,yy-S*.4)/S;f=np.clip(1-d*1.35,0,1)[...,None]**1.5;col=np.array(BG[i] if t else (70,84,92),np.float32);b=np.array((24,20,20),np.float32)+col*f*(.34 if t==0 else .46 if t==1 else .72)
            if t==2:gl=cv2.GaussianBlur(q[...,3],(0,0),16)[...,None]/255;b=b+col*gl*.5
            o=b*(1-q[...,3:]/255)+q[...,:3];o=cv2.resize(np.clip(o,0,255),(144,144),interpolation=cv2.INTER_AREA).astype(np.uint8);save(f'i_g_weapon{4+i}'+['_0','','_2'][t],np.dstack([o,np.full((144,144),255,np.uint8)]))
    # 飛行物：黑底轉透明（石頭本身偏暗，用曲線把它留住）
    g=cv2.imread(R+'wpfx.png').astype(np.float32);H,WW=g.shape[:2];F=['quake','twin','sickle','bolt','wisp','crack'];C=256;S=np.zeros((C*2,C*3,4),np.uint8)
    for i,n in enumerate(F):
        r,c=divmod(i,3);q=g[r*H//2:(r+1)*H//2,c*WW//3:(c+1)*WW//3].copy();hh,w=q.shape[:2]
        for e in range(16):
            k=e/16;q[e]*=k;q[-1-e]*=k;q[:,-1-e]*=k
            if n not in('sickle','bolt'):q[:,e]*=k
        for e in range(70 if n in('sickle','bolt') else 0):q[:,e]*=(e/70)**1.3
        m=q.max(2);ga=.62 if n in('quake','crack') else .9;al=np.clip((m-7)/248,0,1)**ga;al=np.clip(al*1.15,0,1);rgb=np.clip(q/np.maximum(al[...,None],.03),0,255);o=np.dstack([rgb*al[...,None],al*255]).astype(np.float32)
        if n in('twin','crack'):
            ys,xs=np.where(al>.3);cx,cy=int(np.median(xs)),int((ys.min()+ys.max())/2);R0=min(max(cx,w-cx,cy,hh-cy),240);P=np.zeros((R0*2,R0*2,4),np.float32);y0,x0=R0-cy,R0-cx;ya,xa=max(0,y0),max(0,x0);yb,xb=min(R0*2,y0+hh),min(R0*2,x0+w);P[ya:yb,xa:xb]=o[ya-y0:yb-y0,xa-x0:xb-x0];o=P
        else:P=np.zeros((w,w,4),np.float32);yy=(w-min(hh,w))//2;P[yy:yy+min(hh,w)]=o[:min(hh,w)];o=P
        o=cv2.resize(o,(C,C),interpolation=cv2.INTER_AREA);a=o[...,3:];o[...,:3]=np.where(a>1,o[...,:3]*255/np.maximum(a,1),0);S[r*C:(r+1)*C,c*C:(c+1)*C]=np.clip(o,0,255).astype(np.uint8)
    save('fxwp',S);open(ROOT+'/data/weap2_meta.js','w').write('/* tools/build_weap2.py 自動產生 */\nconst LOOK_W2='+json.dumps(pos)+';\n')
if __name__=="__main__":main()
