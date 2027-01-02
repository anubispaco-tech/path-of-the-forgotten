"""章節套裝（v1.57）：頭盔、護甲、披風、脛甲靴子、背後光環
raw/set_<名>.png（8 格，和 doll6 同姿勢）、s_helm、s_dhelm、s_cape、s_leg、s_halo →
assets/paint/doll_s<名>、rig_s<名>、look_set、fxhalo、i_gs_<名>_<欄位>；data/set_meta.js。新套裝：N 加名字、對應欄位"""
import sys,os,cv2,json,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
import doll,build_rig as br
from build_weap2 import unkey,fit
from PIL import Image
from scipy import ndimage as nd
R='/home/claude/work/raw/';N=['drown','rose','void','dragon','temple','eclipse'];COL=dict(drown=(190,200,40),rose=(90,50,230),void=(230,90,150),dragon=(40,120,255),temple=(70,180,235),eclipse=(235,110,150))
def blobs(k,n,d=3):
    b=k[...,3]>70;L,c=nd.label(nd.binary_dilation(b,iterations=d));sz=nd.sum(b,L,range(1,c+1));big=[i+1 for i in np.argsort(-sz)[:n]];I=np.zeros_like(L)
    for j,i in enumerate(big):I[L==i]=j+1
    D,ix=nd.distance_transform_edt(I==0,return_indices=True);A=I[ix[0],ix[1]];A[D>34]=0;o=[]
    for j in range(n):
        m=A==j+1;q=k.copy();q[~m]=0;ys=np.where((q[...,3]>60).any(1))[0];xs=np.where((q[...,3]>60).any(0))[0];o.append(((xs[0]+xs[-1])/2,(ys[0]+ys[-1])/2,q[max(0,ys[0]-4):ys[-1]+5,max(0,xs[0]-4):xs[-1]+5]))
    return o
def grn(im):      # 綠底：反相後用洋紅去背
    k=unkey(255-im).copy();k[...,:3]=255-k[...,:3];f=k.astype(np.float32);f[...,3][f[...,1]>np.maximum(f[...,0],f[...,2])*1.12+3]=0;m=np.maximum(f[...,0],f[...,2]);f[...,3]*=np.clip(1-(f[...,1]-m*1.25-14)/30,0,1);f[...,1]=np.minimum(f[...,1],m*.96);return np.clip(f,0,255).astype(np.uint8)
def rows(o,cols):o=sorted(o,key=lambda t:t[1]);return[sorted(o[i:i+cols],key=lambda t:t[0]) for i in range(0,len(o),cols)]
def nothin(q):a=(q[...,3]>60).astype(np.uint8);k=cv2.dilate(cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)),np.ones((9,9),np.uint8));q=q.copy();q[k==0]=0;return q
def lining(q,col,top=.4,mn=.06,xr=None):   # 頭盔內襯：臉洞裡、上面有盔、左右也有盔的地方，畫在頭骨後面；沒有它，臉旁邊會透出背景
    a=q[...,3]>110;up=np.maximum.accumulate(a,0);l=np.maximum.accumulate(a,1);r=np.maximum.accumulate(a[:,::-1],1)[:,::-1];g=up&l&r&~a;g[:int(a.shape[0]*top)]&=False;
    if xr:g[:,:int(a.shape[1]*xr[0])]=False;g[:,int(a.shape[1]*xr[1]):]=False
    L,c=nd.label(nd.binary_opening(g,iterations=2));sz=nd.sum(g,L,range(1,c+1));m=np.isin(L,[j+1 for j in range(c) if sz[j]>sz.max()*mn])
    ys=np.where(m.any(1))[0];y0,y1=ys[0],ys[-1];yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]];xs=np.where(m.any(0))[0];cx,hw=(xs[0]+xs[-1])/2,(xs[-1]-xs[0])/2+1;m&=yy<y1-(y1-y0)*.16*(1-np.clip(abs(xx-cx)/hw,0,1)**2)
    m=nd.binary_dilation(m,iterations=5)&(m|a);o=np.zeros_like(q);t=np.clip((yy-y0)/(y1-y0),0,1)[...,None];o[...,:3]=np.clip(np.float32(col)*(.10+.20*t)+8,0,255).astype(np.uint8);o[...,3]=(cv2.GaussianBlur(m.astype(np.float32),(0,0),1)*255).astype(np.uint8);return o
def main():
    have=[n for n in N if os.path.exists(f'{R}set_{n}.png')];O={}
    H=rows(blobs(unkey(cv2.imread(R+'s_helm.png')),8),4);C=[q for _,_,q in rows(blobs(unkey(cv2.imread(R+'s_cape.png')),4),4)[0]];D=rows(blobs(unkey(cv2.imread(R+'s_dhelm.png')),2),2)[0]
    X1=rows(blobs(unkey(cv2.imread(R+'s_temple.png')),6),3)      # 第五套起：頭盔正反、披風、脛甲、靴子一張圖（3×2）
    X6=rows(blobs(grn(cv2.imread(R+'s_eclipse.png')),6),3);X1=dict(temple=X1,eclipse=X6)
    K=rows(blobs(unkey(cv2.imread(R+'s_helm34.png')),4),2);HX=dict(temple=K[0],eclipse=K[1])      # 側 45 度重畫的頭盔（v1.59.1）；新套裝也要照這個角度畫，不能畫正面
    for i,n in enumerate(N):
        if n in HX:f,b=nothin(HX[n][0][2])[:,::-1],HX[n][1][2][:,::-1]
        elif n in X1:f,b=nothin(X1[n][0][0][2])[:,::-1],X1[n][1][0][2]
        elif n=='dragon':f,b=nothin(D[0][2]),nothin(D[1][2])[:,::-1]
        else:f,b=nothin(H[0][i][2])[:,::-1],H[1][i][2]
        O[f'f_hs_{n}']=fit(f,round(f.shape[0]*300/f.shape[1]));
        if n!='dragon':O[f'l_hs_{n}']=lining(O[f'f_hs_{n}'],COL[n])
        O[f'b_hs_{n}']=fit(b,round(b.shape[0]*300/b.shape[1]));O[f'backs_{n}']=fit(X1[n][0][1][2] if n in X1 else C[i],460)
    # 一般頭盔與兜帽也補內襯（v1.59.2）：圖在 doll_parts，大小照原圖，位置和本體共用
    DP=cv2.cvtColor(np.array(Image.open(ROOT+'/assets/paint/doll_parts.webp').convert('RGBA')),cv2.COLOR_RGBA2BGRA);DF=json.loads(open(ROOT+'/data/paint_meta.js').read().split('"doll":')[1].split('"f":')[1].split('}')[0]+'}')
    for n,c,t,*xr in(('hood0',(120,140,150),.12),('hood1',(120,80,110),.12),('hood2',(90,110,60),.12),('helmet0',(130,125,120),.4),('helmet1',(110,150,170),.45),('helmet2',(50,130,190),.5,.38,1),('glad',(50,90,150),.45,.36,1)):x0,y0,w0,h0=DF['f_'+n];O['l_'+n]=lining(DP[y0:y0+h0,x0:x0+w0],c,t,.06,xr)
    LEG=None
    if os.path.exists(R+'s_leg.png'):LEG=rows(blobs(unkey(cv2.imread(R+'s_leg.png')),8),4)
    W=1400;x=y=rh=0;pos={}
    for k,s in sorted(O.items(),key=lambda t:-t[1].shape[0]):
        if x+s.shape[1]+3>W:x=0;y+=rh+3;rh=0
        pos[k]=[x,y,s.shape[1],s.shape[0]];x+=s.shape[1]+3;rh=max(rh,s.shape[0])
    A=np.zeros((y+rh,W,4),np.uint8)
    for k,(x,y,w,h) in pos.items():A[y:y+h,x:x+w]=O[k]
    br.save('look_set5',A);print('look_set5',A.shape)
    LP=br.legs();LG=dict(thigh=[(309,288),(323,292),(318,312),(315,331),(306,336),(294,336),(289,325),(293,314),(303,303)],shin=[(289,316),(312,316),(314,334),(306,360),(299,384),(291,386),(277,377),(285,350),(289,334)],foot=[(230,372),(258,363),(269,353),(289,353),(291,372),(287,389),(262,402),(230,402)]);FT=br.norm(doll.grid(cv2.imread(br.RAW+'doll0.png'),4,2)[0][0])
    def prem(q):q=q.astype(np.float32);q[...,:3]*=q[...,3:]/255;return q
    def place(q,box,rot=0):      # 把零件放進腿的座標（x0,y0,x1,y1）
        q=prem(q);h,w=q.shape[:2];x0,y0,x1,y1=box;k=min((x1-x0)/w,(y1-y0)/h)if rot is None else (y1-y0)/h;cx,cy=(x0+x1)/2,(y0+y1)/2;M=cv2.getRotationMatrix2D((w/2,h/2),rot or 0,k);M[0,2]+=cx-w/2;M[1,2]+=cy-h/2;return cv2.warpAffine(q,M,(br.W,br.H),flags=cv2.INTER_AREA)
    over=lambda a,b:b+a*(1-b[...,3:]/255)
    META={};ANC={}
    for n in have:
        im=cv2.imread(f'{R}set_{n}.png');g=doll.grid(im,4,2);P={};i=N.index(n);br.PALE=n=='temple'
        for s,c in(('f',g[0][0]),('b',g[1][0])):
            for k,a in br.side(br.norm(c),6,s=='b').items():P[s+'_'+k]=a
        for k,L in LG.items():
            a=br.fixmag((FT if k=='foot' else LP)*br.mask(L)[...,None]);q=cv2.cvtColor(br.rgbof(a),cv2.COLOR_BGR2HSV);red=(q[...,1]>115)&((q[...,0]<14)|(q[...,0]>160))&(q[...,2]>40);a=a*(1-np.clip(cv2.GaussianBlur(red.astype(np.float32),(0,0),.7)*1.3,0,1))[...,None]
            if LEG and k=='shin':a=over(a,place(X1[n][1][1][2] if n in X1 else LEG[0][i][2],(276,312,314,384),-9))
            if LEG and k=='foot':a=place(X1[n][0][2][2] if n in X1 else LEG[1][i][2],(228,346,296,402))
            P['l_'+k]=a
        Cc={};Oo={}
        for k,a in P.items():
            a=a.copy();a[a[...,3]<16]=0;ys,xs=np.where(a[...,3]>6);x0,y0,x1,y1=max(0,xs.min()-1),max(0,ys.min()-1),xs.max()+2,ys.max()+2;Cc[k]=a[y0:y1,x0:x1];Oo[k]=(int(x0),int(y0))
        At,pp=br.pack(Cc);br.save(f'rig_s{n}',br.unpre(At));META['s'+n]={k:[pp[k][0],pp[k][1],Cc[k].shape[1],Cc[k].shape[0],*Oo[k]] for k in Cc}
        sh,an=doll.body(im);br.save(f'doll_s{n}',sh);ANC['s'+n]=[[int(v) for v in r] for r in an];print(n,At.shape)
        # 圖示
        for sl,q in(('head',O[f'f_hs_{n}']),('neck',O[f'backs_{n}']),('armor',None)):
            if q is None:q=br.unpre(br.norm(g[0][0]));m=(1-br.mask(br.HEAD_F,0));q=q.astype(np.float32);q[...,3]*=m;q=q.astype(np.uint8);ys,xs=np.where(q[...,3]>60);q=q[max(ys.min(),170):352,xs.min():xs.max()]
            S=288;q=prem(q);h,w=q.shape[:2];k=(1.12 if sl=='armor' else .96)*S/max(h,w*(.8 if sl=='armor' else 1));M=np.float32([[k,0,S/2-w*k/2],[0,k,S*.52-h*k/2]]);t=cv2.warpAffine(q,M,(S,S),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);t=np.clip(t,0,255);yy,xx=np.mgrid[0:S,0:S];d=np.hypot(xx-S*.5,yy-S*.45)/S;col=np.array(COL[n],np.float32);b=np.array((24,20,20),np.float32)+col*(np.clip(1-d*1.3,0,1)[...,None]**1.4)*.62+col*cv2.GaussianBlur(t[...,3],(0,0),16)[...,None]/255*.4
            o=b*(1-t[...,3:]/255)+t[...,:3];o=cv2.resize(np.clip(o,0,255),(144,144),interpolation=cv2.INTER_AREA).astype(np.uint8);br.save(f'i_gs_{n}_{sl}',np.dstack([o,np.full((144,144),255,np.uint8)]))
    g=cv2.imread(R+'s_halo.png').astype(np.float32);Hh,Ww=g.shape[:2];F=np.zeros((768,512,4),np.uint8);G5={4:cv2.imread(R+'s_halo5.png').astype(np.float32),5:cv2.imread(R+'s_halo6.png').astype(np.float32)}
    for i,n in enumerate(N):
        r,c=divmod(i,2);q=g[r*Hh//2:(r+1)*Hh//2,c*Ww//2:(c+1)*Ww//2] if i<4 else cv2.resize(G5[i],(400,400),interpolation=cv2.INTER_AREA);m=q.max(2);b=m>60;ys=np.where(b.sum(1)>4)[0];xs=np.where(b.sum(0)>4)[0];cx,cy=(xs[0]+xs[-1])/2,(ys[0]+ys[-1])/2;M=np.float32([[256/370,0,128-cx*256/370],[0,256/370,128-cy*256/370]]);q=cv2.warpAffine(q,M,(256,256),flags=cv2.INTER_AREA);yy,xx=np.mgrid[0:256,0:256];q=q*np.clip((126-np.hypot(xx-128,yy-128))/10,0,1)[...,None];al=np.clip(q.max(2)*1.15-8,0,255);F[r*256:r*256+256,c*256:c*256+256]=np.dstack([np.clip(q*255/np.maximum(al[...,None],1),0,255),al]).astype(np.uint8)
    br.save('fxhalo3',F)
    open(ROOT+'/data/set_meta.js','w').write('/* tools/build_sets.py 自動產生 */\nconst LOOK_S='+json.dumps(pos)+',\n  RIG_S='+json.dumps(META,separators=(',',':'))+',\n  DOLL_S='+json.dumps(ANC,separators=(',',':'))+';\n')
main()
