/* 被遺忘者之路 · 新主動技（v1.6.0）：隕火天降、天雷審判、骸骨風暴、幽冥之門
 * 解鎖條件在 D.ACTIVES 的 need；圖來自 fx3（4×4，黑底加色） */
'use strict';
Object.assign(PT_FX,{fireX:['fx3',0,4],elec:['fx3',1,4],boneX:['fx3',2,4],gate:['fx3',3,1,0],bring:['fx3',3,1,1],ce:['fx3',3,1,2],boltv:['fx3',3,1,3]});
const _s2Fx=ptFx;
ptFx=function(k,x,z,s,o){if(PT_FX[k][0]==='fx3'&&!PT.tex.fx3)return null;return _s2Fx(k,x,z,s,o)};
/* 火屬性爆炸改用新的火焰圖 */
const _s2Ex=explode;
explode=function(x,z,r,dmg,col,kind,skip){if(!PT.on()||!/ff[6-9a-b]|ffb3/i.test(col||''))return _s2Ex(x,z,r,dmg,col,kind,skip);const on=ptFx;let used=0;ptFx=function(k,a,b,s,o){return used++?on(k,a,b,s,o):on('fireX',a,b,s*1.1,o)};try{return _s2Ex(x,z,r,dmg,col,kind,skip)}finally{ptFx=on}};

const casts=[];           // 進行中的持續技能
function clearCasts(){for(const c of casts)if(c.m){scene.remove(c.m);c.m.material&&c.m.material.dispose()}casts.length=0}
const _s2Clear=clearCombat;clearCombat=function(){_s2Clear();clearCasts()};
const live=()=>enemies.filter(e=>!e.dead&&!e.phInv&&e.state!=='rise');
function castMesh(k,size,flat){if(!PT.on()||!PT.tex.fx3)return null;const mat=ptFxMat(PT_FX[k][0]).clone();if(!flat)mat.depthTest=false;const m=new T.Mesh(ptFxGeo(k,0,flat?'F':''),mat);m.scale.setScalar(size);if(!flat)m.renderOrder=899;scene.add(m);return m}
function aoeHit(x,z,r,dmg,col,fn){for(const e of enemies)if(!e.dead&&Math.hypot(e.x-x,e.z-z)<r+e.r){hitEnemy(e,dmg,Math.atan2(e.x-x,e.z-z),col,{src:'aoe'});if(fn&&!e.dead)fn(e)}}
const CASTS={
  /* 10 顆隕石，優先砸有怪的地方 */
  meteor:{dur:3.2,start(c){c.n=0;c.F=[]},step(c,dt){if(c.n<10&&c.t>=.1+c.n*.22){c.n++;const L=live(),e=L.length?pick(L):null,x=e?e.x:P.x+rnd(-4,4),z=e?e.z:P.z+rnd(-5,3);const b=bxAdd('m',x,z,1.75,{s:.9});if(!b)ptFx('co',x,z,3.6,{flat:1,dur:.5,hold:1})||ringFx(x,z,1.8,'#ff8a3a',.4);const m=b?null:castMesh2('bf',3.4);if(m)m.rotation.z=-1.95;c.F.push({x,z,t:0,m,b})}
      for(const f of c.F){if(f.done)continue;f.t+=dt;const k=Math.min(1,f.t/.42);if(f.m)f.m.position.set(f.x-(1-k)*-3.4,1+(1-k)*9,f.z);if(k>=1){f.done=1;if(f.m){scene.remove(f.m);f.m.material.dispose()}f.b||ptFx('fireX',f.x,f.z,5,{y:1.1,dur:.5})||ringFx(f.x,f.z,2,'#ff8a3a',.35);emit(f.x,.5,f.z,'#ffb060',12,4,.5,{up:2,gr:6});shake=Math.max(shake,.16);if(typeof sfx==='function')sfx('boom',1.1);const S=RUN.st;aoeHit(f.x,f.z,2,S.atk*2.3*S.elemM,'#ff8a3a',e=>{e.burnT=3;e.burnD=Math.max(e.burnD,S.atk*.35*S.elemM)})}}},
    end(c){for(const f of c.F)if(!f.done&&f.m){scene.remove(f.m);f.m.material.dispose()}}},
  /* 12 道落雷，先劈血最多的 */
  thunder:{dur:2.3,start(c){c.n=0;ptFx('ce',P.x,P.z,7.5,{flat:1,dur:2.2,hold:1,follow:P})||ringFx(P.x,P.z,5,'#8fb4ff',.6)},step(c){while(c.n<12&&c.t>=.15+c.n*.16){c.n++;const L=live().sort((a,b)=>b.hp-a.hp),e=L.length?(c.n%2?L[0]:pick(L)):null;if(!e)continue;const x=e.x,z=e.z,S=RUN.st;ptFx('boltv',x,z,7,{y:3.3,dur:.26});ptFx('elec',x,z,3.4,{y:1,dur:.35})||ringFx(x,z,1.4,'#a8c8ff',.3);lightFlash(x,z,'#a8c0ff',3);shake=Math.max(shake,.12);if(typeof sfx==='function')sfx('crit',.8);aoeHit(x,z,1.3,S.atk*2.1*S.elemM,'#a8c8ff',o=>{if(!o.boss)o.stunT=Math.max(o.stunT,.5)})}}},
  /* 跟著你轉的骨環：持續傷害，並打掉飛來的彈幕 */
  bonestorm:{dur:6,start(c){c.k=0;c.m=castMesh('bring',6.6,1)},step(c,dt){if(c.m){c.m.position.set(P.x,.5,P.z);c.m.rotation.y-=dt*6;c.m.material.opacity=Math.min(1,c.t*4,(c.dur-c.t)*3)}else if(Math.random()<.5)emit(P.x+rnd(-2.6,2.6),.8,P.z+rnd(-2.6,2.6),'#e8e0c8',2,2,.4);
      for(let i=ebolts.length-1;i>=0;i--){const b=ebolts[i];if(Math.hypot(b.x-P.x,b.z-P.z)<2.9){emit(b.x,1,b.z,'#e8e0c8',4,2,.3);scene.remove(b.m);ebolts.splice(i,1)}}
      c.k-=dt;if(c.k<=0){c.k=.33;aoeHit(P.x,P.z,3,RUN.st.atk*1.2,'#efe8d0')}}},
  /* 立在原地的門，連續吐出追蹤鬼火 */
  gate:{dur:6.5,start(c){c.x=P.x;c.z=Math.max(-HZ+1,P.z-1.9);c.k=.4;c.m=castMesh('gate',5.2);if(c.m)c.m.position.set(c.x,2.2,c.z);ptFx('cg',c.x,c.z,5,{flat:1,dur:6,hold:1});ptFx('boneX',c.x,c.z,5,{y:1.2,dur:.5})},step(c,dt){if(c.m){const k=Math.min(1,c.t*4,(c.dur-c.t)*3);c.m.material.opacity=k;c.m.scale.set(5.2*k,5.2*(1+Math.sin(c.t*5)*.03),1)}
      c.k-=dt;if(c.k<=0&&c.t<c.dur-.4){c.k=.24;const L=live();if(!L.length)return;const e=L.reduce((a,b)=>Math.hypot(b.x-c.x,b.z-c.z)<Math.hypot(a.x-c.x,a.z-c.z)?b:a),q=Math.random()<.5?e:pick(L);shoot(c.x,c.z,Math.atan2(q.x-c.x,q.z-c.z)+rnd(-.12,.12),RUN.st.atk*1.5*Math.max(1,RUN.st.sumM),'#9dff6a')}}}};
function castMesh2(k,size){if(!PT.on())return null;const mat=ptFxMat(PT_FX[k][0]).clone();mat.depthTest=false;const m=new T.Mesh(ptFxGeo(k,0),mat);m.scale.setScalar(size);m.renderOrder=901;m.position.y=99;scene.add(m);return m}
const _s2Cast=castActive;
castActive=function(i){const a=RUN&&RUN.acts[i],ready=a&&a.t<=0;_s2Cast(i);if(!ready||!a||a.t<=0||!CASTS[a.id])return;const C=CASTS[a.id],c={C,id:a.id,t:0,dur:C.dur};C.start(c);casts.push(c);once(P.c,'Spellcast_Raise',1.6);const A=D.ACTIVES.find(x=>x.id===a.id);lightFlash(P.x,P.z,A.col,3)};
const _s2Upd=updEnemies;
updEnemies=function(dt){_s2Upd(dt);for(let i=casts.length-1;i>=0;i--){const c=casts[i];if(!c)continue;c.t+=dt;if(RUN&&!P.dead)c.C.step(c,dt);if(c.t>=c.dur||P.dead){if(c.C.end)c.C.end(c);if(c.m){scene.remove(c.m);c.m.material.dispose()}const k=casts.indexOf(c);if(k>=0)casts.splice(k,1)}}};

/* ================= 解鎖：地獄、夢魘進度 ================= */
function actNeed(a){if(!a.need)return true;return a.need==='x'?Object.keys(SAVE.clear).some(k=>k.endsWith(':x')&&SAVE.clear[k]):!!(SAVE.nm&&SAVE.nm.max>a.need)}
const actNeedTx=a=>a.need==='x'?'任一章地獄難度通關':`通關夢魘 ${a.need} 階`;
function actSync(){const got=D.ACTIVES.filter(a=>a.need&&!unlocked('act:'+a.id)&&actNeed(a));if(!got.length)return;for(const a of got)SAVE.unl.push('act:'+a.id);save();toast('解鎖主動技：'+got.map(a=>a.n).join('、'))}
const _s2Stages=renderStages;
renderStages=function(){actSync();_s2Stages();const box=document.querySelector('#tabStage .acts');if(!box)return;for(const a of D.ACTIVES)if(a.need&&!unlocked('act:'+a.id))box.append(h('div',{cls:'actc lk',style:'--ac:'+a.col},svg(a.icon),h('b',null,a.n),h('span',null,a.d+'　解鎖：'+actNeedTx(a))))};
