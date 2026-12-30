"""亡者沙漠與王之試煉的美術：全部用遊戲內既有圖片改色、重排，不需要原圖。用法：python3 tools/build_desert.py"""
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
# 沙丘獵犬：黑底金紋
def hound(a):h,s,v=hsv(a);L=np.clip(v*1.05,0,1);o=mix(a,ramp(L,(18,12,16),(74,50,40),(196,142,74),(255,226,160)),np.full(L.shape,.86,np.float32));return mix(o,ramp(v,(20,80,90),(90,240,230)),rng(h,60,170)*(s>.35))
char('sandhound','bonehound',hound)
# 烈日祭司：白金長袍
def sun(a):h,s,v=hsv(a);cl=np.clip((.34-v)/.12,0,1)*0+rng((h+60)%360,20,80)*(s>.16);return mix(a,ramp(np.clip(v*1.9,0,1),(52,26,12),(190,120,34),(255,220,130),(255,250,225)),np.clip(cl,0,1)*.92)
char('sunpriest','sandpriest',sun)
# 聖甲蟲女王：紫黑甲殼、金紋
def queen(a):
    h,s,v=hsv(a);o=mix(a,ramp(np.clip(v*1.08,0,1),(14,6,22),(58,22,78),(150,58,150),(255,190,235)),np.full(v.shape,.9,np.float32));b=cv2.GaussianBlur(v,(0,0),2.2);ed=np.clip((b-v)*13-.12,0,1)*(a[...,3]>200);return mix(o,ramp(np.clip(v*2.2,0,1),(120,64,10),(255,196,70),(255,240,170)),ed*.85)
char('scarabking','blackscarab',queen,1.7)
# 沙海骸龍：琥珀翼膜
def sdr(a):h,s,v=hsv(a);return mix(a,ramp(np.clip(v*1.12,0,1),(34,14,8),(142,72,20),(240,170,62),(255,246,200)),rng(h,185,300)*np.clip((s-.18)/.2,0,1)*.95)
char('sanddragon','stardragon',sdr)
# 最終王：綠焰 → 緋紅，披風 → 暗紫，甲 → 黑金
def last(a):
    h,s,v=hsv(a);g=rng(h,70,200);o=mix(a,ramp(np.clip(v*1.15,0,1),(20,4,22),(108,10,46),(255,58,48),(255,214,150)),g*np.clip((s-.15)/.2,0,1));m=(1-g)*np.clip((.34-s)/.2,0,1);return mix(o,ramp(v,(8,6,14),(58,42,74),(168,128,150),(255,236,214)),m*.7)
char('lastking','boneking',last)
for n,src,f in(('sanddragon','stardragon',sdr),('lastking','boneking',last)):sv('f_'+n,f(rd('f_'+src)))
q=Image.open(A+'c_scarabking.webp').convert('RGBA');w=META['c_scarabking']['w'];h=META['c_scarabking']['h'];c=q.crop((int(w*.42),int(h*.02),int(w*.99),int(h*.02+w*.57))).resize((256,256),Image.LANCZOS)
yy,xx=np.mgrid[0:256,0:256]/255-.5;bg=ramp(np.clip(1.05-np.hypot(xx,yy)*1.5,0,1),(20,8,28),(150,70,60),(255,190,90));B=np.dstack([bg,np.full((256,256),255.)]).astype(np.uint8);B=Image.fromarray(B);B.alpha_composite(c);B.save(A+'f_scarabking.webp',quality=88)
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
open(ROOT+'data/desert_meta.js','w').write('/* tools/build_desert.py 自動產生：沙漠（DS_M）與王之試煉（TH_M）的物件、角色格子與對齊 */\nconst DS_M='+json.dumps(DS)+',TH_M='+json.dumps(TH)+';\nObject.assign(window.POF_PAINT_META,'+json.dumps(META)+');\nObject.assign(window.POF_ALIGN,'+json.dumps(ALN)+');\n')
