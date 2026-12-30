from PIL import Image
import os
VPW=402
ev("()=>{sfx=()=>{};SAVE.en={wave:20,win:1};SAVE.enL={wave:20,win:1};renderStages()}")
print(ev("()=>['s_sun','crown','soul','chest','dodge','meteor','fire'].map(k=>{try{return k+':'+svg(k).innerHTML.length+'/'+getComputedStyle(svg(k)).backgroundImage.length}catch(e){return k+' ERR'}})"))
pg.wait_for_timeout(500);pg.screenshot(path='ds_hub.png')
ev("()=>{const s=document.querySelector('.tkStrip');s.scrollIntoView({block:'center'})}");pg.wait_for_timeout(300);pg.screenshot(path='ds_hub.png')
ev("()=>{RG.sel='desert';enEntry()}");pg.wait_for_timeout(400);pg.screenshot(path='ds_en.png');ev("()=>{closeModal();tkEntry()}");pg.wait_for_timeout(400);pg.screenshot(path='ds_tk.png')
ev("()=>{closeModal();RG.sel='desert';enStart('mage')}");pg.wait_for_function("EN&&EN.rg==='desert'&&$('enHud')",timeout=60000);pg.wait_for_timeout(1500)
ev("()=>{window.enF0=enFrame;EN.god=true;window.__run=(n,mv)=>{const f=enF0;for(let i=0;i<n;i++){G.paused=false;$('enCh').hidden=true;EN.queue=EN.queue.filter(q=>q==='gift'&&0);joy.x=mv?Math.sin(i/40)*.8:0;joy.y=mv?Math.cos(i/40)*.8:0;G.time+=1/60;f(1/60);updParts(1/60);if(banT>0){banT-=1/60;if(banT<=0)$('banner').classList.remove('on')}}joy.x=joy.y=0;updCam(1);renderer.render(scene,camera)};enFrame=()=>{};EN.sch='fire';EN.S={fbolt:4,ring:3,rain:3};EN.ult='comet';EN.wave=7;EN.wt=-99;enStats();enHero();enRow()}")
sh=['hub','en','tk']
def shot(n,js,k=60,mv=0):
    ev("([a,k,m])=>{eval(a);__run(k,m)}",[js,k,mv]);pg.wait_for_timeout(1300 if 'torm' in js else 250);pg.screenshot(path=f'ds_{n}.png');sh.append(n)
shot('mob',"",420,1)
shot('sink',"dsSink(P.x+1.6,P.z+2,2.3,20);dsSink(P.x-2.4,P.z-2.6,2.3,20)",120)
shot('storm',"dsStorm(16)",150)
def boss(b,m,k):shot(b+m,f"EN.storm=null;const s=$('enStorm');s&&s.classList.remove('on');EN.wave=10;EN.wt=-99;EN.en.length=0;clearTels();EN.eb.length=0;EN.qs.length=0;EN.atk=.01;const e=enAdd('{b}',P.x,P.z-5.5,{{boss:1,k:1}});e.main=1;e.st='{m}';e.t=0;e.k=0;EN.boss=e;enBossBar()",k)
boss('pharaoh','sunspin',85);boss('scarabking','burrow',90);boss('scarabking','charge',30);boss('sanddragon','gale',95);boss('pharaoh','sinks',130)
Q=Image.new('RGB',(6*402,2*874))
for i,k in enumerate(sh[:12]):Q.paste(Image.open(f'ds_{k}.png').convert('RGB').resize((402,874)),(i%6*402,i//6*874))
Q.resize((1809,1311)).save('/tmp/dss.jpg')
