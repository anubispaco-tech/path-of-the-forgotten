ev("()=>{SAVE.lvl=45;for(let i=1;i<=10;i++)SAVE.clear['c'+i]=1;spawnWave=()=>{};window.__h=0;hurtP=function(d,s){window.__h++;window.__d=d/RUN.maxHp;RUN.hp=RUN.maxHp-1;later(.01,()=>{if(RUN)RUN.hp=RUN.maxHp})};const hh=hitEnemy;hitEnemy=function(e,b,a,c,o){return hh(e,b*.02,a,c,o)}}")
ev("()=>startRun('c11',{diff:'n'})");pg.wait_for_function("RUN&&RUN.roomN===1&&RUN.state==='fight'",timeout=60000);pg.wait_for_timeout(600)
ks=['tshield','tarcher','tmage','tpriest','tjelly','teel','tanchor','tpuffer']
for i,k in enumerate(ks):
    ev("""([k,i])=>{clearCombat();for(const e of enemies.slice()){disposeChar(e.c);scene.remove(e.sh)}enemies.length=0;buildRoom('drown',300+i,{lay:[1,3,10,7,0,5,3,2][i]});TRR.last=-1;P.x=0;P.z=HZ-6;for(const e of [k,k==='tpriest'?'tshield':k]){const s=freeSpot(4,.5);const q=spawnEnemy(e,clamp(rnd(-3,3),-HX+1,HX-1),P.z-4.5,{});if(k==='tpriest'&&e!==k)q.hp=q.max*.5}for(const e of enemies)e.cd=.6;window.__h=0}""",[k,i])
    for j in range(4):
        r=ev("([k,j])=>{let n=0;const T=[.5,.98,.3,1.15][j];if(j===2)for(const e of enemies)e.cd=Math.min(e.cd,.3);while(n++<900){const w=enemies.some(e=>!['act','rise','rest'].includes(e.state)&&!e.dead);if(w&&!window.__w){break}window.__w=w;G.time+=1/60;step(1/60)}for(let i=0;i<T*60&&j%2==0||i<40&&j%2;i++){G.time+=1/60;step(1/60)}window.__w=j%2;return n}",[k,j])
        pg.wait_for_timeout(60);pg.screenshot(path=f'/home/claude/work/mb_{i}_{j}.png')
        if r>890:print('  slow',k,j,r)
    print(k,ev("()=>[__h,enemies.map(e=>e.state+(e.tok?'*':'')).join()]"))
