/* 被遺忘者之路 · 羊魔牧場（v1.52.0，2027 羊年）
 * 起因：Yomi 想要像暗黑破壞神乳牛關的隱藏關卡：整片牧場都是站著的羊魔，可以刷羊角造型
 * 掛在無邊際引擎上（EN.gt），但沒有波次：清掉 GT.goal 隻羊，羊王就會出現。一局約 4 分鐘，不保存進度
 * 素材 tools/build_goat.py；造型 js/goatlook.js；測試 tools/sim/goat_sim.py */
'use strict';
const GT={goal:888,w:[4,17],wb:15,lv:6,
  season:()=>Date.now()<new Date(2027,1,21).getTime(),        // 到元宵（2/20）為止；之後要在無邊際碰運氣才會開門，黃金羊角停止掉落
  cap:()=>document.body.classList.contains('desk')?112:VW>VH?100:92,
  key:.2,                                                     // 活動結束後，無邊際每打倒一隻主首領開門的機率
  gold:[140,400,660],                                          // 擊殺到幾隻時出現金羊
  cape:3000,scythe:8000,dry:2};                               // 累積擊殺給披風、鐮刀；連續幾場沒拿到新羊角，下一場必給
const GT_R=[['obs',.34],['lava',.2],['gold',.12]];            // 通關時的掉落機率
Object.assign(ED.mobs,{
  goatman:{ai:'chase',hp:17,dmg:9,spd:2.55,r:.5,xp:1},
  goatram:{ai:'dash',hp:78,dmg:14,spd:1.9,r:.76,xp:4,heavy:1,ram:1},
  goatpri:{ai:'shoot',hp:26,dmg:10,spd:2.0,r:.48,xp:3,buff:1},
  goatkid:{ai:'chase',hp:9,dmg:13,spd:3.5,r:.39,xp:1,kid:1}});
Object.assign(ED.decoC,{gfence:{r:.85,h:2.3},ghay:{r:.95,h:2.6},glant:{r:.4,h:4,glow:'#ff5a3a'},gtree:{r:.5,h:5.2,glow:'#ff5a3a'},gcrack:{r:.4,h:4.2},gate:{r:.3,h:5},gram:{r:.85,h:2.9},gtrof:{r:.8,h:1.7},gcart:{r:1,h:2.7},grock:{r:.95,h:2.1},gbone:{r:.8,h:1.9,glow:'#ffb04a'},gplum:{r:.45,h:4.8}});
ED.regions.goat={hid:1,n:'羊魔牧場',s:'牧場',ic:'crown',d:'',tex:'gtprops',floor:'floor_goat',bgm:'stage2',mid:'',win:'羊王倒下',lose:'倒在牧場',won:'羊年大吉！',sum:['goatman'],hunt:['goatram'],
  chars:['goatman','goatram','goatpri','goatkid','goldgoat'],deco:[['gfence',5],['ghay',3.4],['glant',2.4],['gtree',1.5],['gcrack',1.5],['gate',.7],['gram',.8],['gtrof',1.5],['gcart',1.3],['grock',1.6],['gbone',1.4],['gplum',1.8]],
  waves:Array(20).fill([['goatman',6],['goatkid',2],['goatram',.5]]),pool:['goatking'],bg:'#0c0407'};
D.ENEMIES.goatking={n:'百角之王 · 卡普羅斯',boss:1};
ED.moves.goatking=['charge','reap','crack','fan','leap'];
Object.assign(PT.cfg.chars,{goatman:{h:2.8},goatram:{h:3.45},goatpri:{h:2.85},goatkid:{h:1.85},goldgoat:{h:2.85},goatking:{h:7.5}});
PT.cfg.bossFace.goatking='goatking';BU.K.goatking=['fire',1];ST_B.goatking=ST_B.magmaking;
SND_MT.unshift(['flesh',/^goat|^goldgoat/]);
BF.sig.goatking=['herd','doom'];BF.n.herd='萬羊奔騰';BF.tip.herd='站到沒有紅線的空隙';
RG_TINT.goat=[[0,[.84,.88,1.02],.16],[8,[.88,.84,.98],.34],[13,[.96,.78,.86],.55],[99,[1.0,.72,.78],.7]];   // 雪夜，越後面月亮越紅
const gtOn=()=>!!(EN&&EN.gt),gtRec=()=>SAVE.goat||(SAVE.goat={n:0,win:0,t:0,kills:0,dry:0,key:0}),gtOwn=k=>!!(SAVE.looks&&SAVE.looks['head:h_'+k]);

/* ================= 1. 場景 ================= */
{const f=rgSet;rgSet=function(k){f(k);if(RG.k==='goat')Object.assign(SN_M,{w:GT_M.w,h2:GT_M.h2,f:GT_M.f,b:GT_M.b})}}
{const f=enAssets;enAssets=cls=>{const r=rgNow();return Promise.all([f(cls),...(RG.k==='goat'?[ptLoad(r.floor,{mip:1,rep:'r'}),ptLoad(r.tex)]:[])])}}
{const f=enScene;enScene=function(){if(RG.k!=='goat')return f();const c=ER.cap;ER.cap=GT.cap()+60;try{f()}finally{ER.cap=c}const o=EN.ground.material;EN.ground.material=new T.ShaderMaterial({uniforms:o.uniforms,vertexShader:TF_V,fragmentShader:EN_GF.replace('smoothstep(.44,.72,','smoothstep(.30,.56,').replace('s*.62)','s*.80)'),depthWrite:false});o.dispose();EN.ground.material.uniforms.map.value=PT.tex.floor_goat;scene.background=new T.Color(rgNow().bg);moteMat.color.set('#ffb0a0')}}
{const f=enClean;enClean=function(){const g=EN&&RG.k==='goat';f();if(g)for(const k of['gtprops','floor_goat'])if(PT.tex[k])PT.tex[k].dispose()}}
{const f=bgmWant;bgmWant=function(){const w=f();return w&&G.mode==='endless'&&gtOn()&&(EN.intro||EN.boss)?'epic2':w}}

/* ================= 2. 羊群 ================= */
/* 咩：兩個鋸齒波過共振濾波，音量快速抖動 */
function gtBaa(k,v){const c=SFX.ctx;if(!sfxOn()||!c||c.state!=='running'||window.__noRender)return;const n=c.currentTime;if(n-(GT.bt||-9)<.12)return;GT.bt=n;const f0=(k||1)*rnd(300,390),L=rnd(.45,.75),g=c.createGain(),b=c.createBiquadFilter(),b2=c.createBiquadFilter(),l=c.createOscillator(),lg=c.createGain(),o=c.createOscillator();
  o.type='sawtooth';o.frequency.setValueAtTime(f0*1.06,n);o.frequency.linearRampToValueAtTime(f0*.86,n+L);b.type='bandpass';b.frequency.value=900*(k||1);b.Q.value=2.2;b2.type='peaking';b2.frequency.value=2100;b2.gain.value=9;l.frequency.value=rnd(9,12);lg.gain.value=.5;l.connect(lg);const m=c.createGain();m.gain.value=.6;lg.connect(m.gain);
  o.connect(b);b.connect(b2);b2.connect(m);m.connect(g);g.connect(SFX.out);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime((v||.5),n+.04);g.gain.setValueAtTime((v||.5),n+L*.7);g.gain.linearRampToValueAtTime(0,n+L);o.start(n);l.start(n);o.stop(n+L+.05);l.stop(n+L+.05)}
const gtP=()=>Math.min(1,EN.kills/GT.goal);
function gtHerd(near){const p=gtP(),L=VW>VH,mv=Math.hypot(EN.mvx||0,EN.mvz||0)>1,a=mv&&Math.random()<.7?Math.atan2(EN.mvx,EN.mvz)+rnd(-.8,.8):rnd(0,TAU),k=near||1,c={x:P.x+Math.sin(a)*(L?11.5:9)*k,z:P.z+Math.cos(a)*14*k},n=Math.round(9+p*9+rnd(0,4)),H={x:c.x,z:c.z,on:0,id:EN.gt.hid=(EN.gt.hid||0)+1},T0=[];
  enPush(c,1);for(let i=0;i<n;i++){let id='goatman';const x=Math.random();if(p>.1&&x<.15)id='goatkid';else if(p>.16&&x<.15+.05+p*.07)id='goatram';else if(p>.25&&x<.36)id='goatpri';T0.push(id)}
  const el=p>.25&&Math.random()<.16+p*.2;T0.forEach((id,i)=>{const r=1.0*Math.sqrt(i+.3),q=i*2.4+rnd(-.2,.2),e=enAdd(id,c.x+Math.sin(q)*r,c.z+Math.cos(q)*r,el&&!i?{elite:1}:null);e.st='go';e.t=1;e.hd=H;e.gz=1;e.s0=e.spd;e.spd=0;e.gf=Math.random()<.5?1:-1;e.cd=9});EN.gt.H.push(H)}
function gtWake(H){if(H.on)return;H.on=1;let n=0;for(const e of EN.en)if(e.hd===H&&e.gz){e.wk=rnd(0,.55);n++}if(n){gtBaa(1,.5);setTimeout(()=>gtBaa(.8,.4),160);setTimeout(()=>gtBaa(1.25,.35),330);floatTxt(H.x,2.9,H.z,'咩！','#ffe0c0','big')}}
/* 進引擎之前：吃草的羊站著不動；離太遠的羊群直接收掉；清醒的羊算速度 */
function gtPre(dt){const L=EN.en;for(let i=EN.gt.H.length-1;i>=0;i--){const H=EN.gt.H[i];if(!H.on&&Math.hypot(H.x-P.x,(H.z-P.z)*.9)<7.6)gtWake(H);if(H.on)EN.gt.H.splice(i,1)}
  for(let i=L.length-1;i>=0;i--){const e=L[i];if(e.st==='dead'||e.boss)continue;const d=e.d;if(e.gz){if(e.hp<e.max||e.fz>0)gtWake(e.hd);if(e.hd.on&&(e.wk-=dt)<=0){e.gz=0;e.rush=rnd(.9,1.5);e.cd=rnd(.6,1.8);e.vy=2.6}else{const dx=Math.abs(e.x-P.x);if(dx>12.6||Math.hypot(dx,e.z-P.z)>20.4){L.splice(i,1);continue}e.spd=0;e.cd=Math.max(e.cd,2);continue}}
    if(e.s0==null)e.s0=e.spd;if(e.rush>0)e.rush-=dt;if(e.hs>0)e.hs-=dt;if(e.stn>0)e.stn-=dt;e.spd=e.stn>0?0:e.s0*(e.rush>0?1.75:1)*(e.hs>0?1.4:1);if(e.stn>0)e.cd=Math.max(e.cd,.6);
    if(d.ram&&e.st==='act'){let hit=0;enNear(e.x,e.z,2,2,q=>{if(Math.hypot(e.x-q.x,e.z-q.z)<q.r+e.r*.9+.2)hit=1});if(hit){e.st='go';e.t=0;e.stn=2.4;e.cd=3;e.atkT=0;shake=Math.max(shake,.2);sfx('crit');floatTxt(e.x,3.2,e.z,'撞暈','#ffe08a','big');emit(e.x,1,e.z,'#e8d8b0',12,4,.5,{up:3,gr:9})}}
    if(d.kid&&e.st==='go'&&!(e.fz>0)&&Math.hypot(e.x-P.x,e.z-P.z)<1.5){e.st='wind';e.t=0;e.wd=.42;e.fire=()=>enKill(e)}
    if(d.buff&&(e.bT=(e.bT==null?rnd(1,4):e.bT)-dt)<=0){e.bT=7;if(Math.hypot(e.x-P.x,e.z-P.z)<11){e.atkT=.5;ringFx(e.x,e.z,4,'#ff6a4a',.5);for(const o of L)if(o!==e&&!o.boss&&!o.gz&&o.st!=='dead'&&Math.hypot(o.x-e.x,o.z-e.z)<4.4)o.hs=3.2}}}}
function gtSpawn(dt){EN.spawnT-=dt;if(EN.spawnT>0||EN.state!=='fight')return;EN.spawnT=.9;const t=GT.cap()*(.5+.5*gtP());let g=0,aw=0;for(const e of EN.en)if(e.gz)g++;else if(e.st!=='dead'&&e.id!=='goblin')aw++;if(EN.en.length+14<t&&g<46)gtHerd();
  const S=EN.gt;S.idle=aw?0:(S.idle||0)+.9;if(S.idle>3.5&&S.H.length){S.idle=0;gtWake(S.H.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0])}}   // 閒太久，最近的一群主動衝過來
/* 爆竹：倒下就炸，連旁邊的羊一起炸（會連鎖） */
function gtBoom(x,z,d){enCirc(x,z,1.55,.34,d,'goatkid',{fx:'boom',fn:()=>{const s=enScale(EN.wave);for(const e of EN.en)if(e.st!=='dead'&&!e.boss&&Math.hypot(e.x-x,e.z-z)<1.9+e.r)enHit(e,15*s*(e.elite?1.5:1)/EN.atk,{x,z,kb:7,pop:5,s:'gtboom'});for(const c of['#ff3a2a','#ffd04a'])emit(x,.6,z,c,7,5,.7,{up:5,gr:8});sfx('boom');shake=Math.max(shake,.14)}})}
{const f=enSpawnTick;enSpawnTick=function(dt){if(!gtOn())return f(dt);if(!EN.bossW)gtSpawn(dt)}}
{const f=enHazard;enHazard=function(dt){if(!gtOn())f(dt)}}
{const f=ENX.hit;ENX.hit=(e,o,cr)=>f(e,o,cr)*(e.stn>0?1.6:1)}
{const f=enKill;enKill=function(e){if(!gtOn()||e.st==='dead')return f(e);const g=e.id==='goblin',m=e.main;if(m)EN.wave=ER.goal;f(e);if(!EN)return;if(e.d.kid)gtBoom(e.x,e.z,e.dmg);else if(Math.random()<.05)gtBaa(.7,.25);
  if(g){EN.gt.cry+=5;const k=gtRoll([['gold',.07],['obs',.1]]);if(k)gtGive(k,e);for(let i=0;i<3;i++)emit(e.x,1,e.z,'#ffd04a',16,6,.9,{up:5,gr:8})}}}

/* ================= 3. 進行 ================= */
{const f=enNew;enNew=function(c,sv){const o=f(c,sv);if(o.rg==='goat'){o.gt={H:[],run:[],cry:0,got:[],gi:0,m:0};o.tr=0}return o}}
{const f=enWave;enWave=function(){if(!gtOn())return f();if(EN.gt.on)return;EN.gt.on=1;EN.wave=GT.w[0];EN.wt=0;EN.hazT=99;EN.spawnT=2;EN.bossW=false;EN.bossDone=false;banner('羊魔牧場','清掉 '+GT.goal+' 隻羊，羊王就會出現','#ff7a5a');
  for(let i=0;i<GT.lv;i++){EN.lvl++;EN.need=ER.xp(EN.lvl)}EN.queue.push('school',...Array(GT.lv).fill('lv'),{k:'gear',r:1});for(let i=0;i<3;i++)gtHerd(.72+i*.1)}}
{const f=enSnap;enSnap=function(){if(!gtOn())f()}}
{const f=enStep;enStep=function(dt){if(!gtOn())return f(dt);const S=EN.gt;EN.wt=0;if(EN.state==='fight'){gtPre(dt);if(S.sv)gsTick(dt);else if(!EN.bossW){const p=gtP();EN.wave=Math.round(lerp(GT.w[0],GT.w[1],p));
      if(S.gi<GT.gold.length&&EN.kills>=GT.gold[S.gi]){S.gi++;enGoblin();gtBaa(1.5,.5)}
      if(S.m<1&&p>=.33){S.m=1;EN.queue.push('ult');enChest()}if(S.m<2&&p>=.55){S.m=2;enChest();banner('羊群躁動','頭羊帶著更多羊來了','#ff7a5a')}if(S.m<3&&p>=.72){S.m=3;EN.queue.push('awaken');enChest()}
      if(EN.kills>=GT.goal&&!EN.queue.length){EN.bossW=true;EN.bossDone=false;EN.wave=GT.wb;S.H.length=0;EN.lastB=null;EN.hp=Math.min(EN.max,EN.hp+EN.max*.3);gtBaa(.45,.9);banner('大地在震動','羊王來了','#ff4a3a');shake=.7;enBoss()}}}
    f(dt);if(!EN||!gtOn())return;for(const e of EN.en)if(e.gz){e.run=0;e.face=e.gf}gtRun(dt)};__en.step=enStep}
/* 文字：沒有波次，哥布林換成金羊 */
{const f=enShow;enShow=function(a,b,...r){if(gtOn()){const q=s=>typeof s==='string'?s.replace(/^第 \d+ 波$/,'羊魔牧場'):s;a=q(a);b=q(b)}return f(a,b,...r)}}
{const f=toast;toast=function(t,...r){return f(gtOn()&&typeof t==='string'?t.replace('寶藏哥布林！趁牠逃走前打倒牠','金羊！趁牠逃走前打倒牠').replace(/哥布林/g,'金羊'):t,...r)}}
{const f=banner;banner=function(a,s,...r){if(gtOn()&&/^撐過第/.test(s||''))s='羊年大吉';return f(a,s,...r)}}
{const f=enHudUpd;enHudUpd=function(){f();if(!gtOn())return;$('enSub').textContent=ED.classes[EN.cls].n+(EN.sch?'　'+ED.schools[EN.sch].n:'')+'　'+dgMs(EN.t);$('enWv').textContent=EN.bossW?'羊王':'羊群 '+Math.min(EN.kills,GT.goal)+' / '+GT.goal}}
{const f=enPause;enPause=function(){f();if(!gtOn())return;const o=$('enCh');if(o.hidden)return;for(const s of o.querySelectorAll('.enBar span'))if(s.textContent==='gtboom')s.textContent='爆竹連鎖';const n=o.querySelector('.saveNote'),g=o.querySelector('.row .btn.gold');if(g)g.parentNode.remove();if(n)n.textContent='羊魔牧場一場約 4 分鐘，中途離開不會保存。'}}
{const f=enMob;enMob=function(e,...a){if(!gtOn())return f(e,...a);if(e.id==='goblin'){e.id='goldgoat';try{f(e,...a)}finally{e.id='goblin'}return}f(e,...a);if(e.st==='dead')return;const H=(PT.cfg.chars[e.id]||{h:2.3}).h*e.sc;
  if(e.hs>0)ebUp(EB.glow,e.x,-.1,e.z-.06,H*.9,H*1.05,[0,0,1,1],[1,.16,.08],.34);if(e.stn>0)for(let i=0;i<3;i++){const w=EN.t*5+i*2.1;ebUp(EB.glow,e.x+Math.cos(w)*.6,H*.92+Math.sin(w)*.14,e.z+.1,.5,.5,[0,0,1,1],[1,.85,.3],1)}}}

/* ================= 4. 羊王 ================= */
const _gtBoss=enBossAI;enBossAI=function(e,dt,d,ux,uz,sp){const m=e.st;if(m!=='reap'&&m!=='crack')return _gtBoss(e,dt,d,ux,uz,sp);
  const b=e.bf,rage=b?b.p>0:e.hp<e.max*.5,f=rage?.85:1,D0=e.dmg,B={pal:'fire',st:1},go=c=>{e.st='go';e.t=0;e.cd=c*(rage?.6:1)*(b?BF.cd[b.p]:1)};e.run=0;
  if(m==='reap'){   // 大鐮橫掃：腳邊、外圈輪流，一進一出
    const n=rage?4:3;if(e.k<n&&e.t>=e.k*1.0*f){const o=e.k%2;e.k++;e.atkT=.95*f;const x=e.x,z=e.z;if(!o)enCirc(x,z,4,.95*f,D0*1.1,e.id,{b:Object.assign({h:3.4,cr:.85},B),fn:()=>{shake=.4;sfx('crit')}});else for(let i=0;i<13;i++){const a=i/13*TAU;enCirc(x+Math.sin(a)*6.2,z+Math.cos(a)*6.2,1.8,.95*f,D0,e.id,i%3?{fx:'boom'}:{b:B})}}if(e.t>n*1.0*f+.8)go(1.3)}
  else{   // 連環爆竹：一串一串蜿蜒炸向你
    const n=rage?4:3;if(e.k<n&&e.t>=e.k*.55*f){const s=e.k%2?1:-1;e.k++;e.atkT=.5;let x=e.x,z=e.z,a=Math.atan2(P.x-x,P.z-z)+s*.7;for(let i=0;i<12;i++){const q=Math.atan2(P.x+(EN.mvx||0)*.3-x,P.z+(EN.mvz||0)*.3-z);let g=q-a;g=Math.atan2(Math.sin(g),Math.cos(g));a+=Math.max(-.34,Math.min(.34,g));x+=Math.sin(a)*1.55;z+=Math.cos(a)*1.55;const X=x,Z=z;enLater(i*.07,()=>EN&&e.st!=='dead'&&enCirc(X,Z,1.15,.85*f,D0*.9,e.id,{fx:'boom',fn:()=>{for(const c of['#ff3a2a','#ffd04a'])emit(X,.4,Z,c,4,4,.5,{up:4,gr:8});sfx('boom')}}))}}if(e.t>n*.55*f+1.9)go(1.4)}};
/* 萬羊奔騰：一排一排的羊衝過全場，留一條空隙 */
BF_S.herd=(e,b,D0)=>{const n=b.p>1?4:3,W=2.5,m=8;if(e.k<n&&e.t>=.3+e.k*1.9){const a=pick([0,1,2,3])*Math.PI/2+(b.p>1&&e.k%2?Math.PI/4:0),s=Math.sin(a),c=Math.cos(a),g=ri(2,m-3),L=VW>VH&&Math.abs(s)>.5?17:13;e.k++;e.atkT=1.2;gtBaa(.6,.7);sfx('elite');
    for(let i=0;i<m;i++){if(i===g||b.p<2&&i===g+1)continue;const o=(i-(m-1)/2)*W,x=P.x+c*o-s*L,z=P.z-s*o-c*L;tele('line',x,z,{a,w:W*.84,len:L*2,col:'#ff4a32'},1.15,()=>{if(!EN||!gtOn())return;gtPack(x,z,s,c,L,D0*1.05)})}}return e.t>.3+n*1.9+.9};
/* 一條道上的整群：領頭撞角羊，後面兩隻並排、前後交錯。命中只看有沒有站在道上（q.o 是偏離道中央多少，純畫面） */
function gtPack(x,z,s,c,L,D){const lo=SAVE.fxl==='lo',n=lo?4:6;for(let j=0;j<n;j++)for(const k of j&&!lo?[-1,1]:[0]){const o=k*.44+rnd(-.07,.07),b=.6+j*1.5+(k>0?.7:0)+rnd(-.15,.15);EN.gt.run.push({x:x-s*b+c*o,z:z-c*b-s*o,s,c,o,t:0,life:(L*2+b+3)/25,id:!j||!lo&&j===3&&k>0?'goatram':'goatman',D,ph:Math.random()*4,sc:rnd(.98,1.1)})}EN.gt.rum=Math.max(EN.gt.rum||0,(L*2+8)/25)}
function gtRun(dt){const S=EN.gt,R=S.run,V=25,lo=SAVE.fxl==='lo';if(S.rum>0){S.rum-=dt;shake=Math.max(shake,.22);if((S.rs=(S.rs||0)-dt)<=0){S.rs=.16;sfx('land');if(Math.random()<.5)gtBaa(rnd(.6,1.2),.35)}}
  for(let i=R.length-1;i>=0;i--){const q=R[i];q.t+=dt;q.x+=q.s*V*dt;q.z+=q.c*V*dt;if(Math.random()<dt*(lo?2:5))emit(q.x-q.s*.6,.15,q.z-q.c*.6,Math.random()<.5?'#d8c8b8':'#a8968a',1,2.2,.55,{up:2.4,gr:4});const dx=P.x-q.x,dz=P.z-q.z;if(EN.state==='fight'&&Math.abs(dx*q.s+dz*q.c)<1&&Math.abs(dx*q.c-dz*q.s+q.o)<1)enHurt(q.D,'goatking');if(q.t>q.life)R.splice(i,1)}}
{const f=ENX.draw;ENX.draw=(sh,lit,uv0)=>{if(gtOn())for(const q of EN.gt.run){if(SAVE.fxl!=='lo')ebUp(EB.glow,q.x-q.s*1.1,-.2,q.z-q.c*1.1-.06,2.6,1.7,uv0,[.62,.5,.42],.3);enMob({id:q.id,d:{},x:q.x,z:q.z,sc:q.sc,r:.5,st:q.id==='goatram'?'act':'go',run:1,atkT:0,ft:q.t*16+q.ph,ph:q.ph,face:q.s>=0?1:-1,hp:1,max:1,t:1,y:Math.abs(Math.sin(q.t*13+q.ph))*.45},sh,lit,uv0)}f(sh,lit,uv0)}}

/* ================= 5. 掉落、結算 ================= */
Object.assign(LOOK_SP,{h_bone:{sl:'head',n:GT_H.bone.n,how:'第一次打倒羊王'},h_obs:{sl:'head',n:GT_H.obs.n,how:'羊魔牧場隨機掉落'},h_lava:{sl:'head',n:GT_H.lava.n,how:'羊魔牧場隨機掉落（較稀有）'},h_gold:{sl:'head',n:GT_H.gold.n,how:'2027 新年限定：羊王或金羊掉落'},x_goat:{sl:'weapon',n:'羊王大鐮刀',how:`在羊魔牧場累積擊殺 ${GT.scythe} 隻`},backg_ram:{sl:'neck',n:'羊年紅披風',how:`在羊魔牧場累積擊殺 ${GT.cape} 隻`}});
Object.assign(LOOK_AR,{gt_bone:['h_bone'],gt_obs:['h_obs'],gt_lava:['h_lava'],gt_gold:['h_gold'],gt_scy:['x_goat'],gt_cape:['backg_ram']});
function gtRoll(L){for(const[k,p]of L){if(k==='gold'&&!GT.season()||gtOwn(k))continue;if(Math.random()<p)return k}return null}
function gtGive(k,at){if(gtOwn(k))return;lookGrant('gt_'+k);EN.gt.got.push('h_'+k);if(at&&!window.__noRender){toast('掉落造型「'+GT_H[k].n+'」！');floatTxt(at.x,3.4,at.z,GT_H[k].n,'#ffe08a','big');sfx('lvl')}}
/* 累積擊殺與里程碑造型 */
function gtKills(n){const B=gtRec(),S=EN.gt,k0=B.kills;B.kills+=n;if(k0<GT.cape&&B.kills>=GT.cape){lookGrant('gt_cape');S.got.push('backg_ram')}if(k0<GT.scythe&&B.kills>=GT.scythe){lookGrant('gt_scy');S.got.push('x_goat')}}
function gtRewards(win){const B=gtRec(),S=EN.gt;B.n++;if(win){B.win++;const t=Math.round(EN.t);B.t=B.t?Math.min(B.t,t):t;S.cry+=8;
    if(!gtOwn('bone'))gtGive('bone');else{let k=gtRoll(GT_R);if(!k&&!S.got.length&&B.dry>=GT.dry){const L=GT_R.map(q=>q[0]).filter(q=>!gtOwn(q)&&(q!=='gold'||GT.season()));k=L.length?pick(L):null}if(k)gtGive(k)}
    B.dry=S.got.length?0:B.dry+1}
  gtKills(EN.kills);SAVE.crystals+=S.cry;save()}
{const f=enEnd;enEnd=function(win){if(!gtOn())return f(win);if(EN.state==='end')return;EN.state='end';if(EN.gt.sv)return gsEnd();gtRewards(win);tel('gt_end',{ch:'goat',room:EN.kills,win:!!win,t:Math.round(EN.t),rlv:EN.lvl,cls:EN.cls,sch:EN.sch||'',by:EN.by||'',hurt:+((EN.hurtN||0)/EN.max).toFixed(2),got:EN.gt.got.join(' ')});if(!win){once(EN.hero,'Death_A',2);sfx('elite')}if(typeof uiEnd==='function')uiEnd(win);if(typeof cbTick==='function')cbTick(1);setTimeout(()=>{if(EN)gtResult(win)},win?900:1300)}}
const gtPic=(k,own)=>h('div',{cls:'gtI'+(own?'':' no')},h('i',{style:`background-image:url(${partThumb(k)})`}),h('b',null,LOOK_SP[k].n));
const gtHow=k=>{const B=gtRec();return k==='h_bone'?'第一次打倒羊王':k==='h_obs'||k==='h_lava'?'隨機掉落':k==='h_gold'?GT.season()?'新年限定掉落':'已停止掉落':k==='backg_ram'?Math.min(B.kills,GT.cape)+' / '+GT.cape+' 隻':Math.min(B.kills,GT.scythe)+' / '+GT.scythe+' 隻'};
const GT_K=['h_bone','h_obs','h_lava','h_gold','backg_ram','x_goat'],gtHas=k=>!!(SAVE.looks&&SAVE.looks[LOOK_SP[k].sl+':'+k]);
function gtResult(win){const B=gtRec(),S=EN.gt,cls=EN.cls;G.paused=true;const left=GT.dry+1-B.dry,more=GT_R.some(q=>!gtOwn(q[0])&&(q[0]!=='gold'||GT.season()));
  enShow(win?'羊年大吉！':'倒在牧場',win?'羊王倒下':'羊群 '+Math.min(EN.kills,GT.goal)+' / '+GT.goal,[h('div',{cls:'sheet enP'},h('div',{cls:'enSt'},...[['擊殺',EN.kills],['時間',dgMs(EN.t)],['等級',EN.lvl],['魂晶','+'+S.cry]].map(([a,b])=>h('div',null,h('b',null,b),h('small',null,a)))),
    S.got.length?h('div',{cls:'gtGot'+(S.got.length>2?' m n'+S.got.length:'')},...S.got.map(k=>gtPic(k,1))):null,S.got.length?h('p',{cls:'enNote gd'},'新造型已收進外觀頁的「幻化」'):h('p',{cls:'enNote'},win?more?`這場沒有掉新造型，最多再 ${Math.max(1,left)} 場必得`:'羊角已經全部收集完成':'打倒羊王才會掉羊角；擊殺數照樣累積'),
    h('p',{cls:'enNote'},`累積擊殺 ${B.kills} 隻`+(B.kills<GT.cape?`，${GT.cape} 隻送紅披風`:B.kills<GT.scythe?`，${GT.scythe} 隻送大鐮刀`:'')),
    win?h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:gsStart}},'繼續生存挑戰')):null,
    h('div',{cls:'row'},gtOpen()?h('button',{type:'button',cls:win?'btn':'btn gold',on:{click:()=>{enClean();gtStart(cls)}}},'再刷一場'):null,h('button',{type:'button',cls:'btn pri',on:{click:()=>{$('enCh').hidden=true;enLeave()}}},'返回營地')))])}

/* ================= 6. 入口 ================= */
const gtOpen=()=>GT.season()||gtRec().key>0;
function gtStart(cls){SAVE.enCls=cls;const B=gtRec();if(!GT.season())B.key=Math.max(0,B.key-1);save();enStart(cls,{rg:'goat',wave:1})}
{const f=enKill;enKill=function(e){const k=EN&&!EN.gt&&!EN.dg&&e.main&&e.st!=='dead'&&!GT.season()&&!gtRec().key;f(e);if(k&&Math.random()<GT.key){gtRec().key=1;save();toast('遠方傳來羊叫聲……營地出現了一扇紅色的門')}}}
function gtEntry(){const B=gtRec();let c=SAVE.enCls||'mage';const bd=h('div');showModal(...[h('div',{cls:'resHead'},h('small',null,GT.season()?'2027 羊年限定，到元宵 2/20':'門只會開這一次'),h('h2',null,'羊魔牧場')),
  h('ul',{cls:'dgUl'},h('li',null,`清掉 ${GT.goal} 隻羊魔，羊王就會出現，一場約 4 分鐘`),h('li',null,'開場直接選派別、送 6 個技能，帳號等級與裝備不算'),h('li',null,'打倒羊王後可以留下來生存，撐越久天梯越高')),
  h('div',{cls:'gtL'},...GT_K.map(k=>{const e=gtPic(k,gtHas(k));e.append(h('small',null,gtHas(k)?'已收集':gtHow(k)));return e})),
  h('div',{cls:'dgC'},...Object.keys(ED.classes).map(k=>h('button',{type:'button',cls:k===c?'on':'',on:{click:e=>{c=k;for(const b of e.currentTarget.parentNode.children)b.classList.toggle('on',b===e.currentTarget)}}},ED.classes[k].n))),
  h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{closeModal();gtStart(c)}}},'進入牧場')),h('p',{cls:'enNote'},B.win?`打倒羊王 ${B.win} 次，最快 ${dgMs(B.t)}，累積擊殺 ${B.kills} 隻`:'還沒打倒過羊王'),gsRec().t?h('p',{cls:'enNote'},`生存最佳 ${dgMs(gsRec().t)}，${gsNx(gsRec().t)}`):null,bd,
  h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉'))].filter(Boolean));if(scnOn())scWin('goat',{boss:'goatking'});gsBoard(bd,10)}
SC_FT.goat='r';SC_FX.goat='e';
GL_S.goat={r:[[346,14,.55,.5]],e:['#ff6a4a',5]};GL_B.goatking={r:[[346,48,.72,.72]],k:'flame',c:['#ff5a14','#ffe08a'],n:.5};GL_E.goatking=[[190,104],[213,104]];
/* 出征頁的入口：由 js/dodge.js 的 renderStages 呼叫，才會一起收進下方那一排 */
function gtStrip(s){if(!gtOpen())return;const B=gtRec(),n=GT_K.filter(gtHas).length;s.after(h('div',{cls:'idle enStrip gtStrip'},svg('crown'),h('div',null,h('b',null,'羊魔牧場',h('i',null,'新年')),h('span',null,`造型 ${n} / ${GT_K.length}`+(B.kills?`，擊殺 ${B.kills}`:'，羊年限定'))),h('button',{type:'button',cls:'btn gold sm',on:{click:gtEntry}},'前往')))}
CP_MD.push(['羊魔牧場','.gtStrip','sc_goat']);
/* 無邊際也戴得出羊角 */
{const f=enLook;enLook=function(){const L=f(),k=(SAVE.mog||{}).head;if(/^h_/.test(k||'')&&PT.meta.doll.f['f_'+k])L.head=k;return L}}
Object.assign(__en,{goat:gtStart,gtHerd,start:(...a)=>enStart(...a)});
