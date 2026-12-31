import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','9814','--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox']);g=b.new_page(viewport={'width':900,'height':500})
    for w in['warden','wyrm']:
      g.goto(f'http://localhost:9814/lab/boss.html?b={w}&a=walk');g.wait_for_timeout(1200)
      print(w,g.evaluate("""()=>{window.__hold=1;const B=BRIG[W],F=W==='warden'?{legL:[110,395,0],legR:[238,405,3.14159]}:{leg:[235,385,0],legFF:[345,372,3.14159],legB:[150,370,3.64159]},o={};for(const l in F){const[x,y,f]=F[l];let P=null,s=0,n=0,a=0,m=0;for(let i=0;i<400;i++){const ph=i/60*5.2,q=B.st({t:3,mv:1,ph,act:'',p:0,hit:0}),v=B.v(l,[x,y],q),c=Math.cos(l==='legB'?ph+.5+3.14159:ph+f);if(P){const d=(v[0]-P[0])*60;if(c>0){a+=d;m++}else{s+=d;n++}}P=v}o[l]={踩地:Math.round(s/n),抬起:Math.round(a/m)}}return{走速:WK[W][0],...o}}"""))
    b.close()
finally:srv.kill()
