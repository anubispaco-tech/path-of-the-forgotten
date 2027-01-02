/* 被遺忘者之路 · 全站場景氣氛（v1.31.0）
 * scAtm(主題)：場景圖＋光束＋兩層霧＋失焦近景＋粒子的共用圖層；主題空白時只有光束、霧、粒子（疊在營地上）。
 * 用在：召喚（寶箱在祭壇上）、任務、天賦、裝備、外觀、標題，以及無盡／遠征／走位生存／競技場的入口。 */
'use strict';
Object.assign(SC_FT,{summon:'v',hall:'r',snowf:'i',volc:'r',dune:'r',trial:'i',colo:'i'});
const SC_FX={abbey:'e',abyss:'e',goblin:'e',volc:'e',hall:'e',trial:'e',desert:'s',dune:'s',sky:'v',summon:'v',frost:'n',snowf:'n',colo:'s',drown:'n',garden:'n',temple:'s',rift:'v'};
const scU=n=>`url(../${ptUrl(n)})`;
function scAtm(t,o={}){const f=o.tint||SC_FT[t]||'g',st=`--fg:${scU('fog_'+f)};--ry:${scU('ray_'+f)};`+(t?`--im:${scU('sc_'+t)};--if:${scU('sc_'+t+'_f')};--il:${scU('sc_'+t+'_l')};`:'');
  const w=h('div',{cls:'scW'+(t?'':' bare')+(o.cls?' '+o.cls:''),'data-t':t||'camp'},h('div',{cls:'scS scC',style:st},t?h('div',{cls:'scBg'}):null,h('div',{cls:'scRay'}),h('div',{cls:'scFog a'}),o.boss?scBoss({boss:o.boss}):null,h('div',{cls:'scFog b'}),t?h('div',{cls:'scFg'}):null,t?h('div',{cls:'scLow'}):null,t?h('div',{cls:'scShade'}):null),
    h('div',{cls:'scFx fx-'+(o.fx||SC_FX[t]||'g')},...Array.from({length:o.n||12},(_,i)=>h('i',{style:`left:${(i*37+11)%97}%;animation-delay:${-(i*1.37%9).toFixed(2)}s;animation-duration:${(6+i*13%5).toFixed(1)}s`}))));return w}
/* ================= 分頁背景 ================= */
const SC_TAB={tabQuest:'hall',tabTal:'sky'};
function scTabs(){const hub=$('hub');if(!hub||hub.hidden||!PT.on())return;const desk=document.body.classList.contains('desk'),tab=[...document.querySelectorAll('#hub .tab')].find(t=>!t.hidden);if(!tab)return;const port=uiPort(),want=desk?'camp':port?(tab.id==='tabStage'||tab.id==='tabGacha')?'':SC_TAB[tab.id]||'camp':'';
  let a=$('hubAtm');if(!a){a=h('div',{id:'hubAtm'});hub.prepend(a)}if(a.dataset.t!==want){a.dataset.t=want;const old=a.firstChild;if(want)a.append(scAtm(want==='camp'?'':want,want==='camp'?{tint:'g',fx:'g',n:10}:{}));if(old){old.classList.add('out');setTimeout(()=>old.remove(),380)}}
  if(port){const nv=document.querySelector('.hubNav');if(nv&&nv.offsetHeight)document.documentElement.style.setProperty('--navh',nv.offsetHeight+'px')}
  document.body.classList.toggle('scPg',!!(port&&SC_TAB[tab.id]));
  if(want==='camp'&&port){const H=a.clientHeight||1,y=tab.getBoundingClientRect().top-a.getBoundingClientRect().top;a.style.setProperty('--pb',(H-y+6)+'px');a.style.setProperty('--bf',(H-y+30)+'px')}else{a.style.removeProperty('--pb');a.style.removeProperty('--bf')}}
{const f=renderHub;renderHub=function(...q){const r=f.apply(this,q);scTabs();return r}}
{const f=switchTab;switchTab=function(t){const r=f(t);scTabs();return r}}
addEventListener('resize',()=>setTimeout(scTabs,160));
/* ================= 召喚：寶箱放在祭壇上，左右滑換箱 ================= */
let gaSel=0,gaDir=0;
{const f=renderGacha;renderGacha=function(){f();const box=$('tabGacha');box.classList.remove('sc');if(!scOn())return;const B=[...box.querySelectorAll(':scope>.box')];if(!B.length)return;const n=D.BOXES.length;gaSel=clamp(gaSel,0,n-1);const bx=D.BOXES[gaSel],el=B[gaSel],lock=el.classList.contains('lock');
  const go=k=>{k=clamp(k,0,n-1);if(k===gaSel)return;gaDir=k>gaSel?1:-1;gaSel=k;if(typeof sfx==='function')sfx('step');renderGacha()};
  const desk=DK.on,old=box.querySelector('.scW'),tot=bx.rates.reduce((s,r)=>s+r[1],0),st=[old||scAtm('summon',{n:16}),
    h('div',{cls:'gaHd'},h('h4',null,bx.n),h('p',null,lock?'首次通關第三章解鎖':bx.d)),
    h('div',{cls:'gaCh'+(gaDir?gaDir>0?' fr':' fl':'')},h('u'),h('i',{style:`background-image:url(${ptUrl('ch_'+bx.id)})`}),h('s')),
    h('button',{type:'button',cls:'gaAr l','aria-label':'上一個箱子',disabled:!gaSel,on:{click:()=>go(gaSel-1)}}),h('button',{type:'button',cls:'gaAr r','aria-label':'下一個箱子',disabled:gaSel===n-1,on:{click:()=>go(gaSel+1)}})],
    pn=h('div',{cls:'gaPn'},...(bx.pity||[]).map(([k,m])=>{const c=bx.id==='soul'&&m>=4?SAVE.pity.soulL:SAVE.pity[bx.id==='rune'?'rune':'soul'];return h('div',{cls:'gaPt'},h('span',null,`再 ${Math.max(1,k-c)} 抽必出${bx.kind==='gear'?D.RARITY[m].n:m+' 階'}以上`),h('i',null,h('b',{style:`width:${clamp(c/k*100,0,100)}%`})))}),
      el.querySelector('.bxB'),h('div',{cls:'gaLk'},el.querySelector('.link'),h('button',{type:'button',cls:'link',on:{click:()=>toast('魂晶來自首次通關、每日任務、成就與魂晶礦坑')}},'魂晶怎麼拿'))),
    sl=h('div',{cls:'gaSl'},...D.BOXES.map((q,i)=>h('button',{type:'button',cls:(i===gaSel?'on':'')+(q.unlock&&!unlocked(q.unlock)?' lk':''),'aria-label':q.n,on:{click:()=>go(i)}},h('i',{style:`background-image:url(${ptUrl('ch_'+q.id)})`}),h('b',null,q.n)))),
    X=desk?h('div',{cls:'gaX gaD b-'+bx.id+(lock?' lk':'')},h('div',{cls:'gaSt'},...st),h('div',{cls:'gaRt'},sl,h('div',{cls:'gaRa'},h('b',null,'機率'),...bx.rates.map(([t,w])=>h('div',{style:`--c:${bx.kind==='gear'?D.RARITY[t].col:'#8fa8ff'};--w:${w/tot*100}%`},h('span',null,bx.kind==='gear'?D.RARITY[t].n:D.RUNE_TIERS[t-1]+'（'+t+' 階）'),h('i'),h('em',null,(w/tot*100).toFixed(1)+'%')))),pn)):h('div',{cls:'gaX b-'+bx.id+(lock?' lk':'')},...st,pn,sl);gaDir=0;
  let x0=null,y0;X.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});X.addEventListener('pointerup',e=>{if(x0==null)return;const d=e.clientX-x0;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.clientY-y0)){SC.sup=performance.now();go(gaSel+(d<0?1:-1))}x0=null});X.addEventListener('pointercancel',()=>{x0=null});X.addEventListener('click',e=>{if(performance.now()-(SC.sup||-999)<60){e.stopPropagation();e.preventDefault()}},true);
  box.replaceChildren(X);box.classList.add('sc')}}
/* 抽之前：箱子震動、爆光，再出結果 */
{const f=pull;let busy=0;pull=function(bx,n){const c=document.querySelector('#tabGacha:not([hidden]) .gaCh');if(!c||!$('modal').hidden||SAVE[bx.cur]<(n>=10?bx.cost10:bx.cost)||matchMedia('(prefers-reduced-motion:reduce)').matches)return f(bx,n);if(busy)return;busy=1;c.classList.add('open');if(typeof sfx==='function')sfx('door');setTimeout(()=>{busy=0;f(bx,n)},720)}}
/* ================= 玩法入口：滿版場景 ================= */
const SCN={want:null};
function scWin(t,o={}){SCN.want=t;const m=$('modal'),b=$('modalBox');m.classList.add('scn');m.dataset.sc=t;const cur=m.querySelector(':scope>.scW:not(.pass)');if(!cur||cur.dataset.t!==t){const w=scAtm(t,o);if(cur){cur.classList.add('pass');setTimeout(()=>cur.remove(),760);m.insertBefore(w,cur)}else m.insertBefore(w,b)}
  b.querySelectorAll('.btn.gold').forEach(x=>x.classList.replace('gold','pri'));
  const bk=[...b.querySelectorAll('.btn')].find(x=>x.textContent==='關閉');if(bk){const r=bk.closest('.row');b.prepend(h('button',{type:'button',cls:'scBk','aria-label':'返回',on:{click:()=>bk.click()}},h('span',null,'返回')));if(r&&r.children.length===1)r.hidden=true}
  if(DK.on&&!b.querySelector('.scR')){ // 電腦版：右半部自己捲動，不會蓋到石框
    const ar=b.querySelector('.arenaC');if(ar){const c=ar.querySelector(':scope>.ch'),t=ar.querySelector(':scope>h4');b.prepend(h('div',{cls:'resHead'},c?h('small',null,c.textContent):null,t?h('h2',null,t.textContent):null));c&&c.remove();t&&t.remove()}
    const R=h('div',{cls:'scR'},h('div',{cls:'scRi'},...[...b.children].filter(e=>!e.matches('.scBk,.resHead'))));b.append(R)}}
function scWinOff(){queueMicrotask(()=>{if(SCN.want)return;const m=$('modal');m.classList.remove('scn');delete m.dataset.sc;m.querySelectorAll(':scope>.scW').forEach(e=>e.remove())})}
{const f=showModal;showModal=function(...k){SCN.want=null;const r=f(...k);scWinOff();return r}}
{const f=closeModal;closeModal=function(){SCN.want=null;const r=f();scWinOff();return r}}
const scnOn=()=>PT.on()&&!$('modal').hidden;
{const R={snow:['snowf','wyrm'],lava:['volc','magmaking'],desert:['dune','pharaoh']};const f=enEntry;enEntry=function(){f();if(!scnOn())return;const q=R[RG.sel]||R.snow;scWin(q[0],{boss:q[1]})}}
{const f=tkEntry;tkEntry=function(){f();if(scnOn())scWin('throne',{boss:'tombking'})}}
{const f=dgEntry;dgEntry=function(){f();if(scnOn())scWin('trial')}}
{const f=regionModal;regionModal=function(id){f(id);if(id==='ar'&&scnOn()&&arOpen()){const W=arCard();scWin('colo',{boss:W.boss[W.boss.length-1]});$('modalBox').querySelector('.ptBan')&&$('modalBox').querySelector('.ptBan').classList.remove('ptBan')}}}
/* 標題頁：霧與磷火 */
{const t=$('title');if(t)t.prepend(scAtm('',{tint:'g',fx:'g',n:14,cls:'ttl'}))}
/* 圖片載入瞬間失敗（網路不穩）：隔一下自動重試，最多 3 次，不留破圖 */
addEventListener('error',e=>{const t=e.target;if(!t||!t.getAttribute||!/^(img|image)$/i.test(t.tagName))return;const k=t.hasAttribute('href')?'href':'src',u=t.getAttribute(k),n=+(t.dataset.re||0);if(!u||n>2||/^(data|blob):/.test(u))return;t.dataset.re=n+1;setTimeout(()=>{if(t.isConnected)t.setAttribute(k,u.split('#')[0].replace(/[?&]re=\d/,'')+'?re='+(n+1))},500*(n+1))},true);
