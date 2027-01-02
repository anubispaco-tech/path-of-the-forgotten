import time
S=lambda n:pg.screenshot(path=f'/home/claude/work/lw_{n}.png')
ev("()=>{SAVE.lvl=60;SAVE.telOff=true;for(let i=1;i<=12;i++)SAVE.clear['c'+i]=1;SAVE.cbs=0;SAVE.ending=1;SAVE.goat={n:1,win:1,t:9,kills:1,dry:0,key:0,sv:{n:1,t:300,k:1,m:3}};SAVE.looks=SAVE.looks||{};for(const k in LW_T)SAVE.looks['neck:backx_'+k]=1;SAVE.mog={neck:'backx_lgold'};save();renderHub()}")
pg.wait_for_timeout(1500)
ev("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='外觀');b&&b.click()}");pg.wait_for_timeout(1500);S('ui')
for k in ('lgold','lsoul','lvoid','lblood','laur','lmagma'):
    ev("k=>{SAVE.mog={neck:'backx_'+k}}",k);pg.wait_for_timeout(1500);S(k)
print(ev("()=>[RG_S.ms,hubChar.rig.lw&&hubChar.rig.lw.n]"))
ev("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='出征');b&&b.click()}");pg.wait_for_timeout(2000);S('go')
for n,k,cl in (('e1','lgold','paladin'),('e2','lblood','ranger'),('e3','lvoid','mage')):
    ev("([k,c])=>{if(__en.EN)__en.clean();SAVE.mog={neck:'backx_'+k};enStart(c,{rg:c==='ranger'?'lava':'snow',wave:3})}",[k,cl]);pg.wait_for_timeout(6000)
    ev("()=>{EN.god=1;EN.queue.length=0;$('enCh').hidden=true;G.paused=false;joy.x=.7;joy.y=.5}");pg.wait_for_timeout(1500);S(n)
