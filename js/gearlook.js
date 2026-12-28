/* 被遺忘者之路 · 裝備（v1.5.0）：換裝紙娃娃、裝備圖示、好壞比較
 * 換裝：身體（assets/paint/doll_*）＋頭飾＋武器（doll_parts）在 canvas 合成一張 8 格長條，當成主角貼圖 c_hero_doll
 *   對位點、尺寸、角度在 tools/doll.py，建置時寫進 PT.meta.doll
 * 比較：gearScore 算整體戰力，gearDelta 算「換上這件」的戰力變化 */
'use strict';

/* ================= 換裝 ================= */
const DOLL={key:'',on(){return PT.on()&&SAVE.showGear&&PT.tex.doll_d&&PT.tex.doll_parts}};
function dollLook(){const g=sl=>SAVE.inv.find(i=>i.id===SAVE.eq[sl]),w=g('weapon'),hd=g('head'),a=g('armor'),lk1=(it,sl)=>it&&(D.GEAR[sl][it.base]||{}).look,gl=it=>it&&it.r>=3?D.RARITY[it.r].col:'';
  const ar=lk1(a,'armor');return{robe:ar==null?'d':String(ar),head:lk1(hd,'head')||'hat',weap:lk1(w,'weapon')||'staff',wg:gl(w),ag:a&&a.r>=4?D.RARITY[a.r].col:''}}
function dollDraw(cv,L,cells){const M=PT.meta.doll,C=PT.meta.c_hero_doll,out=cv.getContext('2d'),tmp=document.createElement('canvas');tmp.width=C.w;tmp.height=C.h;const x=tmp.getContext('2d'),body=(PT.tex['doll_'+L.robe]||PT.tex.doll_d).image,pt=PT.tex.doll_parts.image,A=M.a[L.robe]||M.a.d;out.clearRect(0,0,cv.width,cv.height);
  cells.forEach((i,n)=>{const[hx,hy,hw,fx,fy]=A[i],bk=i>=4,W=M.weap[L.weap],wf=M.f['w_'+L.weap],H=(bk?M.headb:M.head)[L.head],hf=M.f[(bk?'b_':'f_')+L.head];
    x.clearRect(0,0,C.w,C.h);x.save();
    const glowed=(col,b,fn)=>{if(col){x.save();x.shadowColor=col;x.shadowBlur=b;fn();fn();fn();x.restore()}fn()};
    // 武器畫在身體後面，拳頭自然蓋住握把
    x.save();x.translate(fx,fy);x.rotate(-W.a[i%4===0?0:i%4===3?2:1]*(bk?-1:1)*Math.PI/180);glowed(L.wg,15,()=>x.drawImage(pt,wf[0],wf[1],wf[2],wf[3],-wf[2]/2,-wf[3]*W.g,wf[2],wf[3]));x.restore();
    x.drawImage(body,i*C.w,0,C.w,C.h,0,0,C.w,C.h);
    const k=hw*H.w/hf[2],w=hf[2]*k,hh=hf[3]*k;x.translate(hx+H.x*hw,hy+H.y*hw);if(H.flip&&i<3)x.scale(-1,1);x.drawImage(pt,hf[0],hf[1],hf[2],hf[3],-w/2,0,w,hh);x.restore();
    // 整個人描一圈邊：平常是淡紫（暗房間裡看得清楚），傳說以上護甲用稀有度顏色
    out.save();out.beginPath();out.rect(n*C.w,0,C.w,C.h);out.clip();out.shadowColor=L.ag||'#a79cd8';out.shadowBlur=L.ag?5:4;for(let k=0;k<2;k++)out.drawImage(tmp,n*C.w,0);out.restore()})}
/* 裝備有變才重畫 */
function dollSync(){const L=dollLook(),k=JSON.stringify(L),C=PT.meta.c_hero_doll;if(DOLL.key===k&&PT.tex.c_hero_doll)return;
  if(!DOLL.cv){DOLL.cv=document.createElement('canvas');DOLL.cv.width=C.w*C.n;DOLL.cv.height=C.h;const t=PT.tex.c_hero_doll=new T.Texture(DOLL.cv);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false}
  dollDraw(DOLL.cv,L,[0,1,2,3,4,5,6,7]);DOLL.key=k;PT.tex.c_hero_doll.needsUpdate=true}
const _glId=ptCharId;
ptCharId=function(pid){if(pid==='player'&&DOLL.on()){dollSync();return'hero_doll'}return _glId(pid)};
function dollThumb(){const C=PT.meta.c_hero_doll,cv=document.createElement('canvas');cv.width=C.w;cv.height=C.h;dollDraw(cv,dollLook(),[0]);const o=document.createElement('canvas');o.width=250;o.height=330;o.getContext('2d').drawImage(cv,85,40,270,356,0,0,250,330);return o.toDataURL()}
/* 外觀頁：多一個「穿著裝備」選項，和「顯示裝備外觀」同一個開關 */
const _glLook=renderLook;
renderLook=function(){_glLook();if(!PT.on())return;const box=$('tabLook'),pk=box.querySelector('.ptPick');if(!pk||!PT.tex.doll_d)return;const on=SAVE.showGear;
  const redo=()=>{save();rebuildHero();showHubScene(true);if(hubChar)once(hubChar,'Cheer',1.6);renderLook()};
  pk.querySelectorAll('.ptH').forEach((b,i)=>{const id=PT.cfg.heroes[i].id;b.classList.toggle('on',!on&&id===_glId('player').slice(5));b.addEventListener('click',()=>{SAVE.showGear=false;redo()},{capture:true})});
  pk.prepend(h('button',{type:'button',cls:'ptH'+(on?' on':''),on:{click:()=>{SAVE.showGear=true;redo()}}},h('i',{style:`background-image:url(${dollThumb()})`}),h('span',null,'穿著裝備')));
  const n=box.querySelector('.dnote');if(n)n.textContent='「穿著裝備」會依主手、頭飾、護甲改變樣子，史詩以上的武器會發光。選固定造型則不受裝備影響。外觀不影響數值。'};

/* ================= 圖示 ================= */
const gearIc=it=>'g_'+it.slot+it.base;
const _glSvg=svg;
svg=function(name,cls){const m=/^g_(\w+?)\d+$/.exec(name);if(!m)return _glSvg(name,cls);if(!PT_IC.has(name))return _glSvg(D.SLOTS[m[1]].icon,cls);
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
  showModal(h('div',{cls:'resHead'},h('small',null,'一鍵換上最強'),h('h2',{style:'color:var(--fel)'},'戰力 '+pct(p.gain))),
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
