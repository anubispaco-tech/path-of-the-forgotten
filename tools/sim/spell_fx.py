# 小怪法術逐格截圖：python3 /home/claude/work/en.py spell_fx.py <port>
import os
ev("()=>{SAVE.lvl=45;for(let i=1;i<=10;i++)SAVE.clear['c'+i]=1;SAVE.affSeen=D.AFFIX_SKILL.slice();spawnWave=()=>{};floatTxt=()=>{};shoot=()=>{};gainXp=()=>{};SAVE.fxl=%r}"%os.environ.get('FXL','std'))
adv="n=>{G.paused=false;for(let i=0;i<n*60;i++){RUN.hp=RUN.maxHp;P.dead=false;G.time+=1/60;step(1/60)}G.paused=true}"
J=[('c1','necro','',(.35,.5,.3)),('c2','priest','',(.35,.5,.3)),('c4','frostghost','',(.35,.5,.3)),('c6','hexer','',(.35,.5,.3)),('c7','gshaman','',(.35,.5,.3)),('c8','sandpriest','',(.35,.5,.3)),('c10','banshee','',(.35,.5,.3)),('c10','courtnec','raise',(.2,.2,.3)),
 ('c10','banshee','scream',(.5,.5,.15)),('c1','guard','molten',(2.4,.3,.3)),('c1','guard','die',(.95,.22,.2)),('c4','iceguard','frozen',(1.1,.35,.2)),('c4','iceguard','storm',(.1,.12,.3)),('c10','royalguard','magnet',(.15,.15,.15)),('c10','royalguard','horn',(.15,.2,.2)),('c10','royalguard','vampire',(.15,.2,.2))]
last=None
for i,(st,k,m,T3) in enumerate(J):
    if st!=last:
        ev("s=>{G.paused=false;if(RUN){RUN.ended=true;clearRun()}startRun(s,{diff:'n'})}",st);pg.wait_for_function("s=>RUN&&RUN.stage.id===s&&RUN.roomN===1&&RUN.state==='fight'",arg=st,timeout=90000);last=st
    pg.wait_for_timeout(500)
    ev("""([k,m])=>{G.paused=false;RUN.state='fight';clearCombat();for(const e of enemies.slice()){disposeChar(e.c);scene.remove(e.sh);if(e.beam)scene.remove(e.beam)}enemies.length=0;room.coll.length=0;P.x=0;P.z=2;P.inv=0;const A=['molten','frozen','storm','magnet','horn','vampire'].includes(m)?m:m==='die'?'molten':0;
      const e=spawnEnemy(k,-1.6,m==='scream'?1:m==='vampire'?1:-2.6,{elite:!!A});e.state='act';e.c.root.scale.setScalar(1);e.cd=m?99:0;if(e.beam){scene.remove(e.beam);e.beam=null}for(const a of e.aff)if(e.afT)e.afT={};if(A&&!e.aff.includes(A))e.aff=[A];else if(A)e.aff=[A];
      if(m==='horn')for(const x of[-3.5,.5,2.5]){const q=spawnEnemy('bonehound',x,-4);q.state='act'}
      if(m==='frozen'||m==='magnet'||m==='horn'||m==='molten')e.afT={[m]:0};if(m==='storm')hitEnemy(e,1,0,'#fff',{});if(m==='vampire'){e.hp*=.4;hurtP(5,e)}if(m==='die')killEnemy(e);if(m==='raise')e.raT=0;if(m==='scream')e.scT=0;
      if(!m)for(let n=0;n<200&&e.state!=='cast';n++){e.cd=0;step(1/60)}G.paused=true}""",[k,m])
    for j,t in enumerate(T3):ev(adv,t);pg.wait_for_timeout(60);pg.screenshot(path=f'/home/claude/work/sp_{i}_{j}.png')
