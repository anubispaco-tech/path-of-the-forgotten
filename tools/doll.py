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
# 階級 0（普通優良）、2（傳說神話）與特殊造型；原本的一套改名為階級 1
def tiers():
    global WEAP,HEAD,HEADB
    W={k+'1':v for k,v in WEAP.items()}
    W.update(staff0=dict(h=1.02,g=.55,a=[6,10,24]),blade0=dict(h=.72,g=.87,a=[28,34,60]),axe0=dict(h=.66,g=.66,a=[26,30,54]),crossbow0=dict(h=.60,g=.80,a=[30,34,58]),
      staff2=dict(h=1.30,g=.56,a=[6,10,24]),blade2=dict(h=1.0,g=.88,a=[26,32,58]),axe2=dict(h=1.0,g=.66,a=[24,28,52]),crossbow2=dict(h=.80,g=.80,a=[30,34,58]),trident=dict(h=1.34,g=.56,a=[8,12,40]))
    F={k+'1':v for k,v in HEAD.items()};B={k+'1':v for k,v in HEADB.items()}
    F.update(hat0=dict(w=1.80,x=-.02,y=-.62),hood0=dict(w=1.55,x=.02,y=-.20,flip=1),helmet0=dict(w=1.36,x=.02,y=-.20,flip=1),
      hat2=dict(w=1.98,x=-.02,y=-.78),hood2=dict(w=1.72,x=.03,y=-.20,flip=1),helmet2=dict(w=1.92,x=-.10,y=-.56,flip=1),glad=dict(w=1.50,x=-.14,y=-.92,flip=1),crown=dict(w=1.42,x=0,y=-.62))
    B.update(hat0=dict(w=1.80,x=.02,y=-.62),hood0=dict(w=1.50,x=0,y=-.20),helmet0=dict(w=1.36,x=0,y=-.18),
      hat2=dict(w=1.98,x=.02,y=-.80),hood2=dict(w=1.66,x=0,y=-.20),helmet2=dict(w=1.90,x=.10,y=-.52),glad=dict(w=1.30,x=0,y=-.86),crown=dict(w=1.42,x=0,y=-.62))
    WEAP,HEAD,HEADB=W,F,B
# 背飾：w 寬（頭寬倍數）、y 肩膀位置（頭頂往下，頭寬倍數）、a 圖上對準肩膀的高度比例
BACK=dict(back0_1=dict(w=1.62,y=1.02,a=.03),back1_1=dict(w=1.62,y=1.02,a=.05),back2_1=dict(w=2.7,y=1.35,a=.45),back3_1=dict(w=2.6,y=1.35,a=.55),
  back0_2=dict(w=3.1,h=3.5,y=1.3,a=.5),back1_2=dict(w=1.95,h=2.12,y=.98,a=.04),back2_2=dict(w=3.3,h=3.5,y=1.3,a=.5),back3_2=dict(w=3.1,h=3.5,y=1.3,a=.5),back_champ=dict(w=2.05,h=2.12,y=.98,a=.04))
def parts2(gp,gw,gh,gc,gx):
    """全部零件；鍵：w_*、f_*、b_*、back*"""
    o={}
    for k,v in parts(gp).items():o[k+'1']=v
    tiers();cut=lambda c:(lambda b:c[b[1]:b[3],b[0]:b[2]])(bbox(c[...,3]))
    for r,t in((0,'0'),(1,'2')):
        for i,n in enumerate('staff blade axe crossbow'.split()):s=cut(grid(gw,4,2)[r][i]);o['w_'+n+t]=rsz(s,BODY*WEAP[n+t]['h']/s.shape[0])
    G=grid(gh,3,4)
    for r,t in((0,'f_%s0'),(1,'b_%s0'),(2,'f_%s2'),(3,'b_%s2')):
        for i,n in enumerate(('hat','hood','helmet')):s=cut(G[r][i]);o[t%n]=rsz(s,200/s.shape[1])
    G=grid(gx,3,2)
    for n,r,c,w in(('f_glad',0,0,190),('b_glad',1,0,170),('f_crown',0,1,170),('b_crown',1,1,170)):s=cut(G[r][c]);o[n]=rsz(s,w/s.shape[1])
    s=cut(G[0][2]);o['w_trident']=rsz(s,BODY*WEAP['trident']['h']/s.shape[0]);s=cut(G[1][2]);o['back_champ']=rsz(s,190/s.shape[1])
    G=grid(gc,4,2)
    for r in(0,1):
        for c in range(4):n=f'back{c}_{r+1}';s=cut(G[r][c]);o[n]=rsz(s,84*BACK[n]['w']*1.02/s.shape[1])
    return o
def over(d,s,x,y):
    x,y=int(round(x)),int(round(y));H,W=d.shape[:2];x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+s.shape[1]),min(H,y+s.shape[0])
    if x1<=x0 or y1<=y0:return
    q=s[y0-y:y1-y,x0-x:x1-x].astype(np.float32);a=q[...,3:]/255;t=d[y0:y1,x0:x1];t[:]=np.dstack([q[...,:3]*a+t[...,:3]*(1-a),255*(a+t[...,3:]/255*(1-a))])
def comp(sh,A,P,head,weap,cells=(0,1,3,4,5,7),back=None):
    out=[]
    for i in cells:
        hx,hy,hw,fx,fy=A[i];bk=i>=4;d=np.zeros((DH,DW,4),np.float32)
        def bk_():
            if back:q=BACK[back];z=P[back];z=cv2.resize(z,(int(hw*q['w']),int(hw*(q.get('h') or q['w']*z.shape[0]/z.shape[1]))),interpolation=cv2.INTER_AREA);over(d,z,hx-z.shape[1]/2,hy+hw*q['y']-z.shape[0]*q['a'])
        if not bk:bk_()
        if weap:
            W=WEAP[weap];s=P['w_'+weap];ang=W['a'][0 if i%4==0 else 2 if i%4==3 else 1]*(1 if not bk else -1);h,w=s.shape[:2];D=2*max(h,w);m=np.zeros((D,D,4),np.float32);over(m,s,D/2-w/2,D/2-h*W['g']);pm=m.copy();pm[...,:3]*=pm[...,3:]/255
            pm=cv2.warpAffine(pm,cv2.getRotationMatrix2D((D/2,D/2),ang,1),(D,D));pm[...,:3]=np.where(pm[...,3:]>1,pm[...,:3]*255/np.maximum(pm[...,3:],1),0);over(d,pm,fx-D/2,fy-D/2)
        over(d,sh[:,i*DW:(i+1)*DW],0,0)
        if bk:bk_()
        if head:
            q=(HEADB if bk else HEAD)[head];s=P[('b_' if bk else 'f_')+head];s=s[:,::-1] if q.get('flip') and i<3 else s;k=hw*q['w']/s.shape[1];s=rsz(s,k);over(d,s,hx-s.shape[1]/2+q['x']*hw*(-1 if q.get('flip') and i<3 else 1),hy+q['y']*hw)
        bg=np.full((DH,DW,3),(70,62,58),np.float32);a=d[...,3:]/255;out.append((d[...,:3]*a+bg*(1-a)).astype(np.uint8))
    return np.hstack(out)
if __name__=='__main__':
    R=lambda n:cv2.imread(f'raw/{n}.png');P=parts2(R('gparts'),R('gw2'),R('gh2'),R('gcape'),R('gx'));O=[]
    for n,hd,wp,bk in((4,'hat2','staff2','back0_2'),(5,'hood2','crossbow2','back1_2'),(6,'helmet2','axe2','back2_2'),(7,'crown','blade2','back3_2'),(0,'hat0','staff0','back0_1'),(1,'hood0','crossbow0','back1_1'),(2,'helmet0','axe0','back2_1'),(3,'glad','trident','back_champ'),(3,'helmet1','blade0','back3_1')):
        sh,A=body(R(f'doll{n}'));O.append(comp(sh,A,P,hd,wp,back=bk))
    cv2.imwrite('shots/doll.jpg',cv2.resize(np.vstack(O),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
