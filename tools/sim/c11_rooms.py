ev("()=>{SAVE.lvl=45;for(let i=1;i<=10;i++)SAVE.clear['c'+i]=1;hurtP=()=>{}}")
ev("()=>startRun('c11',{diff:'n'})");pg.wait_for_function("RUN&&RUN.roomN===1&&RUN.state==='fight'",timeout=60000)
adv="n=>{for(let i=0;i<n*60;i++){G.time+=1/60;step(1/60)}}"
R=[]
for n in range(2,30,3):
    ev("n=>enterRoom(n)",n);pg.wait_for_function("n=>RUN.roomN===n&&RUN.state!=='enter'&&RUN.state!=='trans'",arg=n,timeout=60000);pg.wait_for_timeout(500);ev("()=>{RUN.choosing=false;G.paused=false}")
    ev(adv,3);R.append(ev("()=>[RUN.roomN,RUN.type,TRR.on,TRR.last,enemies.filter(e=>!e.dead).map(e=>e.key.slice(1)).join(),enemies.filter(e=>e.tok&&!e.dead).length]"))
for r in R:print(r)
# 站著不動 20 秒：怪物有沒有卡住
print(ev("""()=>{const out=[];for(let L=0;L<TR_L.length;L++){for(const e of enemies.slice()){e.dead=true;disposeChar(e.c);scene.remove(e.sh)}enemies.length=0;clearCombat();buildRoom('drown',50+L,{lay:L});TRR.last=-1;P.x=0;P.z=HZ-2;hitEnemy=()=>{};
 for(const k of['tshield','teel','tanchor','tjelly'])for(const x of[-4,0,4]){const s=[x,-HZ+2.5];const e=spawnEnemy(k,s[0],s[1]);e.cd=99}
 for(let i=0;i<60*16;i++){for(const e of enemies)e.cd=99;G.time+=1/60;step(1/60)}
 const far=enemies.filter(e=>Math.hypot(e.x-P.x,e.z-P.z)>4.8).map(e=>e.key+Math.hypot(e.x-P.x,e.z-P.z).toFixed(1));if(far.length)out.push([L,far.join()])}return out}"""))
