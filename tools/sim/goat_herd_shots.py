S=lambda n:pg.screenshot(path=f'/home/claude/work/gh_{n}.png')
ev("()=>{SAVE.lvl=45;SAVE.telOff=true;for(let i=1;i<=11;i++)SAVE.clear['c'+i]=1;SAVE.cbs=0;SAVE.ending=1;save();renderHub()}")
ev("()=>gtStart('ranger')");pg.wait_for_timeout(5000)
ev("()=>{const bot=enBot({lag:.1,dash:0});EN.god=1;window.__t1=setInterval(()=>{if(!EN)return;if(G.paused)enPickCard(EN.sch?null:'影刃派')},33)}");pg.wait_for_timeout(7000);S(1)
ev("()=>{enGoblin();EN.gob.hp=EN.gob.max=1e6;EN.gob.x=P.x+1.5;EN.gob.z=P.z-5;gtHerd(.6)}");pg.wait_for_timeout(2600);S(2)
ev("()=>{clearInterval(window.__t1);EN.queue.length=0;$('enCh').hidden=true;G.paused=false;EN.en=EN.en.filter(e=>0);EN.gob=null;EN.gt.H.length=0;EN.bossW=true;EN.bossDone=false;EN.wave=15;EN.lastB=null;enBoss()}");pg.wait_for_function('EN.mb&&EN.mb.bf&&!EN.intro',timeout=60000);pg.wait_for_timeout(600);ev("()=>{$('enCh').hidden=true;EN.queue.length=0;G.paused=false}")
# 單步推進，抓奔騰的幾個瞬間
ev("()=>{const e=EN.mb;e.bf.p=2;e.bf.n=0;e.st='sig';e.sk='herd';e.t=0;e.k=0;e.hp=e.max*.3;e.bf.lock=0;window.__s=(n)=>{for(let i=0;i<n;i++){G.time+=1/30;enStep(1/30)}}}")

for i in range(200):
    n=ev("()=>{if(!EN.gt.run.length)return 0;G.paused=true;return EN.gt.run.length}")
    if n:break
    pg.wait_for_timeout(30)
print('run',n)
for k,st in ((3,9),(4,7),(5,7)):
    ev("n=>{G.paused=false;for(let i=0;i<n;i++){G.time+=1/30;enStep(1/30)}G.paused=true}",st);pg.wait_for_timeout(250);S(k);print(ev("()=>[EN.gt.run.length,EN.mb&&EN.mb.st]"))
