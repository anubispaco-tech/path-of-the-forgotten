"""法師（火、冰）18 招的圖示：Gemini 兩張 3×3 原圖 → i_s_*.webp。用法：python3 tools/build_mageicons.py <原圖資料夾>"""
import sys,os,numpy as np,cv2
from PIL import Image
R=sys.argv[1]+'/';A=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets/paint/')
IC={'ich':'fbolt ring scorch rain orbs ignite breath comet avatar','icf':'ibolt nova bliz lance ward shatter spikes zero orb'}
def runs(v):
    b=np.r_[0,(v>9).astype(int),0];d=np.diff(b);L=[(a,z) for a,z in zip(np.where(d==1)[0],np.where(d==-1)[0]) if z-a>200];assert len(L)==3,L;return L
for s,ids in IC.items():
    im=np.asarray(Image.open(R+s+'.png').convert('RGB'));g=im.max(-1).astype(float)
    xs=runs(np.median(g,0));ys=runs(np.median(g,1));k=iter(ids.split())
    for y0,y1 in ys:
        for x0,x1 in xs:
            m=min(x1-x0,y1-y0)-12;Image.fromarray(cv2.resize(im[y0+6:y0+6+m,x0+6:x0+6+m],(144,144),interpolation=cv2.INTER_AREA)).save(A+f'i_s_{next(k)}.webp',quality=86,method=6)
