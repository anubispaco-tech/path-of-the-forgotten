/* 被遺忘者之路 · 骨塔快速通關（v1.53.0）
 * 起因：高樓層和夢魘高階一樣「不難，就是久」，骨塔原本不支援快速通關
 * twNeed(k)：第 k 段的建議戰力，算法和 js/quick.js 的 stageNeed 一樣（第 7 層小怪與第 10 層首領），係數 RULES.tower.qc 由自動玩家校準
 * 一路往上：把還沒拿過獎勵、戰力夠的段落一次領完，不扣次數；已通過的段落可重複刷，和主線共用每日次數
 * 條件：要親自打倒過一次守塔首領 */
'use strict';
function twNeed(k){const old=RUN,st=towerStage(k),df=towerDiff(k),a=nmAvg(st);try{RUN={stage:st,lv:st.lv,roomN:7,total:TW.floors,diff:df,tw:{segs:0}};const m=enemyScale({}),hp=a.hp*m.hpM*df.count,dm=a.dm*m.dmM*Math.sqrt(df.count);RUN.roomN=TW.floors;const b=enemyScale({boss:true});return TW.qc*Math.sqrt(hp*a.bh*b.hpM)*Math.sqrt(Math.sqrt(dm*a.bd*b.dmM))}finally{RUN=old}}
const twOwn=()=>twState().best>0,twDone=k=>!!SAVE.clear['tw'+k];
/* 可以一次領的段落：從最低的未通過段往上，遇到戰力不夠就停 */
function twTodo(me){const L=[];for(let k=0;k<200&&L.length<40;k++){if(twDone(k))continue;if(twNeed(k)>me)break;L.push(k)}return L}
function twSettle(k){const st=towerStage(k),df=towerDiff(k),rw=st.reward,first=!twDone(k),b=baseStats(),T=twState(),top=(k+1)*TW.floors,kills=Math.round(105*df.count*rnd(.95,1.05)),keep=SAVE.run;let w=0,g=0;for(const[q,c]of st.pool){const d=D.ENEMIES[q];w+=c;g+=c*(d.gold[0]+d.gold[1])/2}
  const B={xp:rw.xp*(first?1.5:1),gold:rw.gold,shards:rw.shards,dust:rw.dust,crystals:first?st.first.crystals:0,gear:[]};
  SAVE.clear['tw'+k]=(SAVE.clear['tw'+k]||0)+1;if(top>T.best)T.best=top;if(top>T.top)T.top=top;
  RUN={quick:true,stage:st,diff:df,nm:0,lv:st.lv,total:TW.floors,cleared:TW.floors,roomN:TW.floors,base:b,st:b,hp:b.hp,maxHp:b.hp,hurt:9,kills,elites:1,time:0,rlv:1,perks:{},curses:[],picks:0,keys:[],gold:Math.round(kills*(g/w)*(1+Math.floor((st.lv-1)*.3))*QK.loot),shards:Math.round(kills*.11*QK.loot),dust:0,crystals:0,chest:[],cq:[],acts:[],state:'won',tw:{segs:1,bank:B}};
  const n=rw.gear+(first?st.first.gear:0);for(let i=0;i<n;i++)B.gear.push(genGear(st.lv+ri(0,2),null,first&&i===0?2:null,{diff:df}));
  QK_ON=true;try{endRun(true)}finally{QK_ON=false;RUN=null;G.paused=false;SAVE.run=keep}
  track('kill',kills);track('room',TW.floors);track('elite',1);return kills}
function twQuick(list,again){if(RUN||!list.length)return;const lv=SAVE.lvl,xp0=SAVE.xp,cur=['gold','shards','dust','crystals'],c0=cur.map(k=>SAVE[k]),had=new Set(SAVE.inv.map(i=>i.id));let kills=0;for(const k of list)kills+=twSettle(k);save();
  let xp=SAVE.xp-xp0;for(let l=lv;l<SAVE.lvl;l++)xp+=xpNeed(l);const a=list[0]*TW.floors+1,z=(list[list.length-1]+1)*TW.floors;
  tel('quick',{ch:'tower',diff:'tw',n:list.length,floor:z,climb:!again,xp,gold:SAVE.gold-c0[0],power:Math.round(gearScore(baseStats()))});if(typeof sfx==='function')sfx('lvl');
  const L=[],row=(ic,col,t,v)=>{const e=h('div',{cls:'loot'},svg(ic),h('span',null,t),v!=null?h('b',null,v):null);e.firstChild.style.color=col;L.push(e)};row('xp','#c38cff','帳號經驗','+'+xp);
  const N=[['gold','#e2b84d','金幣'],['shard','#bfe4ff','骨片'],['dust','#8fa8ff','符文粉塵'],['crystal','#5affe6','魂晶']];cur.forEach((k,i)=>{const v=SAVE[k]-c0[i];if(v>0)row(N[i][0],N[i][1],N[i][2],'+'+v)});if(SAVE.lvl>lv)row('xp','#e2b84d',`等級提升至 ${SAVE.lvl}，獲得 ${SAVE.lvl-lv} 天賦點`);
  const gear=SAVE.inv.filter(i=>!had.has(i.id)),b=gearScore(baseStats()),D1=new Map(gear.map(g=>[g,gearDelta(g,b)]));gear.sort((x,y)=>D1.get(y).now-D1.get(x).now||y.r-x.r);{const g=lootGrid(gear,[],b);if(g)L.push(g)}
  const go=again&&qkLeft()>0;showModal(h('div',{cls:'resHead'},h('h2',null,'無盡骨塔'),h('p',{cls:'lkNote'},`第 ${a}–${z} 層，擊殺 ${kills}`)),h('div',{cls:'resLoot qkLoot'},...L),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:()=>{closeModal();regionModal('tw')}}},'返回'),go?h('button',{type:'button',cls:'btn pri',on:{click:()=>{SAVE.quick.n++;twQuick(list,1)}}},`再刷，剩 ${qkLeft()}`):h('button',{type:'button',cls:'btn pri',on:{click:closeModal}},'好')));renderHub()}
/* 卡片：戰力對比、一路往上、重刷這一段 */
{const f=towerCard;towerCard=function(re){const el=f(re);if(!SAVE.clear.c1)return el;const go=[...el.querySelectorAll('.row')].pop();if(!go)return el;
  const me=gearScore(baseStats()),k=twSel,need=twNeed(k),r=me/need,T1=qkTier(r),own=twOwn(),todo=own?twTodo(me):[],done=twDone(k),left=qkLeft(),again=own&&done&&r>=1&&left>0;
  const note=!own?'親自打倒一次守塔首領後，戰力夠的樓層就能快速通關':todo.length?`戰力夠拿到第 ${(todo[todo.length-1]+1)*TW.floors} 層，首次獎勵不扣每日次數`:r<1?`這一段戰力再提升 ${Math.ceil((1/r-1)*100)}% 就能快速通關`:done?left?`重刷今日剩 ${left} / ${QK.daily} 次，和主線共用`:'今日次數用完，明天 0 點恢復':'';
  const box=h('div',{cls:'qkBox',style:'--qc:'+T1[2]},h('div',{cls:'qkCmp'},h('div',null,h('small',null,'你的戰力'),h('b',null,pw(me))),h('em',null,T1[1]),h('div',null,h('small',null,'這一段需要'),h('b',null,pw(need)))),h('i',{cls:'qkBar'},h('i',{style:`width:${clamp(r*100,3,100)}%`})),h('div',{cls:'qkNote'},note));go.before(box);
  if(own){const w=h('div',{cls:'row qkRow'},h('button',{type:'button',cls:'btn gold',disabled:!todo.length,on:{click:()=>twQuick(todo)}},todo.length?`一路攀登 ${todo.length*TW.floors} 層`:'一路攀登'));if(done)w.append(h('button',{type:'button',cls:'btn gold qkN',disabled:!again,on:{click:()=>{if(qkLeft()<=0)return;SAVE.quick.n++;twQuick([k],1)}}},'重刷這段'));go.before(w)}
  return el}}
