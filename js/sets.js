/* 被遺忘者之路 · 章節套裝、環境侵蝕、傳說特效、圖鑑（v1.57）
 * 起因：Yomi 想要套裝、困難以上掉落、下一關的抗性讓人回前一關刷、特效圖鑑
 * 定案：普通難度沒有侵蝕，新玩家不會被迫回頭刷；侵蝕是「一間房待太久才扣血」，打得快就沒事
 * 新套裝：tools/build_sets.py 切圖後，SETS 加一筆；新章節的侵蝕：ERO 加一筆 */
'use strict';
const SETS={
  void:{n:'虛空',ch:'c9',to:'c10',c:'#b48aff',head:'虛空星角',armor:'虛空祭司甲',neck:'虛空披風',b2:'元素傷害 +20%',b3:'每 6 秒放出一圈虛空星爆',st:s=>{s.elemM+=.2}},
  dragon:{n:'龍骨',ch:'c10',to:'c11',c:'#ff8a3a',head:'龍骨顱盔',armor:'龍骨肋甲',neck:'龍骨披風',b2:'攻擊 +12%',b3:'擊殺時 20% 機率炸出龍焰',st:s=>{s.atk=Math.round(s.atk*1.12)}},
  drown:{n:'溺亡',ch:'c11',to:'c12',c:'#4affe6',head:'溺亡珊瑚冠',armor:'溺亡潮甲',neck:'溺亡披風',b2:'生命 +15%',b3:'每清完一波敵人回復 6% 生命',st:s=>{s.hp=Math.round(s.hp*1.15)}},
  rose:{n:'荊棘',ch:'c12',to:'c13',c:'#ff5a8a',head:'荊棘花冠',armor:'荊棘玫瑰甲',neck:'荊棘披風',b2:'爆擊率 +8%',b3:'受傷時荊棘向四周反擊（每 2 秒一次）',st:s=>{s.crit+=.08}},
  temple:{n:'神殿',ch:'c13',to:'c14',c:'#ffd86a',head:'神殿日冕盔',armor:'神殿聖甲',neck:'神殿羽披',b2:'減傷 +8%',b3:'每 9 秒一面光盾，擋下一次攻擊',st:s=>{s.def=Math.min(.75,(s.def||0)+.08)}},
  eclipse:{n:'蝕星',ch:'c14',to:'c15',c:'#c46aff',head:'蝕星觸角盔',armor:'蝕星黑曜甲',neck:'蝕星夜披',b2:'攻擊速度 +10%',b3:'每 7 秒從虛空伸出觸手，拍打最近的敵人',st:s=>{s.aspd*=1.1}}};
const SET_SL=['head','armor','neck'],SET_CH=Object.fromEntries(Object.entries(SETS).map(([k,q])=>[q.ch,k])),SET_RES=.3;      // 每件抗性
const ERO={c10:{n:'王權威壓',c:'#ffd04a'},c11:{n:'深海水壓',c:'#4affe6'},c12:{n:'時序錯亂',c:'#ff8ab0'},c13:{n:'聖光灼痕',c:'#ffd86a'},c14:{n:'虛空凝視',c:'#c46aff'}};
const ERO_R={base:{h:12,x:11,m:12},boss:60,tick:.5,dmg:.009,up:.0022,max:.035};
const chName=id=>{const s=D.STAGES.find(q=>q.id===id);return s?s.ch:'下一章（未開放）'};

/* ================= 1. 造型 ================= */
if(PT.meta.doll){const M=PT.meta.doll,HF={drown:{w:1.62,x:.03,y:-.58},rose:{w:2.12,x:.07,y:-.8},void:{w:1.86,x:.07,y:-.56},dragon:{w:1.94,x:.03,y:-.52},temple:{w:2.06,x:.29,y:-.66},eclipse:{w:2.16,x:.04,y:-.64}},HB={drown:{w:1.58,x:.02,y:-.56},rose:{w:2.06,x:.02,y:-.76},void:{w:1.84,x:0,y:-.56},dragon:{w:1.86,x:-.02,y:-.5},temple:{w:2.06,x:-.16,y:-.64},eclipse:{w:2.16,x:-.02,y:-.64}};
  // 一般頭盔的內襯與位置（v1.59.2）：兜帽原本比頭骨小，後腦會露出來
  for(const k in LOOK_S)if(/^l_h(ood|elm)|^l_glad/.test(k))M.f[k]=LOOK_S[k];
  const HT=(k,o)=>M.head[k]=Object.assign({},M.head[k],o);HT('hood0',{w:1.74,x:-.03,y:-.27});HT('hood1',{w:1.74,x:-.03,y:-.27});HT('hood2',{w:1.9,x:-.02,y:-.27});HT('helmet0',{w:1.46,x:-.02,y:-.22});M.weap.axe0=Object.assign({},M.weap.axe0,{x:.42});
  Object.assign(RIG_M,RIG_S);Object.assign(M.a,DOLL_S);
  for(const k in SETS){const q=SETS[k];M.f['f_hs_'+k]=LOOK_S['f_hs_'+k];M.f['b_hs_'+k]=LOOK_S['b_hs_'+k];if(LOOK_S['l_hs_'+k])M.f['l_hs_'+k]=LOOK_S['l_hs_'+k];M.head['hs_'+k]=HF[k];M.headb['hs_'+k]=HB[k];M.f['backs_'+k]=LOOK_S['backs_'+k];M.back['backs_'+k]={w:2.35,h:2.62,y:.62,a:.05};
    const how=`${chName(q.ch)}困難以上掉落`;LOOK_SP['hs_'+k]={sl:'head',n:q.head,how};LOOK_SP['s'+k]={sl:'armor',n:q.armor,how};LOOK_SP['backs_'+k]={sl:'neck',n:q.neck,how};for(const sl of SET_SL)PT_IC.add('gs_'+k+'_'+sl)}}
const setKey=(k,sl)=>sl==='head'?'hs_'+k:sl==='armor'?'s'+k:'backs_'+k;
{const f=lookOf;lookOf=function(it){return it&&it.set&&SETS[it.set]?setKey(it.set,it.slot):f(it)}}
{const f=partThumb;partThumb=function(k){for(const s in SETS)for(const sl of SET_SL)if(setKey(s,sl)===k)return ptUrl('i_gs_'+s+'_'+sl);return f(k)}}
{const f=dollLook;dollLook=function(){const L=f(),a=SAVE.inv.find(i=>i.id===SAVE.eq.armor),k=(L.robe||'').slice(1);if(SETS[k]&&L.robe[0]==='s')L.ag=SETS[k].c;return L}}
/* 三件同套：頭後面有旋轉的光環，胸口寶石會呼吸，身上飄光點 */
const setFull=L=>{if(!L||!L.robe||L.robe[0]!=='s')return null;const k=L.robe.slice(1);return SETS[k]&&L.head==='hs_'+k?k:null};
const HALO_I={drown:0,rose:1,void:2,dragon:3,temple:4,eclipse:5};
{const f=rgDraw;rgDraw=function(c){f(c);const R=c.rig,k=setFull(R.L);if(!k||SAVE.fxl==='lo'||!PT.tex.fxhalo3)return;const S=RG_S,q=LW_Q,t=R.t,L=R.lw||(R.lw={cv:lwCan(S.W*q,S.H*q)}),x=L.cv.getContext('2d'),i=HALO_I[k],col=SETS[k].c,bk=c.back,sp=R.ap<1?Math.sin(R.ap*Math.PI):0,bob=R.run?-Math.abs(Math.sin(R.ph))*6:Math.sin(t*2.6)*1.4;
  if(!R.lwOn){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,L.cv.width,L.cv.height)}
  x.setTransform(q,0,0,q,0,0);x.translate(S.X+(bk?304:296),S.Y+112+bob);x.globalCompositeOperation='lighter';
  const g=x.createRadialGradient(0,0,20,0,0,190);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');x.globalAlpha=(.55+.15*Math.sin(t*2.2)+.3*sp)*(bk?.5:1);x.fillStyle=g;x.fillRect(-190,-190,380,380);
  const ring=(r,a,al)=>{x.save();x.rotate(a);x.globalAlpha=al;x.drawImage(PT.tex.fxhalo3.image,(i%2)*256,(i>>1)*256,256,256,-r,-r,r*2,r*2);x.restore()},r=142*(1+.02*Math.sin(t*2)+.08*sp);ring(r,t*.35,bk?.6:.95);ring(r*1.0,t*.35,(.25+.25*Math.sin(t*3.1)+.4*sp)*(bk?.5:1));
  x.globalAlpha=1;if(!R.lwM)lwMesh(c);R.lwT.needsUpdate=true;R.lwM.position.z=bk?.05:-.05;R.lwOn=true;
  // 胸口寶石
  if(!bk){const y=R.cv.getContext('2d'),s=34*(1+.12*Math.sin(t*3.2)+.5*sp);y.save();y.setTransform(S.K,0,0,S.K,0,0);y.translate(S.X,S.Y);y.globalCompositeOperation='lighter';y.globalAlpha=.42+.2*Math.sin(t*3.2)+.3*sp;y.drawImage(gfSpr(col),291-s,239+bob-s,s*2,s*2);y.restore()}
  if(R.lq&&Math.random()<(lvHub()?.16:.05))lvAdd(R.lq,{k:k==='drown'?'e':k==='rose'?'s':'e',x:300+(Math.random()-.5)*230,y:150+Math.random()*220,vx:(Math.random()-.5)*16,vy:-22-Math.random()*26,l:1+Math.random()*.7,s:5+Math.random()*5,c:col,h:'#ffffff',w:1})}}

/* ================= 2. 數值 ================= */
function setCount(){const c={};for(const it of equipped())if(it.set)c[it.set]=(c[it.set]||0)+1;return c}
{const f=baseStats;baseStats=function(){const s=f(),c=s.sets=setCount();s.full=null;for(const k in c)if(SETS[k]){if(c[k]>=2)SETS[k].st(s);if(c[k]>=3)s.full=k}if(s.fx.has('fx_xp'))s.xpM*=1.15;return s}}
/* 三件效果、抗性不在面板數值裡，戰力給一點加成，換裝建議才不會把套裝拆掉 */
{const f=gearScore;gearScore=function(s){return f(s)*(s.full?1.1:1)}}
const setRes=ch=>{const k=Object.keys(SETS).find(q=>SETS[q].to===ch);return k?Math.min(.9,(setCount()[k]||0)*SET_RES):0};
/* 掉落：先給還沒有的；連續兩次沒掉，下一次一定掉 */
const SET_P={h:.35,x:.5,m:.65};
function setRoll(st,df){const k=SET_CH[st.id];if(!k||!SET_P[df.id])return null;const P0=SAVE.setP||(SAVE.setP={}),own=sl=>SAVE.inv.some(i=>i.set===k&&i.slot===sl)||RUN&&(RUN.chest||[]).some(i=>i.set===k&&i.slot===sl),miss=SET_SL.filter(sl=>slotOpen(sl)&&!own(sl)),p=SET_P[df.id]*(miss.length?1:.6);
  if(Math.random()>p&&(P0[k]||0)<2){P0[k]=(P0[k]||0)+1;return null}P0[k]=0;return setMake(k,pick(miss.length?miss:SET_SL.filter(slotOpen)),(df.gearLv||st.lv)+ri(1,3)+(df.id==='h'?1:3),df.mythic&&Math.random()<.15?5:4)}
function setMake(k,sl,lv,r){const it=genGear(lv,sl,null,{r});it.set=k;it.n=SETS[k][sl];return it}
{const f=winGear;winGear=function(){const L=f(),s=setRoll(RUN.stage,RUN.diff);if(s){L.push(s);if(!RUN.quick)later(1,()=>toast('套裝掉落：'+s.n))}return L}}

/* ================= 3. 環境侵蝕 ================= */
const eroOn=()=>RUN&&!RUN.quick&&RUN.stage.type==='main'&&ERO[RUN.stage.id]&&RUN.diff.id!=='n'?ERO[RUN.stage.id]:null;
function eroHud(k,over){let e=$('eroH');const q=eroOn();if(!q||k==null){if(e)e.hidden=true;return}if(!e){e=h('div',{id:'eroH'},h('small'),h('i',null,h('b')));$('hudFloor').after(e)}e.hidden=false;e.style.setProperty('--ec',q.c);e.classList.toggle('on',!!over);e.firstChild.textContent=over?q.n+'，正在扣血':q.n;e.querySelector('b').style.width=Math.min(100,k*100).toFixed(0)+'%'}
{const f=updRun;updRun=function(dt){f(dt);if(!RUN||!RUN.st)return;setTick(dt);const q=eroOn();if(!q)return;if(RUN.state!=='fight'){if(RUN.eroT){RUN.eroT=0;eroHud(0)}return}
  const E=ERO_R,res=RUN.eroRes==null?(RUN.eroRes=setRes(RUN.stage.id)):RUN.eroRes,lim=(RUN.type==='boss'?E.boss:E.base[RUN.diff.id]||14)*(1+res);RUN.eroT=(RUN.eroT||0)+dt;const over=RUN.eroT-lim;if((RUN.eroH=(RUN.eroH||0)-dt)<=0){RUN.eroH=.2;eroHud(RUN.eroT/lim,over>0)}
  if(over>0&&!P.dead){if(!RUN.eroTip){RUN.eroTip=1;toast(`${q.n}開始侵蝕！快清完這間房`+(res?'':`。${chName((SETS[Object.keys(SETS).find(s=>SETS[s].to===RUN.stage.id)]||{}).ch)}的套裝有抗性`))}
    RUN.eroK=(RUN.eroK||0)+dt;if(RUN.eroK>=E.tick){RUN.eroK=0;hurtP(RUN.maxHp*Math.min(E.max,E.dmg+E.up*over)*(1-res)/Math.max(.2,1-RUN.st.def),null,true);emit(P.x,1.2,P.z,q.c,6,1.6,.5,{up:2})}}}}
{const f=beginRun;beginRun=function(...a){const e=$('eroH');if(e)e.hidden=true;const r=f.apply(this,a);if(eroOn())eroHud(0);return r}}

/* ================= 4. 三件效果、新的傳說特效 ================= */
const FXN={fx_sk:'喚骨',fx_burst:'靈爆',fx_orb:'環顱',fx_guard:'護主',fx_gold:'貪婪',fx_reroll:'改命'};
for(const[id,n,d]of[['fx_frz','凍魂','主攻擊命中時 10% 機率讓小怪定住 0.8 秒'],['fx_arc','雷噬','主攻擊命中時 12% 機率跳出兩道閃電'],['fx_heal','噬血','擊殺時 5% 機率回復 3% 生命'],['fx_met','墜星','戰鬥中每 8 秒有一顆隕星砸向敵人'],['fx_first','先發','對滿血的敵人傷害 +40%'],['fx_exec','終結','對生命低於 30% 的敵人傷害 +30%'],['fx_still','磐石','站著不動時每秒傷害 +8%，最多 +32%'],['fx_run','疾影','移動中受到的傷害 -20%'],['fx_ward','骨盾','進入每間房時獲得一面骨盾，擋下一次攻擊'],['fx_act','喚能','主動技冷卻 -20%'],['fx_xp','慧眼','局內經驗 +15%']]){D.GEAR_FX.push({id,d});FXN[id]=n}
const fxOn=id=>!!(RUN&&RUN.st&&RUN.st.fx&&RUN.st.fx.has(id));
/* 蝕星三件：觸手朝最近的敵人拍下去，整條線都算 */
function setLash(e){const a=Math.atan2(e.x-P.x,e.z-P.z),L=8,x=P.x,z=P.z;once(P.c,'Spellcast_Raise',1.4);if(typeof rvSlap==='function'&&PT.tex.rvbig)rvSlap(x,z,a,L,1.9);else burst({segs:[[x,z,x+Math.sin(a)*L,z+Math.cos(a)*L,0,.5]],pal:'void',st:0,h:1.4});
  later(.1,()=>{if(!RUN)return;shake=Math.max(shake,.1);sfx('boom',1.2);for(const q of enemies.slice()){if(q.dead||q.phInv||q.state==='rise')continue;const dx=q.x-x,dz=q.z-z,f=dx*Math.sin(a)+dz*Math.cos(a),s=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));if(f>-.3&&f<L&&s<.9+(q.r||.5))hitEnemy(q,RUN.st.atk*3*RUN.st.elemM,a,'#c46aff',{src:'set'})}})}
function setTick(dt){const fl=RUN.base&&RUN.base.full;P.stT=P.moving?0:(P.stT||0)+dt;if(!fighting()||P.dead)return;
  if(fl==='void'&&(P.vdT=(P.vdT==null?3:P.vdT)-dt)<=0){P.vdT=6;explode(P.x,P.z,4.2,RUN.st.atk*2.6*RUN.st.elemM,'#b48aff','set');ringShot(10,.7,'#c79aff')}
  if(fl==='eclipse'&&(P.ecT=(P.ecT==null?3:P.ecT)-dt)<=0){const e=nearestEnemy();if(e&&Math.hypot(e.x-P.x,e.z-P.z)<9){P.ecT=7;setLash(e)}}
  if(fl==='temple'&&!P.shieldUp&&(P.tpT=(P.tpT==null?2:P.tpT)-dt)<=0){P.tpT=9;P.shieldUp=true;ringFx(P.x,P.z,1.3,'#ffe08a',.35)}
  if(fxOn('fx_met')&&(P.mtT=(P.mtT==null?4:P.mtT)-dt)<=0){const L=enemies.filter(e=>!e.dead&&e.state!=='rise'&&!e.phInv);if(L.length){P.mtT=8;const e=pick(L),x=e.x,z=e.z;ringFx(x,z,2.4,'#ffb04a',.5);if(typeof bxAdd==='function'&&PT.tex.bx_m)bxAdd('m',x,z,1.1,{s:.6});later(.5,()=>RUN&&explode(x,z,2.4,RUN.st.atk*4,'#ffa04a','set'))}}}
{const f=hitEnemy;hitEnemy=function(e,b,a,col,o){const q=o&&o.src;if(e&&!e.dead&&q!=='dot'&&RUN&&RUN.st){if(fxOn('fx_first')&&e.hp>=e.max*.999)b*=1.4;if(fxOn('fx_exec')&&e.hp<e.max*.3)b*=1.3;if(fxOn('fx_still'))b*=1+Math.min(.32,(P.stT||0)*.08)}
  const r=f(e,b,a,col,o);if(q==='bolt'&&e&&!e.dead&&RUN){if(fxOn('fx_frz')&&!e.boss&&!e.elite&&!e.phInv&&Math.random()<.1)e.stunT=Math.max(e.stunT||0,.8);if(fxOn('fx_arc')&&Math.random()<.12)chainZap(e,2)}return r}}
{const f=killEnemy;killEnemy=function(e,src){const dead=e.dead,r=f(e,src);if(dead||!RUN)return r;if(fxOn('fx_heal')&&Math.random()<.05)healP(Math.round(RUN.maxHp*.03));if(RUN.base.full==='dragon'&&src!=='corpse'&&!e.boss&&Math.random()<.2){const x=e.x,z=e.z;later(.12,()=>RUN&&explode(x,z,2.3,RUN.st.atk*1.6,'#ff7a2a','corpse'))}return r}}
{const f=hurtP;hurtP=function(d,s,dot){const h0=RUN&&RUN.hp;if(!dot&&fxOn('fx_run')&&P.moving)d*=.8;f(d,s,dot);if(!dot&&RUN&&RUN.base&&RUN.base.full==='rose'&&RUN.hp<h0&&!P.dead&&G.time>(P.rsT||0)){P.rsT=G.time+2;explode(P.x,P.z,3.4,RUN.st.atk*3,'#ff5a8a','set')}}}
{const f=waveCleared;waveCleared=function(){const w=RUN&&(RUN.state==='fight'||RUN.state==='ritual')&&!RUN.waveQ&&!enemies.some(o=>!o.dead);f();if(w&&RUN&&RUN.base.full==='drown'&&RUN.hp>0)healP(Math.round(RUN.maxHp*.06))}}
{const f=enterRoom;enterRoom=function(...a){P.vdT=P.mtT=null;const r=f.apply(this,a);if(fxOn('fx_ward'))P.shieldUp=true;return r}}
{const f=castActive;castActive=function(i){const a=RUN&&RUN.acts[i],t0=a&&a.t,r=f(i);if(a&&a.t>t0&&fxOn('fx_act'))a.t*=.8;return r}}

/* ================= 5. 說明與圖鑑 ================= */
const setLines=(k,n)=>{const q=SETS[k];return[h('div',{cls:n>=2?'on':''},h('b',null,'2 件'),q.b2),h('div',{cls:n>=3?'on':''},h('b',null,'3 件'),q.b3),h('div',{cls:n?'on':''},h('b',null,'每件'),`${chName(q.to)}侵蝕抗性 +${SET_RES*100}%`)]};
{const f=itemModal;itemModal=function(it){f(it);if(!it.set||!SETS[it.set])return;const c=document.querySelector('#modal .itemCard .st')||document.querySelector('.itemCard .st'),n=setCount()[it.set]||0;if(c)c.after(h('div',{cls:'setD',style:'--wc:'+SETS[it.set].c},h('strong',null,`${SETS[it.set].n}套裝　${n} / 3`),...setLines(it.set,n)))}}
{const f=tpCard;tpCard=function(it,tag){const e=f(it,tag);if(it.set&&SETS[it.set])e.append(h('div',{cls:'setD',style:'--wc:'+SETS[it.set].c},h('strong',null,SETS[it.set].n+'套裝'),...setLines(it.set,setCount()[it.set]||0)));return e}}
const setHas=(k,sl)=>!!(SAVE.looks||{})[sl+':'+setKey(k,sl)];
/* 看過的傳說特效 */
function fxSeen(it){if(it&&it.fx){const S=SAVE.fxs||(SAVE.fxs={});if(!S[it.fx])S[it.fx]=1}}
{const f=addGear;addGear=function(it){f(it);fxSeen(it)}}
let cxScan=false,cxTab='set';{const f=renderHub;renderHub=function(...a){if(!cxScan&&SAVE){cxScan=true;SAVE.inv.forEach(fxSeen)}return f.apply(this,a)}}
function codex(t){if(t)cxTab=t;const F=SAVE.fxs||{},S=SAVE.looks||{},nS=Object.keys(SETS).reduce((a,k)=>a+SET_SL.filter(sl=>setHas(k,sl)).length,0),nF=D.GEAR_FX.filter(f=>F[f.id]).length,wp=D.GEAR.weapon.map((g,i)=>({g,i,own:[0,1,2].some(t=>S['weapon:'+g.look+t])})),nW=wp.filter(w=>w.own).length,cnt=setCount();
  const body=cxTab==='set'?Object.entries(SETS).map(([k,q])=>h('div',{cls:'cxS',style:'--wc:'+q.c},h('div',{cls:'cxP'},...SET_SL.map(sl=>h('figure',{cls:setHas(k,sl)?'':'no'},h('img',{src:ptUrl('i_gs_'+k+'_'+sl),alt:''}),h('figcaption',null,q[sl])))),h('div',{cls:'setD',style:'--wc:'+q.c},h('strong',null,`${q.n}套裝`),...setLines(k,cnt[k]||0),h('small',null,`${chName(q.ch)}「${D.STAGES.find(s=>s.id===q.ch).name}」困難以上掉落`))))
    :cxTab==='fx'?[h('p',{cls:'cxN'},'傳說、神話裝備會隨機帶一種。')].concat(D.GEAR_FX.map(f=>h('div',{cls:'cxF'+(F[f.id]?'':' no')},h('b',null,F[f.id]?FXN[f.id]||f.id:'？？？'),h('span',null,F[f.id]?f.d:'還沒拿過帶這個效果的裝備'))))
    :[h('p',{cls:'cxN'},'打法用在主線、骨塔與競技場。')].concat(wp.map(({g,i,own})=>{const w=WP[g.look],ic=own?gearIc({slot:'weapon',base:i,r:[4,2,0].find((r,j)=>S['weapon:'+g.look+(2-j)])}):'g_weapon'+i;return h('div',{cls:'cxW'+(own?'':' no')},svg(ic),h('div',null,h('b',null,own?g.n:'？？？'),h('span',null,own?(w?w.t+'：'+w.d:'魂彈：直線飛行，最快出手。'):'還沒拿過'))) }));
  const T1=[['set','套裝',nS+'/'+Object.keys(SETS).length*3],['fx','傳說特效',nF+'/'+D.GEAR_FX.length],['wp','武器',nW+'/'+wp.length]];
  showModal(h('div',{cls:'resHead'},h('h2',null,'圖鑑')),h('div',{cls:'seg cxSeg'},...T1.map(([k,n,c])=>h('button',{type:'button',cls:k===cxTab?'on':'',on:{click:()=>codex(k)}},n,h('small',null,' '+c)))),h('div',{cls:'cx'},...body),h('div',{cls:'row'},h('button',{type:'button',cls:'btn ghost',on:{click:closeModal}},'關閉')))}
{const f=renderGear;renderGear=function(){f();const T1=[...$('tabGear').querySelectorAll('.tabTitle')].find(t=>/背包/.test(t.textContent));if(T1){const n=T1.querySelector('small');n.after(h('button',{type:'button',cls:'btn sm cxB',on:{click:()=>codex()}},'圖鑑'))}
  const c=setCount(),L=Object.keys(c).filter(k=>SETS[k]);if(L.length){const g=$('tabGear').querySelector('.statGrid');if(g)g.after(h('div',{cls:'fxList'},...L.flatMap(k=>[h('div',null,`◆ ${SETS[k].n} ${c[k]}/3：${chName(SETS[k].to)}抗性 +${Math.round(c[k]*SET_RES*100)}%`+(c[k]>=2?'，'+SETS[k].b2:'')+(c[k]>=3?'，'+SETS[k].b3:''))])))}}}
/* 出征頁：困難以上顯示侵蝕與掉落 */
{const f=stageCardMain;stageCardMain=function(st,redo){const el=f(st,redo);if(!scListHas(st))return el;const df=qkDiff(st),k=SET_CH[st.id],e=ERO[st.id];if(df.id==='n'||!(k||e))return el;const L=[];if(e)L.push(h('span',{style:'color:'+e.c},`侵蝕「${e.n}」，抗性 ${Math.round(setRes(st.id)*100)}%`));if(k)L.push(h('span',{style:'color:'+SETS[k].c},`掉落 ${SETS[k].n}套裝 ${SET_SL.filter(sl=>setHas(k,sl)).length}/3`));
  const g=el.querySelector(':scope>.btn')||el.querySelector('.qkRow');const box=h('div',{cls:'eroL',on:{click:e2=>{e2.stopPropagation();codex('set')}}},...L);if(el.querySelector('.qkRow'))el.querySelector('.qkRow').before(box);else if(g)g.before(box);else el.append(box);return el}}
function scListHas(st){return st&&st.type==='main'&&scOpen(st)}
