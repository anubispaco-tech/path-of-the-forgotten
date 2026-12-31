# 網頁版逐頁檢查：python3 dka.py W H new|old [頁...]
import subprocess,time,sys,json,os
from playwright.sync_api import sync_playwright
W,H,ST=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];only=sys.argv[4].split(',') if len(sys.argv)>4 else None
port=8900+(W*3+H+len(ST)*7+(ST=='new')*31)%900;srv=subprocess.Popen(['python3','-m','http.server',str(port),'--directory','/home/claude/path-of-the-forgotten'],stdout=-3,stderr=-3);time.sleep(1)
base=dict(v=2,pt1=1,pix8=1,style='paint',lookSet=True,tname='66' if ST=='new' else '測試',coach=9,camp=1,telOff=True,tipQuit=1)
SV=dict(base,lvl=4,xp=105,gold=824,shards=53,crystals=190,clear={'c1':1}) if ST=='new' else dict(base,lvl=101,gold=1386000,shards=16700,crystals=2434,dust=420,ending=1,clear={**{f'c{k}':3 for k in range(1,11)},**{f'c{k}:{d}':1 for k in range(1,11) for d in 'hx'}},tower=dict(best=259,top=250),nm=dict(max=19,sel=19),diffSel={'c5':'m'},actEq=['blizzard','meteor','march'],unl=['act:burst','act:march','act:blizzard','act:step','act:meteor','diff:x','slot3','runes','neck'])
R="()=>{SAVE.enRun={rg:'snow',cls:'mage',wave:1,lvl:1};const n=['亡者z22l','PC頁面測試','夜行骨頭','名字很長的測試玩家甲乙','66'];const k=['fire','holy','summon','arrow'];BD=[];for(const p of['','lava_','desert_','trek_'])for(let i=0;i<5;i++)BD.push({id:'x'+i,name:n[i],sch:p+k[i%4],win:1,w:20,wave:20,sec:468+i*70,t:468+i*70,room:40-i,tr:i});for(let i=0;i<8;i++)BD.push({id:'d'+i,name:n[i%5],sch:'dodge',room:851-i*60,w:44,wave:44,sec:44,win:0,t:44})}"
OLD="()=>{SAVE.en={wave:20,win:3,runs:9,tr:4,kills:9130,sc:{fire:{t:2,b:[468,510,600]},guard:{t:0,b:[644]}}};SAVE.enL={wave:20,win:1,runs:3,tr:2,kills:812,sc:{}};SAVE.enD={wave:13,win:0,runs:2,kills:300,sc:{}};SAVE.trk={n:3,win:1,far:3,best:40,last:22,t:1720,c:{}};SAVE.dg={best:851,t:44,runs:4};for(let i=0;i<46;i++){const it=genGear(40+i%50,['weapon','head','armor','ring','neck'][i%5],null,{r:i%6});it.up=i%30;SAVE.inv.push(it);if(i>19&&i<25)SAVE.eq[it.slot]=it.id}}"
NEW="()=>{for(let i=0;i<6;i++){const it=genGear(3+i,['weapon','head','armor','ring'][i%4],null,{r:i%2});SAVE.inv.push(it);if(i<3)SAVE.eq[it.slot]=it.id}}"
P=[(t,f"document.querySelector('[data-tab={t}]').click()",0) for t in('tabStage','tabGear','tabGacha','tabQuest','tabTal','tabLook')]
P+=[('map',"()=>{switchTab('tabStage');SC.map=true;renderStages()}",0),('reg',"()=>{SC.map=false;renderStages();regionModal('c3')}",1),('tw',"regionModal('tw')",1),('npc',"()=>{const k=Object.keys(D.NPCS)[0];npcModal(k,()=>closeModal())}",1),
 ('en',"enEntry()",1),('tk',"tkEntry()",1),('dg',"dgEntry()",1),('ar',"regionModal('ar')",1),
 ('item',"()=>{switchTab('tabGear');document.querySelector('#tabGear .inv .it').click()}",1),('slot',"document.querySelector('#tabGear .slot').click()",1),('forge',"()=>{const b=[...document.querySelectorAll('#tabGear .btn')].find(b=>/一鍵強化/.test(b.textContent));b&&b.click()}",1),('merge',"()=>{const b=[...document.querySelectorAll('#tabGear .btn')].find(b=>/合成/.test(b.textContent));b&&b.click()}",1),('clean',"()=>{const b=[...document.querySelectorAll('#tabGear .btn')].find(b=>/清理/.test(b.textContent));b&&b.click()}",1),
 ('soul',"()=>{gaSel=1;switchTab('tabGacha');renderGacha()}",0),('rune',"()=>{gaSel=2;renderGacha()}",0),('pull',"()=>{SAVE.crystals+=5000;pull(D.BOXES[1],10)}",1.5),('name',"()=>{const e=document.querySelector('.hubTop .acctMain')||document.querySelector('.hubTop');e.click()}",1),
 ('run',"startRun('c1',{})",8),('perk',"()=>{RUN.god=true;gainXp(400)}",2.2),('pause',"()=>{$('perk').hidden=true;G.paused=false;$('pauseBtn').click()}",1),('res',"()=>{$('pause').hidden=true;G.paused=false;endRun(true)}",3.5),
 ('enrun',"()=>{closeModal();$('modal').hidden=true;try{RUN.ended=true}catch(e){}SAVE.enRun=null;__en.start('paladin')}",9),('school',"EN.queue.push('school')",1.8),('elv',"()=>{enHide();EN.sch='guard';EN.queue.push('lv')}",1.8),('egear',"()=>{enHide();EN.wave=10;EN.gear={armor:{slot:'armor',base:0,r:2,lv:4,n:'舊袍',fx:['boom']},weapon:enItem(1)};EN.queue.push({k:'gear',r:0})}",1.8),('epause',"()=>{enHide();$('enPauseBtn').click()}",1.2),('eres',"()=>{enHide();EN.hp=0;try{enEnd(false)}catch(e){console.error('enEnd '+e)}}",3)]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--no-sandbox'])
    c=b.new_context(viewport={'width':W,'height':H},service_workers='block');c.route('**/*google*/**',lambda r:r.abort());c.add_init_script("if(!localStorage.getItem('pof_save_v2'))localStorage.setItem('pof_save_v2',"+json.dumps(json.dumps(SV))+")")
    pg=c.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)[:200]));ev=pg.evaluate;pg.goto(f'http://localhost:{port}/?dev=1');pg.wait_for_function("!document.getElementById('title').hidden",timeout=90000);pg.add_script_tag(path='/home/claude/work/audit.js');pg.wait_for_timeout(500)
    d=f'/tmp/dk/{W}x{H}_{ST}';os.makedirs(d,exist_ok=True)
    def look(n):
        pg.screenshot(path=f'{d}/{n}.png');q=ev('audit()')
        if q:print(f'[{W}x{H} {ST}] {n}');[print('   ',x) for x in q[:14]]
    if not only or 'title' in only:look('title')
    pg.click('#startBtn');pg.wait_for_timeout(1800);ev("()=>{sfx=()=>{};closeModal()}");ev(OLD if ST=='old' else NEW);ev(R);ev("()=>{save();renderHub()}");pg.wait_for_timeout(500)
    for n,js,md in P:
        if only and n not in only and not(md>1):continue
        if only and md>1 and not(set(only)&{q[0] for q in P if q[2]>1}):continue
        try:ev(js)
        except Exception as x:print('  !!',n,str(x)[:140]);continue
        pg.wait_for_timeout(int(max(1,md)*1000) if md!=1 else 900)
        look(n)
        if md==1:ev("closeModal()")
        if n=='pull':ev("closeModal()")
    print('ERR',list(dict.fromkeys(E))[:5]);b.close()
finally:srv.kill()
