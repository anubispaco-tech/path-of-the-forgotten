ev("()=>{sfx=()=>{};SAVE.showGear=true;SAVE.looks={};SAVE.mog={neck:'backx_seraph',weapon:'x_void',armor:'0_2',head:'hat2'};SAVE.enW={mage:'x_void',necro:'x_soul',paladin:'x_thunder',ranger:'x_phoenix'}}")
from PIL import Image
S=Image.new('RGB',(5*402,4*560))
for n,(cls,sch,bk) in enumerate([('mage','fire','backx_seraph'),('paladin','guard','backx_drake'),('necro','summon','backx_ghost'),('ranger','arrow','backx_phoenix')]):
    ev("([c,b])=>{SAVE.mog.neck=b;RG.sel=c==='necro'?'lava':'snow';SAVE.en={wave:20,win:1,kills:0,runs:1,t:1};if(__en.EN)__en.clean();SAVE.enRun=null;__en.start(c)}",[cls,bk]);pg.wait_for_function("window.__en.EN&&__en.EN.wave===1",timeout=60000)
    ev("()=>{window.__noRender=1}");ev("o=>enSim(75,o)",{'sch':sch,'lag':.14,'dash':.45,'melee':sch=='guard'});ev("()=>{window.__noRender=0;EN.god=1;EN.inv=0;window.enGain0=1;ER.xp=()=>1e9;EN.need=1e9}")
    for _ in range(8):
        if not ev("()=>G.paused"):break
        b=pg.query_selector('#enCh .enCard, #enCh button');b and b.click(timeout=3000,force=True);pg.wait_for_timeout(500)
    for j,k in enumerate(['KeyA','KeyD','KeyW','KeyS',None]):
        if k:pg.keyboard.down(k)
        pg.wait_for_timeout(1100);pg.screenshot(path='/tmp/s.png')
        if k:pg.keyboard.up(k)
        im=Image.open('/tmp/s.png').convert('RGB').resize((402,874)).crop((0,170,402,730));S.paste(im,(j*402,n*560))
    print(ev("()=>[G.paused,EN.hero.cur,RG_S.ms,EN.hero.rig.run]"))
S.save('/tmp/a.jpg',quality=88)
