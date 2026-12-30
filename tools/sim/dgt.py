from PIL import Image
ev("()=>{sfx=()=>{};window.__noRender=1;SAVE.en={wave:20,win:1}}")
B="""async()=>{const out=[];for(let g=0;g<GN;g++){RG.sel='snow';dgStart();await new Promise(r=>{const i=setInterval(()=>{if(EN&&EN.dg&&EN.state==='fight'&&$('enHud')){clearInterval(i);r()}},50)});const bot=enBot({lag:.16});let n=0;while(EN.state==='fight'&&n<30*400){G.paused=false;G.time+=1/30;bot();enStep(1/30);n++;if(n%900===0)await new Promise(r=>setTimeout(r))}out.push([+(EN.t).toFixed(0),Math.floor(EN.dg.sc),EN.dg.gn,EN.dg.on||0,EN.by,EN.dg.act.map(a=>a.k).join('+')]);await new Promise(r=>setTimeout(r,1500));enClean();toHub();await new Promise(r=>setTimeout(r,300))}return out}"""
for r in ev(B.replace('GN','8')):print(r)
ev("()=>{window.__noRender=0;dgEntry()}");pg.wait_for_timeout(500);pg.screenshot(path='dg_e.png');ev("()=>{closeModal();dgStart()}");pg.wait_for_function("EN&&EN.dg&&$('enHud')",timeout=60000);pg.wait_for_timeout(1500)
ev("()=>{enFrame0=enFrame;EN.god=true;window.__run=n=>{const f=enFrame0;for(let i=0;i<n;i++){G.paused=false;G.time+=1/60;f(1/60);updParts(1/60);if(banT>0){banT-=1/60;if(banT<=0)$('banner').classList.remove('on')}}updCam(1);renderer.render(scene,camera)};enFrame=()=>{}}")
sh=['e']
for t,ks in((30,['spiral']),(50,['rings','chase']),(80,['cracks','aim']),(100,['board']),(130,['quake','wall']),(150,['breath','lava'])):
    ev("([t,ks])=>{const d=EN.dg;EN.t=t;d.ph=4;d.pt=0;for(const a of d.act)if(a.s.e)a.s.e.st='dead';EN.eb.length=0;clearTels();EN.lp.length=0;d.act=ks.map(k=>{const s={};if(DGP[k].b){const e=enAdd(k==='quake'?'magmaking':'salamander',0,-DG.R-1,{boss:1,k:1});e.st='go';e.cd=1e9;s.e=e}return{k,s,t:.1}});P.x=1;P.z=2;__run(170)}",[t,ks]);pg.wait_for_timeout(150);pg.screenshot(path=f'dg_{ks[0]}.png');sh.append(ks[0])
ev("()=>{EN.god=false;EN.inv=0;EN.hp=1;enHurt(1,'x')}");pg.wait_for_timeout(1700);pg.screenshot(path='dg_r.png');sh.append('r')
Q=Image.new('RGB',(4*402,2*874))
for i,k in enumerate(sh):Q.paste(Image.open(f'dg_{k}.png').convert('RGB').resize((402,874)),(i%4*402,i//4*874))
Q.save('/tmp/dg.jpg')
