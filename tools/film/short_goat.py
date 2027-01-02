"""直式短片「888 隻羊」分段錄製：short_goat.py A|B|C test|full（在工作資料夾執行）。A 吃草到衝鋒、B 大混戰、C 羊王萬羊奔騰"""
import json,subprocess,time,sys,os,re
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));F=open(H+'/film.py').read()
VT=re.search(r"VT='''(.*?)'''",F,re.S)[1];FAKE=re.search(r'FAKE="""(.*?)"""',open(R+'/tools/sim/sound_log.py').read(),re.S)[1].replace('window.__noRender=1;','').split("\n let lt=0")[0]
FAKE=FAKE[FAKE.index('const node'):].replace('window.__vt=0;const T=()=>window.__vt;','const T=()=>__V.t/1000;')
sc,mode=sys.argv[1:3];port=8700+ord(sc);N=dict(A=165,B=165,C=170)[sc]
SV={"v":2,"lvl":45,"gold":48200,"pt1":1,"pix8":1,"style":"paint","lookSet":True,"tipQuit":1,"camp":1,"cbs":0,"tname":"骨頭","clear":{f"c{i}":1 for i in range(1,12)},"ending":1,"inv":[],"eq":{},"actEq":[],"tal":{},"runs":30,"telOff":True,"fxl":"full"}
srv=subprocess.Popen(['python3','-m','http.server',str(port),'--directory',R],stdout=-3,stderr=-3);time.sleep(1);errs=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':432,'height':768},has_touch=True,is_mobile=True,device_scale_factor=2.5,service_workers='block');c.route('**/*google*/**',lambda r:r.abort());c.add_init_script(VT);c.add_init_script("localStorage.setItem('pof_save_v2',JSON.stringify(%s))"%json.dumps(SV))
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:300]));ev=pg.evaluate;pg.goto(f'http://localhost:{port}/?dev=1');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000)
    pg.add_script_tag(path=R+'/tools/sim/enbot.js');pg.click('#startBtn');pg.wait_for_function("SND.buf&&SND.ubuf",timeout=40000);ev("closeModal()")
    ev("()=>{%s;const g0=gtBaa;gtBaa=(k,v)=>{const t=__V.t/1000;if(t-(GT.bt||-9)<.12)return;GT.bt=t;SND.log&&SND.log.push(['@baa',0,t,v||.5,k||1,0])};tel=()=>{};save=()=>{};enSave=typeof enSave==='function'?()=>{}:0}"%FAKE)
    ev("()=>{SAVE.showGear=true;SAVE.looks={'head:h_gold':1,'neck:backg_ram':1};SAVE.mog={armor:'0_2',head:'h_gold',weapon:'x_dragon',neck:'backg_ram'};SAVE.enW={mage:'x_dragon'};gtStart('mage')}")
    pg.wait_for_function("EN&&EN.gt&&EN.gt.on&&EN.state==='fight'&&$('enHud')&&EN.hero&&EN.hero.rig",timeout=60000);pg.wait_for_timeout(2500)
    pg.add_style_tag(content="#enHint,#enDash,#enDp,#dpBtn,#enUlt,#joy,#enAr,#toast,.enToast,#enToast,#banner,#enRow,.hudRight button,#enEv{display:none!important}")
    ev("""s=>{enNext=()=>{};enRoll=typeof enRoll==='function'?enRoll:0;EN.sch='fire';EN.ult='comet';for(const k in ED.skills)if(ED.skills[k].s==='fire'||ED.skills[k].s==='comet')EN.S[k]=5;EN.lvl=30;enStats();enHero();EN.queue.length=0;$('enCh').hidden=true;G.paused=false;EN.god=true;
      EN.en.length=0;EN.gt.H.length=0;EN.xp=0;EN.need=1e9;EN.kills=s==='A'?0:s==='B'?520:888;gtSpawn=()=>{};
      window.__herd=(x,z,n)=>{const k=EN.kills;EN.kills=n;const i=EN.en.length;gtHerd(.9);EN.kills=k;const H=EN.gt.H[EN.gt.H.length-1],dx=x-H.x,dz=z-H.z;for(const e of EN.en.slice(i)){e.x+=dx;e.z+=dz}H.x=x;H.z=z};
      __V.start();clock.getDelta();let q=s.charCodeAt(0)*7919;Math.random=()=>(q=(q*16807)%2147483647)/2147483647;
      window.__mv=null;const bot=enBot({lag:.14,dash:.2});window.__tick=ms=>{EN.god=true;EN.hp=EN.max;EN.queue.length=0;if(EN.need)EN.need=1e9;if(window.__mv)[joy.x,joy.y]=__mv();else bot();__V.adv(ms)};window.__f=0;const k0=enSkills;enSkills=dt=>{if(!window.__hold)k0(dt)}}""",sc)
    EVT={}
    if sc=='A':
        ev("()=>{for(const[x,z]of[[-3.4,-8.6],[3.5,-9.2],[0,-13],[-5,-14],[5.2,-14.4],[-4.6,8.8],[4.6,9.2],[0,12]])__herd(P.x+x,P.z+z,60);window.__hold=1;window.__mv=()=>__f<62?[0,0]:__f<90?[0,-.75]:__f<112?[0,.5]:[Math.sin(__f/16)*.7,.35]}")
        EVT[92]="()=>{for(const H of EN.gt.H.slice())gtWake(H)}";EVT[124]="()=>{window.__hold=0}"
    elif sc=='B':
        ev("()=>{const q=()=>{for(let i=0;i<9;i++){const a=i/9*6.283+.2;__herd(P.x+Math.sin(a)*7.5,P.z+Math.cos(a)*11,520)}for(const H of EN.gt.H.slice())gtWake(H)};q();window.__q=q;for(let i=0;i<34;i++)__tick(1000/30)}");EVT[40]=EVT[95]="()=>__q()"
    else:
        ev("()=>{EN.bossW=true;EN.bossDone=false;EN.wave=15;enBoss();window.__mv=()=>[0,0];let n=0;while((!EN.mb||!EN.mb.bf||EN.intro)&&n++<400)__tick(1000/30);const e=EN.mb;e.x=P.x;e.z=P.z-5.5;e.hp=e.max*.6;e.bf.p=2;e.bf.lock=0;for(let i=0;i<8;i++)__tick(1000/30);EN.eb.length=0;clearTels();e.bf.n=0;e.st='sig';e.sk='herd';e.t=0;e.k=0;window.__mv=null}")
    ev("()=>{SND.log=[];window.__t0=__V.t/1000;document.querySelectorAll('.ov').forEach(o=>o.hidden=true)}")
    out=f'sg_{sc}.mp4';ff=None
    if mode=='full':ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','15','-preset','veryfast','-pix_fmt','yuv420p','sg_'+sc+'.tmp.mp4'],stdin=subprocess.PIPE)
    want=[int(x) for x in os.environ.get('AT','5,60,100,115,130,160').split(',')];t0=time.time()
    for i in range(N):
        if i in EVT:ev(EVT[i])
        ev("i=>{window.__f=i;__tick(1000/30)}",i)
        if ff:ff.stdin.write(pg.screenshot(type='jpeg',quality=92))
        elif i in want:pg.screenshot(path=f'st_{sc}{i}.png')
    if ff:ff.stdin.close();assert ff.wait()==0;os.rename(f'sg_{sc}.tmp.mp4',out)
    json.dump(dict(n=N,log=ev("()=>SND.log.map(q=>[q[0],q[1],+(q[2]-__t0).toFixed(3),q[3],q[4],q[5]])")),open(f'sl_{sc}.json','w'))
    print(sc,N,'秒',round(time.time()-t0),'音',ev("SND.log.length"),ev("()=>[EN.en.length,EN.kills,EN.mb&&EN.mb.st]"),'ERR',errs[:3]);b.close()
finally:srv.kill()
