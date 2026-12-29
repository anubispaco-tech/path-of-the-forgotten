/* 被遺忘者之路 · 無盡雪原的節奏與首領登場（v1.16.0）
 * 起因：Yomi 遊玩紀錄第 8–9 波就全身神話，之後 11 波沒有成長；首領被小怪蓋住；哥布林打不到
 * 內容：波次長度、裝備稀有度依波數解鎖＋裝備等級、第 13 波覺醒、超越、獵寶彈、首領登場演出與清場 */
'use strict';
(()=>{const R=ED.rule;
/* 每波秒數：前期短、後期長 */
R.waveL=w=>w<=3?20:w<=9?25:28;Object.defineProperty(R,'waveT',{configurable:true,get:()=>R.waveL(EN?EN.wave:1)});
R.dmgK=.11;R.dmgQ=.0085;R.hpK=[.31,.041];
R.gearCap=w=>w<=2?1:w<=5?2:w<=9?3:w<=13?4:5;      // 這一波能開出的最高稀有度（0 普通 … 5 神話）
R.gearLv={weapon:.05,head:.012,armor:.06,ring:.015,neck:.012}; // 每一級裝備等級讓主數值增加的比例；等級＝撿到時的波數
R.awaken={at:13,k:2.2};R.ovr=.06;                // 覺醒倍率；技能全滿後每升一級的傷害加成
R.boss={hp:w=>Math.min(2.3,.8+Math.max(0,w-5)*.14),weary:[28,.05],sc:1.35,adds:.22,rage:.38};        // 首領血量倍率（隨波數）、拖過 28 秒後每秒多受 5% 傷害、體型、首領戰時的小怪數量（狂暴後增加）
ED.gear.weapon.v=[.15,.28,.45,.65,.9,1.2];
ED.mobs.goblin.spd=3.5})();

/* ================= 裝備等級 ================= */
const enGV=it=>{const g=ED.gear[it.slot],v=g.v[it.r]*(1+ER.gearLv[it.slot]*(it.lv||0));return g.k==='hp'?Math.round(v):v};
enItem=function(minR){const w=EN.wave,sl=pick(Object.keys(ED.gear)),base=ri(0,D.GEAR[sl].length-1),cap=ER.gearCap(w),x=Math.random();
  let r=minR>=3?(x<.3?cap+1:cap):minR>=1?(x<.55?cap:cap-1):x<.35?cap:x<.78?cap-1:cap-2;r=Math.max(0,Math.min(5,r));
  const fx=[],pool=Object.keys(ED.fx),n=r>=5?2:r>=3?1:0;while(fx.length<n){const f=pick(pool);if(!fx.includes(f))fx.push(f)}return{slot:sl,base,r,fx,lv:w,n:D.GEAR[sl][base].n}};
/* 每次開箱都要比身上的好；真的沒有就強化現有裝備 */
const enUpGear=(it,n)=>{it.lv=(it.lv||0)+n;enStats();sfx('lvl');ringFx(P.x,P.z,2,D.RARITY[it.r].col,.4)};
enPickGear=function(r){const L=[];let gd=0;while(L.length<3&&gd++<90){const it=enItem(r),cur=EN.gear[it.slot];if(L.some(q=>q.slot===it.slot)||cur&&enGV(it)<=enGV(cur)*1.01)continue;L.push(it)}
  const own=Object.values(EN.gear),low=own.slice().sort((a,b)=>(a.lv||0)-(b.lv||0))[0];
  if(!L.length){if(low){enUpGear(low,3);toastEn('強化了「'+low.n+'」，裝備等級 +3')}return}
  L.sort((a,b)=>enGain(b)-enGain(a));const wp=EN.gear.weapon;
  enShow('寶箱','選一件換上',L.map(enGearCard),wp?[h('button',{type:'button',cls:'btn ghost',on:{click:()=>{enUpGear(wp,2);enHide()}}},'都不要，武器強化 +2 級')]:null)};

/* ================= 覺醒：選一個主力技能大幅強化 ================= */
const AW_N={min:['僕從','s_skel'],psn:['中毒','s_rot'],burn:['燃燒','fire']};
function enPickAw(){const L=Object.entries(EN.rec.dmg).sort((a,b)=>b[1]-a[1]).map(q=>q[0]).filter(k=>AW_N[k]||ED.skills[k]&&ED.skills[k].s&&!ED.skills[k].ult);for(const k in EN.S)if(!L.includes(k)&&L.length<3)L.push(k);
  const c=ED.schools[EN.sch].c,pc=Math.round((ER.awaken.k-1)*100);enShow('第 '+EN.wave+' 波','技能覺醒',L.slice(0,3).map(k=>{const s=ED.skills[k],n=s?s.n:AW_N[k][0];return enCard(s?s.ic:AW_N[k][1],n,`${n}造成的傷害 +${pc}%`,c,'覺醒',()=>{EN.aw=k;tel('en_aw',{ch:'en',room:EN.wave,p:k});enHide();sfx('lvl');burst({circ:[[P.x,P.z,3.6],[P.x,P.z,2,.05]],pal:ED.schools[EN.sch].pal,st:ED.schools[EN.sch].st,h:5})},'r-l')}),[h('p',{cls:'enNote'},'依這一局造成的傷害排列，三個只能選一個')])}
const _e3Next=enNext;enNext=function(){if(EN.queue[0]==='awaken'){EN.queue.shift();EN.ck=performance.now();return enPickAw()}
  if(EN.queue[0]==='lv'&&!enRoll().length){EN.queue.shift();EN.ovr=(EN.ovr||0)+1;enStats();floatTxt(P.x,2.9,P.z,'超越 +'+EN.ovr,'#ffd76a','big');return}return _e3Next()};
const _e3Hit=ENX.hit;ENX.hit=(e,o,cr)=>{let m=_e3Hit(e,o,cr);if(e.boss){const w=ER.boss.weary;m*=1+Math.max(0,e.age-w[0])*w[1]}if(!EN.aw||EN.aw!==o.s)return m;if(!o.dot&&!(e.awT>EN.t)){e.awT=EN.t+.2;enFx('hit',e.x,e.z+.15,3.4,{dur:.24,y:1.2})}return m*ER.awaken.k};
const _e3St=enStats;enStats=function(){_e3St();EN.atk*=1+(EN.ovr||0)*ER.ovr;if(EN.sch==='fire')EN.def*=.8;if(EN.sch==='frost')EN.def*=.9;if(EN.sch==='plague')EN.def*=.92};

/* ================= 哥布林：優先瞄準＋自動追蹤的獵寶彈 ================= */
const enGobIn=r=>EN.gob&&EN.gob.st!=='dead'&&EN.gob.st!=='spawn'&&enD(EN.gob,P)<r?EN.gob:null;
function enToGob(b,dt){const g=EN.gob;if(!g||g.st==='dead')return;const a=Math.atan2(b.dx,b.dz);let d=enAng(b,g)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const q=a+Math.max(-14*dt,Math.min(14*dt,d));b.dx=Math.sin(q);b.dz=Math.cos(q)}
for(const k in ENX.basic){if(k==='guard')continue;const f=ENX.basic[k];ENX.basic[k]=(near,dt,A)=>f(enGobIn(k==='shade'?7.4:10.5)||near,dt,A)}
const _e3Tick=ENX.tick;ENX.tick=(dt,near,A)=>{_e3Tick(dt,near,A);const g=enGobIn(13);if(g&&(EN.gbT=(EN.gbT||0)-dt)<=0){EN.gbT=.42;enBolt(P.x,P.z,enAng(P,g),{k:'bh',m:2,sz:2.5,sp:19,life:1.6,s:'gob',mv:enToGob,gob:1})}};

/* ================= 首領登場 ================= */
const _e3Boss=enBoss;
enBoss=function(k){const side=!!k;if(side||window.__noRender){const n=EN.en.length;_e3Boss(k);if(!side)enClear();return}
  const pool=ED.boss.pool.filter(b=>b!==EN.lastB),id=pick(pool);EN.lastB=id;EN.intro={t:0,id,x:P.x,z:P.z-5.6,nm:D.ENEMIES[id].n.split(' · ')};clearTels();EN.eb.length=0;joyReset();
  const el=h('div',{id:'enInt',style:'--c:'+(BU_COL[(BU.K[id]||['star'])[0]]||'#ff8a5a')},h('i'),h('i'),h('div',null,h('span',{style:`background-image:url(${ptUrl('f_'+(PT.cfg.bossFace[id]||id))})`}),h('small',null,EN.intro.nm.length>1?EN.intro.nm[0]:'首領'),h('b',null,EN.intro.nm[EN.intro.nm.length-1])));document.body.append(el);EN.intro.el=el;sfx('elite')};
const BU_COL={fire:'#ff8a3a',ice:'#7fd0ff',star:'#b99aff',holy:'#ffd870',soul:'#8dff7a',plague:'#c8e84a'};
/* 清場：小怪被震飛，魂火照樣掉 */
function enClear(x,z){x=x==null?P.x:x;z=z==null?P.z:z;EN.mark.length=0;EN.eb.length=0;for(const e of EN.en){if(e.boss||e.id==='goblin'||e.st==='dead')continue;const d=Math.hypot(e.x-x,e.z-z)||1,l=rnd(9,15);enDrop('xp',e.x,e.z,Math.ceil(e.d.xp*(e.elite?4:1)));e.st='dead';e.t=0;e.dvx=(e.x-x)/d*l;e.dvz=(e.z-z)/d*l;e.vy=rnd(5,9);e.y=.01;e.spin=(e.x>x?-1:1)*rnd(4,8);EN.kills++}}
const E3={fall:.7,hit:1.0,end:2.7};
function enIntro(dt){const I=EN.intro,t0=I.t;I.t+=dt;const t=I.t,at=k=>t0<k&&t>=k;
  if(at(E3.fall)){const e=I.e=enAdd(I.id,I.x,I.z,{boss:1,k:1});e.main=true;e.st='go';e.cd=.9;e.y=15;EN.boss=e}
  if(I.e&&t<E3.hit)I.e.y=15*Math.pow(1-(t-E3.fall)/(E3.hit-E3.fall),1)*1;
  if(at(E3.hit)){const K=BU.K[I.id]||['star',0];I.e.y=0;enClear(I.x,I.z);shake=1;EN.white=.4;sfx('boom');sfx('elite');burst({circ:[[I.x,I.z,3.2],[I.x,I.z,6,.05]],pal:K[0],st:K[1],h:6,cr:.9});for(const r of[4,7,10])ringFx(I.x,I.z,r,'#ffffff',.5);for(let i=0;i<3;i++)enLater(0,()=>{});enWave2(I.x,I.z,6,'shadow');emit(I.x,.3,I.z,'#dfeeff',46,8,.8,{up:4,gr:9});I.el.classList.add('on')}
  if(at(E3.end-.35))I.el.classList.add('off');
  for(let i=EN.en.length-1;i>=0;i--){const e=EN.en[i];if(e.st!=='dead')continue;e.t+=dt;e.x+=e.dvx*dt;e.z+=e.dvz*dt;e.vy-=20*dt;e.y=Math.max(0,e.y+e.vy*dt);if(e.t>.55)EN.en.splice(i,1)}
  const s=k=>k*k*(3-2*k),q=s(Math.min(1,t/.6))*(1-s(Math.min(1,Math.max(0,(t-E3.end+.45)/.45))));{const L=VW>VH;EN.cz=(I.z-P.z)*(L?1.25:.8)*q;EN.zm=1-(L?.04:.2)*q}
  if(t>=E3.end){I.el.remove();EN.intro=null;EN.cz=0;EN.zm=1;EN.inv=Math.max(EN.inv,1);enBossBar();tel('en_boss',{ch:'en',room:EN.wave,k:I.id})}}
const _e3Frame=enFrame;enFrame=function(dt){if(!EN||!EN.intro||G.paused)return _e3Frame(dt);enIntro(dt);G.paused=true;try{_e3Frame(dt)}finally{G.paused=false}};
const _e3Clean=enClean;enClean=function(){const e=$('enInt');if(e)e.remove();_e3Clean()};
const _e3Pause=enPause;enPause=function(){if(EN&&EN.intro)return;_e3Pause()};
/* 首領更大、更耐打，腳下有自己的光 */
const _e3Add=enAdd;enAdd=function(id,x,z,o){const e=_e3Add(id,x,z,o);if(e.boss){const m=(o&&o.k||1)>=1;e.hp=e.max=e.hp*(m?ER.boss.hp(EN.wave):1.2);e.sc=m?ER.boss.sc:1.12;e.r*=m?1.25:1.08;const c=enHex(BU_COL[(BU.K[id]||['star'])[0]]||'#ff8a5a');e.gc=c;e.t0=EN.t;Object.defineProperty(e,'age',{get:()=>EN.t-e.t0})}return e};
const _e3Draw=ENX.draw;ENX.draw=(sh,lit,uv0)=>{for(const e of EN.en)if(e.boss&&e.gc&&e.st!=='dead'&&!e.hide){const p=.5+.5*Math.sin(EN.t*2.4),s=e.sc*(6.6+p*.5);ebFlat(EB.glowF,e.x,.045,e.z,s,s,1,0,uv0,e.gc,.5+.15*p);ebFlat(EB.fx2u,e.x,.05,e.z,s*.82,s*.82,Math.cos(EN.t*.4),Math.sin(EN.t*.4),EFX.cv[1],e.gc.map(v=>.4+v*1.3),.55);ebUp(EB.glow,e.x,-.3,e.z-.3,e.sc*4.8,e.sc*5.4,uv0,e.gc,.4)}
  _e3Draw(sh,lit,uv0)};
