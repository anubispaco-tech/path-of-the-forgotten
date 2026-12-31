/* 被遺忘者之路 · 怪物詞條（v1.6.0）
 * 招式詞條（D.AFFIX_SKILL）：熔火、冰爆、秘法、雷擊、磁吸、嗜血、號令。菁英必帶一個；每波也可能出現幾隻「勇者」小怪帶同一個
 * 標籤：頭上顯示詞條圖示與名稱；第一次遇到會說明，任務頁下方有圖鑑。機率與倍率在 RULES.champ */
'use strict';
const AF_IMG=new Image();AF_IMG.src='assets/paint/affix.webp';
const AF_IDX=(window.POF_PAINT_META||{}).affix||[],CH=D.RULES.champ;

/* ================= 抽詞條 ================= */
const _afRoll=rollAffixes;
/* skill：菁英用，第一個一定是招式詞條，其餘不限 */
rollAffixes=function(n,skill){if(!skill)return pickN(D.AFFIX_BASE,n);const a=[pick(D.AFFIX_SKILL)];return a.concat(pickN(Object.keys(D.AFFIXES).filter(k=>k!==a[0]),n-1))};
function pickN(L,n){L=L.slice();const o=[];while(o.length<n&&L.length)o.push(L.splice(Math.floor(Math.random()*L.length),1)[0]);return o}
/* 每波挑一群小怪升格成勇者 */
const _afWave=spawnWave;
spawnWave=function(){const n0=enemies.length;_afWave();if(!RUN||RUN.type==='boss')return;const p=(RUN.stage.type==='tower'?CH.p.tower:CH.p[RUN.diff.id]||0);if(!p||RUN.stage.lv<4&&RUN.diff.id==='n'||Math.random()>=p)return;
  const L=enemies.slice(n0).filter(e=>!e.elite&&!e.boss&&!e.small&&!e.dead);if(L.length<3)return;const key=pick(L).key,G0=L.filter(e=>e.key===key).slice(0,CH.n),a=pick(D.AFFIX_SKILL);
  for(const e of G0){e.champ=true;e.max=e.hp=Math.round(e.max*CH.hp);e.dmg*=CH.dmg;e.r*=1.08;for(const x of e.aff)if(x==='shield')e.shield=e.max*.3;addAffix(e,a);e.aura=e.aura||glow('#5aa8ff',e.r*3.2,null,.4);e.aura.position.set(e.x,.15,e.z);if(e.c.m)e.c.pop=1;afTag(e)}};
const _afAdd=addAffix;
addAffix=function(e,a){_afAdd(e,a);if(D.AFFIX_SKILL.includes(a)){e.afT=e.afT||{};e.afT[a]=rnd(1.4,2.8)}};
const _afSpawn=spawnEnemy;
spawnEnemy=function(k,x,z,o){const e=_afSpawn(k,x,z,o);if(e&&e.aff.length)afTag(e);return e};

/* ================= 頭上標籤 ================= */
const AF_TAG={};
function afTagMat(e){const lv=e.elite?2:e.champ?1:0,k=lv+e.aff.join();if(AF_TAG[k])return AF_TAG[k];const S=44,t=lv?e.aff.map(a=>D.AFFIXES[a].n).join('・'):'',cv=document.createElement('canvas'),x=cv.getContext('2d'),F='900 30px "Noto Serif TC",serif';x.font=F;const w=e.aff.length*(S+4)+(t?x.measureText(t).width+14:0)+8;cv.width=Math.ceil(w);cv.height=52;
  if(lv){x.fillStyle='rgba(8,6,14,.72)';x.beginPath();x.rect(0,2,w,48);x.fill();x.strokeStyle=lv===2?'#ffd04a':'#6ab8ff';x.lineWidth=2;x.strokeRect(1,3,w-2,46)}
  e.aff.forEach((a,i)=>{const n=AF_IDX.indexOf(a);if(AF_IMG.naturalWidth&&n>=0)x.drawImage(AF_IMG,n*48,0,48,48,4+i*(S+4),4,S,S);else{x.fillStyle=D.AFFIXES[a].col;x.beginPath();x.arc(26+i*(S+4),26,16,0,7);x.fill()}});
  if(t){x.font=F;x.textBaseline='middle';x.fillStyle=lv===2?'#ffe08a':'#a8d4ff';x.fillText(t,e.aff.length*(S+4)+10,27)}
  const tx=new T.CanvasTexture(cv);tx.minFilter=T.LinearFilter;tx.generateMipmaps=false;return AF_TAG[k]={m:new T.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false,fog:false}),a:w/52}}
function afTag(e){if(!e.tag){e.tag=new T.Sprite();e.tag.renderOrder=905;scene.add(e.tag)}const M=afTagMat(e),hh=e.elite?.82:e.champ?.7:.44;e.tag.material=M.m;e.tag.scale.set(hh*M.a,hh,1);
  if(e.elite||e.champ)for(const a of e.aff)if(!(SAVE.affSeen||(SAVE.affSeen=[])).includes(a)){SAVE.affSeen.push(a);save();toast(`詞條「${D.AFFIXES[a].n}」：${D.AFFIXES[a].d}`)}}
const afTop=e=>(e.c.H?e.c.H*(e.c.m?1:1):e.d.scale*3.4*(e.elite?1.35:1))+(e.d.fly||0)+.45;

/* ================= 招式 ================= */
const beams=[],BEAM_L=5.6;
function clearBeams(){for(const b of beams){scene.remove(b.m);b.m.children.forEach(c=>{c.material.dispose()})}beams.length=0}
const _afClear=clearCombat;
clearCombat=function(){for(const e of enemies)if(e.tag){scene.remove(e.tag);e.tag=null}_afClear();clearBeams();P.chill=0};
function afBeam(e){const g=new T.Group();g.position.set(e.x,.12,e.z);const mk=(w,o,c)=>{const m=new T.Mesh(GEO.plane,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.rotation.x=-Math.PI/2;m.scale.set(w,BEAM_L,1);m.position.set(0,0,BEAM_L/2);g.add(m)};mk(.75,.3,'#a040ff');mk(.26,.9,'#f0c8ff');const s=glow('#c070ff',1.5,g,.8);s.position.y=.6;scene.add(g);
  beams.push({m:g,x:e.x,z:e.z,t:0,dur:4.6,a:Math.atan2(P.x-e.x,P.z-e.z)+Math.PI*.75,w:Math.random()<.5?1:-1,dmg:e.dmg*.8,tick:0,src:e})}
function updBeams(dt){for(let i=beams.length-1;i>=0;i--){const b=beams[i];b.t+=dt;const on=b.t>.7,k=b.t<.7?b.t/.7*.3:Math.min(1,(b.dur-b.t)*3);if(on)b.a+=b.w*.95*dt;b.m.rotation.y=b.a;b.m.children[0].material.opacity=.3*k;b.m.children[1].material.opacity=.9*k;
    if(b.t>=b.dur||!fighting()){scene.remove(b.m);b.m.children.forEach(c=>c.material.dispose());beams.splice(i,1);continue}
    b.tick-=dt;if(on&&b.tick<=0){const dx=P.x-b.x,dz=P.z-b.z,s=Math.sin(b.a),c=Math.cos(b.a),al=dx*s+dz*c,pe=Math.abs(dx*c-dz*s);if(al>0&&al<BEAM_L&&pe<.5){b.tick=.55;hurtP(b.dmg,b.src)}}}}
const AF_ACT={
  molten(e){puddle(e.x,e.z,.9,'#ff6a2a',2.8,{kind:'toxic',dmg:e.dmg*.32});return 1.1},
  frozen(e){for(let i=0;i<3;i++){const a=rnd(0,TAU),r=i?rnd(1.4,3):0,x=clamp(P.x+Math.sin(a)*r,-HX+1,HX-1),z=clamp(P.z+Math.cos(a)*r,-HZ+1,HZ-1);
      tele('circle',x,z,{r:1.45,col:'#8fd8ff'},1.25,()=>{if(!RUN)return;spIce(x,z)||ptFx('frost',x,z,3.6,{y:1,dur:.5})||ringFx(x,z,1.5,'#9fe6ff',.4);if(Math.hypot(P.x-x,P.z-z)<1.6){const h0=RUN.hp;hurtP(e.dmg*.8,e);if(RUN&&RUN.hp<h0){P.chill=1.6;floatTxt(P.x,2.3,P.z,'冰凍','#9fe6ff')}}})}return rnd(4.6,5.8)},
  arcane(e){if(beams.length>=3)return 2;afBeam(e);return rnd(7,8.5)},
  magnet(e){const d=Math.hypot(P.x-e.x,P.z-e.z);if(d<3||d>10)return .8;spOn()||ringFx(P.x,P.z,1.4,'#c070ff',.5);floatTxt(P.x,2.3,P.z,'被吸引','#d8a0ff');e.pull=.55;return rnd(5,6.5)},
  horn(e){let n=0;for(const o of enemies)if(o!==e&&!o.dead&&!o.boss&&Math.hypot(o.x-e.x,o.z-e.z)<5.5){o.hornT=2.6;n++}if(n&&!spOn())ringFx(e.x,e.z,5.5,'#ffd04a',.6);return 2.4},
  storm(){return 99},vampire(){return 99}};
const _afUpd=updEnemies;
updEnemies=function(dt){for(const e of enemies)if(e.hornT>0){e.hornT-=dt;if(!e.dead){e.haste*=1.4;e.hornOn=1}}
  _afUpd(dt);
  for(const e of enemies){if(e.hornOn){e.haste/=1.4;e.hornOn=0}
    if(e.tag){if(e.dead){scene.remove(e.tag);e.tag=null}else{e.tag.position.set(e.x,afTop(e),e.z);e.tag.visible=e.state!=='rise'}}
    if(e.dead||!e.afT||e.state==='rise'||e.phInv)continue;
    if(e.stunT<=0)for(const a in e.afT){e.afT[a]-=dt;if(e.afT[a]<=0)e.afT[a]=AF_ACT[a](e)}
    if(e.pull>0){e.pull-=dt;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>1.6&&P.inv<=0)moveEnt(P,dx/d*6.5*dt,dz/d*6.5*dt,.38);emit(P.x,.8,P.z,'#c070ff',1,1,.3)}
    if(e.afT.molten!=null&&Math.random()<.25)emit(e.x,.3,e.z,'#ff8a3a',1,.8,.5,{up:1.4})}
  updBeams(dt)};
/* 雷擊：挨打時向四周噴電；嗜血：打到你會回血 */
const _afHit=hitEnemy;
hitEnemy=function(e,b,a,col,o){_afHit(e,b,a,col,o);if(e&&!e.dead&&e.aff.includes('storm')&&G.time>(e.stT||0)&&!(o&&o.src==='dot')&&fighting()){e.stT=G.time+2;const r=rnd(0,TAU);for(let i=0;i<4;i++)eshoot(e,r+i*TAU/4,3.6,'#8fb4ff',e.dmg*.6);spOn()||ptFx('elec',e.x,e.z,2.6,{y:1,dur:.3})}};
const _afHurt=hurtP;
hurtP=function(d,s,dot){const h0=RUN&&RUN.hp;_afHurt(d,s,dot);if(RUN&&RUN.hp<h0&&s&&s.aff&&!s.dead&&s.aff.includes('vampire')){s.hp=Math.min(s.max,s.hp+s.max*.2);floatTxt(s.x,2.4,s.z,'吸血','#ff5a5a');spOn()||ringFx(s.x,s.z,1.6,'#ff3a4a',.4)}};
const _afPlayer=updPlayer;
updPlayer=function(dt){if(!(P.chill>0))return _afPlayer(dt);P.chill-=dt;const v=RUN.st.spd;RUN.st.spd=v*.5;if(Math.random()<.3)emit(P.x,.8,P.z,'#bfe8ff',1,.6,.4);_afPlayer(dt);RUN.st.spd=v};
/* 熔火死亡爆炸；勇者多掉東西 */
const _afKill=killEnemy;
killEnemy=function(e,src){const was=!e.dead;_afKill(e,src);if(!was||!e.dead||!RUN)return;const x=e.x,z=e.z;
  if(e.aff.includes('molten')&&fighting())tele('circle',x,z,{r:1.9,col:'#ff7a2a'},1,()=>{if(!RUN)return;spLava(x,z)||ptFx('fireX',x,z,4.4,{y:1,dur:.5})||ringFx(x,z,2,'#ff7a2a',.4);if(Math.hypot(P.x-x,P.z-z)<2.05)hurtP(e.dmg*1.1,e)});
  if(e.champ&&!e.small){for(let i=0;i<2;i++)dropLoot('xp',x,z,(e.d.xp||1)*1.5/(RUN.diff.count||1));for(let i=0;i<4;i++)dropLoot('gold',x,z,1+Math.floor((RUN.lv-1)*.3));if(Math.random()<.3)dropLoot('shard',x,z,1)}};

/* ================= 圖鑑（任務頁下方） ================= */
const _afQuest=renderQuests;
renderQuests=function(){_afQuest();const box=$('tabQuest'),seen=SAVE.affSeen||[],K=D.AFFIX_SKILL.concat(D.AFFIX_BASE);
  box.append(title('怪物詞條',`已遇過 ${seen.length} / ${K.length}　金框是菁英，藍框是勇者`),h('div',{cls:'afBook'},...K.map(k=>{const A=D.AFFIXES[k],on=seen.includes(k);return h('div',{cls:on?'on':'',style:'--ac:'+A.col},svg('af_'+k),h('b',null,on?A.n:'？？？'),h('span',null,on?A.d:'還沒遇過'))})))};
