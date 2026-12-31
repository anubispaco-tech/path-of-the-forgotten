import subprocess,time,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
L=sys.argv[1].split(',');srv=subprocess.Popen(['python3','-m','http.server','9815','--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page(viewport={'width':1100,'height':620});E=[];g.on('pageerror',lambda e:E.append(str(e)));o=Image.new('RGB',(2100,len(L)*330))
    for j,w in enumerate(L):
      g.goto(f'http://localhost:9815/lab/boss.html?b={w}');g.wait_for_timeout(1300);g.evaluate("window.__hold=1")
      for i,(m,e,ph) in enumerate([('idle',.5,0),('walk',.3,1.2),('walk',.3,2.7),('walk',.3,4.3),('swing',.27,0),('cast',1.32,0)]):
        g.evaluate("([m,e,p])=>{go('idle');mv=0;for(let i=0;i<20;i++)step(.03);go(m);if(m==='walk'){mv=1;ph=p-.3*5.2}for(let t=0;t<e-.001;t+=.0166)step(.0166)}",[m,e,ph]);g.locator('#B canvas').screenshot(path='/tmp/l.png');im=Image.open('/tmp/l.png');im=im.resize((350,int(im.height*350/im.width)));o.paste(im.crop((0,max(0,im.height-330),350,im.height)),(i*350,j*330))
      ImageDraw.Draw(o).text((5,j*330+5),w,fill=(255,255,0))
    o.save('/tmp/m.jpg',quality=88);print(E);b.close()
finally:srv.kill()
