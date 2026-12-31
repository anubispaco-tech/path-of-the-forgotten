/* 被遺忘者之路 · 無邊際首領戰（v1.36.0）
 * 起因：Yomi「王出來後小怪還是太多，沒辦法專心閃王技能，王的威脅不大」
 * 規則：主首領在場時不再生怪、沒有地面危險；三階段（66%、33% 鎖血轉階段）；每位首領第二、三階段各有一招進階招式
 * 亂入的小首領（enBoss(k)，k<1）維持原本打法 */
'use strict';
const BF={hp:w=>w<=5?1:w<=10?1.15:w<=15?1.25:1.3, dmg:1.6, pace:[11,12,13], soft:.18,  // pace：每階段至少約幾秒，打得太快時傷害打折（soft）
  cd:[.62,.6,.5], sp:[1.05,1.15,1.25], lock:[.66,.33,0], weary:48,
  /* 首領：[第二階段招式, 第三階段招式] */
  sig:{wyrm:['phantom','doom'],warden:['waves','grid'],stardragon:['converge','beams'],inquis:['beams','doom'],boneking:['grid','waves'],magmaking:['bloom','doom'],salamander:['phantom','bloom'],demonR:['converge','beams'],pharaoh:['grid','beams'],scarabqueen:['bloom','waves'],sandwyrm:['waves','doom'],tombking:['beams','doom']},
  n:{phantom:'掠影連斬',waves:'震地骨環',converge:'星環收束',beams:'滅世光輪',doom:'終焉之刻',grid:'裁決之網',bloom:'綻裂星花'},
  tip:{phantom:'離開紅線',waves:'從缺口穿過去',converge:'從缺口鑽出去',beams:'順著光束一起繞',doom:'躲進綠圈',grid:'站在線與線之間',bloom:'往圈與圈之間走'}};
ER.boss.weary=[BF.weary,.05];
const bfLive=()=>EN&&EN.mb&&EN.mb.st!=='dead'?EN.mb:null,bfWave=()=>EN&&!EN.dg&&EN.bossW&&!EN.bossDone;

/* ================= 場上只剩首領 ================= */
{const f=enSpawnTick;enSpawnTick=function(dt){if(bfWave()){EN.mark.length=0;return}f(dt)}}
{const f=enHazard;enHazard=function(dt){if(bfWave()&&trN()<8)return;f(dt)}}
{const f=enBoss;enBoss=function(k){if(k&&bfWave()&&trN()<5)return;return f(k)};__en.bossAt=k=>enBoss(k)}
{const f=enChest;enChest=function(p,r){if(!p&&bfWave())return;return f(p,r)}}
{const f=enNew;enNew=function(c,sv){const o=f(c,sv);o.mb=null;o.bm=null;o.safe=null;return o}}

function bfInit(e){EN.mb=e;const M=e.id==='tombking'?ED.kingP.map(q=>q[1].filter(m=>m!=='summon')):[0,0,0].map(()=>ED.moves[e.id].filter(m=>m!=='summon'));
  if(!EN.tk)e.hp=e.max=e.max*BF.hp(EN.wave);e.dmg*=EN.tk?1.12:BF.dmg;e.bf={p:0,lock:e.max*BF.lock[0],M,m:M[0],sig:BF.sig[e.id]||['waves','doom'],n:0,ov:4,t0:EN.t,h0:e.max};enBossBar()}
/* 轉階段：鎖血、清彈、短暫無敵，補給掉落，然後立刻放新招 */
function bfPhase(e){const b=e.bf,K=BU.K[e.id]||['star',0],c='rgb('+(e.gc||[1,.5,.3]).map(v=>Math.round(v*255)).join(',')+')';b.go=0;b.p++;b.t0=EN.t+1.5;b.h0=e.hp;b.lock=e.max*BF.lock[b.p];b.m=b.M[b.p];b.n=0;e.st='phase';e.t=0;e.k=0;e.hide=0;e.fz=0;e.y=0;e.bfI=EN.t+1.5;e.run=0;e.atkT=1.4;
  clearTels();EN.eb.length=0;EN.bm=null;EN.safe=null;EN.inv=Math.max(EN.inv,.8);const s=b.sig[b.p-1];banner(b.p===1?'第二階段':'最終階段',BF.n[s],'#ff6a4a');
  shake=.9;EN.white=.3;GF.slow=Math.max(GF.slow||0,.3);sfx('elite');sfx('boom');burst({circ:[[e.x,e.z,3],[e.x,e.z,6,.06]],pal:K[0],st:K[1],h:5.5,cr:.9});for(const r of[4,7,10])ringFx(e.x,e.z,r,c,.55);enWave2(e.x,e.z,6,'shadow');
  const v=Math.max(3,Math.ceil(EN.need*.09));for(let i=0;i<8;i++){const a=i/8*TAU;enDrop('xp',e.x+Math.sin(a)*2.6,e.z+Math.cos(a)*2.6,v)}enDrop('heart',e.x,e.z+2.4,1);enBossBar();tel('en_ph',{ch:'en',room:EN.wave,k:e.id,p:b.p+1,hp:Math.round(EN.hp/EN.max*100)})}
{const f=enStep;enStep=function(dt){f(dt);if(!EN||EN.dg)return;const m=EN.mb;if(!m){const e=EN.boss;if(e&&e.main&&!e.bf&&e.st!=='dead')bfInit(e);return}
  if(m.st==='dead'){EN.mb=null;EN.bm=null;EN.safe=null;return}if(EN.boss!==m){EN.boss=m;enBossBar()}if(m.bf.go&&EN.state==='fight')bfPhase(m);bfHaz(dt)};__en.step=enStep}

/* 節奏：同一階段掉血進度超前時，傷害打折，讓強力組合也看得到每個階段 */
{const f=ENX.hit;ENX.hit=(e,o,cr)=>{let m=f(e,o,cr);const b=e.bf;if(b){const q=(b.h0-e.hp)/Math.max(1,b.h0-b.lock);if(q>(EN.t-b.t0+1.5)/BF.pace[b.p])m*=BF.soft}return m}}

/* ================= 進階招式 ================= */
function bfSig(e){const b=e.bf,L=b.sig,k=b.p===2&&b.n>1&&b.n%2?L[0]:L[b.p-1];e.st='sig';e.sk=k;e.t=0;e.k=0;e.run=0;e.lm=k;bfSay(BF.n[k],BF.tip[k])}
const bfB=e=>{const K=BU.K[e.id]||['star',0];return{pal:K[0],st:K[1]}};
const BF_S={
  /* 三～四圈彈環往外推，每圈有兩個缺口 */
  waves(e,b,D){const n=b.p>1?4:3;if(!e.k){e.k=1;enCirc(e.x,e.z,2.6,.75,D,e.id,{b:Object.assign({h:3},bfB(e))});e.atkT=.9}
    if(e.k<=n&&e.t>=.75+(e.k-1)*.95){const N=30,g=Math.random()*N|0;for(let i=0;i<N;i++){const q=Math.min((i-g+N)%N,(i-g-15+2*N)%N);if(q<4)continue;enEbolt(e.x,e.z,i/N*TAU,5.1,D*.85,2.3)}e.k++;e.atkT=.4;shake=Math.max(shake,.25);ringFx(e.x,e.z,3,'#ffb08a',.3);sfx('boom')}return e.t>.75+n*.95+.9},
  /* 彈環從外圍往你收攏，留一個缺口 */
  converge(e,b,D){const n=b.p>1?4:3;if(e.k<n&&e.t>=.3+e.k*1.25){const N=24,g=Math.random()*N|0,R=7.6;for(let i=0;i<N;i++){if((i-g+N)%N<4)continue;const a=i/N*TAU;enEbolt(P.x+Math.sin(a)*R,P.z+Math.cos(a)*R,a+Math.PI,4.1,D*.8,2.2)}for(const q of EN.eb.slice(-20))q.life=3.1;ringFx(P.x,P.z,R,'#c9a8ff',.45);e.k++;e.atkT=.5;sfx('shard')}return e.t>.3+n*1.25+.9},
  /* 旋轉光束：先亮細線，再變成光柱繞圈 */
  beams(e,b){if(!e.k){e.k=1;EN.bm={e,a:Math.atan2(P.x-e.x,P.z-e.z)+.7,n:b.p>1?4:3,t:0,w:1.1,on:b.p>1?5.2:4.2,d:Math.random()<.5?1:-1,s:b.p>1?.62:.55,fl:b.p>1};e.atkT=1.2;sfx('elite')}if(e.k&&EN.bm)e.atkT=.3;return !EN.bm},
  /* 全場爆炸，只有綠圈安全 */
  doom(e,b,D){const n=b.p>1&&e.hp<e.max*.2?2:1;if(e.k<n&&e.t>=e.k*2.9){const dur=e.k?2:2.5,L=[],m=e.k?2:3,a0=rnd(0,TAU);for(let i=0;i<m;i++){const a=a0+i/m*TAU+rnd(-.3,.3),d=rnd(2.8,4.3);L.push({x:P.x+Math.sin(a)*d*.85,z:P.z+Math.cos(a)*d,r:1.75})}EN.safe={L,t:0,dur};const x=P.x,z=P.z;tele('circle',x,z,{r:16,col:'#d01a1a',all:1},dur,()=>{if(!EN)return;const ok=L.some(q=>Math.hypot(P.x-q.x,P.z-q.z)<q.r+.25);EN.safe=null;const K=bfB(e);burst({circ:[[x,z,4],[x,z,8,.06],[x,z,12,.12]],pal:K.pal,st:K.st,h:5,cr:.95});EN.white=.45;shake=1;sfx('boom');if(!ok)enHurt(D*2,e.id)});for(const q of L)tele('circle',q.x,q.z,{r:q.r,col:'#5dff9a',safe:1},dur,null);e.k++;e.atkT=dur;sfx('elite')}return e.t>n*2.9+.3},
  /* 平行線切割，方向輪流換 */
  grid(e,b,D){const n=b.p>1?4:3;if(e.k<n&&e.t>=e.k*1.15){const a=e.k%2?0:Math.PI/2,q=a+(e.k>1?Math.PI/4:0),o=rnd(-1.5,1.5),sg=[],s=Math.sin(q),c=Math.cos(q);for(let i=-3;i<=3;i++){const d=i*3.3+o,x=P.x+c*d-s*13,z=P.z-s*d-c*13;sg.push(buRay(x,z,q,26,0,.7));enLine(x,z,q,26,1.6,1.1,D,e.id,i?null:()=>{burst(Object.assign({segs:sg,h:3,w:.1},bfB(e)));shake=.35;sfx('boom')})}e.k++;e.atkT=.6}return e.t>n*1.15+.8},
  /* 從首領腳下一圈一圈往外綻開 */
  bloom(e,b,D){const n=b.p>1?2:1,B=bfB(e);if(e.k<n&&e.t>=e.k*2.1){const x=e.x,z=e.z,a0=rnd(0,TAU),m=b.p>1?6:5,sp=e.k%2?-1:1;for(let r=0;r<6;r++)for(let i=0;i<m;i++){const a=a0+i/m*TAU+sp*r*.34,d=1.8+r*1.9;enLater(r*.2,()=>EN&&enCirc(x+Math.sin(a)*d,z+Math.cos(a)*d,1.2+r*.05,1.05,D,e.id,i%3?{fx:EN.fx.length<30?'boom':'hit'}:{b:Object.assign({h:2.6},B)}))}for(let r=0;r<6;r++)enLater(r*.2+1.05,()=>{shake=Math.max(shake,.22);sfx('boom')});e.k++;e.atkT=1.3}return e.t>n*2.1+1.1},
  /* 化成殘影，連續從畫面外衝斬 */
  phantom(e,b,D){const n=b.p>1?7:5,T0=.42;if(e.k<n&&e.t>=.35+e.k*T0){const a=rnd(0,TAU),px=P.x+(EN.mvx||0)*rnd(0,.6),pz=P.z+(EN.mvz||0)*rnd(0,.6),x=px-Math.sin(a)*9,z=pz-Math.cos(a)*9,K=bfB(e);enLine(x,z,a,18,1.8,.85,D,e.id,()=>{burst({segs:[buRay(x,z,a,18,0,.75)],pal:K.pal,st:K.st,h:3,w:.07});shake=Math.max(shake,.25);sfx('crit');if(e.st==='sig'){e.x=px+Math.sin(a)*3.5;e.z=pz+Math.cos(a)*3.5}});e.k++}if(e.t>.3)e.hide=1;if(e.t>.35+n*T0+.75){e.hide=0;return true}return false}
};
{const f=enBossAI;enBossAI=function(e,dt,d,ux,uz,sp){const b=e.bf;if(!b)return f(e,dt,d,ux,uz,sp);
  if(e.id==='tombking'){const k=e.hp/e.max;e.kp=k<ED.kingP[2][0]?2:k<ED.kingP[1][0]?1:0}
  if(b.go)return;if(e.st==='phase'){e.run=0;if(e.t>1.5)bfSig(e);return}
  if(b.p&&e.st!=='sig'&&(b.ov-=dt)<=0){b.ov=b.p>1?3.4:4.6;for(let i=0;i<b.p+1;i++)enLater(i*.3,()=>EN&&EN.mb===e&&e.st!=='dead'&&enCirc(P.x+(EN.mvx||0)*rnd(0,.8),P.z+(EN.mvz||0)*rnd(0,.8),1.5,1,e.dmg*.85,e.id,{b:Object.assign({h:2.6},bfB(e))}))}
  if(e.st==='sig'){e.run=0;if(BF_S[e.sk](e,b,e.dmg)){e.hide=0;e.st='go';e.t=0;e.cd=1.15*BF.cd[b.p]}return}
  if(e.st==='go'&&e.cd<=0&&b.p>0&&d<13&&++b.n%(b.p>1?2:3)===0)return bfSig(e);
  const s0=e.st;f(e,dt,d,ux,uz,sp*BF.sp[b.p]);if(s0!=='go'&&e.st==='go')e.cd*=BF.cd[b.p]}}
/* 光束：判定與計時 */
function bfHaz(dt){const q=EN.bm;if(EN.safe&&(EN.safe.t+=dt)>EN.safe.dur+.1)EN.safe=null;if(!q)return;q.t+=dt;if(q.e.st==='dead'||q.t>q.w+q.on+.25){EN.bm=null;return}const u=q.t-q.w;if(u<0||u>q.on)return;let v=Math.min(1,u*2.5);if(q.fl){const h=q.on*.5;if(u>h-.35&&u<h+.35)v=Math.min(1,Math.abs(u-h)/.35);if(u>h&&!q.rv){q.rv=1;q.d*=-1}}q.a+=q.d*q.s*v*dt;
  const dx=P.x-q.e.x,dz=P.z-q.e.z;for(let i=0;i<q.n;i++){const a=q.a+i/q.n*TAU,s=Math.sin(a),c=Math.cos(a),al=dx*s+dz*c;if(al>.4&&al<15&&Math.abs(dx*c-dz*s)<.62){enHurt(q.e.dmg*.9,q.e.id);break}}if((q.sf=(q.sf||0)-dt)<=0){q.sf=.35;sfx('hit');shake=Math.max(shake,.12)}}
{const f=ENX.draw;ENX.draw=(sh,lit,uv0)=>{f(sh,lit,uv0);if(EN.safe)for(const o of EN.safe.L){const p=.5+.5*Math.sin(EN.t*9);ebFlat(EB.glowF,o.x,.09,o.z,o.r*3,o.r*3,1,0,uv0,[.25,1.2,.5],.75+.25*p);ebUp(EB.glow,o.x,-.2,o.z,o.r*1.5,3.4,uv0,[.3,1.1,.5],.4+.2*p)}const q=EN.bm;if(!q)return;const c=q.e.gc||[1,.6,.3],u=q.t-q.w,on=u>=0,k=on?Math.min(1,u*7,(q.on+.25-u)*4):.35+.25*Math.sin(q.t*22),W=on?(1.75+Math.sin(q.t*40)*.15)*k:.35;if(k<=0)return;
  for(let i=0;i<q.n;i++){const a=q.a+i/q.n*TAU,s=Math.sin(a),co=Math.cos(a),x=q.e.x+s*8,z=q.e.z+co*8;ebFlat(EB.glowF,x,.07,z,19,W*2.6,s,co,uv0,c,on?.9*k:.6);if(!on)continue;for(let j=0;j<15;j++){const d=.9+j*1.02,w=j>12?(15-j)/3:1,X=q.e.x+s*d,Z=q.e.z+co*d;ebFlat(EB.glowF,X,.3,Z,3.2,W*1.7*w,s,co,uv0,[c[0]*1.3,c[1]*1.3,c[2]*1.3],.75*k);ebFlat(EB.glowF,X,.32,Z,3,W*.75*w,s,co,uv0,[1.4,1.4,1.4],.8*k)}}
  if(on)ebUp(EB.glow,q.e.x,.6,q.e.z+.1,4,4,uv0,c,.8*k)}}

/* ================= 血條上的階段刻度、招式提示 ================= */
{const f=enBossBar;enBossBar=function(){f();const b=$('enBoss');if(!b)return;const e=EN.boss,m=e&&e.bf;b.classList.toggle('ph3',!!m);if(!m)return;let n=b.querySelector('.bfN');if(!n){n=h('span',{cls:'bfN'},h('i'),h('i'),h('i'));b.append(n)}for(let i=0;i<3;i++)n.children[i].className=i<m.p?'off':i===m.p?'on':''}}
let bfSayT=0;function bfSay(t,s){const b=$('enBoss');if(!b||window.__noRender)return;let q=$('bfSay');if(!q){q=h('div',{id:'bfSay'},h('b'),h('small'));b.append(q)}q.children[0].textContent=t;q.children[1].textContent=s;q.classList.remove('on');void q.offsetWidth;q.classList.add('on');clearTimeout(bfSayT);bfSayT=setTimeout(()=>q.classList.remove('on'),2600)}
