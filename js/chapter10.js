/* 被遺忘者之路 · 第十章「亡者王座」（v1.8.0）：王令（停步／奔走）、舉盾衛士、尖嘯、復燃、首領奧德里安、主動技「王者號令」、結局 */
'use strict';
const K10=D.RULES.throne;
/* ================= 王令：倒數結束的瞬間，照做就沒事 ================= */
let decree=null;
const DEC={stop:{n:'王令 · 停步',col:'#ff5a4a',d:'站著別動'},go:{n:'王令 · 奔走',col:'#7dff8a',d:'動起來'}};
function decreeEl(){let e=$('decree');if(!e){e=h('div',{id:'decree',hidden:true},h('b',null,''),h('i',null,h('i')));$('hud').append(e)}return e}
/* kind stop/go；warn 預警秒數；dmg 沒照做的傷害 */
function decreeCall(kind,warn,dmg,src){decreeOff();const C=DEC[kind],e=decreeEl();e.style.setProperty('--dc',C.col);e.className=kind;e.firstChild.textContent=C.n;e.hidden=false;
  const m=new T.Mesh(GEO.ring,new T.MeshBasicMaterial({color:C.col,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide,fog:false}));m.renderOrder=1;m.position.set(P.x,.1,P.z);scene.add(m);
  decree={kind,t:0,warn,dmg,src,m,C};if(typeof sfx==='function')sfx('crit',kind==='stop'?.6:1.2)}
function decreeOff(){if(!decree)return;scene.remove(decree.m);decree.m.material.dispose();decree=null;decreeEl().hidden=true}
function updDecree(dt){const q=decree;if(!q)return;if(P.dead||!RUN||RUN.ended){decreeOff();return}q.t+=dt;const k=q.t/q.warn;q.m.position.set(P.x,.1,P.z);q.m.scale.setScalar(.7+2.3*(1-Math.min(1,k)));decreeEl().lastChild.firstChild.style.width=(1-Math.min(1,k))*100+'%';
  // 最後 0.12 秒內只要有做對就算過，避免差一格被罰
  const ok=q.kind==='stop'?!P.moving:P.moving;if(k>=1&&ok||k>=1&&q.t>q.warn+.12){const{C,dmg,src}=q;decreeOff();
    if(ok){floatTxt(P.x,2.5,P.z,'遵從','#7dfff0','big');ringFx(P.x,P.z,1.6,'#7dfff0',.35)}
    else{floatTxt(P.x,2.5,P.z,'抗命',C.col,'big');phBoom(P.x,P.z,'#7dff8a',1.6);shake=Math.max(shake,.3);P.inv=0;hurtP(dmg,src)}}}
const _tUpd=updEnemies;
updEnemies=function(dt){_tUpd(dt);updDecree(dt);for(const e of enemies)if(!e.dead)guard10(e,dt);
  if(!RUN||RUN.stage.theme!=='throne'||!fighting()||RUN.roomN<K10.from||enemies.some(e=>e.boss)||decree)return;
  P.decT=(P.decT==null?K10.every*.6:P.decT)-dt;if(P.decT<=0){P.decT=K10.every*rnd(.85,1.2);decreeCall(Math.random()<.5?'stop':'go',K10.warn*phSpd(),RUN.maxHp*K10.dmg,null)}};
const _tClear=clearCombat;clearCombat=function(){_tClear();decreeOff();P.decT=null;P.crownT=0};
/* 清完房間就取消 */
const _tWave=waveCleared;waveCleared=function(){_tWave();if(RUN&&!fighting())decreeOff()};

/* ================= 王座的守衛 ================= */
/* d.block：每隔幾秒舉盾，期間受傷大減；d.raise：讓倒下的同伴變成獵犬爬起來；d.scream：近身尖嘯，被掃到會變慢 */
function guard10(e,dt){const d=e.d;
  if(d.block&&e.state!=='rise'){e.blT=(e.blT==null?rnd(1,3):e.blT)-dt;if(e.blT<=0){e.blk=!e.blk;e.blT=e.blk?2:3.4;if(e.blk){e.blG=e.blG||glow('#9fc8b0',2.6,null,.55);scene.add(e.blG)}else if(e.blG)scene.remove(e.blG)}if(e.blk&&e.blG)e.blG.position.set(e.x,1.2,e.z)}
  if(d.raise&&e.state==='act'){e.raT=(e.raT==null?4:e.raT)-dt;if(e.raT<=0){e.raT=8;if(enemies.filter(o=>!o.dead).length<14){once(e.c,'Spellcast_Raise',1);floatTxt(e.x,2.8,e.z,'復燃','#7dff8a');for(let i=0;i<(e.elite?3:2);i++){const s=freeSpot(3,.5);spawnEnemy(d.raise,s[0],s[1],{summoned:true,small:true})}}}}
  if(d.scream&&e.state==='act'){e.scT=(e.scT==null?rnd(2,4):e.scT)-dt;if(e.scT<=0&&Math.hypot(P.x-e.x,P.z-e.z)<4.2){e.scT=5.5;const R=e.elite?3.4:2.7;once(e.c,'Spellcast_Raise',1.2);tele('circle',e.x,e.z,{r:R,col:'#a8ffd0'},.9,()=>{if(e.dead||!RUN)return;ringFx(e.x,e.z,R+.2,'#a8ffd0',.4);if(typeof sfx==='function')sfx('crit',.5);if(Math.hypot(P.x-e.x,P.z-e.z)<R+.1){const hp=RUN.hp;hurtP(e.dmg*1.1,e);if(RUN&&RUN.hp<hp){P.chill=1.6;floatTxt(P.x,2.4,P.z,'震懾','#a8ffd0')}}})}}
  if(d.enrage&&!e.enr&&e.hp<e.max*.5){e.enr=1;e.spd*=1.6;e.haste=1.45;floatTxt(e.x,3,e.z,'激怒','#ff6a4a','big');e.aura=e.aura||glow('#ff5a3a',e.r*3.4,null,.5)}}
const _tHit=hitEnemy;
hitEnemy=function(e,b,a,c,o){let k=1;if(e.blk&&!(o&&o.src==='dot')){k=.25;if(G.time>(e.blX||0)){e.blX=G.time+.7;floatTxt(e.x,2.8,e.z,'格擋','#b8d8c8')}}if(P.crownT>0)k*=1.5;return _tHit(e,b*k,a,c,o)};
const _tKill=killEnemy;killEnemy=function(e,src){_tKill(e,src);if(e.dead&&e.blG){scene.remove(e.blG);e.blG=null}};
const _tDisp=clearCombat;clearCombat=function(){for(const e of enemies)if(e.blG)scene.remove(e.blG);_tDisp()};

/* ================= 首領：遺忘之王 · 奧德里安 ================= */
const _tBoss=aiBoss;
aiBoss=function(e,dt,slow,dist,dx,dz,face){const a=e.ai,rage=e.phN>1;
  // 橫掃：面前的大扇形，連續兩（三）刀，角度左右錯開；繞到背後或退開
  if(e.state==='cleave'){const n=rage?3:2,gap=.75;if(a.k<n&&e.t>=.1+a.k*gap){const f=face+(a.k?(a.k%2?.5:-.5):0),x=e.x,z=e.z,len=7.2;e.yaw=f;once(e.c,'2H_Melee_Attack_Chop',1.05);
      for(let i=-2;i<=2;i++)tele('line',x,z,{a:f+i*.27,w:1.7,len,col:'#ff5a4a',hi:1},.8,i?null:()=>{if(e.dead||!RUN)return;for(let q=-2;q<=2;q++)for(let d=2;d<len;d+=2.1)phBoom(x+Math.sin(f+q*.27)*d,z+Math.cos(f+q*.27)*d,'#ff8a5a',.7);shake=Math.max(shake,.25);if(typeof sfx==='function')sfx('boom',1);const D0=Math.hypot(P.x-x,P.z-z),da=Math.abs(((Math.atan2(P.x-x,P.z-z)-f+Math.PI*3)%TAU)-Math.PI);if(D0<len+.2&&(da<.68||D0<1.1))hurtP(e.dmg*1.4,e)});a.k++}
    if(e.t>.1+n*gap+.45){e.state='act';e.cd=rage?.9:1.5}return}
  // 王劍陣：巨劍依序插滿一整排再換一排，留一格空位
  if(e.state==='swords'){const n=rage?5:4,gap=.55;e.yaw=face;if(a.k<n&&e.t>=.2+a.k*gap){if(!a.k)once(e.c,'Spellcast_Raise',.8);const m=5,z0=clamp(P.z,-HZ+1.6,HZ-1.6),hole=clamp(Math.floor((P.x+HX)/RW*m)+pick([-1,1,0]),0,m-1);let lead=true;
      for(let i=0;i<m;i++){if(i===hole)continue;const x=-HX+RW/m*(i+.5),l=lead;lead=false;tele('circle',x,z0,{r:RW/m*.52,col:'#7dff8a'},1.05,()=>{if(e.dead||!RUN)return;ptFx('pillar',x,z0,3.6,{y:1.7,dur:.4});emit(x,.4,z0,'#7dff8a',8,3,.4,{up:2,gr:6});if(l){shake=Math.max(shake,.2);if(typeof sfx==='function')sfx('boom',1.2)}if(Math.hypot(P.x-x,P.z-z0)<RW/m*.52+.1)hurtP(e.dmg*1.1,e)})}a.k++}
    if(e.t>.2+n*gap+.8){e.state='act';e.cd=rage?1:1.6}return}
  return _tBoss(e,dt,slow,dist,dx,dz,face)};
/* 轉階段「王令」：連續下令；第二次起，奔走的同時地上會亮起通道 */
PH_ACT.decree=function(e,dt){if(e.t<2)return;  // 等台詞唸完再下令
  if(!phCenter(e,-HZ+5,dt)){e.t=2;return}e.yaw=0;const warn=1.35*phSpd()*(e.phN>1?.9:1);
  phSeq(e,phWaves(e,5),warn+.6,i=>{once(e.c,'Spellcast_Raise',1.2);const q=e.ai.ph;q.r=q.r||[];let k=Math.random()<.5?'stop':'go';if(i>1&&q.r[i-1]===k&&q.r[i-2]===k)k=k==='stop'?'go':'stop';q.r[i]=k;decreeCall(k,warn,e.dmg*1.35,e);
    if(e.phN>1&&k==='go'){const s=ri(0,2);phLanes(e,'z',3,[s,(s+1+ri(0,1))%3],warn,'#7dff8a',1)}})};

/* ================= 主動技：王者號令 ================= */
const _tCast=castActive;
castActive=function(i){const a=RUN&&RUN.acts[i],ready=a&&a.t<=0;_tCast(i);if(!ready||!a||a.t<=0||a.id!=='crown')return;
  P.crownT=6;for(const e of enemies)if(!e.dead&&!e.phInv){e.stunT=Math.max(e.stunT,e.boss?.8:2);floatTxt(e.x,2.6,e.z,'臣服','#ffd04a')}
  ringFx(P.x,P.z,11,'#ffd04a',.8);ptFx('cg',P.x,P.z,8,{flat:1,dur:1.2});lightFlash(P.x,P.z,'#ffd04a',4);shake=.3;once(P.c,'Spellcast_Raise',1.4)};
const _tPl=updPlayer;updPlayer=function(dt){_tPl(dt);if(P.crownT>0)P.crownT-=dt};

/* ================= 結局：第一次通關第十章；之後主角改稱「遺忘者之王」 ================= */
function endingShow(){SAVE.ending=1;save();const T0=['王座空了。沒有人記得，是誰先坐上去的。','奧德里安最後看著你，念出一個名字。那是你的名字——他一直沒有忘記，只是不敢說。','你把王冠放在椅子上，沒有戴。門外的亡者一個接一個抬起頭，像是終於想起自己是誰。'];
  showModal(h('div',{cls:'ending'},h('small',null,'被遺忘者之路'),h('h2',null,'終章 · 有名字的人'),...T0.map(t=>h('p',null,t)),h('p',{cls:'enNote'},'稱號變更為「遺忘者之王」。夢魘難度與無盡骨塔沒有盡頭，路還長。')),h('div',{cls:'row'},h('button',{type:'button',cls:'btn pri',on:{click:closeModal}},'繼續前行')));tel('ending',{lvl:SAVE.lvl})}
const _tHub=renderHub;renderHub=function(){_tHub();const n=document.querySelector('.acctName');if(n)n.textContent=SAVE.clear.c10?'遺忘者之王':'無名的被遺忘者';if(SAVE.clear.c10&&!SAVE.ending&&G.mode==='hub'&&$('modal').hidden)endingShow()};
