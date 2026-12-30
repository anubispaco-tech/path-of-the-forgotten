pg.set_viewport_size({'width':395,'height':859})
ev("()=>{sfx=()=>{};document.documentElement.style.setProperty('--sb','34px');document.documentElement.style.setProperty('--st','59px');SAVE.lvl=101;SAVE.ending=1;SAVE.gold=1386000;SAVE.shards=16700;SAVE.crystals=2434;for(let i=1;i<11;i++){SAVE.clear['c'+i]=2;SAVE.clear['c'+i+':h']=1;SAVE.clear['c'+i+':x']=1}SAVE.unl=['act:burst','diff:x'];SAVE.nm={max:19,sel:19};SAVE.diffSel={c5:'m',c9:'m'};SAVE.en={wave:20,win:1,runs:3,tr:2,kills:900};save();toHub()}")
pg.wait_for_timeout(3500);ev('closeModal()');n=[0]
def shot(t=900):pg.wait_for_timeout(t);pg.screenshot(path=f'/tmp/s{n[0]}.png');n[0]+=1
for i in(4,8,0,3,6):ev(f"scTo({i},true)");shot(1500)
ev("()=>{SC.drag=true;SC.run=1;scSet(5.4)}");shot(200);ev("()=>{SC.drag=false;scTo(1,true)}");shot(150)
ev("enEntry()");shot()
from PIL import Image
S=Image.new('RGB',(4*480,2*1043))
for i in range(n[0]):S.paste(Image.open(f'/tmp/s{i}.png').convert('RGB').resize((480,1043)),((i%4)*480,i//4*1043))
S.save('/tmp/u9.jpg',quality=90)
