/* 被遺忘者之路 · 裝備（v1.5.0）：換裝紙娃娃、裝備圖示、好壞比較
 * 換裝：身體（assets/paint/doll_*）＋頭飾＋武器（doll_parts）在 canvas 合成一張 8 格長條，當成主角貼圖 c_hero_doll
 *   對位點、尺寸、角度在 tools/doll.py，建置時寫進 PT.meta.doll
 * 比較：gearScore 算整體戰力，gearDelta 算「換上這件」的戰力變化 */
'use strict';

/* ================= 換裝 =================
 * 造型代號：武器 staff0–2、頭飾 hat0–2…（數字是階級：0 普通優良、1 稀有史詩、2 傳說神話），護甲「種類_階級」，背飾 back<項鍊種類>_<階級>（稀有以上才有）
 * SAVE.looks 收集過的造型；SAVE.mog 指定造型（不受裝備影響）；特殊造型 LOOK_SP 由競技場取得 */
const DOLL={key:'',on(){return PT.on()&&SAVE.showGear&&PT.tex.doll_d&&PT.tex.doll_parts}};
const lookTier=r=>r<2?0:r<4?1:2;
const LOOK_SP={trident:{sl:'weapon',n:'競技三叉戟',how:'競技場「見習」全勝'},glad:{sl:'head',n:'角鬥士戰盔',how:'競技場「鬥士」全勝'},back_champ:{sl:'neck',n:'冠軍披風',how:'競技場「冠軍」全勝'},crown:{sl:'head',n:'亡者王冠',how:'競技場「不朽」全勝'}};
const LOOK_AR={ar0:['trident'],ar1:['glad'],ar2:['back_champ'],ar3:['crown']};
const BACK_N=[['靈魂披風','幽火之翼'],['青苔披葉','王家長披'],['碎骨小翼','龍骨巨翼'],['黑晶碎翼','赤紋晶翼']];
function lookOf(it){if(!it)return null;const t=lookTier(it.r),d=D.GEAR[it.slot][it.base]||{};if(it.slot==='armor')return it.base+'_'+t;if(it.slot==='neck')return t?'back'+it.base+'_'+t:null;return d.look?d.look+t:null}
const robeTex2=k=>{if(k==='d')return'doll_d';if(k[0]==='s')return'doll_'+k;const[b,t]=k.split('_').map(Number);return t===1?'doll_'+b:t===2?'doll_'+(b+4):'doll_'+b+'w'};
const robeAn=k=>{if(k==='d'||k[0]==='s')return k;const[b,t]=k.split('_').map(Number);return String(t===2?b+4:b)};
function lookSeen(it){const k=it&&lookOf(it);if(!k)return;const L=SAVE.looks||(SAVE.looks={}),q=it.slot+':'+k;if(!L[q])L[q]=1}
const _lkAdd=addGear;addGear=function(it){_lkAdd(it);lookSeen(it)};
let lkScan=false;const _lkHub=renderHub;renderHub=function(){if(!lkScan&&SAVE){lkScan=true;SAVE.inv.forEach(lookSeen);for(let t=0;t<4;t++)if(SAVE.arena&&SAVE.arena.win&&SAVE.arena.win[t])lookGrant('ar'+t)}return _lkHub()};
function lookGrant(src){const L=SAVE.looks||(SAVE.looks={}),o=[];for(const k of LOOK_AR[src]||[]){const q=LOOK_SP[k].sl+':'+k;if(!L[q]){L[q]=1;o.push(LOOK_SP[k].n)}}if(o.length)save();return o}
function dollLook(){const g=sl=>SAVE.inv.find(i=>i.id===SAVE.eq[sl]),w=g('weapon'),a=g('armor'),M=SAVE.mog||{},F=PT.meta.doll.f,gl=it=>it&&it.r>=3?D.RARITY[it.r].col:'';
  const L={robe:M.armor||lookOf(a)||'d',head:M.head||lookOf(g('head'))||'hat0',weap:M.weapon||lookOf(w)||'staff0',back:M.neck==='none'?'':M.neck||lookOf(g('neck'))||'',wg:gl(w),ag:a&&a.r>=4?D.RARITY[a.r].col:''};
  if(!F['w_'+L.weap])L.weap='staff1';if(!F['f_'+L.head])L.head='hat1';if(L.back&&!F[L.back])L.back='';return L}
/* 護甲圖用到才載入；還沒到之前先畫舊袍子 */
function robeImg(k){const n=robeTex2(k);if(PT.tex[n])return PT.tex[n].image;if(!PT.wait[n])ptLoad(n).then(t=>{if(t&&PT.tex.c_hero_doll){DOLL.key='';dollSync()}});return null}
function dollDraw(cv,L,cells){const M=PT.meta.doll,C=PT.meta.c_hero_doll,out=cv.getContext('2d'),tmp=document.createElement('canvas');tmp.width=C.w;tmp.height=C.h;const x=tmp.getContext('2d'),im=robeImg(L.robe),body=im||PT.tex.doll_d.image,pt=PT.tex.doll_parts.image,A=M.a[im?robeAn(L.robe):'d']||M.a.d;out.clearRect(0,0,cv.width,cv.height);
  cells.forEach((i,n)=>{const[hx,hy,hw,fx,fy]=A[i],bk=i>=4,W=M.weap[L.weap],wf=M.f['w_'+L.weap],H=(bk?M.headb:M.head)[L.head],hf=M.f[(bk?'b_':'f_')+L.head],bf=L.back&&M.f[bk&&M.f[L.back+'b']?L.back+'b':L.back],B=L.back&&M.back[L.back];
    x.clearRect(0,0,C.w,C.h);
    const glowed=(col,b,fn)=>{if(col){x.save();x.shadowColor=col;x.shadowBlur=b;fn();fn();fn();x.restore()}fn()};
    // 背飾：正面畫在最後面，背面畫在身體上；走路時輕輕擺動、攻擊時張開
    const back=()=>{const pt=bf&&lxImg(L.back);if(!pt)return;const p=i%4,w=hw*B.w*(p===3?1.08:p===1?.97:1),hh=B.h?hw*B.h:bf[3]*w/bf[2];x.save();x.translate(hx+(bk?0:hw*.05),hy+hw*B.y);x.rotate((p===1?2.2:p===2?-2.2:0)*Math.PI/180);x.drawImage(pt,bf[0],bf[1],bf[2],bf[3],-w/2,-hh*B.a,w,hh);x.restore()};
    if(!bk)back();
    // 武器畫在身體後面，拳頭自然蓋住握把
    x.save();x.translate(fx,fy);x.rotate(-W.a[i%4===0?0:i%4===3?2:1]*(bk?-1:1)*Math.PI/180);glowed(L.wg,15,()=>x.drawImage(lxImg('w_'+L.weap)||pt,wf[0],wf[1],wf[2],wf[3],-wf[2]*(W.x||.5)*(W.s||1),-wf[3]*W.g*(W.s||1),wf[2]*(W.s||1),wf[3]*(W.s||1)));x.restore();
    const li=!bk&&M.f['l_'+L.head],hat=hf=>{const k=hw*H.w/hf[2],w=hf[2]*k,hh=hf[3]*k;x.save();x.translate(hx+H.x*hw*(H.flip&&i<3?-1:1),hy+H.y*hw);if(H.flip&&i<3)x.scale(-1,1);x.drawImage(lxImg((hf===li?'l_':'f_')+L.head)||pt,hf[0],hf[1],hf[2],hf[3],-w/2,0,w,hh);x.restore()};if(li)hat(li);
    x.drawImage(body,i*C.w,0,C.w,C.h,0,0,C.w,C.h);if(bk)back();hat(hf);
    // 整個人描一圈邊：平常是淡紫（暗房間裡看得清楚），傳說以上護甲用稀有度顏色
    out.save();out.beginPath();out.rect(n*C.w,0,C.w,C.h);out.clip();out.shadowColor=L.ag||'#a79cd8';out.shadowBlur=L.ag?5:4;for(let k=0;k<2;k++)out.drawImage(tmp,n*C.w,0);out.restore()})}
/* 裝備有變才重畫 */
function dollSync(){const L=dollLook(),k=JSON.stringify(L),C=PT.meta.c_hero_doll;if(DOLL.key===k&&PT.tex.c_hero_doll)return;
  if(!DOLL.cv){DOLL.cv=document.createElement('canvas');DOLL.cv.width=C.w*C.n;DOLL.cv.height=C.h;const t=PT.tex.c_hero_doll=new T.Texture(DOLL.cv);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false}
  dollDraw(DOLL.cv,L,[0,1,2,3,4,5,6,7]);DOLL.key=k;PT.tex.c_hero_doll.needsUpdate=true}
/* 傳說以上的戒指：腳下有稀有度顏色的法陣 */
const _lkMk=makePaint;makePaint=function(id,o){const c=_lkMk(id,o);if(id!=='hero_doll'||!PT.tex.fx2)return c;const r=SAVE.inv.find(i=>i.id===SAVE.eq.ring);if(r&&r.r>=4){const m=new T.Mesh(ptFxGeo(r.r>=5?'cv':'co',0,'F'),ptFxMat('fx2').clone());m.material.opacity=.5;m.scale.setScalar(2.5);m.position.y=.06;m.renderOrder=1;c.root.add(m);c.ringM=m}return c};
const _glId=ptCharId;
ptCharId=function(pid){if(pid==='player'&&DOLL.on()){dollSync();return'hero_doll'}return _glId(pid)};
function dollThumb(){const C=PT.meta.c_hero_doll,cv=document.createElement('canvas');cv.width=C.w;cv.height=C.h;dollDraw(cv,dollLook(),[0]);const o=document.createElement('canvas');o.width=250;o.height=330;o.getContext('2d').drawImage(cv,85,40,270,356,0,0,250,330);return o.toDataURL()}
/* 外觀頁：多一個「穿著裝備」選項，和「顯示裝備外觀」同一個開關 */
const _glLook=renderLook;
renderLook=function(){_glLook();if(!PT.on())return;const box=$('tabLook'),pk=box.querySelector('.ptPick');if(!pk||!PT.tex.doll_d)return;const on=SAVE.showGear;
  const redo=()=>{save();rebuildHero();showHubScene(true);if(hubChar)once(hubChar,'Cheer',1.6);renderLook()};
  pk.querySelectorAll('.ptH').forEach((b,i)=>{const id=PT.cfg.heroes[i].id;b.classList.toggle('on',!on&&id===_glId('player').slice(5));b.addEventListener('click',()=>{SAVE.showGear=false;redo()},{capture:true})});
  pk.prepend(h('button',{type:'button',cls:'ptH'+(on?' on':''),on:{click:()=>{SAVE.showGear=true;redo()}}},h('i',{style:`background-image:url(${dollThumb()})`}),h('span',null,'穿著裝備')));
  const n=box.querySelector('.dnote');if(n)n.textContent='「穿著裝備」會跟著主手、頭飾、護甲、項鍊改變，稀有度越高造型越華麗；傳說戒指腳下會有法陣。外觀不影響數值。';if(on)mogUI(box,redo)};

/* 幻化：每個欄位選「跟隨裝備」或任何收集過的造型 */
const MOG_SL={weapon:'主手',head:'頭飾',armor:'護甲',neck:'背飾'};
function mogList(sl){const o=[],G=D.GEAR[sl];G.forEach((g,b)=>{for(let t=sl==='neck'?1:0;t<3;t++)o.push({k:lookOf({slot:sl,base:b,r:[0,2,4][t]}),n:sl==='neck'?BACK_N[b][t-1]:['破舊的','','傳說'][t]+g.n,ic:sl==='neck'?null:gearIc({slot:sl,base:b,r:[0,2,4][t]}),how:['普通、優良','稀有、史詩','傳說、神話'][t]+'的「'+g.n+'」'})});for(const k in LOOK_SP)if(LOOK_SP[k].sl===sl)o.push({k,n:LOOK_SP[k].n,how:LOOK_SP[k].how});return o}
function partThumb(k){const f=PT.meta.doll.f[k.startsWith('back')?k:(k==='trident'||DOLL_EN[k]?'w_':'f_')+k];if(!f)return'';const cv=document.createElement('canvas');cv.width=cv.height=96;const r=Math.min(88/f[2],88/f[3]);cv.getContext('2d').drawImage(DOLL_EN[k]&&PT.tex.doll_en4?PT.tex.doll_en4.image:PT.tex.doll_parts.image,f[0],f[1],f[2],f[3],48-f[2]*r/2,48-f[3]*r/2,f[2]*r,f[3]*r);return cv.toDataURL()}
let mogTab='weapon';
function mogUI(box,redo){const S=SAVE.looks||{},M=SAVE.mog||(SAVE.mog={}),L=mogList(mogTab),got=L.filter(x=>S[mogTab+':'+x.k]).length;
  const set=v=>{if(v==null)delete M[mogTab];else M[mogTab]=v;redo()},cell=(on,ok,ic,n,fn)=>h('button',{type:'button',cls:'mogC'+(on?' on':'')+(ok?'':' lk'),on:{click:fn}},ic,h('span',null,n));
  box.append(title('幻化',`收集 ${got} / ${L.length}`),h('div',{cls:'seg mogSeg'},...Object.keys(MOG_SL).map(s=>h('button',{type:'button',cls:s===mogTab?'on':'',on:{click:()=>{mogTab=s;const y=box.scrollTop;renderLook();box.scrollTop=y}}},MOG_SL[s]))),
    h('div',{cls:'mogG'},cell(M[mogTab]==null,true,svg(D.SLOTS[mogTab].icon),'跟隨裝備',()=>set(null)),mogTab==='neck'?cell(M.neck==='none',true,svg('lock'),'不顯示',()=>set('none')):null,
      ...L.map(x=>{const ok=!!S[mogTab+':'+x.k];return cell(M[mogTab]===x.k,ok,x.ic?svg(x.ic):h('i',{style:`background-image:url(${partThumb(x.k)})`}),x.n,()=>ok?set(x.k):toast('取得方式：'+x.how))})))}

/* ================= 圖示 ================= */
const gearIc=it=>{if(it.set&&PT_IC.has('gs_'+it.set+'_'+it.slot))return'gs_'+it.set+'_'+it.slot;const t=lookTier(it.r),b='g_'+it.slot+it.base;return t!==1&&PT_IC.has(b+'_'+t)?b+'_'+t:b};
const _glSvg=svg;
svg=function(name,cls){const m=/^g_([a-z]+)\d+(?:_\d)?$/.exec(name);if(!m)return _glSvg(name,cls);if(!PT_IC.has(name))return _glSvg(D.SLOTS[m[1]].icon,cls);
  const s=document.createElementNS(SVGNS,'svg'),i=document.createElementNS(SVGNS,'image');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class',(cls?cls+' ':'')+'pti');i.setAttribute('href',ptUrl('i_'+name));i.setAttribute('width',24);i.setAttribute('height',24);s.append(i);return s};

/* ================= 好壞比較 ================= */
/* 戰力：每秒傷害 × 生存力開根號；元素、召喚、經驗折算成一部分傷害。爆擊超過 100% 不再加分 */
function gearScore(s){return s.atk*s.aspd*(1+Math.min(1,s.crit)*(s.critM-1))*Math.sqrt(s.hp/(1-s.def))*(1+.35*(s.elemM-1)+.25*(s.sumM-1)+.3*(s.xpM-1))}
function withEq(slot,it,fn){const old=SAVE.eq[slot],had=SAVE.inv.includes(it);SAVE.eq[slot]=it.id;if(!had)SAVE.inv.unshift(it);try{return fn()}finally{if(!had)SAVE.inv.shift();if(old==null)delete SAVE.eq[slot];else SAVE.eq[slot]=old}}
/* now：換上並繼承強化與符文之後的戰力變化（pot 同值，保留給舊呼叫） */
function gearDelta(it,base){const cur=SAVE.inv.find(i=>i.id===SAVE.eq[it.slot]),b=base||gearScore(baseStats());if(cur===it)return{eq:true,now:0,pot:0};
  if(!cur){const v=withEq(it.slot,it,()=>gearScore(baseStats()))/b-1;return{now:v,pot:v}}
  const v=withEq(it.slot,heirClone(it,cur),()=>gearScore(baseStats()))/b-1;return{now:v,pot:v}}
function heirClone(it,cur){const H=heirOf(it,cur);return Object.assign({},it,{id:-1,up:H.up,sock:H.sock})}
const pct=v=>{const a=Math.abs(v*100);return(v<0?'-':'+')+(a>=1000?'999':a>=10?Math.round(a):a.toFixed(1))+'%'};
/* 標籤：▲ 直接換就變強；↗ 強化到同等級後會變強；▼ 比較弱 */
function deltaTag(d){if(d.eq)return null;if(d.now>.002)return h('u',{cls:'dl up'},'▲'+pct(d.now).slice(1));if(d.now<-.002)return h('u',{cls:'dl dn'},'▼'+pct(d.now).slice(1));return h('u',{cls:'dl'},'＝')}
function hasBetter(){const b=gearScore(baseStats());return SAVE.inv.some(it=>slotOpen(it.slot)&&gearDelta(it,b).now>.002)}
/* 整套一起試算：逐格換成在目前組合下最好的，重複到不再進步（分身試算，不動存檔） */
function bestPlan(){const s0=gearScore(baseStats()),cur={},pl={},L=Object.keys(D.SLOTS).filter(slotOpen);for(const sl of L)cur[sl]=SAVE.inv.find(i=>i.id===SAVE.eq[sl]);
  const score=()=>{const K=Object.keys(pl).filter(k=>pl[k]),go=i=>i<K.length?withEq(K[i],Object.assign(cur[K[i]]?heirClone(pl[K[i]],cur[K[i]]):Object.assign({},pl[K[i]]),{id:-1-i}),()=>go(i+1)):gearScore(baseStats());return go(0)};
  let best=s0;for(let pass=0,up=true;pass<4&&up;pass++){up=false;for(const sl of L)for(const it of SAVE.inv.filter(i=>i.slot===sl)){const t=it===cur[sl]?null:it;if((pl[sl]||null)===t)continue;const old=pl[sl];pl[sl]=t;const v=score();if(v>best*1.002){best=v;up=true}else pl[sl]=old}}
  return{list:L.filter(sl=>pl[sl]).map(sl=>({sl,to:pl[sl],from:cur[sl]})),gain:best/s0-1}}
const gName=it=>it?it.n+(it.up?' +'+it.up:''):'空';
function bestModal(){const p=bestPlan();if(!p.list.length){toast('身上已經是目前最強的組合');return}
  const fx=p.list.filter(x=>x.from&&x.from.fx&&x.from.fx!==x.to.fx).map(x=>'✦ '+D.GEAR_FX.find(f=>f.id===x.from.fx).d);
  showModal(h('div',{cls:'resHead'},h('h2',{style:'color:var(--fel)'},'戰力 '+pct(p.gain))),
    h('div',{cls:'resLoot'},...p.list.map(x=>h('div',{cls:'loot'},svg(gearIc(x.to)),h('span',null,h('small',{cls:'swF'},gName(x.from)+' → '),h('em',{style:'font-style:normal;color:'+D.RARITY[x.to.r].col},gName(x.to))),h('b',null,'Lv'+x.to.lv)))),
    ...(fx.length?[h('div',{cls:'lkNote'},h('p',null,'換下後會失去：'),...fx.map(t=>h('p',{style:'color:#ffcf7a'},t)))]:[]),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'取消'),h('button',{type:'button',cls:'btn gold',on:{click:()=>{for(const x of p.list)equipIt(x.to);save();closeModal();rebuildHero();renderHub();toast('戰力 '+pct(p.gain))}}},'全部換上')))}
/* 詳情頁的對照表：只列有變化的數值 */
function cmpTable(it){const cur=SAVE.inv.find(i=>i.id===SAVE.eq[it.slot]);if(cur===it)return null;const a=baseStats(),T1=cur?heirClone(it,cur):it,b=withEq(it.slot,T1,baseStats),d=gearDelta(it),P=v=>Math.round(v*100)+'%',Q=v=>'+'+Math.round((v-1)*100)+'%';
  const rows=[['攻擊','atk',fmt],['生命','hp',fmt],['攻速','aspd',v=>v.toFixed(2)],['爆擊','crit',P],['爆擊傷害','critM',P],['減傷','def',P],['元素傷害','elemM',Q],['召喚傷害','sumM',Q],['局內經驗','xpM',Q]].filter(r=>Math.abs(a[r[1]]-b[r[1]])>1e-3);
  const cls=v=>v>.002?'up':v<-.002?'dn':'';
  return h('div',{cls:'cmpT'},h('div',{cls:'cmpH'},h('span',null,cur?'身上：'+gName(cur):'這格目前是空的'),h('b',{cls:cls(d.now)},'戰力 '+pct(d.now))),
    ...rows.map(([n,k,f])=>h('div',null,h('span',null,n),h('i',null,f(a[k])),h('em',null,'→'),h('b',{cls:cls(b[k]-a[k])},f(b[k])))),
    cur&&(T1.up>it.up||(cur.sock||[]).some(Boolean))?h('p',{cls:'potL'},'已算入繼承：'+[T1.up>it.up?'強化 +'+T1.up:'',(cur.sock||[]).some(Boolean)?'符文一起搬過來':''].filter(Boolean).join('，')):null,
    a.crit>=1&&['ring'].includes(it.slot)?h('p',null,'你的爆擊率已滿 100%，多的爆擊不再加分，這格主要看攻速。'):null)}
const _glDots=setDots;
setDots=function(){_glDots();if(SAVE&&$('gearDot')&&$('gearDot').hidden&&hasBetter())$('gearDot').hidden=false};

/* 結算的裝備與符文：縮圖格，最值得換的排前面，點一下看名稱（v1.21.1） */
function lootGrid(gear,runes,base){if(!gear.length&&!(runes&&runes.length))return null;const b=base||gearScore(baseStats()),note=h('p',{cls:'lgN'},'點縮圖看名稱'),box=h('div',{cls:'lgG'});
  const tile=(ic,col,sub,tag,txt)=>{const e=h('button',{type:'button',cls:'it q'+Math.max(0,D.RARITY.findIndex(r=>r.col===col)),'aria-label':txt,style:'--rc:'+col,on:{click:()=>{for(const q of box.children)q.classList.toggle('on',q===e);note.textContent=txt;note.style.color=col}}},svg(ic),h('em',null,sub),tag);box.append(e)};
  const L=gear.map(g=>[g,SAVE.inv.includes(g)?gearDelta(g,b):null]).sort((x,y)=>(y[1]?y[1].now:-9)-(x[1]?x[1].now:-9)||y[0].r-x[0].r);
  for(const[g,d]of L.slice(0,30)){const r=D.RARITY[g.r];tile(gearIc(g),r.col,'Lv'+g.lv,d?deltaTag(d):null,`${r.n}，${g.n}　Lv ${g.lv}`)}
  for(const r of runes||[])tile(ruIc(r),D.RUNES[r.sys].col,'T'+r.t,null,runeName(r));
  return h('div',{cls:'lg'},h('div',{cls:'lgH'},h('span',null,[gear.length?`裝備 ${gear.length} 件`:'',runes&&runes.length?`符文 ${runes.length} 顆`:''].filter(Boolean).join('、')),gear.length>30?h('small',null,`其餘 ${gear.length-30} 件在背包`):null),box,note)}
