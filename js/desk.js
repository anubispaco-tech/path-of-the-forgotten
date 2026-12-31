/* 被遺忘者之路 · 電腦網頁版（v1.12.0）
 * 判斷：能懸停的精準指標（滑鼠）＋橫式＋寬 900 以上 → body.desk；樣式在 css/desk.css
 * 操作：WASD／方向鍵，或按住滑鼠左鍵往游標走；空白鍵、1–3、右鍵放技能；1–3 選牌、R 重抽、Esc 暫停、營地 1–6 切頁 */
'use strict';
const DK={on:false,mx:0,my:0,down:false};
const dkMQ=matchMedia('(hover:hover) and (pointer:fine)');
function dkCheck(){const on=dkMQ.matches&&innerWidth>innerHeight&&innerWidth>=900;document.documentElement.style.setProperty('--dz',Math.max(1,Math.min(1.7,Math.min(innerWidth/1440,innerHeight/860)*1.08)).toFixed(3));
  if(on===DK.on)return;DK.on=on;document.body.classList.toggle('desk',on);const q=$('joyHint');if(q)q.textContent=on?'WASD 或按住滑鼠移動，停下自動施法，空白鍵或右鍵放主動技':'按住畫面任意處移動，停下自動施法';
  const t=document.querySelector('#title .hint');if(t)t.firstChild.textContent=on?'鍵盤滑鼠可玩，手機直式也行，進度存在此瀏覽器，'+t.textContent.split('，').pop():t.textContent;if(SAVE&&G.mode==='hub'){renderHub();if(!$('tabLook').hidden)renderLook()}}
dkMQ.addEventListener&&dkMQ.addEventListener('change',()=>dkCheck());addEventListener('resize',()=>dkCheck());
/* 分兩欄：fn 回傳 true 的放左欄 */
function dkSplit(id,fn,cols){if(!DK.on)return;const box=$(id);if(box.querySelector(':scope>.dk2')||!box.children.length)return;const L=h('div',{cls:'dkL'}),R=h('div',{cls:'dkR'}),K=[...box.children];K.forEach((c,i)=>(fn(c,i,K)?L:R).append(c));if(!L.children.length||!R.children.length){box.append(...K);return}box.append(h('div',{cls:'dk2'},L,R))}
{const w=(f,g)=>function(...a){const r=f.apply(this,a);g();return r};
  renderStages=w(renderStages,()=>dkSplit('tabStage',c=>c.matches('.wldSeg,.worldMap')));
  renderGear=w(renderGear,()=>{if(!$('tabGear').classList.contains('full'))dkSplit('tabGear',(c,i,K)=>{const t=K.findIndex((q,j)=>j>0&&q.matches('.tabTitle'));return t<0||i<t})});
  renderLook=w(renderLook,()=>dkSplit('tabLook',(c,i,K)=>{const t=K.findIndex((q,j)=>j>0&&q.matches('.tabTitle'));return t<0||i<t}));
  // 天賦：左邊整棵樹，右邊點數、說明、里程碑、巔峰
  {const f=renderTal;renderTal=function(){const b=$('tabTal'),y=b.scrollTop;f();dkSplit('tabTal',c=>c.matches('.tkTree'));if(DK.on)b.scrollTop=y}}
  renderQuests=w(renderQuests,()=>{if(!DK.on)return;const b=$('tabQuest');if(b.querySelector(':scope>.dkCols'))return;const d=h('div',{cls:'dkCols'});d.append(...b.children);b.append(d)})}
/* ---------- 滑鼠：按住左鍵往游標走，右鍵放技能 ---------- */
const dkPlay=()=>(G.mode==='run'||G.mode==='endless')&&!G.paused;
addEventListener('pointermove',e=>{DK.mx=e.clientX;DK.my=e.clientY},{passive:true});
cvs.addEventListener('pointerdown',e=>{if(!DK.on||e.pointerType!=='mouse')return;DK.mx=e.clientX;DK.my=e.clientY;if(e.button===0){DK.down=true;return}e.stopImmediatePropagation();if(e.button===2&&dkPlay()){if(G.mode==='endless')enDash();else{const i=RUN.acts.findIndex(a=>a&&a.t<=0);if(i>=0)castActive(i)}}},{capture:true});
addEventListener('pointerup',e=>{if(e.button===0)DK.down=false});addEventListener('blur',()=>{DK.down=false});
const _dkCam=updCam;updCam=function(k){_dkCam(k);if(!DK.on)return;document.body.classList.toggle('aim',dkPlay());if(DK.down&&joy.id!==null&&dkPlay()){const p=proj(P.x,.5,P.z);if(!p)return;const x=DK.mx-p[0],y=DK.my-p[1],l=Math.hypot(x,y);if(l<26){joy.x=joy.y=0}else{joy.x=x/l;joy.y=y/l}joy.ox=DK.mx-joy.x*48;joy.oy=DK.my-joy.y*48}};
/* ---------- 鍵盤 ---------- */
const dkVis=id=>{const e=$(id);return e&&!e.hidden?e:null};
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const k=e.key.toLowerCase(),n='123456789'.indexOf(k),stop=()=>{e.preventDefault();e.stopImmediatePropagation()};
  const ch=dkVis('perk')||dkVis('enCh');
  if(ch){const L=[...ch.querySelectorAll('.perkCards>.pc:not([disabled])')];if(n>=0&&k!==''&&L[n]){stop();L[n].click()}else if(k==='r'){const b=[...ch.querySelectorAll('.btn')].find(b=>!b.hidden&&/重抽/.test(b.textContent));if(b){stop();b.click()}}
    else if((k==='escape'||k==='p')&&ch.id==='enCh'){const b=[...ch.querySelectorAll('.btn.pri')].find(b=>b.textContent==='繼續戰鬥');if(b){stop();b.click()}}return}
  if(k==='escape'&&dkVis('modal')&&$('modalBox').querySelector('.btn.ghost')){stop();closeModal();return}
  if(G.mode==='hub'&&n>=0&&n<6&&!dkVis('modal')){const b=document.querySelectorAll('.hubNav button')[n];if(b){stop();b.click()}return}
  if(G.mode==='run'&&!G.paused&&n>=0&&n<3){stop();castActive(n)}},{capture:true});
