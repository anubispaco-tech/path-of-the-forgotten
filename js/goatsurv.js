/* 被遺忘者之路 · 羊魔牧場「生存挑戰」與羊年天梯（v1.54.0）
 * 起因：Yomi 打完羊王還想繼續，希望有生存挑戰和排行榜
 * 打倒羊王的獎勵先發，再選要不要留下來；同一身技能接著打，每 GS.sec 秒一輪，越後面越兇，倒下才結束
 * 天梯沿用 en_end 與 board 後台：sch 固定 'desertgoat'（前綴 desert 讓它和沙漠共用 20 個名額，不必重新部署），tr＝撐過秒數、t＝生存擊殺、room＝輪數
 * 調難度看 GS；測試 tools/sim/goat_surv.py */
'use strict';
const GS={sec:30,xp:.3,wave:n=>16+n*1.6,                            // 怪物強度對應的波數
  dmg:n=>1+.1*n+.012*n*n,                                     // 每輪傷害再加
  plan:[['run'],['fire'],['king'],['rage'],['run','fire'],['king','rage']],  // 前六輪固定，之後抽兩種，每三輪有羊王
  n:{run:'萬羊奔騰',fire:'爆竹雨',king:'羊王回頭',rage:'羊群發狂'},tip:{run:'離開紅線',fire:'別停下來',king:'牠又站起來了',rage:'羊跑得更快'},
  rank:[[60,'木角','#c99a6a'],[120,'銅角','#e0935a'],[210,'銀角','#d5dce6'],[330,'金角','#ffd86a'],[480,'黑曜角','#bd97ff'],[660,'羊王','#ff7a5a']],cry:4,ID:'desertgoat'};
const gsOn=()=>!!(EN&&EN.gt&&EN.gt.sv),gsRec=()=>{const B=gtRec();return B.sv||(B.sv={n:0,t:0,k:0,m:0})},gsRk=t=>{let m=0;while(m<GS.rank.length&&t>=GS.rank[m][0])m++;return m};

/* ================= 1. 開始、每輪 ================= */
function gsStart(){const S=EN.gt;S.sv={t:0,n:0,ev:[],a:0,b:0,m:0,k0:EN.kills,h0:EN.hurtN||0};S.got=[];S.cry=0;S.H.length=0;S.run.length=0;EN.en=EN.en.filter(e=>e.st!=='dead');EN.cont=true;EN.bossW=false;EN.bossDone=true;EN.boss=null;EN.eb.length=0;clearTels();EN.hp=EN.max;EN.spawnT=.4;EN.state='fight';enBossBar();enHide();EN.inv=1.5;gsRound()}
function gsRound(){const V=EN.gt.sv,n=++V.n,X=['run','fire','rage'];EN.wave=Math.round(GS.wave(n));let e=GS.plan[n-1];if(!e){const a=pick(X);e=n%3===0?['king',a]:[a,pick(X.filter(q=>q!==a))]}V.ev=e;V.a=1.6;V.b=2.4;
  banner('第 '+n+' 輪',e.map(k=>GS.n[k]).join('＋')+(e.length<2?'，'+GS.tip[e[0]]:''),'#ff7a5a');gtBaa(.6,.6);
  if(n>1)EN.hp=Math.min(EN.max,EN.hp+EN.max*.06);if(e.includes('king'))enLater(1.5,()=>{if(gsOn()&&EN.state==='fight'&&!EN.boss){EN.lastB=null;enBoss(Math.min(1.1,.34+n*.045))}});if(n%3===1&&n>1)enLater(4,()=>gsOn()&&EN.state==='fight'&&enGoblin());if(n%2===0)enChest()}
/* 一排羊衝過去：場地的招，不需要羊王在場 */
function gsLane(D){const a=rnd(0,TAU),s=Math.sin(a),c=Math.cos(a),W=2.5,L=VW>VH&&Math.abs(s)>.5?17:13,m=Math.min(4,2+(EN.gt.sv.n>6)+(EN.gt.sv.n>11)),o0=ri(-m+1,0);gtBaa(.7,.5);
  for(let i=0;i<m;i++){const o=(o0+i)*W,x=P.x+c*o-s*L,z=P.z-s*o-c*L;tele('line',x,z,{a,w:W*.84,len:L*2,col:'#ff4a32'},1.15,()=>{if(!gtOn()||EN.state!=='fight')return;for(let j=0;j<3;j++)EN.gt.run.push({x:x-s*(1+j*2.3),z:z-c*(1+j*2.3),s,c,t:0,id:j?'goatman':'goatram',D,ph:Math.random()*4})})}}
function gsTick(dt){const V=EN.gt.sv,n=V.n,D0=12*enDK(EN.wave);V.t+=dt;if(V.t>=n*GS.sec)return gsRound();
  const m=gsRk(V.t);if(m>V.m){V.m=m;const r=GS.rank[m-1];toast('天梯段位：'+r[1]);floatTxt(P.x,3.4,P.z,r[1],r[2],'big');sfx('lvl')}
  for(const H of EN.gt.H)if((H.age=(H.age||0)+dt)>1.1)gtWake(H);if(V.ev.includes('rage'))for(const e of EN.en)if(!e.boss&&!e.gz)e.hs=Math.max(e.hs||0,.3);
  if(V.ev.includes('run')&&(V.a-=dt)<=0){V.a=Math.max(3.4,6-n*.2);gsLane(D0)}
  if(V.ev.includes('fire')&&(V.b-=dt)<=0){V.b=Math.max(.5,1.05-n*.045);const x=P.x+(EN.mvx||0)*.55+rnd(-2.6,2.6),z=P.z+(EN.mvz||0)*.55+rnd(-2.6,2.6);enCirc(x,z,1.5,.95,D0*.9,'goatkid',{fx:'boom',fn:()=>{for(const c of['#ff3a2a','#ffd04a'])emit(x,.5,z,c,6,5,.6,{up:5,gr:8});sfx('boom')}})}}
{const f=enStats;enStats=function(){f();if(gsOn())EN.xpK*=GS.xp}}   // 升級放慢，少被選卡打斷
{const f=enHurt;enHurt=function(v,by){return f(gsOn()?v*GS.dmg(EN.gt.sv.n):v,by)}}
{const f=enHudUpd;enHudUpd=function(){f();if(!gsOn())return;const V=EN.gt.sv;$('enSub').textContent='第 '+V.n+' 輪　'+V.ev.map(k=>GS.n[k]).join('＋');$('enWv').textContent='生存 '+dgMs(V.t)}}
{const f=enPause;enPause=function(){f();if(!gsOn())return;const o=$('enCh');if(o.hidden)return;const n=o.querySelector('.saveNote'),w=o.querySelector('.wLink');if(n)n.textContent='羊王的獎勵已經收好。現在離開，就以目前的時間結算。';if(w)w.textContent='結束生存並結算'}}

/* ================= 2. 結算 ================= */
function gsEnd(){const S=EN.gt,V=S.sv,R=gsRec(),B=gtRec(),t=Math.floor(V.t),k=EN.kills-V.k0,rec=t>R.t||t===R.t&&k>R.k,old=R.t;R.n++;if(rec){R.t=t;R.k=k}while(R.m<gsRk(t)){R.m++;S.cry+=GS.cry*R.m}gtKills(k);SAVE.crystals+=S.cry;save();
  tel('en_end',{ch:'goat',room:V.n,win:false,cont:true,tr:t,t:k,sch:GS.ID,sc:EN.sch||'',cls:EN.cls,rlv:EN.lvl,by:EN.by||'',hurt:+(((EN.hurtN||0)-V.h0)/EN.max).toFixed(2),ev:V.ev.join(' ')});telFlush();
  once(EN.hero,'Death_A',2);sfx('elite');EN.eb.length=0;clearTels();if(typeof uiEnd==='function')uiEnd(rec);if(typeof cbTick==='function')cbTick(1);setTimeout(()=>{if(EN)gsResult(t,k,rec&&old>0)},1300)}
const gsNx=t=>{const q=GS.rank[gsRk(t)];return q?`撐到 ${dgMs(q[0])} 升上${q[1]}`:'已經是最高段位'};
function gsResult(t,k,rec){const S=EN.gt,V=S.sv,cls=EN.cls,R=gsRec(),m=gsRk(t),bd=h('div');G.paused=true;
  enShow(m?GS.rank[m-1][1]+'段位':'生存挑戰','撐過 '+dgMs(t),[h('div',{cls:'sheet enP gsR'},h('div',{cls:'enSt'},...[['輪數',V.n],['擊殺',k],['等級',EN.lvl],['魂晶','+'+S.cry]].map(([a,b])=>h('div',null,h('b',null,b),h('small',null,a)))),
    S.got.length?h('div',{cls:'gtGot'},...S.got.map(q=>gtPic(q,1))):null,S.got.length?h('p',{cls:'enNote gd'},'新造型已收進外觀頁的「幻化」'):null,
    h('p',{cls:'enNote'},`最佳 ${dgMs(R.t)}，${gsNx(R.t)}`),bd,
    h('div',{cls:'row'},gtOpen()?h('button',{type:'button',cls:'btn gold',on:{click:()=>{enClean();gtStart(cls)}}},'再刷一場'):null,h('button',{type:'button',cls:'btn pri',on:{click:()=>{$('enCh').hidden=true;enLeave()}}},'返回營地')))]);
  if(rec&&typeof drStamp==='function'&&drOn())setTimeout(()=>drStamp($('enCh').querySelector('.sheet'),'新紀錄'),500);gsBoard(bd,5)}

/* ================= 3. 天梯 ================= */
/* 自己剛打完的成績先放進去，不用等後台更新；前幾名之外也看得到自己 */
function gsBoard(at,top){const me=telPid().slice(-6),show=()=>{if(!at.isConnected)return;const R=gsRec(),L=(BD||[]).filter(r=>r.sch===GS.ID).map(r=>({id:r.id,name:r.name,s:r.tr,k:r.t})),i=L.findIndex(r=>r.id===me);if(R.t&&(i<0||R.t>=L[i].s)){if(i>=0)L.splice(i,1);L.push({id:me,name:telName(),s:R.t,k:R.k})}if(!L.length)return;L.sort((a,b)=>b.s-a.s||b.k-a.k);
    const q=L.map((r,j)=>[r,j+1]),V=q.slice(0,top),u=q.find(x=>x[0].id===me);if(u&&u[1]>top)V.push(u);
    at.replaceChildren(h('div',{cls:'enBd gsBd'},h('b',null,'羊年天梯'),...V.map(([r,j])=>{const m=gsRk(r.s),g=m?GS.rank[m-1]:null;return h('div',{cls:r.id===me?'me':''},h('i',null,j),h('span',null,r.name,g?h('em',{style:'color:'+g[2]},g[1]):null),h('small',null,dgMs(r.s)+'，'+r.k+' 隻'))})))};
  show();if(BD||!TEL_URL)return;fetch(TEL_URL+'?action=board').then(r=>r.json()).then(d=>{if(d&&d.ok&&Array.isArray(d.rows)){BD=d.rows;setTimeout(()=>{BD=null},60000);show()}}).catch(()=>{})}
