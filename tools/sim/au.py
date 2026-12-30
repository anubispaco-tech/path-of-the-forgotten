from PIL import Image
import os
W,H=int(os.environ.get('VW','402')),int(os.environ.get('VH','874'));pg.set_viewport_size({'width':W,'height':H})
ev("""()=>{sfx=()=>{};SAVE.lvl=26;SAVE.gold=48210;SAVE.shards=1830;SAVE.dust=420;SAVE.crystals=690;for(let i=1;i<8;i++)SAVE.clear['c'+i]=1;SAVE.en={wave:20,win:1,runs:3};SAVE.enL={wave:20,win:1,runs:2};SAVE.trk={n:1,win:0,far:1,best:15,last:15,t:0,c:{}};SAVE.enRun={cls:'mage',wave:7,lvl:9,rg:'snow'};SAVE.dg={s:1240,t:74,n:3,m:1};for(let i=0;i<26;i++)SAVE.inv.push(genGear(15+i%9,null,i%5,{diff:D.DIFFS?D.DIFFS[0]:{}}));for(const g of SAVE.inv.slice(0,7))if(!SAVE.eq[g.slot])SAVE.eq[g.slot]=g.id;save();renderHub()}""")
S=[]
def shot(n):
    pg.wait_for_timeout(450);pg.screenshot(path=f'au_{n}.png');S.append(n)
def sc(y):ev("y=>{for(const e of document.querySelectorAll('.tab,.tabs,#hub,.hubBody'))e.scrollTop=y}",y)
T=ev("()=>[...document.querySelectorAll('.hubNav button')].map(b=>b.textContent)");print(T)
for i in range(len(T)):
    ev("i=>{document.querySelectorAll('.hubNav button')[i].click()}",i);sc(0);shot(f'{i}a');sc(600);shot(f'{i}b')
    print(T[i],ev("()=>{const t=[...document.querySelectorAll('.tab')].find(e=>!e.hidden&&e.offsetHeight);if(!t)return 0;const r=t.getBoundingClientRect();const small=[...t.querySelectorAll('button')].filter(b=>b.offsetHeight&&b.offsetHeight<36).map(b=>b.textContent.slice(0,8)+':'+b.offsetHeight);const tiny=new Set([...t.querySelectorAll('*')].filter(e=>e.children.length===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,8)+':'+getComputedStyle(e).fontSize));const ov=[...t.querySelectorAll('*')].filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).overflowX==='visible'&&getComputedStyle(e).display!=='inline').map(e=>e.className+'|'+e.textContent.slice(0,10)).slice(0,8);return JSON.stringify([r.top|0,r.height|0,t.scrollHeight,small.slice(0,10),[...tiny].slice(0,14),ov])}"))
Q=Image.new('RGB',(6*402,2*874),(60,0,60))
for i,k in enumerate(S):
    im=Image.open(f'au_{k}.png').convert('RGB');im=im.resize((402,int(im.height*402/im.width)));Q.paste(im,(i//2*402,i%2*874))
Q.save('/tmp/au.jpg',quality=88)
