# 第十一章小怪特效逐格截圖：python3 /home/claude/work/en.py c11_fx.py <port>
ev("()=>{SAVE.lvl=45;for(let i=1;i<=10;i++)SAVE.clear['c'+i]=1;spawnWave=()=>{};floatTxt=()=>{};hurtP=(d,s)=>{RUN.hp=RUN.maxHp-1;later(.01,()=>{if(RUN)RUN.hp=RUN.maxHp})};hitEnemy=()=>{};shoot=()=>{}}")
ev("()=>startRun('c11',{diff:'n'})");pg.wait_for_function("RUN&&RUN.roomN===1&&RUN.state==='fight'",timeout=60000)
import os
ks=os.environ.get('KS','tshield,tarcher,tmage,tpriest,tjelly,teel,tanchor,tpuffer').split(',')
adv="n=>{G.paused=false;for(let i=0;i<n*60;i++){G.time+=1/60;step(1/60)}G.paused=true}"
D0={'tshield':3,'tarcher':6,'tmage':5.5,'tpriest':5,'tjelly':2.4,'teel':3.6,'tanchor':5,'tpuffer':3.2}
FR={'tshield':(.6,.3,.12,.15),'tarcher':(.7,.29,.08,.08),'tmage':(.9,.28,.18,.2),'tpriest':(.5,.4,.42,.15),'tjelly':(.6,.43,.12,.15),'teel':(.5,.17,.24,.15),'tanchor':(.7,.4,.12,.95),'tpuffer':(.8,.24,.12,.2)}
for i,k in enumerate(ks):
    ev("n=>{G.paused=false;enterRoom(n)}",[2,3,4,6,7,8,9,11][i]);pg.wait_for_function("n=>RUN.roomN===n&&RUN.state!=='enter'&&RUN.state!=='trans'",arg=[2,3,4,6,7,8,9,11][i],timeout=60000);pg.wait_for_timeout(900);ev('()=>{G.paused=true}')
    ev("""([k,d])=>{G.paused=false;RUN.state='fight';for(const q of enemies.slice())if(q.beam){scene.remove(q.beam);q.beam=null}RUN.choosing=false;G.paused=false;TRR.L.length=0;for(const v of TRR.V){scene.remove(v.f)}TRR.V.length=0;P.x=0;P.z=HZ-8;P.inv=0;const e=spawnEnemy(k,k==='tpriest'?-2:-1.2,P.z-d);if(e.beam){scene.remove(e.beam);e.beam=null}e.state='act';e.cd=0;e.c.root.scale.setScalar(1);TKN.t=0;if(k==='tpriest'){const t=spawnEnemy('tshield',2,P.z-d+1);t.hp=t.max*.4;t.state='act';t.cd=99}
      for(let n=0;n<240&&['act'].includes(e.state);n++){e.cd=0;G.time+=1/60;step(1/60)}G.paused=true}""",[k,D0[k]])
    for j,t in enumerate(FR[k]):ev(adv,t);(j==0 and os.environ.get('MISS') and ev('()=>{P.x+=2.4}'));pg.wait_for_timeout(50);pg.screenshot(path=f'/home/claude/work/fx_{i}_{j}.png')
    print(k,ev("()=>[enemies.map(e=>e.state).join(),SFX_N()]") if ev("()=>typeof SFX_N==='function'") else ev("()=>enemies.map(e=>e.state).join()"))
