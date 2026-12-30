"""亡者沙漠與王之試煉的物件、流沙、專屬武器：用遊戲內既有圖片改色、重排。角色在 build_desert2.py。用法：python3 tools/build_desert.py"""
import os,re,json,numpy as np,cv2
from PIL import Image,ImageFilter
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';A=ROOT+'assets/paint/'
s=open(ROOT+'data/paint_meta.js').read();M=json.loads(s[s.index('{'):s.rindex('}')+1]);s=open(ROOT+'data/paint_align.js').read();AL=json.loads(s[s.index('{'):s.rindex('}')+1]);META={};ALN={}
rd=lambda n:np.array(Image.open(A+n+'.webp').convert('RGBA')).astype(np.float32)
def sv(n,a,q=88):Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(A+n+'.webp',quality=q,method=6)
def hsv(a):h=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32);return h[...,0]*2,h[...,1]/255,h[...,2]/255
def ramp(L,*c):   # 明度 → 顏色
    xs=np.linspace(0,1,len(c));return np.dstack([np.interp(L,xs,[k[i] for k in c]) for i in range(3)])
def mix(a,col,m):o=a.copy();o[...,:3]=a[...,:3]*(1-m[...,None])+col*m[...,None];return o
rng=lambda h,a,b,s=18:np.clip((h-a)/s+.5,0,1)*np.clip((b-h)/s+.5,0,1)
def char(new,src,f,scale=1):
    a=f(rd('c_'+src));m=dict(M['c_'+src])
    if scale!=1:
        n=m['n'];w=round(m['w']*scale);hh=round(m['h']*scale);im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((w*n,hh),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,90,2));a=np.array(im).astype(np.float32);m.update(w=w,h=hh,body=round(m['body']*scale),pad=round(m['pad']*scale))
    sv('c_'+new,a);META['c_'+new]=m
    if 'c_'+src in AL:ALN['c_'+new]=AL['c_'+src]
# 物件
P=M['props'];im=Image.open(A+'props.webp').convert('RGBA')
def warm(a,k=.62,c=((40,24,14),(150,104,58),(236,196,132),(255,240,205))):h,s,v=hsv(a);return mix(a,ramp(v,*c),np.full(v.shape,k,np.float32))
idt=lambda a:a
def atlas(name,L,W):
    it=[];F={};bs={};hs={}
    for n,src,hh,b,f in L:
        x,y,w,h=P['f'][src];c=np.array(im.crop((x,y,x+w,y+h))).astype(np.float32);ys,xs=np.where(c[...,3]>16);c=f(c[ys.min():ys.max()+1,xs.min():xs.max()+1]);k=min(hh*62/c.shape[0],1.5);it.append((n,Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((round(c.shape[1]*k),round(c.shape[0]*k)),Image.LANCZOS)));bs[n]=b;hs[n]=hh
    it.sort(key=lambda t:-t[1].height);x=y=2;rh=0
    for n,c in it:
        if x+c.width+4>W:x=2;y+=rh+4;rh=0
        F[n]=[x,y,c.width,c.height];x+=c.width+4;rh=max(rh,c.height)
    at=Image.new('RGBA',(W,y+rh+2))
    for n,c in it:at.paste(c,F[n][:2])
    at.save(A+name+'.webp',quality=88,method=6);return dict(w=W,h2=at.height,f=F,b=bs,h=hs)
DS=atlas('dsprops',[('dcol','dcol',5.2,.16,idt),('dobel','dobel',6,.16,idt),('dbust','dbust',4.2,.18,idt),('dsarco','dsarco',2.5,.3,idt),('dtomb','dtomb',2.9,.2,idt),('dbraz','dbraz',3,.2,idt),('dcrate','dcrate',2.5,.3,idt),('dribs','ribcage',3.3,.24,lambda a:warm(a,.45)),('dskull','skulls',2.1,.26,lambda a:warm(a,.35)),('dhead','shead',3.2,.28,lambda a:warm(a,.8)),('darch','sarch',5.8,.16,lambda a:warm(a,.8)),('dking','tking',6.2,.16,lambda a:warm(a,.95)),('dtree','deadtree',4.6,.14,lambda a:warm(a,.55)),('drock','bogrock',2.3,.28,lambda a:warm(a,.92)),('dgold','goldpile',1.5,.3,idt)],1280)
TH=atlas('thprops',[('tpil','tpil',5.4,.16,idt),('tking','tking',6,.16,idt),('tbanner','tbanner',4.6,.1,idt),('tbraz','tbraz',3.2,.2,idt),('tarmor','tarmor',3.6,.16,idt),('tcoffin','tcoffin',2.5,.3,idt),('tthrone','tthrone',4,.2,idt),('tcrowns','tcrowns',1.8,.3,idt),('tbones','bones',2,.3,idt)],1024)
# 流沙：旋轉的沙渦，中心深
S=384;yy,xx=np.mgrid[0:S,0:S].astype(np.float32)/S*2-1;r=np.hypot(xx,yy);t=np.arctan2(yy,xx);n=lambda k,sd:cv2.resize(np.pad(np.random.default_rng(sd).random((k,k),np.float32),((0,1),(0,1)),'wrap'),(S,S),interpolation=cv2.INTER_CUBIC)
w=.5+.5*np.sin(t*3+np.log(r+.06)*9+(n(9,1)-.5)*1.6);w2=.5+.5*np.sin(t*7+np.log(r+.06)*15+(n(16,2)-.5)*2);L=np.clip(.18+.62*r**.8+(w-.5)*.34+(w2-.5)*.14,0,1);al=np.clip((.94-r+(n(12,3)-.5)*.1)/.1,0,1)
sv('quicksand',np.dstack([ramp(L,(30,16,8),(112,68,30),(196,140,72),(240,204,138)),al*255]))
# 專屬武器：沙漠金青、遠征虛空紫
D=rd('doll_en3');H=D.shape[0]//2;base=D[:H];h,s,v=hsv(base);m=np.clip((s-.2)/.2,0,1)
de=mix(base,ramp(np.clip(v*1.05,0,1),(40,20,8),(176,104,24),(255,206,92),(236,255,244)),m);tr=mix(base,ramp(np.clip(v*1.05,0,1),(18,4,30),(120,18,110),(255,70,120),(255,226,214)),m);sv('doll_en4',np.vstack([D,de,tr]),92)
p=ROOT+'data/en_meta.js';e=open(p).read();J=json.loads(re.search(r'const DOLL_EN=(\{.*?\});',e)[1]);J={k:x for k,x in J.items() if k[0] in 'wv'}
for k in [k for k in J if k[0]=='w']:x=J[k];J['d'+k[1:]]=[x[0],x[1]+2*H,x[2],x[3]];J['t'+k[1:]]=[x[0],x[1]+3*H,x[2],x[3]]
open(p,'w').write(re.sub(r'const DOLL_EN=\{.*?\};','const DOLL_EN='+json.dumps(J)+';',e))
open(ROOT+'data/desert_meta.js','w').write('/* tools/build_desert.py 自動產生：沙漠（DS_M）與王之試煉（TH_M）的物件、角色格子與對齊 */\nconst DS_M='+json.dumps(DS)+',TH_M='+json.dumps(TH)+';\n')
