"""電腦版戰鬥操作台的球框：python3 tools/build_orb.py <原圖資料夾>（orb.png，洋紅底、中間也是洋紅）→ hd_orb.webp，印出洞的位置"""
import sys,os,re
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';src=open(R+'tools/build_camp.py').read()
i=src.index('def key(p');j=src.index('def box(a)');exec(src[i:j])
a=key(sys.argv[1]+'/orb.png');lb,n=nd.label(a[...,3]<60);h,w=a.shape[:2];k=lb[h//2,w//2];y,x=np.where(lb==k)
cx,r=(x.min()+x.max())/2,(np.percentile(x,99.9)-np.percentile(x,.1))/2;r=(x.max()-w/2);cy=y.min()+r   # 骷髏蓋住左下，用上緣和右緣定圓
cx=x.max()-r
Y,X=np.where(a[...,3]>24);x0,y0,x1,y1=X.min(),Y.min(),X.max()+1,Y.max()+1
im=Image.fromarray(a[y0:y1,x0:x1]);W=460;s=W/im.width;im=im.resize((W,round(im.height*s)),3);im.save(R+'assets/paint/hd_orb.webp',quality=88,method=6)
print(im.size,'hole',round((cx-x0)*s,1),round((cy-y0)*s,1),round(r*s,1),os.path.getsize(R+'assets/paint/hd_orb.webp')//1024,'KB')
