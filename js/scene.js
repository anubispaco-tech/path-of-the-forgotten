/* 被遺忘者之路 · 出征場景（v1.28.0）
 * 一章一張滿版大圖，往下滑把路拉過來、走進下一章（v1.31.0 改向）：走過的場景放大散開，穿過霧，下一章從深處靠近；左右滑也可以。
 * 地圖收進右側按鈕。舊的出征頁照常產生，再把各個零件搬到新位置，所以規則與按鈕行為不變。 */
'use strict';
const SC={i:null,map:false,acts:false,x:0,to:0,v:0,run:0,go:0,an:0,drag:false};
const SC_FT={crypt:'g',grove:'g',swamp:'g',throne:'g',abbey:'r',abyss:'r',goblin:'r',desert:'r',frost:'i',sky:'v',drown:'g',garden:'i',temple:'i',rift:'v'};
const scOn=()=>PT.on()&&(uiPort()||document.body.classList.contains('desk'));
const scList=()=>D.STAGES.filter(s=>s.type==='main');
const scOpen=s=>!s.req||!!SAVE.clear[s.req];
function scStart(){const L=scList();if(SAVE.run){const k=L.findIndex(s=>s.id===SAVE.run.id);if(k>=0)return k}const last=L.findIndex(s=>s.id===SAVE.scI);if(last>=0&&SAVE.clear[L[last].id]!==1)return last;
  let k=0;L.forEach((s,i)=>{if(scOpen(s))k=i});return last>=0&&!scOpen(L[Math.min(last+1,L.length-1)])?last:k}
function scBoss(st){const B=[].concat(st.boss);return h('div',{cls:'scBoss'+(B.length>1?' two':'')},...B.map(k=>{const m=PT.meta['c_'+k]||(PT.meta.chars||{})['c_'+k]||scMeta(k);return h('i',{style:`--ar:${m.w/m.h};--n:${m.n};--u:url(../${ptUrl('c_'+k)})`})}))}
function scMeta(k){for(const q of Object.values(PT.meta))if(q&&q['c_'+k])return q['c_'+k];return{w:400,h:400,n:6}}
function scCard(st){const el=stageCardMain(st,()=>{const s=document.querySelector(`.scS[data-id="${st.id}"]`);if(s){s.querySelector('.stg').replaceWith(scCard(st));scFit()}});el.classList.remove('ptBan');
  const c=el.querySelector(':scope>.clr'),ch=el.querySelector('.ch'),h4=el.querySelector('h4');const hd=h('div',{cls:'scHd'},ch,h4);if(c)hd.append(c);el.prepend(hd);
  const g=el.querySelector(':scope>.btn'),q=el.querySelector('.qkRow');if(g){g.classList.add('scGo');const r=h('div',{cls:'scBtns'});g.before(r);if(q)r.append(...q.children),q.remove();r.append(g)}return el}
function scSlide(st){const s=h('section',{cls:'scS'+(scOpen(st)?SAVE.clear[st.id]?'':' new':' lk'),'data-id':st.id,'data-t':st.theme},h('div',{cls:'scBg'}),h('div',{cls:'scRay'}),h('div',{cls:'scFog a'}),scBoss(st),h('div',{cls:'scFog b'}),h('div',{cls:'scFg'}),h('div',{cls:'scLow'}),h('div',{cls:'scShade'}));return s}
function scNear(){const S=document.querySelectorAll('.scT>.scS'),L=scList();let ad=0;S.forEach((s,i)=>{const d=Math.abs(i-SC.x);if(d<1.7&&!s.dataset.on){s.dataset.on=1;s.style.setProperty('--im',`url(../${ptUrl('sc_'+s.dataset.t)})`);for(const[k,n]of[['--if','sc_'+s.dataset.t+'_f'],['--il','sc_'+s.dataset.t+'_l'],['--fg','fog_'+SC_FT[s.dataset.t]],['--ry','ray_'+SC_FT[s.dataset.t]]])s.style.setProperty(k,`url(../${ptUrl(n)})`)}if(d<1.7&&!s.querySelector('.stg')){s.append(scCard(L[i]));ad=1}});if(ad)scFit()}
/* 依實際高度排版：底部選單（含 iPhone 安全區）、資訊面板多高，角色與首領就站在上面 */
function scFit(){const X=document.querySelector('.scX');if(!X||!X.clientHeight)return;const nav=document.querySelector('.hubNav'),desk=document.body.classList.contains('desk');if(!desk&&nav){const n=nav.offsetHeight+'px',b=document.documentElement;if(n!==b.style.getPropertyValue('--navh'))b.style.setProperty('--navh',n)}
  const H=X.clientHeight,k=X.getBoundingClientRect().height/H||1;document.querySelectorAll('.scT>.scS').forEach((s,i)=>{const c=s.querySelector('.stg');if(!c)return;const slm=X.classList.contains('slim'),f=slm?c.querySelector(X.classList.contains('slO')?':scope>.slP':':scope>.scBtns'):[...c.children].find(e=>!e.classList.contains('scHd')&&e.offsetHeight),hd=c.querySelector('.scHd'),run=X.classList.contains('hasRun')&&X.querySelector('.resume');if(!hd)return;
    const T=X.getBoundingClientRect().top,pt=run?(run.getBoundingClientRect().top-T)/k:f?(f.getBoundingClientRect().top-T)/k-(slm&&!X.classList.contains('slO')?H*.075:0):H*.65,ht=(hd.getBoundingClientRect().bottom-T)/k,hf=H-pt+H*.012,bf=hf+H*(slm&&!X.classList.contains('slO')?.1:.06),sl=slm,bh=clamp(H-bf-ht+H*.02,H*.25,H*(sl?.4:.31));
    s.style.setProperty('--pb',(H-pt).toFixed(1)+'px');s.style.setProperty('--bf',bf.toFixed(1)+'px');s.style.setProperty('--bh',bh.toFixed(1)+'px');if(i===SC.i){X.style.setProperty('--hf',hf.toFixed(1)+'px');X.style.setProperty('--px',(H-pt).toFixed(1)+'px');X.style.setProperty('--hh',clamp(bh*(sl?1.02:1.16),H*.27,H*(sl?.39:.34)).toFixed(1)+'px')}})}
const scSS=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* d>0 還在前方、d<0 已經走過。走過的疊在上面放大散開，近的東西放大得更快 */
function scPar(){const S=document.querySelectorAll('.scT>.scS');S.forEach((s,i)=>{const d=i-SC.x,on=Math.abs(d)<.999,a=Math.max(0,-d),f=Math.max(0,d),q=s.style;s.classList.toggle('scC',on);if(!on)return;q.zIndex=20-i;q.pointerEvents=Math.abs(d)<.5?'':'none';
    const E=s.__e||(s.__e={bg:s.querySelector('.scBg'),lo:s.querySelector('.scLow'),fg:s.querySelector('.scFg'),bo:s.querySelector('.scBoss')}),z=a?1+a*.8+a*a*.9:1-.13*f,zf=a?1+a*1.5+a*a*1.8:1-.12*f,zb=a?1+a*1.2+a*a:1-.34*f;
    q.opacity=(1-scSS(.34,.82,a)).toFixed(3);E.bg.style.transform=E.lo.style.transform=`scale(${z.toFixed(4)})`;E.fg.style.transform=`scale(${(zf*1.1).toFixed(4)})`;
    E.bo.style.transform=`translateX(calc(-50% + ${(a*70).toFixed(2)}cqw)) scale(${zb.toFixed(4)})`;E.bo.style.opacity=((1-scSS(.14,.46,a))*(1-scSS(.12,.62,f))).toFixed(3);
    const c=s.querySelector(':scope>.stg');if(c){const o=1-scSS(.04,.26,Math.abs(d));c.style.opacity=o.toFixed(3);c.style.visibility=o>.01?'':'hidden'}});
  const p=document.querySelector('.scPuff');if(p){const fr=SC.x-Math.floor(SC.x),k=Math.sin(Math.PI*clamp(fr,0,1)),n=S[Math.min(S.length-1,Math.max(0,Math.ceil(SC.x)))];p.style.opacity=(k*k*.9).toFixed(3);p.style.transform=`scale(${(1+fr*.45).toFixed(3)})`;p.style.visibility=k>.02?'visible':'hidden';if(n&&p.dataset.t!==n.dataset.t){p.dataset.t=n.dataset.t;p.style.setProperty('--fg',`url(../${ptUrl('fog_'+SC_FT[n.dataset.t])})`)}}}
function scSettle(){const L=scList(),i=clamp(Math.round(SC.x),0,L.length-1),st=L[i],box=document.querySelector('.scX');if(!box)return;const ch=SC.i!==i;SC.i=i;SC.run=0;SAVE.scI=st.id;
  box.querySelectorAll('.scPip').forEach((b,k)=>b.classList.toggle('on',L.length-1-k===i));const f=box.querySelector('.scFx');if(f.dataset.t!==st.theme){f.dataset.t=st.theme}
  box.querySelector('.scPrev').disabled=!i;box.querySelector('.scNext').disabled=i===L.length-1;scNpc(st);scFit();if(ch&&typeof sfx==='function')sfx('step')}
function scNpc(st){const w=document.querySelector('.scNpcW');if(!w)return;const n=Object.keys(D.NPCS).find(k=>D.NPCS[k].where===st.id),m=n&&scOpen(st)?npcMark(n):'';w.replaceChildren();if(!n||!scOpen(st))return;
  w.append(h('button',{type:'button',cls:'scB npc'+(m?' mk':''),'aria-label':D.NPCS[n].n,on:{click:()=>npcModal(n,()=>{closeModal();renderHub()})}},npcFace(n),h('span',null,'任務'),m?h('em',null,m):null))}
/* 換章：自己控制，不用瀏覽器的吸附捲動（要拖過半頁才會換，手感不順）。拖過 15% 或快速一撥就換 */
function scSet(x){SC.x=x;const X=document.querySelector('.scX');if(X)X.classList.toggle('drag',SC.drag||Math.abs(x-Math.round(x))>.002);scPar();scNear()}
function scTo(i,quick){const n=scList().length;i=clamp(i,0,n-1);SC.to=i;if(quick){SC.v=0;scSet(i);scSettle();return}SC.run=i>SC.x?1:i<SC.x?-1:0;if(!SC.an){SC.an=1;SC.lt=performance.now();requestAnimationFrame(scAnim)}}
function scAnim(t){if(SC.drag||!document.querySelector('.scT')){SC.an=0;return}let dt=Math.min(.05,Math.max(.001,(t-SC.lt)/1000));SC.lt=t;
  for(let k=0;k<2;k++){const h2=dt/2;SC.v+=((SC.to-SC.x)*70-SC.v*15.6)*h2;SC.x+=SC.v*h2}   // 接近臨界阻尼的彈簧
  if(Math.abs(SC.to-SC.x)<.0012&&Math.abs(SC.v)<.02){SC.an=0;SC.v=0;scSet(SC.to);scSettle();return}scSet(SC.x);requestAnimationFrame(scAnim)}
function scDrag(X,V){let id=null,x0,y0,s0,lp,lt,v=0,on=false,ax='y';const pr=e=>{const r=V.getBoundingClientRect();return ax==='x'?(x0-e.clientX)/(r.width||1):(e.clientY-y0)/((r.height||1)*.46)};
  X.addEventListener('pointerdown',e=>{if(e.button||SC.go||id!==null||e.target.closest('.modeG,.resume,.scMap,.slP'))return;id=e.pointerId;x0=e.clientX;y0=e.clientY;lt=e.timeStamp;s0=SC.x;v=0;lp=0;on=false});
  X.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dx=e.clientX-x0,dy=e.clientY-y0;if(!on){if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;ax=Math.abs(dx)>Math.abs(dy)?'x':'y';on=true;SC.drag=true;s0=SC.x;x0=e.clientX;y0=e.clientY;lp=0;lt=e.timeStamp;try{X.setPointerCapture(id)}catch(q){}return}
    const n=scList().length-1,q=pr(e),d=Math.max(1,e.timeStamp-lt);v=v*.6+(q-lp)/d*400;lp=q;lt=e.timeStamp;let x=s0+q;if(x<0)x*=.2;if(x>n)x=n+(x-n)*.2;if(Math.abs(v)>.02)SC.run=v>0?1:-1;scSet(x)});
  const up=e=>{if(e.pointerId!==id)return;id=null;if(!on)return;SC.drag=false;SC.sup=performance.now();if(!(SAVE.scTip>2)){SAVE.scTip=(SAVE.scTip||0)+1;const t=X.querySelector('.scTip');if(t)t.remove()}const b=Math.round(s0),d=SC.x-b,f=e.timeStamp-lt>90?0:v;SC.v=clamp(f,-5,5);
    scTo(f>.6||d>.15?Math.max(b,Math.floor(SC.x)+1):f<-.6||d<-.15?Math.min(b,Math.ceil(SC.x)-1):b)};
  X.addEventListener('pointerup',up);X.addEventListener('pointercancel',up);
  let wh=0;X.addEventListener('wheel',e=>{if(e.target.closest('.scMap'))return;e.preventDefault();const n=performance.now();if(n-wh<420||Math.abs(e.deltaY)<8)return;wh=n;scTo(SC.i+(e.deltaY<0?1:-1))},{passive:false});
  X.addEventListener('click',e=>{if(performance.now()-(SC.sup||-999)<60){e.stopPropagation();e.preventDefault()}},true)}
/* 主角的拆件畫布直接放進頁面 */
function scHero(){const w=document.querySelector('.scHero');if(!w||!scStage()||!hubChar||!hubChar.rig)return;const cv=hubChar.rig.cv;if(cv.parentNode!==w)w.replaceChildren(cv)}
function scModalActs(){const b=SC.actEl;if(!b)return;showModal(h('div',{cls:'resHead'},h('h2',null,'主動技'),h('p',{cls:'lkNote'},`帶 ${actSlots()} 個進副本，右下角按鈕施放`)),b,h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:()=>{SC.acts=false;closeModal()}}},'關閉')))}
{const f=renderStages;renderStages=function(){f();const box=$('tabStage');box.classList.remove('sc');if(!scOn())return;const L=scList(),desk=document.body.classList.contains('desk');if(SC.i==null)SC.i=scStart();SC.x=SC.i;
  const q=s=>box.querySelector(s),map=q('.worldMap');if(!map)return;const X=h('div',{cls:'scX'}),V=h('div',{cls:'scV'},h('div',{cls:'scT'},...L.map(scSlide)));
  const side=h('div',{cls:'scSide'}),b=(ic,t,fn,dot)=>{const e=h('button',{type:'button',cls:'scB',on:{click:fn}},svg(ic),h('span',null,t));if(dot)e.append(h('u'));return e};
  side.append(b('mapi','地圖',()=>{SC.map=true;q('.scMap').hidden=false}));
  // 地圖頁
  const M=h('div',{cls:'scMap',hidden:!SC.map},h('div',{cls:'scMapT'},h('b',null,'世界地圖'),h('button',{type:'button',cls:'btn ghost sm',on:{click:()=>{SC.map=false;M.hidden=true}}},'關閉'))),seg=q('.wldSeg');if(seg)M.append(seg);M.append(map);
  const qm=q('.qMini');if(qm){const t=qm.previousElementSibling;if(t&&t.matches('.tabTitle'))M.append(t);M.append(qm)}q('.worldWrap')&&q('.worldWrap').remove();
  map.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.wmNode');if(!g)return;const k=L.findIndex(s=>s.name===g.getAttribute('aria-label'));if(k<0)return;e.stopPropagation();SC.map=false;M.hidden=true;scTo(k,Math.abs(k-SC.i)>2)},true);
  if(!desk){ // 手機：其餘零件收成按鈕
    const id=[...box.querySelectorAll('.idle')].find(e=>!e.classList.contains('mt')&&!e.matches('.enStrip,.arStrip'));
    if(id){const bt=id.querySelector('button'),ig=idleGain();side.append(b('sweep','挖掘',()=>{if(bt.disabled)toast(`營地挖掘：${id.querySelector('span').textContent}`);else bt.click()},!bt.disabled&&ig.hrs>=1));id.remove()}
    const ac=q('.acts');if(ac){const t=ac.previousElementSibling;SC.actEl=ac;side.append(b('burst','主動技',()=>{SC.acts=true;scModalActs()}));if(t&&t.matches('.tabTitle'))t.remove();ac.remove();if(SC.acts)scModalActs()}}
  const pips=h('div',{cls:'scPips'},h('button',{type:'button',cls:'scNext','aria-label':'往前走',on:{click:()=>scTo(SC.i+1)}}),...L.map((s,i)=>h('button',{type:'button',cls:'scPip'+(i===SC.i?' on':'')+(scOpen(s)?SAVE.clear[s.id]?' cl':'':' lk'),'aria-label':s.name,on:{click:()=>scTo(i,Math.abs(i-SC.i)>1)}})).reverse(),h('button',{type:'button',cls:'scPrev','aria-label':'往回走',on:{click:()=>scTo(SC.i-1)}}));
  X.append(V,h('div',{cls:'scPuff'}),h('div',{cls:'scFx','data-t':''},...Array.from({length:14},(_,i)=>h('i',{style:`--i:${i};left:${(i*37+11)%97}%;animation-delay:${-(i*1.37%9).toFixed(2)}s;animation-duration:${(6+i*13%5).toFixed(1)}s`}))),h('div',{cls:'scHero'}),h('div',{cls:'scNpcW'}),side,SAVE.scTip>2?null:h('div',{cls:'scTip'},h('i'),desk?'滾輪換關，或點左邊箭頭':'往下滑，往前走'),
    pips);
  const res=q('.resume');if(res)X.append(res);X.classList.toggle('hasRun',!!res);
  if(desk){const l=q('.dkL');(l||box).replaceChildren(X);box.append(M)}else{const g=q('.modeG');const solo=box.querySelector('.idle');if(g)X.append(g);else if(solo){solo.classList.add('mt');X.append(h('div',{cls:'modeG one'},solo))}X.classList.toggle('noMode',!X.querySelector('.modeG'));box.replaceChildren(X,M)}
  box.classList.add('sc');SC.an=0;SC.drag=false;SC.v=0;SC.to=SC.i;scDrag(X,V);scSet(SC.i);scSettle();scHero();if(SC.pre&&SAVE.clear[SC.pre]&&L[SC.i]&&L[SC.i].id===SC.pre&&SC.i<L.length-1){SC.pre=null;const k=SC.i+1;setTimeout(()=>{if(SC.i===k-1&&!SC.drag&&G.mode==='hub')scTo(k)},1100)}if(SC.ro)SC.ro.disconnect();SC.ro=new ResizeObserver(()=>scFit());SC.ro.observe(X);const nv=document.querySelector('.hubNav');if(nv)SC.ro.observe(nv)}}
{const f=closeModal;closeModal=function(){SC.acts=false;return f()}}
/* 出征：往場景深處走進去 */
{const f=startRun;startRun=function(id,o){const X=document.querySelector('.scX'),st=scList().findIndex(s=>s.id===id);if(st>=0){SC.i=st;SAVE.scI=id}
  if(!X||!scOn()||G.mode!=='hub'||$('tabStage').hidden||st<0||SC.go)return f(id,o);SC.pre=SAVE.clear[id]?null:id;closeModal();SC.go=1;SC.run=1;scTo(st,true);X.classList.add('go');if(typeof sfx==='function')sfx('door');setTimeout(()=>f(id,o),420);setTimeout(()=>{SC.go=0;SC.run=0;X.classList.remove('go')},1600)}}
/* 營地主角：固定同一面、不跳；出征頁背對畫面，滑動時跑步 */
const scStage=()=>G.mode==='hub'&&!$('tabStage').hidden&&scOn()&&!document.body.classList.contains('desk');
{const f=updWorld;updWorld=function(dt){if(hubG.visible&&hubChar){const s=scStage();hubChar.root.rotation.y=s?SC.run<0?.35:Math.PI-.35:.35;if(hubChar.one==='Cheer')hubChar.one=null;const want=s&&(SC.run||SC.go)?'Running_A':'Idle';if(PT.on()&&hubChar.cur!==want)play(hubChar,want,.15);if(s)scHero()}f(dt);if(hubG.visible&&hubChar&&!scStage())hubChar.root.rotation.y=.35;
  window.__scCover=scStage()}}
{const f=once;once=function(c,n,t){if(c===hubChar&&n==='Cheer')return;return f(c,n,t)}}
{const f=switchTab;switchTab=function(t){const r=f(t);uiGapT=-9;hubGapT=-9;return r}}
/* ================= 地圖節點：石環徽章 ================= */
{const f=renderWorld;renderWorld=function(box){f(box);if(!PT.on())return;const s=box.querySelector('.worldMap');if(!s)return;const df=s.querySelector('defs');
  df.append(sv('radialGradient',{id:'scG',cx:'50%',cy:'34%',r:'68%'},sv('stop',{offset:'0',['stop-color']:'#fff',['stop-opacity']:.16}),sv('stop',{offset:'.55',['stop-color']:'#000',['stop-opacity']:0}),sv('stop',{offset:'1',['stop-color']:'#000',['stop-opacity']:.75})),sv('radialGradient',{id:'scS'},sv('stop',{offset:'.35',['stop-color']:'#000',['stop-opacity']:.7}),sv('stop',{offset:'1',['stop-color']:'#000',['stop-opacity']:0})));
  s.querySelectorAll('.wmNode').forEach(g=>{const im=g.querySelector('image');if(!im)return;const st=D.STAGES.find(q=>q.name===g.getAttribute('aria-label')),main=st&&st.type==='main',open=!g.classList.contains('lock'),r=main?8:6.1,k=r*.665;
    g.querySelectorAll(':scope>circle').forEach(c=>{if(!c.classList.contains('wmPulse')&&Math.abs(+c.getAttribute('cx')||0)<.01)c.remove()});
    im.setAttribute('transform',`scale(${k})`);im.before(sv('ellipse',{cx:.4,cy:r*.86,rx:r*1.12,ry:r*.42,fill:'url(#scS)'}),sv('image',{href:ptUrl(main?'uk_boner':'uk_ring'),x:-r,y:-r,width:r*2,height:r*2,style:open?'':'filter:brightness(.45) saturate(.4)'}));im.after(sv('circle',{r:k,fill:'url(#scG)'}));
    const pu=g.querySelector('.wmPulse');if(pu){pu.setAttribute('r',r+1.4);pu.setAttribute('stroke-width',.9)}
    const ck=[...g.children].filter(c=>c.tagName==='circle'&&c.getAttribute('fill')==='#5fbf4a'||c.tagName==='path'&&c.getAttribute('stroke')==='#fff');ck.forEach(c=>c.setAttribute('transform',main?'translate(1.3 1)':'translate(1.2 .9)'));
    const mk=g.querySelector('.wmMark');if(mk){const w=sv('g',{transform:`translate(${-r*.72} ${-r*.78})`});mk.before(w);w.append(mk);mk.removeAttribute('transform');mk.style.setProperty('--mx','0px');const c=mk.querySelector('circle');if(c)c.replaceWith(sv('image',{href:ptUrl('uk_seal'),x:-3,y:-3.5,width:6,height:7}));const t=mk.querySelector('text');t.setAttribute('fill','#ffe9b8');t.setAttribute('font-size',4.2);t.setAttribute('y',1.5)}
    const L=[...g.querySelectorAll(':scope>text')];L.forEach((t,i)=>{const fs=main?3.3:2.7;if(!i){t.setAttribute('y',r+4);t.setAttribute('font-size',fs);const w=t.textContent.length*fs+4.4;t.before(sv('image',{href:ptUrl('uk_wood'),x:-w/2,y:r+.9,width:w,height:fs+1.7,preserveAspectRatio:'none',style:open?'':'filter:brightness(.5)'}))}else t.setAttribute('y',r+7.6)})})}}
/* ================= 動態回饋 ================= */
/* 按鈕：按下時一點石屑 */
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.btn:not(:disabled),.scB');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const d=h('div',{cls:'chip8',style:`left:${e.clientX}px;top:${e.clientY}px`},...Array.from({length:6},(_,i)=>{const a=-Math.PI*(.12+.76*i/5),r=20+Math.random()*20;return h('i',{style:`--x:${(Math.cos(a)*r).toFixed(1)}px;--y:${(Math.sin(a)*r).toFixed(1)}px;--r:${(Math.random()*300-150)|0}deg`})}));document.body.append(d);setTimeout(()=>d.remove(),520)},{passive:true});
/* 石板視窗：落下、落地揚塵。同一個視窗更新內容時不重播 */
{const f=showModal;showModal=function(...k){const was=!$('modal').hidden,r=f(...k),b=$('modalBox');if(!was){b.classList.remove('drop');void b.offsetWidth;b.classList.add('drop')}scFlip(b);return r}}
/* 開箱：卡片依序翻面，史詩以上多一道光 */
function scFlip(b){const L=[...b.querySelectorAll('.pulls>*')];if(!L.length)return;L.forEach((e,i)=>{e.classList.add('flip');e.style.setProperty('--d',(.18+i*.085).toFixed(3)+'s')})}
