/* 被遺忘者之路 · 出征頁精簡（v1.58.1，只在手機）：畫面留給場景，平常下方只有一列
 * 難度鈕（難度＋評級）｜快速通關（能用才出現）｜出征。點難度鈕展開石板：難度、夢魘階數、戰力、侵蝕與掉落
 * 無盡、遠征、走位生存、牧場、競技場收進右側「玩法」鈕。零件都是原本產生的，只搬位置 */
'use strict';
const SLM={open:false,g:null},slmOn=()=>scOn()&&!document.body.classList.contains('desk');
function slmSet(v){SLM.open=v;const X=document.querySelector('.scX');if(X)X.classList.toggle('slO',v);document.querySelectorAll('.slB').forEach(b=>b.setAttribute('aria-expanded',v));scFit()}
{const f=scCard;scCard=function(st){const el=f(st);if(!slmOn())return el;const q=s=>el.querySelector(':scope>'+s),seg=q('.diffSeg'),r=el.querySelector('.scBtns');if(!seg||!r)return el;
  const box=q('.qkBox'),P0=h('div',{cls:'slP'}),df=qkDiff(st),em=box&&box.querySelector('.qkCmp em'),c=box?box.style.getPropertyValue('--qc'):'';
  for(const e of[seg,q('.nmRow'),box,q('.eroL')])if(e)P0.append(e);
  const qk=[...r.children].find(b=>b.textContent==='快速通關');if(qk&&qk.disabled)qk.remove();const qn=r.querySelector('.qkN');if(qn&&qn.textContent.length>3){qn.setAttribute('aria-label',qn.textContent);qn.textContent='推到頂'}
  r.prepend(h('button',{type:'button',cls:'btn slB','aria-expanded':SLM.open,'aria-label':'難度與戰力',style:'--qc:'+(c||'#cfc4aa'),on:{click:()=>slmSet(!SLM.open)}},h('b',null,df.n),em?h('span',null,em.textContent):null));r.classList.add('slR');r.classList.toggle('q3',!!qk&&!qk.disabled);r.before(P0);return el}}
/* 點場景任何地方就收起石板 */
addEventListener('pointerdown',e=>{if(SLM.open&&e.target.closest&&e.target.closest('.scX')&&!e.target.closest('.slP,.scBtns'))slmSet(false)},true);
{const f=scSettle;scSettle=function(){const i=SC.i;f();if(SLM.open&&i!==SC.i)slmSet(false)}}
/* 玩法清單 */
function slmModes(){const g=SLM.g;if(!g)return;showModal(h('div',{cls:'resHead'},h('h2',null,'玩法')),h('div',{cls:'slL'},...[...g.querySelectorAll('.mt')].map(m=>{const b=m.querySelector('b'),s=m.querySelector('span'),bt=m.querySelector('button'),ic=m.querySelector('svg,img');return h('button',{type:'button',cls:'slM'+(m.classList.contains('go')?' go':''),disabled:!bt||bt.disabled,on:{click:()=>{closeModal();bt.click()}}},ic?ic.cloneNode(true):null,h('div',null,h('b',null,b.firstChild.textContent),s?h('span',null,s.textContent):null),m.classList.contains('go')?h('em',null,'進行中'):m.matches('.gtStrip')?h('em',null,'新年'):null)})),h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉')))}
{const f=renderStages;renderStages=function(){f();if(!slmOn())return;const X=document.querySelector('#tabStage .scX');if(!X)return;X.classList.add('slim');X.classList.toggle('slO',SLM.open);const g=X.querySelector(':scope>.modeG'),side=X.querySelector('.scSide');SLM.g=g;if(g&&side){const run=g.querySelector('.mt.go'),ny=g.querySelector('.gtStrip');g.remove();side.append(h('button',{type:'button',cls:'scB slG',on:{click:slmModes}},svg('crown'),h('span',null,'玩法'),run||ny?h('small',{cls:run?'go':''},run?'進行中':'新年'):null))}scFit()}}
