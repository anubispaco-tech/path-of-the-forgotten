/* 被遺忘者之路 · 走位生存（v1.19.0）：不能攻擊，只能閃。3 顆心、圓形場地、每 20 秒換一種考驗
 * 沿用無盡模式的引擎（EN.dg 有值＝這個模式），場景用熔岩火山 */
'use strict';
const DG={R:7.6,ph:20,cd:2.6,inv:1.5,medal:[[60,'銅牌','#d08a4a'],[120,'銀牌','#cfd8e6'],[180,'金牌','#ffd04a'],[240,'王者','#ff8ad0']]};
const dgRec=()=>SAVE.dg||(SAVE.dg={s:0,t:0,n:0,m:0}),dgOn=()=>!!(EN&&EN.dg);
const dgMs=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let dgGo=false;
{const f=enChars;enChars=()=>dgGo||dgOn()?ED.regions.lava.pool.slice():f()}
function dgStart(){dgGo=true;const s=RG.sel;RG.sel='lava';enStart(SAVE.enCls&&ED.classes[SAVE.enCls]?SAVE.enCls:'ranger');RG.sel=s}
{const f=enNew;enNew=(c,sv)=>{const o=f(c,sv);if(dgGo){o.dg={sc:0,ph:-1,pt:0,act:[],gz:0,ch:0,cT:0,orbT:2,orbs:[],best:0,gn:0};dgGo=false}else SAVE.enCls=c;return o}}
{const f=enStats;enStats=function(){f();if(dgOn()){EN.max=3;EN.dcd=DG.cd}}}
{const f=enWave;enWave=function(){if(!dgOn())return f();EN.wave=7;EN.wt=0;EN.hp=3;EN.state='fight';EN.map=new Map();EN.max=3;$('enHud').classList.add('dg');$('enHint').textContent=document.body.classList.contains('desk')?'WASD 或按住滑鼠移動，這裡不能攻擊；空白鍵或右鍵衝刺':'拖曳移動，這裡不能攻擊；危險時按衝刺';dgHud();tel('dg_start',{ch:'dg',room:0})}}
/* 場地裡不要有石頭 */
{const f=enChunk;enChunk=function(cx,cz){return dgOn()?[]:f(cx,cz)}}
{const f=enSnap;enSnap=function(){if(!dgOn())f()}}

/* ---------- 受傷、擦身 ---------- */
{const f=enHurt;enHurt=function(v,by){if(!dgOn())return f(v,by);if(EN.state!=='fight'||EN.inv>0||EN.god)return;EN.hp--;EN.inv=DG.inv;EN.by=by;EN.dg.ch=0;EN.dg.hurt=(EN.dg.hurt||0)+1;for(let i=EN.eb.length-1;i>=0;i--)if(enD(EN.eb[i],P)<4)EN.eb.splice(i,1);ringFx(P.x,P.z,4,'#ffffff',.4);shake=.6;sfx('hurt');flash(EN.hero,[1,.3,.3],1);EN.flT=.2;$('enVig').classList.remove('on');void $('enVig').offsetWidth;$('enVig').classList.add('on');dgHud();if(EN.hp<=0)dgEnd()}}
function dgGraze(p){const d=EN.dg;if(EN.state!=='fight'||EN.inv>0&&EN.dashT<=0)return;d.ch=Math.min(8,d.ch+1);d.cT=3.5;d.gn++;const v=p*d.ch;d.sc+=v;sfx('xp');floatTxt(P.x+rnd(-.4,.4),2.5,P.z,'擦身 +'+v,d.ch>4?'#ffb04a':'#9fe8ff',d.ch>4?'big':'');emit(P.x,.9,P.z,'#bfeaff',6,3,.3,{up:1})}
function dgCirc(x,z,r,dur,o){enCirc(x,z,r,dur,1,'dg',Object.assign({fx:'boom'},o,{fn:()=>{const d=Math.hypot(P.x-x,P.z-z);if(d>=r+.12&&d<r+.75)dgGraze(20);if(o&&o.pool)lvPool(x,z,r*.8,o.pool);if(r>1.4)enWave2(x,z,r,'fire')}}))}
function dgLine(x,z,a,len,w,dur){enLine(x,z,a,len,w,dur,1,'dg',()=>{const s=Math.sin(a),c=Math.cos(a),q=Math.abs((P.x-x)*c-(P.z-z)*s),al=(P.x-x)*s+(P.z-z)*c;if(al>0&&al<len&&q>=w/2+.15&&q<w/2+.7)dgGraze(20);burst({segs:[buRay(x,z,a,len,0,w*.42)],pal:'fire',st:1,h:2.2,w:.12})})}
const dgRim=(a,r)=>[Math.sin(a)*(r||DG.R),Math.cos(a)*(r||DG.R)],dgAim=(x,z,l)=>Math.atan2(P.x+(EN.mvx||0)*(l||0)-x,P.z+(EN.mvz||0)*(l||0)-z);
const dgShot=(x,z,a,sp,s)=>enEbolt(x,z,a,sp,1,s||1.7);

/* ---------- 考驗：f(強度 0～1, 狀態) 回傳到下一次的秒數 ---------- */
const DGP={
  spiral:{n:'螺旋彈幕',f:(k,s)=>{s.a=(s.a||0)+.42;const n=2+Math.round(k*2);for(let i=0;i<n;i++)dgShot(0,0,s.a+i/n*TAU,2.6+k*1.8);return .24-.08*k}},
  rings:{n:'環形彈幕',f:(k,s)=>{const n=16+Math.round(k*10),g=rnd(0,TAU),gap=ri(0,n-1);for(let i=0;i<n;i++){const d=(i-gap+n)%n;if(d<2)continue;dgShot(0,0,g+i/n*TAU,2.4+k*1.9)}return 1.35-.45*k}},
  aim:{n:'八方狙擊',f:(k,s)=>{const[x,z]=dgRim(rnd(0,TAU));const a=dgAim(x,z,.35),n=k>.5?5:3;for(let i=0;i<n;i++)dgShot(x,z,a+(i-(n-1)/2)*.17,3.4+k*2.2);return 1-.56*k}},
  wall:{n:'彈牆',f:(k,s)=>{const a=(s.i=(s.i||ri(0,3))+ri(1,3))*Math.PI/2,ux=Math.sin(a),uz=Math.cos(a),g=rnd(-4.2,4.2),w=1.75-.35*k;for(let u=-7.2;u<=7.2;u+=.82){if(Math.abs(u-g)<w)continue;dgShot(-ux*8.6+uz*u,-uz*8.6-ux*u,a,3.3+k*1.2,1.6)}return 2.3-.8*k}},
  chase:{n:'追魂圈',f:(k,s)=>{dgCirc(P.x+(EN.mvx||0)*rnd(0,.55),P.z+(EN.mvz||0)*rnd(0,.55),1.35+.25*k,.95-.18*k);return .62-.28*k}},
  cracks:{n:'地裂',f:(k,s)=>{const n=2+Math.round(k*2),m=Math.random()<.5,g=rnd(0,Math.PI);for(let i=0;i<n;i++){const a=m?g:g+i/n*Math.PI,o=m?(i-(n-1)/2)*3.4+rnd(-.4,.4):rnd(-1,1),x=P.x*.6+Math.cos(a)*o-Math.sin(a)*13,z=P.z*.6-Math.sin(a)*o-Math.cos(a)*13;dgLine(x,z,a,26,1.35,1.15-.22*k)}return 1.6-.5*k}},
  cross:{n:'旋轉十字',f:(k,s)=>{s.a=s.a==null?rnd(0,TAU):s.a+(s.d=s.d||(Math.random()<.5?1:-1))*.4;for(let i=0;i<4;i++)dgLine(0,0,s.a+i*Math.PI/2,DG.R+.6,1.25,.95-.15*k);return .62-.14*k}},
  board:{n:'棋盤轟炸',f:(k,s)=>{s.i=(s.i||0)+1;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){if((i+j+s.i&1)||Math.hypot(i,j)*2.35>DG.R+.6)continue;dgCirc(i*2.35,j*2.35,1.22,1.2-.25*k)}return 1.5-.35*k}},
  lava:{n:'岩漿蔓延',f:(k,s)=>{const a=rnd(0,TAU),d=Math.sqrt(Math.random())*DG.R*.9;dgCirc(Math.sin(a)*d,Math.cos(a)*d,1.5+.3*k,1.15,{pool:6+3*k});if(Math.random()<.4)dgCirc(P.x,P.z,1.4,1.1,{pool:4});return .62-.2*k}},
  quake:{n:'王之震地',b:1,f:(k,s)=>{const[x,z]=s.e?[s.e.x,s.e.z]:[0,-6];if(s.e){s.e.atkT=.7;s.e.t=0}for(let q=1;q<=5;q++)enLater(q*(.42-.1*k),()=>{const R=q*2.7,n=Math.round(R*2.3),g=rnd(0,TAU),h=Math.max(3,Math.round(n/3.2));for(let i=0;i<n;i++){if(i%h===0)continue;const a=g+i/n*TAU,X=x+Math.sin(a)*R,Z=z+Math.cos(a)*R;if(Math.hypot(X,Z)<DG.R+1)dgCirc(X,Z,1.18,1-.12*k)}});return 3.1-.8*k}},
  breath:{n:'王之吐息',b:1,f:(k,s)=>{const[x,z]=s.e?[s.e.x,s.e.z]:[0,-6],a0=dgAim(x,z),d=Math.random()<.5?1:-1,n=7;if(s.e){s.e.atkT=1.6;s.e.t=0}for(let i=0;i<n;i++)enLater(i*(.24-.06*k),()=>dgLine(x,z,a0+d*(i-(n-1)/2)*.27,16,1.45,.85-.1*k));return 2.7-.7*k}}};
const DG_ORD=['spiral','chase','cracks','rings','aim','board','cross','wall','lava','quake','breath'];
function dgNextPh(){const d=EN.dg;d.ph++;d.pt=0;const want=EN.t<40?1:EN.t<120?2:3,k0=d.ph<3?DG_ORD.slice(0,5):DG_ORD,keep=want>1&&d.act.length?[d.act[d.act.length-1]]:[],L=k0.filter(k=>!keep.some(a=>a.k===k)&&!(d.last||[]).includes(k)&&!(DGP[k].b&&keep.some(a=>DGP[a.k].b)));
  for(const a of d.act)if(!keep.includes(a)&&a.s.e){const e=a.s.e;e.st='dead';e.t=0;e.vy=6;e.dvx=0;e.dvz=-10}
  const add=[];while(keep.length+add.length<want&&L.length){const k=L.splice(ri(0,L.length-1),1)[0];if(DGP[k].b&&[...keep,...add].some(a=>DGP[a.k].b))continue;const s={};if(DGP[k].b){const id=pick(ED.regions.lava.pool),q=dgRim(Math.PI+rnd(-.5,.5),DG.R+1.1),e=enAdd(id,q[0],q[1],{boss:1,k:1});e.st='go';e.cd=1e9;e.hp=e.max=1e12;e.dg=1;e.y=14;s.e=e}add.push({k,s,t:1.5})}
  d.act=[...keep,...add];d.last=add.map(a=>a.k);if(add.length){banner('第 '+(d.ph+1)+' 道考驗',add.map(a=>DGP[a.k].n).join('＋'));sfx('elite')}}
function dgStep(dt){const d=EN.dg;EN.t+=dt;EN.wt=1;for(let i=EN.later.length-1;i>=0;i--){const q=EN.later[i];if((q.t-=dt)<=0){EN.later.splice(i,1);q.fn();if(!EN)return}}
  if(EN.state==='fight'){enPlayer(dt);const l=Math.hypot(P.x,P.z);if(l>DG.R-.35){P.x*=(DG.R-.35)/l;P.z*=(DG.R-.35)/l;EN.hero.root.position.set(P.x,0,P.z)}
    d.sc+=dt*10;d.pt+=dt;if(d.ph<0?EN.t>1.6:d.pt>=DG.ph)dgNextPh();const k=Math.min(1,EN.t/190),over=Math.max(0,(EN.t-190)/160);
    for(const a of d.act){if(d.pt>DG.ph-1.6)break;if((a.t-=dt)<=0)a.t=DGP[a.k].f(k,a.s)*(d.act.length>1?1.32+.1*d.act.length:1)/(1+over)}
    if(d.ch&&(d.cT-=dt)<=0)d.ch=0;
    if((d.orbT-=dt)<=0&&d.orbs.length<3){d.orbT=rnd(2.6,4);const a=rnd(0,TAU),r=Math.sqrt(Math.random())*DG.R*.86;d.orbs.push({x:Math.sin(a)*r,z:Math.cos(a)*r,t:0})}
    for(let i=d.orbs.length-1;i>=0;i--){const o=d.orbs[i];o.t+=dt;if(Math.hypot(o.x-P.x,o.z-P.z)<.95){d.orbs.splice(i,1);d.sc+=50;d.on=(d.on||0)+1;floatTxt(o.x,1.8,o.z,'+50','#ffe08a');emit(o.x,.6,o.z,'#ffd76a',8,3,.4,{up:2});sfx('coin')}else if(o.t>8)d.orbs.splice(i,1)}}
  for(let i=EN.en.length-1;i>=0;i--){const e=EN.en[i];e.t+=dt;e.ft+=dt*5;if(e.atkT>0)e.atkT-=dt;if(e.st==='dead'){e.x+=(e.dvx||0)*dt;e.z+=(e.dvz||0)*dt;if(e.t>.7)EN.en.splice(i,1);continue}if(e.y>0){e.y=Math.max(0,e.y-26*dt);if(!e.y){shake=.7;sfx('boom');enWave2(e.x,e.z,4,'fire')}}e.face=P.x>e.x?1:-1}
  for(let i=EN.eb.length-1;i>=0;i--){const b=EN.eb[i];if(!b)continue;b.life-=dt;b.x+=b.dx*b.sp*dt;b.z+=b.dz*b.sp*dt;const q=Math.hypot(b.x-P.x,b.z-P.z);if(q<b.r+.2){if(EN.inv<=0){EN.eb.splice(i,1);enHurt(1,'bolt');continue}}else if(q<b.r+.62&&!b.gz){b.gz=1;dgGraze(8)}if(b.life<=0||Math.hypot(b.x,b.z)>DG.R+2.5)EN.eb.splice(i,1)}
  let on=0;for(let i=EN.lp.length-1;i>=0;i--){const q=EN.lp[i];q.t+=dt;if(q.t>q.dur)EN.lp.splice(i,1);else if(q.t>.4&&Math.hypot(P.x-q.x,P.z-q.z)<q.r*.8)on=1}if(on&&EN.dashT<=0)enHurt(1,'lava');
  updTels(dt);if(Math.random()<dt*9)emit(P.x+rnd(-7,7),.1,P.z+rnd(-8,6),'#ff8a3a',1,.5,1.5,{up:1.7})}
{const f=enStep;enStep=function(dt){return dgOn()?dgStep(dt):f(dt)};__en.step=enStep}

/* ---------- 結算 ---------- */
function dgEnd(){if(EN.state==='end')return;EN.state='end';const d=EN.dg,B=dgRec(),s=Math.floor(d.sc),t=Math.floor(EN.t),rec=s>B.s;B.n++;B.s=Math.max(B.s,s);B.t=Math.max(B.t,t);let m=0;while(m<4&&t>=DG.medal[m][0])m++;let cry=0;while(B.m<m){B.m++;cry+=5*B.m}SAVE.crystals+=cry;save();
  tel('en_end',{ch:'dg',room:s,win:false,t,sch:'dodge',gz:d.gn,orb:d.on||0,by:EN.by||'',pat:d.act.map(a=>a.k).join(' '),ph:d.ph+1});once(EN.hero,'Death_A',2);sfx('elite');EN.eb.length=0;clearTels();
  setTimeout(()=>{if(!EN)return;const M=m?DG.medal[m-1]:null,nx=DG.medal[m];G.paused=true;enShow(rec?'新紀錄':'走位生存',s+' 分',[h('div',{cls:'sheet enP'},h('div',{cls:'enSt'},...[['撐過',dgMs(t)],['擦身',d.gn],['金珠',d.on||0],['考驗',d.ph+1]].map(([a,b])=>h('div',null,h('b',null,b),h('small',null,a)))),
    M?h('p',{cls:'enNote',style:'color:'+M[2]+';font-weight:700;font-size:18px'},M[1]):null,nx?h('p',{cls:'enNote'},`撐到 ${dgMs(nx[0])} 拿${nx[1]}`):null,cry?h('p',{cls:'enNote gd'},'首次達成，獲得魂晶 ×'+cry):null,h('p',{cls:'enNote'},`最佳 ${B.s} 分，最久 ${dgMs(B.t)}`),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{enClean();dgStart()}}},'再來一局'),h('button',{type:'button',cls:'btn pri',on:{click:()=>{$('enCh').hidden=true;enLeave()}}},'返回營地')))])},1300)}
/* ---------- 介面 ---------- */
function dgHud(){const r=$('enRow');if(!r||!dgOn())return;r.replaceChildren(...[0,1,2].map(i=>h('i',{cls:'dgH'+(i<EN.hp?'':' no')})))}
{const f=enRow;enRow=function(){dgOn()?dgHud():f()}}
{const f=enHudUpd;enHudUpd=function(){if(!dgOn())return f();if(G.time<enHT)return;enHT=G.time+.08;const d=EN.dg;$('enSub').textContent='走位生存　'+(d.act.map(a=>DGP[a.k].n).join('＋')||'準備');$('enWv').textContent=dgMs(EN.t);$('enKl').textContent=Math.floor(d.sc);let c=$('dgC');if(d.ch>1){if(!c){c=h('div',{id:'dgC'});$('enHud').append(c)}c.textContent='擦身 ×'+d.ch;c.style.opacity=Math.min(1,d.cT/1.2)}else if(c)c.remove();const b=$('enDash');if(b){const k=EN.dash/EN.dcd;b.style.setProperty('--k',k)}}}
{const f=enPause;enPause=function(){if(!dgOn())return f();if(EN.state!=='fight'||!$('enCh').hidden)return;enShow('暫停','走位生存',[h('div',{cls:'sheet enP'},h('p',{cls:'enNote'},'擦身：危險貼著你過去但沒打中，會加分，連續擦身倍率最高 ×8。'),volRow('sfx'),bgmRow(),h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{$('enCh').hidden=true;G.paused=false;EN.inv=Math.max(EN.inv,.6)}}},'繼續')),h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:()=>{$('enCh').hidden=true;G.paused=false;dgEnd()}}},'結束這一局')))]);bgmSync()}}
{const f=enArrows;enArrows=function(){if(!dgOn())f()}}
/* 場地邊界：一圈火牆；金珠；角色腳下的判定點 */
{const f=ENX.draw;ENX.draw=(sh,lit,uv0)=>{if(dgOn()){const n=46;for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.sin(a)*(DG.R+.35),z=Math.cos(a)*(DG.R+.35),p=.5+.5*Math.sin(EN.t*5+i*2.1);ebFlat(EB.glowF,x,.05,z,2,1.6,1,0,uv0,[1,.4,.08],.5);ebUp(EB.fx1,x,-.12,z,1.5,1.9+.8*p,enCell(1,1),[1.6,.5,.1],.72)}
    for(const o of EN.dg.orbs){const y=.25+Math.sin(o.t*4)*.12,a=o.t>6?.5+.5*Math.sin(o.t*14):1;ebFlat(EB.glowF,o.x,.05,o.z,1.7,1.7,1,0,uv0,[1,.8,.3],.6*a);ebUp(EB.glow,o.x,y,o.z,1.3,1.3,uv0,[1,.78,.25],a);ebUp(EB.glow,o.x,y+.32,o.z+.02,.5,.6,uv0,[1,1,.9],a)}
    ebFlat(EB.glowF,P.x,.07,P.z,1.1,1.1,1,0,uv0,EN.inv>0?[1,.4,.3]:[.4,.9,1],.9)}
  f(sh,lit,uv0)}}
{const f=bgmWant;bgmWant=function(){const w=f();return w&&dgOn()?'dodge':w}}
function dgEntry(){const B=dgRec(),bd=h('div'),k=SAVE.enCls||'ranger';showModal(...[h('div',{cls:'resHead'},h('h2',null,'走位生存')),h('p',{cls:'enNote'},'不能攻擊，只能閃。3 顆心，每 20 秒換一種考驗，越後面疊越多。'),
    h('ul',{cls:'dgUl'},h('li',null,'撐越久分數越高，撿金珠 +50'),h('li',null,'危險貼著你過去沒打中算「擦身」，連續擦身倍率最高 ×8'),h('li',null,'不看等級與裝備，人人公平')),
    h('div',{cls:'dgM'},...DG.medal.map((m,i)=>h('div',{cls:i<B.m?'':'no',style:'--c:'+m[2]},h('b',null,m[1]),h('small',null,dgMs(m[0]))))),
    B.n?h('p',{cls:'enNote'},`最佳 ${B.s} 分，最久 ${dgMs(B.t)}`):null,
    h('div',{cls:'dgC'},...Object.keys(ED.classes).map(c=>h('button',{type:'button',cls:c===k?'on':'',on:{click:e=>{SAVE.enCls=c;save();for(const b of e.currentTarget.parentNode.children)b.classList.toggle('on',b===e.currentTarget)}}},ED.classes[c].n))),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn gold',on:{click:()=>{closeModal();dgStart()}}},'開始')),bd,h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉'))].filter(Boolean));bdLoad(bd,'dodge')}
{const f=renderStages;renderStages=function(){f();const s=document.querySelector('.enStrip');if(!s)return;const B=dgRec();s.after(h('div',{cls:'idle enStrip dgStrip'},svg('dodge'),h('div',null,h('b',null,'走位生存',h('i',null,'考驗')),h('span',null,B.n?`最佳 ${B.s} 分，${dgMs(B.t)}`:'不能攻擊，看你能閃多久')),h('button',{type:'button',cls:'btn gold sm',on:{click:dgEntry}},'前往')));if(typeof gtStrip==='function')gtStrip(s.nextElementSibling)}}
/* 排行榜：依模式／地區分開列 */
const bdKind=s=>s==='dodge'?'dodge':s==='desertgoat'?'goat':/^trek_/.test(s||'')?'trek':/^lava_/.test(s||'')?'lava':/^desert_/.test(s||'')?'desert':'snow',bdSch=s=>ED.schools[(s||'').replace(/^(lava|desert|trek)_/,'')];
bdLoad=function(at,kind){kind=kind||RG.sel;const show=()=>{const L=(BD||[]).filter(r=>bdKind(r.sch)===kind&&r.sch&&!(r.win&&kind!=='dodge'&&r.w<20));if(!L.length||!at.isConnected)return;const me=telPid().slice(-6);at.after(h('div',{cls:'enBd'},h('b',null,'排行榜'),...L.slice(0,10).map((r,i)=>{const s=bdSch(r.sch);return h('div',{cls:r.id===me?'me':''},h('i',null,i+1),h('span',null,r.name),h('small',null,kind==='dodge'?r.w+' 分，'+dgMs(r.t):(s?s.n+'，':'')+(r.win?(kind==='trek'?'全破':r.tr?'試煉 '+r.tr:'普通')+'，'+dgMs(r.t):kind==='trek'?tkPos({s:Math.min(3,Math.floor((r.w-1)/12)),w:(r.w-1)%12+1}):'第 '+r.w+' 波')))})))};
  if(BD)return show();if(!TEL_URL)return;fetch(TEL_URL+'?action=board').then(r=>r.json()).then(d=>{if(d&&d.ok&&Array.isArray(d.rows)){BD=d.rows;setTimeout(()=>{BD=null},60000);show()}}).catch(()=>{})};
