ev("()=>{SAVE.lvl=45;for(let i=1;i<=12;i++)SAVE.clear['c'+i]=1;hurtP=()=>{};hitEnemy=()=>{};spawnWave=()=>{};attack=()=>{}}")
ev("()=>startRun('c13',{diff:'n'})");pg.wait_for_function("RUN&&RUN.roomN===1&&RUN.state!=='enter'",timeout=60000)
for s in 'abc':
  for L in range(ev("s=>ZT_L[s].length",s)):
    print(s,L,ev("""([s,L])=>{for(const e of enemies.slice()){e.dead=true;disposeChar(e.c);scene.remove(e.sh)}enemies.length=0;clearCombat();TRR.last='';buildRoom('temple',50+L,{lay:L,set:s});P.x=0;P.z=HZ-2;
 for(const k of['zguard','zlion'])for(const x of[-4,0,4])spawnEnemy(k,x,-HZ+2.5);
 for(let i=0;i<60*30;i++){for(const e of enemies)e.cd=99;G.time+=1/60;step(1/60)}
 // 從主角出發，走得到門口嗎
 trNav(true);const D=TRR.nav,{nx}=TRR.gr,dr=D[2*nx+Math.floor(HX/TN.s)];return [enemies.filter(e=>Math.hypot(e.x-P.x,e.z-P.z)>4.8).map(e=>e.key+':'+e.x.toFixed(1)+','+e.z.toFixed(1)).join(' ')||'全到',dr>0?'門通':'門不通']}""",[s,L]))
