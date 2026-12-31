import os
ids=os.environ['IDS'].split(',')
ev("()=>{SAVE.unl=[];startRun('c8',{})}");g.wait_for_function("RUN&&G.mode==='run'",timeout=60000);g.wait_for_timeout(3500)
ev("()=>{RUN.maxHp=RUN.hp=1e9;window.__cl=()=>{for(const e of enemies.slice())disposeChar(e.c);enemies.length=0;if(window.__e)disposeChar(__e)};updEnemies=()=>{};updBolts=()=>{};updEbolts=()=>{}}")
from PIL import Image
I=[]
for id in ids:
  ev("async id=>{await ptLoad('c_'+id);__cl();const e=makeActor('x',{},id);scene.add(e.root);e.root.position.set(0,0,-3);e.root.rotation.y=1.2;window.__e=e;play(e,'Idle',0);window.__m=0;window.__u=window.__u||updWorld;updWorld=d=>{__u(d);const e=window.__e;if(__m)e.root.position.x+=d*1.9*__m;e.mixer.update(d)}}",id)
  for st in('idle','walk','swing','cast','flip'):
    ev("""s=>{const e=__e;__m=0;e.one=null;if(s==='idle'){play(e,'Idle',0)}if(s==='walk'){__m=1;play(e,'Running_A',0)}if(s==='flip'){__m=-1;e.root.rotation.y=-1.2;play(e,'Running_A',0)}if(s==='swing'){play(e,'Idle',0);once(e,'1H_Melee_Attack_Chop',1)}if(s==='cast'){once(e,'Spellcast_Raise',1)}}""",st)
    if st in('swing','cast'):ev("s=>{const e=__e,L=e.oneT+e.ot;const p=s==='swing'?.52:.5;e.ot=L*p;e.oneT=L*(1-p);const u=e.mixer.update;e.mixer.update=d=>u(d*.02);setTimeout(()=>e.mixer.update=u,900)}",st);g.wait_for_timeout(500)
    else:g.wait_for_timeout(1000)
    g.screenshot(path='/tmp/l.png');I.append(Image.open('/tmp/l.png').crop((480,80,960,480)).copy())
  if ev("!__e.ba"):print('NO RIG',id)
o=Image.new('RGB',(2400,400*len(ids)));[o.paste(i,(k%5*480,k//5*400)) for k,i in enumerate(I)];o.save('/tmp/ba.jpg',quality=88)
print('每格毫秒',ev("()=>{const e=__e;const R={};for(const m of['lo','mid']){SAVE.fxl=m;const t=performance.now();for(let i=0;i<400;i++)ptUpd(e,.016);R[m]=+((performance.now()-t)/400).toFixed(3)}return R}"),ev("()=>{toHub();return 1}"));g.wait_for_timeout(1500)
