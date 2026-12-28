/* 被遺忘者之路 · 戰力對比與快速通關（v1.7.0）
 * stageNeed：把關卡第 20 間與首領的怪物血量、傷害、數量換算成「建議戰力」，和 gearScore 同一把尺
 *   係數 RULES.quick.c 由自動玩家校準：戰力 = 建議戰力時，自動玩家幾乎全勝
 * 快速通關：普通難度要親自打贏一次；之後戰力達標的難度都能直接結算
 *   第一次通關該難度（或夢魘新階）不扣次數，重複刷每天 RULES.quick.daily 次 */
'use strict';
const QK=D.RULES.quick;
function stageNeed(st,df){const old=RUN,a=nmAvg(st),nm=df.id==='m'?(df.tier||nmState().sel):0,sh=shortOf(st,df),tot=stageRooms(st,df);
  try{RUN={sh,stage:st,lv:st.lv,roomN:Math.round(tot*2/3),total:tot,diff:df,nm};const m=enemyScale({}),hp=a.hp*m.hpM*(df.count||1),dm=a.dm*m.dmM*Math.sqrt(df.count||1);RUN.roomN=tot;const b=enemyScale({boss:true});
    return QK.c*Math.sqrt(hp*a.bh*b.hpM)*Math.sqrt(Math.sqrt(dm*a.bd*b.dmM))}finally{RUN=old}}
/* 戰力數字：萬、億 */
function pw(n){return n>=1e8?(n/1e8).toFixed(n>=1e9?0:1)+' 億':n>=1e4?(n/1e4).toFixed(n>=1e6?0:1)+' 萬':String(Math.round(n))}
const QK_TIER=[[3,'碾壓','#7dfff0'],[1,'輕鬆','#8fe36a'],[.5,'相當','#ffd04a'],[.25,'吃力','#ffa53a'],[0,'危險','#ff5a5a']];
const qkTier=r=>QK_TIER.find(t=>r>=t[0]);
function qkDiffOk(st,d){return d.id==='n'||(d.id==='h'&&!!SAVE.clear[st.id])||(d.id==='x'&&!!SAVE.clear[st.id+':h']&&unlocked('diff:x'))||(d.id==='m'&&!!SAVE.clear[st.id+':x'])}
function qkDiff(st){const s=(SAVE.diffSel||{})[st.id]||'n',d=D.DIFFS.find(x=>x.id===s&&qkDiffOk(st,x))||D.DIFFS[0];return d.id==='m'?nmDiff(nmState().sel):d}
function qkLeft(){const d=today();if(!SAVE.quick||SAVE.quick.date!==d)SAVE.quick={date:d,n:0};return Math.max(0,QK.daily-SAVE.quick.n)}
/* 免次數：第一次通關該難度，或挑戰夢魘最高階 */
function qkFree(st,df){return df.id==='m'?!SAVE.clear[st.id+':m']||df.tier>=nmState().max:df.id!=='n'&&!SAVE.clear[st.id+':'+df.id]}
function qkInfo(st,df){df=df||qkDiff(st);const me=gearScore(baseStats()),need=stageNeed(st,df),r=me/need;return{df,me,need,r,own:!!SAVE.clear[st.id],free:qkFree(st,df),left:qkLeft(),ok:r>=1&&!!SAVE.clear[st.id]}}

/* ---------- 結算：組一局假的副本丟進 endRun，獎勵、成就、任務、解鎖都走同一套 ---------- */
let QK_ON=false;
const _qkTel=tel;tel=function(ev,x){if(QK_ON)return;return _qkTel(ev,x)};
function qkSettle(st,df){const x=df.id==='n'?0:df.id==='h'?1:2,kills=Math.round((st.id==='c1'?200:285)*Math.pow(stageRooms(st,df)/RL.rooms,1.2)*[1,1.42,1.98][x]*rnd(.96,1.04)),b=baseStats();
  let w=0,g=0;for(const[k,c]of st.pool){const d=D.ENEMIES[k];w+=c;g+=c*(d.gold[0]+d.gold[1])/2}
  const gold=Math.round(kills*(g/w)*(1+Math.floor((stageLv(st)-1)*.3))*QK.loot),keep=SAVE.run;
  RUN={quick:true,stage:st,diff:df,nm:df.id==='m'?df.tier:0,lv:stageLv(st),total:stageRooms(st,df),cleared:stageRooms(st,df),roomN:stageRooms(st,df),base:b,st:b,hp:b.hp,maxHp:b.hp,hurt:9,kills,elites:2,time:0,rlv:1,perks:{},curses:[],picks:0,keys:[],gold,shards:Math.round(kills*.11*QK.loot),dust:0,crystals:0,chest:[],cq:[],acts:[],state:'won'};
  QK_ON=true;try{endRun(true)}finally{QK_ON=false;RUN=null;G.paused=false;SAVE.run=keep}
  track('kill',kills);track('room',stageRooms(st,df));track('elite',2);
  const share=q=>st.pool.reduce((n,[k,c])=>n+(q.k.includes(k)?c:0),0)/w;
  for(const q of activeQuests())if(!q.st||q.st===st.id){if(q.type==='kill'){const n=Math.round(kills*share(q))+([].concat(st.boss).some(k=>q.k.includes(k))?1:0);if(n)qAdd('kill',x=>x===q,n)}else if(q.type==='elite')qAdd('elite',x=>x===q,2)}
  return kills}
/* n：次數；climb：夢魘一路往上推到戰力不夠為止 */
function quickRun(st,n,climb){if(RUN)return;const a={lvl:SAVE.lvl,xp:SAVE.xp,nm:nmState().max},cur=['gold','shards','dust','crystals'],c0=cur.map(k=>SAVE[k]),had=new Set(SAVE.inv.map(i=>i.id)),r0=SAVE.runes.length,u0=(SAVE.unl||[]).length;let done=0,kills=0,first=null,last=null;
  while(done<(climb?40:n)){const I=qkInfo(st);if(!I.ok||(!I.free&&I.left<=0)||(climb&&!I.free))break;if(!I.free)SAVE.quick.n++;if(!first)first=I.df;last=I.df;kills+=qkSettle(st,I.df);done++;if(!climb&&I.free)break}
  if(!done){toast('現在無法快速通關');return}save();
  let xp=SAVE.xp-a.xp;for(let l=a.lvl;l<SAVE.lvl;l++)xp+=xpNeed(l);
  tel('quick',{ch:st.id,diff:last.id,nm:last.tier||0,n:done,climb:!!climb,xp,gold:SAVE.gold-c0[0],power:Math.round(gearScore(baseStats()))});if(typeof sfx==='function')sfx('lvl');
  const L=[],row=(ic,col,t,v)=>{const e=h('div',{cls:'loot'},svg(ic),h('span',null,t),v!=null?h('b',null,v):null);e.firstChild.style.color=col;L.push(e);return e};
  row('xp','#c38cff','帳號經驗','+'+xp);const N=[['gold','#e2b84d','金幣'],['shard','#bfe4ff','骨片'],['dust','#8fa8ff','符文粉塵'],['crystal','#5affe6','魂晶']];cur.forEach((k,i)=>{const v=SAVE[k]-c0[i];if(v>0)row(N[i][0],N[i][1],N[i][2],'+'+v)});
  if(SAVE.lvl>a.lvl)row('xp','#e2b84d',`等級提升至 ${SAVE.lvl}，獲得 ${SAVE.lvl-a.lvl} 天賦點`);
  if(nmState().max>a.nm)row('skull','#d86aff',`解鎖夢魘 ${nmState().max}`);
  if((SAVE.unl||[]).length>u0)row('lock','#8fe36a','解鎖了新內容');
  const gear=SAVE.inv.filter(i=>!had.has(i.id)),b=gearScore(baseStats()),D1=new Map(gear.map(g=>[g,gearDelta(g,b)]));gear.sort((x,y)=>D1.get(y).now-D1.get(x).now||y.r-x.r);
  for(const g of gear.slice(0,12)){const r=D.RARITY[g.r],e=row(gearIc(g),r.col,`${r.n} · ${g.n}`,'Lv'+g.lv),tg=deltaTag(D1.get(g));if(tg)e.lastChild.prepend(tg)}
  if(gear.length>12)row('sweep','#9a927e',`還有 ${gear.length-12} 件裝備放進背包`);
  for(const r of SAVE.runes.slice(r0))row('rune',D.RUNES[r.sys].col,runeName(r));
  const name=climb&&done>1?`${first.n} → ${last.n}`:last.n+(done>1?` ×${done}`:''),J=qkInfo(st),go=J.ok&&(J.free||J.left>0);
  showModal(h('div',{cls:'resHead'},h('small',null,'快速通關'),h('h2',null,st.name),h('p',{cls:'lkNote'},`${name} · 擊殺 ${kills}`)),h('div',{cls:'resLoot qkLoot'},...L),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:()=>{closeModal();regionModal(st.id)}}},'返回'),go?h('button',{type:'button',cls:'btn pri',on:{click:()=>quickRun(st,1)}},J.free?`挑戰 ${J.df.n}`:`再一次（剩 ${J.left}）`):h('button',{type:'button',cls:'btn pri',on:{click:closeModal}},'好')));
  renderHub()}

/* ---------- 出征卡：戰力對比 + 快速通關 ---------- */
const _qkCard=stageCardMain;
stageCardMain=function(st,re){const el=_qkCard(st,re);if(st.req&&!SAVE.clear[st.req])return el;
  const I=qkInfo(st),T1=qkTier(I.r),go=el.querySelector(':scope > .btn');if(!go)return el;
  const clr=el.querySelector('.clr');if(clr)clr.textContent='✓ '+(['m','x','h'].filter(d=>SAVE.clear[st.id+':'+d]).map(d=>D.DIFFS.find(y=>y.id===d).n)[0]||'普通')+'已通關';
  const box=h('div',{cls:'qkBox',style:'--qc:'+T1[2]},h('div',{cls:'qkCmp'},h('div',null,h('small',null,'你的戰力'),h('b',null,pw(I.me))),h('em',null,T1[1]),h('div',null,h('small',null,'快速通關需要'),h('b',null,pw(I.need)))),
    h('i',{cls:'qkBar'},h('i',{style:`width:${clamp(I.r*100,3,100)}%`})));
  const run=(n,c)=>()=>quickRun(st,n,c),act=I.ok&&(I.free||I.left>0);let note='';
  if(!I.own)note='親自通關一次普通後，戰力達標就能快速通關';else if(I.r<1)note=`戰力再提升 ${Math.ceil((1/I.r-1)*100)}% 就能快速通關`;else if(I.free)note=I.df.id==='m'&&SAVE.clear[st.id+':m']?'挑戰最高階，不扣每日次數':'首次通關，不扣每日次數';else note=I.left?`今日剩 ${I.left} / ${QK.daily} 次`:'今日次數用完，明天 0 點恢復';
  box.append(h('div',{cls:'qkNote'},note));el.insertBefore(box,go);
  if(I.own){const w=h('div',{cls:'row qkRow'},h('button',{type:'button',cls:'btn gold',disabled:!act,on:{click:run(1)}},'快速通關'));
    if(act&&!I.free&&I.left>1)w.append(h('button',{type:'button',cls:'btn gold qkN',on:{click:run(Math.min(5,I.left))}},'×'+Math.min(5,I.left)));
    if(act&&I.free&&I.df.id==='m'&&stageNeed(st,nmDiff(I.df.tier+1))<=I.me)w.append(h('button',{type:'button',cls:'btn gold qkN',on:{click:run(1,true)}},'一路推上去'));
    el.insertBefore(w,go)}
  return el};

/* ================= 出征頁：整頁地圖 ================= */
const qkPort=()=>innerWidth<innerHeight;
const _qkStages=renderStages;
renderStages=function(){_qkStages();const box=$('tabStage'),map=box.querySelector('.worldMap');box.classList.add('mapPg');if(!map)return;
  const seg=box.querySelector('.wldSeg'),res=box.querySelector('.resume'),idle=box.querySelector('.idle'),ref=res?res.nextSibling:box.firstChild;
  const tt=[...box.querySelectorAll('.tabTitle')].find(t=>t.textContent.includes('點地點'));if(tt)tt.remove();
  if(seg)box.insertBefore(seg,ref);box.insertBefore(map,seg?seg.nextSibling:ref);if(idle)map.after(idle)};
/* 地圖頁不顯示主角；其他分頁照舊 */
function qkHero(){const on=G.mode==='hub'&&!$('tabStage').hidden&&qkPort();if(typeof hubChar!=='undefined'&&hubChar)hubChar.root.visible=!on;if(PT.hubSh)PT.hubSh.visible=!on&&PT.on()}
const _qkHub=renderHub;renderHub=function(){_qkHub();qkHero()};
const _qkShow=showHubScene;showHubScene=function(on){_qkShow(on);if(on)qkHero()};
addEventListener('resize',()=>setTimeout(()=>{if(G.mode==='hub')qkHero()},120));
