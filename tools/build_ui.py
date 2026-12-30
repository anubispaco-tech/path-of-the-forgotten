"""介面素材（v1.26）：石板、骨片、木板、紅布等 → assets/paint/uk_*.webp。原圖 uislab、uibars、uibits"""
import sys,os,cv2,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
from paint_cut import key,bbox
from build_look import fit
from PIL import Image
R=(sys.argv[1] if len(sys.argv)>1 else '/home/claude/work/raw')+'/'
def sv(n,a,q=88):Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA)).save(f'{ROOT}/assets/paint/uk_{n}.webp',quality=q,method=6)
def clean(a):      # 洋紅殘邊壓掉
    q=a.astype(np.int16);m=(np.minimum(q[...,0],q[...,2])-q[...,1])>14;g=q[...,1];q[...,0][m]=g[m];q[...,2][m]=np.minimum(q[...,2][m],g[m]+20);return q.astype(np.uint8)
def crop(a):b=bbox(a[...,3],60);return a[b[1]:b[3],b[0]:b[2]]
def mul(a,k):a=a.astype(np.float32);a[...,:3]*=k;return np.clip(a,0,255).astype(np.uint8)
if __name__=='__main__':
    s=clean(crop(key(cv2.imread(R+'uislab.png'))));h,w=s.shape[:2];m=np.zeros((h,w),np.float32);d=int(w*.092);cv2.rectangle(m,(d,d),(w-d,h-d),1,-1);m=cv2.GaussianBlur(m,(0,0),7)
    f=s.astype(np.float32);k=.80*(1-m)+.50*m;f[...,:3]*=k[...,None];sv('slab',fit(np.clip(f,0,255).astype(np.uint8),w=480),86)
    B=key(cv2.imread(R+'uibars.png'));a=B[...,3]>90;rows=np.where(a.sum(1)>200)[0];g=np.split(rows,np.where(np.diff(rows)>8)[0]+1);print(len(g))
    for n,r in zip(('bone','wood','cloth','slate','moss','iron'),[x for x in g if len(x)>30]):
        c=clean(crop(B[max(0,r[0]-6):r[-1]+7]));c=mul(c,{'cloth':.92,'moss':.95,'slate':.82}.get(n,1));sv(n,fit(c,w=420))
    T=key(cv2.imread(R+'uibits.png'));H=T.shape[0]//3
    for i,n in enumerate(('slot','slotb','ring','parch','plate','boner','grave','tag','seal')):
        c=clean(crop(T[i//3*H:(i//3+1)*H,i%3*H:(i%3+1)*H]));c=mul(c,{'slot':.8,'grave':.8,'parch':.95}.get(n,1));sv(n,fit(c,w=168))
