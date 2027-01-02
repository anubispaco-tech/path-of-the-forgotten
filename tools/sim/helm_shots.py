# 六套頭盔正反面放大比對：en.py helm_shots.py 埠號 → work/helm.png
import base64
ev("()=>{SAVE.lvl=50;SAVE.telOff=true;for(let i=1;i<=14;i++){SAVE.clear['c'+i]=1;SAVE.clear['c'+i+':h']=1}SAVE.cbs=0;SAVE.ending=1;SAVE.fxl='lo';for(const u of['slot:neck'])if(!SAVE.unl.includes(u))SAVE.unl.push(u);switchTab('tabLook')}");pg.wait_for_timeout(1200)
L=[]
from PIL import Image
for t in (0,1):
    for k in (None,'void','dragon','drown','rose','temple','eclipse'):
        ev("([k,t])=>{SAVE.inv=SAVE.inv.filter(i=>!i.set);for(const s of SET_SL)delete SAVE.eq[s];if(k)for(const sl of SET_SL){const it=setMake(k,sl,40,4);addGear(it);SAVE.eq[sl]=it.id}save();rebuildHero();showHubScene(true);renderHub();if(window.TURN||1)TURN.to=t}",[k,t]);pg.wait_for_timeout(1900)
        f=f'/home/claude/work/hm_{k}{t}.png';pg.screenshot(path=f);L.append(Image.open(f).convert('RGB').crop((150,40,360,330)))
w,h=L[0].size;o=Image.new('RGB',(7*w,2*h))
for i,m in enumerate(L):o.paste(m,(i%7*w,i//7*h))
o.save('/home/claude/work/helm.png')
