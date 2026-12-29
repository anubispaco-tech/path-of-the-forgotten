# 對齊走路圖：同一角色各格的身體左右偏移，寫進 data/paint_align.js（占格寬的比例）
# 做法：拿走路格與待機格比對上半身的顏色，找重疊最好的位移；攻擊格不動
import json,os,numpy as np
from PIL import Image
s=open('data/paint_meta.js').read();M=json.loads(s[s.index('{'):s.rindex('}')+1]);A='assets/paint/'
def cells(f,n):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32);w=a.shape[1]//n;return[a[:,i*w:(i+1)*w] for i in range(n)],w
def feet(c):
    m=c[:,:,3]>110;ys=np.where(m.any(1))[0];H=ys[-1]-ys[0];r=m[ys[0]+int(H*.55):ys[-1]+1].sum(0).astype(float);x=np.arange(len(r));c0=(r*x).sum()/r.sum();return c0-len(r)/2
def shift(a,b,w):           # b 要移多少才貼上 a
    def up(c):
        m=c[:,:,3]>110;ys=np.where(m.any(1))[0];y0=ys[0];H=ys[-1]-y0;q=c[y0:y0+int(H*.62)].copy();q[:,:,:3]*=(q[:,:,3:]>110);return q
    p,q=up(a),up(b);h=min(len(p),len(q));p,q=p[:h:2],q[:h:2];best=None;R=int(w*.24)
    for d in range(-R,R+1,2):
        x0,x1=max(0,d),min(w,w+d);P=p[:,x0:x1];Q=q[:,x0-d:x1-d];ma=P[:,:,3]>110;mb=Q[:,:,3]>110;both=ma&mb;e=(np.abs(P[:,:,:3]-Q[:,:,:3]).sum(2)*both).sum()/255/3+(p[:,:,3]>110).sum()*.55+(q[:,:,3]>110).sum()*.55-both.sum()*1.1
        if best is None or e<best[0]:best=(e,d)
    return best[1]
out={}
def do(k,f,n):
    C,w=cells(f,n);o=[0]*n
    for g in([0,1,2],[4,5,6]) if n==8 else([0,1,2],):
        b=feet(C[g[0]]);o[g[0]]=-b
        for i in g[1:]:o[i]=shift(C[g[0]],C[i],w)-b
        if n==8:o[g[0]+3]=-b
    if n in(4,6):
        for i in range(3,n):o[i]=o[0]
    out[k]=[round(float(x)/w,3) for x in o]
for k,v in M.items():
    if k.startswith('c_') and v.get('n') and os.path.exists(A+k+'.webp'):do(k,A+k+'.webp',v['n'])
do('c_hero_doll',A+'doll_0.webp',M['c_hero_doll']['n'])
open('data/paint_align.js','w').write('/* 由 tools/align.py 產生：各格的左右對齊（占格寬） */\nwindow.POF_ALIGN='+json.dumps(out,separators=(',',':'))+';\n');print(len(out),{k:out[k] for k in('c_icemin','c_courtnec','c_goblin','c_hero_doll','c_hero_lich','c_warden','c_bonehound')})
