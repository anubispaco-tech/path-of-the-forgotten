/* 被遺忘者之路 · 無盡雪原：聖騎士、死靈法師、遊俠的技能與僕從（v1.13.0）
 * js/endless.js 在固定位置呼叫 ENX：basic 基本攻擊、tick 每格、kill／hit／hurt／dash 掛勾、zones 區域、draw 繪製 */
'use strict';
const ENX={basic:{},zones:{},zd:{},icon:k=>svg(k)};
const TK=TAU,enL=k=>EN.S[k]||0,enOk=e=>e.st!=='dead'&&e.st!=='spawn';
const enAng=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
Object.assign(EFX,{bh:['fx2',enCell(0,2)],bp:['fx2',enCell(1,2)],bn:['fx2',enCell(3,2)],sl:['fx2',enCell(2,3)]});
const snUV=(k,fl)=>{const f=SN_M.f[k];let a=f[0]/SN_M.w,c=(f[0]+f[2])/SN_M.w;if(fl)[a,c]=[c,a];return[a,1-(f[1]+f[3])/SN_M.h2,c,1-f[1]/SN_M.h2]};
const itUV=i=>[i%4/4+.004,1-((i>>2)+1)/2+.008,(i%4+1)/4-.004,1-(i>>2)/2-.008];
/* 雪堆在底座前方：上緣在樹幹位置、下緣往前拉到地面，才不會被影子切到 */
function snPut(b,q,w,uv,c,a){const k=SN_M.b[q.p]*q.h,t=q.h-k,z=q.z+k*1.09,l=ptLean(q.x,q.z)*q.h,u=w/2;ebPut(b,q.x-u-l,t,q.z,q.x+u-l,t,q.z,q.x-u,.03,z,q.x+u,.03,z,uv[0],uv[1],uv[2],uv[3],c[0],c[1],c[2],a,0)}
/* ---------- 場景 ---------- */
ENX.start=()=>Object.assign(EN,{min:[],pil:[],bxs:[],hawk:[],trap:[],arr:[],spinT:0,bw:0,bwT:2,aeT:0,veT:3,veil:0,sla:[]});
ENX.scene=()=>{ebNew('snow',PT.tex[rgNow().tex],'cut',420,0);const f=ebNew('snowF',PT.tex[rgNow().tex],'cut',30,3);f.m.transparent=true;f.m.depthWrite=false;ebNew('items',PT.tex.enitems,'mix',160,3.5);
  for(const[k,ro]of[['i',-.6],['h',3.2],['m',4.5]])if(PT.tex['bx_'+k]){const b=ebNew('bx_'+k,PT.tex['bx_'+k],'mix',8,ro);b.m.depthTest=false}};
/* Blender 逐格特效：正對鏡頭（鏡頭俯角 .74） */
const enBx=(k,x,z,dur,s)=>{if(SAVE.fxl==='lo'||!EB['bx_'+k]||EN.bxs.length>6)return false;EN.bxs.push({k,x,z,t:0,dur,s});return true};
function ebCam(b,x,y,z,w,hh,uv,a){const c=Math.cos(.74)*hh/2,s=Math.sin(.74)*hh/2,u=w/2;ebPut(b,x-u,y+c,z-s,x+u,y+c,z-s,x-u,y-c,z+s,x+u,y-c,z+s,uv[0],uv[1],uv[2],uv[3],1,1,1,a,0)}
const enPil=(x,z,s,c)=>EN.pil.push({x,z,s,c,t:0});
/* ---------- 共用掛勾 ---------- */
ENX.hit=(e,o,cr)=>{let k=1;const S=EN.S;if(o.ps){e.ps=Math.min(30,(e.ps||0)+o.ps);e.psT=4}
  if(e.brT>EN.t)k*=1.1+enL('brand')*.06;if(e.ps>0&&S.frail)k*=1+S.frail*.07;if(S.focus)k*=1+S.focus*.12*Math.min(1,Math.max(0,enD(e,P)-3)/6);
  if(S.brand&&(o.s==='hbolt'))e.brT=EN.t+4;if(cr&&S.bleed){e.burn=Math.max(e.burn,.35+S.bleed*.14);e.burnT=3;e.bleed=1}return k};
ENX.kill=e=>{const S=EN.S;if(e.ps>0){if(S.spread)for(const o of EN.en)if(o!==e&&enOk(o)&&enD(o,e)<2.9){o.ps=Math.min(30,(o.ps||0)+Math.ceil(e.ps*(.3+S.spread*.12)));o.psT=4;o.tick=.14}if(S.spread&&EN.fx.length<30)enFx('soul',e.x,e.z,3.4,{dur:.3});
    if(S.rot&&Math.random()<.25+S.rot*.1&&EN.zones.length<9)EN.zones.push({k:'pool',x:e.x,z:e.z,r:1.35*EN.area,t:0,dur:2.6,tk:0,m:.1+S.rot*.04,s:'rot'})}
  if(e.brT>EN.t&&S.brand)enLater(.05,()=>{enPil(e.x,e.z,2.6);enArea(e.x,e.z,1.5*EN.area,.35+S.brand*.16,{s:'brand'})});
  if(S.corpse&&Math.random()<.22+S.corpse*.06)enLater(.07,()=>{enFx('soul',e.x,e.z,4);enArea(e.x,e.z,1.6*EN.area,.7+S.corpse*.25,{s:'corpse'})});
  if(S.sbolt&&Math.random()<.10+S.sbolt*.04&&EN.min.length<16)enMin('skel',e.x,e.z,8);
  const hk={guard:.0022,shade:.004,summon:.0025,arrow:.003}[EN.sch];if(hk)EN.hp=Math.min(EN.max,EN.hp+EN.max*hk)};
ENX.hurt=(v,by)=>{const S=EN.S;if(EN.cls==='ranger'&&Math.random()<.2){EN.inv=.5;floatTxt(P.x,2.4,P.z,'閃避','#a8ffe0','big');return true}if(S.bulwark&&EN.bw){EN.bw=0;EN.bwT=11-S.bulwark;EN.inv=.6;EN.hp=Math.min(EN.max,EN.hp+EN.max*.06);burst({circ:[[P.x,P.z,2.6]],pal:'holy',st:3,h:3});enArea(P.x,P.z,2.8*EN.area,1+S.bulwark*.25,{kb:9,s:'bulwark'});sfx('shard');return true}
  if(EN.ult==='aegis'&&v>=EN.hp&&EN.aeT<=0){EN.aeT=45;EN.hp=EN.max*.4;EN.inv=2;burst({circ:[[P.x,P.z,4],[P.x,P.z,2,.06]],pal:'holy',st:3,h:5});enArea(P.x,P.z,4.5,4,{kb:12,s:'aegis'});banner('不滅聖盾','擋下致命一擊','#ffe08a');sfx('lvl');return true}
  if(S.thornA&&!(EN.cds.rf>0)){EN.cds.rf=.6;const k=EN.ult==='aegis'?2:1;enArea(P.x,P.z,2.6*EN.area,(1+S.thornA*.4)*k,{kb:6,s:'thornA'})}return false};
ENX.dashGo=()=>{const S=EN.S;EN.dhit=[];if(S.sstep){enFx('shadow',P.x,P.z,4.6);EN.sla.push({x:P.x,z:P.z,t:0,g:1});enArea(P.x,P.z,2.1*EN.area,1.4+S.sstep*.4,{s:'sstep'})}};
ENX.dashEnd=()=>{const S=EN.S;if(S.sstep){enFx('shadow',P.x,P.z,4.6);enArea(P.x,P.z,2.1*EN.area,1.4+S.sstep*.4,{s:'sstep'})}};
const _enSt=enStats;enStats=function(){_enSt();const S=EN.S;if(EN.sch==='guard'){const m=EN.max;EN.def*=.82;EN.max+=30;if(!EN.gdB){EN.gdB=1;EN.hp+=30}else if(EN.hp===m)EN.hp=EN.max}if(EN.ult==='aegis')EN.def*=.75;if(EN.cls==='necro'){EN.def*=EN.sch==='summon'?.76:.78;EN.max+=20;if(!EN.gdB){EN.gdB=1;EN.hp+=20}}if(EN.sch==='shade'){EN.crit+=.08;EN.def*=.82}if(EN.sch==='arrow')EN.def*=.7;if(S.bleed)EN.crit+=S.bleed*.04;if(S.charge)EN.dcd*=1-S.charge*.06;if(S.sstep)EN.dcd*=1-S.sstep*.07;if(EN.ult==='night')EN.crit+=.25};
/* ---------- 基本攻擊 ---------- */
const enCast=t=>once(EN.hero,'Spellcast_Shoot',t||.28);
ENX.basic.holy=(near,dt,A)=>{const w=EN.ult==='wings';if(!near||!enTimer('basic',ER.cd*(w?.67:1)))return;const L=enL('hbolt'),n=1+EN.multi+(w?2:0),a=enAng(P,near);EN.aim=a;enCast();
  for(let i=0;i<n;i++)enBolt(P.x,P.z,a+(i-(n-1)/2)*.17,{k:'bh',m:.75+L*.21,sz:2.2,sp:15,s:'hbolt',jp:1+Math.floor(L/2),seen:[],on:enJump})};
function enJump(b,e){if(EN.ult==='wings')EN.hp=Math.min(EN.max,EN.hp+EN.max*.0012);b.seen.push(e);if(b.jp<=0)return;let t=null,bd=5.2;for(const o of EN.en){if(!enOk(o)||b.seen.includes(o))continue;const d=enD(o,e);if(d<bd){bd=d;t=o}}if(t)enBolt(e.x,e.z,enAng(e,t),{k:'bh',m:b.m*.8,sz:1.7,sp:17,life:.5,s:b.s,jp:b.jp-1,seen:b.seen,hit:[e],on:enJump})}
ENX.basic.guard=(near,dt,A)=>{if(!near)return;const L=enL('gslash'),d=enD(near,P)-near.r,a=enAng(P,near),R=2.7*Math.sqrt(A);
  if(d<R-.2){if(!enTimer('basic',.74))return;EN.aim=a;enCast(.24);EN.fl2=(EN.fl2||0)^1;EN.sla.push({x:P.x,z:P.z,a,R,t:0,f:EN.fl2});const s=Math.sin(a),c=Math.cos(a);let n=0;for(const e of EN.en)if(enOk(e)){const dx=e.x-P.x,dz=e.z-P.z,q=Math.hypot(dx,dz);if(q<R+e.r&&(q<1||(dx*s+dz*c)/q>-.35)){enHit(e,1.25+L*.38,{x:P.x,z:P.z,kb:4,pop:2.6,s:'gslash'});n++}}
    if(EN.multi)enLater(.13,()=>{EN.sla.push({x:P.x,z:P.z,a,R,t:0,f:EN.fl2^1});for(const e of EN.en)if(enOk(e)&&enD(e,P)<R+e.r)enHit(e,(.5+L*.12)*EN.multi,{x:P.x,z:P.z,s:'gslash'})});if(n)EN.hp=Math.min(EN.max,EN.hp+EN.max*Math.min(.0045,.001*n));enPunch(n,1);sfx('hit')}
  else if(enTimer('basic',1.05)){EN.aim=a;enCast();enBolt(P.x,P.z,a,{it:3,m:.7+L*.18,pierce:3,sz:1.5,sp:13,life:.75,spin:14,r:.6,s:'gslash'})}};
ENX.basic.summon=(near,dt,A)=>{if(!near||!enTimer('basic',ER.cd))return;const L=enL('sbolt'),n=1+EN.multi,a=enAng(P,near);EN.aim=a;enCast();for(let i=0;i<n;i++)enBolt(P.x,P.z,a+(i-(n-1)/2)*.17,{k:'bg',m:.9+L*.25,pierce:1,sz:2.3,s:'sbolt'})};
ENX.basic.plague=(near,dt,A)=>{if(!near||!enTimer('basic',ER.cd))return;const L=enL('pbolt'),n=1+EN.multi,a=enAng(P,near);EN.aim=a;enCast();for(let i=0;i<n;i++)enBolt(P.x,P.z,a+(i-(n-1)/2)*.17,{k:'bp',m:.5+L*.13,ex:1.05*A,fx:'soul',ps:1+Math.ceil(L/2),sz:2.2,s:'pbolt'})};
const enArrow=(x,z,a,m,o)=>enBolt(x,z,a,Object.assign({it:2,m,sz:1.7,sp:20,life:.72,r:.34,s:'abolt'},o));
ENX.basic.arrow=(near,dt,A)=>{near=near||enNearest(P.x,P.z,13.5);if(!near||!enTimer('basic',ER.cd*.95))return;const L=enL('abolt'),n=1+EN.multi,a=enAng(P,near);EN.aim=a;enCast();
  for(let i=0;i<n;i++)enArrow(P.x,P.z,a+(i-(n-1)/2)*.13,1.2+L*.34,{pierce:Math.floor(L/2),on:enL('split')?(b,e)=>{if(b.sp2)return;b.sp2=1;const q=Math.atan2(b.dx,b.dz);for(const o of[-.55,.55])enArrow(e.x,e.z,q+o,.32+enL('split')*.1,{sz:1.2,life:.4,hit:[e],s:'split'})}:null})};
ENX.basic.shade=(near,dt,A)=>{if(!near||enD(near,P)>7.5||!enTimer('basic',.6))return;const L=enL('sblade'),n=3+EN.multi,a=enAng(P,near);EN.aim=a;enCast(.2);for(let i=0;i<n;i++)enBolt(P.x,P.z,a+(i-(n-1)/2)*.2,{it:1,m:.46+L*.145,sz:1.25,sp:17,life:.46,r:.36,s:'sblade'})};
/* ---------- 每格 ---------- */
ENX.tick=(dt,near,A)=>{const S=EN.S,U=EN.ult;if(EN.cds.rf>0)EN.cds.rf-=dt;if(EN.aeT>0)EN.aeT-=dt;
  // 聖騎士 · 審判
  if(S.hammer&&near&&enTimer('hammer',2.6)){const n=1+Math.ceil(S.hammer/2),a0=rnd(0,TK),ox=P.x,oz=P.z;for(let i=0;i<n;i++){const q0=a0+i/n*TK;enBolt(ox,oz,0,{it:0,m:.68+S.hammer*.15,pierce:999,life:2.5,sz:1.7*Math.sqrt(A),r:.62,spin:16,sp:0,s:'hammer',ag:0,rt:.5,mv:(b,d)=>{b.ag+=d;b.rt-=d;if(b.rt<=0){b.rt=.5;b.hit=null}const w=q0+b.ag*3.6,r=(.7+b.ag*1.75)*Math.sqrt(A);b.x=ox+(P.x-ox)*.5+Math.sin(w)*r;b.z=oz+(P.z-oz)*.5+Math.cos(w)*r}})}}
  if(S.smite&&near&&enTimer('smite',3)){const L=EN.en.filter(e=>enOk(e)&&enD(e,P)<11).sort((a,b)=>b.hp-a.hp).slice(0,2+S.smite);L.forEach((e,i)=>enLater(i*.07,()=>{enPil(e.x,e.z,3.4);enArea(e.x,e.z,1.15*A,1.2+S.smite*.25,{pop:3.4,s:'smite'});if(!i)sfx('crit')}))}
  if(S.cons&&near&&enTimer('cons',6))EN.zones.push({k:'holy',x:P.x,z:P.z,r:(2.4+S.cons*.15)*A,t:0,dur:4.4,tk:0,m:.36+S.cons*.1,s:'cons'});
  if(S.hwave&&near&&enTimer('hwave',3.2)){const a=enAng(P,near);for(const q of S.hwave>=4?[0,Math.PI]:[0])enBolt(P.x,P.z,a+q,{it:'sl',m:1+S.hwave*.27,pierce:999,sp:12,life:1.05,sz:4.4*Math.sqrt(A),r:1.35*Math.sqrt(A),s:'hwave'});sfx('shard')}
  if(U==='judge'&&near&&enTimer('judge',8)){const e=enDense(10,3.2)||near,x=e.x,z=e.z,R=3.7*A;EN.sla.push({w:6.4,x,z,t:0});for(let i=0;i<5;i++){const a=i/5*TK;enLater(.12+i*.03,()=>EN&&EN.sla.push({w:3.4,x:x+Math.sin(a)*R*.62,z:z+Math.cos(a)*R*.62,t:0}))}enLater(.26,()=>{burst({circ:[[x,z,R*.55],[x,z,R,.06]],pal:'holy',st:3,h:5});enArea(x,z,R,7.5,{kb:9,pop:5,slow:.8,slowT:2,s:'judge'});shake=.7;sfx('boom')})}
  // 聖騎士 · 守護
  if(S.bash&&near&&enD(near,P)<3.6&&enTimer('bash',4)){const a=enAng(P,near),s=Math.sin(a),c=Math.cos(a),R=3.7*A;burst({segs:[-.45,0,.45].map(q=>buRay(P.x,P.z,a+q,R,.4,.6)),pal:'holy',st:3,h:2.2,w:.16});let n=0;for(const e of EN.en)if(enOk(e)){const dx=e.x-P.x,dz=e.z-P.z,q=Math.hypot(dx,dz)||1;if(q<R+e.r&&(dx*s+dz*c)/q>.35){enHit(e,1.4+S.bash*.35,{x:P.x,z:P.z,kb:11,pop:3.4,slow:.93,slowT:1+S.bash*.12,s:'bash'});n++}}enPunch(n+2,3);sfx('boom')}
  if(S.spin){if(EN.spinT>0){EN.spinT-=dt;if(enTimer('spinT',.2/EN.cdK))enArea(P.x,P.z,2.5*A,.42+S.spin*.1,{kb:2.5,pop:1.6,s:'spin',wk:'holy'})}else if(near&&enD(near,P)<4&&enTimer('spin',5)){EN.spinT=1.3+S.spin*.12;sfx('shard')}}
  if(S.thornA&&enTimer('thornA',.5/EN.cdK)){const k=U==='aegis'?2:1,R=(2.1+S.thornA*.12)*A;for(const e of EN.en)if(enOk(e)&&enD(e,P)<R+e.r)enHit(e,(.2+S.thornA*.09)*k,{dot:1,s:'thornA'})}
  if(S.bulwark&&!EN.bw){EN.bwT-=dt;if(EN.bwT<=0){EN.bw=1;ringFx(P.x,P.z,1.6,'#ffe09a',.4)}}
  if(S.charge&&EN.dashT>0)for(const e of EN.en)if(enOk(e)&&!EN.dhit.includes(e)&&enD(e,P)<1.35+e.r){EN.dhit.push(e);enHit(e,1.4+S.charge*.4,{x:P.x-EN.ddx,z:P.z-EN.ddz,kb:11,pop:4,s:'charge'});enPunch(3,1)}
  if(U==='quake'&&near&&enD(near,P)<5&&enTimer('quake',6.5)){const R=4.7*A;EN.sla.push({x:P.x,z:P.z,h:1,t:0});enLater(.28,()=>{burst({circ:[[P.x,P.z,R*.5],[P.x,P.z,R,.07]],pal:'holy',st:3,h:4.4,cr:.9});enArea(P.x,P.z,R,7.5,{kb:9,pop:5,slow:.85,slowT:2,s:'quake'});shake=.75;sfx('boom')})}
  // 死靈法師 · 召喚
  if(EN.sch==='summon')enMinCare();
  if(S.hands&&near&&enTimer('hands',5.5)){const e=enDense(9,2.4)||near,x=e.x,z=e.z,R=2.5*A;if(!enBx('h',x,z,1.9,R/2.2))enFx('soul',x,z,6);enLater(.28,()=>{for(const o of EN.en)if(enOk(o)&&Math.hypot(o.x-x,o.z-z)<R+o.r)enHit(o,1.3+S.hands*.4,{slow:.96,slowT:1.6,pop:2,s:'hands'});enWave2(x,z,R,'soul');sfx('boom')})}
  if(U==='army'&&near&&enTimer('army',13)){for(let i=0;i<8;i++){const a=i/8*TK;enMin('skel',P.x+Math.sin(a)*2.2,P.z+Math.cos(a)*2.2,9)}enBx('h',P.x,P.z,1.9,1.5);sfx('elite')}
  // 死靈法師 · 瘟疫
  {const pk=(U==='pking'?1.6:1);EN.psK=(EN.psK||0)-dt;if(EN.psK<=0){EN.psK=.5;for(const e of EN.en)if(e.ps>0&&enOk(e)){e.psT-=.5;enHit(e,e.ps*.062*pk,{dot:1,s:'psn'});if(S.frail&&!e.boss){e.slow=Math.max(e.slowT>0?e.slow:0,S.frail*.06);e.slowT=Math.max(e.slowT,.7)}if(e.psT<=0)e.ps=0;else if(Math.random()<.35)emit(e.x+rnd(-.3,.3),1,e.z,'#c8e84a',1,.7,.5,{up:1.6})}}}
  if(S.cloud&&near&&enTimer('cloud',5)){const e=enDense(9,2.2)||near;EN.zones.push({k:'cloud',x:e.x,z:e.z,r:(2.1+S.cloud*.12)*A,t:0,dur:4.5,tk:0,m:.16+S.cloud*.05,s:'cloud'})}
  if(S.swarm&&near&&enTimer('swarm',3.4))for(let i=0;i<3+S.swarm;i++)enLater(i*.05,()=>enBolt(P.x,P.z,rnd(0,TK),{k:'bp',m:.4+S.swarm*.11,ps:2,sz:1.15,sp:8.5,life:2.6,s:'swarm',mv:enHome}));
  if(S.spit&&near&&enD(near,P)<7.5&&enTimer('spit',3.4)){const a=enAng(P,near),n=8+S.spit*2;for(let i=0;i<n;i++)enLater(i*.03,()=>enBolt(P.x+Math.sin(a)*.5,P.z+Math.cos(a)*.5,a+rnd(-.45,.45),{k:'bp',sp:rnd(8,12),life:.6*Math.sqrt(A),m:.2+S.spit*.05,ps:1,pierce:9,sz:rnd(1.5,2.4),r:.5,s:'spit'}));sfx('boom')}
  if(U==='pandemic'&&near&&enTimer('pandemic',9)){let n=0;for(const e of EN.en)if(e.ps>0&&enOk(e)&&enD(e,P)<13){const k=e.ps;e.ps=Math.ceil(k*.4);if(n++<14)enFx('soul',e.x,e.z,2.6+k*.09,{dur:.4});enHit(e,k*.62,{pop:3,s:'pandemic'})}if(n){shake=.5;EN.white=.2;sfx('boom')}else EN.cds.pandemic=1}
  if(U==='pking'&&enTimer('pking',.5/EN.cdK))for(const e of EN.en)if(enOk(e)&&enD(e,P)<3.3*A+e.r){e.ps=Math.min(30,(e.ps||0)+2);e.psT=4}
  // 遊俠 · 箭雨
  if(S.volley&&near&&enTimer('volley',4.6)){const e=enDense(11,2.3)||near;EN.zones.push({k:'arrows',x:e.x,z:e.z,r:(2.2+S.volley*.12)*A,t:0,dur:2.2,tk:0,m:.55+S.volley*.15,s:'volley'})}
  if(S.barrage&&near&&enTimer('barrage',3.6)){const a=enAng(P,near);for(let i=0;i<6+S.barrage*2;i++)enLater(i*.045,()=>enArrow(P.x,P.z,a+rnd(-.17,.17),.56+S.barrage*.135,{s:'barrage',sz:1.4,pierce:1}))}
  if(S.trapS){if(near&&EN.trap.length<5&&enTimer('trap',2.8))EN.trap.push({x:P.x,z:P.z,t:0});for(let i=EN.trap.length-1;i>=0;i--){const q=EN.trap[i];q.t+=dt;if(enD(q,P)>16){EN.trap.splice(i,1);continue}if(q.t>.4&&EN.en.some(e=>enOk(e)&&enD(e,q)<.95+e.r)){EN.trap.splice(i,1);enFx('frost',q.x,q.z,5);enArea(q.x,q.z,2*A,1.6+S.trapS*.45,{kb:7,pop:4,slow:.6,slowT:1.6,s:'trapS'});sfx('boom')}}}
  if(S.hawkS){const n=S.hawkS>=4?2:1;while(EN.hawk.length<n)EN.hawk.push({x:P.x,z:P.z,y:2.4,a:0,cd:rnd(.3,1),ph:EN.hawk.length*3});for(const w of EN.hawk){if(w.tg){const e=w.tg;if(!enOk(e)){w.tg=null;continue}const a=enAng(w,e),d=enD(w,e),v=17*dt;w.a=a;w.x+=Math.sin(a)*Math.min(v,d);w.z+=Math.cos(a)*Math.min(v,d);w.y=Math.max(.7,Math.min(w.y,.7+d*.35));if(d<.6){enHit(e,.9+S.hawkS*.3,{x:P.x,z:P.z,kb:3,pop:3,s:'hawkS'});w.tg=null;w.cd=1.15*EN.cdK}}
      else{const q=EN.t*1.7+w.ph,tx=P.x+Math.sin(q)*1.9,tz=P.z+Math.cos(q)*1.5,a=Math.atan2(tx-w.x,tz-w.z),d=Math.hypot(tx-w.x,tz-w.z);w.a=a;w.x+=(tx-w.x)*Math.min(1,dt*4);w.z+=(tz-w.z)*Math.min(1,dt*4);w.y+=(2.4-w.y)*Math.min(1,dt*4);if((w.cd-=dt)<=0&&near)w.tg=enNearest(P.x,P.z,10)}}}
  if(U==='rainall'&&near&&enTimer('rainall',9)){const T0=EN.en.filter(e=>enOk(e)&&Math.abs(e.x-P.x)<10&&Math.abs(e.z-P.z)<14);for(let k=0;k<3;k++)enLater(k*.28,()=>{for(let i=0;i<22;i++)EN.arr.push({x:P.x+rnd(-7,7),z:P.z+rnd(-10,8),t:-rnd(0,.2)});for(const e of T0)if(enOk(e)){EN.arr.push({x:e.x,z:e.z,t:0});enLater(.24,()=>enOk(e)&&enHit(e,2.1,{pop:2.4,s:'rainall'}))}enLater(.24,()=>{shake=Math.max(shake,.3);sfx('hit')})})}
  if(U==='pierceall'&&near&&enTimer('pierceall',4.5)){const e=enDense(11,1.6)||near,a=enAng(P,e);enBolt(P.x,P.z,a,{it:2,m:.01,pierce:999,sz:6,sp:46,life:.42,r:.1,s:'pierceall'});burst({segs:[buRay(P.x,P.z,a,17,.5,.8)],pal:'ice',st:5,h:2.4,w:.2});enLineHit(P.x,P.z,a,17,2.1*Math.sqrt(A),7.5,{s:'pierceall'});shake=Math.max(shake,.4);sfx('boom')}
  // 遊俠 · 影刃
  if(S.boomer&&near&&enTimer('boomer',2.8)){const n=1+Math.floor(S.boomer/2),a=enAng(P,near);for(let i=0;i<n;i++)enBolt(P.x,P.z,a+(i-(n-1)/2)*.42,{it:1,m:.85+S.boomer*.22,pierce:999,sz:2.2,spin:20,sp:15,life:1.7,r:.7,s:'boomer',ag:0,mv:(b,d)=>{b.ag+=d;if(b.ag>.55){if(!b.bk){b.bk=1;b.hit=null}const q=Math.atan2(P.x-b.x,P.z-b.z);b.dx=Math.sin(q);b.dz=Math.cos(q);b.sp=Math.min(18,(b.ag-.55)*40);if(Math.hypot(P.x-b.x,P.z-b.z)<.7)b.life=0}else b.sp=15*(1-b.ag/.6)}})}
  if(S.fan&&near&&enD(near,P)<6&&enTimer('fan',3.8)){const n=10+S.fan*2;for(let i=0;i<n;i++)enBolt(P.x,P.z,i/n*TK,{it:1,m:.55+S.fan*.14,pierce:1,sz:1.3,sp:15,life:.5*Math.sqrt(A),r:.4,s:'fan'});sfx('shard')}
  if(S.clone){const n=S.clone>=4?2:1;EN.cl=EN.cl||[];while(EN.cl.length<n)EN.cl.push({x:P.x,z:P.z,cd:rnd(.2,.8)});EN.cl.forEach((c,i)=>{const s=i?-1:1,tx=P.x+1.5*s,tz=P.z+.7,k=Math.min(1,dt*5);c.x+=(tx-c.x)*k;c.z+=(tz-c.z)*k;c.at=(c.at||0)-dt;if((c.cd-=dt)<=0){const e=enNearest(c.x,c.z,7.5);if(e){c.cd=.85*EN.cdK;c.at=.2;c.f=e.x>c.x?1:-1;const a=enAng(c,e);for(const q of[-.12,.12])enBolt(c.x,c.z,a+q,{it:1,m:.32+S.clone*.1,sz:1.1,sp:16,life:.5,s:'clone'})}}})}
  if(S.veil){if(EN.veil>0){EN.veil-=dt;EN.inv=Math.max(EN.inv,.1);if(Math.random()<dt*20)emit(P.x+rnd(-.6,.6),.5,P.z,'#8a6ac8',1,.8,.5,{up:1})}else{EN.veT-=dt;if(EN.veT<=0&&near&&enD(near,P)<2.4){EN.veT=12-S.veil;EN.veil=1.5;enFx('shadow',P.x,P.z,5);sfx('pick')}}const w=EN.veil>0;if(w!==!!EN.vS){EN.vS=w;enStats();if(w)EN.spd*=1.35}}
  if(U==='thousand'&&near&&enTimer('thousand',8)){for(let i=0;i<14;i++)enLater(i*.055,()=>{const L=EN.en.filter(e=>enOk(e)&&enD(e,P)<10.5);if(!L.length)return;const e=i%4===0?L.reduce((a,b)=>b.hp>a.hp?b:a):pick(L);EN.sla.push({x:e.x+rnd(-.6,.6),z:e.z+.3,t:0,g:1,a:rnd(0,TK),R:2});enFx('shadow',e.x,e.z,2.8,{dur:.24});enArea(e.x,e.z,.9*A,2.05,{s:'thousand'})});sfx('crit')}
  if(U==='night')for(const e of EN.en)if(enOk(e)&&enD(e,P)<5.6*A){e.slow=Math.max(e.slowT>0?e.slow:0,.4);e.slowT=Math.max(e.slowT,.3)}
  // 刀光、光柱等短效畫面
};
/* 自動追蹤最近的敵人 */
function enHome(b,dt){const e=enNearest(b.x,b.z,8);if(!e)return;const a=Math.atan2(b.dx,b.dz);let d=Math.atan2(e.x-b.x,e.z-b.z)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const q=a+Math.max(-7*dt,Math.min(7*dt,d));b.dx=Math.sin(q);b.dz=Math.cos(q)}
/* ---------- 僕從 ---------- */
const MIN_K={skel:{id:'minion',sc:.82,spd:5.4,r:.4,cd:.75},smage:{id:'courtnec',sc:.8,spd:5,r:.4,cd:1.3},golem:{id:'golem',sc:.95,spd:3.6,r:.75,cd:2.1},drag:{id:'wyrm',sc:.6,spd:4.4,r:.9,cd:2.4}};
function enMin(k,x,z,life){const K=MIN_K[k];EN.min.push({k,id:K.id,d:{},sc:K.sc,r:K.r,x,z,t:0,ft:rnd(0,4),face:1,st:'spawn',cd:rnd(.2,.8),life:life||1e9,ph:rnd(0,9),slot:rnd(0,TK),atkT:0,hitT:0,fz:0});emit(x,.2,z,'#9dff6a',7,2.4,.5,{up:2.6,gr:6})}
function enMinCare(){const c=k=>{let n=0;for(const m of EN.min)if(m.k===k&&m.life>1e8)n++;return n},S=EN.S,near=(k,n)=>{if(c(k)<n&&!(EN.cds['m'+k]>EN.t)){EN.cds['m'+k]=EN.t+.5;const a=rnd(0,TK);enMin(k,P.x+Math.sin(a)*1.5,P.z+Math.cos(a)*1.5)}};if(S.skel)near('skel',1+S.skel);if(S.smage)near('smage',1+Math.floor(S.smage/2));if(S.golemS)near('golem',1);if(EN.ult==='bdrag')near('drag',1)}
ENX.taunt=e=>{if(!EN.min)return null;for(const m of EN.min)if(m.k==='golem'&&m.st!=='spawn'&&Math.hypot(m.x-e.x,m.z-e.z)<3.6)return m;return null};
function enMins(dt){const S=EN.S,D0=1.28+enL('frenzy')*.2,hs=1+enL('frenzy')*.08;for(let i=EN.min.length-1;i>=0;i--){const m=EN.min[i],K=MIN_K[m.k];m.t+=dt;m.ft+=dt*(m.k==='drag'?5.5:9);m.life-=dt;if(m.atkT>0)m.atkT-=dt;if(m.life<=0){emit(m.x,.6,m.z,'#9dff6a',8,2,.5,{up:2});EN.min.splice(i,1);continue}if(m.st==='spawn'){if(m.t>.32){m.st='go';m.t=0}continue}m.cd-=dt*hs;const dp=enD(m,P);if(dp>15){m.x=P.x+rnd(-1.5,1.5);m.z=P.z+rnd(-1.5,1.5);continue}
    const rg=m.k==='smage'?8:m.k==='drag'?8.5:7,e=dp<10?enNearest(m.x,m.z,rg):null;let tx,tz,stop=.3;if(e&&m.k!=='smage'&&m.k!=='drag'){tx=e.x;tz=e.z;stop=e.r+K.r+.15}else{const o=m.k==='drag'?2.6:1.7;m.slot+=dt*.12;tx=P.x+Math.sin(m.slot)*o;tz=P.z+Math.cos(m.slot)*o}
    const dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz)||.01;m.run=0;if(d>stop){const v=K.spd*(dp>7&&!e?1.6:1)*dt;m.x+=dx/d*Math.min(v,d);m.z+=dz/d*Math.min(v,d);m.run=1;if(Math.abs(dx)>.1)m.face=dx>0?1:-1}
    if(e&&m.cd<=0){const q=enD(m,e);if(m.k==='skel'&&q<e.r+1.15){m.cd=K.cd;m.atkT=.25;m.face=e.x>m.x?1:-1;enHit(e,(S.skel?.85+S.skel*.23:.95)*(EN.ult==='army'?1.25:1)*D0,{x:m.x,z:m.z,kb:1.4,s:'min'})}
      else if(m.k==='smage'){m.cd=K.cd;m.atkT=.35;m.face=e.x>m.x?1:-1;enBolt(m.x,m.z,enAng(m,e),{k:'bn',m:(.75+S.smage*.22)*D0,pierce:2,sz:1.9,sp:14,s:'min'})}
      else if(m.k==='golem'&&q<e.r+1.6){m.cd=K.cd;m.atkT=.5;enLater(.22,()=>{enArea(m.x,m.z,2.1*EN.area,(1.4+S.golemS*.55)*D0,{kb:6,pop:4,s:'golemS'});sfx('boom')})}
      else if(m.k==='drag'){m.cd=K.cd;m.atkT=.7;m.face=e.x>m.x?1:-1;const t=enDense(10,1.8)||e,a=enAng(m,t);burst({segs:[-.22,0,.22].map(o=>buRay(m.x,m.z,a+o,8,.5,.6)),pal:'soul',st:4,h:2.4,w:.12});for(const o of[-.22,0,.22])enLineHit(m.x,m.z,a+o,8,1.2,3.6*D0,{slow:.5,s:'bdrag'});sfx('boom')}}
    for(let j=0;j<i;j++){const o=EN.min[j],ax=m.x-o.x,az=m.z-o.z,q=ax*ax+az*az,R=K.r+MIN_K[o.k].r;if(q<R*R&&q>1e-5){const l=Math.sqrt(q),k=(R-l)*.5;m.x+=ax/l*k;m.z+=az/l*k;o.x-=ax/l*k;o.z-=az/l*k}}}}
/* ---------- 區域 ---------- */
const enZoneHit=(q,dt,iv,o)=>{q.t+=dt;q.tk-=dt;if(q.tk<=0){q.tk=iv;for(const e of EN.en)if(enOk(e)&&Math.hypot(e.x-q.x,e.z-q.z)<q.r+e.r)enHit(e,q.m,Object.assign({s:q.s},o));return true}};
ENX.zones.holy=(q,dt)=>{if(enZoneHit(q,dt,.4,{dot:1})&&Math.hypot(P.x-q.x,P.z-q.z)<q.r)EN.hp=Math.min(EN.max,EN.hp+EN.max*.004*(1+enL('cons')*.25));if(Math.random()<dt*14){const a=rnd(0,TK),d=Math.sqrt(Math.random())*q.r;emit(q.x+Math.sin(a)*d,.1,q.z+Math.cos(a)*d,'#ffe08a',1,.4,.9,{up:2.2})}};
ENX.zones.cloud=ENX.zones.pool=(q,dt)=>{enZoneHit(q,dt,.5,{dot:1,ps:q.k==='pool'?1:2})};
ENX.zones.arrows=(q,dt)=>{enZoneHit(q,dt,.28,{pop:1.6});if(Math.random()<dt*34){const a=rnd(0,TK),d=Math.sqrt(Math.random())*q.r;EN.arr.push({x:q.x+Math.sin(a)*d,z:q.z+Math.cos(a)*d,t:0})}};
ENX.zd.holy=(q,a,uv)=>{const r=q.r*2.15;ebFlat(EB.glowF,q.x,.05,q.z,r*1.1,r*1.1,1,0,uv,[1,.7,.25],.55*a);ebFlat(EB.fx2u,q.x,.056,q.z,r,r,Math.cos(q.t*.5),Math.sin(q.t*.5),EFX.cv[1],[1.6,2.5,.22],.8*a)};
ENX.zd.cloud=(q,a,uv)=>{const r=q.r*2.1;ebFlat(EB.shadow,q.x,.034,q.z,r*1.1,r*1.1,1,0,uv,[.06,.09,0],a*.9);for(let i=0;i<3;i++){const w=q.t*(.5+i*.25)*(i&1?-1:1)+i*2;ebFlat(EB.fx2u,q.x,.055+i*.004,q.z,r*(1.05-i*.22),r*(1.05-i*.22),Math.cos(w),Math.sin(w),enCell(1,3),[1.5,1.15,.25],a*.6)}};
ENX.zd.pool=(q,a,uv)=>{const r=q.r*2;ebFlat(EB.shadow,q.x,.034,q.z,r,r,1,0,uv,[.07,.1,0],a);ebFlat(EB.fx2u,q.x,.055,q.z,r,r,Math.cos(q.t),Math.sin(q.t),enCell(1,3),[1.5,1.15,.25],a*.55)};
ENX.zd.arrows=(q,a,uv)=>{const r=q.r*2.15;ebFlat(EB.fx2u,q.x,.055,q.z,r,r,Math.cos(q.t*.6),Math.sin(q.t*.6),EFX.cg[1],[.5,1.2,1.1],.6*a)};
/* ---------- 繪製 ---------- */
const EN_GRN=[.62,1.28,.62];
ENX.item=(q,a,sh,uv0)=>{const an=q.spin?q.life*q.spin:0,dx=q.spin?Math.cos(an):q.dx,dz=q.spin?Math.sin(an):q.dz;
  if(q.it==='sl'){const c=Math.cos(-.75),s=Math.sin(-.75);ebFlat(EB.glowF,q.x,.1,q.z,q.sz*1.2,q.sz*1.2,1,0,uv0,[1,.7,.25],a*.5);ebFlat(EB.fx2,q.x,.8,q.z,q.sz,q.sz,q.dx*c-q.dz*s,q.dx*s+q.dz*c,EFX.sl[1],[1.5,1.15,.5],a);return}

  const g=q.it===1?[.55,.25,1]:q.it===2?[.25,.9,.65]:[1,.72,.3];ebFlat(sh,q.x,.03,q.z,q.sz*.8,q.sz*.45,1,0,uv0,[0,0,0],.6*a);ebFlat(EB.glow,q.x-q.dx*q.sz*.25,.78,q.z-q.dz*q.sz*.25,q.sz*(q.spin?1.3:1.7),q.sz*(q.spin?1.3:.55),dx,dz,uv0,g,a*.5);ebFlat(EB.items,q.x,.82,q.z,q.sz*1.25,q.sz*1.25,dx,dz,itUV(q.it),null,a)};
ENX.draw=(sh,lit,uv0)=>{const dt=G.paused?0:Math.min(.05,EN.dt||.016),S=EN.S,A=EN.area;
  for(const m of EN.min)enMob(m,sh,m.k==='drag'?[lit[0]*.7,lit[1]*1.15,lit[2]*.95]:[lit[0]*EN_GRN[0],lit[1]*EN_GRN[1],lit[2]*EN_GRN[2]],uv0),ebFlat(EB.glowF,m.x,.06,m.z,m.r*3.4,m.r*2.2,1,0,uv0,[.25,.8,.3],.55);
  for(let i=EN.bxs.length-1;i>=0;i--){const q=EN.bxs[i],K=BX.K[q.k];q.t+=dt;const f=Math.floor(q.t/q.dur*K.n);if(f>=K.n){EN.bxs.splice(i,1);continue}ebCam(EB['bx_'+q.k],q.x,K.y*q.s,q.z,K.w*q.s,K.w*q.s,bxUV(q.k,f),1)}
  for(let i=EN.pil.length-1;i>=0;i--){const q=EN.pil[i];q.t+=dt;const k=q.t/.42;if(k>=1){EN.pil.splice(i,1);continue}const a=k<.25?k*4:(1-k)/.75,w=q.s*(.75+.35*k);ebUp(EB.fx2,q.x,-.55,q.z+.1,w,w*1.55,enCell(3,3),[1.35,1.15,.8],a);ebUp(EB.glow,q.x,-.2,q.z,q.s*.3,9,uv0,[1,.85,.5],a*.8)}
  for(let i=EN.arr.length-1;i>=0;i--){const q=EN.arr[i];q.t+=dt;if(q.t<0)continue;const k=q.t/.24;if(k>=1.7){EN.arr.splice(i,1);continue}const y=Math.max(0,1-k)*8;if(k<1)ebUp(EB.items,q.x-y*.12,y,q.z,1.5,1.5,itUV(2),null,1,0,-1.72);else ebFlat(EB.glowF,q.x,.07,q.z,1.5,1.5,1,0,uv0,[.4,1,.75],(1.7-k)*1.2)}
  for(let i=EN.sla.length-1;i>=0;i--){const q=EN.sla[i];q.t+=dt;
    if(q.w){const k=Math.min(1,q.t/.2),o=q.t>.55?1-(q.t-.55)/.3:1;if(o<=0){EN.sla.splice(i,1);continue}const y=(1-k)*10,w=q.w*1.35;ebUp(EB.hfU,q.x,y-w*.12,q.z+.05,w,w,hfUV(3),null,o);ebUp(EB.glow,q.x,0,q.z,q.w*.35,q.w*1.9,uv0,[1,.75,.3],o*.7);continue}
    if(q.h){const k=q.t/.5;if(k>=1){EN.sla.splice(i,1);continue}const w=k<.45?-1.3+k*1.2:Math.min(.2,-1+(k-.45)*9);ebUp(EB.hfU,P.x,1.4,P.z-.1,6.4,6.4,hfUV(4),null,k>.8?(1-k)*5:1,0,1.6-w*1.3);continue}
    if(q.g){const k=q.t/.3;if(k>=1){EN.sla.splice(i,1);continue}enGhost(q.x,q.z,q.a>3?1:-1,3,(1-k)*.75);if(q.R)ebUp(EB.fx2,q.x,.1,q.z+.2,q.R*1.3,q.R*1.3,EFX.sl[1],[1,.6,1.5],1-k,0,q.a);continue}
    const k=q.t/.2;if(k>=1){EN.sla.splice(i,1);continue}const w=q.a+(q.f?1:-1)*(1.3-k*2.6),R=q.R*2.05,c=-Math.sin(.75),x=P.x+Math.sin(w)*q.R*.32,z=P.z+Math.cos(w)*q.R*.32,an=w-.75;ebFlat(EB.fx2,x,.7,z,R,R,Math.sin(an),Math.cos(an),EFX.sl[1],[1.5,1.2,.65],1.2*(1-k*k))}
  if(EN.spinT>0){const w=EN.t*15;for(let i=0;i<3;i++){const a=w+i/3*TK,R=1.65*A;ebFlat(EB.items,P.x+Math.sin(a)*R,.8,P.z+Math.cos(a)*R,1.9,1.9,Math.sin(a),Math.cos(a),itUV(7),null,1)}ebFlat(EB.fx1,P.x,.5,P.z,5*A,5*A,Math.cos(-w),Math.sin(-w),enCell(2,0),[1.2,1,.6],.7)}
  if(S.thornA){hfRing(P.x,P.z,(2.1+S.thornA*.12)*A,-EN.t*.5,.6)}
  if(EN.bw)ebUp(EB.glow,P.x,-.35,P.z+.1,3.1,3.2,uv0,[1,.7,.25],.45+.1*Math.sin(EN.t*5));
  if(EN.ult==='pking'){const R=6.8*A;ebFlat(EB.fx2u,P.x,.054,P.z,R,R,Math.cos(EN.t*.8),Math.sin(EN.t*.8),enCell(1,3),[1.5,1.2,.25],.6)}
  if(EN.ult==='night'){const R=11.6*A;ebFlat(sh,P.x,.028,P.z,R*1.15,R*1.15,1,0,uv0,[.05,0,.12],.75);ebFlat(EB.fx2u,P.x,.05,P.z,R*.92,R*.92,Math.cos(EN.t*.2),Math.sin(EN.t*.2),EFX.cv[1],null,.4)}
  if(EN.ult==='wings'){const f=1+Math.sin(EN.t*5)*.09;ebUp(EB.glow,P.x,.1,P.z-.2,3.6*f,3,uv0,[1,.75,.3],.35);ebUp(EB.hfW,P.x,-.15+f*.2,P.z-.15,5*f,3.7,hfUV(6),null,.95)}
  for(const q of EN.trap){ebFlat(EB.items,q.x,.06,q.z,1.5,1.5,1,0,itUV(5),null,Math.min(1,q.t*4));ebFlat(EB.glowF,q.x,.07,q.z,1.6,1.6,1,0,uv0,[.2,.9,.6],.3+.2*Math.sin(EN.t*6))}
  for(const w of EN.hawk){const f=.75+.25*Math.sin(EN.t*16+w.ph);ebFlat(sh,w.x,.03,w.z,1,.6,1,0,uv0,[0,0,0],.6);ebFlat(EB.items,w.x,w.y,w.z,1.75,1.75*(w.tg?.7:f),Math.sin(w.a),Math.cos(w.a),itUV(6),null,1)}
  if(EN.cl&&S.clone)for(const c of EN.cl){enGhost(c.x,c.z,c.f||1,c.at>0?3:EN.hero.cur==='Idle'?0:1+Math.floor(EN.t*7)%2,.7);ebFlat(sh,c.x,.03,c.z,1.3,.7,1,0,uv0,[.1,0,.2],.8)}
  for(const e of EN.en)if(e.ps>0&&enOk(e)){ebUp(EB.glow,e.x,.2,e.z+.1,1.5+e.ps*.05,1.6+e.ps*.05,uv0,[.55,.75,.08],Math.min(.55,.16+e.ps*.025))}};
/* 影分身、殘影：用主角自己的貼圖 */
function enGhost(x,z,fc,f,a){if(!EB.hero&&EN.tex){const b=ebNew('hero',EN.tex,'mix',26,1.5);b.m.depthWrite=false}const b=EB.hero,M0=PT.meta.c_hero_doll;if(!b)return;const C=PT.cfg.chars.hero_doll,u=C.h/M0.body,w=M0.w*u,hh=M0.h*u;let ua=f/8,ub=(f+1)/8;if(fc<0)[ua,ub]=[ub,ua];ebUp(b,x,-(M0.pad||0)*u,z,w,hh,[ua,0,ub,1],[.5,.32,.95],a)}
/* 僕從跟著主迴圈走 */
const _enEn=enEnemies;enEnemies=function(dt){_enEn(dt);if(EN&&EN.min.length)enMins(dt)};
/* 法師也換上 Blender 特效 */
const _enMet=enMeteor;enMeteor=function(x,z,r,m,dur,s,big){_enMet(x,z,r,m,dur,s,big);if(big&&EB.bx_m&&SAVE.fxl!=='lo'){EN.fall.pop();enLater(dur-.42,()=>enBx('m',x,z,1.75,r/2.5))}};
/* ---------- 通關獎勵：專屬武器外觀 ---------- */
Object.assign(LOOK_SP,{wfrost:{sl:'weapon',n:'永凍法杖',how:'用法師通關無盡雪原'},whammer:{sl:'weapon',n:'聖裁戰錘',how:'用聖騎士通關無盡雪原'},wscythe:{sl:'weapon',n:'收魂鐮刀',how:'用死靈法師通關無盡雪原'},wbow:{sl:'weapon',n:'影月長弓',how:'用遊俠通關無盡雪原'}});
Object.assign(LOOK_AR,{en_mage:['wfrost'],en_paladin:['whammer'],en_necro:['wscythe'],en_ranger:['wbow']});
/* 握點 g（由上往下的比例）、放大 s、握把左右位置 x、角度 a（站、走、攻擊） */
const DOLL_ENP={whammer:{g:.42,s:1.18,a:[16,24,58]},wfrost:{g:.46,x:.59,s:1.08,a:[13,19,36]},wscythe:{g:.4,s:1.08,x:.63,a:[4,10,44]},wbow:{g:.5,s:.95,x:.5,a:[12,16,26]}};
if(PT.meta.doll){const M=PT.meta.doll;for(const k in DOLL_EN){M.f['w_'+k]=DOLL_EN[k];M.weap[k]=Object.assign({h:1},DOLL_ENP[k])}}
const _enE=enEnd;enEnd=function(win){const c=EN&&EN.cls,go=EN&&EN.state!=='end'&&win&&!EN.cont,lv=EN&&({lava:'lv_',desert:'ds_'})[EN.rg];_enE(win);if(go){const n=lookGrant((lv||'en_')+c);if(n.length)EN.gift=n.join('、')}};
