# 羊魔牧場生存挑戰：直接打到羊王倒下再接生存。LS= 派別、N= 次數、LAG/DASH 模擬手感
import os,json
ev("()=>{window.__noRender=1;sfx=()=>{};gtBaa=()=>{};window.setTimeout=(f=>(fn,t,...a)=>f(fn,t,...a))(window.setTimeout)}")
SC={'fire':('mage','火焰派'),'frost':('mage','寒冰派'),'holy':('paladin','審判派'),'guard':('paladin','守護派'),'summon':('necro','召喚派'),'plague':('necro','瘟疫派'),'arrow':('ranger','箭雨派'),'shade':('ranger','影刃派')}
LS=os.environ.get('LS','fire,frost,holy,guard,summon,plague,arrow,shade').split(',');N=int(os.environ.get('N','1'));R=[]
for i in range(N*len(LS)):
    k=LS[i%len(LS)];cl,sch=SC[k]
    ev("c=>{if(__en.EN)__en.clean();__en.goat(c)}",cl);pg.wait_for_function("window.__en.EN&&__en.EN.gt&&__en.EN.gt.on",timeout=60000)
    r=ev("""o=>{const bot=enBot(o),dt=1/30;let fps=0;const run=n=>{for(let i=0;i<n*30;i++){const E=__en.EN;if(!E||E.state!=='fight')return;if(G.paused){if(!enPickCard(o.sch&&!E.sch?o.sch:null))return;continue}bot();G.time+=dt;__en.step(dt)}};
      EN.god=1;run(600);const E=__en.EN;if(E.state==='fight')return{stall:1,kills:E.kills,t:E.t};EN.god=0;const t0=Math.round(E.t),l0=E.lvl;E.state='end';gtResult(true);gsStart();let mx=0;run(1500);joy.x=joy.y=0;const V=E.gt.sv;return{king:t0,l0,lv:E.lvl,surv:Math.round(V.t),n:V.n,k:E.kills-V.k0,by:E.by,ev:V.ev.join('+'),max:E.max}}""",{'sch':sch,'lag':float(os.environ.get('LAG','.14')),'dash':float(os.environ.get('DASH','.45')),'melee':k in('guard','shade')})
    R.append(r.get('surv',-1));print(k,json.dumps(r),flush=True)
print('surv',sorted(R))
