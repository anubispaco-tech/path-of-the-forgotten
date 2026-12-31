import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
mode=sys.argv[1];port=sys.argv[2] if len(sys.argv)>2 else '8280'
srv=subprocess.Popen(['python3','-m','http.server',port,'--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
SV={"v":2,"lvl":20,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"camp":1,"tname":"t","clear":{f"c{i}":1 for i in range(1,6)},"inv":[],"eq":{},"actEq":[],"tal":{},"runs":3,"telOff":True}
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':402,'height':874},device_scale_factor=1.25,service_workers='block');c.route('**/*google*/**',lambda r:r.abort())
    c.add_init_script("if(!localStorage.pof_save_v2)localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(SV))
    pg=c.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)[:400]));pg.on('console',lambda m:m.type in('error','warning') and 'ERR_' not in m.text and 'ReadPix' not in m.text and E.append(m.text[:500]));ev=pg.evaluate
    pg.goto(f'http://localhost:{port}/?dev=1');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000);pg.click('#startBtn');pg.wait_for_timeout(1200)
    pg.add_script_tag(path='/home/claude/path-of-the-forgotten/tools/sim/enbot.js')
    snap=lambda n:(ev("()=>{window.__noRender=0}"),pg.wait_for_timeout(600),pg.screenshot(path=f'/home/claude/work/en_{n}.png'))
    if mode=='sim':
        N=int(sys.argv[3]);R=[]
        ev("()=>{window.__noRender=1;sfx=()=>{};window.setTimeout=(f=>(fn,t,...a)=>f(fn,t,...a))(window.setTimeout)}")
        SC={'fire':('mage','火焰派'),'frost':('mage','寒冰派'),'holy':('paladin','審判派'),'guard':('paladin','守護派'),'summon':('necro','召喚派'),'plague':('necro','瘟疫派'),'arrow':('ranger','箭雨派'),'shade':('ranger','影刃派')}
        LS=sys.argv[4].split(',') if len(sys.argv)>4 else list(SC)
        for i in range(N*len(LS)):
            k=LS[i%len(LS)];cls,sch=SC[k]
            ev("c=>{RG.sel=\"%s\";enTr=%d;if(__en.EN)"%(__import__("os").environ.get("RG","snow"),int(__import__("os").environ.get("TR","0")))+"__en.clean();SAVE.enRun=null;__en.start(c)}",cls);pg.wait_for_function("window.__en.EN&&__en.EN.wave===1",timeout=60000)
            r=ev("o=>enSim(1500,o)",{'sch':sch,'lag':float(__import__('os').environ.get('LAG','.14')),'dash':float(__import__('os').environ.get('DASH','.45')),'melee':k in('guard','shade')});R.append(r);print(json.dumps({q:v for q,v in r.items() if q not in('L',)},ensure_ascii=False),flush=True);print('   ',' '.join(f"w{x['w']}:{x['hp']}/L{x['lv']}/n{x['n']}/-{x['hurt']}/t{x['t']}" for x in r['L']),flush=True)
        print('win',sum(r['win'] for r in R),'/',N)
    else:
        exec(open(mode).read())
    print('ERR',list(dict.fromkeys(E))[:6]);b.close()
finally:srv.kill()
