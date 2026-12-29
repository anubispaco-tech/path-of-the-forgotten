import json,subprocess,time,sys,os
from playwright.sync_api import sync_playwright
scene='E';mode,var=sys.argv[1],sys.argv[2];SC,BL=var[0],int(var[1])   # mode: test / full
port=8300+ord(scene)+(ord(SC)+BL)%50*3;W,H,S=432,690,5/3
srv=subprocess.Popen(['python3','-m','http.server',str(port),'--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
SV={"v":2,"lvl":42,"xp":2000,"gold":48200,"shards":1960,"crystals":880,"dust":300,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"camp":1,"tname":"","clear":{f"c{i}":1 for i in range(1,11)},"ending":1,"inv":[],"eq":{},"actEq":["burst","blizzard"],"unl":["act:burst","act:step","act:blizzard","slot:act2","slot:neck","sys:runes","diff:x"],"tal":{"t_atk":5,"t_hp":5},"runs":30,"telSince":1,"dev":True}
VT='''(()=>{const V=window.__V={on:0,t:0,raf:[],to:[],id:1e6};const pn=performance.now.bind(performance),R=requestAnimationFrame.bind(window),ST=setTimeout.bind(window),CT=clearTimeout.bind(window);let base=0;
performance.now=()=>V.on?V.t:pn();window.requestAnimationFrame=f=>V.on?(V.raf.push(f),1):R(f);window.setTimeout=(f,ms,...a)=>{if(!V.on)return ST(f,ms,...a);const i=++V.id;V.to.push({i,at:V.t+(ms||0),f:()=>f(...a)});return i};window.clearTimeout=i=>{V.to=V.to.filter(x=>x.i!==i);CT(i)};
V.start=()=>{V.t=pn();V.on=1};V.real=ST;V.adv=ms=>{V.t+=ms;const d=V.to.filter(x=>x.at<=V.t);V.to=V.to.filter(x=>x.at>V.t);d.sort((a,b)=>a.at-b.at).forEach(x=>x.f());const q=V.raf;V.raf=[];q.forEach(f=>f(V.t));for(const a of document.getAnimations()){try{if(!a.__v){a.pause();a.__v=1;a.currentTime=a.currentTime||0}const e=a.effect.getComputedTiming().endTime;const c=a.currentTime+ms;if(c>=e)a.finish();else a.currentTime=c}catch(x){}}}})()'''
SETUP='''()=>{window.__log=[];window.__cap=0;window.__t0=0;SFX.ctx={get currentTime(){return __V.t/1000},state:'running',resume(){},suspend(){}};for(const k in SOUNDS)SOUNDS[k]=(t,kk)=>{if(__cap)__log.push([k,+(t-__t0/1000).toFixed(3),kk])};
 toast=()=>{};window.__min=0;$('joyHint').style.display='none';tel=()=>{};save=()=>{};snapRun=()=>{};let A=[0,0],n=0;window.__auto=true;window.__manual=null;inputDir=()=>A;const jo=$('joy'),jk=$('joyK');
 window.__drive=()=>{if(!RUN||G.mode!=='run'||!__auto){A=[0,0];jo.classList.remove('on');return}if(__manual){A=__manual(n)}else if(n%4===0)A=BOT.think();n++;const m=Math.hypot(A[0],A[1])>.15;jo.classList.toggle('on',m);if(m){jo.style.left='104px';jo.style.top='612px';jk.style.transform=`translate(${A[0]*44}px,${A[1]*44}px)`}};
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
    pg.add_script_tag(path='fbot.js');pg.click('#startBtn');pg.wait_for_timeout(1000);ev(SETUP);ev("closeModal()")
    def lab(r):r.fulfill(path='/home/claude/work/bl/__lab/'+r.request.url.split('/__lab/')[1].split('?')[0])
    pg.route('**/__lab/**',lab)

    def room(ch,n,perks,st,wear,seed=77):
        ev("([s,w])=>{__st=s;__wear(w)}",[st,wear]);ev("c=>{__seed(909);startRun(c,{})}",ch)
        pg.wait_for_function("(()=>{try{return RUN&&RUN.roomN>=1&&G.mode==='run'&&RUN.state!=='trans'}catch(e){return false}})()",timeout=60000)
        ev("([n,p])=>{RUN.cq=[];if(RUN.choosing)closeChoice();G.paused=false;__perks(p);__seed(911);if(n>1)return enterRoom(n)}",[n,perks]);pg.wait_for_timeout(1500)
        ev("s=>{__V.start();clock.getDelta();__seed(s);$('toast').classList.remove('on');toastT=0}",seed)
    LOW=[['weapon',0,0,4],['head',0,0,4],['armor',0,1,4]]
    events={};pre=lambda:None
    if scene=='B':
        ev('SAVE.actEq=[]');room('c1',3,{'front':1},{'atk':24,'hp':400},LOW,5);ev('__min=5');ev("()=>{$('banner').classList.remove('on');banT=0;__warm(24)}");ev("__manual=n=>{const k=(n%70);return k<26?[Math.sin(n/70*2.1+.6)*.95,-.35]:[0,0]}");N=120
    elif scene=='C':
        ev('SAVE.actEq=[]');room('c1',3,{'front':1,'minion':1},{'atk':34,'hp':400},LOW,9);ev("()=>{$('banner').classList.remove('on');banT=0;__warm(50)}");ev("()=>{RUN.cq.push('lv');processQueue()}");N=84
        events={44:"(()=>{const q=document.querySelectorAll('#perkCards .pc');q[1].style.boxShadow='0 0 0 3px #ffe9b0,0 0 26px #ffe9b0'})()",54:"document.querySelectorAll('#perkCards .pc')[1].click()"}
    elif scene=='D':
        room('c6',22,{'front':2,'multi':2,'diag':2,'bounce':2,'minion':3,'legion':1,'thunder':1,'frost':2,'orbit':3,'phantom':2,'side':1,'chain':2,'fire':2},{'atk':420,'hp':9000,'crit':.5,'critM':2.4,'aspd':1.5},[['weapon',2,3],['head',2,3],['armor',2,3],['neck',2,3]],21);ev("()=>{$('banner').classList.remove('on');banT=0;__min=17;__warm(110)}");N=135
    elif scene=='E':
        CH,RN={'c':('c1',6),'s':('c9',30)}[SC]
        ev('SAVE.actEq=[]');room(CH,RN,{'front':1,'multi':1,'orbit':2},{'atk':26,'hp':9000},[['weapon',0,4],['head',0,4],['armor',2,4],['neck',0,4]],33)
        pg.add_script_tag(path='/home/claude/work/bl/lab2.js')
        if BL&1:ev("k=>__bg(k)",SC)
        if BL&2:ev("__fx()")
        ev("s=>__seed(s)",515)
        ev("()=>{$('banner').classList.remove('on');banT=0;__warm(50)}")
        print(ev("()=>JSON.stringify({p:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov,asp:camera.aspect,HX,HZ,RW,RD,coll:room.coll,torch:D.THEMES[room.themeKey||RUN.stage.theme],props:room.g.children.length,vo:camera.view,sz:[VW,VH],cm:[camMin,camMax]})"));N={'c':250,'s':170}[SC]
        events={12:"__cast('meteor')",122:"__cast('blizzard')",180:"__cast('march')"} if SC=='c' else {25:"(()=>{const e=enemies.find(e=>e.boss);e.state='gravity';e.t=0;e.ai.k=0;P.inv=9})()"}
        if SC=='c':ev('__min=6')
        if 0:N=128
    elif scene=='F':
        room('c10',30,{'front':1,'multi':1,'side':1,'frost':1,'orbit':2,'minion':2},{'atk':700,'hp':9000},[['weapon',1,5],['head',2,5],['armor',3,5],['neck',3,5]],41);ev("__warm(60)")
        ev("()=>{const e=enemies.find(e=>e.boss);e.phN=0;e.hp=e.max*.71;hitEnemy(e,e.max*.1,0,'#fff',{})}");ev("()=>{const o=decreeCall;let n=0;decreeCall=(k,w,d,e)=>o(n++%2?'stop':'go',w,d,e)}");print('decree',ev("__warm(400,'()=>!!decree')"));ev("()=>{$('banner').classList.remove('on');banT=0}");N=128
    elif scene=='G':
        T=[[['weapon',0,0],['head',0,0],['armor',0,1],['ring',0,1],['neck',0,1]],[['weapon',2,3],['head',2,3],['armor',2,3],['ring',0,3],['neck',2,3]],[['weapon',0,4],['head',0,4],['armor',2,4],['ring',0,4],['neck',0,4]],[['weapon',1,5],['head',2,5],['armor',3,5],['ring',0,5],['neck',3,5]]]
        for t in T:ev("w=>{__wear(w);switchTab('tabGear')}",t);pg.wait_for_timeout(700)
        ev("w=>{__wear(w);switchTab('tabGear');__V.start();$('toast').classList.remove('on');toastT=0}",T[0]);N=120
        for i in(1,2,3):events[i*30]="(()=>{__wear(%s);renderHub();sfx('lvl');toastT=0;$('toast').classList.remove('on')})()"%json.dumps(T[i])
    elif scene=='H':
        ev("()=>{switchTab('tabStage');__V.start()}");N=90
        pick="(()=>{const b=[...document.querySelectorAll('.wldSeg button')];b[%d].click();sfx('pick')})()";ev(pick%0);events={36:pick%1,64:"regionModal('ar')"}
    ev("()=>{__cap=1;__t0=__V.t;window.__noRender=0}")
    shots=range(N);want=set({'c':[24,34,45,130,140,192,205,225],'s':[10,45,60,75,90,110,130,150]}[SC]) if mode=='test' else None
    ff=None
    if mode=='full':ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',f'../bl/g_{var}.tmp.mp4'],stdin=subprocess.PIPE)
    t0=time.time();k=0
    for i in shots:
        if i in events:ev(events[i])
        ev("()=>__tick(1000/30)")
        if want is not None and i not in want:continue
        im=pg.screenshot(type='jpeg',quality=93)
        if ff:ff.stdin.write(im)
        else:open(f'/home/claude/work/bl/s_{var}{k}.jpg','wb').write(im);k+=1
    if ff:ff.stdin.close();r=ff.wait();r==0 and os.rename(f'../bl/g_{var}.tmp.mp4',f'../bl/g_{var}.mp4')
    json.dump(dict(n=N,log=ev("__log")),open(f'../bl/l_{var}.json','w'));print(scene,N,'秒',round(time.time()-t0),'音',ev("__log.length"),'ERR',errs[:3]);b.close()
srv.kill()
