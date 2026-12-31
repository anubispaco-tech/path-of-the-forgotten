from PIL import Image
I=[]
for st in('c8','c4','c1'):
  ev("s=>{startRun(s,{})}",st);pg.wait_for_function("RUN&&G.mode==='run'",timeout=60000);pg.wait_for_function('enemies.length>0',timeout=30000);pg.wait_for_timeout(1500)
  ev("()=>{RUN.maxHp=RUN.hp=1e9;for(const e of enemies)if(e.tag){scene.remove(e.tag);e.tag=null}const e=enemies[0];for(const q of enemies.slice(1))disposeChar(q.c);enemies.length=1;e.x=1;e.z=-2.5;e.c.root.position.set(1,0,-2.5);updEnemies=d=>updBeams(d);updBolts=()=>{};RUN.state='fight';P.x=-1;P.z=2.5;window.__e=e;afBeam(e);beams[0].a=2.4;beams[0].w=1;beams[0].ms.forEach(m=>m.material.uniforms.uW.value=1);window.__ub=updBeams;window.__T=.35;updBeams=d=>{const b=beams[0];if(b&&b.t<__T)__ub(Math.min(.03,__T-b.t+.001));else if(b)b.ms.forEach(m=>m.material.uniforms.uT.value+=d)}}")
  for t in(.35,.62,.8,1.6,2.6):
    ev("t=>{__T=t}",t);pg.wait_for_function("beams[0]&&beams[0].t>=__T",timeout=30000);pg.wait_for_timeout(250);pg.screenshot(path='/tmp/l.png');im=Image.open('/tmp/l.png');k=im.width/402;I.append(im.crop((0,int(200*k),im.width,int(680*k))).resize((402,480)).copy())
  ev("()=>{updBeams=__ub;clearBeams();toHub()}");pg.wait_for_timeout(2500)
o=Image.new('RGB',(2010,1440));[o.paste(i,(k%5*402,k//5*480)) for k,i in enumerate(I)];o.save('/tmp/a.jpg',quality=90)
