"""Gemini 原圖 → 遊戲素材（assets/paint/*.webp + data/paint_meta.js）
用法：python tools/build_paint.py <原圖資料夾> <repo 根目錄>
原圖檔名：hero_*、m1–m5、boss_*、fl1–2、wl1–3、pr1–3、ic1–2、npc、title、map、camp、ban、fx1–2（皆 .png）
需要 opencv-python、numpy、pillow"""
import sys,os,json,cv2,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from paint_cut import key,grid,bbox
from PIL import Image
RAW,ROOT=sys.argv[1],sys.argv[2];OUT=ROOT+'/assets/paint/';os.makedirs(OUT,exist_ok=True)
META={};has=lambda n:os.path.exists(f'{RAW}/{n}.png');rd=lambda n:cv2.imread(f'{RAW}/{n}.png')
def bleed(im,n=6):
    """把顏色往透明區擴散，縮放取樣時才不會有黑邊"""
    a=im[...,3]>20;rgb=im[...,:3].copy()
    for _ in range(n):
        m=a.astype(np.uint8);w=cv2.blur(m.astype(np.float32),(3,3));s=cv2.blur(rgb.astype(np.float32)*m[...,None],(3,3));g=(~a)&(w>0)
        rgb[g]=(s[g]/w[g][:,None]).astype(np.uint8);a=a|g
    rgb[~a]=0;return np.dstack([rgb,im[...,3]])
def save(n,im,q=86):
    if im.shape[2]==4: im=bleed(im);Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA)).save(OUT+n+'.webp',quality=q,method=6,exact=True,alpha_quality=95)
    else: Image.fromarray(im[...,::-1]).save(OUT+n+'.webp',quality=q,method=6)
def strip(n,cells,H,back=False):
    """同一角色的多格：共用比例、腳底對齊、水平以重心置中"""
    bb=[bbox(c[...,3]) for c in cells];ref=max(b[3]-b[1] for b in bb[:1]);k=H/ref
    L=R=T=0
    cx=[]
    for c,b in zip(cells,bb):
        a=c[b[1]:b[3],b[0]:b[2],3].astype(np.float32);h=a.shape[0];low=a[int(h*.35):].sum(0);x=b[0]+(low*np.arange(len(low))).sum()/low.sum();cx.append(x)
        L=max(L,x-b[0]);R=max(R,b[2]-x);T=max(T,b[3]-b[1])
    hw=int(np.ceil(max(L,R)*k))+4;hh=int(np.ceil(T*k))+8;W=hw*2;sh=np.zeros((hh,W*len(cells),4),np.uint8)
    for i,(c,b,x) in enumerate(zip(cells,bb,cx)):
        s=c[b[1]:b[3],b[0]:b[2]];s=s.astype(np.float32);s[...,:3]*=s[...,3:]/255;s=cv2.resize(s,(max(1,round(s.shape[1]*k)),max(1,round(s.shape[0]*k))),interpolation=cv2.INTER_AREA)
        s[...,:3]=np.where(s[...,3:]>0,s[...,:3]*255/np.maximum(s[...,3:],1),0);s=np.clip(s,0,255).astype(np.uint8)
        px=i*W+hw-int(round((x-b[0])*k));py=hh-4-s.shape[0];px=max(i*W,min(px,(i+1)*W-s.shape[1]));sh[py:py+s.shape[0],px:px+s.shape[1]]=s
    save('c_'+n,sh);META['c_'+n]=dict(w=W,h=hh,n=len(cells),body=H,pad=4,**({'back':1} if back else {}))
    return sh[:,:W]
for f in sorted(os.listdir(RAW)):
    n=f[:-4]
    if n.startswith('hero_'):
        g=grid(rd(n),4,2);one=strip(n,g[0]+g[1],250,True);b=bbox(one[...,3]);save('h_'+n[5:],one[b[1]:b[3],b[0]:b[2]])
if has('doll0') and has('gparts'):   # 換裝用紙娃娃（js/gearlook.js 在遊戲裡合成）
    import doll;DA={}
    for i in range(8):
        if not has(f'doll{i}'):continue
        q,a=doll.body(rd(f'doll{i}'));save(f'doll_{i}',q);DA[i]=a
        if i<4:   # 階級 0：同一件褪色磨舊
            h=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);m=(h[...,1]>70)&((h[...,2]<225)|(h[...,1]>140))&~((h[...,0]>45)&(h[...,0]<88)&(h[...,2]>150));h[...,1][m]*=.5;h[...,2][m]=h[...,2][m]*.78+14;save(f'doll_{i}w',np.dstack([cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR),q[...,3]]))
        if i==0:   # 沒穿護甲時的舊紫袍：把緋紅轉成灰紫
            h=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2HSV);m=((h[...,1]>105)&((h[...,0]<9)|(h[...,0]>170)));h[...,0][m]=138;h[...,1][m]=(h[...,1][m]*.42).astype(np.uint8);h[...,2][m]=(h[...,2][m]*.72).astype(np.uint8);save('doll_d',np.dstack([cv2.cvtColor(h,cv2.COLOR_HSV2BGR),q[...,3]]));DA['d']=a
    P=doll.parts2(*[rd(n) for n in('gparts','gw2','gh2','gcape','gx')]);items=sorted(P.items(),key=lambda t:-t[1].shape[0]);W=2048;x=y=2;rh=0;F={}
    for k,s in items:
        if x+s.shape[1]+4>W:x=2;y+=rh+4;rh=0
        F[k]=[x,y,s.shape[1],s.shape[0]];x+=s.shape[1]+4;rh=max(rh,s.shape[0])
    at=np.zeros((y+rh+2,W,4),np.uint8)
    for k,s in P.items():x,y,w,h=F[k];at[y:y+h,x:x+w]=s
    save('doll_parts',at);print('doll_parts',at.shape);META['c_hero_doll']=dict(w=doll.DW,h=doll.DH,n=8,body=doll.BODY,pad=doll.FOOT,back=1);META['doll']=dict(a=DA,f=F,head=doll.HEAD,headb=doll.HEADB,weap=doll.WEAP,back=doll.BACK)
ROWS=dict(m1=['ghoul','guard','necro','minion'],m2=['zealot','priest','fanatic','barb'],m3=['ranger','assassin','mushnub','ghost'],m4=['hywirl','icemin','iceguard','frostghost'],m5=['golem','imp','merchant','mimic'],m6=['bogling','toad','hexer','wasp'],m7=['brute','goblin','bomber','gshaman'],m8=['rider','scrapbot','scarab','mummy'],m9=['stargoyle','skyknight','astromancer','marblegolem'],m10=['comet','royalguard','banshee','headsman'],m11=['bonehound','courtnec','gladiator','obgargoyle'])
for s,ids in ROWS.items():
    if has(s):
        g=grid(rd(s),4,4)
        for i,r in zip(ids,g):strip(i,r,210)
for b in ['warden','inquis','mushking','wyrm','demonR','demonB','hydra','goblin','star','king']:
    if has('boss_'+b):
        g=grid(rd('boss_'+b),3,2);strip(dict(goblin='goblinking',star='stardragon',king='boneking').get(b,b),g[0]+g[1],360)
# 第 8 章改色版：沿用既有角色，用色調分開（日後有新圖就從這裡拿掉）
def duo(im,dark,mid,light,k=.8):
    """依亮度重新上色：dark→mid→light（BGR），k 是新色比例"""
    f=im[...,:3].astype(np.float32);L=(f.mean(2)/255)[...,None];d,m,l=[np.array(c,np.float32) for c in(dark,mid,light)]
    n=np.where(L<.5,d+(m-d)*L*2,m+(l-m)*(L*2-1));o=im.copy();o[...,:3]=np.clip(f*(1-k)+n*k,0,255);return o
SAND=((22,34,52),(92,146,190),(196,232,250));OBS=((26,18,16),(96,66,48),(250,236,170));PRI=((38,16,30),(60,110,176),(190,232,252))
def variant(n,src,pal,k):
    p=OUT+'c_'+src+'.webp'
    if os.path.exists(p) and 'c_'+src in META:
        im=cv2.cvtColor(np.array(Image.open(p).convert('RGBA')),cv2.COLOR_RGBA2BGRA);save('c_'+n,duo(im,*pal,k));META['c_'+n]=dict(META['c_'+src])
variant('blackscarab','scarab',OBS,.85);variant('sandpriest','necro',PRI,.6);variant('dustdevil','hywirl',SAND,.8);variant('sandgolem','golem',SAND,.85)
def depink(c):
    """半透明的沙塵會透出洋紅底，改回沙色（這張圖本來就沒有粉紫色）"""
    f=c[...,:3].astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2];m=np.clip((np.minimum(b,r)-g-4)/14,0,1)[...,None];L=(g*.75+r*.25)[...,None]
    o=c.copy();o[...,:3]=np.clip(f*(1-m)+L*np.array([.66,.92,1.12],np.float32)*m,0,255).astype(np.uint8);return o
# 首領：等 boss_pharaoh.png（3×2 六格）；沒有的話先用放大的木乃伊佔位
if has('boss_pharaoh'):
    g=grid(rd('boss_pharaoh'),3,2);strip('pharaoh',[depink(c) for c in g[0]+g[1]],360)
elif has('m8'):
    g=grid(rd('m8'),4,4)[3];strip('pharaoh',[duo(c,(10,20,60),(40,150,220),(190,240,255),.45) for c in g],360)
# 地板：去邊、做成無縫
def seamless(t,S=768):
    m=int(min(t.shape[:2])*.035);t=t[m:-m,m:-m];t=cv2.resize(t,(S+S//6,S+S//6),interpolation=cv2.INTER_AREA).astype(np.float32);o=S//6
    r=np.linspace(0,1,o)[None,:,None];r=r*r*(3-2*r)
    x=t[:,:S].copy();x[:,:o]=t[:,:o]*r+t[:,S:S+o]*(1-r);y=x[:S].copy();rr=r.transpose(1,0,2);y[:o]=x[:o]*rr+x[S:S+o]*(1-rr);return y
def level(t,mean):
    """低頻亮度拉平＋統一明度，重複鋪貼才不會看到明暗格"""
    L=t.mean(2);b=cv2.GaussianBlur(np.tile(L,(3,3)),(0,0),90)[L.shape[0]:2*L.shape[0],L.shape[1]:2*L.shape[1]];t=t*(L.mean()/np.maximum(b,1))[...,None]**.8;t=t*(mean/t.mean());return np.clip(t,0,255).astype(np.uint8)
def calm(t,k):
    """壓低地板對比，彈幕和角色才看得清楚"""
    m=cv2.GaussianBlur(t,(0,0),40).astype(np.float32);return np.clip(m+(t-m)*k,0,255).astype(np.uint8)
def cool(t):
    """沼澤地板偏冷、降飽和，讓酸黃色毒息跳出來"""
    h=cv2.cvtColor(t,cv2.COLOR_BGR2HSV).astype(np.int16);h[...,0]=np.clip(h[...,0]+22,0,105);h[...,1]=h[...,1]*.62;return cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR)
def quad(im,c,r):
    H,W=im.shape[:2];return [im[H*j//r:H*(j+1)//r,W*i//c:W*(i+1)//c] for j in range(r) for i in range(c)]
for s,ids in dict(fl1=['crypt','abbey','grove','frost'],fl2=['abyss','grave','vault','runes'],fl3=['swamp','goblin','desert','sky'],fl4=['throne','arena']).items():
    if has(s):
        for i,q in zip(ids,quad(rd(s),2,2)):save('floor_'+i,(cool if i=='swamp' else np.asarray)(calm(level(seamless(q),dict(frost=104,abyss=66,runes=84,swamp=62,goblin=80,desert=96,sky=96,throne=62,arena=88).get(i,100)),dict(frost=.62,abyss=.6,runes=.75,swamp=.7,goblin=.75,desert=.6,sky=.6,throne=.75,arena=.7).get(i,.9))),80)
if has('fl2') and has('fl1'):
    t=cv2.imread(OUT+'floor_crypt.webp');h=cv2.cvtColor(t,cv2.COLOR_BGR2HSV);h[...,0]=90;h[...,1]=cv2.add(h[...,1]//2,35);save('floor_mine',cv2.convertScaleAbs(cv2.cvtColor(h,cv2.COLOR_HSV2BGR),alpha=.85),80)
# 牆：三條橫幅
for s,ids in dict(wl1=['crypt','abbey','abyss'],wl2=['grove','frost','mine'],wl3=['grave','vault','runes'],wl4=['swamp','goblin','desert'],wl5=['sky','throne','arena']).items():
    if not has(s):continue
    k=key(rd(s));p=(k[...,3]>60).mean(1);on=p>.5;seg=[];st=None
    for y,v in enumerate(list(on)+[False]):
        if v and st is None:st=y
        if not v and st is not None:
            if y-st>180:seg.append((st,y))
            st=None
    print(s,seg)
    for i,(a,b) in zip(ids,seg):
        top=a
        while top>0 and p[top-1]>.02:top-=1
        w=k[top:b-3];X=np.where((w[-60:,:,3]>200).mean(0)>.5)[0];w=w[:,X.min():X.max()+1];w[-40:,:,3]=np.maximum(w[-40:,:,3],0)
        w=cv2.resize(w,(1536,round(w.shape[0]*1536/w.shape[1])),interpolation=cv2.INTER_AREA);save('wall_'+i,w,84);META['wall_'+i]=dict(w=w.shape[1],h=w.shape[0])
        d=w[:,40:40+512];d=cv2.resize(d,(512,512),interpolation=cv2.INTER_AREA);save('side_'+i,d,80);META['side_'+i]=dict(w=512,h=w.shape[0])
# 物件圖集
PR=dict(pr1='pillar sarco tomb bones column rack crates candelabra shroom deadtree boulder spore pine icecry snowrock icegrave',pr2='spike totem cage brazier ribcage coffin skulls cross goldpile chest bust bars runeped shelf teal cart',pr3='campfire stall altar well chestopen obelisk sign lantern coin shard crystal heart wisp tent cauldron dummy',pr4='mangrove log wtotem boat reeds pitcher bogrock bogcage scrap tnt tower2 pot glamp cannon ore idol',pr5='scol starcl shead frock armil sarch saltar smeteor tpil tthrone tcoffin tbanner tarmor tcrowns tbraz tking')
items=[]
for s,ids in PR.items():
    if has(s):
        g=[c for r in grid(rd(s),4,4) for c in r]
        for i,c in zip(ids.split(),g):
            b=bbox(c[...,3]);c=c[b[1]:b[3],b[0]:b[2]];H=dict(coin=64,shard=72,crystal=80,heart=80,wisp=110).get(i,240);k=min(H/c.shape[0],300/c.shape[1]);
            f=c.astype(np.float32);f[...,:3]*=f[...,3:]/255;f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);f[...,:3]=np.where(f[...,3:]>0,f[...,:3]*255/np.maximum(f[...,3:],1),0);items.append((i,np.clip(f,0,255).astype(np.uint8)))
def blaze(c):
    """火焰（亮、飽和的暖色）轉藍，其餘部分改成砂岩"""
    h=cv2.cvtColor(c[...,:3],cv2.COLOR_BGR2HSV);m=((h[...,1]>120)&(h[...,2]>165)&((h[...,0]<34)|(h[...,0]>170))).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),2.2)[...,None]
    b=h.copy();b[...,0]=(98+(h[...,0].astype(int)%170)//4).astype(np.uint8);b[...,1]=cv2.subtract(h[...,1],50);b=cv2.cvtColor(b,cv2.COLOR_HSV2BGR).astype(np.float32);o=duo(c,*SAND,.9).astype(np.float32);o[...,:3]=o[...,:3]*(1-m)+b*m;return np.clip(o,0,255).astype(np.uint8)
SANDP=dict(dcol='column',dsarco='sarco',dtomb='tomb',dbust='bust',dobel='obelisk',dbraz='brazier',dcrate='crates')
for n,s in SANDP.items():
    for i,c in list(items):
        if i==s:items.append((n,blaze(c) if n=='dbraz' else duo(c,*SAND,.96 if n in('dobel','dcol','dtomb') else .75)))
if items:
    items.sort(key=lambda t:-t[1].shape[0]);W=2048;x=y=4;rowh=0;pos={}
    for i,c in items:
        h,w=c.shape[:2]
        if x+w+6>W:x=4;y+=rowh+6;rowh=0
        pos[i]=[x,y,w,h];x+=w+6;rowh=max(rowh,h)
    H=(y+rowh+4+15)//16*16
    A=np.zeros((H,W,4),np.uint8)
    for i,c in items:
        x,y,w,h=pos[i];A[y:y+h,x:x+w]=c
        if i in('coin','shard','crystal'):
            s=max(w,h)+8;q=np.zeros((s,s,4),np.uint8);q[(s-h)//2:(s-h)//2+h,(s-w)//2:(s-w)//2+w]=c;save('i_'+i,q)
    save('props',A,88);META['props']=dict(w=W,h=H,f=pos);print('props',A.shape)
# 圖示、立繪、橫幅：格線自動找黑線後內縮
def cells(im,c,r,inset):
    H,W=im.shape[:2];g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
    def lines(p,n,L):
        out=[0]
        for i in range(1,n):
            q=L*i//n;w=L//n//9;out.append(q-w+int(np.argmin(cv2.blur(p[q-w:q+w].reshape(-1,1),(1,5))[:,0])))
        return out+[L]
    xs=lines(g.mean(0),c,W);ys=lines(g.mean(1),r,H);o=[]
    for j in range(r):
        for i in range(c):
            q=im[ys[j]:ys[j+1],xs[i]:xs[i+1]];m=int(min(q.shape[:2])*inset);o.append(q[m:-m,m:-m])
    return o
def sq(q,S,top=False):
    h,w=q.shape[:2];s=min(h,w);y=0 if top else (h-s)//2;x=(w-s)//2;return cv2.resize(q[y:y+s,x:x+s],(S,S),interpolation=cv2.INTER_AREA)
IC=dict(ic1='multi front diag back pierce bounce side wall atk spd big crit frost fire chain plague elem nova orbit hp minion corpse command raise thorns regen bshield move mcast dodge trail ambush rain burst armor leech',
 ic2='heal weapon armorG ring head neck gold_t shard_t crystal_t dust xp rune box quest lock sweep play merge skull mask star camp mapi swords crown hour tower soul coffin book dragon shroomi snow demon bell grave')
icons=[]
for s,ids in IC.items():
    if has(s):
        for i,q in zip(ids.split(),cells(rd(s),6,6,.045)):
            if i.endswith('_t'):continue
            save('i_'+i,sq(q,112),84);icons.append(i)
if has('gicon'):   # 裝備圖示 g_<欄位><種類編號>，第 5 格是備用
    GI='weapon0 weapon1 weapon2 weapon3 - head0 head1 head2 armor0 armor1 armor2 armor3 ring0 ring1 ring2 ring3 neck0 neck1 neck2 neck3'.split()
    for i,q in zip(GI,cells(rd('gicon'),5,4,.035)):
        if i!='-':save('i_g_'+i,sq(q,144),86);icons.append('g_'+i)
if has('gicon2'):   # 階級 0（_0）、階級 2（_2）
    for i,q in zip([k+t for t in('_0','_2') for k in'weapon0 weapon1 weapon2 weapon3 head0 head1 head2 armor0 armor1 armor2 armor3 -'.split()],cells(rd('gicon2'),6,4,.04)):
        if i[0]!='-':save('i_g_'+i,sq(q,144),86);icons.append('g_'+i)
if has('ic3'):   # 第 1 列主動技，其餘是怪物詞條 af_*；af 圖集給頭上的標籤用
    AF='meteor thunder bonestorm gate af_berserk af_split af_shield af_toxic af_blink af_molten af_frozen af_arcane af_storm af_magnet af_vampire af_horn'.split();at=np.zeros((48,48*12,3),np.uint8)
    for j,(i,q) in enumerate(zip(AF,cells(rd('ic3'),4,4,.045))):
        save('i_'+i,sq(q,112),84);icons.append(i)
        if j>3:at[:,(j-4)*48:(j-3)*48]=sq(q,48)
    save('affix',at,88);META['affix']=[x[3:] for x in AF[4:]]
if has('ic4'):
    for i,q in zip(['starlight','crownact','gladi','laurel'],cells(rd('ic4'),2,2,.03)):save('i_'+i,sq(q,112),84);icons.append(i)
META['icons']=icons
if has('key'):
    for i,q in zip('ring reap spike vamp fate loop'.split(),cells(rd('key'),3,2,.04)):save('k_'+i,sq(q,160),86)
if has('npc2'):
    for i,q in zip(['mela','hydra','pika','goblinking'],cells(rd('npc2'),2,2,.02)):save('f_'+i,cv2.resize(q,(320,round(q.shape[0]*320/q.shape[1])),interpolation=cv2.INTER_AREA),82)
if has('m8') and not has('npc3'):   # 首領頭像佔位：木乃伊頭部特寫
    c=grid(rd('m8'),4,4)[3][0];b=bbox(c[...,3]);w=b[2]-b[0];s=int((b[3]-b[1])*.46);x=(b[0]+b[2])//2+int(w*.04);q=c[b[1]:b[1]+s,max(0,x-s//2):x-s//2+s];q=duo(q,(10,20,60),(40,150,220),(190,240,255),.45);a=q[...,3:]/255.;bg=np.full(q[...,:3].shape,(24,38,58),np.float32);save('f_pharaoh',cv2.resize((q[...,:3]*a+bg*(1-a)).astype(np.uint8),(320,320),interpolation=cv2.INTER_CUBIC),82)
if has('npc3'):
    for i,q in zip(['pharaoh','nefra','elian','stardragon'],cells(rd('npc3'),2,2,.02)):save('f_'+i,cv2.resize(q,(320,round(q.shape[0]*320/q.shape[1])),interpolation=cv2.INTER_AREA),82)
if has('ban2'):
    for i,q in zip(['swamp','goblin','desert','sky'],cells(rd('ban2'),2,2,.02)):save('b_'+i,cv2.resize(q,(560,round(q.shape[0]*560/q.shape[1])),interpolation=cv2.INTER_AREA),78);save('n_'+i,sq(q,128),80)
if has('por5'):
    for i,q in zip(['throne','arena','boneking','barnaby'],cells(rd('por5'),2,2,.02)):
        if i in('throne','arena'):save('b_'+i,cv2.resize(q,(560,round(q.shape[0]*560/q.shape[1])),interpolation=cv2.INTER_AREA),78);save('n_'+i,sq(q,128),80)
        else:save('f_'+i,cv2.resize(q,(320,round(q.shape[0]*320/q.shape[1])),interpolation=cv2.INTER_AREA),82)
if has('npc'):
    for i,q in zip('dorn aldric sylva khass morv merchant warden inquis mushking wyrm demonR demonB'.split(),cells(rd('npc'),4,3,.02)):
        q=cv2.resize(q,(320,round(q.shape[0]*320/q.shape[1])),interpolation=cv2.INTER_AREA);save('f_'+i,q,82)
if has('ban'):
    for i,q in zip('crypt abbey grove frost abyss grave vault runes tower'.split(),cells(rd('ban'),3,3,.02)):
        save('b_'+i,cv2.resize(q,(560,round(q.shape[0]*560/q.shape[1])),interpolation=cv2.INTER_AREA),78);save('n_'+i,sq(q,128),80)
    q=cv2.imread(OUT+'b_runes.webp');h=cv2.cvtColor(q,cv2.COLOR_BGR2HSV);h[...,0]=(h[...,0].astype(int)-26)%180;q=cv2.cvtColor(h,cv2.COLOR_HSV2BGR);save('b_mine',q,78);save('n_mine',sq(q,128),80)
for n,w in(('title',941),('map',900),('map2',900),('talbg',760),('camp',941)):
    if has(n):
        q=rd(n);q=cv2.resize(q,(w,round(q.shape[0]*w/q.shape[1])),interpolation=cv2.INTER_AREA);save(n,q,80)
META['camp']=dict(foot=.52)
for n in('fx1','fx2','fx3'):
    if has(n):
        q=cv2.resize(rd(n),(1024,1024),interpolation=cv2.INTER_AREA).astype(np.int16);q=np.clip((q-14)*1.06,0,255).astype(np.uint8)
        for i in range(1,4):q[i*256-3:i*256+3]=0;q[:,i*256-3:i*256+3]=0   # 格邊留黑，取樣不滲色
        save(n,q,86)
open(ROOT+'/data/paint_meta.js','w').write('/* tools/build_paint.py 自動產生 */\nwindow.POF_PAINT_META='+json.dumps(META,separators=(',',':'))+';\n')
print(sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1024,'KB',len(os.listdir(OUT)),'files')
