import os
from PIL import Image
ev("()=>{SAVE.lvl=45;for(let i=1;i<=12;i++)SAVE.clear['c'+i]=1;hurtP=()=>{};SAVE.sfx=false;attack=()=>{};gainXp=()=>{}}")
ev("()=>startRun('c13',{diff:'n'})");pg.wait_for_function("RUN&&RUN.roomN===1&&RUN.state==='fight'",timeout=60000)
W=os.environ.get('WHAT','mob')
if W!='mob':
    ev("()=>{for(const e of enemies.slice())e.dead=true;enterRoom(30)}");pg.wait_for_function("RUN.roomN===30&&enemies.some(e=>e.boss&&e.state==='act')",timeout=60000);pg.wait_for_timeout(2500)
ev("()=>{window.__hold=1;const s=step;window.__s=s;step=()=>{};window.__u=updWorld;updWorld=()=>{};window.adv=t=>{for(let i=0;i<Math.round(t*60);i++){G.time+=1/60;__u(1/60);s(1/60);updPfx(1/60)}}}")
O=[]
def shot(n,ts):
    last=0
    for t in ts:
        ev("t=>adv(t)",t-last);last=t;pg.wait_for_timeout(200);f=f'/home/claude/work/cf_{n}_{t}.png';pg.screenshot(path=f);O.append(Image.open(f).convert('RGB').crop((0,250,502,1000)).resize((300,448)))
W=os.environ.get('WHAT','mob')
if W=='mob':
    for k,ts in (('zguard',(.6,.95)),('zowl',(.5,1.0)),('zlion',(.5,1.05)),('zeye',(.8,1.9)),('zpriest',(1.0,1.5)),('zbell',(1.1,2.1)),('zmirror',(.8,1.12)),('zscribe',(.8,1.5))):
        ev("k=>{for(const e of enemies.slice()){e.dead=true;disposeChar(e.c);scene.remove(e.sh)}enemies.length=0;clearCombat();ZT.t=99;P.x=0;P.z=3;const e=spawnEnemy(k,1.6,-1.8);e.state='act';e.t=0;e.c.root.scale.setScalar(1);e.c.root.position.y=0;e.cd=0;TKN.t=0}",k);shot(k,ts)
else:
    print(ev("()=>enemies.map(e=>e.key+e.state)"))
    for k,ts in (('glaive',(.7,1.0,1.7)),('halo',(.8,1.1,2.0)),('suns',(.9,1.5)),('cross',(.9,2.6)),('inlay',(1.0,1.4,1.9))):
        ev("k=>{clearTels();for(const r of ZT.RB)ztRbOff(r);ZT.RB.length=0;const e=enemies.find(q=>q.boss);e.phN=1.5;e.x=0;e.z=-3;P.x=.8;P.z=4;e.state=k;e.t=0;e.ai.k=0;e.cd=9}",k);shot(k,ts)
    for p in (1,2,3):
        ev("p=>{const e=enemies.find(q=>q.boss);e.x=0;e.z=-HZ+4.6;P.x=1;P.z=4;e.phN=p-1;e.hp=e.max*.7;phStart(e)}",p);shot('ph%d'%p,(2.3,3.05))
o=Image.new('RGB',(6*300,((len(O)+5)//6)*448))
for i,m in enumerate(O):o.paste(m,((i%6)*300,(i//6)*448))
o.save(f'/home/claude/work/cf_{W}.png')
