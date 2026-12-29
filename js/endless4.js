/* 被遺忘者之路 · 無盡雪原的長期目標（v1.17.0）：試煉難度、派別紀錄、技能組合、波次事件 */
'use strict';
/* ================= 1. 試煉：通關後解鎖，規則逐階累加 ================= */
const TR=[['普通','沒有額外規則'],['試煉 1','怪物生命 +15%'],['試煉 2','怪物傷害 +12%'],['試煉 3','菁英怪變成兩倍'],['試煉 4','首領生命 +35%'],['試煉 5','首領戰會多一隻首領亂入'],['試煉 6','怪物數量 +20%'],['試煉 7','愛心與每波回復減半'],['試煉 8','第 1 波起就有地面危險，出現更頻繁'],['試煉 9','怪物速度 +12%'],['試煉 10','最後一戰三隻首領，怪物生命再 +25%']];
let enTr=0;const trN=()=>EN&&EN.tr||0;
const trRec=()=>{const B=enBest();if(!B.sc)B.sc={};if(B.tr==null)B.tr=B.win?1:0;return B};
const _4New=enNew;enNew=function(c,sv){const o=_4New(c,sv);if(!sv)o.tr=enTr;o.K=o.K||{};return o};
const _4Add=enAdd;enAdd=function(id,x,z,o){const t=trN();if(t>=3&&!o&&EN.wave>=2&&id!=='goblin'&&Math.random()<.014+EN.wave*.0022)o={elite:1};const e=_4Add(id,x,z,o);if(!t)return e;
  let hk=1+t*.03,dk=1+t*.03;if(t>=1)hk*=1.12;if(t>=2)dk*=1.09;if(t>=4&&e.boss)hk*=1.35;if(t>=10)hk*=1.25;e.hp=e.max=e.hp*hk;e.dmg*=dk;if(t>=9)e.spd*=1.12;return e};
{const a=ER.alive;ER.alive=w=>a(w)*(trN()>=6?1.2:1)}
const _4Wave=enWave;enWave=function(){const h0=EN.hp;_4Wave();if(!EN)return;const t=trN();if(t>=7&&EN.hp>h0&&EN.wave>1)EN.hp=h0+(EN.hp-h0)*.5;if(t>=8&&EN.wave<6)EN.hazT=rnd(5,9);if(t>=5&&EN.bossW)enLater(16,()=>EN&&EN.state==='fight'&&!EN.bossDone&&enBoss(.45));if(t>=10&&EN.wave===ER.goal&&!EN.cont)enLater(22,()=>EN&&EN.state==='fight'&&enBoss(.5));evPlan()};
const _4Haz=enHazard;enHazard=function(dt){_4Haz(trN()>=8?dt*1.5:dt)};
const _4Drops=enDrops;enDrops=function(dt){const h0=EN.hp;_4Drops(dt);if(trN()>=7&&EN&&EN.hp>h0)EN.hp=h0+(EN.hp-h0)*.5};
const _4End=enEnd;enEnd=function(win){const go=EN&&EN.state!=='end'&&win&&!EN.cont;_4End(win);if(!go)return;const B=trRec(),t=trN(),k=EN.sch,o=B.sc[k]||(B.sc[k]={t:-1,b:{},n:0}),T0=Math.round(EN.t);o.n++;
  if(t>o.t){const c=10+t*5;SAVE.crystals+=c;EN.trNew=c;o.t=t}o.b[t]=o.b[t]?Math.min(o.b[t],T0):T0;if(t>=B.tr&&B.tr<10){B.tr=t+1;EN.trUp=B.tr}save()};
const _4Res=enResult;enResult=function(win,cry,rec){_4Res(win,cry,rec);if(!win||EN.cont)return;const n=$('enCh').querySelector('.enNote');if(!n)return;if(EN.trNew)n.after(h('p',{cls:'enNote gd'},`${ED.schools[EN.sch].n}派首次通過「${TR[trN()][0]}」，獲得魂晶 ×${EN.trNew}`));if(EN.trUp)n.after(h('p',{cls:'enNote gd'},`解鎖「${TR[EN.trUp][0]}」：${TR[EN.trUp][1]}`))};
/* 入口：選階、看八個派別的紀錄 */
const _4Ent=enEntry;enEntry=function(){_4Ent();const cl=document.querySelector('.enCls');if(!cl)return;const B=trRec(),mx=B.tr;enTr=Math.min(enTr,mx);const ms=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  const box=h('div',{cls:'enTr'}),grid=h('div',{cls:'enSc'}),draw=()=>{box.replaceChildren(h('button',{type:'button','aria-label':'降低難度',disabled:enTr<=0,on:{click:()=>{enTr--;draw()}}},'−'),h('div',null,h('b',null,TR[enTr][0]),h('small',null,enTr?(enTr>1?'累加前面所有規則，再加上：':'')+TR[enTr][1]:mx?'可以往上挑戰試煉':'通關一次後解鎖試煉')),h('button',{type:'button','aria-label':'提高難度',disabled:enTr>=mx,on:{click:()=>{enTr++;draw()}}},'＋'));
    grid.replaceChildren(...Object.keys(ED.schools).map(k=>{const s=ED.schools[k],o=B.sc[k];return h('div',{style:'--pc:'+s.c,cls:o?'':'no'},enIc(s.ic),h('b',null,s.n),h('small',null,o?(o.t?'試煉 '+o.t:'普通')+' · '+ms(o.b[o.t]):'未通關'))}))};draw();cl.before(box);const nt=[...cl.parentNode.children].filter(e=>e.classList.contains('enNote')).pop();(nt||cl).after(grid);bdLoad(grid)};

/* ================= 2. 技能組合：兩招都到 5 級，下次升級必定出現 ================= */
const KB={
  k_inf:{s:'fire',a:['ring','scorch'],n:'煉獄',ic:'demon',cd:5,d:'每 5 秒在四周點燃四片烈焰',f:(A)=>{for(let i=0;i<4;i++){const a=i/4*TAU+EN.t;EN.zones.push({k:'fire',x:P.x+Math.sin(a)*3.2*A,z:P.z+Math.cos(a)*3.2*A,r:2*A,t:0,dur:3.6,tk:0,m:1.1,s:'k_inf'})}sfx('boom')}},
  k_met:{s:'fire',a:['rain','ignite'],n:'末日流星',ic:'meteor',cd:6,d:'每 6 秒降下 10 顆大流星',f:A=>{for(let i=0;i<10;i++)enLater(i*.11,()=>{const e=pick(kNear(11));if(e)enMeteor(e.x+rnd(-.6,.6),e.z+rnd(-.6,.6),1.9*A,2.6,.45,'k_met')})}},
  k_thr:{s:'frost',a:['nova','ward'],n:'冰封王座',ic:'nova',cd:3.8,d:'每 3.8 秒爆發大範圍冰環，凍結並重創敵人',f:A=>{const r=4.4*A;burst({circ:[[P.x,P.z,r*.6],[P.x,P.z,r,.06]],pal:'ice',st:2,h:3});enArea(P.x,P.z,r,2.8,{fz:1.3,s:'k_thr'});sfx('shard')}},
  k_cry:{s:'frost',a:['lance','shatter'],n:'冰晶風暴',ic:'crystal',cd:2.8,d:'每 2.8 秒向四周射出 12 支冰槍',f:()=>{const a0=rnd(0,TAU);for(let i=0;i<12;i++)enBolt(P.x,P.z,a0+i/12*TAU,{k:'bi',sp:19,life:.7,m:1.9,pierce:99,ice:1.6,sz:3.2,r:.5,s:'k_cry'});sfx('shard')}},
  k_ham:{s:'holy',a:['hammer','cons'],n:'聖錘風暴',ic:'s_hammer',cd:4,d:'每 4 秒召喚 6 把聖錘繞著你旋轉，撞飛敵人',f:A=>{for(let i=0;i<6;i++){const q0=i/6*TAU;enBolt(P.x,P.z,0,{it:0,m:1.5,pierce:999,life:3,sz:1.8*Math.sqrt(A),r:.7,spin:16,sp:0,s:'k_ham',ag:0,rt:.45,mv:(b,d)=>{b.ag+=d;b.rt-=d;if(b.rt<=0){b.rt=.45;b.hit=null}const w=q0+b.ag*4,r=Math.min(1,b.ag*3)*2.9*Math.sqrt(A);b.x=P.x+Math.sin(w)*r;b.z=P.z+Math.cos(w)*r}})}}},
  k_smi:{s:'holy',a:['smite','brand'],n:'天罰',ic:'s_smite',cd:3.6,d:'每 3.6 秒，天罰光柱同時落在 10 個敵人身上',f:A=>{kNear(11).slice(0,10).forEach((e,i)=>enLater(i*.05,()=>{enPil(e.x,e.z,4);enArea(e.x,e.z,1.3*A,2.5,{pop:3.4,s:'k_smi'})}));sfx('crit')}},
  k_cyc:{s:'guard',a:['spin','thornA'],n:'聖光旋風',ic:'s_spin',cd:.4,d:'身邊永遠捲著聖光旋風，持續切割靠近的敵人',f:A=>{enArea(P.x,P.z,2.9*A,.95,{kb:2,pop:1.2,s:'k_cyc',wk:'holy'})}},
  k_wav:{s:'guard',a:['bash','charge'],n:'神聖衝擊',ic:'s_hwave',cd:3.6,d:'每 3.6 秒朝六個方向斬出聖光劍氣',f:A=>{const a0=EN.aim||0;for(let i=0;i<6;i++)enBolt(P.x,P.z,a0+i/6*TAU,{it:'sl',m:2.3,pierce:999,sp:12,life:.8,sz:3.8*Math.sqrt(A),r:1.2*Math.sqrt(A),s:'k_wav'});sfx('shard')}},
  k_leg:{s:'summon',a:['skel','corpse'],n:'骸骨軍團',ic:'s_army',cd:6,d:'每 6 秒從地下爬出 5 名骷髏，破土時炸傷敵人',f:A=>{for(let i=0;i<5;i++){const a=i/5*TAU,x=P.x+Math.sin(a)*2.6,z=P.z+Math.cos(a)*2.6;enMin('skel',x,z,9);enArea(x,z,1.7*A,1.8,{s:'k_leg'})}}},
  k_gat:{s:'summon',a:['smage','hands'],n:'幽冥之門',ic:'s_smage',cd:4,d:'每 4 秒打開幽冥之門，亡魂向四周湧出',f:()=>{const a0=rnd(0,TAU);for(let i=0;i<14;i++)enBolt(P.x,P.z,a0+i/14*TAU,{k:'bg',m:2,pierce:3,sz:2.5,sp:11,life:1.1,s:'k_gat'});hfAdd(0,P.x,P.z,7,{y:.12,dur:.8});sfx('elite')}},
  k_blk:{s:'plague',a:['cloud','spread'],n:'黑死病',ic:'s_cloud',cd:5,d:'每 5 秒在怪群中同時放出三團濃毒雲',f:A=>{const L=kNear(10);for(let i=0;i<3;i++){const e=L[Math.floor(i*L.length/3)];if(e)EN.zones.push({k:'cloud',x:e.x,z:e.z,r:2.5*A,t:0,dur:4.5,tk:0,m:.75,s:'k_blk'})}}},
  k_swm:{s:'plague',a:['swarm','rot'],n:'蟲海',ic:'s_swarm',cd:3,d:'每 3 秒放出 14 隻巨型毒蟲追咬敵人',f:()=>{for(let i=0;i<14;i++)enLater(i*.03,()=>enBolt(P.x,P.z,rnd(0,TAU),{k:'bp',m:1.5,ps:3,sz:1.6,sp:10,life:2.4,s:'k_swm',mv:enHome}))}},
  k_gal:{s:'arrow',a:['volley','barrage'],n:'風暴箭陣',ic:'s_volley',cd:3.4,d:'每 3.4 秒向四周連射兩輪共 40 支箭',f:()=>{for(let k=0;k<2;k++)enLater(k*.18,()=>{for(let i=0;i<20;i++)enArrow(P.x,P.z,(i+k*.5)/20*TAU,1.5,{s:'k_gal',pierce:2,sz:1.6})});sfx('shard')}},
  k_egl:{s:'arrow',a:['hawkS','focus'],n:'鷹擊長空',ic:'s_hawkS',cd:3,d:'每 3 秒鷹群俯衝 8 個最強的敵人',f:A=>{kNear(13).sort((a,b)=>b.hp-a.hp).slice(0,8).forEach((e,i)=>enLater(i*.05,()=>{hfAdd(4,e.x,e.z,3.6,{up:1,y:.4,dur:.4,g:.2});enArea(e.x,e.z,1.2*A,3,{pop:3,s:'k_egl'})}));sfx('crit')}},
  k_dnc:{s:'shade',a:['clone','fan'],n:'影舞',ic:'s_clone',cd:2.6,d:'每 2.6 秒，你與影分身一起向四周灑出飛刀',f:A=>{for(const c of[P,...(EN.cl||[])])for(let i=0;i<14;i++)enBolt(c.x,c.z,i/14*TAU,{it:1,m:1,pierce:2,sz:1.35,sp:15,life:.55*Math.sqrt(A),r:.4,s:'k_dnc'});sfx('shard')}},
  k_moo:{s:'shade',a:['boomer','bleed'],n:'血月輪舞',ic:'s_boomer',cd:3.4,d:'每 3.4 秒向八方擲出迴旋刃，去回各切一次',f:()=>{for(let i=0;i<8;i++)enBolt(P.x,P.z,i/8*TAU,{it:1,m:1.7,pierce:999,sz:2.3,spin:20,sp:14,life:1.7,r:.7,s:'boomer',ag:0,mv:kBack})}}};
const kNear=r=>EN.en.filter(e=>enOk(e)&&enD(e,P)<r).sort(()=>Math.random()-.5);
function kBack(b,d){b.ag+=d;if(b.ag>.5){if(!b.bk){b.bk=1;b.hit=null}const q=Math.atan2(P.x-b.x,P.z-b.z);b.dx=Math.sin(q);b.dz=Math.cos(q);b.sp=Math.min(18,(b.ag-.5)*40);if(Math.hypot(P.x-b.x,P.z-b.z)<.7)b.life=0}else b.sp=14*(1-b.ag/.55)}
for(const k in KB){const q=KB[k];ED.skills[k]={s:q.s,ult:1,n:q.n,ic:q.ic,max:1,d:()=>q.d};SF_HIT[k]=2;HF_HIT[k]=2.1}
for(const k of['k_met','k_inf','k_leg','k_swm','k_blk'])SF_HIT[k]=0;SF_UPN.k_thr=10;HF_AR.k_smi=[1.1,2.2];HF_AR.k_cyc=[0,0];
const kbReady=()=>Object.keys(KB).filter(k=>KB[k].s===EN.sch&&!EN.K[k]&&KB[k].a.every(i=>(EN.S[i]||0)>=ED.skills[i].max));
const _4Next=enNext;enNext=function(){const L=EN.queue[0]==='lv'&&Object.keys(EN.K).length<2?kbReady():[];if(!L.length)return _4Next();EN.queue.shift();EN.ck=performance.now();
  enShow('技能組合','兩招合而為一',L.map(k=>{const q=KB[k];return enCard(q.ic,q.n,q.a.map(i=>ED.skills[i].n).join('＋')+'：'+q.d,ED.schools[q.s].c,'組合技',()=>{EN.K[k]=1;tel('en_combo',{ch:'en',room:EN.wave,p:k});enHide();sfx('lvl');const s=ED.schools[q.s];burst({circ:[[P.x,P.z,4],[P.x,P.z,2.2,.05]],pal:s.pal,st:s.st,h:5});floatTxt(P.x,3,P.z,q.n,s.c,'big')},'r-l')}),[h('p',{cls:'enNote'},'原本的兩招會保留；一局最多兩個組合技')])};
const _4Tick=ENX.tick;ENX.tick=(dt,near,A)=>{_4Tick(dt,near,A);if(near)for(const k in EN.K)if(enTimer(k,KB[k].cd))KB[k].f(A);evTick(dt)};
const _4Row=enRow;enRow=function(){_4Row();const r=$('enRow');if(r&&EN.K)for(const k in EN.K)r.prepend(h('div',{cls:'pk kb',style:'--pc:'+ED.schools[EN.sch].c},enIc(KB[k].ic)))};
/* 升級選項上標出「可以組合」的技能 */
const _4Take=enTake;enTake=function(id){const n0=kbReady().length;_4Take(id);const L=kbReady();if(L.length>n0&&Object.keys(EN.K).length<2)toastEn('「'+KB[L[L.length-1]].n+'」可以組合了，下次升級就會出現')};
{const f=ED.skills;for(const k in KB)for(const i of KB[k].a){const o=KB[k].a.find(x=>x!==i),d=f[i].d;f[i].d=l=>d(l)+(EN&&EN.S&&EN.S[o]&&!EN.K[k]?`。和「${f[o].n}」都滿級可組合`:'')}}

/* ================= 3. 波次事件 ================= */
const EVT={altar:{n:'喚醒祭壇',t:24,g:7,d:'站進光圈，撐到祭壇亮滿'},hunt:{n:'限時獵殺',t:24,g:1,d:'在時間內打倒金色目標'},soul:{n:'魂火風暴',t:18,g:14,d:'撿起散落的金色魂火'}};
const evWaves=[4,7,12,17];
function evPlan(){EN.evt=null;evHud();const w=EN.wave;if(evWaves.includes(w)||w>20&&w%5===3)enLater(4,()=>EN&&EN.state==='fight'&&EN.wave===w&&evStart())}
function evStart(k){const L=Object.keys(EVT).filter(x=>x!==EN.evL);k=k||pick(L);EN.evL=k;const q=EVT[k],v=EN.evt={k,t:q.t,p:0};if(k==='altar'){const p=enFar(6,8);enPush(p,1.6);v.x=p.x;v.z=p.z}
  if(k==='hunt'){const p=enFar(7,9),e=enAdd(pick(rgNow().hunt),p.x,p.z,{elite:1});e.max=e.hp=e.hp*1.8;e.hunt=1;e.sc*=1.2;v.e=e;v.x=p.x;v.z=p.z}
  if(k==='soul'){for(let i=0;i<20;i++){const a=i/20*TAU*2.4,d=3+i*.32;EN.drops.push({k:'soul',x:P.x+Math.sin(a)*d*.75,z:P.z+Math.cos(a)*d,t:0})}}
  sfx('lvl');evHud();tel('en_evt',{ch:'en',room:EN.wave,p:k})}
function evTick(dt){const v=EN.evt;if(!v)return;const q=EVT[v.k];v.t-=dt;if(v.k==='altar'&&Math.hypot(P.x-v.x,P.z-v.z)<2.7){v.p+=dt;v.on=1;if(Math.random()<dt*20)emit(v.x+rnd(-2,2),.2,v.z+rnd(-1.6,1.6),'#ffe08a',1,.6,.8,{up:3})}else v.on=0;
  if(v.k==='hunt'){v.x=v.e.x;v.z=v.e.z;if(v.e.st==='dead')v.p=1}
  if(v.k==='soul')for(let i=EN.drops.length-1;i>=0;i--){const d=EN.drops[i];if(d.k==='soul'&&Math.hypot(d.x-P.x,d.z-P.z)<1.15){EN.drops.splice(i,1);v.p++;enXp(4);emit(d.x,.6,d.z,'#ffd76a',6,2,.4,{up:2})}}
  if(v.p>=q.g){EN.evt=null;evClear();floatTxt(P.x,3,P.z,q.n+' 完成','#ffe08a','big');burst({circ:[[v.x==null?P.x:v.x,v.z==null?P.z:v.z,2.8]],pal:'holy',st:3,h:4});sfx('lvl');if(v.k==='hunt')enChest({x:v.x,z:v.z},3);else EN.queue.push('gift2');evHud();tel('en_evt',{ch:'en',room:EN.wave,p:v.k,ok:1});return}
  if(v.t<=0){EN.evt=null;evClear();if(v.e&&v.e.st!=='dead')v.e.hunt=0;toastEn(q.n+'失敗');evHud();return}
  if((v.h=(v.h||0)-dt)<=0){v.h=.1;evHud()}}
const evClear=()=>{for(let i=EN.drops.length-1;i>=0;i--)if(EN.drops[i].k==='soul')EN.drops.splice(i,1)};
const _4Nx2=enNext;enNext=function(){if(EN.queue[0]!=='gift2')return _4Nx2();EN.queue.shift();EN.queue.unshift('lv');const sh=enShow;enShow=(a,b,c,f)=>sh('事件獎勵',b,c,f);try{return _4Nx2()}finally{enShow=sh}};
function evHud(){const box=$('enTop');if(!box)return;let b=$('enEv');const v=EN.evt;if(!v){if(b)b.remove();return}const q=EVT[v.k];if(!b){b=h('div',{id:'enEv'},h('b'),h('span'),h('i'),h('small',null,q.d));box.append(b)}b.classList.toggle('bs',!!EN.boss);b.children[0].textContent=q.n;b.children[1].textContent=(v.k==='soul'?v.p+' / '+q.g+' · ':'')+Math.ceil(v.t)+' 秒';b.children[2].style.width=Math.min(100,(v.k==='hunt'?Math.max(0,1-v.e.hp/v.e.max):v.p/q.g)*100)+'%'}
const _4Draw=ENX.draw;ENX.draw=(sh,lit,uv0)=>{const v=EN.evt,G1=[1,.8,.35];if(v&&v.k==='altar'){const p=.5+.5*Math.sin(EN.t*4),s=5.8;ebFlat(EB.glowF,v.x,.045,v.z,s*1.1,s*1.1,1,0,uv0,G1,v.on?.75:.4);ebFlat(EB.fx2u,v.x,.055,v.z,s,s,Math.cos(EN.t*.6),Math.sin(EN.t*.6),EFX.cv[1],[1.6,2.3,.2],v.on?1:.6+.2*p);ebUp(EB.glow,v.x,-.2,v.z-.1,1.4+v.p*.25,11,uv0,G1,.35+.5*v.p/7);ebUp(EB.glow,v.x,0,v.z-.1,3.4,3.4,uv0,G1,.5)}
  if(v&&v.k==='hunt'&&v.e.st!=='dead'){const e=v.e;ebFlat(EB.fx2u,e.x,.05,e.z,4,4,Math.cos(EN.t*2),Math.sin(EN.t*2),EFX.cv[1],[1.6,2.3,.2],.9);ebUp(EB.glow,e.x,0,e.z-.1,.9,9,uv0,G1,.5)}
  for(const d of EN.drops)if(d.k==='soul'){ebUp(EB.glow,d.x,.1+Math.sin(d.t*4+d.x)*.12,d.z,1.5,1.7,uv0,[1,.78,.25],.95);ebUp(EB.glow,d.x,.4+Math.sin(d.t*4+d.x)*.12,d.z+.02,.55,.7,uv0,[1,1,.85],1)}
  _4Draw(sh,lit,uv0)};

/* ================= 4. 親友排行榜（後台有開 board 才會出現） ================= */
let BD=null;
function bdLoad(at){const show=()=>{if(!BD||!BD.length||!at.isConnected)return;const ms=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),me=telPid().slice(-6);at.after(h('div',{cls:'enBd'},h('b',null,'排行榜'),...BD.filter(r=>/^lava_/.test(r.sch||'')===(RG.sel==='lava')).slice(0,10).map((r,i)=>h('div',{cls:r.id===me?'me':''},h('i',null,i+1),h('span',null,r.name),h('small',null,(ED.schools[(r.sch||'').replace('lava_','')]?ED.schools[r.sch.replace('lava_','')].n+' · ':'')+(r.win?(r.tr?'試煉 '+r.tr:'普通')+' · '+ms(r.t):'第 '+r.w+' 波'))))))};
  if(BD)return show();if(!TEL_URL)return;fetch(TEL_URL+'?action=board').then(r=>r.json()).then(d=>{if(d&&d.ok&&Array.isArray(d.rows)){BD=d.rows;setTimeout(()=>{BD=null},60000);show()}}).catch(()=>{})}
