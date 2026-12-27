import cv2,numpy as np,json,sys,os
def key(im):
    """magenta key -> RGBA float-free uint8. im BGR"""
    f=im.astype(np.int16);b,g,r=f[...,0],f[...,1],f[...,2]
    # 背景實際顏色取四角中位數
    c=np.median(np.concatenate([f[:12].reshape(-1,3),f[-12:].reshape(-1,3)]),0)
    d=np.sqrt(((f-c)**2).sum(-1))
    m=np.minimum(r,b)-g                      # 洋紅程度
    bgm=float(min(c[2],c[0])-c[1])
    a=1-np.clip((m/bgm-.12)/.62,0,1)          # 0=背景
    hard=(d<60)
    # 只有跟背景相連的洋紅才透明（保住角色身上的紫色）
    near=((m/bgm>.45)|hard).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(near,connectivity=8)
    big=np.zeros(n,bool);
    for i in range(1,n):
        reg=st[i]
        if reg[4]>250: 
            big[i]= (d[lab==i].mean()<75)
    bg=big[lab].astype(np.uint8)
    zone=cv2.dilate(bg,np.ones((3,3),np.uint8),iterations=3)
    al=np.where(zone>0,a,1.0);al[(bg>0)&(d<70)]=0
    al=np.clip(al,0,1)
    hot=np.clip((m/bgm-.42)/.25,0,1);al=al*(1-hot);zone=np.maximum(zone,(hot>0).astype(np.uint8))
    # 光暈：從背景往內走，凡是還帶洋紅的連通像素都按比例變透明（深色描邊會擋住，不會吃到角色身上的紫色）
    soft=((m/bgm>.13)|(bg>0)).astype(np.uint8);n2,l2=cv2.connectedComponents(soft,connectivity=4)
    t2=np.zeros(n2,bool);t2[np.unique(l2[bg>0])]=True;t2[0]=False;halo=t2[l2]&(bg==0)
    al=np.where(halo,np.minimum(al,1-np.clip((m/bgm-.04)/.8,0,1)),al);zone=np.maximum(zone,halo.astype(np.uint8))
    # 去溢色：把邊緣混到的洋紅扣掉
    out=f.astype(np.float32);A=np.maximum(al,.05)[...,None]
    un=(out-(1-al[...,None])*c)/A
    e=(zone>0)[...,None]
    out=np.where(e,un,out)
    mm=np.minimum(out[...,2],out[...,0])-out[...,1]
    ex=np.where((zone>0)&(mm>8),(mm-8)*.95,0);out[...,2]-=ex;out[...,0]-=ex
    return np.dstack([np.clip(out,0,255),al*255]).astype(np.uint8)
def bbox(a,t=40):
    ys,xs=np.where(a>t); return (xs.min(),ys.min(),xs.max()+1,ys.max()+1) if len(xs) else None
def clean(cell,keepfrac=.004):
    """去掉鄰格跑進來的碎塊：保留最大塊與夠近夠大的塊"""
    a=(cell[...,3]>60).astype(np.uint8);n,lab,st,cen=cv2.connectedComponentsWithStats(cv2.dilate(a,np.ones((5,5),np.uint8)),connectivity=8)
    if n<2:return cell
    mi=1+np.argmax(st[1:,4]);H,W=a.shape;keep=np.zeros(n,bool);keep[mi]=True
    for i in range(1,n):
        x,y,w,h,s=st[i]
        edge=x<=1 or y<=1 or x+w>=W-1 or y+h>=H-1
        if not edge and s>30: keep[i]=True
        if edge and s>.25*st[mi,4]: keep[i]=True
    cell=cell.copy();cell[...,3]=np.where(keep[lab],cell[...,3],0);return cell
def grid(im,cols,rows):
    k=key(im);H,W=k.shape[:2];a=(k[...,3]>60)
    # 依實際留白找格線，避免固定切割切到手腳
    def cuts(prof,n,L):
        out=[0]
        for i in range(1,n):
            c=int(L*i/n);r=int(L/n*.22);seg=prof[c-r:c+r];m=seg.min();idx=np.where(seg<=m+.5)[0];
            out.append(c-r+int(idx[np.argmin(abs(idx-r))]))
        return out+[L]
    ys=cuts(a.sum(1),rows,H);res=[]
    for j in range(rows):
        band=k[ys[j]:ys[j+1]];xs=cuts((band[...,3]>60).sum(0),cols,W)
        res.append([clean(band[:,xs[i]:xs[i+1]]) for i in range(cols)])
    return res
