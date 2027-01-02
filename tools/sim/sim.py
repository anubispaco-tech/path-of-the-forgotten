# 用法: sim.py jobs.json out.json  ；jobs=[{id,n,label,opt}]
import json,sys,time,subprocess,os
from playwright.sync_api import sync_playwright
jobs=json.load(open(sys.argv[1]));port=int(sys.argv[3]) if len(sys.argv)>3 else 8200
root=os.environ.get('POF',os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
srv=subprocess.Popen(['python3','-m','http.server',str(port),'--directory',root],stdout=-3,stderr=-3);time.sleep(1);out=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);c.route('**/*google*/**',lambda r:r.abort())
    c.add_init_script("window.__noRender=1;localStorage.setItem('pof_save_v2',JSON.stringify({v:2,lvl:1,pt1:1,pix8:1,style:'paint',lookSet:true,clear:{c1:2,c2:1,c3:1,c4:1,c5:1,c6:1,c7:1,c8:1,c9:1,c10:1,c11:1,c12:1,c13:1},tower:{best:300,top:300},inv:[],eq:{},actEq:['burst'],unl:['act:burst','act:blizzard','act:miasma','act:step','act:march','slot:act2','slot:act3','diff:x'],tal:{}}))")
    pg=c.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)[:200]))
    pg.goto(f'http://localhost:{port}/?dev=1');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000);pg.click('#startBtn');pg.wait_for_timeout(500)
    pg.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'bot.js'));pg.evaluate("BOT.install()")
    for j in jobs:
        for k in range(j['n']):
            t=time.time();r=pg.evaluate("([i,o])=>BOT.run(i,o)",[j['id'],j['opt']]);r['label']=j['label'];r['sec']=round(time.time()-t,1);out.append(r)
        json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
    if E:print('ERR',list(dict.fromkeys(E))[:5])
    b.close()
finally:srv.kill()
