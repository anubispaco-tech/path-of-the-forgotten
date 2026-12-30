/* 被遺忘者之路 · 無盡模式：地區切換與熔岩火山（v1.18.0）。設定在 data/endless5.js */
'use strict';
Object.assign(PT.cfg.chars,{ashskel:{h:2.2},lavahound:{h:1.95},ashbat:{h:1.85,float:1},magslime:{h:1.7,run:'a'},firecult:{h:2.35},lavaimp:{h:2.0},obsknight:{h:2.75},maggolem:{h:3.2},magmaking:{h:5.6},salamander:{h:4.3}});
Object.assign(PT.cfg.bossFace,{magmaking:'magmaking',salamander:'salamander'});Object.assign(BU.K,{magmaking:['fire',1],salamander:['fire',1]});
/* ================= 1. 地區切換：把這一區的設定換進共用變數 ================= */
const RG={k:'',sel:'snow',snM:JSON.parse(JSON.stringify(SN_M)),tint:EN_TINT.slice(),cls:''};
const RG_TINT={lava:[[0,[1.12,1.0,.94],0],[5,[1.0,.88,.82],0],[9,[.90,.76,.70],0],[13,[.98,.74,.64],.1],[16,[1.0,.66,.56],.3],[19,[1.05,.56,.46],.55],[99,[1.0,.5,.42],.7]]};
const rgNow=()=>ED.regions[RG.k||'snow'],rgLava=()=>RG.k==='lava';
function rgSet(k){if(!ED.regions[k])k='snow';RG.k=k;const r=ED.regions[k];ED.waves=r.waves;ED.boss.pool=r.pool;ED.deco.length=0;ED.deco.push(...r.deco);const M={lava:VO_M,desert:DS_M,throne:TH_M}[k]||RG.snM;Object.assign(SN_M,{w:M.w,h2:M.h2,f:M.f,b:M.b});EN_TINT.length=0;EN_TINT.push(...(RG_TINT[k]||RG.tint))}
enChars=()=>{const r=rgNow(),L=[...r.chars,...r.pool];if(RG.k!=='snow'&&RG.cls==='necro')L.push('minion','courtnec','golem','wyrm');return[...new Set(L)]};
/* 火山地面：灰燼取代積雪，裂縫裡的岩漿一明一暗 */
const RG_GF=EN_GF.replace('uniform float uB;','uniform float uB;uniform float uT2;').replace(/float s=smoothstep[\s\S]*?s\*\.62\);/,`float s=smoothstep(.46,.74,ns(p*.075+9.)*.66+ns(p*.22+3.)*.34);float hot=clamp((c.r-c.b*1.25)*5.,0.,1.);vec3 ash=vec3(.34,.31,.30)*(.72+.3*ns(p*1.1)+.12*ns(p*4.3));c=mix(c,ash,s*.5);
  float vn=abs(ns(p*.16+vec2(3.,7.))-.5)+abs(ns(p*.55)-.5)*.35;float vein=smoothstep(.055,.0,vn)*(1.-s*.6);float pu=.65+.35*sin(uT2*1.3+ns(p*.3)*9.);`).replace(/float w=ns\([\s\S]*?s\*\(smoothstep[^;]*;/,'').replace('c*=uT;','c*=uT;c+=vec3(1.,.34,.06)*(hot*(1.-s)*.55*pu+vein*.62*pu)+vec3(.5,.10,.02)*smoothstep(.14,.0,vn)*.28*pu;').replace('vec3(.03,.035,.07)','vec3(.07,.022,.015)');
const _5Scene=enScene;enScene=function(){_5Scene();if(!rgLava())return;const o=EN.ground.material;EN.ground.material=new T.ShaderMaterial({uniforms:Object.assign(o.uniforms,{uT2:{value:0}}),vertexShader:TF_V,fragmentShader:RG_GF,depthWrite:false});EN.ground.material.uniforms.map.value=PT.tex.floor_volcano;o.dispose();scene.background=new T.Color(rgNow().bg);moteMat.color.set('#ff9a4a')};
enAssets=(f=>function(cls){RG.cls=cls;const r=rgNow();return Promise.all([f(cls),...(rgLava()?[ptLoad(r.floor,{mip:1,rep:'r'}),ptLoad(r.tex),ptLoad('lavapool')]:[])])})(enAssets);
const _5Start=enStart;enStart=function(cls,sv){rgSet(sv?sv.rg||'snow':RG.sel);_5Start(cls,sv)};
const _5New=enNew;enNew=function(c,sv){const o=_5New(c,sv);o.rg=RG.k;o.lp=[];return o};
const _5Add=enAdd;enAdd=function(id,x,z,o){const e=_5Add(id,x,z,o);const q=rgNow().k;if(q&&id!=='goblin'){e.hp=e.max=e.hp*q[0];e.dmg*=q[1]}return e};   // 進階地區：血 +28%、傷害 +25%
const _5Clean=enClean;enClean=function(){const l=rgLava()&&EN;_5Clean();if(l)for(const k of['vprops','floor_volcano','lavapool'])if(PT.tex[k])PT.tex[k].dispose()};

/* ================= 2. 岩漿池與噴發 ================= */
/* 池子只燙玩家；噴發的爆炸連怪一起炸（約打掉小怪半條命，值得引誘） */
function lvPool(x,z,r,dur){if(!rgLava()||!EN)return;const L=EN.lp;if(L.length>26)L.shift();L.push({x,z,r,t:0,dur,a:rnd(0,TAU)})}
function lvErupt(x,z,r,o){o=o||{};enCirc(x,z,r,o.warn||1.15,o.dmg,o.by||'lava',{fx:'boom',b:o.big?{pal:'fire',st:1,h:4.4}:null,fn:()=>{EN.er.push({x,z,r,t:0});if(EN.er.length>16)EN.er.shift();
  const s=enScale(EN.wave);for(const e of EN.en)if(enOk(e)&&!e.boss&&Math.hypot(e.x-x,e.z-z)<r+e.r)enHit(e,10*s*(e.elite?1.6:1)/EN.atk,{x,z,kb:6,pop:5,s:'erupt'});
  enWave2(x,z,r,'fire');emit(x,.3,z,'#ffb04a',12,4.5,.6,{up:5,gr:9});if(Math.abs(x-P.x)<9)shake=Math.max(shake,.16);if(!o.noPool)lvPool(x,z,r*.82,o.pool||4.5)}})}
const lvDmg=()=>12*enDK(EN.wave);
const _5Haz=enHazard;enHazard=function(dt){if(!rgLava())return _5Haz(dt);if(EN.state!=='fight')return;dt*=trN()>=8?1.5:1;EN.hazT-=dt;const w=EN.wave;if(w<2||EN.hazT>0)return;EN.hazT=rnd(5.5,8)*Math.max(.5,1-(w-2)*.03)*(EN.boss?1.5:1);const D0=lvDmg(),k=Math.random();
  if(w<5||k<.5){const n=2+Math.min(5,w>>2);for(let i=0;i<n;i++)enLater(i*.2,()=>{const s=i%2?1:.35;lvErupt(P.x+(EN.mvx||0)*rnd(0,.8)+rnd(-3.4,3.4)*s,P.z+(EN.mvz||0)*rnd(0,.8)+rnd(-3.6,3.6)*s,rnd(1.5,2),{dmg:D0})})}
  else if(k<.8){const a=rnd(0,Math.PI),x=P.x+rnd(-1,1),z=P.z+rnd(-1,1),s=Math.sin(a),c=Math.cos(a);   // 地裂：一條線依序噴發，變成岩漿河
    for(let i=-5;i<=5;i++)enLater((i+5)*.06,()=>lvErupt(x+s*i*2.1,z+c*i*2.1,1.35,{dmg:D0,warn:1.35,pool:5.5}))}
  else{const n=7,g=rnd(0,TAU);for(let i=0;i<n;i++){const a=g+i/n*TAU;if(i===0||i===3)continue;lvErupt(P.x+Math.sin(a)*4.1,P.z+Math.cos(a)*4.1,1.6,{dmg:D0,warn:1.3})}}};
const _5Step=enStep;enStep=function(dt){_5Step(dt);if(!EN||!EN.lp.length&&!EN.er)return;let on=0;for(let i=EN.lp.length-1;i>=0;i--){const q=EN.lp[i];q.t+=dt;if(q.t>q.dur){EN.lp.splice(i,1);continue}if(q.t>.25&&Math.hypot(P.x-q.x,(P.z-q.z)*1.05)<q.r*.86)on=1}
  EN.lvT=(EN.lvT||0)-dt;if(on&&EN.state==='fight'&&EN.dashT<=0&&EN.lvT<=0){EN.lvT=.55;const i=EN.inv;EN.inv=0;if(i<.3)enHurt(lvDmg()*.45,'lava');EN.inv=Math.max(i,EN.inv>.5?.18:EN.inv);emit(P.x,.4,P.z,'#ff9a3a',5,1.6,.5,{up:3})}
  if(rgLava()&&Math.random()<dt*9)emit(P.x+rnd(-7,7),.1,P.z+rnd(-9,7),Math.random()<.5?'#ff8a3a':'#ffc46a',1,.5,1.6,{up:1.7})};
Object.assign(__en,{step:enStep,start:(...a)=>enStart(...a),wave:()=>enWave(),clean:()=>enClean(),next:()=>enNext(),add:(...a)=>enAdd(...a),bossAt:k=>enBoss(k)});
/* 怪物特性：史萊姆與巨人死後留岩漿、獵犬衝刺留火痕、小鬼的岩漿球落地成池 */
const _5Kill=enKill;enKill=function(e){const d=e.st!=='dead';_5Kill(e);if(d&&EN&&e.d&&e.d.pool&&Math.random()<.55)lvPool(e.x,e.z,1.05*e.d.pool*(e.elite?1.3:1),3.5)};
const _5En=enEnemies;enEnemies=function(dt){_5En(dt);if(!EN||!rgLava())return;for(const e of EN.en){if(e.st==='act'&&e.d.trail&&(e.trT=(e.trT||0)-dt)<=0){e.trT=.16;lvPool(e.x,e.z,.62,2.2)}if(e.d.weave&&e.run&&!(e.fz>0)&&enOk(e)){const a=Math.atan2(P.x-e.x,P.z-e.z)+Math.PI/2,w=Math.sin(EN.t*2.8+e.ph)*1.3*dt;e.x+=Math.sin(a)*w;e.z+=Math.cos(a)*w}}};
const _5Circ=enCirc;enCirc=function(x,z,r,dur,dmg,by,o){if(rgLava()&&by==='lavaimp'){const f=o&&o.fn;o=Object.assign({},o,{fx:'boom',fn:()=>{f&&f();lvPool(x,z,r*.8,3)}})}return _5Circ(x,z,r,dur,dmg,by,o)};

/* ================= 3. 首領招式 ================= */
const _5Boss=enBossAI;enBossAI=function(e,dt,d,ux,uz,sp){const m=e.st;if(m!=='quakes'&&m!=='erupt'&&m!=='breath')return _5Boss(e,dt,d,ux,uz,sp);
  const rage=e.hp<e.max*.5,f=rage?.85:1,D0=e.dmg,go=c=>{e.st='go';e.t=0;e.cd=c*(rage?.6:1)};e.run=0;
  if(m==='quakes'){   // 重錘砸地：由內往外三圈，圈與圈之間是安全區
    if(!e.k){e.k=1;e.atkT=1.1*f;const x=e.x,z=e.z;enCirc(x,z,2.7,1.0*f,D0*1.2,e.id,{b:{pal:'fire',st:1,h:4},fn:()=>{shake=.6;sfx('boom')}});for(let q=1;q<=(rage?3:2);q++)enLater(.45*q*f,()=>{const R=2.7+q*2.75,n=Math.round(R*2.1);const g=rnd(0,TAU);for(let i=0;i<n;i++){if(i%Math.round(n/3)===0)continue;const a=g+i/n*TAU;lvErupt(x+Math.sin(a)*R,z+Math.cos(a)*R,1.25,{dmg:D0,by:e.id,warn:1.05*f,noPool:q<2,pool:3})}})}
    if(e.t>2.6*f)go(1.5)}
  else if(m==='erupt'){const n=rage?4:3;   // 岩漿從首領腳下一路噴向你
    if(e.k<n&&e.t>=e.k*.62*f){e.k++;e.atkT=.6;const a=Math.atan2(P.x+(EN.mvx||0)*.35-e.x,P.z+(EN.mvz||0)*.35-e.z)+(e.k>2?rnd(-.3,.3):0),x=e.x,z=e.z;for(let i=1;i<=8;i++)enLater(i*.075*f,()=>EN&&e.st!=='dead'&&lvErupt(x+Math.sin(a)*i*1.75,z+Math.cos(a)*i*1.75,1.15,{dmg:D0,by:e.id,warn:.95*f,pool:3.2,noPool:i%2}))}
    if(e.t>n*.62*f+1.5)go(1.5)}
  else{   // 熔岩吐息：扇形掃過，留下岩漿
    if(!e.k){e.k=1;e.va=Math.atan2(P.x-e.x,P.z-e.z);e.vs=Math.random()<.5?1:-1;e.atkT=2.4;e.k2=0}const n=rage?7:5;if(e.k2<n&&e.t>=e.k2*.3*f){const a=e.va+e.vs*(e.k2-(n-1)/2)*.3,x=e.x,z=e.z,i=e.k2++;enLine(x,z,a,11.5,1.5,.95*f,D0,e.id,()=>{const Q=BU.K[e.id]||['fire',1];burst({segs:[buRay(x,z,a,11.5,0,.6)],pal:Q[0],st:Q[1],h:2.8,w:.12});sfx('boom');if(i%2===0)for(let q=3;q<11;q+=2.6)lvPool(x+Math.sin(a)*q,z+Math.cos(a)*q,.95,3)})}
    if(e.t>n*.3*f+1.3)go(1.6)}};
/* 最後一戰固定是地區之王 */
const _5BossS=enBoss;enBoss=function(k){const r=rgNow(),L=ED.boss.pool;if(!r.last||k||EN.wave!==ER.goal||EN.cont)return _5BossS(k);ED.boss.pool=[r.last];EN.lastB=null;try{_5BossS(k)}finally{ED.boss.pool=L;EN.lastB=r.last}};

/* ================= 4. 畫面 ================= */
const _5Draw=ENX.draw;ENX.scene=(f=>()=>{f();EN.er=[];if(rgLava()&&PT.tex.lavapool)ebNew('lava',PT.tex.lavapool,'mix',60,-1.5).m.depthWrite=false})(ENX.scene);
ENX.draw=(sh,lit,uv0)=>{if(rgLava()&&EB.lava){const U=EN.ground.material.uniforms;if(U.uT2)U.uT2.value=EN.t;for(const q of EN.lp){const a=Math.min(1,q.t*5,(q.dur-q.t)*2),s=q.r*2.35*(.7+.3*Math.min(1,q.t*5)),p=.92+.08*Math.sin(EN.t*5+q.a*3),w=q.a+EN.t*.12;ebFlat(EB.glowF,q.x,.036,q.z,s*1.25,s*1.25,1,0,uv0,[1,.36,.08],.4*a);ebFlat(EB.lava,q.x,.042,q.z,s,s,Math.cos(w),Math.sin(w),uv0,[p,p,p],a)}
    const dt=G.paused?0:1/60;for(let i=EN.er.length-1;i>=0;i--){const q=EN.er[i];q.t+=dt;const k=q.t/.62;if(k>=1){EN.er.splice(i,1);continue}const c=Math.min(3,Math.floor(k*4)),a=k<.6?1:(1-k)/.4;ebUp(EB.fx1,q.x,-.3,q.z+.1,q.r*1.9,q.r*(3+2.2*Math.sin(k*Math.PI)),enCell(1,1),[1.6,.5,.1],a*.62);ebUp(EB.glow,q.x,-.4,q.z,q.r*1.6,q.r*6.5*(1-k*.4),uv0,[1,.45,.12],a*.5);ebUp(EB.fx3,q.x,.1,q.z+.15,q.r*2.3,q.r*2.3,enCell(c,0),null,a*.7)}}
  _5Draw(sh,lit,uv0)};

/* ================= 5. 入口、紀錄、獎勵 ================= */
const rgKey=()=>EN?EN.rg||'snow':RG.sel;
enBest=(f=>()=>{const k={lava:'enL',desert:'enD'}[rgKey()];return k?SAVE[k]||(SAVE[k]={wave:0,t:0,kills:0,runs:0,win:0}):f()})(enBest);
const rgOpen=k=>k==='desert'?!!(SAVE.enL&&SAVE.enL.win||SAVE.trk&&SAVE.trk.far>=2):k==='lava'?!!(SAVE.en&&SAVE.en.win):true;
const _5Ent=enEntry;enEntry=function(){if(!rgOpen(RG.sel))RG.sel='snow';_5Ent();const cl=document.querySelector('.enTr');if(!cl)return;const r=ED.regions[RG.sel],sheet=cl.parentNode;sheet.querySelector('.resHead h2').textContent=r.n;sheet.querySelector('.enNote').textContent=r.d+' 帳號等級與裝備不算，人人從零開始。';
  cl.before(h('div',{cls:'enRg'},...Object.keys(ED.regions).filter(k=>!ED.regions[k].hid).map(k=>{const q=ED.regions[k],o=rgOpen(k);return h('button',{type:'button',cls:'rg-'+k+(k===RG.sel?' on':''),disabled:!o,on:{click:()=>{RG.sel=k;enTr=0;closeModal();enEntry()}}},h('b',null,q.s),h('small',null,o?'':k==='lava'?'通關雪原解鎖':'通關火山解鎖'))})));
  const go=sheet.querySelector('.btn.gold');if(go&&SAVE.enRun)go.textContent=`接著打：${ED.regions[SAVE.enRun.rg||'snow'].s} 第 ${SAVE.enRun.wave} 波 · Lv ${SAVE.enRun.lvl}`};
Object.assign(LOOK_SP,{vfrost:{sl:'weapon',n:'熔心法杖',how:'用法師通關熔岩火山'},vhammer:{sl:'weapon',n:'炎獄戰錘',how:'用聖騎士通關熔岩火山'},vscythe:{sl:'weapon',n:'焚魂鐮刀',how:'用死靈法師通關熔岩火山'},vbow:{sl:'weapon',n:'烈焰長弓',how:'用遊俠通關熔岩火山'}});
Object.assign(LOOK_AR,{lv_mage:['vfrost'],lv_paladin:['vhammer'],lv_necro:['vscythe'],lv_ranger:['vbow']});
if(PT.meta.doll)for(const k of['frost','hammer','scythe','bow']){PT.meta.doll.f['w_v'+k]=DOLL_EN['v'+k];PT.meta.doll.weap['v'+k]=Object.assign({h:1},DOLL_ENP['w'+k])}
