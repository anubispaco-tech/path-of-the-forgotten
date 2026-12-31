from PIL import Image
W=pg.wait_for_timeout;S=[]
def sh(n):
    p=f'/tmp/gw_{n}.png';pg.screenshot(path=p);S.append(Image.open(p).convert('RGB'))
ev("()=>{closeModal();SAVE.lvl=60;SAVE.gold=5e6;SAVE.ending=1;for(let i=1;i<11;i++){SAVE.clear['c'+i]=1}SAVE.unl=['slot3'];for(let i=0;i<5;i++){const it=genGear(40,['weapon','head','armor','ring','neck'][i%5],null,{r:3});SAVE.inv.push(it);SAVE.eq[it.slot]=it.id}save();rebuildHero();switchTab('tabGear');renderHub()}");W(1500);sh('gear')
ev("()=>switchTab('tabStage')")
for i in range(10):
    ev("i=>{SC.x=SC.i=i;SC.to=i;scPar();scSettle&&scSettle();scNear()}",i);W(1500);sh('s%d'%i)
ev("()=>enEntry()");W(1500);sh('en');ev("()=>{closeModal();switchTab('tabGacha')}");W(1500);sh('ga');ev("()=>switchTab('tabQuest')");W(1300);sh('q')
print('ms',ev("()=>{const a=GL.act||[];const t=performance.now();for(let i=0;i<20;i++)for(const q of a)q.draw(i,.04);return [(performance.now()-t)/20,a.length]}"))
w=314;cc=6;hh=int(S[0].height*w/S[0].width);O=Image.new('RGB',(w*cc,(hh+3)*((len(S)+cc-1)//cc)))
for i,m in enumerate(S):O.paste(m.resize((w-3,hh)),(i%cc*w,i//cc*(hh+3)))
O.save('/tmp/gw.jpg',quality=88)
ev("()=>switchTab('tabStage')");C=[]
for i in (0,4,5,9):
    ev("i=>{SC.x=SC.i=i;SC.to=i;scPar();scSettle();scNear()}",i);W(1500)
    pg.screenshot(path='/tmp/x.png');C.append(Image.open('/tmp/x.png').convert('RGB').crop((40,80,503,620)))
print('ms',ev("()=>{const a=GL.act||[];const t=performance.now();for(let i=0;i<20;i++)for(const q of a)q.draw(i,.04);return [(performance.now()-t)/20,a.length]}"))
O=Image.new('RGB',(463*4,540))
for i,m in enumerate(C):O.paste(m,(i*463,0))
O.save('/tmp/gc.jpg',quality=90)
