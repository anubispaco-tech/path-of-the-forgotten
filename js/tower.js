/* 被遺忘者之路 · 無盡骨塔
 * 一段 = 10 層（data/rules.js 的 RULES.tower），第 k 段（0 起算）= 第 10k+1 ~ 10k+10 層
 * 主題依序輪替五章（墓窖→修道院→林地→銀霜→魔淵），每繞完一輪怪物再變強
 * 打倒段落首領後可選「繼續攀登」（保留技能、等級、生命）或「帶著收穫離開」
 * 段落獎勵在打倒首領時就存進 RUN.tw.bank，之後倒下也不會失去
 * 存檔：SAVE.tower = { best: 已通過的最高層（10 的倍數）, top: 到達過的最高層 }
 * 段落 id：'tw0'、'tw1'…（SAVE.clear['tw3'] = 第 31–40 層通關次數） */
'use strict';
const TW=D.RULES.tower;
function twState(){if(!SAVE.tower)SAVE.tower={best:0,top:0};return SAVE.tower}
function twMain(){return D.STAGES.filter(s=>s.type==='main'&&!s.cont)}
function twLv(k){return Math.round(TW.lvBase+TW.lvPer*k)}
// 可選的最高出發段：已通過的段，或依主線進度（通關第 N 章 → 可從第 N 段出發）
function twMaxSeg(){const m=twMain().filter(s=>SAVE.clear[s.id]).length;return Math.max(Math.floor(twState().best/TW.floors),m-1)}
function twCycle(k){return Math.floor(k/twMain().length)}
// 第 k 段的「副本」：借用對應章節的場景、怪池、菁英與首領
function towerStage(k){const src=twMain()[k%twMain().length],lv=twLv(k),f0=k*TW.floors+1;
  return{id:'tw'+k,type:'tower',seg:k,src:src.id,ch:'無盡骨塔',name:`第 ${f0}–${f0+TW.floors-1} 層 · ${src.name}`,theme:src.theme,lv,
    pool:(src.pool||[]).concat(src.late||[]),late:[],elite:src.elite,boss:src.boss,
    reward:{xp:Math.round(12*Math.pow(lv,1.6)),gold:40+lv*25,shards:3+lv,dust:lv,gear:1},
    first:{crystals:30+k*10,gear:1}}}
function towerDiff(k){const c=twCycle(k);
  return{id:'tw',n:c?`第 ${c+1} 輪`:'骨塔',hp:1,dmg:1,loot:1,affix:Math.min(.6,.15+.1*c),count:1+.1*c,spd:Math.min(1.2,1+.03*c),heal:.85,waveP:.6,col:'#c9a86a',mythic:c>=2}}
// startRun / 續玩卡片共用：段落 id 轉成副本
function stageFind(id){if(/^tw\d+$/.test(id))return towerStage(+id.slice(2));return D.STAGES.find(s=>s.id===id)}
// 骨塔怪物倍率：每層複利 × 塔之重壓（取代一般副本的等級與房號成長）
function twPress(){return 1+TW.press*((RUN.tw&&RUN.tw.segs)||0)}
function twScale(d,summoned){const f=twFloor(),L=TW.lvBase-1,p=twPress();
  return{hpM:(d.boss?1+L*.25:(1+L*.3)*(summoned?.6:1))*Math.pow(TW.gHp,f-1)*p,dmM:(1+L*.24)*Math.pow(TW.gDmg,f-1)*p}}
function twFloor(n){return RUN.stage.seg*TW.floors+(n==null?RUN.roomN:n)}

/* ---------- 局內：打倒段落首領 ---------- */
function towerSegClear(){const st=RUN.stage,k=st.seg,T=twState(),key='tw'+k,first=!SAVE.clear[key],top=(k+1)*TW.floors,B=RUN.tw.bank,rw=st.reward;
  SAVE.clear[key]=(SAVE.clear[key]||0)+1;if(top>T.best)T.best=top;if(top>T.top)T.top=top;
  B.xp+=rw.xp*(first?1.5:1);B.gold+=rw.gold;B.shards+=rw.shards;B.dust+=rw.dust;
  const n=rw.gear+(first?st.first.gear:0);for(let i=0;i<n;i++)B.gear.push(genGear(st.lv+ri(0,2),null,first&&i===0?2:null,{diff:RUN.diff}));
  if(first)B.crystals+=st.first.crystals;RUN.tw.segs++;save();snapRun();
  tel('tower',{seg:k,floor:top,first,rlv:RUN.rlv,hp:telHp(),t:Math.round(RUN.time)});
  banner(`第 ${top} 層`,first?'首次登頂！獎勵已存入':'守塔首領倒下','#e2b84d');once(P.c,'Cheer');
  // 先讓還沒選的升級三選一處理完，再問要不要繼續
  const ask=()=>{if(!RUN||RUN.ended)return;if(RUN.choosing||RUN.cq.length){processQueue();later(.4,ask);return}RUN.state='won';towerAsk(first)};later(1.6,ask)}
function towerAsk(first){const st=RUN.stage,B=RUN.tw.bank,next=towerStage(st.seg+1),src=stageFind(next.src);
  openChoice(`第 ${(st.seg+1)*TW.floors} 層 · 已存入獎勵`,'繼續攀登？');
  const sum=`已存入：帳號經驗 ${Math.round(B.xp)}、金幣 ${B.gold}、骨片 ${B.shards}`+(B.crystals?`、魂晶 ${B.crystals}`:'')+(B.gear.length?`、裝備 ${B.gear.length} 件`:'');
  $('perkCards').append(
    h('button',{type:'button',cls:'pc',style:'--pc:#e2b84d',on:{click:()=>{closeChoice();towerNext()}}},h('div',{cls:'ic'},svg('xp')),h('b',null,'繼續攀登'),
      h('span',null,`前往第 ${next.seg*TW.floors+1}–${(next.seg+1)*TW.floors} 層（${src.name} · 怪物 Lv ${next.lv}）。保留技能與等級，回復 ${Math.round(TW.heal*100)}% 生命。塔之重壓：怪物再強 ${Math.round(TW.press*100)}%（目前 ×${(1+TW.press*(RUN.tw.segs+1)).toFixed(2)}）。`),h('span',{cls:'ex'},'倒下也會保留已存入的獎勵')),
    h('button',{type:'button',cls:'pc',style:'--pc:#93d95e',on:{click:()=>{closeChoice();RUN.state='won';later(.3,()=>endRun(true))}}},h('div',{cls:'ic'},svg('gold')),h('b',null,'帶著收穫離開'),h('span',null,sum)));
  G.paused=true}
function towerNext(){const k=RUN.stage.seg+1,st=towerStage(k);RUN.state='trans';
  fadeTo(true).then(()=>ensureAssets(stageAssets(st),(d,n)=>{$('fadeTxt').textContent=`載入素材 ${d} / ${n}`})).then(()=>{$('fadeTxt').textContent='';if(!RUN||RUN.ended)return;
    RUN.stage=st;RUN.diff=towerDiff(k);RUN.lv=st.lv;towerEvents();healP(Math.round(RUN.maxHp*TW.heal),true);towerHud();enterRoom(1)})}
function towerEvents(){const R=seeded(RUN.seed^(RUN.stage.seg*0x9e3));RUN.ev={};for(const n of TW.event)RUN.ev[n]=wpick(D.EVENTS.map(x=>[x.id,x.w]),R)}
function towerHud(){$('hudStage').textContent='無盡骨塔 · '+RUN.stage.name.split(' · ')[1]+(RUN.tw&&RUN.tw.segs?' · 重壓 ×'+twPress().toFixed(2):'');$('hudStage').style.color='#e2b84d'}

/* ---------- 地圖卡片 ---------- */
let twSel=null;
function towerCard(re){const T=twState(),lock=!SAVE.clear.c1,maxSeg=twMaxSeg(),c=D.THEMES.crypt.card;
  if(twSel==null||twSel>maxSeg)twSel=maxSeg;const st=towerStage(twSel),src=stageFind(st.src),first=!SAVE.clear['tw'+twSel];
  const segs=[];for(let i=0;i<=maxSeg;i++)segs.push(i);
  return h('div',{cls:'stg tower'+(lock?' lock':''),style:`--c1:${c[0]};--c2:${c[1]};--acc:#e2b84d`},
    h('div',{cls:'ch'},`無盡挑戰 · 最高 ${T.best} 層`+(T.top>T.best?`（到過 ${T.top} 層）`:'')),h('h4',null,'無盡骨塔'),
    h('p',null,lock?'需要先通關「灰燼墓窖」':'每 10 層一位守塔首領。打倒後可以繼續往上（保留技能），或帶著獎勵離開。倒下也保留已經存入的獎勵。'),
    lock?null:h('div',{cls:'twSegs'},h('small',null,'從哪一層出發'),h('div',{cls:'seg'},...segs.map(i=>h('button',{type:'button',cls:i===twSel?'on':'',on:{click:()=>{twSel=i;re()}}},`${i*TW.floors+1}F`)))),
    lock?null:h('div',{cls:'meta'},h('span',null,src.name),h('span',null,'怪物 Lv ',h('b',null,st.lv)),twCycle(twSel)?h('span',{style:'color:#ffa53a'},towerDiff(twSel).n):null,
      first?h('span',{style:'color:#5affe6'},'首次登頂 魂晶 +'+st.first.crystals):h('span',null,'已通過')),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn '+(lock?'':'pri'),disabled:lock,on:{click:()=>dropThen(()=>{closeModal();startRun('tw'+twSel)})}},lock?'鎖定':`挑戰第 ${twSel*TW.floors+1} 層`)))}
