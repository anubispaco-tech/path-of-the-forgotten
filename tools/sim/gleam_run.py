from PIL import Image
S=[]
def sh(n):
    p=f'/tmp/gn_{n}.png';pg.screenshot(path=p);S.append((n,Image.open(p).convert('RGB')))
W=pg.wait_for_timeout
ev("()=>{closeModal();window.__inv0=SAVE.inv.length;startRun('c5',{})}");W(6500)
ev("()=>{RUN.god=true;RUN.stage.reward.gear=3;enterRoom(RUN.total)}");W(2500)
ev("()=>{hurtP=()=>{};const go=()=>{for(const e of enemies)if(!e.dead){e.inv=0;e.phx=0;e.hp=0;e.phases=[];killEnemy(e)}};go();window.__go=setInterval(()=>{if(RUN&&RUN.state!=='fight'&&enemies.every(e=>e.dead))clearInterval(__go);else go()},120)}")
for i in range(60):
    if ev("!!(RUN&&RUN.pre)"):break
    if ev("!$('perk').hidden"):ev("()=>{const b=document.querySelector('#perkCards .pc');b&&b.click()}")
    W(100)
W(500);sh('boss1');sh('boss2');sh('boss3')
print('pre',ev("RUN&&RUN.pre&&RUN.pre.map(i=>i.id+':'+i.r)"))
pg.wait_for_function("RUN.ended",timeout=30000);W(900);sh('res1');sh('res2');W(600)
print('res',ev("[$('resTitle').textContent,document.querySelectorAll('#resLoot .lgG .it').length,RUN.pre.every(i=>SAVE.inv.includes(i)),SAVE.inv.length-__inv0,GF.lw.length]"))
# 效能：背包滿滿神話時的畫面更新
ev("()=>{const b=[...document.querySelectorAll('.btn')].find(b=>b.textContent==='返回營地');b.click()}");W(1500)
ev("()=>{for(let i=0;i<40;i++){const it=genGear(40,['weapon','head','armor','ring'][i%4],null,{r:4+i%2});SAVE.inv.push(it)}switchTab('tabGear');renderHub()}");W(800)
print('fps bag',ev("()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})"))
ev("()=>{SAVE.fxl='lo';renderHub()}");W(400);print('lo',ev("[document.body.classList.contains('fxlo'),getComputedStyle(document.querySelector('.it.q5'),'::before').display]"));print('fps lo',ev("()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()})"))
ev("()=>{mergeModal();[...document.querySelectorAll('#modalBox .btn')].find(b=>b.textContent==='開始合成').click()}");W(500);sh('lo');ev("()=>{closeModal();SAVE.fxl='mid';renderHub()}")
# 開箱、無盡選裝
ev("()=>{SAVE.crystals=9999;for(const b of D.BOXES[1].rates)if(b[0]<4)b[1]=.01;pull(D.BOXES[1],10)}");W(1100);sh('pull');ev("()=>closeModal()")
ev("()=>{SAVE.enRun=null;__en.start('paladin')}");W(7000);ev("()=>{hideAll=0;EN.sch='guard';EN.S.gslash=1;EN.wave=16;EN.queue.length=0;enItem=(f=>m=>f(5))(enItem);EN.queue.push({k:'gear',r:4})}")
for i in range(40):
    if ev("!!document.querySelector('#enCh .pc.gc')"):break
    if ev("!$('enCh').hidden"):ev("()=>{const b=document.querySelector('#enCh .pc');b&&b.click()}")
    W(150)
W(300);sh('en1');W(200);sh('en2')
w=374;cc=5;hh=int(S[0][1].height*w/S[0][1].width)
O=Image.new('RGB',(w*cc,(hh+4)*((len(S)+cc-1)//cc)))
for i,(n,m) in enumerate(S):O.paste(m.resize((w-4,hh)),(i%cc*w,i//cc*(hh+4)))
O.save('/tmp/gn.jpg',quality=85)
