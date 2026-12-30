/* 被遺忘者之路 · 亡者沙漠與遠征（v1.20.0）。設定在 data/endless6.js */
'use strict';
Object.assign(PT.cfg.chars,{jackal:{h:2.1},tombguard:{h:2.75},sunseer:{h:2.5,run:'a'},scarabqueen:{h:5.4},sandwyrm:{h:5.8},tombking:{h:6.9}});
Object.assign(PT.cfg.bossFace,{scarabqueen:'scarabqueen',sandwyrm:'sandwyrm',tombking:'tombking'});Object.assign(BU.K,{scarabqueen:['sand',3],sandwyrm:['sand',5],tombking:['blood',1]});
Object.assign(BU_COL,{sand:'#ffc060',void:'#c07aff',blood:'#ff4a4a'});
const rgDes=()=>RG.k==='desert',TKR=ED.trek,tkOn=()=>!!(EN&&EN.tk);
RG_TINT.desert=[[0,[1.16,1.04,.88],0],[5,[1.10,.94,.74],0],[9,[1.02,.80,.62],0],[13,[.86,.66,.66],0],[16,[.72,.60,.82],.05],[19,[.92,.58,.52],.4],[99,[.9,.52,.46],.6]];
RG_TINT.throne=[[0,[.92,.86,1.0],.1],[99,[.95,.72,.82],.5]];
/* 沙地：沙丘蓋住大半遺跡，沙紋慢慢流動 */
const DS_GF=EN_GF.replace('uniform float uB;','uniform float uB;uniform float uT2;').replace(/float s=smoothstep[\s\S]*?s\*\.62\);/,`float s=smoothstep(.34,.60,ns(p*.075+9.)*.66+ns(p*.22+3.)*.34);float dn=ns(p*.12+vec2(uT2*.02,0.));float rp=.5+.5*sin((p.y*3.1+p.x*.9)+ns(p*.45)*7.+uT2*.18);vec3 sand=mix(vec3(.60,.42,.24),vec3(.93,.73,.45),dn*.75+.22*rp*smoothstep(.2,.7,ns(p*.3+4.)))*(.90+.12*ns(p*3.3));c=mix(c*1.12,sand,s*.94);`).replace(/float w=ns\([\s\S]*?s\*\(smoothstep[^;]*;/,'float gu=ns(vec2(p.x*.25-uT2*.9,p.y*1.7+p.x*.3));c+=vec3(.16,.12,.07)*smoothstep(.66,.86,gu)*s;').replace('vec3(.03,.035,.07)','vec3(.09,.05,.025)');
{const f=enScene;enScene=function(){f();if(RG.k!=='desert'&&RG.k!=='throne')return;const o=EN.ground.material;if(rgDes()){EN.ground.material=new T.ShaderMaterial({uniforms:Object.assign(o.uniforms,{uT2:{value:0}}),vertexShader:TF_V,fragmentShader:DS_GF,depthWrite:false})}else{EN.ground.material=new T.ShaderMaterial({uniforms:o.uniforms,vertexShader:TF_V,fragmentShader:EN_GF.replace(/float s=smoothstep[\s\S]*?s\*\.62\);/,'float s=0.;').replace('vec3(.03,.035,.07)','vec3(.03,.01,.035)'),depthWrite:false})}
  EN.ground.material.uniforms.map.value=PT.tex[rgNow().floor];o.dispose();scene.background=new T.Color(rgNow().bg);moteMat.color.set(rgDes()?'#ffdf9a':'#ff8a9a')}}
{const f=enAssets;enAssets=cls=>{const r=rgNow(),x=RG.k==='desert'||RG.k==='throne';return Promise.all([f(cls),...(x?[ptLoad(r.floor,{mip:1,rep:'r'}),ptLoad(r.tex),ptLoad('quicksand')]:[])])}}
{const f=enClean;enClean=function(){const k=EN&&RG.k,r=EN&&rgNow();f();if(k==='desert'||k==='throne')for(const q of[r.tex,r.floor,'quicksand'])if(PT.tex[q])PT.tex[q].dispose();const s=$('enStorm');if(s)s.remove()}}
{const f=enNew;enNew=function(c,sv){const o=f(c,sv);o.qs=[];o.st0=0;return o}}
{const f=ENX.scene;ENX.scene=()=>{f();if(PT.tex.quicksand&&(rgDes()||RG.k==='throne'))ebNew('qs',PT.tex.quicksand,'mix',14,-1.6).m.depthWrite=false}}

/* ================= 1. 流沙、沙塵暴、沙中伏兵 ================= */
function dsSink(x,z,r,dur){if(!EN||!EB.qs&&!window.__noRender)return;const L=EN.qs;if(L.length>=10)L.shift();enPush({x,z},r*.4);L.push({x,z,r,t:0,dur:dur||9,a:rnd(0,TAU)})}
function dsStorm(dur){EN.storm={t:0,dur:dur||11,a:pick([.5,-.5,2.7,-2.7])+Math.PI/2};toastEn('沙塵暴！看不清楚，還會被風推著走');sfx('elite');let s=$('enStorm');if(!s&&$('enHud')){s=h('div',{id:'enStorm'},h('i'),h('i'));$('enHud').prepend(s)}if(s){s.style.setProperty('--u',(VW<VH?VW/13.8:VW/25)+'px');s.style.setProperty('--w',Math.sin(EN.storm.a)>0?1:-1);void s.offsetWidth;s.classList.add('on')}}
function dsTick(dt){const L=EN.qs,go=EN.state==='fight';let drag=0;for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t>q.dur){L.splice(i,1);continue}const k=Math.min(1,q.t/.9,(q.dur-q.t)*2);if(k<.6)continue;
    if(go&&EN.dashT<=0){const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz)||.01;if(d<q.r){drag=1;const f=(1.5+1.5*(1-d/q.r))*k;P.x+=dx/d*Math.min(d,f*dt)-(EN.mvx||0)*.34*dt;P.z+=dz/d*Math.min(d,f*dt)-(EN.mvz||0)*.34*dt;if(d<q.r*.34&&(q.h=(q.h||0)-dt)<=0){q.h=.6;const v=EN.inv;EN.inv=0;if(v<.3)enHurt(11*enDK(EN.wave)*.55,'sink');EN.inv=Math.max(v,EN.inv>.5?.18:EN.inv)}if(Math.random()<dt*14)emit(P.x+rnd(-.4,.4),.1,P.z,'#e8c07a',1,1.4,.4,{up:1.6,gr:6})}}
    for(const e of EN.en){if(e.boss||e.st==='dead'||e.st==='spawn'||e.d.fly||e.id==='goblin')continue;const dx=q.x-e.x,dz=q.z-e.z,d=Math.hypot(dx,dz)||.01;if(d<q.r){const f=(e.d.heavy?1:2.1)*k;e.x+=dx/d*Math.min(d,f*dt);e.z+=dz/d*Math.min(d,f*dt);e.slow=Math.max(e.slowT>0?e.slow:0,.45);e.slowT=Math.max(e.slowT,.15)}}}
  EN.drag=drag;
  for(const e of EN.en)if(e.d.suck&&e.st==='go'&&go&&EN.dashT<=0&&!(e.fz>0)){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d<3.2&&d>.6){P.x+=dx/d*.85*dt;P.z+=dz/d*.85*dt}}
  const s=EN.storm;if(s){s.t+=dt;const k=Math.min(1,s.t/1.5,(s.dur-s.t)/1.2);if(go&&EN.dashT<=0&&k>0){P.x+=Math.sin(s.a)*.75*k*dt;P.z+=Math.cos(s.a)*.35*k*dt}for(const b of EN.eb)b.x+=Math.sin(s.a)*.8*dt;if(Math.random()<dt*40)emit(P.x-Math.sin(s.a)*6+rnd(-3,3),rnd(.2,2.6),P.z+rnd(-8,6),'#f0cf92',1,6,.8,{up:.3});if(s.t>s.dur-1.1){const o=$('enStorm');if(o)o.classList.remove('on')}if(s.t>=s.dur)EN.storm=null}
  if(rgDes()&&Math.random()<dt*7)emit(P.x+rnd(-7,7),rnd(.1,1),P.z+rnd(-9,7),'#e8c88a',1,1.4,1.4,{up:.4})}
const _6Haz=enHazard;enHazard=function(dt){if(!rgDes()&&RG.k!=='throne')return _6Haz(dt);if(EN.state!=='fight')return;dt*=trN()>=8?1.5:1;const w=EN.wave;if(RG.k==='throne')return;
  EN.st0=(EN.st0||0)+dt;if(!EN.storm&&w>=4&&!EN.boss&&EN.st0>(w<8?46:36)){EN.st0=0;dsStorm(w<8?9:12)}
  EN.hazT-=dt;if(w<2||EN.hazT>0)return;EN.hazT=rnd(6,8.5)*Math.max(.5,1-(w-2)*.028)*(EN.boss?1.6:1);const D0=12*enDK(w),k=Math.random();
  if(w<5||k<.42){const n=1+(w>=6)+(w>=13);for(let i=0;i<n;i++){const a=rnd(0,TAU),d=i?rnd(3,5.5):rnd(0,2.2);enLater(i*.3,()=>dsSink(P.x+(EN.mvx||0)*.5+Math.sin(a)*d,P.z+(EN.mvz||0)*.5+Math.cos(a)*d,rnd(1.9,2.5),9))}}
  else if(k<.7){const a0=rnd(0,TAU),n=6+Math.min(5,w>>2);toastEn('沙底下有東西在動');for(let i=0;i<n;i++)enSpawnAt('scarab',P.x+Math.sin(a0+i/n*TAU)*3.6,P.z+Math.cos(a0+i/n*TAU)*3.6)}
  else{const a=rnd(0,TAU),n=9;let x=P.x-Math.sin(a)*7,z=P.z-Math.cos(a)*7;for(let i=0;i<n;i++)enLater(i*.2,()=>{const q=Math.atan2(P.x-x,P.z-z);x+=Math.sin(q)*1.9;z+=Math.cos(q)*1.9;enCirc(x,z,1.35,.85,D0,'sun',{b:{pal:'holy',st:3,h:4}})})}};   // 烈日光柱：追著你走
{const f=enStep;enStep=function(dt){f(dt);if(EN&&(rgDes()||EN.qs.length||EN.storm))dsTick(dt)};__en.step=enStep}
{const f=enKill;enKill=function(e){if(e.d&&e.d.rise&&!e.up&&!e.elite&&e.st!=='dead'&&EN.state==='fight'&&Math.random()<e.d.rise){e.up=1;e.hp=e.max*.4;e.max=e.hp;e.st='wind';e.t=0;e.wd=.9;e.fire=null;e.y=0;e.vy=0;e.burnT=0;e.lie=1;emit(e.x,.4,e.z,'#e8d8b0',8,2.4,.5,{up:2,gr:7});return}f(e)}}
Object.assign(__en,{sink:dsSink,storm:dsStorm});

/* ================= 2. 首領招式 ================= */
const _6Boss=enBossAI;enBossAI=function(e,dt,d,ux,uz,sp){if(e.id==='tombking'){const k=e.hp/e.max,p=k<ED.kingP[2][0]?2:k<ED.kingP[1][0]?1:0;if(p!==(e.kp||0)){e.kp=p;ED.moves.tombking=ED.kingP[p][1];if(e.st!=='go'){e.hide=0;e.st='go'}e.t=0;e.cd=1.5;e.k=0;banner('索爾維恩',p===1?'古王之力':'最後的怒吼','#ff4a5a');shake=.9;sfx('elite');EN.eb.length=0;EN.white=.3;for(const r of[4,7,10])ringFx(e.x,e.z,r,'#ff5a6a',.5);enWave2(e.x,e.z,6,'shadow');for(let i=0;i<4;i++)enSpawnAt(pick(rgNow().sum),e.x+Math.sin(i*1.57)*3.4,e.z+Math.cos(i*1.57)*3.4);return}}
  const m=e.st;if(!['sunspin','sinks','burrow','gale'].includes(m))return _6Boss(e,dt,d,ux,uz,sp);
  const rage=e.hp<e.max*.5,f=rage?.85:1,D0=e.dmg,K=BU.K[e.id]||['sand',5],B={pal:K[0],st:K[1]},go=c=>{e.st='go';e.t=0;e.hide=0;e.cd=c*(rage?.6:1)};e.run=0;
  if(m==='sunspin'){   // 日輪：四道光束一格一格轉，跟著空隙走
    if(!e.k){e.k=1;e.k2=0;e.va=Math.atan2(P.x-e.x,P.z-e.z)+Math.PI/4;e.vs=Math.random()<.5?1:-1}const n=rage?10:7;if(e.k2<n&&e.t>=e.k2*.42*f){const a=e.va+e.vs*e.k2*.3;e.k2++;e.atkT=.6;for(let i=0;i<4;i++)enLine(e.x,e.z,a+i*Math.PI/2,14,1.25,.85*f,D0,e.id,()=>{burst(Object.assign({segs:[buRay(e.x,e.z,a+i*Math.PI/2,14,0,.5)],h:2.6,w:.1},B));if(!i)sfx('boom')})}if(e.t>n*.42*f+1.1)go(1.4)}
  else if(m==='sinks'){   // 流沙陷阱：先困住你，再一發一發砸下來
    if(!e.k){e.k=1;e.k2=0;e.atkT=1;const g=rnd(0,TAU);for(let i=0;i<(rage?4:3);i++){const a=g+i/(rage?4:3)*TAU;dsSink(P.x+Math.sin(a)*3,P.z+Math.cos(a)*3,2.1,7)}}const n=rage?7:5;if(e.t>1.1&&e.k2<n&&e.t-1.1>=e.k2*.42*f){e.k2++;e.atkT=.4;enCirc(P.x+(EN.mvx||0)*rnd(0,.7),P.z+(EN.mvz||0)*rnd(0,.7),1.6,.95*f,D0,e.id,{b:B})}if(e.t>1.1+n*.42*f+.8)go(1.5)}
  else if(m==='burrow'){   // 鑽地：地面隆起一路追來，最後破土而出
    if(!e.k){e.k=1;e.k2=0;e.hide=0;emit(e.x,.3,e.z,'#e8c07a',26,5,.6,{up:4,gr:9});sfx('boom')}const T0=rage?2.7:2.1;if(e.t>.35&&e.t<T0){e.hide=1;const v=(rage?6.4:5.4)*dt;if(d>2.6){e.x+=ux*v;e.z+=uz*v}if(e.t-.35>=e.k2*.2){e.k2++;enCirc(e.x+ux*1.3,e.z+uz*1.3,1.15,.5,D0*.8,e.id,{fx:'boom'})}}
    if(e.t>=T0&&e.k===1){e.k=2;e.hide=1;e.lx=P.x+(EN.mvx||0)*.25;e.lz=P.z+(EN.mvz||0)*.25;enCirc(e.lx,e.lz,2.9,.95*f,D0*1.25,e.id,{b:Object.assign({h:4.4},B),fn:()=>{e.x=e.lx;e.z=e.lz;e.hide=0;shake=.7;sfx('boom');emit(e.x,.3,e.z,'#e8c07a',34,7,.7,{up:6,gr:10});if(rage)for(let i=0;i<10;i++)enEbolt(e.x,e.z,i/10*TAU,4.6,D0*.7,2.2)}})}if(e.k===2&&e.t>T0+.95*f+.9)go(1.5)}
  else{   // 沙刃風暴：三波扇形風刃，每波留兩道缺口；風把你往牠那邊拉
    if(!e.k){e.k=1;e.k2=0;e.atkT=2.2}if(e.t<2.4&&EN.dashT<=0&&EN.state==='fight'&&d>2.4){P.x-=ux*1.5*dt;P.z-=uz*1.5*dt}const n=rage?4:3;if(e.k2<n&&e.t>=.5+e.k2*.62*f){e.k2++;const a=Math.atan2(P.x-e.x,P.z-e.z),g=ri(2,6),g2=ri(8,12);for(let i=0;i<15;i++){if(i===g||i===g+1||i===g2||i===g2+1)continue;enEbolt(e.x,e.z,a+(i-7)*.17,5.2,D0*.75,2.4)}sfx('shard')}if(e.t>.5+n*.62*f+1)go(1.5)}};
{const f=enAdd;enAdd=function(id,x,z,o){const e=f(id,x,z,o);if(id==='tombking'){ED.moves.tombking=ED.kingP[0][1];e.hp=e.max=e.hp*1.55;e.sc*=1.06}if(EN.tk&&id!=='goblin'){const q=TKR.foe[EN.tk.s];e.hp=e.max=e.hp*q[0];e.dmg*=q[1];if(EN.tk.s===3&&e.boss&&EN.tk.bd)e.hp=e.max=Math.max(e.hp,Math.min(e.hp*8,EN.tk.bd*TKR.sec[EN.tk.w-1]))}return e};__en.add=(...a)=>enAdd(...a)}

/* ================= 3. 畫面 ================= */
{const f=ENX.draw;ENX.draw=(sh,lit,uv0)=>{const U=EN.ground.material.uniforms;if(U.uT2)U.uT2.value=EN.t;if(EB.qs)for(const q of EN.qs){const k=Math.min(1,q.t/.9,(q.dur-q.t)*2),s=q.r*2.2*(.4+.6*k),w=q.a-EN.t*1.1;ebFlat(sh,q.x,.034,q.z,s*1.2,s*1.2,1,0,uv0,[.05,.02,0],.8*k);ebFlat(EB.qs,q.x,.04,q.z,s,s,Math.cos(w),Math.sin(w),uv0,lit,k);ebFlat(EB.qs,q.x,.045,q.z,s*.6,s*.6,Math.cos(w*1.7),Math.sin(w*1.7),uv0,[lit[0]*.8,lit[1]*.8,lit[2]*.8],k*.75)}
  for(const e of EN.en){if(e.boss&&e.hide&&e.st==='burrow'){const p=1+.15*Math.sin(EN.t*18);if(EB.qs)ebFlat(EB.qs,e.x,.05,e.z,3.4*p,3.4*p,Math.cos(EN.t*3),Math.sin(EN.t*3),uv0,lit,.95);if(Math.random()<.5)emit(e.x+rnd(-.8,.8),.2,e.z,'#e8c07a',2,3,.5,{up:4,gr:9})}
    if(e.id==='tombking'&&!e.hide&&e.st!=='dead'){const n=8+2*(e.kp||0),R=3.1+(e.kp||0)*.35,y=2.9;for(let i=0;i<n;i++){const a=i/n*TAU+EN.t*(.5+.3*(e.kp||0)),x=e.x+Math.cos(a)*R,Y=y+Math.sin(a)*R;ebUp(EB.glow,x,Y-.6,e.z-.4,.55,1.5,uv0,[1,.22,.3],.8,0,a-Math.PI/2);ebUp(EB.glow,x,Y-.35,e.z-.39,.25,.9,uv0,[1,.8,.7],.9,0,a-Math.PI/2)}ebUp(EB.glow,e.x,y-R,e.z-.45,R*2.2,R*2.2,uv0,[.8,.08,.2],.4)}}
  f(sh,lit,uv0)}}
{const f=enMob;enMob=function(e,sh,lit,uv0){if(e.lie&&e.st!=='dead'){if(e.st==='wind'){const k=e.t/e.wd;const s=e.sc;e.sc=s*(.35+.65*k);f(e,sh,lit,uv0);e.sc=s;return}}f(e,sh,lit,uv0)}}
/* 專屬武器 */
const D6={frost:['mage','日曜法杖','裂魂法杖'],hammer:['paladin','日曜戰錘','裂魂戰錘'],scythe:['necro','日曜鐮刀','裂魂鐮刀'],bow:['ranger','日曜長弓','裂魂長弓']};
for(const k in D6){const[c,a,b]=D6[k],cn={mage:'法師',paladin:'聖騎士',necro:'死靈法師',ranger:'遊俠'}[c];LOOK_SP['d'+k]={sl:'weapon',n:a,how:`用${cn}通關亡者沙漠`};LOOK_SP['t'+k]={sl:'weapon',n:b,how:`用${cn}完成遠征`};LOOK_AR['ds_'+c]=['d'+k];LOOK_AR['tk_'+c]=['t'+k];if(PT.meta.doll)for(const q of['d','t']){PT.meta.doll.f['w_'+q+k]=DOLL_EN[q+k];PT.meta.doll.weap[q+k]=Object.assign({h:1},DOLL_ENP['w'+k])}}

/* ================= 4. 遠征：雪原 → 火山 → 沙漠（各 12 波、昇華）→ 王之試煉 ================= */
const tkRec=()=>SAVE.trk||(SAVE.trk={n:0,win:0,far:0,best:0,t:0,c:{}}),tkPos=k=>k.s>2?'王之試煉 '+k.w+' / 4':ED.regions[TKR.rg[k.s]].s+' '+k.w+' / 12';
function tkStart(cls){SAVE.enCls=cls;tkGo(cls,{s:0,w:1,hp:0,dm:0,rev:0,em:0,t:0,k:0,fb:TKR.fin.map(L=>pick(L))})}
/* 進入一個場景：等級、技能、裝備從頭來，只留昇華拿到的 */
function tkGo(cls,tk,keep){const o=Object.assign({rg:TKR.rg[tk.s],wave:1,tk,q0:tk.s>0&&!(keep&&keep.S)},keep||{});enStart(cls,o)}
{const f=enStart;enStart=function(cls,sv){if(sv&&sv.tk){const o={lastking:'tombking',scarabking:'scarabqueen',sanddragon:'sandwyrm'};sv.tk.fb=sv.tk.fb.map(k=>o[k]||k)}if(sv&&sv.tk)ED.regions.throne.pool=[...new Set(sv.tk.fb)];f(cls,sv)};__en.start=(...a)=>enStart(...a)}
{const f=enNew;enNew=function(c,sv){const o=f(c,sv);if(o.tk){o.tk=JSON.parse(JSON.stringify(o.tk));o.tk.w--;o.tr=0}return o}}
{const f=enStats;enStats=function(){f();const k=EN.tk;if(!k)return;EN.atk*=1+k.dm+k.em;const m=EN.max;EN.max+=k.hp;if(EN._tm!==EN.max){if(!EN._tm)EN.hp=Math.min(EN.max,(EN.hp||0)+k.hp);EN._tm=EN.max}EN.xpK*=k.s<3?TKR.xp:1}}
/* 橫幅文字換成遠征的波數 */
const tkBan=(fn,t1)=>{const b=banner;banner=(a,s,c)=>b(/^第 \d+ 波$/.test(a)?t1:a,/^撐過第/.test(s||'')?'場景通過':s,c);try{return fn()}finally{banner=b}};
{const f=enWave;enWave=function(){const k=EN.tk;if(!k)return f();k.w++;if(k.s<3){EN.wave=TKR.w[k.w-1]-1;tkBan(f,'第 '+k.w+' 波');if(k.w===1&&EN.q0){EN.q0=0;for(let i=0;i<TKR.lv;i++){EN.lvl++;EN.need=ER.xp(EN.lvl)}EN.queue.push('school',...Array(TKR.lv).fill('lv'))}return}
    /* 王之試煉：四隻首領連戰 */
    const last=k.w===4;EN.wave=last?20:19;for(const d of EN.drops)if(d.k==='xp')d.go=1;EN.hp=Math.min(EN.max,EN.hp+EN.max*(k.w===1?1:.3));EN.wt=0;EN.spawnT=4;EN.bossW=true;EN.bossDone=false;EN.evt=null;enSnap();ED.boss.pool=[k.fb[k.w-1]];EN.lastB=null;tel('en_wave',{ch:'en',room:EN.wave,hp:Math.round(EN.hp/EN.max*100),rlv:EN.lvl,t:Math.round(EN.t),tk:'3-'+k.w});banner(last?'最終王':'第 '+k.w+' 戰',last?'萬墓之主':'','#ff6a4a');if(EN.queue.indexOf('ult')<0&&!EN.ult&&EN.sch)EN.queue.push('ult');enLater(2.4,()=>enBoss())}}
{const f=enSpawnTick;enSpawnTick=function(dt){if(tkOn()&&EN.tk.s===3){const w=EN.wave,W=ED.waves;ED.waves=Array(20).fill(W[EN.tk.w-1]||W[0]);try{f(dt)}finally{ED.waves=W}}else f(dt)}}
{const f=enKill;enKill=function(e){if(tkOn()&&e.main&&e.st!=='dead')EN.tk.bd=Math.max((EN.tk.bd||0)*.7,e.max/Math.max(4,e.age-1));return tkOn()?tkBan(()=>f(e),''):f(e)}}
{const f=enSnap;enSnap=function(){if(!tkOn())return f();const o=SAVE.enRun;f();SAVE.tkRun=SAVE.enRun;SAVE.enRun=o||null;save()}}
{const f=enHudUpd;enHudUpd=function(){f();if(tkOn())$('enWv').textContent=tkPos(EN.tk)}}
{const f=enPause;enPause=function(){f();if(!tkOn())return;const o=$('enCh');if(o.hidden)return;const t=o.querySelector('h2');if(t)t.textContent='遠征 · '+tkPos(EN.tk)}}
{const f=enEnd;enEnd=function(win){const k=EN&&EN.tk;if(!k||EN.state==='end')return k?0:f(win);
  if(!win&&k.rev>0&&EN.hp<=0){k.rev--;EN.hp=Math.round(EN.max*TKR.rev);EN.inv=2.5;EN.white=.7;shake=.6;for(const r of[3,5,8])ringFx(P.x,P.z,r,'#ffe08a',.6);enArea(P.x,P.z,6,3,{kb:12,s:'gear'});EN.eb.length=0;floatTxt(P.x,3,P.z,'不滅魂火','#ffe08a','big');sfx('lvl');return}
  EN.state='end';const B=tkRec(),T1=Math.round(k.t+EN.t),pos=k.s*12+k.w;if(win&&k.s<3){B.far=Math.max(B.far,k.s+1);save();tel('en_wave',{ch:'en',room:EN.wave,hp:Math.round(EN.hp/EN.max*100),rlv:EN.lvl,t:Math.round(EN.t),tk:'asc'+k.s});setTimeout(()=>EN&&tkAsc(),500);return}
  B.n++;const nw=pos>B.best;B.best=Math.max(B.best,pos);let cry=0,gift='';if(nw)cry+=(pos-Math.max(0,B.last||0))*2;B.last=B.best;if(win){B.win++;B.t=B.t?Math.min(B.t,T1):T1;if(!B.c[EN.sch]){B.c[EN.sch]=T1;cry+=30}else B.c[EN.sch]=Math.min(B.c[EN.sch],T1);gift=lookGrant('tk_'+EN.cls).join('、')}SAVE.crystals+=cry;SAVE.tkRun=null;save();
  tel('en_end',{ch:'en',room:pos,win:!!win,t:T1,kills:k.k+EN.kills,rlv:EN.lvl,cls:EN.cls,sch:'trek_'+(EN.sch||''),by:EN.by||'',ult:EN.ult||'',tk:k.s+'-'+k.w});if(!win){once(EN.hero,'Death_A',2);sfx('elite')}setTimeout(()=>EN&&tkResult(win,cry,nw,T1,gift),win?900:1300)}}
const tkRow=(ic,n,d)=>h('div',{cls:'tkR'},svg(ic),h('div',null,h('b',null,n),h('span',null,d)));
/* 昇華：固定獎勵＋三選一 */
function tkAsc(){const k=EN.tk,cls=EN.cls,nx=ED.regions[TKR.rg[k.s+1]],fin=k.s===2,tk=Object.assign({},k,{s:k.s+1,w:1,t:k.t+EN.t,k:k.k+EN.kills});clearTels();EN.ck=performance.now();
  if(!fin){tk.hp+=TKR.hp;tk.dm=+(tk.dm+TKR.dm).toFixed(3)}
  const run={};if(fin)for(const q of['sch','ult','lvl','xp','need','reroll','S','C','gear','aw','ovr','K'])run[q]=JSON.parse(JSON.stringify(EN[q]==null?null:EN[q]));
  const go=gear=>{$('enCh').hidden=true;const keep=fin?run:gear?{gear:{[gear.slot]:gear}}:null;tel('en_asc',{ch:'en',room:k.s,p:gear?'gear':tk.rev>k.rev?'rev':'em'});fadeTo(true).then(()=>{enClean();tkGo(cls,tk,keep)})};
  const G=Object.values(EN.gear).sort((a,b)=>b.r-a.r||(b.lv||0)-(a.lv||0)),c='#ffd76a';
  const L=[];if(!fin&&G.length)L.push(enCard('chest','傳承裝備','從身上挑一件帶到下一個場景',c,'三選一',()=>{EN.ck=performance.now();enShow('傳承裝備','帶走哪一件',G.slice(0,5).map(it=>enCard(gearIc(it),it.n,enVal(it)+(it.fx.length?'；'+it.fx.map(q=>ED.fx[q].n).join('、'):''),D.RARITY[it.r].col,D.RARITY[it.r].n,()=>go(Object.assign({},it)),'')))},'r-l'));
  L.push(enCard('fire','覺醒餘燼','之後所有傷害 +'+Math.round(TKR.ember*100)+'%，一直保留到最後',c,'三選一',()=>{tk.em=+(tk.em+TKR.ember).toFixed(3);go()},'r-l'),enCard('soul','不滅魂火','倒下時復活一次，恢復 '+Math.round(TKR.rev*100)+'% 生命',c,'三選一',()=>{tk.rev++;go()},'r-l'));
  sfx('lvl');enShow(rgNow().won,fin?'最後的休整':'昇華',L,[h('p',{cls:'enNote'},fin?'下一站「王之試煉」：四隻首領連戰。等級、技能、裝備全部保留，生命補滿。':`已獲得：生命 +${TKR.hp}、傷害 +${Math.round(TKR.dm*100)}%（累計 +${tk.hp}、+${Math.round(tk.dm*100)}%）。下一站「${nx.n}」：等級、技能、裝備重新開始，可以重選派別，開場直接升 ${TKR.lv} 級。`)])}
function tkResult(win,cry,nw,t,gift){const k=EN.tk,B=tkRec(),cls=EN.cls;G.paused=true;enShow(win?'遠征完成':'遠征結束',win?'萬墓之主倒下':tkPos(k),[h('div',{cls:'sheet enP'},h('div',{cls:'enSt'},...[['進度',win?'全破':(k.s+1)+' / 4'],['時間',dgMs(t)],['擊殺',k.k+EN.kills],['等級',EN.lvl]].map(([a,b])=>h('div',null,h('b',null,b),h('small',null,a)))),
    cry?h('p',{cls:'enNote gd'},'獲得魂晶 ×'+cry):null,gift?h('p',{cls:'enNote gd'},'獲得專屬造型「'+gift+'」，可在外觀頁的幻化換上'):null,win&&B.t?h('p',{cls:'enNote'},'最快紀錄 '+dgMs(B.t)):!win?h('p',{cls:'enNote'},nw?'走得比以前都遠':'最遠：'+tkPos({s:Math.min(3,Math.floor((B.best-1)/12)),w:(B.best-1)%12+1})):null,
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{enClean();tkStart(cls)}}},'再遠征一次'),h('button',{type:'button',cls:'btn pri',on:{click:()=>{$('enCh').hidden=true;enLeave()}}},'返回營地')))])}
function tkEntry(){const B=tkRec(),sv=SAVE.tkRun,bd=h('div');let c=SAVE.enCls||'mage';const st=[['snow','雪原','12 波'],['lava','火山','12 波'],['desert','沙漠','12 波'],['throne','王之試煉','4 隻首領']];
  showModal(...[h('div',{cls:'resHead'},h('small',null,'全程約 20 分鐘，可分次玩'),h('h2',null,'遠征')),h('div',{cls:'tkM'},...st.map(([k,n,d],i)=>h('div',{cls:'rg-'+k+(B.far>i||i===3&&B.win?' ok':'')},h('b',null,n),h('small',null,d)))),
    h('ul',{cls:'dgUl'},h('li',null,'每過一個場景就昇華：永久增加生命與傷害，再從三樣裡挑一樣帶走'),h('li',null,'等級、技能、裝備重新開始，職業不變，派別可以重選'),h('li',null,'王之試煉不重置，四隻首領連戰，最後是萬墓之主')),
    sv?h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{closeModal();const s=JSON.parse(JSON.stringify(sv));enStart(s.cls,s)}}},'接著打：'+tkPos(sv.tk)+' · Lv '+sv.lvl)):null,
    h('div',{cls:'dgC'},...Object.keys(ED.classes).map(k=>h('button',{type:'button',cls:k===c?'on':'',on:{click:e=>{c=k;for(const b of e.currentTarget.parentNode.children)b.classList.toggle('on',b===e.currentTarget)}}},ED.classes[k].n))),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn '+(sv?'ghost':'gold'),on:{click:()=>{closeModal();tkStart(c)}}},sv?'放棄進度，重新出發':'出發')),B.n?h('p',{cls:'enNote'},B.win?`完成 ${B.win} 次 · 最快 ${dgMs(B.t)}`:'最遠：'+tkPos({s:Math.min(3,Math.floor((B.best-1)/12)),w:(B.best-1)%12+1})):null,bd,h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉'))].filter(Boolean));bdLoad(bd,'trek')}
{const f=renderStages;renderStages=function(){f();const s=document.querySelector('.enStrip');if(!s)return;const o=rgOpen('lava'),B=tkRec(),sv=SAVE.tkRun;s.after(h('div',{cls:'idle enStrip tkStrip'},svg('crown'),h('div',null,h('b',null,'遠征',h('i',null,'長征')),h('span',null,sv?'進行中：'+tkPos(sv.tk):o?B.win?'完成 '+B.win+' 次 · 最快 '+dgMs(B.t):'三大場景＋四王連戰':'通關雪原一次解鎖')),h('button',{type:'button',cls:'btn gold sm',disabled:!o,on:{click:tkEntry}},sv?'繼續':'前往')))}}

{const f=enPickSch;enPickSch=function(){f();if(!tkOn())return;const o=$('enCh'),n=o.querySelector('.enFoot .enNote');if(n)n.textContent='這個場景用這一派，昇華到下一個場景可以重選';o.querySelectorAll('.pc em').forEach(e=>{e.textContent='本場景'})}}
{const f=ENX.hit;ENX.hit=(e,o,cr)=>{const m=f(e,o,cr);return e.d.block&&!o.dot&&!(e.fz>0)&&(e.x<P.x)===(e.face>0)?m*(1-e.d.block):m}}
{const f=bgmWant;bgmWant=function(){const w=f();return w&&G.mode==='endless'&&EN&&EN.rg==='throne'?'epicf':w}}
