import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8263','--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
SV={"v":2,"lvl":48,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"tname":"t","clear":{f"c{i}":1 for i in range(1,11)},"inv":[],"eq":{},"actEq":[],"tal":{},"runs":3}
B="()=>{const e=enemies.find(e=>e.boss);window.__b=e;%s}"
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':402,'height':874},device_scale_factor=1.25);c.route('**/*google*/**',lambda r:r.abort())
    c.add_init_script("localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(SV))
    pg=c.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)[:300]));pg.on('console',lambda m:m.type in('error','warning') and 'ERR_' not in m.text and E.append(m.text[:400]));ev=pg.evaluate
    pg.goto('http://localhost:8263/?dev=1');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000);pg.click('#startBtn');pg.wait_for_timeout(1200)
    ev("()=>{window.__noRender=1;toast=()=>{};const b0=baseStats;baseStats=()=>Object.assign(b0(),{hp:99999,atk:1});window.__go=(n,f)=>{for(let i=0;i<n;i++){RUN.cq=[];if(RUN.choosing)closeChoice();G.paused=false;hitStopT=0;RUN.hp=RUN.maxHp;G.time+=1/30;step(1/30);if(f&&f())return i}return -1}}")
    def room(ch,n):
        ev("()=>{if(RUN){RUN.ended=true;clearRun()}SAVE.run=null}");ev("c=>{startRun(c,{})}",ch);pg.wait_for_function("(()=>{try{return RUN&&RUN.roomN>=1&&G.mode==='run'&&RUN.state!=='trans'}catch(e){return false}})()",timeout=60000)
        ev("n=>{RUN.cq=[];if(RUN.choosing)closeChoice();G.paused=false;return enterRoom(n)}",n);pg.wait_for_timeout(1500);ev("()=>{$('banner').classList.remove('on');__go(60)}")
    def snap(n):ev("()=>{window.__noRender=0;G.paused=true;$('perk').hidden=true}");pg.wait_for_timeout(700);pg.screenshot(path=f'f_{n}.png');ev("()=>{window.__noRender=1;G.paused=false}")
    def phase(n,cnt,adv):print(n,ev("([c,a])=>{const e=enemies.find(e=>e.boss);e.phN=0;e.hp=e.max*.67;hitEnemy(e,e.max*.1,0,'#fff',{});const r=__go(300,()=>tels.length>c);__go(a);return [r,tels.length]}",[cnt,adv]));snap(n)
    def ph(n,cond,adv,hp=.51):print(n,ev("([c,a,h])=>{const f=eval(c),e=enemies.find(e=>e.boss);if(h){e.phN=0;e.hp=e.max*h;hitEnemy(e,e.max*.1,0,'#fff',{})}const r=__go(500,f);__go(a);$('banner').classList.remove('on');return [r,tels.length]}",[cond,adv,hp]));snap(n)
    def ab(ch,n,setup,cond,frames,tag):
        room(ch,n);r=ev("([a,c])=>{const e=enemies.find(e=>e.boss);clearTels();BU.last=null;(eval(a))(e);const r=__go(500,eval(c));$('banner').classList.remove('on');return [r,BU.list.length]}",[setup,cond]);print(tag,r)
        for i,k in enumerate(frames):ev("k=>__go(k)",k);snap(tag+str(i))
    PH="e=>{P.inv=99;e.phN=0;e.hp=e.max*%s;hitEnemy(e,e.max*.1,0,'#fff',{})}";ST="e=>{P.inv=99;e.state='%s';e.t=0;e.ai.k=0;e.ai.br=0}";ANY="()=>BU.list.length>0"
    J=[('c1',10,PH%.51,'march'),('c2',15,PH%.51,'judge'),('c4',30,PH%.51,'strafe'),('c5',30,PH%.51,'halves'),('c6',30,PH%.67,'tide'),('c6',30,ST%'breath','breath'),('c7',30,PH%.67,'rails'),('c8',30,PH%.67,'storm'),('c8',30,ST%'sunray','sunray'),('c9',30,ST%'gravity','grav'),('c10',30,ST%'cleave','cleave'),('c10',30,ST%'swords','swords')]
    import sys
    for ch,n,su,tag in J:
        if len(sys.argv)<2 or tag in sys.argv[1].split(','):ab(ch,n,su,{'swords':'()=>swords10.length>0','cleave':ANY,'judge':ANY,'grav':ANY}.get(tag,'()=>BU.last&&BU.last.segs'),[3,3],'bu_'+tag)
    print('end',ev("()=>{clearTels();return [tels.length,scene.children.filter(m=>m.material&&m.material.isShaderMaterial&&m.position.y>-1&&m.material.uniforms.uK).length]}"));print('ERR',list(dict.fromkeys(E)));b.close()
finally:srv.kill()
