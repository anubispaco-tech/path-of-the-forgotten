from PIL import Image
I=[]
for rg,ids in(('snow',['boneking','stardragon']),('lava',['magmaking','salamander']),('desert',['scarabqueen','sandwyrm','pharaoh']),('throne',['tombking'])):
  for id in ids:
    ev("([rg,id])=>{RG.sel=rg;SAVE.fxl='mid';SAVE.en=Object.assign(SAVE.en||{},{});RG.k=rg;__en.start('mage')}",[rg,id]);pg.wait_for_function("window.__en.EN&&__en.EN.wave===1",timeout=60000);pg.wait_for_timeout(500)
    r=ev("async id=>{const E=__en.EN;E.sch='fire';E.S={fbolt:1};E.god=true;E.need=1e9;E.queue.length=0;E.en.length=0;await ptLoad('c_'+id);if(!EB['c_'+id])ebNew('c_'+id,PT.tex['c_'+id],'cut',3,0);if(!ED.moves[id])return 'nomoves';enStats();E.hp=E.max=1e9;E.wt=-999;E.spawnT=999;const e=enAdd(id,P.x+1,P.z-5,{boss:1,k:50});e.main=true;e.st='go';e.cd=.4;E.boss=e;window.__b=e;return RG.k}",id)
    seen=[]
    for i in range(6):
      if i in(2,4):
        try:pg.wait_for_function("__b.atkT>0&&__b.ba&&__b.ba.f>=0",timeout=15000)
        except Exception:pass
      else:pg.wait_for_timeout(700)
      pg.screenshot(path='/tmp/l.png');im=Image.open('/tmp/l.png');k=im.width/402;I.append(im.crop((0,int(170*k),im.width,int(600*k))).resize((300,321)).copy());seen.append(ev("()=>[__b.st,+(__b.atkT||0).toFixed(1),__b.ba&&__b.ba.f]"))
    print(rg,id,r,seen);ev("()=>enKill(__b)");pg.wait_for_timeout(900);ev("()=>{window.__nb=BA.L.length;enClean();toHub()}");pg.wait_for_timeout(1500);print(' 清除後',ev("()=>[__nb,BA.L.length]"))
o=Image.new('RGB',(1800,321*8));[o.paste(i,(k%6*300,k//6*321)) for k,i in enumerate(I)];o.save('/tmp/bb.jpg',quality=88)
