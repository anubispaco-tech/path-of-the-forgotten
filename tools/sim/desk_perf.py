import collections
ev("()=>{for(let i=0;i<20;i++)SAVE.inv.push(genGear(30,['weapon','head','armor','ring'][i%4],null,{r:3}));SAVE.unl=['act:burst','act:march','act:meteor','slot:act2','slot:act3'];SAVE.actEq=['burst','march','meteor'];save();startRun('c8',{})}");g.wait_for_function("RUN&&G.mode==='run'",timeout=60000);g.wait_for_timeout(4000)
ev("()=>{RUN.maxHp=RUN.hp=1e9;D.PERKS.filter(p=>D.SCHOOLS[p.sch]&&p.rar!=='l').slice(0,15).forEach((p,i)=>RUN.perks[p.id]=1);updHud();window.__f=dhUpd;const r=renderer.render;renderer.render=()=>{};}")
cd=c.new_cdp_session(g)
def tr(lbl):
    b.start_tracing(page=g,categories=['devtools.timeline','disabled-by-default-devtools.timeline','cc','viz'])
    n=ev("async()=>{let f=0,t=performance.now();await new Promise(r=>{(function k(){f++;performance.now()-t<4000?requestAnimationFrame(k):r()})()});return f/4}")
    T=json.loads(b.stop_tracing())['traceEvents'];q=collections.Counter();m=collections.Counter()
    for e in T:
        if e.get('ph')=='X':q[e['name']]+=e.get('dur',0)/1000;m[e['name']]+=1
    print(lbl,'fps',n,{k:(m[k],round(q[k])) for k in ['Paint','RasterTask','Layerize','UpdateLayoutTree','Layout','PrePaint','Commit','FireAnimationFrame']})
for z in range(2):
  ev('()=>{dhUpd=__f}');tr('on');ev('()=>{dhUpd=()=>{}}');tr('no canvas')
