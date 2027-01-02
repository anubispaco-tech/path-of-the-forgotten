# 全部頭飾（正反面）與武器（正面）放大檢查：en.py gear_audit.py 埠號 → work/ga_head.png、ga_weap.png
from PIL import Image
ev("()=>{SAVE.lvl=50;SAVE.telOff=true;for(let i=1;i<=14;i++)SAVE.clear['c'+i]=1;SAVE.cbs=0;SAVE.ending=1;SAVE.fxl='lo';SAVE.turnTip=9;switchTab('tabLook')}");pg.wait_for_timeout(1500)
K=ev("()=>{const F=PT.meta.doll;return [Object.keys(F.head).filter(k=>!k.startsWith('hs_')),Object.keys(F.weap)]}");print(K)
def one(m,t):
    ev("([m,t])=>{SAVE.mog=m;rebuildHero();TURN.to=t}",[m,t]);pg.wait_for_timeout(750);pg.screenshot(path='/home/claude/work/ga.png');return Image.open('/home/claude/work/ga.png').convert('RGB')
def sheet(L,n,c,name):
    w,h=L[0].size;o=Image.new('RGB',(c*w,-(-len(L)//c)*h))
    for i,m in enumerate(L):o.paste(m,(i%c*w,i//c*h))
    o.save('/home/claude/work/'+name)
import os
if os.environ.get('W')!='1':
    H=K[0];A=[]
    for t in(0,1):
        one({'armor':'0_1','head':H[0],'weapon':'staff1','neck':'none'},t);pg.wait_for_timeout(1000)
        A.append([one({'armor':'0_1','head':k,'weapon':'staff1','neck':'none'},t).crop((140,35,370,265)) for k in H])
    sheet([x for p in zip(*A) for x in p],0,8,'ga_head.png')
else:
    sheet([one({'armor':'0_1','head':'hat1','weapon':k,'neck':'none'},0).crop((90,35,420,360)) for k in K[1]],0,7,'ga_weap.png')
