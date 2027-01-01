"""營地居民與過年布置（Gemini 原圖）。用法：python3 tools/build_campfolk.py <原圖資料夾>
v_a：鐵匠、守夜人、老奶奶；v_b：骨頭狗、小孩、舞獅（各 4 格）；v_p：燈籠串、餃子鍋、大鼓、雪羊、攤位、金桔；g_prop 的鞭炮"""
import sys,os,cv2,json,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT+'/tools')
from paint_cut import key,grid,bbox
from build_rig import save
from build_look import fit
R=sys.argv[1]+'/';rd=lambda n:cv2.imread(R+n+'.png')
def dem(im):
    f=im[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=(r>g*1.1)&(b>g*1.15)&(np.minimum(r,b)>40)&(b>r*.55);t=np.minimum(np.minimum(r,b),g*1.05);im=im.copy();f[...,0]=np.where(m,np.maximum(t,g*.9),b);f[...,2]=np.where(m,np.maximum(t,r*.8),r);im[...,:3]=np.clip(f,0,255).astype(np.uint8);return im
M={};rows=[];H=dict(smith=168,watch=172,granny=150,dog=92,kid=118,lion=150)
for s,ids in(('v_a','smith watch granny'),('v_b','dog kid lion')):
    for n,r in zip(ids.split(),grid(rd(s),4,3)):
        B=[bbox(c[...,3],30) for c in r];base=[b[3] for b in B];h=max(b[3]-b[1] for b in B);k=H[n]/h;w=max(max(c.shape[1]/2-b[0],b[2]-c.shape[1]/2) for c,b in zip(r,B));w=int(w)+4;cells=[]
        cx=[int(np.average(np.arange(c.shape[1]),weights=(c[int(b[1]+(b[3]-b[1])*.75):b[3],:,3]>60).sum(0)+1e-6)) for c,b in zip(r,B)]
        w=int(max(max(x-b[0],b[2]-x) for x,b in zip(cx,B)))+4
        for c,b,x in zip(r,B,cx):
            q=np.zeros((h+4,w*2,4),np.uint8);x0=x-w;s0=max(0,x0);e=min(c.shape[1],x0+w*2);hh=b[3]-b[1];q[h+2-hh:h+2,s0-x0:e-x0]=c[b[1]:b[3],s0:e];cells.append(fit(dem(q),h=round((h+4)*k)))
        im=np.concatenate(cells,1);M[n]=[0,0,cells[0].shape[1],cells[0].shape[0]];rows.append((n,im))
W=max(i.shape[1] for _,i in rows);y=0;A=np.zeros((sum(i.shape[0]+2 for _,i in rows),W,4),np.uint8)
for n,i in rows:A[y:y+i.shape[0],:i.shape[1]]=i;M[n][1]=y;y+=i.shape[0]+2
save('cp_folk',A);P={}
def prop(n,c,w):b=bbox(c[...,3],30);q=fit(dem(c[b[1]:b[3],b[0]:b[2]]),w=w);save('cp_'+n,q);P[n]=[q.shape[1],q.shape[0]]
g=grid(rd('v_p'),3,2)
for n,c,w in zip('nylant nypot nydrum nygoat nystall nytree'.split(),g[0]+g[1],(440,380,220,220,420,220)):prop(n,c,w)
prop('nycrack',grid(rd('g_prop'),4,3)[1][0],130)
open(ROOT+'/data/campfolk_meta.js','w').write('/* tools/build_campfolk.py 自動產生：營地居民 [x,y,寬,高]（每列 4 格）與過年布置 */\nconst CF_M='+json.dumps(M)+',CF_P='+json.dumps(P)+';\n');print(A.shape,M,P)
