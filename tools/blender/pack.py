import os,json,numpy as np
from PIL import Image
D='/home/claude/work/bl/';L=[Image.open(D+f'fr/{k}{i:02d}.png') for k,n in(('idle',12),('walk',12),('cast',20)) for i in range(n)]
u=np.max([np.asarray(m)[...,3] for m in L],0)>12;ys,xs=np.where(u);b=[max(0,xs.min()-3),max(0,ys.min()-3),xs.max()+4,ys.max()+4]
i0=np.asarray(L[0])[...,3]>100;y0=np.where(i0)[0];top,bot=y0.min(),y0.max();ax=np.where(i0[bot-40:bot])[1];w,h=int(b[2]-b[0]),int(b[3]-b[1]);cols=min(7,4096//w);rows=-(-len(L)//cols)
S=Image.new('RGBA',(cols*w,rows*h));[S.paste(m.crop([int(v) for v in b]),((i%cols)*w,(i//cols)*h)) for i,m in enumerate(L)]
os.makedirs(D+'__lab',exist_ok=True);S.save(D+'__lab/dragon.png');F=Image.open(D+'fx.png');F.crop((0,0,12*300,1020)).save(D+'__lab/fx.png')
M={'dragon':dict(w=w,h=h,cols=cols,rows=rows,body=int(bot-top),ax=float((ax.min()+ax.max())/2-b[0]),ay=float(bot-b[1]-8)),'fx':dict(w=300,h=340,n=12,base=.17)};json.dump(M,open(D+'__lab/meta.json','w'));print(M,S.size)
