# 怪物狀態、震地、無邊際彈幕、走位受擊點截圖：python3 /home/claude/work/en.py stat_fx.py <port>
import os
W='/home/claude/work/'
ev("()=>{SAVE.lvl=45;SAVE.ending=1;for(let i=1;i<=11;i++)SAVE.clear['c'+i]=1;SAVE.affSeen=D.AFFIX_SKILL.slice();SAVE.en=Object.assign(SAVE.en||{},{wave:20,win:1});spawnWave=()=>{};shoot=()=>{};gainXp=()=>{};SAVE.fxl=%r}"%os.environ.get('FXL','mid'))
adv="n=>{G.paused=false;for(let i=0;i<n*60;i++){RUN.hp=RUN.maxHp;P.dead=false;G.time+=1/60;step(1/60)}G.paused=true}"
last=None
for i,(st,ks,m) in enumerate((('c4',['icemin','iceguard','frostghost','golem'],'st'),('c10',['royalguard','bonehound','headsman'],'fire'),('c2',['zealot'],'slam'),('c7',['scrapbot'],'slam'))):
    ev("s=>{G.paused=false;if(RUN){RUN.ended=true;clearRun()}startRun(s,{diff:'n'})}",st);pg.wait_for_function("s=>RUN&&RUN.stage.id===s&&RUN.roomN===1&&RUN.state==='fight'",arg=st,timeout=90000);pg.wait_for_timeout(3500)
    ev("""([ks,m])=>{RUN.state='fight';clearCombat();for(const e of enemies.slice()){disposeChar(e.c);scene.remove(e.sh);if(e.beam)scene.remove(e.beam)}enemies.length=0;room.coll.length=0;P.x=0;P.z=4;ks.forEach((k,i)=>{const e=spawnEnemy(k,m==='slam'?0:-4+i*2.7,m==='slam'?2:-1,{});e.c.root.scale.setScalar(1);if(e.beam){scene.remove(e.beam);e.beam=null}e.state='act';e.cd=m==='slam'?0:99;
      if(m==='st'){if(i===0){e.stunT=9;e.slowT=9}if(i===1){e.burnT=9;e.burnD=.1}if(i===2)e.psnT=1e9;if(i===3)e.slowT=9}if(m==='fire'){e.burnT=9;e.burnD=.1}})}""",[ks,m])
    if m=='st':ev("()=>{const e=enemies[0];e.stunT=0;e.slowT=0}");ev(adv,.3);ev("()=>{const e=enemies[0];e.stunT=9;e.slowT=9}")
    ev(adv,(.88 if i==2 else 1.0) if m=='slam' else .7);pg.wait_for_timeout(80);pg.screenshot(path=W+f'sf_{i}.png')
ev("()=>{G.paused=false;RUN.ended=true;clearRun()}");pg.wait_for_timeout(800)
n=4
if os.environ.get('RUNONLY'):raise SystemExit
ev("()=>{window.__f=enFrame;window.__run=k=>{for(let i=0;i<k;i++){G.paused=false;G.time+=1/60;__f(1/60);if(banT>0)banT=0}$('banner').classList.remove('on');updCam(1);renderer.render(scene,camera)}}")
for rg,ids in(('snow',['wyrm','inquis','boneking']),('lava',['magmaking','salamander','demonR']),('desert',['pharaoh','scarabqueen','sandwyrm']),('throne',['tombking'])):
  for id in ids:
    ev("([rg,id])=>{enFrame=__f;RG.sel=rg;RG.k=rg;__en.start('mage')}",[rg,id]);pg.wait_for_function("window.__en.EN&&__en.EN.wave===1",timeout=60000);pg.wait_for_timeout(300)
    ev("async id=>{enFrame=()=>{};const E=__en.EN;E.sch='fire';E.S={};E.god=true;E.need=1e9;E.queue.length=0;E.en.length=0;await ptLoad('c_'+id);if(!EB['c_'+id])ebNew('c_'+id,PT.tex['c_'+id],'cut',3,0);enStats();E.hp=E.max=1e9;E.wt=-999;E.spawnT=999;const e=enAdd(id,P.x,P.z-4,{boss:1,k:50});e.main=true;e.st='spiral';e.t=.5;e.k=0;E.boss=e;const M=E.wv?0:0;const mob=Object.keys(ED.mobs||{});__run(96)}",id)
    pg.wait_for_timeout(80);pg.screenshot(path=W+f'sf_{n}.png');n+=1;ev("()=>{enFrame=__f;enClean();toHub()}");pg.wait_for_timeout(700)
# 無邊際小怪狀態
ev("()=>{RG.sel='snow';RG.k='snow';__en.start('mage')}");pg.wait_for_function("window.__en.EN&&__en.EN.wave===1",timeout=60000)
ev("()=>{enFrame=()=>{};const E=__en.EN;E.sch='fire';E.S={};E.god=true;E.queue.length=0;E.en.length=0;E.wt=-999;E.spawnT=999;['icemin','bonehound','iceguard','stargoyle','golem','hexer'].forEach((k,i)=>{const e=enAdd(k,P.x-4+i%3*4,P.z-5+Math.floor(i/3)*3.4,{});if(!e)return;e.spd=0;e.st='go';e.cd=99;e.hp=e.max=1e9;if(i%3===0)e.fz=9;if(i%3===1){e.burnT=9;e.burn=.01}if(i%3===2){e.ps=3;e.psT=9}});__run(24)}")
pg.wait_for_timeout(80);pg.screenshot(path=W+f'sf_{n}.png');n+=1;ev("()=>{enFrame=__f;enClean();toHub()}");pg.wait_for_timeout(700)
ev("()=>{dgStart()}");pg.wait_for_function("EN&&EN.dg&&$('enHud')",timeout=60000);pg.wait_for_timeout(1200)
for ks in(['spiral'],['rings','chase'],['aim']):
    ev("ks=>{enFrame=()=>{};EN.god=true;const d=EN.dg;EN.t=60;d.ph=4;d.pt=0;EN.eb.length=0;clearTels();d.act=ks.map(k=>({k,s:{},t:.1}));P.x=1;P.z=2;__run(150)}",ks);pg.wait_for_timeout(100);pg.screenshot(path=W+f'sf_{n}.png');n+=1
print(n)
