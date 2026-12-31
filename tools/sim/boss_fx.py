# 首領彈幕、炸彈、毒池截圖：python3 /home/claude/work/en.py boss_fx.py <port>
import os
ev("()=>{SAVE.lvl=45;for(let i=1;i<=11;i++)SAVE.clear['c'+i]=1;spawnWave=()=>{};floatTxt=()=>{};shoot=()=>{};gainXp=()=>{};SAVE.fxl=%r}"%os.environ.get('FXL','std'))
adv="n=>{G.paused=false;for(let i=0;i<n*60;i++){RUN.hp=RUN.maxHp;P.dead=false;G.time+=1/60;step(1/60)}G.paused=true}"
import json
J=json.loads(os.environ['ONLY']) if os.environ.get('ONLY') else [('c1','warden','nova',1.15),('c2','inquis','nova',1.15),('c3','mushking','nova',1.15),('c4','wyrm','nova',1.15),('c5','demonR','nova',1.15),('c5','demonB','nova',1.15),('c6','hydra','nova',1.15),('c7','goblinking','nova',1.15),('c8','pharaoh','nova',1.15),('c9','stardragon','nova',1.15),('c10','boneking','nova',1.15),('c11','drownqueen','nova',1.15),
 ('c3','mushking','spores',1.55),('c6','hydra','breath',1.2),('c7','bomber','lob',1.15),('c7','bomber','lob',1.85),('c7','goblinking','bombs',1.1),('c7','goblinking','bombs',1.75)]
last=None
for i,(st,k,m,t) in enumerate(J):
    if st!=last:
        ev("s=>{G.paused=false;if(RUN){RUN.ended=true;clearRun()}startRun(s,{diff:'n'})}",st);pg.wait_for_function("s=>RUN&&RUN.stage.id===s&&RUN.roomN===1&&RUN.state==='fight'",arg=st,timeout=90000);last=st
    pg.wait_for_timeout(400)
    ev("""([k,m])=>{G.paused=false;RUN.state='fight';clearCombat();for(const e of enemies.slice()){disposeChar(e.c);scene.remove(e.sh);if(e.beam)scene.remove(e.beam)}enemies.length=0;room.coll.length=0;if(TRR.on){TRR.L.length=0;TRR.V.length=0}P.x=0;P.z=3;P.inv=0;const e=spawnEnemy(k,m==='lob'?-1.5:0,-2,{});e.c.root.scale.setScalar(1);if(e.beam){scene.remove(e.beam);e.beam=null}e.state=m==='lob'?'act':m;e.t=0;e.cd=0;e.ai.k=0}""",[k,m])
    ev(adv,t);pg.wait_for_timeout(60);pg.screenshot(path=f'/home/claude/work/bx_{i}.png')
