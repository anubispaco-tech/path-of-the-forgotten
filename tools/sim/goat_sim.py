import os,json
ev("()=>{window.__noRender=1;sfx=()=>{};gtBaa=()=>{};window.setTimeout=(f=>(fn,t,...a)=>f(fn,t,...a))(window.setTimeout)}")
SC={'fire':('mage','火焰派'),'frost':('mage','寒冰派'),'holy':('paladin','審判派'),'guard':('paladin','守護派'),'summon':('necro','召喚派'),'plague':('necro','瘟疫派'),'arrow':('ranger','箭雨派'),'shade':('ranger','影刃派')}
LS=os.environ.get('LS','fire,frost,holy,guard,summon,plague,arrow,shade').split(',');N=int(os.environ.get('N','2'))
for i in range(N*len(LS)):
    k=LS[i%len(LS)];cl,sch=SC[k]
    ev("c=>{if(__en.EN)__en.clean();__en.goat(c)}",cl);pg.wait_for_function("window.__en.EN&&__en.EN.gt&&__en.EN.gt.on",timeout=60000)
    r=ev("""o=>{const bot=enBot(o),dt=1/30,L=[];let mx=0,bt=0,h0=0;for(let i=0;i<900*30;i++){const E=__en.EN;if(!E||E.state!=='fight')break;if(G.paused){if(!enPickCard(o.sch&&!E.sch?o.sch:null))break;continue}if(E.bossW&&!bt){bt=E.t;h0=E.hurtN||0}bot();G.time+=dt;__en.step(dt);mx=Math.max(mx,E.en.length)}joy.x=joy.y=0;const E=__en.EN;return{win:E.state==='win'||E.state==='end'&&E.hp>0,t:Math.round(E.t),herd:Math.round(bt||E.t),kills:E.kills,lv:E.lvl,hp:+(E.hp/E.max).toFixed(2),hurtHerd:+((bt?h0:E.hurtN||0)/E.max).toFixed(2),hurtBoss:+(bt?((E.hurtN||0)-h0)/E.max:0).toFixed(2),by:E.by,mx}}""",{'sch':sch,'lag':.14,'dash':.45,'melee':k in('guard','shade')})
    print(k,json.dumps(r),flush=True)
