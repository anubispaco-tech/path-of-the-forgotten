# 火山、雪原的哥布林＋金羊，含高怪量
S=lambda n:pg.screenshot(path=f'/home/claude/work/gh_{n}.png')
ev("()=>{SAVE.lvl=45;SAVE.telOff=true;for(let i=1;i<=11;i++)SAVE.clear['c'+i]=1;SAVE.cbs=0;SAVE.ending=1;save();renderHub()}")
for i,rg in enumerate(('goat','snow','lava','desert')):
    ev("r=>{if(__en.EN)__en.clean();r==='goat'?gtStart('mage'):enStart('mage',{rg:r,wave:8})}",rg);pg.wait_for_timeout(5000)
    ev("()=>{EN.god=1;window.__t=setInterval(()=>{if(EN&&G.paused){EN.queue.length=0;$('enCh').hidden=true;G.paused=false}},30);EN.S={};}");pg.wait_for_timeout(2500)
    ev("()=>{enGoblin();const g=EN.gob;g.hp=g.max=1e6;g.x=P.x+1;g.z=P.z-4.5;g.burnT=9;if(gtOn())gtHerd(.55);else for(let i=0;i<14;i++){const k=enChars()[i%5];enAdd(k,P.x+rnd(-4,4),P.z-rnd(2,8))}}");pg.wait_for_timeout(1500);S(i+1)
    ev("()=>clearInterval(window.__t)")
