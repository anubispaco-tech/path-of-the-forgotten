/* 被遺忘者之路 · 第九章「墜星浮島」（v1.8.0）：天降流星與星光碎片、碎星石像、首領賽勒斯（星落、引力、星座）、主動技「星光祝福」 */
'use strict';
const SKY='#8fc8ff';
/* ================= 流星：砸到誰都會痛；落點留下星光碎片，撿到傷害提高 ================= */
const stars9=[];              // 地上的星光碎片
const S9=D.RULES.sky;
/* o.src 施放者（沒有就是場地流星）；o.shard 是否留下碎片 */
function starFall(x,z,r,dur,o){o=o||{};x=clamp(x,-HX+.8,HX-.8);z=clamp(z,-HZ+.8,HZ-.8);const lv=RUN.st.atk;
  tele('circle',x,z,{r,col:SKY},dur,()=>{if(!RUN||o.src&&o.src.dead)return;ptFx('frost',x,z,r*2.6,{y:1.1,dur:.45})||ringFx(x,z,r,SKY,.4);emit(x,.5,z,'#cfe8ff',14,4,.5,{up:2.5,gr:6});shake=Math.max(shake,.12);if(typeof sfx==='function')sfx('boom',1.3);
    if(Math.hypot(P.x-x,P.z-z)<r+.15)hurtP(o.dmg||RUN.maxHp*S9.dmg,o.src);
    if(!o.src)for(const e of enemies)if(!e.dead&&!e.phInv&&Math.hypot(e.x-x,e.z-z)<r+e.r)hitEnemy(e,lv*S9.foe,Math.atan2(e.x-x,e.z-z),SKY,{noCrit:true,src:'aoe'});
    if(o.shard&&stars9.length<4)starShard(x,z)});
  const m=typeof castMesh2==='function'?castMesh2('bi',2.6):null;if(m){m.rotation.z=-1.95;fall9.push({m,x,z,t:0,dur})}}
const fall9=[];
function starShard(x,z){const g=new T.Group();glow(SKY,1.5,g,.7);const c=new T.Mesh(GEO.oct,M('#e8f6ff',{emissive:'#4a90ff'}));c.scale.set(.2,.36,.2);g.add(c);g.position.set(x,.8,z);scene.add(g);stars9.push({g,x,z,t:0})}
function clearStars(){for(const s of stars9)scene.remove(s.g);stars9.length=0;for(const f of fall9){scene.remove(f.m);f.m.material.dispose()}fall9.length=0}
function updStars(dt){for(let i=fall9.length-1;i>=0;i--){const f=fall9[i];f.t+=dt;const k=clamp((f.t-(f.dur-.45))/.45,0,1);f.m.visible=k>0;f.m.position.set(f.x+(1-k)*3.4,1+(1-k)*9,f.z);if(f.t>=f.dur){scene.remove(f.m);f.m.material.dispose();fall9.splice(i,1)}}
  for(let i=stars9.length-1;i>=0;i--){const s=stars9[i];s.t+=dt;s.g.position.y=.8+Math.sin(s.t*4)*.15;s.g.rotation.y+=dt*3;const got=!P.dead&&Math.hypot(P.x-s.x,P.z-s.z)<1;
    if(got){P.starT=S9.buffT;floatTxt(P.x,2.6,P.z,'星光','#bfe0ff','big');emit(P.x,1,P.z,'#cfe8ff',18,3,.5,{up:1.5});if(typeof sfx==='function')sfx('pick')}
    if(got||s.t>S9.life){scene.remove(s.g);stars9.splice(i,1)}}
  if(P.starT>0){P.starT-=dt;if(Math.random()<.35)emit(P.x+rnd(-.5,.5),.4,P.z+rnd(-.5,.5),'#cfe8ff',1,.6,.5,{up:1.6})}
  if(P.blessT>0){P.blessT-=dt;if(Math.random()<.4)emit(P.x+rnd(-.6,.6),.3,P.z+rnd(-.6,.6),'#ffe9a0',1,.6,.6,{up:2})}
  if(RUN&&RUN.stage.theme==='sky'&&fighting()&&!enemies.some(e=>e.boss)){P.skyT=(P.skyT==null?S9.every:P.skyT)-dt;if(P.skyT<=0){P.skyT=S9.every*rnd(.8,1.2);const L=enemies.filter(e=>!e.dead&&e.state!=='rise'),q=Math.random()<.45||!L.length?P:pick(L);starFall(q.x+rnd(-1.2,1.2),q.z+rnd(-1.2,1.2),S9.r,1.15,{shard:true})}}}
const _c9Upd=updEnemies;updEnemies=function(dt){_c9Upd(dt);updStars(dt)};
const _c9Clear=clearCombat;clearCombat=function(){_c9Clear();clearStars();P.starT=P.blessT=0;P.skyT=null};
const _c9Hit=hitEnemy;hitEnemy=function(e,b,a,c,o){return _c9Hit(e,b*(P.starT>0?S9.buff:1)*(P.blessT>0?1.4:1),a,c,o)};

/* 星象師 d.star：施法時改成在玩家腳下與前方連落三顆；大理石魔像 d.shed：倒下裂成彗星怨靈 */
const _c9Caster=aiCaster;
aiCaster=function(e,dt,slow,dist,dx,dz,face){if(e.d.star&&e.state==='cast'&&e.t+dt>=.55&&!e.starred){e.starred=true;if(e.ai.g){e.c.root.remove(e.ai.g);e.ai.g=null}
    const n=e.elite?4:2;for(let i=0;i<n;i++)starFall(P.x+(i?rnd(-2.4,2.4):0),P.z+(i?rnd(-2.4,2.4):0),1.25,.95+i*.18,{src:e,dmg:e.dmg});e.state='act';e.cd=rnd(2.6,3.4);return}
  if(e.state==='act')e.starred=false;return _c9Caster(e,dt,slow,dist,dx,dz,face)};
const _c9Kill=killEnemy;
killEnemy=function(e,src){const alive=!e.dead;_c9Kill(e,src);if(alive&&e.dead&&e.d.shed&&!e.small&&fighting()){const x=e.x,z=e.z;later(.35,()=>{if(!RUN||!fighting())return;for(const s of[-1,1]){const X=clamp(x+s*.9,-HX+.7,HX-.7);if(!blocked(X,z,.4))spawnEnemy(e.d.shed,X,z,{summoned:true,small:true})}})}};

/* ================= 首領：星骸古龍 · 賽勒斯 ================= */
const _c9Boss=aiBoss;
aiBoss=function(e,dt,slow,dist,dx,dz,face){const a=e.ai,rage=e.phN>1;
  if(e.state==='starfall'){const n=rage?9:6;e.yaw=face;if(a.k<n&&e.t>=.25+a.k*.2){if(!a.k)once(e.c,'Spellcast_Raise',1);const lead=a.k%3===0;starFall(P.x+(lead?0:rnd(-3.2,3.2)),P.z+(lead?0:rnd(-3.6,3.6)),1.55,1.05,{src:e,dmg:e.dmg*1.1,shard:a.k===n-1});a.k++}
    if(e.t>.25+n*.2+.9){e.state='act';e.cd=rage?1:1.6}return}
  // 引力：把你往牠身上拉，結束時身邊大爆炸——往外跑
  if(e.state==='gravity'){const T0=2.1,R=rage?4.9:4.3;e.yaw=face;if(!a.k){a.k=1;once(e.c,'Spellcast_Raise',.6);floatTxt(e.x,3.4,e.z,'引力','#c0a0ff','big');tele('circle',e.x,e.z,{r:R,col:'#b080ff',hi:1},T0,()=>{if(e.dead||!RUN)return;ringFx(e.x,e.z,R+.4,'#c0a0ff',.5);for(let i=0;i<9;i++){const g=i/9*TAU;phBoom(e.x+Math.sin(g)*R*.6,e.z+Math.cos(g)*R*.6,'#9fc8ff',1.2)}shake=Math.max(shake,.35);if(typeof sfx==='function')sfx('boom',.8);if(Math.hypot(P.x-e.x,P.z-e.z)<R+.1)hurtP(e.dmg*1.5,e)})}
    if(e.t<T0){if(dist>1.6&&!P.dead)moveEnt(P,-dx/dist*2.1*dt,-dz/dist*2.1*dt,.38);const g=rnd(0,TAU),r=rnd(3,6);emit(e.x+Math.sin(g)*r,.6,e.z+Math.cos(g)*r,'#c0a0ff',1,.3,.5)}
    if(e.t>T0+.5){e.state='act';e.cd=rage?1.1:1.7}return}
  return _c9Boss(e,dt,slow,dist,dx,dz,face)};
/* 轉階段「星座」：星點亮起並連線，連線就是會爆炸的地方 */
PH_ACT.constel=function(e,dt){if(e.t<.6)return;if(!phCenter(e,-HZ+5,dt)){e.t=.6;return}e.yaw=0;const warn=1.75*phSpd();
  phSeq(e,phWaves(e,3),warn+.45,i=>{once(e.c,'Spellcast_Raise',1);const n=6+(e.phN>1?1:0),S=[];
    // 每一層取一個點，左右交錯，再接上靠近玩家的一點，連線才會穿過整個場地
    for(let k=0;k<n;k++){const z=-HZ+1.2+(RD-2.4)*(k+.5)/n+rnd(-.8,.8),s=(k+i)%2?1:-1;S.push([s*rnd(HX*.25,HX-.8),z])}
    const L=S.slice(1).map((q,k)=>[S[k],q]);L.push([S[0],S[2+(i%2)]]);L.push([S[n-1],S[n-3]]);let lead=true;
    for(const s of S){const l=glow('#cfe8ff',1.6,null,.9);l.position.set(s[0],.6,s[1]);holdGlow(l,warn)}
    for(const[p,q]of L){const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),g=Math.atan2(dx,dz),f=lead;lead=false;
      tele('line',p[0],p[1],{a:g,w:1.25,len,col:SKY,hi:1,cap:1},warn,()=>{if(e.dead||!RUN)return;const s=Math.sin(g),c=Math.cos(g);for(let d=.6;d<len;d+=1.9)phBoom(p[0]+s*d,p[1]+c*d,'#9fc8ff',.9);const px=P.x-p[0],pz=P.z-p[1],al=px*s+pz*c;if(al>-.2&&al<len+.2&&Math.abs(px*c-pz*s)<.82)hurtP(e.dmg*1.2,e);if(f){shake=Math.max(shake,.28);if(typeof sfx==='function')sfx('boom',1.1)}})}})};

/* ================= 主動技：星光祝福 ================= */
const _c9Cast=castActive;
castActive=function(i){const a=RUN&&RUN.acts[i],ready=a&&a.t<=0;_c9Cast(i);if(!ready||!a||a.t<=0||a.id!=='starlight')return;
  P.blessT=7;healP(Math.round(RUN.maxHp*.3));ptFx('lvl',P.x,P.z,5,{y:1.6,dur:.8,follow:P});ringFx(P.x,P.z,4,'#ffe9a0',.6);lightFlash(P.x,P.z,'#cfe8ff',3);once(P.c,'Spellcast_Raise',1.6);for(let k=0;k<20;k++)emit(P.x+rnd(-1.5,1.5),rnd(1,3),P.z+rnd(-1.5,1.5),'#cfe8ff',1,.8,.9)};
