import os
T0=os.environ.get('OUT','/home/claude/work')
ev("()=>{SAVE.lvl=45;for(let i=1;i<=11;i++)SAVE.clear['c'+i]=1;hurtP=()=>{};SAVE.sfx=false}")
ev("()=>startRun('c12',{diff:'n'})");pg.wait_for_function("RUN&&RUN.roomN===1&&RUN.state==='fight'",timeout=60000)
adv="n=>{for(let i=0;i<n*60;i++){G.time+=1/60;updWorld(1/60);step(1/60)}}"
from PIL import Image
L=[]
for n in (1,4,9,13,17,21,24,28):
    if n>1:
        ev("n=>{clearCombat();for(const e of enemies.slice()){e.dead=true}enterRoom(n)}",n);pg.wait_for_function("n=>RUN.roomN===n&&RUN.state!=='enter'&&RUN.state!=='trans'",arg=n,timeout=60000);pg.wait_for_timeout(500)
    ev("()=>{RUN.choosing=false;G.paused=false;document.querySelectorAll('.ov').forEach(o=>o.hidden=true);attack=()=>{};RUN.cq.length=0}");ev(adv,4.2);pg.wait_for_timeout(250)
    print(ev("()=>[RUN.roomN,RUN.type,GDN.sea,TRR.last,SNW.length,THN.length,GWD.on,GWD.st,enemies.filter(e=>!e.dead).map(e=>e.key.slice(1)+':'+e.state).join()]"));f=f'{T0}/c12_{n}.png';pg.screenshot(path=f);L.append(Image.open(f).convert('RGB'))
o=Image.new('RGB',(4*420,2*913))
for i,m in enumerate(L):o.paste(m.resize((420,913)),((i%4)*420,(i//4)*913))
o.save(T0+'/c12_all.png')
