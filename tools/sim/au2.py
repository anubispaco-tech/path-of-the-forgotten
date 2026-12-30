from PIL import Image
import os
W,H=int(os.environ.get('VW','402')),int(os.environ.get('VH','874'));pg.set_viewport_size({'width':W,'height':H})
ev("""()=>{sfx=()=>{};SAVE.lvl=26;SAVE.gold=48210;SAVE.shards=1830;SAVE.dust=420;SAVE.crystals=690;for(let i=1;i<8;i++)SAVE.clear['c'+i]=1;SAVE.en={wave:20,win:1,runs:3};SAVE.enL={wave:20,win:1,runs:2};SAVE.trk={n:1,win:0,far:1,best:15,last:15,t:0,c:{}};SAVE.dg={s:1240,t:74,n:3,m:1};for(let i=0;i<26;i++)SAVE.inv.push(genGear(15+i%9,null,i%5,{diff:D.DIFFS?D.DIFFS[0]:{}}));for(const g of SAVE.inv.slice(0,7))if(!SAVE.eq[g.slot])SAVE.eq[g.slot]=g.id;save();renderHub()}""")
S=[]
def shot(n):
    pg.wait_for_timeout(450);pg.screenshot(path=f'au_{n}.png');S.append(n)
def sc(y):ev("y=>{for(const e of document.querySelectorAll('.tab,.tabs,#hub,.hubBody'))e.scrollTop=y}",y)

def m(n,js,w=700):
    try:ev(js)
    except Exception as x:print(n,str(x)[:200])
    pg.wait_for_timeout(w);shot(n)
def cl():ev("()=>closeModal()")
m('reg',"()=>regionModal('c6')");cl()
m('item',"()=>{switchTab('tabGear');document.querySelectorAll('#tabGear .inv .it')[6].click()}");cl()
m('all',"()=>{[...document.querySelectorAll('#tabGear button')].find(b=>b.textContent.includes('一鍵')).click()}");cl()
m('mer',"()=>{[...document.querySelectorAll('#tabGear button')].find(b=>b.textContent.includes('合成')).click()}");cl()
m('ar',"()=>{switchTab('tabStage');[...document.querySelectorAll('.idle')].find(b=>b.textContent.includes('競技場')).querySelector('button').click()}");cl()
m('gach',"()=>{switchTab('tabGacha');[...document.querySelectorAll('#tabGacha button')].find(b=>b.textContent.includes('10')).click()}",3500);cl()
m('name',"()=>document.querySelector('.acctName').click()");cl()
m('run',"()=>startRun('c6',{diff:'normal'})",6500)
m('pause',"()=>$('pauseBtn').click()");ev("()=>{$('pause').hidden=true;G.paused=false}")
m('perk',"()=>{(window.openPerks||window.showPerks||window.perkOffer||(()=>{}))()}")
print(ev("()=>['openPerks','showPerks','offerPerks','perkOffer','choosePerk','openPerk'].filter(k=>{try{return eval('typeof '+k)==='function'}catch(e){return 0}})"))
Q=Image.new('RGB',(6*402,2*874),(60,0,60))
for i,k in enumerate(S):
    im=Image.open(f'au_{k}.png').convert('RGB');im=im.resize((402,int(im.height*402/im.width)));Q.paste(im,(i//2*402,i%2*874))
Q.save('/tmp/au.jpg',quality=88)
