"""整體宣傳片（v1.59 版）分段錄製：promo.py B|C|J|I|D|E|F|G|H test|full。沿用 film.py 的虛擬時間與開場函式，換掉段落內容與音效紀錄；在工作資料夾執行"""
import os,re,sys
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));s=open(H+'/film.py').read()
def sub(a,b,n=1):
    global s
    assert a in s,a[:70];s=s.replace(a,b,n)
FAKE=re.search(r'FAKE="""(.*?)"""',open(R+'/tools/sim/sound_log.py').read(),re.S)[1].split("\n let lt=0")[0];FAKE=FAKE[FAKE.index('const node'):].replace('window.__vt=0;const T=()=>window.__vt;','const T=()=>__V.t/1000;').replace('window.__noRender=1;','')
sub("SFX.ctx={get currentTime(){return __V.t/1000},state:'running',resume(){},suspend(){}};for(const k in SOUNDS)SOUNDS[k]=(t,kk)=>{if(__cap)__log.push([k,+(t-__t0/1000).toFixed(3),kk])};",FAKE.replace('\n',' ')+";SFX.ctx.suspend=()=>{};")
sub("port=8300+","port=8500+");sub('range(1,11)','range(1,14)');sub('"ending":1','"ending":1,"cbs":0,"telOff":True,"fxl":"full","turnTip":9')
sub("path='fbot.js'","path=H+'/fbot.js'");sub("pg.wait_for_timeout(1000);ev(SETUP)","pg.wait_for_function('SND.buf&&SND.ubuf',timeout=40000);pg.wait_for_timeout(800);ev(SETUP)")
sub("()=>{__cap=1;","()=>{SND.log=[];__cap=1;");sub('log=ev("__log")','log=ev("()=>SND.log.map(q=>[q[0],q[1],+(q[2]-__t0/1000).toFixed(3),q[3],q[4],q[5]])")');sub('ev("__log.length")','ev("SND.log.length")')
sub('"gold":48200','"gold":48200')
# 造型：六套套裝＋兩款幻化，配專屬武器與光翼
i=s.index("        L=[['0_2','hat2'");j=s.index('\n',i);s=s[:i]+"L=0".join(['        ',''])+'\n'+"        L=[['seclipse','hs_eclipse','x_void','backx_lvoid'],['stemple','hs_temple','x_seraph','backx_lgold'],['sdragon','hs_dragon','x_dragon','backs_dragon'],['srose','hs_rose','x_moon','backx_lblood'],['svoid','hs_void','x_eclipse','backx_night'],['sdrown','hs_drown','trident','backx_laur'],['0_2','h_gold','x_goat','backg_ram'],['1_2','hood2','x_phoenix','backx_lmagma']]"+s[j:]
sub("rgAtlas(l[0])}\",l);pg.wait_for_timeout(350)","robeImg(l[0]);rgAtlas(l[0])}\",l);pg.wait_for_timeout(700)")
a=s.index("    elif scene=='C':");b=s.index("    elif scene=='D':")
s=s[:a]+'''    elif scene=='C':
        ev("l=>__look(...l)",['seclipse','hs_eclipse','x_void','backx_lvoid']);room('c14',9,{'front':2,'multi':2,'diag':1,'bounce':1,'minion':2,'frost':1,'orbit':3,'side':1,'chain':2},{'atk':900,'hp':9000,'crit':.5,'critM':2.4,'aspd':1.5},[['weapon',2,3],['head',2,3],['armor',2,3]],21);ev("()=>{$('banner').classList.remove('on');banT=0;__min=9;__warm(95)}");N=90
    elif scene=='J':
        ev("l=>__look(...l)",['stemple','hs_temple','x_seraph','backx_lgold']);room('c13',12,{'front':2,'multi':2,'diag':1,'thunder':1,'fire':2,'orbit':2,'side':1,'chain':1},{'atk':900,'hp':9000,'crit':.5,'critM':2.4,'aspd':1.5},[['weapon',2,3],['head',2,3],['armor',2,3]],33);ev("()=>{$('banner').classList.remove('on');banT=0;__min=9;__warm(95)}");N=75
    elif scene=='I':
        ev("l=>__look(...l)",['sdragon','hs_dragon','x_dragon','backx_lmagma']);room('c14',30,{'front':1,'multi':1,'side':1,'orbit':2},{'atk':300,'hp':90000},[['weapon',1,5],['head',2,5],['armor',3,5]],41);ev("()=>{castActive=()=>{};hurtP=()=>{};__warm(70)}")
        ev("()=>{const e=enemies.find(e=>e.boss);window.__bs=(k,x)=>{e.state=k;e.t=0;e.ai.k=0;e.cd=9};e.max=1e9;e.hp=e.max*.82;e.phN=1.5;clearTels();$('banner').classList.remove('on');banT=0;__bs('tents')}");N=150;events[52]="__bs('gaze')";events[104]="__bs('drake')"
'''+s[b:]
i=s.index("    elif scene=='I':\n        ev(\"l=>__look(...l)\",['3_1'");j=s.index("    ev(\"()=>{__cap=1") if "    ev(\"()=>{__cap=1" in s else s.index("    ev(\"()=>{SND.log=[];__cap=1");s=s[:i]+s[j:]
sub("'comet',13,5,11,7);N=150","'comet',13,5,11,7);N=120")
sub("['0_2','hat2','x_void','backx_seraph'],'fire'","['svoid','hs_void','x_dragon','backx_lvoid'],'fire'");sub("['2_2','helmet2','x_thunder','backx_drake']","['stemple','hs_temple','x_thunder','backx_lgold']")
sub("N=165","N=120");sub("__warm(70)}\");N=120","__warm(70)}\");N=90")
sub("['1_2','hood1','x_phoenix','backx_phoenix']);ev(\"()=>tkGo","['srose','hs_rose','x_phoenix','backx_lblood']);ev(\"()=>tkGo");sub("N=180","N=110");sub("i<52","i<88")
H_=H;exec(compile("import os\nH_=%r\n"%H+s.replace("path=H+'/fbot.js'","path=H_+'/fbot.js'"),'promo','exec'))
