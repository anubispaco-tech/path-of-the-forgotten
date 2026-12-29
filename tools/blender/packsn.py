import json,math
from PIL import Image
import numpy as np
D='/home/claude/work/bl/sn/';O='/home/claude/path-of-the-forgotten/assets/paint/'
SC=dict(pine1=5.6,pine2=4.6,dead=4.6,ice=3.8,spire=5.6,arch=5.4,rock=3.6);N=['pine1','pine2','dead','ice','spire','grave','sword','arch','col','rock','camp','totem']
W=1536;x=y=2;rowh=0;F={};B={};Hh={};L=[]
for n in N:
    im=Image.open(D+n+'.png').convert('RGBA');a=np.asarray(im)[...,3]>40;ys,xs=np.where(a);s=SC.get(n,4.);px=440/s
    y1=ys.max()+3;y0=max(0,ys.min()-2);cx=220;hw=int(max(cx-xs.min(),xs.max()-cx))+3;im=im.crop((cx-hw,y0,cx+hw,y1))
    base=220+s*.32*math.cos(math.radians(38))*px   # 地面原點在圖上的位置
    L.append((n,im,(y1-base)/(y1-y0),(y1-y0)/px/math.cos(math.radians(42.4))))
L.sort(key=lambda t:-t[1].height)
S=Image.new('RGBA',(W,1400))
for n,im,b,hh in L:
    if x+im.width+2>W:x=2;y+=rowh+2;rowh=0
    S.paste(im,(x,y));F[n]=[x,y,im.width,im.height];B[n]=round(b,3);Hh[n]=round(hh,2);x+=im.width+2;rowh=max(rowh,im.height)
H=y+rowh+2;S=S.crop((0,0,W,H));S.save(O+'snowprops.webp',quality=86,method=6)
I=Image.new('RGBA',(1024,512))
for i,n in enumerate(['hammer','blade','arrow','shield','hsword','trap','hawk','axe']):I.paste(Image.open(D+n+'.png').resize((256,256),1),(i%4*256,i//4*256))
I.save(O+'enitems.webp',quality=86,method=6)
A=Image.new('RGBA',(1100,360));X=2;G={}
for n,h in(('whammer',262),('wfrost',340),('wscythe',335),('wbow',262)):
    im=Image.open(D+n+'.png').rotate(90,expand=True);im=im.crop(im.getbbox());r=h/im.height;im=im.resize((int(im.width*r),h),1);A.paste(im,(X,2));G[n]=[X,2,im.width,h];X+=im.width+6
A=A.crop((0,0,X,346));A.save(O+'doll_en.webp',quality=90,method=6)
open('/home/claude/path-of-the-forgotten/data/snow_meta.js','w').write('/* tools/blender/packsn.py 自動產生：雪原物件（f 位置、b 底部比例、h 世界高度）、專屬武器圖 */\nconst SN_M='+json.dumps(dict(w=W,h2=H,f=F,b=B,h=Hh))+';\nconst DOLL_EN='+json.dumps(G)+';\n')
print(H,Hh,B,G)
bg=Image.new('RGBA',(W,H+900),(100,120,160,255));bg.alpha_composite(S);bg.alpha_composite(I,(0,H));bg.alpha_composite(A,(0,H+530));bg.convert('RGB').resize((W*2//3,(H+900)*2//3)).save('/tmp/sn.jpg')
