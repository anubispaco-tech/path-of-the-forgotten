# 裝備光效素材：python3 tools/build_gleam.py → uk_fire4/5.webp（循環火框）、fx_smith.webp（鐵匠鎚）
import numpy as np
from PIL import Image,ImageEnhance
from scipy.ndimage import gaussian_filter,map_coordinates
N,F=132,18
rng=np.random.default_rng(7)
def tile(n,s):                                   # 上下左右都接得起來的雜訊
    a=gaussian_filter(rng.random((n,n)),s,mode='wrap');a-=a.min();return a/a.max()
A,B,C=tile(256,9),tile(256,4.5),tile(256,14)
yy,xx=np.mgrid[0:N,0:N].astype(float)
u,v=xx/N,yy/N
def smp(T,x,y):return map_coordinates(T,[(y*256)%256,(x*256)%256],order=1,mode='wrap')
def fire(name,cols,h0,emb):
    fr=[];E=[(rng.random()*.86+.07,rng.random(),rng.random()*.5+.5,rng.choice([-1,1])*rng.random()*.05)for _ in range(emb)]
    for i in range(F):
        t=i/F;w=(smp(C,u*1.1,v*.9+t)-.5)*.11       # 往上飄
        n=smp(A,(u+w)*2.0,v*.75+t)*.66+smp(B,(u+w)*2.0,v*.8+t*2)*.34
        n=np.clip((n-.28)/.5,0,1)
        # 離外框的距離：下緣火最高，兩側往上變細，上緣只剩火苗
        side=np.minimum(u,1-u);bot=1-v;top=v
        hb=h0*(1.05-.35*np.cos(u*6.28*1)**2);k=np.maximum.reduce([1-bot/hb,(1-side/(.155*(.55+.45*v))),(1-top/.10)*.55])
        f=np.clip(k*1.2+n*1.05-.98,0,1)
        f*=np.clip(np.minimum(np.minimum(u,1-u),np.minimum(v,1-v))/.018,0,1)
        q=np.clip(f*1.25,0,1)[...,None];c0,c1,c2=[np.array(c,float) for c in cols]
        rgb=np.where(q<.5,c0+(c1-c0)*q*2,c1+(c2-c1)*(q*2-1));al=np.clip(f*1.7,0,1)**1.15*.9
        for ex,ph,sz,dr in E:                       # 火星
            p=(ph+t)%1;cx,cy=ex+np.sin(p*6.28+ph*9)*.03+dr*p,1-p*.95;r=np.hypot(u-cx,v-cy)/(.017*sz);g=np.exp(-r*r)*np.sin(p*3.14)
            rgb=rgb+(np.array(c2)-rgb)*g[...,None];al=np.maximum(al,g)
        fr.append(Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8'),'RGBA'))
    fr[0].save(f'assets/paint/{name}.webp',save_all=True,append_images=fr[1:],duration=70,loop=0,quality=62,method=6,minimize_size=True)
    return fr
a=fire('uk_fire4',((170,70,8),(255,168,34),(255,244,186)),.30,7)
b=fire('uk_fire5',((120,6,20),(255,52,30),(255,214,150)),.38,9)
im=Image.open('assets/paint/doll_en4.webp').convert('RGBA').crop((2,2,110,320))
h=np.array(im).astype(float);l=h[...,:3]@[.3,.59,.11];iron=np.dstack([l*.80+14,l*.80+13,l*.82+14]);k=np.clip((yy_:=np.mgrid[0:h.shape[0],0:h.shape[1]][0])/h.shape[0]*6-2.0,0,1)[...,None]
wood=np.dstack([l*.62+34,l*.44+20,l*.28+10]);h[...,:3]=np.clip(iron*(1-k)+wood*k,0,255);Image.fromarray(h.astype('uint8')).save('assets/paint/fx_smith.webp',quality=88)
S=Image.new('RGB',(1200,330),(28,34,32))
for j,(fr,s) in enumerate(((a,4),(b,5))):
    for m in range(4):
        t=Image.open(f'assets/paint/uk_slot{s}.webp').convert('RGBA').resize((132,132));ic=Image.open('assets/paint/i_g_weapon0_2.webp').convert('RGBA').resize((92,92));t.paste(ic,(20,20));t.alpha_composite(fr[m*4]);S.paste(t.resize((150,150)),(m*160+6,j*160+6),t.resize((150,150)))
q=Image.open('assets/paint/fx_smith.webp');S.paste(q,(720,6),q);S.save('/tmp/fire.png')
