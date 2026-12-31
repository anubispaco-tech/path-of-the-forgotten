ev("()=>{SAVE.lvl=45;for(let i=1;i<=10;i++)SAVE.clear['c'+i]=1;hurtP=()=>{};hitEnemy=()=>{};spawnWave=()=>{}}")
ev("()=>startRun('c11',{diff:'n'})");pg.wait_for_function("RUN&&RUN.roomN===1&&RUN.state!=='enter'",timeout=60000)
for L in range(14):
  print(L,RD:=ev("()=>RD"),ev("""L=>{for(const e of enemies.slice()){e.dead=true;disposeChar(e.c);scene.remove(e.sh)}enemies.length=0;clearCombat();buildRoom('drown',50+L,{lay:L});TRR.last=-1;P.x=0;P.z=HZ-2;const o=[];
 for(const k of['tshield','tanchor'])for(const x of[-4,0,4])spawnEnemy(k,x,-HZ+2.5);
 for(let i=0;i<60*40;i++){for(const e of enemies)e.cd=99;G.time+=1/60;step(1/60);if(i===60*18-1||i===60*40-1)o.push(enemies.map(e=>e.x.toFixed(1)+','+e.z.toFixed(1)).join(' | '))}return '\\n'+o.join('\\n')}""",L))
