/* 被遺忘者之路 · 絕境技（v1.36.0）
 * 每個派別一招全場清空的救命技，選派別後可用（無邊際專用，走位生存沒有）
 * 小怪全滅、菁英掉 50%、首領掉 8% 並打斷招式；發動瞬間無敵並清掉敵方彈幕 */
'use strict';
const DP={cd:75,kill:.12,elite:1.2,inv:1.6,el:.5,boss:.08,side:.3,low:.3,cut:.95,
  s:{fire:{n:'焚天',d:'火牆往外燒盡全場，腳邊留下火環 5 秒'},frost:{n:'永凍紀元',d:'全場結冰再一起碎裂，首領也會凍住 2 秒'},holy:{n:'最後審判',d:'聖光柱落滿全場，回復 35% 生命'},guard:{n:'聖域降臨',d:'巨錘震飛全場，5 秒內不會受傷'},
    summon:{n:'萬骨歸來',d:'骨手抓碎全場，死去的怪變成骷髏幫你打'},plague:{n:'終末瘟疫',d:'毒霧淹沒全場，倒下的怪越多，回血越多'},arrow:{n:'星隕箭幕',d:'箭雨蓋滿全場，6 秒內移動速度 +50%'},shade:{n:'永夜降臨',d:'黑暗中斬盡全場，隱身 3 秒，怪找不到你'}}};
const dpOn=()=>EN&&EN.sch&&!EN.dg&&DP.s[EN.sch];
{const f=enNew;enNew=function(c,sv){const o=f(c,sv);o.dp=sv&&sv.dp||0;o.dpN=sv&&sv.dpN||0;o.cut=null;return o}}
{const f=enSnap;enSnap=function(){f();if(!EN)return;const o=EN.tk?SAVE.tkRun:SAVE.enRun;if(o){o.dp=Math.round(EN.dp||0);o.dpN=EN.dpN||0;save()}}}
{const f=enKill;enKill=function(e){const a=e.st!=='dead';f(e);if(a&&EN&&EN.dp>0&&!EN.dpK)EN.dp-=e.boss?10:e.elite?DP.elite:DP.kill}}

/* ================= 發動 ================= */
function dpGo(){if(!enOn()||G.paused||EN.state!=='fight'||EN.intro||EN.cut||!dpOn()||EN.dp>0)return false;EN.dp=DP.cd;EN.dpN++;tel('en_dp',{ch:'en',room:EN.wave,p:EN.sch,hp:Math.round(EN.hp/EN.max*100),n:EN.en.length,k:EN.boss?EN.boss.id:''});
  if(window.__noRender||!dpCut())dpFire();return true}
function dpCut(){const s=DP.s[EN.sch],c=ED.schools[EN.sch].c;joyReset();const el=h('div',{id:'dpCut',cls:'k'+EN.sch,style:'--c:'+c},h('div',{cls:'ln'}),h('div',{cls:'bd'},h('i',{style:`background-image:url(${ptUrl('dp_'+EN.sch)})`}),h('u')),h('b',null,...[...s.n].map((t,i)=>h('span',{style:`--i:${i}`},t))));
  document.body.append(el);EN.cut={t:0,el};sfx('elite');sfx('whoosh');return true}
{const f=enFrame;enFrame=function(dt){if(!EN||!EN.cut||G.paused)return f(dt);const c=EN.cut;c.t+=dt;if(c.t>=DP.cut&&!c.f){c.f=1;c.el.classList.add('off');setTimeout(()=>c.el.remove(),260);EN.cut=null;dpFire();return f(dt)}G.paused=true;try{f(dt)}finally{G.paused=false}}}
{const f=enClean;enClean=function(){for(const k of['dpCut','dpVeil']){const e=$(k);if(e)e.remove()}f()}}
{const f=enPause;enPause=function(){if(EN&&EN.cut)return;f()}}

function dpKillOne(e,fx){if(!enOk(e)&&e.st!=='spawn'||e.st==='dead')return;const mx=e.max;if(e.elite&&!e.dpd){e.dpd=1;e.hp-=mx*DP.el;e.dq+=mx*DP.el;if(e.dqT<=0)e.dqT=.28;e.hitT=.16;if(fx)fx(e);if(e.hp>0)return}else if(fx)fx(e);EN.dpK=1;e.hp=0;enKill(e);EN.dpK=0}
function dpBoss(){for(const e of EN.en)if(e.boss&&e.st!=='dead'&&e.st!=='spawn'){const v=e.max*(e.bf?DP.boss:DP.side);if(!(e.bfI>EN.t)){e.hp-=v;if(e.bf&&e.hp<e.bf.lock){e.hp=e.bf.lock;e.bf.go=1}e.dq+=v;e.dqc=1;if(e.dqT<=0)e.dqT=.28;e.hitT=.2;if(e.hp<=0){enKill(e);continue}if(e.st!=='go'&&e.st!=='phase'){e.hide=0;e.st='go';e.t=0;e.k=0;e.k2=0;e.cd=1.4}}}EN.bm=null;EN.safe=null}
function dpFire(){const k=EN.sch,A=EN.en.filter(e=>!e.boss&&e.st!=='dead'),L=A.map(e=>({e,d:Math.hypot(e.x-P.x,e.z-P.z)})).sort((a,b)=>a.d-b.d);EN.inv=Math.max(EN.inv,DP.inv);EN.eb.length=0;EN.mark.length=0;clearTels();dpBoss();if(!EN||EN.state!=='fight')return;EN.spawnT=Math.max(EN.spawnT,2.4);
  shake=1;EN.white=k==='shade'?0:.35;sfx('boom');sfx('forgeBig');const x=P.x,z=P.z,s=ED.schools[k];
  if(typeof gfAdd==='function'&&!window.__noRender&&drOn()){const p=proj(x,1,z);if(p&&k!=='shade'){gfAdd({k:'rays',x:p[0],y:p[1],r:380,c:s.c,life:1.1});gfAdd({k:'ring',x:p[0],y:p[1],r:420,c:s.c,w:14,life:.7})}}
  DP_F[k](x,z,L,s);enRow&&enRow()}
const dpWave=(L,sp,fx)=>{for(const q of L)enLater(q.d*sp,()=>dpKillOne(q.e,fx))};
const DP_F={
  fire(x,z,L){[2.2,5,8.4,12].forEach((r,i)=>enLater(i*.13,()=>{burst({circ:[[x,z,r]],pal:'fire',st:1,h:4.6,cr:1});shake=.7}));dpWave(L,.052,e=>enFx('boom',e.x,e.z,2.8,{dur:.36}));EN.zones.push({k:'dpfire',x,z,r:2.7,t:0,dur:5.6,tk:0,s:'dp'})},
  frost(x,z,L){for(const q of L){q.e.fz=2;if(q.e.st==='spawn')q.e.st='go'}for(const e of EN.en)if(e.boss&&e.st!=='dead'&&!(e.bf&&e.bf.go))e.fz=2;enBx('i',x,z,1.6,2.1);burst({circ:[[x,z,3],[x,z,7,.08],[x,z,11,.16]],pal:'ice',st:2,h:3.8,cr:.95});
    enLater(.95,()=>{shake=1;EN.white=.5;sfx('shard');sfx('boom');let n=0;for(const q of L)dpKillOne(q.e,e=>{emit(e.x,.8,e.z,'#cfeaff',n<26?9:3,5,.6,{up:3,gr:10});if(n++<16)enFx('frost',e.x,e.z,3,{dur:.4})})})},
  holy(x,z,L){EN.hp=Math.min(EN.max,EN.hp+EN.max*.35);floatTxt(x,3,z,'+'+Math.round(EN.max*.35),'#9dff9a','big');const pts=[];for(let i=0;i<9;i++)pts.push([x+Math.sin(i*2.4)*(1.6+i*.72),z+Math.cos(i*2.4)*(2.2+i*1.05)]);pts.forEach((p,i)=>enLater(i*.075,()=>{burst({circ:[[p[0],p[1],1.5]],pal:'holy',st:3,h:7,cr:.7});shake=Math.max(shake,.45);if(i%3===0)sfx('boom')}));L.forEach((q,i)=>enLater(.1+Math.min(.7,i*.02),()=>dpKillOne(q.e,e=>{ringFx(e.x,e.z,1.4,'#ffe9a8',.35);emit(e.x,.4,e.z,'#ffe08a',5,2,.6,{up:5})})))},
  guard(x,z,L){EN.sla.push({x,z,h:1,t:0});EN.inv=Math.max(EN.inv,5);EN.zones.push({k:'dpdome',x,z,r:1.7,t:0,dur:5,tk:9,s:'dp'});enLater(.28,()=>{shake=1.1;sfx('boom');burst({circ:[[x,z,3.4],[x,z,7,.08],[x,z,11,.16]],pal:'holy',st:3,h:4.4,cr:.95});for(const r of[4,8,12])ringFx(x,z,r,'#ffd98a',.5);for(const q of L)dpKillOne(q.e,e=>{});for(const q of L){const e=q.e;if(e.st!=='dead')continue;const v=rnd(10,17),d=q.d||1;e.dvx=(e.x-x)/d*v;e.dvz=(e.z-z)/d*v;e.vy=rnd(6,10);e.y=.01}})},
  summon(x,z,L){enBx('h',x,z,1.9,1.9);let n=0;burst({circ:[[x,z,3.5],[x,z,8,.12]],pal:'soul',st:4,h:4,cr:.95});L.forEach((q,i)=>enLater(.18+Math.min(.75,i*.022),()=>dpKillOne(q.e,e=>{if(i<5)enBx('h',e.x,e.z,.8,.55);enFx('soul',e.x,e.z,2.6,{dur:.4});if(n<14&&EN.min.length<26){n++;enMin('skel',e.x,e.z,14)}})));enLater(1,()=>{for(let i=n;i<6;i++)enMin('skel',x+Math.sin(i)*2,z+Math.cos(i)*2,14)})},
  plague(x,z,L){dpVeil('plague',2300);burst({circ:[[x,z,4],[x,z,9,.2]],pal:'toxic',st:4,h:3.6,cr:.95});dpWave(L,.09,e=>{enFx('soul',e.x,e.z,2.6,{dur:.5});emit(e.x,.5,e.z,'#c8e84a',5,1.6,.8,{up:2.4})});const v=Math.min(.45,.12+L.length*.011)*EN.max;for(let i=0;i<5;i++)enLater(.3+i*.2,()=>{EN.hp=Math.min(EN.max,EN.hp+v/5)});floatTxt(x,3,z,'+'+Math.round(v),'#9dff9a','big')},
  arrow(x,z,L){dpVeil('arrow',1500);EN.dpS=EN.t+6;enStats();enLater(6.05,()=>enStats());for(let k=0;k<5;k++)enLater(k*.2,()=>{for(let i=0;i<26;i++)EN.arr.push({x:x+rnd(-8,8),z:z+rnd(-12,10),t:-rnd(0,.2)});enLater(.24,()=>{shake=Math.max(shake,.4);sfx('hit')})});burst({circ:[[x,z,3]],pal:'holy',st:3,h:5,cr:.7});L.forEach((q,i)=>enLater(.2+(i%5)*.2,()=>{EN.arr.push({x:q.e.x,z:q.e.z,t:0});enLater(.24,()=>dpKillOne(q.e,e=>enFx('hit',e.x,e.z,2.4)))}))},
  shade(x,z,L){dpVeil('shade',1250);EN.inv=Math.max(EN.inv,3.6);EN.dpH={x,z,t:EN.t+3.6};for(let i=0;i<16;i++)enLater(.12+i*.045,()=>{const q=L.length?L[i%L.length].e:{x:x+rnd(-4,4),z:z+rnd(-6,6)};EN.sla.push({x:q.x+rnd(-.5,.5),z:q.z,t:0,g:1,a:rnd(0,TK),R:3});if(i%3===0)sfx('crit')});enLater(.95,()=>{shake=1;sfx('boom');EN.white=.25;for(const q of L)dpKillOne(q.e,e=>enFx('shadow',e.x,e.z,3,{dur:.35}));burst({circ:[[x,z,4],[x,z,9,.08]],pal:'void',st:0,h:4,cr:.95})})}
};
function dpVeil(k,ms){if(window.__noRender)return;const o=$('dpVeil');if(o)o.remove();const e=h('div',{id:'dpVeil',cls:k});if(k==='shade')for(let i=0;i<7;i++)e.append(h('i',{style:`--a:${rnd(-60,60)|0}deg;--y:${10+i*12}%;--d:${(.12+i*.09).toFixed(2)}s`}));if(k==='arrow')for(let i=0;i<(SAVE.fxl==='lo'?12:30);i++)e.append(h('i',{style:`--x:${rnd(-5,120).toFixed(0)}%;--y:${rnd(5,95).toFixed(0)}%;--d:${rnd(0,.95).toFixed(2)}s;--s:${rnd(.7,1.4).toFixed(2)}`}));document.body.append(e);setTimeout(()=>e.remove(),ms)}
/* 持續效果 */
ENX.zones.dpfire=(q,dt)=>{q.x=P.x;q.z=P.z;if(Math.random()<dt*30){const a=rnd(0,TK);emit(q.x+Math.sin(a)*q.r,.1,q.z+Math.cos(a)*q.r,pick(['#ff7a1e','#ffb04a']),1,.6,.6,{up:2.8})}if(q.tk<=0){q.tk=.3;for(const e of EN.en)if(enOk(e)&&Math.hypot(e.x-q.x,e.z-q.z)<q.r+e.r)enHit(e,1.1,{dot:1,burn:.5,x:q.x,z:q.z,s:'dp'})}};
ENX.zd=ENX.zd||{};ENX.zd.dpfire=(q,a,uv0)=>{for(let i=0;i<16;i++){const u=i/16*TK+q.t*1.6,p=(q.t*2.4+i*.37)%1;ebUp(EB.fx1,q.x+Math.sin(u)*q.r,-.35,q.z+Math.cos(u)*q.r,1.5,1.4+p*.8,enCell(1,1),[1.5,.42,.08],a*(1-p*.8)*.9)}ebFlat(EB.glowF,q.x,.05,q.z,q.r*3,q.r*3,1,0,uv0,[1,.4,.1],.45*a)};
ENX.zones.dpdome=q=>{q.x=P.x;q.z=P.z};
ENX.zd.dpdome=(q,a,uv0)=>{const p=.5+.5*Math.sin(q.t*5);ebFlat(EB.fx2u,q.x,.06,q.z,q.r*2.6,q.r*2.6,Math.cos(q.t),Math.sin(q.t),EFX.cv[1],[1.5,1.15,.5],.7*a);ebUp(EB.glow,q.x,-.4,q.z+.05,q.r*2.7,q.r*3,uv0,[1,.76,.3],(.45+.2*p)*a);for(let i=0;i<6;i++){const u=i/6*TK+q.t*2;ebUp(EB.glow,q.x+Math.sin(u)*q.r,.4,q.z+Math.cos(u)*q.r,.7,1.1,uv0,[1,.85,.45],.8*a)}};
{const f=enStats;enStats=function(){f();if(EN&&EN.dpS>EN.t)EN.spd*=1.5}}
{const f=ENX.taunt;ENX.taunt=e=>EN.dpH&&EN.dpH.t>EN.t?EN.dpH:f(e)}

/* ================= 按鈕、冷卻、提示 ================= */
{const f=enStep;enStep=function(dt){f(dt);if(!EN)return;if(EN.dp>0)EN.dp=Math.max(0,EN.dp-dt);if(EN.dpH&&EN.dpH.t>EN.t&&!window.__noRender&&Math.random()<dt*24)emit(P.x+rnd(-.6,.6),.5,P.z,'#8a6ac8',1,.8,.5,{up:1});if(dpOn()&&!EN.dpHi&&EN.state==='fight'){EN.dpHi=1;if(!EN.dpN&&!(EN.dp>0)&&!window.__noRender)enLater(1.2,()=>EN&&!EN.dpN&&toastEn('絕境技「'+DP.s[EN.sch].n+'」就緒：快撐不住時按下，清空全場'))}};__en.step=enStep}
{const f=enHudUpd;let last=-1;enHudUpd=function(){f();if(G.time===last)return;last=G.time;const d=$('enDash');if(!d)return;let b=$('enUlt');if(!dpOn()){if(b)b.remove();return}
  if(!b||b.dataset.s!==EN.sch){if(b)b.remove();const s=DP.s[EN.sch];b=h('button',{type:'button',id:'enUlt','data-s':EN.sch,'aria-label':'絕境技：'+s.n,style:`--c:${ED.schools[EN.sch].c};background-image:url(${ptUrl('dp_'+EN.sch)})`,on:{pointerdown:e=>{e.preventDefault();e.stopPropagation();dpGo()}}},h('em'),h('i'),h('small',null,s.n));d.before(b);new Image().src=ptUrl('dp_'+EN.sch)}
  const r=EN.dp<=0;b.classList.toggle('ready',r);b.classList.toggle('sos',r&&EN.hp<EN.max*DP.low);const t=r?'':String(Math.ceil(EN.dp));if(b.children[1].textContent!==t){b.children[1].textContent=t;b.style.setProperty('--k',EN.dp/DP.cd)}}}
addEventListener('keydown',e=>{if(G.mode==='endless'&&!e.repeat&&(e.key==='e'||e.key==='E'||e.key==='q'||e.key==='Q')&&!/INPUT|TEXTAREA/.test(document.activeElement&&document.activeElement.tagName||''))dpGo()});
/* 選派別的卡片上寫出絕境技 */
{const f=enPickSch;enPickSch=function(){f();const C=ED.classes[EN.cls].schools,L=$('enCh').querySelectorAll('.pc');L.forEach((c,i)=>{const s=DP.s[C[i]];if(s&&!c.querySelector('.dpT'))c.append(h('span',{cls:'dpT'},'絕境技 ',h('b',null,s.n),h('small',null,s.d)))})}}
__en.ult=dpGo;__en.boss=enBoss;
