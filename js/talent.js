/* 被遺忘者之路 · 天賦頁（v1.2.0）：樹狀圖＋本命天賦
 * 本命天賦：每系投入 KEY_NEED 點後二選一，不花點數、隨時可換；存檔 SAVE.key={亡魂:'k_ring',...}，資料 D.KEYSTONES
 * 效果用包函式的方式接上，key('k_xxx') 為真才生效；進副本時鎖定（RUN.keys），局中換不影響這一局 */
'use strict';
const KEY_NEED=12;
function treePts(i){return D.TALENTS[i].nodes.reduce((s,n)=>s+tal(n.id),0)}
function keySel(i){const id=SAVE.key&&SAVE.key[i];return id&&treePts(i)>=KEY_NEED?id:null}
function key(id){return !!(RUN&&RUN.keys&&RUN.keys.includes(id))}

/* ================= 效果 ================= */
const _tkBegin=beginRun;
beginRun=function(st,o){const keys=[0,1,2].map(keySel).filter(Boolean),r=_tkBegin(st,o);if(RUN)RUN.keys=keys;return r};
const _tkAttack=attack;
attack=function(t,mv){_tkAttack(t,mv);if(key('k_ring')&&P.atkN%3===0)later(.12,()=>{if(RUN&&fighting()&&!P.dead)ringShot(10,.9,'#c38cff')})};
const _tkHit=hitEnemy;
hitEnemy=function(e,b,a,col,o){if(key('k_reap')&&e&&e.boss)b*=1.2;_tkHit(e,b,a,col,o);
  if(key('k_reap')&&e&&!e.dead&&!e.boss&&!e.phInv&&e.hp<e.max*(e.elite?.12:.25)){floatTxt(e.x,2.6,e.z,'收割','#ff5a6a','crit');e.hp=0;killEnemy(e,'reap')}};
const _tkHurt=hurtP;
hurtP=function(d,s,dot){const h0=RUN&&RUN.hp;_tkHurt(d,s,dot);if(!dot&&key('k_spike')&&RUN&&RUN.hp<h0&&!P.dead&&G.time>(P.spkT||0)){P.spkT=G.time+2;explode(P.x,P.z,3.6,RUN.st.atk*6,'#e8d9a8','spike');for(let i=0;i<10;i++)shoot(P.x,P.z,i/10*TAU,RUN.st.atk*.9,'#e8d9a8',{spike:true,life:.7})}};
const _tkKill=killEnemy;
killEnemy=function(e,src){const alive=!e.dead;_tkKill(e,src);if(!alive||!RUN||P.dead)return;
  if(key('k_vamp')){RUN.vamp=(RUN.vamp||0)+RUN.maxHp*(e.boss?.3:e.elite?.15:.025);if(RUN.vamp>=RUN.maxHp*.024){healP(Math.round(RUN.vamp),true);RUN.vamp=0;emit(P.x,1,P.z,'#ff5a6a',4,1.4,.5,{up:1.4})}}
  if(key('k_loop'))for(const a of RUN.acts)if(a.t>0)a.t=Math.max(0,a.t-(e.elite||e.boss?3:.35))};
const _tkRoll=rollPerks;
rollPerks=function(n,o){return _tkRoll(n===3&&o&&o.title&&key('k_fate')?4:n,o)};
const _tkCast=castActive;
castActive=function(i){const a=RUN&&RUN.acts[i],ready=a&&a.t<=0;_tkCast(i);if(ready&&a&&a.t>0&&key('k_loop'))a.t*=.75};

/* ================= 畫面 ================= */
const TAL_IC={t_atk:'atk',t_crit:'crit',t_spd:'spd',t_critM:'swords',t_elem:'elem',t_hp:'hp',t_def:'armor',t_regen:'regen',t_heal:'camp',t_rev:'raise',t_start:'book',t_roll:'hour',t_xp:'xp',t_gold:'coffin',t_minion:'minion',t_magnet:'soul'};
const TAL_IC0={swords:'atk',camp:'fire',book:'rune',hour:'rain',coffin:'gold',soul:'leech'};
let talSelId=null;
function talIcon(id){const k=TAL_IC[id];return svg(PT.on()?k:TAL_IC0[k]||k,'ti')}
function keyIcon(k){return PT.on()?h('i',{cls:'ki',style:`background-image:url(${ptUrl('k_'+k.id.slice(2))})`}):svg(k.icon,'ti')}
function talAdd(n,k){const c=Math.min(k,n.max-tal(n.id),talPoints());if(c<=0)return;SAVE.tal[n.id]=tal(n.id)+c;save();if(typeof sfx==='function')sfx('pick');renderHub()}
renderTal=function(){const box=$('tabTal'),y=box.scrollTop;box.replaceChildren();const pts=talPoints();
  const used=Math.min(SAVE.lvl-1,talMax())-pts;
  box.append(h('div',{cls:'ptsBox'},h('span',null,'可用天賦點',h('small',null,`已投入 ${used} / ${talMax()}`)),h('b',null,pts)));
  const wrap=h('div',{cls:'tkTree'});box.append(wrap);
  D.TALENTS.forEach((tr,ti)=>{const p=treePts(ti),open=p>=KEY_NEED,col=h('div',{cls:'tkCol',style:'--tc:'+tr.col},h('h5',null,tr.tree,h('small',null,`${tr.desc} · ${p}`)));
    tr.nodes.forEach((n,i)=>{const r=tal(n.id),full=r>=n.max;col.append(h('button',{type:'button','aria-label':n.n,cls:'tkN'+(r?' on':'')+(full?' max':'')+(talSelId===n.id?' sel':'')+(pts>0&&!full?' can':''),on:{click:()=>{talSelId=talSelId===n.id?null:n.id;renderTal()}}},
      h('i',{cls:'ln'}),h('span',{cls:'orb'},talIcon(n.id),h('em',null,`${r}/${n.max}`)),h('b',null,n.n)))});
    const cur=keySel(ti),K=D.KEYSTONES.filter(k=>k.t===ti);
    col.append(h('div',{cls:'tkKey'+(open?' open':'')},h('i',{cls:'ln'}),h('small',null,open?'本命天賦':`本命 ${p}/${KEY_NEED}`),
      h('div',null,...K.map(k=>h('button',{type:'button','aria-label':k.n,cls:'tkK'+(cur===k.id?' on':'')+(talSelId===k.id?' sel':''),on:{click:()=>{talSelId=talSelId===k.id?null:k.id;renderTal()}}},keyIcon(k))))));
    wrap.append(col)});
  box.append(talDetail(pts));
  // 里程碑
  box.append(title('里程碑','帳號等級到達時自動取得'),h('div',{cls:'msRow'},...D.MILESTONES.map(m=>h('div',{cls:'msC'+(SAVE.lvl>=m.lv?' on':'')},h('b',null,'Lv '+m.lv),h('strong',null,m.n),h('span',null,m.d)))));
  // 巔峰
  const pp=paraPoints(),pa=SAVE.para||{};box.append(title('巔峰',paraTotal()?'天賦點滿後每級 +1 點，沒有上限':`帳號 Lv ${talMax()+1} 解鎖（天賦全部點滿之後）`));
  if(paraTotal()){box.append(h('div',{cls:'ptsBox'},h('span',null,'可用巔峰點'),h('b',null,pp)));
    box.append(h('div',{cls:'paraList'},...PARA.map(o=>{const v=pa[o.id]||0,add=k=>{const n=Math.min(k,paraPoints());if(n<=0)return;SAVE.para=Object.assign({},SAVE.para||{},{[o.id]:v+n});save();renderHub()};
      return h('div',{cls:'para'},h('div',null,h('b',null,o.n),h('span',null,`${o.d} +${o.per}${o.u} / 點　目前 +${v*o.per}${o.u}`)),h('button',{type:'button',disabled:pp<=0,on:{click:()=>add(1)}},'+1'),h('button',{type:'button',disabled:pp<=0,on:{click:()=>add(10)}},'+10'))})))}
  box.append(h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',disabled:!used&&!Object.keys(SAVE.para||{}).length,on:{click:()=>{SAVE.tal={};SAVE.para={};save();renderHub();toast('天賦與巔峰已重置')}}},'重置天賦與巔峰（免費）')));
  box.scrollTop=y};
/* 說明列：固定在面板底部，點節點就換內容 */
function talDetail(pts){const none=()=>h('div',{cls:'tkInfo'},h('p',null,pts?'點一個天賦看說明與升級':'點一個天賦看說明；下排是本命天賦，每系選一個'));
  if(!talSelId)return none();
  const K=D.KEYSTONES.find(k=>k.id===talSelId);
  if(K){const tr=D.TALENTS[K.t],p=treePts(K.t),open=p>=KEY_NEED,on=keySel(K.t)===K.id;
    return h('div',{cls:'tkInfo',style:'--tc:'+tr.col},h('div',{cls:'big'},keyIcon(K)),h('div',{cls:'tx'},h('b',null,K.n,h('small',null,tr.tree+' · 本命天賦')),h('span',null,K.d),open?null:h('span',{cls:'lk'},`在「${tr.tree}」投入 ${KEY_NEED} 點解鎖（目前 ${p}）`)),
      h('div',{cls:'bt'},h('button',{type:'button',cls:'btn sm '+(on?'ghost':'pri'),disabled:!open,on:{click:()=>{SAVE.key=Object.assign({},SAVE.key||{},{[K.t]:on?null:K.id});save();if(typeof sfx==='function')sfx('lvl');renderHub()}}},on?'卸下':open?'選用':'未解鎖')))}
  let n,tr;for(const t of D.TALENTS)for(const x of t.nodes)if(x.id===talSelId){n=x;tr=t}if(!n)return none();
  const r=tal(n.id),full=r>=n.max;
  return h('div',{cls:'tkInfo',style:'--tc:'+tr.col},h('div',{cls:'big'},talIcon(n.id)),h('div',{cls:'tx'},h('b',null,n.n,h('small',null,`${r} / ${n.max}`)),h('span',null,(n.max>1?'每級 ':'')+n.d)),
    h('div',{cls:'bt'},full?h('button',{type:'button',cls:'btn sm ghost',disabled:true},'已滿'):h('button',{type:'button',cls:'btn sm pri',disabled:pts<=0,on:{click:()=>talAdd(n,1)}},'+1'),
      full||n.max-r<2?null:h('button',{type:'button',cls:'btn sm gold',disabled:pts<=0,on:{click:()=>talAdd(n,99)}},'點滿')))}
/* 有本命天賦可以選卻沒選時，天賦分頁亮紅點 */
const _tkDots=setDots;
setDots=function(){_tkDots();if(SAVE&&[0,1,2].some(i=>treePts(i)>=KEY_NEED&&!keySel(i)))$('talDot').hidden=false};
