S=lambda n:pg.screenshot(path=f'/home/claude/work/wz_{n}.png')
ev("()=>{SAVE.lvl=30;SAVE.telOff=true;for(let i=1;i<=12;i++)SAVE.clear['c'+i]=1;SAVE.cbs=0;SAVE.ending=1;SAVE.tipWp={qhammer:1,qtwin:1,qsickle:1,qcrossbow:1,qlamp:1};window.__mk=(b,r)=>{const it=genGear(20,'weapon',null,{r});it.base=b;it.n=D.GEAR.weapon[b].n;SAVE.inv=SAVE.inv.filter(i=>i.slot!=='weapon');SAVE.inv.push(it);SAVE.eq.weapon=it.id;return it};__mk(4,5);save();renderHub()}");pg.wait_for_timeout(800)
for i,ch in enumerate(('c1','c4','c6','c9','c12')):
    ev("([b,c])=>{if(RUN){RUN.ended=true;clearRun()}__mk(b,5);startRun(c,{diff:'n'})}",[4+i,ch])
    pg.wait_for_function("RUN&&RUN.roomN>=1&&enemies.length>0",timeout=60000);pg.wait_for_timeout(3000)
    ev("""()=>{G.paused=true;while(WPB.length)wpKill(0);RUN.perks={};RUN.perks.front=i9=0;runStats();room.coll.length=0;P.x=0;P.z=6;P.yaw=Math.PI;P.c.root.position.set(0,0,6);P.c.root.rotation.y=Math.PI;
      enemies.forEach((e,k)=>{e.x=-3.2+k*1.7;e.z=-1.5-(k%2)*1.8;e.hp=e.max=1e6;e.state='act';e.c.root.position.set(e.x,e.d.fly||0,e.z);e.c.root.scale.setScalar(1)});
      fireVolley(Math.PI+.12,false);for(let q=0;q<(WPB[0]&&WPB[0].k==='qcrossbow'?13:21);q++){wpUpd(1/60);updTimers()}for(const e of enemies)e.c.root.position.set(e.x,e.d.fly||0,e.z)}""");pg.wait_for_timeout(350);S(i)
