from PIL import Image
W=pg.wait_for_timeout;S=[]
def sh(n):
    p=f'/tmp/d2_{n}.png';pg.screenshot(path=p);S.append(Image.open(p).convert('RGB'))
ev("()=>{closeModal();SAVE.ending=1;SAVE.clear={c1:1,c2:1,c3:1,c4:1};SAVE.lvl=40;save();window.__h=hurtP;hurtP=()=>{};startRun('c5',{})}");W(6000)
ev("()=>{RUN.cq.length=0;$('perk').hidden=true;G.paused=false;gainXp=()=>{};enterRoom(RUN.total)}");
for i in range(60):
    if ev("!!document.querySelector('.drF.bars')"):break
    W(40)
W(250);sh('bars');W(3300);sh('demons')
ev("()=>{window.__g=setInterval(()=>{for(const e of enemies)if(!e.dead){e.phases=[];e.hp=0;killEnemy(e)}if(enemies.every(e=>e.dead))clearInterval(__g)},60)}")
pg.wait_for_function("!$('result').hidden",timeout=30000);W(2600);sh('stamp')
ev("()=>{const b=[...document.querySelectorAll('.btn')].find(b=>b.textContent==='返回營地');b.click()}");W(2000);ev("()=>{closeModal();switchTab('tabGear')}");W(1000);sh('camp1');W(170);sh('camp2')
ev("()=>{SAVE.enRun=null;__en.start('mage')}");W(6500);ev("()=>{EN.sch='fire';EN.S.fbolt=1;EN.queue.length=0;EN.wave=5;__en.bossAt()}");W(2600);sh('enb');print('gl',ev("Object.keys(EB).filter(k=>/^gl_/.test(k))"))
ev("()=>{EN.hp=EN.max*.18;EN.inv=99}");W(700);sh('enlow');ev("()=>{EN.hp=EN.max;EN.boss&&(EN.boss.hp=0,enKill(EN.boss))}");W(200);sh('enk1');W(500);sh('enk2')
ev("()=>{$('enCh').hidden=true;EN.queue.length=0;enEnd(false)}");W(3500);sh('enres')
print('ms',ev("RG_S.ms"))
cc=6;w=310;hh=int(S[0].height*w/S[0].width);O=Image.new('RGB',(w*cc,(hh+3)*((len(S)+cc-1)//cc)))
for i,m in enumerate(S):O.paste(m.resize((w-3,hh)),(i%cc*w,i//cc*(hh+3)))
O.save('/tmp/d2.jpg',quality=88)
