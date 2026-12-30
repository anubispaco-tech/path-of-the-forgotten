"""新武器與翅膀（v1.25）→ assets/paint/look_x1.webp、data/look_meta.js"""
import sys,os,cv2,json,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
from paint_cut import grid,bbox
from build_rig import save
R='/home/claude/work/raw/'
def cut(c):b=bbox(c[...,3],20);return c[b[1]:b[3],b[0]:b[2]]
def fit(s,h=None,w=None):
    k=h/s.shape[0] if h else w/s.shape[1];s=s.astype(np.float32);s[...,:3]*=s[...,3:]/255;s=cv2.resize(s,(round(s.shape[1]*k),round(s.shape[0]*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);s[...,:3]=np.where(s[...,3:]>1,s[...,:3]*255/np.maximum(s[...,3:],1),0);return np.clip(s,0,255).astype(np.uint8)
def main():
    g=grid(cv2.imread(R+'weapx.png'),4,2);N=[['void','dragon','seraph','thunder'],['soul','moon','phoenix','eclipse']];O={}
    for r in(0,1):
        for c in range(4):
            s=cut(g[r][c]);s=s[:,::-1] if N[r][c] in('soul','moon') else s;O['w_x_'+N[r][c]]=fit(s,h=400)
    g=grid(cv2.imread(R+'wingx.png'),3,2);N=[['seraph','drake','phoenix'],['ghost','frost','night']]
    for r in(0,1):
        for c in range(3):
            s=cut(g[r][c]);w=s.shape[1];a=s[...,3].sum(0);m=w//2-20+int(np.argmin(a[w//2-20:w//2+20]))   # 以中縫為準左右等寬
            h=max(m,w-m);q=np.zeros((s.shape[0],2*h,4),np.uint8);q[:,h-m:h-m+w]=s;O['backx_'+N[r][c]]=q
    for k,s in O.items():      # 去掉殘留的洋紅邊
        n=k.split('_')[-1];q=s.astype(np.int16)
        if n in('dragon','seraph','phoenix','moon','drake'):q[...,0]=np.minimum(q[...,0],q[...,1]+4)
        elif n in('ghost','soul','frost','thunder'):q[...,2]=np.minimum(q[...,2],q[...,1]+4)
        if k=='backx_seraph':m=(q[...,2]-q[...,1])>45;q[...,1][m]=(q[...,2][m]*.84).astype(np.int16);q[...,0][m]=(q[...,2][m]*.52).astype(np.int16)      # 中縫的粉色光改金色
        O[k]=q.astype(np.uint8)
    W=1230;x=y=rh=0;pos={}
    for k,s in sorted(O.items(),key=lambda t:-t[1].shape[0]):
        if x+s.shape[1]+3>W:x=0;y+=rh+3;rh=0
        pos[k]=[x,y,s.shape[1],s.shape[0]];x+=s.shape[1]+3;rh=max(rh,s.shape[0])
    A=np.zeros((y+rh,W,4),np.uint8)
    for k,(x,y,w,h) in pos.items():A[y:y+h,x:x+w]=O[k]
    save('look_x1',A);open(ROOT+'/data/look_meta.js','w').write('/* tools/build_look.py 自動產生 */\nconst LOOK_X='+json.dumps(pos)+';\n');print(A.shape,pos)
if __name__=='__main__':main()
