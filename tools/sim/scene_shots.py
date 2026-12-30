import os
ev("()=>{sfx=()=>{};SAVE.lvl=40;SAVE.gold=1278000;SAVE.shards=15600;SAVE.crystals=1020;for(let i=1;i<7;i++)SAVE.clear['c'+i]=2;SAVE.en={wave:20,win:1,runs:3,tr:2,kills:900};SAVE.showGear=true;SAVE.unl=['act:burst','act:march','act:blizzard'];for(let i=0;i<24;i++){const it=genGear(40+i,['weapon','head','armor','ring','neck'][i%5],null,{r:i%6});SAVE.inv.push(it);if(i>4&&i<10)SAVE.eq[it.slot]=it.id}save();toHub()}")
pg.wait_for_timeout(3000);n=[0]
def shot(t=700):pg.wait_for_timeout(t);pg.screenshot(path=f'/tmp/s{n[0]}.png');n[0]+=1
shot(1200)
for i in(0,3,4,8):ev(f"scTo({i},true)");shot(1000)
ev("()=>{const v=document.querySelector('.scV');v.style.scrollSnapType='none';v.scrollLeft=v.clientWidth*2.45}");shot(90)
ev("()=>{document.querySelector('.scV').style.scrollSnapType='';scTo(5,true)}");pg.wait_for_timeout(400)
ev("document.querySelector('.scSide .scB').click()");shot()
ev("()=>{SC.map=false;renderStages();switchTab('tabGear')}");shot(1200)
from PIL import Image
S=Image.new('RGB',(4*480,2*1043))
for i in range(n[0]):S.paste(Image.open(f'/tmp/s{i}.png').convert('RGB').resize((480,1043)),((i%4)*480,i//4*1043))
S.save('/tmp/u6.jpg',quality=90)
n[0]=0
ev("()=>{switchTab('tabStage');scTo(6,true)}");shot(900)
ev("()=>{document.querySelectorAll('.scSide .scB')[2].click()}");shot()
ev("closeModal()");ev("()=>{SC.map=true;renderStages()}");shot()
ev("()=>{SC.map=false;SAVE.run={id:'c6',roomN:7,rlv:12,hpK:.8,diff:'n',perks:{}};SC.i=null;renderStages()}");shot()
ev("()=>{SAVE.run=null;SC.i=null;SAVE.clear={};SAVE.scI=null;SAVE.lvl=1;delete SAVE.en;renderStages()}");shot()
pg.set_viewport_size({'width':375,'height':667});ev("()=>{for(let i=1;i<7;i++)SAVE.clear['c'+i]=2;SC.i=2;SAVE.en={wave:20,win:1,runs:3,tr:2,kills:9};renderStages()}");shot(1000)
pg.set_viewport_size({'width':393,'height':852});ev("scTo(7,true)");pg.wait_for_timeout(800);ev("scTo(5)");shot(250)
ev("scTo(5,true)");pg.wait_for_timeout(600);ev("document.querySelector('.scS[data-id=c6] .scGo').click()");shot(560)
S=Image.new('RGB',(4*480,2*1043))
for i in range(n[0]):S.paste(Image.open(f'/tmp/s{i}.png').convert('RGB').resize((480,1043)),((i%4)*480,i//4*1043))
S.save('/tmp/u7.jpg',quality=90)
