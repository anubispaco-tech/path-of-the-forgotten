/* 被遺忘者之路 · 第八章「沉沙神殿」：流沙、木乃伊復生、首領安卡圖（日光束、流沙坑、沙暴）、主動技「流沙漩渦」 */
'use strict';

/* ================= 流沙：踩進去變慢，並往中心拉 ================= */
const sands=[];
const SAND_TEX=canvasTex(128,128,x=>{x.translate(64,64);const g=x.createRadialGradient(0,0,0,0,0,62);g.addColorStop(0,'rgba(60,34,10,.95)');g.addColorStop(.35,'rgba(150,100,44,.85)');g.addColorStop(.8,'rgba(226,180,100,.6)');g.addColorStop(1,'rgba(240,200,120,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,63,0,TAU);x.fill();
  for(let k=0;k<4;k++){x.beginPath();for(let i=0;i<=40;i++){const r=4+i*1.4,a=k*TAU/4+i*.085;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.strokeStyle=k%2?'rgba(70,40,12,.55)':'rgba(255,232,170,.7)';x.lineWidth=3;x.stroke()}});
/* o.dur 0＝整間房都在；o.foe＝玩家放的（拉敵人、不影響玩家） */
function sandPit(x,z,r,dur,o){const m=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({map:SAND_TEX,transparent:true,opacity:0,depthWrite:false,fog:false}));m.position.set(x,.045,z);m.scale.set(r*2.1,1,r*2.1);scene.add(m);const s=Object.assign({x,z,r,dur:dur||0,t:0,tick:0,m},o||{});sands.push(s);return s}
function clearSands(){for(const s of sands){scene.remove(s.m);s.m.material.dispose()}sands.length=0}
function inSand(){for(const s of sands)if(!s.foe&&s.t>.5&&Math.hypot(P.x-s.x,P.z-s.z)<s.r)return s;return null}
function updSands(dt){for(let i=sands.length-1;i>=0;i--){const s=sands[i];s.t+=dt;const left=s.dur?s.dur-s.t:9;if(left<=0){scene.remove(s.m);s.m.material.dispose();sands.splice(i,1);continue}
    s.m.rotation.y+=dt*(s.foe?5:1.3);s.m.material.opacity=Math.min(1,s.t*2.5,left*2)*(s.foe?1:.88);
    if(Math.random()<(s.foe?.8:.12)){const a=rnd(0,TAU),r=s.r*rnd(.4,1);emit(s.x+Math.sin(a)*r,.2,s.z+Math.cos(a)*r,'#e8c070',1,.7,.6,{up:.8})}
    if(!s.foe)continue;
    for(const e of enemies)if(!e.dead&&!e.boss&&!e.phInv){const dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz);if(d<s.r+1.4&&d>.5){const v=(e.elite?1.6:4.2)*dt;moveEnt(e,dx/d*v,dz/d*v,e.r)}}
    s.tick-=dt;if(s.tick<=0){s.tick=.5;for(const e of enemies)if(!e.dead&&Math.hypot(e.x-s.x,e.z-s.z)<s.r+e.r){e.slowT=Math.max(e.slowT,.7);hitEnemy(e,RUN.st.atk*.7*RUN.st.elemM,0,'#ffd070',{noCrit:true,src:'aoe'})}}}}
const _c8Player=updPlayer;
updPlayer=function(dt){const s=!P.dead&&fighting()&&P.inv<.6&&inSand();if(!s)return _c8Player(dt);
  const v=RUN.st.spd;RUN.st.spd=v*.58;_c8Player(dt);RUN.st.spd=v;const dx=s.x-P.x,dz=s.z-P.z,d=Math.hypot(dx,dz);if(d>.3)moveEnt(P,dx/d*.7*dt,dz/d*.7*dt,.38)};
const _c8Upd=updEnemies;
updEnemies=function(dt){_c8Upd(dt);updSands(dt)};
const _c8Clear=clearCombat;
clearCombat=function(){_c8Clear();clearSands();stormOff()};
/* 沙漠的戰鬥房固定有 1–2 個流沙坑 */
const _c8Room=buildRoom;
buildRoom=function(key,seed,o){_c8Room(key,seed,o);clearSands();if(key!=='desert'||!RUN||o&&(o.boss||o.event))return;const R=seeded(seed+77),n=1+(R()<.6?1:0);
  for(let i=0,t=0;i<n&&t<40;t++){const x=(R()*2-1)*(HX-2),z=-HZ+4+R()*(RD-10),r=1.5+R()*.5;if(room.coll.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+r+.3)||sands.some(s=>Math.hypot(s.x-x,s.z-z)<4.5))continue;sandPit(x,z,r,0);i++}};

/* ================= 木乃伊：第一次倒下會爬起來；沙怪：死後留流沙 ================= */
const _c8Kill=killEnemy;
killEnemy=function(e,src){
  if(e.d.revive&&!e.rev&&!e.dead&&!e.small&&src!=='boss'&&fighting()){e.rev=1;e.hp=Math.round(e.max*e.d.revive);e.stunT=1.9;e.state='act';e.kx=e.kz=0;e.burnT=0;once(e.c,'Skeletons_Awaken_Floor',.5);ringFx(e.x,e.z,1.3,'#6ad8ff',.5);emit(e.x,.5,e.z,'#d8c89a',14,2.4,.6,{gr:4,up:1.5});floatTxt(e.x,2.4,e.z,'爬起來了','#6ad8ff');return}
  const alive=!e.dead;_c8Kill(e,src);if(alive&&e.d.sand&&!e.small&&sands.length<8){const x=e.x,z=e.z;later(.3,()=>{if(RUN&&fighting())sandPit(x,z,e.elite?2.1:1.4,5)})}};

/* ================= 首領招式 ================= */
/* 穿過 (px,pz)、方向 a 的直線，裁到房間範圍 */
function roomLine(px,pz,a){const s=Math.sin(a),c=Math.cos(a),lim=d=>{let t=60;if(s*d>1e-4)t=Math.min(t,(HX-px)/(s*d));if(s*d<-1e-4)t=Math.min(t,(-HX-px)/(s*d));if(c*d>1e-4)t=Math.min(t,(HZ-pz)/(c*d));if(c*d<-1e-4)t=Math.min(t,(-HZ-pz)/(c*d));return Math.max(0,t)},b=lim(-1),f=lim(1);return{x:px-s*b,z:pz-c*b,len:b+f}}
const _c8Boss=aiBoss;
aiBoss=function(e,dt,slow,dist,dx,dz,face){const a=e.ai,rage=e.phN>1;
  // 日光束：連續幾道光穿過玩家腳下，角度每次轉一些
  if(e.state==='sunray'){const n=rage?5:3,gap=rage?.42:.5;e.yaw=face;if(!a.k)a.ra=Math.random()*Math.PI;
    if(a.k<n&&e.t>=.3+a.k*gap){if(!a.k)once(e.c,'Spellcast_Raise',1.2);const g=a.ra+a.k*1.05,L=roomLine(P.x,P.z,g),lead=a.k;
      tele('line',L.x,L.z,{a:g,w:1.3,len:L.len,col:'#ffe08a',hi:1},.95,()=>{if(e.dead||!RUN)return;const s=Math.sin(g),c=Math.cos(g),px=P.x-L.x,pz=P.z-L.z;burst({segs:[buRay(L.x,L.z,g,L.len,0,.62)],pal:'holy',st:3,h:5.2,w:.07});if(Math.abs(px*c-pz*s)<.9)hurtP(e.dmg*1.2,e);if(lead===0)shake=Math.max(shake,.2);if(typeof sfx==='function')sfx('boom',1.3)});a.k++}
    if(e.t>.3+n*gap+.8){e.state='act';e.cd=rage?1.1:1.7}return}
  // 流沙坑：預警後在場上開坑，其中一個在玩家腳下
  if(e.state==='pits'){const n=rage?4:3;e.yaw=face;if(!a.k){a.k=1;once(e.c,'2H_Melee_Attack_Chop',.9);for(let i=0;i<n;i++){const s=i?freeSpot(2.5,1):[P.x,P.z],x=s[0],z=s[1];tele('circle',x,z,{r:1.9,col:'#ffc060'},.85,()=>{if(e.dead||!RUN)return;sandPit(x,z,1.9,7);burst({circ:[[x,z,1.9]],pal:'sand',st:5,h:2.6});if(Math.hypot(P.x-x,P.z-z)<2)hurtP(e.dmg*.7,e)})}}
    if(e.t>1.3){e.state='act';e.cd=rage?.8:1.2}return}
  return _c8Boss(e,dt,slow,dist,dx,dz,face)};

/* 轉階段「沙暴」：風從一側吹來，只有石柱背風面安全 */
let stormM=null;
function stormOff(){if(stormM){scene.remove(stormM);stormM.material.dispose();stormM=null}}
const STORM_L=3.6,STORM_W=2.3;
PH_ACT.storm=function(e,dt){if(e.t<.6)return;const q=e.ai.ph;if(!phCenter(e,-HZ+5.5,dt)){e.t=.6;return}e.yaw=0;const warn=2.35*phSpd(),D4=[Math.PI/2,-Math.PI/2,0,Math.PI];
  phSeq(e,phWaves(e,3),warn+.75,i=>{once(e.c,'Spellcast_Raise',.8);let a;do{a=pick(D4)}while(a===q.last);q.last=a;const s=Math.sin(a),c=Math.cos(a),Z=room.coll.map(o=>({x:o.x+s*o.r*.6,z:o.z+c*o.r*.6})).map(o=>(o.len=Math.min(STORM_L,s>.5?HX-o.x:s<-.5?HX+o.x:c>.5?HZ-o.z:HZ+o.z),o));
    Z.forEach(o=>tele('line',o.x,o.z,{a,w:STORM_W,len:o.len,col:'#7dfff0',hi:1},warn));
    stormOff();stormM=new T.Mesh(GEO.plane,new T.MeshBasicMaterial({color:'#d89a3a',transparent:true,opacity:0,depthWrite:false,fog:false}));stormM.rotation.x=-Math.PI/2;stormM.position.y=.05;stormM.scale.set(RW,RD,1);scene.add(stormM);q.sa=a;q.st=e.t;q.warn=warn;
    later(warn,()=>{stormOff();if(e.dead||!RUN||!e.phInv)return;shake=Math.max(shake,.45);if(typeof sfx==='function')sfx('boom',.7);
      for(let k=0;k<14;k++)emit(rnd(-HX,HX),rnd(.3,2),rnd(-HZ,HZ),'#e8c070',2,5,.5,{up:.5});{const ax=Math.abs(s)>.5,n=ax?5:8;burst({segs:Array.from({length:n},(_,k)=>{const u=(k+.5)/n,d=(ax?(s>0?u:1-u):(c>0?u:1-u))*.26;return ax?[-HX+RW*u,-HZ,-HX+RW*u,HZ,d,.9]:[-HX,-HZ+RD*u,HX,-HZ+RD*u,d,.9]}),pal:'sand',st:5,h:4.2})}
      const ok=Z.some(o=>{const dx=P.x-o.x,dz=P.z-o.z,al=dx*s+dz*c,pe=Math.abs(dx*c-dz*s);return al>-.7&&al<STORM_L+.25&&pe<STORM_W/2+.2});
      if(ok)floatTxt(P.x,2.4,P.z,'安全','#7dfff0','big');else{hurtP(e.dmg*1.5,e);for(let k=0;k<6;k++)moveEnt(P,s*.25,c*.25,.38)}})});
  if(stormM){const k=clamp((e.t-q.st)/q.warn,0,1);stormM.material.opacity=.08+.34*k;const s=Math.sin(q.sa),c=Math.cos(q.sa);for(let n=0;n<2+k*4;n++){const i=(PS.length&&pIdx);emit(rnd(-HX,HX),rnd(.2,1.6),rnd(-HZ,HZ),'#ffdf9a',1,.1,.45,{});const p=PS[i];if(p){p.vx=s*(7+k*9);p.vz=c*(7+k*9)}}}};

/* ================= 主動技：流沙漩渦 ================= */
const _c8Cast=castActive;
castActive=function(i){const a=RUN&&RUN.acts[i],ready=a&&a.t<=0;_c8Cast(i);if(!ready||!a||a.t<=0||a.id!=='vortex')return;
  let bx=P.x,bz=P.z,bn=-1;for(const e of enemies){if(e.dead||Math.hypot(e.x-P.x,e.z-P.z)>11)continue;const n=enemies.filter(o=>!o.dead&&Math.hypot(o.x-e.x,o.z-e.z)<4).length;if(n>bn){bn=n;bx=e.x;bz=e.z}}
  sandPit(bx,bz,3.6,4,{foe:1});ringFx(bx,bz,3.8,'#ffd070',.6);lightFlash(bx,bz,'#ffd070',3);once(P.c,'Spellcast_Raise',1.6)};
