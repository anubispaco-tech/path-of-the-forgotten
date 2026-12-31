import json,subprocess,time,sys
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]);tag=sys.argv[3]
srv=subprocess.Popen(['python3','-m','http.server','9801','--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
SV={"v":2,"lvl":40,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"camp":1,"cbs":0,"tname":"測試","clear":{f"c{i}":1 for i in range(1,9)},"eq":{},"actEq":[],"tal":{},"runs":30,"coach":9,"inv":[],"gold":52000,"shards":800,"crystals":460,"telOff":True,"scTip":3}
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':W,'height':H},service_workers='block');c.route('**/*google*/**',lambda r:r.abort());c.add_init_script("if(!localStorage.pof_save_v2)localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(SV))
    g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and E.append(m.text[:300]));ev=g.evaluate
    g.goto('http://localhost:9801/?dev=1&camp=1');g.wait_for_function("!document.getElementById('title').hidden",timeout=90000);g.wait_for_timeout(600);g.click('#startBtn');g.wait_for_function("CP.on",timeout=60000)
    S=lambda n:g.screenshot(path=f'/home/claude/work/cp_{tag}{n}.png')
    exec(open(sys.argv[4]).read())
    print('ERR',list(dict.fromkeys(E))[:6]);b.close()
finally:srv.kill()
