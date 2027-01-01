/* 被遺忘者之路 · 夢魘難度（v1.3.0）與骨塔起步技能
 * 夢魘：地獄之後的可疊階難度。階數全章節共用（SAVE.nm={max,sel}），打贏解鎖下一階，受傷少可以一次跳 2–3 階
 *   怪物強度不看章節等級，每一章同一階一樣難（以第七章怪物為基準換算）；參數在 RULES.nightmare
 * 骨塔起步：從高樓層出發時先送幾個三選一，補足沒有從下面爬上來的技能；參數在 RULES.tower.head */
'use strict';
const NM=D.RULES.nightmare;
function nmState(){if(!SAVE.nm)SAVE.nm={max:1,sel:1};SAVE.nm.sel=clamp(SAVE.nm.sel||1,1,SAVE.nm.max);return SAVE.nm}
/* 第 soft.from 階以後：血量長得慢、傷害長得快，難在躲，不是磨血（v1.51.0，Yomi：「打起來不難，就是久」） */
const nmG=(t,a,b)=>{const S=NM.soft,f=S?S.from:1e9;return Math.pow(a,Math.min(t,f)-1)*Math.pow(b,Math.max(0,t-f))};
function nmHp(t){return NM.hp*nmG(t,NM.gHp,NM.soft&&NM.soft.gHp)}
function nmDmg(t){return NM.dmg*nmG(t,NM.gDmg,NM.soft&&NM.soft.gDmg)}
function nmLoot(t){return+Math.min(NM.lootMax,2.4+NM.loot*t).toFixed(1)}
function nmGear(t){return Math.round(NM.gear+NM.gearPer*t)}
function nmDiff(t){return Object.assign({},D.DIFFS.find(d=>d.id==='m'),{n:'夢魘 '+t,loot:nmLoot(t),gearLv:nmGear(t),tier:t})}
/* 各章怪物基礎值不同，換算成同一基準 */
function nmAvg(st){let w=0,hp=0,dm=0;for(const[k,c]of st.pool){const d=D.ENEMIES[k];w+=c;hp+=c*d.hp/(d.cost||1);dm+=c*d.dmg}const B=[].concat(st.boss).map(k=>D.ENEMIES[k]);
  return{hp:hp/w,dm:dm/w,bh:B.reduce((s,d)=>s+d.hp,0),bd:B.reduce((s,d)=>s+d.dmg,0)/B.length}}
function nmNorm(st){if(st._nm)return st._nm;const a=nmAvg(st),r=nmAvg(D.STAGES.find(s=>s.id==='c7'));return st._nm={hp:r.hp/a.hp,dm:r.dm/a.dm,bh:r.bh/a.bh,bd:r.bd/a.bd}}
/* 換算成骨塔樓層，讓玩家有參考 */
function nmFloor(t){const M=twMain().map(nmAvg),avg=M.reduce((s,a)=>s+a.hp,0)/M.length,ref=nmAvg(D.STAGES.find(s=>s.id==='c7')).hp;
  return Math.max(1,Math.round(1+Math.log((1+(NM.lv-1)*.3)*1.72*nmHp(t)*ref/((1+(TW.lvBase-1)*.3)*avg))/Math.log(TW.gHp)))}
const _nmScale=enemyScale;
enemyScale=function(d,sm){if(!RUN.nm||RUN.stage.type!=='main')return _nmScale(d,sm);const N=nmNorm(RUN.stage),L=NM.lv-1,i=RUN.roomN,R=D.RULES,k=(i-1)/(RUN.total-1),rh=lerp(NM.rampHp[0],NM.rampHp[1],k),rd=lerp(NM.rampDmg[0],NM.rampDmg[1],k);
  return d.boss?{hpM:(1+L*.25)*N.bh*nmHp(RUN.nm)*rh,dmM:(1+L*.24)*N.bd*nmDmg(RUN.nm)*rd}
    :{hpM:(1+L*.3)*(1+(i-1)*R.roomHp)*(sm?.6:1)*N.hp*nmHp(RUN.nm)*rh,dmM:(1+L*.24)*(1+(i-1)*R.roomDmg)*N.dm*nmDmg(RUN.nm)*rd}};

const _nmBegin=beginRun;
beginRun=function(st,o){const snap=o&&o.resume,nm=st.type==='main'&&(snap?snap.diff==='m':o&&o.diff==='m'),t=nm?(snap&&snap.nm)||nmState().sel:0,r=_nmBegin(st,o);if(!RUN)return r;
  RUN.hurt=(snap&&snap.hurt)||0;
  if(nm){RUN.nm=t;RUN.diff=nmDiff(t);$('hudStage').textContent=st.ch+'　'+st.name+'　夢魘 '+t}
  const n=headPicks(st);if(n&&(!snap||(snap.roomN===1&&!snap.picks&&!(snap.tw&&snap.tw.segs)))){RUN.head=n;for(let i=0;i<n;i++)RUN.cq.unshift('head')}
  if(nm)snapRun();return r};
const _nmSnap=snapRun;
snapRun=function(){_nmSnap();if(RUN&&SAVE.run&&!RUN.ended&&(RUN.nm||RUN.hurt)){SAVE.run.nm=RUN.nm;SAVE.run.hurt=RUN.hurt;save()}};
const _nmHurt=hurtP;
hurtP=function(d,s,dot){const a=RUN&&RUN.hp;_nmHurt(d,s,dot);if(RUN&&RUN.hp<a)RUN.hurt=(RUN.hurt||0)+(a-RUN.hp)/RUN.maxHp};
const _nmEnd=endRun;
endRun=function(win){const go=RUN&&!RUN.ended&&RUN.nm&&win,t=RUN&&RUN.nm,hurt=RUN&&RUN.hurt||0;let up=0;
  if(go){const S=nmState();if(t>=S.max){up=hurt<NM.skip[0]?3:hurt<NM.skip[1]?2:1;S.max=t+up;S.sel=S.max}}
  _nmEnd(win);
  if(go&&up){const e=h('div',{cls:'loot lvup',style:'animation-delay:.5s'},svg('skull'),h('span',null,`解鎖夢魘 ${t+up}`+(up>1?`（受傷很少，直接跳 ${up} 階）`:'')));e.firstChild.style.color='#d86aff';$('resLoot').append(e)}};

/* 出征卡：階數選擇列 */
const _nmCard=stageCardMain;
stageCardMain=function(st,re){re=re||renderStages;const el=_nmCard(st,re);if(st.req&&!SAVE.clear[st.req])return el;
  if(SAVE.clear[st.id+':m']){const c=el.querySelector('.clr');if(c)c.textContent+='　夢魘'}
  if((SAVE.diffSel||{})[st.id]!=='m'||!SAVE.clear[st.id+':x'])return el;
  const S=nmState(),t=S.sel,set=v=>{S.sel=clamp(v,1,S.max);save();re()},b=(tx,v,off,lab)=>h('button',{type:'button',cls:'btn sm ghost',disabled:off,'aria-label':lab,on:{click:()=>set(v)}},tx),nt=el.querySelector('.dnote');
  const row=h('div',{cls:'nmRow'},b('−',t-1,t<=1,'降低一階'),h('b',null,'夢魘 '+t,h('small',null,`最高 ${S.max}`)),b('+',t+1,t>=S.max,'提高一階'),b('最高',S.max,t>=S.max,'選最高階'));
  if(nt){nt.replaceChildren(`怪物強度約等於骨塔 ${nmFloor(t)} 層；獎勵 ×${nmLoot(t)}，裝備約 Lv ${nmGear(t)}，可能掉落神話`);nt.before(row)}
  return el};

/* 遙測：每間房的平均幀率（每秒畫面數）、夢魘階數、本命天賦，之後調效能與平衡用 */
const FPS={n:0,t:0};
(()=>{let last=0;const f=t=>{requestAnimationFrame(f);const d=t-last;last=t;if(G.mode==='run'&&RUN&&!G.paused&&d<500){FPS.n++;FPS.t+=d}};requestAnimationFrame(f)})();
const _nmTel=tel;
tel=function(ev,x){if(RUN&&x){if(ev==='room'){if(FPS.t>1500)x.fps=Math.round(FPS.n/FPS.t*1000);FPS.n=FPS.t=0}if(RUN.nm)x.nm=RUN.nm;if(ev==='run_end'){x.key=(RUN.keys||[]).join(' ');x.hurt=+(RUN.hurt||0).toFixed(2)}}return _nmTel(ev,x)};

/* ================= 骨塔起步技能 ================= */
function headPicks(st){const H=D.RULES.tower.head;return st.type==='tower'&&H?clamp(Math.round((st.seg-H.from)*H.per),0,H.max):0}
const _nmQueue=processQueue;
processQueue=function(){if(RUN&&RUN.cq[0]==='head'&&!RUN.ended&&!RUN.choosing&&RUN.state!=='dead'&&$('pause').hidden){RUN.cq.shift();const left=RUN.cq.filter(k=>k==='head').length;
    showChoice({kind:'lv',sub:`攀登者的遺產，還有 ${left+1} 個`,title:'選擇起步技能'});
    if(RUN.choosing)$('perkFoot').append(h('button',{type:'button',cls:'btn ghost',on:{click:headAuto}},`剩下 ${left+1} 個自動選`));return}
  return _nmQueue()};
function headAuto(){const n=1+RUN.cq.filter(k=>k==='head').length;RUN.cq=RUN.cq.filter(k=>k!=='head');
  for(let i=0;i<n;i++){const L=rollPerks(3,{title:1}).filter(p=>p.id!=='heal');L.sort((a,b)=>(b.evo?9:RAR_ORDER[b.rar])-(a.evo?9:RAR_ORDER[a.rar])||perk(b.id)-perk(a.id));if(L[0])applyPerk(L[0].id)}
  closeChoice();toast(`獲得 ${n} 個起步技能`)}
const _nmShow=showChoice;
showChoice=function(o){const re=RUN.choosing&&o.title==='選擇起步技能';_nmShow(o);if(re){const left=RUN.cq.filter(k=>k==='head').length;$('perkFoot').append(h('button',{type:'button',cls:'btn ghost',on:{click:headAuto}},`剩下 ${left+1} 個自動選`))}};
const _nmTower=towerCard;
towerCard=function(re){const el=_nmTower(re),n=SAVE.clear.c1?headPicks({type:'tower',seg:twSel}):0,m=el.querySelector('.meta');if(n&&m)m.append(h('span',{style:'color:#9dff6a'},`起步技能 ×${n}`));setTimeout(()=>{const b=el.querySelector('.twSegs .on'),w=b&&b.parentNode;if(w)w.scrollTop=b.offsetTop-w.offsetTop-30},0);return el};
