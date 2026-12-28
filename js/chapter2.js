/* 被遺忘者之路 · 第二塊大陸（v1.1.0）：首領階段機制、沼蛇招式、毒池、主動技「瘴毒沼地」、第二張地圖
 * 首領階段：data/enemies.js 的首領加上 phases:[.66,.33]，血量到門檻就鎖血進入轉階段（期間免疫），
 *   phase 決定演出方式；參數在 RULES.phase。之後的新首領只要加資料、在 PH_ACT 補一個函式 */
'use strict';
const PHR=()=>D.RULES.phase||{};

/* ================= 鎖血與免疫 ================= */
const PH_BIG=1e9;
const _phHit=hitEnemy;
hitEnemy=function(e,b,a,col,o){const L=RUN&&e&&!e.dead&&e.boss&&e.d.phases;if(!L)return _phHit(e,b,a,col,o);
  if(e.phInv){if(G.time>(e.phTxt||0)&&e.c.root.visible){e.phTxt=G.time+.5;floatTxt(e.x,3,e.z,'免疫','#9fb4c8')}return}
  const n=e.phN||0;if(n>=L.length)return _phHit(e,b,a,col,o);
  // 先墊高血量讓原本的命中流程跑完，再換算實際傷害；血量不會低於這一階段的門檻
  const floor=e.max*L[n],hp0=e.hp;e.hp=hp0+PH_BIG;_phHit(e,b,a,col,o);const dealt=hp0+PH_BIG-e.hp;e.hp=hp0-dealt;
  if(hp0>PH_BIG/2)return;                    // 連鎖爆炸等巢狀命中，交給外層結算
  e.hp=Math.max(floor,e.hp);updBoss();if(e.hp<=floor)phStart(e)};
function phStart(e){e.phN=(e.phN||0)+1;e.phInv=true;e.state='phase';e.t=0;e.stunT=0;e.burnT=0;e.ai.ph={i:0,next:1.1};clearEbolts();shake=.5;
  const q=(e.d.quotes||[])[e.phN-1];banner(q||'階段 '+(e.phN+1),e.d.phaseHint||'','#b0ff3a');tel('boss_phase',{k:e.key,n:e.phN});once(e.c,'Spellcast_Raise',.9)}
const _phNear=nearestEnemy;
nearestEnemy=function(){const L=enemies.filter(e=>e.phInv&&!e.dead);for(const e of L)e.dead=true;const r=_phNear();for(const e of L)e.dead=false;return r};
const _phUpd=updEnemies;
updEnemies=function(dt){for(const e of enemies)if(e.phInv){e.stunT=0;e.slowT=0}_phUpd(dt);for(const e of enemies)if(e.phInv)e.sh.visible=false};
const _phAi=aiBoss;
aiBoss=function(e,dt,slow,dist,dx,dz,face){
  if(e.state==='phase')return(PH_ACT[e.d.phase]||PH_ACT.none)(e,dt);
  if(e.state==='breath')return bossBreath(e,face);
  return _phAi(e,dt,slow,dist,dx,dz,face)};
function phEnd(e){e.phInv=false;e.sh.visible=true;e.c.root.visible=true;e.c.root.position.y=0;e.state='act';e.t=0;e.cd=.9;e.ai.ph=null}

/* ================= 轉階段演出 ================= */
/* 暫時的光點：時間到或戰鬥中斷都會移除 */
const HOLD=[];function holdGlow(l,sec){HOLD.push(l);later(sec,()=>{scene.remove(l);const i=HOLD.indexOf(l);if(i>=0)HOLD.splice(i,1)})}
const _hdClear=clearCombat;clearCombat=function(){_hdClear();for(const l of HOLD)scene.remove(l);HOLD.length=0};
let tideM=null;
function tideOff(){if(tideM){scene.remove(tideM);tideM.material.dispose();tideM=null}}
const PH_ACT={
  none(e){if(e.t>1.6)phEnd(e)},
  // 三首沼蛇：潛入沼澤 → 毒潮淹過全場（只有光圈安全）數次 → 從玩家腳下竄出
  submerge(e){const a=e.ai.ph,R=PHR(),n=(R.tides||[2,3])[e.phN-1]||3,warn=(R.warn||[2.5,2.1])[e.phN-1]||2.1;
    if(e.t<1){e.c.root.position.y=-e.t*6;if(Math.random()<.6)emit(e.x+rnd(-1.5,1.5),.2,e.z+rnd(-1.5,1.5),'#7fbf4a',3,2.5,.6,{up:2,gr:6});return}
    e.c.root.visible=false;e.c.root.position.y=-8;
    if(a.i<n&&e.t>=a.next){const sp=Math.max(3,(RUN.st.spd||4.5)*warn*.62),spots=[],want=e.phN>1?1:2;
      for(let t=0;t<200&&spots.length<want;t++){const g=rnd(0,TAU),d=rnd(2.2,sp),x=clamp(P.x+Math.sin(g)*d,-HX+1.7,HX-1.7),z=clamp(P.z+Math.cos(g)*d,-HZ+2,HZ-2);if(blocked(x,z,.7)||spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<4))continue;spots.push([x,z])}
      if(!spots.length)spots.push([P.x,P.z]);
      const r=R.safe||2,dmg=e.dmg*(R.dmg||1.5);
      spots.forEach(([x,z],i)=>{tele('circle',x,z,{r,col:'#7dfff0'},warn,i?null:()=>tideHit(spots,r,dmg,e));const l=glow('#7dfff0',3.4,null,.5);l.position.set(x,1.2,z);holdGlow(l,warn);a.gl=(a.gl||[]).concat(l)});
      tideOff();tideM=new T.Mesh(GEO.plane,new T.MeshBasicMaterial({color:'#a030d8',transparent:true,opacity:0,depthWrite:false}));tideM.rotation.x=-Math.PI/2;tideM.position.y=.05;tideM.scale.set(RW,RD,1);tideM.userData.w=warn;tideM.userData.t0=e.t;scene.add(tideM);
      if(enemies.filter(o=>!o.dead&&!o.boss).length<6)for(let i=0;i<(R.adds||2);i++){const s=freeSpot(4,.5);spawnEnemy(e.d.minion,s[0],s[1],{summoned:true})}
      a.i++;a.next=e.t+warn+.75}
    if(tideM){const k=clamp((e.t-tideM.userData.t0)/tideM.userData.w,0,1);tideM.material.opacity=.1+.42*k+Math.sin(G.time*(8+k*14))*.05*k;if(Math.random()<.5)emit(rnd(-HX,HX),.15,rnd(-HZ,HZ),'#d88aff',1,.5,.8,{up:1.4})}
    if(a.i>=n&&e.t>=a.next&&!a.up){a.up=1;const x=clamp(P.x,-HX+1.6,HX-1.6),z=clamp(P.z,-HZ+2.4,HZ-2);a.x=x;a.z=z;a.upT=e.t;tele('circle',x,z,{r:2.7},1.15,()=>{if(e.dead)return;burst({circ:[[x,z,2.7],[x,z,1.4,.04]],pal:'toxic',st:4,h:4.4,cr:.85});emit(x,.4,z,'#8fd04a',18,6,.8,{up:4,gr:8});shake=.5;if(typeof sfx==='function')sfx('boom',.7);if(Math.hypot(P.x-x,P.z-z)<2.9)hurtP(e.dmg*1.6,e)})}
    if(a.up&&e.t>=a.upT+1.05){const k=Math.min(1,(e.t-a.upT-1.05)/.3);e.x=a.x;e.z=a.z;e.c.root.visible=true;e.c.root.position.y=-6*(1-k);if(k>=1){phEnd(e);once(e.c,'Spellcast_Raise',1)}}}
};
function tideHit(spots,r,dmg,e){tideOff();shake=Math.max(shake,.35);if(typeof sfx==='function')sfx('boom',.8);
  burst({segs:Array.from({length:8},(_,k)=>{const z=-HZ+RD*(k+.5)/8;return[-HX,z,HX,z,k*.035,RD/16]}),pal:'tide',st:4,h:3.6});burst({circ:spots.map(s=>[s[0],s[1],r]),pal:'ice',st:0,h:2.4,cr:1,});
  if(!spots.some(s=>Math.hypot(P.x-s[0],P.z-s[1])<r+.25)){P.inv=0;hurtP(dmg,e)}else floatTxt(P.x,2.4,P.z,'安全','#7dfff0','big')}

/* 三道毒息：朝玩家扇形噴三條直線，殘留毒池 */
function bossBreath(e,face){const a=e.ai,rage=e.phN>1;if(!a.br){a.br=1;e.yaw=face;play(e.c,'Idle_Combat');const n=rage?5:3,len=15;
    for(let i=0;i<n;i++){const g=face+(i-(n-1)/2)*.4,x0=e.x,z0=e.z;tele('line',x0,z0,{a:g,w:1.35,len,col:'#f4ff3a'},.95,()=>{if(e.dead||!RUN)return;const sx=Math.sin(g),cz=Math.cos(g);
        for(let d=1.5;d<len;d+=1.1){const x=x0+sx*d,z=z0+cz*d;if(Math.abs(x)>HX||Math.abs(z)>HZ)break;emit(x,.7,z,'#f4ff3a',1,1.6,.5,{up:.8});if((d*10|0)%33<11)puddle(x,z,.95,'#f4ff3a',2.6,{kind:'toxic',dmg:e.dmg*.35})}
        if(!i)burst({segs:Array.from({length:n},(_,j)=>{const q=face+(j-(n-1)/2)*.4,L=roomLine(x0,z0,q),e1=Math.min(len,Math.max(1,(L.x+Math.sin(q)*L.len-x0)*Math.sin(q)+(L.z+Math.cos(q)*L.len-z0)*Math.cos(q)));return buRay(x0,z0,q,e1,0,.68)}),pal:'toxic',st:4,h:2.6,w:.16});const px=P.x-x0,pz=P.z-z0,al=px*sx+pz*cz,pe=Math.abs(px*cz-pz*sx);if(al>0&&al<len&&pe<.95)hurtP(e.dmg*1.35,e);if(!i){shake=Math.max(shake,.2);if(typeof sfx==='function')sfx('boom',1.1)}})}}
  if(e.t>.7&&a.br===1){a.br=2;once(e.c,'Spellcast_Shoot',.7)}
  if(e.t>1.5){a.br=0;e.state='act';e.cd=rage?1.1:1.7}}

/* ================= 死後毒池 ================= */
const _phKill=killEnemy;
killEnemy=function(e,src){const alive=!e.dead;_phKill(e,src);if(e.boss)tideOff();
  if(alive&&e.d.pool&&!e.small&&puddles.length<14){const x=e.x,z=e.z,dmg=e.dmg*.3;later(.45,()=>{if(RUN&&fighting()){puddle(x,z,1.15,'#f4ff3a',2.4,{kind:'toxic',dmg});emit(x,.4,z,'#f4ff3a',12,2.5,.5,{up:1.5})}})}};
const _phClear=clearCombat;
clearCombat=function(){_phClear();tideOff();for(const e of enemies)if(e.ai&&e.ai.ph&&e.ai.ph.gl)for(const l of e.ai.ph.gl)scene.remove(l)};

/* ================= 主動技：瘴毒沼地 ================= */
const _phCast=castActive;
castActive=function(i){const a=RUN&&RUN.acts[i],ready=a&&a.t<=0;_phCast(i);if(!ready||!a||a.t<=0||a.id!=='miasma')return;const S=RUN.st,x=P.x,z=P.z,R=4.4;
  puddle(x,z,R,'#9dff3a',6,{kind:'pois',dmg:S.atk*.6*S.elemM});ringFx(x,z,R,'#b0ff3a',.6);lightFlash(x,z,'#b0ff3a',3);once(P.c,'Spellcast_Raise',1.6);if(PT.on())ptFx('soul',x,z,7,{y:1.4,dur:.6});
  for(let k=0;k<12;k++)later(k*.5,()=>{if(!RUN)return;for(const e of enemies)if(!e.dead&&Math.hypot(e.x-x,e.z-z)<R+e.r)e.slowT=Math.max(e.slowT,.8)})};

/* ================= 手繪風格：毒池改成貼地 ================= */
const _phPud=puddle,phFlat=new Set();
puddle=function(x,z,r,col,dur,o){const p=_phPud(x,z,r,col,dur,o);if(PT.on()){const m=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({map:GLOW,color:col,transparent:true,opacity:.6,depthWrite:false,fog:false}));m.position.set(x,.05+Math.random()*.01,z);m.scale.set(r*2.5,1,r*2.5);scene.add(m);p.g.visible=false;p.fl=m;phFlat.add(p)}return p};
function phFlatUpd(){for(const p of phFlat){const k=1-p.t/p.dur;if(k<=0||!puddles.includes(p)){scene.remove(p.fl);p.fl.material.dispose();phFlat.delete(p);continue}p.fl.material.opacity=(p.kind==='toxic'?1:.34)*(.52+Math.sin(G.time*5+p.x)*.08)*Math.min(1,k*5)}}
const _phUpdPud=updPuddles;updPuddles=function(dt){_phUpdPud(dt);phFlatUpd()};
const _phClrPud=clearPuddles;clearPuddles=function(){_phClrPud();phFlatUpd()};

/* ================= 第二張世界地圖 ================= */
let worldTab=null;
const _phWorld=renderWorld;
renderWorld=function(box){const W1=D.WORLD,W2=D.WORLD2,open=stageOpen(W2.nodes[0].id);if(worldTab==null)worldTab=open?1:0;
  const lab=(i,W)=>h('button',{type:'button',cls:worldTab===i?'on':'',on:{click:()=>{if(worldTab===i)return;worldTab=i;const y=box.scrollTop;renderStages();box.scrollTop=y}}},W.name+(i&&!open?'（未開放）':''));
  box.append(h('div',{cls:'seg wldSeg'},lab(0,W1),lab(1,W2)));
  if(!worldTab)return _phWorld(box);
  D.WORLD=W2;try{_phWorld(box)}finally{D.WORLD=W1}
  const s=box.querySelector('.worldMap');for(const q of W2.soon||[])s.append(sv('g',{opacity:.75,transform:`translate(${q.x} ${q.y})`},sv('circle',{r:3.6,fill:'#0b0a0ecc',stroke:'#6a6252',['stroke-width']:.6}),
    sv('path',{d:'M-1.3 0v-1a1.3 1.3 0 012.6 0v1M-1.8 0h3.6v2.4h-3.6z',fill:'#0b0a0e',stroke:'#a89c80',['stroke-width']:.45,transform:'translate(0 .3)'}),
    sv('text',{y:7.2,['text-anchor']:'middle',['font-size']:2.6,fill:'#b8ac90',class:'wmLabel'},q.n)))};
