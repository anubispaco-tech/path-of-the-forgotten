/* 被遺忘者之路 · 亡者競技場（v1.9.0）
 * 一場 5 位首領連戰，首領之間選技能、回血；每週一換一批首領與規則
 * 對手強度跟「本週基準」走：每週第一次進場時記下你的每秒傷害與有效生命，之後一整週不變，這週變強就會更好打
 * 四個階級（RULES.arena.rank），打完一階解鎖下一階；每階每位首領每週各可領一次獎勵，中途倒下也保留
 * 存檔：SAVE.arena = { wk, base:{dps,ehp}, prog:[每階本週已擊敗數], best:[每階本週最快秒數], max:已解鎖階級, win:{階級:次數} } */
'use strict';
const AR=D.RULES.arena;
const AR_BOSS=[['warden'],['inquis'],['mushking'],['wyrm'],['demonR','demonB'],['hydra'],['goblinking'],['pharaoh'],['stardragon'],['boneking']];
const AR_RULE={
  decree:{n:'王令',d:'國王在看台上：每隔一陣子下令停步或奔走'},
  stars: {n:'星雨',d:'流星不斷落下，撿到星光碎片傷害提高'},
  sand:  {n:'流沙',d:'腳下會冒出流沙坑'},
  crowd: {n:'亂入',d:'角鬥士不時跳進場內，擊敗可回復生命'},
  glass: {n:'雙刃',d:'你與首領造成的傷害都提高 40%'}};
function arWeek(){const d=new Date(),k=(d.getDay()+6)%7;d.setHours(0,0,0,0);d.setDate(d.getDate()-k);return d}
function arKey(){const d=arWeek();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()}
function arState(){const k=arKey();let A=SAVE.arena;if(!A)A=SAVE.arena={max:0,win:{}};if(A.wk!==k){A.wk=k;A.base=null;A.prog=[0,0,0,0];A.paid=[0,0,0,0];A.best=[0,0,0,0]}return A}
/* 本週的首領（前四位隨機、壓軸從後三章挑）與規則 */
function arCard(){const k=arKey(),R=seeded(k),i=AR_BOSS.map((_,n)=>n),fin=7+Math.floor(R()*3),L=i.filter(n=>n!==fin),out=[];while(out.length<AR.fights-1)out.push(L.splice(Math.floor(R()*L.length),1)[0]);out.sort((a,b)=>a-b);out.push(fin);
  const rk=Object.keys(AR_RULE);return{boss:out.map(n=>AR_BOSS[n]),rule:rk[Math.floor(R()*rk.length)]}}
function arBase(){const A=arState();if(A.base)return A.base;return arNow()}
function arNow(){const s=baseStats();return{dps:s.atk*s.aspd*(1+Math.min(1,s.crit)*(s.critM-1))*(1+.35*(s.elemM-1)+.25*(s.sumM-1)),ehp:s.hp/(1-s.def)}}
const arOpen=()=>!!SAVE.clear.c5;
function arLv(t){let L=20;for(const i of SAVE.inv)L=Math.max(L,i.lv);return L+AR.rank[t].gear}
function arStage(t){const W=arCard();return{id:'ar'+t,type:'arena',rank:t,ch:'亡者競技場',name:'首領連戰',theme:'arena',lv:arLv(t),pool:[['gladiator',1]],late:[],elite:W.boss.flat(),list:W.boss,rule:W.rule,boss:W.boss[0],reward:{xp:0,gold:0,shards:0,gear:0}}}
const _arFind=stageFind;stageFind=function(id){return/^ar\d$/.test(id)?arStage(+id.slice(2)):_arFind(id)};
function arDiff(t){return Object.assign({},D.DIFFS[0],{id:'ar',n:AR.rank[t].n,col:AR.rank[t].col,heal:.7,spd:AR.rank[t].spd,mythic:t>=2})}

/* ---------- 局內 ---------- */
const _arType=roomType;roomType=function(n){return RUN.stage.type==='arena'?'boss':_arType(n)};
const _arWaves=genWaves;genWaves=function(n,type){return RUN.stage.type==='arena'?[RUN.stage.boss.map(k=>({k,n:1}))]:_arWaves(n,type)};
const _arEnter=enterRoom;enterRoom=function(n){if(RUN&&RUN.stage.type==='arena'){RUN.stage.boss=RUN.stage.list[n-1]||RUN.stage.boss;RUN.arT=null}return _arEnter(n)};
const _arBegin=beginRun;beginRun=function(st,o){if(st.type==='arena'){const A=arState();if(!A.base){A.base=arNow();save()}}return _arBegin(st,o)};
/* 強度：以本週基準換算，每位首領基礎值先拉平 */
const _arScale=enemyScale;
enemyScale=function(d,sm){if(RUN.stage.type!=='arena')return _arScale(d,sm);const B=arBase(),K=AR.rank[RUN.stage.rank],i=RUN.roomN-1,twin=RUN.stage.boss.length>1&&d.boss;
  if(d.boss)return{hpM:B.dps*AR.hp*K.hp*(1+AR.stepHp*i)*(twin?.48:1)/d.hp,dmM:B.ehp*AR.dmg*K.dmg*(1+AR.stepDmg*i)*(RUN.stage.rule==="glass"?1.4:1)*(twin?.85:1)/d.dmg};
  return{hpM:B.dps*AR.add*K.hp/200*(sm?.7:1),dmM:B.ehp*AR.dmg*.62*K.dmg*(1+AR.stepDmg*i)/d.dmg}};
const _arHead=headPicks;headPicks=function(st){return st.type==='arena'?AR.head:_arHead(st)};
const _arHit=hitEnemy;hitEnemy=function(e,b,a,c,o){return _arHit(e,RUN&&RUN.stage.type==='arena'&&RUN.stage.rule==='glass'?b*1.4:b,a,c,o)};
/* 打倒一位：run.js 的 waveCleared 會呼叫 */
function arenaNext(){if(!RUN||RUN.ended)return;const n=RUN.roomN,t=RUN.stage.rank,A=arState();if(n>(A.prog[t]||0)){A.prog[t]=n;save()}
  tel('arena',{rank:t,n,t:Math.round(RUN.time),rlv:RUN.rlv,hp:telHp()});once(P.c,'Cheer');
  if(n>=AR.fights){RUN.state='won';const b=Math.round(RUN.time);if(!A.best[t]||b<A.best[t])A.best[t]=b;A.win[t]=(A.win[t]||0)+1;if(t>=A.max&&t<AR.rank.length-1){A.max=t+1;RUN.arUp=1}save();banner('全勝','觀眾席站了起來','#ffb04a');later(2.2,()=>endRun(true));return}
  banner(`第 ${n} 勝`,`下一位：${RUN.stage.list[n].map(k=>D.ENEMIES[k].n.split(' · ')[1]||D.ENEMIES[k].n).join(' & ')}`,'#ffb04a');healP(Math.round(RUN.maxHp*AR.heal),false,true);for(let i=0;i<AR.picks;i++)RUN.cq.push(i===0?'elite':'lv');if(n===2||n===4)RUN.cq.push('legend');
  later(1.2,()=>{processQueue();tryOpenDoor()})}
/* 本週規則 */
const _arUpd=updEnemies;
updEnemies=function(dt){_arUpd(dt);if(!RUN||RUN.stage.type!=='arena'||!fighting())return;const B=enemies.find(e=>e.boss&&!e.dead);if(!B||B.phInv)return;const r=RUN.stage.rule;RUN.arT=(RUN.arT==null?4:RUN.arT)-dt;if(RUN.arT>0)return;
  if(r==='decree'){RUN.arT=14;if(!decree&&!tels.length)decreeCall(Math.random()<.5?'stop':'go',2,RUN.maxHp*.1,null);else RUN.arT=1}
  else if(r==='stars'){RUN.arT=3.4;const q=Math.random()<.6?P:B;starFall(q.x+rnd(-1.5,1.5),q.z+rnd(-1.5,1.5),1.5,1.15,{shard:Math.random()<.5,dmg:RUN.maxHp*.11})}
  else if(r==='sand'){RUN.arT=7;const x=P.x,z=P.z;tele('circle',x,z,{r:1.8,col:'#ffc060'},.9,()=>{if(RUN&&fighting())sandPit(x,z,1.8,6)})}
  else if(r==='crowd'){RUN.arT=13;if(enemies.filter(e=>!e.dead).length<6)for(let i=0;i<2;i++){const s=freeSpot(4,.5),e=spawnEnemy('gladiator',s[0],s[1],{summoned:true});if(e)e.arC=1}}
  else RUN.arT=99};
const _arKill=killEnemy;killEnemy=function(e,src){const a=!e.dead;_arKill(e,src);if(a&&e.dead&&e.arC&&RUN&&!P.dead)healP(Math.round(RUN.maxHp*.06))};
/* 首領倒下時，場上剩下的召喚物一起退場，才會進到下一位 */
const _arKill2=killEnemy;killEnemy=function(e,src){_arKill2(e,src);if(e.boss&&e.dead&&RUN&&RUN.stage.type==='arena'&&!enemies.some(o=>o.boss&&!o.dead)){if(typeof decreeOff==='function')decreeOff();for(const o of enemies)if(!o.dead)killEnemy(o,'boss')}};

/* ---------- 結算 ---------- */
function arPay(t,from,to){const K=AR.rank[t],lv=SAVE.lvl,o={crystals:0,gold:0,dust:0,shards:0,xp:0,gear:0};for(let i=from;i<to;i++){o.crystals+=K.cry;o.gold+=Math.round(K.gold*(1+lv*.02));o.dust+=K.dust;o.shards+=K.sh;o.xp+=Math.round(K.xp*(1+lv*.02));if(i===AR.fights-1)o.gear+=K.chest}return o}
const _arEnd=endRun;
endRun=function(win){const go=RUN&&!RUN.ended&&RUN.stage.type==='arena';if(!go)return _arEnd(win);const t=RUN.stage.rank,A=arState(),to=A.prog[t],nw=to-A.paid[t],p=arPay(t,A.paid[t],to),K=AR.rank[t],up=RUN.arUp,time=RUN.time,done=win?AR.fights:RUN.cleared;
  A.paid[t]=to;RUN.gold=Math.round(RUN.gold+p.gold);RUN.crystals+=p.crystals;RUN.dust+=p.dust;RUN.shards+=p.shards;RUN.stage.reward.xp=p.xp;if(!win)RUN.stage.reward.xp=p.xp*2*RUN.total/Math.max(1,done);
  for(let i=0;i<p.gear;i++)RUN.chest.push(genGear(RUN.stage.lv+ri(0,2),null,i===0?K.minR:2,{diff:RUN.diff}));
  _arEnd(win);if(!win)$('resTitle').textContent=done?`止步第 ${done+1} 場`:'敗給第一位';
  const L=$('resLoot'),row=(ic,col,tx)=>{const e=h('div',{cls:'loot lvup'},svg(ic),h('span',null,tx));e.firstChild.style.color=col;L.append(e)};
  if(!nw)row('sweep','#9a927e','本週這一階的獎勵已經領過了');if(win&&A.best[t]===Math.round(time))row('hour','#7dfff0','本週最快紀錄');if(up)row('laurel','#ffb04a',`解鎖階級「${AR.rank[t+1].n}」`);
  if(win&&(A.win[t]||0)===1&&typeof lookGrant==='function')for(const n of lookGrant('ar'+t))row('mask','#ffb04a','解鎖造型：'+n)};

/* 打贏後沒走到結算（放棄或程式被關掉）的獎勵，回營地補發 */
function arClaim(){if(!arOpen()||RUN||SAVE.run&&/^ar\d$/.test(SAVE.run.id))return;const A=arState();for(let t=0;t<AR.rank.length;t++){if(A.paid[t]>=A.prog[t])continue;const p=arPay(t,A.paid[t],A.prog[t]);A.paid[t]=A.prog[t];SAVE.crystals+=p.crystals;SAVE.gold+=p.gold;SAVE.dust+=p.dust;SAVE.shards+=p.shards;SAVE.xp+=p.xp;while(SAVE.xp>=xpNeed(SAVE.lvl)){SAVE.xp-=xpNeed(SAVE.lvl);SAVE.lvl++}for(let i=0;i<p.gear;i++)addGear(genGear(arLv(t),null,i?2:AR.rank[t].minR,{diff:arDiff(t)}));save();toast(`補發競技場獎勵：魂晶 +${p.crystals}、金幣 +${fmt(p.gold)}`)}}
const _arHub=renderHub;renderHub=function(){arClaim();_arHub()};

/* ---------- 介面 ---------- */
let arSel=null;const arTime=s=>s?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'—';
function arenaCard(re){const lock=!arOpen(),A=arState(),W=arCard(),c=D.THEMES.arena.card;if(arSel==null||arSel>A.max)arSel=A.max;const t=arSel,K=AR.rank[t],R=AR_RULE[W.rule],full=arPay(t,A.prog[t],AR.fights),days=Math.ceil((arWeek().getTime()+7*864e5-Date.now())/864e5);
  const now=arNow(),g=A.base?Math.sqrt(now.ehp/A.base.ehp)*now.dps/A.base.dps:1;
  const el=h('div',{cls:'stg arenaC'+(lock?' lock':''),style:`--c1:${c[0]};--c2:${c[1]};--acc:${c[2]}`},h('div',{cls:'ch'},`首領連戰 · ${days} 天後重置`),h('h4',null,'亡者競技場'),h('p',null,lock?'需要先通關「魔淵祭壇」':'連打五位首領，中間選技能、回血。對手強度跟著你走，倒下也保留已贏的獎勵。'),
    lock?null:h('div',{cls:'arBoss'},...W.boss.map((b,i)=>h('div',{cls:i<A.prog[t]?'ok':''},...b.map(k=>h('i',{style:`background-image:url(${ptUrl('f_'+(PT.cfg.bossFace[k]||k))})`})),h('small',null,D.ENEMIES[b[0]].n.split(' · ').pop().slice(0,4))))),
    lock?null:h('div',{cls:'arRule'},h('b',null,'本週規則 · '+R.n),h('span',null,R.d)),
    lock?null:h('div',{cls:'seg diffSeg'},...AR.rank.map((k,i)=>h('button',{type:'button',cls:(i===t?'on':'')+(i>A.max?' lk':''),disabled:i>A.max,style:'--dc:'+k.col,on:{click:()=>{arSel=i;re()}}},k.n))),
    lock?null:h('div',{cls:'arInfo'},h('span',null,`本週進度 ${A.prog[t]} / ${AR.fights}`),h('span',null,'最快 '+arTime(A.best[t])),A.base&&g>1.02?h('span',{style:'color:#9dff6a'},`比本週基準強 ${Math.round((g-1)*100)}%`):null),
    lock?null:h('div',{cls:'arPay'},A.prog[t]>=AR.fights?'本週獎勵已領完，仍可挑戰紀錄':h('span',null,'尚可領取：',...[['crystal',full.crystals],['gold',full.gold],['dust',full.dust],['shard',full.shards]].map(([i,v])=>h('em',null,svg(i),fmt(v))),full.gear?h('em',null,`全勝裝備 ×${full.gear}（${D.RARITY[K.minR].n}以上 ×1）`):null)),
    h('button',{type:'button',cls:'btn '+(lock?'':'pri'),disabled:lock,on:{click:()=>dropThen(()=>{closeModal();startRun('ar'+t)})}},lock?'鎖定':'進場'));
  return typeof ptBan==='function'?ptBan(el,'arena'):el}
/* 出征頁地圖下方的捷徑 */
const _arStages=renderStages;
renderStages=function(){_arStages();if(!arOpen())return;const m=document.querySelector('#tabStage .worldMap');if(!m)return;const A=arState(),t=A.max;
  m.after(h('div',{cls:'idle arStrip'},svg('gladi'),h('div',null,h('b',null,'亡者競技場'),h('span',null,`${AR.rank[t].n} · 本週 ${A.prog[t]} / ${AR.fights} 勝 · 規則「${AR_RULE[arCard().rule].n}」`)),h('button',{type:'button',cls:'btn gold sm',on:{click:()=>regionModal('ar')}},'前往')))};
