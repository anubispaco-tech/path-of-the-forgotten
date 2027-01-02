/* 被遺忘者之路 · 角色轉身（v1.57.1）：外觀、裝備頁左右滑動，把角色翻到背面看背飾
 * 紙娃娃只有正反兩面，所以做成「翻紙片」：寬度隨角度收窄，過了側面就換另一面
 * 電腦版的換裝帳篷原本沒有即時角色，這裡補一個預覽（#trPv），用滑鼠拖 */
'use strict';
const TURN={p:0,to:0,id:null,x:0,p0:0,mv:0,t:0,vx:0};   // p：半圈數，偶數正面、奇數背面
const turnTab=()=>G.mode==='hub'&&$('modal').hidden&&(!$('tabLook').hidden?'tabLook':!$('tabGear').hidden?'tabGear':'');
const turnOn=()=>!!turnTab()&&PT.on();
const turnReset=()=>{TURN.p=TURN.to=0;TURN.id=null};
{const w=f=>function(c,dt){if(c!==hubChar||!turnOn())return f(c,dt);const k=Math.cos(TURN.p*Math.PI);c.root.rotation.y=k<0?Math.PI-.35:.35;f(c,dt);if(!TURN.pv)c.m.scale.x*=Math.max(.05,Math.abs(k))};rgUpd=w(rgUpd);ptUpd=w(ptUpd)}
function turnStep(dt){if(TURN.id==null){const d=TURN.to-TURN.p;TURN.p=Math.abs(d)<.004?TURN.to:TURN.p+d*Math.min(1,dt*11)}}
{const f=updWorld;updWorld=function(dt){const on=turnOn();if(on)turnStep(dt);TURN.pv=on&&!!document.getElementById('trPv');f(dt);if(TURN.pv)turnPv()}}
{const f=switchTab;switchTab=function(t){turnReset();return f.apply(this,arguments)}}
/* 手勢：從角色身上開始拖；往上下拖不理會 */
addEventListener('pointerdown',e=>{if(TURN.id!=null||e.button||!turnOn())return;const t=e.target;if(!(t.id==='gl'||t.id==='hub'||t.id==='trPv'||t.classList&&t.classList.contains('turnH')))return;TURN.id=e.pointerId;TURN.x=e.clientX;TURN.y=e.clientY;TURN.p0=TURN.p;TURN.mv=0;TURN.vx=0;TURN.lx=e.clientX;TURN.lt=e.timeStamp});
addEventListener('pointermove',e=>{if(e.pointerId!==TURN.id)return;const d=e.clientX-TURN.x;if(!TURN.mv&&Math.abs(d)<6)return;TURN.mv=1;const q=Math.max(1,e.timeStamp-TURN.lt);TURN.vx=TURN.vx*.5+(e.clientX-TURN.lx)/q*.5;TURN.lx=e.clientX;TURN.lt=e.timeStamp;TURN.p=TURN.p0+d/230});
const turnUp=e=>{if(e.pointerId!==TURN.id)return;TURN.id=null;if(!TURN.mv){TURN.to=Math.round(TURN.p0);return}const b=Math.round(TURN.p0),d=TURN.p-b,fl=e.timeStamp-TURN.lt<90&&Math.abs(TURN.vx)>.25&&Math.sign(TURN.vx)===Math.sign(d);TURN.to=fl||Math.abs(d)>.28?b+Math.sign(d)*Math.max(1,Math.round(Math.abs(d))):b;if(TURN.to!==b){if(typeof sfx==='function')sfx('whoosh');if(!(SAVE.turnTip>1)){SAVE.turnTip=(SAVE.turnTip||0)+1;save();if(SAVE.turnTip>1)document.querySelectorAll('.turnH').forEach(x=>x.remove())}}};
addEventListener('pointerup',turnUp);addEventListener('pointercancel',turnUp);
/* 電腦版預覽 */
function turnPv(){const v=document.getElementById('trPv'),c=hubChar;if(!v||!c)return;const d=Math.min(2,devicePixelRatio||1),W=Math.round(v.clientWidth*d),H=Math.round(v.clientHeight*d);if(!W)return;if(v.width!==W||v.height!==H){v.width=W;v.height=H}const x=v.getContext('2d'),k=Math.cos(TURN.p*Math.PI),R=c.rig,bk=k<0;x.clearRect(0,0,W,H);
  x.save();x.translate(W/2,H*.95);x.fillStyle='rgba(0,0,0,.5)';x.beginPath();x.ellipse(0,0,H*.2,H*.026,0,0,7);x.fill();x.scale(Math.max(.04,Math.abs(k))*(bk?1:-1)*(c.face||1),1);
  if(R&&R.on){const s=H*.94/560,w=RG_S.W*s,h2=RG_S.H*s,lw=typeof lwCv==='function'&&lwCv(R),L=()=>{if(lw){x.globalCompositeOperation='lighter';x.drawImage(lw,-450*s,-605*s,w,h2);x.globalCompositeOperation='source-over'}};if(!bk)L();x.drawImage(R.cv,-450*s,-605*s,w,h2);if(bk)L()}
  else{const im=c.mat.map&&c.mat.map.image,M=c.M,n=c.fr>>1;if(im&&n>=0){const s=H*.8/M.body;x.drawImage(im,n*im.width/M.n,0,im.width/M.n,im.height,-M.w*s/2,-(M.h-(M.pad||0))*s,M.w*s,M.h*s)}}
  x.restore()}
{const f=renderLook;renderLook=function(){f.apply(this,arguments);if(!PT.on())return;const b=$('tabLook'),p=b.querySelector('.ptPick'),tip=!(SAVE.turnTip>1);if(!p)return;const cw=DK.on&&typeof campOn==='function'&&campOn()&&CP.on;b.classList.toggle('pv',!!cw);if(cw)p.before(h('canvas',{id:'trPv','aria-label':'角色預覽，左右拖動可翻面'}));
  const o=document.querySelector('#hub>.turnH');if(o)o.remove();if(tip)cw?p.before(h('p',{cls:'turnH'},'按住角色左右拖，看背面')):!DK.on&&$('hub').append(h('p',{cls:'turnH fl',style:`top:${Math.round(b.getBoundingClientRect().top-$('hub').getBoundingClientRect().top-34)}px`},'左右滑動看背面'))}}
{const f=switchTab;switchTab=function(t){const r=f.apply(this,arguments);if(t!=='tabLook')document.querySelectorAll('#hub>.turnH').forEach(x=>x.remove());return r}}
