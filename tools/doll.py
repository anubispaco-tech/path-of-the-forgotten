"""紙娃娃：身體（光頭、空手）8 格＋頭飾＋武器。build.py 匯入；直接執行會輸出對位預覽"""
import cv2,numpy as np
from paint_cut import key,grid,bbox
DW,DH,BODY,FOOT=440,400,260,8     # 每格寬高、骷髏頭頂到腳底的像素、腳底留白
def rsz(s,k):
    s=s.astype(np.float32);s[...,:3]*=s[...,3:]/255;s=cv2.resize(s,(max(1,round(s.shape[1]*k)),max(1,round(s.shape[0]*k))),interpolation=cv2.INTER_AREA)
    s[...,:3]=np.where(s[...,3:]>0,s[...,:3]*255/np.maximum(s[...,3:],1),0);return np.clip(s,0,255).astype(np.uint8)
def body(im):
    """回傳 8 格長條與定位點 [頭中心x, 頭頂y, 頭寬, 拳頭x, 拳頭y]"""
    g=grid(im,4,2);C=g[0]+g[1];b0=bbox(C[0][...,3]);k=BODY/(b0[3]-b0[1]);sh=np.zeros((DH,DW*8,4),np.uint8);A=[]
    for i,c in enumerate(C):
        b=bbox(c[...,3]);s=rsz(c[b[1]:b[3],b[0]:b[2]],k);a=s[...,3]>90;h=s.shape[0]
        top=a[int(h*.08):int(h*.24)];xs=np.where(top.any(0))[0]
        # 頭部只取最長的連續段，避開舉起的手
        run=np.split(xs,np.where(np.diff(xs)>3)[0]+1);run=max(run,key=len);hx=(run[0]+run[-1])/2;hw=run[-1]-run[0]
        z=a[int(h*.3):int(h*.62)];w=a.shape[1];cols=np.where(z.any(0))[0]
        if i<4:e=cols[0];band=z[:,e:e+22]
        else:e=cols[-1];band=z[:,e-21:e+1]
        ys,xx=np.where(band);fy=ys.mean()+int(h*.3);fx=(e if i<4 else e-21)+xx.mean()+(2 if i<4 else -2)
        ox=int(round(DW/2-hx));oy=DH-FOOT-h;x0=max(0,ox);x1=min(DW,ox+w);sh[oy:oy+h,i*DW+x0:i*DW+x1]=s[:,x0-ox:x1-ox]
        A.append([round(hx+ox),oy,int(hw),round(fx+ox),round(fy+oy)])
    return sh,A
# 頭飾：w 寬度（頭寬的倍數）、x/y 位移（頭寬的倍數，y 以頭頂為 0、對準圖的上緣）
HEAD=dict(hat=dict(w=1.86,x=-.02,y=-.70),hood=dict(w=1.52,x=.02,y=-.19,flip=1),helmet=dict(w=1.72,x=-.03,y=-.38,flip=1))   # flip：前三格臉朝左，圖要鏡射
HEADB=dict(hat=dict(w=1.86,x=.02,y=-.70),hood=dict(w=1.48,x=0,y=-.19),helmet=dict(w=1.72,x=0,y=-.36))
# 武器：h 高度（身高的倍數）、g 握點（由上往下的比例）、a 傾斜角度（待機、走路、攻擊；往外為正）
WEAP=dict(staff=dict(h=1.12,g=.52,a=[6,10,24]),blade=dict(h=.80,g=.86,a=[28,34,60]),axe=dict(h=.86,g=.62,a=[26,30,54]),crossbow=dict(h=.62,g=.80,a=[30,34,58]))
def parts(im):
    g=grid(im,4,3);o={}
    for i,n in enumerate(WEAP):
        c=g[0][i];b=bbox(c[...,3]);s=c[b[1]:b[3],b[0]:b[2]];o['w_'+n]=rsz(s,BODY*WEAP[n]['h']/s.shape[0])
    for r,t in((1,'f_'),(2,'b_')):
        for i,n in enumerate(HEAD):c=g[r][i];b=bbox(c[...,3]);s=c[b[1]:b[3],b[0]:b[2]];o[t+n]=rsz(s,230/s.shape[1])
    return o
def over(d,s,x,y):
    x,y=int(round(x)),int(round(y));H,W=d.shape[:2];x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+s.shape[1]),min(H,y+s.shape[0])
    if x1<=x0 or y1<=y0:return
    q=s[y0-y:y1-y,x0-x:x1-x].astype(np.float32);a=q[...,3:]/255;t=d[y0:y1,x0:x1];t[:]=np.dstack([q[...,:3]*a+t[...,:3]*(1-a),255*(a+t[...,3:]/255*(1-a))])
def comp(sh,A,P,head,weap,cells=(0,1,3,4,5,7)):
    out=[]
    for i in cells:
        hx,hy,hw,fx,fy=A[i];bk=i>=4;d=np.zeros((DH,DW,4),np.float32)
        if weap:
            W=WEAP[weap];s=P['w_'+weap];ang=W['a'][0 if i%4==0 else 2 if i%4==3 else 1]*(1 if not bk else -1);h,w=s.shape[:2];D=2*max(h,w);m=np.zeros((D,D,4),np.float32);over(m,s,D/2-w/2,D/2-h*W['g']);pm=m.copy();pm[...,:3]*=pm[...,3:]/255
            pm=cv2.warpAffine(pm,cv2.getRotationMatrix2D((D/2,D/2),ang,1),(D,D));pm[...,:3]=np.where(pm[...,3:]>1,pm[...,:3]*255/np.maximum(pm[...,3:],1),0);over(d,pm,fx-D/2,fy-D/2)
        over(d,sh[:,i*DW:(i+1)*DW],0,0)
        if head:
            q=(HEADB if bk else HEAD)[head];s=P[('b_' if bk else 'f_')+head];s=s[:,::-1] if q.get('flip') and i<3 else s;k=hw*q['w']/s.shape[1];s=rsz(s,k);over(d,s,hx-s.shape[1]/2+q['x']*hw,hy+q['y']*hw)
        bg=np.full((DH,DW,3),(70,62,58),np.float32);a=d[...,3:]/255;out.append((d[...,:3]*a+bg*(1-a)).astype(np.uint8))
    return np.hstack(out)
if __name__=='__main__':
    P=parts(cv2.imread('raw/gparts.png'));R=[]
    for n,hd,wp in((0,'hat','staff'),(1,'hood','blade'),(2,'helmet','axe'),(3,'hood','crossbow')):
        sh,A=body(cv2.imread(f'raw/doll{n}.png'));print(n,A);R.append(comp(sh,A,P,hd,wp))
    cv2.imwrite('shots/doll.jpg',cv2.resize(np.vstack(R),None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA))
