/* 被遺忘者之路 · 電腦版戰鬥操作台（v1.41.0）
 * 起因：Yomi 覺得電腦版還是手機那套；血量、技能、衝刺、絕境技集中到畫面下方中央
 * 左血球、右經驗球、中間石板放按鈕，上面一排是拿到的技能（滑鼠移上去看說明）
 * 原本的按鈕搬進來用，規則不變；不是電腦版時搬回原位 */
'use strict';
const DH={m:null,hp:1,gh:1,xp:0,s:[{a:0,v:0},{a:0,v:0}],t:0,b:[],fl:0,H:112};
const dhOn=()=>DK.on&&PT.on();
function dhMake(){const orb=(k)=>h('div',{cls:'dhO '+k},h('canvas',{width:DH_W,height:DH_W}),h('i'),h('div',{cls:'tx'},h('b'),h('small')));return h('div',{cls:'dkH'},orb('hp'),h('div',{cls:'dhM'},h('div',{cls:'dhR'}),h('div',{cls:'dhP'})),orb('xp'))}
/* 搬進操作台／搬回原位 */
function dhPut(){const run=$('hud'),en=$('enHud');document.body.classList.toggle('dkhud',dhOn());for(const[root,ids,row]of[[run,['actBtns'],'perkRow'],[en,['enUlt','enDash'],'enRow']]){if(!root)continue;let d=root.querySelector(':scope>.dkH');
    if(dhOn()){if(!d){d=dhMake();root.append(d)}const p=d.querySelector('.dhP'),r=d.querySelector('.dhR');const R=$(row);if(R&&R.parentNode!==r){R.__home=R.__home||[R.parentNode,R.nextSibling];r.append(R)}for(const k of ids){const e=$(k);if(e&&e.parentNode!==p){e.__home=e.__home||[e.parentNode,e.nextSibling];p.append(e)}}d.classList.toggle('dg',!!(root===en&&EN&&EN.dg))}
    else if(d){for(const k of[...ids,row]){const e=$(k);if(!e||!d.contains(e))continue;const H=e.__home;H?H[0].insertBefore(e,H[1]&&H[1].parentNode===H[0]?H[1]:null):root.append(e)}d.remove()}}}
{const f=enHud;enHud=function(){const r=f.apply(this,arguments);dhPut();return r}}
{const f=buildActBtns;buildActBtns=function(){f();dhPut();if(!dhOn())return;const b=$('actBtns');b.hidden=false;for(let i=RUN.acts.length;i<3;i++)b.append(h('div',{cls:'act dhE','aria-hidden':'true'},svg('lock'),h('small',null,i<actSlots()?'未裝備':'未解鎖')))}}
{const f=dkCheck;dkCheck=function(){f();dhPut();camFitW=0}}

/* ================= 兩顆球 ================= */
function dhVal(){if(G.mode==='run'&&RUN)return{hp:RUN.hp,max:RUN.maxHp,xp:RUN.xp/RUN.need,lv:RUN.rlv,sh:RUN.shield||0};if(G.mode==='endless'&&EN&&!EN.dg)return{hp:EN.hp,max:EN.max,xp:EN.xp/EN.need,lv:EN.lvl};return null}
/* v1.41.1：底、玻璃、液體先烤成圖，每次只貼圖，不再即時算漸層 */
const DH_W=160,DH_B={};
function dhBake(C){const W=DH_W,mk=(w,hh,f)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;f(c.getContext('2d'));return c},rg=(x,a,b,c,d,e,f,st)=>{const g=x.createRadialGradient(a,b,c,d,e,f);st.forEach(q=>g.addColorStop(q[0],q[1]));return g};
  // 液面：左右各多留一段給平移用，波形可無縫接續
  const wave=(col,am)=>mk(W*2,W+16,x=>{x.beginPath();x.moveTo(0,W+16);for(let i=0;i<=W*2;i+=2)x.lineTo(i,8+Math.sin(i/W*TAU)*am+Math.sin(i/W*TAU*2+1)*am*.4);x.lineTo(W*2,W+16);x.closePath();const g=x.createLinearGradient(0,0,0,W);col.forEach((c,i)=>g.addColorStop(i/Math.max(1,col.length-1),c));x.fillStyle=g;x.fill()});
  return{back:mk(W,W,x=>{x.fillStyle=rg(x,W/2,W*.42,4,W/2,W/2,W/2,[[0,'#1b1f1e'],[1,'#050706']]);x.fillRect(0,0,W,W)}),ghost:wave([C[3],C[3]],2),dark:wave([C[2],C[2]],3.4),liq:wave([C[0],C[1],C[2]],3.4),
    glow:mk(W,W,x=>{x.fillStyle=rg(x,W/2,W/2,0,W/2,W/2,W*.32,[[0,C[0]+'77'],[1,C[0]+'00']]);x.fillRect(0,0,W,W)}),
    glass:mk(W,W,x=>{x.fillStyle=rg(x,W/2,W/2,W*.3,W/2,W/2,W/2,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.72)']]);x.fillRect(0,0,W,W);x.fillStyle=rg(x,W*.36,W*.24,1,W*.36,W*.24,W*.34,[[0,'rgba(255,255,255,.38)'],[1,'rgba(255,255,255,0)']]);x.fillRect(0,0,W,W)})}}
function dhLiq(c,k,gh,C,s,t,warn){const W=DH_W,B=DH_B[C[1]]||(DH_B[C[1]]=dhBake(C)),x=c.__x||(c.__x=c.getContext('2d'));x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(B.back,0,0);
  const lay=(im,q,sp,o)=>{const off=((t*sp+o)%1+1)%1*W;x.setTransform(1,s.a*.5,0,1,0,W-W*q-8-s.a*W*.25);x.drawImage(im,off,0,W,W+16,0,0,W,W+16)};
  if(gh>k+.004)lay(B.ghost,gh,.22,.3);if(k>.002){lay(B.dark,k+.012,-.26,.5);lay(B.liq,k,.34,0);x.setTransform(1,0,0,1,0,0);if(k>.12){x.globalCompositeOperation='lighter';x.drawImage(B.glow,Math.cos(t*.5)*W*.18,W-W*k*.5-W/2+Math.sin(t*.7)*6)}}
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='lighter';if(warn){x.fillStyle=`rgba(255,40,20,${.16+.16*Math.sin(t*8)})`;x.fillRect(0,0,W,W)}if(DH.fl>0&&C===DH_C.hp){x.fillStyle=`rgba(255,220,200,${DH.fl})`;x.fillRect(0,0,W,W)}x.globalCompositeOperation='source-over';x.drawImage(B.glass,0,0)}
const DH_C={hp:['#ff7a55','#c81f1c','#5c0a10','#ffd9a0'],xp:['#8fe6ff','#2d86cf','#0d2c66','#c8f4ff']};
function dhUpd(dt){if(!dhOn())return;const v=dhVal();if(!v){DH.m=null;return}const root=G.mode==='run'?$('hud'):$('enHud');let d=root&&root.querySelector(':scope>.dkH');if(!d||G.mode==='endless'&&$('enUlt')&&!d.contains($('enUlt'))){dhPut();d=root&&root.querySelector(':scope>.dkH')}if(!d)return;
  const hp=clamp(v.hp/v.max,0,1),xp=clamp(v.xp,0,1);if(DH.m!==G.mode){DH.m=G.mode;DH.hp=DH.gh=hp;DH.xp=xp;DH.k0=hp}DH.t+=dt;
  if(hp<DH.k0-.004){DH.fl=Math.min(.55,.15+(DH.k0-hp)*2);DH.s[0].v+=(Math.random()<.5?-1:1)*(1.2+(DH.k0-hp)*9)}DH.k0=hp;DH.fl=Math.max(0,DH.fl-dt*2);DH.hp+=(hp-DH.hp)*Math.min(1,dt*14);DH.gh=Math.max(DH.hp,DH.gh-dt*(DH.gh-DH.hp>.3?.7:.35));if(xp<DH.xp-.2){DH.xp=0;DH.s[1].v+=2.5}DH.xp+=(xp-DH.xp)*Math.min(1,dt*9);
  const mv=G.mode==='run'?(joy.x||0):(EN.mvx||0)/6;for(const s of DH.s){s.v+=(-s.a*46-s.v*2.6-mv*1.1)*dt;s.a+=s.v*dt;s.a=clamp(s.a,-.5,.5)}
  // 兩顆球輪流畫，合計每秒約 40 次（精簡 16 次）；剛受傷時血球優先
  if((DH.w=(DH.w||0)-dt)<=0){DH.w=SAVE.fxl==='lo'?.06:.025;DH.f=DH.fl>.05?0:(DH.f||0)^1;const cv=d.__cv||(d.__cv=d.querySelectorAll('canvas'));DH.f?dhLiq(cv[1],DH.xp,0,DH_C.xp,DH.s[1],DH.t+9):dhLiq(cv[0],DH.hp,DH.gh,DH_C.hp,DH.s[0],DH.t,hp<.3)}
  const T=d.__tx||(d.__tx=d.querySelectorAll('.tx')),A=String(Math.ceil(v.hp)),B=String(Math.round(v.max));if(T[0].__k!==A+B){T[0].__k=A+B;T[0].children[0].textContent=v.hp>99999?fmt(Math.ceil(v.hp)):A;T[0].children[1].textContent=v.max>99999?fmt(v.max):B}const L='Lv '+v.lv;if(T[1].__k!==L){T[1].__k=L;T[1].children[0].textContent=v.lv;T[1].children[1].textContent='等級'}}
{const f=updWorld;updWorld=function(dt){f(dt);dhUpd(dt)}}

/* ================= 技能說明：滑鼠移上去 ================= */
{const f=enRow;enRow=function(){f();const r=$('enRow');if(!r||!EN||EN.dg)return;const K=[...(EN.ult?[EN.ult]:[]),...Object.keys(EN.S),...Object.keys(EN.C)];[...r.children].forEach((e,i)=>{if(K[i])e.dataset.k=K[i]})}}
function dhInfo(e){if(e.dataset.k&&EN&&ED.skills[e.dataset.k]){const k=e.dataset.k,s=ED.skills[k],l=EN.S[k]||EN.C[k]||1;return[s.n.replace('奧義 · ','奧義　'),(s.max>1?l+' / '+s.max+' 級':''),typeof s.d==='function'?s.d(l):s.d]}
  const n=e.title||e.dataset.n;if(!n||!RUN)return null;e.dataset.n=n;e.removeAttribute('title');const p=D.PERKS.find(q=>q.n===n);if(p)return[p.n,RUN.perks[p.id]>1?'已疊 '+RUN.perks[p.id]+' 次':'',p.d];const c=D.CURSES.find(q=>q.n===n);return c?[c.n,'詛咒',c.d]:null}
let dhT=null;const dhHide=()=>{if(dhT)dhT.remove();dhT=null};
addEventListener('pointerover',e=>{if(!DK.on||e.pointerType!=='mouse')return;const t=e.target.closest&&e.target.closest('.dkH .pk:not(.pkMore),.dkH .act[data-tip],.dkH #enUlt,.dkH #enDash');dhHide();if(!t)return;
  let I=null;if(t.id==='enUlt'&&EN&&EN.sch)I=['絕境技　'+DP.s[EN.sch].n,'冷卻 '+DP.cd+' 秒，按 E',DP.s[EN.sch].d];else if(t.id==='enDash')I=['衝刺','空白鍵或滑鼠右鍵','往移動方向衝出，途中不會受傷'];else if(t.dataset.tip){const q=D.ACTIVES.find(a=>a.id===t.dataset.tip);I=q&&[q.n,'冷卻 '+q.cd+' 秒',q.d]}else I=dhInfo(t);if(!I)return;
  dhT=h('div',{id:'dhTip'},h('b',null,I[0]),I[1]?h('small',null,I[1]):null,h('p',null,I[2]));document.body.append(dhT);const r=t.getBoundingClientRect(),z=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dz'))||1,w=dhT.getBoundingClientRect();dhT.style.left=clamp(r.left+r.width/2-w.width/2,8,innerWidth-w.width-8)/z+'px';dhT.style.top=(r.top-w.height-12)/z+'px'});
addEventListener('pointerdown',dhHide,true);
{const f=buildActBtns;buildActBtns=function(){f();RUN.acts.forEach(a=>{if(a.el)a.el.dataset.tip=a.id})}}
if(DK.on)dhPut();
