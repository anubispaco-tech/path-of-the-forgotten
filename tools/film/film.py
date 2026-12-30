import json,subprocess,time,sys,os
from playwright.sync_api import sync_playwright
scene,mode=sys.argv[1],sys.argv[2]   # mode: test / full
port=8300+ord(scene);W,H,S=432,(768 if scene=='B' else 668),2.5
srv=subprocess.Popen(['python3','-m','http.server',str(port),'--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
SV={"v":2,"lvl":42,"xp":2000,"gold":48200,"shards":1960,"crystals":880,"dust":300,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"camp":1,"tname":"","clear":{f"c{i}":1 for i in range(1,11)},"ending":1,"inv":[],"eq":{},"actEq":["burst","blizzard"],"unl":["act:burst","act:step","act:blizzard","slot:act2","slot:neck","sys:runes","diff:x"],"tal":{"t_atk":5,"t_hp":5},"runs":30,"telSince":1,"dev":True}
VT='''(()=>{const V=window.__V={on:0,t:0,raf:[],to:[],id:1e6};const pn=performance.now.bind(performance),R=requestAnimationFrame.bind(window),ST=setTimeout.bind(window),CT=clearTimeout.bind(window);let base=0;
performance.now=()=>V.on?V.t:pn();window.requestAnimationFrame=f=>V.on?(V.raf.push(f),1):R(f);window.setTimeout=(f,ms,...a)=>{if(!V.on)return ST(f,ms,...a);const i=++V.id;V.to.push({i,at:V.t+(ms||0),f:()=>f(...a)});return i};window.clearTimeout=i=>{V.to=V.to.filter(x=>x.i!==i);CT(i)};
V.start=()=>{V.t=pn();V.on=1};V.real=ST;V.adv=ms=>{V.t+=ms;const d=V.to.filter(x=>x.at<=V.t);V.to=V.to.filter(x=>x.at>V.t);d.sort((a,b)=>a.at-b.at).forEach(x=>x.f());const q=V.raf;V.raf=[];q.forEach(f=>f(V.t));for(const a of document.getAnimations()){try{if(!a.__v){a.pause();a.__v=1;a.currentTime=a.currentTime||0}const e=a.effect.getComputedTiming().endTime;const c=a.currentTime+ms;if(c>=e)a.finish();else a.currentTime=c}catch(x){}}}})()'''
SETUP='''()=>{window.__log=[];window.__cap=0;window.__t0=0;SFX.ctx={get currentTime(){return __V.t/1000},state:'running',resume(){},suspend(){}};for(const k in SOUNDS)SOUNDS[k]=(t,kk)=>{if(__cap)__log.push([k,+(t-__t0/1000).toFixed(3),kk])};
 toast=()=>{};window.__min=0;$('joyHint').style.display='none';tel=()=>{};save=()=>{};snapRun=()=>{};let A=[0,0],n=0;window.__auto=true;window.__manual=null;inputDir=()=>A;const jo=$('joy'),jk=$('joyK');
 window.__drive=()=>{if(!RUN||G.mode!=='run'||!__auto){A=[0,0];jo.classList.remove('on');return}if(__manual){A=__manual(n)}else if(n%4===0)A=BOT.think();n++;const m=Math.hypot(A[0],A[1])>.15;jo.classList.toggle('on',m);if(m){jo.style.left='104px';jo.style.top='540px';jk.style.transform=`translate(${A[0]*44}px,${A[1]*44}px)`}};
 window.__st=null;const b0=baseStats;baseStats=()=>Object.assign(b0(),__st||{});
 window.__wear=L=>{SAVE.inv=SAVE.inv.filter(i=>!i.tst);for(const[sl,b,r,lv]of L){const it=genGear(lv||40,sl,null,{r});it.base=b;it.n=D.GEAR[sl][b].n;it.tst=1;it.fx=null;SAVE.inv.push(it);SAVE.eq[sl]=it.id}rebuildHero()};
 window.__perks=o=>{for(const k in o)for(let i=0;i<o[k];i++)applyPerk(k,true);RUN.cq=[]};
 window.__tick=ms=>{if(__min&&RUN&&RUN.state==='fight'&&__V.t>(window.__sp||0)&&enemies.filter(e=>!e.dead).length<__min){__sp=__V.t+120;const q=freeSpot(3,.5),st=RUN.stage;spawnEnemy(pick(st.pool)[0],clamp(rnd(-HX+1,HX-1),-HX+1,HX-1),rnd(-HZ+2,HZ*.1),{})}if(RUN&&!window.__lv)RUN.need=1e9;__drive();__V.adv(ms)};
 window.__warm=(n,stop)=>{window.__noRender=1;const f=stop&&eval(stop);for(let i=0;i<n;i++){if(RUN){RUN.cq=[];if(RUN.choosing)closeChoice();RUN.hp=Math.max(RUN.hp,RUN.maxHp*.8)}__tick(1000/30);if(f&&f()){window.__noRender=0;return i}}window.__noRender=0;return -1};
 window.__seed=s=>{Math.random=()=>(s=(s*16807)%2147483647)/2147483647}}'''
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,device_scale_factor=S,service_workers='block');c.route('**/*google*/**',lambda r:r.abort())
    c.add_init_script(VT);c.add_init_script("localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(SV))
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:300]));ev=pg.evaluate
    pg.goto(f'http://localhost:{port}/');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000)
    pg.add_script_tag(path='fbot.js');pg.add_script_tag(path='/home/claude/path-of-the-forgotten/tools/sim/enbot.js');pg.click('#startBtn');pg.wait_for_timeout(1000);ev(SETUP);ev("closeModal()")
    def room(ch,n,perks,st,wear,seed=77):
        ev("([s,w])=>{__st=s;__wear(w)}",[st,wear]);ev("c=>startRun(c,{})",ch)
        pg.wait_for_function("(()=>{try{return RUN&&RUN.roomN>=1&&G.mode==='run'&&RUN.state!=='trans'}catch(e){return false}})()",timeout=60000)
        ev("([n,p])=>{RUN.cq=[];if(RUN.choosing)closeChoice();G.paused=false;__perks(p);if(n>1)return enterRoom(n)}",[n,perks]);pg.wait_for_timeout(1500)
        ev("s=>{__V.start();clock.getDelta();__seed(s);$('toast').classList.remove('on');toastT=0}",seed)
    ev("""()=>{SAVE.showGear=true;SAVE.en={wave:20,win:3,kills:1,runs:3,t:1};SAVE.enL={wave:20,win:1};SAVE.enD={wave:20,win:1};SAVE.trk={n:1,win:1,far:3,best:40,t:1,c:{}};SAVE.dg={s:2300,t:140,n:5,m:2};enTr=0;lookGrant=()=>[];
      window.__look=(a,h,w,b)=>{SAVE.mog={armor:a,head:h,weapon:w,neck:b};SAVE.enW={mage:w,paladin:w,necro:w,ranger:w}};
      let eb=null;const d0=__drive;window.__drive=()=>{if(!EN)return d0();EN.god=true;if(!window.__cards){EN.queue.length=0}if(G.paused){joy.x=joy.y=0}else{if(!eb)eb=enBot({lag:.14,dash:.35,melee:window.__melee});eb();if(window.__mv)[joy.x,joy.y]=__mv(EN.t)}
        const m=Math.hypot(joy.x,joy.y);const jo=$('joy'),jk=$('joyK');if(jo){jo.classList.toggle('on',m>.15);if(m>.15){jo.style.left='104px';jo.style.top='540px';jk.style.transform=`translate(${joy.x*44}px,${joy.y*44}px)`}}};
      enNext=()=>{};const i0=inputDir;inputDir=()=>EN?[joy.x,joy.y]:i0();
      window.__sk=(sch,ult,lv)=>{EN.sch=sch;EN.ult=ult;for(const k in ED.skills)if(ED.skills[k].s===sch||ED.skills[k].s===ult)EN.S[k]=lv;EN.lvl=lv*6;enStats();enHero()}}""")
    def endless(cls,rg,look,sch,ult,wave,lv,sec,seed):
        ev("l=>__look(...l)",look);ev("([c,r])=>{RG.sel=r;SAVE.enRun=null;enStart(c)}",[cls,rg]);pg.wait_for_function("EN&&EN.state==='fight'&&$('enHud')&&EN.hero&&EN.hero.rig",timeout=60000);pg.wait_for_timeout(2500)
        ev("([s,u,l,w,sd])=>{__sk(s,u,l);EN.wave=w;EN.wt=2;enHudUpd();$('enHint').style.display='none';__V.start();clock.getDelta();__seed(sd)}",[sch,ult,lv,wave,seed]);ev("n=>__warm(n)",int(sec*30));ev("()=>{$('banner').classList.remove('on');banT=0;document.querySelectorAll('#enToast,.enToast,#toast').forEach(e=>e.classList.remove('on'))}")
    events={}
    if scene=='B':
        L=[['0_2','hat2','x_void','backx_seraph'],['2_2','helmet2','x_thunder','backx_frost'],['3_2','hood2','x_soul','backx_ghost'],['1_2','hood1','x_phoenix','backx_phoenix'],['0_1','hat1','x_dragon','backx_drake'],['2_1','helmet1','x_seraph','backx_seraph'],['1_1','hood0','x_eclipse','backx_night'],['3_1','hood2','x_moon','backx_drake']]
        for l in L:ev("l=>{__look(...l);rgAtlas(l[0])}",l);pg.wait_for_timeout(350)
        ev("l=>{switchTab('tabLook');__look(...l);rebuildHero();showHubScene(true)}",L[0]);pg.wait_for_timeout(1200)
        pg.add_style_tag(content="body>*:not(canvas):not(script){visibility:hidden!important}body>* *{visibility:hidden!important}canvas{visibility:visible!important}")
        ev("()=>{uiZ=()=>12;const h0=typeof hubOffY==='function'?hubOffY:null;hubOffY=()=>-VH*.02;__V.start();clock.getDelta()}");N=152
        for n,l in enumerate(L):
            if n:events[n*19]="(()=>{__look(...%s);hubChar.rig.lt=0;hubChar.rig.k='';hubChar.rig.at=null;hubChar.root.rotation.y=.35;sfx('lvl')})()"%json.dumps(l)
            events[n*19+3]="(()=>{hubChar.rig.ap=1;once(hubChar,'Spellcast_Shoot',.6);hubChar.root.rotation.y=.35;sfx('hit')})()"
    elif scene=='C':
        ev("l=>__look(...l)",['0_2','hat2','x_dragon','backx_drake']);room('c6',22,{'front':2,'multi':2,'diag':2,'bounce':2,'minion':3,'legion':1,'thunder':1,'frost':2,'orbit':3,'phantom':2,'side':1,'chain':2,'fire':2},{'atk':420,'hp':9000,'crit':.5,'critM':2.4,'aspd':1.5},[['weapon',2,3],['head',2,3],['armor',2,3]],21);ev("()=>{$('banner').classList.remove('on');banT=0;__min=15;__warm(110)}");N=105
    elif scene=='D':endless('mage','snow',['0_2','hat2','x_void','backx_seraph'],'fire','comet',13,5,11,7);N=150
    elif scene=='E':
        ev("window.__melee=1");endless('paladin','lava',['2_2','helmet2','x_thunder','backx_drake'],'guard',None,9,5,6,11);ev("()=>{ED.boss.pool=['magmaking'];EN.bossW=true;EN.bossDone=false;enBoss(1);window.__mv=()=>{const b=EN.boss;if(!b)return[0,0];const x=b.x-P.x,z=b.z-P.z,l=Math.hypot(x,z)||1;if(l<2.6)return[Math.sin(EN.t*1.3)*.5,.35];return l>3.4?[x/l,z/l]:[0,0]}}");N=165
    elif scene=='F':endless('necro','desert',['3_2','hood2','x_soul','backx_ghost'],'summon',None,14,5,15,5);N=105
    elif scene=='G':
        ev("l=>__look(...l)",['1_1','hood0','x_eclipse','backx_night']);ev("()=>{RG.sel='snow';dgStart()}");pg.wait_for_function("EN&&EN.dg&&EN.state==='fight'&&$('enHud')",timeout=60000);pg.wait_for_timeout(1800)
        ev("()=>{__V.start();clock.getDelta();__seed(4);$('enHint').style.display='none';EN.t=100;const d=EN.dg;d.sc=2140;d.ph=5;d.pt=0;d.act=['spiral','quake'].map(k=>{const s={};if(DGP[k].b){const e=enAdd('magmaking',0,-DG.R-1,{boss:1,k:1});e.st='go';e.cd=1e9;s.e=e}return{k,s,t:.1}});window.__mv=t=>[Math.sin(t*1.7)*.95,Math.cos(t*1.7)*.95];__warm(70)}");N=120
    elif scene=='H':
        ev("l=>__look(...l)",['1_2','hood1','x_phoenix','backx_phoenix']);ev("()=>tkGo('ranger',{s:3,w:4,rev:0,hp:90,dm:.6,em:0,t:0,k:0,fb:['yeti','magmaking','pharaoh','tombking']},{sch:'arrow',ult:'pierceall',lvl:30,S:{abolt:5,volley:5},C:{},gear:{},K:{}})");pg.wait_for_function("EN&&EN.tk&&EN.tk.s===3&&EN.state==='fight'&&$('enHud')&&EN.hero",timeout=60000);pg.wait_for_timeout(700)
        ev("()=>{__V.start();clock.getDelta();__seed(8);$('enHint').style.display='none';for(const k in ED.skills)if(ED.skills[k].s==='arrow')EN.S[k]=5;0}".replace('WH','252'));pg.wait_for_timeout(300);ev('()=>{window.__noRender=0;for(let i=0;i<52;i++)__tick(1000/30)}');N=180
    elif scene=='I':
        ev("l=>__look(...l)",['3_1','hood2','x_moon','backx_seraph']);room('c10',30,{'front':1,'multi':1,'side':1,'frost':1,'orbit':2,'minion':2},{'atk':700,'hp':9000},[['weapon',1,5],['head',2,5],['armor',3,5]],41);ev("__warm(60)")
        ev("()=>{const e=enemies.find(e=>e.boss);e.phN=0;e.hp=e.max*.71;hitEnemy(e,e.max*.1,0,'#fff',{})}");ev("__warm(400,'()=>!!decree')");ev("()=>{$('banner').classList.remove('on');banT=0}");N=105
    ev("()=>{__cap=1;__t0=__V.t;window.__noRender=0}")
    shots=range(N);want=set(range(0,N,max(1,N//4))) if mode=='test' else None
    ff=None
    if mode=='full':ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p',f'g_{scene}.tmp.mp4'],stdin=subprocess.PIPE)
    t0=time.time();k=0
    for i in shots:
        if i in events:ev(events[i])
        ev("()=>__tick(1000/30)")
        if want is not None and i not in want:continue
        im=pg.screenshot(type='jpeg',quality=92)
        if ff:ff.stdin.write(im)
        else:open(f's_{scene}{k}.jpg','wb').write(im);k+=1
    if ff:ff.stdin.close();r=ff.wait();r==0 and os.rename(f'g_{scene}.tmp.mp4',f'g_{scene}.mp4')
    json.dump(dict(n=N,log=ev("__log")),open(f'l_{scene}.json','w'));print(scene,N,'秒',round(time.time()-t0),'音',ev("__log.length"),'ERR',errs[:3]);b.close()
srv.kill()
