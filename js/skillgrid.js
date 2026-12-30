/* 被遺忘者之路：暫停選單的技能格（v1.26）。只放圖示與等級，點一下在下方看說明 */
'use strict';
/* list：{ic 圖示, n 名稱, t 說明, lv 角標, col 名稱顏色, tag 小註} */
function skGrid(list,empty){if(!list.length)return h('p',{cls:'skNone'},empty||'還沒有拿到技能');
  const info=h('div',{cls:'skInfo','aria-live':'polite'}),B=[],show=i=>{const q=list[i];B.forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-pressed',i===j)});info.replaceChildren(h('b',{style:q.col?'color:'+q.col:''},q.n),q.tag?h('small',null,q.tag):'',h('p',null,q.t))};
  list.forEach((q,i)=>B.push(h('button',{type:'button',cls:'skB','aria-label':q.n,on:{click:()=>show(i)}},typeof q.ic==='string'?svg(q.ic):q.ic,q.lv?h('em',null,q.lv):null)));
  const el=h('div',{cls:'skBox'},h('div',{cls:'skG'},...B),info);show(0);return el}
/* 音效與音樂並成一列 */
{const go=()=>{const q=[...document.querySelectorAll('#pause .qrow')].filter(e=>e.querySelector('#sfxSeg')||e.classList.contains('bgmRow'));if(q.length===2&&!document.querySelector('#pause .qset')){const w=h('div',{cls:'qset'});q[0].before(w);w.append(...q)}};go();const f=openPause;openPause=function(){f();go()}}
/* 一般關卡 */
{const f=openPause;openPause=function(){f();if($('pause').hidden||!RUN)return;const L=Object.keys(RUN.perks).map(id=>{const p=D.PERKS.find(x=>x.id===id),n=RUN.perks[id];return{ic:p.icon,n:p.n,t:p.d,lv:n>1?n:'',tag:n>1?`已疊 ${n} 次`:'',col:p.rar==='c'?'':D.PERK_RAR[p.rar].col}});
  for(const c of RUN.curses){const x=D.CURSES.find(y=>y.id===c);L.push({ic:'skull',n:x.n,t:x.d,tag:'詛咒',col:'#e0776a'})}
  $('pausePerks').replaceChildren(skGrid(L));$('pauseInfo').textContent=`第 ${RUN.roomN} 間，共 ${RUN.total} 間。局內等級 ${RUN.rlv}，擊殺 ${RUN.kills}`}}
/* 無邊際：技能、奧義、裝備放同一排，傷害來源收在下面 */
{const f=enPause;enPause=function(){f();const o=$('enCh');if(!EN||EN.dg||o.hidden)return;const sh=o.querySelector('.enP');if(!sh||!sh.querySelector('.btn.pri'))return;const L=[],S=ED.skills;
  if(EN.ult&&S[EN.ult])L.push({ic:S[EN.ult].ic,n:S[EN.ult].n.replace('奧義 · ',''),t:S[EN.ult].d(1),tag:'奧義',col:'#e8c070'});
  for(const k in EN.K||{})if(EN.K[k]&&typeof KB!=='undefined'){const q=[].concat(KB[EN.sch]||[]).find(x=>x.k===k||x.id===k);if(q)L.push({ic:q.ic,n:q.n,t:q.d,tag:'組合技',col:'#e8c070'})}
  for(const k in EN.S)if(EN.S[k]&&S[k]&&k!==EN.ult)L.push({ic:S[k].ic,n:S[k].n,t:S[k].d(EN.S[k]),lv:EN.S[k],tag:EN.aw===k?'已覺醒':EN.S[k]>=S[k].max?'已滿級':''});
  for(const g of Object.values(EN.gear))L.push({ic:gearIc(g),n:g.n,t:[enVal(g),...g.fx.map(x=>ED.fx[x].n+(ED.fx[x].d?'：'+(typeof ED.fx[x].d==='function'?ED.fx[x].d():ED.fx[x].d):''))].join('；'),tag:D.RARITY[g.r].n,col:D.RARITY[g.r].col});
  sh.querySelectorAll('.enG').forEach(e=>e.remove());const bars=[...sh.querySelectorAll('.enBar')],hd=[...sh.children].find(e=>e.tagName==='B');
  sh.prepend(skGrid(L));if(hd)hd.remove();
  if(bars.length){const d=h('details',{cls:'skDmg'},h('summary',null,'傷害來源'),...bars);const n=sh.querySelector('.saveNote');n?n.after(d):sh.append(d)}else{const e=[...sh.children].find(x=>x.tagName==='SMALL');if(e)e.remove()}}}
