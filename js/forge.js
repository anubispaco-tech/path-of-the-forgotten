/* 被遺忘者之路 · 鍛造（v1.6.0）：強化與符文繼承、合成規則、清理背包、符文整頁 */
'use strict';
const eqOf=slot=>SAVE.inv.find(i=>i.id===SAVE.eq[slot]);

/* ================= 繼承：換裝時強化等級與符文自動轉過去 ================= */
/* 算出換上之後的樣子：強化取高的（不超過新裝備上限）；符文先放身上那件的，再放新裝備原有的 */
function heirOf(it,cur){const cap=D.RARITY[it.r].cap,up=cur?Math.max(it.up,Math.min(cur.up,cap)):it.up;if(!cur)return{up,sock:it.sock.slice(),left:[],lost:0};
  const R=(cur.sock||[]).concat(it.sock).filter(Boolean),sock=it.sock.map((_,i)=>R[i]||null);return{up,sock,left:R.slice(it.sock.length),lost:Math.max(0,cur.up-Math.max(up,it.up>=cur.up?cur.up:up))}}
/* 真的換上；回傳說明文字 */
function equipIt(it){const cur=eqOf(it.slot);if(cur===it)return'';const H=heirOf(it,cur),n=[];
  if(cur){if(H.up>it.up){n.push('強化 +'+H.up);let g=0,s=0;for(let u=cur.up-1;u>=H.up;u--){const c=upCost({up:u});g+=c.gold;s+=c.sh}if(g){SAVE.gold+=g;SAVE.shards+=s;n.push(`超出上限的強化退回金幣 ${fmt(g)}、骨片 ${fmt(s)}`)}cur.up=it.up;it.up=H.up}
    const mv=(cur.sock||[]).filter(Boolean).length;if(mv)n.push('符文 ×'+Math.min(mv,it.sock.length));it.sock=H.sock;cur.sock=(cur.sock||[]).map(()=>null);for(const r of H.left)SAVE.runes.push(r)}
  SAVE.eq[it.slot]=it.id;return n.length?'已繼承：'+n.join('、'):''}

/* ================= 合成 =================
 * 普通、優良、稀有：同欄位同稀有度 3 件即可，不必同名
 * 史詩、傳說：要同名 3 件 → 升一階；神話：同名 3 件 → 淬鍊（裝等提升）
 * 結果取三件中最高的裝等再 +1（淬鍊 +4）、最高的強化；被吃掉的符文退回 */
const mergeKey=it=>it.slot+'|'+(it.r<3?'*':it.base)+'|'+it.r;
const mergeNeed=r=>r<3?'同欄位、同稀有度':'同名、同稀有度';
mergeGroups=function(){const g={};for(const it of SAVE.inv)(g[mergeKey(it)]=g[mergeKey(it)]||[]).push(it);return Object.values(g).filter(a=>a.length>=3)};
mergeOne=function(list){const eq=Object.values(SAVE.eq),on=i=>eq.includes(i.id)?1:0;list=list.slice().sort((a,b)=>on(b)-on(a)||b.lv-a.lv||b.up-a.up);const base=list[0],rest=list.slice(1).sort((a,b)=>a.lv-b.lv).slice(0,2),top=base.r>=5;
  let refund=0;for(const x of rest){refund+=x.up*2;for(const r of x.sock||[])if(r)SAVE.runes.push(r);SAVE.inv=SAVE.inv.filter(i=>i!==x)}
  base.lv=Math.max(base.lv,...rest.map(x=>x.lv))+(top?4:1);base.up=Math.max(base.up,...rest.map(x=>x.up));if(!top)base.r++;
  const ns=D.RARITY[base.r].sock;while(base.sock.length<ns)base.sock.push(null);if(D.RARITY[base.r].fx&&!base.fx)base.fx=pick(D.GEAR_FX).id;SAVE.shards+=refund;ach('merge');if(base.r>=5)ach('myth');return base};
function mergeModal(){const G=mergeGroups();if(!G.length){toast('沒有可以合成的裝備');return}const cnt={};for(const g of G)cnt[g[0].r]=(cnt[g[0].r]||0)+Math.floor(g.length/3);
  showModal(h('div',{cls:'resHead'},h('small',null,'一鍵合成'),h('h2',null,'三件合一')),
    h('div',{cls:'resLoot'},...Object.keys(cnt).map(r=>{const a=D.RARITY[r],b=D.RARITY[+r+1];return h('div',{cls:'loot'},h('span',null,h('em',{style:'font-style:normal;color:'+a.col},a.n),' ×3 → ',b?h('em',{style:'font-style:normal;color:'+b.col},b.n):'淬鍊，裝等 +4'),h('b',null,`${cnt[r]} 次`))})),
    h('div',{cls:'lkNote'},h('p',null,'稀有以下：同欄位、同稀有度就能合。史詩以上：還要同名。'),h('p',null,'成品取三件中最高的裝等再 +1，並保留最高的強化。身上的裝備會留在身上，被吃掉的符文會退回。'),h('p',null,'合出來的可能會再接著往上合。')),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'取消'),h('button',{type:'button',cls:'btn gold',on:{click:()=>{const n=mergeAll();closeModal();rebuildHero();renderHub();toast(`合成了 ${n} 次`)}}},'開始合成')))}

/* ================= 清理背包 ================= */
let cleanMax=2;
function cleanList(){const eq=Object.values(SAVE.eq),b=gearScore(baseStats());return SAVE.inv.filter(i=>!eq.includes(i.id)&&i.r<=cleanMax&&gearDelta(i,b).now<=.002)}
function cleanModal(){const L=cleanList(),gain=L.reduce((s,i)=>s+dismantleGain(i),0),by={};for(const i of L)by[i.r]=(by[i.r]||0)+1;
  showModal(h('div',{cls:'resHead'},h('small',null,'清理背包'),h('h2',null,`分解 ${L.length} 件`)),
    h('div',{cls:'seg'},...[1,2,3].map(r=>h('button',{type:'button',cls:cleanMax===r?'on':'',on:{click:()=>{cleanMax=r;cleanModal()}}},D.RARITY[r].n+'以下'))),
    h('div',{cls:'resLoot'},...Object.keys(by).map(r=>h('div',{cls:'loot'},h('span',{style:'color:'+D.RARITY[r].col},D.RARITY[r].n),h('b',null,by[r]+' 件')))),
    h('div',{cls:'lkNote'},h('p',null,`只分解比身上弱的裝備，傳說以上不會動。得到骨片 +${gain}，鑲著的符文會退回。`),mergeGroups().length?h('p',{style:'color:#ffcf5a'},'還有裝備可以合成，建議先合成再清理。'):h('p',null,'分解後無法復原。')),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'取消'),h('button',{type:'button',cls:'btn gold',disabled:!L.length,on:{click:()=>{for(const i of L)for(const s of i.sock)if(s)SAVE.runes.push(s);const S=new Set(L);SAVE.inv=SAVE.inv.filter(i=>!S.has(i));SAVE.shards+=gain;save();closeModal();renderHub();toast(`分解 ${L.length} 件，骨片 +${gain}`)}}},'分解')))}

/* ================= 符文頁：整頁顯示，不放角色 ================= */
const _fgGear=renderGear;
renderGear=function(){const full=gearView==='rune'&&unlocked('sys:runes'),b=$('tabGear');b.classList.toggle('full',full);const y=b.scrollTop,was=b.dataset.v;_fgGear();b.scrollTop=was===gearView?y:0;b.dataset.v=gearView};
/* 一鍵鑲嵌：空格放最高階的，已鑲的若背包有同系更高階就換上 */
function autoSocket(){let n=0;for(const it of equipped())it.sock.forEach((s,i)=>{const L=SAVE.runes.filter(r=>s?r.sys===s.sys&&r.t>s.t:true).sort((a,b)=>b.t-a.t);if(!L.length)return;SAVE.runes=SAVE.runes.filter(r=>r!==L[0]);if(s)SAVE.runes.push(s);it.sock[i]=L[0];n++});save();return n}
function sockModal(it,i){const r=it.sock[i],back=()=>{closeModal();renderHub()};showModal(h('div',{cls:'resHead'},h('small',null,it.n),h('h2',{style:'color:'+D.RUNES[r.sys].col},runeName(r)),h('small',null,runeLine(r))),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:()=>{it.sock[i]=null;SAVE.runes.push(r);save();back()}}},'取下'),h('button',{type:'button',cls:'btn pri',disabled:!SAVE.runes.length,on:{click:()=>runePicker(it,i)}},'更換')),h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉')))}
const _fgPick=runePicker;
runePicker=function(it,idx){if(gearView!=='rune')return _fgPick(it,idx);if(!SAVE.runes.length){toast('沒有可用的符文：打符文祭壇或開符文箱');return}
  const g={};for(const r of SAVE.runes)(g[r.sys+r.t]=g[r.sys+r.t]||[]).push(r);const L=Object.values(g).sort((a,b)=>b[0].t-a[0].t||a[0].sys.localeCompare(b[0].sys));
  showModal(h('div',{cls:'resHead'},h('small',null,it.n),h('h2',null,'選擇符文')),h('div',{cls:'runeList'},...L.map(q=>{const r=q[0];return h('button',{type:'button',cls:'rn',style:'--sc:'+D.RUNES[r.sys].col,on:{click:()=>{const old=it.sock[idx];SAVE.runes=SAVE.runes.filter(x=>x!==r);if(old)SAVE.runes.push(old);it.sock[idx]=r;save();closeModal();renderHub()}}},svg('rune'),h('b',null,runeName(r)),h('span',null,runeLine(r)),h('em',null,'×'+q.length))})),
    h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'取消')))};
const _fgRunes=renderRunes;
renderRunes=function(box){const rs=runeSets(),eq=Object.keys(D.SLOTS).filter(slotOpen);
  const n0=SAVE.runes.length,empty=equipped().reduce((s,i)=>s+i.sock.filter(x=>!x).length,0);
  box.append(h('div',{cls:'tabTitle'},h('h3',null,'鑲嵌'),h('small',null,empty?`還有 ${empty} 個空孔`:'全部鑲滿'),h('button',{type:'button',cls:'btn pri sm',disabled:!n0,on:{click:()=>{const n=autoSocket();renderHub();toast(n?`鑲上 ${n} 個符文`:'已經是手上最好的符文')}}},'一鍵鑲嵌')));
  box.append(h('div',{cls:'rkGear'},...eq.map(sl=>{const it=eqOf(sl);if(!it)return h('div',{cls:'rkRow off'},svg(D.SLOTS[sl].icon,'gi'),h('b',null,D.SLOTS[sl].n+'：未裝備'));
    return h('div',{cls:'rkRow',style:'--rc:'+D.RARITY[it.r].col},svg(gearIc(it),'gi'),h('b',null,it.n+(it.up?' +'+it.up:'')),h('div',{cls:'rkS'},...it.sock.map((s,i)=>s?h('button',{type:'button',cls:'on',style:'--sc:'+D.RUNES[s.sys].col,'aria-label':runeName(s),on:{click:()=>sockModal(it,i)}},h('i',null,D.RUNES[s.sys].n[0]),h('small',null,s.t+' 階')):h('button',{type:'button','aria-label':'空的符文孔',on:{click:()=>runePicker(it,i)}},'＋'))))})));
  box.append(h('div',{cls:'rkSet'},...Object.keys(D.RUNES).map(k=>{const R=D.RUNES[k],c=rs[k]||0;return h('div',{style:'--sc:'+R.col},h('b',null,R.n,h('small',null,R.stat)),h('div',{cls:'pips'},...[0,1,2,3].map(i=>h('i',{cls:i<c?'on':''}))),h('span',{cls:c>=2?'on':''},'2 個：'+R.set2),h('span',{cls:c>=4?'on':''},'4 個：'+R.set4))})));
  const tmp=h('div');_fgRunes(tmp);const k=[...tmp.children];k.slice(2).forEach(e=>box.append(e))};
