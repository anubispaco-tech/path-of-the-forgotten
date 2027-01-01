"""音效紀錄：自動玩家用虛擬時間打幾場，記下每一個聲音，再用 tools/mix_sfx.py 疊成實際聽到的混音來量。用法：sound_log.py out.json port"""
import json,sys,time,subprocess,os
from playwright.sync_api import sync_playwright
port=sys.argv[2];H=os.path.dirname(os.path.abspath(__file__));root=os.path.dirname(os.path.dirname(H));jb=[j for j in json.load(open(os.environ.get('JB','/home/claude/work/jb.json')))]
srv=subprocess.Popen(['python3','-m','http.server',port,'--directory',root],stdout=-3,stderr=-3);time.sleep(1);O={}
SV={"v":2,"lvl":40,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"camp":1,"tname":"t","clear":{f"c{i}":1 for i in range(1,11)},"inv":[],"eq":{},"actEq":[],"tal":{},"runs":3,"telOff":True}
FAKE="""()=>{const node=()=>({gain:{value:1,setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},frequency:{value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){}},Q:{},playbackRate:{value:1,setTargetAtTime(){}},pan:{value:0},connect(){},start(){},stop(){}});
 window.__vt=0;const T=()=>window.__vt;SFX.ctx={get currentTime(){return T()},state:'running',createBufferSource:node,createGain:node,createStereoPanner:node,createBiquadFilter:node,createOscillator:node,resume(){}};SFX.out=node();SND.log=[];BGM.dk=null;bgmTick=()=>{};window.__noRender=1;
 let lt=0;const lg=()=>{if(window.__vt-lt>1||window.__vt<lt){lt=window.__vt;SND.log.push(['#lv',mxLv(),+lt.toFixed(2),0,1,0])}};const s=step;step=dt=>{window.__vt+=dt;lg();return s(dt)};const e=__en.step;__en.step=dt=>{window.__vt+=dt;lg();return e(dt)}}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    for kind,L in(('run',['c3','c7','c10','c11']),('en',[('mage','火焰派','fire'),('mage','寒冰派','frost'),('paladin','守護派','guard'),('ranger','箭雨派','arrow'),('necro','召喚派','summon')])):
      c=b.new_context(viewport={'width':402,'height':874},service_workers='block');c.route('**/*google*/**',lambda r:r.abort());c.add_init_script("if(!localStorage.pof_save_v2)localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(SV))
      pg=c.new_page();E=[];pg.on('pageerror',lambda e:E.append((str(e)+(e.stack or ''))[:500]));pg.goto(f'http://localhost:{port}/?dev=1');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000);pg.click('#startBtn');pg.wait_for_function("SND.buf&&SND.ubuf",timeout=30000)
      pg.evaluate(FAKE)
      if kind=='run':
        pg.add_script_tag(path=H+'/bot.js');pg.evaluate("()=>{const k=sfx;BOT.install();sfx=k}")
        for k in L:
          r=pg.evaluate("([i,o])=>{SND.log=[];SND.last={};SND.h={};SND.V=[];sndE=[];SND.rec=[];window.__vt=0;return BOT.run(i,o)}",[k,jb[0]['opt']]);O[k]=pg.evaluate("SND.log");print(k,{q:v for q,v in r.items() if q in('win','t','time','room','hp')},len(O[k]),flush=True)
      else:
        pg.add_script_tag(path=H+'/enbot.js')
        for cls,sch,n in L:
          pg.evaluate("c=>{RG.sel='snow';if(__en.EN)__en.clean();SAVE.enRun=null;SND.log=[];SND.last={};SND.h={};SND.V=[];sndE=[];SND.rec=[];window.__vt=0;__en.start(c)}",cls);pg.wait_for_function("window.__en.EN&&__en.EN.wave===1",timeout=60000)
          r=pg.evaluate("o=>enSim(+(new URLSearchParams(location.search).get('sec')||420),o)",{'sch':sch,'lag':.14,'melee':n=='guard'});O['en_'+n]=pg.evaluate("SND.log");print(n,r.get('win'),r.get('w'),len(O['en_'+n]),flush=True)
      print('ERR',list(dict.fromkeys(E))[:4]);c.close()
    b.close()
finally:srv.kill()
json.dump(O,open(sys.argv[1],'w'))
