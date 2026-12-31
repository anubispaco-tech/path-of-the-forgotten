/* 被遺忘者之路 · 首領轉階段演出（v1.2.0）與第 7 章機制
 * 每個函式負責一種 phase（data/enemies.js 的 phase 欄位）；由 js/chapter2.js 的 aiBoss 呼叫，結束時呼叫 phEnd(e)
 * 共同規則：先預警再判定；骨塔裡的首領少一波；期間首領免疫 */
'use strict';
const phWaves=(e,n)=>Math.max(1,n+(e.phN>1?1:0)-(RUN.stage.type==='tower'?1:0));
const phSpd=()=>1/(RUN.diff.spd||1);
/* 首領走回場中央再開始；到位回傳 true */
function phCenter(e,z,dt){const dx=0-e.x,dz=z-e.z,d=Math.hypot(dx,dz);if(d<.4||e.ai.ph.ct>2.2){play(e.c,'Idle_Combat');return true}e.ai.ph.ct=(e.ai.ph.ct||0)+dt;const s=Math.min(d,7*dt);e.x+=dx/d*s;e.z+=dz/d*s;e.yaw=Math.atan2(dx,dz);play(e.c,'Running_A',.2,2);return false}
/* 依波次執行：go(i) 放預警，gap 秒後下一波 */
function phSeq(e,n,gap,go){const a=e.ai.ph;if(a.s==null){a.s=e.t+.25}if(a.i<n&&e.t>=a.s+a.i*gap){go(a.i);a.i++}if(a.i>=n&&e.t>=a.s+n*gap+.35)phEnd(e)}
function phBoom(x,z,col,r){emit(x,.5,z,col,9,3.4,.5,{up:2.5,gr:5});if(PT.on())ptFx(/ff[5-9a]/i.test(col)?'hit':/9f|7d|6a/i.test(col.slice(1,3))?'frost':'soul',x,z,r*2,{y:1,dur:.4})}

/* 直線通道：axis 'z' 直向、'x' 橫向；safe 是安全道的索引陣列 */
function phLanes(e,axis,n,safe,warn,col,mult,onHit){const W=axis==='z'?RW:RD,L=axis==='z'?RD:RW,w=W/n,dmg=e.dmg*mult;let first=true;
  for(let i=0;i<n;i++){if(safe.includes(i))continue;const c=-W/2+w*(i+.5),lead=first;first=false;
    tele('line',axis==='z'?c:-HX,axis==='z'?-HZ:c,{a:axis==='z'?0:Math.PI/2,w:w*.94,len:L,col,hi:1},warn,()=>{if(e.dead||!RUN)return;
      const p=axis==='z'?P.x:P.z;if(Math.abs(p-c)<w*.47)hurtP(dmg,e);if(lead)buBoss(e,{segs:Array.from({length:n},(_,j)=>j).filter(j=>!safe.includes(j)).map((j,q)=>{const u=-W/2+w*(j+.5);return axis==='z'?[u,-HZ,u,HZ,q*.025,w*.46]:q%2?[HX,u,-HX,u,q*.025,w*.46]:[-HX,u,HX,u,q*.025,w*.46]}),w:axis==='z'?.16:.1,twin:col!=='#9fe6ff',h:axis==='z'?3.6:3.4});
      if(lead){shake=Math.max(shake,.3);if(typeof sfx==='function')sfx('boom',.9)}onHit&&onHit(c)})}}

/* 葛雷文「亡者列隊」：直向魂火通道，每波留兩條安全道 */
PH_ACT.march=function(e,dt){if(e.t<.6)return;if(!phCenter(e,-HZ+5.5,dt)){e.t=.6;return}e.yaw=0;
  phSeq(e,phWaves(e,3),1.75*phSpd(),i=>{once(e.c,'Spellcast_Raise',1.2);const s=ri(0,3);phLanes(e,'z',5,i%2?[s]:[s,(s+2)%5],1.35*phSpd(),'#7dff8a',1.1)})};

/* 瓦倫「聖裁」：棋盤光柱，黑白兩組交替落下 */
PH_ACT.judge=function(e,dt){if(e.t<.6)return;if(!phCenter(e,-2,dt)){e.t=.6;return}e.yaw=0;
  phSeq(e,phWaves(e,4),1.5*phSpd(),i=>{once(e.c,'Spellcast_Raise',1.2);const st=3,nx=Math.round(RW/st),nz=Math.round(RD/st);let lead=true;
    for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){if((ix+iz)%2!==i%2)continue;const x=-HX+st*(ix+.5),z=-HZ+RD/nz*(iz+.5),l=lead;lead=false;
      tele('circle',x,z,{r:1.72,col:'#ffd76a'},1.2*phSpd(),()=>{if(e.dead||!RUN)return;if(l){const L=[];for(let a=0;a<nx;a++)for(let b=0;b<nz;b++)if((a+b)%2===i%2)L.push([-HX+st*(a+.5),-HZ+RD/nz*(b+.5),1.5,Math.random()*.08]);burst({circ:L,pal:'holy',st:3,h:6.5,cr:.5})}if(Math.hypot(P.x-x,P.z-z)<1.85)hurtP(e.dmg*1.15,e);if(l){shake=Math.max(shake,.25);if(typeof sfx==='function')sfx('boom',1.2)}})}})};

/* 蕈王「回春菌環」：長出三朵菌心，限時內沒清掉就回血 */
PH_ACT.bloom=function(e,dt){const a=e.ai.ph,T0=9;if(e.t<.6)return;if(!phCenter(e,-3,dt)){e.t=.6;return}
  if(!a.go){a.go=1;a.st=e.t;a.core=[];const n=RUN.stage.type==='tower'?2:3;for(let i=0;i<n;i++){const g=i/n*TAU+Math.PI/2,x=clamp(Math.sin(g)*4.2,-HX+1,HX-1),z=clamp(-1+Math.cos(g)*5.5,-HZ+2,HZ-3),m=spawnEnemy('mushnub',x,z,{summoned:true});if(!m)continue;m.max=m.hp=Math.round(e.max*.05);m.spd=0;m.root=1;m.c.root.scale.setScalar(1.3);const l=glow('#b0ff3a',3,null,.45);l.position.set(x,1,z);m.coreFx=l;a.core.push(m)}
    $('hudTimer').hidden=false}
  const left=a.core.filter(m=>!m.dead),t=T0-(e.t-a.st);for(const m of a.core)if(m.dead&&m.coreFx){scene.remove(m.coreFx);m.coreFx=null}
  $('hudTimer').textContent=`菌心 ${left.length}，${Math.max(0,Math.ceil(t))} 秒`;
  for(const m of left)if(Math.random()<.35)emit(lerp(m.x,e.x,Math.random()),1,lerp(m.z,e.z,Math.random()),'#b0ff3a',1,.4,.5,{up:.6});
  if(!left.length||t<=0){$('hudTimer').hidden=true;for(const m of a.core)if(m.coreFx){scene.remove(m.coreFx);m.coreFx=null}
    if(left.length){const heal=e.max*.08*left.length;e.hp=Math.min(e.max,e.hp+heal);floatTxt(e.x,3.4,e.z,'回復 '+Math.round(heal),'#93d95e','big');for(const m of left)killEnemy(m,'boss');updBoss()}else{floatTxt(e.x,3.4,e.z,'菌環枯萎','#ffd04a','big');e.stunT=0;later(.05,()=>{if(!e.dead)e.stunT=2.5})}
    phEnd(e)}};

/* 寒牙「霜降俯衝」：飛離場地，橫向冰息一道道掃過，留一條空隙 */
PH_ACT.strafe=function(e,dt){const a=e.ai.ph;if(e.t<.9){e.c.root.position.y=Math.pow(e.t/.9,2)*11;return}
  if(!a.land){e.c.root.visible=false;e.c.root.position.y=11}
  const n=phWaves(e,3),gap=2*phSpd();if(a.s==null)a.s=e.t+.1;
  if(a.i<n&&e.t>=a.s+a.i*gap){const k=8,g=clamp(Math.floor((P.z+HZ)/RD*k)+(Math.random()<.5?-2:1),0,k-1);phLanes(e,'x',k,[g,Math.min(k-1,g+1)],1.6*phSpd(),'#9fe6ff',1.2);a.i++}
  if(a.i>=n&&e.t>=a.s+n*gap+.2){if(!a.land){a.land=e.t;e.x=0;e.z=-3;tele('circle',0,-3,{r:3,col:'#9fe6ff'},1,()=>{if(e.dead)return;burst({circ:[[0,-3,3],[0,-3,1.7,.05]],pal:'ice',st:2,h:3.6,cr:.9});shake=.45;if(Math.hypot(P.x,P.z+3)<3.2)hurtP(e.dmg*1.4,e)})}
    e.c.root.visible=true;const k=Math.min(1,(e.t-a.land)/1);e.c.root.position.y=11*(1-k*k);if(k>=1)phEnd(e)}};

/* 雙子「冰火交替」：半場輪流爆發，越來越快 */
PH_ACT.halves=function(e,dt){const q=e.ai.ph;
  // 兩隻同時轉階段時只由先開始的那隻主導，另一隻旁觀；否則左右半場會一起爆，無處可躲
  if(!q.role){const o=enemies.find(o=>o!==e&&!o.dead&&o.phInv&&o.ai.ph&&o.ai.ph.role==='lead');q.role=o?'wait':'lead';q.tw=o}
  if(q.role==='wait'){play(e.c,'Idle_Combat');if(!q.tw.phInv||q.tw.dead)phEnd(e);return}
  if(e.t<.5)return;const fire=e.key==='demonR';if(!phCenter(e,-HZ+5.5,dt)){e.t=.5;return}e.yaw=0;
  phSeq(e,phWaves(e,4),1.45*phSpd(),i=>{once(e.c,'Spellcast_Raise',1.3);const s=(i%2?1:-1)*(fire?1:-1),col=(i%2===0)===fire?'#ff6a2a':'#6ad8ff';
    tele('line',s*HX/2,-HZ,{a:0,w:HX*.98,len:RD,col,hi:1},1.15*phSpd(),()=>{if(e.dead||!RUN)return;{const R0=Array.from({length:6},(_,k)=>{const z=-HZ+RD*(k+.5)/6;return[s*2.7,z,s*(HX-.1),z+rnd(-.8,.8),k*.03,RD/12]});burst({segs:R0,pal:col==='#ff6a2a'?'fire':'ice',st:col==='#ff6a2a'?1:2,h:4,w:.05});burst({segs:[[s*1.2,-HZ,s*1.2,HZ,.02,.7]],pal:col==='#ff6a2a'?'fire':'ice',st:col==='#ff6a2a'?1:2,h:3})}shake=Math.max(shake,.35);if(typeof sfx==='function')sfx('boom',.8);if(P.x*s>0.1)hurtP(e.dmg*1.2,e)})})};

/* 咕嚕達「失控礦車」：橫向鐵軌預警後，礦車高速衝過 */
PH_ACT.rails=function(e,dt){if(e.t<.6)return;if(!phCenter(e,-HZ+5.5,dt)){e.t=.6;return}e.yaw=0;
  phSeq(e,phWaves(e,4),1.7*phSpd(),i=>{once(e.c,'Spellcast_Raise',1.2);const k=7,s=ri(0,k-1);phLanes(e,'x',k,[s,(s+2+ri(0,1))%k,(s+5)%k],1.25*phSpd(),'#ffa53a',1.25,z=>cartRun(z,i%2?-1:1))})};
const carts=[];
function cartRun(z,dir){const g=new T.Group();if(PT.on()&&PT.meta.props.f.cart)ptProp(g,'cart',0,0,1.15,dir<0);else mesh(GEO.box,M('#6a5a4a'),0,.6,0,1.6,1,1.1,g);g.position.set(-dir*(HX+1.5),0,z);scene.add(g);carts.push({g,dir})}
function updCarts(dt){for(let i=carts.length-1;i>=0;i--){const c=carts[i];c.g.position.x+=c.dir*30*dt;emit(c.g.position.x,.3,c.g.position.z,'#ffa53a',2,1.6,.35,{up:1.2});if(Math.abs(c.g.position.x)>HX+1.8){scene.remove(c.g);carts.splice(i,1)}}}

/* ================= 投彈：d.lob 的怪與首領招式 bombs ================= */
const bombs=[];
function throwBomb(e,x,z,r,mult,dur){x=clamp(x,-HX+.8,HX-.8);z=clamp(z,-HZ+.8,HZ-.8);const m=new T.Group(),b=new T.Mesh(GEO.sph,M('#2a2430'));b.scale.setScalar(.5);m.add(b);const f=glow('#ffb03a',.9,m,.9);f.position.y=.3;m.position.set(e.x,1.6,e.z);scene.add(m);const o={m,x0:e.x,z0:e.z,x,z,t:0,dur};bombs.push(o);
  tele('circle',x,z,{r,col:'#ff8a3a'},dur,()=>{if(!RUN)return;if(bfxBoom(x,z,r))ringFx(x,z,r+.2,'#ffa53a',.3);else if(e.boss)burst({circ:[[x,z,r]],pal:'fire',st:1,h:3.2,cr:.55});else{ringFx(x,z,r+.3,'#ffa53a',.35);if(PT.on())ptFx('hit',x,z,r*2.4,{y:.9,dur:.35})}emit(x,.4,z,'#ff8a3a',e.boss?8:16,4,.5,{up:2.5,gr:6});lightFlash(x,z,'#ff8a3a',2);if(typeof sfx==='function')sfx('boom',1.15);if(Math.hypot(P.x-x,P.z-z)<r+.2)hurtP(e.dmg*mult,e)})}
function updBombs(dt){for(let i=bombs.length-1;i>=0;i--){const o=bombs[i];o.t+=dt;const k=o.t/o.dur;if(k>=1){scene.remove(o.m);bombs.splice(i,1);continue}o.m.position.set(lerp(o.x0,o.x,k),1.6*(1-k)+Math.sin(k*Math.PI)*3.6+.2,lerp(o.z0,o.z,k));o.m.rotation.x+=dt*9}}
const _bsShoot=eshoot;
eshoot=function(e,a,sp,col,dmg,big){if(e.d.lob&&!e.boss){throwBomb(e,P.x+rnd(-.8,.8),P.z+rnd(-.8,.8),e.elite?2:1.5,1.25,1.05);return}return _bsShoot(e,a,sp,col,dmg,big)};
const _bsAi=aiBoss;
aiBoss=function(e,dt,slow,dist,dx,dz,face){if(e.state!=='bombs')return _bsAi(e,dt,slow,dist,dx,dz,face);const a=e.ai,n=(e.phN>1?8:5);e.yaw=face;
  if(a.k<n&&e.t>=.35+a.k*.22){if(!a.k)once(e.c,'2H_Melee_Attack_Chop',.7);const near=a.k===0;throwBomb(e,near?P.x:P.x+rnd(-4,4),near?P.z:P.z+rnd(-4,4),1.6,1.2,1.1);a.k++}
  if(e.t>.35+n*.22+.7){e.state='act';e.cd=e.phN>1?1.1:1.7}};

/* ================= 接線 ================= */
const _bsUpd=updEnemies;
updEnemies=function(dt){for(const e of enemies)if(e.root&&!e.dead){e.kx=e.kz=0;const x=e.x,z=e.z;e._rx=x;e._rz=z}_bsUpd(dt);for(const e of enemies)if(e.root&&!e.dead&&e._rx!=null){e.x=e._rx;e.z=e._rz}updBombs(dt);updCarts(dt)};
const _bsClear=clearCombat;
clearCombat=function(){for(const e of enemies)if(e.coreFx)scene.remove(e.coreFx);_bsClear();for(const b of bombs)scene.remove(b.m);bombs.length=0;for(const c of carts)scene.remove(c.g);carts.length=0};
const _bsKill=killEnemy;
killEnemy=function(e,src){_bsKill(e,src);if(e.coreFx){scene.remove(e.coreFx);e.coreFx=null}if(e.boss)$('hudTimer').hidden=RUN&&RUN.state==='ritual'?$('hudTimer').hidden:true};

/* 主動技格數：第四章 +1、第七章再 +1 */
function actSlots(){return 1+(unlocked('slot:act2')?1:0)+(unlocked('slot:act3')?1:0)}
