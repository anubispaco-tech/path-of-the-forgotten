s0=open('/home/claude/work/mb.py').read().split("ks=[")[0];exec(s0)
ev("()=>enterRoom(RUN.total)");pg.wait_for_function("RUN.type==='boss'",timeout=60000);pg.wait_for_timeout(500)
ev("()=>{P.x=0;P.z=HZ-6;if(!enemies.some(e=>e.boss))spawnEnemy('drownqueen',0,-5)}")
adv="n=>{for(let i=0;i<n*60;i++){G.time+=1/60;step(1/60)}}"
ev(adv,2.5);n=0
def S():
    global n;pg.wait_for_timeout(80);pg.screenshot(path=f'/home/claude/work/qb_{n}.png');n+=1
for st,ts in(('trident',(.6,.6)),('tide',(1.2,1)),('pull',(1.6,1.6)),):
    ev("s=>{const e=enemies.find(q=>q.boss);clearEbolts();e.state=s;e.t=0;e.ai.k=0}",st)
    for t in ts:ev(adv,t);S()
    ev(adv,2.5)
ev("()=>{const e=enemies.find(q=>q.boss);phStart(e);phEnd(e);phStart(e)}")
for t in(4.2,1.4,1.5):ev(adv,t);S()
ev("()=>{const e=enemies.find(q=>q.boss);for(const w of TDW)twOff(w);TDW.length=0;tels.forEach(t=>scene.remove(t.g));tels.length=0;e.state=`act`;e.phInv=false;e.cd=9;tideWall(e,'x',1,3,1.55,4.6,.4,1);tideWall(e,'x',-1,-4,1.55,4.6,.4,1)}");ev(adv,1);S()
