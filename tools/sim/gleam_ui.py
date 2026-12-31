from PIL import Image
D=int(__import__('os').environ.get('DESK','0'))
pg.wait_for_timeout(300)
ev("""()=>{closeModal();SAVE.lvl=60;SAVE.gold=5e6;SAVE.shards=9e4;SAVE.unl=['slot3','neck'];for(let i=0;i<30;i++){const it=genGear(40,['weapon','head','armor','ring','neck'][i%5],null,{r:[5,4,3,4,5,2,1,0,2,1][i%10]});it.up=i%3+7;it.base=i%3;SAVE.inv.push(it);if(i<5)SAVE.eq[it.slot]=it.id}for(let k=0;k<3;k++){const it=genGear(40,'weapon',null,{r:3});it.base=1;it.n=D.GEAR.weapon[1].n;SAVE.inv.push(it)}const w=SAVE.inv.find(i=>i.id===SAVE.eq.weapon);w.base=1;save();rebuildHero();switchTab('tabGear');renderHub()}""")
S=[]
def sh(n):
    p=f'/tmp/gl_{n}.png';pg.screenshot(path=p);S.append((n,p))
pg.wait_for_timeout(900);sh('bag')
# 固定時間軸：把 rAF 時間交給真實時間即可
ev("()=>{const it=SAVE.inv.find(i=>i.id===SAVE.eq.weapon);it.up=9;gfSm();itemModal(it)}");pg.wait_for_timeout(700)
ev("()=>{[...document.querySelectorAll('#modalBox .btn')].find(b=>b.textContent==='強化').click()}")
for i in range(4):sh(f'up{i}')
pg.wait_for_timeout(1500);ev("()=>{closeModal();autoUpModal()}");pg.wait_for_timeout(500);ev("()=>{[...document.querySelectorAll('#modalBox .btn')].find(b=>b.textContent==='確認強化').click()}")
pg.wait_for_timeout(500)
for i in range(3):sh(f'auto{i}')
pg.wait_for_timeout(2500);sh('auto9')
ev("()=>{closeModal();const g=mergeGroups().find(a=>a[0].slot==='weapon'&&a[0].r===3);itemModal(g[0]);[...document.querySelectorAll('#modalBox .btn')].find(b=>/^合成/.test(b.textContent)).click()}")
pg.wait_for_timeout(250);sh('mg0');pg.wait_for_timeout(250);sh('mg1');pg.wait_for_timeout(100)
for i in range(3):sh(f'mg{i+2}')
pg.wait_for_timeout(1200);sh('mg9')
ev("()=>{closeModal();mergeModal();[...document.querySelectorAll('#modalBox .btn')].find(b=>b.textContent==='開始合成').click()}");pg.wait_for_timeout(3500);sh('all')
w=470;im=[(n,Image.open(p).convert('RGB')) for n,p in S];hh=int(im[0][1].height*w/im[0][1].width);cc=4
O=Image.new('RGB',(w*cc,(hh+4)*((len(im)+cc-1)//cc)))
for i,(n,m) in enumerate(im):O.paste(m.resize((w-4,hh)),(i%cc*w,i//cc*(hh+4)))
O.save('/tmp/gl.jpg',quality=85);print([n for n,_ in im])
