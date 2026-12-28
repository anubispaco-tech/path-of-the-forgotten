import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8261','--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
SV={"v":2,"lvl":48,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"tname":"t","clear":{f"c{i}":1 for i in range(1,11)},"inv":[],"eq":{},"actEq":[],"tal":{},"runs":3}
B="()=>{const e=enemies.find(e=>e.boss);window.__b=e;%s}"
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':402,'height':874},device_scale_factor=1.25);c.route('**/*google*/**',lambda r:r.abort())
    c.add_init_script("localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(SV))
    pg=c.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)[:300]));pg.on('console',lambda m:m.type in('error','warning') and 'ERR_' not in m.text and E.append(m.text[:400]));ev=pg.evaluate
    pg.goto('http://localhost:8261/?dev=1');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000);pg.click('#startBtn');pg.wait_for_timeout(1200)
    ev("()=>{window.__noRender=1;toast=()=>{};const b0=baseStats;baseStats=()=>Object.assign(b0(),{hp:99999,atk:1});window.__go=(n,f)=>{for(let i=0;i<n;i++){RUN.cq=[];if(RUN.choosing)closeChoice();G.paused=false;hitStopT=0;RUN.hp=RUN.maxHp;G.time+=1/30;step(1/30);if(f&&f())return i}return -1}}")
    def room(ch,n):
        ev("()=>{if(RUN){RUN.ended=true;clearRun()}SAVE.run=null}");ev("c=>{startRun(c,{})}",ch);pg.wait_for_function("(()=>{try{return RUN&&RUN.roomN>=1&&G.mode==='run'&&RUN.state!=='trans'}catch(e){return false}})()",timeout=60000)
        ev("n=>{RUN.cq=[];if(RUN.choosing)closeChoice();G.paused=false;return enterRoom(n)}",n);pg.wait_for_timeout(1500);ev("()=>{$('banner').classList.remove('on');__go(60)}")
    def snap(n):ev("()=>{window.__noRender=0;G.paused=true;$('perk').hidden=true}");pg.wait_for_timeout(700);pg.screenshot(path=f'f_{n}.png');ev("()=>{window.__noRender=1;G.paused=false}")
    def phase(n,cnt,adv):print(n,ev("([c,a])=>{const e=enemies.find(e=>e.boss);e.phN=0;e.hp=e.max*.67;hitEnemy(e,e.max*.1,0,'#fff',{});const r=__go(300,()=>tels.length>c);__go(a);return [r,tels.length]}",[cnt,adv]));snap(n)
    def ph(n,cond,adv,hp=.51):print(n,ev("([c,a,h])=>{const f=eval(c),e=enemies.find(e=>e.boss);if(h){e.phN=0;e.hp=e.max*h;hitEnemy(e,e.max*.1,0,'#fff',{})}const r=__go(500,f);__go(a);$('banner').classList.remove('on');return [r,tels.length]}",[cond,adv,hp]));snap(n)
    room('c9',30)
    ev("()=>{const e=enemies.find(e=>e.boss);e.phN=0;e.hp=e.max*.67;hitEnemy(e,e.max*.1,0,'#fff',{});P.inv=99;__go(400,()=>SB.list.length>0);$('banner').classList.remove('on')}")
    for i,k in enumerate([1,2,2,2,4,5]):ev("k=>__go(k)",k);print(ev("SB.list.length&&SB.list[0].t"));snap('b%d'%i)
    ev("()=>__go(40)");print(ev("SB.list.length"))
    print('after',ev("()=>{clearTels();return [tels.length,scene.children.filter(m=>m.material&&m.material.isShaderMaterial&&m.position.y>-1&&m.material.uniforms.uK).length]}"));print('ERR',list(dict.fromkeys(E)));b.close()
finally:srv.kill()
