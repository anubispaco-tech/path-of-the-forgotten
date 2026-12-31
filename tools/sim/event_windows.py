from PIL import Image
I=[]
ev("()=>{SAVE.unl=[];startRun('c8',{})}");pg.wait_for_function("RUN&&G.mode==='run'",timeout=60000);pg.wait_for_timeout(3500)
print('缺字',ev("()=>D.EVENTS.map(e=>e.id+e.n).join()"))
CK="()=>{const W=innerWidth;return[...document.querySelectorAll('#perk *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)}).map(e=>e.className||e.id||e.tagName).slice(0,6)}"
for W in(402,360):
  pg.set_viewport_size({'width':W,'height':800})
  for id in ev("()=>D.EVENTS.map(e=>e.id)"):
    ev("id=>{RUN.gold=26090;openEvent(id)}",id);pg.wait_for_timeout(700);r=ev(CK);print(W,id,'超框' if r else 'ok',r)
    if W==402:pg.screenshot(path='/tmp/l.png');I.append(Image.open('/tmp/l.png').resize((402,800)).copy())
    ev("()=>closeChoice()")
  ev("()=>openChoice('第 270 層，已存入獎勵','這是一個非常非常長的標題用來測試換行')");pg.wait_for_timeout(300);print(W,'長標題',ev(CK));ev("()=>closeChoice()")
o=Image.new('RGB',(402*len(I),800));[o.paste(i,(k*402,0)) for k,i in enumerate(I)];o.save('/tmp/e.jpg',quality=88)
