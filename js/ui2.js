/* 被遺忘者之路 · 營地介面整理（v1.22.0）：角色縮小、整頁分頁、活動入口方塊、可領取排前面。只影響手機直式；電腦版沿用 desk.js */
'use strict';
const uiPort=()=>innerWidth<innerHeight&&!document.body.classList.contains('desk');
/* 召喚、任務、天賦跟角色無關：整頁顯示 */
const UI_FULL=['tabGacha','tabQuest','tabTal'];
{const f=qkHero;qkHero=function(){f();const on=G.mode==='hub'&&uiPort()&&UI_FULL.some(k=>!$(k).hidden);if(on){if(typeof hubChar!=='undefined'&&hubChar)hubChar.root.visible=false;if(PT.hubSh)PT.hubSh.visible=false}document.body.classList.toggle('uiFull',on)}}
/* 角色大小跟著上方剩下的空間走 */
let uiGapV=0,uiGapT=-9;
function uiZ(z){if(G.mode!=='hub'||!uiPort())return z;if(Math.abs(G.time-uiGapT)>.25){uiGapT=G.time;const hd=document.querySelector('#hub .hubTop'),tb=[...document.querySelectorAll('#hub .tab')].find(x=>!x.hidden);if(hd&&tb)uiGapV=tb.getBoundingClientRect().top-hd.getBoundingClientRect().bottom}return uiGapV>60?clamp(VH/uiGapV*3.55,9.5,26):z}
/* 出征頁：四個活動收成一排方塊，整塊都能按 */
{const f=renderStages;renderStages=function(){f();if(!uiPort())return;const box=$('tabStage'),L=[...box.querySelectorAll('.idle')].filter(e=>e.matches('.enStrip,.arStrip'));if(L.length<2)return;const g=h('div',{cls:'modeG'});const mp=box.querySelector('.worldMap');if(innerHeight<760&&mp)mp.before(g);else L[0].before(g);for(const e of L){const b=e.querySelector('button');e.classList.add('mt');if(b){b.setAttribute('aria-label',(e.querySelector('b').firstChild.textContent||'')+b.textContent);e.classList.toggle('off',b.disabled);e.classList.toggle('go',b.textContent.includes('繼續'))}g.append(e)}}}
/* 任務頁：可以領的排最前面，其次每日、區域、成就 */
{const f=renderQuests;renderQuests=function(){f();if(!uiPort())return;const box=$('tabQuest'),S=[];let c=null;for(const e of[...box.children]){if(e.classList.contains('tabTitle')||!c)S.push(c=[]);c.push(e)}
  const rdy=e=>e.classList&&!e.classList.contains('tabTitle')&&!!e.querySelector('button.btn:not(:disabled)'),od=s=>{const t=s[0].textContent;return t.startsWith('每日')?0:t.startsWith('區域')?1:t.startsWith('成就')?2:3};
  for(const s of S){if(od(s)===2){const[t,...r]=s;if(r.length===1&&r[0].children.length>2){const k=[...r[0].children];k.filter(rdy).reverse().forEach(e=>r[0].prepend(e))}else{const a=r.filter(rdy),b=r.filter(e=>!rdy(e));s.splice(1,s.length,...a,...b)}}}
  S.sort((a,b)=>od(a)-od(b));box.append(...S.flat())}}
/* 裝備頁：數值表收在「戰力」底下，點一下展開（v1.24.1） */
{const f=renderGear;renderGear=function(){f();const box=$('tabGear'),g=box.querySelector('.statGrid:not(.two)'),t=box.querySelector('.tabTitle small');if(!g||!t||!t.textContent.startsWith('戰力'))return;const w=h('div',{cls:'stF'}),L=[];for(let e=g;e&&(e===g||e.matches('.fxList,.tgl'));e=e.nextElementSibling)L.push(e);g.before(w);w.append(...L);w.hidden=!SAVE.stOpen;
  const b=h('button',{type:'button',cls:'stB','aria-expanded':String(!!SAVE.stOpen),on:{click:()=>{SAVE.stOpen=!SAVE.stOpen;save();w.hidden=!SAVE.stOpen;b.setAttribute('aria-expanded',String(!!SAVE.stOpen))}}},t.textContent,h('i',null,'▾'));t.replaceWith(b)}}
/* v1.17 以前的通關沒記到派別：從排行榜後台找回自己的 20 波通關紀錄，只補空白的派別 */
function recFill(rows){const me=telPid().slice(-6),K={snow:'en',lava:'enL',desert:'enD'};let n=0;for(const r of rows||[]){if(r.id!==me||!r.win||r.w<20)continue;const B=SAVE[K[bdKind(r.sch)]],k=(r.sch||'').replace(/^(lava|desert)_/,'');if(!B||!B.win||!ED.schools[k])continue;const S=B.sc||(B.sc={});if(S[k])continue;const t=r.tr||0;S[k]={t,b:{[t]:r.t},n:1};if(B.tr==null||B.tr<t+1)B.tr=Math.min(10,t+1);n++}if(n)save();return n}
{const f=renderHub;let done=0;renderHub=function(...a){const r=f.apply(this,a);if(!done&&SAVE&&TEL_URL&&!SAVE.telOff&&SAVE.en&&SAVE.en.win&&Object.values(SAVE.en.sc||{}).reduce((s,o)=>s+o.n,0)<SAVE.en.win){done=1;fetch(TEL_URL+'?action=board').then(r=>r.json()).then(d=>{if(d&&d.ok)recFill(d.rows)}).catch(()=>{})}return r}}
